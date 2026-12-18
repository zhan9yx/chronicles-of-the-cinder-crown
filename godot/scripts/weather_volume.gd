class_name WeatherVolumeController
extends Node3D

## Local FogVolume valley mist, thermal smoke plumes, doorway exchange portals,
## and indoor/window shelter masking controller (M2 Wave 213A).

const MIST_SHADER_PATH: String = "res://shaders/seed_mist.gdshader"
const INDOOR_ROOF_THRESHOLD: float = 0.99
const MAX_PLUME_HEIGHT_M: float = 18.0
const PLUME_COOL_RATE_PER_SEC: float = 0.75
const PLUME_DISSIPATE_RATE_PER_SEC: float = 0.45
const PLUME_EXTINGUISH_EPSILON: float = 0.001

var _mist_volume: FogVolume = null
var _mist_material: ShaderMaterial = null
var _rd_lifetime: RdLifetime = RdLifetime.new()

var _valley_center: Vector3 = Vector3.ZERO
var _valley_size: Vector3 = Vector3(48.0, 12.0, 48.0)
var _valley_base_density: float = 0.08
var _valley_height_falloff: float = 0.35

var _plumes: Dictionary = {}
var _doorways: Dictionary = {}

var _roof_shelter_01: float = 0.0
var _is_indoors: bool = false
var _window_open_01: float = 0.0
var _advection_time: float = 0.0
var _active_quality_tier: String = "high"
var _paused: bool = false


func _ready() -> void:
	_ensure_mist_volume()


func _exit_tree() -> void:
	shutdown()


func shutdown() -> Dictionary:
	var rd: RenderingDevice = null
	if RenderingServer != null:
		rd = RenderingServer.get_rendering_device()
	var retire_stats: Dictionary = {}
	if _rd_lifetime != null:
		retire_stats = _rd_lifetime.retire_all(rd)
	var tracked_after: int = 0
	if _rd_lifetime != null:
		tracked_after = int(_rd_lifetime.get_active_counts().get("total", 0))

	if _mist_volume != null and is_instance_valid(_mist_volume):
		if _mist_volume.get_parent() != null:
			_mist_volume.get_parent().remove_child(_mist_volume)
		_mist_volume.free()
	_mist_volume = null
	_mist_material = null
	_plumes.clear()
	_doorways.clear()

	return {
		"tracked_rids": tracked_after,
		"freed_rids": int(retire_stats.get("freed_total", 0)),
		"remaining_children": get_child_count(),
		"shutdown_complete": true,
	}


func get_tracked_rid_count() -> int:
	if _rd_lifetime == null:
		return 0
	return int(_rd_lifetime.get_active_counts().get("total", 0))


func set_paused(paused: bool) -> void:
	_paused = paused


func is_paused() -> bool:
	return _paused


func get_mist_volume() -> FogVolume:
	_ensure_mist_volume()
	return _mist_volume


func get_mist_material() -> ShaderMaterial:
	_ensure_mist_volume()
	return _mist_material


func configure_valley_mist(
	center: Vector3,
	size: Vector3,
	base_density: float = 0.08,
	height_falloff: float = 0.35
) -> void:
	_valley_center = center
	_valley_size = Vector3(maxf(size.x, 1.0), maxf(size.y, 1.0), maxf(size.z, 1.0))
	_valley_base_density = clampf(base_density, 0.0, 1.0)
	_valley_height_falloff = clampf(height_falloff, 0.05, 4.0)
	_ensure_mist_volume()
	if _mist_volume != null and is_instance_valid(_mist_volume):
		_mist_volume.position = _valley_center
		_mist_volume.size = _valley_size
	if _mist_material != null:
		_mist_material.set_shader_parameter("mist_density", _valley_base_density)
		_mist_material.set_shader_parameter("height_falloff", _valley_height_falloff)


func set_shelter_state(roof_shelter_01: float, is_indoors: bool, window_open_01: float = 0.0) -> void:
	_roof_shelter_01 = clampf(roof_shelter_01, 0.0, 1.0)
	_is_indoors = is_indoors or _roof_shelter_01 >= INDOOR_ROOF_THRESHOLD
	_window_open_01 = clampf(window_open_01, 0.0, 1.0)


func get_shelter_mask() -> Dictionary:
	var sealed_indoor: bool = _is_indoors or _roof_shelter_01 >= INDOOR_ROOF_THRESHOLD
	var window_draft_01: float = (_window_open_01 * 0.15) if sealed_indoor else 0.0
	var exterior_mist_mask_01: float = window_draft_01 if sealed_indoor else clampf(1.0 - _roof_shelter_01 * 0.85, 0.0, 1.0)
	var precipitation_mask_01: float = 0.0 if sealed_indoor else clampf(1.0 - _roof_shelter_01, 0.0, 1.0)
	return {
		"roof_shelter_01": _roof_shelter_01,
		"is_indoors": sealed_indoor,
		"window_open_01": _window_open_01,
		"window_draft_01": window_draft_01,
		"exterior_mist_mask_01": exterior_mist_mask_01,
		"precipitation_mask_01": precipitation_mask_01,
	}


func register_thermal_plume(
	plume_id: String,
	origin: Vector3,
	plume_temp_c: float,
	heat_source_active: bool = true,
	radius_m: float = 1.5,
	indoors: bool = false
) -> Dictionary:
	var entry: Dictionary = {
		"plume_id": plume_id,
		"origin": origin,
		"plume_temp_c": plume_temp_c,
		"target_temp_c": plume_temp_c,
		"heat_source_active": heat_source_active,
		"radius_m": maxf(radius_m, 0.25),
		"indoors": indoors,
		"delta_T": 0.0,
		"rise_mps": 0.0,
		"plume_height_m": 0.0,
		"smoke_density_01": 0.0,
		"drift_offset": Vector3.ZERO,
		"vented_smoke_01": 0.0,
		"active_visible": heat_source_active,
	}
	_plumes[plume_id] = entry
	return entry.duplicate(true)


func set_heat_source_active(plume_id: String, active: bool, plume_temp_c: float = -999.0) -> bool:
	if not _plumes.has(plume_id):
		return false
	var entry: Dictionary = _plumes[plume_id] as Dictionary
	entry["heat_source_active"] = active
	if plume_temp_c > -900.0:
		entry["target_temp_c"] = plume_temp_c
		if active:
			entry["plume_temp_c"] = plume_temp_c
	_plumes[plume_id] = entry
	return true


func remove_thermal_plume(plume_id: String) -> bool:
	return _plumes.erase(plume_id)


func get_plume_state(plume_id: String) -> Dictionary:
	if not _plumes.has(plume_id):
		return {}
	return (_plumes[plume_id] as Dictionary).duplicate(true)


func get_active_plume_count() -> int:
	var count: int = 0
	for key: Variant in _plumes.keys():
		var entry: Dictionary = _plumes[key] as Dictionary
		if bool(entry.get("active_visible", false)):
			count += 1
	return count


func register_doorway_portal(
	portal_id: String,
	pos: Vector3,
	normal: Vector3,
	opening_size: Vector2 = Vector2(1.4, 2.2),
	door_open: bool = false
) -> Dictionary:
	var norm: Vector3 = normal.normalized() if normal.length_squared() > 1e-6 else Vector3(0.0, 0.0, 1.0)
	var entry: Dictionary = {
		"portal_id": portal_id,
		"position": pos,
		"normal": norm,
		"opening_size": Vector2(maxf(opening_size.x, 0.2), maxf(opening_size.y, 0.5)),
		"door_open": door_open,
		"exchange_flux_01": 0.0,
		"vented_smoke_01": 0.0,
		"mist_intrusion_01": 0.0,
	}
	_doorways[portal_id] = entry
	return entry.duplicate(true)


func set_door_open(portal_id: String, door_open: bool) -> bool:
	if not _doorways.has(portal_id):
		return false
	var entry: Dictionary = _doorways[portal_id] as Dictionary
	entry["door_open"] = door_open
	if not door_open:
		entry["exchange_flux_01"] = 0.0
		entry["vented_smoke_01"] = 0.0
		entry["mist_intrusion_01"] = 0.0
	_doorways[portal_id] = entry
	return true


func get_doorway_state(portal_id: String) -> Dictionary:
	if not _doorways.has(portal_id):
		return {}
	return (_doorways[portal_id] as Dictionary).duplicate(true)


func step_volumes(
	dt: float,
	frame: Dictionary,
	quality_tier: String = "high",
	paused: bool = false
) -> Dictionary:
	_ensure_mist_volume()
	_active_quality_tier = _normalize_quality_tier(quality_tier)
	var tier_profile: Dictionary = _get_mist_tier_profile(_active_quality_tier)

	var ambient_temp_c: float = float(frame.get("temperature_c", 15.0))
	var wind_vec: Vector3 = _extract_wind_vector(frame)
	var wind_speed_mps: float = maxf(0.0, float(frame.get("wind_speed_mps", wind_vec.length())))
	var rain_flux_mm_h: float = maxf(0.0, float(frame.get("rain_flux_mm_h", 0.0)))

	if frame.has("roof_shelter_01") or frame.has("is_indoors"):
		var frame_shelter: float = float(frame.get("roof_shelter_01", _roof_shelter_01))
		var frame_indoors: bool = bool(frame.get("is_indoors", frame_shelter >= INDOOR_ROOF_THRESHOLD))
		var frame_window: float = float(frame.get("window_open_01", _window_open_01))
		set_shelter_state(frame_shelter, frame_indoors, frame_window)

	var shelter_mask: Dictionary = get_shelter_mask()
	var effective_paused: bool = _paused or paused or bool(frame.get("paused", false))

	var primary_plume_origin: Vector3 = _valley_center
	var primary_plume_radius: float = 1.5
	var primary_plume_height: float = 0.0
	var primary_plume_density: float = 0.0
	var primary_plume_buoyancy_01: float = 0.0

	var primary_door_origin: Vector3 = _valley_center
	var max_doorway_exchange_01: float = 0.0

	if not effective_paused and dt > 0.0:
		_advection_time += dt

		# 1. Step thermal smoke plumes (buoyancy + wind advection + cooling/extinguishing)
		for key: Variant in _plumes.keys():
			var plume: Dictionary = _plumes[key] as Dictionary
			var heat_active: bool = bool(plume.get("heat_source_active", false))
			var cur_temp: float = float(plume.get("plume_temp_c", ambient_temp_c))
			var target_temp: float = float(plume.get("target_temp_c", cur_temp))
			var cur_density: float = float(plume.get("smoke_density_01", 0.0))
			var cur_height: float = float(plume.get("plume_height_m", 0.0))
			var drift: Vector3 = plume.get("drift_offset", Vector3.ZERO) as Vector3
			var plume_indoors: bool = bool(plume.get("indoors", false))

			if heat_active:
				cur_temp = lerpf(cur_temp, target_temp, clampf(dt * 2.5, 0.0, 1.0))
				var delta_t: float = cur_temp - ambient_temp_c
				plume["delta_T"] = delta_t
				if delta_t > 0.0:
					var rise_mps: float = clampf(sqrt(delta_t) * 0.32, 0.05, 8.0)
					var target_density: float = clampf(0.18 + delta_t / 220.0, 0.18, 1.0)
					cur_density = lerpf(cur_density, target_density, clampf(dt * 1.8, 0.0, 1.0))
					cur_height = minf(MAX_PLUME_HEIGHT_M, cur_height + rise_mps * dt)
					plume["rise_mps"] = rise_mps
					plume["active_visible"] = true
				else:
					plume["rise_mps"] = 0.0
					cur_density = maxf(0.0, cur_density - dt * PLUME_DISSIPATE_RATE_PER_SEC)
					plume["active_visible"] = cur_density > PLUME_EXTINGUISH_EPSILON
			else:
				cur_temp = lerpf(cur_temp, ambient_temp_c, clampf(dt * PLUME_COOL_RATE_PER_SEC, 0.0, 1.0))
				var delta_t_cool: float = maxf(0.0, cur_temp - ambient_temp_c)
				plume["delta_T"] = cur_temp - ambient_temp_c
				cur_density = maxf(0.0, cur_density - dt * PLUME_DISSIPATE_RATE_PER_SEC)
				if cur_density <= PLUME_EXTINGUISH_EPSILON:
					cur_density = 0.0
					cur_height = 0.0
					plume["rise_mps"] = 0.0
					plume["active_visible"] = false
				else:
					var residual_rise: float = clampf(sqrt(delta_t_cool) * 0.12, 0.0, 2.0)
					plume["rise_mps"] = residual_rise
					cur_height = maxf(0.0, cur_height - dt * 0.65)
					plume["active_visible"] = true

			var wind_coupling: float = 0.04 if plume_indoors else 1.0
			if bool(plume.get("active_visible", false)):
				drift += Vector3(wind_vec.x, 0.0, wind_vec.z) * wind_coupling * dt
			else:
				drift = Vector3.ZERO

			plume["plume_temp_c"] = cur_temp
			plume["smoke_density_01"] = cur_density
			plume["plume_height_m"] = cur_height
			plume["drift_offset"] = drift
			plume["vented_smoke_01"] = 0.0
			_plumes[key] = plume

		# 2. Step doorway portal exchange (thermal draft + smoke venting + mist intrusion)
		for door_key: Variant in _doorways.keys():
			var door: Dictionary = _doorways[door_key] as Dictionary
			var is_open: bool = bool(door.get("door_open", false))
			if not is_open:
				door["exchange_flux_01"] = 0.0
				door["vented_smoke_01"] = 0.0
				door["mist_intrusion_01"] = 0.0
				_doorways[door_key] = door
				continue

			var door_pos: Vector3 = door.get("position", Vector3.ZERO) as Vector3
			var door_normal: Vector3 = door.get("normal", Vector3(0.0, 0.0, 1.0)) as Vector3
			var opening_sz: Vector2 = door.get("opening_size", Vector2(1.4, 2.2)) as Vector2
			var area_factor: float = clampf((opening_sz.x * opening_sz.y) / 3.0, 0.25, 2.0)

			var wind_normal_component: float = absf(wind_vec.dot(door_normal))
			var wind_exchange: float = clampf(wind_normal_component / 10.0, 0.0, 0.65)

			var thermal_exchange: float = 0.0
			var vented_smoke: float = 0.0
			for p_key: Variant in _plumes.keys():
				var plume: Dictionary = _plumes[p_key] as Dictionary
				if not bool(plume.get("active_visible", false)):
					continue
				var dist: float = (plume.get("origin", Vector3.ZERO) as Vector3).distance_to(door_pos)
				var proximity: float = clampf(1.0 - dist / 16.0, 0.0, 1.0)
				if proximity <= 0.0:
					continue
				var p_delta_t: float = maxf(0.0, float(plume.get("delta_T", 0.0)))
				var p_density: float = float(plume.get("smoke_density_01", 0.0))
				var local_draft: float = clampf(sqrt(p_delta_t) * 0.04, 0.0, 0.75) * proximity
				thermal_exchange = maxf(thermal_exchange, local_draft)
				var local_vent: float = clampf(p_density * (0.25 + local_draft + wind_exchange) * proximity * area_factor, 0.0, 1.0)
				vented_smoke = maxf(vented_smoke, local_vent)
				plume["vented_smoke_01"] = maxf(float(plume.get("vented_smoke_01", 0.0)), local_vent)
				# Venting slightly draws indoor plume drift toward the open doorway
				var to_door: Vector3 = (door_pos - (plume.get("origin", Vector3.ZERO) as Vector3))
				if to_door.length_squared() > 1e-6:
					var p_drift: Vector3 = plume.get("drift_offset", Vector3.ZERO) as Vector3
					p_drift += to_door.normalized() * local_vent * dt * 0.8
					plume["drift_offset"] = p_drift
				_plumes[p_key] = plume

			var exchange_flux: float = clampf((0.12 + wind_exchange + thermal_exchange) * area_factor, 0.0, 1.0)
			var mist_intrusion: float = clampf(exchange_flux * _valley_base_density * 2.2, 0.0, 0.5)

			door["exchange_flux_01"] = exchange_flux
			door["vented_smoke_01"] = vented_smoke
			door["mist_intrusion_01"] = mist_intrusion
			_doorways[door_key] = door

	# Collect strongest active plume & doorway for FogVolume shader uniforms
	for p_key: Variant in _plumes.keys():
		var plume: Dictionary = _plumes[p_key] as Dictionary
		var p_density: float = float(plume.get("smoke_density_01", 0.0))
		if p_density >= primary_plume_density:
			primary_plume_density = p_density
			primary_plume_origin = (plume.get("origin", _valley_center) as Vector3) + (plume.get("drift_offset", Vector3.ZERO) as Vector3)
			primary_plume_radius = float(plume.get("radius_m", 1.5))
			primary_plume_height = float(plume.get("plume_height_m", 0.0))
			primary_plume_buoyancy_01 = clampf(maxf(0.0, float(plume.get("delta_T", 0.0))) / 250.0, 0.0, 1.0)

	for d_key: Variant in _doorways.keys():
		var door: Dictionary = _doorways[d_key] as Dictionary
		var ex: float = float(door.get("exchange_flux_01", 0.0))
		if ex >= max_doorway_exchange_01:
			max_doorway_exchange_01 = ex
			primary_door_origin = door.get("position", _valley_center) as Vector3

	# Push updated uniforms into seed_mist.gdshader (only visual quality params depend on tier)
	var effective_mist_density: float = _valley_base_density * (1.0 + clampf(rain_flux_mm_h / 12.0, 0.0, 0.65))
	effective_mist_density *= float(shelter_mask["exterior_mist_mask_01"])

	if _mist_material != null:
		_mist_material.set_shader_parameter("mist_density", clampf(effective_mist_density, 0.0, 1.0))
		_mist_material.set_shader_parameter("height_falloff", _valley_height_falloff)
		_mist_material.set_shader_parameter("wind_vector", wind_vec)
		_mist_material.set_shader_parameter("advection_time", _advection_time)
		_mist_material.set_shader_parameter("plume_origin", primary_plume_origin)
		_mist_material.set_shader_parameter("plume_radius", primary_plume_radius)
		_mist_material.set_shader_parameter("plume_height", primary_plume_height)
		_mist_material.set_shader_parameter("plume_density", primary_plume_density)
		_mist_material.set_shader_parameter("plume_buoyancy_01", primary_plume_buoyancy_01)
		_mist_material.set_shader_parameter("doorway_origin", primary_door_origin)
		_mist_material.set_shader_parameter("doorway_exchange_01", max_doorway_exchange_01)
		_mist_material.set_shader_parameter("shelter_mask_01", 1.0 if bool(shelter_mask["is_indoors"]) else _roof_shelter_01)
		_mist_material.set_shader_parameter("window_draft_01", float(shelter_mask["window_draft_01"]))
		_mist_material.set_shader_parameter("mist_steps", int(tier_profile["mist_steps"]))
		_mist_material.set_shader_parameter("detail_scale", float(tier_profile["detail_scale"]))

	return {
		"advection_time": _advection_time,
		"paused": effective_paused,
		"effective_mist_density": effective_mist_density,
		"wind_speed_mps": wind_speed_mps,
		"active_plume_count": get_active_plume_count(),
		"primary_plume_density": primary_plume_density,
		"primary_plume_height_m": primary_plume_height,
		"max_doorway_exchange_01": max_doorway_exchange_01,
		"shelter_mask": shelter_mask,
		"quality_tier": _active_quality_tier,
		"mist_steps": int(tier_profile["mist_steps"]),
		"detail_scale": float(tier_profile["detail_scale"]),
	}


func _ensure_mist_volume() -> void:
	if _mist_volume != null and is_instance_valid(_mist_volume):
		return
	_mist_volume = FogVolume.new()
	_mist_volume.name = "ValleyMistFogVolume"
	_mist_volume.position = _valley_center
	_mist_volume.size = _valley_size

	if ResourceLoader.exists(MIST_SHADER_PATH):
		var shader_res: Resource = load(MIST_SHADER_PATH)
		if shader_res is Shader:
			_mist_material = ShaderMaterial.new()
			_mist_material.shader = shader_res as Shader
			_mist_volume.material = _mist_material
	if _mist_material == null:
		var fallback_mat := FogMaterial.new()
		fallback_mat.density = _valley_base_density
		_mist_volume.material = fallback_mat

	add_child(_mist_volume)


func _extract_wind_vector(frame: Dictionary) -> Vector3:
	if not frame.has("wind_vector"):
		return Vector3.ZERO
	var raw: Variant = frame.get("wind_vector")
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	return Vector3.ZERO


func _normalize_quality_tier(tier: String) -> String:
	var lower: String = tier.strip_edges().to_lower()
	match lower:
		"low", "medium", "high", "ultra":
			return lower
		_:
			return "high"


func _get_mist_tier_profile(tier: String) -> Dictionary:
	match tier:
		"low":
			return {"mist_steps": 24, "detail_scale": 0.5}
		"medium":
			return {"mist_steps": 48, "detail_scale": 0.85}
		"ultra":
			return {"mist_steps": 96, "detail_scale": 1.35}
		_:
			return {"mist_steps": 64, "detail_scale": 1.0}
