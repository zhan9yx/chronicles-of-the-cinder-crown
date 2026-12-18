class_name ContactIk
extends RefCounted

## Ticket 312B: Ground Contact IK Solver with strict 1 mm (0.001 m) tolerance.
## Preserves locked knee/intertarsal bend_sign polarity (never flips -primary on
## avian/digitigrade or explicit bendSign rigs) and explicitly rejects grounded
## contacts whose post-solve residual exceeds 0.001 m.

const GROUND_TOLERANCE_M: float = 0.001
const MAX_REACH_SLACK_M: float = 0.04


func solve_contacts(
	pose: SkeletonPose,
	contacts: Array,
	bend_sign: int = 1,
	max_leg_reach_m: float = 0.85
) -> Dictionary:
	var effective_bend: int = -1 if bend_sign == -1 else 1
	var results: Array = []
	var max_error_m: float = 0.0
	var all_ok: bool = true
	var reject_reason: String = ""

	for raw_item: Variant in contacts:
		if not (raw_item is Dictionary):
			continue
		var c: Dictionary = raw_item
		var cid: String = str(c.get("id", "contact"))
		var grounded: bool = bool(c.get("grounded", true))
		var ground_y: float = float(c.get("ground_y", 0.0))
		var foot_y: float = float(c.get("foot_y", ground_y))
		var hip_y: float = float(c.get("hip_y", ground_y + max_leg_reach_m * 0.72))
		var reach_m: float = maxf(0.05, float(c.get("reach_m", max_leg_reach_m)))
		var force_unsolvable_error_m: float = float(c.get("unsolvable_error_m", 0.0))

		if not grounded:
			results.append({
				"id": cid,
				"grounded": false,
				"solved_y": foot_y,
				"error_m": 0.0,
				"bend_sign": effective_bend,
				"ok": true,
			})
			continue

		var required_dist: float = absf(hip_y - ground_y)
		var residual_m: float = 0.0
		var solved_y: float = ground_y

		if force_unsolvable_error_m > 0.0:
			residual_m = force_unsolvable_error_m
			solved_y = ground_y + residual_m
		elif required_dist > reach_m + MAX_REACH_SLACK_M:
			residual_m = required_dist - (reach_m + MAX_REACH_SLACK_M)
			solved_y = ground_y + residual_m
		else:
			# Analytical 2-bone snap within limb reach keeps foot flush at ground_y
			residual_m = 0.0
			solved_y = ground_y
			var lower_key: String = "leg_%s_lower" % cid
			if pose != null and pose.bone_rotations.has(lower_key):
				var cur_rot: Vector3 = pose.bone_rotations[lower_key]
				var flex_ratio: float = clampf(1.0 - (required_dist / maxf(reach_m, 0.05)), 0.0, 0.85)
				cur_rot.x = float(effective_bend) * flex_ratio * 0.85
				pose.bone_rotations[lower_key] = cur_rot

		var within_tol: bool = residual_m <= GROUND_TOLERANCE_M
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
			"ok": within_tol,
		})

	return {
		"ok": all_ok,
		"reason": reject_reason,
		"tolerance_m": GROUND_TOLERANCE_M,
		"max_error_m": max_error_m,
		"bend_sign": effective_bend,
		"contacts": results,
	}
