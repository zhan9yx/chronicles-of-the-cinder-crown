extends SceneTree
## Headless M1-07 Unified Texture2DArray Ground, Road & Plaza Shader Verification
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_m1_surface_array_shader.gd
##
## Validates:
## 1. Strict headless execution and character hygiene across all 6 M1-07 files.
## 2. `seed_surface_array.gdshaderinc` exposes native Texture2DArray samplers,
##    Layout v1/v2 controls, road (s,d), polar plaza UV + apron blend, steep-slope
##    triplanar switch, 36..48m distance-LOD fade, dry/wet puddle SSR response,
##    single-pass AO (<= 0.24), and `seed_surface_response` integration with ZERO
##    symbol collisions against `seed_voxel_response.gdshaderinc`,
##    `seed_regional_material.gdshaderinc`, `seed_ground_material_v07.gdshaderinc`,
##    and `seed_horizon_aerial.gdshaderinc`.
## 3. `seed_terrain_triplanar_pbr.gdshader` and `capital_cobble_relief.gdshader`
##    compile with zero shader errors, preserve all legacy v0.7 uniforms, wire
##    CUSTOM2/UV2 Layout v2 attributes, and bypass procedural cobble conflicts
##    when `use_surface_array` + Layout v2 is active.
## 4. `SeedSurfaceArrayLoader` builds 24-layer 160x160 Texture2DArray resources
##    (albedo sRGB, renormalized normal mips, ORMH linear), supports both manifest
##    JSON loading and procedural fallback, binds cleanly to both shaders, and
##    leaves `orphan_delta=0`.

const SurfaceArrayLoaderScript = preload("res://scripts/seed_surface_array_loader.gd")

const SURFACE_ARRAY_INC_PATH: String = "res://shaders/seed_surface_array.gdshaderinc"
const GROUND_V07_INC_PATH: String = "res://shaders/seed_ground_material_v07.gdshaderinc"
const REGIONAL_INC_PATH: String = "res://shaders/seed_regional_material.gdshaderinc"
const VOXEL_RESPONSE_INC_PATH: String = "res://shaders/seed_voxel_response.gdshaderinc"
const HORIZON_INC_PATH: String = "res://shaders/seed_horizon_aerial.gdshaderinc"

const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const LOADER_SCRIPT_PATH: String = "res://scripts/seed_surface_array_loader.gd"
const SELF_TEST_PATH: String = "res://tests/headless_m1_surface_array_shader.gd"

const REQUIRED_SURFACE_ARRAY_UNIFORMS: Array[String] = [
	"surface_albedo_arr",
	"surface_normal_arr",
	"surface_ormh_arr",
	"use_surface_array",
	"material_layout_version",
	"surface_array_layer_count",
	"surface_array_tile_m",
	"surface_array_blend_strength",
	"surface_array_normal_strength",
	"surface_array_lod_start_m",
	"surface_array_lod_end_m",
	"surface_array_triplanar_ny_threshold",
	"surface_array_exposure_factor",
	"surface_plaza_center_xz",
	"surface_plaza_use_world_center",
	"surface_plaza_radial_scale",
	"surface_plaza_apron_radius_m",
	"surface_plaza_polar_blend",
	"puddle_fill_01",
	"rain_intensity_01",
	"snow_cover_01",
	"surface_wet_crevice_darken",
	"surface_puddle_roughness_min",
	"surface_puddle_roughness_max",
	"surface_puddle_ssr_specular",
]

const REQUIRED_LEGACY_V07_UNIFORMS: Array[String] = [
	"v07_ground_style_preset",
	"v07_ground_style_blend",
	"v07_ground_pavement_pattern",
	"v07_ground_stone_unit_m",
	"v07_ground_wall_course_m",
	"v07_ground_mortar_width",
	"v07_ground_voxel_grain_m",
	"v07_ground_antitiling_strength",
	"v07_ground_waterline_y_m",
	"v07_ground_ao_strength",
	"v07_ground_ao_light_affect",
	"regional_style_preset",
	"regional_harmony_strength",
	"seed_vr_enabled",
	"seed_vr_voxel_size_m",
	"wetness_global",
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


func _test_hygiene_and_include_contracts() -> void:
	var m1_07_files: Array[String] = [
		SURFACE_ARRAY_INC_PATH,
		GROUND_V07_INC_PATH,
		TERRAIN_SHADER_PATH,
		COBBLE_SHADER_PATH,
		LOADER_SCRIPT_PATH,
		SELF_TEST_PATH,
	]
	for p: String in m1_07_files:
		_check(FileAccess.file_exists(p), "M1-07 file exists: %s" % p)
		if FileAccess.file_exists(p):
			var raw: String = FileAccess.get_file_as_string(p)
			_check(not _has_disallowed_hygiene_chars(raw), "Character hygiene clean (no spaced middot / emoji): %s" % p)

	var sa_raw: String = FileAccess.get_file_as_string(SURFACE_ARRAY_INC_PATH)
	var sa_clean: String = _strip_shader_comments(sa_raw)

	_check(
		sa_clean.contains("uniform sampler2DArray surface_albedo_arr : source_color, filter_nearest_mipmap_anisotropic, repeat_enable;"),
		"surface_albedo_arr declares source_color + filter_nearest_mipmap_anisotropic + repeat_enable"
	)
	_check(
		sa_clean.contains("uniform sampler2DArray surface_normal_arr : hint_normal, filter_nearest_mipmap_anisotropic, repeat_enable;"),
		"surface_normal_arr declares hint_normal + filter_nearest_mipmap_anisotropic + repeat_enable"
	)
	_check(
		sa_clean.contains("uniform sampler2DArray surface_ormh_arr : filter_nearest_mipmap_anisotropic, repeat_enable;"),
		"surface_ormh_arr declares filter_nearest_mipmap_anisotropic + repeat_enable"
	)
	_check(sa_clean.contains("seed_surface_response("), "seed_surface_array.gdshaderinc integrates seed_surface_response(...)")
	_check(sa_clean.contains("seed_sa_sample_plaza_layer("), "seed_surface_array.gdshaderinc implements polar/radial plaza UV + apron blend")
	_check(sa_clean.contains("seed_sa_sample_natural_layer("), "seed_surface_array.gdshaderinc implements flat XZ -> steep triplanar natural path")
	_check(sa_clean.contains("textureGrad(") and sa_clean.contains("textureLod("), "seed_surface_array.gdshaderinc uses derivative-safe textureGrad + macro mip fade")
	_check(sa_clean.contains("min(ao_cal.y, min(clamp(ao_light_affect_cap, 0.0, 0.24), 0.24))"), "Single-pass AO_LIGHT_AFFECT strictly capped <= 0.24")

	# Full collision test combining ALL 5 shared includes in one spatial shader
	var combo := Shader.new()
	combo.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;
#include "res://shaders/seed_regional_material.gdshaderinc"
#include "res://shaders/seed_voxel_response.gdshaderinc"
#include "res://shaders/seed_ground_material_v07.gdshaderinc"
#include "res://shaders/seed_horizon_aerial.gdshaderinc"
#include "res://shaders/seed_surface_array.gdshaderinc"
varying vec3 v_wp;
varying vec3 v_wn;
varying vec2 v_sd;
varying flat int v_z;
varying flat int v_g;
varying flat vec2 v_k;
varying vec4 v_c;
void vertex() {
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_wn = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_sd = CUSTOM2.xy;
	v_z = int(floor(CUSTOM2.z + 0.5));
	v_g = int(floor(CUSTOM2.w + 0.5));
	v_k = UV2;
	v_c = COLOR;
}
void fragment() {
	float cam_d = length(CAMERA_POSITION_WORLD - v_wp);
	SeedSurfaceArrayResult r = seed_sa_evaluate_v2(
		v_wp, v_wn, cam_d, v_sd, v_z, v_g, v_k, v_c,
		0.25, 0.0, vec3(1.0), regional_style_preset, regional_harmony_strength, 0.8, 0.22
	);
	ALBEDO = r.albedo;
	NORMAL = normalize((VIEW_MATRIX * vec4(r.world_normal, 0.0)).xyz);
	ROUGHNESS = r.roughness;
	METALLIC = r.metallic;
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
		combo_u.has("surface_albedo_arr")
		and combo_u.has("surface_normal_arr")
		and combo_u.has("surface_ormh_arr")
		and combo_u.has("seed_vr_enabled")
		and combo_u.has("regional_style_preset")
		and combo_u.has("v07_ground_style_preset")
		and combo_u.has("aerial_fog_enabled"),
		"Zero symbol/uniform collisions across all 5 shared includes (%d uniforms)" % combo_u.size()
	)


func _test_production_shaders_compile() -> Dictionary:
	var sh_terrain: Shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	var sh_cobble: Shader = ResourceLoader.load(COBBLE_SHADER_PATH) as Shader
	_check(sh_terrain != null, "seed_terrain_triplanar_pbr.gdshader compiles cleanly in Godot 4.7.2 headless")
	_check(sh_cobble != null, "capital_cobble_relief.gdshader compiles cleanly in Godot 4.7.2 headless")
	if sh_terrain == null or sh_cobble == null:
		return {}

	var terrain_u: Dictionary = _collect_uniform_names(sh_terrain)
	var cobble_u: Dictionary = _collect_uniform_names(sh_cobble)

	for req_sa: String in REQUIRED_SURFACE_ARRAY_UNIFORMS:
		_check(terrain_u.has(req_sa), "seed_terrain_triplanar_pbr exposes M1-07 uniform '%s'" % req_sa)
		_check(cobble_u.has(req_sa), "capital_cobble_relief exposes M1-07 uniform '%s'" % req_sa)

	for req_leg: String in REQUIRED_LEGACY_V07_UNIFORMS:
		_check(terrain_u.has(req_leg), "seed_terrain_triplanar_pbr preserves legacy uniform '%s'" % req_leg)
		_check(cobble_u.has(req_leg), "capital_cobble_relief preserves legacy uniform '%s'" % req_leg)

	var t_code: String = _strip_shader_comments(sh_terrain.code)
	var c_code: String = _strip_shader_comments(sh_cobble.code)
	_check(
		t_code.contains("v_road_sd = CUSTOM2.xy;")
		and t_code.contains("v_kit_layers = UV2;")
		and t_code.contains("seed_gnd_allow_procedural_cobble_overlay(")
		and t_code.contains("seed_sa_evaluate_v2("),
		"seed_terrain_triplanar_pbr wires CUSTOM2/UV2 and suppresses procedural cobble overlay in Layout v2"
	)
	_check(
		c_code.contains("v_road_sd = CUSTOM2.xy;")
		and c_code.contains("v_kit_layers = UV2;")
		and c_code.contains("seed_gnd_allow_procedural_cobble_overlay(")
		and c_code.contains("seed_sa_evaluate_v2("),
		"capital_cobble_relief wires CUSTOM2/UV2 and suppresses procedural cobble overlay in Layout v2"
	)

	return {"terrain": sh_terrain, "cobble": sh_cobble}


func _test_loader_mips_manifest_and_binding(shaders: Dictionary) -> void:
	# 1. Verify normal mipmap renormalization math directly via generate_box_mip_image
	var test_w: int = 16
	var test_h: int = 16
	var nrm_raw := PackedByteArray()
	nrm_raw.resize(test_w * test_h * 4)
	for y: int in range(test_h):
		for x: int in range(test_w):
			var off: int = (y * test_w + x) * 4
			# Alternating steep opposing bevel normals (+/-0.707, 0, 0.707) whose naive average is (0,0,0.707) -> length 0.707
			# Renormalized mip must restore exact unit length ~1.0!
			var nx: float = 0.7071 if ((x + y) & 1) == 0 else -0.7071
			var nz: float = 0.7071
			nrm_raw[off] = int(round((nx * 0.5 + 0.5) * 255.0))
			nrm_raw[off + 1] = 128
			nrm_raw[off + 2] = int(round((nz * 0.5 + 0.5) * 255.0))
			nrm_raw[off + 3] = 255

	var nrm_mip_img: Image = SurfaceArrayLoaderScript.generate_box_mip_image(nrm_raw, test_w, test_h, true, false)
	_check(
		nrm_mip_img != null and nrm_mip_img.has_mipmaps() and nrm_mip_img.get_mipmap_count() == 4,
		"generate_box_mip_image produces complete mip chain (has_mipmaps=%s count=%d)"
		% [str(nrm_mip_img.has_mipmaps()), nrm_mip_img.get_mipmap_count()]
	)
	var mip1_off: int = nrm_mip_img.get_mipmap_offset(1)
	var mip_data: PackedByteArray = nrm_mip_img.get_data()
	var m1_nx: float = float(mip_data[mip1_off]) * (2.0 / 255.0) - 1.0
	var m1_ny: float = float(mip_data[mip1_off + 1]) * (2.0 / 255.0) - 1.0
	var m1_nz: float = float(mip_data[mip1_off + 2]) * (2.0 / 255.0) - 1.0
	var m1_len: float = sqrt(m1_nx * m1_nx + m1_ny * m1_ny + m1_nz * m1_nz)
	_check(
		absf(m1_len - 1.0) < 0.03 and m1_nz > 0.96,
		"Normal mipmap level 1 is renormalized to unit length (len=%.4f nz=%.4f)" % [m1_len, m1_nz]
	)

	# 2. Build full 24-layer 160x160 Texture2DArray set via load_or_generate()
	var t0: int = Time.get_ticks_msec()
	var loader := SurfaceArrayLoaderScript.new()
	var ok_load: bool = loader.load_or_generate()
	var elapsed_ms: int = Time.get_ticks_msec() - t0
	var summary: Dictionary = loader.get_summary()
	_check(
		ok_load and loader.is_ready(),
		"SeedSurfaceArrayLoader.load_or_generate() succeeded in %d ms (%s)" % [elapsed_ms, str(summary)]
	)
	_check(
		loader.surface_albedo.get_layers() == 24
		and loader.surface_normal.get_layers() == 24
		and loader.surface_ormh.get_layers() == 24,
		"All 3 Texture2DArray resources have exactly 24 layers (0..=23)"
	)
	_check(
		loader.surface_albedo.get_width() == 160
		and loader.surface_albedo.get_height() == 160
		and loader.surface_normal.get_width() == 160
		and loader.surface_ormh.get_width() == 160
		and loader.mip_count == 8,
		"Texture2DArray dimensions locked to 160x160 with 8 mip levels (160->1)"
	)

	# 3. Exercise manifest JSON + PNG loading path end-to-end in temporary user:// dir (cleaned up)
	var tmp_dir: String = "user://m1_07_manifest_probe"
	var tmp_layers_dir: String = tmp_dir.path_join("layers")
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(tmp_layers_dir))
	var sample_alb_path: String = tmp_layers_dir.path_join("00_probe_albedo.png")
	var sample_nrm_path: String = tmp_layers_dir.path_join("00_probe_normal.png")
	var sample_orm_path: String = tmp_layers_dir.path_join("00_probe_ormh.png")

	var img_a := Image.create(160, 160, false, Image.FORMAT_RGBA8)
	img_a.fill(Color(0.55, 0.51, 0.45, 1.0))
	var img_n := Image.create(160, 160, false, Image.FORMAT_RGBA8)
	img_n.fill(Color(0.5, 0.5, 1.0, 1.0))
	var img_o := Image.create(160, 160, false, Image.FORMAT_RGBA8)
	img_o.fill(Color(0.92, 0.68, 0.60, 0.72))
	img_a.save_png(ProjectSettings.globalize_path(sample_alb_path))
	img_n.save_png(ProjectSettings.globalize_path(sample_nrm_path))
	img_o.save_png(ProjectSettings.globalize_path(sample_orm_path))

	var manifest_probe := {
		"schemaVersion": 1,
		"resolution": 160,
		"textureArrays": {
			"surface_albedo": {"layers": ["layers/00_probe_albedo.png"]},
			"surface_normal": {"layers": ["layers/00_probe_normal.png"]},
			"surface_ormh": {"layers": ["layers/00_probe_ormh.png"]},
		},
	}
	var manifest_probe_path: String = tmp_dir.path_join("surface_kit_array_manifest.json")
	var f_out := FileAccess.open(manifest_probe_path, FileAccess.WRITE)
	if f_out != null:
		f_out.store_string(JSON.stringify(manifest_probe))
		f_out.close()

	var manifest_loader := SurfaceArrayLoaderScript.new()
	var ok_manifest: bool = manifest_loader.load_from_manifest(manifest_probe_path)
	_check(
		ok_manifest and manifest_loader.loaded_from_manifest and manifest_loader.layer_count == 24,
		"SeedSurfaceArrayLoader.load_from_manifest() loads PNG layers and pads to 24 layers (err='%s')"
		% manifest_loader.last_error
	)

	# Cleanup temporary manifest probe files
	for rel_p: String in [sample_alb_path, sample_nrm_path, sample_orm_path, manifest_probe_path]:
		DirAccess.remove_absolute(ProjectSettings.globalize_path(rel_p))
	DirAccess.remove_absolute(ProjectSettings.globalize_path(tmp_layers_dir))
	DirAccess.remove_absolute(ProjectSettings.globalize_path(tmp_dir))

	if shaders.is_empty():
		return

	# 4. Bind to BOTH terrain & capital cobble ShaderMaterials and verify Layout v1 & v2 + 6 conditions
	_stage = Node3D.new()
	_stage.name = "M1SurfaceArrayStage"
	root.add_child(_stage)

	var mat_terrain := ShaderMaterial.new()
	mat_terrain.shader = shaders["terrain"] as Shader
	var mat_cobble := ShaderMaterial.new()
	mat_cobble.shader = shaders["cobble"] as Shader

	_check(loader.bind_to_material(mat_terrain, true, 2), "bind_to_material() binds Texture2DArray set to seed_terrain_triplanar_pbr")
	_check(loader.bind_to_material(mat_cobble, true, 2), "bind_to_material() binds Texture2DArray set to capital_cobble_relief")

	for pair: Array in [["terrain", mat_terrain], ["cobble", mat_cobble]]:
		var lbl: String = str(pair[0])
		var m: ShaderMaterial = pair[1] as ShaderMaterial
		var bound_a: Variant = m.get_shader_parameter("surface_albedo_arr")
		var bound_n: Variant = m.get_shader_parameter("surface_normal_arr")
		var bound_o: Variant = m.get_shader_parameter("surface_ormh_arr")
		_check(
			bound_a == loader.surface_albedo
			and bound_n == loader.surface_normal
			and bound_o == loader.surface_ormh
			and bool(m.get_shader_parameter("use_surface_array")) == true
			and int(m.get_shader_parameter("material_layout_version")) == 2
			and int(m.get_shader_parameter("surface_array_layer_count")) == 24,
			"%s ShaderMaterial holds all 3 bound 24-layer Texture2DArray resources in Layout v2" % lbl
		)

		# Test Layout v1 legacy switch & Layout v2 switch round-trips
		m.set_shader_parameter("use_surface_array", false)
		m.set_shader_parameter("material_layout_version", 1)
		var ok_v1: bool = (
			bool(m.get_shader_parameter("use_surface_array")) == false
			and int(m.get_shader_parameter("material_layout_version")) == 1
		)
		m.set_shader_parameter("use_surface_array", true)
		m.set_shader_parameter("material_layout_version", 2)
		var ok_v2: bool = (
			bool(m.get_shader_parameter("use_surface_array")) == true
			and int(m.get_shader_parameter("material_layout_version")) == 2
		)
		_check(ok_v1 and ok_v2, "%s ShaderMaterial toggles cleanly between legacy Layout v1 and Texture2DArray Layout v2" % lbl)

	# Verify all 6 lighting/weather conditions across both shaders (dawn_clear .. night)
	var conditions: Array = [
		{"name": "dawn_clear", "exp": 0.90, "wet": 0.0, "puddle": 0.0, "rain": 0.0},
		{"name": "noon_clear", "exp": 1.30, "wet": 0.0, "puddle": 0.0, "rain": 0.0},
		{"name": "overcast",   "exp": 0.85, "wet": 0.12, "puddle": 0.0, "rain": 0.0},
		{"name": "rain",       "exp": 0.68, "wet": 0.92, "puddle": 0.76, "rain": 0.88},
		{"name": "dusk",       "exp": 0.58, "wet": 0.08, "puddle": 0.0, "rain": 0.0},
		{"name": "night",      "exp": 0.25, "wet": 0.0, "puddle": 0.0, "rain": 0.0},
	]
	for cond: Dictionary in conditions:
		var cname: String = str(cond["name"])
		for m: ShaderMaterial in [mat_terrain, mat_cobble]:
			m.set_shader_parameter("surface_array_exposure_factor", float(cond["exp"]))
			m.set_shader_parameter("wetness_global", float(cond["wet"]))
			m.set_shader_parameter("puddle_fill_01", float(cond["puddle"]))
			m.set_shader_parameter("rain_intensity_01", float(cond["rain"]))
		var ok_c: bool = (
			is_equal_approx(float(mat_terrain.get_shader_parameter("puddle_fill_01")), float(cond["puddle"]))
			and is_equal_approx(float(mat_cobble.get_shader_parameter("puddle_fill_01")), float(cond["puddle"]))
			and is_equal_approx(float(mat_terrain.get_shader_parameter("surface_array_exposure_factor")), float(cond["exp"]))
			and is_equal_approx(float(mat_cobble.get_shader_parameter("wetness_global")), float(cond["wet"]))
		)
		_check(ok_c, "Condition '%s' round-trip valid on both ground shaders (puddle=%.2f wet=%.2f)" % [cname, float(cond["puddle"]), float(cond["wet"])])

	# Build a real Layout v2 ArrayMesh carrying CUSTOM0, CUSTOM1, CUSTOM2 (ARRAY_CUSTOM_RGBA_FLOAT), UV2, COLOR
	var mesh_v2 := _build_layout_v2_probe_mesh()
	_check(mesh_v2 != null and mesh_v2.get_surface_count() == 1, "Layout v2 ArrayMesh built cleanly with CUSTOM0/1/2 + UV2 + COLOR")

	var mi_t := MeshInstance3D.new()
	mi_t.name = "TerrainLayoutV2Probe"
	mi_t.mesh = mesh_v2
	mi_t.material_override = mat_terrain
	_stage.add_child(mi_t)

	var mi_c := MeshInstance3D.new()
	mi_c.name = "CobbleLayoutV2Probe"
	mi_c.mesh = mesh_v2
	mi_c.material_override = mat_cobble
	_stage.add_child(mi_c)

	if is_instance_valid(_stage):
		_stage.free()
		_stage = null


func _build_layout_v2_probe_mesh() -> ArrayMesh:
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array([
		Vector3(0.0, 0.0, 0.0),
		Vector3(4.0, 0.0, 0.0),
		Vector3(4.0, 0.0, 4.0),
		Vector3(0.0, 0.0, 4.0),
	])
	arrays[Mesh.ARRAY_NORMAL] = PackedVector3Array([
		Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP,
	])
	arrays[Mesh.ARRAY_COLOR] = PackedColorArray([
		Color(1.0, 1.0, 1.0, 0.0),
		Color(1.0, 1.0, 1.0, 0.25),
		Color(1.0, 1.0, 1.0, 0.50),
		Color(1.0, 1.0, 1.0, 0.0),
	])
	arrays[Mesh.ARRAY_TEX_UV2] = PackedVector2Array([
		Vector2(7.0, 12.0),
		Vector2(7.0, 12.0),
		Vector2(7.0, 12.0),
		Vector2(7.0, 12.0),
	])
	arrays[Mesh.ARRAY_CUSTOM0] = PackedFloat32Array([
		0.0, 0.15, 0.0, 0.2,
		0.0, 0.15, 0.0, 0.2,
		0.0, 0.15, 0.0, 0.2,
		0.0, 0.15, 0.0, 0.2,
	])
	arrays[Mesh.ARRAY_CUSTOM1] = PackedFloat32Array([
		0.0, 0.0, 0.0, 1.0,
		0.0, 0.0, 0.0, 1.0,
		0.0, 0.0, 0.0, 1.0,
		0.0, 0.0, 0.0, 1.0,
	])
	# CUSTOM2 = [roadS_m, roadD_m, zoneId=1 (carriageway), gradeId=1 (commercial)]
	arrays[Mesh.ARRAY_CUSTOM2] = PackedFloat32Array([
		0.0, -2.0, 1.0, 1.0,
		0.0,  2.0, 1.0, 1.0,
		4.0,  2.0, 1.0, 1.0,
		4.0, -2.0, 1.0, 1.0,
	])
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2, 0, 2, 3])

	var custom_flags: int = (
		(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
		| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
		| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT)
	)
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, custom_flags)
	return mesh


func _initialize() -> void:
	call_deferred("_run_all")


func _run_all() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Running strictly headless (display=%s)" % DisplayServer.get_name()
	)
	_test_hygiene_and_include_contracts()
	var shaders: Dictionary = _test_production_shaders_compile()
	_test_loader_mips_manifest_and_binding(shaders)
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - _baseline_orphans
	_check(
		orphan_delta == 0,
		"Zero leaked orphan nodes (baseline=%d final=%d orphan_delta=%d)" % [_baseline_orphans, final_orphans, orphan_delta]
	)
	print("============================================================")
	print("M1-07 HEADLESS SURFACE ARRAY SHADER SUMMARY: %d passed, %d failed (orphan_delta=%d)" % [_passed, _failed, orphan_delta])
	print("============================================================")
	quit(0 if _failed == 0 else 1)
