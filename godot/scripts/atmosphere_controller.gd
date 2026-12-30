class_name AtmosphereController
extends Node

## Volumetric Atmosphere & Weather State/Intent Producer (WP-060-D + Wave 213A).
##
## Produces deterministic weather & time-of-day intent (`produce_lighting_intent()`)
## and routes ALL `DirectionalLight3D` / `WorldEnvironment` mutations exclusively
## through the single authoritative writer `SeedLightingFrame.apply_lighting_frame(...)`.
## Preserves strict quality-tier weather-rule invariance, pause zero-double-integration
## safety, cloud shader uniform sync, and immediate temporal history invalidation on
## teleport, door toggle, or quality-tier change.

enum WeatherMode {
	CLEAR = 0,
	OVERCAST = 1,
	RAIN = 2,
	ASH_STORM = 3,
}

const CLOUD_SHADER_PATH: String = "res://shaders/seed_clouds.gdshader"
const INDOOR_ROOF_THRESHOLD: float = 0.99
const RAINBOW_MIN_SUN_ELEV_RAD: float = 0.035
const RAINBOW_MAX_SUN_ELEV_RAD: float = deg_to_rad(SeedLightingFrame.PRIMARY_RAINBOW_RADIUS_DEG)
const SECONDARY_RAINBOW_OPACITY_SCALE: float = 0.42
const POST_RAIN_SUNBREAK_SEC: float = 24.0

@export var sun_light_path: NodePath = NodePath("")
@export var world_environment_path: NodePath = NodePath("")
@export_range(0.0, 1.0, 0.001) var day_phase01: float = SeedLightingFrame.DEFAULT_HERO_DAY_PHASE01
@export var current_weather: WeatherMode = WeatherMode.CLEAR
@export var day_duration_seconds: float = 600.0
@export var auto_advance_clock: bool = false
@export var sun_azimuth_degrees: float = SeedLightingFrame.DEFAULT_SUN_AZIMUTH_DEG
@export var enable_volumetric_fog: bool = true
@export var defer_lighting_apply: bool = false

var _sun_light: DirectionalLight3D = null
var _world_env: WorldEnvironment = null
var _environment: Environment = null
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
var _sun_direction: Vector3 = SeedLightingFrame.compute_sun_direction(
	SeedLightingFrame.compute_solar_elevation_rad_from_hour(SeedLightingFrame.DEFAULT_HERO_TIME_OF_DAY_H),
	SeedLightingFrame.DEFAULT_SUN_AZIMUTH_DEG
)
var _last_wind_vec: Vector3 = Vector3(3.2, 0.0, -1.2)
var _last_cloud_cover_01: float = 0.38
var _last_wetness_01: float = 0.0
var _last_fog_bias: float = 0.0
var _last_temperature_c: float = 16.0
var _last_is_indoors: bool = false
var _last_alpine_active: bool = false
var _last_volcanic_active: bool = false
var _last_biome_context: Dictionary = {}
var _moon_phase: float = SeedLightingFrame.DEFAULT_MOON_PHASE
var _has_explicit_solar_elevation: bool = false
var _explicit_solar_elevation_rad: float = 0.0
var _measured_optics: Dictionary = {}
var _last_weather_rules: Dictionary = {}
var _last_frame_snapshot: Dictionary = {}
var _last_lighting_frame: Dictionary = {}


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

	SeedLightingFrame.clear_target_state(_world_env, _sun_light)

	_sun_light = null
	_world_env = null
	_environment = null
	_cloud_material = null
	_door_states.clear()
	_last_weather_rules.clear()
	_measured_optics.clear()
	_last_frame_snapshot.clear()
	_last_lighting_frame.clear()
	_last_biome_context.clear()
	_last_alpine_active = false
	_last_volcanic_active = false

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
	_active_quality_tier = SeedLightingFrame.get_authoritative_quality_tier(_world_env, _sun_light, _active_quality_tier).to_lower()
	_submit_intent_to_lighting_frame(true, true, false)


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
	day_phase01 = fposmod(phase01, 1.0)
	_has_explicit_solar_elevation = false
	if _sun_light == null or _world_env == null:
		_resolve_targets()
	_submit_intent_to_lighting_frame(true, false, false)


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
	current_weather = mode
	_sync_weather_intent_defaults(current_weather)
	if _sun_light == null or _world_env == null:
		_resolve_targets()
	_submit_intent_to_lighting_frame(false, true, false)


func get_sun_direction() -> Vector3:
	var live_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(_world_env, _sun_light)
	if not live_frame.is_empty():
		var sun_d: Dictionary = live_frame.get("sun", {}) as Dictionary
		if sun_d.has("direction") and sun_d["direction"] is Vector3:
			_sun_direction = sun_d["direction"] as Vector3
	return _sun_direction


func get_quality_tier() -> String:
	if _world_env != null or _sun_light != null:
		_active_quality_tier = SeedLightingFrame.get_authoritative_quality_tier(_world_env, _sun_light, _active_quality_tier).to_lower()
	return _active_quality_tier


func set_quality_tier(tier: String) -> Dictionary:
	var normalized: String = _normalize_quality_tier(tier)
	var changed_local: bool = false
	if not _has_applied_tier:
		_active_quality_tier = normalized
		_has_applied_tier = true
	elif normalized != _active_quality_tier:
		_active_quality_tier = normalized
		changed_local = true
		_history_epoch += 1
		_temporal_reprojection_reset = true
		_last_history_invalidation_reason = "quality_tier_switch"
	var profile: Dictionary = _get_tier_profile(_active_quality_tier)
	if _sun_light != null or _world_env != null:
		var want_title: String = SeedLightingFrame.normalize_quality_tier(_active_quality_tier)
		var existing_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(_world_env, _sun_light)
		var already_applied: bool = (not existing_frame.is_empty()) and str(existing_frame.get("quality_tier", "")) == want_title
		if not already_applied:
			_submit_intent_to_lighting_frame(false, false, true, true)
		else:
			_last_lighting_frame = existing_frame
			if _world_env != null and is_instance_valid(_world_env):
				_environment = _world_env.environment
			if changed_local:
				_temporal_reprojection_reset = false
	if _cloud_material != null:
		_cloud_material.set_shader_parameter("cloud_steps", int(profile["cloud_steps"]))
		_cloud_material.set_shader_parameter("shadow_quality", int(profile["cloud_shadow_quality"]))
	return profile


func invalidate_history(reason: String = "manual") -> int:
	_history_epoch += 1
	_temporal_reprojection_reset = true
	_last_history_invalidation_reason = reason
	if (_sun_light != null or _world_env != null) and enable_volumetric_fog and not defer_lighting_apply:
		_submit_intent_to_lighting_frame(false, true, false)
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


func get_last_lighting_frame() -> Dictionary:
	if not _last_lighting_frame.is_empty():
		return _last_lighting_frame.duplicate(true)
	return SeedLightingFrame.get_last_applied_frame(_world_env, _sun_light)


## Pure state/intent producer: returns canonical weather & time intent without mutating scene nodes.
func produce_lighting_intent() -> Dictionary:
	var intent: Dictionary = {
		"producer": "AtmosphereController",
		"time_of_day_h": fposmod(day_phase01 * 24.0, 24.0),
		"day_phase01": fposmod(day_phase01, 1.0),
		"weather_id": _weather_mode_to_id(current_weather),
		"wetness": _last_wetness_01,
		"wind_vec": _last_wind_vec,
		"cloud_cover": _last_cloud_cover_01,
		"fog_bias": _last_fog_bias,
		"temperature_c": _last_temperature_c,
		"is_indoors": _last_is_indoors,
		"sun_azimuth_degrees": sun_azimuth_degrees,
		"enable_volumetric_fog": enable_volumetric_fog,
		"temporal_reprojection_reset": _temporal_reprojection_reset,
		"has_explicit_solar_elevation": _has_explicit_solar_elevation,
		"quality_tier": SeedLightingFrame.normalize_quality_tier(_active_quality_tier),
	}
	if _has_explicit_solar_elevation:
		intent["solar_elevation_rad"] = _explicit_solar_elevation_rad
		if not _measured_optics.is_empty():
			intent["measured_optics"] = _measured_optics.duplicate()
	if not _last_biome_context.is_empty():
		intent["biome_atmo"] = _last_biome_context.duplicate(true)
	return intent


func step_clock(dt: float) -> float:
	if _paused or dt <= 0.0:
		return day_phase01
	var duration: float = maxf(day_duration_seconds, 1.0)
	day_phase01 = fposmod(day_phase01 + dt / duration, 1.0)
	_has_explicit_solar_elevation = false
	_submit_intent_to_lighting_frame(true, false, false)
	return day_phase01


func apply_time_and_weather(phase01: float, weather: int) -> void:
	day_phase01 = fposmod(phase01, 1.0)
	current_weather = _to_weather_mode(weather)
	_has_explicit_solar_elevation = false
	_sync_weather_intent_defaults(current_weather)
	if _sun_light == null or _world_env == null:
		_resolve_targets()
	_submit_intent_to_lighting_frame(true, true, false)


func apply_frame(frame: Dictionary, quality_tier: String = "") -> Dictionary:
	if _sun_light == null or _world_env == null:
		_resolve_targets()

	var tier_explicit: bool = not quality_tier.strip_edges().is_empty()
	var auth_tier_lower: String = SeedLightingFrame.get_authoritative_quality_tier(_world_env, _sun_light, _active_quality_tier).to_lower()
	var target_tier: String = _normalize_quality_tier(quality_tier) if tier_explicit else auth_tier_lower
	var diag: Dictionary = SeedLightingFrame.get_diagnostics(_world_env, _sun_light)
	var telemetry_locked: bool = bool(diag.get("tier_locked_by_telemetry", false))
	if telemetry_locked and not bool(frame.get("override_quality_tier", false)):
		target_tier = auth_tier_lower

	var history_invalidated_this_frame: bool = false
	var invalidation_reasons: PackedStringArray = PackedStringArray()

	if not _has_applied_tier:
		_active_quality_tier = target_tier
		_has_applied_tier = true
	elif target_tier != _active_quality_tier:
		_active_quality_tier = target_tier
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

	var cloud_cover_01: float = clampf(float(frame.get("cloud_cover_01", 0.38)), 0.0, 1.0)
	var rain_flux_mm_h: float = 0.0 if is_indoors else maxf(0.0, float(frame.get("rain_flux_mm_h", 0.0)))
	var snow_flux_mm_h: float = 0.0 if is_indoors else maxf(0.0, float(frame.get("snow_flux_mm_h", 0.0)))
	var solar_elevation_rad: float = clampf(float(frame.get("solar_elevation_rad", 0.55)), -PI * 0.5, PI * 0.5)
	var default_solar_intensity: float = 0.0 if is_indoors else clampf(maxf(0.0, sin(solar_elevation_rad)) * (1.0 - 0.72 * cloud_cover_01), 0.0, 1.0)
	var solar_intensity_01: float = 0.0 if is_indoors else clampf(float(frame.get("solar_intensity_01", default_solar_intensity)), 0.0, 1.0)
	if frame.has("moon_phase"):
		_moon_phase = clampf(float(frame["moon_phase"]), 0.0, 1.0)
	if frame.has("alpine"):
		_last_alpine_active = bool(frame["alpine"])
	if frame.has("volcanic"):
		_last_volcanic_active = bool(frame["volcanic"])
	if frame.has("biome_atmo") and frame["biome_atmo"] is Dictionary:
		_last_biome_context = (frame["biome_atmo"] as Dictionary).duplicate(true)
	elif frame.has("biome_id") or frame.has("sub_biome_id"):
		_last_biome_context = {
			"biome_id": str(frame.get("biome_id", "")),
			"sub_biome_id": str(frame.get("sub_biome_id", "")),
			"belt_id": str(frame.get("belt_id", "")),
			"elevation_m": float(frame.get("elevation_m", 0.0)),
		}

	var azimuth_deg: float = float(frame.get("sun_azimuth_degrees", sun_azimuth_degrees))
	sun_azimuth_degrees = azimuth_deg
	_has_explicit_solar_elevation = true
	_explicit_solar_elevation_rad = solar_elevation_rad

	# Derive weather mode deterministically from WeatherFrame
	var derived_mode: WeatherMode = _derive_weather_mode(cloud_cover_01, rain_flux_mm_h, snow_flux_mm_h, wind_speed_mps)
	current_weather = derived_mode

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

	var precip_total: float = clampf((rain_flux_mm_h + snow_flux_mm_h) / 14.0, 0.0, 1.0)
	_last_wind_vec = wind_vec
	_last_cloud_cover_01 = cloud_cover_01
	_last_wetness_01 = precip_total
	_last_fog_bias = clampf(precip_total * 0.42 + cloud_cover_01 * 0.20, 0.0, 0.55)
	_last_temperature_c = temperature_c
	_last_is_indoors = is_indoors
	_measured_optics = {
		"solar_intensity_01": solar_intensity_01,
		"droplets_01": smoothstep(0.1, 6.0, rain_flux_mm_h) * (1.0 - shelter_01),
	}

	# 3. Route lighting/environment update exclusively through SeedLightingFrame
	var update_tier_flag: bool = tier_explicit and (not telemetry_locked or bool(frame.get("override_quality_tier", false)))
	var lighting_res: Dictionary = _submit_intent_to_lighting_frame(true, true, update_tier_flag, bool(frame.get("override_quality_tier", false)))
	var resolved_frame: Dictionary = lighting_res.get("frame", {}) as Dictionary
	var fog_d: Dictionary = resolved_frame.get("fog", {}) as Dictionary
	var tier_profile: Dictionary = _get_tier_profile(_active_quality_tier)
	var metrics: Dictionary = resolved_frame.get("metrics", {}) as Dictionary
	var primary_rainbow_01: float = resolve_primary_rainbow(
		solar_elevation_rad, solar_intensity_01, cloud_cover_01,
		float(_measured_optics["droplets_01"]),
		is_indoors or bool(metrics.get("anomalous_active", false))
	)
	var secondary_rainbow_01: float = primary_rainbow_01 * SECONDARY_RAINBOW_OPACITY_SCALE

	var sun_height: float = sin(solar_elevation_rad)
	var is_night: bool = sun_height < -0.05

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
		"primary_rainbow_01": primary_rainbow_01,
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
		"primary_rainbow_01": primary_rainbow_01,
		"secondary_rainbow_01": secondary_rainbow_01,
		"weather_mode": int(current_weather),
		"weather_rules": weather_rules,
		"quality_tier": _active_quality_tier,
		"cloud_steps": int(tier_profile["cloud_steps"]),
		"fog_steps": int(tier_profile["fog_steps"]),
		"secondary_god_rays_enabled": bool(tier_profile["secondary_god_rays_enabled"]),
		"cloud_shadow_quality": int(tier_profile["cloud_shadow_quality"]),
		"volumetric_fog_length": float(fog_d.get("volumetric_fog_length_m", float(tier_profile["fog_length"]))),
		"volumetric_fog_detail_spread": float(fog_d.get("volumetric_fog_detail_spread", float(tier_profile["fog_detail_spread"]))),
		"volumetric_fog_density": float(fog_d.get("volumetric_fog_density", 0.0028)),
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
		"lighting_writer": str(lighting_res.get("last_writer", SeedLightingFrame.WRITER_ID)),
		"preset_id": str(resolved_frame.get("preset_id", SeedLightingFrame.DEFAULT_PRESET_ID)),
	}
	_last_frame_snapshot = result.duplicate(true)

	if _cloud_material != null:
		_push_cloud_shader_uniforms(result)

	return result


func get_atmosphere_state() -> Dictionary:
	return {
		"day_phase01": day_phase01,
		"weather": int(current_weather),
		"weather_id": _weather_mode_to_id(current_weather),
		"sun_bound": _sun_light != null and is_instance_valid(_sun_light),
		"environment_bound": _environment != null,
		"volumetric_fog_enabled": _environment.volumetric_fog_enabled if _environment != null else enable_volumetric_fog,
		"quality_tier": get_quality_tier(),
		"history_epoch": _history_epoch,
		"temporal_reprojection_reset": _temporal_reprojection_reset,
		"paused": _paused,
		"sun_direction": get_sun_direction(),
		"cloud_phase_sec": _cloud_phase_sec,
		"advection_offset": _cloud_advection_offset,
		"lighting_writer": SeedLightingFrame.WRITER_ID,
	}


func set_biome_context(ctx: Dictionary) -> void:
	_last_biome_context = ctx.duplicate(true)
	if not _last_biome_context.is_empty():
		var b_id: String = str(_last_biome_context.get("biome_id", "")).strip_edges().to_lower()
		var sb_id: String = str(_last_biome_context.get("sub_biome_id", "")).strip_edges().to_lower()
		var elev: float = float(_last_biome_context.get("elevation_m", 0.0))
		_last_alpine_active = (
			bool(_last_biome_context.get("alpine_sky", false))
			or sb_id in ["alpine_frost_ridge", "frostgate", "frostgate_alpine"]
			or b_id in ["alpine_snowpeak", "highland_alpine", "frostgate"]
			or elev >= 165.0
		)
		_last_volcanic_active = (
			sb_id in ["cinder_charred_thicket", "cinder_caldera", "cinder_crown"]
			or b_id in ["volcanic_ash", "cinder_crown", "volcanic_caldera"]
		)
	else:
		_last_alpine_active = false
		_last_volcanic_active = false


func set_moon_phase(phase01: float) -> void:
	_moon_phase = clampf(phase01, 0.0, 1.0)
	if _cloud_material != null and not _last_frame_snapshot.is_empty():
		_push_cloud_shader_uniforms(_last_frame_snapshot)


## Frozen W2-01 / W2-02 sky & cloud export contract matching SeedAtmosphereWeatherV2.
func get_sky_cloud_export_state() -> Dictionary:
	var frame: Dictionary = get_last_lighting_frame()
	if frame.is_empty():
		var intent_now: Dictionary = produce_lighting_intent()
		frame = SeedLightingFrame.resolve_lighting_frame(
			_active_quality_tier,
			{"time_of_day_h": float(intent_now["time_of_day_h"]), "sun_azimuth_degrees": sun_azimuth_degrees},
			intent_now,
			_last_biome_context,
			{"is_indoors": _last_is_indoors}
		)
	var rain_flux: float = float(_last_frame_snapshot.get("rain_flux_mm_h", 0.0))
	var weather_id: String = _weather_mode_to_id(current_weather)
	var rain_dark: float = clampf(rain_flux / 14.0, 0.0, 1.0)
	if rain_dark <= 0.001:
		var ov_dark: float = smoothstep(0.46, 0.78, _last_cloud_cover_01) * 0.18
		rain_dark = 0.88 if weather_id == "ash_storm" else (0.52 if weather_id == "rain" else (maxf(0.18, ov_dark) if weather_id == "overcast" else ov_dark))
	var overrides: Dictionary = {
		"weather_id": weather_id,
		"cloud_cover": _last_cloud_cover_01,
		"wind_offset": _cloud_advection_offset,
		"rain_darkening": rain_dark,
		"moon_phase": _moon_phase,
		"alpine": _last_alpine_active,
		"volcanic": _last_volcanic_active,
		"is_indoors": _last_is_indoors,
	}
	if _has_explicit_solar_elevation:
		overrides["solar_elevation_rad"] = _explicit_solar_elevation_rad
	if not _last_biome_context.is_empty():
		overrides["biome_id"] = str(_last_biome_context.get("biome_id", ""))
		overrides["sub_biome_id"] = str(_last_biome_context.get("sub_biome_id", ""))
		overrides["belt_id"] = str(_last_biome_context.get("belt_id", ""))
		overrides["elevation_m"] = float(_last_biome_context.get("elevation_m", 0.0))
	return SeedLightingFrame.build_sky_cloud_export_state(frame, overrides)


# ------------------------------------------------------------------------------
# Internal Pure Intent Routing & Helpers (ZERO direct Sun/Env mutations!)
# ------------------------------------------------------------------------------

func _submit_intent_to_lighting_frame(
	update_time: bool,
	update_weather: bool,
	update_tier: bool,
	force_tier_override: bool = false
) -> Dictionary:
	var intent: Dictionary = produce_lighting_intent()
	var opts: Dictionary = {
		"update_time": update_time,
		"update_weather": update_weather,
		"update_anomalous": false,
		"update_tier": update_tier,
		"force_tier_override": force_tier_override,
		"defer_apply": defer_lighting_apply,
	}
	var res: Dictionary = SeedLightingFrame.submit_producer_intent(
		"AtmosphereController",
		intent,
		_sun_light,
		_world_env,
		null,
		opts
	)
	if _world_env != null and is_instance_valid(_world_env):
		_environment = _world_env.environment
	var resolved_frame: Dictionary = res.get("frame", {}) as Dictionary
	if not resolved_frame.is_empty():
		_last_lighting_frame = resolved_frame.duplicate(true)
		var sun_d: Dictionary = resolved_frame.get("sun", {}) as Dictionary
		if sun_d.has("direction") and sun_d["direction"] is Vector3:
			_sun_direction = sun_d["direction"] as Vector3
		_active_quality_tier = str(resolved_frame.get("quality_tier", _active_quality_tier)).to_lower()
	return res


func _sync_weather_intent_defaults(weather: WeatherMode) -> void:
	_measured_optics.clear()
	match weather:
		WeatherMode.OVERCAST:
			_last_cloud_cover_01 = 0.72
			_last_wetness_01 = 0.15
			_last_fog_bias = 0.20
		WeatherMode.RAIN:
			_last_cloud_cover_01 = 0.85
			_last_wetness_01 = 0.85
			_last_fog_bias = 0.35
		WeatherMode.ASH_STORM:
			_last_cloud_cover_01 = 0.92
			_last_wetness_01 = 0.45
			_last_fog_bias = 0.50
		_:
			_last_cloud_cover_01 = 0.38
			_last_wetness_01 = 0.0
			_last_fog_bias = 0.0


func _push_cloud_shader_uniforms(snapshot: Dictionary) -> void:
	if _cloud_material == null:
		return
	var wind_vec: Vector3 = snapshot.get("wind_vector", Vector3.ZERO) as Vector3
	var wind_dir: Vector3 = wind_vec.normalized() if wind_vec.length_squared() > 1e-6 else Vector3(1.0, 0.0, 0.0)
	var rain_dark: float = clampf(float(snapshot.get("rain_flux_mm_h", 0.0)) / 14.0, 0.0, 1.0)
	var sky_export: Dictionary = get_sky_cloud_export_state()

	SeedLightingFrame.sync_cloud_lighting(_cloud_material, _last_lighting_frame)
	_cloud_material.set_shader_parameter("cloud_cover", float(snapshot.get("cloud_cover_01", 0.38)))
	_cloud_material.set_shader_parameter("cirrus_cover", float(sky_export["cirrus_cover"]))
	_cloud_material.set_shader_parameter("cloud_density_scale", float(sky_export["cloud_density"]))
	_cloud_material.set_shader_parameter("cloud_tint", sky_export["cloud_tint"])
	_cloud_material.set_shader_parameter("wind_offset", snapshot.get("advection_offset", Vector2.ZERO) as Vector2)
	_cloud_material.set_shader_parameter("wind_direction", wind_dir)
	_cloud_material.set_shader_parameter("primary_rainbow_strength", float(snapshot.get("primary_rainbow_01", 0.0)))
	var allow_secondary: bool = int(snapshot.get("cloud_shadow_quality", 0)) >= 2
	_cloud_material.set_shader_parameter("secondary_rainbow_strength", float(snapshot.get("secondary_rainbow_01", 0.0)) if allow_secondary else 0.0)
	_cloud_material.set_shader_parameter("rain_darkening", rain_dark)
	_cloud_material.set_shader_parameter("time_sec", float(snapshot.get("cloud_phase_sec", 0.0)))
	_cloud_material.set_shader_parameter("cloud_steps", int(snapshot.get("cloud_steps", 16)))
	_cloud_material.set_shader_parameter("shadow_quality", int(snapshot.get("cloud_shadow_quality", 2)))
	_cloud_material.set_shader_parameter("moon_direction", sky_export["moon_dir"])
	_cloud_material.set_shader_parameter("secondary_moon_direction", sky_export["secondary_moon_dir"])
	_cloud_material.set_shader_parameter("moon_phase", float(sky_export["moon_phase"]))
	_cloud_material.set_shader_parameter("moon_strength", float(sky_export["moon_strength"]))
	_cloud_material.set_shader_parameter("star_strength", float(sky_export["star_strength"]))
	_cloud_material.set_shader_parameter("aurora_strength", float(sky_export["aurora_strength"]))
	_cloud_material.set_shader_parameter("ash_plume_strength", float(sky_export["ash_plume_strength"]))
	_cloud_material.set_shader_parameter("ash_plume_direction", sky_export["ash_plume_dir"])


## Weather rules are tier-invariant. Only the material budget can suppress the second arc.
## Explicit zero solar flux is authoritative, even when the sun is above the horizon.
static func resolve_primary_rainbow(
	solar_elevation_rad: float,
	solar_intensity_01: float,
	cloud_cover_01: float,
	droplets_01: float,
	blocked: bool
) -> float:
	if blocked or not is_finite(solar_elevation_rad) or not is_finite(solar_intensity_01):
		return 0.0
	if not is_finite(cloud_cover_01) or not is_finite(droplets_01):
		return 0.0
	if solar_elevation_rad <= RAINBOW_MIN_SUN_ELEV_RAD or solar_elevation_rad >= RAINBOW_MAX_SUN_ELEV_RAD:
		return 0.0
	var elevation: float = smoothstep(RAINBOW_MIN_SUN_ELEV_RAD, 0.18, solar_elevation_rad)
	elevation *= 1.0 - smoothstep(0.56, RAINBOW_MAX_SUN_ELEV_RAD, solar_elevation_rad)
	var sun_break: float = smoothstep(0.0, 0.28, solar_intensity_01) * (1.0 - smoothstep(0.70, 0.94, cloud_cover_01))
	return 0.62 * elevation * clampf(droplets_01, 0.0, 1.0) * sun_break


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


func _weather_mode_to_id(mode: WeatherMode) -> String:
	match mode:
		WeatherMode.OVERCAST:
			return "overcast"
		WeatherMode.RAIN:
			return "rain"
		WeatherMode.ASH_STORM:
			return "ash_storm"
		_:
			return "clear"


func _normalize_quality_tier(tier: String) -> String:
	return SeedLightingFrame.normalize_quality_tier(tier).to_lower()


func _get_tier_profile(tier: String) -> Dictionary:
	var tp: Dictionary = SeedLightingFrame.get_tier_lighting_profile(tier)
	return {
		"quality_tier": str(tp["quality_tier"]).to_lower(),
		"cloud_steps": int(tp["cloud_steps"]),
		"fog_steps": int(tp["fog_steps"]),
		"fog_detail_spread": float(tp["volumetric_fog_detail_spread"]),
		"fog_length": float(tp["volumetric_fog_length_m"]),
		"temporal_reprojection_enabled": bool(tp["temporal_reprojection_enabled"]),
		"temporal_reprojection_amount": float(tp["temporal_reprojection_amount"]),
		"secondary_god_rays_enabled": bool(tp["secondary_god_rays_enabled"]),
		"cloud_shadow_quality": int(tp["cloud_shadow_quality"]),
		"fog_density_scale": float(tp["volumetric_fog_density_scale"]),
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
