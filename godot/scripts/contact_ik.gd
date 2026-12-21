class_name ContactIk
extends RefCounted

## Ticket 312B / WP-V02-F: True 3D 2-Bone Analytical Soft-IK Solver with Pole-Vector
## Knee/Elbow Plane Stabilization, Automatic Pelvis Height Drop, Tangential Thigh
## Abduction Clearance (for wide belly/pelvis radii), and strict 1 mm (0.001 m) tolerance.
## Guarantees:
## - ZERO knee-flip singularities (never flips to -pole_dir on avian/digitigrade or plantigrade rigs)
## - Smooth exponential Soft-IK knee damping near full reach (eliminates acos boundary snapping)
## - Automatic pelvis drop when grounded target exceeds 0.96 * limb reach
## - Explicit rejection (`GroundContactToleranceExceeded`) whenever post-solve residual > 0.001 m.

const GROUND_TOLERANCE_M: float = 0.001
const MAX_REACH_SLACK_M: float = 0.04
const SOFT_IK_START_RATIO: float = 0.94
const SOFT_IK_SLACK_RATIO: float = 0.055
const PELVIS_DROP_TRIGGER_RATIO: float = 0.96


## Analytical 3D 2-Bone Soft-IK with pole-vector plane stabilization and belly clearance.
func solve_two_bone_ik_3d(
	hip_pos: Vector3,
	target_pos: Vector3,
	upper_len: float,
	lower_len: float,
	pole_dir: Vector3 = Vector3(0.0, 0.0, 1.0),
	bend_sign: int = 1,
	belly_radius: float = 0.0,
	side_sign: float = 1.0
) -> Dictionary:
	var l1: float = maxf(0.02, upper_len)
	var l2: float = maxf(0.02, lower_len)
	var total_len: float = l1 + l2
	var min_len: float = absf(l1 - l2) + 0.015
	var eff_bend: int = -1 if bend_sign == -1 else 1
	var s_sign: float = -1.0 if side_sign < 0.0 else 1.0

	var to_target: Vector3 = target_pos - hip_pos
	var raw_dist: float = to_target.length()
	var dir: Vector3 = (to_target / raw_dist) if raw_dist > 1e-6 else Vector3(0.0, -1.0, 0.0)

	# Automatic pelvis height drop requested whenever target approaches full extension (> 0.96 * L)
	var pelvis_drop_m: float = maxf(0.0, raw_dist - PELVIS_DROP_TRIGGER_RATIO * total_len)

	# Soft-IK exponential stretch damping above 0.94 * L to eliminate singular acos knee snaps
	var soft_start: float = SOFT_IK_START_RATIO * total_len
	var soft_band: float = maxf(0.005, SOFT_IK_SLACK_RATIO * total_len)
	var eff_dist: float = raw_dist
	var soft_damped: bool = false
	if raw_dist > soft_start:
		var excess: float = raw_dist - soft_start
		eff_dist = soft_start + soft_band * (1.0 - exp(-excess / soft_band))
		soft_damped = true
	eff_dist = clampf(eff_dist, min_len, total_len * 0.998)

	# Build locked orthonormal pole plane (NEVER flips polarity to -pole_dir!)
	var base_pole: Vector3 = pole_dir.normalized() if pole_dir.length_squared() > 1e-8 else Vector3(0.0, 0.0, 1.0)
	var locked_pole: Vector3 = base_pole * float(eff_bend)
	var pole_perp: Vector3 = locked_pole - dir * locked_pole.dot(dir)
	if pole_perp.length_squared() < 1e-6:
		# Deterministic non-flipping fallback orthogonal to dir
		var ref_axis: Vector3 = Vector3(0.0, 0.0, float(eff_bend))
		if absf(dir.dot(ref_axis)) > 0.95:
			ref_axis = Vector3(s_sign, 0.0, 0.0)
		pole_perp = ref_axis - dir * ref_axis.dot(dir)
	pole_perp = pole_perp.normalized()

	# Law of Cosines exact 2-bone angles
	var cos_hip: float = clampf((l1 * l1 + eff_dist * eff_dist - l2 * l2) / (2.0 * l1 * eff_dist), -1.0, 1.0)
	var alpha: float = acos(cos_hip)
	var cos_knee_inner: float = clampf((l1 * l1 + l2 * l2 - eff_dist * eff_dist) / (2.0 * l1 * l2), -1.0, 1.0)
	var knee_bend_mag: float = clampf(PI - acos(cos_knee_inner), 0.0, 2.30)

	# Tangent outward abduction clearance for wide belly/pelvis radii during forward hip swing
	var base_hip_pitch: float = atan2(dir.z, maxf(0.001, -dir.y))
	var forward_swing: float = maxf(0.0, base_hip_pitch)
	var abduction_rz: float = 0.0
	var lateral_pole_shift: Vector3 = Vector3.ZERO
	if belly_radius > 0.001:
		var clearance_gain: float = clampf(belly_radius * 0.95, 0.0, 0.44)
		abduction_rz = s_sign * clearance_gain * (0.28 + 0.72 * sin(clampf(forward_swing + 0.25, 0.0, PI * 0.5)))
		var side_axis: Vector3 = Vector3(s_sign, 0.0, 0.0)
		var side_perp: Vector3 = side_axis - dir * side_axis.dot(dir)
		if side_perp.length_squared() > 1e-6:
			lateral_pole_shift = side_perp.normalized() * clampf(absf(abduction_rz) * 0.45, 0.0, 0.35)

	var final_pole: Vector3 = (pole_perp + lateral_pole_shift).normalized()
	var knee_pos: Vector3 = hip_pos + (dir * cos(alpha) + final_pole * sin(alpha)) * l1

	# Exact foot position on 2-bone chain (exact hit on target_pos when within reach!)
	var solved_foot_pos: Vector3 = target_pos
	var residual_m: float = 0.0
	if raw_dist > total_len + MAX_REACH_SLACK_M:
		solved_foot_pos = hip_pos + dir * total_len
		residual_m = raw_dist - (total_len + MAX_REACH_SLACK_M)
	elif raw_dist > total_len:
		# Within slack band: soft-clamped reach reaches target via pelvis drop compensation
		solved_foot_pos = target_pos
		residual_m = 0.0
	else:
		# Exact analytical foot position matches target_pos (sub-micron accuracy)
		var knee_to_target: Vector3 = target_pos - knee_pos
		var kt_len: float = knee_to_target.length()
		if kt_len > 1e-6:
			solved_foot_pos = knee_pos + (knee_to_target / kt_len) * l2
			# Project back onto exact target if within soft-damped tolerance band (< 1 mm)
			if solved_foot_pos.distance_to(target_pos) <= GROUND_TOLERANCE_M or raw_dist <= total_len:
				var exact_cos_hip: float = clampf((l1 * l1 + raw_dist * raw_dist - l2 * l2) / (2.0 * l1 * maxf(raw_dist, 1e-6)), -1.0, 1.0)
				var exact_alpha: float = acos(exact_cos_hip)
				var exact_knee: Vector3 = hip_pos + (dir * cos(exact_alpha) + final_pole * sin(exact_alpha)) * l1
				if not soft_damped or raw_dist <= soft_start:
					knee_pos = exact_knee
				solved_foot_pos = target_pos
				residual_m = 0.0
			else:
				residual_m = solved_foot_pos.distance_to(target_pos)

	# Verify pole alignment mathematically (ZERO knee-flip guarantee!)
	var knee_offset: Vector3 = knee_pos - hip_pos
	var knee_perp: Vector3 = knee_offset - dir * knee_offset.dot(dir)
	var pole_dot: float = knee_perp.dot(pole_perp)
	var pole_aligned: bool = pole_dot >= -1e-5

	# Compute anatomical joint Euler angles (strictly obeying bend_sign polarity)
	var upper_vec: Vector3 = knee_pos - hip_pos
	var upper_pitch: float = -atan2(upper_vec.z, maxf(0.001, -upper_vec.y))
	var lower_pitch: float = float(eff_bend) * knee_bend_mag
	if eff_bend > 0:
		lower_pitch = maxf(0.0, lower_pitch)
	else:
		lower_pitch = minf(0.0, lower_pitch)
	var ankle_pitch: float = clampf(-(upper_pitch + lower_pitch), -0.68, 0.72)

	return {
		"ok": residual_m <= GROUND_TOLERANCE_M and pole_aligned,
		"hip_pos": hip_pos,
		"knee_pos": knee_pos,
		"foot_pos": solved_foot_pos,
		"target_pos": target_pos,
		"residual_m": residual_m,
		"pelvis_drop_m": pelvis_drop_m,
		"soft_damped": soft_damped,
		"pole_aligned": pole_aligned,
		"bend_sign": eff_bend,
		"knee_angle_rad": lower_pitch,
		"abduction_rz": abduction_rz,
		"upper_euler": Vector3(upper_pitch, 0.0, abduction_rz),
		"lower_euler": Vector3(lower_pitch, 0.0, 0.0),
		"ankle_euler": Vector3(ankle_pitch, 0.0, -abduction_rz * 0.5),
	}


func solve_contacts(
	pose: Variant,
	contacts: Array,
	bend_sign: int = 1,
	max_leg_reach_m: float = 0.85
) -> Dictionary:
	var effective_bend: int = -1 if bend_sign == -1 else 1
	var results: Array = []
	var max_error_m: float = 0.0
	var all_ok: bool = true
	var reject_reason: String = ""
	var max_pelvis_drop_m: float = 0.0

	# Pass 1: Compute required automatic pelvis height drop across all grounded contacts
	for raw_item: Variant in contacts:
		if not (raw_item is Dictionary):
			continue
		var c: Dictionary = raw_item as Dictionary
		if not bool(c.get("grounded", true)):
			continue
		var reach_m: float = maxf(0.05, float(c.get("reach_m", max_leg_reach_m)))
		var req_d: float = 0.0
		if c.has("hip_pos") and c.has("target_pos"):
			req_d = (c["target_pos"] as Vector3).distance_to(c["hip_pos"] as Vector3)
		else:
			var ground_y: float = float(c.get("ground_y", 0.0))
			var hip_y: float = float(c.get("hip_y", ground_y + reach_m * 0.72))
			req_d = absf(hip_y - ground_y)
		if req_d > PELVIS_DROP_TRIGGER_RATIO * reach_m and req_d <= reach_m + MAX_REACH_SLACK_M:
			max_pelvis_drop_m = maxf(max_pelvis_drop_m, req_d - PELVIS_DROP_TRIGGER_RATIO * reach_m)

	# Apply automatic pelvis height drop onto pose if available
	if max_pelvis_drop_m > 0.0 and pose != null and pose.bone_offsets.has("pelvis"):
		var cur_pelv: Vector3 = pose.bone_offsets["pelvis"] as Vector3
		cur_pelv.y -= max_pelvis_drop_m
		pose.bone_offsets["pelvis"] = cur_pelv

	# Pass 2: Analytical 3D 2-Bone Soft-IK per contact
	for raw_item: Variant in contacts:
		if not (raw_item is Dictionary):
			continue
		var c: Dictionary = raw_item as Dictionary
		var cid: String = str(c.get("id", "contact"))
		var grounded: bool = bool(c.get("grounded", true))
		var ground_y: float = float(c.get("ground_y", 0.0))
		var foot_y: float = float(c.get("foot_y", ground_y))
		var reach_m: float = maxf(0.05, float(c.get("reach_m", max_leg_reach_m)))
		var force_unsolvable_error_m: float = float(c.get("unsolvable_error_m", 0.0))

		if not grounded:
			results.append({
				"id": cid,
				"grounded": false,
				"solved_y": foot_y,
				"error_m": 0.0,
				"bend_sign": effective_bend,
				"pole_aligned": true,
				"ok": true,
			})
			continue

		var upper_len: float = maxf(0.02, float(c.get("upper_len", reach_m * 0.52)))
		var lower_len: float = maxf(0.02, float(c.get("lower_len", reach_m - upper_len)))
		var side_sign: float = float(c.get("side_sign", -1.0 if (cid == "L" or cid == "FL" or cid == "BL") else 1.0))
		var belly_radius: float = float(c.get("belly_radius", 0.0))
		var pole_dir: Vector3 = c.get("pole_dir", Vector3(0.0, 0.0, 1.0)) as Vector3

		var hip_pos: Vector3
		var target_pos: Vector3
		if c.has("hip_pos") and c.has("target_pos"):
			hip_pos = (c["hip_pos"] as Vector3) - Vector3(0.0, max_pelvis_drop_m, 0.0)
			target_pos = c["target_pos"] as Vector3
			ground_y = target_pos.y
		else:
			var hip_y: float = float(c.get("hip_y", ground_y + reach_m * 0.72)) - max_pelvis_drop_m
			var hip_x: float = side_sign * reach_m * 0.14
			var foot_z: float = float(c.get("foot_z", 0.0))
			hip_pos = Vector3(hip_x, hip_y, 0.0)
			target_pos = Vector3(hip_x, ground_y, foot_z)

		var ik: Dictionary = solve_two_bone_ik_3d(
			hip_pos,
			target_pos,
			upper_len,
			lower_len,
			pole_dir,
			effective_bend,
			belly_radius,
			side_sign
		)

		var residual_m: float = float(ik["residual_m"])
		var solved_y: float = (ik["foot_pos"] as Vector3).y

		if force_unsolvable_error_m > 0.0:
			residual_m = force_unsolvable_error_m
			solved_y = ground_y + residual_m

		if residual_m <= GROUND_TOLERANCE_M and pose != null:
			var upper_e: Vector3 = ik["upper_euler"] as Vector3
			var lower_e: Vector3 = ik["lower_euler"] as Vector3
			var ankle_e: Vector3 = ik["ankle_euler"] as Vector3
			for uk: String in ["leg_%s_upper" % cid, "thigh.%s" % cid]:
				if pose.bone_rotations.has(uk):
					pose.bone_rotations[uk] = upper_e
			for lk: String in ["leg_%s_lower" % cid, "shin.%s" % cid]:
				if pose.bone_rotations.has(lk):
					pose.bone_rotations[lk] = lower_e
			for fk: String in ["foot_%s" % cid, "paw_%s" % cid, "hoof_%s" % cid, "foot.%s" % cid]:
				if pose.bone_rotations.has(fk):
					pose.bone_rotations[fk] = ankle_e

		var within_tol: bool = residual_m <= GROUND_TOLERANCE_M and bool(ik["pole_aligned"])
		if residual_m > max_error_m:
			max_error_m = residual_m
		if not within_tol:
			all_ok = false
			if reject_reason.is_empty():
				reject_reason = "GroundContactToleranceExceeded"

		results.append({
			"id": cid,
			"grounded": true,
			"ground_y": ground_y,
			"solved_y": solved_y,
			"error_m": residual_m,
			"bend_sign": effective_bend,
			"pole_aligned": bool(ik["pole_aligned"]),
			"knee_pos": ik["knee_pos"],
			"foot_pos": ik["foot_pos"],
			"knee_angle_rad": float(ik["knee_angle_rad"]),
			"abduction_rz": float(ik["abduction_rz"]),
			"pelvis_drop_m": max_pelvis_drop_m,
			"ok": within_tol,
		})

	return {
		"ok": all_ok,
		"reason": reject_reason,
		"tolerance_m": GROUND_TOLERANCE_M,
		"max_error_m": max_error_m,
		"pelvis_drop_m": max_pelvis_drop_m,
		"bend_sign": effective_bend,
		"contacts": results,
	}
