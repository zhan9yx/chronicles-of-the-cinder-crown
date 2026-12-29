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
		"max_step_count": 96.0,
		"max_lighting_steps": 12.0,
		"accumulation_decay": 0.78,
		"blur_power": 2.0,
		"blur_quality": 1.0,
		"min_step_distance": 320.0,
		"max_step_distance": 520.0,
	},
	"Ultra": {
		"resolution_scale": 2, # Quarter-res temporal upscaled for RTX 4060 128-bit memory bandwidth
		"max_step_count": 140.0,
		"max_lighting_steps": 16.0,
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

	# Map SeedLightingFrame cloud_cover [0..1] into lively SunshineClouds2 volumetric coverage
	var mapped_coverage: float = clampf(lerpf(0.30, 0.94, cloud_cover), 0.0, 0.96)
	if cloud_cover <= 0.01:
		mapped_coverage = 0.0
	var mapped_density: float = clampf(lerpf(0.11, 0.22, clampf(cloud_cover * 0.72 + rain_darkening * 0.45, 0.0, 1.0)), 0.08, 0.26)
	var ambient_mix: Color = sky_horizon.lerp(sky_top, 0.42).lerp(amb_color, 0.30) * cloud_tint
	var storm_dim: float = lerpf(1.0, 0.42, rain_darkening)
	var mapped_ambient_color: Color = Color(
		clampf(ambient_mix.r * storm_dim, 0.02, 1.0),
		clampf(ambient_mix.g * storm_dim, 0.02, 1.0),
		clampf(ambient_mix.b * storm_dim, 0.03, 1.0),
		1.0
	)
	var mapped_ambient_tint: Color = Color(
		clampf(lerpf(0.42, 0.22, rain_darkening), 0.05, 1.0),
		clampf(lerpf(0.48, 0.26, rain_darkening), 0.05, 1.0),
		clampf(lerpf(0.56, 0.34, rain_darkening), 0.05, 1.0),
		1.0
	)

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
			_effect.cloud_floor = 1200.0
			_effect.cloud_ceiling = 9500.0
			_effect.cloud_ambient_color = mapped_ambient_color
			_effect.cloud_ambient_tint = mapped_ambient_tint
			_effect.ambient_occlusion_color = mapped_ambient_color.darkened(0.45)
			_effect.wind_direction = wind_dir
			_effect.current_time = _dither_time
			_effect.extra_large_scale_clouds_position = _wind_pos_xl
			_effect.large_scale_clouds_position = _wind_pos_l
			_effect.medium_scale_clouds_position = _wind_pos_m
			_effect.detail_clouds_position = _wind_pos_s

			var shadow_steps: float = float(TIER_PRESETS.get(_quality_tier, TIER_PRESETS["High"])["max_lighting_steps"])
			var dir_lights: Array[Vector4] = [
				Vector4(sun_dir.x, sun_dir.y, sun_dir.z, shadow_steps),
				Vector4(sun_color.r * cloud_tint.r, sun_color.g * cloud_tint.g, sun_color.b * cloud_tint.b, sun_energy),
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
		"cloud_ambient_color": mapped_ambient_color,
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
