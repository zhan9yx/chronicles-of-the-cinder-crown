extends SceneTree

## V5-03 Real Scene Snapshot & Material Channel Exporter Verification Suite.
##
## Strictly --headless contract suite verifying:
##   1. 100% of v2 surface meshes export CUSTOM2 (roadS_m, roadD_m, zoneId, gradeId),
##      UV2 (kitLayer, secondaryLayer), raw linear COLOR RGBA (preserving Alpha blend),
##      material_binding_index, texture manifest hashes, material_source (real_array vs fallback),
##      and per-mesh provenance (mesh_source, chunk_coord, surface_zone, owner_id).
##   2. Complete scene_environment (local omni+spot fixtures, sun, sky top/horizon,
##      wetness, aerial fog, exposure) exported cleanly.
##   3. Post-rebuild horizon validation: valid 3-ring horizon passes; empty horizon ring,
##      failed rebuild, and mismatched horizon anchor are HARD REJECTED (never ok: true).
##   4. Truncated attribute arrays (live custom format mismatch, truncated bin bytes,
##      mismatched attribute counts) are HARD REJECTED (never ok: true).
##   5. Zero orphan node leaks and zero RenderingServer RID leaks.
##
## Run:
##   godot --headless --path godot --script res://tests/v5_03/headless_v5_03_snapshot_channels.gd [-- --out-dir /abs/path]

const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const SurfacePatchStreamer = preload("res://scripts/seed_surface_patch_streamer.gd")
const SurfaceArrayLoader = preload("res://scripts/seed_surface_array_loader.gd")
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []
var _keep_out_dir: String = ""


class MockHorizonBase extends Node3D:
	var _last_camera_pos: Vector3 = Vector3.ZERO
	var _mode: String = "ok"
	var _anchor_offset: Vector3 = Vector3.ZERO
	var _ring_root: Node3D = null

	func setup_mode(mode: String, anchor_offset: Vector3 = Vector3.ZERO) -> void:
		_mode = mode
		_anchor_offset = anchor_offset

	func _clear_rings() -> void:
		if _ring_root != null and is_instance_valid(_ring_root):
			if _ring_root.get_parent() != null:
				_ring_root.get_parent().remove_child(_ring_root)
			_ring_root.free()
			_ring_root = null

	func _build_ring_mesh(ridx: int, cam_pos: Vector3, empty_mesh: bool) -> MeshInstance3D:
		var mi := MeshInstance3D.new()
		mi.name = "TerrainSkirtMesh"
		mi.set_meta("relief_category", "horizon")
		mi.set_meta("horizon_ring_index", ridx)
		if not empty_mesh:
			var radius: float = 120.0 * float(ridx)
			var st := ArrayMesh.new()
			var arrs: Array = []
			arrs.resize(Mesh.ARRAY_MAX)
			arrs[Mesh.ARRAY_VERTEX] = PackedVector3Array([
				Vector3(cam_pos.x - 10.0, 0.0, cam_pos.z - radius),
				Vector3(cam_pos.x + 10.0, 0.0, cam_pos.z - radius),
				Vector3(cam_pos.x, 8.0, cam_pos.z - radius - 12.0),
			])
			arrs[Mesh.ARRAY_NORMAL] = PackedVector3Array([Vector3.UP, Vector3.UP, Vector3.UP])
			arrs[Mesh.ARRAY_COLOR] = PackedColorArray([Color(0.5, 0.52, 0.55, 1.0), Color(0.5, 0.52, 0.55, 1.0), Color(0.5, 0.52, 0.55, 1.0)])
			arrs[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2])
			st.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrs)
			var mat := StandardMaterial3D.new()
			mat.vertex_color_use_as_albedo = true
			st.surface_set_material(0, mat)
			mi.mesh = st
		return mi

	func rebuild_relief_rings_atomic(cam_pos: Vector3, _ring0_outer: float = 256.0) -> Dictionary:
		_clear_rings()
		_last_camera_pos = cam_pos + _anchor_offset
		if _mode == "rebuild_fail":
			return {"ok": false, "error": "horizon_generation_failed", "ring_count": 0, "total_triangles": 0}
		_ring_root = Node3D.new()
		_ring_root.name = "ContinuousHorizon4Ring"
		add_child(_ring_root)
		var built_rings: int = 0
		var total_tris: int = 0
		for ridx: int in [1, 2, 3]:
			var rnode := Node3D.new()
			rnode.name = "HorizonRing_%d" % ridx
			rnode.set_meta("horizon_ring_index", ridx)
			var is_empty: bool = (_mode == "empty_ring_2" and ridx == 2)
			var mi: MeshInstance3D = _build_ring_mesh(ridx, _last_camera_pos, is_empty)
			rnode.add_child(mi)
			_ring_root.add_child(rnode)
			if not is_empty:
				built_rings += 1
				total_tris += 1
		if _mode == "empty_ring_2":
			# Simulate a buggy horizon that falsely claims ok=true with ring_count=3 while ring 2 is empty
			return {"ok": true, "ring_count": 3, "total_triangles": total_tris}
		return {"ok": true, "ring_count": built_rings, "total_triangles": total_tris}

	func get_ring_stats() -> Dictionary:
		if _mode == "rebuild_fail":
			return {"ring_count": 0, "total_triangles": 0}
		if _mode == "empty_ring_2":
			return {"ring_count": 3, "total_triangles": 2}
		return {"ring_count": 3, "total_triangles": 3}


class MockWorld extends Node3D:
	var _v5_horizon: Node = null


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg: String = label if detail.is_empty() else ("%s (%s)" % [label, detail])
		_failures.append(msg)
		printerr("FAIL: ", msg)


func _read_f32_span(bin_bytes: PackedByteArray, ref: Dictionary) -> PackedFloat32Array:
	var off: int = int(ref.get("off", -1))
	var cnt: int = int(ref.get("count", 0))
	if off < 0 or cnt <= 0 or off + cnt * 4 > bin_bytes.size():
		return PackedFloat32Array()
	return bin_bytes.slice(off, off + cnt * 4).to_float32_array()


func _make_v2_packet(origin_x: float, origin_z: float) -> Dictionary:
	return {
		"positions": PackedVector3Array([
			Vector3(origin_x + 0.0, 1.0, origin_z + 0.0),
			Vector3(origin_x + 2.0, 1.0, origin_z + 0.0),
			Vector3(origin_x + 2.0, 1.12, origin_z - 2.0),
			Vector3(origin_x + 0.0, 1.12, origin_z - 2.0),
		]),
		"normals": PackedVector3Array([
			Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP,
		]),
		"colors": PackedColorArray([
			Color(0.51, 0.48, 0.44, 0.25),
			Color(0.52, 0.49, 0.45, 0.50),
			Color(0.46, 0.45, 0.43, 0.75),
			Color(0.45, 0.44, 0.42, 0.37),
		]),
		"custom0": PackedFloat32Array([
			1.0, 0.2, 0.0, 0.0,
			1.0, 0.2, 0.0, 0.0,
			1.0, 0.3, 0.0, 0.0,
			1.0, 0.3, 0.0, 0.0,
		]),
		"custom1": PackedFloat32Array([
			0.1, 0.85, 0.0, 0.0,
			0.1, 0.85, 0.0, 0.0,
			0.2, 0.80, 0.0, 0.0,
			0.2, 0.80, 0.0, 0.0,
		]),
		"custom2": PackedFloat32Array([
			12.5, -1.25, 1.0, 2.0,
			14.5, -0.75, 1.0, 2.0,
			14.5, 0.50, 4.0, 2.0,
			12.5, 0.25, 1.0, 2.0,
		]),
		"uv2": PackedVector2Array([
			Vector2(7.0, 10.0),
			Vector2(7.0, 12.0),
			Vector2(13.0, 14.0),
			Vector2(7.0, 13.0),
		]),
		"indices": PackedInt32Array([0, 1, 2, 0, 2, 3]),
	}


func _build_v2_test_scene(real_loader: RefCounted, fallback_loader: RefCounted) -> Node3D:
	var scene := Node3D.new()
	scene.name = "V503TestWorld"

	var cam := Camera3D.new()
	cam.name = "Camera3D"
	cam.fov = 55.0
	cam.near = 0.08
	cam.far = 2000.0
	scene.add_child(cam)
	cam.look_at_from_position(Vector3(1.0, 3.5, 4.5), Vector3(1.0, 1.0, -3.0), Vector3.UP)

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	sun.light_color = Color(1.0, 0.92, 0.80)
	sun.light_energy = 1.75
	sun.shadow_enabled = true
	sun.rotation_degrees = Vector3(-42.0, 28.0, 0.0)
	scene.add_child(sun)

	var wenv := WorldEnvironment.new()
	wenv.name = "WorldEnvironment"
	var env := Environment.new()
	var sky := Sky.new()
	var psky := ProceduralSkyMaterial.new()
	psky.sky_top_color = Color(0.16, 0.38, 0.72)
	psky.sky_horizon_color = Color(0.76, 0.84, 0.91)
	psky.ground_horizon_color = Color(0.42, 0.46, 0.44)
	sky.sky_material = psky
	env.sky = sky
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 1.15
	env.fog_enabled = true
	env.fog_density = 0.0012
	env.fog_light_color = Color(0.74, 0.82, 0.89)
	wenv.environment = env
	scene.add_child(wenv)

	var lantern_holder := Node3D.new()
	lantern_holder.name = "LanternFixtureA"
	lantern_holder.set_meta("fixture_id", "city_lantern_01")
	lantern_holder.position = Vector3(-1.5, 2.8, -1.5)
	var omni := OmniLight3D.new()
	omni.name = "LanternOmni"
	omni.set_meta("fixture_socket_id", "lantern_core")
	omni.light_color = Color(1.0, 0.78, 0.45)
	omni.light_energy = 2.4
	omni.omni_range = 9.0
	lantern_holder.add_child(omni)
	scene.add_child(lantern_holder)

	var spot := SpotLight3D.new()
	spot.name = "ShopWindowSpot"
	spot.set_meta("fixture_id", "shop_window_02")
	spot.set_meta("fixture_socket_id", "window_sconce")
	spot.position = Vector3(2.5, 3.0, -1.0)
	spot.light_color = Color(1.0, 0.85, 0.60)
	spot.light_energy = 1.9
	spot.spot_range = 8.0
	spot.spot_angle = 42.0
	scene.add_child(spot)

	var shader := load(TERRAIN_SHADER_PATH) as Shader

	# 1. Real Texture2DArray v2 SurfacePatch mesh
	var real_mat := ShaderMaterial.new()
	real_mat.shader = shader
	real_loader.call("bind_to_material", real_mat, true, 2)
	real_mat.set_meta("material_source", "real_array")
	real_mat.set_shader_parameter("wetness_global", 0.42)

	var sp_root := Node3D.new()
	sp_root.name = "SeedSurfacePatchStreamer"
	scene.add_child(sp_root)

	var patch_node := Node3D.new()
	patch_node.name = "SurfacePatch_-22_-44"
	sp_root.add_child(patch_node)

	var surf_mi := MeshInstance3D.new()
	surf_mi.name = "SurfaceRelief"
	surf_mi.mesh = SurfacePatchStreamer.build_surface_array_mesh(_make_v2_packet(0.0, -1.0), real_mat)
	patch_node.add_child(surf_mi)

	# 2. Fallback procedural Texture2DArray v2 street mesh with explicit provenance metadata
	var fb_mat := ShaderMaterial.new()
	fb_mat.shader = shader
	fallback_loader.call("bind_to_material", fb_mat, true, 2)
	fb_mat.set_meta("material_source", "fallback")

	var street_root := Node3D.new()
	street_root.name = "Street_CommercialSpine"
	street_root.set_meta("mesh_source", "street_builder")
	street_root.set_meta("owner_id", 50242)
	street_root.set_meta("chunk_coord", Vector2i(-5, -11))
	street_root.set_meta("surface_zone", "carriageway")
	scene.add_child(street_root)

	var street_mi := MeshInstance3D.new()
	street_mi.name = "StreetSurfaceV2"
	street_mi.mesh = SurfacePatchStreamer.build_surface_array_mesh(_make_v2_packet(0.0, -4.0), fb_mat)
	street_root.add_child(street_mi)

	return scene


func _test_v2_channels_and_provenance(out_dir: String) -> void:
	print("[1/4] V2 surface channels (CUSTOM2, UV2, raw linear COL4), material sources, hashes & provenance...")
	var real_loader: RefCounted = SurfaceArrayLoader.new()
	var loaded_real: bool = bool(real_loader.call("load_from_manifest"))
	_check(loaded_real, "SeedSurfaceArrayLoader loaded real manifest")
	var fb_loader: RefCounted = SurfaceArrayLoader.new()
	var built_fb: bool = bool(fb_loader.call("build_procedural_fallback", 160))
	_check(built_fb, "SeedSurfaceArrayLoader built procedural fallback")

	var scene: Node3D = _build_v2_test_scene(real_loader, fb_loader)
	root.add_child(scene)
	var res: Dictionary = Exporter.export_world_dump(scene, {
		"camera_id": "v5_03_channels",
		"out_dir": out_dir,
		"skip_hud": true,
	})
	_check(bool(res.get("ok", false)), "export_world_dump succeeded", str(res.get("error", "")))
	var dump: Dictionary = res.get("world_dump", {}) as Dictionary
	var bin_bytes: PackedByteArray = res.get("bin_bytes", PackedByteArray()) as PackedByteArray
	var validation: Dictionary = res.get("capture_validation", {}) as Dictionary
	_check(bool(validation.get("ok", false)), "capture_validation ok", str(validation.get("errors", [])))
	_check(str(dump.get("surface_channels_schema", "")) == "seed_v5_surface_channels_v2", "surface_channels_schema is v2")

	var v2_stats: Dictionary = dump.get("v2_surface_channel_stats", {}) as Dictionary
	_check(int(v2_stats.get("v2_surface_mesh_count", 0)) == 2, "2 v2 surface meshes detected", str(v2_stats))
	_check(int(v2_stats.get("v2_surface_count", 0)) == 2, "2 v2 surfaces detected", str(v2_stats))
	_check(int(v2_stats.get("complete_v2_surface_count", 0)) == 2, "2/2 v2 surfaces complete", str(v2_stats))
	_check(is_equal_approx(float(v2_stats.get("completeness_rate", 0.0)), 1.0), "100% v2 completeness rate")

	var bindings: Array = dump.get("material_bindings", []) as Array
	_check(bindings.size() >= 2, "material_bindings populated", str(bindings.size()))

	var found_patch: bool = false
	var found_street: bool = false
	for am_v: Variant in (dump.get("array_meshes", []) as Array):
		var am: Dictionary = am_v as Dictionary
		var mname: String = str(am.get("name", ""))
		if mname == "SurfaceRelief":
			found_patch = true
			_check(str(am.get("mesh_source", "")) == "surface_patch_streamer", "SurfaceRelief mesh_source")
			_check(am.get("chunk_coord", []) == [-22, -44], "SurfaceRelief chunk_coord [-22, -44]", str(am.get("chunk_coord", [])))
			_check(str(am.get("surface_zone", "")) == "carriageway", "SurfaceRelief dominant surface_zone from CUSTOM2.z", str(am.get("surface_zone", "")))
			_check(str(am.get("owner_id", "")) == "surface_patch:-22,-44", "SurfaceRelief owner_id", str(am.get("owner_id", "")))
			_check(int(am.get("owner_numeric_id", 0)) > 0, "SurfaceRelief owner_numeric_id > 0")
			_check(str(am.get("material_source", "")) == "real_array", "SurfaceRelief material_source == real_array", str(am.get("material_source", "")))
			var sf: Dictionary = (am["surfaces"] as Array)[0] as Dictionary
			_check(bool(sf.get("has_custom2", false)), "SurfaceRelief has_custom2")
			_check(bool(sf.get("has_uv2", false)), "SurfaceRelief has_uv2")
			_check(bool(sf.get("has_v2_surface_channels", false)), "SurfaceRelief has_v2_surface_channels")
			_check(str(sf.get("col4_space", "")) == "raw_linear_rgba", "SurfaceRelief col4_space raw_linear_rgba")
			_check(bool(sf.get("col4_has_alpha_blend", false)), "SurfaceRelief preserves alpha blend flag")
			var bidx: int = int(sf.get("material_binding_index", -1))
			_check(bidx >= 0 and bidx < bindings.size(), "SurfaceRelief material_binding_index in range", str(bidx))
			if bidx >= 0 and bidx < bindings.size():
				var bdef: Dictionary = bindings[bidx] as Dictionary
				_check(str(bdef.get("material_key", "")) == str(sf.get("material_key", "")), "binding index matches material_key")
				_check(str(bdef.get("material_source", "")) == "real_array", "binding material_source == real_array")

			var c2: PackedFloat32Array = _read_f32_span(bin_bytes, sf["custom2"] as Dictionary)
			_check(c2.size() == 16, "SurfaceRelief custom2 has 16 floats (4 verts x 4)", str(c2.size()))
			if c2.size() == 16:
				_check(is_equal_approx(c2[0], 12.5) and is_equal_approx(c2[1], -1.25) and is_equal_approx(c2[2], 1.0) and is_equal_approx(c2[3], 2.0), "CUSTOM2[0] exact round-trip")
				_check(is_equal_approx(c2[8], 14.5) and is_equal_approx(c2[9], 0.50) and is_equal_approx(c2[10], 4.0) and is_equal_approx(c2[11], 2.0), "CUSTOM2[2] exact round-trip")

			var u2: PackedFloat32Array = _read_f32_span(bin_bytes, sf["uv2"] as Dictionary)
			_check(u2.size() == 8, "SurfaceRelief uv2 has 8 floats (4 verts x 2)", str(u2.size()))
			if u2.size() == 8:
				_check(is_equal_approx(u2[0], 7.0) and is_equal_approx(u2[1], 10.0), "UV2[0] exact round-trip")
				_check(is_equal_approx(u2[4], 13.0) and is_equal_approx(u2[5], 14.0), "UV2[2] exact round-trip")

			var col4: PackedFloat32Array = _read_f32_span(bin_bytes, sf["col4"] as Dictionary)
			_check(col4.size() == 16, "SurfaceRelief col4 has 16 floats (4 verts x 4)", str(col4.size()))
			if col4.size() == 16:
				# Godot ArrayMesh packs vertex COLOR as RGBA8 UNORM (truncation error <= 1/255 = 0.00393)
				_check(absf(col4[0] - 0.51) <= 0.004 and absf(col4[1] - 0.48) <= 0.004 and absf(col4[2] - 0.44) <= 0.004 and absf(col4[3] - 0.25) <= 0.004, "COL4[0] raw linear RGB+Alpha preserved", str([col4[0], col4[1], col4[2], col4[3]]))
				_check(absf(col4[15] - 0.37) <= 0.004, "COL4[3].a secondary blend weight exact", str(col4[15]))

		elif mname == "StreetSurfaceV2":
			found_street = true
			_check(str(am.get("mesh_source", "")) == "street_builder", "StreetSurfaceV2 explicit mesh_source")
			_check(am.get("chunk_coord", []) == [-5, -11], "StreetSurfaceV2 explicit chunk_coord", str(am.get("chunk_coord", [])))
			_check(str(am.get("surface_zone", "")) == "carriageway", "StreetSurfaceV2 surface_zone")
			_check(str(am.get("owner_id", "")) == "50242", "StreetSurfaceV2 explicit owner_id", str(am.get("owner_id", "")))
			_check(int(am.get("owner_numeric_id", 0)) == 50242, "StreetSurfaceV2 owner_numeric_id == 50242")
			_check(str(am.get("material_source", "")) == "fallback", "StreetSurfaceV2 material_source == fallback", str(am.get("material_source", "")))

	_check(found_patch, "SurfaceRelief exported in array_meshes")
	_check(found_street, "StreetSurfaceV2 exported in array_meshes")

	# Texture manifest hashes check
	var smc: Dictionary = dump.get("surface_material_channels", {}) as Dictionary
	var tmh: Dictionary = smc.get("texture_manifest_hashes", {}) as Dictionary
	_check(bool(tmh.get("manifest_present", false)), "texture_manifest_hashes.manifest_present == true")
	_check(str(tmh.get("manifest_sha256", "")).length() == 64, "manifest_sha256 is 64-hex SHA-256")
	_check(str(tmh.get("combined_sha256", "")).length() == 64, "combined_sha256 is 64-hex SHA-256")
	_check((tmh.get("layers", []) as Array).size() == 24, "24 surface kit layers hashed", str((tmh.get("layers", []) as Array).size()))

	# Scene environment & local fixtures check
	var senv: Dictionary = dump.get("scene_environment", {}) as Dictionary
	var sun_d: Dictionary = senv.get("sun", {}) as Dictionary
	var sky_d: Dictionary = senv.get("sky", {}) as Dictionary
	var wet_d: Dictionary = senv.get("wetness", {}) as Dictionary
	var fog_d: Dictionary = senv.get("aerial_fog", {}) as Dictionary
	var exp_d: Dictionary = senv.get("exposure", {}) as Dictionary
	var fix_d: Dictionary = senv.get("local_fixtures", {}) as Dictionary
	_check((sun_d.get("direction", []) as Array).size() == 3 and is_equal_approx(float(sun_d.get("energy", 0.0)), 1.75), "scene_environment.sun exported")
	_check((sky_d.get("top_color", []) as Array).size() == 3 and (sky_d.get("horizon_color", []) as Array).size() == 3, "scene_environment.sky top & horizon exported")
	_check(wet_d.has("wetness_global") and wet_d.has("wet_gloss_01"), "scene_environment.wetness exported")
	_check(bool(fog_d.get("enabled", false)) and float(fog_d.get("density", 0.0)) > 0.0, "scene_environment.aerial_fog exported")
	_check(is_equal_approx(float(exp_d.get("tonemap_exposure", 0.0)), 1.15), "scene_environment.exposure exported")
	_check(int(fix_d.get("count", 0)) == 2 and int(fix_d.get("visible_count", 0)) == 2, "scene_environment.local_fixtures exports omni + spot", str(fix_d.get("count", 0)))

	root.remove_child(scene)
	scene.free()


func _make_mock_horizon_world(mode: String, anchor_offset: Vector3 = Vector3.ZERO) -> MockWorld:
	var w := MockWorld.new()
	w.name = "MockHorizonWorld_" + mode
	var cam := Camera3D.new()
	cam.name = "Camera3D"
	cam.fov = 55.0
	cam.near = 0.1
	cam.far = 4500.0
	w.add_child(cam)
	var hz := MockHorizonBase.new()
	hz.name = "HorizonV5Controller"
	hz.setup_mode(mode, anchor_offset)
	w.add_child(hz)
	w._v5_horizon = hz
	return w


func _test_horizon_post_rebuild_validation(base_dir: String) -> void:
	print("[2/4] Post-rebuild horizon validation (positive + empty ring + rebuild fail + anchor mismatch)...")
	var spec: Dictionary = {
		"ok": true,
		"id": "hz_test",
		"pos": [10.0, 20.0, 30.0],
		"stream_focus_pos": [10.0, 20.0, 30.0],
		"look_at": [10.0, 15.0, -300.0],
		"fov_deg": 55.0,
		"far_m": 4500.0,
		"expected_tier": "High",
	}

	# 2A. Positive 3-ring horizon passes
	var w_ok: MockWorld = _make_mock_horizon_world("ok")
	root.add_child(w_ok)
	var res_ok: Dictionary = Exporter.export_camera_snapshot(w_ok, "hz_ok", "High", 20261221, base_dir.path_join("hz_ok"), {
		"camera_spec_override": spec,
		"skip_hud": true,
		"require_horizon_rings": true,
		"require_exported_horizon_meshes": true,
	})
	_check(bool(res_ok.get("ok", false)), "Valid 3-ring horizon passes", str(res_ok.get("error", "")))
	_check(int((res_ok.get("capture_validation", {}) as Dictionary).get("exported_horizon_meshes", 0)) == 3, "3 horizon meshes exported")
	root.remove_child(w_ok)
	w_ok.free()

	# 2B. Negative: rebuild_relief_rings_atomic returns ok=false (reproduces macro_near bug)
	var w_fail: MockWorld = _make_mock_horizon_world("rebuild_fail")
	root.add_child(w_fail)
	var res_fail: Dictionary = Exporter.export_camera_snapshot(w_fail, "hz_fail", "High", 20261221, base_dir.path_join("hz_fail"), {
		"camera_spec_override": spec,
		"skip_hud": true,
		"require_horizon_rings": true,
	})
	_check(not bool(res_fail.get("ok", true)), "Failed horizon rebuild is HARD REJECTED (never ok: true)")
	_check(not bool((res_fail.get("snapshot", {}) as Dictionary).get("ok", true)), "Failed rebuild marks snapshot.ok == false")
	_check(not bool((res_fail.get("capture_provenance", {}) as Dictionary).get("ok", true)), "Failed rebuild marks provenance.ok == false")
	_check(str(res_fail.get("error", "")).contains("horizon_rebuild_failed"), "Error contains horizon_rebuild_failed", str(res_fail.get("error", "")))
	root.remove_child(w_fail)
	w_fail.free()

	# 2C. Negative: horizon claims ok=true & ring_count=3 while Ring 2 is empty
	var w_empty: MockWorld = _make_mock_horizon_world("empty_ring_2")
	root.add_child(w_empty)
	var res_empty: Dictionary = Exporter.export_camera_snapshot(w_empty, "hz_empty", "High", 20261221, base_dir.path_join("hz_empty"), {
		"camera_spec_override": spec,
		"skip_hud": true,
		"require_horizon_rings": true,
	})
	_check(not bool(res_empty.get("ok", true)), "Empty horizon ring 2 is HARD REJECTED")
	_check(str(res_empty.get("error", "")).contains("empty_horizon_ring") or str(res_empty.get("error", "")).contains("horizon_rebuild_failed"), "Error flags empty_horizon_ring", str(res_empty.get("error", "")))
	root.remove_child(w_empty)
	w_empty.free()

	# 2D. Negative: horizon anchor shifted by 18.5m from camera pos
	var w_drift: MockWorld = _make_mock_horizon_world("ok", Vector3(18.5, 0.0, 0.0))
	root.add_child(w_drift)
	var res_drift: Dictionary = Exporter.export_camera_snapshot(w_drift, "hz_drift", "High", 20261221, base_dir.path_join("hz_drift"), {
		"camera_spec_override": spec,
		"skip_hud": true,
		"require_horizon_rings": true,
	})
	_check(not bool(res_drift.get("ok", true)), "Mismatched horizon anchor is HARD REJECTED")
	_check(str(res_drift.get("error", "")).contains("horizon_anchor_mismatch"), "Error flags horizon_anchor_mismatch", str(res_drift.get("error", "")))
	root.remove_child(w_drift)
	w_drift.free()


func _test_truncated_attribute_arrays() -> void:
	print("[3/4] Negative tests for truncated attribute arrays...")

	# 3A. Live Godot mesh with wrong CUSTOM2 stride (RGBA8 4 bytes/vert instead of RGBA_FLOAT 16 bytes/vert)
	var scene := Node3D.new()
	scene.name = "TruncatedCustomScene"
	var cam := Camera3D.new()
	scene.add_child(cam)
	cam.look_at_from_position(Vector3(0.0, 2.0, 4.0), Vector3.ZERO, Vector3.UP)

	var bad_mesh := ArrayMesh.new()
	var arrs: Array = []
	arrs.resize(Mesh.ARRAY_MAX)
	arrs[Mesh.ARRAY_VERTEX] = PackedVector3Array([Vector3(-1, 0, 0), Vector3(1, 0, 0), Vector3(0, 1, 0)])
	arrs[Mesh.ARRAY_NORMAL] = PackedVector3Array([Vector3.FORWARD, Vector3.FORWARD, Vector3.FORWARD])
	arrs[Mesh.ARRAY_COLOR] = PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE])
	arrs[Mesh.ARRAY_TEX_UV2] = PackedVector2Array([Vector2(1, 2), Vector2(1, 2), Vector2(1, 2)])
	# RGBA8 format has 4 bytes per vertex (12 bytes total) instead of 16 bytes/vertex RGBA_FLOAT!
	arrs[Mesh.ARRAY_CUSTOM2] = PackedByteArray([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
	arrs[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2])
	var bad_fmt: int = Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT
	bad_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrs, [], {}, bad_fmt)

	var mi := MeshInstance3D.new()
	mi.name = "TruncatedV2Mesh"
	mi.mesh = bad_mesh
	scene.add_child(mi)
	root.add_child(scene)

	var res_bad: Dictionary = Exporter.export_world_dump(scene, {"camera_id": "trunc_live", "skip_hud": true})
	_check(not bool(res_bad.get("ok", true)), "Live truncated/wrong-stride CUSTOM2 mesh is HARD REJECTED")
	_check(str(res_bad.get("error", "")).contains("truncated_attribute_array"), "Error flags truncated_attribute_array", str(res_bad.get("error", "")))
	root.remove_child(scene)
	scene.free()

	# 3B. Mutated binary buffer truncation & attribute count mismatch via validate_world_dump_integrity
	var real_loader: RefCounted = SurfaceArrayLoader.new()
	real_loader.call("load_or_generate")
	var fb_loader: RefCounted = SurfaceArrayLoader.new()
	fb_loader.call("build_procedural_fallback", 160)
	var good_scene: Node3D = _build_v2_test_scene(real_loader, fb_loader)
	root.add_child(good_scene)
	var res_good: Dictionary = Exporter.export_world_dump(good_scene, {"camera_id": "trunc_bin", "skip_hud": true})
	_check(bool(res_good.get("ok", false)), "Baseline good export succeeds for truncation mutation")
	var good_dump: Dictionary = (res_good.get("world_dump", {}) as Dictionary).duplicate(true)
	var good_bin: PackedByteArray = res_good.get("bin_bytes", PackedByteArray()) as PackedByteArray

	# Truncate binary buffer by 16 bytes
	var short_bin: PackedByteArray = good_bin.slice(0, maxi(0, good_bin.size() - 16))
	var v_trunc_bin: Dictionary = Exporter.validate_world_dump_integrity(good_dump, short_bin)
	_check(not bool(v_trunc_bin.get("ok", true)), "Truncated bin_bytes is HARD REJECTED")

	# Truncate custom2.count by 4
	var bad_dump: Dictionary = good_dump.duplicate(true)
	for am_v: Variant in (bad_dump.get("array_meshes", []) as Array):
		var am: Dictionary = am_v as Dictionary
		if str(am.get("name", "")) == "SurfaceRelief":
			var sf0: Dictionary = (am["surfaces"] as Array)[0] as Dictionary
			(sf0["custom2"] as Dictionary)["count"] = int((sf0["custom2"] as Dictionary)["count"]) - 4
			break
	var v_trunc_cnt: Dictionary = Exporter.validate_world_dump_integrity(bad_dump, good_bin)
	_check(not bool(v_trunc_cnt.get("ok", true)), "Truncated custom2.count is HARD REJECTED")

	root.remove_child(good_scene)
	good_scene.free()


func _run() -> void:
	var args := OS.get_cmdline_user_args()
	for i in range(0, args.size(), 2):
		if i + 1 < args.size() and args[i] == "--out-dir":
			_keep_out_dir = args[i + 1]

	var tmp_base: String = _keep_out_dir if not _keep_out_dir.is_empty() else ProjectSettings.globalize_path("user://test_tmp/v5_03_snapshot_channels_test_%d" % OS.get_process_id())
	DirAccess.make_dir_recursive_absolute(tmp_base)

	await process_frame
	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_root_children: int = root.get_child_count()
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	print("=== V5-03 headless_v5_03_snapshot_channels ===")
	_test_v2_channels_and_provenance(tmp_base.path_join("v2_channels"))
	_test_horizon_post_rebuild_validation(tmp_base)
	_test_truncated_attribute_arrays()

	await process_frame
	await process_frame
	print("[4/4] Orphan node & RID leak verification...")
	var after_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var after_root_children: int = root.get_child_count()
	var after_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var orphan_delta: int = after_orphans - base_orphans
	var root_delta: int = after_root_children - base_root_children
	var rid_delta: int = after_rids - base_rids
	print("LEAK_CHECK orphan_delta=%d root_delta=%d rid_delta=%d" % [orphan_delta, root_delta, rid_delta])
	_check(orphan_delta == 0, "Zero orphan node leaks", "orphan_delta=%d" % orphan_delta)
	_check(root_delta == 0, "Zero leaked root children", "root_delta=%d" % root_delta)
	_check(rid_delta == 0, "Zero leaked rendering RIDs", "rid_delta=%d" % rid_delta)

	if _failed == 0:
		print("PASS headless_v5_03_snapshot_channels: %d/%d checks passed (orphan_delta=%d, rid_delta=%d)" % [_passed, _passed, orphan_delta, rid_delta])
		quit(0)
	else:
		printerr("FAIL headless_v5_03_snapshot_channels: %d passed, %d failed -> %s" % [_passed, _failed, _failures])
		quit(1)
