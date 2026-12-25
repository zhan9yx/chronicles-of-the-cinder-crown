extends SceneTree

## M4-03 Headless Godot Delivery-Visual Contract Test Suite.
##
## Strictly headless (NEVER opens a GUI window):
##   godot --headless --path godot --script res://tests/delivery_visual/headless_m4_03_delivery_visual.gd
##
## Validates:
##   1. `res://data/visual_tour_delivery.json` loads cleanly with all 12 frozen
##      camera stations x 6 conditions (= 72 base shots), independent pass flags
##      on `noon_clear` and `overcast`, honesty policy, and separated profiles.
##   2. Regional specialty registries (5 capitals in `world_atlas_v1.json`,
##      7 landform families in `data/worldgen/landforms/catalog.v1.json`, and
##      snow/autumn/underground/interior specialty tour configs) plus moving-camera
##      tracks (`walkthrough_sequence` in `visual_tour_v07.json`) load and expand cleanly.
##   3. `SeedNativeVisualCapture` receipt payload builder populates all 24 mandatory
##      provenance fields across all 72 shots, properly tags headless/dummy and mock
##      runs so `check-delivery-visuals.mjs` rejects them as non-GPU, and strictly
##      separates `native_1080p` vs `default_player_scaling` capture configs.
##   4. Zero orphan nodes and zero attributable RID leaks on shutdown.

const CaptureClass = preload("res://scripts/seed_native_visual_capture.gd")

const DELIVERY_TOUR_JSON_PATH: String = "res://data/visual_tour_delivery.json"
const V07_TOUR_JSON_PATH: String = "res://data/visual_tour_v07.json"
const WORLD_ATLAS_JSON_PATH: String = "res://data/world_atlas_v1.json"
const CAPTURE_SCRIPT_PATH: String = "res://scripts/seed_native_visual_capture.gd"
const SELF_SCRIPT_PATH: String = "res://tests/delivery_visual/headless_m4_03_delivery_visual.gd"

const EXPECTED_STATIONS: Array[String] = [
	"greyharbor_overview",
	"noon_market_plaza",
	"commercial_street_eye",
	"harbor_canal",
	"craftsman_wall",
	"hillside_acropolis_vista",
	"outskirts_waystation",
	"western_post_road",
	"farmstead_irrigation",
	"volcano_near",
	"volcano_far",
	"cross_biome_valley",
]

const EXPECTED_CONDITIONS: Array[String] = [
	"dawn_clear",
	"noon_clear",
	"overcast",
	"rain",
	"dusk",
	"night",
]

const REQUIRED_LANDFORM_FAMILIES: Array[String] = [
	"impact",
	"volcanic",
	"erosion",
	"karst",
	"glacial",
	"coastal",
	"hydrothermal",
]

const REQUIRED_CAPITALS: Array[String] = [
	"pilot_port_hydro_megacity",
	"capital_morningstar_dawncrest",
	"capital_emeraldbough_whitebirch",
	"capital_copperanvil_ironvein",
	"capital_ironthorn_frostgate",
]

const REQUIRED_SPECIALTY_DOMAINS: Array[String] = [
	"snow",
	"autumn",
	"underground",
	"interior",
]

const REQUIRED_RECEIPT_FIELDS: Array[String] = [
	"commit",
	"build_hash",
	"asset_manifest_hash",
	"device",
	"driver",
	"renderer",
	"graphics_api",
	"viewport",
	"internal_resolution",
	"scaling_mode",
	"world_seed",
	"camera",
	"weather",
	"time",
	"resolved_lighting",
	"material_layout_version",
	"resident_tiles",
	"geometry",
	"active_lights",
	"cpu_frame_ms",
	"gpu_frame_ms",
	"vram_mb",
	"screenshot_sha256",
	"is_native_gpu_verified",
]

var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0
var _baseline_render_objects: int = 0
var _baseline_tex_mem: int = 0
var _baseline_buf_mem: int = 0
var _temp_root_abs: String = ""


class MockPlayer extends CharacterBody3D:
	var camera: Camera3D = null
	var spring_arm: SpringArm3D = null
	var _fp_viewmodel_root: Node3D = null
	var _arm_preset_index: int = 0
	var _yaw_rad: float = 0.20
	var _pitch_rad: float = -0.10
	var _eye_height: float = 1.62

	func _init() -> void:
		name = "Player"
		spring_arm = SpringArm3D.new()
		spring_arm.name = "SpringArm3D"
		add_child(spring_arm)
		camera = Camera3D.new()
		camera.name = "Camera3D"
		camera.fov = 65.0
		camera.near = 0.08
		camera.far = 3000.0
		spring_arm.add_child(camera)
		_fp_viewmodel_root = Node3D.new()
		_fp_viewmodel_root.name = "FPViewmodelRoot"
		_fp_viewmodel_root.visible = true
		camera.add_child(_fp_viewmodel_root)

	func get_eye_height() -> float:
		return _eye_height

	func _apply_camera_angles() -> void:
		if spring_arm != null:
			spring_arm.rotation = Vector3(_pitch_rad, _yaw_rad, 0.0)


class MockDeliveryWorld extends Node3D:
	var _world_seed: int = 20261221
	var _quality_tier: String = "High"
	var _world_minutes: float = 9.0 * 60.0
	var _world_day: int = 2
	var _weather_index: int = 0
	var _world_paused: bool = false
	var _player_input_enabled: bool = true
	var _v7_style_override_active: bool = true

	var player: MockPlayer = null
	var hud: CanvasLayer = null
	var sun_light: DirectionalLight3D = null
	var world_env: WorldEnvironment = null

	var noon_style_override_observed: Array[bool] = []
	var overcast_style_override_observed: Array[bool] = []
	var _pumps_for_current_focus: int = 0

	func _init() -> void:
		name = "MockDeliveryWorld"
		player = MockPlayer.new()
		add_child(player)
		hud = CanvasLayer.new()
		hud.name = "SeedHud"
		hud.visible = true
		add_child(hud)
		sun_light = DirectionalLight3D.new()
		sun_light.name = "SunLight"
		sun_light.light_energy = 2.4
		sun_light.shadow_enabled = true
		sun_light.directional_shadow_max_distance = 420.0
		add_child(sun_light)
		world_env = WorldEnvironment.new()
		world_env.name = "WorldEnvironment"
		var env := Environment.new()
		env.tonemap_exposure = 1.02
		env.ambient_light_energy = 0.48
		env.ssao_enabled = true
		env.ssil_enabled = true
		env.sdfgi_enabled = false
		env.volumetric_fog_enabled = true
		env.volumetric_fog_density = 0.0024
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
		return "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"

	func get_terrain_edit_revision() -> int:
		return 4

	func get_city_layout_revision() -> int:
		return 2

	func get_material_layout_version() -> String:
		return "seed_material_layout_v07"

	func get_fixture_lighting_status() -> Dictionary:
		return {"active_lights": 8, "registered_lights": 24}

	func request_visual_focus(_camera_xform: Transform3D, _fov_y: float, _vp_size: Vector2i) -> void:
		_pumps_for_current_focus = 0

	func pump_visual_work(_max_commit_ms: float) -> Dictionary:
		_pumps_for_current_focus += 1
		return {"ok": true, "pumps": _pumps_for_current_focus}

	func has_pending_visual_work() -> bool:
		return _pumps_for_current_focus < 1

	func get_visual_readiness() -> Dictionary:
		var is_ready: bool = _pumps_for_current_focus >= 1
		return {
			"ready": is_ready,
			"has_pending_work": not is_ready,
			"loaded_tiles": 18,
			"refined_tiles": 12 if is_ready else 0,
		}

	func capture_effective_lighting_state() -> Dictionary:
		var hours: float = fposmod(_world_minutes / 60.0, 24.0)
		if absf(hours - 12.5) < 0.25 and _weather_index == 0:
			noon_style_override_observed.append(_v7_style_override_active)
		elif absf(hours - 13.5) < 0.25 and _weather_index == 1:
			overcast_style_override_observed.append(_v7_style_override_active)
		return {
			"quality_tier": _quality_tier,
			"time_of_day_h": hours,
			"weather_index": _weather_index,
			"sun_energy": 0.0 if hours >= 21.0 or hours <= 5.0 else 2.4,
			"ambient_energy": 0.48,
			"tonemap_exposure": 1.02,
			"sun_shadow_enabled": true,
			"contact_shadows_enabled": true,
			"ssao_enabled": true,
			"v7_style_override_active": _v7_style_override_active,
		}


func _initialize() -> void:
	call_deferred("_run_all")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_m4_03_delivery_visual: " + msg)


func _run_all() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()
	_baseline_render_objects = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	_baseline_tex_mem = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED))
	_baseline_buf_mem = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_BUFFER_MEM_USED))

	_temp_root_abs = OS.get_temp_dir().path_join("seed_m4_03_delivery_visual_%d_%d" % [OS.get_process_id(), Time.get_ticks_usec()])
	_clean_dir_recursive(_temp_root_abs)

	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless" or OS.has_feature("headless"), "Must execute strictly --headless (display='%s')" % disp)

	_test_character_hygiene()
	_test_delivery_manifest_specialty_and_moving_tracks()
	_test_headless_dummy_honesty_and_fake_gpu_rejection()
	_test_full_72_shot_native_1080p_receipt_builder()
	_test_strict_dual_track_separation_and_scaling_telemetry()
	_test_specialty_and_moving_camera_capture_contracts()

	_clean_dir_recursive(_temp_root_abs)
	await process_frame
	await process_frame
	_test_zero_orphans_and_rid_leaks()

	if _failures.is_empty():
		print("PASS headless_m4_03_delivery_visual checks=%d failures=0 orphans=0 rid_leaks=0" % _checks)
		quit(0)
	else:
		printerr("FAIL headless_m4_03_delivery_visual checks=%d failures=%d" % [_checks, _failures.size()])
		quit(1)


func _test_character_hygiene() -> void:
	var forbidden_middot: String = " " + String.chr(0x00B7) + " "
	for p: String in [DELIVERY_TOUR_JSON_PATH, CAPTURE_SCRIPT_PATH, SELF_SCRIPT_PATH]:
		_check(FileAccess.file_exists(p), "Contract file exists: %s" % p)
		var txt: String = FileAccess.get_file_as_string(p)
		_check(not txt.contains(forbidden_middot), "Zero spaced middots in %s" % p)
		_check(not _contains_emoji(txt), "Zero Unicode emoji in %s" % p)


func _test_delivery_manifest_specialty_and_moving_tracks() -> void:
	# 1. Load godot/data/visual_tour_delivery.json (12 stations x 6 conditions = 72 base shots)
	var cfg: Dictionary = CaptureClass.load_tour_config(DELIVERY_TOUR_JSON_PATH)
	_check(bool(cfg.get("ok", false)), "visual_tour_delivery.json loads and parses cleanly")
	_check(str(cfg.get("contract_id", "")) == "m1_01_native_gpu_delivery_72_shot_v1", "delivery manifest contract_id matches M1-01")
	_check(str(cfg.get("tour_id", "")) == "delivery", "delivery manifest tour_id == delivery")
	_check(int(cfg.get("expected_base_camera_count", 0)) == 12, "delivery manifest expects 12 frozen stations")
	_check(int(cfg.get("expected_condition_count", 0)) == 6, "delivery manifest expects 6 conditions")
	_check(int(cfg.get("expected_total_shots", 0)) == 72, "delivery manifest expects 72 base shots")

	var cam_order: Array = cfg.get("camera_order", []) as Array
	var cams: Array = cfg.get("cameras", []) as Array
	_check(cam_order.size() == 12 and cams.size() == 12, "delivery manifest defines 12 stations")
	for i: int in range(EXPECTED_STATIONS.size()):
		if i < cam_order.size():
			_check(str(cam_order[i]) == EXPECTED_STATIONS[i], "Station[%d] == %s" % [i, EXPECTED_STATIONS[i]])

	var cond_order: Array = cfg.get("condition_order", []) as Array
	var conds: Array = cfg.get("conditions", []) as Array
	_check(cond_order.size() == 6 and conds.size() == 6, "delivery manifest defines 6 conditions")
	var cond_by_id: Dictionary = {}
	for c_v: Variant in conds:
		if c_v is Dictionary:
			var cd: Dictionary = c_v as Dictionary
			cond_by_id[str(cd.get("id", ""))] = cd
	for i: int in range(EXPECTED_CONDITIONS.size()):
		if i < cond_order.size():
			_check(str(cond_order[i]) == EXPECTED_CONDITIONS[i], "Condition[%d] == %s" % [i, EXPECTED_CONDITIONS[i]])
	_check(cams.size() * conds.size() == 72, "12 stations x 6 conditions == 72 base shots")

	_check(bool((cond_by_id.get("noon_clear", {}) as Dictionary).get("independentPassRequired", false)) == true, "noon_clear requires independent pass")
	_check(bool((cond_by_id.get("overcast", {}) as Dictionary).get("independentPassRequired", false)) == true, "overcast requires independent pass")

	var policy: Dictionary = cfg.get("honesty_policy", {}) as Dictionary
	_check(bool(policy.get("native_gpu_required", false)) == true, "honesty_policy requires native GPU")
	_check(bool(policy.get("allow_dummy_headless", true)) == false, "honesty_policy forbids dummy headless")
	_check(bool(policy.get("allow_mock_renderer", true)) == false, "honesty_policy forbids mock renderer")
	_check(bool(policy.get("allow_cpu_replay", true)) == false, "honesty_policy forbids cpu replay")
	_check(bool(policy.get("allow_profile_mixing", true)) == false, "honesty_policy forbids profile mixing")
	_check(bool(policy.get("allow_dusk_compensation_for_noon_or_overcast", true)) == false, "honesty_policy forbids dusk compensation")

	var profiles: Dictionary = cfg.get("profiles", {}) as Dictionary
	var p_native: Dictionary = profiles.get("native_1080p", {}) as Dictionary
	var p_scaling: Dictionary = profiles.get("default_player_scaling", {}) as Dictionary
	_check(not p_native.is_empty() and not p_scaling.is_empty(), "Both native_1080p and default_player_scaling profiles exist")
	_check(bool(p_native.get("bypass_hidpi_scaling", false)) == true and bool(p_native.get("mix_allowed", true)) == false, "native_1080p bypasses HiDPI scaling and forbids mixing")
	_check(bool(p_scaling.get("bypass_hidpi_scaling", true)) == false and bool(p_scaling.get("mix_allowed", true)) == false, "default_player_scaling keeps player scaling and forbids mixing")
	_check(str(p_native.get("output_subdir", "")) != str(p_scaling.get("output_subdir", "")), "Track A and Track B declare distinct output subdirs")

	# 2. Verify 5 capitals in world_atlas_v1.json and every delivery station inside atlas bounds
	var atlas_raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ATLAS_JSON_PATH))
	_check(atlas_raw is Dictionary, "world_atlas_v1.json parses cleanly")
	if atlas_raw is Dictionary:
		var atlas: Dictionary = atlas_raw as Dictionary
		var bounds: Array = atlas.get("bounds", []) as Array
		_check(bounds.size() == 4, "world_atlas_v1.json defines 4-element world bounds")
		var capital_ids: Dictionary = {}
		for site_v: Variant in (atlas.get("sites", []) as Array):
			if site_v is Dictionary:
				var sd: Dictionary = site_v as Dictionary
				if str(sd.get("kind", "")) == "capital":
					capital_ids[str(sd.get("id", ""))] = true
		for req_cap: String in REQUIRED_CAPITALS:
			_check(capital_ids.has(req_cap), "world_atlas_v1.json defines capital '%s'" % req_cap)
		if bounds.size() == 4:
			var min_x: float = float(bounds[0])
			var min_z: float = float(bounds[1])
			var max_x: float = float(bounds[2])
			var max_z: float = float(bounds[3])
			for cam_v: Variant in cams:
				if cam_v is Dictionary:
					var cd: Dictionary = cam_v as Dictionary
					var p: Array = cd.get("pos", [0.0, 0.0, 0.0]) as Array
					_check(
						float(p[0]) >= min_x and float(p[0]) <= max_x and float(p[2]) >= min_z and float(p[2]) <= max_z,
						"Delivery station '%s' lies within world atlas bounds" % str(cd.get("id", ""))
					)

	# 3. Verify all 7 landform families exist in data/worldgen/landforms/catalog.v1.json
	var repo_root: String = ProjectSettings.globalize_path("res://").rstrip("/").get_base_dir()
	var lf_path: String = repo_root.path_join("data/worldgen/landforms/catalog.v1.json")
	_check(FileAccess.file_exists(lf_path), "Landform catalog exists at data/worldgen/landforms/catalog.v1.json")
	if FileAccess.file_exists(lf_path):
		var lf_raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(lf_path))
		_check(lf_raw is Dictionary, "Landform catalog parses cleanly")
		if lf_raw is Dictionary:
			var seen_lf: Dictionary = {}
			for entry_v: Variant in ((lf_raw as Dictionary).get("entries", []) as Array):
				if entry_v is Dictionary:
					var gen: String = str((entry_v as Dictionary).get("generator", "")).strip_edges().to_lower()
					if not gen.is_empty():
						seen_lf[gen] = true
			for fam: String in REQUIRED_LANDFORM_FAMILIES:
				_check(seen_lf.has(fam), "Landform catalog covers family '%s'" % fam)

	# 4. Verify moving-camera track in visual_tour_v07.json
	var v07_cfg: Dictionary = CaptureClass.load_tour_config(V07_TOUR_JSON_PATH)
	_check(bool(v07_cfg.get("ok", false)), "visual_tour_v07.json loads cleanly for moving-camera track")
	var found_walkthrough: bool = false
	for cam_v: Variant in (v07_cfg.get("cameras", []) as Array):
		if cam_v is Dictionary and str((cam_v as Dictionary).get("id", "")) == "Walkthrough":
			var wt: Dictionary = cam_v as Dictionary
			found_walkthrough = (str(wt.get("mode", "")) == "walkthrough_sequence" and (wt.get("waypoints", []) as Array).size() >= 4)
	_check(found_walkthrough, "Moving-camera Walkthrough sequence (>= 4 waypoints) exists")


func _test_headless_dummy_honesty_and_fake_gpu_rejection() -> void:
	var probe: Dictionary = CaptureClass.probe_native_renderer()
	_check(not bool(probe.get("available", true)), "Headless probe marks available=false")
	_check(str(probe.get("status", "")) == "native_renderer_unavailable", "Headless probe status == native_renderer_unavailable")
	_check(str(probe.get("proof_backend", "")) == "dummy_headless", "Headless probe proof_backend == dummy_headless")
	_check(bool(probe.get("native_godot_forward_plus", true)) == false, "Headless probe native_godot_forward_plus=false")
	_check(bool(probe.get("is_native_gpu_verified", true)) == false, "Headless probe is_native_gpu_verified=false")
	_check(str(probe.get("graphics_api", "")) == "dummy", "Headless probe graphics_api == dummy")

	# Verify trusted GPU probe guard rejects every fake / software renderer and accepts real Forward+ GPUs
	var real_probe: Dictionary = {
		"available": true,
		"native_godot_forward_plus": true,
		"is_mock_test": false,
		"mock_simulated_forward_plus": false,
		"proof_backend": "godot_native_forward_plus",
		"rendering_method": "forward_plus",
		"display_server": "Windows",
		"gpu_device": "NVIDIA GeForce RTX 4060",
		"rendering_driver": "vulkan",
		"graphics_api": "vulkan",
	}
	_check(CaptureClass.is_trusted_native_gpu_probe(real_probe, false) == true, "Authentic RTX 4060 Vulkan Forward+ probe accepted")
	_check(CaptureClass.is_trusted_native_gpu_probe(real_probe, true) == false, "Mock hook flag ALWAYS rejected even with real probe strings")

	for fake_gpu: String in [
		"Dummy/Headless",
		"Mock Forward+ GPU",
		"CPU Replay Device",
		"Google SwiftShader",
		"llvmpipe (LLVM 17.0)",
		"Mesa software rasterizer",
		"Microsoft Basic Render Driver",
		"None",
		"",
	]:
		var bad_probe: Dictionary = real_probe.duplicate(true)
		bad_probe["gpu_device"] = fake_gpu
		_check(CaptureClass.is_trusted_native_gpu_probe(bad_probe, false) == false, "Trusted probe guard rejects fake gpu_device '%s'" % fake_gpu)

	var world := MockDeliveryWorld.new()
	root.add_child(world)
	var orig_minutes: float = world._world_minutes

	var cap = CaptureClass.new()
	var err: Error = cap.begin_capture(world, {
		"tour_id": "delivery",
		"tour_profile": "native_1080p",
		"tour_config_path": DELIVERY_TOUR_JSON_PATH,
		"output_dir": _temp_root_abs.path_join("dummy_refusal"),
	})
	_check(err == ERR_UNAVAILABLE, "begin_capture under headless Dummy returns ERR_UNAVAILABLE")
	var rec: Dictionary = cap.build_receipt()
	_check(bool(rec.get("ok", true)) == false, "Dummy delivery receipt ok=false")
	_check(str(rec.get("status", "")) == "native_renderer_unavailable", "Dummy delivery receipt status == native_renderer_unavailable")
	_check(str(rec.get("proof_backend", "")) == "dummy_headless", "Dummy delivery receipt tags proof_backend=dummy_headless")
	_check(bool(rec.get("native_godot_forward_plus", true)) == false, "Dummy delivery receipt tags native_godot_forward_plus=false")
	_check(bool(rec.get("is_native_gpu_verified", true)) == false, "Dummy delivery receipt tags is_native_gpu_verified=false")
	_check(str(rec.get("device", "")).to_lower().contains("dummy") or str(rec.get("device", "")).to_lower().contains("headless"), "Dummy delivery receipt exposes Dummy/Headless device so gate rejects it")
	_check(absf(world._world_minutes - orig_minutes) <= 0.001, "Dummy refusal performs zero world mutation")

	root.remove_child(world)
	world.free()


func _test_full_72_shot_native_1080p_receipt_builder() -> void:
	var world := MockDeliveryWorld.new()
	root.add_child(world)
	world.player.camera.make_current()
	var orig_minutes: float = world._world_minutes
	var orig_weather: int = world._weather_index

	var out_dir: String = _temp_root_abs.path_join("native_1080p")
	var mock_hook: Dictionary = _make_fast_mock_hook("Mock Delivery 72-Shot GPU")

	var cap = CaptureClass.new()
	var err: Error = cap.begin_capture(world, {
		"tour_id": "delivery",
		"tour_profile": "native_1080p",
		"scaling_mode": "native_1080p",
		"tour_config_path": DELIVERY_TOUR_JSON_PATH,
		"output_dir": out_dir,
		"quality_tier": "High",
		"commit": "ba19280385d64f9e1584fd01d600e5329c53e127",
		"min_streaming_frames": 1,
		"stable_ready_frames": 1,
		"min_history_frames": 2,
		"max_wait_frames": 10,
		"mock_renderer_hook": mock_hook,
	})
	_check(err == OK, "72-shot delivery capture begin_capture returns OK under test mock hook")

	var steps: int = 0
	var last_poll: Dictionary = {}
	while cap.is_active() and steps < 2500:
		steps += 1
		last_poll = cap.poll_capture()

	_check(steps < 2500 and not cap.is_active(), "72-shot delivery tour completed cleanly in %d steps" % steps)
	_check(bool(last_poll.get("done", false)) and bool(last_poll.get("ok", false)), "72-shot delivery tour final poll done=true ok=true")

	var receipt: Dictionary = cap.build_receipt()
	_check(int(receipt.get("captures_expected", 0)) == 72, "72-shot delivery receipt captures_expected == 72 (got %d)" % int(receipt.get("captures_expected", 0)))
	_check(int(receipt.get("captures_completed", 0)) == 72, "72-shot delivery receipt captures_completed == 72 (got %d)" % int(receipt.get("captures_completed", 0)))
	_check(str(receipt.get("delivery_contract_version", "")) == "m1_01_native_gpu_delivery_72_shot_v1", "Receipt stamps M1-01 delivery_contract_version")
	_check(str(receipt.get("tour_profile", "")) == "native_1080p" and str(receipt.get("scaling_mode", "")) == "native_1080p", "Receipt pins Track A native_1080p profile & scaling_mode")

	# CRITICAL HONESTY CHECK: mock hook run MUST be tagged non-GPU so delivery gate hard-rejects it!
	_check(bool(receipt.get("is_mock_test", false)) == true, "Mock delivery receipt honestly tags is_mock_test=true")
	_check(bool(receipt.get("native_godot_forward_plus", true)) == false, "Mock delivery receipt NEVER claims native_godot_forward_plus=true")
	_check(bool(receipt.get("is_native_gpu_verified", true)) == false, "Mock delivery receipt NEVER claims is_native_gpu_verified=true")
	_check(str(receipt.get("graphics_api", "")) == "dummy", "Mock delivery receipt sets graphics_api='dummy' so gate rejects it")

	# Verify anti-dusk-masking: _v7_style_override_active was disabled during all 12 noon_clear & 12 overcast captures
	_check(world.noon_style_override_observed.size() == 12, "Observed all 12 noon_clear shots during capture (got %d)" % world.noon_style_override_observed.size())
	_check(world.overcast_style_override_observed.size() == 12, "Observed all 12 overcast shots during capture (got %d)" % world.overcast_style_override_observed.size())
	var dusk_override_leaked: bool = false
	for flg: bool in world.noon_style_override_observed:
		if flg:
			dusk_override_leaked = true
	for flg: bool in world.overcast_style_override_observed:
		if flg:
			dusk_override_leaked = true
	_check(not dusk_override_leaked, "Anti-dusk-masking: _v7_style_override_active forced false on every noon_clear and overcast shot")

	# Verify EVERY shot has all 24 mandatory provenance fields, valid PNG + IHDR + SHA-256, and zero profile mixing
	var captures: Array = receipt.get("captures", []) as Array
	var seen_pairs: Dictionary = {}
	var all_fields_ok: bool = true
	var all_pngs_ok: bool = true
	var all_non_gpu_tagged: bool = true
	var all_native_mode: bool = true
	for shot_v: Variant in captures:
		var shot: Dictionary = shot_v as Dictionary
		var pair_key: String = "%s__%s" % [str(shot.get("base_camera_id", "")), str(shot.get("condition_id", ""))]
		seen_pairs[pair_key] = true
		for field: String in REQUIRED_RECEIPT_FIELDS:
			if not shot.has(field) or shot[field] == null:
				all_fields_ok = false
				printerr("[FAIL] Shot '%s' missing provenance field '%s'" % [pair_key, field])
		if bool(shot.get("is_native_gpu_verified", true)) != false or bool(shot.get("is_mock_test", false)) != true:
			all_non_gpu_tagged = false
		if str(shot.get("scaling_mode", "")) != "native_1080p" or str(shot.get("tour_profile", "")) != "native_1080p":
			all_native_mode = false

		var png_path: String = str(shot.get("image_path", ""))
		var expected_sha: String = str(shot.get("screenshot_sha256", ""))
		if not FileAccess.file_exists(png_path):
			all_pngs_ok = false
		else:
			var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(png_path)
			var sha_actual: String = _sha256_bytes(raw_bytes)
			if sha_actual != expected_sha or not _has_valid_png_ihdr(raw_bytes):
				all_pngs_ok = false

	_check(seen_pairs.size() == 72, "All 72 unique (station, condition) pairs captured (got %d)" % seen_pairs.size())
	_check(all_fields_ok, "Every one of 72 shots populates all 24 mandatory provenance fields")
	_check(all_pngs_ok, "Every one of 72 shots wrote a valid non-empty PNG matching screenshot_sha256")
	_check(all_non_gpu_tagged, "Every mock shot honestly tags is_native_gpu_verified=false & is_mock_test=true")
	_check(all_native_mode, "Every Track A shot strictly pins scaling_mode=native_1080p")

	# Verify M4-03 per-shot visual_metrics, specialty_shots (7 landforms + 5 capitals + 4 domains), & moving_camera_sequences
	var all_vm_ok: bool = true
	for shot_v: Variant in captures:
		var sd: Dictionary = shot_v as Dictionary
		var vm: Dictionary = sd.get("visual_metrics", {}) as Dictionary
		var rl: Dictionary = sd.get("resolved_lighting", {}) as Dictionary
		var sc: Dictionary = sd.get("scaling_details", {}) as Dictionary
		if str(vm.get("source", "")) != "viewport_image_pixel_analysis" or not vm.has("brightness") or not vm.has("contrast") or not vm.has("contact_shadow_score") or not vm.has("readability_score") or not vm.has("completeness_score"):
			all_vm_ok = false
		if not rl.has("sun_elevation_deg") or bool(sc.get("bypass_hidpi_scaling", false)) != true:
			all_vm_ok = false
	_check(all_vm_ok, "Every base shot emits image-derived visual_metrics, sun_elevation_deg, and bypass_hidpi_scaling")

	var spec_shots: Array = receipt.get("specialty_shots", []) as Array
	_check(spec_shots.size() == 16, "Full delivery tour emits 16 specialty_shots (got %d)" % spec_shots.size())
	var seen_lf: Dictionary = {}
	var seen_cap: Dictionary = {}
	var seen_dom: Dictionary = {}
	var spec_honest: bool = true
	for sp_v: Variant in spec_shots:
		var sp: Dictionary = sp_v as Dictionary
		if str(sp.get("shot_kind", "")) != "specialty" or bool(sp.get("is_native_gpu_verified", true)) != false or bool(sp.get("is_mock_test", false)) != true:
			spec_honest = false
		if not str(sp.get("landform_family", "")).is_empty():
			seen_lf[str(sp["landform_family"])] = true
		if not str(sp.get("capital_id", "")).is_empty():
			seen_cap[str(sp["capital_id"])] = true
		if not str(sp.get("specialty_domain", "")).is_empty():
			seen_dom[str(sp["specialty_domain"])] = true
	_check(seen_lf.size() == 7 and seen_cap.size() == 5 and seen_dom.size() == 4, "specialty_shots cover 7 landforms, 5 capitals, and 4 domains")
	_check(spec_honest, "Every mock specialty shot honestly tags shot_kind=specialty and is_native_gpu_verified=false")

	var mv_seqs: Array = receipt.get("moving_camera_sequences", []) as Array
	_check(mv_seqs.size() >= 1, "Full delivery tour emits moving_camera_sequences telemetry (got %d)" % mv_seqs.size())
	if not mv_seqs.is_empty():
		var mv0: Dictionary = mv_seqs[0] as Dictionary
		_check(int(mv0.get("frames_captured", 0)) >= 30, "moving_camera_sequences captures >= 30 frames (got %d)" % int(mv0.get("frames_captured", 0)))
		_check(mv0.has("flicker_count") and mv0.has("lod_pop_count") and mv0.has("temporal_ghosting_score") and mv0.has("horizon_seam_p95_px") and mv0.has("horizon_seam_continuity"), "moving_camera_sequences emits flicker/LOD/ghosting/horizon_seam telemetry")
		_check(bool(mv0.get("is_native_gpu_verified", true)) == false and bool(mv0.get("is_mock_test", false)) == true, "Mock moving_camera_sequences honestly tags is_native_gpu_verified=false & is_mock_test=true")

	# Verify clean world restoration
	_check(bool(receipt.get("restored", false)), "World restored flag set true")
	_check(world.hud.visible == true, "HUD visibility restored")
	_check(world.player.visible == true and world.player.camera.current == true, "Player visibility and original Camera3D restored")
	_check(absf(world._world_minutes - orig_minutes) <= 0.001, "World clock restored")
	_check(world._weather_index == orig_weather, "World weather index restored")
	_check(world.get_node_or_null(CaptureClass.TEMP_CAPTURE_CAMERA_NAME) == null, "Temporary capture camera removed and freed")
	_check(world.tree_exiting.get_connections().is_empty(), "Zero leaked tree_exiting signals")

	root.remove_child(world)
	world.free()


func _test_strict_dual_track_separation_and_scaling_telemetry() -> void:
	# Track A (native_1080p) vs Track B (default_player_scaling) inside dedicated SubViewports
	var vp_native := SubViewport.new()
	vp_native.name = "MockNativeViewport"
	vp_native.size = Vector2i(1920, 1080)
	vp_native.scaling_3d_mode = Viewport.SCALING_3D_MODE_BILINEAR
	vp_native.scaling_3d_scale = 1.0
	root.add_child(vp_native)

	var world_a := MockDeliveryWorld.new()
	vp_native.add_child(world_a)

	var vp_scaled := SubViewport.new()
	vp_scaled.name = "MockDefaultScalingViewport"
	vp_scaled.size = Vector2i(2560, 1440)
	vp_scaled.scaling_3d_mode = Viewport.SCALING_3D_MODE_FSR2
	vp_scaled.scaling_3d_scale = 0.75
	root.add_child(vp_scaled)

	var world_b := MockDeliveryWorld.new()
	vp_scaled.add_child(world_b)

	var cap_a = CaptureClass.new()
	var err_a: Error = cap_a.begin_capture(world_a, {
		"tour_id": "delivery",
		"tour_profile": "native_1080p",
		"tour_config_path": DELIVERY_TOUR_JSON_PATH,
		"camera_ids": ["noon_market_plaza"],
		"condition_ids": ["noon_clear", "overcast"],
		"output_dir": _temp_root_abs.path_join("track_a_native"),
		"min_streaming_frames": 1,
		"stable_ready_frames": 1,
		"min_history_frames": 2,
		"mock_renderer_hook": _make_fast_mock_hook("Mock Track A GPU"),
	})
	_check(err_a == OK, "Track A (native_1080p) capture starts cleanly")
	while cap_a.is_active():
		cap_a.poll_capture()
	var rec_a: Dictionary = cap_a.build_receipt()

	var cap_b = CaptureClass.new()
	var err_b: Error = cap_b.begin_capture(world_b, {
		"tour_id": "delivery",
		"tour_profile": "default_player_scaling",
		"tour_config_path": DELIVERY_TOUR_JSON_PATH,
		"camera_ids": ["noon_market_plaza"],
		"condition_ids": ["noon_clear", "overcast"],
		"output_dir": _temp_root_abs.path_join("track_b_scaling"),
		"min_streaming_frames": 1,
		"stable_ready_frames": 1,
		"min_history_frames": 2,
		"mock_renderer_hook": _make_fast_mock_hook("Mock Track B GPU"),
	})
	_check(err_b == OK, "Track B (default_player_scaling) capture starts cleanly")
	while cap_b.is_active():
		cap_b.poll_capture()
	var rec_b: Dictionary = cap_b.build_receipt()

	_check(str(rec_a.get("tour_profile", "")) == "native_1080p" and str(rec_a.get("scaling_mode", "")) == "native_1080p", "Track A receipt reports native_1080p")
	_check(str(rec_b.get("tour_profile", "")) == "default_player_scaling" and str(rec_b.get("scaling_mode", "")) == "default_player_scaling", "Track B receipt reports default_player_scaling")
	_check(str(rec_a.get("output_dir", "")) != str(rec_b.get("output_dir", "")), "Track A and Track B output directories are strictly separated")

	var shot_a: Dictionary = ((rec_a.get("captures", []) as Array)[0]) as Dictionary
	var shot_b: Dictionary = ((rec_b.get("captures", []) as Array)[0]) as Dictionary
	var det_a: Dictionary = shot_a.get("scaling_details", {}) as Dictionary
	var det_b: Dictionary = shot_b.get("scaling_details", {}) as Dictionary
	_check(bool(det_a.get("hidpi_cap_active", true)) == false and absf(float(det_a.get("scaling_3d_scale", 0.0)) - 1.0) <= 0.001, "Track A scaling_details confirms 1:1 scale=1.0 and hidpi_cap_active=false")
	_check(bool(det_b.get("hidpi_cap_active", false)) == true and absf(float(det_b.get("scaling_3d_scale", 0.0)) - 0.75) <= 0.001 and str(det_b.get("viewport_scaling_3d_mode", "")) == "fsr2", "Track B scaling_details confirms FSR2 scaled policy (scale=0.75, hidpi_cap_active=true)")

	# Verify default output dir resolution separates native_1080p vs default_player_scaling when output_dir is omitted
	var cap_def_a = CaptureClass.new()
	cap_def_a.begin_capture(world_a, {
		"tour_id": "delivery",
		"tour_profile": "native_1080p",
		"tour_config_path": DELIVERY_TOUR_JSON_PATH,
		"camera_ids": ["noon_market_plaza"],
		"condition_ids": ["noon_clear"],
		"mock_renderer_hook": _make_fast_mock_hook("Mock Default Dir A"),
	})
	var dir_def_a: String = str(cap_def_a.build_receipt().get("output_dir", ""))
	cap_def_a.cancel_capture()

	var cap_def_b = CaptureClass.new()
	cap_def_b.begin_capture(world_b, {
		"tour_id": "delivery",
		"tour_profile": "default_player_scaling",
		"tour_config_path": DELIVERY_TOUR_JSON_PATH,
		"camera_ids": ["noon_market_plaza"],
		"condition_ids": ["noon_clear"],
		"mock_renderer_hook": _make_fast_mock_hook("Mock Default Dir B"),
	})
	var dir_def_b: String = str(cap_def_b.build_receipt().get("output_dir", ""))
	cap_def_b.cancel_capture()

	_check(dir_def_a.ends_with("/native_1080p"), "Default Track A output_dir ends with /native_1080p (got '%s')" % dir_def_a)
	_check(dir_def_b.ends_with("/default_player_scaling"), "Default Track B output_dir ends with /default_player_scaling (got '%s')" % dir_def_b)
	_check(dir_def_a != dir_def_b, "Default Track A and Track B output dirs never collide")

	vp_native.remove_child(world_a)
	world_a.free()
	root.remove_child(vp_native)
	vp_native.free()

	vp_scaled.remove_child(world_b)
	world_b.free()
	root.remove_child(vp_scaled)
	vp_scaled.free()


func _test_specialty_and_moving_camera_capture_contracts() -> void:
	var world := MockDeliveryWorld.new()
	root.add_child(world)
	world.player.camera.make_current()

	# 1. Regional specialty capture config covering 7 landforms + 5 capitals + 4 domains = 16 specialty stations
	var spec_cams: Array = []
	for i: int in range(REQUIRED_LANDFORM_FAMILIES.size()):
		spec_cams.append({
			"id": "spec_landform_%s" % REQUIRED_LANDFORM_FAMILIES[i],
			"mode": "static",
			"pos": [100.0 + float(i) * 40.0, 48.0, -320.0],
			"look_at": [120.0 + float(i) * 40.0, 38.0, -380.0],
			"fov_deg": 64.0,
			"far_m": 4500.0,
		})
	for i: int in range(REQUIRED_CAPITALS.size()):
		spec_cams.append({
			"id": "spec_capital_%s" % REQUIRED_CAPITALS[i],
			"mode": "static",
			"pos": [200.0 + float(i) * 60.0, 56.0, -520.0],
			"look_at": [220.0 + float(i) * 60.0, 42.0, -580.0],
			"fov_deg": 64.0,
			"far_m": 4500.0,
		})
	for i: int in range(REQUIRED_SPECIALTY_DOMAINS.size()):
		spec_cams.append({
			"id": "spec_domain_%s" % REQUIRED_SPECIALTY_DOMAINS[i],
			"mode": "static",
			"pos": [300.0 + float(i) * 30.0, 26.0, -720.0],
			"look_at": [315.0 + float(i) * 30.0, 22.0, -760.0],
			"fov_deg": 62.0,
			"far_m": 3200.0,
		})

	var cap_spec = CaptureClass.new()
	var err_s: Error = cap_spec.begin_capture(world, {
		"tour_id": "delivery_specialty",
		"tour_profile": "native_1080p",
		"tour_config": {
			"tour_id": "delivery_specialty",
			"world_seed": 20261221,
			"cameras": spec_cams,
		},
		"output_dir": _temp_root_abs.path_join("specialty"),
		"min_streaming_frames": 1,
		"stable_ready_frames": 1,
		"min_history_frames": 2,
		"mock_renderer_hook": _make_fast_mock_hook("Mock Specialty GPU"),
	})
	_check(err_s == OK, "Specialty capture (7 landforms + 5 capitals + 4 domains) starts cleanly")
	while cap_spec.is_active():
		cap_spec.poll_capture()
	var rec_s: Dictionary = cap_spec.build_receipt()
	_check(int(rec_s.get("captures_completed", 0)) == 16, "Specialty capture completed all 16 shots (got %d)" % int(rec_s.get("captures_completed", 0)))

	# 2. Moving-camera walkthrough sequence capture from visual_tour_v07.json
	var cap_mv = CaptureClass.new()
	var err_mv: Error = cap_mv.begin_capture(world, {
		"tour_id": "delivery_moving",
		"tour_profile": "native_1080p",
		"tour_config_path": V07_TOUR_JSON_PATH,
		"camera_ids": ["Walkthrough"],
		"output_dir": _temp_root_abs.path_join("moving_camera"),
		"min_streaming_frames": 1,
		"stable_ready_frames": 1,
		"min_history_frames": 2,
		"mock_renderer_hook": _make_fast_mock_hook("Mock Moving Camera GPU"),
	})
	_check(err_mv == OK, "Moving-camera Walkthrough sequence starts cleanly")
	while cap_mv.is_active():
		cap_mv.poll_capture()
	var rec_mv: Dictionary = cap_mv.build_receipt()
	_check(int(rec_mv.get("captures_completed", 0)) == 5, "Moving-camera Walkthrough captured all 5 waypoints (got %d)" % int(rec_mv.get("captures_completed", 0)))
	var mv_caps: Array = rec_mv.get("captures", []) as Array
	if not mv_caps.is_empty():
		var first_mv: Dictionary = mv_caps[0] as Dictionary
		_check(str(first_mv.get("mode", "")) == "walkthrough_sequence" and int(first_mv.get("waypoint_count", 0)) == 5, "Moving-camera shot records walkthrough_sequence mode & waypoint_count")

	root.remove_child(world)
	world.free()


func _test_zero_orphans_and_rid_leaks() -> void:
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked_orphans: int = maxi(0, orphans_after - _baseline_orphans)
	var root_children_after: int = root.get_child_count()
	var render_objects_after: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var tex_mem_after: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED))
	var buf_mem_after: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_BUFFER_MEM_USED))

	_check(leaked_orphans == 0, "Zero orphan node leaks (before=%d after=%d leaked=%d)" % [_baseline_orphans, orphans_after, leaked_orphans])
	_check(root_children_after == _baseline_root_children, "Zero lingering root children (before=%d after=%d)" % [_baseline_root_children, root_children_after])
	_check(render_objects_after <= _baseline_render_objects, "Zero attributable RenderingServer object leaks (before=%d after=%d)" % [_baseline_render_objects, render_objects_after])
	_check(tex_mem_after <= _baseline_tex_mem, "Zero attributable GPU texture RID memory leaks (before=%d after=%d)" % [_baseline_tex_mem, tex_mem_after])
	_check(buf_mem_after <= _baseline_buf_mem, "Zero attributable GPU buffer RID memory leaks (before=%d after=%d)" % [_baseline_buf_mem, buf_mem_after])


func _make_fast_mock_hook(gpu_label: String) -> Dictionary:
	return {
		"allow_mock_for_headless_test": true,
		"available": true,
		"auto_fire_post_draw": true,
		"gpu_device": gpu_label,
		"gpu_vendor": "MockVendor",
		"rendering_method": "forward_plus",
		"rendering_driver": "mock_vulkan",
		"vram_mb": 2048.0,
		"sample_frame_time_ms": func(_idx: int, step_i: int) -> float:
			return 6.0 + float(step_i) * 0.5,
		"sample_gpu_frame_time_ms": func(_idx: int, step_i: int) -> float:
			return 10.5 + float(step_i) * 0.5,
		"capture_image": func(cam_id: String, idx: int, _frame_id: int) -> Image:
			var img: Image = Image.create(16, 9, false, Image.FORMAT_RGBA8)
			var h: int = absi(cam_id.hash()) + idx * 31
			var r: float = float((h >> 0) & 0xFF) / 255.0
			var g: float = float((h >> 8) & 0xFF) / 255.0
			var b: float = float((h >> 16) & 0xFF) / 255.0
			img.fill(Color(r, g, b, 1.0))
			img.set_pixel(idx % 16, (idx / 16) % 9, Color(0.95, 0.80, 0.25, 1.0))
			return img,
	}


static func _sha256_bytes(data: PackedByteArray) -> String:
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(data)
	return ctx.finish().hex_encode()


static func _has_valid_png_ihdr(data: PackedByteArray) -> bool:
	if data.size() < 24:
		return false
	if data[0] != 0x89 or data[1] != 0x50 or data[2] != 0x4E or data[3] != 0x47:
		return false
	if data[4] != 0x0D or data[5] != 0x0A or data[6] != 0x1A or data[7] != 0x0A:
		return false
	# IHDR chunk length (13) and tag ('IHDR')
	if data[12] != 0x49 or data[13] != 0x48 or data[14] != 0x44 or data[15] != 0x52:
		return false
	var w: int = (int(data[16]) << 24) | (int(data[17]) << 16) | (int(data[18]) << 8) | int(data[19])
	var h: int = (int(data[20]) << 24) | (int(data[21]) << 16) | (int(data[22]) << 8) | int(data[23])
	return w > 0 and h > 0


static func _contains_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF):
			return true
	return false


static func _clean_dir_recursive(abs_dir: String) -> void:
	if abs_dir.is_empty() or not DirAccess.dir_exists_absolute(abs_dir):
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
