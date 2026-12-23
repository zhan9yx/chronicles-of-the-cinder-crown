extends SceneTree

## godot --headless --path godot --script res://tests/headless_vt_water.gd
## Checks the render inputs and lifecycle. Native Forward+ pixels and timing
## remain separate acceptance criteria.

var _failures: PackedStringArray = []


func _check(condition: bool, message: String) -> void:
	if not condition:
		_failures.append(message)
		printerr("FAIL ", message)


func _material(path: String, required_uniform: String) -> ShaderMaterial:
	var material := ShaderMaterial.new()
	material.shader = load(path) as Shader
	if material.shader != null:
		for uniform_info: Dictionary in material.shader.get_shader_uniform_list():
			if uniform_info.get("name") == required_uniform:
				return material
	_check(false, "%s missing %s" % [path, required_uniform])
	return material


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "headless display required")
	var renderer := SeedWaterDomainRenderer.new()
	var coast := _material(SeedWaterDomainRenderer.WATER_SURFACE_SHADER_PATH, "use_vertex_shoreline_data")
	var river := _material(SeedWaterDomainRenderer.RIVER_SURFACE_SHADER_PATH, "bank_bounds_xz")
	var fall := _material(SeedWaterDomainRenderer.WATERFALL_VOLUME_SHADER_PATH, "optics_tier")
	var host := Node3D.new()
	root.add_child(host)
	var mesh_node := MeshInstance3D.new()
	var fixture := QuadMesh.new()
	fixture.size = Vector2(1.0, 4.0)
	mesh_node.mesh = fixture
	mesh_node.scale.y = 1.5
	host.add_child(mesh_node)
	var mist := Node3D.new()
	host.add_child(mist)
	renderer.register_water_material(coast)
	renderer.register_river_material(river)
	renderer.register_waterfall_material(fall, mesh_node, mist)
	_check(fall.get_shader_parameter("drop_height_m") == 6.0, "scaled drop measured from installed mesh")

	# A still contact, moving inflow, deep sea and dry edge in the same grid.
	var depth := {
		"width": 2, "height": 2, "bounds_xz": [100.0, -82.0, 102.0, -80.0],
		"water_depth_m": [0.18, 2.6, 7.0, 0.0],
	}
	var velocity := {"vx": [0.0, 0.8, 0.1, 0.0], "vz": [0.0, -0.5, 0.0, 0.0]}
	var shore := {
		"shore_distance_m": [0.04, 4.0, 35.0, -1.0],
		"foam_01": [1.0, 0.0, 0.0, 0.0], "pier_foam_01": [0.75, 0.0, 0.0, 0.0],
		"inflow_foam_01": [0.0, 0.85, 0.0, 0.0],
	}
	var wheel := Vector4(101.0, -81.0, 2.4, 1.5)
	var vessel := Vector4(100.0, -81.0, 0.2, 4.0)
	var result := renderer.bind_water_domain(depth, velocity, shore, {
		"waterwheel_wake": wheel, "vessel_wake": vessel, "quality_tier": "High",
		"sluice_open": true, "discharge_rate": 0.64, "sim_time": 2.0,
	})
	_check(result.get("ok", false), "nonconstant bathymetry accepted")
	if result.get("ok", false):
		var fields := renderer.get_textures()
		var contact := (fields["shoreline_foam_tex"] as ImageTexture).get_image()
		var heights := (fields["physical_height_tex"] as ImageTexture).get_image()
		var currents := (fields["physical_velocity_tex"] as ImageTexture).get_image()
		_check(contact.get_pixel(0, 0).g == 0.75 and contact.get_pixel(1, 0).b > 0.8, "contact and inflow masks retained")
		_check(heights.get_pixel(0, 0).b == 0.0 and heights.get_pixel(0, 0).a == 0.0, "stationary quay cannot inject impact")
		_check(currents.get_pixel(1, 0).b == 0.0 and currents.get_pixel(1, 0).r > 0.79, "horizontal inflow cannot inject splash")
		_check(heights.get_pixel(0, 1).g == 7.0 and heights.get_pixel(1, 1).g == 0.0, "deep and dry depths preserved")
		_check(river.get_shader_parameter("bank_bounds_xz") == Vector4(100, -82, 102, -80), "bank follows displaced domain")
		_check(mesh_node.visible and mist.visible, "flow opens fall and mist")
		_check(fall.get_shader_parameter("optics_tier") == 3, "high detail cascade")
		renderer.set_quality_tier("Low")
		_check(fall.get_shader_parameter("optics_tier") == 1 and river.get_shader_parameter("optics_tier") == 1, "low detail cascade and river")
		_check(coast.get_shader_parameter("reflection_tier") == 0 and not coast.get_shader_parameter("has_planar_reflection_tex"), "low cost coast without planar pass")
		_check(coast.get_shader_parameter("waterwheel_wake") == wheel and river.get_shader_parameter("boat_pos_speed") == vessel, "quality preserves wheel and vessel")
		_check(coast.get_shader_parameter("bathymetry_depth_tex") == fields["bathymetry_depth_tex"], "quality reuses physical fields")
		renderer.update_wakes({"delta_s": 0.5})
		_check(fall.get_shader_parameter("sim_time") == 2.5, "cascade follows wake clock")
		fall.set_shader_parameter("sim_time", 8.0)
		renderer.update_sluice_waterfall_state({"sluice_open": false, "discharge_rate": 1.2})
		_check(fall.get_shader_parameter("sim_time") == 8.0, "gate cannot rewind external atmosphere clock")
		_check(not mesh_node.visible and not mist.visible and fall.get_shader_parameter("discharge_rate") == 0.0, "closed gate rejects stale flow")
		renderer.sync_lighting_frame({"metrics": {"daylight_factor": 0.0, "is_night": true}})
		_check(fall.get_shader_parameter("daylight_factor") == 0.0 and coast.get_shader_parameter("sun_glint_cap") == 0.0, "night disables solar contribution")
		_check(renderer.get_physics_mutation_count() == 0, "visual changes leave physics untouched")
	renderer.shutdown()
	host.free()
	if _failures.is_empty():
		print("PASS headless_vt_water native_visual_pending native_gpu_perf_pending")
	quit(0 if _failures.is_empty() else 1)
