class_name SeedAtmosphereWeatherV2
extends Node3D

## WP-V02-E + WP-060-D: Everyday Opt 2 Atmosphere + Rare Anomalous Opt 3 Weather Producer.
##
## Architecture:
## - Pure state/intent producer (`produce_lighting_intent()`) for weather, wetness, wind,
##   cloud cover, fog bias, and rare gated Opt 3 anomalous world events (`ArcaneDusk`,
##   `BloodMoon`, `AshTempest`).
## - Routes ALL `DirectionalLight3D` and `WorldEnvironment` mutations exclusively through
##   the single authoritative writer `SeedLightingFrame.apply_lighting_frame(...)` so
##   weather ticks NEVER conflict with `AtmosphereController`, `SeedReliefSkyline`, or
##   `SeedPerfTelemetryV2` quality tiers.
## - Manages local valley `FogVolume`, warm lantern point-light
##   lift, true 3D velocity-stretched `GPUParticles3D` streaks (ZERO `ParticleProcessMaterial`
##   RID leaks), and broadcasts live wind, daylight, sun direction/color, and Opt 1 / Opt 2
##   water render style toggles to registered water, waterfall, and flora shaders.

enum EverydayWeather {
	CLEAR = 0,
	OVERCAST = 1,
	RAIN = 2,
	STORM = 3,
	SNOW = 4,
	VALLEY_MIST = 5,
	ASHFALL = 6,
}

enum AnomalousEventMode {
	NONE = 0,
	ARCANE_DUSK = 1,
	BLOOD_MOON = 2,
	ASH_TEMPEST = 3,
}

const WATER_STYLE_OPTICAL_CAUSTIC: int = 0 # Opt 2
const WATER_STYLE_STEPPED_VOXEL: int = 1   # Opt 1
## Layer 20 world sky + Layer 2 reflection bit so planar water (PLANAR_REFLECTION_CULL_MASK = 0x00003) reflects clouds and cosmos.
const SKY_LAYER_MASK: int = (1 << 19) | (1 << 1)

const PARTICLE_PROCESS_SHADER_PATH: String = "res://shaders/seed_particles.gdshader"
const PARTICLE_DRAW_SHADER_PATH: String = "res://shaders/seed_soft_particle.gdshader"
const MIST_SHADER_PATH: String = "res://shaders/seed_mist.gdshader"
const MIST_VISIBILITY_DENSITY_EPSILON: float = 0.0005
const ASHFALL_WEATHER_CURTAIN_ASSET_ID: String = "w16_volcanic_ashfall_curtain"
const ASHFALL_VOLCANIC_BIOMES: Array[String] = ["volcanic_ash"]
const ASHFALL_VOLCANIC_SUB_BIOMES: Array[String] = ["cinder_charred_thicket"]
const ASHFALL_INCLEMENT_WEATHERS: Array[String] = ["overcast", "rain", "storm", "snow", "valley_mist"]
const ASHFALL_ATMOSPHERE_PROFILE: Dictionary = {
	"curtain_asset_id": ASHFALL_WEATHER_CURTAIN_ASSET_ID,
	"mode": "volcanic_ashfall_cinder_curtain",
	"weather_kind": "volcanic_cinder_ashfall",
	"fog_density": 0.036,
	"ash_accumulation_factor": 0.9,
	"ember_drift_factor": 0.78,
	"wind_drift_mps": 5.4,
	"ambient_warmth": 0.62,
	"vol_fog_albedo": Color(0.361, 0.310, 0.286, 1.0),
	"vol_fog_emission": Color(0.231, 0.094, 0.043, 1.0),
	"vol_fog_anisotropy": 0.44,
	"vol_fog_height_falloff": 0.17,
	"vol_fog_length_m": 64.0,
	"vol_fog_ambient_inject": 0.32,
	"vol_fog_sky_affect": 0.76,
	"ash_color_pale": Color(0.569, 0.533, 0.510, 1.0),
	"ash_color_drift": Color(0.451, 0.412, 0.392, 1.0),
	"ash_color_char": Color(0.188, 0.161, 0.153, 1.0),
	"ember_color_bright": Color(1.0, 0.608, 0.180, 1.0),
	"ember_color_deep": Color(0.620, 0.169, 0.086, 1.0),
}

const CONDITION_IDS: Array[String] = [
	"dawn_clear",
	"noon_clear",
	"overcast",
	"rain",
	"dusk",
	"night",
]

const CONDITION_PRESETS: Dictionary = {
	"dawn_clear": {
		"day_phase01": 7.0 / 24.0,
		"everyday_weather": EverydayWeather.CLEAR,
		"wetness_01": 0.0,
		"puddle_fill_01": 0.0,
		"rain_intensity_01": 0.0,
		"snow_cover_01": 0.0,
		"sky_overcast_01": 0.32,
	},
	"noon_clear": {
		"day_phase01": 12.5 / 24.0,
		"everyday_weather": EverydayWeather.CLEAR,
		"wetness_01": 0.0,
		"puddle_fill_01": 0.0,
		"rain_intensity_01": 0.0,
		"snow_cover_01": 0.0,
		"sky_overcast_01": 0.38,
	},
	"overcast": {
		"day_phase01": 13.5 / 24.0,
		"everyday_weather": EverydayWeather.OVERCAST,
		"wetness_01": 0.14,
		"puddle_fill_01": 0.0,
		"rain_intensity_01": 0.0,
		"snow_cover_01": 0.0,
		"sky_overcast_01": 0.78,
	},
	"rain": {
		"day_phase01": 14.5 / 24.0,
		"everyday_weather": EverydayWeather.RAIN,
		"wetness_01": 0.88,
		"puddle_fill_01": 0.76,
		"rain_intensity_01": 0.85,
		"snow_cover_01": 0.0,
		"sky_overcast_01": 0.88,
	},
	"dusk": {
		"day_phase01": 18.1 / 24.0,
		"everyday_weather": EverydayWeather.CLEAR,
		"wetness_01": 0.0,
		"puddle_fill_01": 0.0,
		"rain_intensity_01": 0.0,
		"snow_cover_01": 0.0,
		"sky_overcast_01": 0.36,
	},
	"night": {
		"day_phase01": 22.5 / 24.0,
		"everyday_weather": EverydayWeather.CLEAR,
		"wetness_01": 0.0,
		"puddle_fill_01": 0.0,
		"rain_intensity_01": 0.0,
		"snow_cover_01": 0.0,
		"sky_overcast_01": 0.24,
	},
}

const SHELTER_KIND_PROTECTION: Dictionary = {
	"interior": 1.0,
	"arcade": 0.86,
	"colonnade": 0.86,
	"porch": 0.82,
	"eave": 0.72,
	"overhang": 0.72,
	"awning": 0.70,
}

@export_range(0.0, 1.0, 0.001) var day_phase01: float = SeedLightingFrame.DEFAULT_HERO_DAY_PHASE01
@export var sun_azimuth_degrees: float = SeedLightingFrame.DEFAULT_SUN_AZIMUTH_DEG
@export var everyday_weather: EverydayWeather = EverydayWeather.CLEAR
@export var quality_tier: String = "high"
@export var defer_lighting_apply: bool = false

var _sun_light: DirectionalLight3D = null
var _world_env: WorldEnvironment = null
var _environment: Environment = null
var _owns_sun: bool = false
var _owns_env: bool = false

var _valley_fog_volume: FogVolume = null
var _native_valley_fog_material: FogMaterial = null
var _valley_fog_material: ShaderMaterial = null
var _sibling_weather_volume: Node = null
var _lantern_lift_light: OmniLight3D = null
var _cloud_layer: MeshInstance3D = null
var _cloud_material: ShaderMaterial = null
var _sunshine_bridge: SeedSunshineCloudsBridge = null
var _cloud_frame_signature: String = ""
var _cloud_offset := Vector2.ZERO
var _last_sky_focus_xz := Vector2.ZERO
var _post_rain_s: float = 0.0
var _sky_sheltered: bool = false
var _alpine_sky: bool = false
var _alpine_biome_active: bool = false
var _alpine_step_override: bool = false
var _volcanic_biome_active: bool = false
var _primary_rainbow: float = 0.0
var _secondary_rainbow: float = 0.0
var _aurora_strength: float = 0.0
var _ash_plume_strength: float = 0.0
var _star_strength: float = 0.0
var _moon_strength: float = 0.0
var _moon_phase: float = SeedLightingFrame.DEFAULT_MOON_PHASE
var _ground_cloud_shadow_01: float = 0.0
var _ground_cloud_shadow_mult: float = 1.0

# Custom-shader GPUParticles3D (strictly avoiding ParticleProcessMaterial RID leak)
var _process_shader: Shader = null
var _draw_shader: Shader = null
var _precip_particles: GPUParticles3D = null
var _precip_process_mat: ShaderMaterial = null
var _precip_draw_mat: ShaderMaterial = null
var _precip_quad: QuadMesh = null

var _anomalous_particles: GPUParticles3D = null
var _anomalous_process_mat: ShaderMaterial = null
var _anomalous_draw_mat: ShaderMaterial = null
var _anomalous_quad: QuadMesh = null

# Registered downstream material & light receivers
var _water_materials: Array[ShaderMaterial] = []
var _waterfall_materials: Array[ShaderMaterial] = []
var _flora_materials: Array[ShaderMaterial] = []
var _surface_materials: Array[ShaderMaterial] = []
var _surface_uniform_cache: Dictionary = {}
var _shelter_zones: Dictionary = {}
var _lantern_lights: Array[OmniLight3D] = []
var _lantern_base_energies: Dictionary = {}

# Live simulation state
var _anomalous_mode: AnomalousEventMode = AnomalousEventMode.NONE
var _anomalous_event_id: String = ""
var _anomalous_remaining_s: float = 0.0
var _anomalous_blend_01: float = 0.0
var _water_render_style: int = WATER_STYLE_OPTICAL_CAUSTIC

var _sim_time_s: float = 0.0
var _wind_vector: Vector3 = Vector3(3.8, 0.0, -1.4)
var _base_wind_dir: Vector3 = Vector3(0.92, 0.0, -0.39).normalized()
var _wind_speed_mps: float = 4.0
var _sun_direction: Vector3 = SeedLightingFrame.compute_sun_direction(
	SeedLightingFrame.compute_solar_elevation_rad_from_hour(SeedLightingFrame.DEFAULT_HERO_TIME_OF_DAY_H),
	SeedLightingFrame.DEFAULT_SUN_AZIMUTH_DEG
)
var _solar_elevation_rad: float = SeedLightingFrame.compute_solar_elevation_rad_from_hour(SeedLightingFrame.DEFAULT_HERO_TIME_OF_DAY_H)
var _sun_color: Color = Color(1.0, 0.851, 0.651, 1.0)
var _daylight_factor: float = 1.0
var _lantern_lift_multiplier: float = 1.0
var _snow_dusting_01: float = 0.0
var _wet_gloss_01: float = 0.0
var _puddle_fill_01: float = 0.0
var _rain_intensity_01: float = 0.0
var _gutter_runoff_01: float = 0.0
var _specular_response_01: float = 0.0
var _sky_overcast_01: float = 0.38
var _fog_bias_01: float = 0.0
var _rain_darkening_01: float = 0.0
var _smoothed_wind_speed_mps: float = 4.2
var _weather_transition_active: bool = false
var _weather_transition_from: EverydayWeather = EverydayWeather.CLEAR
var _weather_transition_to: EverydayWeather = EverydayWeather.CLEAR
var _weather_transition_elapsed_s: float = 0.0
var _weather_transition_duration_s: float = 0.0
var _weather_transition_blend_01: float = 1.0
var _tr_start_cloud_cover: float = 0.38
var _tr_start_fog_bias: float = 0.0
var _tr_start_rain_darkening: float = 0.0
var _tr_start_wind_speed: float = 4.2
var _tr_start_rain_intensity: float = 0.0
var _tr_start_snow_dusting: float = 0.0
var _tr_start_wet_gloss: float = 0.0
var _tr_start_puddle_target: float = 0.0
var _tr_live_puddle_target: float = 0.0
var _tr_start_valley_mist: float = 0.03
var _tr_live_valley_mist: float = 0.03
var _tr_start_snow_blend: float = 0.0
var _tr_live_snow_blend: float = 0.0
var _tr_start_ash_blend: float = 0.0
var _tr_live_ash_blend: float = 0.0
var _tr_start_lighting_frame: Dictionary = {}
var _explicit_condition_id: String = ""
var _explicit_weather_override: bool = false
var _biome_context: Dictionary = {}
var _last_lighting_frame: Dictionary = {}
var _is_shut_down: bool = false


func _process(_delta: float) -> void:
	if _is_shut_down:
		return
	sync_sky_dome_to_camera()


func _exit_tree() -> void:
	shutdown()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		shutdown()


## Cleanly attach atmosphere/weather controller to a world root and bind lights,
## environment, water/waterfall materials, and flora sprig materials.
func attach_to_world(
	world_root: Node,
	sun: DirectionalLight3D = null,
	world_env: WorldEnvironment = null,
	flora_materials: Array = [],
	water_materials: Array = [],
	waterfall_materials: Array = []
) -> Dictionary:
	_is_shut_down = false
	if world_root != null and get_parent() != world_root:
		if get_parent() != null:
			get_parent().remove_child(self)
		world_root.add_child(self)

	_sun_light = sun
	_world_env = world_env
	_sibling_weather_volume = null
	_owns_sun = false
	_owns_env = false

	if _sun_light == null:
		_sun_light = DirectionalLight3D.new()
		_sun_light.name = "SeedWeatherV2Sun"
		add_child(_sun_light)
		_owns_sun = true

	if _world_env == null:
		_world_env = WorldEnvironment.new()
		_world_env.name = "SeedWeatherV2Env"
		add_child(_world_env)
		_owns_env = true

	# If another producer already established an authoritative frame on this target, adopt its time/tier
	var existing_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(_world_env, _sun_light)
	var update_time_on_attach: bool = existing_frame.is_empty()
	if not existing_frame.is_empty():
		day_phase01 = float(existing_frame.get("day_phase01", day_phase01))
		quality_tier = str(existing_frame.get("quality_tier", quality_tier)).to_lower()
	else:
		quality_tier = SeedLightingFrame.get_authoritative_quality_tier(_world_env, _sun_light, quality_tier).to_lower()

	_ensure_volumetric_and_particle_nodes()
	if _sunshine_bridge == null:
		_sunshine_bridge = SeedSunshineCloudsBridge.new()
	_sunshine_bridge.attach_to_environment(_world_env, quality_tier)
	sync_sky_dome_to_camera()

	for m: Variant in water_materials:
		if m is ShaderMaterial:
			register_water_material(m as ShaderMaterial)
	for m: Variant in waterfall_materials:
		if m is ShaderMaterial:
			register_waterfall_material(m as ShaderMaterial)
	for m: Variant in flora_materials:
		if m is ShaderMaterial:
			register_flora_material(m as ShaderMaterial)

	# Default boot strictly in Everyday Opt 2 mode (anomalous Opt 3 inactive)
	_anomalous_mode = AnomalousEventMode.NONE
	_anomalous_event_id = ""
	_anomalous_remaining_s = 0.0
	_anomalous_blend_01 = 0.0
	_apply_atmosphere_state(update_time_on_attach, true, true)

	return {
		"ok": true,
		"everyday_weather": get_everyday_weather_name(),
		"anomalous_mode": get_anomalous_mode_name(),
		"water_render_style": _water_render_style,
		"registered_water_materials": _water_materials.size(),
		"registered_waterfall_materials": _waterfall_materials.size(),
		"registered_flora_materials": _flora_materials.size(),
		"lighting_writer": SeedLightingFrame.WRITER_ID,
	}


func register_water_material(mat: ShaderMaterial) -> void:
	if mat != null and not _water_materials.has(mat):
		_water_materials.append(mat)
		_push_water_uniforms(mat)


func register_waterfall_material(mat: ShaderMaterial) -> void:
	if mat != null and not _waterfall_materials.has(mat):
		_waterfall_materials.append(mat)
		_push_waterfall_uniforms(mat)


func register_flora_material(mat: ShaderMaterial) -> void:
	if mat != null and not _flora_materials.has(mat):
		_flora_materials.append(mat)
		_push_flora_uniforms(mat)


func register_surface_material(mat: ShaderMaterial) -> void:
	if mat != null and not _surface_materials.has(mat):
		_surface_materials.append(mat)
		_cache_surface_uniforms(mat)
		_push_surface_uniforms(mat)


func register_shelter_zone(
	zone_id: String,
	bounds: AABB,
	shelter_kind: String = "arcade",
	protection_01: float = -1.0,
	drip_margin_m: float = 0.65
) -> Dictionary:
	var clean_id := zone_id.strip_edges()
	if clean_id.is_empty() or not bounds.position.is_finite() or not bounds.size.is_finite():
		return {"ok": false, "zone_id": clean_id}
	var norm_kind := shelter_kind.strip_edges().to_lower()
	if not SHELTER_KIND_PROTECTION.has(norm_kind):
		norm_kind = "arcade"
	var resolved_prot: float = clampf(
		protection_01 if protection_01 >= 0.0 else float(SHELTER_KIND_PROTECTION[norm_kind]),
		0.0,
		1.0
	)
	var rec := {
		"zone_id": clean_id,
		"bounds": bounds.abs(),
		"shelter_kind": norm_kind,
		"protection_01": resolved_prot,
		"drip_margin_m": maxf(0.0, drip_margin_m),
	}
	_shelter_zones[clean_id] = rec
	return {"ok": true, "zone_id": clean_id, "shelter_kind": norm_kind, "protection_01": resolved_prot}


func unregister_shelter_zone(zone_id: String) -> bool:
	return _shelter_zones.erase(zone_id)


func clear_shelter_zones() -> void:
	_shelter_zones.clear()


func get_shelter_zone_count() -> int:
	return _shelter_zones.size()


## Spatial shelter query helper: evaluates registered eaves/arcades/interiors
## (and optional live upward physics raycast) so sheltered walkways and interiors
## remain drier than exposed carriageways during rainfall.
func query_spatial_shelter(world_pos: Vector3, use_physics_raycast: bool = false) -> Dictionary:
	var best_shelter: float = 0.0
	var best_kind: String = "exposed"
	var best_zone_id: String = ""
	var drip_boost: float = 0.0

	if world_pos.is_finite():
		var wind_xz := Vector2(_wind_vector.x, _wind_vector.z)
		var wind_slant_penetration: float = clampf(wind_xz.length() * 0.035, 0.0, 0.45)
		for rec: Dictionary in _shelter_zones.values():
			var b: AABB = rec["bounds"]
			var kind: String = str(rec["shelter_kind"])
			var prot: float = float(rec["protection_01"])
			var drip_m: float = float(rec["drip_margin_m"])

			if b.has_point(world_pos):
				var effective_prot: float = prot
				if kind != "interior":
					var inset_x: float = minf(world_pos.x - b.position.x, b.end.x - world_pos.x)
					var inset_z: float = minf(world_pos.z - b.position.z, b.end.z - world_pos.z)
					var edge_inset: float = minf(inset_x, inset_z)
					var edge_feather: float = maxf(0.35, 0.55 + wind_slant_penetration)
					var inset_factor: float = clampf(edge_inset / edge_feather, 0.0, 1.0)
					# Open-sided eaves/arcades stay mostly dry near rim, drier deeper inside
					effective_prot = prot * lerpf(0.76, 1.0, inset_factor)
				if effective_prot > best_shelter:
					best_shelter = effective_prot
					best_kind = kind
					best_zone_id = str(rec["zone_id"])
			elif kind in ["eave", "overhang", "awning"] and drip_m > 0.0 and world_pos.y >= b.position.y - 0.5 and world_pos.y <= b.end.y:
				var dx: float = maxf(0.0, maxf(b.position.x - world_pos.x, world_pos.x - b.end.x))
				var dz: float = maxf(0.0, maxf(b.position.z - world_pos.z, world_pos.z - b.end.z))
				var horiz_dist: float = sqrt(dx * dx + dz * dz)
				if horiz_dist > 0.0 and horiz_dist <= drip_m:
					var band_t: float = 1.0 - (horiz_dist / drip_m)
					drip_boost = maxf(drip_boost, 0.14 * band_t * _gutter_runoff_01)

		if use_physics_raycast and best_shelter < 0.85 and is_inside_tree() and get_world_3d() != null:
			var space := get_world_3d().direct_space_state
			if space != null:
				var rain_slant := Vector3(-_wind_vector.x * 0.08, 1.0, -_wind_vector.z * 0.08).normalized()
				var from_p: Vector3 = world_pos + Vector3(0.0, 0.25, 0.0)
				var to_p: Vector3 = from_p + rain_slant * 18.0
				var query := PhysicsRayQueryParameters3D.create(from_p, to_p)
				var hit: Dictionary = space.intersect_ray(query)
				if not hit.is_empty():
					var ray_prot: float = 0.80
					if ray_prot > best_shelter:
						best_shelter = ray_prot
						best_kind = "overhead_roof"
						best_zone_id = "physics_roof"

	best_shelter = clampf(best_shelter, 0.0, 1.0)
	var effective_drip: float = 0.0 if best_shelter >= 0.45 else drip_boost
	var local_wetness: float = 0.0 if best_shelter >= 0.99 else clampf(_wet_gloss_01 * (1.0 - best_shelter * 0.90) + effective_drip, 0.0, 1.0)
	var local_puddle: float = 0.0 if best_shelter >= 0.65 else clampf(_puddle_fill_01 * (1.0 - best_shelter * 1.15) + effective_drip * 0.45, 0.0, 1.0)
	var local_rain_exp: float = clampf(_rain_intensity_01 * (1.0 - best_shelter), 0.0, 1.0)
	var local_specular: float = clampf(local_wetness * 0.72 + local_puddle * 0.28, 0.0, 1.0)

	return {
		"world_pos": world_pos,
		"shelter_01": best_shelter,
		"is_sheltered": best_shelter >= 0.45,
		"shelter_kind": best_kind,
		"zone_id": best_zone_id,
		"in_drip_line": effective_drip > 0.001,
		"local_wetness_01": local_wetness,
		"local_puddle_fill_01": local_puddle,
		"local_rain_exposure_01": local_rain_exp,
		"local_specular_response_01": local_specular,
		"global_wetness_01": _wet_gloss_01,
		"global_puddle_fill_01": _puddle_fill_01,
	}


## Switch directly to one of the 6 canonical M1 lighting/weather acceptance conditions:
## `dawn_clear`, `noon_clear`, `overcast`, `rain`, `dusk`, `night`.
func apply_condition(condition_id: String, immediate: bool = true) -> Dictionary:
	var key := condition_id.strip_edges().to_lower()
	if not CONDITION_PRESETS.has(key):
		key = "noon_clear"
	var preset: Dictionary = CONDITION_PRESETS[key]
	_explicit_condition_id = key
	_explicit_weather_override = false
	_weather_transition_active = false
	_weather_transition_blend_01 = 1.0
	_tr_start_lighting_frame.clear()
	day_phase01 = float(preset["day_phase01"])
	everyday_weather = int(preset["everyday_weather"]) as EverydayWeather
	_weather_transition_from = everyday_weather
	_weather_transition_to = everyday_weather
	_sky_overcast_01 = float(preset["sky_overcast_01"])
	var preset_ev: Dictionary = _get_everyday_profile(_get_effective_everyday_weather())
	_fog_bias_01 = float(preset_ev["fog_bias"])
	_rain_darkening_01 = _compute_rain_darkening(get_active_weather_id())
	_smoothed_wind_speed_mps = float(preset_ev["wind_speed_mps"])
	_tr_live_puddle_target = _target_puddle_fill(_get_effective_everyday_weather())
	_tr_live_valley_mist = float(preset_ev["valley_mist_density"])
	_tr_live_snow_blend = 1.0 if _get_effective_everyday_weather() == EverydayWeather.SNOW else 0.0
	_tr_live_ash_blend = 1.0 if _get_effective_everyday_weather() == EverydayWeather.ASHFALL else 0.0
	if immediate:
		_wet_gloss_01 = float(preset["wetness_01"])
		_puddle_fill_01 = float(preset["puddle_fill_01"])
		_rain_intensity_01 = float(preset["rain_intensity_01"])
		_snow_dusting_01 = float(preset["snow_cover_01"])
		_recompute_hydrology_metrics()
	_apply_atmosphere_state(true, true, false)
	return get_weather_telemetry()


func get_active_condition_id() -> String:
	if not _explicit_condition_id.is_empty() and _explicit_condition_id in CONDITION_IDS:
		return _explicit_condition_id
	var eff_weather: EverydayWeather = _get_effective_everyday_weather()
	if eff_weather == EverydayWeather.RAIN or eff_weather == EverydayWeather.STORM:
		return "rain"
	if eff_weather == EverydayWeather.OVERCAST or eff_weather == EverydayWeather.ASHFALL:
		return "overcast"
	var hour: float = fposmod(day_phase01 * 24.0, 24.0)
	if hour < 5.5 or hour >= 20.5:
		return "night"
	if hour >= 17.5:
		return "dusk"
	if hour < 9.25:
		return "dawn_clear"
	return "noon_clear"


func _is_volcanic_ash_biome_context() -> bool:
	if _biome_context.is_empty():
		return false
	var biome_id: String = str(_biome_context.get("biome_id", "")).strip_edges().to_lower()
	var sub_biome_id: String = str(_biome_context.get("sub_biome_id", "")).strip_edges().to_lower()
	return (sub_biome_id in ASHFALL_VOLCANIC_SUB_BIOMES) or (biome_id in ASHFALL_VOLCANIC_BIOMES)


## Smoothly bias inclement weather into "ashfall" inside cinder_charred_thicket / volcanic_ash
## contexts while preserving zero-drift defaults for non-volcanic biomes and explicit overrides.
func resolve_biome_weather_bias(base_weather_id: String = "") -> String:
	var resolved_base: String = base_weather_id.strip_edges().to_lower()
	if resolved_base.is_empty():
		resolved_base = _everyday_weather_to_id(everyday_weather)
	if resolved_base == "ashfall":
		return "ashfall"
	if _explicit_weather_override or not _explicit_condition_id.is_empty():
		return resolved_base
	if _is_volcanic_ash_biome_context() and (resolved_base in ASHFALL_INCLEMENT_WEATHERS):
		return "ashfall"
	return resolved_base


func get_active_weather_id() -> String:
	if everyday_weather == EverydayWeather.ASHFALL:
		return "ashfall"
	return resolve_biome_weather_bias(_everyday_weather_to_id(everyday_weather))


func _get_effective_everyday_weather() -> EverydayWeather:
	if get_active_weather_id() == "ashfall":
		return EverydayWeather.ASHFALL
	return everyday_weather


func get_weather_telemetry() -> Dictionary:
	_sync_from_authoritative_frame()
	var active_weather_id: String = get_active_weather_id()
	var eff_weather: EverydayWeather = EverydayWeather.ASHFALL if active_weather_id == "ashfall" else everyday_weather
	var ev: Dictionary = _get_everyday_profile(eff_weather)
	var fog_density: float = _resolve_effective_fog_density()
	var sun_elev_deg: float = rad_to_deg(_solar_elevation_rad)
	var out: Dictionary = {
		"condition_id": get_active_condition_id(),
		"everyday_weather": get_everyday_weather_name(),
		"weather_id": active_weather_id,
		"wetness_01": _wet_gloss_01,
		"puddle_fill_01": _puddle_fill_01,
		"rain_intensity_01": _rain_intensity_01,
		"snow_cover_01": _snow_dusting_01,
		"fog_density": fog_density,
		"sky_overcast_01": _sky_overcast_01 if _sky_overcast_01 >= 0.0 else float(ev["cloud_cover"]),
		"daylight_factor": _daylight_factor,
		"gutter_runoff_01": _gutter_runoff_01,
		"specular_response_01": _specular_response_01,
		"roughness_wet_scale": lerpf(1.0, 0.34, _wet_gloss_01),
		"sun_elevation_deg": sun_elev_deg,
		"day_phase01": day_phase01,
		"sky_sheltered": _sky_sheltered,
		"wind_vector": _wind_vector,
		"wind_speed_mps": _wind_vector.length(),
	}
	if active_weather_id == "ashfall":
		out["weather_curtain_id"] = ASHFALL_WEATHER_CURTAIN_ASSET_ID
	return out


func register_lantern_light(light: OmniLight3D) -> void:
	if light == null or not is_instance_valid(light):
		return
	if not _lantern_lights.has(light):
		_lantern_lights.append(light)
		_lantern_base_energies[light.get_instance_id()] = maxf(light.light_energy, 0.5)
	_apply_lantern_lift()


## Runtime surface style switch:
##   0 = Optical Caustic Depth (Opt 2)
##   1 = Stylized Stepped-Voxel Water (Opt 1)
## Strictly visual; never alters Rust MLS-MPM/SWE physics simulation.
func set_water_render_style(style_id: int) -> int:
	_water_render_style = WATER_STYLE_STEPPED_VOXEL if style_id == WATER_STYLE_STEPPED_VOXEL else WATER_STYLE_OPTICAL_CAUSTIC
	for mat: ShaderMaterial in _water_materials:
		if mat != null:
			mat.set_shader_parameter("render_style", _water_render_style)
	for wmat: ShaderMaterial in _waterfall_materials:
		if wmat != null:
			wmat.set_shader_parameter("render_style", _water_render_style)
	return _water_render_style


func get_water_render_style() -> int:
	return _water_render_style


func set_day_phase(phase01: float) -> void:
	_explicit_condition_id = ""
	day_phase01 = fposmod(phase01, 1.0)
	_apply_atmosphere_state(true, false, false)


func set_quality_tier(tier: String) -> Dictionary:
	var norm_title: String = SeedLightingFrame.normalize_quality_tier(tier)
	quality_tier = norm_title.to_lower()
	if _sunshine_bridge != null:
		_sunshine_bridge.set_quality_tier(norm_title, _world_env)
	var existing_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(_world_env, _sun_light)
	var already_applied: bool = (not existing_frame.is_empty()) and str(existing_frame.get("quality_tier", "")) == norm_title
	if already_applied:
		_sync_from_authoritative_frame()
		_sync_cloud_layer()
	else:
		_apply_atmosphere_state(false, false, false, true)
	return SeedLightingFrame.get_tier_lighting_profile(norm_title)


func get_quality_tier() -> String:
	if _world_env != null or _sun_light != null:
		quality_tier = SeedLightingFrame.get_authoritative_quality_tier(_world_env, _sun_light, quality_tier).to_lower()
	return quality_tier


func set_base_wind_direction(dir_xz: Vector3) -> void:
	var flat := Vector3(dir_xz.x, 0.0, dir_xz.z)
	if flat.length_squared() > 1e-6:
		_base_wind_dir = flat.normalized()
	_recompute_wind_vector()
	_sync_downstream_materials()


## Set live ecological biome, belt, sub-biome, elevation, and canopy context so
## atmosphere fog, sky tints, and under-canopy dimming route through SeedLightingFrame.
func set_biome_context(ctx: Dictionary) -> Dictionary:
	if ctx.is_empty():
		var had_ctx: bool = not _biome_context.is_empty() or _alpine_biome_active or _volcanic_biome_active
		_biome_context.clear()
		_alpine_biome_active = false
		_volcanic_biome_active = false
		_alpine_sky = _alpine_step_override
		if had_ctx:
			_apply_atmosphere_state(false, true, false)
		return {}

	var biome_id: String = str(ctx.get("biome_id", "")).strip_edges().to_lower()
	var belt_id: String = str(ctx.get("belt_id", "")).strip_edges().to_lower()
	var sub_biome_id: String = str(ctx.get("sub_biome_id", "")).strip_edges().to_lower()
	var elev_m: float = float(ctx.get("elevation_m", ctx.get("altitude_m", 0.0)))
	if not is_finite(elev_m):
		elev_m = 0.0
	var canopy_band: String = str(ctx.get("canopy_band", "")).strip_edges()
	var canopy_density: float = clampf(float(ctx.get("canopy_density", 0.0)), 0.0, 1.0)
	if not is_finite(canopy_density):
		canopy_density = 0.0

	var next_ctx: Dictionary = {
		"biome_id": biome_id,
		"belt_id": belt_id,
		"sub_biome_id": sub_biome_id,
		"elevation_m": elev_m,
		"altitude_m": elev_m,
		"canopy_band": canopy_band,
		"canopy_density": canopy_density,
	}
	for opt_key: String in [
		"fog_density_mult",
		"sky_tint",
		"sky_tint_weight",
		"ambient_tint",
		"ambient_tint_weight",
		"under_canopy_dim",
		"temperature_c",
	]:
		if ctx.has(opt_key):
			next_ctx[opt_key] = ctx[opt_key]

	var changed: bool = (
		_biome_context.is_empty()
		or str(_biome_context.get("biome_id", "")) != biome_id
		or str(_biome_context.get("belt_id", "")) != belt_id
		or str(_biome_context.get("sub_biome_id", "")) != sub_biome_id
		or str(_biome_context.get("canopy_band", "")) != canopy_band
		or absf(float(_biome_context.get("canopy_density", 0.0)) - canopy_density) >= 0.04
		or absf(float(_biome_context.get("elevation_m", 0.0)) - elev_m) >= 8.0
	)
	_biome_context = next_ctx
	_alpine_biome_active = (
		sub_biome_id in ["alpine_frost_ridge", "frostgate", "frostgate_alpine"]
		or biome_id in ["alpine_snowpeak", "highland_alpine", "frostgate"]
		or belt_id in ["frostgate", "alpine"]
		or elev_m >= 165.0
	)
	_volcanic_biome_active = (
		sub_biome_id in ["cinder_charred_thicket", "cinder_caldera", "cinder_crown"]
		or biome_id in ["volcanic_ash", "cinder_crown", "volcanic_caldera"]
		or belt_id in ["cinder_crown", "volcanic"]
	)
	_alpine_sky = _alpine_biome_active or _alpine_step_override
	if changed:
		_apply_atmosphere_state(false, true, false)
	else:
		_sync_cloud_layer()
	return _biome_context.duplicate(true)


func get_biome_context() -> Dictionary:
	return _biome_context.duplicate(true)


func set_alpine_sky(active: bool) -> void:
	_alpine_biome_active = active
	_alpine_sky = _alpine_biome_active or _alpine_step_override
	_sync_cloud_layer()


## Switch everyday Opt 2 weather state immediately (never triggers Opt 3 anomalous events).
func set_everyday_weather(weather: Variant, explicit_override: bool = false) -> Dictionary:
	_explicit_condition_id = ""
	_explicit_weather_override = explicit_override
	_weather_transition_active = false
	_weather_transition_elapsed_s = 0.0
	_weather_transition_duration_s = 0.0
	_weather_transition_blend_01 = 1.0
	_tr_start_lighting_frame.clear()
	var next: EverydayWeather = _parse_everyday_weather(weather)
	if next != everyday_weather:
		# A wet surface alone is insufficient evidence of suspended liquid droplets.
		# Storm includes ash in the desktop weather mapping, so only Rain seeds mist.
		_post_rain_s = AtmosphereController.POST_RAIN_SUNBREAK_SEC if everyday_weather == EverydayWeather.RAIN and next == EverydayWeather.CLEAR else 0.0
	everyday_weather = next
	_weather_transition_from = next
	_weather_transition_to = next
	var eff_weather: EverydayWeather = _get_effective_everyday_weather()
	var ev: Dictionary = _get_everyday_profile(eff_weather)
	_sky_overcast_01 = float(ev["cloud_cover"])
	_fog_bias_01 = float(ev["fog_bias"])
	_rain_darkening_01 = _compute_rain_darkening(get_active_weather_id())
	_smoothed_wind_speed_mps = float(ev["wind_speed_mps"])
	_rain_intensity_01 = _target_rain_intensity(eff_weather)
	_tr_live_puddle_target = _target_puddle_fill(eff_weather)
	_tr_live_valley_mist = float(ev["valley_mist_density"])
	_tr_live_snow_blend = 1.0 if eff_weather == EverydayWeather.SNOW else 0.0
	_tr_live_ash_blend = 1.0 if eff_weather == EverydayWeather.ASHFALL else 0.0
	_recompute_hydrology_metrics()
	_apply_atmosphere_state(false, true, false)
	return get_weather_state()


## Smoothly interpolate across all weather & sky parameters (cloud cover, fog bias,
## rain darkening, wetness, snow dusting, wind, sun/ambient/sky palette) over `duration_s`.
func transition_weather_to(weather: Variant, duration_s: float = 6.0, explicit_override: bool = false) -> Dictionary:
	var next: EverydayWeather = _parse_everyday_weather(weather)
	if duration_s <= 0.001:
		return set_everyday_weather(next, explicit_override)
	_explicit_condition_id = ""
	_explicit_weather_override = explicit_override
	var cur_eff: EverydayWeather = _get_effective_everyday_weather()
	if cur_eff == next and not _weather_transition_active:
		return get_weather_transition_state()
	var was_active: bool = _weather_transition_active
	if was_active:
		# Mid-transition retargeting: preserve every live interpolated scalar and lighting frame
		# as the exact new transition origin so retargeting (including reversing back to origin)
		# never snaps cloud cover, fog bias, wind, rain darkening, puddles, or sky luminance.
		_tr_start_cloud_cover = _sky_overcast_01
		_tr_start_fog_bias = _fog_bias_01
		_tr_start_rain_darkening = _rain_darkening_01
		_tr_start_wind_speed = _smoothed_wind_speed_mps
		_tr_start_rain_intensity = _rain_intensity_01
		_tr_start_snow_dusting = _snow_dusting_01
		_tr_start_wet_gloss = _wet_gloss_01
		_tr_start_puddle_target = _tr_live_puddle_target
		_tr_start_valley_mist = _tr_live_valley_mist
		_tr_start_snow_blend = _tr_live_snow_blend
		_tr_start_ash_blend = _tr_live_ash_blend
		if not _last_lighting_frame.is_empty():
			_tr_start_lighting_frame = _last_lighting_frame.duplicate(true)
			var sf_int: Variant = _tr_start_lighting_frame.get("intent", null)
			if sf_int is Dictionary:
				var sf_wb: Variant = (sf_int as Dictionary).get("weather_blend", null)
				if sf_wb is Dictionary:
					(sf_wb as Dictionary).erase("from_frame_snapshot")
		if _weather_transition_to != next and (_weather_transition_blend_01 >= 0.5 or _weather_transition_from == next):
			_weather_transition_from = _weather_transition_to
		elif _weather_transition_from == next:
			_weather_transition_from = _weather_transition_to
	else:
		var from_ev: Dictionary = _get_everyday_profile(cur_eff)
		_weather_transition_from = cur_eff
		if _sky_overcast_01 < 0.0:
			_sky_overcast_01 = float(from_ev["cloud_cover"])
		_tr_start_cloud_cover = _sky_overcast_01
		_tr_start_fog_bias = _fog_bias_01
		_tr_start_rain_darkening = _rain_darkening_01
		_tr_start_wind_speed = _smoothed_wind_speed_mps
		_tr_start_rain_intensity = _rain_intensity_01
		_tr_start_snow_dusting = _snow_dusting_01
		_tr_start_wet_gloss = _wet_gloss_01
		_tr_start_puddle_target = _target_puddle_fill(cur_eff)
		_tr_live_puddle_target = _tr_start_puddle_target
		_tr_start_valley_mist = float(from_ev["valley_mist_density"])
		_tr_live_valley_mist = _tr_start_valley_mist
		_tr_start_snow_blend = 1.0 if cur_eff == EverydayWeather.SNOW else 0.0
		_tr_live_snow_blend = _tr_start_snow_blend
		_tr_start_ash_blend = 1.0 if cur_eff == EverydayWeather.ASHFALL else 0.0
		_tr_live_ash_blend = _tr_start_ash_blend
		_tr_start_lighting_frame.clear()
	_weather_transition_to = next
	_weather_transition_elapsed_s = 0.0
	_weather_transition_duration_s = maxf(duration_s, 0.05)
	_weather_transition_blend_01 = 0.0
	_weather_transition_active = true
	return get_weather_transition_state()


func get_weather_transition_state() -> Dictionary:
	return {
		"active": _weather_transition_active,
		"from_weather_id": _everyday_weather_to_id(_weather_transition_from),
		"to_weather_id": _everyday_weather_to_id(_weather_transition_to),
		"blend_01": snappedf(_weather_transition_blend_01, 0.0001),
		"elapsed_s": snappedf(_weather_transition_elapsed_s, 0.001),
		"duration_s": snappedf(_weather_transition_duration_s, 0.001),
	}


## Strictly gated trigger for rare Opt 3 anomalous world events (`ArcaneDusk`,
## `BloodMoon`, `AshTempest`). Requires a non-empty `event_id` and non-NONE mode.
func trigger_anomalous_event(mode: Variant, event_id: String, duration_s: float = 180.0) -> Dictionary:
	var parsed: AnomalousEventMode = _parse_anomalous_mode(mode)
	var clean_id: String = event_id.strip_edges()
	if parsed == AnomalousEventMode.NONE or clean_id.is_empty():
		return {
			"accepted": false,
			"reason": "anomalous_event_requires_explicit_mode_and_event_id",
			"active_mode": get_anomalous_mode_name(),
		}
	_anomalous_mode = parsed
	_anomalous_event_id = clean_id
	_anomalous_remaining_s = maxf(duration_s, 1.0)
	_anomalous_blend_01 = 1.0
	_apply_atmosphere_state(false, false, true)
	return {
		"accepted": true,
		"event_id": _anomalous_event_id,
		"active_mode": get_anomalous_mode_name(),
		"remaining_s": _anomalous_remaining_s,
		"lantern_lift_multiplier": _lantern_lift_multiplier,
	}


func clear_anomalous_event() -> Dictionary:
	_anomalous_mode = AnomalousEventMode.NONE
	_anomalous_event_id = ""
	_anomalous_remaining_s = 0.0
	_anomalous_blend_01 = 0.0
	_apply_atmosphere_state(false, false, true)
	return get_weather_state()


func step_atmosphere(dt_s: float, focus_world_pos: Vector3 = Vector3.ZERO, indoors: bool = false, alpine: bool = false) -> Dictionary:
	var dt: float = clampf(dt_s, 0.0, 0.5)
	_sim_time_s += dt
	_sky_sheltered = indoors
	_alpine_step_override = alpine
	_alpine_sky = _alpine_biome_active or _alpine_step_override
	_post_rain_s = maxf(0.0, _post_rain_s - dt)

	if _anomalous_mode != AnomalousEventMode.NONE and _anomalous_remaining_s > 0.0:
		_anomalous_remaining_s = maxf(0.0, _anomalous_remaining_s - dt)
		if _anomalous_remaining_s <= 0.0:
			_anomalous_mode = AnomalousEventMode.NONE
			_anomalous_event_id = ""
			_anomalous_blend_01 = 0.0
			_apply_atmosphere_state(false, false, true)
	else:
		# Synchronize cached lighting readout from single authoritative SeedLightingFrame
		_sync_from_authoritative_frame()

	# Advance active multi-parameter weather transition smoothly when enabled
	var transition_applied_this_step: bool = false
	if _weather_transition_active and dt > 0.0:
		_weather_transition_elapsed_s += dt
		var raw_tr: float = clampf(_weather_transition_elapsed_s / maxf(_weather_transition_duration_s, 0.001), 0.0, 1.0)
		var smooth_tr: float = smoothstep(0.0, 1.0, raw_tr)
		_weather_transition_blend_01 = smooth_tr
		var to_ev: Dictionary = _get_everyday_profile(_weather_transition_to)
		var to_w_id: String = _everyday_weather_to_id(_weather_transition_to)
		_sky_overcast_01 = lerpf(_tr_start_cloud_cover, float(to_ev["cloud_cover"]), smooth_tr)
		_fog_bias_01 = lerpf(_tr_start_fog_bias, float(to_ev["fog_bias"]), smooth_tr)
		_rain_darkening_01 = lerpf(_tr_start_rain_darkening, _compute_rain_darkening(to_w_id), smooth_tr)
		_smoothed_wind_speed_mps = lerpf(_tr_start_wind_speed, float(to_ev["wind_speed_mps"]), smooth_tr)
		_rain_intensity_01 = lerpf(_tr_start_rain_intensity, _target_rain_intensity(_weather_transition_to), smooth_tr)
		_snow_dusting_01 = lerpf(_tr_start_snow_dusting, 0.85 if _weather_transition_to == EverydayWeather.SNOW else 0.0, smooth_tr)
		_wet_gloss_01 = lerpf(_tr_start_wet_gloss, float(to_ev["wetness_target"]), smooth_tr)
		_tr_live_puddle_target = lerpf(_tr_start_puddle_target, _target_puddle_fill(_weather_transition_to), smooth_tr)
		_tr_live_valley_mist = lerpf(_tr_start_valley_mist, float(to_ev["valley_mist_density"]), smooth_tr)
		_tr_live_snow_blend = lerpf(_tr_start_snow_blend, 1.0 if _weather_transition_to == EverydayWeather.SNOW else 0.0, smooth_tr)
		_tr_live_ash_blend = lerpf(_tr_start_ash_blend, 1.0 if _weather_transition_to == EverydayWeather.ASHFALL else 0.0, smooth_tr)
		var target_puddle_tr: float = _tr_live_puddle_target
		if _tr_start_puddle_target <= 0.001 and (_rain_intensity_01 <= 0.10 or _wet_gloss_01 <= 0.20):
			target_puddle_tr = 0.0
		var puddle_rate_tr: float = 0.45 if target_puddle_tr > _puddle_fill_01 else (0.14 + 0.24 * _daylight_factor)
		_puddle_fill_01 = lerpf(_puddle_fill_01, target_puddle_tr, clampf(dt * puddle_rate_tr, 0.0, 1.0))
		if raw_tr >= 1.0:
			if _weather_transition_from == EverydayWeather.RAIN and _weather_transition_to == EverydayWeather.CLEAR:
				_post_rain_s = AtmosphereController.POST_RAIN_SUNBREAK_SEC
			everyday_weather = _weather_transition_to
			_weather_transition_from = _weather_transition_to
			_weather_transition_active = false
			_weather_transition_blend_01 = 1.0
			_tr_start_lighting_frame.clear()
		_recompute_hydrology_metrics()
		_recompute_wind_vector()
		_apply_atmosphere_state(false, true, false)
		transition_applied_this_step = true

	if not transition_applied_this_step:
		# Smoothly accumulate/melt snow dusting, rainfall intensity, surface wetness, and puddles
		var eff_weather: EverydayWeather = _get_effective_everyday_weather()
		var ev: Dictionary = _get_everyday_profile(eff_weather)
		var target_snow: float = 0.85 if eff_weather == EverydayWeather.SNOW else 0.0
		var target_rain: float = _target_rain_intensity(eff_weather)
		var target_wet: float = float(ev["wetness_target"])
		var target_overcast: float = float(ev["cloud_cover"])

		_rain_intensity_01 = lerpf(_rain_intensity_01, target_rain, clampf(dt * 2.4, 0.0, 1.0))
		_sky_overcast_01 = lerpf(_sky_overcast_01, target_overcast, clampf(dt * 1.2, 0.0, 1.0))
		_fog_bias_01 = lerpf(_fog_bias_01, float(ev["fog_bias"]), clampf(dt * 1.2, 0.0, 1.0))
		_rain_darkening_01 = lerpf(_rain_darkening_01, _compute_rain_darkening(get_active_weather_id()), clampf(dt * 1.4, 0.0, 1.0))
		_smoothed_wind_speed_mps = lerpf(_smoothed_wind_speed_mps, float(ev["wind_speed_mps"]), clampf(dt * 1.2, 0.0, 1.0))
		_snow_dusting_01 = lerpf(_snow_dusting_01, target_snow, clampf(dt * 0.65, 0.0, 1.0))

		# Wetting is faster in rain/storm; drying accelerates under bright sun and wind
		var wet_rate: float = 1.15
		if target_wet < _wet_gloss_01:
			wet_rate = 0.20 + 0.35 * _daylight_factor + 0.025 * _wind_speed_mps
		elif eff_weather == EverydayWeather.STORM:
			wet_rate = 1.45
		_wet_gloss_01 = lerpf(_wet_gloss_01, target_wet, clampf(dt * wet_rate, 0.0, 1.0))
		if target_wet <= 0.001 and _wet_gloss_01 < 0.005:
			_wet_gloss_01 = 0.0

		# Puddles only pool once surface saturates during active precipitation, and drain slower
		var target_puddle: float = 0.0
		if _rain_intensity_01 > 0.15 and _wet_gloss_01 > 0.30:
			target_puddle = 0.90 if eff_weather == EverydayWeather.STORM else 0.76
		var puddle_rate: float = 0.45 if target_puddle > _puddle_fill_01 else (0.14 + 0.24 * _daylight_factor)
		_puddle_fill_01 = lerpf(_puddle_fill_01, target_puddle, clampf(dt * puddle_rate, 0.0, 1.0))
		if target_puddle <= 0.001 and _puddle_fill_01 < 0.005:
			_puddle_fill_01 = 0.0

		_recompute_hydrology_metrics()
		_recompute_wind_vector()
	# Integrate once in world units. Camera motion, a wind turn or a pause cannot
	# retroactively rotate the entire history of the deck.
	_cloud_offset += Vector2(_wind_vector.x, _wind_vector.z) * (dt / 820.0)
	sync_sky_dome_to_camera(focus_world_pos)

	if _precip_particles != null and is_instance_valid(_precip_particles):
		_precip_particles.global_position = focus_world_pos + Vector3(0.0, 14.0, 0.0)
	if _anomalous_particles != null and is_instance_valid(_anomalous_particles):
		_anomalous_particles.global_position = focus_world_pos + Vector3(0.0, 3.2, 0.0)
	if _lantern_lift_light != null and is_instance_valid(_lantern_lift_light):
		_lantern_lift_light.global_position = focus_world_pos + Vector3(0.0, 3.6, 0.0)
	if _native_valley_fog_material != null and is_instance_valid(_valley_fog_volume):
		_valley_fog_volume.global_position = focus_world_pos + Vector3(0.0, -3.0, 0.0)

	_sync_fog_volumes_visibility()
	if _valley_fog_material != null and _valley_fog_volume != null and is_instance_valid(_valley_fog_volume) and _valley_fog_volume.visible:
		_valley_fog_material.set_shader_parameter("wind_vector", _wind_vector)
		_valley_fog_material.set_shader_parameter("advection_time", _sim_time_s)

	_sync_downstream_materials(dt)
	return get_weather_state()


## Keep the far-plane sky dome centered on the active camera XZ across the 21 km x 15 km continent.
func sync_sky_dome_to_camera(fallback_pos: Vector3 = Vector3.INF) -> Vector3:
	if _cloud_layer == null or not is_instance_valid(_cloud_layer):
		return Vector3.ZERO
	var target_pos: Vector3 = Vector3(_last_sky_focus_xz.x, 0.0, _last_sky_focus_xz.y)
	var active_cam: Camera3D = null
	if is_inside_tree():
		var vp: Viewport = get_viewport()
		if vp != null:
			active_cam = vp.get_camera_3d()
	if active_cam != null and is_instance_valid(active_cam) and active_cam.global_position.is_finite():
		var cam_pos: Vector3 = active_cam.global_position
		if fallback_pos.is_finite() and cam_pos.length_squared() < 1e-6 and fallback_pos.length_squared() > 1e-6:
			target_pos = fallback_pos
		else:
			target_pos = cam_pos
	elif fallback_pos.is_finite():
		target_pos = fallback_pos
	_last_sky_focus_xz = Vector2(target_pos.x, target_pos.z)
	var dome_pos := Vector3(_last_sky_focus_xz.x, 0.0, _last_sky_focus_xz.y)
	if _cloud_layer.is_inside_tree():
		_cloud_layer.global_position = dome_pos
	else:
		_cloud_layer.position = dome_pos
	return dome_pos


func get_sky_dome_node() -> MeshInstance3D:
	return _cloud_layer


func get_sky_dome_world_position() -> Vector3:
	if _cloud_layer == null or not is_instance_valid(_cloud_layer):
		return Vector3.ZERO
	return _cloud_layer.global_position if _cloud_layer.is_inside_tree() else _cloud_layer.position


func set_moon_phase(phase01: float) -> void:
	_moon_phase = clampf(phase01, 0.0, 1.0)
	_sync_cloud_layer()


func get_sunshine_clouds_bridge() -> SeedSunshineCloudsBridge:
	return _sunshine_bridge


func get_sunshine_clouds_status() -> Dictionary:
	if _sunshine_bridge == null:
		return {
			"active": false,
			"headless_disabled": SeedSunshineCloudsBridge.is_headless_runtime(),
			"tracked_rids": 0,
			"zero_double_fog": true,
		}
	return _sunshine_bridge.get_status()


func get_ground_cloud_shadow_info(world_xz: Vector2 = Vector2.INF) -> Dictionary:
	var sample_xz: Vector2 = world_xz if world_xz.is_finite() else _last_sky_focus_xz
	var cover: float = _resolve_effective_cloud_cover()
	return SeedLightingFrame.evaluate_ground_cloud_shadow(
		sample_xz,
		_cloud_offset,
		cover,
		_solar_elevation_rad,
		_sky_sheltered
	)


func get_ground_cloud_shadow_factor(world_xz: Vector2 = Vector2.INF) -> float:
	return float(get_ground_cloud_shadow_info(world_xz).get("light_multiplier", 1.0))


## Frozen W2-01 / W2-02 sky & cloud export contract for offline CPU replay (`round4-cpu.cpp`).
func get_sky_cloud_export_state() -> Dictionary:
	_sync_from_authoritative_frame()
	var frame: Dictionary = _last_lighting_frame
	if frame.is_empty():
		var intent_now: Dictionary = produce_lighting_intent()
		frame = SeedLightingFrame.resolve_lighting_frame(
			quality_tier,
			{"time_of_day_h": float(intent_now["time_of_day_h"]), "sun_azimuth_degrees": sun_azimuth_degrees},
			intent_now,
			_biome_context,
			{"is_indoors": _sky_sheltered}
		)
	var intent: Dictionary = frame.get("intent", {}) as Dictionary
	var weather_id: String = str(intent.get("weather_id", get_active_weather_id()))
	var indoor: bool = _sky_sheltered or bool(intent.get("is_indoors", false))
	var cover: float = _resolve_effective_cloud_cover()
	var rain_dark: float = _rain_darkening_01 if _weather_transition_active else _compute_rain_darkening(weather_id)
	var overrides: Dictionary = {
		"weather_id": weather_id,
		"cloud_cover": cover,
		"wind_offset": _cloud_offset,
		"rain_darkening": rain_dark,
		"moon_phase": _moon_phase,
		"alpine": _alpine_sky,
		"volcanic": _volcanic_biome_active,
		"is_indoors": indoor,
		"focus_xz": _last_sky_focus_xz,
		"volumetric_clouds_active": _sunshine_bridge != null and _sunshine_bridge.is_active(),
	}
	if not _biome_context.is_empty():
		overrides["biome_id"] = str(_biome_context.get("biome_id", ""))
		overrides["sub_biome_id"] = str(_biome_context.get("sub_biome_id", ""))
		overrides["belt_id"] = str(_biome_context.get("belt_id", ""))
		overrides["elevation_m"] = float(_biome_context.get("elevation_m", 0.0))
	return SeedLightingFrame.build_sky_cloud_export_state(frame, overrides)


func get_wind_vector() -> Vector3:
	return _wind_vector


func get_daylight_factor() -> float:
	_sync_from_authoritative_frame()
	return _daylight_factor


func get_sun_direction() -> Vector3:
	_sync_from_authoritative_frame()
	return _sun_direction


func get_last_lighting_frame() -> Dictionary:
	if not _last_lighting_frame.is_empty():
		return _last_lighting_frame.duplicate(true)
	return SeedLightingFrame.get_last_applied_frame(_world_env, _sun_light)


## Pure state/intent producer: returns canonical weather & time intent without mutating scene nodes.
func produce_lighting_intent() -> Dictionary:
	var active_weather_id: String = get_active_weather_id()
	var eff_weather: EverydayWeather = EverydayWeather.ASHFALL if active_weather_id == "ashfall" else everyday_weather
	var ev: Dictionary = _get_everyday_profile(eff_weather)
	var out_cloud_cover: float = _sky_overcast_01 if _weather_transition_active else float(ev["cloud_cover"])
	var out_fog_bias: float = _fog_bias_01 if _weather_transition_active else float(ev["fog_bias"])
	var out_wetness: float = clampf(_wet_gloss_01 if _weather_transition_active else maxf(_wet_gloss_01, float(ev["wetness_target"])), 0.0, 1.0)
	var intent: Dictionary = {
		"producer": "SeedAtmosphereWeatherV2",
		"time_of_day_h": fposmod(day_phase01 * 24.0, 24.0),
		"day_phase01": fposmod(day_phase01, 1.0),
		"weather_id": active_weather_id,
		"wetness": out_wetness,
		"rain_intensity": clampf(_rain_intensity_01, 0.0, 1.0),
		"wind_vec": _wind_vector,
		"cloud_cover": clampf(out_cloud_cover, 0.0, 1.0),
		"fog_bias": out_fog_bias,
		"sun_azimuth_degrees": sun_azimuth_degrees,
		"has_explicit_solar_elevation": false,
		"anomalous_mode": _anomalous_mode_to_id(_anomalous_mode),
		"anomalous_active": _anomalous_mode != AnomalousEventMode.NONE,
		"quality_tier": SeedLightingFrame.normalize_quality_tier(quality_tier),
	}
	if _weather_transition_active:
		var to_ev: Dictionary = _get_everyday_profile(_weather_transition_to)
		var wb_out: Dictionary = {
			"from_weather_id": _everyday_weather_to_id(_weather_transition_from),
			"to_weather_id": _everyday_weather_to_id(_weather_transition_to),
			"blend_01": _weather_transition_blend_01,
			"from_cloud_cover": _tr_start_cloud_cover,
			"to_cloud_cover": float(to_ev["cloud_cover"]),
			"from_wetness": _tr_start_wet_gloss,
			"to_wetness": float(to_ev["wetness_target"]),
			"from_rain_intensity": _tr_start_rain_intensity,
			"to_rain_intensity": _target_rain_intensity(_weather_transition_to),
			"from_fog_bias": _tr_start_fog_bias,
			"to_fog_bias": float(to_ev["fog_bias"]),
			"from_snow_blend": _tr_start_snow_blend,
			"from_ash_blend": _tr_start_ash_blend,
		}
		if not _tr_start_lighting_frame.is_empty():
			wb_out["from_frame_snapshot"] = _tr_start_lighting_frame
		intent["weather_blend"] = wb_out
	if active_weather_id == "ashfall":
		intent["weather_curtain_id"] = ASHFALL_WEATHER_CURTAIN_ASSET_ID
	intent["biome_atmo"] = _biome_context.duplicate(true)
	return intent


func get_everyday_weather_name() -> String:
	match everyday_weather:
		EverydayWeather.OVERCAST:
			return "Overcast"
		EverydayWeather.RAIN:
			return "Rain"
		EverydayWeather.STORM:
			return "Storm"
		EverydayWeather.SNOW:
			return "Snow"
		EverydayWeather.VALLEY_MIST:
			return "ValleyMist"
		EverydayWeather.ASHFALL:
			return "Ashfall"
		_:
			return "Clear"


func get_anomalous_mode_name() -> String:
	match _anomalous_mode:
		AnomalousEventMode.ARCANE_DUSK:
			return "ArcaneDusk"
		AnomalousEventMode.BLOOD_MOON:
			return "BloodMoon"
		AnomalousEventMode.ASH_TEMPEST:
			return "AshTempest"
		_:
			return "None"


func get_weather_state() -> Dictionary:
	_sync_from_authoritative_frame()
	var vol_density: float = _environment.volumetric_fog_density if _environment != null else 0.0
	var vol_aniso: float = _environment.volumetric_fog_anisotropy if _environment != null else 0.0
	var sun_vol_energy: float = _sun_light.light_volumetric_fog_energy if (_sun_light != null and is_instance_valid(_sun_light)) else 0.0
	var precip_emitting: bool = _precip_particles != null and is_instance_valid(_precip_particles) and _precip_particles.emitting
	var anom_emitting: bool = _anomalous_particles != null and is_instance_valid(_anomalous_particles) and _anomalous_particles.emitting
	var fog_density: float = _resolve_effective_fog_density()
	var active_weather_id: String = get_active_weather_id()
	var state: Dictionary = {
		"atmosphere_tier": "Opt3_AnomalousEvent" if _anomalous_mode != AnomalousEventMode.NONE else "Opt2_Everyday",
		"condition_id": get_active_condition_id(),
		"everyday_weather": get_everyday_weather_name(),
		"weather_id": active_weather_id,
		"anomalous_mode": get_anomalous_mode_name(),
		"anomalous_active": _anomalous_mode != AnomalousEventMode.NONE,
		"anomalous_event_id": _anomalous_event_id,
		"anomalous_remaining_s": _anomalous_remaining_s,
		"day_phase01": day_phase01,
		"daylight_factor": _daylight_factor,
		"sun_direction": _sun_direction,
		"cloud_layer_visible": is_instance_valid(_cloud_layer) and _cloud_layer.visible,
		"primary_rainbow_01": _primary_rainbow,
		"secondary_rainbow_01": _secondary_rainbow,
		"aurora_strength": _aurora_strength,
		"ash_plume_strength": _ash_plume_strength,
		"star_strength": _star_strength,
		"moon_strength": _moon_strength,
		"ground_cloud_shadow_01": _ground_cloud_shadow_01,
		"ground_cloud_shadow_mult": _ground_cloud_shadow_mult,
		"volumetric_clouds_active": _sunshine_bridge != null and _sunshine_bridge.is_active(),
		"post_rain_s": _post_rain_s,
		"wind_vector": _wind_vector,
		"wind_speed_mps": _wind_vector.length(),
		"volumetric_fog_enabled": _environment.volumetric_fog_enabled if _environment != null else false,
		"volumetric_fog_density": vol_density,
		"fog_density": fog_density,
		"volumetric_fog_anisotropy": vol_aniso,
		"god_ray_energy": sun_vol_energy,
		"lantern_lift_multiplier": _lantern_lift_multiplier,
		"precip_particles_emitting": precip_emitting,
		"anomalous_particles_emitting": anom_emitting,
		"precip_particles_cast_shadow": int(_precip_particles.cast_shadow) if (_precip_particles != null and is_instance_valid(_precip_particles)) else int(GeometryInstance3D.SHADOW_CASTING_SETTING_OFF),
		"anomalous_particles_cast_shadow": int(_anomalous_particles.cast_shadow) if (_anomalous_particles != null and is_instance_valid(_anomalous_particles)) else int(GeometryInstance3D.SHADOW_CASTING_SETTING_OFF),
		"valley_mist_volume_visible": _valley_fog_volume != null and is_instance_valid(_valley_fog_volume) and _valley_fog_volume.visible,
		"uses_particle_process_material": false,
		"water_render_style": _water_render_style,
		"snow_dusting_01": _snow_dusting_01,
		"snow_cover_01": _snow_dusting_01,
		"wet_gloss_01": _wet_gloss_01,
		"wetness_01": _wet_gloss_01,
		"puddle_fill_01": _puddle_fill_01,
		"rain_intensity_01": _rain_intensity_01,
		"sky_overcast_01": _sky_overcast_01,
		"gutter_runoff_01": _gutter_runoff_01,
		"specular_response_01": _specular_response_01,
		"quality_tier": get_quality_tier(),
		"lighting_writer": SeedLightingFrame.WRITER_ID,
	}
	if active_weather_id == "ashfall":
		state["weather_curtain_id"] = ASHFALL_WEATHER_CURTAIN_ASSET_ID
	return state


func shutdown() -> Dictionary:
	if _is_shut_down:
		return {"shutdown_complete": true, "remaining_children": get_child_count()}

	SeedLightingFrame.clear_target_state(_world_env, _sun_light)
	if _sunshine_bridge != null:
		_sunshine_bridge.cleanup()
		_sunshine_bridge = null
	if is_instance_valid(_cloud_layer):
		_cloud_layer.material_override = null
		_cloud_layer.mesh = null
		_cloud_layer.free()
	_cloud_layer = null
	_cloud_material = null
	_cloud_frame_signature = ""
	_cloud_offset = Vector2.ZERO
	_last_sky_focus_xz = Vector2.ZERO
	_sky_sheltered = false
	_alpine_sky = false
	_alpine_biome_active = false
	_alpine_step_override = false
	_volcanic_biome_active = false
	_post_rain_s = 0.0
	_primary_rainbow = 0.0
	_secondary_rainbow = 0.0
	_aurora_strength = 0.0
	_ash_plume_strength = 0.0
	_star_strength = 0.0
	_moon_strength = 0.0
	_ground_cloud_shadow_01 = 0.0
	_ground_cloud_shadow_mult = 1.0
	_weather_transition_active = false
	_tr_start_lighting_frame.clear()

	_free_particle_rig(_precip_particles, _precip_process_mat, _precip_draw_mat, _precip_quad)
	_precip_particles = null
	_precip_process_mat = null
	_precip_draw_mat = null
	_precip_quad = null

	_free_particle_rig(_anomalous_particles, _anomalous_process_mat, _anomalous_draw_mat, _anomalous_quad)
	_anomalous_particles = null
	_anomalous_process_mat = null
	_anomalous_draw_mat = null
	_anomalous_quad = null

	if _valley_fog_volume != null and is_instance_valid(_valley_fog_volume):
		_valley_fog_volume.material = null
		if _valley_fog_volume.get_parent() != null:
			_valley_fog_volume.get_parent().remove_child(_valley_fog_volume)
		_valley_fog_volume.free()
	_valley_fog_volume = null
	if _valley_fog_material != null:
		_valley_fog_material.shader = null
	_valley_fog_material = null
	_native_valley_fog_material = null
	_sibling_weather_volume = null

	if _lantern_lift_light != null and is_instance_valid(_lantern_lift_light):
		if _lantern_lift_light.get_parent() != null:
			_lantern_lift_light.get_parent().remove_child(_lantern_lift_light)
		_lantern_lift_light.free()
	_lantern_lift_light = null

	if _owns_sun and _sun_light != null and is_instance_valid(_sun_light):
		if _sun_light.get_parent() != null:
			_sun_light.get_parent().remove_child(_sun_light)
		_sun_light.free()
	_sun_light = null
	_owns_sun = false

	if _owns_env and _world_env != null and is_instance_valid(_world_env):
		_world_env.environment = null
		if _world_env.get_parent() != null:
			_world_env.get_parent().remove_child(_world_env)
		_world_env.free()
	_world_env = null
	_environment = null
	_owns_env = false

	_process_shader = null
	_draw_shader = null
	_water_materials.clear()
	_waterfall_materials.clear()
	_flora_materials.clear()
	_surface_materials.clear()
	_surface_uniform_cache.clear()
	_shelter_zones.clear()
	_lantern_lights.clear()
	_lantern_base_energies.clear()
	_last_lighting_frame.clear()
	_puddle_fill_01 = 0.0
	_rain_intensity_01 = 0.0
	_gutter_runoff_01 = 0.0
	_specular_response_01 = 0.0
	_explicit_condition_id = ""
	_explicit_weather_override = false
	_weather_transition_active = false
	_weather_transition_elapsed_s = 0.0
	_weather_transition_duration_s = 0.0
	_weather_transition_blend_01 = 1.0
	_fog_bias_01 = 0.0
	_rain_darkening_01 = 0.0
	_smoothed_wind_speed_mps = 4.2
	_biome_context.clear()
	_is_shut_down = true

	return {
		"shutdown_complete": true,
		"remaining_children": get_child_count(),
	}


func _free_particle_rig(
	node: GPUParticles3D,
	proc_mat: ShaderMaterial,
	draw_mat: ShaderMaterial,
	quad: QuadMesh
) -> void:
	if node != null and is_instance_valid(node):
		node.emitting = false
		node.process_material = null
		node.material_override = null
		node.draw_pass_1 = null
		if node.get_parent() != null:
			node.get_parent().remove_child(node)
		node.free()
	if proc_mat != null:
		proc_mat.shader = null
	if draw_mat != null:
		draw_mat.shader = null
	if quad != null:
		quad.material = null


func _ensure_volumetric_and_particle_nodes() -> void:
	if not is_instance_valid(_cloud_layer):
		_create_cloud_layer()
	if _process_shader == null and ResourceLoader.exists(PARTICLE_PROCESS_SHADER_PATH):
		var res: Resource = load(PARTICLE_PROCESS_SHADER_PATH)
		if res is Shader:
			_process_shader = res as Shader
	if _draw_shader == null and ResourceLoader.exists(PARTICLE_DRAW_SHADER_PATH):
		var dres: Resource = load(PARTICLE_DRAW_SHADER_PATH)
		if dres is Shader:
			_draw_shader = dres as Shader

	if _valley_fog_volume == null or not is_instance_valid(_valley_fog_volume):
		_valley_fog_volume = FogVolume.new()
		_valley_fog_volume.name = "SeedValleyMistVolume"
		_valley_fog_volume.size = Vector3(120.0, 18.0, 120.0)
		if SeedLightingFrame.uses_native_atmosphere(_world_env):
			_native_valley_fog_material = FogMaterial.new()
			_native_valley_fog_material.density = 0.0
			_native_valley_fog_material.height_falloff = 0.32
			_native_valley_fog_material.edge_fade = 0.25
			_valley_fog_volume.shape = RenderingServer.FOG_VOLUME_SHAPE_ELLIPSOID
			_valley_fog_volume.material = _native_valley_fog_material
		elif ResourceLoader.exists(MIST_SHADER_PATH):
			var mres: Resource = load(MIST_SHADER_PATH)
			if mres is Shader:
				_valley_fog_material = ShaderMaterial.new()
				_valley_fog_material.shader = mres as Shader
				_valley_fog_volume.material = _valley_fog_material
		add_child(_valley_fog_volume)

	if _lantern_lift_light == null or not is_instance_valid(_lantern_lift_light):
		_lantern_lift_light = OmniLight3D.new()
		_lantern_lift_light.name = "SeedWarmLanternLiftFill"
		_lantern_lift_light.light_color = Color(1.0, 0.74, 0.42, 1.0)
		_lantern_lift_light.light_energy = 0.0
		_lantern_lift_light.omni_range = 24.0
		_lantern_lift_light.omni_attenuation = 1.4
		_lantern_lift_light.shadow_enabled = false
		add_child(_lantern_lift_light)

	if _precip_particles == null or not is_instance_valid(_precip_particles):
		_precip_particles = GPUParticles3D.new()
		_precip_particles.name = "SeedPrecipitationStreaks"
		_precip_particles.emitting = false
		_precip_particles.one_shot = false
		_precip_particles.amount = 320
		_precip_particles.lifetime = 1.35
		_precip_particles.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		_precip_particles.visibility_aabb = AABB(Vector3(-32.0, -24.0, -32.0), Vector3(64.0, 32.0, 64.0))
		_precip_process_mat = ShaderMaterial.new()
		_precip_process_mat.shader = _process_shader
		_precip_draw_mat = ShaderMaterial.new()
		_precip_draw_mat.shader = _draw_shader
		_precip_quad = QuadMesh.new()
		_precip_quad.size = Vector2(0.08, 0.16)
		_precip_quad.material = _precip_draw_mat
		_precip_particles.process_material = _precip_process_mat
		_precip_particles.draw_pass_1 = _precip_quad
		add_child(_precip_particles)

	if _anomalous_particles == null or not is_instance_valid(_anomalous_particles):
		_anomalous_particles = GPUParticles3D.new()
		_anomalous_particles.name = "SeedAnomalousEmberMotes"
		_anomalous_particles.emitting = false
		_anomalous_particles.one_shot = false
		_anomalous_particles.amount = 180
		_anomalous_particles.lifetime = 3.2
		_anomalous_particles.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		_anomalous_particles.visibility_aabb = AABB(Vector3(-28.0, -6.0, -28.0), Vector3(56.0, 22.0, 56.0))
		_anomalous_process_mat = ShaderMaterial.new()
		_anomalous_process_mat.shader = _process_shader
		_anomalous_draw_mat = ShaderMaterial.new()
		_anomalous_draw_mat.shader = _draw_shader
		_anomalous_quad = QuadMesh.new()
		_anomalous_quad.size = Vector2(0.14, 0.14)
		_anomalous_quad.material = _anomalous_draw_mat
		_anomalous_particles.process_material = _anomalous_process_mat
		_anomalous_particles.draw_pass_1 = _anomalous_quad
		add_child(_anomalous_particles)


func _recompute_wind_vector() -> void:
	var profile: Dictionary = _get_everyday_profile(_get_effective_everyday_weather())
	var base_speed: float = _smoothed_wind_speed_mps if _weather_transition_active else float(profile["wind_speed_mps"])
	if _anomalous_mode == AnomalousEventMode.ASH_TEMPEST:
		base_speed = maxf(base_speed, 13.5)
	elif _anomalous_mode == AnomalousEventMode.ARCANE_DUSK:
		base_speed = maxf(base_speed, 5.2)
	elif _anomalous_mode == AnomalousEventMode.BLOOD_MOON:
		base_speed = maxf(base_speed, 4.4)
	var gust: float = 1.0 + 0.14 * sin(_sim_time_s * 0.72) + 0.06 * cos(_sim_time_s * 1.91)
	_wind_speed_mps = base_speed * gust
	_wind_vector = _base_wind_dir * _wind_speed_mps


func _sync_from_authoritative_frame() -> void:
	if _world_env != null and is_instance_valid(_world_env):
		_environment = _world_env.environment
	var live_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(_world_env, _sun_light)
	if live_frame.is_empty():
		return
	_last_lighting_frame = live_frame
	day_phase01 = float(live_frame.get("day_phase01", day_phase01))
	quality_tier = str(live_frame.get("quality_tier", quality_tier)).to_lower()
	var sun_d: Dictionary = live_frame.get("sun", {}) as Dictionary
	if sun_d.has("direction") and sun_d["direction"] is Vector3:
		_sun_direction = sun_d["direction"] as Vector3
	if sun_d.has("solar_elevation_rad"):
		_solar_elevation_rad = float(sun_d["solar_elevation_rad"])
	else:
		_solar_elevation_rad = SeedLightingFrame.compute_solar_elevation_rad_from_hour(day_phase01 * 24.0)
	if sun_d.has("color") and sun_d["color"] is Color:
		_sun_color = sun_d["color"] as Color
	var metrics_d: Dictionary = live_frame.get("metrics", {}) as Dictionary
	if metrics_d.has("daylight_factor"):
		_daylight_factor = float(metrics_d["daylight_factor"])
	if metrics_d.has("lantern_lift_multiplier"):
		_lantern_lift_multiplier = float(metrics_d["lantern_lift_multiplier"])
	_sync_fog_volumes_visibility()


## Routes ALL SunLight / WorldEnvironment mutations exclusively through SeedLightingFrame.
func _apply_atmosphere_state(
	update_time: bool = true,
	update_weather: bool = true,
	update_anomalous: bool = true,
	update_tier: bool = false
) -> void:
	_ensure_volumetric_and_particle_nodes()
	if _sunshine_bridge == null:
		_sunshine_bridge = SeedSunshineCloudsBridge.new()
		_sunshine_bridge.attach_to_environment(_world_env, quality_tier)
	elif update_tier:
		_sunshine_bridge.set_quality_tier(quality_tier, _world_env)
	_recompute_wind_vector()

	var intent: Dictionary = produce_lighting_intent()
	var opts: Dictionary = {
		"update_time": update_time,
		"update_weather": update_weather,
		"update_anomalous": update_anomalous,
		"update_tier": update_tier,
		"defer_apply": defer_lighting_apply,
	}
	var apply_res: Dictionary = SeedLightingFrame.submit_producer_intent(
		"SeedAtmosphereWeatherV2",
		intent,
		_sun_light,
		_world_env,
		null,
		opts
	)

	if _world_env != null and is_instance_valid(_world_env):
		_environment = _world_env.environment

	var resolved_frame: Dictionary = apply_res.get("frame", {}) as Dictionary
	var vol_albedo: Color = Color(0.88, 0.93, 0.98, 1.0)
	if not resolved_frame.is_empty():
		_last_lighting_frame = resolved_frame.duplicate(true)
		day_phase01 = float(resolved_frame.get("day_phase01", day_phase01))
		quality_tier = str(resolved_frame.get("quality_tier", quality_tier)).to_lower()
		var sun_d: Dictionary = resolved_frame.get("sun", {}) as Dictionary
		if sun_d.has("direction") and sun_d["direction"] is Vector3:
			_sun_direction = sun_d["direction"] as Vector3
		if sun_d.has("solar_elevation_rad"):
			_solar_elevation_rad = float(sun_d["solar_elevation_rad"])
		else:
			_solar_elevation_rad = SeedLightingFrame.compute_solar_elevation_rad_from_hour(day_phase01 * 24.0)
		if sun_d.has("color") and sun_d["color"] is Color:
			_sun_color = sun_d["color"] as Color
		var metrics_d: Dictionary = resolved_frame.get("metrics", {}) as Dictionary
		_daylight_factor = float(metrics_d.get("daylight_factor", _daylight_factor))
		_lantern_lift_multiplier = float(metrics_d.get("lantern_lift_multiplier", _lantern_lift_multiplier))
		var fog_d: Dictionary = resolved_frame.get("fog", {}) as Dictionary
		vol_albedo = fog_d.get("volumetric_fog_albedo", vol_albedo) as Color

	var eff_weather: EverydayWeather = _get_effective_everyday_weather()
	var ev: Dictionary = _get_everyday_profile(eff_weather)
	var local_mist_density: float = float(ev["valley_mist_density"])
	if _weather_transition_active:
		local_mist_density = _tr_live_valley_mist
	var tod_now_h: float = fposmod(day_phase01 * 24.0, 24.0)
	var b_id_low: String = str(_biome_context.get("biome_id", "")).strip_edges().to_lower()
	var sb_id_low: String = str(_biome_context.get("sub_biome_id", "")).strip_edges().to_lower()
	var is_coastal_biome: bool = b_id_low in ["coastal_bay", "coastal_harbor", "maritime_bay"] or sb_id_low == "coastal_saltmarsh_harbor"
	var is_sylvan_biome: bool = b_id_low in ["silverwoods", "sylvan_grove", "whispering_forest", "emerald_forest"] or sb_id_low in ["birch_sunlit_grove", "ancient_dense_pinewood", "mistfen_willow_mire"]
	if eff_weather == EverydayWeather.CLEAR and tod_now_h >= 5.5 and tod_now_h <= 9.0:
		# Subtle morning valley mist during golden dawn (extra sylvan dawn haze in forest groves)
		var dawn_mist_w: float = 1.0 - clampf(absf(tod_now_h - 7.0) / 1.8, 0.0, 1.0)
		var dawn_peak: float = 0.095 if is_sylvan_biome else 0.075
		local_mist_density = maxf(local_mist_density, lerpf(0.03, dawn_peak, dawn_mist_w))
	if is_coastal_biome and eff_weather in [EverydayWeather.CLEAR, EverydayWeather.OVERCAST, EverydayWeather.VALLEY_MIST]:
		local_mist_density = maxf(local_mist_density, 0.055 if eff_weather == EverydayWeather.CLEAR else 0.095)
	elif _alpine_biome_active and eff_weather == EverydayWeather.CLEAR:
		local_mist_density *= 0.55
	if _anomalous_mode != AnomalousEventMode.NONE:
		var an: Dictionary = _get_anomalous_fx_profile(_anomalous_mode)
		local_mist_density = maxf(local_mist_density, float(an["valley_mist_density"]))

	if _native_valley_fog_material != null:
		if eff_weather == EverydayWeather.ASHFALL:
			_native_valley_fog_material.density = clampf(float(ASHFALL_ATMOSPHERE_PROFILE["fog_density"]), 0.0, 0.054)
			_native_valley_fog_material.height_falloff = float(ASHFALL_ATMOSPHERE_PROFILE["vol_fog_height_falloff"])
			_native_valley_fog_material.emission = ASHFALL_ATMOSPHERE_PROFILE["vol_fog_emission"] as Color
		else:
			_native_valley_fog_material.density = clampf(local_mist_density * 0.22, 0.0, 0.054)
			_native_valley_fog_material.height_falloff = 0.32
			_native_valley_fog_material.emission = Color(0.0, 0.0, 0.0, 1.0)
		_native_valley_fog_material.albedo = vol_albedo
	elif _valley_fog_material != null:
		_valley_fog_material.set_shader_parameter("mist_density", clampf(local_mist_density, 0.0, 0.45))
		_valley_fog_material.set_shader_parameter("mist_albedo", vol_albedo)
		_valley_fog_material.set_shader_parameter("wind_vector", _wind_vector)
	_sync_fog_volumes_visibility(local_mist_density)

	_apply_lantern_lift()
	_configure_precipitation_particles()
	_configure_anomalous_particles()
	_sync_downstream_materials()


func _is_single_pass_compositor_active_on_env() -> bool:
	if _world_env == null or not is_instance_valid(_world_env) or _world_env.compositor == null:
		return false
	for eff: CompositorEffect in _world_env.compositor.compositor_effects:
		if eff != null and eff.enabled and eff.has_method("is_single_pass_active"):
			if bool(eff.call("is_single_pass_active")):
				return true
	return false


func _compute_fog_volume_effective_density(fv: FogVolume, raw_mist_override: float = -1.0) -> float:
	if fv == null or not is_instance_valid(fv):
		return 0.0
	if _environment != null and not _environment.volumetric_fog_enabled:
		return 0.0
	var mat: Material = fv.material
	if mat == null:
		return 0.0
	if mat is FogMaterial:
		return maxf(0.0, (mat as FogMaterial).density)
	if mat is ShaderMaterial:
		var sm: ShaderMaterial = mat as ShaderMaterial
		var raw_d: float = clampf(raw_mist_override, 0.0, 1.0) if raw_mist_override >= 0.0 else 0.0
		if raw_mist_override < 0.0:
			var md_v: Variant = sm.get_shader_parameter("mist_density")
			if typeof(md_v) == TYPE_FLOAT or typeof(md_v) == TYPE_INT:
				raw_d = clampf(float(md_v), 0.0, 1.0)
			else:
				raw_d = 0.08
		var sp_v: Variant = sm.get_shader_parameter("single_pass_compositor_active")
		var sp_active: bool = (bool(sp_v) if typeof(sp_v) == TYPE_BOOL else false) or _is_single_pass_compositor_active_on_env()
		var comp_scale: float = 0.0
		var cs_v: Variant = sm.get_shader_parameter("compositor_mist_scale")
		if typeof(cs_v) == TYPE_FLOAT or typeof(cs_v) == TYPE_INT:
			comp_scale = clampf(float(cs_v), 0.0, 1.0)
		var ambient_gate: float = comp_scale if sp_active else 1.0
		var eff_ambient: float = raw_d * ambient_gate
		var door_ex: float = 0.0
		var door_v: Variant = sm.get_shader_parameter("doorway_exchange_01")
		if typeof(door_v) == TYPE_FLOAT or typeof(door_v) == TYPE_INT:
			door_ex = maxf(0.0, float(door_v))
		var plume_d: float = 0.0
		var plume_v: Variant = sm.get_shader_parameter("plume_density")
		if typeof(plume_v) == TYPE_FLOAT or typeof(plume_v) == TYPE_INT:
			plume_d = maxf(0.0, float(plume_v))
		return maxf(eff_ambient, maxf(raw_d * door_ex, plume_d))
	return 0.0


## Hides SeedValleyMistVolume (and any suppressed sibling/child FogVolume) whenever effective
## mist density is <= MIST_VISIBILITY_DENSITY_EPSILON so Forward+ skips wasted 3D FBM froxels.
func _sync_fog_volumes_visibility(valley_mist_density: float = -1.0) -> void:
	if _valley_fog_volume != null and is_instance_valid(_valley_fog_volume):
		var eff_v: float = _compute_fog_volume_effective_density(_valley_fog_volume, valley_mist_density)
		_valley_fog_volume.visible = (eff_v > MIST_VISIBILITY_DENSITY_EPSILON)
		if _native_valley_fog_material != null and _sky_sheltered:
			_valley_fog_volume.visible = false

	for ch: Node in get_children():
		if ch is FogVolume and ch != _valley_fog_volume:
			var cfv: FogVolume = ch as FogVolume
			cfv.visible = (_compute_fog_volume_effective_density(cfv) > MIST_VISIBILITY_DENSITY_EPSILON)

	if _sibling_weather_volume == null or not is_instance_valid(_sibling_weather_volume):
		var parent_n: Node = get_parent()
		if parent_n != null and is_instance_valid(parent_n):
			_sibling_weather_volume = parent_n.get_node_or_null("WeatherVolumeController")
	if _sibling_weather_volume != null and is_instance_valid(_sibling_weather_volume) and _sibling_weather_volume.has_method("get_mist_volume"):
		var sib_fv_v: Variant = _sibling_weather_volume.call("get_mist_volume")
		if sib_fv_v is FogVolume and is_instance_valid(sib_fv_v):
			var sib_fv: FogVolume = sib_fv_v as FogVolume
			sib_fv.visible = (_compute_fog_volume_effective_density(sib_fv) > MIST_VISIBILITY_DENSITY_EPSILON)


func _apply_lantern_lift() -> void:
	for light: OmniLight3D in _lantern_lights:
		if light != null and is_instance_valid(light):
			var base_e: float = float(_lantern_base_energies.get(light.get_instance_id(), 1.2))
			light.light_energy = base_e * _lantern_lift_multiplier

	if _lantern_lift_light != null and is_instance_valid(_lantern_lift_light):
		if _anomalous_mode != AnomalousEventMode.NONE:
			_lantern_lift_light.light_energy = 1.35 * (_lantern_lift_multiplier - 0.55)
			_lantern_lift_light.light_color = Color(1.0, 0.76, 0.44, 1.0) if _anomalous_mode != AnomalousEventMode.ARCANE_DUSK else Color(1.0, 0.82, 0.56, 1.0)
		else:
			_lantern_lift_light.light_energy = lerpf(0.78, 0.0, _daylight_factor)


func _configure_precipitation_particles() -> void:
	if _precip_particles == null or not is_instance_valid(_precip_particles):
		return
	var eff_weather: EverydayWeather = _get_effective_everyday_weather()
	var active: bool = (
		eff_weather == EverydayWeather.RAIN
		or eff_weather == EverydayWeather.STORM
		or eff_weather == EverydayWeather.SNOW
		or eff_weather == EverydayWeather.ASHFALL
	)
	_precip_particles.emitting = active
	if not active or _precip_process_mat == null or _precip_draw_mat == null:
		return

	if eff_weather == EverydayWeather.ASHFALL:
		var ash_pale: Color = ASHFALL_ATMOSPHERE_PROFILE["ash_color_pale"] as Color
		var ash_char: Color = ASHFALL_ATMOSPHERE_PROFILE["ash_color_char"] as Color
		_precip_particles.amount = 420
		_precip_particles.lifetime = 4.2
		_precip_process_mat.set_shader_parameter("emit_direction", Vector3(0.74, -0.58, 0.35).normalized())
		_precip_process_mat.set_shader_parameter("spread_rad", deg_to_rad(38.0))
		_precip_process_mat.set_shader_parameter("initial_velocity_min", 0.95)
		_precip_process_mat.set_shader_parameter("initial_velocity_max", 2.85)
		_precip_process_mat.set_shader_parameter("gravity", Vector3(0.38, -0.52, 0.22))
		_precip_process_mat.set_shader_parameter("wind_velocity", _wind_vector * 0.62)
		_precip_process_mat.set_shader_parameter("drag", 1.5)
		_precip_process_mat.set_shader_parameter("spawn_radius", 5.5)
		_precip_process_mat.set_shader_parameter("scale_min", 0.05)
		_precip_process_mat.set_shader_parameter("scale_max", 0.13)
		_precip_process_mat.set_shader_parameter("base_color", Color(ash_pale.r, ash_pale.g, ash_pale.b, 0.88))
		_precip_draw_mat.set_shader_parameter("velocity_stretch", 0.12)
		_precip_draw_mat.set_shader_parameter("max_stretch", 1.6)
		_precip_draw_mat.set_shader_parameter("color_start", Color(ash_pale.r, ash_pale.g, ash_pale.b, 0.88))
		_precip_draw_mat.set_shader_parameter("color_end", Color(ash_char.r, ash_char.g, ash_char.b, 0.0))
		_precip_draw_mat.set_shader_parameter("emission_energy", 0.14)
	elif eff_weather == EverydayWeather.SNOW:
		_precip_particles.amount = 360
		_precip_particles.lifetime = 3.6
		_precip_process_mat.set_shader_parameter("emit_direction", Vector3(0.0, -1.0, 0.0))
		_precip_process_mat.set_shader_parameter("spread_rad", 0.55)
		_precip_process_mat.set_shader_parameter("initial_velocity_min", 0.9)
		_precip_process_mat.set_shader_parameter("initial_velocity_max", 2.1)
		_precip_process_mat.set_shader_parameter("gravity", Vector3(0.0, -1.1, 0.0))
		_precip_process_mat.set_shader_parameter("wind_velocity", _wind_vector * 0.65)
		_precip_process_mat.set_shader_parameter("drag", 1.8)
		_precip_process_mat.set_shader_parameter("spawn_radius", 4.0)
		_precip_process_mat.set_shader_parameter("scale_min", 0.14)
		_precip_process_mat.set_shader_parameter("scale_max", 0.28)
		_precip_process_mat.set_shader_parameter("base_color", Color(0.92, 0.96, 1.0, 0.86))
		_precip_draw_mat.set_shader_parameter("velocity_stretch", 0.08)
		_precip_draw_mat.set_shader_parameter("max_stretch", 1.4)
		_precip_draw_mat.set_shader_parameter("color_start", Color(0.94, 0.97, 1.0, 0.85))
		_precip_draw_mat.set_shader_parameter("color_end", Color(0.84, 0.90, 0.98, 0.0))
		_precip_draw_mat.set_shader_parameter("emission_energy", 0.08)
	else:
		var is_storm: bool = eff_weather == EverydayWeather.STORM
		_precip_particles.amount = 640 if is_storm else 380
		_precip_particles.lifetime = 0.95 if is_storm else 1.25
		_precip_process_mat.set_shader_parameter("emit_direction", (Vector3(0.0, -1.0, 0.0) + _base_wind_dir * (0.42 if is_storm else 0.18)).normalized())
		_precip_process_mat.set_shader_parameter("spread_rad", 0.16)
		_precip_process_mat.set_shader_parameter("initial_velocity_min", 13.5 if is_storm else 9.5)
		_precip_process_mat.set_shader_parameter("initial_velocity_max", 18.5 if is_storm else 13.0)
		_precip_process_mat.set_shader_parameter("gravity", Vector3(0.0, -16.0, 0.0))
		_precip_process_mat.set_shader_parameter("wind_velocity", _wind_vector * 0.85)
		_precip_process_mat.set_shader_parameter("drag", 0.45)
		_precip_process_mat.set_shader_parameter("spawn_radius", 4.0)
		_precip_process_mat.set_shader_parameter("scale_min", 0.08)
		_precip_process_mat.set_shader_parameter("scale_max", 0.16)
		_precip_process_mat.set_shader_parameter("base_color", Color(0.76, 0.86, 0.96, 0.72))
		_precip_draw_mat.set_shader_parameter("velocity_stretch", 0.92 if is_storm else 0.78)
		_precip_draw_mat.set_shader_parameter("max_stretch", 6.5)
		_precip_draw_mat.set_shader_parameter("color_start", Color(0.78, 0.88, 0.98, 0.68))
		_precip_draw_mat.set_shader_parameter("color_end", Color(0.62, 0.74, 0.88, 0.0))
		_precip_draw_mat.set_shader_parameter("emission_energy", 0.04 * _daylight_factor)


func _configure_anomalous_particles() -> void:
	if _anomalous_particles == null or not is_instance_valid(_anomalous_particles):
		return
	var active: bool = _anomalous_mode != AnomalousEventMode.NONE
	_anomalous_particles.emitting = active
	if not active or _anomalous_process_mat == null or _anomalous_draw_mat == null:
		return

	var an: Dictionary = _get_anomalous_fx_profile(_anomalous_mode)
	var col_start: Color = an["mote_color_start"] as Color
	var col_end: Color = an["mote_color_end"] as Color
	var is_ash: bool = _anomalous_mode == AnomalousEventMode.ASH_TEMPEST

	_anomalous_particles.amount = 280 if is_ash else 170
	_anomalous_particles.lifetime = 2.6 if is_ash else 3.8
	_anomalous_process_mat.set_shader_parameter("emit_direction", Vector3(0.0, 0.55 if not is_ash else 0.25, 0.0) + _base_wind_dir * (0.75 if is_ash else 0.25))
	_anomalous_process_mat.set_shader_parameter("spread_rad", 1.15)
	_anomalous_process_mat.set_shader_parameter("initial_velocity_min", 1.6 if is_ash else 0.45)
	_anomalous_process_mat.set_shader_parameter("initial_velocity_max", 4.4 if is_ash else 1.25)
	_anomalous_process_mat.set_shader_parameter("gravity", Vector3(0.0, -0.45 if is_ash else 0.28, 0.0))
	_anomalous_process_mat.set_shader_parameter("wind_velocity", _wind_vector * (0.72 if is_ash else 0.30))
	_anomalous_process_mat.set_shader_parameter("drag", 1.1)
	_anomalous_process_mat.set_shader_parameter("spawn_radius", 4.0)
	_anomalous_process_mat.set_shader_parameter("scale_min", 0.12)
	_anomalous_process_mat.set_shader_parameter("scale_max", 0.26)
	_anomalous_process_mat.set_shader_parameter("base_color", col_start)

	_anomalous_draw_mat.set_shader_parameter("velocity_stretch", 0.35 if is_ash else 0.12)
	_anomalous_draw_mat.set_shader_parameter("max_stretch", 3.0)
	_anomalous_draw_mat.set_shader_parameter("color_start", col_start)
	_anomalous_draw_mat.set_shader_parameter("color_end", col_end)
	_anomalous_draw_mat.set_shader_parameter("emission_energy", float(an["mote_emission_energy"]))


## Far-plane sky geometry, drawn before transparent water/particles.
## Includes Layer 20 (world sky) + Layer 2 so planar water reflections (0x00003) reflect live clouds and cosmos.
func _create_cloud_layer() -> void:
	var quad := QuadMesh.new()
	quad.size = Vector2(2.0, 2.0)
	_cloud_material = ShaderMaterial.new()
	_cloud_material.shader = preload("res://shaders/seed_clouds.gdshader")
	_cloud_material.render_priority = Material.RENDER_PRIORITY_MIN
	_cloud_material.set_shader_parameter("far_plane_layer", true)
	# The camera sees up to 24 steps of two noise fields per pixel. Bake the
	# weather-independent octaves once on attach, never per tick or tier switch.
	# Use domain-warped Simplex Smooth noise (zero square-grid Value noise artifacts!).
	var field := FastNoiseLite.new()
	field.seed = 17381
	field.noise_type = FastNoiseLite.TYPE_SIMPLEX_SMOOTH
	field.frequency = 1.0 / 18.0
	field.fractal_type = FastNoiseLite.FRACTAL_FBM
	field.fractal_octaves = 4
	field.fractal_lacunarity = 2.04
	field.fractal_gain = 0.49
	field.domain_warp_enabled = true
	field.domain_warp_type = FastNoiseLite.DOMAIN_WARP_SIMPLEX
	field.domain_warp_amplitude = 14.0
	field.domain_warp_frequency = 0.035
	field.domain_warp_fractal_octaves = 3
	var cloud_map := field.get_seamless_image(256, 256, false, false, 0.15, true)
	cloud_map.generate_mipmaps()
	_cloud_material.set_shader_parameter("cloud_density_map", ImageTexture.create_from_image(cloud_map))
	_cloud_layer = MeshInstance3D.new()
	_cloud_layer.name = "SeedWeatherSky"
	_cloud_layer.mesh = quad
	_cloud_layer.material_override = _cloud_material
	_cloud_layer.layers = SKY_LAYER_MASK
	_cloud_layer.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_cloud_layer.gi_mode = GeometryInstance3D.GI_MODE_DISABLED
	_cloud_layer.ignore_occlusion_culling = true
	_cloud_layer.extra_cull_margin = 16384.0
	add_child(_cloud_layer)


func _resolve_effective_cloud_cover() -> float:
	if not _last_lighting_frame.is_empty():
		var intent_d: Dictionary = _last_lighting_frame.get("intent", {}) as Dictionary
		if intent_d.has("cloud_cover"):
			return clampf(float(intent_d["cloud_cover"]), 0.0, 1.0)
	var ev: Dictionary = _get_everyday_profile(_get_effective_everyday_weather())
	return clampf(float(ev["cloud_cover"]), 0.0, 1.0)


func _compute_rain_darkening(weather_id: String) -> float:
	if weather_id in ["storm", "ash_storm"]:
		return 0.88
	if weather_id == "ashfall":
		return 0.68
	if weather_id == "rain":
		return 0.52
	if weather_id == "overcast":
		return 0.18
	return 0.0


func _sync_cloud_layer(dt_s: float = 0.0) -> void:
	if _cloud_material == null or _last_lighting_frame.is_empty():
		return
	var frame: Dictionary = _last_lighting_frame
	var intent: Dictionary = frame["intent"] as Dictionary
	var sun: Dictionary = frame["sun"] as Dictionary
	var budget: Dictionary = frame["cloud_budget"] as Dictionary
	var signature: String = str(frame.get("effective_signature", frame["frame_signature"]))
	if signature != _cloud_frame_signature:
		SeedLightingFrame.sync_cloud_lighting(_cloud_material, frame)
		_cloud_frame_signature = signature
	var indoor: bool = _sky_sheltered or bool(intent.get("is_indoors", false))
	var anomalous: bool = bool(intent.get("anomalous_active", false))
	var cover: float = float(intent["cloud_cover"])
	var weather_id: String = str(intent["weather_id"])
	var solar: float = float(sun["solar_elevation_rad"])
	var high_detail: bool = int(budget["cloud_shadow_quality"]) >= 2
	var droplets: float = 0.0
	if weather_id == "rain" and everyday_weather == EverydayWeather.RAIN:
		droplets = 1.0
	elif weather_id == "clear":
		droplets = smoothstep(0.0, AtmosphereController.POST_RAIN_SUNBREAK_SEC, _post_rain_s)
	var direct: float = maxf(0.0, sin(solar)) * clampf(float(sun["energy"]) / 2.0, 0.0, 1.0)
	var measured: Dictionary = intent.get("measured_optics", {}) as Dictionary
	if not measured.is_empty():
		direct = float(measured.get("solar_intensity_01", 0.0))
		droplets = float(measured.get("droplets_01", 0.0))
	_primary_rainbow = AtmosphereController.resolve_primary_rainbow(solar, direct, cover, droplets, indoor or anomalous)
	_secondary_rainbow = _primary_rainbow * AtmosphereController.SECONDARY_RAINBOW_OPACITY_SCALE if high_detail else 0.0

	var rain_dark: float = _rain_darkening_01 if _weather_transition_active else _compute_rain_darkening(weather_id)
	var sky_export: Dictionary = SeedLightingFrame.build_sky_cloud_export_state(frame, {
		"weather_id": weather_id,
		"cloud_cover": cover,
		"wind_offset": _cloud_offset,
		"rain_darkening": rain_dark,
		"moon_phase": _moon_phase,
		"alpine": _alpine_sky,
		"volcanic": _volcanic_biome_active,
		"is_indoors": indoor,
		"focus_xz": _last_sky_focus_xz,
		"biome_id": str(_biome_context.get("biome_id", "")),
		"sub_biome_id": str(_biome_context.get("sub_biome_id", "")),
		"belt_id": str(_biome_context.get("belt_id", "")),
		"elevation_m": float(_biome_context.get("elevation_m", 0.0)),
	})
	_aurora_strength = float(sky_export["aurora_strength"])
	_ash_plume_strength = float(sky_export["ash_plume_strength"])
	_star_strength = float(sky_export["star_strength"])
	_moon_strength = float(sky_export["moon_strength"])
	_ground_cloud_shadow_01 = float(sky_export["ground_cloud_shadow_01"])
	_ground_cloud_shadow_mult = float(sky_export["ground_cloud_shadow_mult"])

	var volumetric_active: bool = false
	if _sunshine_bridge != null:
		_sunshine_bridge.sync_from_lighting_frame(frame, sky_export, dt_s)
		volumetric_active = _sunshine_bridge.is_active()

	# Publish zero optical strengths on entry, then skip redundant indoor writes.
	if indoor and not _cloud_layer.visible:
		return
	_cloud_layer.visible = not indoor
	_cloud_material.set_shader_parameter("cloud_cover", cover)
	_cloud_material.set_shader_parameter("cirrus_cover", float(sky_export["cirrus_cover"]))
	_cloud_material.set_shader_parameter("cloud_density_scale", float(sky_export["cloud_density"]))
	_cloud_material.set_shader_parameter("cloud_tint", sky_export["cloud_tint"])
	_cloud_material.set_shader_parameter("volumetric_clouds_active", volumetric_active)
	_cloud_material.set_shader_parameter("wind_offset", _cloud_offset)
	_cloud_material.set_shader_parameter("wind_direction", _base_wind_dir)
	_cloud_material.set_shader_parameter("time_sec", _sim_time_s)
	_cloud_material.set_shader_parameter("rain_darkening", rain_dark)
	_cloud_material.set_shader_parameter("primary_rainbow_strength", _primary_rainbow)
	_cloud_material.set_shader_parameter("secondary_rainbow_strength", _secondary_rainbow)
	_cloud_material.set_shader_parameter("aurora_strength", _aurora_strength)
	_cloud_material.set_shader_parameter("ash_plume_strength", _ash_plume_strength)
	_cloud_material.set_shader_parameter("ash_plume_direction", sky_export["ash_plume_dir"])
	_cloud_material.set_shader_parameter("moon_direction", sky_export["moon_dir"])
	_cloud_material.set_shader_parameter("secondary_moon_direction", sky_export["secondary_moon_dir"])
	_cloud_material.set_shader_parameter("moon_phase", float(sky_export["moon_phase"]))
	_cloud_material.set_shader_parameter("moon_strength", _moon_strength)
	_cloud_material.set_shader_parameter("star_strength", _star_strength)


func _sync_downstream_materials(dt_s: float = 0.0) -> void:
	_sync_cloud_layer(dt_s)
	for mat: ShaderMaterial in _water_materials:
		if mat != null:
			_push_water_uniforms(mat)
	for wmat: ShaderMaterial in _waterfall_materials:
		if wmat != null:
			_push_waterfall_uniforms(wmat)
	for fmat: ShaderMaterial in _flora_materials:
		if fmat != null:
			_push_flora_uniforms(fmat)
	for smat: ShaderMaterial in _surface_materials:
		if smat != null:
			_push_surface_uniforms(smat)


func _target_rain_intensity(mode: EverydayWeather) -> float:
	match mode:
		EverydayWeather.RAIN:
			return 0.85
		EverydayWeather.STORM:
			return 1.0
		_:
			return 0.0


func _recompute_hydrology_metrics() -> void:
	_gutter_runoff_01 = clampf(_rain_intensity_01 * 0.85 + _puddle_fill_01 * 0.22, 0.0, 1.0)
	_specular_response_01 = clampf(_wet_gloss_01 * 0.72 + _puddle_fill_01 * 0.28, 0.0, 1.0)


func _resolve_effective_fog_density() -> float:
	if _environment != null:
		if _environment.volumetric_fog_enabled and _environment.volumetric_fog_density > 0.0:
			return _environment.volumetric_fog_density
		if _environment.fog_enabled and _environment.fog_density > 0.0:
			return _environment.fog_density
	var ev: Dictionary = _get_everyday_profile(_get_effective_everyday_weather())
	return clampf(0.0018 + float(ev["fog_bias"]) * 0.012, 0.0012, 0.032)


func _cache_surface_uniforms(mat: ShaderMaterial) -> void:
	if mat == null or mat.shader == null:
		return
	var sid := mat.shader.get_instance_id()
	if _surface_uniform_cache.has(sid):
		return
	var names: Dictionary = {}
	for entry: Variant in mat.shader.get_shader_uniform_list():
		if entry is Dictionary and entry.has("name"):
			names[str(entry["name"])] = true
	_surface_uniform_cache[sid] = names


func _push_surface_uniforms(mat: ShaderMaterial) -> void:
	if mat == null or mat.shader == null:
		return
	var sid := mat.shader.get_instance_id()
	if not _surface_uniform_cache.has(sid):
		_cache_surface_uniforms(mat)
	var names: Dictionary = _surface_uniform_cache.get(sid, {})
	if names.has("wetness_global"):
		mat.set_shader_parameter("wetness_global", _wet_gloss_01)
	if names.has("wetness_factor"):
		mat.set_shader_parameter("wetness_factor", _wet_gloss_01)
	if names.has("wetness_01"):
		mat.set_shader_parameter("wetness_01", _wet_gloss_01)
	if names.has("puddle_fill_01"):
		mat.set_shader_parameter("puddle_fill_01", _puddle_fill_01)
	if names.has("rain_intensity_01"):
		mat.set_shader_parameter("rain_intensity_01", _rain_intensity_01)
	if names.has("snow_cover_01"):
		mat.set_shader_parameter("snow_cover_01", _snow_dusting_01)
	if names.has("daylight_factor"):
		mat.set_shader_parameter("daylight_factor", _daylight_factor)
	if names.has("cloud_shadow_factor"):
		mat.set_shader_parameter("cloud_shadow_factor", _ground_cloud_shadow_mult)
	if names.has("cloud_shadow_strength"):
		mat.set_shader_parameter("cloud_shadow_strength", _ground_cloud_shadow_01)
	if names.has("cloud_wind_offset"):
		mat.set_shader_parameter("cloud_wind_offset", _cloud_offset)


func _push_water_uniforms(mat: ShaderMaterial) -> void:
	mat.set_shader_parameter("render_style", _water_render_style)
	mat.set_shader_parameter("sim_time", _sim_time_s)
	mat.set_shader_parameter("wind_dir_xz", Vector2(_base_wind_dir.x, _base_wind_dir.z))
	mat.set_shader_parameter("wind_speed_mps", _wind_speed_mps)
	mat.set_shader_parameter("daylight_factor", _daylight_factor)
	mat.set_shader_parameter("sun_color", _sun_color)


func _push_waterfall_uniforms(mat: ShaderMaterial) -> void:
	mat.set_shader_parameter("render_style", _water_render_style)
	mat.set_shader_parameter("sim_time", _sim_time_s)
	mat.set_shader_parameter("daylight_factor", _daylight_factor)


func _push_flora_uniforms(mat: ShaderMaterial) -> void:
	mat.set_shader_parameter("world_wind_vector", _wind_vector)
	mat.set_shader_parameter("sim_time", _sim_time_s)
	mat.set_shader_parameter("daylight_factor", _daylight_factor)
	mat.set_shader_parameter("snow_dusting_01", _snow_dusting_01)
	mat.set_shader_parameter("wet_gloss_01", _wet_gloss_01)
	if _anomalous_mode != AnomalousEventMode.NONE:
		var an: Dictionary = _get_anomalous_fx_profile(_anomalous_mode)
		mat.set_shader_parameter("anomalous_tint", an["flora_tint"] as Color)
	else:
		mat.set_shader_parameter("anomalous_tint", Color(1.0, 1.0, 1.0, 0.0))


func _parse_everyday_weather(weather: Variant) -> EverydayWeather:
	if weather is int:
		var idx: int = int(weather)
		if idx >= 0 and idx <= 6:
			return idx as EverydayWeather
		return EverydayWeather.CLEAR
	if weather is String:
		var key: String = String(weather).strip_edges().to_lower()
		match key:
			"overcast", "cloudy":
				return EverydayWeather.OVERCAST
			"rain", "drizzle":
				return EverydayWeather.RAIN
			"storm", "thunderstorm", "gale":
				return EverydayWeather.STORM
			"snow", "blizzard":
				return EverydayWeather.SNOW
			"valleymist", "valley_mist", "mist", "fog":
				return EverydayWeather.VALLEY_MIST
			"ashfall", "ash", "volcanic_ashfall", "volcanic_cinder_ashfall":
				return EverydayWeather.ASHFALL
			_:
				return EverydayWeather.CLEAR
	return EverydayWeather.CLEAR


func _parse_anomalous_mode(mode: Variant) -> AnomalousEventMode:
	if mode is int:
		var idx: int = int(mode)
		if idx >= 0 and idx <= 3:
			return idx as AnomalousEventMode
		return AnomalousEventMode.NONE
	if mode is String:
		var key: String = String(mode).strip_edges().to_lower()
		match key:
			"arcanedusk", "arcane_dusk":
				return AnomalousEventMode.ARCANE_DUSK
			"bloodmoon", "blood_moon":
				return AnomalousEventMode.BLOOD_MOON
			"ashtempest", "ash_tempest", "ashstorm", "ash_storm":
				return AnomalousEventMode.ASH_TEMPEST
			_:
				return AnomalousEventMode.NONE
	return AnomalousEventMode.NONE


func _everyday_weather_to_id(mode: EverydayWeather) -> String:
	match mode:
		EverydayWeather.OVERCAST:
			return "overcast"
		EverydayWeather.RAIN:
			return "rain"
		EverydayWeather.STORM:
			return "storm"
		EverydayWeather.SNOW:
			return "snow"
		EverydayWeather.VALLEY_MIST:
			return "valley_mist"
		EverydayWeather.ASHFALL:
			return "ashfall"
		_:
			return "clear"


func _anomalous_mode_to_id(mode: AnomalousEventMode) -> String:
	match mode:
		AnomalousEventMode.ARCANE_DUSK:
			return "arcane_dusk"
		AnomalousEventMode.BLOOD_MOON:
			return "blood_moon"
		AnomalousEventMode.ASH_TEMPEST:
			return "ash_tempest"
		_:
			return "none"


func _target_puddle_fill(mode: EverydayWeather) -> float:
	match mode:
		EverydayWeather.STORM:
			return 0.90
		EverydayWeather.RAIN:
			return 0.76
		_:
			return 0.0


func _get_everyday_profile(mode: EverydayWeather) -> Dictionary:
	match mode:
		EverydayWeather.OVERCAST:
			return {
				"wind_speed_mps": 5.4,
				"valley_mist_density": 0.06,
				"cloud_cover": 0.72,
				"fog_bias": 0.20,
				"wetness_target": 0.10,
			}
		EverydayWeather.RAIN:
			return {
				"wind_speed_mps": 7.8,
				"valley_mist_density": 0.11,
				"cloud_cover": 0.85,
				"fog_bias": 0.30,
				"wetness_target": 0.85,
			}
		EverydayWeather.STORM:
			return {
				"wind_speed_mps": 13.2,
				"valley_mist_density": 0.14,
				"cloud_cover": 0.94,
				"fog_bias": 0.40,
				"wetness_target": 0.95,
			}
		EverydayWeather.SNOW:
			return {
				"wind_speed_mps": 6.2,
				"valley_mist_density": 0.10,
				"cloud_cover": 0.78,
				"fog_bias": 0.28,
				"wetness_target": 0.25,
			}
		EverydayWeather.VALLEY_MIST:
			return {
				"wind_speed_mps": 2.4,
				"valley_mist_density": 0.24,
				"cloud_cover": 0.48,
				"fog_bias": 0.35,
				"wetness_target": 0.35,
			}
		EverydayWeather.ASHFALL:
			return {
				"wind_speed_mps": float(ASHFALL_ATMOSPHERE_PROFILE["wind_drift_mps"]),
				"valley_mist_density": 0.16,
				"cloud_cover": 0.86,
				"fog_bias": 0.52,
				"wetness_target": 0.0,
			}
		_:
			return {
				"wind_speed_mps": 4.2,
				"valley_mist_density": 0.03,
				"cloud_cover": 0.38,
				"fog_bias": 0.0,
				"wetness_target": 0.0,
			}


func _get_anomalous_fx_profile(mode: AnomalousEventMode) -> Dictionary:
	match mode:
		AnomalousEventMode.ARCANE_DUSK:
			return {
				"valley_mist_density": 0.14,
				"mote_color_start": Color(0.64, 0.86, 1.0, 0.92),
				"mote_color_end": Color(0.58, 0.34, 0.96, 0.0),
				"mote_emission_energy": 2.2,
				"flora_tint": Color(0.86, 0.84, 1.08, 0.28),
			}
		AnomalousEventMode.BLOOD_MOON:
			return {
				"valley_mist_density": 0.13,
				"mote_color_start": Color(1.0, 0.54, 0.34, 0.92),
				"mote_color_end": Color(0.72, 0.12, 0.14, 0.0),
				"mote_emission_energy": 2.0,
				"flora_tint": Color(1.08, 0.78, 0.76, 0.30),
			}
		_:
			return {
				"valley_mist_density": 0.18,
				"mote_color_start": Color(1.0, 0.72, 0.28, 0.96),
				"mote_color_end": Color(0.84, 0.24, 0.06, 0.0),
				"mote_emission_energy": 2.6,
				"flora_tint": Color(1.05, 0.88, 0.74, 0.26),
			}
