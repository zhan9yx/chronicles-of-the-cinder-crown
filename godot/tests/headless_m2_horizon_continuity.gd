extends SceneTree

## Headless Acceptance Test for M2-04:
## Distant Horizon Continuity, Caldera/Ridge Feature Preservation, and
## 7-Family Geological Stratified Distant Shader (`seed_distant_relief.gdshader`).
##
## Strictly headless (zero GUI windows):
##   godot --headless --path godot --script res://tests/headless_m2_horizon_continuity.gd

const DISTANT_SHADER_PATH: String = "res://shaders/seed_distant_relief.gdshader"
const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const MAX_HORIZON_TRIS: int = 120000
const SEED_VAL: int = 202604

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _stage: Node3D = null
var _wg: Node = null
var _horizon_native: Horizon = null
var _horizon_quadtree: Horizon = null


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_m2_horizon_continuity: ", msg)


func _read_json(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	return parsed as Dictionary if parsed is Dictionary else {}


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_shader_compile_and_contracts()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_horizon_continuity_and_feature_preservation()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_weather_modes_and_teardown()
			_phase = 3
			_wait_frames = 2
		3:
			_phase_3_verify_zero_orphan_leaks_and_exit()
			_phase = 4
	return false


func _phase_0_shader_compile_and_contracts() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var is_headless: bool = OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless"
	_check(is_headless, "Must execute strictly headless (display=%s)" % DisplayServer.get_name())

	# 1. Load & compile seed_distant_relief.gdshader in Godot 4.7.2 headless
	_check(ResourceLoader.exists(DISTANT_SHADER_PATH), "seed_distant_relief.gdshader exists")
	var sh: Shader = ResourceLoader.load(DISTANT_SHADER_PATH) as Shader
	_check(sh != null and not sh.code.is_empty(), "seed_distant_relief.gdshader loaded cleanly")
	if sh == null:
		return

	var code: String = sh.code
	_check(not code.contains(" \u00b7 "), "seed_distant_relief.gdshader obeys ASCII character hygiene")
	_check(code.contains("CUSTOM0") and code.contains("CUSTOM1"), "shader consumes CUSTOM0/CUSTOM1 geological channels")
	_check(code.contains("strata_band_m") and code.contains("strata_riser"), "shader implements quantized 2-4m rock strata bands")
	_check(code.contains("scoria_rust") and code.contains("ash_pale") and code.contains("volcanic_snow_resist"), "shader implements volcanic charcoal basalt + rust scoria + pale ash with snow-wash resistance")
	_check(code.contains("sandstone_rock") and code.contains("limestone_rock") and code.contains("glacial_rock"), "shader implements sandstone, limestone karst, and glacial bedrock belts")
	_check(code.contains("piedmont_col") and code.contains("canopy_density"), "shader implements multi-tone piedmont woodland canopy breakup")
	_check(code.contains("AO_LIGHT_AFFECT = clamp(ao_light_affect, 0.0, 0.24)"), "shader enforces exposure-stable AO_LIGHT_AFFECT <= 0.24")
	_check(not code.contains("ALBEDO = mix(ALBEDO"), "shader never bakes aerial fog into ALBEDO")

	var u_list: Array = sh.get_shader_uniform_list()
	var u_names: Dictionary = {}
	for u_v: Variant in u_list:
		if u_v is Dictionary:
			u_names[str((u_v as Dictionary).get("name", ""))] = true

	var required_uniforms: Array[String] = [
		"near_residency",
		"near_tile_origin",
		"near_tile_size_m",
		"alpine_snowline_m",
		"crag_normal_strength",
		"strata_contrast",
		"strata_band_m",
		"ao_light_affect",
		"daylight_factor",
		"weather_overcast",
		"weather_rain_wetness",
		"weather_aerial_clarity",
		"weather_aerial_strength",
		"weather_air_tint",
		"weather_sun_tint",
	]
	for uname: String in required_uniforms:
		_check(u_names.has(uname), "seed_distant_relief.gdshader compiled with uniform '%s'" % uname)

	# Verify material binds shader cleanly
	var test_mat := ShaderMaterial.new()
	test_mat.shader = sh
	_check(test_mat.shader == sh, "ShaderMaterial binds compiled seed_distant_relief.gdshader")


func _phase_1_horizon_continuity_and_feature_preservation() -> void:
	_stage = Node3D.new()
	_stage.name = "M2HorizonContinuityStage"
	root.add_child(_stage)

	var plan_raw: String = FileAccess.get_file_as_string(RELIEF_PLAN_PATH) if FileAccess.file_exists(RELIEF_PLAN_PATH) else ""
	var plan: Dictionary = _read_json(RELIEF_PLAN_PATH)
	_check(not plan.is_empty(), "Loaded capital_relief_v05.json")

	# Path A: Live Rust SeedWorldGenNode with R6 landforms + native seed_distant_relief.gdshader
	if ClassDB.class_exists(&"SeedWorldGenNode"):
		_wg = ClassDB.instantiate(&"SeedWorldGenNode") as Node
		_wg.name = "M2SeedWorldGenNode"
		_stage.add_child(_wg)
		if _wg.has_method("configure_relief_v5"):
			var wg_cfg: Dictionary = _wg.call("configure_relief_v5", SEED_VAL, plan_raw, {"worker_threads": 2, "landforms_r6": true}) as Dictionary
			_check(bool(wg_cfg.get("ok", false)), "SeedWorldGenNode.configure_relief_v5(landforms_r6=true) succeeded")

	_horizon_native = Horizon.new()
	_horizon_native.name = "M2HorizonNative"
	_stage.add_child(_horizon_native)

	var cfg_native: Dictionary = _horizon_native.configure_relief_v5(plan, _wg, {
		"atmosphere_mode": "native",
		"world_root": _stage,
		"seed": SEED_VAL,
		"ring0_outer_m": 256.0,
		"fov_y_deg": 72.0,
		"screen_height_px": 1080.0,
		"error_threshold_px": 1.85,
		"max_total_triangles": MAX_HORIZON_TRIS,
	})
	_check(bool(cfg_native.get("ok", false)), "Horizon.configure_relief_v5(native) succeeded")

	var cam_positions: Array[Vector3] = [
		Vector3(-204.0, 44.0, -548.0),
		Vector3(-420.0, 85.0, 480.0),
	]
	for cam_pos: Vector3 in cam_positions:
		var build_r: Dictionary = _horizon_native.rebuild_relief_rings_atomic(cam_pos, 256.0)
		_check(bool(build_r.get("ok", false)), "Native horizon atomic build succeeded at %s" % str(cam_pos))
		var cont: Dictionary = _horizon_native.verify_horizon_continuity(cam_pos)
		_check(bool(cont.get("ok", false)), "Native horizon continuity passed at %s (tris=%d, seams=%d, gaps=%d)" % [
			str(cam_pos),
			int(cont.get("total_triangles", -1)),
			int(cont.get("cross_ring_seam_errors", -1)),
			int(cont.get("void_gap_count", -1)),
		])
		_check(bool(cont.get("within_budget", false)) and int(cont.get("total_triangles", 0)) <= MAX_HORIZON_TRIS,
			"Native horizon stays strictly within 120k tris (got %d)" % int(cont.get("total_triangles", 0)))
		_check(int(cont.get("cross_ring_seam_errors", 1)) == 0,
			"Native horizon has 0 cross-ring seam errors (got %d)" % int(cont.get("cross_ring_seam_errors", -1)))
		_check(int(cont.get("void_gap_count", 1)) == 0,
			"Native horizon has 0 void gaps (got %d)" % int(cont.get("void_gap_count", -1)))
		_check(int(cont.get("custom_channels_rings", 0)) == 3,
			"All 3 native horizon rings forward CUSTOM0/CUSTOM1 geological channels (got %d)" % int(cont.get("custom_channels_rings", 0)))
		_check(not bool(cont.get("physics_activated", true)), "Native horizon creates 0 physics bodies")

	# Path B: Feature-preserving GDScript quadtree refinement with explicit volcanic caldera inner+outer rim check
	_horizon_quadtree = Horizon.new()
	_horizon_quadtree.name = "M2HorizonQuadtreeCaldera"
	_stage.add_child(_horizon_quadtree)

	var caldera_forms: Array = [
		{
			"id": "m2_test_volcanic_caldera",
			"generator": "volcanic",
			"center_xz": Vector2(1200.0, -2100.0),
			"diameter_m": 1200.0,
			"caldera_inner_radius_frac": 0.24,
			"caldera_outer_radius_frac": 0.35,
		},
		{
			"id": "m2_test_erosion_mesa",
			"generator": "erosion",
			"center_xz": Vector2(-950.0, -1350.0),
			"diameter_m": 640.0,
		},
		{
			"id": "m2_test_coastal_cliffs",
			"generator": "coastal",
			"center_xz": Vector2(420.0, 260.0),
			"diameter_m": 380.0,
		},
	]
	var cfg_qt: Dictionary = _horizon_quadtree.configure_relief_v5(plan, null, {
		"atmosphere_mode": "native",
		"world_root": _stage,
		"seed": SEED_VAL,
		"ring0_outer_m": 256.0,
		"fov_y_deg": 72.0,
		"screen_height_px": 1080.0,
		"error_threshold_px": 1.85,
		"max_total_triangles": MAX_HORIZON_TRIS,
		"landform_features": caldera_forms,
	})
	_check(bool(cfg_qt.get("ok", false)), "Quadtree horizon configured cleanly with landform features")
	var qt_cam := Vector3(0.0, 48.0, 0.0)
	var qt_build: Dictionary = _horizon_quadtree.rebuild_relief_rings_atomic(qt_cam, 256.0)
	_check(bool(qt_build.get("ok", false)), "Quadtree horizon atomic build succeeded")

	var qt_cont: Dictionary = _horizon_quadtree.verify_horizon_continuity(qt_cam)
	_check(bool(qt_cont.get("ok", false)), "Quadtree horizon continuity passed (tris=%d, seams=%d, gaps=%d)" % [
		int(qt_cont.get("total_triangles", -1)),
		int(qt_cont.get("cross_ring_seam_errors", -1)),
		int(qt_cont.get("void_gap_count", -1)),
	])
	_check(int(qt_cont.get("total_triangles", 0)) <= MAX_HORIZON_TRIS,
		"Quadtree horizon within 120k tris (got %d)" % int(qt_cont.get("total_triangles", 0)))
	_check(int(qt_cont.get("cross_ring_seam_errors", 1)) == 0,
		"Quadtree horizon has 0 cross-ring seam errors")
	_check(int(qt_cont.get("custom_channels_rings", 0)) == 3,
		"Quadtree horizon populates CUSTOM0/CUSTOM1 on all 3 rings (got %d)" % int(qt_cont.get("custom_channels_rings", 0)))

	var fref: Dictionary = _horizon_quadtree.get_feature_refinement_stats()
	var in_leaves: int = int(fref.get("caldera_inner_rim_leaves", 0))
	var out_leaves: int = int(fref.get("caldera_outer_rim_leaves", 0))
	_check(in_leaves >= 4, "Quadtree preserves volcanic inner caldera rim leaves (got %d)" % in_leaves)
	_check(out_leaves >= 4, "Quadtree preserves volcanic outer caldera rim leaves (got %d)" % out_leaves)


func _phase_2_weather_modes_and_teardown() -> void:
	# Verify shader parameter sync across bright noon sun, overcast, rain, dusk, and night.
	var weather_cases: Array[Dictionary] = [
		{"name": "noon_clear", "daylight_factor": 1.0, "overcast": 0.05, "rain_wetness": 0.0, "aerial_clarity": 1.0},
		{"name": "overcast", "daylight_factor": 0.72, "overcast": 0.82, "rain_wetness": 0.15, "aerial_clarity": 0.52},
		{"name": "rain", "daylight_factor": 0.56, "overcast": 0.90, "rain_wetness": 0.88, "aerial_clarity": 0.34},
		{"name": "dusk", "daylight_factor": 0.32, "overcast": 0.24, "rain_wetness": 0.0, "aerial_clarity": 0.82},
		{"name": "night", "daylight_factor": 0.06, "overcast": 0.18, "rain_wetness": 0.0, "aerial_clarity": 0.88},
	]
	var mat: ShaderMaterial = _horizon_native.get_aerial_material()
	_check(mat != null, "Horizon exposes compiled distant relief ShaderMaterial")
	if mat != null:
		for wc: Dictionary in weather_cases:
			var wres: Dictionary = _horizon_native.sync_distant_weather_state(wc)
			_check(bool(wres.get("ok", false)) and bool(wres.get("applied", false)),
				"Weather preset '%s' applied cleanly to seed_distant_relief.gdshader" % str(wc["name"]))
			var p_day: float = float(mat.get_shader_parameter("daylight_factor"))
			var p_ov: float = float(mat.get_shader_parameter("weather_overcast"))
			var p_rw: float = float(mat.get_shader_parameter("weather_rain_wetness"))
			var p_cl: float = float(mat.get_shader_parameter("weather_aerial_clarity"))
			_check(is_equal_approx(p_day, float(wc["daylight_factor"])), "%s daylight_factor synced" % str(wc["name"]))
			_check(is_equal_approx(p_ov, float(wc["overcast"])), "%s weather_overcast synced" % str(wc["name"]))
			_check(is_equal_approx(p_rw, float(wc["rain_wetness"])), "%s weather_rain_wetness synced" % str(wc["name"]))
			_check(is_equal_approx(p_cl, float(wc["aerial_clarity"])), "%s weather_aerial_clarity synced" % str(wc["name"]))

	# Clean teardown of all allocated nodes
	if _horizon_native != null:
		_horizon_native.detach_from_world()
		_horizon_native.free()
		_horizon_native = null
	if _horizon_quadtree != null:
		_horizon_quadtree.detach_from_world()
		_horizon_quadtree.free()
		_horizon_quadtree = null
	if _wg != null:
		_wg.free()
		_wg = null
	if _stage != null:
		_stage.free()
		_stage = null


func _phase_3_verify_zero_orphan_leaks_and_exit() -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - _baseline_orphans
	_check(orphan_delta == 0, "Zero orphan node leaks after teardown (delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS headless_m2_horizon_continuity: %d/%d checks passed (0 orphan leaks)" % [_checks, _checks])
		quit(0)
	else:
		printerr("FAIL headless_m2_horizon_continuity: %d/%d checks failed" % [_failures.size(), _checks])
		quit(1)
