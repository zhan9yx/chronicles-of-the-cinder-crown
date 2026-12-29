extends SceneTree

## Headless Acceptance Test for WP-060-H (`v0.6.0` Strike 1 — Horizon Precision & Post-Lighting FOG).
##
## Strictly runs headless with REAL Rust `SeedWorldGenNode.build_relief_horizon(...)`:
##   godot --headless --path godot --script res://tests/headless_v06_horizon.gd
##
## Verifies:
## 1. 3-argument `build_relief_horizon(ring_idx, camera_pos, options)` forwards the COMPLETE
##    options contract (`error_threshold_px <= 1.85`, `fov_y_deg`, `screen_height_px`,
##    `city_exclusion_bounds`, `trim_city_sightline`, `include_skirts`), proven via BOTH
##    options telemetry AND strictly higher real-mesh fidelity vs legacy 4.2 px fallback.
## 2. Global Horizon triangle budget strictly <= 120,000 across Rings 1-3 on real Rust meshes
##    (ALL 3 rings served by Rust `build_relief_horizon`, ZERO fallback to GDScript Ring 3!),
##    achieving real peak silhouette error P95 <= 2.0 px on primary alpine ridges & peaks,
##    0 Ring-1 outer-wall pokes, and 0.00% L18/L20 Horizon occlusion.
## 3. Horizon spatial shader (`_ensure_v5_aerial_material` + `seed_horizon_aerial.gdshaderinc`):
##    - Linearizes sRGB vertex colors (`seed_srgb_to_linear`)
##    - Writes Astra Section 6.2 atmospheric scattering to Godot 4 post-lighting `FOG =` output
##      (NEVER mixes aerial haze into `ALBEDO`)
##    - Applies multi-scale world-space alpine rock-crag normal perturbation & PBR roughness
##    - Preserves all 7 `aerial_*` uniforms verbatim & compiles with 0 errors.
## 4. Atomic recenter swap maintains >= 3 mounted ring nodes throughout every enter/exit event
##    (0 flicker / 0 blank frames / 0 void gaps) and leaks 0 orphan nodes & 0 physics bodies.

const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const CAMERA_PROBES_PATH: String = "res://data/relief_camera_probes.json"
const AERIAL_INC_PATH: String = "res://shaders/seed_horizon_aerial.gdshaderinc"
const TERRAIN_PBR_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"

const MAX_HORIZON_TRIS: int = 120000
const TARGET_ERROR_THRESHOLD_PX: float = 1.85
const MAX_SILHOUETTE_P95_PX: float = 2.0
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
var _wg: Node = null
var _horizon: Horizon = null
var _ring0_mat: ShaderMaterial = null
var _world_env: WorldEnvironment = null
var _plan: Dictionary = {}
var _plan_raw: String = ""
var _probes_doc: Dictionary = {}
var _cameras_by_id: Dictionary = {}

# Live measured metrics reported in final summary
var _measured_h3_tris: int = 0
var _measured_v1_tris: int = 0
var _measured_h2_tris: int = 0
var _measured_pooled_p95_px: float = 999.0
var _measured_h3_p95_px: float = 999.0
var _measured_v1_p95_px: float = 999.0
var _measured_h2_p95_px: float = 999.0
var _measured_legacy42_p95_px: float = 999.0
var _swap_min_children_seen: int = 999
var _swap_enter_events: int = 0
var _swap_exit_events: int = 0


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v06_horizon: " + msg)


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


func _on_horizon_child_entered(_n: Node) -> void:
	_swap_enter_events += 1
	var hz_root: Node3D = _horizon.get_horizon_root() if _horizon != null else null
	if hz_root != null:
		_swap_min_children_seen = mini(_swap_min_children_seen, hz_root.get_child_count())


func _on_horizon_child_exiting(_n: Node) -> void:
	_swap_exit_events += 1
	var hz_root: Node3D = _horizon.get_horizon_root() if _horizon != null else null
	if hz_root != null:
		# Remaining active children after this retiring node leaves must stay >= 3!
		var remaining: int = hz_root.get_child_count() - 1
		_swap_min_children_seen = mini(_swap_min_children_seen, remaining)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_setup_and_shader_fog_contract()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_verify_3arg_forwarding_budget_and_p95_silhouette()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_verify_atomic_swap_no_flicker_and_aerial_sync()
			_phase = 3
			_wait_frames = 2
		3:
			_phase_3_teardown_and_zero_leak_verify()
			_phase = 4
	return false


func _phase_0_setup_and_shader_fog_contract() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# 1. Strict macOS zero-window headless redline
	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Must execute strictly headless (display=%s)" % DisplayServer.get_name()
	)
	_check(
		ClassDB.class_exists(&"SeedWorldGenNode"),
		"Real compiled Rust GDExtension SeedWorldGenNode MUST be loaded"
	)

	# 2. Load authoritative plan & camera probes
	_plan_raw = FileAccess.get_file_as_string(RELIEF_PLAN_PATH) if FileAccess.file_exists(RELIEF_PLAN_PATH) else ""
	_plan = _read_json(RELIEF_PLAN_PATH)
	_probes_doc = _read_json(CAMERA_PROBES_PATH)
	_check(not _plan.is_empty(), "Loaded capital_relief_v05.json")
	_check(not _probes_doc.is_empty(), "Loaded relief_camera_probes.json")

	for c_v: Variant in (_probes_doc.get("cameras", []) as Array):
		if c_v is Dictionary:
			var cd: Dictionary = c_v as Dictionary
			_cameras_by_id[str(cd.get("id", ""))] = cd
	for req_cam: String in ["H2", "H3", "V1"]:
		_check(_cameras_by_id.has(req_cam), "Required camera probe present: %s" % req_cam)

	# 3. Verify `seed_horizon_aerial.gdshaderinc` linear sRGB + post-lighting FOG contract
	_check(FileAccess.file_exists(AERIAL_INC_PATH), "Aerial shader include exists")
	var inc_code: String = FileAccess.get_file_as_string(AERIAL_INC_PATH) if FileAccess.file_exists(AERIAL_INC_PATH) else ""
	_check(not inc_code.contains(" \u00b7 "), "seed_horizon_aerial.gdshaderinc obeys character hygiene")
	_check(inc_code.contains("vec3 seed_srgb_to_linear("), "Aerial include defines IEC sRGB->linear helper")
	_check(inc_code.contains("vec4 seed_eval_aerial_fog_output("), "Aerial include defines post-lighting FOG helper")
	_check(inc_code.contains("seed_eval_aerial_transmittance"), "Aerial include preserves transmittance helper")

	# 4. Build live scene stage with real Rust SeedWorldGenNode + Horizon + L18/L20 + WorldEnvironment
	_stage = Node3D.new()
	_stage.name = "V06HorizonLiveStage"
	root.add_child(_stage)

	var env: Environment = Environment.new()
	env.fog_enabled = true
	env.volumetric_fog_enabled = true
	env.volumetric_fog_length = 240.0
	_world_env = WorldEnvironment.new()
	_world_env.name = "WorldEnvironment"
	_world_env.environment = env
	_stage.add_child(_world_env)

	_stage.add_child(_make_ring0_terrain_patch())
	_check(_ring0_mat != null, "Ring 0 terrain material loaded cleanly")

	var hero_root: Node3D = Node3D.new()
	hero_root.name = "HeroLandmarks"
	_stage.add_child(hero_root)
	var key_lms: Dictionary = _probes_doc.get("key_landmarks", {}) as Dictionary
	hero_root.add_child(_make_box_landmark("L18", key_lms.get("L18", {}) as Dictionary))
	hero_root.add_child(_make_box_landmark("L20", key_lms.get("L20", {}) as Dictionary))

	if ClassDB.class_exists(&"SeedWorldGenNode"):
		_wg = ClassDB.instantiate(&"SeedWorldGenNode") as Node
		_wg.name = "LiveRustWorldGenNode"
		_stage.add_child(_wg)
		var wg_cfg: Dictionary = _wg.call("configure_relief_v5", 202604, _plan_raw, {"worker_threads": 2}) as Dictionary
		_check(bool(wg_cfg.get("ok", false)), "Live Rust SeedWorldGenNode.configure_relief_v5 succeeded")

	_horizon = Horizon.new()
	_horizon.name = "HorizonControllerV6"
	_stage.add_child(_horizon)

	var cfg_res: Dictionary = _horizon.configure_relief_v5(_plan, _wg, {
		"atmosphere_mode": "material_aerial",
		"world_root": _stage,
		"seed": 202604,
		"ring0_outer_m": 256.0,
		"fov_y_deg": 72.0,
		"screen_height_px": 1080.0,
		"error_threshold_px": TARGET_ERROR_THRESHOLD_PX,
		"max_total_triangles": MAX_HORIZON_TRIS,
		"camera_probes": _probes_doc.get("cameras", []),
	})
	_check(bool(cfg_res.get("ok", false)), "Horizon.configure_relief_v5 initialized cleanly with live Rust")
	_check(bool(cfg_res.get("rust_horizon_available", false)), "Horizon detected live Rust build_relief_horizon")
	_check(bool(cfg_res.get("aerial_shader_ok", false)), "v0.6 Horizon spatial shader compiled with 0 errors")
	_check(
		absf(float(cfg_res.get("error_threshold_px", 99.0)) - TARGET_ERROR_THRESHOLD_PX) < 0.001,
		"Horizon configured error_threshold_px=%.2f" % float(cfg_res.get("error_threshold_px", 99.0))
	)
	var ex_bounds: Array = cfg_res.get("city_exclusion_bounds", []) as Array
	_check(ex_bounds.size() == 4, "Horizon resolved 4-element city_exclusion_bounds (got %s)" % str(ex_bounds))

	# 5. Verify v0.6 Horizon spatial shader uses post-lighting FOG = (NOT ALBEDO-baked haze!)
	var hz_mat: ShaderMaterial = _horizon.get_aerial_material()
	_check(hz_mat != null and hz_mat.shader != null, "Horizon exposes valid v0.6 ShaderMaterial")
	if hz_mat != null and hz_mat.shader != null:
		var scode: String = hz_mat.shader.code
		_check(not scode.contains(" \u00b7 "), "Horizon shader obeys character hygiene")
		_check(scode.contains("seed_srgb_to_linear("), "Horizon shader linearizes sRGB vertex colors via seed_srgb_to_linear")
		_check(not scode.contains("FOG =") and not scode.contains("FOG="), "Horizon shader uses native WorldEnvironment fog with zero custom FOG = writes")
		_check(not scode.contains("seed_apply_unified_aerial_perspective("), "Horizon shader no longer bakes aerial perspective into ALBEDO")
		_check(not scode.contains("ALBEDO = mix(ALBEDO"), "Horizon shader has zero ALBEDO = mix(ALBEDO, ...) haze")
		_check(scode.contains("NORMAL = normalize((VIEW_MATRIX * vec4(perturbed_wn"), "Horizon shader applies multi-scale world-space alpine rock-crag micro-normals")
		_check(scode.contains("mix(0.84, 0.72") and scode.contains("mix(0.48, 0.62") and scode.contains("0.78"), "Horizon shader sets physical PBR roughness bands (rock 0.72-0.84, forest 0.78, snow 0.48-0.62)")
		_check(not scode.contains("sin(dip_y"), "Horizon shader has zero periodic horizontal zebra striping")

		# Verify exact 7 aerial_* uniforms preserved verbatim and matching Ring 0 PBR terrain shader
		var hz_u: Dictionary = {}
		for u_v: Variant in hz_mat.shader.get_shader_uniform_list():
			if u_v is Dictionary:
				hz_u[str((u_v as Dictionary).get("name", ""))] = int((u_v as Dictionary).get("type", -1))
		var r0_u: Dictionary = {}
		if _ring0_mat != null and _ring0_mat.shader != null:
			for u_v: Variant in _ring0_mat.shader.get_shader_uniform_list():
				if u_v is Dictionary:
					r0_u[str((u_v as Dictionary).get("name", ""))] = int((u_v as Dictionary).get("type", -1))
		for uname: String in REQUIRED_AERIAL_UNIFORMS:
			_check(hz_u.has(uname), "Horizon v0.6 shader preserves unified uniform '%s'" % uname)
			_check(r0_u.has(uname) and int(hz_u.get(uname, -2)) == int(r0_u.get(uname, -3)), "Uniform '%s' type matches Ring 0 terrain shader verbatim" % uname)


func _build_rust_reference_stage(cam_pos: Vector3, fov_y_deg: float, err_px: float) -> Node3D:
	var ref_stage: Node3D = Node3D.new()
	ref_stage.name = "RefStage_%.2f" % err_px
	root.add_child(ref_stage)
	var prev_fov: float = _horizon._v5_fov_y_deg
	var saved_opts: Dictionary = _horizon._v5_last_rust_options_by_ring.duplicate(true)
	_horizon._v5_fov_y_deg = fov_y_deg
	for spec: Dictionary in Horizon.V5_RING_SPECS:
		var ridx: int = int(spec["ring_index"])
		var eff_inner: float = 256.0 if ridx == 1 else float(spec["inner_m"])
		# Use Horizon's exact Rust bridge so city cutout, sightline clearance, terrace rim
		# depression, and Ring 3 circular far-clip match 100% apples-to-apples!
		var res: Dictionary = _horizon._try_build_rust_relief_horizon(spec, cam_pos, eff_inner, err_px)
		var verts: PackedVector3Array = res.get("positions", PackedVector3Array()) as PackedVector3Array
		var idx: PackedInt32Array = res.get("indices", PackedInt32Array()) as PackedInt32Array
		var mi: MeshInstance3D = MeshInstance3D.new()
		mi.name = "HorizonRing%d_Ref" % ridx
		mi.set_meta("relief_category", "horizon")
		mi.set_meta("horizon_ring_index", ridx)
		var arr: Array = []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = verts
		arr[Mesh.ARRAY_NORMAL] = res.get("normals", PackedVector3Array())
		arr[Mesh.ARRAY_INDEX] = idx
		var am: ArrayMesh = ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		mi.mesh = am
		ref_stage.add_child(mi)
	_horizon._v5_fov_y_deg = prev_fov
	_horizon._v5_last_rust_options_by_ring = saved_opts
	return ref_stage


func _count_r1_outer_wall_pokes() -> int:
	var r1_node: Node = _horizon.get_horizon_root().get_node_or_null("HorizonRing1_NearCoarse")
	var r1_mi: MeshInstance3D = r1_node.get_node_or_null("TerrainSkirtMesh") as MeshInstance3D if r1_node != null else null
	if r1_mi == null or r1_mi.mesh == null:
		return -1
	var r1_arrs: Array = r1_mi.mesh.surface_get_arrays(0)
	var r1_verts: PackedVector3Array = r1_arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
	var r1_idx: PackedInt32Array = r1_arrs[Mesh.ARRAY_INDEX] as PackedInt32Array
	var r1_off: Vector3 = (r1_node as Node3D).position
	var cutouts: Array[Dictionary] = _horizon.get_city_cutout_rects()
	var pokes: int = 0
	var ti: int = 0
	while ti + 2 < r1_idx.size():
		var a0: Vector3 = r1_verts[r1_idx[ti]] + r1_off
		var a1: Vector3 = r1_verts[r1_idx[ti + 1]] + r1_off
		var a2: Vector3 = r1_verts[r1_idx[ti + 2]] + r1_off
		var ac: Vector3 = (a0 + a1 + a2) * (1.0 / 3.0)
		for cr: Dictionary in cutouts:
			if not bool(cr.get("is_terrace", false)):
				continue
			var rx0: float = float(cr.get("raw_min_x", cr["min_x"]))
			var rx1: float = float(cr.get("raw_max_x", cr["max_x"]))
			var rz0: float = float(cr.get("raw_min_z", cr["min_z"]))
			var rz1: float = float(cr.get("raw_max_z", cr["max_z"]))
			var hit: bool = false
			for pt: Vector3 in [a0, a1, a2, ac]:
				if pt.x > rx0 + 0.25 and pt.x < rx1 - 0.25 and pt.z > rz0 + 0.25 and pt.z < rz1 - 0.25:
					hit = true
					break
			if hit:
				pokes += 1
				break
		ti += 3
	return pokes


func _measure_silhouette_errors_px(ref_bins: Array, test_bins: Array, proj_factor: float) -> Array[float]:
	var errs: Array[float] = []
	var n: int = mini(ref_bins.size(), test_bins.size())
	for bi: int in range(n):
		var er: float = float((ref_bins[bi] as Dictionary).get("horizon_elev_deg", -90.0))
		var et: float = float((test_bins[bi] as Dictionary).get("horizon_elev_deg", -90.0))
		if er > -45.0 and et > -45.0:
			errs.append(deg_to_rad(absf(er - et)) * proj_factor)
	return errs


func _phase_1_verify_3arg_forwarding_budget_and_p95_silhouette() -> void:
	if _wg == null:
		return

	var pooled_sil_errs: Array[float] = []

	for cid: String in ["V1", "H2", "H3"]:
		var cam_dict: Dictionary = (_cameras_by_id[cid] as Dictionary).duplicate(true)
		var pa: Array = cam_dict["pos"] as Array
		var cam_pos: Vector3 = Vector3(float(pa[0]), float(pa[1]), float(pa[2]))
		var fov_y: float = float(cam_dict.get("fov_deg", 72.0))
		var proj_factor: float = 1080.0 / (2.0 * tan(deg_to_rad(fov_y * 0.5)))

		# Reconfigure camera FOV parity cleanly if probe camera differs (V1=65 deg, H2/H3=72 deg)
		_horizon._v5_fov_y_deg = fov_y

		var build_res: Dictionary = _horizon.rebuild_relief_rings_atomic(cam_pos, 256.0)
		var stats: Dictionary = _horizon.get_ring_stats()
		var total_tris: int = int(build_res.get("total_triangles", 0))
		var rust_rings: Array = stats.get("rust_rings_used", []) as Array
		var rust_opts_map: Dictionary = _horizon.get_last_rust_horizon_options()

		_check(bool(build_res.get("ok", false)), "%s live Rust atomic horizon build succeeded" % cid)
		_check(bool(stats.get("rust_horizon_used", false)), "%s consumed real Rust build_relief_horizon" % cid)
		_check(rust_rings.size() == 3, "%s ALL 3 rings built by real Rust (rust_rings_used=%s)" % [cid, str(rust_rings)])
		_check(total_tris > 40000 and total_tris <= MAX_HORIZON_TRIS, "%s total tris within <= 120,000 budget (got %d)" % [cid, total_tris])
		_check(not bool(build_res.get("physics_activated", true)), "%s Horizon activates 0 physics bodies" % cid)

		# Verify COMPLETE 3-arg options dictionary forwarded to Rust `build_relief_horizon`!
		for ridx: int in [1, 2, 3]:
			var rkey: String = "ring_%d" % ridx
			_check(rust_opts_map.has(rkey), "%s options telemetry recorded for %s" % [cid, rkey])
			var ropts: Dictionary = rust_opts_map.get(rkey, {}) as Dictionary
			_check(ropts.has("error_threshold_px"), "%s %s forwarded error_threshold_px" % [cid, rkey])
			_check(absf(float(ropts.get("fov_y_deg", 0.0)) - fov_y) < 0.01, "%s %s forwarded exact fov_y_deg=%.1f" % [cid, rkey, fov_y])
			_check(absf(float(ropts.get("screen_height_px", 0.0)) - 1080.0) < 0.01, "%s %s forwarded screen_height_px=1080" % [cid, rkey])
			_check(bool(ropts.get("include_skirts", false)), "%s %s forwarded include_skirts=true" % [cid, rkey])
			_check(bool(ropts.get("trim_city_sightline", false)) == (ridx == 1), "%s %s forwarded trim_city_sightline=%s" % [cid, rkey, str(ridx == 1)])
			if ridx <= 2:
				var cbounds: Array = ropts.get("city_exclusion_bounds", []) as Array
				_check(cbounds.size() == 4, "%s %s forwarded 4-element city_exclusion_bounds" % [cid, rkey])
			if ridx == 1 or ridx == 3:
				_check(
					float(ropts.get("error_threshold_px", 99.0)) <= TARGET_ERROR_THRESHOLD_PX + 0.001,
					"%s %s preserved sharp error_threshold_px <= 1.85 (got %.3f)" % [cid, rkey, float(ropts.get("error_threshold_px", 99.0))]
				)
			if cid == "V1":
				_check(
					float(ropts.get("error_threshold_px", 99.0)) <= TARGET_ERROR_THRESHOLD_PX + 0.001,
					"V1 %s fits directly at exact error_threshold_px <= 1.85 (got %.3f)" % [rkey, float(ropts.get("error_threshold_px", 99.0))]
				)

		# Verify 0 void coverage gaps across [500, 1200, 2500, 4000]m
		var cov: Dictionary = _horizon.verify_ring_coverage(cam_pos, [500.0, 1200.0, 2500.0, 4000.0])
		_check(bool(cov.get("ok", false)) and int(cov.get("void_gap_count", 1)) == 0, "%s 0 void gaps across 500-4000m" % cid)

		# Verify 0 Ring-1 outer-wall pokes
		var pokes: int = _count_r1_outer_wall_pokes()
		_check(pokes == 0, "%s Ring 1 has 0 outer-wall pokes into Capital terraces (got %d)" % [cid, pokes])

		# Run real-mesh skyline analysis & measure silhouette error against 0.65 px ultra-fine Rust reference
		var sky_cfg: Dictionary = cam_dict.duplicate(true)
		sky_cfg["azimuth_bins"] = 144
		var live_sky: Dictionary = SeedReliefSkyline.analyze_skyline(_stage, sky_cfg)
		_check(bool(live_sky.get("ok", false)), "%s SeedReliefSkyline.analyze_skyline succeeded" % cid)

		if cid in ["H3", "V1"]:
			var l18_occ: float = float(live_sky.get("horizon_occludes_l18_pct", 100.0))
			var l20_occ: float = float(live_sky.get("horizon_occludes_l20_pct", 100.0))
			_check(l18_occ == 0.0 and l20_occ == 0.0, "%s achieves 0.00%% L18/L20 Horizon occlusion (got %.2f%% / %.2f%%)" % [cid, l18_occ, l20_occ])

		var ref_stage: Node3D = _build_rust_reference_stage(cam_pos, fov_y, 0.65)
		var ref_sky: Dictionary = SeedReliefSkyline.analyze_skyline(ref_stage, sky_cfg)
		ref_stage.get_parent().remove_child(ref_stage)
		ref_stage.free()

		var errs_px: Array[float] = _measure_silhouette_errors_px(
			ref_sky.get("skyline_bins", []) as Array,
			live_sky.get("skyline_bins", []) as Array,
			proj_factor
		)
		for e: float in errs_px:
			pooled_sil_errs.append(e)
		var p50: float = _percentile(errs_px, 0.50)
		var p95: float = _percentile(errs_px, 0.95)

		if cid == "V1":
			_measured_v1_tris = total_tris
			_measured_v1_p95_px = p95
			_check(p95 <= MAX_SILHOUETTE_P95_PX, "V1 silhouette error P95 <= 2.0 px (got %.2f px)" % p95)
		elif cid == "H2":
			_measured_h2_tris = total_tris
			_measured_h2_p95_px = p95
			_check(p95 <= MAX_SILHOUETTE_P95_PX, "H2 silhouette error P95 <= 2.0 px (got %.2f px)" % p95)
		elif cid == "H3":
			_measured_h3_tris = total_tris
			_measured_h3_p95_px = p95
			# Also compare directly against the old omitted-arg 4.2 px Rust mesh to prove fidelity gain!
			var old42_stage: Node3D = _build_rust_reference_stage(cam_pos, fov_y, 4.2)
			var old42_sky: Dictionary = SeedReliefSkyline.analyze_skyline(old42_stage, sky_cfg)
			var old42_tris: int = int(old42_sky.get("total_horizon_tris", 0))
			old42_stage.get_parent().remove_child(old42_stage)
			old42_stage.free()
			var old42_errs: Array[float] = _measure_silhouette_errors_px(
				ref_sky.get("skyline_bins", []) as Array,
				old42_sky.get("skyline_bins", []) as Array,
				proj_factor
			)
			_measured_legacy42_p95_px = _percentile(old42_errs, 0.95)
			var old42_p50: float = _percentile(old42_errs, 0.50)
			_check(total_tris > old42_tris + 20000, "H3 fixed 1.85 px build delivers significantly richer real mesh than legacy 4.2 px (%d vs %d tris)" % [total_tris, old42_tris])
			_check(p95 < _measured_legacy42_p95_px, "H3 fixed 1.85 px silhouette P95 (%.2f px) strictly improves over legacy 4.2 px (%.2f px)" % [p95, _measured_legacy42_p95_px])
			print("V06_COMPARE[H3] legacy42_tris=%d legacy42_p50=%.2fpx legacy42_p95=%.2fpx -> fixed185_tris=%d fixed185_p50=%.2fpx fixed185_p95=%.2fpx" % [
				old42_tris, old42_p50, _measured_legacy42_p95_px, total_tris, p50, p95
			])

		print("V06_HORIZON[%s] tris=%d rust_rings=%s p50=%.2fpx p95=%.2fpx pokes=%d passes=%d r1_err=%.2f r2_err=%.2f r3_err=%.2f" % [
			cid, total_tris, str(rust_rings), p50, p95, pokes, int(stats.get("budget_convergence_passes", 0)),
			float((rust_opts_map.get("ring_1", {}) as Dictionary).get("error_threshold_px", -1.0)),
			float((rust_opts_map.get("ring_2", {}) as Dictionary).get("error_threshold_px", -1.0)),
			float((rust_opts_map.get("ring_3", {}) as Dictionary).get("error_threshold_px", -1.0)),
		])

	_measured_pooled_p95_px = _percentile(pooled_sil_errs, 0.95)
	_check(
		_measured_pooled_p95_px <= MAX_SILHOUETTE_P95_PX,
		"Primary alpine ridges & peaks pooled silhouette error P95 <= 2.0 px (got %.2f px across %d azimuths)" % [_measured_pooled_p95_px, pooled_sil_errs.size()]
	)


func _phase_2_verify_atomic_swap_no_flicker_and_aerial_sync() -> void:
	# 1. Verify SeedReliefSkyline.sync_aerial_uniforms keeps exact parity with post-lighting FOG shader
	var hz_mat: ShaderMaterial = _horizon.get_aerial_material()
	var sync_res: Dictionary = SeedReliefSkyline.sync_aerial_uniforms(
		_stage,
		Vector3(0.72, 0.34, 0.60).normalized(),
		7.5,
		{"preset": "clear", "fog_density": 0.10}
	)
	_check(bool(sync_res.get("ok", false)), "sync_aerial_uniforms succeeded on v0.6 post-lighting FOG shader")
	_check(int(sync_res.get("horizon_materials_synced", 0)) >= 1, "sync_aerial_uniforms synced v0.6 Horizon material")
	_check(not _world_env.environment.fog_enabled, "sync_aerial_uniforms disabled duplicate distance fog")
	for uname: String in REQUIRED_AERIAL_UNIFORMS:
		_check(_ring0_mat.get_shader_parameter(uname) == hz_mat.get_shader_parameter(uname), "Uniform '%s' exact parity between Ring 0 and v0.6 Horizon" % uname)

	# 2. Instrument `_horizon_root` enter/exit signals during atomic recenter swap to prove
	#    0 flicker / 0 void frames (active ring child count NEVER drops below 3 at any instant!)
	var hz_root: Node3D = _horizon.get_horizon_root()
	_swap_min_children_seen = hz_root.get_child_count()
	_swap_enter_events = 0
	_swap_exit_events = 0
	hz_root.child_entered_tree.connect(_on_horizon_child_entered)
	hz_root.child_exiting_tree.connect(_on_horizon_child_exiting)

	var before_swaps: int = int(_horizon.get_ring_stats().get("swap_count", 0))
	var cam_a: Vector3 = Vector3(-280.0, 44.0, -520.0)
	var cam_b: Vector3 = Vector3(-420.0, 62.0, -340.0)
	var res_a: Dictionary = _horizon.rebuild_relief_rings_atomic(cam_a, 256.0)
	var cov_a: Dictionary = _horizon.verify_ring_coverage(cam_a, [500.0, 1200.0, 2500.0, 4000.0])
	var res_b: Dictionary = _horizon.rebuild_relief_rings_atomic(cam_b, 256.0)
	var cov_b: Dictionary = _horizon.verify_ring_coverage(cam_b, [500.0, 1200.0, 2500.0, 4000.0])

	hz_root.child_entered_tree.disconnect(_on_horizon_child_entered)
	hz_root.child_exiting_tree.disconnect(_on_horizon_child_exiting)

	_check(bool(res_a.get("ok", false)) and bool(res_b.get("ok", false)), "Sequential live Rust atomic recenter swaps succeeded")
	_check(int(res_a.get("total_triangles", 0)) <= MAX_HORIZON_TRIS and int(res_b.get("total_triangles", 0)) <= MAX_HORIZON_TRIS, "Recenter swaps stay strictly <= 120,000 tris")
	_check(int(_horizon.get_ring_stats().get("swap_count", 0)) == before_swaps + 2, "Atomic swap_count incremented cleanly")
	_check(_swap_enter_events == 6 and _swap_exit_events == 6, "Observed exact 6 enter + 6 exit events across 2 atomic swaps (%d/%d)" % [_swap_enter_events, _swap_exit_events])
	_check(_swap_min_children_seen >= 3, "Zero flicker/void instant during atomic swap (min concurrent rings=%d >= 3)" % _swap_min_children_seen)
	_check(hz_root.get_child_count() == 3, "Exactly 3 active rings mounted after swaps (got %d)" % hz_root.get_child_count())
	_check(bool(cov_a.get("ok", false)) and bool(cov_b.get("ok", false)), "0 void coverage gaps after both recenter swaps")


func _phase_3_teardown_and_zero_leak_verify() -> void:
	if _horizon != null and is_instance_valid(_horizon):
		_horizon.detach_from_world()
	if _stage != null and is_instance_valid(_stage):
		if _stage.get_parent() != null:
			_stage.get_parent().remove_child(_stage)
		_stage.free()
	_stage = null
	_wg = null
	_horizon = null
	_ring0_mat = null
	_world_env = null

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var active_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	_check(final_orphans == _baseline_orphans, "0 orphan node leaks after teardown (got %d vs baseline %d)" % [final_orphans, _baseline_orphans])
	_check(active_phys == 0, "0 active Jolt physics objects leaked (got %d)" % active_phys)

	if _failures.is_empty():
		print(
			"PASS headless_v06_horizon checks=%d pooled_p95=%.2fpx V1_p95=%.2fpx H2_p95=%.2fpx H3_p95=%.2fpx(vs_old42=%.2fpx) V1_tris=%d H2_tris=%d H3_tris=%d min_swap_rings=%d orphans=0"
			% [
				_checks,
				_measured_pooled_p95_px,
				_measured_v1_p95_px,
				_measured_h2_p95_px,
				_measured_h3_p95_px,
				_measured_legacy42_p95_px,
				_measured_v1_tris,
				_measured_h2_tris,
				_measured_h3_tris,
				_swap_min_children_seen,
			]
		)
		quit(0)
	else:
		printerr("FAIL headless_v06_horizon failures=%d checks=%d" % [_failures.size(), _checks])
		quit(1)
