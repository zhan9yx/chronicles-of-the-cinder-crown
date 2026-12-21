extends SceneTree

const WearableFitterScript := preload("res://scripts/wearable_fitter.gd")

const HERO_BODY_25_BONES: Array = [
	["root", -1, Vector3(0.0, 0.0, 0.0)],
	["pelvis", 0, Vector3(0.0, 0.90, 0.0)],
	["spine", 1, Vector3(0.0, 0.14, 0.0)],
	["chest", 2, Vector3(0.0, 0.22, 0.0)],
	["neck", 3, Vector3(0.0, 0.20, 0.0)],
	["head", 4, Vector3(0.0, 0.14, 0.0)],
	["jaw", 5, Vector3(0.0, -0.04, 0.06)],
	["eyelid_L", 5, Vector3(-0.04, 0.04, 0.09)],
	["eyelid_R", 5, Vector3(0.04, 0.04, 0.09)],
	["brow_L", 5, Vector3(-0.04, 0.07, 0.09)],
	["brow_R", 5, Vector3(0.04, 0.07, 0.09)],
	["shoulder_L", 3, Vector3(-0.16, 0.14, 0.0)],
	["shoulder_R", 3, Vector3(0.16, 0.14, 0.0)],
	["upper_arm_L", 11, Vector3(-0.08, -0.02, 0.0)],
	["upper_arm_R", 12, Vector3(0.08, -0.02, 0.0)],
	["forearm_L", 13, Vector3(0.0, -0.26, 0.0)],
	["forearm_R", 14, Vector3(0.0, -0.26, 0.0)],
	["hand_L", 15, Vector3(0.0, -0.24, 0.0)],
	["hand_R", 16, Vector3(0.0, -0.24, 0.0)],
	["thigh_L", 1, Vector3(-0.10, -0.06, 0.0)],
	["thigh_R", 1, Vector3(0.10, -0.06, 0.0)],
	["shin_L", 19, Vector3(0.0, -0.40, 0.0)],
	["shin_R", 20, Vector3(0.0, -0.40, 0.0)],
	["foot_L", 21, Vector3(0.0, -0.38, 0.04)],
	["foot_R", 22, Vector3(0.0, -0.38, 0.04)],
]

const RACE_16_BONES: Array = [
	["root", -1, Vector3(0.0, 0.0, 0.0)],
	["pelvis", 0, Vector3(0.0, 0.88, 0.0)],
	["torso", 1, Vector3(0.0, 0.28, 0.0)],
	["neck_0", 2, Vector3(0.0, 0.24, 0.0)],
	["head", 3, Vector3(0.0, 0.14, 0.0)],
	["jaw", 4, Vector3(0.0, -0.04, 0.06)],
	["arm_L_upper", 2, Vector3(-0.22, 0.18, 0.0)],
	["arm_L_lower", 6, Vector3(0.0, -0.28, 0.0)],
	["arm_R_upper", 2, Vector3(0.22, 0.18, 0.0)],
	["arm_R_lower", 8, Vector3(0.0, -0.28, 0.0)],
	["leg_L_upper", 1, Vector3(-0.10, -0.06, 0.0)],
	["leg_L_lower", 10, Vector3(0.0, -0.40, 0.0)],
	["foot_L", 11, Vector3(0.0, -0.38, 0.04)],
	["leg_R_upper", 1, Vector3(0.10, -0.06, 0.0)],
	["leg_R_lower", 13, Vector3(0.0, -0.40, 0.0)],
	["foot_R", 14, Vector3(0.0, -0.38, 0.04)],
]

var _failures: Array[String] = []


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)
		push_error("FAIL: %s" % msg)


func _build_rig(rig_name: String, bones_spec: Array) -> Node3D:
	var root := Node3D.new()
	root.name = rig_name
	var skel := Skeleton3D.new()
	skel.name = "Skeleton3D"
	for entry_raw: Variant in bones_spec:
		var entry: Array = entry_raw as Array
		var bname: String = str(entry[0])
		var parent_idx: int = int(entry[1])
		var offset: Vector3 = entry[2] as Vector3
		var idx: int = skel.add_bone(bname)
		if parent_idx >= 0:
			skel.set_bone_parent(idx, parent_idx)
		skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, offset))
	root.add_child(skel)
	return root


func _verify_rig_slots(rig_label: String, bones_spec: Array, expected_map: Dictionary) -> int:
	var actor := _build_rig(rig_label, bones_spec)
	var fitter: Node = WearableFitterScript.new()
	var checked: int = 0
	var created_wearables: Array[Node3D] = []

	for slot_raw: Variant in expected_map.keys():
		var slot: String = str(slot_raw)
		var expected_bone: String = str(expected_map[slot_raw])
		var wearable := Node3D.new()
		wearable.name = "Garment_%s_%d" % [slot.replace(".", "_"), checked]
		created_wearables.append(wearable)
		var anchor: Node3D = fitter.call("fit_wearable", actor, slot, wearable, 0.24)
		_assert(anchor != null and anchor is BoneAttachment3D, "%s slot '%s' must attach to BoneAttachment3D" % [rig_label, slot])
		if anchor is BoneAttachment3D:
			var got_bone: String = (anchor as BoneAttachment3D).bone_name
			_assert(got_bone != "root", "%s slot '%s' fell back to bone 0 ('root')!" % [rig_label, slot])
			_assert(
				got_bone == expected_bone,
				"%s slot '%s' expected bone '%s', got '%s'" % [rig_label, slot, expected_bone, got_bone]
			)
		var state: Dictionary = fitter.call("get_wearable_state", wearable)
		_assert(str(state.get("bone_name", "")) == expected_bone, "%s state bone_name mismatch for '%s'" % [rig_label, slot])
		checked += 1

	# Clean up all wearables and actor without leaking any nodes.
	for w: Node3D in created_wearables:
		fitter.call("unfit_wearable", w)
		w.free()
	var skel: Skeleton3D = actor.get_node("Skeleton3D") as Skeleton3D
	if skel != null:
		for child: Node in skel.get_children():
			skel.remove_child(child)
			child.free()
	fitter.free()
	actor.free()
	return checked


func _verify_segmented_hero_body_garment() -> int:
	var checked: int = 0
	var expected_segments: Dictionary = {
		"pelvis": "pelvis",
		"spine": "spine",
		"chest": "chest",
		"shoulder_L": "shoulder_L",
		"shoulder_R": "shoulder_R",
		"upper_arm_L": "upper_arm_L",
		"upper_arm_R": "upper_arm_R",
		"forearm_L": "forearm_L",
		"forearm_R": "forearm_R",
		"hand_L": "hand_L",
		"hand_R": "hand_R",
		"thigh_L": "thigh_L",
		"thigh_R": "thigh_R",
		"shin_L": "shin_L",
		"shin_R": "shin_R",
		"foot_L": "foot_L",
		"foot_R": "foot_R",
	}
	for archetype: String in ["petite", "standard", "stout"]:
		var actor := _build_rig("HeroBody25_%s" % archetype, HERO_BODY_25_BONES)
		var fitter: Node = WearableFitterScript.new()
		var seg_nodes: Dictionary = {}
		for slot_key: String in expected_segments.keys():
			var seg := Node3D.new()
			seg.name = "Seg_%s" % slot_key
			seg_nodes[slot_key] = seg
		var fit_res: Dictionary = fitter.call("fit_segmented_voxel_garment", actor, archetype, seg_nodes, ["TORSO", "LEGS"], 0.020)
		_assert(bool(fit_res.get("ok", false)), "fit_segmented_voxel_garment failed for %s: %s" % [archetype, str(fit_res)])
		_assert(int(fit_res.get("attached_segments", 0)) == expected_segments.size(), "attached_segments count mismatch for %s" % archetype)
		for slot_key: String in expected_segments.keys():
			var seg_node: Node3D = seg_nodes[slot_key] as Node3D
			var st: Dictionary = fitter.call("get_wearable_state", seg_node)
			var got_bone: String = str(st.get("bone_name", ""))
			var exp_bone: String = str(expected_segments[slot_key])
			_assert(got_bone == exp_bone, "segmented %s slot '%s' expected '%s', got '%s'" % [archetype, slot_key, exp_bone, got_bone])
			_assert(got_bone != "root", "segmented %s slot '%s' fell back to root" % [archetype, slot_key])
			checked += 1
		for slot_key: String in expected_segments.keys():
			var seg_node: Node3D = seg_nodes[slot_key] as Node3D
			fitter.call("unfit_wearable", seg_node)
			seg_node.free()
		var skel: Skeleton3D = actor.get_node("Skeleton3D") as Skeleton3D
		if skel != null:
			for child: Node in skel.get_children():
				skel.remove_child(child)
				child.free()
		fitter.free()
		actor.free()
	return checked


func _initialize() -> void:
	var hero_25_expected: Dictionary = {
		"head": "head",
		"helmet": "head",
		"head_crown": "head",
		"head_face": "head",
		"jaw": "jaw",
		"neck": "neck",
		"scarf": "neck",
		"cape": "chest",
		"cloak": "chest",
		"back": "chest",
		"banner": "chest",
		"chest": "chest",
		"torso": "chest",
		"spine": "spine",
		"pelvis": "pelvis",
		"skirt": "pelvis",
		"waist": "pelvis",
		"belt": "pelvis",
		"sash": "pelvis",
		"shoulder_l": "shoulder_L",
		"shoulder_r": "shoulder_R",
		"shoulder.L": "shoulder_L",
		"SHOULDER_R": "shoulder_R",
		"upper_arm_l": "upper_arm_L",
		"upper_arm_r": "upper_arm_R",
		"upperArm.L": "upper_arm_L",
		"upperArm.R": "upper_arm_R",
		"arm_L_upper": "upper_arm_L",
		"arm_R_upper": "upper_arm_R",
		"forearm_l": "forearm_L",
		"forearm_r": "forearm_R",
		"forearm.L": "forearm_L",
		"arm_L_lower": "forearm_L",
		"arm_R_lower": "forearm_R",
		"hand_l": "hand_L",
		"hand_r": "hand_R",
		"hand.L": "hand_L",
		"thigh_l": "thigh_L",
		"thigh_r": "thigh_R",
		"thigh.L": "thigh_L",
		"THIGH_R": "thigh_R",
		"leg_L_upper": "thigh_L",
		"leg_R_upper": "thigh_R",
		"shin_l": "shin_L",
		"shin_r": "shin_R",
		"shin.L": "shin_L",
		"leg_L_lower": "shin_L",
		"leg_R_lower": "shin_R",
		"foot_l": "foot_L",
		"foot_r": "foot_R",
		"foot.R": "foot_R",
	}

	var race_16_expected: Dictionary = {
		"head": "head",
		"helmet": "head",
		"jaw": "jaw",
		"neck": "neck_0",
		"scarf": "neck_0",
		"cape": "torso",
		"cloak": "torso",
		"back": "torso",
		"torso": "torso",
		"chest": "torso",
		"spine": "torso",
		"pelvis": "pelvis",
		"skirt": "pelvis",
		"waist": "pelvis",
		"belt": "pelvis",
		"shoulder_l": "arm_L_upper",
		"shoulder_r": "arm_R_upper",
		"upper_arm_l": "arm_L_upper",
		"upper_arm_r": "arm_R_upper",
		"upperArm.L": "arm_L_upper",
		"arm_L_upper": "arm_L_upper",
		"forearm_l": "arm_L_lower",
		"forearm_r": "arm_R_lower",
		"forearm.R": "arm_R_lower",
		"arm_R_lower": "arm_R_lower",
		"hand_l": "arm_L_lower",
		"hand_r": "arm_R_lower",
		"thigh_l": "leg_L_upper",
		"thigh_r": "leg_R_upper",
		"thigh.L": "leg_L_upper",
		"shin_l": "leg_L_lower",
		"shin_r": "leg_R_lower",
		"shin.R": "leg_R_lower",
		"foot_l": "foot_L",
		"foot_r": "foot_R",
	}

	var hero_checked: int = _verify_rig_slots("HeroBody25", HERO_BODY_25_BONES, hero_25_expected)
	var race_checked: int = _verify_rig_slots("Race16", RACE_16_BONES, race_16_expected)
	var seg_checked: int = _verify_segmented_hero_body_garment()

	if _failures.is_empty():
		print("PASS wp_wearable_fitter_bones_check: hero25=%d race16=%d segmented=%d (total=%d, 0 root fallbacks)" % [
			hero_checked,
			race_checked,
			seg_checked,
			hero_checked + race_checked + seg_checked,
		])
		quit(0)
	else:
		print("FAIL wp_wearable_fitter_bones_check: %d failures" % _failures.size())
		quit(1)
