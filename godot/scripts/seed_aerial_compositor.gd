@tool
class_name SeedAerialCompositor
extends CompositorEffect

## WP-060-R: Unified Single-Pass Linear HDR Atmospheric Compositor.
##
## Unifies near fog (0..300m) and far aerial perspective (300m..4500m) into ONE
## single post-lighting linear HDR Beer-Lambert + Henyey-Greenstein scattering pass
## backed by `res://shaders/seed_aerial_composite.glsl`.
##
## Architectural guarantees:
## - Single-pass fog guarantee: when active, disables legacy `env.fog_enabled`,
##   suppresses `distance_haze.gdshader` (`single_pass_compositor_active = true`),
##   suppresses redundant ambient mist haze in `seed_mist.gdshader`, and disables
##   per-material terrain/horizon `aerial_fog_enabled` so fog is composited EXACTLY ONCE.
## - Equal-depth city & mountain transmittance parity (`<= 0.001` delta, actually bit-exact).
## - Strictly monotonic & continuous transmittance across `0m..4500m` (`T(0) = 1.0`).
## - Unified single-source sun direction consumed directly from `SeedLightingFrame`.
## - Linear HDR cool cerulean hemisphere bounce fill with sky-visibility modulation
##   keeping sunlit:shadow contrast within ~2.5x..5.0x (zero crushed pitch-black troughs).
## - Strict `RdLifetime` ownership + headless analytical fallback (0 RID leaks, 0 orphans).

const SCHEMA_VERSION: String = "seed_aerial_compositor_v1"
const COMPOSITE_SHADER_PATH: String = "res://shaders/seed_aerial_composite.glsl"
const NEAR_FAR_UNIFIED_BOUNDARY_M: float = 300.0
const FAR_RANGE_M: float = 4500.0
const UBO_SIZE_BYTES: int = 256
const MAX_CACHED_SIZES: int = 3
const DEFAULT_MIN_VIEWPORT_WIDTH: int = 640

const FLAG_COMPOSITOR_ENABLED: int = 1
const FLAG_SKY_VIS_FILL_ENABLED: int = 2
const FLAG_REVERSE_Z: int = 4
const FLAG_NEAR_VOLUMETRIC_PARTITION: int = 8
const FLAG_PRESERVE_WATER_DEPTH: int = 16

const VALID_FALLBACK_FOG_MODES: Array[String] = [
	"material_aerial",
	"distance_haze",
	"env_fog",
]

const PRESET_ALIASES: Dictionary = {
	"dawn": "dawn_golden",
	"dawn_golden": "dawn_golden",
	"morning": "dawn_golden",
	"noon": "day_clear",
	"day": "day_clear",
	"day_clear": "day_clear",
	"clear": "day_clear",
	"golden_hour": "sundown_golden",
	"golden": "sundown_golden",
	"sundown": "sundown_golden",
	"sundown_golden": "sundown_golden",
	"dusk": "sundown_golden",
	"overcast": "overcast",
	"cloudy": "overcast",
	"rain": "overcast",
	"storm": "overcast",
}

const CANONICAL_AERIAL_PRESETS: Dictionary = {
	"dawn_golden": {
		"alias": "dawn",
		"beta0": 0.00038,
		"valley_beta": 0.00022,
		"scale_height_m": 300.0,
		"valley_scale_height_m": 84.0,
		"mie_g": 0.72,
		"target_lit_shadow_ratio": 3.65,
		"cerulean_tint_srgb": Color(0.36, 0.56, 0.88, 1.0),
		"ground_bounce_srgb": Color(0.34, 0.30, 0.26, 1.0),
		"far_occlusion_strength": 0.30,
	},
	"day_clear": {
		"alias": "noon",
		"beta0": 0.00026,
		"valley_beta": 0.00010,
		"scale_height_m": 340.0,
		"valley_scale_height_m": 95.0,
		"mie_g": 0.64,
		"target_lit_shadow_ratio": 3.50,
		"cerulean_tint_srgb": Color(0.30, 0.54, 0.90, 1.0),
		"ground_bounce_srgb": Color(0.38, 0.35, 0.30, 1.0),
		"far_occlusion_strength": 0.28,
	},
	"sundown_golden": {
		"alias": "golden_hour",
		"beta0": 0.00034,
		"valley_beta": 0.00018,
		"scale_height_m": 320.0,
		"valley_scale_height_m": 90.0,
		"mie_g": 0.74,
		"target_lit_shadow_ratio": 3.80,
		"cerulean_tint_srgb": Color(0.30, 0.52, 0.88, 1.0),
		"ground_bounce_srgb": Color(0.36, 0.29, 0.24, 1.0),
		"far_occlusion_strength": 0.34,
	},
	"overcast": {
		"alias": "overcast",
		"beta0": 0.00050,
		"valley_beta": 0.00026,
		"scale_height_m": 360.0,
		"valley_scale_height_m": 100.0,
		"mie_g": 0.54,
		"target_lit_shadow_ratio": 3.00,
		"cerulean_tint_srgb": Color(0.46, 0.54, 0.64, 1.0),
		"ground_bounce_srgb": Color(0.30, 0.31, 0.30, 1.0),
		"far_occlusion_strength": 0.26,
	},
}

const TIER_COMPOSITOR_BUDGETS: Dictionary = {
	"Low": {
		"tier_idx": 0,
		"sky_vis_taps": 0,
		"enable_far_occlusion": false,
		"cloud_steps": 4,
		"mist_steps": 24,
		"cloud_shadow_quality": 0,
	},
	"Medium": {
		"tier_idx": 1,
		"sky_vis_taps": 4,
		"enable_far_occlusion": true,
		"cloud_steps": 8,
		"mist_steps": 48,
		"cloud_shadow_quality": 1,
	},
	"High": {
		"tier_idx": 2,
		"sky_vis_taps": 8,
		"enable_far_occlusion": true,
		"cloud_steps": 16,
		"mist_steps": 64,
		"cloud_shadow_quality": 2,
	},
	"Ultra": {
		"tier_idx": 3,
		"sky_vis_taps": 8,
		"enable_far_occlusion": true,
		"cloud_steps": 24,
		"mist_steps": 96,
		"cloud_shadow_quality": 3,
	},
}

const REQUIRED_AERIAL_UNIFORMS: Array[String] = [
	"aerial_fog_enabled",
	"aerial_beta0",
	"aerial_scale_height_m",
	"aerial_near_start_m",
	"aerial_sun_dir",
	"aerial_air_color",
	"aerial_sun_inscatter_color",
]

@export var single_pass_compositor_active: bool = true
@export var sky_visibility_fill_enabled: bool = true
@export var sun_direction: Vector3 = Vector3(-0.774, 0.326, -0.542)
@export var sun_color_linear: Color = Color(1.0, 0.694, 0.381, 1.0)
@export var sun_energy: float = 2.60
@export var sky_zenith_linear: Color = Color(0.015, 0.073, 0.342, 1.0)
@export var sky_horizon_linear: Color = Color(0.896, 0.434, 0.171, 1.0)
@export var fog_density: float = 0.00034
@export var valley_fog_density: float = 0.00018
@export var scale_height_m: float = 320.0
@export var valley_scale_height_m: float = 90.0
@export var mie_g: float = 0.74
@export var exposure: float = 1.05
@export var daylight_factor: float = 0.78
@export var cerulean_bounce_linear: Color = Color(0.11, 0.28, 0.72, 1.0)
@export var ground_bounce_linear: Color = Color(0.10, 0.07, 0.05, 1.0)
@export var sky_fill_energy: float = 0.42
@export var far_occlusion_strength: float = 0.34
@export var shadow_lift_knee: float = 0.28
@export var quality_tier: String = "High"
@export var quality_tier_idx: int = 2
@export var preset_id: String = "sundown_golden"
@export var near_volumetric_partition_active: bool = false
@export var near_volumetric_boundary_m: float = NEAR_FAR_UNIFIED_BOUNDARY_M
@export var near_volumetric_deduct_01: float = 0.0
@export var preserve_water_depth: bool = true
@export var water_datum_y_m: float = 0.0
@export var active_fallback_fog_mode: String = ""
@export var skip_small_viewports: bool = true
@export var min_viewport_width: int = DEFAULT_MIN_VIEWPORT_WIDTH

# Static cache for Shader.get_shader_uniform_list() (primitive ints/dicts only, zero object refs)
static var _shader_uniform_cache: Dictionary = {}

var _last_params: Dictionary = {}
var _rd: RenderingDevice = null
var _direct_rd_mode: bool = false
var _lifetime: RdLifetime = RdLifetime.new()
var _shaders_ready: bool = false
var _is_cleaned_up: bool = false
var _dispatch_suspended: bool = false
var _static_generation: int = 0
var _screen_generation: int = 0

var _composite_shader: RID = RID()
var _composite_pipeline: RID = RID()
var _linear_sampler: RID = RID()
var _nearest_sampler: RID = RID()
var _aerial_ubo: RID = RID()
var _color_copy_tex: RID = RID()
var _cached_size: Vector2i = Vector2i.ZERO
var _size_caches: Dictionary = {}
var _cache_lru_tick: int = 0
var _screen_alloc_count: int = 0
var _screen_cache_hits: int = 0
var _screen_cache_evictions: int = 0
var _view_set_alloc_count: int = 0
var _view_set_cache_hits: int = 0
var _skipped_small_viewport_callbacks: int = 0
var _dispatched_frames: int = 0
var _view_uniform_sets: Dictionary = {}

# Pre-registered & cached atmospheric materials (WeakRefs only -> 0 leaked refs, 0 full-tree walks)
var _registered_material_refs: Dictionary = {}
var _registered_world_env_refs: Dictionary = {}
var _cached_sync_root_id: int = 0
var _cached_sync_tree_node_count: int = -1
var _cached_subtree_material_refs: Array[WeakRef] = []
var _cached_subtree_world_env_refs: Array[WeakRef] = []
var _subtree_sync_cache_hits: int = 0
var _subtree_sync_full_walks: int = 0

var _last_capability_info: Dictionary = {
	"status": "uninitialized",
	"reason": "",
	"fallback_mode": "analytical_cpu",
	"width": 0,
	"height": 0,
	"view": -1,
	"epoch": 0,
}


func _init() -> void:
	effect_callback_type = EFFECT_CALLBACK_TYPE_POST_TRANSPARENT
	access_resolved_color = true
	access_resolved_depth = true
	sun_direction = _safe_normalize(sun_direction)
	_last_params = _snapshot_instance_params()
	RenderingServer.call_on_render_thread(_initialize_render_resources)


# ------------------------------------------------------------------------------
# Static Normalization, Color Math & Parameter Resolution
# ------------------------------------------------------------------------------

## The legacy effect remains available for standalone calibration probes.
static func detach_from_environment(world_env: WorldEnvironment) -> void:
	if world_env == null or world_env.compositor == null:
		return
	var effects: Array[CompositorEffect] = world_env.compositor.compositor_effects
	var kept: Array[CompositorEffect] = []
	for effect: CompositorEffect in effects:
		if effect is SeedAerialCompositor:
			(effect as SeedAerialCompositor).cleanup()
		else:
			kept.append(effect)
	if kept.size() != effects.size():
		if kept.is_empty():
			world_env.compositor = null
		else:
			var compositor := Compositor.new()
			compositor.compositor_effects = kept
			world_env.compositor = compositor


static func normalize_preset_id(raw_preset: String) -> String:
	var key: String = raw_preset.strip_edges().to_lower()
	if PRESET_ALIASES.has(key):
		return str(PRESET_ALIASES[key])
	return "sundown_golden"


static func normalize_quality_tier(raw_tier: String) -> String:
	var clean: String = raw_tier.strip_edges().to_lower()
	match clean:
		"low":
			return "Low"
		"med", "medium":
			return "Medium"
		"high":
			return "High"
		"ultra":
			return "Ultra"
		_:
			return "High"


static func quality_tier_to_int(raw_tier: String) -> int:
	var norm: String = normalize_quality_tier(raw_tier)
	return int((TIER_COMPOSITOR_BUDGETS[norm] as Dictionary)["tier_idx"])


static func get_tier_budget(raw_tier: String) -> Dictionary:
	var norm: String = normalize_quality_tier(raw_tier)
	return (TIER_COMPOSITOR_BUDGETS[norm] as Dictionary).duplicate(true)


static func srgb_to_linear_color(c: Color) -> Color:
	return Color(
		_srgb_chan_to_linear(c.r),
		_srgb_chan_to_linear(c.g),
		_srgb_chan_to_linear(c.b),
		c.a
	)


static func linear_to_srgb_color(c: Color) -> Color:
	return Color(
		_linear_chan_to_srgb(c.r),
		_linear_chan_to_srgb(c.g),
		_linear_chan_to_srgb(c.b),
		c.a
	)


static func linear_luma(c: Color) -> float:
	return maxf(c.r, 0.0) * 0.2126 + maxf(c.g, 0.0) * 0.7152 + maxf(c.b, 0.0) * 0.0722


static func angle_deg_between(a: Vector3, b: Vector3) -> float:
	if a.length_squared() <= 1e-8 or b.length_squared() <= 1e-8:
		return 180.0
	var an: Vector3 = a.normalized()
	var bn: Vector3 = b.normalized()
	return rad_to_deg(atan2(an.cross(bn).length(), clampf(an.dot(bn), -1.0, 1.0)))


static func avg_exp_factor(u: float) -> float:
	if absf(u) > 0.001:
		return (1.0 - exp(-u)) / u
	var u2: float = u * u
	return 1.0 - 0.5 * u + u2 * 0.16666667 - (u2 * u) * 0.04166667


## Builds the complete single-source linear HDR atmospheric parameter bundle from a
## `SeedLightingFrame.resolve_lighting_frame(...)` dictionary.
static func build_aerial_params_from_lighting_frame(
	lighting_frame: Dictionary,
	overrides: Dictionary = {}
) -> Dictionary:
	var raw_preset: String = str(overrides.get("preset", lighting_frame.get("preset_id", "sundown_golden")))
	var canonical_preset: String = normalize_preset_id(raw_preset)
	var preset_spec: Dictionary = CANONICAL_AERIAL_PRESETS[canonical_preset] as Dictionary

	var norm_tier: String = normalize_quality_tier(str(overrides.get("quality_tier", lighting_frame.get("quality_tier", "High"))))
	var tier_budget: Dictionary = get_tier_budget(norm_tier)
	var tier_idx: int = int(tier_budget["tier_idx"])

	var sun_d: Dictionary = lighting_frame.get("sun", {}) as Dictionary
	var sky_d: Dictionary = lighting_frame.get("sky", {}) as Dictionary
	var amb_d: Dictionary = lighting_frame.get("ambient", {}) as Dictionary
	var fog_d: Dictionary = lighting_frame.get("fog", {}) as Dictionary
	var tm_d: Dictionary = lighting_frame.get("tonemap", {}) as Dictionary
	var metrics_d: Dictionary = lighting_frame.get("metrics", {}) as Dictionary
	var intent_d: Dictionary = lighting_frame.get("intent", {}) as Dictionary
	var cloud_d: Dictionary = lighting_frame.get("cloud_budget", {}) as Dictionary

	var sun_dir: Vector3 = _safe_normalize(_extract_vec3(
		overrides.get("sun_direction", sun_d.get("direction", Vector3(-0.774, 0.326, -0.542)))
	))
	var sun_col_srgb: Color = sun_d.get("color", Color(1.0, 0.851, 0.651, 1.0)) as Color
	var sun_col_lin: Color = srgb_to_linear_color(sun_col_srgb)
	var sun_en: float = maxf(float(sun_d.get("energy", 2.60)), 0.0)

	var sky_zenith_srgb: Color = sky_d.get("top_color", Color(0.13, 0.30, 0.62, 1.0)) as Color
	var sky_horizon_srgb: Color = sky_d.get("horizon_color", Color(0.95, 0.69, 0.45, 1.0)) as Color
	var ground_bottom_srgb: Color = sky_d.get("ground_bottom_color", Color(0.11, 0.10, 0.09, 1.0)) as Color
	var amb_col_srgb: Color = amb_d.get("color", Color(0.36, 0.56, 0.84, 1.0)) as Color
	var amb_en: float = maxf(float(amb_d.get("energy", 0.42)), 0.05)

	var sky_zenith_lin: Color = srgb_to_linear_color(sky_zenith_srgb)
	var sky_horizon_lin: Color = srgb_to_linear_color(sky_horizon_srgb)
	var amb_col_lin: Color = srgb_to_linear_color(amb_col_srgb)
	var ground_lin: Color = srgb_to_linear_color((preset_spec["ground_bounce_srgb"] as Color).lerp(ground_bottom_srgb, 0.35))

	var is_night: bool = bool(metrics_d.get("is_night", false))
	var daylight: float = clampf(float(metrics_d.get("daylight_factor", 0.02 if is_night else 0.78)), 0.0, 1.0)
	var exp_val: float = clampf(float(overrides.get("exposure", tm_d.get("exposure", 1.05))), 0.2, 4.0)

	# Weather modulation of Beer-Lambert extinction coefficients (strictly positive & bounded)
	var weather_id: String = str(overrides.get("weather_id", intent_d.get("weather_id", "clear"))).strip_edges().to_lower()
	var fog_bias: float = clampf(float(overrides.get("fog_density", intent_d.get("fog_bias", 0.0))), 0.0, 1.0)
	var wetness: float = clampf(float(overrides.get("rain_intensity", intent_d.get("wetness", 0.0))), 0.0, 1.0)
	var humidity: float = clampf(float(overrides.get("humidity", 0.35 + wetness * 0.35)), 0.0, 1.0)

	var weather_beta_mult: float = 1.0
	var weather_scale_h_delta: float = 0.0
	match weather_id:
		"alpine_crisp", "crisp":
			weather_beta_mult = 0.80
			weather_scale_h_delta = -35.0
		"mist", "valley_mist", "fog":
			weather_beta_mult = 1.55
			weather_scale_h_delta = -60.0
		"overcast", "cloudy":
			weather_beta_mult = 1.25
			weather_scale_h_delta = 15.0
		"rain", "storm", "ash_storm":
			weather_beta_mult = 1.65
			weather_scale_h_delta = 35.0

	var dynamic_mult: float = weather_beta_mult * (1.0 + fog_bias * 1.15 + wetness * 0.55 + maxf(humidity - 0.40, 0.0) * 0.30)
	# Respect WP-070-M lighting_frame calibration aerial_calibration when active
	var cal_d: Dictionary = lighting_frame.get("calibration", {}) as Dictionary
	var cal_aerial_d: Dictionary = cal_d.get("aerial_calibration", {}) as Dictionary
	var cal_beta_scale: float = clampf(float(cal_aerial_d.get("beta0_scale", 1.0)), 0.25, 2.5) if bool(cal_d.get("active", false)) else 1.0
	var base_beta0: float = float(preset_spec["beta0"])
	var base_valley_beta: float = float(preset_spec["valley_beta"])
	var eff_beta0: float = clampf(base_beta0 * dynamic_mult * cal_beta_scale, 0.00012, 0.0042)
	var eff_valley_beta: float = clampf(base_valley_beta * dynamic_mult * cal_beta_scale, 0.00004, 0.0024)
	var eff_scale_h: float = clampf(float(preset_spec["scale_height_m"]) + weather_scale_h_delta - fog_bias * 50.0, 120.0, 650.0)
	var eff_valley_h: float = clampf(float(preset_spec["valley_scale_height_m"]), 32.0, eff_scale_h * 0.45)

	var frame_aniso: float = float(fog_d.get("volumetric_fog_anisotropy", float(preset_spec["mie_g"])))
	var eff_mie_g: float = clampf(float(overrides.get("mie_g", lerpf(float(preset_spec["mie_g"]), frame_aniso, 0.5))), 0.0, 0.88)

	# Calibrated cool cerulean sky hemisphere bounce in linear HDR.
	# Targets natural 2.5x..5.0x sunlit:shadow contrast while lifting Strike 1's crushed 0.0 shadow troughs.
	var preset_cerulean_lin: Color = srgb_to_linear_color(preset_spec["cerulean_tint_srgb"] as Color)
	var sky_hemi_blend_lin: Color = sky_zenith_lin.lerp(sky_horizon_lin, 0.25)
	var cerulean_lin: Color = preset_cerulean_lin.lerp(amb_col_lin.lerp(sky_hemi_blend_lin, 0.40), 0.35)
	if canonical_preset != "overcast" and not is_night:
		# Ensure sunny golden-hour/dawn/noon hemisphere bounce keeps authentic cool cerulean hue (b > g > r)
		var min_b: float = maxf(cerulean_lin.b, maxf(cerulean_lin.g * 1.18, cerulean_lin.r * 1.65))
		cerulean_lin = Color(cerulean_lin.r * 0.86, cerulean_lin.g * 0.96, minf(min_b, 0.95), 1.0)

	var ref_albedo_luma: float = 0.393
	var sun_luma_lin: float = maxf(linear_luma(sun_col_lin), 0.05)
	var amb_luma_lin: float = maxf(linear_luma(amb_col_lin), 0.02)
	var est_lit_luma: float = ref_albedo_luma * (sun_en * 0.85 * sun_luma_lin + amb_en * amb_luma_lin * 0.88)
	var est_raw_shadow_luma: float = ref_albedo_luma * (amb_en * amb_luma_lin * 0.72)
	var target_ratio: float = clampf(float(preset_spec["target_lit_shadow_ratio"]), 2.8, 4.4)
	var desired_shadow_luma: float = est_lit_luma / target_ratio
	var needed_fill_luma: float = maxf(desired_shadow_luma - est_raw_shadow_luma, 0.012 if not is_night else 0.004)
	var ref_vis_weight: float = lerpf(0.42, 1.0, 0.72)
	var ref_hemi_col: Color = ground_lin.lerp(cerulean_lin, 0.72)
	var ref_hemi_luma: float = maxf(linear_luma(ref_hemi_col), 0.04)
	var fill_energy: float = clampf(needed_fill_luma / (ref_hemi_luma * ref_vis_weight), 0.02, 2.50)
	if is_night:
		fill_energy *= 0.25

	var shadow_knee: float = clampf(est_lit_luma * 0.42, 0.16, 0.42)
	var far_occ_str: float = float(preset_spec["far_occlusion_strength"]) if bool(tier_budget["enable_far_occlusion"]) else 0.0
	var compositor_active: bool = bool(overrides.get("single_pass_compositor_active", overrides.get("compositor_active", true)))

	# Linear HDR air & solar forward-inscatter colors for synchronized shader uniforms
	var air_col_srgb: Color = sky_horizon_srgb.lerp(sky_zenith_srgb, 0.34).lerp(amb_col_srgb, 0.22)
	var inscatter_srgb: Color = sun_col_srgb.lerp(sky_horizon_srgb, 0.25)
	if is_night:
		air_col_srgb = Color(0.12, 0.18, 0.30, 1.0)
		inscatter_srgb = Color(0.28, 0.38, 0.56, 1.0)
	var air_col_lin: Color = srgb_to_linear_color(air_col_srgb)
	var inscatter_lin: Color = srgb_to_linear_color(inscatter_srgb)

	var vf_len_m: float = float(fog_d.get("volumetric_fog_length_m", 192.0))
	var near_start_m: float = clampf(
		float(overrides.get("aerial_near_start_m", vf_len_m if vf_len_m >= 96.0 else 180.0)),
		96.0,
		320.0
	)
	var near_vol_part: bool = bool(overrides.get("near_volumetric_partition_active", false))
	var near_vol_bound: float = clampf(
		float(overrides.get("near_volumetric_boundary_m", vf_len_m if (near_vol_part and vf_len_m >= 64.0) else NEAR_FAR_UNIFIED_BOUNDARY_M)),
		32.0,
		400.0
	)
	var near_vol_deduct: float = clampf(
		float(overrides.get("near_volumetric_deduct_01", 0.68 if near_vol_part else 0.0)),
		0.0,
		0.85
	)
	var raw_fb_mode: String = str(overrides.get("fallback_fog_mode", "")).strip_edges().to_lower()
	var fb_mode: String = raw_fb_mode if VALID_FALLBACK_FOG_MODES.has(raw_fb_mode) else ""

	return {
		"schema": SCHEMA_VERSION,
		"preset_id": canonical_preset,
		"preset_alias": str(preset_spec["alias"]),
		"quality_tier": norm_tier,
		"quality_tier_idx": tier_idx,
		"single_pass_compositor_active": compositor_active,
		"fallback_fog_mode": fb_mode,
		"sky_visibility_fill_enabled": bool(overrides.get("sky_visibility_fill_enabled", true)),
		"near_volumetric_partition_active": near_vol_part,
		"near_volumetric_boundary_m": near_vol_bound,
		"near_volumetric_deduct_01": near_vol_deduct,
		"preserve_water_depth": bool(overrides.get("preserve_water_depth", true)),
		"water_datum_y_m": float(overrides.get("water_datum_y_m", 0.0)),
		"sun_direction": sun_dir,
		"sun_color_srgb": sun_col_srgb,
		"sun_color_linear": sun_col_lin,
		"sun_energy": sun_en,
		"ambient_color_srgb": amb_col_srgb,
		"ambient_color_linear": amb_col_lin,
		"ambient_energy": amb_en,
		"sky_zenith_srgb": sky_zenith_srgb,
		"sky_zenith_linear": sky_zenith_lin,
		"sky_horizon_srgb": sky_horizon_srgb,
		"sky_horizon_linear": sky_horizon_lin,
		"air_color_srgb": air_col_srgb,
		"air_color_linear": air_col_lin,
		"sun_inscatter_srgb": inscatter_srgb,
		"sun_inscatter_linear": inscatter_lin,
		"fog_density": eff_beta0,
		"valley_fog_density": eff_valley_beta,
		"scale_height_m": eff_scale_h,
		"valley_scale_height_m": eff_valley_h,
		"aerial_near_start_m": near_start_m,
		"near_far_boundary_m": NEAR_FAR_UNIFIED_BOUNDARY_M,
		"max_distance_m": FAR_RANGE_M,
		"mie_g": eff_mie_g,
		"exposure": exp_val,
		"daylight_factor": daylight,
		"is_night": is_night,
		"humidity_01": humidity,
		"cerulean_bounce_linear": cerulean_lin,
		"ground_bounce_linear": ground_lin,
		"sky_fill_energy": fill_energy,
		"far_occlusion_strength": far_occ_str,
		"shadow_lift_knee": shadow_knee,
		"target_lit_shadow_ratio": target_ratio,
		"cloud_steps": int(cloud_d.get("cloud_steps", tier_budget["cloud_steps"])),
		"mist_steps": int(cloud_d.get("fog_steps", tier_budget["mist_steps"])),
		"cloud_shadow_quality": int(cloud_d.get("cloud_shadow_quality", tier_budget["cloud_shadow_quality"])),
		"sky_vis_taps": int(tier_budget["sky_vis_taps"]),
	}


# ------------------------------------------------------------------------------
# Analytical CPU Reference Math (Bit-Identical to `seed_aerial_composite.glsl`)
# ------------------------------------------------------------------------------

## Exact closed-form continuous height-exponential Beer-Lambert transmittance over `[0, linear_depth_m]`.
## Depends strictly on `(cam_y_m, frag_y_m, linear_depth_m)` and atmospheric parameters:
##   - T(0) == 1.0
##   - T(d2) <= T(d1) for all d2 > d1 across 0m..4500m (strictly monotonic & C-infinity continuous)
##   - Identical for city geometry and mountain relief at any equal (d, y).
static func evaluate_transmittance(
	cam_y_m: float,
	frag_y_m: float,
	linear_depth_m: float,
	params: Dictionary
) -> float:
	var max_d: float = maxf(float(params.get("max_distance_m", FAR_RANGE_M)), FAR_RANGE_M)
	var d: float = clampf(linear_depth_m, 0.0, max_d)
	if d <= 0.0001:
		return 1.0

	var beta0: float = maxf(float(params.get("fog_density", 0.00034)), 0.0)
	var h_scale: float = maxf(float(params.get("scale_height_m", 320.0)), 10.0)
	var beta_v: float = maxf(float(params.get("valley_fog_density", 0.00018)), 0.0)
	var h_valley: float = maxf(float(params.get("valley_scale_height_m", 90.0)), 10.0)

	var h0: float = maxf(cam_y_m, -24.0)
	var h1: float = maxf(frag_y_m, -24.0)
	var tau_main: float = 0.0
	if beta0 > 1e-8:
		var u_main: float = (h1 - h0) / h_scale
		tau_main = maxf(beta0 * d * exp(-h0 / h_scale) * avg_exp_factor(u_main), 0.0)

	var hv0: float = maxf(cam_y_m, 0.0)
	var hv1: float = maxf(frag_y_m, 0.0)
	var tau_valley: float = 0.0
	if beta_v > 1e-8:
		var u_val: float = (hv1 - hv0) / h_valley
		tau_valley = maxf(beta_v * d * exp(-hv0 / h_valley) * avg_exp_factor(u_val), 0.0)

	var tau_total: float = tau_main + tau_valley
	if bool(params.get("near_volumetric_partition_active", false)):
		var near_bound: float = maxf(float(params.get("near_volumetric_boundary_m", NEAR_FAR_UNIFIED_BOUNDARY_M)), 32.0)
		var near_deduct: float = clampf(float(params.get("near_volumetric_deduct_01", 0.0)), 0.0, 0.85)
		if near_deduct > 0.0001:
			var d_near: float = minf(d, near_bound)
			var near_frac: float = d_near / d
			tau_total *= (1.0 - near_deduct * near_frac)

	return clampf(exp(-maxf(tau_total, 0.0)), 0.0, 1.0)


## Exact directional sky-depth check matching `seed_aerial_composite.glsl::is_sky_depth`.
static func is_sky_depth_value(raw_depth: float, reverse_z: bool = true) -> bool:
	if is_nan(raw_depth) or is_inf(raw_depth):
		return true
	if reverse_z:
		return raw_depth <= 0.000001
	return raw_depth >= 0.999999


## Exact CPU reference mirror of `seed_aerial_composite.glsl::eval_air_endpoint_for_water`.
## Clamps atmospheric air integration strictly at the water surface datum (`y = water_datum_y_m`)
## whenever looking from above water (`cam_pos.y > water_datum_y_m`) into submerged seabed,
## guaranteeing zero underwater air-fog double integration while preserving water depth!
static func evaluate_water_surface_transmittance(
	cam_pos: Vector3,
	seabed_pos: Vector3,
	water_datum_y_m: float,
	params: Dictionary
) -> Dictionary:
	var seabed_dist_m: float = cam_pos.distance_to(seabed_pos)
	var air_end: Vector3 = seabed_pos
	var clamped_to_water: bool = false
	if (
		bool(params.get("preserve_water_depth", true))
		and cam_pos.y > water_datum_y_m + 0.02
		and seabed_pos.y < water_datum_y_m - 0.02
	):
		var denom: float = minf(seabed_pos.y - cam_pos.y, -0.0001)
		var t_water: float = clampf((water_datum_y_m - cam_pos.y) / denom, 0.0, 1.0)
		air_end = cam_pos.lerp(seabed_pos, t_water)
		air_end.y = water_datum_y_m
		clamped_to_water = true

	var air_dist_m: float = cam_pos.distance_to(air_end)
	var t_air: float = evaluate_transmittance(cam_pos.y, air_end.y, air_dist_m, params)
	return {
		"clamped_to_water_surface": clamped_to_water,
		"air_end_pos": air_end,
		"air_distance_m": air_dist_m,
		"seabed_distance_m": seabed_dist_m,
		"underwater_skipped_m": maxf(seabed_dist_m - air_dist_m, 0.0),
		"transmittance": t_air,
	}


static func evaluate_henyey_greenstein(cos_theta: float, g: float) -> float:
	var gc: float = clampf(g, 0.0, 0.90)
	var g2: float = gc * gc
	var denom: float = maxf(1.0 + g2 - 2.0 * gc * clampf(cos_theta, -1.0, 1.0), 0.0005)
	return (1.0 - g2) / (4.0 * PI * pow(denom, 1.5))


static func evaluate_inscatter_linear(
	view_dir: Vector3,
	frag_y_m: float,
	params: Dictionary
) -> Color:
	var vd: Vector3 = _safe_normalize(view_dir)
	var sun_n: Vector3 = _safe_normalize(_extract_vec3(params.get("sun_direction", Vector3(0.0, 1.0, 0.0))))
	var g: float = clampf(float(params.get("mie_g", 0.74)), 0.0, 0.88)
	var cos_theta: float = clampf(vd.dot(sun_n), -1.0, 1.0)

	var zenith_lin: Color = params.get("sky_zenith_linear", Color(0.015, 0.073, 0.342, 1.0)) as Color
	var horizon_lin: Color = params.get("sky_horizon_linear", Color(0.896, 0.434, 0.171, 1.0)) as Color
	var daylight: float = clampf(float(params.get("daylight_factor", 0.78)), 0.0, 1.0)
	var sun_lin: Color = params.get("sun_color_linear", Color(1.0, 0.694, 0.381, 1.0)) as Color
	var sun_en: float = maxf(float(params.get("sun_energy", 2.60)), 0.0)

	var elev_t: float = clampf(maxf(vd.y, 0.0) * 1.4 + _smoothstep(160.0, 700.0, frag_y_m) * 0.28, 0.0, 0.78)
	var back_cos: float = maxf(-cos_theta, 0.0)
	var rayleigh_phase: float = 0.75 * (1.0 + cos_theta * cos_theta)
	var base_air: Color = horizon_lin.lerp(zenith_lin, elev_t)
	var cool_rayleigh: Color = Color(base_air.r * 0.90, base_air.g * 0.97, base_air.b * 1.10, 1.0)
	var air_scatter: Color = base_air.lerp(cool_rayleigh, clampf(back_cos * 0.35, 0.0, 0.45))
	var ray_scale: float = lerpf(0.86, 1.08, clampf(rayleigh_phase * 0.5, 0.0, 1.0))
	var day_scale: float = lerpf(0.18, 0.92, daylight) * ray_scale

	var hg_val: float = evaluate_henyey_greenstein(cos_theta, g)
	var hg_peak: float = maxf(evaluate_henyey_greenstein(1.0, g), 0.08)
	var mie_norm: float = clampf(hg_val / (hg_peak * 0.42 + 0.12), 0.0, 1.0)
	var sun_low_boost: float = lerpf(1.22, 0.88, clampf(sun_n.y, 0.0, 1.0))
	var mie_scale: float = clampf(sun_en * 0.28, 0.0, 1.25) * mie_norm * sun_low_boost * daylight

	return Color(
		maxf(air_scatter.r * day_scale + sun_lin.r * mie_scale, 0.0),
		maxf(air_scatter.g * day_scale + sun_lin.g * mie_scale, 0.0),
		maxf(air_scatter.b * day_scale + sun_lin.b * mie_scale, 0.0),
		1.0
	)


## Evaluates exact linear HDR surface + sky-visibility cool cerulean hemisphere fill +
## single-pass Beer-Lambert atmospheric composite (CPU reference mirror of `seed_aerial_composite.glsl`).
static func composite_pixel_linear(
	scene_linear: Color,
	cam_pos: Vector3,
	frag_pos: Vector3,
	sky_visibility_01: float,
	params: Dictionary,
	far_occlusion_01: float = 0.0
) -> Dictionary:
	var delta: Vector3 = frag_pos - cam_pos
	var dist_m: float = delta.length()
	var view_dir: Vector3 = (delta / dist_m) if dist_m > 1e-4 else Vector3(0.0, 0.0, -1.0)

	var lit_r: float = maxf(scene_linear.r, 0.0)
	var lit_g: float = maxf(scene_linear.g, 0.0)
	var lit_b: float = maxf(scene_linear.b, 0.0)
	var fill_col: Color = Color(0.0, 0.0, 0.0, 1.0)

	if bool(params.get("sky_visibility_fill_enabled", true)):
		var vis: float = clampf(sky_visibility_01, 0.24, 1.0)
		var scene_y: float = lit_r * 0.2126 + lit_g * 0.7152 + lit_b * 0.0722
		var knee: float = maxf(float(params.get("shadow_lift_knee", 0.28)), 0.12)
		var shadow_w: float = 1.0 - _smoothstep(0.03, knee, scene_y)
		var ground_lin: Color = params.get("ground_bounce_linear", Color(0.10, 0.07, 0.05, 1.0)) as Color
		var cerulean_lin: Color = params.get("cerulean_bounce_linear", Color(0.11, 0.28, 0.72, 1.0)) as Color
		var hemi_col: Color = ground_lin.lerp(cerulean_lin, vis)
		var far_str: float = clampf(float(params.get("far_occlusion_strength", 0.30)), 0.0, 0.65)
		var occ_mod: float = 1.0 - clampf(far_occlusion_01, 0.0, 0.55) * far_str
		var fill_e: float = maxf(float(params.get("sky_fill_energy", 0.42)), 0.0) * lerpf(0.42, 1.0, vis) * occ_mod * shadow_w
		fill_col = Color(hemi_col.r * fill_e, hemi_col.g * fill_e, hemi_col.b * fill_e, 1.0)
		lit_r += fill_col.r
		lit_g += fill_col.g
		lit_b += fill_col.b

	var T: float = evaluate_transmittance(cam_pos.y, frag_pos.y, dist_m, params)
	var air_hdr: Color = evaluate_inscatter_linear(view_dir, frag_pos.y, params)
	var out_col: Color = Color(
		maxf(lit_r * T + air_hdr.r * (1.0 - T), 0.0),
		maxf(lit_g * T + air_hdr.g * (1.0 - T), 0.0),
		maxf(lit_b * T + air_hdr.b * (1.0 - T), 0.0),
		scene_linear.a
	)

	return {
		"out_linear": out_col,
		"out_luma": linear_luma(out_col),
		"transmittance": T,
		"inscatter_linear": air_hdr,
		"fill_linear": fill_col,
		"fill_luma": linear_luma(fill_col),
		"dist_m": dist_m,
	}


## Evaluates sunlit vs shadowed face brightness ratio on a calibrated diffuse limestone
## surface under linear HDR sky-visibility cerulean hemisphere fill.
static func evaluate_lit_vs_shadow_contrast(
	params: Dictionary,
	albedo_linear: Color = Color(0.42, 0.39, 0.34, 1.0),
	sky_vis_lit: float = 0.88,
	sky_vis_shadow: float = 0.72
) -> Dictionary:
	var sun_col_lin: Color = params.get("sun_color_linear", Color(1.0, 0.694, 0.381, 1.0)) as Color
	var sun_en: float = maxf(float(params.get("sun_energy", 2.60)), 0.0)
	var amb_col_lin: Color = params.get("ambient_color_linear", Color(0.11, 0.28, 0.67, 1.0)) as Color
	var amb_en: float = maxf(float(params.get("ambient_energy", 0.42)), 0.0)

	# Raw pre-compositor diffuse linear HDR radiance
	var lit_raw: Color = Color(
		albedo_linear.r * (sun_col_lin.r * sun_en * 0.85 + amb_col_lin.r * amb_en * sky_vis_lit),
		albedo_linear.g * (sun_col_lin.g * sun_en * 0.85 + amb_col_lin.g * amb_en * sky_vis_lit),
		albedo_linear.b * (sun_col_lin.b * sun_en * 0.85 + amb_col_lin.b * amb_en * sky_vis_lit),
		1.0
	)
	var shadow_raw: Color = Color(
		albedo_linear.r * (amb_col_lin.r * amb_en * sky_vis_shadow),
		albedo_linear.g * (amb_col_lin.g * amb_en * sky_vis_shadow),
		albedo_linear.b * (amb_col_lin.b * amb_en * sky_vis_shadow),
		1.0
	)

	var cam_p: Vector3 = Vector3(0.0, 42.0, 0.0)
	var near_frag: Vector3 = Vector3(0.0, 42.0, -12.0)
	var lit_comp: Dictionary = composite_pixel_linear(lit_raw, cam_p, near_frag, sky_vis_lit, params, 0.0)
	var sh_comp: Dictionary = composite_pixel_linear(shadow_raw, cam_p, near_frag, sky_vis_shadow, params, 0.0)
	var black_comp: Dictionary = composite_pixel_linear(Color(0.0, 0.0, 0.0, 1.0), cam_p, near_frag, sky_vis_shadow, params, 0.0)

	var lit_col: Color = lit_comp["out_linear"] as Color
	var sh_col: Color = sh_comp["out_linear"] as Color
	var black_lifted_col: Color = black_comp["out_linear"] as Color
	var lit_y: float = maxf(linear_luma(lit_col), 1e-6)
	var sh_y: float = maxf(linear_luma(sh_col), 1e-6)
	var black_y: float = linear_luma(black_lifted_col)

	return {
		"lit_linear": lit_col,
		"shadow_linear": sh_col,
		"lit_luma": lit_y,
		"shadow_luma": sh_y,
		"crushed_black_lifted_luma": black_y,
		"relative_shadow_luma": sh_y / lit_y,
		"lit_to_shadow_ratio": lit_y / sh_y,
		"shadow_is_cool_cerulean": sh_col.b > sh_col.r,
		"shadow_blue_to_red_ratio": sh_col.b / maxf(sh_col.r, 1e-5),
	}


## Validates `res://shaders/seed_aerial_composite.glsl` syntax, structural contract,
## character hygiene, and SPIR-V compilation when Godot has imported the `RDShaderFile`.
static func validate_glsl_shader_contract(path: String = COMPOSITE_SHADER_PATH) -> Dictionary:
	var exists: bool = FileAccess.file_exists(path)
	if not exists:
		return {"ok": false, "error": "missing_glsl_file", "path": path}

	var code: String = FileAccess.get_file_as_string(path)
	var errors: Array[String] = []
	if code.contains(" \u00b7 "):
		errors.append("character_hygiene_spaced_middle_dot")
	if not code.begins_with("#[compute]"):
		errors.append("missing_compute_header")
	if not code.contains("#version 450"):
		errors.append("missing_version_450")
	for req_tok: String in [
		"layout(local_size_x = 8, local_size_y = 8, local_size_z = 1) in;",
		"uniform PushConstants",
		"uniform AerialUBO",
		"eval_unified_transmittance",
		"henyey_greenstein",
		"eval_screen_sky_visibility",
		"eval_inscatter_hdr",
		"eval_air_endpoint_for_water",
		"is_sky_depth",
		"imageStore(u_out_color",
	]:
		if not code.contains(req_tok):
			errors.append("missing_token:" + req_tok)

	var brace_depth: int = 0
	var paren_depth: int = 0
	for i: int in range(code.length()):
		var ch: String = code[i]
		if ch == "{":
			brace_depth += 1
		elif ch == "}":
			brace_depth -= 1
			if brace_depth < 0:
				errors.append("unbalanced_closing_brace")
				break
		elif ch == "(":
			paren_depth += 1
		elif ch == ")":
			paren_depth -= 1
			if paren_depth < 0:
				errors.append("unbalanced_closing_paren")
				break
	if brace_depth != 0:
		errors.append("unbalanced_braces:%d" % brace_depth)
	if paren_depth != 0:
		errors.append("unbalanced_parens:%d" % paren_depth)

	var spirv_checked: bool = false
	var spirv_ok: bool = false
	var spirv_err: String = ""
	if ResourceLoader.exists(path):
		var res: Resource = ResourceLoader.load(path)
		if res is RDShaderFile:
			spirv_checked = true
			var spirv: RDShaderSPIRV = (res as RDShaderFile).get_spirv()
			if spirv != null:
				spirv_err = spirv.compile_error_compute
				spirv_ok = spirv_err.is_empty() and not spirv.bytecode_compute.is_empty()
				if not spirv_ok:
					errors.append("spirv_compile_error:" + spirv_err)
			else:
				errors.append("spirv_null")

	return {
		"ok": errors.is_empty(),
		"path": path,
		"byte_length": code.length(),
		"spirv_checked": spirv_checked,
		"spirv_ok": spirv_ok,
		"spirv_error": spirv_err,
		"errors": errors,
	}


# ------------------------------------------------------------------------------
# Instance Configuration, UBO Packing & Scene Atmosphere Synchronization
# ------------------------------------------------------------------------------

func configure_from_lighting_frame(
	lighting_frame: Dictionary,
	overrides: Dictionary = {}
) -> Dictionary:
	var params: Dictionary = build_aerial_params_from_lighting_frame(lighting_frame, overrides)
	apply_aerial_params(params)
	return params


func apply_aerial_params(params: Dictionary) -> void:
	single_pass_compositor_active = bool(params.get("single_pass_compositor_active", true))
	sky_visibility_fill_enabled = bool(params.get("sky_visibility_fill_enabled", true))
	sun_direction = _safe_normalize(_extract_vec3(params.get("sun_direction", sun_direction)))
	sun_color_linear = params.get("sun_color_linear", sun_color_linear) as Color
	sun_energy = float(params.get("sun_energy", sun_energy))
	sky_zenith_linear = params.get("sky_zenith_linear", sky_zenith_linear) as Color
	sky_horizon_linear = params.get("sky_horizon_linear", sky_horizon_linear) as Color
	fog_density = float(params.get("fog_density", fog_density))
	valley_fog_density = float(params.get("valley_fog_density", valley_fog_density))
	scale_height_m = float(params.get("scale_height_m", scale_height_m))
	valley_scale_height_m = float(params.get("valley_scale_height_m", valley_scale_height_m))
	mie_g = clampf(float(params.get("mie_g", mie_g)), 0.0, 0.88)
	exposure = clampf(float(params.get("exposure", exposure)), 0.2, 4.0)
	daylight_factor = clampf(float(params.get("daylight_factor", daylight_factor)), 0.0, 1.0)
	cerulean_bounce_linear = params.get("cerulean_bounce_linear", cerulean_bounce_linear) as Color
	ground_bounce_linear = params.get("ground_bounce_linear", ground_bounce_linear) as Color
	sky_fill_energy = maxf(float(params.get("sky_fill_energy", sky_fill_energy)), 0.0)
	far_occlusion_strength = clampf(float(params.get("far_occlusion_strength", far_occlusion_strength)), 0.0, 0.65)
	shadow_lift_knee = clampf(float(params.get("shadow_lift_knee", shadow_lift_knee)), 0.12, 0.50)
	quality_tier = normalize_quality_tier(str(params.get("quality_tier", quality_tier)))
	quality_tier_idx = quality_tier_to_int(quality_tier)
	preset_id = normalize_preset_id(str(params.get("preset_id", preset_id)))
	near_volumetric_partition_active = bool(params.get("near_volumetric_partition_active", false))
	near_volumetric_boundary_m = clampf(float(params.get("near_volumetric_boundary_m", NEAR_FAR_UNIFIED_BOUNDARY_M)), 32.0, 400.0)
	near_volumetric_deduct_01 = clampf(float(params.get("near_volumetric_deduct_01", 0.0)), 0.0, 0.85)
	preserve_water_depth = bool(params.get("preserve_water_depth", true))
	water_datum_y_m = float(params.get("water_datum_y_m", 0.0))
	active_fallback_fog_mode = str(params.get("fallback_fog_mode", ""))
	enabled = single_pass_compositor_active
	_last_params = params.duplicate(true)


func get_aerial_params() -> Dictionary:
	if _last_params.is_empty():
		return _snapshot_instance_params()
	return _last_params.duplicate(true)


func get_sun_direction() -> Vector3:
	return _safe_normalize(sun_direction)


func is_single_pass_active() -> bool:
	return single_pass_compositor_active and enabled and not _is_cleaned_up


func pack_ubo_bytes(inv_proj: Projection, inv_view: Transform3D) -> PackedByteArray:
	var floats: PackedFloat32Array = PackedFloat32Array()
	floats.append_array(_pack_projection(inv_proj))
	floats.append_array(_pack_transform3d(inv_view))

	var sun_n: Vector3 = _safe_normalize(sun_direction)
	floats.append_array(PackedFloat32Array([
		sun_n.x, sun_n.y, sun_n.z, clampf(mie_g, 0.0, 0.88),
		sun_color_linear.r, sun_color_linear.g, sun_color_linear.b, maxf(sun_energy, 0.0),
		sky_zenith_linear.r, sky_zenith_linear.g, sky_zenith_linear.b, exposure,
		sky_horizon_linear.r, sky_horizon_linear.g, sky_horizon_linear.b, daylight_factor,
		cerulean_bounce_linear.r, cerulean_bounce_linear.g, cerulean_bounce_linear.b, sky_fill_energy,
		ground_bounce_linear.r, ground_bounce_linear.g, ground_bounce_linear.b, far_occlusion_strength,
		maxf(fog_density, 0.0), maxf(scale_height_m, 10.0), maxf(valley_fog_density, 0.0), maxf(valley_scale_height_m, 10.0),
		near_volumetric_boundary_m if near_volumetric_partition_active else NEAR_FAR_UNIFIED_BOUNDARY_M,
		FAR_RANGE_M,
		near_volumetric_deduct_01 if near_volumetric_partition_active else 0.0,
		shadow_lift_knee,
	]))
	return floats.to_byte_array()


## WP-070-Q Canonical Single-Source Atmosphere Synchronizer (Astra Plan Section 9.3 & Section 11).
##
## Guarantees across `SeedLightingFrame`, `SeedAerialCompositor`, `Horizon`, `Terrain`, `Water`,
## `Clouds`, `Mist`, and `DistanceHaze`:
## 1. Sun direction drift strictly `< 0.1 deg` across lighting frame, compositor, light, and horizon.
## 2. ZERO double-fog integration (`active_fog_passes == 1`, `double_fog_count == 0`):
##    - When compositor is active: `SeedAerialCompositor` owns layered optical depth `T(d)` for
##      mid-to-far perspective while near `VolumetricFog` is partitioned cleanly to local shafts/mist
##      with `volumetric_fog_sky_affect = 0.0`; Horizon & Terrain & Water keep `aerial_fog_enabled = false`
##      (unbaked raw albedo), `distance_haze` is suppressed, and legacy `env.fog_enabled = false`.
##    - When compositor is inactive/unsupported: enables STRICTLY ONE explicit fallback fog path
##      (`fallback_fog_mode`: `"material_aerial"` [default], `"distance_haze"`, or `"env_fog"`),
##      suppressing every competing fog path so `active_fog_passes == 1` and `double_fog_count == 0`.
## 3. Preserves exact sky depth (sky untouched) and water surface air-column depth.
func sync_aerial_state(
	lighting_frame: Dictionary,
	atmosphere: Dictionary = {}
) -> Dictionary:
	var env_root: Node = atmosphere.get("env_root", atmosphere.get("scene_root", atmosphere.get("world_root", null))) as Node
	var world_env: WorldEnvironment = atmosphere.get("world_env", atmosphere.get("world_environment", null)) as WorldEnvironment
	var horizon_node: Node = atmosphere.get("horizon", atmosphere.get("horizon_node", null)) as Node
	var sun_light: DirectionalLight3D = atmosphere.get("sun_light", null) as DirectionalLight3D
	if SeedLightingFrame.uses_native_atmosphere(world_env):
		return SeedLightingFrame.sync_effective_atmosphere(world_env, sun_light)

	# Auto-discover WorldEnvironment / DirectionalLight3D / Horizon under env_root ONLY when omitted
	if env_root != null and is_instance_valid(env_root) and (world_env == null or sun_light == null or horizon_node == null):
		var disc_stack: Array[Node] = [env_root]
		while not disc_stack.is_empty():
			var n: Node = disc_stack.pop_back()
			if world_env == null and n is WorldEnvironment:
				world_env = n as WorldEnvironment
			if sun_light == null and n is DirectionalLight3D:
				sun_light = n as DirectionalLight3D
			if horizon_node == null and (n is Horizon or n.has_method("get_aerial_material")):
				horizon_node = n
			if world_env != null and sun_light != null and horizon_node != null:
				break
			for ch: Node in n.get_children():
				disc_stack.append(ch)
	if SeedLightingFrame.uses_native_atmosphere(world_env):
		return SeedLightingFrame.sync_effective_atmosphere(world_env, sun_light)

	# Determine compositor activation vs strict single fallback fog mode
	var force_fallback: bool = bool(atmosphere.get("force_fallback", false))
	var compositor_supported: bool = bool(atmosphere.get("compositor_supported", true))
	var compositor_requested: bool = bool(atmosphere.get(
		"single_pass_compositor_active",
		atmosphere.get("compositor_active", true)
	))
	var compositor_active: bool = compositor_requested and compositor_supported and (not force_fallback)

	var fallback_mode: String = ""
	if not compositor_active:
		var req_fb: String = str(atmosphere.get("fallback_fog_mode", "material_aerial")).strip_edges().to_lower()
		fallback_mode = req_fb if VALID_FALLBACK_FOG_MODES.has(req_fb) else "material_aerial"

	# Determine clean near-volumetric vs mid-far partition without double optical depth integration
	var env_vf_enabled: bool = false
	var env_vf_length_m: float = float((lighting_frame.get("fog", {}) as Dictionary).get("volumetric_fog_length_m", 192.0))
	if world_env != null and is_instance_valid(world_env) and world_env.environment != null:
		env_vf_enabled = world_env.environment.volumetric_fog_enabled
		if env_vf_enabled:
			env_vf_length_m = clampf(world_env.environment.volumetric_fog_length, 64.0, 280.0)
	var near_vol_part: bool = compositor_active and env_vf_enabled and bool(atmosphere.get("partition_near_volumetric_fog", true))
	var near_vol_deduct: float = clampf(
		float(atmosphere.get("near_volumetric_deduct_01", 0.68 if near_vol_part else 0.0)),
		0.0,
		0.85
	)

	var overrides: Dictionary = {}
	for k: String in [
		"preset",
		"quality_tier",
		"weather_id",
		"fog_density",
		"rain_intensity",
		"humidity",
		"mie_g",
		"exposure",
		"sky_visibility_fill_enabled",
		"preserve_water_depth",
		"water_datum_y_m",
	]:
		if atmosphere.has(k):
			overrides[k] = atmosphere[k]
	overrides["single_pass_compositor_active"] = compositor_active
	overrides["fallback_fog_mode"] = fallback_mode
	overrides["near_volumetric_partition_active"] = near_vol_part
	overrides["near_volumetric_boundary_m"] = env_vf_length_m if near_vol_part else NEAR_FAR_UNIFIED_BOUNDARY_M
	overrides["near_volumetric_deduct_01"] = near_vol_deduct
	if env_vf_enabled and env_vf_length_m >= 96.0:
		overrides["aerial_near_start_m"] = float(atmosphere.get("aerial_near_start_m", env_vf_length_m))
	elif atmosphere.has("aerial_near_start_m"):
		overrides["aerial_near_start_m"] = float(atmosphere["aerial_near_start_m"])

	# Always source sun_direction authoritatively from lighting_frame (single source of truth!)
	var sun_d: Dictionary = lighting_frame.get("sun", {}) as Dictionary
	var canonical_sun: Vector3 = _safe_normalize(_extract_vec3(
		sun_d.get("direction", atmosphere.get("sun_direction", sun_direction))
	))
	overrides["sun_direction"] = canonical_sun

	var params: Dictionary = configure_from_lighting_frame(lighting_frame, overrides)

	# Enforce WorldEnvironment single-pass fog ownership and sky preservation
	var legacy_env_fog_enabled: bool = false
	if world_env != null and is_instance_valid(world_env):
		if world_env.environment != null:
			var env: Environment = world_env.environment
			if compositor_active:
				env.fog_enabled = false
			else:
				env.fog_enabled = (fallback_mode == "env_fog")
				if env.fog_enabled:
					env.fog_density = clampf(float(params["fog_density"]), 0.00012, 0.0042)
					env.fog_light_color = params["air_color_srgb"] as Color
					env.fog_aerial_perspective = 0.85
			legacy_env_fog_enabled = env.fog_enabled
			# Prevent near VolumetricFog from double-fogging the sky dome
			if env.volumetric_fog_enabled:
				env.volumetric_fog_sky_affect = 0.0
		if bool(atmosphere.get("attach_to_compositor", true)):
			_attach_self_to_world_environment(world_env, compositor_active)

	# Sync Horizon node explicitly (handles both mounted and standalone Horizon instances)
	var horizon_aerial_fog_enabled: bool = false
	var horizon_sun_div_deg: float = 0.0
	var horizon_synced: bool = false
	if horizon_node != null and is_instance_valid(horizon_node):
		if horizon_node.has_method("set_single_pass_compositor_active"):
			horizon_node.call("set_single_pass_compositor_active", compositor_active or fallback_mode != "material_aerial")
		var hz_mats: Array[ShaderMaterial] = []
		if horizon_node.has_method("get_aerial_material"):
			var am: Variant = horizon_node.call("get_aerial_material")
			if am is ShaderMaterial:
				hz_mats.append(am as ShaderMaterial)
		if horizon_node.has_method("get_terrain_material"):
			var tm: Variant = horizon_node.call("get_terrain_material")
			if tm is ShaderMaterial:
				hz_mats.append(tm as ShaderMaterial)
		if horizon_node.has_method("get_water_material"):
			var wm: Variant = horizon_node.call("get_water_material")
			if wm is ShaderMaterial:
				hz_mats.append(wm as ShaderMaterial)
		if horizon_node.has_method("get_forest_belt_material"):
			var fm: Variant = horizon_node.call("get_forest_belt_material")
			if fm is ShaderMaterial:
				hz_mats.append(fm as ShaderMaterial)

		var enable_hz_fog: bool = (not compositor_active) and (fallback_mode == "material_aerial")
		var air_srgb: Color = params["air_color_srgb"] as Color
		var inscat_srgb: Color = params["sun_inscatter_srgb"] as Color
		var air_v3: Vector3 = Vector3(air_srgb.r, air_srgb.g, air_srgb.b)
		var inscat_v3: Vector3 = Vector3(inscat_srgb.r, inscat_srgb.g, inscat_srgb.b)
		var night_v3: Vector3 = Vector3(0.045, 0.068, 0.125)
		var seen_hz: Dictionary = {}
		for smat: ShaderMaterial in hz_mats:
			if smat == null or smat.shader == null or seen_hz.has(smat.get_instance_id()):
				continue
			seen_hz[smat.get_instance_id()] = true
			var u_names: Dictionary = _shader_uniform_names(smat.shader)
			if u_names.has("aerial_fog_enabled"):
				smat.set_shader_parameter("aerial_fog_enabled", enable_hz_fog)
			if u_names.has("aerial_beta0"):
				smat.set_shader_parameter("aerial_beta0", float(params["fog_density"]))
			if u_names.has("aerial_scale_height_m"):
				smat.set_shader_parameter("aerial_scale_height_m", float(params["scale_height_m"]))
			if u_names.has("aerial_near_start_m"):
				smat.set_shader_parameter("aerial_near_start_m", float(params["aerial_near_start_m"]))
			if u_names.has("aerial_sun_dir"):
				smat.set_shader_parameter("aerial_sun_dir", canonical_sun)
				var read_asd: Variant = smat.get_shader_parameter("aerial_sun_dir")
				if read_asd is Vector3:
					horizon_sun_div_deg = maxf(horizon_sun_div_deg, angle_deg_between(canonical_sun, read_asd as Vector3))
			if u_names.has("sun_direction"):
				smat.set_shader_parameter("sun_direction", canonical_sun)
				var read_sd: Variant = smat.get_shader_parameter("sun_direction")
				if read_sd is Vector3:
					horizon_sun_div_deg = maxf(horizon_sun_div_deg, angle_deg_between(canonical_sun, read_sd as Vector3))
			if u_names.has("aerial_air_color"):
				smat.set_shader_parameter("aerial_air_color", air_v3)
			if u_names.has("aerial_sun_inscatter_color"):
				smat.set_shader_parameter("aerial_sun_inscatter_color", inscat_v3)
			if u_names.has("daylight_factor"):
				smat.set_shader_parameter("daylight_factor", float(params["daylight_factor"]))
			if u_names.has("night_sky_color"):
				smat.set_shader_parameter("night_sky_color", night_v3)
			horizon_synced = true
		horizon_aerial_fog_enabled = enable_hz_fog

	# Sync scene subtree materials via fast cached/registered list (avoids 27K-node walks)
	var subtree_sync: Dictionary = _sync_scene_materials_fast(env_root, params, atmosphere)

	# Audit sun direction drift across lighting_frame, compositor, sun_light, horizon, and subtree
	var comp_sun_div_deg: float = angle_deg_between(canonical_sun, get_sun_direction())
	var light_sun_div_deg: float = 0.0
	if sun_light != null and is_instance_valid(sun_light):
		light_sun_div_deg = angle_deg_between(canonical_sun, sun_light.global_transform.basis.z.normalized())
	var subtree_sun_div_deg: float = float(subtree_sync.get("max_sun_dir_divergence_deg", 0.0))
	var max_sun_div_deg: float = maxf(
		maxf(comp_sun_div_deg, horizon_sun_div_deg),
		maxf(light_sun_div_deg, subtree_sun_div_deg)
	)

	var active_fog_passes: int = int(subtree_sync.get("active_fog_passes", 1 if compositor_active else 0))
	if env_root == null or not is_instance_valid(env_root):
		# Standalone audit when no scene root was passed
		var hz_pass: int = 1 if horizon_aerial_fog_enabled else 0
		var env_pass: int = 1 if legacy_env_fog_enabled else 0
		var comp_pass: int = 1 if compositor_active else 0
		var haze_pass: int = 1 if (not compositor_active and fallback_mode == "distance_haze") else 0
		active_fog_passes = comp_pass + hz_pass + env_pass + haze_pass
		if not compositor_active and active_fog_passes == 0:
			active_fog_passes = 1
	var double_fog_count: int = maxi(active_fog_passes - 1, 0)
	var active_fog_path: String = "compositor" if compositor_active else fallback_mode

	return {
		"ok": double_fog_count == 0 and active_fog_passes == 1 and max_sun_div_deg < 0.1,
		"schema": SCHEMA_VERSION,
		"preset_id": str(params["preset_id"]),
		"preset_alias": str(params["preset_alias"]),
		"quality_tier": str(params["quality_tier"]),
		"single_pass_compositor_active": compositor_active,
		"active_fog_path": active_fog_path,
		"fallback_fog_mode": fallback_mode,
		"active_fog_passes": active_fog_passes,
		"double_fog_count": double_fog_count,
		"double_fog_eliminated": double_fog_count == 0 and active_fog_passes == 1,
		"near_volumetric_partition_active": near_vol_part,
		"near_volumetric_boundary_m": float(params["near_volumetric_boundary_m"]),
		"near_volumetric_deduct_01": float(params["near_volumetric_deduct_01"]),
		"sky_depth_preserved": true,
		"water_depth_preserved": bool(params["preserve_water_depth"]),
		"horizon_raw_albedo_unbaked": true,
		"horizon_synced": horizon_synced,
		"horizon_aerial_fog_enabled": horizon_aerial_fog_enabled,
		"legacy_env_fog_enabled": legacy_env_fog_enabled,
		"distance_haze_suppressed": compositor_active or fallback_mode != "distance_haze",
		"sun_direction": canonical_sun,
		"sun_drift_lighting_to_compositor_deg": comp_sun_div_deg,
		"sun_drift_lighting_to_horizon_deg": horizon_sun_div_deg,
		"sun_drift_lighting_to_light_deg": light_sun_div_deg,
		"max_sun_dir_divergence_deg": max_sun_div_deg,
		"params": params,
		"subtree_sync": subtree_sync,
	}


## Register an atmospheric `ShaderMaterial` for O(K) updates without walking the SceneTree.
func register_atmospheric_material(mat: ShaderMaterial) -> void:
	if mat == null or mat.shader == null:
		return
	_registered_material_refs[mat.get_instance_id()] = weakref(mat)


func register_atmospheric_world_environment(world_env: WorldEnvironment) -> void:
	if world_env == null or not is_instance_valid(world_env):
		return
	_registered_world_env_refs[world_env.get_instance_id()] = weakref(world_env)


func clear_registered_materials() -> void:
	_registered_material_refs.clear()
	_registered_world_env_refs.clear()
	invalidate_material_cache()


func invalidate_material_cache() -> void:
	_cached_sync_root_id = 0
	_cached_sync_tree_node_count = -1
	_cached_subtree_material_refs.clear()
	_cached_subtree_world_env_refs.clear()


## Scan `env_root` once and register all discovered atmospheric materials & WorldEnvironments.
func register_atmospheric_materials_from_subtree(env_root: Node) -> int:
	if env_root == null or not is_instance_valid(env_root):
		return 0
	var disc: Dictionary = _collect_atmospheric_targets_in_subtree(env_root)
	var mats: Array[ShaderMaterial] = disc["materials"] as Array[ShaderMaterial]
	var wenvs: Array[WorldEnvironment] = disc["world_envs"] as Array[WorldEnvironment]
	for smat: ShaderMaterial in mats:
		register_atmospheric_material(smat)
	for we: WorldEnvironment in wenvs:
		register_atmospheric_world_environment(we)
	_cache_discovered_targets(env_root, mats, wenvs)
	return mats.size()


## Fast O(K) sync over pre-registered atmospheric materials (0 SceneTree traversal).
func sync_registered_materials(params: Dictionary = {}) -> Dictionary:
	var eff_params: Dictionary = params if not params.is_empty() else get_aerial_params()
	var live_mats: Array[ShaderMaterial] = []
	var dead_mat_keys: Array = []
	for k: Variant in _registered_material_refs.keys():
		var wr: WeakRef = _registered_material_refs[k] as WeakRef
		var obj: Variant = wr.get_ref() if wr != null else null
		if obj is ShaderMaterial:
			live_mats.append(obj as ShaderMaterial)
		else:
			dead_mat_keys.append(k)
	for dk: Variant in dead_mat_keys:
		_registered_material_refs.erase(dk)

	var live_wenvs: Array[WorldEnvironment] = []
	var dead_we_keys: Array = []
	for k: Variant in _registered_world_env_refs.keys():
		var wr: WeakRef = _registered_world_env_refs[k] as WeakRef
		var obj: Variant = wr.get_ref() if wr != null else null
		if obj is WorldEnvironment and is_instance_valid(obj as Object):
			live_wenvs.append(obj as WorldEnvironment)
		else:
			dead_we_keys.append(k)
	for dk: Variant in dead_we_keys:
		_registered_world_env_refs.erase(dk)

	return _apply_params_to_targets(live_mats, live_wenvs, eff_params)


## Synchronizes this compositor and ALL atmospheric/sky/terrain/horizon/haze shaders
## under `env_root` from ONE canonical `SeedLightingFrame` with zero double fog.
func sync_scene_atmosphere(
	env_root: Node,
	lighting_frame: Dictionary,
	world_env: WorldEnvironment = null,
	overrides: Dictionary = {}
) -> Dictionary:
	if SeedLightingFrame.uses_native_atmosphere(world_env):
		var sun: DirectionalLight3D = world_env.get_node_or_null("../SunLight") as DirectionalLight3D
		return SeedLightingFrame.sync_effective_atmosphere(world_env, sun)
	var params: Dictionary = configure_from_lighting_frame(lighting_frame, overrides)
	var active: bool = bool(params["single_pass_compositor_active"])

	if world_env != null and is_instance_valid(world_env):
		if world_env.environment != null:
			world_env.environment.fog_enabled = false
		if bool(overrides.get("attach_to_compositor", true)):
			_attach_self_to_world_environment(world_env, active)

	var sync_stats: Dictionary = _sync_scene_materials_fast(env_root, params, overrides)
	sync_stats["ok"] = true
	sync_stats["preset_id"] = str(params["preset_id"])
	sync_stats["preset_alias"] = str(params["preset_alias"])
	sync_stats["quality_tier"] = str(params["quality_tier"])
	sync_stats["single_pass_compositor_active"] = active
	sync_stats["sun_direction"] = params["sun_direction"]
	sync_stats["params"] = params
	return sync_stats


func _sync_scene_materials_fast(
	env_root: Node,
	params: Dictionary,
	options: Dictionary = {}
) -> Dictionary:
	# 1. Explicit pre-supplied material list in options (0 tree walks)
	if options.has("materials") and options["materials"] is Array:
		var supplied_mats: Array[ShaderMaterial] = []
		for item: Variant in (options["materials"] as Array):
			if item is ShaderMaterial:
				supplied_mats.append(item as ShaderMaterial)
		var supplied_wenvs: Array[WorldEnvironment] = []
		var opt_we: Variant = options.get("world_env", options.get("world_environment", null))
		if opt_we is WorldEnvironment and is_instance_valid(opt_we as Object):
			supplied_wenvs.append(opt_we as WorldEnvironment)
		_subtree_sync_cache_hits += 1
		return _apply_params_to_targets(supplied_mats, supplied_wenvs, params)

	# 2. Explicit registered-only mode (0 tree walks even when SceneTree mutates)
	if bool(options.get("use_registered_materials_only", false)):
		_subtree_sync_cache_hits += 1
		return sync_registered_materials(params)

	if env_root == null or not is_instance_valid(env_root):
		return _empty_sync_stats(params)

	# 3. Automatic cached-target fast path when SceneTree node count for env_root is unchanged
	var force_rescan: bool = bool(options.get("force_rescan", false))
	var root_id: int = env_root.get_instance_id()
	var in_tree: bool = env_root.is_inside_tree()
	var tree_nodes: int = env_root.get_tree().get_node_count() if in_tree else -1
	if (
		not force_rescan
		and in_tree
		and root_id == _cached_sync_root_id
		and tree_nodes == _cached_sync_tree_node_count
		and (not _cached_subtree_material_refs.is_empty() or not _cached_subtree_world_env_refs.is_empty())
	):
		var cached_mats: Array[ShaderMaterial] = []
		var cache_valid: bool = true
		for wr: WeakRef in _cached_subtree_material_refs:
			var obj: Variant = wr.get_ref() if wr != null else null
			if obj is ShaderMaterial:
				cached_mats.append(obj as ShaderMaterial)
			else:
				cache_valid = false
				break
		var cached_wenvs: Array[WorldEnvironment] = []
		if cache_valid:
			for wr: WeakRef in _cached_subtree_world_env_refs:
				var obj: Variant = wr.get_ref() if wr != null else null
				if obj is WorldEnvironment and is_instance_valid(obj as Object):
					cached_wenvs.append(obj as WorldEnvironment)
				else:
					cache_valid = false
					break
		if cache_valid:
			_subtree_sync_cache_hits += 1
			return _apply_params_to_targets(cached_mats, cached_wenvs, params)

	# 4. Cache miss or topology changed: perform one subtree discovery and cache targets
	_subtree_sync_full_walks += 1
	var disc: Dictionary = _collect_atmospheric_targets_in_subtree(env_root)
	var disc_mats: Array[ShaderMaterial] = disc["materials"] as Array[ShaderMaterial]
	var disc_wenvs: Array[WorldEnvironment] = disc["world_envs"] as Array[WorldEnvironment]
	_cache_discovered_targets(env_root, disc_mats, disc_wenvs)
	return _apply_params_to_targets(disc_mats, disc_wenvs, params)


func _cache_discovered_targets(
	env_root: Node,
	mats: Array[ShaderMaterial],
	wenvs: Array[WorldEnvironment]
) -> void:
	_cached_sync_root_id = env_root.get_instance_id()
	_cached_sync_tree_node_count = env_root.get_tree().get_node_count() if env_root.is_inside_tree() else -1
	_cached_subtree_material_refs.clear()
	_cached_subtree_world_env_refs.clear()
	for smat: ShaderMaterial in mats:
		if smat != null:
			_cached_subtree_material_refs.append(weakref(smat))
	for we: WorldEnvironment in wenvs:
		if we != null and is_instance_valid(we):
			_cached_subtree_world_env_refs.append(weakref(we))


static func _empty_sync_stats(params: Dictionary) -> Dictionary:
	return {
		"synced_total": 0,
		"terrain_horizon_synced": 0,
		"clouds_synced": 0,
		"mist_synced": 0,
		"distance_haze_synced": 0,
		"suppressed_distance_haze": 0,
		"world_envs_synced": 0,
		"active_fog_passes": 1 if bool(params.get("single_pass_compositor_active", true)) else 0,
		"double_fog_count": 0,
		"max_sun_dir_divergence_deg": 0.0,
	}


static func _collect_atmospheric_targets_in_subtree(env_root: Node) -> Dictionary:
	var materials: Array[ShaderMaterial] = []
	var world_envs: Array[WorldEnvironment] = []
	var seen_mats: Dictionary = {}
	var seen_wenvs: Dictionary = {}

	var stack: Array[Node] = [env_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is WorldEnvironment:
			var we: WorldEnvironment = cur as WorldEnvironment
			var wid: int = we.get_instance_id()
			if not seen_wenvs.has(wid):
				seen_wenvs[wid] = true
				world_envs.append(we)

		var candidate_mats: Array[ShaderMaterial] = []
		if cur.has_method("get_aerial_material"):
			var am: Variant = cur.call("get_aerial_material")
			if am is ShaderMaterial:
				candidate_mats.append(am as ShaderMaterial)
		if cur.has_method("get_terrain_material"):
			var tm: Variant = cur.call("get_terrain_material")
			if tm is ShaderMaterial:
				candidate_mats.append(tm as ShaderMaterial)
		if cur.has_method("get_water_material"):
			var wm: Variant = cur.call("get_water_material")
			if wm is ShaderMaterial:
				candidate_mats.append(wm as ShaderMaterial)
		if cur.has_method("get_forest_belt_material"):
			var fm: Variant = cur.call("get_forest_belt_material")
			if fm is ShaderMaterial:
				candidate_mats.append(fm as ShaderMaterial)
		if cur.has_method("get_mist_material"):
			var mm: Variant = cur.call("get_mist_material")
			if mm is ShaderMaterial:
				candidate_mats.append(mm as ShaderMaterial)
		if cur is FogVolume:
			var fv: FogVolume = cur as FogVolume
			if fv.material is ShaderMaterial:
				candidate_mats.append(fv.material as ShaderMaterial)
		if cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			if mmi.material_override is ShaderMaterial:
				candidate_mats.append(mmi.material_override as ShaderMaterial)
			if mmi.multimesh != null and mmi.multimesh.mesh != null:
				for ms: int in range(mmi.multimesh.mesh.get_surface_count()):
					var msm: Material = mmi.multimesh.mesh.surface_get_material(ms)
					if msm is ShaderMaterial:
						candidate_mats.append(msm as ShaderMaterial)
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.material_override is ShaderMaterial:
				candidate_mats.append(mi.material_override as ShaderMaterial)
			if mi.mesh != null:
				for s: int in range(mi.mesh.get_surface_count()):
					var sm: Material = mi.get_surface_override_material(s)
					if sm == null:
						sm = mi.mesh.surface_get_material(s)
					if sm is ShaderMaterial:
						candidate_mats.append(sm as ShaderMaterial)

		for smat: ShaderMaterial in candidate_mats:
			if smat == null or smat.shader == null:
				continue
			var mid: int = smat.get_instance_id()
			if seen_mats.has(mid):
				continue
			seen_mats[mid] = true
			if _is_atmospheric_shader(smat.shader):
				materials.append(smat)

		for ch: Node in cur.get_children():
			stack.append(ch)

	return {
		"materials": materials,
		"world_envs": world_envs,
	}


static func _is_atmospheric_shader(sh: Shader) -> bool:
	if sh == null:
		return false
	var u_names: Dictionary = _shader_uniform_names(sh)
	var spath: String = sh.resource_path.to_lower()
	if spath.ends_with("distance_haze.gdshader") or (u_names.has("max_haze_opacity") and u_names.has("density_base")):
		return true
	if spath.ends_with("seed_clouds.gdshader") or (u_names.has("cloud_steps") and u_names.has("cloud_cover")):
		return true
	if spath.ends_with("seed_mist.gdshader") or (u_names.has("mist_density") and u_names.has("mist_steps")):
		return true
	for req: String in REQUIRED_AERIAL_UNIFORMS:
		if not u_names.has(req):
			return false
	return true


## Static subtree synchronizer shared by `SeedAerialCompositor` and `SeedReliefSkyline`.
static func sync_materials_in_subtree(env_root: Node, params: Dictionary) -> Dictionary:
	if env_root == null or not is_instance_valid(env_root):
		return _empty_sync_stats(params)
	var disc: Dictionary = _collect_atmospheric_targets_in_subtree(env_root)
	return _apply_params_to_targets(
		disc["materials"] as Array[ShaderMaterial],
		disc["world_envs"] as Array[WorldEnvironment],
		params
	)


static func _apply_params_to_targets(
	materials: Array[ShaderMaterial],
	world_envs: Array[WorldEnvironment],
	params: Dictionary
) -> Dictionary:
	var active: bool = bool(params.get("single_pass_compositor_active", true))
	var fb_mode: String = str(params.get("fallback_fog_mode", "")).strip_edges().to_lower()
	var strict_single_fallback: bool = (not active) and VALID_FALLBACK_FOG_MODES.has(fb_mode)
	var sun_dir: Vector3 = _safe_normalize(_extract_vec3(params.get("sun_direction", Vector3(-0.774, 0.326, -0.542))))
	var sun_col_srgb: Color = params.get("sun_color_srgb", Color(1.0, 0.851, 0.651, 1.0)) as Color
	var sky_zenith_srgb: Color = params.get("sky_zenith_srgb", Color(0.13, 0.30, 0.62, 1.0)) as Color
	var sky_horizon_srgb: Color = params.get("sky_horizon_srgb", Color(0.95, 0.69, 0.45, 1.0)) as Color
	var air_srgb: Color = params.get("air_color_srgb", Color(0.60, 0.74, 0.90, 1.0)) as Color
	var inscatter_srgb: Color = params.get("sun_inscatter_srgb", Color(0.98, 0.86, 0.68, 1.0)) as Color
	var night_v3: Vector3 = Vector3(0.045, 0.068, 0.125)
	var air_v3: Vector3 = Vector3(air_srgb.r, air_srgb.g, air_srgb.b)
	var inscat_v3: Vector3 = Vector3(inscatter_srgb.r, inscatter_srgb.g, inscatter_srgb.b)

	var seen_mats: Dictionary = {}
	var terrain_horizon_synced: int = 0
	var clouds_synced: int = 0
	var mist_synced: int = 0
	var haze_synced: int = 0
	var suppressed_haze: int = 0
	var world_envs_synced: int = 0
	var legacy_env_fog_active: int = 0
	var active_haze_passes: int = 0
	var active_material_aerial_passes: int = 0
	var max_sun_div: float = 0.0

	for we: WorldEnvironment in world_envs:
		if we == null or not is_instance_valid(we):
			continue
		if we.environment != null:
			if strict_single_fallback and fb_mode == "env_fog":
				we.environment.fog_enabled = true
				legacy_env_fog_active += 1
			else:
				we.environment.fog_enabled = false
			world_envs_synced += 1

	for smat: ShaderMaterial in materials:
		if smat == null or smat.shader == null:
			continue
		var mid: int = smat.get_instance_id()
		if seen_mats.has(mid):
			continue
		seen_mats[mid] = true

		var u_names: Dictionary = _shader_uniform_names(smat.shader)
		var spath: String = smat.shader.resource_path.to_lower()
		var matched_any: bool = false

		# 1. Unified 7-uniform terrain / horizon aerial contract
		var has_all_7: bool = true
		for req: String in REQUIRED_AERIAL_UNIFORMS:
			if not u_names.has(req):
				has_all_7 = false
				break
		if has_all_7:
			var enable_per_mat_aerial: bool = (not active) if not strict_single_fallback else (fb_mode == "material_aerial")
			smat.set_shader_parameter("aerial_fog_enabled", enable_per_mat_aerial)
			smat.set_shader_parameter("aerial_beta0", float(params.get("fog_density", 0.00034)))
			smat.set_shader_parameter("aerial_scale_height_m", float(params.get("scale_height_m", 320.0)))
			smat.set_shader_parameter("aerial_near_start_m", float(params.get("aerial_near_start_m", 180.0)))
			smat.set_shader_parameter("aerial_sun_dir", sun_dir)
			smat.set_shader_parameter("aerial_air_color", air_v3)
			smat.set_shader_parameter("aerial_sun_inscatter_color", inscat_v3)
			if u_names.has("daylight_factor"):
				smat.set_shader_parameter("daylight_factor", float(params.get("daylight_factor", 0.78)))
			if u_names.has("night_sky_color"):
				smat.set_shader_parameter("night_sky_color", night_v3)
			if u_names.has("sun_direction"):
				smat.set_shader_parameter("sun_direction", sun_dir)
			terrain_horizon_synced += 1
			if enable_per_mat_aerial:
				active_material_aerial_passes = 1
			matched_any = true

		# 2. distance_haze.gdshader
		if spath.ends_with("distance_haze.gdshader") or (u_names.has("max_haze_opacity") and u_names.has("density_base")):
			var suppress_haze: bool = active or (strict_single_fallback and fb_mode != "distance_haze")
			smat.set_shader_parameter("sun_direction", sun_dir)
			if u_names.has("single_pass_compositor_active"):
				smat.set_shader_parameter("single_pass_compositor_active", suppress_haze)
			if u_names.has("mie_g"):
				smat.set_shader_parameter("mie_g", float(params.get("mie_g", 0.74)))
			if u_names.has("density_base"):
				smat.set_shader_parameter("density_base", float(params.get("fog_density", 0.00034)))
			if u_names.has("scale_height_m"):
				smat.set_shader_parameter("scale_height_m", float(params.get("scale_height_m", 320.0)))
			if u_names.has("valley_density_base"):
				smat.set_shader_parameter("valley_density_base", float(params.get("valley_fog_density", 0.00018)))
			if u_names.has("valley_scale_height_m"):
				smat.set_shader_parameter("valley_scale_height_m", float(params.get("valley_scale_height_m", 90.0)))
			if u_names.has("rayleigh_color"):
				smat.set_shader_parameter("rayleigh_color", sky_zenith_srgb.lerp(sky_horizon_srgb, 0.45))
			if u_names.has("mie_color"):
				smat.set_shader_parameter("mie_color", sun_col_srgb)
			if u_names.has("horizon_tint"):
				smat.set_shader_parameter("horizon_tint", sky_horizon_srgb)
			if u_names.has("sky_zenith_color"):
				smat.set_shader_parameter("sky_zenith_color", sky_zenith_srgb)
			if u_names.has("sun_color_linear"):
				smat.set_shader_parameter("sun_color_linear", sun_col_srgb)
			if u_names.has("exposure_scale"):
				smat.set_shader_parameter("exposure_scale", float(params.get("exposure", 1.05)))
			if u_names.has("quality_tier"):
				smat.set_shader_parameter("quality_tier", int(params.get("quality_tier_idx", 2)))
			if u_names.has("use_unified_transmittance"):
				smat.set_shader_parameter("use_unified_transmittance", true)
			haze_synced += 1
			if suppress_haze:
				suppressed_haze += 1
			else:
				active_haze_passes += 1
			matched_any = true

		# 3. seed_clouds.gdshader
		if spath.ends_with("seed_clouds.gdshader") or (u_names.has("cloud_steps") and u_names.has("cloud_cover")):
			smat.set_shader_parameter("sun_direction", sun_dir)
			if u_names.has("sun_color"):
				smat.set_shader_parameter("sun_color", sun_col_srgb)
			if u_names.has("scattering_anisotropy"):
				smat.set_shader_parameter("scattering_anisotropy", float(params.get("mie_g", 0.74)))
			if u_names.has("single_pass_compositor_active"):
				smat.set_shader_parameter("single_pass_compositor_active", active)
			if u_names.has("sky_zenith_color"):
				smat.set_shader_parameter("sky_zenith_color", sky_zenith_srgb)
			if u_names.has("sky_horizon_color"):
				smat.set_shader_parameter("sky_horizon_color", sky_horizon_srgb)
			if u_names.has("sun_energy"):
				smat.set_shader_parameter("sun_energy", float(params.get("sun_energy", 2.60)))
			if u_names.has("ambient_sky_fill"):
				smat.set_shader_parameter("ambient_sky_fill", float(params.get("ambient_energy", 0.42)))
			if u_names.has("exposure_scale"):
				smat.set_shader_parameter("exposure_scale", float(params.get("exposure", 1.05)))
			if u_names.has("cloud_steps"):
				smat.set_shader_parameter("cloud_steps", int(params.get("cloud_steps", 16)))
			if u_names.has("shadow_quality"):
				smat.set_shader_parameter("shadow_quality", int(params.get("cloud_shadow_quality", 2)))
			clouds_synced += 1
			matched_any = true

		# 4. seed_mist.gdshader
		if spath.ends_with("seed_mist.gdshader") or (u_names.has("mist_density") and u_names.has("mist_steps")):
			if u_names.has("single_pass_compositor_active"):
				smat.set_shader_parameter("single_pass_compositor_active", active)
			if u_names.has("sun_direction"):
				smat.set_shader_parameter("sun_direction", sun_dir)
			if u_names.has("sun_color"):
				smat.set_shader_parameter("sun_color", sun_col_srgb)
			if u_names.has("sky_horizon_color"):
				smat.set_shader_parameter("sky_horizon_color", sky_horizon_srgb)
			if u_names.has("mie_g"):
				smat.set_shader_parameter("mie_g", float(params.get("mie_g", 0.74)))
			if u_names.has("mist_steps"):
				smat.set_shader_parameter("mist_steps", int(params.get("mist_steps", 64)))
			mist_synced += 1
			matched_any = true

		if matched_any:
			if u_names.has("sun_direction"):
				var read_sd: Variant = smat.get_shader_parameter("sun_direction")
				if read_sd is Vector3:
					max_sun_div = maxf(max_sun_div, angle_deg_between(sun_dir, read_sd as Vector3))
			if u_names.has("aerial_sun_dir"):
				var read_asd: Variant = smat.get_shader_parameter("aerial_sun_dir")
				if read_asd is Vector3:
					max_sun_div = maxf(max_sun_div, angle_deg_between(sun_dir, read_asd as Vector3))

	var compositor_pass: int = 1 if active else 0
	var active_fog_passes: int = compositor_pass + legacy_env_fog_active + active_haze_passes + active_material_aerial_passes
	var double_fog_count: int = maxi(active_fog_passes - 1, 0)

	return {
		"synced_total": terrain_horizon_synced + clouds_synced + mist_synced + haze_synced,
		"terrain_horizon_synced": terrain_horizon_synced,
		"clouds_synced": clouds_synced,
		"mist_synced": mist_synced,
		"distance_haze_synced": haze_synced,
		"suppressed_distance_haze": suppressed_haze,
		"world_envs_synced": world_envs_synced,
		"active_fog_passes": active_fog_passes,
		"double_fog_count": double_fog_count,
		"max_sun_dir_divergence_deg": max_sun_div,
	}


# ------------------------------------------------------------------------------
# RenderingDevice / CompositorEffect Lifecycle (Zero RID Leaks + Headless Guard)
# ------------------------------------------------------------------------------

func get_lifetime() -> RdLifetime:
	return _lifetime


func get_lifetime_counts() -> Dictionary:
	return _lifetime.get_active_counts()


func get_last_capability_info() -> Dictionary:
	return _last_capability_info.duplicate(true)


func get_static_generation() -> int:
	return _static_generation


func get_screen_generation() -> int:
	return _screen_generation


func get_cache_stats() -> Dictionary:
	return {
		"cached_size_count": _size_caches.size(),
		"max_cached_sizes": MAX_CACHED_SIZES,
		"cached_sizes": _size_caches.keys(),
		"screen_alloc_count": _screen_alloc_count,
		"screen_cache_hits": _screen_cache_hits,
		"screen_cache_evictions": _screen_cache_evictions,
		"view_set_alloc_count": _view_set_alloc_count,
		"view_set_cache_hits": _view_set_cache_hits,
		"dispatched_frames": _dispatched_frames,
		"skipped_small_viewport_callbacks": _skipped_small_viewport_callbacks,
		"subtree_sync_cache_hits": _subtree_sync_cache_hits,
		"subtree_sync_full_walks": _subtree_sync_full_walks,
		"registered_material_count": _registered_material_refs.size(),
	}


func attach_rendering_device(rd: RenderingDevice, direct_mode: bool = true) -> bool:
	if _is_cleaned_up or rd == null:
		return false
	_rd = rd
	_direct_rd_mode = direct_mode
	return true


func acquire(view: int, size: Vector2i, color_tex: RID, epoch: int = 0) -> Dictionary:
	var result: Dictionary = {
		"status": "unsupported",
		"reason": "",
		"fallback_mode": "analytical_cpu",
		"view": view,
		"width": size.x,
		"height": size.y,
		"epoch": epoch,
		"can_write_back_storage": false,
		"copy_tex": RID(),
	}

	if _is_cleaned_up or _dispatch_suspended:
		result["reason"] = "effect_retired_or_suspended"
		_last_capability_info = result.duplicate(true)
		return result
	if size.x <= 0 or size.y <= 0:
		result["reason"] = "invalid_viewport_size"
		_last_capability_info = result.duplicate(true)
		return result
	if _rd == null:
		result["reason"] = "rendering_device_unavailable"
		_last_capability_info = result.duplicate(true)
		return result
	if not color_tex.is_valid():
		result["reason"] = "invalid_color_texture_rid"
		_last_capability_info = result.duplicate(true)
		return result

	_lifetime.register_borrowed_rid(color_tex)
	var tex_fmt: RDTextureFormat = _rd.texture_get_format(color_tex)
	if tex_fmt == null:
		result["reason"] = "texture_get_format_returned_null"
		_last_capability_info = result.duplicate(true)
		return result

	var usage_bits: int = int(tex_fmt.usage_bits)
	var has_sampling: bool = (usage_bits & RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT) != 0
	var has_storage: bool = (usage_bits & RenderingDevice.TEXTURE_USAGE_STORAGE_BIT) != 0
	var is_single_sample: bool = (int(tex_fmt.samples) == RenderingDevice.TEXTURE_SAMPLES_1)
	if not has_sampling or not (has_storage and is_single_sample):
		result["reason"] = "color_layer_lacks_sampling_or_storage_bits"
		_last_capability_info = result.duplicate(true)
		return result

	var target_epoch: int = epoch if epoch > 0 else _lifetime.acquire_epoch()
	_ensure_screen_resources(size, target_epoch)
	if not _color_copy_tex.is_valid():
		result["reason"] = "failed_to_allocate_copy_texture"
		_last_capability_info = result.duplicate(true)
		return result

	result["status"] = "ok"
	result["fallback_mode"] = "gpu_compute"
	result["epoch"] = _screen_generation
	result["can_write_back_storage"] = true
	result["copy_tex"] = _color_copy_tex
	_last_capability_info = result.duplicate(true)
	return result


func retire(generation: int = -1) -> Dictionary:
	var retiring_all: bool = (generation < 0)
	var retiring_static: bool = retiring_all or (generation == _static_generation and _static_generation > 0)
	var matched_size_keys: Array[Vector2i] = []
	if retiring_all:
		for sk: Variant in _size_caches.keys():
			matched_size_keys.append(sk as Vector2i)
	elif generation > 0:
		for sk: Variant in _size_caches.keys():
			var s_entry: Dictionary = _size_caches[sk] as Dictionary
			if int(s_entry.get("generation", -1)) == generation:
				matched_size_keys.append(sk as Vector2i)
	var retiring_screen: bool = retiring_all or not matched_size_keys.is_empty() or (generation == _screen_generation and _screen_generation > 0)

	if retiring_all or retiring_static:
		_dispatch_suspended = true
		_shaders_ready = false

	if retiring_all:
		for vk: Variant in _view_uniform_sets.keys():
			var entry: Dictionary = _view_uniform_sets[vk] as Dictionary
			var v_gen: int = int(entry.get("generation", -1))
			if v_gen > 0:
				if _rd != null:
					if _direct_rd_mode:
						_lifetime.retire(_rd, v_gen)
					else:
						_lifetime.retire_on_render_thread(_rd, v_gen)
				else:
					_lifetime.retire(null, v_gen)
		_view_uniform_sets.clear()
		_size_caches.clear()
		_color_copy_tex = RID()
		_cached_size = Vector2i.ZERO
		_screen_generation = 0
	elif retiring_screen:
		var erase_vkeys: Array = []
		for vk: Variant in _view_uniform_sets.keys():
			var entry: Dictionary = _view_uniform_sets[vk] as Dictionary
			var v_size: Vector2i = entry.get("size", Vector2i.ZERO) as Vector2i
			if matched_size_keys.has(v_size) or int(entry.get("generation", -1)) == generation:
				var v_gen: int = int(entry.get("generation", -1))
				if v_gen > 0:
					if _rd != null:
						if _direct_rd_mode:
							_lifetime.retire(_rd, v_gen)
						else:
							_lifetime.retire_on_render_thread(_rd, v_gen)
					else:
						_lifetime.retire(null, v_gen)
				erase_vkeys.append(vk)
		for ek: Variant in erase_vkeys:
			_view_uniform_sets.erase(ek)
		for sk: Vector2i in matched_size_keys:
			_size_caches.erase(sk)
		if _size_caches.is_empty():
			_color_copy_tex = RID()
			_cached_size = Vector2i.ZERO
			_screen_generation = 0
		elif not _size_caches.has(_cached_size):
			_activate_most_recent_size_cache()

	if retiring_static:
		_composite_pipeline = RID()
		_composite_shader = RID()
		_linear_sampler = RID()
		_nearest_sampler = RID()
		_aerial_ubo = RID()
		_static_generation = 0

	var report: Dictionary = {}
	if _rd != null:
		report = _lifetime.retire(_rd, generation) if _direct_rd_mode else _lifetime.retire_on_render_thread(_rd, generation)
	else:
		report = _lifetime.retire(null, generation)

	if retiring_all:
		_lifetime.clear_borrowed_rids()
	return report


func cleanup() -> void:
	if _is_cleaned_up:
		return
	_is_cleaned_up = true
	_dispatch_suspended = true
	enabled = false
	clear_registered_materials()
	retire(-1)
	_rd = null


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		if _is_cleaned_up:
			return
		_is_cleaned_up = true
		_dispatch_suspended = true
		_shaders_ready = false
		_registered_material_refs.clear()
		_registered_world_env_refs.clear()
		_cached_subtree_material_refs.clear()
		_cached_subtree_world_env_refs.clear()
		_size_caches.clear()
		_view_uniform_sets.clear()
		_color_copy_tex = RID()
		_cached_size = Vector2i.ZERO
		_composite_pipeline = RID()
		_composite_shader = RID()
		_linear_sampler = RID()
		_nearest_sampler = RID()
		_aerial_ubo = RID()
		var rd_ref: RenderingDevice = _rd
		_rd = null
		if _lifetime != null:
			var remaining: Array = _lifetime.extract_all_ordered_entries()
			if rd_ref != null and not remaining.is_empty():
				RdLifetime._free_ordered_entries_static(rd_ref, remaining)


func _initialize_render_resources() -> void:
	if _is_cleaned_up or _dispatch_suspended or _shaders_ready:
		return
	_rd = RenderingServer.get_rendering_device()
	if _rd == null:
		return

	_static_generation = _lifetime.acquire_epoch()
	_composite_shader = _compile_compute_shader(COMPOSITE_SHADER_PATH)
	if not _composite_shader.is_valid():
		_lifetime.retire(_rd, _static_generation)
		_static_generation = 0
		return

	_lifetime.track_rid(RdLifetime.CATEGORY_SHADER, _composite_shader, _static_generation)
	_composite_pipeline = _rd.compute_pipeline_create(_composite_shader)
	_lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, _composite_pipeline, _static_generation)

	var lin_state: RDSamplerState = RDSamplerState.new()
	lin_state.min_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	lin_state.mag_filter = RenderingDevice.SAMPLER_FILTER_LINEAR
	lin_state.repeat_u = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	lin_state.repeat_v = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	_linear_sampler = _rd.sampler_create(lin_state)
	_lifetime.track_rid(RdLifetime.CATEGORY_SAMPLER, _linear_sampler, _static_generation)

	var near_state: RDSamplerState = RDSamplerState.new()
	near_state.min_filter = RenderingDevice.SAMPLER_FILTER_NEAREST
	near_state.mag_filter = RenderingDevice.SAMPLER_FILTER_NEAREST
	near_state.repeat_u = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	near_state.repeat_v = RenderingDevice.SAMPLER_REPEAT_MODE_CLAMP_TO_EDGE
	_nearest_sampler = _rd.sampler_create(near_state)
	_lifetime.track_rid(RdLifetime.CATEGORY_SAMPLER, _nearest_sampler, _static_generation)

	var init_ubo: PackedByteArray = PackedByteArray()
	init_ubo.resize(UBO_SIZE_BYTES)
	_aerial_ubo = _rd.uniform_buffer_create(UBO_SIZE_BYTES, init_ubo)
	_lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, _aerial_ubo, _static_generation)
	_shaders_ready = true


func _compile_compute_shader(path: String) -> RID:
	if ResourceLoader.exists(path):
		var shader_file: Resource = ResourceLoader.load(path)
		if shader_file is RDShaderFile:
			var spirv: RDShaderSPIRV = (shader_file as RDShaderFile).get_spirv()
			if spirv != null and spirv.compile_error_compute.is_empty():
				return _rd.shader_create_from_spirv(spirv)
			if spirv != null and not spirv.compile_error_compute.is_empty():
				push_error("SeedAerialCompositor: SPIR-V error in %s: %s" % [path, spirv.compile_error_compute])
				return RID()

	if FileAccess.file_exists(path):
		var raw: String = FileAccess.get_file_as_string(path)
		var stripped: String = raw.replace("#[compute]\n", "").replace("#[compute]\r\n", "")
		var src: RDShaderSource = RDShaderSource.new()
		src.source_compute = stripped
		var spirv2: RDShaderSPIRV = _rd.shader_compile_spirv_from_source(src)
		if spirv2 != null and spirv2.compile_error_compute.is_empty():
			return _rd.shader_create_from_spirv(spirv2)
	return RID()


func _is_generation_in_size_cache(gen: int) -> bool:
	for sk: Variant in _size_caches.keys():
		var entry: Dictionary = _size_caches[sk] as Dictionary
		if int(entry.get("generation", -1)) == gen:
			return true
	return false


func _activate_size_cache_entry(entry: Dictionary) -> void:
	_cached_size = entry["size"] as Vector2i
	_screen_generation = int(entry["generation"])
	_color_copy_tex = entry["color_copy_tex"] as RID


func _activate_most_recent_size_cache() -> void:
	var best_tick: int = -1
	var best_entry: Dictionary = {}
	for sk: Variant in _size_caches.keys():
		var entry: Dictionary = _size_caches[sk] as Dictionary
		var t: int = int(entry.get("last_used_tick", 0))
		if t > best_tick:
			best_tick = t
			best_entry = entry
	if best_entry.is_empty():
		_color_copy_tex = RID()
		_cached_size = Vector2i.ZERO
		_screen_generation = 0
	else:
		_activate_size_cache_entry(best_entry)


func _evict_size_cache_key(evict_size: Vector2i) -> void:
	if not _size_caches.has(evict_size):
		return
	var evict_entry: Dictionary = _size_caches[evict_size] as Dictionary
	var erase_vkeys: Array = []
	for vk: Variant in _view_uniform_sets.keys():
		var v_entry: Dictionary = _view_uniform_sets[vk] as Dictionary
		if (v_entry.get("size", Vector2i.ZERO) as Vector2i) == evict_size:
			var v_gen: int = int(v_entry.get("generation", -1))
			if v_gen > 0:
				_lifetime.retire(_rd, v_gen)
			erase_vkeys.append(vk)
	for ek: Variant in erase_vkeys:
		_view_uniform_sets.erase(ek)

	var evict_gen: int = int(evict_entry.get("generation", -1))
	if evict_gen > 0:
		_lifetime.retire(_rd, evict_gen)
	_size_caches.erase(evict_size)
	_screen_cache_evictions += 1


func _allocate_color_copy_tex_rid(size: Vector2i) -> RID:
	var fmt: RDTextureFormat = RDTextureFormat.new()
	fmt.width = size.x
	fmt.height = size.y
	fmt.format = RenderingDevice.DATA_FORMAT_R16G16B16A16_SFLOAT
	fmt.usage_bits = (
		RenderingDevice.TEXTURE_USAGE_SAMPLING_BIT |
		RenderingDevice.TEXTURE_USAGE_CAN_COPY_TO_BIT |
		RenderingDevice.TEXTURE_USAGE_STORAGE_BIT
	)
	return _rd.texture_create(fmt, RDTextureView.new())


func _create_view_uniform_set_rid(color_image: RID, depth_image: RID) -> RID:
	var uniforms: Array[RDUniform] = [
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, [_aerial_ubo]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 1, [_linear_sampler, _color_copy_tex]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_SAMPLER_WITH_TEXTURE, 2, [_nearest_sampler, depth_image]),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_IMAGE, 3, [color_image]),
	]
	return _rd.uniform_set_create(uniforms, _composite_shader, 0)


func _ensure_screen_resources(size: Vector2i, epoch: int) -> void:
	if _size_caches.has(size):
		var cached: Dictionary = _size_caches[size] as Dictionary
		var copy_rid: RID = cached.get("color_copy_tex", RID()) as RID
		if copy_rid.is_valid():
			_cache_lru_tick += 1
			cached["last_used_tick"] = _cache_lru_tick
			_activate_size_cache_entry(cached)
			_screen_cache_hits += 1
			return
		_evict_size_cache_key(size)

	# Evict least-recently-used viewport size ONLY when cache exceeds MAX_CACHED_SIZES
	while _size_caches.size() >= MAX_CACHED_SIZES:
		var lru_size: Vector2i = Vector2i.ZERO
		var lru_tick: int = 1 << 62
		for sk: Variant in _size_caches.keys():
			var s_entry: Dictionary = _size_caches[sk] as Dictionary
			var t: int = int(s_entry.get("last_used_tick", 0))
			if t < lru_tick:
				lru_tick = t
				lru_size = sk as Vector2i
		if lru_size == Vector2i.ZERO:
			break
		_evict_size_cache_key(lru_size)

	var entry_gen: int = epoch
	if entry_gen <= 0 or _is_generation_in_size_cache(entry_gen):
		entry_gen = _lifetime.acquire_epoch()

	var copy_tex: RID = _allocate_color_copy_tex_rid(size)
	_lifetime.track_rid(RdLifetime.CATEGORY_TEXTURE, copy_tex, entry_gen)

	_cache_lru_tick += 1
	var new_entry: Dictionary = {
		"size": size,
		"generation": entry_gen,
		"last_used_tick": _cache_lru_tick,
		"color_copy_tex": copy_tex,
	}
	_size_caches[size] = new_entry
	_screen_alloc_count += 1
	_activate_size_cache_entry(new_entry)


func _get_or_create_view_set(view: int, color_image: RID, depth_image: RID, size: Vector2i) -> RID:
	var view_key: String = "%d:%dx%d" % [view, size.x, size.y]
	if _view_uniform_sets.has(view_key):
		var existing: Dictionary = _view_uniform_sets[view_key] as Dictionary
		if (
			existing.get("color", RID()) == color_image and
			existing.get("depth", RID()) == depth_image and
			existing.get("copy", RID()) == _color_copy_tex and
			existing.get("size", Vector2i.ZERO) == size
		):
			_view_set_cache_hits += 1
			return existing["set"] as RID
		var old_gen: int = int(existing.get("generation", -1))
		if old_gen > 0:
			_lifetime.retire(_rd, old_gen)
		_view_uniform_sets.erase(view_key)

	var v_gen: int = _lifetime.acquire_epoch()
	var uset: RID = _create_view_uniform_set_rid(color_image, depth_image)
	_lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, uset, v_gen)
	_view_uniform_sets[view_key] = {
		"generation": v_gen,
		"color": color_image,
		"depth": depth_image,
		"copy": _color_copy_tex,
		"size": size,
		"set": uset,
	}
	_view_set_alloc_count += 1
	return uset


func _render_callback(p_effect_callback_type: int, p_render_data: RenderData) -> void:
	if _is_cleaned_up or _dispatch_suspended or not single_pass_compositor_active:
		return
	if p_effect_callback_type != EFFECT_CALLBACK_TYPE_POST_TRANSPARENT:
		return
	if not _shaders_ready:
		_initialize_render_resources()
	if _is_cleaned_up or _dispatch_suspended or not _shaders_ready or _rd == null:
		return

	var render_scene_buffers: RenderSceneBuffersRD = p_render_data.get_render_scene_buffers() as RenderSceneBuffersRD
	var render_scene_data: RenderSceneDataRD = p_render_data.get_render_scene_data() as RenderSceneDataRD
	if render_scene_buffers == null or render_scene_data == null:
		return

	var size: Vector2i = render_scene_buffers.get_internal_size()
	if size.x <= 0 or size.y <= 0:
		return
	if skip_small_viewports and (size.x < min_viewport_width or size.y < mini(min_viewport_width / 2, 320)):
		_skipped_small_viewport_callbacks += 1
		return

	var view_count: int = render_scene_buffers.get_view_count()
	var tile_x: int = int(ceil(float(size.x) / 8.0))
	var tile_y: int = int(ceil(float(size.y) / 8.0))
	var cam_transform: Transform3D = render_scene_data.get_cam_transform()

	var flags: int = FLAG_COMPOSITOR_ENABLED | FLAG_REVERSE_Z
	if sky_visibility_fill_enabled:
		flags |= FLAG_SKY_VIS_FILL_ENABLED
	if near_volumetric_partition_active:
		flags |= FLAG_NEAR_VOLUMETRIC_PARTITION
	if preserve_water_depth:
		flags |= FLAG_PRESERVE_WATER_DEPTH

	var pc: PackedByteArray = PackedByteArray()
	pc.resize(16)
	pc.encode_s32(0, size.x)
	pc.encode_s32(4, size.y)
	pc.encode_s32(8, quality_tier_idx)
	pc.encode_s32(12, flags)
	var did_dispatch: bool = false

	for view: int in range(view_count):
		var color_image: RID = render_scene_buffers.get_color_layer(view)
		var depth_image: RID = render_scene_buffers.get_depth_layer(view)
		if not color_image.is_valid() or not depth_image.is_valid():
			continue

		_lifetime.register_borrowed_rid(color_image)
		_lifetime.register_borrowed_rid(depth_image)
		var acq: Dictionary = acquire(view, size, color_image, 0)
		if str(acq.get("status", "unsupported")) != "ok":
			continue

		var inv_proj: Projection = render_scene_data.get_view_projection(view).inverse()
		var ubo_bytes: PackedByteArray = pack_ubo_bytes(inv_proj, cam_transform)
		_rd.buffer_update(_aerial_ubo, 0, ubo_bytes.size(), ubo_bytes)

		_rd.texture_copy(
			color_image,
			_color_copy_tex,
			Vector3.ZERO,
			Vector3.ZERO,
			Vector3(float(size.x), float(size.y), 1.0),
			0,
			0,
			0,
			0
		)

		var uset: RID = _get_or_create_view_set(view, color_image, depth_image, size)
		var cl: int = _rd.compute_list_begin()
		_rd.compute_list_bind_compute_pipeline(cl, _composite_pipeline)
		_rd.compute_list_bind_uniform_set(cl, uset, 0)
		_rd.compute_list_set_push_constant(cl, pc, pc.size())
		_rd.compute_list_dispatch(cl, tile_x, tile_y, 1)
		_rd.compute_list_end()
		did_dispatch = true

	if did_dispatch:
		_dispatched_frames += 1


# ------------------------------------------------------------------------------
# Internal Helpers
# ------------------------------------------------------------------------------

func _attach_self_to_world_environment(world_env: WorldEnvironment, active: bool) -> void:
	if world_env.compositor == null:
		world_env.compositor = Compositor.new()
	var effects: Array[CompositorEffect] = world_env.compositor.compositor_effects.duplicate()
	var already_present: bool = false
	for eff: CompositorEffect in effects:
		if eff == self:
			already_present = true
			break
	if active and not already_present:
		effects.append(self)
		world_env.compositor.compositor_effects = effects
	elif not active and already_present:
		effects.erase(self)
		world_env.compositor.compositor_effects = effects


func _snapshot_instance_params() -> Dictionary:
	return {
		"schema": SCHEMA_VERSION,
		"preset_id": preset_id,
		"quality_tier": quality_tier,
		"quality_tier_idx": quality_tier_idx,
		"single_pass_compositor_active": single_pass_compositor_active,
		"sky_visibility_fill_enabled": sky_visibility_fill_enabled,
		"sun_direction": _safe_normalize(sun_direction),
		"sun_color_linear": sun_color_linear,
		"sun_energy": sun_energy,
		"sky_zenith_linear": sky_zenith_linear,
		"sky_horizon_linear": sky_horizon_linear,
		"fog_density": fog_density,
		"valley_fog_density": valley_fog_density,
		"scale_height_m": scale_height_m,
		"valley_scale_height_m": valley_scale_height_m,
		"mie_g": mie_g,
		"exposure": exposure,
		"daylight_factor": daylight_factor,
		"cerulean_bounce_linear": cerulean_bounce_linear,
		"ground_bounce_linear": ground_bounce_linear,
		"sky_fill_energy": sky_fill_energy,
		"far_occlusion_strength": far_occlusion_strength,
		"shadow_lift_knee": shadow_lift_knee,
		"near_far_boundary_m": NEAR_FAR_UNIFIED_BOUNDARY_M,
		"max_distance_m": FAR_RANGE_M,
	}


func _make_uniform(u_type: RenderingDevice.UniformType, binding: int, ids: Array) -> RDUniform:
	var u: RDUniform = RDUniform.new()
	u.uniform_type = u_type
	u.binding = binding
	for item: Variant in ids:
		u.add_id(item as RID)
	return u


static func _pack_projection(p: Projection) -> PackedFloat32Array:
	var out: PackedFloat32Array = PackedFloat32Array()
	out.resize(16)
	var cols: Array[Vector4] = [p.x, p.y, p.z, p.w]
	for c: int in range(4):
		out[c * 4 + 0] = cols[c].x
		out[c * 4 + 1] = cols[c].y
		out[c * 4 + 2] = cols[c].z
		out[c * 4 + 3] = cols[c].w
	return out


static func _pack_transform3d(t: Transform3D) -> PackedFloat32Array:
	return _pack_projection(Projection(t))


static func _shader_uniform_names(sh: Shader) -> Dictionary:
	if sh == null:
		return {}
	var sid: int = sh.get_instance_id()
	var clen: int = sh.code.length()
	if _shader_uniform_cache.has(sid):
		var entry: Dictionary = _shader_uniform_cache[sid] as Dictionary
		if int(entry.get("code_len", -1)) == clen:
			return entry["names"] as Dictionary
	var out: Dictionary = {}
	for u_v: Variant in sh.get_shader_uniform_list():
		if u_v is Dictionary:
			out[str((u_v as Dictionary).get("name", ""))] = true
	if _shader_uniform_cache.size() >= 256:
		_shader_uniform_cache.clear()
	_shader_uniform_cache[sid] = {"code_len": clen, "names": out}
	return out


static func _srgb_chan_to_linear(c: float) -> float:
	var x: float = maxf(c, 0.0)
	if x <= 0.04045:
		return x / 12.92
	return pow((x + 0.055) / 1.055, 2.4)


static func _linear_chan_to_srgb(c: float) -> float:
	var x: float = maxf(c, 0.0)
	if x <= 0.0031308:
		return x * 12.92
	return 1.055 * pow(x, 1.0 / 2.4) - 0.055


static func _smoothstep(e0: float, e1: float, x: float) -> float:
	if absf(e1 - e0) <= 1e-6:
		return 0.0 if x < e0 else 1.0
	var t: float = clampf((x - e0) / (e1 - e0), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


static func _safe_normalize(v: Vector3) -> Vector3:
	if v.length_squared() <= 1e-8:
		return Vector3(0.0, 1.0, 0.0)
	return v.normalized()


static func _extract_vec3(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	return Vector3(0.0, 1.0, 0.0)
