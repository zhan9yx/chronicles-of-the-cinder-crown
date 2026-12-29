extends SceneTree

## Headless Acceptance Test for WP-070-Q:
## Far Mountain Orography, Hard-Edge Strata Normal Splitting, Mid-Distance CanopyPatch
## Forest Belt (120-1400 m), and Single-Source Unified Atmosphere.
##
## Strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_v07_horizon_layers.gd
##
## Verifies:
## 1. Shader syntax, world-coordinate strata phase, SPIR-V compilation, and character hygiene
##    across `seed_aerial_composite.glsl`, `seed_horizon_aerial.gdshaderinc`, and Horizon shaders.
## 2. `SeedAerialCompositor.sync_aerial_state(lighting_frame, atmosphere)`:
##    - Sun direction drift strictly `< 0.1 deg` across SeedLightingFrame, DirectionalLight3D,
##      SeedAerialCompositor, Horizon aerial/terrain/water/forest-belt materials, and scene shaders.
##    - ZERO double-fog integration (`active_fog_passes == 1`, `double_fog_count == 0`) BOTH when
##      compositor is active AND in every explicit single fallback fog mode (`material_aerial`,
##      `distance_haze`, `env_fog`).
##    - Near VolumetricFog partitioned cleanly (`volumetric_fog_sky_affect == 0.0`, no double near/far
##      optical depth integration), sky depth untouched, water surface air-column depth preserved.
## 3. H3 and City Overview (V1) real Horizon meshes:
##    - Resolve >= 3 distinct real terrain depth layers (`near_headland`, `mid_hills`, `far_alpine_peaks`)
##      with 0.00% L18/L20 occlusion and open Citadel backdrop saddle (< 7.0 deg).
##    - Hard-edge normal splitting on exposed rock cliffs/strata vs smooth shared normals on snowfields,
##      raw unbaked mountain albedo (zero grey fog soup), and continuous WP-070-N CanopyPatch forest
##      belt geometry across 120-1400 m.
##    - Silhouette simplification error `P95 <= 2.0 px` preserved within `<= 120,000` tris.
## 4. Strict zero orphan-node, zero RID, and zero physics-body leak teardown (`orphan_delta == 0`).

const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const CAMERA_PROBES_PATH: String = "res://data/relief_camera_probes.json"
const COMPOSITE_GLSL_PATH: String = "res://shaders/seed_aerial_composite.glsl"
const AERIAL_INC_PATH: String = "res://shaders/seed_horizon_aerial.gdshaderinc"
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const CLOUDS_SHADER_PATH: String = "res://shaders/seed_clouds.gdshader"
const MIST_SHADER_PATH: String = "res://shaders/seed_mist.gdshader"
const HAZE_SHADER_PATH: String = "res://shaders/distance_haze.gdshader"

const MAX_HORIZON_TRIS: int = 120000
const MAX_SILHOUETTE_P95_PX: float = 2.0
const MAX_SUN_DRIFT_DEG: float = 0.1

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0

var _plan: Dictionary = {}
var _plan_raw: String = ""
var _probes_doc: Dictionary = {}
var _cameras_by_id: Dictionary = {}

var _stage: Node3D = null
var _sun: DirectionalLight3D = null
var _world_env: WorldEnvironment = null
var _compositor: SeedAerialCompositor = null
var _wg: Node = null
var _horizon: Horizon = null
var _terrain_mat: ShaderMaterial = null
var _clouds_mat: ShaderMaterial = null
var _mist_mat: ShaderMaterial = null
var _haze_mat: ShaderMaterial = null

# Summary metrics
var _max_sun_drift_deg: float = 0.0
var _h3_layers: int = 0
var _v1_layers: int = 0
var _h3_hard_rock_tris: int = 0
var _h3_smooth_snow_tris: int = 0
var _forest_belt_instances: int = 0
var _measured_p95_px: float = -1.0
var _rust_p95_measured: bool = false


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v07_horizon_layers: ", msg)


func _read_json(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	return parsed as Dictionary if parsed is Dictionary else {}


func _percentile(values: Array[float], p: float) -> float:
	if values.is_empty():
		return 0.0
	var s: Array[float] = values.duplicate()
	s.sort()
	var idx: int = clampi(int(ceil(float(s.size()) * p)) - 1, 0, s.size() - 1)
	return s[idx]


func _make_box_landmark(lid: String, lm_spec: Dictionary) -> MeshInstance3D:
	var gpos_a: Array = lm_spec.get("godot_pos", [0.0, 0.0, 0.0]) as Array
	var env_a: Array = lm_spec.get("envelope_m", [48.0, 44.0, 32.0]) as Array
	var gpos := Vector3(float(gpos_a[0]), float(gpos_a[1]), float(gpos_a[2]))
	var env := Vector3(float(env_a[0]), float(env_a[1]), float(env_a[2]))
	var bm := BoxMesh.new()
	bm.size = env
	var mi := MeshInstance3D.new()
	mi.name = "%s_RealLandmarkMesh" % lid
	mi.mesh = bm
	mi.position = Vector3(gpos.x, gpos.y + env.y * 0.5, gpos.z)
	mi.set_meta("relief_category", "landmark")
	mi.set_meta("landmark_id", lid)
	return mi


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_setup_and_shader_contracts()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_verify_unified_aerial_sync_and_fallback()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_verify_sky_and_water_depth_handling()
			_phase = 3
			_wait_frames = 2
		3:
			_phase_3_verify_h3_and_overview_layers_hard_edges_and_canopy()
			_phase = 4
			_wait_frames = 2
		4:
			_phase_4_teardown_and_zero_leak_verify()
			_phase = 5
	return false


func _phase_0_setup_and_shader_contracts() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()

	var is_headless: bool = OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless"
	_check(is_headless, "Must execute strictly headless (display=%s)" % DisplayServer.get_name())

	# 1. Verify shader syntax, SPIR-V compilation, world-strata helpers & character hygiene
	var glsl_rep: Dictionary = SeedAerialCompositor.validate_glsl_shader_contract(COMPOSITE_GLSL_PATH)
	_check(bool(glsl_rep.get("ok", false)), "seed_aerial_composite.glsl contract & syntax valid (errors=%s)" % str(glsl_rep.get("errors", [])))
	_check(bool(glsl_rep.get("spirv_checked", false)) and bool(glsl_rep.get("spirv_ok", false)), "seed_aerial_composite.glsl compiled to valid SPIR-V (err=%s)" % str(glsl_rep.get("spirv_error", "")))

	var inc_code: String = FileAccess.get_file_as_string(AERIAL_INC_PATH) if FileAccess.file_exists(AERIAL_INC_PATH) else ""
	_check(not inc_code.is_empty(), "seed_horizon_aerial.gdshaderinc readable")
	_check(not inc_code.contains(" \u00b7 "), "seed_horizon_aerial.gdshaderinc obeys character hygiene")
	_check(inc_code.contains("float seed_eval_world_strata_phase("), "seed_horizon_aerial.gdshaderinc exposes world-coordinate strata phase helper")
	_check(inc_code.contains("float seed_eval_strata_riser_mask("), "seed_horizon_aerial.gdshaderinc exposes rock strata riser helper")

	for script_path: String in [
		"res://scripts/horizon.gd",
		"res://scripts/seed_aerial_compositor.gd",
	]:
		var s_code: String = FileAccess.get_file_as_string(script_path)
		_check(not s_code.contains(" \u00b7 "), "%s obeys character hygiene" % script_path)

	# 2. Load relief plan & camera probes
	_plan_raw = FileAccess.get_file_as_string(RELIEF_PLAN_PATH) if FileAccess.file_exists(RELIEF_PLAN_PATH) else ""
	_plan = _read_json(RELIEF_PLAN_PATH)
	_probes_doc = _read_json(CAMERA_PROBES_PATH)
	_check(not _plan.is_empty(), "Loaded capital_relief_v05.json")
	_check(not _probes_doc.is_empty(), "Loaded relief_camera_probes.json")

	for c_v: Variant in (_probes_doc.get("cameras", []) as Array):
		if c_v is Dictionary:
			var cd: Dictionary = c_v as Dictionary
			_cameras_by_id[str(cd.get("id", ""))] = cd
	_check(_cameras_by_id.has("H3") and _cameras_by_id.has("V1"), "Canonical H3 and V1 overview probes present")

	# 3. Build live test stage
	SeedLightingFrame.reset_diagnostics()
	_stage = Node3D.new()
	_stage.name = "V07HorizonLayersStage"
	root.add_child(_stage)

	_sun = DirectionalLight3D.new()
	_sun.name = "SunLight"
	_stage.add_child(_sun)

	_world_env = WorldEnvironment.new()
	_world_env.name = "WorldEnvironment"
	_world_env.environment = Environment.new()
	_world_env.compositor = Compositor.new()
	_stage.add_child(_world_env)

	_compositor = SeedAerialCompositor.new()

	# Ring 0 terrain mesh
	var ter_mi := MeshInstance3D.new()
	ter_mi.name = "TerrainChunk_0_0"
	ter_mi.mesh = PlaneMesh.new()
	ter_mi.set_meta("relief_category", "terrain")
	_terrain_mat = ShaderMaterial.new()
	_terrain_mat.shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	ter_mi.material_override = _terrain_mat
	_stage.add_child(ter_mi)

	# Clouds sky dome
	var cl_mi := MeshInstance3D.new()
	cl_mi.name = "CloudDeckDome"
	cl_mi.mesh = SphereMesh.new()
	_clouds_mat = ShaderMaterial.new()
	_clouds_mat.shader = ResourceLoader.load(CLOUDS_SHADER_PATH) as Shader
	cl_mi.material_override = _clouds_mat
	_stage.add_child(cl_mi)

	# Local mist FogVolume
	var mv := FogVolume.new()
	mv.name = "ValleyMistVolume"
	_mist_mat = ShaderMaterial.new()
	_mist_mat.shader = ResourceLoader.load(MIST_SHADER_PATH) as Shader
	mv.material = _mist_mat
	_stage.add_child(mv)

	# Distance haze quad (must suppress when compositor or material_aerial owns fog!)
	var hz_quad := MeshInstance3D.new()
	hz_quad.name = "DistanceHazeQuad"
	hz_quad.mesh = QuadMesh.new()
	_haze_mat = ShaderMaterial.new()
	_haze_mat.shader = ResourceLoader.load(HAZE_SHADER_PATH) as Shader
	hz_quad.material_override = _haze_mat
	_stage.add_child(hz_quad)

	# Real L18 & L20 landmark envelopes
	var hero_root := Node3D.new()
	hero_root.name = "HeroLandmarks"
	_stage.add_child(hero_root)
	var key_lms: Dictionary = _probes_doc.get("key_landmarks", {}) as Dictionary
	hero_root.add_child(_make_box_landmark("L18", key_lms.get("L18", {}) as Dictionary))
	hero_root.add_child(_make_box_landmark("L20", key_lms.get("L20", {}) as Dictionary))

	# Optional live compiled Rust SeedWorldGenNode
	if ClassDB.class_exists(&"SeedWorldGenNode"):
		_wg = ClassDB.instantiate(&"SeedWorldGenNode") as Node
		_wg.name = "LiveRustWorldGenNodeV07"
		_stage.add_child(_wg)
		var wg_cfg: Dictionary = _wg.call("configure_relief_v5", 202604, _plan_raw, {"worker_threads": 2}) as Dictionary
		_check(bool(wg_cfg.get("ok", false)), "Live Rust SeedWorldGenNode.configure_relief_v5 succeeded")

	_horizon = Horizon.new()
	_horizon.name = "HorizonControllerV07"
	_stage.add_child(_horizon)

	var cfg: Dictionary = _horizon.configure_relief_v5(_plan, _wg, {
		"atmosphere_mode": "material_aerial",
		"world_root": _stage,
		"seed": 202604,
		"ring0_outer_m": 256.0,
		"fov_y_deg": 72.0,
		"screen_height_px": 1080.0,
		"error_threshold_px": 1.85,
		"max_total_triangles": MAX_HORIZON_TRIS,
		"single_pass_compositor_active": true,
		"camera_probes": _probes_doc.get("cameras", []),
	})
	_check(bool(cfg.get("ok", false)), "Horizon.configure_relief_v5 initialized cleanly")
	_check(bool(cfg.get("aerial_shader_ok", false)), "Horizon v0.7 spatial shader compiled cleanly with all 7 aerial_* uniforms")

	var hz_mat: ShaderMaterial = _horizon.get_aerial_material()
	var fb_mat: ShaderMaterial = _horizon.get_forest_belt_material()
	_check(hz_mat != null and hz_mat.shader != null, "Horizon exposes compiled aerial ShaderMaterial")
	_check(fb_mat != null and fb_mat.shader != null, "Horizon exposes compiled forest-belt canopy ShaderMaterial")
	if hz_mat != null and hz_mat.shader != null:
		var code: String = hz_mat.shader.code
		_check(code.contains("seed_eval_strata_riser_mask("), "Horizon shader uses shared world-coordinate strata phase helper")
		_check(not code.contains("FOG =") and not code.contains("FOG="), "Horizon shader uses native WorldEnvironment fog with zero custom FOG = writes")
		_check(not code.contains("ALBEDO = mix(ALBEDO"), "Horizon shader delivers unbaked raw mountain albedo (zero ALBEDO fog bake)")
		_check(not code.contains("sin(dip_y"), "Horizon shader has zero horizontal zebra striping")


func _phase_1_verify_unified_aerial_sync_and_fallback() -> void:
	var tick_id: int = 7000
	var presets: Array[String] = ["dawn_golden", "day_clear", "sundown_golden", "overcast"]
	var hz_mat: ShaderMaterial = _horizon.get_aerial_material()
	var fb_mat: ShaderMaterial = _horizon.get_forest_belt_material()
	var w_mat: ShaderMaterial = _horizon.get_water_material() as ShaderMaterial

	# A. Active SeedAerialCompositor mode across all 4 lighting presets
	for pid: String in presets:
		tick_id += 1
		SeedLightingFrame.begin_tick(tick_id)
		var w_state: Dictionary = {"weather_id": "overcast" if pid == "overcast" else "clear"}
		var frame: Dictionary = SeedLightingFrame.resolve_lighting_frame(
			-1.0,
			w_state,
			"High",
			{"preset": pid, "unified_aerial_active": true}
		)
		var apply_r: Dictionary = SeedLightingFrame.apply_lighting_frame(frame, _sun, _world_env, null)
		_check(bool(apply_r.get("ok", false)), "%s SeedLightingFrame.apply_lighting_frame succeeded" % pid)

		var sync_r: Dictionary = _compositor.sync_aerial_state(frame, {
			"env_root": _stage,
			"world_env": _world_env,
			"horizon": _horizon,
			"sun_light": _sun,
			"single_pass_compositor_active": true,
			"attach_to_compositor": true,
		})
		_check(bool(sync_r.get("ok", false)), "%s sync_aerial_state(compositor active) succeeded (%s)" % [pid, str(sync_r.get("active_fog_path", ""))])
		_check(str(sync_r.get("active_fog_path", "")) == "compositor", "%s active_fog_path == compositor" % pid)
		_check(int(sync_r.get("active_fog_passes", -1)) == 1, "%s active_fog_passes == 1 (got %d)" % [pid, int(sync_r.get("active_fog_passes", -1))])
		_check(int(sync_r.get("double_fog_count", -1)) == 0, "%s double_fog_count == 0 (got %d)" % [pid, int(sync_r.get("double_fog_count", -1))])

		var drift: float = float(sync_r.get("max_sun_dir_divergence_deg", 999.0))
		_max_sun_drift_deg = maxf(_max_sun_drift_deg, drift)
		_check(drift < MAX_SUN_DRIFT_DEG, "%s sun direction drift < 0.1 deg (got %.6f)" % [pid, drift])

		# Verify raw unbaked Horizon & zero double fog on every surface
		_check(not _world_env.environment.fog_enabled, "%s legacy env.fog_enabled == false" % pid)
		_check(absf(_world_env.environment.volumetric_fog_sky_affect) <= 0.0001, "%s volumetric_fog_sky_affect == 0.0 (zero sky fogging)" % pid)
		_check(not bool(hz_mat.get_shader_parameter("aerial_fog_enabled")), "%s Horizon aerial_fog_enabled == false when compositor active" % pid)
		_check(not bool(_terrain_mat.get_shader_parameter("aerial_fog_enabled")), "%s Ring 0 terrain aerial_fog_enabled == false when compositor active" % pid)
		_check(not bool(fb_mat.get_shader_parameter("aerial_fog_enabled")), "%s Forest-belt aerial_fog_enabled == false when compositor active" % pid)
		if w_mat != null:
			_check(not bool(w_mat.get_shader_parameter("aerial_fog_enabled")), "%s Water aerial_fog_enabled == false when compositor active" % pid)
		_check(bool(_haze_mat.get_shader_parameter("single_pass_compositor_active")), "%s distance_haze suppressed when compositor active" % pid)
		_check(bool(sync_r.get("near_volumetric_partition_active", false)), "%s near volumetric fog partitioned cleanly with compositor" % pid)

		# Calling horizon.sync_atmosphere while compositor is active must NOT re-enable double fog
		var expected_sun: Vector3 = ((frame["sun"] as Dictionary)["direction"] as Vector3).normalized()
		_horizon.sync_atmosphere(0.85, expected_sun, Color(0.7, 0.8, 0.9), Color(1.0, 0.85, 0.65))
		_check(not bool(hz_mat.get_shader_parameter("aerial_fog_enabled")), "%s Horizon.sync_atmosphere preserves single-pass compositor ownership (0 double fog)" % pid)

		var hz_sun: Vector3 = (hz_mat.get_shader_parameter("aerial_sun_dir") as Vector3).normalized()
		var direct_drift: float = SeedAerialCompositor.angle_deg_between(expected_sun, hz_sun)
		_max_sun_drift_deg = maxf(_max_sun_drift_deg, direct_drift)
		_check(direct_drift < MAX_SUN_DRIFT_DEG, "%s direct LightingFrame vs Horizon sun drift < 0.1 deg (got %.6f)" % [pid, direct_drift])

	# B. Compositor inactive/unsupported -> strictly ONE explicit fallback fog path (ZERO double fog!)
	var golden_frame: Dictionary = SeedLightingFrame.resolve_lighting_frame(
		16.5,
		{"weather_id": "clear"},
		"High",
		{"preset": "sundown_golden", "unified_aerial_active": true}
	)
	SeedLightingFrame.apply_lighting_frame(golden_frame, _sun, _world_env, null)

	for fb_mode: String in ["material_aerial", "distance_haze", "env_fog"]:
		var fb_res: Dictionary = _compositor.sync_aerial_state(golden_frame, {
			"env_root": _stage,
			"world_env": _world_env,
			"horizon": _horizon,
			"sun_light": _sun,
			"compositor_supported": false,
			"fallback_fog_mode": fb_mode,
			"attach_to_compositor": true,
		})
		_check(bool(fb_res.get("ok", false)), "Fallback(%s) sync_aerial_state succeeded" % fb_mode)
		_check(not _compositor.is_single_pass_active(), "Fallback(%s) deactivated SeedAerialCompositor" % fb_mode)
		_check(str(fb_res.get("active_fog_path", "")) == fb_mode, "Fallback(%s) selected exact active_fog_path" % fb_mode)
		_check(int(fb_res.get("active_fog_passes", -1)) == 1, "Fallback(%s) active_fog_passes == 1 (got %d)" % [fb_mode, int(fb_res.get("active_fog_passes", -1))])
		_check(int(fb_res.get("double_fog_count", -1)) == 0, "Fallback(%s) double_fog_count == 0 (got %d)" % [fb_mode, int(fb_res.get("double_fog_count", -1))])
		var fb_drift: float = float(fb_res.get("max_sun_dir_divergence_deg", 999.0))
		_max_sun_drift_deg = maxf(_max_sun_drift_deg, fb_drift)
		_check(fb_drift < MAX_SUN_DRIFT_DEG, "Fallback(%s) sun drift < 0.1 deg (got %.6f)" % [fb_mode, fb_drift])

		var hz_fog_on: bool = bool(hz_mat.get_shader_parameter("aerial_fog_enabled"))
		var ter_fog_on: bool = bool(_terrain_mat.get_shader_parameter("aerial_fog_enabled"))
		var haze_suppressed: bool = bool(_haze_mat.get_shader_parameter("single_pass_compositor_active"))
		var env_fog_on: bool = _world_env.environment.fog_enabled
		if fb_mode == "material_aerial":
			_check(hz_fog_on and ter_fog_on and haze_suppressed and not env_fog_on, "Fallback(material_aerial): ONLY material aerial FOG active")
		elif fb_mode == "distance_haze":
			_check((not hz_fog_on) and (not ter_fog_on) and (not haze_suppressed) and not env_fog_on, "Fallback(distance_haze): ONLY distance_haze active")
		elif fb_mode == "env_fog":
			_check((not hz_fog_on) and (not ter_fog_on) and haze_suppressed and env_fog_on, "Fallback(env_fog): ONLY legacy env.fog active")

	# Re-activate primary compositor before continuing
	var restore_r: Dictionary = _compositor.sync_aerial_state(golden_frame, {
		"env_root": _stage,
		"world_env": _world_env,
		"horizon": _horizon,
		"sun_light": _sun,
		"single_pass_compositor_active": true,
		"attach_to_compositor": true,
	})
	_check(bool(restore_r.get("ok", false)) and _compositor.is_single_pass_active(), "Restored active single-pass SeedAerialCompositor")


func _phase_2_verify_sky_and_water_depth_handling() -> void:
	# 1. Exact directional sky-depth classification (Reverse-Z vs Standard-Z)
	_check(SeedAerialCompositor.is_sky_depth_value(0.0, true), "Reverse-Z depth=0.0 classified as sky")
	_check(not SeedAerialCompositor.is_sky_depth_value(1.0, true), "Reverse-Z near-plane depth=1.0 NOT misclassified as sky")
	_check(not SeedAerialCompositor.is_sky_depth_value(0.25, true), "Reverse-Z geometry depth=0.25 NOT sky")
	_check(SeedAerialCompositor.is_sky_depth_value(1.0, false), "Standard-Z depth=1.0 classified as sky")
	_check(not SeedAerialCompositor.is_sky_depth_value(0.0, false), "Standard-Z near-plane depth=0.0 NOT misclassified as sky")

	# 2. Exact water-surface air-column clamping over submerged seabed (no underwater air-fog double-counting!)
	var params: Dictionary = _compositor.get_aerial_params()
	var cam_pos := Vector3(-320.0, 36.0, -452.0)
	var seabed_pos := Vector3(-120.0, -18.0, 148.0)
	var water_eval: Dictionary = SeedAerialCompositor.evaluate_water_surface_transmittance(cam_pos, seabed_pos, 0.0, params)
	_check(bool(water_eval.get("clamped_to_water_surface", false)), "Submerged seabed ray clamps atmospheric air integration at water surface y=0.0")
	var air_end: Vector3 = water_eval["air_end_pos"] as Vector3
	_check(absf(air_end.y) <= 0.001, "Water air-column endpoint lies on water datum y=0.0 (got %.4f)" % air_end.y)
	var skipped_m: float = float(water_eval.get("underwater_skipped_m", 0.0))
	_check(skipped_m > 100.0, "Underwater path skipped from atmospheric air integration (skipped=%.1fm)" % skipped_m)
	var t_water: float = float(water_eval.get("transmittance", 0.0))
	var t_seabed: float = SeedAerialCompositor.evaluate_transmittance(cam_pos.y, seabed_pos.y, cam_pos.distance_to(seabed_pos), params)
	_check(t_water > t_seabed and t_water > 0.0 and t_water < 1.0, "Water surface transmittance (%.4f) > naive seabed air-fog transmittance (%.4f)" % [t_water, t_seabed])

	# 3. Partitioned near volumetric + mid-far transmittance stays strictly monotonic & continuous 0..4500m
	var depths: Array[float] = [0.0, 25.0, 80.0, 191.5, 192.0, 192.5, 300.0, 640.0, 1600.0, 3000.0, 4500.0]
	var prev_t: float = 1.0001
	var mono_ok: bool = true
	for di: int in range(depths.size()):
		var d: float = depths[di]
		var tv: float = SeedAerialCompositor.evaluate_transmittance(60.0, 60.0 + d * 0.12, d, params)
		if di == 0:
			_check(absf(tv - 1.0) <= 1e-6, "Partitioned T(0) == 1.0")
		elif tv >= prev_t:
			mono_ok = false
		prev_t = tv
	_check(mono_ok, "Partitioned near-volumetric + compositor transmittance strictly monotonically decreasing 0..4500m")


func _audit_ring_mesh_hard_edge_and_raw_albedo(cam_label: String) -> Dictionary:
	var hz_root: Node3D = _horizon.get_horizon_root()
	var bright_snow_verts: int = 0
	var rock_faceted_tris: int = 0
	var snow_smooth_tris: int = 0
	var total_tris: int = 0

	for rname: String in ["HorizonRing1_NearCoarse", "HorizonRing2_MidFoothills", "HorizonRing3_FarAlpineSea"]:
		var rnode: Node = hz_root.get_node_or_null(rname)
		var mi: MeshInstance3D = rnode.get_node_or_null("TerrainSkirtMesh") as MeshInstance3D if rnode != null else null
		if mi == null or mi.mesh == null or mi.mesh.get_surface_count() == 0:
			continue
		var arrs: Array = mi.mesh.surface_get_arrays(0)
		var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
		var nrms: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array
		var cols: PackedColorArray = arrs[Mesh.ARRAY_COLOR] as PackedColorArray
		var idxs: PackedInt32Array = arrs[Mesh.ARRAY_INDEX] as PackedInt32Array
		total_tris += idxs.size() / 3

		# Track vertex reuse count to verify hard-edge rock splits vs shared smooth snow vertices
		var use_count: PackedInt32Array = PackedInt32Array()
		use_count.resize(verts.size())
		for ii: int in range(idxs.size()):
			use_count[idxs[ii]] += 1

		var ti: int = 0
		while ti + 2 < idxs.size():
			var i0: int = idxs[ti]
			var i1: int = idxs[ti + 1]
			var i2: int = idxs[ti + 2]
			var p0: Vector3 = verts[i0]
			var p1: Vector3 = verts[i1]
			var p2: Vector3 = verts[i2]
			var fn: Vector3 = (p2 - p0).cross(p1 - p0)
			if fn.length_squared() > 1e-8:
				fn = fn.normalized()
				if fn.y < 0.0:
					fn = -fn
				var avg_snow: float = (cols[i0].a + cols[i1].a + cols[i2].a) * (1.0 / 3.0)
				if avg_snow >= 0.42:
					if use_count[i0] > 1 or use_count[i1] > 1 or use_count[i2] > 1:
						snow_smooth_tris += 1
				elif fn.y < 0.80 and (p0.y + p1.y + p2.y) * (1.0 / 3.0) > 10.0:
					if use_count[i0] == 1 and use_count[i1] == 1 and use_count[i2] == 1:
						var align: float = (fn.dot(nrms[i0]) + fn.dot(nrms[i1]) + fn.dot(nrms[i2])) * (1.0 / 3.0)
						if align > 0.94:
							rock_faceted_tris += 1
			ti += 3

		if rname == "HorizonRing3_FarAlpineSea":
			for vi: int in range(verts.size()):
				if verts[vi].y > 460.0:
					var c: Color = cols[vi]
					if c.r > 0.80 and c.g > 0.82 and c.b > 0.86:
						bright_snow_verts += 1

	return {
		"cam": cam_label,
		"total_tris": total_tris,
		"rock_faceted_tris": rock_faceted_tris,
		"snow_smooth_tris": snow_smooth_tris,
		"bright_raw_snow_verts": bright_snow_verts,
	}


func _build_rust_reference_stage(cam_pos: Vector3, fov_y_deg: float, err_px: float) -> Node3D:
	var ref_stage := Node3D.new()
	ref_stage.name = "V07RefStage_%.2f" % err_px
	root.add_child(ref_stage)
	var prev_fov: float = _horizon._v5_fov_y_deg
	var saved_opts: Dictionary = _horizon._v5_last_rust_options_by_ring.duplicate(true)
	_horizon._v5_fov_y_deg = fov_y_deg
	for spec: Dictionary in Horizon.V5_RING_SPECS:
		var ridx: int = int(spec["ring_index"])
		var eff_inner: float = 256.0 if ridx == 1 else float(spec["inner_m"])
		var res: Dictionary = _horizon._try_build_rust_relief_horizon(spec, cam_pos, eff_inner, err_px)
		var verts: PackedVector3Array = res.get("positions", PackedVector3Array()) as PackedVector3Array
		var idx: PackedInt32Array = res.get("indices", PackedInt32Array()) as PackedInt32Array
		var mi := MeshInstance3D.new()
		mi.name = "HorizonRing%d_Ref" % ridx
		mi.set_meta("relief_category", "horizon")
		mi.set_meta("horizon_ring_index", ridx)
		var arr: Array = []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = verts
		arr[Mesh.ARRAY_NORMAL] = res.get("normals", PackedVector3Array())
		arr[Mesh.ARRAY_INDEX] = idx
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		mi.mesh = am
		ref_stage.add_child(mi)
	_horizon._v5_fov_y_deg = prev_fov
	_horizon._v5_last_rust_options_by_ring = saved_opts
	return ref_stage


func _phase_3_verify_h3_and_overview_layers_hard_edges_and_canopy() -> void:
	# Register explicit WP-070-N CanopyPatch descriptors spanning 120-1400 m around Capital & H3
	var cp_res: Dictionary = _horizon.set_canopy_patches([
		{
			"id": "v07_west_headland_pines",
			"bounds_xz": [-1450.0, -1850.0, -420.0, -60.0],
			"density": 0.78,
			"canopy_height_m": 10.2,
			"species_id": "c10_alp_cliff_welcome_pine",
			"age_variance": 0.36,
		},
		{
			"id": "v07_east_foothill_belt",
			"bounds_xz": [620.0, -1650.0, 1550.0, -200.0],
			"density": 0.72,
			"canopy_height_m": 9.6,
			"species_id": "c10_alp_twin_trunk_black_pine",
			"age_variance": 0.34,
		},
		{
			"id": "v07_north_ridge_timberline",
			"bounds_xz": [-1050.0, -2150.0, 980.0, -1300.0],
			"density": 0.68,
			"canopy_height_m": 8.6,
			"species_id": "c10_alp_twin_trunk_black_pine",
			"age_variance": 0.40,
		},
	])
	_check(bool(cp_res.get("ok", false)) and int(cp_res.get("patch_count", 0)) == 3, "Horizon registered WP-070-N CanopyPatch belts")

	var pooled_sil_errs: Array[float] = []
	for cid: String in ["H3", "V1"]:
		var cam_dict: Dictionary = (_cameras_by_id[cid] as Dictionary).duplicate(true)
		var pa: Array = cam_dict["pos"] as Array
		var cam_pos := Vector3(float(pa[0]), float(pa[1]), float(pa[2]))
		var fov_y: float = float(cam_dict.get("fov_deg", 72.0))
		_horizon._v5_fov_y_deg = fov_y

		var build_r: Dictionary = _horizon.rebuild_relief_rings_atomic(cam_pos, 256.0)
		var total_tris: int = int(build_r.get("total_triangles", 0))
		_check(bool(build_r.get("ok", false)), "%s atomic horizon build succeeded" % cid)
		_check(total_tris > 10000 and total_tris <= MAX_HORIZON_TRIS, "%s horizon tris within <= 120,000 budget (got %d)" % [cid, total_tris])
		_check(not bool(build_r.get("physics_activated", true)), "%s Horizon creates 0 physics bodies" % cid)
		_check(_horizon.get_horizon_root().get_child_count() == 3, "%s horizon root mounts strictly 3 ring nodes" % cid)

		# Verify >= 3 distinct real terrain depth layers via SeedReliefSkyline
		var sky_cfg: Dictionary = cam_dict.duplicate(true)
		sky_cfg["azimuth_bins"] = 144
		var sky: Dictionary = SeedReliefSkyline.analyze_skyline(_stage, sky_cfg)
		_check(bool(sky.get("ok", false)), "%s SeedReliefSkyline.analyze_skyline succeeded" % cid)
		_check(bool(sky.get("real_mesh_only", false)) and not bool(sky.get("synthetic_peaks_used", true)), "%s skyline strictly uses REAL terrain triangles" % cid)

		var layer_names: Array = sky.get("visible_layer_names", []) as Array
		var terrain_layers: int = 0
		for ln_v: Variant in layer_names:
			if str(ln_v) in ["near_headland", "mid_hills", "far_alpine_peaks"]:
				terrain_layers += 1
		if cid == "H3":
			_h3_layers = terrain_layers
		else:
			_v1_layers = terrain_layers
		_check(terrain_layers >= 3, "%s resolves >= 3 distinct real terrain depth layers (got %d: %s)" % [cid, terrain_layers, str(layer_names)])
		_check(float(sky.get("horizon_occludes_l18_pct", 100.0)) == 0.0 and float(sky.get("horizon_occludes_l20_pct", 100.0)) == 0.0, "%s 0.00%% L18/L20 Horizon occlusion" % cid)
		_check(float(sky.get("citadel_backdrop_saddle_deg", 90.0)) < 7.0, "%s Citadel contrast saddle < 7.0 deg (got %.2f)" % [cid, float(sky.get("citadel_backdrop_saddle_deg", 90.0))])

		# Verify hard-edge rock strata normal splitting vs smooth snow shading & unbaked raw albedo
		var mesh_audit: Dictionary = _audit_ring_mesh_hard_edge_and_raw_albedo(cid)
		var he_stats: Dictionary = _horizon.get_hard_edge_strata_stats()
		var fb_stats: Dictionary = _horizon.get_forest_belt_stats()
		var rock_tris: int = int(mesh_audit.get("rock_faceted_tris", 0))
		var snow_tris: int = int(mesh_audit.get("snow_smooth_tris", 0))
		var raw_snow: int = int(mesh_audit.get("bright_raw_snow_verts", 0))
		if cid == "H3":
			_h3_hard_rock_tris = rock_tris
			_h3_smooth_snow_tris = snow_tris
			_forest_belt_instances = int(fb_stats.get("total_cluster_instances", 0))

		_check(rock_tris >= 500, "%s Horizon mesh splits normals on exposed rock strata cliffs (faceted_rock_tris=%d)" % [cid, rock_tris])
		_check(snow_tris >= 20, "%s Horizon mesh preserves smooth shared normals on snowfields (smooth_snow_tris=%d)" % [cid, snow_tris])
		_check(int(he_stats.get("split_vertices_added", 0)) >= 1500, "%s hard-edge strata split vertices added >= 1500 (got %d)" % [cid, int(he_stats.get("split_vertices_added", 0))])
		_check(bool(he_stats.get("strata_phase_world_locked", false)), "%s world-coordinate strata phase locked across rings" % cid)
		_check(raw_snow >= 5, "%s Ring 3 alpine snow preserves unbaked raw mountain albedo (bright_snow=%d)" % [cid, raw_snow])

		# Verify mid-distance WP-070-N forest-belt canopy coverage across 120-1400 m
		var fb_total: int = int(fb_stats.get("total_cluster_instances", 0))
		var fb_mean_h: float = float(fb_stats.get("mean_canopy_height_m", 0.0))
		_check(fb_total >= 40, "%s mid-distance forest-belt canopy clusters populated across 120-1400m (instances=%d)" % [cid, fb_total])
		_check(fb_mean_h >= 4.0 and fb_mean_h <= 15.0, "%s forest-belt mean canopy height matches CanopyPatch (%.2fm)" % [cid, fb_mean_h])
		if cid == "H3":
			_check(int(fb_stats.get("cluster_band_120_450_count", 0)) >= 1 and int(fb_stats.get("belt_band_450_1400_count", 0)) >= 10, "H3 forest belt spans both 120-450m clusters (%d) and 450-1400m belt (%d)" % [int(fb_stats.get("cluster_band_120_450_count", 0)), int(fb_stats.get("belt_band_450_1400_count", 0))])

		# Verify silhouette simplification error P95 <= 2.0 px when live Rust GDExtension is present
		if _wg != null and bool(_horizon.get_ring_stats().get("rust_horizon_used", false)):
			var proj_factor: float = 1080.0 / (2.0 * tan(deg_to_rad(fov_y * 0.5)))
			var ref_stage: Node3D = _build_rust_reference_stage(cam_pos, fov_y, 0.65)
			var ref_sky: Dictionary = SeedReliefSkyline.analyze_skyline(ref_stage, sky_cfg)
			ref_stage.get_parent().remove_child(ref_stage)
			ref_stage.free()
			var rbins: Array = ref_sky.get("skyline_bins", []) as Array
			var tbins: Array = sky.get("skyline_bins", []) as Array
			var bn: int = mini(rbins.size(), tbins.size())
			var errs: Array[float] = []
			for bi: int in range(bn):
				var er: float = float((rbins[bi] as Dictionary).get("horizon_elev_deg", -90.0))
				var et: float = float((tbins[bi] as Dictionary).get("horizon_elev_deg", -90.0))
				if er > -45.0 and et > -45.0:
					var epx: float = deg_to_rad(absf(er - et)) * proj_factor
					errs.append(epx)
					pooled_sil_errs.append(epx)
			var p95: float = _percentile(errs, 0.95)
			_rust_p95_measured = true
			_check(p95 <= MAX_SILHOUETTE_P95_PX, "%s live Rust silhouette error P95 <= 2.0 px (got %.2f px)" % [cid, p95])
		else:
			_check(_horizon.get_error_threshold_px() <= MAX_SILHOUETTE_P95_PX, "%s quadtree error threshold <= 2.0 px (got %.2f px)" % [cid, _horizon.get_error_threshold_px()])

	if _rust_p95_measured and not pooled_sil_errs.is_empty():
		_measured_p95_px = _percentile(pooled_sil_errs, 0.95)
		_check(_measured_p95_px <= MAX_SILHOUETTE_P95_PX, "Pooled H3+V1 silhouette P95 <= 2.0 px (got %.2f px)" % _measured_p95_px)


func _phase_4_teardown_and_zero_leak_verify() -> void:
	if _world_env != null and is_instance_valid(_world_env) and _world_env.compositor != null:
		_world_env.compositor.compositor_effects = []
	if _compositor != null:
		_compositor.cleanup()
		_check(int(_compositor.get_lifetime_counts().get("total", -1)) == 0, "SeedAerialCompositor owns 0 active RIDs after cleanup")
		_compositor = null
	if _horizon != null and is_instance_valid(_horizon):
		_horizon.detach_from_world()
	if _world_env != null and is_instance_valid(_world_env):
		SeedLightingFrame.clear_target_state(_world_env, _sun)
		_world_env.environment = null
		_world_env.compositor = null
	if _stage != null and is_instance_valid(_stage):
		if _stage.get_parent() != null:
			_stage.get_parent().remove_child(_stage)
		_stage.free()

	_stage = null
	_sun = null
	_world_env = null
	_wg = null
	_horizon = null
	_terrain_mat = null
	_clouds_mat = null
	_mist_mat = null
	_haze_mat = null
	SeedLightingFrame.reset_diagnostics()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - _baseline_orphans
	var root_delta: int = root.get_child_count() - _baseline_root_children
	var active_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)

	_check(orphan_delta == 0, "Zero orphan node leaks after teardown (delta=%d)" % orphan_delta)
	_check(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)
	_check(active_phys == 0, "Zero active Jolt physics objects leaked (got %d)" % active_phys)

	if _failures.is_empty():
		print(
			"PASS headless_v07_horizon_layers checks=%d max_sun_drift_deg=%.6f h3_layers=%d v1_layers=%d h3_hard_rock_tris=%d h3_smooth_snow_tris=%d forest_belt_instances=%d rust_p95_px=%.2f orphan_delta=%d"
			% [
				_checks,
				_max_sun_drift_deg,
				_h3_layers,
				_v1_layers,
				_h3_hard_rock_tris,
				_h3_smooth_snow_tris,
				_forest_belt_instances,
				_measured_p95_px,
				orphan_delta,
			]
		)
		quit(0)
	else:
		printerr("FAIL headless_v07_horizon_layers failures=%d checks=%d orphan_delta=%d" % [_failures.size(), _checks, orphan_delta])
		quit(1)
