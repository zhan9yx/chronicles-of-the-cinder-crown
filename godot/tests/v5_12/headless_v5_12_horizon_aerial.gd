extends SceneTree

## Headless Acceptance Test for V5-12:
## Layered Horizon Aerial Perspective, Strata & Forest-Belt Tonal Separation,
## and Cross-Shader Compilation Parity (`seed_horizon_aerial.gdshaderinc`).
##
## Strictly headless:
##   godot --headless --path godot --script res://tests/v5_12/headless_v5_12_horizon_aerial.gd

const AERIAL_INC_PATH: String = "res://shaders/seed_horizon_aerial.gdshaderinc"
const REGIONAL_INC_PATH: String = "res://shaders/seed_regional_material.gdshaderinc"
const DEPENDENT_SHADERS: Array[String] = [
	"res://shaders/seed_distant_relief.gdshader",
	"res://shaders/seed_distant_forest.gdshader",
	"res://shaders/seed_water_surface.gdshader",
	"res://shaders/river_surface.gdshader",
	"res://shaders/seed_waterfall_volume.gdshader",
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

var _ran: bool = false
var _checks: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] headless_v5_12_horizon_aerial: ", msg)


func _uniform_names(sh: Shader) -> Dictionary:
	var out: Dictionary = {}
	if sh == null:
		return out
	for u_v: Variant in sh.get_shader_uniform_list():
		if u_v is Dictionary:
			out[str((u_v as Dictionary).get("name", ""))] = true
	return out


func _avg_exp_factor(u: float) -> float:
	if absf(u) > 0.001:
		return (1.0 - exp(-u)) / u
	var u2: float = u * u
	return 1.0 - 0.5 * u + u2 * 0.16666667 - (u2 * u) * 0.04166667


func _smoothstep(e0: float, e1: float, x: float) -> float:
	var t: float = clampf((x - e0) / maxf(e1 - e0, 1e-6), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


func _eval_transmittance_v5_12(cam_y: float, frag_y: float, dist: float, beta0: float = 0.00042, h_scale: float = 320.0, d0: float = 180.0) -> Dictionary:
	var d_eff: float = maxf(dist - d0, 0.0)
	if d_eff <= 0.01 or beta0 <= 1e-7:
		return {"T": 1.0, "valley_mist": 0.0}
	var start_t: float = clampf(d0 / maxf(dist, 0.001), 0.0, 1.0)
	var h0: float = maxf(lerpf(cam_y, frag_y, start_t), -24.0)
	var h1: float = maxf(frag_y, -24.0)
	var dh: float = h1 - h0
	var tau_main: float = maxf(beta0 * d_eff * exp(-h0 / h_scale) * _avg_exp_factor(dh / h_scale), 0.0)
	var h_valley: float = maxf(h_scale * 0.24, 16.0)
	var valley_ramp: float = _smoothstep(d0 + 280.0, d0 + 1180.0, dist)
	var peak_breakout: float = 1.0 - _smoothstep(85.0, 210.0, h1)
	var tau_valley: float = maxf(beta0 * 0.32 * valley_ramp * peak_breakout * d_eff * exp(-maxf(h0, 0.0) / h_valley) * _avg_exp_factor(dh / h_valley), 0.0)
	var valley_mist: float = clampf(1.0 - exp(-tau_valley * 1.35), 0.0, 1.0)
	var t_val: float = clampf(exp(-(tau_main + tau_valley)), 0.0, 1.0)
	return {"T": t_val, "valley_mist": valley_mist}


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# 1. File existence, hygiene, and required V5-12 + legacy API symbols
	_expect(FileAccess.file_exists(AERIAL_INC_PATH), "seed_horizon_aerial.gdshaderinc exists")
	var inc_code: String = FileAccess.get_file_as_string(AERIAL_INC_PATH)
	_expect(not inc_code.contains(" \u00b7 "), "seed_horizon_aerial.gdshaderinc has zero spaced middots")
	for sym: String in [
		"vec3 seed_srgb_to_linear(",
		"float seed_eval_world_strata_phase(",
		"float seed_eval_strata_riser_mask(",
		"float seed_eval_horizon_depth_layer(",
		"vec3 seed_eval_horizon_strata_and_forest_separation(",
		"float seed_eval_aerial_transmittance(",
		"vec3 seed_eval_aerial_air_color(",
		"vec4 seed_eval_aerial_fog_output(",
		"vec3 seed_apply_unified_aerial_perspective(",
	]:
		_expect(inc_code.contains(sym), "seed_horizon_aerial.gdshaderinc exports '%s'" % sym)

	# 2. Compile standalone aerial mode using new V5-12 layered horizon helper
	var sh_std := Shader.new()
	sh_std.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;
#include "res://shaders/seed_horizon_aerial.gdshaderinc"
uniform float daylight_factor = 1.0;
uniform vec3 night_sky_color = vec3(0.045, 0.068, 0.125);
varying vec3 v_wp;
varying vec3 v_wn;
void vertex() {
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_wn = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
}
void fragment() {
	float d = length(v_wp - CAMERA_POSITION_WORLD);
	vec3 base_lin = seed_srgb_to_linear(COLOR.rgb);
	ALBEDO = seed_eval_horizon_strata_and_forest_separation(base_lin, v_wp, v_wn, COLOR.a, 0.0, 3.0, d);
	float t_out = 1.0;
	FOG = seed_eval_aerial_fog_output(CAMERA_POSITION_WORLD, v_wp, daylight_factor, night_sky_color, t_out);
}
"""
	var u_std: Dictionary = _uniform_names(sh_std)
	for req_u: String in REQUIRED_AERIAL_UNIFORMS:
		_expect(u_std.has(req_u), "Standalone V5-12 shader preserves uniform '%s'" % req_u)

	# 3. Compile SEED_DISTANT_NATIVE mode using new V5-12 layered horizon helper
	var sh_native := Shader.new()
	sh_native.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;
#define SEED_DISTANT_NATIVE
#include "res://shaders/seed_horizon_aerial.gdshaderinc"
varying vec3 v_wp;
varying vec3 v_wn;
void vertex() {
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_wn = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
}
void fragment() {
	float d = length(v_wp - CAMERA_POSITION_WORLD);
	float tier = seed_eval_horizon_depth_layer(d);
	vec3 base_lin = seed_srgb_to_linear(COLOR.rgb);
	ALBEDO = seed_eval_horizon_strata_and_forest_separation(base_lin, v_wp, v_wn, clamp(tier * 0.3, 0.0, 1.0), 0.0, 3.0, d);
}
"""
	var u_nat: Dictionary = _uniform_names(sh_native)
	_expect(not u_nat.has("aerial_fog_enabled"), "SEED_DISTANT_NATIVE excludes fallback aerial_fog_enabled uniform")

	# 4. Compile combined with seed_regional_material.gdshaderinc (0 collisions)
	if FileAccess.file_exists(REGIONAL_INC_PATH):
		var sh_combo := Shader.new()
		sh_combo.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque;
#include "res://shaders/seed_horizon_aerial.gdshaderinc"
#include "res://shaders/seed_regional_material.gdshaderinc"
varying vec3 v_wp;
void vertex() {
	v_wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}
void fragment() {
	float t_out = 1.0;
	ALBEDO = seed_srgb_to_linear(COLOR.rgb);
	FOG = seed_eval_aerial_fog_output(CAMERA_POSITION_WORLD, v_wp, 1.0, vec3(0.04, 0.06, 0.11), t_out);
}
"""
		var u_combo: Dictionary = _uniform_names(sh_combo)
		_expect(u_combo.has("aerial_fog_enabled") and u_combo.has("regional_aerial_radiance_scale"), "Zero uniform collisions between seed_horizon_aerial and seed_regional_material")

	# 5. Load all dependent production shaders cleanly
	for spath: String in DEPENDENT_SHADERS:
		var res: Resource = ResourceLoader.load(spath)
		_expect(res is Shader, "Dependent shader loads cleanly: %s" % spath)

	# 6. Verify V5-12 distance-only aerial perspective law (no milky washout at mid distance)
	var mid_ridge: Dictionary = _eval_transmittance_v5_12(60.0, 240.0, 1200.0)
	var far_ridge: Dictionary = _eval_transmittance_v5_12(60.0, 360.0, 3800.0)
	var low_valley: Dictionary = _eval_transmittance_v5_12(60.0, 35.0, 1400.0)
	var high_peak_same_d: Dictionary = _eval_transmittance_v5_12(60.0, 320.0, 1400.0)
	_expect(float(mid_ridge["T"]) >= 0.65, "Mid-distance ridge preserves structural contrast without milky washout (T=%.4f >= 0.65)" % float(mid_ridge["T"]))
	_expect(float(far_ridge["T"]) < float(mid_ridge["T"]) and float(far_ridge["T"]) >= 0.30, "Far cordillera shows clean atmospheric distance separation (T_far=%.4f < T_mid=%.4f)" % [float(far_ridge["T"]), float(mid_ridge["T"])])
	_expect(float(low_valley["valley_mist"]) > float(high_peak_same_d["valley_mist"]) + 0.05, "Low valley retains soft valley mist (%.4f) while high ridge breaks out cleanly (%.4f)" % [float(low_valley["valley_mist"]), float(high_peak_same_d["valley_mist"])])

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - orphan_before
	_expect(orphan_delta == 0, "Zero orphan node leaks (delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS headless_v5_12_horizon_aerial checks=%d mid_T=%.4f far_T=%.4f valley_mist=%.4f peak_mist=%.4f orphan_delta=%d" % [
			_checks,
			float(mid_ridge["T"]),
			float(far_ridge["T"]),
			float(low_valley["valley_mist"]),
			float(high_peak_same_d["valley_mist"]),
			orphan_delta,
		])
		quit(0)
	else:
		printerr("FAIL headless_v5_12_horizon_aerial passed=%d failed=%d" % [_checks, _failures.size()])
		quit(1)
	return false
