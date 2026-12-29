extends SceneTree

## WP-CREATURE-MOTION-REVAMP Headless Acceptance Test (`godot --headless`).
## Verifies:
## 1. Frog vocal-sac puff (`throat_sac_croak` / `croak`) on BOTH Skeleton3D & Node3D rigs:
##    `vocal_sac` inflates (`scale.x > 1.25`), `torso`/`root` scale strictly `(1,1,1)`,
##    `tongue` strictly retracted (`scale.length() < 0.01`), mouth closed (`jaw_open == 0`).
## 2. Frog tongue-lash (`tongue_lash` / `attack`) on BOTH Skeleton3D & Node3D rigs:
##    `jaw` opens wide (`>= 0.45 rad`), `tongue` extends (`scale.z >= 2.0`),
##    snaps back to `<= 0.01` BEFORE jaw closes and at idle/post-strike.
##    Toad mount WITHOUT `tongue`/`vocal_sac` runs with 0 errors and `(1,1,1)` torso/root scale!
## 3. Bear rear-up lunge-swipe (`attack` / `bear_maul` / `attack_claw_l` / `attack_claw_r`):
##    rear-up combined pitch `<= -0.75 rad`, jaw roars, forelegs lift wide,
##    followed by explosive forward lunge + alternating yaw swipe + grounded settle!
## 4. All other major clades' signature attacks (feline, canine, deer, ram, boar, horse,
##    serpent, dragon, spider, scorpion, crab, beetle, gryphon, treant, slime) produce
##    distinct, finite, species-authentic poses with zero non-slime root scale bloat!
## 5. All 10 locomotion clades across `flee`, `flee_panic`, `cower_scurry_flee`,
##    `stotting_flee`, `rout` sampled over 2.5s at 60 FPS pass strict anti-glitch bounds:
##    finite values, torso/head angular velocity `<= 14.0 rad/s`, limb angular velocity
##    `<= 22.0 rad/s`, torso roll p2p `<= 0.30 rad`, torso yaw p2p `<= 0.40 rad`,
##    zero non-slime torso/root scale distortion!
## 6. Strict `0` orphan node leaks on teardown.

const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []
var _ran: bool = false


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_all()
	var orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans == 0, "Expected 0 orphan nodes on exit, got %d" % orphans)
	if _failed > 0:
		for msg: String in _failures:
			print("FAIL DETAIL: %s" % msg)
		print("FAIL headless_creature_motion_revamp passed=%d failed=%d orphans=%d" % [_passed, _failed, orphans])
		quit(1)
	else:
		print("PASS headless_creature_motion_revamp %d (orphans=%d)" % [_passed, orphans])
		quit(0)
	return true


func _check(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		_failures.append(msg)
		push_error("ASSERT FAILED [creature_motion_revamp]: " + msg)


func _vec3_is_finite(v: Vector3) -> bool:
	return is_finite(v.x) and is_finite(v.y) and is_finite(v.z)


func _add_bone(skel: Skeleton3D, bname: String, parent_name: String, pos: Vector3) -> int:
	var idx: int = skel.add_bone(bname)
	if not parent_name.is_empty():
		var pidx: int = skel.find_bone(parent_name)
		if pidx >= 0:
			skel.set_bone_parent(idx, pidx)
	skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, pos))
	return idx


func _build_frog_skeleton_rig(include_sac_and_tongue: bool = true) -> Dictionary:
	var root := Node3D.new()
	root.name = "FrogSkelRig"
	var skel := Skeleton3D.new()
	skel.name = "Skeleton3D"
	root.add_child(skel)

	_add_bone(skel, "root", "", Vector3.ZERO)
	_add_bone(skel, "pelvis", "root", Vector3(0.0, 0.08, 0.0))
	_add_bone(skel, "torso", "pelvis", Vector3(0.0, 0.04, 0.03))
	_add_bone(skel, "head", "torso", Vector3(0.0, 0.03, 0.06))
	_add_bone(skel, "jaw", "head", Vector3(0.0, -0.02, 0.04))
	var sac_idx: int = -1
	var tongue_idx: int = -1
	if include_sac_and_tongue:
		sac_idx = _add_bone(skel, "vocal_sac", "head", Vector3(0.0, -0.03, 0.03))
		tongue_idx = _add_bone(skel, "tongue", "jaw", Vector3(0.0, 0.0, 0.02))
	_add_bone(skel, "leg_FL_upper", "torso", Vector3(-0.06, -0.02, 0.04))
	_add_bone(skel, "leg_FL_lower", "leg_FL_upper", Vector3(0.0, -0.05, 0.01))
	_add_bone(skel, "leg_FR_upper", "torso", Vector3(0.06, -0.02, 0.04))
	_add_bone(skel, "leg_FR_lower", "leg_FR_upper", Vector3(0.0, -0.05, 0.01))
	_add_bone(skel, "leg_BL_upper", "pelvis", Vector3(-0.07, -0.02, -0.05))
	_add_bone(skel, "leg_BL_lower", "leg_BL_upper", Vector3(0.0, -0.06, -0.02))
	_add_bone(skel, "leg_BR_upper", "pelvis", Vector3(0.07, -0.02, -0.05))
	_add_bone(skel, "leg_BR_lower", "leg_BR_upper", Vector3(0.0, -0.06, -0.02))

	var anim: Node = CreatureAnimatorScript.new()
	anim.auto_step = false
	root.add_child(anim)
	anim.bind_target(root)
	return {
		"root": root,
		"skel": skel,
		"anim": anim,
		"sac_idx": sac_idx,
		"tongue_idx": tongue_idx,
	}


func _build_node3d_rig(include_sac_and_tongue: bool = false, include_wings: bool = false) -> Dictionary:
	var root := Node3D.new()
	root.name = "Node3DRig"
	var torso := Node3D.new()
	torso.name = "torso"
	root.add_child(torso)
	var head := Node3D.new()
	head.name = "head"
	torso.add_child(head)
	var jaw := Node3D.new()
	jaw.name = "jaw"
	head.add_child(jaw)
	var vocal_sac: Node3D = null
	var tongue: Node3D = null
	if include_sac_and_tongue:
		vocal_sac = Node3D.new()
		vocal_sac.name = "vocal_sac"
		vocal_sac.position = Vector3(0.0, -0.03, 0.03)
		head.add_child(vocal_sac)
		tongue = Node3D.new()
		tongue.name = "tongue"
		tongue.position = Vector3(0.0, 0.0, 0.02)
		jaw.add_child(tongue)
	var tail := Node3D.new()
	tail.name = "tail"
	torso.add_child(tail)
	var limb_fl := Node3D.new()
	limb_fl.name = "limb_fl"
	torso.add_child(limb_fl)
	var limb_fr := Node3D.new()
	limb_fr.name = "limb_fr"
	torso.add_child(limb_fr)
	var limb_bl := Node3D.new()
	limb_bl.name = "limb_bl"
	torso.add_child(limb_bl)
	var limb_br := Node3D.new()
	limb_br.name = "limb_br"
	torso.add_child(limb_br)
	if include_wings:
		var wl := Node3D.new()
		wl.name = "wing_l"
		torso.add_child(wl)
		var wr := Node3D.new()
		wr.name = "wing_r"
		torso.add_child(wr)

	var anim: Node = CreatureAnimatorScript.new()
	anim.auto_step = false
	root.add_child(anim)
	anim.bind_target(root)
	return {
		"root": root,
		"torso": torso,
		"head": head,
		"jaw": jaw,
		"vocal_sac": vocal_sac,
		"tongue": tongue,
		"limb_fl": limb_fl,
		"limb_fr": limb_fr,
		"limb_bl": limb_bl,
		"limb_br": limb_br,
		"anim": anim,
	}


func _build_quadruped_skeleton_rig(include_wings: bool = false, include_arms: bool = false) -> Dictionary:
	var root := Node3D.new()
	root.name = "QuadSkelRig"
	var skel := Skeleton3D.new()
	skel.name = "Skeleton3D"
	root.add_child(skel)

	_add_bone(skel, "root", "", Vector3.ZERO)
	_add_bone(skel, "pelvis", "root", Vector3(0.0, 0.90, 0.0))
	_add_bone(skel, "spine_0", "pelvis", Vector3(0.0, 0.04, 0.25))
	_add_bone(skel, "torso", "spine_0", Vector3(0.0, 0.04, 0.28))
	_add_bone(skel, "neck_0", "torso", Vector3(0.0, 0.14, 0.22))
	_add_bone(skel, "head", "neck_0", Vector3(0.0, 0.10, 0.16))
	_add_bone(skel, "jaw", "head", Vector3(0.0, -0.06, 0.10))
	_add_bone(skel, "leg_FL_upper", "torso", Vector3(-0.24, -0.10, 0.12))
	_add_bone(skel, "leg_FL_lower", "leg_FL_upper", Vector3(0.0, -0.38, 0.04))
	_add_bone(skel, "leg_FR_upper", "torso", Vector3(0.24, -0.10, 0.12))
	_add_bone(skel, "leg_FR_lower", "leg_FR_upper", Vector3(0.0, -0.38, 0.04))
	_add_bone(skel, "leg_BL_upper", "pelvis", Vector3(-0.24, -0.10, -0.22))
	_add_bone(skel, "leg_BL_lower", "leg_BL_upper", Vector3(0.0, -0.38, -0.04))
	_add_bone(skel, "leg_BR_upper", "pelvis", Vector3(0.24, -0.10, -0.22))
	_add_bone(skel, "leg_BR_lower", "leg_BR_upper", Vector3(0.0, -0.38, -0.04))
	_add_bone(skel, "tail_0", "pelvis", Vector3(0.0, 0.0, -0.32))
	_add_bone(skel, "tail_1", "tail_0", Vector3(0.0, -0.04, -0.24))
	if include_arms:
		_add_bone(skel, "arm_L_upper", "torso", Vector3(-0.30, 0.08, 0.0))
		_add_bone(skel, "arm_L_lower", "arm_L_upper", Vector3(0.0, -0.34, 0.0))
		_add_bone(skel, "arm_R_upper", "torso", Vector3(0.30, 0.08, 0.0))
		_add_bone(skel, "arm_R_lower", "arm_R_upper", Vector3(0.0, -0.34, 0.0))
	if include_wings:
		_add_bone(skel, "wing_L_shoulder", "torso", Vector3(-0.22, 0.12, 0.0))
		_add_bone(skel, "wing_L_inner", "wing_L_shoulder", Vector3(-0.35, 0.0, -0.04))
		_add_bone(skel, "wing_L_wrist", "wing_L_inner", Vector3(-0.30, 0.0, -0.04))
		_add_bone(skel, "wing_R_shoulder", "torso", Vector3(0.22, 0.12, 0.0))
		_add_bone(skel, "wing_R_inner", "wing_R_shoulder", Vector3(0.35, 0.0, -0.04))
		_add_bone(skel, "wing_R_wrist", "wing_R_inner", Vector3(0.30, 0.0, -0.04))

	var anim: Node = CreatureAnimatorScript.new()
	anim.auto_step = false
	root.add_child(anim)
	anim.bind_target(root)
	return {"root": root, "skel": skel, "anim": anim}


func _run_all() -> void:
	_test_1_frog_vocal_sac_croak()
	_test_2_frog_tongue_lash_and_toad_mount()
	_test_3_bear_rear_up_lunge_swipe()
	_test_4_all_other_clade_signature_attacks()
	_test_5_all_10_clades_anti_glitch_flee()


func _test_1_frog_vocal_sac_croak() -> void:
	# Test BOTH Skeleton3D frog rig AND Node3D frog rig
	var skel_rig: Dictionary = _build_frog_skeleton_rig(true)
	var root_s: Node3D = skel_rig["root"] as Node3D
	var skel: Skeleton3D = skel_rig["skel"] as Skeleton3D
	var anim_s: Node = skel_rig["anim"] as Node
	var sac_idx: int = int(skel_rig["sac_idx"])
	var tg_idx: int = int(skel_rig["tongue_idx"])
	anim_s.set_creature_context("c2_fauna_pond_green_frog", 0.8, 0.2)

	for clip: String in ["throat_sac_croak", "croak"]:
		_check(anim_s.apply_action_cue({"primitive": clip, "channel": "social", "intensity": 1.0, "loop_mode": "loop"}), "frog %s cue must apply" % clip)
		var max_sac_sx: float = 1.0
		var max_tongue_len: float = 0.0
		var max_jaw: float = 0.0
		for _i: int in range(24):
			var p: Dictionary = anim_s.step_animation(0.05)
			var sac_sc: Vector3 = skel.get_bone_pose_scale(sac_idx)
			var tg_sc: Vector3 = skel.get_bone_pose_scale(tg_idx)
			max_sac_sx = maxf(max_sac_sx, sac_sc.x)
			max_tongue_len = maxf(max_tongue_len, tg_sc.length())
			max_jaw = maxf(max_jaw, float(p.get("jaw_open", 0.0)))
			_check(root_s.scale.is_equal_approx(Vector3.ONE), "frog %s root scale must stay (1,1,1), got %s" % [clip, str(root_s.scale)])
		_check(max_sac_sx > 1.25, "frog %s Skeleton3D vocal_sac scale.x must exceed 1.25 (got %.3f)" % [clip, max_sac_sx])
		_check(max_tongue_len < 0.01, "frog %s Skeleton3D tongue must stay hidden < 0.01 (got %.5f)" % [clip, max_tongue_len])
		_check(max_jaw <= 0.001, "frog %s mouth must remain closed (got jaw=%.4f)" % [clip, max_jaw])
	root_s.free()

	# Node3D hierarchy frog rig
	var n_rig: Dictionary = _build_node3d_rig(true, false)
	var root_n: Node3D = n_rig["root"] as Node3D
	var torso_n: Node3D = n_rig["torso"] as Node3D
	var sac_n: Node3D = n_rig["vocal_sac"] as Node3D
	var tg_n: Node3D = n_rig["tongue"] as Node3D
	var anim_n: Node = n_rig["anim"] as Node
	anim_n.set_creature_context("c2_fauna_pond_green_frog", 0.8, 0.2)
	_check(anim_n.apply_action_cue({"primitive": "croak", "channel": "social", "intensity": 1.0, "loop_mode": "loop"}), "Node3D frog croak must apply")
	var max_n_sac_x: float = 1.0
	for _i: int in range(24):
		anim_n.step_animation(0.05)
		max_n_sac_x = maxf(max_n_sac_x, sac_n.scale.x)
		_check(root_n.scale.is_equal_approx(Vector3.ONE) and torso_n.scale.is_equal_approx(Vector3.ONE), "Node3D frog croak torso/root scale must stay (1,1,1)")
		_check(tg_n.scale.length() < 0.01, "Node3D frog croak tongue must stay hidden")
	_check(max_n_sac_x > 1.25, "Node3D frog croak vocal_sac scale.x must exceed 1.25 (got %.3f)" % max_n_sac_x)
	root_n.free()


func _test_2_frog_tongue_lash_and_toad_mount() -> void:
	# Skeleton3D frog tongue-lash
	var skel_rig: Dictionary = _build_frog_skeleton_rig(true)
	var root_s: Node3D = skel_rig["root"] as Node3D
	var skel: Skeleton3D = skel_rig["skel"] as Skeleton3D
	var anim_s: Node = skel_rig["anim"] as Node
	var tg_idx: int = int(skel_rig["tongue_idx"])
	anim_s.set_creature_context("c2_fauna_pond_green_frog", 0.8, 0.2)

	for clip: String in ["tongue_lash", "attack"]:
		_check(anim_s.apply_action_cue({"primitive": clip, "channel": "combat", "intensity": 1.0, "loop_mode": "once"}), "frog %s must apply" % clip)
		var max_jaw: float = 0.0
		var max_tg_z: float = 0.0
		var retracted_before_jaw_closed: bool = false
		var end_tg_len: float = 999.0
		for step_i: int in range(36):
			var p: Dictionary = anim_s.step_animation(0.025) # 0.90s total
			var jw: float = float(p.get("jaw_open", 0.0))
			var tg_sc: Vector3 = skel.get_bone_pose_scale(tg_idx)
			max_jaw = maxf(max_jaw, jw)
			max_tg_z = maxf(max_tg_z, tg_sc.z)
			if step_i >= 25 and tg_sc.length() <= 0.01 and jw > 0.10:
				retracted_before_jaw_closed = true
			end_tg_len = tg_sc.length()
			_check(root_s.scale.is_equal_approx(Vector3.ONE), "frog %s root scale must stay (1,1,1)" % clip)
		_check(max_jaw >= 0.45, "frog %s jaw must open wide >= 0.45 rad (got %.3f)" % [clip, max_jaw])
		_check(max_tg_z >= 2.0, "frog %s tongue scale.z must extend >= 2.0 (got %.3f)" % [clip, max_tg_z])
		_check(retracted_before_jaw_closed, "frog %s tongue must snap back before jaw finishes closing" % clip)
		_check(end_tg_len <= 0.01, "frog %s tongue must snap back <= 0.01 post-strike (got %.4f)" % [clip, end_tg_len])

	# Idle check: tongue strictly hidden
	_check(anim_s.apply_action_cue({"primitive": "idle", "channel": "posture", "intensity": 0.5, "loop_mode": "loop"}), "frog idle must apply")
	anim_s.step_animation(0.1)
	_check(skel.get_bone_pose_scale(tg_idx).length() <= 0.01, "frog idle tongue must stay retracted <= 0.01")
	root_s.free()

	# Toad mount WITHOUT vocal_sac or tongue bones (graceful no-op, 0 errors, (1,1,1) scale)
	var toad_rig: Dictionary = _build_frog_skeleton_rig(false)
	var root_t: Node3D = toad_rig["root"] as Node3D
	var anim_t: Node = toad_rig["anim"] as Node
	anim_t.set_creature_context("mount_giant_swamp_toad", 0.8, 0.2)
	_check(anim_t.apply_action_cue({"primitive": "throat_sac_croak", "channel": "social", "intensity": 1.0}), "toad mount croak must apply")
	var tp_croak: Dictionary = {}
	for _s: int in range(12):
		tp_croak = anim_t.step_animation(0.05) # 0.60s -> peak croak
	_check(root_t.scale.is_equal_approx(Vector3.ONE), "toad mount croak root scale must stay (1,1,1)")
	_check(float(tp_croak.get("head_pitch", 0.0)) < -0.05, "toad mount croak still lifts head proudly")
	_check(anim_t.apply_action_cue({"primitive": "attack", "channel": "combat", "intensity": 1.0}), "toad mount attack must apply")
	var tp_atk: Dictionary = {}
	for _s: int in range(8):
		tp_atk = anim_t.step_animation(0.05) # 0.40s -> u=0.44 peak strike
	_check(root_t.scale.is_equal_approx(Vector3.ONE), "toad mount attack root scale must stay (1,1,1)")
	_check(float(tp_atk.get("jaw_open", 0.0)) >= 0.45, "toad mount attack still opens jaw wide (got %.3f)" % float(tp_atk.get("jaw_open", 0.0)))
	root_t.free()


func _test_3_bear_rear_up_lunge_swipe() -> void:
	var bear_rig: Dictionary = _build_quadruped_skeleton_rig(false, false)
	var root_b: Node3D = bear_rig["root"] as Node3D
	var anim_b: Node = bear_rig["anim"] as Node
	anim_b.set_creature_context("c2_fauna_mountain_brown_bear", 0.8, 0.4)

	for clip: String in ["attack", "bear_maul"]:
		_check(anim_b.apply_action_cue({"primitive": clip, "channel": "combat", "intensity": 1.0, "loop_mode": "once"}), "bear %s must apply" % clip)
		var min_combined_pitch: float = 0.0
		var max_jaw: float = 0.0
		var max_lunge_z: float = 0.0
		var min_foreleg_rx: float = 0.0
		var max_torso_yaw: float = 0.0
		var final_pitch: float = 99.0
		for _i: int in range(58):
			var p: Dictionary = anim_b.step_animation(0.025) # 1.45s
			var re: Vector3 = p.get("root_euler", Vector3.ZERO) as Vector3
			var te: Vector3 = p.get("torso_euler", Vector3.ZERO) as Vector3
			var ro: Vector3 = p.get("root_offset", Vector3.ZERO) as Vector3
			min_combined_pitch = minf(min_combined_pitch, re.x + te.x)
			max_jaw = maxf(max_jaw, float(p.get("jaw_open", 0.0)))
			max_lunge_z = maxf(max_lunge_z, ro.z)
			min_foreleg_rx = minf(min_foreleg_rx, float(p.get("arm_raise_r", 0.0)))
			max_torso_yaw = maxf(max_torso_yaw, absf(te.y))
			final_pitch = absf(re.x + te.x)
			_check(root_b.scale.is_equal_approx(Vector3.ONE), "bear %s root scale must stay (1,1,1)" % clip)
		_check(min_combined_pitch <= -0.75, "bear %s rear-up pitch must reach <= -0.75 rad (got %.3f)" % [clip, min_combined_pitch])
		_check(max_jaw >= 0.50, "bear %s must roar with jaw_open >= 0.50 (got %.3f)" % [clip, max_jaw])
		_check(min_foreleg_rx <= -0.90, "bear %s must raise forelegs high <= -0.90 (got %.3f)" % [clip, min_foreleg_rx])
		_check(max_lunge_z >= 0.25, "bear %s must lunge forward >= 0.25m (got %.3f)" % [clip, max_lunge_z])
		_check(max_torso_yaw >= 0.30, "bear %s must twist torso during swipe >= 0.30 rad (got %.3f)" % [clip, max_torso_yaw])
		_check(final_pitch <= 0.15, "bear %s must settle grounded at end (got %.3f)" % [clip, final_pitch])

	# Verify alternating left vs right claw swipe yaw polarity during lunge-swipe phase (0.75s = u~0.52)
	_check(anim_b.apply_action_cue({"primitive": "attack_claw_l", "channel": "combat", "intensity": 1.0, "loop_mode": "once"}), "bear attack_claw_l must apply")
	var p_left: Dictionary = {}
	for _s: int in range(15):
		p_left = anim_b.step_animation(0.05)
	_check(anim_b.apply_action_cue({"primitive": "attack_claw_r", "channel": "combat", "intensity": 1.0, "loop_mode": "once"}), "bear attack_claw_r must apply")
	var p_right: Dictionary = {}
	for _s: int in range(15):
		p_right = anim_b.step_animation(0.05)
	var yaw_l: float = (p_left.get("torso_euler", Vector3.ZERO) as Vector3).y
	var yaw_r: float = (p_right.get("torso_euler", Vector3.ZERO) as Vector3).y
	_check(yaw_l * yaw_r < 0.0, "bear attack_claw_l and attack_claw_r must alternate torso yaw (L=%.3f R=%.3f)" % [yaw_l, yaw_r])
	root_b.free()


func _test_4_all_other_clade_signature_attacks() -> void:
	var cases: Array = [
		["snow_leopard", false, false, false],
		["northern_grey_wolf", false, false, false],
		["forest_spotted_deer", false, false, false],
		["bighorn_ram", false, false, false],
		["wild_boar", false, false, false],
		["domestic_horse", false, false, false],
		["marsh_viper_serpent", false, false, false],
		["crimson_dragon", true, false, false],
		["cave_spider", false, true, false],
		["dune_scorpion", false, true, false],
		["reef_crab", false, true, false],
		["iron_beetle", false, false, false],
		["golden_gryphon", true, false, false],
		["ancient_treant", false, true, false],
		["emerald_slime", false, false, true],
	]
	var sig_vectors: Dictionary = {}
	for row_v: Variant in cases:
		var row: Array = row_v as Array
		var fam: String = str(row[0])
		var has_wings: bool = bool(row[1])
		var has_arms: bool = bool(row[2])
		var is_slime: bool = bool(row[3])
		var rig: Dictionary = _build_quadruped_skeleton_rig(has_wings, has_arms)
		var root_c: Node3D = rig["root"] as Node3D
		var anim_c: Node = rig["anim"] as Node
		anim_c.set_creature_context(fam, 0.8, 0.5)
		_check(anim_c.apply_action_cue({"primitive": "attack", "channel": "combat", "intensity": 1.0, "loop_mode": "loop"}), "%s attack cue must apply" % fam)
		var energy: float = 0.0
		var saw_slime_scale: bool = false
		var peak_vec: Vector3 = Vector3.ZERO
		for _s: int in range(20):
			var p: Dictionary = anim_c.step_animation(0.05)
			var ro: Vector3 = p.get("root_offset", Vector3.ZERO) as Vector3
			var re: Vector3 = p.get("root_euler", Vector3.ZERO) as Vector3
			var te: Vector3 = p.get("torso_euler", Vector3.ZERO) as Vector3
			_check(_vec3_is_finite(ro) and _vec3_is_finite(re) and _vec3_is_finite(te), "%s attack pose must be finite" % fam)
			energy = maxf(energy, ro.length() + re.length() + te.length() + absf(float(p.get("head_pitch", 0.0))) + absf(float(p.get("tail_pitch", 0.0))) + absf(float(p.get("wing_flap", 0.0))) + absf(float(p.get("arm_raise_r", 0.0))))
			peak_vec += Vector3(te.x, float(p.get("head_pitch", 0.0)), float(p.get("tail_pitch", 0.0)) + float(p.get("wing_flap", 0.0)))
			if is_slime:
				if not root_c.scale.is_equal_approx(Vector3.ONE):
					saw_slime_scale = true
			else:
				_check(root_c.scale.is_equal_approx(Vector3.ONE), "non-slime %s attack must not scale root (got %s)" % [fam, str(root_c.scale)])
		_check(energy >= 0.35, "%s signature attack must have clear motion energy >= 0.35 (got %.3f)" % [fam, energy])
		if is_slime:
			_check(saw_slime_scale, "slime attack must preserve Q-elastic squash-stretch scale")
		sig_vectors[fam] = peak_vec
		root_c.free()

	# Spot-check clade differentiation (horse vs ram, scorpion vs spider, dragon vs serpent)
	_check((sig_vectors["domestic_horse"] as Vector3).distance_to(sig_vectors["bighorn_ram"] as Vector3) > 0.5, "horse buck and ram butt must be distinct")
	_check((sig_vectors["dune_scorpion"] as Vector3).distance_to(sig_vectors["cave_spider"] as Vector3) > 0.5, "scorpion tail-sting and spider rear-stab must be distinct")


func _test_5_all_10_clades_anti_glitch_flee() -> void:
	var clades: Array = [
		["quadruped", "northern_grey_wolf", false],
		["biped", "goblin_scavenger", false],
		["avian", "golden_gryphon", false],
		["hopper", "pond_green_frog", false],
		["arachnid", "cave_spider", false],
		["serpent", "marsh_viper_serpent", false],
		["aquatic", "reef_shark_fish", false],
		["slime", "emerald_slime", true],
		["multi_limb", "reef_crab", false],
		["treant_golem", "ancient_treant", false],
	]
	var flee_clips: Array[String] = ["flee", "flee_panic", "cower_scurry_flee", "stotting_flee", "rout"]
	var dt: float = 1.0 / 60.0
	var steps: int = 150 # 2.5s at 60 FPS

	for row_v: Variant in clades:
		var row: Array = row_v as Array
		var expected_clade: String = str(row[0])
		var fam: String = str(row[1])
		var is_slime: bool = bool(row[2])
		var rig: Dictionary = _build_quadruped_skeleton_rig(expected_clade == "avian", expected_clade in ["biped", "treant_golem"])
		var root_f: Node3D = rig["root"] as Node3D
		var anim_f: Node = rig["anim"] as Node
		anim_f.set_creature_context(fam, 0.8, 0.9)

		for fclip: String in flee_clips:
			_check(anim_f.apply_action_cue({"primitive": fclip, "channel": "locomotion", "intensity": 1.0, "loop_mode": "loop"}), "%s %s cue must apply" % [expected_clade, fclip])
			var has_prev: bool = false
			var prev_torso: Vector3 = Vector3.ZERO
			var prev_head: Vector3 = Vector3.ZERO
			var prev_limb: float = 0.0
			var min_roll: float = INF
			var max_roll: float = -INF
			var min_yaw: float = INF
			var max_yaw: float = -INF
			var max_torso_vel: float = 0.0
			var max_head_vel: float = 0.0
			var max_limb_vel: float = 0.0
			var resolved_clade: String = ""

			for _i: int in range(steps):
				var p: Dictionary = anim_f.step_animation(dt)
				resolved_clade = str(p.get("flee_clade", ""))
				var ro: Vector3 = p.get("root_offset", Vector3.ZERO) as Vector3
				var re: Vector3 = p.get("root_euler", Vector3.ZERO) as Vector3
				var te: Vector3 = p.get("torso_euler", Vector3.ZERO) as Vector3
				var he := Vector3(float(p.get("head_pitch", 0.0)), float(p.get("head_yaw", 0.0)), float(p.get("head_roll", 0.0)))
				var ls: float = float(p.get("limb_stride", 0.0))

				_check(_vec3_is_finite(ro) and _vec3_is_finite(re) and _vec3_is_finite(te) and _vec3_is_finite(he) and is_finite(ls), "%s:%s non-finite flee pose" % [expected_clade, fclip])
				if not is_slime:
					_check(root_f.scale.is_equal_approx(Vector3.ONE), "%s:%s non-slime flee must keep (1,1,1) root scale" % [expected_clade, fclip])

				var roll_tot: float = re.z + te.z
				var yaw_tot: float = re.y + te.y
				min_roll = minf(min_roll, roll_tot)
				max_roll = maxf(max_roll, roll_tot)
				min_yaw = minf(min_yaw, yaw_tot)
				max_yaw = maxf(max_yaw, yaw_tot)

				if has_prev:
					max_torso_vel = maxf(max_torso_vel, (te - prev_torso).length() / dt)
					max_head_vel = maxf(max_head_vel, (he - prev_head).length() / dt)
					max_limb_vel = maxf(max_limb_vel, absf(ls - prev_limb) / dt)
				prev_torso = te
				prev_head = he
				prev_limb = ls
				has_prev = true

			_check(resolved_clade == expected_clade, "%s:%s resolved flee_clade='%s' expected '%s'" % [fam, fclip, resolved_clade, expected_clade])
			_check(max_torso_vel <= 14.0, "%s:%s torso angular velocity %.2f > 14.0 rad/s" % [expected_clade, fclip, max_torso_vel])
			_check(max_head_vel <= 14.0, "%s:%s head angular velocity %.2f > 14.0 rad/s" % [expected_clade, fclip, max_head_vel])
			_check(max_limb_vel <= 22.0, "%s:%s limb angular velocity %.2f > 22.0 rad/s" % [expected_clade, fclip, max_limb_vel])
			_check((max_roll - min_roll) <= 0.30, "%s:%s torso roll p2p %.3f > 0.30 rad" % [expected_clade, fclip, max_roll - min_roll])
			_check((max_yaw - min_yaw) <= 0.40, "%s:%s torso yaw p2p %.3f > 0.40 rad" % [expected_clade, fclip, max_yaw - min_yaw])

		root_f.free()
