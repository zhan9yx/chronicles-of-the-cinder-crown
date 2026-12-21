class_name XpbdClothCollider
extends RefCounted

## WP-V02-F: Bone-Bound XPBD Thin-Sheet Cape / Scarf / Sash Anti-Clipping Capsule Collider.
## Enforces exact bone-bound body collision constraints on every XPBD solver substep with a
## mandatory 0.025 m safety margin so capes, scarves, and sashes NEVER clip into the hero's
## chest, upper back, shoulders, pelvis, thighs, or weapon scabbard during sprints, dodges,
## or sword swings.
##
## Required body colliders built dynamically from live posed bones:
##   - chest          (capsule: spine -> chest/neck)
##   - upper_back     (posterior back-shield capsule preventing back-pierce on lean/swing)
##   - shoulder.L     (capsule/sphere: shoulder.L -> upperArm.L)
##   - shoulder.R     (capsule/sphere: shoulder.R -> upperArm.R)
##   - pelvis         (capsule/sphere: pelvis hip volume)
##   - thigh.L        (capsule: thigh.L -> shin.L)
##   - thigh.R        (capsule: thigh.R -> shin.R)
##   - weapon_scabbard (diagonal back/hip scabbard capsule so capes drape over gear)

const DEFAULT_SAFETY_MARGIN_M: float = 0.025
const GRAVITY: Vector3 = Vector3(0.0, -9.81, 0.0)
const MAX_PARTICLE_SPEED_MPS: float = 24.0
const MAX_STRETCH_RATIO: float = 1.10

const REQUIRED_COLLIDER_IDS: Array[String] = [
	"chest",
	"upper_back",
	"shoulder.L",
	"shoulder.R",
	"pelvis",
	"thigh.L",
	"thigh.R",
	"weapon_scabbard",
]


## Resolves true world-space posed transforms for every bone on a Skeleton3D (handles both
## standard parent-relative skeletons AND AvatarRig's absolute-origin canonical rest layout).
static func compute_posed_bone_transforms(
	skeleton: Skeleton3D,
	root_xform: Transform3D = Transform3D.IDENTITY
) -> Dictionary:
	var out: Dictionary = {}
	if skeleton == null:
		return out
	var count: int = skeleton.get_bone_count()
	if count <= 0:
		return out

	# Detect AvatarRig's legacy absolute-height rest layout (shin.L rest y > 0 below thigh.L rest y)
	var is_absolute_rest_layout: bool = false
	var thigh_idx: int = skeleton.find_bone("thigh.L")
	var shin_idx: int = skeleton.find_bone("shin.L")
	if thigh_idx >= 0 and shin_idx >= 0 and skeleton.get_bone_parent(shin_idx) == thigh_idx:
		var t_y: float = skeleton.get_bone_rest(thigh_idx).origin.y
		var s_y: float = skeleton.get_bone_rest(shin_idx).origin.y
		if t_y > 0.5 and s_y > 0.2 and s_y < t_y:
			is_absolute_rest_layout = true

	if not is_absolute_rest_layout:
		for i: int in range(count):
			var bname: String = skeleton.get_bone_name(i)
			out[bname] = root_xform * skeleton.get_bone_global_pose(i)
		return out

	# Reconstruct true relative forward kinematics for AvatarRig's absolute rest origins
	var world_by_idx: Array[Transform3D] = []
	world_by_idx.resize(count)
	var computed: Array[bool] = []
	computed.resize(count)
	for i: int in range(count):
		computed[i] = false

	for i: int in range(count):
		_resolve_abs_layout_bone(skeleton, i, root_xform, world_by_idx, computed)
		out[skeleton.get_bone_name(i)] = world_by_idx[i]
	return out


static func _resolve_abs_layout_bone(
	skeleton: Skeleton3D,
	idx: int,
	root_xform: Transform3D,
	world_by_idx: Array[Transform3D],
	computed: Array[bool]
) -> Transform3D:
	if computed[idx]:
		return world_by_idx[idx]
	var rest_pos: Vector3 = skeleton.get_bone_rest(idx).origin
	var pose_pos: Vector3 = skeleton.get_bone_pose_position(idx)
	var pose_delta: Vector3 = pose_pos - rest_pos
	var pose_rot: Basis = Basis(skeleton.get_bone_pose_rotation(idx))
	var parent_idx: int = skeleton.get_bone_parent(idx)

	var world_xf: Transform3D
	if parent_idx < 0:
		world_xf = root_xform * Transform3D(pose_rot, rest_pos + pose_delta)
	else:
		var parent_xf: Transform3D = _resolve_abs_layout_bone(skeleton, parent_idx, root_xform, world_by_idx, computed)
		var parent_rest: Vector3 = skeleton.get_bone_rest(parent_idx).origin
		var rel_offset: Vector3 = (rest_pos - parent_rest) + pose_delta
		world_xf = Transform3D(parent_xf.basis * pose_rot, parent_xf * rel_offset)

	world_by_idx[idx] = world_xf
	computed[idx] = true
	return world_xf


## Builds all 8 exact bone-bound body colliders directly from an AvatarRig (or Skeleton3D).
static func build_body_colliders_from_avatar(
	avatar_rig: Node,
	weapon_scabbard_enabled: bool = true,
	safety_margin_m: float = DEFAULT_SAFETY_MARGIN_M
) -> Array[Dictionary]:
	if avatar_rig == null:
		return []
	var skel: Skeleton3D = null
	var radii: Dictionary = {}
	var root_xf: Transform3D = Transform3D.IDENTITY
	if avatar_rig is Node3D:
		var n3: Node3D = avatar_rig as Node3D
		root_xf = n3.global_transform if n3.is_inside_tree() else n3.transform
	if avatar_rig.get("skeleton") is Skeleton3D:
		skel = avatar_rig.get("skeleton") as Skeleton3D
	if avatar_rig.get("body_capsule_radii") is Dictionary:
		radii = avatar_rig.get("body_capsule_radii") as Dictionary
	if skel == null:
		skel = _find_skeleton(avatar_rig)
	return build_body_colliders_from_skeleton(skel, root_xf, radii, weapon_scabbard_enabled, safety_margin_m)


static func build_body_colliders_from_skeleton(
	skeleton: Skeleton3D,
	root_xform: Transform3D = Transform3D.IDENTITY,
	radii_override: Dictionary = {},
	weapon_scabbard_enabled: bool = true,
	safety_margin_m: float = DEFAULT_SAFETY_MARGIN_M
) -> Array[Dictionary]:
	var colliders: Array[Dictionary] = []
	if skeleton == null:
		return colliders

	var xforms: Dictionary = compute_posed_bone_transforms(skeleton, root_xform)
	var pelvis_xf: Transform3D = _pick_xf(xforms, ["pelvis", "Pelvis", "hips"], Transform3D(Basis.IDENTITY, Vector3(0.0, 0.94, 0.0)))
	var spine_xf: Transform3D = _pick_xf(xforms, ["spine", "Spine", "torso"], Transform3D(Basis.IDENTITY, pelvis_xf.origin + Vector3(0.0, 0.18, 0.0)))
	var chest_xf: Transform3D = _pick_xf(xforms, ["chest", "Chest", "torso"], Transform3D(Basis.IDENTITY, spine_xf.origin + Vector3(0.0, 0.22, 0.0)))
	var neck_xf: Transform3D = _pick_xf(xforms, ["neck", "neck_0", "head"], Transform3D(Basis.IDENTITY, chest_xf.origin + Vector3(0.0, 0.16, 0.0)))

	var sh_l_xf: Transform3D = _pick_xf(xforms, ["shoulder.L", "shoulder_L", "upperArm.L", "arm_L_upper"], Transform3D(Basis.IDENTITY, chest_xf * Vector3(-0.19, 0.08, 0.0)))
	var ua_l_xf: Transform3D = _pick_xf(xforms, ["upperArm.L", "arm_L_upper"], Transform3D(Basis.IDENTITY, sh_l_xf.origin + Vector3(-0.07, -0.06, 0.0)))
	var sh_r_xf: Transform3D = _pick_xf(xforms, ["shoulder.R", "shoulder_R", "upperArm.R", "arm_R_upper"], Transform3D(Basis.IDENTITY, chest_xf * Vector3(0.19, 0.08, 0.0)))
	var ua_r_xf: Transform3D = _pick_xf(xforms, ["upperArm.R", "arm_R_upper"], Transform3D(Basis.IDENTITY, sh_r_xf.origin + Vector3(0.07, -0.06, 0.0)))

	var th_l_xf: Transform3D = _pick_xf(xforms, ["thigh.L", "leg_L_upper"], Transform3D(Basis.IDENTITY, pelvis_xf * Vector3(-0.105, -0.04, 0.0)))
	var sn_l_xf: Transform3D = _pick_xf(xforms, ["shin.L", "leg_L_lower"], Transform3D(Basis.IDENTITY, th_l_xf * Vector3(0.0, -0.42, 0.0)))
	var th_r_xf: Transform3D = _pick_xf(xforms, ["thigh.R", "leg_R_upper"], Transform3D(Basis.IDENTITY, pelvis_xf * Vector3(0.105, -0.04, 0.0)))
	var sn_r_xf: Transform3D = _pick_xf(xforms, ["shin.R", "leg_R_lower"], Transform3D(Basis.IDENTITY, th_r_xf * Vector3(0.0, -0.42, 0.0)))

	var r_chest: float = maxf(0.14, float(radii_override.get("CHEST_BACK", radii_override.get("TORSO_UPPER", 0.19))))
	var r_pelvis: float = maxf(0.13, float(radii_override.get("PELVIS", 0.17)))
	var r_thigh_l: float = maxf(0.065, float(radii_override.get("THIGH_L", 0.088)))
	var r_thigh_r: float = maxf(0.065, float(radii_override.get("THIGH_R", 0.088)))
	var r_shoulder: float = maxf(0.075, float(radii_override.get("UPPER_ARM_L", 0.055)) * 1.45)

	var chest_back_dir: Vector3 = (-chest_xf.basis.z).normalized()
	var pelvis_back_dir: Vector3 = (-pelvis_xf.basis.z).normalized()
	var margin: float = maxf(0.0, safety_margin_m)

	# 1. chest capsule (spine -> chest/neck core volume)
	colliders.append({
		"id": "chest",
		"kind": "capsule",
		"a": spine_xf.origin,
		"b": chest_xf.origin.lerp(neck_xf.origin, 0.55),
		"radius": r_chest,
		"safety_margin_m": margin,
		"fallback_normal": chest_back_dir,
	})

	# 2. upper_back posterior protective capsule (blocks capes slicing through shoulder blades)
	var ub_shift: Vector3 = chest_back_dir * (r_chest * 0.24)
	colliders.append({
		"id": "upper_back",
		"kind": "capsule",
		"a": spine_xf.origin.lerp(chest_xf.origin, 0.35) + ub_shift,
		"b": chest_xf.origin.lerp(neck_xf.origin, 0.40) + ub_shift,
		"radius": r_chest * 0.88,
		"safety_margin_m": margin,
		"fallback_normal": chest_back_dir,
	})

	# 3. shoulder.L capsule
	colliders.append({
		"id": "shoulder.L",
		"kind": "capsule",
		"a": sh_l_xf.origin,
		"b": ua_l_xf.origin,
		"radius": r_shoulder,
		"safety_margin_m": margin,
		"fallback_normal": (-chest_xf.basis.x + chest_back_dir * 0.6).normalized(),
	})

	# 4. shoulder.R capsule
	colliders.append({
		"id": "shoulder.R",
		"kind": "capsule",
		"a": sh_r_xf.origin,
		"b": ua_r_xf.origin,
		"radius": r_shoulder,
		"safety_margin_m": margin,
		"fallback_normal": (chest_xf.basis.x + chest_back_dir * 0.6).normalized(),
	})

	# 5. pelvis capsule (lower spine -> pelvis hip volume)
	colliders.append({
		"id": "pelvis",
		"kind": "capsule",
		"a": pelvis_xf.origin + Vector3(0.0, -0.05, 0.0),
		"b": pelvis_xf.origin.lerp(spine_xf.origin, 0.65),
		"radius": r_pelvis,
		"safety_margin_m": margin,
		"fallback_normal": pelvis_back_dir,
	})

	# 6. thigh.L capsule (thigh.L -> shin.L)
	colliders.append({
		"id": "thigh.L",
		"kind": "capsule",
		"a": th_l_xf.origin,
		"b": sn_l_xf.origin,
		"radius": r_thigh_l,
		"safety_margin_m": margin,
		"fallback_normal": pelvis_back_dir,
	})

	# 7. thigh.R capsule (thigh.R -> shin.R)
	colliders.append({
		"id": "thigh.R",
		"kind": "capsule",
		"a": th_r_xf.origin,
		"b": sn_r_xf.origin,
		"radius": r_thigh_r,
		"safety_margin_m": margin,
		"fallback_normal": pelvis_back_dir,
	})

	# 8. weapon_scabbard capsule (diagonal hip/back scabbard so cape drapes OVER weapon)
	if weapon_scabbard_enabled:
		var scab_a: Vector3 = pelvis_xf * Vector3(-r_pelvis * 0.92, 0.04, -r_pelvis * 0.65)
		var scab_b: Vector3 = pelvis_xf * Vector3(-r_pelvis * 1.18, -0.44, -r_pelvis * 1.05)
		colliders.append({
			"id": "weapon_scabbard",
			"kind": "capsule",
			"a": scab_a,
			"b": scab_b,
			"radius": 0.045,
			"safety_margin_m": margin,
			"fallback_normal": (-pelvis_xf.basis.x + pelvis_back_dir).normalized(),
		})

	return colliders


## Creates a thin-sheet XPBD cape anchored cleanly behind the avatar's shoulders with
## built-in clearance beyond chest + upper_back + safety_margin_m.
static func create_cape_sheet(
	avatar_rig: Node,
	cols: int = 7,
	rows: int = 9,
	width_m: float = 0.46,
	length_m: float = 0.86,
	safety_margin_m: float = DEFAULT_SAFETY_MARGIN_M
) -> Dictionary:
	var c_count: int = maxi(cols, 2)
	var r_count: int = maxi(rows, 2)
	var total: int = c_count * r_count

	var skel: Skeleton3D = avatar_rig.get("skeleton") as Skeleton3D if avatar_rig != null and avatar_rig.get("skeleton") is Skeleton3D else _find_skeleton(avatar_rig)
	var root_xf: Transform3D = Transform3D.IDENTITY
	if avatar_rig is Node3D:
		var n3: Node3D = avatar_rig as Node3D
		root_xf = n3.global_transform if n3.is_inside_tree() else n3.transform
	var xforms: Dictionary = compute_posed_bone_transforms(skel, root_xf)
	var chest_xf: Transform3D = _pick_xf(xforms, ["chest", "Chest", "torso"], Transform3D(Basis.IDENTITY, Vector3(0.0, 1.34, 0.0)))
	var radii: Dictionary = avatar_rig.get("body_capsule_radii") as Dictionary if avatar_rig != null and avatar_rig.get("body_capsule_radii") is Dictionary else {}
	var r_chest: float = maxf(0.14, float(radii.get("CHEST_BACK", 0.19)))
	# Pin top edge cleanly posterior to chest + upper_back + safety_margin_m
	var back_z: float = -(r_chest * 1.24 + safety_margin_m + 0.025)

	var positions := PackedVector3Array()
	positions.resize(total)
	var prev_positions := PackedVector3Array()
	prev_positions.resize(total)
	var velocities := PackedVector3Array()
	velocities.resize(total)
	var inv_masses := PackedFloat32Array()
	inv_masses.resize(total)
	var pins: Array[Dictionary] = []
	var constraints: Array[Dictionary] = []

	for r: int in range(r_count):
		var v: float = float(r) / float(r_count - 1)
		var local_y: float = 0.07 - v * length_m
		var local_z: float = back_z - v * 0.06
		for c: int in range(c_count):
			var u: float = float(c) / float(c_count - 1)
			var local_x: float = (u - 0.5) * width_m
			var idx: int = r * c_count + c
			var local_p := Vector3(local_x, local_y, local_z)
			var wp: Vector3 = chest_xf * local_p
			positions[idx] = wp
			prev_positions[idx] = wp
			velocities[idx] = Vector3.ZERO
			if r == 0:
				inv_masses[idx] = 0.0
				pins.append({"index": idx, "bone": "chest", "local_offset": local_p})
			else:
				inv_masses[idx] = 1.0

	_build_grid_constraints(positions, c_count, r_count, constraints)
	var sheet: Dictionary = {
		"kind": "cape",
		"cols": c_count,
		"rows": r_count,
		"positions": positions,
		"prev_positions": prev_positions,
		"velocities": velocities,
		"inv_masses": inv_masses,
		"pins": pins,
		"constraints": constraints,
		"safety_margin_m": safety_margin_m,
	}
	# Initial clean projection outside all resting colliders
	var init_cols: Array[Dictionary] = build_body_colliders_from_avatar(avatar_rig, true, safety_margin_m)
	project_particles(positions, prev_positions, inv_masses, init_cols, safety_margin_m, 0.0, 4)
	for i: int in range(total):
		prev_positions[i] = positions[i]
	return sheet


## Creates a thin-sheet XPBD scarf anchored at the hero's collar/neck trailing behind the back.
static func create_scarf_sheet(
	avatar_rig: Node,
	cols: int = 3,
	rows: int = 8,
	width_m: float = 0.16,
	length_m: float = 0.66,
	safety_margin_m: float = DEFAULT_SAFETY_MARGIN_M
) -> Dictionary:
	var c_count: int = maxi(cols, 2)
	var r_count: int = maxi(rows, 2)
	var total: int = c_count * r_count

	var skel: Skeleton3D = avatar_rig.get("skeleton") as Skeleton3D if avatar_rig != null and avatar_rig.get("skeleton") is Skeleton3D else _find_skeleton(avatar_rig)
	var root_xf: Transform3D = Transform3D.IDENTITY
	if avatar_rig is Node3D:
		var n3: Node3D = avatar_rig as Node3D
		root_xf = n3.global_transform if n3.is_inside_tree() else n3.transform
	var xforms: Dictionary = compute_posed_bone_transforms(skel, root_xf)
	var neck_xf: Transform3D = _pick_xf(xforms, ["neck", "neck_0", "chest"], Transform3D(Basis.IDENTITY, Vector3(0.0, 1.50, 0.0)))
	var radii: Dictionary = avatar_rig.get("body_capsule_radii") as Dictionary if avatar_rig != null and avatar_rig.get("body_capsule_radii") is Dictionary else {}
	var r_chest: float = maxf(0.14, float(radii.get("CHEST_BACK", 0.19)))
	var back_z: float = -(r_chest * 1.24 + safety_margin_m + 0.03)

	var positions := PackedVector3Array()
	positions.resize(total)
	var prev_positions := PackedVector3Array()
	prev_positions.resize(total)
	var velocities := PackedVector3Array()
	velocities.resize(total)
	var inv_masses := PackedFloat32Array()
	inv_masses.resize(total)
	var pins: Array[Dictionary] = []
	var constraints: Array[Dictionary] = []

	for r: int in range(r_count):
		var v: float = float(r) / float(r_count - 1)
		var local_y: float = -0.02 - v * length_m
		var local_z: float = back_z - v * 0.07
		for c: int in range(c_count):
			var u: float = float(c) / float(c_count - 1)
			var local_x: float = (u - 0.5) * width_m + 0.04
			var idx: int = r * c_count + c
			var local_p := Vector3(local_x, local_y, local_z)
			var wp: Vector3 = neck_xf * local_p
			positions[idx] = wp
			prev_positions[idx] = wp
			velocities[idx] = Vector3.ZERO
			if r == 0:
				inv_masses[idx] = 0.0
				pins.append({"index": idx, "bone": "neck", "local_offset": local_p})
			else:
				inv_masses[idx] = 1.0

	_build_grid_constraints(positions, c_count, r_count, constraints)
	var sheet: Dictionary = {
		"kind": "scarf",
		"cols": c_count,
		"rows": r_count,
		"positions": positions,
		"prev_positions": prev_positions,
		"velocities": velocities,
		"inv_masses": inv_masses,
		"pins": pins,
		"constraints": constraints,
		"safety_margin_m": safety_margin_m,
	}
	var init_cols: Array[Dictionary] = build_body_colliders_from_avatar(avatar_rig, true, safety_margin_m)
	project_particles(positions, prev_positions, inv_masses, init_cols, safety_margin_m, 0.0, 4)
	for i: int in range(total):
		prev_positions[i] = positions[i]
	return sheet


## Projects every free cloth particle strictly outside all body capsule/sphere colliders
## plus `safety_margin_m` using multi-pass Gauss-Seidel collision projection and friction.
static func project_particles(
	positions: PackedVector3Array,
	prev_positions: PackedVector3Array,
	inv_masses: PackedFloat32Array,
	colliders: Array,
	safety_margin_m: float = DEFAULT_SAFETY_MARGIN_M,
	friction: float = 0.16,
	passes: int = 4
) -> Dictionary:
	var n: int = positions.size()
	var margin: float = maxf(0.0, safety_margin_m)
	var total_projections: int = 0
	var max_correction_m: float = 0.0

	for _pass: int in range(maxi(1, passes)):
		var any_hit: bool = false
		for i: int in range(n):
			if i < inv_masses.size() and inv_masses[i] <= 0.0:
				continue
			var p: Vector3 = positions[i]
			for col_raw: Variant in colliders:
				if not (col_raw is Dictionary):
					continue
				var col: Dictionary = col_raw as Dictionary
				var res: Dictionary = _project_point_against_collider(p, col, margin)
				if bool(res["hit"]):
					var new_p: Vector3 = res["pos"] as Vector3
					var corr: float = p.distance_to(new_p)
					max_correction_m = maxf(max_correction_m, corr)
					p = new_p
					total_projections += 1
					any_hit = true
					if friction > 0.0 and i < prev_positions.size():
						var norm: Vector3 = res["normal"] as Vector3
						var disp: Vector3 = p - prev_positions[i]
						var tang: Vector3 = disp - norm * disp.dot(norm)
						prev_positions[i] = prev_positions[i] + tang * clampf(friction, 0.0, 0.85)
			positions[i] = p
		if not any_hit:
			break

	return {
		"projections": total_projections,
		"max_correction_m": max_correction_m,
	}


## Advances an XPBD cloth sheet (cape / scarf / sash) with exact bone-bound body collider
## projection on EVERY XPBD solver substep and constraint iteration.
static func step_xpbd_sheet(
	sheet: Dictionary,
	avatar_rig: Node,
	dt: float,
	wind: Vector3 = Vector3.ZERO,
	substeps: int = 6,
	solver_iters: int = 5,
	safety_margin_m: float = DEFAULT_SAFETY_MARGIN_M,
	weapon_scabbard_enabled: bool = true
) -> Dictionary:
	var clamped_dt: float = clampf(dt, 0.0005, 0.05)
	var positions: PackedVector3Array = sheet["positions"] as PackedVector3Array
	var prev_positions: PackedVector3Array = sheet["prev_positions"] as PackedVector3Array
	var velocities: PackedVector3Array = sheet["velocities"] as PackedVector3Array
	var inv_masses: PackedFloat32Array = sheet["inv_masses"] as PackedFloat32Array
	var pins: Array = sheet["pins"] as Array
	var constraints: Array = sheet["constraints"] as Array

	var colliders: Array[Dictionary] = build_body_colliders_from_avatar(avatar_rig, weapon_scabbard_enabled, safety_margin_m)
	var skel: Skeleton3D = avatar_rig.get("skeleton") as Skeleton3D if avatar_rig != null and avatar_rig.get("skeleton") is Skeleton3D else _find_skeleton(avatar_rig)
	var root_xf: Transform3D = Transform3D.IDENTITY
	if avatar_rig is Node3D:
		var n3: Node3D = avatar_rig as Node3D
		root_xf = n3.global_transform if n3.is_inside_tree() else n3.transform
	var xforms: Dictionary = compute_posed_bone_transforms(skel, root_xf)

	var n: int = positions.size()
	var n_sub: int = maxi(1, substeps)
	var sub_dt: float = clamped_dt / float(n_sub)
	var inv_sub_dt: float = 1.0 / sub_dt
	var inv_sub_dt2: float = inv_sub_dt * inv_sub_dt
	var damp: float = clampf(1.0 - 2.4 * sub_dt, 0.30, 1.0)
	var total_projections: int = 0

	for _s: int in range(n_sub):
		for i: int in range(n):
			prev_positions[i] = positions[i]
			if inv_masses[i] <= 0.0:
				velocities[i] = Vector3.ZERO
				continue
			var accel: Vector3 = GRAVITY + (wind - velocities[i]) * 1.15
			var v: Vector3 = (velocities[i] + accel * sub_dt) * damp
			if v.length() > MAX_PARTICLE_SPEED_MPS:
				v = v.normalized() * MAX_PARTICLE_SPEED_MPS
			positions[i] = positions[i] + v * sub_dt

		_enforce_bone_pins(positions, velocities, pins, xforms, colliders, safety_margin_m)

		# Project colliders before distance constraints on every substep
		var pre_proj: Dictionary = project_particles(positions, prev_positions, inv_masses, colliders, safety_margin_m, 0.14, 3)
		total_projections += int(pre_proj["projections"])

		for _iter: int in range(maxi(1, solver_iters)):
			for c_raw: Variant in constraints:
				var c: Dictionary = c_raw as Dictionary
				_solve_distance_constraint(positions, inv_masses, c, inv_sub_dt2)
			_enforce_strain_limit(positions, inv_masses, constraints, MAX_STRETCH_RATIO)
			var iter_proj: Dictionary = project_particles(positions, prev_positions, inv_masses, colliders, safety_margin_m, 0.12, 3)
			total_projections += int(iter_proj["projections"])
			_enforce_bone_pins(positions, velocities, pins, xforms, colliders, safety_margin_m)

		# Final hard non-penetration guarantee at the end of every substep
		var post_proj: Dictionary = project_particles(positions, prev_positions, inv_masses, colliders, safety_margin_m, 0.08, 4)
		total_projections += int(post_proj["projections"])

		for i: int in range(n):
			if inv_masses[i] <= 0.0:
				velocities[i] = Vector3.ZERO
			else:
				var v_new: Vector3 = (positions[i] - prev_positions[i]) * inv_sub_dt
				if v_new.length() > MAX_PARTICLE_SPEED_MPS:
					v_new = v_new.normalized() * MAX_PARTICLE_SPEED_MPS
				velocities[i] = v_new

	sheet["positions"] = positions
	sheet["prev_positions"] = prev_positions
	sheet["velocities"] = velocities

	var audit: Dictionary = count_penetrations(positions, inv_masses, colliders, safety_margin_m, true)
	audit["collider_count"] = colliders.size()
	audit["projections"] = total_projections
	audit["colliders"] = colliders
	return audit


## Counts both hard body penetrations (dist < r) and safety-margin violations (dist < r + margin).
static func count_penetrations(
	positions: PackedVector3Array,
	inv_masses: PackedFloat32Array,
	colliders: Array,
	safety_margin_m: float = DEFAULT_SAFETY_MARGIN_M,
	include_pinned: bool = true,
	eps: float = 0.0005
) -> Dictionary:
	var margin: float = maxf(0.0, safety_margin_m)
	var penetrating_count: int = 0
	var margin_violation_count: int = 0
	var max_penetration_m: float = 0.0
	var min_clearance_m: float = INF
	var per_collider: Dictionary = {}

	for i: int in range(positions.size()):
		if not include_pinned and i < inv_masses.size() and inv_masses[i] <= 0.0:
			continue
		var p: Vector3 = positions[i]
		var particle_pen: bool = false
		var particle_margin_hit: bool = false
		for col_raw: Variant in colliders:
			if not (col_raw is Dictionary):
				continue
			var col: Dictionary = col_raw as Dictionary
			var cid: String = str(col.get("id", "collider"))
			var r: float = maxf(0.0, float(col.get("radius", 0.1)))
			var dist: float = _distance_to_collider_centerline(p, col)
			var clearance: float = dist - r
			min_clearance_m = minf(min_clearance_m, clearance)
			if dist < r - eps:
				particle_pen = true
				max_penetration_m = maxf(max_penetration_m, r - dist)
				per_collider[cid] = int(per_collider.get(cid, 0)) + 1
			if dist < r + margin - eps:
				particle_margin_hit = true
		if particle_pen:
			penetrating_count += 1
		if particle_margin_hit:
			margin_violation_count += 1

	return {
		"penetrating_count": penetrating_count,
		"margin_violation_count": margin_violation_count,
		"max_penetration_m": max_penetration_m,
		"min_clearance_m": min_clearance_m if min_clearance_m < INF else 0.0,
		"per_collider": per_collider,
	}


static func _project_point_against_collider(p: Vector3, col: Dictionary, safety_margin_m: float) -> Dictionary:
	var kind: String = str(col.get("kind", "capsule")).to_lower()
	var r: float = maxf(0.0, float(col.get("radius", 0.15)))
	var min_d: float = r + maxf(0.0, float(col.get("safety_margin_m", safety_margin_m)))
	var fb_norm: Vector3 = (col.get("fallback_normal", Vector3(0.0, 0.0, -1.0)) as Vector3).normalized()
	if fb_norm.length_squared() < 1e-6:
		fb_norm = Vector3(0.0, 0.0, -1.0)

	var anchor: Vector3
	if kind == "sphere":
		anchor = col.get("center", Vector3.ZERO) as Vector3
	else:
		var a: Vector3 = col.get("a", Vector3.ZERO) as Vector3
		var b: Vector3 = col.get("b", Vector3.UP) as Vector3
		anchor = _closest_point_on_segment(p, a, b)

	var diff: Vector3 = p - anchor
	var dist: float = diff.length()
	if dist < min_d:
		var n: Vector3 = (diff / dist) if dist > 1e-5 else fb_norm
		return {
			"hit": true,
			"pos": anchor + n * (min_d + 0.0004),
			"normal": n,
		}
	return {"hit": false, "pos": p, "normal": fb_norm}


static func _distance_to_collider_centerline(p: Vector3, col: Dictionary) -> float:
	var kind: String = str(col.get("kind", "capsule")).to_lower()
	if kind == "sphere":
		return p.distance_to(col.get("center", Vector3.ZERO) as Vector3)
	var a: Vector3 = col.get("a", Vector3.ZERO) as Vector3
	var b: Vector3 = col.get("b", Vector3.UP) as Vector3
	return p.distance_to(_closest_point_on_segment(p, a, b))


static func _closest_point_on_segment(p: Vector3, a: Vector3, b: Vector3) -> Vector3:
	var ab: Vector3 = b - a
	var len_sq: float = ab.length_squared()
	if len_sq <= 1e-8:
		return a
	var t: float = clampf((p - a).dot(ab) / len_sq, 0.0, 1.0)
	return a + ab * t


static func _enforce_bone_pins(
	positions: PackedVector3Array,
	velocities: PackedVector3Array,
	pins: Array,
	xforms: Dictionary,
	colliders: Array[Dictionary],
	safety_margin_m: float
) -> void:
	for pin_raw: Variant in pins:
		var pin: Dictionary = pin_raw as Dictionary
		var idx: int = int(pin["index"])
		var bname: String = str(pin["bone"])
		var local_off: Vector3 = pin["local_offset"] as Vector3
		var xf: Transform3D = _pick_xf(xforms, [bname, "chest", "torso"], Transform3D.IDENTITY)
		var p: Vector3 = xf * local_off
		# Also keep pins safely outside all body colliders + safety margin even on extreme shoulder twists!
		for _pass: int in range(3):
			for col: Dictionary in colliders:
				var res: Dictionary = _project_point_against_collider(p, col, safety_margin_m)
				if bool(res["hit"]):
					p = res["pos"] as Vector3
		positions[idx] = p
		velocities[idx] = Vector3.ZERO


static func _build_grid_constraints(
	positions: PackedVector3Array,
	c_count: int,
	r_count: int,
	constraints: Array[Dictionary]
) -> void:
	for r: int in range(r_count):
		for c: int in range(c_count):
			var idx: int = r * c_count + c
			if c + 1 < c_count:
				var right: int = r * c_count + (c + 1)
				constraints.append({"a": idx, "b": right, "rest_length": positions[idx].distance_to(positions[right]), "compliance": 0.00018})
			if r + 1 < r_count:
				var down: int = (r + 1) * c_count + c
				constraints.append({"a": idx, "b": down, "rest_length": positions[idx].distance_to(positions[down]), "compliance": 0.00018})
			if c + 1 < c_count and r + 1 < r_count:
				var right: int = r * c_count + (c + 1)
				var down: int = (r + 1) * c_count + c
				var diag: int = (r + 1) * c_count + (c + 1)
				constraints.append({"a": idx, "b": diag, "rest_length": positions[idx].distance_to(positions[diag]), "compliance": 0.00035})
				constraints.append({"a": right, "b": down, "rest_length": positions[right].distance_to(positions[down]), "compliance": 0.00035})
			if c + 2 < c_count:
				var right2: int = r * c_count + (c + 2)
				constraints.append({"a": idx, "b": right2, "rest_length": positions[idx].distance_to(positions[right2]), "compliance": 0.0045})
			if r + 2 < r_count:
				var down2: int = (r + 2) * c_count + c
				constraints.append({"a": idx, "b": down2, "rest_length": positions[idx].distance_to(positions[down2]), "compliance": 0.0045})


static func _solve_distance_constraint(
	positions: PackedVector3Array,
	inv_masses: PackedFloat32Array,
	c: Dictionary,
	inv_sub_dt2: float
) -> void:
	var a: int = int(c["a"])
	var b: int = int(c["b"])
	var rest_len: float = float(c["rest_length"])
	var w1: float = inv_masses[a]
	var w2: float = inv_masses[b]
	var w_sum: float = w1 + w2
	if w_sum <= 0.0 or rest_len <= 1e-6:
		return
	var delta: Vector3 = positions[b] - positions[a]
	var dist: float = delta.length()
	if dist <= 1e-6:
		return
	var alpha: float = float(c["compliance"]) * inv_sub_dt2
	var corr: float = (dist - rest_len) / (w_sum + alpha)
	var dir: Vector3 = delta / dist
	if w1 > 0.0:
		positions[a] = positions[a] + dir * (corr * w1)
	if w2 > 0.0:
		positions[b] = positions[b] - dir * (corr * w2)


static func _enforce_strain_limit(
	positions: PackedVector3Array,
	inv_masses: PackedFloat32Array,
	constraints: Array,
	max_ratio: float
) -> void:
	for c_raw: Variant in constraints:
		var c: Dictionary = c_raw as Dictionary
		var a: int = int(c["a"])
		var b: int = int(c["b"])
		var rest_len: float = float(c["rest_length"])
		var w1: float = inv_masses[a]
		var w2: float = inv_masses[b]
		var w_sum: float = w1 + w2
		if w_sum <= 0.0 or rest_len <= 1e-6:
			continue
		var delta: Vector3 = positions[b] - positions[a]
		var dist: float = delta.length()
		var max_len: float = rest_len * max_ratio
		if dist > max_len and dist > 1e-6:
			var excess: float = dist - max_len
			var dir: Vector3 = delta / dist
			if w1 > 0.0:
				positions[a] = positions[a] + dir * (excess * (w1 / w_sum))
			if w2 > 0.0:
				positions[b] = positions[b] - dir * (excess * (w2 / w_sum))


static func _pick_xf(xforms: Dictionary, candidates: Array[String], fallback: Transform3D) -> Transform3D:
	for cand: String in candidates:
		if xforms.has(cand):
			return xforms[cand] as Transform3D
	return fallback


static func _find_skeleton(node: Node) -> Skeleton3D:
	if node == null:
		return null
	if node is Skeleton3D:
		return node as Skeleton3D
	for child: Node in node.get_children():
		var found: Skeleton3D = _find_skeleton(child)
		if found != null:
			return found
	return null
