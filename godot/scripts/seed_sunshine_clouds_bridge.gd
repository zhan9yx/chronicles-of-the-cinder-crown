class_name SeedSunshineCloudsBridge
extends RefCounted

## W2-01 Hybrid Dual-Tier Volumetric Cloud Bridge.
##
## Drives vendored MIT SunshineClouds2 (`SunshineCloudsGD`) exclusively from
## `SeedLightingFrame` (single-writer SSOT) on live GPU `High` and `Ultra` tiers:
## - Strictly gated OFF under headless runtimes (`DisplayServer.get_name() == "headless"`
##   or `OS.has_feature("headless")` or `RenderingServer.get_rendering_device() == null`),
##   guaranteeing 0 RID allocations, 0 orphan leaks, and 0 compositor crashes.
## - Never writes `WorldEnvironment.environment` or `DirectionalLight3D` properties;
##   reads `SeedLightingFrame` outputs only.
## - Forces zero double fog (`atmospheric_density = 0.0`, `fog_effect_ground = 0.0`,
##   `use_environment_fog = 0.0`) so native Godot distance/volumetric fog stays sole owner.
## - Preserves all existing `CompositorEffect` instances (especially `FluidCompositorEffect`)
##   on attach, tier change, and detach.

const VOLUMETRIC_ELIGIBLE_TIERS: Array[String] = ["High", "Ultra"]

const TIER_PRESETS: Dictionary = {
	"High": {
		"resolution_scale": 2, # Quarter-res compute with smooth temporal reprojection (RTX 4060 1080p60)
		"max_step_count": 52.0,
		"max_lighting_steps": 7.0,
		"cloud_steps": 12,
		"accumulation_decay": 0.78,
		"blur_power": 2.0,
		"blur_quality": 1.0,
		"min_step_distance": 360.0,
		"max_step_distance": 620.0,
	},
	"Ultra": {
		"resolution_scale": 2, # Quarter-res temporal upscaled for RTX 4060 128-bit memory bandwidth
		"max_step_count": 140.0,
		"max_lighting_steps": 16.0,
		"cloud_steps": 24,
		"accumulation_decay": 0.80,
		"blur_power": 1.6,
		"blur_quality": 2.0,
		"min_step_distance": 260.0,
		"max_step_distance": 460.0,
	},
}

var _effect: SunshineCloudsGD = null
var _attached_env_ref: WeakRef = null
var _quality_tier: String = "High"
var _active: bool = false
var _headless_disabled: bool = false
var _cleaned_up: bool = false
var _last_reason: String = "uninitialized"
var _last_sync_state: Dictionary = {}

var _wind_pos_xl: Vector3 = Vector3.ZERO
var _wind_pos_l: Vector3 = Vector3.ZERO
var _wind_pos_m: Vector3 = Vector3.ZERO
var _wind_pos_s: Vector3 = Vector3.ZERO
var _dither_time: float = 0.0
var _temporal_reset_count: int = 0
var _has_prev_sync_optics: bool = false
var _prev_weather_id: String = ""
var _prev_cloud_cover: float = -1.0
var _prev_rain_darkening: float = -1.0
var _prev_sun_dir: Vector3 = Vector3.UP
var _prev_sun_energy: float = -1.0


static func is_headless_runtime() -> bool:
	return SunshineCloudsGD.is_headless_environment()


static func is_tier_eligible(tier: String) -> bool:
	var norm: String = SeedLightingFrame.normalize_quality_tier(tier)
	return norm in VOLUMETRIC_ELIGIBLE_TIERS


static func get_tier_preset(tier: String) -> Dictionary:
	var norm: String = SeedLightingFrame.normalize_quality_tier(tier)
	if TIER_PRESETS.has(norm):
		return (TIER_PRESETS[norm] as Dictionary).duplicate(true)
	return (TIER_PRESETS["High"] as Dictionary).duplicate(true)


static func validate_addon_shaders() -> Dictionary:
	return SunshineCloudsGD.validate_glsl_shaders()


static func _apply_lights_on_render_thread_static(
	effect_ref: SunshineCloudsGD,
	dir_lights: Array[Vector4]
) -> void:
	if effect_ref == null or effect_ref.is_cleaned_up():
		return
	effect_ref.directional_lights_data = dir_lights
	effect_ref.lights_updated = true


static func _reset_temporal_on_render_thread_static(effect_ref: SunshineCloudsGD) -> void:
	if effect_ref == null or effect_ref.is_cleaned_up():
		return
	effect_ref.ignore_accumilation = true
	effect_ref.last_render_target = RID()
	effect_ref._has_prev_camera = false
	effect_ref.lights_updated = true


## Flushes temporal cloud reprojection history for 1 frame so weather,
## time-of-day, or camera-teleport switches never bleed stale colors.
func reset_temporal_accumulation() -> bool:
	if _cleaned_up or _headless_disabled or _effect == null or _effect.is_cleaned_up():
		return false
	_temporal_reset_count += 1
	RenderingServer.call_on_render_thread(
		_reset_temporal_on_render_thread_static.bind(_effect)
	)
	return true


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		if _cleaned_up:
			return
		_cleaned_up = true
		_active = false
		if _attached_env_ref != null and _effect != null:
			var env_obj: Variant = _attached_env_ref.get_ref()
			if env_obj is WorldEnvironment and is_instance_valid(env_obj):
				var env_node: WorldEnvironment = env_obj as WorldEnvironment
				if env_node.compositor != null:
					var effects: Array[CompositorEffect] = env_node.compositor.compositor_effects.duplicate()
					if effects.has(_effect):
						effects.erase(_effect)
						env_node.compositor.compositor_effects = effects
		if _effect != null:
			_effect.cleanup()
			_effect = null
		_attached_env_ref = null
		_last_sync_state.clear()


func is_active() -> bool:
	return _active and not _headless_disabled and not _cleaned_up and _effect != null and _effect.enabled


func is_headless_disabled() -> bool:
	return _headless_disabled


func get_quality_tier() -> String:
	return _quality_tier


func get_effect() -> SunshineCloudsGD:
	return _effect


func get_tracked_rid_count() -> int:
	if _effect == null:
		return 0
	return _effect.get_tracked_rid_count()


func get_last_sync_state() -> Dictionary:
	return _last_sync_state.duplicate(true)


func get_status() -> Dictionary:
	var env_node: WorldEnvironment = _resolve_attached_env()
	var preserved_other_effects: int = 0
	if env_node != null and env_node.compositor != null:
		for eff: CompositorEffect in env_node.compositor.compositor_effects:
			if eff != null and eff != _effect:
				preserved_other_effects += 1
	return {
		"active": is_active(),
		"headless_disabled": _headless_disabled,
		"cleaned_up": _cleaned_up,
		"quality_tier": _quality_tier,
		"tier_eligible": is_tier_eligible(_quality_tier),
		"reason": _last_reason,
		"has_effect": _effect != null,
		"effect_enabled": _effect.enabled if _effect != null else false,
		"tracked_rids": get_tracked_rid_count(),
		"preserved_other_effects": preserved_other_effects,
		"zero_double_fog": true,
		"atmospheric_density": _effect.atmospheric_density if _effect != null else 0.0,
		"fog_effect_ground": _effect.fog_effect_ground if _effect != null else 0.0,
		"use_environment_fog": _effect.use_environment_fog if _effect != null else 0.0,
		"temporal_reset_count": _temporal_reset_count,
		"cloud_steps": int((TIER_PRESETS.get(_quality_tier, TIER_PRESETS["High"]) as Dictionary).get("cloud_steps", 12)),
	}


func attach_to_environment(world_env: WorldEnvironment, quality_tier: String = "High") -> Dictionary:
	_cleaned_up = false
	_quality_tier = SeedLightingFrame.normalize_quality_tier(quality_tier)
	var prev_env: WorldEnvironment = _resolve_attached_env()
	if prev_env != null and prev_env != world_env:
		detach_from_environment(prev_env)
	_attached_env_ref = weakref(world_env) if (world_env != null and is_instance_valid(world_env)) else null

	if is_headless_runtime():
		_headless_disabled = true
		_active = false
		_last_reason = "headless_runtime_gated"
		if _effect != null:
			detach_from_environment(world_env)
			_effect.cleanup()
			_effect = null
		return get_status()

	_headless_disabled = false
	if world_env == null or not is_instance_valid(world_env):
		_active = false
		_last_reason = "missing_world_environment"
		return get_status()

	if not is_tier_eligible(_quality_tier):
		_active = false
		_last_reason = "tier_below_volumetric_threshold"
		if _effect != null:
			_effect.enabled = false
			detach_from_environment(world_env)
		return get_status()

	if _effect == null or _effect.is_cleaned_up():
		_effect = SunshineCloudsGD.new()

	_apply_tier_budget_to_effect(_quality_tier)
	_enforce_zero_double_fog(_effect)

	if world_env.compositor == null:
		world_env.compositor = Compositor.new()

	var effects: Array[CompositorEffect] = world_env.compositor.compositor_effects.duplicate()
	if not effects.has(_effect):
		effects.append(_effect)
		world_env.compositor.compositor_effects = effects

	_effect.enabled = not _effect.is_headless_disabled()
	_active = _effect.enabled
	_last_reason = "active_live_gpu" if _active else "effect_disabled"
	return get_status()


func set_quality_tier(quality_tier: String, world_env: WorldEnvironment = null) -> Dictionary:
	var target_env: WorldEnvironment = world_env if (world_env != null and is_instance_valid(world_env)) else _resolve_attached_env()
	return attach_to_environment(target_env, quality_tier)


func detach_from_environment(world_env: WorldEnvironment = null) -> void:
	var target_env: WorldEnvironment = world_env if (world_env != null and is_instance_valid(world_env)) else _resolve_attached_env()
	if target_env != null and is_instance_valid(target_env) and target_env.compositor != null and _effect != null:
		var effects: Array[CompositorEffect] = target_env.compositor.compositor_effects.duplicate()
		if effects.has(_effect):
			effects.erase(_effect)
			target_env.compositor.compositor_effects = effects
	_active = false


## Synchronize volumetric cloud state purely from SeedLightingFrame + sky export state.
## Never mutates Environment or DirectionalLight3D (strict SSOT compliance).
func sync_from_lighting_frame(frame: Dictionary, sky_state: Dictionary = {}, dt_s: float = 0.0) -> Dictionary:
	if _cleaned_up:
		return {"active": false, "cleaned_up": true, "tracked_rids": 0}

	var intent: Dictionary = frame.get("intent", {}) as Dictionary
	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var sky_d: Dictionary = frame.get("sky", {}) as Dictionary
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary

	var is_indoors: bool = bool(sky_state.get("is_indoors", intent.get("is_indoors", false)))
	var cloud_cover: float = clampf(float(sky_state.get("cloud_cover", intent.get("cloud_cover", 0.38))), 0.0, 1.0)
	var rain_darkening: float = clampf(float(sky_state.get("rain_darkening", 0.0)), 0.0, 1.0)
	var cloud_tint: Color = sky_state.get("cloud_tint", Color(1.0, 1.0, 1.0, 1.0)) as Color
	var sun_dir: Vector3 = sky_state.get("sun_dir", sun_d.get("direction", Vector3(0.4, 0.7, 0.4))) as Vector3
	if sun_dir.length_squared() > 1e-6:
		sun_dir = sun_dir.normalized()
	else:
		sun_dir = Vector3(0.4, 0.7, 0.4).normalized()
	var sun_color: Color = sky_state.get("sun_color", sun_d.get("color", Color(1.0, 0.95, 0.86, 1.0))) as Color
	var sun_energy: float = clampf(float(sun_d.get("energy", 2.0)), 0.08, 4.0)
	var sky_top: Color = sky_d.get("top_color", Color(0.14, 0.38, 0.80, 1.0)) as Color
	var sky_horizon: Color = sky_d.get("horizon_color", Color(0.68, 0.82, 0.95, 1.0)) as Color
	var amb_color: Color = amb_d.get("color", Color(0.32, 0.54, 0.88, 1.0)) as Color
	var wind_vec: Vector3 = intent.get("wind_vec", Vector3(3.8, 0.0, -1.4)) as Vector3
	var wind_dir: Vector3 = Vector3(wind_vec.x, 0.0, wind_vec.z)
	var wind_speed: float = wind_dir.length()
	if wind_speed > 1e-4:
		wind_dir /= wind_speed
	else:
		wind_dir = Vector3(1.0, 0.0, 0.0)
		wind_speed = 3.5

	var weather_id: String = str(sky_state.get("weather_id", intent.get("weather_id", "clear"))).strip_edges().to_lower()
	var metrics_d: Dictionary = frame.get("metrics", {}) as Dictionary
	var is_night_frame: bool = bool(metrics_d.get("is_night", false))
	var solar_elev_rad: float = float(sun_d.get("solar_elevation_rad", asin(clampf(sun_dir.y, -1.0, 1.0))))
	var sin_elev: float = sin(solar_elev_rad)
	var day_t: float = 0.0 if is_night_frame else clampf((sin_elev + 0.08) / 0.24, 0.0, 1.0)
	if metrics_d.has("daylight_factor"):
		day_t = minf(day_t, clampf(float(metrics_d["daylight_factor"]) * 2.5, 0.0, 1.0))

	# Continuous weather/time blend weights (zero hard binary overcast/snow/ash snap during transitions).
	var storm_blend: float = smoothstep(0.22, 0.88, rain_darkening)
	var overcast_blend: float = clampf(smoothstep(0.46, 0.80, cloud_cover) * (1.0 - smoothstep(0.22, 0.72, rain_darkening)), 0.0, 1.0)
	var golden_blend: float = smoothstep(-0.04, 0.05, sin_elev) * (1.0 - smoothstep(0.15, 0.36, sin_elev)) * (1.0 - 0.72 * storm_blend) * day_t
	var wb_d: Dictionary = intent.get("weather_blend", {}) as Dictionary if intent.get("weather_blend", null) is Dictionary else {}
	var snow_blend: float = 1.0 if weather_id == "snow" else 0.0
	var ash_blend: float = 1.0 if weather_id in ["ashfall", "ash_storm"] else 0.0
	if not wb_d.is_empty():
		var wb_from: String = str(wb_d.get("from_weather_id", "")).strip_edges().to_lower()
		var wb_to: String = str(wb_d.get("to_weather_id", "")).strip_edges().to_lower()
		var wb_t: float = clampf(float(wb_d.get("blend_01", 1.0)), 0.0, 1.0)
		var from_snow: float = clampf(float(wb_d.get("from_snow_blend", 1.0 if wb_from == "snow" else 0.0)), 0.0, 1.0)
		var from_ash: float = clampf(float(wb_d.get("from_ash_blend", 1.0 if wb_from in ["ashfall", "ash_storm"] else 0.0)), 0.0, 1.0)
		snow_blend = lerpf(from_snow, 1.0 if wb_to == "snow" else 0.0, wb_t)
		ash_blend = lerpf(from_ash, 1.0 if wb_to in ["ashfall", "ash_storm"] else 0.0, wb_t)

	# Map SeedLightingFrame cloud_cover [0..1] into lively, organically eroded SunshineClouds2 coverage
	var mapped_coverage: float = clampf(lerpf(0.30, 0.94, cloud_cover), 0.0, 0.96)
	if cloud_cover <= 0.01:
		mapped_coverage = 0.0
	var mapped_density: float = clampf(lerpf(0.11, 0.23, clampf(cloud_cover * 0.70 + rain_darkening * 0.46, 0.0, 1.0)), 0.08, 0.26)

	# Structure shaping: eliminate chunky isolated blobs with softer silhouette sharpness,
	# curl turbulence, and wind-sheared strata while staying strictly within RTX 4060 step budgets.
	var deck_thick_t: float = clampf(overcast_blend * 0.60 + storm_blend, 0.0, 1.0)
	var mapped_sharpness: float = lerpf(0.62, 0.44, deck_thick_t)
	var mapped_detail_power: float = lerpf(1.24, 0.90, clampf(storm_blend * 0.85 + snow_blend * 0.45, 0.0, 1.0))
	var mapped_curl_strength: float = lerpf(5400.0, 7600.0, clampf(wind_speed / 12.0, 0.0, 1.0))
	var mapped_wind_swept: float = clampf(wind_speed * 68.0, 180.0, 1150.0)
	var mapped_anisotropy: float = clampf(lerpf(0.52, 0.26, deck_thick_t) + golden_blend * 0.14, 0.18, 0.72)
	var mapped_powder: float = clampf(lerpf(0.62, 0.34, deck_thick_t), 0.24, 0.72)
	var mapped_lighting_density: float = lerpf(0.96, 1.22, storm_blend)
	var mapped_lighting_sharpness: float = lerpf(0.42, 0.28, deck_thick_t)
	var mapped_cloud_floor: float = lerpf(1260.0, 960.0, clampf(storm_blend * 0.85 + snow_blend * 0.40, 0.0, 1.0))
	var mapped_cloud_ceiling: float = lerpf(9200.0, 10800.0, storm_blend)

	# Continuous sky-harmonized cloud ambient, underbelly tint & AO colors (no discontinuous branch pop).
	var clear_amb_mix: Color = sky_horizon.lerp(sky_top, 0.42).lerp(amb_color, 0.30) * cloud_tint
	var storm_dim: float = lerpf(1.0, 0.58, storm_blend)
	var clear_ambient_color := Color(
		clampf(clear_amb_mix.r * storm_dim, 0.02, 1.0),
		clampf(clear_amb_mix.g * storm_dim, 0.02, 1.0),
		clampf(clear_amb_mix.b * storm_dim, 0.03, 1.0),
		1.0
	)
	var clear_ambient_tint := Color(
		clampf(lerpf(0.76, 0.54, storm_blend), 0.25, 1.0),
		clampf(lerpf(0.82, 0.60, storm_blend), 0.28, 1.0),
		clampf(lerpf(0.90, 0.70, storm_blend), 0.34, 1.0),
		1.0
	)
	var clear_ao_color: Color = clear_ambient_color.darkened(0.22)

	var sky_cool: Color = sky_horizon.lerp(sky_top, 0.30).lerp(amb_color, 0.25)
	var overcast_lifted: Color = sky_cool.lerp(Color(0.74, 0.79, 0.86, 1.0), 0.48 * day_t)
	var overcast_ambient_color := Color(
		clampf(overcast_lifted.r, lerpf(0.02, 0.42, day_t), 0.92),
		clampf(overcast_lifted.g, lerpf(0.02, 0.46, day_t), 0.94),
		clampf(overcast_lifted.b, lerpf(0.03, 0.52, day_t), 0.98),
		1.0
	)
	var overcast_ambient_tint := Color(
		lerpf(0.28, 0.92, day_t),
		lerpf(0.34, 0.95, day_t),
		lerpf(0.46, 1.00, day_t),
		1.0
	)
	var overcast_ao_target: Color = Color(0.02, 0.03, 0.06, 1.0).lerp(Color(0.54, 0.59, 0.68, 1.0), day_t)
	var overcast_ao_color: Color = overcast_ambient_color.lerp(overcast_ao_target, 0.35)

	var mapped_ambient_color: Color = clear_ambient_color.lerp(overcast_ambient_color, overcast_blend)
	var mapped_ambient_tint: Color = clear_ambient_tint.lerp(overcast_ambient_tint, overcast_blend)
	var mapped_ao_color: Color = clear_ao_color.lerp(overcast_ao_color, overcast_blend)
	var effective_sun_tint: Color = cloud_tint.lerp(Color(1.0, 1.0, 1.0, 1.0), overcast_blend * day_t)

	# Warm golden-hour underbelly tinting on dawn/dusk cumulus undersides
	if golden_blend > 0.001:
		var warm_belly: Color = sky_horizon.lerp(sun_color, 0.48)
		mapped_ambient_tint = mapped_ambient_tint.lerp(Color(
			clampf(warm_belly.r * 1.04, 0.35, 1.0),
			clampf(warm_belly.g * 0.92, 0.28, 0.95),
			clampf(warm_belly.b * 0.78, 0.20, 0.88),
			1.0
		), golden_blend * 0.46)
		mapped_ao_color = mapped_ao_color.lerp(Color(
			clampf(warm_belly.r * 0.64, 0.08, 0.82),
			clampf(warm_belly.g * 0.50, 0.07, 0.68),
			clampf(warm_belly.b * 0.48, 0.08, 0.66),
			1.0
		), golden_blend * 0.36)

	# Crisp alpine snow radiance & volcanic ashfall ember under-glow
	if snow_blend > 0.001:
		var snow_col: Color = Color(0.78, 0.85, 0.94, 1.0).lerp(Color(0.08, 0.12, 0.22, 1.0), 1.0 - day_t)
		mapped_ambient_color = mapped_ambient_color.lerp(snow_col, snow_blend * 0.42)
		mapped_ao_color = mapped_ao_color.lerp(snow_col.darkened(0.18), snow_blend * 0.35)
	if ash_blend > 0.001:
		mapped_ambient_color = mapped_ambient_color.lerp(Color(0.32, 0.24, 0.21, 1.0), ash_blend * 0.48)
		mapped_ao_color = mapped_ao_color.lerp(Color(0.24, 0.12, 0.08, 1.0), ash_blend * 0.42)

	var optics_jumped: bool = false
	if _has_prev_sync_optics:
		optics_jumped = (
			weather_id != _prev_weather_id
			or absf(cloud_cover - _prev_cloud_cover) > 0.18
			or absf(rain_darkening - _prev_rain_darkening) > 0.18
			or _prev_sun_dir.dot(sun_dir) < 0.985
			or absf(sun_energy - _prev_sun_energy) > 0.45
		)
	_has_prev_sync_optics = true
	_prev_weather_id = weather_id
	_prev_cloud_cover = cloud_cover
	_prev_rain_darkening = rain_darkening
	_prev_sun_dir = sun_dir
	_prev_sun_energy = sun_energy
	if optics_jumped or bool(intent.get("temporal_reprojection_reset", false)):
		reset_temporal_accumulation()

	var dt: float = clampf(dt_s, 0.0, 0.5)
	if dt > 0.0 and not is_indoors:
		var wind_scale: float = clampf(wind_speed / 4.0, 0.25, 3.5)
		_dither_time = wrapf(_dither_time + dt * 15.111, 0.0, 15.111 * 64.0)
		_wind_pos_xl = _wrap_domain(_wind_pos_xl + wind_dir * (120.0 * wind_scale * dt), 160000.0)
		_wind_pos_l = _wrap_domain(_wind_pos_l + wind_dir * (84.0 * wind_scale * dt), 60000.0)
		_wind_pos_m = _wrap_domain(_wind_pos_m + wind_dir * (34.0 * wind_scale * dt), 10000.0)
		_wind_pos_s = _wrap_domain(_wind_pos_s + (wind_dir * 10.0 + Vector3.UP * 8.0) * (wind_scale * dt), 4250.0)

	var should_run: bool = (
		not _headless_disabled
		and not is_headless_runtime()
		and is_tier_eligible(_quality_tier)
		and not is_indoors
		and mapped_coverage > 0.01
		and _effect != null
		and not _effect.is_cleaned_up()
	)

	if _effect != null and not _effect.is_cleaned_up():
		_enforce_zero_double_fog(_effect)
		_effect.enabled = should_run
		_active = should_run
		if should_run:
			_effect.clouds_coverage = mapped_coverage
			_effect.clouds_density = mapped_density
			_effect.clouds_sharpness = mapped_sharpness
			_effect.clouds_detail_power = mapped_detail_power
			_effect.curl_noise_strength = mapped_curl_strength
			_effect.wind_swept_range = 0.58
			_effect.wind_swept_strength = mapped_wind_swept
			_effect.clouds_anisotropy = mapped_anisotropy
			_effect.clouds_powder = mapped_powder
			_effect.lighting_density = mapped_lighting_density
			_effect.lighting_sharpness = mapped_lighting_sharpness
			_effect.cloud_floor = mapped_cloud_floor
			_effect.cloud_ceiling = mapped_cloud_ceiling
			_effect.cloud_ambient_color = mapped_ambient_color
			_effect.cloud_ambient_tint = mapped_ambient_tint
			_effect.ambient_occlusion_color = mapped_ao_color
			_effect.wind_direction = wind_dir
			_effect.current_time = _dither_time
			_effect.extra_large_scale_clouds_position = _wind_pos_xl
			_effect.large_scale_clouds_position = _wind_pos_l
			_effect.medium_scale_clouds_position = _wind_pos_m
			_effect.detail_clouds_position = _wind_pos_s

			var shadow_steps: float = float(TIER_PRESETS.get(_quality_tier, TIER_PRESETS["High"])["max_lighting_steps"])
			var dir_lights: Array[Vector4] = [
				Vector4(sun_dir.x, sun_dir.y, sun_dir.z, shadow_steps),
				Vector4(sun_color.r * effective_sun_tint.r, sun_color.g * effective_sun_tint.g, sun_color.b * effective_sun_tint.b, sun_energy),
			]
			RenderingServer.call_on_render_thread(
				_apply_lights_on_render_thread_static.bind(_effect, dir_lights)
			)
	else:
		_active = false

	_last_sync_state = {
		"active": is_active(),
		"headless_disabled": _headless_disabled,
		"quality_tier": _quality_tier,
		"is_indoors": is_indoors,
		"cloud_cover": cloud_cover,
		"clouds_coverage": mapped_coverage,
		"clouds_density": mapped_density,
		"clouds_sharpness": mapped_sharpness,
		"clouds_detail_power": mapped_detail_power,
		"curl_noise_strength": mapped_curl_strength,
		"wind_swept_strength": mapped_wind_swept,
		"clouds_anisotropy": mapped_anisotropy,
		"clouds_powder": mapped_powder,
		"cloud_floor": mapped_cloud_floor,
		"cloud_ceiling": mapped_cloud_ceiling,
		"overcast_blend": overcast_blend,
		"storm_blend": storm_blend,
		"golden_hour_blend": golden_blend,
		"cloud_ambient_color": mapped_ambient_color,
		"cloud_ambient_tint": mapped_ambient_tint,
		"ambient_occlusion_color": mapped_ao_color,
		"sun_dir": sun_dir,
		"sun_color": sun_color,
		"sun_energy": sun_energy,
		"atmospheric_density": 0.0,
		"fog_effect_ground": 0.0,
		"use_environment_fog": 0.0,
		"tracked_rids": get_tracked_rid_count(),
	}
	return _last_sync_state.duplicate(true)


## Idempotent cleanup detaching ONLY our SunshineCloudsGD effect while preserving FluidCompositorEffect.
func cleanup() -> Dictionary:
	var already_cleaned: bool = _cleaned_up
	detach_from_environment()
	var freed_rids: int = 0
	if _effect != null:
		var eff_report: Dictionary = _effect.cleanup()
		freed_rids = int(eff_report.get("freed_rids", 0))
		_effect = null
	_attached_env_ref = null
	_active = false
	_cleaned_up = true
	_last_reason = "cleaned_up"
	_last_sync_state.clear()
	return {
		"cleaned_up": true,
		"already_cleaned_up": already_cleaned,
		"freed_rids": freed_rids,
		"tracked_rids": 0,
	}


func _resolve_attached_env() -> WorldEnvironment:
	if _attached_env_ref == null:
		return null
	var obj: Variant = _attached_env_ref.get_ref()
	if obj is WorldEnvironment and is_instance_valid(obj):
		return obj as WorldEnvironment
	return null


func _apply_tier_budget_to_effect(tier: String) -> void:
	if _effect == null:
		return
	var cfg: Dictionary = TIER_PRESETS.get(tier, TIER_PRESETS["High"]) as Dictionary
	_effect.resolution_scale = int(cfg["resolution_scale"])
	_effect.max_step_count = float(cfg["max_step_count"])
	_effect.max_lighting_steps = float(cfg["max_lighting_steps"])
	_effect.accumulation_decay = float(cfg["accumulation_decay"])
	_effect.blur_power = float(cfg["blur_power"])
	_effect.blur_quality = float(cfg["blur_quality"])
	_effect.min_step_distance = float(cfg["min_step_distance"])
	_effect.max_step_distance = float(cfg["max_step_distance"])
	_effect.skip_small_viewports = true
	_effect.min_viewport_width = 512
	_effect.min_viewport_height = 256


func _enforce_zero_double_fog(effect: SunshineCloudsGD) -> void:
	if effect == null:
		return
	effect.atmospheric_density = 0.0
	effect.fog_effect_ground = 0.0
	effect.use_environment_fog = 0.0


func _wrap_domain(pos: Vector3, half_domain: float) -> Vector3:
	if half_domain <= 0.0:
		return pos
	var span: float = half_domain * 2.0
	return Vector3(
		wrapf(pos.x, -half_domain, half_domain),
		wrapf(pos.y, -half_domain, half_domain),
		wrapf(pos.z, -half_domain, half_domain)
	)
