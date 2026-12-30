extends SceneTree

## ORCH-GAMMA-1 Headless Verification Suite (`headless_gamma1_unified_water_craft.gd`).
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_gamma1_unified_water_craft.gd
##
## Verifies unified harbor/ocean/lake/stepped-river optical craft parity:
## 1. All 3 water shaders (`seed_water_surface.gdshader`, `river_surface.gdshader`,
##    `seed_water_surface_fast.gdshader`) compile cleanly, have ZERO `FOG =` writes,
##    ZERO unguarded `pow(<=0, y)` SPIR-V UB, ZERO `inverse(MODEL_MATRIX)`, and expose
##    unified depth, subsurface scatter, weather overcast/rain, meniscus, and < 65m
##    caustic uniforms (with ZERO screen/depth copies on `seed_water_surface_fast`).
## 2. Harbor, sea, lake/basin, river, and canal materials & mounted capital water bodies
##    (`harbor_quay`, `stone_canal`, `basin_rim`, `river_bank`) share harmonized optical
##    absorption, non-flat bathymetry, crisp quay/shore contact foam & meniscus rim.
## 3. All 6 `SeedLightingFrame` time/weather states (`dawn_clear`, `noon_clear`,
##    `overcast`, `rain`, `dusk`, `night`) automatically synchronize to ALL mounted
##    harbor/lake/ocean/river bodies via `SeedWaterDomainRenderer` WeakRef registry
##    (including adaptive overcast damping, rain ripple intensity, and strict night caps).
## 4. `WaterLighting` harmonized `< 65m` caustic fadeout & unified water-column optics
##    enforce non-flat Beer-Lambert absorption, shallow clarity, shore foam, bounded
##    Fresnel across clear/overcast/night, and hard zero-fake-caustics invariants.
## 5. Strict `physics_mutation_count == 0`, `orphan_delta == 0`, `rid_delta == 0`,
##    and `root_delta == 0`.

const WATER_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const RIVER_SHADER_PATH: String = "res://shaders/river_surface.gdshader"
const WATER_FAST_SHADER_PATH: String = "res://shaders/seed_water_surface_fast.gdshader"

var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()
var _summary: Dictionary = {}


func _initialize() -> void:
	call_deferred("_run")


func _expect(cond: bool, msg: String, detail: String = "") -> void:
	if cond:
		_checks_passed += 1
	else:
		var full: String = msg if detail.is_empty() else "%s (%s)" % [msg, detail]
		_failures.append(full)
		printerr("[FAIL] headless_gamma1_unified_water_craft: ", full)


func _strip_c_comments(src: String) -> String:
	var block_re := RegEx.create_from_string("/\\*[\\s\\S]*?\\*/")
	var no_block: String = block_re.sub(src, "", true)
	var line_re := RegEx.create_from_string("//[^\\n]*")
	return line_re.sub(no_block, "", true)


func _get_uniform_names(shader: Shader) -> Dictionary:
	var out: Dictionary = {}
	if shader == null:
		return out
	for entry: Variant in shader.get_shader_uniform_list(true):
		if entry is Dictionary:
			var uname: String = str((entry as Dictionary).get("name", ""))
			if not uname.is_empty():
				out[uname] = true
	return out


func _extract_pow_first_args(clean_code: String) -> Array[String]:
	var out: Array[String] = []
	var search_from: int = 0
	while true:
		var idx: int = clean_code.find("pow(", search_from)
		if idx < 0:
			break
		if idx > 0:
			var prev_ch: String = clean_code.substr(idx - 1, 1)
			if prev_ch.is_valid_identifier() or prev_ch == "_":
				search_from = idx + 4
				continue
		var depth: int = 1
		var i: int = idx + 4
		var arg_start: int = i
		var first_arg: String = ""
		while i < clean_code.length() and depth > 0:
			var ch: String = clean_code.substr(i, 1)
			if ch == "(":
				depth += 1
			elif ch == ")":
				depth -= 1
			elif ch == "," and depth == 1:
				first_arg = clean_code.substr(arg_start, i - arg_start).strip_edges()
				break
			i += 1
		out.append(first_arg)
		search_from = idx + 4
	return out


func _is_safe_pow_base(first_arg: String, clean_code: String) -> bool:
	if first_arg.is_empty():
		return false
	if first_arg.begins_with("max("):
		return true
	# Allow local variable proven clamped via `max(..., 1e-5)` right above
	var decl_pat: String = "%s = max(" % first_arg
	if clean_code.contains(decl_pat):
		return true
	return false


func _run() -> void:
	_expect(
		DisplayServer.get_name().to_lower() == "headless",
		"Executed strictly under Godot --headless",
		"display=%s" % DisplayServer.get_name()
	)
	await process_frame

	SeedWaterDomainRenderer.clear_mounted_material_registry()
	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var rid_before: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME))
	var root_before: int = root.get_child_count()

	_phase_1_shader_hygiene_and_unified_uniforms()
	_phase_2_capital_water_bodies_and_quay_craft()
	_phase_3_six_weather_states_mounted_sync()
	_phase_4_water_lighting_caustics_and_column_optics()

	SeedWaterDomainRenderer.drain_pending()
	SeedWaterDomainRenderer.clear_mounted_material_registry()
	SeedLightingFrame.reset_diagnostics()
	await process_frame
	await process_frame

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var rid_after: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME))
	var root_after: int = root.get_child_count()
	var orphan_delta: int = orphan_after - orphan_before
	var rid_delta: int = maxi(rid_after - rid_before, 0)
	var root_delta: int = root_after - root_before

	_expect(orphan_delta == 0, "Zero orphan node leaks", "orphan_delta=%d" % orphan_delta)
	_expect(rid_delta == 0, "Zero render object / RID leaks", "rid_delta=%d before=%d after=%d" % [rid_delta, rid_before, rid_after])
	_expect(root_delta == 0, "Zero SceneTree root child leaks", "root_delta=%d" % root_delta)

	_summary["checks_passed"] = _checks_passed
	_summary["failures"] = _failures.size()
	_summary["orphan_delta"] = orphan_delta
	_summary["rid_delta"] = rid_delta
	_summary["root_delta"] = root_delta
	print("GAMMA1_UNIFIED_WATER_CRAFT_SUMMARY ", JSON.stringify(_summary))

	if _failures.is_empty():
		print("PASS headless_gamma1_unified_water_craft checks=%d orphan_delta=%d rid_delta=%d" % [_checks_passed, orphan_delta, rid_delta])
		quit(0)
	else:
		printerr("FAIL headless_gamma1_unified_water_craft passed=%d failed=%d orphan_delta=%d rid_delta=%d" % [_checks_passed, _failures.size(), orphan_delta, rid_delta])
		quit(1)


func _phase_1_shader_hygiene_and_unified_uniforms() -> void:
	var fog_write_re := RegEx.create_from_string("\\bFOG\\s*=")
	var paths: Array[String] = [WATER_SHADER_PATH, RIVER_SHADER_PATH, WATER_FAST_SHADER_PATH]
	var common_uniforms: Array[String] = [
		"absorption_coeff",
		"shallow_tint",
		"mid_teal_tint",
		"deep_tint",
		"foam_color",
		"subsurface_scatter_strength",
		"weather_overcast_01",
		"rain_ripple_intensity",
		"caustic_max_distance_m",
		"daylight_factor",
		"night_fresnel_cap",
		"sun_glint_cap",
		"base_roughness_alpha0",
		"nyquist_wave_strength",
		"aerial_fog_enabled",
	]

	var pow_counts: Dictionary = {}
	for spath: String in paths:
		var sh: Shader = ResourceLoader.load(spath) as Shader
		_expect(sh != null and sh.get_rid().is_valid() and not sh.code.is_empty(), "Shader compiles cleanly: %s" % spath)
		if sh == null:
			continue
		var clean: String = _strip_c_comments(sh.code)
		_expect(fog_write_re.search(clean) == null, "ZERO FOG = writes in %s" % spath)
		_expect(not clean.contains("inverse(MODEL_MATRIX)"), "ZERO inverse(MODEL_MATRIX) in %s" % spath)
		_expect(clean.contains("caustic_max_distance_m : hint_range(36.0, 64.0)"), "%s enforces smoothstep-safe caustic_max_distance_m hint_range(36.0, 64.0)" % spath.get_file())
		if spath == WATER_FAST_SHADER_PATH:
			_expect(clean.contains("smoothstep(24.0, max(min(caustic_max_distance_m * 0.75, 48.0), 26.0)"), "seed_water_surface_fast.gdshader guards smoothstep edge1 > edge0")
		else:
			_expect(clean.contains("smoothstep(34.0, max(min(caustic_max_distance_m, 64.0), 36.0)"), "%s guards smoothstep edge1 > edge0" % spath.get_file())

		var pow_args: Array[String] = _extract_pow_first_args(clean)
		pow_counts[spath.get_file()] = pow_args.size()
		var unsafe_pows: Array[String] = []
		for first_arg: String in pow_args:
			if not _is_safe_pow_base(first_arg, clean):
				unsafe_pows.append(first_arg)
		_expect(unsafe_pows.is_empty(), "ZERO unguarded pow(<=0, y) SPIR-V UB in %s" % spath, "unsafe=%s" % str(unsafe_pows))

		var umap: Dictionary = _get_uniform_names(sh)
		for req: String in common_uniforms:
			_expect(umap.has(req), "%s exposes unified uniform '%s'" % [spath.get_file(), req])

		if spath != RIVER_SHADER_PATH:
			_expect(umap.has("shore_meniscus_strength"), "%s exposes shore_meniscus_strength" % spath.get_file())
			_expect(umap.has("meniscus_color"), "%s exposes meniscus_color" % spath.get_file())
		if spath == WATER_FAST_SHADER_PATH:
			_expect(not sh.code.contains("hint_screen_texture"), "seed_water_surface_fast.gdshader has ZERO hint_screen_texture")
			_expect(not sh.code.contains("hint_depth_texture"), "seed_water_surface_fast.gdshader has ZERO hint_depth_texture")

	_summary["pow_audit_counts"] = pow_counts


func _phase_2_capital_water_bodies_and_quay_craft() -> void:
	var host := Node3D.new()
	host.name = "Gamma1CapitalWaterHost"
	root.add_child(host)

	var bodies_spec: Array[Dictionary] = [
		{
			"id": "Greyharbor_HarborBasin",
			"kind": &"harbor",
			"shore_style": "harbor_quay",
			"expect_masonry": true,
			"expected_shader": WATER_SHADER_PATH,
			"x0": -60.0, "x1": 60.0, "z0": -40.0, "z1": 40.0,
			"surface_y": 0.0, "deep_y": -4.5,
		},
		{
			"id": "Whitebirch_SilverbrookCanal",
			"kind": &"canal",
			"shore_style": "stone_canal",
			"expect_masonry": true,
			"expected_shader": RIVER_SHADER_PATH,
			"x0": -24.0, "x1": 24.0, "z0": -18.0, "z1": 18.0,
			"surface_y": 55.62, "deep_y": 52.12,
		},
		{
			"id": "Whitebirch_MoonwellBasin",
			"kind": &"basin",
			"shore_style": "basin_rim",
			"expect_masonry": true,
			"expected_shader": WATER_SHADER_PATH,
			"x0": -15.0, "x1": 15.0, "z0": -12.0, "z1": 12.0,
			"surface_y": 67.35, "deep_y": 64.85,
		},
		{
			"id": "Dawncrest_DawnwaterRiver",
			"kind": &"river",
			"shore_style": "trimmed_river_bank",
			"expect_masonry": false,
			"expected_shader": RIVER_SHADER_PATH,
			"x0": -48.0, "x1": 48.0, "z0": -20.0, "z1": 20.0,
			"surface_y": 13.72, "deep_y": 10.22,
		},
	]

	for spec: Dictionary in bodies_spec:
		var x0: float = float(spec["x0"])
		var x1: float = float(spec["x1"])
		var z0: float = float(spec["z0"])
		var z1: float = float(spec["z1"])
		var surf_y: float = float(spec["surface_y"])
		var deep_y: float = float(spec["deep_y"])
		var poly := PackedVector2Array([
			Vector2(x0, z0), Vector2(x1, z0), Vector2(x1, z1), Vector2(x0, z1)
		])
		var bed_cb: Callable = func(wx: float, wz: float) -> float:
			var d_edge: float = minf(minf(wx - x0, x1 - wx), minf(wz - z0, z1 - wz))
			var shore_t: float = clampf(d_edge / 14.0, 0.0, 1.0)
			return lerpf(surf_y - 0.25, deep_y, shore_t)
		var body_node: Node3D = SeedWaterDomainRenderer.mount_body(host, {
			"id": str(spec["id"]),
			"kind": spec["kind"],
			"polygon": poly,
			"surface_y": surf_y,
			"bed_sampler": bed_cb,
			"flow_dir": Vector2(0.0, 1.0),
			"flow_mps": 0.45,
			"shore_style": str(spec["shore_style"]),
			"synchronous": true,
		})
		_expect(body_node != null and is_instance_valid(body_node), "Mounted capital water body: %s" % str(spec["id"]))
		if body_node == null:
			continue
		var mat: ShaderMaterial = body_node.get_meta("water_material", null) as ShaderMaterial
		_expect(mat != null and mat.shader != null, "%s has valid ShaderMaterial" % str(spec["id"]))
		if mat != null and mat.shader != null:
			_expect(mat.shader.resource_path == str(spec["expected_shader"]), "%s uses canonical shader" % str(spec["id"]), "got=%s" % mat.shader.resource_path)
			_expect(float(mat.get_shader_parameter("subsurface_scatter_strength")) >= 0.45, "%s enables subsurface wave-crest scatter" % str(spec["id"]))
			_expect(float(mat.get_shader_parameter("caustic_max_distance_m")) <= 64.0, "%s enforces < 65m caustic max distance" % str(spec["id"]))
			if str(spec["expected_shader"]) == WATER_SHADER_PATH:
				var meniscus_s: float = float(mat.get_shader_parameter("shore_meniscus_strength"))
				if bool(spec["expect_masonry"]):
					_expect(meniscus_s >= 0.80, "%s masonry quay enables crisp meniscus rim (>= 0.80)" % str(spec["id"]), "got=%.2f" % meniscus_s)

		# Inspect vertex UV2 depth span & COLOR pier/quay contact foam
		var min_d: float = INF
		var max_d: float = 0.0
		var max_pier_foam: float = 0.0
		var max_shore_foam: float = 0.0
		for ch: Node in body_node.get_children():
			if ch is MeshInstance3D and (ch as MeshInstance3D).mesh is ArrayMesh:
				var am: ArrayMesh = (ch as MeshInstance3D).mesh as ArrayMesh
				for si: int in range(am.get_surface_count()):
					var arrs: Array = am.surface_get_arrays(si)
					var uv2s: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV2] as PackedVector2Array
					var cols: PackedColorArray = arrs[Mesh.ARRAY_COLOR] as PackedColorArray
					for vi: int in range(uv2s.size()):
						min_d = minf(min_d, uv2s[vi].x)
						max_d = maxf(max_d, uv2s[vi].x)
						max_shore_foam = maxf(max_shore_foam, cols[vi].r)
						max_pier_foam = maxf(max_pier_foam, cols[vi].g)

		_expect(max_d - min_d >= 1.5, "%s has non-flat bathymetry depth span >= 1.5m" % str(spec["id"]), "min=%.2f max=%.2f" % [min_d, max_d])
		_expect(max_shore_foam >= 0.55, "%s carries strong shoreline contact foam" % str(spec["id"]), "max=%.3f" % max_shore_foam)
		if bool(spec["expect_masonry"]):
			_expect(max_pier_foam >= 0.50, "%s masonry shore_style ('%s') activates full quay contact foam" % [str(spec["id"]), str(spec["shore_style"])], "max_pier=%.3f" % max_pier_foam)
		else:
			_expect(max_pier_foam <= 0.30, "%s natural bank keeps pier foam restrained" % str(spec["id"]), "max_pier=%.3f" % max_pier_foam)

	SeedWaterDomainRenderer.drain_pending()
	root.remove_child(host)
	host.free()


func _phase_3_six_weather_states_mounted_sync() -> void:
	SeedWaterDomainRenderer.clear_mounted_material_registry()
	var harbor_mat: ShaderMaterial = SeedWaterDomainRenderer.water_material(&"harbor", "High")
	var lake_mat: ShaderMaterial = SeedWaterDomainRenderer.water_material(&"lake", "High")
	var river_mat: ShaderMaterial = SeedWaterDomainRenderer.water_material(&"river", "High")
	var fast_sea_mat: ShaderMaterial = SeedWaterDomainRenderer.water_material(&"sea", "Low")

	var reg_counts: Dictionary = SeedWaterDomainRenderer.get_mounted_material_registry_counts()
	_expect(int(reg_counts.get("water_materials", 0)) >= 3, "WeakRef registry tracks harbor/lake/fast_sea materials", str(reg_counts))
	_expect(int(reg_counts.get("river_materials", 0)) >= 1, "WeakRef registry tracks river material", str(reg_counts))

	var renderer := SeedWaterDomainRenderer.new()
	var state_cases: Array[Dictionary] = [
		{"id": "dawn_clear", "hour": 7.0, "weather": {"weather_id": "clear", "cloud_cover": 0.24}, "expect_night": false, "min_ov": 0.0, "max_ov": 0.15, "min_rain": 0.0, "max_rain": 0.05},
		{"id": "noon_clear", "hour": 12.5, "weather": {"weather_id": "clear", "cloud_cover": 0.30}, "expect_night": false, "min_ov": 0.0, "max_ov": 0.15, "min_rain": 0.0, "max_rain": 0.05},
		{"id": "overcast", "hour": 13.5, "weather": {"weather_id": "overcast", "cloud_cover": 0.78}, "expect_night": false, "min_ov": 0.72, "max_ov": 1.0, "min_rain": 0.0, "max_rain": 0.05},
		{"id": "rain", "hour": 14.5, "weather": {"weather_id": "rain", "cloud_cover": 0.88, "rain_intensity": 0.78}, "expect_night": false, "min_ov": 0.80, "max_ov": 1.0, "min_rain": 0.65, "max_rain": 1.0},
		{"id": "dusk", "hour": 17.85, "weather": {"weather_id": "clear", "cloud_cover": 0.32}, "expect_night": false, "min_ov": 0.0, "max_ov": 0.15, "min_rain": 0.0, "max_rain": 0.05},
		{"id": "night", "hour": 22.5, "weather": {"weather_id": "clear", "cloud_cover": 0.22}, "expect_night": true, "min_ov": 0.0, "max_ov": 0.20, "min_rain": 0.0, "max_rain": 0.05},
	]

	var all_mats: Array[Dictionary] = [
		{"name": "harbor", "mat": harbor_mat},
		{"name": "lake", "mat": lake_mat},
		{"name": "river", "mat": river_mat},
		{"name": "fast_sea", "mat": fast_sea_mat},
	]

	for sc: Dictionary in state_cases:
		var sid: String = str(sc["id"])
		var frame: Dictionary = SeedLightingFrame.resolve_lighting_frame(float(sc["hour"]), sc["weather"] as Dictionary, "High", {"preset": sid})
		var sync_res: Dictionary = renderer.sync_lighting_frame(frame)
		_expect(bool(sync_res.get("ok", false)), "sync_lighting_frame succeeded for %s" % sid)

		for mrec: Dictionary in all_mats:
			var mname: String = str(mrec["name"])
			var mat: ShaderMaterial = mrec["mat"] as ShaderMaterial
			var day_v: float = float(mat.get_shader_parameter("daylight_factor"))
			var ov_v: float = float(mat.get_shader_parameter("weather_overcast_01"))
			var rain_v: float = float(mat.get_shader_parameter("rain_ripple_intensity"))
			var glint_v: float = float(mat.get_shader_parameter("sun_glint_cap"))

			_expect(
				ov_v >= float(sc["min_ov"]) - 0.01 and ov_v <= float(sc["max_ov"]) + 0.01,
				"%s/%s weather_overcast_01 in [%.2f, %.2f]" % [sid, mname, float(sc["min_ov"]), float(sc["max_ov"])],
				"got=%.3f" % ov_v
			)
			_expect(
				rain_v >= float(sc["min_rain"]) - 0.01 and rain_v <= float(sc["max_rain"]) + 0.01,
				"%s/%s rain_ripple_intensity in [%.2f, %.2f]" % [sid, mname, float(sc["min_rain"]), float(sc["max_rain"])],
				"got=%.3f" % rain_v
			)
			if bool(sc["expect_night"]):
				_expect(day_v < 0.08, "%s/%s daylight_factor < 0.08" % [sid, mname], "got=%.3f" % day_v)
				_expect(glint_v == 0.0, "%s/%s night sun_glint_cap == 0.0" % [sid, mname], "got=%.3f" % glint_v)
			else:
				_expect(day_v >= 0.35, "%s/%s daytime daylight_factor >= 0.35" % [sid, mname], "got=%.3f" % day_v)
				if float(sc["min_ov"]) > 0.5:
					_expect(glint_v > 0.0 and glint_v <= 0.55, "%s/%s overcast/rain softens sun_glint_cap" % [sid, mname], "got=%.3f" % glint_v)
				else:
					_expect(glint_v >= 0.95, "%s/%s clear sky preserves crisp sun_glint_cap" % [sid, mname], "got=%.3f" % glint_v)

	# Verify wake clock propagation to all mounted harbor/lake/fast_sea/river materials
	renderer.update_wakes({"sim_time": 4.25})
	_expect(is_equal_approx(float(harbor_mat.get_shader_parameter("sim_time")), 4.25), "Harbor mounted material tracks sim_time")
	_expect(is_equal_approx(float(lake_mat.get_shader_parameter("sim_time")), 4.25), "Lake mounted material tracks sim_time")
	_expect(is_equal_approx(float(fast_sea_mat.get_shader_parameter("sim_time")), 4.25), "Fast sea mounted material tracks sim_time")
	_expect(is_equal_approx(float(river_mat.get_shader_parameter("wave_time")), 4.25), "River mounted material tracks wave_time")
	_expect(renderer.get_physics_mutation_count() == 0, "SeedWaterDomainRenderer preserves physics_mutation_count == 0")

	renderer.shutdown()
	harbor_mat.shader = null
	lake_mat.shader = null
	river_mat.shader = null
	fast_sea_mat.shader = null


func _phase_4_water_lighting_caustics_and_column_optics() -> void:
	# 1. Verify < 65m RTX 4060 caustic distance fade curve
	var f_near: float = WaterLighting.evaluate_caustic_distance_fade(12.0)
	var f_mid: float = WaterLighting.evaluate_caustic_distance_fade(49.0)
	var f_cut: float = WaterLighting.evaluate_caustic_distance_fade(64.0)
	var f_far: float = WaterLighting.evaluate_caustic_distance_fade(85.0)
	_expect(is_equal_approx(f_near, 1.0), "Caustic distance fade == 1.0 inside 34m", "got=%.3f" % f_near)
	_expect(f_mid > 0.1 and f_mid < 0.9, "Caustic distance fade smoothly attenuates at 49m", "got=%.3f" % f_mid)
	_expect(f_cut == 0.0 and f_far == 0.0, "Caustic distance fade reaches exact 0.0 at >= 64m (< 65m budget)", "cut=%.3f far=%.3f" % [f_cut, f_far])

	# 2. Verify WaterLighting.project_caustics honors < 65m view_distance_m & overcast attenuation
	var wl := WaterLighting.new()
	wl.set_optics_tier("high")
	var surf: Dictionary = {"normal": Vector3.UP, "d_normal_dx": Vector3(0.3, 0.0, 0.0), "d_normal_dz": Vector3(0.0, 0.0, 0.3), "ior": 1.333}
	var sun_clear: Dictionary = {"direction": Vector3(0.2, 0.92, 0.2).normalized(), "intensity": 1.0, "color": Color.WHITE, "overcast_01": 0.0}
	var sun_ov: Dictionary = {"direction": Vector3(0.2, 0.92, 0.2).normalized(), "intensity": 1.0, "color": Color.WHITE, "overcast_01": 0.85}
	var recvs: Array = [
		{"id": "near_quay", "water_depth": 0.7, "wet_mask": 1.0, "occlusion": 1.0, "view_distance_m": 14.0},
		{"id": "mid_channel", "water_depth": 0.7, "wet_mask": 1.0, "occlusion": 1.0, "view_distance_m": 50.0},
		{"id": "far_bay", "water_depth": 0.7, "wet_mask": 1.0, "occlusion": 1.0, "view_distance_m": 66.0},
	]
	var res_clear: Dictionary = wl.project_caustics(surf, sun_clear, recvs)
	var arr_clear: Array = res_clear["results"] as Array
	var i_near: float = float((arr_clear[0] as Dictionary)["intensity"])
	var i_mid: float = float((arr_clear[1] as Dictionary)["intensity"])
	var i_far: float = float((arr_clear[2] as Dictionary)["intensity"])
	_expect(i_near > 0.0, "Near quay (< 34m) emits sunlit caustics", "got=%.4f" % i_near)
	_expect(i_mid > 0.0 and i_mid < i_near, "Mid channel (50m) smoothly fades caustics", "near=%.4f mid=%.4f" % [i_near, i_mid])
	_expect(i_far == 0.0, "Far bay (66m > 64m) emits strictly 0.0 caustics", "got=%.4f" % i_far)

	var res_ov: Dictionary = wl.project_caustics(surf, sun_ov, [recvs[0]])
	var i_ov: float = float(((res_ov["results"] as Array)[0] as Dictionary)["intensity"])
	_expect(i_ov > 0.0 and i_ov < i_near * 0.5, "Overcast smoothly damps shallow caustics without flat blackout", "clear=%.4f ov=%.4f" % [i_near, i_ov])

	# 3. Verify harmonized optical water column across harbor_sea, temperate_river, and basin
	for prof_sn: StringName in [&"harbor_sea", &"temperate_river", &"basin"]:
		var shallow: Dictionary = WaterLighting.evaluate_unified_water_column_optics(0.22, 0.25, 16.0, 0.65, 0.75, 1.0, 0.0, prof_sn)
		var deep: Dictionary = WaterLighting.evaluate_unified_water_column_optics(4.5, 24.0, 16.0, 0.65, 0.75, 1.0, 0.0, prof_sn)
		var grazing_clear: Dictionary = WaterLighting.evaluate_unified_water_column_optics(3.0, 12.0, 24.0, 0.05, 0.75, 1.0, 0.0, prof_sn)
		var grazing_ov: Dictionary = WaterLighting.evaluate_unified_water_column_optics(3.0, 12.0, 24.0, 0.05, 0.55, 0.85, 0.80, prof_sn)
		var grazing_night: Dictionary = WaterLighting.evaluate_unified_water_column_optics(3.0, 12.0, 24.0, 0.05, 0.0, 0.0, 0.0, prof_sn)

		var d_span: float = float(deep["depth_blend_01"]) - float(shallow["depth_blend_01"])
		_expect(d_span >= 0.45, "%s non-flat Beer-Lambert depth contrast >= 0.45" % String(prof_sn), "span=%.3f" % d_span)
		_expect(float(shallow["shallow_clarity_01"]) > 0.65, "%s preserves crisp shallow clarity at 0.22m" % String(prof_sn), "got=%.3f" % float(shallow["shallow_clarity_01"]))
		_expect(float(deep["shallow_clarity_01"]) < 0.05, "%s absorbs shallow clarity at 4.5m depth" % String(prof_sn), "got=%.3f" % float(deep["shallow_clarity_01"]))
		_expect(float(shallow["caustic_gain_01"]) > 0.20, "%s projects sunlit shallow caustics at 16m" % String(prof_sn), "got=%.3f" % float(shallow["caustic_gain_01"]))
		_expect(float(shallow["shore_contact_foam_01"]) > 0.65 and float(deep["shore_contact_foam_01"]) == 0.0, "%s shore contact foam active near shore & 0 offshore" % String(prof_sn))
		_expect(float(grazing_clear["fresnel_01"]) <= 0.801 and float(grazing_clear["fresnel_01"]) >= 0.55, "%s clear grazing Fresnel in [0.55, 0.80]" % String(prof_sn), "got=%.3f" % float(grazing_clear["fresnel_01"]))
		_expect(float(grazing_ov["fresnel_01"]) <= 0.68, "%s overcast grazing Fresnel prevents flat grey washout" % String(prof_sn), "got=%.3f" % float(grazing_ov["fresnel_01"]))
		_expect(float(grazing_night["fresnel_01"]) <= 0.221, "%s night grazing Fresnel <= 0.22" % String(prof_sn), "got=%.3f" % float(grazing_night["fresnel_01"]))
		_expect(float(shallow["subsurface_scatter_01"]) > 0.20 and float(grazing_night["subsurface_scatter_01"]) == 0.0, "%s subsurface wave scatter active by day & strictly 0 at night" % String(prof_sn))

	_summary["caustic_fade_samples"] = {"12m": f_near, "49m": snappedf(f_mid, 0.001), "64m": f_cut}
