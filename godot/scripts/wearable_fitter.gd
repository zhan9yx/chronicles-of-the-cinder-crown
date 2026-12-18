class_name WearableFitter
extends Node

## Wearable attachment and secondary cloth/cloak motion fitter.
## Attaches garments and equipment to BoneAttachment3D on a target Skeleton3D
## (or procedural fallback anchors) and integrates damped velocity/wind swing
## with capsule anti-clipping constraints.

const SLOT_BONE_CANDIDATES: Dictionary = {
	"head": ["head", "Head", "neck_0", "neck"],
	"head_crown": ["head", "Head", "neck_0", "neck"],
	"head_face": ["head", "Head", "neck_0", "neck"],
	"helmet": ["head", "Head", "neck_0", "neck"],
	"neck": ["neck", "neck_0", "chest", "torso"],
	"cape": ["torso", "chest", "Chest", "spine_upper", "spine", "neck_0"],
	"cloak": ["torso", "chest", "Chest", "spine_upper", "spine", "neck_0"],
	"back": ["torso", "chest", "Chest", "spine_upper", "spine"],
	"torso": ["torso", "chest", "Chest", "spine"],
	"chest": ["chest", "Chest", "torso", "spine"],
	"spine": ["spine", "torso", "chest", "pelvis"],
	"pelvis": ["pelvis", "Pelvis", "hips", "Hips", "root"],
	"skirt": ["pelvis", "Pelvis", "hips", "Hips", "root"],
	"waist": ["pelvis", "Pelvis", "hips", "Hips", "root"],
	"belt": ["pelvis", "Pelvis", "hips", "Hips", "root"],
	"shoulder_l": ["shoulder.L", "shoulder_L", "upperArm.L", "arm_L_upper", "torso"],
	"shoulder_r": ["shoulder.R", "shoulder_R", "upperArm.R", "arm_R_upper", "torso"],
	"upper_arm_l": ["upperArm.L", "arm_L_upper", "shoulder.L", "torso"],
	"upper_arm_r": ["upperArm.R", "arm_R_upper", "shoulder.R", "torso"],
	"forearm_l": ["forearm.L", "arm_L_lower", "upperArm.L", "torso"],
	"forearm_r": ["forearm.R", "arm_R_lower", "upperArm.R", "torso"],
	"hand_l": ["hand.L", "hand_L", "paw_FL", "forearm.L", "arm_L_lower", "torso"],
	"hand_r": ["hand.R", "hand_R", "paw_FR", "forearm.R", "arm_R_lower", "torso"],
	"thigh_l": ["thigh.L", "leg_L_upper", "leg_BL_upper", "pelvis"],
	"thigh_r": ["thigh.R", "leg_R_upper", "leg_BR_upper", "pelvis"],
	"shin_l": ["shin.L", "leg_L_lower", "leg_BL_lower", "thigh.L", "pelvis"],
	"shin_r": ["shin.R", "leg_R_lower", "leg_BR_lower", "thigh.R", "pelvis"],
	"foot_l": ["foot.L", "foot_L", "shin.L", "pelvis"],
	"foot_r": ["foot.R", "foot_R", "shin.R", "pelvis"],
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
	"hand_l": Vector3(-0.38, 0.92, 0.14),
	"hand_r": Vector3(0.38, 0.92, 0.14),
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

	for slot_raw: Variant in segment_nodes.keys():
		var slot_key: String = str(slot_raw).strip_edges().to_lower().replace(".", "_")
		var node_raw: Variant = segment_nodes[slot_raw]
		if not (node_raw is Node3D):
			continue
		var seg_node: Node3D = node_raw as Node3D
		seg_node.scale = Vector3(arch_scale.x * radial_boost, arch_scale.y, arch_scale.z * radial_boost)
		var anchor: Node3D = fit_wearable(target_root, slot_key, seg_node, 0.22 * arch_scale.x)
		if anchor != null:
			attached.append(seg_node)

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
	return result


func _set_body_region_visible(node: Node, region_key: String, vis: bool) -> void:
	if node is Node3D:
		var meta_region: String = str(node.get_meta("body_region", "")).strip_edges().to_upper()
		if meta_region == region_key:
			(node as Node3D).visible = vis
	for child: Node in node.get_children():
		_set_body_region_visible(child, region_key, vis)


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
	if actor is Node3D:
		anchor = fit_wearable(actor as Node3D, slot_name, mount_node, float(fit.get("body_radius", 0.24)))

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
	return lease


## Unequips a MountLease, restores 100% of hidden body-surface patches, and verifies pivots intact.
func unequip(actor: Node, lease: Dictionary) -> Dictionary:
	if lease.is_empty() or not bool(lease.get("active", false)):
		return {"ok": false, "reason": "InactiveLease"}

	var lease_id: String = str(lease.get("lease_id", ""))
	var mount_node: Variant = lease.get("mount_node", null)
	if mount_node is Node3D and is_instance_valid(mount_node):
		unfit_wearable(mount_node as Node3D)
		(mount_node as Node3D).free()

	var restored: Array = []
	for raw_p: Variant in lease.get("hidden_patches", []):
		var pkey: String = str(raw_p)
		if actor != null and actor.has_method("set_patch_visible"):
			actor.call("set_patch_visible", pkey, true)
		restored.append(pkey)

	lease["active"] = false
	_active_mount_leases.erase(lease_id)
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
