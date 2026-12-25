extends SceneTree
## Headless V5-13: Dedicated 16-Layer Building Facade, Retaining Wall, Roof & Geology
## Texture2DArray Verification Suite
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/v5_13/headless_v5_13_facade_materials.gd
##
## Validates:
## 1. Strict headless execution, character hygiene (no spaced middot / emoji), and
##    zero symbol/uniform collisions across all 6 shared shader includes.
## 2. Strict 16-layer `facade_kit_array_manifest.json` + `facade_binding.v1.json` load
##    (`STRICT_OK`, 16/16 layers @ 320x320, 9 mips, 384 pre-baked normalized mip files,
##    48/48 SHA-256 verified PNGs, `isolatedArray == true`, `forbidBaseLayerOverwrite == true`),
##    zero overlap with V5-02 base `0..23` ground layers, and forbidden silent fallback.
## 3. Standard wall test suite across all 4 mandatory material families (stone 00/01/02/07/11,
##    brick 03, timber 04/06, plaster 04/05) plus roofs (08/09) and geology (13/14/15):
##      - Projection orientation (horizontal courses, vertical timber/basalt, down-slope roofs)
##      - Continuous 90-degree corner alignment (`corner_uv_seam_err <= 0.001m`)
##      - Zero cross-module texture jumps (`module_seam_err <= 0.001m`)
##      - Valid unit tangent-space normals at mip 0 and mip 1
##      - Material-specific dry vs wet PBR curves (no global plastic wet look)
##      - Causal height-driven rising damp, moss, and harbor salt efflorescence
## 4. `frontageSpec.wallSurfaceBindings[]` binding, zero undeclared materials, and
##    `SeedGroundMaterialBinding` dual-array (24-layer ground + 16-layer facade) integration.
## 5. Negative tamper checks (corrupted PNG hash, swapped kit, base-layer overwrite attempt,
##    missing layer) hard-rejected with `FAILED_STRICT`.
## 6. Zero leaked orphan nodes (`orphan_delta == 0`).

const FacadeBindingScript = preload("res://scripts/v5_facade_material_binding.gd")
const SurfaceArrayLoaderScript = preload("res://scripts/seed_surface_array_loader.gd")
const GroundBindingScript = preload("res://scripts/seed_ground_material_binding.gd")

const FACADE_INC_PATH: String = "res://shaders/v5_facade_surface.gdshaderinc"
const FACADE_BINDING_SCRIPT_PATH: String = "res://scripts/v5_facade_material_binding.gd"
const GROUND_BINDING_SCRIPT_PATH: String = "res://scripts/seed_ground_material_binding.gd"
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const SELF_TEST_PATH: String = "res://tests/v5_13/headless_v5_13_facade_materials.gd"
const DEFAULT_MANIFEST_PATH: String = "res://assets/facade_kits/facade_kit_array_manifest.json"

var _passed: int = 0
var _failed: int = 0
var _baseline_orphans: int = 0


func _check(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
		print("PASS: %s" % msg)
	else:
		_failed += 1
		printerr("FAIL: %s" % msg)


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


func _rm_dir_recursive(abs_dir: String) -> void:
	var dir := DirAccess.open(abs_dir)
	if dir == null:
		return
	dir.list_dir_begin()
	var fname: String = dir.get_next()
	while not fname.is_empty():
		if fname != "." and fname != "..":
			var full: String = abs_dir.path_join(fname)
			if dir.current_is_dir():
				_rm_dir_recursive(full)
			else:
				DirAccess.remove_absolute(full)
		fname = dir.get_next()
	dir.list_dir_end()
	DirAccess.remove_absolute(abs_dir)


func _test_hygiene_and_shader_compilation() -> Dictionary:
	var v5_13_files: Array[String] = [
		FACADE_INC_PATH,
		FACADE_BINDING_SCRIPT_PATH,
		GROUND_BINDING_SCRIPT_PATH,
		TERRAIN_SHADER_PATH,
		COBBLE_SHADER_PATH,
		SELF_TEST_PATH,
	]
	for p: String in v5_13_files:
		_check(FileAccess.file_exists(p), "V5-13 file exists: %s" % p)
		if FileAccess.file_exists(p):
			var raw: String = FileAccess.get_file_as_string(p)
			_check(not _has_disallowed_hygiene_chars(raw), "Character hygiene clean (zero spaced middot / emoji): %s" % p)

	# Full 6-include symbol & uniform collision check
	var combo := Shader.new()
	combo.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;
#include "res://shaders/seed_regional_material.gdshaderinc"
#include "res://shaders/seed_voxel_response.gdshaderinc"
#include "res://shaders/seed_ground_material_v07.gdshaderinc"
#include "res://shaders/seed_horizon_aerial.gdshaderinc"
#include "res://shaders/seed_surface_array.gdshaderinc"
#include "res://shaders/v5_facade_surface.gdshaderinc"
varying vec3 v_wp;
varying vec3 v_wn;
varying vec3 v_lp;
varying vec3 v_ln;
void vertex() {
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_wn = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_lp = VERTEX;
	v_ln = normalize(NORMAL);
}
void fragment() {
	float cam_d = length(CAMERA_POSITION_WORLD - v_wp);
	SeedFacadeSurfaceResult r = seed_fa_evaluate_facade(
		v_lp, v_ln, v_wp, v_wn,
		vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0), vec3(0.0, 0.0, 1.0),
		cam_d, facade_primary_layer, facade_coord_mode, vec3(1.0),
		0.25, vec3(1.0), regional_style_preset, regional_harmony_strength, 0.8, 0.22
	);
	ALBEDO = r.albedo;
	NORMAL = normalize((VIEW_MATRIX * vec4(r.world_normal, 0.0)).xyz);
	ROUGHNESS = r.roughness;
	SPECULAR = r.specular;
	AO = r.ao;
	AO_LIGHT_AFFECT = r.ao_light_affect;
	CLEARCOAT = r.clearcoat;
	CLEARCOAT_ROUGHNESS = r.clearcoat_roughness;
	FOG = vec4(aerial_air_color, 0.0);
}
"""
	var combo_u: Dictionary = _collect_uniform_names(combo)
	_check(
		combo_u.has("facade_albedo_array")
		and combo_u.has("facade_normal_array")
		and combo_u.has("facade_ormh_array")
		and combo_u.has("surface_albedo_arr")
		and combo_u.has("seed_vr_enabled")
		and combo_u.has("v07_ground_style_preset")
		and combo_u.has("aerial_fog_enabled"),
		"Zero symbol/uniform collisions across all 6 shared includes (%d uniforms)" % combo_u.size()
	)

	var sh_terrain: Shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	var sh_cobble: Shader = ResourceLoader.load(COBBLE_SHADER_PATH) as Shader
	_check(sh_terrain != null, "seed_terrain_triplanar_pbr.gdshader compiles cleanly with v5_facade_surface.gdshaderinc")
	_check(sh_cobble != null, "capital_cobble_relief.gdshader compiles cleanly with v5_facade_surface.gdshaderinc")
	if sh_terrain == null or sh_cobble == null:
		return {}

	var terrain_u: Dictionary = _collect_uniform_names(sh_terrain)
	var cobble_u: Dictionary = _collect_uniform_names(sh_cobble)
	var all_req_ok: bool = true
	for req_u: String in FacadeBindingScript.REQUIRED_FACADE_UNIFORMS:
		if not terrain_u.has(req_u) or not cobble_u.has(req_u):
			all_req_ok = false
			printerr("Missing facade uniform '%s' (terrain=%s cobble=%s)" % [req_u, str(terrain_u.has(req_u)), str(cobble_u.has(req_u))])
	_check(all_req_ok, "Both production shaders expose all %d required V5-13 facade uniforms" % FacadeBindingScript.REQUIRED_FACADE_UNIFORMS.size())
	_check(
		terrain_u.has("surface_albedo_arr") and cobble_u.has("surface_albedo_arr")
		and terrain_u.has("v07_ground_stone_unit_m") and cobble_u.has("v07_ground_stone_unit_m"),
		"Both production shaders preserve V5-02 24-layer surface_array and v0.7 ground uniforms"
	)

	return {"terrain": sh_terrain, "cobble": sh_cobble}


func _test_strict_16_layer_load_and_isolation() -> RefCounted:
	var t0: int = Time.get_ticks_msec()
	var fb := FacadeBindingScript.new()
	var ok_strict: bool = fb.load_strict()
	var elapsed_ms: int = Time.get_ticks_msec() - t0
	var summary: Dictionary = fb.get_summary()

	_check(
		ok_strict
		and fb.is_ready()
		and fb.loaded_from_manifest
		and fb.strict_verified
		and (not fb.fallback_active)
		and fb.isolated_array
		and fb.forbid_base_layer_overwrite
		and fb.verdict == "STRICT_OK",
		"Production V5FacadeMaterialBinding.load_strict() passes STRICT_OK in %d ms (%s)" % [elapsed_ms, str(summary)]
	)
	_check(
		fb.layer_count == 16
		and fb.facade_albedo_array.get_layers() == 16
		and fb.facade_normal_array.get_layers() == 16
		and fb.facade_ormh_array.get_layers() == 16
		and fb.resolution == 320
		and fb.facade_albedo_array.get_width() == 320
		and fb.facade_albedo_array.get_height() == 320
		and fb.mip_count == 9,
		"All 3 independent facade Texture2DArray resources have 16 layers @ 320x320 with 9 mip levels"
	)
	_check(
		fb.verified_layer_hashes.size() == 16
		and fb.loaded_mip_files_count == 384
		and not fb.binding_sha256.is_empty(),
		"All 16 layer SHA-256 triplets (48 base PNGs) and 384/384 pre-baked normalized mips verified"
	)

	# Verify strictly zero overlap with V5-02 base 24-layer ground kit names
	var overlap_count: int = 0
	for fk: String in FacadeBindingScript.KIT_NAMES:
		if SurfaceArrayLoaderScript.KIT_NAMES.has(fk):
			overlap_count += 1
	_check(overlap_count == 0, "Zero kitId overlap between 16 facade layers and 24 V5-02 base ground layers")

	# Verify formal/strict mode forbids silent fallback, while explicit dev fallback flags DEV_FALLBACK_RED
	var missing_path: String = "user://v5_13_missing_facade/facade_kit_array_manifest.json"
	var strict_missing := FacadeBindingScript.new()
	var ok_missing: bool = strict_missing.load_or_generate(missing_path)
	_check(
		(not ok_missing)
		and (not strict_missing.is_ready())
		and (not strict_missing.fallback_active)
		and strict_missing.verdict == "FAILED_STRICT",
		"Formal load_or_generate(missing) FORBIDS silent procedural fallback (verdict=%s)" % strict_missing.verdict
	)

	var dev_fb := FacadeBindingScript.new()
	var ok_dev: bool = dev_fb.load_or_generate(missing_path, 160, true)
	_check(
		ok_dev
		and dev_fb.is_ready()
		and (not dev_fb.loaded_from_manifest)
		and (not dev_fb.strict_verified)
		and dev_fb.fallback_active
		and dev_fb.verdict == "DEV_FALLBACK_RED",
		"Explicit allow_dev_fallback=true sets fallback_active=true & verdict=DEV_FALLBACK_RED"
	)

	return fb


func _load_png_rgba8(path: String) -> Image:
	var bytes: PackedByteArray = FileAccess.get_file_as_bytes(path)
	if bytes.is_empty():
		return null
	var img := Image.new()
	if img.load_png_from_buffer(bytes) != OK:
		return null
	if img.get_format() != Image.FORMAT_RGBA8:
		img.convert(Image.FORMAT_RGBA8)
	return img


func _compute_directional_variance_ratio(img: Image) -> Dictionary:
	# Measures vertical vs horizontal luminance variation across 320x320 texture:
	# - Horizontal masonry courses vary strongly across Y (rows) -> row_var significant
	# - Vertical planks/columns vary strongly across X (cols) -> col_var >> row_var
	var w: int = img.get_width()
	var h: int = img.get_height()
	var col_means: PackedFloat64Array = PackedFloat64Array()
	var row_means: PackedFloat64Array = PackedFloat64Array()
	col_means.resize(w)
	row_means.resize(h)
	var total_sum: float = 0.0
	for y: int in range(h):
		var rsum: float = 0.0
		for x: int in range(w):
			var c: Color = img.get_pixel(x, y)
			var luma: float = c.r * 0.299 + c.g * 0.587 + c.b * 0.114
			rsum += luma
			col_means[x] += luma
		row_means[y] = rsum / float(w)
		total_sum += rsum
	var grand_mean: float = total_sum / float(w * h)
	var col_var: float = 0.0
	for x: int in range(w):
		var d: float = (col_means[x] / float(h)) - grand_mean
		col_var += d * d
	col_var /= float(w)
	var row_var: float = 0.0
	for y: int in range(h):
		var d: float = row_means[y] - grand_mean
		row_var += d * d
	row_var /= float(h)
	return {"col_var": col_var, "row_var": row_var}


func _test_standard_wall_suite_projection_normals_weathering(fb: RefCounted) -> void:
	# 1. Verify all 4 mandatory material families + roofs + geology present and valid
	var mandatory_layers: Dictionary = {
		"stone": [0, 1, 2, 7, 11],
		"brick": [3],
		"timber": [4, 6],
		"plaster": [4, 5],
		"roofs": [8, 9],
		"geology": [13, 14, 15],
	}
	var all_families_ok: bool = true
	for fam: String in mandatory_layers.keys():
		for lid: int in (mandatory_layers[fam] as Array):
			var meta: Dictionary = FacadeBindingScript.get_layer_metadata(lid)
			if meta.is_empty():
				all_families_ok = false
	_check(all_families_ok, "Standard wall suite covers all 4 mandatory material families (stone, brick, timber, plaster) + roofs + geology")

	# 2. Verify valid unit tangent-space normals across ALL 16 layers at BOTH mip 0 (320x320) and mip 1 (160x160)
	# (Note: Godot --headless dummy renderer returns null from Texture2DArray.get_layer_data(),
	# so we inspect the exact SHA-256 verified PNGs & pre-baked mip1 PNGs referenced by manifest_data.)
	var base_dir: String = DEFAULT_MANIFEST_PATH.get_base_dir()
	var manifest_layers: Array = fb.manifest_data.get("layers", []) as Array
	var max_nrm_len_err: float = 0.0
	var min_nz: float = 1.0
	var non_flat_layers: int = 0
	for lid: int in range(FacadeBindingScript.LAYER_COUNT):
		var l_meta: Dictionary = manifest_layers[lid] as Dictionary
		var n_rel: String = str(((l_meta.get("textures", {}) as Dictionary).get("normal", {}) as Dictionary).get("file", ""))
		var n_img: Image = _load_png_rgba8(base_dir.path_join(n_rel))
		var m1_arr: Array = (l_meta.get("mipFiles", {}) as Dictionary).get("normal", []) as Array
		var m1_rel: String = str((m1_arr[0] as Dictionary).get("file", "")) if not m1_arr.is_empty() else ""
		var m1_img: Image = _load_png_rgba8(base_dir.path_join(m1_rel))
		if n_img == null or m1_img == null:
			max_nrm_len_err = 9.0
			continue
		var data: PackedByteArray = n_img.get_data()
		var has_bevel: bool = false
		# Sample grid on mip 0 (320x320)
		for y: int in range(0, 320, 4):
			for x: int in range(0, 320, 4):
				var off: int = (y * 320 + x) * 4
				var nx: float = float(data[off]) * (2.0 / 255.0) - 1.0
				var ny: float = float(data[off + 1]) * (2.0 / 255.0) - 1.0
				var nz: float = float(data[off + 2]) * (2.0 / 255.0) - 1.0
				var nlen: float = sqrt(nx * nx + ny * ny + nz * nz)
				max_nrm_len_err = maxf(max_nrm_len_err, absf(nlen - 1.0))
				min_nz = minf(min_nz, nz)
				if absf(nx) > 0.08 or absf(ny) > 0.08:
					has_bevel = true
		# Sample grid on pre-baked normalized mip 1 (160x160)
		var data1: PackedByteArray = m1_img.get_data()
		for y: int in range(0, 160, 4):
			for x: int in range(0, 160, 4):
				var off1: int = (y * 160 + x) * 4
				var nx1: float = float(data1[off1]) * (2.0 / 255.0) - 1.0
				var ny1: float = float(data1[off1 + 1]) * (2.0 / 255.0) - 1.0
				var nz1: float = float(data1[off1 + 2]) * (2.0 / 255.0) - 1.0
				var nlen1: float = sqrt(nx1 * nx1 + ny1 * ny1 + nz1 * nz1)
				max_nrm_len_err = maxf(max_nrm_len_err, absf(nlen1 - 1.0))
				min_nz = minf(min_nz, nz1)
		if has_bevel:
			non_flat_layers += 1

	_check(
		max_nrm_len_err < 0.04 and min_nz > 0.15 and non_flat_layers == 16,
		"All 16 facade normal layers have valid unit tangent-space bevel normals at mip0 & mip1 (max_err=%.4f min_nz=%.3f beveled=%d/16)"
		% [max_nrm_len_err, min_nz, non_flat_layers]
	)

	# 3. Verify projection orientation on actual baked textures:
	#    - Horizontal brick/ashlar courses (00, 03): strong row-to-row horizontal course structure
	#    - Vertical timber planks (06) & columnar basalt (13): strong column-to-column vertical structure
	var brick_img: Image = _load_png_rgba8(base_dir.path_join(str((((manifest_layers[3] as Dictionary)["textures"] as Dictionary)["albedo"] as Dictionary)["file"])))
	var timber_img: Image = _load_png_rgba8(base_dir.path_join(str((((manifest_layers[6] as Dictionary)["textures"] as Dictionary)["albedo"] as Dictionary)["file"])))
	var basalt_img: Image = _load_png_rgba8(base_dir.path_join(str((((manifest_layers[13] as Dictionary)["textures"] as Dictionary)["albedo"] as Dictionary)["file"])))
	var brick_var: Dictionary = _compute_directional_variance_ratio(brick_img)
	var timber_var: Dictionary = _compute_directional_variance_ratio(timber_img)
	var basalt_var: Dictionary = _compute_directional_variance_ratio(basalt_img)
	_check(
		float(brick_var["row_var"]) > float(brick_var["col_var"]) * 1.5,
		"Brick layer 03 runs in horizontal courses (row_var=%.5f > col_var=%.5f)" % [float(brick_var["row_var"]), float(brick_var["col_var"])]
	)
	_check(
		float(timber_var["col_var"]) > float(timber_var["row_var"]) * 2.0,
		"Timber plank layer 06 runs vertically (col_var=%.5f > row_var=%.5f)" % [float(timber_var["col_var"]), float(timber_var["row_var"])]
	)
	_check(
		float(basalt_var["col_var"]) > float(basalt_var["row_var"]) * 2.0,
		"Columnar basalt layer 13 runs vertically (col_var=%.5f > row_var=%.5f)" % [float(basalt_var["col_var"]), float(basalt_var["row_var"])]
	)

	# Verify pitched roof projection aligns `v` strictly down-slope and `u` strictly horizontal on all 4 cardinal pitches
	var roof_orient_ok: bool = true
	for pitch_n: Vector3 in [
		Vector3(0.0, 0.7071, 0.7071),
		Vector3(0.0, 0.7071, -0.7071),
		Vector3(0.7071, 0.7071, 0.0),
		Vector3(-0.7071, 0.7071, 0.0),
	]:
		var rp: Dictionary = FacadeBindingScript.project_wall_uv(Vector3(1.5, 4.2, -2.3), pitch_n, Vector3.ZERO, 0.0, 4.0, 8)
		var bt: Vector3 = rp["bitangent_down"] as Vector3
		var tg: Vector3 = rp["tangent"] as Vector3
		if bt.y >= -0.5 or absf(tg.y) > 0.001 or absf(tg.dot(bt)) > 0.001:
			roof_orient_ok = false
	_check(roof_orient_ok, "Roof layers (08/09) project v strictly down-slope and u horizontally across all 4 cardinal pitches")

	# 4. Verify continuous 90-degree corner alignment (`corner_uv_seam_err <= 0.001m`) on non-tile-multiple building
	var corners: Array = [
		[Vector3(3.675, 1.37, 2.91), Vector3(1.0, 0.0, 0.0), Vector3(0.0, 0.0, 1.0)],
		[Vector3(-3.675, 2.84, 2.91), Vector3(-1.0, 0.0, 0.0), Vector3(0.0, 0.0, 1.0)],
		[Vector3(3.675, 4.19, -2.91), Vector3(1.0, 0.0, 0.0), Vector3(0.0, 0.0, -1.0)],
		[Vector3(-3.675, 0.52, -2.91), Vector3(-1.0, 0.0, 0.0), Vector3(0.0, 0.0, -1.0)],
	]
	var max_corner_err_m: float = 0.0
	for c_entry: Array in corners:
		var pos: Vector3 = c_entry[0] as Vector3
		var n_a: Vector3 = c_entry[1] as Vector3
		var n_b: Vector3 = c_entry[2] as Vector3
		var pa: Dictionary = FacadeBindingScript.project_wall_uv(pos, n_a, Vector3.ZERO, 0.25, 4.0, 0)
		var pb: Dictionary = FacadeBindingScript.project_wall_uv(pos, n_b, Vector3.ZERO, 0.25, 4.0, 0)
		var uv_a: Vector2 = pa["uv"] as Vector2
		var uv_b: Vector2 = pb["uv"] as Vector2
		var err_m: float = (uv_a - uv_b).length() * 4.0
		max_corner_err_m = maxf(max_corner_err_m, err_m)
	_check(
		max_corner_err_m <= 0.001,
		"90-degree building corners align continuously across all 4 corners (corner_uv_seam_err=%.6fm <= 0.001m)" % max_corner_err_m
	)

	# 5. Verify zero cross-module texture jumps across adjacent modular streetwall buildings
	var mod_a_edge: Dictionary = FacadeBindingScript.project_wall_uv(
		Vector3(6.35, 2.15, 0.0), Vector3(0.0, 0.0, 1.0), Vector3(0.0, 0.0, 0.0), 0.0, 4.0, 3
	)
	var mod_b_edge: Dictionary = FacadeBindingScript.project_wall_uv(
		Vector3(0.0, 2.15, 0.0), Vector3(0.0, 0.0, 1.0), Vector3(6.35, 0.0, 0.0), 0.0, 4.0, 3
	)
	var mod_seam_err_m: float = ((mod_a_edge["uv"] as Vector2) - (mod_b_edge["uv"] as Vector2)).length() * 4.0
	_check(
		mod_seam_err_m <= 0.001,
		"Adjacent modular streetwall panels have zero cross-module texture jump (seam_err=%.6fm <= 0.001m)" % mod_seam_err_m
	)

	# Verify horizontal courses stay strictly level (zero v drift along horizontal wall run)
	var left_pt: Vector2 = FacadeBindingScript.project_wall_uv(Vector3(0.0, 2.40, 0.0), Vector3(0.0, 0.0, 1.0))["uv"] as Vector2
	var right_pt: Vector2 = FacadeBindingScript.project_wall_uv(Vector3(8.0, 2.40, 0.0), Vector3(0.0, 0.0, 1.0))["uv"] as Vector2
	var upper_pt: Vector2 = FacadeBindingScript.project_wall_uv(Vector3(0.0, 6.40, 0.0), Vector3(0.0, 0.0, 1.0))["uv"] as Vector2
	_check(
		absf(left_pt.y - right_pt.y) < 1e-6
		and absf((right_pt.x - left_pt.x) - 2.0) < 1e-6
		and absf(left_pt.x - upper_pt.x) < 1e-6
		and (upper_pt.y < left_pt.y),
		"Metric 4.0m projection keeps horizontal courses strictly level and vertical timber grain strictly vertical"
	)

	# 6. Verify distinct material-specific dry vs wet PBR response (NO global plastic wet look!)
	var dry_stone: Dictionary = FacadeBindingScript.evaluate_material_wet_response(0, 0.0, 0.68)
	var wet_stone: Dictionary = FacadeBindingScript.evaluate_material_wet_response(0, 0.90, 0.68)
	var dry_brick: Dictionary = FacadeBindingScript.evaluate_material_wet_response(3, 0.0, 0.74)
	var wet_brick: Dictionary = FacadeBindingScript.evaluate_material_wet_response(3, 0.90, 0.74)
	var dry_plaster: Dictionary = FacadeBindingScript.evaluate_material_wet_response(5, 0.0, 0.80)
	var wet_plaster: Dictionary = FacadeBindingScript.evaluate_material_wet_response(5, 0.90, 0.80)
	var dry_timber: Dictionary = FacadeBindingScript.evaluate_material_wet_response(6, 0.0, 0.76)
	var wet_timber: Dictionary = FacadeBindingScript.evaluate_material_wet_response(6, 0.90, 0.76)
	var dry_slate: Dictionary = FacadeBindingScript.evaluate_material_wet_response(8, 0.0, 0.58)
	var wet_slate: Dictionary = FacadeBindingScript.evaluate_material_wet_response(8, 0.90, 0.58)
	var wet_clay: Dictionary = FacadeBindingScript.evaluate_material_wet_response(9, 0.90, 0.62)

	_check(
		float(wet_stone["roughness"]) < float(dry_stone["roughness"])
		and float(wet_brick["roughness"]) < float(dry_brick["roughness"])
		and float(wet_plaster["roughness"]) < float(dry_plaster["roughness"])
		and float(wet_timber["roughness"]) < float(dry_timber["roughness"])
		and float(wet_slate["roughness"]) < float(dry_slate["roughness"]),
		"All material families respond dynamically from dry to wet roughness"
	)
	_check(
		float(wet_slate["roughness"]) < float(wet_clay["roughness"])
		and float(wet_clay["roughness"]) < float(wet_stone["roughness"])
		and float(wet_stone["roughness"]) < float(wet_brick["roughness"])
		and float(wet_brick["roughness"]) < float(wet_plaster["roughness"])
		and float(wet_plaster["roughness"]) < float(wet_timber["roughness"])
		and float(wet_timber["clearcoat"]) <= 0.10
		and float(wet_slate["clearcoat"]) >= 0.45
		and float(wet_timber["albedo_darken_mul"]) < float(wet_stone["albedo_darken_mul"]),
		"Material-specific wet response differentiates slate (r=%.2f cc=%.2f), clay (%.2f), stone (%.2f), brick (%.2f), plaster (%.2f), and porous timber (r=%.2f cc=%.2f darken=%.2f)"
		% [
			float(wet_slate["roughness"]), float(wet_slate["clearcoat"]),
			float(wet_clay["roughness"]), float(wet_stone["roughness"]),
			float(wet_brick["roughness"]), float(wet_plaster["roughness"]),
			float(wet_timber["roughness"]), float(wet_timber["clearcoat"]), float(wet_timber["albedo_darken_mul"]),
		]
	)

	# 7. Verify causal height-driven base damp, moss, and harbor salt efflorescence
	var w_base_north: Dictionary = FacadeBindingScript.evaluate_causal_weathering(0.15, 2.5, Vector3(0.0, 0.0, -1.0), 1, 0.80)
	var w_mid_north: Dictionary = FacadeBindingScript.evaluate_causal_weathering(0.80, 3.2, Vector3(0.0, 0.0, -1.0), 0, 0.50)
	var w_high_south: Dictionary = FacadeBindingScript.evaluate_causal_weathering(4.20, 8.0, Vector3(0.0, 0.0, 1.0), 0, 0.50)
	var w_mid_timber: Dictionary = FacadeBindingScript.evaluate_causal_weathering(0.80, 3.2, Vector3(0.0, 0.0, -1.0), 6, 0.50)
	_check(
		float(w_base_north["rising_damp"]) > float(w_mid_north["rising_damp"])
		and float(w_mid_north["rising_damp"]) > float(w_high_south["rising_damp"])
		and float(w_high_south["rising_damp"]) <= 0.001
		and float(w_base_north["moss_mask"]) > float(w_high_south["moss_mask"])
		and float(w_mid_north["salt_mask"]) > 0.05
		and float(w_mid_timber["salt_mask"]) == 0.0,
		"Causal height/aspect/material weathering verified (damp: %.2f->%.2f->%.2f, moss_base=%.2f, stone_salt=%.2f, timber_salt=%.2f)"
		% [
			float(w_base_north["rising_damp"]), float(w_mid_north["rising_damp"]), float(w_high_south["rising_damp"]),
			float(w_base_north["moss_mask"]), float(w_mid_north["salt_mask"]), float(w_mid_timber["salt_mask"]),
		]
	)


func _test_frontage_binding_and_ground_integration(fb: RefCounted, shaders: Dictionary) -> void:
	if shaders.is_empty():
		return

	# 1. Valid frontageSpec.wallSurfaceBindings[] resolution & binding (zero undeclared materials)
	var frontage_spec: Dictionary = {
		"assetId": "mc07_harbor_arcade_rowhouse",
		"storeyHeightsM": [3.6, 3.0, 2.8],
		"wallSurfaceBindings": [
			{"zone": "plinth", "surfaceKitId": "wall_dressed_basalt_plinth", "uvMode": "wall_triplanar"},
			{"zone": "ground_shopfront", "surfaceKitId": "wall_ashlar_limestone_coursed", "uvMode": "wall_uv"},
			{"zone": "upper_wall", "surfaceKitId": "wall_stucco_timber_frame", "uvMode": "wall_uv"},
			{"zone": "trim", "surfaceKitId": "facade_stone_quoin_cornice_band", "uvMode": "wall_uv"},
			{"zone": "roof", "surfaceKitId": "slate_roof", "uvMode": "wall_uv"},
		],
	}
	var mat_bldg := ShaderMaterial.new()
	mat_bldg.shader = shaders["cobble"] as Shader
	var bldg_res: Dictionary = fb.bind_building_facade(mat_bldg, frontage_spec)
	_check(
		bool(bldg_res.get("ok", false))
		and (bldg_res["resolved"]["undeclared_materials"] as Array).is_empty()
		and int(mat_bldg.get_shader_parameter("facade_primary_layer")) == 4
		and int(mat_bldg.get_shader_parameter("facade_plinth_layer")) == 1
		and int(mat_bldg.get_shader_parameter("facade_trim_layer")) == 7
		and int(mat_bldg.get_shader_parameter("facade_roof_layer")) == 8
		and bool(mat_bldg.get_shader_parameter("use_facade_array")) == true
		and mat_bldg.get_shader_parameter("facade_albedo_array") == fb.facade_albedo_array,
		"frontageSpec.wallSurfaceBindings[] maps cleanly to layers (primary=4, plinth=1, trim=7, roof=8) with zero undeclared materials"
	)

	# 2. Undeclared materials & base ground kit IDs are HARD-REJECTED (zero silent mapping!)
	var bad_spec: Dictionary = {
		"wallSurfaceBindings": [
			{"zone": "upper_wall", "surfaceKitId": "matte", "uvMode": "wall_uv"},
		],
	}
	var bad_res: Dictionary = fb.bind_building_facade(mat_bldg, bad_spec)
	_check(
		(not bool(bad_res.get("ok", true)))
		and (bad_res["resolved"]["undeclared_materials"] as Array).has("matte"),
		"Undeclared material 'matte' in frontageSpec hard-rejected"
	)

	var base_overwrite_res: int = FacadeBindingScript.resolve_layer_index("gutter_iron_grate", -1)
	var bad_mat_bind: bool = fb.bind_to_material(mat_bldg, {"facade_primary_layer": "cobble_commercial"})
	_check(
		base_overwrite_res == -1 and (not bad_mat_bind),
		"Reserved V5-02 base ground kitIds ('gutter_iron_grate', 'cobble_commercial') rejected by facade resolver & binder"
	)

	# 3. Verify SeedGroundMaterialBinding dual-array binding (24-layer ground + 16-layer independent facade)
	var gbind := GroundBindingScript.new()
	var mat_terrain := ShaderMaterial.new()
	mat_terrain.shader = shaders["terrain"] as Shader
	var mat_cobble := ShaderMaterial.new()
	mat_cobble.shader = shaders["cobble"] as Shader
	var pkt: Dictionary = GroundBindingScript.build_default_packet("B_weathered_cobble_moss")

	var dual_res: Dictionary = gbind.bind_world_surface_and_facade_pair(mat_terrain, mat_cobble, pkt)
	_check(
		bool(dual_res.get("ok", false))
		and str(dual_res.get("surface_array_verdict", "")) == "STRICT_OK"
		and int(dual_res.get("surface_array_layers", 0)) == 24
		and str(dual_res.get("facade_array_verdict", "")) == "STRICT_OK"
		and int(dual_res.get("facade_array_layers", 0)) == 16
		and bool(dual_res.get("isolated_arrays", false)),
		"SeedGroundMaterialBinding.bind_world_surface_and_facade_pair() binds isolated 24-layer ground + 16-layer facade strictly"
	)

	var t_sa: Variant = mat_terrain.get_shader_parameter("surface_albedo_arr")
	var t_fa: Variant = mat_terrain.get_shader_parameter("facade_albedo_array")
	var c_sa: Variant = mat_cobble.get_shader_parameter("surface_albedo_arr")
	var c_fa: Variant = mat_cobble.get_shader_parameter("facade_albedo_array")
	_check(
		t_sa != null and t_fa != null and t_sa != t_fa
		and c_sa != null and c_fa != null and c_sa != c_fa
		and int(mat_terrain.get_shader_parameter("facade_geo_basalt_layer")) == 13
		and int(mat_terrain.get_shader_parameter("facade_geo_scoria_layer")) == 14
		and int(mat_terrain.get_shader_parameter("facade_geo_alpine_layer")) == 15
		and int(mat_cobble.get_shader_parameter("facade_retaining_layer")) == 11,
		"Terrain & cobble ShaderMaterials hold completely isolated 24-layer ground and 16-layer facade/geology Texture2DArrays"
	)

	# 4. Mount real meshes for wall, plinth, roof, retaining wall, and cliff strata to verify clean scene lifecycle
	var stage := Node3D.new()
	stage.name = "V513FacadeStage"
	root.add_child(stage)

	var wall_mesh := BoxMesh.new()
	wall_mesh.size = Vector3(8.0, 4.0, 0.5)
	for pair: Array in [
		["StoneWall", fb.create_facade_wall_material("stone")],
		["BrickWall", fb.create_facade_wall_material("brick")],
		["TimberWall", fb.create_facade_wall_material("timber")],
		["PlasterWall", fb.create_facade_wall_material("plaster")],
		["SlateRoof", fb.create_facade_wall_material("slate_roof")],
		["RetainingWall", mat_cobble],
		["GeologyCliff", mat_terrain],
	]:
		var mi := MeshInstance3D.new()
		mi.name = str(pair[0])
		mi.mesh = wall_mesh
		mi.material_override = pair[1] as ShaderMaterial
		stage.add_child(mi)

	_check(stage.get_child_count() == 7, "Mounted 7 standard facade/retaining/roof/geology MeshInstance3D probes cleanly")
	stage.free()


func _test_negative_tamper_rejections() -> void:
	var tmp_root: String = "user://v5_13_tamper_suite"
	var tmp_abs: String = ProjectSettings.globalize_path(tmp_root)
	_rm_dir_recursive(tmp_abs)
	DirAccess.make_dir_recursive_absolute(tmp_abs.path_join("layers"))

	var prod_manifest_raw: String = FileAccess.get_file_as_string(DEFAULT_MANIFEST_PATH)
	var prod_manifest: Dictionary = JSON.parse_string(prod_manifest_raw) as Dictionary
	var prod_base_dir: String = DEFAULT_MANIFEST_PATH.get_base_dir()

	# Copy the 48 real base PNGs into tmp_root/layers and clear mipFiles so copy is lightweight & fast
	var prod_layers: Array = prod_manifest.get("layers", []) as Array
	for idx: int in range(prod_layers.size()):
		var l: Dictionary = prod_layers[idx] as Dictionary
		var tex: Dictionary = l.get("textures", {}) as Dictionary
		for ch: String in ["albedo", "normal", "ormh"]:
			var rel: String = str((tex.get(ch, {}) as Dictionary).get("file", ""))
			var src_bytes: PackedByteArray = FileAccess.get_file_as_bytes(prod_base_dir.path_join(rel))
			var f := FileAccess.open(tmp_root.path_join(rel), FileAccess.WRITE)
			if f != null:
				f.store_buffer(src_bytes)
				f.close()

	# Tamper 1: Base-layer overwrite attempt (`forbidBaseLayerOverwrite = false`)
	var tamper1: Dictionary = prod_manifest.duplicate(true)
	tamper1["forbidBaseLayerOverwrite"] = false
	var t1_path: String = tmp_root.path_join("tamper_forbid_false.json")
	var f1 := FileAccess.open(t1_path, FileAccess.WRITE)
	f1.store_string(JSON.stringify(tamper1))
	f1.close()
	var fb_t1 := FacadeBindingScript.new()
	_check(
		(not fb_t1.load_strict(t1_path)) and fb_t1.verdict == "FAILED_STRICT" and fb_t1.last_error.contains("forbidBaseLayerOverwrite"),
		"TAMPER 1 REJECTED: forbidBaseLayerOverwrite=false hard-fails (%s)" % fb_t1.last_error
	)

	# Tamper 2: Base-layer overwrite attempt (injecting reserved base ground kitId into layer 0)
	var tamper2: Dictionary = prod_manifest.duplicate(true)
	var t2_l0: Dictionary = (tamper2["layers"] as Array)[0] as Dictionary
	t2_l0["id"] = "cobble_commercial"
	t2_l0["kitId"] = "cobble_commercial"
	var t2_path: String = tmp_root.path_join("tamper_base_kit_overwrite.json")
	var f2 := FileAccess.open(t2_path, FileAccess.WRITE)
	f2.store_string(JSON.stringify(tamper2))
	f2.close()
	var fb_t2 := FacadeBindingScript.new()
	_check(
		(not fb_t2.load_strict(t2_path)) and fb_t2.verdict == "FAILED_STRICT" and fb_t2.last_error.contains("base-layer overwrite"),
		"TAMPER 2 REJECTED: injecting reserved base kit 'cobble_commercial' hard-fails (%s)" % fb_t2.last_error
	)

	# Tamper 3: Swapping layer 06 (timber) metadata with layer 03 (brick)
	var tamper3: Dictionary = prod_manifest.duplicate(true)
	var t3_l6: Dictionary = (tamper3["layers"] as Array)[6] as Dictionary
	t3_l6["id"] = "facade_red_brick_flemish_bond"
	t3_l6["kitId"] = "facade_red_brick_flemish_bond"
	var t3_path: String = tmp_root.path_join("tamper_swapped_layer06.json")
	var f3 := FileAccess.open(t3_path, FileAccess.WRITE)
	f3.store_string(JSON.stringify(tamper3))
	f3.close()
	var fb_t3 := FacadeBindingScript.new()
	_check(
		(not fb_t3.load_strict(t3_path)) and fb_t3.verdict == "FAILED_STRICT" and fb_t3.last_error.contains("layer 6"),
		"TAMPER 3 REJECTED: swapped layer 6 kitId hard-fails (%s)" % fb_t3.last_error
	)

	# Tamper 4: Missing layer (15 layers instead of 16)
	var tamper4: Dictionary = prod_manifest.duplicate(true)
	(tamper4["layers"] as Array).pop_back()
	((tamper4["textureArrays"] as Dictionary)["facade_albedo"]["layers"] as Array).pop_back()
	((tamper4["textureArrays"] as Dictionary)["facade_normal"]["layers"] as Array).pop_back()
	((tamper4["textureArrays"] as Dictionary)["facade_ormh"]["layers"] as Array).pop_back()
	var t4_path: String = tmp_root.path_join("tamper_15_layers.json")
	var f4 := FileAccess.open(t4_path, FileAccess.WRITE)
	f4.store_string(JSON.stringify(tamper4))
	f4.close()
	var fb_t4 := FacadeBindingScript.new()
	_check(
		(not fb_t4.load_strict(t4_path)) and fb_t4.verdict == "FAILED_STRICT",
		"TAMPER 4 REJECTED: 15-layer facade manifest hard-fails (%s)" % fb_t4.last_error
	)

	# Tamper 5: Corrupt 1 byte in Layer 03 (red brick) albedo PNG -> SHA-256 mismatch
	var clean_path: String = tmp_root.path_join("clean_manifest.json")
	var fc := FileAccess.open(clean_path, FileAccess.WRITE)
	fc.store_string(JSON.stringify(prod_manifest))
	fc.close()
	var l3_alb_rel: String = str((prod_layers[3] as Dictionary)["textures"]["albedo"]["file"])
	var l3_alb_path: String = tmp_root.path_join(l3_alb_rel)
	var orig_bytes: PackedByteArray = FileAccess.get_file_as_bytes(l3_alb_path)
	var bad_bytes: PackedByteArray = orig_bytes.duplicate()
	bad_bytes[bad_bytes.size() - 1] = bad_bytes[bad_bytes.size() - 1] ^ 0xFF
	var fb_w := FileAccess.open(l3_alb_path, FileAccess.WRITE)
	fb_w.store_buffer(bad_bytes)
	fb_w.close()

	var fb_t5 := FacadeBindingScript.new()
	var ok_t5: bool = fb_t5.load_strict(clean_path)
	_check(
		(not ok_t5) and fb_t5.verdict == "FAILED_STRICT" and fb_t5.last_error.contains("SHA-256 mismatch"),
		"TAMPER 5 REJECTED: corrupted Layer 03 brick PNG byte hard-fails SHA-256 verification (%s)" % fb_t5.last_error
	)

	# Tamper 6: Injecting base surface_albedo key into textureArrays
	var tamper6: Dictionary = prod_manifest.duplicate(true)
	(tamper6["textureArrays"] as Dictionary)["surface_albedo"] = {"layers": []}
	var t6_path: String = tmp_root.path_join("tamper_surface_key.json")
	var f6 := FileAccess.open(t6_path, FileAccess.WRITE)
	f6.store_string(JSON.stringify(tamper6))
	f6.close()
	var fb_t6 := FacadeBindingScript.new()
	_check(
		(not fb_t6.load_strict(t6_path)) and fb_t6.verdict == "FAILED_STRICT" and fb_t6.last_error.contains("base-layer overwrite"),
		"TAMPER 6 REJECTED: injecting surface_albedo base array key hard-fails (%s)" % fb_t6.last_error
	)

	_rm_dir_recursive(tmp_abs)


func _initialize() -> void:
	call_deferred("_run_all")


func _run_all() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Running strictly headless (display=%s)" % DisplayServer.get_name()
	)
	var shaders: Dictionary = _test_hygiene_and_shader_compilation()
	var fb: RefCounted = _test_strict_16_layer_load_and_isolation()
	if fb != null and fb.is_ready():
		_test_standard_wall_suite_projection_normals_weathering(fb)
		_test_frontage_binding_and_ground_integration(fb, shaders)
	_test_negative_tamper_rejections()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - _baseline_orphans
	_check(
		orphan_delta == 0,
		"Zero leaked orphan nodes (baseline=%d final=%d orphan_delta=%d)" % [_baseline_orphans, final_orphans, orphan_delta]
	)
	print("============================================================")
	print("V5-13 HEADLESS FACADE MATERIALS SUMMARY: %d passed, %d failed (orphan_delta=%d)" % [_passed, _failed, orphan_delta])
	print("============================================================")
	quit(0 if _failed == 0 else 1)
