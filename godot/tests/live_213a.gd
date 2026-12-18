extends SceneTree

## Live SceneTree acceptance test harness for Seat 213A (M2 Wave 213).
## Supports `-- --case 213a`.
## Verifies:
##   1. Loading seed_clouds.gdshader and seed_mist.gdshader as valid Godot Shaders.
##   2. Live instantiation of AtmosphereController + WeatherVolumeController with
##      DirectionalLight3D, WorldEnvironment, cloud dome MeshInstance3D, and FogVolume.
##   3. Exercising all 4 RTX 30-series quality tiers (low, medium, high, ultra) with
##      shader uniform verification and strict weather-rule invariance.
##   4. Clean teardown with 0 leaked RIDs and 0 leaked SceneTree nodes.

var _has_started: bool = false
var _case_name: String = "213a"
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true
	_case_name = _parse_case_arg()

	var ok: bool = _run_live_213a()
	if ok:
		print("PASS live_213a case=%s" % _case_name)
		quit(0)
	else:
		printerr("FAIL live_213a case=%s reason=%s" % [_case_name, _failure_reason])
		quit(1)
	return false


func _parse_case_arg() -> String:
	var all_args: PackedStringArray = OS.get_cmdline_user_args()
	if all_args.is_empty():
		all_args = OS.get_cmdline_args()
	for i: int in range(all_args.size()):
		var arg: String = all_args[i]
		if arg == "--case" and i + 1 < all_args.size():
			return all_args[i + 1].strip_edges()
		if arg.begins_with("--case="):
			return arg.substr(7).strip_edges()
	return "213a"


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_live_213a() -> bool:
	var root_children_before: int = root.get_child_count()
	var ok: bool = true

	# 1. Verify both Wave 213A shaders load cleanly
	var cloud_shader_res: Resource = load(AtmosphereController.CLOUD_SHADER_PATH)
	var mist_shader_res: Resource = load(WeatherVolumeController.MIST_SHADER_PATH)
	if not (cloud_shader_res is Shader):
		ok = _fail("seed_clouds_shader_load_failed")
	elif (cloud_shader_res as Shader).code.strip_edges().is_empty():
		ok = _fail("seed_clouds_shader_code_empty")

	if ok:
		if not (mist_shader_res is Shader):
			ok = _fail("seed_mist_shader_load_failed")
		elif (mist_shader_res as Shader).code.strip_edges().is_empty():
			ok = _fail("seed_mist_shader_code_empty")

	# 2. Build live scene nodes
	var sun := DirectionalLight3D.new()
	sun.name = "LiveSun213A"
	var world_env := WorldEnvironment.new()
	world_env.name = "LiveWorldEnv213A"
	var cloud_dome := MeshInstance3D.new()
	cloud_dome.name = "LiveCloudDome213A"
	var sphere := SphereMesh.new()
	sphere.radius = 120.0
	sphere.height = 240.0
	cloud_dome.mesh = sphere

	var cloud_mat := ShaderMaterial.new()
	if cloud_shader_res is Shader:
		cloud_mat.shader = cloud_shader_res as Shader
	cloud_dome.material_override = cloud_mat

	var atmo := AtmosphereController.new()
	atmo.name = "LiveAtmosphereController213A"
	var vol := WeatherVolumeController.new()
	vol.name = "LiveWeatherVolumeController213A"

	root.add_child(sun)
	root.add_child(world_env)
	root.add_child(cloud_dome)
	root.add_child(atmo)
	root.add_child(vol)

	atmo.bind_targets(sun, world_env)
	atmo.bind_cloud_material(cloud_mat)
	vol.configure_valley_mist(Vector3(0.0, 2.0, 0.0), Vector3(40.0, 12.0, 40.0), 0.10, 0.35)
	vol.register_thermal_plume("live_forge", Vector3(1.5, 0.0, -2.0), 240.0, true, 1.5, false)
	vol.register_doorway_portal("live_door", Vector3(4.0, 0.0, -2.0), Vector3(1.0, 0.0, 0.0), Vector2(1.4, 2.2), true)

	if ok:
		var mist_mat: ShaderMaterial = vol.get_mist_material()
		if mist_mat == null or not (mist_mat.shader is Shader):
			ok = _fail("mist_material_shader_not_bound")

	# 3. Exercise all 4 RTX 30-series quality tiers
	var frame: Dictionary = {
		"region_id": "cinder_valley",
		"tick": 14400,
		"wind_vector": [4.5, 0.0, -1.2],
		"wind_speed_mps": 4.657,
		"solar_elevation_rad": 0.38,
		"solar_intensity_01": 0.62,
		"cloud_cover_01": 0.56,
		"rain_flux_mm_h": 5.5,
		"snow_flux_mm_h": 0.0,
		"temperature_c": 13.0,
		"roof_shelter_01": 0.0,
		"is_indoors": false,
		"dt": 0.016,
		"paused": false,
	}

	var expected_cloud_steps: Dictionary = {"low": 4, "medium": 8, "high": 16, "ultra": 24}
	var expected_mist_steps: Dictionary = {"low": 24, "medium": 48, "high": 64, "ultra": 96}
	var baseline_rules: Dictionary = {}

	if ok:
		for tier_name: String in ["low", "medium", "high", "ultra"]:
			var atmo_out: Dictionary = atmo.apply_frame(frame, tier_name)
			var vol_out: Dictionary = vol.step_volumes(0.016, frame, tier_name, false)
			var rules: Dictionary = atmo_out.get("weather_rules", {}) as Dictionary

			if baseline_rules.is_empty():
				baseline_rules = rules.duplicate(true)
			else:
				for k: Variant in baseline_rules.keys():
					if rules.get(k) != baseline_rules.get(k):
						ok = _fail("live_tier_%s_mutated_%s" % [tier_name, str(k)])
						break
			if not ok:
				break

			var shader_cloud_steps: int = int(cloud_mat.get_shader_parameter("cloud_steps"))
			if shader_cloud_steps != int(expected_cloud_steps[tier_name]):
				ok = _fail("live_cloud_steps_mismatch_%s_%d" % [tier_name, shader_cloud_steps])
				break

			var mist_mat_live: ShaderMaterial = vol.get_mist_material()
			var shader_mist_steps: int = int(mist_mat_live.get_shader_parameter("mist_steps"))
			if shader_mist_steps != int(expected_mist_steps[tier_name]):
				ok = _fail("live_mist_steps_mismatch_%s_%d" % [tier_name, shader_mist_steps])
				break

			if int(vol_out.get("active_plume_count", 0)) < 1:
				ok = _fail("live_plume_inactive_%s" % tier_name)
				break

	# 4. Clean teardown and verify 0 leaked RIDs / nodes
	var atmo_shutdown: Dictionary = atmo.shutdown()
	var vol_shutdown: Dictionary = vol.shutdown()

	for n: Node in [vol, atmo, cloud_dome, world_env, sun]:
		if n != null and is_instance_valid(n):
			if n.get_parent() != null:
				n.get_parent().remove_child(n)
			n.free()

	if ok and int(atmo_shutdown.get("tracked_rids", -1)) != 0:
		ok = _fail("live_atmo_rid_leak")
	if ok and int(vol_shutdown.get("tracked_rids", -1)) != 0:
		ok = _fail("live_vol_rid_leak")
	if ok and root.get_child_count() != root_children_before:
		ok = _fail("live_root_node_leak")

	return ok
