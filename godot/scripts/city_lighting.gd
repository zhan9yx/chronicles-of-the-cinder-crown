class_name CityLighting
extends Node

## Ticket 409B: Megacity lighting, platform GI backend selection, height-stratified
## aerial perspective (distance_haze.gdshader), and water reflection profile controller.
## Anchored to docs/city_bibles/pilot/site_plan_metrics.json (Zones A..F, Tiers 0..5,
## 7 view cones V1..V7, landmarks L01..L20 up to 184m crown elevation).

const MAX_HAZE_OPACITY_HARD_LIMIT: float = 0.715
const DISTANCE_HAZE_SHADER_PATH: String = "res://shaders/distance_haze.gdshader"
const REFLECTION_ZONES_SCRIPT := preload("res://scripts/seed_reflection_zones.gd")
const FIXTURE_TWILIGHT_START_DEG := 7.0
const FIXTURE_TWILIGHT_END_DEG := -8.0

const ZONE_PROFILES: Dictionary = {
	"A": {
		"zone": "A",
		"name": "Sea Gate, Harbor Bay and West Ship Locks",
		"datum_y_m": 0.0,
		"base_humidity": 0.58,
		"ambient_tint": Color(0.66, 0.76, 0.86, 1.0),
		"sun_tint_mul": Color(1.00, 0.98, 0.95, 1.0),
		"water_wall_reflection": 0.68,
		"water_sky_reflection": 0.82,
		"landmarks": ["L01", "L02", "L03", "L04"],
		"silhouette_boost": 0.62,
	},
	"B": {
		"zone": "B",
		"name": "Port Market and Customs Quays",
		"datum_y_m": 12.0,
		"base_humidity": 0.48,
		"ambient_tint": Color(0.76, 0.74, 0.70, 1.0),
		"sun_tint_mul": Color(1.00, 0.96, 0.90, 1.0),
		"water_wall_reflection": 0.72,
		"water_sky_reflection": 0.74,
		"landmarks": ["L05", "L06", "L07"],
		"silhouette_boost": 0.64,
	},
	"C": {
		"zone": "C",
		"name": "West-NW River Gorge, Twin Aqueducts and Hydro-Mill Belt",
		"datum_y_m": 38.0,
		"base_humidity": 0.62,
		"ambient_tint": Color(0.62, 0.72, 0.78, 1.0),
		"sun_tint_mul": Color(0.96, 0.97, 1.00, 1.0),
		"water_wall_reflection": 0.80,
		"water_sky_reflection": 0.58,
		"landmarks": ["L08", "L09", "L10", "L11"],
		"silhouette_boost": 0.68,
	},
	"D": {
		"zone": "D",
		"name": "Terraced Artisan and Guild Town",
		"datum_y_m": 58.0,
		"base_humidity": 0.36,
		"ambient_tint": Color(0.80, 0.76, 0.70, 1.0),
		"sun_tint_mul": Color(1.00, 0.97, 0.92, 1.0),
		"water_wall_reflection": 0.54,
		"water_sky_reflection": 0.64,
		"landmarks": ["L12", "L13", "L14"],
		"silhouette_boost": 0.66,
	},
	"E": {
		"zone": "E",
		"name": "Inner Rampart and Merchant Upper Terrace",
		"datum_y_m": 78.0,
		"base_humidity": 0.28,
		"ambient_tint": Color(0.74, 0.78, 0.84, 1.0),
		"sun_tint_mul": Color(1.00, 0.99, 0.96, 1.0),
		"water_wall_reflection": 0.48,
		"water_sky_reflection": 0.76,
		"landmarks": ["L15", "L16"],
		"silhouette_boost": 0.70,
	},
	"F": {
		"zone": "F",
		"name": "Acropolis Civic Plaza, Domed Hall, Spires and High Reservoir",
		"datum_y_m": 136.0,
		"base_humidity": 0.22,
		"ambient_tint": Color(0.72, 0.80, 0.92, 1.0),
		"sun_tint_mul": Color(1.00, 1.00, 0.98, 1.0),
		"water_wall_reflection": 0.62,
		"water_sky_reflection": 0.88,
		"landmarks": ["L17", "L18", "L19", "L20"],
		"silhouette_boost": 0.76,
	},
}

const WEATHER_PROFILES: Dictionary = {
	"clear": {
		"sun_elevation_deg": 48.0,
		"sun_azimuth_deg": 138.0,
		"sun_energy": 1.35,
		"sun_color": Color(1.00, 0.96, 0.88, 1.0),
		"ambient_energy": 0.42,
		"humidity_add": 0.0,
		"density_base": 0.00042,
		"height_falloff": 0.015,
		"mie_g": 0.74,
		"max_haze_opacity": 0.56,
		"rayleigh_color": Color(0.50, 0.70, 0.92, 1.0),
		"mie_color": Color(0.98, 0.88, 0.72, 1.0),
		"horizon_tint": Color(0.68, 0.80, 0.92, 1.0),
	},
	"overcast": {
		"sun_elevation_deg": 40.0,
		"sun_azimuth_deg": 145.0,
		"sun_energy": 0.72,
		"sun_color": Color(0.84, 0.87, 0.92, 1.0),
		"ambient_energy": 0.62,
		"humidity_add": 0.22,
		"density_base": 0.00062,
		"height_falloff": 0.013,
		"mie_g": 0.64,
		"max_haze_opacity": 0.64,
		"rayleigh_color": Color(0.58, 0.64, 0.72, 1.0),
		"mie_color": Color(0.76, 0.78, 0.82, 1.0),
		"horizon_tint": Color(0.66, 0.70, 0.76, 1.0),
	},
	"rain": {
		"sun_elevation_deg": 32.0,
		"sun_azimuth_deg": 152.0,
		"sun_energy": 0.54,
		"sun_color": Color(0.76, 0.82, 0.90, 1.0),
		"ambient_energy": 0.58,
		"humidity_add": 0.36,
		"density_base": 0.00078,
		"height_falloff": 0.011,
		"mie_g": 0.68,
		"max_haze_opacity": 0.68,
		"rayleigh_color": Color(0.46, 0.54, 0.64, 1.0),
		"mie_color": Color(0.68, 0.74, 0.80, 1.0),
		"horizon_tint": Color(0.56, 0.63, 0.70, 1.0),
	},
	"mist": {
		"sun_elevation_deg": 24.0,
		"sun_azimuth_deg": 112.0,
		"sun_energy": 0.82,
		"sun_color": Color(0.95, 0.91, 0.84, 1.0),
		"ambient_energy": 0.56,
		"humidity_add": 0.40,
		"density_base": 0.00086,
		"height_falloff": 0.018,
		"mie_g": 0.80,
		"max_haze_opacity": 0.70,
		"rayleigh_color": Color(0.62, 0.72, 0.82, 1.0),
		"mie_color": Color(0.92, 0.86, 0.76, 1.0),
		"horizon_tint": Color(0.72, 0.78, 0.84, 1.0),
	},
	"storm": {
		"sun_elevation_deg": 22.0,
		"sun_azimuth_deg": 168.0,
		"sun_energy": 0.38,
		"sun_color": Color(0.64, 0.72, 0.84, 1.0),
		"ambient_energy": 0.44,
		"humidity_add": 0.44,
		"density_base": 0.00092,
		"height_falloff": 0.010,
		"mie_g": 0.62,
		"max_haze_opacity": 0.71,
		"rayleigh_color": Color(0.32, 0.39, 0.48, 1.0),
		"mie_color": Color(0.54, 0.60, 0.68, 1.0),
		"horizon_tint": Color(0.40, 0.46, 0.54, 1.0),
	},
	"dusk": {
		"sun_elevation_deg": 11.0,
		"sun_azimuth_deg": 248.0,
		"sun_energy": 0.92,
		"sun_color": Color(1.00, 0.64, 0.38, 1.0),
		"ambient_energy": 0.34,
		"humidity_add": 0.14,
		"density_base": 0.00058,
		"height_falloff": 0.014,
		"mie_g": 0.84,
		"max_haze_opacity": 0.63,
		"rayleigh_color": Color(0.38, 0.46, 0.68, 1.0),
		"mie_color": Color(1.00, 0.58, 0.30, 1.0),
		"horizon_tint": Color(0.76, 0.52, 0.44, 1.0),
	},
	"night": {
		"sun_elevation_deg": 26.0,
		"sun_azimuth_deg": 215.0,
		"sun_energy": 0.26,
		"sun_color": Color(0.48, 0.63, 0.92, 1.0),
		"ambient_energy": 0.14,
		"humidity_add": 0.16,
		"density_base": 0.00052,
		"height_falloff": 0.015,
		"mie_g": 0.52,
		"max_haze_opacity": 0.58,
		"rayleigh_color": Color(0.11, 0.17, 0.31, 1.0),
		"mie_color": Color(0.30, 0.38, 0.54, 1.0),
		"horizon_tint": Color(0.14, 0.20, 0.34, 1.0),
	},
}

var _last_profile: Dictionary = {}
var _reflection_zones: SeedReflectionZones = null
var _owns_reflection_zones: bool = false
var _reflection_sim_time_s: float = 0.0
var _haze_quad: Node3D = null


func _exit_tree() -> void:
	_haze_quad = null
	_teardown_reflection_zones(true, false)


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		_haze_quad = null
		_teardown_reflection_zones(false, true)


func register_haze_quad(quad: Node3D) -> void:
	_haze_quad = quad if (quad != null and is_instance_valid(quad)) else null


static func is_single_pass_compositor_active(
	world_env: WorldEnvironment,
	haze_material: ShaderMaterial = null,
	profile: Dictionary = {}
) -> bool:
	if bool(profile.get("single_pass_compositor_active", false)):
		return true
	if world_env != null and is_instance_valid(world_env):
		if world_env.compositor != null:
			for eff: CompositorEffect in world_env.compositor.compositor_effects:
				if eff != null and eff.enabled:
					if eff.has_method("is_single_pass_active"):
						if bool(eff.call("is_single_pass_active")):
							return true
					elif eff is SeedAerialCompositor:
						return true
		return false
	if haze_material != null:
		var sp_v: Variant = haze_material.get_shader_parameter("single_pass_compositor_active")
		if typeof(sp_v) == TYPE_BOOL and bool(sp_v):
			return true
	return false


static func _node_uses_distance_haze(mi: MeshInstance3D, haze_material: ShaderMaterial) -> bool:
	if mi == null or not is_instance_valid(mi):
		return false
	var mats: Array[Material] = []
	if mi.material_override != null:
		mats.append(mi.material_override)
	if mi.mesh != null:
		for s_idx: int in range(mi.mesh.get_surface_count()):
			var sm_o: Material = mi.get_surface_override_material(s_idx)
			if sm_o != null:
				mats.append(sm_o)
			var sm_m: Material = mi.mesh.surface_get_material(s_idx)
			if sm_m != null:
				mats.append(sm_m)
	for m: Material in mats:
		if haze_material != null and m == haze_material:
			return true
		if m is ShaderMaterial:
			var sh: Shader = (m as ShaderMaterial).shader
			if sh != null and sh.resource_path == DISTANCE_HAZE_SHADER_PATH:
				return true
	return false


static func sync_haze_quad_visibility(
	haze_quad: Node3D,
	haze_material: ShaderMaterial,
	compositor_active: bool,
	native_fog_owns_extinction: bool = false
) -> bool:
	var should_hide: bool = compositor_active or native_fog_owns_extinction
	if haze_material != null:
		haze_material.set_shader_parameter("single_pass_compositor_active", compositor_active)
	if haze_quad != null and is_instance_valid(haze_quad):
		haze_quad.visible = not should_hide
		return should_hide
	return false


static func fixture_power(sun_elevation_deg: float) -> float:
	return 1.0 - smoothstep(FIXTURE_TWILIGHT_END_DEG, FIXTURE_TWILIGHT_START_DEG, sun_elevation_deg)


static func fixture_phase(sun_elevation_deg: float) -> String:
	if sun_elevation_deg >= FIXTURE_TWILIGHT_START_DEG:
		return "day"
	if sun_elevation_deg <= FIXTURE_TWILIGHT_END_DEG:
		return "night"
	return "twilight"


static func normalize_zone(zone: String) -> String:
	var s: String = zone.strip_edges().to_upper()
	if s.begins_with("ZONE "):
		s = s.substr(5).strip_edges()
	if ZONE_PROFILES.has(s):
		return s
	return "A"


static func normalize_weather(weather: String) -> String:
	var s: String = weather.strip_edges().to_lower()
	match s:
		"noon_clear", "bright_noon", "day_clear", "dawn_clear":
			return "clear"
		"overcast_rain":
			return "rain"
	if WEATHER_PROFILES.has(s):
		return s
	return "clear"


static func normalize_platform(platform: String) -> String:
	var s: String = platform.strip_edges().to_lower()
	if s in ["vulkan", "d3d12", "metal"]:
		return s
	return "vulkan"


static func quality_tier_to_int(tier: String) -> int:
	var norm: String = ShadowZones.normalize_tier(tier)
	match norm:
		"low":
			return 0
		"med":
			return 1
		"high":
			return 2
		"ultra":
			return 3
		_:
			return 2


func compare_gi_backends(platform: String, tier: String) -> Dictionary:
	var plat: String = normalize_platform(platform)
	var norm_tier: String = ShadowZones.normalize_tier(tier)
	var tier_idx: int = quality_tier_to_int(norm_tier)

	var sdfgi_supported: bool = (plat == "vulkan" or plat == "d3d12") and tier_idx >= 2
	var voxelgi_supported: bool = tier_idx >= 1
	var lightmap_supported: bool = true
	var probe_supported: bool = true

	var sdfgi_score: float = 0.0
	if sdfgi_supported:
		sdfgi_score = 92.0 if (plat == "vulkan" and tier_idx == 3) else (84.0 if plat == "vulkan" else 76.0)
	var voxelgi_score: float = 0.0
	if voxelgi_supported:
		voxelgi_score = 86.0 if (plat == "d3d12" and tier_idx >= 2) else (80.0 if tier_idx >= 2 else 74.0)
	var lightmap_score: float = 82.0 if (plat == "metal" or tier_idx == 0) else 72.0
	var probe_score: float = 78.0

	var candidates: Array = [
		{
			"backend": "SDFGI",
			"supported": sdfgi_supported,
			"gi_leak_risk": "low_with_cascade_clamp",
			"temporal_ghosting_risk": "moderate_on_fast_pan",
			"estimated_gpu_ms": 2.4 if tier_idx == 3 else 1.8,
			"recommended_role": "dynamic_exterior_megacity_bounce",
			"score": sdfgi_score,
		},
		{
			"backend": "VoxelGI",
			"supported": voxelgi_supported,
			"gi_leak_risk": "low_in_bounded_interiors",
			"temporal_ghosting_risk": "very_low",
			"estimated_gpu_ms": 1.6 if tier_idx >= 2 else 1.1,
			"recommended_role": "interior_halls_and_gorge_canyons",
			"score": voxelgi_score,
		},
		{
			"backend": "LightmapGI",
			"supported": lightmap_supported,
			"gi_leak_risk": "minimal",
			"temporal_ghosting_risk": "none",
			"estimated_gpu_ms": 0.35,
			"recommended_role": "static_terraces_and_low_or_metal_primary",
			"score": lightmap_score,
		},
		{
			"backend": "ReflectionProbe+LightProbe",
			"supported": probe_supported,
			"gi_leak_risk": "minimal_box_projected",
			"temporal_ghosting_risk": "none",
			"estimated_gpu_ms": 0.45,
			"recommended_role": "harbor_water_walls_and_sky_specular_fallback",
			"score": probe_score,
		},
	]

	var selected_primary: String = "LightmapGI"
	var selected_fallback: String = "ReflectionProbe+LightProbe"
	if plat == "metal":
		selected_primary = "LightmapGI"
		selected_fallback = "VoxelGI" if voxelgi_supported else "ReflectionProbe+LightProbe"
	elif tier_idx == 0:
		selected_primary = "LightmapGI"
		selected_fallback = "ReflectionProbe+LightProbe"
	elif plat == "vulkan" and tier_idx >= 2:
		selected_primary = "SDFGI"
		selected_fallback = "VoxelGI"
	elif plat == "d3d12" and tier_idx >= 2:
		selected_primary = "VoxelGI"
		selected_fallback = "LightmapGI"
	else:
		selected_primary = "VoxelGI"
		selected_fallback = "LightmapGI"

	return {
		"platform": plat,
		"tier": norm_tier,
		"candidates": candidates,
		"selected_primary": selected_primary,
		"selected_fallback": selected_fallback,
		"probe_policy": {
			"reflection_probe_enabled": tier_idx >= 1,
			"light_probe_enabled": true,
			"water_wall_and_sky_capture": tier_idx >= 1,
			"update_mode": "UPDATE_ONCE",
			"max_active_probes": 0 if tier_idx == 0 else (4 if tier_idx == 1 else (6 if tier_idx == 2 else 8)),
		},
		"gameplay_invariant": true,
	}


func evaluate_haze_at_distance(
	haze_params: Dictionary,
	distance_m: float,
	altitude_m: float,
	is_silhouette_edge: bool = true
) -> Dictionary:
	var start_m: float = float(haze_params.get("start_distance_m", 45.0))
	var max_m: float = float(haze_params.get("max_distance_m", 2500.0))
	var eff_dist: float = clamp(distance_m - start_m, 0.0, max_m)
	var base_elev: float = float(haze_params.get("base_elevation_m", 0.0))
	var falloff: float = max(float(haze_params.get("height_falloff", 0.014)), 0.0001)
	var cam_y: float = float(haze_params.get("camera_altitude_m", base_elev + 2.0))
	var h0: float = max(cam_y - base_elev, 0.0)
	var h1: float = max(altitude_m - base_elev, 0.0)
	var dh: float = h1 - h0
	var opt_depth: float = 0.0
	if abs(dh) < 0.05:
		opt_depth = exp(-h0 * falloff) * eff_dist
	else:
		opt_depth = max((exp(-h0 * falloff) - exp(-h1 * falloff)) / (dh * falloff), 0.0) * eff_dist

	var humidity: float = clamp(float(haze_params.get("humidity_01", 0.35)), 0.0, 1.0)
	var density: float = float(haze_params.get("density_base", 0.00055))
	var humid_scale: float = lerp(0.75, 1.65, humidity)
	var raw_ext: float = 1.0 - exp(-opt_depth * density * humid_scale)

	var landmark_alt: float = float(haze_params.get("landmark_altitude_m", 136.0))
	var elev_relief: float = clamp((altitude_m - landmark_alt * 0.5) / max(landmark_alt * 0.5, 1.0), 0.0, 1.0)
	var edge_sig: float = 1.0 if is_silhouette_edge else 0.0
	var sil_pres: float = clamp(float(haze_params.get("silhouette_preservation", 0.62)), 0.0, 1.0)
	var sil_factor: float = clamp(sil_pres * (0.45 + 0.55 * max(edge_sig, elev_relief)), 0.0, 0.85)

	var hard_cap: float = min(float(haze_params.get("max_haze_opacity", 0.66)), MAX_HAZE_OPACITY_HARD_LIMIT)
	var haze_opacity: float = clamp(raw_ext * (1.0 - sil_factor * 0.35), 0.0, hard_cap)
	var rim_boost: float = float(haze_params.get("silhouette_rim_boost", 0.24)) * edge_sig
	var silhouette_contrast: float = clamp((1.0 - haze_opacity) + rim_boost * 0.35, 0.0, 1.0)

	return {
		"distance_m": distance_m,
		"altitude_m": altitude_m,
		"haze_opacity": haze_opacity,
		"max_haze_cap": hard_cap,
		"silhouette_contrast": silhouette_contrast,
		"washes_out_to_grey": haze_opacity >= 0.72 or silhouette_contrast <= 0.25,
	}


func apply_light_profile(zone: String, weather: String, view: Dictionary) -> Dictionary:
	var z_key: String = normalize_zone(zone)
	var w_key: String = normalize_weather(weather)
	var z_prof: Dictionary = ZONE_PROFILES[z_key]
	var w_prof: Dictionary = WEATHER_PROFILES[w_key]

	var tier: String = ShadowZones.normalize_tier(str(view.get("quality_tier", "High")))
	var platform: String = normalize_platform(str(view.get("platform", "vulkan")))
	var cam_alt: float = float(view.get("camera_altitude_m", float(z_prof["datum_y_m"]) + 2.0))
	var view_cone_id: String = str(view.get("view_cone_id", "V1"))
	var interior_ratio: float = clamp(float(view.get("interior_ratio_01", 0.0)), 0.0, 1.0)

	var sun_elev: float = float(w_prof["sun_elevation_deg"])
	var sun_azim: float = float(w_prof["sun_azimuth_deg"])
	var elev_rad: float = deg_to_rad(sun_elev)
	# Match SeedLightingFrame.compute_sun_direction & DirectionalLight3D (+Z -> sun) convention
	# so cross-system sun agreement stays strictly <= 0.5 deg.
	var sun_dir: Vector3 = SeedLightingFrame.compute_sun_direction(elev_rad, sun_azim)
	var sun_rot_deg: Vector3 = SeedLightingFrame.compute_sun_rotation_degrees(elev_rad, sun_azim)

	var sz: ShadowZones = ShadowZones.new()
	var shadow_cfg: Dictionary = sz.build_shadow_config(tier, sun_elev)
	sz.free()

	var gi_plan: Dictionary = compare_gi_backends(platform, tier)

	var humidity: float = clamp(float(z_prof["base_humidity"]) + float(w_prof["humidity_add"]), 0.05, 0.98)
	var clamped_max_haze: float = min(float(w_prof["max_haze_opacity"]), MAX_HAZE_OPACITY_HARD_LIMIT)
	var sil_pres: float = clamp(float(z_prof["silhouette_boost"]) + (0.04 if view_cone_id in ["V1", "V3", "V6", "V7"] else 0.0), 0.50, 0.90)

	var haze_params: Dictionary = {
		"shader_path": DISTANCE_HAZE_SHADER_PATH,
		"sun_direction": sun_dir,
		"rayleigh_color": w_prof["rayleigh_color"],
		"mie_color": w_prof["mie_color"],
		"horizon_tint": w_prof["horizon_tint"],
		"density_base": float(w_prof["density_base"]) * lerp(1.0, 0.25, interior_ratio),
		"height_falloff": float(w_prof["height_falloff"]),
		"base_elevation_m": float(z_prof["datum_y_m"]),
		"camera_altitude_m": cam_alt,
		"humidity_01": humidity,
		"start_distance_m": 45.0,
		"max_distance_m": 2500.0,
		"mie_g": float(w_prof["mie_g"]),
		"max_haze_opacity": clamped_max_haze,
		"silhouette_preservation": sil_pres,
		"silhouette_rim_boost": 0.24,
		"landmark_altitude_m": 136.0,
		"quality_tier": quality_tier_to_int(tier),
	}

	var sun_color: Color = (w_prof["sun_color"] as Color) * (z_prof["sun_tint_mul"] as Color)
	var water_reflection: Dictionary = {
		"reflects_city_walls": true,
		"reflects_sky": true,
		"wall_reflection_weight": float(z_prof["water_wall_reflection"]),
		"sky_reflection_weight": float(z_prof["water_sky_reflection"]),
		"roughness_wind_boost": 0.18 if w_key == "storm" else (0.10 if w_key == "rain" else 0.02),
	}

	var wet_01: float = 0.84 if w_key in ["rain", "storm"] else (0.22 if w_key == "night" else (0.18 if w_key == "overcast" else 0.0))
	var surface_wetness_policy: Dictionary = {
		"wetness_01": wet_01,
		"roughness_floor": SeedLightingFrame.WET_SURFACE_ROUGHNESS_FLOOR,
		"puddle_roughness_floor": SeedLightingFrame.PUDDLE_WATER_ROUGHNESS_FLOOR,
		"puddle_mask_modulated": true,
		"global_mirror_glaze_prevented": true,
	}

	var refl_tier: String = SeedReflectionZones.normalize_tier(tier)
	var refl_enabled: bool = refl_tier != "Low"
	var refl_tier_policy: Dictionary = SeedReflectionZones.TIER_POLICY[refl_tier] as Dictionary
	var reflection_zone_policy: Dictionary = {
		"enabled": refl_enabled,
		"quality_tier": refl_tier,
		"update_mode": "UPDATE_ONCE",
		"max_active_probes": 0 if not refl_enabled else int(refl_tier_policy["max_active_probes"]),
		"enable_shadows": refl_enabled and bool(refl_tier_policy["enable_shadows"]),
		"zone_archetype": _zone_to_reflection_kind(z_key, interior_ratio),
	}

	var profile: Dictionary = {
		"zone": z_key,
		"zone_name": str(z_prof["name"]),
		"datum_y_m": float(z_prof["datum_y_m"]),
		"landmarks": z_prof["landmarks"],
		"weather": w_key,
		"view_cone_id": view_cone_id,
		"camera_altitude_m": cam_alt,
		"interior_ratio_01": interior_ratio,
		"quality_tier": tier,
		"platform": platform,
		"sun": {
			"direction": sun_dir,
			"rotation_degrees": sun_rot_deg,
			"elevation_deg": sun_elev,
			"azimuth_deg": sun_azim,
			"energy": float(w_prof["sun_energy"]) * lerp(1.0, 0.35, interior_ratio),
			"color": sun_color,
		},
		"ambient": {
			"energy": float(w_prof["ambient_energy"]),
			"color": z_prof["ambient_tint"],
		},
		"shadow_config": shadow_cfg,
		"gi_plan": gi_plan,
		"haze_params": haze_params,
		"water_reflection": water_reflection,
		"surface_wetness_policy": surface_wetness_policy,
		"reflection_zone_policy": reflection_zone_policy,
		"landmark_2500m_check": evaluate_haze_at_distance(haze_params, 2500.0, 184.0, true),
	}

	_last_profile = profile
	return profile


## Bridges zone atmospheric hints into the sole authoritative SeedLightingFrame resolver.
static func build_lighting_frame_bridge(
	zone: String,
	baseline_id: String,
	quality_tier: String = "High",
	view: Dictionary = {}
) -> Dictionary:
	var z_key: String = normalize_zone(zone)
	var z_prof: Dictionary = ZONE_PROFILES[z_key] as Dictionary
	var interior_ratio: float = clampf(float(view.get("interior_ratio_01", 0.0)), 0.0, 1.0)
	var overrides: Dictionary = {
		"biome_atmo": {
			"biome_id": "city_zone_" + z_key.to_lower(),
			"altitude_m": float(z_prof["datum_y_m"]),
			"fog_density_mult": clampf(lerpf(0.85, 1.15, float(z_prof["base_humidity"])), 0.75, 1.25),
			"ambient_tint": z_prof["ambient_tint"],
			"ambient_tint_weight": 0.12,
		},
		"interior_exposure": {
			"is_indoors": interior_ratio > 0.05,
			"enclosure_01": interior_ratio,
		},
	}
	if view.has("sun_azimuth_degrees"):
		overrides["sun_azimuth_degrees"] = float(view["sun_azimuth_degrees"])
	return SeedLightingFrame.resolve_v5_baseline_frame(baseline_id, quality_tier, overrides)


func apply_to_scene(
	sun_light: DirectionalLight3D,
	haze_material: ShaderMaterial,
	profile: Dictionary,
	world_env: WorldEnvironment = null,
	reflection_parent: Node = null,
	sim_time_s: float = -1.0,
	haze_quad: Node3D = null
) -> Dictionary:
	var light_res: Dictionary = {"applied": false}
	if sun_light != null and profile.has("sun") and profile.has("shadow_config"):
		var sun: Dictionary = profile["sun"]
		if sun.has("rotation_degrees"):
			sun_light.rotation_degrees = sun["rotation_degrees"] as Vector3
		sun_light.light_color = sun["color"]
		sun_light.light_energy = float(sun["energy"])
		var sz: ShadowZones = ShadowZones.new()
		light_res = sz.apply_to_light(sun_light, profile["shadow_config"])
		sz.free()
		SeedLightingFrame.sync_effective_atmosphere(world_env, sun_light)

	var native_fog_owns_extinction: bool = (
		world_env != null
		and is_instance_valid(world_env)
		and world_env.environment != null
		and (
			(world_env.environment.fog_enabled and world_env.environment.fog_density > 0.0)
			or (world_env.environment.volumetric_fog_enabled and world_env.environment.volumetric_fog_density > 0.0)
		)
	)
	var compositor_active: bool = is_single_pass_compositor_active(world_env, haze_material, profile)
	var shader_applied: bool = false
	var haze_suppressed_for_native_fog: bool = false
	if haze_material != null and profile.has("haze_params"):
		var hp: Dictionary = profile["haze_params"]
		for key in [
			"sun_direction",
			"rayleigh_color",
			"mie_color",
			"horizon_tint",
			"density_base",
			"height_falloff",
			"base_elevation_m",
			"humidity_01",
			"start_distance_m",
			"max_distance_m",
			"mie_g",
			"max_haze_opacity",
			"silhouette_preservation",
			"silhouette_rim_boost",
			"landmark_altitude_m",
			"quality_tier",
		]:
			if hp.has(key):
				if key == "density_base" and native_fog_owns_extinction:
					haze_material.set_shader_parameter(key, 0.0)
					haze_suppressed_for_native_fog = true
				else:
					haze_material.set_shader_parameter(key, hp[key])
		haze_material.set_shader_parameter("single_pass_compositor_active", compositor_active)
		shader_applied = true
	elif haze_material != null:
		haze_material.set_shader_parameter("single_pass_compositor_active", compositor_active)

	# Wave C26: Hide the distance_haze fullscreen quad (visible = false) whenever
	# SeedAerialCompositor or native Environment fog owns atmospheric extinction so
	# Forward+ NEVER allocates or executes a full-res color/depth copy & mipmap pass
	# just to output ALPHA = 0.0!
	if haze_quad != null and is_instance_valid(haze_quad):
		_haze_quad = haze_quad
	var should_hide_haze_quad: bool = compositor_active or native_fog_owns_extinction
	var haze_quads_hidden: int = 0
	var visited_quads: Dictionary = {}
	if _haze_quad != null and is_instance_valid(_haze_quad):
		visited_quads[_haze_quad.get_instance_id()] = true
		if sync_haze_quad_visibility(_haze_quad, haze_material, compositor_active, native_fog_owns_extinction):
			haze_quads_hidden += 1

	var scan_roots: Array[Node] = []
	if reflection_parent != null and is_instance_valid(reflection_parent):
		scan_roots.append(reflection_parent)
	if world_env != null and is_instance_valid(world_env) and world_env.get_parent() != null:
		var env_parent: Node = world_env.get_parent()
		if not scan_roots.has(env_parent):
			scan_roots.append(env_parent)
	if get_parent() != null and not scan_roots.has(get_parent()):
		scan_roots.append(get_parent())

	for scan_root: Node in scan_roots:
		for child: Node in scan_root.get_children():
			if child is MeshInstance3D:
				var mi: MeshInstance3D = child as MeshInstance3D
				var iid: int = mi.get_instance_id()
				if visited_quads.has(iid):
					continue
				if _node_uses_distance_haze(mi, haze_material):
					visited_quads[iid] = true
					mi.visible = not should_hide_haze_quad
					if should_hide_haze_quad:
						haze_quads_hidden += 1

	var mount_target: Node = reflection_parent if (reflection_parent != null and is_instance_valid(reflection_parent)) else self
	var reflection_res: Dictionary = sync_reflection_zones(profile, sim_time_s, Vector3.INF, mount_target)

	return {
		"light": light_res,
		"haze_shader_applied": shader_applied,
		"haze_suppressed_for_native_fog": haze_suppressed_for_native_fog,
		"single_pass_compositor_active": compositor_active,
		"haze_quad_hidden": haze_quads_hidden > 0 or (should_hide_haze_quad and _haze_quad != null and is_instance_valid(_haze_quad) and not _haze_quad.visible),
		"haze_quads_hidden_count": haze_quads_hidden,
		"double_fog_prevented": (not native_fog_owns_extinction) or haze_suppressed_for_native_fog,
		"reflection_zones": reflection_res,
	}


func get_last_profile() -> Dictionary:
	return _last_profile


func ensure_reflection_zones(
	mount_parent: Node = null,
	anchor_origin: Vector3 = Vector3.ZERO,
	quality_tier: String = ""
) -> SeedReflectionZones:
	var target_parent: Node = mount_parent if (mount_parent != null and is_instance_valid(mount_parent)) else self
	var resolved_tier: String = SeedReflectionZones.normalize_tier(
		quality_tier if not quality_tier.strip_edges().is_empty() else str(_last_profile.get("quality_tier", "High"))
	)
	if _reflection_zones == null or not is_instance_valid(_reflection_zones):
		var existing: Node = target_parent.get_node_or_null("CityReflectionZones")
		if existing is SeedReflectionZones:
			_reflection_zones = existing as SeedReflectionZones
			_owns_reflection_zones = false
		else:
			_reflection_zones = REFLECTION_ZONES_SCRIPT.new() as SeedReflectionZones
			_reflection_zones.name = "CityReflectionZones"
			target_parent.add_child(_reflection_zones)
			_owns_reflection_zones = true
	var allow_probes: bool = resolved_tier != "Low"
	_reflection_zones.set_quality_tier(resolved_tier)
	_reflection_zones.set_probes_enabled(allow_probes)
	if allow_probes and int(_reflection_zones.get_stats()["registered_zones"]) == 0:
		_reflection_zones.register_capital_zones(anchor_origin)
	return _reflection_zones


func sync_reflection_zones(
	profile: Dictionary,
	sim_time_s: float = -1.0,
	viewer_pos: Vector3 = Vector3.INF,
	mount_parent: Node = null,
	anchor_origin: Vector3 = Vector3.ZERO
) -> Dictionary:
	var tier_str: String = str(profile.get("quality_tier", _last_profile.get("quality_tier", "High")))
	var norm_tier: String = SeedReflectionZones.normalize_tier(tier_str)
	var allow_probes: bool = norm_tier != "Low"
	var zones: SeedReflectionZones = ensure_reflection_zones(mount_parent, anchor_origin, norm_tier)
	zones.set_quality_tier(norm_tier)
	zones.set_probes_enabled(allow_probes)
	if allow_probes and int(zones.get_stats()["registered_zones"]) == 0:
		zones.register_capital_zones(anchor_origin)

	if sim_time_s >= 0.0 and is_finite(sim_time_s):
		_reflection_sim_time_s = sim_time_s
	var resolved_viewer: Vector3 = viewer_pos if viewer_pos.is_finite() else _zone_default_anchor(str(profile.get("zone", "A")), anchor_origin)
	var telemetry: Dictionary = _profile_to_reflection_telemetry(profile)
	var notify_res: Dictionary = zones.notify_environment_state(_reflection_sim_time_s, telemetry, resolved_viewer)
	var stats: Dictionary = zones.get_stats()
	return {
		"mounted": true,
		"probes_enabled": allow_probes,
		"quality_tier": norm_tier,
		"active_probes": int(stats["active_probes"]),
		"registered_zones": int(stats["registered_zones"]),
		"effective_max_active_probes": int(stats["effective_max_active_probes"]),
		"all_update_once": bool(stats["all_update_once"]),
		"rebaked_this_tick": int(notify_res["rebaked_this_tick"]),
		"pending_rebakes": int(notify_res["pending_rebakes"]),
		"total_rebakes": int(notify_res["total_rebakes"]),
	}


func get_reflection_zones() -> SeedReflectionZones:
	if _reflection_zones != null and is_instance_valid(_reflection_zones):
		return _reflection_zones
	return null


func get_reflection_zones_stats() -> Dictionary:
	if _reflection_zones != null and is_instance_valid(_reflection_zones):
		return _reflection_zones.get_stats()
	return {
		"quality_tier": "Low",
		"probes_enabled": false,
		"max_active_probes": 0,
		"effective_max_active_probes": 0,
		"registered_zones": 0,
		"active_probes": 0,
		"all_update_once": true,
		"total_rebakes": 0,
		"pending_rebakes": 0,
	}


func shutdown_reflection_zones() -> Dictionary:
	return _teardown_reflection_zones(false, false)


func _teardown_reflection_zones(from_exit_tree: bool, from_predelete: bool) -> Dictionary:
	if _reflection_zones != null and is_instance_valid(_reflection_zones):
		_reflection_zones.shutdown()
		if _owns_reflection_zones:
			var p: Node = _reflection_zones.get_parent()
			if p == null:
				if not _reflection_zones.is_queued_for_deletion():
					_reflection_zones.free()
			elif p == self:
				if not from_exit_tree and not from_predelete:
					p.remove_child(_reflection_zones)
					if not _reflection_zones.is_queued_for_deletion():
						_reflection_zones.free()
			elif not p.is_ancestor_of(self):
				if is_instance_valid(p):
					p.remove_child(_reflection_zones)
				if not _reflection_zones.is_queued_for_deletion():
					_reflection_zones.free()
	_reflection_zones = null
	_owns_reflection_zones = false
	_reflection_sim_time_s = 0.0
	return {
		"shutdown_complete": true,
		"remaining_probes": 0,
	}


static func _zone_to_reflection_kind(z_key: String, interior_ratio: float) -> String:
	if interior_ratio >= 0.5:
		return SeedReflectionZones.KIND_INTERIOR
	match z_key:
		"A":
			return SeedReflectionZones.KIND_HARBOR
		"C":
			return SeedReflectionZones.KIND_CANAL
		_:
			return SeedReflectionZones.KIND_PLAZA


static func _zone_default_anchor(zone: String, anchor_origin: Vector3) -> Vector3:
	match normalize_zone(zone):
		"A":
			return anchor_origin + Vector3(0.0, 12.0, -90.0)
		"B":
			return anchor_origin + Vector3(48.0, 18.0, -424.0)
		"C":
			return anchor_origin + Vector3(-56.0, 10.0, -18.0)
		"F":
			return anchor_origin + Vector3(344.0, 148.0, -1120.0)
		_:
			return anchor_origin + Vector3(48.0, 18.0, -424.0)


static func _profile_to_reflection_telemetry(profile: Dictionary) -> Dictionary:
	var w_key: String = normalize_weather(str(profile.get("weather", "clear")))
	var wet_policy: Dictionary = profile.get("surface_wetness_policy", {}) as Dictionary
	var wetness_01: float = float(wet_policy.get("wetness_01", 0.0))
	var day_phase01: float = 0.5
	var condition_id: String = "noon_clear"
	var overcast_01: float = 0.10
	var daylight_factor: float = 1.0
	match w_key:
		"overcast":
			condition_id = "overcast"
			overcast_01 = 0.72
			daylight_factor = 0.68
		"rain":
			day_phase01 = 0.55
			condition_id = "rain"
			overcast_01 = 0.88
			daylight_factor = 0.45
		"mist":
			day_phase01 = 0.35
			condition_id = "mist"
			overcast_01 = 0.64
			daylight_factor = 0.74
		"storm":
			day_phase01 = 0.58
			condition_id = "storm"
			overcast_01 = 0.96
			daylight_factor = 0.32
		"dusk":
			day_phase01 = 0.75
			condition_id = "dusk"
			overcast_01 = 0.28
			daylight_factor = 0.42
		"night":
			day_phase01 = 0.95
			condition_id = "night"
			overcast_01 = 0.22
			daylight_factor = 0.12
	return {
		"day_phase01": day_phase01,
		"everyday_weather": w_key,
		"condition_id": condition_id,
		"wetness_01": wetness_01,
		"sky_overcast_01": overcast_01,
		"daylight_factor": daylight_factor,
	}
