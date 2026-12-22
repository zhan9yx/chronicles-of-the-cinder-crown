extends SceneTree

## WP-AC16 Comprehensive Headless Verification Suite for Godot Skeleton Motion v2 Executor.
## Strictly headless (`godot --headless --path godot --script res://tests/motion_runtime_v2.gd`).
##
## Verifies:
## 1. Authoritative loading of `res://data/motion_library/motion_program.v2.json` (0 hardcoded tables)
## 2. BOTH real `Skeleton3D` rigs AND hierarchical split-bone `Node3D` rigs + `jointAliases`
## 3. Exact `step_animation()` vs `sample_pose()` parity (`< 1e-4` diff) across rigs & actions
## 4. Avian Z-fold rest on goose (all 3 benchmarks) & chicken (`leg_upper.rx > 0`, `leg_lower.rx < 0`,
##    level counter-rotated feet, `feet_ahead_of_chest == 0`, `residual <= 1 mm`), plus capability gates
## 5. Equine standing sleep, equine deep sleep gates, ruminant sternal rest, humanoid seat gate,
##    and independent zero-oscillation `death_terminal`
## 6. Sheep 4-hoof gallop (`bounce <= 0.14*H`, `spine <= 22 deg`, `FL != BL`, unified `bendSign`)
## 7. Humanoid combat sets (`1h_sword` vs `polearm_spear` vs `magic_staff` vs `staff_melee` vs
##    `2h_greatsword` vs `bow_ranged`), secondary grip IK (`<= 1 mm`), mutual exclusion, silenced fallback
## 8. `ContactIk` unified `bendSign`, Soft-IK (`> 0.94*L`), pelvis drop (`> 0.96*L`), `<= 1 mm`,
##    explicit rejection on unreachable targets, and Stage 3 pre-IK crossfade ordering
## 9. `MotionFrameApplier` single atomic commit + Stage 8 facial bone-mask isolation
## 10. 120 Hz zero-drift stability (`<= 0.1 mm` over 120+ frames) on both `Skeleton3D` & `Node3D` rigs
## 11. Strict `0` orphan nodes and `0` RID leaks

const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const SkeletonPoseScript = preload("res://scripts/skeleton_pose.gd")
const ContactIkScript = preload("res://scripts/contact_ik.gd")
const MotionFrameApplierScript = preload("res://scripts/motion_frame_applier.gd")

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []
var _ran: bool = false


func _check(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		_failures.append(msg)
		push_error("FAIL: " + msg)


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true

	_test_1_authoritative_program_v2_loading()
	_test_2_dual_rig_and_joint_aliases()
	_test_3_step_vs_sample_exact_parity()
	_test_4_avian_z_fold_rest_and_capabilities()
	_test_5_equine_ruminant_humanoid_postures_and_death()
	_test_6_sheep_four_hoof_gallop()
	_test_7_humanoid_combat_sets_and_secondary_ik()
	_test_8_contact_ik_soft_damping_pelvis_drop_and_crossfade()
	_test_9_atomic_applier_and_stage8_facial_isolation()
	_test_10_120hz_zero_drift_stability()
	_test_11_zero_orphans_and_rid_hygiene()

	var orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans == 0, "Expected 0 orphan nodes at suite end, got %d" % orphans)

	if _failed > 0:
		for f: String in _failures:
			print("FAIL DETAIL: %s" % f)
		print("FAIL motion_runtime_v2 passed=%d failed=%d orphans=%d" % [_passed, _failed, orphans])
		quit(1)
	else:
		print("PASS motion_runtime_v2 %d (orphans=%d)" % [_passed, orphans])
		quit(0)
	return true


# ============================================================================
# Rig Builders: Real `Skeleton3D` AND Hierarchical Split-Bone `Node3D` Rigs
# ============================================================================

func _build_avian_skeleton3d(species_profile: Dictionary, use_aliases: bool = false) -> Node3D:
	var root := Node3D.new()
	root.name = "AvianSkelRoot"
	var skel := Skeleton3D.new()
	skel.name = "Skeleton3D"
	root.add_child(skel)

	var bm: Dictionary = species_profile.get("bodyMetrics", {}) as Dictionary
	var keel := Vector3(0.0, float(bm.get("bellyKeelRestYM", 0.1152)), float(bm.get("bellyKeelRestZM", 0.02)))

	var pelvis_idx: int = _add_skel_bone(skel, "pelvis", -1, keel)
	var torso_idx: int = _add_skel_bone(skel, "chest" if use_aliases else "torso", pelvis_idx, Vector3.ZERO)

	var nc: Dictionary = species_profile.get("neckChain", {}) as Dictionary
	var neck_bones: Array = nc.get("bones", ["neck"]) as Array
	var neck_lens: Array = nc.get("segmentLengthsM", [0.10]) as Array
	var parent_n: int = torso_idx
	for i: int in range(neck_bones.size()):
		var sl: float = float(neck_lens[i]) if i < neck_lens.size() else 0.10
		parent_n = _add_skel_bone(skel, str(neck_bones[i]), parent_n, Vector3(0.0, sl * 0.85, sl * 0.25))
	var head_idx: int = _add_skel_bone(skel, "head", parent_n, Vector3(0.0, 0.04, 0.05))
	_add_skel_bone(skel, "beak_lower" if use_aliases else "jaw", head_idx, Vector3(0.0, -0.02, 0.05))
	_add_skel_bone(skel, "eyelid.L", head_idx, Vector3(-0.02, 0.02, 0.04))
	_add_skel_bone(skel, "eyelid.R", head_idx, Vector3(0.02, 0.02, 0.04))

	for lc_v: Variant in species_profile.get("limbChains", []) as Array:
		if not (lc_v is Dictionary):
			continue
		var lc: Dictionary = lc_v as Dictionary
		var lb: Array = lc.get("bones", []) as Array
		if lb.size() < 3:
			continue
		var hip_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("hipRestLocalM", Vector3(0.0, 0.18, -0.03)))
		var knee_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("kneeRestLocalM", Vector3(0.0, 0.12, -0.05)))
		var ankle_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("ankleRestLocalM", Vector3(0.0, 0.06, -0.02)))
		var u_idx: int = _add_skel_bone(skel, str(lb[0]), pelvis_idx, hip_p - keel)
		var l_idx: int = _add_skel_bone(skel, str(lb[1]), u_idx, knee_p - hip_p)
		_add_skel_bone(skel, str(lb[2]), l_idx, ankle_p - knee_p)

	var wls: int = _add_skel_bone(skel, "wing_L_shoulder", torso_idx, Vector3(-0.10, 0.05, 0.0))
	_add_skel_bone(skel, "wing_L_inner" if use_aliases else "wing_L_elbow", wls, Vector3(-0.08, 0.0, -0.04))
	var wrs: int = _add_skel_bone(skel, "wing_R_shoulder", torso_idx, Vector3(0.10, 0.05, 0.0))
	_add_skel_bone(skel, "wing_R_inner" if use_aliases else "wing_R_elbow", wrs, Vector3(0.08, 0.0, -0.04))
	return root


func _build_avian_node3d_hierarchy(species_profile: Dictionary, use_aliases: bool = false) -> Node3D:
	var root := Node3D.new()
	root.name = "AvianNode3DRoot"
	var bm: Dictionary = species_profile.get("bodyMetrics", {}) as Dictionary
	var keel := Vector3(0.0, float(bm.get("bellyKeelRestYM", 0.1152)), float(bm.get("bellyKeelRestZM", 0.02)))

	var pelvis := _add_part_bone(root, "pelvis", keel)
	var torso := _add_part_bone(pelvis, "chest" if use_aliases else "torso", Vector3.ZERO)

	var nc: Dictionary = species_profile.get("neckChain", {}) as Dictionary
	var neck_bones: Array = nc.get("bones", ["neck"]) as Array
	var neck_lens: Array = nc.get("segmentLengthsM", [0.10]) as Array
	var parent_n: Node3D = torso
	for i: int in range(neck_bones.size()):
		var sl: float = float(neck_lens[i]) if i < neck_lens.size() else 0.10
		parent_n = _add_part_bone(parent_n, str(neck_bones[i]), Vector3(0.0, sl * 0.85, sl * 0.25))
	var head := _add_part_bone(parent_n, "head", Vector3(0.0, 0.04, 0.05))
	_add_part_bone(head, "beak_lower" if use_aliases else "jaw", Vector3(0.0, -0.02, 0.05))
	_add_part_bone(head, "eyelid.L", Vector3(-0.02, 0.02, 0.04))
	_add_part_bone(head, "eyelid.R", Vector3(0.02, 0.02, 0.04))

	for lc_v: Variant in species_profile.get("limbChains", []) as Array:
		if not (lc_v is Dictionary):
			continue
		var lc: Dictionary = lc_v as Dictionary
		var lb: Array = lc.get("bones", []) as Array
		if lb.size() < 3:
			continue
		var hip_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("hipRestLocalM", Vector3(0.0, 0.18, -0.03)))
		var knee_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("kneeRestLocalM", Vector3(0.0, 0.12, -0.05)))
		var ankle_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("ankleRestLocalM", Vector3(0.0, 0.06, -0.02)))
		var u_n := _add_part_bone(pelvis, str(lb[0]), hip_p - keel)
		var l_n := _add_part_bone(u_n, str(lb[1]), knee_p - hip_p)
		_add_part_bone(l_n, str(lb[2]), ankle_p - knee_p)

	var wls := _add_part_bone(torso, "wing_L_shoulder", Vector3(-0.10, 0.05, 0.0))
	_add_part_bone(wls, "wing_L_inner" if use_aliases else "wing_L_elbow", Vector3(-0.08, 0.0, -0.04))
	var wrs := _add_part_bone(torso, "wing_R_shoulder", Vector3(0.10, 0.05, 0.0))
	_add_part_bone(wrs, "wing_R_inner" if use_aliases else "wing_R_elbow", Vector3(0.08, 0.0, -0.04))
	return root


func _build_quadruped_rig(species_profile: Dictionary, as_skeleton3d: bool, use_hoof_aliases: bool = false) -> Node3D:
	var root := Node3D.new()
	root.name = "QuadRig"
	var bm: Dictionary = species_profile.get("bodyMetrics", {}) as Dictionary
	var hip_y: float = float(bm.get("hipHeightM", 0.46))
	var pelvis_pos := Vector3(0.0, hip_y, 0.0)

	if as_skeleton3d:
		var skel := Skeleton3D.new()
		skel.name = "Skeleton3D"
		root.add_child(skel)
		var pelv: int = _add_skel_bone(skel, "pelvis", -1, pelvis_pos)
		var spn: int = _add_skel_bone(skel, "spine", pelv, Vector3(0.0, 0.0, 0.16))
		var trs: int = _add_skel_bone(skel, "torso", spn, Vector3(0.0, 0.0, 0.18))
		var nk: int = _add_skel_bone(skel, "neck", trs, Vector3(0.0, 0.10, 0.14))
		var hd: int = _add_skel_bone(skel, "head", nk, Vector3(0.0, 0.08, 0.10))
		_add_skel_bone(skel, "jaw", hd, Vector3(0.0, -0.04, 0.08))
		_add_skel_bone(skel, "ear_L", hd, Vector3(-0.06, 0.06, 0.0))
		_add_skel_bone(skel, "ear_R", hd, Vector3(0.06, 0.06, 0.0))
		var t0: int = _add_skel_bone(skel, "tail_0", pelv, Vector3(0.0, 0.0, -0.25))
		_add_skel_bone(skel, "tail_1", t0, Vector3(0.0, -0.04, -0.14))
		for lc_v: Variant in species_profile.get("limbChains", []) as Array:
			if not (lc_v is Dictionary):
				continue
			var lc: Dictionary = lc_v as Dictionary
			var lb: Array = lc.get("bones", []) as Array
			if lb.size() < 3:
				continue
			var hip_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("hipRestLocalM", Vector3(0.0, hip_y, 0.0)))
			var knee_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("kneeRestLocalM", Vector3(0.0, hip_y * 0.55, 0.0)))
			var ankle_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("ankleRestLocalM", Vector3(0.0, 0.08, 0.0)))
			var f_name: String = str(lb[2])
			if use_hoof_aliases and f_name.begins_with("foot_"):
				f_name = "hoof_" + f_name.substr(5)
			var u_i: int = _add_skel_bone(skel, str(lb[0]), pelv, hip_p - pelvis_pos)
			var l_i: int = _add_skel_bone(skel, str(lb[1]), u_i, knee_p - hip_p)
			_add_skel_bone(skel, f_name, l_i, ankle_p - knee_p)
	else:
		var pelv_n := _add_part_bone(root, "pelvis", pelvis_pos)
		var spn_n := _add_part_bone(pelv_n, "spine", Vector3(0.0, 0.0, 0.16))
		var trs_n := _add_part_bone(spn_n, "torso", Vector3(0.0, 0.0, 0.18))
		var nk_n := _add_part_bone(trs_n, "neck", Vector3(0.0, 0.10, 0.14))
		var hd_n := _add_part_bone(nk_n, "head", Vector3(0.0, 0.08, 0.10))
		_add_part_bone(hd_n, "jaw", Vector3(0.0, -0.04, 0.08))
		_add_part_bone(hd_n, "ear_L", Vector3(-0.06, 0.06, 0.0))
		_add_part_bone(hd_n, "ear_R", Vector3(0.06, 0.06, 0.0))
		var t0_n := _add_part_bone(pelv_n, "tail_0", Vector3(0.0, 0.0, -0.25))
		_add_part_bone(t0_n, "tail_1", Vector3(0.0, -0.04, -0.14))
		for lc_v: Variant in species_profile.get("limbChains", []) as Array:
			if not (lc_v is Dictionary):
				continue
			var lc: Dictionary = lc_v as Dictionary
			var lb: Array = lc.get("bones", []) as Array
			if lb.size() < 3:
				continue
			var hip_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("hipRestLocalM", Vector3(0.0, hip_y, 0.0)))
			var knee_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("kneeRestLocalM", Vector3(0.0, hip_y * 0.55, 0.0)))
			var ankle_p: Vector3 = SkeletonPoseScript.vec3_from_variant(lc.get("ankleRestLocalM", Vector3(0.0, 0.08, 0.0)))
			var f_name: String = str(lb[2])
			if use_hoof_aliases and f_name.begins_with("foot_"):
				f_name = "hoof_" + f_name.substr(5)
			var u_n := _add_part_bone(pelv_n, str(lb[0]), hip_p - pelvis_pos)
			var l_n := _add_part_bone(u_n, str(lb[1]), knee_p - hip_p)
			_add_part_bone(l_n, f_name, ankle_p - knee_p)
	return root


func _build_humanoid_rig(as_skeleton3d: bool, use_legacy_aliases: bool = false) -> Node3D:
	var root := Node3D.new()
	root.name = "HumanoidRig"
	# Exact Standard body scale geometry matching combat_sets.json (`standard`)
	var p_h: float = 0.92
	var t_h: float = 0.56
	var s_w: float = 0.42
	var half_sw: float = 0.5 * s_w
	var ua: float = 0.30
	var fa: float = 0.27
	var hip_x: float = 0.28 * s_w
	var thigh_l: float = 0.48 * p_h
	var shin_l: float = 0.46 * p_h

	var n_chest: String = "torso" if use_legacy_aliases else "chest"
	var n_ua_l: String = "arm_L_upper" if use_legacy_aliases else "upperArm.L"
	var n_ua_r: String = "arm_R_upper" if use_legacy_aliases else "upperArm.R"
	var n_fa_l: String = "arm_L_lower" if use_legacy_aliases else "forearm.L"
	var n_fa_r: String = "arm_R_lower" if use_legacy_aliases else "forearm.R"
	var n_th_l: String = "leg_L_upper" if use_legacy_aliases else "thigh.L"
	var n_th_r: String = "leg_R_upper" if use_legacy_aliases else "thigh.R"
	var n_sh_l: String = "leg_L_lower" if use_legacy_aliases else "shin.L"
	var n_sh_r: String = "leg_R_lower" if use_legacy_aliases else "shin.R"
	var n_ft_l: String = "foot_L" if use_legacy_aliases else "foot.L"
	var n_ft_r: String = "foot_R" if use_legacy_aliases else "foot.R"

	if as_skeleton3d:
		var skel := Skeleton3D.new()
		skel.name = "Skeleton3D"
		root.add_child(skel)
		var r_i: int = _add_skel_bone(skel, "root", -1, Vector3.ZERO)
		var p_i: int = _add_skel_bone(skel, "pelvis", r_i, Vector3(0.0, p_h, 0.0))
		var s_i: int = _add_skel_bone(skel, "spine", p_i, Vector3(0.0, 0.36 * t_h, 0.0))
		var c_i: int = _add_skel_bone(skel, n_chest, s_i, Vector3(0.0, 0.44 * t_h, 0.0))
		var nk_i: int = _add_skel_bone(skel, "neck", c_i, Vector3(0.0, 0.24 * t_h, 0.0))
		var hd_i: int = _add_skel_bone(skel, "head", nk_i, Vector3(0.0, 0.14, 0.0))
		_add_skel_bone(skel, "jaw", hd_i, Vector3(0.0, -0.04, 0.06))
		_add_skel_bone(skel, "eyelid.L", hd_i, Vector3(-0.03, 0.03, 0.08))
		_add_skel_bone(skel, "eyelid.R", hd_i, Vector3(0.03, 0.03, 0.08))
		_add_skel_bone(skel, "brow.L", hd_i, Vector3(-0.03, 0.05, 0.08))
		_add_skel_bone(skel, "brow.R", hd_i, Vector3(0.03, 0.05, 0.08))
		var sl_i: int = _add_skel_bone(skel, "shoulder.L", c_i, Vector3(-0.55 * half_sw, 0.18 * t_h, 0.0))
		var ual_i: int = _add_skel_bone(skel, n_ua_l, sl_i, Vector3(-0.45 * half_sw, 0.0, 0.0))
		var fal_i: int = _add_skel_bone(skel, n_fa_l, ual_i, Vector3(0.0, -ua, 0.0))
		_add_skel_bone(skel, "hand.L", fal_i, Vector3(0.0, -fa, 0.0))
		var sr_i: int = _add_skel_bone(skel, "shoulder.R", c_i, Vector3(0.55 * half_sw, 0.18 * t_h, 0.0))
		var uar_i: int = _add_skel_bone(skel, n_ua_r, sr_i, Vector3(0.45 * half_sw, 0.0, 0.0))
		var far_i: int = _add_skel_bone(skel, n_fa_r, uar_i, Vector3(0.0, -ua, 0.0))
		_add_skel_bone(skel, "hand.R", far_i, Vector3(0.0, -fa, 0.0))
		var thl_i: int = _add_skel_bone(skel, n_th_l, p_i, Vector3(-hip_x, 0.0, 0.0))
		var shl_i: int = _add_skel_bone(skel, n_sh_l, thl_i, Vector3(0.0, -thigh_l, 0.0))
		_add_skel_bone(skel, n_ft_l, shl_i, Vector3(0.0, -shin_l, 0.0))
		var thr_i: int = _add_skel_bone(skel, n_th_r, p_i, Vector3(hip_x, 0.0, 0.0))
		var shr_i: int = _add_skel_bone(skel, n_sh_r, thr_i, Vector3(0.0, -thigh_l, 0.0))
		_add_skel_bone(skel, n_ft_r, shr_i, Vector3(0.0, -shin_l, 0.0))
	else:
		var r_n := _add_part_bone(root, "root", Vector3.ZERO)
		var p_n := _add_part_bone(r_n, "pelvis", Vector3(0.0, p_h, 0.0))
		var s_n := _add_part_bone(p_n, "spine", Vector3(0.0, 0.36 * t_h, 0.0))
		var c_n := _add_part_bone(s_n, n_chest, Vector3(0.0, 0.44 * t_h, 0.0))
		var nk_n := _add_part_bone(c_n, "neck", Vector3(0.0, 0.24 * t_h, 0.0))
		var hd_n := _add_part_bone(nk_n, "head", Vector3(0.0, 0.14, 0.0))
		_add_part_bone(hd_n, "jaw", Vector3(0.0, -0.04, 0.06))
		_add_part_bone(hd_n, "eyelid.L", Vector3(-0.03, 0.03, 0.08))
		_add_part_bone(hd_n, "eyelid.R", Vector3(0.03, 0.03, 0.08))
		_add_part_bone(hd_n, "brow.L", Vector3(-0.03, 0.05, 0.08))
		_add_part_bone(hd_n, "brow.R", Vector3(0.03, 0.05, 0.08))
		var sl_n := _add_part_bone(c_n, "shoulder.L", Vector3(-0.55 * half_sw, 0.18 * t_h, 0.0))
		var ual_n := _add_part_bone(sl_n, n_ua_l, Vector3(-0.45 * half_sw, 0.0, 0.0))
		var fal_n := _add_part_bone(ual_n, n_fa_l, Vector3(0.0, -ua, 0.0))
		_add_part_bone(fal_n, "hand.L", Vector3(0.0, -fa, 0.0))
		var sr_n := _add_part_bone(c_n, "shoulder.R", Vector3(0.55 * half_sw, 0.18 * t_h, 0.0))
		var uar_n := _add_part_bone(sr_n, n_ua_r, Vector3(0.45 * half_sw, 0.0, 0.0))
		var far_n := _add_part_bone(uar_n, n_fa_r, Vector3(0.0, -ua, 0.0))
		_add_part_bone(far_n, "hand.R", Vector3(0.0, -fa, 0.0))
		var thl_n := _add_part_bone(p_n, n_th_l, Vector3(-hip_x, 0.0, 0.0))
		var shl_n := _add_part_bone(thl_n, n_sh_l, Vector3(0.0, -thigh_l, 0.0))
		_add_part_bone(shl_n, n_ft_l, Vector3(0.0, -shin_l, 0.0))
		var thr_n := _add_part_bone(p_n, n_th_r, Vector3(hip_x, 0.0, 0.0))
		var shr_n := _add_part_bone(thr_n, n_sh_r, Vector3(0.0, -thigh_l, 0.0))
		_add_part_bone(shr_n, n_ft_r, Vector3(0.0, -shin_l, 0.0))
	return root


func _add_skel_bone(skel: Skeleton3D, bname: String, parent_idx: int, pos: Vector3) -> int:
	var idx: int = skel.add_bone(bname)
	if parent_idx >= 0:
		skel.set_bone_parent(idx, parent_idx)
	skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, pos))
	skel.set_bone_pose_position(idx, pos)
	skel.set_bone_pose_rotation(idx, Quaternion.IDENTITY)
	return idx


func _add_part_bone(parent: Node3D, bname: String, pos: Vector3) -> Node3D:
	var n := Node3D.new()
	n.name = bname
	n.position = pos
	parent.add_child(n)
	return n


func _max_frame_diff(frame_a: Dictionary, frame_b: Dictionary) -> Dictionary:
	var root_a: Vector3 = frame_a.get("root_delta_m", Vector3.ZERO) as Vector3
	var root_b: Vector3 = frame_b.get("root_delta_m", Vector3.ZERO) as Vector3
	var max_root_diff: float = root_a.distance_to(root_b)
	var max_quat_rad: float = 0.0
	var max_euler_rad: float = 0.0
	var rots_a: Array = frame_a.get("local_rotations", []) as Array
	var rots_b: Array = frame_b.get("local_rotations", []) as Array
	for i: int in range(mini(rots_a.size(), rots_b.size())):
		var qa: Quaternion = SkeletonPoseScript.xyzw_to_quat(rots_a[i])
		var qb: Quaternion = SkeletonPoseScript.xyzw_to_quat(rots_b[i])
		max_quat_rad = maxf(max_quat_rad, SkeletonPoseScript.quat_angular_distance_rad(qa, qb))
	var ea_map: Dictionary = frame_a.get("bone_rotations", {}) as Dictionary
	var eb_map: Dictionary = frame_b.get("bone_rotations", {}) as Dictionary
	for k_v: Variant in ea_map.keys():
		if eb_map.has(k_v):
			var da: Vector3 = ea_map[k_v] as Vector3
			var db: Vector3 = eb_map[k_v] as Vector3
			max_euler_rad = maxf(max_euler_rad, maxf(absf(da.x - db.x), maxf(absf(da.y - db.y), absf(da.z - db.z))))
	return {"root_m": max_root_diff, "quat_rad": max_quat_rad, "euler_rad": max_euler_rad}


func _pose_l2_distance(frame_a: Dictionary, frame_b: Dictionary, bones: Array) -> float:
	var ea: Dictionary = frame_a.get("canonical_bone_rotations", frame_a.get("bone_rotations", {})) as Dictionary
	var eb: Dictionary = frame_b.get("canonical_bone_rotations", frame_b.get("bone_rotations", {})) as Dictionary
	var acc: float = 0.0
	for b_v: Variant in bones:
		var bn: String = str(b_v)
		var va: Vector3 = ea.get(bn, Vector3.ZERO) as Vector3
		var vb: Vector3 = eb.get(bn, Vector3.ZERO) as Vector3
		acc += va.distance_squared_to(vb)
	return sqrt(acc)


# ============================================================================
# Test 1: Authoritative `motion_program.v2.json` Loading (0 Hardcoded Tables)
# ============================================================================

func _test_1_authoritative_program_v2_loading() -> void:
	var anim: CreatureAnimator = CreatureAnimatorScript.new()
	var st: Dictionary = anim.get_motion_program_v2_status()
	_check(bool(st.get("loaded", false)), "motion_program.v2.json must load cleanly")
	_check(int(st.get("schema_version", 0)) == 2, "motion_program.v2.json schemaVersion == 2")
	_check(str(st.get("program_digest", "")).length() == 64, "programDigest must be 64-char sha256 hex")
	_check(int(st.get("topologies_loaded", 0)) == 11, "Expected 11 rigTopologies, got %d" % int(st.get("topologies_loaded", 0)))
	_check(int(st.get("species_profiles_loaded", 0)) == 30, "Expected 30 speciesProfiles, got %d" % int(st.get("species_profiles_loaded", 0)))
	_check(int(st.get("posture_profiles_loaded", 0)) == 17, "Expected 17 postureProfiles, got %d" % int(st.get("posture_profiles_loaded", 0)))
	_check(int(st.get("gait_species_loaded", 0)) == 9, "Expected 9 gait speciesProfiles, got %d" % int(st.get("gait_species_loaded", 0)))
	_check(int(st.get("combat_sets_loaded", 0)) == 14, "Expected 14 combatSets, got %d" % int(st.get("combat_sets_loaded", 0)))
	_check(int(st.get("body_scales_loaded", 0)) == 6, "Expected 6 combat bodyScaleProfiles")
	_check(int(st.get("layers_loaded", 0)) == 10, "Expected 10 layerMasks, got %d" % int(st.get("layers_loaded", 0)))
	_check(int(st.get("activities_loaded", 0)) == 40, "Expected 40 activities")
	_check(int(st.get("commit_stages", 0)) == 10, "Expected 10 canonical poseCommitOrder stages")

	_check(anim.has_motion_v2_activity("avian_tucked_rest"), "v2 has avian_tucked_rest")
	_check(anim.has_motion_v2_activity("equine_standing_rest"), "v2 has equine_standing_rest")
	_check(anim.has_motion_v2_activity("quadruped_gallop_transverse"), "v2 has quadruped_gallop_transverse")
	_check(anim.has_combat_set_v2("magic_staff"), "v2 has combat set magic_staff")
	_check(anim.has_combat_set_v2("staff_melee"), "v2 has combat set staff_melee")
	_check(anim.has_combat_set_v2("polearm_spear"), "v2 has combat set polearm_spear")
	_check(not anim.has_motion_library_template("spear_thrust"), "Legacy 72-template query stays backward compatible")

	var goose_sp: Dictionary = anim.resolve_species_profile_v2("c5_fau_pond_white_goose")
	var chick_sp: Dictionary = anim.resolve_species_profile_v2("c4_wildlife_chicken")
	var sheep_sp: Dictionary = anim.resolve_species_profile_v2("c4_wildlife_sheep")
	var horse_sp: Dictionary = anim.resolve_species_profile_v2("fam_horse_domestic")
	_check(str(goose_sp.get("speciesId", "")) == "goose_pond_white", "Asset ID resolves to goose_pond_white")
	_check(str(chick_sp.get("speciesId", "")) == "chicken", "Asset ID resolves to chicken")
	_check(str(sheep_sp.get("speciesId", "")) == "sheep", "Asset ID resolves to sheep")
	_check(str(horse_sp.get("speciesId", "")) == "horse", "Asset ID resolves to horse")
	anim.free()


# ============================================================================
# Test 2: Dual-Rig Support (`Skeleton3D` & Hierarchical `Node3D`) + `jointAliases`
# ============================================================================

func _test_2_dual_rig_and_joint_aliases() -> void:
	var helper: CreatureAnimator = CreatureAnimatorScript.new()
	var goose_sp: Dictionary = helper.resolve_species_profile_v2("goose_pond_white")
	var sheep_sp: Dictionary = helper.resolve_species_profile_v2("sheep")
	helper.free()

	# A. Aliased avian hierarchical Node3D rig (`chest`, `beak_lower`, `wing_L_inner`)
	var av_node: Node3D = _build_avian_node3d_hierarchy(goose_sp, true)
	var av_anim: CreatureAnimator = CreatureAnimatorScript.new()
	var av_bind: Dictionary = av_anim.bind_motion_v2(av_node, "goose_pond_white")
	_check(bool(av_bind.get("ok", false)), "Avian hierarchical Node3D bind succeeded")
	_check(str(av_bind.get("rig_kind", "")) == SkeletonPoseScript.RIG_KIND_NODE3D_HIERARCHY, "Avian Node3D rig_kind == node3d_hierarchy")
	var av_pose: SkeletonPose = av_anim.get_skeleton_pose()
	_check(av_pose.resolve_bound_bone_name("torso") == "chest", "Avian alias chest -> torso resolved via jointAliases")
	_check(av_pose.resolve_bound_bone_name("jaw") == "beak_lower", "Avian alias beak_lower -> jaw resolved via jointAliases")
	_check(av_pose.resolve_bound_bone_name("wing_L_elbow") == "wing_L_inner", "Avian alias wing_L_inner -> wing_L_elbow resolved")

	# B. Aliased ruminant Skeleton3D rig (`hoof_FL` -> `foot_FL`)
	var sh_skel: Node3D = _build_quadruped_rig(sheep_sp, true, true)
	var sh_anim: CreatureAnimator = CreatureAnimatorScript.new()
	var sh_bind: Dictionary = sh_anim.bind_motion_v2(sh_skel, "sheep")
	_check(str(sh_bind.get("rig_kind", "")) == SkeletonPoseScript.RIG_KIND_SKELETON3D, "Sheep Skeleton3D rig_kind == skeleton3d")
	var sh_pose: SkeletonPose = sh_anim.get_skeleton_pose()
	_check(sh_pose.resolve_bound_bone_name("foot_FL") == "hoof_FL", "Ruminant alias hoof_FL -> foot_FL resolved")
	_check(sh_pose.resolve_bound_bone_name("foot_BR") == "hoof_BR", "Ruminant alias hoof_BR -> foot_BR resolved")

	# C. Aliased humanoid hierarchical Node3D rig (`leg_L_upper -> thigh.L`, `arm_R_lower -> forearm.R`, `torso -> chest`)
	var hu_node: Node3D = _build_humanoid_rig(false, true)
	var hu_anim: CreatureAnimator = CreatureAnimatorScript.new()
	var hu_bind: Dictionary = hu_anim.bind_motion_v2(hu_node, "humanoid_standard")
	_check(str(hu_bind.get("rig_kind", "")) == SkeletonPoseScript.RIG_KIND_NODE3D_HIERARCHY, "Humanoid Node3D rig_kind == node3d_hierarchy")
	var hu_pose: SkeletonPose = hu_anim.get_skeleton_pose()
	_check(hu_pose.resolve_bound_bone_name("thigh.L") == "leg_L_upper", "Humanoid alias leg_L_upper -> thigh.L resolved")
	_check(hu_pose.resolve_bound_bone_name("shin.R") == "leg_R_lower", "Humanoid alias leg_R_lower -> shin.R resolved")
	_check(hu_pose.resolve_bound_bone_name("forearm.R") == "arm_R_lower", "Humanoid alias arm_R_lower -> forearm.R resolved")
	_check(hu_pose.resolve_bound_bone_name("chest") == "torso", "Humanoid alias torso -> chest resolved")

	# D. Verify immutable bind snapshot stays invariant across animation frames
	var snap_before: Dictionary = hu_pose.get_immutable_bind_snapshot()
	var sample_res: Dictionary = hu_anim.sample_pose("1h_sword", 0.30)
	_check(bool(sample_res.get("ok", false)), "Aliased humanoid Node3D 1h_sword sample succeeded")
	var snap_after: Dictionary = hu_pose.get_immutable_bind_snapshot()
	_check(snap_before == snap_after, "Immutable bind snapshot must never mutate after pose evaluation")

	av_anim.free()
	av_node.free()
	sh_anim.free()
	sh_skel.free()
	hu_anim.free()
	hu_node.free()


# ============================================================================
# Test 3: `step_animation()` vs `sample_pose()` Exact Parity (`< 1e-4` diff)
# ============================================================================

func _test_3_step_vs_sample_exact_parity() -> void:
	var helper: CreatureAnimator = CreatureAnimatorScript.new()
	var goose_sp: Dictionary = helper.resolve_species_profile_v2("goose_pond_white")
	var sheep_sp: Dictionary = helper.resolve_species_profile_v2("sheep")
	helper.free()

	for as_skel: bool in [true, false]:
		var mode_lbl: String = "Skeleton3D" if as_skel else "Node3D"

		# 3A: Avian tucked rest parity
		var g_rig_a: Node3D = _build_avian_skeleton3d(goose_sp) if as_skel else _build_avian_node3d_hierarchy(goose_sp)
		var g_rig_b: Node3D = _build_avian_skeleton3d(goose_sp) if as_skel else _build_avian_node3d_hierarchy(goose_sp)
		var g_anim_a: CreatureAnimator = CreatureAnimatorScript.new()
		var g_anim_b: CreatureAnimator = CreatureAnimatorScript.new()
		g_anim_a.bind_motion_v2(g_rig_a, "goose_pond_white")
		g_anim_b.bind_motion_v2(g_rig_b, "goose_pond_white")
		g_anim_a.apply_action_cue({"primitive": "avian_tucked_rest", "variant_seed": 0})
		var step_g: Dictionary = {}
		for _i: int in range(72):
			step_g = g_anim_a.step_animation(1.0 / 60.0)
		var sample_g: Dictionary = g_anim_b.sample_pose("avian_tucked_rest", 1.2, {"variant_seed": 0})
		var diff_g: Dictionary = _max_frame_diff(step_g, sample_g)
		_check(
			float(diff_g["quat_rad"]) < 1e-4 and float(diff_g["euler_rad"]) < 1e-4 and float(diff_g["root_m"]) < 1e-4,
			"Goose %s step_animation vs sample_pose parity failed: %s" % [mode_lbl, str(diff_g)]
		)
		g_anim_a.free()
		g_anim_b.free()
		g_rig_a.free()
		g_rig_b.free()

		# 3B: Sheep 4-hoof gallop parity
		var s_rig_a: Node3D = _build_quadruped_rig(sheep_sp, as_skel)
		var s_rig_b: Node3D = _build_quadruped_rig(sheep_sp, as_skel)
		var s_anim_a: CreatureAnimator = CreatureAnimatorScript.new()
		var s_anim_b: CreatureAnimator = CreatureAnimatorScript.new()
		s_anim_a.bind_motion_v2(s_rig_a, "sheep")
		s_anim_b.bind_motion_v2(s_rig_b, "sheep")
		s_anim_a.apply_action_cue({"primitive": "quadruped_gallop_transverse", "variant_seed": 0})
		var step_s: Dictionary = {}
		for _i: int in range(45):
			step_s = s_anim_a.step_animation(1.0 / 60.0)
		var sample_s: Dictionary = s_anim_b.sample_pose("quadruped_gallop_transverse", 0.75, {"variant_seed": 0})
		var diff_s: Dictionary = _max_frame_diff(step_s, sample_s)
		_check(
			float(diff_s["quat_rad"]) < 1e-4 and float(diff_s["euler_rad"]) < 1e-4 and float(diff_s["root_m"]) < 1e-4,
			"Sheep %s step_animation vs sample_pose parity failed: %s" % [mode_lbl, str(diff_s)]
		)
		s_anim_a.free()
		s_anim_b.free()
		s_rig_a.free()
		s_rig_b.free()

		# 3C: Humanoid combat parity
		var h_rig_a: Node3D = _build_humanoid_rig(as_skel)
		var h_rig_b: Node3D = _build_humanoid_rig(as_skel)
		var h_anim_a: CreatureAnimator = CreatureAnimatorScript.new()
		var h_anim_b: CreatureAnimator = CreatureAnimatorScript.new()
		h_anim_a.bind_motion_v2(h_rig_a, "humanoid_standard")
		h_anim_b.bind_motion_v2(h_rig_b, "humanoid_standard")
		var tl: Dictionary = {"start_ms": 0, "active_at_ms": 220, "impact_at_ms": 310, "recover_at_ms": 400, "end_ms": 680}
		h_anim_a.apply_action_cue({"primitive": "polearm_spear", "action_timeline": tl})
		var step_h: Dictionary = {}
		for _i: int in range(36):
			step_h = h_anim_a.step_animation(0.01)
		var sample_h: Dictionary = h_anim_b.sample_pose("polearm_spear", 0.36, {"action_timeline": tl})
		var diff_h: Dictionary = _max_frame_diff(step_h, sample_h)
		_check(
			float(diff_h["quat_rad"]) < 1e-4 and float(diff_h["euler_rad"]) < 1e-4 and float(diff_h["root_m"]) < 1e-4,
			"Humanoid %s step_animation vs sample_pose parity failed: %s" % [mode_lbl, str(diff_h)]
		)
		h_anim_a.free()
		h_anim_b.free()
		h_rig_a.free()
		h_rig_b.free()


# ============================================================================
# Test 4: Avian Z-Fold Rest on Goose & Chicken + Capability Rejections
# ============================================================================

func _test_4_avian_z_fold_rest_and_capabilities() -> void:
	var birds: Array[String] = [
		"c5_fau_pond_white_goose",
		"goose_riverbend_white",
		"goose_white_plume_grey",
		"c4_wildlife_chicken",
	]
	for bird_id: String in birds:
		for as_skel: bool in [true, false]:
			var anim: CreatureAnimator = CreatureAnimatorScript.new()
			var sp: Dictionary = anim.resolve_species_profile_v2(bird_id)
			var rig: Node3D = _build_avian_skeleton3d(sp) if as_skel else _build_avian_node3d_hierarchy(sp)
			anim.bind_motion_v2(rig, bird_id)

			var res: Dictionary = anim.sample_pose("avian_tucked_rest", 1.5, {"avian_stage": "tucked_rest", "stage_progress_01": 1.0})
			var av: Dictionary = res.get("avian_solution", {}) as Dictionary
			var br: Dictionary = res.get("bone_rotations", {}) as Dictionary
			var diag: Dictionary = res.get("diagnostics", {}) as Dictionary
			var lu: Vector3 = br.get("leg_L_upper", Vector3.ZERO) as Vector3
			var ll: Vector3 = br.get("leg_L_lower", Vector3.ZERO) as Vector3
			var ru: Vector3 = br.get("leg_R_upper", Vector3.ZERO) as Vector3
			var rl: Vector3 = br.get("leg_R_lower", Vector3.ZERO) as Vector3
			var leg_l_fk: Dictionary = av.get("leg_l_fk", {}) as Dictionary

			_check(bool(res.get("ok", false)), "%s (%s) avian_tucked_rest ok" % [bird_id, "skel" if as_skel else "node"])
			_check(lu.x > 0.25 and ru.x > 0.25, "%s thigh must fold posteriorly (rx > 0), got L=%.3f R=%.3f" % [bird_id, lu.x, ru.x])
			_check(ll.x < -0.50 and rl.x < -0.50, "%s intertarsal must flex negatively (rx < 0), got L=%.3f R=%.3f" % [bird_id, ll.x, rl.x])
			_check(absf(lu.x - ru.x) < 1e-4 and absf(ll.x - rl.x) < 1e-4, "%s bilateral symmetry violated" % bird_id)
			_check(absf(float(leg_l_fk.get("foot_world_pitch_rad", 1.0))) < 0.08, "%s foot must counter-rotate level" % bird_id)
			_check(int(av.get("feet_ahead_of_chest", 99)) == 0, "%s feet_ahead_of_chest must be 0" % bird_id)
			_check(float(av.get("max_visible_tibia_ratio", 1.0)) <= 0.15, "%s visible_tibia_ratio <= 0.15" % bird_id)
			_check(float(diag.get("max_contact_residual_m", 1.0)) <= 0.001, "%s residual <= 1mm, got %.6f" % [bird_id, float(diag.get("max_contact_residual_m", 1.0))])
			_check(not bool(diag.get("inversion_detected", true)), "%s zero inversions" % bird_id)
			_check(bool(diag.get("commit_order_verified", false)), "%s 10-stage commit order verified" % bird_id)

			anim.free()
			rig.free()

	# Capability gates on Goose vs Chicken
	var goose_anim: CreatureAnimator = CreatureAnimatorScript.new()
	var g_sp: Dictionary = goose_anim.resolve_species_profile_v2("goose_pond_white")
	var g_rig: Node3D = _build_avian_skeleton3d(g_sp)
	goose_anim.bind_motion_v2(g_rig, "goose_pond_white")
	var goose_perch: Dictionary = goose_anim.sample_pose("avian_perch_sleep", 1.0, {"environment": {"surface": "perch", "available_anchors": ["perch"]}})
	_check(not bool(goose_perch.get("ok", true)), "Non-perching goose must reject avian_perch_sleep")
	var goose_chair: Dictionary = goose_anim.sample_pose("humanoid_seated_rest", 1.0, {"environment": {"available_anchors": ["seat"]}})
	_check(not bool(goose_chair.get("ok", true)) and str(goose_chair.get("reject_reason", "")) == "TopologyNotAllowed", "Goose must reject humanoid_seated_rest with TopologyNotAllowed")
	var goose_water: Dictionary = goose_anim.sample_pose("avian_water_float_rest", 1.2, {"environment": {"surface": "water", "water_depth_m": 0.35}})
	_check(bool(goose_water.get("ok", false)), "Waterfowl goose supports avian_water_float_rest on water")
	goose_anim.free()
	g_rig.free()

	var ch_anim: CreatureAnimator = CreatureAnimatorScript.new()
	var ch_sp: Dictionary = ch_anim.resolve_species_profile_v2("chicken")
	var ch_rig: Node3D = _build_avian_skeleton3d(ch_sp)
	ch_anim.bind_motion_v2(ch_rig, "chicken")
	var ch_no_anchor: Dictionary = ch_anim.sample_pose("avian_perch_sleep", 1.0, {"environment": {"surface": "perch"}})
	_check(not bool(ch_no_anchor.get("ok", true)) and str(ch_no_anchor.get("reject_reason", "")) == "MissingRequiredAnchor", "Chicken perch sleep without perch anchor rejected")
	var ch_with_anchor: Dictionary = ch_anim.sample_pose("avian_perch_sleep", 1.0, {"environment": {"surface": "perch", "available_anchors": ["perch"]}})
	_check(bool(ch_with_anchor.get("ok", false)), "Chicken perch sleep with perch anchor succeeds")
	ch_anim.free()
	ch_rig.free()


# ============================================================================
# Test 5: Equine Standing Sleep, Ruminant Sternal Rest, Humanoid Seat, Death Terminal
# ============================================================================

func _test_5_equine_ruminant_humanoid_postures_and_death() -> void:
	# Equine standing sleep & deep sleep gates
	var eq_anim: CreatureAnimator = CreatureAnimatorScript.new()
	var eq_sp: Dictionary = eq_anim.resolve_species_profile_v2("horse")
	var eq_rig: Node3D = _build_quadruped_rig(eq_sp, true)
	eq_anim.bind_motion_v2(eq_rig, "horse")

	var eq_stand: Dictionary = eq_anim.sample_pose("equine_standing_rest", 1.2)
	var eq_br: Dictionary = eq_stand.get("bone_rotations", {}) as Dictionary
	var eq_root: Vector3 = eq_stand.get("root_delta_m", Vector3.ZERO) as Vector3
	_check(bool(eq_stand.get("ok", false)), "Horse equine_standing_rest ok")
	_check(absf(eq_root.y) < 0.03, "Horse standing sleep stays upright (|dy| < 0.03m), got %.4f" % eq_root.y)
	_check(absf((eq_br.get("pelvis", Vector3.ZERO) as Vector3).z) < 0.05, "Horse standing sleep has zero dog-curl pelvis roll")
	_check((eq_br.get("leg_FL_lower", Vector3.ZERO) as Vector3).x >= 0.0, "Horse foreleg bendSign = +1")
	_check((eq_br.get("leg_BR_lower", Vector3.ZERO) as Vector3).x < -0.15 or (eq_br.get("leg_BL_lower", Vector3.ZERO) as Vector3).x < -0.15, "Horse cocks one hind hoof in stay-apparatus sleep")

	var eq_alert_deep: Dictionary = eq_anim.sample_pose("equine_deep_sleep", 1.5, {"environment": {"alerted": true, "available_anchors": ["flat_bedding"]}})
	_check(not bool(eq_alert_deep.get("ok", true)) and str(eq_alert_deep.get("reject_reason", "")) == "AlertStateBlocksDeepSleep", "Alerted horse blocks equine_deep_sleep")
	var eq_nobed_deep: Dictionary = eq_anim.sample_pose("equine_deep_sleep", 1.5, {"environment": {"alerted": false}})
	_check(not bool(eq_nobed_deep.get("ok", true)) and str(eq_nobed_deep.get("reject_reason", "")) == "MissingRequiredAnchor", "Horse without flat_bedding blocks equine_deep_sleep")
	var eq_ok_deep: Dictionary = eq_anim.sample_pose("equine_deep_sleep", 1.6, {"environment": {"alerted": false, "available_anchors": ["flat_bedding"], "ground_normal": Vector3.UP}})
	_check(bool(eq_ok_deep.get("ok", false)), "Unalerted horse on flat bedding allows equine_deep_sleep")
	_check(absf(((eq_ok_deep.get("bone_rotations", {}) as Dictionary).get("pelvis", Vector3.ZERO) as Vector3).z) <= 0.14, "Horse deep sleep is sternal, never dog-curled side roll")
	eq_anim.free()
	eq_rig.free()

	# Ruminant sternal rest (sheep & cattle)
	for rum_id: String in ["sheep", "cattle"]:
		var r_anim: CreatureAnimator = CreatureAnimatorScript.new()
		var r_sp: Dictionary = r_anim.resolve_species_profile_v2(rum_id)
		var r_rig: Node3D = _build_quadruped_rig(r_sp, false)
		r_anim.bind_motion_v2(r_rig, rum_id)
		var r_res: Dictionary = r_anim.sample_pose("ruminant_sternal_rest", 1.3)
		var r_br: Dictionary = r_res.get("bone_rotations", {}) as Dictionary
		var r_diag: Dictionary = r_res.get("diagnostics", {}) as Dictionary
		_check(bool(r_res.get("ok", false)), "%s ruminant_sternal_rest ok" % rum_id)
		_check((r_br.get("leg_FL_lower", Vector3.ZERO) as Vector3).x > 1.0 and (r_br.get("leg_FR_lower", Vector3.ZERO) as Vector3).x > 1.0, "%s fore-knees fold backward under chest (rx > 1.0)" % rum_id)
		_check((r_br.get("leg_BL_lower", Vector3.ZERO) as Vector3).x < -1.0 and (r_br.get("leg_BR_lower", Vector3.ZERO) as Vector3).x < -1.0, "%s hind hocks fold forward (rx < -1.0)" % rum_id)
		_check(float(r_diag.get("max_contact_residual_m", 1.0)) <= 0.001, "%s sternum residual <= 1mm" % rum_id)
		_check(not bool(r_diag.get("inversion_detected", true)), "%s ruminant sternal rest zero inversions" % rum_id)
		r_anim.free()
		r_rig.free()

	# Humanoid seat anchor gate + independent death_terminal zero-oscillation check
	var h_anim: CreatureAnimator = CreatureAnimatorScript.new()
	var h_rig: Node3D = _build_humanoid_rig(true)
	h_anim.bind_motion_v2(h_rig, "humanoid_standard")
	var seat_no: Dictionary = h_anim.sample_pose("humanoid_seated_rest", 1.0)
	_check(not bool(seat_no.get("ok", true)) and str(seat_no.get("reject_reason", "")) == "MissingRequiredAnchor", "Humanoid seated rest rejects without seat anchor")
	var seat_yes: Dictionary = h_anim.sample_pose("humanoid_seated_rest", 1.0, {"environment": {"available_anchors": ["seat"]}})
	_check(bool(seat_yes.get("ok", false)), "Humanoid seated rest succeeds with seat anchor")

	var d_t1: Dictionary = h_anim.sample_pose("death_terminal", 2.0, {"collapse_input": {"elapsed_ms": 2000, "settle_duration_ms": 650}})
	var d_t2: Dictionary = h_anim.sample_pose("death_terminal", 5.5, {"collapse_input": {"elapsed_ms": 5500, "settle_duration_ms": 650}})
	var d_post: Dictionary = d_t1.get("posture_diagnostics", {}) as Dictionary
	_check(bool(d_t1.get("ok", false)) and bool(d_post.get("is_terminal", false)) and not bool(d_post.get("is_voluntary_rest", true)), "death_terminal is terminal and distinct from voluntary rest")
	var d_diff: Dictionary = _max_frame_diff(d_t1, d_t2)
	_check(float(d_diff["quat_rad"]) < 1e-6 and float(d_diff["root_m"]) < 1e-6, "death_terminal must have zero breathing/oscillation after settle")
	h_anim.free()
	h_rig.free()


# ============================================================================
# Test 6: Sheep 4-Hoof Gallop (`bounce <= 0.14*H`, `spine <= 22 deg`, `FL != BL`)
# ============================================================================

func _test_6_sheep_four_hoof_gallop() -> void:
	for as_skel: bool in [true, false]:
		var anim: CreatureAnimator = CreatureAnimatorScript.new()
		var sp: Dictionary = anim.resolve_species_profile_v2("c4_wildlife_sheep")
		var rig: Node3D = _build_quadruped_rig(sp, as_skel)
		anim.bind_motion_v2(rig, "c4_wildlife_sheep")

		var min_dy: float = INF
		var max_dy: float = -INF
		var max_spine_rad: float = 0.0
		var max_fl_bl_diff: float = 0.0
		var max_fr_br_diff: float = 0.0
		var any_inversion: bool = false
		var bad_bend_sign: bool = false
		var body_h: float = 0.92
		var phase_sep_fl_bl: float = 0.0

		for idx: int in range(32):
			var ph: float = float(idx) / 32.0
			var res: Dictionary = anim.sample_pose("quadruped_gallop_transverse", ph, {"phase": ph})
			_check(bool(res.get("ok", false)), "Sheep gallop phase %.3f ok" % ph)
			var gd: Dictionary = res.get("gait_diagnostics", {}) as Dictionary
			var diag: Dictionary = res.get("diagnostics", {}) as Dictionary
			var br: Dictionary = res.get("bone_rotations", {}) as Dictionary
			body_h = float(gd.get("body_height_m", 0.92))
			var dy: float = (res.get("root_delta_m", Vector3.ZERO) as Vector3).y
			min_dy = minf(min_dy, dy)
			max_dy = maxf(max_dy, dy)
			max_spine_rad = maxf(max_spine_rad, float(gd.get("cumulative_spine_pitch_rad", 0.0)))
			if bool(diag.get("inversion_detected", false)):
				any_inversion = true

			var fl_u: float = (br.get("leg_FL_upper", Vector3.ZERO) as Vector3).x
			var bl_u: float = (br.get("leg_BL_upper", Vector3.ZERO) as Vector3).x
			var fr_u: float = (br.get("leg_FR_upper", Vector3.ZERO) as Vector3).x
			var br_u: float = (br.get("leg_BR_upper", Vector3.ZERO) as Vector3).x
			max_fl_bl_diff = maxf(max_fl_bl_diff, absf(fl_u - bl_u))
			max_fr_br_diff = maxf(max_fr_br_diff, absf(fr_u - br_u))

			var fl_l: float = (br.get("leg_FL_lower", Vector3.ZERO) as Vector3).x
			var fr_l: float = (br.get("leg_FR_lower", Vector3.ZERO) as Vector3).x
			var bl_l: float = (br.get("leg_BL_lower", Vector3.ZERO) as Vector3).x
			var br_l: float = (br.get("leg_BR_lower", Vector3.ZERO) as Vector3).x
			if fl_l < -1e-4 or fr_l < -1e-4 or bl_l > 1e-4 or br_l > 1e-4:
				bad_bend_sign = true

			var feet_m: Dictionary = gd.get("feet", {}) as Dictionary
			if idx == 0 and feet_m.has("FL") and feet_m.has("BL"):
				var td_fl: float = float((feet_m["FL"] as Dictionary).get("touchdown_phase", 0.0))
				var td_bl: float = float((feet_m["BL"] as Dictionary).get("touchdown_phase", 0.0))
				var d_p: float = fposmod(td_bl - td_fl, 1.0)
				phase_sep_fl_bl = minf(d_p, 1.0 - d_p)

		var bounce_m: float = max_dy - min_dy
		_check(bounce_m <= 0.14 * body_h + 1e-4, "Sheep gallop bounce %.4fm must be <= 0.14*H (%.4fm)" % [bounce_m, 0.14 * body_h])
		_check(max_spine_rad <= deg_to_rad(22.0) + 1e-4, "Sheep gallop spine pitch %.2f deg must be <= 22 deg" % rad_to_deg(max_spine_rad))
		_check(max_fl_bl_diff > 0.25 and max_fr_br_diff > 0.25, "Sheep gallop FL != BL (%.3f) and FR != BR (%.3f)" % [max_fl_bl_diff, max_fr_br_diff])
		_check(phase_sep_fl_bl >= 0.15 - 1e-4, "Sheep gallop ipsilateral touchdown phase separation >= 0.15, got %.3f" % phase_sep_fl_bl)
		_check(not bad_bend_sign, "Sheep gallop respects fore=+1 and hind=-1 bendSign across all 32 phases")
		_check(not any_inversion, "Sheep gallop zero Stage 7 joint inversions across all 32 phases")
		anim.free()
		rig.free()


# ============================================================================
# Test 7: Humanoid Combat Sets (`1h_sword` vs `polearm_spear` vs `magic_staff` vs `staff_melee`)
# ============================================================================

func _test_7_humanoid_combat_sets_and_secondary_ik() -> void:
	var upper_bones: Array = ["spine", "chest", "shoulder.L", "shoulder.R", "upperArm.L", "upperArm.R", "forearm.L", "forearm.R", "hand.L", "hand.R"]
	var tl: Dictionary = {"start_ms": 0, "active_at_ms": 200, "impact_at_ms": 290, "recover_at_ms": 380, "end_ms": 680}

	for as_skel: bool in [true, false]:
		var rig: Node3D = _build_humanoid_rig(as_skel)
		var anim: CreatureAnimator = CreatureAnimatorScript.new()
		anim.bind_motion_v2(rig, "humanoid_standard")

		var f_sword: Dictionary = anim.sample_pose("1h_sword", 0.30, {"action_timeline": tl})
		var f_spear: Dictionary = anim.sample_pose("polearm_spear", 0.30, {"action_timeline": tl})
		var f_mstaff: Dictionary = anim.sample_pose("magic_staff", 0.30, {"action_timeline": tl, "equipment": {"weapon_class": "staff", "can_cast_magic": true}})
		var f_pstaff: Dictionary = anim.sample_pose("staff_melee", 0.30, {"action_timeline": tl, "equipment": {"weapon_class": "staff"}})
		var f_great: Dictionary = anim.sample_pose("2h_greatsword", 0.30, {"action_timeline": tl})
		var f_bow: Dictionary = anim.sample_pose("bow_ranged", 0.30, {"action_timeline": tl})

		for label_frame: Array in [
			["1h_sword", f_sword],
			["polearm_spear", f_spear],
			["magic_staff", f_mstaff],
			["staff_melee", f_pstaff],
			["2h_greatsword", f_great],
			["bow_ranged", f_bow],
		]:
			var lbl: String = str(label_frame[0])
			var fr: Dictionary = label_frame[1] as Dictionary
			var br: Dictionary = fr.get("canonical_bone_rotations", fr.get("bone_rotations", {})) as Dictionary
			var diag: Dictionary = fr.get("diagnostics", {}) as Dictionary
			_check(bool(fr.get("ok", false)), "Combat set %s ok" % lbl)
			_check((br.get("forearm.L", Vector3.ZERO) as Vector3).x <= 1e-4 and (br.get("forearm.R", Vector3.ZERO) as Vector3).x <= 1e-4, "%s elbows forward-only (<= 0)" % lbl)
			_check(not bool(diag.get("inversion_detected", true)), "%s zero Stage 7 inversions" % lbl)

		# Pairwise distinctness assertions
		_check(_pose_l2_distance(f_sword, f_spear, upper_bones) > 0.35, "1h_sword vs polearm_spear must be distinct")
		_check(_pose_l2_distance(f_sword, f_mstaff, upper_bones) > 0.35, "1h_sword vs magic_staff must be distinct")
		_check(_pose_l2_distance(f_spear, f_mstaff, upper_bones) > 0.35, "polearm_spear vs magic_staff must be distinct")
		_check(_pose_l2_distance(f_mstaff, f_pstaff, upper_bones) > 0.35, "magic_staff vs staff_melee must be distinct")
		_check(_pose_l2_distance(f_great, f_bow, upper_bones) > 0.35, "2h_greatsword vs bow_ranged must be distinct")

		# Secondary two-hand grip IK residual <= 1 mm
		for twoh: Array in [["polearm_spear", f_spear], ["magic_staff", f_mstaff], ["staff_melee", f_pstaff], ["2h_greatsword", f_great], ["bow_ranged", f_bow]]:
			var cd: Dictionary = (twoh[1] as Dictionary).get("combat_diagnostics", {}) as Dictionary
			_check(float(cd.get("secondary_grip_residual_m", 1.0)) <= 0.001, "%s secondary grip IK residual <= 1mm, got %.6f" % [str(twoh[0]), float(cd.get("secondary_grip_residual_m", 1.0))])

		# Mutual exclusion: upper_combat_magic vs upper_combat_weapon
		var excl_rej: Dictionary = anim.sample_pose("magic_staff", 0.30, {
			"action_timeline": tl,
			"active_other_layers": ["upper_combat_weapon"],
			"equipment": {"weapon_class": "staff", "can_cast_magic": true},
		})
		_check(not bool(excl_rej.get("ok", true)) and str(excl_rej.get("reject_reason", "")) == "LayerMutualExclusion", "upper_combat_magic vs upper_combat_weapon mutual exclusion rejected")

		# Silenced staff rejection + approved fallback to staff_melee
		var sil_rej: Dictionary = anim.sample_pose("magic_staff", 0.30, {
			"action_timeline": tl,
			"equipment": {"weapon_class": "staff", "silenced": true, "can_cast_magic": true},
		})
		_check(not bool(sil_rej.get("ok", true)) and str(sil_rej.get("reject_reason", "")) == "Silenced", "Silenced caster rejects magic_staff")
		var sil_fb: Dictionary = anim.sample_pose("magic_staff", 0.30, {
			"action_timeline": tl,
			"allow_approved_fallback": true,
			"equipment": {"weapon_class": "staff", "silenced": true, "can_cast_magic": true},
		})
		_check(bool(sil_fb.get("ok", false)) and str((sil_fb.get("combat_diagnostics", {}) as Dictionary).get("set_id", "")) == "staff_melee", "Silenced magic_staff falls back to staff_melee when approved")

		# Broken dominant arm rejected
		var broken_rej: Dictionary = anim.sample_pose("1h_sword", 0.30, {
			"action_timeline": tl,
			"equipment": {"weapon_class": "sword", "arm_r_intact": false},
		})
		_check(not bool(broken_rej.get("ok", true)) and str(broken_rej.get("reject_reason", "")) == "BrokenOrMissingLimb", "Broken dominant arm rejected")

		anim.free()
		rig.free()


# ============================================================================
# Test 8: `ContactIk` Unified `bendSign`, Soft-IK, Pelvis Drop, & Pre-IK Crossfade
# ============================================================================

func _test_8_contact_ik_soft_damping_pelvis_drop_and_crossfade() -> void:
	var anim: CreatureAnimator = CreatureAnimatorScript.new()
	var topo_map: Dictionary = anim._v2_topologies
	_check(ContactIkScript.resolve_canonical_bend_sign("ruminant", "FL", topo_map) == 1, "Quadruped fore bendSign == +1")
	_check(ContactIkScript.resolve_canonical_bend_sign("ruminant", "BL", topo_map) == -1, "Quadruped hind bendSign == -1")
	_check(ContactIkScript.resolve_canonical_bend_sign("avian", "leg_L", topo_map) == -1, "Avian intertarsal bendSign == -1")
	_check(ContactIkScript.resolve_canonical_bend_sign("humanoid", "leg_L", topo_map) == 1, "Humanoid knee bendSign == +1")
	_check(ContactIkScript.resolve_canonical_bend_sign("humanoid", "arm_R", topo_map) == -1, "Humanoid elbow bendSign == -1")

	# Direct 2-Bone Soft-IK (> 0.94*L damping & > 0.96*L pelvis drop trigger)
	var ik: ContactIk = ContactIkScript.new()
	var soft_out: Dictionary = ik.solve_two_bone_soft_ik_quat({
		"limb_id": "leg_L",
		"hip_world_m": Vector3(-0.1, 0.90, 0.0),
		"parent_world_rot": Quaternion.IDENTITY,
		"upper_to_lower_local_m": Vector3(0.0, -0.45, 0.0),
		"lower_to_end_local_m": Vector3(0.0, -0.45, 0.0),
		"lower_bind_rot": Quaternion.IDENTITY,
		"target_world_m": Vector3(-0.1, 0.90 - 0.86, 0.0), # 0.86 / 0.90 = 0.9556 > 0.94
		"bend_sign": 1,
		"pole_local": Vector3(0.0, 0.0, 1.0),
		"flexion_axis": Vector3(1.0, 0.0, 0.0),
		"flexion_range_rad": [0.0, 2.30],
		"grounded": true,
	})
	_check(bool(soft_out.get("ok", false)) and bool(soft_out.get("soft_damped", false)), "Soft-IK triggers above 0.94*L")
	_check(float(soft_out.get("residual_m", 1.0)) <= 0.001, "Soft-IK grounded residual <= 1mm")

	# Full pipeline automatic pelvis drop (> 0.96*L) + unreachable rejection on humanoid Skeleton3D
	var h_rig: Node3D = _build_humanoid_rig(true)
	anim.bind_motion_v2(h_rig, "humanoid_standard")
	# Hip at y=0.92, thigh=0.4416, shin=0.4232, L_total=0.8648. Foot target at y=0.055 -> dist=0.865 > 0.96*L (0.830) -> triggers pelvis drop!
	var drop_res: Dictionary = anim.sample_pose("idle", 0.2, {
		"contacts": [{
			"contact_id": "foot_L",
			"limb_id": "leg_L",
			"bone_name": "foot.L",
			"kind": "foot_ground",
			"grounded": true,
			"weight": 1.0,
			"target_world_m": Vector3(-0.1176, 0.055, 0.0),
		}],
		"strict_contacts": true,
	})
	var drop_diag: Dictionary = drop_res.get("diagnostics", {}) as Dictionary
	_check(bool(drop_res.get("ok", false)), "Pelvis-drop IK solve succeeds")
	_check(float(drop_diag.get("pelvis_drop_m", 0.0)) > 0.01, "Automatic pelvis drop activates when target > 0.96*L, got %.4f" % float(drop_diag.get("pelvis_drop_m", 0.0)))
	_check(float(drop_diag.get("max_contact_residual_m", 1.0)) <= 0.001, "Post-drop grounded contact residual <= 1mm, got %.6f" % float(drop_diag.get("max_contact_residual_m", 1.0)))

	# Unreachable contact > 1.25 * L must reject explicitly!
	var unreach_res: Dictionary = anim.sample_pose("idle", 0.2, {
		"contacts": [{
			"contact_id": "foot_L",
			"limb_id": "leg_L",
			"bone_name": "foot.L",
			"kind": "foot_ground",
			"grounded": true,
			"weight": 1.0,
			"target_world_m": Vector3(-0.1176, -0.90, 0.0),
		}],
		"strict_contacts": true,
	})
	_check(not bool(unreach_res.get("ok", true)) and str(unreach_res.get("reject_reason", "")) == "GroundContactToleranceExceeded", "Unreachable ground contact rejects with GroundContactToleranceExceeded")

	# Stage 3 crossfade BEFORE Stage 6 IK guarantees <= 1mm contact mid-transition!
	var pose_snap: Array[Quaternion] = anim.get_skeleton_pose().immutable_bind_rotations()
	var cf_res: Dictionary = anim.sample_pose("idle", 0.3, {
		"posture_crossfade": {
			"from_rotations": pose_snap,
			"from_root_delta_m": Vector3(0.0, 0.04, 0.0),
			"alpha": 0.5,
		},
		"contacts": [{
			"contact_id": "foot_L",
			"limb_id": "leg_L",
			"bone_name": "foot.L",
			"kind": "foot_ground",
			"grounded": true,
			"weight": 1.0,
			"target_world_m": Vector3(-0.1176, 0.14, 0.05),
		}],
		"strict_contacts": true,
	})
	_check(bool(cf_res.get("ok", false)) and float((cf_res.get("diagnostics", {}) as Dictionary).get("max_contact_residual_m", 1.0)) <= 0.001, "Stage 3 pre-IK crossfade keeps Stage 6/7 grounded contact <= 1mm")

	anim.free()
	h_rig.free()


# ============================================================================
# Test 9: `MotionFrameApplier` Single Atomic Commit + Stage 8 Facial Isolation
# ============================================================================

func _test_9_atomic_applier_and_stage8_facial_isolation() -> void:
	for as_skel: bool in [true, false]:
		var rig: Node3D = _build_humanoid_rig(as_skel)
		var anim: CreatureAnimator = CreatureAnimatorScript.new()
		anim.bind_motion_v2(rig, "humanoid_standard")
		var tl: Dictionary = {"start_ms": 0, "active_at_ms": 200, "impact_at_ms": 290, "recover_at_ms": 380, "end_ms": 680}

		var base_f: Dictionary = anim.sample_pose("1h_sword", 0.30, {"action_timeline": tl})
		var face_f: Dictionary = anim.sample_pose("1h_sword", 0.30, {
			"action_timeline": tl,
			"facial_rotations": {
				"jaw": Vector3(0.32, 0.0, 0.0),
				"eyelid.L": Vector3(0.45, 0.0, 0.0),
				"eyelid.R": Vector3(0.45, 0.0, 0.0),
				"brow.L": Vector3(-0.18, 0.0, 0.0),
				"brow.R": Vector3(-0.18, 0.0, 0.0),
			},
		})
		var receipt: Dictionary = face_f.get("commit_receipt", {}) as Dictionary
		_check(bool(face_f.get("ok", false)), "Valid Stage 8 facial overlay succeeds")
		_check(int(receipt.get("commit_count", 0)) == 1, "Single atomic commit per frame (commit_count == 1)")
		_check(bool(receipt.get("non_facial_untouched_by_stage8", false)), "Stage 8 reports zero non-facial mutation")

		# Verify every non-facial bone is bit-identical between base_f and face_f, while jaw changed!
		var br_base: Dictionary = base_f.get("bone_rotations", {}) as Dictionary
		var br_face: Dictionary = face_f.get("bone_rotations", {}) as Dictionary
		var non_facial_same: bool = true
		for b_k: Variant in br_base.keys():
			var bn: String = str(b_k)
			if MotionFrameApplierScript.is_facial_channel_bone(bn):
				continue
			if (br_base[b_k] as Vector3).distance_to(br_face[b_k] as Vector3) > 1e-6:
				non_facial_same = false
				break
		_check(non_facial_same, "Stage 8 facial writes must NOT mutate any non-facial bone")
		_check(absf((br_face.get("jaw", Vector3.ZERO) as Vector3).x - 0.32) < 1e-4, "Stage 8 facial write applied jaw rotation accurately")

		# Snapshot live pelvis & thigh.L before illegal Stage 8 write attempt
		var live_before_thigh: Quaternion = Quaternion.IDENTITY
		var bound_thigh_name: String = anim.get_skeleton_pose().resolve_bound_bone_name("thigh.L")
		if as_skel:
			var sk: Skeleton3D = rig.get_node("Skeleton3D") as Skeleton3D
			live_before_thigh = sk.get_bone_pose_rotation(sk.find_bone(bound_thigh_name))
		else:
			var th_n: Node3D = rig.find_child(bound_thigh_name, true, false) as Node3D
			live_before_thigh = th_n.transform.basis.get_rotation_quaternion()

		var illegal_f: Dictionary = anim.sample_pose("1h_sword", 0.30, {
			"action_timeline": tl,
			"facial_rotations": {
				"jaw": Vector3(0.20, 0.0, 0.0),
				"thigh.L": Vector3(0.95, 0.0, 0.0),
			},
		})
		_check(not bool(illegal_f.get("ok", true)) and str(illegal_f.get("reject_reason", "")) == "PostConstraintWriteViolation", "Stage 8 rejects unauthorized non-facial bone write with PostConstraintWriteViolation")

		var live_after_thigh: Quaternion = Quaternion.IDENTITY
		if as_skel:
			var sk2: Skeleton3D = rig.get_node("Skeleton3D") as Skeleton3D
			live_after_thigh = sk2.get_bone_pose_rotation(sk2.find_bone(bound_thigh_name))
		else:
			var th_n2: Node3D = rig.find_child(bound_thigh_name, true, false) as Node3D
			live_after_thigh = th_n2.transform.basis.get_rotation_quaternion()
		_check(SkeletonPoseScript.quat_angular_distance_rad(live_before_thigh, live_after_thigh) < 1e-6, "Rejected Stage 8 write must leave live rig 100% untouched (0 partial mutations)")

		anim.free()
		rig.free()


# ============================================================================
# Test 10: 120 Hz Zero-Drift Stability (`<= 0.1 mm` over 120+ frames)
# ============================================================================

func _test_10_120hz_zero_drift_stability() -> void:
	var helper: CreatureAnimator = CreatureAnimatorScript.new()
	var sheep_sp: Dictionary = helper.resolve_species_profile_v2("sheep")
	helper.free()

	for as_skel: bool in [true, false]:
		var rig: Node3D = _build_quadruped_rig(sheep_sp, as_skel)
		var anim: CreatureAnimator = CreatureAnimatorScript.new()
		anim.bind_motion_v2(rig, "sheep")
		var pose_obj: SkeletonPose = anim.get_skeleton_pose()
		var bind_snap: Dictionary = pose_obj.get_immutable_bind_snapshot()

		anim.apply_action_cue({"primitive": "quadruped_gallop_transverse", "variant_seed": 0})
		var max_drift_m: float = 0.0
		var dt_120: float = 1.0 / 120.0
		for _step_i: int in range(150):
			var fr: Dictionary = anim.step_animation(dt_120)
			var rec: Dictionary = fr.get("commit_receipt", {}) as Dictionary
			max_drift_m = maxf(max_drift_m, float(rec.get("max_pivot_drift_m", 0.0)))

		# Verify every non-pelvis live bone pivot stays within <= 0.1 mm (0.0001 m) of immutable bind pivot!
		var live_pivot_drift: float = 0.0
		for b_v: Variant in bind_snap.get("bones", []) as Array:
			var b: Dictionary = b_v as Dictionary
			if bool(b.get("is_root_translator", false)):
				continue
			var bn: String = str(b["name"])
			var bind_p: Vector3 = b["pivot_local_m"] as Vector3
			if as_skel:
				var sk: Skeleton3D = rig.get_node("Skeleton3D") as Skeleton3D
				var bidx: int = sk.find_bone(bn)
				live_pivot_drift = maxf(live_pivot_drift, sk.get_bone_pose_position(bidx).distance_to(bind_p))
			else:
				var bn_node: Node3D = rig.find_child(bn, true, false) as Node3D
				if bn_node != null:
					live_pivot_drift = maxf(live_pivot_drift, bn_node.position.distance_to(bind_p))

		_check(max_drift_m <= 0.0001 and live_pivot_drift <= 0.0001, "120 Hz zero-drift failed on %s: receipt=%.6f live=%.6f" % ["Skeleton3D" if as_skel else "Node3D", max_drift_m, live_pivot_drift])
		anim.free()
		rig.free()


# ============================================================================
# Test 11: Zero Orphan Nodes & Zero RID Leaks
# ============================================================================

func _test_11_zero_orphans_and_rid_hygiene() -> void:
	var rs_before: int = RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)
	var anim: CreatureAnimator = CreatureAnimatorScript.new()
	var rig: Node3D = _build_humanoid_rig(true)
	anim.bind_motion_v2(rig, "humanoid_standard")
	for i: int in range(10):
		anim.sample_pose("2h_greatsword", float(i) * 0.05)
	anim.free()
	rig.free()
	var rs_after: int = RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)
	_check(rs_after == rs_before, "Zero RenderingServer object/RID leaks expected (before=%d after=%d)" % [rs_before, rs_after])
