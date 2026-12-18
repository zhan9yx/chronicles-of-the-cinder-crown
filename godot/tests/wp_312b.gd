extends SceneTree

## Ticket 312B Headless Acceptance Test (`H`).
## Covers:
## - Option B eye pipeline (recessed orbital socket, layered micro-voxel, ZERO SphereMesh,
##   hard-edged integer-stepped blink shutter, nocturnal dilation/glow, hostile mood_tint)
## - Turn 25 motionProfile.{anatomicalPreset, bendSign, wingBind, attackStyle} & motionFit
## - Species suite: lop-eared rabbit, pigeon, red fox, goblin, wolf, frog, winged creature,
##   dual-claw crab, deer, and earless creature
## - 1 mm (0.001 m) ground contact IK tolerance (accept <= 1 mm, reject > 1 mm)
## - Oral closure, 4-segment folded wing, 17 expressions, weapon trail local space,
##   rigid vs SkinnedMesh dual path, and clone bone isolation (zero cross-clone bleed).

const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const FacialChannelsScript = preload("res://scripts/facial_channels.gd")

var _failed: bool = false
var _ran: bool = false


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_all_tests()
	if _failed:
		quit(1)
	else:
		quit(0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("ASSERT FAILED [312b]: " + msg)
		_failed = true


func _make_species_rig(bone_names: Array) -> Dictionary:
	var nodes: Dictionary = {}
	for b: Variant in bone_names:
		nodes[str(b)] = Transform3D.IDENTITY
	return nodes


func _run_all_tests() -> void:
	_test_option_b_eye_pipeline_and_17_expressions()
	_test_species_suite_turn25_and_contact_ik_1mm()
	_test_four_segment_wings_oral_closure_and_weapon_trail()
	_test_dual_path_and_clone_isolation()
	if not _failed:
		print("PASS 312b 4")


func _test_option_b_eye_pipeline_and_17_expressions() -> void:
	var anim: Node = CreatureAnimatorScript.new()
	anim.bind_skeleton(
		_make_species_rig(["pelvis", "torso", "head", "jaw", "ear_L", "ear_R"]),
		{
			"family_id": "red_fox",
			"archetype": "quadruped",
			"has_ears": true,
			"motion_profile": {
				"anatomicalPreset": "canid",
				"bendSign": 1,
				"wingBind": "spread",
				"attackStyle": "canid_lunge_bite",
				"orbital_socket_depth_vox": 2,
			},
		}
	)

	# 1. blink: hard-edged integer-stepped shutter (0..4) & ZERO SphereMesh
	var blink_pose: Dictionary = anim.sample_pose({"primitive": "idle", "eye_state": "blink"}, 0.5, [])
	var f_blink: Dictionary = blink_pose["facial"]
	_assert(f_blink["uses_sphere_mesh"] == false, "Option B eye must never use SphereMesh")
	_assert(int(f_blink["orbital_socket_depth_vox"]) >= 1, "recessed orbital socket depth >= 1")
	_assert(int(f_blink["shutter_step"]) == 4, "blink at peak must hit integer shutter step 4")
	_assert(is_equal_approx(float(f_blink["blink_closed"]), 1.0), "quantized blink must equal 1.0 at step 4")

	# 2. nocturnal: pupil dilation + emissive glow
	var noc_pose: Dictionary = anim.sample_pose({"primitive": "scan", "eye_state": "nocturnal"}, 0.2, [])
	var f_noc: Dictionary = noc_pose["facial"]
	_assert(float(f_noc["pupil_dilation"]) >= 0.85, "nocturnal must dilate pupil")
	_assert(float(f_noc["night_glow"]) >= 0.65, "nocturnal must activate eyeshine glow")

	# 3. hostile: mood_tint crimson shift
	var host_pose: Dictionary = anim.sample_pose({"primitive": "attack", "eye_state": "hostile", "expression": "hostile"}, 0.3, [])
	var f_host: Dictionary = host_pose["facial"]
	var tint: Color = f_host["mood_tint"]
	_assert(tint.r > 0.85 and tint.g < 0.35, "hostile eye state must apply red mood_tint")

	# 4. All 17 facial expressions valid
	_assert(FacialChannelsScript.EXPRESSIONS_17.size() == 17, "must support all 17 facial expressions")
	for expr_name: Variant in FacialChannelsScript.EXPRESSIONS_17:
		var ep: Dictionary = anim.sample_pose({"primitive": "idle", "expression": str(expr_name)}, 0.25, [])
		_assert(str(ep["facial"]["expression"]) == str(expr_name), "expression %s must resolve" % str(expr_name))
	anim.free()


func _test_species_suite_turn25_and_contact_ik_1mm() -> void:
	var species_specs: Array = [
		{"id": "lop_eared_rabbit", "arch": "quadruped", "preset": "plantigrade", "bend": 1, "wing": "spread", "atk": "nimble_stab", "ears": true, "droop": -0.65, "h": 0.36},
		{"id": "pigeon", "arch": "avian_winged", "preset": "avian", "bend": -1, "wing": "folded", "atk": "beak_peck_spur", "ears": false, "droop": 0.0, "h": 0.28},
		{"id": "red_fox", "arch": "quadruped", "preset": "canid", "bend": 1, "wing": "spread", "atk": "canid_lunge_bite", "ears": true, "droop": 0.0, "h": 0.58},
		{"id": "goblin", "arch": "biped", "preset": "humanoid", "bend": 1, "wing": "spread", "atk": "nimble_stab", "ears": true, "droop": 0.0, "h": 1.12},
		{"id": "wolf", "arch": "quadruped", "preset": "canid", "bend": 1, "wing": "spread", "atk": "canid_lunge_bite", "ears": true, "droop": 0.0, "h": 0.96},
		{"id": "frog", "arch": "quadruped", "preset": "plantigrade", "bend": 1, "wing": "spread", "atk": "tongue_snap", "ears": false, "droop": 0.0, "h": 0.20},
		{"id": "griffin", "arch": "avian_winged", "preset": "avian", "bend": -1, "wing": "spread", "atk": "raptor_talon_dive", "ears": true, "droop": 0.0, "h": 1.65},
		{"id": "sand_crab", "arch": "crustacean_arachnid", "preset": "arachnid", "bend": 1, "wing": "spread", "atk": "spider_fang_stab", "ears": false, "droop": 0.0, "h": 0.48},
		{"id": "deer", "arch": "quadruped", "preset": "ungulate", "bend": 1, "wing": "spread", "atk": "antler_gore", "ears": true, "droop": 0.0, "h": 1.68},
		{"id": "earless_serpent", "arch": "serpentine", "preset": "serpentine", "bend": 1, "wing": "spread", "atk": "tail_whip", "ears": false, "droop": 0.0, "h": 0.45},
	]

	for s: Variant in species_specs:
		var spec: Dictionary = s
		var anim: Node = CreatureAnimatorScript.new()
		anim.bind_skeleton(
			_make_species_rig(["pelvis", "torso", "head", "jaw", "leg_L_upper", "leg_L_lower", "leg_R_upper", "leg_R_lower"]),
			{
				"family_id": spec["id"],
				"archetype": spec["arch"],
				"has_ears": spec["ears"],
				"body_height_m": spec["h"],
				"motion_profile": {
					"anatomicalPreset": spec["preset"],
					"bendSign": spec["bend"],
					"wingBind": spec["wing"],
					"attackStyle": spec["atk"],
					"ear_droop_rad": spec["droop"],
				},
			}
		)
		var ok_pose: Dictionary = anim.sample_pose(
			{"primitive": "walk", "expression": "alert"},
			0.4,
			[{"id": "L", "grounded": true, "ground_y": 0.0, "hip_y": float(spec["h"]) * 0.55, "reach_m": float(spec["h"]) * 0.85}]
		)
		_assert(ok_pose["ok"] == true, "species %s grounded contact within 1mm must pass" % str(spec["id"]))
		_assert(int(ok_pose["bend_sign"]) == int(spec["bend"]), "species %s must preserve bendSign" % str(spec["id"]))
		if not bool(spec["ears"]):
			_assert(ok_pose["facial"]["ear_l_rot"] == Vector3.ZERO, "earless species %s must keep zero ear rotation" % str(spec["id"]))

		# Exceeding 1 mm tolerance (0.0025 m > 0.001 m) must be rejected explicitly
		var bad_pose: Dictionary = anim.sample_pose(
			{"primitive": "walk"},
			0.4,
			[{"id": "L", "grounded": true, "ground_y": 0.0, "unsolvable_error_m": 0.0025}]
		)
		_assert(bad_pose["ok"] == false, "contact error > 1mm must be rejected")
		_assert(str(bad_pose["reject_reason"]) == "GroundContactToleranceExceeded", "must return GroundContactToleranceExceeded")
		anim.free()


func _test_four_segment_wings_oral_closure_and_weapon_trail() -> void:
	var pigeon: Node = CreatureAnimatorScript.new()
	pigeon.bind_skeleton(
		_make_species_rig(["pelvis", "torso", "head", "jaw", "wing_L_shoulder", "wing_L_inner", "wing_L_wrist", "wing_L_tip", "wing_R_shoulder", "wing_R_inner", "wing_R_wrist", "wing_R_tip"]),
		{
			"family_id": "pigeon",
			"archetype": "avian_winged",
			"has_wings": true,
			"motion_profile": {"anatomicalPreset": "avian", "bendSign": -1, "wingBind": "folded", "attackStyle": "beak_peck_spur"},
		}
	)
	var idle_p: Dictionary = pigeon.sample_pose({"primitive": "idle", "expression": "neutral"}, 0.2, [])
	_assert(idle_p["wing_segment_angles_deg"].size() == 4, "must drive 4-segment wings")
	_assert(absf(float(idle_p["wing_segment_angles_deg"][2])) <= 45.0, "folded wing wrist angle must stay <= 45 deg")
	_assert(idle_p["facial"]["mouth_closed"] == true, "idle mouth must remain closed")
	_assert(idle_p["local_spaces"].has("toe_tip") and idle_p["local_spaces"].has("mouth") and idle_p["local_spaces"].has("wing") and idle_p["local_spaces"].has("weapon"), "independent local spaces required")

	var goblin: Node = CreatureAnimatorScript.new()
	goblin.bind_skeleton(
		_make_species_rig(["pelvis", "torso", "head", "arm_L_upper", "arm_L_lower", "arm_R_upper", "arm_R_lower"]),
		{"family_id": "goblin", "archetype": "biped", "motion_profile": {"anatomicalPreset": "humanoid", "bendSign": 1, "attackStyle": "nimble_stab"}}
	)
	var atk_p: Dictionary = goblin.sample_pose({"primitive": "attack_nimble_stab", "expression": "hostile"}, 0.35, [])
	_assert(atk_p["weapon_trail_points"].size() >= 3, "combat attack must emit weapon trail points")
	_assert(float(atk_p["bone_rotations"]["arm_R_lower"].x) <= 0.0, "elbow flexion must stay <= 0.0")
	pigeon.free()
	goblin.free()


func _test_dual_path_and_clone_isolation() -> void:
	# SkinnedMesh path via Skeleton3D
	var skel: Skeleton3D = Skeleton3D.new()
	skel.add_bone("pelvis")
	skel.add_bone("torso")
	skel.set_bone_parent(1, 0)
	var skinned_anim: Node = CreatureAnimatorScript.new()
	var s_bind: Dictionary = skinned_anim.bind_skeleton(skel, {"family_id": "wolf", "archetype": "quadruped", "clone_id": "wolf_skinned"})
	_assert(str(s_bind["path_mode"]) == "skinned_mesh", "Skeleton3D must route to skinned_mesh path")

	# Two rigid clones must never share bone state
	var clone_a: Node = CreatureAnimatorScript.new()
	var clone_b: Node = CreatureAnimatorScript.new()
	var shared_def: Dictionary = _make_species_rig(["pelvis", "torso", "head"])
	clone_a.bind_skeleton(shared_def, {"family_id": "goblin", "archetype": "biped", "clone_id": "goblin_a"})
	clone_b.bind_skeleton(shared_def, {"family_id": "goblin", "archetype": "biped", "clone_id": "goblin_b"})
	var pose_a: Dictionary = clone_a.sample_pose({"primitive": "attack_nimble_stab"}, 0.3, [])
	var pose_b: Dictionary = clone_b.sample_pose({"primitive": "idle"}, 0.0, [])
	_assert(str(pose_a["instance_id"]) != str(pose_b["instance_id"]), "clones must have distinct instance_ids")
	_assert(pose_a["bone_rotations"]["torso"] != pose_b["bone_rotations"]["torso"], "clone A attack must not bleed into clone B idle")
	clone_a.free()
	clone_b.free()
	skinned_anim.free()
	skel.free()
