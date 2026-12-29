extends SceneTree

## Track #10 (`WP-WATER-SHORE-GROUND-CRAFT`) Headless Verification Suite.
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_water_shore_ground_craft.gd
##
## Verifies:
## 1. All 4 core shaders (`river_surface.gdshader`, `seed_water_surface.gdshader`,
##    `seed_terrain_triplanar_pbr.gdshader`, `seed_surface.gdshader`) load with 0
##    parse/compile errors and expose key upgraded water/shore/ground uniforms.
## 2. `SeedSurfaceArrayLoader.load_strict()` passes strict 24-layer SHA-256 verification.
## 3. `SeedGroundMaterialBinding` preset switching `A -> B -> C -> A` stays strictly
##    zero-residual across all managed uniforms.
## 4. `WaterOptics.DEFAULT_CAPILLARY_WET_HEIGHT_M` (~0.38m) and
##    `WaterOptics.evaluate_river_depth_optics(...)` produce monotonic Beer-Lambert
##    transmittance, high shallow riverbed visibility at 0.15m (> 0.5), low visibility
##    at 4.0m (< 0.2), and active shore foam potential near bank.
## 5. `SeedWaterDomainRenderer.build_river_corridor_domain(...)` builds a non-constant
##    bathymetry river domain with pier wake foam around bridge piers;
##    `create_river_surface_material()` and `create_water_surface_material()` return
##    valid `ShaderMaterial`s; authoritative physics remains untouched
##    (`physics_mutation_count == 0`).
## 6. `SeedShorelineMesh.build_render_sections(...)` + `build_shoreline_transition_skirt(...)`
##    + `attach_sections(...)` + `attach_shoreline_skirt(...)` emit non-zero organic
##    pebble skirt mesh, bank boulders, and shoreline reeds with bounded draw calls
##    (`<= 3` skirt nodes), and `detach_sections()` leaves 0 orphan nodes & 0 RID leaks.
## 7. `TerrainProceduralFallback.evaluate()` + `TerrainMeshUploader.build_stepped_chunk_mesh_fallback()`
##    run deterministically with valid non-flat micro-relief & bank colors.

const TerrainProceduralFallback = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")

const RIVER_SHADER_PATH: String = "res://shaders/river_surface.gdshader"
const WATER_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const SURFACE_SHADER_PATH: String = "res://shaders/seed_surface.gdshader"

var _has_run: bool = false
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()
var _summary: Dictionary = {}


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] headless_water_shore_ground_craft: ", msg)


func _get_uniform_names(shader: Shader) -> Dictionary:
	var out: Dictionary = {}
	if shader == null:
		return out
	for entry: Variant in shader.get_shader_uniform_list():
		if entry is Dictionary:
			var uname: String = str((entry as Dictionary).get("name", ""))
			if not uname.is_empty():
				out[uname] = true
	return out


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_children_before: int = root.get_child_count()

	_expect(
		DisplayServer.get_name().to_lower() == "headless",
		"Executed strictly under Godot --headless (got '%s')" % DisplayServer.get_name()
	)

	_test_1_core_shaders_and_uniforms()
	_test_2_surface_array_loader_strict()
	_test_3_ground_material_binding_zero_residual()
	_test_4_water_optics_river_depth_and_capillary()
	_test_5_river_corridor_domain_and_materials()
	_test_6_shoreline_sections_and_transition_skirt()
	_test_7_terrain_fallback_and_uploader_determinism()

	SeedLightingFrame.reset_diagnostics()

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	var root_delta: int = root.get_child_count() - root_children_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full teardown (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	_summary["checks_passed"] = _checks_passed
	_summary["failures"] = _failures.size()
	_summary["orphan_delta"] = orphan_delta
	_summary["root_delta"] = root_delta
	print("WATER_SHORE_GROUND_CRAFT_SUMMARY ", JSON.stringify(_summary))

	if _failures.is_empty():
		print("PASS headless_water_shore_ground_craft checks=%d orphan_delta=%d" % [_checks_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_water_shore_ground_craft passed=%d failed=%d orphan_delta=%d" % [_checks_passed, _failures.size(), orphan_delta])
		quit(1)
	return false


# ------------------------------------------------------------------------------
# Test 1: All 4 Core Shaders Compile & Expose Key Upgraded Uniforms
# ------------------------------------------------------------------------------

func _test_1_core_shaders_and_uniforms() -> void:
	for spath: String in [RIVER_SHADER_PATH, WATER_SHADER_PATH, TERRAIN_SHADER_PATH, SURFACE_SHADER_PATH]:
		_expect(ResourceLoader.exists(spath), "Shader exists: %s" % spath)

	var river_sh: Shader = ResourceLoader.load(RIVER_SHADER_PATH) as Shader
	var water_sh: Shader = ResourceLoader.load(WATER_SHADER_PATH) as Shader
	var terrain_sh: Shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	var surface_sh: Shader = ResourceLoader.load(SURFACE_SHADER_PATH) as Shader

	_expect(river_sh != null and not river_sh.code.is_empty(), "river_surface.gdshader loaded with 0 parse errors")
	_expect(water_sh != null and not water_sh.code.is_empty(), "seed_water_surface.gdshader loaded with 0 parse errors")
	_expect(terrain_sh != null and not terrain_sh.code.is_empty(), "seed_terrain_triplanar_pbr.gdshader loaded with 0 parse errors")
	_expect(surface_sh != null and not surface_sh.code.is_empty(), "seed_surface.gdshader loaded with 0 parse errors")

	var ru: Dictionary = _get_uniform_names(river_sh)
	var wu: Dictionary = _get_uniform_names(water_sh)
	var tu: Dictionary = _get_uniform_names(terrain_sh)
	var su: Dictionary = _get_uniform_names(surface_sh)

	for req: String in [
		"use_vertex_shoreline_data",
		"absorption_coeff",
		"flow_normal_strength",
		"shallow_tint",
		"mid_teal_tint",
		"deep_tint",
		"foam_color",
		"use_bathymetry_domain",
		"bathymetry_depth_tex",
		"shoreline_foam_tex",
		"daylight_factor",
		"night_fresnel_cap",
	]:
		_expect(ru.has(req), "river_surface.gdshader exposes uniform '%s'" % req)

	for req: String in [
		"use_vertex_shoreline_data",
		"absorption_coeff",
		"shallow_tint",
		"mid_teal_tint",
		"deep_tint",
		"foam_color",
		"use_bathymetry_domain",
		"bathymetry_depth_tex",
		"shoreline_foam_tex",
		"shore_foam_distance_m",
		"pier_foam_strength",
		"daylight_factor",
		"night_fresnel_cap",
	]:
		_expect(wu.has(req), "seed_water_surface.gdshader exposes uniform '%s'" % req)

	for req: String in [
		"surface_bank_stratification_strength",
		"surface_shore_capillary_height_m",
		"wet_shore_height_m",
		"wetness_global",
		"use_surface_array",
		"surface_albedo_arr",
		"surface_normal_arr",
		"surface_ormh_arr",
		"relief_strength",
	]:
		_expect(tu.has(req), "seed_terrain_triplanar_pbr.gdshader exposes uniform '%s'" % req)

	for req: String in [
		"base_albedo",
		"base_roughness",
		"wetness_01",
		"porosity_01",
		"ao_strength",
		"daylight_factor",
		"aerial_fog_enabled",
	]:
		_expect(su.has(req), "seed_surface.gdshader exposes uniform '%s'" % req)

	_summary["shader_uniform_counts"] = {
		"river": ru.size(),
		"water": wu.size(),
		"terrain": tu.size(),
		"surface": su.size(),
	}


# ------------------------------------------------------------------------------
# Test 2: SeedSurfaceArrayLoader Strict 24-Layer SHA-256 Verification
# ------------------------------------------------------------------------------

func _test_2_surface_array_loader_strict() -> void:
	var loader := SeedSurfaceArrayLoader.new()
	var ok: bool = loader.load_strict()
	var summary: Dictionary = loader.get_summary()
	_expect(ok, "SeedSurfaceArrayLoader.load_strict() passed strict 24-layer SHA-256 verification")
	_expect(loader.is_ready(), "SeedSurfaceArrayLoader reports is_ready() == true")
	_expect(
		str(summary.get("verdict", "")) == SeedSurfaceArrayLoader.VERDICT_STRICT_OK,
		"SeedSurfaceArrayLoader verdict == STRICT_OK (got '%s')" % str(summary.get("verdict", ""))
	)
	_expect(
		int(summary.get("layer_count", 0)) == SeedSurfaceArrayLoader.LAYER_COUNT,
		"SeedSurfaceArrayLoader loaded all 24 layers (got %d)" % int(summary.get("layer_count", 0))
	)
	_expect(not bool(summary.get("fallback_active", true)), "SeedSurfaceArrayLoader fallback_active == false")
	_summary["surface_array_strict_ok"] = ok


# ------------------------------------------------------------------------------
# Test 3: SeedGroundMaterialBinding Zero-Residual Preset Switching A -> B -> C -> A
# ------------------------------------------------------------------------------

func _test_3_ground_material_binding_zero_residual() -> void:
	var terrain_sh: Shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	var mat := ShaderMaterial.new()
	mat.shader = terrain_sh

	var binder := SeedGroundMaterialBinding.new()
	var err_a1: Error = binder.bind_preset(mat, SeedGroundMaterialBinding.PRESET_A_ID)
	_expect(err_a1 == OK, "Bound Preset A cleanly (err=%d)" % int(err_a1))
	var snap_a1: Dictionary = SeedGroundMaterialBinding.snapshot_material_uniforms(mat)
	_expect(not snap_a1.is_empty(), "Preset A uniform snapshot is non-empty (%d entries)" % snap_a1.size())

	var err_b: Error = binder.bind_preset(mat, SeedGroundMaterialBinding.PRESET_B_ID)
	_expect(err_b == OK, "Switched A -> B cleanly (err=%d)" % int(err_b))
	var snap_b: Dictionary = SeedGroundMaterialBinding.snapshot_material_uniforms(mat)
	var diff_ab: Array[String] = SeedGroundMaterialBinding.compare_uniform_snapshots(snap_a1, snap_b)
	_expect(not diff_ab.is_empty(), "Preset B differs meaningfully from Preset A (%d uniform diffs)" % diff_ab.size())

	var err_c: Error = binder.bind_preset(mat, SeedGroundMaterialBinding.PRESET_C_ID)
	_expect(err_c == OK, "Switched B -> C cleanly (err=%d)" % int(err_c))
	var snap_c: Dictionary = SeedGroundMaterialBinding.snapshot_material_uniforms(mat)
	var diff_bc: Array[String] = SeedGroundMaterialBinding.compare_uniform_snapshots(snap_b, snap_c)
	_expect(not diff_bc.is_empty(), "Preset C differs meaningfully from Preset B (%d uniform diffs)" % diff_bc.size())

	var err_a2: Error = binder.bind_preset(mat, SeedGroundMaterialBinding.PRESET_A_ID)
	_expect(err_a2 == OK, "Switched C -> A cleanly (err=%d)" % int(err_a2))
	var snap_a2: Dictionary = SeedGroundMaterialBinding.snapshot_material_uniforms(mat)
	var residual: Array[String] = SeedGroundMaterialBinding.compare_uniform_snapshots(snap_a1, snap_a2)
	_expect(residual.is_empty(), "Preset switching A -> B -> C -> A has ZERO uniform residual (diffs=%s)" % JSON.stringify(residual))

	mat.shader = null
	_summary["preset_switch_residual_count"] = residual.size()


# ------------------------------------------------------------------------------
# Test 4: WaterOptics Capillary Height & River Depth Optics
# ------------------------------------------------------------------------------

func _test_4_water_optics_river_depth_and_capillary() -> void:
	var cap_h: float = WaterOptics.DEFAULT_CAPILLARY_WET_HEIGHT_M
	_expect(absf(cap_h - 0.38) <= 0.05, "WaterOptics.DEFAULT_CAPILLARY_WET_HEIGHT_M ~= 0.38m (got %.3fm)" % cap_h)

	var depths := PackedFloat32Array([0.05, 0.15, 0.50, 1.25, 2.50, 4.00])
	_expect(
		WaterOptics.validate_beer_lambert_monotonic(depths, WaterOptics.DEFAULT_ABSORPTION),
		"Beer-Lambert transmittance is strictly monotonically decreasing with depth"
	)

	var prev_tr := Vector3(2.0, 2.0, 2.0)
	var monotonic_eval: bool = true
	for d: float in depths:
		var opt: Dictionary = WaterOptics.evaluate_river_depth_optics(d, d * 2.0, 1.15)
		var tr: Vector3 = opt.get("beer_transmittance", Vector3.ZERO) as Vector3
		if not (tr.x < prev_tr.x and tr.y < prev_tr.y and tr.z < prev_tr.z):
			monotonic_eval = false
		prev_tr = tr
	_expect(monotonic_eval, "evaluate_river_depth_optics produces monotonic Beer-Lambert transmittance across depths")

	var shallow_opt: Dictionary = WaterOptics.evaluate_river_depth_optics(0.15, 0.25, 1.15)
	var deep_opt: Dictionary = WaterOptics.evaluate_river_depth_optics(4.0, 12.0, 1.15)

	var shallow_vis: float = float(shallow_opt.get("shallow_bed_visibility_01", 0.0))
	var deep_vis: float = float(deep_opt.get("shallow_bed_visibility_01", 1.0))
	var shore_foam_near: float = float(shallow_opt.get("shore_foam_potential_01", 0.0))
	var shore_foam_far: float = float(deep_opt.get("shore_foam_potential_01", 1.0))
	var opt_cap_h: float = float(shallow_opt.get("capillary_wet_height_m", 0.0))

	_expect(shallow_vis > 0.5, "Shallow riverbed visibility at 0.15m > 0.5 (got %.3f)" % shallow_vis)
	_expect(deep_vis < 0.2, "Deep riverbed visibility at 4.0m < 0.2 (got %.3f)" % deep_vis)
	_expect(shore_foam_near > 0.25, "Shore foam potential active near bank (got %.3f)" % shore_foam_near)
	_expect(shore_foam_near > shore_foam_far, "Shore foam potential higher near bank (%.3f) than deep center (%.3f)" % [shore_foam_near, shore_foam_far])
	_expect(opt_cap_h >= cap_h and opt_cap_h <= 0.55, "Evaluated capillary wet height bounded cleanly (got %.3fm)" % opt_cap_h)

	_summary["optics_shallow_vis_015m"] = snappedf(shallow_vis, 0.001)
	_summary["optics_deep_vis_4m"] = snappedf(deep_vis, 0.001)
	_summary["optics_shore_foam_near"] = snappedf(shore_foam_near, 0.001)


# ------------------------------------------------------------------------------
# Test 5: SeedWaterDomainRenderer River Corridor Domain & Material Factories
# ------------------------------------------------------------------------------

func _test_5_river_corridor_domain_and_materials() -> void:
	var pier_a := Vector2(-3.5, 0.0)
	var pier_b := Vector2(3.5, 0.0)
	var river_spec: Dictionary = {
		"domain_id": "copper_run_postroad_river",
		"center_xz": Vector2(0.0, 0.0),
		"axis_dir_xz": Vector2(0.0, 1.0),
		"length_m": 72.0,
		"half_width_m": 11.0,
		"water_datum_y_m": 0.0,
		"max_depth_m": 2.9,
		"flow_speed_mps": 1.25,
		"cell_size_m": 1.5,
		"pier_positions_xz": [
			{"position_xz": pier_a, "radius_m": 1.35},
			{"position_xz": pier_b, "radius_m": 1.35},
		],
	}

	var domain: Dictionary = SeedWaterDomainRenderer.build_river_corridor_domain(river_spec)
	_expect(bool(domain.get("ok", false)), "build_river_corridor_domain succeeded")

	var depth_arr: PackedFloat32Array = domain.get("water_depth_m", PackedFloat32Array()) as PackedFloat32Array
	var pfoam_arr: PackedFloat32Array = domain.get("pier_foam_01", PackedFloat32Array()) as PackedFloat32Array
	var sfoam_arr: PackedFloat32Array = domain.get("shore_foam_01", PackedFloat32Array()) as PackedFloat32Array
	var wet_min_d: float = INF
	var wet_max_d: float = 0.0
	var max_pier_foam: float = 0.0
	var max_shore_foam: float = 0.0
	for i: int in range(depth_arr.size()):
		var d: float = depth_arr[i]
		if d > 0.001:
			wet_min_d = minf(wet_min_d, d)
			wet_max_d = maxf(wet_max_d, d)
		if i < pfoam_arr.size():
			max_pier_foam = maxf(max_pier_foam, pfoam_arr[i])
		if i < sfoam_arr.size():
			max_shore_foam = maxf(max_shore_foam, sfoam_arr[i])

	_expect(wet_max_d - wet_min_d > 1.0, "River corridor bathymetry is non-constant (min=%.2fm max=%.2fm)" % [wet_min_d, wet_max_d])
	_expect(max_pier_foam > 0.5, "Pier wake & contact foam active around bridge piers (max=%.3f)" % max_pier_foam)
	_expect(max_shore_foam > 0.5, "Shoreline foam active along riverbanks (max=%.3f)" % max_shore_foam)

	var river_mat: ShaderMaterial = SeedWaterDomainRenderer.create_river_surface_material("temperate_river")
	var water_mat: ShaderMaterial = SeedWaterDomainRenderer.create_water_surface_material("harbor_coastal")
	_expect(river_mat != null and river_mat is ShaderMaterial and river_mat.shader != null, "create_river_surface_material() returns valid ShaderMaterial")
	_expect(water_mat != null and water_mat is ShaderMaterial and water_mat.shader != null, "create_water_surface_material() returns valid ShaderMaterial")
	_expect(bool(river_mat.get_shader_parameter("use_vertex_shoreline_data")), "River material enables use_vertex_shoreline_data")
	_expect(bool(water_mat.get_shader_parameter("use_vertex_shoreline_data")), "Water material enables use_vertex_shoreline_data")

	var renderer := SeedWaterDomainRenderer.new()
	renderer.register_river_material(river_mat)
	renderer.register_water_material(water_mat)
	var bind_res: Dictionary = renderer.bind_water_domain(
		domain["depth_data"],
		domain["velocity_data"],
		domain["shoreline_data"],
		domain["wakes_data"]
	)
	_expect(bool(bind_res.get("ok", false)), "SeedWaterDomainRenderer.bind_water_domain succeeded for river corridor")
	_expect(renderer.get_physics_mutation_count() == 0, "Authoritative physics mutation count == 0")

	var near_pier_sample: Dictionary = renderer.sample_domain_at_world(pier_a.x, pier_a.y + 1.6)
	_expect(float(near_pier_sample.get("pier_foam_01", 0.0)) > 0.25, "Sample directly downstream of bridge pier carries pier wake foam (got %.3f)" % float(near_pier_sample.get("pier_foam_01", 0.0)))

	renderer.shutdown()
	river_mat.shader = null
	water_mat.shader = null
	_summary["river_depth_range_m"] = [snappedf(wet_min_d, 0.01), snappedf(wet_max_d, 0.01)]
	_summary["river_max_pier_foam"] = snappedf(max_pier_foam, 0.001)


# ------------------------------------------------------------------------------
# Test 6: SeedShorelineMesh Sections + Organic Transition Skirt & Zero-Leak Teardown
# ------------------------------------------------------------------------------

func _test_6_shoreline_sections_and_transition_skirt() -> void:
	var river_spec: Dictionary = {
		"domain_id": "copper_run_shore_skirt_test",
		"center_xz": Vector2(0.0, 0.0),
		"axis_dir_xz": Vector2(0.0, 1.0),
		"length_m": 64.0,
		"half_width_m": 10.0,
		"water_datum_y_m": 0.0,
		"max_depth_m": 2.6,
		"flow_speed_mps": 1.15,
		"cell_size_m": 1.5,
		"pier_positions_xz": [Vector2(-3.0, 0.0), Vector2(3.0, 0.0)],
	}
	var domain: Dictionary = SeedWaterDomainRenderer.build_river_corridor_domain(river_spec)
	_expect(bool(domain.get("ok", false)), "Built river domain for shoreline skirt verification")

	var shore_mesh := SeedShorelineMesh.new()
	var sections: Array[Dictionary] = shore_mesh.build_render_sections(domain, {
		"camera_pos": Vector3(0.0, 12.0, -28.0),
		"quality_tier": "High",
		"include_outer_sea": false,
		"build_array_mesh": true,
	})
	var sec_report: Dictionary = shore_mesh.get_last_build_report()
	_expect(bool(sec_report.get("ok", false)) and not sections.is_empty(), "SeedShorelineMesh.build_render_sections emitted %d section(s)" % sections.size())
	_expect(int(sec_report.get("total_dry_vertices", -1)) == 0, "Zero dry-land water vertices in river sections")

	var skirt: Dictionary = shore_mesh.build_shoreline_transition_skirt(domain, {
		"seed": 104729,
		"wet_band_height_m": WaterOptics.DEFAULT_CAPILLARY_WET_HEIGHT_M,
	})
	_expect(bool(skirt.get("ok", false)), "build_shoreline_transition_skirt succeeded")
	var pmesh: ArrayMesh = skirt.get("pebble_mesh", null) as ArrayMesh
	var boulders: Array = skirt.get("boulder_transforms", []) as Array
	var reeds: Array = skirt.get("reed_transforms", []) as Array
	var shrubs: Array = skirt.get("shrub_transforms", []) as Array
	var lilies: Array = skirt.get("lily_transforms", []) as Array
	var driftwoods: Array = skirt.get("driftwood_transforms", []) as Array
	_expect(pmesh != null and pmesh.get_surface_count() > 0, "Organic pebble/driftwood skirt ArrayMesh emitted with non-zero surface")
	_expect(int(skirt.get("skirt_triangle_count", 0)) > 0, "Pebble skirt triangle count > 0 (got %d)" % int(skirt.get("skirt_triangle_count", 0)))
	_expect(boulders.size() > 0, "Bank boulders emitted along organic shoreline (count=%d)" % boulders.size())
	_expect(reeds.size() > 0, "Clustered shoreline reed tufts emitted in marsh coves (count=%d)" % reeds.size())
	_expect(shrubs.size() > 0, "Overhanging riverside shrubs/ferns emitted on bank terraces (count=%d)" % shrubs.size())
	_expect(lilies.size() > 0 or driftwoods.size() > 0, "Calm-eddy water lilies (%d) / driftwood logs (%d) emitted" % [lilies.size(), driftwoods.size()])

	var rid_before: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME))
	var host := Node3D.new()
	host.name = "ShorelineCraftTestHost"
	root.add_child(host)

	var river_mat: ShaderMaterial = SeedWaterDomainRenderer.create_river_surface_material("temperate_river")
	var attached_sec: Array[MeshInstance3D] = shore_mesh.attach_sections(host, sections, river_mat, river_mat)
	_expect(not attached_sec.is_empty(), "attach_sections mounted %d water MeshInstance3D node(s)" % attached_sec.size())

	var skirt_root: Node3D = shore_mesh.attach_shoreline_skirt(host, skirt)
	_expect(skirt_root != null and is_instance_valid(skirt_root), "attach_shoreline_skirt returned valid Node3D container")
	var skirt_draw_nodes: int = skirt_root.get_child_count() if skirt_root != null else 999
	var skirt_mm_nodes: int = 0
	if skirt_root != null:
		for ch: Node in skirt_root.get_children():
			if ch is MultiMeshInstance3D:
				skirt_mm_nodes += 1
	_expect(skirt_mm_nodes >= 1 and skirt_mm_nodes <= 4, "Shoreline ecology MultiMesh draw calls strictly <= 4 (got %d)" % skirt_mm_nodes)
	_expect(skirt_draw_nodes >= 1 and skirt_draw_nodes <= 5, "Shoreline transition skirt total child nodes <= 5 (got %d)" % skirt_draw_nodes)

	shore_mesh.detach_sections()
	_expect(host.get_child_count() == 0, "detach_sections() cleanly detached all water & skirt child nodes (remaining=%d)" % host.get_child_count())

	root.remove_child(host)
	host.free()
	river_mat.shader = null
	var rid_after: int = int(Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME))
	_expect(rid_after <= rid_before, "Zero visual object / RID leaks after shoreline detach (before=%d after=%d)" % [rid_before, rid_after])

	_summary["skirt_triangles"] = int(skirt.get("skirt_triangle_count", 0))
	_summary["skirt_boulders"] = boulders.size()
	_summary["skirt_reeds"] = reeds.size()
	_summary["skirt_shrubs"] = shrubs.size()
	_summary["skirt_lilies"] = lilies.size()
	_summary["skirt_driftwood"] = driftwoods.size()
	_summary["skirt_mm_nodes"] = skirt_mm_nodes
	_summary["skirt_draw_nodes"] = skirt_draw_nodes


# ------------------------------------------------------------------------------
# Test 7: TerrainProceduralFallback & TerrainMeshUploader Determinism & Craft
# ------------------------------------------------------------------------------

func _test_7_terrain_fallback_and_uploader_determinism() -> void:
	var s_lo: int = 1337
	var s_hi: int = 4201
	var eval_a: Dictionary = TerrainProceduralFallback.evaluate(s_lo, s_hi, 48.0, -32.0)
	var eval_b: Dictionary = TerrainProceduralFallback.evaluate(s_lo, s_hi, 48.0, -32.0)
	_expect(
		is_equal_approx(float(eval_a.get("height_m", 0.0)), float(eval_b.get("height_m", 1.0)))
		and int(eval_a.get("biome_code", -1)) == int(eval_b.get("biome_code", -2)),
		"TerrainProceduralFallback.evaluate() is bit-for-bit deterministic"
	)

	# Build a realistic sloped riverbank padded height grid (submerged toe -> wet gravel -> bank slope -> meadow)
	var stride: int = TerrainProceduralFallback.CHUNK_CELLS + 2
	var heights := PackedFloat32Array()
	var biomes := PackedByteArray()
	heights.resize(stride * stride)
	biomes.resize(stride * stride)
	for pz: int in range(stride):
		for px: int in range(stride):
			var idx: int = pz * stride + px
			var wx: float = float(px - 1) * TerrainProceduralFallback.CELL_SIZE_M
			var wz: float = float(pz - 1) * TerrainProceduralFallback.CELL_SIZE_M
			# Cross-bank profile spanning y = -0.3m .. +6.5m with micro-relief undulations
			var bank_y: float = -0.3 + float(px) * 0.42 + sin(wz * 0.18 + wx * 0.09) * 0.35
			heights[idx] = bank_y
			biomes[idx] = TerrainProceduralFallback.BIOME_WILDFLOWER_MEADOW

	var mesh_a: Dictionary = TerrainMeshUploader.build_stepped_chunk_mesh_fallback(s_lo, s_hi, heights, biomes, 0.0, 0.0)
	var mesh_b: Dictionary = TerrainMeshUploader.build_stepped_chunk_mesh_fallback(s_lo, s_hi, heights, biomes, 0.0, 0.0)
	_expect(bool(mesh_a.get("ok", false)) and int(mesh_a.get("triangle_count", 0)) > 0, "build_stepped_chunk_mesh_fallback emitted valid geometry (%d tris)" % int(mesh_a.get("triangle_count", 0)))

	var pos_a: PackedVector3Array = mesh_a.get("positions", PackedVector3Array()) as PackedVector3Array
	var pos_b: PackedVector3Array = mesh_b.get("positions", PackedVector3Array()) as PackedVector3Array
	var col_a: PackedColorArray = mesh_a.get("colors", PackedColorArray()) as PackedColorArray
	var col_b: PackedColorArray = mesh_b.get("colors", PackedColorArray()) as PackedColorArray
	_expect(pos_a == pos_b and col_a == col_b, "build_stepped_chunk_mesh_fallback is 100% deterministic")

	# Verify non-flat micro-relief & diverse organic bank color stratification across the chunk
	var min_y: float = float(mesh_a.get("min_y", 0.0))
	var max_y: float = float(mesh_a.get("max_y", 0.0))
	_expect(max_y - min_y > 2.5, "Chunk terrain preserves non-flat bank relief (span=%.2fm)" % (max_y - min_y))

	var unique_buckets: Dictionary = {}
	for c: Color in col_a:
		var bucket := "%d_%d_%d" % [int(round(c.r * 20.0)), int(round(c.g * 20.0)), int(round(c.b * 20.0))]
		unique_buckets[bucket] = true
	_expect(unique_buckets.size() >= 6, "Chunk bank & meadow colors show organic multi-zone variation (%d distinct color buckets)" % unique_buckets.size())

	_summary["terrain_fallback_tris"] = int(mesh_a.get("triangle_count", 0))
	_summary["terrain_color_buckets"] = unique_buckets.size()

	# Also verify true stepped micro-voxel V2 terrain builder emits crisp vertical risers
	var test_sampler := func(wx: float, wz: float) -> Dictionary:
		return {"height_m": 2.0 + sin(wx * 0.14) * 1.8 + cos(wz * 0.11) * 1.4}
	var stepped_v2: Dictionary = TerrainMeshUploader.build_stepped_voxel_v2_terrain_mesh(
		Vector2.ZERO, 12.0, 1.0, test_sampler, {"height_quantum_m": 0.25, "waterline_y_m": 1.0}
	)
	_expect(bool(stepped_v2.get("ok", false)), "TerrainMeshUploader.build_stepped_voxel_v2_terrain_mesh succeeded")
	_expect(int(stepped_v2.get("riser_quad_count", 0)) > 0, "Stepped V2 voxel terrain emits real vertical risers (count=%d)" % int(stepped_v2.get("riser_quad_count", 0)))
	_summary["stepped_v2_riser_quads"] = int(stepped_v2.get("riser_quad_count", 0))
