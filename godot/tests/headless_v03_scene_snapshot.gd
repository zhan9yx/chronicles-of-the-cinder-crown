extends SceneTree

## Headless verification test for V03-B+C:
## Authoritative Runtime Scene Snapshot Exporter (`SeedSceneSnapshotExporter`).
##
## Boots the real official entry (`desktop_main.tscn` -> `LaunchMenu` -> `SeedWorldMain`),
## exports a live scene snapshot JSON to `user://test_tmp/v03_snapshot_test.json` (or `V03_SNAPSHOT_OUT`),
## verifies:
##   1. Schema completeness (camera, lighting_and_atmosphere, glb_instances,
##      multimesh_batches, dynamic_surfaces, first_person_viewmodel, hud_snapshot,
##      primitive_mesh_audit, coverage_metrics, unsupported_effects).
##   2. Deterministic SHA-256 `scene_digest` and `asset_digest` across repeated captures.
##   3. Fast compact MultiMesh unpacking for 2,900+ instances in milliseconds.
##   4. Live camera 1P/3P, water style, and HUD panel state fidelity.
##   5. Clean shutdown with strict 0 orphan node leaks and 0 RD leaks.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v03_scene_snapshot.gd

const DESKTOP_MAIN_SCENE = preload("res://scenes/desktop_main.tscn")
const SnapshotExporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const DEFAULT_OUT_PATH: String = "user://test_tmp/v03_snapshot_test.json"

var _checks: int = 0
var _failures: Array[String] = []
var _phase: int = 0
var _frame_counter: int = 0

var _main: Node = null
var _world: Node = null
var _orphans_baseline: int = 0
var _root_children_baseline: int = 0
var _export_ms: float = 0.0
var _mm_bench_ms: float = 0.0
var _exported_bytes: int = 0
var _scene_digest: String = ""
var _asset_digest: String = ""
var _summary: Dictionary = {}
var _prim_summary: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL headless_v03_scene_snapshot: " + msg)


func _process(_delta: float) -> bool:
	match _phase:
		0:
			_phase_boot_desktop_main()
			_phase = 1
		1:
			_phase_mount_seed_world()
			_phase = 5
		5:
			_world = _main.call("get_mounted_seed_world")
			_check(is_instance_valid(_world), "SeedWorldMain failed to mount after studio confirmation")
			_phase = 2
			_frame_counter = 0
		2:
			_frame_counter += 1
			if _frame_counter >= 4:
				_phase_export_and_verify_snapshot()
				_phase_verify_multimesh_scale_benchmark()
				_phase_teardown()
				_phase = 3
				_frame_counter = 0
		3:
			_frame_counter += 1
			if _frame_counter >= 3:
				_phase_verify_zero_leaks_and_quit()
				_phase = 4
	return false


func _phase_boot_desktop_main() -> void:
	_orphans_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_root_children_baseline = root.get_child_count()

	_main = DESKTOP_MAIN_SCENE.instantiate()
	_check(_main != null, "desktop_main.tscn failed to instantiate")
	if _main == null:
		return
	_main.set("force_auto_boot", true)
	root.add_child(_main)

	var menu: Node = _main.call("get_mounted_launch_menu")
	_check(menu != null and is_instance_valid(menu), "LaunchMenu did not mount on desktop boot")


func _phase_mount_seed_world() -> void:
	if _main == null:
		return
	var menu: Node = _main.call("get_mounted_launch_menu")
	if menu == null:
		return
	var new_btn: Button = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/NewGameButton") as Button
	_check(new_btn != null, "NewGameButton missing in LaunchMenu")
	if new_btn != null:
		new_btn.emit_signal("pressed")

	var studio := menu.call("get_new_game_studio") as CharacterCustomizer
	_check(is_instance_valid(studio) and studio.visible, "NewGameButton opens the character studio")
	if is_instance_valid(studio):
		_check(studio.confirm_changes("snapshot_embark").get("ok", false), "Studio confirms world creation")


func _phase_export_and_verify_snapshot() -> void:
	if _world == null or not is_instance_valid(_world):
		return

	var out_path: String = OS.get_environment("V03_SNAPSHOT_OUT").strip_edges()
	if out_path.is_empty():
		out_path = ProjectSettings.globalize_path(DEFAULT_OUT_PATH)
	DirAccess.make_dir_recursive_absolute(out_path.get_base_dir())

	# 1. Authoritative export to disk (default 1P Hydro-Mill state)
	var t0: int = Time.get_ticks_usec()
	var res1: Dictionary = SnapshotExporter.export_scene_snapshot_to_file(_world, out_path)
	var t1: int = Time.get_ticks_usec()
	_export_ms = float(t1 - t0) / 1000.0

	_check(bool(res1.get("ok", false)), "export_scene_snapshot_to_file failed: %s" % str(res1.get("error", "")))
	_exported_bytes = int(res1.get("bytes", 0))
	_check(_exported_bytes > 1024, "Exported snapshot file too small (%d bytes)" % _exported_bytes)
	_check(FileAccess.file_exists(out_path), "Exported snapshot file missing on disk: " + out_path)

	# Verify JSON parses cleanly back from disk
	var parsed_raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(out_path))
	_check(parsed_raw is Dictionary, "Exported snapshot is not valid JSON object")
	if not (parsed_raw is Dictionary):
		return
	var snap: Dictionary = parsed_raw as Dictionary

	# 2. Verify top-level schema & provenance
	_check(str(snap.get("schema", "")) == "seed_scene_snapshot_v1", "Unexpected snapshot schema")
	var prov: Dictionary = snap.get("provenance", {}) as Dictionary
	_scene_digest = str(prov.get("scene_digest", ""))
	_asset_digest = str(prov.get("asset_digest", ""))
	_check(_scene_digest.length() == 64, "scene_digest must be 64-char SHA-256 hex")
	_check(_asset_digest.length() == 64, "asset_digest must be 64-char SHA-256 hex")
	_check(int(prov.get("world_seed", 0)) == 20261221, "Expected world_seed 20261221 in provenance")

	# 3. Verify camera pose block
	var cam: Dictionary = snap.get("camera", {}) as Dictionary
	_check(str(cam.get("mode", "")) == "first_person", "Default camera mode must be first_person (got %s)" % str(cam.get("mode", "")))
	_check((cam.get("position", []) as Array).size() == 3, "camera.position must have 3 floats")
	_check((cam.get("forward", []) as Array).size() == 3, "camera.forward must have 3 floats")
	_check((cam.get("up", []) as Array).size() == 3, "camera.up must have 3 floats")
	_check((cam.get("world_transform_4x4", []) as Array).size() == 16, "camera.world_transform_4x4 must have 16 floats")
	_check(float(cam.get("fov_deg", 0.0)) >= 55.0, "camera.fov_deg out of expected range")

	# 4. Verify lighting & atmosphere block
	var lat: Dictionary = snap.get("lighting_and_atmosphere", {}) as Dictionary
	_check((lat.get("sun_dir", []) as Array).size() == 3, "lighting.sun_dir must have 3 floats")
	_check((lat.get("sun_color", []) as Array).size() == 3, "lighting.sun_color must have 3 floats")
	_check(float(lat.get("sun_energy", 0.0)) > 0.0, "lighting.sun_energy must be > 0")
	_check(str(lat.get("sky_preset", "")) in ["day", "sundown", "post_rain"], "lighting.sky_preset invalid: %s" % str(lat.get("sky_preset", "")))
	_check(str(lat.get("water_style", "")) in ["optical", "stylized"], "lighting.water_style invalid: %s" % str(lat.get("water_style", "")))
	_check(lat.has("fog_density") and lat.has("rain_intensity"), "lighting missing fog_density or rain_intensity")

	# 5. Verify GLB instances, MultiMesh batches, and dynamic surfaces
	var glb_list: Array = snap.get("glb_instances", []) as Array
	_check(glb_list.size() >= 1, "Expected at least 1 real hydrated .glb instance in live SeedWorldMain")
	if not glb_list.is_empty():
		var g0: Dictionary = glb_list[0] as Dictionary
		_check(not str(g0.get("asset_id", "")).is_empty(), "glb_instances[0] missing asset_id")
		_check(not str(g0.get("glb_path", "")).is_empty(), "glb_instances[0] missing glb_path")
		_check((g0.get("world_transform_4x4", []) as Array).size() == 16, "glb_instances[0] missing 16-float world_transform_4x4")
		_check(g0.has("lod_level") and g0.has("material_hint") and g0.has("bounds"), "glb_instances[0] missing lod_level/material_hint/bounds")

	var mm_list: Array = snap.get("multimesh_batches", []) as Array
	var city_dresser_batches: int = 0
	var micro_scatter_present: int = 0
	var recovered_micro_scatter_batches: int = 0
	for b_raw: Variant in mm_list:
		if b_raw is Dictionary:
			var b: Dictionary = b_raw as Dictionary
			var ic: int = int(b.get("exported_instance_count", 0))
			var t12: Array = b.get("transforms_12", []) as Array
			_check(t12.size() == ic * 12, "MultiMesh batch %s transforms_12 size mismatch (%d vs %d)" % [str(b.get("node_path", "")), t12.size(), ic * 12])
			var npath: String = str(b.get("node_path", ""))
			var tsrc: String = str(b.get("transform_source", ""))
			if npath.contains("/CapitalCityDresser/DressedStaticMultiMeshes/"):
				city_dresser_batches += 1
				var batch: MultiMeshInstance3D = instance_from_id(int(b.get("godot_instance_id", 0))) as MultiMeshInstance3D
				_check(_matches_city_dresser_transforms(batch, t12, ic), "City Dresser batch %s must export its authored world transforms" % npath)
			if npath.contains("BiomeCatalogScatter/Scatter_"):
				micro_scatter_present += 1
				if tsrc == "micro_landscape_scatter_items" or tsrc == "multimesh_gpu_buffer":
					recovered_micro_scatter_batches += 1
	_check(city_dresser_batches > 0, "Expected real SeedCityDresser MultiMesh batches in the boot camera")
	if micro_scatter_present > 0:
		_check(recovered_micro_scatter_batches == micro_scatter_present, "Expected all SeedMicroLandscapeRuntime MultiMesh batches to recover exact transforms")

	var dyn_list: Array = snap.get("dynamic_surfaces", []) as Array
	_check(dyn_list.size() >= 2, "Expected at least two dynamic surfaces in the boot camera (got %d)" % dyn_list.size())
	_check(bool((snap.get("visibility_summary", {}) as Dictionary).get("frustum_culling_active", false)), "Default snapshot must cull geometry against the boot camera")
	var seen_roles: Dictionary = {}
	for ds_raw: Variant in dyn_list:
		if ds_raw is Dictionary:
			var ds: Dictionary = ds_raw as Dictionary
			seen_roles[str(ds.get("shader_role", ""))] = true
			_check((ds.get("world_transform_4x4", []) as Array).size() == 16, "dynamic_surface missing world_transform_4x4")
	_check(seen_roles.has("capital_cobble_relief"), "dynamic_surfaces must tag capital_cobble_relief shader role (seen: %s)" % str(seen_roles.keys()))

	# 6. Verify First-Person Viewmodel snapshot
	var vm: Dictionary = snap.get("first_person_viewmodel", {}) as Dictionary
	_check(bool(vm.get("mounted", false)), "First-Person Viewmodel must be mounted")
	_check(bool(vm.get("visible", false)), "First-Person Viewmodel must be visible in default 1P mode")
	_check((vm.get("grip_transform", []) as Array).size() == 16, "first_person_viewmodel.grip_transform must be 16 floats")
	_check(vm.has("fp_hands_glb") and vm.has("held_weapon_glb") and vm.has("bucket_fill_ratio") and vm.has("active_slot"), "first_person_viewmodel missing required keys")
	_check((vm.get("slot_coverage", []) as Array).size() == 8, "first_person_viewmodel.slot_coverage must cover all 8 slots")

	# 7. Verify Live HUD + UI layout compliance snapshot
	var hud: Dictionary = snap.get("hud_snapshot", {}) as Dictionary
	_check(hud.has("compass") and hud.has("minimap") and hud.has("hotbar") and hud.has("panels") and hud.has("dialogue") and hud.has("ui_layout_audit"), "hud_snapshot missing core sections")
	var ui_audit: Dictionary = hud.get("ui_layout_audit", {}) as Dictionary
	_check(int(ui_audit.get("visible_control_count", 0)) >= 10, "ui_layout_audit must inspect live visible Controls")
	_check(int(ui_audit.get("blur_violation_count", -1)) == 0, "Expected 0 UI blur violations in live HUD")

	# 8. Verify Primitive-Mesh Audit (v0.3.0 strictly 0 disallowed primitives in Hydro-Mill slice & 1P Viewmodel!)
	var prim: Dictionary = snap.get("primitive_mesh_audit", {}) as Dictionary
	_check(int(prim.get("disallowed_in_vertical_slice", -1)) == 0, "v0.3.0 Hydro-Mill Vertical Slice must have strictly 0 disallowed primitive meshes (got %d)" % int(prim.get("disallowed_in_vertical_slice", -1)))
	_check(int(prim.get("disallowed_in_viewmodel", -1)) == 0, "v0.3.0 FirstPersonViewmodelRoot must have strictly 0 disallowed primitive meshes (got %d)" % int(prim.get("disallowed_in_viewmodel", -1)))
	# Prove the anti-BoxMesh detector actively catches a synthetic BoxMesh if one is ever introduced
	var probe_root := Node3D.new()
	probe_root.name = "SyntheticBoxProbeRoot"
	var probe_box := MeshInstance3D.new()
	probe_box.name = "ProbeBoxMesh"
	probe_box.mesh = BoxMesh.new()
	probe_box.position = Vector3(-320.0, 34.0, -480.0)
	probe_root.add_child(probe_box)
	var probe_snap: Dictionary = SnapshotExporter.export_scene_snapshot(probe_root, {"skip_hud": true})
	var probe_prim: Dictionary = probe_snap.get("primitive_mesh_audit", {}) as Dictionary
	_check(int(probe_prim.get("disallowed_in_vertical_slice", 0)) == 1, "Anti-BoxMesh detector failed to flag synthetic BoxMesh inside vertical slice")
	probe_root.free()
	_prim_summary = {
		"total": int(prim.get("total_primitives", 0)),
		"slice_disallowed": int(prim.get("disallowed_in_vertical_slice", 0)),
		"viewmodel_disallowed": int(prim.get("disallowed_in_viewmodel", 0)),
	}
	_summary = (snap.get("coverage_metrics", {}) as Dictionary).duplicate(true)

	# 9. Verify honest unsupported_effects[] manifest
	var unsup: Array = snap.get("unsupported_effects", []) as Array
	_check(unsup.size() >= 4, "unsupported_effects[] must honestly disclose Forward+-only features (got %d)" % unsup.size())

	# 10. Determinism check: second capture on exact same state must produce identical digests
	var snap2: Dictionary = SnapshotExporter.export_scene_snapshot(_world)
	var prov2: Dictionary = snap2.get("provenance", {}) as Dictionary
	_check(str(prov2.get("scene_digest", "")) == _scene_digest, "Non-deterministic scene_digest between consecutive captures")
	_check(str(prov2.get("asset_digest", "")) == _asset_digest, "Non-deterministic asset_digest between consecutive captures")

	# 11. Live state fidelity check: 3P toggle + stylized water + Journal modal panel
	var player: Node = _world.get_node_or_null("Player")
	var hud_node: Node = _world.get_node_or_null("SeedHud")
	var atmo_v2: Node = _world.get_node_or_null("SeedAtmosphereWeatherV2")
	if player != null and player.has_method("toggle_camera_perspective"):
		player.call("toggle_camera_perspective")
	if atmo_v2 != null and atmo_v2.has_method("set_water_render_style"):
		atmo_v2.call("set_water_render_style", 1)
	if hud_node != null and hud_node.has_method("open_panel"):
		hud_node.call("open_panel", "journal")

	# Include the active shoreline water outside the Hydro-Mill camera frustum.
	var snap3: Dictionary = SnapshotExporter.export_scene_snapshot(_world, {"enable_frustum_culling": false})
	_check(str((snap3.get("camera", {}) as Dictionary).get("mode", "")) == "third_person", "Camera mode failed to reflect 3P toggle")
	_check(not bool((snap3.get("first_person_viewmodel", {}) as Dictionary).get("visible", true)), "Viewmodel visibility failed to reflect 3P hide")
	var has_water_surface: bool = false
	for surface: Dictionary in snap3.get("dynamic_surfaces", []) as Array:
		if str(surface.get("shader_role", "")) == "seed_water_surface" and int(surface.get("triangle_count", 0)) > 0:
			_check((surface.get("world_transform_4x4", []) as Array).size() == 16, "Water surface missing world_transform_4x4")
			has_water_surface = true
			break
	_check(has_water_surface, "Uncropped snapshot must export live geometry tagged seed_water_surface")
	if atmo_v2 != null:
		_check(str((snap3.get("lighting_and_atmosphere", {}) as Dictionary).get("water_style", "")) == "stylized", "water_style failed to reflect stylized toggle")
	if hud_node != null:
		var p3: Dictionary = (snap3.get("hud_snapshot", {}) as Dictionary).get("panels", {}) as Dictionary
		_check(bool(p3.get("is_open", false)) and str(p3.get("active_panel", "")) == "journal", "HUD snapshot failed to reflect open journal panel")

	# Restore 1P & close panel cleanly
	if hud_node != null and hud_node.has_method("close_panels"):
		hud_node.call("close_panels")
	if atmo_v2 != null and atmo_v2.has_method("set_water_render_style"):
		atmo_v2.call("set_water_render_style", 0)
	if player != null and player.has_method("toggle_camera_perspective"):
		player.call("toggle_camera_perspective")


func _matches_city_dresser_transforms(batch: MultiMeshInstance3D, serialized: Array, count: int) -> bool:
	if batch == null or count <= 0 or serialized.size() != count * 12:
		return false
	var authored: Array = batch.get_meta("instance_transforms", []) as Array
	if authored.size() < count:
		return false
	var batch_world: Transform3D = batch.global_transform
	for instance_index: int in range(count):
		var world_transform: Transform3D = batch_world * (authored[instance_index] as Transform3D)
		var columns: Array[Vector3] = [world_transform.basis.x, world_transform.basis.y, world_transform.basis.z, world_transform.origin]
		for column: int in range(columns.size()):
			for axis: int in range(3):
				var component: int = instance_index * 12 + column * 3 + axis
				# The scene snapshot serializes transform components to four decimal places.
				if not absf(float(serialized[component]) - columns[column][axis]) <= 0.000051:
					return false
	return true


func _phase_verify_multimesh_scale_benchmark() -> void:
	# Verify 2,900-instance MultiMesh batch exports cleanly in milliseconds with zero leaks
	var bench_root := Node3D.new()
	bench_root.name = "BenchMultiMeshRoot"

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	st.add_vertex(Vector3(-0.2, 0.0, 0.0))
	st.add_vertex(Vector3(0.2, 0.0, 0.0))
	st.add_vertex(Vector3(0.0, 0.6, 0.0))
	var tri_mesh: ArrayMesh = st.commit()

	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = tri_mesh
	mm.instance_count = 2900
	var bench_xforms: Array[Transform3D] = []
	bench_xforms.resize(2900)
	for i: int in range(2900):
		var px: float = -370.0 + float(i % 100) * 1.1
		var pz: float = -540.0 + float(i / 100) * 3.8
		var xf := Transform3D(Basis.IDENTITY, Vector3(px, 34.0, pz))
		mm.set_instance_transform(i, xf)
		bench_xforms[i] = xf

	var mmi := MultiMeshInstance3D.new()
	mmi.name = "MM_c9_wpn_dawn_giltridge_longsword_p0"
	mmi.multimesh = mm
	mmi.set_meta("entry_id", "c9_wpn_dawn_giltridge_longsword")
	mmi.set_meta("hydrated_from", "m1_samples")
	mmi.set_meta("instance_transforms", bench_xforms)
	bench_root.add_child(mmi)

	var t0: int = Time.get_ticks_usec()
	var bsnap: Dictionary = SnapshotExporter.export_scene_snapshot(bench_root, {"skip_hud": true})
	var t1: int = Time.get_ticks_usec()
	_mm_bench_ms = float(t1 - t0) / 1000.0

	var batches: Array = bsnap.get("multimesh_batches", []) as Array
	_check(batches.size() == 1, "Benchmark expected 1 MultiMesh batch")
	if batches.size() == 1:
		var b0: Dictionary = batches[0] as Dictionary
		_check(int(b0.get("instance_count", 0)) == 2900, "Benchmark expected 2900 instances")
		_check((b0.get("transforms_12", []) as Array).size() == 2900 * 12, "Benchmark transforms_12 expected 34800 floats")
		_check(not str(b0.get("glb_path", "")).is_empty(), "Benchmark failed to auto-resolve glb_path from entry_id")
		_check(int(b0.get("in_slice_instance_count", 0)) > 2000, "Benchmark expected >2000 instances inside vertical slice (got %d, bounds=%s, t0=%s)" % [int(b0.get("in_slice_instance_count", 0)), str(b0.get("bounds", {})), str((b0.get("transforms_12", []) as Array).slice(0, 12))])
	_check(_mm_bench_ms < 2000.0, "2900-instance MultiMesh export too slow: %.1f ms" % _mm_bench_ms)

	bench_root.free()


func _phase_teardown() -> void:
	if _world != null and is_instance_valid(_world):
		_world.call("cleanup")
		var rd_after: Dictionary = _world.call("get_rd_lifetime_counts")
		_check(int(rd_after.get("compositor_total", -1)) == 0, "Compositor RID leak: " + str(rd_after))
		_check(int(rd_after.get("atmo_total", -1)) == 0, "Atmosphere RID leak: " + str(rd_after))
		_check(int(rd_after.get("weather_total", -1)) == 0, "Weather RID leak: " + str(rd_after))
	if _main != null and is_instance_valid(_main):
		var sd: Dictionary = _main.call("shutdown_clean")
		_check(bool(sd.get("ok", false)), "DesktopMain.shutdown_clean failed")
		_world = null
		root.remove_child(_main)
		_main.free()
		_main = null


func _phase_verify_zero_leaks_and_quit() -> void:
	var root_children_after: int = root.get_child_count()
	_check(root_children_after == _root_children_baseline, "Root child leak: before=%d after=%d" % [_root_children_baseline, root_children_after])

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _orphans_baseline
	_check(orphan_delta == 0, "Orphan node leak detected: delta=%d (before=%d after=%d)" % [orphan_delta, _orphans_baseline, orphans_after])

	if _failures.is_empty():
		print("PASS headless_v03_scene_snapshot checks=%d orphan_delta=%d export_ms=%.1f mm2900_ms=%.1f bytes=%d glbs=%d mm_batches=%d dyn_surfaces=%d prim_total=%d prim_slice=%d prim_vm=%d digest=%s" % [
			_checks,
			orphan_delta,
			_export_ms,
			_mm_bench_ms,
			_exported_bytes,
			int(_summary.get("hydrated_glb_instance_count", 0)),
			int(_summary.get("multimesh_batch_count", 0)),
			int(_summary.get("dynamic_surface_count", 0)),
			int(_prim_summary.get("total", 0)),
			int(_prim_summary.get("slice_disallowed", 0)),
			int(_prim_summary.get("viewmodel_disallowed", 0)),
			_scene_digest.substr(0, 16),
		])
		quit(0)
	else:
		printerr("FAILED headless_v03_scene_snapshot failures=%d checks=%d" % [_failures.size(), _checks])
		quit(1)
