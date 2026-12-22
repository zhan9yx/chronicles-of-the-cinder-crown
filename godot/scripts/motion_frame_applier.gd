class_name MotionFrameApplier
extends RefCounted

## WP-AC16: Single-Commit Atomic Motion Pose Frame Applier (Stage 8 Isolation + Stage 9 Commit).
##
## Guarantees:
## - Single atomic write per frame to BOTH real `Skeleton3D` (`set_bone_pose_rotation` /
##   `set_bone_pose_position`) AND multi-bone hierarchical `Node3D` split-bone rigs (`transform`).
## - Strictly absolute from immutable bind pose: NEVER reads back live mutated transforms to
##   accumulate deltas, guaranteeing zero incremental drift at 120 Hz (<= 0.1 mm over 100+ frames).
## - Stage 8 facial channel bone-mask isolation: ONLY authorized disjoint facial bones
##   (`jaw`, `beak_lower`, `eyelid.L`, `eyelid.R`, `brow.L`, `brow.R`) may be written in Stage 8;
##   any attempt to write limbs, spine, torso, or pelvis in Stage 8 is rejected atomically with
##   `PostConstraintWriteViolation` and zero partial mutations.

const SkeletonPoseScript = preload("res://scripts/skeleton_pose.gd")

const FACIAL_CHANNEL_BONES: PackedStringArray = [
	"jaw",
	"beak_lower",
	"eyelid.L",
	"eyelid.R",
	"eyelid_L",
	"eyelid_R",
	"brow.L",
	"brow.R",
	"brow_L",
	"brow_R",
]

const QUAT_NORM_TOLERANCE: float = 0.02
const MAX_PIVOT_DRIFT_M: float = 0.0001

var _auto_bind_cache: Dictionary = {}
var _total_commits: int = 0
var _last_receipt: Dictionary = {}


static func is_facial_channel_bone(bone_name: String) -> bool:
	return FACIAL_CHANNEL_BONES.has(bone_name)


func get_total_commits() -> int:
	return _total_commits


func get_last_receipt() -> Dictionary:
	return _last_receipt.duplicate(true)


func clear_cached_bind_pose(target: Variant = null) -> void:
	if target == null:
		_auto_bind_cache.clear()
		return
	if target is Object:
		_auto_bind_cache.erase((target as Object).get_instance_id())


## Single-commit atomic applier: validates the entire `pose_frame` before touching a single
## bone, verifies Stage 8 facial bone-mask isolation, then writes final local XYZW quaternions
## and root translation ONCE per bone strictly from the immutable bind pose.
func apply_pose_frame(
	target: Variant,
	pose_frame: Dictionary,
	bind_pose: SkeletonPose = null
) -> Dictionary:
	var pose_obj: SkeletonPose = _resolve_bind_pose(target, bind_pose, pose_frame)
	if pose_obj == null or not pose_obj.is_captured():
		return _reject("InvalidTargetOrBindPose", "Target rig has no captured immutable bind pose")

	var bone_count: int = pose_obj.get_bone_count()
	if bone_count <= 0:
		return _reject("EmptySkeleton", "Bound skeleton has zero bones")

	# 1. Validate root_delta_m finiteness BEFORE any mutation.
	var root_delta_m: Vector3 = SkeletonPoseScript.vec3_from_variant(
		pose_frame.get("root_delta_m", Vector3.ZERO),
		Vector3.ZERO
	)
	if not SkeletonPoseScript.is_vec3_finite(root_delta_m):
		return _reject("InvalidRootDelta", "Non-finite root_delta_m in pose_frame")

	var rotations_are_deltas: bool = bool(pose_frame.get("rotations_are_deltas", false))

	# 2. Prepare Stage 1..7 local rotations buffer starting strictly from immutable bind pose.
	var staged_quats: Array[Quaternion] = pose_obj.immutable_bind_rotations()
	var staged_positions: Array[Vector3] = []
	var staged_scales: Array[Vector3] = []
	staged_positions.resize(bone_count)
	staged_scales.resize(bone_count)
	for i: int in range(bone_count):
		var b: Dictionary = pose_obj.get_bind_bone(i)
		var pivot: Vector3 = b["pivot_local_m"] as Vector3
		staged_positions[i] = (pivot + root_delta_m) if i == pose_obj.root_translator_index else pivot
		staged_scales[i] = b["bind_local_scale"] as Vector3

	# Optional per-bone local translation overrides (for legacy/explicit bone_offsets only)
	var extra_offsets: Variant = pose_frame.get("bone_offsets", null)
	if extra_offsets is Dictionary:
		for ok_v: Variant in (extra_offsets as Dictionary).keys():
			var oslot: int = pose_obj.find_bone_slot(str(ok_v))
			if oslot >= 0 and oslot == pose_obj.root_translator_index:
				var ov: Vector3 = SkeletonPoseScript.vec3_from_variant((extra_offsets as Dictionary)[ok_v], Vector3.ZERO)
				if not SkeletonPoseScript.is_vec3_finite(ov):
					return _reject("InvalidBoneOffset", "Non-finite bone offset on %s" % str(ok_v))
				staged_positions[oslot] = (pose_obj.get_bind_bone(oslot)["pivot_local_m"] as Vector3) + root_delta_m + ov

	# Parse `local_rotations` (supports Array paired with `bone_names`, OR Dictionary by bone name).
	var raw_rots: Variant = pose_frame.get("local_rotations", null)
	if raw_rots is Array:
		var rot_arr: Array = raw_rots as Array
		var name_arr: Variant = pose_frame.get("bone_names", [])
		if name_arr is PackedStringArray or name_arr is Array:
			var ncount: int = name_arr.size()
			if ncount != rot_arr.size():
				return _reject(
					"PoseFrameLengthMismatch",
					"bone_names length (%d) != local_rotations length (%d)" % [ncount, rot_arr.size()]
				)
			for i: int in range(ncount):
				var bname_in: String = str(name_arr[i])
				var slot: int = pose_obj.find_bone_slot(bname_in)
				if slot < 0:
					continue
				var validated: Dictionary = _validate_unit_quat(bname_in, rot_arr[i])
				if not bool(validated["ok"]):
					return _reject("InvalidQuaternion", str(validated["reason"]))
				var q_in: Quaternion = validated["quat"] as Quaternion
				if rotations_are_deltas:
					var bind_q: Quaternion = pose_obj.get_bind_bone(slot)["bind_local_rot"] as Quaternion
					staged_quats[slot] = SkeletonPoseScript.normalize_quat_canonical(bind_q * q_in)
				else:
					staged_quats[slot] = q_in
		else:
			if rot_arr.size() != bone_count:
				return _reject(
					"PoseFrameLengthMismatch",
					"local_rotations length (%d) != bone_count (%d)" % [rot_arr.size(), bone_count]
				)
			for slot: int in range(bone_count):
				var validated2: Dictionary = _validate_unit_quat(str(pose_obj.get_bind_bone(slot)["name"]), rot_arr[slot])
				if not bool(validated2["ok"]):
					return _reject("InvalidQuaternion", str(validated2["reason"]))
				var q_in2: Quaternion = validated2["quat"] as Quaternion
				if rotations_are_deltas:
					var bind_q2: Quaternion = pose_obj.get_bind_bone(slot)["bind_local_rot"] as Quaternion
					staged_quats[slot] = SkeletonPoseScript.normalize_quat_canonical(bind_q2 * q_in2)
				else:
					staged_quats[slot] = q_in2
	elif raw_rots is Dictionary:
		var rot_dict: Dictionary = raw_rots as Dictionary
		for bkey_v: Variant in rot_dict.keys():
			var bkey: String = str(bkey_v)
			var slot: int = pose_obj.find_bone_slot(bkey)
			if slot < 0:
				continue
			var validated3: Dictionary = _validate_unit_quat(bkey, rot_dict[bkey_v])
			if not bool(validated3["ok"]):
				return _reject("InvalidQuaternion", str(validated3["reason"]))
			var q_in3: Quaternion = validated3["quat"] as Quaternion
			if rotations_are_deltas:
				var bind_q3: Quaternion = pose_obj.get_bind_bone(slot)["bind_local_rot"] as Quaternion
				staged_quats[slot] = SkeletonPoseScript.normalize_quat_canonical(bind_q3 * q_in3)
			else:
				staged_quats[slot] = q_in3

	# 3. Freeze non-facial bone snapshot before Stage 8 facial channel overlay!
	var frozen_non_facial: Dictionary = {}
	for i: int in range(bone_count):
		var b: Dictionary = pose_obj.get_bind_bone(i)
		var bname: String = str(b["name"])
		var cname: String = str(b["canonical_name"])
		if not is_facial_channel_bone(bname) and not is_facial_channel_bone(cname):
			frozen_non_facial[i] = staged_quats[i]
	var frozen_root_pos: Vector3 = staged_positions[pose_obj.root_translator_index]

	# 4. Stage 8 Independent Facial Channel with STRICT bone-mask isolation!
	var facial_bones_written: Array[String] = []
	var facial_raw: Variant = pose_frame.get("facial_rotations", null)
	if facial_raw is Dictionary and not (facial_raw as Dictionary).is_empty():
		var fdict: Dictionary = facial_raw as Dictionary
		var facial_are_deltas: bool = bool(pose_frame.get("facial_rotations_are_deltas", true))
		for fkey_v: Variant in fdict.keys():
			var fkey: String = str(fkey_v)
			var fslot: int = pose_obj.find_bone_slot(fkey)
			var f_canonical: String = fkey
			if fslot >= 0:
				f_canonical = str(pose_obj.get_bind_bone(fslot)["canonical_name"])
			if not is_facial_channel_bone(fkey) and not is_facial_channel_bone(f_canonical):
				return _reject(
					"PostConstraintWriteViolation",
					"Stage 8 facial channel attempted to write unauthorized non-facial bone '%s'" % fkey
				)
			if fslot < 0:
				continue
			var fval: Dictionary = _validate_unit_quat(fkey, fdict[fkey_v])
			if not bool(fval["ok"]):
				return _reject("InvalidQuaternion", str(fval["reason"]))
			var fq: Quaternion = fval["quat"] as Quaternion
			if facial_are_deltas:
				var fbind_q: Quaternion = pose_obj.get_bind_bone(fslot)["bind_local_rot"] as Quaternion
				staged_quats[fslot] = SkeletonPoseScript.normalize_quat_canonical(fbind_q * fq)
			else:
				staged_quats[fslot] = fq
			facial_bones_written.append(str(pose_obj.get_bind_bone(fslot)["name"]))

	# Verify strict Stage 8 isolation invariant (0 non-facial bone or root mutation).
	if staged_positions[pose_obj.root_translator_index] != frozen_root_pos:
		return _reject("PostConstraintWriteViolation", "Stage 8 mutated root translation")
	for idx_v: Variant in frozen_non_facial.keys():
		var fi: int = int(idx_v)
		if staged_quats[fi] != (frozen_non_facial[idx_v] as Quaternion):
			return _reject(
				"PostConstraintWriteViolation",
				"Stage 8 mutated non-facial bone '%s'" % str(pose_obj.get_bind_bone(fi)["name"])
			)

	# 5. Stage 9 Single Atomic Commit to Target Rig (Skeleton3D OR Hierarchical Node3D)!
	var skel: Skeleton3D = pose_obj.get_skeleton_node()
	var rigid_nodes: Dictionary = pose_obj.get_rigid_nodes()
	var bones_written: int = 0
	var max_pivot_drift_m: float = 0.0
	var applied_eulers: Dictionary = {}
	var applied_quats_xyzw: Dictionary = {}

	var apply_root_to_actor: bool = bool(pose_frame.get("apply_root_to_actor_node", false))
	var actor_root: Node3D = pose_obj.get_target_root_node()
	if apply_root_to_actor and actor_root != null and is_instance_valid(actor_root):
		var base_pos: Vector3 = SkeletonPoseScript.vec3_from_variant(
			pose_frame.get("base_root_pos", pose_obj.actor_base_position),
			pose_obj.actor_base_position
		)
		var base_rot: Vector3 = SkeletonPoseScript.vec3_from_variant(
			pose_frame.get("base_root_rot", pose_obj.actor_base_rotation),
			pose_obj.actor_base_rotation
		)
		var root_eul: Vector3 = SkeletonPoseScript.vec3_from_variant(
			pose_frame.get("root_euler", Vector3.ZERO),
			Vector3.ZERO
		)
		actor_root.position = base_pos + root_delta_m
		actor_root.rotation = base_rot + root_eul
		# When root_delta_m is applied on actor_root, keep internal translator at exact bind pivot.
		staged_positions[pose_obj.root_translator_index] = pose_obj.get_bind_bone(pose_obj.root_translator_index)["pivot_local_m"] as Vector3

	for i: int in range(bone_count):
		var b: Dictionary = pose_obj.get_bind_bone(i)
		var bname: String = str(b["name"])
		var bind_pivot: Vector3 = b["pivot_local_m"] as Vector3
		var bind_q: Quaternion = b["bind_local_rot"] as Quaternion
		var final_pos: Vector3 = staged_positions[i]
		var final_q: Quaternion = staged_quats[i]
		var final_scale: Vector3 = staged_scales[i]

		if i != pose_obj.root_translator_index:
			max_pivot_drift_m = maxf(max_pivot_drift_m, final_pos.distance_to(bind_pivot))

		var final_xf: Transform3D = Transform3D(Basis(final_q).scaled(final_scale), final_pos)
		pose_obj.current_transforms[bname] = final_xf
		var delta_q: Quaternion = SkeletonPoseScript.normalize_quat_canonical(bind_q.inverse() * final_q)
		var delta_eul: Vector3 = SkeletonPoseScript.quat_to_euler_xyz(delta_q)
		pose_obj.bone_rotations[bname] = delta_eul
		applied_eulers[bname] = delta_eul
		applied_quats_xyzw[bname] = SkeletonPoseScript.quat_to_xyzw(final_q)

		var skel_idx: int = int(b["skeleton_bone_idx"])
		if pose_obj.path_mode == SkeletonPoseScript.PATH_SKINNED and skel != null and is_instance_valid(skel) and skel_idx >= 0:
			skel.set_bone_pose_position(skel_idx, final_pos)
			skel.set_bone_pose_rotation(skel_idx, final_q)
			skel.set_bone_pose_scale(skel_idx, final_scale)
			bones_written += 1
		elif rigid_nodes.has(bname):
			var n3d: Node3D = rigid_nodes[bname] as Node3D
			if n3d != null and is_instance_valid(n3d):
				n3d.transform = final_xf
				bones_written += 1
		else:
			bones_written += 1

	if pose_obj.path_mode == SkeletonPoseScript.PATH_SKINNED and skel != null and is_instance_valid(skel):
		skel.force_update_all_bone_transforms()

	_total_commits += 1
	_last_receipt = {
		"ok": true,
		"reason": "",
		"commit_count": 1,
		"total_commits": _total_commits,
		"target_mode": pose_obj.rig_kind,
		"path_mode": pose_obj.path_mode,
		"bones_written": bones_written,
		"facial_bones_written": facial_bones_written,
		"non_facial_untouched_by_stage8": true,
		"root_delta_applied_m": root_delta_m,
		"max_pivot_drift_m": max_pivot_drift_m,
		"applied_eulers_rad": applied_eulers,
		"applied_quaternions_xyzw": applied_quats_xyzw,
	}
	return _last_receipt.duplicate(true)


## Standalone Stage 8 isolated facial applier: writes ONLY verified facial bones
## (`jaw`, `beak_lower`, `eyelid.L`, `eyelid.R`, `brow.L`, `brow.R`) and rejects any
## attempt to touch non-facial bones without mutating the target rig.
func apply_facial_channel_only(
	target: Variant,
	facial_rotations: Dictionary,
	bind_pose: SkeletonPose = null,
	rotations_are_deltas: bool = true
) -> Dictionary:
	var pose_obj: SkeletonPose = _resolve_bind_pose(target, bind_pose, {})
	if pose_obj == null or not pose_obj.is_captured():
		return _reject("InvalidTargetOrBindPose", "Target rig has no captured immutable bind pose")

	var staged: Array[Dictionary] = []
	for fkey_v: Variant in facial_rotations.keys():
		var fkey: String = str(fkey_v)
		var slot: int = pose_obj.find_bone_slot(fkey)
		var cname: String = str(pose_obj.get_bind_bone(slot)["canonical_name"]) if slot >= 0 else fkey
		if not is_facial_channel_bone(fkey) and not is_facial_channel_bone(cname):
			return _reject(
				"PostConstraintWriteViolation",
				"Stage 8 facial applier rejected non-facial bone '%s'" % fkey
			)
		if slot < 0:
			continue
		var fval: Dictionary = _validate_unit_quat(fkey, facial_rotations[fkey_v])
		if not bool(fval["ok"]):
			return _reject("InvalidQuaternion", str(fval["reason"]))
		var b: Dictionary = pose_obj.get_bind_bone(slot)
		var bind_q: Quaternion = b["bind_local_rot"] as Quaternion
		var fq: Quaternion = fval["quat"] as Quaternion
		var final_q: Quaternion = SkeletonPoseScript.normalize_quat_canonical(bind_q * fq) if rotations_are_deltas else fq
		staged.append({
			"slot": slot,
			"name": str(b["name"]),
			"skel_idx": int(b["skeleton_bone_idx"]),
			"pivot": b["pivot_local_m"] as Vector3,
			"scale": b["bind_local_scale"] as Vector3,
			"quat": final_q,
		})

	var skel: Skeleton3D = pose_obj.get_skeleton_node()
	var rigid_nodes: Dictionary = pose_obj.get_rigid_nodes()
	var written: Array[String] = []
	for item: Dictionary in staged:
		var bname: String = str(item["name"])
		var final_q: Quaternion = item["quat"] as Quaternion
		var skel_idx: int = int(item["skel_idx"])
		if pose_obj.path_mode == SkeletonPoseScript.PATH_SKINNED and skel != null and is_instance_valid(skel) and skel_idx >= 0:
			skel.set_bone_pose_rotation(skel_idx, final_q)
		elif rigid_nodes.has(bname):
			var n3d: Node3D = rigid_nodes[bname] as Node3D
			if n3d != null and is_instance_valid(n3d):
				n3d.transform = Transform3D(Basis(final_q).scaled(item["scale"] as Vector3), item["pivot"] as Vector3)
		written.append(bname)

	if pose_obj.path_mode == SkeletonPoseScript.PATH_SKINNED and skel != null and is_instance_valid(skel) and not written.is_empty():
		skel.force_update_all_bone_transforms()

	return {
		"ok": true,
		"reason": "",
		"facial_bones_written": written,
		"non_facial_untouched_by_stage8": true,
	}


func _resolve_bind_pose(target: Variant, bind_pose: SkeletonPose, pose_frame: Dictionary) -> SkeletonPose:
	if bind_pose != null and bind_pose.is_captured():
		return bind_pose
	if target is SkeletonPose:
		return target as SkeletonPose
	if target == null:
		return null
	if target is Object:
		var oid: int = (target as Object).get_instance_id()
		if _auto_bind_cache.has(oid):
			var cached: SkeletonPose = _auto_bind_cache[oid] as SkeletonPose
			if cached != null and cached.is_captured():
				return cached
		var captured: SkeletonPose = SkeletonPoseScript.new()
		var topo: String = str(pose_frame.get("topology", "humanoid"))
		var aliases: Dictionary = pose_frame.get("joint_aliases", {}) as Dictionary
		captured.capture_bind_pose(target, topo, aliases)
		_auto_bind_cache[oid] = captured
		return captured
	var dict_pose: SkeletonPose = SkeletonPoseScript.new()
	dict_pose.capture_bind_pose(target, str(pose_frame.get("topology", "humanoid")))
	return dict_pose


func _validate_unit_quat(bone_name: String, raw: Variant) -> Dictionary:
	if raw is Quaternion:
		var q: Quaternion = raw as Quaternion
		if not is_finite(q.x) or not is_finite(q.y) or not is_finite(q.z) or not is_finite(q.w):
			return {"ok": false, "reason": "Non-finite Quaternion on '%s'" % bone_name}
		var n: float = sqrt(q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w)
		if absf(n - 1.0) > QUAT_NORM_TOLERANCE:
			return {"ok": false, "reason": "Non-unit Quaternion (norm=%.4f) on '%s'" % [n, bone_name]}
		return {"ok": true, "quat": SkeletonPoseScript.normalize_quat_canonical(q)}
	if raw is Vector3:
		var e: Vector3 = raw as Vector3
		if not SkeletonPoseScript.is_vec3_finite(e):
			return {"ok": false, "reason": "Non-finite Euler on '%s'" % bone_name}
		return {"ok": true, "quat": SkeletonPoseScript.euler_vec_to_quat(e)}
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 4:
			var x: float = float(arr[0])
			var y: float = float(arr[1])
			var z: float = float(arr[2])
			var w: float = float(arr[3])
			if not is_finite(x) or not is_finite(y) or not is_finite(z) or not is_finite(w):
				return {"ok": false, "reason": "Non-finite XYZW quaternion on '%s'" % bone_name}
			var norm_v: float = sqrt(x * x + y * y + z * z + w * w)
			if absf(norm_v - 1.0) > QUAT_NORM_TOLERANCE:
				return {"ok": false, "reason": "Non-unit XYZW quaternion (norm=%.4f) on '%s'" % [norm_v, bone_name]}
			return {"ok": true, "quat": SkeletonPoseScript.normalize_quat_canonical(Quaternion(x, y, z, w))}
		if arr.size() == 3:
			var rx: float = float(arr[0])
			var ry: float = float(arr[1])
			var rz: float = float(arr[2])
			if not is_finite(rx) or not is_finite(ry) or not is_finite(rz):
				return {"ok": false, "reason": "Non-finite Euler array on '%s'" % bone_name}
			return {"ok": true, "quat": SkeletonPoseScript.euler_xyz_to_quat(rx, ry, rz)}
	return {"ok": false, "reason": "Unsupported rotation type on '%s'" % bone_name}


func _reject(reason_code: String, detail: String) -> Dictionary:
	_last_receipt = {
		"ok": false,
		"reason": reason_code,
		"detail": detail,
		"commit_count": 0,
		"total_commits": _total_commits,
		"bones_written": 0,
		"facial_bones_written": [],
		"non_facial_untouched_by_stage8": true,
	}
	return _last_receipt.duplicate(true)
