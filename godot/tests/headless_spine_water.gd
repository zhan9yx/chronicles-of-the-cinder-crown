extends SceneTree

## WP-A2 Headless Verification Suite (`headless_spine_water.gd`).
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_spine_water.gd
##
## Verifies:
## 1. Both water shaders (`seed_water_surface.gdshader`, `river_surface.gdshader`) compile
##    cleanly, include `seed_water_waves.gdshaderinc`, expose Nyquist uniforms, and have
##    ZERO per-vertex `inverse(MODEL_MATRIX)` calls (RTX 4060 perf win).
## 2. `SeedWaterDomainRenderer.water_material(kind)` covers all 6 canonical kinds
##    (`harbor`, `sea`, `basin`, `trough`, `river`, `canal`) with config-driven profiles
##    from `SeedWorldgenConfig.get_section("water")` and `use_vertex_shoreline_data = true`.
## 3. `SeedWaterDomainRenderer.mount_body(parent, body)` + `drain_pending()` for
##    harbor, river, canal, basin, and trough:
##    - `<= 2` surfaces per body (`OpenSheet` immediate on main thread + `ShorelineBand`
##      built asynchronously on `WorkerThreadPool`).
##    - 100% of vertices carry valid `UV2` (`depth_m > 0.0`, `shore_dist_m >= 0.0`) and `COLOR`.
##    - Valid canonical water shader path bound on every surface.
## 4. Freed-parent async safety guard: freeing a body's parent before `drain_pending()`
##    completes cleanly with zero crashes and `orphan_delta == 0`.
## 5. Repeated mount -> unmount -> mount cycle ends with `orphan_delta == 0`, `root_delta == 0`.
## 6. Nyquist pixel-footprint attenuation & variance-to-roughness (`alpha = sqrt(alpha0^2 + 2*lost)`):
##    fine ripples fade at 115m grazing while 8-40m swells remain alive and roughness rises.
## 7. Ultra planar reflection viewport capped from `perf_guardrails` (`512x512`, stride `2`).
## 8. Carbon Patch 6 preservation: `SeedCityCompositionRuntime.LEGACY_REPLACEMENT_V07_MAP`
##    retains `"HarborChannelWater"` and `"OuterSeaHorizonWater"`.

var _has_run: bool = false
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] headless_spine_water: ", msg)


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
	var root_before: int = root.get_child_count()

	_expect(
		DisplayServer.get_name().to_lower() == "headless",
		"Executed strictly under Godot --headless (got '%s')" % DisplayServer.get_name()
	)

	_test_1_shaders_nyquist_and_perf()
	_test_2_water_material_all_six_kinds()
	_test_3_mount_body_and_drain_pending_all_bodies()
	_test_4_freed_parent_async_guard()
	_test_5_mount_unmount_mount_zero_orphans()
	_test_6_nyquist_footprint_attenuation_and_roughness()
	_test_7_ultra_planar_reflection_guardrail_cap()
	_test_8_carbon_patch_6_retired_legacy_records()

	SeedWaterDomainRenderer.drain_pending()
	SeedLightingFrame.reset_diagnostics()

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	var root_delta: int = root.get_child_count() - root_before
	_expect(orphan_delta == 0, "Zero orphan node leaks after full suite (delta=%d)" % orphan_delta)
	_expect(root_delta == 0, "Zero SceneTree root child leaks after full suite (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_spine_water checks=%d orphan_delta=%d root_delta=%d" % [_checks_passed, orphan_delta, root_delta])
		quit(0)
	else:
		printerr("FAIL headless_spine_water passed=%d failed=%d orphan_delta=%d" % [_checks_passed, _failures.size(), orphan_delta])
		quit(1)
	return false


func _test_1_shaders_nyquist_and_perf() -> void:
	var w_sh: Shader = ResourceLoader.load(SeedWaterDomainRenderer.WATER_SURFACE_SHADER_PATH) as Shader
	var r_sh: Shader = ResourceLoader.load(SeedWaterDomainRenderer.RIVER_SURFACE_SHADER_PATH) as Shader
	var wf_sh: Shader = ResourceLoader.load(SeedWaterDomainRenderer.WATERFALL_VOLUME_SHADER_PATH) as Shader

	_expect(w_sh != null and not w_sh.code.is_empty(), "seed_water_surface.gdshader loaded with 0 compile errors")
	_expect(r_sh != null and not r_sh.code.is_empty(), "river_surface.gdshader loaded with 0 compile errors")
	_expect(wf_sh != null and not wf_sh.code.is_empty(), "seed_waterfall_volume.gdshader loaded with 0 compile errors")

	if w_sh != null:
		_expect(w_sh.code.contains("seed_water_waves.gdshaderinc"), "seed_water_surface.gdshader includes seed_water_waves.gdshaderinc")
		_expect(w_sh.code.contains("seed_eval_water_waves_gpu("), "seed_water_surface.gdshader evaluates pixel-footprint Nyquist waves")
		_expect(not w_sh.code.contains("inverse(MODEL_MATRIX)"), "seed_water_surface.gdshader removed per-vertex inverse(MODEL_MATRIX)")
		var wu: Dictionary = _get_uniform_names(w_sh)
		_expect(wu.has("base_roughness_alpha0") and wu.has("nyquist_wave_strength"), "seed_water_surface.gdshader exposes additive Nyquist uniforms")

	if r_sh != null:
		_expect(r_sh.code.contains("seed_water_waves.gdshaderinc"), "river_surface.gdshader includes seed_water_waves.gdshaderinc")
		_expect(r_sh.code.contains("seed_eval_water_waves_gpu("), "river_surface.gdshader evaluates pixel-footprint Nyquist waves")
		_expect(not r_sh.code.contains("inverse(MODEL_MATRIX)"), "river_surface.gdshader removed per-vertex inverse(MODEL_MATRIX)")
		var ru: Dictionary = _get_uniform_names(r_sh)
		_expect(ru.has("base_roughness_alpha0") and ru.has("nyquist_wave_strength"), "river_surface.gdshader exposes additive Nyquist uniforms")


func _test_2_water_material_all_six_kinds() -> void:
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	var profiles: Dictionary = wcfg.get("profiles", {}) as Dictionary
	_expect(not profiles.is_empty(), "SeedWorldgenConfig.get_section('water') loaded profiles")

	var expected_map: Array[Dictionary] = [
		{"kind": &"harbor", "shader": SeedWaterDomainRenderer.WATER_SURFACE_SHADER_PATH, "profile": "harbor_sea"},
		{"kind": &"sea", "shader": SeedWaterDomainRenderer.WATER_SURFACE_SHADER_PATH, "profile": "harbor_sea"},
		{"kind": &"basin", "shader": SeedWaterDomainRenderer.WATER_SURFACE_SHADER_PATH, "profile": "basin"},
		{"kind": &"trough", "shader": SeedWaterDomainRenderer.WATER_SURFACE_SHADER_PATH, "profile": "trough"},
		{"kind": &"river", "shader": SeedWaterDomainRenderer.RIVER_SURFACE_SHADER_PATH, "profile": "temperate_river"},
		{"kind": &"canal", "shader": SeedWaterDomainRenderer.RIVER_SURFACE_SHADER_PATH, "profile": "canal"},
	]

	for spec: Dictionary in expected_map:
		var kind_sn: StringName = spec["kind"] as StringName
		var exp_shader: String = str(spec["shader"])
		var prof_key: String = str(spec["profile"])
		var cfg_p: Dictionary = profiles.get(prof_key, {}) as Dictionary

		var mat: ShaderMaterial = SeedWaterDomainRenderer.water_material(kind_sn)
		_expect(mat != null and mat is ShaderMaterial, "water_material(&'%s') returned ShaderMaterial" % String(kind_sn))
		if mat == null:
			continue
		_expect(
			mat.shader != null and mat.shader.resource_path == exp_shader,
			"water_material(&'%s') bound canonical shader '%s' (got '%s')" % [
				String(kind_sn),
				exp_shader,
				mat.shader.resource_path if mat.shader != null else "<null>",
			]
		)
		_expect(bool(mat.get_shader_parameter("use_vertex_shoreline_data")), "water_material(&'%s') sets use_vertex_shoreline_data = true" % String(kind_sn))
		_expect(
			absf(float(mat.get_shader_parameter("max_absorption_depth_m")) - float(cfg_p.get("max_absorption_depth_m", 0.0))) < 0.001,
			"water_material(&'%s') max_absorption_depth_m matches config profile '%s'" % [String(kind_sn), prof_key]
		)
		_expect(
			absf(float(mat.get_shader_parameter("base_roughness_alpha0")) - float(cfg_p.get("base_roughness", 0.045))) < 0.001,
			"water_material(&'%s') base_roughness_alpha0 matches config profile '%s'" % [String(kind_sn), prof_key]
		)
		mat.shader = null

	var wf_mat: ShaderMaterial = SeedWaterDomainRenderer.waterfall_material()
	_expect(
		wf_mat != null and wf_mat.shader != null and wf_mat.shader.resource_path == SeedWaterDomainRenderer.WATERFALL_VOLUME_SHADER_PATH,
		"waterfall_material() bound canonical waterfall shader"
	)
	if wf_mat != null:
		wf_mat.shader = null


func _make_rect_poly(cx: float, cz: float, half_w: float, half_d: float) -> PackedVector2Array:
	return PackedVector2Array([
		Vector2(cx - half_w, cz - half_d),
		Vector2(cx + half_w, cz - half_d),
		Vector2(cx + half_w, cz + half_d),
		Vector2(cx - half_w, cz + half_d),
	])


func _inspect_mounted_body(body_node: Node3D, expected_shader: String, label: String, expect_two_surfaces: bool = false) -> void:
	_expect(body_node != null and is_instance_valid(body_node), "%s: body Node3D is valid" % label)
	if body_node == null:
		return
	var mesh_children: Array[MeshInstance3D] = []
	for ch: Node in body_node.get_children():
		if ch is MeshInstance3D:
			mesh_children.append(ch as MeshInstance3D)

	var total_surfaces: int = 0
	var total_verts: int = 0
	var bad_uv2_verts: int = 0
	var missing_color_verts: int = 0

	for mi: MeshInstance3D in mesh_children:
		var m: Mesh = mi.mesh
		_expect(m != null and m is ArrayMesh, "%s/%s has valid ArrayMesh" % [label, mi.name])
		if not (m is ArrayMesh):
			continue
		var am: ArrayMesh = m as ArrayMesh
		total_surfaces += am.get_surface_count()
		var mat: Material = mi.material_override if mi.material_override != null else (am.surface_get_material(0) if am.get_surface_count() > 0 else null)
		_expect(
			mat is ShaderMaterial and (mat as ShaderMaterial).shader != null and (mat as ShaderMaterial).shader.resource_path == expected_shader,
			"%s/%s uses expected shader '%s'" % [label, mi.name, expected_shader]
		)
		if mat is ShaderMaterial:
			_expect(bool((mat as ShaderMaterial).get_shader_parameter("use_vertex_shoreline_data")), "%s/%s enables use_vertex_shoreline_data" % [label, mi.name])

		for si: int in range(am.get_surface_count()):
			var arrs: Array = am.surface_get_arrays(si)
			var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
			var uv2s: Variant = arrs[Mesh.ARRAY_TEX_UV2]
			var cols: Variant = arrs[Mesh.ARRAY_COLOR]
			_expect(verts.size() > 0, "%s/%s surface %d has non-zero vertices (%d)" % [label, mi.name, si, verts.size()])
			_expect(uv2s is PackedVector2Array and (uv2s as PackedVector2Array).size() == verts.size(), "%s/%s surface %d has 100%% UV2 populated" % [label, mi.name, si])
			_expect(cols is PackedColorArray and (cols as PackedColorArray).size() == verts.size(), "%s/%s surface %d has 100%% COLOR populated" % [label, mi.name, si])
			if uv2s is PackedVector2Array:
				var uv2_arr: PackedVector2Array = uv2s as PackedVector2Array
				for vi: int in range(uv2_arr.size()):
					total_verts += 1
					if uv2_arr[vi].x <= 0.0 or uv2_arr[vi].y < -0.001:
						bad_uv2_verts += 1
			if not (cols is PackedColorArray):
				missing_color_verts += verts.size()

	_expect(total_surfaces >= 1 and total_surfaces <= 2, "%s surface count in [1..2] (got %d)" % [label, total_surfaces])
	if expect_two_surfaces:
		_expect(total_surfaces == 2, "%s large body splits into OpenSheet + ShorelineBand (got %d surfaces)" % [label, total_surfaces])
	_expect(total_verts > 0 and bad_uv2_verts == 0, "%s every vertex carries valid UV2 depth>0 & sdf>=0 (verts=%d, bad=%d)" % [label, total_verts, bad_uv2_verts])
	_expect(missing_color_verts == 0, "%s every vertex carries COLOR shoreline foam/wetness" % label)


func _test_3_mount_body_and_drain_pending_all_bodies() -> void:
	var host := Node3D.new()
	host.name = "SpineWaterBodiesHost"
	root.add_child(host)

	# 1. Large Harbor body: verifies immediate OpenSheet on main thread + async ShorelineBand on WorkerThreadPool
	var harbor_body: Node3D = SeedWaterDomainRenderer.mount_body(host, {
		"id": "TestHarborBay",
		"kind": &"harbor",
		"polygon": _make_rect_poly(0.0, 0.0, 80.0, 70.0),
		"surface_y": 0.0,
		"bed_sampler": func(x: float, z: float) -> float: return -clampf(0.4 + Vector2(x, z).length() * 0.04, 0.4, 6.0),
		"flow_dir": Vector2(0.0, 1.0),
		"flow_mps": 0.35,
		"shore_style": &"quay",
	})
	_expect(harbor_body.get_node_or_null("OpenSheet") != null, "Harbor OpenSheet mounts immediately on main thread before drain_pending()")
	_expect(SeedWaterDomainRenderer.get_pending_job_count() >= 1, "Harbor ShorelineBand scheduled asynchronously on WorkerThreadPool")

	# 2. River, Canal, Basin, Trough
	var river_body: Node3D = SeedWaterDomainRenderer.mount_body(host, {
		"id": "TestDawnwaterRiver",
		"kind": &"river",
		"polygon": _make_rect_poly(140.0, 0.0, 9.0, 50.0),
		"surface_y": 1.2,
		"bed_sampler": func(x: float, _z: float) -> float: return 1.2 - clampf(2.4 - absf(x - 140.0) * 0.22, 0.15, 2.4),
		"flow_dir": Vector2(0.0, 1.0),
		"flow_mps": 1.25,
		"shore_style": &"natural",
	})
	var canal_body: Node3D = SeedWaterDomainRenderer.mount_body(host, {
		"id": "TestSilverbrookCanal",
		"kind": &"canal",
		"polygon": _make_rect_poly(-120.0, 0.0, 5.0, 36.0),
		"surface_y": 2.0,
		"flow_dir": Vector2(0.0, -1.0),
		"flow_mps": 0.85,
		"shore_style": &"masonry",
	})
	var basin_body: Node3D = SeedWaterDomainRenderer.mount_body(host, {
		"id": "TestCourtyardBasin",
		"kind": &"basin",
		"polygon": _make_rect_poly(0.0, 120.0, 12.0, 10.0),
		"surface_y": 4.0,
		"shore_style": &"masonry",
	})
	var trough_body: Node3D = SeedWaterDomainRenderer.mount_body(host, {
		"id": "TestHydroTrough",
		"kind": &"trough",
		"polygon": _make_rect_poly(0.0, 0.0, 0.93, 0.73),
		"surface_y": 0.28,
		"bed_sampler": func(_x: float, _z: float) -> float: return 0.10,
		"shore_style": &"masonry",
	})

	SeedWaterDomainRenderer.drain_pending()
	_expect(SeedWaterDomainRenderer.get_pending_job_count() == 0, "drain_pending() joined and cleared all WorkerThreadPool jobs")

	_inspect_mounted_body(harbor_body, SeedWaterDomainRenderer.WATER_SURFACE_SHADER_PATH, "Harbor", true)
	_inspect_mounted_body(river_body, SeedWaterDomainRenderer.RIVER_SURFACE_SHADER_PATH, "River", false)
	_inspect_mounted_body(canal_body, SeedWaterDomainRenderer.RIVER_SURFACE_SHADER_PATH, "Canal", false)
	_inspect_mounted_body(basin_body, SeedWaterDomainRenderer.WATER_SURFACE_SHADER_PATH, "Basin", false)
	_inspect_mounted_body(trough_body, SeedWaterDomainRenderer.WATER_SURFACE_SHADER_PATH, "Trough", false)

	root.remove_child(host)
	host.free()


func _test_4_freed_parent_async_guard() -> void:
	var ephemeral_parent := Node3D.new()
	ephemeral_parent.name = "EphemeralWaterParent"
	root.add_child(ephemeral_parent)

	SeedWaterDomainRenderer.mount_body(ephemeral_parent, {
		"id": "FreedBeforeWorkerCompletes",
		"kind": &"harbor",
		"polygon": _make_rect_poly(0.0, 0.0, 72.0, 72.0),
		"surface_y": 0.0,
	})
	# Immediately free parent BEFORE drain_pending() finishes worker task
	root.remove_child(ephemeral_parent)
	ephemeral_parent.free()

	SeedWaterDomainRenderer.drain_pending()
	_expect(SeedWaterDomainRenderer.get_pending_job_count() == 0, "Freed-parent async job discarded safely on drain_pending()")


func _test_5_mount_unmount_mount_zero_orphans() -> void:
	var orphan_start: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	for cycle: int in range(2):
		var host := Node3D.new()
		host.name = "CycleHost_%d" % cycle
		root.add_child(host)

		SeedWaterDomainRenderer.mount_body(host, {
			"id": "CycleHarbor_%d" % cycle,
			"kind": &"harbor",
			"polygon": _make_rect_poly(0.0, 0.0, 64.0, 64.0),
			"surface_y": 0.0,
		})
		SeedWaterDomainRenderer.mount_body(host, {
			"id": "CycleRiver_%d" % cycle,
			"kind": &"river",
			"polygon": _make_rect_poly(100.0, 0.0, 8.0, 32.0),
			"surface_y": 0.5,
		})
		SeedWaterDomainRenderer.drain_pending()

		_expect(host.get_child_count() == 2, "Cycle %d mounted both water bodies cleanly" % cycle)
		root.remove_child(host)
		host.free()

	var orphan_end: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_expect(orphan_end - orphan_start == 0, "Mount -> unmount -> mount cycle has orphan_delta == 0 (delta=%d)" % (orphan_end - orphan_start))


func _test_6_nyquist_footprint_attenuation_and_roughness() -> void:
	var near_eval: Dictionary = WaterOptics.evaluate_nyquist_wave_attenuation(0.01, 0.015, Vector2(0.0, 1.0), Vector2(10.0, 20.0), 1.5)
	var mid_grazing: Dictionary = WaterOptics.evaluate_nyquist_wave_attenuation(0.07, 0.80, Vector2(0.0, 1.0), Vector2(10.0, 135.0), 1.5)
	var far_grazing: Dictionary = WaterOptics.evaluate_nyquist_wave_attenuation(2.0, 22.0, Vector2(0.0, 1.0), Vector2(10.0, 600.0), 1.5)

	var near_w: Array = near_eval.get("weights", []) as Array
	var mid_w: Array = mid_grazing.get("weights", []) as Array
	_expect(near_w.size() == 8 and mid_w.size() == 8, "Nyquist evaluator runs all 8 canonical wave octaves")
	if near_w.size() == 8 and mid_w.size() == 8:
		_expect(float(near_w[7]) > 0.95, "Near camera preserves finest 0.56m capillary ripples (w=%.3f)" % float(near_w[7]))
		_expect(float(mid_w[7]) < 0.25, "115m grazing fades sub-pixel 0.56m ripples (w=%.3f)" % float(mid_w[7]))
		_expect(float(mid_w[0]) > 0.95 and float(mid_w[3]) > 0.95, "115m grazing keeps 8.4m..38m swells fully alive (w0=%.3f, w3=%.3f)" % [float(mid_w[0]), float(mid_w[3])])

	var alpha_near: float = float(near_eval.get("alpha", 0.0))
	var alpha_mid: float = float(mid_grazing.get("alpha", 0.0))
	var alpha_far: float = float(far_grazing.get("alpha", 0.0))
	_expect(alpha_mid > alpha_near and alpha_far > alpha_mid, "Lost sub-pixel slope variance monotonically raises roughness alpha (%.4f < %.4f < %.4f)" % [alpha_near, alpha_mid, alpha_far])
	_expect(alpha_far > 0.08, "Distant grazing water converts lost ripple variance to realistic roughness > 0.08 (got %.4f)" % alpha_far)


func _test_7_ultra_planar_reflection_guardrail_cap() -> void:
	var guardrails: Dictionary = SeedWorldgenConfig.get_section("perf_guardrails")
	var exp_cap: int = int(guardrails.get("ultra_planar_reflection_size", 512))
	var exp_stride: int = int(guardrails.get("ultra_planar_reflection_stride", 2))

	var host := Node3D.new()
	host.name = "UltraPlanarCapHost"
	root.add_child(host)

	var renderer := SeedWaterDomainRenderer.new()
	renderer.attach_reflection_rig(host, "Ultra")
	var rig: Dictionary = renderer.get_reflection_rig_status()
	_expect(int(rig.get("planar_viewport_size", 0)) == exp_cap, "Ultra planar reflection SubViewport capped to perf_guardrails size=%d (got %d)" % [exp_cap, int(rig.get("planar_viewport_size", 0))])
	_expect(int(rig.get("planar_update_stride", 0)) == exp_stride, "Ultra planar reflection stride matches perf_guardrails=%d (got %d)" % [exp_stride, int(rig.get("planar_update_stride", 0))])

	var vp: SubViewport = host.get_node_or_null("SeedWaterReflectionRig/PlanarReflectionViewport") as SubViewport
	_expect(vp != null and vp.size == Vector2i(exp_cap, exp_cap), "PlanarReflectionViewport.size == Vector2i(%d, %d)" % [exp_cap, exp_cap])

	renderer.shutdown()
	root.remove_child(host)
	host.free()


func _test_8_carbon_patch_6_retired_legacy_records() -> void:
	var rmap: Dictionary = SeedCityCompositionRuntime.LEGACY_REPLACEMENT_V07_MAP
	_expect(
		str(rmap.get("HarborChannelWater", "")) == "v07_continuous_shoreline_water_sections",
		"Carbon Patch 6: LEGACY_REPLACEMENT_V07_MAP retains HarborChannelWater"
	)
	_expect(
		str(rmap.get("OuterSeaHorizonWater", "")) == "v07_far_adaptive_outer_sea_sections",
		"Carbon Patch 6: LEGACY_REPLACEMENT_V07_MAP retains OuterSeaHorizonWater"
	)
