class_name WearableFitter
extends Node

## Wearable attachment and secondary cloth/cloak motion fitter.
## Attaches garments and equipment to BoneAttachment3D on a target Skeleton3D
## (or procedural fallback anchors) and integrates damped velocity/wind swing
## with capsule anti-clipping constraints.
##
## Compatible with AvatarRig (20-bone dot-camelCase), hero_body_* (25-bone
## snake_case), Race16 (16-bone), and fp_first_person_arms_hands (11-bone
## bilateral foreground arm/hand rig in dot-case or snake_case) with 0 root
## bone fallbacks.

signal on_outfit_changed(summary: Dictionary)

const SLOT_BONE_CANDIDATES: Dictionary = {
	"head": ["head", "Head", "mixamorig:Head", "neck", "neck_0"],
	"head_crown": ["head", "Head", "mixamorig:Head", "neck", "neck_0"],
	"head_face": ["head", "Head", "mixamorig:Head", "jaw", "neck", "neck_0"],
	"helmet": ["head", "Head", "mixamorig:Head", "neck", "neck_0"],
	"jaw": ["jaw", "Jaw", "head", "Head"],
	"neck": ["neck", "Neck", "neck_0", "mixamorig:Neck", "chest", "torso", "spine"],
	"scarf": ["neck", "Neck", "neck_0", "mixamorig:Neck", "chest", "torso", "spine"],
	"cape": ["chest", "Chest", "torso", "Torso", "spine_upper", "Spine2", "spine", "Spine", "neck", "neck_0"],
	"cloak": ["chest", "Chest", "torso", "Torso", "spine_upper", "Spine2", "spine", "Spine", "neck", "neck_0"],
	"mantle": ["chest", "Chest", "torso", "Torso", "spine_upper", "Spine2", "spine", "Spine", "neck", "neck_0"],
	"back": ["chest", "Chest", "torso", "Torso", "spine_upper", "Spine2", "spine", "Spine"],
	"banner": ["chest", "Chest", "torso", "Torso", "spine_upper", "Spine2", "spine", "Spine", "neck", "neck_0"],
	"torso": ["torso", "Torso", "chest", "Chest", "Spine2", "spine", "Spine", "Spine1"],
	"chest": ["chest", "Chest", "Spine2", "torso", "Torso", "spine", "Spine"],
	"coat": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"surcoat": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"tunic": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"vest": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"armor": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"chestplate": ["chest", "Chest", "torso", "Torso", "Spine2", "spine", "Spine"],
	"spine": ["spine", "Spine", "Spine1", "torso", "Torso", "chest", "Chest", "pelvis"],
	"pelvis": ["pelvis", "Pelvis", "hips", "Hips", "mixamorig:Hips", "spine", "torso"],
	"skirt": ["pelvis", "Pelvis", "hips", "Hips", "mixamorig:Hips", "spine", "torso"],
	"waist": ["pelvis", "Pelvis", "hips", "Hips", "mixamorig:Hips", "spine", "torso"],
	"belt": ["pelvis", "Pelvis", "hips", "Hips", "mixamorig:Hips", "spine", "torso"],
	"sash": ["pelvis", "Pelvis", "hips", "Hips", "mixamorig:Hips", "spine", "torso"],
	"shoulder_l": ["shoulder_L", "shoulder.L", "LeftShoulder", "mixamorig:LeftShoulder", "upper_arm_L", "upperArm.L", "arm_L_upper", "LeftArm", "chest", "torso", "spine", "forearm_L", "forearm.L"],
	"shoulder_r": ["shoulder_R", "shoulder.R", "RightShoulder", "mixamorig:RightShoulder", "upper_arm_R", "upperArm.R", "arm_R_upper", "RightArm", "chest", "torso", "spine", "forearm_R", "forearm.R"],
	"upper_arm_l": ["upper_arm_L", "upperArm.L", "arm_L_upper", "LeftArm", "mixamorig:LeftArm", "shoulder_L", "shoulder.L", "chest", "torso", "spine", "forearm_L", "forearm.L"],
	"upper_arm_r": ["upper_arm_R", "upperArm.R", "arm_R_upper", "RightArm", "mixamorig:RightArm", "shoulder_R", "shoulder.R", "chest", "torso", "spine", "forearm_R", "forearm.R"],
	"arm_l_upper": ["upper_arm_L", "arm_L_upper", "upperArm.L", "LeftArm", "mixamorig:LeftArm", "shoulder_L", "shoulder.L", "chest", "torso", "spine", "forearm_L", "forearm.L"],
	"arm_r_upper": ["upper_arm_R", "arm_R_upper", "upperArm.R", "RightArm", "mixamorig:RightArm", "shoulder_R", "shoulder.R", "chest", "torso", "spine", "forearm_R", "forearm.R"],
	"forearm_l": ["forearm_L", "forearm.L", "arm_L_lower", "LeftForeArm", "mixamorig:LeftForeArm", "wrist_L", "wrist.L", "upper_arm_L", "upperArm.L", "arm_L_upper", "chest", "torso"],
	"forearm_r": ["forearm_R", "forearm.R", "arm_R_lower", "RightForeArm", "mixamorig:RightForeArm", "wrist_R", "wrist.R", "upper_arm_R", "upperArm.R", "arm_R_upper", "chest", "torso"],
	"arm_l_lower": ["forearm_L", "arm_L_lower", "forearm.L", "LeftForeArm", "mixamorig:LeftForeArm", "wrist_L", "wrist.L", "upper_arm_L", "arm_L_upper", "chest", "torso"],
	"arm_r_lower": ["forearm_R", "arm_R_lower", "forearm.R", "RightForeArm", "mixamorig:RightForeArm", "wrist_R", "wrist.R", "upper_arm_R", "arm_R_upper", "chest", "torso"],
	"bracer_l": ["forearm_L", "forearm.L", "arm_L_lower", "LeftForeArm", "mixamorig:LeftForeArm", "wrist_L", "wrist.L", "hand_L", "hand.L"],
	"bracer_r": ["forearm_R", "forearm.R", "arm_R_lower", "RightForeArm", "mixamorig:RightForeArm", "wrist_R", "wrist.R", "hand_R", "hand.R"],
	"bracer": ["forearm_R", "forearm.R", "arm_R_lower", "forearm_L", "forearm.L", "arm_L_lower", "wrist_R", "wrist.R"],
	"vambrace_l": ["forearm_L", "forearm.L", "arm_L_lower", "LeftForeArm", "mixamorig:LeftForeArm", "wrist_L", "wrist.L", "hand_L", "hand.L"],
	"vambrace_r": ["forearm_R", "forearm.R", "arm_R_lower", "RightForeArm", "mixamorig:RightForeArm", "wrist_R", "wrist.R", "hand_R", "hand.R"],
	"vambrace": ["forearm_R", "forearm.R", "arm_R_lower", "forearm_L", "forearm.L", "arm_L_lower", "wrist_R", "wrist.R"],
	"sleeve_l": ["forearm_L", "forearm.L", "arm_L_lower", "upper_arm_L", "upperArm.L", "arm_L_upper", "wrist_L", "wrist.L"],
	"sleeve_r": ["forearm_R", "forearm.R", "arm_R_lower", "upper_arm_R", "upperArm.R", "arm_R_upper", "wrist_R", "wrist.R"],
	"sleeve": ["forearm_R", "forearm.R", "arm_R_lower", "forearm_L", "forearm.L", "arm_L_lower"],
	"cuff_l": ["wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower", "hand_L", "hand.L"],
	"cuff_r": ["wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower", "hand_R", "hand.R"],
	"wrist_l": ["wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower", "hand_L", "hand.L"],
	"wrist_r": ["wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower", "hand_R", "hand.R"],
	"hand_l": ["hand_L", "hand.L", "LeftHand", "mixamorig:LeftHand", "paw_FL", "wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower", "upper_arm_L", "arm_L_upper", "chest", "torso"],
	"hand_r": ["hand_R", "hand.R", "RightHand", "mixamorig:RightHand", "paw_FR", "wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower", "upper_arm_R", "arm_R_upper", "chest", "torso"],
	"glove_l": ["hand_L", "hand.L", "wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower"],
	"glove_r": ["hand_R", "hand.R", "wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower"],
	"gauntlet_l": ["hand_L", "hand.L", "forearm_L", "forearm.L", "arm_L_lower", "wrist_L", "wrist.L"],
	"gauntlet_r": ["hand_R", "hand.R", "forearm_R", "forearm.R", "arm_R_lower", "wrist_R", "wrist.R"],
	"thumb_l": ["thumb_L", "thumb.L", "hand_L", "hand.L", "wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower"],
	"thumb_r": ["thumb_R", "thumb.R", "hand_R", "hand.R", "wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower"],
	"fingers_l": ["fingers_L", "fingers.L", "hand_L", "hand.L", "wrist_L", "wrist.L", "forearm_L", "forearm.L", "arm_L_lower"],
	"fingers_r": ["fingers_R", "fingers.R", "hand_R", "hand.R", "wrist_R", "wrist.R", "forearm_R", "forearm.R", "arm_R_lower"],
	"thigh_l": ["thigh_L", "thigh.L", "leg_L_upper", "LeftUpLeg", "mixamorig:LeftUpLeg", "leg_BL_upper", "pelvis", "hips"],
	"thigh_r": ["thigh_R", "thigh.R", "leg_R_upper", "RightUpLeg", "mixamorig:RightUpLeg", "leg_BR_upper", "pelvis", "hips"],
	"leg_l_upper": ["thigh_L", "leg_L_upper", "thigh.L", "LeftUpLeg", "mixamorig:LeftUpLeg", "leg_BL_upper", "pelvis", "hips"],
	"leg_r_upper": ["thigh_R", "leg_R_upper", "thigh.R", "RightUpLeg", "mixamorig:RightUpLeg", "leg_BR_upper", "pelvis", "hips"],
	"pants_l": ["thigh_L", "thigh.L", "leg_L_upper", "pelvis", "hips"],
	"pants_r": ["thigh_R", "thigh.R", "leg_R_upper", "pelvis", "hips"],
	"trousers_l": ["thigh_L", "thigh.L", "leg_L_upper", "pelvis", "hips"],
	"trousers_r": ["thigh_R", "thigh.R", "leg_R_upper", "pelvis", "hips"],
	"shin_l": ["shin_L", "shin.L", "leg_L_lower", "LeftLeg", "mixamorig:LeftLeg", "leg_BL_lower", "thigh_L", "thigh.L", "leg_L_upper", "pelvis"],
	"shin_r": ["shin_R", "shin.R", "leg_R_lower", "RightLeg", "mixamorig:RightLeg", "leg_BR_lower", "thigh_R", "thigh.R", "leg_R_upper", "pelvis"],
	"leg_l_lower": ["shin_L", "leg_L_lower", "shin.L", "LeftLeg", "mixamorig:LeftLeg", "leg_BL_lower", "thigh_L", "leg_L_upper", "pelvis"],
	"leg_r_lower": ["shin_R", "leg_R_lower", "shin.R", "RightLeg", "mixamorig:RightLeg", "leg_BR_lower", "thigh_R", "leg_R_upper", "pelvis"],
	"greaves_l": ["shin_L", "shin.L", "leg_L_lower", "thigh_L", "thigh.L", "pelvis"],
	"greaves_r": ["shin_R", "shin.R", "leg_R_lower", "thigh_R", "thigh.R", "pelvis"],
	"foot_l": ["foot_L", "foot.L", "LeftFoot", "mixamorig:LeftFoot", "shin_L", "shin.L", "leg_L_lower", "pelvis"],
	"foot_r": ["foot_R", "foot.R", "RightFoot", "mixamorig:RightFoot", "shin_R", "shin.R", "leg_R_lower", "pelvis"],
	"boots_l": ["foot_L", "foot.L", "shin_L", "shin.L", "leg_L_lower", "pelvis"],
	"boots_r": ["foot_R", "foot.R", "shin_R", "shin.R", "leg_R_lower", "pelvis"],
}

const BODY_ARCHETYPE_SCALES: Dictionary = {
	"petite": Vector3(0.90, 0.88, 0.90),
	"standard": Vector3(1.00, 1.00, 1.00),
	"stout": Vector3(1.16, 1.14, 1.16),
}

const PROTECTED_BODY_REGIONS: Array = ["HEAD", "NECK", "HAND_L", "HAND_R"]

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
	"upper_arm_l": Vector3(-0.30, 1.22, 0.0),
	"upper_arm_r": Vector3(0.30, 1.22, 0.0),
	"forearm_l": Vector3(-0.34, 1.02, 0.06),
	"forearm_r": Vector3(0.34, 1.02, 0.06),
	"bracer_l": Vector3(-0.34, 1.00, 0.06),
	"bracer_r": Vector3(0.34, 1.00, 0.06),
	"vambrace_l": Vector3(-0.34, 1.00, 0.06),
	"vambrace_r": Vector3(0.34, 1.00, 0.06),
	"sleeve_l": Vector3(-0.32, 1.12, 0.02),
	"sleeve_r": Vector3(0.32, 1.12, 0.02),
	"wrist_l": Vector3(-0.36, 0.96, 0.10),
	"wrist_r": Vector3(0.36, 0.96, 0.10),
	"hand_l": Vector3(-0.38, 0.92, 0.14),
	"hand_r": Vector3(0.38, 0.92, 0.14),
	"thumb_l": Vector3(-0.38, 0.91, 0.16),
	"thumb_r": Vector3(0.38, 0.91, 0.16),
	"fingers_l": Vector3(-0.39, 0.89, 0.18),
	"fingers_r": Vector3(0.39, 0.89, 0.18),
	"pelvis": Vector3(0.0, 0.90, 0.0),
	"spine": Vector3(0.0, 1.04, 0.0),
	"neck": Vector3(0.0, 1.44, 0.0),
	"head_crown": Vector3(0.0, 1.66, 0.0),
	"head_face": Vector3(0.0, 1.56, 0.12),
	"thigh_l": Vector3(-0.11, 0.68, 0.0),
	"thigh_r": Vector3(0.11, 0.68, 0.0),
	"shin_l": Vector3(-0.11, 0.34, 0.0),
	"shin_r": Vector3(0.11, 0.34, 0.0),
	"foot_l": Vector3(-0.11, 0.06, 0.04),
	"foot_r": Vector3(0.11, 0.06, 0.04),
}

const CLOTH_SLOTS: Array = [
	"cape",
	"cloak",
	"mantle",
	"skirt",
	"sash",
	"scarf",
	"banner",
]

var _fitted_entries: Array[Dictionary] = []
var _suppress_outfit_signal: bool = false


func _exit_tree() -> void:
	_fitted_entries.clear()
	_active_mount_leases.clear()


func fit_wearable(
	target_root: Node3D,
	slot: String,
	wearable_node: Node3D,
	body_radius: float = 0.28,
	garment_id: String = ""
) -> Node3D:
	if target_root == null or wearable_node == null:
		return null

	_unfit_wearable_internal(wearable_node, false)

	var norm_slot: String = _normalize_slot_key(slot)
	if norm_slot.is_empty():
		norm_slot = "torso"
	var clamped_radius: float = clampf(body_radius, 0.08, 1.50)

	var skeleton: Skeleton3D = _find_skeleton(target_root)
	var anchor: Node3D = null
	var used_bone: String = ""
	var used_root_fallback: bool = false

	if skeleton != null:
		var bone_idx: int = _resolve_bone_index(skeleton, norm_slot)
		if bone_idx >= 0:
			used_bone = skeleton.get_bone_name(bone_idx)
			used_root_fallback = (bone_idx == 0 and used_bone.to_lower() == "root" and norm_slot != "root")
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

	var resolved_gid: String = garment_id.strip_edges()
	if resolved_gid.is_empty():
		resolved_gid = str(wearable_node.get_meta("garment_id", wearable_node.get_meta("entry_id", wearable_node.name))).strip_edges()
	if not resolved_gid.is_empty():
		wearable_node.set_meta("garment_id", resolved_gid)
	wearable_node.set_meta("wearable_slot", norm_slot)
	wearable_node.set_meta("attached_bone_name", used_bone)

	var is_cloth: bool = CLOTH_SLOTS.has(norm_slot)
	var rest_pos: Vector3 = wearable_node.position
	if is_cloth and (norm_slot == "cape" or norm_slot == "cloak" or norm_slot == "mantle"):
		var min_back_z: float = -maxf(clamped_radius * 0.55, 0.10)
		if rest_pos.z > min_back_z:
			rest_pos.z = min_back_z
			wearable_node.position = rest_pos

	var entry: Dictionary = {
		"target_root": target_root,
		"anchor": anchor,
		"wearable": wearable_node,
		"slot": norm_slot,
		"garment_id": resolved_gid,
		"bone_name": used_bone,
		"attached_to_skeleton": anchor is BoneAttachment3D,
		"used_root_fallback": used_root_fallback,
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
	_emit_outfit_changed_if_enabled()
	return anchor


## Mounts a multi-part rigid/semi-rigid segmented voxel garment directly onto the host
## skeleton's canonical body bones (zero separate garment skeleton; pants/tunics/boots
## directly inherit the character's exact limb animations at archetype-scaled clearance).
func fit_segmented_voxel_garment(
	target_root: Node3D,
	archetype: String,
	segment_nodes: Dictionary,
	coverage_mask: Array = [],
	clearance_m: float = 0.020
) -> Dictionary:
	var result: Dictionary = {
		"ok": false,
		"archetype": archetype.strip_edges().to_lower(),
		"attached_segments": 0,
		"hidden_regions": [],
		"error": "",
	}
	if target_root == null or segment_nodes.is_empty():
		result["error"] = "empty_target_or_segments"
		return result

	var norm_arch: String = str(result["archetype"])
	if not BODY_ARCHETYPE_SCALES.has(norm_arch):
		result["error"] = "unknown_body_archetype"
		return result

	for region_raw: Variant in coverage_mask:
		var region_key: String = str(region_raw).strip_edges().to_upper()
		if PROTECTED_BODY_REGIONS.has(region_key):
			result["error"] = "forbidden_preserve_mask_cull:%s" % region_key
			return result

	var arch_scale: Vector3 = BODY_ARCHETYPE_SCALES[norm_arch] as Vector3
	var radial_boost: float = clampf(1.0 + clearance_m * 2.5, 1.01, 1.25)
	var attached: Array[Node3D] = []

	var prev_suppress: bool = _suppress_outfit_signal
	_suppress_outfit_signal = true
	for slot_raw: Variant in segment_nodes.keys():
		var slot_key: String = _normalize_slot_key(str(slot_raw))
		var node_raw: Variant = segment_nodes[slot_raw]
		if not (node_raw is Node3D):
			continue
		var seg_node: Node3D = node_raw as Node3D
		seg_node.scale = Vector3(arch_scale.x * radial_boost, arch_scale.y, arch_scale.z * radial_boost)
		var anchor: Node3D = fit_wearable(target_root, slot_key, seg_node, 0.22 * arch_scale.x)
		if anchor != null:
			attached.append(seg_node)
	_suppress_outfit_signal = prev_suppress

	var hidden_regions: Array[String] = []
	for region_raw: Variant in coverage_mask:
		var region_key: String = str(region_raw).strip_edges().to_upper()
		if region_key.is_empty():
			continue
		_set_body_region_visible(target_root, region_key, false)
		hidden_regions.append(region_key)

	result["ok"] = attached.size() > 0
	result["attached_segments"] = attached.size()
	result["hidden_regions"] = hidden_regions
	if attached.size() > 0:
		_emit_outfit_changed_if_enabled()
	return result


func _set_body_region_visible(node: Node, region_key: String, vis: bool) -> void:
	if node is Node3D:
		var meta_region: String = str(node.get_meta("body_region", "")).strip_edges().to_upper()
		if meta_region == region_key:
			(node as Node3D).visible = vis
	for child: Node in node.get_children():
		_set_body_region_visible(child, region_key, vis)


func unfit_wearable(wearable_node: Node3D) -> void:
	_unfit_wearable_internal(wearable_node, true)


func _unfit_wearable_internal(wearable_node: Node3D, emit_change: bool) -> bool:
	if wearable_node == null:
		return false
	var kept: Array[Dictionary] = []
	var removed: bool = false
	for entry: Dictionary in _fitted_entries:
		var w_obj: Variant = entry["wearable"]
		if w_obj == wearable_node:
			removed = true
			var anchor_obj: Variant = entry["anchor"]
			if is_instance_valid(wearable_node) and wearable_node.get_parent() == anchor_obj:
				wearable_node.get_parent().remove_child(wearable_node)
			if anchor_obj != null and is_instance_valid(anchor_obj):
				var anchor_node: Node = anchor_obj as Node
				if anchor_node.get_parent() != null:
					anchor_node.get_parent().remove_child(anchor_node)
				if not anchor_node.is_queued_for_deletion():
					anchor_node.free()
		else:
			kept.append(entry)
	_fitted_entries = kept
	if removed and emit_change:
		_emit_outfit_changed_if_enabled()
	return removed


func unfit_slot(slot: String, free_wearables: bool = false) -> int:
	var norm_slot: String = _normalize_slot_key(slot)
	if norm_slot.is_empty():
		return 0
	var to_remove: Array[Node3D] = []
	for entry: Dictionary in _fitted_entries:
		if str(entry.get("slot", "")) == norm_slot:
			var w_obj: Variant = entry.get("wearable", null)
			if w_obj is Node3D and is_instance_valid(w_obj):
				to_remove.append(w_obj as Node3D)
	var removed_count: int = 0
	for w_node: Node3D in to_remove:
		if _unfit_wearable_internal(w_node, false):
			removed_count += 1
		if free_wearables and is_instance_valid(w_node) and not w_node.is_queued_for_deletion():
			w_node.free()
	if removed_count > 0:
		_emit_outfit_changed_if_enabled()
	return removed_count


func unfit_all(free_wearables: bool = false) -> int:
	var to_remove: Array[Node3D] = []
	for entry: Dictionary in _fitted_entries:
		var w_obj: Variant = entry.get("wearable", null)
		if w_obj is Node3D and is_instance_valid(w_obj):
			to_remove.append(w_obj as Node3D)
	var removed_count: int = 0
	for w_node: Node3D in to_remove:
		if _unfit_wearable_internal(w_node, false):
			removed_count += 1
		if free_wearables and is_instance_valid(w_node) and not w_node.is_queued_for_deletion():
			w_node.free()
	_fitted_entries.clear()
	if removed_count > 0:
		_emit_outfit_changed_if_enabled()
	return removed_count


func get_slot_wearables(slot: String) -> Array[Node3D]:
	var norm_slot: String = _normalize_slot_key(slot)
	var out: Array[Node3D] = []
	for entry: Dictionary in _fitted_entries:
		if str(entry.get("slot", "")) == norm_slot:
			var w_obj: Variant = entry.get("wearable", null)
			if w_obj is Node3D and is_instance_valid(w_obj):
				out.append(w_obj as Node3D)
	return out


func resolve_slot_bone_name(target_root: Node3D, slot: String) -> String:
	if target_root == null:
		return ""
	var skel: Skeleton3D = _find_skeleton(target_root)
	if skel == null:
		return ""
	var norm_slot: String = _normalize_slot_key(slot)
	if norm_slot.is_empty():
		norm_slot = "torso"
	var idx: int = _resolve_bone_index(skel, norm_slot)
	if idx >= 0 and idx < skel.get_bone_count():
		return skel.get_bone_name(idx)
	return ""


func get_root_fallback_count() -> int:
	var count: int = 0
	for entry: Dictionary in _fitted_entries:
		if bool(entry.get("used_root_fallback", false)):
			count += 1
	return count


func get_equipped_summary() -> Dictionary:
	var slots_map: Dictionary = {}
	var entries_list: Array[Dictionary] = []
	var root_fallbacks: int = 0
	var cloth_count: int = 0
	var valid_count: int = 0

	for entry: Dictionary in _fitted_entries:
		var w_obj: Variant = entry.get("wearable", null)
		if w_obj == null or not is_instance_valid(w_obj):
			continue
		valid_count += 1
		var w_node: Node3D = w_obj as Node3D
		var slot_key: String = str(entry.get("slot", ""))
		var bname: String = str(entry.get("bone_name", ""))
		var used_root_fb: bool = bool(entry.get("used_root_fallback", false))
		var is_cl: bool = bool(entry.get("is_cloth", false))
		if used_root_fb:
			root_fallbacks += 1
		if is_cl:
			cloth_count += 1
		var rec: Dictionary = {
			"slot": slot_key,
			"garment_id": str(entry.get("garment_id", "")),
			"node_name": w_node.name if w_node != null else "",
			"bone_name": bname,
			"attached_to_skeleton": bool(entry.get("attached_to_skeleton", false)),
			"used_root_fallback": used_root_fb,
			"is_cloth": is_cl,
			"body_radius": float(entry.get("body_radius", 0.24)),
			"clearance_offset": float(entry.get("clearance_offset", 0.0)),
		}
		entries_list.append(rec)
		slots_map[slot_key] = rec

	var leases_summary: Dictionary = {}
	for lid_raw: Variant in _active_mount_leases.keys():
		var lid: String = str(lid_raw)
		var ldict: Dictionary = _active_mount_leases[lid_raw] as Dictionary
		leases_summary[lid] = {
			"garment_id": str(ldict.get("garment_id", "")),
			"layer": str(ldict.get("layer", "")),
			"slot": str(ldict.get("slot", "")),
			"active": bool(ldict.get("active", false)),
			"soft_zone_214_active": bool(ldict.get("soft_zone_214_active", false)),
		}

	return {
		"fitted_count": valid_count,
		"active_lease_count": _active_mount_leases.size(),
		"root_fallback_count": root_fallbacks,
		"cloth_count": cloth_count,
		"slots": slots_map,
		"entries": entries_list,
		"leases": leases_summary,
	}


func _emit_outfit_changed_if_enabled() -> void:
	if _suppress_outfit_signal:
		return
	on_outfit_changed.emit(get_equipped_summary())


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
		if slot_name == "cape" or slot_name == "cloak" or slot_name == "mantle":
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
				"garment_id": str(entry.get("garment_id", "")),
				"bone_name": str(entry["bone_name"]),
				"attached_to_skeleton": bool(entry.get("attached_to_skeleton", false)),
				"used_root_fallback": bool(entry.get("used_root_fallback", false)),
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


func _normalize_slot_key(raw: String) -> String:
	var trimmed: String = raw.strip_edges()
	if trimmed.is_empty():
		return ""
	# Insert underscore on camelCase boundaries (e.g. upperArm.L -> upper_Arm.L)
	var snake: String = ""
	for i: int in range(trimmed.length()):
		var ch: String = trimmed.substr(i, 1)
		var is_upper: bool = ch != ch.to_lower() and ch == ch.to_upper()
		if is_upper and i > 0:
			var prev: String = trimmed.substr(i - 1, 1)
			var prev_is_lower_or_digit: bool = (prev != prev.to_upper()) or (prev >= "0" and prev <= "9")
			if prev_is_lower_or_digit:
				snake += "_"
		snake += ch
	var key: String = snake.to_lower()
	if key.begins_with("mixamorig:"):
		key = key.substr(10)
	elif key.begins_with("mixamorig_"):
		key = key.substr(10)
	key = key.replace(".", "_").replace("-", "_").replace(" ", "_").replace(":", "_")
	while key.contains("__"):
		key = key.replace("__", "_")
	return key.strip_edges()


func _normalize_bone_key(raw: String) -> String:
	return _normalize_slot_key(raw)


func _compact_bone_key(raw: String) -> String:
	return _normalize_slot_key(raw).replace("_", "")


func _resolve_bone_index(skeleton: Skeleton3D, norm_slot: String) -> int:
	var bone_count: int = skeleton.get_bone_count()
	if bone_count <= 0:
		return -1

	var norm_lookup: Dictionary = {}
	var compact_lookup: Dictionary = {}
	for idx: int in range(bone_count):
		var bname: String = skeleton.get_bone_name(idx)
		var nkey: String = _normalize_bone_key(bname)
		if not norm_lookup.has(nkey):
			norm_lookup[nkey] = idx
		var ckey: String = _compact_bone_key(bname)
		if not compact_lookup.has(ckey):
			compact_lookup[ckey] = idx

	var has_slot_candidates: bool = SLOT_BONE_CANDIDATES.has(norm_slot)
	if has_slot_candidates:
		var candidates: Array = SLOT_BONE_CANDIDATES[norm_slot] as Array
		# Pass 1: exact case-sensitive match in candidate priority order.
		for cand_raw: Variant in candidates:
			var cand: String = str(cand_raw)
			var exact_idx: int = skeleton.find_bone(cand)
			if exact_idx >= 0:
				return exact_idx
		# Pass 2: case-insensitive and separator-normalized match in candidate priority order.
		for cand_raw: Variant in candidates:
			var cand: String = str(cand_raw)
			var ncand: String = _normalize_bone_key(cand)
			if norm_lookup.has(ncand):
				return int(norm_lookup[ncand])
			var ccand: String = _compact_bone_key(cand)
			if compact_lookup.has(ccand):
				return int(compact_lookup[ccand])

	# Pass 3: direct match of the slot key itself (exact, normalized, compact).
	var direct_idx: int = skeleton.find_bone(norm_slot)
	if direct_idx >= 0:
		return direct_idx
	var nslot: String = _normalize_bone_key(norm_slot)
	if norm_lookup.has(nslot):
		return int(norm_lookup[nslot])
	var cslot: String = _compact_bone_key(norm_slot)
	if compact_lookup.has(cslot):
		return int(compact_lookup[cslot])

	# Pass 4: structural non-root fallback (body core first, then bilateral foreground arm bones
	# for 1P arm-only rigs such as fp_first_person_arms_hands -> strictly 0 root fallbacks!).
	var structural_fallbacks: Array[String] = [
		"chest", "torso", "spine", "pelvis",
		"forearm_R", "forearm.R", "forearm_L", "forearm.L",
		"wrist_R", "wrist.R", "wrist_L", "wrist.L",
		"hand_R", "hand.R", "hand_L", "hand.L",
	]
	for fb: String in structural_fallbacks:
		var fb_idx: int = skeleton.find_bone(fb)
		if fb_idx >= 0:
			return fb_idx
		var nfb: String = _normalize_bone_key(fb)
		if norm_lookup.has(nfb):
			return int(norm_lookup[nfb])

	# Pass 5: prefer any non-root bone if skeleton has > 1 bones.
	if bone_count > 1:
		for idx: int in range(bone_count):
			if skeleton.get_bone_name(idx).to_lower() != "root":
				return idx

	return 0


# ============================================================================
# Ticket 314A: Skeleton-Local Equip / Unequip MountLease & 214 Soft-Zone Bridge
# ============================================================================

const PRESERVED_SHELL_PATCHES_314A: Array = [
	"HEAD",
	"NECK",
	"HAND_L",
	"HAND_R",
	"INNER_SHELL",
	"NECKLINE",
	"SEAM_SHOULDER",
	"SEAM_WAIST",
]

var _mount_lease_seq: int = 0
var _active_mount_leases: Dictionary = {}


## Exact Blueprint §3.4 314A signature: `equip(actor, fit, layer) -> MountLease`.
## Mounts in original skeleton local coordinates, verifies pivot preservation,
## hides ONLY completely occluded body-surface patches (coverage_ratio >= 1.0) while
## preserving inner shell, neckline, seams, and protected regions.
func equip(actor: Node, fit: Dictionary, layer: String = "OuterGarment") -> Dictionary:
	if actor == null or fit.is_empty():
		return {"ok": false, "reason": "InvalidActorOrFit"}

	var bind_space: String = str(fit.get("bindSpace", fit.get("bind_space", "skeleton_local")))
	if bind_space != "skeleton_local":
		return {"ok": false, "reason": "UnsupportedBindSpace"}

	if bool(fit.get("shifted_pivot", false)):
		return {"ok": false, "reason": "PivotMismatch"}
	if actor.has_method("verify_pivots_intact") and not bool(actor.call("verify_pivots_intact")):
		return {"ok": false, "reason": "PivotMismatch"}

	_mount_lease_seq += 1
	var lease_id: String = "lease_314a_%d" % _mount_lease_seq
	var garment_id: String = str(fit.get("garment_id", fit.get("id", "garment_%d" % _mount_lease_seq)))

	var mount_node: Node3D = null
	if fit.has("node") and fit["node"] is Node3D:
		mount_node = fit["node"]
	else:
		mount_node = Node3D.new()
		mount_node.name = "Equipped_%s_%d" % [garment_id, _mount_lease_seq]

	var slot_name: String = str(fit.get("slot", "cloak" if layer == "OverDrape" else "torso"))
	var anchor: Node3D = null
	var prev_suppress: bool = _suppress_outfit_signal
	_suppress_outfit_signal = true
	if actor is Node3D:
		anchor = fit_wearable(actor as Node3D, slot_name, mount_node, float(fit.get("body_radius", 0.24)), garment_id)
	_suppress_outfit_signal = prev_suppress

	# Coverage measurement: ONLY hide completely occluded patches (coverage >= 1.0)
	# Never hide INNER_SHELL, NECKLINE, SEAM_*, or PROTECTED_BODY_REGIONS
	var hidden_patches: Array = []
	var preserved_patches: Array = []
	var coverage_raw: Variant = fit.get("coverage_mask", fit.get("coverageMask", {}))
	if coverage_raw is Dictionary:
		for raw_key: Variant in coverage_raw.keys():
			var pkey: String = str(raw_key).strip_edges().to_upper()
			var cov: float = float(coverage_raw[raw_key])
			if PRESERVED_SHELL_PATCHES_314A.has(pkey) or pkey.begins_with("SEAM_"):
				preserved_patches.append(pkey)
				continue
			if cov >= 1.0:
				if actor.has_method("set_patch_visible"):
					if bool(actor.call("set_patch_visible", pkey, false)):
						hidden_patches.append(pkey)
				else:
					hidden_patches.append(pkey)
			else:
				preserved_patches.append(pkey)

	var lease: Dictionary = {
		"ok": true,
		"lease_id": lease_id,
		"garment_id": garment_id,
		"layer": layer,
		"bind_space": bind_space,
		"slot": slot_name,
		"mount_node": mount_node,
		"anchor": anchor,
		"hidden_patches": hidden_patches,
		"preserved_patches": preserved_patches,
		"fit": fit.duplicate(true),
		"soft_zone_214_active": CLOTH_SLOTS.has(slot_name) or layer == "OverDrape",
		"active": true,
	}
	_active_mount_leases[lease_id] = lease
	_emit_outfit_changed_if_enabled()
	return lease


## Unequips a MountLease, restores 100% of hidden body-surface patches, and verifies pivots intact.
func unequip(actor: Node, lease: Dictionary) -> Dictionary:
	if lease.is_empty() or not bool(lease.get("active", false)):
		return {"ok": false, "reason": "InactiveLease"}

	var lease_id: String = str(lease.get("lease_id", ""))
	var mount_node: Variant = lease.get("mount_node", null)
	if mount_node is Node3D and is_instance_valid(mount_node):
		_unfit_wearable_internal(mount_node as Node3D, false)
		(mount_node as Node3D).free()

	var restored: Array = []
	for raw_p: Variant in lease.get("hidden_patches", []):
		var pkey: String = str(raw_p)
		if actor != null and actor.has_method("set_patch_visible"):
			actor.call("set_patch_visible", pkey, true)
		restored.append(pkey)

	lease["active"] = false
	_active_mount_leases.erase(lease_id)
	_emit_outfit_changed_if_enabled()
	var pivots_ok: bool = true
	if actor != null and actor.has_method("verify_pivots_intact"):
		pivots_ok = bool(actor.call("verify_pivots_intact"))

	return {
		"ok": true,
		"lease_id": lease_id,
		"restored_patches": restored,
		"pivots_intact": pivots_ok,
	}


## Steps 214 soft-zone secondary cloth dynamics for an active MountLease under walk/crouch/raise_arms/mount_ride/hit_react.
func step_lease_soft_zones(
	actor: Node,
	lease: Dictionary,
	action_name: String,
	t: float,
	dt: float = 0.016,
	wind: Vector3 = Vector3(0.0, 0.0, -0.5)
) -> Dictionary:
	var pose_info: Dictionary = {}
	var vel: Vector3 = Vector3.ZERO
	if actor != null and actor.has_method("apply_action_pose"):
		pose_info = actor.call("apply_action_pose", action_name, t)
		var imp: Variant = pose_info.get("soft_zone_impulse", Vector3.ZERO)
		if imp is Vector3:
			vel = imp
	step_secondary_motion(dt, vel, wind)
	var state: Dictionary = {}
	var mn: Variant = lease.get("mount_node", null)
	if mn is Node3D and is_instance_valid(mn):
		state = get_wearable_state(mn as Node3D)
	return {
		"action": action_name,
		"soft_zone_214_connected": bool(pose_info.get("soft_zone_214_connected", true)),
		"wearable_state": state,
		"pivots_intact": bool(pose_info.get("pivots_intact", true)),
	}
