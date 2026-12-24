extends SceneTree
## Headless M1-08 Unified Micro-Voxel Material Response Verification
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_m1_voxel_response.gd
##
## Validates:
## 1. Strict headless execution and character hygiene across all M1-08 files.
## 2. `seed_voxel_response.gdshaderinc` defines `struct SeedSurfaceResponse` and
##    `SeedSurfaceResponse seed_surface_response(...)`, prefixes all uniforms/helpers
##    with `seed_vr_*`, and compiles cleanly standalone and alongside
##    `seed_regional_material.gdshaderinc`, `seed_ground_material_v07.gdshaderinc`,
##    and `seed_horizon_aerial.gdshaderinc` with zero symbol/uniform collisions.
## 3. `voxel_atlas.gdshader` (plus hydrator cutout/translucent variants) compiles
##    with zero errors, preserves all legacy/eye/emissive/state/quality uniforms,
##    integrates `seed_surface_response(...)`, preserves single-pass AO
##    (`AO_LIGHT_AFFECT <= 0.24`, zero AO baked into ALBEDO), and accepts parameter
##    round-trips across all 6 lighting/wetness conditions.
## 4. All 4 core shaders sharing `seed_regional_material.gdshaderinc` compile cleanly.

const VOXEL_RESPONSE_INC_PATH: String = "res://shaders/seed_voxel_response.gdshaderinc"
const REGIONAL_INC_PATH: String = "res://shaders/seed_regional_material.gdshaderinc"
const GROUND_INC_PATH: String = "res://shaders/seed_ground_material_v07.gdshaderinc"
const HORIZON_INC_PATH: String = "res://shaders/seed_horizon_aerial.gdshaderinc"

const VOXEL_SHADER_PATH: String = "res://shaders/voxel_atlas.gdshader"
const SURFACE_SHADER_PATH: String = "res://shaders/seed_surface.gdshader"
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const SELF_TEST_PATH: String = "res://tests/headless_m1_voxel_response.gd"

const REQUIRED_VR_UNIFORMS: Array[String] = [
	"seed_vr_enabled",
	"seed_vr_voxel_size_m",
	"seed_vr_albedo_jitter",
	"seed_vr_chroma_jitter",
	"seed_vr_roughness_jitter",
	"seed_vr_bevel_strength",
	"seed_vr_bevel_width",
	"seed_vr_bevel_fade_start_m",
	"seed_vr_bevel_fade_end_m",
	"seed_vr_edge_highlight",
	"seed_vr_wall_base_height_m",
	"seed_vr_wall_grime_strength",
	"seed_vr_rain_streak_strength",
	"seed_vr_waterline_y_m",
	"seed_vr_ao_crevice_strength",
	"seed_vr_exposure_ref",
]

const REQUIRED_VOXEL_ATLAS_UNIFORMS: Array[String] = [
	"albedo_ao_tex",
	"mat_rg8_ba_tex",
	"ao4_tex",
	"coverage_emissive_tex",
	"mat_id_tex",
	"use_mat_rg8_ba_tex",
	"use_ao4_tex",
	"use_coverage_emissive_tex",
	"use_mat_id_tex",
	"use_vertex_ao4",
	"is_translucent",
	"enable_eye_cornea",
	"alpha_scissor_threshold",
	"ao_strength",
	"emissive_strength",
	"wetness_factor",
	"snow_cover_01",
	"char_01",
	"heat_glow_01",
	"exposure_factor",
	"quality_tier",
	"default_roughness",
	"default_metallic",
	"albedo_tint",
	"eye_blink_closed",
	"eye_pupil_dilation",
	"eye_tint_color",
	"eye_eyelid_color",
	"eye_night_glow",
	"eye_catchlight_gain",
	"eye_shutter_steps",
	"eye_shutter_step",
	"eye_recess_depth_vox",
	"eye_mood_tint",
	"eye_lod_mode",
	"eye_lod_switch_dist_m",
	"eye_auto_distance_lod",
	"eye_pupil_shape",
	"eye_nocturnal_rim_color",
	"eye_nocturnal_rim_gain",
	"eye_lash_color",
	"aerial_fog_enabled",
	"aerial_beta0",
	"aerial_scale_height_m",
	"aerial_near_start_m",
	"aerial_sun_dir",
	"aerial_air_color",
	"aerial_sun_inscatter_color",
	"night_sky_color",
	"daylight_factor",
	"regional_style_preset",
	"regional_harmony_strength",
	"regional_macro_breakup_strength",
]

var _passed: int = 0
var _failed: int = 0
var _stage: Node3D = null
var _baseline_orphans: int = 0


func _check(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
		print("PASS: %s" % msg)
	else:
		_failed += 1
		printerr("FAIL: %s" % msg)


func _strip_shader_comments(src: String) -> String:
	var out_lines: PackedStringArray = PackedStringArray()
	for line: String in src.split("\n"):
		var idx: int = line.find("//")
		if idx >= 0:
			out_lines.append(line.substr(0, idx))
		else:
			out_lines.append(line)
	return "\n".join(out_lines)


func _has_disallowed_hygiene_chars(text: String) -> bool:
	if text.contains(" \u00b7 "):
		return true
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF):
			return true
	return false


func _collect_uniform_names(sh: Shader) -> Dictionary:
	var names: Dictionary = {}
	if sh == null:
		return names
	for u_raw: Variant in sh.get_shader_uniform_list():
		if u_raw is Dictionary:
			var uname: String = str((u_raw as Dictionary).get("name", ""))
			if not uname.is_empty():
				names[uname] = true
	return names


func _make_1x1_tex(col: Color) -> ImageTexture:
	var img: Image = Image.create(1, 1, false, Image.FORMAT_RGBA8)
	img.set_pixel(0, 0, col)
	return ImageTexture.create_from_image(img)


func _test_include_contract_and_collisions() -> void:
	for p: String in [VOXEL_RESPONSE_INC_PATH, VOXEL_SHADER_PATH, REGIONAL_INC_PATH, SELF_TEST_PATH]:
		_check(FileAccess.file_exists(p), "M1-08 file exists: %s" % p)
		if FileAccess.file_exists(p):
			var raw: String = FileAccess.get_file_as_string(p)
			_check(not _has_disallowed_hygiene_chars(raw), "Character hygiene clean (no spaced middot / emoji): %s" % p)

	var vr_raw: String = FileAccess.get_file_as_string(VOXEL_RESPONSE_INC_PATH)
	var vr_clean: String = _strip_shader_comments(vr_raw)

	_check(vr_clean.contains("struct SeedSurfaceResponse"), "seed_voxel_response.gdshaderinc defines struct SeedSurfaceResponse")
	for field_decl: String in [
		"vec3 albedo_mul;",
		"float roughness;",
		"float specular;",
		"float metallic;",
		"vec3 normal_bevel;",
		"float ao_mul;",
		"float wet_darken;",
		"float wet_roughness;",
	]:
		_check(vr_clean.contains(field_decl), "SeedSurfaceResponse exposes field '%s'" % field_decl)

	_check(
		vr_clean.contains("SeedSurfaceResponse seed_surface_response("),
		"seed_voxel_response.gdshaderinc exposes SeedSurfaceResponse seed_surface_response(...)"
	)
	_check(vr_clean.contains("floor(inset_cell)"), "per-voxel jitter is keyed by quantized voxel cell floor()")
	_check(vr_clean.contains("fwidth(local_cell)"), "micro-voxel bevel and jitter use fwidth(local_cell) Nyquist filtering")

	# Verify EVERY uniform in seed_voxel_response.gdshaderinc uses strict `seed_vr_*` prefix
	var uniform_rx := RegEx.create_from_string("\\buniform\\s+[A-Za-z0-9_]+\\s+([A-Za-z0-9_]+)")
	var bad_uniforms: Array[String] = []
	var found_uniforms: Array[String] = []
	for m: RegExMatch in uniform_rx.search_all(vr_clean):
		var uname: String = m.get_string(1)
		found_uniforms.append(uname)
		if not uname.begins_with("seed_vr_"):
			bad_uniforms.append(uname)
	_check(
		found_uniforms.size() >= REQUIRED_VR_UNIFORMS.size() and bad_uniforms.is_empty(),
		"All %d uniforms in seed_voxel_response.gdshaderinc use strict seed_vr_* prefix (bad=%s)"
		% [found_uniforms.size(), str(bad_uniforms)]
	)

	# Verify EVERY function in seed_voxel_response.gdshaderinc is either `seed_surface_response` or `seed_vr_*`
	var fn_rx := RegEx.create_from_string("(?m)^(?:void|float|vec2|vec3|vec4|int|bool|SeedSurfaceResponse)\\s+([A-Za-z0-9_]+)\\s*\\(")
	var bad_fns: Array[String] = []
	var found_fns: Array[String] = []
	for m: RegExMatch in fn_rx.search_all(vr_clean):
		var fname: String = m.get_string(1)
		found_fns.append(fname)
		if fname != "seed_surface_response" and not fname.begins_with("seed_vr_"):
			bad_fns.append(fname)
	_check(
		found_fns.has("seed_surface_response") and bad_fns.is_empty(),
		"All %d functions in seed_voxel_response.gdshaderinc are seed_surface_response or seed_vr_* prefixed (bad=%s)"
		% [found_fns.size(), str(bad_fns)]
	)

	# 1. Standalone compilation of seed_voxel_response.gdshaderinc
	var standalone := Shader.new()
	standalone.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque;
#include "res://shaders/seed_voxel_response.gdshaderinc"
varying vec3 v_local;
varying vec3 v_world;
varying vec3 v_wnorm;
void vertex() {
	v_local = VERTEX;
	v_world = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_wnorm = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
}
void fragment() {
	SeedSurfaceResponse r = seed_surface_response(2, v_local / seed_vr_voxel_size_m, v_world, v_wnorm, 0.35, 1.0);
	ALBEDO = vec3(0.6) * r.albedo_mul * r.wet_darken;
	ROUGHNESS = r.wet_roughness;
	SPECULAR = r.specular;
	METALLIC = r.metallic;
	AO = r.ao_mul;
	AO_LIGHT_AFFECT = 0.22;
	NORMAL = normalize((VIEW_MATRIX * vec4(normalize(v_wnorm + r.normal_bevel), 0.0)).xyz);
}
"""
	var standalone_u: Dictionary = _collect_uniform_names(standalone)
	var all_vr_present: bool = true
	for req_u: String in REQUIRED_VR_UNIFORMS:
		if not standalone_u.has(req_u):
			all_vr_present = false
	_check(
		all_vr_present and standalone_u.size() >= REQUIRED_VR_UNIFORMS.size(),
		"seed_voxel_response.gdshaderinc compiles standalone cleanly (%d uniforms)" % standalone_u.size()
	)

	# 2. Combined compilation alongside ALL sibling includes (regional + ground_v07 + horizon)
	if FileAccess.file_exists(REGIONAL_INC_PATH) and FileAccess.file_exists(GROUND_INC_PATH) and FileAccess.file_exists(HORIZON_INC_PATH):
		var combo_a := Shader.new()
		combo_a.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque;
#include "res://shaders/seed_regional_material.gdshaderinc"
#include "res://shaders/seed_horizon_aerial.gdshaderinc"
#include "res://shaders/seed_ground_material_v07.gdshaderinc"
#include "res://shaders/seed_voxel_response.gdshaderinc"
void fragment() {
	SeedSurfaceResponse r = seed_surface_response(3, vec3(4.2, 1.1, 8.7), vec3(1.0, 2.0, 3.0), vec3(0.0, 0.0, 1.0), 0.5, 0.85);
	ALBEDO = seed_regional_exposure_albedo_guard(v07_ground_stone_tint * r.albedo_mul * r.wet_darken, 0.85, regional_style_preset, regional_harmony_strength);
	ROUGHNESS = r.wet_roughness;
	SPECULAR = r.specular;
	AO = seed_calibrate_single_pass_ao(1.0, r.ao_mul, 0.8).x;
	AO_LIGHT_AFFECT = seed_calibrate_single_pass_ao(1.0, r.ao_mul, 0.8).y;
	FOG = vec4(aerial_air_color, 0.0);
}
"""
		var combo_a_u: Dictionary = _collect_uniform_names(combo_a)
		_check(
			combo_a_u.has("seed_vr_enabled")
			and combo_a_u.has("regional_style_preset")
			and combo_a_u.has("v07_ground_style_preset")
			and combo_a_u.has("aerial_fog_enabled"),
			"seed_voxel_response compiles alongside regional + horizon + ground_v07 with 0 collisions (%d uniforms)" % combo_a_u.size()
		)

		# Reversed include order (seed_voxel_response FIRST) to prove zero ordering dependency
		var combo_b := Shader.new()
		combo_b.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque;
#include "res://shaders/seed_voxel_response.gdshaderinc"
#include "res://shaders/seed_ground_material_v07.gdshaderinc"
#include "res://shaders/seed_regional_material.gdshaderinc"
void fragment() {
	SeedSurfaceResponse r = seed_surface_response(6, vec3(10.0, 5.0, 2.0), vec3(5.0, 6.0, 2.0), vec3(0.0, 1.0, 0.0), 0.2, 1.2);
	ALBEDO = srgb_to_linear(vec3(0.5)) * r.albedo_mul * r.wet_darken;
	ROUGHNESS = r.wet_roughness;
}
"""
		var combo_b_u: Dictionary = _collect_uniform_names(combo_b)
		_check(
			combo_b_u.has("seed_vr_bevel_fade_end_m")
			and combo_b_u.has("v07_ground_stone_unit_m")
			and combo_b_u.has("regional_harmony_strength"),
			"seed_voxel_response compiles cleanly when included BEFORE ground_v07 and regional (%d uniforms)" % combo_b_u.size()
		)


func _test_voxel_atlas_and_regional_integration() -> void:
	var reg_clean: String = _strip_shader_comments(FileAccess.get_file_as_string(REGIONAL_INC_PATH))
	_check(reg_clean.contains("seed_regional_exposure_albedo_guard("), "seed_regional_material.gdshaderinc exposes exposure-aware value harmony guard")
	_check(reg_clean.contains("seed_calibrate_semantic_metallic("), "seed_regional_material.gdshaderinc exposes semantic metallic calibration")
	_check(reg_clean.contains("clamp(0.24 * w, 0.0, 0.24)"), "seed_calibrate_single_pass_ao strictly caps AO_LIGHT_AFFECT <= 0.24")

	var sh_voxel: Shader = ResourceLoader.load(VOXEL_SHADER_PATH) as Shader
	_check(sh_voxel != null, "voxel_atlas.gdshader loads and compiles cleanly in Godot 4.7")
	if sh_voxel == null:
		return

	var raw_code: String = sh_voxel.code
	var clean_code: String = _strip_shader_comments(raw_code)
	_check(raw_code.contains('#include "res://shaders/seed_regional_material.gdshaderinc"'), "voxel_atlas.gdshader includes seed_regional_material.gdshaderinc")
	_check(raw_code.contains('#include "res://shaders/seed_voxel_response.gdshaderinc"'), "voxel_atlas.gdshader includes seed_voxel_response.gdshaderinc")
	_check(clean_code.contains("seed_surface_response("), "voxel_atlas.gdshader invokes seed_surface_response(...)")
	_check(clean_code.contains("render_mode cull_back, depth_draw_opaque;"), "voxel_atlas.gdshader preserves pure opaque Forward+ render_mode")
	_check(not clean_code.contains("ALPHA =") and not clean_code.contains("ALPHA="), "opaque voxel_atlas.gdshader NEVER assigns ALPHA")
	_check(clean_code.contains("ALBEDO = base_albedo;") and not clean_code.contains("base_albedo * baked_ao"), "voxel_atlas.gdshader never double-bakes AO into ALBEDO")
	_check(clean_code.contains("AO = baked_ao;") and clean_code.contains("AO_LIGHT_AFFECT = ao_cal.y;"), "voxel_atlas.gdshader writes single-pass AO and AO_LIGHT_AFFECT")
	_check(clean_code.contains("enable_eye_cornea && semantic_mat_id == 30"), "voxel_atlas.gdshader preserves living eye_cornea channel")
	_check(clean_code.contains("coverage_emissive_tex") and clean_code.contains("EMISSION = base_albedo * emission_mask * emissive_strength + extra_emission;"), "voxel_atlas.gdshader preserves coverage_emissive_tex window glow")
	_check(raw_code.contains("// VOXEL_PASS_MODE_HOOK"), "voxel_atlas.gdshader preserves VOXEL_PASS_MODE_HOOK")

	var voxel_u: Dictionary = _collect_uniform_names(sh_voxel)
	for req_u: String in REQUIRED_VOXEL_ATLAS_UNIFORMS:
		_check(voxel_u.has(req_u), "voxel_atlas.gdshader exposes uniform '%s'" % req_u)
	for req_vr: String in REQUIRED_VR_UNIFORMS:
		_check(voxel_u.has(req_vr), "voxel_atlas.gdshader exposes micro-voxel uniform '%s'" % req_vr)

	# Verify cutout & translucent derived passes (matching SeedAssetHydrator VOXEL_PASS_MODE_HOOK contract)
	var cutout_code: String = raw_code.replace(
		"render_mode cull_back, depth_draw_opaque;",
		"render_mode cull_disabled, depth_draw_opaque;"
	).replace(
		"// VOXEL_PASS_MODE_HOOK",
		"ALPHA = coverage_val;\n\tALPHA_SCISSOR_THRESHOLD = alpha_scissor_threshold;"
	)
	var sh_cutout := Shader.new()
	sh_cutout.code = cutout_code
	var u_cutout: Dictionary = _collect_uniform_names(sh_cutout)
	_check(
		u_cutout.has("seed_vr_enabled") and u_cutout.has("seed_vr_bevel_strength") and u_cutout.has("regional_style_preset"),
		"voxel_atlas cutout variant compiles cleanly with seed_voxel_response (%d uniforms)" % u_cutout.size()
	)

	var trans_code: String = raw_code.replace(
		"render_mode cull_back, depth_draw_opaque;",
		"render_mode cull_disabled, depth_draw_never, blend_mix;"
	).replace(
		"// VOXEL_PASS_MODE_HOOK",
		"ALPHA = clamp(coverage_val * albedo_tint.a, 0.05, 0.96);"
	)
	var sh_translucent := Shader.new()
	sh_translucent.code = trans_code
	var u_trans: Dictionary = _collect_uniform_names(sh_translucent)
	_check(
		u_trans.has("seed_vr_enabled") and u_trans.has("seed_vr_bevel_strength") and u_trans.has("regional_style_preset"),
		"voxel_atlas translucent variant compiles cleanly with seed_voxel_response (%d uniforms)" % u_trans.size()
	)

	# Verify all 3 other core shaders sharing seed_regional_material.gdshaderinc still compile cleanly
	for pair: Array in [
		["seed_surface", SURFACE_SHADER_PATH],
		["seed_terrain_triplanar_pbr", TERRAIN_SHADER_PATH],
		["capital_cobble_relief", COBBLE_SHADER_PATH],
	]:
		var lbl: String = str(pair[0])
		var spath: String = str(pair[1])
		var sh: Shader = ResourceLoader.load(spath) as Shader
		var su: Dictionary = _collect_uniform_names(sh)
		_check(sh != null and not su.is_empty(), "Sibling shader %s compiles cleanly after regional update (%d uniforms)" % [lbl, su.size()])

	# Instantiate ShaderMaterial and validate all 6 lighting/wetness presets + dynamic states
	_stage = Node3D.new()
	_stage.name = "M1VoxelResponseStage"
	root.add_child(_stage)

	var mat := ShaderMaterial.new()
	mat.shader = sh_voxel
	mat.set_shader_parameter("albedo_ao_tex", _make_1x1_tex(Color(0.72, 0.68, 0.61, 0.92)))
	mat.set_shader_parameter("mat_rg8_ba_tex", _make_1x1_tex(Color(2.0 / 255.0, 0.0, 0.68, 0.0)))
	mat.set_shader_parameter("coverage_emissive_tex", _make_1x1_tex(Color(1.0, 0.0, 0.0, 1.0)))

	var mi := MeshInstance3D.new()
	mi.name = "VoxelAtlasProbeMesh"
	mi.mesh = BoxMesh.new()
	mi.material_override = mat
	_stage.add_child(mi)

	var conditions: Array = [
		{"name": "bright_noon_sun", "daylight": 1.0, "exposure": 1.35, "wet": 0.0, "snow": 0.0, "tier": 3},
		{"name": "overcast", "daylight": 0.72, "exposure": 0.85, "wet": 0.15, "snow": 0.0, "tier": 2},
		{"name": "rain", "daylight": 0.55, "exposure": 0.68, "wet": 0.92, "snow": 0.0, "tier": 2},
		{"name": "dusk", "daylight": 0.32, "exposure": 0.58, "wet": 0.10, "snow": 0.0, "tier": 2},
		{"name": "night", "daylight": 0.0, "exposure": 0.25, "wet": 0.0, "snow": 0.0, "tier": 2},
		{"name": "wet_night_storm", "daylight": 0.0, "exposure": 0.22, "wet": 1.0, "snow": 0.0, "tier": 1},
	]
	for cond: Dictionary in conditions:
		var cname: String = str(cond["name"])
		var d_val: float = float(cond["daylight"])
		var e_val: float = float(cond["exposure"])
		var w_val: float = float(cond["wet"])
		var s_val: float = float(cond["snow"])
		var q_val: int = int(cond["tier"])

		mat.set_shader_parameter("daylight_factor", d_val)
		mat.set_shader_parameter("exposure_factor", e_val)
		mat.set_shader_parameter("wetness_factor", w_val)
		mat.set_shader_parameter("snow_cover_01", s_val)
		mat.set_shader_parameter("quality_tier", q_val)

		var ok_rt: bool = (
			is_equal_approx(float(mat.get_shader_parameter("daylight_factor")), d_val)
			and is_equal_approx(float(mat.get_shader_parameter("exposure_factor")), e_val)
			and is_equal_approx(float(mat.get_shader_parameter("wetness_factor")), w_val)
			and is_equal_approx(float(mat.get_shader_parameter("snow_cover_01")), s_val)
			and int(mat.get_shader_parameter("quality_tier")) == q_val
		)
		_check(ok_rt, "Condition '%s' uniform round-trip valid (day=%.2f exp=%.2f wet=%.2f tier=%d)" % [cname, d_val, e_val, w_val, q_val])

	# Verify dynamic states & micro-voxel tuning uniforms round-trip
	mat.set_shader_parameter("snow_cover_01", 0.65)
	mat.set_shader_parameter("char_01", 0.40)
	mat.set_shader_parameter("heat_glow_01", 0.75)
	mat.set_shader_parameter("seed_vr_enabled", true)
	mat.set_shader_parameter("seed_vr_voxel_size_m", 0.05)
	mat.set_shader_parameter("seed_vr_albedo_jitter", 0.085)
	mat.set_shader_parameter("seed_vr_roughness_jitter", 0.07)
	mat.set_shader_parameter("seed_vr_bevel_fade_start_m", 18.0)
	mat.set_shader_parameter("seed_vr_bevel_fade_end_m", 28.0)
	mat.set_shader_parameter("seed_vr_wall_grime_strength", 0.45)
	mat.set_shader_parameter("seed_vr_rain_streak_strength", 0.55)
	_check(
		is_equal_approx(float(mat.get_shader_parameter("snow_cover_01")), 0.65)
		and is_equal_approx(float(mat.get_shader_parameter("char_01")), 0.40)
		and is_equal_approx(float(mat.get_shader_parameter("heat_glow_01")), 0.75)
		and bool(mat.get_shader_parameter("seed_vr_enabled")) == true
		and is_equal_approx(float(mat.get_shader_parameter("seed_vr_voxel_size_m")), 0.05)
		and is_equal_approx(float(mat.get_shader_parameter("seed_vr_albedo_jitter")), 0.085)
		and is_equal_approx(float(mat.get_shader_parameter("seed_vr_roughness_jitter")), 0.07)
		and is_equal_approx(float(mat.get_shader_parameter("seed_vr_bevel_fade_start_m")), 18.0)
		and is_equal_approx(float(mat.get_shader_parameter("seed_vr_bevel_fade_end_m")), 28.0)
		and is_equal_approx(float(mat.get_shader_parameter("seed_vr_wall_grime_strength")), 0.45)
		and is_equal_approx(float(mat.get_shader_parameter("seed_vr_rain_streak_strength")), 0.55),
		"Dynamic surface state and seed_vr_* parameter round-trips succeed"
	)

	# Cleanup live test stage
	if is_instance_valid(_stage):
		_stage.queue_free()
		_stage = null


func _initialize() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Running strictly headless (display=%s)" % DisplayServer.get_name()
	)
	_test_include_contract_and_collisions()
	_test_voxel_atlas_and_regional_integration()

	call_deferred("_finish_and_quit")


func _finish_and_quit() -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans <= _baseline_orphans, "Zero leaked orphan nodes (baseline=%d final=%d)" % [_baseline_orphans, final_orphans])
	print("============================================================")
	print("M1-08 HEADLESS VOXEL RESPONSE SUMMARY: %d passed, %d failed" % [_passed, _failed])
	print("============================================================")
	quit(0 if _failed == 0 else 1)
