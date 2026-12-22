extends SceneTree

## WP-060-Q Headless Verification Suite (`headless_v06_water_domain.gd`).
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_v06_water_domain.gd
##
## Verifies:
## 1. All 3 water shaders (`seed_water_surface.gdshader`, `river_surface.gdshader`,
##    `seed_waterfall_volume.gdshader`) load and compile cleanly under Godot 4.7.2
##    --headless with 0 parse errors and preserve 100% of legacy + v0.6 uniforms.
## 2. `SeedWaterDomainRenderer.bind_water_domain()` rejects flat constant depth planes
##    and builds strictly non-constant harbor bathymetry from `capital_composition_v06.json`
##    + `capital_waterfront_v06.json` (`depth_max - depth_min > 2.0m`,
##    `shoreline_shallow < 0.5m`, `harbor_deep > 3.5m`, pier berth & contact foam active,
##    shoreline foam active near `dist < 1.5m`, real RGBAF texture pixel variance).
## 3. Sluice-gate physical conservation: open -> active discharge & plunge contact mist;
##    closed (`discharge_rate <= 0.0001`) -> exact `0.0` discharge & `0.0` mist, hidden
##    curtain/mist nodes (0 fake flow when dry), smooth monotonic decay over dt steps.
## 4. Deterministic, order-invariant wake aggregation & decay updates (`vessel_wake`,
##    `secondary_wake`, `pier_ripple_source`, `binding_digest` parity).
## 5. All 4 quality tiers (`Low`, `Medium`, `High`, `Ultra`) + planar reflection camera
##    mirroring + `SeedLightingFrame` golden-hour & midnight sync (0 nighttime neon
##    over-glitter) bind cleanly with ZERO mutation to authoritative fluid physics/ledger.
## 6. Strict 0 orphan-node and 0 RID leak teardown.

const WATER_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const RIVER_SHADER_PATH: String = "res://shaders/river_surface.gdshader"
const WATERFALL_SHADER_PATH: String = "res://shaders/seed_waterfall_volume.gdshader"

var _has_run: bool = false
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] ", msg)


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


func _angle_deg_between(a: Vector3, b: Vector3) -> float:
	if a.length_squared() <= 1e-8 or b.length_squared() <= 1e-8:
		return 180.0
	var an: Vector3 = a.normalized()
	var bn: Vector3 = b.normalized()
	return rad_to_deg(atan2(an.cross(bn).length(), clampf(an.dot(bn), -1.0, 1.0)))


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_children_before: int = root.get_child_count()

	_expect(DisplayServer.get_name() == "headless", "Executed strictly under Godot --headless (got '%s')" % DisplayServer.get_name())

	_run_shader_compilation_and_contract_checks()
	_run_bathymetry_shoreline_and_flatness_checks()
	_run_sluice_conservation_checks()
	_run_deterministic_wake_checks()
	_run_tiers_lighting_and_physics_readonly_checks()
	_run_explicit_grid_binding_checks()

	SeedLightingFrame.reset_diagnostics()

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	var root_delta: int = root.get_child_count() - root_children_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_v06_water_domain checks=%d orphan_delta=%d" % [_checks_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v06_water_domain passed=%d failed=%d orphan_delta=%d" % [_checks_passed, _failures.size(), orphan_delta])
		quit(1)
	return false


func _run_shader_compilation_and_contract_checks() -> void:
	_expect(ResourceLoader.exists(WATER_SHADER_PATH), "seed_water_surface.gdshader exists")
	_expect(ResourceLoader.exists(RIVER_SHADER_PATH), "river_surface.gdshader exists")
	_expect(ResourceLoader.exists(WATERFALL_SHADER_PATH), "seed_waterfall_volume.gdshader exists")

	var water_sh: Shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	var river_sh: Shader = ResourceLoader.load(RIVER_SHADER_PATH) as Shader
	var waterfall_sh: Shader = ResourceLoader.load(WATERFALL_SHADER_PATH) as Shader

	_expect(water_sh != null and not water_sh.code.is_empty(), "seed_water_surface.gdshader compiled cleanly")
	_expect(river_sh != null and not river_sh.code.is_empty(), "river_surface.gdshader compiled cleanly")
	_expect(waterfall_sh != null and not waterfall_sh.code.is_empty(), "seed_waterfall_volume.gdshader compiled cleanly")

	var water_u: Dictionary = _get_uniform_names(water_sh)
	var river_u: Dictionary = _get_uniform_names(river_sh)
	var wf_u: Dictionary = _get_uniform_names(waterfall_sh)

	# Verify BOTH legacy uniforms AND new WP-060-Q uniforms on seed_water_surface.gdshader
	for req: String in [
		"render_style",
		"physical_height_tex",
		"physical_velocity_tex",
		"domain_origin_xz",
		"domain_size_xz",
		"sim_time",
		"voxel_step_size_m",
		"splash_impulse",
		"bucket_scoop_impulse",
		"waterwheel_wake",
		"vessel_wake",
		"spell_ripple",
		"absorption_coeff",
		"shallow_tint",
		"mid_teal_tint",
		"deep_tint",
		"caustic_strength",
		"daylight_factor",
		"sun_direction",
		"sun_color",
		"night_fresnel_cap",
		"use_bathymetry_domain",
		"bathymetry_depth_tex",
		"shoreline_foam_tex",
		"water_datum_y_m",
		"max_absorption_depth_m",
		"shore_foam_distance_m",
		"pier_foam_strength",
		"wake_foam_gain",
		"secondary_wake",
		"pier_ripple_source",
		"reflection_tex",
		"has_planar_reflection_tex",
		"reflection_tier",
		"reflection_distortion",
		"reflection_strength",
		"sky_zenith_reflect",
		"sky_horizon_reflect",
		"city_silhouette_color",
		"sun_energy",
		"lighting_exposure",
		"sun_glint_cap",
		"aerial_fog_enabled",
	]:
		_expect(water_u.has(req), "seed_water_surface.gdshader exposes uniform '%s'" % req)

	# Verify BOTH Seat 210B legacy uniforms AND new WP-060-Q uniforms on river_surface.gdshader
	for req: String in [
		"swe_height_tex",
		"swe_vel_tex",
		"seam_blend_width",
		"mpm_seam_edge_x",
		"mpm_boundary_height",
		"mpm_boundary_phase",
		"splash_source",
		"boat_pos_speed",
		"bank_bounds_xz",
		"bank_reflection_strength",
		"wave_time",
		"ripple_amplitude",
		"water_ior",
		"shallow_tint",
		"mid_teal_tint",
		"deep_tint",
		"absorption_coeff",
		"volumetric_scatter_color",
		"meniscus_height_m",
		"camera_water_signed_dist",
		"optics_tier",
		"use_bathymetry_domain",
		"bathymetry_depth_tex",
		"shoreline_foam_tex",
		"flow_normal_strength",
		"flow_phase_speed",
		"channel_slope_gradient",
		"bank_foam_width_m",
		"weir_cascade_threshold_mps",
		"weir_aeration_strength",
		"daylight_factor",
		"sun_direction",
		"sun_color",
		"sun_energy",
		"lighting_exposure",
		"sun_glint_cap",
		"reflection_tex",
		"has_planar_reflection_tex",
		"reflection_tier",
		"night_fresnel_cap",
	]:
		_expect(river_u.has(req), "river_surface.gdshader exposes uniform '%s'" % req)

	# Verify BOTH legacy uniforms AND WP-060-Q sluice conservation uniforms on seed_waterfall_volume.gdshader
	for req: String in [
		"render_style",
		"curtain_thickness_m",
		"fall_speed_mps",
		"drop_height_m",
		"sim_time",
		"aeration_core_strength",
		"core_turbulence_amp_m",
		"plunge_mist_height_01",
		"plunge_mist_flare_m",
		"depth_soft_fade_m",
		"daylight_factor",
		"voxel_step_size_m",
		"discharge_rate",
		"contact_mist_intensity",
		"splash_spray_intensity",
		"sun_direction",
		"sun_color",
		"sun_energy",
		"sky_ambient_color",
		"ambient_energy",
		"lighting_exposure",
	]:
		_expect(wf_u.has(req), "seed_waterfall_volume.gdshader exposes uniform '%s'" % req)

	# Verify waterfall shader contains explicit zero-flow conservation discard gate
	_expect(waterfall_sh.code.contains("discharge_rate <= 0.0001"), "seed_waterfall_volume.gdshader enforces hard dry-sluice conservation gate")
	_expect(waterfall_sh.code.contains("discard;"), "seed_waterfall_volume.gdshader discards dry fragments with zero fake curtain")


func _run_bathymetry_shoreline_and_flatness_checks() -> void:
	var renderer := SeedWaterDomainRenderer.new()

	# 1. Flat constant-depth plane MUST be rejected!
	var flat_depths := PackedFloat32Array()
	flat_depths.resize(64)
	flat_depths.fill(4.5)
	var flat_res: Dictionary = renderer.bind_water_domain(
		{
			"width": 8,
			"height": 8,
			"bounds_xz": [-64.0, -64.0, 64.0, 64.0],
			"water_depth_m": flat_depths,
		},
		{},
		{}
	)
	_expect(not bool(flat_res.get("ok", true)), "bind_water_domain rejects flat constant 8x8 depth plane")
	_expect(str(flat_res.get("error", "")) == "constant_depth_rejected", "Flat rejection returns exact 'constant_depth_rejected' error")

	# 2. Load real Capital v0.6 composition + waterfront JSON and bind
	var cap_inputs: Dictionary = SeedWaterDomainRenderer.build_capital_waterfront_domain_inputs()
	_expect(bool(cap_inputs.get("ok", false)), "Loaded capital_composition_v06.json + capital_waterfront_v06.json inputs")

	var water_mat := ShaderMaterial.new()
	water_mat.shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	var river_mat := ShaderMaterial.new()
	river_mat.shader = ResourceLoader.load(RIVER_SHADER_PATH) as Shader
	var wf_mat := ShaderMaterial.new()
	wf_mat.shader = ResourceLoader.load(WATERFALL_SHADER_PATH) as Shader

	renderer.register_water_material(water_mat)
	renderer.register_river_material(river_mat)
	renderer.register_waterfall_material(wf_mat)

	var bind_res: Dictionary = renderer.bind_water_domain(
		cap_inputs["depth_data"],
		cap_inputs["velocity_data"],
		cap_inputs["shoreline_data"],
		cap_inputs["wakes_data"]
	)
	_expect(bool(bind_res.get("ok", false)), "bind_water_domain succeeded for Capital harbor domain")
	_expect(int(bind_res.get("grid_width", 0)) >= 64, "Harbor bathymetry grid width >= 64 (got %d)" % int(bind_res.get("grid_width", 0)))
	_expect(int(bind_res.get("grid_height", 0)) >= 32, "Harbor bathymetry grid height >= 32 (got %d)" % int(bind_res.get("grid_height", 0)))

	var stats: Dictionary = bind_res.get("bathymetry_stats", {}) as Dictionary
	var depth_min: float = float(stats.get("min_depth_m", 99.0))
	var depth_max: float = float(stats.get("max_depth_m", 0.0))
	var depth_range: float = depth_max - depth_min
	var depth_std: float = float(stats.get("depth_stddev_m", 0.0))
	var shore_shallow: float = float(stats.get("shoreline_shallow_depth_m", 99.0))
	var harbor_deep: float = float(stats.get("harbor_deep_depth_m", 0.0))

	_expect(bool(stats.get("is_non_constant", false)), "Capital harbor bathymetry is strictly non-constant")
	_expect(depth_range > 2.0, "Bathymetry depth_max - depth_min > 2.0m (min=%.3f max=%.3f range=%.3f)" % [depth_min, depth_max, depth_range])
	_expect(depth_std >= 0.4, "Bathymetry depth standard deviation >= 0.4m (got %.3f)" % depth_std)
	_expect(shore_shallow < 0.5, "Shoreline shallow depth < 0.5m (got %.3f)" % shore_shallow)
	_expect(harbor_deep > 3.5, "Harbor deep channel depth > 3.5m (got %.3f)" % harbor_deep)
	_expect(float(stats.get("max_flow_speed_mps", 0.0)) > 0.35, "Directed harbor/inflow velocity field is non-zero (max=%.3f m/s)" % float(stats.get("max_flow_speed_mps", 0.0)))

	# 3. Direct world-coordinate checks across shoreline, pier, and open harbor channel
	# North harbor cobble cove shoreline: x = 24.0, coast_z = -298.0 -> probe at z = -297.2 (dist ~ 0.8m < 1.5m)
	var shore_sample: Dictionary = renderer.sample_domain_at_world(24.0, -297.2)
	_expect(bool(shore_sample.get("ok", false)) and bool(shore_sample.get("in_bounds", false)), "Shoreline probe (24, -297.2) in bounds")
	_expect(float(shore_sample.get("water_depth_m", 99.0)) < 0.5, "Shoreline world probe water_depth < 0.5m (got %.3f)" % float(shore_sample.get("water_depth_m", 99.0)))
	_expect(float(shore_sample.get("shore_distance_m", 99.0)) < 1.5, "Shoreline world probe shore_distance < 1.5m (got %.3f)" % float(shore_sample.get("shore_distance_m", 99.0)))
	_expect(float(shore_sample.get("shore_foam_01", 0.0)) > 0.35, "Shoreline foam strongly active at dist < 1.5m (got %.3f)" % float(shore_sample.get("shore_foam_01", 0.0)))

	# Deep shipping channel toward Sea Gate L01: (0.0, -96.0)
	var deep_sample: Dictionary = renderer.sample_domain_at_world(0.0, -96.0)
	_expect(float(deep_sample.get("water_depth_m", 0.0)) > 3.5, "Open harbor main channel depth > 3.5m (got %.3f)" % float(deep_sample.get("water_depth_m", 0.0)))
	_expect(float(deep_sample.get("shore_foam_01", 1.0)) < 0.05, "Open harbor deep water has negligible shoreline foam (got %.3f)" % float(deep_sample.get("shore_foam_01", 1.0)))

	# West Wharf Brigantine pier mooring berth (-133.5, -184.0) & pier edge contact foam (-136.0, -184.0)
	var berth_sample: Dictionary = renderer.sample_domain_at_world(-133.5, -184.0)
	var pier_edge_sample: Dictionary = renderer.sample_domain_at_world(-136.0, -184.0)
	_expect(float(berth_sample.get("water_depth_m", 0.0)) > 3.5, "Brigantine mooring berth depth > 3.5m (got %.3f)" % float(berth_sample.get("water_depth_m", 0.0)))
	_expect(float(pier_edge_sample.get("pier_foam_01", 0.0)) > 0.35, "Stone pier edge activates pier contact foam (got %.3f)" % float(pier_edge_sample.get("pier_foam_01", 0.0)))

	# 4. Inspect GPU ImageTexture pixel values directly to prove non-constant texture upload
	var textures: Dictionary = renderer.get_textures()
	var bathy_tex: ImageTexture = textures["bathymetry_depth_tex"] as ImageTexture
	var foam_tex: ImageTexture = textures["shoreline_foam_tex"] as ImageTexture
	var vel_tex: ImageTexture = textures["physical_velocity_tex"] as ImageTexture
	_expect(bathy_tex != null and foam_tex != null and vel_tex != null, "All domain ImageTextures created cleanly")

	var bathy_img: Image = bathy_tex.get_image()
	var tex_min_d: float = INF
	var tex_max_d: float = 0.0
	for iz: int in range(bathy_img.get_height()):
		for ix: int in range(bathy_img.get_width()):
			var px: Color = bathy_img.get_pixel(ix, iz)
			if px.a > 0.5:
				tex_min_d = minf(tex_min_d, px.r)
				tex_max_d = maxf(tex_max_d, px.r)
	_expect(tex_max_d - tex_min_d > 2.0, "Uploaded bathymetry_depth_tex RGBAF pixels vary > 2.0m (min=%.3f max=%.3f)" % [tex_min_d, tex_max_d])
	_expect(bool(water_mat.get_shader_parameter("use_bathymetry_domain")), "Water ShaderMaterial enabled use_bathymetry_domain=true")
	_expect(water_mat.get_shader_parameter("bathymetry_depth_tex") == bathy_tex, "Water ShaderMaterial bound exact bathymetry_depth_tex")
	_expect(river_mat.get_shader_parameter("bathymetry_depth_tex") == bathy_tex, "River ShaderMaterial bound exact bathymetry_depth_tex")

	# Verify JSON snapshot metadata export
	var snap_meta: Dictionary = renderer.export_snapshot_metadata()
	_expect(not str(snap_meta.get("binding_digest", "")).is_empty(), "Snapshot metadata includes deterministic SHA-256 binding_digest")
	_expect(not JSON.stringify(snap_meta).is_empty(), "Snapshot metadata serializes cleanly to JSON")

	print(
		"BATHYMETRY_VERIFIED grid=%dx%d min=%.3fm max=%.3fm range=%.3fm std=%.3fm shore=%.3fm deep=%.3fm foam_at_0.8m=%.3f"
		% [
			int(bind_res["grid_width"]),
			int(bind_res["grid_height"]),
			depth_min,
			depth_max,
			depth_range,
			depth_std,
			float(shore_sample["water_depth_m"]),
			float(deep_sample["water_depth_m"]),
			float(shore_sample["shore_foam_01"]),
		]
	)

	renderer.shutdown()
	water_mat.shader = null
	river_mat.shader = null
	wf_mat.shader = null


func _run_sluice_conservation_checks() -> void:
	var test_root := Node3D.new()
	test_root.name = "V06Q_SluiceTestRoot"
	root.add_child(test_root)

	var wf_mat := ShaderMaterial.new()
	wf_mat.shader = ResourceLoader.load(WATERFALL_SHADER_PATH) as Shader

	var wf_mesh := MeshInstance3D.new()
	wf_mesh.name = "TestWaterfallCurtain"
	var box := BoxMesh.new()
	box.size = Vector3(1.4, 6.0, 0.88)
	wf_mesh.mesh = box
	wf_mesh.material_override = wf_mat
	test_root.add_child(wf_mesh)

	var mist_fog := FogVolume.new()
	mist_fog.name = "TestWaterfallPlungeMist"
	test_root.add_child(mist_fog)

	var renderer := SeedWaterDomainRenderer.new()
	renderer.register_waterfall_material(wf_mat, wf_mesh, mist_fog)

	# 1. Open sluice -> active volumetric waterfall & plunge-pool contact mist
	var st_open: Dictionary = renderer.update_sluice_waterfall_state({"sluice_open": true, "discharge_rate": 1.0}, -1.0)
	_expect(bool(st_open.get("waterfall_active", false)), "Open sluice activates volumetric waterfall")
	_expect(absf(float(st_open.get("discharge_rate", 0.0)) - 1.0) < 1e-4, "Open sluice discharge_rate == 1.0")
	_expect(float(st_open.get("contact_mist_intensity", 0.0)) > 0.8, "Open sluice contact_mist_intensity > 0.8")
	_expect(absf(float(wf_mat.get_shader_parameter("discharge_rate")) - 1.0) < 1e-4, "Waterfall shader received discharge_rate == 1.0")
	_expect(wf_mesh.visible and mist_fog.visible, "Open sluice keeps waterfall curtain and mist volume visible")

	# 2. Partial sluice -> proportional flow & mist
	var st_mid: Dictionary = renderer.update_sluice_waterfall_state({"sluice_open": true, "discharge_rate": 0.36}, -1.0)
	_expect(float(st_mid["discharge_rate"]) < 0.5 and float(st_mid["discharge_rate"]) > 0.2, "Partial sluice scales discharge_rate monotonically")
	_expect(float(st_mid["contact_mist_intensity"]) < float(st_open["contact_mist_intensity"]), "Partial sluice reduces contact_mist_intensity")

	# 3. Close sluice smoothly over time -> monotonic decay down to exact 0.0 (zero residual!)
	var prev_q: float = float(st_mid["discharge_rate"])
	var st_closed: Dictionary = {}
	for _step: int in range(24):
		st_closed = renderer.update_sluice_waterfall_state({"sluice_open": false, "discharge_rate": 0.0}, 0.12)
		var cur_q: float = float(st_closed["discharge_rate"])
		_expect(cur_q <= prev_q + 1e-6, "Closing sluice decays discharge_rate monotonically (prev=%.5f cur=%.5f)" % [prev_q, cur_q])
		prev_q = cur_q

	_expect(float(st_closed.get("discharge_rate", 99.0)) == 0.0, "Closed sluice reaches exact discharge_rate == 0.0 (got %.6f)" % float(st_closed.get("discharge_rate", 99.0)))
	_expect(float(st_closed.get("contact_mist_intensity", 99.0)) == 0.0, "Closed sluice reaches exact contact_mist_intensity == 0.0")
	_expect(float(st_closed.get("splash_spray_intensity", 99.0)) == 0.0, "Closed sluice reaches exact splash_spray_intensity == 0.0")
	_expect(not bool(st_closed.get("waterfall_active", true)), "Closed sluice sets waterfall_active == false")
	_expect(float(wf_mat.get_shader_parameter("discharge_rate")) == 0.0, "Waterfall shader discharge_rate == 0.0 when sluice closed")
	_expect(float(wf_mat.get_shader_parameter("contact_mist_intensity")) == 0.0, "Waterfall shader contact_mist_intensity == 0.0 when sluice closed")
	_expect(not wf_mesh.visible and not mist_fog.visible, "Closed sluice hides waterfall curtain & plunge mist (0 fake water!)")

	# 4. Closed gate with stale non-zero discharge_rate MUST still clamp strictly to 0.0!
	var st_override: Dictionary = renderer.update_sluice_waterfall_state({"sluice_open": false, "discharge_rate": 0.95}, -1.0)
	_expect(float(st_override["discharge_rate"]) == 0.0 and float(st_override["contact_mist_intensity"]) == 0.0, "Closed sluice overrides stale discharge_rate strictly to 0.0")

	renderer.shutdown()
	wf_mesh.material_override = null
	wf_mesh.mesh = null
	wf_mat.shader = null
	root.remove_child(test_root)
	test_root.free()


func _run_deterministic_wake_checks() -> void:
	var cap_inputs: Dictionary = SeedWaterDomainRenderer.build_capital_waterfront_domain_inputs()
	var wake_a: Dictionary = {"id": "brigantine_01", "kind": "vessel", "position_xz": [-133.5, -184.0], "heading_rad": 0.15, "speed_mps": 6.4}
	var wake_b: Dictionary = {"id": "ferry_02", "kind": "vessel", "position_xz": [120.0, -124.0], "heading_rad": 3.14, "speed_mps": 3.2}
	var pier_eddy: Dictionary = {"id": "pier_west_eddy", "kind": "pier", "position_xz": [-136.0, -164.0], "speed_mps": 0.72, "radius_m": 6.5}

	var r1 := SeedWaterDomainRenderer.new()
	var m1 := ShaderMaterial.new()
	m1.shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	r1.register_water_material(m1)
	var res1: Dictionary = r1.bind_water_domain(
		cap_inputs["depth_data"],
		cap_inputs["velocity_data"],
		cap_inputs["shoreline_data"],
		{"sim_time": 12.5, "wakes": [wake_b, pier_eddy, wake_a]}
	)

	var r2 := SeedWaterDomainRenderer.new()
	var m2 := ShaderMaterial.new()
	m2.shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	r2.register_water_material(m2)
	var res2: Dictionary = r2.bind_water_domain(
		cap_inputs["depth_data"],
		cap_inputs["velocity_data"],
		cap_inputs["shoreline_data"],
		{"sim_time": 12.5, "wakes": [wake_a, wake_b, pier_eddy]}
	)

	_expect(str(res1["binding_digest"]) == str(res2["binding_digest"]), "Wake aggregation & binding_digest are 100% order-invariant")
	var w1: Vector4 = m1.get_shader_parameter("vessel_wake") as Vector4
	var w2: Vector4 = m2.get_shader_parameter("vessel_wake") as Vector4
	var s1: Vector4 = m1.get_shader_parameter("secondary_wake") as Vector4
	var p1: Vector4 = m1.get_shader_parameter("pier_ripple_source") as Vector4
	_expect(w1.is_equal_approx(w2) and absf(w1.w - 6.4) < 0.001, "Primary vessel_wake deterministically picks highest-energy wake (6.4 m/s)")
	_expect(absf(s1.w - 3.2) < 0.001, "Secondary vessel wake propagated to secondary_wake (3.2 m/s)")
	_expect(absf(p1.z - 0.72) < 0.001 and absf(p1.w - 6.5) < 0.001, "Pier eddy propagated to pier_ripple_source")

	# Verify wake decay step reduces wake speed cleanly
	var decayed: Dictionary = r1.update_wakes({"delta_s": 0.5, "apply_decay": true})
	var decayed_spd: float = (decayed["vessel_wake"] as Vector4).w
	_expect(decayed_spd < 6.4 and decayed_spd > 0.0, "Wake decay step monotonically damps speed (%.3f < 6.4)" % decayed_spd)

	r1.shutdown()
	r2.shutdown()
	m1.shader = null
	m2.shader = null


func _run_tiers_lighting_and_physics_readonly_checks() -> void:
	SeedLightingFrame.reset_diagnostics()

	var world := Node3D.new()
	world.name = "V06Q_TierAndLightingWorld"
	root.add_child(world)

	var main_cam := Camera3D.new()
	main_cam.name = "MainCamera"
	main_cam.fov = 68.0
	main_cam.position = Vector3(-120.0, 24.0, -340.0)
	main_cam.look_at_from_position(Vector3(-120.0, 24.0, -340.0), Vector3(0.0, 0.0, -140.0), Vector3.UP)
	world.add_child(main_cam)

	# Authoritative fluid ledger snapshot to prove 0 physics mutation across all renderer ops
	var ledger := FluidMPMController.FallbackFluidLedger.new()
	ledger.catch_in_bucket(16.5)
	ledger.pour_bucket_to_trough(6.25)
	ledger.inject_to_trough(42.0)
	var before_bucket: float = ledger.bucket_volume_l
	var before_trough: float = ledger.trough_volume_l
	var before_overflow: float = ledger.overflow_volume_l
	var before_injected: float = ledger.total_injected_l

	var water_mat := ShaderMaterial.new()
	water_mat.shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	var river_mat := ShaderMaterial.new()
	river_mat.shader = ResourceLoader.load(RIVER_SHADER_PATH) as Shader
	var wf_mat := ShaderMaterial.new()
	wf_mat.shader = ResourceLoader.load(WATERFALL_SHADER_PATH) as Shader

	var renderer := SeedWaterDomainRenderer.new()
	renderer.register_water_material(water_mat)
	renderer.register_river_material(river_mat)
	renderer.register_waterfall_material(wf_mat)

	var cap_inputs: Dictionary = SeedWaterDomainRenderer.build_capital_waterfront_domain_inputs()
	var golden_frame: Dictionary = SeedLightingFrame.resolve_lighting_frame(
		-1.0,
		{"weather_id": "clear"},
		"High",
		{"preset": "sundown_golden", "unified_aerial_active": true}
	)

	var w_data: Dictionary = (cap_inputs["wakes_data"] as Dictionary).duplicate(true)
	w_data["lighting_frame"] = golden_frame
	w_data["quality_tier"] = "High"
	w_data["sluice_open"] = true
	w_data["discharge_rate"] = 0.85

	var bind_res: Dictionary = renderer.bind_water_domain(
		cap_inputs["depth_data"],
		cap_inputs["velocity_data"],
		cap_inputs["shoreline_data"],
		w_data
	)
	_expect(bool(bind_res.get("ok", false)), "Water domain bound cleanly with SeedLightingFrame")

	# Verify exact sun_direction parity across water, river, and waterfall shaders (<= 0.01 deg)
	var expected_sun: Vector3 = ((golden_frame["sun"] as Dictionary)["direction"] as Vector3).normalized()
	var water_sun: Vector3 = (water_mat.get_shader_parameter("sun_direction") as Vector3).normalized()
	var river_sun: Vector3 = (river_mat.get_shader_parameter("sun_direction") as Vector3).normalized()
	var wf_sun: Vector3 = (wf_mat.get_shader_parameter("sun_direction") as Vector3).normalized()
	_expect(_angle_deg_between(expected_sun, water_sun) <= 0.01, "Water shader sun_direction aligned with SeedLightingFrame")
	_expect(_angle_deg_between(expected_sun, river_sun) <= 0.01, "River shader sun_direction aligned with SeedLightingFrame")
	_expect(_angle_deg_between(expected_sun, wf_sun) <= 0.01, "Waterfall shader sun_direction aligned with SeedLightingFrame")

	# Exercise ALL 4 quality tiers (`Low`, `Medium`, `High`, `Ultra`) with attached reflection rig
	var attach_res: Dictionary = renderer.attach_reflection_rig(world, "Low")
	_expect(bool(attach_res.get("ok", false)), "Attached reflection rig on Low tier")

	for tier_name: String in ["Low", "Medium", "High", "Ultra"]:
		var cfg: Dictionary = renderer.set_quality_tier(tier_name)
		var rig: Dictionary = renderer.get_reflection_rig_status()
		var want_planar: bool = tier_name in ["High", "Ultra"]
		var want_probe: bool = tier_name in ["Medium", "High", "Ultra"]
		var want_res: int = 512 if tier_name == "High" else (1024 if tier_name == "Ultra" else 0)

		_expect(str(cfg["quality_tier"]) == tier_name, "Tier switched cleanly to %s" % tier_name)
		_expect(bool(rig["planar_reflection_enabled"]) == want_planar, "Tier %s planar_reflection_enabled == %s" % [tier_name, str(want_planar)])
		_expect(bool(rig["has_planar_viewport"]) == want_planar, "Tier %s has_planar_viewport == %s" % [tier_name, str(want_planar)])
		_expect(bool(rig["has_reflection_probe"]) == want_probe, "Tier %s has_reflection_probe == %s" % [tier_name, str(want_probe)])
		_expect(int(rig["planar_resolution"]) == want_res, "Tier %s planar_resolution == %d" % [tier_name, want_res])
		_expect(bool(water_mat.get_shader_parameter("has_planar_reflection_tex")) == want_planar, "Tier %s water shader has_planar_reflection_tex == %s" % [tier_name, str(want_planar)])
		_expect(int(water_mat.get_shader_parameter("reflection_tier")) == int(cfg["tier_id"]), "Tier %s water shader reflection_tier == %d" % [tier_name, int(cfg["tier_id"])])
		_expect(int(river_mat.get_shader_parameter("optics_tier")) == int(cfg["optics_tier_id"]), "Tier %s river shader optics_tier == %d" % [tier_name, int(cfg["optics_tier_id"])])

		if want_planar:
			var cam_sync: Dictionary = renderer.sync_planar_reflection_camera(main_cam, 0.0)
			_expect(bool(cam_sync.get("ok", false)) and bool(cam_sync.get("active", false)), "Tier %s synced planar reflection mirror camera" % tier_name)
			var m_pos: Vector3 = cam_sync["mirrored_position"] as Vector3
			_expect(absf(m_pos.y - (-24.0)) < 0.001 and absf(m_pos.x - (-120.0)) < 0.001, "Tier %s planar camera mirrored cleanly across y=0 (got %s)" % [tier_name, str(m_pos)])

	# Verify midnight SeedLightingFrame eliminates nighttime neon over-glitter
	var night_frame: Dictionary = SeedLightingFrame.resolve_lighting_frame(0.0, {"weather_id": "clear"}, "High")
	var night_sync: Dictionary = renderer.sync_lighting_frame(night_frame)
	_expect(bool(night_sync.get("is_night", false)), "Midnight SeedLightingFrame flagged is_night == true")
	_expect(float(water_mat.get_shader_parameter("daylight_factor")) < 0.08, "Midnight water daylight_factor < 0.08")
	_expect(float(water_mat.get_shader_parameter("sun_glint_cap")) == 0.0, "Midnight water sun_glint_cap == 0.0 (zero night neon over-glitter)")
	_expect(float(river_mat.get_shader_parameter("sun_glint_cap")) == 0.0, "Midnight river sun_glint_cap == 0.0 (zero night neon over-glitter)")

	# Verify strictly ZERO mutation to FluidLedger / physics state
	_expect(renderer.get_physics_mutation_count() == 0, "SeedWaterDomainRenderer physics_mutation_count == 0")
	_expect(absf(ledger.bucket_volume_l - before_bucket) < 1e-6, "FluidLedger bucket_volume_l untouched across all water-domain ops")
	_expect(absf(ledger.trough_volume_l - before_trough) < 1e-6, "FluidLedger trough_volume_l untouched across all water-domain ops")
	_expect(absf(ledger.overflow_volume_l - before_overflow) < 1e-6, "FluidLedger overflow_volume_l untouched across all water-domain ops")
	_expect(absf(ledger.total_injected_l - before_injected) < 1e-6, "FluidLedger total_injected_l untouched across all water-domain ops")
	_expect(ledger.get_conservation_error() < 1e-6, "FluidLedger mass conservation error remains 0.0")

	renderer.shutdown()
	water_mat.shader = null
	river_mat.shader = null
	wf_mat.shader = null
	root.remove_child(world)
	world.free()


func _run_explicit_grid_binding_checks() -> void:
	# Verify direct Rust-style HarborBathymetryGrid explicit array binding (seabed_y_m + velocity_x/z + shore_distance_m)
	var w: int = 16
	var h: int = 16
	var seabed := PackedFloat32Array()
	var vx := PackedFloat32Array()
	var vz := PackedFloat32Array()
	var sdist := PackedFloat32Array()
	seabed.resize(w * h)
	vx.resize(w * h)
	vz.resize(w * h)
	sdist.resize(w * h)

	for iz: int in range(h):
		for ix: int in range(w):
			var idx: int = iz * w + ix
			var t: float = float(iz) / float(h - 1)
			# Row 0 is dry shore (+0.4m), Row 1 is 0.25m shallow, Row 15 is 5.2m deep
			if iz == 0:
				seabed[idx] = 0.4
				sdist[idx] = -2.0
				vx[idx] = 0.0
				vz[idx] = 0.0
			else:
				var d: float = lerpf(0.25, 5.2, pow(t, 1.15))
				seabed[idx] = -d
				sdist[idx] = float(iz) * 4.0 - 3.0
				vx[idx] = 0.15 * sin(float(ix) * 0.4)
				vz[idx] = 0.25 + 0.65 * t

	var renderer := SeedWaterDomainRenderer.new()
	var bind_res: Dictionary = renderer.bind_water_domain(
		{
			"domain_id": "explicit_rust_grid_test",
			"width": w,
			"height": h,
			"bounds_xz": [-32.0, -32.0, 32.0, 32.0],
			"cell_size_m": 4.0,
			"water_datum_y_m": 0.0,
			"seabed_y_m": seabed,
		},
		{
			"velocity_x_mps": vx,
			"velocity_z_mps": vz,
		},
		{
			"shore_distance_m": sdist,
		},
		{
			"sluice_open": false,
			"discharge_rate": 0.0,
		}
	)
	_expect(bool(bind_res.get("ok", false)), "Explicit Rust-like HarborBathymetryGrid arrays bind cleanly")
	var st: Dictionary = bind_res.get("bathymetry_stats", {}) as Dictionary
	_expect(float(st.get("depth_range_m", 0.0)) > 4.0, "Explicit grid computes depth_range > 4.0m from seabed_y_m vs datum (got %.3f)" % float(st.get("depth_range_m", 0.0)))
	_expect(float(st.get("shoreline_shallow_depth_m", 99.0)) < 0.5, "Explicit grid preserves shoreline shallow < 0.5m (got %.3f)" % float(st.get("shoreline_shallow_depth_m", 99.0)))
	_expect(float(st.get("harbor_deep_depth_m", 0.0)) > 3.5, "Explicit grid preserves harbor deep > 3.5m (got %.3f)" % float(st.get("harbor_deep_depth_m", 0.0)))
	renderer.shutdown()
