extends SceneTree

## godot --headless --path godot --script res://tests/headless_hero_wardrobe.gd -- /path/to/export
const Wardrobe := preload("res://scripts/hero_wardrobe.gd")
const Preview := preload("res://scenes/hero_wardrobe.tscn")
var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(value: bool, message: String) -> void:
	if not value:
		printerr("FAIL HeroWardrobe ", message)
		failures += 1


func _run() -> void:
	var hero := Preview.instantiate() as Wardrobe
	var args := OS.get_cmdline_user_args()
	var directory := hero.preview_directory if args.is_empty() else args[0]
	hero.preview_directory = "" # Tests drive the same node without the interactive controls.
	root.add_child(hero)
	for id: String in ["lion", "ranger"]:
		await _check_outfit(hero, id, directory.path_join(id + ".json"))
	hero.free()
	print("HeroWardrobe failures=", failures)
	quit(1 if failures else 0)


func _check_outfit(hero: Wardrobe, id: String, path: String) -> void:
	var report := hero.mount_bundle(path)
	_check(report.ok, "%s load %s %s" % [id, report.get("error", ""), report.get("audit", {})])
	if not report.ok:
		if report.has("garments"):
			await _check_base(hero, id, path, report.garments)
		return
	_check(report.id == id and report.garments.size() == 7, id + " seven garments")
	_check(("feline_ears" in report.race_traits) == (id == "ranger"), id + " actual ear variant")
	_check(report.fit_matches_reference and report.reference_applicable, id + " Rust to JS fit parity")
	_check(report.pose_matches_reference, id + " Rust to JS pose and drape parity")
	var skeleton := hero.get_node("HeroSkeleton") as Skeleton3D
	_check(skeleton != null and skeleton.get_bone_count() == 25, id + " canonical body and face bones")
	if skeleton == null:
		return
	var segments := skeleton.find_children("*", "MeshInstance3D", true, false)
	_check(segments.size() == report.segment_count, id + " fitted part count")
	var worn := {}
	var protected := {}
	var cape: MeshInstance3D
	var boot: MeshInstance3D
	for mesh: MeshInstance3D in segments:
		var joint := mesh.get_parent() as BoneAttachment3D
		_check(joint != null and joint.bone_idx > 0, id + " exact joint, no root fallback")
		_check(mesh.mesh is ArrayMesh and mesh.mesh.get_surface_count() == 1, id + " real geometry")
		var garment_id: String = mesh.get_meta("garment_id")
		if garment_id.is_empty():
			protected[mesh.get_meta("body_region")] = true
		else:
			worn[garment_id] = true
			if joint != null and joint.bone_name == "foot.R":
				boot = mesh
		if mesh.get_meta("cloth"):
			cape = mesh
	for region: String in ["HEAD", "NECK", "HAND_L", "HAND_R"]:
		_check(protected.has(region), id + " preserved " + region)
	for garment: Dictionary in report.garments:
		_check(worn.has(garment.id), "missing garment geometry " + garment.id)
	var grip := hero.socket_marker("grip.R")
	var foot := hero.socket_marker("footwear.R")
	_check(grip != null and foot != null and boot != null and cape != null, id + " sockets, boot and cape")
	if grip == null or foot == null or boot == null or cape == null:
		hero.unload_bundle()
		return
	var grip_rest := grip.global_position
	var foot_rest := foot.global_position
	var boot_rest := boot.global_transform
	_check(grip_rest.is_equal_approx(Vector3(0.305, 0.87, 0.056)), id + " grip bind in metres")
	var rest_vertices: PackedVector3Array = cape.mesh.surface_get_arrays(0)[Mesh.ARRAY_VERTEX]
	for pose_name: String in ["neutral", "raise", "step", "stride", "neutral"]:
		_check(hero.set_pose(pose_name), id + " pose " + pose_name)
		await process_frame
		_check(report.pose_audits[pose_name].passed, id + " collision audit " + pose_name)
		_check(report.pose_audits[pose_name].maxPenetrationM <= 1e-9, id + " raw contact " + pose_name)
		if pose_name == "raise":
			_check(grip.global_position.distance_to(grip_rest) > 0.1, id + " raised hand grip")
		if pose_name == "step":
			_check(foot.global_position.distance_to(foot_rest) > 0.1, id + " stepping foot")
			_check(not boot.global_transform.is_equal_approx(boot_rest), id + " boot follows foot")
		if pose_name == "neutral":
			_check(grip.global_position.is_equal_approx(grip_rest), id + " grip returns to bind")
		var panels: Array = report.drape.get(pose_name, [])
		_check(panels.size() == 1, id + " single soft sheet " + pose_name)
		if panels.size() == 1:
			_check_drape(cape, panels[0], id + " " + pose_name)
	_check(rest_vertices == cape.mesh.surface_get_arrays(0)[Mesh.ARRAY_VERTEX], id + " no accumulated drift")
	_check(not hero.set_pose("unknown"), id + " rejects unknown pose")
	_check(not hero.mount_bundle("res://project.godot").ok, id + " malformed input")
	_check(not hero.mount_bundle(path, PackedStringArray(["missing"])).ok, id + " invalid omission")
	_check(hero.socket_marker("grip.R") == grip and is_instance_valid(cape), id + " rollback")
	var cape_id: String = cape.get_meta("garment_id")
	var reduced := hero.mount_bundle(path, PackedStringArray([cape_id]))
	_check(reduced.ok, "%s remove cape %s" % [id, reduced.get("error", "")])
	if reduced.ok:
		_check(not reduced.reference_applicable and not reduced.fit_matches_reference, id + " changed fit")
		_check(reduced.garments.size() == 6 and report.occupancy_hash != reduced.occupancy_hash, id + " refit")
		_check(not is_instance_valid(cape) and not is_instance_valid(skeleton), id + " released old scene")
		for mesh in hero.find_children("*", "MeshInstance3D", true, false):
			_check(mesh.get_meta("garment_id") != cape_id, id + " cape removed")
	await _check_base(hero, id, path, report.garments)
	_check(not hero.has_node("HeroSkeleton") and hero.socket_marker("grip.R") == null, id + " unload")
	_check(not is_instance_valid(boot) and not is_instance_valid(grip), id + " no orphan segments")
	print("HeroWardrobe ", id, " cells=", report.cell_count, " hash=", report.occupancy_hash,
		" segments=", report.segment_count, " sockets=", report.socket_ids.size())


func _check_base(hero: Wardrobe, id: String, path: String, garments: Array) -> void:
	var omitted := PackedStringArray()
	for garment: Dictionary in garments:
		omitted.append(garment.id)
	var base := hero.mount_bundle(path, omitted)
	_check(base.ok, "%s remove all %s" % [id, base.get("error", "")])
	if base.ok:
		_check(base.garments.is_empty() and base.drape.neutral.is_empty(), id + " no remaining layers")
		var restored := {}
		for mesh in hero.find_children("*", "MeshInstance3D", true, false):
			_check(mesh.get_meta("garment_id") == "", id + " body mesh only")
			restored[mesh.get_meta("body_region")] = true
		_check(restored.size() == 18, id + " restored body regions")
		var hand := hero.socket_marker("grip.R")
		_check(hand != null, id + " body still has live mounts")
		if hand != null:
			hero.set_pose("neutral")
			var rest := hand.global_position
			hero.set_pose("raise")
			await process_frame
			_check(hand.global_position.distance_to(rest) > 0.1, id + " bare rig hand motion")
		print("HeroWardrobe base ", id, " cells=", base.cell_count, " regions=", restored.size())
	hero.unload_bundle()


func _check_drape(cape: MeshInstance3D, solution: Dictionary, label: String) -> void:
	_check(solution.clearancePassed and solution.guardedCells > 0, label + " cloth clearance")
	var surface := cape.mesh.surface_get_arrays(0)
	var vertices: PackedVector3Array = surface[Mesh.ARRAY_VERTEX]
	var normals: PackedVector3Array = surface[Mesh.ARRAY_NORMAL]
	var indices: PackedInt32Array = surface[Mesh.ARRAY_INDEX]
	var triangle := (vertices[indices[1]] - vertices[indices[0]]).cross(vertices[indices[2]] - vertices[indices[0]])
	_check(triangle.dot(normals[indices[0]]) < 0.0, label + " clockwise front faces")
	_check(surface[Mesh.ARRAY_COLOR].size() == vertices.size(), label + " vertex colors")
	var pin := false
	var hem := false
	var max_error := 0.0
	for v in vertices:
		pin = pin or is_equal_approx(v.y, solution.pinYM)
		hem = hem or is_equal_approx(v.y, solution.hemYM)
		var fraction := clampf((solution.pinYM - v.y) / (solution.pinYM - solution.hemYM), 0.0, 1.0)
		var bind_z: float = v.z + solution.travelM * fraction
		max_error = maxf(max_error, absf(bind_z - snappedf(bind_z, 0.01)))
	_check(pin and hem and max_error < 0.00001, label + " pinned edge and solved hem on real mesh")
