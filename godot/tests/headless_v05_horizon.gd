extends SceneTree

## Headless Acceptance Test for WP-050-O:
## Adaptive Quadtree Horizon Rings, Real-Mesh Skyline Analyzer, Citadel Sightline Cutout,
## and Unified Astra Section 6.2 Aerial Atmosphere (`seed_horizon_aerial.gdshaderinc`).
##
## Run strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_v05_horizon.gd

const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const CAMERA_PROBES_PATH: String = "res://data/relief_camera_probes.json"
const AERIAL_INC_PATH: String = "res://shaders/seed_horizon_aerial.gdshaderinc"
const TERRAIN_PBR_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"

const MAX_HORIZON_TRIS: int = 120000
const REQUIRED_AERIAL_UNIFORMS: Array[String] = [
	"aerial_fog_enabled",
	"aerial_beta0",
	"aerial_scale_height_m",
	"aerial_near_start_m",
	"aerial_sun_dir",
	"aerial_air_color",
	"aerial_sun_inscatter_color",
]

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _stage: Node3D = null
var _horizon: Horizon = null
var _ring0_mat: ShaderMaterial = null
var _world_env: WorldEnvironment = null
var _plan: Dictionary = {}
var _probes_doc: Dictionary = {}
var _cameras_by_id: Dictionary = {}
var _summary_reports: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v05_horizon: " + msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_verify_shader_include_and_setup()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_verify_real_mesh_skyline_and_occlusion()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_verify_unified_aerial_sync_and_atomic_swap()
			_phase = 3
			_wait_frames = 2
		3:
			_phase_3_teardown_and_zero_leak_verify()
			_phase = 4
	return false


func _read_json(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	return parsed as Dictionary if parsed is Dictionary else {}


func _make_box_landmark(lid: String, lm_spec: Dictionary) -> MeshInstance3D:
	var gpos_a: Array = lm_spec.get("godot_pos", [0.0, 0.0, 0.0]) as Array
	var env_a: Array = lm_spec.get("envelope_m", [48.0, 44.0, 32.0]) as Array
	var gpos: Vector3 = Vector3(float(gpos_a[0]), float(gpos_a[1]), float(gpos_a[2]))
	var env: Vector3 = Vector3(float(env_a[0]), float(env_a[1]), float(env_a[2]))

	var bm: BoxMesh = BoxMesh.new()
	bm.size = env
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = "%s_RealLandmarkMesh" % lid
	mi.mesh = bm
	mi.position = Vector3(gpos.x, gpos.y + env.y * 0.5, gpos.z)
	mi.set_meta("relief_category", "landmark")
	mi.set_meta("landmark_id", lid)
	return mi


func _make_ring0_terrain_patch() -> MeshInstance3D:
	var pm: PlaneMesh = PlaneMesh.new()
	pm.size = Vector2(64.0, 64.0)
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = "TerrainChunk_0_0"
	mi.mesh = pm
	mi.position = Vector3(-204.0, 42.0, -548.0)
	mi.set_meta("relief_category", "terrain")
	if ResourceLoader.exists(TERRAIN_PBR_SHADER_PATH):
		var t_sh: Shader = ResourceLoader.load(TERRAIN_PBR_SHADER_PATH) as Shader
		if t_sh != null:
			_ring0_mat = ShaderMaterial.new()
			_ring0_mat.shader = t_sh
			mi.material_override = _ring0_mat
	return mi


func _phase_0_verify_shader_include_and_setup() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# 1. Strict macOS zero-window headless verification
	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Must execute strictly headless (display=%s)" % DisplayServer.get_name()
	)

	# 2. Verify `seed_horizon_aerial.gdshaderinc` exists, passes hygiene, and compiles cleanly
	_check(FileAccess.file_exists(AERIAL_INC_PATH), "Shared aerial shader include exists: " + AERIAL_INC_PATH)
	var inc_code: String = FileAccess.get_file_as_string(AERIAL_INC_PATH) if FileAccess.file_exists(AERIAL_INC_PATH) else ""
	_check(inc_code.length() > 1500, "Shared aerial shader include has full Astra 6.2 scattering implementation (%d chars)" % inc_code.length())
	_check(not inc_code.contains(" \u00b7 "), "Shared aerial shader include obeys character hygiene (no spaced middle dot)")
	_check(inc_code.contains("seed_eval_aerial_transmittance"), "Aerial include provides exact transmittance integral helper")
	_check(inc_code.contains("seed_eval_alpine_snow_rim"), "Aerial include provides warm/cool alpine snow rim light helper")
	_check(inc_code.contains("seed_apply_unified_aerial_perspective"), "Aerial include provides unified single-pass aerial helper")

	# 3. Load authoritative v0.5 plan & camera probes
	_plan = _read_json(RELIEF_PLAN_PATH)
	_probes_doc = _read_json(CAMERA_PROBES_PATH)
	_check(not _plan.is_empty(), "Loaded res://data/capital_relief_v05.json")
	_check(not _probes_doc.is_empty(), "Loaded res://data/relief_camera_probes.json")

	for c_v: Variant in (_probes_doc.get("cameras", []) as Array):
		if c_v is Dictionary:
			var cd: Dictionary = c_v as Dictionary
			_cameras_by_id[str(cd.get("id", ""))] = cd
	for req_cam: String in ["H3", "V1", "V4"]:
		_check(_cameras_by_id.has(req_cam), "Authoritative camera probe present: " + req_cam)

	# 4. Build test stage with WorldEnvironment + Ring 0 Terrain + Real L18/L20 Landmarks + Horizon v0.5
	_stage = Node3D.new()
	_stage.name = "V05HorizonTestStage"
	root.add_child(_stage)

	var env: Environment = Environment.new()
	env.fog_enabled = true  # Intentionally enabled so sync_aerial_uniforms proves it eliminates double fog!
	env.volumetric_fog_enabled = true
	env.volumetric_fog_length = 260.0
	_world_env = WorldEnvironment.new()
	_world_env.name = "WorldEnvironment"
	_world_env.environment = env
	_stage.add_child(_world_env)

	var ring0_mi: MeshInstance3D = _make_ring0_terrain_patch()
	_stage.add_child(ring0_mi)
	_check(_ring0_mat != null, "Ring 0 terrain loaded seed_terrain_triplanar_pbr.gdshader cleanly")

	var hero_root: Node3D = Node3D.new()
	hero_root.name = "HeroLandmarks"
	_stage.add_child(hero_root)
	var key_lms: Dictionary = _probes_doc.get("key_landmarks", {}) as Dictionary
	hero_root.add_child(_make_box_landmark("L18", key_lms.get("L18", {}) as Dictionary))
	hero_root.add_child(_make_box_landmark("L20", key_lms.get("L20", {}) as Dictionary))

	_horizon = Horizon.new()
	_horizon.name = "HorizonControllerV5"
	_stage.add_child(_horizon)

	var cfg_res: Dictionary = _horizon.configure_relief_v5(_plan, null, {
		"atmosphere_mode": "material_aerial",
		"world_root": _stage,
		"seed": 202604,
		"ring0_outer_m": 256.0,
		"fov_y_deg": 72.0,
		"screen_height_px": 1080.0,
		"max_total_triangles": MAX_HORIZON_TRIS,
		"camera_probes": _probes_doc.get("cameras", []),
	})
	_check(bool(cfg_res.get("ok", false)), "Horizon.configure_relief_v5 initialized cleanly")
	_check(bool(cfg_res.get("aerial_shader_ok", false)), "v0.5 Horizon shader including seed_horizon_aerial.gdshaderinc compiled with 0 errors")
	_check(int(cfg_res.get("city_cutout_rect_count", 0)) >= 10, "Active city cutout rectangles loaded (got %d)" % int(cfg_res.get("city_cutout_rect_count", 0)))
	_check(int(cfg_res.get("sightline_corridor_count", 0)) >= 8, "Protected H1-H3 / V1-V7 sightline corridors loaded (got %d)" % int(cfg_res.get("sightline_corridor_count", 0)))

	# Verify exact 7 aerial_* uniforms match between Horizon material and Ring 0 PBR terrain shader
	var hz_mat: ShaderMaterial = _horizon.get_aerial_material()
	_check(hz_mat != null and hz_mat.shader != null, "Horizon v0.5 exposes valid ShaderMaterial backed by seed_horizon_aerial.gdshaderinc")
	if hz_mat != null and hz_mat.shader != null:
		_check(not hz_mat.shader.code.contains("sin(dip_y"), "Horizon v0.5 shader removed periodic horizontal zebra contour striping")
	if hz_mat != null and hz_mat.shader != null and _ring0_mat != null and _ring0_mat.shader != null:
		var hz_u: Dictionary = {}
		for u_v: Variant in hz_mat.shader.get_shader_uniform_list():
			if u_v is Dictionary:
				hz_u[str((u_v as Dictionary).get("name", ""))] = int((u_v as Dictionary).get("type", -1))
		var r0_u: Dictionary = {}
		for u_v: Variant in _ring0_mat.shader.get_shader_uniform_list():
			if u_v is Dictionary:
				r0_u[str((u_v as Dictionary).get("name", ""))] = int((u_v as Dictionary).get("type", -1))
		for uname: String in REQUIRED_AERIAL_UNIFORMS:
			_check(hz_u.has(uname), "Horizon v0.5 shader registers unified uniform '%s'" % uname)
			_check(r0_u.has(uname) and int(hz_u.get(uname, -2)) == int(r0_u.get(uname, -3)), "Uniform '%s' type matches Ring 0 terrain shader exactly" % uname)


func _phase_1_verify_real_mesh_skyline_and_occlusion() -> void:
	for cid: String in ["H3", "V1", "V4"]:
		var cam_dict: Dictionary = (_cameras_by_id[cid] as Dictionary).duplicate(true)
		var pos_a: Array = cam_dict["pos"] as Array
		var cam_pos: Vector3 = Vector3(float(pos_a[0]), float(pos_a[1]), float(pos_a[2]))

		# Atomically rebuild all 3 adaptive quadtree horizon rings around this camera
		var build_res: Dictionary = _horizon.rebuild_relief_rings_atomic(cam_pos, 256.0)
		var total_tris: int = int(build_res.get("total_triangles", 0))
		_check(bool(build_res.get("ok", false)), "%s atomic relief horizon rebuild succeeded" % cid)
		_check(int(build_res.get("ring_count", 0)) == 3, "%s mounted all 3 adaptive horizon rings" % cid)
		_check(total_tris > 10000 and total_tris <= MAX_HORIZON_TRIS, "%s visible horizon tris within budget (got %d <= %d)" % [cid, total_tris, MAX_HORIZON_TRIS])
		_check(not bool(build_res.get("physics_activated", true)), "%s Horizon activates 0 physics bodies" % cid)

		# Verify continuous zero-void coverage outside the active city footprint
		var cov: Dictionary = _horizon.verify_ring_coverage(cam_pos, [500.0, 1200.0, 2500.0, 4000.0])
		_check(
			bool(cov.get("ok", false)) and int(cov.get("void_gap_count", 1)) == 0,
			"%s zero void gaps outside city cutout (covered=%d/%d gaps=%d)"
			% [cid, int(cov.get("covered_probes", 0)), int(cov.get("total_probes", 0)), int(cov.get("void_gap_count", 0))]
		)

		# Verify ZERO baked vertex fog on Ring 3 snow peaks (raw geological snow white RGB > 0.85, NOT gray-blue fog!)
		var hz_root: Node3D = _horizon.get_horizon_root()
		var r3_node: Node = hz_root.get_node_or_null("HorizonRing3_FarAlpineSea")
		var r3_mi: MeshInstance3D = r3_node.get_node_or_null("TerrainSkirtMesh") as MeshInstance3D if r3_node != null else null
		_check(r3_mi != null and r3_mi.mesh != null, "%s Ring 3 terrain mesh present" % cid)
		if r3_mi != null and r3_mi.mesh != null:
			var arrs: Array = r3_mi.mesh.surface_get_arrays(0)
			var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
			var cols: PackedColorArray = arrs[Mesh.ARRAY_COLOR] as PackedColorArray
			var high_peak_count: int = 0
			var bright_raw_snow_count: int = 0
			var max_peak_y: float = -INF
			for vi: int in range(verts.size()):
				var vy: float = verts[vi].y
				if vy > max_peak_y:
					max_peak_y = vy
				if vy > 480.0:
					high_peak_count += 1
					var c: Color = cols[vi]
					# Pure raw alpine snow/granite retains high red/luma (>0.80) or crisp rock without gray-blue fog baking
					if c.r > 0.82 and c.g > 0.84 and c.b > 0.88:
						bright_raw_snow_count += 1
			_check(high_peak_count >= 10 and max_peak_y >= 620.0, "%s Ring 3 has real soaring alpine peaks >= 620m (max_y=%.1fm, high_verts=%d)" % [cid, max_peak_y, high_peak_count])
			_check(bright_raw_snow_count >= 5, "%s Ring 3 alpine snow vertices keep raw un-fogged albedo (bright_snow=%d)" % [cid, bright_raw_snow_count])

		# Run REAL-MESH skyline & occlusion profiler (NO synthetic peaks!)
		var sky: Dictionary = SeedReliefSkyline.analyze_skyline(_stage, cam_dict)
		_summary_reports[cid] = sky

		var peak_deg: float = float(sky.get("real_peak_elev_deg", -90.0))
		var valley_deg: float = float(sky.get("min_valley_elev_deg", 0.0))
		var prom_deg: float = float(sky.get("prominence_deg", 0.0))
		var layers: int = int(sky.get("distinct_silhouette_layers", 0))
		var l18_occ: float = float(sky.get("horizon_occludes_l18_pct", 100.0))
		var l18_r1_occ: float = float(sky.get("horizon_ring1_occludes_l18_pct", 100.0))
		var l20_occ: float = float(sky.get("horizon_occludes_l20_pct", 100.0))
		var l20_r1_occ: float = float(sky.get("horizon_ring1_occludes_l20_pct", 100.0))
		var saddle_deg: float = float(sky.get("citadel_backdrop_saddle_deg", 90.0))
		var sky_hz_tris: int = int(sky.get("total_horizon_tris", 0))

		print(
			"SKYLINE[%s] peak=%.2fdeg valley=%.2fdeg prom=%.2fdeg layers=%d (%s) near=%.2f mid=%.2f far=%.2f L18_occ=%.2f%% (R1=%.2f%%) L20_occ=%.2f%% (R1=%.2f%%) saddle=%.2fdeg tris=%d elapsed=%.1fms"
			% [
				cid, peak_deg, valley_deg, prom_deg, layers,
				str(sky.get("visible_layer_names", [])),
				float(sky.get("near_headland_elev_deg", 0.0)),
				float(sky.get("mid_hills_elev_deg", 0.0)),
				float(sky.get("far_peaks_elev_deg", 0.0)),
				l18_occ, l18_r1_occ, l20_occ, l20_r1_occ,
				saddle_deg, sky_hz_tris, float(sky.get("elapsed_ms", 0.0)),
			]
		)

		var near_deg: float = float(sky.get("near_headland_elev_deg", -90.0))
		var mid_deg: float = float(sky.get("mid_hills_elev_deg", -90.0))
		var far_deg: float = float(sky.get("far_peaks_elev_deg", -90.0))
		var layer_names: Array = sky.get("visible_layer_names", []) as Array
		var horizon_only_layers: int = 0
		for ln_v: Variant in layer_names:
			if str(ln_v) in ["near_headland", "mid_hills", "far_alpine_peaks"]:
				horizon_only_layers += 1

		_check(bool(sky.get("ok", false)), "%s SeedReliefSkyline.analyze_skyline succeeded" % cid)
		_check(bool(sky.get("real_mesh_only", false)) and not bool(sky.get("synthetic_peaks_used", true)), "%s analyzer strictly uses REAL scene triangles only" % cid)
		_check(sky_hz_tris > 0 and sky_hz_tris <= MAX_HORIZON_TRIS, "%s analyzer counted real horizon tris <= 120k (got %d)" % [cid, sky_hz_tris])
		_check(peak_deg >= 11.0 and peak_deg <= 19.0, "%s real-mesh northern peak elevation in 11-19 deg (got %.2f deg)" % [cid, peak_deg])
		_check(prom_deg >= 4.0, "%s real-mesh peak-to-valley prominence >= 4.0 deg (got %.2f deg)" % [cid, prom_deg])
		_check(layers >= 3 and horizon_only_layers == 3, "%s visible distinct silhouette depth layers >= 3 (horizon_layers=%d total=%d: %s)" % [cid, horizon_only_layers, layers, str(layer_names)])
		_check(near_deg >= 6.0 and near_deg <= 16.0, "%s near headland layer in 6-16 deg (got %.2f deg)" % [cid, near_deg])
		_check(mid_deg >= 5.0 and mid_deg <= 13.0, "%s mid hills layer in 5-13 deg (got %.2f deg)" % [cid, mid_deg])
		_check(far_deg >= 11.0 and far_deg <= 19.0, "%s far alpine main peaks layer in 11-19 deg (got %.2f deg)" % [cid, far_deg])

		if cid == "H3":
			var l18_det: Dictionary = sky.get("l18_occlusion_detail", {}) as Dictionary
			var l20_det: Dictionary = sky.get("l20_occlusion_detail", {}) as Dictionary
			_check(bool(l18_det.get("from_scene_mesh", false)) and bool(l20_det.get("from_scene_mesh", false)), "H3 measured occlusion against real L18 & L20 scene meshes")
			_check(l18_occ == 0.0 and l18_r1_occ == 0.0, "H3 fixes v0.4 70.83%% bug: 0.0%% Horizon & Ring1 occlusion of L18 (got %.2f%% / R1=%.2f%%)" % [l18_occ, l18_r1_occ])
			_check(l20_occ == 0.0 and l20_r1_occ == 0.0, "H3 0.0%% Horizon & Ring1 occlusion of L20 (got %.2f%% / R1=%.2f%%)" % [l20_occ, l20_r1_occ])
			_check(saddle_deg < 7.0, "H3 open-sky contrast saddle behind L18/L20 strictly < 7.0 deg (got %.2f deg, max_y=%.1fm)" % [saddle_deg, float(sky.get("citadel_backdrop_max_y_m", 0.0))])
		elif cid == "V1":
			_check(l18_occ == 0.0 and l20_occ == 0.0, "V1 0.0%% Horizon occlusion of L18/L20 (got %.2f%% / %.2f%%)" % [l18_occ, l20_occ])
			_check(saddle_deg < 7.0, "V1 open-sky contrast saddle behind L18/L20 strictly < 7.0 deg (got %.2f deg)" % saddle_deg)


func _phase_2_verify_unified_aerial_sync_and_atomic_swap() -> void:
	var hz_mat: ShaderMaterial = _horizon.get_aerial_material()
	var lighting_cases: Array[Dictionary] = [
		{"name": "morning", "tod": 7.0, "sun": Vector3(0.82, 0.34, 0.46).normalized(), "weather": {"preset": "mist", "fog_density": 0.25}},
		{"name": "day", "tod": 12.5, "sun": Vector3(0.18, 0.90, 0.40).normalized(), "weather": {"preset": "alpine_crisp", "fog_density": 0.0}},
		{"name": "sundown", "tod": 18.2, "sun": Vector3(-0.84, 0.24, 0.48).normalized(), "weather": {"preset": "clear", "fog_density": 0.12}},
	]

	var beta0_by_phase: Dictionary = {}
	for lc: Dictionary in lighting_cases:
		var res: Dictionary = SeedReliefSkyline.sync_aerial_uniforms(
			_stage,
			lc["sun"] as Vector3,
			float(lc["tod"]),
			lc["weather"] as Dictionary
		)
		var pname: String = str(lc["name"])
		_check(bool(res.get("ok", false)), "sync_aerial_uniforms(%s) succeeded" % pname)
		_check(str(res.get("lighting_phase", "")) == pname, "sync_aerial_uniforms detected phase '%s' (got '%s')" % [pname, str(res.get("lighting_phase", ""))])
		_check(int(res.get("terrain_materials_synced", 0)) >= 1 and int(res.get("horizon_materials_synced", 0)) >= 1, "sync_aerial_uniforms(%s) synced BOTH Ring 0 terrain & Horizon Rings 1-3" % pname)
		_check(bool(res.get("double_fog_eliminated", false)) and not _world_env.environment.fog_enabled, "sync_aerial_uniforms(%s) disabled duplicate WorldEnvironment distance fog" % pname)
		_check(_world_env.environment.volumetric_fog_length <= float(res.get("volumetric_fog_partition_m", 180.0)) + 0.01, "sync_aerial_uniforms(%s) partitioned VolumetricFog cleanly at aerial_near_start_m" % pname)

		# Verify EXACT parameter parity between Ring 0 terrain shader and Horizon shader!
		for uname: String in REQUIRED_AERIAL_UNIFORMS:
			var v_r0: Variant = _ring0_mat.get_shader_parameter(uname)
			var v_hz: Variant = hz_mat.get_shader_parameter(uname)
			_check(v_r0 == v_hz, "%s uniform '%s' bit-identical between Ring 0 terrain (%s) and Horizon (%s)" % [pname, uname, str(v_r0), str(v_hz)])

		beta0_by_phase[pname] = float(hz_mat.get_shader_parameter("aerial_beta0"))

	_check(
		float(beta0_by_phase["morning"]) > float(beta0_by_phase["day"]),
		"Morning mist beta0 (%.5f) > crisp midday beta0 (%.5f)" % [float(beta0_by_phase["morning"]), float(beta0_by_phase["day"])]
	)

	# Repeated atomic ring swap stability check (zero leftover retiring nodes, exact 3 ring children)
	var before_swaps: int = int(_horizon.get_ring_stats().get("swap_count", 0))
	var swap_a: Dictionary = _horizon.rebuild_relief_rings_atomic(Vector3(-204.0, 43.62, -548.0), 256.0)
	var swap_b: Dictionary = _horizon.rebuild_relief_rings_atomic(Vector3(-324.0, 35.62, -468.0), 256.0)
	_check(bool(swap_a.get("ok", false)) and bool(swap_b.get("ok", false)), "Sequential atomic swaps succeeded")
	_check(int(_horizon.get_ring_stats().get("swap_count", 0)) == before_swaps + 2, "Atomic swap counter incremented cleanly")
	_check(_horizon.get_horizon_root().get_child_count() == 3, "Horizon root holds exactly 3 active ring nodes after swaps (got %d)" % _horizon.get_horizon_root().get_child_count())

	# Live WP-050-M + WP-050-O integration: real Rust `SeedWorldGenNode.build_relief_horizon(...)` -> `Horizon`
	if ClassDB.class_exists(&"SeedWorldGenNode"):
		var rust_stage: Node3D = Node3D.new()
		rust_stage.name = "V05RustHorizonBridgeStage"
		root.add_child(rust_stage)

		var rust_wg: Node = ClassDB.instantiate(&"SeedWorldGenNode") as Node
		rust_wg.name = "LiveSeedWorldGenNode"
		rust_stage.add_child(rust_wg)
		var plan_raw: String = FileAccess.get_file_as_string(RELIEF_PLAN_PATH)
		var wg_cfg: Dictionary = rust_wg.call("configure_relief_v5", 202604, plan_raw, {"worker_threads": 2}) as Dictionary
		_check(bool(wg_cfg.get("ok", false)), "Live SeedWorldGenNode.configure_relief_v5 succeeded for Horizon bridge")

		var rust_hero: Node3D = Node3D.new()
		rust_hero.name = "HeroLandmarks"
		rust_stage.add_child(rust_hero)
		var key_lms: Dictionary = _probes_doc.get("key_landmarks", {}) as Dictionary
		rust_hero.add_child(_make_box_landmark("L18", key_lms.get("L18", {}) as Dictionary))
		rust_hero.add_child(_make_box_landmark("L20", key_lms.get("L20", {}) as Dictionary))

		var rust_hz: Horizon = Horizon.new()
		rust_hz.name = "HorizonControllerV5Rust"
		rust_stage.add_child(rust_hz)
		var rcfg: Dictionary = rust_hz.configure_relief_v5(_plan, rust_wg, {
			"atmosphere_mode": "material_aerial",
			"world_root": rust_stage,
			"seed": 202604,
			"ring0_outer_m": 256.0,
			"fov_y_deg": 72.0,
			"screen_height_px": 1080.0,
			"max_total_triangles": MAX_HORIZON_TRIS,
			"camera_probes": _probes_doc.get("cameras", []),
		})
		_check(bool(rcfg.get("ok", false)) and bool(rcfg.get("rust_horizon_available", false)), "Horizon.configure_relief_v5 bound live Rust build_relief_horizon")

		var h3_dict: Dictionary = (_cameras_by_id["H3"] as Dictionary).duplicate(true)
		var h3_pos_a: Array = h3_dict["pos"] as Array
		var h3_pos: Vector3 = Vector3(float(h3_pos_a[0]), float(h3_pos_a[1]), float(h3_pos_a[2]))
		var rbuild: Dictionary = rust_hz.rebuild_relief_rings_atomic(h3_pos, 256.0)
		var rstats: Dictionary = rust_hz.get_ring_stats()
		var rtris: int = int(rbuild.get("total_triangles", 0))
		_check(bool(rbuild.get("ok", false)), "Live Rust Horizon atomic rebuild succeeded")
		_check(bool(rstats.get("rust_horizon_used", false)), "Horizon consumed live Rust build_relief_horizon rings (rust_horizon_used=true)")
		_check(rtris > 10000 and rtris <= MAX_HORIZON_TRIS, "Live Rust Horizon total tris within budget (got %d <= %d)" % [rtris, MAX_HORIZON_TRIS])

		var rcov: Dictionary = rust_hz.verify_ring_coverage(h3_pos, [500.0, 1200.0, 2500.0, 4000.0])
		_check(bool(rcov.get("ok", false)) and int(rcov.get("void_gap_count", 1)) == 0, "Live Rust Horizon has 0 void gaps (gaps=%d)" % int(rcov.get("void_gap_count", -1)))

		var rsky: Dictionary = SeedReliefSkyline.analyze_skyline(rust_stage, h3_dict)
		_check(bool(rsky.get("ok", false)), "SeedReliefSkyline succeeded on live Rust Horizon mesh")
		_check(float(rsky.get("horizon_occludes_l18_pct", 100.0)) == 0.0 and float(rsky.get("horizon_occludes_l20_pct", 100.0)) == 0.0, "Live Rust Horizon achieves 0.0%% L18/L20 occlusion")
		var rpeak: float = float(rsky.get("real_peak_elev_deg", -90.0))
		_check(rpeak >= 11.0 and rpeak <= 19.0 and float(rsky.get("prominence_deg", 0.0)) >= 4.0 and int(rsky.get("distinct_silhouette_layers", 0)) >= 3, "Live Rust Horizon preserves skyline prominence & >=3 layers (peak=%.2fdeg)" % rpeak)

		# Verify ZERO HorizonRing1 triangles poke inside any outer Capital stone terrace footprint!
		var r1_rust: Node = rust_hz.get_horizon_root().get_node_or_null("HorizonRing1_NearCoarse")
		var r1_rust_mi: MeshInstance3D = r1_rust.get_node_or_null("TerrainSkirtMesh") as MeshInstance3D if r1_rust != null else null
		if r1_rust_mi != null and r1_rust_mi.mesh != null:
			var r1_arrs: Array = r1_rust_mi.mesh.surface_get_arrays(0)
			var r1_verts: PackedVector3Array = r1_arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
			var r1_idx: PackedInt32Array = r1_arrs[Mesh.ARRAY_INDEX] as PackedInt32Array
			var r1_pos_off: Vector3 = (r1_rust as Node3D).position
			var wall_pokes: int = 0
			var cutouts_all: Array[Dictionary] = rust_hz.get_city_cutout_rects()
			var ti_r1: int = 0
			while ti_r1 + 2 < r1_idx.size():
				var a0: Vector3 = r1_verts[r1_idx[ti_r1]] + r1_pos_off
				var a1: Vector3 = r1_verts[r1_idx[ti_r1 + 1]] + r1_pos_off
				var a2: Vector3 = r1_verts[r1_idx[ti_r1 + 2]] + r1_pos_off
				var ac: Vector3 = (a0 + a1 + a2) * (1.0 / 3.0)
				for cr_d: Dictionary in cutouts_all:
					if not bool(cr_d.get("is_terrace", false)):
						continue
					var rx0: float = float(cr_d.get("raw_min_x", cr_d["min_x"]))
					var rx1: float = float(cr_d.get("raw_max_x", cr_d["max_x"]))
					var rz0: float = float(cr_d.get("raw_min_z", cr_d["min_z"]))
					var rz1: float = float(cr_d.get("raw_max_z", cr_d["max_z"]))
					var hit_t: bool = false
					for pt_c: Vector3 in [a0, a1, a2, ac]:
						if pt_c.x > rx0 + 0.25 and pt_c.x < rx1 - 0.25 and pt_c.z > rz0 + 0.25 and pt_c.z < rz1 - 0.25:
							hit_t = true
							break
					if hit_t:
						wall_pokes += 1
						break
				ti_r1 += 3
			_check(wall_pokes == 0, "Live Rust HorizonRing1 has 0 green triangles poking into outer Capital terrace walls (found %d)" % wall_pokes)
			print("HOTFIX_HORIZON_CHECK r1_outer_wall_pokes=%d" % wall_pokes)

		# Verify COLOR.a snow-mask unpacking prevented lowland white-out on Rust world-space rings
		var r3_rust: Node = rust_hz.get_horizon_root().get_node_or_null("HorizonRing3_FarAlpineSea")
		var r3_rust_mi: MeshInstance3D = r3_rust.get_node_or_null("TerrainSkirtMesh") as MeshInstance3D if r3_rust != null else null
		if r3_rust_mi != null and r3_rust_mi.mesh != null:
			var r3_arrs: Array = r3_rust_mi.mesh.surface_get_arrays(0)
			var r3_verts: PackedVector3Array = r3_arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
			var r3_cols: PackedColorArray = r3_arrs[Mesh.ARRAY_COLOR] as PackedColorArray
			var lowland_non_snow: int = 0
			var high_snow: int = 0
			for vi: int in range(r3_verts.size()):
				var vy: float = r3_verts[vi].y
				var vc: Color = r3_cols[vi]
				if vy > 10.0 and vy < 100.0 and vc.a < 0.05:
					lowland_non_snow += 1
				elif vy > 480.0 and vc.a > 0.5 and vc.r > 0.80:
					high_snow += 1
			_check(lowland_non_snow >= 10, "Live Rust Horizon Ring 3 lowlands keep snow mask alpha=0 (count=%d)" % lowland_non_snow)
			_check(high_snow >= 5, "Live Rust Horizon Ring 3 high peaks preserve raw snow albedo & alpha (count=%d)" % high_snow)

		rust_hz.detach_from_world()
		rust_stage.get_parent().remove_child(rust_stage)
		rust_stage.free()


func _phase_3_teardown_and_zero_leak_verify() -> void:
	if _horizon != null and is_instance_valid(_horizon):
		_horizon.detach_from_world()
	if _stage != null and is_instance_valid(_stage):
		if _stage.get_parent() != null:
			_stage.get_parent().remove_child(_stage)
		_stage.free()
	_stage = null
	_horizon = null
	_ring0_mat = null
	_world_env = null

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var active_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	_check(final_orphans == _baseline_orphans, "0 orphan node leaks after full teardown (got %d vs baseline %d)" % [final_orphans, _baseline_orphans])
	_check(active_phys == 0, "0 active Jolt physics objects leaked (got %d)" % active_phys)

	if _failures.is_empty():
		var h3: Dictionary = _summary_reports.get("H3", {}) as Dictionary
		print(
			"PASS headless_v05_horizon checks=%d H3_peak=%.2fdeg H3_prom=%.2fdeg H3_layers=%d H3_L18_occ=%.2f%% H3_L20_occ=%.2f%% H3_saddle=%.2fdeg H3_tris=%d orphans=0"
			% [
				_checks,
				float(h3.get("real_peak_elev_deg", 0.0)),
				float(h3.get("prominence_deg", 0.0)),
				int(h3.get("distinct_silhouette_layers", 0)),
				float(h3.get("horizon_occludes_l18_pct", 0.0)),
				float(h3.get("horizon_occludes_l20_pct", 0.0)),
				float(h3.get("citadel_backdrop_saddle_deg", 0.0)),
				int(h3.get("total_horizon_tris", 0)),
			]
		)
		quit(0)
	else:
		printerr("FAIL headless_v05_horizon failures=%d checks=%d" % [_failures.size(), _checks])
		quit(1)
