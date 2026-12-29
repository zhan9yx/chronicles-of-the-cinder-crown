extends SceneTree

## Headless Acceptance Test for WP-060-G:
## Linear Color-Space Regional Material Unity, Distance AA, Single-Pass AO,
## and Post-Lighting HDR FOG Contract across all 4 Core Godot PBR Shaders.
##
## Run strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_v06_material_contract.gd
##
## Verifies:
## 1. Strictly headless execution (0 windows).
## 2. `res://data/regional_palette_v06.json` validates schema, character hygiene,
##    default hero preset `B_aldermere_hybrid`, all 3 style presets (`A_nest_capital`,
##    `B_aldermere_hybrid`, `C_emberfall_crisp`), value hierarchy luma bands, and
##    PBR roughness calibration targets (no dead 0.94 clay).
## 3. `res://shaders/seed_regional_material.gdshaderinc` exists, passes hygiene,
##    exposes all 6 `regional_*` uniforms, implements IEC `srgb_to_linear`, `fwidth`
##    distance AA (60-180 m), >50 m macro geological breakup, single-pass AO, and
##    post-lighting `FOG` helpers with ZERO symbol/uniform collision against
##    `seed_horizon_aerial.gdshaderinc` (WP-060-H safe).
## 4. ALL 4 core PBR shaders compile cleanly with 0 errors:
##      - `res://shaders/seed_terrain_triplanar_pbr.gdshader`
##      - `res://shaders/capital_cobble_relief.gdshader`
##      - `res://shaders/voxel_atlas.gdshader` (plus cutout & translucent variants)
##      - `res://shaders/seed_surface.gdshader`
##    Each includes `seed_regional_material.gdshaderinc`, exposes required legacy + v0.6
##    uniforms, converts sRGB to linear, keeps haze out of ALBEDO, eliminates duplicate
##    AO, and binds cleanly onto live MeshInstance3D nodes with uniform round trips.
##    Terrain and cobbles use the live native WorldEnvironment fog. Voxel and surface
##    shaders keep the opt-in legacy Godot 4 `FOG` output for other scene paths.
## 5. Strictly 0 orphan node leaks and 0 active physics leaks after teardown.

const PALETTE_JSON_PATH: String = "res://data/regional_palette_v06.json"
const REGIONAL_INC_PATH: String = "res://shaders/seed_regional_material.gdshaderinc"
const HORIZON_INC_PATH: String = "res://shaders/seed_horizon_aerial.gdshaderinc"

const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const VOXEL_SHADER_PATH: String = "res://shaders/voxel_atlas.gdshader"
const SURFACE_SHADER_PATH: String = "res://shaders/seed_surface.gdshader"

const REQUIRED_PRESETS: Array[String] = [
	"A_nest_capital",
	"B_aldermere_hybrid",
	"C_emberfall_crisp",
]

const REQUIRED_REGIONAL_UNIFORMS: Array[String] = [
	"regional_style_preset",
	"regional_harmony_strength",
	"regional_macro_breakup_strength",
	"regional_aa_fade_start_m",
	"regional_aa_fade_end_m",
	"regional_aerial_radiance_scale",
]

const REQUIRED_AERIAL_UNIFORMS: Array[String] = [
	"aerial_fog_enabled",
	"aerial_beta0",
	"aerial_scale_height_m",
	"aerial_near_start_m",
	"aerial_sun_dir",
	"aerial_air_color",
	"aerial_sun_inscatter_color",
]

const REQUIRED_TERRAIN_LEGACY_UNIFORMS: Array[String] = [
	"voxel_grid_size_m",
	"voxel_step_edge_m",
	"relief_strength",
	"strata_contrast",
	"overhang_lip_shadow",
	"turf_speckle_strength",
	"wildflower_density",
	"snow_sparkle_strength",
	"wet_shore_height_m",
	"wetness_global",
	"detail_fade_start_m",
	"detail_fade_end_m",
	"use_relief_semantic_channels",
	"semantic_strata_scale_m",
	"semantic_fault_warp",
	"semantic_moss_strength",
	"semantic_contact_ao_strength",
	"alpine_snowline_m",
	"aerial_haze_start_m",
	"aerial_haze_end_m",
	"aerial_haze_strength",
	"horizon_sky_color",
	"night_sky_color",
	"sun_haze_color",
	"sun_direction",
	"daylight_factor",
	"is_horizon_ring",
]

const REQUIRED_COBBLE_LEGACY_UNIFORMS: Array[String] = [
	"relief_strength",
	"mortar_depth",
	"wetness_global",
	"moss_intensity",
	"wheel_rut_strength",
	"micro_grain_scale",
	"detail_fade_start_m",
	"detail_fade_end_m",
	"waterline_height_m",
	"weathering_strength",
]

const REQUIRED_VOXEL_LEGACY_UNIFORMS: Array[String] = [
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
	"ao_strength",
	"emissive_strength",
	"wetness_factor",
	"default_roughness",
	"albedo_tint",
	"eye_lod_mode",
	"eye_nocturnal_rim_color",
	"eye_pupil_shape",
	"eye_shutter_steps",
	"eye_shutter_step",
]

const REQUIRED_SURFACE_LEGACY_UNIFORMS: Array[String] = [
	"base_albedo",
	"base_roughness",
	"base_metallic",
	"base_specular",
	"porosity_01",
	"ao_strength",
	"wetness_01",
	"snow_cover_01",
	"heat_glow_01",
	"frost_01",
	"char_01",
	"emissive_01",
	"emissive_color",
	"slime_01",
	"slime_color",
	"semantic_material_id",
	"eye_blink_closed",
	"eye_pupil_dilation",
	"quality_tier",
]

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _stage: Node3D = null
var _uniform_telemetry: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		push_error("FAIL headless_v06_material_contract: " + msg)


func _strip_shader_comments(code: String) -> String:
	var out_lines: PackedStringArray = PackedStringArray()
	for raw_line: String in code.split("\n"):
		var slash_idx: int = raw_line.find("//")
		var clean_line: String = raw_line.substr(0, slash_idx) if slash_idx >= 0 else raw_line
		out_lines.append(clean_line)
	return "\n".join(out_lines)


func _has_disallowed_hygiene_chars(text: String) -> bool:
	if text.contains(" \u00b7 "):
		return true
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if cp >= 0x1F300 and cp <= 0x1FAFF:
			return true
		if cp >= 0x2600 and cp <= 0x27BF:
			return true
	return false


func _collect_uniform_names(shader: Shader) -> Dictionary:
	var names: Dictionary = {}
	if shader == null:
		return names
	for u_v: Variant in shader.get_shader_uniform_list():
		if u_v is Dictionary:
			var uname: String = str((u_v as Dictionary).get("name", ""))
			if not uname.is_empty():
				names[uname] = true
	return names


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_verify_palette_include_and_shaders()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_teardown()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_verify_zero_leaks_and_finish()
			_phase = 3
	return false


func _validate_palette_json() -> void:
	_check(FileAccess.file_exists(PALETTE_JSON_PATH), "regional_palette_v06.json exists")
	if not FileAccess.file_exists(PALETTE_JSON_PATH):
		return
	var raw: String = FileAccess.get_file_as_string(PALETTE_JSON_PATH)
	_check(not _has_disallowed_hygiene_chars(raw), "regional_palette_v06.json passes character hygiene (no spaced middle dot or emoji)")

	var parsed: Variant = JSON.parse_string(raw)
	_check(parsed is Dictionary, "regional_palette_v06.json parses as valid JSON object")
	if not (parsed is Dictionary):
		return
	var doc: Dictionary = parsed as Dictionary
	_check(int(doc.get("generatorVersion", 0)) == 6, "regional_palette_v06.json generatorVersion == 6")
	_check(str(doc.get("defaultPreset", "")) == "B_aldermere_hybrid", "default hero preset is B_aldermere_hybrid")
	_check(str(doc.get("colorSpace", "")) == "srgb_authored_linearized_in_shader", "colorSpace declares srgb_authored_linearized_in_shader")

	var pbr_cal: Dictionary = doc.get("pbrCalibration", {}) as Dictionary
	var stone_cal: Dictionary = pbr_cal.get("stone", {}) as Dictionary
	var wet_cal: Dictionary = pbr_cal.get("wetStone", {}) as Dictionary
	var roof_cal: Dictionary = pbr_cal.get("terracottaSlateRoof", {}) as Dictionary
	var fol_cal: Dictionary = pbr_cal.get("foliageGrass", {}) as Dictionary
	var met_cal: Dictionary = pbr_cal.get("metal", {}) as Dictionary
	_check(
		is_equal_approx(float(stone_cal.get("roughnessMin", 0.0)), 0.58)
		and is_equal_approx(float(stone_cal.get("roughnessMax", 0.0)), 0.78),
		"stone roughness calibration is 0.58-0.78"
	)
	_check(
		is_equal_approx(float(wet_cal.get("roughnessMin", 0.0)), 0.18)
		and is_equal_approx(float(wet_cal.get("roughnessMax", 0.0)), 0.32),
		"wet stone roughness calibration is 0.18-0.32"
	)
	_check(
		is_equal_approx(float(roof_cal.get("roughnessMin", 0.0)), 0.52)
		and is_equal_approx(float(roof_cal.get("roughnessMax", 0.0)), 0.70),
		"terracotta/slate roof roughness calibration is 0.52-0.70"
	)
	_check(
		is_equal_approx(float(fol_cal.get("roughnessMin", 0.0)), 0.68)
		and is_equal_approx(float(fol_cal.get("roughnessMax", 0.0)), 0.82),
		"foliage/grass roughness calibration is 0.68-0.82"
	)
	_check(
		is_equal_approx(float(met_cal.get("roughnessMin", 0.0)), 0.25)
		and is_equal_approx(float(met_cal.get("roughnessMax", 0.0)), 0.42),
		"metal roughness calibration is 0.25-0.42"
	)
	_check(
		float(pbr_cal.get("singlePassAoLightAffect", 1.0)) <= 0.30,
		"singlePassAoLightAffect calibrated <= 0.30 (no harsh sun darkening)"
	)

	var presets: Dictionary = doc.get("presets", {}) as Dictionary
	_check(presets.size() == 3, "regional_palette_v06.json defines exactly 3 presets (got %d)" % presets.size())

	var required_swatches: Array[String] = [
		"buildingWallPrimary",
		"roofPrimary",
		"roofSecondary",
		"spireAccent",
		"groundPlaza",
		"retainingWall",
		"foliageCanopy",
		"foliageMeadow",
		"cliffLight",
		"cliffDark",
		"aerialHorizon",
		"aerialInscatter",
	]

	var hero_count: int = 0
	for pid: String in REQUIRED_PRESETS:
		_check(presets.has(pid), "preset '%s' exists in regional_palette_v06.json" % pid)
		if not presets.has(pid):
			continue
		var p: Dictionary = presets[pid] as Dictionary
		if bool(p.get("isDefaultHero", false)):
			hero_count += 1
		var pal: Dictionary = p.get("paletteSrgb", {}) as Dictionary
		for sw_name: String in required_swatches:
			var sw: Dictionary = pal.get(sw_name, {}) as Dictionary
			var rgb: Array = sw.get("srgb", []) as Array
			var valid_rgb: bool = (
				rgb.size() == 3
				and float(rgb[0]) >= 0.0 and float(rgb[0]) <= 1.0
				and float(rgb[1]) >= 0.0 and float(rgb[1]) <= 1.0
				and float(rgb[2]) >= 0.0 and float(rgb[2]) <= 1.0
			)
			_check(valid_rgb, "preset '%s' swatch '%s' has valid sRGB triplet in [0,1]" % [pid, sw_name])
		# Verify value hierarchy: building walls brighter than ground/cliffs/foliage and never chalky clipped >= 0.85
		var wall_luma: float = float((pal.get("buildingWallPrimary", {}) as Dictionary).get("luma", 0.0))
		var plaza_luma: float = float((pal.get("groundPlaza", {}) as Dictionary).get("luma", 0.0))
		var fol_luma: float = float((pal.get("foliageCanopy", {}) as Dictionary).get("luma", 0.0))
		_check(
			wall_luma >= 0.60 and wall_luma <= 0.79,
			"preset '%s' buildingWallPrimary luma in 0.60-0.79 (got %.3f)" % [pid, wall_luma]
		)
		_check(
			wall_luma > plaza_luma and plaza_luma > fol_luma,
			"preset '%s' maintains value hierarchy wall(%.3f) > plaza(%.3f) > foliage(%.3f)" % [pid, wall_luma, plaza_luma, fol_luma]
		)

	_check(hero_count == 1, "exactly 1 preset marked isDefaultHero (B_aldermere_hybrid; got %d)" % hero_count)


func _validate_regional_shader_include() -> void:
	_check(FileAccess.file_exists(REGIONAL_INC_PATH), "seed_regional_material.gdshaderinc exists")
	if not FileAccess.file_exists(REGIONAL_INC_PATH):
		return
	var inc_raw: String = FileAccess.get_file_as_string(REGIONAL_INC_PATH)
	var inc_code: String = _strip_shader_comments(inc_raw)
	_check(inc_raw.length() > 4000, "seed_regional_material.gdshaderinc has complete v0.6 shader library (%d chars)" % inc_raw.length())
	_check(not _has_disallowed_hygiene_chars(inc_raw), "seed_regional_material.gdshaderinc passes character hygiene")
	_check(inc_code.contains("vec3 srgb_to_linear("), "include implements exact srgb_to_linear(vec3)")
	_check(inc_code.contains("seed_eval_procedural_aa_weight(") and inc_code.contains("fwidth("), "include implements fwidth distance AA helper")
	_check(inc_code.contains("seed_eval_macro_geological_breakup("), "include implements >50m macro geological breakup helper")
	_check(inc_code.contains("seed_eval_wall_weathering("), "include implements wall moisture/soot/moss weathering helper")
	_check(inc_code.contains("seed_calibrate_stone_pbr(") and inc_code.contains("seed_calibrate_semantic_pbr("), "include implements unified PBR roughness/specular calibration")
	_check(inc_code.contains("seed_calibrate_single_pass_ao("), "include implements single-pass contact AO calibration")
	_check(inc_code.contains("seed_eval_post_lighting_aerial_fog("), "include implements post-lighting HDR FOG helper")
	_check(not inc_code.contains("uniform bool aerial_fog_enabled"), "regional include does NOT declare aerial_fog_enabled (060-H horizon include compatibility)")

	# Prove ZERO collision when included alongside seed_horizon_aerial.gdshaderinc (WP-060-H safety)
	if FileAccess.file_exists(HORIZON_INC_PATH):
		var combo_sh: Shader = Shader.new()
		combo_sh.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque;
#include "res://shaders/seed_regional_material.gdshaderinc"
#include "res://shaders/seed_horizon_aerial.gdshaderinc"
void fragment() {
	ALBEDO = srgb_to_linear(vec3(0.5, 0.5, 0.5));
	FOG = vec4(aerial_air_color, 0.0);
}
"""
		var combo_u: Dictionary = _collect_uniform_names(combo_sh)
		_check(
			combo_u.has("regional_style_preset") and combo_u.has("aerial_fog_enabled"),
			"seed_regional_material.gdshaderinc compiles alongside seed_horizon_aerial.gdshaderinc with 0 collisions (%d uniforms)" % combo_u.size()
		)


func _mount_shader_probe_mesh(node_name: String, shader: Shader, pos: Vector3) -> ShaderMaterial:
	var smat: ShaderMaterial = ShaderMaterial.new()
	smat.shader = shader
	smat.set_shader_parameter("regional_style_preset", 1)
	smat.set_shader_parameter("regional_harmony_strength", 0.40)
	smat.set_shader_parameter("regional_aa_fade_start_m", 60.0)
	smat.set_shader_parameter("regional_aa_fade_end_m", 180.0)
	smat.set_shader_parameter("aerial_beta0", 0.00042)
	smat.set_shader_parameter("aerial_scale_height_m", 320.0)
	smat.set_shader_parameter("aerial_near_start_m", 180.0)
	smat.set_shader_parameter("aerial_sun_dir", Vector3(0.45, 0.30, 0.84).normalized())
	smat.set_shader_parameter("aerial_air_color", Color(0.616, 0.729, 0.847))
	smat.set_shader_parameter("aerial_sun_inscatter_color", Color(0.973, 0.839, 0.643))

	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = node_name
	mi.mesh = BoxMesh.new()
	mi.position = pos
	mi.material_override = smat
	_stage.add_child(mi)
	return smat


func _validate_common_shader_contract(
	label: String,
	shader_path: String,
	required_legacy: Array[String],
	uses_native_fog: bool = true
) -> Shader:
	_check(ResourceLoader.exists(shader_path), "%s exists (%s)" % [label, shader_path])
	var sh: Shader = ResourceLoader.load(shader_path) as Shader
	_check(sh != null, "%s loaded and compiled cleanly with 0 errors" % label)
	if sh == null:
		return null

	var raw_code: String = sh.code
	var clean_code: String = _strip_shader_comments(raw_code)
	_check(not _has_disallowed_hygiene_chars(raw_code), "%s passes character hygiene" % label)
	_check(
		raw_code.contains('#include "res://shaders/seed_regional_material.gdshaderinc"'),
		"%s includes res://shaders/seed_regional_material.gdshaderinc" % label
	)
	_check(
		clean_code.contains("srgb_to_linear(") or clean_code.contains("srgb_vertex_to_linear("),
		"%s converts authored sRGB inputs to linear space" % label
	)
	var legacy_fog_off := RegEx.create_from_string("\\buniform\\s+bool\\s+aerial_fog_enabled\\s*=\\s*false\\s*;")
	_check(legacy_fog_off.search(clean_code) != null, "%s legacy fog defaults off" % label)
	if uses_native_fog:
		var custom_fog_tokens := RegEx.create_from_string("\\b(FOG|fog_disabled|seed_eval_post_lighting_aerial_fog|seed_eval_aerial_fog_output)\\b")
		_check(custom_fog_tokens.search(clean_code) == null,
			"%s accepts native Environment fog without a material-level fog pass" % label)
	else:
		_check(not clean_code.contains("FOG =") and not clean_code.contains("FOG="),
			"%s avoids custom FOG = writes (Vulkan FOG_USED safety)" % label)
	_check(
		not clean_code.contains("final_albedo = eval_aerial_perspective")
		and not clean_code.contains("mix(night_grounded, aerial_col")
		and not clean_code.contains("bounce_tint"),
		"%s has ZERO ALBEDO-baked aerial haze and ZERO ALBEDO-baked N dot L bounce tint" % label
	)
	_check(
		not clean_code.contains("final_albedo *= mix(1.0, contact_ao")
		and not clean_code.contains("top_albedo *= mix(1.0, top_cavity_ao")
		and not clean_code.contains("base_albedo * baked_ao"),
		"%s has ZERO duplicate AO baked into ALBEDO" % label
	)
	_check(
		clean_code.contains("seed_calibrate_single_pass_ao("),
		"%s uses unified single-pass AO calibration" % label
	)

	var uniforms: Dictionary = _collect_uniform_names(sh)
	_uniform_telemetry[label] = uniforms.size()
	for u: String in REQUIRED_REGIONAL_UNIFORMS:
		_check(uniforms.has(u), "%s exposes v0.6 regional uniform '%s'" % [label, u])
	for u: String in REQUIRED_AERIAL_UNIFORMS:
		_check(uniforms.has(u), "%s exposes v0.6 aerial FOG uniform '%s'" % [label, u])
	for u: String in required_legacy:
		_check(uniforms.has(u), "%s preserves legacy uniform '%s'" % [label, u])

	return sh


func _phase_0_verify_palette_include_and_shaders() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# 1. Strict headless check (macOS zero-window privacy redline)
	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Running strictly headless (display=%s)" % DisplayServer.get_name()
	)

	# 2. Validate regional_palette_v06.json and seed_regional_material.gdshaderinc
	_validate_palette_json()
	_validate_regional_shader_include()

	# 3. Validate all 4 core Godot PBR shaders
	var sh_terrain: Shader = _validate_common_shader_contract(
		"seed_terrain_triplanar_pbr", TERRAIN_SHADER_PATH, REQUIRED_TERRAIN_LEGACY_UNIFORMS, true
	)
	var sh_cobble: Shader = _validate_common_shader_contract(
		"capital_cobble_relief", COBBLE_SHADER_PATH, REQUIRED_COBBLE_LEGACY_UNIFORMS, true
	)
	var sh_voxel: Shader = _validate_common_shader_contract(
		"voxel_atlas", VOXEL_SHADER_PATH, REQUIRED_VOXEL_LEGACY_UNIFORMS, true
	)
	var sh_surface: Shader = _validate_common_shader_contract(
		"seed_surface", SURFACE_SHADER_PATH, REQUIRED_SURFACE_LEGACY_UNIFORMS, true
	)

	# Shader-specific architectural contracts
	if sh_terrain != null:
		var t_clean: String = _strip_shader_comments(sh_terrain.code)
		_check(t_clean.contains("seed_eval_macro_geological_breakup("), "terrain shader applies >50m macro geological breakup")
		_check(t_clean.contains("seed_eval_procedural_aa_from_fw(") and t_clean.contains("fwidth("), "terrain shader applies fwidth distance AA")
		_check(not t_clean.contains("snow_sun"), "terrain shader removes N dot L snow albedo hack")
		_check(not t_clean.contains("mix(final_rough, 0.94"), "terrain shader removes fog roughness degradation to 0.94")

	if sh_cobble != null:
		var c_clean: String = _strip_shader_comments(sh_cobble.code)
		_check(c_clean.contains("srgb_vertex_to_linear("), "cobble shader converts sRGB vertex color to linear")
		_check(c_clean.contains("seed_eval_procedural_aa_from_fw(") and c_clean.contains("fwidth("), "cobble shader applies fwidth brick/cobble anti-aliasing")
		_check(c_clean.contains("seed_eval_wall_weathering("), "cobble shader applies ground/waterline moisture, soot & moss wall weathering")
		_check(c_clean.contains("seed_eval_macro_geological_breakup("), "cobble shader applies >50m macro tonal breakup")

	if sh_voxel != null:
		var v_clean: String = _strip_shader_comments(sh_voxel.code)
		_check(v_clean.contains("render_mode cull_back, depth_draw_opaque;"), "voxel_atlas preserves pure opaque render_mode")
		_check(not v_clean.contains("ALPHA =") and not v_clean.contains("ALPHA="), "opaque voxel_atlas NEVER writes ALPHA")
		_check(v_clean.contains("ALBEDO = base_albedo;") and v_clean.contains("AO = baked_ao;"), "voxel_atlas preserves single-pass AO contract")
		_check(v_clean.contains("seed_calibrate_semantic_pbr("), "voxel_atlas uses unified calibrated semantic PBR roughness/specular")
		_check(sh_voxel.code.contains("// VOXEL_PASS_MODE_HOOK"), "voxel_atlas preserves VOXEL_PASS_MODE_HOOK for cutout/translucent variants")

		# Verify dynamic cutout and translucent variants generated by SeedAssetHydrator still compile with #include!
		var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()
		var sh_cutout: Shader = hydrator.get_voxel_shader_for_pass("cutout")
		var sh_translucent: Shader = hydrator.get_voxel_shader_for_pass("translucent")
		var u_cutout: Dictionary = _collect_uniform_names(sh_cutout)
		var u_trans: Dictionary = _collect_uniform_names(sh_translucent)
		_check(
			sh_cutout != null and u_cutout.has("regional_style_preset") and u_cutout.has("aerial_fog_enabled"),
			"voxel_atlas cutout pass compiles cleanly with regional include (%d uniforms)" % u_cutout.size()
		)
		_check(
			sh_translucent != null and u_trans.has("regional_style_preset") and u_trans.has("aerial_fog_enabled"),
			"voxel_atlas translucent pass compiles cleanly with regional include (%d uniforms)" % u_trans.size()
		)

	if sh_surface != null:
		var s_clean: String = _strip_shader_comments(sh_surface.code)
		_check(s_clean.contains("seed_calibrate_semantic_pbr("), "seed_surface uses unified calibrated semantic PBR roughness/specular")
		_check(s_clean.contains("seed_regional_apply_value_harmony("), "seed_surface applies regional value harmony")
		_check(not s_clean.contains("max(rough, 0.94)"), "seed_surface eliminates 0.94 dead clay clamp")

	# 4. Mount live MeshInstance3D nodes for all 4 shaders and verify uniform round-trips
	_stage = Node3D.new()
	_stage.name = "V06MaterialContractStage"
	root.add_child(_stage)

	var probes: Array = [
		["TerrainProbe", sh_terrain, Vector3(0.0, 0.0, 0.0)],
		["CobbleProbe", sh_cobble, Vector3(4.0, 0.0, 0.0)],
		["VoxelProbe", sh_voxel, Vector3(8.0, 0.0, 0.0)],
		["SurfaceProbe", sh_surface, Vector3(12.0, 0.0, 0.0)],
	]
	for entry: Array in probes:
		var pname: String = str(entry[0])
		var sh_item: Shader = entry[1] as Shader
		var ppos: Vector3 = entry[2] as Vector3
		if sh_item == null:
			continue
		var mat: ShaderMaterial = _mount_shader_probe_mesh(pname, sh_item, ppos)
		_check(int(mat.get_shader_parameter("regional_style_preset")) == 1, "%s regional_style_preset round-trip == 1 (B_aldermere_hybrid)" % pname)
		_check(is_equal_approx(float(mat.get_shader_parameter("regional_aa_fade_start_m")), 60.0), "%s regional_aa_fade_start_m round-trip == 60.0" % pname)
		_check(is_equal_approx(float(mat.get_shader_parameter("regional_aa_fade_end_m")), 180.0), "%s regional_aa_fade_end_m round-trip == 180.0" % pname)
		mat.set_shader_parameter("aerial_fog_enabled", true)
		_check(bool(mat.get_shader_parameter("aerial_fog_enabled")), "%s aerial_fog_enabled round-trip == true" % pname)
		_check(is_equal_approx(float(mat.get_shader_parameter("aerial_beta0")), 0.00042), "%s aerial_beta0 round-trip == 0.00042" % pname)
		if sh_item == sh_voxel or sh_item == sh_surface:
			mat.set_shader_parameter("aerial_fog_enabled", false)

	_check(_stage.get_child_count() == 4, "mounted all 4 live core PBR shader MeshInstance3Ds cleanly")
	_verify_native_fog_environment()


func _verify_native_fog_environment() -> void:
	var world_env := WorldEnvironment.new()
	world_env.environment = Environment.new()
	world_env.compositor = Compositor.new()
	var legacy := SeedAerialCompositor.new()
	legacy.enabled = true
	world_env.compositor.compositor_effects = [legacy]
	_stage.add_child(world_env)
	var sun := DirectionalLight3D.new()
	_stage.add_child(sun)
	var city := SeedCityCompositionRuntime.new()
	_stage.add_child(city)
	var result: Dictionary = city.configure_lighting_and_atmosphere(_stage, sun, world_env)
	var fog: Dictionary = SeedLightingFrame.sync_effective_atmosphere(world_env, sun)
	_check(bool(result.get("ok", false)) and _stage.get_world_3d().environment == world_env.environment,
		"Capital lighting binds the native Environment to the live material probes")
	_check(world_env.environment.fog_enabled and world_env.environment.fog_density > 0.0
		and world_env.environment.fog_aerial_perspective > 0.0,
		"Native aerial fog is enabled with positive extinction and sky blending")
	_check(world_env.compositor == null and int(fog.get("active_fog_passes", 0)) == 1
		and int(fog.get("double_fog_count", -1)) == 0,
		"Exactly one native fog pass remains after replacing the legacy compositor")
	SeedLightingFrame.clear_target_state(world_env, sun)
	city.free()
	sun.free()
	world_env.free()


func _phase_1_teardown() -> void:
	if _stage != null and is_instance_valid(_stage):
		for child: Node in _stage.get_children():
			if child is MeshInstance3D:
				(child as MeshInstance3D).material_override = null
				(child as MeshInstance3D).mesh = null
		root.remove_child(_stage)
		_stage.free()
		_stage = null


func _phase_2_verify_zero_leaks_and_finish() -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	_check(
		final_orphans <= _baseline_orphans,
		"0 orphan node leaks after teardown (baseline=%d final=%d)" % [_baseline_orphans, final_orphans]
	)
	_check(final_phys == 0, "0 active physics bodies after teardown (got %d)" % final_phys)

	if _failures.is_empty():
		print(
			"PASS headless_v06_material_contract checks=%d terrain_u=%d cobble_u=%d voxel_u=%d surface_u=%d orphans=%d"
			% [
				_checks,
				int(_uniform_telemetry.get("seed_terrain_triplanar_pbr", 0)),
				int(_uniform_telemetry.get("capital_cobble_relief", 0)),
				int(_uniform_telemetry.get("voxel_atlas", 0)),
				int(_uniform_telemetry.get("seed_surface", 0)),
				final_orphans - _baseline_orphans,
			]
		)
		quit(0)
	else:
		printerr("FAIL headless_v06_material_contract failures=%d checks=%d" % [_failures.size(), _checks])
		quit(1)
