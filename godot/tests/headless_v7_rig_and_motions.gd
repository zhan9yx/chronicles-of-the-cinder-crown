extends SceneTree

## V7-CHAR-3 Headless Acceptance Suite:
## Verifies Prototype v7 27-Bone Teardown Rigging, 9 Base Sockets + 8 Facial Anchors,
## 14 Combat Weapon Sets + Armory GLB C-Grip Alignment, 0 Joint-Detachment Seams across
## 39 Key Motions, 17-Race Stature Scaling (1.02m..2.08m), Studio/Assembler Integration,
## and Strictly 0 Orphan Node Leaks.
##
## Run headless:
##   godot --headless --path godot --script res://tests/headless_v7_rig_and_motions.gd

const AvatarRigScript := preload("res://scripts/avatar_rig.gd")
const CharacterAssemblerScript := preload("res://scripts/character_assembler.gd")
const StudioAvatarScript := preload("res://scripts/studio_stage_avatar.gd")
const AppearanceDraftScript := preload("res://scripts/appearance_draft.gd")
const Armory := preload("res://scripts/seed_armory.gd")
const Wardrobe1P := preload("res://scripts/seed_wardrobe_1p_sync.gd")
const Grip := preload("res://scripts/seed_fp_grip.gd")

const KEY_MOTIONS_39: Array = [
	# Locomotion (14)
	"idle", "walk", "jog", "run", "sprint", "backstep",
	"jump", "fall", "land", "crouch", "crouch_walk", "climb", "swim", "mount_ride",
	# Combat (15)
	"combo_slash_1", "combo_slash_2", "combo_slash_3", "heavy_cleave",
	"shield_block", "guard", "parry", "bow_draw", "bow_release",
	"cast", "cast_channel", "dual_flurry", "dodge", "hit_react", "death",
	# Life & Social Emotes (10)
	"wave_greet", "talk_gesture", "talk_emphatic", "sit_chair", "eat_seated",
	"smith_hammer", "harvest_gather", "cheer_celebrate", "bow_courtesy", "warm_hands_fire",
]

var _passed: int = 0
var _failed: int = 0
var _ran: bool = false


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		printerr("FAIL [v7_rig_and_motions]: ", msg)


func _is_finite_vec3(v: Vector3) -> bool:
	return is_finite(v.x) and is_finite(v.y) and is_finite(v.z)


func _run() -> void:
	if _ran:
		return
	_ran = true
	var orphans_start: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_27_bones_landmarks_and_seams_json()
	_test_sockets_and_facial_anchors()
	_test_14_combat_sets_and_armory_cgrip()
	_test_39_motions_cohesion_grounding_and_silhouettes()
	_test_17_race_stature_scaling()
	_test_studio_and_assembler_v7_integration()

	await process_frame
	var orphans_end: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_end - orphans_start
	_check(orphan_delta == 0, "Zero orphan leaks required (delta=%d)" % orphan_delta)

	if _failed == 0:
		print("PASS headless_v7_rig_and_motions passed=%d failed=0 orphan_delta=%d" % [_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_v7_rig_and_motions passed=%d failed=%d orphan_delta=%d" % [_passed, _failed, orphan_delta])
		quit(1)


func _test_27_bones_landmarks_and_seams_json() -> void:
	var rig: AvatarRig = AvatarRigScript.new()
	root.add_child(rig)
	var init: Dictionary = rig.initialize_rig_v2("standard", {
		"include_facial_bones": true,
		"include_split_skirt_bones": true,
		"enable_motion_v2": true,
	})
	_check(int(init.get("bone_count", 0)) == 27, "v7 rig has exactly 27 bones (20+5+2)")
	_check(str(init.get("proportion_spec_version", "")) == "v7_teardown_27b", "v7 proportion spec active")
	_check(is_equal_approx(AvatarRigScript.V7_BODY_PITCH_M, 0.03125), "Body pitch is 3.125cm")
	_check(is_equal_approx(AvatarRigScript.V7_HAND_PITCH_M, 0.015625), "C-grip hand pitch is 1.5625cm")
	_check(is_equal_approx(AvatarRigScript.V7_HEAD_OPTION3_PITCH_M, 0.0125), "Option-3 head pitch is 1.25cm")

	var metrics: Dictionary = rig.get_v7_rig_metrics()
	var ly: Dictionary = metrics.get("landmarks_y_m", {}) as Dictionary
	var H: float = float(metrics.get("stature_m", 1.714))
	_check(absf(H - 1.714) < 0.001, "Standard reference stature is 1.714m (got %.4f)" % H)

	var expected_ratios: Dictionary = {
		"root": 0.0,
		"foot.L": 0.060,
		"shin.L": 0.264,
		"thigh.L": 0.465,
		"pelvis": 0.540,
		"spine": 0.620,
		"chest": 0.720,
		"upperArm.L": 0.808,
		"shoulder.L": 0.825,
		"neck": 0.840,
		"head": 0.870,
	}
	for bn: String in expected_ratios.keys():
		var actual_ratio: float = float(ly.get(bn, -1.0)) / H
		var target_ratio: float = float(expected_ratios[bn])
		_check(absf(actual_ratio - target_ratio) <= 0.0015, "Landmark %s ratio %.4f == %.4f" % [bn, actual_ratio, target_ratio])

	# Immutable bone indices across LOD0..2
	var snap0: Dictionary = rig.get_bone_index_snapshot()
	for lod: int in [0, 1, 2, 0]:
		var sw: Dictionary = rig.switch_lod(lod)
		_check(bool(sw.get("indices_preserved", false)) and rig.get_bone_index_snapshot() == snap0, "LOD%d preserves all 27 bone indices" % lod)

	# Verify hero_motion_seams_v1.json includes locked v7TeardownSkeleton & preserves schemaVersion=1
	var seams_path: String = ProjectSettings.globalize_path("res://../data/characters/hero_motion_seams_v1.json")
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(seams_path))
	_check(parsed is Dictionary, "hero_motion_seams_v1.json parses as Dictionary")
	if parsed is Dictionary:
		var sd: Dictionary = parsed as Dictionary
		_check(int(sd.get("schemaVersion", 0)) == 1, "hero_motion_seams_v1.json preserves schemaVersion=1")
		var v7s: Dictionary = sd.get("v7TeardownSkeleton", {}) as Dictionary
		_check(str(v7s.get("specVersion", "")) == "v7_teardown_27b", "hero_motion_seams_v1.json declares v7_teardown_27b")
		_check(int(v7s.get("boneCount", 0)) == 27, "hero_motion_seams_v1.json defines 27 bones")
		var races_map: Dictionary = v7s.get("racialStatures17Meters", {}) as Dictionary
		_check(races_map.size() == 17, "hero_motion_seams_v1.json defines all 17 racial statures")

	root.remove_child(rig)
	rig.free()


func _test_sockets_and_facial_anchors() -> void:
	var rig: AvatarRig = AvatarRigScript.new()
	root.add_child(rig)
	rig.initialize_rig_v2("standard", {"include_facial_bones": true, "include_split_skirt_bones": true, "enable_motion_v2": true})
	_check(AvatarRigScript.BASE_SOCKETS_9.size() == 9, "BASE_SOCKETS_9 has 9 sockets")
	_check(AvatarRigScript.EXTENSION_ANCHORS_8.size() == 8, "EXTENSION_ANCHORS_8 has 8 facial/head anchors")
	_check(rig.list_all_socket_ids().size() == 17, "Total socket + anchor count is 17")

	# Verify 1.5625cm C-grip palm pocket bilateral symmetry
	var gl: Vector3 = (AvatarRigScript.BASE_SOCKETS_9["grip.L"] as Dictionary)["pos"] as Vector3
	var gr: Vector3 = (AvatarRigScript.BASE_SOCKETS_9["grip.R"] as Dictionary)["pos"] as Vector3
	_check(is_equal_approx(gl.x, 0.015625) and is_equal_approx(gr.x, -0.015625), "C-grip sockets sit 1 hand-vox medial toward thumb split")
	_check(is_equal_approx(gl.y, -0.0625) and is_equal_approx(gr.y, -0.0625), "C-grip sockets sit 4 hand-vox below wrist pivot")
	_check(is_equal_approx(gl.z, 0.015625) and is_equal_approx(gr.z, 0.015625), "C-grip sockets sit 1 hand-vox forward in palm pocket")

	# Verify Option-3 1.25cm head crown & face plane alignment
	var crown_w: Transform3D = rig.get_socket_world_transform("head.crown")
	_check(absf(crown_w.origin.y - 1.7412) < 0.01, "head.crown sits cleanly atop Option-3 20-vox bare skull (y=%.4f)" % crown_w.origin.y)
	var face_w: Transform3D = rig.get_socket_world_transform("head.face")
	_check(face_w.origin.z > 0.095, "head.face sits on Option-3 front face plane (z=%.4f)" % face_w.origin.z)

	for sid: String in rig.list_all_socket_ids():
		var xf: Transform3D = rig.get_socket_world_transform(sid)
		_check(_is_finite_vec3(xf.origin), "Socket %s resolves finite world position" % sid)

	root.remove_child(rig)
	rig.free()


func _test_14_combat_sets_and_armory_cgrip() -> void:
	var host := Node3D.new()
	root.add_child(host)
	var rig: AvatarRig = AvatarRigScript.new()
	rig.name = "HeroAvatarRigV2"
	host.add_child(rig)
	rig.initialize_rig_v2("standard", {"include_facial_bones": true, "include_split_skirt_bones": true, "enable_motion_v2": true})

	# 1. All 14 combat weapon sets via Motion v2 pipeline
	_check(AvatarRigScript.COMBAT_SETS_14.size() == 14, "COMBAT_SETS_14 has 14 weapon sets")
	for cset_v: Variant in AvatarRigScript.COMBAT_SETS_14:
		var cset: String = str(cset_v)
		for sample_t: float in [0.10, 0.28, 0.52]:
			var res: Dictionary = rig.apply_combat_set_v2(cset, sample_t)
			_check(bool(res.get("ok", false)), "Combat set %s ok at t=%.2f" % [cset, sample_t])
			_check(bool(res.get("pivots_intact", false)), "Combat set %s preserves protected pivots" % cset)

	# 2. Representative real catalog weapon GLBs across all core weapon classes (zero floating / wrist clip)
	var wardrobe := Wardrobe1P.new()
	host.add_child(wardrobe)
	wardrobe.attach_to_world(null, null, null, null, host)
	var tested_kinds: Dictionary = {}
	var target_kinds: Array = ["sword", "shield", "greatsword", "axe", "dual_blades", "bow", "crossbow", "staff", "wand", "spear"]
	for wid: String in Armory.ids():
		var prof: Dictionary = Armory.profile(wid)
		var kind: String = str(prof.get("kind", ""))
		if not target_kinds.has(kind) or tested_kinds.has(kind):
			continue
		tested_kinds[kind] = wid
		_check(wardrobe.equip_catalog_weapon(wid), "Equip real GLB %s (%s)" % [wid, kind])
		var act: String = {"shield": "guard", "bow": "draw", "crossbow": "aim", "spear": "thrust", "staff": "cast"}.get(kind, "light")
		wardrobe.play_catalog_action(act, 1.0)
		rig.apply_action_pose("walk", 0.25)
		wardrobe.step_catalog_action(0.12)
		var mounts: Dictionary = wardrobe.get_3p_weapon_mount_state()
		_check(not mounts.is_empty(), "%s mounted on C-grip socket" % wid)
		for side_arm: String in ["L", "R"]:
			var elbow_q: Quaternion = rig.skeleton.get_bone_pose_rotation(rig.skeleton.find_bone("forearm." + side_arm))
			_check(elbow_q.angle_to(Quaternion.IDENTITY) <= 2.35, "%s (%s) elbow.%s within 2.35 rad" % [wid, kind, side_arm])
		for skey: String in mounts.keys():
			var sock: BoneAttachment3D = rig.skeleton.get_node("WeaponSocket_" + skey.replace(".", "_")) as BoneAttachment3D
			var model: Node3D = sock.get_child(0) as Node3D
			var contact_local: Vector3 = Grip.vec3(prof.secondary_m if (kind == "dual_blades" and skey == "grip.L") else prof.grip_m, Vector3.INF)
			var slip: float = model.to_global(contact_local).distance_to(rig.get_socket_world_transform(skey).origin)
			_check(is_finite(slip) and slip <= 0.001, "%s (%s) %s C-grip slip %.6fm <= 0.001m" % [wid, kind, skey, slip])
		if str(prof.get("hand", "")) == "two" and not (kind in ["dual_blades", "bow"]):
			var prim: String = "L" if str(prof.get("primary_side", "right")) == "left" else "R"
			var other: String = "grip.R" if prim == "L" else "grip.L"
			var sock_p: BoneAttachment3D = rig.skeleton.get_node("WeaponSocket_grip_" + prim) as BoneAttachment3D
			var model_p: Node3D = sock_p.get_child(0) as Node3D
			var sec_slip: float = model_p.to_global(Grip.vec3(prof.secondary_m, Vector3.INF)).distance_to(rig.get_socket_world_transform(other).origin)
			_check(is_finite(sec_slip) and sec_slip <= 0.001, "%s (%s) support %s slip %.6fm <= 0.001m" % [wid, kind, other, sec_slip])
		_check(rig.verify_pivots_intact(), "%s preserves protected pivots" % wid)

	_check(tested_kinds.size() >= 8, "Verified at least 8 core weapon classes via real armory GLBs (got %d)" % tested_kinds.size())
	wardrobe.detach_from_world()
	host.free()


func _test_39_motions_cohesion_grounding_and_silhouettes() -> void:
	var rig: AvatarRig = AvatarRigScript.new()
	root.add_child(rig)
	rig.initialize_rig_v2("standard", {"include_facial_bones": true, "include_split_skirt_bones": true, "enable_motion_v2": false})
	var skel: Skeleton3D = rig.skeleton

	# Capture exact rest segment lengths between every bone and its parent (excluding pelvis->root which translates)
	var rest_lengths: Dictionary = {}
	for i: int in range(skel.get_bone_count()):
		var bn: String = skel.get_bone_name(i)
		var pidx: int = skel.get_bone_parent(i)
		if pidx < 0 or bn == "pelvis":
			continue
		var d: float = skel.get_bone_global_rest(i).origin.distance_to(skel.get_bone_global_rest(pidx).origin)
		rest_lengths[i] = d

	# Sample all 39 key motions across 4 timestamps
	var idle_min_y: float = 1e9
	var idle_max_y: float = -1e9
	for act_v: Variant in KEY_MOTIONS_39:
		var act: String = str(act_v)
		for sample_t: float in [0.0, 0.25, 0.50, 0.75]:
			var res: Dictionary = rig.apply_action_pose(act, sample_t)
			_check(bool(res.get("soft_zone_214_connected", false)), "Motion %s connected at t=%.2f" % [act, sample_t])
			_check(bool(res.get("pivots_intact", false)), "Motion %s preserves pivots at t=%.2f" % [act, sample_t])
			skel.force_update_all_bone_transforms()

			# Zero joint detachment: every child bone distance to parent equals rest length within 0.5mm!
			for bi_v: Variant in rest_lengths.keys():
				var bi: int = int(bi_v)
				var pidx: int = skel.get_bone_parent(bi)
				var cur_d: float = skel.get_bone_global_pose(bi).origin.distance_to(skel.get_bone_global_pose(pidx).origin)
				var drift: float = absf(cur_d - float(rest_lengths[bi]))
				_check(drift <= 0.0005, "%s@%.2f bone %s zero detachment drift=%.6fm" % [act, sample_t, skel.get_bone_name(bi), drift])

			var sl: float = rig.get_bone_pose_euler("shin.L").x
			var sr: float = rig.get_bone_pose_euler("shin.R").x
			var fl: float = rig.get_bone_pose_euler("forearm.L").x
			var fr: float = rig.get_bone_pose_euler("forearm.R").x
			_check(sl >= 0.0 and sl <= 2.301 and sr >= 0.0 and sr <= 2.301, "%s@%.2f knees within [0, 2.30]" % [act, sample_t])
			_check(fl <= 0.0 and fl >= -2.351 and fr <= 0.0 and fr >= -2.351, "%s@%.2f elbows within [-2.35, 0]" % [act, sample_t])

			if act == "idle":
				var py: float = rig.get_pelvis_pose_offset().y
				idle_min_y = minf(idle_min_y, py)
				idle_max_y = maxf(idle_max_y, py)

	_check((idle_max_y - idle_min_y) <= 0.003, "Grounded idle vertical bob <= 3.0mm (got %.4fm)" % (idle_max_y - idle_min_y))

	# Silhouette sanity checks on flagship upgraded poses
	rig.apply_action_pose("wave_greet", 0.12)
	skel.force_update_all_bone_transforms()
	var wave_hand_y: float = skel.get_bone_global_pose(skel.find_bone("hand.R")).origin.y
	var wave_sh_y: float = skel.get_bone_global_pose(skel.find_bone("shoulder.R")).origin.y
	_check(wave_hand_y > wave_sh_y + 0.12, "wave_greet lifts right hand cleanly above shoulder (hand=%.3f > sh=%.3f)" % [wave_hand_y, wave_sh_y])

	rig.apply_action_pose("bow_draw", 0.02)
	var nock_elbow_r: float = rig.get_bone_pose_euler("forearm.R").x
	rig.apply_action_pose("bow_draw", 0.72)
	_check(absf(rig.get_bone_pose_euler("forearm.L").x) < 0.20, "bow_draw keeps left bow arm extended straight")
	_check(rig.get_bone_pose_euler("forearm.R").x < -1.60 and rig.get_bone_pose_euler("forearm.R").x < nock_elbow_r - 0.80, "bow_draw pulls right draw arm progressively & tightly to cheek")

	rig.apply_action_pose("mount_ride", 0.25)
	_check(rig.get_bone_pose_euler("thigh.L").z < -0.28 and rig.get_bone_pose_euler("thigh.R").z > 0.28, "mount_ride abducts thighs cleanly around saddle")
	_check(rig.get_bone_pose_euler("upperArm.L").x < -0.50 and rig.get_bone_pose_euler("forearm.L").x < -0.75, "mount_ride holds reins forward")

	rig.apply_action_pose("death", 1.2)
	var death_a: Vector3 = rig.get_bone_pose_euler("upperArm.R")
	rig.apply_action_pose("death", 4.0)
	_check(rig.get_bone_pose_euler("upperArm.R").is_equal_approx(death_a), "death remains frozen post-settle")

	root.remove_child(rig)
	rig.free()


func _test_17_race_stature_scaling() -> void:
	_check(AvatarRigScript.RACE_STATURE_PROFILES_17.size() == 17, "All 17 playable racial statures defined")
	var min_h: float = 99.0
	var max_h: float = 0.0
	for race_id_v: Variant in AvatarRigScript.RACE_STATURE_PROFILES_17.keys():
		var race_id: String = str(race_id_v)
		var spec: Dictionary = AvatarRigScript.RACE_STATURE_PROFILES_17[race_id] as Dictionary
		var expected_h: float = float(spec["stature_m"])
		min_h = minf(min_h, expected_h)
		max_h = maxf(max_h, expected_h)

		var rig: AvatarRig = AvatarRigScript.new()
		root.add_child(rig)
		var res: Dictionary = rig.initialize_rig_for_race(race_id, {"enable_motion_v2": true})
		_check(int(res.get("bone_count", 0)) == 27, "%s scales 27-bone skeleton cleanly" % race_id)
		var metrics: Dictionary = rig.get_v7_rig_metrics()
		var H: float = float(metrics.get("stature_m", 0.0))
		_check(absf(H - expected_h) < 0.002, "%s stature %.3fm matches %.3fm" % [race_id, H, expected_h])
		var ly: Dictionary = metrics.get("landmarks_y_m", {}) as Dictionary
		_check(absf(float(ly.get("pelvis", 0.0)) / H - 0.540) < 0.002, "%s preserves 54%% pelvis ratio" % race_id)
		_check(absf(float(ly.get("shoulder.L", 0.0)) / H - 0.825) < 0.002, "%s preserves 82.5%% shoulder ratio" % race_id)
		_check(absf(float(ly.get("head", 0.0)) / H - 0.870) < 0.002, "%s preserves 87%% head ratio" % race_id)
		var pose_r: Dictionary = rig.apply_action_pose("walk", 0.30)
		_check(bool(pose_r.get("pivots_intact", false)), "%s walk pose preserves protected pivots" % race_id)
		root.remove_child(rig)
		rig.free()

	_check(absf(min_h - 1.02) < 0.01 and absf(max_h - 2.08) < 0.01, "17-race stature span covers 1.02m..2.08m (got %.2f..%.2f)" % [min_h, max_h])


func _test_studio_and_assembler_v7_integration() -> void:
	var host := Node3D.new()
	root.add_child(host)
	var rig: AvatarRig = AvatarRigScript.new()
	host.add_child(rig)
	rig.initialize_rig_v2("standard", {"include_facial_bones": true, "include_split_skirt_bones": true, "enable_motion_v2": true})

	var assembler: CharacterAssembler = CharacterAssemblerScript.new()
	host.add_child(assembler)
	var bind_res: Dictionary = assembler.bind_avatar(rig, null, "v7_hero_test")
	_check(bool(bind_res.get("ok", false)) and bool(bind_res.get("v7_seam_ok", false)), "CharacterAssembler bind_avatar validates v7 seams")

	var studio_avatar := StudioAvatarScript.new()
	studio_avatar.bind(rig, assembler, false)
	var draft := AppearanceDraftScript.new()
	var recipe: Dictionary = draft.build_default_recipe_for_race("c2_rc_race_morningstar_human")
	var app_res: Dictionary = studio_avatar.apply(recipe, true, false)
	_check(bool(app_res.get("ok", false)), "StudioStageAvatar apply succeeds")
	_check(bool(app_res.get("v7_rig_bound", false)) and bool(app_res.get("v7_seam_ok", false)), "StudioStageAvatar binds v7 seam guards cleanly")
	_check(bool(assembler.get_assembly_snapshot().get("v7_seam_ok", false)), "CharacterAssembler snapshot exposes v7_seam_ok=true")

	assembler.teardown()
	host.free()
