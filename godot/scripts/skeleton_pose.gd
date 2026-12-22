class_name SkeletonPose
extends RefCounted

## WP-AC16 / Ticket 312B: Unified Dual-Path Skeleton Pose & Immutable Bind-Pose Snapshot.
## Supports BOTH real `Skeleton3D` rigs AND hierarchical split-bone `Node3D` rigs with:
## - Immutable bind-pose capture (zero cumulative drift across 100+ frames at 120 Hz)
## - Topology-scoped bone-name alias resolution driven directly by `motion_program.v2.json`
## - Topological single-pass exact Forward Kinematics (matching Rust `motion_v2/solver.rs`)
## - Stage 7 FK revalidation for ground contact residuals (<= 1 mm) and zero joint inversions
## - Full backward compatibility with Ticket 312B `bind()` / `sample_pose()` callers.

const PATH_SKINNED: String = "skinned_mesh"
const PATH_RIGID: String = "rigid_parts"
const RIG_KIND_SKELETON3D: String = "skeleton3d"
const RIG_KIND_NODE3D_HIERARCHY: String = "node3d_hierarchy"
const RIG_KIND_RIGID_DICT: String = "rigid_dict"

const INVERSION_ANGLE_EPSILON: float = 1e-4
const DEFAULT_CONTACT_TOLERANCE_M: float = 0.001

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

var instance_id: String = ""
var path_mode: String = PATH_RIGID
var rig_kind: String = RIG_KIND_RIGID_DICT
var family_id: String = ""
var archetype: String = "biped"
var topology_id: String = "humanoid"
var anatomical_preset: String = "humanoid"
var bend_sign: int = 1
var wing_bind: String = "spread"
var attack_style: String = "shield_bash"
var has_ears: bool = true
var has_wings: bool = false
var has_jaw: bool = true
var ear_droop_rad: float = 0.0
var body_height_m: float = 1.0
var body_length_m: float = 1.0

var bind_transforms: Dictionary = {}
var current_transforms: Dictionary = {}
var bone_rotations: Dictionary = {}
var bone_offsets: Dictionary = {}
var local_spaces: Dictionary = {
	"toe_tip": Transform3D.IDENTITY,
	"mouth": Transform3D.IDENTITY,
	"wing": Transform3D.IDENTITY,
	"weapon": Transform3D.IDENTITY,
}
var weapon_trail_points: Array = []
var wing_segment_angles_deg: Array = [0.0, 0.0, 0.0, 0.0]

# Immutable Motion v2 bind-pose representation (never mutated after capture_bind_pose / bind).
var root_translator_index: int = 0
var root_translator_name: String = ""
var actor_base_position: Vector3 = Vector3.ZERO
var actor_base_rotation: Vector3 = Vector3.ZERO
var actor_base_quaternion: Quaternion = Quaternion.IDENTITY
var bind_world_state: Dictionary = {}

var _target_root_node: Node3D = null
var _skeleton_node: Skeleton3D = null
var _rigid_nodes: Dictionary = {}
var _motion_set: Dictionary = {}
var _motion_fit: Dictionary = {}
var _joint_aliases_doc: Dictionary = {}

# Topological parent-before-child immutable bone records.
var _bind_bones: Array[Dictionary] = []
var _slot_by_raw_name: Dictionary = {}
var _slot_by_canonical_name: Dictionary = {}
var _slot_by_lower_name: Dictionary = {}
var _bound_bones_set: Dictionary = {}
var _captured_immutable: bool = false


# ============================================================================
# Shared Cross-Engine Right-Handed Math Utilities (Rust / JS / Godot Parity)
# ============================================================================

static func normalize_quat_canonical(q: Quaternion) -> Quaternion:
	if not is_finite(q.x) or not is_finite(q.y) or not is_finite(q.z) or not is_finite(q.w):
		return Quaternion.IDENTITY
	var len_sq: float = q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w
	if len_sq <= 1e-12:
		return Quaternion.IDENTITY
	var inv: float = 1.0 / sqrt(len_sq)
	var nx: float = q.x * inv
	var ny: float = q.y * inv
	var nz: float = q.z * inv
	var nw: float = q.w * inv
	if nw < 0.0:
		return Quaternion(-nx, -ny, -nz, -nw)
	return Quaternion(nx, ny, nz, nw)


## Intrinsic right-handed XYZ Euler (rad) -> unit quaternion (q_x * q_y * q_z).
## Matches `rust/seed_core/src/motion_v2/solver.rs::quat_from_euler_xyz` bit-for-bit.
static func euler_xyz_to_quat(rx: float, ry: float, rz: float) -> Quaternion:
	var s1: float = sin(rx * 0.5)
	var c1: float = cos(rx * 0.5)
	var s2: float = sin(ry * 0.5)
	var c2: float = cos(ry * 0.5)
	var s3: float = sin(rz * 0.5)
	var c3: float = cos(rz * 0.5)
	var q := Quaternion(
		s1 * c2 * c3 + c1 * s2 * s3,
		c1 * s2 * c3 - s1 * c2 * s3,
		c1 * c2 * s3 + s1 * s2 * c3,
		c1 * c2 * c3 - s1 * s2 * s3
	)
	return normalize_quat_canonical(q)


static func euler_vec_to_quat(e: Vector3) -> Quaternion:
	return euler_xyz_to_quat(e.x, e.y, e.z)


## Exact inverse of `euler_xyz_to_quat`: unit quaternion -> intrinsic XYZ Euler (rad).
## Matches `rust/seed_core/src/motion_v2/solver.rs::quat_to_euler_xyz`.
static func quat_to_euler_xyz(q: Quaternion) -> Vector3:
	var uq: Quaternion = normalize_quat_canonical(q)
	var x: float = uq.x
	var y: float = uq.y
	var z: float = uq.z
	var w: float = uq.w

	var m00: float = 1.0 - 2.0 * (y * y + z * z)
	var m01: float = 2.0 * (x * y - w * z)
	var m02: float = 2.0 * (x * z + w * y)
	var m11: float = 1.0 - 2.0 * (x * x + z * z)
	var m12: float = 2.0 * (y * z - w * x)
	var m21: float = 2.0 * (y * z + w * x)
	var m22: float = 1.0 - 2.0 * (x * x + y * y)

	var ry: float = asin(clampf(m02, -1.0, 1.0))
	if absf(m02) < 0.999999:
		var rx: float = atan2(-m12, m22)
		var rz: float = atan2(-m01, m00)
		return Vector3(rx, ry, rz)
	var rx_gimbal: float = atan2(m21, m11)
	return Vector3(rx_gimbal, ry, 0.0)


static func quat_to_xyzw(q: Quaternion) -> Array:
	var uq: Quaternion = normalize_quat_canonical(q)
	return [uq.x, uq.y, uq.z, uq.w]


static func xyzw_to_quat(raw: Variant) -> Quaternion:
	if raw is Quaternion:
		return normalize_quat_canonical(raw as Quaternion)
	if raw is Vector3:
		return euler_vec_to_quat(raw as Vector3)
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 4:
			return normalize_quat_canonical(Quaternion(float(arr[0]), float(arr[1]), float(arr[2]), float(arr[3])))
		if arr.size() == 3:
			return euler_xyz_to_quat(float(arr[0]), float(arr[1]), float(arr[2]))
	if raw is PackedFloat32Array:
		var pf: PackedFloat32Array = raw as PackedFloat32Array
		if pf.size() >= 4:
			return normalize_quat_canonical(Quaternion(pf[0], pf[1], pf[2], pf[3]))
	return Quaternion.IDENTITY


static func quat_slerp_shortest(a: Quaternion, b: Quaternion, t: float) -> Quaternion:
	var w: float = clampf(t, 0.0, 1.0)
	var qa: Quaternion = normalize_quat_canonical(a)
	var qb: Quaternion = normalize_quat_canonical(b)
	if w <= 0.0:
		return qa
	if w >= 1.0:
		return qb
	var dot_v: float = qa.x * qb.x + qa.y * qb.y + qa.z * qb.z + qa.w * qb.w
	if dot_v < 0.0:
		dot_v = -dot_v
		qb = Quaternion(-qb.x, -qb.y, -qb.z, -qb.w)
	if dot_v > 0.9995:
		return normalize_quat_canonical(Quaternion(
			lerpf(qa.x, qb.x, w),
			lerpf(qa.y, qb.y, w),
			lerpf(qa.z, qb.z, w),
			lerpf(qa.w, qb.w, w)
		))
	var theta_0: float = acos(clampf(dot_v, -1.0, 1.0))
	var sin_t0: float = sin(theta_0)
	var theta: float = theta_0 * w
	var s0: float = sin(theta_0 - theta) / sin_t0
	var s1: float = sin(theta) / sin_t0
	return normalize_quat_canonical(Quaternion(
		qa.x * s0 + qb.x * s1,
		qa.y * s0 + qb.y * s1,
		qa.z * s0 + qb.z * s1,
		qa.w * s0 + qb.w * s1
	))


static func quat_scale_angle(q: Quaternion, weight: float) -> Quaternion:
	var w: float = clampf(weight, 0.0, 1.0)
	if w <= 0.0:
		return Quaternion.IDENTITY
	var uq: Quaternion = normalize_quat_canonical(q)
	if absf(w - 1.0) <= 1e-7:
		return uq
	var sin_half: float = sqrt(uq.x * uq.x + uq.y * uq.y + uq.z * uq.z)
	if sin_half <= 1e-7:
		return Quaternion.IDENTITY
	var half_angle: float = atan2(sin_half, uq.w)
	var scaled_half: float = half_angle * w
	var factor: float = sin(scaled_half) / sin_half
	return normalize_quat_canonical(Quaternion(
		uq.x * factor,
		uq.y * factor,
		uq.z * factor,
		cos(scaled_half)
	))


static func quat_angular_distance_rad(a: Quaternion, b: Quaternion) -> float:
	var qa: Quaternion = normalize_quat_canonical(a)
	var qb: Quaternion = normalize_quat_canonical(b)
	var d: float = qa.x * qb.x + qa.y * qb.y + qa.z * qb.z + qa.w * qb.w
	if d < 0.0:
		qb = Quaternion(-qb.x, -qb.y, -qb.z, -qb.w)
	var dx: float = qa.x - qb.x
	var dy: float = qa.y - qb.y
	var dz: float = qa.z - qb.z
	var dw: float = qa.w - qb.w
	var sx: float = qa.x + qb.x
	var sy: float = qa.y + qb.y
	var sz: float = qa.z + qb.z
	var sw: float = qa.w + qb.w
	var diff_len: float = sqrt(dx * dx + dy * dy + dz * dz + dw * dw)
	var sum_len: float = sqrt(sx * sx + sy * sy + sz * sz + sw * sw)
	return 2.0 * atan2(diff_len, maxf(sum_len, 1e-12))


static func quat_from_axis_angle(axis: Vector3, angle_rad: float) -> Quaternion:
	if not is_finite(angle_rad) or axis.length_squared() <= 1e-12:
		return Quaternion.IDENTITY
	var u: Vector3 = axis.normalized()
	var half: float = angle_rad * 0.5
	var s: float = sin(half)
	return normalize_quat_canonical(Quaternion(u.x * s, u.y * s, u.z * s, cos(half)))


static func quat_from_unit_vectors(from_v: Vector3, to_v: Vector3) -> Quaternion:
	if from_v.length_squared() <= 1e-12 or to_v.length_squared() <= 1e-12:
		return Quaternion.IDENTITY
	var u: Vector3 = from_v.normalized()
	var v: Vector3 = to_v.normalized()
	var d: float = clampf(u.dot(v), -1.0, 1.0)
	if d > 0.999999:
		return Quaternion.IDENTITY
	if d < -0.999999:
		var fallback: Vector3 = Vector3(1.0, 0.0, 0.0) if absf(u.x) < 0.9 else Vector3(0.0, 1.0, 0.0)
		var axis: Vector3 = u.cross(fallback)
		if axis.length_squared() <= 1e-12:
			axis = Vector3(0.0, 0.0, 1.0)
		else:
			axis = axis.normalized()
		return normalize_quat_canonical(Quaternion(axis.x, axis.y, axis.z, 0.0))
	var c: Vector3 = u.cross(v)
	return normalize_quat_canonical(Quaternion(c.x, c.y, c.z, 1.0 + d))


static func vec3_from_variant(raw: Variant, fallback: Vector3 = Vector3.ZERO) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	if raw is PackedFloat32Array:
		var pf: PackedFloat32Array = raw as PackedFloat32Array
		if pf.size() >= 3:
			return Vector3(pf[0], pf[1], pf[2])
	return fallback


static func is_vec3_finite(v: Vector3) -> bool:
	return is_finite(v.x) and is_finite(v.y) and is_finite(v.z)


static func is_facial_bone(bone_name: String) -> bool:
	return FACIAL_CHANNEL_BONES.has(bone_name)


# ============================================================================
# Joint Alias Resolution Driven Strictly by `motion_program.v2.json`
# ============================================================================

static func is_forbidden_alias_collapse(
	raw_name: String,
	target_name: String,
	topology: String,
	joint_aliases_doc: Dictionary
) -> bool:
	if joint_aliases_doc.is_empty():
		return false
	var forbidden_list: Variant = joint_aliases_doc.get("forbiddenCollapses", [])
	if not (forbidden_list is Array):
		return false
	var topo_l: String = topology.strip_edges().to_lower()
	for rule_v: Variant in forbidden_list as Array:
		if not (rule_v is Dictionary):
			continue
		var rule: Dictionary = rule_v as Dictionary
		var topos: Array = rule.get("topologies", []) as Array
		if not topos.is_empty() and not topos.has(topo_l):
			continue
		var sources: Array = rule.get("sourceChannels", rule.get("from", [])) as Array
		var blocked_targets: Array = rule.get("forbiddenTargets", rule.get("to", [])) as Array
		if sources.has(raw_name) and blocked_targets.has(target_name):
			return true
	return false


static func resolve_canonical_name(
	raw_name: String,
	topology: String,
	joint_aliases_doc: Dictionary,
	global_alias_map: Dictionary = {}
) -> String:
	var cleaned: String = raw_name.strip_edges()
	if cleaned.is_empty():
		return ""
	var topo_l: String = topology.strip_edges().to_lower()

	# 1. Topology-scoped alias override from `jointAliases.topologyScopedAliases`
	var topo_aliases: Variant = joint_aliases_doc.get("topologyScopedAliases", {})
	if topo_aliases is Dictionary and (topo_aliases as Dictionary).has(topo_l):
		var scoped: Variant = (topo_aliases as Dictionary)[topo_l]
		if scoped is Dictionary and (scoped as Dictionary).has(cleaned):
			var mapped: String = str((scoped as Dictionary)[cleaned])
			if not is_forbidden_alias_collapse(cleaned, mapped, topo_l, joint_aliases_doc):
				return mapped

	# 2. Global precompiled alias map (`mappings.globalAliasToCanonical`)
	if not global_alias_map.is_empty():
		if global_alias_map.has(cleaned):
			var gm: String = str(global_alias_map[cleaned])
			if not is_forbidden_alias_collapse(cleaned, gm, topo_l, joint_aliases_doc):
				# Re-check topology-scoped remapping of the canonical target
				if topo_aliases is Dictionary and (topo_aliases as Dictionary).has(topo_l):
					var scoped2: Dictionary = (topo_aliases as Dictionary)[topo_l] as Dictionary
					if scoped2.has(gm):
						return str(scoped2[gm])
				return gm
		var cleaned_l: String = cleaned.to_lower()
		if global_alias_map.has(cleaned_l):
			var gm2: String = str(global_alias_map[cleaned_l])
			if not is_forbidden_alias_collapse(cleaned, gm2, topo_l, joint_aliases_doc):
				if topo_aliases is Dictionary and (topo_aliases as Dictionary).has(topo_l):
					var scoped3: Dictionary = (topo_aliases as Dictionary)[topo_l] as Dictionary
					if scoped3.has(gm2):
						return str(scoped3[gm2])
				return gm2

	# 3. Direct scan of `jointAliases.canonicalJoints`
	var canonical_joints: Variant = joint_aliases_doc.get("canonicalJoints", [])
	if canonical_joints is Array:
		var cleaned_low: String = cleaned.to_lower()
		for entry_v: Variant in canonical_joints as Array:
			if not (entry_v is Dictionary):
				continue
			var entry: Dictionary = entry_v as Dictionary
			var cname: String = str(entry.get("canonicalName", ""))
			if cname == cleaned or cname.to_lower() == cleaned_low:
				if topo_aliases is Dictionary and (topo_aliases as Dictionary).has(topo_l):
					var scoped4: Dictionary = (topo_aliases as Dictionary)[topo_l] as Dictionary
					if scoped4.has(cname):
						return str(scoped4[cname])
				return cname
			var aliases_arr: Variant = entry.get("aliases", [])
			if aliases_arr is Array:
				for al_v: Variant in aliases_arr as Array:
					var al_s: String = str(al_v)
					if al_s == cleaned or al_s.to_lower() == cleaned_low:
						if not is_forbidden_alias_collapse(cleaned, cname, topo_l, joint_aliases_doc):
							if topo_aliases is Dictionary and (topo_aliases as Dictionary).has(topo_l):
								var scoped5: Dictionary = (topo_aliases as Dictionary)[topo_l] as Dictionary
								if scoped5.has(cname):
									return str(scoped5[cname])
							return cname
	return cleaned


# ============================================================================
# Motion v2 Immutable Bind-Pose Capture (Skeleton3D AND Hierarchical Node3D)
# ============================================================================

func capture_bind_pose(
	target: Variant,
	p_topology_id: String = "",
	joint_aliases_doc: Dictionary = {},
	global_alias_map: Dictionary = {},
	motion_set: Dictionary = {},
	clone_key: String = ""
) -> Dictionary:
	instance_id = clone_key if not clone_key.is_empty() else str(get_instance_id())
	_joint_aliases_doc = joint_aliases_doc
	if not p_topology_id.strip_edges().is_empty():
		topology_id = p_topology_id.strip_edges().to_lower()

	_bind_bones = []
	_slot_by_raw_name = {}
	_slot_by_canonical_name = {}
	_slot_by_lower_name = {}
	_bound_bones_set = {}
	bind_transforms = {}
	current_transforms = {}
	bone_rotations = {}
	bone_offsets = {}
	_rigid_nodes = {}
	_skeleton_node = null
	_target_root_node = null
	root_translator_index = 0
	root_translator_name = ""
	actor_base_position = Vector3.ZERO
	actor_base_rotation = Vector3.ZERO
	actor_base_quaternion = Quaternion.IDENTITY

	if not motion_set.is_empty():
		_configure_metadata_from_motion_set(motion_set)

	var raw_records: Array[Dictionary] = []

	if target is Skeleton3D:
		var skel: Skeleton3D = target as Skeleton3D
		path_mode = PATH_SKINNED
		rig_kind = RIG_KIND_SKELETON3D
		_skeleton_node = skel
		if skel.get_parent() is Node3D:
			_target_root_node = skel.get_parent() as Node3D
		else:
			_target_root_node = skel
		_capture_actor_base_from_node(_target_root_node)
		raw_records = _extract_skeleton3d_records(skel)
	elif target is Dictionary:
		var dict_t: Dictionary = target as Dictionary
		if dict_t.has("skeleton") and dict_t["skeleton"] is Skeleton3D:
			var skel2: Skeleton3D = dict_t["skeleton"] as Skeleton3D
			path_mode = PATH_SKINNED
			rig_kind = RIG_KIND_SKELETON3D
			_skeleton_node = skel2
			if dict_t.has("root") and dict_t["root"] is Node3D:
				_target_root_node = dict_t["root"] as Node3D
			else:
				_target_root_node = skel2
			_capture_actor_base_from_node(_target_root_node)
			raw_records = _extract_skeleton3d_records(skel2)
		elif dict_t.has("_hierarchical_bones") and dict_t["_hierarchical_bones"] is Array:
			path_mode = PATH_RIGID
			rig_kind = RIG_KIND_RIGID_DICT
			for rec_v: Variant in dict_t["_hierarchical_bones"] as Array:
				if rec_v is Dictionary:
					raw_records.append(rec_v as Dictionary)
		else:
			path_mode = PATH_RIGID
			rig_kind = RIG_KIND_RIGID_DICT
			raw_records = _extract_dict_records(dict_t)
	elif target is Node3D:
		var root_n: Node3D = target as Node3D
		_target_root_node = root_n
		_capture_actor_base_from_node(root_n)
		var skel3: Skeleton3D = _find_skeleton(root_n)
		if skel3 != null:
			path_mode = PATH_SKINNED
			rig_kind = RIG_KIND_SKELETON3D
			_skeleton_node = skel3
			raw_records = _extract_skeleton3d_records(skel3)
		else:
			path_mode = PATH_RIGID
			rig_kind = RIG_KIND_NODE3D_HIERARCHY
			raw_records = _extract_node3d_hierarchy_records(root_n)
	elif target is Node:
		var skel4: Skeleton3D = _find_skeleton(target as Node)
		if skel4 != null:
			path_mode = PATH_SKINNED
			rig_kind = RIG_KIND_SKELETON3D
			_skeleton_node = skel4
			raw_records = _extract_skeleton3d_records(skel4)
		else:
			path_mode = PATH_RIGID
			rig_kind = RIG_KIND_NODE3D_HIERARCHY
			raw_records = _extract_node3d_hierarchy_records(target as Node)
	else:
		path_mode = PATH_RIGID
		rig_kind = RIG_KIND_RIGID_DICT

	if raw_records.is_empty():
		raw_records = [
			{"name": "pelvis", "parent_name": "", "transform": Transform3D.IDENTITY, "skeleton_bone_idx": -1, "node_ref": null},
			{"name": "torso", "parent_name": "pelvis", "transform": Transform3D(Basis.IDENTITY, Vector3(0.0, body_height_m * 0.45, 0.0)), "skeleton_bone_idx": -1, "node_ref": null},
			{"name": "head", "parent_name": "torso", "transform": Transform3D(Basis.IDENTITY, Vector3(0.0, body_height_m * 0.33, body_length_m * 0.25)), "skeleton_bone_idx": -1, "node_ref": null},
		]

	# Topological parent-before-child ordering (guarantees single-pass exact FK).
	var raw_by_name: Dictionary = {}
	for i: int in range(raw_records.size()):
		raw_by_name[str(raw_records[i]["name"])] = i

	var visit_state: PackedInt32Array = PackedInt32Array()
	visit_state.resize(raw_records.size())
	var ordered_indices: Array[int] = []
	for i: int in range(raw_records.size()):
		_topo_visit(i, raw_records, raw_by_name, visit_state, ordered_indices)

	var new_slot_by_raw: Dictionary = {}
	for slot_idx: int in range(ordered_indices.size()):
		var r_idx: int = ordered_indices[slot_idx]
		var rec: Dictionary = raw_records[r_idx]
		var bname: String = str(rec["name"])
		new_slot_by_raw[bname] = slot_idx

	for slot_idx: int in range(ordered_indices.size()):
		var r_idx: int = ordered_indices[slot_idx]
		var rec: Dictionary = raw_records[r_idx]
		var bname: String = str(rec["name"])
		var pname: String = str(rec.get("parent_name", ""))
		var p_slot: int = int(new_slot_by_raw.get(pname, -1)) if not pname.is_empty() else -1
		var xf: Transform3D = rec.get("transform", Transform3D.IDENTITY) as Transform3D
		var bind_q: Quaternion = normalize_quat_canonical(xf.basis.get_rotation_quaternion())
		var bind_scale: Vector3 = xf.basis.get_scale()
		if not is_vec3_finite(bind_scale) or bind_scale.length_squared() < 1e-8:
			bind_scale = Vector3.ONE
		var canonical: String = resolve_canonical_name(bname, topology_id, joint_aliases_doc, global_alias_map)

		var entry: Dictionary = {
			"slot": slot_idx,
			"name": bname,
			"canonical_name": canonical,
			"parent_slot": p_slot,
			"skeleton_bone_idx": int(rec.get("skeleton_bone_idx", -1)),
			"node_ref": rec.get("node_ref", null),
			"pivot_local_m": xf.origin,
			"bind_local_rot": bind_q,
			"bind_local_scale": bind_scale,
			"bind_transform": xf,
			"is_root_translator": false,
		}
		_bind_bones.append(entry)
		_slot_by_raw_name[bname] = slot_idx
		_slot_by_lower_name[bname.to_lower()] = slot_idx
		if not canonical.is_empty() and not _slot_by_canonical_name.has(canonical):
			_slot_by_canonical_name[canonical] = slot_idx
		_bound_bones_set[bname] = true
		if not canonical.is_empty():
			_bound_bones_set[canonical] = true
		bind_transforms[bname] = xf
		if rec.get("node_ref", null) is Node3D:
			_rigid_nodes[bname] = rec["node_ref"]

	# Resolve single root translator joint: pelvis -> first canonical pelvis -> root -> slot 0
	if _slot_by_canonical_name.has("pelvis"):
		root_translator_index = int(_slot_by_canonical_name["pelvis"])
	elif _slot_by_raw_name.has("pelvis"):
		root_translator_index = int(_slot_by_raw_name["pelvis"])
	elif _slot_by_lower_name.has("pelvis"):
		root_translator_index = int(_slot_by_lower_name["pelvis"])
	else:
		root_translator_index = 0

	if root_translator_index >= 0 and root_translator_index < _bind_bones.size():
		_bind_bones[root_translator_index]["is_root_translator"] = true
		root_translator_name = str(_bind_bones[root_translator_index]["name"])

	_captured_immutable = true
	reset_to_bind_pose()
	bind_world_state = compute_fk(Vector3.ZERO, immutable_bind_rotations(), Vector3.ZERO, Quaternion.IDENTITY)

	return {
		"ok": true,
		"instance_id": instance_id,
		"path_mode": path_mode,
		"rig_kind": rig_kind,
		"topology": topology_id,
		"bone_count": _bind_bones.size(),
		"root_translator": root_translator_name,
		"anatomical_preset": anatomical_preset,
		"bend_sign": bend_sign,
		"wing_bind": wing_bind,
		"attack_style": attack_style,
	}


func _topo_visit(
	idx: int,
	records: Array[Dictionary],
	by_name: Dictionary,
	state: PackedInt32Array,
	out: Array[int]
) -> void:
	if state[idx] == 2 or state[idx] == 1:
		return
	state[idx] = 1
	var pname: String = str(records[idx].get("parent_name", ""))
	if not pname.is_empty() and by_name.has(pname):
		var p_idx: int = int(by_name[pname])
		if p_idx != idx:
			_topo_visit(p_idx, records, by_name, state, out)
	state[idx] = 2
	out.append(idx)


func _capture_actor_base_from_node(node: Node3D) -> void:
	if node == null or not is_instance_valid(node):
		return
	actor_base_position = node.position
	actor_base_rotation = node.rotation
	actor_base_quaternion = normalize_quat_canonical(node.transform.basis.get_rotation_quaternion())


func _extract_skeleton3d_records(skel: Skeleton3D) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var count: int = skel.get_bone_count()
	for idx: int in range(count):
		var bname: String = skel.get_bone_name(idx)
		var pidx: int = skel.get_bone_parent(idx)
		var pname: String = skel.get_bone_name(pidx) if (pidx >= 0 and pidx < count) else ""
		out.append({
			"name": bname,
			"parent_name": pname,
			"transform": skel.get_bone_rest(idx),
			"skeleton_bone_idx": idx,
			"node_ref": null,
		})
	return out


func _extract_node3d_hierarchy_records(root_node: Node) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var node_to_name: Dictionary = {}
	_collect_node3d_bone_tree(root_node, root_node, node_to_name, out)
	return out


func _collect_node3d_bone_tree(
	cur: Node,
	root_node: Node,
	node_to_name: Dictionary,
	out: Array[Dictionary]
) -> void:
	for child: Node in cur.get_children():
		if child is Node3D and not (child is Camera3D) and not (child is Light3D):
			var cname: String = str(child.name)
			# Skip pure helper / animator / mesh-only leaf nodes if they have no bone-like name
			# unless they are part of a split-bone rig (always include Node3D bone pivots!).
			var is_mesh_leaf: bool = (child is MeshInstance3D) and child.get_child_count() == 0 and not _looks_like_bone_name(cname)
			if not is_mesh_leaf:
				var pname: String = ""
				var p: Node = child.get_parent()
				while p != null and p != root_node:
					if node_to_name.has(p):
						pname = str(node_to_name[p])
						break
					p = p.get_parent()
				if not node_to_name.values().has(cname):
					node_to_name[child] = cname
					out.append({
						"name": cname,
						"parent_name": pname,
						"transform": (child as Node3D).transform,
						"skeleton_bone_idx": -1,
						"node_ref": child,
					})
			_collect_node3d_bone_tree(child, root_node, node_to_name, out)


static func _looks_like_bone_name(bname: String) -> bool:
	var low: String = bname.to_lower()
	for prefix: String in [
		"root", "pelvis", "hips", "spine", "torso", "chest", "neck", "head",
		"jaw", "beak", "eyelid", "brow", "ear", "tail", "core", "shell",
		"shoulder", "upperarm", "forearm", "arm_", "hand", "thigh", "shin",
		"leg_", "knee", "foot", "paw_", "hoof_", "wing_", "fin_", "pincer", "limb",
	]:
		if low == prefix or low.begins_with(prefix):
			return true
	return false


func _extract_dict_records(dict_t: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var node_to_name: Dictionary = {}
	for k: Variant in dict_t.keys():
		var ks: String = str(k)
		if ks == "shader_material" or ks == "root":
			continue
		var v: Variant = dict_t[k]
		if v is Node3D:
			node_to_name[v] = ks
	for k: Variant in dict_t.keys():
		var ks: String = str(k)
		if ks == "shader_material" or ks == "root":
			continue
		var v: Variant = dict_t[k]
		var xf: Transform3D = Transform3D.IDENTITY
		var nref: Node3D = null
		var pname: String = ""
		if v is Node3D:
			nref = v as Node3D
			xf = nref.transform
			var p: Node = nref.get_parent()
			while p != null:
				if node_to_name.has(p):
					pname = str(node_to_name[p])
					break
				p = p.get_parent()
		elif v is Transform3D:
			xf = v as Transform3D
		out.append({
			"name": ks,
			"parent_name": pname,
			"transform": xf,
			"skeleton_bone_idx": -1,
			"node_ref": nref,
		})
	return out


func get_immutable_bind_snapshot() -> Dictionary:
	var bones_copy: Array[Dictionary] = []
	for b: Dictionary in _bind_bones:
		bones_copy.append({
			"slot": int(b["slot"]),
			"name": str(b["name"]),
			"canonical_name": str(b["canonical_name"]),
			"parent_slot": int(b["parent_slot"]),
			"skeleton_bone_idx": int(b["skeleton_bone_idx"]),
			"pivot_local_m": b["pivot_local_m"] as Vector3,
			"bind_local_rot": b["bind_local_rot"] as Quaternion,
			"bind_local_scale": b["bind_local_scale"] as Vector3,
			"is_root_translator": bool(b["is_root_translator"]),
		})
	return {
		"instance_id": instance_id,
		"path_mode": path_mode,
		"rig_kind": rig_kind,
		"topology": topology_id,
		"root_translator_index": root_translator_index,
		"root_translator_name": root_translator_name,
		"actor_base_position": actor_base_position,
		"actor_base_rotation": actor_base_rotation,
		"bones": bones_copy,
	}


func is_captured() -> bool:
	return _captured_immutable and not _bind_bones.is_empty()


func get_bone_count() -> int:
	return _bind_bones.size()


func get_bind_bone(slot: int) -> Dictionary:
	if slot < 0 or slot >= _bind_bones.size():
		return {}
	return _bind_bones[slot]


func get_bone_names() -> PackedStringArray:
	var out := PackedStringArray()
	for b: Dictionary in _bind_bones:
		out.append(str(b["name"]))
	return out


func get_canonical_bone_names() -> PackedStringArray:
	var out := PackedStringArray()
	for b: Dictionary in _bind_bones:
		out.append(str(b["canonical_name"]))
	return out


func get_bound_bones_set() -> Dictionary:
	return _bound_bones_set.duplicate()


func has_bone(bone_or_canonical: String) -> bool:
	return find_bone_slot(bone_or_canonical) >= 0


func find_bone_slot(bone_or_canonical: String) -> int:
	if _slot_by_raw_name.has(bone_or_canonical):
		return int(_slot_by_raw_name[bone_or_canonical])
	if _slot_by_canonical_name.has(bone_or_canonical):
		return int(_slot_by_canonical_name[bone_or_canonical])
	var low: String = bone_or_canonical.to_lower()
	if _slot_by_lower_name.has(low):
		return int(_slot_by_lower_name[low])
	if not _joint_aliases_doc.is_empty():
		var canon: String = resolve_canonical_name(bone_or_canonical, topology_id, _joint_aliases_doc)
		if _slot_by_canonical_name.has(canon):
			return int(_slot_by_canonical_name[canon])
		if _slot_by_raw_name.has(canon):
			return int(_slot_by_raw_name[canon])
	return -1


func resolve_bound_bone_name(bone_or_canonical: String) -> String:
	var slot: int = find_bone_slot(bone_or_canonical)
	if slot >= 0:
		return str(_bind_bones[slot]["name"])
	return ""


func immutable_bind_rotations() -> Array[Quaternion]:
	var out: Array[Quaternion] = []
	out.resize(_bind_bones.size())
	for i: int in range(_bind_bones.size()):
		out[i] = _bind_bones[i]["bind_local_rot"] as Quaternion
	return out


func get_skeleton_node() -> Skeleton3D:
	return _skeleton_node


func get_target_root_node() -> Node3D:
	return _target_root_node


func get_rigid_nodes() -> Dictionary:
	return _rigid_nodes


# ============================================================================
# Stage 7 Exact Forward Kinematics & Joint Inversion Revalidation
# ============================================================================

## Computes full-skeleton Forward Kinematics in one deterministic topological pass.
## Enforces zero-detachment pivot lock: only `root_translator_index` receives `root_delta_m`.
func compute_fk(
	root_delta_m: Vector3,
	local_rotations: Variant,
	actor_world_pos: Vector3 = Vector3.ZERO,
	actor_world_rot: Quaternion = Quaternion.IDENTITY
) -> Dictionary:
	var n: int = _bind_bones.size()
	var positions: Array[Vector3] = []
	var rotations: Array[Quaternion] = []
	positions.resize(n)
	rotations.resize(n)
	var by_name: Dictionary = {}
	var by_canonical: Dictionary = {}
	var actor_q: Quaternion = normalize_quat_canonical(actor_world_rot)

	for i: int in range(n):
		var bone: Dictionary = _bind_bones[i]
		var bname: String = str(bone["name"])
		var cname: String = str(bone["canonical_name"])
		var p_slot: int = int(bone["parent_slot"])
		var local_q: Quaternion = _extract_local_quat_for_slot(i, bname, cname, bone["bind_local_rot"] as Quaternion, local_rotations)

		var parent_pos: Vector3 = actor_world_pos
		var parent_rot: Quaternion = actor_q
		if p_slot >= 0 and p_slot < i:
			parent_pos = positions[p_slot]
			parent_rot = rotations[p_slot]

		var pivot: Vector3 = bone["pivot_local_m"] as Vector3
		var local_off: Vector3 = (pivot + root_delta_m) if i == root_translator_index else pivot
		var world_pos: Vector3 = parent_pos + (parent_rot * local_off)
		var world_rot: Quaternion = normalize_quat_canonical(parent_rot * local_q)

		positions[i] = world_pos
		rotations[i] = world_rot
		var tf_rec: Dictionary = {"position_m": world_pos, "rotation": world_rot, "slot": i, "name": bname}
		by_name[bname] = tf_rec
		if not cname.is_empty():
			by_canonical[cname] = tf_rec

	return {
		"ok": true,
		"positions": positions,
		"rotations": rotations,
		"by_name": by_name,
		"by_canonical": by_canonical,
	}


func _extract_local_quat_for_slot(
	slot: int,
	bname: String,
	cname: String,
	bind_q: Quaternion,
	local_rotations: Variant
) -> Quaternion:
	if local_rotations is Array:
		var arr: Array = local_rotations as Array
		if slot < arr.size():
			return xyzw_to_quat(arr[slot])
	elif local_rotations is Dictionary:
		var d: Dictionary = local_rotations as Dictionary
		if d.has(bname):
			return xyzw_to_quat(d[bname])
		if not cname.is_empty() and d.has(cname):
			return xyzw_to_quat(d[cname])
	return bind_q


## Stage 7 Forward Kinematics Revalidation: verifies post-ROM, post-IK contact residuals
## (<= tolerance_m) and zero joint/intertarsal/elbow/knee inversions against `rig_topologies.json`.
func revalidate_fk_and_inversions(
	fk_state: Dictionary,
	local_rotations: Variant,
	topology_spec: Dictionary,
	contacts: Array = []
) -> Dictionary:
	var inversions: Array[Dictionary] = []
	var positions: Array = fk_state.get("positions", []) as Array
	var rotations: Array = fk_state.get("rotations", []) as Array
	var limbs: Array = topology_spec.get("limbs", []) as Array

	for limb_v: Variant in limbs:
		if not (limb_v is Dictionary):
			continue
		var limb: Dictionary = limb_v as Dictionary
		var bsign: int = int(limb.get("bendSign", 0))
		var bones: Array = limb.get("bones", []) as Array
		if bsign == 0 or bones.size() < 2:
			continue

		var hinge_slot: int = find_bone_slot(str(bones[1]))
		if hinge_slot < 0:
			continue
		var hinge_bone: Dictionary = _bind_bones[hinge_slot]
		var bind_q: Quaternion = hinge_bone["bind_local_rot"] as Quaternion
		var cur_q: Quaternion = _extract_local_quat_for_slot(
			hinge_slot,
			str(hinge_bone["name"]),
			str(hinge_bone["canonical_name"]),
			bind_q,
			local_rotations
		)
		var delta_q: Quaternion = normalize_quat_canonical(bind_q.inverse() * cur_q)
		var euler: Vector3 = quat_to_euler_xyz(delta_q)
		var flex_axis: Vector3 = vec3_from_variant(limb.get("flexionAxis", [1.0, 0.0, 0.0]), Vector3(1.0, 0.0, 0.0))
		var flex_range: Array = limb.get("flexionRangeRad", [-PI, PI]) as Array
		var is_z_hinge: bool = absf(flex_axis.z) > 0.9
		var measured: float = euler.z if is_z_hinge else euler.x

		var angle_inverted: bool = false
		if bsign == 1:
			angle_inverted = measured < -INVERSION_ANGLE_EPSILON
		elif bsign == -1:
			if is_z_hinge:
				var hi_lim: float = float(flex_range[1]) if flex_range.size() >= 2 else 0.0
				angle_inverted = measured > hi_lim + INVERSION_ANGLE_EPSILON
			else:
				angle_inverted = measured > INVERSION_ANGLE_EPSILON

		# 3D world-space pole alignment check for 3-bone chains (hip -> knee -> foot / shoulder -> elbow -> hand).
		var pole_dot: float = 1.0
		var geom_inverted: bool = false
		var limb_role: String = str(limb.get("role", "")).to_lower()
		if not is_z_hinge and bones.size() >= 3 and positions.size() == _bind_bones.size():
			var upper_slot: int = find_bone_slot(str(bones[0]))
			var end_slot: int = find_bone_slot(str(bones[2]))
			if upper_slot >= 0 and end_slot >= 0:
				var hip: Vector3 = positions[upper_slot] as Vector3
				var knee: Vector3 = positions[hinge_slot] as Vector3
				var end_p: Vector3 = positions[end_slot] as Vector3
				var chord: Vector3 = end_p - hip
				if chord.length_squared() > 1e-10:
					var chord_dir: Vector3 = chord.normalized()
					var knee_off: Vector3 = knee - hip
					var knee_perp: Vector3 = knee_off - chord_dir * knee_off.dot(chord_dir)
					if knee_perp.length() > 0.008:
						# Spherical 3-DOF shoulders orient the elbow plane with upperArm world rot;
						# legs anchor their sagittal knee/hock/intertarsal pole to the pelvis parent frame.
						var ref_rot: Quaternion = Quaternion.IDENTITY
						if limb_role == "arm":
							ref_rot = rotations[upper_slot] as Quaternion
						else:
							var p_slot: int = int(_bind_bones[upper_slot]["parent_slot"])
							ref_rot = (rotations[p_slot] as Quaternion) if (p_slot >= 0 and p_slot < rotations.size()) else Quaternion.IDENTITY
						var pole_local: Vector3 = vec3_from_variant(limb.get("poleLocal", [0.0, 0.0, float(bsign)]), Vector3(0.0, 0.0, float(bsign)))
						var pole_world: Vector3 = ref_rot * pole_local
						var pole_perp: Vector3 = pole_world - chord_dir * pole_world.dot(chord_dir)
						if pole_perp.length() > 0.25:
							var k_hat: Vector3 = knee_perp.normalized()
							var p_hat: Vector3 = pole_perp.normalized()
							pole_dot = k_hat.dot(p_hat)
							var sagittal_proj_m: float = knee_perp.dot(p_hat)
							var direct_pole_dot: float = knee_off.normalized().dot(pole_world.normalized()) if pole_world.length_squared() > 1e-10 else 0.0
							if pole_dot < -0.15 and sagittal_proj_m < -0.008 and direct_pole_dot < -0.15:
								geom_inverted = true

		if angle_inverted or geom_inverted:
			inversions.append({
				"limb_id": str(limb.get("id", "")),
				"bone_name": str(hinge_bone["name"]),
				"expected_bend_sign": bsign,
				"measured_flexion_rad": measured,
				"pole_alignment_dot": pole_dot,
				"detail": "expected bendSign=%d measured_rad=%.4f pole_dot=%.4f" % [bsign, measured, pole_dot],
			})

	# Measure contact residuals from actual Stage 7 FK transforms
	var contact_residuals: Dictionary = {}
	var max_residual_m: float = 0.0
	var all_contacts_ok: bool = true
	for c_v: Variant in contacts:
		if not (c_v is Dictionary):
			continue
		var c: Dictionary = c_v as Dictionary
		var cid: String = str(c.get("contact_id", c.get("id", "contact")))
		var grounded: bool = bool(c.get("grounded", true))
		var weight: float = float(c.get("weight", 1.0))
		if not grounded or weight <= 0.0:
			contact_residuals[cid] = 0.0
			continue
		var bname_c: String = str(c.get("bone_name", ""))
		var bslot: int = find_bone_slot(bname_c)
		var res_m: float = float(c.get("residual_m", 0.0))
		if bslot >= 0 and bslot < positions.size() and c.has("target_world_m"):
			var sole_off: Vector3 = vec3_from_variant(c.get("sole_local_offset_m", Vector3.ZERO), Vector3.ZERO)
			var bone_pos: Vector3 = positions[bslot] as Vector3
			var bone_rot: Quaternion = rotations[bslot] as Quaternion
			var pad_world: Vector3 = bone_pos + (bone_rot * sole_off)
			var tgt_world: Vector3 = vec3_from_variant(c["target_world_m"], pad_world)
			var ckind: String = str(c.get("kind", "foot_ground"))
			if ckind == "belly_support":
				var norm_v: Vector3 = vec3_from_variant(c.get("surface_normal", Vector3.UP), Vector3.UP).normalized()
				var comp_m: float = float(c.get("feather_compression_m", 0.0))
				res_m = absf(pad_world.dot(norm_v) - (tgt_world.dot(norm_v) + comp_m))
			elif ckind == "ground_plane":
				var norm_gp: Vector3 = vec3_from_variant(c.get("surface_normal", Vector3.UP), Vector3.UP).normalized()
				res_m = absf((pad_world - tgt_world).dot(norm_gp))
			else:
				res_m = pad_world.distance_to(tgt_world)
		var tol_m: float = float(c.get("tolerance_m", DEFAULT_CONTACT_TOLERANCE_M))
		contact_residuals[cid] = res_m
		max_residual_m = maxf(max_residual_m, res_m)
		if res_m > tol_m:
			all_contacts_ok = false

	return {
		"fk_revalidated": true,
		"inversion_detected": not inversions.is_empty(),
		"inversions": inversions,
		"max_contact_residual_m": max_residual_m,
		"contact_residuals_m": contact_residuals,
		"all_contacts_ok": all_contacts_ok,
	}


# ============================================================================
# Backward-Compatible Ticket 312B API (`bind`, `reset_to_bind_pose`, etc.)
# ============================================================================

func _configure_metadata_from_motion_set(motion_set: Dictionary) -> void:
	_motion_set = motion_set.duplicate(true)
	family_id = str(motion_set.get("family_id", motion_set.get("familyId", "generic")))
	archetype = str(motion_set.get("archetype", "biped"))
	if motion_set.has("topology"):
		topology_id = str(motion_set["topology"]).strip_edges().to_lower()
	var cap: Dictionary = motion_set.get("capability", {}) as Dictionary
	var mp: Dictionary = motion_set.get("motion_profile", motion_set.get("motionProfile", {})) as Dictionary
	_motion_fit = (motion_set.get("motion_fit", motion_set.get("motionFit", {})) as Dictionary).duplicate(true)

	anatomical_preset = str(
		mp.get("anatomical_preset", mp.get("anatomicalPreset", cap.get("anatomical_preset", _motion_fit.get("preset", "humanoid"))))
	)
	var raw_bend: Variant = mp.get("bend_sign", mp.get("bendSign", cap.get("bend_sign", _motion_fit.get("bendSign", 1))))
	bend_sign = -1 if int(raw_bend) == -1 else 1
	if anatomical_preset == "avian" or anatomical_preset == "digitigrade_biped":
		if mp.get("bend_sign", mp.get("bendSign", null)) == null and _motion_fit.get("bendSign", null) == null:
			bend_sign = -1

	wing_bind = str(mp.get("wing_bind", mp.get("wingBind", cap.get("wing_bind", "spread"))))
	if wing_bind != "folded" and wing_bind != "spread":
		wing_bind = "spread"

	attack_style = str(mp.get("attack_style", mp.get("attackStyle", cap.get("attack_style", "shield_bash"))))
	has_ears = bool(motion_set.get("has_ears", cap.get("has_ears", true)))
	has_wings = bool(motion_set.get("has_wings", cap.get("has_wings", archetype == "avian_winged")))
	has_jaw = bool(motion_set.get("has_jaw", cap.get("has_jaw", true)))
	ear_droop_rad = float(mp.get("ear_droop_rad", motion_set.get("ear_droop_rad", 0.0)))
	body_height_m = maxf(0.15, float(motion_set.get("body_height_m", 1.0)))
	body_length_m = maxf(0.15, float(motion_set.get("body_length_m", 1.0)))


func bind(nodes: Variant, motion_set: Dictionary, clone_key: String = "") -> Dictionary:
	_configure_metadata_from_motion_set(motion_set)
	return capture_bind_pose(nodes, topology_id, _joint_aliases_doc, {}, motion_set, clone_key)


func reset_to_bind_pose() -> void:
	current_transforms = {}
	bone_rotations = {}
	bone_offsets = {}
	for bname: Variant in bind_transforms.keys():
		var k: String = str(bname)
		current_transforms[k] = bind_transforms[k]
		bone_rotations[k] = Vector3.ZERO
		bone_offsets[k] = Vector3.ZERO
	_rebuild_local_spaces(0.0, "idle")


func apply_gait_stage(cue: Dictionary, t: float) -> void:
	var primitive: String = str(cue.get("primitive", "idle")).to_lower()
	var intensity: float = clampf(float(cue.get("intensity", 0.7)), 0.0, 1.0)
	var travelling: bool = primitive in ["walk", "trot", "run", "gallop", "attack_charge", "flee_panic", "hop"]

	var breath: float = sin(t * TAU * 0.42)
	if bone_rotations.has("torso"):
		bone_rotations["torso"] = Vector3(0.024 * breath, 0.0, 0.0)
	if bone_rotations.has("pelvis"):
		bone_rotations["pelvis"] = Vector3.ZERO
		bone_offsets["pelvis"] = Vector3.ZERO

	if travelling:
		var freq: float = 2.4 if primitive in ["run", "gallop", "attack_charge", "flee_panic"] else 1.45
		var amp: float = (0.58 if primitive in ["run", "gallop", "attack_charge"] else 0.36) * intensity
		var phase: float = t * TAU * freq
		for bname: Variant in bind_transforms.keys():
			var k: String = str(bname)
			if k.begins_with("leg_"):
				var side_shift: float = PI if (k.contains("_R") or k.contains("_FR") or k.contains("_BL")) else 0.0
				var swing: float = sin(phase + side_shift)
				if k.ends_with("_lower"):
					bone_rotations[k] = Vector3(float(bend_sign) * maxf(0.0, -swing) * amp * 1.15, 0.0, 0.0)
				else:
					bone_rotations[k] = Vector3(swing * amp, 0.0, 0.0)
	elif primitive.begins_with("attack"):
		var strike_wave: float = sin(clampf(t * 2.5, 0.0, 1.0) * PI)
		if bone_rotations.has("torso"):
			bone_rotations["torso"] = Vector3(-0.22 * strike_wave, 0.14 * strike_wave, 0.0)
		for bname: Variant in bind_transforms.keys():
			var k: String = str(bname)
			if k.begins_with("arm_") and k.ends_with("_lower"):
				bone_rotations[k] = Vector3(-0.42 * strike_wave, 0.0, 0.0)


func apply_habit_and_equipment_stage(cue: Dictionary, t: float) -> void:
	var primitive: String = str(cue.get("primitive", "idle")).to_lower()

	if has_wings:
		if primitive == "preen":
			var flutter: float = 0.12 * sin(t * TAU * 3.5)
			wing_segment_angles_deg = [28.0, 16.0, -18.0 + rad_to_deg(flutter), 12.0]
		elif primitive in ["fly_flap", "takeoff", "fan"]:
			var flap: float = sin(t * TAU * 3.0)
			wing_segment_angles_deg = [42.0 * flap, 24.0 * flap, 18.0 * flap, 12.0 * flap]
		else:
			if wing_bind == "folded":
				wing_segment_angles_deg = [3.5, 0.0, -12.6, 2.3]
			else:
				wing_segment_angles_deg = [32.0, -8.5, -38.0, 9.0]

		var seg_names: Array = ["shoulder", "inner", "wrist", "tip"]
		for side: String in ["L", "R"]:
			for i: int in range(seg_names.size()):
				var bkey: String = "wing_%s_%s" % [side, seg_names[i]]
				if bone_rotations.has(bkey):
					var sign_val: float = 1.0 if side == "L" else -1.0
					bone_rotations[bkey] = Vector3(0.0, 0.0, deg_to_rad(float(wing_segment_angles_deg[i])) * sign_val)

	weapon_trail_points = []
	if primitive.begins_with("attack") or primitive == "draw_bow" or primitive == "guard_shield":
		for step_i: int in range(5):
			var u: float = float(step_i) / 4.0
			var angle: float = lerpf(-0.9, 0.9, u) + sin(t * 2.0) * 0.1
			var radius: float = body_height_m * 0.65
			weapon_trail_points.append(Vector3(sin(angle) * radius, body_height_m * 0.55 + cos(angle) * 0.12, cos(angle) * radius))

	_rebuild_local_spaces(t, primitive)


func apply_joint_constraints() -> Dictionary:
	var clamped_count: int = 0
	for bname: Variant in bone_rotations.keys():
		var k: String = str(bname)
		var rot: Vector3 = bone_rotations[k] as Vector3
		if k.begins_with("arm_") and k.ends_with("_lower") and rot.x > 0.0:
			rot.x = -absf(rot.x)
			clamped_count += 1
		if k.begins_with("leg_") and k.ends_with("_lower"):
			if bend_sign > 0 and rot.x < 0.0:
				rot.x = 0.0
				clamped_count += 1
			elif bend_sign < 0 and rot.x > 0.0:
				rot.x = 0.0
				clamped_count += 1
		if k.begins_with("wing_") and k.ends_with("_wrist"):
			var max_rad: float = deg_to_rad(45.0 if wing_bind == "folded" else 41.0)
			if absf(rot.z) > max_rad:
				rot.z = clampf(rot.z, -max_rad, max_rad)
				clamped_count += 1
		bone_rotations[k] = rot

	for bname: Variant in bind_transforms.keys():
		var k: String = str(bname)
		var base_xf: Transform3D = bind_transforms[k] as Transform3D
		var rot: Vector3 = bone_rotations.get(k, Vector3.ZERO) as Vector3
		var off: Vector3 = bone_offsets.get(k, Vector3.ZERO) as Vector3
		var delta_q: Quaternion = euler_vec_to_quat(rot)
		var final_q: Quaternion = normalize_quat_canonical(base_xf.basis.get_rotation_quaternion() * delta_q)
		var posed_xf: Transform3D = Transform3D(Basis(final_q).scaled(base_xf.basis.get_scale()), base_xf.origin + off)
		current_transforms[k] = posed_xf
		if path_mode == PATH_SKINNED and _skeleton_node != null and is_instance_valid(_skeleton_node):
			var idx: int = _skeleton_node.find_bone(k)
			if idx >= 0:
				_skeleton_node.set_bone_pose_position(idx, posed_xf.origin)
				_skeleton_node.set_bone_pose_rotation(idx, final_q)
		elif path_mode == PATH_RIGID and _rigid_nodes.has(k):
			var n3d: Node3D = _rigid_nodes[k] as Node3D
			if is_instance_valid(n3d):
				n3d.transform = posed_xf

	return {
		"clamped_count": clamped_count,
		"path_mode": path_mode,
		"instance_id": instance_id,
	}


func _rebuild_local_spaces(t: float, primitive: String) -> void:
	var toe_origin: Vector3 = Vector3(0.0, 0.0, body_length_m * 0.2)
	var mouth_origin: Vector3 = Vector3(0.0, body_height_m * 0.78, body_length_m * 0.42)
	var wing_origin: Vector3 = Vector3(body_height_m * 0.3, body_height_m * 0.55, 0.0)
	var weapon_origin: Vector3 = Vector3(body_height_m * 0.35, body_height_m * 0.52, body_length_m * 0.35)
	if not weapon_trail_points.is_empty():
		weapon_origin = weapon_trail_points[weapon_trail_points.size() - 1] as Vector3
	var wing_basis: Basis = Basis(euler_xyz_to_quat(0.0, 0.0, deg_to_rad(float(wing_segment_angles_deg[0]))))
	var mouth_pitch: float = 0.0 if primitive == "idle" else 0.14 * absf(sin(t * 4.0))
	local_spaces = {
		"toe_tip": Transform3D(Basis.IDENTITY, toe_origin),
		"mouth": Transform3D(Basis(euler_xyz_to_quat(mouth_pitch, 0.0, 0.0)), mouth_origin),
		"wing": Transform3D(wing_basis, wing_origin),
		"weapon": Transform3D(Basis.IDENTITY, weapon_origin),
	}


func _find_skeleton(node: Node) -> Skeleton3D:
	if node is Skeleton3D:
		return node as Skeleton3D
	for child: Node in node.get_children():
		var found: Skeleton3D = _find_skeleton(child)
		if found != null:
			return found
	return null
