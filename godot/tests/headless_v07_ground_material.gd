extends SceneTree

## WP-070-P Headless Acceptance Test Suite (`headless_v07_ground_material.gd`).
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_v07_ground_material.gd
##
## Verifies:
## 1. Strict headless mode + character hygiene across all WP-070-P shaders & scripts.
## 2. `res://shaders/seed_ground_material_v07.gdshaderinc` compiles standalone AND alongside
##    `seed_regional_material.gdshaderinc` and `seed_horizon_aerial.gdshaderinc` (0 collisions).
## 3. BOTH `seed_terrain_triplanar_pbr.gdshader` and `capital_cobble_relief.gdshader` compile
##    cleanly in Godot 4.7, include `seed_ground_material_v07.gdshaderinc`, preserve ALL legacy
##    and v0.6 uniforms, expose all 39 v0.7 shared uniforms, keep WP-070-H CUSTOM0/CUSTOM1
##    canonical channel decoding locked, and enforce separate single-pass AO (no ALBEDO AO).
## 4. `SeedGroundMaterialBinding.bind_ground_cover(material, packet)` works across all 3 Market
##    presets (`A_precision_flagstone`, `B_weathered_cobble_moss`, `C_rough_stone_earth`) with
##    zero residual drift across `A -> B -> C -> A` switches, and returns `ERR_INVALID_PARAMETER`
##    atomically (zero uniform corruption) on malformed packets.
## 5. Cross-shader stone scale parity across terrain vs plaza/street vs foundation/retaining-wall
##    uniforms (`scale_ratio == 1.0`, zero sudden scale jump).
## 6. High-pass macro-detrended 1-8 m period 2D spatial autocorrelation diagnostic proving
##    stochastic anti-tiling synthesis breaks single periodic repeating blocks across all 3 presets
##    vs a naive periodic tiling control.
## 7. `orphan_delta == 0` and `root_delta == 0` after teardown.

const GROUND_INC_PATH: String = "res://shaders/seed_ground_material_v07.gdshaderinc"
const REGIONAL_INC_PATH: String = "res://shaders/seed_regional_material.gdshaderinc"
const HORIZON_INC_PATH: String = "res://shaders/seed_horizon_aerial.gdshaderinc"
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const BINDING_SCRIPT_PATH: String = "res://scripts/seed_ground_material_binding.gd"
const SELF_TEST_PATH: String = "res://tests/headless_v07_ground_material.gd"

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
	"regional_style_preset",
	"regional_harmony_strength",
	"regional_macro_breakup_strength",
	"aerial_fog_enabled",
	"aerial_beta0",
	"aerial_scale_height_m",
	"aerial_near_start_m",
	"aerial_sun_dir",
	"aerial_air_color",
	"aerial_sun_inscatter_color",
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
	"regional_style_preset",
	"regional_harmony_strength",
	"regional_macro_breakup_strength",
	"aerial_fog_enabled",
	"aerial_beta0",
	"aerial_scale_height_m",
	"aerial_near_start_m",
	"aerial_sun_dir",
	"aerial_air_color",
	"aerial_sun_inscatter_color",
	"night_sky_color",
	"daylight_factor",
]

var _has_run: bool = false
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()
var _tiling_summary: Array[String] = []


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] ", msg)


func _strip_shader_comments(code: String) -> String:
	var out_lines := PackedStringArray()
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


func _collect_uniforms(shader: Shader) -> Dictionary:
	var out: Dictionary = {}
	if shader == null:
		return out
	for u_v: Variant in shader.get_shader_uniform_list():
		if u_v is Dictionary:
			var uname: String = str((u_v as Dictionary).get("name", ""))
			if not uname.is_empty():
				out[uname] = true
	return out


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_children_before: int = root.get_child_count()

	_expect(
		DisplayServer.get_name().to_lower() == "headless",
		"Running strictly headless (display=%s)" % DisplayServer.get_name()
	)

	_test_hygiene_and_shader_include_compilation()
	var shaders: Dictionary = _test_terrain_and_cobble_shader_unification()
	var terrain_sh: Shader = shaders.get("terrain", null) as Shader
	var cobble_sh: Shader = shaders.get("cobble", null) as Shader
	if terrain_sh != null and cobble_sh != null:
		_test_binding_presets_and_zero_residual_switching(terrain_sh, cobble_sh)
		_test_malformed_packet_rejection_and_atomicity(terrain_sh, cobble_sh)
		_test_cross_shader_stone_scale_parity(terrain_sh, cobble_sh)
	_test_1_to_8m_spatial_autocorrelation_diagnostics()

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	var root_delta: int = root.get_child_count() - root_children_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print(
			"PASS headless_v07_ground_material checks=%d orphan_delta=%d tiling=[%s]"
			% [_checks_passed, orphan_delta, "; ".join(_tiling_summary)]
		)
		quit(0)
	else:
		printerr(
			"FAIL headless_v07_ground_material passed=%d failed=%d orphan_delta=%d"
			% [_checks_passed, _failures.size(), orphan_delta]
		)
		quit(1)
	return false


# ------------------------------------------------------------------------------
# 1. Character Hygiene & Shared Shader Include Compilation
# ------------------------------------------------------------------------------

func _test_hygiene_and_shader_include_compilation() -> void:
	for fpath: String in [GROUND_INC_PATH, TERRAIN_SHADER_PATH, COBBLE_SHADER_PATH, BINDING_SCRIPT_PATH, SELF_TEST_PATH]:
		_expect(FileAccess.file_exists(fpath), "File exists: %s" % fpath)
		if FileAccess.file_exists(fpath):
			var raw: String = FileAccess.get_file_as_string(fpath)
			_expect(not _has_disallowed_hygiene_chars(raw), "Character hygiene clean (no spaced middle dot / emoji): %s" % fpath)

	var inc_raw: String = FileAccess.get_file_as_string(GROUND_INC_PATH)
	var inc_clean: String = _strip_shader_comments(inc_raw)
	_expect(inc_clean.contains("void seed_gnd_decode_wp070h_channels("), "Include defines canonical WP-070-H CUSTOM0/CUSTOM1 decoder")
	_expect(inc_clean.contains("void seed_gnd_decode_lithology("), "Include defines unified 8-class lithology decoder")
	_expect(inc_clean.contains("void seed_gnd_eval_3freq_field("), "Include defines 3-frequency world-space detail evaluator")
	_expect(inc_clean.contains("void seed_gnd_eval_unified_stone("), "Include defines unified world-space stochastic stone evaluator")
	_expect(inc_clean.contains("void seed_gnd_eval_cover_masks("), "Include defines Astra Section 5.4 GroundCover masks")
	_expect(inc_clean.contains("void seed_gnd_eval_wetness_response("), "Include defines unified canal/shore wetness response")
	_expect(inc_clean.contains("float seed_gnd_eval_separate_proc_ao("), "Include defines separate single-pass AO helper")

	# Verify standalone compilation of seed_ground_material_v07.gdshaderinc
	var standalone := Shader.new()
	standalone.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque;
#include "res://shaders/seed_ground_material_v07.gdshaderinc"
void fragment() {
	float h = 0.0; float m = 0.0; float sid = 0.0; float gr = 0.0;
	seed_gnd_eval_unified_stone(vec2(1.0, 2.0), false, v07_ground_style_preset, v07_ground_stone_unit_m, v07_ground_stone_aspect, v07_ground_wall_course_m, v07_ground_mortar_width, v07_ground_voxel_grain_m, v07_ground_antitiling_strength, v07_ground_antitiling_cell_m, 0.01, 1.0, h, m, sid, gr);
	ALBEDO = mix(v07_ground_stone_tint, v07_ground_mortar_tint, m);
}
"""
	var standalone_u: Dictionary = _collect_uniforms(standalone)
	_expect(
		standalone_u.size() >= SeedGroundMaterialBinding.SHARED_V07_UNIFORMS.size(),
		"seed_ground_material_v07.gdshaderinc compiles standalone exposing all %d shared uniforms (got %d)"
		% [SeedGroundMaterialBinding.SHARED_V07_UNIFORMS.size(), standalone_u.size()]
	)

	# Verify zero symbol/uniform collision when included alongside regional + horizon includes
	if FileAccess.file_exists(REGIONAL_INC_PATH) and FileAccess.file_exists(HORIZON_INC_PATH):
		var combo := Shader.new()
		combo.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque;
#include "res://shaders/seed_regional_material.gdshaderinc"
#include "res://shaders/seed_horizon_aerial.gdshaderinc"
#include "res://shaders/seed_ground_material_v07.gdshaderinc"
void fragment() {
	ALBEDO = mix(srgb_to_linear(vec3(0.5)), v07_ground_stone_tint, 0.5);
	FOG = vec4(aerial_air_color, 0.0);
}
"""
		var combo_u: Dictionary = _collect_uniforms(combo)
		_expect(
			combo_u.has("regional_style_preset")
			and combo_u.has("aerial_fog_enabled")
			and combo_u.has("v07_ground_style_preset")
			and combo_u.has("v07_ground_stone_unit_m"),
			"seed_ground_material_v07 compiles alongside regional + horizon includes with 0 collisions (%d uniforms)" % combo_u.size()
		)


# ------------------------------------------------------------------------------
# 2. Terrain & Cobble Shader Compilation, Legacy Uniforms & WP-070-H Lock
# ------------------------------------------------------------------------------

func _test_terrain_and_cobble_shader_unification() -> Dictionary:
	var sh_terrain: Shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	var sh_cobble: Shader = ResourceLoader.load(COBBLE_SHADER_PATH) as Shader
	_expect(sh_terrain != null, "seed_terrain_triplanar_pbr.gdshader loads and compiles cleanly in Godot 4.7")
	_expect(sh_cobble != null, "capital_cobble_relief.gdshader loads and compiles cleanly in Godot 4.7")
	if sh_terrain == null or sh_cobble == null:
		return {}

	var t_raw: String = sh_terrain.code
	var c_raw: String = sh_cobble.code
	var t_clean: String = _strip_shader_comments(t_raw)
	var c_clean: String = _strip_shader_comments(c_raw)

	_expect(t_raw.contains('#include "res://shaders/seed_ground_material_v07.gdshaderinc"'), "terrain shader includes seed_ground_material_v07.gdshaderinc")
	_expect(c_raw.contains('#include "res://shaders/seed_ground_material_v07.gdshaderinc"'), "cobble shader includes seed_ground_material_v07.gdshaderinc")

	# Verify canonical WP-070-H decoding in terrain shader
	_expect(t_clean.contains("seed_gnd_decode_wp070h_channels("), "terrain shader decodes CUSTOM0/CUSTOM1 via locked WP-070-H decoder")
	_expect(t_clean.contains("float w_grass = sem_w.x;") and t_clean.contains("float w_rock = sem_w.y;") and t_clean.contains("float w_moss_duff = sem_w.z;") and t_clean.contains("float w_special = sem_w.w;"), "terrain shader preserves exact WP-070-H CUSTOM1 order [grass_turf, rock_strata, damp_earth_moss, cobble_sand_snow]")

	# Verify both shaders call unified lithology, 3-freq anti-tiling, stone evaluator, wetness & separate AO
	for pair: Array in [["terrain", t_clean], ["cobble", c_clean]]:
		var lbl: String = str(pair[0])
		var code: String = str(pair[1])
		_expect(code.contains("seed_gnd_decode_lithology("), "%s shader calls unified lithology decoder" % lbl)
		_expect(code.contains("seed_gnd_eval_3freq_field("), "%s shader evaluates 3-frequency world-space anti-tiling field" % lbl)
		_expect(code.contains("seed_gnd_eval_unified_stone("), "%s shader calls unified world-space stone evaluator" % lbl)
		_expect(code.contains("seed_gnd_eval_cover_masks("), "%s shader evaluates environmental GroundCover masks" % lbl)
		_expect(code.contains("seed_gnd_eval_wetness_response("), "%s shader calls unified wetness response" % lbl)
		_expect(code.contains("seed_gnd_eval_separate_proc_ao(") and code.contains("seed_calibrate_single_pass_ao("), "%s shader uses strictly separate single-pass AO" % lbl)
		_expect(
			not code.contains("final_albedo *= mix(1.0, contact_ao")
			and not code.contains("albedo *= ao_val")
			and not code.contains("final_albedo *= final_ao"),
			"%s shader NEVER multiplies AO into ALBEDO" % lbl
		)

	var t_u: Dictionary = _collect_uniforms(sh_terrain)
	var c_u: Dictionary = _collect_uniforms(sh_cobble)

	for u: String in REQUIRED_TERRAIN_LEGACY_UNIFORMS:
		_expect(t_u.has(u), "terrain shader preserves legacy/v0.6 uniform '%s'" % u)
	for u: String in REQUIRED_COBBLE_LEGACY_UNIFORMS:
		_expect(c_u.has(u), "cobble shader preserves legacy/v0.6 uniform '%s'" % u)
	for u: String in SeedGroundMaterialBinding.SHARED_V07_UNIFORMS:
		_expect(t_u.has(u), "terrain shader exposes shared v0.7 uniform '%s'" % u)
		_expect(c_u.has(u), "cobble shader exposes shared v0.7 uniform '%s'" % u)

	return {"terrain": sh_terrain, "cobble": sh_cobble}


# ------------------------------------------------------------------------------
# 3. 3 Market Visual Presets & Zero-Residual Switching (`A -> B -> C -> A`)
# ------------------------------------------------------------------------------

func _test_binding_presets_and_zero_residual_switching(sh_terrain: Shader, sh_cobble: Shader) -> void:
	var preset_ids: Array[String] = SeedGroundMaterialBinding.get_preset_ids()
	_expect(
		preset_ids == ["A_precision_flagstone", "B_weathered_cobble_moss", "C_rough_stone_earth"],
		"SeedGroundMaterialBinding exposes exact 3 Market presets A, B, C"
	)

	# Verify identical full schema and valid 3-frequency physical scales across all 3 presets
	var ref_keys: Array = []
	var stone_tints: Array[Color] = []
	var mortar_widths: Array[float] = []
	for pid: String in preset_ids:
		var cfg: Dictionary = SeedGroundMaterialBinding.get_preset_config(pid)
		_expect(not cfg.is_empty(), "Preset %s config resolves" % pid)
		var keys: Array = cfg.keys()
		keys.sort()
		if ref_keys.is_empty():
			ref_keys = keys
		else:
			_expect(keys == ref_keys, "Preset %s shares identical full key schema for zero-residual switching" % pid)

		var macro_m: float = float(cfg["v07_ground_macro_scale_m"])
		var patch_m: float = float(cfg["v07_ground_patch_scale_m"])
		var grain_m: float = float(cfg["v07_ground_voxel_grain_m"])
		var unit_m: float = float(cfg["v07_ground_stone_unit_m"])
		var wall_m: float = float(cfg["v07_ground_wall_course_m"])
		var ao_aff: float = float(cfg["v07_ground_ao_light_affect"])
		_expect(macro_m >= 12.0 and macro_m <= 48.0, "Preset %s macro scale %.1fm in [12, 48] m" % [pid, macro_m])
		_expect(patch_m >= 0.8 and patch_m <= 4.0, "Preset %s patch scale %.2fm in [0.8, 4.0] m" % [pid, patch_m])
		_expect(grain_m >= 0.03125 and grain_m <= 0.25, "Preset %s voxel grain %.5fm in [0.03125, 0.25] m" % [pid, grain_m])
		_expect(is_equal_approx(unit_m, wall_m), "Preset %s locks stone_unit_m (%.3f) == wall_course_m (%.3f)" % [pid, unit_m, wall_m])
		_expect(ao_aff <= 0.24 + 1e-5, "Preset %s separate AO_LIGHT_AFFECT <= 0.24 (got %.3f)" % [pid, ao_aff])
		stone_tints.append(cfg["v07_ground_stone_tint"] as Color)
		mortar_widths.append(float(cfg["v07_ground_mortar_width"]))

	# Verify A, B, C are genuinely visually distinct (limestone brighter than weathered cobble; wider joints in C)
	var luma_a: float = stone_tints[0].r * 0.299 + stone_tints[0].g * 0.587 + stone_tints[0].b * 0.114
	var luma_b: float = stone_tints[1].r * 0.299 + stone_tints[1].g * 0.587 + stone_tints[1].b * 0.114
	_expect(luma_a > luma_b + 0.08, "Style A precision pale limestone (%.3f) is distinctly brighter than Style B weathered cobble (%.3f)" % [luma_a, luma_b])
	_expect(mortar_widths[0] < mortar_widths[1] and mortar_widths[1] < mortar_widths[2], "Mortar widths progress cleanly A (%.3f) < B (%.3f) < C (%.3f)" % [mortar_widths[0], mortar_widths[1], mortar_widths[2]])

	# Mount live scene probes and verify A -> B (with overrides) -> C (with overrides) -> A zero-residual switch
	var stage := Node3D.new()
	stage.name = "V07GroundMaterialStage"
	root.add_child(stage)

	var terrain_mat := ShaderMaterial.new()
	terrain_mat.shader = sh_terrain
	var cobble_mat := ShaderMaterial.new()
	cobble_mat.shader = sh_cobble

	for pair: Array in [["TerrainProbe", terrain_mat, Vector3.ZERO], ["CobbleProbe", cobble_mat, Vector3(4.0, 0.0, 0.0)]]:
		var mi := MeshInstance3D.new()
		mi.name = str(pair[0])
		mi.mesh = BoxMesh.new()
		mi.material_override = pair[1] as ShaderMaterial
		mi.position = pair[2] as Vector3
		stage.add_child(mi)

	var binder := SeedGroundMaterialBinding.new()
	var pkt_a: Dictionary = SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone")
	var pkt_b_ov: Dictionary = SeedGroundMaterialBinding.build_default_packet("B_weathered_cobble_moss", {
		"waterline_y_m": 5.2,
		"wetness_global": 0.62,
		"stone_unit_m": 0.58,
		"use_substrate_override": true,
	})
	var pkt_c_ov: Dictionary = SeedGroundMaterialBinding.build_default_packet("C_rough_stone_earth", {
		"curb_intrusion": 0.91,
		"strata_emphasis": 1.45,
		"ao_light_affect": 0.14,
	})

	for mat_pair: Array in [["terrain", terrain_mat], ["cobble", cobble_mat]]:
		var mlbl: String = str(mat_pair[0])
		var smat: ShaderMaterial = mat_pair[1] as ShaderMaterial

		_expect(binder.bind_ground_cover(smat, pkt_a) == OK, "%s binds preset A cleanly" % mlbl)
		var snap_a1: Dictionary = SeedGroundMaterialBinding.snapshot_material_uniforms(smat)
		_expect(int(smat.get_shader_parameter("v07_ground_style_preset")) == 0, "%s preset A sets v07_ground_style_preset == 0" % mlbl)

		_expect(binder.bind_ground_cover(smat, pkt_b_ov) == OK, "%s binds preset B (with overrides) cleanly" % mlbl)
		var snap_b: Dictionary = SeedGroundMaterialBinding.snapshot_material_uniforms(smat)
		_expect(int(smat.get_shader_parameter("v07_ground_style_preset")) == 1, "%s preset B sets v07_ground_style_preset == 1" % mlbl)
		_expect(not SeedGroundMaterialBinding.compare_uniform_snapshots(snap_a1, snap_b).is_empty(), "%s preset B differs from A" % mlbl)

		_expect(binder.bind_ground_cover(smat, pkt_c_ov) == OK, "%s binds preset C (with overrides) cleanly" % mlbl)
		var snap_c: Dictionary = SeedGroundMaterialBinding.snapshot_material_uniforms(smat)
		_expect(int(smat.get_shader_parameter("v07_ground_style_preset")) == 2, "%s preset C sets v07_ground_style_preset == 2" % mlbl)
		_expect(not SeedGroundMaterialBinding.compare_uniform_snapshots(snap_b, snap_c).is_empty(), "%s preset C differs from B" % mlbl)

		_expect(binder.bind_ground_cover(smat, pkt_a) == OK, "%s switches back to preset A cleanly" % mlbl)
		var snap_a2: Dictionary = SeedGroundMaterialBinding.snapshot_material_uniforms(smat)
		var drift_a: Array[String] = SeedGroundMaterialBinding.compare_uniform_snapshots(snap_a1, snap_a2)
		_expect(
			drift_a.is_empty(),
			"%s A -> B(ov) -> C(ov) -> A leaves ZERO residual uniform drift (diffs=%s)" % [mlbl, str(drift_a)]
		)

	# Also verify flat-key GroundCover packet + optional lighting_frame integration
	var flat_pkt: Dictionary = {
		"preset_id": "B_weathered_cobble_moss",
		"substrate": 2,
		"paving": 0.75,
		"soil": 0.15,
		"moss": 0.35,
		"gravel": 0.25,
		"wear": 0.50,
		"runoff": 0.30,
		"snow": 0.0,
		"lighting_frame": {"intent": {"wetness": 0.45}},
	}
	_expect(binder.bind_ground_cover(cobble_mat, flat_pkt) == OK, "Flat-key GroundCover packet with lighting_frame binds cleanly")
	_expect(int(cobble_mat.get_shader_parameter("v07_ground_substrate_id")) == 2, "Flat-key substrate == 2 (Granite) round-trips")
	_expect(is_equal_approx(float(cobble_mat.get_shader_parameter("wetness_global")), 0.45), "lighting_frame wetness propagates to wetness_global")

	# Clean teardown of probes
	for child: Node in stage.get_children():
		if child is MeshInstance3D:
			(child as MeshInstance3D).material_override = null
			(child as MeshInstance3D).mesh = null
	root.remove_child(stage)
	stage.free()


# ------------------------------------------------------------------------------
# 4. Malformed Packet Rejection & Atomic Zero-Corruption Guarantee
# ------------------------------------------------------------------------------

func _test_malformed_packet_rejection_and_atomicity(sh_terrain: Shader, sh_cobble: Shader) -> void:
	var binder := SeedGroundMaterialBinding.new()
	var mat := ShaderMaterial.new()
	mat.shader = sh_cobble

	var valid_pkt: Dictionary = SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone")
	_expect(binder.bind_ground_cover(mat, valid_pkt) == OK, "Baseline valid bind succeeds before malformed packet checks")
	var snap_before: Dictionary = SeedGroundMaterialBinding.snapshot_material_uniforms(mat)

	# Null / mismatched materials
	_expect(binder.bind_ground_cover(null, valid_pkt) == ERR_INVALID_PARAMETER, "Null material returns ERR_INVALID_PARAMETER")
	var empty_mat := ShaderMaterial.new()
	_expect(binder.bind_ground_cover(empty_mat, valid_pkt) == ERR_INVALID_PARAMETER, "Material with null shader returns ERR_INVALID_PARAMETER")
	var unrelated_sh := Shader.new()
	unrelated_sh.code = "shader_type spatial;\nvoid fragment() { ALBEDO = vec3(0.5); }\n"
	var unrelated_mat := ShaderMaterial.new()
	unrelated_mat.shader = unrelated_sh
	_expect(binder.bind_ground_cover(unrelated_mat, valid_pkt) == ERR_INVALID_PARAMETER, "Unrelated shader without v07_ground_* returns ERR_INVALID_PARAMETER")

	# Malformed packet table
	var bad_packets: Array = [
		["empty_packet", {}],
		["missing_preset_id", {"ground_cover": valid_pkt["ground_cover"]}],
		["unknown_preset_id", {"preset_id": "D_nonexistent_style", "ground_cover": valid_pkt["ground_cover"]}],
		["non_dict_ground_cover", {"preset_id": "A_precision_flagstone", "ground_cover": "bad"}],
		["missing_moss_key", {"preset_id": "A_precision_flagstone", "ground_cover": {"substrate": 0, "paving": 0.8, "soil": 0.1, "gravel": 0.1, "wear": 0.2, "runoff": 0.1, "snow": 0.0}}],
		["substrate_negative", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"ground_cover": {"substrate": -1}})],
		["substrate_oob_8", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"ground_cover": {"substrate": 8}})],
		["substrate_fractional", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"ground_cover": {"substrate": 1.5}})],
		["paving_above_1", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"ground_cover": {"paving": 1.25}})],
		["moss_negative", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"ground_cover": {"moss": -0.05}})],
		["wear_nan", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"ground_cover": {"wear": NAN}})],
		["runoff_inf", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"ground_cover": {"runoff": INF}})],
		["stone_unit_oob", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"stone_unit_m": 4.5})],
		["macro_scale_below_12m", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"macro_scale_m": 6.0})],
		["patch_scale_above_4m", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"patch_scale_m": 8.0})],
		["voxel_grain_below_31mm", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"voxel_grain_m": 0.01})],
		["invalid_surface_role", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"surface_role": "rooftop_balloon"})],
		["ao_light_affect_above_cap", SeedGroundMaterialBinding.build_default_packet("A_precision_flagstone", {"ao_light_affect": 0.85})],
	]

	for entry: Array in bad_packets:
		var label: String = str(entry[0])
		var bad_pkt: Dictionary = entry[1] as Dictionary
		var err: Error = binder.bind_ground_cover(mat, bad_pkt)
		_expect(err == ERR_INVALID_PARAMETER, "Malformed packet '%s' returns ERR_INVALID_PARAMETER (got %d)" % [label, int(err)])

	var snap_after: Dictionary = SeedGroundMaterialBinding.snapshot_material_uniforms(mat)
	var corrupt_diffs: Array[String] = SeedGroundMaterialBinding.compare_uniform_snapshots(snap_before, snap_after)
	_expect(
		corrupt_diffs.is_empty(),
		"Atomic validation leaves previously bound material uniforms 100%% uncorrupted (diffs=%s)" % str(corrupt_diffs)
	)

	# Confirm terrain shader also rejects malformed packets identically
	var t_mat := ShaderMaterial.new()
	t_mat.shader = sh_terrain
	_expect(binder.bind_ground_cover(t_mat, {"preset_id": "bad"}) == ERR_INVALID_PARAMETER, "Terrain material rejects malformed packet cleanly")


# ------------------------------------------------------------------------------
# 5. Stone Scale Parity Across Terrain, Streets, Foundations & Retaining Walls
# ------------------------------------------------------------------------------

func _test_cross_shader_stone_scale_parity(sh_terrain: Shader, sh_cobble: Shader) -> void:
	var binder := SeedGroundMaterialBinding.new()
	var terrain_mat := ShaderMaterial.new()
	terrain_mat.shader = sh_terrain
	var cobble_mat := ShaderMaterial.new()
	cobble_mat.shader = sh_cobble

	for pid: String in SeedGroundMaterialBinding.get_preset_ids():
		var pkt: Dictionary = SeedGroundMaterialBinding.build_default_packet(pid)
		_expect(binder.bind_material_pair(terrain_mat, cobble_mat, pkt) == OK, "bind_material_pair succeeds for %s" % pid)
		var parity: Dictionary = SeedGroundMaterialBinding.check_stone_scale_parity(terrain_mat, cobble_mat)
		_expect(bool(parity.get("parity_ok", false)), "Stone scale parity OK for %s (scale_ratio=%.6f)" % [pid, float(parity.get("scale_ratio", 0.0))])
		_expect(is_equal_approx(float(parity.get("scale_ratio", 0.0)), 1.0), "Preset %s exact scale_ratio == 1.0 across terrain/street/foundation/wall" % pid)
		_expect(is_equal_approx(float(parity.get("wall_to_ground_ratio", 0.0)), 1.0), "Preset %s retaining-wall-to-street ratio == 1.0" % pid)
		_expect(is_equal_approx(float(parity.get("wall_to_terrain_ratio", 0.0)), 1.0), "Preset %s retaining-wall-to-terrain ratio == 1.0" % pid)

	# Custom override packet: overriding stone_unit_m keeps wall_course_m locked 1:1 automatically
	var custom_pkt: Dictionary = SeedGroundMaterialBinding.build_default_packet("B_weathered_cobble_moss", {"stone_unit_m": 0.92})
	_expect(binder.bind_material_pair(terrain_mat, cobble_mat, custom_pkt) == OK, "bind_material_pair succeeds with custom stone_unit_m=0.92")
	var custom_parity: Dictionary = SeedGroundMaterialBinding.check_stone_scale_parity(terrain_mat, cobble_mat)
	_expect(
		bool(custom_parity.get("parity_ok", false))
		and is_equal_approx(float(custom_parity.get("scale_ratio", 0.0)), 1.0)
		and is_equal_approx(float(custom_parity.get("cobble_wall_course_m", 0.0)), 0.92),
		"Custom stone_unit_m override maintains exact scale_ratio == 1.0 across terrain, street & wall"
	)


# ------------------------------------------------------------------------------
# 6. High-Pass Macro-Detrended 1-8 m 2D Spatial Autocorrelation Diagnostics
# ------------------------------------------------------------------------------

func _test_1_to_8m_spatial_autocorrelation_diagnostics() -> void:
	# 6a. Validate high-pass detrending & 2D autocorrelation detector on a known synthetic signal:
	#     strong macro ramp (24 m brightness gradient) + periodic 3.0 m wave!
	var sw: int = 96
	var sh: int = 96
	var sstep: float = 0.25
	var synth := PackedFloat32Array()
	synth.resize(sw * sh)
	for z: int in range(sh):
		for x: int in range(sw):
			var wx: float = float(x) * sstep
			var wz: float = float(z) * sstep
			var macro_ramp: float = 0.35 * (wx / 24.0) + 0.25 * sin(wz * TAU / 28.0)
			var periodic_3m: float = 0.15 * cos(wx * TAU / 3.0) * cos(wz * TAU / 3.0)
			synth[z * sw + x] = macro_ramp + periodic_3m

	var synth_res: Dictionary = SeedGroundMaterialBinding.analyze_spatial_autocorrelation_2d(
		synth, sw, sh, sstep, 1.0, 8.0, 4.5
	)
	_expect(bool(synth_res.get("ok", false)), "2D spatial autocorrelation analyzer runs cleanly on synthetic ramp+periodic control")
	_expect(
		absf(float(synth_res.get("zero_lag_autocorr", 0.0)) - 1.0) <= 0.02,
		"Autocorrelation zero-lag normalization == 1.0 (got %.4f)" % float(synth_res.get("zero_lag_autocorr", 0.0))
	)
	_expect(
		float(synth_res.get("peak_autocorr", 0.0)) >= 0.85,
		"Analyzer detects periodic 3.0 m wave after removing macro brightness ramp (peak=%.3f at %.2fm)"
		% [float(synth_res.get("peak_autocorr", 0.0)), float(synth_res.get("peak_period_m", 0.0))]
	)

	# 6b. Run full 1-8 m 2D spatial autocorrelation diagnostic across ALL 3 Market style presets!
	for pid: String in SeedGroundMaterialBinding.get_preset_ids():
		var diag: Dictionary = SeedGroundMaterialBinding.run_tiling_diagnostic(pid, {}, {
			"grid_width": 96,
			"grid_height": 96,
			"sample_step_m": 0.25,
			"min_period_m": 1.0,
			"max_period_m": 8.0,
			"highpass_radius_m": 4.5,
			"max_allowed_peak_autocorr": 0.30,
		})
		var anti: Dictionary = diag.get("antitiled", {}) as Dictionary
		var ctrl: Dictionary = diag.get("periodic_control", {}) as Dictionary
		var anti_peak: float = float(anti.get("peak_autocorr", 1.0))
		var ctrl_peak: float = float(ctrl.get("peak_autocorr", 0.0))
		var red_ratio: float = float(diag.get("peak_reduction_ratio", 0.0))

		_tiling_summary.append("%s:anti=%.3f/ctrl=%.3f(%.1fx)" % [pid, anti_peak, ctrl_peak, red_ratio])

		_expect(
			bool(diag.get("ok", false)) and bool(diag.get("passed", false)),
			"Preset %s breaks 1-8 m periodic tiling (anti_peak=%.3f at %.2fm vs naive_ctrl=%.3f at %.2fm, reduction=%.2fx)"
			% [
				pid,
				anti_peak,
				float(anti.get("peak_period_m", 0.0)),
				ctrl_peak,
				float(ctrl.get("peak_period_m", 0.0)),
				red_ratio,
			]
		)
		_expect(ctrl_peak >= 0.65, "Preset %s naive periodic control exhibits clear repeating block spike (>= 0.65, got %.3f)" % [pid, ctrl_peak])
		_expect(anti_peak <= 0.30, "Preset %s stochastic anti-tiling keeps 1-8 m autocorrelation peak <= 0.30 (got %.3f)" % [pid, anti_peak])
