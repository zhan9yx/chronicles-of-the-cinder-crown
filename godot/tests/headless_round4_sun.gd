extends SceneTree

var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_exercise_native_atmosphere")


func _exercise_native_atmosphere() -> void:
	var world := Node3D.new()
	root.add_child(world)
	var world_env := WorldEnvironment.new()
	world_env.name = "WorldEnvironment"
	var authored := Environment.new()
	authored.sky = Sky.new()
	authored.sky.sky_material = ProceduralSkyMaterial.new()
	world_env.environment = authored
	world.add_child(world_env)
	var mount := Node3D.new()
	world.add_child(mount)
	var sun := DirectionalLight3D.new()
	mount.add_child(sun)

	var atmosphere_compositor := Compositor.new()
	var legacy_aerial := SeedAerialCompositor.new()
	var independent_effect := CompositorEffect.new()
	atmosphere_compositor.compositor_effects = [legacy_aerial, independent_effect]
	world_env.compositor = atmosphere_compositor
	var city := SeedCityCompositionRuntime.new()
	world.add_child(city)
	var city_result: Dictionary = city.configure_lighting_and_atmosphere(world, sun, world_env)
	_expect(bool(city_result["ok"]) and city.get_aerial_compositor() == null, "Capital composition uses the native atmosphere path")
	_expect(world_env.compositor.compositor_effects == [independent_effect], "Native atmosphere detaches only the legacy aerial effect")
	var global_setting: Dictionary = ProjectSettings.get_setting("shader_globals/seed_sun_dir", {}) as Dictionary
	_expect(str(global_setting.get("type", "")) == "vec3", "Project registers a vec3 sun shader global")

	var fog_weights: Dictionary = {}
	for tier: String in SeedLightingFrame.QUALITY_TIERS:
		var frame: Dictionary = SeedLightingFrame.resolve_calibrated_frame(-1.0, {"weather_id": "clear"}, tier, {"preset_id": "B"})
		var result: Dictionary = SeedLightingFrame.apply_lighting_frame(frame, sun, world_env, world)
		var report: Dictionary = result["aerial_report"] as Dictionary
		var env: Environment = world_env.environment
		_expect(bool(result["ok"]) and bool(report["ok"]), "Native frame applies on " + tier)
		_expect(env.sky.sky_material is PhysicalSkyMaterial and env.tonemap_mode == Environment.TONE_MAPPER_AGX, "Physical sky and AgX on " + tier)
		_expect(env.fog_enabled and env.fog_density > 0.0 and env.fog_aerial_perspective > 0.0, "Native aerial fog on " + tier)
		_expect(env.volumetric_fog_density == 0.0 and env.volumetric_fog_enabled == (tier != "Low"), "Local fog grid follows tier on " + tier)
		_expect(env.ssao_enabled == (tier != "Low") and env.ssil_enabled == (tier in ["High", "Ultra"]), "Native screen-space lighting follows tier on " + tier)
		_expect(int(report["active_fog_passes"]) == 1 and int(report["double_fog_count"]) == 0, "One atmosphere owner on " + tier)
		fog_weights[tier] = env.fog_density
	_expect(sun.light_color.r > sun.light_color.b, "Golden-hour direct light is warm")
	_expect(world_env.environment.ambient_light_color.b > world_env.environment.ambient_light_color.r, "Sky ambient is cool")
	_expect(authored.sky.sky_material is ProceduralSkyMaterial, "Authored environment stays isolated from live writes")

	# Changing the light's parent preserves the local Euler angles while rotating its effective direction.
	var direction_before: Vector3 = sun.global_basis.z.normalized()
	var frame_before: Dictionary = SeedLightingFrame.get_last_applied_frame(world_env, sun)
	mount.rotation_degrees.y = 47.0
	var direction_after: Vector3 = sun.global_basis.z.normalized()
	var refreshed: Dictionary = SeedLightingFrame.sync_effective_atmosphere(world_env, sun)
	var live_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(world_env, sun)
	_expect(not direction_before.is_equal_approx(direction_after), "Parent transform changed the effective sun")
	_expect((refreshed["shader_global_sun_direction"] as Vector3).is_equal_approx(direction_after), "Published sun points toward the effective light")
	_expect((live_frame["sun"]["direction"] as Vector3).is_equal_approx(direction_after), "Applied frame reads the effective world-space light")
	_expect(live_frame["effective_signature"] != frame_before["effective_signature"], "Effective signature changes with the actual light")
	_expect(live_frame["frame_signature"] == frame_before["frame_signature"], "Resolved signature identifies the authored frame")
	var reapplied: Dictionary = SeedLightingFrame.apply_lighting_frame(live_frame, sun, world_env)
	_expect(bool(reapplied.get("deduplicated", false)), "Applying the same native frame preserves deduplication")

	var weather := SeedAtmosphereWeatherV2.new()
	weather.attach_to_world(world, sun, world_env)
	weather.set_everyday_weather("rain")
	weather.step_atmosphere(0.1, Vector3(6, 10, -5))
	var local_mist: FogVolume = weather.get_node("SeedValleyMistVolume") as FogVolume
	_expect(local_mist.visible and local_mist.material is FogMaterial, "Outdoor rain uses native local mist")
	_expect(local_mist.global_position.is_equal_approx(Vector3(6, 7, -5)), "Local valley mist follows the outdoor focus")
	_expect(world_env.environment.fog_density > float(fog_weights["Ultra"]), "Wet weather increases native aerial extinction")
	weather.step_atmosphere(0.1, Vector3(6, 10, -5), true)
	_expect(not local_mist.visible, "Shelter hides the weather-local valley mist")

	var water := SeedWaterDomainRenderer.new()
	water.bind_reflection_environment(world_env)
	water.attach_reflection_rig(world, "Ultra")
	var mirror: Camera3D = world.get_node("SeedWaterReflectionRig/PlanarReflectionViewport/PlanarReflectionCamera") as Camera3D
	_expect(mirror.environment == world_env.environment, "Planar reflection shares the live Environment resource")
	_expect(mirror.compositor.compositor_effects.is_empty(), "Planar reflection suppresses recursive compositor work")
	water.sync_lighting_frame(SeedLightingFrame.get_last_applied_frame(world_env, sun))
	_expect(is_instance_valid(mirror), "An unchanged reflection tier retains its camera")
	water.shutdown()
	weather.shutdown()
	SeedLightingFrame.clear_target_state(world_env, sun)
	world.free()

	for problem: String in _failures:
		print("FAIL ", problem)
	print("round4_sun failures=", _failures.size())
	quit(int(not _failures.is_empty()))


func _expect(condition: bool, message: String) -> void:
	if not condition:
		_failures.append(message)
