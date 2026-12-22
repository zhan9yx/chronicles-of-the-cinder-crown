extends SceneTree

## WP-070-C Headless Verification Suite: True Geometry Semantics & Visual Witness.
##
## Strictly executes under:
##   godot --headless --path godot --script res://tests/headless_v07_geometry_witness.gd
##
## Verifies:
##   1. Synthetic Semantic Isolation: roof, blank wall, vaulted arcade, bridge arch opening
##      (pass-through verified + negative sealed-arch detection), and plinth separated cleanly.
##   2. MeshInstance3D vs MultiMeshInstance3D Parity: identical stepped 0.0625m micro-voxel
##      pitched-roof building (axis-aligned, rotated+scaled, and multi-instance batch) classifies
##      within <= 1.0 percentage point across BOTH SeedGeometryWitness and SeedVisualCompositionProbe,
##      while rotated flat-walled unroofed voxel boxes stay 0.0% roof.
##   3. Total Occlusion Honesty: buildings completely hidden behind a solid terrain cliff contribute
##      0.0% area, 0 visible buildings, and 0 visible depth layers.
##   4. Witness Provenance & Resolution (320x180 default + 640x360 configurable): every reported
##      metric maps back to real live SceneTree node_id, node_path, triangle_index, and world_pos.
##   5. Support Honesty: unknown/unverified support, dishonest constant max_gap_m=0.0, and
##      macro_fallback MUST report "unverified_support" with max_gap_m == null (NEVER 0.0!),
##      while real floating gaps report "floating_gap_detected" and real seated contact reports
##      "verified_supported".
##   6. Zero orphan node leaks on teardown (orphan_delta == 0).

var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0
var _ran: bool = false

var _parity_deltas: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v07_geometry_witness: " + msg)


func _physics_process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_all_tests()
	return false


func _run_all_tests() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()

	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "Must run strictly --headless (got '%s')" % disp)

	_test_1_semantic_isolation()
	_test_2_mesh_vs_multimesh_parity()
	_test_3_total_occlusion()
	_test_4_witness_provenance_and_high_res()
	_test_5_support_honesty()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _baseline_orphans
	var root_children_after: int = root.get_child_count()
	_check(root_children_after == _baseline_root_children, "0 root child leaks (before=%d after=%d)" % [_baseline_root_children, root_children_after])
	_check(orphan_delta == 0, "0 orphan node leaks on teardown (delta=%d before=%d after=%d)" % [orphan_delta, _baseline_orphans, orphans_after])

	print("V07_WITNESS_PARITY_DELTAS ", JSON.stringify(_parity_deltas))
	if _failures.is_empty():
		print("PASS headless_v07_geometry_witness checks=%d orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v07_geometry_witness failures=%d checks=%d orphan_delta=%d" % [_failures.size(), _checks, orphan_delta])
		quit(1)


# ------------------------------------------------------------------------------
# Test 1: Synthetic Semantic Isolation (Roof, Blank Wall, Arcade, Bridge Arch, Plinth)
# ------------------------------------------------------------------------------

func _test_1_semantic_isolation() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var scene_root := Node3D.new()
	scene_root.name = "SynthIsolationRoot"
	root.add_child(scene_root)

	# Ground plane spanning all 5 fixtures
	var terrain := MeshInstance3D.new()
	terrain.name = "TerrainChunk_0_0"
	terrain.set_meta("relief_category", "terrain")
	var tbox := BoxMesh.new()
	tbox.size = Vector3(120.0, 2.0, 120.0)
	terrain.mesh = tbox
	terrain.position = Vector3(0.0, -1.0, -40.0)
	scene_root.add_child(terrain)

	# 1) Pitched-roof building (far left: x = -22, z = -34)
	var bld := Node3D.new()
	bld.name = "PilotV5_IsoHouse"
	bld.position = Vector3(-22.0, 0.0, -34.0)
	bld.set_meta("relief_category", "building")
	bld.set_meta("building_id", "bld_iso_roof")
	bld.set_meta("parcel_id", "parcel_iso_roof")
	bld.set_meta("entry_id", "c7_town_iso_house")
	var wall_mi := MeshInstance3D.new()
	wall_mi.name = "FacadeBody"
	var wbox := BoxMesh.new()
	wbox.size = Vector3(8.0, 5.0, 7.0)
	wall_mi.mesh = wbox
	wall_mi.position = Vector3(0.0, 2.5, 0.0)
	bld.add_child(wall_mi)
	var roof_mi := MeshInstance3D.new()
	roof_mi.name = "PitchedTileRoof"
	var rprism := PrismMesh.new()
	rprism.size = Vector3(7.6, 5.0, 8.6)
	roof_mi.mesh = rprism
	roof_mi.rotation_degrees = Vector3(0.0, 90.0, 0.0)
	roof_mi.position = Vector3(0.0, 7.5, 0.0)
	bld.add_child(roof_mi)
	scene_root.add_child(bld)

	# 2) Featureless blank retaining wall (mid-left: x = -11, z = -34)
	var blank := MeshInstance3D.new()
	blank.name = "CapitalTerraceMesh"
	var bmesh := BoxMesh.new()
	bmesh.size = Vector3(8.0, 9.0, 3.0)
	blank.mesh = bmesh
	blank.position = Vector3(-11.0, 4.5, -34.0)
	scene_root.add_child(blank)

	# 3) Sculpted vaulted arcade (center: x = 0, z = -34)
	var arcade := MeshInstance3D.new()
	arcade.name = "ArcadeRun_IsoVault"
	arcade.set_meta("arcade_articulated", true)
	arcade.set_meta("is_vaulted_arcade", true)
	arcade.set_meta("entry_id", "mc13_iso_vaulted_arcade")
	var amesh := BoxMesh.new()
	amesh.size = Vector3(8.0, 9.0, 3.0)
	arcade.mesh = amesh
	arcade.position = Vector3(0.0, 4.5, -34.0)
	scene_root.add_child(arcade)

	# 4) Bridge with a REAL hollow arch opening (mid-right: x = +12, z = -34)
	#    Two piers at x=8.5..10.0 and x=14.0..15.5, lintel/arch span at y=6.0..9.0,
	#    leaving a genuine 4m x 6m hollow opening at x=[10..14], y=[0..6], z=[-35.5..-32.5]
	#    with a visible water canal behind it!
	var bridge := Node3D.new()
	bridge.name = "VaultedBridge_IsoSpan"
	bridge.set_meta("is_bridge", true)
	bridge.set_meta("arcade_articulated", true)
	bridge.set_meta("entry_id", "mc05_three_arch_stone_bridge")
	bridge.set_meta("hollow_apertures", [{
		"id": "bridge_arch_iso_01",
		"kind": "bridge_arch",
		"center_xyz": [12.0, 3.0, -34.0],
		"min_xyz": [10.2, 0.2, -35.5],
		"max_xyz": [13.8, 5.8, -32.5],
		"passable": true,
	}])
	var st_br := SurfaceTool.new()
	st_br.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_box_st(st_br, Vector3(9.25, 4.5, -34.0), Vector3(1.5, 9.0, 3.0))   # Left pier
	_append_box_st(st_br, Vector3(14.75, 4.5, -34.0), Vector3(1.5, 9.0, 3.0))  # Right pier
	_append_box_st(st_br, Vector3(12.0, 7.5, -34.0), Vector3(7.0, 3.0, 3.0))   # Upper span / deck
	var br_mi := MeshInstance3D.new()
	br_mi.name = "BridgeArchMasonry"
	br_mi.mesh = st_br.commit()
	bridge.add_child(br_mi)
	scene_root.add_child(bridge)

	# Water surface behind the bridge arch so rays through the arch opening clearly hit WATER / SKY!
	var water := MeshInstance3D.new()
	water.name = "CanalWaterMesh"
	var wplane := BoxMesh.new()
	wplane.size = Vector3(10.0, 0.2, 16.0)
	water.mesh = wplane
	water.position = Vector3(12.0, 0.5, -48.0)
	scene_root.add_child(water)

	# 5) Featureless stone plinth (far right: x = +23, z = -34)
	var plinth := MeshInstance3D.new()
	plinth.name = "Plinth_IsoStoneBase"
	plinth.set_meta("relief_category", "plinth")
	plinth.set_meta("plinth_kind", "stepped_masonry")
	plinth.set_meta("parcel_id", "parcel_iso_plinth")
	var pmesh := BoxMesh.new()
	pmesh.size = Vector3(7.5, 7.5, 4.0)
	plinth.mesh = pmesh
	plinth.position = Vector3(23.0, 3.75, -34.0)
	scene_root.add_child(plinth)

	var cam: Dictionary = {
		"id": "SYNTH_ISO_5",
		"pos": [0.0, 5.0, 0.0],
		"look_at": [0.0, 4.5, -34.0],
		"fov_deg": 60.0,
		"far_m": 400.0,
	}

	var res: Dictionary = SeedGeometryWitness.measure_visible_geometry(scene_root, cam)
	_check(bool(res.get("ok", false)), "Test 1: measure_visible_geometry succeeded")

	var res_sz: Dictionary = res.get("resolution", {}) as Dictionary
	_check(int(res_sz.get("width", 0)) == 320 and int(res_sz.get("height", 0)) == 180, "Test 1: default resolution is 320x180 (got %dx%d)" % [int(res_sz.get("width", 0)), int(res_sz.get("height", 0))])

	var full_sem: Dictionary = res.get("full_frame_semantic_classes", {}) as Dictionary
	var full_roles: Dictionary = res.get("full_frame_structural_roles", {}) as Dictionary
	var roi_sem: Dictionary = res.get("roi_semantic_classes", {}) as Dictionary

	# Verify canonical percentages sum to ~100%
	var sum_full: float = 0.0
	var sum_roi: float = 0.0
	for cn: String in SeedVisualCompositionProbe.SEMANTIC_CLASS_NAMES:
		sum_full += float(full_sem.get(cn, 0.0))
		sum_roi += float(roi_sem.get(cn, 0.0))
	_check(sum_full >= 99.5 and sum_full <= 100.5, "Test 1: full_frame_semantic_classes sum to ~100%% (got %.2f%%)" % sum_full)
	_check(sum_roi >= 99.5 and sum_roi <= 100.5, "Test 1: roi_semantic_classes sum to ~100%% (got %.2f%%)" % sum_roi)

	# Verify all 5 distinct structural roles are strictly isolated and non-zero
	_check(float(full_sem.get("ROOF", 0.0)) > 0.5, "Test 1: roof visible > 0.5%% (got %.2f%%)" % float(full_sem.get("ROOF", 0.0)))
	_check(float(full_roles.get("roof", 0.0)) > 0.5, "Test 1: structural_role roof > 0.5%% (got %.2f%%)" % float(full_roles.get("roof", 0.0)))
	_check(float(full_roles.get("blank_wall", 0.0)) > 1.0, "Test 1: structural_role blank_wall > 1.0%% (got %.2f%%)" % float(full_roles.get("blank_wall", 0.0)))
	_check(float(full_roles.get("vaulted_arcade", 0.0)) > 1.0, "Test 1: structural_role vaulted_arcade > 1.0%% (got %.2f%%)" % float(full_roles.get("vaulted_arcade", 0.0)))
	_check(float(full_roles.get("bridge_structure", 0.0)) > 0.5, "Test 1: structural_role bridge_structure > 0.5%% (got %.2f%%)" % float(full_roles.get("bridge_structure", 0.0)))
	_check(float(full_roles.get("plinth", 0.0)) > 0.5, "Test 1: structural_role plinth > 0.5%% (got %.2f%%)" % float(full_roles.get("plinth", 0.0)))

	# Exact per-node semantic isolation check via instances table
	var insts: Dictionary = res.get("instances", {}) as Dictionary
	var roof_inst: Dictionary = insts.get("%d:-1" % roof_mi.get_instance_id(), {}) as Dictionary
	var blank_inst: Dictionary = insts.get("%d:-1" % blank.get_instance_id(), {}) as Dictionary
	var arcade_inst: Dictionary = insts.get("%d:-1" % arcade.get_instance_id(), {}) as Dictionary
	var bridge_inst: Dictionary = insts.get("%d:-1" % br_mi.get_instance_id(), {}) as Dictionary
	var plinth_inst: Dictionary = insts.get("%d:-1" % plinth.get_instance_id(), {}) as Dictionary

	_check(int((roof_inst.get("semantic_pixel_counts", {}) as Dictionary).get("ROOF", 0)) > 0 and int((roof_inst.get("semantic_pixel_counts", {}) as Dictionary).get("BLANK_WALL", 0)) == 0, "Test 1: roof node maps strictly to ROOF (0 BLANK_WALL)")
	_check(int((blank_inst.get("semantic_pixel_counts", {}) as Dictionary).get("BLANK_WALL", 0)) > 0 and int((blank_inst.get("semantic_pixel_counts", {}) as Dictionary).get("ROOF", 0)) == 0 and int((blank_inst.get("semantic_pixel_counts", {}) as Dictionary).get("ARCADE_WALL", 0)) == 0, "Test 1: blank wall maps strictly to BLANK_WALL (0 ROOF, 0 ARCADE_WALL)")
	_check(int((arcade_inst.get("semantic_pixel_counts", {}) as Dictionary).get("ARCADE_WALL", 0)) > 0 and int((arcade_inst.get("semantic_pixel_counts", {}) as Dictionary).get("BLANK_WALL", 0)) == 0 and int((arcade_inst.get("structural_role_pixel_counts", {}) as Dictionary).get("vaulted_arcade", 0)) > 0, "Test 1: vaulted arcade maps strictly to ARCADE_WALL / vaulted_arcade")
	_check(int((bridge_inst.get("semantic_pixel_counts", {}) as Dictionary).get("ARCADE_WALL", 0)) > 0 and int((bridge_inst.get("semantic_pixel_counts", {}) as Dictionary).get("BLANK_WALL", 0)) == 0 and int((bridge_inst.get("structural_role_pixel_counts", {}) as Dictionary).get("bridge_structure", 0)) > 0, "Test 1: bridge masonry maps strictly to ARCADE_WALL / bridge_structure")
	_check(int((plinth_inst.get("semantic_pixel_counts", {}) as Dictionary).get("ROOF", 0)) == 0 and int((plinth_inst.get("semantic_pixel_counts", {}) as Dictionary).get("BUILDING_FACADE", 0)) == 0 and int((plinth_inst.get("structural_role_pixel_counts", {}) as Dictionary).get("plinth", 0)) > 0, "Test 1: plinth maps strictly to structural_role=plinth with 0 ROOF and 0 BUILDING_FACADE inflation")

	# Bridge arch opening pass-through check!
	var openings_rep: Dictionary = res.get("bridge_arch_openings", {}) as Dictionary
	var ops_arr: Array = openings_rep.get("openings", []) as Array
	_check(ops_arr.size() == 1, "Test 1: bridge arch opening declared_count == 1 (got %d)" % ops_arr.size())
	if not ops_arr.is_empty():
		var op0: Dictionary = ops_arr[0] as Dictionary
		_check(bool(op0.get("pass_through_verified", false)), "Test 1: bridge arch opening pass_through_verified == true")
		_check(int(op0.get("aperture_pixels_through", 0)) >= 15, "Test 1: bridge arch opening has >= 15 clean pass-through pixels (got %d)" % int(op0.get("aperture_pixels_through", 0)))
		_check(int(op0.get("blocked_pixels", -1)) == 0, "Test 1: hollow bridge arch has 0 blocked pixels (got %d)" % int(op0.get("blocked_pixels", -1)))
		var tw: Dictionary = op0.get("sample_through_witness", {}) as Dictionary
		var tw_px: Dictionary = SeedGeometryWitness.read_witness_pixel(res, int(tw.get("px", -1)), int(tw.get("py", -1)))
		_check(str(tw_px.get("passed_through_opening_id", "")) == "bridge_arch_iso_01", "Test 1: witness buffer pixel inside bridge arch records passed_through_opening_id='bridge_arch_iso_01'")
		_check(str(tw_px.get("semantic_class", "")) != "BLANK_WALL" and str(tw_px.get("semantic_class", "")) != "ARCADE_WALL", "Test 1: ray through hollow bridge arch sees behind bridge (got '%s')" % str(tw_px.get("semantic_class", "")))

	# Negative sub-check: seal the bridge arch opening with a solid backing slab -> MUST fail pass_through_verified!
	var seal := MeshInstance3D.new()
	seal.name = "CapitalTerraceMesh_SealBlocker"
	var smesh := BoxMesh.new()
	smesh.size = Vector3(3.6, 5.6, 0.8)
	seal.mesh = smesh
	seal.position = Vector3(12.0, 3.0, -34.0)
	scene_root.add_child(seal)
	var res_sealed: Dictionary = SeedGeometryWitness.measure_visible_geometry(scene_root, cam, {"width": 160, "height": 90})
	var ops_sealed: Array = (res_sealed.get("bridge_arch_openings", {}) as Dictionary).get("openings", []) as Array
	if not ops_sealed.is_empty():
		var op_s: Dictionary = ops_sealed[0] as Dictionary
		_check(not bool(op_s.get("pass_through_verified", true)), "Test 1 (sealed arch): sealed bridge arch MUST fail pass_through_verified")
		_check(int(op_s.get("blocked_pixels", 0)) > 0, "Test 1 (sealed arch): sealed bridge arch detects blocked_pixels > 0 (got %d)" % int(op_s.get("blocked_pixels", 0)))

	print("TEST_1_ISOLATION full_roles=%s openings_open=%d sealed_blocked=%d" % [
		JSON.stringify(full_roles),
		int((ops_arr[0] as Dictionary).get("aperture_pixels_through", 0)) if not ops_arr.is_empty() else 0,
		int((ops_sealed[0] as Dictionary).get("blocked_pixels", 0)) if not ops_sealed.is_empty() else 0,
	])

	root.remove_child(scene_root)
	scene_root.free()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans_after == orphans_before, "Test 1: 0 orphan leaks (delta=%d)" % (orphans_after - orphans_before))


# ------------------------------------------------------------------------------
# Test 2: MeshInstance3D vs MultiMeshInstance3D Stepped 0.0625m Roof Parity
# ------------------------------------------------------------------------------

func _test_2_mesh_vs_multimesh_parity() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# Build ONE shared stepped 0.0625m micro-voxel pitched-roof building mesh
	# Walls: 8.0m x 4.0m x 8.0m; Stepped roof: 48 steps of 0.0625m height (3.0m tall) tapering 0.0625m/step
	var stepped_mesh: ArrayMesh = _build_stepped_microvoxel_pitched_building_mesh(8.0, 4.0, 8.0, 0.0625, 48)

	# Camera views slightly from below/level so the stepped 0.0625m vertical risers dominate the roof silhouette!
	var cam: Dictionary = {
		"id": "SYNTH_PARITY_STEPPED_ROOF",
		"pos": [0.0, 4.2, 0.0],
		"look_at": [0.0, 5.2, -16.0],
		"fov_deg": 55.0,
		"far_m": 200.0,
	}

	# 2A. Axis-aligned parity (yaw = 0 deg, scale = 1.0)
	var xf_a := Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, -16.0))
	var delta_a: Dictionary = _run_parity_pair("axis_aligned", stepped_mesh, [xf_a], cam)
	_parity_deltas["axis_aligned"] = delta_a

	# 2B. Rotated + scaled parity (yaw = 33 deg, uniform scale = 1.25)
	var xf_b := Transform3D(Basis(Vector3.UP, deg_to_rad(33.0)).scaled(Vector3.ONE * 1.25), Vector3(0.0, 0.0, -18.0))
	var delta_b: Dictionary = _run_parity_pair("rotated_33deg_scaled_125", stepped_mesh, [xf_b], cam)
	_parity_deltas["rotated_33deg_scaled_125"] = delta_b

	# 2C. Multi-instance batch parity (3 buildings at different yaws & depths via instance_transforms_12)
	var xfs_batch: Array[Transform3D] = [
		Transform3D(Basis(Vector3.UP, deg_to_rad(-18.0)), Vector3(-9.5, 0.0, -24.0)),
		Transform3D(Basis(Vector3.UP, deg_to_rad(12.0)), Vector3(0.0, 1.5, -28.0)),
		Transform3D(Basis(Vector3.UP, deg_to_rad(41.0)).scaled(Vector3.ONE * 1.1), Vector3(9.5, 0.5, -25.0)),
	]
	var cam_batch: Dictionary = {
		"id": "SYNTH_PARITY_BATCH",
		"pos": [0.0, 4.5, 0.0],
		"look_at": [0.0, 5.2, -26.0],
		"fov_deg": 62.0,
		"far_m": 200.0,
	}
	var delta_c: Dictionary = _run_parity_pair("multi_instance_3x_batch", stepped_mesh, xfs_batch, cam_batch)
	_parity_deltas["multi_instance_3x_batch"] = delta_c

	# 2D. Negative anti-cheat check: rotated 37-deg FLAT-WALLED unroofed micro-voxel box MUST stay 0.0% roof!
	var flat_vox_mesh: ArrayMesh = _build_flat_walled_microvoxel_box_mesh(8.0, 7.0, 8.0, 0.0625)
	var flat_root := Node3D.new()
	flat_root.name = "SynthRotatedFlatVoxelBox"
	root.add_child(flat_root)
	var flat_mi := MeshInstance3D.new()
	flat_mi.name = "FlatBoxBuilding"
	flat_mi.set_meta("relief_category", "building")
	flat_mi.set_meta("building_id", "bld_flat_unroofed")
	flat_mi.mesh = flat_vox_mesh
	flat_mi.transform = Transform3D(Basis(Vector3.UP, deg_to_rad(37.0)), Vector3(0.0, 0.0, -18.0))
	flat_root.add_child(flat_mi)
	var cam_flat: Dictionary = {
		"id": "SYNTH_FLAT_ROTATED_CHECK",
		"pos": [0.0, 3.0, 0.0],
		"look_at": [0.0, 4.0, -18.0],
		"fov_deg": 55.0,
		"far_m": 200.0,
	}
	var flat_res: Dictionary = SeedGeometryWitness.measure_visible_geometry(flat_root, cam_flat, {"width": 160, "height": 90})
	_check(float(flat_res.get("roi_roof_area_pct", 100.0)) == 0.0, "Test 2D: rotated flat-walled unroofed micro-voxel box MUST yield 0.0%% roof (got %.2f%%)" % float(flat_res.get("roi_roof_area_pct", 100.0)))
	_check(float(flat_res.get("full_frame_roof_area_pct", 100.0)) == 0.0, "Test 2D: rotated flat-walled unroofed micro-voxel box MUST yield 0.0%% full-frame roof (got %.2f%%)" % float(flat_res.get("full_frame_roof_area_pct", 100.0)))
	_check(float(flat_res.get("building_and_citadel_pct", 0.0)) > 10.0, "Test 2D: rotated flat box is still visible as BUILDING_FACADE (got %.2f%%)" % float(flat_res.get("building_and_citadel_pct", 0.0)))

	root.remove_child(flat_root)
	flat_root.free()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans_after == orphans_before, "Test 2: 0 orphan leaks (delta=%d)" % (orphans_after - orphans_before))


func _run_parity_pair(label: String, mesh: ArrayMesh, xforms: Array[Transform3D], cam: Dictionary) -> Dictionary:
	# Scene A: regular MeshInstance3D nodes
	var root_mesh := Node3D.new()
	root_mesh.name = "ParityMeshRoot_" + label
	root.add_child(root_mesh)
	for i: int in range(xforms.size()):
		var mi := MeshInstance3D.new()
		mi.name = "SteppedHouse_%d" % i
		mi.set_meta("relief_category", "building")
		mi.set_meta("entry_id", "c7_stepped_voxel_house")
		mi.set_meta("building_id", "bld_parity_%d" % i)
		mi.mesh = mesh
		mi.transform = xforms[i]
		root_mesh.add_child(mi)

	# Scene B: MultiMeshInstance3D with IDENTICAL mesh & IDENTICAL transforms
	var root_mm := Node3D.new()
	root_mm.name = "ParityMultiMeshRoot_" + label
	root.add_child(root_mm)
	var mmi := MultiMeshInstance3D.new()
	mmi.name = "HLOD_c7_stepped_voxel_house_P0"
	mmi.set_meta("relief_category", "building")
	mmi.set_meta("entry_id", "c7_stepped_voxel_house")
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = mesh
	mm.instance_count = xforms.size()
	var t12 := PackedFloat32Array()
	var bldg_ids: Array[String] = []
	for i: int in range(xforms.size()):
		var xf: Transform3D = xforms[i]
		mm.set_instance_transform(i, xf)
		t12.append(xf.basis.x.x); t12.append(xf.basis.x.y); t12.append(xf.basis.x.z)
		t12.append(xf.basis.y.x); t12.append(xf.basis.y.y); t12.append(xf.basis.y.z)
		t12.append(xf.basis.z.x); t12.append(xf.basis.z.y); t12.append(xf.basis.z.z)
		t12.append(xf.origin.x); t12.append(xf.origin.y); t12.append(xf.origin.z)
		bldg_ids.append("bld_parity_%d" % i)
	mmi.multimesh = mm
	mmi.set_meta("instance_transforms_12", t12)
	mmi.set_meta("instance_building_ids", bldg_ids)
	root_mm.add_child(mmi)

	var w_mesh: Dictionary = SeedGeometryWitness.measure_visible_geometry(root_mesh, cam, {"width": 240, "height": 135})
	var w_mm: Dictionary = SeedGeometryWitness.measure_visible_geometry(root_mm, cam, {"width": 240, "height": 135})

	var p_mesh: Dictionary = SeedVisualCompositionProbe.measure_composition(root_mesh, cam, {"width": 160, "height": 90})
	var p_mm: Dictionary = SeedVisualCompositionProbe.measure_composition(root_mm, cam, {"width": 160, "height": 90})

	var w_roi_m: float = float(w_mesh.get("roi_roof_area_pct", 0.0))
	var w_roi_mm: float = float(w_mm.get("roi_roof_area_pct", 0.0))
	var w_roi_leg_mm: float = float(w_mm.get("legacy_roi_roof_area_pct", 0.0))
	var w_full_m: float = float(w_mesh.get("full_frame_roof_area_pct", 0.0))
	var w_full_mm: float = float(w_mm.get("full_frame_roof_area_pct", 0.0))
	var w_roi_delta: float = snappedf(absf(w_roi_m - w_roi_mm), 0.01)
	var w_full_delta: float = snappedf(absf(w_full_m - w_full_mm), 0.01)

	var p_roi_m: float = float(p_mesh.get("roof_area_pct", 0.0))
	var p_roi_mm: float = float(p_mm.get("roof_area_pct", 0.0))
	var p_roi_leg_mm: float = float(p_mm.get("legacy_roof_area_pct", 0.0))
	var p_roi_delta: float = snappedf(absf(p_roi_m - p_roi_mm), 0.01)

	print("TEST_2_PARITY [%s]: witness_roi mesh=%.2f%% mm=%.2f%% (legacy_mm=%.2f%%) delta=%.2fpp | probe_roi mesh=%.2f%% mm=%.2f%% (legacy_mm=%.2f%%) delta=%.2fpp" % [
		label, w_roi_m, w_roi_mm, w_roi_leg_mm, w_roi_delta, p_roi_m, p_roi_mm, p_roi_leg_mm, p_roi_delta
	])

	_check(w_roi_m >= 5.0, "Test 2 [%s]: stepped 0.0625m MeshInstance3D roof detected >= 5%% (got %.2f%%)" % [label, w_roi_m])
	_check(w_roi_delta <= 1.0, "Test 2 [%s]: Witness Mesh vs MultiMesh ROI roof delta <= 1.0pp (got %.2fpp)" % [label, w_roi_delta])
	_check(w_full_delta <= 1.0, "Test 2 [%s]: Witness Mesh vs MultiMesh full-frame roof delta <= 1.0pp (got %.2fpp)" % [label, w_full_delta])
	_check(w_roi_mm > w_roi_leg_mm + 2.0, "Test 2 [%s]: parity fix genuinely recovers MultiMesh stepped roof risers over legacy (fixed=%.2f%% vs legacy=%.2f%%)" % [label, w_roi_mm, w_roi_leg_mm])
	_check(p_roi_delta <= 1.0, "Test 2 [%s]: CompositionProbe Mesh vs MultiMesh ROI roof delta <= 1.0pp (got %.2fpp)" % [label, p_roi_delta])
	_check(p_mm.has("legacy_roof_area_pct") and p_mm.has("witness_summary"), "Test 2 [%s]: CompositionProbe exposes legacy_roof_area_pct and witness_summary" % label)

	root.remove_child(root_mesh)
	root_mesh.free()
	root.remove_child(root_mm)
	root_mm.free()

	return {
		"witness_roi_mesh_pct": w_roi_m,
		"witness_roi_multimesh_pct": w_roi_mm,
		"witness_roi_legacy_multimesh_pct": w_roi_leg_mm,
		"witness_roi_delta_pp": w_roi_delta,
		"witness_full_delta_pp": w_full_delta,
		"probe_roi_mesh_pct": p_roi_m,
		"probe_roi_multimesh_pct": p_roi_mm,
		"probe_roi_legacy_multimesh_pct": p_roi_leg_mm,
		"probe_roi_delta_pp": p_roi_delta,
	}


# ------------------------------------------------------------------------------
# Test 3: Total Occlusion Honesty (0 Area, 0 Depth Layers for Hidden Buildings)
# ------------------------------------------------------------------------------

func _test_3_total_occlusion() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var scene_root := Node3D.new()
	scene_root.name = "SynthOcclusionRoot"
	root.add_child(scene_root)

	# 4 receding buildings + 1 citadel strictly inside the frustum
	var bldgs_holder := Node3D.new()
	bldgs_holder.name = "DistrictBuildingsV1"
	scene_root.add_child(bldgs_holder)
	var specs: Array[Array] = [
		["bld_occ_01", Vector3(-12.0, 2.0, -70.0), 12.0, 8.0, 6.0],
		["bld_occ_02", Vector3(12.0, 6.0, -110.0), 14.0, 10.0, 7.0],
		["bld_occ_03", Vector3(-8.0, 12.0, -170.0), 18.0, 12.0, 9.0],
		["bld_occ_04", Vector3(10.0, 18.0, -240.0), 22.0, 14.0, 11.0],
	]
	for sp: Array in specs:
		bldgs_holder.add_child(_make_pitched_building(str(sp[0]), "parcel_occ", sp[1] as Vector3, float(sp[2]), float(sp[3]), float(sp[4])))

	var citadel := MeshInstance3D.new()
	citadel.name = "L18_occluded_spire"
	citadel.set_meta("is_citadel", true)
	citadel.set_meta("building_id", "citadel_occ")
	var cm := BoxMesh.new()
	cm.size = Vector3(24.0, 40.0, 20.0)
	citadel.mesh = cm
	citadel.position = Vector3(0.0, 34.0, -300.0)
	scene_root.add_child(citadel)

	# Opaque solid terrain cliff wall directly between camera and ALL buildings/citadel
	var cliff := MeshInstance3D.new()
	cliff.name = "CliffMesh_TotalOccluder"
	var cliff_box := BoxMesh.new()
	cliff_box.size = Vector3(220.0, 180.0, 8.0)
	cliff.mesh = cliff_box
	cliff.position = Vector3(0.0, 40.0, -30.0)
	scene_root.add_child(cliff)

	var cam: Dictionary = {
		"id": "SYNTH_TOTAL_OCCLUSION",
		"pos": [0.0, 12.0, 0.0],
		"look_at": [0.0, 22.0, -160.0],
		"fov_deg": 60.0,
		"far_m": 600.0,
	}

	var res_occ: Dictionary = SeedGeometryWitness.measure_visible_geometry(scene_root, cam, {"width": 160, "height": 90})
	_check(bool(res_occ.get("ok", false)), "Test 3: occluded measurement succeeded")
	_check(float(res_occ.get("roi_roof_area_pct", -1.0)) == 0.0, "Test 3: totally occluded buildings MUST contribute 0.0%% roi_roof_area_pct (got %.2f%%)" % float(res_occ.get("roi_roof_area_pct", -1.0)))
	_check(float(res_occ.get("full_frame_roof_area_pct", -1.0)) == 0.0, "Test 3: totally occluded buildings MUST contribute 0.0%% full_frame_roof_area_pct (got %.2f%%)" % float(res_occ.get("full_frame_roof_area_pct", -1.0)))
	_check(float(res_occ.get("building_and_citadel_pct", -1.0)) == 0.0, "Test 3: totally occluded buildings MUST contribute 0.0%% building_and_citadel_pct (got %.2f%%)" % float(res_occ.get("building_and_citadel_pct", -1.0)))
	_check(float(res_occ.get("citadel_screen_height_pct", -1.0)) == 0.0, "Test 3: totally occluded citadel MUST contribute 0.0%% citadel_screen_height_pct (got %.2f%%)" % float(res_occ.get("citadel_screen_height_pct", -1.0)))
	_check(int(res_occ.get("true_building_roof_depth_layers", -1)) == 0, "Test 3: totally occluded buildings MUST contribute 0 depth layers (got %d)" % int(res_occ.get("true_building_roof_depth_layers", -1)))
	_check((res_occ.get("buildings", {}) as Dictionary).is_empty(), "Test 3: totally occluded buildings MUST NOT appear in visible buildings table")
	_check(int((res_occ.get("scene_stats", {}) as Dictionary).get("occluded_extracted_buildings_count", 0)) >= 5, "Test 3: occluded_extracted_buildings_count tracks >= 5 hidden buildings (got %d)" % int((res_occ.get("scene_stats", {}) as Dictionary).get("occluded_extracted_buildings_count", 0)))

	# Remove occluder -> confirm those exact buildings ARE visible when unobstructed!
	cliff.visible = false
	var res_clear: Dictionary = SeedGeometryWitness.measure_visible_geometry(scene_root, cam, {"width": 160, "height": 90})
	_check(int(res_clear.get("true_building_roof_depth_layers", 0)) >= 3, "Test 3 (unoccluded control): removing cliff reveals >= 3 depth layers (got %d)" % int(res_clear.get("true_building_roof_depth_layers", 0)))
	_check(float(res_clear.get("building_and_citadel_pct", 0.0)) >= 3.0, "Test 3 (unoccluded control): removing cliff reveals >= 3%% building+citadel area (got %.2f%%)" % float(res_clear.get("building_and_citadel_pct", 0.0)))
	_check((res_clear.get("buildings", {}) as Dictionary).size() >= 5, "Test 3 (unoccluded control): all 5 buildings+citadel appear in visible buildings table (got %d)" % (res_clear.get("buildings", {}) as Dictionary).size())

	print("TEST_3_OCCLUSION occluded=(layers=%d area=%.2f%%) clear=(layers=%d area=%.2f%%)" % [
		int(res_occ.get("true_building_roof_depth_layers", -1)),
		float(res_occ.get("building_and_citadel_pct", -1.0)),
		int(res_clear.get("true_building_roof_depth_layers", 0)),
		float(res_clear.get("building_and_citadel_pct", 0.0)),
	])

	root.remove_child(scene_root)
	scene_root.free()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans_after == orphans_before, "Test 3: 0 orphan leaks (delta=%d)" % (orphans_after - orphans_before))


# ------------------------------------------------------------------------------
# Test 4: Witness Provenance (Real Live node_id & triangle_index) + 640x360 Mode
# ------------------------------------------------------------------------------

func _test_4_witness_provenance_and_high_res() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var scene_root := Node3D.new()
	scene_root.name = "SynthProvenanceRoot"
	root.add_child(scene_root)

	var bldgs_holder := Node3D.new()
	bldgs_holder.name = "DistrictBuildingsV1"
	scene_root.add_child(bldgs_holder)
	bldgs_holder.add_child(_make_pitched_building("bld_prov_01", "parcel_p1", Vector3(-12.0, 2.0, -45.0), 12.0, 7.0, 6.0))
	bldgs_holder.add_child(_make_pitched_building("bld_prov_02", "parcel_p2", Vector3(12.0, 12.0, -95.0), 16.0, 9.0, 8.0))
	bldgs_holder.add_child(_make_pitched_building("bld_prov_03", "parcel_p3", Vector3(0.0, 24.0, -165.0), 22.0, 11.0, 10.0))

	var blank := MeshInstance3D.new()
	blank.name = "CapitalTerraceMesh"
	var bm := BoxMesh.new()
	bm.size = Vector3(32.0, 8.0, 3.0)
	blank.mesh = bm
	blank.position = Vector3(-18.0, 4.0, -68.0)
	scene_root.add_child(blank)

	var cit := MeshInstance3D.new()
	cit.name = "L18_prov_citadel"
	cit.set_meta("is_citadel", true)
	cit.set_meta("building_id", "citadel_prov")
	cit.set_meta("parcel_id", "parcel_citadel")
	var cm := BoxMesh.new()
	cm.size = Vector3(36.0, 68.0, 24.0)
	cit.mesh = cm
	cit.position = Vector3(0.0, 68.0, -260.0)
	scene_root.add_child(cit)

	var cam: Dictionary = {
		"id": "SYNTH_PROVENANCE",
		"pos": [0.0, 14.0, 0.0],
		"look_at": [0.0, 38.0, -150.0],
		"fov_deg": 62.0,
		"far_m": 800.0,
	}

	# Verify default 320x180 witness provenance
	var res: Dictionary = SeedGeometryWitness.measure_visible_geometry(scene_root, cam)
	_check(bool(res.get("ok", false)), "Test 4: 320x180 witness measurement succeeded")

	var ws: Dictionary = res.get("witness_samples", {}) as Dictionary
	var metric_keys: Array[String] = [
		"roi_roof_area_pct",
		"full_frame_roof_area_pct",
		"building_and_citadel_pct",
		"citadel_screen_height_pct",
		"max_contiguous_blank_wall_pct",
		"true_building_roof_depth_layers",
	]
	var validated_samples: int = 0
	for mk: String in metric_keys:
		var arr: Array = ws.get(mk, []) as Array
		_check(not arr.is_empty(), "Test 4: metric '%s' exposes non-empty witness_samples" % mk)
		for sample_v: Variant in arr:
			var s: Dictionary = sample_v as Dictionary
			_verify_live_witness_sample(res, s, "metric:" + mk)
			validated_samples += 1

	# Verify depth layer count matches witness band count
	var layer_cnt: int = int(res.get("true_building_roof_depth_layers", 0))
	var layer_ws: Array = ws.get("true_building_roof_depth_layers", []) as Array
	_check(layer_cnt >= 3 and layer_ws.size() == layer_cnt, "Test 4: every counted depth layer (%d) has a dedicated live witness (got %d)" % [layer_cnt, layer_ws.size()])

	# Verify per-parcel attribution
	var parcels: Dictionary = res.get("parcels", {}) as Dictionary
	_check(parcels.has("parcel_p1") and parcels.has("parcel_p2") and parcels.has("parcel_p3") and parcels.has("parcel_citadel"), "Test 4: all 4 visible parcels attributed in parcels table")

	# Verify configurable 640x360 upper resolution cap works cleanly
	var res_hi: Dictionary = SeedGeometryWitness.measure_visible_geometry(scene_root, cam, {"width": 640, "height": 360})
	var hi_sz: Dictionary = res_hi.get("resolution", {}) as Dictionary
	_check(int(hi_sz.get("width", 0)) == 640 and int(hi_sz.get("height", 0)) == 360 and int(hi_sz.get("total_pixels", 0)) == 230400, "Test 4: configurable 640x360 resolution honored (got %dx%d)" % [int(hi_sz.get("width", 0)), int(hi_sz.get("height", 0))])
	_check(absf(float(res.get("roi_roof_area_pct", 0.0)) - float(res_hi.get("roi_roof_area_pct", 0.0))) <= 1.5, "Test 4: 320x180 and 640x360 roi_roof_area_pct agree within 1.5pp (%.2f%% vs %.2f%%)" % [float(res.get("roi_roof_area_pct", 0.0)), float(res_hi.get("roi_roof_area_pct", 0.0))])

	print("TEST_4_PROVENANCE validated_samples=%d layers=%d parcels=%d hi_res=%dx%d timing_640_ms=%.1f" % [
		validated_samples, layer_cnt, parcels.size(), int(hi_sz.get("width", 0)), int(hi_sz.get("height", 0)),
		float((res_hi.get("timing_ms", {}) as Dictionary).get("total_ms", 0.0)),
	])

	root.remove_child(scene_root)
	scene_root.free()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans_after == orphans_before, "Test 4: 0 orphan leaks (delta=%d)" % (orphans_after - orphans_before))


func _verify_live_witness_sample(report: Dictionary, sample: Dictionary, tag: String) -> void:
	var nid: int = int(sample.get("node_id", 0))
	var npath: String = str(sample.get("node_path", ""))
	var tri_idx: int = int(sample.get("triangle_index", -1))
	var px: int = int(sample.get("px", -1))
	var py: int = int(sample.get("py", -1))
	var wp: Array = sample.get("world_pos", []) as Array

	_check(nid > 0 and is_instance_id_valid(nid), "Provenance [%s]: node_id=%d is a valid live instance" % [tag, nid])
	if nid > 0 and is_instance_id_valid(nid):
		var obj: Object = instance_from_id(nid)
		_check(obj is MeshInstance3D or obj is MultiMeshInstance3D, "Provenance [%s]: live node is MeshInstance3D or MultiMeshInstance3D" % tag)
		if obj is Node:
			_check(str((obj as Node).get_path()) == npath, "Provenance [%s]: node_path matches live SceneTree path ('%s' vs '%s')" % [tag, npath, str((obj as Node).get_path())])
		var tri_cap: int = 0
		if obj is MeshInstance3D and (obj as MeshInstance3D).mesh != null:
			tri_cap = _count_tris((obj as MeshInstance3D).mesh)
		elif obj is MultiMeshInstance3D and (obj as MultiMeshInstance3D).multimesh != null and (obj as MultiMeshInstance3D).multimesh.mesh != null:
			tri_cap = _count_tris((obj as MultiMeshInstance3D).multimesh.mesh)
		_check(tri_idx >= 0 and tri_idx < tri_cap, "Provenance [%s]: triangle_index=%d within real mesh tri_count=%d" % [tag, tri_idx, tri_cap])

	_check(wp.size() == 3 and is_finite(float(wp[0])) and is_finite(float(wp[1])) and is_finite(float(wp[2])), "Provenance [%s]: world_pos is finite 3D point" % tag)

	var rpx: Dictionary = SeedGeometryWitness.read_witness_pixel(report, px, py)
	_check(int(rpx.get("node_id", -1)) == nid and int(rpx.get("triangle_index", -2)) == tri_idx and str(rpx.get("node_path", "")) == npath, "Provenance [%s]: witness_buffer readback matches sample at (%d,%d)" % [tag, px, py])


# ------------------------------------------------------------------------------
# Test 5: Support Honesty (NEVER Diagnose Unknown Support as 0.0 Gap!)
# ------------------------------------------------------------------------------

func _test_5_support_honesty() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var cam: Dictionary = {
		"id": "SYNTH_SUPPORT_HONESTY",
		"pos": [0.0, 5.0, 0.0],
		"look_at": [0.0, 4.5, -24.0],
		"fov_deg": 58.0,
		"far_m": 200.0,
	}

	# 5A. Unknown support in empty void (no terrain underneath, no support metadata)
	var r5a := Node3D.new()
	r5a.name = "Support5A_UnknownVoid"
	root.add_child(r5a)
	r5a.add_child(_make_pitched_building("bld_unknown_void", "parcel_5a", Vector3(0.0, 0.0, -24.0), 8.0, 5.0, 4.0))
	var res_5a: Dictionary = SeedGeometryWitness.measure_visible_geometry(r5a, cam, {"width": 160, "height": 90})
	var sup_5a: Dictionary = res_5a.get("support_summary", {}) as Dictionary
	var b5a: Dictionary = (res_5a.get("buildings", {}) as Dictionary).get("bld_unknown_void", {}) as Dictionary
	_check(str(b5a.get("support_state", "")) == "unverified_support", "Test 5A: unknown void building MUST report support_state='unverified_support' (got '%s')" % str(b5a.get("support_state", "")))
	_check(b5a.get("max_gap_m", 0.0) == null, "Test 5A: unknown void building MUST report max_gap_m == null, NEVER 0.0 (got %s)" % str(b5a.get("max_gap_m", 0.0)))
	_check(int(res_5a.get("unverified_support_count", 0)) == 1, "Test 5A: unverified_support_count == 1 (got %d)" % int(res_5a.get("unverified_support_count", 0)))
	_check(res_5a.get("max_gap_m", 0.0) == null and str(sup_5a.get("gap_status", "")) == "unknown", "Test 5A: aggregate max_gap_m == null and gap_status == 'unknown' (got max_gap=%s status='%s')" % [str(res_5a.get("max_gap_m", 0.0)), str(sup_5a.get("gap_status", ""))])
	root.remove_child(r5a)
	r5a.free()

	# 5B. Dishonest bare max_gap_m = 0.0 constant without bearing_verified & without ground underneath
	var r5b := Node3D.new()
	r5b.name = "Support5B_DishonestZeroConstant"
	root.add_child(r5b)
	var b_zero: Node3D = _make_pitched_building("bld_dishonest_zero", "parcel_5b", Vector3(0.0, 0.0, -24.0), 8.0, 5.0, 4.0)
	b_zero.set_meta("max_gap_m", 0.0)
	r5b.add_child(b_zero)
	var res_5b: Dictionary = SeedGeometryWitness.measure_visible_geometry(r5b, cam, {"width": 160, "height": 90})
	var b5b: Dictionary = (res_5b.get("buildings", {}) as Dictionary).get("bld_dishonest_zero", {}) as Dictionary
	_check(str(b5b.get("support_state", "")) == "unverified_support" and b5b.get("max_gap_m", 0.0) == null, "Test 5B: bare unverified max_gap_m=0.0 constant MUST be rejected -> unverified_support & max_gap_m=null")
	root.remove_child(r5b)
	r5b.free()

	# 5C. Pure macro_fallback bearing source MUST NOT be accepted as verified
	var r5c := Node3D.new()
	r5c.name = "Support5C_MacroFallbackRejected"
	root.add_child(r5c)
	var b_mac: Node3D = _make_pitched_building("bld_macro_fallback", "parcel_5c", Vector3(0.0, 0.0, -24.0), 8.0, 5.0, 4.0)
	b_mac.set_meta("bearing_verified", true)
	b_mac.set_meta("bearing_source", "macro_fallback")
	b_mac.set_meta("support_gap_m", 0.0)
	r5c.add_child(b_mac)
	var res_5c: Dictionary = SeedGeometryWitness.measure_visible_geometry(r5c, cam, {"width": 160, "height": 90})
	var b5c: Dictionary = (res_5c.get("buildings", {}) as Dictionary).get("bld_macro_fallback", {}) as Dictionary
	_check(str(b5c.get("support_state", "")) == "unverified_support" and b5c.get("max_gap_m", 0.0) == null, "Test 5C: macro_fallback bearing MUST be rejected -> unverified_support & max_gap_m=null")
	root.remove_child(r5c)
	r5c.free()

	# 5D. Floating building hovering 1.25m above real TerrainChunk -> floating_gap_detected!
	var r5d := Node3D.new()
	r5d.name = "Support5D_FloatingGap"
	root.add_child(r5d)
	var terr_d := MeshInstance3D.new()
	terr_d.name = "TerrainChunk_FloorD"
	terr_d.set_meta("relief_category", "terrain")
	var tbm_d := BoxMesh.new()
	tbm_d.size = Vector3(60.0, 2.0, 60.0)
	terr_d.mesh = tbm_d
	terr_d.position = Vector3(0.0, -1.0, -24.0)  # top surface at y = 0.0
	r5d.add_child(terr_d)
	r5d.add_child(_make_pitched_building("bld_floating", "parcel_5d", Vector3(0.0, 1.25, -24.0), 8.0, 5.0, 4.0))
	var res_5d: Dictionary = SeedGeometryWitness.measure_visible_geometry(r5d, cam, {"width": 160, "height": 90})
	var b5d: Dictionary = (res_5d.get("buildings", {}) as Dictionary).get("bld_floating", {}) as Dictionary
	var gap_5d: float = float(b5d.get("max_gap_m", -1.0)) if b5d.get("max_gap_m", null) != null else -1.0
	_check(str(b5d.get("support_state", "")) == "floating_gap_detected", "Test 5D: building 1.25m above terrain MUST report floating_gap_detected (got '%s')" % str(b5d.get("support_state", "")))
	_check(gap_5d >= 1.20 and gap_5d <= 1.30, "Test 5D: floating gap honestly measured ~1.25m (got %.3fm)" % gap_5d)
	_check(int(res_5d.get("floating_gap_detected_count", 0)) == 1, "Test 5D: floating_gap_detected_count == 1")
	root.remove_child(r5d)
	r5d.free()

	# 5E. Seated building cleanly touching TerrainChunk -> verified_supported;
	#     adding an unverified sibling makes aggregate max_gap_m == null (never 0.0)!
	var r5e := Node3D.new()
	r5e.name = "Support5E_VerifiedAndMixed"
	root.add_child(r5e)
	var terr_e := MeshInstance3D.new()
	terr_e.name = "TerrainChunk_FloorE"
	terr_e.set_meta("relief_category", "terrain")
	var tbm_e := BoxMesh.new()
	tbm_e.size = Vector3(20.0, 2.0, 20.0)
	terr_e.mesh = tbm_e
	terr_e.position = Vector3(-7.0, -1.0, -24.0)  # supports only left building (x = -7)
	r5e.add_child(terr_e)
	r5e.add_child(_make_pitched_building("bld_seated", "parcel_5e_ok", Vector3(-7.0, 0.0, -24.0), 8.0, 5.0, 4.0))

	var res_5e_ok: Dictionary = SeedGeometryWitness.measure_visible_geometry(r5e, cam, {"width": 160, "height": 90})
	var b5e_ok: Dictionary = (res_5e_ok.get("buildings", {}) as Dictionary).get("bld_seated", {}) as Dictionary
	_check(str(b5e_ok.get("support_state", "")) == "verified_supported", "Test 5E (seated): building squarely on terrain reports verified_supported (got '%s')" % str(b5e_ok.get("support_state", "")))
	_check(b5e_ok.get("max_gap_m", null) != null and float(b5e_ok.get("max_gap_m", 99.0)) <= 0.025, "Test 5E (seated): verified building max_gap_m <= 0.025m (got %s)" % str(b5e_ok.get("max_gap_m", null)))
	_check(int(res_5e_ok.get("verified_supported_count", 0)) == 1 and int(res_5e_ok.get("unverified_support_count", 0)) == 0, "Test 5E (seated): verified=1 unverified=0")

	# Now add a second building on the right (x = +8) with NO terrain below it -> mixed scene!
	r5e.add_child(_make_pitched_building("bld_unverified_sibling", "parcel_5e_unv", Vector3(8.0, 0.0, -24.0), 8.0, 5.0, 4.0))
	var res_5e_mix: Dictionary = SeedGeometryWitness.measure_visible_geometry(r5e, cam, {"width": 160, "height": 90})
	var sup_mix: Dictionary = res_5e_mix.get("support_summary", {}) as Dictionary
	_check(int(res_5e_mix.get("verified_supported_count", 0)) == 1 and int(res_5e_mix.get("unverified_support_count", 0)) == 1, "Test 5E (mixed): verified=1 and unverified=1 (got ver=%d unv=%d)" % [int(res_5e_mix.get("verified_supported_count", 0)), int(res_5e_mix.get("unverified_support_count", 0))])
	_check(res_5e_mix.get("max_gap_m", 0.0) == null and not bool(sup_mix.get("all_supports_verified", true)), "Test 5E (mixed): aggregate max_gap_m MUST be null whenever any visible structure is unverified")

	print("TEST_5_SUPPORT_HONESTY 5a=%s(gap=%s) 5d=%s(gap=%.3fm) 5e_mix=(ver=%d,unv=%d,agg_gap=%s)" % [
		str(b5a.get("support_state", "")),
		str(b5a.get("max_gap_m", "null")),
		str(b5d.get("support_state", "")),
		gap_5d,
		int(res_5e_mix.get("verified_supported_count", 0)),
		int(res_5e_mix.get("unverified_support_count", 0)),
		str(res_5e_mix.get("max_gap_m", "null")),
	])

	root.remove_child(r5e)
	r5e.free()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans_after == orphans_before, "Test 5: 0 orphan leaks (delta=%d)" % (orphans_after - orphans_before))


# ------------------------------------------------------------------------------
# Synthetic Mesh & Building Builders
# ------------------------------------------------------------------------------

func _make_pitched_building(
	bid: String,
	parcel_id: String,
	base_pos: Vector3,
	width_m: float,
	wall_h: float,
	roof_h: float
) -> Node3D:
	var b := Node3D.new()
	b.name = "PilotV5_" + bid
	b.position = base_pos
	b.set_meta("relief_category", "building")
	b.set_meta("building_id", bid)
	b.set_meta("parcel_id", parcel_id)
	b.set_meta("entry_id", "c7_synth_" + bid)

	var wall_mi := MeshInstance3D.new()
	wall_mi.name = "FacadeBody"
	var wbox := BoxMesh.new()
	wbox.size = Vector3(width_m, wall_h, width_m * 0.85)
	wall_mi.mesh = wbox
	wall_mi.position = Vector3(0.0, wall_h * 0.5, 0.0)
	b.add_child(wall_mi)

	var roof_mi := MeshInstance3D.new()
	roof_mi.name = "PitchedTileRoof"
	var rprism := PrismMesh.new()
	rprism.size = Vector3(width_m * 0.95, roof_h, width_m * 1.06)
	roof_mi.mesh = rprism
	roof_mi.rotation_degrees = Vector3(0.0, 90.0, 0.0)
	roof_mi.position = Vector3(0.0, wall_h + roof_h * 0.5, 0.0)
	b.add_child(roof_mi)
	return b


## Builds a single unified stepped 0.0625m micro-voxel pitched-roof building mesh
## (axis-aligned orthogonal voxel quads ONLY: vertical risers + horizontal treads,
## zero angled prism faces -> tests the exact stepped-voxel roof riser classifier!).
func _build_stepped_microvoxel_pitched_building_mesh(
	width_m: float,
	wall_h: float,
	depth_m: float,
	step_m: float,
	steps: int
) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	# Lower masonry wall block (0 .. wall_h)
	_append_box_st(st, Vector3(0.0, wall_h * 0.5, 0.0), Vector3(width_m, wall_h, depth_m))
	# Stepped 0.0625m hipped/pitched voxel roof slabs tapering inward on all 4 sides
	for s: int in range(steps):
		var inset: float = float(s + 1) * step_m
		var sw: float = maxf(width_m - inset * 2.0, step_m * 2.0)
		var sd: float = maxf(depth_m - inset * 2.0, step_m * 2.0)
		var cy: float = wall_h + (float(s) + 0.5) * step_m
		_append_box_st(st, Vector3(0.0, cy, 0.0), Vector3(sw, step_m, sd))
	return st.commit()


## Builds a flat-walled unroofed micro-voxel box made of thin 0.0625m horizontal courses
## (hard-edged orthogonal normals, zero inward taper -> MUST remain BUILDING_FACADE even when rotated!).
func _build_flat_walled_microvoxel_box_mesh(
	width_m: float,
	total_h: float,
	depth_m: float,
	course_h: float
) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var courses: int = int(round(total_h / course_h))
	for c: int in range(courses):
		var cy: float = (float(c) + 0.5) * course_h
		_append_box_st(st, Vector3(0.0, cy, 0.0), Vector3(width_m, course_h, depth_m))
	return st.commit()


func _append_box_st(st: SurfaceTool, center: Vector3, size: Vector3) -> void:
	var hx: float = size.x * 0.5
	var hy: float = size.y * 0.5
	var hz: float = size.z * 0.5
	var c000 := center + Vector3(-hx, -hy, -hz)
	var c100 := center + Vector3(hx, -hy, -hz)
	var c110 := center + Vector3(hx, hy, -hz)
	var c010 := center + Vector3(-hx, hy, -hz)
	var c001 := center + Vector3(-hx, -hy, hz)
	var c101 := center + Vector3(hx, -hy, hz)
	var c111 := center + Vector3(hx, hy, hz)
	var c011 := center + Vector3(-hx, hy, hz)

	# Hard-edged orthogonal voxel faces with explicit flat face normals (matches real voxel GLB geometry)
	var quads: Array[Array] = [
		[c001, c011, c111, c101, Vector3(0.0, 0.0, 1.0)],   # +Z front
		[c100, c110, c010, c000, Vector3(0.0, 0.0, -1.0)],  # -Z back
		[c101, c111, c110, c100, Vector3(1.0, 0.0, 0.0)],   # +X right
		[c000, c010, c011, c001, Vector3(-1.0, 0.0, 0.0)],  # -X left
		[c011, c010, c110, c111, Vector3(0.0, 1.0, 0.0)],   # +Y top
		[c000, c001, c101, c100, Vector3(0.0, -1.0, 0.0)],  # -Y bottom
	]
	for q: Array in quads:
		var fn: Vector3 = q[4] as Vector3
		st.set_normal(fn); st.add_vertex(q[0] as Vector3)
		st.set_normal(fn); st.add_vertex(q[1] as Vector3)
		st.set_normal(fn); st.add_vertex(q[2] as Vector3)
		st.set_normal(fn); st.add_vertex(q[0] as Vector3)
		st.set_normal(fn); st.add_vertex(q[2] as Vector3)
		st.set_normal(fn); st.add_vertex(q[3] as Vector3)


func _count_tris(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	if mesh is PrimitiveMesh:
		var arrs: Array = (mesh as PrimitiveMesh).get_mesh_arrays()
		if arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] is PackedInt32Array:
			var idx: PackedInt32Array = arrs[Mesh.ARRAY_INDEX] as PackedInt32Array
			if idx.size() >= 3:
				return idx.size() / 3
		if arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array:
			return (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
		return 0
	var total: int = 0
	for s: int in range(mesh.get_surface_count()):
		if mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
			continue
		var ilen: int = mesh.surface_get_array_index_len(s)
		if ilen >= 3:
			total += ilen / 3
		else:
			total += mesh.surface_get_array_len(s) / 3
	return total
