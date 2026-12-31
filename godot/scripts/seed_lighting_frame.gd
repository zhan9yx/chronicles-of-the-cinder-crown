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
## - Uses native distance fog and local FogVolumes on live world targets.
##   The older aerial settings remain available to isolated calibration scenes.
## - Strictly preserves quality-tier shadow/SSAO/SSIL/SDFGI/SSR/volumetric-fog budgets
##   across subsequent weather ticks (`0` tier clobbers, `0` conflicting overwrites).

const SCHEMA_VERSION: String = "seed_lighting_frame_v1"
const SKY_CLOUD_EXPORT_SCHEMA_VERSION: String = "seed_sky_cloud_export_v1"
const CALIBRATION_SCHEMA_VERSION: String = "seed_lighting_calibration_v07_v1"
const CALIBRATION_CONFIG_PATH: String = "res://data/lighting_calibration_v07.json"
const WRITER_ID: String = "SeedLightingFrame"
const NATIVE_ATMOSPHERE_META: StringName = &"seed_native_atmosphere"
const SUN_SHADER_GLOBAL: StringName = &"seed_sun_dir"
const DEFAULT_MOON_PHASE: float = 0.68
const CINDER_CROWN_PLUME_DIR: Vector3 = Vector3(0.38, 0.16, -0.91)
static var _published_sun_direction: Vector3 = Vector3.ZERO

const CALIBRATION_PRESET_IDS: Array[String] = [
	"A_crisp_daylight",
	"B_warm_sun_cool_sky",
	"C_soft_overcast_wet_stone",
]

const ABLATION_PROFILE_IDS: Array[String] = [
	"sun_sky_base",
	"plus_shadows",
	"plus_ssao_ao",
	"plus_ssil_sdfgi_volfog",
]

const SHADOW_EXPERIMENT_IDS: Array[String] = [
	"240m",
	"420m",
	"600m",
]

const DEFAULT_PRESET_ID: String = "sundown_golden"
const DEFAULT_HERO_TIME_OF_DAY_H: float = 16.5
const DEFAULT_HERO_DAY_PHASE01: float = 0.6875
const DEFAULT_SUN_AZIMUTH_DEG: float = 235.0
const MAX_SOLAR_SIN: float = 0.85
const PRIMARY_RAINBOW_RADIUS_DEG: float = 42.0
const SECONDARY_RAINBOW_RADIUS_DEG: float = 51.0

const VOLUMETRIC_FOG_DENSITY_CLEAR_MIN: float = 0.0018
const VOLUMETRIC_FOG_DENSITY_CLEAR_MAX: float = 0.0025
const VOLUMETRIC_FOG_DENSITY_MIN: float = 0.0018
const VOLUMETRIC_FOG_DENSITY_MAX: float = 0.0085
const ASHFALL_WEATHER_CURTAIN_ASSET_ID: String = "w16_volcanic_ashfall_curtain"

## V5-14 wet-surface mirror-glaze prevention floors (non-puddle wet stone never collapses to 0.0 roughness).
const WET_SURFACE_ROUGHNESS_FLOOR: float = 0.18
const PUDDLE_WATER_ROUGHNESS_FLOOR: float = 0.06
const MAX_WET_ROUGHNESS_DROP: float = 0.30
const PUDDLE_MASK_THRESHOLD: float = 0.58

## Dual-benchmark parity constants (Teardown micro-voxel PBR + Shadows of Doubt all-weather readability).
const TEARDOWN_VOXEL_AO_LIGHT_AFFECT_MAX: float = 0.24
const TEARDOWN_VOXEL_ALBEDO_JITTER_MIN: float = 0.06
const TEARDOWN_VOXEL_ALBEDO_JITTER_MAX: float = 0.09
const TEARDOWN_VOXEL_ROUGHNESS_JITTER: float = 0.07
const OVERCAST_WINDOW_EMISSIVE_BOOST: float = 0.42
const OVERCAST_RAIN_WINDOW_EMISSIVE_BOOST: float = 0.72
const WET_NIGHT_SPECULAR_BALANCE: float = 1.24

## Six canonical dual-benchmark weather/time presets covering dry/wet day, overcast, dusk, and dry/wet night.
const DUAL_BENCHMARK_WEATHER_IDS: Array[String] = [
	"noon_clear",
	"overcast",
	"overcast_rain",
	"dusk",
	"night",
	"wet_night",
]

const DUAL_BENCHMARK_WEATHER_SPECS: Dictionary = {
	"noon_clear": {
		"weather_preset_id": "noon_clear",
		"preset_id": "noon_clear",
		"condition_id": "noon_clear",
		"time_of_day_h": 12.5,
		"weather_id": "clear",
		"cloud_cover": 0.38,
		"wetness": 0.0,
		"rain_intensity": 0.0,
		"fog_bias": 0.0,
		"overcast_window_emissive_boost": 0.0,
		"requires_no_dusk_masking": true,
	},
	"overcast": {
		"weather_preset_id": "overcast",
		"preset_id": "overcast",
		"condition_id": "overcast",
		"time_of_day_h": 13.5,
		"weather_id": "overcast",
		"cloud_cover": 0.78,
		"wetness": 0.18,
		"rain_intensity": 0.0,
		"fog_bias": 0.06,
		"overcast_window_emissive_boost": OVERCAST_WINDOW_EMISSIVE_BOOST,
		"requires_no_dusk_masking": true,
	},
	"overcast_rain": {
		"weather_preset_id": "overcast_rain",
		"preset_id": "overcast_rain",
		"condition_id": "rain",
		"time_of_day_h": 14.0,
		"weather_id": "rain",
		"cloud_cover": 0.88,
		"wetness": 0.84,
		"rain_intensity": 0.78,
		"fog_bias": 0.12,
		"overcast_window_emissive_boost": OVERCAST_RAIN_WINDOW_EMISSIVE_BOOST,
		"requires_no_dusk_masking": true,
	},
	"dusk": {
		"weather_preset_id": "dusk",
		"preset_id": "dusk",
		"condition_id": "dusk",
		"time_of_day_h": 17.5,
		"weather_id": "clear",
		"cloud_cover": 0.36,
		"wetness": 0.05,
		"rain_intensity": 0.0,
		"fog_bias": 0.04,
		"overcast_window_emissive_boost": 0.0,
		"requires_no_dusk_masking": false,
	},
	"night": {
		"weather_preset_id": "night",
		"preset_id": "night",
		"condition_id": "night",
		"time_of_day_h": 22.5,
		"weather_id": "clear",
		"cloud_cover": 0.24,
		"wetness": 0.22,
		"rain_intensity": 0.0,
		"fog_bias": 0.02,
		"overcast_window_emissive_boost": 0.0,
		"requires_no_dusk_masking": false,
	},
	"wet_night": {
		"weather_preset_id": "wet_night",
		"preset_id": "wet_night",
		"condition_id": "night",
		"time_of_day_h": 22.5,
		"weather_id": "rain",
		"cloud_cover": 0.84,
		"wetness": 0.88,
		"rain_intensity": 0.68,
		"fog_bias": 0.14,
		"overcast_window_emissive_boost": 0.0,
		"requires_no_dusk_masking": false,
	},
}

## V5-14 canonical 4 all-weather environment baselines (bright noon & overcast/rain stand on their own).
const V5_BASELINE_IDS: Array[String] = [
	"noon_clear",
	"overcast_rain",
	"dusk",
	"night",
]

const V5_BASELINE_SPECS: Dictionary = {
	"noon_clear": {
		"baseline_id": "noon_clear",
		"condition_id": "noon_clear",
		"time_of_day_h": 12.5,
		"weather_id": "clear",
		"cloud_cover": 0.38,
		"wetness": 0.0,
		"rain_intensity": 0.0,
		"fog_bias": 0.0,
		"requires_no_dusk_masking": true,
	},
	"overcast_rain": {
		"baseline_id": "overcast_rain",
		"condition_id": "rain",
		"time_of_day_h": 14.0,
		"weather_id": "rain",
		"cloud_cover": 0.88,
		"wetness": 0.84,
		"rain_intensity": 0.78,
		"fog_bias": 0.12,
		"requires_no_dusk_masking": true,
	},
	"dusk": {
		"baseline_id": "dusk",
		"condition_id": "dusk",
		"time_of_day_h": 17.5,
		"weather_id": "clear",
		"cloud_cover": 0.36,
		"wetness": 0.05,
		"rain_intensity": 0.0,
		"fog_bias": 0.04,
		"requires_no_dusk_masking": false,
	},
	"night": {
		"baseline_id": "night",
		"condition_id": "night",
		"time_of_day_h": 22.5,
		"weather_id": "clear",
		"cloud_cover": 0.24,
		"wetness": 0.22,
		"rain_intensity": 0.0,
		"fog_bias": 0.02,
		"requires_no_dusk_masking": false,
	},
}

## Six independent M1-02 all-conditions lighting presets (dawn_clear, noon_clear,
## overcast, rain, dusk, night). Noon and overcast must each reach release quality
## standalone without leaning on dusk-only contrast.
const CONDITION_PRESET_IDS: Array[String] = [
	"dawn_clear",
	"noon_clear",
	"overcast",
	"rain",
	"dusk",
	"night",
]

const LEGACY_PRESET_IDS: Array[String] = [
	"dawn_golden",
	"day_clear",
	"sundown_golden",
	"overcast",
]

const PRESET_IDS: Array[String] = CONDITION_PRESET_IDS

const QUALITY_TIERS: Array[String] = SeedQualityProfile.QUALITY_TIERS

## Stylized luminous BotW x Teardown x Shadows of Doubt AgX lighting presets for all 6
## independent conditions plus backwards-compatible legacy golden-hour aliases.
## Keeps shadows bright, airy, and cerulean-tinted (100% readable facades, eaves, doorways,
## and forest floors in broad daylight) while preserving highlight headroom & atmospheric contrast.
const STYLIZED_LIGHTING_PROFILE_ID: String = "botw_teardown_luminous_v1"

const PRESET_CONFIGS: Dictionary = {
	"dawn_clear": {
		"preset_id": "dawn_clear",
		"condition_id": "dawn_clear",
		"default_hour": 7.0,
		"default_elevation_deg": 16.5,
		"default_azimuth_deg": 106.0,
		"sun_color": Color(1.0, 0.865, 0.675, 1.0),
		"sun_energy": 2.72,
		"sun_angular_distance_deg": 0.78,
		"ambient_energy": 0.60,
		"ambient_sky_contribution": 0.86,
		"ambient_color": Color(0.44, 0.64, 0.96, 1.0),
		"sky_top_color": Color(0.20, 0.46, 0.88, 1.0),
		"sky_horizon_color": Color(1.0, 0.83, 0.67, 1.0),
		"ground_bottom_color": Color(0.28, 0.28, 0.30, 1.0),
		"ground_horizon_color": Color(0.62, 0.59, 0.58, 1.0),
		"sky_energy_multiplier": 1.16,
		"tonemap_exposure": 1.00,
		"tonemap_white": 6.2,
		"adjustment_brightness": 1.0,
		"adjustment_contrast": 1.02,
		"adjustment_saturation": 1.08,
		"volumetric_fog_density": 0.0025,
		"volumetric_fog_albedo": Color(0.95, 0.90, 0.92, 1.0),
		"volumetric_fog_anisotropy": 0.70,
		"god_ray_energy": 0.98,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.18,
		"glow_intensity": 0.32,
		"ssao_intensity_scale": 1.0,
		"wetness_default": 0.06,
		"roughness_bias": 0.0,
		"specular_scale": 1.0,
		"lantern_lift_multiplier": 1.18,
		"overcast_window_emissive_boost": 0.0,
		"window_emissive_boost": 0.24,
		"shopfront_emissive_boost": 0.30,
		"lantern_emissive_boost": 0.22,
		"fixture_light_power": 0.22,
		"fixture_volumetric_energy": 0.65,
		"requires_no_dusk_masking": false,
	},
	"noon_clear": {
		"preset_id": "noon_clear",
		"condition_id": "noon_clear",
		"default_hour": 12.5,
		"default_elevation_deg": 56.0,
		"default_azimuth_deg": 208.0,
		"sun_color": Color(1.0, 0.958, 0.865, 1.0),
		"sun_energy": 3.06,
		"sun_angular_distance_deg": 0.55,
		"ambient_energy": 0.66,
		"ambient_sky_contribution": 0.90,
		"ambient_color": Color(0.38, 0.66, 0.98, 1.0),
		"sky_top_color": Color(0.17, 0.52, 0.95, 1.0),
		"sky_horizon_color": Color(0.74, 0.89, 1.0, 1.0),
		"ground_bottom_color": Color(0.32, 0.36, 0.34, 1.0),
		"ground_horizon_color": Color(0.64, 0.70, 0.68, 1.0),
		"sky_energy_multiplier": 1.24,
		"tonemap_exposure": 1.00,
		"tonemap_white": 6.4,
		"adjustment_brightness": 1.0,
		"adjustment_contrast": 1.02,
		"adjustment_saturation": 1.09,
		"volumetric_fog_density": 0.0019,
		"volumetric_fog_albedo": Color(0.86, 0.92, 0.99, 1.0),
		"volumetric_fog_anisotropy": 0.58,
		"god_ray_energy": 0.82,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.22,
		"glow_intensity": 0.28,
		"ssao_intensity_scale": 0.94,
		"wetness_default": 0.0,
		"roughness_bias": 0.0,
		"specular_scale": 1.0,
		"lantern_lift_multiplier": 0.0,
		"overcast_window_emissive_boost": 0.0,
		"window_emissive_boost": 0.10,
		"shopfront_emissive_boost": 0.14,
		"lantern_emissive_boost": 0.0,
		"fixture_light_power": 0.0,
		"fixture_volumetric_energy": 0.0,
		"requires_no_dusk_masking": true,
	},
	"overcast": {
		"preset_id": "overcast",
		"condition_id": "overcast",
		"default_hour": 13.5,
		"default_elevation_deg": 38.0,
		"default_azimuth_deg": 220.0,
		"sun_color": Color(0.89, 0.94, 1.0, 1.0),
		"sun_energy": 1.42,
		"sun_angular_distance_deg": 2.2,
		"ambient_energy": 0.80,
		"ambient_sky_contribution": 0.90,
		"ambient_color": Color(0.60, 0.70, 0.84, 1.0),
		"sky_top_color": Color(0.49, 0.59, 0.72, 1.0),
		"sky_horizon_color": Color(0.79, 0.85, 0.92, 1.0),
		"ground_bottom_color": Color(0.32, 0.35, 0.38, 1.0),
		"ground_horizon_color": Color(0.62, 0.67, 0.72, 1.0),
		"sky_energy_multiplier": 1.22,
		"tonemap_exposure": 1.01,
		"tonemap_white": 5.8,
		"adjustment_brightness": 1.0,
		"adjustment_contrast": 1.02,
		"adjustment_saturation": 1.01,
		"volumetric_fog_density": 0.0030,
		"volumetric_fog_albedo": Color(0.84, 0.89, 0.95, 1.0),
		"volumetric_fog_anisotropy": 0.48,
		"god_ray_energy": 0.50,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.20,
		"glow_intensity": 0.28,
		"ssao_intensity_scale": 1.12,
		"wetness_default": 0.18,
		"roughness_bias": -0.06,
		"specular_scale": 1.08,
		"lantern_lift_multiplier": 0.35,
		"overcast_window_emissive_boost": OVERCAST_WINDOW_EMISSIVE_BOOST,
		"window_emissive_boost": OVERCAST_WINDOW_EMISSIVE_BOOST,
		"shopfront_emissive_boost": 0.58,
		"lantern_emissive_boost": 0.26,
		"fixture_light_power": 0.26,
		"fixture_volumetric_energy": 0.70,
		"requires_no_dusk_masking": true,
	},
	"rain": {
		"preset_id": "rain",
		"condition_id": "rain",
		"default_hour": 14.5,
		"default_elevation_deg": 32.0,
		"default_azimuth_deg": 228.0,
		"sun_color": Color(0.79, 0.88, 0.99, 1.0),
		"sun_energy": 0.96,
		"sun_angular_distance_deg": 2.8,
		"ambient_energy": 0.68,
		"ambient_sky_contribution": 0.88,
		"ambient_color": Color(0.49, 0.61, 0.79, 1.0),
		"sky_top_color": Color(0.36, 0.46, 0.61, 1.0),
		"sky_horizon_color": Color(0.64, 0.72, 0.82, 1.0),
		"ground_bottom_color": Color(0.25, 0.29, 0.35, 1.0),
		"ground_horizon_color": Color(0.52, 0.58, 0.67, 1.0),
		"sky_energy_multiplier": 1.04,
		"tonemap_exposure": 1.01,
		"tonemap_white": 5.4,
		"adjustment_brightness": 1.00,
		"adjustment_contrast": 1.03,
		"adjustment_saturation": 0.99,
		"volumetric_fog_density": 0.0050,
		"volumetric_fog_albedo": Color(0.76, 0.83, 0.91, 1.0),
		"volumetric_fog_anisotropy": 0.44,
		"god_ray_energy": 0.35,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.16,
		"glow_intensity": 0.34,
		"ssao_intensity_scale": 1.10,
		"wetness_default": 0.85,
		"roughness_bias": -0.28,
		"specular_scale": 1.40,
		"lantern_lift_multiplier": 0.96,
		"overcast_window_emissive_boost": OVERCAST_RAIN_WINDOW_EMISSIVE_BOOST,
		"window_emissive_boost": OVERCAST_RAIN_WINDOW_EMISSIVE_BOOST,
		"shopfront_emissive_boost": 0.88,
		"lantern_emissive_boost": 0.78,
		"fixture_light_power": 0.74,
		"fixture_volumetric_energy": 0.90,
		"requires_no_dusk_masking": true,
	},
	"overcast_rain": {
		"preset_id": "overcast_rain",
		"condition_id": "rain",
		"default_hour": 14.0,
		"default_elevation_deg": 33.0,
		"default_azimuth_deg": 226.0,
		"sun_color": Color(0.80, 0.89, 0.99, 1.0),
		"sun_energy": 0.98,
		"sun_angular_distance_deg": 2.7,
		"ambient_energy": 0.70,
		"ambient_sky_contribution": 0.88,
		"ambient_color": Color(0.50, 0.62, 0.80, 1.0),
		"sky_top_color": Color(0.37, 0.47, 0.62, 1.0),
		"sky_horizon_color": Color(0.66, 0.74, 0.84, 1.0),
		"ground_bottom_color": Color(0.26, 0.30, 0.36, 1.0),
		"ground_horizon_color": Color(0.53, 0.59, 0.68, 1.0),
		"sky_energy_multiplier": 1.06,
		"tonemap_exposure": 1.01,
		"tonemap_white": 5.4,
		"adjustment_brightness": 1.00,
		"adjustment_contrast": 1.03,
		"adjustment_saturation": 0.99,
		"volumetric_fog_density": 0.0048,
		"volumetric_fog_albedo": Color(0.78, 0.84, 0.92, 1.0),
		"volumetric_fog_anisotropy": 0.45,
		"god_ray_energy": 0.36,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.16,
		"glow_intensity": 0.34,
		"ssao_intensity_scale": 1.12,
		"wetness_default": 0.84,
		"roughness_bias": -0.26,
		"specular_scale": 1.36,
		"lantern_lift_multiplier": 0.96,
		"overcast_window_emissive_boost": OVERCAST_RAIN_WINDOW_EMISSIVE_BOOST,
		"window_emissive_boost": OVERCAST_RAIN_WINDOW_EMISSIVE_BOOST,
		"shopfront_emissive_boost": 0.88,
		"lantern_emissive_boost": 0.78,
		"fixture_light_power": 0.74,
		"fixture_volumetric_energy": 0.90,
		"requires_no_dusk_masking": true,
	},
	"dusk": {
		"preset_id": "dusk",
		"condition_id": "dusk",
		"default_hour": 17.85,
		"default_elevation_deg": 14.0,
		"default_azimuth_deg": 252.0,
		"sun_color": Color(1.0, 0.775, 0.490, 1.0),
		"sun_energy": 2.40,
		"sun_angular_distance_deg": 0.92,
		"ambient_energy": 0.50,
		"ambient_sky_contribution": 0.82,
		"ambient_color": Color(0.40, 0.50, 0.88, 1.0),
		"sky_top_color": Color(0.20, 0.31, 0.66, 1.0),
		"sky_horizon_color": Color(0.99, 0.68, 0.43, 1.0),
		"ground_bottom_color": Color(0.25, 0.24, 0.29, 1.0),
		"ground_horizon_color": Color(0.56, 0.48, 0.48, 1.0),
		"sky_energy_multiplier": 1.06,
		"tonemap_exposure": 1.02,
		"tonemap_white": 6.0,
		"adjustment_brightness": 1.0,
		"adjustment_contrast": 1.04,
		"adjustment_saturation": 1.08,
		"volumetric_fog_density": 0.0026,
		"volumetric_fog_albedo": Color(0.90, 0.82, 0.80, 1.0),
		"volumetric_fog_anisotropy": 0.72,
		"god_ray_energy": 1.0,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.15,
		"glow_intensity": 0.35,
		"ssao_intensity_scale": 0.96,
		"wetness_default": 0.05,
		"roughness_bias": 0.0,
		"specular_scale": 1.0,
		"lantern_lift_multiplier": 1.35,
		"overcast_window_emissive_boost": 0.0,
		"window_emissive_boost": 0.84,
		"shopfront_emissive_boost": 0.92,
		"lantern_emissive_boost": 0.90,
		"fixture_light_power": 0.80,
		"fixture_volumetric_energy": 0.84,
		"requires_no_dusk_masking": false,
	},
	"night": {
		"preset_id": "night",
		"condition_id": "night",
		"default_hour": 22.5,
		"default_elevation_deg": -32.0,
		"default_azimuth_deg": 215.0,
		"sun_color": Color(0.60, 0.74, 0.98, 1.0),
		"sun_energy": 0.33,
		"sun_angular_distance_deg": 0.70,
		"ambient_energy": 0.195,
		"ambient_sky_contribution": 0.68,
		"ambient_color": Color(0.22, 0.32, 0.56, 1.0),
		"sky_top_color": Color(0.042, 0.078, 0.185, 1.0),
		"sky_horizon_color": Color(0.115, 0.180, 0.335, 1.0),
		"ground_bottom_color": Color(0.078, 0.105, 0.175, 1.0),
		"ground_horizon_color": Color(0.120, 0.165, 0.275, 1.0),
		"sky_energy_multiplier": 0.56,
		"tonemap_exposure": 1.01,
		"tonemap_white": 5.0,
		"adjustment_brightness": 1.00,
		"adjustment_contrast": 1.04,
		"adjustment_saturation": 1.06,
		"volumetric_fog_density": 0.0024,
		"volumetric_fog_albedo": Color(0.22, 0.31, 0.50, 1.0),
		"volumetric_fog_anisotropy": 0.50,
		"god_ray_energy": 0.42,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.12,
		"glow_intensity": 0.41,
		"ssao_intensity_scale": 0.95,
		"wetness_default": 0.24,
		"roughness_bias": 0.0,
		"specular_scale": 1.15,
		"lantern_lift_multiplier": 2.45,
		"overcast_window_emissive_boost": 0.0,
		"window_emissive_boost": 1.16,
		"shopfront_emissive_boost": 1.22,
		"lantern_emissive_boost": 1.26,
		"fixture_light_power": 1.0,
		"fixture_volumetric_energy": 0.92,
		"requires_no_dusk_masking": false,
	},
	"wet_night": {
		"preset_id": "wet_night",
		"condition_id": "night",
		"default_hour": 22.5,
		"default_elevation_deg": -34.0,
		"default_azimuth_deg": 215.0,
		"sun_color": Color(0.58, 0.73, 0.98, 1.0),
		"sun_energy": 0.31,
		"sun_angular_distance_deg": 1.4,
		"ambient_energy": 0.24,
		"ambient_sky_contribution": 0.70,
		"ambient_color": Color(0.24, 0.35, 0.56, 1.0),
		"sky_top_color": Color(0.058, 0.102, 0.225, 1.0),
		"sky_horizon_color": Color(0.155, 0.230, 0.375, 1.0),
		"ground_bottom_color": Color(0.095, 0.125, 0.195, 1.0),
		"ground_horizon_color": Color(0.155, 0.205, 0.310, 1.0),
		"sky_energy_multiplier": 0.58,
		"tonemap_exposure": 1.01,
		"tonemap_white": 5.0,
		"adjustment_brightness": 1.00,
		"adjustment_contrast": 1.04,
		"adjustment_saturation": 1.03,
		"volumetric_fog_density": 0.0044,
		"volumetric_fog_albedo": Color(0.28, 0.37, 0.54, 1.0),
		"volumetric_fog_anisotropy": 0.56,
		"god_ray_energy": 0.36,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.12,
		"glow_intensity": 0.41,
		"ssao_intensity_scale": 1.04,
		"wetness_default": 0.88,
		"roughness_bias": -0.26,
		"specular_scale": WET_NIGHT_SPECULAR_BALANCE,
		"lantern_lift_multiplier": 2.15,
		"overcast_window_emissive_boost": 0.0,
		"window_emissive_boost": 1.22,
		"shopfront_emissive_boost": 1.32,
		"lantern_emissive_boost": 1.36,
		"fixture_light_power": 1.0,
		"fixture_volumetric_energy": 1.04,
		"requires_no_dusk_masking": false,
	},
	# Legacy aliases preserved for backwards-compatibility with v0.6 / v0.7 callers
	"dawn_golden": {
		"preset_id": "dawn_golden",
		"condition_id": "dawn_clear",
		"default_hour": 7.5,
		"default_elevation_deg": 19.5,
		"default_azimuth_deg": DEFAULT_SUN_AZIMUTH_DEG,
		"sun_color": Color(1.0, 0.851, 0.651, 1.0),
		"sun_energy": 2.55,
		"sun_angular_distance_deg": 0.8,
		"ambient_energy": 0.42,
		"ambient_sky_contribution": 0.72,
		"ambient_color": Color(0.48, 0.66, 0.94, 1.0),
		"sky_top_color": Color(0.20, 0.44, 0.82, 1.0),
		"sky_horizon_color": Color(0.98, 0.80, 0.62, 1.0),
		"ground_bottom_color": Color(0.24, 0.24, 0.23, 1.0),
		"ground_horizon_color": Color(0.56, 0.52, 0.48, 1.0),
		"sky_energy_multiplier": 1.12,
		"tonemap_exposure": 1.00,
		"tonemap_white": 6.0,
		"adjustment_brightness": 1.0,
		"adjustment_contrast": 1.08,
		"adjustment_saturation": 1.05,
		"volumetric_fog_density": 0.0024,
		"volumetric_fog_albedo": Color(0.90, 0.91, 0.94, 1.0),
		"volumetric_fog_anisotropy": 0.70,
		"god_ray_energy": 1.0,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.15,
		"glow_intensity": 0.35,
		"ssao_intensity_scale": 1.0,
		"wetness_default": 0.0,
		"roughness_bias": 0.0,
		"specular_scale": 1.0,
		"lantern_lift_multiplier": 1.15,
	},
	"day_clear": {
		"preset_id": "day_clear",
		"condition_id": "noon_clear",
		"default_hour": 11.5,
		"default_elevation_deg": 46.0,
		"default_azimuth_deg": DEFAULT_SUN_AZIMUTH_DEG,
		"sun_color": Color(1.0, 0.955, 0.865, 1.0),
		"sun_energy": 2.95,
		"sun_angular_distance_deg": 0.60,
		"ambient_energy": 0.62,
		"ambient_sky_contribution": 0.88,
		"ambient_color": Color(0.40, 0.67, 0.97, 1.0),
		"sky_top_color": Color(0.18, 0.51, 0.93, 1.0),
		"sky_horizon_color": Color(0.75, 0.89, 0.99, 1.0),
		"ground_bottom_color": Color(0.31, 0.35, 0.33, 1.0),
		"ground_horizon_color": Color(0.62, 0.68, 0.66, 1.0),
		"sky_energy_multiplier": 1.20,
		"tonemap_exposure": 1.00,
		"tonemap_white": 6.3,
		"adjustment_brightness": 1.0,
		"adjustment_contrast": 1.02,
		"adjustment_saturation": 1.08,
		"volumetric_fog_density": 0.0020,
		"volumetric_fog_albedo": Color(0.86, 0.92, 0.98, 1.0),
		"volumetric_fog_anisotropy": 0.60,
		"god_ray_energy": 0.85,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.15,
		"glow_intensity": 0.35,
		"ssao_intensity_scale": 0.94,
		"wetness_default": 0.0,
		"roughness_bias": 0.0,
		"specular_scale": 1.0,
		"lantern_lift_multiplier": 0.0,
	},
	"sundown_golden": {
		"preset_id": "sundown_golden",
		"condition_id": "dusk",
		"default_hour": 16.5,
		"default_elevation_deg": 19.0,
		"default_azimuth_deg": DEFAULT_SUN_AZIMUTH_DEG,
		"sun_color": Color(1.0, 0.851, 0.651, 1.0),
		"sun_energy": 2.60,
		"sun_angular_distance_deg": 0.8,
		"ambient_energy": 0.42,
		"ambient_sky_contribution": 0.72,
		"ambient_color": Color(0.44, 0.62, 0.92, 1.0),
		"sky_top_color": Color(0.18, 0.38, 0.76, 1.0),
		"sky_horizon_color": Color(0.98, 0.74, 0.50, 1.0),
		"ground_bottom_color": Color(0.24, 0.22, 0.21, 1.0),
		"ground_horizon_color": Color(0.55, 0.47, 0.42, 1.0),
		"sky_energy_multiplier": 1.08,
		"tonemap_exposure": 1.01,
		"tonemap_white": 6.0,
		"adjustment_brightness": 1.0,
		"adjustment_contrast": 1.08,
		"adjustment_saturation": 1.05,
		"volumetric_fog_density": 0.0024,
		"volumetric_fog_albedo": Color(0.91, 0.87, 0.85, 1.0),
		"volumetric_fog_anisotropy": 0.70,
		"god_ray_energy": 1.0,
		"glow_bloom": 0.0,
		"glow_hdr_threshold": 1.15,
		"glow_intensity": 0.35,
		"ssao_intensity_scale": 1.0,
		"wetness_default": 0.0,
		"roughness_bias": 0.0,
		"specular_scale": 1.0,
		"lantern_lift_multiplier": 1.20,
	},
}

## Single authoritative 4-tier lighting/environment profiles (delegated to SeedQualityProfile).
## Eliminates all multi-table contradictions across SeedVisualBudget and SeedPerfTelemetryV2.
const TIER_LIGHTING_PROFILES: Dictionary = SeedQualityProfile.TIER_PROFILES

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

# Minimum sun-angle delta (deg) required to push routine ToD lighting updates when all non-sun fields match.
const MIN_SUN_ANGLE_DELTA_DEG: float = 0.08

# Static instance-ID keyed registry (strictly stores plain data; NEVER strong Node/Resource refs).
static var _target_states: Dictionary = {}
static var _explicit_tick_id: int = -1
static var _last_target_key: int = 0
static var _global_apply_count: int = 0
static var _calibration_config_cache: Dictionary = {}
static var _calibration_config_cache_path: String = ""
static var _last_sun_light_ref: WeakRef = null
static var _last_world_env_ref: WeakRef = null
static var _last_env_root_ref: WeakRef = null
static var _hw_directional_atlas_size: int = -1
static var _hw_directional_atlas_16_bits: bool = false
static var _hw_directional_atlas_initialized: bool = false
static var _hw_soft_shadow_quality: int = -1
# Static profile request stack keyed by target_key (0 = global/unbound, >0 = bound target id)
static var _static_profile_requests: Dictionary = {}


static func _get_peeper_config() -> Dictionary:
	return SeedWorldgenConfig.get_section("lighting_peeper")


static func _parse_glow_blend_mode(raw: Variant) -> int:
	if raw is int:
		return int(raw)
	var s: String = str(raw).strip_edges().to_lower()
	match s:
		"screen":
			return Environment.GLOW_BLEND_MODE_SCREEN
		"softlight", "soft_light":
			return Environment.GLOW_BLEND_MODE_SOFTLIGHT
		"additive", "add":
			return Environment.GLOW_BLEND_MODE_ADDITIVE
		"replace":
			return Environment.GLOW_BLEND_MODE_REPLACE
		_:
			return Environment.GLOW_BLEND_MODE_SCREEN


static func clear_static_cache() -> void:
	_target_states.clear()
	_static_profile_requests.clear()
	_calibration_config_cache.clear()
	_calibration_config_cache_path = ""
	_last_sun_light_ref = null
	_last_world_env_ref = null
	_last_env_root_ref = null

# Instance weak bindings for `capture_effective_lighting_state()` and calibrated application
# (strictly WeakRef, NEVER strong Node/Resource references -> 0 orphan leaks).
var _bound_sun_ref: WeakRef = null
var _bound_env_ref: WeakRef = null
var _bound_root_ref: WeakRef = null
var _bound_viewport_ref: WeakRef = null
var _bound_target_key: int = 0


# ------------------------------------------------------------------------------
# Public Static Utility & Configuration Queries
# ------------------------------------------------------------------------------

static func normalize_quality_tier(tier: String) -> String:
	return SeedQualityProfile.normalize_quality_tier(tier)


static func get_condition_preset_names() -> Array[String]:
	return CONDITION_PRESET_IDS.duplicate()


static func get_v5_baseline_names() -> Array[String]:
	return V5_BASELINE_IDS.duplicate()


static func normalize_v5_baseline_id(raw_id: String) -> String:
	var clean: String = raw_id.strip_edges().to_lower()
	match clean:
		"noon_clear", "bright_noon", "clear_noon", "day_clear", "noon", "midday", "day", "dawn_clear":
			return "noon_clear"
		"overcast_rain", "overcast", "rain", "wet_overcast", "cloudy", "storm", "drizzle":
			return "overcast_rain"
		"dusk", "golden_dusk", "sundown_golden", "sunset", "evening", "twilight":
			return "dusk"
		"night", "night_lanterns", "midnight", "nocturnal":
			return "night"
		_:
			return "noon_clear"


static func resolve_v5_baseline_frame(
	baseline_id: String,
	quality_tier: String = "High",
	overrides: Dictionary = {}
) -> Dictionary:
	var norm_id: String = normalize_v5_baseline_id(baseline_id)
	var spec: Dictionary = (V5_BASELINE_SPECS[norm_id] as Dictionary).duplicate(true)
	var condition_id: String = str(spec["condition_id"])
	if norm_id == "overcast_rain" and overrides.has("rain_intensity") and float(overrides["rain_intensity"]) <= 0.10:
		condition_id = "overcast"
	var clock_state: Dictionary = {
		"condition_id": condition_id,
		"time_of_day_h": float(overrides.get("time_of_day_h", spec["time_of_day_h"])),
	}
	if overrides.has("sun_azimuth_degrees"):
		clock_state["sun_azimuth_degrees"] = float(overrides["sun_azimuth_degrees"])
	var weather_state: Dictionary = {
		"weather_id": str(overrides.get("weather_id", "overcast" if condition_id == "overcast" else spec["weather_id"])),
		"cloud_cover": float(overrides.get("cloud_cover", spec["cloud_cover"])),
		"wetness": float(overrides.get("wetness", 0.22 if condition_id == "overcast" else spec["wetness"])),
		"rain_intensity": float(overrides.get("rain_intensity", 0.0 if condition_id == "overcast" else spec["rain_intensity"])),
		"fog_bias": float(overrides.get("fog_bias", spec["fog_bias"])),
	}
	var biome_atmo: Dictionary = (overrides.get("biome_atmo", {"biome_id": "temperate_coastal"}) as Dictionary).duplicate(true)
	var interior_exposure: Dictionary = (overrides.get("interior_exposure", {"is_indoors": false}) as Dictionary).duplicate(true)
	var opts: Dictionary = {
		"use_preset_sun_elevation": not overrides.has("solar_elevation_rad"),
		"unified_aerial_active": bool(overrides.get("unified_aerial_active", true)),
	}
	if overrides.has("sdfgi_mode"):
		opts["sdfgi_mode"] = overrides["sdfgi_mode"]
	if overrides.has("scaling_3d_scale"):
		opts["scaling_3d_scale"] = float(overrides["scaling_3d_scale"])
	var frame: Dictionary = resolve_all_conditions_frame(
		quality_tier,
		clock_state,
		weather_state,
		biome_atmo,
		interior_exposure,
		opts
	)
	frame["v5_baseline_id"] = norm_id
	frame["frame_signature"] = _compute_frame_signature(frame)
	return frame


static func get_dual_benchmark_weather_names() -> Array[String]:
	return DUAL_BENCHMARK_WEATHER_IDS.duplicate()


static func normalize_dual_benchmark_weather_id(raw_id: String) -> String:
	var clean: String = raw_id.strip_edges().to_lower()
	match clean:
		"noon_clear", "bright_noon", "clear_noon", "day_clear", "noon", "midday", "day", "clear", "dawn_clear":
			return "noon_clear"
		"overcast", "cloudy", "dry_overcast":
			return "overcast"
		"overcast_rain", "rain", "wet_overcast", "storm", "drizzle", "rainstorm":
			return "overcast_rain"
		"dusk", "golden_dusk", "sundown_golden", "sunset", "evening", "twilight":
			return "dusk"
		"wet_night", "rain_night", "rainy_night", "wet_night_storm", "storm_night":
			return "wet_night"
		"night", "night_lanterns", "midnight", "nocturnal":
			return "night"
		_:
			return "noon_clear"


## Resolves any of the 6 dual-benchmark weather/time presets (`noon_clear`, `overcast`,
## `overcast_rain`, `dusk`, `night`, `wet_night`) with strict Teardown + Shadows of Doubt
## parity guarantees (independent noon/overcast readability, wet roughness floors,
## overcast daytime window glow lift, and balanced wet-night streetlamp specular).
static func resolve_dual_benchmark_frame(
	weather_preset_id: String,
	quality_tier: String = "High",
	overrides: Dictionary = {}
) -> Dictionary:
	var norm_id: String = normalize_dual_benchmark_weather_id(weather_preset_id)
	var spec: Dictionary = (DUAL_BENCHMARK_WEATHER_SPECS[norm_id] as Dictionary).duplicate(true)
	var clock_state: Dictionary = {
		"condition_id": str(spec["condition_id"]),
		"time_of_day_h": float(overrides.get("time_of_day_h", spec["time_of_day_h"])),
	}
	if overrides.has("sun_azimuth_degrees"):
		clock_state["sun_azimuth_degrees"] = float(overrides["sun_azimuth_degrees"])
	var weather_state: Dictionary = {
		"preset": str(spec["preset_id"]),
		"weather_id": str(overrides.get("weather_id", spec["weather_id"])),
		"cloud_cover": float(overrides.get("cloud_cover", spec["cloud_cover"])),
		"wetness": float(overrides.get("wetness", spec["wetness"])),
		"rain_intensity": float(overrides.get("rain_intensity", spec["rain_intensity"])),
		"fog_bias": float(overrides.get("fog_bias", spec["fog_bias"])),
	}
	var biome_atmo: Dictionary = (overrides.get("biome_atmo", {"biome_id": "temperate_coastal"}) as Dictionary).duplicate(true)
	var interior_exposure: Dictionary = (overrides.get("interior_exposure", {"is_indoors": false}) as Dictionary).duplicate(true)
	var opts: Dictionary = {
		"preset": str(spec["preset_id"]),
		"use_preset_sun_elevation": not overrides.has("solar_elevation_rad"),
		"unified_aerial_active": bool(overrides.get("unified_aerial_active", true)),
	}
	if overrides.has("sdfgi_mode"):
		opts["sdfgi_mode"] = overrides["sdfgi_mode"]
	if overrides.has("scaling_3d_scale"):
		opts["scaling_3d_scale"] = float(overrides["scaling_3d_scale"])
	var frame: Dictionary = resolve_all_conditions_frame(
		quality_tier,
		clock_state,
		weather_state,
		biome_atmo,
		interior_exposure,
		opts
	)
	frame["dual_benchmark_weather_id"] = norm_id
	frame["frame_signature"] = _compute_frame_signature(frame)
	return frame


## Authoritative all-weather emissive boost profile consumed by capital masterplan
## streetlamps, shopfronts, and windows across all 6 weather/time presets.
static func get_all_weather_emissive_profile(
	preset_or_condition_id: String,
	weather_state: Dictionary = {}
) -> Dictionary:
	var norm_id: String = normalize_dual_benchmark_weather_id(preset_or_condition_id)
	var cfg: Dictionary = get_preset_config(norm_id)
	var cloud_cover: float = clampf(float(weather_state.get("cloud_cover", 0.78 if norm_id == "overcast" else (0.88 if norm_id in ["overcast_rain", "wet_night"] else 0.16))), 0.0, 1.0)
	var rain_01: float = clampf(float(weather_state.get("rain_intensity", 0.78 if norm_id == "overcast_rain" else (0.68 if norm_id == "wet_night" else 0.0))), 0.0, 1.0)
	var overcast_win: float = float(cfg.get("overcast_window_emissive_boost", 0.0))
	if norm_id == "overcast":
		overcast_win = clampf(OVERCAST_WINDOW_EMISSIVE_BOOST * lerpf(0.85, 1.15, cloud_cover), 0.32, 0.56)
	elif norm_id == "overcast_rain":
		overcast_win = clampf(OVERCAST_RAIN_WINDOW_EMISSIVE_BOOST * lerpf(0.90, 1.12, rain_01), 0.58, 0.85)
	return {
		"weather_preset_id": norm_id,
		"preset_id": str(cfg.get("preset_id", norm_id)),
		"overcast_window_emissive_boost": snappedf(overcast_win, 0.001),
		"window_emissive_boost": snappedf(maxf(float(cfg.get("window_emissive_boost", 0.10)), overcast_win), 0.001),
		"shopfront_emissive_boost": snappedf(float(cfg.get("shopfront_emissive_boost", 0.14)), 0.001),
		"lantern_emissive_boost": snappedf(float(cfg.get("lantern_emissive_boost", 0.0)), 0.001),
		"fixture_light_power": snappedf(float(cfg.get("fixture_light_power", 0.0)), 0.001),
		"fixture_volumetric_energy": snappedf(float(cfg.get("fixture_volumetric_energy", 0.0)), 0.001),
		"lantern_lift_multiplier": snappedf(float(cfg.get("lantern_lift_multiplier", 1.0)), 0.001),
		"wet_night_specular_balance": snappedf(WET_NIGHT_SPECULAR_BALANCE if norm_id == "wet_night" else float(cfg.get("specular_scale", 1.0)), 0.001),
	}


## Evaluates physically bounded wet-surface roughness with strict roughness floor
## and puddle-mask modulation (prevents uniform 0.0 mirror-glaze across wet streets).
static func evaluate_wet_surface_roughness(
	base_roughness: float,
	wetness_01: float,
	puddle_mask_01: float,
	surface_cal: Dictionary = {}
) -> Dictionary:
	var base_r: float = clampf(base_roughness, 0.05, 1.0)
	var wet_t: float = clampf(wetness_01, 0.0, 1.0)
	var puddle_m: float = clampf(puddle_mask_01, 0.0, 1.0)
	var roughness_floor: float = maxf(float(surface_cal.get("roughness_floor", WET_SURFACE_ROUGHNESS_FLOOR)), 0.14)
	var puddle_floor: float = maxf(float(surface_cal.get("puddle_roughness_floor", PUDDLE_WATER_ROUGHNESS_FLOOR)), 0.05)
	var raw_bias: float = clampf(float(surface_cal.get("material_roughness_bias", -0.26 * wet_t)), -MAX_WET_ROUGHNESS_DROP, 0.25)
	var puddle_thresh: float = clampf(float(surface_cal.get("puddle_mask_threshold", PUDDLE_MASK_THRESHOLD)), 0.25, 0.90)
	var puddle_strength: float = clampf(float(surface_cal.get("puddle_mask_strength", 0.85 * wet_t)), 0.0, 0.90)
	var damp_r: float = clampf(base_r + raw_bias * wet_t, roughness_floor, 1.0)
	var puddle_weight: float = smoothstep(puddle_thresh, 1.0, puddle_m) * wet_t * puddle_strength
	var effective_r: float = clampf(lerpf(damp_r, puddle_floor, puddle_weight), puddle_floor, 1.0)
	var mirror_glaze: bool = (damp_r < roughness_floor - 0.0001) or (effective_r < puddle_floor - 0.0001)
	return {
		"base_roughness": snappedf(base_r, 0.0001),
		"damp_roughness": snappedf(damp_r, 0.0001),
		"effective_roughness": snappedf(effective_r, 0.0001),
		"puddle_weight": snappedf(puddle_weight, 0.0001),
		"roughness_floor": snappedf(roughness_floor, 0.0001),
		"puddle_roughness_floor": snappedf(puddle_floor, 0.0001),
		"mirror_glaze_detected": mirror_glaze,
	}


static func get_published_sun_direction() -> Vector3:
	if _published_sun_direction.is_finite() and _published_sun_direction.length_squared() > 1e-8:
		return _published_sun_direction.normalized()
	var setting_key: String = "shader_globals/" + String(SUN_SHADER_GLOBAL)
	if ProjectSettings.has_setting(setting_key):
		var raw_cfg: Variant = ProjectSettings.get_setting(setting_key)
		var fallback_v: Variant = raw_cfg.get("value", Vector3.ZERO) if raw_cfg is Dictionary else raw_cfg
		if fallback_v is Vector3 and (fallback_v as Vector3).is_finite() and (fallback_v as Vector3).length_squared() > 1e-8:
			return (fallback_v as Vector3).normalized()
	return Vector3.ZERO


static func normalize_condition_id(raw_id: String) -> String:
	var clean: String = raw_id.strip_edges().to_lower()
	match clean:
		"dawn_clear", "dawn_golden", "dawn", "morning":
			return "dawn_clear"
		"noon_clear", "day_clear", "noon", "midday", "day", "bright_noon":
			return "noon_clear"
		"overcast", "cloudy":
			return "overcast"
		"rain", "overcast_rain", "storm", "drizzle", "rainstorm", "thunderstorm":
			return "rain"
		"dusk", "sundown_golden", "sunset", "evening":
			return "dusk"
		"night", "wet_night", "rainy_night", "rain_night", "storm_night", "midnight", "nocturnal":
			return "night"
		_:
			return ""


static func get_condition_preset_config(condition_id: String) -> Dictionary:
	var norm: String = normalize_condition_id(condition_id)
	if not norm.is_empty() and PRESET_CONFIGS.has(norm):
		return (PRESET_CONFIGS[norm] as Dictionary).duplicate(true)
	return (PRESET_CONFIGS["noon_clear"] as Dictionary).duplicate(true)


static func get_preset_names() -> Array[String]:
	return PRESET_IDS.duplicate()


static func get_preset_config(preset_id: String) -> Dictionary:
	var key: String = preset_id.strip_edges().to_lower()
	if PRESET_CONFIGS.has(key):
		return (PRESET_CONFIGS[key] as Dictionary).duplicate(true)
	var cond: String = normalize_condition_id(key)
	if not cond.is_empty() and PRESET_CONFIGS.has(cond):
		return (PRESET_CONFIGS[cond] as Dictionary).duplicate(true)
	return (PRESET_CONFIGS[DEFAULT_PRESET_ID] as Dictionary).duplicate(true)


static func get_tier_lighting_profile(quality_tier: String, options: Dictionary = {}) -> Dictionary:
	return SeedQualityProfile.get_profile(quality_tier, options)


static func get_preferred_tonemap_mode() -> int:
	return SeedQualityProfile.get_preferred_tonemap_mode()


static func get_tonemap_mode_name(mode: int) -> String:
	return SeedQualityProfile.get_tonemap_mode_name(mode)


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


static func enable_native_atmosphere(world_env: WorldEnvironment) -> void:
	if not is_instance_valid(world_env) or uses_native_atmosphere(world_env):
		return
	# Scene instances can share their authored resources until the runtime starts writing them.
	if world_env.environment != null:
		var environment: Environment = world_env.environment.duplicate() as Environment
		if environment.sky != null:
			environment.sky = environment.sky.duplicate() as Sky
			if environment.sky.sky_material is PhysicalSkyMaterial:
				environment.sky.sky_material = environment.sky.sky_material.duplicate() as Material
		world_env.environment = environment
	world_env.set_meta(NATIVE_ATMOSPHERE_META, true)
	SeedAerialCompositor.detach_from_environment(world_env)


static func uses_native_atmosphere(world_env: WorldEnvironment) -> bool:
	return is_instance_valid(world_env) and bool(world_env.get_meta(NATIVE_ATMOSPHERE_META, false))


## Direction from the ground to the light. DirectionalLight3D rays travel along -Z.
static func get_effective_sun_direction(sun_light: DirectionalLight3D) -> Vector3:
	if not is_instance_valid(sun_light):
		return Vector3.ZERO
	var transform: Transform3D = sun_light.global_transform if sun_light.is_inside_tree() else sun_light.transform
	return transform.basis.z.normalized()


## Publishes the actual light pose and reads fog ownership without walking scene materials.
static func sync_effective_atmosphere(world_env: WorldEnvironment, sun_light: DirectionalLight3D) -> Dictionary:
	var direction: Vector3 = get_effective_sun_direction(sun_light) if is_instance_valid(sun_light) else Vector3.ZERO
	var native: bool = uses_native_atmosphere(world_env)
	var live_global_dir: Vector3 = get_published_sun_direction()
	var needs_publish: bool = (
		direction.is_finite()
		and direction.length_squared() > 0.0
		and (
			direction != _published_sun_direction
			or live_global_dir.length_squared() <= 1e-8
			or _angle_deg_between(direction, live_global_dir) > 0.0005
		)
	)
	if needs_publish:
		var norm_dir: Vector3 = direction.normalized()
		RenderingServer.global_shader_parameter_set(SUN_SHADER_GLOBAL, norm_dir)
		_published_sun_direction = norm_dir

	var published_dir: Vector3 = get_published_sun_direction()
	if published_dir.length_squared() <= 1e-8:
		published_dir = _published_sun_direction

	var env: Environment = world_env.environment if is_instance_valid(world_env) else null
	var distance_active: bool = env != null and env.fog_enabled and env.fog_density > 0.0
	var volumetric_active: bool = env != null and env.volumetric_fog_enabled
	var volumetric_global_active: bool = volumetric_active and env.volumetric_fog_density > 0.0
	var legacy_passes: int = 0
	if is_instance_valid(world_env) and world_env.compositor != null:
		for effect: CompositorEffect in world_env.compositor.compositor_effects:
			if effect is SeedAerialCompositor and effect.enabled:
				legacy_passes += 1
	var active_passes: int = legacy_passes + int(distance_active) + int(volumetric_global_active)
	var duplicate_passes: int = maxi(0, active_passes - 1)
	var divergence_deg: float = _angle_deg_between(direction, published_dir)
	return {
		"ok": native and env != null and direction.length_squared() > 0.0 and legacy_passes == 0 and duplicate_passes == 0,
		"fog_backend": "native" if native else "legacy",
		"native_fog_active": native and distance_active,
		"native_volumetric_active": native and volumetric_active,
		"volumetric_global_density_active": volumetric_global_active,
		"sun_direction": direction,
		"shader_global_sun_direction": published_dir,
		"sun_divergence_deg": divergence_deg,
		"max_sun_dir_divergence_deg": divergence_deg,
		"single_pass_compositor_active": legacy_passes > 0,
		"active_fog_passes": active_passes,
		"double_fog_count": duplicate_passes,
		"double_fog_eliminated": duplicate_passes == 0,
	}


## Deterministic primary and secondary companion moon sky directions.
static func compute_moon_directions(solar_elevation_rad: float, azimuth_deg: float = DEFAULT_SUN_AZIMUTH_DEG) -> Dictionary:
	var sun_h: float = sin(solar_elevation_rad)
	var primary_elev: float = asin(clampf(maxf(-sun_h, 0.26), 0.18, 0.72)) if sun_h < 0.08 else deg_to_rad(-18.0)
	var primary_az: float = fposmod(azimuth_deg + 180.0, 360.0)
	var secondary_elev: float = clampf(primary_elev - deg_to_rad(11.0), deg_to_rad(12.0), deg_to_rad(56.0)) if sun_h < 0.08 else deg_to_rad(-24.0)
	var secondary_az: float = fposmod(primary_az + 38.0, 360.0)
	return {
		"primary": compute_sun_direction(primary_elev, primary_az),
		"secondary": compute_sun_direction(secondary_elev, secondary_az),
	}


## Deterministic subtle ground cloud-shadow factor for terrain & lighting modulation.
## Returns shadow_01 in [0..1] and light_multiplier in [0.76..1.0].
static func evaluate_ground_cloud_shadow(
	world_xz: Vector2,
	wind_offset: Vector2,
	cloud_cover: float,
	solar_elevation_rad: float,
	is_indoors: bool = false
) -> Dictionary:
	var cover: float = clampf(cloud_cover, 0.0, 1.0)
	var sun_h: float = sin(solar_elevation_rad)
	if is_indoors or cover <= 0.02 or sun_h <= 0.02:
		return {
			"shadow_01": 0.0,
			"light_multiplier": 1.0,
			"strength": 0.0,
		}
	var p: Vector2 = world_xz * 0.0045 + wind_offset * 0.85
	var w1: float = sin(p.x * 1.13 + p.y * 0.71) * cos(p.y * 1.29 - p.x * 0.53)
	var w2: float = sin(p.x * 2.41 - p.y * 1.97 + 1.3) * 0.5
	var field01: float = clampf(0.5 + 0.36 * w1 + 0.24 * w2, 0.0, 1.0)
	var threshold: float = lerpf(0.68, 0.24, cover)
	var patch: float = smoothstep(threshold, minf(threshold + 0.34, 1.0), field01)
	var day_gate: float = smoothstep(0.02, 0.22, sun_h)
	var shadow_01: float = clampf(patch * day_gate * clampf(cover * 1.15, 0.0, 1.0), 0.0, 1.0)
	var max_darkening: float = lerpf(0.10, 0.18, cover)
	var strength: float = clampf(shadow_01 * max_darkening, 0.0, 0.18)
	return {
		"shadow_01": snappedf(shadow_01, 0.0001),
		"light_multiplier": snappedf(1.0 - strength, 0.0001),
		"strength": snappedf(strength, 0.0001),
	}


## Builds the frozen W2-01 / W2-02 deterministic sky & cloud export dictionary consumed by
## both live shaders (`seed_clouds.gdshader`, `SeedSunshineCloudsBridge`) and offline CPU replay.
static func build_sky_cloud_export_state(frame: Dictionary, overrides: Dictionary = {}) -> Dictionary:
	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var intent_d: Dictionary = frame.get("intent", {}) as Dictionary
	var biome_d: Dictionary = frame.get("biome_atmo", {}) as Dictionary
	var metrics_d: Dictionary = frame.get("metrics", {}) as Dictionary

	var weather_id: String = normalize_weather_id(overrides.get("weather_id", intent_d.get("weather_id", "clear")))
	var condition_id: String = str(overrides.get("condition_id", frame.get("condition_id", "noon_clear"))).strip_edges().to_lower()
	var anomalous_active: bool = bool(overrides.get("anomalous_active", intent_d.get("anomalous_active", false)))
	var anomalous_mode: String = normalize_anomalous_mode(overrides.get("anomalous_mode", intent_d.get("anomalous_mode", "none")))
	var is_indoors: bool = bool(overrides.get("is_indoors", intent_d.get("is_indoors", false)))

	var cloud_cover: float = clampf(float(overrides.get("cloud_cover", intent_d.get("cloud_cover", 0.38))), 0.0, 1.0)
	var rain_intensity: float = clampf(float(overrides.get("rain_intensity", intent_d.get("rain_intensity", 0.0))), 0.0, 1.0)
	var default_rain_dark: float = 0.88 if weather_id in ["storm", "ash_storm"] else (0.68 if weather_id == "ashfall" else (maxf(0.52, rain_intensity * 0.82) if weather_id == "rain" else (0.18 if weather_id == "overcast" else 0.0)))
	var rain_darkening: float = clampf(float(overrides.get("rain_darkening", default_rain_dark)), 0.0, 1.0)

	var solar_elev_rad: float = float(overrides.get("solar_elevation_rad", sun_d.get("solar_elevation_rad", compute_solar_elevation_rad_from_hour(float(frame.get("time_of_day_h", DEFAULT_HERO_TIME_OF_DAY_H))))))
	var azimuth_deg: float = float(overrides.get("sun_azimuth_degrees", sun_d.get("azimuth_deg", DEFAULT_SUN_AZIMUTH_DEG)))
	var sun_h: float = sin(solar_elev_rad)
	var is_night: bool = bool(metrics_d.get("is_night", sun_h < -0.05)) or sun_h < -0.05

	var sun_dir_raw: Variant = overrides.get("sun_dir", sun_d.get("direction", compute_sun_direction(solar_elev_rad, azimuth_deg)))
	var sun_dir: Vector3 = _extract_vector3(sun_dir_raw)
	if sun_dir.length_squared() <= 1e-6:
		sun_dir = Vector3(0.0, 1.0, 0.0)
	else:
		sun_dir = sun_dir.normalized()
	var sun_color: Color = _extract_color(overrides.get("sun_color", sun_d.get("color", Color(1.0, 0.95, 0.86, 1.0))), Color(1.0, 0.95, 0.86, 1.0))

	var moons: Dictionary = compute_moon_directions(solar_elev_rad, azimuth_deg)
	var moon_dir: Vector3 = _extract_vector3(overrides.get("moon_dir", moons["primary"]))
	if moon_dir.length_squared() <= 1e-6:
		moon_dir = moons["primary"] as Vector3
	else:
		moon_dir = moon_dir.normalized()
	var secondary_moon_dir: Vector3 = _extract_vector3(overrides.get("secondary_moon_dir", moons["secondary"]))
	if secondary_moon_dir.length_squared() <= 1e-6:
		secondary_moon_dir = moons["secondary"] as Vector3
	else:
		secondary_moon_dir = secondary_moon_dir.normalized()
	var moon_phase: float = clampf(float(overrides.get("moon_phase", DEFAULT_MOON_PHASE)), 0.0, 1.0)

	var wind_offset_raw: Variant = overrides.get("wind_offset", Vector2.ZERO)
	var wind_offset: Vector2 = wind_offset_raw as Vector2 if wind_offset_raw is Vector2 else Vector2.ZERO
	if not wind_offset.is_finite():
		wind_offset = Vector2.ZERO

	var default_cirrus: float = 0.34 if weather_id == "clear" and not is_night else (0.24 if weather_id == "clear" else (0.18 if weather_id in ["overcast", "valley_mist", "snow"] else 0.12))
	if is_indoors:
		default_cirrus = 0.0
	var cirrus_cover: float = clampf(float(overrides.get("cirrus_cover", default_cirrus)), 0.0, 1.0)
	var cloud_density: float = clampf(float(overrides.get("cloud_density", lerpf(0.88, 1.58, cloud_cover) * (1.0 + 0.32 * rain_darkening))), 0.25, 2.5)

	var default_tint: Color = Color(1.0, 1.0, 1.0, 1.0)
	if anomalous_active and anomalous_mode == "blood_moon":
		default_tint = Color(1.0, 0.68, 0.62, 1.0)
	elif anomalous_active and anomalous_mode == "arcane_dusk":
		default_tint = Color(0.84, 0.78, 1.0, 1.0)
	elif weather_id in ["ashfall", "ash_storm"] or (anomalous_active and anomalous_mode == "ash_tempest"):
		default_tint = Color(0.82, 0.64, 0.56, 1.0)
	elif weather_id in ["rain", "storm"]:
		default_tint = Color(0.82, 0.87, 0.94, 1.0)
	elif is_night:
		default_tint = Color(0.78, 0.87, 1.0, 1.0)
	elif condition_id in ["dusk", "dawn_clear", "dawn_golden", "sundown_golden"]:
		default_tint = Color(1.0, 0.92, 0.82, 1.0)
	var cloud_tint: Color = _extract_color(overrides.get("cloud_tint", default_tint), default_tint)

	var night_vis: float = smoothstep(0.04, 0.22, -sun_h)
	var sky_clarity: float = clampf(1.0 - maxf(cloud_cover - 0.35, 0.0) * 1.25 - rain_darkening * 0.55, 0.0, 1.0)
	var default_stars: float = 0.0 if (is_indoors or anomalous_active) else clampf(night_vis * sky_clarity, 0.0, 1.0)
	var default_moon: float = 0.0 if is_indoors else clampf(night_vis * (1.0 - rain_darkening * 0.65), 0.0, 1.0)
	var star_strength: float = clampf(float(overrides.get("star_strength", default_stars)), 0.0, 1.0)
	var moon_strength: float = clampf(float(overrides.get("moon_strength", default_moon)), 0.0, 1.0)

	var biome_id: String = str(overrides.get("biome_id", biome_d.get("biome_id", ""))).strip_edges().to_lower()
	var sub_biome_id: String = str(overrides.get("sub_biome_id", biome_d.get("sub_biome_id", ""))).strip_edges().to_lower()
	var belt_id: String = str(overrides.get("belt_id", biome_d.get("belt_id", ""))).strip_edges().to_lower()
	var elev_m: float = float(overrides.get("elevation_m", biome_d.get("elevation_m", 0.0)))
	var is_frostgate: bool = (
		bool(overrides.get("alpine", false))
		or sub_biome_id in ["alpine_frost_ridge", "frostgate", "frostgate_alpine"]
		or biome_id in ["alpine_snowpeak", "highland_alpine", "frostgate"]
		or belt_id in ["frostgate", "alpine"]
		or elev_m >= 165.0
	)
	var is_cinder_crown: bool = (
		bool(overrides.get("volcanic", false))
		or sub_biome_id in ["cinder_charred_thicket", "cinder_caldera", "cinder_crown"]
		or biome_id in ["volcanic_ash", "cinder_crown", "volcanic_caldera"]
		or belt_id in ["cinder_crown", "volcanic"]
	)

	var default_aurora: float = 0.0
	if not is_indoors and not anomalous_active and (weather_id == "snow" or (weather_id == "clear" and is_frostgate)):
		var aurora_night: float = smoothstep(0.08, 0.22, -sun_h)
		default_aurora = clampf(aurora_night * (1.0 - smoothstep(0.68, 0.90, cloud_cover)), 0.0, 1.0)
	var aurora_strength: float = clampf(float(overrides.get("aurora_strength", default_aurora)), 0.0, 1.0)

	var default_ash_plume: float = 0.0
	if not is_indoors:
		if anomalous_active and anomalous_mode == "ash_tempest":
			default_ash_plume = 0.95
		elif weather_id in ["ashfall", "ash_storm"]:
			default_ash_plume = 0.86
		elif is_cinder_crown:
			default_ash_plume = 0.64
	var ash_plume_strength: float = clampf(float(overrides.get("ash_plume_strength", default_ash_plume)), 0.0, 1.0)
	var ash_plume_dir: Vector3 = _extract_vector3(overrides.get("ash_plume_dir", CINDER_CROWN_PLUME_DIR))
	if ash_plume_dir.length_squared() <= 1e-6:
		ash_plume_dir = CINDER_CROWN_PLUME_DIR.normalized()
	else:
		ash_plume_dir = ash_plume_dir.normalized()

	var focus_xz_raw: Variant = overrides.get("focus_xz", Vector2.ZERO)
	var focus_xz: Vector2 = focus_xz_raw as Vector2 if focus_xz_raw is Vector2 else Vector2.ZERO
	var ground_shadow: Dictionary = evaluate_ground_cloud_shadow(focus_xz, wind_offset, cloud_cover, solar_elev_rad, is_indoors)

	return {
		"schema_version": SKY_CLOUD_EXPORT_SCHEMA_VERSION,
		"cloud_cover": snappedf(cloud_cover, 0.0001),
		"cirrus_cover": snappedf(cirrus_cover, 0.0001),
		"cloud_density": snappedf(cloud_density, 0.0001),
		"cloud_tint": cloud_tint,
		"wind_offset": wind_offset,
		"sun_dir": sun_dir,
		"sun_color": sun_color,
		"moon_dir": moon_dir,
		"moon_phase": snappedf(moon_phase, 0.0001),
		"star_strength": snappedf(star_strength, 0.0001),
		"aurora_strength": snappedf(aurora_strength, 0.0001),
		"ash_plume_strength": snappedf(ash_plume_strength, 0.0001),
		"rain_darkening": snappedf(rain_darkening, 0.0001),
		"secondary_moon_dir": secondary_moon_dir,
		"moon_strength": snappedf(moon_strength, 0.0001),
		"ash_plume_dir": ash_plume_dir,
		"ground_cloud_shadow_01": float(ground_shadow["shadow_01"]),
		"ground_cloud_shadow_mult": float(ground_shadow["light_multiplier"]),
		"volumetric_clouds_active": bool(overrides.get("volumetric_clouds_active", false)),
	}


## Project the *applied* frame, including v07 overrides, onto local cloud materials.
## No secondary environment writes, radiance rebuilds or independent clock here.
static func sync_cloud_lighting(material: ShaderMaterial, frame: Dictionary) -> void:
	if material == null or frame.is_empty():
		return
	var sun: Dictionary = frame["sun"] as Dictionary
	var ambient: Dictionary = frame["ambient"] as Dictionary
	var sky: Dictionary = frame["sky"] as Dictionary
	var budget: Dictionary = frame["cloud_budget"] as Dictionary
	var sky_clouds: Dictionary = frame.get("sky_clouds", {}) as Dictionary
	if sky_clouds.is_empty():
		sky_clouds = build_sky_cloud_export_state(frame)
	if str(frame.get("atmosphere_backend", "")) != "native":
		material.set_shader_parameter("sun_direction", sun["direction"])
	material.set_shader_parameter("sun_color", sun["color"])
	material.set_shader_parameter("sun_energy", sun["energy"])
	material.set_shader_parameter("sky_zenith_color", sky["top_color"])
	material.set_shader_parameter("sky_horizon_color", sky["horizon_color"])
	material.set_shader_parameter("sky_energy", sky["energy_multiplier"])
	material.set_shader_parameter("ambient_sky_fill", ambient["energy"])
	material.set_shader_parameter("cloud_steps", budget["cloud_steps"])
	material.set_shader_parameter("shadow_quality", budget["cloud_shadow_quality"])
	# Direction points at the moon at night. Use true solar elevation for optical gates.
	material.set_shader_parameter("solar_height", sin(float(sun["solar_elevation_rad"])))
	material.set_shader_parameter("rainbow_cosines", Vector2(
		cos(deg_to_rad(PRIMARY_RAINBOW_RADIUS_DEG)), cos(deg_to_rad(SECONDARY_RAINBOW_RADIUS_DEG))
	))
	material.set_shader_parameter("cirrus_cover", float(sky_clouds.get("cirrus_cover", 0.30)))
	material.set_shader_parameter("cloud_density_scale", float(sky_clouds.get("cloud_density", 1.0)))
	material.set_shader_parameter("cloud_tint", sky_clouds.get("cloud_tint", Color(1.0, 1.0, 1.0, 1.0)))
	material.set_shader_parameter("moon_direction", sky_clouds.get("moon_dir", Vector3(0.54, 0.56, 0.63)))
	material.set_shader_parameter("secondary_moon_direction", sky_clouds.get("secondary_moon_dir", Vector3(0.32, 0.44, 0.84)))
	material.set_shader_parameter("moon_phase", float(sky_clouds.get("moon_phase", DEFAULT_MOON_PHASE)))
	material.set_shader_parameter("moon_strength", float(sky_clouds.get("moon_strength", 0.0)))
	material.set_shader_parameter("star_strength", float(sky_clouds.get("star_strength", 0.0)))
	material.set_shader_parameter("ash_plume_strength", float(sky_clouds.get("ash_plume_strength", 0.0)))
	material.set_shader_parameter("ash_plume_direction", sky_clouds.get("ash_plume_dir", CINDER_CROWN_PLUME_DIR))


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
		"ashfall", "volcanic_ashfall", "volcanic_cinder_ashfall":
			return "ashfall"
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


static func resolve_condition_id(
	clock_state: Dictionary,
	weather_state: Dictionary,
	options: Dictionary = {}
) -> String:
	var explicit_cond: String = normalize_condition_id(str(
		options.get("condition_id", options.get("condition", options.get("preset",
			clock_state.get("condition_id", clock_state.get("condition",
			weather_state.get("condition_id", weather_state.get("preset", "")))))))
	))
	if not explicit_cond.is_empty():
		return explicit_cond

	var has_explicit_elev: bool = (
		(clock_state.has("solar_elevation_rad") and bool(clock_state.get("has_explicit_solar_elevation", true)))
		or (weather_state.has("solar_elevation_rad") and bool(weather_state.get("has_explicit_solar_elevation", true)))
	)
	var tod: float = fposmod(float(clock_state.get("time_of_day_h", DEFAULT_HERO_TIME_OF_DAY_H)), 24.0)
	var solar_elev_rad: float = compute_solar_elevation_rad_from_hour(tod)
	if clock_state.has("solar_elevation_rad") and bool(clock_state.get("has_explicit_solar_elevation", true)):
		solar_elev_rad = float(clock_state["solar_elevation_rad"])
	elif weather_state.has("solar_elevation_rad") and bool(weather_state.get("has_explicit_solar_elevation", true)):
		solar_elev_rad = float(weather_state["solar_elevation_rad"])

	var sun_h: float = sin(solar_elev_rad)
	var is_golden_dusk_tod: bool = (tod >= 17.0 and tod <= 18.5)
	var is_night_clock: bool = (sun_h < (-0.18 if is_golden_dusk_tod else -0.05)) if has_explicit_elev else (tod < 5.2 or tod >= 19.5)
	if is_night_clock:
		return "night"

	var weather_id: String = normalize_weather_id(weather_state.get("weather_id", weather_state.get("everyday_weather", "clear")))
	var cloud_cover: float = clampf(float(weather_state.get("cloud_cover", weather_state.get("cloud_cover_01", 0.36))), 0.0, 1.0)
	var rain_intensity: float = clampf(float(weather_state.get("rain_intensity", weather_state.get("rain_flux_mm_h", 0.0) / 10.0)), 0.0, 1.0)
	if weather_id in ["rain", "storm"] or rain_intensity >= 0.25:
		return "rain"
	if weather_id != "clear" or cloud_cover >= 0.62:
		return "overcast"

	if tod >= 5.2 and tod < 9.25:
		return "dawn_clear"
	if tod >= 9.25 and tod < 15.5:
		return "noon_clear"
	return "dusk"


static func resolve_preset_id(
	time_of_day_h: float,
	weather_state: Dictionary,
	options: Dictionary = {}
) -> String:
	var explicit_preset: String = str(options.get("preset", weather_state.get("preset", ""))).strip_edges().to_lower()
	if PRESET_CONFIGS.has(explicit_preset):
		return explicit_preset
	return resolve_condition_id({"time_of_day_h": time_of_day_h}, weather_state, options)


# ------------------------------------------------------------------------------
# Authoritative Pure Resolver (`resolve_lighting_frame`)
# ------------------------------------------------------------------------------

## Unified M1-02 deterministic resolver supporting BOTH:
## 1. Canonical M1-02 5-argument call:
##    `resolve_lighting_frame(quality_tier, clock_state, weather_state, biome_atmo, interior_exposure)`
## 2. Legacy 2/3/4-argument call (preserved for backwards compatibility):
##    `resolve_lighting_frame(time_of_day_h, weather_state, quality_tier = "High", options = {})`
static func resolve_lighting_frame(
	arg0: Variant,
	arg1: Variant = {},
	arg2: Variant = "High",
	arg3: Variant = {},
	arg4: Variant = {}
) -> Dictionary:
	# Canonical M1-02 signature: first arg is quality_tier String or SeedQualityProfile Dictionary
	if arg0 is String or arg0 is Dictionary:
		var tier_str: String = "High"
		var extra_opts: Dictionary = {}
		if arg0 is Dictionary:
			var prof_in: Dictionary = arg0 as Dictionary
			tier_str = str(prof_in.get("quality_tier", "High"))
			if prof_in.has("sdfgi_mode"):
				extra_opts["sdfgi_mode"] = prof_in["sdfgi_mode"]
			if prof_in.has("scaling_3d_scale"):
				extra_opts["scaling_3d_scale"] = float(prof_in["scaling_3d_scale"])
		else:
			tier_str = str(arg0)

		var clock_dict: Dictionary = {}
		if arg1 is Dictionary:
			clock_dict = (arg1 as Dictionary).duplicate(true)
		elif arg1 is float or arg1 is int:
			clock_dict["time_of_day_h"] = float(arg1)

		var weather_dict: Dictionary = (arg2 as Dictionary).duplicate(true) if arg2 is Dictionary else {}
		var biome_dict: Dictionary = (arg3 as Dictionary).duplicate(true) if arg3 is Dictionary else {}
		var interior_dict: Dictionary = {}
		if arg4 is Dictionary:
			interior_dict = (arg4 as Dictionary).duplicate(true)
		elif arg4 is bool:
			interior_dict["is_indoors"] = bool(arg4)
		elif arg4 is float or arg4 is int:
			interior_dict["exposure_offset"] = float(arg4)

		return resolve_all_conditions_frame(tier_str, clock_dict, weather_dict, biome_dict, interior_dict, extra_opts)

	# Legacy signature: (time_of_day_h: float, weather_state: Dictionary, quality_tier: String, options: Dictionary)
	var tod_in: float = float(arg0)
	var weather_in: Dictionary = (arg1 as Dictionary).duplicate(true) if arg1 is Dictionary else {}
	var tier_in: String = str(arg2) if arg2 is String else "High"
	var opts_in: Dictionary = (arg3 as Dictionary).duplicate(true) if arg3 is Dictionary else {}
	var clock_leg: Dictionary = {"time_of_day_h": tod_in}
	if weather_in.has("day_phase01") and tod_in < 0.0:
		clock_leg["day_phase01"] = float(weather_in["day_phase01"])
	var biome_leg: Dictionary = opts_in.get("biome_atmo", weather_in.get("biome_atmo", {})) as Dictionary
	var interior_leg: Dictionary = {}
	if opts_in.has("interior_exposure") and opts_in["interior_exposure"] is Dictionary:
		interior_leg = (opts_in["interior_exposure"] as Dictionary).duplicate(true)
	elif weather_in.has("interior_exposure") and weather_in["interior_exposure"] is Dictionary:
		interior_leg = (weather_in["interior_exposure"] as Dictionary).duplicate(true)
	if weather_in.has("is_indoors") and not interior_leg.has("is_indoors"):
		interior_leg["is_indoors"] = bool(weather_in["is_indoors"])
	return resolve_all_conditions_frame(tier_in, clock_leg, weather_in, biome_leg, interior_leg, opts_in)


const SUB_BIOME_LIGHTING_MOODS: Dictionary = {
	"birch_sunlit_grove": {
		"fog_density_mult": 1.18,
		"sky_tint": Color(0.82, 0.95, 0.92, 1.0),
		"sky_tint_weight": 0.14,
		"ambient_tint": Color(0.54, 0.78, 0.64, 1.0),
		"ambient_tint_weight": 0.16,
		"under_canopy_dim": 0.94,
	},
	"ancient_dense_pinewood": {
		"fog_density_mult": 1.32,
		"sky_tint": Color(0.66, 0.80, 0.74, 1.0),
		"sky_tint_weight": 0.18,
		"ambient_tint": Color(0.38, 0.58, 0.46, 1.0),
		"ambient_tint_weight": 0.24,
		"under_canopy_dim": 0.82,
	},
	"mistfen_willow_mire": {
		"fog_density_mult": 1.65,
		"sky_tint": Color(0.72, 0.84, 0.80, 1.0),
		"sky_tint_weight": 0.24,
		"ambient_tint": Color(0.42, 0.60, 0.56, 1.0),
		"ambient_tint_weight": 0.24,
		"under_canopy_dim": 0.86,
	},
	"highland_windswept_larch": {
		"fog_density_mult": 0.90,
		"sky_tint": Color(0.80, 0.90, 1.0, 1.0),
		"sky_tint_weight": 0.16,
		"ambient_tint": Color(0.50, 0.66, 0.84, 1.0),
		"ambient_tint_weight": 0.16,
		"under_canopy_dim": 0.92,
	},
	"alpine_frost_ridge": {
		"fog_density_mult": 0.68,
		"sky_tint": Color(0.70, 0.89, 1.0, 1.0),
		"sky_tint_weight": 0.24,
		"ambient_tint": Color(0.54, 0.76, 1.0, 1.0),
		"ambient_tint_weight": 0.22,
		"under_canopy_dim": 0.97,
	},
	"cinder_charred_thicket": {
		"fog_density_mult": 1.38,
		"sky_tint": Color(0.80, 0.56, 0.42, 1.0),
		"sky_tint_weight": 0.22,
		"ambient_tint": Color(0.68, 0.50, 0.42, 1.0),
		"ambient_tint_weight": 0.18,
		"under_canopy_dim": 0.93,
	},
	"coastal_saltmarsh_harbor": {
		"fog_density_mult": 1.24,
		"sky_tint": Color(0.78, 0.91, 0.99, 1.0),
		"sky_tint_weight": 0.16,
		"ambient_tint": Color(0.54, 0.73, 0.90, 1.0),
		"ambient_tint_weight": 0.15,
		"under_canopy_dim": 0.96,
	},
	"steppe_windgrass_plateau": {
		"fog_density_mult": 0.88,
		"sky_tint": Color(0.92, 0.90, 0.80, 1.0),
		"sky_tint_weight": 0.12,
		"ambient_tint": Color(0.68, 0.66, 0.56, 1.0),
		"ambient_tint_weight": 0.10,
		"under_canopy_dim": 0.99,
	},
	"amber_canyon_badlands": {
		"fog_density_mult": 1.26,
		"sky_tint": Color(0.98, 0.74, 0.48, 1.0),
		"sky_tint_weight": 0.24,
		"ambient_tint": Color(0.82, 0.58, 0.38, 1.0),
		"ambient_tint_weight": 0.22,
		"under_canopy_dim": 0.98,
	},
	"dawncrest_alluvial_farmland": {
		"fog_density_mult": 0.94,
		"sky_tint": Color(0.98, 0.92, 0.78, 1.0),
		"sky_tint_weight": 0.16,
		"ambient_tint": Color(0.78, 0.70, 0.56, 1.0),
		"ambient_tint_weight": 0.10,
		"under_canopy_dim": 0.98,
	},
	"underdark_mycelium_cavern": {
		"fog_density_mult": 1.58,
		"sky_tint": Color(0.22, 0.44, 0.58, 1.0),
		"sky_tint_weight": 0.32,
		"ambient_tint": Color(0.24, 0.50, 0.62, 1.0),
		"ambient_tint_weight": 0.32,
		"under_canopy_dim": 0.60,
	},
	"deepwell_salt_karst_darkriver": {
		"fog_density_mult": 1.45,
		"sky_tint": Color(0.24, 0.36, 0.52, 1.0),
		"sky_tint_weight": 0.28,
		"ambient_tint": Color(0.26, 0.40, 0.56, 1.0),
		"ambient_tint_weight": 0.28,
		"under_canopy_dim": 0.66,
	},
}


## Resolve sub-biome and under-canopy lighting modulation without perturbing default
## calibration frames when biome_atmo omits sub-biome, canopy, and elevation hints.
static func resolve_sub_biome_lighting_mood(biome_atmo: Dictionary) -> Dictionary:
	var biome_id: String = str(biome_atmo.get("biome_id", "temperate_coastal")).strip_edges().to_lower()
	var sub_biome_id: String = str(biome_atmo.get("sub_biome_id", "")).strip_edges().to_lower()
	var belt_id: String = str(biome_atmo.get("belt_id", "")).strip_edges().to_lower()
	var canopy_band: String = str(biome_atmo.get("canopy_band", "")).strip_edges()
	var canopy_norm: String = canopy_band.to_lower().replace("_", "")
	var canopy_density: float = clampf(float(biome_atmo.get("canopy_density", 0.0)), 0.0, 1.0)
	if not is_finite(canopy_density):
		canopy_density = 0.0
	var elev_m: float = clampf(float(biome_atmo.get("elevation_m", biome_atmo.get("altitude_m", 0.0))), -250.0, 4000.0)
	if not is_finite(elev_m):
		elev_m = 0.0

	var has_explicit_fog: bool = biome_atmo.has("fog_density_mult")
	var has_explicit_sky: bool = biome_atmo.has("sky_tint") and float(biome_atmo.get("sky_tint_weight", 0.0)) > 0.0
	var has_explicit_amb: bool = biome_atmo.has("ambient_tint") and float(biome_atmo.get("ambient_tint_weight", 0.0)) > 0.0
	var has_explicit_dim: bool = biome_atmo.has("under_canopy_dim")

	var fog_mult: float = 1.0
	var sky_tint: Color = Color(1.0, 1.0, 1.0, 1.0)
	var sky_w: float = 0.0
	var amb_tint: Color = Color(1.0, 1.0, 1.0, 1.0)
	var amb_w: float = 0.0
	var canopy_dim: float = 1.0
	var has_mood: bool = has_explicit_fog or has_explicit_sky or has_explicit_amb or has_explicit_dim

	if SUB_BIOME_LIGHTING_MOODS.has(sub_biome_id):
		var preset: Dictionary = SUB_BIOME_LIGHTING_MOODS[sub_biome_id] as Dictionary
		fog_mult = float(preset["fog_density_mult"])
		sky_tint = preset["sky_tint"] as Color
		sky_w = float(preset["sky_tint_weight"])
		amb_tint = preset["ambient_tint"] as Color
		amb_w = float(preset["ambient_tint_weight"])
		canopy_dim = float(preset["under_canopy_dim"])
		has_mood = true
	elif biome_id in ["coastal_bay", "coastal_harbor", "maritime_bay"]:
		var cb_p: Dictionary = SUB_BIOME_LIGHTING_MOODS["coastal_saltmarsh_harbor"] as Dictionary
		fog_mult = float(cb_p["fog_density_mult"])
		sky_tint = cb_p["sky_tint"] as Color
		sky_w = float(cb_p["sky_tint_weight"])
		amb_tint = cb_p["ambient_tint"] as Color
		amb_w = float(cb_p["ambient_tint_weight"])
		canopy_dim = float(cb_p["under_canopy_dim"])
		has_mood = true
	elif biome_id in ["alluvial", "terraced_farmland", "golden_plains"]:
		var al_p: Dictionary = SUB_BIOME_LIGHTING_MOODS["dawncrest_alluvial_farmland"] as Dictionary
		fog_mult = float(al_p["fog_density_mult"])
		sky_tint = al_p["sky_tint"] as Color
		sky_w = float(al_p["sky_tint_weight"])
		amb_tint = al_p["ambient_tint"] as Color
		amb_w = float(al_p["ambient_tint_weight"])
		canopy_dim = float(al_p["under_canopy_dim"])
		has_mood = true
	elif biome_id in ["silverwoods", "sylvan_grove"]:
		var sw_p: Dictionary = SUB_BIOME_LIGHTING_MOODS["birch_sunlit_grove"] as Dictionary
		fog_mult = float(sw_p["fog_density_mult"])
		sky_tint = sw_p["sky_tint"] as Color
		sky_w = float(sw_p["sky_tint_weight"])
		amb_tint = sw_p["ambient_tint"] as Color
		amb_w = float(sw_p["ambient_tint_weight"])
		canopy_dim = float(sw_p["under_canopy_dim"])
		has_mood = true
	elif biome_id in ["whispering_forest", "emerald_forest"] and (canopy_density >= 0.6 or canopy_norm == "forestinterior"):
		fog_mult = 1.24
		sky_tint = Color(0.68, 0.82, 0.76, 1.0)
		sky_w = 0.14
		amb_tint = Color(0.38, 0.58, 0.46, 1.0)
		amb_w = 0.22
		canopy_dim = 0.82
		has_mood = true
	elif biome_id in ["alpine_snowpeak", "highland_alpine", "frostgate"] or elev_m >= 120.0:
		var alpine_t: float = clampf((elev_m - 90.0) / 140.0, 0.35 if biome_id in ["alpine_snowpeak", "highland_alpine", "frostgate"] else 0.0, 1.0)
		if alpine_t > 0.01:
			fog_mult = lerpf(1.0, 0.68, alpine_t)
			sky_tint = Color(0.70, 0.89, 1.0, 1.0)
			sky_w = 0.24 * alpine_t
			amb_tint = Color(0.54, 0.76, 1.0, 1.0)
			amb_w = 0.22 * alpine_t
			has_mood = true
	elif biome_id in ["red_mesa", "terracotta_canyon", "arid_desert"]:
		var rm_p: Dictionary = SUB_BIOME_LIGHTING_MOODS["amber_canyon_badlands"] as Dictionary
		fog_mult = float(rm_p["fog_density_mult"])
		sky_tint = rm_p["sky_tint"] as Color
		sky_w = float(rm_p["sky_tint_weight"])
		amb_tint = rm_p["ambient_tint"] as Color
		amb_w = float(rm_p["ambient_tint_weight"])
		canopy_dim = float(rm_p["under_canopy_dim"])
		has_mood = true
	elif biome_id in ["volcanic_ash", "cinder_crown", "volcanic_caldera"]:
		var va_p: Dictionary = SUB_BIOME_LIGHTING_MOODS["cinder_charred_thicket"] as Dictionary
		fog_mult = float(va_p["fog_density_mult"])
		sky_tint = va_p["sky_tint"] as Color
		sky_w = float(va_p["sky_tint_weight"])
		amb_tint = va_p["ambient_tint"] as Color
		amb_w = float(va_p["ambient_tint_weight"])
		canopy_dim = float(va_p["under_canopy_dim"])
		has_mood = true
	elif biome_id in ["deepwell_subterranean", "underdark"]:
		fog_mult = 1.50
		sky_tint = Color(0.16, 0.36, 0.50, 1.0)
		sky_w = 0.30
		amb_tint = Color(0.18, 0.42, 0.54, 1.0)
		amb_w = 0.30
		canopy_dim = 0.52
		has_mood = true

	# Dense canopy shade & emerald/moss mist lift whenever canopy_density >= 0.6 or ForestInterior
	# Keep dappled emerald foliage floors readable (never muddy charcoal).
	if canopy_density >= 0.60 or canopy_norm == "forestinterior":
		var dense_t: float = clampf((maxf(canopy_density, 0.62) - 0.50) / 0.42, 0.25, 1.0)
		canopy_dim = minf(canopy_dim, lerpf(0.92, 0.76, dense_t))
		var moss_mist := Color(0.38, 0.58, 0.46, 1.0)
		if amb_w <= 0.001:
			amb_tint = moss_mist
			amb_w = 0.22 * dense_t
		else:
			amb_tint = amb_tint.lerp(moss_mist, 0.40 * dense_t)
			amb_w = maxf(amb_w, 0.20 * dense_t)
		fog_mult = maxf(fog_mult, lerpf(1.08, 1.28, dense_t))
		has_mood = true

	# Respect explicit caller overrides in biome_atmo
	if has_explicit_fog:
		fog_mult = float(biome_atmo["fog_density_mult"])
	if has_explicit_sky:
		sky_tint = _extract_color(biome_atmo["sky_tint"], sky_tint)
		sky_w = float(biome_atmo["sky_tint_weight"])
	if has_explicit_amb:
		amb_tint = _extract_color(biome_atmo["ambient_tint"], amb_tint)
		amb_w = float(biome_atmo["ambient_tint_weight"])
	if has_explicit_dim:
		canopy_dim = float(biome_atmo["under_canopy_dim"])

	return {
		"has_mood": has_mood,
		"biome_id": biome_id,
		"sub_biome_id": sub_biome_id,
		"belt_id": belt_id,
		"canopy_band": canopy_band,
		"canopy_density": canopy_density,
		"elevation_m": elev_m,
		"fog_density_mult": clampf(fog_mult, 0.5, 2.0),
		"sky_tint": sky_tint,
		"sky_tint_weight": clampf(sky_w, 0.0, 0.35),
		"ambient_tint": amb_tint,
		"ambient_tint_weight": clampf(amb_w, 0.0, 0.35),
		"under_canopy_dim": clampf(canopy_dim, 0.35, 1.0),
	}


static func _compute_steady_rain_weight(intent_d: Dictionary) -> float:
	if intent_d.has("native_rain_weight"):
		return clampf(float(intent_d["native_rain_weight"]), 0.0, 1.0)
	var rv: float = clampf(float(intent_d.get("rain_intensity", 0.0)), 0.0, 1.0)
	var wid: String = str(intent_d.get("weather_id", ""))
	return clampf(maxf(rv, 0.75 if wid in ["rain", "storm"] else 0.0), 0.0, 1.0)


## Interpolates two fully resolved lighting frames with C1 smoothstep continuity
## across weather transitions (clear <-> overcast <-> rain <-> storm <-> snow <-> valley_mist).
static func _interpolate_resolved_frames(
	frame_a: Dictionary,
	frame_b: Dictionary,
	raw_t: float,
	live_intent_overrides: Dictionary = {}
) -> Dictionary:
	var t: float = smoothstep(0.0, 1.0, clampf(raw_t, 0.0, 1.0))
	if t <= 0.0005:
		var out_a: Dictionary = frame_a.duplicate(true)
		var int_oa: Dictionary = out_a.get("intent", {}) as Dictionary
		if live_intent_overrides.has("weather_blend") and live_intent_overrides["weather_blend"] is Dictionary:
			int_oa["weather_blend"] = (live_intent_overrides["weather_blend"] as Dictionary).duplicate(true)
		if live_intent_overrides.has("native_rain_weight"):
			int_oa["native_rain_weight"] = clampf(float(live_intent_overrides["native_rain_weight"]), 0.0, 1.0)
		elif not int_oa.has("native_rain_weight"):
			int_oa["native_rain_weight"] = _compute_steady_rain_weight(int_oa)
		out_a["intent"] = int_oa
		return out_a
	if t >= 0.9995:
		return frame_b

	var out: Dictionary = frame_b.duplicate(true)
	var sun_a: Dictionary = frame_a["sun"] as Dictionary
	var sun_b: Dictionary = frame_b["sun"] as Dictionary
	var sun_o: Dictionary = out["sun"] as Dictionary
	sun_o["color"] = (sun_a["color"] as Color).lerp(sun_b["color"] as Color, t)
	sun_o["energy"] = lerpf(float(sun_a["energy"]), float(sun_b["energy"]), t)
	sun_o["angular_distance_deg"] = lerpf(float(sun_a["angular_distance_deg"]), float(sun_b["angular_distance_deg"]), t)
	sun_o["volumetric_fog_energy"] = lerpf(float(sun_a["volumetric_fog_energy"]), float(sun_b["volumetric_fog_energy"]), t)

	var amb_a: Dictionary = frame_a["ambient"] as Dictionary
	var amb_b: Dictionary = frame_b["ambient"] as Dictionary
	var amb_o: Dictionary = out["ambient"] as Dictionary
	amb_o["color"] = (amb_a["color"] as Color).lerp(amb_b["color"] as Color, t)
	amb_o["energy"] = lerpf(float(amb_a["energy"]), float(amb_b["energy"]), t)
	amb_o["sky_contribution"] = lerpf(float(amb_a["sky_contribution"]), float(amb_b["sky_contribution"]), t)

	var sky_a: Dictionary = frame_a["sky"] as Dictionary
	var sky_b: Dictionary = frame_b["sky"] as Dictionary
	var sky_o: Dictionary = out["sky"] as Dictionary
	sky_o["top_color"] = (sky_a["top_color"] as Color).lerp(sky_b["top_color"] as Color, t)
	sky_o["horizon_color"] = (sky_a["horizon_color"] as Color).lerp(sky_b["horizon_color"] as Color, t)
	sky_o["ground_bottom_color"] = (sky_a["ground_bottom_color"] as Color).lerp(sky_b["ground_bottom_color"] as Color, t)
	sky_o["ground_horizon_color"] = (sky_a["ground_horizon_color"] as Color).lerp(sky_b["ground_horizon_color"] as Color, t)
	sky_o["energy_multiplier"] = lerpf(float(sky_a["energy_multiplier"]), float(sky_b["energy_multiplier"]), t)

	var tm_a: Dictionary = frame_a["tonemap"] as Dictionary
	var tm_b: Dictionary = frame_b["tonemap"] as Dictionary
	var tm_o: Dictionary = out["tonemap"] as Dictionary
	tm_o["exposure"] = lerpf(float(tm_a["exposure"]), float(tm_b["exposure"]), t)
	tm_o["white"] = lerpf(float(tm_a["white"]), float(tm_b["white"]), t)
	tm_o["brightness"] = lerpf(float(tm_a["brightness"]), float(tm_b["brightness"]), t)
	tm_o["contrast"] = lerpf(float(tm_a["contrast"]), float(tm_b["contrast"]), t)
	tm_o["saturation"] = lerpf(float(tm_a["saturation"]), float(tm_b["saturation"]), t)

	var fog_a: Dictionary = frame_a["fog"] as Dictionary
	var fog_b: Dictionary = frame_b["fog"] as Dictionary
	var fog_o: Dictionary = out["fog"] as Dictionary
	fog_o["volumetric_fog_density"] = lerpf(float(fog_a["volumetric_fog_density"]), float(fog_b["volumetric_fog_density"]), t)
	fog_o["volumetric_fog_albedo"] = (fog_a["volumetric_fog_albedo"] as Color).lerp(fog_b["volumetric_fog_albedo"] as Color, t)
	fog_o["volumetric_fog_emission"] = (fog_a["volumetric_fog_emission"] as Color).lerp(fog_b["volumetric_fog_emission"] as Color, t)
	fog_o["volumetric_fog_emission_energy"] = lerpf(float(fog_a["volumetric_fog_emission_energy"]), float(fog_b["volumetric_fog_emission_energy"]), t)
	fog_o["volumetric_fog_anisotropy"] = lerpf(float(fog_a["volumetric_fog_anisotropy"]), float(fog_b["volumetric_fog_anisotropy"]), t)
	fog_o["fog_light_color"] = fog_o["volumetric_fog_albedo"]

	var gl_a: Dictionary = frame_a["glow"] as Dictionary
	var gl_b: Dictionary = frame_b["glow"] as Dictionary
	var gl_o: Dictionary = out["glow"] as Dictionary
	gl_o["bloom"] = lerpf(float(gl_a["bloom"]), float(gl_b["bloom"]), t)
	gl_o["intensity"] = lerpf(float(gl_a["intensity"]), float(gl_b["intensity"]), t)
	gl_o["hdr_threshold"] = lerpf(float(gl_a["hdr_threshold"]), float(gl_b["hdr_threshold"]), t)

	var fx_a: Dictionary = frame_a["post_fx"] as Dictionary
	var fx_b: Dictionary = frame_b["post_fx"] as Dictionary
	var fx_o: Dictionary = out["post_fx"] as Dictionary
	fx_o["ssao_intensity"] = snappedf(lerpf(float(fx_a["ssao_intensity"]), float(fx_b["ssao_intensity"]), t), 0.001)
	fx_o["ssao_condition_scale"] = snappedf(lerpf(float(fx_a["ssao_condition_scale"]), float(fx_b["ssao_condition_scale"]), t), 0.001)

	var em_a: Dictionary = frame_a["emissive"] as Dictionary
	var em_b: Dictionary = frame_b["emissive"] as Dictionary
	var em_o: Dictionary = out["emissive"] as Dictionary
	for ek: String in [
		"overcast_window_emissive_boost",
		"window_emissive_boost",
		"shopfront_emissive_boost",
		"lantern_emissive_boost",
		"fixture_light_power",
		"fixture_volumetric_energy",
		"lantern_lift_multiplier",
		"wet_night_specular_balance",
	]:
		em_o[ek] = snappedf(lerpf(float(em_a.get(ek, 0.0)), float(em_b.get(ek, 0.0)), t), 0.001)

	var int_a: Dictionary = frame_a["intent"] as Dictionary
	var int_b: Dictionary = frame_b["intent"] as Dictionary
	var int_o: Dictionary = out["intent"] as Dictionary
	if live_intent_overrides.has("weather_id"):
		int_o["weather_id"] = str(live_intent_overrides["weather_id"])
	int_o["cloud_cover"] = float(live_intent_overrides.get("cloud_cover", lerpf(float(int_a["cloud_cover"]), float(int_b["cloud_cover"]), t)))
	int_o["wetness"] = float(live_intent_overrides.get("wetness", lerpf(float(int_a["wetness"]), float(int_b["wetness"]), t)))
	int_o["rain_intensity"] = float(live_intent_overrides.get("rain_intensity", lerpf(float(int_a["rain_intensity"]), float(int_b["rain_intensity"]), t)))
	int_o["fog_bias"] = float(live_intent_overrides.get("fog_bias", lerpf(float(int_a["fog_bias"]), float(int_b["fog_bias"]), t)))
	if live_intent_overrides.has("native_rain_weight"):
		int_o["native_rain_weight"] = clampf(float(live_intent_overrides["native_rain_weight"]), 0.0, 1.0)
	else:
		int_o["native_rain_weight"] = clampf(lerpf(_compute_steady_rain_weight(int_a), _compute_steady_rain_weight(int_b), t), 0.0, 1.0)
	if live_intent_overrides.has("weather_blend") and live_intent_overrides["weather_blend"] is Dictionary:
		int_o["weather_blend"] = (live_intent_overrides["weather_blend"] as Dictionary).duplicate(true)

	var sc_a: Dictionary = (frame_a["calibration"] as Dictionary)["surface_calibration"] as Dictionary
	var sc_b: Dictionary = (frame_b["calibration"] as Dictionary)["surface_calibration"] as Dictionary
	var sc_o: Dictionary = (out["calibration"] as Dictionary)["surface_calibration"] as Dictionary
	sc_o["wetness_bias"] = float(int_o["wetness"])
	sc_o["material_roughness_bias"] = lerpf(float(sc_a["material_roughness_bias"]), float(sc_b["material_roughness_bias"]), t)
	sc_o["material_specular_scale"] = lerpf(float(sc_a["material_specular_scale"]), float(sc_b["material_specular_scale"]), t)
	sc_o["puddle_mask_strength"] = snappedf(lerpf(float(sc_a["puddle_mask_strength"]), float(sc_b["puddle_mask_strength"]), t), 0.001)
	sc_o["overcast_window_emissive_boost"] = float(em_o["overcast_window_emissive_boost"])

	var met_a: Dictionary = frame_a["metrics"] as Dictionary
	var met_b: Dictionary = frame_b["metrics"] as Dictionary
	var met_o: Dictionary = out["metrics"] as Dictionary
	var vf_d: float = float(fog_o["volumetric_fog_density"])
	var vf_en: bool = bool(fog_o["volumetric_fog_enabled"])
	met_o["sun_to_ambient_ratio"] = snappedf(float(sun_o["energy"]) / maxf(float(amb_o["energy"]), 0.001), 0.001)
	met_o["daylight_factor"] = snappedf(lerpf(float(met_a["daylight_factor"]), float(met_b["daylight_factor"]), t), 0.0001)
	met_o["lantern_lift_multiplier"] = lerpf(float(met_a["lantern_lift_multiplier"]), float(met_b["lantern_lift_multiplier"]), t)
	met_o["overcast_window_emissive_boost"] = float(em_o["overcast_window_emissive_boost"])
	met_o["fog_transmittance_150m"] = snappedf(exp(-vf_d * 150.0) if vf_en else 1.0, 0.0001)

	var sky_c_a: Dictionary = frame_a.get("sky_clouds", {}) as Dictionary
	var sky_c_b: Dictionary = frame_b.get("sky_clouds", {}) as Dictionary
	var sky_c_o: Dictionary = build_sky_cloud_export_state(out, {
		"cloud_cover": float(int_o["cloud_cover"]),
		"rain_intensity": float(int_o["rain_intensity"]),
		"rain_darkening": lerpf(float(sky_c_a.get("rain_darkening", 0.0)), float(sky_c_b.get("rain_darkening", 0.0)), t),
		"cirrus_cover": lerpf(float(sky_c_a.get("cirrus_cover", 0.24)), float(sky_c_b.get("cirrus_cover", 0.24)), t),
		"cloud_density": lerpf(float(sky_c_a.get("cloud_density", 1.0)), float(sky_c_b.get("cloud_density", 1.0)), t),
		"cloud_tint": (sky_c_a.get("cloud_tint", Color.WHITE) as Color).lerp(sky_c_b.get("cloud_tint", Color.WHITE) as Color, t),
		"aurora_strength": lerpf(float(sky_c_a.get("aurora_strength", 0.0)), float(sky_c_b.get("aurora_strength", 0.0)), t),
		"ash_plume_strength": lerpf(float(sky_c_a.get("ash_plume_strength", 0.0)), float(sky_c_b.get("ash_plume_strength", 0.0)), t),
	})
	out["sky_clouds"] = sky_c_o
	out.erase("_profile_base")
	out["frame_signature"] = _compute_frame_signature(out)
	return _apply_profile_modifiers_to_frame(out, 0)


## Pure deterministic M1-02 all-conditions resolver:
## QualityProfile + WorldClock + WeatherState + BiomeAtmosphere + InteriorExposure
## -> ResolvedLightingFrame
static func resolve_all_conditions_frame(
	quality_tier: String,
	clock_state: Dictionary = {},
	weather_state: Dictionary = {},
	biome_atmo: Dictionary = {},
	interior_exposure: Dictionary = {},
	options: Dictionary = {}
) -> Dictionary:
	# Multi-parameter smooth weather transition interpolation when weather_blend is active.
	if weather_state.has("weather_blend") and weather_state["weather_blend"] is Dictionary:
		var wb: Dictionary = weather_state["weather_blend"] as Dictionary
		var wb_from: String = normalize_weather_id(wb.get("from_weather_id", "clear"))
		var wb_to: String = normalize_weather_id(wb.get("to_weather_id", weather_state.get("weather_id", "clear")))
		var wb_t: float = clampf(float(wb.get("blend_01", 1.0)), 0.0, 1.0)
		var wb_anom: bool = bool(weather_state.get("anomalous_active", false)) and normalize_anomalous_mode(weather_state.get("anomalous_mode", "none")) != "none"
		var has_from_snap: bool = false
		var snap_f: Dictionary = {}
		if wb.has("from_frame_snapshot") and wb["from_frame_snapshot"] is Dictionary:
			var cand_snap: Dictionary = wb["from_frame_snapshot"] as Dictionary
			var snap_valid_shape: bool = (
				cand_snap.has("sun")
				and cand_snap.has("ambient")
				and cand_snap.has("sky")
				and cand_snap.has("tonemap")
				and cand_snap.has("fog")
				and cand_snap.has("glow")
				and cand_snap.has("post_fx")
				and cand_snap.has("emissive")
				and cand_snap.has("intent")
				and cand_snap.has("calibration")
				and cand_snap.has("metrics")
			)
			if snap_valid_shape:
				var snap_clock_ok: bool = true
				if clock_state.has("time_of_day_h"):
					var cur_tod_chk: float = fposmod(float(clock_state["time_of_day_h"]), 24.0)
					var snap_tod_chk: float = fposmod(float(cand_snap.get("time_of_day_h", cur_tod_chk)), 24.0)
					var dt_tod_chk: float = absf(cur_tod_chk - snap_tod_chk)
					dt_tod_chk = minf(dt_tod_chk, 24.0 - dt_tod_chk)
					snap_clock_ok = dt_tod_chk <= 0.25
				if snap_clock_ok:
					has_from_snap = true
					snap_f = cand_snap
		if (wb_from != wb_to or has_from_snap) and wb_t < 0.9995 and not wb_anom:
			var ws_a: Dictionary = weather_state.duplicate(true)
			var ws_b: Dictionary = weather_state.duplicate(true)
			ws_a.erase("weather_blend")
			ws_b.erase("weather_blend")
			ws_a.erase("preset")
			ws_b.erase("preset")
			ws_a.erase("condition_id")
			ws_b.erase("condition_id")
			ws_a["weather_id"] = wb_from
			ws_b["weather_id"] = wb_to
			if wb.has("from_cloud_cover"):
				ws_a["cloud_cover"] = float(wb["from_cloud_cover"])
			if wb.has("to_cloud_cover"):
				ws_b["cloud_cover"] = float(wb["to_cloud_cover"])
			if wb.has("from_wetness"):
				ws_a["wetness"] = float(wb["from_wetness"])
			if wb.has("to_wetness"):
				ws_b["wetness"] = float(wb["to_wetness"])
			if wb.has("from_rain_intensity"):
				ws_a["rain_intensity"] = float(wb["from_rain_intensity"])
			if wb.has("to_rain_intensity"):
				ws_b["rain_intensity"] = float(wb["to_rain_intensity"])
			if wb.has("from_fog_bias"):
				ws_a["fog_bias"] = float(wb["from_fog_bias"])
			if wb.has("to_fog_bias"):
				ws_b["fog_bias"] = float(wb["to_fog_bias"])
			var opts_clean: Dictionary = options.duplicate(true)
			opts_clean.erase("preset")
			opts_clean.erase("condition_id")
			opts_clean.erase("condition")
			var frame_a: Dictionary = snap_f.duplicate(true) if has_from_snap else resolve_all_conditions_frame(quality_tier, clock_state, ws_a, biome_atmo, interior_exposure, opts_clean)
			var frame_b: Dictionary = resolve_all_conditions_frame(quality_tier, clock_state, ws_b, biome_atmo, interior_exposure, opts_clean)
			var wb_clean: Dictionary = wb.duplicate(true)
			wb_clean.erase("from_frame_snapshot")
			var live_ov: Dictionary = {
				"weather_blend": wb_clean,
			}
			for lk: String in ["cloud_cover", "wetness", "rain_intensity", "fog_bias"]:
				if weather_state.has(lk):
					live_ov[lk] = float(weather_state[lk])
			return _interpolate_resolved_frames(frame_a, frame_b, wb_t, live_ov)

	var norm_tier: String = normalize_quality_tier(quality_tier)
	var profile_opts: Dictionary = {}
	if options.has("sdfgi_mode"):
		profile_opts["sdfgi_mode"] = options["sdfgi_mode"]
	elif weather_state.has("sdfgi_mode"):
		profile_opts["sdfgi_mode"] = weather_state["sdfgi_mode"]
	if options.has("scaling_3d_scale"):
		profile_opts["scaling_3d_scale"] = float(options["scaling_3d_scale"])
	elif weather_state.has("scaling_3d_scale"):
		profile_opts["scaling_3d_scale"] = float(weather_state["scaling_3d_scale"])
	var tier_profile: Dictionary = SeedQualityProfile.get_profile(norm_tier, profile_opts)

	var explicit_preset_raw: String = str(
		options.get("preset", options.get("condition_id", options.get("condition",
		clock_state.get("condition_id", clock_state.get("condition",
		weather_state.get("preset", weather_state.get("condition_id", "")))))))
	).strip_edges().to_lower()
	var has_explicit_preset: bool = PRESET_CONFIGS.has(explicit_preset_raw)

	var has_clock_time: bool = clock_state.has("time_of_day_h") or clock_state.has("day_phase01")
	var raw_time_h: float = -1.0
	if clock_state.has("time_of_day_h"):
		raw_time_h = float(clock_state["time_of_day_h"])
	elif clock_state.has("day_phase01"):
		raw_time_h = fposmod(float(clock_state["day_phase01"]), 1.0) * 24.0
	var use_preset_hour: bool = (not has_clock_time) or (raw_time_h < 0.0)

	# Continuous automatic clear <-> overcast <-> rain transitions when callers sweep cloud_cover / rain_intensity without explicit presets.
	if (
		not has_explicit_preset
		and not use_preset_hour
		and not bool(options.get("_no_auto_weather_blend", false))
		and not (bool(weather_state.get("anomalous_active", false)) and normalize_anomalous_mode(weather_state.get("anomalous_mode", "none")) != "none")
	):
		var raw_w_auto: String = normalize_weather_id(weather_state.get("weather_id", weather_state.get("everyday_weather", "clear")))
		var raw_cc_auto: float = clampf(float(weather_state.get("cloud_cover", weather_state.get("cloud_cover_01", 0.36))), 0.0, 1.0)
		var raw_rain_auto: float = clampf(float(weather_state.get("rain_intensity", float(weather_state.get("rain_flux_mm_h", 0.0)) / 10.0)), 0.0, 1.0)
		if raw_w_auto in ["clear", "overcast"] and raw_rain_auto > 0.04 and raw_rain_auto < 0.45:
			var ws_dry: Dictionary = weather_state.duplicate(true)
			var ws_rain: Dictionary = weather_state.duplicate(true)
			ws_dry["rain_intensity"] = 0.0
			ws_dry.erase("rain_flux_mm_h")
			ws_rain["weather_id"] = "rain"
			ws_rain["rain_intensity"] = 0.45
			var opts_no_rec: Dictionary = options.duplicate(true)
			opts_no_rec["_no_auto_weather_blend"] = true
			var f_dry: Dictionary = resolve_all_conditions_frame(quality_tier, clock_state, ws_dry, biome_atmo, interior_exposure, opts_no_rec)
			var f_rain: Dictionary = resolve_all_conditions_frame(quality_tier, clock_state, ws_rain, biome_atmo, interior_exposure, opts_no_rec)
			return _interpolate_resolved_frames(f_dry, f_rain, (raw_rain_auto - 0.04) / 0.41, {
				"weather_id": raw_w_auto,
				"cloud_cover": raw_cc_auto,
				"rain_intensity": raw_rain_auto,
				"native_rain_weight": raw_rain_auto,
			})
		if raw_w_auto == "clear" and raw_rain_auto <= 0.04 and raw_cc_auto > 0.46 and raw_cc_auto < 0.72:
			var ws_clr: Dictionary = weather_state.duplicate(true)
			var ws_ov: Dictionary = weather_state.duplicate(true)
			ws_clr["cloud_cover"] = 0.42
			ws_ov["weather_id"] = "overcast"
			ws_ov["cloud_cover"] = 0.72
			var opts_no_rec2: Dictionary = options.duplicate(true)
			opts_no_rec2["_no_auto_weather_blend"] = true
			var f_clr: Dictionary = resolve_all_conditions_frame(quality_tier, clock_state, ws_clr, biome_atmo, interior_exposure, opts_no_rec2)
			var f_ov: Dictionary = resolve_all_conditions_frame(quality_tier, clock_state, ws_ov, biome_atmo, interior_exposure, opts_no_rec2)
			return _interpolate_resolved_frames(f_clr, f_ov, (raw_cc_auto - 0.46) / 0.26, {
				"weather_id": raw_w_auto,
				"cloud_cover": raw_cc_auto,
				"rain_intensity": raw_rain_auto,
				"native_rain_weight": raw_rain_auto,
			})

	var lookup_clock: Dictionary = clock_state.duplicate(true)
	if use_preset_hour:
		lookup_clock["time_of_day_h"] = DEFAULT_HERO_TIME_OF_DAY_H
	else:
		lookup_clock["time_of_day_h"] = fposmod(raw_time_h, 24.0)

	var condition_id: String = resolve_condition_id(lookup_clock, weather_state, options)
	var preset_id: String = explicit_preset_raw if has_explicit_preset else condition_id
	var preset_cfg: Dictionary = get_preset_config(preset_id)
	condition_id = str(preset_cfg.get("condition_id", condition_id))

	var tod_h: float = float(preset_cfg["default_hour"]) if use_preset_hour else fposmod(raw_time_h, 24.0)
	var day_phase01: float = fposmod(tod_h / 24.0, 1.0)

	var default_weather_for_cond: String = "rain" if (condition_id == "rain" or preset_id == "wet_night" or preset_id == "overcast_rain") else ("overcast" if condition_id == "overcast" else "clear")
	var weather_id: String = normalize_weather_id(weather_state.get("weather_id", weather_state.get("everyday_weather", default_weather_for_cond)))
	var weather_curtain_id: String = str(weather_state.get("weather_curtain_id", "")).strip_edges()
	if weather_curtain_id.is_empty() and weather_id == "ashfall":
		weather_curtain_id = ASHFALL_WEATHER_CURTAIN_ASSET_ID
	var default_wet: float = float(preset_cfg.get("wetness_default", 0.0))
	var wetness: float = clampf(float(weather_state.get("wetness", weather_state.get("wet_gloss_01", default_wet))), 0.0, 1.0)
	var default_rain_for_preset: float = 0.68 if preset_id == "wet_night" else (0.78 if preset_id == "overcast_rain" else (0.75 if weather_id in ["rain", "storm"] else (float(weather_state.get("rain_flux_mm_h", 0.0)) / 10.0)))
	var rain_intensity: float = clampf(float(weather_state.get("rain_intensity", default_rain_for_preset)), 0.0, 1.0)
	var default_cloud: float = 0.84 if preset_id == "wet_night" else (
		0.88 if (condition_id == "rain" or preset_id == "overcast_rain") else (
		0.72 if condition_id == "overcast" else (
		0.24 if condition_id == "night" else (
		0.38 if condition_id == "noon_clear" else 0.36))))
	var cloud_cover: float = clampf(float(weather_state.get("cloud_cover", weather_state.get("cloud_cover_01", default_cloud))), 0.0, 1.0)
	var fog_bias: float = clampf(float(weather_state.get("fog_bias", 0.0)), -0.5, 1.0)
	var temperature_c: float = float(weather_state.get("temperature_c", biome_atmo.get("temperature_c", 16.0)))
	if is_nan(temperature_c) or is_inf(temperature_c):
		temperature_c = 16.0

	# InteriorExposure resolution (PEEPER P0.3 SSOT config-driven)
	var peeper: Dictionary = _get_peeper_config()
	var is_indoors: bool = bool(interior_exposure.get("is_indoors", weather_state.get("is_indoors", false)))
	var enclosure_01: float = clampf(float(interior_exposure.get("enclosure_01", 1.0 if is_indoors else 0.0)), 0.0, 1.0)
	if enclosure_01 > 0.05:
		is_indoors = true
	var indoor_amb_target: float = float(peeper.get("indoor_ambient_scale", 0.18))
	var indoor_sky_target: float = float(peeper.get("indoor_sky_contribution", 0.28))
	var interior_exp_offset: float = clampf(float(interior_exposure.get("exposure_offset", lerpf(0.0, 0.04, enclosure_01))), -0.35, 0.35)
	var interior_amb_scale: float = clampf(float(interior_exposure.get("ambient_scale", lerpf(1.0, indoor_amb_target, enclosure_01))), 0.10, 1.25)
	var interior_fog_damp: float = clampf(float(interior_exposure.get("fog_damp", lerpf(1.0, 0.35, enclosure_01))), 0.0, 1.0)
	var interior_ssao_scale: float = clampf(float(interior_exposure.get("ssao_scale", lerpf(1.0, 1.12, enclosure_01))), 0.75, 1.35)
	var voxel_gi_preferred: bool = bool(interior_exposure.get("voxel_gi_preferred", enclosure_01 >= 0.5 and bool(tier_profile.get("voxelgi_enabled", tier_profile.get("voxel_gi_indoor_candidate", false)))))

	# BiomeAtmosphere + Sub-Biome / Under-Canopy mood resolution
	var biome_mood: Dictionary = resolve_sub_biome_lighting_mood(biome_atmo)
	var biome_id: String = str(biome_mood["biome_id"])
	var biome_sub_id: String = str(biome_mood["sub_biome_id"])
	var biome_belt_id: String = str(biome_mood["belt_id"])
	var biome_canopy_band: String = str(biome_mood["canopy_band"])
	var biome_canopy_density: float = float(biome_mood["canopy_density"])
	var biome_fog_mult: float = float(biome_mood["fog_density_mult"])
	var biome_altitude_m: float = float(biome_mood["elevation_m"])
	var altitude_clarity: float = clampf(1.0 - maxf(biome_altitude_m - 200.0, 0.0) / 6000.0, 0.72, 1.0)
	var biome_sky_tint_w: float = float(biome_mood["sky_tint_weight"])
	var biome_amb_tint_w: float = float(biome_mood["ambient_tint_weight"])
	var biome_canopy_dim: float = float(biome_mood["under_canopy_dim"])

	var wind_vec: Vector3 = _extract_vector3(weather_state.get("wind_vec", weather_state.get("wind_vector", Vector3(3.2, 0.0, -1.2))))
	var anomalous_mode: String = normalize_anomalous_mode(weather_state.get("anomalous_mode", "none"))
	var anomalous_active: bool = bool(weather_state.get("anomalous_active", false)) and anomalous_mode != "none"

	var default_az: float = float(preset_cfg.get("default_azimuth_deg", DEFAULT_SUN_AZIMUTH_DEG))
	var azimuth_deg: float = float(options.get("sun_azimuth_degrees", clock_state.get("sun_azimuth_degrees", weather_state.get("sun_azimuth_degrees", default_az))))
	var solar_elev_rad: float = 0.0
	var has_caller_solar_elev: bool = false
	if clock_state.has("solar_elevation_rad") and bool(clock_state.get("has_explicit_solar_elevation", true)):
		solar_elev_rad = clampf(float(clock_state["solar_elevation_rad"]), -PI * 0.5, PI * 0.5)
		has_caller_solar_elev = true
	elif weather_state.has("solar_elevation_rad") and bool(weather_state.get("has_explicit_solar_elevation", true)):
		solar_elev_rad = clampf(float(weather_state["solar_elevation_rad"]), -PI * 0.5, PI * 0.5)
		has_caller_solar_elev = true
	elif use_preset_hour or bool(options.get("use_preset_sun_elevation", false)):
		solar_elev_rad = deg_to_rad(float(preset_cfg["default_elevation_deg"]))
	else:
		solar_elev_rad = compute_solar_elevation_rad_from_hour(tod_h)

	var is_overcast_or_rain: bool = (
		condition_id in ["overcast", "rain"]
		or preset_id in ["overcast", "rain", "overcast_rain"]
	)
	var is_explicit_dusk_preset: bool = has_explicit_preset and not is_overcast_or_rain and (preset_id in ["dusk", "sundown_golden"] or condition_id == "dusk")
	var is_golden_dusk_hour: bool = (
		not use_preset_hour
		and tod_h >= 17.0
		and tod_h <= 18.5
		and condition_id != "night"
		and preset_id != "night"
		and preset_id != "wet_night"
	)
	# Keep golden dusk (17:00..18:30 or explicit dusk/sundown_golden preset) above the valley rim
	# so 17:45 dusk stays warm and readable instead of dipping behind surrounding ridges into midnight.
	if is_explicit_dusk_preset and not use_preset_hour:
		var dusk_preset_floor_deg: float = lerpf(12.5, 8.5, clampf((tod_h - 17.0) / 1.5, 0.0, 1.0)) if (tod_h >= 17.0 and tod_h <= 18.5) else minf(float(preset_cfg["default_elevation_deg"]), 14.5)
		solar_elev_rad = maxf(solar_elev_rad, deg_to_rad(dusk_preset_floor_deg))
	elif is_golden_dusk_hour and (not has_caller_solar_elev or solar_elev_rad >= -0.18):
		var golden_floor_deg: float = lerpf(12.5, 8.5, clampf((tod_h - 17.0) / 1.5, 0.0, 1.0))
		solar_elev_rad = maxf(solar_elev_rad, deg_to_rad(golden_floor_deg))
	elif (not use_preset_hour) and (not has_caller_solar_elev) and tod_h > 18.5 and tod_h < 20.5:
		# Constant-velocity planetary sunset from golden dusk (18:30, +8.5 deg) through
		# civil blue hour (19:30, -11.4 deg) to full starlit night (20:30, matching solar orbit).
		var post_dusk_t: float = clampf((tod_h - 18.5) / 2.0, 0.0, 1.0)
		var night_205_rad: float = compute_solar_elevation_rad_from_hour(20.5)
		solar_elev_rad = lerpf(deg_to_rad(8.5), night_205_rad, post_dusk_t)

	var sun_height: float = sin(solar_elev_rad)
	var is_night: bool = (not anomalous_active) and (not is_explicit_dusk_preset) and (sun_height < -0.05 or (condition_id == "night" and use_preset_hour))
	var raw_daylight: float = clampf((sun_height + 0.08) / 0.52, 0.0, 1.0)
	if is_night:
		raw_daylight = clampf((sun_height + 0.14) / 0.18, 0.0, 0.04)

	# Light direction: sun above horizon during day, opposite moon pitch at night, elevated god-ray pitch in Opt 3.
	var light_elev_rad: float = solar_elev_rad
	if anomalous_active:
		var an_p: Dictionary = ANOMALOUS_PROFILES[anomalous_mode] as Dictionary
		light_elev_rad = deg_to_rad(float(an_p["sun_elevation_deg"]))
	elif is_night:
		light_elev_rad = asin(clampf(maxf(-sun_height, 0.25), 0.18, 0.72))

	var sun_dir: Vector3 = compute_sun_direction(light_elev_rad, azimuth_deg)
	var sun_rot_deg: Vector3 = compute_sun_rotation_degrees(light_elev_rad, azimuth_deg)

	# Start from calibrated condition preset parameters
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
	var preset_ssao_scale: float = float(preset_cfg.get("ssao_intensity_scale", 1.0))
	var lantern_lift: float = float(preset_cfg.get("lantern_lift_multiplier", lerpf(1.25, 1.0, raw_daylight)))
	var effective_daylight: float = raw_daylight

	var clock_blend_emissive_a: String = ""
	var clock_blend_emissive_b: String = ""
	var clock_blend_emissive_t: float = -1.0
	# Smooth hour-to-hour daytime progression in clear clock-driven mode (zero hard step jumps at 08:20, 09:25, 15:30, or 17:30).
	if not anomalous_active and not has_explicit_preset and not use_preset_hour and not is_overcast_or_rain and not is_night:
		var blend_a: Dictionary = {}
		var blend_b: Dictionary = {}
		var blend_t: float = -1.0
		if tod_h >= 8.0 and tod_h <= 10.5:
			blend_a = PRESET_CONFIGS["dawn_clear"] as Dictionary
			blend_b = PRESET_CONFIGS["noon_clear"] as Dictionary
			blend_t = smoothstep(8.0, 10.5, tod_h)
			clock_blend_emissive_a = "dawn_clear"
			clock_blend_emissive_b = "noon_clear"
			clock_blend_emissive_t = blend_t
		elif tod_h >= 14.75 and tod_h <= 17.25:
			blend_a = PRESET_CONFIGS["noon_clear"] as Dictionary
			blend_b = PRESET_CONFIGS["dusk"] as Dictionary
			blend_t = smoothstep(14.75, 17.25, tod_h)
			clock_blend_emissive_a = "noon_clear"
			clock_blend_emissive_b = "dusk"
			clock_blend_emissive_t = blend_t
		if blend_t >= 0.0:
			sun_color = (blend_a["sun_color"] as Color).lerp(blend_b["sun_color"] as Color, blend_t)
			sun_energy = lerpf(float(blend_a["sun_energy"]), float(blend_b["sun_energy"]), blend_t)
			sun_angular_dist = lerpf(float(blend_a["sun_angular_distance_deg"]), float(blend_b["sun_angular_distance_deg"]), blend_t)
			ambient_energy = lerpf(float(blend_a["ambient_energy"]), float(blend_b["ambient_energy"]), blend_t)
			ambient_sky_contrib = lerpf(float(blend_a["ambient_sky_contribution"]), float(blend_b["ambient_sky_contribution"]), blend_t)
			ambient_color = (blend_a["ambient_color"] as Color).lerp(blend_b["ambient_color"] as Color, blend_t)
			sky_top = (blend_a["sky_top_color"] as Color).lerp(blend_b["sky_top_color"] as Color, blend_t)
			sky_horizon = (blend_a["sky_horizon_color"] as Color).lerp(blend_b["sky_horizon_color"] as Color, blend_t)
			ground_bottom = (blend_a["ground_bottom_color"] as Color).lerp(blend_b["ground_bottom_color"] as Color, blend_t)
			ground_horizon = (blend_a["ground_horizon_color"] as Color).lerp(blend_b["ground_horizon_color"] as Color, blend_t)
			sky_energy_mult = lerpf(float(blend_a["sky_energy_multiplier"]), float(blend_b["sky_energy_multiplier"]), blend_t)
			exposure = lerpf(float(blend_a["tonemap_exposure"]), float(blend_b["tonemap_exposure"]), blend_t)
			tonemap_white = lerpf(float(blend_a["tonemap_white"]), float(blend_b["tonemap_white"]), blend_t)
			adj_contrast = lerpf(float(blend_a["adjustment_contrast"]), float(blend_b["adjustment_contrast"]), blend_t)
			adj_saturation = lerpf(float(blend_a["adjustment_saturation"]), float(blend_b["adjustment_saturation"]), blend_t)
			base_vf_density = lerpf(float(blend_a["volumetric_fog_density"]), float(blend_b["volumetric_fog_density"]), blend_t)
			vf_albedo = (blend_a["volumetric_fog_albedo"] as Color).lerp(blend_b["volumetric_fog_albedo"] as Color, blend_t)
			vf_anisotropy = lerpf(float(blend_a["volumetric_fog_anisotropy"]), float(blend_b["volumetric_fog_anisotropy"]), blend_t)
			god_ray_energy = lerpf(float(blend_a["god_ray_energy"]), float(blend_b["god_ray_energy"]), blend_t)
			preset_ssao_scale = lerpf(float(blend_a.get("ssao_intensity_scale", 1.0)), float(blend_b.get("ssao_intensity_scale", 1.0)), blend_t)
			lantern_lift = lerpf(float(blend_a.get("lantern_lift_multiplier", 1.0)), float(blend_b.get("lantern_lift_multiplier", 1.0)), blend_t)

	var twilight_blend_used: float = 1.0
	if not anomalous_active:
		if is_night:
			effective_daylight = 0.02
		else:
			if condition_id == "rain":
				var storm_w: float = clampf(0.35 + rain_intensity * 0.55 + (0.20 if weather_id == "storm" else 0.0), 0.0, 1.0)
				sun_energy = lerpf(sun_energy, 0.72, storm_w * 0.40)
				ambient_energy = lerpf(ambient_energy, 0.60, storm_w * 0.25)
				effective_daylight = raw_daylight * lerpf(0.68, 0.50, storm_w)
			elif condition_id == "overcast":
				var overcast_w: float = clampf((cloud_cover - 0.55) / 0.45, 0.0, 1.0)
				sun_energy = lerpf(sun_energy, 1.18, overcast_w * 0.35)
				effective_daylight = raw_daylight * lerpf(0.85, 0.72, overcast_w)
				if weather_id == "snow":
					var is_alpine_snow: bool = biome_sub_id == "alpine_frost_ridge" or biome_id in ["alpine_snowpeak", "highland_alpine", "frostgate"] or biome_altitude_m >= 120.0
					if is_alpine_snow:
						sky_top = sky_top.lerp(Color(0.56, 0.70, 0.88, 1.0), 0.38)
						sky_horizon = sky_horizon.lerp(Color(0.88, 0.94, 0.99, 1.0), 0.56)
						ambient_color = ambient_color.lerp(Color(0.64, 0.78, 0.96, 1.0), 0.36)
						vf_albedo = Color(0.90, 0.94, 0.99, 1.0)
						sky_energy_mult = maxf(sky_energy_mult, 1.22)
					else:
						sky_horizon = sky_horizon.lerp(Color(0.85, 0.90, 0.96, 1.0), 0.45)
						vf_albedo = Color(0.86, 0.91, 0.96, 1.0)
				elif weather_id == "valley_mist":
					sky_horizon = sky_horizon.lerp(Color(0.76, 0.83, 0.90, 1.0), 0.38)
					vf_albedo = Color(0.76, 0.84, 0.91, 1.0)
					vf_anisotropy = 0.56
				elif weather_id == "ash_storm":
					sky_horizon = sky_horizon.lerp(Color(0.56, 0.40, 0.32, 1.0), 0.55)
					vf_albedo = Color(0.58, 0.46, 0.38, 1.0)
					vf_anisotropy = 0.38
			else:
				# Clear conditions (`dawn_clear`, `noon_clear`, `dusk`): preserve strong sun-to-sky bounce contrast
				# while allowing lively fair-weather cumulus cover (<= 0.42) without starving direct sun energy.
				var cloud_damp: float = clampf(maxf(cloud_cover - 0.42, 0.0) * 0.28, 0.0, 0.12)
				sun_energy = maxf(sun_energy * (1.0 - cloud_damp), ambient_energy * 4.5)
				var cold_w: float = clampf((2.0 - temperature_c) / 22.0, 0.0, 0.18)
				var hot_w: float = clampf((temperature_c - 28.0) / 22.0, 0.0, 0.18)
				if cold_w > 0.0:
					sky_horizon = sky_horizon.lerp(Color(0.76, 0.86, 0.96, 1.0), cold_w)
				elif hot_w > 0.0:
					sky_horizon = sky_horizon.lerp(Color(0.98, 0.76, 0.52, 1.0), hot_w)

			if weather_id == "ashfall":
				# Charred tephra haze + darkened basalt-ash sky zenith + warm ember rim bounce
				# matching w16_volcanic_ashfall_curtain.js atmosphereProfile without blowing highlights.
				sun_color = sun_color.lerp(Color(0.96, 0.72, 0.50, 1.0), 0.42)
				sun_energy = minf(sun_energy * 0.78, 0.92)
				ambient_color = ambient_color.lerp(Color(0.56, 0.34, 0.22, 1.0), 0.38)
				sky_top = sky_top.lerp(Color(0.188, 0.161, 0.153, 1.0), 0.62)
				sky_horizon = sky_horizon.lerp(Color(0.451, 0.365, 0.322, 1.0), 0.58)
				ground_bottom = ground_bottom.lerp(Color(0.106, 0.094, 0.094, 1.0), 0.52)
				ground_horizon = ground_horizon.lerp(Color(0.32, 0.24, 0.20, 1.0), 0.48)
				sky_energy_mult = minf(sky_energy_mult, 0.68)
				vf_albedo = Color(0.361, 0.310, 0.286, 1.0)
				vf_emission = Color(0.231, 0.094, 0.043, 1.0)
				vf_emission_energy = 0.06
				vf_anisotropy = 0.44
				glow_intensity = minf(glow_intensity, 0.32)
				lantern_lift = maxf(lantern_lift, 1.15)
				effective_daylight = minf(effective_daylight, raw_daylight * 0.58)

			# Weather-driven volumetric fog density:
			# - Clear midday stays ultra-crisp in [0.0018, 0.0025] (zero milky washout).
			# - Overcast, rain, and valley mist scale cleanly via WeatherState & BiomeAtmosphere.
			var tier_vf_scale: float = float(tier_profile["volumetric_fog_density_scale"])
			var weather_vf_mult: float = 1.0 + clampf(fog_bias, -0.35, 0.65) * 0.45
			if weather_id == "valley_mist":
				base_vf_density = maxf(base_vf_density, 0.0056)
			elif weather_id == "ashfall":
				base_vf_density = maxf(base_vf_density, 0.0064)
				weather_vf_mult = maxf(weather_vf_mult, 1.08)
			elif condition_id == "rain":
				weather_vf_mult += rain_intensity * 0.25 + wetness * 0.12
			elif condition_id == "overcast":
				weather_vf_mult += wetness * 0.10
			var scaled_vf: float = base_vf_density * tier_vf_scale * weather_vf_mult * biome_fog_mult * altitude_clarity * interior_fog_damp
			if condition_id == "noon_clear" and weather_id == "clear" and not is_indoors and absf(biome_fog_mult - 1.0) < 0.05 and absf(fog_bias) < 0.05:
				base_vf_density = clampf(scaled_vf, VOLUMETRIC_FOG_DENSITY_CLEAR_MIN, VOLUMETRIC_FOG_DENSITY_CLEAR_MAX)
			elif is_indoors:
				base_vf_density = clampf(scaled_vf, 0.0004, VOLUMETRIC_FOG_DENSITY_MAX)
			else:
				base_vf_density = clampf(scaled_vf, VOLUMETRIC_FOG_DENSITY_MIN, VOLUMETRIC_FOG_DENSITY_MAX)

		# Smooth dusk-to-night and night-to-dawn twilight curves with zero flash or step jump
		# at 5.77h / 18.5h / 19.5h / 20.5h while keeping nocturnal streets readable (never crushed #000000).
		var is_wet_night_preset: bool = (preset_id == "wet_night") or (is_night and (weather_id in ["rain", "storm"] or rain_intensity >= 0.25))
		var is_golden_dusk_protected: bool = (
			not is_night
			and not is_overcast_or_rain
			and (
				is_explicit_dusk_preset
				or is_golden_dusk_hour
			)
		)
		var is_overcast_dusk_hour: bool = (
			not is_night
			and is_overcast_or_rain
			and not use_preset_hour
			and tod_h >= 17.0
			and tod_h <= 18.5
		)
		var night_vf_target: float = (0.0044 if is_wet_night_preset else 0.0024) * float(tier_profile["volumetric_fog_density_scale"]) * biome_fog_mult * altitude_clarity * interior_fog_damp
		night_vf_target = clampf(night_vf_target, 0.0004 if is_indoors else VOLUMETRIC_FOG_DENSITY_MIN, VOLUMETRIC_FOG_DENSITY_MAX)

		var twilight_top: float = 0.215 if tod_h < 12.0 else 0.148
		var twilight_bot: float = -0.28 if tod_h < 12.0 else -0.38
		if is_night or (sun_height < twilight_top and not has_explicit_preset and not is_golden_dusk_protected and not is_overcast_dusk_hour):
			var twilight: float = smoothstep(twilight_bot, twilight_top, sun_height)
			if is_night and condition_id == "night" and (use_preset_hour or preset_id == "wet_night"):
				twilight = 0.0
			twilight_blend_used = twilight
			# In clock-driven twilight (clear, overcast, or rain), anchor the bright endpoint to the matching daytime weather
			# so crossing the 5.2h / 19.5h condition_id label boundary never causes a preset step-jump.
			if twilight > 0.001 and not has_explicit_preset and not use_preset_hour and condition_id == "night":
				var tw_is_rain: bool = weather_id in ["rain", "storm"] or rain_intensity >= 0.25
				var tw_is_overcast: bool = (not tw_is_rain) and (weather_id in ["overcast", "snow", "valley_mist", "ashfall", "ash_storm"] or cloud_cover >= 0.62)
				var tw_day_key: String = "rain" if tw_is_rain else ("overcast" if tw_is_overcast else ("dawn_clear" if tod_h < 12.0 else "dusk"))
				var tw_day_cfg: Dictionary = PRESET_CONFIGS[tw_day_key] as Dictionary
				sun_energy = float(tw_day_cfg["sun_energy"])
				sun_color = tw_day_cfg["sun_color"] as Color
				ambient_energy = float(tw_day_cfg["ambient_energy"])
				ambient_color = tw_day_cfg["ambient_color"] as Color
				ambient_sky_contrib = float(tw_day_cfg["ambient_sky_contribution"])
				sky_top = tw_day_cfg["sky_top_color"] as Color
				sky_horizon = tw_day_cfg["sky_horizon_color"] as Color
				ground_bottom = tw_day_cfg["ground_bottom_color"] as Color
				ground_horizon = tw_day_cfg["ground_horizon_color"] as Color
				sky_energy_mult = float(tw_day_cfg["sky_energy_multiplier"])
				exposure = float(tw_day_cfg["tonemap_exposure"])
				tonemap_white = float(tw_day_cfg["tonemap_white"])
				adj_contrast = float(tw_day_cfg["adjustment_contrast"])
				adj_saturation = float(tw_day_cfg["adjustment_saturation"])
				vf_albedo = tw_day_cfg["volumetric_fog_albedo"] as Color
				vf_anisotropy = float(tw_day_cfg["volumetric_fog_anisotropy"])
				god_ray_energy = float(tw_day_cfg["god_ray_energy"])
				lantern_lift = float(tw_day_cfg["lantern_lift_multiplier"])
				if tw_is_rain:
					var tw_storm_w: float = clampf(0.35 + rain_intensity * 0.55 + (0.20 if weather_id == "storm" else 0.0), 0.0, 1.0)
					sun_energy = lerpf(sun_energy, 0.72, tw_storm_w * 0.40)
					ambient_energy = lerpf(ambient_energy, 0.60, tw_storm_w * 0.25)
				elif tw_is_overcast:
					var tw_ov_w: float = clampf((cloud_cover - 0.55) / 0.45, 0.0, 1.0)
					sun_energy = lerpf(sun_energy, 1.18, tw_ov_w * 0.35)
			var night_sun_e: float = 0.31 if is_wet_night_preset else 0.33
			var night_sun_c: Color = Color(0.58, 0.73, 0.98, 1.0) if is_wet_night_preset else Color(0.60, 0.74, 0.98, 1.0)
			var night_amb_e: float = 0.24 if is_wet_night_preset else 0.195
			var night_amb_c: Color = Color(0.24, 0.35, 0.56, 1.0) if is_wet_night_preset else Color(0.22, 0.32, 0.56, 1.0)
			var night_sky_top: Color = Color(0.058, 0.102, 0.225, 1.0) if is_wet_night_preset else Color(0.042, 0.078, 0.185, 1.0)
			var night_sky_hor: Color = Color(0.155, 0.230, 0.375, 1.0) if is_wet_night_preset else Color(0.115, 0.180, 0.335, 1.0)
			var night_gnd_bot: Color = Color(0.095, 0.125, 0.195, 1.0) if is_wet_night_preset else Color(0.078, 0.105, 0.175, 1.0)
			var night_gnd_hor: Color = Color(0.155, 0.205, 0.310, 1.0) if is_wet_night_preset else Color(0.120, 0.165, 0.275, 1.0)
			var night_lantern_lift: float = 2.15 if is_wet_night_preset else 2.45
			sun_energy = lerpf(night_sun_e, sun_energy, twilight)
			sun_color = night_sun_c.lerp(sun_color, twilight)
			ambient_energy = lerpf(night_amb_e, ambient_energy, twilight)
			ambient_color = night_amb_c.lerp(ambient_color, twilight)
			ambient_sky_contrib = lerpf(0.70 if is_wet_night_preset else 0.68, ambient_sky_contrib, twilight)
			sky_top = night_sky_top.lerp(sky_top, twilight)
			# Bounded-slope alpenglow linger curve (avoids sqrt(t) infinite derivative at t -> 0)
			var horizon_twilight: float = clampf(twilight * (1.28 - 0.28 * twilight), 0.0, 1.0)
			sky_horizon = night_sky_hor.lerp(sky_horizon, horizon_twilight)
			ground_bottom = night_gnd_bot.lerp(ground_bottom, twilight)
			ground_horizon = night_gnd_hor.lerp(ground_horizon, twilight)
			sky_energy_mult = lerpf(0.58 if is_wet_night_preset else 0.56, sky_energy_mult, twilight)
			exposure = lerpf(1.01, exposure, twilight)
			tonemap_white = lerpf(5.0, tonemap_white, twilight)
			adj_contrast = lerpf(1.04, adj_contrast, twilight)
			adj_saturation = lerpf(1.03 if is_wet_night_preset else 1.06, adj_saturation, twilight)
			base_vf_density = lerpf(night_vf_target, base_vf_density, twilight)
			vf_albedo = (Color(0.28, 0.37, 0.54, 1.0) if is_wet_night_preset else Color(0.22, 0.31, 0.50, 1.0)).lerp(vf_albedo, twilight)
			vf_anisotropy = lerpf(0.56 if is_wet_night_preset else 0.50, vf_anisotropy, twilight)
			god_ray_energy = lerpf(0.36 if is_wet_night_preset else 0.42, god_ray_energy, twilight)
			lantern_lift = lerpf(night_lantern_lift, lantern_lift, twilight)
			effective_daylight = lerpf(0.02, maxf(effective_daylight, 0.02), twilight)
		elif is_overcast_dusk_hour:
			# Keep overcast/rain at 17:00..18:30 gently readable without ever boosting sun_energy above midday overcast/rain.
			var ov_t: float = lerpf(0.78, 1.0, smoothstep(-0.05, 0.148, sun_height))
			sun_energy = maxf(sun_energy * ov_t, 0.42)
			ambient_energy = maxf(ambient_energy * lerpf(0.84, 1.0, ov_t), 0.38)
			sky_energy_mult = maxf(sky_energy_mult * lerpf(0.84, 1.0, ov_t), 0.66)
			effective_daylight = maxf(effective_daylight, 0.28)
		elif is_golden_dusk_protected:
			# Preserve warm golden-hour readability across 17:00..18:30 & explicit dusk/sundown_golden presets
			# (never crush dusk 17:45 down to dark midnight luminance, and match twilight=1.0 seamlessly at 18:30).
			if sun_height < 0.148:
				var dusk_t: float = lerpf(0.86, 1.0, smoothstep(-0.05, 0.148, sun_height))
				sun_energy = maxf(sun_energy * dusk_t, 1.72)
				ambient_energy = maxf(ambient_energy * lerpf(0.90, 1.0, dusk_t), 0.42)
				sky_energy_mult = maxf(sky_energy_mult * lerpf(0.90, 1.0, dusk_t), 0.86)
			effective_daylight = maxf(effective_daylight, 0.42)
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
		if twilight_blend_used <= 0.001:
			var night_scale: float = float(tier_profile["volumetric_fog_density_scale"])
			var night_base_vf: float = 0.0044 if (preset_id == "wet_night" or weather_id in ["rain", "storm"] or rain_intensity >= 0.25) else 0.0024
			var night_vf: float = night_base_vf * night_scale * biome_fog_mult * altitude_clarity * interior_fog_damp
			base_vf_density = clampf(night_vf, 0.0004 if is_indoors else VOLUMETRIC_FOG_DENSITY_MIN, VOLUMETRIC_FOG_DENSITY_MAX)
		if weather_id == "ashfall":
			sky_top = sky_top.lerp(Color(0.106, 0.094, 0.094, 1.0), 0.50)
			sky_horizon = sky_horizon.lerp(Color(0.32, 0.21, 0.16, 1.0), 0.45)
			ambient_color = ambient_color.lerp(Color(0.46, 0.26, 0.16, 1.0), 0.32)
			vf_albedo = Color(0.28, 0.22, 0.20, 1.0)
			vf_emission = Color(0.231, 0.094, 0.043, 1.0)
			vf_emission_energy = 0.05
			vf_anisotropy = 0.44
			base_vf_density = clampf(maxf(base_vf_density, 0.0056), 0.0004 if is_indoors else VOLUMETRIC_FOG_DENSITY_MIN, VOLUMETRIC_FOG_DENSITY_MAX)

	# Apply BiomeAtmosphere + sub-biome + under-canopy tints and sky-horizon-fog harmony.
	# Attenuate bright daytime biome sky tints softly at night so starlit night skies remain crisp & nocturnal.
	var biome_night_scale: float = lerpf(0.28, 1.0, clampf(effective_daylight * 2.2, 0.0, 1.0))
	if biome_sky_tint_w > 0.0:
		var b_sky: Color = biome_mood["sky_tint"] as Color
		var eff_sky_w: float = biome_sky_tint_w * biome_night_scale
		sky_horizon = sky_horizon.lerp(b_sky, eff_sky_w)
		if biome_sub_id == "alpine_frost_ridge" or biome_id in ["alpine_snowpeak", "highland_alpine", "frostgate"] or biome_altitude_m >= 120.0:
			sky_top = sky_top.lerp(b_sky, eff_sky_w * 0.45)
		vf_albedo = vf_albedo.lerp(b_sky, clampf(eff_sky_w * 0.55, 0.0, 0.22))
	if biome_amb_tint_w > 0.0:
		var b_amb: Color = biome_mood["ambient_tint"] as Color
		var eff_amb_w: float = biome_amb_tint_w * lerpf(0.35, 1.0, clampf(effective_daylight * 2.2, 0.0, 1.0))
		ambient_color = ambient_color.lerp(b_amb, eff_amb_w)
	if bool(biome_mood["has_mood"]) and biome_canopy_dim < 0.999 and not anomalous_active:
		sun_energy *= lerpf(1.0, biome_canopy_dim, 0.72)
		ambient_energy *= lerpf(1.0, biome_canopy_dim, 0.35)
		vf_albedo = vf_albedo.lerp(biome_mood["ambient_tint"] as Color, clampf(biome_amb_tint_w * 0.50 * biome_night_scale, 0.0, 0.22))

	# Apply InteriorExposure modulation cleanly (PEEPER P0.3 indoor exposure, SSAO, SSIL & 28m fog focus)
	ambient_energy = maxf(ambient_energy * interior_amb_scale, 0.05)
	if is_indoors:
		ambient_sky_contrib = lerpf(ambient_sky_contrib, indoor_sky_target, enclosure_01)
	exposure = clampf(exposure + interior_exp_offset, 0.70, 1.35)
	var base_ssao_intensity: float = float(tier_profile["ssao_intensity"])
	var eff_ssao_radius: float = float(tier_profile["ssao_radius"])
	var eff_ssao_intensity: float = snappedf(base_ssao_intensity * preset_ssao_scale * interior_ssao_scale, 0.001) if bool(tier_profile["ssao_enabled"]) else 0.0
	var eff_ssao_power: float = float(tier_profile["ssao_power"])
	var eff_ssao_detail: float = float(tier_profile["ssao_detail"])
	var eff_ssao_light_affect: float = float(tier_profile["ssao_light_affect"])
	var eff_ssao_ao_channel: float = float(tier_profile["ssao_ao_channel_affect"])
	var eff_ssil_intensity: float = float(tier_profile["ssil_intensity"])
	if is_indoors:
		eff_ssao_radius = lerpf(eff_ssao_radius, float(peeper.get("indoor_ssao_radius", 0.48)), enclosure_01)
		if bool(tier_profile["ssao_enabled"]):
			eff_ssao_intensity = snappedf(lerpf(base_ssao_intensity * preset_ssao_scale, float(peeper.get("indoor_ssao_intensity", 2.05)), enclosure_01), 0.001)
		eff_ssao_power = lerpf(eff_ssao_power, float(peeper.get("indoor_ssao_power", 1.75)), enclosure_01)
		eff_ssao_detail = lerpf(eff_ssao_detail, float(peeper.get("indoor_ssao_detail", 0.85)), enclosure_01)
		eff_ssao_light_affect = lerpf(eff_ssao_light_affect, float(peeper.get("ssao_light_affect_indoor", 0.22)), enclosure_01)
		eff_ssao_ao_channel = lerpf(eff_ssao_ao_channel, float(peeper.get("indoor_ao_channel_affect", 0.38)), enclosure_01)
		if bool(tier_profile["ssil_enabled"]):
			eff_ssil_intensity = lerpf(eff_ssil_intensity, float(peeper.get("indoor_ssil_intensity", 1.25)), enclosure_01)

	# Tier-governed toggles (never clobbered by weather ticks!)
	var allow_vol_fog_opt: bool = bool(options.get("enable_volumetric_fog", weather_state.get("enable_volumetric_fog", true)))
	var vf_enabled: bool = bool(tier_profile["volumetric_fog_enabled"]) and allow_vol_fog_opt
	var vf_length_m: float = float(tier_profile["volumetric_fog_length_m"]) if vf_enabled else 0.0
	var vf_detail_spread: float = float(tier_profile["volumetric_fog_detail_spread"])
	var vf_gi_inject: float = 0.44
	var vf_ambient_inject: float = 0.22
	if is_indoors:
		if vf_enabled:
			vf_length_m = lerpf(vf_length_m, float(peeper.get("indoor_fog_length_m", 28.0)), enclosure_01)
		vf_detail_spread = lerpf(vf_detail_spread, float(peeper.get("indoor_fog_detail_spread", 1.35)), enclosure_01)
		vf_anisotropy = lerpf(vf_anisotropy, float(peeper.get("indoor_fog_anisotropy", 0.62)), enclosure_01)
		vf_gi_inject = lerpf(vf_gi_inject, float(peeper.get("indoor_fog_gi_inject", 0.55)), enclosure_01)
		vf_ambient_inject = lerpf(vf_ambient_inject, float(peeper.get("indoor_fog_ambient_inject", 0.05)), enclosure_01)

	# PEEPER P1.1: Filmic SCREEN glow + 5-level curve from lighting_peeper SSOT.
	# Smoothly blend day <-> dusk/night glow when clock-driven so there is zero step-jump at 05:45 or 15:30.
	var glow_dark_t: float = 0.0
	if is_indoors:
		glow_dark_t = 1.0
	elif has_explicit_preset or use_preset_hour:
		glow_dark_t = 1.0 if (is_night or condition_id in ["dusk", "night"]) else 0.0
	elif tod_h >= 4.5 and tod_h <= 7.5:
		glow_dark_t = 1.0 - twilight_blend_used
	elif is_night:
		glow_dark_t = 1.0
	elif tod_h >= 14.75 and tod_h <= 17.25:
		glow_dark_t = smoothstep(14.75, 17.25, tod_h)
	elif tod_h > 17.25 or tod_h < 4.5:
		glow_dark_t = 1.0
	else:
		glow_dark_t = 0.0
	glow_bloom = lerpf(float(peeper.get("glow_bloom_day", 0.03)), float(peeper.get("glow_bloom_night_indoor", 0.06)), glow_dark_t)
	glow_hdr_threshold = lerpf(float(peeper.get("glow_hdr_threshold_day", 1.25)), float(peeper.get("glow_hdr_threshold_night_indoor", 1.10)), glow_dark_t)
	glow_intensity = lerpf(float(peeper.get("glow_intensity_day", 0.42)), float(peeper.get("glow_intensity_night_indoor", 0.58)), glow_dark_t)
	if weather_id == "ashfall":
		glow_intensity = minf(glow_intensity, 0.36)
	var glow_hdr_scale: float = float(peeper.get("glow_hdr_scale", 1.8))
	var glow_blend_mode: int = _parse_glow_blend_mode(peeper.get("glow_blend_mode", "screen"))
	var glow_levels: Array = (peeper.get("glow_levels", [0.0, 0.38, 0.72, 0.48, 0.22, 0.08, 0.0]) as Array).duplicate(true)

	# PEEPER P1.3: Figure-ground readability coupling (actor silhouette rim + hero micro-fill + contact decal)
	var fg_dark_w: float = clampf(maxf(enclosure_01 if is_indoors else 0.0, 1.0 - effective_daylight), 0.0, 1.0)
	var fg_rim_strength: float = lerpf(
		float(peeper.get("actor_rim_strength_outdoor", 0.24)),
		float(peeper.get("actor_rim_strength_indoor_night", 0.38)),
		fg_dark_w
	)
	var fg_rim_tint: float = float(peeper.get("actor_rim_tint", 0.65))
	var fg_rim_color: Color = Color(0.82, 0.90, 1.0, 1.0) if is_indoors else (
		Color(1.0, 0.84, 0.62, 1.0) if is_night else Color(0.86, 0.92, 1.0, 1.0)
	)
	var fg_fill_w: float = clampf(maxf(enclosure_01 if is_indoors else 0.0, 1.0 - effective_daylight * 1.4), 0.0, 1.0)
	var fg_hero_fill_energy: float = lerpf(0.0, float(peeper.get("hero_micro_fill_energy_night_indoor", 0.42)), fg_fill_w)
	var fg_hero_fill_range: float = float(peeper.get("hero_micro_fill_range_m", 2.6))
	var reproj_reset: bool = bool(options.get("temporal_reprojection_reset", weather_state.get("temporal_reprojection_reset", false)))
	var reproj_enabled: bool = bool(tier_profile["temporal_reprojection_enabled"])
	var reproj_amount: float = 0.0 if (reproj_reset or not reproj_enabled) else float(tier_profile["temporal_reprojection_amount"])
	var final_god_ray_energy: float = god_ray_energy if bool(tier_profile["secondary_god_rays_enabled"]) else 0.0

	# Unified aerial shader or global volumetric fog owns extinction -> built-in distance fog MUST stay disabled (0 double fog!)
	var unified_aerial_active: bool = bool(options.get("unified_aerial_active", weather_state.get("unified_aerial_active", true)))
	var legacy_fog_enabled: bool = (not unified_aerial_active) and (not (vf_enabled and base_vf_density > 0.0))
	var v5_baseline_id: String = normalize_v5_baseline_id(condition_id)
	var is_rainy_wet: bool = (
		condition_id == "rain"
		or preset_id == "wet_night"
		or preset_id == "overcast_rain"
		or weather_id in ["rain", "storm"]
		or rain_intensity >= 0.25
	)
	var clamped_roughness_bias: float = clampf(float(preset_cfg.get("roughness_bias", -0.26 if is_rainy_wet else 0.0)), -MAX_WET_ROUGHNESS_DROP, 0.25)
	var clamped_spec_scale: float = clampf(float(preset_cfg.get("specular_scale", WET_NIGHT_SPECULAR_BALANCE if (is_night and is_rainy_wet) else 1.0)), 0.25, 1.45)
	var puddle_mask_strength: float = clampf(wetness * (0.85 if is_rainy_wet else 0.25), 0.0, 0.85)
	var dual_weather_key: String = "wet_night" if (is_night and is_rainy_wet) else normalize_dual_benchmark_weather_id(preset_id if PRESET_CONFIGS.has(preset_id) else condition_id)
	var emissive_profile: Dictionary = get_all_weather_emissive_profile(dual_weather_key, {
		"cloud_cover": cloud_cover,
		"rain_intensity": rain_intensity,
	})
	if clock_blend_emissive_t >= 0.0 and not has_explicit_preset and not use_preset_hour:
		var em_a_cfg: Dictionary = get_all_weather_emissive_profile(clock_blend_emissive_a, {"cloud_cover": cloud_cover, "rain_intensity": rain_intensity})
		var em_b_cfg: Dictionary = get_all_weather_emissive_profile(clock_blend_emissive_b, {"cloud_cover": cloud_cover, "rain_intensity": rain_intensity})
		for em_k: String in ["overcast_window_emissive_boost", "window_emissive_boost", "shopfront_emissive_boost", "lantern_emissive_boost", "fixture_light_power", "fixture_volumetric_energy", "lantern_lift_multiplier"]:
			emissive_profile[em_k] = snappedf(lerpf(float(em_a_cfg.get(em_k, 0.0)), float(em_b_cfg.get(em_k, 0.0)), clock_blend_emissive_t), 0.001)
	elif twilight_blend_used < 0.999 and not has_explicit_preset and not use_preset_hour:
		var em_day_cfg: Dictionary = emissive_profile
		if condition_id == "night" and twilight_blend_used > 0.001:
			var em_day_key: String = "overcast_rain" if is_rainy_wet else ("overcast" if (weather_id in ["overcast", "snow", "valley_mist", "ashfall", "ash_storm"] or cloud_cover >= 0.62) else ("dawn_clear" if tod_h < 12.0 else "dusk"))
			em_day_cfg = get_all_weather_emissive_profile(em_day_key, {"cloud_cover": cloud_cover, "rain_intensity": rain_intensity})
		var em_night_cfg: Dictionary = get_all_weather_emissive_profile("wet_night" if is_rainy_wet else "night", {"cloud_cover": cloud_cover, "rain_intensity": rain_intensity})
		for em_k2: String in ["overcast_window_emissive_boost", "window_emissive_boost", "shopfront_emissive_boost", "lantern_emissive_boost", "fixture_light_power", "fixture_volumetric_energy", "lantern_lift_multiplier"]:
			emissive_profile[em_k2] = snappedf(lerpf(float(em_night_cfg.get(em_k2, 0.0)), float(em_day_cfg.get(em_k2, 0.0)), twilight_blend_used), 0.001)
	var overcast_win_boost: float = float(emissive_profile.get("overcast_window_emissive_boost", 0.0))

	var tonemap_mode: int = get_preferred_tonemap_mode()
	var tonemap_name: String = get_tonemap_mode_name(tonemap_mode)
	var ratio: float = sun_energy / maxf(ambient_energy, 0.001)
	var transmittance_150m: float = exp(-base_vf_density * 150.0) if vf_enabled else 1.0

	var frame: Dictionary = {
		"schema": SCHEMA_VERSION,
		"writer": WRITER_ID,
		"preset_id": preset_id,
		"condition_id": condition_id,
		"v5_baseline_id": v5_baseline_id,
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
			"shadow_pancake_size": float(tier_profile.get("shadow_pancake_size", 22.0)),
			"shadow_mode": int(tier_profile["shadow_mode"]),
			"shadow_splits": int(tier_profile["directional_shadow_splits"]),
			"shadow_size": int(tier_profile["directional_shadow_size"]),
			"directional_atlas_16_bits": bool(tier_profile.get("directional_atlas_16_bits", true)),
			"positional_shadow_atlas_size": int(tier_profile.get("positional_shadow_atlas_size", 2048)),
			"shadow_max_distance_m": float(tier_profile["directional_shadow_max_distance_m"]),
			"shadow_split_1": float(tier_profile["shadow_split_1"]),
			"shadow_split_2": float(tier_profile["shadow_split_2"]),
			"shadow_split_3": float(tier_profile["shadow_split_3"]),
			"shadow_blend_splits": bool(tier_profile["shadow_blend_splits"]),
			"shadow_fade_start": float(tier_profile["shadow_fade_start"]),
			"shadow_soft_quality": int(tier_profile["shadow_soft_quality"]),
			"contact_shadows_enabled": bool(tier_profile.get("contact_shadows_enabled", norm_tier != "Low")),
			"contact_shadow_range_m": float(tier_profile.get("contact_shadow_range_m", 0.0)),
			"contact_shadow_strength": float(tier_profile.get("contact_shadow_strength", 0.0)),
			"fixture_shadow_lights_max": int(tier_profile.get("fixture_shadow_lights_max", 0)),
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
			"volumetric_fog_samples": int(tier_profile.get("volumetric_fog_samples", 64)) if vf_enabled else 0,
			"volumetric_fog_density": base_vf_density,
			"volumetric_fog_length_m": vf_length_m,
			"volumetric_fog_detail_spread": vf_detail_spread,
			"volumetric_fog_albedo": vf_albedo,
			"volumetric_fog_emission": vf_emission,
			"volumetric_fog_emission_energy": vf_emission_energy,
			"volumetric_fog_anisotropy": clampf(vf_anisotropy, 0.0, 0.85),
			"volumetric_fog_gi_inject": vf_gi_inject,
			"volumetric_fog_ambient_inject": vf_ambient_inject,
			"volumetric_fog_sky_affect": 0.16,
			"volumetric_fog_temporal_reprojection_enabled": reproj_enabled,
			"volumetric_fog_temporal_reprojection_amount": reproj_amount,
		},
		"glow": {
			"enabled": bool(tier_profile["glow_enabled"]),
			"bloom": glow_bloom,
			"intensity": glow_intensity,
			"strength": 1.0,
			"hdr_threshold": glow_hdr_threshold,
			"hdr_scale": glow_hdr_scale,
			"blend_mode": glow_blend_mode,
			"levels": glow_levels,
		},
		"post_fx": {
			"ssao_mode": str(tier_profile["ssao_mode"]),
			"ssao_enabled": bool(tier_profile["ssao_enabled"]),
			"ssao_radius": eff_ssao_radius,
			"ssao_base_intensity": base_ssao_intensity,
			"ssao_condition_scale": snappedf(preset_ssao_scale * interior_ssao_scale, 0.001),
			"ssao_intensity": eff_ssao_intensity,
			"ssao_power": eff_ssao_power,
			"ssao_detail": eff_ssao_detail,
			"ssao_horizon": float(tier_profile["ssao_horizon"]),
			"ssao_sharpness": float(tier_profile["ssao_sharpness"]),
			"ssao_light_affect": eff_ssao_light_affect,
			"ssao_ao_channel_affect": eff_ssao_ao_channel,
			"ssil_mode": str(tier_profile["ssil_mode"]),
			"ssil_enabled": bool(tier_profile["ssil_enabled"]),
			"ssil_radius": float(tier_profile["ssil_radius"]),
			"ssil_intensity": eff_ssil_intensity,
			"ssil_sharpness": float(tier_profile["ssil_sharpness"]),
			"ssil_normal_rejection": float(tier_profile["ssil_normal_rejection"]),
			"sdfgi_mode": str(tier_profile["sdfgi_mode"]),
			"sdfgi_enabled": bool(tier_profile["sdfgi_enabled"]),
			"sdfgi_cascades": int(tier_profile["sdfgi_cascades"]),
			"sdfgi_min_cell_size": float(tier_profile["sdfgi_min_cell_size"]),
			"sdfgi_use_occlusion": bool(tier_profile["sdfgi_use_occlusion"]),
			"sdfgi_read_sky_light": bool(tier_profile.get("sdfgi_read_sky_light", true)),
			"sdfgi_energy": float(tier_profile["sdfgi_energy"]),
			"sdfgi_bounce_feedback": float(tier_profile["sdfgi_bounce_feedback"]),
			"ssr_enabled": bool(tier_profile["ssr_enabled"]),
			"ssr_max_steps": int(tier_profile["ssr_max_steps"]),
			"ssr_fade_in": float(tier_profile["ssr_fade_in"]),
			"ssr_fade_out": float(tier_profile["ssr_fade_out"]),
			"ssr_depth_tolerance": float(tier_profile["ssr_depth_tolerance"]),
			"material_ao_enabled": true,
		},
		"viewport": {
			"aa_mode": str(tier_profile.get("aa_mode", "off")),
			"aa_quality_rank": int(tier_profile.get("aa_quality_rank", 0)),
			"scaling_3d_scale": float(tier_profile.get("scaling_3d_scale", 1.0)),
			"scaling_3d_mode": int(tier_profile.get("scaling_3d_mode", Viewport.SCALING_3D_MODE_BILINEAR)),
			"scaling_3d_mode_name": str(tier_profile.get("scaling_3d_mode_name", "BILINEAR")),
			"fsr2_enabled": bool(tier_profile.get("fsr2_enabled", false)),
			"use_taa": bool(tier_profile.get("use_taa", false)),
			"screen_space_aa": int(tier_profile.get("screen_space_aa", 0)),
			"msaa_3d": int(tier_profile.get("msaa_3d", 0)),
			"double_temporal_aa": bool(tier_profile.get("double_temporal_aa", false)),
			"positional_shadow_atlas_size": int(tier_profile.get("positional_shadow_atlas_size", 2048)),
			"positional_shadow_quad_subdivs": (tier_profile.get("positional_shadow_quad_subdivs", peeper.get("positional_shadow_quad_subdivs", [1, 2, 2, 4])) as Array).duplicate(true),
			"aniso_level": int(tier_profile.get("aniso_level", peeper.get("aniso_level", 16))),
		},
		"figure_ground": {
			"actor_rim_strength": snappedf(fg_rim_strength, 0.001),
			"actor_rim_tint": snappedf(fg_rim_tint, 0.001),
			"actor_rim_color": fg_rim_color,
			"hero_micro_fill_energy": snappedf(fg_hero_fill_energy, 0.001),
			"hero_micro_fill_range_m": snappedf(fg_hero_fill_range, 0.01),
			"hero_micro_fill_volumetric_fog_energy": 0.0,
			"contact_decal_enabled": bool(tier_profile.get("contact_shadows_enabled", norm_tier != "Low")),
			"contact_decal_strength": float(tier_profile.get("contact_shadow_strength", 0.72)),
		},
		"biome_atmo": {
			"biome_id": biome_id,
			"sub_biome_id": biome_sub_id,
			"belt_id": biome_belt_id,
			"canopy_band": biome_canopy_band,
			"canopy_density": biome_canopy_density,
			"elevation_m": biome_altitude_m,
			"fog_density_mult": biome_fog_mult,
			"altitude_m": biome_altitude_m,
			"under_canopy_dim": biome_canopy_dim,
			"temperature_c": temperature_c,
		},
		"interior_exposure": {
			"is_indoors": is_indoors,
			"enclosure_01": enclosure_01,
			"exposure_offset": interior_exp_offset,
			"ambient_scale": interior_amb_scale,
			"fog_damp": interior_fog_damp,
			"ssao_scale": interior_ssao_scale,
			"voxel_gi_preferred": voxel_gi_preferred,
		},
		"cloud_budget": {
			"cloud_steps": int(tier_profile["cloud_steps"]),
			"fog_steps": int(tier_profile["fog_steps"]),
			"cloud_shadow_quality": int(tier_profile["cloud_shadow_quality"]),
			"secondary_god_rays_enabled": bool(tier_profile["secondary_god_rays_enabled"]),
		},
		"emissive": emissive_profile,
		"metrics": {
			"sun_to_ambient_ratio": snappedf(ratio, 0.001),
			"daylight_factor": snappedf(effective_daylight, 0.0001),
			"is_night": is_night,
			"anomalous_active": anomalous_active,
			"anomalous_mode": anomalous_mode,
			"weather_id": weather_id,
			"condition_id": condition_id,
			"dual_benchmark_weather_id": dual_weather_key,
			"lantern_lift_multiplier": lantern_lift,
			"overcast_window_emissive_boost": overcast_win_boost,
			"fog_transmittance_150m": snappedf(transmittance_150m, 0.0001),
		},
		"intent": {
			"time_of_day_h": tod_h,
			"day_phase01": day_phase01,
			"weather_id": weather_id,
			"wetness": wetness,
			"rain_intensity": rain_intensity,
			"wind_vec": wind_vec,
			"cloud_cover": cloud_cover,
			"fog_bias": fog_bias,
			"temperature_c": temperature_c,
			"is_indoors": is_indoors,
			"measured_optics": weather_state.get("measured_optics", {}),
			"anomalous_active": anomalous_active,
			"anomalous_mode": anomalous_mode,
		},
		"calibration": {
			"schema_version": CALIBRATION_SCHEMA_VERSION,
			"active": false,
			"preset_id": "",
			"base_preset_id": preset_id,
			"ablation_profile_id": "plus_ssil_sdfgi_volfog",
			"shadow_experiment_id": "tier_default",
			"near_detail_band_m": [0.0, 80.0],
			"cascade_distances_m": _compute_cascade_distances_m(
				float(tier_profile["directional_shadow_max_distance_m"]),
				int(tier_profile["directional_shadow_splits"]),
				float(tier_profile["shadow_split_1"]),
				float(tier_profile["shadow_split_2"]),
				float(tier_profile["shadow_split_3"])
			),
			"contact_shadows_enabled": bool(tier_profile.get("contact_shadows_enabled", norm_tier != "Low")),
			"contact_shadow_range_m": float(tier_profile.get("contact_shadow_range_m", 0.0)),
			"contact_shadow_strength": float(tier_profile.get("contact_shadow_strength", 0.0)),
			"material_ao_enabled": true,
			"aerial_scatter_active": unified_aerial_active,
			"sdfgi_override_applied": false,
			"surface_calibration": {
				"wetness_bias": wetness,
				"material_roughness_bias": clamped_roughness_bias,
				"material_specular_scale": clamped_spec_scale,
				"roughness_floor": WET_SURFACE_ROUGHNESS_FLOOR,
				"puddle_roughness_floor": PUDDLE_WATER_ROUGHNESS_FLOOR,
				"puddle_mask_modulation": true,
				"puddle_mask_strength": snappedf(puddle_mask_strength, 0.001),
				"puddle_mask_threshold": PUDDLE_MASK_THRESHOLD,
				"global_mirror_glaze_prevented": true,
				"overcast_window_emissive_boost": overcast_win_boost,
				"wet_night_specular_balance": snappedf(WET_NIGHT_SPECULAR_BALANCE if (is_night and is_rainy_wet) else clamped_spec_scale, 0.001),
				"ao_light_affect_max": TEARDOWN_VOXEL_AO_LIGHT_AFFECT_MAX,
				"voxel_albedo_jitter_range": [TEARDOWN_VOXEL_ALBEDO_JITTER_MIN, TEARDOWN_VOXEL_ALBEDO_JITTER_MAX],
				"voxel_roughness_jitter": TEARDOWN_VOXEL_ROUGHNESS_JITTER,
				"no_dusk_masking_required": bool(preset_cfg.get("requires_no_dusk_masking", false)),
			},
			"aerial_calibration": {
				"beta0_scale": 1.0,
				"cerulean_tint": [0.30, 0.52, 0.88],
			},
		},
	}
	if not weather_curtain_id.is_empty():
		(frame["metrics"] as Dictionary)["weather_curtain_id"] = weather_curtain_id
		(frame["intent"] as Dictionary)["weather_curtain_id"] = weather_curtain_id
	frame["sky_clouds"] = build_sky_cloud_export_state(frame)
	frame["frame_signature"] = _compute_frame_signature(frame)
	return _apply_profile_modifiers_to_frame(frame, 0)


# ------------------------------------------------------------------------------
# v0.7 Native Lighting Calibration & Ablation API (`WP-070-M`)
# ------------------------------------------------------------------------------

static func load_calibration_config(
	path: String = CALIBRATION_CONFIG_PATH,
	force_reload: bool = false
) -> Dictionary:
	var target: String = path.strip_edges()
	if target.is_empty():
		target = CALIBRATION_CONFIG_PATH
	if not force_reload and not _calibration_config_cache.is_empty() and _calibration_config_cache_path == target:
		return _calibration_config_cache.duplicate(true)
	if not FileAccess.file_exists(target):
		return {"ok": false, "error": "calibration_config_not_found:" + target}
	var raw: String = FileAccess.get_file_as_string(target)
	if raw.strip_edges().is_empty():
		return {"ok": false, "error": "calibration_config_empty:" + target}
	var parsed: Variant = JSON.parse_string(raw)
	if not (parsed is Dictionary):
		return {"ok": false, "error": "calibration_config_invalid_json:" + target}
	var cfg: Dictionary = (parsed as Dictionary).duplicate(true)
	cfg["ok"] = true
	cfg["_source_path"] = target
	_calibration_config_cache = cfg.duplicate(true)
	_calibration_config_cache_path = target
	return cfg


static func get_calibration_preset_names() -> Array[String]:
	return CALIBRATION_PRESET_IDS.duplicate()


static func get_ablation_profile_names() -> Array[String]:
	return ABLATION_PROFILE_IDS.duplicate()


static func get_shadow_experiment_names() -> Array[String]:
	return SHADOW_EXPERIMENT_IDS.duplicate()


static func normalize_calibration_preset_id(raw_id: String) -> String:
	var clean: String = raw_id.strip_edges().to_lower()
	match clean:
		"a", "a_crisp_daylight", "crisp_daylight", "preset_a":
			return "A_crisp_daylight"
		"b", "b_warm_sun_cool_sky", "warm_sun_cool_sky", "preset_b":
			return "B_warm_sun_cool_sky"
		"c", "c_soft_overcast_wet_stone", "soft_overcast_wet_stone", "preset_c":
			return "C_soft_overcast_wet_stone"
		_:
			return ""


static func normalize_ablation_profile_id(raw_id: String) -> String:
	var clean: String = raw_id.strip_edges().to_lower()
	match clean:
		"sun_sky_base", "stage_1", "stage1", "base":
			return "sun_sky_base"
		"plus_shadows", "stage_2", "stage2", "shadows":
			return "plus_shadows"
		"plus_ssao_ao", "stage_3", "stage3", "ssao_ao":
			return "plus_ssao_ao"
		"plus_ssil_sdfgi_volfog", "stage_4", "stage4", "full", "":
			return "plus_ssil_sdfgi_volfog"
		_:
			return "plus_ssil_sdfgi_volfog"


static func normalize_shadow_experiment_id(raw_val: Variant) -> String:
	if raw_val is int or raw_val is float:
		var iv: int = int(round(float(raw_val)))
		if iv == 240:
			return "240m"
		if iv == 420:
			return "420m"
		if iv == 600:
			return "600m"
		return ""
	var clean: String = str(raw_val).strip_edges().to_lower()
	match clean:
		"240", "240m":
			return "240m"
		"420", "420m":
			return "420m"
		"600", "600m":
			return "600m"
		_:
			return ""


static func get_calibration_preset(preset_id: String, config: Dictionary = {}) -> Dictionary:
	var norm: String = normalize_calibration_preset_id(preset_id)
	if norm.is_empty():
		return {}
	var cfg: Dictionary = config if not config.is_empty() else load_calibration_config()
	var presets: Dictionary = cfg.get("presets", {}) as Dictionary
	if presets.has(norm) and presets[norm] is Dictionary:
		return (presets[norm] as Dictionary).duplicate(true)
	return {}


static func get_ablation_profile(profile_id: String, config: Dictionary = {}) -> Dictionary:
	var norm: String = normalize_ablation_profile_id(profile_id)
	var cfg: Dictionary = config if not config.is_empty() else load_calibration_config()
	var profiles: Dictionary = cfg.get("ablation_profiles", {}) as Dictionary
	if profiles.has(norm) and profiles[norm] is Dictionary:
		return (profiles[norm] as Dictionary).duplicate(true)
	return {
		"profile_id": "plus_ssil_sdfgi_volfog",
		"stage": 4,
		"shadow_enabled": true,
		"contact_shadows_enabled": true,
		"ssao_enabled": true,
		"material_ao_enabled": true,
		"ssil_enabled": true,
		"sdfgi_enabled": true,
		"volumetric_fog_enabled": true,
		"ssr_enabled": true,
		"aerial_scatter_enabled": true,
	}


static func get_reference_materials(config: Dictionary = {}) -> Dictionary:
	var cfg: Dictionary = config if not config.is_empty() else load_calibration_config()
	var mats: Variant = cfg.get("reference_materials", {})
	if mats is Dictionary:
		return (mats as Dictionary).duplicate(true)
	return {}


static func get_target_calibration_windows(config: Dictionary = {}) -> Dictionary:
	var cfg: Dictionary = config if not config.is_empty() else load_calibration_config()
	var wins: Variant = cfg.get("target_windows", {})
	if wins is Dictionary:
		return (wins as Dictionary).duplicate(true)
	return {}


## Pure deterministic v0.7 calibrated lighting frame resolver (`WP-070-M`).
## Completely self-contained per call (reads ZERO residual state from prior presets).
static func resolve_calibrated_frame(
	time_hours: float,
	weather: Dictionary = {},
	tier: String = "High",
	calibration: Dictionary = {}
) -> Dictionary:
	var cfg: Dictionary = {}
	if calibration.has("calibration_config") and calibration["calibration_config"] is Dictionary:
		cfg = (calibration["calibration_config"] as Dictionary).duplicate(true)
	else:
		cfg = load_calibration_config()

	var norm_tier: String = normalize_quality_tier(tier)
	var raw_cal_preset: String = str(calibration.get(
		"preset_id",
		calibration.get("preset", calibration.get("calibration_preset", ""))
	))
	var cal_preset_id: String = normalize_calibration_preset_id(raw_cal_preset)
	var cal_preset: Dictionary = get_calibration_preset(cal_preset_id, cfg) if not cal_preset_id.is_empty() else {}
	var has_cal_preset: bool = not cal_preset.is_empty()

	var raw_ablation: String = str(calibration.get(
		"ablation_profile",
		calibration.get("ablation_profile_id", calibration.get("ablation", "plus_ssil_sdfgi_volfog"))
	))
	var ablation_id: String = normalize_ablation_profile_id(raw_ablation)
	var ablation_cfg: Dictionary = get_ablation_profile(ablation_id, cfg)

	# Build fresh weather copy without mutating caller state
	var eff_weather: Dictionary = weather.duplicate(true)
	if has_cal_preset:
		if not eff_weather.has("weather_id") and not eff_weather.has("everyday_weather"):
			eff_weather["weather_id"] = str(cal_preset.get("default_weather_id", "clear"))
		if not eff_weather.has("cloud_cover") and not eff_weather.has("cloud_cover_01"):
			eff_weather["cloud_cover"] = float(cal_preset.get("cloud_cover", 0.18))
		if not eff_weather.has("wetness") and not eff_weather.has("wet_gloss_01"):
			eff_weather["wetness"] = float(cal_preset.get("wetness_bias", 0.0))

	var eff_time_h: float = DEFAULT_HERO_TIME_OF_DAY_H
	if time_hours >= 0.0:
		eff_time_h = fposmod(time_hours, 24.0)
	elif has_cal_preset:
		eff_time_h = float(cal_preset.get("default_time_hours", DEFAULT_HERO_TIME_OF_DAY_H))

	var azimuth_deg: float = DEFAULT_SUN_AZIMUTH_DEG
	if calibration.has("sun_azimuth_degrees"):
		azimuth_deg = float(calibration["sun_azimuth_degrees"])
	elif eff_weather.has("sun_azimuth_degrees"):
		azimuth_deg = float(eff_weather["sun_azimuth_degrees"])
	elif has_cal_preset:
		azimuth_deg = float(cal_preset.get("sun_azimuth_deg", DEFAULT_SUN_AZIMUTH_DEG))

	var want_aerial: bool = bool(ablation_cfg.get("aerial_scatter_enabled", true)) and bool(calibration.get("unified_aerial_active", true))
	var base_opts: Dictionary = {
		"unified_aerial_active": true,
		"sun_azimuth_degrees": azimuth_deg,
		"enable_volumetric_fog": bool(ablation_cfg.get("volumetric_fog_enabled", true)) and bool(calibration.get("enable_volumetric_fog", true)),
		"temporal_reprojection_reset": bool(calibration.get("temporal_reprojection_reset", false)),
	}
	if has_cal_preset:
		base_opts["preset"] = str(cal_preset.get("base_preset_id", DEFAULT_PRESET_ID))
	elif calibration.has("base_preset") and not str(calibration["base_preset"]).strip_edges().is_empty():
		base_opts["preset"] = str(calibration["base_preset"])
	if calibration.has("use_physical_sky"):
		base_opts["use_physical_sky"] = bool(calibration["use_physical_sky"])

	var frame: Dictionary = resolve_lighting_frame(eff_time_h, eff_weather, norm_tier, base_opts)
	var sun_d: Dictionary = frame["sun"] as Dictionary
	var amb_d: Dictionary = frame["ambient"] as Dictionary
	var sky_d: Dictionary = frame["sky"] as Dictionary
	var tm_d: Dictionary = frame["tonemap"] as Dictionary
	var fog_d: Dictionary = frame["fog"] as Dictionary
	var glow_d: Dictionary = frame["glow"] as Dictionary
	var fx_d: Dictionary = frame["post_fx"] as Dictionary
	var metrics_d: Dictionary = frame["metrics"] as Dictionary
	var intent_d: Dictionary = frame["intent"] as Dictionary

	var anomalous_active: bool = bool(metrics_d.get("anomalous_active", false))

	# 1. Apply full v0.7 calibrated preset block (complete overwrite -> 0 residual across A/B/C)
	var wetness_bias: float = 0.0
	var mat_roughness_bias: float = 0.0
	var mat_specular_scale: float = 1.0
	var aerial_beta0_scale: float = 1.0
	var aerial_cerulean_tint: Array = [0.30, 0.52, 0.88]
	var preset_ssao_scale: float = 1.0
	var preset_ssil_scale: float = 1.0
	var preset_sdfgi_scale: float = 1.0
	var preset_ssao_light_affect: float = -1.0

	if has_cal_preset and not anomalous_active:
		var use_preset_elev: bool = (
			not (eff_weather.has("solar_elevation_rad") and bool(eff_weather.get("has_explicit_solar_elevation", true)))
			and (
				time_hours < 0.0
				or bool(calibration.get("use_preset_sun_elevation", false))
				or absf(eff_time_h - float(cal_preset.get("default_time_hours", -999.0))) < 0.01
			)
		)
		var elev_rad: float = deg_to_rad(float(cal_preset.get("sun_elevation_deg", 30.0))) if use_preset_elev else float(sun_d.get("solar_elevation_rad", compute_solar_elevation_rad_from_hour(eff_time_h)))
		if calibration.has("sun_elevation_deg"):
			elev_rad = deg_to_rad(clampf(float(calibration["sun_elevation_deg"]), -78.0, 78.0))
		var sun_dir: Vector3 = compute_sun_direction(elev_rad, azimuth_deg)
		var sun_rot_deg: Vector3 = compute_sun_rotation_degrees(elev_rad, azimuth_deg)

		sun_d["direction"] = sun_dir
		sun_d["elevation_rad"] = elev_rad
		sun_d["elevation_deg"] = rad_to_deg(elev_rad)
		sun_d["solar_elevation_rad"] = elev_rad
		sun_d["azimuth_deg"] = azimuth_deg
		sun_d["rotation_degrees"] = sun_rot_deg
		sun_d["color"] = _extract_color(cal_preset.get("sun_color", [1.0, 0.9, 0.8]), sun_d["color"] as Color)
		sun_d["energy"] = float(cal_preset.get("sun_energy", sun_d["energy"]))
		sun_d["angular_distance_deg"] = float(cal_preset.get("sun_angular_distance_deg", sun_d["angular_distance_deg"]))
		var tier_p: Dictionary = get_tier_lighting_profile(norm_tier)
		sun_d["volumetric_fog_energy"] = float(cal_preset.get("god_ray_energy", 1.0)) if bool(tier_p["secondary_god_rays_enabled"]) else 0.0

		amb_d["source"] = Environment.AMBIENT_SOURCE_SKY
		amb_d["reflected_source"] = Environment.REFLECTION_SOURCE_SKY
		amb_d["color"] = _extract_color(cal_preset.get("ambient_color", [0.36, 0.56, 0.84]), amb_d["color"] as Color)
		amb_d["energy"] = float(cal_preset.get("ambient_energy", amb_d["energy"]))
		amb_d["sky_contribution"] = float(cal_preset.get("ambient_sky_contribution", amb_d["sky_contribution"]))

		sky_d["top_color"] = _extract_color(cal_preset.get("sky_top_color", [0.13, 0.30, 0.62]), sky_d["top_color"] as Color)
		sky_d["horizon_color"] = _extract_color(cal_preset.get("sky_horizon_color", [0.85, 0.78, 0.70]), sky_d["horizon_color"] as Color)
		sky_d["ground_bottom_color"] = _extract_color(cal_preset.get("ground_bottom_color", [0.12, 0.12, 0.12]), sky_d["ground_bottom_color"] as Color)
		sky_d["ground_horizon_color"] = _extract_color(cal_preset.get("ground_horizon_color", [0.42, 0.42, 0.42]), sky_d["ground_horizon_color"] as Color)
		sky_d["energy_multiplier"] = float(cal_preset.get("sky_energy_multiplier", sky_d["energy_multiplier"]))
		sky_d["sun_angle_max"] = float(cal_preset.get("sun_angle_max", 30.0))
		sky_d["sun_curve"] = float(cal_preset.get("sun_curve", 0.12))

		var pref_tm: int = get_preferred_tonemap_mode()
		tm_d["mode"] = pref_tm
		tm_d["mode_name"] = get_tonemap_mode_name(pref_tm)
		tm_d["exposure"] = float(cal_preset.get("tonemap_exposure", 1.03))
		tm_d["white"] = float(cal_preset.get("tonemap_white", 6.0))
		tm_d["adjustment_enabled"] = bool(cal_preset.get("adjustment_enabled", true))
		tm_d["brightness"] = float(cal_preset.get("adjustment_brightness", 1.0))
		tm_d["contrast"] = float(cal_preset.get("adjustment_contrast", 1.06))
		tm_d["saturation"] = float(cal_preset.get("adjustment_saturation", 1.02))

		var vf_dens: float = clampf(float(cal_preset.get("volumetric_fog_density", 0.0026)), VOLUMETRIC_FOG_DENSITY_MIN, VOLUMETRIC_FOG_DENSITY_MAX)
		if norm_tier == "High":
			vf_dens = minf(vf_dens, 0.0032)
		fog_d["volumetric_fog_density"] = vf_dens
		fog_d["native_base_density"] = float(cal_preset.get("native_fog_density", 0.00030))
		fog_d["volumetric_fog_albedo"] = _extract_color(cal_preset.get("volumetric_fog_albedo", [0.85, 0.88, 0.92]), fog_d["volumetric_fog_albedo"] as Color)
		fog_d["volumetric_fog_anisotropy"] = clampf(float(cal_preset.get("volumetric_fog_anisotropy", 0.62)), 0.0, 0.85)
		fog_d["volumetric_fog_gi_inject"] = float(cal_preset.get("volumetric_fog_gi_inject", 0.40))
		fog_d["volumetric_fog_ambient_inject"] = float(cal_preset.get("volumetric_fog_ambient_inject", 0.18))
		fog_d["volumetric_fog_sky_affect"] = float(cal_preset.get("volumetric_fog_sky_affect", 0.20))
		fog_d["fog_light_color"] = fog_d["volumetric_fog_albedo"]

		glow_d["bloom"] = float(cal_preset.get("glow_bloom", 0.0))
		glow_d["hdr_threshold"] = float(cal_preset.get("glow_hdr_threshold", 1.18))
		glow_d["intensity"] = float(cal_preset.get("glow_intensity", 0.32))

		wetness_bias = clampf(float(cal_preset.get("wetness_bias", 0.0)), 0.0, 1.0)
		mat_roughness_bias = clampf(float(cal_preset.get("material_roughness_bias", 0.0)), -0.5, 0.5)
		mat_specular_scale = clampf(float(cal_preset.get("material_specular_scale", 1.0)), 0.25, 2.0)
		aerial_beta0_scale = clampf(float(cal_preset.get("aerial_beta0_scale", 1.0)), 0.25, 2.5)
		if cal_preset.get("aerial_cerulean_tint", null) is Array:
			aerial_cerulean_tint = (cal_preset["aerial_cerulean_tint"] as Array).duplicate(true)
		preset_ssao_scale = float(cal_preset.get("ssao_intensity_scale", 1.0))
		preset_ssil_scale = float(cal_preset.get("ssil_intensity_scale", 1.0))
		preset_sdfgi_scale = float(cal_preset.get("sdfgi_energy_scale", 1.0))
		if cal_preset.has("ssao_light_affect"):
			preset_ssao_light_affect = float(cal_preset["ssao_light_affect"])

		intent_d["cloud_cover"] = clampf(float(eff_weather.get("cloud_cover", cal_preset.get("cloud_cover", 0.18))), 0.0, 1.0)
		intent_d["wetness"] = clampf(maxf(float(eff_weather.get("wetness", 0.0)), wetness_bias), 0.0, 1.0)
		frame["preset_id"] = cal_preset_id
		frame["base_preset_id"] = str(cal_preset.get("base_preset_id", DEFAULT_PRESET_ID))
	else:
		frame["base_preset_id"] = str(frame.get("preset_id", DEFAULT_PRESET_ID))

	# 2. Apply v0.7 Shadow Cascade & Indirect Calibration Matrix (0-80m focus, 4 cascades, 240/420/600m experiments)
	var shadow_cal: Dictionary = cfg.get("shadow_calibration", {}) as Dictionary
	var tier_overrides: Dictionary = shadow_cal.get("tier_overrides", {}) as Dictionary
	var t_ov: Dictionary = tier_overrides.get(norm_tier, {}) as Dictionary
	var dist_exps: Dictionary = shadow_cal.get("distance_experiments", {}) as Dictionary
	var eff_shadow_exp_id: String = str(t_ov.get("default_experiment_id", "tier_default"))

	if not t_ov.is_empty():
		var splits_n: int = int(t_ov.get("directional_shadow_splits", sun_d["shadow_splits"]))
		sun_d["shadow_splits"] = splits_n
		sun_d["shadow_mode"] = _splits_to_shadow_mode(splits_n)
		sun_d["shadow_size"] = int(t_ov.get("directional_shadow_size", sun_d["shadow_size"]))
		sun_d["directional_atlas_16_bits"] = bool(t_ov.get("directional_atlas_16_bits", true))
		sun_d["positional_shadow_atlas_size"] = int(t_ov.get("positional_shadow_atlas_size", sun_d.get("positional_shadow_atlas_size", 2048)))
		sun_d["shadow_max_distance_m"] = float(t_ov.get("directional_shadow_max_distance_m", sun_d["shadow_max_distance_m"]))
		sun_d["shadow_split_1"] = float(t_ov.get("shadow_split_1", sun_d["shadow_split_1"]))
		sun_d["shadow_split_2"] = float(t_ov.get("shadow_split_2", sun_d["shadow_split_2"]))
		sun_d["shadow_split_3"] = float(t_ov.get("shadow_split_3", sun_d["shadow_split_3"]))
		sun_d["shadow_blend_splits"] = bool(t_ov.get("shadow_blend_splits", sun_d["shadow_blend_splits"]))
		sun_d["shadow_fade_start"] = float(t_ov.get("shadow_fade_start", sun_d["shadow_fade_start"]))
		sun_d["shadow_bias"] = float(t_ov.get("shadow_bias", sun_d["shadow_bias"]))
		sun_d["shadow_normal_bias"] = float(t_ov.get("shadow_normal_bias", sun_d["shadow_normal_bias"]))
		sun_d["shadow_blur"] = float(t_ov.get("shadow_blur", sun_d["shadow_blur"]))
		sun_d["shadow_pancake_size"] = float(t_ov.get("shadow_pancake_size", 24.0))
		sun_d["shadow_soft_quality"] = int(t_ov.get("shadow_soft_quality", sun_d["shadow_soft_quality"]))
		sun_d["contact_shadows_enabled"] = bool(t_ov.get("contact_shadows_enabled", norm_tier != "Low"))
		sun_d["contact_shadow_range_m"] = float(t_ov.get("contact_shadow_range_m", 0.0))
		sun_d["contact_shadow_strength"] = float(t_ov.get("contact_shadow_strength", 0.0))

		fx_d["ssao_enabled"] = bool(t_ov.get("ssao_enabled", fx_d["ssao_enabled"]))
		fx_d["ssao_radius"] = float(t_ov.get("ssao_radius", fx_d["ssao_radius"]))
		fx_d["ssao_intensity"] = snappedf(float(t_ov.get("ssao_intensity", fx_d["ssao_intensity"])) * preset_ssao_scale, 0.001)
		var eff_ssao_la: float = float(t_ov.get("ssao_light_affect", fx_d.get("ssao_light_affect", 0.14)))
		if preset_ssao_light_affect >= 0.0:
			eff_ssao_la = preset_ssao_light_affect
		fx_d["ssao_light_affect"] = clampf(eff_ssao_la, 0.0, 0.28)
		fx_d["ssao_ao_channel_affect"] = float(t_ov.get("ssao_ao_channel_affect", fx_d["ssao_ao_channel_affect"]))

		fx_d["ssil_enabled"] = bool(t_ov.get("ssil_enabled", fx_d["ssil_enabled"]))
		fx_d["ssil_radius"] = float(t_ov.get("ssil_radius", fx_d["ssil_radius"]))
		fx_d["ssil_intensity"] = snappedf(float(t_ov.get("ssil_intensity", fx_d["ssil_intensity"])) * preset_ssil_scale, 0.001)

		fx_d["sdfgi_enabled"] = bool(t_ov.get("sdfgi_enabled", fx_d["sdfgi_enabled"]))
		fx_d["sdfgi_cascades"] = int(t_ov.get("sdfgi_cascades", fx_d["sdfgi_cascades"]))
		fx_d["sdfgi_min_cell_size"] = float(t_ov.get("sdfgi_min_cell_size", fx_d["sdfgi_min_cell_size"]))
		fx_d["sdfgi_energy"] = snappedf(float(t_ov.get("sdfgi_energy", fx_d["sdfgi_energy"])) * preset_sdfgi_scale, 0.001)
		fx_d["sdfgi_bounce_feedback"] = float(t_ov.get("sdfgi_bounce_feedback", fx_d["sdfgi_bounce_feedback"]))

	# Explicit 240m / 420m / 600m shadow distance experiment override
	var req_shadow_exp: String = normalize_shadow_experiment_id(
		calibration.get("shadow_experiment_id", calibration.get("shadow_distance_m", ""))
	)
	if not req_shadow_exp.is_empty() and dist_exps.has(req_shadow_exp):
		var exp_d: Dictionary = dist_exps[req_shadow_exp] as Dictionary
		var exp_dist: float = float(exp_d.get("max_distance_m", 420.0))
		sun_d["shadow_max_distance_m"] = exp_dist
		if int(sun_d["shadow_splits"]) >= 4:
			sun_d["shadow_split_1"] = float(exp_d.get("shadow_split_1", sun_d["shadow_split_1"]))
			sun_d["shadow_split_2"] = float(exp_d.get("shadow_split_2", sun_d["shadow_split_2"]))
			sun_d["shadow_split_3"] = float(exp_d.get("shadow_split_3", sun_d["shadow_split_3"]))
		sun_d["shadow_blend_splits"] = bool(exp_d.get("shadow_blend_splits", true))
		sun_d["shadow_fade_start"] = float(exp_d.get("shadow_fade_start", 0.86))
		sun_d["shadow_bias"] = float(exp_d.get("shadow_bias", sun_d["shadow_bias"]))
		sun_d["shadow_normal_bias"] = float(exp_d.get("shadow_normal_bias", sun_d["shadow_normal_bias"]))
		sun_d["shadow_blur"] = float(exp_d.get("shadow_blur", sun_d["shadow_blur"]))
		sun_d["shadow_pancake_size"] = float(exp_d.get("shadow_pancake_size", sun_d["shadow_pancake_size"]))
		eff_shadow_exp_id = req_shadow_exp
	elif calibration.has("shadow_distance_m"):
		var custom_dist: float = clampf(float(calibration["shadow_distance_m"]), 80.0, 1200.0)
		sun_d["shadow_max_distance_m"] = custom_dist
		if int(sun_d["shadow_splits"]) >= 4:
			sun_d["shadow_split_1"] = clampf(22.0 / custom_dist, 0.02, 0.25)
			sun_d["shadow_split_2"] = clampf(80.0 / custom_dist, sun_d["shadow_split_1"] + 0.04, 0.55)
			sun_d["shadow_split_3"] = clampf(minf(custom_dist * 0.55, maxf(160.0, custom_dist * 0.42)) / custom_dist, sun_d["shadow_split_2"] + 0.08, 0.82)
		eff_shadow_exp_id = "custom_%dm" % int(round(custom_dist))

	# Explicit calibrated overrides (optional High SDFGI experiment, sdfgi_mode, SSAO light_affect, contact shadows)
	var sdfgi_override_applied: bool = false
	if calibration.has("sdfgi_mode"):
		var req_sdfgi_mode: String = SeedQualityProfile.normalize_sdfgi_mode(calibration["sdfgi_mode"])
		var allow_opt_m: bool = bool(t_ov.get("sdfgi_optional_allowed", norm_tier in ["High", "Ultra"]))
		if req_sdfgi_mode == "candidate_4cascade" and allow_opt_m:
			var cand_m: Dictionary = SeedQualityProfile.get_sdfgi_candidate_config(norm_tier)
			fx_d["sdfgi_mode"] = "candidate_4cascade"
			fx_d["sdfgi_enabled"] = true
			fx_d["sdfgi_cascades"] = int(cand_m["sdfgi_cascades"])
			fx_d["sdfgi_min_cell_size"] = float(cand_m["sdfgi_min_cell_size"])
			fx_d["sdfgi_use_occlusion"] = bool(cand_m["sdfgi_use_occlusion"])
			sdfgi_override_applied = true
		else:
			fx_d["sdfgi_mode"] = "off"
			fx_d["sdfgi_enabled"] = false
			sdfgi_override_applied = true
	elif calibration.has("sdfgi_enabled"):
		var want_sdfgi: bool = bool(calibration["sdfgi_enabled"])
		var allow_opt_sdfgi: bool = bool(t_ov.get("sdfgi_optional_allowed", norm_tier in ["High", "Ultra"]))
		if want_sdfgi and allow_opt_sdfgi:
			fx_d["sdfgi_enabled"] = true
			fx_d["sdfgi_mode"] = "candidate_4cascade"
			sdfgi_override_applied = true
		elif not want_sdfgi:
			fx_d["sdfgi_enabled"] = false
			fx_d["sdfgi_mode"] = "off"
			sdfgi_override_applied = true

	if calibration.has("ssao_light_affect"):
		fx_d["ssao_light_affect"] = clampf(float(calibration["ssao_light_affect"]), 0.0, 0.25)

	if calibration.has("contact_shadows_enabled"):
		sun_d["contact_shadows_enabled"] = bool(calibration["contact_shadows_enabled"])

	# 3. Apply Ablation Profile Mask (strictly isolates stages 1..4 with zero leftover fog/FX)
	var ab_shadows: bool = bool(ablation_cfg.get("shadow_enabled", true))
	var ab_contact: bool = bool(ablation_cfg.get("contact_shadows_enabled", true))
	var ab_ssao: bool = bool(ablation_cfg.get("ssao_enabled", true))
	var ab_mat_ao: bool = bool(ablation_cfg.get("material_ao_enabled", true))
	var ab_ssil: bool = bool(ablation_cfg.get("ssil_enabled", true))
	var ab_sdfgi: bool = bool(ablation_cfg.get("sdfgi_enabled", true))
	var ab_volfog: bool = bool(ablation_cfg.get("volumetric_fog_enabled", true))
	var ab_ssr: bool = bool(ablation_cfg.get("ssr_enabled", true))

	sun_d["shadow_enabled"] = ab_shadows
	sun_d["contact_shadows_enabled"] = bool(sun_d.get("contact_shadows_enabled", false)) and ab_shadows and ab_contact
	if not bool(sun_d["contact_shadows_enabled"]):
		sun_d["contact_shadow_range_m"] = 0.0
		sun_d["contact_shadow_strength"] = 0.0

	fx_d["ssao_enabled"] = bool(fx_d["ssao_enabled"]) and ab_ssao
	if not bool(fx_d["ssao_enabled"]):
		fx_d["ssao_intensity"] = 0.0
	fx_d["material_ao_enabled"] = ab_mat_ao
	if not ab_mat_ao:
		fx_d["ssao_ao_channel_affect"] = 0.0

	fx_d["ssil_enabled"] = bool(fx_d["ssil_enabled"]) and ab_ssil
	if not bool(fx_d["ssil_enabled"]):
		fx_d["ssil_intensity"] = 0.0

	fx_d["sdfgi_enabled"] = bool(fx_d["sdfgi_enabled"]) and ab_sdfgi
	fx_d["ssr_enabled"] = bool(fx_d["ssr_enabled"]) and ab_ssr

	# Keep legacy distance fog permanently OFF during v0.7 calibration/ablation (0 double fog)
	fog_d["fog_enabled"] = false
	fog_d["fog_density"] = 0.0
	var final_vf_enabled: bool = bool(fog_d["volumetric_fog_enabled"]) and ab_volfog
	fog_d["volumetric_fog_enabled"] = final_vf_enabled
	if not final_vf_enabled:
		fog_d["volumetric_fog_density"] = 0.0
		fog_d["volumetric_fog_length_m"] = 0.0
		fog_d["volumetric_fog_temporal_reprojection_enabled"] = false
		fog_d["volumetric_fog_temporal_reprojection_amount"] = 0.0
		sun_d["volumetric_fog_energy"] = 0.0

	frame["unified_aerial_active"] = want_aerial

	# 4. Enforce single-writer tonemap & exposure provenance metadata
	tm_d["authoritative_writer"] = WRITER_ID
	tm_d["exposure_locked_by_writer"] = WRITER_ID

	# 5. Recompute deterministic metrics & calibration metadata block
	var cascades_m: Array[float] = _compute_cascade_distances_m(
		float(sun_d["shadow_max_distance_m"]),
		int(sun_d["shadow_splits"]),
		float(sun_d["shadow_split_1"]),
		float(sun_d["shadow_split_2"]),
		float(sun_d["shadow_split_3"])
	)
	var ratio: float = float(sun_d["energy"]) / maxf(float(amb_d["energy"]), 0.001)
	var vf_d_eff: float = float(fog_d["volumetric_fog_density"])
	var transmittance_150m: float = exp(-vf_d_eff * 150.0) if final_vf_enabled else 1.0
	metrics_d["sun_to_ambient_ratio"] = snappedf(ratio, 0.001)
	metrics_d["fog_transmittance_150m"] = snappedf(transmittance_150m, 0.0001)

	var backend_info: Dictionary = probe_rendering_backend()
	var ref_mats: Dictionary = get_reference_materials(cfg)
	var target_wins: Dictionary = get_target_calibration_windows(cfg)

	frame["calibration"] = {
		"schema_version": CALIBRATION_SCHEMA_VERSION,
		"active": true,
		"preset_id": cal_preset_id,
		"base_preset_id": str(frame.get("base_preset_id", DEFAULT_PRESET_ID)),
		"ablation_profile_id": ablation_id,
		"ablation_stage": int(ablation_cfg.get("stage", 4)),
		"shadow_experiment_id": eff_shadow_exp_id,
		"near_detail_band_m": [0.0, 80.0],
		"near_detail_cascades": _count_cascades_within_m(cascades_m, 80.5),
		"cascade_distances_m": cascades_m,
		"contact_shadows_enabled": bool(sun_d.get("contact_shadows_enabled", false)),
		"contact_shadow_range_m": float(sun_d.get("contact_shadow_range_m", 0.0)),
		"contact_shadow_strength": float(sun_d.get("contact_shadow_strength", 0.0)),
		"material_ao_enabled": ab_mat_ao,
		"aerial_scatter_active": want_aerial,
		"sdfgi_policy": "optional_high_default_ultra",
		"sdfgi_override_applied": sdfgi_override_applied,
		"surface_calibration": {
			"wetness_bias": wetness_bias,
			"material_roughness_bias": clampf(mat_roughness_bias, -MAX_WET_ROUGHNESS_DROP, 0.25),
			"material_specular_scale": clampf(mat_specular_scale, 0.25, 1.45),
			"roughness_floor": WET_SURFACE_ROUGHNESS_FLOOR,
			"puddle_roughness_floor": PUDDLE_WATER_ROUGHNESS_FLOOR,
			"puddle_mask_modulation": true,
			"puddle_mask_strength": snappedf(clampf(wetness_bias * 0.85, 0.0, 0.85), 0.001),
			"puddle_mask_threshold": PUDDLE_MASK_THRESHOLD,
			"global_mirror_glaze_prevented": true,
		},
		"aerial_calibration": {
			"beta0_scale": aerial_beta0_scale,
			"cerulean_tint": aerial_cerulean_tint,
		},
		"reference_materials_count": ref_mats.size(),
		"target_windows": target_wins,
		"visual_signoff_scope": "native_forward_plus_ready" if bool(backend_info.get("native_forward_plus_active", false)) else "parameter_state_only",
	}

	var grey_eval: Dictionary = evaluate_grey_card_response(frame, cfg)
	metrics_d["grey_card_horizontal_lit_shadow_ratio"] = float(grey_eval.get("horizontal_lit_to_shadow_ratio", 0.0))
	metrics_d["grey_card_normal_lit_shadow_ratio"] = float(grey_eval.get("sun_facing_lit_to_shadow_ratio", 0.0))

	frame["frame_signature"] = _compute_frame_signature(frame)
	return frame


static func _srgb_channel_to_linear(c: float) -> float:
	var v: float = clampf(c, 0.0, 1.0)
	if v <= 0.04045:
		return v / 12.92
	return pow((v + 0.055) / 1.055, 2.4)


static func _color_linear_luma(c: Color) -> float:
	return (
		0.2126 * _srgb_channel_to_linear(c.r)
		+ 0.7152 * _srgb_channel_to_linear(c.g)
		+ 0.0722 * _srgb_channel_to_linear(c.b)
	)


## Evaluates stylized BotW x Teardown shadow readability for horizontal ground, vertical
## shaded facades (north-facing walls/doorways), and under-eave alcoves using the shared
## sky-hemisphere + ground-bounce irradiance model consumed by Godot Forward+ and CPU replay.
static func evaluate_stylized_shadow_readability(frame: Dictionary) -> Dictionary:
	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary
	var sky_d: Dictionary = frame.get("sky", {}) as Dictionary
	var tm_d: Dictionary = frame.get("tonemap", {}) as Dictionary
	var sun_e: float = maxf(float(sun_d.get("energy", 0.0)), 0.0)
	var sun_luma: float = _color_linear_luma(sun_d.get("color", Color.WHITE) as Color)
	var amb_e: float = maxf(float(amb_d.get("energy", 0.0)), 0.0)
	var sky_contrib: float = clampf(float(amb_d.get("sky_contribution", 0.85)), 0.0, 1.0)
	var sky_mult: float = maxf(float(sky_d.get("energy_multiplier", 1.0)), 0.05)
	var amb_col_luma: float = _color_linear_luma(amb_d.get("color", Color.WHITE) as Color)
	var sky_top_luma: float = _color_linear_luma(sky_d.get("top_color", Color.BLACK) as Color)
	var sky_hor_luma: float = _color_linear_luma(sky_d.get("horizon_color", Color.BLACK) as Color)
	var gnd_bot_luma: float = _color_linear_luma(sky_d.get("ground_bottom_color", Color.BLACK) as Color)
	var gnd_hor_luma: float = _color_linear_luma(sky_d.get("ground_horizon_color", Color.BLACK) as Color)
	var upper_sky_luma: float = lerpf(sky_hor_luma, sky_top_luma, 0.55)
	var lower_gnd_luma: float = lerpf(gnd_hor_luma, gnd_bot_luma, 0.45)

	# Forward+ sky-scaled hemisphere diffuse irradiance (upper N.y=+1, vertical N.y=0, under-eave N.y=-0.6)
	var hemi_up_irr: float = lerpf(amb_col_luma, upper_sky_luma * sky_mult, sky_contrib) * amb_e
	var hemi_wall_sky: float = lerpf(gnd_hor_luma, upper_sky_luma, 0.5) * sky_mult
	var hemi_wall_irr: float = lerpf(amb_col_luma, hemi_wall_sky, sky_contrib) * amb_e
	var hemi_eave_sky: float = lerpf(lower_gnd_luma, upper_sky_luma, 0.2) * sky_mult
	var hemi_eave_irr: float = lerpf(amb_col_luma, hemi_eave_sky, sky_contrib) * amb_e

	# Direct sunlit irradiance on a sun-facing diffuse plane (scaled to match GGX/Lambert energy)
	var direct_peak_irr: float = sun_e * sun_luma * 0.72
	var wall_contrast_ratio: float = (direct_peak_irr + hemi_wall_irr) / maxf(hemi_wall_irr, 0.001)
	var up_contrast_ratio: float = (direct_peak_irr + hemi_up_irr) / maxf(hemi_up_irr, 0.001)
	var exposure_v: float = float(tm_d.get("exposure", 1.0))
	var white_v: float = float(tm_d.get("white", 6.0))
	# Pale limestone linear reflectance (0.478) peak HDR value before AgX white point
	var pale_stone_peak_hdr: float = 0.478 * (direct_peak_irr + hemi_up_irr) * exposure_v

	return {
		"style_profile_id": STYLIZED_LIGHTING_PROFILE_ID,
		"sun_to_ambient_ratio": snappedf(sun_e / maxf(amb_e, 0.001), 0.001),
		"ambient_color_linear_luma": snappedf(amb_col_luma, 0.0001),
		"sky_upper_linear_luma": snappedf(upper_sky_luma * sky_mult, 0.0001),
		"ground_bounce_linear_luma": snappedf(gnd_hor_luma * sky_mult, 0.0001),
		"shadow_up_irradiance": snappedf(hemi_up_irr, 0.0001),
		"shadow_vertical_wall_irradiance": snappedf(hemi_wall_irr, 0.0001),
		"shadow_under_eave_irradiance": snappedf(hemi_eave_irr, 0.0001),
		"vertical_wall_lit_to_shadow_ratio": snappedf(wall_contrast_ratio, 0.001),
		"horizontal_lit_to_shadow_ratio": snappedf(up_contrast_ratio, 0.001),
		"pale_stone_peak_hdr": snappedf(pale_stone_peak_hdr, 0.0001),
		"tonemap_white_headroom": snappedf(white_v - pale_stone_peak_hdr, 0.0001),
	}


static func evaluate_grey_card_response(frame: Dictionary, config: Dictionary = {}) -> Dictionary:
	var cfg: Dictionary = config if not config.is_empty() else load_calibration_config()
	var ref_mats: Dictionary = get_reference_materials(cfg)
	var grey_card: Dictionary = ref_mats.get("mid_grey_18_card", {}) as Dictionary
	var rho: float = float(grey_card.get("linear_reflectance", 0.18))
	var wins: Dictionary = get_target_calibration_windows(cfg)
	var ratio_win: Dictionary = wins.get("lit_to_shadow_linear_luma_ratio", {"min": 3.0, "max": 8.0}) as Dictionary
	var r_min: float = float(ratio_win.get("min", 3.0))
	var r_max: float = float(ratio_win.get("max", 8.0))

	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary
	var sky_d: Dictionary = frame.get("sky", {}) as Dictionary
	var sun_e: float = maxf(float(sun_d.get("energy", 0.0)), 0.0)
	var elev_rad: float = float(sun_d.get("elevation_rad", deg_to_rad(30.0)))
	var sin_elev: float = clampf(sin(elev_rad), 0.0, 1.0)
	var amb_e: float = maxf(float(amb_d.get("energy", 0.45)), 0.01)
	var sky_contrib: float = clampf(float(amb_d.get("sky_contribution", 0.75)), 0.0, 1.0)
	var sky_mult: float = maxf(float(sky_d.get("energy_multiplier", 1.0)), 0.05)

	# Open sky hemisphere irradiance for shadowed reference card (sky_vis ~ 0.85)
	var shadow_irrad: float = amb_e * (sky_contrib * sky_mult * 0.85 + (1.0 - sky_contrib))
	shadow_irrad = maxf(shadow_irrad, 0.01)
	var shadow_luma: float = rho * shadow_irrad
	var horiz_lit_luma: float = rho * (sun_e * sin_elev + shadow_irrad)
	var normal_lit_luma: float = rho * (sun_e + shadow_irrad)
	var horiz_ratio: float = horiz_lit_luma / maxf(shadow_luma, 1e-5)
	var normal_ratio: float = normal_lit_luma / maxf(shadow_luma, 1e-5)

	return {
		"material_id": "mid_grey_18_card",
		"linear_reflectance": rho,
		"shadow_linear_luma": snappedf(shadow_luma, 0.0001),
		"horizontal_lit_linear_luma": snappedf(horiz_lit_luma, 0.0001),
		"sun_facing_lit_linear_luma": snappedf(normal_lit_luma, 0.0001),
		"horizontal_lit_to_shadow_ratio": snappedf(horiz_ratio, 0.001),
		"sun_facing_lit_to_shadow_ratio": snappedf(normal_ratio, 0.001),
		"target_window_min": r_min,
		"target_window_max": r_max,
		"within_provisional_window": (horiz_ratio >= r_min and horiz_ratio <= r_max and normal_ratio >= r_min and normal_ratio <= r_max),
		"analytical_estimate_only": true,
		"signoff_scope": "parameter_state_only",
	}


static func probe_rendering_backend() -> Dictionary:
	var ver: Dictionary = Engine.get_version_info()
	var engine_version: String = "Godot %d.%d.%d" % [
		int(ver.get("major", 4)),
		int(ver.get("minor", 7)),
		int(ver.get("patch", 0)),
	]
	var disp_name: String = DisplayServer.get_name()
	var is_headless: bool = OS.has_feature("headless") or disp_name.to_lower() == "headless"
	var rd: RenderingDevice = RenderingServer.get_rendering_device()

	var rendering_method: String = ""
	if RenderingServer.has_method("get_current_rendering_method"):
		rendering_method = str(RenderingServer.call("get_current_rendering_method")).strip_edges()
	if rendering_method.is_empty():
		rendering_method = str(ProjectSettings.get_setting("rendering/renderer/rendering_method", "")).strip_edges()

	var rendering_driver: String = ""
	if RenderingServer.has_method("get_current_rendering_driver_name"):
		rendering_driver = str(RenderingServer.call("get_current_rendering_driver_name")).strip_edges()

	var gpu_device: String = "Dummy/Headless"
	var gpu_vendor: String = "None"
	var gpu_api_version: String = ""
	if not is_headless and rd != null:
		var adapter_name: String = RenderingServer.get_video_adapter_name()
		if not adapter_name.is_empty():
			gpu_device = adapter_name
		var adapter_vendor: String = RenderingServer.get_video_adapter_vendor()
		if not adapter_vendor.is_empty():
			gpu_vendor = adapter_vendor
		var api_ver: String = RenderingServer.get_video_adapter_api_version()
		if not api_ver.is_empty():
			gpu_api_version = api_ver

	var driver_low: String = rendering_driver.to_lower()
	var method_low: String = rendering_method.to_lower()
	var is_dummy: bool = (
		is_headless
		or rd == null
		or driver_low.contains("dummy")
		or method_low == "dummy"
	)
	var is_forward_plus: bool = (not is_dummy) and (method_low == "forward_plus" or method_low.is_empty())
	var backend_class: String = "godot_native_forward_plus" if is_forward_plus else (
		"dummy_headless" if is_dummy else ("non_forward_plus_" + method_low)
	)

	return {
		"is_headless": is_headless,
		"display_server": disp_name,
		"rendering_method": rendering_method if not rendering_method.is_empty() else ("dummy" if is_dummy else "forward_plus"),
		"rendering_driver": rendering_driver if not rendering_driver.is_empty() else "dummy",
		"has_rendering_device": rd != null,
		"gpu_device": gpu_device,
		"gpu_vendor": gpu_vendor,
		"gpu_api_version": gpu_api_version,
		"backend_class": backend_class,
		"native_forward_plus_active": is_forward_plus,
		"engine_version": engine_version,
	}


# ------------------------------------------------------------------------------
# Instance Controller Binding & Live Effective State Readback (`WP-070-M`)
# ------------------------------------------------------------------------------

func bind_targets(
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment,
	env_root: Node = null,
	viewport: Viewport = null
) -> void:
	_bound_sun_ref = weakref(sun_light) if (sun_light != null and is_instance_valid(sun_light)) else null
	_bound_env_ref = weakref(world_env) if (world_env != null and is_instance_valid(world_env)) else null
	_bound_root_ref = weakref(env_root) if (env_root != null and is_instance_valid(env_root)) else null
	_bound_viewport_ref = weakref(viewport) if (viewport != null and is_instance_valid(viewport)) else null
	_bound_target_key = _resolve_target_key(world_env, sun_light)


func unbind_targets() -> void:
	_bound_sun_ref = null
	_bound_env_ref = null
	_bound_root_ref = null
	_bound_viewport_ref = null
	_bound_target_key = 0


func apply_frame(frame: Dictionary, allow_calibration_transition: bool = false) -> Dictionary:
	var sun: DirectionalLight3D = _resolve_weak_node(_bound_sun_ref) as DirectionalLight3D
	var wenv: WorldEnvironment = _resolve_weak_node(_bound_env_ref) as WorldEnvironment
	var root_n: Node = _resolve_weak_node(_bound_root_ref)
	var vp: Viewport = _resolve_weak_node(_bound_viewport_ref) as Viewport
	var target_key: int = _resolve_target_key(wenv, sun)
	var state: Dictionary = _ensure_target_state(target_key)
	var prev_flag: bool = bool(state.get("_allow_calibration_transition_this_apply", false))
	if allow_calibration_transition:
		state["_allow_calibration_transition_this_apply"] = true
	var res: Dictionary = apply_lighting_frame(frame, sun, wenv, root_n, vp)
	state["_allow_calibration_transition_this_apply"] = prev_flag
	if target_key != 0:
		_bound_target_key = target_key
	return res


func apply_calibrated_frame(
	time_hours: float,
	weather: Dictionary = {},
	tier: String = "High",
	calibration: Dictionary = {}
) -> Dictionary:
	var frame: Dictionary = resolve_calibrated_frame(time_hours, weather, tier, calibration)
	return apply_frame(frame, true)


func enforce_single_writer_targets() -> Dictionary:
	var sun: DirectionalLight3D = _resolve_weak_node(_bound_sun_ref) as DirectionalLight3D
	var wenv: WorldEnvironment = _resolve_weak_node(_bound_env_ref) as WorldEnvironment
	var root_n: Node = _resolve_weak_node(_bound_root_ref)
	return enforce_single_writer(sun, wenv, root_n)


## Captures ACTUAL effective live lighting state from bound DirectionalLight3D,
## WorldEnvironment, SkyMaterial, Viewport/RenderingServer, and SeedLightingFrame state.
func capture_effective_lighting_state() -> Dictionary:
	var sun: DirectionalLight3D = _resolve_weak_node(_bound_sun_ref) as DirectionalLight3D
	var wenv: WorldEnvironment = _resolve_weak_node(_bound_env_ref) as WorldEnvironment
	var root_n: Node = _resolve_weak_node(_bound_root_ref)
	var vp: Viewport = _resolve_weak_node(_bound_viewport_ref) as Viewport
	if sun == null and wenv == null:
		sun = _resolve_weak_node(_last_sun_light_ref) as DirectionalLight3D
		wenv = _resolve_weak_node(_last_world_env_ref) as WorldEnvironment
		if root_n == null:
			root_n = _resolve_weak_node(_last_env_root_ref)
	return capture_effective_lighting_state_for_targets(sun, wenv, root_n, vp)


static func capture_effective_lighting_state_for_targets(
	sun_light: DirectionalLight3D = null,
	world_env: WorldEnvironment = null,
	env_root: Node = null,
	viewport: Viewport = null
) -> Dictionary:
	var backend: Dictionary = probe_rendering_backend()
	var target_key: int = _resolve_target_key(world_env, sun_light)
	if target_key == 0 and _last_target_key != 0:
		target_key = _last_target_key
	var has_state: bool = _target_states.has(target_key)
	var state: Dictionary = (_target_states[target_key] as Dictionary) if has_state else {}
	var last_frame: Dictionary = (state.get("last_applied_frame", {}) as Dictionary) if has_state else {}
	var lf_sun: Dictionary = last_frame.get("sun", {}) as Dictionary
	var lf_amb: Dictionary = last_frame.get("ambient", {}) as Dictionary
	var lf_sky: Dictionary = last_frame.get("sky", {}) as Dictionary
	var lf_tm: Dictionary = last_frame.get("tonemap", {}) as Dictionary
	var lf_fog: Dictionary = last_frame.get("fog", {}) as Dictionary
	var lf_glow: Dictionary = last_frame.get("glow", {}) as Dictionary
	var lf_fx: Dictionary = last_frame.get("post_fx", {}) as Dictionary
	var lf_vp: Dictionary = last_frame.get("viewport", {}) as Dictionary
	var lf_cloud: Dictionary = last_frame.get("cloud_budget", {}) as Dictionary
	var lf_intent: Dictionary = last_frame.get("intent", {}) as Dictionary
	var lf_cal: Dictionary = last_frame.get("calibration", {}) as Dictionary

	var has_live_sun: bool = sun_light != null and is_instance_valid(sun_light)
	var has_live_env: bool = world_env != null and is_instance_valid(world_env) and world_env.environment != null
	var native_atmosphere: bool = uses_native_atmosphere(world_env) or str(last_frame.get("atmosphere_backend", "")) == "native"
	var eff_vp: Viewport = viewport if (viewport != null and is_instance_valid(viewport)) else null
	if eff_vp == null and has_live_env and world_env.is_inside_tree():
		eff_vp = world_env.get_viewport()
	if eff_vp == null and has_live_sun and sun_light.is_inside_tree():
		eff_vp = sun_light.get_viewport()

	var quality_tier: String = str(state.get("quality_tier", last_frame.get("quality_tier", "High")))
	var preset_id: String = str(last_frame.get("preset_id", ""))
	var condition_id: String = str(last_frame.get("condition_id", normalize_condition_id(preset_id)))
	var cal_preset_id: String = str(lf_cal.get("preset_id", ""))
	var base_preset_id: String = str(lf_cal.get("base_preset_id", preset_id))
	var ablation_id: String = str(lf_cal.get("ablation_profile_id", "plus_ssil_sdfgi_volfog"))
	var shadow_exp_id: String = str(lf_cal.get("shadow_experiment_id", "tier_default"))

	# 1. Sun live readback
	var live_sun_dir: Vector3 = _extract_vector3(lf_sun.get("direction", compute_sun_direction(deg_to_rad(19.0))))
	# Preserve the resolved frame's exact components in the capture readback.
	var resolved_sun_dir: Vector3 = live_sun_dir if live_sun_dir.length_squared() > 1e-8 else Vector3.UP
	var live_sun_rot: Vector3 = _extract_vector3(lf_sun.get("rotation_degrees", Vector3.ZERO))
	var live_sun_col: Color = lf_sun.get("color", Color.WHITE) as Color
	var live_sun_energy: float = float(lf_sun.get("energy", 0.0))
	var live_sun_ang: float = float(lf_sun.get("angular_distance_deg", 0.0))
	var live_sun_vf_e: float = float(lf_sun.get("volumetric_fog_energy", 0.0))

	var sh_enabled: bool = bool(lf_sun.get("shadow_enabled", false))
	var sh_max_dist: float = float(lf_sun.get("shadow_max_distance_m", 0.0))
	var sh_mode: int = int(lf_sun.get("shadow_mode", DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS))
	var sh_split_1: float = float(lf_sun.get("shadow_split_1", 0.06))
	var sh_split_2: float = float(lf_sun.get("shadow_split_2", 0.16))
	var sh_split_3: float = float(lf_sun.get("shadow_split_3", 0.40))
	var sh_blend: bool = bool(lf_sun.get("shadow_blend_splits", true))
	var sh_fade: float = float(lf_sun.get("shadow_fade_start", 0.85))
	var sh_bias: float = float(lf_sun.get("shadow_bias", 0.03))
	var sh_nbias: float = float(lf_sun.get("shadow_normal_bias", 1.2))
	var sh_blur: float = float(lf_sun.get("shadow_blur", 1.2))
	var sh_pancake: float = float(lf_sun.get("shadow_pancake_size", 24.0))

	if has_live_sun:
		var xf: Transform3D = sun_light.global_transform if sun_light.is_inside_tree() else sun_light.transform
		live_sun_dir = xf.basis.z.normalized() if xf.basis.z.length_squared() > 1e-8 else Vector3(0.0, 1.0, 0.0)
		live_sun_rot = sun_light.rotation_degrees
		live_sun_col = sun_light.light_color
		live_sun_energy = sun_light.light_energy
		live_sun_ang = sun_light.light_angular_distance
		live_sun_vf_e = sun_light.light_volumetric_fog_energy
		sh_enabled = sun_light.shadow_enabled
		sh_max_dist = sun_light.directional_shadow_max_distance
		sh_mode = sun_light.directional_shadow_mode
		sh_split_1 = sun_light.directional_shadow_split_1
		sh_split_2 = sun_light.directional_shadow_split_2
		sh_split_3 = sun_light.directional_shadow_split_3
		sh_blend = sun_light.directional_shadow_blend_splits
		sh_fade = sun_light.directional_shadow_fade_start
		sh_bias = sun_light.shadow_bias
		sh_nbias = sun_light.shadow_normal_bias
		sh_blur = sun_light.shadow_blur
		sh_pancake = sun_light.directional_shadow_pancake_size

	var cross_sun_drift_deg: float = _angle_deg_between(live_sun_dir, resolved_sun_dir) if (has_live_sun and not lf_sun.is_empty()) else 0.0
	var aerial_scatter_active: bool = bool(lf_cal.get("aerial_scatter_active", last_frame.get("unified_aerial_active", false)))
	if native_atmosphere and has_live_sun:
		cross_sun_drift_deg = _angle_deg_between(live_sun_dir, _published_sun_direction)
	elif env_root != null and is_instance_valid(env_root) and has_live_sun:
		var atmo_audit: Dictionary = SeedReliefSkyline.audit_scene_atmosphere_sync(env_root, live_sun_dir, aerial_scatter_active)
		if atmo_audit.has("max_sun_divergence_deg"):
			cross_sun_drift_deg = maxf(cross_sun_drift_deg, float(atmo_audit["max_sun_divergence_deg"]))

	var sh_cascades: int = _shadow_mode_to_splits(sh_mode)
	var sh_cascade_dists: Array[float] = _compute_cascade_distances_m(sh_max_dist, sh_cascades, sh_split_1, sh_split_2, sh_split_3)
	var proj_dir_atlas: int = int(ProjectSettings.get_setting("rendering/lights_and_shadows/directional_shadow/size", 2048))
	var eff_dir_atlas: int = int(state.get("applied_directional_atlas_size", lf_sun.get("shadow_size", proj_dir_atlas)))
	var eff_dir_atlas_16: bool = bool(state.get("applied_directional_atlas_16_bits", lf_sun.get("directional_atlas_16_bits", true)))
	var eff_pos_atlas: int = int(state.get("applied_positional_atlas_size", lf_sun.get("positional_shadow_atlas_size", 2048)))
	if eff_vp != null and eff_vp.positional_shadow_atlas_size > 0:
		eff_pos_atlas = eff_vp.positional_shadow_atlas_size
	var eff_soft_q: int = int(state.get("applied_soft_shadow_quality", lf_sun.get("shadow_soft_quality", 3)))
	var hw_atlas_applied: bool = bool(state.get("hardware_atlas_applied", false))

	var elev_deg: float = rad_to_deg(asin(clampf(live_sun_dir.y, -1.0, 1.0)))
	var az_deg: float = fposmod(rad_to_deg(atan2(live_sun_dir.x, live_sun_dir.z)), 360.0)

	# 2. Environment live readback (Ambient, Indirect, Tonemap, Sky, Fog)
	var amb_source: int = int(lf_amb.get("source", Environment.AMBIENT_SOURCE_SKY))
	var refl_source: int = int(lf_amb.get("reflected_source", Environment.REFLECTION_SOURCE_SKY))
	var amb_col: Color = lf_amb.get("color", Color(0.36, 0.56, 0.84, 1.0)) as Color
	var amb_energy: float = float(lf_amb.get("energy", 0.0))
	var amb_sky_contrib: float = float(lf_amb.get("sky_contribution", 0.0))

	var ssao_en: bool = bool(lf_fx.get("ssao_enabled", false))
	var ssao_rad: float = float(lf_fx.get("ssao_radius", 0.0))
	var ssao_int: float = float(lf_fx.get("ssao_intensity", 0.0))
	var ssao_pow: float = float(lf_fx.get("ssao_power", 1.5))
	var ssao_det: float = float(lf_fx.get("ssao_detail", 0.5))
	var ssao_hor: float = float(lf_fx.get("ssao_horizon", 0.06))
	var ssao_shrp: float = float(lf_fx.get("ssao_sharpness", 0.98))
	var ssao_la: float = float(lf_fx.get("ssao_light_affect", 0.0))
	var ssao_ao_ch: float = float(lf_fx.get("ssao_ao_channel_affect", 0.0))

	var ssil_en: bool = bool(lf_fx.get("ssil_enabled", false))
	var ssil_rad: float = float(lf_fx.get("ssil_radius", 0.0))
	var ssil_int: float = float(lf_fx.get("ssil_intensity", 0.0))
	var ssil_shrp: float = float(lf_fx.get("ssil_sharpness", 0.98))
	var ssil_nrej: float = float(lf_fx.get("ssil_normal_rejection", 1.0))

	var sdfgi_en: bool = bool(lf_fx.get("sdfgi_enabled", false))
	var sdfgi_mode: String = str(lf_fx.get("sdfgi_mode", "candidate_4cascade" if sdfgi_en else "off"))
	var sdfgi_env_en: bool = false
	var sdfgi_hw_active: bool = bool(state.get("sdfgi_hardware_active", false))
	var sdfgi_skipped: bool = bool(state.get("sdfgi_skipped_on_renderer", false))
	var sdfgi_skip_reason: String = str(state.get("sdfgi_skip_reason", ""))
	var sdfgi_casc: int = int(lf_fx.get("sdfgi_cascades", 4))
	var sdfgi_cell: float = float(lf_fx.get("sdfgi_min_cell_size", 0.25))
	var sdfgi_occ: bool = bool(lf_fx.get("sdfgi_use_occlusion", true))
	var sdfgi_sky: bool = bool(lf_fx.get("sdfgi_read_sky_light", true))
	var sdfgi_eng: float = float(lf_fx.get("sdfgi_energy", 0.0))
	var sdfgi_bnc: float = float(lf_fx.get("sdfgi_bounce_feedback", 0.0))

	var ssr_en: bool = bool(lf_fx.get("ssr_enabled", false))
	var ssr_steps: int = int(lf_fx.get("ssr_max_steps", 0))

	var tm_mode: int = int(lf_tm.get("mode", get_preferred_tonemap_mode()))
	var tm_exp: float = float(lf_tm.get("exposure", 1.0))
	var tm_white: float = float(lf_tm.get("white", 6.0))
	var adj_en: bool = bool(lf_tm.get("adjustment_enabled", false))
	var adj_bri: float = float(lf_tm.get("brightness", 1.0))
	var adj_con: float = float(lf_tm.get("contrast", 1.0))
	var adj_sat: float = float(lf_tm.get("saturation", 1.0))

	var glow_en: bool = bool(lf_glow.get("enabled", false))
	var glow_blm: float = float(lf_glow.get("bloom", 0.0))
	var glow_int: float = float(lf_glow.get("intensity", 0.0))
	var glow_thr: float = float(lf_glow.get("hdr_threshold", 1.15))
	var glow_scl: float = float(lf_glow.get("hdr_scale", 1.8))
	var glow_bm: int = int(lf_glow.get("blend_mode", Environment.GLOW_BLEND_MODE_SCREEN))
	var glow_lvls: Array = (lf_glow.get("levels", [0.0, 0.38, 0.72, 0.48, 0.22, 0.08, 0.0]) as Array).duplicate(true)

	var bg_mode: int = Environment.BG_SKY
	var sky_active: bool = false
	var sky_mat_type: String = "None"
	var sky_top: Color = lf_sky.get("top_color", Color.BLACK) as Color
	var sky_hor: Color = lf_sky.get("horizon_color", Color.BLACK) as Color
	var gnd_bot: Color = lf_sky.get("ground_bottom_color", Color.BLACK) as Color
	var gnd_hor: Color = lf_sky.get("ground_horizon_color", Color.BLACK) as Color
	var sky_emult: float = float(lf_sky.get("energy_multiplier", 0.0))

	var leg_fog_en: bool = bool(lf_fog.get("fog_enabled", false))
	var leg_fog_dens: float = float(lf_fog.get("fog_density", 0.0))
	var fog_sun_sc: float = float(lf_fog.get("fog_sun_scatter", 0.0))
	var fog_aer_p: float = float(lf_fog.get("fog_aerial_perspective", 0.0))
	var vf_en: bool = bool(lf_fog.get("volumetric_fog_enabled", false))
	var vf_dens: float = float(lf_fog.get("volumetric_fog_density", 0.0))
	var vf_len: float = float(lf_fog.get("volumetric_fog_length_m", 0.0))
	var vf_spread: float = float(lf_fog.get("volumetric_fog_detail_spread", 1.0))
	var vf_aniso: float = float(lf_fog.get("volumetric_fog_anisotropy", 0.0))
	var vf_albedo: Color = lf_fog.get("volumetric_fog_albedo", Color.WHITE) as Color
	var vf_reproj_en: bool = bool(lf_fog.get("volumetric_fog_temporal_reprojection_enabled", false))
	var vf_reproj_amt: float = float(lf_fog.get("volumetric_fog_temporal_reprojection_amount", 0.0))

	if has_live_env:
		var env: Environment = world_env.environment
		amb_source = env.ambient_light_source
		refl_source = env.reflected_light_source
		amb_col = env.ambient_light_color
		amb_energy = env.ambient_light_energy
		amb_sky_contrib = env.ambient_light_sky_contribution

		ssao_en = env.ssao_enabled
		ssao_rad = env.ssao_radius
		ssao_int = env.ssao_intensity
		ssao_pow = env.ssao_power
		ssao_det = env.ssao_detail
		ssao_hor = env.ssao_horizon
		ssao_shrp = env.ssao_sharpness
		ssao_la = env.ssao_light_affect
		ssao_ao_ch = env.ssao_ao_channel_affect

		ssil_en = env.ssil_enabled
		ssil_rad = env.ssil_radius
		ssil_int = env.ssil_intensity
		ssil_shrp = env.ssil_sharpness
		ssil_nrej = env.ssil_normal_rejection

		sdfgi_env_en = env.sdfgi_enabled
		if state.has("sdfgi_configured_enabled"):
			sdfgi_en = bool(state["sdfgi_configured_enabled"])
		else:
			sdfgi_en = env.sdfgi_enabled or bool(lf_fx.get("sdfgi_enabled", false))
		sdfgi_casc = env.sdfgi_cascades
		sdfgi_cell = env.sdfgi_min_cell_size
		sdfgi_occ = env.sdfgi_use_occlusion
		sdfgi_sky = env.sdfgi_read_sky_light
		sdfgi_eng = env.sdfgi_energy
		sdfgi_bnc = env.sdfgi_bounce_feedback

		ssr_en = env.ssr_enabled
		ssr_steps = env.ssr_max_steps

		tm_mode = env.tonemap_mode
		tm_exp = env.tonemap_exposure
		tm_white = env.tonemap_white
		adj_en = env.adjustment_enabled
		adj_bri = env.adjustment_brightness
		adj_con = env.adjustment_contrast
		adj_sat = env.adjustment_saturation

		glow_en = env.glow_enabled
		glow_blm = env.glow_bloom
		glow_int = env.glow_intensity
		glow_thr = env.glow_hdr_threshold
		glow_scl = env.glow_hdr_scale
		glow_bm = int(env.glow_blend_mode)
		glow_lvls = []
		for gi: int in range(7):
			glow_lvls.append(snappedf(env.get_glow_level(gi), 0.001))

		bg_mode = env.background_mode
		sky_active = (env.background_mode == Environment.BG_SKY and env.sky != null and env.sky.sky_material != null)
		if sky_active:
			var smat: Material = env.sky.sky_material
			if smat is ProceduralSkyMaterial:
				var psm: ProceduralSkyMaterial = smat as ProceduralSkyMaterial
				sky_mat_type = "ProceduralSkyMaterial"
				sky_top = psm.sky_top_color
				sky_hor = psm.sky_horizon_color
				gnd_bot = psm.ground_bottom_color
				gnd_hor = psm.ground_horizon_color
				sky_emult = psm.sky_energy_multiplier
			elif smat is PhysicalSkyMaterial:
				var phm: PhysicalSkyMaterial = smat as PhysicalSkyMaterial
				sky_mat_type = "PhysicalSkyMaterial"
				gnd_bot = phm.ground_color
				sky_emult = phm.energy_multiplier
			else:
				sky_mat_type = smat.get_class()

		leg_fog_en = env.fog_enabled
		leg_fog_dens = env.fog_density
		fog_sun_sc = env.fog_sun_scatter
		fog_aer_p = env.fog_aerial_perspective
		vf_en = env.volumetric_fog_enabled
		vf_dens = env.volumetric_fog_density if vf_en else 0.0
		vf_len = env.volumetric_fog_length if vf_en else 0.0
		vf_spread = env.volumetric_fog_detail_spread
		vf_aniso = env.volumetric_fog_anisotropy
		vf_albedo = env.volumetric_fog_albedo
		vf_reproj_en = env.volumetric_fog_temporal_reprojection_enabled
		vf_reproj_amt = env.volumetric_fog_temporal_reprojection_amount

	var integrity: Dictionary = audit_single_writer_integrity(sun_light, world_env)
	var native_fp: bool = bool(backend.get("native_forward_plus_active", false))
	var signoff_scope: String = "native_forward_plus_ready" if native_fp else "parameter_state_only"
	var readback_source: String = "live_scene_nodes" if (has_live_sun or has_live_env) else (
		"last_applied_frame_only" if not last_frame.is_empty() else "unbound_defaults"
	)

	var cloud_steps: int = int(lf_cloud.get("cloud_steps", 0))
	var cloud_cover: float = float(lf_intent.get("cloud_cover", 0.0))
	var cloud_active: bool = (cloud_steps > 0 and cloud_cover > 0.001)
	var surface_cal: Dictionary = (lf_cal.get("surface_calibration", {}) as Dictionary).duplicate(true)
	if surface_cal.is_empty():
		surface_cal = {
			"wetness_bias": 0.0,
			"material_roughness_bias": 0.0,
			"material_specular_scale": 1.0,
			"roughness_floor": WET_SURFACE_ROUGHNESS_FLOOR,
			"puddle_roughness_floor": PUDDLE_WATER_ROUGHNESS_FLOOR,
			"puddle_mask_modulation": true,
			"puddle_mask_strength": 0.0,
			"puddle_mask_threshold": PUDDLE_MASK_THRESHOLD,
			"global_mirror_glaze_prevented": true,
		}

	var vp_scale_3d: float = float(lf_vp.get("scaling_3d_scale", 1.0))
	var vp_scale_mode: int = int(lf_vp.get("scaling_3d_mode", Viewport.SCALING_3D_MODE_BILINEAR))
	var vp_use_taa: bool = bool(lf_vp.get("use_taa", false))
	var vp_ssaa: int = int(lf_vp.get("screen_space_aa", 0))
	var vp_msaa: int = int(lf_vp.get("msaa_3d", 0))
	if eff_vp != null:
		vp_scale_3d = eff_vp.scaling_3d_scale
		vp_scale_mode = int(eff_vp.scaling_3d_mode)
		vp_use_taa = eff_vp.use_taa
		vp_ssaa = int(eff_vp.screen_space_aa)
		vp_msaa = int(eff_vp.msaa_3d)
	var vp_fsr2_en: bool = (vp_scale_mode == SeedQualityProfile.get_fsr2_scaling_mode() and vp_scale_mode != int(Viewport.SCALING_3D_MODE_BILINEAR))
	var vp_double_taa: bool = vp_use_taa and vp_fsr2_en

	return {
		"schema_version": CALIBRATION_SCHEMA_VERSION,
		"readback_source": readback_source,
		"bound_targets": has_live_sun or has_live_env,
		"quality_tier": quality_tier,
		"preset_id": preset_id,
		"condition_id": condition_id,
		"v5_baseline_id": str(last_frame.get("v5_baseline_id", normalize_v5_baseline_id(condition_id))),
		"calibration_preset_id": cal_preset_id,
		"base_preset_id": base_preset_id,
		"ablation_profile_id": ablation_id,
		"shadow_experiment_id": shadow_exp_id,
		"frame_signature": str(state.get("last_frame_signature", "")),
		"sun_direction_readback": {
			"resolved_direction": [resolved_sun_dir.x, resolved_sun_dir.y, resolved_sun_dir.z],
			"shader_global_direction": [_published_sun_direction.x, _published_sun_direction.y, _published_sun_direction.z] if native_atmosphere else [],
		},
		"sun": {
			"direction": _vec3_to_array(live_sun_dir),
			"resolved_direction": _vec3_to_array(resolved_sun_dir.normalized()),
			"rotation_degrees": _vec3_to_array(live_sun_rot),
			"elevation_deg": snappedf(elev_deg, 0.001),
			"azimuth_deg": snappedf(az_deg, 0.001),
			"color": _color_to_rgb_array(live_sun_col),
			"energy": snappedf(live_sun_energy, 0.0001),
			"angular_distance_deg": snappedf(live_sun_ang, 0.001),
			"volumetric_fog_energy": snappedf(live_sun_vf_e, 0.001),
			"cross_module_sun_drift_deg": snappedf(cross_sun_drift_deg, 0.0001),
		},
		"shadow": {
			"enabled": sh_enabled,
			"max_distance_m": snappedf(sh_max_dist, 0.01),
			"mode": sh_mode,
			"mode_name": _shadow_mode_to_name(sh_mode),
			"cascades": sh_cascades,
			"split_1": snappedf(sh_split_1, 0.000001),
			"split_2": snappedf(sh_split_2, 0.000001),
			"split_3": snappedf(sh_split_3, 0.000001),
			"cascade_distances_m": sh_cascade_dists,
			"near_detail_band_m": [0.0, 80.0],
			"near_detail_cascades": _count_cascades_within_m(sh_cascade_dists, 80.5),
			"blend_splits": sh_blend,
			"fade_start": snappedf(sh_fade, 0.001),
			"bias": snappedf(sh_bias, 0.0001),
			"normal_bias": snappedf(sh_nbias, 0.001),
			"blur": snappedf(sh_blur, 0.001),
			"pancake_size": snappedf(sh_pancake, 0.01),
			"directional_atlas_size": eff_dir_atlas,
			"directional_atlas_16_bits": eff_dir_atlas_16,
			"project_default_directional_atlas_size": proj_dir_atlas,
			"hardware_atlas_applied": hw_atlas_applied,
			"positional_atlas_size": eff_pos_atlas,
			"soft_shadow_quality": eff_soft_q,
			"contact_shadows_enabled": bool(lf_sun.get("contact_shadows_enabled", false)) and sh_enabled,
			"contact_shadow_range_m": snappedf(float(lf_sun.get("contact_shadow_range_m", 0.0)) if sh_enabled else 0.0, 0.01),
			"contact_shadow_strength": snappedf(float(lf_sun.get("contact_shadow_strength", 0.0)) if sh_enabled else 0.0, 0.001),
			"distance_experiment_id": shadow_exp_id,
		},
		"ambient": {
			"source": amb_source,
			"reflected_source": refl_source,
			"color": _color_to_rgb_array(amb_col),
			"energy": snappedf(amb_energy, 0.0001),
			"sky_contribution": snappedf(amb_sky_contrib, 0.0001),
		},
		"indirect": {
			"ssao": {
				"mode": str(lf_fx.get("ssao_mode", "micro_contact" if ssao_en else "off")),
				"enabled": ssao_en,
				"radius": snappedf(ssao_rad, 0.001),
				"intensity": snappedf(ssao_int, 0.001),
				"base_intensity": snappedf(float(lf_fx.get("ssao_base_intensity", ssao_int)), 0.001),
				"effective_intensity": snappedf(ssao_int if ssao_en else 0.0, 0.001),
				"power": snappedf(ssao_pow, 0.001),
				"detail": snappedf(ssao_det, 0.001),
				"horizon": snappedf(ssao_hor, 0.001),
				"sharpness": snappedf(ssao_shrp, 0.001),
				"light_affect": snappedf(ssao_la, 0.001),
				"ao_channel_affect": snappedf(ssao_ao_ch, 0.001),
			},
			"ssil": {
				"mode": str(lf_fx.get("ssil_mode", "medium" if ssil_en else "off")),
				"enabled": ssil_en,
				"radius": snappedf(ssil_rad, 0.001),
				"intensity": snappedf(ssil_int, 0.001),
				"effective_intensity": snappedf(ssil_int if ssil_en else 0.0, 0.001),
				"sharpness": snappedf(ssil_shrp, 0.001),
				"normal_rejection": snappedf(ssil_nrej, 0.001),
			},
			"sdfgi": {
				"mode": sdfgi_mode,
				"enabled": sdfgi_en,
				"environment_sdfgi_enabled": sdfgi_env_en,
				"hardware_active": sdfgi_hw_active,
				"skipped_on_renderer": sdfgi_skipped,
				"skip_reason": sdfgi_skip_reason,
				"cascades": sdfgi_casc,
				"min_cell_size": snappedf(sdfgi_cell, 0.001),
				"use_occlusion": sdfgi_occ,
				"read_sky_light": sdfgi_sky,
				"energy": snappedf(sdfgi_eng, 0.001),
				"effective_energy": snappedf(sdfgi_eng if sdfgi_en else 0.0, 0.001),
				"bounce_feedback": snappedf(sdfgi_bnc, 0.001),
			},
			"ssr": {
				"enabled": ssr_en,
				"max_steps": ssr_steps,
			},
			"material_ao_enabled": bool(lf_fx.get("material_ao_enabled", true)),
			"contact_shadows_enabled": bool(lf_sun.get("contact_shadows_enabled", false)) and sh_enabled,
		},
		"viewport": {
			"aa_mode": str(lf_vp.get("aa_mode", "fsr2" if vp_fsr2_en else ("taa" if vp_use_taa else ("fxaa" if vp_ssaa == int(Viewport.SCREEN_SPACE_AA_FXAA) else "off")))),
			"scaling_3d_scale": snappedf(vp_scale_3d, 0.001),
			"scaling_3d_mode": vp_scale_mode,
			"scaling_3d_mode_name": SeedQualityProfile.get_scaling_mode_name(vp_scale_mode),
			"fsr2_enabled": vp_fsr2_en,
			"use_taa": vp_use_taa,
			"screen_space_aa": vp_ssaa,
			"msaa_3d": vp_msaa,
			"double_temporal_aa": vp_double_taa,
			"positional_shadow_atlas_size": eff_pos_atlas,
		},
		"tonemap": {
			"mode": tm_mode,
			"mode_name": get_tonemap_mode_name(tm_mode),
			"exposure": snappedf(tm_exp, 0.0001),
			"white": snappedf(tm_white, 0.001),
			"adjustment_enabled": adj_en,
			"brightness": snappedf(adj_bri, 0.001),
			"contrast": snappedf(adj_con, 0.001),
			"saturation": snappedf(adj_sat, 0.001),
			"glow_enabled": glow_en,
			"glow_bloom": snappedf(glow_blm, 0.001),
			"glow_intensity": snappedf(glow_int, 0.001),
			"glow_hdr_threshold": snappedf(glow_thr, 0.001),
			"glow_hdr_scale": snappedf(glow_scl, 0.001),
			"glow_blend_mode": glow_bm,
			"glow_levels": glow_lvls,
			"authoritative_writer": WRITER_ID,
			"single_writer_intact": bool(integrity.get("tonemap_single_writer_ok", true)) and bool(integrity.get("exposure_single_writer_ok", true)),
		},
		"atmosphere": {
			"fog_backend": "native" if native_atmosphere else "legacy",
			"shader_global_sun_direction": _vec3_to_array(_published_sun_direction) if native_atmosphere else [],
			"background_mode": bg_mode,
			"sky_active": sky_active,
			"sky_material_type": sky_mat_type,
			"sky_top_color": _color_to_rgb_array(sky_top),
			"sky_horizon_color": _color_to_rgb_array(sky_hor),
			"ground_bottom_color": _color_to_rgb_array(gnd_bot),
			"ground_horizon_color": _color_to_rgb_array(gnd_hor),
			"sky_energy_multiplier": snappedf(sky_emult, 0.001),
			"cloud_active": cloud_active,
			"cloud_cover": snappedf(cloud_cover, 0.001),
			"cloud_steps": cloud_steps,
			"cloud_shadow_quality": int(lf_cloud.get("cloud_shadow_quality", 0)),
			"native_fog_enabled": native_atmosphere and leg_fog_en,
			"native_fog_density": snappedf(leg_fog_dens, 0.000001) if native_atmosphere else 0.0,
			"legacy_fog_enabled": leg_fog_en and not native_atmosphere,
			"legacy_fog_density": snappedf(leg_fog_dens, 0.00001) if not native_atmosphere else 0.0,
			"volumetric_fog_enabled": vf_en,
			"volumetric_fog_density": snappedf(vf_dens, 0.00001),
			"volumetric_fog_length_m": snappedf(vf_len, 0.01),
			"volumetric_fog_detail_spread": snappedf(vf_spread, 0.001),
			"volumetric_fog_anisotropy": snappedf(vf_aniso, 0.001),
			"volumetric_fog_albedo": _color_to_rgb_array(vf_albedo),
			"volumetric_fog_temporal_reprojection_enabled": vf_reproj_en,
			"volumetric_fog_temporal_reprojection_amount": snappedf(vf_reproj_amt, 0.001),
			"aerial_scatter_active": leg_fog_en if native_atmosphere else aerial_scatter_active,
			"fog_sun_scatter": snappedf(fog_sun_sc, 0.001),
			"fog_aerial_perspective": snappedf(fog_aer_p, 0.001),
			"double_fog_prevented": (not leg_fog_en) if not native_atmosphere else vf_dens == 0.0,
		},
		"surface_calibration": surface_cal,
		"rendering": backend,
		"verification": {
			"signoff_scope": signoff_scope,
			"headless_visual_signoff_allowed": false,
			"native_visual_verification_complete": false,
			"visual_signoff_requires_native_capture": true,
			"reason": (
				"Native Forward+ GPU renderer detected; visual approval still requires captured native frames and human inspection."
				if native_fp
				else "Headless/Dummy backend validates parameter resolution and live node state only; final visual sign-off requires native Forward+ GPU captures."
			),
		},
		"single_writer": integrity,
	}


## Audits whether live DirectionalLight3D and WorldEnvironment tonemap/exposure/sun
## values still strictly match the last authoritative LightingFrame written by SeedLightingFrame.
static func audit_single_writer_integrity(
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment
) -> Dictionary:
	var target_key: int = _resolve_target_key(world_env, sun_light)
	if target_key == 0 and _last_target_key != 0:
		target_key = _last_target_key
	var has_state: bool = _target_states.has(target_key)
	var state: Dictionary = (_target_states[target_key] as Dictionary) if has_state else {}
	var last_frame: Dictionary = (state.get("last_applied_frame", {}) as Dictionary) if has_state else {}
	var mutated: Array[String] = []
	var tonemap_ok: bool = true
	var exposure_ok: bool = true
	var sun_ok: bool = true

	if not last_frame.is_empty():
		var sun_d: Dictionary = last_frame.get("sun", {}) as Dictionary
		var tm_d: Dictionary = last_frame.get("tonemap", {}) as Dictionary

		if world_env != null and is_instance_valid(world_env) and world_env.environment != null:
			var env: Environment = world_env.environment
			if env.tonemap_mode != int(tm_d.get("mode", get_preferred_tonemap_mode())):
				tonemap_ok = false
				mutated.append("environment.tonemap_mode")
			if absf(env.tonemap_exposure - float(tm_d.get("exposure", 1.0))) > 0.001:
				exposure_ok = false
				mutated.append("environment.tonemap_exposure")
			if absf(env.tonemap_white - float(tm_d.get("white", 6.0))) > 0.005:
				tonemap_ok = false
				mutated.append("environment.tonemap_white")
			if env.adjustment_enabled != bool(tm_d.get("adjustment_enabled", true)):
				tonemap_ok = false
				mutated.append("environment.adjustment_enabled")
			if absf(env.adjustment_contrast - float(tm_d.get("contrast", 1.0))) > 0.002:
				tonemap_ok = false
				mutated.append("environment.adjustment_contrast")
			if absf(env.adjustment_saturation - float(tm_d.get("saturation", 1.0))) > 0.002:
				tonemap_ok = false
				mutated.append("environment.adjustment_saturation")

		if sun_light != null and is_instance_valid(sun_light):
			var want_rot: Vector3 = _extract_vector3(sun_d.get("rotation_degrees", Vector3.ZERO))
			if sun_light.rotation_degrees.distance_to(want_rot) > 0.01:
				sun_ok = false
				mutated.append("sun_light.rotation_degrees")
			if absf(sun_light.light_energy - float(sun_d.get("energy", 0.0))) > 0.002:
				sun_ok = false
				mutated.append("sun_light.light_energy")
			if sun_light.shadow_enabled != bool(sun_d.get("shadow_enabled", true)):
				sun_ok = false
				mutated.append("sun_light.shadow_enabled")

	return {
		"ok": tonemap_ok and exposure_ok and sun_ok and mutated.is_empty(),
		"authoritative_writer": WRITER_ID,
		"last_writer": str(state.get("last_writer", "")),
		"tonemap_single_writer_ok": tonemap_ok,
		"exposure_single_writer_ok": exposure_ok,
		"sun_single_writer_ok": sun_ok,
		"external_mutation_detected": not mutated.is_empty(),
		"external_mutation_fields": mutated,
		"conflicting_overwrite_count": int(state.get("conflicting_overwrite_count", 0)),
		"tier_clobber_count": int(state.get("tier_clobber_count", 0)),
		"external_tamper_count": int(state.get("external_tamper_count", 0)),
	}


## Enforces single-writer authority for tonemap, exposure, and sun lighting by
## detecting any unauthorized external mutation and restoring the authoritative frame.
static func enforce_single_writer(
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment,
	env_root: Node = null
) -> Dictionary:
	var audit: Dictionary = audit_single_writer_integrity(sun_light, world_env)
	var target_key: int = _resolve_target_key(world_env, sun_light)
	if not _target_states.has(target_key):
		return {
			"ok": false,
			"restored": false,
			"error": "no_authoritative_frame_for_target",
			"audit_before": audit,
		}
	var state: Dictionary = _target_states[target_key] as Dictionary
	if bool(audit.get("ok", false)):
		return {
			"ok": true,
			"restored": false,
			"external_mutation_detected": false,
			"audit_before": audit,
			"audit_after": audit,
		}

	state["external_tamper_count"] = int(state.get("external_tamper_count", 0)) + 1
	var auth_frame: Dictionary = (state.get("last_applied_frame", {}) as Dictionary).duplicate(true)
	if auth_frame.is_empty():
		return {
			"ok": false,
			"restored": false,
			"error": "empty_authoritative_frame",
			"audit_before": audit,
		}
	var prev_cal_flag: bool = bool(state.get("_allow_calibration_transition_this_apply", false))
	state["_allow_calibration_transition_this_apply"] = true
	var apply_res: Dictionary = apply_lighting_frame(auth_frame, sun_light, world_env, env_root)
	state["_allow_calibration_transition_this_apply"] = prev_cal_flag
	var after_audit: Dictionary = audit_single_writer_integrity(sun_light, world_env)
	return {
		"ok": bool(apply_res.get("ok", false)) and bool(after_audit.get("ok", false)),
		"restored": true,
		"external_mutation_detected": true,
		"restored_fields": audit.get("external_mutation_fields", []),
		"external_tamper_count": int(state.get("external_tamper_count", 0)),
		"audit_before": audit,
		"audit_after": after_audit,
	}


# ------------------------------------------------------------------------------
# Single Authoritative Final Writer (`apply_lighting_frame`)
# ------------------------------------------------------------------------------

static func _native_frame_for_application(frame: Dictionary) -> Dictionary:
	if str(frame.get("atmosphere_backend", "")) == "native":
		return frame
	var native: Dictionary = frame.duplicate(true)
	native["atmosphere_backend"] = "native"
	var sky: Dictionary = native["sky"] as Dictionary
	var fog: Dictionary = native["fog"] as Dictionary
	var sun: Dictionary = native["sun"] as Dictionary
	var intent: Dictionary = native.get("intent", {}) as Dictionary
	var biome_d: Dictionary = native.get("biome_atmo", {}) as Dictionary
	var interior_d: Dictionary = native.get("interior_exposure", {}) as Dictionary
	var calibration: Dictionary = native.get("calibration", {}) as Dictionary
	var metrics: Dictionary = native["metrics"] as Dictionary
	var cloud_cov: float = clampf(float(intent.get("cloud_cover", 0.18)), 0.0, 1.0)
	var fog_bias_v: float = maxf(float(intent.get("fog_bias", 0.0)), 0.0)
	var wet_v: float = clampf(float(intent.get("wetness", 0.0)), 0.0, 1.0)
	var rain_v: float = clampf(float(intent.get("rain_intensity", 0.0)), 0.0, 1.0)
	var air_moisture: float = clampf(
		0.52 * cloud_cov
		+ 0.35 * fog_bias_v
		+ 0.13 * wet_v, 0.0, 1.0
	)
	var fog_on: bool = bool(calibration.get("aerial_scatter_active", true))
	var daylight_v: float = clampf(float(metrics.get("daylight_factor", 0.85)), 0.0, 1.0)
	var solar_elev_v: float = float(sun.get("solar_elevation_rad", 0.35))
	var sun_h_v: float = sin(solar_elev_v)
	var night_w: float = 1.0 - smoothstep(0.02, 0.32, daylight_v)
	var rain_w: float = 0.0
	if intent.has("native_rain_weight"):
		rain_w = clampf(float(intent["native_rain_weight"]), 0.0, 1.0)
	elif intent.has("weather_blend") and intent["weather_blend"] is Dictionary:
		var wb_n: Dictionary = intent["weather_blend"] as Dictionary
		var wb_from_n: String = str(wb_n.get("from_weather_id", "clear"))
		var wb_to_n: String = str(wb_n.get("to_weather_id", str(intent.get("weather_id", "clear"))))
		var wb_t_n: float = smoothstep(0.0, 1.0, clampf(float(wb_n.get("blend_01", 1.0)), 0.0, 1.0))
		var from_rw_n: float = clampf(maxf(float(wb_n.get("from_rain_intensity", 0.0)), 0.75 if wb_from_n in ["rain", "storm"] else 0.0), 0.0, 1.0)
		var to_rw_n: float = clampf(maxf(float(wb_n.get("to_rain_intensity", rain_v)), 0.75 if wb_to_n in ["rain", "storm"] else 0.0), 0.0, 1.0)
		rain_w = clampf(lerpf(from_rw_n, to_rw_n, wb_t_n), 0.0, 1.0)
	else:
		rain_w = clampf(maxf(rain_v, 0.75 if str(intent.get("weather_id", "")) in ["rain", "storm"] else 0.0), 0.0, 1.0)
	var overcast_w: float = clampf(smoothstep(0.46, 0.78, cloud_cov) * (1.0 - 0.65 * rain_w), 0.0, 1.0)
	var low_sun_w: float = smoothstep(-0.04, 0.05, sun_h_v) * (1.0 - smoothstep(0.18, 0.48, sun_h_v)) * (1.0 - 0.65 * clampf(overcast_w + rain_w, 0.0, 1.0))

	# Smoothly compute native distance fog density from continuous time/weather + biome climate & elevation
	# (eliminates discrete condition_id step-jumps across hour boundaries while respecting biome mist vs alpine clarity).
	var clear_day_base: float = lerpf(0.00024, 0.00031, low_sun_w)
	var weather_base: float = lerpf(clear_day_base, 0.00038, overcast_w)
	weather_base = lerpf(weather_base, 0.00048, rain_w)
	var continuous_default_density: float = lerpf(weather_base, 0.00034 + 0.00010 * rain_w, night_w)
	var biome_fog_m: float = clampf(float(biome_d.get("fog_density_mult", 1.0)), 0.50, 2.0)
	var elev_m: float = float(biome_d.get("elevation_m", biome_d.get("altitude_m", 0.0)))
	var alt_clarity: float = clampf(1.0 - maxf(elev_m - 200.0, 0.0) / 6000.0, 0.72, 1.0)
	var int_fog_damp: float = clampf(float(interior_d.get("fog_damp", 1.0)), 0.0, 1.0)
	var fog_density: float = float(fog.get("native_base_density", continuous_default_density)) * lerpf(0.94, 1.55, air_moisture) * biome_fog_m * alt_clarity * int_fog_damp
	var anomalous: bool = bool(metrics.get("anomalous_active", false))
	if anomalous:
		fog_density = maxf(fog_density, float(fog.get("volumetric_fog_density", 0.01)) * 0.045)
	var fog_tint: Color = fog.get("volumetric_fog_albedo", Color(0.86, 0.88, 0.92)) as Color
	fog["fog_enabled"] = fog_on
	fog["fog_density"] = fog_density if fog_on else 0.0
	fog["fog_height"] = 24.0
	fog["fog_height_density"] = lerpf(0.0015, 0.0035, air_moisture) * clampf(biome_fog_m, 0.65, 1.55) if fog_on else 0.0
	fog["fog_light_color"] = fog_tint
	fog["fog_light_energy"] = lerpf(lerpf(1.02, 1.00, overcast_w), 0.72, night_w)
	fog["fog_aerial_perspective"] = 0.35 if anomalous else lerpf(0.76, 0.64, night_w)
	var day_sun_scatter: float = lerpf(lerpf(0.36, 0.14, air_moisture), 0.40, low_sun_w)
	fog["fog_sun_scatter"] = lerpf(day_sun_scatter, 0.08, night_w)
	fog["fog_sky_affect"] = 0.10
	# Distance fog supplies background extinction. The froxel grid receives density from local FogVolumes.
	fog["volumetric_fog_density"] = 0.0
	fog["volumetric_fog_sky_affect"] = 0.0
	if bool(fog["volumetric_fog_enabled"]):
		sun["volumetric_fog_energy"] = maxf(float(sun["volumetric_fog_energy"]), 0.35)
	metrics["fog_transmittance_150m"] = snappedf(exp(-float(fog["fog_density"]) * 150.0), 0.0001)

	sky["use_native_physical_sky"] = true
	sky["use_physical_sky"] = true
	# Keep PhysicalSkyMaterial crisp luminous BotW azure in clear daylight and airy silver-slate on overcast/rain (zero grey smog or burnt brown).
	var max_turb: float = lerpf(lerpf(5.8, 4.6, overcast_w), 5.4, rain_w)
	sky["turbidity"] = lerpf(2.2, max_turb, air_moisture)
	sky["mie_coefficient"] = lerpf(0.0028, lerpf(0.0095, 0.0085, clampf(overcast_w + rain_w, 0.0, 1.0)), air_moisture)
	var sky_tint: Color = sky["top_color"] as Color
	var base_rayleigh: Color = Color(0.24, 0.48, 0.86).lerp(Color(0.38, 0.50, 0.68), overcast_w).lerp(Color(0.30, 0.42, 0.60), rain_w)
	sky["rayleigh_color"] = base_rayleigh.lerp(sky_tint.lightened(0.26), 0.38)
	var tonemap: Dictionary = native["tonemap"] as Dictionary
	tonemap["mode"] = get_preferred_tonemap_mode()
	tonemap["mode_name"] = get_tonemap_mode_name(int(tonemap["mode"]))
	if native.has("_profile_base") and native["_profile_base"] is Dictionary:
		var pb: Dictionary = native["_profile_base"] as Dictionary
		pb["fog_density"] = float(fog["fog_density"])
		pb["fog_height"] = float(fog["fog_height"])
		pb["volumetric_fog_density"] = float(fog["volumetric_fog_density"])
		native.erase("profile_stack_signature")
	native["frame_signature"] = _compute_frame_signature(native) + "|native=%.6f,%.5f,%.3f" % [
		float(fog["fog_density"]), float(fog["fog_height_density"]), float(sky["turbidity"]),
	]
	return native


static func _read_effective_frame(frame: Dictionary, sun_light: DirectionalLight3D) -> Dictionary:
	var effective: Dictionary = frame.duplicate(true)
	if str(frame.get("atmosphere_backend", "")) != "native" or not is_instance_valid(sun_light):
		return effective
	var direction: Vector3 = get_effective_sun_direction(sun_light)
	var sun: Dictionary = effective["sun"] as Dictionary
	sun["direction"] = direction
	sun["elevation_rad"] = asin(clampf(direction.y, -1.0, 1.0))
	sun["elevation_deg"] = rad_to_deg(float(sun["elevation_rad"]))
	sun["azimuth_deg"] = fposmod(rad_to_deg(atan2(direction.x, direction.z)), 360.0)
	sun["color"] = sun_light.light_color
	sun["energy"] = sun_light.light_energy
	effective["effective_signature"] = "%s|live_sun=%.6f,%.6f,%.6f/%.4f,%.4f,%.4f,%.4f" % [
		str(frame["frame_signature"]), direction.x, direction.y, direction.z,
		sun_light.light_color.r, sun_light.light_color.g, sun_light.light_color.b, sun_light.light_energy,
	]
	return effective


static func apply_lighting_frame(
	frame: Dictionary,
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment,
	env_root: Node = null,
	viewport: Viewport = null
) -> Dictionary:
	if frame.is_empty():
		return {"ok": false, "error": "empty_lighting_frame", "applied": false}

	var native: bool = uses_native_atmosphere(world_env)
	if native:
		frame = _native_frame_for_application(frame)
	var target_key: int = _resolve_target_key(world_env, sun_light)
	var active_mods: Dictionary = compose_profile_modifiers(target_key)
	if str(frame.get("profile_stack_signature", "")) != str(active_mods["signature"]):
		frame = _apply_profile_modifiers_to_frame(frame, target_key)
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
	var vp_d: Dictionary = frame.get("viewport", {}) as Dictionary
	var incoming_tier: String = normalize_quality_tier(str(frame.get("quality_tier", state["quality_tier"])))
	var incoming_sig: String = str(frame.get("frame_signature", _compute_frame_signature(frame)))
	var incoming_sun_dir: Vector3 = _extract_vector3(sun_d.get("direction", compute_sun_direction(deg_to_rad(19.0))))

	var is_cal_transition: bool = bool(state.get("_allow_calibration_transition_this_apply", false))

	# Check tier clobber guard: if telemetry locked a tier, verify incoming frame matches it
	if bool(state["tier_locked_by_telemetry"]) and incoming_tier != str(state["quality_tier"]) and not is_cal_transition:
		state["tier_clobber_count"] = int(state["tier_clobber_count"]) + 1

	# Idempotent deduplication: if target already has this exact LightingFrame, OR if only
	# the sun angle shifted below MIN_SUN_ANGLE_DELTA_DEG while preset/ablation/tier/weather/FX match,
	# avoid duplicate hardware writes, shadow atlas churn, and sky radiance cubemap rebuilds.
	var last_frame_dict: Dictionary = state.get("last_applied_frame", {}) as Dictionary
	var target_matches_live: bool = _live_targets_match_frame(frame, sun_light, world_env)
	var is_exact_dup: bool = (str(state["last_frame_signature"]) == incoming_sig and target_matches_live)
	var is_micro_sun_dup: bool = false
	if (
		not is_exact_dup
		and not is_cal_transition
		and not bool(state.get("_allow_tier_transition_this_apply", false))
		and not last_frame_dict.is_empty()
		and _is_micro_sun_only_delta(last_frame_dict, frame, MIN_SUN_ANGLE_DELTA_DEG)
		and _live_targets_match_frame(last_frame_dict, sun_light, world_env)
	):
		is_micro_sun_dup = true
	if is_exact_dup or is_micro_sun_dup:
		state["skipped_duplicate_applies"] = int(state["skipped_duplicate_applies"]) + 1
		state["last_writer"] = WRITER_ID
		_last_target_key = target_key
		var ret_frame: Dictionary = last_frame_dict if is_micro_sun_dup else frame
		# Night precipitation can change without changing a single light or fog
		# parameter. Keep the new weather intent visible to cloud consumers while
		# preserving the actual (possibly quantized) applied sun and hardware count.
		if last_frame_dict.get("intent", {}) != frame.get("intent", {}):
			if is_micro_sun_dup:
				ret_frame = last_frame_dict.duplicate(true)
				ret_frame["intent"] = (frame["intent"] as Dictionary).duplicate(true)
				(ret_frame["metrics"] as Dictionary)["weather_id"] = (frame["metrics"] as Dictionary)["weather_id"]
			state["last_applied_frame"] = ret_frame.duplicate(true)
		var ret_atmosphere: Dictionary = sync_effective_atmosphere(world_env, sun_light)
		if native:
			ret_frame = _read_effective_frame(ret_frame, sun_light)
		var ret_sun_dir: Vector3 = _extract_vector3((ret_frame.get("sun", {}) as Dictionary).get("direction", incoming_sun_dir))
		return {
			"ok": true,
			"applied": false,
			"deduplicated": true,
			"last_writer": WRITER_ID,
			"quality_tier": incoming_tier,
			"preset_id": str(ret_frame.get("preset_id", DEFAULT_PRESET_ID)),
			"frame_apply_count_per_tick": int(state["frame_apply_count_per_tick"]),
			"conflicting_overwrite_count": int(state["conflicting_overwrite_count"]),
			"tier_clobber_count": int(state["tier_clobber_count"]),
			"sun_direction": ret_sun_dir,
			"aerial_report": ret_atmosphere if native else {},
			"frame": ret_frame,
		}

	# Conflict accounting if a second distinct write occurs in the exact same tick
	if int(state["frame_apply_count_per_tick"]) > 0 and not is_cal_transition:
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
		sun_light.directional_shadow_pancake_size = float(sun_d.get("shadow_pancake_size", 24.0))
		sun_applied = true

	# 1b. Authoritative directional / positional shadow atlas & soft filter quality
	var dir_atlas_sz: int = int(sun_d.get("shadow_size", 4096))
	var dir_atlas_16: bool = bool(sun_d.get("directional_atlas_16_bits", true))
	var pos_atlas_sz: int = int(sun_d.get("positional_shadow_atlas_size", 2048))
	var soft_q: int = int(sun_d.get("shadow_soft_quality", 3))
	var is_headless_now: bool = OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless"
	state["applied_directional_atlas_size"] = dir_atlas_sz
	state["applied_directional_atlas_16_bits"] = dir_atlas_16
	state["applied_positional_atlas_size"] = pos_atlas_sz
	state["applied_soft_shadow_quality"] = soft_q
	if not is_headless_now and RenderingServer.get_rendering_device() != null:
		if not _hw_directional_atlas_initialized or _hw_directional_atlas_size != dir_atlas_sz or _hw_directional_atlas_16_bits != dir_atlas_16:
			RenderingServer.directional_shadow_atlas_set_size(dir_atlas_sz, dir_atlas_16)
			_hw_directional_atlas_size = dir_atlas_sz
			_hw_directional_atlas_16_bits = dir_atlas_16
			_hw_directional_atlas_initialized = true
		if _hw_soft_shadow_quality != soft_q:
			RenderingServer.directional_soft_shadow_filter_set_quality(soft_q)
			RenderingServer.positional_soft_shadow_filter_set_quality(soft_q)
			_hw_soft_shadow_quality = soft_q
		state["hardware_atlas_applied"] = true
	else:
		state["hardware_atlas_applied"] = false
	var target_vp: Viewport = viewport if (viewport != null and is_instance_valid(viewport)) else null
	if target_vp == null and world_env != null and is_instance_valid(world_env) and world_env.is_inside_tree():
		target_vp = world_env.get_viewport()
	elif target_vp == null and sun_light != null and is_instance_valid(sun_light) and sun_light.is_inside_tree():
		target_vp = sun_light.get_viewport()
	if target_vp != null:
		if pos_atlas_sz > 0 and target_vp.positional_shadow_atlas_size != pos_atlas_sz:
			target_vp.positional_shadow_atlas_size = pos_atlas_sz
		var quad_subdivs: Array = vp_d.get("positional_shadow_quad_subdivs", _get_peeper_config().get("positional_shadow_quad_subdivs", [1, 2, 2, 4])) as Array
		if quad_subdivs.size() >= 4:
			target_vp.positional_shadow_atlas_quad_0 = clampi(int(quad_subdivs[0]), 0, 6) as Viewport.PositionalShadowAtlasQuadrantSubdiv
			target_vp.positional_shadow_atlas_quad_1 = clampi(int(quad_subdivs[1]), 0, 6) as Viewport.PositionalShadowAtlasQuadrantSubdiv
			target_vp.positional_shadow_atlas_quad_2 = clampi(int(quad_subdivs[2]), 0, 6) as Viewport.PositionalShadowAtlasQuadrantSubdiv
			target_vp.positional_shadow_atlas_quad_3 = clampi(int(quad_subdivs[3]), 0, 6) as Viewport.PositionalShadowAtlasQuadrantSubdiv
		if not vp_d.is_empty():
			var want_scale: float = clampf(float(vp_d.get("scaling_3d_scale", 1.0)), 0.5, 1.0)
			var aa_opts: Dictionary = {}
			if vp_d.has("use_taa") and not bool(vp_d["use_taa"]) and want_scale >= 0.99:
				aa_opts["use_taa"] = false
			var want_aa: Dictionary = SeedQualityProfile.resolve_aa_contract(incoming_tier, want_scale, aa_opts)
			var want_scale_mode: int = int(want_aa["scaling_3d_mode"])
			var want_use_taa: bool = bool(want_aa["use_taa"])
			var want_ssaa: int = int(want_aa["screen_space_aa"])
			var want_msaa: int = int(want_aa["msaa_3d"])
			if absf(target_vp.scaling_3d_scale - float(want_aa["scaling_3d_scale"])) > 0.0005:
				target_vp.scaling_3d_scale = float(want_aa["scaling_3d_scale"])
			if int(target_vp.scaling_3d_mode) != want_scale_mode:
				target_vp.scaling_3d_mode = want_scale_mode as Viewport.Scaling3DMode
			if int(target_vp.msaa_3d) != want_msaa:
				target_vp.msaa_3d = want_msaa as Viewport.MSAA
			if int(target_vp.screen_space_aa) != want_ssaa:
				target_vp.screen_space_aa = want_ssaa as Viewport.ScreenSpaceAA
			if target_vp.use_taa != want_use_taa:
				target_vp.use_taa = want_use_taa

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

		# Final double-fogging hardware guardrail: never activate BOTH Environment distance fog
		# and global VolumetricFog density simultaneously.
		var final_fog_enabled: bool = bool(fog_d.get("fog_enabled", false))
		var final_fog_density: float = float(fog_d.get("fog_density", 0.0)) if final_fog_enabled else 0.0
		var vf_enabled: bool = bool(fog_d.get("volumetric_fog_enabled", true))
		var final_vf_density: float = float(fog_d.get("volumetric_fog_density", 0.0028)) if vf_enabled else 0.0
		if native and final_fog_enabled and final_fog_density > 0.0:
			final_vf_density = 0.0
		elif (not native) and vf_enabled and final_vf_density > 0.0:
			final_fog_enabled = false
			final_fog_density = 0.0

		env.fog_enabled = final_fog_enabled
		env.fog_mode = int(fog_d.get("fog_mode", Environment.FOG_MODE_EXPONENTIAL))
		env.fog_density = final_fog_density
		env.fog_height = float(fog_d.get("fog_height", 0.0))
		env.fog_height_density = float(fog_d.get("fog_height_density", 0.0))
		env.fog_light_color = fog_d.get("fog_light_color", Color(0.86, 0.88, 0.92, 1.0)) as Color
		env.fog_light_energy = float(fog_d.get("fog_light_energy", 1.0))
		env.fog_sun_scatter = float(fog_d.get("fog_sun_scatter", 0.35))
		env.fog_aerial_perspective = float(fog_d.get("fog_aerial_perspective", 0.85))
		env.fog_sky_affect = float(fog_d.get("fog_sky_affect", 1.0))

		# Volumetric fog (strictly clamped density & tier-locked length/spread)
		env.volumetric_fog_enabled = vf_enabled
		env.volumetric_fog_density = final_vf_density
		env.volumetric_fog_albedo = fog_d.get("volumetric_fog_albedo", Color(0.86, 0.88, 0.92, 1.0)) as Color
		env.volumetric_fog_emission = fog_d.get("volumetric_fog_emission", Color(0.0, 0.0, 0.0, 1.0)) as Color
		env.volumetric_fog_emission_energy = float(fog_d.get("volumetric_fog_emission_energy", 0.0))
		env.volumetric_fog_anisotropy = float(fog_d.get("volumetric_fog_anisotropy", 0.70))
		env.volumetric_fog_gi_inject = float(fog_d.get("volumetric_fog_gi_inject", 0.40))
		env.volumetric_fog_ambient_inject = float(fog_d.get("volumetric_fog_ambient_inject", 0.15))
		env.volumetric_fog_sky_affect = float(fog_d.get("volumetric_fog_sky_affect", 0.20))
		if vf_enabled:
			env.volumetric_fog_length = maxf(float(fog_d.get("volumetric_fog_length_m", 192.0)), 0.01)
			env.volumetric_fog_detail_spread = maxf(float(fog_d.get("volumetric_fog_detail_spread", 2.0)), 0.5)
			env.volumetric_fog_temporal_reprojection_enabled = bool(fog_d.get("volumetric_fog_temporal_reprojection_enabled", true))
			env.volumetric_fog_temporal_reprojection_amount = float(fog_d.get("volumetric_fog_temporal_reprojection_amount", 0.88))
		else:
			env.volumetric_fog_length = 64.0
			env.volumetric_fog_detail_spread = 1.0
			env.volumetric_fog_temporal_reprojection_enabled = false
			env.volumetric_fog_temporal_reprojection_amount = 0.0

		# PEEPER P1.1: Filmic highlight-only SCREEN glow + explicit 5-level curve
		env.glow_enabled = bool(glow_d.get("enabled", true))
		env.glow_bloom = float(glow_d.get("bloom", 0.03))
		env.glow_intensity = float(glow_d.get("intensity", 0.42))
		env.glow_strength = float(glow_d.get("strength", 1.0))
		env.glow_hdr_threshold = float(glow_d.get("hdr_threshold", 1.25))
		env.glow_hdr_scale = float(glow_d.get("hdr_scale", 1.8))
		env.glow_blend_mode = int(glow_d.get("blend_mode", Environment.GLOW_BLEND_MODE_SCREEN))
		var glow_lvls_arr: Array = glow_d.get("levels", [0.0, 0.38, 0.72, 0.48, 0.22, 0.08, 0.0]) as Array
		for gi: int in range(mini(glow_lvls_arr.size(), 7)):
			env.set_glow_level(gi, float(glow_lvls_arr[gi]))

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

		var want_sdfgi_en: bool = bool(fx_d.get("sdfgi_enabled", false))
		var sdfgi_probe: Dictionary = SeedQualityProfile.probe_sdfgi_renderer_support()
		var sdfgi_hw_ok: bool = bool(sdfgi_probe.get("supported", false))
		var env_sdfgi_en: bool = want_sdfgi_en and sdfgi_hw_ok
		env.sdfgi_enabled = env_sdfgi_en
		env.sdfgi_cascades = int(fx_d.get("sdfgi_cascades", 4))
		env.sdfgi_min_cell_size = float(fx_d.get("sdfgi_min_cell_size", 0.25))
		env.sdfgi_use_occlusion = bool(fx_d.get("sdfgi_use_occlusion", true))
		env.sdfgi_read_sky_light = bool(fx_d.get("sdfgi_read_sky_light", true))
		env.sdfgi_energy = float(fx_d.get("sdfgi_energy", 0.9))
		env.sdfgi_bounce_feedback = float(fx_d.get("sdfgi_bounce_feedback", 0.4))
		state["sdfgi_configured_enabled"] = want_sdfgi_en
		state["sdfgi_hardware_active"] = env_sdfgi_en
		state["sdfgi_skipped_on_renderer"] = want_sdfgi_en and (not sdfgi_hw_ok)
		state["sdfgi_skip_reason"] = str(sdfgi_probe.get("skip_reason", "")) if (want_sdfgi_en and not sdfgi_hw_ok) else ""

		env.ssr_enabled = bool(fx_d.get("ssr_enabled", true))
		env.ssr_max_steps = int(fx_d.get("ssr_max_steps", 64))
		env.ssr_fade_in = float(fx_d.get("ssr_fade_in", 0.15))
		env.ssr_fade_out = float(fx_d.get("ssr_fade_out", 2.0))
		env.ssr_depth_tolerance = float(fx_d.get("ssr_depth_tolerance", 0.2))
		env_applied = true

	# 3. Native sun publication and the isolated legacy shader calibration path.
	var atmosphere_status: Dictionary = sync_effective_atmosphere(world_env, sun_light)
	var aerial_report: Dictionary = atmosphere_status if native else {}
	if not native and env_root != null and is_instance_valid(env_root) and bool(frame.get("unified_aerial_active", true)):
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
	if int(state["frame_apply_count_per_tick"]) == 0 or is_cal_transition:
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
	_last_sun_light_ref = weakref(sun_light) if (sun_light != null and is_instance_valid(sun_light)) else null
	_last_world_env_ref = weakref(world_env) if (world_env != null and is_instance_valid(world_env)) else null
	_last_env_root_ref = weakref(env_root) if (env_root != null and is_instance_valid(env_root)) else null

	var effective: Dictionary = _read_effective_frame(frame, sun_light) if native else frame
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
		"sun_direction": (effective.get("sun", {}) as Dictionary).get("direction", incoming_sun_dir),
		"aerial_report": aerial_report,
		"frame": effective,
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
		merged.erase("measured_optics")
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
		# WeatherFrame flux is valid only for the matching time and weather.
		merged.erase("measured_optics")
		merged.erase("weather_curtain_id")
		merged.erase("weather_blend")
		for k: String in [
			"weather_id",
			"weather_curtain_id",
			"weather_blend",
			"measured_optics",
			"wetness",
			"rain_intensity",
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
		if intent.has("biome_atmo") and intent["biome_atmo"] is Dictionary:
			merged["biome_atmo"] = (intent["biome_atmo"] as Dictionary).duplicate(true)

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

	if intent.has("sdfgi_mode"):
		state["sdfgi_mode_override"] = SeedQualityProfile.normalize_sdfgi_mode(intent["sdfgi_mode"])
	if intent.has("scaling_3d_scale"):
		state["scaling_3d_scale_override"] = clampf(float(intent["scaling_3d_scale"]), 0.5, 1.0)

	state["merged_intent"] = merged

	var tod_h: float = float(merged.get("time_of_day_h", DEFAULT_HERO_TIME_OF_DAY_H))
	var resolve_opts: Dictionary = {
		"unified_aerial_active": bool(state["unified_aerial_active"]),
		"sun_azimuth_degrees": float(merged.get("sun_azimuth_degrees", DEFAULT_SUN_AZIMUTH_DEG)),
		"enable_volumetric_fog": bool(merged.get("enable_volumetric_fog", true)),
		"temporal_reprojection_reset": bool(merged.get("temporal_reprojection_reset", false)),
	}
	if state.has("sdfgi_mode_override") and not str(state["sdfgi_mode_override"]).is_empty():
		resolve_opts["sdfgi_mode"] = str(state["sdfgi_mode_override"])
	if state.has("scaling_3d_scale_override"):
		resolve_opts["scaling_3d_scale"] = float(state["scaling_3d_scale_override"])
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

	var opt_vp: Viewport = options.get("viewport", null) as Viewport
	state["_allow_tier_transition_this_apply"] = tier_transition
	var apply_res: Dictionary = apply_lighting_frame(resolved, sun_light, world_env, env_root, opt_vp)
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
	apply_immediately: bool = true,
	viewport: Viewport = null,
	tier_options: Dictionary = {}
) -> Dictionary:
	var norm: String = normalize_quality_tier(tier)
	var target_key: int = _resolve_target_key(world_env, sun_light)
	var state: Dictionary = _ensure_target_state(target_key)
	var prev_tier: String = str(state["quality_tier"])

	if tier_options.has("sdfgi_mode"):
		state["sdfgi_mode_override"] = SeedQualityProfile.normalize_sdfgi_mode(tier_options["sdfgi_mode"])
	elif prev_tier != norm:
		state.erase("sdfgi_mode_override")
	if tier_options.has("scaling_3d_scale"):
		state["scaling_3d_scale_override"] = clampf(float(tier_options["scaling_3d_scale"]), 0.5, 1.0)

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

	var intent_payload: Dictionary = {
		"quality_tier": norm,
		"temporal_reprojection_reset": (prev_tier != norm),
	}
	if tier_options.has("sdfgi_mode"):
		intent_payload["sdfgi_mode"] = tier_options["sdfgi_mode"]
	if tier_options.has("scaling_3d_scale"):
		intent_payload["scaling_3d_scale"] = float(tier_options["scaling_3d_scale"])

	return submit_producer_intent(
		"SeedPerfTelemetryV2",
		intent_payload,
		sun_light,
		world_env,
		env_root,
		{
			"update_time": false,
			"update_weather": false,
			"update_anomalous": false,
			"update_tier": true,
			"telemetry_authority": true,
			"viewport": viewport,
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
			if sun_light == null and target_key == _last_target_key:
				sun_light = _resolve_weak_node(_last_sun_light_ref) as DirectionalLight3D
			return _read_effective_frame(frame, sun_light)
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
	if target_key != 0 and _static_profile_requests.has(target_key):
		_static_profile_requests.erase(target_key)
	if _last_target_key == target_key:
		_last_target_key = 0
		_last_sun_light_ref = null
		_last_world_env_ref = null
		_last_env_root_ref = null


static func reset_diagnostics() -> void:
	_target_states.clear()
	_static_profile_requests.clear()
	_explicit_tick_id = -1
	_last_target_key = 0
	_global_apply_count = 0
	_last_sun_light_ref = null
	_last_world_env_ref = null
	_last_env_root_ref = null
	_hw_directional_atlas_size = -1
	_hw_directional_atlas_16_bits = false
	_hw_directional_atlas_initialized = false
	_hw_soft_shadow_quality = -1
	_published_sun_direction = Vector3.ZERO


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
				"cloud_cover": 0.38,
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
			"external_tamper_count": 0,
			"max_sun_dir_divergence_deg": 0.0,
			"tick_first_sun_dir": Vector3.ZERO,
			"tick_first_tier": "",
			"_allow_tier_transition_this_apply": false,
			"_allow_calibration_transition_this_apply": false,
			"applied_directional_atlas_size": 2048,
			"applied_directional_atlas_16_bits": true,
			"applied_positional_atlas_size": 2048,
			"applied_soft_shadow_quality": 2,
			"hardware_atlas_applied": false,
		}
	return _target_states[target_key] as Dictionary


static func _apply_sky_material(env: Environment, sky_d: Dictionary) -> void:
	if env == null or env.sky == null:
		return
	if bool(sky_d.get("use_native_physical_sky", false)):
		var physical: PhysicalSkyMaterial = env.sky.sky_material as PhysicalSkyMaterial
		if physical == null:
			physical = PhysicalSkyMaterial.new()
			env.sky.sky_material = physical
			# A moving sun requires the sky radiance to refresh for ambient and reflections.
			env.sky.process_mode = Sky.PROCESS_MODE_REALTIME
			env.sky.radiance_size = Sky.RADIANCE_SIZE_256
		var rayleigh_color: Color = sky_d["rayleigh_color"] as Color
		var ground_color: Color = sky_d["ground_bottom_color"] as Color
		if not physical.rayleigh_color.is_equal_approx(rayleigh_color):
			physical.rayleigh_color = rayleigh_color
		if not physical.ground_color.is_equal_approx(ground_color):
			physical.ground_color = ground_color
		var turbidity: float = float(sky_d["turbidity"])
		var mie_coefficient: float = float(sky_d["mie_coefficient"])
		var energy_multiplier: float = float(sky_d["energy_multiplier"])
		if not is_equal_approx(physical.turbidity, turbidity):
			physical.turbidity = turbidity
		if not is_equal_approx(physical.mie_coefficient, mie_coefficient):
			physical.mie_coefficient = mie_coefficient
		if not is_equal_approx(physical.energy_multiplier, energy_multiplier):
			physical.energy_multiplier = energy_multiplier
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
	var created_proc: bool = false
	if proc == null:
		proc = ProceduralSkyMaterial.new()
		env.sky.sky_material = proc
		created_proc = true
	var want_top: Color = sky_d.get("top_color", Color(0.13, 0.30, 0.62, 1.0)) as Color
	var want_hor: Color = sky_d.get("horizon_color", Color(0.95, 0.69, 0.45, 1.0)) as Color
	var want_gbot: Color = sky_d.get("ground_bottom_color", Color(0.11, 0.10, 0.09, 1.0)) as Color
	var want_ghor: Color = sky_d.get("ground_horizon_color", Color(0.42, 0.35, 0.29, 1.0)) as Color
	var want_emult: float = float(sky_d.get("energy_multiplier", 0.95))
	var want_smax: float = float(sky_d.get("sun_angle_max", 30.0))
	var want_scurve: float = float(sky_d.get("sun_curve", 0.12))
	if created_proc or not _colors_close(proc.sky_top_color, want_top, 0.0002):
		proc.sky_top_color = want_top
	if created_proc or not _colors_close(proc.sky_horizon_color, want_hor, 0.0002):
		proc.sky_horizon_color = want_hor
	if created_proc or not _colors_close(proc.ground_bottom_color, want_gbot, 0.0002):
		proc.ground_bottom_color = want_gbot
	if created_proc or not _colors_close(proc.ground_horizon_color, want_ghor, 0.0002):
		proc.ground_horizon_color = want_ghor
	if created_proc or absf(proc.sky_energy_multiplier - want_emult) > 0.0002:
		proc.sky_energy_multiplier = want_emult
	if created_proc or absf(proc.sun_angle_max - want_smax) > 0.001:
		proc.sun_angle_max = want_smax
	if created_proc or absf(proc.sun_curve - want_scurve) > 0.0002:
		proc.sun_curve = want_scurve


static func _is_micro_sun_only_delta(prev_frame: Dictionary, next_frame: Dictionary, min_sun_deg: float) -> bool:
	if prev_frame.get("atmosphere_backend") != next_frame.get("atmosphere_backend"):
		return false
	if str(prev_frame.get("profile_stack_signature", "")) != str(next_frame.get("profile_stack_signature", "")):
		return false
	if str(prev_frame.get("preset_id", "")) != str(next_frame.get("preset_id", "")):
		return false
	if str(prev_frame.get("quality_tier", "")) != str(next_frame.get("quality_tier", "")):
		return false
	var p_cal: Dictionary = prev_frame.get("calibration", {}) as Dictionary
	var n_cal: Dictionary = next_frame.get("calibration", {}) as Dictionary
	if (
		str(p_cal.get("preset_id", "")) != str(n_cal.get("preset_id", ""))
		or str(p_cal.get("ablation_profile_id", "")) != str(n_cal.get("ablation_profile_id", ""))
		or str(p_cal.get("shadow_experiment_id", "")) != str(n_cal.get("shadow_experiment_id", ""))
	):
		return false
	var p_sun: Dictionary = prev_frame.get("sun", {}) as Dictionary
	var n_sun: Dictionary = next_frame.get("sun", {}) as Dictionary
	var p_dir: Vector3 = _extract_vector3(p_sun.get("direction", Vector3.UP))
	var n_dir: Vector3 = _extract_vector3(n_sun.get("direction", Vector3.UP))
	if _angle_deg_between(p_dir, n_dir) >= min_sun_deg:
		return false
	if absf(float(p_sun.get("energy", 0.0)) - float(n_sun.get("energy", 0.0))) > 0.002:
		return false
	if not _colors_close(p_sun.get("color", Color.WHITE) as Color, n_sun.get("color", Color.WHITE) as Color, 0.002):
		return false
	if (
		bool(p_sun.get("shadow_enabled", true)) != bool(n_sun.get("shadow_enabled", true))
		or int(p_sun.get("shadow_size", 0)) != int(n_sun.get("shadow_size", 0))
		or int(p_sun.get("shadow_mode", 0)) != int(n_sun.get("shadow_mode", 0))
		or absf(float(p_sun.get("shadow_max_distance_m", 0.0)) - float(n_sun.get("shadow_max_distance_m", 0.0))) > 0.05
	):
		return false
	var p_fog: Dictionary = prev_frame.get("fog", {}) as Dictionary
	var n_fog: Dictionary = next_frame.get("fog", {}) as Dictionary
	if (
		bool(p_fog.get("fog_enabled", false)) != bool(n_fog.get("fog_enabled", false))
		or absf(float(p_fog.get("fog_density", 0.0)) - float(n_fog.get("fog_density", 0.0))) > 0.000001
		or absf(float(p_fog.get("fog_height", 0.0)) - float(n_fog.get("fog_height", 0.0))) > 0.01
		or absf(float(p_fog.get("fog_height_density", 0.0)) - float(n_fog.get("fog_height_density", 0.0))) > 0.00001
		or bool(p_fog.get("volumetric_fog_enabled", true)) != bool(n_fog.get("volumetric_fog_enabled", true))
		or absf(float(p_fog.get("volumetric_fog_density", 0.0)) - float(n_fog.get("volumetric_fog_density", 0.0))) > 0.00005
		or absf(float(p_fog.get("volumetric_fog_length_m", 0.0)) - float(n_fog.get("volumetric_fog_length_m", 0.0))) > 0.05
		or absf(float(p_fog.get("volumetric_fog_temporal_reprojection_amount", 0.0)) - float(n_fog.get("volumetric_fog_temporal_reprojection_amount", 0.0))) > 0.01
	):
		return false
	var p_amb: Dictionary = prev_frame.get("ambient", {}) as Dictionary
	var n_amb: Dictionary = next_frame.get("ambient", {}) as Dictionary
	if (
		absf(float(p_amb.get("energy", 0.0)) - float(n_amb.get("energy", 0.0))) > 0.001
		or absf(float(p_amb.get("sky_contribution", 0.0)) - float(n_amb.get("sky_contribution", 0.0))) > 0.002
	):
		return false
	var p_sky: Dictionary = prev_frame.get("sky", {}) as Dictionary
	var n_sky: Dictionary = next_frame.get("sky", {}) as Dictionary
	if (
		not _colors_close(p_sky.get("top_color", Color.BLACK) as Color, n_sky.get("top_color", Color.BLACK) as Color, 0.002)
		or not _colors_close(p_sky.get("horizon_color", Color.BLACK) as Color, n_sky.get("horizon_color", Color.BLACK) as Color, 0.002)
		or absf(float(p_sky.get("turbidity", 0.0)) - float(n_sky.get("turbidity", 0.0))) > 0.004
		or absf(float(p_sky.get("energy_multiplier", 1.0)) - float(n_sky.get("energy_multiplier", 1.0))) > 0.002
	):
		return false
	var p_fx: Dictionary = prev_frame.get("post_fx", {}) as Dictionary
	var n_fx: Dictionary = next_frame.get("post_fx", {}) as Dictionary
	if (
		bool(p_fx.get("ssao_enabled", true)) != bool(n_fx.get("ssao_enabled", true))
		or bool(p_fx.get("ssil_enabled", false)) != bool(n_fx.get("ssil_enabled", false))
		or bool(p_fx.get("sdfgi_enabled", false)) != bool(n_fx.get("sdfgi_enabled", false))
		or bool(p_fx.get("ssr_enabled", false)) != bool(n_fx.get("ssr_enabled", false))
	):
		return false
	var p_tm: Dictionary = prev_frame.get("tonemap", {}) as Dictionary
	var n_tm: Dictionary = next_frame.get("tonemap", {}) as Dictionary
	if (
		int(p_tm.get("mode", 0)) != int(n_tm.get("mode", 0))
		or absf(float(p_tm.get("exposure", 1.0)) - float(n_tm.get("exposure", 1.0))) > 0.001
		or absf(float(p_tm.get("contrast", 1.0)) - float(n_tm.get("contrast", 1.0))) > 0.002
		or absf(float(p_tm.get("saturation", 1.0)) - float(n_tm.get("saturation", 1.0))) > 0.002
	):
		return false
	return true


static func _live_targets_match_frame(
	frame: Dictionary,
	sun_light: DirectionalLight3D,
	world_env: WorldEnvironment
) -> bool:
	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary
	var sky_d: Dictionary = frame.get("sky", {}) as Dictionary
	var tm_d: Dictionary = frame.get("tonemap", {}) as Dictionary
	var fog_d: Dictionary = frame.get("fog", {}) as Dictionary
	var glow_d: Dictionary = frame.get("glow", {}) as Dictionary
	var fx_d: Dictionary = frame.get("post_fx", {}) as Dictionary

	if sun_light != null and is_instance_valid(sun_light):
		var want_rot: Vector3 = _extract_vector3(sun_d.get("rotation_degrees", Vector3.ZERO))
		if sun_light.rotation_degrees.distance_to(want_rot) > 0.005:
			return false
		var want_sun_col: Color = sun_d.get("color", Color.WHITE) as Color
		if not _colors_close(sun_light.light_color, want_sun_col, 0.002):
			return false
		if absf(sun_light.light_energy - float(sun_d.get("energy", 0.0))) > 0.001:
			return false
		if absf(sun_light.light_angular_distance - float(sun_d.get("angular_distance_deg", 0.8))) > 0.002:
			return false
		if sun_light.shadow_enabled != bool(sun_d.get("shadow_enabled", true)):
			return false
		if absf(sun_light.directional_shadow_max_distance - float(sun_d.get("shadow_max_distance_m", 0.0))) > 0.05:
			return false
		if sun_light.directional_shadow_mode != int(sun_d.get("shadow_mode", DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS)):
			return false
		if absf(sun_light.directional_shadow_split_1 - float(sun_d.get("shadow_split_1", 0.06))) > 0.0005:
			return false
		if absf(sun_light.directional_shadow_split_2 - float(sun_d.get("shadow_split_2", 0.16))) > 0.0005:
			return false
		if absf(sun_light.directional_shadow_split_3 - float(sun_d.get("shadow_split_3", 0.40))) > 0.0005:
			return false
		if absf(sun_light.shadow_bias - float(sun_d.get("shadow_bias", 0.03))) > 0.0005:
			return false
		if absf(sun_light.shadow_normal_bias - float(sun_d.get("shadow_normal_bias", 1.2))) > 0.002:
			return false

	if world_env != null and is_instance_valid(world_env):
		var env: Environment = world_env.environment
		if env == null:
			return false
		if env.tonemap_mode != int(tm_d.get("mode", get_preferred_tonemap_mode())):
			return false
		if absf(env.tonemap_exposure - float(tm_d.get("exposure", 1.05))) > 0.001:
			return false
		if absf(env.tonemap_white - float(tm_d.get("white", 6.0))) > 0.005:
			return false
		if env.adjustment_enabled != bool(tm_d.get("adjustment_enabled", true)):
			return false
		if absf(env.adjustment_contrast - float(tm_d.get("contrast", 1.08))) > 0.002:
			return false
		if absf(env.adjustment_saturation - float(tm_d.get("saturation", 1.05))) > 0.002:
			return false
		if env.fog_enabled != bool(fog_d.get("fog_enabled", false)):
			return false
		if absf(env.fog_density - float(fog_d.get("fog_density", 0.0))) > 0.000001:
			return false
		if absf(env.fog_height - float(fog_d.get("fog_height", 0.0))) > 0.01:
			return false
		if env.volumetric_fog_enabled != bool(fog_d.get("volumetric_fog_enabled", true)):
			return false
		if absf(env.volumetric_fog_density - float(fog_d.get("volumetric_fog_density", 0.0028))) > 0.00005:
			return false
		if env.volumetric_fog_enabled and absf(env.volumetric_fog_length - float(fog_d.get("volumetric_fog_length_m", 192.0))) > 0.05:
			return false
		if absf(env.ambient_light_energy - float(amb_d.get("energy", 0.42))) > 0.001:
			return false
		if absf(env.ambient_light_sky_contribution - float(amb_d.get("sky_contribution", 0.72))) > 0.001:
			return false
		if not _colors_close(env.ambient_light_color, amb_d.get("color", Color.WHITE) as Color, 0.002):
			return false
		if absf(env.glow_bloom - float(glow_d.get("bloom", 0.0))) > 0.001:
			return false
		if env.glow_blend_mode != int(glow_d.get("blend_mode", Environment.GLOW_BLEND_MODE_SCREEN)):
			return false
		if absf(env.glow_hdr_scale - float(glow_d.get("hdr_scale", 1.8))) > 0.002:
			return false
		if env.ssao_enabled != bool(fx_d.get("ssao_enabled", true)):
			return false
		if absf(env.ssao_intensity - float(fx_d.get("ssao_intensity", 1.8))) > 0.002:
			return false
		if absf(env.ssao_light_affect - float(fx_d.get("ssao_light_affect", 0.15))) > 0.002:
			return false
		if absf(env.ssao_ao_channel_affect - float(fx_d.get("ssao_ao_channel_affect", 0.6))) > 0.002:
			return false
		if env.ssil_enabled != bool(fx_d.get("ssil_enabled", true)):
			return false
		if absf(env.ssil_intensity - float(fx_d.get("ssil_intensity", 1.2))) > 0.002:
			return false
		var want_sdfgi_live: bool = bool(fx_d.get("sdfgi_enabled", false)) and bool(SeedQualityProfile.probe_sdfgi_renderer_support().get("supported", false))
		if env.sdfgi_enabled != want_sdfgi_live:
			return false
		if absf(env.sdfgi_energy - float(fx_d.get("sdfgi_energy", 0.9))) > 0.002:
			return false
		if env.ssr_enabled != bool(fx_d.get("ssr_enabled", true)):
			return false
		if env.ssr_max_steps != int(fx_d.get("ssr_max_steps", 48)):
			return false
		if bool(sky_d.get("use_native_physical_sky", false)):
			if env.sky == null or not env.sky.sky_material is PhysicalSkyMaterial:
				return false
			var physical: PhysicalSkyMaterial = env.sky.sky_material as PhysicalSkyMaterial
			if absf(physical.turbidity - float(sky_d["turbidity"])) > 0.004:
				return false
			if absf(physical.energy_multiplier - float(sky_d["energy_multiplier"])) > 0.002:
				return false
		elif env.sky != null and env.sky.sky_material is ProceduralSkyMaterial:
			var psm: ProceduralSkyMaterial = env.sky.sky_material as ProceduralSkyMaterial
			if not _colors_close(psm.sky_top_color, sky_d.get("top_color", Color.BLACK) as Color, 0.002):
				return false
			if not _colors_close(psm.sky_horizon_color, sky_d.get("horizon_color", Color.BLACK) as Color, 0.002):
				return false
			if absf(psm.sky_energy_multiplier - float(sky_d.get("energy_multiplier", 1.0))) > 0.002:
				return false

	return true


static func _compute_frame_signature(frame: Dictionary) -> String:
	var sun_d: Dictionary = frame.get("sun", {}) as Dictionary
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary
	var sky_d: Dictionary = frame.get("sky", {}) as Dictionary
	var tm_d: Dictionary = frame.get("tonemap", {}) as Dictionary
	var fog_d: Dictionary = frame.get("fog", {}) as Dictionary
	var glow_d: Dictionary = frame.get("glow", {}) as Dictionary
	var fx_d: Dictionary = frame.get("post_fx", {}) as Dictionary
	var vp_d: Dictionary = frame.get("viewport", {}) as Dictionary
	var cal_d: Dictionary = frame.get("calibration", {}) as Dictionary
	var surf_cal: Dictionary = cal_d.get("surface_calibration", {}) as Dictionary
	var em_d: Dictionary = frame.get("emissive", {}) as Dictionary
	var srot: Vector3 = _extract_vector3(sun_d.get("rotation_degrees", Vector3.ZERO))
	var scol: Color = sun_d.get("color", Color.WHITE) as Color
	var acol: Color = amb_d.get("color", Color.WHITE) as Color
	var stop: Color = sky_d.get("top_color", Color.BLACK) as Color
	var shor: Color = sky_d.get("horizon_color", Color.BLACK) as Color
	return "%s|%s|%s|cal=%s,%s,%s|rot=%.3f,%.3f|se=%.3f,%.3f|sc=%.3f,%.3f,%.3f|ae=%.3f,%.3f|ac=%.3f,%.3f,%.3f|sky=%.3f,%.3f,%.3f/%.3f,%.3f,%.3f/%.3f|tm=%d,%.3f,%.2f,%.3f,%.3f|fog=%d|vf=%d,%.5f,%.1f,%.2f,%.2f|gl=%d,%.3f,%.3f,%.3f|fx=%d,%.3f,%.3f,%.3f,%.3f|%d,%.3f|%d,%s,%.3f|%d,%d|mao=%d|sh=%d,%.1f,%d,%d,%.4f,%.4f,%.4f,%.3f,%.3f|cs=%d,%.1f|vp=%.3f,%d,%d,%d,%d|wet=%.2f,%.2f|em=%.2f,%.2f" % [
		str(frame.get("preset_id", "")),
		str(frame.get("condition_id", "")),
		str(frame.get("quality_tier", "")),
		str(cal_d.get("preset_id", "")),
		str(cal_d.get("ablation_profile_id", "")),
		str(cal_d.get("shadow_experiment_id", "")),
		srot.x,
		srot.y,
		float(sun_d.get("energy", 0.0)),
		float(sun_d.get("angular_distance_deg", 0.0)),
		scol.r,
		scol.g,
		scol.b,
		float(amb_d.get("energy", 0.0)),
		float(amb_d.get("sky_contribution", 0.0)),
		acol.r,
		acol.g,
		acol.b,
		stop.r,
		stop.g,
		stop.b,
		shor.r,
		shor.g,
		shor.b,
		float(sky_d.get("energy_multiplier", 1.0)),
		int(tm_d.get("mode", 0)),
		float(tm_d.get("exposure", 1.0)),
		float(tm_d.get("white", 6.0)),
		float(tm_d.get("contrast", 1.0)),
		float(tm_d.get("saturation", 1.0)),
		1 if bool(fog_d.get("fog_enabled", false)) else 0,
		1 if bool(fog_d.get("volumetric_fog_enabled", false)) else 0,
		float(fog_d.get("volumetric_fog_density", 0.0)),
		float(fog_d.get("volumetric_fog_length_m", 0.0)),
		float(fog_d.get("volumetric_fog_anisotropy", 0.0)),
		float(fog_d.get("volumetric_fog_temporal_reprojection_amount", 0.0)),
		1 if bool(glow_d.get("enabled", false)) else 0,
		float(glow_d.get("bloom", 0.0)),
		float(glow_d.get("intensity", 0.0)),
		float(glow_d.get("hdr_threshold", 1.15)),
		1 if bool(fx_d.get("ssao_enabled", false)) else 0,
		float(fx_d.get("ssao_radius", 0.65)),
		float(fx_d.get("ssao_intensity", 0.0)),
		float(fx_d.get("ssao_light_affect", 0.0)),
		float(fx_d.get("ssao_ao_channel_affect", 0.0)),
		1 if bool(fx_d.get("ssil_enabled", false)) else 0,
		float(fx_d.get("ssil_intensity", 0.0)),
		1 if bool(fx_d.get("sdfgi_enabled", false)) else 0,
		str(fx_d.get("sdfgi_mode", "off")),
		float(fx_d.get("sdfgi_energy", 0.0)),
		1 if bool(fx_d.get("ssr_enabled", false)) else 0,
		int(fx_d.get("ssr_max_steps", 0)),
		1 if bool(fx_d.get("material_ao_enabled", true)) else 0,
		1 if bool(sun_d.get("shadow_enabled", true)) else 0,
		float(sun_d.get("shadow_max_distance_m", 0.0)),
		int(sun_d.get("shadow_mode", 0)),
		int(sun_d.get("shadow_size", 0)),
		float(sun_d.get("shadow_split_1", 0.0)),
		float(sun_d.get("shadow_split_2", 0.0)),
		float(sun_d.get("shadow_split_3", 0.0)),
		float(sun_d.get("shadow_bias", 0.0)),
		float(sun_d.get("shadow_normal_bias", 0.0)),
		1 if bool(sun_d.get("contact_shadows_enabled", false)) else 0,
		float(sun_d.get("contact_shadow_range_m", 0.0)),
		float(vp_d.get("scaling_3d_scale", 1.0)),
		int(vp_d.get("scaling_3d_mode", 0)),
		1 if bool(vp_d.get("use_taa", false)) else 0,
		int(vp_d.get("screen_space_aa", 0)),
		int(vp_d.get("msaa_3d", 0)),
		float(surf_cal.get("wetness_bias", 0.0)),
		float(surf_cal.get("puddle_mask_strength", 0.0)),
		float(em_d.get("overcast_window_emissive_boost", 0.0)),
		float(em_d.get("lantern_emissive_boost", 0.0)),
	]


static func _compute_cascade_distances_m(
	max_dist_m: float,
	cascades: int,
	split_1: float,
	split_2: float,
	split_3: float
) -> Array[float]:
	var d: float = maxf(max_dist_m, 0.0)
	if cascades <= 1:
		return [snappedf(d, 0.01)]
	if cascades == 2:
		return [snappedf(d * clampf(split_1, 0.01, 0.99), 0.01), snappedf(d, 0.01)]
	return [
		snappedf(d * clampf(split_1, 0.01, 0.95), 0.01),
		snappedf(d * clampf(split_2, 0.02, 0.97), 0.01),
		snappedf(d * clampf(split_3, 0.03, 0.99), 0.01),
		snappedf(d, 0.01),
	]


static func _count_cascades_within_m(cascade_dists: Array[float], limit_m: float) -> int:
	var n: int = 0
	for cd: float in cascade_dists:
		if cd <= limit_m:
			n += 1
	return n


static func _splits_to_shadow_mode(splits: int) -> int:
	if splits <= 1:
		return DirectionalLight3D.SHADOW_ORTHOGONAL
	if splits <= 2:
		return DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	return DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS


static func _shadow_mode_to_splits(mode: int) -> int:
	match mode:
		DirectionalLight3D.SHADOW_ORTHOGONAL:
			return 1
		DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS:
			return 2
		DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS:
			return 4
		_:
			return 4


static func _shadow_mode_to_name(mode: int) -> String:
	match mode:
		DirectionalLight3D.SHADOW_ORTHOGONAL:
			return "SHADOW_ORTHOGONAL"
		DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS:
			return "SHADOW_PARALLEL_2_SPLITS"
		DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS:
			return "SHADOW_PARALLEL_4_SPLITS"
		_:
			return "UNKNOWN"


static func _extract_color(raw: Variant, fallback: Color) -> Color:
	if raw is Color:
		return raw as Color
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			var a: float = float(arr[3]) if arr.size() >= 4 else 1.0
			return Color(float(arr[0]), float(arr[1]), float(arr[2]), a)
	if raw is String:
		var s: String = (raw as String).strip_edges()
		if not s.is_empty():
			return Color.from_string(s, fallback)
	return fallback


static func _colors_close(a: Color, b: Color, eps: float = 0.002) -> bool:
	return (
		absf(a.r - b.r) <= eps
		and absf(a.g - b.g) <= eps
		and absf(a.b - b.b) <= eps
	)


static func _vec3_to_array(v: Vector3) -> Array[float]:
	return [snappedf(v.x, 0.0001), snappedf(v.y, 0.0001), snappedf(v.z, 0.0001)]


static func _color_to_rgb_array(c: Color) -> Array[float]:
	return [snappedf(c.r, 0.0001), snappedf(c.g, 0.0001), snappedf(c.b, 0.0001)]


static func _resolve_weak_node(wref: WeakRef) -> Node:
	if wref == null:
		return null
	var obj: Variant = wref.get_ref()
	if obj is Node and is_instance_valid(obj):
		return obj as Node
	return null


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


## WP-0 Frozen Contract + WP-A7 Single-Writer Environment Profile Stack.
## Allowed numeric modifier keys: fog_density_mul, fog_height_offset_m, ambient_mul, exposure_bias.
## Optional interior exposure hints: is_indoors, enclosure_01.
const _ALLOWED_PROFILE_MOD_KEYS: Array[String] = [
	"fog_density_mul",
	"fog_height_offset_m",
	"ambient_mul",
	"exposure_bias",
]
var _profile_requests: Dictionary = {}


static func _snapshot_profile_base(frame: Dictionary) -> Dictionary:
	var amb_d: Dictionary = frame.get("ambient", {}) as Dictionary
	var tm_d: Dictionary = frame.get("tonemap", {}) as Dictionary
	var fog_d: Dictionary = frame.get("fog", {}) as Dictionary
	var glow_d: Dictionary = frame.get("glow", {}) as Dictionary
	var fx_d: Dictionary = frame.get("post_fx", {}) as Dictionary
	var int_d: Dictionary = frame.get("interior_exposure", {}) as Dictionary
	var fg_d: Dictionary = frame.get("figure_ground", {}) as Dictionary
	return {
		"fog_density": float(fog_d.get("fog_density", 0.0)),
		"fog_height": float(fog_d.get("fog_height", 0.0)),
		"volumetric_fog_density": float(fog_d.get("volumetric_fog_density", 0.0)),
		"volumetric_fog_length_m": float(fog_d.get("volumetric_fog_length_m", 192.0)),
		"volumetric_fog_detail_spread": float(fog_d.get("volumetric_fog_detail_spread", 2.0)),
		"volumetric_fog_anisotropy": float(fog_d.get("volumetric_fog_anisotropy", 0.58)),
		"volumetric_fog_gi_inject": float(fog_d.get("volumetric_fog_gi_inject", 0.40)),
		"volumetric_fog_ambient_inject": float(fog_d.get("volumetric_fog_ambient_inject", 0.15)),
		"ambient_energy": float(amb_d.get("energy", 0.42)),
		"ambient_sky_contribution": float(amb_d.get("sky_contribution", 0.72)),
		"exposure": float(tm_d.get("exposure", 1.0)),
		"glow_bloom": float(glow_d.get("bloom", 0.03)),
		"glow_intensity": float(glow_d.get("intensity", 0.42)),
		"glow_hdr_threshold": float(glow_d.get("hdr_threshold", 1.25)),
		"ssao_radius": float(fx_d.get("ssao_radius", 0.60)),
		"ssao_intensity": float(fx_d.get("ssao_intensity", 1.75)),
		"ssao_power": float(fx_d.get("ssao_power", 1.65)),
		"ssao_detail": float(fx_d.get("ssao_detail", 0.75)),
		"ssao_light_affect": float(fx_d.get("ssao_light_affect", 0.14)),
		"ssao_ao_channel_affect": float(fx_d.get("ssao_ao_channel_affect", 0.38)),
		"ssil_intensity": float(fx_d.get("ssil_intensity", 1.05)),
		"is_indoors": bool(int_d.get("is_indoors", false)),
		"enclosure_01": float(int_d.get("enclosure_01", 0.0)),
		"actor_rim_strength": float(fg_d.get("actor_rim_strength", 0.24)),
		"hero_micro_fill_energy": float(fg_d.get("hero_micro_fill_energy", 0.0)),
	}


static func compose_profile_modifiers(target_key: int = 0) -> Dictionary:
	var combined: Dictionary = {}
	if _static_profile_requests.has(0) and _static_profile_requests[0] is Dictionary:
		var g_map: Dictionary = _static_profile_requests[0] as Dictionary
		for ok: Variant in g_map.keys():
			combined[str(ok)] = g_map[ok]
	if target_key != 0 and _static_profile_requests.has(target_key) and _static_profile_requests[target_key] is Dictionary:
		var t_map: Dictionary = _static_profile_requests[target_key] as Dictionary
		for ok2: Variant in t_map.keys():
			combined[str(ok2)] = t_map[ok2]

	var owners: Array[String] = []
	for k: Variant in combined.keys():
		owners.append(str(k))
	owners.sort()

	var fog_density_mul: float = 1.0
	var fog_height_offset_m: float = 0.0
	var ambient_mul: float = 1.0
	var exposure_bias: float = 0.0
	var is_indoors: bool = false
	var enclosure_01: float = 0.0

	for owner_k: String in owners:
		var m: Dictionary = combined[owner_k] as Dictionary
		if m.has("fog_density_mul"):
			fog_density_mul *= clampf(float(m["fog_density_mul"]), 0.0, 8.0)
		if m.has("fog_height_offset_m"):
			fog_height_offset_m += clampf(float(m["fog_height_offset_m"]), -400.0, 400.0)
		if m.has("ambient_mul"):
			ambient_mul *= clampf(float(m["ambient_mul"]), 0.05, 4.0)
		if m.has("exposure_bias"):
			exposure_bias += clampf(float(m["exposure_bias"]), -1.0, 1.0)
		if m.has("is_indoors") and bool(m["is_indoors"]):
			is_indoors = true
			enclosure_01 = maxf(enclosure_01, 1.0)
		if m.has("enclosure_01"):
			enclosure_01 = maxf(enclosure_01, clampf(float(m["enclosure_01"]), 0.0, 1.0))
			if enclosure_01 > 0.05:
				is_indoors = true

	fog_density_mul = clampf(fog_density_mul, 0.0, 16.0)
	fog_height_offset_m = clampf(fog_height_offset_m, -600.0, 600.0)
	ambient_mul = clampf(ambient_mul, 0.05, 8.0)
	exposure_bias = clampf(exposure_bias, -1.5, 1.5)

	var sig: String = "n=%d|fd=%.5f|fh=%.2f|am=%.5f|eb=%.4f|in=%d,%.2f" % [
		owners.size(),
		fog_density_mul,
		fog_height_offset_m,
		ambient_mul,
		exposure_bias,
		1 if is_indoors else 0,
		enclosure_01,
	]
	return {
		"active": not owners.is_empty(),
		"owners": owners,
		"fog_density_mul": fog_density_mul,
		"fog_height_offset_m": fog_height_offset_m,
		"ambient_mul": ambient_mul,
		"exposure_bias": exposure_bias,
		"is_indoors": is_indoors,
		"enclosure_01": enclosure_01,
		"signature": sig,
	}


static func _apply_profile_modifiers_to_frame(frame: Dictionary, target_key: int = 0) -> Dictionary:
	if frame.is_empty():
		return frame
	var out: Dictionary = frame.duplicate(true)
	if not (out.has("_profile_base") and out["_profile_base"] is Dictionary):
		out["_profile_base"] = _snapshot_profile_base(out)
	var base: Dictionary = out["_profile_base"] as Dictionary
	var mods: Dictionary = compose_profile_modifiers(target_key)

	var amb_d: Dictionary = out.get("ambient", {}) as Dictionary
	var tm_d: Dictionary = out.get("tonemap", {}) as Dictionary
	var fog_d: Dictionary = out.get("fog", {}) as Dictionary
	var glow_d: Dictionary = out.get("glow", {}) as Dictionary
	var fx_d: Dictionary = out.get("post_fx", {}) as Dictionary
	var int_d: Dictionary = out.get("interior_exposure", {}) as Dictionary
	var fg_d: Dictionary = out.get("figure_ground", {}) as Dictionary
	var peeper: Dictionary = _get_peeper_config()

	var fdm: float = float(mods["fog_density_mul"])
	var fho: float = float(mods["fog_height_offset_m"])
	var amul: float = float(mods["ambient_mul"])
	var ebias: float = float(mods["exposure_bias"])
	var req_indoors: bool = bool(mods["is_indoors"])
	var req_enc: float = float(mods["enclosure_01"])

	fog_d["fog_density"] = maxf(0.0, float(base["fog_density"]) * fdm)
	fog_d["fog_height"] = float(base["fog_height"]) + fho
	var base_vfd: float = float(base["volumetric_fog_density"])
	fog_d["volumetric_fog_density"] = clampf(base_vfd * fdm, 0.0, VOLUMETRIC_FOG_DENSITY_MAX * 2.0) if base_vfd > 0.0 else 0.0
	fog_d["volumetric_fog_length_m"] = float(base["volumetric_fog_length_m"])
	fog_d["volumetric_fog_detail_spread"] = float(base["volumetric_fog_detail_spread"])
	fog_d["volumetric_fog_anisotropy"] = float(base["volumetric_fog_anisotropy"])
	fog_d["volumetric_fog_gi_inject"] = float(base["volumetric_fog_gi_inject"])
	fog_d["volumetric_fog_ambient_inject"] = float(base["volumetric_fog_ambient_inject"])

	amb_d["energy"] = maxf(float(base["ambient_energy"]) * amul, 0.02)
	amb_d["sky_contribution"] = float(base["ambient_sky_contribution"])
	tm_d["exposure"] = clampf(float(base["exposure"]) + ebias, 0.50, 1.80)

	glow_d["bloom"] = float(base["glow_bloom"])
	glow_d["intensity"] = float(base["glow_intensity"])
	glow_d["hdr_threshold"] = float(base["glow_hdr_threshold"])

	fx_d["ssao_radius"] = float(base["ssao_radius"])
	fx_d["ssao_intensity"] = float(base["ssao_intensity"])
	fx_d["ssao_power"] = float(base["ssao_power"])
	fx_d["ssao_detail"] = float(base["ssao_detail"])
	fx_d["ssao_light_affect"] = float(base["ssao_light_affect"])
	fx_d["ssao_ao_channel_affect"] = float(base["ssao_ao_channel_affect"])
	fx_d["ssil_intensity"] = float(base["ssil_intensity"])

	int_d["is_indoors"] = bool(base["is_indoors"])
	int_d["enclosure_01"] = float(base["enclosure_01"])
	if not fg_d.is_empty():
		fg_d["actor_rim_strength"] = float(base["actor_rim_strength"])
		fg_d["hero_micro_fill_energy"] = float(base["hero_micro_fill_energy"])

	if req_indoors and not bool(base["is_indoors"]):
		var enc: float = clampf(req_enc if req_enc > 0.05 else 1.0, 0.0, 1.0)
		int_d["is_indoors"] = true
		int_d["enclosure_01"] = enc
		amb_d["sky_contribution"] = lerpf(float(base["ambient_sky_contribution"]), float(peeper.get("indoor_sky_contribution", 0.28)), enc)
		if bool(fog_d.get("volumetric_fog_enabled", false)):
			fog_d["volumetric_fog_length_m"] = lerpf(float(base["volumetric_fog_length_m"]), float(peeper.get("indoor_fog_length_m", 28.0)), enc)
		fog_d["volumetric_fog_detail_spread"] = lerpf(float(base["volumetric_fog_detail_spread"]), float(peeper.get("indoor_fog_detail_spread", 1.35)), enc)
		fog_d["volumetric_fog_anisotropy"] = lerpf(float(base["volumetric_fog_anisotropy"]), float(peeper.get("indoor_fog_anisotropy", 0.62)), enc)
		fog_d["volumetric_fog_gi_inject"] = lerpf(float(base["volumetric_fog_gi_inject"]), float(peeper.get("indoor_fog_gi_inject", 0.55)), enc)
		fog_d["volumetric_fog_ambient_inject"] = lerpf(float(base["volumetric_fog_ambient_inject"]), float(peeper.get("indoor_fog_ambient_inject", 0.05)), enc)
		glow_d["bloom"] = lerpf(float(base["glow_bloom"]), float(peeper.get("glow_bloom_night_indoor", 0.06)), enc)
		glow_d["intensity"] = lerpf(float(base["glow_intensity"]), float(peeper.get("glow_intensity_night_indoor", 0.58)), enc)
		glow_d["hdr_threshold"] = lerpf(float(base["glow_hdr_threshold"]), float(peeper.get("glow_hdr_threshold_night_indoor", 1.10)), enc)
		fx_d["ssao_radius"] = lerpf(float(base["ssao_radius"]), float(peeper.get("indoor_ssao_radius", 0.48)), enc)
		if bool(fx_d.get("ssao_enabled", false)):
			fx_d["ssao_intensity"] = snappedf(lerpf(float(base["ssao_intensity"]), float(peeper.get("indoor_ssao_intensity", 2.05)), enc), 0.001)
		fx_d["ssao_power"] = lerpf(float(base["ssao_power"]), float(peeper.get("indoor_ssao_power", 1.75)), enc)
		fx_d["ssao_detail"] = lerpf(float(base["ssao_detail"]), float(peeper.get("indoor_ssao_detail", 0.85)), enc)
		fx_d["ssao_light_affect"] = lerpf(float(base["ssao_light_affect"]), float(peeper.get("ssao_light_affect_indoor", 0.22)), enc)
		fx_d["ssao_ao_channel_affect"] = lerpf(float(base["ssao_ao_channel_affect"]), float(peeper.get("indoor_ao_channel_affect", 0.38)), enc)
		if bool(fx_d.get("ssil_enabled", false)):
			fx_d["ssil_intensity"] = lerpf(float(base["ssil_intensity"]), float(peeper.get("indoor_ssil_intensity", 1.25)), enc)
		if not fg_d.is_empty():
			fg_d["actor_rim_strength"] = snappedf(lerpf(float(base["actor_rim_strength"]), float(peeper.get("actor_rim_strength_indoor_night", 0.38)), enc), 0.001)
			fg_d["hero_micro_fill_energy"] = snappedf(lerpf(float(base["hero_micro_fill_energy"]), float(peeper.get("hero_micro_fill_energy_night_indoor", 0.42)), enc), 0.001)

	out["profile_modifiers"] = mods
	out["profile_stack_signature"] = str(mods["signature"])
	out["frame_signature"] = _compute_frame_signature(out) + "|prof=" + str(mods["signature"])
	return out


## PEEPER P1.3: Applies figure-ground silhouette rim & hero micro-fill from a resolved LightingFrame to an actor rig.
static func apply_figure_ground_to_actor(actor_root: Node3D, frame: Dictionary) -> Dictionary:
	if actor_root == null or not is_instance_valid(actor_root):
		return {"ok": false, "meshes_updated": 0, "micro_fill_updated": false}
	var peeper: Dictionary = _get_peeper_config()
	var fg: Dictionary = frame.get("figure_ground", {}) as Dictionary
	var rim_s: float = float(fg.get("actor_rim_strength", peeper.get("actor_rim_strength_outdoor", 0.24)))
	var rim_t: float = float(fg.get("actor_rim_tint", peeper.get("actor_rim_tint", 0.65)))
	var rim_c: Color = fg.get("actor_rim_color", Color(0.86, 0.92, 1.0, 1.0)) as Color
	var fill_e: float = float(fg.get("hero_micro_fill_energy", 0.0))
	var fill_r: float = float(fg.get("hero_micro_fill_range_m", peeper.get("hero_micro_fill_range_m", 2.6)))
	var meshes_updated: int = 0
	var fill_updated: bool = false
	var stack: Array[Node] = [actor_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			mi.set_instance_shader_parameter("actor_rim_strength", rim_s)
			mi.set_instance_shader_parameter("actor_rim_tint", rim_t)
			mi.set_instance_shader_parameter("actor_rim_color", rim_c)
			meshes_updated += 1
		elif cur is OmniLight3D and cur.name == "HeroMicroFillLight":
			var ol: OmniLight3D = cur as OmniLight3D
			ol.light_energy = fill_e
			ol.omni_range = fill_r
			ol.shadow_enabled = false
			ol.light_volumetric_fog_energy = 0.0
			ol.visible = fill_e > 0.005
			fill_updated = true
		for ch: Node in cur.get_children():
			stack.append(ch)
	return {
		"ok": true,
		"meshes_updated": meshes_updated,
		"micro_fill_updated": fill_updated,
		"actor_rim_strength": rim_s,
		"hero_micro_fill_energy": fill_e,
	}


func _reapply_bound_or_last_target_for_profile_change() -> void:
	var sun: DirectionalLight3D = _resolve_weak_node(_bound_sun_ref) as DirectionalLight3D
	var wenv: WorldEnvironment = _resolve_weak_node(_bound_env_ref) as WorldEnvironment
	var root_n: Node = _resolve_weak_node(_bound_root_ref)
	var vp: Viewport = _resolve_weak_node(_bound_viewport_ref) as Viewport
	if sun == null and wenv == null:
		sun = _resolve_weak_node(_last_sun_light_ref) as DirectionalLight3D
		wenv = _resolve_weak_node(_last_world_env_ref) as WorldEnvironment
		if root_n == null:
			root_n = _resolve_weak_node(_last_env_root_ref)
	if sun == null and wenv == null:
		return
	var tkey: int = _resolve_target_key(wenv, sun)
	if not _target_states.has(tkey):
		return
	var state: Dictionary = _target_states[tkey] as Dictionary
	var last_f: Dictionary = state.get("last_applied_frame", {}) as Dictionary
	if last_f.is_empty():
		return
	var prev_cal: bool = bool(state.get("_allow_calibration_transition_this_apply", false))
	state["_allow_calibration_transition_this_apply"] = true
	apply_lighting_frame(last_f, sun, wenv, root_n, vp)
	state["_allow_calibration_transition_this_apply"] = prev_cal


func request_profile(owner: StringName, mods: Dictionary) -> void:
	var key: String = String(owner).strip_edges()
	if key.is_empty():
		return
	var filtered: Dictionary = {}
	for k: String in _ALLOWED_PROFILE_MOD_KEYS:
		if mods.has(k):
			filtered[k] = float(mods[k])
	if mods.has("is_indoors"):
		filtered["is_indoors"] = bool(mods["is_indoors"])
	if mods.has("enclosure_01"):
		filtered["enclosure_01"] = clampf(float(mods["enclosure_01"]), 0.0, 1.0)
	_profile_requests[key] = filtered
	var scope_key: int = _bound_target_key
	if not _static_profile_requests.has(scope_key):
		_static_profile_requests[scope_key] = {}
	(_static_profile_requests[scope_key] as Dictionary)[key] = filtered.duplicate(true)
	_reapply_bound_or_last_target_for_profile_change()


func withdraw_profile(owner: StringName) -> void:
	var key: String = String(owner).strip_edges()
	if key.is_empty():
		return
	_profile_requests.erase(key)
	var scope_key: int = _bound_target_key
	if _static_profile_requests.has(scope_key) and _static_profile_requests[scope_key] is Dictionary:
		var smap: Dictionary = _static_profile_requests[scope_key] as Dictionary
		smap.erase(key)
		if smap.is_empty():
			_static_profile_requests.erase(scope_key)
	_reapply_bound_or_last_target_for_profile_change()


func get_active_profile_requests() -> Dictionary:
	return _profile_requests.duplicate(true)


func get_composed_profile_modifiers() -> Dictionary:
	return compose_profile_modifiers(_bound_target_key)


static func set_env_legacy_fog_enabled(world_env: WorldEnvironment, enabled: bool) -> void:
	if world_env != null and is_instance_valid(world_env) and world_env.environment != null:
		world_env.environment.fog_enabled = enabled


static func set_env_volumetric_fog_enabled(world_env: WorldEnvironment, enabled: bool) -> void:
	if world_env != null and is_instance_valid(world_env) and world_env.environment != null:
		world_env.environment.volumetric_fog_enabled = enabled
