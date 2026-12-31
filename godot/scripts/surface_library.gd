class_name SurfaceLibrary
extends RefCounted

## Pooled Forward+ Surface Material Library (M2 Wave 215B).
## Pre-allocates and caches ShaderMaterials for all 32 semantic materials (including Turn 24
## IDs 30=eye_cornea, 31=eyelid_skin, 32=skin_living, 33=eye_luminous) plus stained glass, slime, and dynamic
## weather/thermal archetypes. Enforces STRICT ZERO PER-FRAME MATERIAL ALLOCATION: all state
## and RTX 30 quality-tier updates mutate pooled materials in-place.

const SURFACE_SHADER_PATH: String = "res://shaders/seed_surface.gdshader"
const GLASS_SHADER_PATH: String = "res://shaders/seed_glass.gdshader"
const GLASS_FAST_SHADER_PATH: String = "res://shaders/seed_glass_fast.gdshader"

const TIER_LOW: int = 0
const TIER_MEDIUM: int = 1
const TIER_HIGH: int = 2
const TIER_ULTRA: int = 3

const SEMANTIC_ID_MIN: int = 1
const SEMANTIC_ID_MAX: int = 32

var _surface_shader: Shader = null
var _glass_shader: Shader = null
var _glass_fast_shader: Shader = null
var _pool: Dictionary = {}
var _state_cache: Dictionary = {}
var _semantic_presets: Dictionary = {}
var _key_to_semantic_id: Dictionary = {}
var _archetype_presets: Dictionary = {}

var _allocation_count: int = 0
var _quality_tier_int: int = TIER_HIGH
var _quality_tier_name: String = "high"
var _initialized: bool = false


func _init() -> void:
	_build_preset_tables()


func initialize(prewarm_all: bool = true) -> void:
	if _surface_shader == null:
		var s_res: Resource = load(SURFACE_SHADER_PATH)
		if s_res is Shader:
			_surface_shader = s_res as Shader
	if _glass_shader == null:
		var g_res: Resource = load(GLASS_SHADER_PATH)
		if g_res is Shader:
			_glass_shader = g_res as Shader
	if _glass_fast_shader == null:
		var gf_res: Resource = load(GLASS_FAST_SHADER_PATH)
		if gf_res is Shader:
			_glass_fast_shader = gf_res as Shader

	_initialized = true
	if prewarm_all:
		for sid: int in range(SEMANTIC_ID_MIN, SEMANTIC_ID_MAX + 1):
			var preset: Dictionary = _semantic_presets[sid] as Dictionary
			var key: String = String(preset["key"])
			if not _pool.has(key):
				_allocate_pooled_material(key, preset)
		for arch_key: Variant in _archetype_presets.keys():
			var key_str: String = String(arch_key)
			if not _pool.has(key_str):
				_allocate_pooled_material(key_str, _archetype_presets[key_str] as Dictionary)


func is_initialized() -> bool:
	return _initialized


func get_allocation_count() -> int:
	return _allocation_count


func get_pool_size() -> int:
	return _pool.size()


func get_surface_shader() -> Shader:
	return _surface_shader


static func uses_fast_glass_shader_for_tier(tier: Variant) -> bool:
	if tier is int:
		return int(tier) < TIER_ULTRA
	return str(tier).strip_edges().to_lower() != "ultra"


func _active_glass_shader() -> Shader:
	if _quality_tier_int < TIER_ULTRA and _glass_fast_shader != null:
		return _glass_fast_shader
	return _glass_shader


func get_glass_shader() -> Shader:
	return _active_glass_shader()


func get_glass_fast_shader() -> Shader:
	return _glass_fast_shader


func get_glass_ultra_shader() -> Shader:
	return _glass_shader


func get_quality_tier() -> String:
	return _quality_tier_name


func get_quality_tier_int() -> int:
	return _quality_tier_int


func set_quality_tier(tier: Variant) -> int:
	var normalized: String = _normalize_quality_tier(tier)
	_quality_tier_name = normalized
	_quality_tier_int = _tier_name_to_int(normalized)
	var target_glass_shader: Shader = _active_glass_shader()

	# Mutate every pooled ShaderMaterial in-place (strictly 0 allocations).
	for key: Variant in _pool.keys():
		var mat: ShaderMaterial = _pool[key] as ShaderMaterial
		var has_st: bool = _state_cache.has(key)
		var st: Dictionary = (_state_cache[key] as Dictionary) if has_st else {}
		if mat != null:
			if bool(st.get("is_glass", false)) and target_glass_shader != null and mat.shader != target_glass_shader:
				mat.shader = target_glass_shader
				_apply_glass_params_in_place(mat, st, st)
			mat.set_shader_parameter("quality_tier", _quality_tier_int)
		if has_st:
			st["quality_tier"] = _quality_tier_int
	return _quality_tier_int


func get_all_semantic_ids() -> PackedInt32Array:
	var ids := PackedInt32Array()
	for sid: int in range(SEMANTIC_ID_MIN, SEMANTIC_ID_MAX + 1):
		ids.append(sid)
	return ids


func get_semantic_preset(semantic_id: int) -> Dictionary:
	if _semantic_presets.has(semantic_id):
		return (_semantic_presets[semantic_id] as Dictionary).duplicate(true)
	return {}


func get_semantic_material(semantic_id: int) -> ShaderMaterial:
	return get_material(semantic_id)


func get_glass_material(archetype_key: String = "stained_glass") -> ShaderMaterial:
	var normalized: String = archetype_key.strip_edges().to_lower()
	if normalized.is_empty():
		normalized = "stained_glass"
	return get_material(normalized)


func get_material(key_or_id: Variant) -> ShaderMaterial:
	if not _initialized:
		initialize(true)
	var canonical_key: String = _resolve_canonical_key(key_or_id)
	if _pool.has(canonical_key):
		return _pool[canonical_key] as ShaderMaterial

	# Cache miss fallback (only occurs for custom unregistered keys).
	var fallback_preset: Dictionary = _semantic_presets[2] as Dictionary
	if _archetype_presets.has(canonical_key):
		fallback_preset = _archetype_presets[canonical_key] as Dictionary
	elif _key_to_semantic_id.has(canonical_key):
		var sid: int = int(_key_to_semantic_id[canonical_key])
		fallback_preset = _semantic_presets[sid] as Dictionary
	return _allocate_pooled_material(canonical_key, fallback_preset)


func update_surface_state(key_or_id: Variant, state: Dictionary) -> ShaderMaterial:
	var mat: ShaderMaterial = get_material(key_or_id)
	if mat == null:
		return null
	var canonical_key: String = _resolve_canonical_key(key_or_id)
	var cached_state: Dictionary = _state_cache.get(canonical_key, {}) as Dictionary
	var is_glass: bool = bool(cached_state.get("is_glass", false))

	if is_glass:
		_apply_glass_params_in_place(mat, cached_state, state)
	else:
		_apply_surface_params_in_place(mat, cached_state, state)

	_state_cache[canonical_key] = cached_state
	return mat


func apply_instance_state(mesh_instance: GeometryInstance3D, key_or_id: Variant, state: Dictionary = {}) -> ShaderMaterial:
	var mat: ShaderMaterial = get_material(key_or_id)
	if mat == null:
		return null
	if not state.is_empty():
		update_surface_state(key_or_id, state)
	if mesh_instance != null:
		mesh_instance.material_override = mat
	return mat


func get_surface_state(key_or_id: Variant) -> Dictionary:
	var canonical_key: String = _resolve_canonical_key(key_or_id)
	if _state_cache.has(canonical_key):
		return (_state_cache[canonical_key] as Dictionary).duplicate(true)
	return {}


func shutdown() -> Dictionary:
	var cleared_count: int = _pool.size()
	_pool.clear()
	_state_cache.clear()
	_surface_shader = null
	_glass_shader = null
	_glass_fast_shader = null
	_initialized = false
	return {
		"cleared_materials": cleared_count,
		"pool_size_after": _pool.size(),
		"allocation_count_lifetime": _allocation_count,
		"shutdown_complete": true,
	}


func _allocate_pooled_material(key: String, preset: Dictionary) -> ShaderMaterial:
	var mat := ShaderMaterial.new()
	_allocation_count += 1
	var is_glass: bool = bool(preset.get("is_glass", false))
	if is_glass:
		mat.shader = _active_glass_shader()
	else:
		mat.shader = _surface_shader

	var state_copy: Dictionary = {
		"key": key,
		"is_glass": is_glass,
		"semantic_material_id": int(preset.get("id", 2)),
		"quality_tier": _quality_tier_int,
	}

	if is_glass:
		_apply_glass_params_in_place(mat, state_copy, preset)
	else:
		_apply_surface_params_in_place(mat, state_copy, preset)
		mat.set_shader_parameter("semantic_material_id", int(preset.get("id", 2)))

	mat.set_shader_parameter("quality_tier", _quality_tier_int)
	_pool[key] = mat
	_state_cache[key] = state_copy
	return mat


func _apply_surface_params_in_place(mat: ShaderMaterial, cache: Dictionary, params: Dictionary) -> void:
	if params.has("base_albedo"):
		var col: Color = _to_color(params["base_albedo"], Color(0.55, 0.55, 0.55, 1.0))
		mat.set_shader_parameter("base_albedo", col)
		cache["base_albedo"] = col
	if params.has("base_roughness"):
		var r: float = clampf(float(params["base_roughness"]), 0.04, 1.0)
		mat.set_shader_parameter("base_roughness", r)
		cache["base_roughness"] = r
	if params.has("base_metallic"):
		var m: float = clampf(float(params["base_metallic"]), 0.0, 1.0)
		mat.set_shader_parameter("base_metallic", m)
		cache["base_metallic"] = m
	if params.has("base_specular"):
		var sp: float = clampf(float(params["base_specular"]), 0.0, 1.0)
		mat.set_shader_parameter("base_specular", sp)
		cache["base_specular"] = sp
	if params.has("porosity_01"):
		var p: float = clampf(float(params["porosity_01"]), 0.0, 1.0)
		mat.set_shader_parameter("porosity_01", p)
		cache["porosity_01"] = p
	if params.has("ao_strength"):
		var ao: float = clampf(float(params["ao_strength"]), 0.0, 1.0)
		mat.set_shader_parameter("ao_strength", ao)
		cache["ao_strength"] = ao

	if params.has("wetness_01"):
		var w: float = clampf(float(params["wetness_01"]), 0.0, 1.0)
		mat.set_shader_parameter("wetness_01", w)
		cache["wetness_01"] = w
	if params.has("snow_cover_01"):
		var sn: float = clampf(float(params["snow_cover_01"]), 0.0, 1.0)
		mat.set_shader_parameter("snow_cover_01", sn)
		cache["snow_cover_01"] = sn
	if params.has("heat_glow_01"):
		var hg: float = clampf(float(params["heat_glow_01"]), 0.0, 1.0)
		mat.set_shader_parameter("heat_glow_01", hg)
		cache["heat_glow_01"] = hg
	if params.has("frost_01"):
		var fr: float = clampf(float(params["frost_01"]), 0.0, 1.0)
		mat.set_shader_parameter("frost_01", fr)
		cache["frost_01"] = fr
	if params.has("char_01"):
		var ch: float = clampf(float(params["char_01"]), 0.0, 1.0)
		mat.set_shader_parameter("char_01", ch)
		cache["char_01"] = ch
	if params.has("emissive_01"):
		var em: float = clampf(float(params["emissive_01"]), 0.0, 4.0)
		mat.set_shader_parameter("emissive_01", em)
		cache["emissive_01"] = em
	if params.has("emissive_color"):
		var ec: Color = _to_color(params["emissive_color"], Color(1.0, 0.62, 0.22, 1.0))
		mat.set_shader_parameter("emissive_color", ec)
		cache["emissive_color"] = ec
	if params.has("slime_01"):
		var sl: float = clampf(float(params["slime_01"]), 0.0, 1.0)
		mat.set_shader_parameter("slime_01", sl)
		cache["slime_01"] = sl
	if params.has("slime_color"):
		var sc: Color = _to_color(params["slime_color"], Color(0.24, 0.62, 0.28, 1.0))
		mat.set_shader_parameter("slime_color", sc)
		cache["slime_color"] = sc

	if params.has("semantic_material_id"):
		var sid: int = clampi(int(params["semantic_material_id"]), 0, 64)
		mat.set_shader_parameter("semantic_material_id", sid)
		cache["semantic_material_id"] = sid
	if params.has("eye_blink_closed"):
		var eb: float = clampf(float(params["eye_blink_closed"]), 0.0, 1.0)
		mat.set_shader_parameter("eye_blink_closed", eb)
		cache["eye_blink_closed"] = eb
	if params.has("eye_shutter_steps"):
		var ess: int = clampi(int(params["eye_shutter_steps"]), 1, 8)
		mat.set_shader_parameter("eye_shutter_steps", ess)
		cache["eye_shutter_steps"] = ess
	if params.has("eye_shutter_step"):
		var est: int = clampi(int(params["eye_shutter_step"]), 0, 8)
		mat.set_shader_parameter("eye_shutter_step", est)
		cache["eye_shutter_step"] = est
	if params.has("eye_pupil_dilation"):
		var ep: float = clampf(float(params["eye_pupil_dilation"]), 0.0, 1.0)
		mat.set_shader_parameter("eye_pupil_dilation", ep)
		cache["eye_pupil_dilation"] = ep
	if params.has("eye_tint_color"):
		var et: Color = _to_color(params["eye_tint_color"], Color(0.85, 0.88, 0.86, 1.0))
		mat.set_shader_parameter("eye_tint_color", et)
		cache["eye_tint_color"] = et
	if params.has("eye_eyelid_color"):
		var el: Color = _to_color(params["eye_eyelid_color"], Color(0.45, 0.36, 0.30, 1.0))
		mat.set_shader_parameter("eye_eyelid_color", el)
		cache["eye_eyelid_color"] = el
	if params.has("eye_night_glow"):
		var ng: float = clampf(float(params["eye_night_glow"]), 0.0, 2.0)
		mat.set_shader_parameter("eye_night_glow", ng)
		cache["eye_night_glow"] = ng
	if params.has("eye_catchlight_gain"):
		var cg: float = clampf(float(params["eye_catchlight_gain"]), 0.0, 1.5)
		mat.set_shader_parameter("eye_catchlight_gain", cg)
		cache["eye_catchlight_gain"] = cg
	if params.has("skin_subsurface_color"):
		var ss: Color = _to_color(params["skin_subsurface_color"], Color(0.86, 0.42, 0.30, 1.0))
		mat.set_shader_parameter("skin_subsurface_color", ss)
		cache["skin_subsurface_color"] = ss


func _apply_glass_params_in_place(mat: ShaderMaterial, cache: Dictionary, params: Dictionary) -> void:
	if params.has("glass_tint"):
		var gt: Color = _to_color(params["glass_tint"], Color(0.76, 0.88, 0.94, 1.0))
		mat.set_shader_parameter("glass_tint", gt)
		cache["glass_tint"] = gt
	if params.has("absorption_color"):
		var ac: Color = _to_color(params["absorption_color"], Color(0.18, 0.52, 0.68, 1.0))
		mat.set_shader_parameter("absorption_color", ac)
		cache["absorption_color"] = ac
	if params.has("thickness_m"):
		var th: float = clampf(float(params["thickness_m"]), 0.005, 2.0)
		mat.set_shader_parameter("thickness_m", th)
		cache["thickness_m"] = th
	if params.has("absorption_density"):
		var ad: float = clampf(float(params["absorption_density"]), 0.0, 12.0)
		mat.set_shader_parameter("absorption_density", ad)
		cache["absorption_density"] = ad
	if params.has("ior"):
		var ior_v: float = clampf(float(params["ior"]), 1.0, 2.4)
		mat.set_shader_parameter("ior", ior_v)
		cache["ior"] = ior_v
	if params.has("roughness_val"):
		var rv: float = clampf(float(params["roughness_val"]), 0.02, 0.85)
		mat.set_shader_parameter("roughness_val", rv)
		cache["roughness_val"] = rv
	if params.has("refraction_strength"):
		var rs: float = clampf(float(params["refraction_strength"]), 0.0, 0.12)
		mat.set_shader_parameter("refraction_strength", rs)
		cache["refraction_strength"] = rs
	if params.has("opacity_base"):
		var ob: float = clampf(float(params["opacity_base"]), 0.05, 0.98)
		mat.set_shader_parameter("opacity_base", ob)
		cache["opacity_base"] = ob
	if params.has("wetness_01"):
		var w: float = clampf(float(params["wetness_01"]), 0.0, 1.0)
		mat.set_shader_parameter("wetness_01", w)
		cache["wetness_01"] = w
	if params.has("frost_01"):
		var fr: float = clampf(float(params["frost_01"]), 0.0, 1.0)
		mat.set_shader_parameter("frost_01", fr)
		cache["frost_01"] = fr
	if params.has("emissive_01"):
		var em: float = clampf(float(params["emissive_01"]), 0.0, 4.0)
		mat.set_shader_parameter("emissive_01", em)
		cache["emissive_01"] = em
	if params.has("emissive_color"):
		var ec: Color = _to_color(params["emissive_color"], Color(0.95, 0.78, 0.40, 1.0))
		mat.set_shader_parameter("emissive_color", ec)
		cache["emissive_color"] = ec


func _resolve_canonical_key(key_or_id: Variant) -> String:
	if key_or_id is int:
		var sid: int = int(key_or_id)
		if _semantic_presets.has(sid):
			return String((_semantic_presets[sid] as Dictionary)["key"])
		return "stone"
	var raw: String = str(key_or_id).strip_edges().to_lower()
	if raw.is_empty():
		return "stone"
	if _archetype_presets.has(raw) or _key_to_semantic_id.has(raw):
		return raw
	return raw


func _normalize_quality_tier(tier: Variant) -> String:
	if tier is int:
		match int(tier):
			TIER_LOW:
				return "low"
			TIER_MEDIUM:
				return "medium"
			TIER_ULTRA:
				return "ultra"
			_:
				return "high"
	var lower: String = str(tier).strip_edges().to_lower()
	match lower:
		"low", "medium", "high", "ultra":
			return lower
		_:
			return "high"


func _tier_name_to_int(tier_name: String) -> int:
	match tier_name:
		"low":
			return TIER_LOW
		"medium":
			return TIER_MEDIUM
		"ultra":
			return TIER_ULTRA
		_:
			return TIER_HIGH


func _to_color(v: Variant, fallback: Color) -> Color:
	if v is Color:
		return v as Color
	if v is Array:
		var arr: Array = v as Array
		if arr.size() >= 3:
			var a: float = float(arr[3]) if arr.size() >= 4 else 1.0
			return Color(float(arr[0]), float(arr[1]), float(arr[2]), a)
	return fallback


func _register_semantic(
	id: int,
	key: String,
	albedo: Color,
	roughness: float,
	metallic: float,
	porosity: float,
	extra: Dictionary = {}
) -> void:
	var preset: Dictionary = {
		"id": id,
		"key": key,
		"is_glass": false,
		"base_albedo": albedo,
		"base_roughness": roughness,
		"base_metallic": metallic,
		"base_specular": 0.5,
		"porosity_01": porosity,
		"wetness_01": 0.0,
		"snow_cover_01": 0.0,
		"heat_glow_01": 0.0,
		"frost_01": 0.0,
		"char_01": 0.0,
		"emissive_01": 0.0,
		"slime_01": 0.0,
	}
	for k: Variant in extra.keys():
		preset[k] = extra[k]
	_semantic_presets[id] = preset
	_key_to_semantic_id[key] = id


func _build_preset_tables() -> void:
	# All 33 semantic materials aligned 1:1 with docs/architecture_research/semantic_material_table.json.
	_register_semantic(1, "unknown_solid", Color(0.50, 0.50, 0.52), 0.82, 0.0, 0.25)
	_register_semantic(2, "stone", Color(0.46, 0.45, 0.44), 0.84, 0.0, 0.30)
	_register_semantic(3, "ashlar", Color(0.58, 0.56, 0.52), 0.78, 0.0, 0.24)
	_register_semantic(4, "plaster", Color(0.76, 0.73, 0.67), 0.88, 0.0, 0.60)
	_register_semantic(5, "timber", Color(0.44, 0.30, 0.19), 0.80, 0.0, 0.55)
	_register_semantic(6, "tile", Color(0.56, 0.32, 0.24), 0.72, 0.0, 0.20)
	_register_semantic(7, "thatch", Color(0.64, 0.54, 0.32), 0.94, 0.0, 0.78)
	_register_semantic(8, "metal", Color(0.52, 0.54, 0.57), 0.36, 0.88, 0.0)
	_register_semantic(9, "forged_metal", Color(0.32, 0.33, 0.35), 0.44, 0.90, 0.0)
	_register_semantic(10, "brass", Color(0.76, 0.60, 0.28), 0.30, 0.92, 0.0)
	_register_semantic(11, "iron", Color(0.38, 0.39, 0.41), 0.42, 0.88, 0.0)
	_register_semantic(12, "fabric", Color(0.54, 0.44, 0.38), 0.92, 0.0, 0.85)
	_register_semantic(13, "silk", Color(0.68, 0.58, 0.62), 0.58, 0.0, 0.72)
	_register_semantic(14, "fur", Color(0.38, 0.30, 0.24), 0.90, 0.0, 0.65)
	_register_semantic(15, "feather", Color(0.64, 0.62, 0.58), 0.84, 0.0, 0.35)
	_register_semantic(16, "scale", Color(0.30, 0.42, 0.34), 0.48, 0.10, 0.10)
	_register_semantic(17, "glass", Color(0.78, 0.89, 0.94), 0.06, 0.0, 0.0, {
		"is_glass": true,
		"glass_tint": Color(0.78, 0.89, 0.94, 1.0),
		"absorption_color": Color(0.24, 0.58, 0.72, 1.0),
		"thickness_m": 0.06,
		"absorption_density": 1.8,
		"ior": 1.52,
		"roughness_val": 0.05,
		"refraction_strength": 0.025,
		"opacity_base": 0.28,
	})
	_register_semantic(18, "emissive_rune", Color(0.32, 0.68, 0.84), 0.34, 0.15, 0.0, {
		"emissive_01": 1.6,
		"emissive_color": Color(0.36, 0.78, 1.0, 1.0),
	})
	_register_semantic(19, "water", Color(0.16, 0.38, 0.46), 0.08, 0.0, 0.0, {"wetness_01": 1.0})
	_register_semantic(20, "oil", Color(0.10, 0.09, 0.08), 0.12, 0.05, 0.0, {"wetness_01": 0.85})
	_register_semantic(21, "magma", Color(0.18, 0.08, 0.06), 0.62, 0.0, 0.0, {"heat_glow_01": 0.92})
	_register_semantic(22, "foliage", Color(0.26, 0.42, 0.22), 0.74, 0.0, 0.45)
	_register_semantic(23, "soil", Color(0.30, 0.23, 0.17), 0.92, 0.0, 0.72)
	_register_semantic(24, "sand", Color(0.72, 0.64, 0.48), 0.88, 0.0, 0.62)
	_register_semantic(25, "ice", Color(0.74, 0.88, 0.96), 0.14, 0.0, 0.0, {"frost_01": 0.25})
	_register_semantic(26, "snow", Color(0.92, 0.95, 0.98), 0.88, 0.0, 0.50, {"snow_cover_01": 1.0})
	_register_semantic(27, "glaze", Color(0.76, 0.72, 0.66), 0.18, 0.0, 0.04)
	_register_semantic(28, "endgrain", Color(0.48, 0.34, 0.21), 0.82, 0.0, 0.58)
	_register_semantic(29, "matte_voxel", Color(0.56, 0.55, 0.53), 0.86, 0.0, 0.22)
	_register_semantic(30, "eye_cornea", Color(0.78, 0.82, 0.80), 0.05, 0.0, 0.0, {
		"base_specular": 0.96,
		"eye_blink_closed": 0.0,
		"eye_pupil_dilation": 0.5,
		"eye_tint_color": Color(0.85, 0.88, 0.86, 1.0),
		"eye_eyelid_color": Color(0.45, 0.36, 0.30, 1.0),
		"eye_night_glow": 0.0,
		"eye_catchlight_gain": 0.92,
	})
	_register_semantic(31, "eyelid_skin", Color(0.58, 0.44, 0.36), 0.68, 0.0, 0.20, {
		"skin_subsurface_color": Color(0.84, 0.40, 0.28, 1.0),
	})
	_register_semantic(32, "skin_living", Color(0.68, 0.52, 0.42), 0.60, 0.0, 0.22, {
		"skin_subsurface_color": Color(0.86, 0.42, 0.30, 1.0),
	})
	_register_semantic(33, "eye_luminous", Color(0.92, 0.72, 0.28), 0.14, 0.0, 0.0, {
		"base_specular": 0.86,
		"emissive_01": 1.45,
		"emissive_color": Color(0.98, 0.78, 0.32, 1.0),
		"eye_blink_closed": 0.0,
		"eye_shutter_steps": 4,
		"eye_shutter_step": 0,
		"eye_eyelid_color": Color(0.28, 0.24, 0.22, 1.0),
		"eye_night_glow": 0.65,
	})

	# Named multi-state & glass archetypes pooled up front.
	_archetype_presets["stained_glass"] = {
		"id": 17,
		"key": "stained_glass",
		"is_glass": true,
		"glass_tint": Color(0.88, 0.52, 0.24, 1.0),
		"absorption_color": Color(0.78, 0.26, 0.14, 1.0),
		"thickness_m": 0.09,
		"absorption_density": 3.2,
		"ior": 1.54,
		"roughness_val": 0.07,
		"refraction_strength": 0.032,
		"opacity_base": 0.42,
		"emissive_01": 0.0,
	}
	_archetype_presets["crystal"] = {
		"id": 17,
		"key": "crystal",
		"is_glass": true,
		"glass_tint": Color(0.74, 0.92, 0.98, 1.0),
		"absorption_color": Color(0.32, 0.72, 0.90, 1.0),
		"thickness_m": 0.18,
		"absorption_density": 2.1,
		"ior": 1.66,
		"roughness_val": 0.04,
		"refraction_strength": 0.045,
		"opacity_base": 0.34,
		"emissive_01": 0.15,
		"emissive_color": Color(0.45, 0.85, 1.0, 1.0),
	}
	_archetype_presets["slime"] = {
		"id": 19,
		"key": "slime",
		"is_glass": false,
		"base_albedo": Color(0.28, 0.56, 0.26),
		"base_roughness": 0.14,
		"base_metallic": 0.0,
		"porosity_01": 0.10,
		"slime_01": 0.92,
		"slime_color": Color(0.24, 0.68, 0.28, 1.0),
		"wetness_01": 0.55,
	}
	_archetype_presets["wet_stone"] = {
		"id": 2,
		"key": "wet_stone",
		"is_glass": false,
		"base_albedo": Color(0.46, 0.45, 0.44),
		"base_roughness": 0.84,
		"base_metallic": 0.0,
		"porosity_01": 0.35,
		"wetness_01": 0.90,
	}
	_archetype_presets["charred_wood"] = {
		"id": 5,
		"key": "charred_wood",
		"is_glass": false,
		"base_albedo": Color(0.44, 0.30, 0.19),
		"base_roughness": 0.80,
		"base_metallic": 0.0,
		"porosity_01": 0.55,
		"char_01": 0.88,
	}
	_archetype_presets["heated_iron"] = {
		"id": 11,
		"key": "heated_iron",
		"is_glass": false,
		"base_albedo": Color(0.38, 0.39, 0.41),
		"base_roughness": 0.42,
		"base_metallic": 0.88,
		"porosity_01": 0.0,
		"heat_glow_01": 0.82,
	}
	_archetype_presets["frosted_rock"] = {
		"id": 2,
		"key": "frosted_rock",
		"is_glass": false,
		"base_albedo": Color(0.46, 0.45, 0.44),
		"base_roughness": 0.84,
		"base_metallic": 0.0,
		"porosity_01": 0.30,
		"frost_01": 0.85,
		"snow_cover_01": 0.45,
	}
