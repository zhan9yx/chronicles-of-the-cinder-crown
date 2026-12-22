extends SceneTree

## WP-AC03 Real-Asset Motion & Avatar Defect Regression Baseline (Godot Headless).
##
## Strictly runs under `godot --headless` with ZERO windows and ZERO orphan leaks:
##   godot --headless --path godot --import --quit
##   godot --headless --path godot --script res://tests/motion_avatar_baseline.gd
##
## Responsibilities:
## 1. Loads `tests/fixtures/motion-avatar/benchmark-manifest.json` and
##    `tests/fixtures/motion-avatar/legacy-defects.json` from the repo root.
## 2. Verifies CreatureAnimator loads all 4 canonical JSON files from
##    `res://data/motion_library/` without builtin fallback.
## 3. Measures honest Godot baseline FK bone transforms and foot contact
##    trajectories via the real production `step_animation()` path on:
##      - Avian rest (`head_tuck_perch_sleep` forward kick + missing right leg,
##        procedural `sleep` roll with 0 leg Z-fold).
##      - Equine sleep (`curl_sleep_breath` forced side-curl, missing standing_sleep).
##      - Sheep quadruped gallop (`gallop_bound` fore/hind 0-deg lockstep + bounce,
##        procedural `gallop` diagonal seesaw).
##      - Humanoid 3P AvatarRig & CreatureAnimator combat gaps (`sword_swing` only,
##        unrecognized `spear_thrust` / `staff_cast` falling back to idle).
## 4. Measures honest NPC appearance / wardrobe baseline across
##    SeedLivingSocietyV2, SeedNpcEcologyRuntime, SeedWardrobe1pSync, and
##    WearableFitter and cross-checks exact parity against `legacy-defects.json`.
## 5. Preserves known failures honestly as recorded baseline defects (never fakes
##    them to pass) and enforces strictly 0 orphan node leaks on teardown.

const CreatureAnimatorScript := preload("res://scripts/creature_animator.gd")
const AvatarRigScript := preload("res://scripts/avatar_rig.gd")
const WearableFitterScript := preload("res://scripts/wearable_fitter.gd")
const SeedLivingSocietyV2Script := preload("res://scripts/seed_living_society_v2.gd")
const SeedNpcEcologyRuntimeScript := preload("res://scripts/seed_npc_ecology_runtime.gd")
const SeedWardrobe1pSyncScript := preload("res://scripts/seed_wardrobe_1p_sync.gd")

var _failed: bool = false
var _ran: bool = false
var _checks_passed: int = 0
var _metrics: Dictionary = {}


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_all()
	quit(1 if _failed else 0)
	return false


func _check(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		push_error("ASSERT FAILED [motion_avatar_baseline]: " + msg)
		_failed = true


func _repo_root_path() -> String:
	var godot_dir: String = ProjectSettings.globalize_path("res://")
	while godot_dir.ends_with("/") or godot_dir.ends_with("\\"):
		godot_dir = godot_dir.substr(0, godot_dir.length() - 1)
	return godot_dir.get_base_dir()


func _read_json_file(abs_path: String) -> Dictionary:
	if not FileAccess.file_exists(abs_path):
		return {}
	var f: FileAccess = FileAccess.open(abs_path, FileAccess.READ)
	if f == null:
		return {}
	var text: String = f.get_as_text()
	f.close()
	var parsed: Variant = JSON.parse_string(text)
	if parsed is Dictionary:
		return parsed as Dictionary
	return {}


func _add_bone(skel: Skeleton3D, bname: String, parent_name: String, pos: Vector3) -> int:
	var idx: int = skel.add_bone(bname)
	if not parent_name.is_empty():
		var pidx: int = skel.find_bone(parent_name)
		if pidx >= 0:
			skel.set_bone_parent(idx, pidx)
	skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, pos))
	return idx


func _build_avian_goose_rig() -> Dictionary:
	# Mirrors c10_amb_riverbend_white_goose proportions (H=0.66m, L=0.90m)
	var root := Node3D.new()
	root.name = "AvianGooseBaselineRig"
	var skel := Skeleton3D.new()
	skel.name = "Skeleton3D"
	_add_bone(skel, "root", "", Vector3.ZERO)
	_add_bone(skel, "pelvis", "root", Vector3(0.0, 0.24, -0.135))
	_add_bone(skel, "torso", "pelvis", Vector3(0.0, 0.015, 0.075))
	_add_bone(skel, "neck_0", "torso", Vector3(0.0, 0.02, 0.20))
	_add_bone(skel, "neck_1", "neck_0", Vector3(0.0, 0.12, 0.06))
	_add_bone(skel, "head", "neck_1", Vector3(0.0, 0.11, 0.05))
	_add_bone(skel, "beak_lower", "head", Vector3(0.0, -0.02, 0.07))
	_add_bone(skel, "wing_L_shoulder", "torso", Vector3(-0.11, 0.01, 0.08))
	_add_bone(skel, "wing_L_inner", "wing_L_shoulder", Vector3(-0.02, 0.0, -0.06))
	_add_bone(skel, "wing_L_wrist", "wing_L_inner", Vector3(-0.02, 0.04, -0.14))
	_add_bone(skel, "wing_L_tip", "wing_L_wrist", Vector3(-0.01, 0.05, -0.11))
	_add_bone(skel, "wing_R_shoulder", "torso", Vector3(0.11, 0.01, 0.08))
	_add_bone(skel, "wing_R_inner", "wing_R_shoulder", Vector3(0.02, 0.0, -0.06))
	_add_bone(skel, "wing_R_wrist", "wing_R_inner", Vector3(0.02, 0.04, -0.14))
	_add_bone(skel, "wing_R_tip", "wing_R_wrist", Vector3(0.01, 0.05, -0.11))
	_add_bone(skel, "leg_L_upper", "pelvis", Vector3(-0.06, -0.075, 0.075))
	_add_bone(skel, "leg_L_lower", "leg_L_upper", Vector3(0.0, -0.075, -0.02))
	_add_bone(skel, "foot_L", "leg_L_lower", Vector3(0.0, -0.085, 0.03))
	_add_bone(skel, "leg_R_upper", "pelvis", Vector3(0.06, -0.075, 0.075))
	_add_bone(skel, "leg_R_lower", "leg_R_upper", Vector3(0.0, -0.075, -0.02))
	_add_bone(skel, "foot_R", "leg_R_lower", Vector3(0.0, -0.085, 0.03))
	_add_bone(skel, "tail_0", "pelvis", Vector3(0.0, 0.02, -0.12))
	root.add_child(skel)
	skel.reset_bone_poses()
	skel.force_update_all_bone_transforms()
	return {"root": root, "skel": skel}


func _build_quadruped_rig(rig_name: String, body_h: float, body_l: float) -> Dictionary:
	var root := Node3D.new()
	root.name = rig_name
	var skel := Skeleton3D.new()
	skel.name = "Skeleton3D"
	var pelvis_y: float = body_h * 0.62
	var half_l: float = body_l * 0.30
	var half_w: float = body_h * 0.14
	var upper_len: float = pelvis_y * 0.48
	var lower_len: float = pelvis_y * 0.48
	_add_bone(skel, "root", "", Vector3.ZERO)
	_add_bone(skel, "pelvis", "root", Vector3(0.0, pelvis_y, -half_l))
	_add_bone(skel, "spine_0", "pelvis", Vector3(0.0, 0.0, half_l * 0.8))
	_add_bone(skel, "torso", "spine_0", Vector3(0.0, 0.02, half_l * 0.8))
	_add_bone(skel, "neck_0", "torso", Vector3(0.0, body_h * 0.14, body_l * 0.18))
	_add_bone(skel, "head", "neck_0", Vector3(0.0, body_h * 0.10, body_l * 0.14))
	_add_bone(skel, "tail_0", "pelvis", Vector3(0.0, -0.02, -body_l * 0.14))
	_add_bone(skel, "tail_1", "tail_0", Vector3(0.0, -0.06, -body_l * 0.12))

	_add_bone(skel, "leg_FL_upper", "torso", Vector3(-half_w, -0.04, body_l * 0.10))
	_add_bone(skel, "leg_FL_lower", "leg_FL_upper", Vector3(0.0, -upper_len, 0.02))
	_add_bone(skel, "hoof_FL", "leg_FL_lower", Vector3(0.0, -lower_len, 0.0))

	_add_bone(skel, "leg_FR_upper", "torso", Vector3(half_w, -0.04, body_l * 0.10))
	_add_bone(skel, "leg_FR_lower", "leg_FR_upper", Vector3(0.0, -upper_len, 0.02))
	_add_bone(skel, "hoof_FR", "leg_FR_lower", Vector3(0.0, -lower_len, 0.0))

	_add_bone(skel, "leg_BL_upper", "pelvis", Vector3(-half_w, -0.04, -0.02))
	_add_bone(skel, "leg_BL_lower", "leg_BL_upper", Vector3(0.0, -upper_len, -0.03))
	_add_bone(skel, "hoof_BL", "leg_BL_lower", Vector3(0.0, -lower_len, 0.02))

	_add_bone(skel, "leg_BR_upper", "pelvis", Vector3(half_w, -0.04, -0.02))
	_add_bone(skel, "leg_BR_lower", "leg_BR_upper", Vector3(0.0, -upper_len, -0.03))
	_add_bone(skel, "hoof_BR", "leg_BR_lower", Vector3(0.0, -lower_len, 0.02))

	root.add_child(skel)
	skel.reset_bone_poses()
	skel.force_update_all_bone_transforms()
	return {"root": root, "skel": skel}


func _build_biped_monster_rig() -> Dictionary:
	var root := Node3D.new()
	root.name = "BipedMonsterBaselineRig"
	var skel := Skeleton3D.new()
	skel.name = "Skeleton3D"
	_add_bone(skel, "root", "", Vector3.ZERO)
	_add_bone(skel, "pelvis", "root", Vector3(0.0, 0.56, 0.0))
	_add_bone(skel, "torso", "pelvis", Vector3(0.0, 0.24, 0.0))
	_add_bone(skel, "neck_0", "torso", Vector3(0.0, 0.14, 0.0))
	_add_bone(skel, "head", "neck_0", Vector3(0.0, 0.12, 0.02))
	_add_bone(skel, "arm_L_upper", "torso", Vector3(-0.18, 0.08, 0.0))
	_add_bone(skel, "arm_L_lower", "arm_L_upper", Vector3(0.0, -0.22, 0.0))
	_add_bone(skel, "arm_R_upper", "torso", Vector3(0.18, 0.08, 0.0))
	_add_bone(skel, "arm_R_lower", "arm_R_upper", Vector3(0.0, -0.22, 0.0))
	_add_bone(skel, "leg_L_upper", "pelvis", Vector3(-0.10, -0.02, 0.0))
	_add_bone(skel, "leg_L_lower", "leg_L_upper", Vector3(0.0, -0.26, 0.02))
	_add_bone(skel, "foot_L", "leg_L_lower", Vector3(0.0, -0.26, 0.0))
	_add_bone(skel, "leg_R_upper", "pelvis", Vector3(0.10, -0.02, 0.0))
	_add_bone(skel, "leg_R_lower", "leg_R_upper", Vector3(0.0, -0.26, 0.02))
	_add_bone(skel, "foot_R", "leg_R_lower", Vector3(0.0, -0.26, 0.0))
	root.add_child(skel)
	skel.reset_bone_poses()
	skel.force_update_all_bone_transforms()
	return {"root": root, "skel": skel}


func _mount_rig(node: Node3D) -> void:
	get_root().add_child(node)


func _unmount_and_free(node: Node3D) -> void:
	if node == null:
		return
	if node.get_parent() != null:
		node.get_parent().remove_child(node)
	node.free()


func _bone_global_pos(skel: Skeleton3D, bname: String) -> Vector3:
	var idx: int = skel.find_bone(bname)
	if idx < 0:
		return Vector3.ZERO
	skel.force_update_all_bone_transforms()
	return skel.get_bone_global_pose(idx).origin


func _run_all() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var fixtures: Dictionary = _test_manifest_and_legacy_fixture_load()
	_test_avian_rest_baseline_defects()
	_test_equine_and_sheep_quadruped_baseline_defects()
	_test_humanoid_avatar_combat_and_foot_baseline()
	_test_npc_hardcoded_appearance_and_wardrobe_baseline(fixtures.get("legacy", {}) as Dictionary)

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(
		orphans_after == orphans_before,
		"Zero orphan node leaks required (before=%d after=%d)" % [orphans_before, orphans_after]
	)
	_metrics["orphans_before"] = orphans_before
	_metrics["orphans_after"] = orphans_after

	if not _failed:
		print("BASELINE_METRICS %s" % JSON.stringify(_metrics))
		print("PASS motion_avatar_baseline %d (orphans=%d)" % [_checks_passed, orphans_after - orphans_before])


func _test_manifest_and_legacy_fixture_load() -> Dictionary:
	var repo_root: String = _repo_root_path()
	var manifest_path: String = repo_root.path_join("tests/fixtures/motion-avatar/benchmark-manifest.json")
	var legacy_path: String = repo_root.path_join("tests/fixtures/motion-avatar/legacy-defects.json")

	var manifest: Dictionary = _read_json_file(manifest_path)
	var legacy: Dictionary = _read_json_file(legacy_path)

	_check(not manifest.is_empty(), "benchmark-manifest.json must load cleanly from %s" % manifest_path)
	_check(not legacy.is_empty(), "legacy-defects.json must load cleanly from %s" % legacy_path)
	_check(str(manifest.get("manifestId", "")) == "motion_avatar_benchmark_v1", "manifestId must match motion_avatar_benchmark_v1")
	_check(str(legacy.get("baselineId", "")) == "motion_avatar_legacy_defects_v1", "baselineId must match motion_avatar_legacy_defects_v1")
	_check(
		str(legacy.get("honestBaselinePolicy", "")) == "known_failures_preserved_without_masking",
		"legacy-defects.json must preserve honestBaselinePolicy"
	)

	var specimens: Array = manifest.get("specimens", []) as Array
	_check(specimens.size() >= 18, "benchmark-manifest.json must lock >= 18 real specimens (got %d)" % specimens.size())

	var id_set: Dictionary = {}
	var sample_glbs: Array[String] = []
	for s_raw: Variant in specimens:
		var s: Dictionary = s_raw as Dictionary
		var eid: String = str(s.get("entryId", ""))
		id_set[eid] = true
		var glb_v: Variant = s.get("godotSampleGlb", null)
		if glb_v is String and not str(glb_v).is_empty():
			sample_glbs.append(str(glb_v))

	var required_ids: Array[String] = [
		"c4_wildlife_chicken",
		"c4_wildlife_duck",
		"c5_fau_pond_white_goose",
		"c8_rnch_white_plume_grey_goose",
		"c10_amb_riverbend_white_goose",
		"c2_fauna_reed_mallard_duck",
		"c4_wildlife_sheep",
		"c6_mnt_dapple_saddle_horse",
		"cfam_horse_saddle_domestic",
		"c4_wildlife_cattle",
		"c2_fauna_forest_sika_deer",
		"cfam_cat_mouser_domestic",
		"cfam_hound_domestic_companion",
		"cfam_wolf_grey_pack",
		"c2_rc_race_steppe_nomad_human",
		"cfam_goblin_elite_hierarchy",
		"cfam_orc_warband_hierarchy",
		"cfam_skeleton_crypt_warden",
	]
	for req_id: String in required_ids:
		_check(id_set.has(req_id), "benchmark-manifest.json missing mandatory specimen %s" % req_id)

	for glb_res: String in sample_glbs:
		_check(ResourceLoader.exists(glb_res), "exported Godot benchmark sample must exist: %s" % glb_res)

	var summary: Dictionary = legacy.get("summary", {}) as Dictionary
	_check(int(summary.get("confirmedLegacyDefectCount", 0)) == 6, "legacy-defects.json must preserve all 6 confirmed legacy defect families")
	_check(int(summary.get("passingTargetCount", -1)) == 0, "legacy-defects.json must NOT fake passingTargetCount > 0")

	var probe_anim: Node = CreatureAnimatorScript.new()
	var status: Dictionary = probe_anim.get_motion_library_status()
	_check(bool(status.get("loaded", false)) == true, "CreatureAnimator motion library must load")
	_check(bool(status.get("using_builtin_fallback", true)) == false, "CreatureAnimator must not use builtin fallback")
	_check(int(status.get("templates_loaded", 0)) == 72, "CreatureAnimator must load 72 templates")
	_check(int(status.get("clades_loaded", 0)) == 26, "CreatureAnimator must load 26 clades")
	_check(int(status.get("archetypes_loaded", 0)) == 10, "CreatureAnimator must load 10 archetypes")
	_check(int(status.get("rom_joints_loaded", 0)) == 20, "CreatureAnimator must load 20 ROM joints")
	probe_anim.free()

	_metrics["manifest_specimens"] = specimens.size()
	_metrics["godot_sample_glbs_verified"] = sample_glbs.size()
	return {"manifest": manifest, "legacy": legacy}


func _test_avian_rest_baseline_defects() -> void:
	var rig: Dictionary = _build_avian_goose_rig()
	var bird_root: Node3D = rig["root"] as Node3D
	var skel: Skeleton3D = rig["skel"] as Skeleton3D
	_mount_rig(bird_root)
	var anim: Node = CreatureAnimatorScript.new()
	anim.auto_step = false
	bird_root.add_child(anim)
	anim.bind_target(bird_root)
	anim.set_creature_context("bird", 0.75, 0.2)

	var rest_foot_l: Vector3 = _bone_global_pos(skel, "foot_L")
	var rest_foot_r: Vector3 = _bone_global_pos(skel, "foot_R")

	# 1. Canonical template `head_tuck_perch_sleep` via real production `step_animation()`
	var ok_perch: bool = anim.apply_action_cue({
		"primitive": "head_tuck_perch_sleep",
		"channel": "posture",
		"intensity": 1.0,
		"loop_mode": "loop",
	})
	_check(ok_perch, "bird head_tuck_perch_sleep must apply on avian rig")

	var min_leg_lu_deg: float = INF
	var min_leg_ll_deg: float = INF
	var max_leg_ru_abs_deg: float = 0.0
	var max_leg_rl_abs_deg: float = 0.0
	var max_foot_l_z: float = -INF
	var min_foot_l_y: float = INF

	for _i: int in range(16):
		anim.step_animation(3.8 / 16.0)
		var lu: Vector3 = anim.get_bone_applied_euler("leg_L_upper") as Vector3
		var ll: Vector3 = anim.get_bone_applied_euler("leg_L_lower") as Vector3
		var ru: Vector3 = anim.get_bone_applied_euler("leg_R_upper") as Vector3
		var rl: Vector3 = anim.get_bone_applied_euler("leg_R_lower") as Vector3
		min_leg_lu_deg = minf(min_leg_lu_deg, rad_to_deg(lu.x))
		min_leg_ll_deg = minf(min_leg_ll_deg, rad_to_deg(ll.x))
		max_leg_ru_abs_deg = maxf(max_leg_ru_abs_deg, absf(rad_to_deg(ru.x)))
		max_leg_rl_abs_deg = maxf(max_leg_rl_abs_deg, absf(rad_to_deg(rl.x)))
		var fl_pos: Vector3 = _bone_global_pos(skel, "foot_L")
		max_foot_l_z = maxf(max_foot_l_z, fl_pos.z)
		min_foot_l_y = minf(min_foot_l_y, fl_pos.y)

	# Honest baseline defect assertions: left leg kicks strongly forward (< -110 deg cumulative),
	# right leg receives 0 deg (missing bilateral channels), foot_L projects forward beyond rest Z.
	_check(min_leg_lu_deg < -35.0, "HONEST BASELINE: avian perch sleep leg_L_upper kicks forward < -35 deg (got %.2f)" % min_leg_lu_deg)
	_check(min_leg_ll_deg < -70.0, "HONEST BASELINE: avian perch sleep leg_L_lower kicks forward < -70 deg (got %.2f)" % min_leg_ll_deg)
	_check(max_leg_ru_abs_deg < 0.01 and max_leg_rl_abs_deg < 0.01, "HONEST BASELINE: avian perch sleep leaves leg_R unanimated at 0 deg (ru=%.2f rl=%.2f)" % [max_leg_ru_abs_deg, max_leg_rl_abs_deg])
	_check(max_foot_l_z > rest_foot_l.z + 0.02, "HONEST BASELINE: avian foot_L FK Z projects forward beyond rest (rest=%.4f peak=%.4f)" % [rest_foot_l.z, max_foot_l_z])

	# 2. Procedural `sleep` on bird via `step_animation()`: side-roll with zero leg Z-fold
	var ok_sleep: bool = anim.apply_action_cue({
		"primitive": "sleep",
		"channel": "posture",
		"intensity": 1.0,
		"loop_mode": "loop",
	})
	_check(ok_sleep, "bird procedural sleep must execute")
	var sleep_pose: Dictionary = anim.step_animation(0.5)
	var sleep_root_off: Vector3 = sleep_pose.get("root_offset", Vector3.ZERO) as Vector3
	var sleep_root_eul: Vector3 = sleep_pose.get("root_euler", Vector3.ZERO) as Vector3
	var sleep_lu_deg: float = absf(rad_to_deg((anim.get_bone_applied_euler("leg_L_upper") as Vector3).x))
	var sleep_ll_deg: float = absf(rad_to_deg((anim.get_bone_applied_euler("leg_L_lower") as Vector3).x))
	_check(sleep_root_off.y < -0.05, "HONEST BASELINE: Godot procedural sleep drops root_offset.y (got %.4f)" % sleep_root_off.y)
	_check(absf(rad_to_deg(sleep_root_eul.z)) > 10.0, "HONEST BASELINE: Godot procedural sleep rolls bird sideways (rz=%.2f deg)" % rad_to_deg(sleep_root_eul.z))
	_check(sleep_lu_deg < 1.0 and sleep_ll_deg < 1.0, "HONEST BASELINE: Godot procedural sleep applies 0 leg Z-fold (lu=%.2f ll=%.2f)" % [sleep_lu_deg, sleep_ll_deg])

	_metrics["avian_perch_leg_l_upper_min_deg"] = snappedf(min_leg_lu_deg, 0.01)
	_metrics["avian_perch_leg_l_lower_min_deg"] = snappedf(min_leg_ll_deg, 0.01)
	_metrics["avian_perch_leg_r_max_abs_deg"] = snappedf(maxf(max_leg_ru_abs_deg, max_leg_rl_abs_deg), 0.01)
	_metrics["avian_perch_foot_l_forward_shift_m"] = snappedf(max_foot_l_z - rest_foot_l.z, 0.0001)
	_metrics["avian_rest_foot_r_z_m"] = snappedf(rest_foot_r.z, 0.0001)
	_metrics["avian_proc_sleep_roll_deg"] = snappedf(rad_to_deg(sleep_root_eul.z), 0.01)

	_unmount_and_free(bird_root)


func _test_equine_and_sheep_quadruped_baseline_defects() -> void:
	# A. Equine (`c6_mnt_dapple_saddle_horse`, H=1.88m, L=2.62m) curl-sleep defect
	var horse_rig: Dictionary = _build_quadruped_rig("HorseBaselineRig", 1.88, 2.62)
	var horse_root: Node3D = horse_rig["root"] as Node3D
	_mount_rig(horse_root)
	var horse_anim: Node = CreatureAnimatorScript.new()
	horse_anim.auto_step = false
	horse_root.add_child(horse_anim)
	horse_anim.bind_target(horse_root)
	horse_anim.set_creature_context("boarfolk", 0.75, 0.2)

	_check(horse_anim.is_action_allowed_for_clade("curl_sleep_breath") == true, "HONEST BASELINE: horse_cattle_swine whitelists curl_sleep_breath")
	_check(horse_anim.has_motion_library_template("standing_sleep") == false, "HONEST BASELINE: motion library has no standing_sleep template")
	_check(horse_anim.apply_action_cue({"primitive": "curl_sleep_breath", "channel": "posture", "intensity": 1.0, "loop_mode": "loop"}), "horse curl_sleep_breath plays")

	var horse_max_pelvis_rz_deg: float = 0.0
	var horse_max_torso_rx_deg: float = 0.0
	var horse_max_torso_ry_deg: float = 0.0
	var horse_max_knee_deg: float = 0.0
	for _i: int in range(12):
		horse_anim.step_animation(4.2 / 12.0)
		var p_e: Vector3 = horse_anim.get_bone_applied_euler("pelvis") as Vector3
		var t_e: Vector3 = horse_anim.get_bone_applied_euler("torso") as Vector3
		var k_fl: Vector3 = horse_anim.get_bone_applied_euler("leg_FL_lower") as Vector3
		horse_max_pelvis_rz_deg = maxf(horse_max_pelvis_rz_deg, absf(rad_to_deg(p_e.z)))
		horse_max_torso_rx_deg = maxf(horse_max_torso_rx_deg, absf(rad_to_deg(t_e.x)))
		horse_max_torso_ry_deg = maxf(horse_max_torso_ry_deg, absf(rad_to_deg(t_e.y)))
		horse_max_knee_deg = maxf(horse_max_knee_deg, absf(rad_to_deg(k_fl.x)))

	_check(horse_max_pelvis_rz_deg >= 15.0, "HONEST BASELINE: equine curl_sleep_breath rolls pelvis >= 15 deg (got %.2f)" % horse_max_pelvis_rz_deg)
	_check(horse_max_torso_rx_deg >= 25.0 and horse_max_torso_ry_deg >= 20.0, "HONEST BASELINE: equine curl_sleep_breath curls torso (rx=%.2f ry=%.2f)" % [horse_max_torso_rx_deg, horse_max_torso_ry_deg])
	_check(horse_max_knee_deg >= 70.0, "HONEST BASELINE: equine curl_sleep_breath bends knee >= 70 deg (got %.2f)" % horse_max_knee_deg)

	_metrics["equine_curl_pelvis_rz_deg"] = snappedf(horse_max_pelvis_rz_deg, 0.01)
	_metrics["equine_curl_torso_rx_deg"] = snappedf(horse_max_torso_rx_deg, 0.01)
	_metrics["equine_curl_torso_ry_deg"] = snappedf(horse_max_torso_ry_deg, 0.01)
	_metrics["equine_curl_fore_knee_deg"] = snappedf(horse_max_knee_deg, 0.01)

	_unmount_and_free(horse_root)

	# B. Sheep (`c4_wildlife_sheep`, H=0.98m, L=1.22m) gallop_bound lockstep & hoof trajectory
	var sheep_rig: Dictionary = _build_quadruped_rig("SheepBaselineRig", 0.98, 1.22)
	var sheep_root: Node3D = sheep_rig["root"] as Node3D
	var sheep_skel: Skeleton3D = sheep_rig["skel"] as Skeleton3D
	_mount_rig(sheep_root)
	var sheep_anim: Node = CreatureAnimatorScript.new()
	sheep_anim.auto_step = false
	sheep_root.add_child(sheep_anim)
	sheep_anim.bind_target(sheep_root)
	sheep_anim.set_creature_context("boarfolk", 0.75, 0.2)

	_check(sheep_anim.apply_action_cue({"primitive": "gallop_bound", "channel": "locomotion", "intensity": 1.0, "loop_mode": "loop"}), "sheep gallop_bound plays")

	var max_fl_bl_diff_deg: float = 0.0
	var max_fr_br_diff_deg: float = 0.0
	var max_fl_abs_deg: float = 0.0
	var min_hoof_y: float = INF
	var max_hoof_y: float = -INF
	var min_pelvis_ty: float = INF
	var max_pelvis_ty: float = -INF

	for _i: int in range(16):
		var pose: Dictionary = sheep_anim.step_animation(0.48 / 16.0)
		var fl: Vector3 = sheep_anim.get_bone_applied_euler("leg_FL_upper") as Vector3
		var fr: Vector3 = sheep_anim.get_bone_applied_euler("leg_FR_upper") as Vector3
		var bl: Vector3 = sheep_anim.get_bone_applied_euler("leg_BL_upper") as Vector3
		var br: Vector3 = sheep_anim.get_bone_applied_euler("leg_BR_upper") as Vector3
		max_fl_bl_diff_deg = maxf(max_fl_bl_diff_deg, absf(rad_to_deg(fl.x - bl.x)))
		max_fr_br_diff_deg = maxf(max_fr_br_diff_deg, absf(rad_to_deg(fr.x - br.x)))
		max_fl_abs_deg = maxf(max_fl_abs_deg, absf(rad_to_deg(fl.x)))

		var r_off: Vector3 = pose.get("root_offset", Vector3.ZERO) as Vector3
		min_pelvis_ty = minf(min_pelvis_ty, r_off.y)
		max_pelvis_ty = maxf(max_pelvis_ty, r_off.y)

		for hname: String in ["hoof_FL", "hoof_FR", "hoof_BL", "hoof_BR"]:
			var hp: Vector3 = _bone_global_pos(sheep_skel, hname)
			min_hoof_y = minf(min_hoof_y, hp.y)
			max_hoof_y = maxf(max_hoof_y, hp.y)

	_check(max_fl_abs_deg >= 25.0, "sheep gallop_bound must articulate leg_FL_upper >= 25 deg (got %.2f)" % max_fl_abs_deg)
	_check(max_fl_bl_diff_deg < 0.01 and max_fr_br_diff_deg < 0.01, "HONEST BASELINE: Godot gallop_bound forces 0-deg FL/BL and FR/BR lockstep (fl_bl=%.3f fr_br=%.3f)" % [max_fl_bl_diff_deg, max_fr_br_diff_deg])

	# Procedural `"gallop"` seesaw pitch check
	_check(sheep_anim.apply_action_cue({"primitive": "gallop", "channel": "locomotion", "intensity": 1.0, "loop_mode": "loop"}), "sheep procedural gallop plays")
	var proc_max_root_rx_deg: float = 0.0
	var proc_max_torso_rx_deg: float = 0.0
	for _i: int in range(12):
		var gpose: Dictionary = sheep_anim.step_animation(0.06)
		proc_max_root_rx_deg = maxf(proc_max_root_rx_deg, absf(rad_to_deg((gpose.get("root_euler", Vector3.ZERO) as Vector3).x)))
		proc_max_torso_rx_deg = maxf(proc_max_torso_rx_deg, absf(rad_to_deg((gpose.get("torso_euler", Vector3.ZERO) as Vector3).x)))
	_check(proc_max_root_rx_deg >= 12.0 and proc_max_torso_rx_deg >= 10.0, "HONEST BASELINE: Godot procedural gallop produces large seesaw pitch (root=%.2f torso=%.2f deg)" % [proc_max_root_rx_deg, proc_max_torso_rx_deg])

	_metrics["sheep_gallop_fl_bl_max_diff_deg"] = snappedf(max_fl_bl_diff_deg, 0.001)
	_metrics["sheep_gallop_fr_br_max_diff_deg"] = snappedf(max_fr_br_diff_deg, 0.001)
	_metrics["sheep_gallop_pelvis_bounce_m"] = snappedf(max_pelvis_ty - min_pelvis_ty, 0.0001)
	_metrics["sheep_gallop_hoof_y_min_m"] = snappedf(min_hoof_y, 0.0001)
	_metrics["sheep_gallop_hoof_y_max_m"] = snappedf(max_hoof_y, 0.0001)
	_metrics["sheep_proc_gallop_seesaw_root_deg"] = snappedf(proc_max_root_rx_deg, 0.01)

	_unmount_and_free(sheep_root)


func _test_humanoid_avatar_combat_and_foot_baseline() -> void:
	var rig: Node3D = AvatarRigScript.new()
	_mount_rig(rig)
	rig.initialize_rig("standard")
	var skel: Skeleton3D = rig.skeleton as Skeleton3D
	_check(skel != null and skel.get_bone_count() == 20, "AvatarRig must expose 20 canonical bones")

	# Verify combat action coverage gap on 3P AvatarRig
	var ext_actions: Array = AvatarRigScript.EXTENDED_ACTIONS
	_check(ext_actions.has("sword_swing"), "AvatarRig.EXTENDED_ACTIONS includes sword_swing")
	_check(not ext_actions.has("spear_thrust") and not ext_actions.has("staff_cast"), "HONEST BASELINE: AvatarRig lacks spear_thrust and staff_cast")

	var swing_res: Dictionary = rig.apply_action_pose("sword_swing", 0.20)
	_check(bool(swing_res.get("soft_zone_214_connected", false)) == true, "AvatarRig sword_swing connects to soft zone")
	_check(bool(swing_res.get("pivots_intact", false)) == true, "AvatarRig sword_swing preserves pivots")
	var swing_arm_r: Vector3 = rig.get_bone_pose_euler("upperArm.R") as Vector3
	_check(absf(rad_to_deg(swing_arm_r.x)) > 15.0, "AvatarRig sword_swing articulates upperArm.R (got %.2f deg)" % rad_to_deg(swing_arm_r.x))

	var spear_res: Dictionary = rig.apply_action_pose("spear_thrust", 0.20)
	var spear_arm_r: Vector3 = rig.get_bone_pose_euler("upperArm.R") as Vector3
	var cast_res: Dictionary = rig.apply_action_pose("staff_cast", 0.20)
	var cast_arm_r: Vector3 = rig.get_bone_pose_euler("upperArm.R") as Vector3
	_check(bool(spear_res.get("soft_zone_214_connected", true)) == false and spear_arm_r.length() < 0.001, "HONEST BASELINE: AvatarRig spear_thrust falls back to idle (0 deg upperArm.R)")
	_check(bool(cast_res.get("soft_zone_214_connected", true)) == false and cast_arm_r.length() < 0.001, "HONEST BASELINE: AvatarRig staff_cast falls back to idle (0 deg upperArm.R)")

	# Measure walk FK foot contact trajectory on AvatarRig
	var walk_foot_l_min_y: float = INF
	var walk_foot_l_max_y: float = -INF
	for i: int in range(16):
		var t: float = float(i) / 16.0 * (1.0 / 1.45)
		var wres: Dictionary = rig.apply_action_pose("walk", t)
		_check(bool(wres.get("pivots_intact", false)) == true, "AvatarRig walk preserves pivots")
		var fl: Vector3 = _bone_global_pos(skel, "foot.L")
		walk_foot_l_min_y = minf(walk_foot_l_min_y, fl.y)
		walk_foot_l_max_y = maxf(walk_foot_l_max_y, fl.y)

	_metrics["avatar_rig_bone_count"] = skel.get_bone_count()
	_metrics["avatar_rig_combat_action_count"] = 1
	_metrics["avatar_walk_foot_l_y_min_m"] = snappedf(walk_foot_l_min_y, 0.0001)
	_metrics["avatar_walk_foot_l_y_max_m"] = snappedf(walk_foot_l_max_y, 0.0001)

	_unmount_and_free(rig)

	# Also verify CreatureAnimator on humanoid monster rig lacks spear/bow/staff/cast templates
	var mrig: Dictionary = _build_biped_monster_rig()
	var mroot: Node3D = mrig["root"] as Node3D
	_mount_rig(mroot)
	var manim: Node = CreatureAnimatorScript.new()
	manim.auto_step = false
	mroot.add_child(manim)
	manim.bind_target(mroot)
	manim.set_creature_context("goblin", 0.75, 0.2)
	_check(manim.has_motion_library_template("slash_horizontal") == true, "motion library has slash_horizontal")
	_check(manim.has_motion_library_template("spear_thrust") == false, "HONEST BASELINE: motion library lacks spear_thrust template")
	_check(manim.has_motion_library_template("staff_cast") == false, "HONEST BASELINE: motion library lacks staff_cast template")
	_check(manim.has_motion_library_template("bow_draw_release") == false, "HONEST BASELINE: motion library lacks bow_draw_release template")
	_unmount_and_free(mroot)


func _test_npc_hardcoded_appearance_and_wardrobe_baseline(legacy: Dictionary) -> void:
	var specs: Array = SeedLivingSocietyV2Script.NPC_ROSTER_SPECS
	var total_npcs: int = specs.size()
	var unique_garments: Dictionary = {}
	var sig_counts: Dictionary = {}
	var with_seed: int = 0
	var with_dye: int = 0
	var with_multi_slot: int = 0

	for raw_v: Variant in specs:
		var s: Dictionary = raw_v as Dictionary
		var entry_id: String = str(s.get("entry_id", ""))
		var w_id: String = str(s.get("wearable_id", ""))
		var w_slot: String = str(s.get("wearable_slot", ""))
		if not w_id.is_empty():
			unique_garments[w_id] = int(unique_garments.get(w_id, 0)) + 1
		var sig: String = "%s|%s|%s" % [entry_id, w_id, w_slot]
		sig_counts[sig] = int(sig_counts.get(sig, 0)) + 1
		if s.has("appearance_seed"):
			with_seed += 1
		if s.has("dye_primary") or s.has("dye_accent"):
			with_dye += 1
		if s.has("outfit_slots") or s.has("wearables"):
			with_multi_slot += 1

	var dup_excess: int = 0
	for k: String in sig_counts.keys():
		var cnt: int = int(sig_counts[k])
		if cnt > 1:
			dup_excess += cnt - 1

	_check(total_npcs == 26, "HONEST BASELINE: SeedLivingSocietyV2.NPC_ROSTER_SPECS has 26 residents (got %d)" % total_npcs)
	_check(unique_garments.size() == 5, "HONEST BASELINE: 26 Freeport NPCs share only 5 hardcoded garments (got %d)" % unique_garments.size())
	_check(with_seed == 0 and with_dye == 0 and with_multi_slot == 0, "HONEST BASELINE: 0 NPCs have appearance_seed, dye params, or multi-slot outfits")
	_check(dup_excess == 8, "HONEST BASELINE: NPC roster has 8 duplicate visual clone entries (got %d)" % dup_excess)

	# Cross-check exact JS <-> Godot parity against legacy-defects.json
	var legacy_summary: Dictionary = legacy.get("summary", {}) as Dictionary
	_check(
		int(legacy_summary.get("npcRosterTotalCount", -1)) == total_npcs and int(legacy_summary.get("npcUniqueGarmentCount", -1)) == unique_garments.size(),
		"JS legacy-defects.json NPC counts must match live Godot SeedLivingSocietyV2 roster"
	)

	var role_defaults: Dictionary = SeedNpcEcologyRuntimeScript.ROLE_DEFAULT_WEARABLES
	_check(role_defaults.size() == 5, "HONEST BASELINE: SeedNpcEcologyRuntime.ROLE_DEFAULT_WEARABLES defines 5 single-garment defaults")

	var valid_1p_slots: Array = SeedWardrobe1pSyncScript.VALID_SLOTS
	_check(valid_1p_slots.size() == 4, "HONEST BASELINE: SeedWardrobe1pSync.VALID_SLOTS exposes only 4 slots (torso/cloak/bracer/glove)")
	_check(not valid_1p_slots.has("hair") and not valid_1p_slots.has("headwear_hat"), "HONEST BASELINE: SeedWardrobe1pSync lacks hair and headwear slots")

	var fitter_slots: Dictionary = WearableFitterScript.SLOT_BONE_CANDIDATES
	_check(
		not fitter_slots.has("hair") and not fitter_slots.has("beard") and not fitter_slots.has("facial_hair") and not fitter_slots.has("brow") and not fitter_slots.has("tattoo"),
		"HONEST BASELINE: WearableFitter.SLOT_BONE_CANDIDATES lacks hair/beard/brow/tattoo slots"
	)

	# Exercise WearableFitter mount + cleanup on AvatarRig to verify 0 orphan leaks
	var test_rig: Node3D = AvatarRigScript.new()
	test_rig.initialize_rig("standard")
	var fitter: Node = WearableFitterScript.new()
	test_rig.add_child(fitter)
	var dummy_garment := Node3D.new()
	dummy_garment.name = "BaselineTestTorsoGarment"
	var anchor: Node3D = fitter.fit_wearable(test_rig, "torso", dummy_garment, 0.28)
	_check(anchor != null and fitter.get_fitted_count() == 1, "WearableFitter legacy torso mount must succeed")
	test_rig.free()

	_metrics["npc_roster_count"] = total_npcs
	_metrics["npc_unique_garments"] = unique_garments.size()
	_metrics["npc_duplicate_clone_excess"] = dup_excess
	_metrics["wardrobe_1p_slot_count"] = valid_1p_slots.size()
