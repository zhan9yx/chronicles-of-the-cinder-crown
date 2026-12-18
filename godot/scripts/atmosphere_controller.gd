class_name AtmosphereController
extends Node

## Volumetric Atmosphere & Weather Projection Controller (M1 + M2 Wave 213A).
## Projects deterministic Wave 212B WeatherFrame snapshots into Godot 4.7
## Environment, VolumetricFog, DirectionalLight3D, and seed_clouds.gdshader
## while preserving strict RTX 30-series quality-tier weather-rule invariance,
## pause zero-double-integration safety, and immediate temporal history
## invalidation on teleport, door toggle, or quality-tier change.

enum WeatherMode {
	CLEAR = 0,
	OVERCAST = 1,
	RAIN = 2,
	ASH_STORM = 3,
}

const CLOUD_SHADER_PATH: String = "res://shaders/seed_clouds.gdshader"
const INDOOR_ROOF_THRESHOLD: float = 0.99
const RAINBOW_MIN_SUN_ELEV_RAD: float = 0.035
const RAINBOW_MAX_SUN_ELEV_RAD: float = 0.907
const RAINBOW_PEAK_SUN_ELEV_RAD: float = 0.384

@export var sun_light_path: NodePath = NodePath("")
@export var world_environment_path: NodePath = NodePath("")
@export_range(0.0, 1.0, 0.001) var day_phase01: float = 0.34
@export var current_weather: WeatherMode = WeatherMode.CLEAR
@export var day_duration_seconds: float = 600.0
@export var auto_advance_clock: bool = false
@export var sun_azimuth_degrees: float = 35.0
@export var enable_volumetric_fog: bool = true

var _sun_light: DirectionalLight3D = null
var _world_env: WorldEnvironment = null
var _environment: Environment = null
var _sky_material: ProceduralSkyMaterial = null
var _cloud_material: ShaderMaterial = null
var _rd_lifetime: RdLifetime = RdLifetime.new()

var _active_quality_tier: String = "high"
var _has_applied_tier: bool = false
var _paused: bool = false
var _history_epoch: int = 0
var _temporal_reprojection_reset: bool = false
var _last_history_invalidation_reason: String = ""
var _last_door_open_known: bool = false
var _last_door_open_state: bool = false
var _door_states: Dictionary = {}

var _cloud_phase_sec: float = 0.0
var _cloud_advection_offset: Vector2 = Vector2.ZERO
var _sun_direction: Vector3 = Vector3(0.35, 0.80, 0.48).normalized()
var _last_weather_rules: Dictionary = {}
var _last_frame_snapshot: Dictionary = {}


func _ready() -> void:
	_resolve_targets()
	apply_time_and_weather(day_phase01, int(current_weather))


func _process(delta: float) -> void:
	if _paused or delta <= 0.0:
		return
	if auto_advance_clock:
		step_clock(delta)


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

	_sun_light = null
	_world_env = null
	_environment = null
	_sky_material = null
	_cloud_material = null
	_door_states.clear()
	_last_weather_rules.clear()
	_last_frame_snapshot.clear()

	return {
		"tracked_rids": tracked_after,
		"freed_rids": int(retire_stats.get("freed_total", 0)),
		"history_epoch": _history_epoch,
		"shutdown_complete": true,
	}


func get_tracked_rid_count() -> int:
	if _rd_lifetime == null:
		return 0
	return int(_rd_lifetime.get_active_counts().get("total", 0))


func bind_targets(sun: DirectionalLight3D, world_env: WorldEnvironment) -> void:
	_sun_light = sun
	_world_env = world_env
	_ensure_environment_resources()
	apply_time_and_weather(day_phase01, int(current_weather))


func bind_cloud_material(mat: ShaderMaterial) -> void:
	_cloud_material = mat
	if _cloud_material != null and not _last_frame_snapshot.is_empty():
		_push_cloud_shader_uniforms(_last_frame_snapshot)


func get_cloud_material() -> ShaderMaterial:
	return _cloud_material


func set_paused(paused: bool) -> void:
	_paused = paused


func is_paused() -> bool:
	return _paused


func set_time_of_day(phase01: float) -> void:
	apply_time_and_weather(phase01, int(current_weather))


func set_weather(weather: Variant) -> void:
	var mode: WeatherMode = WeatherMode.CLEAR
	if weather is int:
		mode = _to_weather_mode(int(weather))
	elif weather is String:
		var lower: String = String(weather).strip_edges().to_lower()
		match lower:
			"overcast", "cloudy":
				mode = WeatherMode.OVERCAST
			"rain", "rainstorm", "storm":
				mode = WeatherMode.RAIN
			"ash_storm", "ash", "blizzard":
				mode = WeatherMode.ASH_STORM
			_:
				mode = WeatherMode.CLEAR
	apply_time_and_weather(day_phase01, int(mode))


func get_sun_direction() -> Vector3:
	return _sun_direction


func get_quality_tier() -> String:
	return _active_quality_tier


func set_quality_tier(tier: String) -> Dictionary:
	var normalized: String = _normalize_quality_tier(tier)
	if not _has_applied_tier:
		_active_quality_tier = normalized
		_has_applied_tier = true
	elif normalized != _active_quality_tier:
		_active_quality_tier = normalized
		invalidate_history("quality_tier_switch")
	var profile: Dictionary = _get_tier_profile(_active_quality_tier)
	if _environment != null:
		_apply_tier_to_environment(profile, _temporal_reprojection_reset)
	if _cloud_material != null:
		_cloud_material.set_shader_parameter("cloud_steps", int(profile["cloud_steps"]))
		_cloud_material.set_shader_parameter("shadow_quality", int(profile["cloud_shadow_quality"]))
	return profile


func invalidate_history(reason: String = "manual") -> int:
	_history_epoch += 1
	_temporal_reprojection_reset = true
	_last_history_invalidation_reason = reason
	if _environment != null and enable_volumetric_fog:
		_environment.volumetric_fog_temporal_reprojection_amount = 0.0
	return _history_epoch


func notify_teleport(_new_position: Vector3 = Vector3.ZERO) -> int:
	return invalidate_history("teleport")


func notify_door_state_changed(door_id: String, is_open: bool) -> int:
	var prev_known: bool = _door_states.has(door_id)
	var prev_open: bool = bool(_door_states.get(door_id, false))
	_door_states[door_id] = is_open
	if not prev_known or prev_open != is_open:
		return invalidate_history("door_toggle:" + door_id)
	return _history_epoch


func get_history_epoch() -> int:
	return _history_epoch


func is_temporal_reprojection_reset() -> bool:
	return _temporal_reprojection_reset


func get_last_applied_weather_rules() -> Dictionary:
	return _last_weather_rules.duplicate(true)


func step_clock(dt: float) -> float:
	if _paused or dt <= 0.0:
		return day_phase01
	var duration: float = maxf(day_duration_seconds, 1.0)
	day_phase01 = fposmod(day_phase01 + dt / duration, 1.0)
	apply_time_and_weather(day_phase01, int(current_weather))
	return day_phase01


func apply_time_and_weather(phase01: float, weather: int) -> void:
	day_phase01 = fposmod(phase01, 1.0)
	current_weather = _to_weather_mode(weather)

	if _sun_light == null or _world_env == null:
		_resolve_targets()
	_ensure_environment_resources()

	# Solar elevation curve: 0.0 = midnight, 0.25 = dawn, 0.50 = noon, 0.75 = dusk
	var sun_angle_rad: float = (day_phase01 - 0.25) * TAU
	var sun_height: float = sin(sun_angle_rad)
	var solar_elev_rad: float = asin(clampf(sun_height, -1.0, 1.0))
	_sun_direction = _compute_sun_direction(solar_elev_rad, sun_azimuth_degrees)

	var daylight: float = clampf((sun_height + 0.14) / 1.14, 0.0, 1.0)
	var twilight: float = clampf(1.0 - absf(sun_height) * 3.2, 0.0, 1.0)

	var weather_profile: Dictionary = _get_weather_profile(current_weather)
	var light_mult: float = float(weather_profile["light_mult"])
	var fog_mult: float = float(weather_profile["fog_mult"])
	var vol_fog_density: float = float(weather_profile["vol_fog_density"])
	var sky_tint: Color = weather_profile["sky_tint"] as Color
	var sky_tint_weight: float = float(weather_profile["sky_tint_weight"])
	var fog_tint: Color = weather_profile["fog_tint"] as Color

	_apply_lighting_and_sky(
		sun_height,
		daylight,
		twilight,
		light_mult,
		fog_mult,
		vol_fog_density,
		sky_tint,
		sky_tint_weight,
		fog_tint,
		15.0,
		_get_tier_profile(_active_quality_tier),
		false
	)


func apply_frame(frame: Dictionary, quality_tier: String = "high") -> Dictionary:
	if _sun_light == null or _world_env == null:
		_resolve_targets()
	_ensure_environment_resources()

	var normalized_tier: String = _normalize_quality_tier(quality_tier)
	var history_invalidated_this_frame: bool = false
	var invalidation_reasons: PackedStringArray = PackedStringArray()

	if not _has_applied_tier:
		_active_quality_tier = normalized_tier
		_has_applied_tier = true
	elif normalized_tier != _active_quality_tier:
		_active_quality_tier = normalized_tier
		history_invalidated_this_frame = true
		invalidation_reasons.append("quality_tier_switch")

	if bool(frame.get("teleported", false)):
		history_invalidated_this_frame = true
		invalidation_reasons.append("teleport")

	if bool(frame.get("door_changed", false)):
		history_invalidated_this_frame = true
		invalidation_reasons.append("door_changed")
	elif frame.has("door_open"):
		var frame_door_open: bool = bool(frame.get("door_open", false))
		if _last_door_open_known and frame_door_open != _last_door_open_state:
			history_invalidated_this_frame = true
			invalidation_reasons.append("door_toggle")
		_last_door_open_known = true
		_last_door_open_state = frame_door_open

	if history_invalidated_this_frame:
		_history_epoch += 1
		_temporal_reprojection_reset = true
		_last_history_invalidation_reason = ",".join(invalidation_reasons)
	else:
		_temporal_reprojection_reset = false

	# 1. Extract authoritative Wave 212B WeatherFrame values (strictly tier-invariant)
	var shelter_01: float = clampf(float(frame.get("roof_shelter_01", 0.0)), 0.0, 1.0)
	var is_indoors: bool = bool(frame.get("is_indoors", shelter_01 >= INDOOR_ROOF_THRESHOLD)) or shelter_01 >= INDOOR_ROOF_THRESHOLD
	var temperature_c: float = float(frame.get("temperature_c", 15.0))
	if is_nan(temperature_c) or is_inf(temperature_c):
		temperature_c = 15.0

	var wind_vec: Vector3 = _extract_wind_vector(frame)
	var wind_speed_mps: float = maxf(0.0, float(frame.get("wind_speed_mps", wind_vec.length())))
	if is_indoors:
		wind_vec = Vector3.ZERO
		wind_speed_mps = 0.0

	var cloud_cover_01: float = clampf(float(frame.get("cloud_cover_01", 0.25)), 0.0, 1.0)
	var rain_flux_mm_h: float = 0.0 if is_indoors else maxf(0.0, float(frame.get("rain_flux_mm_h", 0.0)))
	var snow_flux_mm_h: float = 0.0 if is_indoors else maxf(0.0, float(frame.get("snow_flux_mm_h", 0.0)))
	var solar_elevation_rad: float = clampf(float(frame.get("solar_elevation_rad", 0.55)), -PI * 0.5, PI * 0.5)
	var default_solar_intensity: float = 0.0 if is_indoors else clampf(maxf(0.0, sin(solar_elevation_rad)) * (1.0 - 0.72 * cloud_cover_01), 0.0, 1.0)
	var solar_intensity_01: float = 0.0 if is_indoors else clampf(float(frame.get("solar_intensity_01", default_solar_intensity)), 0.0, 1.0)

	var azimuth_deg: float = float(frame.get("sun_azimuth_degrees", sun_azimuth_degrees))
	sun_azimuth_degrees = azimuth_deg
	_sun_direction = _compute_sun_direction(solar_elevation_rad, azimuth_deg)

	# Derive weather mode deterministically from WeatherFrame
	var derived_mode: WeatherMode = _derive_weather_mode(cloud_cover_01, rain_flux_mm_h, snow_flux_mm_h, wind_speed_mps)
	current_weather = derived_mode

	# Secondary rainbow strength (strictly tier-invariant physical rule)
	var secondary_rainbow_01: float = _compute_secondary_rainbow(
		solar_elevation_rad,
		solar_intensity_01,
		cloud_cover_01,
		rain_flux_mm_h,
		is_indoors,
		shelter_01
	)

	# 2. Pause-safe advection integration (zero double-integration when paused or dt <= 0)
	var frame_paused: bool = _paused or bool(frame.get("paused", false))
	var dt: float = float(frame.get("dt", frame.get("delta_sec", 0.0)))
	if not frame_paused and dt > 0.0:
		_cloud_phase_sec += dt
		_cloud_advection_offset += Vector2(wind_vec.x, wind_vec.z) * dt * 0.025
		if frame.has("day_phase01"):
			day_phase01 = fposmod(float(frame.get("day_phase01", day_phase01)), 1.0)
	elif frame.has("day_phase01") and not frame_paused:
		day_phase01 = fposmod(float(frame.get("day_phase01", day_phase01)), 1.0)

	# 3. Project into Godot 4.7 Environment / VolumetricFog / DirectionalLight3D using RTX 30-series tier profile
	var tier_profile: Dictionary = _get_tier_profile(_active_quality_tier)
	var sun_height: float = sin(solar_elevation_rad)
	var is_night: bool = sun_height < -0.05
	var daylight: float = clampf((sun_height + 0.14) / 1.14, 0.0, 1.0)
	var twilight: float = clampf(1.0 - absf(sun_height) * 3.2, 0.0, 1.0)

	var base_profile: Dictionary = _get_weather_profile(current_weather)
	var precip_total: float = clampf((rain_flux_mm_h + snow_flux_mm_h) / 14.0, 0.0, 1.0)
	var light_mult: float = clampf(float(base_profile["light_mult"]) * (1.0 - 0.35 * cloud_cover_01) * (1.0 - 0.25 * precip_total), 0.18, 1.0)
	var fog_mult: float = float(base_profile["fog_mult"]) * (1.0 + 0.65 * precip_total + 0.25 * cloud_cover_01)
	var vol_fog_density: float = float(base_profile["vol_fog_density"]) * (1.0 + 0.80 * precip_total)
	if is_indoors:
		# Sheltered interior keeps calm, lower-density ambient volumetric fog
		vol_fog_density *= 0.35
		fog_mult *= 0.45

	var sky_tint: Color = base_profile["sky_tint"] as Color
	var sky_tint_weight: float = clampf(maxf(float(base_profile["sky_tint_weight"]), cloud_cover_01 * 0.72), 0.0, 0.92)
	var fog_tint: Color = base_profile["fog_tint"] as Color
	if snow_flux_mm_h > 0.1:
		fog_tint = fog_tint.lerp(Color(0.84, 0.89, 0.95, 1.0), clampf(snow_flux_mm_h / 10.0, 0.0, 0.65))

	_apply_lighting_and_sky(
		sun_height,
		daylight,
		twilight,
		light_mult,
		fog_mult,
		vol_fog_density,
		sky_tint,
		sky_tint_weight,
		fog_tint,
		temperature_c,
		tier_profile,
		_temporal_reprojection_reset
	)

	var weather_rules: Dictionary = {
		"temperature_c": temperature_c,
		"wind_vector": wind_vec,
		"wind_speed_mps": wind_speed_mps,
		"solar_elevation_rad": solar_elevation_rad,
		"solar_intensity_01": solar_intensity_01,
		"cloud_cover_01": cloud_cover_01,
		"rain_flux_mm_h": rain_flux_mm_h,
		"snow_flux_mm_h": snow_flux_mm_h,
		"roof_shelter_01": shelter_01,
		"is_indoors": is_indoors,
		"secondary_rainbow_01": secondary_rainbow_01,
		"weather_mode": int(current_weather),
	}
	_last_weather_rules = weather_rules.duplicate(true)

	var effective_reproj_enabled: bool = bool(tier_profile["temporal_reprojection_enabled"])
	var effective_reproj_amount: float = 0.0 if _temporal_reprojection_reset else float(tier_profile["temporal_reprojection_amount"])

	var result: Dictionary = {
		"temperature_c": temperature_c,
		"wind_vector": wind_vec,
		"wind_speed_mps": wind_speed_mps,
		"solar_elevation_rad": solar_elevation_rad,
		"solar_intensity_01": solar_intensity_01,
		"cloud_cover_01": cloud_cover_01,
		"rain_flux_mm_h": rain_flux_mm_h,
		"snow_flux_mm_h": snow_flux_mm_h,
		"roof_shelter_01": shelter_01,
		"is_indoors": is_indoors,
		"secondary_rainbow_01": secondary_rainbow_01,
		"weather_mode": int(current_weather),
		"weather_rules": weather_rules,
		"quality_tier": _active_quality_tier,
		"cloud_steps": int(tier_profile["cloud_steps"]),
		"fog_steps": int(tier_profile["fog_steps"]),
		"secondary_god_rays_enabled": bool(tier_profile["secondary_god_rays_enabled"]),
		"cloud_shadow_quality": int(tier_profile["cloud_shadow_quality"]),
		"volumetric_fog_length": float(tier_profile["fog_length"]),
		"volumetric_fog_detail_spread": float(tier_profile["fog_detail_spread"]),
		"temporal_reprojection_enabled": effective_reproj_enabled,
		"temporal_reprojection_amount": effective_reproj_amount,
		"history_epoch": _history_epoch,
		"temporal_reprojection_reset": _temporal_reprojection_reset,
		"last_history_invalidation_reason": _last_history_invalidation_reason,
		"paused": frame_paused,
		"advection_offset": _cloud_advection_offset,
		"cloud_phase_sec": _cloud_phase_sec,
		"sun_direction": _sun_direction,
		"is_night": is_night,
	}
	_last_frame_snapshot = result.duplicate(true)

	if _cloud_material != null:
		_push_cloud_shader_uniforms(result)

	return result


func get_atmosphere_state() -> Dictionary:
	return {
		"day_phase01": day_phase01,
		"weather": int(current_weather),
		"sun_bound": _sun_light != null and is_instance_valid(_sun_light),
		"environment_bound": _environment != null,
		"volumetric_fog_enabled": enable_volumetric_fog,
		"quality_tier": _active_quality_tier,
		"history_epoch": _history_epoch,
		"temporal_reprojection_reset": _temporal_reprojection_reset,
		"paused": _paused,
		"sun_direction": _sun_direction,
		"cloud_phase_sec": _cloud_phase_sec,
		"advection_offset": _cloud_advection_offset,
	}


func _apply_lighting_and_sky(
	sun_height: float,
	daylight: float,
	twilight: float,
	light_mult: float,
	fog_mult: float,
	vol_fog_density: float,
	sky_tint: Color,
	sky_tint_weight: float,
	fog_tint: Color,
	temperature_c: float,
	tier_profile: Dictionary,
	reset_reprojection: bool
) -> void:
	# Base day-night palette
	var night_top: Color = Color(0.04, 0.06, 0.14, 1.0)
	var dawn_top: Color = Color(0.24, 0.30, 0.48, 1.0)
	var noon_top: Color = Color(0.18, 0.44, 0.78, 1.0)

	var night_horizon: Color = Color(0.08, 0.11, 0.20, 1.0)
	var dawn_horizon: Color = Color(0.88, 0.48, 0.28, 1.0)
	var noon_horizon: Color = Color(0.62, 0.78, 0.92, 1.0)

	var sky_top: Color = night_top.lerp(noon_top, daylight).lerp(dawn_top, twilight * 0.55)
	var sky_horizon: Color = night_horizon.lerp(noon_horizon, daylight).lerp(dawn_horizon, twilight * 0.72)

	sky_top = sky_top.lerp(sky_tint.darkened(0.25), sky_tint_weight)
	sky_horizon = sky_horizon.lerp(sky_tint, sky_tint_weight)

	# Temperature color grading (cold -> crisp blue-white, hot -> warm amber)
	var cold_weight: float = clampf((2.0 - temperature_c) / 18.0, 0.0, 0.28)
	var hot_weight: float = clampf((temperature_c - 26.0) / 20.0, 0.0, 0.28)
	if cold_weight > 0.0:
		sky_horizon = sky_horizon.lerp(Color(0.76, 0.86, 0.96, 1.0), cold_weight)
	elif hot_weight > 0.0:
		sky_horizon = sky_horizon.lerp(Color(0.95, 0.78, 0.58, 1.0), hot_weight)

	var ground_bottom: Color = Color(0.08, 0.08, 0.09, 1.0).lerp(Color(0.20, 0.22, 0.18, 1.0), daylight)
	var ground_horizon: Color = sky_horizon.darkened(0.28)

	# Sun/moon color temperature and energy
	var night_sun_col: Color = Color(0.46, 0.58, 0.86, 1.0)
	var dawn_sun_col: Color = Color(1.0, 0.62, 0.34, 1.0)
	var noon_sun_col: Color = Color(1.0, 0.96, 0.88, 1.0)
	var sun_color: Color = night_sun_col.lerp(noon_sun_col, daylight).lerp(dawn_sun_col, twilight * 0.75)
	sun_color = sun_color.lerp(sky_tint, sky_tint_weight * 0.45)

	var base_energy: float = lerpf(0.14, 1.35, pow(daylight, 0.85))
	var final_energy: float = base_energy * light_mult

	if _sun_light != null and is_instance_valid(_sun_light):
		var pitch_deg: float = -clampf(rad_to_deg(asin(clampf(sun_height, -0.95, 0.95))), -78.0, 78.0)
		if sun_height < -0.05:
			# Moon elevation opposite the sun below the horizon
			pitch_deg = -clampf(rad_to_deg(asin(clampf(-sun_height, 0.12, 0.85))), 10.0, 65.0)
		_sun_light.rotation_degrees = Vector3(pitch_deg, sun_azimuth_degrees, 0.0)
		_sun_light.light_color = sun_color
		_sun_light.light_energy = final_energy
		_sun_light.light_volumetric_fog_energy = 1.0 if bool(tier_profile["secondary_god_rays_enabled"]) else 0.0

	if _sky_material != null:
		_sky_material.sky_top_color = sky_top
		_sky_material.sky_horizon_color = sky_horizon
		_sky_material.ground_bottom_color = ground_bottom
		_sky_material.ground_horizon_color = ground_horizon
		_sky_material.sky_energy_multiplier = lerpf(0.35, 1.15, daylight) * lerpf(0.62, 1.0, light_mult)

	if _environment != null:
		_environment.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
		_environment.ambient_light_energy = lerpf(0.28, 0.85, daylight) * lerpf(0.75, 1.0, light_mult)

		var base_fog_density: float = lerpf(0.0045, 0.0022, daylight) * fog_mult
		var fog_color: Color = sky_horizon.lerp(fog_tint, clampf(sky_tint_weight + 0.15, 0.0, 0.85))
		_environment.fog_enabled = true
		_environment.fog_light_color = fog_color
		_environment.fog_density = clampf(base_fog_density, 0.0005, 0.08)
		_environment.fog_aerial_perspective = clampf(0.35 + sky_tint_weight * 0.45, 0.0, 1.0)

		_environment.volumetric_fog_enabled = enable_volumetric_fog
		if enable_volumetric_fog:
			var density_scale: float = float(tier_profile["fog_density_scale"])
			_environment.volumetric_fog_density = clampf(
				vol_fog_density * lerpf(1.25, 0.85, daylight) * density_scale,
				0.001,
				0.12
			)
			_environment.volumetric_fog_albedo = fog_color
			_environment.volumetric_fog_anisotropy = 0.55 if current_weather != WeatherMode.ASH_STORM else 0.35
			_apply_tier_to_environment(tier_profile, reset_reprojection)


func _apply_tier_to_environment(tier_profile: Dictionary, reset_reprojection: bool) -> void:
	if _environment == null or not enable_volumetric_fog:
		return
	_environment.volumetric_fog_length = float(tier_profile["fog_length"])
	_environment.volumetric_fog_detail_spread = float(tier_profile["fog_detail_spread"])
	_environment.volumetric_fog_temporal_reprojection_enabled = bool(tier_profile["temporal_reprojection_enabled"])
	_environment.volumetric_fog_temporal_reprojection_amount = (
		0.0 if reset_reprojection else float(tier_profile["temporal_reprojection_amount"])
	)


func _push_cloud_shader_uniforms(snapshot: Dictionary) -> void:
	if _cloud_material == null:
		return
	var wind_vec: Vector3 = snapshot.get("wind_vector", Vector3.ZERO) as Vector3
	var wind_dir: Vector3 = wind_vec.normalized() if wind_vec.length_squared() > 1e-6 else Vector3(1.0, 0.0, 0.0)
	var rain_dark: float = clampf(float(snapshot.get("rain_flux_mm_h", 0.0)) / 14.0, 0.0, 1.0)

	_cloud_material.set_shader_parameter("cloud_cover", float(snapshot.get("cloud_cover_01", 0.25)))
	_cloud_material.set_shader_parameter("wind_offset", snapshot.get("advection_offset", Vector2.ZERO) as Vector2)
	_cloud_material.set_shader_parameter("wind_direction", wind_dir)
	_cloud_material.set_shader_parameter("sun_direction", snapshot.get("sun_direction", _sun_direction) as Vector3)
	_cloud_material.set_shader_parameter("secondary_rainbow_strength", float(snapshot.get("secondary_rainbow_01", 0.0)))
	_cloud_material.set_shader_parameter("rain_darkening", rain_dark)
	_cloud_material.set_shader_parameter("time_sec", float(snapshot.get("cloud_phase_sec", 0.0)))
	_cloud_material.set_shader_parameter("cloud_steps", int(snapshot.get("cloud_steps", 16)))
	_cloud_material.set_shader_parameter("shadow_quality", int(snapshot.get("cloud_shadow_quality", 2)))


func _compute_secondary_rainbow(
	solar_elevation_rad: float,
	solar_intensity_01: float,
	cloud_cover_01: float,
	rain_flux_mm_h: float,
	is_indoors: bool,
	shelter_01: float
) -> float:
	if is_indoors or shelter_01 >= INDOOR_ROOF_THRESHOLD:
		return 0.0
	if rain_flux_mm_h <= 0.1:
		return 0.0
	if solar_elevation_rad < RAINBOW_MIN_SUN_ELEV_RAD or solar_elevation_rad > RAINBOW_MAX_SUN_ELEV_RAD:
		return 0.0

	var half_span: float = (RAINBOW_MAX_SUN_ELEV_RAD - RAINBOW_MIN_SUN_ELEV_RAD) * 0.5
	var elev_score: float = clampf(1.0 - absf(solar_elevation_rad - RAINBOW_PEAK_SUN_ELEV_RAD) / maxf(half_span, 0.01), 0.0, 1.0)
	var rain_score: float = clampf(rain_flux_mm_h / 6.0, 0.0, 1.0)
	var sun_break: float = clampf(maxf(solar_intensity_01, sin(solar_elevation_rad) * (1.0 - 0.65 * cloud_cover_01)), 0.0, 1.0)
	return clampf(elev_score * rain_score * sun_break, 0.0, 1.0)


func _compute_sun_direction(solar_elevation_rad: float, azimuth_deg: float) -> Vector3:
	var az_rad: float = deg_to_rad(azimuth_deg)
	var cos_elev: float = cos(solar_elevation_rad)
	var dir: Vector3 = Vector3(
		cos_elev * sin(az_rad),
		sin(solar_elevation_rad),
		cos_elev * cos(az_rad)
	)
	if dir.length_squared() <= 1e-8:
		return Vector3(0.0, 1.0, 0.0)
	return dir.normalized()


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


func _derive_weather_mode(cloud_cover_01: float, rain_flux_mm_h: float, snow_flux_mm_h: float, wind_speed_mps: float) -> WeatherMode:
	if snow_flux_mm_h >= 2.0 and wind_speed_mps >= 9.0:
		return WeatherMode.ASH_STORM
	if rain_flux_mm_h >= 0.4 or snow_flux_mm_h >= 0.4:
		return WeatherMode.RAIN
	if cloud_cover_01 >= 0.55:
		return WeatherMode.OVERCAST
	return WeatherMode.CLEAR


func _normalize_quality_tier(tier: String) -> String:
	var lower: String = tier.strip_edges().to_lower()
	match lower:
		"low", "medium", "high", "ultra":
			return lower
		_:
			return "high"


func _get_tier_profile(tier: String) -> Dictionary:
	match tier:
		"low":
			return {
				"quality_tier": "low",
				"cloud_steps": 4,
				"fog_steps": 24,
				"fog_detail_spread": 1.0,
				"fog_length": 48.0,
				"temporal_reprojection_enabled": false,
				"temporal_reprojection_amount": 0.0,
				"secondary_god_rays_enabled": false,
				"cloud_shadow_quality": 0,
				"fog_density_scale": 0.75,
			}
		"medium":
			return {
				"quality_tier": "medium",
				"cloud_steps": 8,
				"fog_steps": 48,
				"fog_detail_spread": 1.5,
				"fog_length": 80.0,
				"temporal_reprojection_enabled": true,
				"temporal_reprojection_amount": 0.75,
				"secondary_god_rays_enabled": true,
				"cloud_shadow_quality": 1,
				"fog_density_scale": 0.90,
			}
		"ultra":
			return {
				"quality_tier": "ultra",
				"cloud_steps": 24,
				"fog_steps": 96,
				"fog_detail_spread": 2.5,
				"fog_length": 192.0,
				"temporal_reprojection_enabled": true,
				"temporal_reprojection_amount": 0.94,
				"secondary_god_rays_enabled": true,
				"cloud_shadow_quality": 3,
				"fog_density_scale": 1.0,
			}
		_:
			return {
				"quality_tier": "high",
				"cloud_steps": 16,
				"fog_steps": 64,
				"fog_detail_spread": 2.0,
				"fog_length": 128.0,
				"temporal_reprojection_enabled": true,
				"temporal_reprojection_amount": 0.88,
				"secondary_god_rays_enabled": true,
				"cloud_shadow_quality": 2,
				"fog_density_scale": 1.0,
			}


func _to_weather_mode(weather: int) -> WeatherMode:
	match weather:
		1:
			return WeatherMode.OVERCAST
		2:
			return WeatherMode.RAIN
		3:
			return WeatherMode.ASH_STORM
		_:
			return WeatherMode.CLEAR


func _resolve_targets() -> void:
	if _sun_light == null and not sun_light_path.is_empty():
		var found_sun: Node = get_node_or_null(sun_light_path)
		if found_sun is DirectionalLight3D:
			_sun_light = found_sun as DirectionalLight3D
	if _world_env == null and not world_environment_path.is_empty():
		var found_env: Node = get_node_or_null(world_environment_path)
		if found_env is WorldEnvironment:
			_world_env = found_env as WorldEnvironment


func _ensure_environment_resources() -> void:
	if _world_env == null or not is_instance_valid(_world_env):
		return
	if _world_env.environment == null:
		_world_env.environment = Environment.new()
	_environment = _world_env.environment

	_environment.background_mode = Environment.BG_SKY
	if _environment.sky == null:
		_environment.sky = Sky.new()
	if _environment.sky.sky_material is ProceduralSkyMaterial:
		_sky_material = _environment.sky.sky_material as ProceduralSkyMaterial
	else:
		_sky_material = ProceduralSkyMaterial.new()
		_environment.sky.sky_material = _sky_material


func _get_weather_profile(weather: WeatherMode) -> Dictionary:
	match weather:
		WeatherMode.OVERCAST:
			return {
				"light_mult": 0.58,
				"fog_mult": 1.85,
				"vol_fog_density": 0.018,
				"sky_tint": Color(0.54, 0.58, 0.63, 1.0),
				"sky_tint_weight": 0.62,
				"fog_tint": Color(0.58, 0.62, 0.66, 1.0),
			}
		WeatherMode.RAIN:
			return {
				"light_mult": 0.42,
				"fog_mult": 2.60,
				"vol_fog_density": 0.028,
				"sky_tint": Color(0.34, 0.41, 0.49, 1.0),
				"sky_tint_weight": 0.74,
				"fog_tint": Color(0.40, 0.46, 0.53, 1.0),
			}
		WeatherMode.ASH_STORM:
			return {
				"light_mult": 0.36,
				"fog_mult": 3.40,
				"vol_fog_density": 0.042,
				"sky_tint": Color(0.42, 0.30, 0.24, 1.0),
				"sky_tint_weight": 0.82,
				"fog_tint": Color(0.46, 0.33, 0.26, 1.0),
			}
		_:
			return {
				"light_mult": 1.0,
				"fog_mult": 1.0,
				"vol_fog_density": 0.008,
				"sky_tint": Color(0.60, 0.76, 0.92, 1.0),
				"sky_tint_weight": 0.08,
				"fog_tint": Color(0.68, 0.78, 0.88, 1.0),
			}
