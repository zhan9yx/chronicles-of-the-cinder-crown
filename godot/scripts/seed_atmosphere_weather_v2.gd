class_name SeedAtmosphereWeatherV2
extends Node3D

## WP-V02-E: Everyday Opt 2 Atmosphere + Rare Anomalous Opt 3 Event Weather Controller.
##
## Architecture:
## - Everyday default weather states (`CLEAR`, `OVERCAST`, `RAIN`, `STORM`, `SNOW`,
##   `VALLEY_MIST`) run in crisp Opt 2 volumetric atmosphere using Godot 4.7
##   `VolumetricFog`, local valley `FogVolume` (`seed_mist.gdshader`), and true 3D
##   velocity-stretched `GPUParticles3D` streaks (ZERO flat weather-curtain strips and
##   ZERO `ParticleProcessMaterial` RID leaks).
## - Rare Anomalous Event Modes (`ARCANE_DUSK`, `BLOOD_MOON`, `ASH_TEMPEST` — Opt 3)
##   are strictly gated behind explicit world-event triggers (`trigger_anomalous_event`)
##   and never activate as default day weather. Tuned for balanced contrast (bounded fog
##   density, never muddy grey), warm lantern point-light lift, subtle forward-scattered
##   god-ray shafts, and drifting ember / mana-mote GPU particles.
## - Broadcasts live wind vector, daylight factor, sun direction/color, and Opt 1 / Opt 2
##   water render style toggles to registered water, waterfall, and 3D-tilted flora shaders.

enum EverydayWeather {
	CLEAR = 0,
	OVERCAST = 1,
	RAIN = 2,
	STORM = 3,
	SNOW = 4,
	VALLEY_MIST = 5,
}

enum AnomalousEventMode {
	NONE = 0,
	ARCANE_DUSK = 1,
	BLOOD_MOON = 2,
	ASH_TEMPEST = 3,
}

const WATER_STYLE_OPTICAL_CAUSTIC: int = 0 # Opt 2
const WATER_STYLE_STEPPED_VOXEL: int = 1   # Opt 1

const PARTICLE_PROCESS_SHADER_PATH: String = "res://shaders/seed_particles.gdshader"
const PARTICLE_DRAW_SHADER_PATH: String = "res://shaders/seed_soft_particle.gdshader"
const MIST_SHADER_PATH: String = "res://shaders/seed_mist.gdshader"

@export_range(0.0, 1.0, 0.001) var day_phase01: float = 0.44
@export var sun_azimuth_degrees: float = 34.0
@export var everyday_weather: EverydayWeather = EverydayWeather.CLEAR
@export var quality_tier: String = "high"

var _sun_light: DirectionalLight3D = null
var _world_env: WorldEnvironment = null
var _environment: Environment = null
var _sky_material: ProceduralSkyMaterial = null
var _owns_sun: bool = false
var _owns_env: bool = false

var _valley_fog_volume: FogVolume = null
var _valley_fog_material: ShaderMaterial = null
var _lantern_lift_light: OmniLight3D = null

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
var _sun_direction: Vector3 = Vector3(0.35, 0.80, 0.48).normalized()
var _sun_color: Color = Color(1.0, 0.96, 0.88, 1.0)
var _daylight_factor: float = 1.0
var _lantern_lift_multiplier: float = 1.0
var _snow_dusting_01: float = 0.0
var _wet_gloss_01: float = 0.0
var _is_shut_down: bool = false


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

	_ensure_environment_resources()
	_ensure_volumetric_and_particle_nodes()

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
	_apply_atmosphere_state()

	return {
		"ok": true,
		"everyday_weather": get_everyday_weather_name(),
		"anomalous_mode": get_anomalous_mode_name(),
		"water_render_style": _water_render_style,
		"registered_water_materials": _water_materials.size(),
		"registered_waterfall_materials": _waterfall_materials.size(),
		"registered_flora_materials": _flora_materials.size(),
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
	day_phase01 = fposmod(phase01, 1.0)
	_apply_atmosphere_state()


func set_base_wind_direction(dir_xz: Vector3) -> void:
	var flat := Vector3(dir_xz.x, 0.0, dir_xz.z)
	if flat.length_squared() > 1e-6:
		_base_wind_dir = flat.normalized()
	_recompute_wind_vector()
	_sync_downstream_materials()


## Switch everyday Opt 2 weather state (never triggers Opt 3 anomalous events).
func set_everyday_weather(weather: Variant) -> Dictionary:
	everyday_weather = _parse_everyday_weather(weather)
	_apply_atmosphere_state()
	return get_weather_state()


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
	_apply_atmosphere_state()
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
	_apply_atmosphere_state()
	return get_weather_state()


func step_atmosphere(dt_s: float, focus_world_pos: Vector3 = Vector3.ZERO) -> Dictionary:
	var dt: float = clampf(dt_s, 0.0, 0.5)
	_sim_time_s += dt

	if _anomalous_mode != AnomalousEventMode.NONE and _anomalous_remaining_s > 0.0:
		_anomalous_remaining_s = maxf(0.0, _anomalous_remaining_s - dt)
		if _anomalous_remaining_s <= 0.0:
			_anomalous_mode = AnomalousEventMode.NONE
			_anomalous_event_id = ""
			_anomalous_blend_01 = 0.0
			_apply_atmosphere_state()

	# Smoothly accumulate/melt snow dusting and surface wet gloss
	var target_snow: float = 0.85 if everyday_weather == EverydayWeather.SNOW else 0.0
	var target_wet: float = 0.85 if (everyday_weather == EverydayWeather.RAIN or everyday_weather == EverydayWeather.STORM) else (0.35 if everyday_weather == EverydayWeather.VALLEY_MIST else 0.0)
	_snow_dusting_01 = lerpf(_snow_dusting_01, target_snow, clampf(dt * 0.65, 0.0, 1.0))
	_wet_gloss_01 = lerpf(_wet_gloss_01, target_wet, clampf(dt * 1.15, 0.0, 1.0))

	_recompute_wind_vector()

	if _precip_particles != null and is_instance_valid(_precip_particles):
		_precip_particles.global_position = focus_world_pos + Vector3(0.0, 14.0, 0.0)
	if _anomalous_particles != null and is_instance_valid(_anomalous_particles):
		_anomalous_particles.global_position = focus_world_pos + Vector3(0.0, 3.2, 0.0)
	if _lantern_lift_light != null and is_instance_valid(_lantern_lift_light):
		_lantern_lift_light.global_position = focus_world_pos + Vector3(0.0, 3.6, 0.0)

	if _valley_fog_material != null:
		_valley_fog_material.set_shader_parameter("wind_vector", _wind_vector)
		_valley_fog_material.set_shader_parameter("advection_time", _sim_time_s)

	_sync_downstream_materials()
	return get_weather_state()


func get_wind_vector() -> Vector3:
	return _wind_vector


func get_daylight_factor() -> float:
	return _daylight_factor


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
	var vol_density: float = _environment.volumetric_fog_density if _environment != null else 0.0
	var vol_aniso: float = _environment.volumetric_fog_anisotropy if _environment != null else 0.0
	var sun_vol_energy: float = _sun_light.light_volumetric_fog_energy if (_sun_light != null and is_instance_valid(_sun_light)) else 0.0
	var precip_emitting: bool = _precip_particles != null and is_instance_valid(_precip_particles) and _precip_particles.emitting
	var anom_emitting: bool = _anomalous_particles != null and is_instance_valid(_anomalous_particles) and _anomalous_particles.emitting
	return {
		"atmosphere_tier": "Opt3_AnomalousEvent" if _anomalous_mode != AnomalousEventMode.NONE else "Opt2_Everyday",
		"everyday_weather": get_everyday_weather_name(),
		"anomalous_mode": get_anomalous_mode_name(),
		"anomalous_active": _anomalous_mode != AnomalousEventMode.NONE,
		"anomalous_event_id": _anomalous_event_id,
		"anomalous_remaining_s": _anomalous_remaining_s,
		"day_phase01": day_phase01,
		"daylight_factor": _daylight_factor,
		"wind_vector": _wind_vector,
		"wind_speed_mps": _wind_vector.length(),
		"volumetric_fog_enabled": _environment.volumetric_fog_enabled if _environment != null else false,
		"volumetric_fog_density": vol_density,
		"volumetric_fog_anisotropy": vol_aniso,
		"god_ray_energy": sun_vol_energy,
		"lantern_lift_multiplier": _lantern_lift_multiplier,
		"precip_particles_emitting": precip_emitting,
		"anomalous_particles_emitting": anom_emitting,
		"uses_particle_process_material": false,
		"water_render_style": _water_render_style,
		"snow_dusting_01": _snow_dusting_01,
		"wet_gloss_01": _wet_gloss_01,
	}


func shutdown() -> Dictionary:
	if _is_shut_down:
		return {"shutdown_complete": true, "remaining_children": get_child_count()}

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
	_sky_material = null
	_owns_env = false

	_process_shader = null
	_draw_shader = null
	_water_materials.clear()
	_waterfall_materials.clear()
	_flora_materials.clear()
	_lantern_lights.clear()
	_lantern_base_energies.clear()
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


func _ensure_volumetric_and_particle_nodes() -> void:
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
		if ResourceLoader.exists(MIST_SHADER_PATH):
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
	var profile: Dictionary = _get_everyday_profile(everyday_weather)
	var base_speed: float = float(profile["wind_speed_mps"])
	if _anomalous_mode == AnomalousEventMode.ASH_TEMPEST:
		base_speed = maxf(base_speed, 13.5)
	elif _anomalous_mode == AnomalousEventMode.ARCANE_DUSK:
		base_speed = maxf(base_speed, 5.2)
	elif _anomalous_mode == AnomalousEventMode.BLOOD_MOON:
		base_speed = maxf(base_speed, 4.4)
	var gust: float = 1.0 + 0.14 * sin(_sim_time_s * 0.72) + 0.06 * cos(_sim_time_s * 1.91)
	_wind_speed_mps = base_speed * gust
	_wind_vector = _base_wind_dir * _wind_speed_mps


func _apply_atmosphere_state() -> void:
	_ensure_environment_resources()
	_ensure_volumetric_and_particle_nodes()
	_recompute_wind_vector()

	var sun_angle_rad: float = (day_phase01 - 0.25) * TAU
	var sun_height: float = sin(sun_angle_rad)
	var solar_elev_rad: float = asin(clampf(sun_height, -1.0, 1.0))
	var az_rad: float = deg_to_rad(sun_azimuth_degrees)
	_sun_direction = Vector3(
		cos(solar_elev_rad) * sin(az_rad),
		sin(solar_elev_rad),
		cos(solar_elev_rad) * cos(az_rad)
	).normalized()

	var base_daylight: float = clampf((sun_height + 0.14) / 1.14, 0.0, 1.0)
	var twilight: float = clampf(1.0 - absf(sun_height) * 3.0, 0.0, 1.0)
	var ev: Dictionary = _get_everyday_profile(everyday_weather)

	var sky_top: Color = Color(0.04, 0.06, 0.13, 1.0).lerp(Color(0.17, 0.46, 0.80, 1.0), base_daylight)
	var sky_horizon: Color = Color(0.08, 0.12, 0.21, 1.0).lerp(Color(0.64, 0.80, 0.94, 1.0), base_daylight).lerp(Color(0.92, 0.56, 0.34, 1.0), twilight * 0.65)
	var ev_sky_tint: Color = ev["sky_tint"] as Color
	var ev_tint_w: float = float(ev["sky_tint_weight"])
	sky_top = sky_top.lerp(ev_sky_tint.darkened(0.18), ev_tint_w)
	sky_horizon = sky_horizon.lerp(ev_sky_tint, ev_tint_w)

	var sun_col: Color = Color(0.45, 0.58, 0.86, 1.0).lerp(Color(1.0, 0.96, 0.88, 1.0), base_daylight).lerp(Color(1.0, 0.64, 0.36, 1.0), twilight * 0.72)
	var sun_energy: float = lerpf(0.16, 1.38, pow(base_daylight, 0.85)) * float(ev["light_mult"])
	var vol_density: float = float(ev["vol_fog_density"])
	var vol_albedo: Color = sky_horizon.lerp(ev["fog_tint"] as Color, 0.55)
	var vol_emission: Color = Color(0.0, 0.0, 0.0, 1.0)
	var vol_emission_energy: float = 0.0
	var vol_aniso: float = float(ev["vol_anisotropy"])
	var god_ray_energy: float = float(ev["god_ray_energy"])
	var contrast_adj: float = 1.03
	var sat_adj: float = 1.04
	var ambient_energy: float = lerpf(0.28, 0.84, base_daylight) * lerpf(0.76, 1.0, float(ev["light_mult"]))
	var lantern_lift: float = lerpf(1.25, 1.0, base_daylight)
	var local_mist_density: float = float(ev["valley_mist_density"])

	# Opt 3 Rare Anomalous Event Overlay (strictly gated, iterated for crisp contrast + warm lantern lift)
	if _anomalous_mode != AnomalousEventMode.NONE:
		var an: Dictionary = _get_anomalous_profile(_anomalous_mode)
		sky_top = an["sky_top"] as Color
		sky_horizon = an["sky_horizon"] as Color
		sun_col = an["sun_color"] as Color
		sun_energy = float(an["sun_energy"])
		vol_density = float(an["vol_fog_density"]) # strictly <= 0.032 (never muddy grey!)
		vol_albedo = an["vol_fog_albedo"] as Color
		vol_emission = an["vol_fog_emission"] as Color
		vol_emission_energy = float(an["vol_fog_emission_energy"])
		vol_aniso = float(an["vol_anisotropy"])    # 0.68..0.78 forward-scatter god-ray shafts
		god_ray_energy = float(an["god_ray_energy"])
		contrast_adj = float(an["contrast"])
		sat_adj = float(an["saturation"])
		ambient_energy = float(an["ambient_energy"])
		lantern_lift = float(an["lantern_lift_multiplier"])
		local_mist_density = maxf(local_mist_density, float(an["valley_mist_density"]))
		_daylight_factor = float(an["effective_daylight_factor"])
	else:
		_daylight_factor = base_daylight * lerpf(0.68, 1.0, float(ev["light_mult"]))

	_sun_color = sun_col
	_lantern_lift_multiplier = lantern_lift

	if _sun_light != null and is_instance_valid(_sun_light):
		var pitch_deg: float = -clampf(rad_to_deg(asin(clampf(sun_height, -0.95, 0.95))), -78.0, 78.0)
		if _anomalous_mode != AnomalousEventMode.NONE:
			# Elevated crisp god-ray angle during rare anomalous events
			pitch_deg = -26.0 if _anomalous_mode == AnomalousEventMode.ARCANE_DUSK else (-32.0 if _anomalous_mode == AnomalousEventMode.BLOOD_MOON else -22.0)
		elif sun_height < -0.05:
			pitch_deg = -clampf(rad_to_deg(asin(clampf(-sun_height, 0.14, 0.85))), 12.0, 62.0)
		_sun_light.rotation_degrees = Vector3(pitch_deg, sun_azimuth_degrees, 0.0)
		_sun_light.light_color = sun_col
		_sun_light.light_energy = sun_energy
		_sun_light.light_volumetric_fog_energy = god_ray_energy

	if _sky_material != null:
		_sky_material.sky_top_color = sky_top
		_sky_material.sky_horizon_color = sky_horizon
		_sky_material.ground_bottom_color = sky_top.darkened(0.55)
		_sky_material.ground_horizon_color = sky_horizon.darkened(0.28)
		_sky_material.sky_energy_multiplier = lerpf(0.42, 1.12, _daylight_factor)

	if _environment != null:
		_environment.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
		_environment.ambient_light_energy = ambient_energy
		_environment.fog_enabled = true
		_environment.fog_light_color = vol_albedo
		_environment.fog_density = clampf(vol_density * 0.24, 0.0005, 0.012)
		_environment.fog_aerial_perspective = 0.45

		_environment.volumetric_fog_enabled = true
		_environment.volumetric_fog_density = clampf(vol_density, 0.001, 0.036)
		_environment.volumetric_fog_albedo = vol_albedo
		_environment.volumetric_fog_emission = vol_emission
		_environment.volumetric_fog_emission_energy = vol_emission_energy
		_environment.volumetric_fog_anisotropy = clampf(vol_aniso, 0.0, 0.85)
		_environment.volumetric_fog_length = 128.0
		_environment.volumetric_fog_detail_spread = 2.0
		_environment.volumetric_fog_ambient_inject = 0.35

		_environment.adjustment_enabled = true
		_environment.adjustment_contrast = contrast_adj
		_environment.adjustment_saturation = sat_adj
		_environment.adjustment_brightness = 1.02 if _anomalous_mode != AnomalousEventMode.NONE else 1.0

	if _valley_fog_material != null:
		_valley_fog_material.set_shader_parameter("mist_density", clampf(local_mist_density, 0.0, 0.45))
		_valley_fog_material.set_shader_parameter("mist_albedo", vol_albedo)
		_valley_fog_material.set_shader_parameter("wind_vector", _wind_vector)

	_apply_lantern_lift()
	_configure_precipitation_particles()
	_configure_anomalous_particles()
	_sync_downstream_materials()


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
			_lantern_lift_light.light_energy = lerpf(0.65, 0.0, _daylight_factor)


func _configure_precipitation_particles() -> void:
	if _precip_particles == null or not is_instance_valid(_precip_particles):
		return
	var active: bool = (
		everyday_weather == EverydayWeather.RAIN
		or everyday_weather == EverydayWeather.STORM
		or everyday_weather == EverydayWeather.SNOW
	)
	_precip_particles.emitting = active
	if not active or _precip_process_mat == null or _precip_draw_mat == null:
		return

	if everyday_weather == EverydayWeather.SNOW:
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
		var is_storm: bool = everyday_weather == EverydayWeather.STORM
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

	var an: Dictionary = _get_anomalous_profile(_anomalous_mode)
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


func _sync_downstream_materials() -> void:
	for mat: ShaderMaterial in _water_materials:
		if mat != null:
			_push_water_uniforms(mat)
	for wmat: ShaderMaterial in _waterfall_materials:
		if wmat != null:
			_push_waterfall_uniforms(wmat)
	for fmat: ShaderMaterial in _flora_materials:
		if fmat != null:
			_push_flora_uniforms(fmat)


func _push_water_uniforms(mat: ShaderMaterial) -> void:
	mat.set_shader_parameter("render_style", _water_render_style)
	mat.set_shader_parameter("sim_time", _sim_time_s)
	mat.set_shader_parameter("wind_dir_xz", Vector2(_base_wind_dir.x, _base_wind_dir.z))
	mat.set_shader_parameter("wind_speed_mps", _wind_speed_mps)
	mat.set_shader_parameter("daylight_factor", _daylight_factor)
	mat.set_shader_parameter("sun_direction", _sun_direction)
	mat.set_shader_parameter("sun_color", _sun_color)


func _push_waterfall_uniforms(mat: ShaderMaterial) -> void:
	mat.set_shader_parameter("render_style", _water_render_style)
	mat.set_shader_parameter("sim_time", _sim_time_s)
	mat.set_shader_parameter("daylight_factor", _daylight_factor)


func _push_flora_uniforms(mat: ShaderMaterial) -> void:
	mat.set_shader_parameter("world_wind_vector", _wind_vector)
	mat.set_shader_parameter("sim_time", _sim_time_s)
	mat.set_shader_parameter("daylight_factor", _daylight_factor)
	mat.set_shader_parameter("sun_direction", _sun_direction)
	mat.set_shader_parameter("snow_dusting_01", _snow_dusting_01)
	mat.set_shader_parameter("wet_gloss_01", _wet_gloss_01)
	if _anomalous_mode != AnomalousEventMode.NONE:
		var an: Dictionary = _get_anomalous_profile(_anomalous_mode)
		mat.set_shader_parameter("anomalous_tint", an["flora_tint"] as Color)
	else:
		mat.set_shader_parameter("anomalous_tint", Color(1.0, 1.0, 1.0, 0.0))


func _parse_everyday_weather(weather: Variant) -> EverydayWeather:
	if weather is int:
		var idx: int = int(weather)
		if idx >= 0 and idx <= 5:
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


func _get_everyday_profile(mode: EverydayWeather) -> Dictionary:
	match mode:
		EverydayWeather.OVERCAST:
			return {
				"light_mult": 0.72,
				"vol_fog_density": 0.011,
				"vol_anisotropy": 0.48,
				"god_ray_energy": 0.65,
				"sky_tint": Color(0.58, 0.64, 0.70, 1.0),
				"sky_tint_weight": 0.48,
				"fog_tint": Color(0.64, 0.70, 0.76, 1.0),
				"wind_speed_mps": 5.4,
				"valley_mist_density": 0.06,
			}
		EverydayWeather.RAIN:
			return {
				"light_mult": 0.56,
				"vol_fog_density": 0.016,
				"vol_anisotropy": 0.52,
				"god_ray_energy": 0.45,
				"sky_tint": Color(0.42, 0.50, 0.59, 1.0),
				"sky_tint_weight": 0.62,
				"fog_tint": Color(0.48, 0.56, 0.64, 1.0),
				"wind_speed_mps": 7.8,
				"valley_mist_density": 0.11,
			}
		EverydayWeather.STORM:
			return {
				"light_mult": 0.44,
				"vol_fog_density": 0.022,
				"vol_anisotropy": 0.58,
				"god_ray_energy": 0.75,
				"sky_tint": Color(0.28, 0.35, 0.45, 1.0),
				"sky_tint_weight": 0.74,
				"fog_tint": Color(0.36, 0.43, 0.52, 1.0),
				"wind_speed_mps": 13.2,
				"valley_mist_density": 0.14,
			}
		EverydayWeather.SNOW:
			return {
				"light_mult": 0.76,
				"vol_fog_density": 0.015,
				"vol_anisotropy": 0.45,
				"god_ray_energy": 0.55,
				"sky_tint": Color(0.76, 0.83, 0.90, 1.0),
				"sky_tint_weight": 0.56,
				"fog_tint": Color(0.84, 0.89, 0.95, 1.0),
				"wind_speed_mps": 6.2,
				"valley_mist_density": 0.10,
			}
		EverydayWeather.VALLEY_MIST:
			return {
				"light_mult": 0.82,
				"vol_fog_density": 0.018,
				"vol_anisotropy": 0.66,
				"god_ray_energy": 1.25,
				"sky_tint": Color(0.70, 0.80, 0.86, 1.0),
				"sky_tint_weight": 0.34,
				"fog_tint": Color(0.78, 0.86, 0.90, 1.0),
				"wind_speed_mps": 2.4,
				"valley_mist_density": 0.24,
			}
		_:
			return {
				"light_mult": 1.0,
				"vol_fog_density": 0.0055,
				"vol_anisotropy": 0.62,
				"god_ray_energy": 1.0,
				"sky_tint": Color(0.60, 0.78, 0.95, 1.0),
				"sky_tint_weight": 0.06,
				"fog_tint": Color(0.70, 0.82, 0.92, 1.0),
				"wind_speed_mps": 4.2,
				"valley_mist_density": 0.03,
			}


func _get_anomalous_profile(mode: AnomalousEventMode) -> Dictionary:
	match mode:
		AnomalousEventMode.ARCANE_DUSK:
			return {
				"sky_top": Color(0.11, 0.09, 0.28, 1.0),
				"sky_horizon": Color(0.46, 0.30, 0.64, 1.0),
				"sun_color": Color(0.78, 0.68, 1.0, 1.0),
				"sun_energy": 0.92,
				"vol_fog_density": 0.019,
				"vol_fog_albedo": Color(0.42, 0.34, 0.62, 1.0),
				"vol_fog_emission": Color(0.18, 0.14, 0.34, 1.0),
				"vol_fog_emission_energy": 0.14,
				"vol_anisotropy": 0.74,
				"god_ray_energy": 2.15,
				"contrast": 1.12,
				"saturation": 1.14,
				"ambient_energy": 0.56,
				"lantern_lift_multiplier": 1.65,
				"valley_mist_density": 0.14,
				"effective_daylight_factor": 0.52,
				"mote_color_start": Color(0.64, 0.86, 1.0, 0.92),
				"mote_color_end": Color(0.58, 0.34, 0.96, 0.0),
				"mote_emission_energy": 2.2,
				"flora_tint": Color(0.86, 0.84, 1.08, 0.28),
			}
		AnomalousEventMode.BLOOD_MOON:
			return {
				"sky_top": Color(0.12, 0.04, 0.09, 1.0),
				"sky_horizon": Color(0.56, 0.18, 0.18, 1.0),
				"sun_color": Color(1.0, 0.44, 0.36, 1.0),
				"sun_energy": 0.86,
				"vol_fog_density": 0.017,
				"vol_fog_albedo": Color(0.46, 0.20, 0.22, 1.0),
				"vol_fog_emission": Color(0.24, 0.06, 0.06, 1.0),
				"vol_fog_emission_energy": 0.12,
				"vol_anisotropy": 0.72,
				"god_ray_energy": 1.95,
				"contrast": 1.14,
				"saturation": 1.12,
				"ambient_energy": 0.48,
				"lantern_lift_multiplier": 1.80,
				"valley_mist_density": 0.13,
				"effective_daylight_factor": 0.42,
				"mote_color_start": Color(1.0, 0.54, 0.34, 0.92),
				"mote_color_end": Color(0.72, 0.12, 0.14, 0.0),
				"mote_emission_energy": 2.0,
				"flora_tint": Color(1.08, 0.78, 0.76, 0.30),
			}
		_:
			# ASH_TEMPEST (balanced fiery cinder atmosphere, never murky grey!)
			return {
				"sky_top": Color(0.18, 0.11, 0.10, 1.0),
				"sky_horizon": Color(0.66, 0.36, 0.20, 1.0),
				"sun_color": Color(1.0, 0.68, 0.40, 1.0),
				"sun_energy": 0.88,
				"vol_fog_density": 0.026,
				"vol_fog_albedo": Color(0.52, 0.34, 0.24, 1.0),
				"vol_fog_emission": Color(0.32, 0.14, 0.06, 1.0),
				"vol_fog_emission_energy": 0.16,
				"vol_anisotropy": 0.68,
				"god_ray_energy": 1.85,
				"contrast": 1.10,
				"saturation": 1.08,
				"ambient_energy": 0.52,
				"lantern_lift_multiplier": 1.72,
				"valley_mist_density": 0.18,
				"effective_daylight_factor": 0.48,
				"mote_color_start": Color(1.0, 0.72, 0.28, 0.96),
				"mote_color_end": Color(0.84, 0.24, 0.06, 0.0),
				"mote_emission_energy": 2.6,
				"flora_tint": Color(1.05, 0.88, 0.74, 0.26),
			}
