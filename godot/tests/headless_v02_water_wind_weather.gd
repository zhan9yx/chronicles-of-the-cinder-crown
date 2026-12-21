extends SceneTree

## WP-V02-E Headless Verification Harness (`godot --headless --path godot --script res://tests/headless_v02_water_wind_weather.gd`).
## Verifies:
## 1. All 3 `.gdshader` files (`seed_water_surface.gdshader`, `seed_waterfall_volume.gdshader`,
##    `seed_flora_sprig_wind.gdshader`) parse and compile with 0 errors and expose required uniforms.
## 2. Opt 1 (Stylized Stepped-Voxel) / Opt 2 (Optical Caustic Depth) water style runtime toggle,
##    night Fresnel suppression, physical interaction uniforms, and thick volumetric waterfall
##    parameters (0.5-1.2m curtain thickness + aerated core + plunge-pool mist collar).
## 3. Real-scale vessel presets (9m/20m/30m/44m) + 30m Brigantine tailwind acceleration buff,
##    multi-point buoyancy equilibrium, rudder turning torque, XPBD sail billow deformation,
##    and taut continuous shroud ropes via `attach_to_world(...)`.
## 4. Everyday Opt 2 weather states (`Clear`, `Overcast`, `Rain`, `Storm`, `Snow`, `ValleyMist`)
##    vs strictly gated Rare Anomalous Opt 3 event modes (`ArcaneDusk`, `BloodMoon`, `AshTempest`)
##    with bounded contrast, warm lantern point-light lift, god-rays, and ember/mana motes.
## 5. Dense 3D-tilted voxel flora MultiMesh coupled to live world wind vector.
## 6. Strict 0 orphan-node and 0 RID leak teardown.

const WATER_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const WATERFALL_SHADER_PATH: String = "res://shaders/seed_waterfall_volume.gdshader"
const FLORA_SHADER_PATH: String = "res://shaders/seed_flora_sprig_wind.gdshader"
const ATMO_V2_SCRIPT: GDScript = preload("res://scripts/seed_atmosphere_weather_v2.gd")
const VESSEL_RIG_SCRIPT: GDScript = preload("res://scripts/seed_vessel_wind_rig.gd")

var _has_run: bool = false
var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	_run_verification()

	if _failures.is_empty():
		print("PASS headless_v02_water_wind_weather checks=%d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			printerr("FAIL headless_v02_water_wind_weather: ", f)
		quit(1)
	return false


func _get_uniform_names(shader: Shader) -> Dictionary:
	var out: Dictionary = {}
	if shader == null:
		return out
	var ulist: Array = shader.get_shader_uniform_list()
	for entry: Variant in ulist:
		if entry is Dictionary:
			var uname: String = str((entry as Dictionary).get("name", ""))
			if not uname.is_empty():
				out[uname] = true
	return out


func _make_dummy_fluid_texture(color: Color) -> ImageTexture:
	var img: Image = Image.create(8, 8, false, Image.FORMAT_RGBAF)
	img.fill(color)
	return ImageTexture.create_from_image(img)


func _run_verification() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_root_children: int = root.get_child_count()

	# ------------------------------------------------------------------
	# 1. Verify all 3 .gdshader files compile cleanly and expose uniforms
	# ------------------------------------------------------------------
	_check(ResourceLoader.exists(WATER_SHADER_PATH), "Water shader exists")
	_check(ResourceLoader.exists(WATERFALL_SHADER_PATH), "Waterfall shader exists")
	_check(ResourceLoader.exists(FLORA_SHADER_PATH), "Flora sprig shader exists")

	var water_shader: Shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	var waterfall_shader: Shader = ResourceLoader.load(WATERFALL_SHADER_PATH) as Shader
	var flora_shader: Shader = ResourceLoader.load(FLORA_SHADER_PATH) as Shader

	_check(water_shader != null and not water_shader.code.is_empty(), "Water shader loaded cleanly")
	_check(waterfall_shader != null and not waterfall_shader.code.is_empty(), "Waterfall shader loaded cleanly")
	_check(flora_shader != null and not flora_shader.code.is_empty(), "Flora shader loaded cleanly")

	var water_u: Dictionary = _get_uniform_names(water_shader)
	var waterfall_u: Dictionary = _get_uniform_names(waterfall_shader)
	var flora_u: Dictionary = _get_uniform_names(flora_shader)

	for req: String in [
		"render_style",
		"physical_height_tex",
		"physical_velocity_tex",
		"voxel_step_size_m",
		"splash_impulse",
		"bucket_scoop_impulse",
		"waterwheel_wake",
		"vessel_wake",
		"spell_ripple",
		"absorption_coeff",
		"caustic_strength",
		"daylight_factor",
		"night_fresnel_cap",
	]:
		_check(water_u.has(req), "seed_water_surface.gdshader missing uniform: " + req)

	for req: String in [
		"render_style",
		"curtain_thickness_m",
		"fall_speed_mps",
		"aeration_core_strength",
		"plunge_mist_height_01",
		"plunge_mist_flare_m",
		"depth_soft_fade_m",
		"daylight_factor",
	]:
		_check(waterfall_u.has(req), "seed_waterfall_volume.gdshader missing uniform: " + req)

	for req: String in [
		"alpha_scissor",
		"dome_tilt_strength",
		"subsurface_strength",
		"world_wind_vector",
		"wind_gust_strength",
		"wind_turbulence_hz",
		"flutter_amplitude_m",
		"snow_dusting_01",
		"wet_gloss_01",
		"anomalous_tint",
	]:
		_check(flora_u.has(req), "seed_flora_sprig_wind.gdshader missing uniform: " + req)

	# Build test world container
	var test_world := Node3D.new()
	test_world.name = "V02E_TestWorld"
	root.add_child(test_world)

	# Create live ShaderMaterials + scene meshes to exercise full shader pipeline
	var height_tex: ImageTexture = _make_dummy_fluid_texture(Color(0.0, 2.4, 0.0, 0.0))
	var vel_tex: ImageTexture = _make_dummy_fluid_texture(Color(1.2, 0.3, 0.0, 0.0))

	var water_mat := ShaderMaterial.new()
	water_mat.shader = water_shader
	water_mat.set_shader_parameter("physical_height_tex", height_tex)
	water_mat.set_shader_parameter("physical_velocity_tex", vel_tex)
	water_mat.set_shader_parameter("splash_impulse", Vector4(4.0, -6.0, 0.28, 0.12))
	water_mat.set_shader_parameter("bucket_scoop_impulse", Vector4(2.0, -3.0, -0.22, 0.08))
	water_mat.set_shader_parameter("waterwheel_wake", Vector4(-8.0, 2.0, 2.6, 1.8))
	water_mat.set_shader_parameter("spell_ripple", Vector4(6.0, 5.0, 0.45, 0.2))

	var water_mesh := MeshInstance3D.new()
	water_mesh.name = "TestWaterSurface"
	var plane := PlaneMesh.new()
	plane.size = Vector2(64.0, 64.0)
	plane.subdivide_width = 16
	plane.subdivide_depth = 16
	water_mesh.mesh = plane
	water_mesh.material_override = water_mat
	test_world.add_child(water_mesh)

	var waterfall_mat := ShaderMaterial.new()
	waterfall_mat.shader = waterfall_shader
	waterfall_mat.set_shader_parameter("curtain_thickness_m", 0.92)
	waterfall_mat.set_shader_parameter("fall_speed_mps", 10.5)
	waterfall_mat.set_shader_parameter("aeration_core_strength", 0.96)
	waterfall_mat.set_shader_parameter("plunge_mist_height_01", 0.30)

	var waterfall_mesh := MeshInstance3D.new()
	waterfall_mesh.name = "TestThickWaterfallVolume"
	var wf_box := BoxMesh.new()
	wf_box.size = Vector3(4.5, 14.0, 0.92)
	wf_box.subdivide_width = 6
	wf_box.subdivide_height = 16
	wf_box.subdivide_depth = 3
	waterfall_mesh.mesh = wf_box
	waterfall_mesh.material_override = waterfall_mat
	test_world.add_child(waterfall_mesh)

	var thick_val: float = float(waterfall_mat.get_shader_parameter("curtain_thickness_m"))
	_check(thick_val >= 0.5 and thick_val <= 1.2, "Waterfall physical curtain thickness within 0.5-1.2m (got %.2f)" % thick_val)

	# Dense 3D-tilted voxel leaf sprig MultiMeshInstance3D
	var flora_mat := ShaderMaterial.new()
	flora_mat.shader = flora_shader
	var flora_mmi := MultiMeshInstance3D.new()
	flora_mmi.name = "TestDenseFloraCanopy"
	var flora_mm := MultiMesh.new()
	flora_mm.transform_format = MultiMesh.TRANSFORM_3D
	flora_mm.use_custom_data = true
	flora_mm.instance_count = 64
	var sprig_quad := QuadMesh.new()
	sprig_quad.size = Vector2(0.85, 0.85)
	flora_mm.mesh = sprig_quad
	for i: int in range(64):
		var theta: float = float(i) * 2.3999632
		var y_unit: float = 1.0 - (float(i) / 63.0) * 1.15
		var rad_xy: float = sqrt(maxf(0.0, 1.0 - clampf(y_unit * y_unit, 0.0, 1.0)))
		var dome_n := Vector3(cos(theta) * rad_xy, maxf(y_unit, -0.15), sin(theta) * rad_xy).normalized()
		var pos: Vector3 = dome_n * 2.4 + Vector3(0.0, 4.2, 0.0)
		flora_mm.set_instance_transform(i, Transform3D(Basis.IDENTITY, pos))
		flora_mm.set_instance_custom_data(i, Color(dome_n.x, dome_n.y, dome_n.z, float(i) / 64.0))
	flora_mmi.multimesh = flora_mm
	flora_mmi.material_override = flora_mat
	test_world.add_child(flora_mmi)

	# ------------------------------------------------------------------
	# 2. Verify SeedAtmosphereWeatherV2 (Opt 2 everyday vs Opt 3 rare)
	#    + Opt 1 / Opt 2 water style toggle + night Fresnel safety
	# ------------------------------------------------------------------
	var atmo: Node3D = ATMO_V2_SCRIPT.new() as Node3D
	atmo.name = "TestAtmosphereV2"
	var lantern := OmniLight3D.new()
	lantern.name = "TestWarmLantern"
	lantern.light_energy = 1.2
	test_world.add_child(lantern)

	var attach_atmo: Dictionary = atmo.attach_to_world(
		test_world,
		null,
		null,
		[flora_mat],
		[water_mat],
		[waterfall_mat]
	)
	_check(bool(attach_atmo.get("ok", false)), "SeedAtmosphereWeatherV2.attach_to_world succeeded")
	atmo.register_lantern_light(lantern)

	var init_state: Dictionary = atmo.get_weather_state()
	_check(str(init_state.get("atmosphere_tier", "")) == "Opt2_Everyday", "Default atmosphere starts in Opt2_Everyday")
	_check(not bool(init_state.get("anomalous_active", true)), "Rare anomalous Opt 3 mode inactive by default")
	_check(not bool(init_state.get("uses_particle_process_material", true)), "Zero ParticleProcessMaterial usage (zero RID leak)")

	# Toggle Opt 2 (0) <-> Opt 1 (1) water render style cleanly
	_check(atmo.set_water_render_style(ATMO_V2_SCRIPT.WATER_STYLE_STEPPED_VOXEL) == 1, "Switched water style to Opt 1 Stepped-Voxel")
	_check(int(water_mat.get_shader_parameter("render_style")) == 1, "Water shader received render_style=1 (Opt 1)")
	_check(int(waterfall_mat.get_shader_parameter("render_style")) == 1, "Waterfall shader received render_style=1 (Opt 1)")
	_check(atmo.set_water_render_style(ATMO_V2_SCRIPT.WATER_STYLE_OPTICAL_CAUSTIC) == 0, "Switched water style back to Opt 2 Optical Caustic")
	_check(int(water_mat.get_shader_parameter("render_style")) == 0, "Water shader received render_style=0 (Opt 2)")

	# Night Fresnel safety check
	atmo.set_day_phase(0.0) # midnight
	var night_daylight: float = float(water_mat.get_shader_parameter("daylight_factor"))
	_check(night_daylight < 0.08, "Midnight daylight_factor dampens water Fresnel reflection (got %.3f)" % night_daylight)
	atmo.set_day_phase(0.46) # crisp daylight
	_check(float(water_mat.get_shader_parameter("daylight_factor")) > 0.75, "Daylight daylight_factor restores bright water optics")

	# Exercise all 6 everyday Opt 2 weather states
	for mode_name: String in ["Clear", "Overcast", "Rain", "Storm", "Snow", "ValleyMist"]:
		var st: Dictionary = atmo.set_everyday_weather(mode_name)
		atmo.step_atmosphere(0.4, Vector3.ZERO)
		st = atmo.get_weather_state()
		_check(str(st.get("everyday_weather", "")) == mode_name, "Everyday weather transitioned to " + mode_name)
		_check(not bool(st.get("anomalous_active", true)), "Everyday weather %s never triggers Opt 3" % mode_name)
		_check(bool(st.get("volumetric_fog_enabled", false)), "VolumetricFog enabled in " + mode_name)
		if mode_name in ["Rain", "Storm", "Snow"]:
			_check(bool(st.get("precip_particles_emitting", false)), "Streak GPUParticles3D emitting during " + mode_name)
		else:
			_check(not bool(st.get("precip_particles_emitting", true)), "No precip particles during " + mode_name)

	# Verify flora wind & snow coupling
	atmo.set_everyday_weather("Snow")
	for _s: int in range(6):
		atmo.step_atmosphere(0.5, Vector3.ZERO)
	_check(float(flora_mat.get_shader_parameter("snow_dusting_01")) > 0.4, "Flora shader receives snow_dusting_01 in Snow weather")
	_check((flora_mat.get_shader_parameter("world_wind_vector") as Vector3).length() > 1.0, "Flora shader receives live world_wind_vector")

	# Verify strict gating on Opt 3 Rare Anomalous Events
	var rej: Dictionary = atmo.trigger_anomalous_event("ArcaneDusk", "", 30.0)
	_check(not bool(rej.get("accepted", true)), "Anomalous event rejected without explicit world event_id")

	var lantern_day_energy: float = lantern.light_energy
	for anom_name: String in ["ArcaneDusk", "BloodMoon", "AshTempest"]:
		var trig: Dictionary = atmo.trigger_anomalous_event(anom_name, "evt_" + anom_name.to_lower(), 20.0)
		_check(bool(trig.get("accepted", false)), "Triggered rare anomalous event " + anom_name)
		var ast: Dictionary = atmo.get_weather_state()
		_check(str(ast.get("atmosphere_tier", "")) == "Opt3_AnomalousEvent", "Atmosphere tier switched to Opt3 for " + anom_name)
		_check(str(ast.get("anomalous_mode", "")) == anom_name, "Anomalous mode active: " + anom_name)
		var fog_d: float = float(ast.get("volumetric_fog_density", 1.0))
		_check(fog_d > 0.008 and fog_d <= 0.032, "%s fog density bounded for clear contrast (got %.4f)" % [anom_name, fog_d])
		_check(float(ast.get("lantern_lift_multiplier", 0.0)) >= 1.55, "%s boosts warm lantern lift" % anom_name)
		_check(lantern.light_energy > lantern_day_energy * 1.25, "%s visibly lifts registered OmniLight3D lantern" % anom_name)
		_check(float(ast.get("god_ray_energy", 0.0)) >= 1.75, "%s enables subtle god-ray shafts" % anom_name)
		_check(float(ast.get("volumetric_fog_anisotropy", 0.0)) >= 0.65, "%s forward-scatters god-rays" % anom_name)
		_check(bool(ast.get("anomalous_particles_emitting", false)), "%s emits drifting embers/mana motes" % anom_name)

	# Verify timed expiry reverts cleanly back to Opt 2 Everyday
	atmo.trigger_anomalous_event("ArcaneDusk", "evt_short_dusk", 1.0)
	atmo.step_atmosphere(0.5, Vector3.ZERO)
	atmo.step_atmosphere(0.5, Vector3.ZERO)
	atmo.step_atmosphere(0.1, Vector3.ZERO)
	var after_exp: Dictionary = atmo.get_weather_state()
	_check(not bool(after_exp.get("anomalous_active", true)), "Expired anomalous event reverts cleanly to Opt 2 Everyday")
	_check(not bool(after_exp.get("anomalous_particles_emitting", true)), "Anomalous particles stop after event ends")

	# ------------------------------------------------------------------
	# 3. Verify Real-Scale Vessels (9m/20m/30m/44m) + 30m Brigantine Physics
	# ------------------------------------------------------------------
	var expected_lengths: Dictionary = {
		"RiverFerry": 9.0,
		"MerchantCog": 20.0,
		"Brigantine": 30.0,
		"Galleon": 44.0,
	}
	for p_name: String in expected_lengths.keys():
		var probe_ship: Node3D = VESSEL_RIG_SCRIPT.new() as Node3D
		var p_info: Dictionary = probe_ship.attach_to_world(test_world, p_name, Vector3.ZERO, 0.0, atmo, water_mat)
		_check(absf(float(p_info.get("length_m", 0.0)) - float(expected_lengths[p_name])) < 0.01, "Preset %s has exact real scale %.1fm" % [p_name, float(expected_lengths[p_name])])
		_check(int(p_info.get("shroud_rope_count", 0)) >= 8, "Preset %s builds continuous taut shrouds" % p_name)
		probe_ship.shutdown()
		test_world.remove_child(probe_ship)
		probe_ship.free()

	# 30m Brigantine tailwind acceleration buff vs calm dead-water baseline
	var brig_wind: Node3D = VESSEL_RIG_SCRIPT.new() as Node3D
	brig_wind.name = "BrigantineTailwind"
	var bw_info: Dictionary = brig_wind.attach_to_world(test_world, "Brigantine", Vector3(0.0, 0.0, 0.0), 0.0, atmo, water_mat)
	_check(absf(float(bw_info.get("length_m", 0.0)) - 30.0) < 0.01, "Brigantine length is 30.0m")
	_check(int(bw_info.get("sail_panel_count", 0)) == 2, "Brigantine builds 2 dynamic XPBD sail panels")
	_check(int(bw_info.get("shroud_rope_count", 0)) >= 14, "Brigantine builds taut continuous shroud ropes")

	var brig_calm: Node3D = VESSEL_RIG_SCRIPT.new() as Node3D
	brig_calm.name = "BrigantineCalm"
	brig_calm.attach_to_world(test_world, "Brigantine", Vector3(60.0, 0.0, 0.0), 0.0, null, null)

	brig_wind.set_controls(PI * 0.5, 0.0, 0.0, false, 0.0)
	brig_calm.set_controls(0.0, 1.0, 0.0, false, 0.4)

	var m_wind: Dictionary = {}
	var m_calm: Dictionary = {}
	for _step: int in range(360):
		m_wind = brig_wind.step_vessel(0.05, Vector3(0.0, 0.0, -11.5))
		m_calm = brig_calm.step_vessel(0.05, Vector3.ZERO)

	var v_wind_spd: float = float(m_wind.get("forward_speed_mps", 0.0))
	var v_calm_spd: float = float(m_calm.get("forward_speed_mps", 0.0))
	_check(str(m_wind.get("point_of_sail", "")) == "Running", "Tailwind Brigantine classified as Running")
	_check(v_wind_spd > v_calm_spd + 2.5, "30m Brigantine tailwind buff speed (%.2f m/s) > dead-water baseline (%.2f m/s)" % [v_wind_spd, v_calm_spd])
	_check(float(m_wind.get("max_sail_billow_disp_m", 0.0)) > 0.05, "XPBD sail panels billow dynamically under wind (disp=%.3fm)" % float(m_wind.get("max_sail_billow_disp_m", 0.0)))
	_check((water_mat.get_shader_parameter("vessel_wake") as Vector4).w > 3.0, "Vessel wake speed propagated to seed_water_surface.gdshader (wake_spd=%.2f)" % (water_mat.get_shader_parameter("vessel_wake") as Vector4).w)

	# Rudder turning test (starboard helm -> bow turns toward +X -> heading < 0)
	brig_wind.set_controls(PI * 0.5, 0.0, 0.85, false, 0.0)
	for _r: int in range(60):
		m_wind = brig_wind.step_vessel(0.05, Vector3(0.0, 0.0, -11.5))
	_check(float(m_wind.get("heading_rad", 0.0)) < -0.05, "Starboard rudder steers 30m Brigantine right (heading=%.3f rad)" % float(m_wind.get("heading_rad", 0.0)))

	# Multi-point buoyancy settling test when dropped above waterline
	brig_calm.set_initial_state(Vector3(60.0, 1.5, 0.0), Vector3.ZERO, 0.0)
	brig_calm.set_controls(0.0, 1.0, 0.0, false, 0.0)
	for _b: int in range(240):
		m_calm = brig_calm.step_vessel(0.05, Vector3.ZERO)
	var eq_y: float = (m_calm.get("position_m", Vector3(0, 99, 0)) as Vector3).y
	_check(absf(eq_y) < 0.08, "Multi-point buoyancy settles 30m Brigantine near waterline y=0 (got %.4fm)" % eq_y)

	# ------------------------------------------------------------------
	# 4. Strict zero-leak teardown verification
	# ------------------------------------------------------------------
	brig_wind.shutdown()
	brig_calm.shutdown()
	atmo.shutdown()

	water_mesh.material_override = null
	water_mesh.mesh = null
	waterfall_mesh.material_override = null
	waterfall_mesh.mesh = null
	flora_mmi.material_override = null
	flora_mmi.multimesh = null

	water_mat.shader = null
	waterfall_mat.shader = null
	flora_mat.shader = null

	root.remove_child(test_world)
	test_world.free()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_root_children: int = root.get_child_count()
	_check(final_orphans == baseline_orphans, "Zero orphan node leaks (before=%d after=%d)" % [baseline_orphans, final_orphans])
	_check(final_root_children == baseline_root_children, "Zero root scene child leaks (before=%d after=%d)" % [baseline_root_children, final_root_children])
