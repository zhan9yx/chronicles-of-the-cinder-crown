class_name SkeletonPose
extends RefCounted

## Ticket 312B: Dual-path (Rigid Bone Parts vs SkinnedMesh Skeleton3D) Pose Evaluator.
## Consumes Turn 25 motionProfile.{anatomicalPreset, bendSign, wingBind, attackStyle}
## and motionFit, maintains isolated per-clone bone transforms (zero cross-clone bleed),
## and exposes independent local coordinate spaces for toe_tip, mouth, wing, and weapon.

const PATH_SKINNED: String = "skinned_mesh"
const PATH_RIGID: String = "rigid_parts"

var instance_id: String = ""
var path_mode: String = PATH_RIGID
var family_id: String = ""
var archetype: String = "biped"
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

var _skeleton_node: Skeleton3D = null
var _rigid_nodes: Dictionary = {}
var _motion_set: Dictionary = {}
var _motion_fit: Dictionary = {}


func bind(nodes: Variant, motion_set: Dictionary, clone_key: String = "") -> Dictionary:
	instance_id = clone_key if not clone_key.is_empty() else str(get_instance_id())
	_motion_set = motion_set.duplicate(true)
	bind_transforms = {}
	current_transforms = {}
	bone_rotations = {}
	bone_offsets = {}
	weapon_trail_points = []
	_skeleton_node = null
	_rigid_nodes = {}

	family_id = str(motion_set.get("family_id", motion_set.get("familyId", "generic")))
	archetype = str(motion_set.get("archetype", "biped"))
	var cap: Dictionary = motion_set.get("capability", {})
	var mp: Dictionary = motion_set.get("motion_profile", motion_set.get("motionProfile", {}))
	_motion_fit = motion_set.get("motion_fit", motion_set.get("motionFit", {})).duplicate(true)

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

	# Separate SkinnedMesh Skeleton3D path vs Rigid Node3D parts path
	if nodes is Skeleton3D:
		path_mode = PATH_SKINNED
		_skeleton_node = nodes
		for idx: int in range(nodes.get_bone_count()):
			var bname: String = nodes.get_bone_name(idx)
			bind_transforms[bname] = nodes.get_bone_rest(idx)
	elif nodes is Dictionary:
		if nodes.has("skeleton") and nodes["skeleton"] is Skeleton3D:
			path_mode = PATH_SKINNED
			_skeleton_node = nodes["skeleton"]
			for idx: int in range(_skeleton_node.get_bone_count()):
				var bname: String = _skeleton_node.get_bone_name(idx)
				bind_transforms[bname] = _skeleton_node.get_bone_rest(idx)
		else:
			path_mode = PATH_RIGID
			for k: Variant in nodes.keys():
				var ks: String = str(k)
				var v: Variant = nodes[k]
				if v is Node3D:
					_rigid_nodes[ks] = v
					bind_transforms[ks] = v.transform
				elif v is Transform3D:
					bind_transforms[ks] = v
				else:
					bind_transforms[ks] = Transform3D.IDENTITY
	elif nodes is Node:
		var skel: Skeleton3D = _find_skeleton(nodes)
		if skel != null:
			path_mode = PATH_SKINNED
			_skeleton_node = skel
			for idx: int in range(skel.get_bone_count()):
				var bname: String = skel.get_bone_name(idx)
				bind_transforms[bname] = skel.get_bone_rest(idx)
		else:
			path_mode = PATH_RIGID
			_collect_rigid_nodes(nodes)
	else:
		path_mode = PATH_RIGID

	if bind_transforms.is_empty():
		bind_transforms["pelvis"] = Transform3D.IDENTITY
		bind_transforms["torso"] = Transform3D(Basis.IDENTITY, Vector3(0.0, body_height_m * 0.45, 0.0))
		bind_transforms["head"] = Transform3D(Basis.IDENTITY, Vector3(0.0, body_height_m * 0.78, body_length_m * 0.25))

	reset_to_bind_pose()
	return {
		"ok": true,
		"instance_id": instance_id,
		"path_mode": path_mode,
		"bone_count": bind_transforms.size(),
		"anatomical_preset": anatomical_preset,
		"bend_sign": bend_sign,
		"wing_bind": wing_bind,
		"attack_style": attack_style,
	}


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

	# Zero idle leg jitter: pelvis stays rock-steady in grounded idle; breathing only on torso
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
					# Respect bend_sign strictly (no knee inversion)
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
				# Forward-only elbow flexion (strictly <= 0.0)
				bone_rotations[k] = Vector3(-0.42 * strike_wave, 0.0, 0.0)


func apply_habit_and_equipment_stage(cue: Dictionary, t: float) -> void:
	var primitive: String = str(cue.get("primitive", "idle")).to_lower()

	# 4-segment wing articulation respecting Turn 25 wingBind (folded vs spread)
	if has_wings:
		if primitive == "preen":
			# Real bird preen: asymmetric lift on left wing + tip flutter, right folded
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

	# Weapon trail arc in independent weapon local space for combat attacks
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
		var rot: Vector3 = bone_rotations[k]
		# Enforce forward-only elbow flexion (strictly <= 0)
		if k.begins_with("arm_") and k.ends_with("_lower") and rot.x > 0.0:
			rot.x = -absf(rot.x)
			clamped_count += 1
		# Enforce knee bend polarity lock (never invert bend_sign)
		if k.begins_with("leg_") and k.ends_with("_lower"):
			if bend_sign > 0 and rot.x < 0.0:
				rot.x = 0.0
				clamped_count += 1
			elif bend_sign < 0 and rot.x > 0.0:
				rot.x = 0.0
				clamped_count += 1
		# Enforce wing wrist overfold guard (<= 45 deg folded / <= 41 deg spread)
		if k.begins_with("wing_") and k.ends_with("_wrist"):
			var max_rad: float = deg_to_rad(45.0 if wing_bind == "folded" else 41.0)
			if absf(rot.z) > max_rad:
				rot.z = clampf(rot.z, -max_rad, max_rad)
				clamped_count += 1
		bone_rotations[k] = rot

	# Bake current_transforms from bind_transforms + bone_offsets + bone_rotations
	for bname: Variant in bind_transforms.keys():
		var k: String = str(bname)
		var base_xf: Transform3D = bind_transforms[k]
		var rot: Vector3 = bone_rotations.get(k, Vector3.ZERO)
		var off: Vector3 = bone_offsets.get(k, Vector3.ZERO)
		var posed_xf: Transform3D = Transform3D(base_xf.basis * Basis.from_euler(rot), base_xf.origin + off)
		current_transforms[k] = posed_xf
		if path_mode == PATH_SKINNED and _skeleton_node != null:
			var idx: int = _skeleton_node.find_bone(k)
			if idx >= 0:
				_skeleton_node.set_bone_pose_position(idx, posed_xf.origin)
				_skeleton_node.set_bone_pose_rotation(idx, posed_xf.basis.get_rotation_quaternion())
		elif path_mode == PATH_RIGID and _rigid_nodes.has(k):
			var n3d: Node3D = _rigid_nodes[k]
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
		weapon_origin = weapon_trail_points[weapon_trail_points.size() - 1]
	var wing_basis: Basis = Basis.from_euler(Vector3(0.0, 0.0, deg_to_rad(float(wing_segment_angles_deg[0]))))
	var mouth_pitch: float = 0.0 if primitive == "idle" else 0.14 * absf(sin(t * 4.0))
	local_spaces = {
		"toe_tip": Transform3D(Basis.IDENTITY, toe_origin),
		"mouth": Transform3D(Basis.from_euler(Vector3(mouth_pitch, 0.0, 0.0)), mouth_origin),
		"wing": Transform3D(wing_basis, wing_origin),
		"weapon": Transform3D(Basis.IDENTITY, weapon_origin),
	}


func _find_skeleton(node: Node) -> Skeleton3D:
	if node is Skeleton3D:
		return node
	for child: Node in node.get_children():
		var found: Skeleton3D = _find_skeleton(child)
		if found != null:
			return found
	return null


func _collect_rigid_nodes(node: Node) -> void:
	for child: Node in node.get_children():
		if child is Node3D:
			_rigid_nodes[child.name] = child
			bind_transforms[child.name] = child.transform
		_collect_rigid_nodes(child)
