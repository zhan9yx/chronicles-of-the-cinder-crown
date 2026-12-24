extends SceneTree

## Run node scripts/export/round5-armor.mjs before this headless test.
const Armor := preload("res://scripts/seed_forged_armor.gd")
const Rig := preload("res://scripts/avatar_rig.gd")
var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(value: bool, message: String) -> void:
	if not value:
		failures += 1
		printerr("FAIL ", message)


func _anchors(skeleton: Skeleton3D) -> Array[BoneAttachment3D]:
	var out: Array[BoneAttachment3D] = []
	for child in skeleton.get_children():
		if child is BoneAttachment3D and child.get_meta("wardrobe_sync_managed", false):
			out.append(child)
	return out


func _check_rollback(armor: Armor, hero: Node3D, skeleton: Skeleton3D) -> void:
	# Exercise equip() on a disposable one-segment GLB, never a production sidecar.
	var id := "r6_armor_fixture_%d_%d" % [OS.get_process_id(), Time.get_ticks_usec()]
	var path := "res://assets/catalog/%s.armor.json" % id
	if FileAccess.file_exists(path):
		_check(false, "fixture path collision")
		return
	var source := Node3D.new()
	var segment := MeshInstance3D.new()
	segment.name = "Segment0"
	segment.mesh = BoxMesh.new()
	source.add_child(segment)
	var document := GLTFDocument.new()
	var state := GLTFState.new()
	var err := document.append_from_scene(source, state)
	var raw := document.generate_buffer(state) if err == OK else PackedByteArray()
	source.free()
	if raw.is_empty():
		_check(false, "could not build synthetic armor")
		return
	var data := {
		"id": id, "version": 1, "cage": "body_cage_8head_v1", "bytes": raw.size(),
		"glbGzip": Marshalls.raw_to_base64(raw.compress(FileAccess.COMPRESSION_GZIP)),
	}
	var first := {"node": "Segment0", "bone": "chest"}
	var cases := {
		"no_wearable_parts": [],
		"invalid_armor_part": [first, null],
		"invalid_armor_binding": [first, {"node": "Segment1", "bone": "chest"}],
		"missing_armor_segment": [first, {"node": "Segment1", "bone": "head"}],
	}
	var before := _anchors(skeleton)
	_check(not before.is_empty(), "rollback needs equipped armor")
	var meshes := before.map(func(a): return a.get_child(0).mesh)
	for reason: String in cases:
		data.parts = cases[reason]
		var file := FileAccess.open(path, FileAccess.WRITE)
		if file == null:
			_check(false, "cannot write fixture " + path)
			return
		file.store_string(JSON.stringify(data))
		file.close()
		var result := armor.equip(id, hero)
		_check(DirAccess.remove_absolute(ProjectSettings.globalize_path(path)) == OK, "remove fixture")
		_check(not result.ok and result.reason == reason, "expected %s, got %s" % [reason, result.reason])
		var active := _anchors(skeleton)
		_check(result.part_count == before.size() and active == before, reason + " changed anchors")
		_check(active.map(func(a): return a.get_child(0).mesh) == meshes, reason + " changed meshes")
		print("Forged armor rollback expected=%s actual=%s retained=%d" % [reason, result.reason, active.size()])


func _run() -> void:
	var hero := Node3D.new()
	root.add_child(hero)
	var rig := Rig.new()
	rig.name = "HeroAvatarRigV2"
	hero.add_child(rig)
	rig.initialize_rig_v2("standard")
	var skeleton: Skeleton3D = rig.skeleton
	var armor := Armor.new()
	root.add_child(armor)
	var registry: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/full_catalog_registry.json"))
	var equipped := 0
	var rejected := 0
	var count := 0
	var expected_count := 0
	var seen := {}
	for entry: Dictionary in registry.entries:
		var pack := str(entry.packId)
		if entry.category != "garment" or not ("_mh_" in pack or "c9_deepwell" in pack):
			continue
		var id := str(entry.id)
		_check(not seen.has(id), "duplicate armor " + id)
		seen[id] = true
		var path := "res://assets/catalog/%s.armor.json" % id
		var bake: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
		if not bake is Dictionary or bake.get("id") != id or bake.get("slot") != entry.slot \
				or not bake.get("parts") is Array or bake.parts.is_empty():
			_check(false, "missing or invalid armor bake " + id)
			rejected += 1
			continue
		var parts: Array = bake.parts
		expected_count += parts.size()
		var result := armor.equip(id, hero)
		var active := _anchors(skeleton)
		if not result.ok:
			_check(false, id + " " + result.reason)
			rejected += 1
			continue
		_check(active.size() == parts.size() and result.part_count == parts.size(), id + " count")
		var bones := {}
		for anchor in active:
			var bone := anchor.get_bone_idx()
			_check(bone >= 0 and not bones.has(bone), id + " bone")
			var mesh := anchor.get_child(0) as MeshInstance3D
			_check(mesh.mesh is ArrayMesh and mesh.mesh.get_surface_count() > 0, id + " real geometry")
			var bind := skeleton.get_bone_global_rest(bone) * mesh.transform * mesh.get_aabb()
			bones[bone] = bind
			if entry.slot == "headwear_hat":
				# Horns extend above the head. The head.crown socket must still fall inside the helmet.
				_check(anchor.bone_name == &"head" and bind.has_point(Vector3(0, 1.79, -0.022)),
						id + " head.crown attachment")
			else:
				_check(bind.position.y >= -0.01 and bind.end.y <= 1.81, id + " absolute bind height")
			if str(anchor.bone_name).ends_with(".L"):
				_check(bind.get_center().x < 0, id + " left side")
			if str(anchor.bone_name).ends_with(".R"):
				_check(bind.get_center().x > 0, id + " right side")
		for part: Dictionary in parts:
			var bone := skeleton.find_bone(part.bone)
			if not bones.has(bone) or not part.has("bindY"):
				_check(false, id + " missing bone or bind bounds " + part.bone)
				continue
			var bind: AABB = bones[bone]
			_check(is_equal_approx(bind.position.y, part.bindY[0]) and is_equal_approx(bind.end.y, part.bindY[1]),
					"%s %s bind height %s..%s expected %s" % [id, part.bone, bind.position.y, bind.end.y, part.bindY])
		print("Forged armor %s mounted=%d expected=%d" % [id, active.size(), parts.size()])
		equipped += 1
		count += active.size()
	_check(seen.size() == 32 and equipped == 32 and rejected == 0, "forged roster")
	_check(count == expected_count, "forged parts %d expected %d" % [count, expected_count])
	_check(not armor.equip("../invalid", hero).ok, "reject path separators")
	armor.set_first_person(true)
	var redscale := armor.equip("c6_mhg_arm_redscale_cuirass", rig)
	_check(redscale.ok and redscale.part_count == 9, "redscale nine bones")
	_check_rollback(armor, hero, skeleton)
	for anchor in _anchors(skeleton):
		_check(not anchor.is_visible_in_tree(), "first person visibility")
	armor.set_first_person(false)
	await process_frame
	var wrist: BoneAttachment3D
	for anchor in _anchors(skeleton):
		_check(anchor.is_visible_in_tree(), "third person visibility")
		if anchor.bone_name == &"forearm.L":
			wrist = anchor
	_check(wrist != null, "left gauntlet")
	if wrist:
		var previous := wrist.global_transform
		skeleton.set_bone_pose_rotation(wrist.get_bone_idx(), Quaternion(Vector3.RIGHT, 0.45))
		await process_frame
		await process_frame
		_check(not wrist.global_transform.is_equal_approx(previous), "live forearm articulation")
	_check(armor.equip("", hero).ok and _anchors(skeleton).is_empty(), "unequip")
	_check(armor.equip("c6_mhg_arm_prism_greaves", hero).ok, "re-equip after unequip")
	armor.free()
	_check(_anchors(skeleton).is_empty(), "controller cleanup")
	hero.free()
	print("Forged armor equipped=%d unavailable=%d parts=%d failures=%d" % [equipped, rejected, count, failures])
	quit(1 if failures else 0)
