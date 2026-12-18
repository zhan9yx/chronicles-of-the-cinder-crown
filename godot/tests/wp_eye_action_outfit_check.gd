extends SceneTree

const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const WearableFitterScript = preload("res://scripts/wearable_fitter.gd")
const VoxelAtlasShader = preload("res://shaders/voxel_atlas.gdshader")

var _ran: bool = false


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	var ok: bool = _run_checks()
	quit(0 if ok else 1)
	return true


func _add_bone_with_rest(skel: Skeleton3D, bname: String, parent_name: String, pos: Vector3) -> int:
	var idx: int = skel.add_bone(bname)
	if not parent_name.is_empty():
		var pidx: int = skel.find_bone(parent_name)
		if pidx >= 0:
			skel.set_bone_parent(idx, pidx)
	skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, pos))
	return idx


func _build_humanoid_rig() -> Node3D:
	var root := Node3D.new()
	var skel := Skeleton3D.new()
	_add_bone_with_rest(skel, "root", "", Vector3(0.0, 0.0, 0.0))
	_add_bone_with_rest(skel, "pelvis", "root", Vector3(0.0, 0.92, 0.0))
	_add_bone_with_rest(skel, "torso", "pelvis", Vector3(0.0, 0.35, 0.0))
	_add_bone_with_rest(skel, "chest", "torso", Vector3(0.0, 0.22, 0.0))
	_add_bone_with_rest(skel, "neck_0", "chest", Vector3(0.0, 0.14, 0.0))
	_add_bone_with_rest(skel, "head", "neck_0", Vector3(0.0, 0.16, 0.02))
	_add_bone_with_rest(skel, "jaw", "head", Vector3(0.0, -0.05, 0.06))
	_add_bone_with_rest(skel, "arm_L_upper", "chest", Vector3(-0.22, 0.05, 0.0))
	_add_bone_with_rest(skel, "arm_L_lower", "arm_L_upper", Vector3(0.0, -0.28, 0.0))
	_add_bone_with_rest(skel, "arm_R_upper", "chest", Vector3(0.22, 0.05, 0.0))
	_add_bone_with_rest(skel, "arm_R_lower", "arm_R_upper", Vector3(0.0, -0.28, 0.0))
	# Forward-pointing human knee rest bend (+Z offset at knee, -Z offset to foot)
	_add_bone_with_rest(skel, "leg_L_upper", "pelvis", Vector3(-0.12, -0.04, 0.0))
	_add_bone_with_rest(skel, "leg_L_lower", "leg_L_upper", Vector3(0.0, -0.42, 0.04))
	_add_bone_with_rest(skel, "foot_L", "leg_L_lower", Vector3(0.0, -0.44, -0.02))
	_add_bone_with_rest(skel, "leg_R_upper", "pelvis", Vector3(0.12, -0.04, 0.0))
	_add_bone_with_rest(skel, "leg_R_lower", "leg_R_upper", Vector3(0.0, -0.42, 0.04))
	_add_bone_with_rest(skel, "foot_R", "leg_R_lower", Vector3(0.0, -0.44, -0.02))
	root.add_child(skel)
	return root


func _build_avian_rig() -> Node3D:
	var root := Node3D.new()
	var skel := Skeleton3D.new()
	_add_bone_with_rest(skel, "root", "", Vector3(0.0, 0.0, 0.0))
	_add_bone_with_rest(skel, "pelvis", "root", Vector3(0.0, 0.24, 0.0))
	_add_bone_with_rest(skel, "torso", "pelvis", Vector3(0.0, 0.06, 0.08))
	_add_bone_with_rest(skel, "neck_0", "torso", Vector3(0.0, 0.08, 0.10))
	_add_bone_with_rest(skel, "head", "neck_0", Vector3(0.0, 0.07, 0.06))
	_add_bone_with_rest(skel, "beak_lower", "head", Vector3(0.0, -0.02, 0.06))
	_add_bone_with_rest(skel, "tail_0", "pelvis", Vector3(0.0, 0.01, -0.10))
	_add_bone_with_rest(skel, "tail_1", "tail_0", Vector3(0.0, 0.0, -0.09))
	# Backward-pointing avian intertarsal joint (-Z offset at lower leg, +Z offset to foot)
	_add_bone_with_rest(skel, "leg_L_upper", "pelvis", Vector3(-0.05, -0.02, 0.0))
	_add_bone_with_rest(skel, "leg_L_lower", "leg_L_upper", Vector3(0.0, -0.11, -0.04))
	_add_bone_with_rest(skel, "foot_L", "leg_L_lower", Vector3(0.0, -0.11, 0.04))
	_add_bone_with_rest(skel, "leg_R_upper", "pelvis", Vector3(0.05, -0.02, 0.0))
	_add_bone_with_rest(skel, "leg_R_lower", "leg_R_upper", Vector3(0.0, -0.11, -0.04))
	_add_bone_with_rest(skel, "foot_R", "leg_R_lower", Vector3(0.0, -0.11, 0.04))
	# 4-segment wings
	_add_bone_with_rest(skel, "wing_L_shoulder", "torso", Vector3(-0.08, 0.03, 0.02))
	_add_bone_with_rest(skel, "wing_L_inner", "wing_L_shoulder", Vector3(-0.10, 0.0, -0.02))
	_add_bone_with_rest(skel, "wing_L_wrist", "wing_L_inner", Vector3(-0.10, 0.0, -0.02))
	_add_bone_with_rest(skel, "wing_L_tip", "wing_L_wrist", Vector3(-0.08, 0.0, -0.02))
	_add_bone_with_rest(skel, "wing_R_shoulder", "torso", Vector3(0.08, 0.03, 0.02))
	_add_bone_with_rest(skel, "wing_R_inner", "wing_R_shoulder", Vector3(0.10, 0.0, -0.02))
	_add_bone_with_rest(skel, "wing_R_wrist", "wing_R_inner", Vector3(0.10, 0.0, -0.02))
	_add_bone_with_rest(skel, "wing_R_tip", "wing_R_wrist", Vector3(0.08, 0.0, -0.02))
	root.add_child(skel)
	return root


func _run_checks() -> bool:
	var checks_passed: int = 0

	# 1. Verify CreatureAnimator 15 channels, extended primitives, smooth transition blending, & eye shader uniforms
	var root := Node3D.new()
	var mi := MeshInstance3D.new()
	mi.mesh = BoxMesh.new()
	var mat := ShaderMaterial.new()
	mat.shader = VoxelAtlasShader
	mi.material_override = mat
	root.add_child(mi)

	var anim: Node = CreatureAnimatorScript.new()
	anim.auto_step = false
	root.add_child(anim)
	anim.bind_target(root)
	anim.set_creature_context("cat", 0.08, 0.25)

	var channels: PackedStringArray = anim.get_supported_channels()
	if not channels.has("eye") or channels.size() != 15:
		push_error("Expected 15 channels including 'eye', got %d" % channels.size())
		root.free()
		return false
	checks_passed += 1

	anim.apply_action_cue({"primitive": "dance", "channel": "social", "intensity": 0.9, "loop_mode": "loop", "variant_seed": 7})
	var dance_pose: Dictionary = anim.step_animation(0.05)
	var night_eye: Dictionary = anim.get_eye_state()
	if str(night_eye.get("mood", "")) != "nocturnal" or float(night_eye.get("pupil_dilation", 0.0)) < 0.85:
		push_error("Expected nocturnal dilated pupil for cat at low light, got %s" % str(night_eye))
		root.free()
		return false
	if float(mat.get_shader_parameter("eye_night_glow")) <= 0.2:
		push_error("Expected nocturnal eye_night_glow uniform propagated to ShaderMaterial")
		root.free()
		return false
	checks_passed += 1

	anim.transition_to_cue({"primitive": "sleep", "channel": "full_body", "intensity": 0.3, "loop_mode": "loop", "variant_seed": 7}, 0.4)
	var mid_pose: Dictionary = anim.step_animation(0.05)
	var sleep_eye: Dictionary = anim.get_eye_state()
	if float(sleep_eye.get("blink_closed", 0.0)) < 0.99 or float(mat.get_shader_parameter("eye_blink_closed")) < 0.99:
		push_error("Expected sleep to close eyelids fully on ShaderMaterial")
		root.free()
		return false
	var dance_y: float = (dance_pose["root_offset"] as Vector3).y
	var mid_y: float = (mid_pose["root_offset"] as Vector3).y
	if absf(mid_y - dance_y) > 0.25:
		push_error("Transition blend snapped too abruptly from dance to sleep")
		root.free()
		return false
	checks_passed += 1

	anim.transition_to_cue({"primitive": "tantrum", "channel": "social", "intensity": 0.95, "loop_mode": "once", "variant_seed": 3}, 0.2)
	anim.step_animation(0.08)
	var angry_eye: Dictionary = anim.get_eye_state()
	if str(angry_eye.get("mood", "")) != "hostile_crimson":
		push_error("Expected tantrum to shift eye mood to hostile_crimson, got %s" % str(angry_eye))
		root.free()
		return false
	checks_passed += 1

	# 2. Verify WearableFitter segmented voxel pants reuse host body bones across archetypes + protect HEAD/HAND_L
	var avatar := Node3D.new()
	var skel := Skeleton3D.new()
	for bname: String in ["root", "pelvis", "spine", "chest", "thigh.L", "shin.L", "thigh.R", "shin.R"]:
		skel.add_bone(bname)
	avatar.add_child(skel)

	var body_thigh := Node3D.new()
	body_thigh.set_meta("body_region", "THIGH_L")
	avatar.add_child(body_thigh)

	var fitter: Node = WearableFitterScript.new()
	avatar.add_child(fitter)

	var segs := {
		"pelvis": Node3D.new(),
		"thigh.L": Node3D.new(),
		"shin.L": Node3D.new(),
		"thigh.R": Node3D.new(),
		"shin.R": Node3D.new(),
	}
	var bad_res: Dictionary = fitter.fit_segmented_voxel_garment(avatar, "standard", segs, ["HEAD"], 0.020)
	if bool(bad_res.get("ok", true)):
		push_error("Expected forbidden HEAD coverage_mask cull to be rejected")
		avatar.free()
		root.free()
		return false
	checks_passed += 1

	var fit_res: Dictionary = fitter.fit_segmented_voxel_garment(avatar, "stout", segs, ["THIGH_L"], 0.020)
	if not bool(fit_res.get("ok", false)) or int(fit_res.get("attached_segments", 0)) != 5:
		push_error("Expected 5 segmented voxel pants pieces mounted onto body bones, got %s" % str(fit_res))
		avatar.free()
		root.free()
		return false
	if body_thigh.visible:
		push_error("Expected covered THIGH_L inner body region to be hidden after garment fit")
		avatar.free()
		root.free()
		return false
	checks_passed += 1

	# 3. Turn 25 (a): Zero idle leg jitter (<= 2 deg) + active unloaded torso/head breathing
	var human_root := _build_humanoid_rig()
	var human_anim: Node = CreatureAnimatorScript.new()
	human_anim.auto_step = false
	human_root.add_child(human_anim)
	human_anim.bind_target(human_root)
	human_anim.set_creature_context("human", 0.85, 0.15)
	human_anim.apply_action_cue({"primitive": "idle", "channel": "posture", "intensity": 0.65, "loop_mode": "loop", "variant_seed": 11})

	var leg_min_deg: float = INF
	var leg_max_deg: float = -INF
	var torso_min_deg: float = INF
	var torso_max_deg: float = -INF
	var root_y_peak: float = 0.0
	for _step: int in range(60):
		var p: Dictionary = human_anim.step_animation(1.0 / 30.0)
		root_y_peak = maxf(root_y_peak, absf((p["root_offset"] as Vector3).y))
		for leg_b: String in ["leg_L_upper", "leg_L_lower", "leg_R_upper", "leg_R_lower"]:
			var deg: float = rad_to_deg((human_anim.get_bone_applied_euler(leg_b) as Vector3).x)
			leg_min_deg = minf(leg_min_deg, deg)
			leg_max_deg = maxf(leg_max_deg, deg)
		var torso_deg: float = rad_to_deg((human_anim.get_bone_applied_euler("torso") as Vector3).x)
		torso_min_deg = minf(torso_min_deg, torso_deg)
		torso_max_deg = maxf(torso_max_deg, torso_deg)

	var idle_leg_range_deg: float = leg_max_deg - leg_min_deg
	var idle_torso_range_deg: float = torso_max_deg - torso_min_deg
	if idle_leg_range_deg > 2.0 or root_y_peak > 0.003:
		push_error("Idle leg jitter or root float exceeded limits: leg_range=%.3f deg, root_y=%.4f m" % [idle_leg_range_deg, root_y_peak])
		human_root.free()
		avatar.free()
		root.free()
		return false
	if idle_torso_range_deg < 0.25:
		push_error("Expected unloaded torso breathing > 0.25 deg during idle, got %.3f" % idle_torso_range_deg)
		human_root.free()
		avatar.free()
		root.free()
		return false
	checks_passed += 1

	# 4. Turn 25 (b): Anatomical polarity — human knee +X, elbow -X; avian knee -X (zero inversion!)
	var bird_root := _build_avian_rig()
	var bird_anim: Node = CreatureAnimatorScript.new()
	bird_anim.auto_step = false
	bird_root.add_child(bird_anim)
	bird_anim.bind_target(bird_root)
	bird_anim.set_creature_context("sparrow", 0.85, 0.15)

	if human_anim.get_leg_bend_sign("L") <= 0.0 or bird_anim.get_leg_bend_sign("L") >= 0.0:
		push_error("Expected human bend_sign=+1 and avian bend_sign=-1, got human=%.1f avian=%.1f" % [
			human_anim.get_leg_bend_sign("L"), bird_anim.get_leg_bend_sign("L")
		])
		bird_root.free()
		human_root.free()
		avatar.free()
		root.free()
		return false

	human_anim.apply_action_cue({"primitive": "walk", "channel": "locomotion", "intensity": 0.9, "loop_mode": "loop", "variant_seed": 5})
	bird_anim.apply_action_cue({"primitive": "walk", "channel": "locomotion", "intensity": 0.9, "loop_mode": "loop", "variant_seed": 5})
	var human_knee_max: float = -INF
	var human_knee_min: float = INF
	var human_elbow_max: float = -INF
	var human_elbow_min: float = INF
	var avian_knee_max: float = -INF
	var avian_knee_min: float = INF
	for _step: int in range(45):
		human_anim.step_animation(1.0 / 30.0)
		bird_anim.step_animation(1.0 / 30.0)
		var hk: float = (human_anim.get_bone_applied_euler("leg_L_lower") as Vector3).x
		var he: float = (human_anim.get_bone_applied_euler("arm_R_lower") as Vector3).x
		var ak: float = (bird_anim.get_bone_applied_euler("leg_L_lower") as Vector3).x
		human_knee_max = maxf(human_knee_max, hk)
		human_knee_min = minf(human_knee_min, hk)
		human_elbow_max = maxf(human_elbow_max, he)
		human_elbow_min = minf(human_elbow_min, he)
		avian_knee_max = maxf(avian_knee_max, ak)
		avian_knee_min = minf(avian_knee_min, ak)

	if human_knee_max <= 0.15 or human_knee_min < -0.001:
		push_error("Human knee must bend strictly +X without inversion, got min=%.3f max=%.3f" % [human_knee_min, human_knee_max])
		bird_root.free()
		human_root.free()
		avatar.free()
		root.free()
		return false
	if human_elbow_max > 0.001 or human_elbow_min >= -0.05:
		push_error("Human elbow must bend strictly forward -X, got min=%.3f max=%.3f" % [human_elbow_min, human_elbow_max])
		bird_root.free()
		human_root.free()
		avatar.free()
		root.free()
		return false
	if avian_knee_min >= -0.15 or avian_knee_max > 0.001:
		push_error("Avian intertarsal knee must bend strictly backward -X without inversion, got min=%.3f max=%.3f" % [avian_knee_min, avian_knee_max])
		bird_root.free()
		human_root.free()
		avatar.free()
		root.free()
		return false
	checks_passed += 1

	# 5. Turn 25 (c): Real bird preen moves wing + head/neck + jaw cleanly distinct from fan & idle
	bird_anim.apply_action_cue({"primitive": "idle", "channel": "posture", "intensity": 0.65, "loop_mode": "loop", "variant_seed": 2})
	bird_anim.step_animation(0.25)
	var idle_wing_l: float = absf((bird_anim.get_bone_applied_euler("wing_L_shoulder") as Vector3).z)
	var idle_head_vec: Vector3 = bird_anim.get_bone_applied_euler("head") as Vector3

	bird_anim.apply_action_cue({"primitive": "preen", "channel": "wing", "intensity": 0.90, "loop_mode": "loop", "variant_seed": 2})
	var preen_wing_l_peak: float = 0.0
	var preen_wing_r_peak: float = 0.0
	var preen_head_neck_diff_deg: float = 0.0
	var preen_jaw_peak: float = 0.0
	for _step: int in range(30):
		bird_anim.step_animation(1.0 / 30.0)
		preen_wing_l_peak = maxf(preen_wing_l_peak, absf((bird_anim.get_bone_applied_euler("wing_L_shoulder") as Vector3).z))
		preen_wing_r_peak = maxf(preen_wing_r_peak, absf((bird_anim.get_bone_applied_euler("wing_R_shoulder") as Vector3).z))
		var hd: Vector3 = (bird_anim.get_bone_applied_euler("head") as Vector3) + (bird_anim.get_bone_applied_euler("neck_0") as Vector3)
		preen_head_neck_diff_deg = maxf(preen_head_neck_diff_deg, rad_to_deg((hd - idle_head_vec).length()))
		preen_jaw_peak = maxf(preen_jaw_peak, (bird_anim.get_bone_applied_euler("beak_lower") as Vector3).x)

	bird_anim.apply_action_cue({"primitive": "fan", "channel": "wing", "intensity": 0.90, "loop_mode": "loop", "variant_seed": 2})
	bird_anim.step_animation(0.25)
	var fan_wing_l: float = absf((bird_anim.get_bone_applied_euler("wing_L_shoulder") as Vector3).z)
	var fan_wing_r: float = absf((bird_anim.get_bone_applied_euler("wing_R_shoulder") as Vector3).z)
	var fan_head_pitch: float = (bird_anim.get_bone_applied_euler("head") as Vector3).x

	var preen_wing_diff_deg: float = rad_to_deg(absf(preen_wing_l_peak - idle_wing_l))
	if preen_wing_diff_deg < 15.0 or preen_head_neck_diff_deg < 25.0 or preen_jaw_peak < 0.12:
		push_error("Bird preen must lift wing (>=15 deg), turn head/neck (>=25 deg), and nibble beak, got wing=%.1f head=%.1f jaw=%.3f" % [
			preen_wing_diff_deg, preen_head_neck_diff_deg, preen_jaw_peak
		])
		bird_root.free()
		human_root.free()
		avatar.free()
		root.free()
		return false
	if absf(preen_wing_l_peak - preen_wing_r_peak) < 0.25 or absf(fan_wing_l - fan_wing_r) > 0.05 or fan_head_pitch >= 0.0:
		push_error("Expected asymmetric bird preen distinct from symmetrical high-head fan")
		bird_root.free()
		human_root.free()
		avatar.free()
		root.free()
		return false
	checks_passed += 1

	# 6. Turn 25 (d): Ogre windup > 1.45x Goblin; Frog attack never sinks underground; attack_charge drives legs
	var ogre_root := Node3D.new()
	var ogre_anim: Node = CreatureAnimatorScript.new()
	ogre_anim.auto_step = false
	ogre_root.add_child(ogre_anim)
	ogre_anim.bind_target(ogre_root)
	ogre_anim.set_creature_context("ogre", 0.75, 0.4)

	var gob_root := Node3D.new()
	var gob_anim: Node = CreatureAnimatorScript.new()
	gob_anim.auto_step = false
	gob_root.add_child(gob_anim)
	gob_anim.bind_target(gob_root)
	gob_anim.set_creature_context("goblin", 0.75, 0.4)

	var ogre_t: Dictionary = ogre_anim.get_attack_timing()
	var gob_t: Dictionary = gob_anim.get_attack_timing()
	if float(ogre_t["windup_sec"]) <= float(gob_t["windup_sec"]) * 1.45:
		push_error("Expected ogre windup (%.3fs) > 1.45x goblin (%.3fs)" % [
			float(ogre_t["windup_sec"]), float(gob_t["windup_sec"])
		])
		gob_root.free()
		ogre_root.free()
		bird_root.free()
		human_root.free()
		avatar.free()
		root.free()
		return false

	var frog_root := Node3D.new()
	var frog_anim: Node = CreatureAnimatorScript.new()
	frog_anim.auto_step = false
	frog_root.add_child(frog_anim)
	frog_anim.bind_target(frog_root)
	frog_anim.set_creature_context("frog", 0.85, 0.2)
	var frog_h: float = float(frog_anim.get_body_dimensions()["body_height_m"])
	var frog_min_y: float = INF
	for atk_key: String in ["attack", "attack_tongue_snap", "attack_pounce"]:
		frog_anim.apply_action_cue({"primitive": atk_key, "channel": "combat", "intensity": 1.0, "loop_mode": "loop", "variant_seed": 9})
		for _step: int in range(40):
			var fp: Dictionary = frog_anim.step_animation(1.0 / 30.0)
			frog_min_y = minf(frog_min_y, (fp["root_offset"] as Vector3).y)
	if frog_min_y < -0.20 * frog_h:
		push_error("Frog attack sank underground: min_y=%.4f m vs floor -0.20*H=%.4f m" % [frog_min_y, -0.20 * frog_h])
		frog_root.free()
		gob_root.free()
		ogre_root.free()
		bird_root.free()
		human_root.free()
		avatar.free()
		root.free()
		return false

	# Verify attack_charge moves legs (>= 15 deg range)
	human_anim.apply_action_cue({"primitive": "attack_charge", "channel": "combat", "intensity": 1.0, "loop_mode": "loop", "variant_seed": 4})
	var chg_min: float = INF
	var chg_max: float = -INF
	for _step: int in range(36):
		human_anim.step_animation(1.0 / 30.0)
		var ldeg: float = rad_to_deg((human_anim.get_bone_applied_euler("leg_L_upper") as Vector3).x)
		chg_min = minf(chg_min, ldeg)
		chg_max = maxf(chg_max, ldeg)
	if (chg_max - chg_min) < 15.0:
		push_error("Expected attack_charge to drive running legs >= 15 deg, got %.2f deg" % (chg_max - chg_min))
		frog_root.free()
		gob_root.free()
		ogre_root.free()
		bird_root.free()
		human_root.free()
		avatar.free()
		root.free()
		return false
	checks_passed += 1

	# 7. Turn 25 (e): Zero generic-fallback leaks across all 45 ActivityMatrix primitives + 25 clade cues + 16 attack styles
	var leaked: PackedStringArray = PackedStringArray()
	for prim: Variant in CreatureAnimatorScript.ACTIVITY_MATRIX_PRIMITIVES:
		var pk: String = str(prim)
		human_anim.apply_action_cue({"primitive": pk, "channel": "posture", "intensity": 0.8, "loop_mode": "loop", "variant_seed": 1})
		human_anim.step_animation(0.1)
		if human_anim.used_generic_fallback():
			leaked.append(pk)
	for cue_k: Variant in CreatureAnimatorScript.CLADE_LIFE_CUES:
		var ck: String = str(cue_k)
		human_anim.apply_action_cue({"primitive": ck, "channel": "social", "intensity": 0.8, "loop_mode": "loop", "variant_seed": 1})
		human_anim.step_animation(0.1)
		if human_anim.used_generic_fallback():
			leaked.append(ck)
	for atk_s: Variant in CreatureAnimatorScript.ATTACK_STYLES:
		var ak: String = "attack_" + str(atk_s)
		human_anim.apply_action_cue({"primitive": ak, "channel": "combat", "intensity": 0.9, "loop_mode": "once", "variant_seed": 1})
		human_anim.step_animation(0.1)
		if human_anim.used_generic_fallback():
			leaked.append(ak)

	if leaked.size() > 0:
		push_error("Detected generic-fallback leaks in CreatureAnimator: %s" % str(leaked))
		frog_root.free()
		gob_root.free()
		ogre_root.free()
		bird_root.free()
		human_root.free()
		avatar.free()
		root.free()
		return false
	checks_passed += 1

	frog_root.free()
	gob_root.free()
	ogre_root.free()
	bird_root.free()
	human_root.free()
	avatar.free()
	root.free()
	print("PASS wp_eye_action_outfit_check %d" % checks_passed)
	return true
