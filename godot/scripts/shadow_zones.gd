class_name ShadowZones
extends Node

## Ticket 409B / WP-PERF-2: DirectionalLight3D 4-split cascade shadow zone planner and
## far-ring baked ambient/horizon occlusion aligned with SeedQualityProfile budgets
## (High 200m, Ultra 320m) for the tiered megacity.
## Enforces strict split monotonicity (split1 < split2 < split3 < split4) and
## deterministic bias clamping to avoid peter-panning and shadow acne.

const ZONE_CLOSE: String = "close"
const ZONE_STREET: String = "street"
const ZONE_DISTRICT: String = "district"
const ZONE_FAR_RING: String = "far_ring"
const ZONE_HORIZON_BAKED: String = "horizon_baked"

const MIN_SHADOW_BIAS: float = 0.015
const MAX_SHADOW_BIAS: float = 0.080
const MIN_NORMAL_BIAS: float = 0.60
const MAX_NORMAL_BIAS: float = 2.20

const TIER_PRESETS: Dictionary = {
	"low": {
		"splits_m": [10.0, 28.0, 65.0, 110.0],
		"shadow_blur": 1.0,
		"fade_start": 0.80,
		"baked_ao_strength": 0.72,
		"horizon_occlusion_strength": 0.68,
		"cascade_resolution_px": 1024,
	},
	"med": {
		"splits_m": [12.0, 38.0, 88.0, 150.0],
		"shadow_blur": 1.08,
		"fade_start": 0.84,
		"baked_ao_strength": 0.65,
		"horizon_occlusion_strength": 0.62,
		"cascade_resolution_px": 2048,
	},
	"high": {
		"splits_m": [15.0, 50.0, 115.0, 200.0],
		"shadow_blur": 0.72,
		"fade_start": 0.86,
		"baked_ao_strength": 0.58,
		"horizon_occlusion_strength": 0.56,
		"cascade_resolution_px": 4096,
	},
	"ultra": {
		"splits_m": [22.0, 80.0, 180.0, 320.0],
		"shadow_blur": 0.72,
		"fade_start": 0.88,
		"baked_ao_strength": 0.55,
		"horizon_occlusion_strength": 0.52,
		"cascade_resolution_px": 4096,
	},
}


static func normalize_tier(tier: String) -> String:
	var key: String = tier.strip_edges().to_lower()
	if key == "medium":
		return "med"
	if TIER_PRESETS.has(key):
		return key
	return "high"


func build_shadow_config(tier: String, sun_elevation_deg: float) -> Dictionary:
	var norm_tier: String = normalize_tier(tier)
	var preset: Dictionary = TIER_PRESETS[norm_tier]
	var raw_splits: Array = preset["splits_m"]

	var s1: float = float(raw_splits[0])
	var s2: float = max(float(raw_splits[1]), s1 + 1.0)
	var s3: float = max(float(raw_splits[2]), s2 + 1.0)
	var s4: float = max(float(raw_splits[3]), s3 + 1.0)

	# Clamp sun elevation to physical daylight/twilight range [5, 85] degrees.
	var elev: float = clamp(sun_elevation_deg, 5.0, 85.0)
	# Grazing sun angles need slightly stronger normal bias to avoid acne while
	# keeping depth bias tight to avoid peter-panning at character feet.
	var grazing_01: float = clamp((35.0 - elev) / 30.0, 0.0, 1.0)
	var shadow_bias: float = clamp(lerp(0.022, 0.052, grazing_01), MIN_SHADOW_BIAS, MAX_SHADOW_BIAS)
	var normal_bias: float = clamp(lerp(0.95, 1.75, grazing_01), MIN_NORMAL_BIAS, MAX_NORMAL_BIAS)

	var frac1: float = clamp(s1 / s4, 0.01, 0.90)
	var frac2: float = clamp(s2 / s4, frac1 + 0.01, 0.94)
	var frac3: float = clamp(s3 / s4, frac2 + 0.01, 0.98)

	var far_ring_occlusion: Dictionary = {
		"enabled": true,
		"start_m": s4,
		"end_m": 2500.0,
		"baked_ao_strength": float(preset["baked_ao_strength"]),
		"horizon_occlusion_strength": float(preset["horizon_occlusion_strength"]),
		"contact_fade_m": max(32.0, s4 * 0.12),
	}

	var zone_ranges: Dictionary = {
		ZONE_CLOSE: [0.0, s1],
		ZONE_STREET: [s1, s2],
		ZONE_DISTRICT: [s2, s3],
		ZONE_FAR_RING: [s3, s4],
		ZONE_HORIZON_BAKED: [s4, 2500.0],
	}

	return {
		"tier": norm_tier,
		"sun_elevation_deg": elev,
		"cascade_count": 4,
		"split1_m": s1,
		"split2_m": s2,
		"split3_m": s3,
		"split4_m": s4,
		"max_distance_m": s4,
		"shadow_split_1": frac1,
		"shadow_split_2": frac2,
		"shadow_split_3": frac3,
		"blend_splits": true,
		"fade_start": float(preset["fade_start"]),
		"shadow_bias": shadow_bias,
		"shadow_normal_bias": normal_bias,
		"shadow_blur": float(preset["shadow_blur"]),
		"cascade_resolution_px": int(preset["cascade_resolution_px"]),
		"far_ring_occlusion": far_ring_occlusion,
		"zone_ranges": zone_ranges,
	}


func validate_split_monotonicity(config: Dictionary) -> Dictionary:
	var s1: float = float(config.get("split1_m", 0.0))
	var s2: float = float(config.get("split2_m", 0.0))
	var s3: float = float(config.get("split3_m", 0.0))
	var s4: float = float(config.get("split4_m", 0.0))
	var f1: float = float(config.get("shadow_split_1", 0.0))
	var f2: float = float(config.get("shadow_split_2", 0.0))
	var f3: float = float(config.get("shadow_split_3", 0.0))
	var bias: float = float(config.get("shadow_bias", 0.0))
	var nbias: float = float(config.get("shadow_normal_bias", 0.0))

	var mono_m: bool = s1 > 0.0 and s1 < s2 and s2 < s3 and s3 < s4
	var mono_frac: bool = f1 > 0.0 and f1 < f2 and f2 < f3 and f3 < 1.0
	var bias_ok: bool = bias >= MIN_SHADOW_BIAS and bias <= MAX_SHADOW_BIAS
	var nbias_ok: bool = nbias >= MIN_NORMAL_BIAS and nbias <= MAX_NORMAL_BIAS

	return {
		"ok": mono_m and mono_frac and bias_ok and nbias_ok,
		"monotonic_meters": mono_m,
		"monotonic_fractions": mono_frac,
		"bias_clamped": bias_ok,
		"normal_bias_clamped": nbias_ok,
	}


func apply_to_light(light: DirectionalLight3D, config: Dictionary) -> Dictionary:
	if light == null:
		return {"applied": false, "reason": "null_light"}

	light.shadow_enabled = true
	light.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS
	light.directional_shadow_max_distance = float(config.get("max_distance_m", 200.0))
	light.directional_shadow_split_1 = float(config.get("shadow_split_1", 0.075))
	light.directional_shadow_split_2 = float(config.get("shadow_split_2", 0.25))
	light.directional_shadow_split_3 = float(config.get("shadow_split_3", 0.575))
	light.directional_shadow_blend_splits = bool(config.get("blend_splits", true))
	light.directional_shadow_fade_start = float(config.get("fade_start", 0.86))
	light.shadow_bias = float(config.get("shadow_bias", 0.03))
	light.shadow_normal_bias = float(config.get("shadow_normal_bias", 1.1))
	light.shadow_blur = float(config.get("shadow_blur", 1.0))

	return {
		"applied": true,
		"mode": light.directional_shadow_mode,
		"max_distance_m": light.directional_shadow_max_distance,
		"splits": [
			light.directional_shadow_split_1,
			light.directional_shadow_split_2,
			light.directional_shadow_split_3,
		],
		"shadow_bias": light.shadow_bias,
		"shadow_normal_bias": light.shadow_normal_bias,
	}
