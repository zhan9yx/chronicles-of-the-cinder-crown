class_name AtmosphereController
extends Node

enum WeatherMode {
	CLEAR = 0,
	OVERCAST = 1,
	RAIN = 2,
	ASH_STORM = 3,
}

@export var sun_light_path: NodePath = NodePath("")
@export var world_environment_path: NodePath = NodePath("")
@export_range(0.0, 1.0, 0.001) var day_phase01: float = 0.34
@export var current_weather: WeatherMode = WeatherMode.CLEAR
@export var day_duration_seconds: float = 600.0
@export var auto_advance_clock: bool = false
@export var sun_azimuth_degrees: float = 35.0
@export var enable_volumetric_fog: bool = true

var _sun_light: DirectionalLight3D = null
var _world_env: WorldEnvironment = null
var _environment: Environment = null
var _sky_material: ProceduralSkyMaterial = null


func _ready() -> void:
	_resolve_targets()
	apply_time_and_weather(day_phase01, int(current_weather))


func _process(delta: float) -> void:
	if auto_advance_clock:
		step_clock(delta)


func _exit_tree() -> void:
	_sun_light = null
	_world_env = null
	_environment = null
	_sky_material = null


func bind_targets(sun: DirectionalLight3D, world_env: WorldEnvironment) -> void:
	_sun_light = sun
	_world_env = world_env
	_ensure_environment_resources()
	apply_time_and_weather(day_phase01, int(current_weather))


func step_clock(dt: float) -> float:
	var duration: float = maxf(day_duration_seconds, 1.0)
	day_phase01 = fposmod(day_phase01 + dt / duration, 1.0)
	apply_time_and_weather(day_phase01, int(current_weather))
	return day_phase01


func apply_time_and_weather(phase01: float, weather: int) -> void:
	day_phase01 = fposmod(phase01, 1.0)
	current_weather = _to_weather_mode(weather)

	if _sun_light == null or _world_env == null:
		_resolve_targets()
	_ensure_environment_resources()

	# Solar elevation curve: 0.0 = midnight, 0.25 = dawn, 0.50 = noon, 0.75 = dusk
	var sun_angle_rad: float = (day_phase01 - 0.25) * TAU
	var sun_height: float = sin(sun_angle_rad)
	var daylight: float = clampf((sun_height + 0.14) / 1.14, 0.0, 1.0)
	var twilight: float = clampf(1.0 - absf(sun_height) * 3.2, 0.0, 1.0)

	var weather_profile: Dictionary = _get_weather_profile(current_weather)
	var light_mult: float = float(weather_profile["light_mult"])
	var fog_mult: float = float(weather_profile["fog_mult"])
	var vol_fog_density: float = float(weather_profile["vol_fog_density"])
	var sky_tint: Color = weather_profile["sky_tint"] as Color
	var sky_tint_weight: float = float(weather_profile["sky_tint_weight"])
	var fog_tint: Color = weather_profile["fog_tint"] as Color

	# Base day-night palette
	var night_top: Color = Color(0.04, 0.06, 0.14, 1.0)
	var dawn_top: Color = Color(0.24, 0.30, 0.48, 1.0)
	var noon_top: Color = Color(0.18, 0.44, 0.78, 1.0)

	var night_horizon: Color = Color(0.08, 0.11, 0.20, 1.0)
	var dawn_horizon: Color = Color(0.88, 0.48, 0.28, 1.0)
	var noon_horizon: Color = Color(0.62, 0.78, 0.92, 1.0)

	var sky_top: Color = night_top.lerp(noon_top, daylight).lerp(dawn_top, twilight * 0.55)
	var sky_horizon: Color = night_horizon.lerp(noon_horizon, daylight).lerp(dawn_horizon, twilight * 0.72)

	sky_top = sky_top.lerp(sky_tint.darkened(0.25), sky_tint_weight)
	sky_horizon = sky_horizon.lerp(sky_tint, sky_tint_weight)

	var ground_bottom: Color = Color(0.08, 0.08, 0.09, 1.0).lerp(Color(0.20, 0.22, 0.18, 1.0), daylight)
	var ground_horizon: Color = sky_horizon.darkened(0.28)

	# Sun color temperature and energy
	var night_sun_col: Color = Color(0.46, 0.58, 0.86, 1.0)
	var dawn_sun_col: Color = Color(1.0, 0.62, 0.34, 1.0)
	var noon_sun_col: Color = Color(1.0, 0.96, 0.88, 1.0)
	var sun_color: Color = night_sun_col.lerp(noon_sun_col, daylight).lerp(dawn_sun_col, twilight * 0.75)
	sun_color = sun_color.lerp(sky_tint, sky_tint_weight * 0.45)

	var base_energy: float = lerpf(0.14, 1.35, pow(daylight, 0.85))
	var final_energy: float = base_energy * light_mult

	if _sun_light != null and is_instance_valid(_sun_light):
		var pitch_deg: float = -clampf(rad_to_deg(asin(clampf(sun_height, -0.95, 0.95))), -78.0, 78.0)
		if sun_height < -0.05:
			# Moon elevation opposite the sun below the horizon
			pitch_deg = -clampf(rad_to_deg(asin(clampf(-sun_height, 0.12, 0.85))), 10.0, 65.0)
		_sun_light.rotation_degrees = Vector3(pitch_deg, sun_azimuth_degrees, 0.0)
		_sun_light.light_color = sun_color
		_sun_light.light_energy = final_energy

	if _sky_material != null:
		_sky_material.sky_top_color = sky_top
		_sky_material.sky_horizon_color = sky_horizon
		_sky_material.ground_bottom_color = ground_bottom
		_sky_material.ground_horizon_color = ground_horizon
		_sky_material.sky_energy_multiplier = lerpf(0.35, 1.15, daylight) * lerpf(0.62, 1.0, light_mult)

	if _environment != null:
		_environment.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
		_environment.ambient_light_energy = lerpf(0.28, 0.85, daylight) * lerpf(0.75, 1.0, light_mult)

		var base_fog_density: float = lerpf(0.0045, 0.0022, daylight) * fog_mult
		var fog_color: Color = sky_horizon.lerp(fog_tint, clampf(sky_tint_weight + 0.15, 0.0, 0.85))
		_environment.fog_enabled = true
		_environment.fog_light_color = fog_color
		_environment.fog_density = clampf(base_fog_density, 0.0005, 0.08)
		_environment.fog_aerial_perspective = clampf(0.35 + sky_tint_weight * 0.45, 0.0, 1.0)

		_environment.volumetric_fog_enabled = enable_volumetric_fog
		if enable_volumetric_fog:
			_environment.volumetric_fog_density = clampf(vol_fog_density * lerpf(1.25, 0.85, daylight), 0.001, 0.12)
			_environment.volumetric_fog_albedo = fog_color
			_environment.volumetric_fog_anisotropy = 0.55 if current_weather != WeatherMode.ASH_STORM else 0.35


func get_atmosphere_state() -> Dictionary:
	return {
		"day_phase01": day_phase01,
		"weather": int(current_weather),
		"sun_bound": _sun_light != null and is_instance_valid(_sun_light),
		"environment_bound": _environment != null,
		"volumetric_fog_enabled": enable_volumetric_fog,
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


func _get_weather_profile(weather: WeatherMode) -> Dictionary:
	match weather:
		WeatherMode.OVERCAST:
			return {
				"light_mult": 0.58,
				"fog_mult": 1.85,
				"vol_fog_density": 0.018,
				"sky_tint": Color(0.54, 0.58, 0.63, 1.0),
				"sky_tint_weight": 0.62,
				"fog_tint": Color(0.58, 0.62, 0.66, 1.0),
			}
		WeatherMode.RAIN:
			return {
				"light_mult": 0.42,
				"fog_mult": 2.60,
				"vol_fog_density": 0.028,
				"sky_tint": Color(0.34, 0.41, 0.49, 1.0),
				"sky_tint_weight": 0.74,
				"fog_tint": Color(0.40, 0.46, 0.53, 1.0),
			}
		WeatherMode.ASH_STORM:
			return {
				"light_mult": 0.36,
				"fog_mult": 3.40,
				"vol_fog_density": 0.042,
				"sky_tint": Color(0.42, 0.30, 0.24, 1.0),
				"sky_tint_weight": 0.82,
				"fog_tint": Color(0.46, 0.33, 0.26, 1.0),
			}
		_:
			return {
				"light_mult": 1.0,
				"fog_mult": 1.0,
				"vol_fog_density": 0.008,
				"sky_tint": Color(0.60, 0.76, 0.92, 1.0),
				"sky_tint_weight": 0.08,
				"fog_tint": Color(0.68, 0.78, 0.88, 1.0),
			}
