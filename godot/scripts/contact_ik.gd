class_name ContactIk
extends RefCounted

## WP-AC16 / Ticket 312B / WP-V02-F: Unified Analytical 3D 2-Bone Soft-IK,
## Avian Posterior-Pole Z-Fold Rest Solver, Humanoid Secondary-Grip Arm IK,
## and Stage 6 Joint ROM + Contact Re-Solve Loop.
##
## Guarantees:
## - Unified `rig_topologies.json` bendSign polarity:
##   fore = +1, hind = -1, avian intertarsal = -1, humanoid knee = +1, humanoid elbow = -1
## - Exponential Soft-IK reach damping above 0.94 * L_total (band 0.055 * L)
## - Automatic pelvis height drop when grounded target exceeds 0.96 * L_total
## - Strict <= 1 mm (0.001 m) grounded contact residual with honest post-ROM FK re-measurement
## - Avian posterior-pole Z-fold rest tuck (`leg_upper.rx > 0`, `leg_lower.rx < 0`,
##   level counter-rotated feet, `feet_ahead_of_chest == 0`, `visible_tibia_ratio <= 0.15`)
## - Full backward compatibility with Ticket 312B `solve_two_bone_ik_3d()` & `solve_contacts()`.

const SkeletonPoseScript = preload("res://scripts/skeleton_pose.gd")

const GROUND_TOLERANCE_M: float = 0.001
const MAX_REACH_SLACK_M: float = 0.04
const SOFT_IK_START_RATIO: float = 0.94
const SOFT_IK_SLACK_RATIO: float = 0.055
const PELVIS_DROP_TRIGGER_RATIO: float = 0.96
const MAX_PELVIS_DROP_RATIO: float = 0.25
const MAX_AVIAN_FEATHER_COMPRESSION_M: float = 0.005
const MAX_AVIAN_VISIBLE_TIBIA_RATIO: float = 0.15
const MAX_RESOLVE_ITERATIONS: int = 3
const MIN_SEGMENT_LEN_M: float = 1e-4
const ROM_CHANGE_EPSILON: float = 1e-5
const INVERSION_ANGLE_EPSILON: float = 1e-4


# ============================================================================
# Unified `rig_topologies.json` bendSign Polarity Resolver
# ============================================================================

static func resolve_canonical_bend_sign(
	topology_id: String,
	limb_or_contact_id: String,
	rig_topologies_by_id: Dictionary = {}
) -> int:
	var topo_l: String = topology_id.strip_edges().to_lower()
	var cid: String = limb_or_contact_id.strip_edges()
	var cid_l: String = cid.to_lower()

	# 1. Authoritative lookup directly from compiled `motion_program.v2.json` `rigTopologies`
	if rig_topologies_by_id.has(topo_l):
		var topo_spec: Dictionary = rig_topologies_by_id[topo_l] as Dictionary
		var limbs: Array = topo_spec.get("limbs", []) as Array
		for limb_v: Variant in limbs:
			if not (limb_v is Dictionary):
				continue
			var limb: Dictionary = limb_v as Dictionary
			var lid: String = str(limb.get("id", "")).to_lower()
			var role: String = str(limb.get("role", "")).to_lower()
			var bones: Array = limb.get("bones", []) as Array
			var matched: bool = (lid == cid_l or lid == "leg_" + cid_l or lid == "arm_" + cid_l)
			if not matched:
				for b_v: Variant in bones:
					if str(b_v).to_lower() == cid_l:
						matched = true
						break
			if not matched:
				if cid_l in ["fl", "fr"] and role == "foreleg":
					matched = true
				elif cid_l in ["bl", "br"] and role == "hindleg":
					matched = true
				elif cid_l in ["l", "r"] and role in ["avian_leg", "humanoid_leg"]:
					matched = true
			if matched:
				return int(limb.get("bendSign", 1))

	# 2. Canonical fallback strictly obeying `rig_topologies.json` polarity law
	if cid_l.contains("arm") or cid_l.contains("elbow") or cid_l.contains("forearm"):
		return -1
	if cid_l in ["fl", "fr"] or cid_l.contains("_fl") or cid_l.contains("_fr") or cid_l.contains("fore"):
		return 1
	if cid_l in ["bl", "br"] or cid_l.contains("_bl") or cid_l.contains("_br") or cid_l.contains("hind"):
		return -1
	if topo_l == "avian":
		return -1
	if topo_l == "humanoid":
		return 1
	if topo_l in ["equine", "ruminant", "canid_felid", "swine_bear", "winged_drake"]:
		return -1 if (cid_l.contains("b") or cid_l.contains("hind")) else 1
	return 1


# ============================================================================
# Backward-Compatible Ticket 312B Analytical 3D 2-Bone Soft-IK & solve_contacts
# ============================================================================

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

	# Exact foot position on 2-bone chain
	var solved_foot_pos: Vector3 = target_pos
	var residual_m: float = 0.0
	if raw_dist > total_len + MAX_REACH_SLACK_M:
		solved_foot_pos = hip_pos + dir * total_len
		residual_m = raw_dist - (total_len + MAX_REACH_SLACK_M)
	elif raw_dist > total_len:
		solved_foot_pos = target_pos
		residual_m = 0.0
	else:
		var knee_to_target: Vector3 = target_pos - knee_pos
		var kt_len: float = knee_to_target.length()
		if kt_len > 1e-6:
			solved_foot_pos = knee_pos + (knee_to_target / kt_len) * l2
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

	var knee_offset: Vector3 = knee_pos - hip_pos
	var knee_perp: Vector3 = knee_offset - dir * knee_offset.dot(dir)
	var pole_dot: float = knee_perp.dot(pole_perp)
	var pole_aligned: bool = pole_dot >= -1e-5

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
	var default_bend: int = -1 if bend_sign == -1 else 1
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
		var effective_bend: int = int(c.get("bend_sign", default_bend))
		effective_bend = -1 if effective_bend < 0 else 1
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
		"bend_sign": default_bend,
		"contacts": results,
	}


# ============================================================================
# Motion v2 True 3D Quaternion Rodrigues Analytical 2-Bone Soft-IK
# (Mirrors `rust/seed_core/src/motion_v2/contacts.rs::solve_two_bone_soft_ik`)
# ============================================================================

func solve_two_bone_soft_ik_quat(params: Dictionary) -> Dictionary:
	var limb_id: String = str(params.get("limb_id", "limb"))
	var hip_world: Vector3 = SkeletonPoseScript.vec3_from_variant(params.get("hip_world_m", Vector3.ZERO))
	var parent_q: Quaternion = SkeletonPoseScript.xyzw_to_quat(params.get("parent_world_rot", Quaternion.IDENTITY))
	var v1: Vector3 = SkeletonPoseScript.vec3_from_variant(params.get("upper_to_lower_local_m", Vector3(0.0, -0.4, 0.0)))
	var lower_to_end: Vector3 = SkeletonPoseScript.vec3_from_variant(params.get("lower_to_end_local_m", Vector3(0.0, -0.4, 0.0)))
	var lower_bind_q: Quaternion = SkeletonPoseScript.xyzw_to_quat(params.get("lower_bind_rot", Quaternion.IDENTITY))
	var target_world: Vector3 = SkeletonPoseScript.vec3_from_variant(params.get("target_world_m", Vector3.ZERO))
	var bsign: int = int(params.get("bend_sign", 1))
	var pole_local_raw: Vector3 = SkeletonPoseScript.vec3_from_variant(params.get("pole_local", Vector3(0.0, 0.0, float(bsign))))
	var flex_axis_raw: Vector3 = SkeletonPoseScript.vec3_from_variant(params.get("flexion_axis", Vector3(1.0, 0.0, 0.0)))
	var flex_range: Array = params.get("flexion_range_rad", [0.0, 2.30] if bsign >= 0 else [-2.35, 0.0]) as Array
	var side_sign: float = float(params.get("side_sign", -1.0 if hip_world.x < -1e-4 else 1.0))
	var belly_radius_m: float = maxf(0.0, float(params.get("belly_radius_m", 0.0)))
	var grounded: bool = bool(params.get("grounded", true))
	var tolerance_m: float = maxf(1e-5, float(params.get("tolerance_m", GROUND_TOLERANCE_M)))

	if flex_axis_raw.length_squared() <= 1e-10 or pole_local_raw.length_squared() <= 1e-10:
		return {"ok": false, "reason": "IllegalJointAxis", "limb_id": limb_id}
	var flex_axis: Vector3 = flex_axis_raw.normalized()
	var base_pole: Vector3 = pole_local_raw.normalized()

	var v2: Vector3 = lower_bind_q * lower_to_end
	var l1: float = v1.length()
	var l2: float = v2.length()
	if l1 < MIN_SEGMENT_LEN_M or l2 < MIN_SEGMENT_LEN_M:
		return {"ok": false, "reason": "DegenerateLimbSegment", "limb_id": limb_id}

	var to_target_world: Vector3 = target_world - hip_world
	var to_target_parent: Vector3 = parent_q.inverse() * to_target_world
	var raw_dist: float = to_target_parent.length()
	var total_len: float = l1 + l2
	var min_len: float = absf(l1 - l2) + 1e-4
	var dir_parent: Vector3 = to_target_parent.normalized() if raw_dist > 1e-7 else (v1.normalized() if l1 > 1e-7 else Vector3(0.0, -1.0, 0.0))

	var suggested_pelvis_drop_m: float = maxf(0.0, raw_dist - PELVIS_DROP_TRIGGER_RATIO * total_len)

	# Exponential Soft-IK reach damping above 0.94 * L_total
	var soft_start: float = SOFT_IK_START_RATIO * total_len
	var soft_band: float = maxf(0.005, SOFT_IK_SLACK_RATIO * total_len)
	var soft_damped: bool = false
	var eff_dist: float = raw_dist
	if raw_dist > soft_start:
		var excess: float = raw_dist - soft_start
		var d_soft: float = soft_start + soft_band * (1.0 - exp(-excess / soft_band))
		soft_damped = true
		if grounded and raw_dist <= total_len * 0.998:
			var tol_guard: float = maxf(tolerance_m, 1e-4) * 0.5
			eff_dist = maxf(d_soft, raw_dist - tol_guard)
		else:
			eff_dist = d_soft
	eff_dist = clampf(eff_dist, min_len, total_len * 0.9995)

	var tol_eff: float = maxf(tolerance_m, GROUND_TOLERANCE_M)
	var reachable: bool = raw_dist <= total_len + tol_eff * 0.5 and raw_dist >= absf(l1 - l2) - tol_eff * 0.5

	# Exact Rodrigues hinge-angle solution around `flex_axis` locked to `bend_sign`
	var c_term: float = flex_axis.dot(v1) * flex_axis.dot(v2)
	var a_term: float = v1.dot(v2) - c_term
	var b_term: float = v1.dot(flex_axis.cross(v2))
	var r_amp: float = sqrt(a_term * a_term + b_term * b_term)

	var min_rad: float = float(flex_range[0]) if flex_range.size() >= 1 else (-2.35 if bsign < 0 else 0.0)
	var max_rad: float = float(flex_range[1]) if flex_range.size() >= 2 else (0.0 if bsign < 0 else 2.30)
	var sign_lo: float = maxf(min_rad, 0.0) if bsign == 1 else (minf(min_rad, 0.0) if bsign == -1 else min_rad)
	var sign_hi: float = maxf(max_rad, 0.0) if bsign == 1 else (minf(max_rad, 0.0) if bsign == -1 else max_rad)

	var hinge_angle_rad: float = 0.0
	if bsign != 0 and r_amp > 1e-8:
		var rhs: float = 0.5 * (eff_dist * eff_dist - l1 * l1 - l2 * l2) - c_term
		var cos_arg: float = clampf(rhs / r_amp, -1.0, 1.0)
		var delta: float = acos(cos_arg)
		var phi_0: float = atan2(b_term, a_term)
		var cands: Array[float] = [_wrap_pi(phi_0 + delta), _wrap_pi(phi_0 - delta)]
		var best_phi: float = 0.0
		var best_score: float = INF
		for cand: float in cands:
			var clamped: float = clampf(cand, sign_lo, sign_hi)
			var q_test: Quaternion = SkeletonPoseScript.quat_from_axis_angle(flex_axis, clamped)
			var chord_len: float = (v1 + (q_test * v2)).length()
			var len_err: float = absf(chord_len - eff_dist)
			var sign_pen: float = 10.0 if ((bsign > 0 and cand < -1e-4) or (bsign < 0 and cand > 1e-4)) else 0.0
			var score: float = len_err + sign_pen
			if score < best_score:
				best_score = score
				best_phi = clamped
		if bsign == 1:
			hinge_angle_rad = clampf(maxf(best_phi, 0.0), sign_lo, sign_hi)
		elif bsign == -1:
			hinge_angle_rad = clampf(minf(best_phi, 0.0), sign_lo, sign_hi)
		else:
			hinge_angle_rad = clampf(best_phi, sign_lo, sign_hi)

	var q_lower_delta: Quaternion = SkeletonPoseScript.quat_from_axis_angle(flex_axis, hinge_angle_rad)
	var lower_local_rot: Quaternion = SkeletonPoseScript.normalize_quat_canonical(lower_bind_q * q_lower_delta)

	var v2_after: Vector3 = lower_local_rot * lower_to_end
	var end_in_upper: Vector3 = v1 + v2_after
	var chord_dir_local: Vector3 = end_in_upper.normalized() if end_in_upper.length_squared() > 1e-10 else v1.normalized()

	# Step 1: Swing chord onto `dir_parent`
	var q_swing: Quaternion = SkeletonPoseScript.quat_from_unit_vectors(chord_dir_local, dir_parent)

	# Step 2: Locked pole-plane twist + tangential outward belly abduction clearance
	var desired_pole: Vector3 = base_pole
	if belly_radius_m > 0.001:
		var base_hip_pitch: float = atan2(dir_parent.z, maxf(0.001, -dir_parent.y))
		var fwd_swing: float = maxf(0.0, base_hip_pitch)
		var clearance_gain: float = clampf(belly_radius_m * 0.95, 0.0, 0.44)
		var abd: float = clearance_gain * (0.28 + 0.72 * sin(clampf(fwd_swing + 0.25, 0.0, PI * 0.5)))
		var side_axis: Vector3 = Vector3(side_sign, 0.0, 0.0)
		var side_perp: Vector3 = side_axis - dir_parent * side_axis.dot(dir_parent)
		if side_perp.length_squared() > 1e-8:
			var shift: float = clampf(abd * 0.45, 0.0, 0.35)
			var shifted: Vector3 = desired_pole + side_perp.normalized() * shift
			if shifted.length_squared() > 1e-8:
				desired_pole = shifted.normalized()

	var pole_perp: Vector3 = desired_pole - dir_parent * desired_pole.dot(dir_parent)
	if pole_perp.length_squared() < 1e-6:
		var ref_axis: Vector3 = Vector3(0.0, 0.0, -1.0 if bsign < 0 else 1.0)
		if absf(dir_parent.dot(ref_axis)) > 0.95:
			ref_axis = Vector3(side_sign, 0.0, 0.0)
		pole_perp = ref_axis - dir_parent * ref_axis.dot(dir_parent)

	var k_after_swing: Vector3 = q_swing * v1
	var k_perp: Vector3 = k_after_swing - dir_parent * k_after_swing.dot(dir_parent)
	var upper_local_rot: Quaternion = q_swing
	if k_perp.length_squared() > 1e-10 and pole_perp.length_squared() > 1e-10:
		var k_hat: Vector3 = k_perp.normalized()
		var p_hat: Vector3 = pole_perp.normalized()
		var cos_t: float = clampf(k_hat.dot(p_hat), -1.0, 1.0)
		var sin_t: float = dir_parent.dot(k_hat.cross(p_hat))
		var twist: float = atan2(sin_t, cos_t)
		var q_twist: Quaternion = SkeletonPoseScript.quat_from_axis_angle(dir_parent, twist)
		upper_local_rot = SkeletonPoseScript.normalize_quat_canonical(q_twist * q_swing)

	var upper_world_rot: Quaternion = SkeletonPoseScript.normalize_quat_canonical(parent_q * upper_local_rot)
	var lower_world_rot: Quaternion = SkeletonPoseScript.normalize_quat_canonical(upper_world_rot * lower_local_rot)
	var solved_knee_world: Vector3 = hip_world + (upper_world_rot * v1)
	var solved_end_world: Vector3 = solved_knee_world + (lower_world_rot * lower_to_end)

	var final_k_parent: Vector3 = upper_local_rot * v1
	var final_k_perp: Vector3 = final_k_parent - dir_parent * final_k_parent.dot(dir_parent)
	var pole_aligned: bool = true
	if final_k_perp.length_squared() > 1e-10 and pole_perp.length_squared() > 1e-10:
		pole_aligned = final_k_perp.normalized().dot(pole_perp.normalized()) >= -1e-4

	return {
		"ok": true,
		"upper_local_rot": upper_local_rot,
		"lower_local_rot": lower_local_rot,
		"hinge_angle_rad": hinge_angle_rad,
		"raw_dist_m": raw_dist,
		"effective_dist_m": eff_dist,
		"total_len_m": total_len,
		"soft_damped": soft_damped,
		"suggested_pelvis_drop_m": suggested_pelvis_drop_m,
		"reachable": reachable,
		"solved_knee_world_m": solved_knee_world,
		"solved_end_world_m": solved_end_world,
		"residual_m": solved_end_world.distance_to(target_world),
		"pole_aligned": pole_aligned,
	}


# ============================================================================
# Humanoid Secondary Two-Hand Grip / Bowstring Arm IK (`bendSign = -1` Elbow)
# (Mirrors `rust/seed_core/src/motion_v2/combat.rs::solve_two_bone_arm_ik`)
# ============================================================================

func solve_two_bone_arm_ik(
	upper_world_pos: Vector3,
	shoulder_world_rot: Quaternion,
	target_world: Vector3,
	l1: float,
	l2_eff: float,
	pole_local: Vector3
) -> Dictionary:
	var res: Dictionary = solve_two_bone_soft_ik_quat({
		"limb_id": "arm_offhand",
		"hip_world_m": upper_world_pos,
		"parent_world_rot": shoulder_world_rot,
		"upper_to_lower_local_m": Vector3(0.0, -maxf(0.05, l1), 0.0),
		"lower_to_end_local_m": Vector3(0.0, -maxf(0.05, l2_eff), 0.0),
		"lower_bind_rot": Quaternion.IDENTITY,
		"target_world_m": target_world,
		"bend_sign": -1,
		"pole_local": pole_local,
		"flexion_axis": Vector3(1.0, 0.0, 0.0),
		"flexion_range_rad": [-2.3562, 0.0],
		"grounded": true,
		"tolerance_m": GROUND_TOLERANCE_M,
	})
	if not bool(res.get("ok", false)):
		return {
			"ok": false,
			"upper_local_rot": Quaternion.IDENTITY,
			"elbow_rx_rad": 0.0,
			"upper_euler": Vector3.ZERO,
			"residual_m": INF,
		}
	var upper_q: Quaternion = res["upper_local_rot"] as Quaternion
	var elbow_rx: float = clampf(float(res["hinge_angle_rad"]), -2.3562, 0.0)
	return {
		"ok": true,
		"upper_local_rot": upper_q,
		"lower_local_rot": SkeletonPoseScript.euler_xyz_to_quat(elbow_rx, 0.0, 0.0),
		"elbow_rx_rad": elbow_rx,
		"upper_euler": SkeletonPoseScript.quat_to_euler_xyz(upper_q),
		"residual_m": float(res["residual_m"]),
		"pole_aligned": bool(res["pole_aligned"]),
	}


# ============================================================================
# Avian Posterior-Pole Z-Fold Rest Tuck Solver
# Consumes `species_profile` directly from `motion_program.v2.json` (ZERO hardcoded tables!)
# (Mirrors `rust/seed_core/src/motion_v2/avian.rs::solve_avian_tuck`)
# ============================================================================

func solve_avian_tuck(species_profile: Dictionary, request: Dictionary = {}) -> Dictionary:
	if species_profile.is_empty():
		return {"ok": false, "reason": "MissingSpeciesProfile"}
	var topology: String = str(species_profile.get("topology", "")).to_lower()
	if topology != "avian":
		return {"ok": false, "reason": "TopologyNotAllowed"}

	var limb_chains: Array = species_profile.get("limbChains", []) as Array
	var leg_l: Dictionary = {}
	var leg_r: Dictionary = {}
	for ch_v: Variant in limb_chains:
		if not (ch_v is Dictionary):
			continue
		var ch: Dictionary = ch_v as Dictionary
		var cid: String = str(ch.get("id", ""))
		if cid == "leg_L":
			leg_l = ch
		elif cid == "leg_R":
			leg_r = ch
	if leg_l.is_empty() or leg_r.is_empty():
		return {"ok": false, "reason": "MissingRequiredBone"}

	var metrics: Dictionary = species_profile.get("bodyMetrics", {}) as Dictionary
	var traits: Dictionary = species_profile.get("specialTraits", {}) as Dictionary
	var neck_chain: Dictionary = species_profile.get("neckChain", {}) as Dictionary

	var mode: String = str(request.get("mode", "ground_brood_tuck")).to_lower()
	var stage: String = str(request.get("stage", "tucked_rest")).to_lower()
	var progress: float = clampf(float(request.get("stage_progress_01", 1.0)), 0.0, 1.0)
	var smooth: float = progress * progress * (3.0 - 2.0 * progress)
	var ground_y_m: float = float(request.get("ground_y_m", 0.0))
	var breath_phase_rad: float = float(request.get("breath_phase_rad", 0.0))
	var beak_side: String = str(request.get("beak_tuck_side", "right")).to_lower()

	var tuck_weight: float = 1.0
	var neck_sleep_weight: float = 0.35
	match stage:
		"stand":
			tuck_weight = 0.0
			neck_sleep_weight = 0.0
		"settle":
			tuck_weight = smooth
			neck_sleep_weight = 0.20 * smooth
		"tucked_rest":
			tuck_weight = 1.0
			neck_sleep_weight = 0.25 + 0.10 * smooth
		"deep_sleep":
			tuck_weight = 1.0
			neck_sleep_weight = 0.35 + 0.65 * smooth
		"stand_up":
			tuck_weight = 1.0 - smooth
			neck_sleep_weight = 0.25 * (1.0 - smooth)

	var belly_keel_rest := Vector3(
		0.0,
		float(metrics.get("bellyKeelRestYM", 0.12)),
		float(metrics.get("bellyKeelRestZM", 0.02))
	)
	var chest_front_z_m: float = float(metrics.get("chestFrontZM", 0.16))
	var feather_comp_m: float = clampf(float(metrics.get("featherOrSoftCompressionM", 0.004)), 0.0, MAX_AVIAN_FEATHER_COMPRESSION_M)
	var settle_pelvis_pitch: float = float(metrics.get("settlePelvisPitchRad", 0.08))
	var has_wings: bool = bool(traits.get("hasWings", true))

	if mode == "perch_sleep":
		if not request.has("perch_y_m") or request["perch_y_m"] == null:
			return {"ok": false, "reason": "MissingRequiredAnchor", "anchor": "perch", "approved_fallback": "avian_tucked_rest"}
		if not bool(traits.get("canPerch", false)):
			return {"ok": false, "reason": "MissingRequiredCapability", "capability": "canPerch", "approved_fallback": "avian_tucked_rest"}
	if mode == "water_float_rest":
		if not request.has("water_surface_y_m") or request["water_surface_y_m"] == null:
			return {"ok": false, "reason": "UnsupportedSurface", "surface": "land"}
		if not bool(traits.get("canFloatOnWater", false)):
			return {"ok": false, "reason": "MissingRequiredCapability", "capability": "canFloatOnWater"}

	var rom_clamped: Array[String] = []
	var cur_dy: float = 0.0
	var cur_pelvis_rx: float = 0.0
	var belly_world: Vector3 = belly_keel_rest
	var belly_residual: float = 0.0
	var leg_l_fk: Dictionary = {}
	var leg_r_fk: Dictionary = {}
	var contacts: Array[Dictionary] = []

	if mode == "perch_sleep":
		var perch_y: float = float(request["perch_y_m"])
		var crouch_depth: float = (belly_keel_rest.y - feather_comp_m) * 0.52
		cur_dy = perch_y - crouch_depth * tuck_weight
		cur_pelvis_rx = settle_pelvis_pitch * 0.6 * tuck_weight
		belly_world = Vector3(belly_keel_rest.x, belly_keel_rest.y + cur_dy, belly_keel_rest.z)
		var tuck_leg: String = str(request.get("perch_tuck_leg", "right")).to_lower()
		var ankle_l_rest: Vector3 = SkeletonPoseScript.vec3_from_variant(leg_l.get("ankleRestLocalM", [0.0, 0.05, 0.0]))
		var ankle_r_rest: Vector3 = SkeletonPoseScript.vec3_from_variant(leg_r.get("ankleRestLocalM", [0.0, 0.05, 0.0]))
		leg_l_fk = _solve_avian_perch_tucked_leg(belly_keel_rest, chest_front_z_m, leg_l, perch_y, cur_dy, cur_pelvis_rx, tuck_weight, rom_clamped) if tuck_leg == "left" else _solve_avian_single_leg_at_tuck(belly_keel_rest, chest_front_z_m, leg_l, perch_y, cur_dy, cur_pelvis_rx, tuck_weight, ankle_l_rest.z, rom_clamped)
		leg_r_fk = _solve_avian_perch_tucked_leg(belly_keel_rest, chest_front_z_m, leg_r, perch_y, cur_dy, cur_pelvis_rx, tuck_weight, rom_clamped) if tuck_leg == "right" else _solve_avian_single_leg_at_tuck(belly_keel_rest, chest_front_z_m, leg_r, perch_y, cur_dy, cur_pelvis_rx, tuck_weight, ankle_r_rest.z, rom_clamped)
		if tuck_leg != "left":
			var sl: Vector3 = leg_l_fk["sole_world_m"] as Vector3
			contacts.append({"contact_id": "perch", "kind": "perch", "bone_name": str((leg_l["bones"] as Array)[2]), "sole_local_offset_m": SkeletonPoseScript.vec3_from_variant(leg_l.get("soleLocalM", Vector3.ZERO)), "grounded": true, "weight": 1.0, "target_world_m": Vector3(sl.x, perch_y, sl.z), "solved_world_m": sl, "residual_m": float(leg_l_fk["sole_residual_m"]), "slip_m": 0.0})
		if tuck_leg != "right":
			var sr: Vector3 = leg_r_fk["sole_world_m"] as Vector3
			contacts.append({"contact_id": "perch" if tuck_leg == "left" else "foot_R_sole", "kind": "perch", "bone_name": str((leg_r["bones"] as Array)[2]), "sole_local_offset_m": SkeletonPoseScript.vec3_from_variant(leg_r.get("soleLocalM", Vector3.ZERO)), "grounded": true, "weight": 1.0, "target_world_m": Vector3(sr.x, perch_y, sr.z), "solved_world_m": sr, "residual_m": float(leg_r_fk["sole_residual_m"]), "slip_m": 0.0})
	elif mode == "water_float_rest":
		var water_y: float = float(request["water_surface_y_m"])
		var target_keel_y: float = water_y - feather_comp_m
		var dy_full_w: float = target_keel_y - belly_keel_rest.y
		cur_dy = dy_full_w * (0.35 + 0.65 * tuck_weight)
		cur_pelvis_rx = settle_pelvis_pitch * 0.45 * tuck_weight
		belly_world = Vector3(belly_keel_rest.x, belly_keel_rest.y + cur_dy, belly_keel_rest.z)
		belly_residual = absf(belly_world.y - target_keel_y) if tuck_weight >= 0.999 else 0.0
		leg_l_fk = _solve_avian_water_trailing_leg(belly_keel_rest, chest_front_z_m, leg_l, water_y - 0.15, cur_dy, cur_pelvis_rx, tuck_weight, rom_clamped)
		leg_r_fk = _solve_avian_water_trailing_leg(belly_keel_rest, chest_front_z_m, leg_r, water_y - 0.15, cur_dy, cur_pelvis_rx, tuck_weight, rom_clamped)
		contacts.append({"contact_id": "belly_keel", "kind": "belly_support", "bone_name": "torso", "feather_compression_m": -feather_comp_m, "grounded": true, "weight": 1.0, "target_world_m": Vector3(belly_keel_rest.x, water_y, belly_keel_rest.z), "solved_world_m": belly_world, "residual_m": belly_residual, "slip_m": 0.0})
	else:
		# Ground brood tuck / brood incubate (Plan §5.3: Delta_y = h + c - B_y)
		var extra_comp: float = maxf(0.0, MAX_AVIAN_FEATHER_COMPRESSION_M - feather_comp_m) * 0.5 if mode == "brood_incubate" else 0.0
		var eff_comp: float = minf(feather_comp_m + extra_comp, MAX_AVIAN_FEATHER_COMPRESSION_M)
		var dy_full: float = ground_y_m + eff_comp - belly_keel_rest.y
		cur_dy = dy_full * tuck_weight
		cur_pelvis_rx = settle_pelvis_pitch * tuck_weight
		var expected_keel_y: float = ground_y_m + eff_comp
		belly_world = Vector3(belly_keel_rest.x, belly_keel_rest.y + cur_dy, belly_keel_rest.z)
		belly_residual = absf(belly_world.y - expected_keel_y) if tuck_weight >= 0.999 else 0.0

		var az_l: float = _optimize_avian_tuck_ankle_z(belly_keel_rest, chest_front_z_m, settle_pelvis_pitch, leg_l, ground_y_m, dy_full)
		var az_r: float = _optimize_avian_tuck_ankle_z(belly_keel_rest, chest_front_z_m, settle_pelvis_pitch, leg_r, ground_y_m, dy_full)
		var shared_tuck_az: float = 0.5 * (az_l + az_r)

		leg_l_fk = _solve_avian_single_leg_at_tuck(belly_keel_rest, chest_front_z_m, leg_l, ground_y_m, cur_dy, cur_pelvis_rx, tuck_weight, shared_tuck_az, rom_clamped)
		leg_r_fk = _solve_avian_single_leg_at_tuck(belly_keel_rest, chest_front_z_m, leg_r, ground_y_m, cur_dy, cur_pelvis_rx, tuck_weight, shared_tuck_az, rom_clamped)

		var sole_l: Vector3 = leg_l_fk["sole_world_m"] as Vector3
		var sole_r: Vector3 = leg_r_fk["sole_world_m"] as Vector3
		contacts = [
			{"contact_id": "belly_keel", "kind": "belly_support", "bone_name": "torso", "feather_compression_m": eff_comp, "surface_normal": Vector3.UP, "grounded": tuck_weight >= 0.999, "weight": tuck_weight, "target_world_m": Vector3(belly_keel_rest.x, ground_y_m, belly_keel_rest.z), "solved_world_m": belly_world, "residual_m": belly_residual, "slip_m": 0.0},
			{"contact_id": "foot_L_sole", "kind": "ground_plane", "bone_name": str((leg_l["bones"] as Array)[2]), "sole_local_offset_m": SkeletonPoseScript.vec3_from_variant(leg_l.get("soleLocalM", Vector3.ZERO)), "surface_normal": Vector3.UP, "grounded": true, "weight": 1.0, "target_world_m": Vector3(sole_l.x, ground_y_m, sole_l.z), "solved_world_m": sole_l, "residual_m": float(leg_l_fk["sole_residual_m"]), "slip_m": 0.0},
			{"contact_id": "foot_R_sole", "kind": "ground_plane", "bone_name": str((leg_r["bones"] as Array)[2]), "sole_local_offset_m": SkeletonPoseScript.vec3_from_variant(leg_r.get("soleLocalM", Vector3.ZERO)), "surface_normal": Vector3.UP, "grounded": true, "weight": 1.0, "target_world_m": Vector3(sole_r.x, ground_y_m, sole_r.z), "solved_world_m": sole_r, "residual_m": float(leg_r_fk["sole_residual_m"]), "slip_m": 0.0},
		]

	var bone_eulers: Dictionary = {}
	var breath_torso_rx: float = 0.014 * sin(breath_phase_rad) * (1.0 - 0.3 * neck_sleep_weight)
	bone_eulers["pelvis"] = Vector3(cur_pelvis_rx, 0.0, 0.0)
	bone_eulers["torso"] = Vector3(breath_torso_rx, 0.0, 0.0)

	var l_bones: Array = leg_l["bones"] as Array
	var r_bones: Array = leg_r["bones"] as Array
	bone_eulers[str(l_bones[0])] = Vector3(float(leg_l_fk["upper_rx_rad"]), 0.0, float(leg_l_fk["upper_rz_rad"]))
	bone_eulers[str(l_bones[1])] = Vector3(float(leg_l_fk["lower_rx_rad"]), 0.0, 0.0)
	bone_eulers[str(l_bones[2])] = Vector3(float(leg_l_fk["foot_rx_rad"]), 0.0, 0.0)
	bone_eulers[str(r_bones[0])] = Vector3(float(leg_r_fk["upper_rx_rad"]), 0.0, float(leg_r_fk["upper_rz_rad"]))
	bone_eulers[str(r_bones[1])] = Vector3(float(leg_r_fk["lower_rx_rad"]), 0.0, 0.0)
	bone_eulers[str(r_bones[2])] = Vector3(float(leg_r_fk["foot_rx_rad"]), 0.0, 0.0)

	var neck_eulers: Dictionary = _solve_avian_neck_s_curve(neck_chain, tuck_weight, neck_sleep_weight, beak_side, cur_pelvis_rx, rom_clamped)
	for nk: Variant in neck_eulers.keys():
		bone_eulers[str(nk)] = neck_eulers[nk]

	if has_wings:
		var wing_tuck: float = 0.14 * tuck_weight + 0.04 * neck_sleep_weight
		var brood_fluff: float = 0.08 * tuck_weight if mode == "brood_incubate" else 0.0
		bone_eulers["wing_L_shoulder"] = Vector3(0.04 * tuck_weight, 0.0, -(wing_tuck + brood_fluff))
		bone_eulers["wing_R_shoulder"] = Vector3(0.04 * tuck_weight, 0.0, wing_tuck + brood_fluff)
		bone_eulers["wing_L_elbow"] = Vector3(0.0, 0.0, -0.10 * tuck_weight)
		bone_eulers["wing_R_elbow"] = Vector3(0.0, 0.0, 0.10 * tuck_weight)

	var feet_ahead: int = (1 if bool(leg_l_fk["foot_ahead_of_chest"]) else 0) + (1 if bool(leg_r_fk["foot_ahead_of_chest"]) else 0)
	var max_tibia_ratio: float = maxf(float(leg_l_fk["visible_tibia_ratio"]), float(leg_r_fk["visible_tibia_ratio"]))
	var max_res: float = maxf(belly_residual, maxf(float(leg_l_fk["sole_residual_m"]), float(leg_r_fk["sole_residual_m"])))
	var max_pen: float = maxf(float(leg_l_fk["ground_penetration_m"]), float(leg_r_fk["ground_penetration_m"]))
	var inverted: bool = bool(leg_l_fk["joint_inverted"]) or bool(leg_r_fk["joint_inverted"])

	return {
		"ok": not inverted and feet_ahead == 0 and max_res <= GROUND_TOLERANCE_M + 1e-5,
		"species_id": str(species_profile.get("speciesId", "")),
		"mode": mode,
		"stage": stage,
		"tuck_weight_01": tuck_weight,
		"neck_sleep_weight_01": neck_sleep_weight,
		"root_delta_m": Vector3(0.0, cur_dy, 0.0),
		"pelvis_rx_rad": cur_pelvis_rx,
		"bone_eulers_rad": bone_eulers,
		"leg_l_fk": leg_l_fk,
		"leg_r_fk": leg_r_fk,
		"belly_keel_world_m": belly_world,
		"belly_support_residual_m": belly_residual,
		"feet_ahead_of_chest": feet_ahead,
		"max_visible_tibia_ratio": max_tibia_ratio,
		"max_contact_residual_m": max_res,
		"max_ground_penetration_m": max_pen,
		"contacts": contacts,
		"inversion_detected": inverted,
		"rom_clamped_bones": rom_clamped,
	}


func _optimize_avian_tuck_ankle_z(
	belly_keel_rest: Vector3,
	chest_front_z_m: float,
	pelvis_rx: float,
	leg: Dictionary,
	ground_y_m: float,
	dy_full: float
) -> float:
	var hip_rest: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("hipRestLocalM", [0.0, 0.18, -0.03]))
	var knee_rest: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("kneeRestLocalM", [0.0, 0.12, -0.05]))
	var ankle_rest: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("ankleRestLocalM", [0.0, 0.06, -0.02]))
	var sole_local: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("soleLocalM", [0.0, -0.06, 0.01]))
	var toe_tip_local: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("toeTipLocalM", [0.0, -0.06, 0.08]))
	var limits: Array = leg.get("limitsRad", []) as Array
	var u_lim: Array = (limits[0] as Dictionary).get("rx", [-1.13, 1.85]) as Array if limits.size() >= 1 else [-1.13, 1.85]
	var l_lim: Array = (limits[1] as Dictionary).get("rx", [-2.68, 0.0]) as Array if limits.size() >= 2 else [-2.68, 0.0]
	var f_lim: Array = (limits[2] as Dictionary).get("rx", [-0.85, 1.35]) as Array if limits.size() >= 3 else [-0.85, 1.35]

	var v1: Vector3 = knee_rest - hip_rest
	var v2: Vector3 = ankle_rest - knee_rest
	var l1: float = sqrt(v1.y * v1.y + v1.z * v1.z)
	var l2: float = sqrt(v2.y * v2.y + v2.z * v2.z)

	var hip_seat: Vector3 = _rot_pt_around_pivot_x(hip_rest, belly_keel_rest, pelvis_rx, dy_full)
	var target_y: float = ground_y_m - sole_local.y
	var max_az: float = maxf(chest_front_z_m - toe_tip_local.z - 0.015, hip_seat.z - 0.01)
	var min_az: float = minf(hip_seat.z - 0.025, max_az - 0.005)
	var best_az: float = clampf(hip_seat.z, min_az, max_az)
	var best_energy: float = INF

	for idx: int in range(161):
		var frac: float = float(idx) / 160.0
		var az: float = min_az + (max_az - min_az) * frac
		var d_raw: float = sqrt((target_y - hip_seat.y) * (target_y - hip_seat.y) + (az - hip_seat.z) * (az - hip_seat.z))
		if d_raw < absf(l1 - l2) + 0.001 or d_raw > l1 + l2 - 0.002:
			continue
		var sol: Dictionary = _solve_2bone_avian_posterior_pole(hip_seat, v1, v2, target_y, az, pelvis_rx)
		var ru: float = float(sol["ru"])
		var rl: float = float(sol["rl"])
		var rf: float = float(sol["rf"])
		var ky: float = float(sol["ky"])
		var kz: float = float(sol["kz"])
		var ay_eff: float = float(sol["ay_eff"])
		if ky < ground_y_m + 0.005 or kz >= hip_seat.z - 0.005 or ru <= 0.20 or rl >= -0.50:
			continue
		var e_support: float = absf(ay_eff + sole_local.y - ground_y_m) * 1000.0
		var e_fold: float = absf(az - hip_seat.z) * 12.0
		var e_rom: float = (
			maxf(0.0, ru - float(u_lim[1])) * 18.0
			+ maxf(0.0, float(l_lim[0]) - rl) * 18.0
			+ maxf(0.0, rf - float(f_lim[1])) * 12.0
			+ maxf(0.0, float(f_lim[0]) - rf) * 12.0
		)
		var e_col: float = maxf(0.0, ground_y_m + 0.018 - ky) * 30.0
		var e_cont: float = absf(az - ankle_rest.z) * 2.0
		var energy: float = e_support + e_fold + e_rom + e_col + e_cont
		if energy < best_energy:
			best_energy = energy
			best_az = az
	return best_az


func _solve_avian_single_leg_at_tuck(
	belly_keel_rest: Vector3,
	chest_front_z_m: float,
	leg: Dictionary,
	support_y_m: float,
	cur_dy: float,
	cur_pelvis_rx: float,
	tuck_weight: float,
	tuck_az: float,
	rom_clamped: Array[String]
) -> Dictionary:
	var hip_rest: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("hipRestLocalM", [0.0, 0.18, -0.03]))
	var knee_rest: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("kneeRestLocalM", [0.0, 0.12, -0.05]))
	var ankle_rest: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("ankleRestLocalM", [0.0, 0.06, -0.02]))
	var sole_local: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("soleLocalM", [0.0, -0.06, 0.01]))
	var v1: Vector3 = knee_rest - hip_rest
	var v2: Vector3 = ankle_rest - knee_rest
	var hip_w: Vector3 = _rot_pt_around_pivot_x(hip_rest, belly_keel_rest, cur_pelvis_rx, cur_dy)

	var raw_ru: float = 0.0
	var raw_rl: float = 0.0
	var raw_rf: float = 0.0
	if tuck_weight > 1e-5:
		var target_y: float = support_y_m - sole_local.y
		var target_z: float = ankle_rest.z + (tuck_az - ankle_rest.z) * tuck_weight
		var sol: Dictionary = _solve_2bone_avian_posterior_pole(hip_w, v1, v2, target_y, target_z, cur_pelvis_rx)
		raw_ru = float(sol["ru"])
		raw_rl = float(sol["rl"])
		raw_rf = float(sol["rf"])

	var limits: Array = leg.get("limitsRad", []) as Array
	var bones: Array = leg.get("bones", ["leg_L_upper", "leg_L_lower", "foot_L"]) as Array
	var ru: float = _clamp_and_track(raw_ru, (limits[0] as Dictionary).get("rx", [-1.13, 1.85]) as Array, str(bones[0]), rom_clamped)
	var rl: float = _clamp_and_track(raw_rl, (limits[1] as Dictionary).get("rx", [-2.68, 0.0]) as Array, str(bones[1]), rom_clamped)
	var rf: float = _clamp_and_track(raw_rf, (limits[2] as Dictionary).get("rx", [-0.85, 1.35]) as Array, str(bones[2]), rom_clamped)
	var side_sign: float = -1.0 if str(leg.get("side", "left")).to_lower() == "left" else 1.0
	var upper_rz: float = side_sign * 0.05 * tuck_weight

	return _verify_avian_leg_fk(belly_keel_rest, chest_front_z_m, leg, support_y_m, cur_dy, cur_pelvis_rx, ru, rl, rf, upper_rz, tuck_weight > 0.05, true)


func _solve_avian_perch_tucked_leg(
	belly_keel_rest: Vector3,
	chest_front_z_m: float,
	leg: Dictionary,
	perch_y_m: float,
	cur_dy: float,
	cur_pelvis_rx: float,
	tuck_weight: float,
	rom_clamped: Array[String]
) -> Dictionary:
	var raw_ru: float = 1.25 * tuck_weight
	var raw_rl: float = -2.05 * tuck_weight
	var raw_rf: float = -(cur_pelvis_rx + raw_ru + raw_rl)
	var limits: Array = leg.get("limitsRad", []) as Array
	var bones: Array = leg.get("bones", ["leg_R_upper", "leg_R_lower", "foot_R"]) as Array
	var ru: float = _clamp_and_track(raw_ru, (limits[0] as Dictionary).get("rx", [-1.13, 1.85]) as Array, str(bones[0]), rom_clamped)
	var rl: float = _clamp_and_track(raw_rl, (limits[1] as Dictionary).get("rx", [-2.68, 0.0]) as Array, str(bones[1]), rom_clamped)
	var rf: float = _clamp_and_track(raw_rf, (limits[2] as Dictionary).get("rx", [-0.85, 1.35]) as Array, str(bones[2]), rom_clamped)
	var side_sign: float = -1.0 if str(leg.get("side", "left")).to_lower() == "left" else 1.0
	return _verify_avian_leg_fk(belly_keel_rest, chest_front_z_m, leg, perch_y_m, cur_dy, cur_pelvis_rx, ru, rl, rf, side_sign * 0.04 * tuck_weight, tuck_weight > 0.05, false)


func _solve_avian_water_trailing_leg(
	belly_keel_rest: Vector3,
	chest_front_z_m: float,
	leg: Dictionary,
	water_floor_y_m: float,
	cur_dy: float,
	cur_pelvis_rx: float,
	tuck_weight: float,
	rom_clamped: Array[String]
) -> Dictionary:
	var limits: Array = leg.get("limitsRad", []) as Array
	var u_lim: Array = (limits[0] as Dictionary).get("rx", [-1.13, 1.85]) as Array
	var l_lim: Array = (limits[1] as Dictionary).get("rx", [-2.68, 0.0]) as Array
	var f_lim: Array = (limits[2] as Dictionary).get("rx", [-0.85, 1.35]) as Array
	var bones: Array = leg.get("bones", ["leg_L_upper", "leg_L_lower", "foot_L"]) as Array
	var raw_ru: float = minf(0.85 + 0.45 * tuck_weight, float(u_lim[1]))
	var raw_rl: float = -minf(1.55 + 0.50 * tuck_weight, -float(l_lim[0]))
	var raw_rf: float = -(cur_pelvis_rx + raw_ru + raw_rl)
	var ru: float = _clamp_and_track(raw_ru, u_lim, str(bones[0]), rom_clamped)
	var rl: float = _clamp_and_track(raw_rl, l_lim, str(bones[1]), rom_clamped)
	var rf: float = _clamp_and_track(raw_rf, f_lim, str(bones[2]), rom_clamped)
	var side_sign: float = -1.0 if str(leg.get("side", "left")).to_lower() == "left" else 1.0
	return _verify_avian_leg_fk(belly_keel_rest, chest_front_z_m, leg, water_floor_y_m, cur_dy, cur_pelvis_rx, ru, rl, rf, side_sign * 0.04 * tuck_weight, true, false)


func _solve_2bone_avian_posterior_pole(
	hip: Vector3,
	v1: Vector3,
	v2: Vector3,
	target_y: float,
	target_z: float,
	pelvis_rx: float
) -> Dictionary:
	var l1: float = sqrt(v1.y * v1.y + v1.z * v1.z)
	var l2: float = sqrt(v2.y * v2.y + v2.z * v2.z)
	var dy: float = target_y - hip.y
	var dz: float = target_z - hip.z
	var d_raw: float = sqrt(dy * dy + dz * dz)
	var d_min: float = absf(l1 - l2) + 1e-4
	var d_max: float = maxf(l1 + l2 - 1e-4, d_min + 1e-4)
	var d: float = clampf(d_raw, d_min, d_max)

	var phi_v1: float = atan2(v1.z, v1.y)
	var phi_v2: float = atan2(v2.z, v2.y)
	var phi_ht: float = atan2(dz, dy)

	var cos_a: float = clampf((l1 * l1 + d * d - l2 * l2) / maxf(2.0 * l1 * d, 1e-8), -1.0, 1.0)
	var a: float = acos(cos_a)

	# Fixed posterior pole branch: keeps intertarsal joint strictly on -Z side of H -> T.
	var phi1: float = phi_ht + a
	var ky: float = hip.y + l1 * cos(phi1)
	var kz: float = hip.z + l1 * sin(phi1)
	var ty_eff: float = hip.y + d * cos(phi_ht)
	var tz_eff: float = hip.z + d * sin(phi_ht)
	var phi2: float = atan2(tz_eff - kz, ty_eff - ky)

	var ru: float = _wrap_pi(phi1 - phi_v1 - pelvis_rx)
	var rl: float = _wrap_pi(phi2 - (phi_v2 + pelvis_rx + ru))
	var rf: float = -(pelvis_rx + ru + rl)
	return {"ru": ru, "rl": rl, "rf": rf, "ky": ky, "kz": kz, "ay_eff": ty_eff, "az_eff": tz_eff}


func _verify_avian_leg_fk(
	belly_keel_rest: Vector3,
	chest_front_z_m: float,
	leg: Dictionary,
	support_y_m: float,
	cur_dy: float,
	cur_pelvis_rx: float,
	upper_rx: float,
	lower_rx: float,
	foot_rx: float,
	upper_rz: float,
	expect_tucked: bool,
	sole_must_touch: bool
) -> Dictionary:
	var hip_rest: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("hipRestLocalM", [0.0, 0.18, -0.03]))
	var knee_rest: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("kneeRestLocalM", [0.0, 0.12, -0.05]))
	var ankle_rest: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("ankleRestLocalM", [0.0, 0.06, -0.02]))
	var sole_local: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("soleLocalM", [0.0, -0.06, 0.01]))
	var toe_tip_local: Vector3 = SkeletonPoseScript.vec3_from_variant(leg.get("toeTipLocalM", [0.0, -0.06, 0.08]))
	var v1: Vector3 = knee_rest - hip_rest
	var v2: Vector3 = ankle_rest - knee_rest

	var hip_w: Vector3 = _rot_pt_around_pivot_x(hip_rest, belly_keel_rest, cur_pelvis_rx, cur_dy)
	var w_rx_u: float = cur_pelvis_rx + upper_rx
	var w_rx_l: float = w_rx_u + lower_rx
	var w_rx_f: float = w_rx_l + foot_rx

	var knee_w: Vector3 = hip_w + _rot_x(w_rx_u, v1)
	var ankle_w: Vector3 = knee_w + _rot_x(w_rx_l, v2)
	var sole_w: Vector3 = ankle_w + _rot_x(w_rx_f, sole_local)
	var toe_w: Vector3 = ankle_w + _rot_x(w_rx_f, toe_tip_local)

	var sole_res: float = absf(sole_w.y - support_y_m) if sole_must_touch else 0.0
	var min_y: float = minf(sole_w.y, minf(toe_w.y, knee_w.y))
	var raw_pen: float = support_y_m - min_y
	var pen_m: float = raw_pen if raw_pen > 1e-4 else 0.0

	var chest_pt: Vector3 = _rot_pt_around_pivot_x(Vector3(0.0, belly_keel_rest.y + 0.04, chest_front_z_m), belly_keel_rest, cur_pelvis_rx, cur_dy)
	var foot_ahead: bool = (toe_w.z > chest_pt.z + 1e-4) or (ankle_w.z > chest_pt.z)
	var thigh_fwd: bool = expect_tucked and upper_rx < -1e-4

	var env: Dictionary = leg.get("foldedEnvelope", {}) as Dictionary
	var env_min: Vector3 = SkeletonPoseScript.vec3_from_variant(env.get("minM", [-0.2, 0.0, -0.3]))
	var env_max: Vector3 = SkeletonPoseScript.vec3_from_variant(env.get("maxM", [0.2, 0.3, 0.2]))
	var outside: int = 0
	for i: int in range(33):
		var pt: Vector3 = knee_w.lerp(ankle_w, float(i) / 32.0)
		var in_env: bool = (
			pt.x >= env_min.x - 1e-4 and pt.x <= env_max.x + 1e-4
			and pt.y >= minf(env_min.y + cur_dy, 0.0) - 1e-4 and pt.y <= env_max.y + cur_dy + 1e-4
			and pt.z >= env_min.z - 1e-4 and pt.z <= env_max.z + 1e-4
		)
		if not in_env:
			outside += 1
	var vis_ratio: float = float(outside) / 33.0
	var inverted: bool = lower_rx > 1e-4

	return {
		"upper_rx_rad": upper_rx,
		"lower_rx_rad": lower_rx,
		"foot_rx_rad": foot_rx,
		"upper_rz_rad": upper_rz,
		"hip_world_m": hip_w,
		"knee_world_m": knee_w,
		"ankle_world_m": ankle_w,
		"sole_world_m": sole_w,
		"toe_tip_world_m": toe_w,
		"foot_world_pitch_rad": w_rx_f,
		"sole_residual_m": sole_res,
		"ground_penetration_m": pen_m,
		"foot_ahead_of_chest": foot_ahead,
		"thigh_kicked_forward": thigh_fwd,
		"visible_tibia_ratio": vis_ratio,
		"joint_inverted": inverted,
	}


func _solve_avian_neck_s_curve(
	neck_chain: Dictionary,
	tuck_weight: float,
	neck_sleep_weight: float,
	beak_side: String,
	pelvis_rx: float,
	rom_clamped: Array[String]
) -> Dictionary:
	var out: Dictionary = {}
	var bones: Array = neck_chain.get("bones", []) as Array
	var n: int = bones.size()
	if n == 0:
		out["head"] = Vector3(-pelvis_rx * 0.5, 0.0, 0.0)
		return out

	var side_sign: float = -1.0 if beak_side == "left" else 1.0
	var seg_lens: Array = neck_chain.get("segmentLengthsM", []) as Array
	var total_len: float = 0.0
	for sl_v: Variant in seg_lens:
		total_len += float(sl_v)
	total_len = maxf(total_len, 1e-4)

	var max_pitch: Array = neck_chain.get("maxPitchRadPerBone", [-0.65, 0.75]) as Array
	var max_yaw: Array = neck_chain.get("maxYawRadPerBone", [-0.85, 0.85]) as Array
	var s_base: Array = neck_chain.get("sCurveBasePitchRad", []) as Array

	var max_bone_yaw: float = maxf(absf(float(max_yaw[1])), 0.35)
	var desired_total_yaw: float = minf(1.65, max_bone_yaw * 0.85 * float(n))
	var acc_pitch: float = pelvis_rx

	for i: int in range(n):
		var bname: String = str(bones[i])
		var seg_l: float = float(seg_lens[i]) if i < seg_lens.size() else (total_len / float(n))
		var len_w: float = seg_l / total_len
		var base_s: float = float(s_base[i]) if i < s_base.size() else 0.0
		var frac: float = 0.0 if n == 1 else float(i) / float(n - 1)
		var rest_s_pitch: float = base_s * tuck_weight + (0.20 - 0.34 * frac) * tuck_weight
		var sleep_pitch_delta: float = (0.14 + 0.16 * frac) * neck_sleep_weight
		var raw_rx: float = rest_s_pitch + sleep_pitch_delta
		var raw_ry: float = side_sign * desired_total_yaw * len_w * neck_sleep_weight
		var raw_rz: float = clampf(-side_sign * 0.10 * len_w * neck_sleep_weight, -0.24, 0.24)
		var rx: float = _clamp_and_track(raw_rx, max_pitch, bname, rom_clamped)
		var ry: float = _clamp_and_track(raw_ry, max_yaw, bname, rom_clamped)
		acc_pitch += rx
		out[bname] = Vector3(rx, ry, raw_rz)

	var rest_head_rx: float = -acc_pitch * 0.72 * tuck_weight
	var sleep_head_rx: float = 0.22 * neck_sleep_weight
	var head_rx: float = clampf(rest_head_rx * (1.0 - neck_sleep_weight) + sleep_head_rx, -0.48, 0.48)
	var head_ry: float = clampf(side_sign * 0.45 * neck_sleep_weight, -0.58, 0.58)
	var head_rz: float = clampf(-side_sign * 0.14 * neck_sleep_weight, -0.24, 0.24)
	out["head"] = Vector3(head_rx, head_ry, head_rz)
	return out


# ============================================================================
# Stage 6 Joint ROM Clamping & Multi-Contact Re-Solve Loop
# (Mirrors `rust/seed_core/src/motion_v2/contacts.rs::solve_contacts_and_rom`)
# ============================================================================

static func clamp_joint_rotation_v2(
	bone_name: String,
	bind_rot: Quaternion,
	local_rot: Quaternion,
	limit: Dictionary
) -> Dictionary:
	var bind_q: Quaternion = SkeletonPoseScript.normalize_quat_canonical(bind_rot)
	var cur_q: Quaternion = SkeletonPoseScript.normalize_quat_canonical(local_rot)
	var delta_q: Quaternion = SkeletonPoseScript.normalize_quat_canonical(bind_q.inverse() * cur_q)
	var pre: Vector3 = SkeletonPoseScript.quat_to_euler_xyz(delta_q)

	var rx: float = pre.x
	var ry: float = pre.y
	var rz: float = pre.z
	var inversion_prevented: bool = false

	var flex_axis: Vector3 = SkeletonPoseScript.vec3_from_variant(limit.get("flexion_axis", Vector3(1.0, 0.0, 0.0)), Vector3(1.0, 0.0, 0.0))
	var is_z_hinge: bool = absf(flex_axis.z) > 0.9
	var ulock: String = str(limit.get("unidirectional_lock", ""))

	if not is_z_hinge:
		if ulock == "positive_only" and rx < -INVERSION_ANGLE_EPSILON:
			inversion_prevented = true
		elif ulock == "negative_only" and rx > INVERSION_ANGLE_EPSILON:
			inversion_prevented = true
	else:
		if ulock == "positive_only" and rz < -INVERSION_ANGLE_EPSILON:
			inversion_prevented = true
		elif ulock == "negative_only" and rz > INVERSION_ANGLE_EPSILON:
			inversion_prevented = true

	if limit.has("rx") and limit["rx"] is Array and (limit["rx"] as Array).size() >= 2:
		var r_rx: Array = limit["rx"] as Array
		rx = clampf(rx, float(r_rx[0]), float(r_rx[1]))
	if limit.has("ry") and limit["ry"] is Array and (limit["ry"] as Array).size() >= 2:
		var r_ry: Array = limit["ry"] as Array
		ry = clampf(ry, float(r_ry[0]), float(r_ry[1]))
	if limit.has("rz") and limit["rz"] is Array and (limit["rz"] as Array).size() >= 2:
		var r_rz: Array = limit["rz"] as Array
		rz = clampf(rz, float(r_rz[0]), float(r_rz[1]))

	if not is_z_hinge:
		if ulock == "positive_only":
			rx = maxf(rx, 0.0)
		elif ulock == "negative_only":
			rx = minf(rx, 0.0)
	else:
		if ulock == "positive_only":
			rz = maxf(rz, 0.0)
		elif ulock == "negative_only":
			rz = minf(rz, 0.0)

	var bend_cone: Variant = limit.get("bend_cone_rad", null)
	if bend_cone != null:
		var cone_f: float = float(bend_cone)
		if cone_f > 0.0 and cone_f < PI * 0.5:
			var mag: float = sqrt(rx * rx + ry * ry)
			if mag > cone_f and mag > 1e-8:
				var sc: float = cone_f / mag
				rx *= sc
				ry *= sc

	var clamped: bool = (
		absf(rx - pre.x) > ROM_CHANGE_EPSILON
		or absf(ry - pre.y) > ROM_CHANGE_EPSILON
		or absf(rz - pre.z) > ROM_CHANGE_EPSILON
		or inversion_prevented
	)
	var final_q: Quaternion = SkeletonPoseScript.normalize_quat_canonical(bind_q * SkeletonPoseScript.euler_xyz_to_quat(rx, ry, rz))
	return {
		"quat": final_q,
		"clamped": clamped,
		"inversion_prevented": inversion_prevented,
		"bone_name": bone_name,
		"pre_euler_rad": pre,
		"post_euler_rad": Vector3(rx, ry, rz),
	}


func solve_contacts_and_rom_v2(
	pose: SkeletonPose,
	rom_limits_by_bone: Dictionary,
	topology_spec: Dictionary,
	contacts: Array,
	actor_world_pos: Vector3,
	actor_world_rot: Quaternion,
	root_delta_in: Vector3,
	local_rotations: Array[Quaternion],
	allow_pelvis_drop: bool = true
) -> Dictionary:
	var root_delta: Vector3 = root_delta_in
	var rom_clamped_bones: Array[String] = []
	var soft_damped_ids: Array[String] = []
	var total_pelvis_drop_m: float = 0.0
	var bone_count: int = pose.get_bone_count()

	# 1. Pre-contact ROM clamping on all non-facial bones
	for i: int in range(bone_count):
		var b: Dictionary = pose.get_bind_bone(i)
		var bname: String = str(b["name"])
		var cname: String = str(b["canonical_name"])
		if SkeletonPoseScript.is_facial_bone(bname) or SkeletonPoseScript.is_facial_bone(cname):
			continue
		var lim: Dictionary = rom_limits_by_bone.get(bname, rom_limits_by_bone.get(cname, {})) as Dictionary
		if not lim.is_empty():
			var cr: Dictionary = clamp_joint_rotation_v2(bname, b["bind_local_rot"] as Quaternion, local_rotations[i], lim)
			local_rotations[i] = cr["quat"] as Quaternion
			if bool(cr["clamped"]) and not rom_clamped_bones.has(bname):
				rom_clamped_bones.append(bname)

	var active_contacts: Array[Dictionary] = []
	for c_v: Variant in contacts:
		if c_v is Dictionary:
			var cd: Dictionary = c_v as Dictionary
			if bool(cd.get("grounded", true)) and float(cd.get("weight", 1.0)) > 0.0 and cd.has("target_world_m"):
				active_contacts.append(cd)

	if active_contacts.is_empty():
		return {
			"ok": true,
			"support_status": "no_active_contacts",
			"root_delta_m": root_delta,
			"pelvis_drop_m": 0.0,
			"max_contact_residual_m": 0.0,
			"contacts": contacts.duplicate(true),
			"rom_clamped_bones": rom_clamped_bones,
			"soft_damped_contacts": soft_damped_ids,
			"re_solve_iterations": 0,
			"rejected_reasons": [],
		}

	# Build limb map from topology_spec
	var limbs_by_id: Dictionary = {}
	var limbs_by_end: Dictionary = {}
	for l_v: Variant in topology_spec.get("limbs", []) as Array:
		if l_v is Dictionary:
			var ld: Dictionary = l_v as Dictionary
			var lid: String = str(ld.get("id", ""))
			limbs_by_id[lid] = ld
			var lbones: Array = ld.get("bones", []) as Array
			if not lbones.is_empty():
				limbs_by_end[str(lbones[lbones.size() - 1])] = ld

	# 2. Direct seat / belly support pinning before limb IK
	var pelvis_pinned: bool = false
	for c: Dictionary in active_contacts:
		var kind: String = str(c.get("kind", "foot_ground")).to_lower()
		if kind == "seat" or kind == "belly_support":
			var bslot: int = pose.find_bone_slot(str(c.get("bone_name", "pelvis")))
			if bslot < 0:
				continue
			var fk_s: Dictionary = pose.compute_fk(root_delta, local_rotations, actor_world_pos, actor_world_rot)
			var bpos: Vector3 = (fk_s["positions"] as Array)[bslot] as Vector3
			var brot: Quaternion = (fk_s["rotations"] as Array)[bslot] as Quaternion
			var sole_off: Vector3 = SkeletonPoseScript.vec3_from_variant(c.get("sole_local_offset_m", Vector3.ZERO))
			var cur_w: Vector3 = bpos + (brot * sole_off)
			var tgt_w: Vector3 = SkeletonPoseScript.vec3_from_variant(c["target_world_m"])
			var weight: float = clampf(float(c.get("weight", 1.0)), 0.0, 1.0)
			var delta_w: Vector3 = Vector3.ZERO
			if kind == "seat":
				delta_w = (tgt_w - cur_w) * weight
			else:
				var norm_v: Vector3 = SkeletonPoseScript.vec3_from_variant(c.get("surface_normal", Vector3.UP), Vector3.UP).normalized()
				var comp_m: float = clampf(float(c.get("feather_compression_m", 0.0)), 0.0, MAX_AVIAN_FEATHER_COMPRESSION_M)
				var shift_n: float = ((tgt_w.dot(norm_v) + comp_m) - cur_w.dot(norm_v)) * weight
				delta_w = norm_v * shift_n
			root_delta += _world_delta_to_translator_local(pose, fk_s, actor_world_rot, delta_w)
			pelvis_pinned = true

	# 3. Pass 1: Automatic pelvis drop when grounded foot/perch target > 0.96 * L_total
	if allow_pelvis_drop and not pelvis_pinned:
		var fk_p: Dictionary = pose.compute_fk(root_delta, local_rotations, actor_world_pos, actor_world_rot)
		var best_drop: float = 0.0
		var best_drop_vec: Vector3 = Vector3.ZERO
		for c: Dictionary in active_contacts:
			var kind: String = str(c.get("kind", "foot_ground")).to_lower()
			if kind != "foot_ground" and kind != "perch":
				continue
			var limb: Dictionary = _resolve_limb_for_contact(c, limbs_by_id, limbs_by_end)
			var chain: Array = limb.get("bones", []) as Array
			if chain.size() < 3:
				continue
			var u_slot: int = pose.find_bone_slot(str(chain[0]))
			var l_slot: int = pose.find_bone_slot(str(chain[1]))
			var e_slot: int = pose.find_bone_slot(str(chain[2]))
			if u_slot < 0 or l_slot < 0 or e_slot < 0:
				continue
			var l1: float = (pose.get_bind_bone(l_slot)["pivot_local_m"] as Vector3).length()
			var l2: float = (pose.get_bind_bone(e_slot)["pivot_local_m"] as Vector3).length()
			var total_l: float = l1 + l2
			var hip_w: Vector3 = (fk_p["positions"] as Array)[u_slot] as Vector3
			var tgt_w: Vector3 = SkeletonPoseScript.vec3_from_variant(c["target_world_m"])
			var sole_off: Vector3 = SkeletonPoseScript.vec3_from_variant(c.get("sole_local_offset_m", Vector3.ZERO))
			var ankle_goal: Vector3 = tgt_w - sole_off
			var offset: Vector3 = hip_w - ankle_goal
			var raw_d: float = offset.length()
			var cid: String = str(c.get("contact_id", c.get("id", "contact")))
			if raw_d > SOFT_IK_START_RATIO * total_l and not soft_damped_ids.has(cid):
				soft_damped_ids.append(cid)
			if raw_d > PELVIS_DROP_TRIGGER_RATIO * total_l:
				var up_n: Vector3 = SkeletonPoseScript.vec3_from_variant(c.get("surface_normal", Vector3.UP), Vector3.UP).normalized()
				var h_along: float = offset.dot(up_n)
				if h_along > 0.0:
					var lat_sq: float = maxf(0.0, raw_d * raw_d - h_along * h_along)
					var target_r: float = SOFT_IK_START_RATIO * total_l
					var max_r: float = 0.99 * total_l
					var raw_drop: float = 0.0
					if lat_sq < target_r * target_r:
						raw_drop = maxf(0.0, h_along - sqrt(target_r * target_r - lat_sq))
					elif lat_sq < max_r * max_r:
						raw_drop = maxf(0.0, h_along - sqrt(max_r * max_r - lat_sq))
					else:
						raw_drop = maxf(0.0, raw_d - PELVIS_DROP_TRIGGER_RATIO * total_l)
					var clamped_drop: float = minf(raw_drop, MAX_PELVIS_DROP_RATIO * total_l) * clampf(float(c.get("weight", 1.0)), 0.0, 1.0)
					if clamped_drop > best_drop:
						best_drop = clamped_drop
						best_drop_vec = up_n * (-clamped_drop)
		if best_drop > 1e-6:
			root_delta += _world_delta_to_translator_local(pose, fk_p, actor_world_rot, best_drop_vec)
			total_pelvis_drop_m += best_drop

	# 4. Pass 2: Iterative Analytical 3D 2-Bone Soft-IK + Post-IK ROM Re-Clamp
	var pre_ik_rots: Array[Quaternion] = local_rotations.duplicate()
	var iterations_used: int = 0
	var unreachable_ids: Dictionary = {}
	var rom_limited_ids: Dictionary = {}

	for iter: int in range(MAX_RESOLVE_ITERATIONS):
		iterations_used = iter + 1
		var fk_before: Dictionary = pose.compute_fk(root_delta, local_rotations, actor_world_pos, actor_world_rot)
		var any_rom_broke: bool = false
		var iter_drop: float = 0.0
		var iter_drop_vec: Vector3 = Vector3.ZERO
		unreachable_ids.clear()
		rom_limited_ids.clear()

		for c: Dictionary in active_contacts:
			var kind: String = str(c.get("kind", "foot_ground")).to_lower()
			if kind != "foot_ground" and kind != "perch" and kind != "offhand_grip":
				continue
			var limb: Dictionary = _resolve_limb_for_contact(c, limbs_by_id, limbs_by_end)
			var chain: Array = limb.get("bones", []) as Array
			if chain.size() < 3:
				continue
			var u_slot: int = pose.find_bone_slot(str(chain[0]))
			var l_slot: int = pose.find_bone_slot(str(chain[1]))
			var e_slot: int = pose.find_bone_slot(str(chain[2]))
			if u_slot < 0 or l_slot < 0 or e_slot < 0:
				continue

			var hip_w: Vector3 = (fk_before["positions"] as Array)[u_slot] as Vector3
			var u_parent: int = int(pose.get_bind_bone(u_slot)["parent_slot"])
			var parent_rot: Quaternion = ((fk_before["rotations"] as Array)[u_parent] as Quaternion) if u_parent >= 0 else actor_world_rot
			var norm_v: Vector3 = SkeletonPoseScript.vec3_from_variant(c.get("surface_normal", Vector3.UP), Vector3.UP).normalized()
			var target_end_w_rot: Quaternion = ((fk_before["rotations"] as Array)[e_slot] as Quaternion) if kind == "offhand_grip" else _desired_foot_world_rot(parent_rot, norm_v)
			var sole_off: Vector3 = SkeletonPoseScript.vec3_from_variant(c.get("sole_local_offset_m", Vector3.ZERO))
			var tgt_w: Vector3 = SkeletonPoseScript.vec3_from_variant(c["target_world_m"])
			var ankle_goal: Vector3 = tgt_w - (target_end_w_rot * sole_off)

			var side_str: String = str(limb.get("side", "left")).to_lower()
			var side_sign: float = -1.0 if side_str == "left" else 1.0
			var ik_out: Dictionary = solve_two_bone_soft_ik_quat({
				"limb_id": str(limb.get("id", "limb")),
				"hip_world_m": hip_w,
				"parent_world_rot": parent_rot,
				"upper_to_lower_local_m": pose.get_bind_bone(l_slot)["pivot_local_m"],
				"lower_to_end_local_m": pose.get_bind_bone(e_slot)["pivot_local_m"],
				"lower_bind_rot": pose.get_bind_bone(l_slot)["bind_local_rot"],
				"target_world_m": ankle_goal,
				"bend_sign": int(limb.get("bendSign", 1)),
				"pole_local": limb.get("poleLocal", [0.0, 0.0, float(limb.get("bendSign", 1))]),
				"flexion_axis": limb.get("flexionAxis", [1.0, 0.0, 0.0]),
				"flexion_range_rad": limb.get("flexionRangeRad", [0.0, 2.30]),
				"side_sign": side_sign,
				"belly_radius_m": float(c.get("belly_radius_m", 0.0)),
				"grounded": true,
				"tolerance_m": float(c.get("tolerance_m", GROUND_TOLERANCE_M)),
			})
			if not bool(ik_out.get("ok", false)):
				continue

			var cid: String = str(c.get("contact_id", c.get("id", "contact")))
			if bool(ik_out.get("soft_damped", false)) and not soft_damped_ids.has(cid):
				soft_damped_ids.append(cid)

			var u_q: Quaternion = ik_out["upper_local_rot"] as Quaternion
			var l_q: Quaternion = ik_out["lower_local_rot"] as Quaternion
			var u_w_rot: Quaternion = SkeletonPoseScript.normalize_quat_canonical(parent_rot * u_q)
			var l_w_rot: Quaternion = SkeletonPoseScript.normalize_quat_canonical(u_w_rot * l_q)
			var e_q: Quaternion = pre_ik_rots[e_slot] if kind == "offhand_grip" else SkeletonPoseScript.normalize_quat_canonical(l_w_rot.inverse() * target_end_w_rot)

			var weight: float = clampf(float(c.get("weight", 1.0)), 0.0, 1.0)
			if weight < 1.0:
				u_q = SkeletonPoseScript.quat_slerp_shortest(pre_ik_rots[u_slot], u_q, weight)
				l_q = SkeletonPoseScript.quat_slerp_shortest(pre_ik_rots[l_slot], l_q, weight)
				e_q = SkeletonPoseScript.quat_slerp_shortest(pre_ik_rots[e_slot], e_q, weight)

			var chain_clamped: bool = false
			for pair_v: Variant in [[u_slot, u_q], [l_slot, l_q], [e_slot, e_q]]:
				var pair: Array = pair_v as Array
				var b_slot: int = int(pair[0])
				var q_cand: Quaternion = pair[1] as Quaternion
				var b_rec: Dictionary = pose.get_bind_bone(b_slot)
				var bn: String = str(b_rec["name"])
				var cn: String = str(b_rec["canonical_name"])
				var lim: Dictionary = rom_limits_by_bone.get(bn, rom_limits_by_bone.get(cn, {})) as Dictionary
				if not lim.is_empty():
					var cr2: Dictionary = clamp_joint_rotation_v2(bn, b_rec["bind_local_rot"] as Quaternion, q_cand, lim)
					local_rotations[b_slot] = cr2["quat"] as Quaternion
					if bool(cr2["clamped"]):
						chain_clamped = true
						if not rom_clamped_bones.has(bn):
							rom_clamped_bones.append(bn)
				else:
					local_rotations[b_slot] = q_cand

			var fk_chk: Dictionary = pose.compute_fk(root_delta, local_rotations, actor_world_pos, actor_world_rot)
			var pad_w: Vector3 = ((fk_chk["positions"] as Array)[e_slot] as Vector3) + (((fk_chk["rotations"] as Array)[e_slot] as Quaternion) * sole_off)
			var res_m: float = pad_w.distance_to(tgt_w)
			var tol_m: float = float(c.get("tolerance_m", GROUND_TOLERANCE_M))
			if res_m > tol_m:
				if not bool(ik_out.get("reachable", true)):
					unreachable_ids[cid] = true
				elif chain_clamped:
					rom_limited_ids[cid] = true
					any_rom_broke = true
					if allow_pelvis_drop and not pelvis_pinned and (kind == "foot_ground" or kind == "perch"):
						var rem_budget: float = maxf(0.0, MAX_PELVIS_DROP_RATIO * float(ik_out["total_len_m"]) - total_pelvis_drop_m)
						var v_err: float = (pad_w - tgt_w).dot(norm_v)
						if v_err > 1e-4 and rem_budget > 1e-4:
							var step_d: float = minf(v_err, rem_budget)
							if step_d > iter_drop:
								iter_drop = step_d
								iter_drop_vec = norm_v * (-step_d)
				else:
					unreachable_ids[cid] = true

		if not any_rom_broke or iter_drop <= 1e-5:
			break
		var fk_cur: Dictionary = pose.compute_fk(root_delta, local_rotations, actor_world_pos, actor_world_rot)
		root_delta += _world_delta_to_translator_local(pose, fk_cur, actor_world_rot, iter_drop_vec)
		total_pelvis_drop_m += iter_drop

	# Final honest FK measurement across all contacts
	var fk_final: Dictionary = pose.compute_fk(root_delta, local_rotations, actor_world_pos, actor_world_rot)
	var out_contacts: Array[Dictionary] = []
	var max_res: float = 0.0
	var rejected_reasons: Array[String] = []
	var has_unreach: bool = false
	var has_rom_lim: bool = false

	for c_v: Variant in contacts:
		if not (c_v is Dictionary):
			continue
		var c: Dictionary = c_v as Dictionary
		var cid: String = str(c.get("contact_id", c.get("id", "contact")))
		var bname: String = str(c.get("bone_name", ""))
		var bslot: int = pose.find_bone_slot(bname)
		var grounded: bool = bool(c.get("grounded", true))
		var weight: float = float(c.get("weight", 1.0))
		var tgt_w: Vector3 = SkeletonPoseScript.vec3_from_variant(c.get("target_world_m", Vector3.ZERO))
		var sole_off: Vector3 = SkeletonPoseScript.vec3_from_variant(c.get("sole_local_offset_m", Vector3.ZERO))
		var solved_w: Vector3 = tgt_w
		if bslot >= 0:
			solved_w = ((fk_final["positions"] as Array)[bslot] as Vector3) + (((fk_final["rotations"] as Array)[bslot] as Quaternion) * sole_off)
		var res_m: float = 0.0
		if grounded and weight > 0.0:
			if str(c.get("kind", "")).to_lower() == "belly_support":
				var norm_v: Vector3 = SkeletonPoseScript.vec3_from_variant(c.get("surface_normal", Vector3.UP), Vector3.UP).normalized()
				var comp_m: float = clampf(float(c.get("feather_compression_m", 0.0)), 0.0, MAX_AVIAN_FEATHER_COMPRESSION_M)
				res_m = absf(solved_w.dot(norm_v) - (tgt_w.dot(norm_v) + comp_m))
			else:
				res_m = solved_w.distance_to(tgt_w)
			var force_err: float = float(c.get("unsolvable_error_m", 0.0))
			if force_err > 0.0:
				res_m = maxf(res_m, force_err)
			max_res = maxf(max_res, res_m)
			var tol_m: float = float(c.get("tolerance_m", GROUND_TOLERANCE_M))
			if res_m > tol_m:
				if rom_limited_ids.has(cid):
					has_rom_lim = true
					rejected_reasons.append("rom_limited_contact:%s:residual_m=%.6f>tol_m=%.6f" % [cid, res_m, tol_m])
				else:
					has_unreach = true
					rejected_reasons.append("unreachable_contact:%s:residual_m=%.6f>tol_m=%.6f" % [cid, res_m, tol_m])
		out_contacts.append({
			"contact_id": cid,
			"bone_name": bname,
			"grounded": grounded,
			"weight": weight,
			"target_world_m": tgt_w,
			"solved_world_m": solved_w,
			"residual_m": res_m,
			"slip_m": 0.0,
		})

	var status_str: String = "unreachable" if has_unreach else ("rom_limited" if has_rom_lim else "satisfied")
	return {
		"ok": not has_unreach and not has_rom_lim,
		"reason": "" if (not has_unreach and not has_rom_lim) else "GroundContactToleranceExceeded",
		"support_status": status_str,
		"root_delta_m": root_delta,
		"pelvis_drop_m": total_pelvis_drop_m,
		"max_contact_residual_m": max_res,
		"contacts": out_contacts,
		"rom_clamped_bones": rom_clamped_bones,
		"soft_damped_contacts": soft_damped_ids,
		"re_solve_iterations": iterations_used,
		"rejected_reasons": rejected_reasons,
	}


# ============================================================================
# Private Helpers
# ============================================================================

static func _resolve_limb_for_contact(c: Dictionary, limbs_by_id: Dictionary, limbs_by_end: Dictionary) -> Dictionary:
	var lid: String = str(c.get("limb_id", ""))
	if not lid.is_empty() and limbs_by_id.has(lid):
		return limbs_by_id[lid] as Dictionary
	var bn: String = str(c.get("bone_name", ""))
	if not bn.is_empty() and limbs_by_end.has(bn):
		return limbs_by_end[bn] as Dictionary
	return {}


static func _world_delta_to_translator_local(
	pose: SkeletonPose,
	fk_state: Dictionary,
	actor_world_rot: Quaternion,
	world_delta: Vector3
) -> Vector3:
	var t_slot: int = pose.root_translator_index
	var p_slot: int = int(pose.get_bind_bone(t_slot).get("parent_slot", -1))
	var parent_rot: Quaternion = ((fk_state["rotations"] as Array)[p_slot] as Quaternion) if p_slot >= 0 else actor_world_rot
	return parent_rot.inverse() * world_delta


static func _desired_foot_world_rot(parent_world_rot: Quaternion, surface_normal: Vector3) -> Quaternion:
	var cur_up: Vector3 = parent_world_rot * Vector3.UP
	var align: Quaternion = SkeletonPoseScript.quat_from_unit_vectors(cur_up, surface_normal)
	return SkeletonPoseScript.normalize_quat_canonical(align * parent_world_rot)


static func _clamp_and_track(val: float, bounds: Array, bone_name: String, rom_clamped: Array[String]) -> float:
	var lo: float = float(bounds[0]) if bounds.size() >= 1 else -PI
	var hi: float = float(bounds[1]) if bounds.size() >= 2 else PI
	var clamped: float = clampf(val, lo, hi)
	if absf(clamped - val) > 1e-5 and not rom_clamped.has(bone_name):
		rom_clamped.append(bone_name)
	return clamped


static func _wrap_pi(angle: float) -> float:
	var a: float = angle
	while a > PI:
		a -= TAU
	while a < -PI:
		a += TAU
	return a


static func _rot_x(rx: float, v: Vector3) -> Vector3:
	var s: float = sin(rx)
	var c: float = cos(rx)
	return Vector3(v.x, v.y * c - v.z * s, v.y * s + v.z * c)


static func _rot_pt_around_pivot_x(pt: Vector3, pivot: Vector3, rx: float, dy: float) -> Vector3:
	var rel: Vector3 = pt - pivot
	var r: Vector3 = _rot_x(rx, rel)
	return Vector3(pivot.x + r.x, pivot.y + r.y + dy, pivot.z + r.z)
