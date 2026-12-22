extends SceneTree

## WP-070-R Headless Verification Suite: Continuous Coastline, Contour-Clipped
## Water Sections, Seabed Contact Grounding, Sluice Zero-Emission & Physics Isolation.
##
## Strictly executes under macOS headless privacy redline:
##   godot --headless --path godot --script res://tests/headless_v07_shoreline.gd
##
## Verifies:
## 1. Shader compilation & WP-070-R vertex shoreline uniforms on `seed_water_surface.gdshader`,
##    `river_surface.gdshader`, and `seed_waterfall_volume.gdshader`, plus unified
##    `SeedLightingFrame.resolve_calibrated_frame(...)` sun/sky/night-safe sync.
## 2. `build_render_sections(domain, view)` on real Capital v0.6+v0.7 waterfront data:
##    - Produces contour-clipped near-shore high-density + mid-harbor + far-adaptive
##      outer sea `ArrayMesh` sections (retiring legacy rectangular planes).
##    - ZERO dry-zone water vertices across every emitted vertex in world space.
##    - ZERO rectangular seam gap or vertical drop step between harbor, canal inlet,
##      and outer sea (`seam_gap_z <= 0.01m`, `seam_step_y <= 0.001m`).
##    - Near-shore triangle step strictly denser than far adaptive sea.
##    - Bit-for-bit deterministic `sections_digest`.
## 3. Single-source hydro-connectivity flood-fill & negative leakage traps:
##    - Deep sunken inland dry pit (`y = -3.5m` below sea level behind coastal ridge)
##      receives STRICTLY ZERO water vertices (`dry_vertex_count == 0`).
##    - Solid grounded seawall/breakwater/pier/berth verified seated on seabed, while
##      injected floating dock (`+0.8m` over `-3.0m` seabed) is caught as ungrounded.
##    - Protected physical fluid volume (`hydro_flume`) receives STRICTLY ZERO static
##      water mesh overlap (`protected_fluid_overlap_count == 0`).
## 4. Sluice-gate conservation coupling (`open_fraction <= 0.0`):
##    - Downstream waterfall discharge, mist `FogVolume`, and `GPUParticles3D` spray
##      emission drop strictly to exact `0.0` and hide/stop emitting cleanly.
##    - Closed sluice-controlled portal emits 0 wet sections.
## 5. Authoritative physical fluid ledger, bucket volume conservation, and `WaterwheelRig`
##    contracts remain 100% untouched (`physics_mutation_count == 0`).
## 6. Strict `orphan_delta == 0` and `root_delta == 0` teardown.

const WATER_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const RIVER_SHADER_PATH: String = "res://shaders/river_surface.gdshader"
const WATERFALL_SHADER_PATH: String = "res://shaders/seed_waterfall_volume.gdshader"

var _has_run: bool = false
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()
var _summary: Dictionary = {}


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] headless_v07_shoreline: ", msg)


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

	_test_1_shaders_and_calibrated_lighting_sync()
	_test_2_capital_continuous_coastline_and_render_sections()
	_test_3_hydro_connectivity_inland_pit_structures_and_protected_fluid()
	_test_4_sluice_closed_zero_waterfall_and_mist_emission()
	_test_5_physical_fluid_bucket_and_waterwheel_contracts_untouched()

	SeedLightingFrame.reset_diagnostics()

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	var root_delta: int = root.get_child_count() - root_children_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	_summary["checks_passed"] = _checks_passed
	_summary["failures"] = _failures.size()
	_summary["orphan_delta"] = orphan_delta
	print("V07_SHORELINE_SUMMARY ", JSON.stringify(_summary))

	if _failures.is_empty():
		print("PASS headless_v07_shoreline checks=%d orphan_delta=%d" % [_checks_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v07_shoreline passed=%d failed=%d orphan_delta=%d" % [_checks_passed, _failures.size(), orphan_delta])
		quit(1)
	return false


# ------------------------------------------------------------------------------
# Test 1: Shaders Compilation & Unified SeedLightingFrame Sun/Sky Sync
# ------------------------------------------------------------------------------

func _test_1_shaders_and_calibrated_lighting_sync() -> void:
	var water_sh: Shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	var river_sh: Shader = ResourceLoader.load(RIVER_SHADER_PATH) as Shader
	var wf_sh: Shader = ResourceLoader.load(WATERFALL_SHADER_PATH) as Shader

	_expect(water_sh != null and not water_sh.code.is_empty(), "seed_water_surface.gdshader compiled cleanly")
	_expect(river_sh != null and not river_sh.code.is_empty(), "river_surface.gdshader compiled cleanly")
	_expect(wf_sh != null and not wf_sh.code.is_empty(), "seed_waterfall_volume.gdshader compiled cleanly")

	var wu: Dictionary = _get_uniform_names(water_sh)
	var ru: Dictionary = _get_uniform_names(river_sh)

	for req: String in [
		"use_vertex_shoreline_data",
		"shore_edge_alpha_min",
		"shallow_refraction_boost",
		"wetness_band_darken",
		"use_bathymetry_domain",
		"bathymetry_depth_tex",
		"shoreline_foam_tex",
		"sun_direction",
		"sun_color",
		"sky_zenith_reflect",
		"sky_horizon_reflect",
		"daylight_factor",
		"sun_glint_cap",
	]:
		_expect(wu.has(req), "seed_water_surface.gdshader exposes uniform '%s'" % req)

	for req: String in [
		"use_vertex_shoreline_data",
		"shore_edge_alpha_min",
		"shallow_refraction_boost",
		"use_bathymetry_domain",
		"bathymetry_depth_tex",
		"shoreline_foam_tex",
		"sun_direction",
		"sun_color",
		"sky_zenith_reflect",
		"sky_horizon_reflect",
		"daylight_factor",
		"sun_glint_cap",
	]:
		_expect(ru.has(req), "river_surface.gdshader exposes uniform '%s'" % req)

	# Sync all 3 v0.7 calibrated SeedLightingFrame presets + midnight into water/river/waterfall materials
	var water_mat := ShaderMaterial.new()
	water_mat.shader = water_sh
	var river_mat := ShaderMaterial.new()
	river_mat.shader = river_sh
	var wf_mat := ShaderMaterial.new()
	wf_mat.shader = wf_sh

	var renderer := SeedWaterDomainRenderer.new()
	renderer.register_water_material(water_mat)
	renderer.register_river_material(river_mat)
	renderer.register_waterfall_material(wf_mat)

	for preset_id: String in ["A_crisp_daylight", "B_warm_sun_cool_sky", "C_soft_overcast_wet_stone"]:
		var cal_frame: Dictionary = SeedLightingFrame.resolve_calibrated_frame(
			-1.0,
			{},
			"High",
			{"preset_id": preset_id}
		)
		var sync_res: Dictionary = renderer.sync_lighting_frame(cal_frame)
		_expect(bool(sync_res.get("ok", false)), "Synced calibrated preset '%s' cleanly" % preset_id)
		var exp_sun: Vector3 = ((cal_frame["sun"] as Dictionary)["direction"] as Vector3).normalized()
		var w_sun: Vector3 = (water_mat.get_shader_parameter("sun_direction") as Vector3).normalized()
		var r_sun: Vector3 = (river_mat.get_shader_parameter("sun_direction") as Vector3).normalized()
		var wf_sun: Vector3 = (wf_mat.get_shader_parameter("sun_direction") as Vector3).normalized()
		_expect(_angle_deg_between(exp_sun, w_sun) <= 0.01, "Preset '%s' water sun_direction matches SeedLightingFrame" % preset_id)
		_expect(_angle_deg_between(exp_sun, r_sun) <= 0.01, "Preset '%s' river sun_direction matches SeedLightingFrame" % preset_id)
		_expect(_angle_deg_between(exp_sun, wf_sun) <= 0.01, "Preset '%s' waterfall sun_direction matches SeedLightingFrame" % preset_id)

		var exp_sky_top: Color = (cal_frame["sky"] as Dictionary)["top_color"] as Color
		var w_sky_top: Color = water_mat.get_shader_parameter("sky_zenith_reflect") as Color
		var r_sky_top: Color = river_mat.get_shader_parameter("sky_zenith_reflect") as Color
		_expect(w_sky_top.is_equal_approx(exp_sky_top), "Preset '%s' water sky_zenith_reflect matches SeedLightingFrame" % preset_id)
		_expect(r_sky_top.is_equal_approx(exp_sky_top), "Preset '%s' river sky_zenith_reflect matches SeedLightingFrame" % preset_id)

	var night_frame: Dictionary = SeedLightingFrame.resolve_calibrated_frame(0.0, {"weather_id": "clear"}, "High", {})
	var night_sync: Dictionary = renderer.sync_lighting_frame(night_frame)
	_expect(bool(night_sync.get("is_night", false)), "Midnight calibrated frame sets is_night == true")
	_expect(float(water_mat.get_shader_parameter("sun_glint_cap")) == 0.0, "Midnight water sun_glint_cap == 0.0")
	_expect(float(river_mat.get_shader_parameter("sun_glint_cap")) == 0.0, "Midnight river sun_glint_cap == 0.0")

	renderer.shutdown()
	water_mat.shader = null
	river_mat.shader = null
	wf_mat.shader = null


# ------------------------------------------------------------------------------
# Test 2: Real Capital Continuous Coastline & Contour-Clipped Render Sections
# ------------------------------------------------------------------------------

func _test_2_capital_continuous_coastline_and_render_sections() -> void:
	var cap_inputs: Dictionary = SeedWaterDomainRenderer.build_capital_waterfront_domain_inputs()
	_expect(bool(cap_inputs.get("ok", false)), "Loaded capital_composition_v06.json + capital_waterfront_v06.json")

	var shore_data: Dictionary = cap_inputs["shoreline_data"] as Dictionary
	_expect(shore_data.has("v07_continuity"), "capital_waterfront_v06.json exposes backward-compatible v07Continuity block")
	_expect(shore_data.has("outer_sea_bounds_xz"), "v07Continuity supplies outer_sea_bounds_xz for seamless horizon sea")
	_expect((shore_data.get("seed_portals", []) as Array).size() >= 4, "v07Continuity defines >= 4 authoritative seed portals")
	_expect((shore_data.get("seawall_breakwaters", []) as Array).size() >= 2, "v07Continuity defines >= 2 seabed-seated breakwaters")

	var water_mat := ShaderMaterial.new()
	water_mat.shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	var river_mat := ShaderMaterial.new()
	river_mat.shader = ResourceLoader.load(RIVER_SHADER_PATH) as Shader

	var renderer := SeedWaterDomainRenderer.new()
	renderer.register_water_material(water_mat)
	renderer.register_river_material(river_mat)

	var bind_res: Dictionary = renderer.bind_water_domain(
		cap_inputs["depth_data"],
		cap_inputs["velocity_data"],
		cap_inputs["shoreline_data"],
		cap_inputs["wakes_data"]
	)
	_expect(bool(bind_res.get("ok", false)), "Capital water domain bound cleanly")

	var view_cfg: Dictionary = {
		"camera_pos": Vector3(-120.0, 26.0, -280.0),
		"quality_tier": "High",
		"include_outer_sea": true,
		"build_array_mesh": true,
	}
	var sections_a: Array[Dictionary] = renderer.build_render_sections({}, view_cfg)
	var report_a: Dictionary = renderer.get_last_render_sections_report()
	var sections_b: Array[Dictionary] = renderer.build_render_sections({}, view_cfg)
	var report_b: Dictionary = renderer.get_last_render_sections_report()

	_expect(bool(report_a.get("ok", false)), "build_render_sections succeeded on Capital harbor domain")
	_expect(sections_a.size() >= 4, "Generated multiple adaptive spatial water sections (got %d)" % sections_a.size())
	_expect(str(report_a.get("sections_digest", "")) == str(report_b.get("sections_digest", "")) and not str(report_a.get("sections_digest", "")).is_empty(), "build_render_sections sections_digest is 100% deterministic")
	_expect(bool(report_a.get("replaces_legacy_rect_planes", false)), "Water sections explicitly replace legacy HarborChannelWater / OuterSeaHorizonWater rectangular planes")
	_expect(int(report_a.get("total_dry_vertices", -1)) == 0, "Capital water sections report ZERO dry-land water vertices (got %d)" % int(report_a.get("total_dry_vertices", -1)))
	_expect(int(report_a.get("total_protected_fluid_overlaps", -1)) == 0, "Capital water sections report ZERO protected physical fluid overlaps")
	_expect(int(report_a.get("total_contour_vertices", 0)) > 40, "Extracted > 40 shoreline contour vertices along organic bays/quays (got %d)" % int(report_a.get("total_contour_vertices", 0)))

	var cont: Dictionary = report_a.get("continuity", {}) as Dictionary
	_expect(bool(cont.get("ok", false)), "Continuity audit passed on Capital sections: %s" % JSON.stringify(cont))
	_expect(bool(cont.get("adaptive_density_ok", false)), "Near-shore resolution (%.2fm) strictly denser than far adaptive sea (%.2fm)" % [float(cont.get("near_shore_min_step_m", 0.0)), float(cont.get("far_sea_max_step_m", 0.0))])
	_expect(bool(cont.get("seam_continuous_ok", false)), "Harbor-to-outer-sea seam continuous (gap_z=%.4fm, step_y=%.4fm)" % [float(cont.get("harbor_outer_seam_gap_z_m", 99.0)), float(cont.get("harbor_outer_seam_step_y_m", 99.0))])
	_expect(bool(report_a.get("all_structures_grounded", false)), "All Capital quays, stone piers & breakwaters grounded on seabed")

	# Direct vertex-level inspection of EVERY emitted ArrayMesh across all sections!
	var inspected_verts: int = 0
	var bad_attr_verts: int = 0
	var has_near_shore_sec: bool = false
	var has_outer_sea_sec: bool = false
	var has_canal_sec: bool = false

	for sec: Dictionary in sections_a:
		var zk: String = str(sec.get("zone_kind", ""))
		if zk == "near_shore":
			has_near_shore_sec = true
		elif zk == "canal_inlet":
			has_canal_sec = true
		elif zk == "outer_sea_adaptive":
			has_outer_sea_sec = true
		_expect(int(sec.get("dry_vertex_count", -1)) == 0, "Section '%s' has 0 dry vertices" % str(sec.get("section_id", "")))
		_expect(bool(sec.get("uses_vertex_shore_attributes", false)), "Section '%s' packs per-vertex shoreline attributes" % str(sec.get("section_id", "")))
		var mesh_res: ArrayMesh = sec.get("mesh", null) as ArrayMesh
		_expect(mesh_res != null and mesh_res.get_surface_count() == 1, "Section '%s' builds valid 1-surface ArrayMesh" % str(sec.get("section_id", "")))
		if mesh_res != null and mesh_res.get_surface_count() > 0:
			var arrs: Array = mesh_res.surface_get_arrays(0)
			var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
			var uv2s: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV2] as PackedVector2Array
			var cols: PackedColorArray = arrs[Mesh.ARRAY_COLOR] as PackedColorArray
			_expect(verts.size() == uv2s.size() and verts.size() == cols.size(), "Section '%s' vertex/UV2/COLOR streams aligned" % str(sec.get("section_id", "")))
			for vi: int in range(verts.size()):
				inspected_verts += 1
				var d_m: float = uv2s[vi].x
				var sdf_m: float = uv2s[vi].y
				if d_m <= 0.0 or sdf_m < -0.001:
					bad_attr_verts += 1

	_expect(inspected_verts > 400, "Inspected > 400 emitted water vertices across all sections (got %d)" % inspected_verts)
	_expect(bad_attr_verts == 0, "EVERY emitted ArrayMesh vertex has depth > 0 and signed_shore_distance >= 0 (bad=%d)" % bad_attr_verts)
	_expect(has_near_shore_sec or has_canal_sec, "Generated near-shore / canal contour-clipped sections")
	_expect(has_outer_sea_sec, "Generated seamless far-adaptive outer sea section")

	# Attach sections under a live Node3D, verify shader activation, then clean teardown
	var host := Node3D.new()
	host.name = "V07R_CapitalWaterHost"
	root.add_child(host)
	var nodes: Array[MeshInstance3D] = renderer.attach_water_sections(host, sections_a, water_mat, river_mat)
	_expect(nodes.size() == sections_a.size(), "Attached %d live MeshInstance3D water sections cleanly" % nodes.size())
	_expect(bool(water_mat.get_shader_parameter("use_vertex_shoreline_data")), "attach_water_sections enabled use_vertex_shoreline_data on water ShaderMaterial")
	_expect(bool(river_mat.get_shader_parameter("use_vertex_shoreline_data")), "attach_water_sections enabled use_vertex_shoreline_data on river ShaderMaterial")

	_summary["capital_sections"] = sections_a.size()
	_summary["capital_vertices"] = inspected_verts
	_summary["capital_triangles"] = int(report_a.get("total_triangles", 0))
	_summary["capital_contour_vertices"] = int(report_a.get("total_contour_vertices", 0))

	renderer.shutdown()
	water_mat.shader = null
	river_mat.shader = null
	root.remove_child(host)
	host.free()


# ------------------------------------------------------------------------------
# Test 3: Hydro-Connectivity, Zero Inland Depression Leakage, Grounded vs Floating
#         Structures & Protected Physical Fluid Exclusion
# ------------------------------------------------------------------------------

func _test_3_hydro_connectivity_inland_pit_structures_and_protected_fluid() -> void:
	# Construct an authoritative 40x40 grid (`[-40, -40, 40, 40]`, cell=2.0m):
	# - Open sea bay for `z >= 4 * sin(x * 0.08)` with sloping seabed down to `-5.8m`
	# - Dry coastal ridge for `z in [-16, 0)` rising up to `+3.5m`
	# - Deep sunken inland dry pit for `x in [-12, 12], z in [-36, -20]` with bed `-3.5m` (BELOW sea level!)
	# - Solid grounded seawall (`[-34, 4, -22, 14]`, footing `-5.5m`) + grounded pier (`[-4, 8, 4, 22]`, footing `-6.5m`)
	# - Protected physical fluid volume (`[-6, 24, 6, 32]`, kind="hydro_flume")
	var w: int = 40
	var h: int = 40
	var cs: float = 2.0
	var bounds: Array[float] = [-40.0, -40.0, 40.0, 40.0]
	var seabed := PackedFloat32Array()
	seabed.resize(w * h)

	for iz: int in range(h):
		var wz: float = bounds[1] + (float(iz) + 0.5) * cs
		for ix: int in range(w):
			var wx: float = bounds[0] + (float(ix) + 0.5) * cs
			var idx: int = iz * w + ix
			var bed_y: float = 0.0
			if wz >= 0.0:
				var coast_z: float = sin(wx * 0.08) * 4.0
				if wz < coast_z:
					bed_y = 0.5 + (coast_z - wz) * 0.35
				else:
					var off: float = wz - coast_z
					var chan: float = clampf(1.0 - pow(wx / 24.0, 2.0), 0.0, 1.0) * 1.6
					bed_y = -minf(off * 0.16 + chan * clampf(off / 18.0, 0.0, 1.0), 5.8)
			elif wx >= -12.0 and wx <= 12.0 and wz >= -36.0 and wz <= -20.0:
				# Deep sunken dry inland pit below sea level!
				bed_y = -3.5
			else:
				bed_y = minf(0.6 + (-wz) * 0.25, 4.5)
			seabed[idx] = bed_y

	var grounded_domain: Dictionary = {
		"domain_id": "synthetic_inland_pit_trap_v07",
		"bounds_xz": bounds,
		"width": w,
		"height": h,
		"cell_size_m": cs,
		"water_datum_y_m": 0.0,
		"seabed_y_m": seabed,
		"seed_portals": [
			{
				"id": "portal_south_bay",
				"kind": "open_sea",
				"position_xz": [0.0, 36.0],
				"water_surface_y_m": 0.0,
				"seed_radius_m": 10.0,
				"sluice_controlled": false,
				"sluice_open_fraction": 1.0,
			},
		],
		"structures": [
			{
				"id": "seawall_grounded_west",
				"kind": "seawall",
				"polygon_xz": [[-34.0, 4.0], [-22.0, 4.0], [-22.0, 14.0], [-34.0, 14.0]],
				"deck_y_m": 2.2,
				"footing_base_y_m": -5.5,
				"blocks_water_flow": true,
				"max_seating_gap_m": 0.025,
			},
			{
				"id": "pier_grounded_center",
				"kind": "pier",
				"polygon_xz": [[-4.0, 8.0], [4.0, 8.0], [4.0, 20.0], [-4.0, 20.0]],
				"deck_y_m": 2.0,
				"footing_base_y_m": -6.5,
				"blocks_water_flow": true,
				"max_seating_gap_m": 0.025,
				"required_berth_depth_m": 2.0,
			},
		],
		"protected_fluid_volumes": [
			{
				"id": "pv_mpm_flume_zone",
				"kind": "hydro_flume",
				"geometry": {"boundsXZ": [-6.0, 24.0, 6.0, 32.0]},
				"minY": -8.0,
				"maxY": 4.0,
				"clearanceM": 0.5,
			},
		],
	}

	var mesher := SeedShorelineMesh.new()
	var sections: Array[Dictionary] = mesher.build_render_sections(grounded_domain, {
		"camera_pos": Vector3(0.0, 20.0, -10.0),
		"quality_tier": "High",
		"near_shore_subdiv": 2,
		"include_outer_sea": false,
		"build_array_mesh": true,
	})
	var rep: Dictionary = mesher.get_last_build_report()

	_expect(bool(rep.get("ok", false)), "Synthetic coastal pit trap domain meshed cleanly")
	_expect(sections.size() > 0, "Synthetic connected sea bay produced valid water sections")
	_expect(int(rep.get("isolated_depression_cells", 0)) >= 50, "Detected >= 50 sunken inland dry-depression cells behind ridge (got %d)" % int(rep.get("isolated_depression_cells", 0)))
	_expect(int(rep.get("protected_fluid_cells", 0)) >= 16, "Masked >= 16 protected physical fluid cells (got %d)" % int(rep.get("protected_fluid_cells", 0)))
	_expect(int(rep.get("total_dry_vertices", -1)) == 0, "ZERO dry-land or seawall-interior water vertices emitted")
	_expect(int(rep.get("total_protected_fluid_overlaps", -1)) == 0, "ZERO water vertices overlap protected physical fluid volume")
	_expect(bool(rep.get("all_structures_grounded", false)), "Grounded seawall and pier verified seated on seabed")

	# Explicitly scan EVERY emitted world vertex to prove ZERO vertices fell inside the sunken
	# inland pit (`z < -16.0`), inside the seawall interior, or inside the protected MPM volume!
	var pit_leaks: int = 0
	var seawall_leaks: int = 0
	var mpm_leaks: int = 0
	for sec: Dictionary in sections:
		var org: Vector3 = sec["origin"] as Vector3
		var am: ArrayMesh = sec["mesh"] as ArrayMesh
		if am == null or am.get_surface_count() == 0:
			continue
		var verts: PackedVector3Array = (am.surface_get_arrays(0))[Mesh.ARRAY_VERTEX] as PackedVector3Array
		for lv: Vector3 in verts:
			var wp: Vector3 = lv + org
			if wp.z < -16.0:
				pit_leaks += 1
			if wp.x > -33.5 and wp.x < -22.5 and wp.z > 4.5 and wp.z < 13.5:
				seawall_leaks += 1
			if wp.x >= -6.4 and wp.x <= 6.4 and wp.z >= 23.6 and wp.z <= 32.4:
				mpm_leaks += 1

	_expect(pit_leaks == 0, "STRICT ZERO water vertices leaked into sunken inland pit (pit_leaks=%d)" % pit_leaks)
	_expect(seawall_leaks == 0, "STRICT ZERO water vertices leaked inside solid seawall (seawall_leaks=%d)" % seawall_leaks)
	_expect(mpm_leaks == 0, "STRICT ZERO static water vertices stacked on protected MPM volume (mpm_leaks=%d)" % mpm_leaks)

	# Negative test: inject a floating dock (`footing_base_y_m = +0.8m` over `-3.0m` seabed)
	var floating_domain: Dictionary = grounded_domain.duplicate(true)
	floating_domain["structures"] = [
		{
			"id": "floating_berth_fault",
			"kind": "berth",
			"polygon_xz": [[-6.0, 14.0], [6.0, 14.0], [6.0, 22.0], [-6.0, 22.0]],
			"deck_y_m": 2.0,
			"footing_base_y_m": 0.8,
			"blocks_water_flow": true,
			"max_seating_gap_m": 0.025,
		},
	]
	mesher.build_render_sections(floating_domain, {"build_array_mesh": false})
	var float_rep: Dictionary = mesher.get_last_build_report()
	_expect(not bool(float_rep.get("all_structures_grounded", true)), "Floating berth dock caught as all_structures_grounded == false")
	var f_contacts: Array = float_rep.get("structure_contacts", []) as Array
	_expect(f_contacts.size() == 1 and not bool((f_contacts[0] as Dictionary).get("grounded", true)), "Floating berth contact explicitly reports grounded == false")
	_expect(float((f_contacts[0] as Dictionary).get("max_seating_gap_m", 0.0)) > 1.0, "Floating berth seating gap > 1.0m (got %.3fm)" % float((f_contacts[0] as Dictionary).get("max_seating_gap_m", 0.0)))

	# Closed sluice-controlled portal emits 0 water sections!
	var closed_portal_domain: Dictionary = grounded_domain.duplicate(true)
	closed_portal_domain["seed_portals"] = [
		{
			"id": "portal_sluice_locked",
			"kind": "river_inflow",
			"position_xz": [0.0, 36.0],
			"water_surface_y_m": 0.0,
			"seed_radius_m": 10.0,
			"sluice_controlled": true,
			"sluice_open_fraction": 0.0,
		},
	]
	var dry_sections: Array[Dictionary] = mesher.build_render_sections(closed_portal_domain, {"build_array_mesh": false})
	_expect(dry_sections.is_empty(), "Closed sluice-controlled portal emits 0 connected water sections")


# ------------------------------------------------------------------------------
# Test 4: Sluice-Gate Closing -> Waterfall & Mist Spray Emission Strictly 0.0
# ------------------------------------------------------------------------------

func _test_4_sluice_closed_zero_waterfall_and_mist_emission() -> void:
	var host := Node3D.new()
	host.name = "V07R_SluiceHost"
	root.add_child(host)

	var wf_mat := ShaderMaterial.new()
	wf_mat.shader = ResourceLoader.load(WATERFALL_SHADER_PATH) as Shader

	var wf_mesh := MeshInstance3D.new()
	wf_mesh.name = "HydroWaterfallCurtain"
	var wf_box := BoxMesh.new()
	wf_box.size = Vector3(1.2, 6.0, 0.88)
	wf_mesh.mesh = wf_box
	wf_mesh.material_override = wf_mat
	host.add_child(wf_mesh)

	var mist_fog := FogVolume.new()
	mist_fog.name = "HydroPlungeMistFog"
	host.add_child(mist_fog)

	var spray_particles := GPUParticles3D.new()
	spray_particles.name = "HydroPlungeSprayParticles"
	spray_particles.emitting = true
	host.add_child(spray_particles)

	var renderer := SeedWaterDomainRenderer.new()
	renderer.register_waterfall_material(wf_mat, wf_mesh, mist_fog)
	renderer.register_waterfall_material(wf_mat, null, spray_particles)

	# 1. Open sluice via `open_fraction = 1.0` -> active waterfall, mist & spray
	var st_open: Dictionary = renderer.update_sluice_waterfall_state({"open_fraction": 1.0}, -1.0)
	_expect(bool(st_open.get("waterfall_active", false)), "open_fraction=1.0 activates downstream waterfall")
	_expect(float(st_open.get("waterfall_emission", 0.0)) > 0.9, "open_fraction=1.0 waterfall_emission > 0.9")
	_expect(float(st_open.get("mist_emission", 0.0)) > 0.9, "open_fraction=1.0 mist_emission > 0.9")
	_expect(float(st_open.get("spray_emission", 0.0)) > 0.7, "open_fraction=1.0 spray_emission > 0.7")
	_expect(wf_mesh.visible and mist_fog.visible and spray_particles.visible and spray_particles.emitting, "open_fraction=1.0 enables waterfall mesh, mist fog & spray particles")

	# 2. Close sluice via `open_fraction = 0.0` -> STRICTLY 0.0 waterfall, mist & spray!
	var st_closed: Dictionary = renderer.update_sluice_waterfall_state({"open_fraction": 0.0}, -1.0)
	_expect(not bool(st_closed.get("waterfall_active", true)), "open_fraction=0.0 sets waterfall_active == false")
	_expect(float(st_closed.get("open_fraction", 99.0)) == 0.0, "open_fraction == 0.0")
	_expect(float(st_closed.get("discharge_rate", 99.0)) == 0.0, "Closed sluice discharge_rate == 0.0")
	_expect(float(st_closed.get("waterfall_emission", 99.0)) == 0.0, "Closed sluice waterfall_emission == 0.0")
	_expect(float(st_closed.get("contact_mist_intensity", 99.0)) == 0.0, "Closed sluice contact_mist_intensity == 0.0")
	_expect(float(st_closed.get("mist_emission", 99.0)) == 0.0, "Closed sluice mist_emission == 0.0")
	_expect(float(st_closed.get("splash_spray_intensity", 99.0)) == 0.0, "Closed sluice splash_spray_intensity == 0.0")
	_expect(float(st_closed.get("spray_emission", 99.0)) == 0.0, "Closed sluice spray_emission == 0.0")
	_expect(float(wf_mat.get_shader_parameter("discharge_rate")) == 0.0, "Waterfall shader discharge_rate == 0.0")
	_expect(float(wf_mat.get_shader_parameter("contact_mist_intensity")) == 0.0, "Waterfall shader contact_mist_intensity == 0.0")
	_expect(float(wf_mat.get_shader_parameter("splash_spray_intensity")) == 0.0, "Waterfall shader splash_spray_intensity == 0.0")
	_expect(not wf_mesh.visible and not mist_fog.visible, "Closed sluice hides waterfall curtain & mist volume")
	_expect(not spray_particles.emitting and not spray_particles.visible and spray_particles.amount_ratio == 0.0, "Closed sluice stops spray GPUParticles3D emitting with amount_ratio == 0.0")

	# 3. Negative open_fraction (-0.25) with stale non-zero discharge_rate STILL clamps strictly to 0.0
	var st_neg: Dictionary = renderer.update_sluice_waterfall_state({"open_fraction": -0.25, "discharge_rate": 1.4}, -1.0)
	_expect(float(st_neg.get("waterfall_emission", 99.0)) == 0.0 and float(st_neg.get("mist_emission", 99.0)) == 0.0 and float(st_neg.get("spray_emission", 99.0)) == 0.0, "Negative open_fraction overrides stale discharge_rate strictly to 0.0")

	renderer.shutdown()
	wf_mesh.material_override = null
	wf_mesh.mesh = null
	wf_mat.shader = null
	root.remove_child(host)
	host.free()


# ------------------------------------------------------------------------------
# Test 5: Authoritative Physical Waterwheel, Bucket & Flow Contracts Untouched
# ------------------------------------------------------------------------------

func _test_5_physical_fluid_bucket_and_waterwheel_contracts_untouched() -> void:
	var host := Node3D.new()
	host.name = "V07R_PhysicsContractHost"
	root.add_child(host)

	# 1. Real FluidMPMController.FallbackFluidLedger conservation snapshot
	var ledger := FluidMPMController.FallbackFluidLedger.new()
	ledger.catch_in_bucket(18.75)
	ledger.pour_bucket_to_trough(7.50)
	ledger.inject_to_trough(54.25)
	var b_vol0: float = ledger.bucket_volume_l
	var t_vol0: float = ledger.trough_volume_l
	var o_vol0: float = ledger.overflow_volume_l
	var i_vol0: float = ledger.total_injected_l

	# 2. Real WaterwheelRig physical node snapshot
	var wheel := WaterwheelRig.new()
	wheel.name = "TestWaterwheelRig"
	wheel.auto_hydrate_catalog = false
	wheel.stream_connected = true
	host.add_child(wheel)
	var mass0: float = wheel.wheel_mass_kg
	var inertia0: float = wheel.wheel_inertia_kg_m2
	var blades0: int = wheel.blade_count
	var stream0: bool = wheel.stream_connected
	_expect(wheel.axle_anchor != null and wheel.wheel_body != null and wheel.hinge_joint != null, "WaterwheelRig physical Jolt anchor/body/hinge initialized cleanly")

	# 3. Exercise full v0.7 shoreline renderer pipeline alongside live physics objects
	var cap_inputs: Dictionary = SeedWaterDomainRenderer.build_capital_waterfront_domain_inputs()
	var water_mat := ShaderMaterial.new()
	water_mat.shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader

	var renderer := SeedWaterDomainRenderer.new()
	renderer.register_water_material(water_mat)
	var bind_res: Dictionary = renderer.bind_water_domain(
		cap_inputs["depth_data"],
		cap_inputs["velocity_data"],
		cap_inputs["shoreline_data"],
		cap_inputs["wakes_data"]
	)
	_expect(bool(bind_res.get("ok", false)), "Water domain bound alongside live physics rigs")

	var sections: Array[Dictionary] = renderer.build_render_sections({}, {"camera_pos": Vector3(-318.0, 36.0, -482.0), "quality_tier": "High"})
	renderer.attach_water_sections(host, sections, water_mat, null)
	var cal_frame: Dictionary = SeedLightingFrame.resolve_calibrated_frame(16.5, {"weather_id": "clear"}, "High", {"preset_id": "B_warm_sun_cool_sky"})
	renderer.sync_lighting_frame(cal_frame)
	renderer.update_sluice_waterfall_state({"open_fraction": 0.0}, -1.0)

	# 4. Assert 100% zero mutation to physical fluid ledger, bucket, and waterwheel contracts
	_expect(renderer.get_physics_mutation_count() == 0, "SeedWaterDomainRenderer physics_mutation_count == 0")
	_expect(absf(ledger.bucket_volume_l - b_vol0) < 1e-6, "Bucket volume untouched by shoreline mesh/renderer")
	_expect(absf(ledger.trough_volume_l - t_vol0) < 1e-6, "Trough volume untouched by shoreline mesh/renderer")
	_expect(absf(ledger.overflow_volume_l - o_vol0) < 1e-6, "Overflow volume untouched by shoreline mesh/renderer")
	_expect(absf(ledger.total_injected_l - i_vol0) < 1e-6, "Total injected volume untouched by shoreline mesh/renderer")
	_expect(ledger.get_conservation_error() < 1e-6, "FluidLedger mass conservation error == 0.0")
	_expect(absf(wheel.wheel_mass_kg - mass0) < 1e-6 and absf(wheel.wheel_inertia_kg_m2 - inertia0) < 1e-6, "WaterwheelRig mass & inertia untouched")
	_expect(wheel.blade_count == blades0 and wheel.stream_connected == stream0, "WaterwheelRig blade_count & stream_connected untouched")

	renderer.shutdown()
	water_mat.shader = null
	root.remove_child(host)
	host.free()
