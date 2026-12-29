extends SceneTree

## WP-PERF-1 Headless Verification Suite (`headless_perf_shader_lod.gd`).
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_perf_shader_lod.gd
##
## Verifies:
## 1. All 6 shaders compile cleanly with 0 errors:
##    - seed_terrain_triplanar_pbr.gdshader
##    - capital_cobble_relief.gdshader
##    - seed_water_surface.gdshader
##    - river_surface.gdshader
##    - seed_water_surface_fast.gdshader
##    - seed_clouds.gdshader
## 2. Terrain & cobble shaders gate near-field micro-detail ALU behind 42..65m
##    distance LOD, defer 3-freq procedural fields out of the V2 surface-array path,
##    and preserve 100% of WP-A1 riser craft & retaining masonry uniforms.
## 3. `seed_water_surface_fast.gdshader` declares ZERO `hint_screen_texture` and ZERO
##    `hint_depth_texture`, ZERO `inverse(MODEL_MATRIX)`, `#include`s
##    `seed_water_waves.gdshaderinc`, and preserves full Beer-Lambert UV2 + Fresnel + foam.
## 4. `seed_water_surface.gdshader` and `river_surface.gdshader` remain intact for High/Ultra
##    with ZERO `inverse(MODEL_MATRIX)`.
## 5. `seed_clouds.gdshader` trims fallback raymarch steps (High 16->10, Ultra 24->14) with
##    smooth step jitter while keeping `cloud_steps` uniform contract intact.
## 6. `SeedSceneSnapshotExporter` classifies `seed_water_surface_fast.gdshader` as canonical
##    water (both static API & full `export_world_dump` sidecar honesty).
## 7. `SeedWaterDomainRenderer` routes Low/Medium tiers & `fast_sheet: true` to
##    `seed_water_surface_fast.gdshader` and High/Ultra to full refraction shaders.
## 8. Strict `orphan_delta == 0` and `root_delta == 0`.

const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const WaterDomainRenderer = preload("res://scripts/seed_water_domain_renderer.gd")

const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const WATER_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const RIVER_SHADER_PATH: String = "res://shaders/river_surface.gdshader"
const WATER_FAST_SHADER_PATH: String = "res://shaders/seed_water_surface_fast.gdshader"
const CLOUDS_SHADER_PATH: String = "res://shaders/seed_clouds.gdshader"

var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _initialize() -> void:
	call_deferred("_run")


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] headless_perf_shader_lod: ", msg)


func _strip_shader_comments(code: String) -> String:
	var out_lines := PackedStringArray()
	for raw_line: String in code.split("\n"):
		var slash_idx: int = raw_line.find("//")
		var clean_line: String = raw_line.substr(0, slash_idx) if slash_idx >= 0 else raw_line
		out_lines.append(clean_line)
	return "\n".join(out_lines)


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


func _run() -> void:
	_expect(
		DisplayServer.get_name().to_lower() == "headless",
		"Executed strictly under Godot --headless (got '%s')" % DisplayServer.get_name()
	)

	root.size = Vector2i(1280, 720)
	await process_frame

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_before: int = root.get_child_count()

	var tmp_dir: String = ProjectSettings.globalize_path("user://test_tmp/wp_perf_1_shader_lod_%d" % OS.get_process_id())
	_rm_dir_recursive(tmp_dir)
	DirAccess.make_dir_recursive_absolute(tmp_dir)

	_test_1_all_six_shaders_compile()
	_test_2_terrain_and_cobble_distance_lod_guards()
	_test_3_fast_and_full_water_shader_contracts()
	_test_4_clouds_fallback_step_trim()
	await _test_5_exporter_classifies_fast_water(tmp_dir)
	_test_6_water_domain_renderer_tier_and_fast_sheet_routing()

	_rm_dir_recursive(tmp_dir)
	WaterDomainRenderer.drain_pending()
	SeedLightingFrame.reset_diagnostics()
	await process_frame
	await process_frame

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	var root_delta: int = root.get_child_count() - root_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full suite (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after full suite (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_perf_shader_lod checks=%d orphan_delta=%d root_delta=%d" % [_checks_passed, orphan_delta, root_delta])
		quit(0)
	else:
		printerr("FAIL headless_perf_shader_lod passed=%d failed=%d orphan_delta=%d" % [_checks_passed, _failures.size(), orphan_delta])
		quit(1)


func _test_1_all_six_shaders_compile() -> void:
	var paths: Array[String] = [
		TERRAIN_SHADER_PATH,
		COBBLE_SHADER_PATH,
		WATER_SHADER_PATH,
		RIVER_SHADER_PATH,
		WATER_FAST_SHADER_PATH,
		CLOUDS_SHADER_PATH,
	]
	for spath: String in paths:
		_expect(ResourceLoader.exists(spath), "Shader exists: %s" % spath)
		var sh: Shader = ResourceLoader.load(spath) as Shader
		_expect(
			sh != null and sh.get_rid().is_valid() and not sh.code.is_empty(),
			"Shader compiled cleanly with valid RID: %s" % spath
		)
		if sh != null:
			var ulist: Array = sh.get_shader_uniform_list(true)
			_expect(ulist.size() > 0, "Shader exposes compiled uniform table (%d uniforms): %s" % [ulist.size(), spath])


func _test_2_terrain_and_cobble_distance_lod_guards() -> void:
	var t_sh: Shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	var c_sh: Shader = ResourceLoader.load(COBBLE_SHADER_PATH) as Shader
	if t_sh == null or c_sh == null:
		return

	var t_clean: String = _strip_shader_comments(t_sh.code)
	var c_clean: String = _strip_shader_comments(c_sh.code)

	_expect(t_clean.contains("smoothstep(42.0, 65.0, cam_dist)"), "seed_terrain_triplanar_pbr gates micro-detail over 42..65m")
	_expect(c_clean.contains("smoothstep(42.0, 65.0, cam_dist)"), "capital_cobble_relief gates micro-detail over 42..65m")
	_expect(t_clean.contains("cam_dist < 40.0") and t_clean.contains("cam_dist < 60.0"), "seed_terrain_triplanar_pbr preserves near normal (<40m) & cobble (<60m) gates")
	_expect(c_clean.contains("cam_dist < 36.0"), "capital_cobble_relief preserves near finite-difference normal (<36m) gate")

	# Verify 3-freq procedural noise is deferred AFTER the V2 surface-array fast path in both shaders
	var t_sa_idx: int = t_clean.find("seed_sa_evaluate_v2(")
	var t_3f_idx: int = t_clean.find("seed_gnd_eval_3freq_field(")
	_expect(t_sa_idx >= 0 and t_3f_idx > t_sa_idx, "seed_terrain_triplanar_pbr skips seed_gnd_eval_3freq_field on active V2 surface-array path")

	var c_sa_idx: int = c_clean.find("seed_sa_evaluate_v2(")
	var c_3f_idx: int = c_clean.find("seed_gnd_eval_3freq_field(")
	_expect(c_sa_idx >= 0 and c_3f_idx > c_sa_idx, "capital_cobble_relief skips seed_gnd_eval_3freq_field on active V2 surface-array path")

	# Verify WP-A1 micro-voxel riser & retaining masonry uniforms remain 100% preserved
	var t_u: Dictionary = _get_uniform_names(t_sh)
	var c_u: Dictionary = _get_uniform_names(c_sh)
	for req_u: String in [
		"ground_riser_normal_y_threshold",
		"ground_riser_root_loam_kit",
		"ground_riser_strata_kit",
		"ground_retaining_masonry_pri_kit",
		"ground_retaining_masonry_sec_kit",
		"ground_retaining_masonry_trigger_kit",
	]:
		_expect(t_u.has(req_u), "terrain shader preserves WP-A1 uniform %s" % req_u)
		_expect(c_u.has(req_u), "cobble shader preserves WP-A1 uniform %s" % req_u)


func _test_3_fast_and_full_water_shader_contracts() -> void:
	var fast_sh: Shader = ResourceLoader.load(WATER_FAST_SHADER_PATH) as Shader
	var full_sh: Shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	var riv_sh: Shader = ResourceLoader.load(RIVER_SHADER_PATH) as Shader
	if fast_sh == null or full_sh == null or riv_sh == null:
		return

	var fast_raw: String = fast_sh.code
	var fast_clean: String = _strip_shader_comments(fast_raw)

	# Hard Forward+ screen-copy elimination invariants on seed_water_surface_fast.gdshader
	_expect(not fast_raw.contains("hint_screen_texture"), "seed_water_surface_fast.gdshader has ZERO hint_screen_texture")
	_expect(not fast_raw.contains("hint_depth_texture"), "seed_water_surface_fast.gdshader has ZERO hint_depth_texture")
	_expect(not fast_clean.contains("inverse(MODEL_MATRIX)"), "seed_water_surface_fast.gdshader has ZERO inverse(MODEL_MATRIX)")
	_expect(fast_raw.contains('#include "res://shaders/seed_water_waves.gdshaderinc"'), "seed_water_surface_fast.gdshader includes seed_water_waves.gdshaderinc")
	_expect(fast_clean.contains("seed_eval_water_waves_gpu("), "seed_water_surface_fast.gdshader evaluates Nyquist pixel-footprint waves")
	_expect(fast_clean.contains("UV2.x") and fast_clean.contains("UV2.y"), "seed_water_surface_fast.gdshader consumes vertex UV2 bed depth & shore distance")
	_expect(fast_clean.contains("exp(-absorption_coeff * optical_depth)"), "seed_water_surface_fast.gdshader computes Beer-Lambert depth absorption")
	_expect(fast_clean.contains("fast_eval_sky_and_city_reflection("), "seed_water_surface_fast.gdshader evaluates Fresnel sky/city reflection")

	var fast_u: Dictionary = _get_uniform_names(fast_sh)
	for req_u: String in [
		"use_vertex_shoreline_data",
		"use_bathymetry_domain",
		"bathymetry_depth_tex",
		"shoreline_foam_tex",
		"base_roughness_alpha0",
		"nyquist_wave_strength",
		"daylight_factor",
		"sun_glint_cap",
		"reflection_tier",
		"optics_tier",
		"has_planar_reflection_tex",
		"max_absorption_depth_m",
		"aerial_fog_enabled",
	]:
		_expect(fast_u.has(req_u), "seed_water_surface_fast.gdshader exposes uniform '%s'" % req_u)

	# High/Ultra full shaders remain intact with zero inverse(MODEL_MATRIX)
	var full_clean: String = _strip_shader_comments(full_sh.code)
	var riv_clean: String = _strip_shader_comments(riv_sh.code)
	_expect(not full_clean.contains("inverse(MODEL_MATRIX)"), "seed_water_surface.gdshader has ZERO inverse(MODEL_MATRIX)")
	_expect(not riv_clean.contains("inverse(MODEL_MATRIX)"), "river_surface.gdshader has ZERO inverse(MODEL_MATRIX)")
	_expect(full_clean.contains("hint_screen_texture") and full_clean.contains("hint_depth_texture"), "seed_water_surface.gdshader preserves High/Ultra screen & depth refraction")
	_expect(riv_clean.contains("hint_screen_texture") and riv_clean.contains("hint_depth_texture"), "river_surface.gdshader preserves High/Ultra screen & depth refraction")


func _test_4_clouds_fallback_step_trim() -> void:
	var cloud_sh: Shader = ResourceLoader.load(CLOUDS_SHADER_PATH) as Shader
	if cloud_sh == null:
		return
	var c_clean: String = _strip_shader_comments(cloud_sh.code)
	var c_u: Dictionary = _get_uniform_names(cloud_sh)
	_expect(c_u.has("cloud_steps"), "seed_clouds.gdshader preserves cloud_steps uniform")
	_expect(c_clean.contains("resolve_effective_cloud_steps("), "seed_clouds.gdshader trims fallback cloud march steps via resolve_effective_cloud_steps()")
	_expect(c_clean.contains("for (int s = 0; s < 14; s++)"), "seed_clouds.gdshader caps fallback march loop at 14 steps (High=10, Ultra=14)")
	_expect(c_clean.contains("step_jitter") and c_clean.contains("jitter_offset"), "seed_clouds.gdshader applies smooth screen-space step jitter")


func _test_5_exporter_classifies_fast_water(tmp_dir: String) -> void:
	_expect(
		Exporter.is_canonical_water_shader_path(WATER_FAST_SHADER_PATH),
		"SeedSceneSnapshotExporter classifies seed_water_surface_fast.gdshader as canonical water"
	)

	var fast_mat: ShaderMaterial = WaterDomainRenderer.water_material(&"sea", "Low", false)
	_expect(
		Exporter.is_canonical_water_material(fast_mat),
		"SeedSceneSnapshotExporter.is_canonical_water_material accepts fast water ShaderMaterial"
	)

	var stage := Node3D.new()
	stage.name = "PerfFastWaterStage"
	root.add_child(stage)

	var cam := Camera3D.new()
	cam.name = "FastWaterCam"
	cam.fov = 60.0
	cam.far = 500.0
	stage.add_child(cam)
	cam.global_position = Vector3(0.0, 12.0, 20.0)
	cam.look_at(Vector3(0.0, 0.0, -6.0), Vector3.UP)
	cam.current = true

	var mi := MeshInstance3D.new()
	mi.name = "HorizonOpenSheet"
	mi.mesh = _make_uv2_quad(8.0)
	mi.material_override = fast_mat
	mi.position = Vector3(0.0, 0.0, -6.0)
	stage.add_child(mi)

	await process_frame

	var snap_dir: String = tmp_dir.path_join("fast_water_export")
	var exp_res: Dictionary = Exporter.export_world_dump(stage, {
		"camera_id": "perf_fast_water_cam",
		"quality_tier": "Low",
		"world_seed": 20261221,
		"out_dir": snap_dir,
		"viewport_size": Vector2(1280, 720),
		"cam_pos": cam.global_position,
		"look_at_pos": Vector3(0.0, 0.0, -6.0),
		"stream_focus_pos": cam.global_position,
		"fov_deg": 60.0,
		"far_m": 500.0,
		"skip_hud": true,
		"enable_frustum_culling": true,
	})
	_expect(bool(exp_res.get("ok", false)), "Exporter.export_world_dump succeeded on fast water fixture")

	var dump_path: String = snap_dir.path_join("world_dump.json")
	_expect(FileAccess.file_exists(dump_path), "world_dump.json exists for fast water export")
	if FileAccess.file_exists(dump_path):
		var dump: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(dump_path)) as Dictionary
		var rec: Dictionary = {}
		for am_v: Variant in (dump.get("array_meshes", []) as Array):
			var am: Dictionary = am_v as Dictionary
			if str(am.get("name", "")) == "HorizonOpenSheet":
				rec = am
				break
		_expect(not rec.is_empty(), "HorizonOpenSheet exported in array_meshes")
		_expect(bool(rec.get("is_water_surface", false)), "HorizonOpenSheet classified as is_water_surface=true")
		_expect(str(rec.get("category", "")) == "water", "HorizonOpenSheet category == 'water'")
		_expect(str(rec.get("tag", "")) == "water", "HorizonOpenSheet tag == 'water'")
		_expect(str(rec.get("shader_path", "")) == WATER_FAST_SHADER_PATH, "HorizonOpenSheet shader_path == seed_water_surface_fast.gdshader")
		_expect(str(rec.get("uniform_hash", "")).length() == 64, "HorizonOpenSheet emits 64-hex SHA-256 uniform_hash")
		var surfs: Array = rec.get("surfaces", []) as Array
		_expect(
			surfs.size() == 1 and str(((surfs[0] as Dictionary).get("mat", {}) as Dictionary).get("shaderKind", "")) == "water",
			"HorizonOpenSheet mat.shaderKind == 'water'"
		)

	root.remove_child(stage)
	stage.free()
	fast_mat.shader = null
	await process_frame


func _test_6_water_domain_renderer_tier_and_fast_sheet_routing() -> void:
	_expect(WaterDomainRenderer.uses_fast_water_shader_for_tier("Low"), "Low tier uses fast water shader")
	_expect(WaterDomainRenderer.uses_fast_water_shader_for_tier("Medium"), "Medium tier uses fast water shader")
	_expect(not WaterDomainRenderer.uses_fast_water_shader_for_tier("High"), "High tier uses full refraction water shader")
	_expect(not WaterDomainRenderer.uses_fast_water_shader_for_tier("Ultra"), "Ultra tier uses full refraction water shader")

	# 1. Static material factory routing across Low/Medium/High/Ultra + fast_sheet
	for tier_name: String in ["Low", "Medium", "High", "Ultra"]:
		var want_fast: bool = tier_name in ["Low", "Medium"]
		var hm: ShaderMaterial = WaterDomainRenderer.water_material(&"harbor", tier_name)
		var rm: ShaderMaterial = WaterDomainRenderer.water_material(&"river", tier_name)
		var exp_h: String = WATER_FAST_SHADER_PATH if want_fast else WATER_SHADER_PATH
		var exp_r: String = WATER_FAST_SHADER_PATH if want_fast else RIVER_SHADER_PATH
		_expect(hm.shader != null and hm.shader.resource_path == exp_h, "water_material(&'harbor', '%s') binds %s" % [tier_name, exp_h])
		_expect(rm.shader != null and rm.shader.resource_path == exp_r, "water_material(&'river', '%s') binds %s" % [tier_name, exp_r])
		hm.shader = null
		rm.shader = null

	var fast_sea: ShaderMaterial = WaterDomainRenderer.water_material(&"sea", "Ultra", true)
	_expect(
		fast_sea.shader != null and fast_sea.shader.resource_path == WATER_FAST_SHADER_PATH,
		"water_material(&'sea', 'Ultra', fast_sheet=true) binds seed_water_surface_fast.gdshader"
	)
	fast_sea.shader = null

	# 2. Instance renderer set_quality_tier() switches registered water & river shaders cleanly
	var renderer := WaterDomainRenderer.new()
	var w_mat: ShaderMaterial = WaterDomainRenderer.water_material(&"harbor", "High")
	var r_mat: ShaderMaterial = WaterDomainRenderer.water_material(&"river", "High")
	var locked_fast_mat: ShaderMaterial = WaterDomainRenderer.water_material(&"sea", "High", true)
	renderer.register_water_material(w_mat)
	renderer.register_water_material(locked_fast_mat)
	renderer.register_river_material(r_mat)

	for tier_name: String in ["Low", "Medium", "High", "Ultra"]:
		var cfg: Dictionary = renderer.set_quality_tier(tier_name)
		var want_fast: bool = tier_name in ["Low", "Medium"]
		var exp_w: String = WATER_FAST_SHADER_PATH if want_fast else WATER_SHADER_PATH
		var exp_r: String = WATER_FAST_SHADER_PATH if want_fast else RIVER_SHADER_PATH
		_expect(bool(cfg.get("uses_fast_water_shader", not want_fast)) == want_fast, "Tier config %s uses_fast_water_shader == %s" % [tier_name, str(want_fast)])
		_expect(w_mat.shader != null and w_mat.shader.resource_path == exp_w, "set_quality_tier('%s') routes harbor material to %s" % [tier_name, exp_w])
		_expect(r_mat.shader != null and r_mat.shader.resource_path == exp_r, "set_quality_tier('%s') routes river material to %s" % [tier_name, exp_r])
		_expect(
			locked_fast_mat.shader != null and locked_fast_mat.shader.resource_path == WATER_FAST_SHADER_PATH,
			"set_quality_tier('%s') keeps fast_sheet horizon material on fast shader" % tier_name
		)
		_expect(int(w_mat.get_shader_parameter("reflection_tier")) == int(cfg["tier_id"]), "Tier %s preserves reflection_tier uniform" % tier_name)
		_expect(int(r_mat.get_shader_parameter("optics_tier")) == int(cfg["optics_tier_id"]), "Tier %s preserves optics_tier uniform" % tier_name)

	# sync_lighting_frame() tier transitions also swap registered water shaders cleanly
	var lf_med: Dictionary = renderer.sync_lighting_frame({"quality_tier": "Medium", "preset_id": "sundown_golden"})
	_expect(bool(lf_med.get("ok", false)) and str(lf_med.get("quality_tier", "")) == "Medium", "sync_lighting_frame switches to Medium")
	_expect(w_mat.shader != null and w_mat.shader.resource_path == WATER_FAST_SHADER_PATH, "sync_lighting_frame('Medium') switches harbor material to fast shader")
	_expect(r_mat.shader != null and r_mat.shader.resource_path == WATER_FAST_SHADER_PATH, "sync_lighting_frame('Medium') switches river material to fast shader")
	var lf_hi: Dictionary = renderer.sync_lighting_frame({"quality_tier": "High", "preset_id": "sundown_golden"})
	_expect(bool(lf_hi.get("ok", false)) and str(lf_hi.get("quality_tier", "")) == "High", "sync_lighting_frame switches back to High")
	_expect(w_mat.shader != null and w_mat.shader.resource_path == WATER_SHADER_PATH, "sync_lighting_frame('High') restores harbor material to full shader")
	_expect(r_mat.shader != null and r_mat.shader.resource_path == RIVER_SHADER_PATH, "sync_lighting_frame('High') restores river material to full river shader")

	renderer.shutdown()
	w_mat.shader = null
	r_mat.shader = null
	locked_fast_mat.shader = null

	# 3. mount_body() supports both `quality_tier` and `fast_sheet: true` cleanly
	var host := Node3D.new()
	host.name = "FastWaterMountHost"
	root.add_child(host)

	var poly := PackedVector2Array([
		Vector2(-32.0, -32.0),
		Vector2(32.0, -32.0),
		Vector2(32.0, 32.0),
		Vector2(-32.0, 32.0),
	])
	var low_body: Node3D = WaterDomainRenderer.mount_body(host, {
		"id": "LowTierBay",
		"kind": &"harbor",
		"quality_tier": "Low",
		"polygon": poly,
		"surface_y": 0.0,
		"synchronous": true,
	})
	var horizon_fast_body: Node3D = WaterDomainRenderer.mount_body(host, {
		"id": "HorizonFastSea",
		"kind": &"sea",
		"quality_tier": "Ultra",
		"fast_sheet": true,
		"polygon": poly,
		"surface_y": 0.0,
		"synchronous": true,
	})
	var high_body: Node3D = WaterDomainRenderer.mount_body(host, {
		"id": "HighTierBay",
		"kind": &"harbor",
		"quality_tier": "High",
		"polygon": poly,
		"surface_y": 0.0,
		"synchronous": true,
	})
	WaterDomainRenderer.drain_pending()

	var low_mat: ShaderMaterial = low_body.get_meta("water_material", null) as ShaderMaterial
	var hor_mat: ShaderMaterial = horizon_fast_body.get_meta("water_material", null) as ShaderMaterial
	var hi_mat: ShaderMaterial = high_body.get_meta("water_material", null) as ShaderMaterial
	_expect(low_mat != null and low_mat.shader.resource_path == WATER_FAST_SHADER_PATH, "mount_body(quality_tier='Low') binds fast water shader")
	_expect(hor_mat != null and hor_mat.shader.resource_path == WATER_FAST_SHADER_PATH, "mount_body(fast_sheet=true) binds fast water shader even on Ultra")
	_expect(hi_mat != null and hi_mat.shader.resource_path == WATER_SHADER_PATH, "mount_body(quality_tier='High') binds full water shader")

	root.remove_child(host)
	host.free()


static func _make_uv2_quad(size_m: float) -> ArrayMesh:
	var h: float = size_m * 0.5
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array([
		Vector3(-h, 0.0, -h),
		Vector3(h, 0.0, -h),
		Vector3(h, 0.0, h),
		Vector3(-h, 0.0, h),
	])
	arrays[Mesh.ARRAY_NORMAL] = PackedVector3Array([Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP])
	arrays[Mesh.ARRAY_TEX_UV] = PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)])
	arrays[Mesh.ARRAY_TEX_UV2] = PackedVector2Array([
		Vector2(1.5, 0.8), Vector2(3.2, 4.0), Vector2(4.0, 6.0), Vector2(1.8, 1.2),
	])
	arrays[Mesh.ARRAY_COLOR] = PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE])
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2, 0, 2, 3])
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return am


static func _rm_dir_recursive(dir_path: String) -> void:
	if not DirAccess.dir_exists_absolute(dir_path):
		return
	var da := DirAccess.open(dir_path)
	if da == null:
		return
	da.list_dir_begin()
	var fname: String = da.get_next()
	while not fname.is_empty():
		if fname != "." and fname != "..":
			var full: String = dir_path.path_join(fname)
			if da.current_is_dir():
				_rm_dir_recursive(full)
			else:
				DirAccess.remove_absolute(full)
		fname = da.get_next()
	da.list_dir_end()
	DirAccess.remove_absolute(dir_path)
