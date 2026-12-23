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
	for entry: Dictionary in registry.entries:
		var pack := str(entry.packId)
		if entry.category != "garment" or not ("_mh_" in pack or "c9_deepwell" in pack):
			continue
		var id := str(entry.id)
		var old := _anchors(skeleton)
		var result := armor.equip(id, hero)
		var active := _anchors(skeleton)
		if not result.ok:
			_check(result.reason == "no_wearable_parts", id + " " + result.reason)
			_check(old == active, "failed swap disturbed current garment")
			rejected += 1
			continue
		_check(active.size() == result.part_count and not active.is_empty(), id + " count")
		var bones := {}
		for anchor in active:
			var bone := anchor.get_bone_idx()
			_check(bone >= 0 and not bones.has(bone), id + " bone")
			bones[bone] = true
			var mesh := anchor.get_child(0) as MeshInstance3D
			_check(mesh.mesh is ArrayMesh and mesh.mesh.get_surface_count() > 0, id + " real geometry")
			var bind := skeleton.get_bone_global_rest(bone) * mesh.transform * mesh.get_aabb()
			_check(bind.position.y >= -0.01 and bind.end.y <= 1.81, id + " absolute bind height")
			if str(anchor.bone_name).ends_with(".L"):
				_check(bind.get_center().x < 0, id + " left side")
			if str(anchor.bone_name).ends_with(".R"):
				_check(bind.get_center().x > 0, id + " right side")
		equipped += 1
		count += active.size()
	_check(equipped == 27 and rejected == 5 and count == 131, "forged roster")
	_check(not armor.equip("../invalid", hero).ok, "reject path separators")
	armor.set_first_person(true)
	_check(armor.equip("c6_mhg_arm_redscale_cuirass", rig).part_count == 9, "redscale nine bones")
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
	armor.equip("c6_mhg_arm_prism_greaves", hero)
	armor.free()
	_check(_anchors(skeleton).is_empty(), "controller cleanup")
	hero.free()
	print("Forged armor equipped=%d unavailable=%d parts=%d failures=%d" % [equipped, rejected, count, failures])
	quit(1 if failures else 0)
