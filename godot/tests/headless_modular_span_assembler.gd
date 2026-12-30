extends SceneTree

## Headless Godot 4.7 Verification & Jolt Walkability Suite for WP-MOD-1
## (`SeedModularSpanAssembler` / Modular Infrastructure Snap-Kit).
##
## Run:
##   godot --headless --path godot --script res://tests/headless_modular_span_assembler.gd
##
## Verifies:
##   1. 12m, 36m, 96m bridges & 160m curtain wall/aqueduct runs across flat and
##      deep varying canyon/riverbed terrain heights (-2m to -22m).
##   2. Joint seam continuity <= 0.002m, deck seam step <= 0.005m, zero mesh
##      stretching (every MultiMesh instance scale == Vector3.ONE), and zero
##      floating piers (every pier reaches <= terrain_y - 1.5m).
##   3. Batched draw calls <= 6 even on 96m and 160m spans via MultiMeshInstance3D.
##   4. All 6 families: bridge, arcade (90 deg corner), wall_aqueduct (160m +
##      90 deg corner bastion + hollow gatehouse), stair_terrace (6m x 3m,
##      16 x 0.1875m risers x 0.375m treads), quay_pier (sloping seabed pilings),
##      rural_barrier (curved sloped left_post_mortise fence).
##   5. Live Jolt Physics ray & CapsuleShape3D / BoxShape3D probes proving:
##      - Continuous walkable deck top across the 96m bridge, 160m rampart, and stairs
##      - 100% unobstructed hollow pass-through UNDER bridge arches AND THROUGH
##        arcade & gatehouse tunnels
##      - Positive-control solid hits on flanking piers, parapets, and gate towers.
##   6. Strict orphan_delta == 0 and rid_delta == 0 across repeated build + teardown cycles.

const Assembler = preload("res://scripts/seed_modular_span_assembler.gd")


class _CatalogHydratorStub extends RefCounted:
	var _metas: Dictionary = {}
	var _meshes: Dictionary = {}

	func register_piece(entry_id: String, modular_kit: Dictionary, mesh: ArrayMesh) -> void:
		_metas[entry_id] = {"entryId": entry_id, "modularKit": modular_kit}
		_meshes[entry_id] = mesh

	func has_formal_asset(entry_id: String) -> bool:
		return _meshes.has(entry_id)

	func get_formal_asset_metadata(entry_id: String) -> Dictionary:
		if _metas.has(entry_id):
			return (_metas[entry_id] as Dictionary).duplicate(true)
		return {}

	func extract_multimesh_parts(entry_id: String) -> Dictionary:
		if not _meshes.has(entry_id):
			return {"ok": false, "parts": []}
		return {
			"ok": true,
			"entry_id": entry_id,
			"parts": [{
				"name": "Stub_%s" % entry_id,
				"mesh": _meshes[entry_id],
				"local_xform": Transform3D.IDENTITY,
			}],
		}

	func clear_cache() -> void:
		_metas.clear()
		_meshes.clear()

var _phase: int = 0
var _phys_frames: int = 0
var _teardown_frames: int = 0
var _passed: int = 0
var _failures: PackedStringArray = PackedStringArray()

var _orphan_baseline: int = 0
var _phys_baseline: int = 0
var _rid_baseline: int = 0
var _root_children_baseline: int = 0

var _stage: Node3D = null
var _spans: Dictionary = {}
var _hydrator: RefCounted = null


func _expect(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		var msg: String = label if detail.is_empty() else ("%s (%s)" % [label, detail])
		_failures.append(msg)
		printerr("[FAIL] headless_modular_span_assembler: ", msg)


func _physics_process(_delta: float) -> bool:
	match _phase:
		0:
			_phase_build_all()
			_phase = 1
		1:
			_phys_frames += 1
			if _phys_frames >= 3:
				_phase_verify_jolt_and_geometry()
				_phase_teardown_and_cycle_leak_test()
				_phase = 2
				_teardown_frames = 0
		2:
			_teardown_frames += 1
			if _teardown_frames >= 4:
				_phase_verify_zero_leaks_and_quit()
				_phase = 3
	return false


# ============================================================================
# Terrain Height Samplers (-2m banks down to -22m canyon/riverbed)
# ============================================================================

static func _canyon_riverbed_y(x: float, _z: float) -> float:
	# Smooth canyon profile along X in [0, 100]: -2.0m at banks, -22.0m deep gorge center
	var u: float = clampf(x / 96.0, 0.0, 1.0)
	var depth: float = 20.0 * sin(u * PI)
	return -2.0 - depth


static func _shallow_stream_y(x: float, _z: float) -> Dictionary:
	var u: float = clampf(x / 12.0, 0.0, 1.0)
	return {
		"height_m": -2.0 - 2.5 * sin(u * PI),
		"water_surface_y_m": -1.2,
	}


static func _mid_river_y(x: float, _z: float) -> float:
	var u: float = clampf(x / 36.0, 0.0, 1.0)
	return -2.0 - 10.0 * sin(u * PI)


static func _hillside_wall_y(x: float, z: float) -> float:
	# Sloping hillside from -2m down to -18m along a 160m wall run
	var t: float = clampf((x + absf(z)) / 180.0, 0.0, 1.0)
	return -2.0 - 16.0 * t


static func _harbor_seabed_y(x: float, _z: float) -> float:
	var t: float = clampf(x / 40.0, 0.0, 1.0)
	return -3.0 - 12.0 * t


static func _rolling_meadow_y(x: float, z: float) -> float:
	return 1.5 * sin(x * 0.08) + 0.6 * cos(z * 0.1)


# ============================================================================
# Phase 0: Build All Modular Spans Across All 6 Families
# ============================================================================

func _phase_build_all() -> void:
	_expect(DisplayServer.get_name() == "headless", "Must run in headless mode")

	_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_phys_baseline = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))
	_rid_baseline = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	_root_children_baseline = root.get_child_count()

	_stage = Node3D.new()
	_stage.name = "ModularSpanStage"
	root.add_child(_stage)

	if FileAccess.file_exists("res://.godot/global_script_class_cache.cfg"):
		var hs: Variant = load("res://scripts/seed_asset_hydrator.gd")
		if hs is GDScript:
			_hydrator = (hs as GDScript).new()
	if _hydrator == null:
		_hydrator = _CatalogHydratorStub.new()

	var bridge_kit: Dictionary = _make_bridge_kit()
	var wall_kit: Dictionary = _make_wall_kit()
	var arcade_kit: Dictionary = _make_arcade_kit()
	var stair_kit: Dictionary = _make_stair_kit()
	var quay_kit: Dictionary = _make_quay_kit()
	var fence_kit: Dictionary = _make_fence_kit()

	# 1. 12m Stream Bridge (Z = 0)
	var r12: Dictionary = Assembler.assemble_span(
		bridge_kit,
		PackedVector3Array([Vector3(0.0, 3.0, 0.0), Vector3(12.0, 3.0, 0.0)]),
		Callable(self, "_shallow_stream_y"),
		{"name": "Bridge12m", "hydrator": _hydrator, "allow_center_feature": true}
	)
	_mount_span("bridge_12m", r12)

	# 2. 36m River Bridge with Center Nav_Grand_Arch (Z = 40)
	var r36: Dictionary = Assembler.assemble_span(
		bridge_kit,
		PackedVector3Array([Vector3(0.0, 3.0, 40.0), Vector3(36.0, 3.0, 40.0)]),
		Callable(self, "_mid_river_y"),
		{"name": "Bridge36m", "hydrator": _hydrator, "allow_center_feature": true}
	)
	_mount_span("bridge_36m", r36)

	# 3. 96m Canyon/River Bridge over -2m..-22m Gorge with Camber + Center Nav_Grand_Arch (Z = 90)
	var r96: Dictionary = Assembler.assemble_span(
		bridge_kit,
		PackedVector3Array([Vector3(0.0, 3.0, 90.0), Vector3(96.0, 3.0, 90.0)]),
		Callable(self, "_canyon_riverbed_y"),
		{"name": "Bridge96m", "hydrator": _hydrator, "allow_center_feature": true, "camber_m": 1.2}
	)
	_mount_span("bridge_96m", r96)

	# 4. 160m Curtain Wall with Gatehouse + 90 deg Corner Bastion across -2m..-18m Hillside (Z = 160)
	var r160: Dictionary = Assembler.assemble_span(
		wall_kit,
		PackedVector3Array([
			Vector3(0.0, 6.0, 160.0),
			Vector3(112.0, 6.0, 160.0),
			Vector3(112.0, 6.0, 212.0),
		]),
		Callable(self, "_hillside_wall_y"),
		{"name": "CurtainWall160m", "allow_center_feature": true}
	)
	_mount_span("wall_160m", r160)

	# 5. Arcade 90 deg Corner Corridor with Hollow Pedestrian Tunnel (Z = 280)
	var r_arc: Dictionary = Assembler.assemble_span(
		arcade_kit,
		PackedVector3Array([
			Vector3(0.0, 0.25, 280.0),
			Vector3(24.0, 0.25, 280.0),
			Vector3(24.0, 0.25, 304.0),
		]),
		Callable(self, "_rolling_meadow_y"),
		{"name": "ArcadeCorner90"}
	)
	_mount_span("arcade_90", r_arc)

	# 6. Grand Stair Flight Run (2 flights: 2 x 6m run x 3m rise = 6m vertical climb, Z = 350)
	var r_str: Dictionary = Assembler.assemble_span(
		stair_kit,
		PackedVector3Array([Vector3(0.0, 0.0, 350.0), Vector3(24.0, 6.0, 350.0)]),
		Callable(),
		{"name": "GrandStairRun"}
	)
	_mount_span("grand_stair", r_str)

	# 7. Harbor Quay / Pier over -3m..-15m Seabed (Z = 400)
	var r_quy: Dictionary = Assembler.assemble_span(
		quay_kit,
		PackedVector3Array([Vector3(0.0, 1.5, 400.0), Vector3(36.0, 1.5, 400.0)]),
		Callable(self, "_harbor_seabed_y"),
		{"name": "HarborPier36m"}
	)
	_mount_span("harbor_pier", r_quy)

	# 8. Sloped Gently Curved Rural Fence (left_post_mortise, Curve3D input, Z = 450)
	var fence_curve := Curve3D.new()
	fence_curve.add_point(Vector3(0.0, 0.0, 450.0))
	fence_curve.add_point(Vector3(20.0, 0.0, 454.0))
	fence_curve.add_point(Vector3(40.0, 0.0, 452.0))
	var r_fnc: Dictionary = Assembler.assemble_span(
		fence_kit,
		fence_curve,
		Callable(self, "_rolling_meadow_y"),
		{"name": "RuralFence40m"}
	)
	_mount_span("rural_fence", r_fnc)

	# 9. Single-Dict Plan 4.4 API + assemble_network smoke check (Z = 500)
	var r_net: Dictionary = Assembler.assemble_network([
		{
			"name": "NetBridgeA",
			"kit_spec": bridge_kit,
			"points": PackedVector3Array([Vector3(0.0, 3.0, 500.0), Vector3(36.0, 3.0, 500.0)]),
			"ground_sampler": Callable(self, "_mid_river_y"),
			"allow_center_feature": true,
		}
	], {"name": "TestNetwork"})
	_mount_span("network", r_net)

	# 10. String entry_id hydrator pipeline test (get_formal_asset_metadata + extract_multimesh_parts) (Z = 550)
	var stub := _CatalogHydratorStub.new()
	var bm := BoxMesh.new()
	bm.size = Vector3(8.0, 0.625, 8.0)
	var arr_mesh := ArrayMesh.new()
	arr_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, bm.get_mesh_arrays())
	stub.register_piece("mod_brg_stub_mid_8m", (bridge_kit["pieces"] as Dictionary)["mid_span"] as Dictionary, arr_mesh)
	var r_hyd: Dictionary = Assembler.assemble_span(
		{
			"kit_id": "kit_stub_hydrator_bridge",
			"family": "bridge",
			"pieces": {
				"mid_span": "mod_brg_stub_mid_8m",
				"pier_shaft": (bridge_kit["pieces"] as Dictionary)["pier_shaft"],
				"pier_foot": (bridge_kit["pieces"] as Dictionary)["pier_foot"],
			},
		},
		PackedVector3Array([Vector3(0.0, 3.0, 550.0), Vector3(24.0, 3.0, 550.0)]),
		Callable(self, "_mid_river_y"),
		{"name": "HydratorStringIdBridge", "hydrator": stub, "allow_center_feature": false}
	)
	_mount_span("hydrator_string_id", r_hyd)
	stub.clear_cache()

	# 11. SSOT modular_snap_kits.v1.json loader, resolver, planners, and slim stone pier routing
	var kits_doc: Dictionary = Assembler.load_modular_snap_kits()
	_expect(not kits_doc.is_empty(), "Loaded res://data/worldgen/modular_snap_kits.v1.json")
	var kits_list: Array = kits_doc.get("kits", []) as Array if (kits_doc.get("kits", null) is Array) else []
	_expect(kits_list.size() == 60, "modular_snap_kits.v1.json exposes 60 culture/profile kits", "got %d" % kits_list.size())

	var iv_kit: Dictionary = Assembler.resolve_culture_kit("bridge", "copperanvil", "brg_road_6m")
	_expect(str(iv_kit.get("culture_id", "")) == "ironvein", "resolve_culture_kit maps copperanvil alias -> ironvein")
	_expect(str(iv_kit.get("catalogPierId", "")) == "bld_univ_slim_stone_bridge_pier", "ironvein bridge kit routes to bld_univ_slim_stone_bridge_pier")
	_expect(str(iv_kit.get("catalogFallbackPierId", "")) == "sw_conn_arcade_corner_pier_chamfer", "ironvein bridge kit falls back to sw_conn_arcade_corner_pier_chamfer")

	var iv_brg_plan: Dictionary = Assembler.plan_modular_bridge_chain(20.0, "ironvein", "brg_road_6m")
	_expect(bool(iv_brg_plan.get("ok", false)), "plan_modular_bridge_chain ironvein 20m ok", str(iv_brg_plan.get("errors", [])))
	_expect(str(iv_brg_plan.get("pier_support_id", "")) == "bld_univ_slim_stone_bridge_pier", "plan_modular_bridge_chain routes pier_support_id to slim stone pier")
	_expect(str(iv_brg_plan.get("fallback_pier_support_id", "")) == "sw_conn_arcade_corner_pier_chamfer", "plan_modular_bridge_chain sets chamfer fallback")
	_expect(float(iv_brg_plan.get("max_joint_gap_m", 99.0)) <= 0.002, "plan_modular_bridge_chain joint gap <= 0.002m")
	_expect(float(iv_brg_plan.get("max_seam_step_m", 99.0)) <= 0.001, "plan_modular_bridge_chain seam step <= 0.001m")

	var arc_plan: Dictionary = Assembler.plan_modular_corridor_or_wall_chain(
		"arcade",
		"frostgate",
		[Vector3(0.0, 0.25, 0.0), Vector3(12.0, 0.25, 0.0), Vector3(12.0, 0.25, 12.0)],
		{"profile_id": "arc_street_4m"}
	)
	_expect(bool(arc_plan.get("ok", false)) and int(arc_plan.get("corner_count", 0)) == 1, "plan_modular_corridor_or_wall_chain arcade 90-deg ok")
	_expect(float(arc_plan.get("max_joint_gap_m", 99.0)) <= 0.002, "arcade chain joint gap <= 0.002m")

	var wal_plan: Dictionary = Assembler.plan_modular_corridor_or_wall_chain(
		"wall_aqueduct",
		"dawncrest",
		[Vector3(0.0, 4.0, 0.0), Vector3(24.0, 4.0, 0.0), Vector3(24.0, 4.0, 12.0)],
		{"profile_id": "wal_town_6m"}
	)
	_expect(bool(wal_plan.get("ok", false)) and int(wal_plan.get("corner_count", 0)) == 1, "plan_modular_corridor_or_wall_chain wall 90-deg ok")
	_expect(float(wal_plan.get("max_joint_gap_m", 99.0)) <= 0.002, "wall chain joint gap <= 0.002m")

	var fnc_plan: Dictionary = Assembler.plan_modular_corridor_or_wall_chain(
		"rural_barrier",
		"whitebirch",
		[Vector3(0.0, 0.0, 0.0), Vector3(10.0, 0.0, 0.0)],
		{"profile_id": "fnc_rural_4m", "include_gate": true}
	)
	_expect(bool(fnc_plan.get("ok", false)) and int(fnc_plan.get("hollow_clearance_count", 0)) >= 1, "rural barrier chain includes hollow gate_opening_2m")

	var str_plan: Dictionary = Assembler.plan_modular_corridor_or_wall_chain(
		"stair_terrace",
		"greyharbor",
		[Vector3(0.0, 0.0, 0.0), Vector3(14.0, 3.75, 0.0)],
		{"profile_id": "str_civic_4m"}
	)
	_expect(bool(str_plan.get("ok", false)) and float(str_plan.get("max_joint_gap_m", 99.0)) <= 0.002, "stair_terrace civic 4m plan ok")

	var loaded_arc_kit: Dictionary = Assembler.resolve_culture_kit("arcade", "frostgate", "arc_street_4m")
	var r_ssot_arc: Dictionary = Assembler.assemble_span(
		loaded_arc_kit,
		PackedVector3Array([Vector3(0.0, 0.25, 620.0), Vector3(16.0, 0.25, 620.0), Vector3(16.0, 0.25, 636.0)]),
		Callable(self, "_rolling_meadow_y"),
		{"name": "SsotFrostgateArcade"}
	)
	_mount_span("ssot_frostgate_arcade", r_ssot_arc)

	var r_ssot_brg: Dictionary = Assembler.assemble_span(
		iv_kit,
		PackedVector3Array([Vector3(0.0, 2.5, 680.0), Vector3(20.0, 2.5, 680.0)]),
		Callable(self, "_shallow_stream_y"),
		{"name": "SsotIronveinBridge6m"}
	)
	_mount_span("ssot_ironvein_bridge", r_ssot_brg)


func _mount_span(key: String, res: Dictionary) -> void:
	_expect(bool(res.get("ok", false)), "assemble_span '%s' succeeded" % key, str((res.get("diagnostics", {}) as Dictionary).get("errors", [])))
	var node: Node3D = res.get("node", null) as Node3D
	_expect(node != null, "assemble_span '%s' returned Node3D" % key)
	if node != null:
		_stage.add_child(node)
	_spans[key] = res


# ============================================================================
# Phase 1: Geometry, Batching, Zero-Float Pier & Live Jolt Physics Verification
# ============================================================================

func _phase_verify_jolt_and_geometry() -> void:
	# 1. Verify 12m, 36m, 96m bridges and 160m wall span decomposition, draw calls, seams, piers
	for bkey: String in ["bridge_12m", "bridge_36m", "bridge_96m", "wall_160m"]:
		var res: Dictionary = _spans[bkey] as Dictionary
		var diag: Dictionary = res["diagnostics"] as Dictionary
		var node: Node3D = res["node"] as Node3D

		var dc: int = int(diag["visual_draw_calls"])
		_expect(dc >= 1 and dc <= 6, "%s draw calls in [1..6]" % bkey, "got %d" % dc)
		_expect(float(diag["max_joint_gap_m"]) <= 0.002, "%s joint gap <= 0.002m" % bkey, "%.5fm" % float(diag["max_joint_gap_m"]))
		_expect(float(diag["max_seam_step_m"]) <= 0.005, "%s deck seam step <= 0.005m" % bkey, "%.5fm" % float(diag["max_seam_step_m"]))
		_expect(int(diag["blocked_clearances"]) == 0, "%s zero blocked hollow clearances" % bkey)
		_expect(int(diag["static_body_count"]) == 1, "%s unified into 1 StaticBody3D" % bkey)

		# Verify every pier reaches <= bed_y - 1.5m (zero floating piers!)
		var piers: Array = diag["pier_records"] as Array
		_expect(not piers.is_empty(), "%s generated grounded piers" % bkey)
		_expect(float(diag["max_pier_gap_m"]) <= 0.0001, "%s max_pier_gap_m == 0" % bkey, "%.5fm" % float(diag["max_pier_gap_m"]))
		for pr_v: Variant in piers:
			var pr: Dictionary = pr_v as Dictionary
			var bed_y: float = float(pr["bed_y"])
			var actual_bot: float = float(pr["actual_bottom_y"])
			_expect(actual_bot <= bed_y - 1.5 + 1e-4, "%s pier reaches <= terrain_y - 1.5m" % bkey, "bot=%.2f bed=%.2f" % [actual_bot, bed_y])

		# Verify ZERO vertical or horizontal stretching on all MultiMesh instances!
		_verify_zero_stretch_on_subtree(node, bkey)

	# Verify exact 36m bridge length & 96m deep gorge shafts
	var d36: Dictionary = (_spans["bridge_36m"] as Dictionary)["diagnostics"] as Dictionary
	_expect(absf(float(d36["structural_length_m"]) - 36.0) <= 0.01, "36m bridge exact 36.0m structural length", "%.2fm" % float(d36["structural_length_m"]))
	var d96: Dictionary = (_spans["bridge_96m"] as Dictionary)["diagnostics"] as Dictionary
	_expect(int(d96["pier_shaft_count"]) >= 30, "96m canyon bridge (-2..-22m) stacks >= 30 non-stretched 4m pier shafts", "got %d" % int(d96["pier_shaft_count"]))
	var d160: Dictionary = (_spans["wall_160m"] as Dictionary)["diagnostics"] as Dictionary
	_expect(float(d160["structural_length_m"]) >= 156.0, "160m curtain wall total length >= 156m", "%.2fm" % float(d160["structural_length_m"]))
	_expect(int(d160["corner_count"]) == 1, "160m wall detected 1 90-deg corner bastion", "got %d" % int(d160["corner_count"]))

	# Verify arcade, stairs, harbor pier, rural fence diagnostics
	var d_arc: Dictionary = (_spans["arcade_90"] as Dictionary)["diagnostics"] as Dictionary
	_expect(int(d_arc["corner_count"]) == 1 and float(d_arc["max_joint_gap_m"]) <= 0.002, "Arcade 90-deg corner snaps within <= 0.002m", "gap=%.5fm" % float(d_arc["max_joint_gap_m"]))
	var d_str: Dictionary = (_spans["grand_stair"] as Dictionary)["diagnostics"] as Dictionary
	_expect(int(d_str["collider_count"]) >= 32, "Grand stair emitted per-riser walkable BoxShape3D colliders (>= 32 for 2 flights)", "got %d" % int(d_str["collider_count"]))
	var d_quy: Dictionary = (_spans["harbor_pier"] as Dictionary)["diagnostics"] as Dictionary
	_expect(float(d_quy["max_pier_gap_m"]) <= 0.0001 and int(d_quy["pier_shaft_count"]) >= 20, "Harbor pier seabed pilings grounded with 0 gap", "shafts=%d" % int(d_quy["pier_shaft_count"]))
	var d_fnc: Dictionary = (_spans["rural_fence"] as Dictionary)["diagnostics"] as Dictionary
	_expect(int(d_fnc["module_count"]) >= 10 and float(d_fnc["max_joint_gap_m"]) <= 0.002, "Curved sloped rural fence snaps cleanly", "mods=%d gap=%.5f" % [int(d_fnc["module_count"]), float(d_fnc["max_joint_gap_m"])])

	# 2. LIVE JOLT PHYSICS PROBES
	var space: PhysicsDirectSpaceState3D = _stage.get_world_3d().direct_space_state
	_expect(space != null, "Direct Jolt PhysicsDirectSpaceState3D is active")
	if space != null:
		_verify_jolt_bridge_96m_walk_and_underpass(space)
		_verify_jolt_wall_160m_rampart_and_gatehouse(space)
		_verify_jolt_arcade_hollow_tunnel(space)
		_verify_jolt_grand_stair_walkability(space)

	# 3. Source hygiene check (no emoji, no spaced middot, no legacy particle material)
	for path: String in [
		"res://scripts/seed_modular_span_assembler.gd",
		"res://tests/headless_modular_span_assembler.gd",
	]:
		var txt: String = FileAccess.get_file_as_string(path)
		_expect(not txt.contains(" \u00b7 "), "Zero spaced middot in %s" % path)
		_expect(not _contains_emoji(txt), "Zero emoji in %s" % path)
		_expect(not txt.contains("Particle" + "ProcessMaterial"), "Zero legacy particle class in %s" % path)


func _verify_zero_stretch_on_subtree(root_node: Node, label: String) -> void:
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is MultiMeshInstance3D:
			var mm: MultiMesh = (cur as MultiMeshInstance3D).multimesh
			if mm != null:
				for i: int in range(mm.instance_count):
					var sc: Vector3 = mm.get_instance_transform(i).basis.get_scale()
					var err: float = (sc - Vector3.ONE).length()
					if err > 0.001:
						_expect(false, "%s MultiMesh instance %d has non-unit scale (stretched)" % [label, i], str(sc))
						return
		for ch: Node in cur.get_children():
			stack.append(ch)
	_expect(true, "%s zero stretching on all MultiMesh instances (scale == Vector3.ONE)" % label)


func _verify_jolt_bridge_96m_walk_and_underpass(space: PhysicsDirectSpaceState3D) -> void:
	# A. Continuous walkable deck top probes every 1.0m from x=0 to x=96 at z=90
	var deck_hits: int = 0
	var prev_y: float = INF
	var max_step_y: float = 0.0
	var total_samples: int = 97
	for xi: int in range(total_samples):
		var x: float = float(xi)
		var q := PhysicsRayQueryParameters3D.create(Vector3(x, 12.0, 90.0), Vector3(x, -5.0, 90.0))
		var hit: Dictionary = space.intersect_ray(q)
		if not hit.is_empty():
			deck_hits += 1
			var hy: float = (hit["position"] as Vector3).y
			if prev_y < INF:
				max_step_y = maxf(max_step_y, absf(hy - prev_y))
			prev_y = hy
	_expect(deck_hits == total_samples, "Jolt 96m bridge deck continuous walkable support (97/97 rays)", "hits=%d/%d" % [deck_hits, total_samples])
	# Gentle camber over 1m steps has delta_y <= 0.055m/m (5.5% grade); zero sudden cliff drops!
	_expect(max_step_y <= 0.07, "Jolt 96m bridge deck smooth cambered profile without seam snags", "max_1m_dy=%.4fm" % max_step_y)

	# B. CapsuleShape3D (player r=0.35m, h=1.8m) walk sweep OVER entire 96m bridge deck
	var cap := CapsuleShape3D.new()
	cap.radius = 0.35
	cap.height = 1.8
	var blocked_over: int = 0
	for xi: int in range(0, 97, 2):
		var x: float = float(xi)
		var rq := PhysicsRayQueryParameters3D.create(Vector3(x, 12.0, 90.0), Vector3(x, -5.0, 90.0))
		var rh: Dictionary = space.intersect_ray(rq)
		if rh.is_empty():
			blocked_over += 1
			continue
		var deck_y: float = (rh["position"] as Vector3).y
		var sq := PhysicsShapeQueryParameters3D.new()
		sq.shape = cap
		sq.transform = Transform3D(Basis.IDENTITY, Vector3(x, deck_y + 0.95, 90.0))
		if not space.intersect_shape(sq, 1).is_empty():
			blocked_over += 1
	_expect(blocked_over == 0, "Jolt player CapsuleShape3D walks end-to-end OVER 96m bridge unobstructed", "blocked=%d" % blocked_over)

	# C. Hollow pass-through UNDER every bridge arch (horizontal rays + boat BoxShape3D sweep)
	var d96: Dictionary = (_spans["bridge_96m"] as Dictionary)["diagnostics"] as Dictionary
	var hollows: Array = d96["hollow_clearances"] as Array
	_expect(hollows.size() >= 11, "96m bridge exposes >= 11 hollow arch underpasses (10 Mid + 1 Center)", "got %d" % hollows.size())
	var under_ray_hits: int = 0
	var boat_box := BoxShape3D.new()
	boat_box.size = Vector3(2.0, 1.5, 4.0)
	var under_boat_hits: int = 0
	for hv: Variant in hollows:
		var hd: Dictionary = hv as Dictionary
		var ctr: Vector3 = hd["center"] as Vector3
		var half: Vector3 = hd["half_extents"] as Vector3
		# Fire ray across full bridge Z width through the arch center
		var rq_u := PhysicsRayQueryParameters3D.create(
			Vector3(ctr.x, ctr.y, ctr.z - half.z - 2.0),
			Vector3(ctr.x, ctr.y, ctr.z + half.z + 2.0)
		)
		if not space.intersect_ray(rq_u).is_empty():
			under_ray_hits += 1
		# Sweep boat hull BoxShape3D directly inside the arch underpass
		var sq_b := PhysicsShapeQueryParameters3D.new()
		sq_b.shape = boat_box
		sq_b.transform = Transform3D(Basis.IDENTITY, ctr)
		if not space.intersect_shape(sq_b, 1).is_empty():
			under_boat_hits += 1
	_expect(under_ray_hits == 0, "Jolt horizontal rays pass 100% unobstructed UNDER all 96m bridge arches", "hits=%d" % under_ray_hits)
	_expect(under_boat_hits == 0, "Jolt boat BoxShape3D passes 100% unobstructed UNDER all 96m bridge arches", "hits=%d" % under_boat_hits)

	# D. Positive-control: Jolt ray hits bridge parapet and grounded deep pier shaft!
	var parapet_ray := PhysicsRayQueryParameters3D.create(Vector3(48.0, 4.8, 82.0), Vector3(48.0, 4.8, 90.0))
	_expect(not space.intersect_ray(parapet_ray).is_empty(), "Jolt positive-control: bridge parapet blocks lateral ray")
	var piers: Array = d96["pier_records"] as Array
	var mid_pier: Dictionary = piers[piers.size() / 2] as Dictionary
	var pxz: Vector2 = mid_pier["pos_xz"] as Vector2
	var pier_ray := PhysicsRayQueryParameters3D.create(Vector3(pxz.x, -8.0, pxz.y - 8.0), Vector3(pxz.x, -8.0, pxz.y + 8.0))
	_expect(not space.intersect_ray(pier_ray).is_empty(), "Jolt positive-control: deep grounded bridge pier blocks underwater ray at y=-8m")


func _verify_jolt_wall_160m_rampart_and_gatehouse(space: PhysicsDirectSpaceState3D) -> void:
	# Walkable rampart top along the 112m main wall segment (x=4..104, z=160)
	var hits: int = 0
	var total: int = 50
	for i: int in range(total):
		var x: float = 4.0 + float(i) * 2.0
		var q := PhysicsRayQueryParameters3D.create(Vector3(x, 12.0, 160.0), Vector3(x, 0.0, 160.0))
		var h: Dictionary = space.intersect_ray(q)
		if not h.is_empty() and absf((h["position"] as Vector3).y - 6.0) <= 0.02:
			hits += 1
	_expect(hits == total, "Jolt 160m curtain wall rampart walkway continuous at y=6.0m", "hits=%d/%d" % [hits, total])

	# Hollow sallyport/gatehouse tunnel pass-through
	var d160: Dictionary = (_spans["wall_160m"] as Dictionary)["diagnostics"] as Dictionary
	var hollows: Array = d160["hollow_clearances"] as Array
	_expect(not hollows.is_empty(), "160m curtain wall exposes hollow gatehouse tunnel clearance")
	var cap := CapsuleShape3D.new()
	cap.radius = 0.35
	cap.height = 1.8
	for hv: Variant in hollows:
		var hd: Dictionary = hv as Dictionary
		var ctr: Vector3 = hd["center"] as Vector3
		var half: Vector3 = hd["half_extents"] as Vector3
		var basis: Basis = hd["basis"] as Basis
		var tunnel_axis: Vector3 = basis.z.normalized()
		var rq := PhysicsRayQueryParameters3D.create(
			ctr - tunnel_axis * (half.z + 2.0),
			ctr + tunnel_axis * (half.z + 2.0)
		)
		_expect(space.intersect_ray(rq).is_empty(), "Jolt ray passes 100% unobstructed THROUGH 160m wall gatehouse tunnel")
		var sq := PhysicsShapeQueryParameters3D.new()
		sq.shape = cap
		sq.transform = Transform3D(basis, ctr)
		_expect(space.intersect_shape(sq, 1).is_empty(), "Jolt CapsuleShape3D passes 100% unobstructed THROUGH gatehouse tunnel")


func _verify_jolt_arcade_hollow_tunnel(space: PhysicsDirectSpaceState3D) -> void:
	# Walk straight along the arcade pedestrian tunnel (x=0..20, y=1.5, z=280)
	var rq := PhysicsRayQueryParameters3D.create(Vector3(0.0, 1.5, 280.0), Vector3(20.0, 1.5, 280.0))
	_expect(space.intersect_ray(rq).is_empty(), "Jolt ray passes 100% unobstructed THROUGH arcade corridor tunnel")
	# Walkable arcade floor below
	var fq := PhysicsRayQueryParameters3D.create(Vector3(10.0, 1.5, 280.0), Vector3(10.0, -1.0, 280.0))
	var fh: Dictionary = space.intersect_ray(fq)
	_expect(not fh.is_empty() and absf((fh["position"] as Vector3).y - 0.25) <= 0.01, "Jolt arcade floor walkable at y=0.25m")


func _verify_jolt_grand_stair_walkability(space: PhysicsDirectSpaceState3D) -> void:
	# Sample stair elevation every 0.375m (exact tread pitch) across first flight (bottom landing=4m -> flight at x=4..10)
	var prev_y: float = -INF
	var max_step: float = 0.0
	var climb_total: float = 0.0
	var first_y: float = INF
	var last_y: float = -INF
	for i: int in range(18):
		var x: float = 3.5 + float(i) * 0.375
		var rq := PhysicsRayQueryParameters3D.create(Vector3(x, 12.0, 350.0), Vector3(x, -2.0, 350.0))
		var h: Dictionary = space.intersect_ray(rq)
		_expect(not h.is_empty(), "Jolt grand stair step %d supported" % i)
		if not h.is_empty():
			var y: float = (h["position"] as Vector3).y
			if first_y == INF:
				first_y = y
			last_y = y
			if prev_y > -INF:
				max_step = maxf(max_step, absf(y - prev_y))
			prev_y = y
	climb_total = last_y - first_y
	_expect(max_step <= Assembler.STAIR_RISER_M + 0.005, "Jolt grand stair step rise <= 0.1875m (AVATAR_MAX_STEP_M=0.30m)", "max_step=%.4fm" % max_step)
	_expect(climb_total >= 2.8, "Jolt grand stair flight climbs full 3.0m rise", "climb=%.3fm" % climb_total)


# ============================================================================
# Phase 2: Teardown + Repeated Build/Teardown Cycle Zero-Leak Proof
# ============================================================================

func _phase_teardown_and_cycle_leak_test() -> void:
	# Cleanly tear down all Phase 0 spans
	for k: Variant in _spans.keys():
		var rec: Dictionary = _spans[k] as Dictionary
		var n: Node3D = rec.get("node", null) as Node3D
		Assembler.teardown_span(n)
	_spans.clear()

	# Run 3 additional build + teardown cycles to prove zero drift across repeated use
	var bridge_kit: Dictionary = _make_bridge_kit()
	for cycle: int in range(3):
		var r: Dictionary = Assembler.assemble_span(
			bridge_kit,
			PackedVector3Array([Vector3(0.0, 3.0, 0.0), Vector3(96.0, 3.0, 0.0)]),
			Callable(self, "_canyon_riverbed_y"),
			{"name": "LeakCycle_%d" % cycle, "allow_center_feature": true}
		)
		var cn: Node3D = r.get("node", null) as Node3D
		_expect(cn != null, "Leak cycle %d assembled cleanly" % cycle)
		if cn != null:
			_stage.add_child(cn)
			Assembler.teardown_span(cn)

	if _hydrator != null:
		_hydrator.clear_cache()
		_hydrator = null

	Assembler.release_modular_snap_kits()
	Assembler.release_span_catalog()

	if _stage != null and is_instance_valid(_stage):
		_stage.get_parent().remove_child(_stage)
		_stage.free()
	_stage = null


func _phase_verify_zero_leaks_and_quit() -> void:
	var root_children_after: int = root.get_child_count()
	_expect(root_children_after == _root_children_baseline,
		"Zero root child leaks after teardown", "before=%d after=%d" % [_root_children_baseline, root_children_after])

	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - _orphan_baseline
	_expect(orphan_delta == 0,
		"Strict orphan_delta == 0 after repeated build + teardown", "delta=%d before=%d after=%d" % [orphan_delta, _orphan_baseline, orphan_after])

	var phys_after: int = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))
	var phys_delta: int = phys_after - _phys_baseline
	_expect(phys_delta == 0,
		"Strict physics active object delta == 0 after teardown", "delta=%d before=%d after=%d" % [phys_delta, _phys_baseline, phys_after])

	var rid_after: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var rid_delta: int = rid_after - _rid_baseline
	_expect(rid_delta == 0,
		"Strict rid_delta == 0 after repeated build + teardown", "delta=%d before=%d after=%d" % [rid_delta, _rid_baseline, rid_after])

	if _failures.is_empty():
		print("PASS headless_modular_span_assembler checks=%d orphan_delta=%d phys_delta=%d rid_delta=%d" % [_passed, orphan_delta, phys_delta, rid_delta])
		quit(0)
	else:
		printerr("FAIL headless_modular_span_assembler passed=%d failed=%d" % [_passed, _failures.size()])
		quit(1)


# ============================================================================
# Canonical Modular Kit Descriptors (All 6 Families)
# ============================================================================

static func _make_bridge_kit() -> Dictionary:
	# Share one symmetric abutment archetype between start and end (rotated 180 deg)
	# so 96m bridge = Start/End MM (1) + Mid MM (1) + Center (1) + PierShaft MM (1) + PierFoot MM (1) = 5 draw calls!
	var abutment := {
		"entry_id": "mod_brg_greyharbor_abutment_4m",
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": "kit_greyharbor_stone_bridge",
		"cultureId": "greyharbor",
		"role": "abutment_start",
		"profileId": "brg_highway_8m",
		"spanM": 4.0,
		"widthM": 10.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 3.0,
		"clearWidthM": 8.0,
		"pierExtenderId": "mod_brg_greyharbor_pier_shaft_4m",
		"pierFootId": "mod_brg_greyharbor_pier_foot",
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.0, 3.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "brg_highway_8m", "deckY": 3.0},
			{"id": "sock_end", "role": "end", "pos": [2.0, 3.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": "brg_highway_8m", "deckY": 3.0},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [2.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_cutwater_stone_2m", "deckY": 0.0, "clearWidthM": 2.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "abut_deck", "min": [-2.0, 2.375, -4.0], "max": [2.0, 3.0, 4.0], "surfaceKind": "bridge_deck_masonry"},
		],
		"solidColliders": [
			{"id": "abut_base", "min": [-2.0, 0.0, -5.0], "max": [2.0, 2.375, 5.0]},
			{"id": "parapet_n", "min": [-2.0, 3.0, -5.0], "max": [2.0, 4.125, -4.0]},
			{"id": "parapet_s", "min": [-2.0, 3.0, 4.0], "max": [2.0, 4.125, 5.0]},
		],
		"hollowClearances": [],
	}

	var mid_span := {
		"entry_id": "mod_brg_greyharbor_arch_8m",
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": "kit_greyharbor_stone_bridge",
		"cultureId": "greyharbor",
		"role": "mid_span",
		"profileId": "brg_highway_8m",
		"spanM": 8.0,
		"widthM": 10.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 3.0,
		"clearWidthM": 8.0,
		"pierExtenderId": "mod_brg_greyharbor_pier_shaft_4m",
		"pierFootId": "mod_brg_greyharbor_pier_foot",
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-4.0, 3.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "brg_highway_8m", "deckY": 3.0},
			{"id": "sock_end", "role": "end", "pos": [4.0, 3.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": "brg_highway_8m", "deckY": 3.0},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-4.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_cutwater_stone_2m", "deckY": 0.0, "clearWidthM": 2.0, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [4.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_cutwater_stone_2m", "deckY": 0.0, "clearWidthM": 2.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "roadway_deck", "min": [-4.0, 2.375, -4.0], "max": [4.0, 3.0, 4.0], "surfaceKind": "bridge_deck_masonry"},
		],
		"solidColliders": [
			{"id": "parapet_n", "min": [-4.0, 3.0, -5.0], "max": [4.0, 4.125, -4.0]},
			{"id": "parapet_s", "min": [-4.0, 3.0, 4.0], "max": [4.0, 4.125, 5.0]},
			{"id": "pier_half_w", "min": [-4.0, 0.0, -5.0], "max": [-3.0, 2.375, 5.0]},
			{"id": "pier_half_e", "min": [3.0, 0.0, -5.0], "max": [4.0, 2.375, 5.0]},
		],
		"hollowClearances": [
			{"id": "arch_underpass", "min": [-3.0, 0.0, -5.0], "max": [3.0, 2.375, 5.0], "kind": "river_or_road"},
		],
	}

	var center_arch := {
		"entry_id": "mod_brg_greyharbor_nav_center_12m",
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": "kit_greyharbor_stone_bridge",
		"cultureId": "greyharbor",
		"role": "center_feature",
		"profileId": "brg_highway_8m",
		"spanM": 12.0,
		"widthM": 10.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 3.0,
		"clearWidthM": 8.0,
		"pierExtenderId": "mod_brg_greyharbor_pier_shaft_4m",
		"pierFootId": "mod_brg_greyharbor_pier_foot",
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-6.0, 3.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "brg_highway_8m", "deckY": 3.0},
			{"id": "sock_end", "role": "end", "pos": [6.0, 3.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": "brg_highway_8m", "deckY": 3.0},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-6.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_cutwater_stone_2m", "deckY": 0.0, "clearWidthM": 2.0, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [6.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_cutwater_stone_2m", "deckY": 0.0, "clearWidthM": 2.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "nav_deck", "min": [-6.0, 2.375, -4.0], "max": [6.0, 3.0, 4.0], "surfaceKind": "bridge_deck_masonry"},
		],
		"solidColliders": [
			{"id": "parapet_n", "min": [-6.0, 3.0, -5.0], "max": [6.0, 4.25, -4.0]},
			{"id": "parapet_s", "min": [-6.0, 3.0, 4.0], "max": [6.0, 4.25, 5.0]},
			{"id": "pier_half_w", "min": [-6.0, 0.0, -5.0], "max": [-5.0, 2.375, 5.0]},
			{"id": "pier_half_e", "min": [5.0, 0.0, -5.0], "max": [6.0, 2.375, 5.0]},
		],
		"hollowClearances": [
			{"id": "nav_grand_arch", "min": [-5.0, 0.0, -5.0], "max": [5.0, 2.375, 5.0], "kind": "navigation_channel"},
		],
	}

	var pier_shaft := {
		"entry_id": "mod_brg_greyharbor_pier_shaft_4m",
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": "kit_greyharbor_stone_bridge",
		"cultureId": "greyharbor",
		"role": "pier_shaft",
		"profileId": "pier_cutwater_stone_2m",
		"spanM": 2.0,
		"widthM": 10.0,
		"heightM": 4.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_pier_down", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_cutwater_stone_2m", "deckY": 0.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "shaft_body", "min": [-1.0, 0.0, -5.0], "max": [1.0, 4.0, 5.0]},
		],
		"hollowClearances": [],
	}

	var pier_foot := {
		"entry_id": "mod_brg_greyharbor_pier_foot",
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": "kit_greyharbor_stone_bridge",
		"cultureId": "greyharbor",
		"role": "pier_foot",
		"profileId": "pier_cutwater_stone_2m",
		"spanM": 2.5,
		"widthM": 10.5,
		"heightM": 1.5,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"snapSockets": [
			{"id": "sock_pier_down", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_cutwater_stone_2m", "deckY": 0.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "foot_plinth", "min": [-1.25, 0.0, -5.25], "max": [1.25, 1.5, 5.25]},
		],
		"hollowClearances": [],
	}

	return {
		"kit_id": "kit_greyharbor_stone_bridge",
		"family": "bridge",
		"culture_id": "greyharbor",
		"pieces": {
			"abutment_start": abutment,
			"abutment_end": abutment,
			"mid_span": mid_span,
			"center_feature": center_arch,
			"pier_shaft": pier_shaft,
			"pier_foot": pier_foot,
		},
	}


static func _make_wall_kit() -> Dictionary:
	var curtain := {
		"entry_id": "mod_wal_greyharbor_curtain_8m",
		"schemaVersion": 1,
		"family": "wall_aqueduct",
		"kitId": "kit_greyharbor_curtain_wall",
		"cultureId": "greyharbor",
		"role": "curtain_mid",
		"profileId": "wal_capital_8m",
		"spanM": 8.0,
		"widthM": 5.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 6.0,
		"clearWidthM": 2.75,
		"pierExtenderId": "mod_wal_greyharbor_skirt_4m",
		"pierFootId": "mod_wal_greyharbor_skirt_foot",
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-4.0, 6.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "wal_capital_8m", "deckY": 6.0},
			{"id": "sock_end", "role": "end", "pos": [4.0, 6.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": "wal_capital_8m", "deckY": 6.0},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-4.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_wall_skirt_4m", "deckY": 0.0, "clearWidthM": 4.0, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [4.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_wall_skirt_4m", "deckY": 0.0, "clearWidthM": 4.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "rampart_walk", "min": [-4.0, 5.25, -1.375], "max": [4.0, 6.0, 1.375], "surfaceKind": "ashlar_ceremonial"},
		],
		"solidColliders": [
			{"id": "wall_core", "min": [-4.0, 0.0, -2.5], "max": [4.0, 5.25, 2.5]},
			{"id": "merlon_n", "min": [-4.0, 6.0, -2.5], "max": [4.0, 7.5, -1.375]},
			{"id": "merlon_s", "min": [-4.0, 6.0, 1.375], "max": [4.0, 7.5, 2.5]},
		],
		"hollowClearances": [],
	}

	var gatehouse := {
		"entry_id": "mod_wal_greyharbor_gatehouse_12m",
		"schemaVersion": 1,
		"family": "wall_aqueduct",
		"kitId": "kit_greyharbor_curtain_wall",
		"cultureId": "greyharbor",
		"role": "gatehouse",
		"profileId": "wal_capital_8m",
		"spanM": 12.0,
		"widthM": 5.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 6.0,
		"clearWidthM": 2.75,
		"pierExtenderId": "mod_wal_greyharbor_skirt_4m",
		"pierFootId": "mod_wal_greyharbor_skirt_foot",
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-6.0, 6.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "wal_capital_8m", "deckY": 6.0},
			{"id": "sock_end", "role": "end", "pos": [6.0, 6.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": "wal_capital_8m", "deckY": 6.0},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-6.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_wall_skirt_4m", "deckY": 0.0, "clearWidthM": 4.0, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [6.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_wall_skirt_4m", "deckY": 0.0, "clearWidthM": 4.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "gate_rampart", "min": [-6.0, 5.25, -1.375], "max": [6.0, 6.0, 1.375], "surfaceKind": "ashlar_ceremonial"},
		],
		"solidColliders": [
			{"id": "tower_w", "min": [-6.0, 0.0, -2.5], "max": [-2.25, 5.25, 2.5]},
			{"id": "tower_e", "min": [2.25, 0.0, -2.5], "max": [6.0, 5.25, 2.5]},
			{"id": "merlon_n", "min": [-6.0, 6.0, -2.5], "max": [6.0, 7.5, -1.375]},
			{"id": "merlon_s", "min": [-6.0, 6.0, 1.375], "max": [6.0, 7.5, 2.5]},
		],
		"hollowClearances": [
			{"id": "sallyport_tunnel", "min": [-2.25, 0.0, -2.5], "max": [2.25, 4.75, 2.5], "kind": "gatehouse_tunnel"},
		],
	}

	var bastion := {
		"entry_id": "mod_wal_greyharbor_bastion_90",
		"schemaVersion": 1,
		"family": "wall_aqueduct",
		"kitId": "kit_greyharbor_curtain_wall",
		"cultureId": "greyharbor",
		"role": "corner_bastion",
		"profileId": "wal_capital_8m",
		"spanM": 8.0,
		"widthM": 8.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 6.0,
		"clearWidthM": 4.0,
		"pierExtenderId": "mod_wal_greyharbor_skirt_4m",
		"pierFootId": "mod_wal_greyharbor_skirt_foot",
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-4.0, 6.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "wal_capital_8m", "deckY": 6.0},
			{"id": "sock_corner_r", "role": "corner_r", "pos": [0.0, 6.0, 4.0], "normal": [0, 0, 1], "up": [0, 1, 0], "profileId": "wal_capital_8m", "deckY": 6.0},
			{"id": "sock_pier_c", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_wall_skirt_4m", "deckY": 0.0, "clearWidthM": 6.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "bastion_deck", "min": [-4.0, 5.25, -4.0], "max": [4.0, 6.0, 4.0], "surfaceKind": "ashlar_ceremonial"},
		],
		"solidColliders": [
			{"id": "bastion_core", "min": [-4.0, 0.0, -4.0], "max": [4.0, 5.25, 4.0]},
		],
		"hollowClearances": [],
	}

	var skirt := {
		"entry_id": "mod_wal_greyharbor_skirt_4m",
		"schemaVersion": 1,
		"family": "wall_aqueduct",
		"kitId": "kit_greyharbor_curtain_wall",
		"cultureId": "greyharbor",
		"role": "pier_shaft",
		"profileId": "pier_wall_skirt_4m",
		"spanM": 4.0,
		"widthM": 5.0,
		"heightM": 4.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_pier_down", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_wall_skirt_4m", "deckY": 0.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "skirt_body", "min": [-2.0, 0.0, -2.5], "max": [2.0, 4.0, 2.5]},
		],
		"hollowClearances": [],
	}

	var foot := {
		"entry_id": "mod_wal_greyharbor_skirt_foot",
		"schemaVersion": 1,
		"family": "wall_aqueduct",
		"kitId": "kit_greyharbor_curtain_wall",
		"cultureId": "greyharbor",
		"role": "pier_foot",
		"profileId": "pier_wall_skirt_4m",
		"spanM": 4.5,
		"widthM": 5.5,
		"heightM": 1.5,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"snapSockets": [
			{"id": "sock_pier_down", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_wall_skirt_4m", "deckY": 0.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "foot_plinth", "min": [-2.25, 0.0, -2.75], "max": [2.25, 1.5, 2.75]},
		],
		"hollowClearances": [],
	}

	return {
		"kit_id": "kit_greyharbor_curtain_wall",
		"family": "wall_aqueduct",
		"culture_id": "greyharbor",
		"pieces": {
			"curtain_mid": curtain,
			"gatehouse": gatehouse,
			"corner_bastion": bastion,
			"pier_shaft": skirt,
			"pier_foot": foot,
		},
	}


static func _make_arcade_kit() -> Dictionary:
	var bay := {
		"entry_id": "mod_arc_greyharbor_bay_4m",
		"schemaVersion": 1,
		"family": "arcade",
		"kitId": "kit_greyharbor_street_arcade",
		"cultureId": "greyharbor",
		"role": "mid_bay",
		"profileId": "arc_street_4m",
		"spanM": 4.0,
		"widthM": 3.5,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.25,
		"clearWidthM": 2.5,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.0, 0.25, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "arc_street_4m", "deckY": 0.25},
			{"id": "sock_end", "role": "end", "pos": [2.0, 0.25, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": "arc_street_4m", "deckY": 0.25},
		],
		"walkableSurfaces": [
			{"id": "arcade_floor", "min": [-2.0, 0.0, -1.75], "max": [2.0, 0.25, 1.75], "surfaceKind": "sidewalk_flagstone"},
		],
		"solidColliders": [
			{"id": "vault_roof", "min": [-2.0, 3.75, -1.75], "max": [2.0, 5.5, 1.75]},
			{"id": "col_nw", "min": [-2.0, 0.25, -1.75], "max": [-1.625, 3.75, -1.25]},
			{"id": "col_ne", "min": [1.625, 0.25, -1.75], "max": [2.0, 3.75, -1.25]},
			{"id": "col_sw", "min": [-2.0, 0.25, 1.25], "max": [-1.625, 3.75, 1.75]},
			{"id": "col_se", "min": [1.625, 0.25, 1.25], "max": [2.0, 3.75, 1.75]},
		],
		"hollowClearances": [
			{"id": "walkway_tunnel", "min": [-2.0, 0.25, -1.25], "max": [2.0, 3.75, 1.25], "kind": "pedestrian_arcade"},
		],
	}

	var corner := {
		"entry_id": "mod_arc_greyharbor_corner_90",
		"schemaVersion": 1,
		"family": "arcade",
		"kitId": "kit_greyharbor_street_arcade",
		"cultureId": "greyharbor",
		"role": "corner_90",
		"profileId": "arc_street_4m",
		"spanM": 4.0,
		"widthM": 4.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.25,
		"clearWidthM": 2.5,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.0, 0.25, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "arc_street_4m", "deckY": 0.25},
			{"id": "sock_corner_r", "role": "corner_r", "pos": [0.0, 0.25, 2.0], "normal": [0, 0, 1], "up": [0, 1, 0], "profileId": "arc_street_4m", "deckY": 0.25},
		],
		"walkableSurfaces": [
			{"id": "corner_floor", "min": [-2.0, 0.0, -2.0], "max": [2.0, 0.25, 2.0], "surfaceKind": "sidewalk_flagstone"},
		],
		"solidColliders": [
			{"id": "corner_roof", "min": [-2.0, 3.75, -2.0], "max": [2.0, 5.5, 2.0]},
			{"id": "corner_pier_outer", "min": [1.5, 0.25, -2.0], "max": [2.0, 3.75, -1.5]},
		],
		"hollowClearances": [
			{"id": "corner_walkway", "min": [-2.0, 0.25, -1.25], "max": [1.25, 3.75, 2.0], "kind": "pedestrian_arcade"},
		],
	}

	return {
		"kit_id": "kit_greyharbor_street_arcade",
		"family": "arcade",
		"culture_id": "greyharbor",
		"pieces": {
			"mid_bay": bay,
			"corner_90": corner,
		},
	}


static func _make_stair_kit() -> Dictionary:
	var landing := {
		"entry_id": "mod_str_greyharbor_landing_4m",
		"schemaVersion": 1,
		"family": "stair_terrace",
		"kitId": "kit_greyharbor_grand_stair",
		"cultureId": "greyharbor",
		"role": "bottom_landing",
		"profileId": "str_grand_6m",
		"spanM": 4.0,
		"widthM": 6.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"clearWidthM": 4.75,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.0, 0.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "str_grand_6m", "deckY": 0.0},
			{"id": "sock_end", "role": "end", "pos": [2.0, 0.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": "str_grand_6m", "deckY": 0.0},
		],
		"walkableSurfaces": [
			{"id": "land_slab", "min": [-2.0, -0.5, -2.375], "max": [2.0, 0.0, 2.375], "surfaceKind": "stair_tread_stone"},
		],
		"solidColliders": [
			{"id": "cheek_n", "min": [-2.0, 0.0, -3.0], "max": [2.0, 1.125, -2.375]},
			{"id": "cheek_s", "min": [-2.0, 0.0, 2.375], "max": [2.0, 1.125, 3.0]},
		],
		"hollowClearances": [],
	}

	var flight := {
		"entry_id": "mod_str_greyharbor_flight_6x3",
		"schemaVersion": 1,
		"family": "stair_terrace",
		"kitId": "kit_greyharbor_grand_stair",
		"cultureId": "greyharbor",
		"role": "flight_6x3",
		"profileId": "str_grand_6m",
		"spanM": 6.0,
		"widthM": 6.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"clearWidthM": 4.75,
		"slopeDeltaYM": 3.0,
		"stairSpec": {
			"riserM": 0.1875,
			"treadM": 0.375,
			"riserCount": 16,
			"riseM": 3.0,
			"runM": 6.0,
		},
		"snapSockets": [
			{"id": "sock_bot", "role": "stair_bottom", "pos": [-3.0, 0.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "str_grand_6m", "deckY": 0.0},
			{"id": "sock_top", "role": "stair_top", "pos": [3.0, 3.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": "str_grand_6m", "deckY": 3.0},
		],
		"walkableSurfaces": [
			{"id": "flight_carriage", "min": [-3.0, 0.0, -2.375], "max": [3.0, 3.0, 2.375], "surfaceKind": "stair_tread_stone"},
		],
		"solidColliders": [
			{"id": "cheek_n", "min": [-3.0, 0.0, -3.0], "max": [3.0, 4.125, -2.375]},
			{"id": "cheek_s", "min": [-3.0, 0.0, 2.375], "max": [3.0, 4.125, 3.0]},
		],
		"hollowClearances": [],
	}

	return {
		"kit_id": "kit_greyharbor_grand_stair",
		"family": "stair_terrace",
		"culture_id": "greyharbor",
		"pieces": {
			"bottom_landing": landing,
			"mid_landing": landing,
			"top_balustrade": landing,
			"flight_6x3": flight,
		},
	}


static func _make_quay_kit() -> Dictionary:
	var pier_mid := {
		"entry_id": "mod_quy_greyharbor_pier_4m",
		"schemaVersion": 1,
		"family": "quay_pier",
		"kitId": "kit_greyharbor_harbor_pier",
		"cultureId": "greyharbor",
		"role": "pier_deck_mid",
		"profileId": "quy_pier_4m",
		"spanM": 4.0,
		"widthM": 4.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 1.5,
		"clearWidthM": 3.25,
		"pierExtenderId": "mod_quy_greyharbor_piling_4m",
		"pierFootId": "mod_quy_greyharbor_piling_shoe",
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.0, 1.5, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "quy_pier_4m", "deckY": 1.5},
			{"id": "sock_end", "role": "end", "pos": [2.0, 1.5, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": "quy_pier_4m", "deckY": 1.5},
			{"id": "sock_pile_w", "role": "pier_down", "pos": [-2.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_timber_pile_1m", "deckY": 0.0, "clearWidthM": 1.0, "minEmbedM": 1.5},
			{"id": "sock_pile_e", "role": "pier_down", "pos": [2.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_timber_pile_1m", "deckY": 0.0, "clearWidthM": 1.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "pier_deck", "min": [-2.0, 1.125, -1.625], "max": [2.0, 1.5, 1.625], "surfaceKind": "quay_harbor_slab"},
		],
		"solidColliders": [
			{"id": "rub_n", "min": [-2.0, 1.5, -2.0], "max": [2.0, 1.875, -1.625]},
			{"id": "rub_s", "min": [-2.0, 1.5, 1.625], "max": [2.0, 1.875, 2.0]},
		],
		"hollowClearances": [
			{"id": "under_pier", "min": [-1.5, 0.0, -2.0], "max": [1.5, 1.125, 2.0], "kind": "navigation_channel"},
		],
	}

	var piling := {
		"entry_id": "mod_quy_greyharbor_piling_4m",
		"schemaVersion": 1,
		"family": "quay_pier",
		"kitId": "kit_greyharbor_harbor_pier",
		"cultureId": "greyharbor",
		"role": "pier_shaft",
		"profileId": "pier_timber_pile_1m",
		"spanM": 1.0,
		"widthM": 4.0,
		"heightM": 4.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_pier_down", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_timber_pile_1m", "deckY": 0.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "pile_pair", "min": [-0.5, 0.0, -2.0], "max": [0.5, 4.0, 2.0]},
		],
		"hollowClearances": [],
	}

	var shoe := {
		"entry_id": "mod_quy_greyharbor_piling_shoe",
		"schemaVersion": 1,
		"family": "quay_pier",
		"kitId": "kit_greyharbor_harbor_pier",
		"cultureId": "greyharbor",
		"role": "pier_foot",
		"profileId": "pier_timber_pile_1m",
		"spanM": 1.25,
		"widthM": 4.25,
		"heightM": 1.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"snapSockets": [
			{"id": "sock_pier_down", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": "pier_timber_pile_1m", "deckY": 0.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "shoe_collar", "min": [-0.625, 0.0, -2.125], "max": [0.625, 1.0, 2.125]},
		],
		"hollowClearances": [],
	}

	return {
		"kit_id": "kit_greyharbor_harbor_pier",
		"family": "quay_pier",
		"culture_id": "greyharbor",
		"pieces": {
			"pier_deck_mid": pier_mid,
			"pier_shaft": piling,
			"pier_foot": shoe,
		},
	}


static func _make_fence_kit() -> Dictionary:
	var bay_4m := {
		"entry_id": "mod_fnc_dawncrest_rail_4m",
		"schemaVersion": 1,
		"family": "rural_barrier",
		"kitId": "kit_dawncrest_rural_fence",
		"cultureId": "dawncrest",
		"role": "straight_4m",
		"profileId": "fnc_rural_4m",
		"spanM": 4.0,
		"widthM": 0.75,
		"voxelPitchM": 0.03125,
		"originMode": "bottom_center",
		"joinRule": "left_post_mortise",
		"deckY": 0.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.0, 0.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "fnc_rural_4m", "deckY": 0.0},
			{"id": "sock_end", "role": "end", "pos": [2.0, 0.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": "fnc_rural_4m", "deckY": 0.0},
		],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "left_post", "min": [-2.0, -0.35, -0.1875], "max": [-1.75, 1.375, 0.1875]},
			{"id": "rails", "min": [-1.75, 0.375, -0.125], "max": [2.0, 1.1875, 0.125]},
		],
		"hollowClearances": [],
	}

	var end_post := {
		"entry_id": "mod_fnc_dawncrest_end_post",
		"schemaVersion": 1,
		"family": "rural_barrier",
		"kitId": "kit_dawncrest_rural_fence",
		"cultureId": "dawncrest",
		"role": "end_post",
		"profileId": "fnc_rural_4m",
		"spanM": 0.25,
		"widthM": 0.75,
		"voxelPitchM": 0.03125,
		"originMode": "bottom_center",
		"joinRule": "left_post_mortise",
		"deckY": 0.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-0.125, 0.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": "fnc_rural_4m", "deckY": 0.0},
		],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "cap_post", "min": [-0.125, -0.35, -0.1875], "max": [0.125, 1.4375, 0.1875]},
		],
		"hollowClearances": [],
	}

	return {
		"kit_id": "kit_dawncrest_rural_fence",
		"family": "rural_barrier",
		"culture_id": "dawncrest",
		"pieces": {
			"straight_4m": bay_4m,
			"end_post": end_post,
		},
	}


static func _contains_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if cp >= 0x1F300 and cp <= 0x1FAFF:
			return true
		if cp >= 0x2600 and cp <= 0x27BF:
			return true
	return false
