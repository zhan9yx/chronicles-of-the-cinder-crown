extends SceneTree

## godot --headless --path godot --script res://tests/headless_vt_sky.gd
## Actual weather nodes, shader and light readback. No pixel/GPU sign-off.

var _failures: PackedStringArray = []
var _checks: int = 0


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, message: String) -> void:
	_checks += 1
	if not ok:
		_failures.append(message)
		push_error(message)


func _run() -> void:
	var world := Node3D.new()
	root.add_child(world)
	var sun := DirectionalLight3D.new()
	var env := WorldEnvironment.new()
	var camera := Camera3D.new()
	world.add_child(sun)
	world.add_child(env)
	world.add_child(camera)
	var weather := SeedAtmosphereWeatherV2.new()
	weather.attach_to_world(world, sun, env)
	var layer := weather.get_node_or_null("SeedWeatherSky") as MeshInstance3D
	_check(layer != null and layer.is_inside_tree() and layer.mesh is QuadMesh, "Missing live weather sky")
	if layer != null:
		_check((layer.layers & camera.cull_mask) != 0 and (layer.layers & 1) == 0 and (layer.layers & 2) != 0, "World / reflection culling")
		_check(layer.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF and layer.gi_mode == GeometryInstance3D.GI_MODE_DISABLED, "Sky must not cast or bake")
		var mat := layer.material_override as ShaderMaterial
		_check(mat != null and mat.shader != null and bool(mat.get_shader_parameter("far_plane_layer")), "Far-depth material")
		if mat != null and mat.shader != null:
			_exercise(weather, layer, mat, sun, env)
	weather.shutdown()
	_check(not is_instance_valid(layer) and weather.get_child_count() == 0, "Shutdown releases sky and local rigs")
	world.free()
	print("VT_SKY checks=%d failures=%d scope=headless_state" % [_checks, _failures.size()])
	quit(0 if _failures.is_empty() else 1)


func _exercise(weather: SeedAtmosphereWeatherV2, layer: MeshInstance3D, mat: ShaderMaterial, sun: DirectionalLight3D, env: WorldEnvironment) -> void:
	var names: Array[String] = []
	for item: Dictionary in mat.shader.get_shader_uniform_list():
		names.append(str(item["name"]))
	for uniform_name: String in ["far_plane_layer", "primary_rainbow_strength", "secondary_rainbow_strength", "rainbow_cosines", "aurora_strength", "solar_height"]:
		_check(names.has(uniform_name), "Shader missing " + uniform_name)
	var cones: Vector2 = mat.get_shader_parameter("rainbow_cosines") as Vector2
	_check(absf(rad_to_deg(acos(cones.x)) - 42.0) < 0.001 and absf(rad_to_deg(acos(cones.y)) - 51.0) < 0.001, "Anti-solar angular radii")
	var sky_resource: Sky = env.environment.sky
	var field := mat.get_shader_parameter("cloud_density_map") as Texture2D
	_check(field != null and field.get_width() == 256 and field.get_height() == 256, "Tiled cloud lookup is bound on the live layer")
	weather.set_day_phase(16.5 / 24.0)
	_check(float(mat.get_shader_parameter("primary_rainbow_strength")) == 0.0, "Dry daytime sky")
	_check(AtmosphereController.resolve_primary_rainbow(0.35, 0.0, 0.1, 1.0, false) == 0.0, "Zero direct light")
	_check(AtmosphereController.resolve_primary_rainbow(0.35, 0.7, 1.0, 1.0, false) == 0.0, "Opaque cloud deck")
	_check(AtmosphereController.resolve_primary_rainbow(0.35, 0.7, 0.2, 0.0, false) == 0.0, "No droplets")
	var dusk := SeedLightingFrame.resolve_lighting_frame(18.0, {"solar_elevation_rad": -0.049})
	var night := SeedLightingFrame.resolve_lighting_frame(18.0, {"solar_elevation_rad": -0.051})
	_check(absf(float(dusk["sun"]["energy"]) - float(night["sun"]["energy"])) < 0.01, "No direct-light flash at dusk")
	var dusk_horizon: Color = dusk["sky"]["horizon_color"] as Color
	_check(absf(dusk_horizon.r - (night["sky"]["horizon_color"] as Color).r) < 0.01, "Horizon continuity at dusk")
	weather.set_everyday_weather("rain")
	var tiers := {"low": 4, "medium": 8, "high": 16, "ultra": 24}
	for tier: String in tiers:
		weather.set_quality_tier(tier)
		var primary: float = float(mat.get_shader_parameter("primary_rainbow_strength"))
		var secondary: float = float(mat.get_shader_parameter("secondary_rainbow_strength"))
		_check(primary > 0.0 and int(mat.get_shader_parameter("cloud_steps")) == int(tiers[tier]), "Rain and tier budget " + tier)
		_check(is_equal_approx(secondary, primary * 0.42 if int(tiers[tier]) >= 16 else 0.0), "Tiered secondary " + tier)
		_check((mat.get_shader_parameter("sun_direction") as Vector3).is_equal_approx(sun.global_basis.z), "Light / cloud coherence " + tier)
		_check(not env.environment.fog_enabled, "No second fog " + tier)

	var writes: int = int(SeedLightingFrame.get_diagnostics(env, sun)["total_apply_count"])
	weather.step_atmosphere(0.25)
	var drift: Vector2 = mat.get_shader_parameter("wind_offset") as Vector2
	weather.step_atmosphere(0.0, Vector3(2500, 0, -5100), true)
	_check(not layer.visible and float(mat.get_shader_parameter("primary_rainbow_strength")) == 0.0, "Indoor suppression")
	weather.step_atmosphere(0.0)
	_check(layer.visible and drift != Vector2.ZERO and drift == mat.get_shader_parameter("wind_offset"), "Pause-safe wind")
	_check(int(SeedLightingFrame.get_diagnostics(env, sun)["total_apply_count"]) == writes, "No light churn from sky steps")
	weather.set_everyday_weather("clear")
	_check(float(mat.get_shader_parameter("secondary_rainbow_strength")) > 0.0, "Post-rain sunbreak")
	for i: int in range(48):
		weather.step_atmosphere(0.5)
	_check(float(mat.get_shader_parameter("primary_rainbow_strength")) == 0.0, "24 second mist expiry")
	weather.set_everyday_weather("rain")
	weather.set_day_phase(0.5)
	_check(float(mat.get_shader_parameter("primary_rainbow_strength")) == 0.0, "High noon")
	weather.set_day_phase(19.5 / 24.0)
	_check(float(mat.get_shader_parameter("solar_height")) < 0.0 and float(mat.get_shader_parameter("primary_rainbow_strength")) == 0.0, "Moon is not the sun")
	weather.set_everyday_weather("snow")
	weather.step_atmosphere(0.1)
	_check(float(mat.get_shader_parameter("aurora_strength")) > 0.0, "Snow blue-hour gaps")
	weather.set_everyday_weather("storm")
	weather.step_atmosphere(0.1)
	_check(float(mat.get_shader_parameter("aurora_strength")) == 0.0, "No aurora during storm")
	weather.set_everyday_weather("clear")
	weather.step_atmosphere(0.0, Vector3.ZERO, false, true)
	_check(float(mat.get_shader_parameter("aurora_strength")) > 0.0, "Clear alpine twilight in desktop weather cycle")
	weather.step_atmosphere(0.0, Vector3.ZERO, true, true)
	_check(float(mat.get_shader_parameter("aurora_strength")) == 0.0, "Sheltered alpine view")
	weather.step_atmosphere(0.0, Vector3.ZERO, false, false)
	_check(float(mat.get_shader_parameter("aurora_strength")) == 0.0, "Return to lowlands")
	weather.set_day_phase(16.5 / 24.0)
	_check(float(mat.get_shader_parameter("primary_rainbow_strength")) == 0.0, "Ash does not seed post-rain mist")
	# One WeatherFrame producer and one material consumer share the world.
	# Flux-only changes must survive hardware deduplication without relighting.
	var controller := AtmosphereController.new()
	controller.bind_targets(sun, env)
	var report := {"solar_elevation_rad": 0.38, "solar_intensity_01": 0.55, "cloud_cover_01": 0.52, "rain_flux_mm_h": 7.5}
	controller.apply_frame(report, "high")
	weather.step_atmosphere(0.0)
	_check(float(mat.get_shader_parameter("secondary_rainbow_strength")) > 0.1, "WeatherFrame sunshower reaches live sky")
	writes = int(SeedLightingFrame.get_diagnostics(env, sun)["total_apply_count"])
	report["solar_intensity_01"] = 0.0
	controller.apply_frame(report, "high")
	weather.step_atmosphere(0.0)
	_check(float(mat.get_shader_parameter("primary_rainbow_strength")) == 0.0, "Measured sun occlusion overrides apparent elevation")
	_check(int(SeedLightingFrame.get_diagnostics(env, sun)["total_apply_count"]) == writes, "Flux-only change preserves lighting")
	controller.free()
	var calibrated := SeedLightingFrame.resolve_calibrated_frame(-1.0, {}, "High", {"preset_id": "A_crisp_daylight"})
	SeedLightingFrame.apply_lighting_frame(calibrated, sun, env)
	weather.step_atmosphere(0.0)
	_check(mat.get_shader_parameter("sky_zenith_color") == calibrated["sky"]["top_color"], "v07 zenith readback")
	_check(is_equal_approx(float(mat.get_shader_parameter("sun_energy")), sun.light_energy), "v07 light energy readback")
	_check(env.environment.sky == sky_resource and sky_resource.sky_material is ProceduralSkyMaterial, "Preserve calibrated sky")
	_check(weather.get_node("SeedWeatherSky") == layer and layer.material_override == mat, "No sky or material replacement")
	_check(field != null and field == mat.get_shader_parameter("cloud_density_map"), "No cloud texture rebuild across tier or time changes")
