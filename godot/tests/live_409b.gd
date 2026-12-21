extends SceneTree

## Ticket 409B Live Acceptance Test (`M`).
## Validates apply_light_profile across Zones A..F and all weather presets,
## 4-zone shadow split monotonicity and far-ring baked occlusion,
## GI backend comparison (SDFGI/VoxelGI/LightmapGI/probes) across platforms,
## and distance_haze.gdshader silhouette contrast preservation at 200/800/1500/2500m.

var _failed: bool = false
var _ran: bool = false
var _case_name: String = "409b"


func _initialize() -> void:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	for i: int in range(args.size()):
		if args[i] == "--case" and i + 1 < args.size():
			_case_name = args[i + 1]


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_live_suite()
	if _failed:
		quit(1)
	else:
		quit(0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("LIVE ASSERT FAILED [409b]: " + msg)
		_failed = true


func _run_live_suite() -> void:
	var lighting: Node = (load("res://scripts/city_lighting.gd") as Script).new()
	var shadows: Node = (load("res://scripts/shadow_zones.gd") as Script).new()
	var sun_light: DirectionalLight3D = DirectionalLight3D.new()
	var haze_shader: Shader = load("res://shaders/distance_haze.gdshader") as Shader
	var haze_mat: ShaderMaterial = ShaderMaterial.new()
	if haze_shader != null:
		haze_mat.shader = haze_shader

	# 1. Zones A..F x all 6 weather presets
	var zones: Array = ["A", "B", "C", "D", "E", "F"]
	var weathers: Array = ["clear", "overcast", "rain", "mist", "storm", "dusk"]
	for z: String in zones:
		for w: String in weathers:
			var prof: Dictionary = lighting.call("apply_light_profile", z, w, {
				"camera_altitude_m": 42.0,
				"view_cone_id": "V1",
				"quality_tier": "High",
				"platform": "vulkan",
			})
			_assert(str(prof["zone"]) == z, "zone normalized for %s/%s" % [z, w])
			_assert(str(prof["weather"]) == w, "weather normalized for %s/%s" % [z, w])
			var hp: Dictionary = prof["haze_params"]
			_assert(float(hp["max_haze_opacity"]) < 0.72, "max_haze_opacity < 0.72 for %s/%s" % [z, w])
			var wr: Dictionary = prof["water_reflection"]
			_assert(bool(wr["reflects_city_walls"]) and bool(wr["reflects_sky"]), "water reflection walls+sky for %s/%s" % [z, w])
			var lm2500: Dictionary = prof["landmark_2500m_check"]
			_assert(not bool(lm2500["washes_out_to_grey"]), "2500m landmark silhouette preserved for %s/%s" % [z, w])
			_assert(float(lm2500["silhouette_contrast"]) > 0.25, "2500m silhouette contrast > 0.25 for %s/%s" % [z, w])

	# 2. 4-zone shadow split monotonicity, bias clamping, far-ring baked occlusion, and light apply
	var tiers: Array = ["Low", "Med", "High", "Ultra"]
	var elevations: Array = [8.0, 22.0, 48.0, 75.0]
	for t: String in tiers:
		for elev: float in elevations:
			var cfg: Dictionary = shadows.call("build_shadow_config", t, elev)
			var chk: Dictionary = shadows.call("validate_split_monotonicity", cfg)
			_assert(bool(chk["ok"]), "shadow split monotonicity & bias valid for %s @ %.1f deg" % [t, elev])
			_assert(int(cfg["cascade_count"]) == 4, "4 shadow cascades for %s" % t)
			var far_occ: Dictionary = cfg["far_ring_occlusion"]
			_assert(bool(far_occ["enabled"]) and float(far_occ["end_m"]) >= 2500.0, "far-ring baked occlusion enabled for %s" % t)
			var applied: Dictionary = shadows.call("apply_to_light", sun_light, cfg)
			_assert(bool(applied["applied"]), "apply_to_light succeeded for %s" % t)
			_assert(sun_light.directional_shadow_mode == DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS, "4-split mode applied")

	# 3. GI backend comparison across platforms & tiers
	var platforms: Array = ["vulkan", "d3d12", "metal"]
	for plat: String in platforms:
		for t: String in tiers:
			var gi: Dictionary = lighting.call("compare_gi_backends", plat, t)
			var cands: Array = gi["candidates"]
			_assert(cands.size() == 4, "4 GI backends compared for %s/%s" % [plat, t])
			_assert(bool(gi["gameplay_invariant"]), "GI selection preserves gameplay invariance for %s/%s" % [plat, t])
			_assert(str(gi["selected_primary"]).length() > 0, "primary GI selected for %s/%s" % [plat, t])
			_assert(str(gi["selected_fallback"]).length() > 0, "fallback GI selected for %s/%s" % [plat, t])

	# 4. Distance haze shader + main axis 200 / 800 / 1500 / 2500m silhouette contrast
	_assert(haze_shader != null, "distance_haze.gdshader loaded")
	var dusk_f: Dictionary = lighting.call("apply_light_profile", "F", "mist", {
		"camera_altitude_m": 12.0,
		"view_cone_id": "V6",
		"quality_tier": "Ultra",
		"platform": "vulkan",
	})
	var scene_apply: Dictionary = lighting.call("apply_to_scene", sun_light, haze_mat, dusk_f)
	_assert(bool(scene_apply["haze_shader_applied"]), "haze shader uniforms applied")
	var hp_f: Dictionary = dusk_f["haze_params"]
	for dist_m: float in [200.0, 800.0, 1500.0, 2500.0]:
		var eval_res: Dictionary = lighting.call("evaluate_haze_at_distance", hp_f, dist_m, 184.0, true)
		_assert(float(eval_res["haze_opacity"]) < 0.72, "haze opacity < 0.72 at %.0fm" % dist_m)
		_assert(float(eval_res["silhouette_contrast"]) > 0.25, "silhouette contrast > 0.25 at %.0fm" % dist_m)

	# Clean up all created nodes (zero node leaks)
	sun_light.free()
	shadows.free()
	lighting.free()

	if not _failed:
		print("PASS live_409b 4")
