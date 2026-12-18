class_name WearableFitter
extends Node

## Wearable attachment and secondary cloth/cloak motion fitter.
## Attaches garments and equipment to BoneAttachment3D on a target Skeleton3D
## (or procedural fallback anchors) and integrates damped velocity/wind swing
## with capsule anti-clipping constraints.

const SLOT_BONE_CANDIDATES: Dictionary = {
	"head": ["head", "Head", "neck_0"],
	"helmet": ["head", "Head", "neck_0"],
	"cape": ["torso", "chest", "Chest", "spine_upper", "spine", "neck_0"],
	"cloak": ["torso", "chest", "Chest", "spine_upper", "spine", "neck_0"],
	"back": ["torso", "chest", "Chest", "spine_upper", "spine"],
	"torso": ["torso", "chest", "Chest", "spine"],
	"chest": ["torso", "chest", "Chest", "spine"],
	"skirt": ["pelvis", "Pelvis", "hips", "Hips", "root"],
	"waist": ["pelvis", "Pelvis", "hips", "Hips", "root"],
	"belt": ["pelvis", "Pelvis", "hips", "Hips", "root"],
	"shoulder_l": ["shoulder_L", "arm_L_upper", "leg_FL_upper", "torso"],
	"shoulder_r": ["shoulder_R", "arm_R_upper", "leg_FR_upper", "torso"],
	"hand_l": ["hand_L", "paw_FL", "arm_L_lower", "torso"],
	"hand_r": ["hand_R", "paw_FR", "arm_R_lower", "torso"],
}

const SLOT_FALLBACK_OFFSETS: Dictionary = {
	"head": Vector3(0.0, 1.55, 0.0),
	"helmet": Vector3(0.0, 1.55, 0.0),
	"cape": Vector3(0.0, 1.32, -0.14),
	"cloak": Vector3(0.0, 1.32, -0.14),
	"back": Vector3(0.0, 1.18, -0.16),
	"torso": Vector3(0.0, 1.10, 0.0),
	"chest": Vector3(0.0, 1.18, 0.0),
	"skirt": Vector3(0.0, 0.85, 0.0),
	"waist": Vector3(0.0, 0.90, 0.0),
	"belt": Vector3(0.0, 0.90, 0.0),
	"shoulder_l": Vector3(-0.26, 1.34, 0.0),
	"shoulder_r": Vector3(0.26, 1.34, 0.0),
	"hand_l": Vector3(-0.38, 0.92, 0.14),
	"hand_r": Vector3(0.38, 0.92, 0.14),
}

const CLOTH_SLOTS: Array = [
	"cape",
	"cloak",
	"skirt",
	"sash",
	"scarf",
	"banner",
]

var _fitted_entries: Array[Dictionary] = []


func fit_wearable(
	target_root: Node3D,
	slot: String,
	wearable_node: Node3D,
	body_radius: float = 0.28
) -> Node3D:
	if target_root == null or wearable_node == null:
		return null

	unfit_wearable(wearable_node)

	var norm_slot: String = slot.strip_edges().to_lower()
	if norm_slot.is_empty():
		norm_slot = "torso"
	var clamped_radius: float = clampf(body_radius, 0.08, 1.50)

	var skeleton: Skeleton3D = _find_skeleton(target_root)
	var anchor: Node3D = null
	var used_bone: String = ""

	if skeleton != null:
		var bone_idx: int = _resolve_bone_index(skeleton, norm_slot)
		if bone_idx >= 0:
			used_bone = skeleton.get_bone_name(bone_idx)
			var bone_att: BoneAttachment3D = BoneAttachment3D.new()
			bone_att.name = "WearableBone_%s" % norm_slot
			bone_att.bone_name = used_bone
			skeleton.add_child(bone_att)
			anchor = bone_att

	if anchor == null:
		var proc_anchor: Node3D = Node3D.new()
		proc_anchor.name = "WearableAnchor_%s" % norm_slot
		var offset_raw: Variant = SLOT_FALLBACK_OFFSETS.get(norm_slot, Vector3(0.0, 1.0, 0.0))
		var offset_vec: Vector3 = offset_raw as Vector3 if offset_raw is Vector3 else Vector3(0.0, 1.0, 0.0)
		proc_anchor.position = offset_vec
		target_root.add_child(proc_anchor)
		anchor = proc_anchor

	if wearable_node.get_parent() != null:
		wearable_node.get_parent().remove_child(wearable_node)
	anchor.add_child(wearable_node)

	var is_cloth: bool = CLOTH_SLOTS.has(norm_slot)
	var rest_pos: Vector3 = wearable_node.position
	if is_cloth and (norm_slot == "cape" or norm_slot == "cloak"):
		var min_back_z: float = -maxf(clamped_radius * 0.55, 0.10)
		if rest_pos.z > min_back_z:
			rest_pos.z = min_back_z
			wearable_node.position = rest_pos

	var entry: Dictionary = {
		"target_root": target_root,
		"anchor": anchor,
		"wearable": wearable_node,
		"slot": norm_slot,
		"bone_name": used_bone,
		"body_radius": clamped_radius,
		"is_cloth": is_cloth,
		"rest_position": rest_pos,
		"rest_rotation": wearable_node.rotation,
		"swing_angles": Vector2.ZERO,
		"swing_velocity": Vector2.ZERO,
		"stiffness": 22.0 if is_cloth else 48.0,
		"damping": 5.5 if is_cloth else 9.0,
		"clearance_offset": 0.0,
	}
	_fitted_entries.append(entry)
	return anchor


func unfit_wearable(wearable_node: Node3D) -> void:
	if wearable_node == null:
		return
	var kept: Array[Dictionary] = []
	for entry: Dictionary in _fitted_entries:
		var w_obj: Variant = entry["wearable"]
		if w_obj == wearable_node:
			var anchor_obj: Variant = entry["anchor"]
			if wearable_node.get_parent() == anchor_obj and is_instance_valid(wearable_node):
				wearable_node.get_parent().remove_child(wearable_node)
			if anchor_obj != null and is_instance_valid(anchor_obj):
				(anchor_obj as Node).queue_free()
		else:
			kept.append(entry)
	_fitted_entries = kept


func step_secondary_motion(delta: float, velocity: Vector3, wind: Vector3) -> void:
	var dt: float = clampf(delta, 0.0, 0.05)
	if dt <= 0.0 or _fitted_entries.is_empty():
		return

	var valid_entries: Array[Dictionary] = []
	var relative_air: Vector3 = wind - velocity

	for entry: Dictionary in _fitted_entries:
		var w_obj: Variant = entry["wearable"]
		var root_obj: Variant = entry["target_root"]
		if w_obj == null or not is_instance_valid(w_obj):
			continue
		var wearable: Node3D = w_obj as Node3D
		if wearable == null:
			continue

		var local_air: Vector3 = relative_air
		if root_obj != null and is_instance_valid(root_obj) and root_obj is Node3D:
			var t_root: Node3D = root_obj as Node3D
			var basis_inv: Basis = t_root.global_transform.basis.inverse() if t_root.is_inside_tree() else t_root.transform.basis.inverse()
			local_air = basis_inv * relative_air

		var is_cloth: bool = bool(entry["is_cloth"])
		var gain: float = 0.095 if is_cloth else 0.025
		var target_pitch: float = clampf(-local_air.z * gain, -0.35, 1.05)
		var target_roll: float = clampf(local_air.x * gain * 0.85, -0.65, 0.65)

		var angles: Vector2 = entry["swing_angles"] as Vector2
		var ang_vel: Vector2 = entry["swing_velocity"] as Vector2
		var stiffness: float = float(entry["stiffness"])
		var damping: float = float(entry["damping"])

		var accel_x: float = (target_pitch - angles.x) * stiffness - ang_vel.x * damping
		var accel_y: float = (target_roll - angles.y) * stiffness - ang_vel.y * damping
		ang_vel.x += accel_x * dt
		ang_vel.y += accel_y * dt
		angles.x += ang_vel.x * dt
		angles.y += ang_vel.y * dt

		# Built-in capsule anti-clipping clamp against body_radius
		var radius: float = float(entry["body_radius"])
		var slot_name: String = str(entry["slot"])
		var min_pitch: float = 0.04 + radius * 0.22
		if slot_name == "cape" or slot_name == "cloak":
			if angles.x < min_pitch:
				angles.x = min_pitch
				if ang_vel.x < 0.0:
					ang_vel.x = 0.0
			angles.x = minf(angles.x, 1.15)
			angles.y = clampf(angles.y, -0.58, 0.58)
		elif slot_name == "skirt":
			var skirt_flare: float = radius * 0.18
			angles.x = clampf(angles.x, -0.32 + skirt_flare, 0.65)
			angles.y = clampf(angles.y, -0.45, 0.45)
		else:
			angles.x = clampf(angles.x, -0.25, 0.25)
			angles.y = clampf(angles.y, -0.25, 0.25)

		entry["swing_angles"] = angles
		entry["swing_velocity"] = ang_vel

		var rest_rot: Vector3 = entry["rest_rotation"] as Vector3
		var rest_pos: Vector3 = entry["rest_position"] as Vector3
		wearable.rotation = rest_rot + Vector3(angles.x, 0.0, angles.y)

		var radial_clearance: float = 0.0
		if is_cloth:
			radial_clearance = maxf(0.0, (radius * 0.16) * (1.0 - clampf(angles.x, 0.0, 1.0)))
			wearable.position = rest_pos + Vector3(0.0, 0.0, -radial_clearance)
		entry["clearance_offset"] = radial_clearance

		valid_entries.append(entry)

	_fitted_entries = valid_entries


func get_fitted_count() -> int:
	return _fitted_entries.size()


func get_wearable_state(wearable_node: Node3D) -> Dictionary:
	for entry: Dictionary in _fitted_entries:
		if entry["wearable"] == wearable_node:
			var angles: Vector2 = entry["swing_angles"] as Vector2
			return {
				"slot": str(entry["slot"]),
				"bone_name": str(entry["bone_name"]),
				"body_radius": float(entry["body_radius"]),
				"is_cloth": bool(entry["is_cloth"]),
				"swing_pitch": angles.x,
				"swing_roll": angles.y,
				"clearance_offset": float(entry["clearance_offset"]),
			}
	return {}


func _find_skeleton(node: Node) -> Skeleton3D:
	if node is Skeleton3D:
		return node as Skeleton3D
	for child: Node in node.get_children():
		var found: Skeleton3D = _find_skeleton(child)
		if found != null:
			return found
	return null


func _resolve_bone_index(skeleton: Skeleton3D, norm_slot: String) -> int:
	var candidates_raw: Variant = SLOT_BONE_CANDIDATES.get(norm_slot, ["torso", "pelvis", "root"])
	var candidates: Array = candidates_raw as Array if candidates_raw is Array else []
	for cand_raw: Variant in candidates:
		var cand: String = str(cand_raw)
		var idx: int = skeleton.find_bone(cand)
		if idx >= 0:
			return idx
	var exact_idx: int = skeleton.find_bone(norm_slot)
	if exact_idx >= 0:
		return exact_idx
	if skeleton.get_bone_count() > 0:
		return 0
	return -1
