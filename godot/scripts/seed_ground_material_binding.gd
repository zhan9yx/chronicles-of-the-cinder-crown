class_name SeedGroundMaterialBinding
extends RefCounted

## WP-070-P: Unified v0.7.0 Ground, Rock, and Paving Material Binding Controller.
##
## Unifies lithology, canal/shore wetness gradients, 3-frequency world-space anti-tiling detail,
## stone scale parity across terrain/streets/foundations/retaining walls, and separate single-pass
## AO across:
##   - `res://shaders/seed_terrain_triplanar_pbr.gdshader`
##   - `res://shaders/capital_cobble_relief.gdshader`
##   - `res://shaders/seed_ground_material_v07.gdshaderinc`
##
## Authors 3 distinct Market close-up visual style presets (Astra Plan Section 11 & Section 13
## Strike 2) for native Forward+ A/B/C capture selection before city-wide lock:
##   - `A_precision_flagstone`: Crisp pale limestone flagstones, fine warm sand mortar joints,
##     clean sun-washed coastal plazas (Style A / Chaodu bright limestone).
##   - `B_weathered_cobble_moss`: Weathered cobblestone, foot-worn ruts, damp moss in crevices,
##     cool shadow contrast (Style B / Aldermere warm stone + cool sky).
##   - `C_rough_stone_earth`: Bold rough-hewn voxel stone interlocking with rich forest
##     soil/gravel intrusion & crisp strata relief (Style C / The Seed signature voxel strata).
##
## Also provides:
##   - Strict packet validation (`ERR_INVALID_PARAMETER` with atomic zero-corruption guarantee).
##   - Zero-residual switching across `A -> B -> C -> A` (identical full managed uniform schema).
##   - Cross-shader stone scale parity diagnostics (`scale_ratio == 1.0`).
##   - High-pass macro-detrended 1-8 m period 2D spatial autocorrelation tiling analyzer.

const SCHEMA_VERSION: String = "seed_ground_material_binding_v07_v1"
const GROUND_INCLUDE_PATH: String = "res://shaders/seed_ground_material_v07.gdshaderinc"
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"

const PRESET_A_ID: String = "A_precision_flagstone"
const PRESET_B_ID: String = "B_weathered_cobble_moss"
const PRESET_C_ID: String = "C_rough_stone_earth"
const DEFAULT_PRESET_ID: String = PRESET_B_ID

const PRESET_IDS: Array[String] = [
	PRESET_A_ID,
	PRESET_B_ID,
	PRESET_C_ID,
]

const REQUIRED_GROUND_COVER_KEYS: Array[String] = [
	"substrate",
	"paving",
	"soil",
	"moss",
	"gravel",
	"wear",
	"runoff",
	"snow",
]

const VALID_SURFACE_ROLES: Array[String] = [
	"auto",
	"terrain",
	"plaza",
	"street",
	"foundation",
	"retaining_wall",
]

## Canonical v0.7 shared uniforms declared in `seed_ground_material_v07.gdshaderinc`.
const SHARED_V07_UNIFORMS: Array[String] = [
	"v07_ground_style_preset",
	"v07_ground_style_blend",
	"v07_ground_stone_unit_m",
	"v07_ground_stone_aspect",
	"v07_ground_wall_course_m",
	"v07_ground_mortar_width",
	"v07_ground_voxel_grain_m",
	"v07_ground_stone_relief_scale",
	"v07_ground_macro_scale_m",
	"v07_ground_macro_strength",
	"v07_ground_patch_scale_m",
	"v07_ground_patch_strength",
	"v07_ground_grain_strength",
	"v07_ground_antitiling_strength",
	"v07_ground_antitiling_cell_m",
	"v07_ground_substrate_id",
	"v07_ground_use_substrate_override",
	"v07_ground_cover_paving",
	"v07_ground_cover_soil",
	"v07_ground_cover_moss",
	"v07_ground_cover_gravel",
	"v07_ground_cover_wear",
	"v07_ground_cover_runoff",
	"v07_ground_cover_snow",
	"v07_ground_curb_intrusion",
	"v07_ground_waterline_y_m",
	"v07_ground_wet_band_height_m",
	"v07_ground_wet_darkening",
	"v07_ground_wet_spec_boost",
	"v07_ground_ao_strength",
	"v07_ground_ao_light_affect",
	"v07_ground_stone_tint",
	"v07_ground_mortar_tint",
	"v07_ground_soil_tint",
	"v07_ground_moss_tint",
	"v07_ground_gravel_tint",
	"v07_ground_stone_roughness",
	"v07_ground_wet_roughness",
	"v07_ground_strata_emphasis",
]

## Regional & legacy tuning uniforms written unconditionally when declared by the target shader
## so switching presets A -> B -> C -> A leaves strictly zero residual state.
const SHARED_REGIONAL_UNIFORMS: Array[String] = [
	"regional_style_preset",
	"regional_harmony_strength",
	"regional_macro_breakup_strength",
]

const COBBLE_COMPAT_UNIFORMS: Array[String] = [
	"relief_strength",
	"mortar_depth",
	"wetness_global",
	"moss_intensity",
	"wheel_rut_strength",
	"waterline_height_m",
	"weathering_strength",
]

const TERRAIN_COMPAT_UNIFORMS: Array[String] = [
	"voxel_grid_size_m",
	"relief_strength",
	"strata_contrast",
	"wet_shore_height_m",
	"wetness_global",
	"semantic_moss_strength",
	"semantic_contact_ao_strength",
]

## Identical full-schema preset table for all 3 Market ground visual styles (A / B / C).
const STYLE_PRESETS: Dictionary = {
	"A_precision_flagstone": {
		"preset_id": "A_precision_flagstone",
		"short_code": "A",
		"style_index": 0,
		"regional_style_preset": 0,
		"lighting_preset_pair": "A_crisp_daylight",
		"display_name": "Precision Limestone Flagstone and Fine Sand Joints",
		"description": "Crisp pale limestone flagstones, fine warm sand mortar joints, clean sun-washed coastal plazas aligned with Style A / Chaodu bright limestone.",
		"v07_ground_style_preset": 0,
		"v07_ground_style_blend": 1.0,
		"v07_ground_stone_unit_m": 0.80,
		"v07_ground_stone_aspect": 0.68,
		"v07_ground_wall_course_m": 0.80,
		"v07_ground_mortar_width": 0.036,
		"v07_ground_voxel_grain_m": 0.0625,
		"v07_ground_stone_relief_scale": 0.82,
		"v07_ground_macro_scale_m": 32.0,
		"v07_ground_macro_strength": 0.52,
		"v07_ground_patch_scale_m": 2.6,
		"v07_ground_patch_strength": 0.48,
		"v07_ground_grain_strength": 0.46,
		"v07_ground_antitiling_strength": 0.88,
		"v07_ground_antitiling_cell_m": 6.8,
		"v07_ground_curb_intrusion": 0.18,
		"v07_ground_waterline_y_m": 2.4,
		"v07_ground_wet_band_height_m": 2.2,
		"v07_ground_wet_darkening": 0.46,
		"v07_ground_wet_spec_boost": 0.72,
		"v07_ground_ao_strength": 0.72,
		"v07_ground_ao_light_affect": 0.18,
		"v07_ground_stone_tint": Color(0.675, 0.635, 0.560, 1.0),
		"v07_ground_mortar_tint": Color(0.455, 0.415, 0.345, 1.0),
		"v07_ground_soil_tint": Color(0.390, 0.335, 0.255, 1.0),
		"v07_ground_moss_tint": Color(0.285, 0.375, 0.215, 1.0),
		"v07_ground_gravel_tint": Color(0.575, 0.535, 0.460, 1.0),
		"v07_ground_stone_roughness": 0.64,
		"v07_ground_wet_roughness": 0.22,
		"v07_ground_strata_emphasis": 0.85,
		"regional_harmony_strength": 0.42,
		"regional_macro_breakup_strength": 0.52,
		"cobble_relief_strength": 0.92,
		"cobble_mortar_depth": 0.54,
		"cobble_moss_intensity": 0.28,
		"cobble_wheel_rut_strength": 0.42,
		"cobble_weathering_strength": 0.58,
		"terrain_voxel_grid_size_m": 0.125,
		"terrain_relief_strength": 0.96,
		"terrain_strata_contrast": 0.82,
		"terrain_semantic_moss_strength": 0.55,
		"terrain_semantic_contact_ao_strength": 0.72,
		"terrain_wet_shore_height_m": 2.2,
		"default_wetness_global": 0.0,
		"default_ground_cover": {
			"substrate": 0,
			"paving": 0.92,
			"soil": 0.06,
			"moss": 0.05,
			"gravel": 0.08,
			"wear": 0.32,
			"runoff": 0.08,
			"snow": 0.0,
		},
	},
	"B_weathered_cobble_moss": {
		"preset_id": "B_weathered_cobble_moss",
		"short_code": "B",
		"style_index": 1,
		"regional_style_preset": 1,
		"lighting_preset_pair": "B_warm_sun_cool_sky",
		"display_name": "Weathered Cobblestone, Worn Ruts, and Damp Crevice Moss",
		"description": "Weathered cobblestones, foot-worn avenues, damp moss thriving in cool recessed crevices, aligned with Style B / Aldermere warm stone and cool cerulean shadows.",
		"v07_ground_style_preset": 1,
		"v07_ground_style_blend": 1.0,
		"v07_ground_stone_unit_m": 0.64,
		"v07_ground_stone_aspect": 0.72,
		"v07_ground_wall_course_m": 0.64,
		"v07_ground_mortar_width": 0.064,
		"v07_ground_voxel_grain_m": 0.0625,
		"v07_ground_stone_relief_scale": 1.08,
		"v07_ground_macro_scale_m": 26.0,
		"v07_ground_macro_strength": 0.65,
		"v07_ground_patch_scale_m": 2.1,
		"v07_ground_patch_strength": 0.74,
		"v07_ground_grain_strength": 0.60,
		"v07_ground_antitiling_strength": 0.92,
		"v07_ground_antitiling_cell_m": 5.9,
		"v07_ground_curb_intrusion": 0.44,
		"v07_ground_waterline_y_m": 2.4,
		"v07_ground_wet_band_height_m": 2.8,
		"v07_ground_wet_darkening": 0.54,
		"v07_ground_wet_spec_boost": 0.86,
		"v07_ground_ao_strength": 0.82,
		"v07_ground_ao_light_affect": 0.22,
		"v07_ground_stone_tint": Color(0.515, 0.495, 0.465, 1.0),
		"v07_ground_mortar_tint": Color(0.220, 0.235, 0.225, 1.0),
		"v07_ground_soil_tint": Color(0.265, 0.230, 0.185, 1.0),
		"v07_ground_moss_tint": Color(0.195, 0.320, 0.155, 1.0),
		"v07_ground_gravel_tint": Color(0.420, 0.415, 0.395, 1.0),
		"v07_ground_stone_roughness": 0.67,
		"v07_ground_wet_roughness": 0.20,
		"v07_ground_strata_emphasis": 1.05,
		"regional_harmony_strength": 0.40,
		"regional_macro_breakup_strength": 0.60,
		"cobble_relief_strength": 1.12,
		"cobble_mortar_depth": 0.74,
		"cobble_moss_intensity": 0.88,
		"cobble_wheel_rut_strength": 0.78,
		"cobble_weathering_strength": 0.94,
		"terrain_voxel_grid_size_m": 0.125,
		"terrain_relief_strength": 1.10,
		"terrain_strata_contrast": 0.94,
		"terrain_semantic_moss_strength": 1.15,
		"terrain_semantic_contact_ao_strength": 0.82,
		"terrain_wet_shore_height_m": 2.6,
		"default_wetness_global": 0.14,
		"default_ground_cover": {
			"substrate": 1,
			"paving": 0.82,
			"soil": 0.14,
			"moss": 0.42,
			"gravel": 0.20,
			"wear": 0.58,
			"runoff": 0.38,
			"snow": 0.0,
		},
	},
	"C_rough_stone_earth": {
		"preset_id": "C_rough_stone_earth",
		"short_code": "C",
		"style_index": 2,
		"regional_style_preset": 2,
		"lighting_preset_pair": "C_soft_overcast_wet_stone",
		"display_name": "Rough-Hewn Voxel Stone and Forest Soil Intrusion",
		"description": "Bold rough-hewn voxel stone interlocking with rich forest soil, slope-foot gravel intrusion, and crisp strata relief aligned with Style C / The Seed signature voxel strata.",
		"v07_ground_style_preset": 2,
		"v07_ground_style_blend": 1.0,
		"v07_ground_stone_unit_m": 0.72,
		"v07_ground_stone_aspect": 0.76,
		"v07_ground_wall_course_m": 0.72,
		"v07_ground_mortar_width": 0.088,
		"v07_ground_voxel_grain_m": 0.0625,
		"v07_ground_stone_relief_scale": 1.24,
		"v07_ground_macro_scale_m": 22.0,
		"v07_ground_macro_strength": 0.74,
		"v07_ground_patch_scale_m": 1.75,
		"v07_ground_patch_strength": 0.86,
		"v07_ground_grain_strength": 0.74,
		"v07_ground_antitiling_strength": 0.95,
		"v07_ground_antitiling_cell_m": 5.3,
		"v07_ground_curb_intrusion": 0.72,
		"v07_ground_waterline_y_m": 2.4,
		"v07_ground_wet_band_height_m": 2.6,
		"v07_ground_wet_darkening": 0.52,
		"v07_ground_wet_spec_boost": 0.76,
		"v07_ground_ao_strength": 0.84,
		"v07_ground_ao_light_affect": 0.24,
		"v07_ground_stone_tint": Color(0.560, 0.495, 0.405, 1.0),
		"v07_ground_mortar_tint": Color(0.255, 0.205, 0.150, 1.0),
		"v07_ground_soil_tint": Color(0.285, 0.220, 0.155, 1.0),
		"v07_ground_moss_tint": Color(0.220, 0.345, 0.160, 1.0),
		"v07_ground_gravel_tint": Color(0.475, 0.425, 0.355, 1.0),
		"v07_ground_stone_roughness": 0.72,
		"v07_ground_wet_roughness": 0.24,
		"v07_ground_strata_emphasis": 1.32,
		"regional_harmony_strength": 0.45,
		"regional_macro_breakup_strength": 0.68,
		"cobble_relief_strength": 1.24,
		"cobble_mortar_depth": 0.84,
		"cobble_moss_intensity": 0.68,
		"cobble_wheel_rut_strength": 0.54,
		"cobble_weathering_strength": 0.90,
		"terrain_voxel_grid_size_m": 0.09375,
		"terrain_relief_strength": 1.22,
		"terrain_strata_contrast": 1.18,
		"terrain_semantic_moss_strength": 0.95,
		"terrain_semantic_contact_ao_strength": 0.84,
		"terrain_wet_shore_height_m": 2.4,
		"default_wetness_global": 0.06,
		"default_ground_cover": {
			"substrate": 4,
			"paving": 0.64,
			"soil": 0.46,
			"moss": 0.28,
			"gravel": 0.42,
			"wear": 0.36,
			"runoff": 0.22,
			"snow": 0.0,
		},
	},
}

var _last_bound_summary: Dictionary = {}
var _bind_count: int = 0


# ------------------------------------------------------------------------------
# Public Preset & Contract Queries
# ------------------------------------------------------------------------------

static func get_preset_ids() -> Array[String]:
	return PRESET_IDS.duplicate()


static func has_preset(preset_id: String) -> bool:
	return STYLE_PRESETS.has(preset_id.strip_edges())


static func get_preset_config(preset_id: String) -> Dictionary:
	var key: String = preset_id.strip_edges()
	if STYLE_PRESETS.has(key):
		return (STYLE_PRESETS[key] as Dictionary).duplicate(true)
	return {}


static func get_managed_uniform_names() -> Array[String]:
	var out: Array[String] = []
	for u: String in SHARED_V07_UNIFORMS:
		out.append(u)
	for u: String in SHARED_REGIONAL_UNIFORMS:
		out.append(u)
	for u: String in COBBLE_COMPAT_UNIFORMS:
		if not out.has(u):
			out.append(u)
	for u: String in TERRAIN_COMPAT_UNIFORMS:
		if not out.has(u):
			out.append(u)
	return out


static func build_default_packet(
	preset_id: String = DEFAULT_PRESET_ID,
	overrides: Dictionary = {}
) -> Dictionary:
	var key: String = preset_id.strip_edges()
	if not STYLE_PRESETS.has(key):
		return {}
	var cfg: Dictionary = STYLE_PRESETS[key] as Dictionary
	var gc: Dictionary = (cfg["default_ground_cover"] as Dictionary).duplicate(true)
	var packet: Dictionary = {
		"preset_id": key,
		"ground_cover": gc,
		"surface_role": "auto",
	}
	for k_v: Variant in overrides.keys():
		var k: String = str(k_v)
		if k == "ground_cover" and overrides[k] is Dictionary:
			var ov_gc: Dictionary = overrides[k] as Dictionary
			for gk_v: Variant in ov_gc.keys():
				gc[str(gk_v)] = ov_gc[gk_v]
			packet["ground_cover"] = gc
		else:
			packet[k] = overrides[k]
	return packet


# ------------------------------------------------------------------------------
# Strict Packet Validation (Atomic Pre-Flight Before Any Shader Mutation)
# ------------------------------------------------------------------------------

static func _is_finite_number(v: Variant) -> bool:
	if v is int:
		return true
	if v is float:
		var fv: float = float(v)
		return (not is_nan(fv)) and (not is_inf(fv))
	return false


static func _validate_optional_range(
	packet: Dictionary,
	key: String,
	min_v: float,
	max_v: float
) -> String:
	if not packet.has(key):
		return ""
	var raw: Variant = packet[key]
	if not _is_finite_number(raw):
		return "optional field '%s' must be a finite number" % key
	var fval: float = float(raw)
	if fval < min_v or fval > max_v:
		return "optional field '%s' = %.5f out of range [%.5f, %.5f]" % [key, fval, min_v, max_v]
	return ""


static func validate_packet(packet: Dictionary) -> Dictionary:
	if packet.is_empty():
		return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "packet is empty"}

	if not packet.has("preset_id") or not (packet["preset_id"] is String):
		return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "missing or non-String 'preset_id'"}

	var preset_id: String = (packet["preset_id"] as String).strip_edges()
	if not STYLE_PRESETS.has(preset_id):
		return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "unknown preset_id '%s'" % preset_id}

	var cover_src: Dictionary = packet
	if packet.has("ground_cover"):
		if not (packet["ground_cover"] is Dictionary):
			return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "'ground_cover' must be a Dictionary"}
		cover_src = packet["ground_cover"] as Dictionary

	for req_k: String in REQUIRED_GROUND_COVER_KEYS:
		if not cover_src.has(req_k):
			return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "missing required ground_cover key '%s'" % req_k}

	var raw_sub: Variant = cover_src["substrate"]
	if not _is_finite_number(raw_sub):
		return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "ground_cover.substrate must be an integer in [0, 7]"}
	var sub_f: float = float(raw_sub)
	if absf(sub_f - roundf(sub_f)) > 1e-5:
		return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "ground_cover.substrate must be a whole integer in [0, 7]"}
	var sub_i: int = int(roundf(sub_f))
	if sub_i < 0 or sub_i > 7:
		return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "ground_cover.substrate %d out of range [0, 7]" % sub_i}

	for w_key: String in ["paving", "soil", "moss", "gravel", "wear", "runoff", "snow"]:
		var w_raw: Variant = cover_src[w_key]
		if not _is_finite_number(w_raw):
			return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "ground_cover.%s must be a finite number" % w_key}
		var w_val: float = float(w_raw)
		if w_val < 0.0 or w_val > 1.0:
			return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "ground_cover.%s = %.4f out of [0.0, 1.0]" % [w_key, w_val]}

	if packet.has("surface_role"):
		if not (packet["surface_role"] is String):
			return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "'surface_role' must be a String"}
		var role_s: String = (packet["surface_role"] as String).strip_edges().to_lower()
		if not VALID_SURFACE_ROLES.has(role_s):
			return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "unknown surface_role '%s'" % role_s}

	if packet.has("use_substrate_override") and not (packet["use_substrate_override"] is bool):
		return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "'use_substrate_override' must be a bool"}

	if packet.has("lighting_frame") and not (packet["lighting_frame"] is Dictionary):
		return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "'lighting_frame' must be a Dictionary"}

	var optional_checks: Array = [
		["style_blend", 0.0, 1.0],
		["stone_unit_m", 0.25, 2.0],
		["stone_aspect", 0.45, 2.0],
		["wall_course_m", 0.25, 2.0],
		["mortar_width", 0.015, 0.16],
		["voxel_grain_m", 0.03125, 0.25],
		["stone_relief_scale", 0.25, 2.0],
		["macro_scale_m", 12.0, 48.0],
		["macro_strength", 0.0, 1.0],
		["patch_scale_m", 0.8, 4.0],
		["patch_strength", 0.0, 1.0],
		["grain_strength", 0.0, 1.0],
		["antitiling_strength", 0.0, 1.0],
		["antitiling_cell_m", 2.5, 16.0],
		["curb_intrusion", 0.0, 1.0],
		["waterline_y_m", -8.0, 64.0],
		["wet_band_height_m", 0.25, 8.0],
		["wet_darkening", 0.0, 0.85],
		["wet_spec_boost", 0.0, 1.0],
		["wetness_global", 0.0, 1.0],
		["ao_strength", 0.0, 1.0],
		["ao_light_affect", 0.0, 0.28],
		["stone_roughness", 0.45, 0.86],
		["wet_roughness", 0.14, 0.38],
		["strata_emphasis", 0.0, 1.5],
	]
	for chk: Array in optional_checks:
		var err_msg: String = _validate_optional_range(packet, str(chk[0]), float(chk[1]), float(chk[2]))
		if not err_msg.is_empty():
			return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": err_msg}

	return {
		"ok": true,
		"error": OK,
		"reason": "",
		"preset_id": preset_id,
		"ground_cover": {
			"substrate": sub_i,
			"paving": float(cover_src["paving"]),
			"soil": float(cover_src["soil"]),
			"moss": float(cover_src["moss"]),
			"gravel": float(cover_src["gravel"]),
			"wear": float(cover_src["wear"]),
			"runoff": float(cover_src["runoff"]),
			"snow": float(cover_src["snow"]),
		},
	}


# ------------------------------------------------------------------------------
# Authoritative Public Binding API (`bind_ground_cover`)
# ------------------------------------------------------------------------------

static func _collect_shader_uniform_set(shader: Shader) -> Dictionary:
	var out: Dictionary = {}
	if shader == null or not is_instance_valid(shader):
		return out
	for u_v: Variant in shader.get_shader_uniform_list():
		if u_v is Dictionary:
			var uname: String = str((u_v as Dictionary).get("name", ""))
			if not uname.is_empty():
				out[uname] = true
	return out


## Resolves the complete deterministic uniform dictionary from a validated packet and preset.
static func resolve_uniform_bundle(packet: Dictionary) -> Dictionary:
	var val: Dictionary = validate_packet(packet)
	if not bool(val.get("ok", false)):
		return {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": str(val.get("reason", "invalid packet"))}

	var preset_id: String = str(val["preset_id"])
	var cfg: Dictionary = STYLE_PRESETS[preset_id] as Dictionary
	var gc: Dictionary = val["ground_cover"] as Dictionary

	var stone_unit_m: float = float(packet.get("stone_unit_m", cfg["v07_ground_stone_unit_m"]))
	var stone_aspect: float = float(packet.get("stone_aspect", cfg["v07_ground_stone_aspect"]))
	# Keep wall course scale strictly equal to stone_unit_m unless explicitly overridden
	var wall_course_m: float = float(packet.get("wall_course_m", stone_unit_m))
	var waterline_y_m: float = float(packet.get("waterline_y_m", cfg["v07_ground_waterline_y_m"]))
	var wet_band_h_m: float = float(packet.get("wet_band_height_m", cfg["v07_ground_wet_band_height_m"]))

	# Optional LightingFrame wetness alignment (non-sticky: defaults cleanly back to preset on switch)
	var base_wet_global: float = float(cfg["default_wetness_global"])
	if packet.has("lighting_frame"):
		var lf: Dictionary = packet["lighting_frame"] as Dictionary
		var intent_d: Dictionary = lf.get("intent", {}) as Dictionary
		if intent_d.has("wetness") and _is_finite_number(intent_d["wetness"]):
			base_wet_global = clampf(maxf(base_wet_global, float(intent_d["wetness"])), 0.0, 1.0)
	var wetness_global: float = float(packet.get("wetness_global", base_wet_global))

	var uniforms: Dictionary = {
		# Shared v0.7 ground unification contract
		"v07_ground_style_preset": int(cfg["v07_ground_style_preset"]),
		"v07_ground_style_blend": float(packet.get("style_blend", cfg["v07_ground_style_blend"])),
		"v07_ground_stone_unit_m": stone_unit_m,
		"v07_ground_stone_aspect": stone_aspect,
		"v07_ground_wall_course_m": wall_course_m,
		"v07_ground_mortar_width": float(packet.get("mortar_width", cfg["v07_ground_mortar_width"])),
		"v07_ground_voxel_grain_m": float(packet.get("voxel_grain_m", cfg["v07_ground_voxel_grain_m"])),
		"v07_ground_stone_relief_scale": float(packet.get("stone_relief_scale", cfg["v07_ground_stone_relief_scale"])),
		"v07_ground_macro_scale_m": float(packet.get("macro_scale_m", cfg["v07_ground_macro_scale_m"])),
		"v07_ground_macro_strength": float(packet.get("macro_strength", cfg["v07_ground_macro_strength"])),
		"v07_ground_patch_scale_m": float(packet.get("patch_scale_m", cfg["v07_ground_patch_scale_m"])),
		"v07_ground_patch_strength": float(packet.get("patch_strength", cfg["v07_ground_patch_strength"])),
		"v07_ground_grain_strength": float(packet.get("grain_strength", cfg["v07_ground_grain_strength"])),
		"v07_ground_antitiling_strength": float(packet.get("antitiling_strength", cfg["v07_ground_antitiling_strength"])),
		"v07_ground_antitiling_cell_m": float(packet.get("antitiling_cell_m", cfg["v07_ground_antitiling_cell_m"])),
		"v07_ground_substrate_id": int(gc["substrate"]),
		"v07_ground_use_substrate_override": bool(packet.get("use_substrate_override", false)),
		"v07_ground_cover_paving": float(gc["paving"]),
		"v07_ground_cover_soil": float(gc["soil"]),
		"v07_ground_cover_moss": float(gc["moss"]),
		"v07_ground_cover_gravel": float(gc["gravel"]),
		"v07_ground_cover_wear": float(gc["wear"]),
		"v07_ground_cover_runoff": float(gc["runoff"]),
		"v07_ground_cover_snow": float(gc["snow"]),
		"v07_ground_curb_intrusion": float(packet.get("curb_intrusion", cfg["v07_ground_curb_intrusion"])),
		"v07_ground_waterline_y_m": waterline_y_m,
		"v07_ground_wet_band_height_m": wet_band_h_m,
		"v07_ground_wet_darkening": float(packet.get("wet_darkening", cfg["v07_ground_wet_darkening"])),
		"v07_ground_wet_spec_boost": float(packet.get("wet_spec_boost", cfg["v07_ground_wet_spec_boost"])),
		"v07_ground_ao_strength": float(packet.get("ao_strength", cfg["v07_ground_ao_strength"])),
		"v07_ground_ao_light_affect": float(packet.get("ao_light_affect", cfg["v07_ground_ao_light_affect"])),
		"v07_ground_stone_tint": cfg["v07_ground_stone_tint"],
		"v07_ground_mortar_tint": cfg["v07_ground_mortar_tint"],
		"v07_ground_soil_tint": cfg["v07_ground_soil_tint"],
		"v07_ground_moss_tint": cfg["v07_ground_moss_tint"],
		"v07_ground_gravel_tint": cfg["v07_ground_gravel_tint"],
		"v07_ground_stone_roughness": float(packet.get("stone_roughness", cfg["v07_ground_stone_roughness"])),
		"v07_ground_wet_roughness": float(packet.get("wet_roughness", cfg["v07_ground_wet_roughness"])),
		"v07_ground_strata_emphasis": float(packet.get("strata_emphasis", cfg["v07_ground_strata_emphasis"])),
		# Regional harmony alignment (reset cleanly on every preset switch)
		"regional_style_preset": int(cfg["regional_style_preset"]),
		"regional_harmony_strength": float(cfg["regional_harmony_strength"]),
		"regional_macro_breakup_strength": float(cfg["regional_macro_breakup_strength"]),
		# Shared wetness global
		"wetness_global": wetness_global,
	}

	var cobble_compat: Dictionary = {
		"relief_strength": float(cfg["cobble_relief_strength"]),
		"mortar_depth": float(cfg["cobble_mortar_depth"]),
		"moss_intensity": float(cfg["cobble_moss_intensity"]),
		"wheel_rut_strength": float(cfg["cobble_wheel_rut_strength"]),
		"waterline_height_m": waterline_y_m,
		"weathering_strength": float(cfg["cobble_weathering_strength"]),
	}

	var terrain_compat: Dictionary = {
		"voxel_grid_size_m": float(cfg["terrain_voxel_grid_size_m"]),
		"relief_strength": float(cfg["terrain_relief_strength"]),
		"strata_contrast": float(cfg["terrain_strata_contrast"]),
		"wet_shore_height_m": float(cfg["terrain_wet_shore_height_m"]),
		"semantic_moss_strength": float(cfg["terrain_semantic_moss_strength"]),
		"semantic_contact_ao_strength": float(cfg["terrain_semantic_contact_ao_strength"]),
	}

	return {
		"ok": true,
		"error": OK,
		"preset_id": preset_id,
		"ground_cover": gc,
		"uniforms": uniforms,
		"cobble_compat": cobble_compat,
		"terrain_compat": terrain_compat,
	}


## Required public WP-070-P API: validates `packet` atomically and binds unified ground/rock/paving
## shader uniforms onto `material` (`seed_terrain_triplanar_pbr.gdshader` or
## `capital_cobble_relief.gdshader`) with strictly zero residual state across preset switches.
func bind_ground_cover(
	material: ShaderMaterial,
	packet: Dictionary
) -> Error:
	if material == null or not is_instance_valid(material):
		_last_bound_summary = {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "material is null or invalid"}
		return ERR_INVALID_PARAMETER
	if material.shader == null or not is_instance_valid(material.shader):
		_last_bound_summary = {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "material.shader is null"}
		return ERR_INVALID_PARAMETER

	var declared: Dictionary = _collect_shader_uniform_set(material.shader)
	if not declared.has("v07_ground_style_preset") or not declared.has("v07_ground_stone_unit_m"):
		_last_bound_summary = {
			"ok": false,
			"error": ERR_INVALID_PARAMETER,
			"reason": "shader does not include seed_ground_material_v07.gdshaderinc",
		}
		return ERR_INVALID_PARAMETER

	var bundle: Dictionary = resolve_uniform_bundle(packet)
	if not bool(bundle.get("ok", false)):
		_last_bound_summary = {
			"ok": false,
			"error": ERR_INVALID_PARAMETER,
			"reason": str(bundle.get("reason", "malformed packet")),
		}
		return ERR_INVALID_PARAMETER

	var shared_u: Dictionary = bundle["uniforms"] as Dictionary
	var is_cobble_shader: bool = declared.has("mortar_depth") and declared.has("waterline_height_m")
	var is_terrain_shader: bool = declared.has("use_relief_semantic_channels") and declared.has("semantic_strata_scale_m")

	var written_count: int = 0
	for uname_v: Variant in shared_u.keys():
		var uname: String = str(uname_v)
		if declared.has(uname):
			material.set_shader_parameter(uname, shared_u[uname])
			written_count += 1

	if is_cobble_shader:
		var c_compat: Dictionary = bundle["cobble_compat"] as Dictionary
		for uname_v: Variant in c_compat.keys():
			var uname: String = str(uname_v)
			if declared.has(uname):
				material.set_shader_parameter(uname, c_compat[uname])
				written_count += 1
	elif is_terrain_shader:
		var t_compat: Dictionary = bundle["terrain_compat"] as Dictionary
		for uname_v: Variant in t_compat.keys():
			var uname: String = str(uname_v)
			if declared.has(uname):
				material.set_shader_parameter(uname, t_compat[uname])
				written_count += 1

	_bind_count += 1
	_last_bound_summary = {
		"ok": true,
		"error": OK,
		"preset_id": str(bundle["preset_id"]),
		"shader_kind": "cobble" if is_cobble_shader else ("terrain" if is_terrain_shader else "custom_v07_ground"),
		"written_uniform_count": written_count,
		"bind_count": _bind_count,
		"stone_unit_m": float(shared_u["v07_ground_stone_unit_m"]),
		"wall_course_m": float(shared_u["v07_ground_wall_course_m"]),
	}
	return OK


func bind_preset(
	material: ShaderMaterial,
	preset_id: String,
	overrides: Dictionary = {}
) -> Error:
	var packet: Dictionary = build_default_packet(preset_id, overrides)
	if packet.is_empty():
		_last_bound_summary = {"ok": false, "error": ERR_INVALID_PARAMETER, "reason": "unknown preset_id '%s'" % preset_id}
		return ERR_INVALID_PARAMETER
	return bind_ground_cover(material, packet)


## Binds BOTH a terrain ShaderMaterial and a cobble/foundation/retaining-wall ShaderMaterial from
## ONE unified packet so lithology, wetness, and world-space stone scale stay strictly 1:1.
func bind_material_pair(
	terrain_mat: ShaderMaterial,
	cobble_mat: ShaderMaterial,
	packet: Dictionary
) -> Error:
	var val: Dictionary = validate_packet(packet)
	if not bool(val.get("ok", false)):
		return ERR_INVALID_PARAMETER
	if terrain_mat == null or not is_instance_valid(terrain_mat) or terrain_mat.shader == null:
		return ERR_INVALID_PARAMETER
	if cobble_mat == null or not is_instance_valid(cobble_mat) or cobble_mat.shader == null:
		return ERR_INVALID_PARAMETER
	var decl_t: Dictionary = _collect_shader_uniform_set(terrain_mat.shader)
	var decl_c: Dictionary = _collect_shader_uniform_set(cobble_mat.shader)
	if not decl_t.has("v07_ground_stone_unit_m") or not decl_c.has("v07_ground_stone_unit_m"):
		return ERR_INVALID_PARAMETER
	var err_t: Error = bind_ground_cover(terrain_mat, packet)
	if err_t != OK:
		return err_t
	return bind_ground_cover(cobble_mat, packet)


func get_last_bound_summary() -> Dictionary:
	return _last_bound_summary.duplicate(true)


# ------------------------------------------------------------------------------
# Uniform Snapshot & Cross-Shader Stone Scale Parity Diagnostics
# ------------------------------------------------------------------------------

static func snapshot_material_uniforms(material: ShaderMaterial) -> Dictionary:
	var snap: Dictionary = {}
	if material == null or not is_instance_valid(material) or material.shader == null:
		return snap
	var declared: Dictionary = _collect_shader_uniform_set(material.shader)
	for uname: String in get_managed_uniform_names():
		if declared.has(uname):
			var v: Variant = material.get_shader_parameter(uname)
			if v is Color:
				var c: Color = v as Color
				snap[uname] = [snappedf(c.r, 0.0001), snappedf(c.g, 0.0001), snappedf(c.b, 0.0001), snappedf(c.a, 0.0001)]
			elif v is float:
				snap[uname] = snappedf(float(v), 0.00001)
			else:
				snap[uname] = v
	return snap


static func compare_uniform_snapshots(a: Dictionary, b: Dictionary) -> Array[String]:
	var diffs: Array[String] = []
	var all_keys: Dictionary = {}
	for k_v: Variant in a.keys():
		all_keys[str(k_v)] = true
	for k_v: Variant in b.keys():
		all_keys[str(k_v)] = true
	var sorted_keys: Array = all_keys.keys()
	sorted_keys.sort()
	for k_v: Variant in sorted_keys:
		var k: String = str(k_v)
		if not a.has(k) or not b.has(k):
			diffs.append("key_mismatch:%s" % k)
			continue
		if a[k] != b[k]:
			diffs.append("%s:%s!=%s" % [k, str(a[k]), str(b[k])])
	return diffs


static func check_stone_scale_parity(
	terrain_mat: ShaderMaterial,
	cobble_mat: ShaderMaterial,
	tolerance: float = 0.0001
) -> Dictionary:
	if terrain_mat == null or cobble_mat == null or terrain_mat.shader == null or cobble_mat.shader == null:
		return {"parity_ok": false, "scale_ratio": 0.0, "reason": "null material or shader"}

	var t_unit: float = float(terrain_mat.get_shader_parameter("v07_ground_stone_unit_m"))
	var c_unit: float = float(cobble_mat.get_shader_parameter("v07_ground_stone_unit_m"))
	var t_wall: float = float(terrain_mat.get_shader_parameter("v07_ground_wall_course_m"))
	var c_wall: float = float(cobble_mat.get_shader_parameter("v07_ground_wall_course_m"))
	var t_aspect: float = float(terrain_mat.get_shader_parameter("v07_ground_stone_aspect"))
	var c_aspect: float = float(cobble_mat.get_shader_parameter("v07_ground_stone_aspect"))
	var t_grain: float = float(terrain_mat.get_shader_parameter("v07_ground_voxel_grain_m"))
	var c_grain: float = float(cobble_mat.get_shader_parameter("v07_ground_voxel_grain_m"))
	var t_mortar: float = float(terrain_mat.get_shader_parameter("v07_ground_mortar_width"))
	var c_mortar: float = float(cobble_mat.get_shader_parameter("v07_ground_mortar_width"))

	if t_unit <= 1e-6 or c_unit <= 1e-6 or t_aspect <= 1e-6 or t_grain <= 1e-6 or t_mortar <= 1e-6:
		return {"parity_ok": false, "scale_ratio": 0.0, "reason": "non-positive scale uniform"}

	var ground_ratio: float = c_unit / t_unit
	var wall_to_ground_ratio: float = c_wall / c_unit
	var wall_to_terrain_ratio: float = c_wall / t_unit
	var terrain_wall_ratio: float = t_wall / t_unit
	var aspect_ratio: float = c_aspect / t_aspect
	var grain_ratio: float = c_grain / t_grain
	var mortar_ratio: float = c_mortar / t_mortar

	var ratios: Array[float] = [
		ground_ratio,
		wall_to_ground_ratio,
		wall_to_terrain_ratio,
		terrain_wall_ratio,
		aspect_ratio,
		grain_ratio,
		mortar_ratio,
	]
	var max_dev: float = 0.0
	var worst_ratio: float = 1.0
	for r: float in ratios:
		var d: float = absf(r - 1.0)
		if d > max_dev:
			max_dev = d
			worst_ratio = r

	return {
		"parity_ok": max_dev <= tolerance,
		"scale_ratio": worst_ratio,
		"max_ratio_deviation": max_dev,
		"ground_scale_ratio": ground_ratio,
		"wall_to_ground_ratio": wall_to_ground_ratio,
		"wall_to_terrain_ratio": wall_to_terrain_ratio,
		"terrain_wall_ratio": terrain_wall_ratio,
		"aspect_ratio": aspect_ratio,
		"grain_ratio": grain_ratio,
		"mortar_ratio": mortar_ratio,
		"terrain_stone_unit_m": t_unit,
		"cobble_stone_unit_m": c_unit,
		"cobble_wall_course_m": c_wall,
	}


# ------------------------------------------------------------------------------
# CPU Mirror of Shader World-Space Anti-Tiling Field + 1-8 m 2D Autocorrelation
# ------------------------------------------------------------------------------

static func _fract_f(x: float) -> float:
	return x - floorf(x)


static func _fract_v2(v: Vector2) -> Vector2:
	return Vector2(v.x - floorf(v.x), v.y - floorf(v.y))


static func _smoothstep_f(e0: float, e1: float, x: float) -> float:
	var denom: float = e1 - e0
	if absf(denom) <= 1e-7:
		return 1.0 if x >= e1 else 0.0
	var t: float = clampf((x - e0) / denom, 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


static func _gnd_hash21(p: Vector2) -> float:
	var px: float = _fract_f(p.x * 0.1031)
	var py: float = _fract_f(p.y * 0.1030)
	var pz: float = _fract_f(p.x * 0.0973)
	var d: float = px * (py + 33.33) + py * (pz + 33.33) + pz * (px + 33.33)
	px += d
	py += d
	pz += d
	return _fract_f((px + py) * pz)


static func _gnd_hash22(p: Vector2) -> Vector2:
	var px: float = _fract_f(p.x * 0.1031)
	var py: float = _fract_f(p.y * 0.1030)
	var pz: float = _fract_f(p.x * 0.0973)
	var d: float = px * (py + 33.33) + py * (pz + 33.33) + pz * (px + 33.33)
	px += d
	py += d
	pz += d
	return Vector2(_fract_f((px + py) * pz), _fract_f((px + pz) * py))


static func _gnd_rot2(p: Vector2, angle_rad: float) -> Vector2:
	var ca: float = cos(angle_rad)
	var sa: float = sin(angle_rad)
	return Vector2(ca * p.x - sa * p.y, sa * p.x + ca * p.y)


static func _gnd_noise2(p: Vector2) -> float:
	var ix: float = floorf(p.x)
	var iy: float = floorf(p.y)
	var fx: float = p.x - ix
	var fy: float = p.y - iy
	var ux: float = fx * fx * (3.0 - 2.0 * fx)
	var uy: float = fy * fy * (3.0 - 2.0 * fy)
	var a: float = _gnd_hash21(Vector2(ix, iy))
	var b: float = _gnd_hash21(Vector2(ix + 1.0, iy))
	var c: float = _gnd_hash21(Vector2(ix, iy + 1.0))
	var d: float = _gnd_hash21(Vector2(ix + 1.0, iy + 1.0))
	return lerpf(lerpf(a, b, ux), lerpf(c, d, ux), uy)


static func _gnd_fbm3(p_in: Vector2) -> float:
	var p: Vector2 = p_in
	var v: float = 0.0
	var amp: float = 0.5
	for _i: int in range(3):
		v += amp * _gnd_noise2(p)
		p = _gnd_rot2(p * 2.03, 0.618) + Vector2(17.31, -11.47)
		amp *= 0.5
	return v


static func _gnd_simplex_dom_cell(world_xy: Vector2, cell_m: float) -> Dictionary:
	var p: Vector2 = world_xy / maxf(cell_m, 1.0)
	var sx: float = p.x + p.y * 0.57735027
	var sy: float = p.y * 1.15470054
	var ix: float = floorf(sx)
	var iy: float = floorf(sy)
	var fx: float = sx - ix
	var fy: float = sy - iy
	var v0 := Vector2(ix, iy)
	var v1 := Vector2(ix + (1.0 if fx > fy else 0.0), iy + (0.0 if fx > fy else 1.0))
	var v2 := Vector2(ix + 1.0, iy + 1.0)
	var w0: float = 1.0 - maxf(fx, fy)
	var w1: float = absf(fx - fy)
	var w2: float = minf(fx, fy)
	w0 = w0 * w0 * (3.0 - 2.0 * w0)
	w1 = w1 * w1 * (3.0 - 2.0 * w1)
	w2 = w2 * w2 * (3.0 - 2.0 * w2)
	var ws: float = maxf(w0 + w1 + w2, 1e-5)
	w0 /= ws
	w1 /= ws
	w2 /= ws
	var dom: Vector2 = v0 if (w0 >= w1 and w0 >= w2) else (v1 if w1 >= w2 else v2)
	return {"v0": v0, "v1": v1, "v2": v2, "w": Vector3(w0, w1, w2), "dom": dom}


static func _gnd_eval_stochastic_patch_noise(
	world_xy: Vector2,
	patch_scale_m: float,
	cell_m: float,
	antitile_str: float,
	seed_offset: float
) -> float:
	var inv_p: float = 1.0 / clampf(patch_scale_m, 0.8, 4.0)
	if antitile_str <= 0.001:
		return _gnd_fbm3(world_xy * inv_p + Vector2(seed_offset, -seed_offset * 0.7))
	var lat: Dictionary = _gnd_simplex_dom_cell(world_xy, cell_m)
	var verts: Array[Vector2] = [lat["v0"] as Vector2, lat["v1"] as Vector2, lat["v2"] as Vector2]
	var w: Vector3 = lat["w"] as Vector3
	var vals: Array[float] = [0.5, 0.5, 0.5]
	for idx: int in range(3):
		var cid: Vector2 = verts[idx]
		var h_ang: float = _gnd_hash21(cid + Vector2(11.7 + seed_offset, 29.3))
		var h_scl: float = _gnd_hash21(cid + Vector2(43.1, 7.9 + seed_offset))
		var h_off: Vector2 = _gnd_hash22(cid + Vector2(19.4 + seed_offset, 61.2)) * 37.0
		var ang: float = h_ang * TAU * antitile_str
		var scl: float = lerpf(1.0, lerpf(0.79, 1.27, h_scl), antitile_str)
		var uv: Vector2 = _gnd_rot2(world_xy * inv_p * scl, ang) + h_off * antitile_str
		vals[idx] = _gnd_fbm3(uv)
	var denom: float = sqrt(maxf(w.x * w.x + w.y * w.y + w.z * w.z, 0.15))
	var blended: float = 0.5 + (w.x * (vals[0] - 0.5) + w.y * (vals[1] - 0.5) + w.z * (vals[2] - 0.5)) / denom
	return clampf(blended, 0.0, 1.0)


static func _gnd_eval_irregular_flagstone(
	uv: Vector2,
	base_cell: Vector2,
	mortar_w: float,
	antitile_str: float
) -> Vector3:
	var p := Vector2(uv.x / maxf(base_cell.x, 0.18), uv.y / maxf(base_cell.y, 0.18))
	var row_warp: float = (_gnd_noise2(Vector2(p.y * 0.27, p.x * 0.05 + 4.3)) - 0.5) * 0.72 * antitile_str
	var py: float = p.y + row_warp
	var row_idx: float = floorf(py)
	var row_f: float = py - row_idx
	var row_rnd: float = _gnd_hash21(Vector2(row_idx, 13.7))

	var row_width_scale: float = lerpf(1.0, lerpf(0.72, 1.48, _gnd_hash21(Vector2(row_idx, 41.9))), antitile_str)
	var col_warp: float = (_gnd_noise2(Vector2(p.x * 0.31 + row_rnd * 7.0, row_idx * 0.43)) - 0.5) * 0.55 * antitile_str
	var px: float = p.x / row_width_scale + fposmod(row_idx, 2.0) * 0.50 + (row_rnd - 0.5) * 0.62 * antitile_str + col_warp
	var col_idx: float = floorf(px)
	var col_f: float = px - col_idx

	var eff_col_idx: float = col_idx
	var eff_col_f: float = col_f
	if antitile_str > 0.25 and _gnd_hash21(Vector2(floorf(col_idx * 0.5), row_idx * 3.1 + 9.2)) > 0.66:
		var half_p: float = fposmod(col_idx, 2.0)
		eff_col_idx = col_idx - half_p
		eff_col_f = (col_f + half_p) * 0.5

	var eff_row_idx: float = row_idx
	var eff_row_f: float = row_f
	if antitile_str > 0.25 and _gnd_hash21(Vector2(eff_col_idx * 1.7 + 3.3, floorf(row_idx * 0.5))) > 0.72:
		var half_r: float = fposmod(row_idx, 2.0)
		eff_row_idx = row_idx - half_r
		eff_row_f = (row_f + half_r) * 0.5

	var stone_id: float = _gnd_hash21(Vector2(eff_col_idx, eff_row_idx) + Vector2(19.3, 47.1))
	var min_edge: float = minf(minf(eff_col_f, 1.0 - eff_col_f), minf(eff_row_f, 1.0 - eff_row_f))
	var seam: float = 1.0 - _smoothstep_f(maxf(mortar_w * 0.48, 0.001), mortar_w * 1.52, min_edge)
	var bevel: float = _smoothstep_f(mortar_w, mortar_w * 2.45, min_edge)
	var slab_h: float = lerpf(0.76, 0.98, floorf(stone_id * 4.0 + 0.5) * 0.25)
	return Vector3(lerpf(0.08, slab_h, bevel), seam, stone_id)


static func _gnd_eval_voronoi_stone(
	uv: Vector2,
	base_cell: Vector2,
	mortar_w: float,
	jitter_amp: float,
	quantized_step: bool
) -> Vector3:
	var p := Vector2(uv.x / maxf(base_cell.x, 0.18), uv.y / maxf(base_cell.y, 0.18))
	var ip := Vector2(floorf(p.x), floorf(p.y))
	var fp := Vector2(p.x - ip.x, p.y - ip.y)
	var d1: float = 8.0
	var d2: float = 8.0
	var best_id: float = 0.5
	var best_delta := Vector2.ZERO
	for gy: int in range(-1, 2):
		for gx: int in range(-1, 2):
			var g := Vector2(float(gx), float(gy))
			var cell: Vector2 = ip + g
			var rnd: Vector2 = _gnd_hash22(cell + Vector2(3.1, 17.9))
			var pt: Vector2 = g + Vector2(0.5, 0.5) + (rnd - Vector2(0.5, 0.5)) * clampf(jitter_amp, 0.15, 0.88)
			var diff: Vector2 = pt - fp
			var dist: float = diff.dot(diff)
			if dist < d1:
				d2 = d1
				d1 = dist
				best_delta = diff
				best_id = _gnd_hash21(cell + Vector2(29.7, 11.3))
			elif dist < d2:
				d2 = dist
	var edge_dist: float = maxf(sqrt(d2) - sqrt(d1), 0.0)
	var chip: float = (_gnd_noise2(p * 3.8 + Vector2(best_id * 11.0, best_id * 11.0)) - 0.5) * (0.048 if quantized_step else 0.018)
	var eff_edge: float = maxf(edge_dist + chip, 0.0)
	var seam_thresh: float = mortar_w * (1.55 if quantized_step else 1.35)
	var seam: float = 1.0 - _smoothstep_f(maxf(seam_thresh * 0.48, 0.001), seam_thresh * 1.52, eff_edge)
	var crown: float = _smoothstep_f(seam_thresh * 0.75, seam_thresh + (0.14 if quantized_step else 0.24), eff_edge)
	var base_h: float = lerpf(0.60, 1.0, (floorf(best_id * 4.0 + 0.5) * 0.25) if quantized_step else best_id)
	var dome: float = 1.0 if quantized_step else clampf(1.0 - best_delta.dot(best_delta) * 0.42, 0.65, 1.0)
	return Vector3(lerpf(0.05, base_h * dome, crown), seam, best_id)


static func _gnd_eval_stone_cell_domain(
	world_xz: Vector2,
	cell_id: Vector2,
	gentle_warp: Vector2,
	base_cell: Vector2,
	style_idx: int,
	mortar_w: float,
	at_str: float
) -> Vector3:
	var ang_h: float = _gnd_hash21(cell_id + Vector2(17.3, 41.9))
	var scl_h: float = _gnd_hash21(cell_id + Vector2(61.7, 9.1))
	var off: Vector2 = _gnd_hash22(cell_id + Vector2(23.9, 53.3)) * 13.7
	if style_idx == 0:
		var bay_ang: float = floorf(ang_h * 4.0) * 0.78539816 * at_str
		var bay_scl: float = lerpf(1.0, lerpf(0.88, 1.14, scl_h), at_str)
		var p_uv: Vector2 = _gnd_rot2(world_xz + gentle_warp * (0.28 * at_str), bay_ang) + off * (0.45 * at_str)
		return _gnd_eval_irregular_flagstone(p_uv, base_cell * bay_scl, mortar_w * 0.85, at_str)
	elif style_idx == 1:
		var cob_ang: float = ang_h * TAU * at_str
		var cob_scl: float = lerpf(1.0, lerpf(0.86, 1.18, scl_h), at_str)
		var p_uv: Vector2 = _gnd_rot2(world_xz + gentle_warp * (0.65 * at_str), cob_ang) + off * at_str
		var vor: Vector3 = _gnd_eval_voronoi_stone(p_uv, base_cell * 0.76 * cob_scl, mortar_w * 1.05, 0.74, false)
		var crs: Vector3 = _gnd_eval_irregular_flagstone(p_uv, Vector2(base_cell.x * 0.88, base_cell.y * 0.78) * cob_scl, mortar_w * 1.10, at_str)
		var pmix: float = _smoothstep_f(0.28, 0.74, _gnd_fbm3(world_xz * 0.24 + Vector2(9.2, -15.4)))
		return vor.lerp(crs, pmix * 0.38)
	var rough_ang: float = ang_h * TAU * at_str
	var rough_scl: float = lerpf(1.0, lerpf(0.84, 1.22, scl_h), at_str)
	var p_uv: Vector2 = _gnd_rot2(world_xz + gentle_warp * (0.82 * at_str), rough_ang) + off * at_str
	return _gnd_eval_voronoi_stone(p_uv, Vector2(base_cell.x * 0.96, base_cell.y * 0.92) * rough_scl, mortar_w * 1.22, 0.84, true)


static func _evaluate_ground_field_from_uniforms(
	world_xz: Vector2,
	u: Dictionary,
	enable_antitiling: bool
) -> Dictionary:
	var style_idx: int = int(u["v07_ground_style_preset"])
	var unit_m: float = float(u["v07_ground_stone_unit_m"])
	var aspect: float = float(u["v07_ground_stone_aspect"])
	var mortar_w: float = float(u["v07_ground_mortar_width"])
	var grain_m: float = float(u["v07_ground_voxel_grain_m"])
	var macro_m: float = float(u["v07_ground_macro_scale_m"])
	var patch_m: float = float(u["v07_ground_patch_scale_m"])
	var at_str: float = float(u["v07_ground_antitiling_strength"]) if enable_antitiling else 0.0
	var cell_m: float = float(u["v07_ground_antitiling_cell_m"])

	# Frequency 1: Macro 12-48 m geology brightness trend (present in both anti-tiled & periodic)
	var inv_m1: float = 1.0 / clampf(macro_m, 12.0, 48.0)
	var macro_geo: float = _gnd_fbm3(world_xz * inv_m1)

	if not enable_antitiling:
		# Naive periodic 2.0 m repeating stone tile control (classic repeating grid artifact)
		var tile_period_m: float = 2.0
		var local_tile := Vector2(fposmod(world_xz.x, tile_period_m), fposmod(world_xz.y, tile_period_m))
		var base_cell := Vector2(tile_period_m * 0.5, tile_period_m * 0.5 * aspect)
		var tp := Vector2(local_tile.x / base_cell.x, local_tile.y / base_cell.y)
		var row_i: float = floorf(tp.y)
		var sx: float = tp.x + fposmod(row_i, 2.0) * 0.5
		var cid := Vector2(fposmod(floorf(sx), 2.0), fposmod(row_i, 3.0))
		var fx: float = _fract_f(sx)
		var fy: float = _fract_f(tp.y)
		var me: float = minf(minf(fx, 1.0 - fx), minf(fy, 1.0 - fy))
		var seam_c: float = 1.0 - _smoothstep_f(mortar_w * 0.5, mortar_w * 1.4, me)
		var sid_c: float = _gnd_hash21(cid + Vector2(19.3, 47.1))
		var patch_c: float = _gnd_fbm3(local_tile * 1.4 + Vector2(3.1, 7.2))
		var luma_c: float = lerpf(0.46 + 0.16 * sid_c, 0.18, seam_c) * lerpf(0.84, 1.16, patch_c) * lerpf(0.88, 1.12, macro_geo)
		return {"ok": true, "luma": luma_c, "mortar": seam_c, "stone_id": sid_c, "macro": macro_geo}

	# World-space stochastic cell-rotated anti-tiling synthesis matching `seed_ground_material_v07.gdshaderinc`
	var patch_wear: float = _gnd_eval_stochastic_patch_noise(world_xz, patch_m, cell_m, at_str, 5.1)
	var patch_moss: float = _gnd_eval_stochastic_patch_noise(world_xz, clampf(patch_m * 0.78, 0.8, 4.0), cell_m * 1.13, at_str, 23.7)
	var patch_intr: float = _gnd_eval_stochastic_patch_noise(world_xz, clampf(patch_m * 1.18, 0.8, 4.0), cell_m * 0.89, at_str, 51.3)

	var lat: Dictionary = _gnd_simplex_dom_cell(world_xz, cell_m)
	var v0: Vector2 = lat["v0"] as Vector2
	var v1: Vector2 = lat["v1"] as Vector2
	var v2: Vector2 = lat["v2"] as Vector2
	var wv: Vector3 = lat["w"] as Vector3
	var c_a: Vector2 = v0
	var w_a: float = wv.x
	var c_b: Vector2 = v1
	var w_b: float = wv.y
	if wv.y > w_a:
		c_b = c_a
		w_b = w_a
		c_a = v1
		w_a = wv.y
	if wv.z > w_a:
		c_b = c_a
		w_b = w_a
		c_a = v2
		w_a = wv.z
	elif wv.z > w_b:
		c_b = v2
		w_b = wv.z

	var gentle_warp := Vector2(
		_gnd_fbm3(world_xz * 0.17 + Vector2(4.1, -9.3)) - 0.5,
		_gnd_fbm3(world_xz * 0.17 + Vector2(-12.7, 6.8)) - 0.5
	)

	var base_cell := Vector2(unit_m, unit_m * aspect)
	var res_a: Vector3 = _gnd_eval_stone_cell_domain(world_xz, c_a, gentle_warp, base_cell, style_idx, mortar_w, at_str)
	var stone_res: Vector3 = res_a
	if (w_a - w_b) < 0.28 and at_str > 0.001:
		var res_b: Vector3 = _gnd_eval_stone_cell_domain(world_xz, c_b, gentle_warp, base_cell, style_idx, mortar_w, at_str)
		var delta_w: float = (w_a - w_b) + (res_a.x - res_b.x) * 0.12
		var alpha_a: float = _smoothstep_f(-0.14, 0.14, delta_w)
		stone_res = res_b.lerp(res_a, alpha_a)

	var inv_g: float = 1.0 / clampf(grain_m, 0.03125, 0.25)
	var g_a: float = _gnd_hash21(Vector2(floorf(world_xz.x * inv_g), floorf(world_xz.y * inv_g)) + Vector2(5.3, 21.7))
	var g_rot: Vector2 = _gnd_rot2(world_xz, 0.4636476)
	var g_b: float = _gnd_hash21(Vector2(floorf(g_rot.x * inv_g * 1.5), floorf(g_rot.y * inv_g * 1.5)) + Vector2(37.1, 9.4))
	var grain: float = g_a * 0.62 + g_b * 0.38

	var stone_col: Color = u["v07_ground_stone_tint"] as Color
	var mortar_col: Color = u["v07_ground_mortar_tint"] as Color
	var stone_luma: float = stone_col.r * 0.299 + stone_col.g * 0.587 + stone_col.b * 0.114
	var mortar_luma: float = mortar_col.r * 0.299 + mortar_col.g * 0.587 + mortar_col.b * 0.114
	var base_luma: float = lerpf(stone_luma * lerpf(0.84, 1.16, stone_res.z), mortar_luma, stone_res.y * 0.82)
	var patch_mod: float = lerpf(0.86, 1.14, patch_wear * 0.42 + patch_moss * 0.30 + patch_intr * 0.28)
	var luma: float = (base_luma * patch_mod + (grain - 0.5) * 0.045) * lerpf(0.88, 1.12, macro_geo)

	return {
		"ok": true,
		"luma": luma,
		"mortar": stone_res.y,
		"stone_id": stone_res.z,
		"macro": macro_geo,
		"patch_wear": patch_wear,
		"patch_moss": patch_moss,
		"patch_intrusion": patch_intr,
		"grain": grain,
	}


## Bit-aligned GDScript mirror of `seed_ground_material_v07.gdshaderinc` ground luminance synthesis.
## When `enable_antitiling == false`, evaluates a naive periodic tiled control (`period = 2.0 m`
## block tile) so the 1-8 m 2D autocorrelation diagnostic directly contrasts anti-tiled vs periodic.
static func evaluate_ground_field_sample(
	world_xz: Vector2,
	preset_id: String = DEFAULT_PRESET_ID,
	packet: Dictionary = {},
	enable_antitiling: bool = true
) -> Dictionary:
	var eff_packet: Dictionary = packet if not packet.is_empty() else build_default_packet(preset_id)
	var bundle: Dictionary = resolve_uniform_bundle(eff_packet)
	if not bool(bundle.get("ok", false)):
		return {"ok": false, "luma": 0.5}
	return _evaluate_ground_field_from_uniforms(world_xz, bundle["uniforms"] as Dictionary, enable_antitiling)


static func _fft_1d_inplace(re: PackedFloat64Array, im: PackedFloat64Array, inverse: bool) -> void:
	var n: int = re.size()
	var j: int = 0
	for i: int in range(1, n):
		var bit: int = n >> 1
		while (j & bit) != 0:
			j ^= bit
			bit >>= 1
		j ^= bit
		if i < j:
			var tr: float = re[i]
			var ti: float = im[i]
			re[i] = re[j]
			im[i] = im[j]
			re[j] = tr
			im[j] = ti

	var length: int = 2
	var sign_dir: float = 1.0 if inverse else -1.0
	while length <= n:
		var ang: float = sign_dir * TAU / float(length)
		var wlen_r: float = cos(ang)
		var wlen_i: float = sin(ang)
		var half: int = length >> 1
		var i: int = 0
		while i < n:
			var wr: float = 1.0
			var wi: float = 0.0
			for k: int in range(half):
				var u_idx: int = i + k
				var v_idx: int = i + k + half
				var ur: float = re[u_idx]
				var ui: float = im[u_idx]
				var vr: float = re[v_idx] * wr - im[v_idx] * wi
				var vi: float = re[v_idx] * wi + im[v_idx] * wr
				re[u_idx] = ur + vr
				im[u_idx] = ui + vi
				re[v_idx] = ur - vr
				im[v_idx] = ui - vi
				var next_wr: float = wr * wlen_r - wi * wlen_i
				wi = wr * wlen_i + wi * wlen_r
				wr = next_wr
			i += length
		length <<= 1

	if inverse:
		var inv_n: float = 1.0 / float(n)
		for i: int in range(n):
			re[i] *= inv_n
			im[i] *= inv_n


static func _separable_box_blur(
	src: PackedFloat64Array,
	width: int,
	height: int,
	radius: int
) -> PackedFloat64Array:
	var r: int = clampi(radius, 1, maxi(1, mini(width, height) / 2))
	var tmp := PackedFloat64Array()
	tmp.resize(width * height)
	var out := PackedFloat64Array()
	out.resize(width * height)

	# Horizontal pass with prefix sums
	var pref := PackedFloat64Array()
	pref.resize(width + 1)
	for y: int in range(height):
		var row_off: int = y * width
		pref[0] = 0.0
		for x: int in range(width):
			pref[x + 1] = pref[x] + src[row_off + x]
		for x: int in range(width):
			var x0: int = maxi(0, x - r)
			var x1: int = mini(width - 1, x + r)
			tmp[row_off + x] = (pref[x1 + 1] - pref[x0]) / float(x1 - x0 + 1)

	# Vertical pass with prefix sums
	var vpref := PackedFloat64Array()
	vpref.resize(height + 1)
	for x: int in range(width):
		vpref[0] = 0.0
		for y: int in range(height):
			vpref[y + 1] = vpref[y] + tmp[y * width + x]
		for y: int in range(height):
			var y0: int = maxi(0, y - r)
			var y1: int = mini(height - 1, y + r)
			out[y * width + x] = (vpref[y1 + 1] - vpref[y0]) / float(y1 - y0 + 1)

	return out


## Exact zero-padded 2D normalized spatial autocorrelation diagnostic over period band
## `[min_period_m, max_period_m]` (default 1.0-8.0 m) AFTER high-pass removal of macro
## brightness trends (two-pass box/triangular low-pass subtraction).
static func analyze_spatial_autocorrelation_2d(
	field: PackedFloat32Array,
	width: int,
	height: int,
	sample_step_m: float,
	min_period_m: float = 1.0,
	max_period_m: float = 8.0,
	highpass_radius_m: float = 4.5
) -> Dictionary:
	if width < 8 or height < 8 or field.size() != width * height or sample_step_m <= 0.0:
		return {"ok": false, "reason": "invalid field dimensions or step"}

	var src := PackedFloat64Array()
	src.resize(width * height)
	for idx: int in range(width * height):
		src[idx] = float(field[idx])

	# Step 1: High-pass removal of macro brightness trend (two-pass separable blur -> triangular kernel)
	var hp_rad_px: int = maxi(2, int(roundf(highpass_radius_m / sample_step_m)))
	var trend_1: PackedFloat64Array = _separable_box_blur(src, width, height, hp_rad_px)
	var trend: PackedFloat64Array = _separable_box_blur(trend_1, width, height, maxi(1, hp_rad_px / 2))

	var hp := PackedFloat64Array()
	hp.resize(width * height)
	var mean_hp: float = 0.0
	for idx: int in range(width * height):
		var v: float = src[idx] - trend[idx]
		hp[idx] = v
		mean_hp += v
	mean_hp /= float(width * height)

	var var_sum: float = 0.0
	for idx: int in range(width * height):
		var z: float = hp[idx] - mean_hp
		hp[idx] = z
		var_sum += z * z
	var variance: float = var_sum / float(width * height)
	if variance <= 1e-12:
		return {
			"ok": true,
			"peak_autocorr": 0.0,
			"peak_abs_autocorr": 0.0,
			"mean_abs_autocorr": 0.0,
			"peak_period_m": 0.0,
			"peak_lag_m": Vector2.ZERO,
			"zero_lag_autocorr": 1.0,
			"highpass_variance": 0.0,
			"lags_evaluated": 0,
		}

	# Step 2: Exact non-circular 2D autocorrelation via zero-padded Radix-2 2D FFT
	var max_lag_px: int = int(ceilf(max_period_m / sample_step_m))
	var need_size: int = maxi(width, height) + max_lag_px + 1
	var fft_n: int = 16
	while fft_n < need_size:
		fft_n <<= 1

	var grid_re := PackedFloat64Array()
	var grid_im := PackedFloat64Array()
	grid_re.resize(fft_n * fft_n)
	grid_im.resize(fft_n * fft_n)
	for y: int in range(height):
		var src_off: int = y * width
		var dst_off: int = y * fft_n
		for x: int in range(width):
			grid_re[dst_off + x] = hp[src_off + x]

	var line_re := PackedFloat64Array()
	var line_im := PackedFloat64Array()
	line_re.resize(fft_n)
	line_im.resize(fft_n)

	# Forward 2D FFT (rows then columns)
	for y: int in range(fft_n):
		var row_off: int = y * fft_n
		for x: int in range(fft_n):
			line_re[x] = grid_re[row_off + x]
			line_im[x] = grid_im[row_off + x]
		_fft_1d_inplace(line_re, line_im, false)
		for x: int in range(fft_n):
			grid_re[row_off + x] = line_re[x]
			grid_im[row_off + x] = line_im[x]

	for x: int in range(fft_n):
		for y: int in range(fft_n):
			line_re[y] = grid_re[y * fft_n + x]
			line_im[y] = grid_im[y * fft_n + x]
		_fft_1d_inplace(line_re, line_im, false)
		for y: int in range(fft_n):
			grid_re[y * fft_n + x] = line_re[y]
			grid_im[y * fft_n + x] = line_im[y]

	# Power spectral density |F|^2
	for idx: int in range(fft_n * fft_n):
		var rr: float = grid_re[idx]
		var ii: float = grid_im[idx]
		grid_re[idx] = rr * rr + ii * ii
		grid_im[idx] = 0.0

	# Inverse 2D FFT -> unnormalized exact linear autocorrelation
	for y: int in range(fft_n):
		var row_off: int = y * fft_n
		for x: int in range(fft_n):
			line_re[x] = grid_re[row_off + x]
			line_im[x] = grid_im[row_off + x]
		_fft_1d_inplace(line_re, line_im, true)
		for x: int in range(fft_n):
			grid_re[row_off + x] = line_re[x]
			grid_im[row_off + x] = line_im[x]

	for x: int in range(fft_n):
		for y: int in range(fft_n):
			line_re[y] = grid_re[y * fft_n + x]
			line_im[y] = grid_im[y * fft_n + x]
		_fft_1d_inplace(line_re, line_im, true)
		for y: int in range(fft_n):
			grid_re[y * fft_n + x] = line_re[y]
			grid_im[y * fft_n + x] = line_im[y]

	var zero_lag_val: float = grid_re[0] / (float(width * height) * variance)

	# Step 3: Scan ALL 2D lag vectors (dx, dz) whose Euclidean period lies in [min_period_m, max_period_m]
	var peak_pos: float = -1.0
	var peak_abs: float = 0.0
	var abs_sum: float = 0.0
	var lag_count: int = 0
	var peak_lag := Vector2.ZERO
	var peak_period: float = 0.0

	for dz: int in range(0, max_lag_px + 1):
		var dx_min: int = 1 if dz == 0 else -max_lag_px
		for dx: int in range(dx_min, max_lag_px + 1):
			var dist_m: float = sqrt(float(dx * dx + dz * dz)) * sample_step_m
			if dist_m < min_period_m - 1e-5 or dist_m > max_period_m + 1e-5:
				continue
			var overlap: float = float((width - absi(dx)) * (height - absi(dz)))
			if overlap <= 16.0:
				continue
			var ix: int = dx if dx >= 0 else (fft_n + dx)
			var iz: int = dz
			var r_val: float = clampf(grid_re[iz * fft_n + ix] / (overlap * variance), -1.0, 1.0)
			lag_count += 1
			abs_sum += absf(r_val)
			if r_val > peak_pos:
				peak_pos = r_val
				peak_period = dist_m
				peak_lag = Vector2(float(dx) * sample_step_m, float(dz) * sample_step_m)
			if absf(r_val) > peak_abs:
				peak_abs = absf(r_val)

	return {
		"ok": true,
		"peak_autocorr": peak_pos,
		"peak_abs_autocorr": peak_abs,
		"mean_abs_autocorr": abs_sum / float(maxi(lag_count, 1)),
		"peak_period_m": peak_period,
		"peak_lag_m": peak_lag,
		"zero_lag_autocorr": zero_lag_val,
		"highpass_variance": variance,
		"lags_evaluated": lag_count,
		"fft_size": fft_n,
	}


## Runs the full 1-8 m 2D spatial autocorrelation tiling diagnostic for a given Market style preset,
## comparing the v0.7 stochastic anti-tiled synthesis against a naive periodic tiling control.
static func run_tiling_diagnostic(
	preset_id: String = DEFAULT_PRESET_ID,
	packet: Dictionary = {},
	options: Dictionary = {}
) -> Dictionary:
	var eff_packet: Dictionary = packet if not packet.is_empty() else build_default_packet(preset_id)
	var bundle: Dictionary = resolve_uniform_bundle(eff_packet)
	if not bool(bundle.get("ok", false)):
		return {"ok": false, "passed": false, "reason": str(bundle.get("reason", "invalid packet"))}
	var u_dict: Dictionary = bundle["uniforms"] as Dictionary

	var grid_w: int = clampi(int(options.get("grid_width", 96)), 32, 128)
	var grid_h: int = clampi(int(options.get("grid_height", 96)), 32, 128)
	var step_m: float = clampf(float(options.get("sample_step_m", 0.25)), 0.125, 1.0)
	var origin: Vector2 = options.get("origin_xz", Vector2(-210.0, -476.0)) as Vector2
	var min_p: float = float(options.get("min_period_m", 1.0))
	var max_p: float = float(options.get("max_period_m", 8.0))
	var hp_rad: float = float(options.get("highpass_radius_m", 4.5))
	var max_allowed_peak: float = float(options.get("max_allowed_peak_autocorr", 0.30))

	var anti_field := PackedFloat32Array()
	var ctrl_field := PackedFloat32Array()
	anti_field.resize(grid_w * grid_h)
	ctrl_field.resize(grid_w * grid_h)

	for z: int in range(grid_h):
		var wz: float = origin.y + float(z) * step_m
		var row_off: int = z * grid_w
		for x: int in range(grid_w):
			var wx: float = origin.x + float(x) * step_m
			var pos := Vector2(wx, wz)
			var s_anti: Dictionary = _evaluate_ground_field_from_uniforms(pos, u_dict, true)
			var s_ctrl: Dictionary = _evaluate_ground_field_from_uniforms(pos, u_dict, false)
			anti_field[row_off + x] = float(s_anti["luma"])
			ctrl_field[row_off + x] = float(s_ctrl["luma"])

	var anti_res: Dictionary = analyze_spatial_autocorrelation_2d(anti_field, grid_w, grid_h, step_m, min_p, max_p, hp_rad)
	var ctrl_res: Dictionary = analyze_spatial_autocorrelation_2d(ctrl_field, grid_w, grid_h, step_m, min_p, max_p, hp_rad)

	var anti_peak: float = float(anti_res.get("peak_autocorr", 1.0))
	var ctrl_peak: float = float(ctrl_res.get("peak_autocorr", 0.0))
	var reduction_ratio: float = (ctrl_peak / maxf(anti_peak, 1e-4)) if ctrl_peak > 0.0 else 1.0
	var passed: bool = (
		bool(anti_res.get("ok", false))
		and bool(ctrl_res.get("ok", false))
		and anti_peak <= max_allowed_peak
		and ctrl_peak >= 0.60
		and anti_peak < ctrl_peak * 0.45
	)

	return {
		"ok": true,
		"passed": passed,
		"preset_id": str(bundle["preset_id"]),
		"grid_size": [grid_w, grid_h],
		"patch_extent_m": [float(grid_w) * step_m, float(grid_h) * step_m],
		"sample_step_m": step_m,
		"period_band_m": [min_p, max_p],
		"antitiled": anti_res,
		"periodic_control": ctrl_res,
		"peak_reduction_ratio": reduction_ratio,
		"max_allowed_peak_autocorr": max_allowed_peak,
	}
