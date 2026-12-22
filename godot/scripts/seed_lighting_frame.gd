class_name SeedLightingFrame
extends RefCounted

## WP-060-D: Single Authoritative Golden-Hour LightingFrame Controller.
##
## Eliminates multi-writer sun/fog/tier conflicts across `AtmosphereController`,
## `SeedAtmosphereWeatherV2`, `SeedReliefSkyline`, and `SeedPerfTelemetryV2` by
## enforcing ONE pure deterministic resolver (`resolve_lighting_frame`) and ONE
## authoritative final writer (`apply_lighting_frame`) for `DirectionalLight3D`
## and `WorldEnvironment`.
##
## Design guarantees:
## - Pure `RefCounted` + instance-ID keyed state registry (0 scene Nodes, 0 RID leaks).
## - Calibrated cinematic Golden-Hour AgX presets (`dawn_golden`, `day_clear`,
##   `sundown_golden` [default hero look], `overcast`) with >= 4:1-6:1 sun-to-ambient
##   contrast in clear/golden-hour regimes.
## - Clamps everyday `volumetric_fog_density` to `[0.0022, 0.0035]`, disables duplicate
##   built-in `env.fog_enabled` whenever unified aerial perspective is active, and
##   eliminates milky glow (`glow_bloom = 0.0`, `glow_hdr_threshold = 1.15`).
## - Strictly preserves quality-tier shadow/SSAO/SSIL/SDFGI/SSR/volumetric-fog budgets
##   across subsequent weather ticks (`0` tier clobbers, `0` conflicting overwrites).

const SCHEMA_VERSION: String = "seed_lighting_frame_v1"
const WRITER_ID: String = "SeedLightingFrame"

const DEFAULT_PRESET_ID: String = "sundown_golden"
const DEFAULT_HERO_TIME_OF_DAY_H: float = 16.5
const DEFAULT_HERO_DAY_PHASE01: float = 0.6875
const DEFAULT_SUN_AZIMUTH_DEG: float = 235.0
const MAX_SOLAR_SIN: float = 0.85

const VOLUMETRIC_FOG_DENSITY_MIN: float = 0.0022
const VOLUMETRIC_FOG_DENSITY_MAX: float = 0.0034

const PRESET_IDS: Array[String] = [
	"dawn_golden",
	"day_clear",
	"sundown_golden",
	"overcast",
]

const QUALITY_TIERS: Array[String] = [
	"Low",
	"Medium",
	"High",
	"Ultra",
]

## Calibrated cinematic presets targeting Aldermere / Nest Capital golden-hour contrast.
const PRESET_CONFIGS: Dictionary = {
	"dawn_golden": {
		"preset_id": "dawn_golden",
		"default_hour": 7.5,
		"default_elevation_deg": 19.5,
		"sun_color": Color(1.0, 0.851, 0.651, 1.0),
		"sun_energy": 2.55,
		"sun_angular_distance_deg": 0.8,
		"ambient_energy": 0.42,
		"ambient_sky_contribution": 0.72,
		"ambient_color": Color(0.42, 0.60, 0.86, 1.0),
		"sky_top_color": Color(0.16, 0.36, 0.68, 1.0),
		"sky_horizon_color": Color(0.96, 0.74, 0.56, 1.0),
		"ground_bottom_color": Color(0.11, 0.11, 0.10, 1.0),
		"ground_horizon_color": Color(0.44, 0.40, 0.36, 1.0),
		"sky_energy_multiplier": 0.98,
		"tonemap_exposure": 1.05,
		"tonemap_white": 6.0,
		"adjustment_brightness": 1.0,
		"adjustment_contrast": 1.08,
		"adjustment_saturation": 1.05,
		"volumetric_fog_density": 0.0030,
		"volumetric_fog_albedo": Color(0.86, 0.88, 0.92, 1.0),
		"volumetric_fog_anisotropy": 0.70,
		"god_ray_energy": 1.0,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.15,
		"glow_intensity": 0.35,
	},
	"day_clear": {
		"preset_id": "day_clear",
		"default_hour": 11.5,
		"default_elevation_deg": 46.0,
		"sun_color": Color(1.0, 0.945, 0.855, 1.0),
		"sun_energy": 2.45,
		"sun_angular_distance_deg": 0.65,
		"ambient_energy": 0.46,
		"ambient_sky_contribution": 0.74,
		"ambient_color": Color(0.35, 0.57, 0.88, 1.0),
		"sky_top_color": Color(0.15, 0.40, 0.78, 1.0),
		"sky_horizon_color": Color(0.66, 0.80, 0.93, 1.0),
		"ground_bottom_color": Color(0.14, 0.15, 0.12, 1.0),
		"ground_horizon_color": Color(0.45, 0.50, 0.47, 1.0),
		"sky_energy_multiplier": 1.02,
		"tonemap_exposure": 1.04,
		"tonemap_white": 6.0,
		"adjustment_brightness": 1.0,
		"adjustment_contrast": 1.07,
		"adjustment_saturation": 1.05,
		"volumetric_fog_density": 0.0024,
		"volumetric_fog_albedo": Color(0.84, 0.88, 0.93, 1.0),
		"volumetric_fog_anisotropy": 0.62,
		"god_ray_energy": 0.90,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.15,
		"glow_intensity": 0.35,
	},
	"sundown_golden": {
		"preset_id": "sundown_golden",
		"default_hour": 16.5,
		"default_elevation_deg": 19.0,
		"sun_color": Color(1.0, 0.851, 0.651, 1.0),
		"sun_energy": 2.60,
		"sun_angular_distance_deg": 0.8,
		"ambient_energy": 0.42,
		"ambient_sky_contribution": 0.72,
		"ambient_color": Color(0.36, 0.56, 0.84, 1.0),
		"sky_top_color": Color(0.13, 0.30, 0.62, 1.0),
		"sky_horizon_color": Color(0.95, 0.69, 0.45, 1.0),
		"ground_bottom_color": Color(0.11, 0.10, 0.09, 1.0),
		"ground_horizon_color": Color(0.42, 0.35, 0.29, 1.0),
		"sky_energy_multiplier": 0.95,
		"tonemap_exposure": 1.05,
		"tonemap_white": 6.0,
		"adjustment_brightness": 1.0,
		"adjustment_contrast": 1.08,
		"adjustment_saturation": 1.05,
		"volumetric_fog_density": 0.0028,
		"volumetric_fog_albedo": Color(0.88, 0.85, 0.82, 1.0),
		"volumetric_fog_anisotropy": 0.70,
		"god_ray_energy": 1.0,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.15,
		"glow_intensity": 0.35,
	},
	"overcast": {
		"preset_id": "overcast",
		"default_hour": 13.0,
		"default_elevation_deg": 32.0,
		"sun_color": Color(0.84, 0.88, 0.94, 1.0),
		"sun_energy": 1.40,
		"sun_angular_distance_deg": 1.6,
		"ambient_energy": 0.50,
		"ambient_sky_contribution": 0.76,
		"ambient_color": Color(0.46, 0.53, 0.62, 1.0),
		"sky_top_color": Color(0.32, 0.38, 0.46, 1.0),
		"sky_horizon_color": Color(0.58, 0.63, 0.69, 1.0),
		"ground_bottom_color": Color(0.13, 0.14, 0.13, 1.0),
		"ground_horizon_color": Color(0.40, 0.44, 0.47, 1.0),
		"sky_energy_multiplier": 0.80,
		"tonemap_exposure": 1.03,
		"tonemap_white": 6.0,
		"adjustment_brightness": 1.0,
		"adjustment_contrast": 1.06,
		"adjustment_saturation": 0.98,
		"volumetric_fog_density": 0.0032,
		"volumetric_fog_albedo": Color(0.76, 0.80, 0.85, 1.0),
		"volumetric_fog_anisotropy": 0.52,
		"god_ray_energy": 0.65,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.15,
		"glow_intensity": 0.35,
	},
}

## City-scale shadow cascades, SSAO/SSIL, SDFGI, SSR, and volumetric fog per tier.
## Strictly aligned with `SeedPerfTelemetryV2.TIER_PROFILES`.
const TIER_LIGHTING_PROFILES: Dictionary = {
	"Low": {
		"quality_tier": "Low",
		"directional_shadow_size": 1024,
		"directional_shadow_max_distance_m": 120.0,
		"directional_shadow_splits": 1,
		"shadow_mode": DirectionalLight3D.SHADOW_ORTHOGONAL,
		"shadow_split_1": 0.10,
		"shadow_split_2": 0.25,
		"shadow_split_3": 0.55,
		"shadow_blend_splits": false,
		"shadow_fade_start": 0.80,
		"shadow_bias": 0.035,
		"shadow_normal_bias": 1.4,
		"shadow_blur": 1.0,
		"shadow_soft_quality": 0,
		"volumetric_fog_enabled": false,
		"volumetric_fog_density_scale": 0.80,
		"volumetric_fog_length_m": 0.0,
		"volumetric_fog_detail_spread": 1.0,
		"temporal_reprojection_enabled": false,
		"temporal_reprojection_amount": 0.0,
		"secondary_god_rays_enabled": false,
		"ssao_enabled": false,
		"ssao_radius": 1.0,
		"ssao_intensity": 0.0,
		"ssao_power": 1.5,
		"ssao_detail": 0.4,
		"ssao_horizon": 0.06,
		"ssao_sharpness": 0.95,
		"ssao_light_affect": 0.15,
		"ssao_ao_channel_affect": 0.5,
		"ssil_enabled": false,
		"ssil_radius": 4.0,
		"ssil_intensity": 0.0,
		"ssil_sharpness": 0.95,
		"ssil_normal_rejection": 1.0,
		"sdfgi_enabled": false,
		"sdfgi_cascades": 4,
		"sdfgi_min_cell_size": 0.5,
		"sdfgi_use_occlusion": true,
		"sdfgi_energy": 0.85,
		"sdfgi_bounce_feedback": 0.35,
		"ssr_enabled": false,
		"ssr_max_steps": 16,
		"ssr_fade_in": 0.15,
		"ssr_fade_out": 2.0,
		"ssr_depth_tolerance": 0.2,
		"glow_enabled": false,
		"cloud_steps": 4,
		"fog_steps": 24,
		"cloud_shadow_quality": 0,
	},
	"Medium": {
		"quality_tier": "Medium",
		"directional_shadow_size": 2048,
		"directional_shadow_max_distance_m": 260.0,
		"directional_shadow_splits": 2,
		"shadow_mode": DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS,
		"shadow_split_1": 0.12,
		"shadow_split_2": 0.30,
		"shadow_split_3": 0.60,
		"shadow_blend_splits": true,
		"shadow_fade_start": 0.85,
		"shadow_bias": 0.03,
		"shadow_normal_bias": 1.3,
		"shadow_blur": 1.1,
		"shadow_soft_quality": 1,
		"volumetric_fog_enabled": true,
		"volumetric_fog_density_scale": 0.88,
		"volumetric_fog_length_m": 128.0,
		"volumetric_fog_detail_spread": 1.6,
		"temporal_reprojection_enabled": true,
		"temporal_reprojection_amount": 0.78,
		"secondary_god_rays_enabled": true,
		"ssao_enabled": true,
		"ssao_radius": 1.8,
		"ssao_intensity": 1.4,
		"ssao_power": 1.5,
		"ssao_detail": 0.5,
		"ssao_horizon": 0.06,
		"ssao_sharpness": 0.96,
		"ssao_light_affect": 0.15,
		"ssao_ao_channel_affect": 0.55,
		"ssil_enabled": false,
		"ssil_radius": 5.0,
		"ssil_intensity": 0.0,
		"ssil_sharpness": 0.96,
		"ssil_normal_rejection": 1.0,
		"sdfgi_enabled": false,
		"sdfgi_cascades": 4,
		"sdfgi_min_cell_size": 0.45,
		"sdfgi_use_occlusion": true,
		"sdfgi_energy": 0.88,
		"sdfgi_bounce_feedback": 0.38,
		"ssr_enabled": false,
		"ssr_max_steps": 32,
		"ssr_fade_in": 0.15,
		"ssr_fade_out": 2.0,
		"ssr_depth_tolerance": 0.2,
		"glow_enabled": true,
		"cloud_steps": 8,
		"fog_steps": 48,
		"cloud_shadow_quality": 1,
	},
	"High": {
		"quality_tier": "High",
		"directional_shadow_size": 4096,
		"directional_shadow_max_distance_m": 600.0,
		"directional_shadow_splits": 4,
		"shadow_mode": DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS,
		"shadow_split_1": 0.06,
		"shadow_split_2": 0.16,
		"shadow_split_3": 0.40,
		"shadow_blend_splits": true,
		"shadow_fade_start": 0.85,
		"shadow_bias": 0.03,
		"shadow_normal_bias": 1.2,
		"shadow_blur": 1.2,
		"shadow_soft_quality": 3,
		"volumetric_fog_enabled": true,
		"volumetric_fog_density_scale": 1.0,
		"volumetric_fog_length_m": 192.0,
		"volumetric_fog_detail_spread": 2.0,
		"temporal_reprojection_enabled": true,
		"temporal_reprojection_amount": 0.88,
		"secondary_god_rays_enabled": true,
		"ssao_enabled": true,
		"ssao_radius": 2.5,
		"ssao_intensity": 1.8,
		"ssao_power": 1.6,
		"ssao_detail": 0.6,
		"ssao_horizon": 0.06,
		"ssao_sharpness": 0.98,
		"ssao_light_affect": 0.15,
		"ssao_ao_channel_affect": 0.6,
		"ssil_enabled": true,
		"ssil_radius": 6.0,
		"ssil_intensity": 1.2,
		"ssil_sharpness": 0.98,
		"ssil_normal_rejection": 1.0,
		"sdfgi_enabled": false,
		"sdfgi_cascades": 6,
		"sdfgi_min_cell_size": 0.4,
		"sdfgi_use_occlusion": true,
		"sdfgi_energy": 0.9,
		"sdfgi_bounce_feedback": 0.4,
		"ssr_enabled": true,
		"ssr_max_steps": 64,
		"ssr_fade_in": 0.15,
		"ssr_fade_out": 2.0,
		"ssr_depth_tolerance": 0.2,
		"glow_enabled": true,
		"cloud_steps": 16,
		"fog_steps": 64,
		"cloud_shadow_quality": 2,
	},
	"Ultra": {
		"quality_tier": "Ultra",
		"directional_shadow_size": 4096,
		"directional_shadow_max_distance_m": 900.0,
		"directional_shadow_splits": 4,
		"shadow_mode": DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS,
		"shadow_split_1": 0.05,
		"shadow_split_2": 0.14,
		"shadow_split_3": 0.36,
		"shadow_blend_splits": true,
		"shadow_fade_start": 0.88,
		"shadow_bias": 0.03,
		"shadow_normal_bias": 1.2,
		"shadow_blur": 1.2,
		"shadow_soft_quality": 4,
		"volumetric_fog_enabled": true,
		"volumetric_fog_density_scale": 1.12,
		"volumetric_fog_length_m": 240.0,
		"volumetric_fog_detail_spread": 2.6,
		"temporal_reprojection_enabled": true,
		"temporal_reprojection_amount": 0.94,
		"secondary_god_rays_enabled": true,
		"ssao_enabled": true,
		"ssao_radius": 2.5,
		"ssao_intensity": 2.2,
		"ssao_power": 1.6,
		"ssao_detail": 0.6,
		"ssao_horizon": 0.06,
		"ssao_sharpness": 0.98,
		"ssao_light_affect": 0.15,
		"ssao_ao_channel_affect": 0.6,
		"ssil_enabled": true,
		"ssil_radius": 6.0,
		"ssil_intensity": 1.2,
		"ssil_sharpness": 0.98,
		"ssil_normal_rejection": 1.0,
		"sdfgi_enabled": true,
		"sdfgi_cascades": 6,
		"sdfgi_min_cell_size": 0.4,
		"sdfgi_use_occlusion": true,
		"sdfgi_energy": 0.9,
		"sdfgi_bounce_feedback": 0.4,
		"ssr_enabled": true,
		"ssr_max_steps": 96,
		"ssr_fade_in": 0.15,
		"ssr_fade_out": 2.0,
		"ssr_depth_tolerance": 0.2,
		"glow_enabled": true,
		"cloud_steps": 24,
		"fog_steps": 96,
		"cloud_shadow_quality": 3,
	},
}

## Rare Opt 3 Anomalous Event overlays (strictly gated behind explicit world event_id).
const ANOMALOUS_PROFILES: Dictionary = {
	"arcane_dusk": {
		"sky_top": Color(0.11, 0.09, 0.28, 1.0),
		"sky_horizon": Color(0.46, 0.30, 0.64, 1.0),
		"sun_color": Color(0.78, 0.68, 1.0, 1.0),
		"sun_energy": 1.25,
		"sun_elevation_deg": 26.0,
		"vol_fog_density": 0.014,
		"vol_fog_albedo": Color(0.42, 0.34, 0.62, 1.0),
		"vol_fog_emission": Color(0.18, 0.14, 0.34, 1.0),
		"vol_fog_emission_energy": 0.14,
		"vol_anisotropy": 0.74,
		"god_ray_energy": 2.15,
		"contrast": 1.12,
		"saturation": 1.14,
		"brightness": 1.02,
		"ambient_energy": 0.44,
		"lantern_lift_multiplier": 1.65,
		"effective_daylight_factor": 0.52,
	},
	"blood_moon": {
		"sky_top": Color(0.12, 0.04, 0.09, 1.0),
		"sky_horizon": Color(0.56, 0.18, 0.18, 1.0),
		"sun_color": Color(1.0, 0.44, 0.36, 1.0),
		"sun_energy": 1.18,
		"sun_elevation_deg": 32.0,
		"vol_fog_density": 0.013,
		"vol_fog_albedo": Color(0.46, 0.20, 0.22, 1.0),
		"vol_fog_emission": Color(0.24, 0.06, 0.06, 1.0),
		"vol_fog_emission_energy": 0.12,
		"vol_anisotropy": 0.72,
		"god_ray_energy": 1.95,
		"contrast": 1.14,
		"saturation": 1.12,
		"brightness": 1.02,
		"ambient_energy": 0.40,
		"lantern_lift_multiplier": 1.80,
		"effective_daylight_factor": 0.42,
	},
	"ash_tempest": {
		"sky_top": Color(0.18, 0.11, 0.10, 1.0),
		"sky_horizon": Color(0.66, 0.36, 0.20, 1.0),
		"sun_color": Color(1.0, 0.68, 0.40, 1.0),
		"sun_energy": 1.22,
		"sun_elevation_deg": 22.0,
		"vol_fog_density": 0.018,
		"vol_fog_albedo": Color(0.52, 0.34, 0.24, 1.0),
		"vol_fog_emission": Color(0.32, 0.14, 0.06, 1.0),
		"vol_fog_emission_energy": 0.16,
		"vol_anisotropy": 0.68,
		"god_ray_energy": 1.85,
		"contrast": 1.10,
		"saturation": 1.08,
		"brightness": 1.02,
		"ambient_energy": 0.42,
		"lantern_lift_multiplier": 1.72,
		"effective_daylight_factor": 0.48,
	},
}

# Static instance-ID keyed registry (strictly stores plain data; NEVER strong Node/Resource refs).
static var _target_states: Dictionary = {}
static var _explicit_tick_id: int = -1
static var _last_target_key: int = 0
static var _global_apply_count: int = 0


# ------------------------------------------------------------------------------
# Public Static Utility & Configuration Queries
# ------------------------------------------------------------------------------

static func normalize_quality_tier(tier: String) -> String:
	var clean: String = tier.strip_edges().to_lower()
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


static func get_preset_names() -> Array[String]:
	return PRESET_IDS.duplicate()


static func get_preset_config(preset_id: String) -> Dictionary:
	var key: String = preset_id.strip_edges().to_lower()
	if PRESET_CONFIGS.has(key):
		return (PRESET_CONFIGS[key] as Dictionary).duplicate(true)
	return (PRESET_CONFIGS[DEFAULT_PRESET_ID] as Dictionary).duplicate(true)


static func get_tier_lighting_profile(quality_tier: String) -> Dictionary:
	var norm: String = normalize_quality_tier(quality_tier)
	return (TIER_LIGHTING_PROFILES[norm] as Dictionary).duplicate(true)


static func get_preferred_tonemap_mode() -> int:
	if ClassDB.class_has_integer_constant(&"Environment", &"TONE_MAPPER_AGX"):
		return ClassDB.class_get_integer_constant(&"Environment", &"TONE_MAPPER_AGX")
	return Environment.TONE_MAPPER_ACES


static func get_tonemap_mode_name(mode: int) -> String:
	if ClassDB.class_has_integer_constant(&"Environment", &"TONE_MAPPER_AGX"):
		if mode == ClassDB.class_get_integer_constant(&"Environment", &"TONE_MAPPER_AGX"):
			return "AGX"
	match mode:
		Environment.TONE_MAPPER_LINEAR:
			return "LINEAR"
		Environment.TONE_MAPPER_REINHARDT:
			return "REINHARDT"
		Environment.TONE_MAPPER_FILMIC:
			return "FILMIC"
		Environment.TONE_MAPPER_ACES:
			return "ACES"
		_:
			return "UNKNOWN"


static func compute_solar_elevation_rad_from_hour(time_of_day_h: float) -> float:
	var day_phase01: float = fposmod(time_of_day_h / 24.0, 1.0)
	var sun_angle_rad: float = (day_phase01 - 0.25) * TAU
	var sin_elev: float = clampf(sin(sun_angle_rad) * MAX_SOLAR_SIN, -0.95, 0.95)
	return asin(sin_elev)


static func compute_sun_direction(solar_elevation_rad: float, azimuth_deg: float = DEFAULT_SUN_AZIMUTH_DEG) -> Vector3:
	var clamped_elev: float = clampf(solar_elevation_rad, deg_to_rad(-78.0), deg_to_rad(78.0))
	var az_rad: float = deg_to_rad(azimuth_deg)
	var cos_elev: float = cos(clamped_elev)
	var dir := Vector3(
		cos_elev * sin(az_rad),
		sin(clamped_elev),
		cos_elev * cos(az_rad)
	)
	if dir.length_squared() <= 1e-8:
		return Vector3(0.0, 1.0, 0.0)
	return dir.normalized()


static func compute_sun_rotation_degrees(solar_elevation_rad: float, azimuth_deg: float = DEFAULT_SUN_AZIMUTH_DEG) -> Vector3:
	var elev_deg: float = clampf(rad_to_deg(solar_elevation_rad), -78.0, 78.0)
	return Vector3(-elev_deg, azimuth_deg, 0.0)


static func normalize_weather_id(raw_weather: Variant) -> String:
	if raw_weather is int:
		match int(raw_weather):
			1:
				return "overcast"
			2:
				return "rain"
			3:
				return "ash_storm"
			_:
				return "clear"
	var clean: String = str(raw_weather).strip_edges().to_lower()
	match clean:
		"overcast", "cloudy":
			return "overcast"
		"rain", "drizzle", "rainstorm":
			return "rain"
		"storm", "thunderstorm", "gale":
			return "storm"
		"snow", "blizzard":
			return "snow"
		"valleymist", "valley_mist", "mist", "fog":
			return "valley_mist"
		"ash_storm", "ashstorm", "ash":
			return "ash_storm"
		_:
			return "clear"


static func normalize_anomalous_mode(raw_mode: Variant) -> String:
	if raw_mode is int:
		match int(raw_mode):
			1:
				return "arcane_dusk"
			2:
				return "blood_moon"
			3:
				return "ash_tempest"
			_:
				return "none"
	var clean: String = str(raw_mode).strip_edges().to_lower()
	match clean:
		"arcanedusk", "arcane_dusk":
			return "arcane_dusk"
		"bloodmoon", "blood_moon":
			return "blood_moon"
		"ashtempest", "ash_tempest", "ashstorm", "ash_storm":
			return "ash_tempest"
		_:
			return "none"


static func resolve_preset_id(
	time_of_day_h: float,
	weather_state: Dictionary,
	options: Dictionary = {}
) -> String:
	var explicit_preset: String = str(options.get("preset", weather_state.get("preset", ""))).strip_edges().to_lower()
	if PRESET_CONFIGS.has(explicit_preset):
		return explicit_preset

	var weather_id: String = normalize_weather_id(weather_state.get("weather_id", weather_state.get("everyday_weather", "clear")))
	var cloud_cover: float = clampf(float(weather_state.get("cloud_cover", weather_state.get("cloud_cover_01", 0.15))), 0.0, 1.0)
	if weather_id != "clear" or cloud_cover >= 0.62:
		return "overcast"

	var tod: float = fposmod(time_of_day_h, 24.0)
	if tod >= 5.2 and tod < 9.25:
		return "dawn_golden"
	if tod >= 9.25 and tod < 15.25:
		return "day_clear"
	return "sundown_golden"


# ------------------------------------------------------------------------------
# Authoritative Pure Resolver (`resolve_lighting_frame`)
# ------------------------------------------------------------------------------

static func resolve_lighting_frame(
	time_of_day_h: float,
	weather_state: Dictionary,
	quality_tier: String = "High",
	options: Dictionary = {}
) -> Dictionary:
	var norm_tier: String = normalize_quality_tier(quality_tier)
	var tier_profile: Dictionary = get_tier_lighting_profile(norm_tier)

	var explicit_preset: String = str(options.get("preset", weather_state.get("preset", ""))).strip_edges().to_lower()
	var use_preset_hour: bool = time_of_day_h < 0.0
	var preset_id: String = resolve_preset_id(
		DEFAULT_HERO_TIME_OF_DAY_H if use_preset_hour else time_of_day_h,
		weather_state,
		options
	)
	var preset_cfg: Dictionary = get_preset_config(preset_id)

	var tod_h: float = float(preset_cfg["default_hour"]) if use_preset_hour else fposmod(time_of_day_h, 24.0)
	var day_phase01: float = fposmod(tod_h / 24.0, 1.0)

	var weather_id: String = normalize_weather_id(weather_state.get("weather_id", weather_state.get("everyday_weather", "clear")))
	var wetness: float = clampf(float(weather_state.get("wetness", weather_state.get("wet_gloss_01", 0.0))), 0.0, 1.0)
	var cloud_cover: float = clampf(float(weather_state.get("cloud_cover", weather_state.get("cloud_cover_01", 0.55 if weather_id != "clear" else 0.18))), 0.0, 1.0)
	var fog_bias: float = clampf(float(weather_state.get("fog_bias", 0.0)), -0.5, 1.0)
	var temperature_c: float = float(weather_state.get("temperature_c", 16.0))
	if is_nan(temperature_c) or is_inf(temperature_c):
		temperature_c = 16.0
	var is_indoors: bool = bool(weather_state.get("is_indoors", false))
	var wind_vec: Vector3 = _extract_vector3(weather_state.get("wind_vec", weather_state.get("wind_vector", Vector3(3.2, 0.0, -1.2))))

	var anomalous_mode: String = normalize_anomalous_mode(weather_state.get("anomalous_mode", "none"))
	var anomalous_active: bool = bool(weather_state.get("anomalous_active", false)) and anomalous_mode != "none"

	var azimuth_deg: float = float(options.get("sun_azimuth_degrees", weather_state.get("sun_azimuth_degrees", DEFAULT_SUN_AZIMUTH_DEG)))
	var solar_elev_rad: float = 0.0
	if weather_state.has("solar_elevation_rad") and bool(weather_state.get("has_explicit_solar_elevation", true)):
		solar_elev_rad = clampf(float(weather_state["solar_elevation_rad"]), -PI * 0.5, PI * 0.5)
	elif PRESET_CONFIGS.has(explicit_preset) and (use_preset_hour or bool(options.get("use_preset_sun_elevation", false))):
		solar_elev_rad = deg_to_rad(float(preset_cfg["default_elevation_deg"]))
	else:
		solar_elev_rad = compute_solar_elevation_rad_from_hour(tod_h)

	var sun_height: float = sin(solar_elev_rad)
	var is_night: bool = (not anomalous_active) and (sun_height < -0.05)
	var raw_daylight: float = clampf((sun_height + 0.08) / 0.52, 0.0, 1.0)
	if is_night:
		raw_daylight = clampf((sun_height + 0.14) / 0.18, 0.0, 0.04)

	# Light direction: sun above horizon during day, opposite moon pitch at night, elevated god-ray pitch in Opt 3.
	var light_elev_rad: float = solar_elev_rad
	if anomalous_active:
		var an_p: Dictionary = ANOMALOUS_PROFILES[anomalous_mode] as Dictionary
		light_elev_rad = deg_to_rad(float(an_p["sun_elevation_deg"]))
	elif is_night:
		light_elev_rad = asin(clampf(-sun_height, 0.18, 0.72))

	var sun_dir: Vector3 = compute_sun_direction(light_elev_rad, azimuth_deg)
	var sun_rot_deg: Vector3 = compute_sun_rotation_degrees(light_elev_rad, azimuth_deg)

	# Start from calibrated preset parameters
	var sun_color: Color = preset_cfg["sun_color"] as Color
	var sun_energy: float = float(preset_cfg["sun_energy"])
	var sun_angular_dist: float = float(preset_cfg["sun_angular_distance_deg"])
	var ambient_energy: float = float(preset_cfg["ambient_energy"])
	var ambient_sky_contrib: float = float(preset_cfg["ambient_sky_contribution"])
	var ambient_color: Color = preset_cfg["ambient_color"] as Color
	var sky_top: Color = preset_cfg["sky_top_color"] as Color
	var sky_horizon: Color = preset_cfg["sky_horizon_color"] as Color
	var ground_bottom: Color = preset_cfg["ground_bottom_color"] as Color
	var ground_horizon: Color = preset_cfg["ground_horizon_color"] as Color
	var sky_energy_mult: float = float(preset_cfg["sky_energy_multiplier"])

	var exposure: float = float(preset_cfg["tonemap_exposure"])
	var tonemap_white: float = float(preset_cfg["tonemap_white"])
	var adj_brightness: float = float(preset_cfg["adjustment_brightness"])
	var adj_contrast: float = float(preset_cfg["adjustment_contrast"])
	var adj_saturation: float = float(preset_cfg["adjustment_saturation"])

	var base_vf_density: float = float(preset_cfg["volumetric_fog_density"])
	var vf_albedo: Color = preset_cfg["volumetric_fog_albedo"] as Color
	var vf_emission: Color = Color(0.0, 0.0, 0.0, 1.0)
	var vf_emission_energy: float = 0.0
	var vf_anisotropy: float = float(preset_cfg["volumetric_fog_anisotropy"])
	var god_ray_energy: float = float(preset_cfg["god_ray_energy"])

	var glow_bloom: float = float(preset_cfg["glow_bloom"])
	var glow_hdr_threshold: float = float(preset_cfg["glow_hdr_threshold"])
	var glow_intensity: float = float(preset_cfg["glow_intensity"])
	var lantern_lift: float = lerpf(1.25, 1.0, raw_daylight)
	var effective_daylight: float = raw_daylight

	# Subtle weather modulation (never collapses clear/golden contrast below 4:1 or fog above 0.0035)
	if not anomalous_active:
		if is_night:
			sun_color = Color(0.52, 0.66, 0.92, 1.0)
			sun_energy = 0.30
			ambient_energy = 0.16
			ambient_sky_contrib = 0.68
			ambient_color = Color(0.14, 0.20, 0.34, 1.0)
			sky_top = Color(0.03, 0.05, 0.12, 1.0)
			sky_horizon = Color(0.07, 0.10, 0.19, 1.0)
			ground_bottom = Color(0.05, 0.05, 0.07, 1.0)
			ground_horizon = Color(0.08, 0.09, 0.12, 1.0)
			sky_energy_mult = 0.32
			vf_albedo = Color(0.24, 0.30, 0.42, 1.0)
			vf_anisotropy = 0.48
			god_ray_energy = 0.35
			effective_daylight = 0.02
			lantern_lift = 1.38
		else:
			if preset_id == "overcast":
				var storm_w: float = 0.0
				match weather_id:
					"rain":
						storm_w = 0.45
					"storm", "ash_storm":
						storm_w = 0.80
					"snow":
						storm_w = 0.30
					"valley_mist":
						storm_w = 0.20
				sun_energy = lerpf(sun_energy, 1.05, storm_w)
				ambient_energy = lerpf(ambient_energy, 0.44, storm_w * 0.5)
				effective_daylight = raw_daylight * lerpf(0.82, 0.62, storm_w)
				if weather_id == "snow":
					sky_horizon = sky_horizon.lerp(Color(0.82, 0.87, 0.93, 1.0), 0.45)
					vf_albedo = Color(0.84, 0.89, 0.94, 1.0)
				elif weather_id == "ash_storm":
					sky_horizon = sky_horizon.lerp(Color(0.56, 0.40, 0.32, 1.0), 0.55)
					vf_albedo = Color(0.58, 0.46, 0.38, 1.0)
					vf_anisotropy = 0.38
			else:
				# Clear / dawn_golden / sundown_golden: keep crisp >= 4.0:1 sun-to-ambient contrast
				var cloud_damp: float = clampf(maxf(cloud_cover - 0.20, 0.0) * 0.22, 0.0, 0.12)
				sun_energy = maxf(sun_energy * (1.0 - cloud_damp), ambient_energy * 4.5)
				# Subtle temperature hue shift (cold crisp blue vs warm amber)
				var cold_w: float = clampf((2.0 - temperature_c) / 22.0, 0.0, 0.18)
				var hot_w: float = clampf((temperature_c - 28.0) / 22.0, 0.0, 0.18)
				if cold_w > 0.0:
					sky_horizon = sky_horizon.lerp(Color(0.76, 0.86, 0.96, 1.0), cold_w)
				elif hot_w > 0.0:
					sky_horizon = sky_horizon.lerp(Color(0.98, 0.76, 0.52, 1.0), hot_w)

			# Everyday volumetric fog density strictly clamped to [0.0022, 0.0035]
			var tier_vf_scale: float = float(tier_profile["volumetric_fog_density_scale"])
			var weather_vf_mult: float = 1.0 + clampf(fog_bias, -0.35, 0.35) * 0.35 + wetness * 0.12
			if is_indoors:
				weather_vf_mult *= 0.80
			base_vf_density = clampf(
				base_vf_density * tier_vf_scale * weather_vf_mult,
				VOLUMETRIC_FOG_DENSITY_MIN,
				VOLUMETRIC_FOG_DENSITY_MAX
			)
			# Cap High tier everyday volumetric fog density <= 0.0032
			if norm_tier == "High":
				base_vf_density = minf(base_vf_density, 0.0032)
	else:
		# Opt 3 Rare Anomalous Event Overlay (strictly gated, bounded contrast)
		var an: Dictionary = ANOMALOUS_PROFILES[anomalous_mode] as Dictionary
		sky_top = an["sky_top"] as Color
		sky_horizon = an["sky_horizon"] as Color
		ground_bottom = sky_top.darkened(0.55)
		ground_horizon = sky_horizon.darkened(0.28)
		sun_color = an["sun_color"] as Color
		sun_energy = float(an["sun_energy"])
		ambient_energy = float(an["ambient_energy"])
		base_vf_density = clampf(float(an["vol_fog_density"]), 0.010, 0.030)
		vf_albedo = an["vol_fog_albedo"] as Color
		vf_emission = an["vol_fog_emission"] as Color
		vf_emission_energy = float(an["vol_fog_emission_energy"])
		vf_anisotropy = float(an["vol_anisotropy"])
		god_ray_energy = float(an["god_ray_energy"])
		adj_contrast = float(an["contrast"])
		adj_saturation = float(an["saturation"])
		adj_brightness = float(an["brightness"])
		lantern_lift = float(an["lantern_lift_multiplier"])
		effective_daylight = float(an["effective_daylight_factor"])
		sky_energy_mult = lerpf(0.45, 0.85, effective_daylight)

	if is_night and not anomalous_active:
		var night_scale: float = float(tier_profile["volumetric_fog_density_scale"])
		base_vf_density = clampf(0.0026 * night_scale, VOLUMETRIC_FOG_DENSITY_MIN, VOLUMETRIC_FOG_DENSITY_MAX)

	# Tier-governed toggles (never clobbered by weather ticks!)
	var allow_vol_fog_opt: bool = bool(options.get("enable_volumetric_fog", weather_state.get("enable_volumetric_fog", true)))
	var vf_enabled: bool = bool(tier_profile["volumetric_fog_enabled"]) and allow_vol_fog_opt
	var vf_length_m: float = float(tier_profile["volumetric_fog_length_m"]) if vf_enabled else 0.0
	var vf_detail_spread: float = float(tier_profile["volumetric_fog_detail_spread"])
	var reproj_reset: bool = bool(options.get("temporal_reprojection_reset", weather_state.get("temporal_reprojection_reset", false)))
	var reproj_enabled: bool = bool(tier_profile["temporal_reprojection_enabled"])
	var reproj_amount: float = 0.0 if (reproj_reset or not reproj_enabled) else float(tier_profile["temporal_reprojection_amount"])
	var final_god_ray_energy: float = god_ray_energy if bool(tier_profile["secondary_god_rays_enabled"]) else 0.0

	# Unified aerial shader active by default -> built-in distance fog MUST stay disabled (0 double fog!)
	var unified_aerial_active: bool = bool(options.get("unified_aerial_active", weather_state.get("unified_aerial_active", true)))
	var legacy_fog_enabled: bool = not unified_aerial_active

	var tonemap_mode: int = get_preferred_tonemap_mode()
	var tonemap_name: String = get_tonemap_mode_name(tonemap_mode)
	var ratio: float = sun_energy / maxf(ambient_energy, 0.001)
	var transmittance_150m: float = exp(-base_vf_density * 150.0) if vf_enabled else 1.0

	var frame: Dictionary = {
		"schema": SCHEMA_VERSION,
		"writer": WRITER_ID,
		"preset_id": preset_id,
		"time_of_day_h": tod_h,
		"day_phase01": day_phase01,
		"quality_tier": norm_tier,
		"unified_aerial_active": unified_aerial_active,
		"sun": {
			"direction": sun_dir,
			"elevation_rad": light_elev_rad,
			"elevation_deg": rad_to_deg(light_elev_rad),
			"solar_elevation_rad": solar_elev_rad,
			"azimuth_deg": azimuth_deg,
			"rotation_degrees": sun_rot_deg,
			"color": sun_color,
			"energy": sun_energy,
			"angular_distance_deg": sun_angular_dist,
			"volumetric_fog_energy": final_god_ray_energy,
			"shadow_enabled": true,
			"shadow_bias": float(tier_profile["shadow_bias"]),
			"shadow_normal_bias": float(tier_profile["shadow_normal_bias"]),
			"shadow_blur": float(tier_profile["shadow_blur"]),
			"shadow_mode": int(tier_profile["shadow_mode"]),
			"shadow_splits": int(tier_profile["directional_shadow_splits"]),
			"shadow_size": int(tier_profile["directional_shadow_size"]),
			"shadow_max_distance_m": float(tier_profile["directional_shadow_max_distance_m"]),
			"shadow_split_1": float(tier_profile["shadow_split_1"]),
			"shadow_split_2": float(tier_profile["shadow_split_2"]),
			"shadow_split_3": float(tier_profile["shadow_split_3"]),
			"shadow_blend_splits": bool(tier_profile["shadow_blend_splits"]),
			"shadow_fade_start": float(tier_profile["shadow_fade_start"]),
			"shadow_soft_quality": int(tier_profile["shadow_soft_quality"]),
		},
		"ambient": {
			"source": Environment.AMBIENT_SOURCE_SKY,
			"reflected_source": Environment.REFLECTION_SOURCE_SKY,
			"color": ambient_color,
			"energy": ambient_energy,
			"sky_contribution": ambient_sky_contrib,
		},
		"sky": {
			"top_color": sky_top,
			"horizon_color": sky_horizon,
			"ground_bottom_color": ground_bottom,
			"ground_horizon_color": ground_horizon,
			"energy_multiplier": sky_energy_mult,
			"sun_angle_max": 30.0,
			"sun_curve": 0.12,
			"use_physical_sky": bool(options.get("use_physical_sky", false)),
		},
		"tonemap": {
			"mode": tonemap_mode,
			"mode_name": tonemap_name,
			"exposure": exposure,
			"white": tonemap_white,
			"adjustment_enabled": true,
			"brightness": adj_brightness,
			"contrast": adj_contrast,
			"saturation": adj_saturation,
		},
		"fog": {
			"fog_enabled": legacy_fog_enabled,
			"fog_mode": Environment.FOG_MODE_EXPONENTIAL,
			"fog_density": 0.00035 if legacy_fog_enabled else 0.0,
			"fog_light_color": vf_albedo,
			"fog_sun_scatter": 0.35,
			"fog_aerial_perspective": 0.85,
			"volumetric_fog_enabled": vf_enabled,
			"volumetric_fog_density": base_vf_density,
			"volumetric_fog_length_m": vf_length_m,
			"volumetric_fog_detail_spread": vf_detail_spread,
			"volumetric_fog_albedo": vf_albedo,
			"volumetric_fog_emission": vf_emission,
			"volumetric_fog_emission_energy": vf_emission_energy,
			"volumetric_fog_anisotropy": clampf(vf_anisotropy, 0.0, 0.85),
			"volumetric_fog_gi_inject": 0.40,
			"volumetric_fog_ambient_inject": 0.15,
			"volumetric_fog_sky_affect": 0.20,
			"volumetric_fog_temporal_reprojection_enabled": reproj_enabled,
			"volumetric_fog_temporal_reprojection_amount": reproj_amount,
		},
		"glow": {
			"enabled": bool(tier_profile["glow_enabled"]),
			"bloom": glow_bloom,
			"intensity": glow_intensity,
			"strength": 1.0,
			"hdr_threshold": glow_hdr_threshold,
			"hdr_scale": 2.0,
			"blend_mode": Environment.GLOW_BLEND_MODE_SOFTLIGHT,
		},
		"post_fx": {
			"ssao_enabled": bool(tier_profile["ssao_enabled"]),
			"ssao_radius": float(tier_profile["ssao_radius"]),
			"ssao_intensity": float(tier_profile["ssao_intensity"]),
			"ssao_power": float(tier_profile["ssao_power"]),
			"ssao_detail": float(tier_profile["ssao_detail"]),
			"ssao_horizon": float(tier_profile["ssao_horizon"]),
			"ssao_sharpness": float(tier_profile["ssao_sharpness"]),
			"ssao_light_affect": float(tier_profile["ssao_light_affect"]),
			"ssao_ao_channel_affect": float(tier_profile["ssao_ao_channel_affect"]),
			"ssil_enabled": bool(tier_profile["ssil_enabled"]),
			"ssil_radius": float(tier_profile["ssil_radius"]),
			"ssil_intensity": float(tier_profile["ssil_intensity"]),
			"ssil_sharpness": float(tier_profile["ssil_sharpness"]),
			"ssil_normal_rejection": float(tier_profile["ssil_normal_rejection"]),
			"sdfgi_enabled": bool(tier_profile["sdfgi_enabled"]),
			"sdfgi_cascades": int(tier_profile["sdfgi_cascades"]),
			"sdfgi_min_cell_size": float(tier_profile["sdfgi_min_cell_size"]),
			"sdfgi_use_occlusion": bool(tier_profile["sdfgi_use_occlusion"]),
			"sdfgi_energy": float(tier_profile["sdfgi_energy"]),
			"sdfgi_bounce_feedback": float(tier_profile["sdfgi_bounce_feedback"]),
			"ssr_enabled": bool(tier_profile["ssr_enabled"]),
			"ssr_max_steps": int(tier_profile["ssr_max_steps"]),
			"ssr_fade_in": float(tier_profile["ssr_fade_in"]),
			"ssr_fade_out": float(tier_profile["ssr_fade_out"]),
			"ssr_depth_tolerance": float(tier_profile["ssr_depth_tolerance"]),
		},
		"cloud_budget": {
			"cloud_steps": int(tier_profile["cloud_steps"]),
			"fog_steps": int(tier_profile["fog_steps"]),
			"cloud_shadow_quality": int(tier_profile["cloud_shadow_quality"]),
			"secondary_god_rays_enabled": bool(tier_profile["secondary_god_rays_enabled"]),
		},
		"metrics": {
			"sun_to_ambient_ratio": snappedf(ratio, 0.001),
			"daylight_factor": snappedf(effective_daylight, 0.0001),
			"is_night": is_night,
			"anomalous_active": anomalous_active,
			"anomalous_mode": anomalous_mode,
			"weather_id": weather_id,
			"lantern_lift_multiplier": lantern_lift,
			"fog_transmittance_150m": snappedf(transmittance_150m, 0.0001),
		},
		"intent": {
			"time_of_day_h": tod_h,
			"day_phase01": day_phase01,
			"weather_id": weather_id,
			"wetness": wetness,
			"wind_vec": wind_vec,
			"cloud_cover": cloud_cover,
			"fog_bias": fog_bias,
			"temperature_c": temperature_c,
			"is_indoors": is_indoors,
			"anomalous_active": anomalous_active,
			"anomalous_mode": anomalous_mode,
		},
	}
	frame["frame_signature"] = _compute_frame_signature(frame)
	return frame


# ------------------------------------------------------------------------------
# Single Authoritative Final Writer (`apply_lighting_frame`)
# ------------------------------------------------------------------------------

static func apply_lighting_frame(
	frame: Dictionary,
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment,
	env_root: Node = null
) -> Dictionary:
	if frame.is_empty():
		return {"ok": false, "error": "empty_lighting_frame", "applied": false}

	var target_key: int = _resolve_target_key(world_env, sun_light)
	var state: Dictionary = _ensure_target_state(target_key)
	var tick_id: int = _get_current_tick_id()

	if int(state["current_tick_id"]) != tick_id:
		state["current_tick_id"] = tick_id
		state["frame_apply_count_per_tick"] = 0
		state["intent_submissions_in_tick"] = 0
		state["tick_first_sun_dir"] = Vector3.ZERO
		state["tick_first_tier"] = ""

	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary
	var sky_d: Dictionary = frame.get("sky", {}) as Dictionary
	var tm_d: Dictionary = frame.get("tonemap", {}) as Dictionary
	var fog_d: Dictionary = frame.get("fog", {}) as Dictionary
	var glow_d: Dictionary = frame.get("glow", {}) as Dictionary
	var fx_d: Dictionary = frame.get("post_fx", {}) as Dictionary
	var incoming_tier: String = normalize_quality_tier(str(frame.get("quality_tier", state["quality_tier"])))
	var incoming_sig: String = str(frame.get("frame_signature", _compute_frame_signature(frame)))
	var incoming_sun_dir: Vector3 = _extract_vector3(sun_d.get("direction", compute_sun_direction(deg_to_rad(19.0))))

	# Check tier clobber guard: if telemetry locked a tier, verify incoming frame matches it
	if bool(state["tier_locked_by_telemetry"]) and incoming_tier != str(state["quality_tier"]):
		state["tier_clobber_count"] = int(state["tier_clobber_count"]) + 1

	# Idempotent deduplication: if target already has this exact LightingFrame, avoid duplicate hardware writes
	var target_matches_live: bool = _live_targets_match_frame(frame, sun_light, world_env)
	if str(state["last_frame_signature"]) == incoming_sig and target_matches_live:
		state["skipped_duplicate_applies"] = int(state["skipped_duplicate_applies"]) + 1
		state["last_writer"] = WRITER_ID
		_last_target_key = target_key
		return {
			"ok": true,
			"applied": false,
			"deduplicated": true,
			"last_writer": WRITER_ID,
			"quality_tier": incoming_tier,
			"preset_id": str(frame.get("preset_id", DEFAULT_PRESET_ID)),
			"frame_apply_count_per_tick": int(state["frame_apply_count_per_tick"]),
			"conflicting_overwrite_count": int(state["conflicting_overwrite_count"]),
			"tier_clobber_count": int(state["tier_clobber_count"]),
			"sun_direction": incoming_sun_dir,
			"frame": frame,
		}

	# Conflict accounting if a second distinct write occurs in the exact same tick
	if int(state["frame_apply_count_per_tick"]) > 0:
		var prev_sun_dir: Vector3 = state["tick_first_sun_dir"] as Vector3
		if prev_sun_dir.length_squared() > 1e-6:
			var div_deg: float = _angle_deg_between(prev_sun_dir, incoming_sun_dir)
			state["max_sun_dir_divergence_deg"] = maxf(float(state["max_sun_dir_divergence_deg"]), div_deg)
			if div_deg > 0.01:
				state["conflicting_overwrite_count"] = int(state["conflicting_overwrite_count"]) + 1
		if not str(state["tick_first_tier"]).is_empty() and str(state["tick_first_tier"]) != incoming_tier:
			if not bool(state.get("_allow_tier_transition_this_apply", false)):
				state["conflicting_overwrite_count"] = int(state["conflicting_overwrite_count"]) + 1

	# 1. Mutate DirectionalLight3D (SunLight)
	var sun_applied: bool = false
	if sun_light != null and is_instance_valid(sun_light):
		sun_light.rotation_degrees = _extract_vector3(sun_d.get("rotation_degrees", Vector3(-19.0, DEFAULT_SUN_AZIMUTH_DEG, 0.0)))
		sun_light.light_color = sun_d.get("color", Color(1.0, 0.851, 0.651, 1.0)) as Color
		sun_light.light_energy = float(sun_d.get("energy", 2.6))
		sun_light.light_angular_distance = float(sun_d.get("angular_distance_deg", 0.8))
		sun_light.light_volumetric_fog_energy = float(sun_d.get("volumetric_fog_energy", 1.0))
		sun_light.shadow_enabled = bool(sun_d.get("shadow_enabled", true))
		sun_light.shadow_bias = float(sun_d.get("shadow_bias", 0.03))
		sun_light.shadow_normal_bias = float(sun_d.get("shadow_normal_bias", 1.2))
		sun_light.shadow_blur = float(sun_d.get("shadow_blur", 1.2))
		sun_light.directional_shadow_mode = int(sun_d.get("shadow_mode", DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS))
		sun_light.directional_shadow_max_distance = float(sun_d.get("shadow_max_distance_m", 600.0))
		sun_light.directional_shadow_split_1 = float(sun_d.get("shadow_split_1", 0.06))
		sun_light.directional_shadow_split_2 = float(sun_d.get("shadow_split_2", 0.16))
		sun_light.directional_shadow_split_3 = float(sun_d.get("shadow_split_3", 0.40))
		sun_light.directional_shadow_blend_splits = bool(sun_d.get("shadow_blend_splits", true))
		sun_light.directional_shadow_fade_start = float(sun_d.get("shadow_fade_start", 0.85))
		sun_applied = true

	# 2. Mutate WorldEnvironment (Sky, Ambient, Tonemap, Fog, VolumetricFog, Glow, SSAO/SSIL/SDFGI/SSR)
	var env_applied: bool = false
	if world_env != null and is_instance_valid(world_env):
		if world_env.environment == null:
			world_env.environment = Environment.new()
		var env: Environment = world_env.environment
		env.background_mode = Environment.BG_SKY
		if env.sky == null:
			env.sky = Sky.new()
		_apply_sky_material(env, sky_d)

		env.ambient_light_source = int(amb_d.get("source", Environment.AMBIENT_SOURCE_SKY))
		env.reflected_light_source = int(amb_d.get("reflected_source", Environment.REFLECTION_SOURCE_SKY))
		env.ambient_light_color = amb_d.get("color", Color(0.36, 0.56, 0.84, 1.0)) as Color
		env.ambient_light_energy = float(amb_d.get("energy", 0.42))
		env.ambient_light_sky_contribution = float(amb_d.get("sky_contribution", 0.72))

		env.tonemap_mode = int(tm_d.get("mode", get_preferred_tonemap_mode()))
		env.tonemap_exposure = float(tm_d.get("exposure", 1.05))
		env.tonemap_white = float(tm_d.get("white", 6.0))
		env.adjustment_enabled = bool(tm_d.get("adjustment_enabled", true))
		env.adjustment_brightness = float(tm_d.get("brightness", 1.0))
		env.adjustment_contrast = float(tm_d.get("contrast", 1.08))
		env.adjustment_saturation = float(tm_d.get("saturation", 1.05))

		# Legacy distance fog disabled whenever unified aerial shader is active (0 double fog)
		env.fog_enabled = bool(fog_d.get("fog_enabled", false))
		env.fog_mode = int(fog_d.get("fog_mode", Environment.FOG_MODE_EXPONENTIAL))
		env.fog_density = float(fog_d.get("fog_density", 0.0))
		env.fog_light_color = fog_d.get("fog_light_color", Color(0.86, 0.88, 0.92, 1.0)) as Color
		env.fog_sun_scatter = float(fog_d.get("fog_sun_scatter", 0.35))
		env.fog_aerial_perspective = float(fog_d.get("fog_aerial_perspective", 0.85))

		# Volumetric fog (strictly clamped density & tier-locked length/spread)
		var vf_enabled: bool = bool(fog_d.get("volumetric_fog_enabled", true))
		env.volumetric_fog_enabled = vf_enabled
		env.volumetric_fog_density = float(fog_d.get("volumetric_fog_density", 0.0028))
		env.volumetric_fog_albedo = fog_d.get("volumetric_fog_albedo", Color(0.86, 0.88, 0.92, 1.0)) as Color
		env.volumetric_fog_emission = fog_d.get("volumetric_fog_emission", Color(0.0, 0.0, 0.0, 1.0)) as Color
		env.volumetric_fog_emission_energy = float(fog_d.get("volumetric_fog_emission_energy", 0.0))
		env.volumetric_fog_anisotropy = float(fog_d.get("volumetric_fog_anisotropy", 0.70))
		env.volumetric_fog_gi_inject = float(fog_d.get("volumetric_fog_gi_inject", 0.40))
		env.volumetric_fog_ambient_inject = float(fog_d.get("volumetric_fog_ambient_inject", 0.15))
		env.volumetric_fog_sky_affect = float(fog_d.get("volumetric_fog_sky_affect", 0.20))
		if vf_enabled:
			env.volumetric_fog_length = float(fog_d.get("volumetric_fog_length_m", 192.0))
			env.volumetric_fog_detail_spread = float(fog_d.get("volumetric_fog_detail_spread", 2.0))
			env.volumetric_fog_temporal_reprojection_enabled = bool(fog_d.get("volumetric_fog_temporal_reprojection_enabled", true))
			env.volumetric_fog_temporal_reprojection_amount = float(fog_d.get("volumetric_fog_temporal_reprojection_amount", 0.88))
		else:
			env.volumetric_fog_temporal_reprojection_enabled = false
			env.volumetric_fog_temporal_reprojection_amount = 0.0

		# Clean highlight-only glow (zero milky bloom veil)
		env.glow_enabled = bool(glow_d.get("enabled", true))
		env.glow_bloom = float(glow_d.get("bloom", 0.0))
		env.glow_intensity = float(glow_d.get("intensity", 0.35))
		env.glow_strength = float(glow_d.get("strength", 1.0))
		env.glow_hdr_threshold = float(glow_d.get("hdr_threshold", 1.15))
		env.glow_hdr_scale = float(glow_d.get("hdr_scale", 2.0))
		env.glow_blend_mode = int(glow_d.get("blend_mode", Environment.GLOW_BLEND_MODE_SOFTLIGHT))

		# City-scale SSAO / SSIL / SDFGI / SSR
		env.ssao_enabled = bool(fx_d.get("ssao_enabled", true))
		env.ssao_radius = float(fx_d.get("ssao_radius", 2.5))
		env.ssao_intensity = float(fx_d.get("ssao_intensity", 1.8))
		env.ssao_power = float(fx_d.get("ssao_power", 1.6))
		env.ssao_detail = float(fx_d.get("ssao_detail", 0.6))
		env.ssao_horizon = float(fx_d.get("ssao_horizon", 0.06))
		env.ssao_sharpness = float(fx_d.get("ssao_sharpness", 0.98))
		env.ssao_light_affect = float(fx_d.get("ssao_light_affect", 0.15))
		env.ssao_ao_channel_affect = float(fx_d.get("ssao_ao_channel_affect", 0.6))

		env.ssil_enabled = bool(fx_d.get("ssil_enabled", true))
		env.ssil_radius = float(fx_d.get("ssil_radius", 6.0))
		env.ssil_intensity = float(fx_d.get("ssil_intensity", 1.2))
		env.ssil_sharpness = float(fx_d.get("ssil_sharpness", 0.98))
		env.ssil_normal_rejection = float(fx_d.get("ssil_normal_rejection", 1.0))

		env.sdfgi_enabled = bool(fx_d.get("sdfgi_enabled", false))
		env.sdfgi_cascades = int(fx_d.get("sdfgi_cascades", 6))
		env.sdfgi_min_cell_size = float(fx_d.get("sdfgi_min_cell_size", 0.4))
		env.sdfgi_use_occlusion = bool(fx_d.get("sdfgi_use_occlusion", true))
		env.sdfgi_energy = float(fx_d.get("sdfgi_energy", 0.9))
		env.sdfgi_bounce_feedback = float(fx_d.get("sdfgi_bounce_feedback", 0.4))

		env.ssr_enabled = bool(fx_d.get("ssr_enabled", true))
		env.ssr_max_steps = int(fx_d.get("ssr_max_steps", 64))
		env.ssr_fade_in = float(fx_d.get("ssr_fade_in", 0.15))
		env.ssr_fade_out = float(fx_d.get("ssr_fade_out", 2.0))
		env.ssr_depth_tolerance = float(fx_d.get("ssr_depth_tolerance", 0.2))
		env_applied = true

	# 3. Optional synchronized unified aerial shader uniforms under `env_root`
	var aerial_report: Dictionary = {}
	if env_root != null and is_instance_valid(env_root) and bool(frame.get("unified_aerial_active", true)):
		var intent_d: Dictionary = frame.get("intent", {}) as Dictionary
		var vf_len_eff: float = float(fog_d.get("volumetric_fog_length_m", 192.0))
		var aerial_weather: Dictionary = {
			"preset": str(intent_d.get("weather_id", "clear")),
			"fog_density": clampf(float(intent_d.get("fog_bias", 0.0)), 0.0, 1.0),
			"rain_intensity": clampf(float(intent_d.get("wetness", 0.0)), 0.0, 1.0),
			"aerial_near_start_m": clampf(vf_len_eff if vf_len_eff >= 96.0 else 96.0, 96.0, 320.0),
		}
		aerial_report = SeedReliefSkyline.sync_aerial_uniforms(
			env_root,
			incoming_sun_dir,
			float(frame.get("time_of_day_h", DEFAULT_HERO_TIME_OF_DAY_H)),
			aerial_weather
		)

	# 4. Update single-writer tracking & telemetry counters
	if int(state["frame_apply_count_per_tick"]) == 0:
		state["tick_first_sun_dir"] = incoming_sun_dir
		state["tick_first_tier"] = incoming_tier
	state["frame_apply_count_per_tick"] = int(state["frame_apply_count_per_tick"]) + 1
	state["total_apply_count"] = int(state["total_apply_count"]) + 1
	_global_apply_count += 1
	state["last_writer"] = WRITER_ID
	state["last_frame_signature"] = incoming_sig
	state["last_applied_frame"] = frame.duplicate(true)
	state["quality_tier"] = incoming_tier
	state["unified_aerial_active"] = bool(frame.get("unified_aerial_active", true))
	_last_target_key = target_key

	return {
		"ok": sun_applied or env_applied,
		"applied": true,
		"deduplicated": false,
		"sun_applied": sun_applied,
		"env_applied": env_applied,
		"last_writer": WRITER_ID,
		"quality_tier": incoming_tier,
		"preset_id": str(frame.get("preset_id", DEFAULT_PRESET_ID)),
		"frame_apply_count_per_tick": int(state["frame_apply_count_per_tick"]),
		"total_apply_count": int(state["total_apply_count"]),
		"conflicting_overwrite_count": int(state["conflicting_overwrite_count"]),
		"tier_clobber_count": int(state["tier_clobber_count"]),
		"sun_direction": incoming_sun_dir,
		"aerial_report": aerial_report,
		"frame": frame,
	}


# ------------------------------------------------------------------------------
# Multi-Producer Coordination & Authoritative Quality-Tier Lock
# ------------------------------------------------------------------------------

## Merges a producer's state/intent (`AtmosphereController`, `SeedAtmosphereWeatherV2`,
## `SeedPerfTelemetryV2`) into the shared target state, resolves ONE canonical
## `LightingFrame`, and routes final hardware mutation exclusively through
## `apply_lighting_frame`.
static func submit_producer_intent(
	producer_id: String,
	intent: Dictionary,
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment,
	env_root: Node = null,
	options: Dictionary = {}
) -> Dictionary:
	var target_key: int = _resolve_target_key(world_env, sun_light)
	var state: Dictionary = _ensure_target_state(target_key)
	var tick_id: int = _get_current_tick_id()

	if int(state["current_tick_id"]) != tick_id:
		state["current_tick_id"] = tick_id
		state["frame_apply_count_per_tick"] = 0
		state["intent_submissions_in_tick"] = 0
		state["tick_first_sun_dir"] = Vector3.ZERO
		state["tick_first_tier"] = ""

	state["intent_submissions_in_tick"] = int(state["intent_submissions_in_tick"]) + 1
	state["last_intent_producer"] = producer_id

	var merged: Dictionary = (state["merged_intent"] as Dictionary).duplicate(true)
	var update_time: bool = bool(options.get("update_time", true))
	var update_weather: bool = bool(options.get("update_weather", true))
	var update_anomalous: bool = bool(options.get("update_anomalous", false))
	var update_tier: bool = bool(options.get("update_tier", false))
	var is_telemetry_authority: bool = bool(options.get("telemetry_authority", false))

	if update_time:
		if intent.has("time_of_day_h"):
			merged["time_of_day_h"] = fposmod(float(intent["time_of_day_h"]), 24.0)
			merged["day_phase01"] = fposmod(float(merged["time_of_day_h"]) / 24.0, 1.0)
		elif intent.has("day_phase01"):
			var p01: float = fposmod(float(intent["day_phase01"]), 1.0)
			merged["day_phase01"] = p01
			merged["time_of_day_h"] = p01 * 24.0
		if intent.has("has_explicit_solar_elevation"):
			merged["has_explicit_solar_elevation"] = bool(intent["has_explicit_solar_elevation"])
			if bool(merged["has_explicit_solar_elevation"]) and intent.has("solar_elevation_rad"):
				merged["solar_elevation_rad"] = float(intent["solar_elevation_rad"])
			else:
				merged.erase("solar_elevation_rad")
		if intent.has("sun_azimuth_degrees"):
			merged["sun_azimuth_degrees"] = float(intent["sun_azimuth_degrees"])

	if update_weather:
		for k: String in [
			"weather_id",
			"wetness",
			"wind_vec",
			"cloud_cover",
			"fog_bias",
			"temperature_c",
			"is_indoors",
			"enable_volumetric_fog",
			"temporal_reprojection_reset",
			"preset",
		]:
			if intent.has(k):
				merged[k] = intent[k]

	if update_anomalous:
		if intent.has("anomalous_mode"):
			merged["anomalous_mode"] = normalize_anomalous_mode(intent["anomalous_mode"])
		if intent.has("anomalous_active"):
			merged["anomalous_active"] = bool(intent["anomalous_active"])

	if options.has("unified_aerial_active"):
		state["unified_aerial_active"] = bool(options["unified_aerial_active"])
	merged["unified_aerial_active"] = bool(state["unified_aerial_active"])

	# Resolve authoritative quality tier without allowing weather ticks to clobber telemetry tiers
	var active_tier: String = str(state["quality_tier"])
	var tier_transition: bool = false
	if is_telemetry_authority and intent.has("quality_tier"):
		var new_t: String = normalize_quality_tier(str(intent["quality_tier"]))
		tier_transition = (new_t != active_tier)
		active_tier = new_t
		state["quality_tier"] = active_tier
		state["tier_locked_by_telemetry"] = true
	elif update_tier and intent.has("quality_tier"):
		if not bool(state["tier_locked_by_telemetry"]) or bool(options.get("force_tier_override", false)):
			var new_t2: String = normalize_quality_tier(str(intent["quality_tier"]))
			tier_transition = (new_t2 != active_tier)
			active_tier = new_t2
			state["quality_tier"] = active_tier

	state["merged_intent"] = merged

	var tod_h: float = float(merged.get("time_of_day_h", DEFAULT_HERO_TIME_OF_DAY_H))
	var resolve_opts: Dictionary = {
		"unified_aerial_active": bool(state["unified_aerial_active"]),
		"sun_azimuth_degrees": float(merged.get("sun_azimuth_degrees", DEFAULT_SUN_AZIMUTH_DEG)),
		"enable_volumetric_fog": bool(merged.get("enable_volumetric_fog", true)),
		"temporal_reprojection_reset": bool(merged.get("temporal_reprojection_reset", false)),
	}
	if merged.has("preset") and not str(merged["preset"]).is_empty():
		resolve_opts["preset"] = str(merged["preset"])
	if options.has("use_physical_sky"):
		resolve_opts["use_physical_sky"] = bool(options["use_physical_sky"])

	var resolved: Dictionary = resolve_lighting_frame(tod_h, merged, active_tier, resolve_opts)
	state["pending_frame"] = resolved.duplicate(true)

	var defer_apply: bool = bool(options.get("defer_apply", false))
	if defer_apply:
		return {
			"ok": true,
			"applied": false,
			"deferred": true,
			"last_writer": str(state["last_writer"]),
			"quality_tier": active_tier,
			"preset_id": str(resolved["preset_id"]),
			"sun_direction": (resolved["sun"] as Dictionary)["direction"],
			"frame": resolved,
		}

	state["_allow_tier_transition_this_apply"] = tier_transition
	var apply_res: Dictionary = apply_lighting_frame(resolved, sun_light, world_env, env_root)
	state["_allow_tier_transition_this_apply"] = false
	# One-shot temporal reset consumed after apply
	if bool(merged.get("temporal_reprojection_reset", false)):
		merged["temporal_reprojection_reset"] = false
		state["merged_intent"] = merged
	return apply_res


static func flush_pending_frame(
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment,
	env_root: Node = null
) -> Dictionary:
	var target_key: int = _resolve_target_key(world_env, sun_light)
	var state: Dictionary = _ensure_target_state(target_key)
	var pending: Dictionary = state.get("pending_frame", {}) as Dictionary
	if pending.is_empty():
		var merged: Dictionary = state.get("merged_intent", {}) as Dictionary
		pending = resolve_lighting_frame(
			float(merged.get("time_of_day_h", DEFAULT_HERO_TIME_OF_DAY_H)),
			merged,
			str(state["quality_tier"]),
			{"unified_aerial_active": bool(state["unified_aerial_active"])}
		)
	return apply_lighting_frame(pending, sun_light, world_env, env_root)


static func set_authoritative_quality_tier(
	tier: String,
	sun_light: DirectionalLight3D = null,
	world_env: WorldEnvironment = null,
	env_root: Node = null,
	apply_immediately: bool = true
) -> Dictionary:
	var norm: String = normalize_quality_tier(tier)
	var target_key: int = _resolve_target_key(world_env, sun_light)
	var state: Dictionary = _ensure_target_state(target_key)
	var prev_tier: String = str(state["quality_tier"])

	if not apply_immediately or (sun_light == null and world_env == null):
		state["quality_tier"] = norm
		state["tier_locked_by_telemetry"] = true
		return {
			"ok": true,
			"applied": false,
			"quality_tier": norm,
			"changed": prev_tier != norm,
			"last_writer": str(state["last_writer"]),
		}

	return submit_producer_intent(
		"SeedPerfTelemetryV2",
		{
			"quality_tier": norm,
			"temporal_reprojection_reset": (prev_tier != norm),
		},
		sun_light,
		world_env,
		env_root,
		{
			"update_time": false,
			"update_weather": false,
			"update_anomalous": false,
			"update_tier": true,
			"telemetry_authority": true,
		}
	)


static func get_authoritative_quality_tier(
	world_env: WorldEnvironment = null,
	sun_light: DirectionalLight3D = null,
	fallback: String = "High"
) -> String:
	var target_key: int = _resolve_target_key(world_env, sun_light)
	if _target_states.has(target_key):
		return str((_target_states[target_key] as Dictionary).get("quality_tier", normalize_quality_tier(fallback)))
	return normalize_quality_tier(fallback)


static func get_last_applied_frame(
	world_env: WorldEnvironment = null,
	sun_light: DirectionalLight3D = null
) -> Dictionary:
	var target_key: int = _resolve_target_key(world_env, sun_light)
	if _target_states.has(target_key):
		var frame: Dictionary = (_target_states[target_key] as Dictionary).get("last_applied_frame", {}) as Dictionary
		if not frame.is_empty():
			return frame.duplicate(true)
	return {}


static func begin_tick(tick_id: int = -1) -> void:
	if tick_id >= 0:
		_explicit_tick_id = tick_id
	else:
		_explicit_tick_id = -1


static func get_diagnostics(
	world_env: WorldEnvironment = null,
	sun_light: DirectionalLight3D = null
) -> Dictionary:
	var target_key: int = _resolve_target_key(world_env, sun_light)
	if target_key == 0 and _last_target_key != 0:
		target_key = _last_target_key
	if not _target_states.has(target_key):
		return {
			"schema": SCHEMA_VERSION,
			"last_writer": "",
			"last_intent_producer": "",
			"quality_tier": "High",
			"tier_locked_by_telemetry": false,
			"current_tick_id": _get_current_tick_id(),
			"frame_apply_count_per_tick": 0,
			"intent_submissions_in_tick": 0,
			"skipped_duplicate_applies": 0,
			"total_apply_count": 0,
			"global_apply_count": _global_apply_count,
			"conflicting_overwrite_count": 0,
			"tier_clobber_count": 0,
			"max_sun_dir_divergence_deg": 0.0,
		}
	var s: Dictionary = _target_states[target_key] as Dictionary
	return {
		"schema": SCHEMA_VERSION,
		"target_key": target_key,
		"last_writer": str(s["last_writer"]),
		"last_intent_producer": str(s["last_intent_producer"]),
		"quality_tier": str(s["quality_tier"]),
		"tier_locked_by_telemetry": bool(s["tier_locked_by_telemetry"]),
		"unified_aerial_active": bool(s["unified_aerial_active"]),
		"current_tick_id": int(s["current_tick_id"]),
		"frame_apply_count_per_tick": int(s["frame_apply_count_per_tick"]),
		"intent_submissions_in_tick": int(s["intent_submissions_in_tick"]),
		"skipped_duplicate_applies": int(s["skipped_duplicate_applies"]),
		"total_apply_count": int(s["total_apply_count"]),
		"global_apply_count": _global_apply_count,
		"conflicting_overwrite_count": int(s["conflicting_overwrite_count"]),
		"tier_clobber_count": int(s["tier_clobber_count"]),
		"max_sun_dir_divergence_deg": float(s["max_sun_dir_divergence_deg"]),
	}


static func clear_target_state(
	world_env: WorldEnvironment = null,
	sun_light: DirectionalLight3D = null
) -> void:
	var target_key: int = _resolve_target_key(world_env, sun_light)
	if target_key != 0 and _target_states.has(target_key):
		_target_states.erase(target_key)
	if _last_target_key == target_key:
		_last_target_key = 0


static func reset_diagnostics() -> void:
	_target_states.clear()
	_explicit_tick_id = -1
	_last_target_key = 0
	_global_apply_count = 0


# ------------------------------------------------------------------------------
# Internal Helpers
# ------------------------------------------------------------------------------

static func _get_current_tick_id() -> int:
	if _explicit_tick_id >= 0:
		return _explicit_tick_id
	return int(Engine.get_process_frames())


static func _resolve_target_key(world_env: WorldEnvironment, sun_light: DirectionalLight3D) -> int:
	if world_env != null and is_instance_valid(world_env):
		return world_env.get_instance_id()
	if sun_light != null and is_instance_valid(sun_light):
		return sun_light.get_instance_id()
	return 0


static func _ensure_target_state(target_key: int) -> Dictionary:
	if not _target_states.has(target_key):
		_target_states[target_key] = {
			"quality_tier": "High",
			"tier_locked_by_telemetry": false,
			"unified_aerial_active": true,
			"merged_intent": {
				"time_of_day_h": DEFAULT_HERO_TIME_OF_DAY_H,
				"day_phase01": DEFAULT_HERO_DAY_PHASE01,
				"sun_azimuth_degrees": DEFAULT_SUN_AZIMUTH_DEG,
				"weather_id": "clear",
				"wetness": 0.0,
				"wind_vec": Vector3(3.2, 0.0, -1.2),
				"cloud_cover": 0.18,
				"fog_bias": 0.0,
				"temperature_c": 16.0,
				"is_indoors": false,
				"anomalous_active": false,
				"anomalous_mode": "none",
				"enable_volumetric_fog": true,
				"temporal_reprojection_reset": false,
			},
			"pending_frame": {},
			"last_applied_frame": {},
			"last_frame_signature": "",
			"last_writer": "",
			"last_intent_producer": "",
			"current_tick_id": -1,
			"frame_apply_count_per_tick": 0,
			"intent_submissions_in_tick": 0,
			"skipped_duplicate_applies": 0,
			"total_apply_count": 0,
			"conflicting_overwrite_count": 0,
			"tier_clobber_count": 0,
			"max_sun_dir_divergence_deg": 0.0,
			"tick_first_sun_dir": Vector3.ZERO,
			"tick_first_tier": "",
			"_allow_tier_transition_this_apply": false,
		}
	return _target_states[target_key] as Dictionary


static func _apply_sky_material(env: Environment, sky_d: Dictionary) -> void:
	if env == null or env.sky == null:
		return
	var want_physical: bool = bool(sky_d.get("use_physical_sky", false))
	if env.sky.sky_material is PhysicalSkyMaterial or (want_physical and env.sky.sky_material == null):
		var phys: PhysicalSkyMaterial = env.sky.sky_material as PhysicalSkyMaterial
		if phys == null:
			phys = PhysicalSkyMaterial.new()
			env.sky.sky_material = phys
		phys.rayleigh_coefficient = 2.0
		phys.rayleigh_color = Color(0.30, 0.405, 0.60, 1.0)
		phys.mie_coefficient = 0.005
		phys.mie_eccentricity = 0.80
		phys.turbidity = 10.0
		phys.ground_color = sky_d.get("ground_bottom_color", Color(0.10, 0.10, 0.09, 1.0)) as Color
		phys.energy_multiplier = float(sky_d.get("energy_multiplier", 1.0))
		return

	var proc: ProceduralSkyMaterial = env.sky.sky_material as ProceduralSkyMaterial
	if proc == null:
		proc = ProceduralSkyMaterial.new()
		env.sky.sky_material = proc
	proc.sky_top_color = sky_d.get("top_color", Color(0.13, 0.30, 0.62, 1.0)) as Color
	proc.sky_horizon_color = sky_d.get("horizon_color", Color(0.95, 0.69, 0.45, 1.0)) as Color
	proc.ground_bottom_color = sky_d.get("ground_bottom_color", Color(0.11, 0.10, 0.09, 1.0)) as Color
	proc.ground_horizon_color = sky_d.get("ground_horizon_color", Color(0.42, 0.35, 0.29, 1.0)) as Color
	proc.sky_energy_multiplier = float(sky_d.get("energy_multiplier", 0.95))
	proc.sun_angle_max = float(sky_d.get("sun_angle_max", 30.0))
	proc.sun_curve = float(sky_d.get("sun_curve", 0.12))


static func _live_targets_match_frame(
	frame: Dictionary,
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment
) -> bool:
	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary
	var tm_d: Dictionary = frame.get("tonemap", {}) as Dictionary
	var fog_d: Dictionary = frame.get("fog", {}) as Dictionary
	var glow_d: Dictionary = frame.get("glow", {}) as Dictionary
	var fx_d: Dictionary = frame.get("post_fx", {}) as Dictionary

	if sun_light != null and is_instance_valid(sun_light):
		var want_rot: Vector3 = _extract_vector3(sun_d.get("rotation_degrees", Vector3.ZERO))
		if sun_light.rotation_degrees.distance_to(want_rot) > 0.005:
			return false
		if absf(sun_light.light_energy - float(sun_d.get("energy", 0.0))) > 0.001:
			return false
		if absf(sun_light.directional_shadow_max_distance - float(sun_d.get("shadow_max_distance_m", 0.0))) > 0.05:
			return false
		if sun_light.directional_shadow_mode != int(sun_d.get("shadow_mode", DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS)):
			return false

	if world_env != null and is_instance_valid(world_env):
		var env: Environment = world_env.environment
		if env == null:
			return false
		if env.tonemap_mode != int(tm_d.get("mode", get_preferred_tonemap_mode())):
			return false
		if env.fog_enabled != bool(fog_d.get("fog_enabled", false)):
			return false
		if env.volumetric_fog_enabled != bool(fog_d.get("volumetric_fog_enabled", true)):
			return false
		if absf(env.volumetric_fog_density - float(fog_d.get("volumetric_fog_density", 0.0028))) > 0.00005:
			return false
		if env.volumetric_fog_enabled and absf(env.volumetric_fog_length - float(fog_d.get("volumetric_fog_length_m", 192.0))) > 0.05:
			return false
		if absf(env.ambient_light_energy - float(amb_d.get("energy", 0.42))) > 0.001:
			return false
		if absf(env.glow_bloom - float(glow_d.get("bloom", 0.0))) > 0.001:
			return false
		if env.ssao_enabled != bool(fx_d.get("ssao_enabled", true)):
			return false
		if env.ssil_enabled != bool(fx_d.get("ssil_enabled", true)):
			return false
		if env.sdfgi_enabled != bool(fx_d.get("sdfgi_enabled", false)):
			return false
		if env.ssr_enabled != bool(fx_d.get("ssr_enabled", true)):
			return false

	return true


static func _compute_frame_signature(frame: Dictionary) -> String:
	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary
	var tm_d: Dictionary = frame.get("tonemap", {}) as Dictionary
	var fog_d: Dictionary = frame.get("fog", {}) as Dictionary
	var glow_d: Dictionary = frame.get("glow", {}) as Dictionary
	var fx_d: Dictionary = frame.get("post_fx", {}) as Dictionary
	var srot: Vector3 = _extract_vector3(sun_d.get("rotation_degrees", Vector3.ZERO))
	var scol: Color = sun_d.get("color", Color.WHITE) as Color
	return "%s|%s|rot=%.3f,%.3f|se=%.3f|sc=%.3f,%.3f,%.3f|ae=%.3f|asc=%.3f|tm=%d,%.3f|fog=%d|vf=%d,%.5f,%.1f,%.2f,%.2f|gl=%d,%.3f,%.3f|fx=%d,%d,%d,%d|sh=%.1f,%d" % [
		str(frame.get("preset_id", "")),
		str(frame.get("quality_tier", "")),
		srot.x,
		srot.y,
		float(sun_d.get("energy", 0.0)),
		scol.r,
		scol.g,
		scol.b,
		float(amb_d.get("energy", 0.0)),
		float(amb_d.get("sky_contribution", 0.0)),
		int(tm_d.get("mode", 0)),
		float(tm_d.get("exposure", 1.0)),
		1 if bool(fog_d.get("fog_enabled", false)) else 0,
		1 if bool(fog_d.get("volumetric_fog_enabled", false)) else 0,
		float(fog_d.get("volumetric_fog_density", 0.0)),
		float(fog_d.get("volumetric_fog_length_m", 0.0)),
		float(fog_d.get("volumetric_fog_anisotropy", 0.0)),
		float(fog_d.get("volumetric_fog_temporal_reprojection_amount", 0.0)),
		1 if bool(glow_d.get("enabled", false)) else 0,
		float(glow_d.get("bloom", 0.0)),
		float(glow_d.get("intensity", 0.0)),
		1 if bool(fx_d.get("ssao_enabled", false)) else 0,
		1 if bool(fx_d.get("ssil_enabled", false)) else 0,
		1 if bool(fx_d.get("sdfgi_enabled", false)) else 0,
		1 if bool(fx_d.get("ssr_enabled", false)) else 0,
		float(sun_d.get("shadow_max_distance_m", 0.0)),
		int(sun_d.get("shadow_mode", 0)),
	]


static func _angle_deg_between(a: Vector3, b: Vector3) -> float:
	if a.length_squared() <= 1e-8 or b.length_squared() <= 1e-8:
		return 0.0
	var an: Vector3 = a.normalized()
	var bn: Vector3 = b.normalized()
	return rad_to_deg(atan2(an.cross(bn).length(), clampf(an.dot(bn), -1.0, 1.0)))


static func _extract_vector3(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	return Vector3.ZERO
