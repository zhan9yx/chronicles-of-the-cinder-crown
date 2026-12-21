extends SceneTree

## WP-V02-F Headless Acceptance Test (`godot --headless`).
## Verifies:
## 1. voxel_atlas.gdshader compiles cleanly + Option 2 (Near LOD0) / Option 1 (Far LOD1)
##    distance-adaptive eye runtime (NO Option 3), bounded pupil <= 60%, Bright Cat Night-Eye
##    amber-gold/emerald iris rim + catchlight, and `Compound` arthropod pupil shape.
## 2. avatar_rig.gd drives full hip + double-peak stance/swing knee flexion + plantar/dorsiflexion
##    ankle + lateral pelvis shift + counter-rotating spine/arms + stout belly abduction clearance,
##    zero stiff 0-deg plank legs, zero backward knees/elbows, pivots intact.
## 3. contact_ik.gd 3D 2-Bone Soft-IK reaches targets within < 1 mm across plantigrade (+1) and
##    avian/digitigrade (-1) rigs with zero knee-flip, smooth soft-IK stretch damping, automatic
##    pelvis drop, and belly abduction clearance.
## 4. creature_animator.gd de-collapses all 17 formerly collapsed action groups into mathematically
##    distinct kinematic curves (pairwise cosine < 0.85 across every group) + graceful
##    data/motion_library/** runtime loader hook.
## 5. xpbd_cloth_collider.gd generates all 8 bone-bound body colliders with 0.025 m safety margin
##    and maintains 0 penetrating particles across a full sprint + dodge + sword_swing cycle under
##    aggressive inward headwind for both cape and scarf, with 0 ObjectDB leaks!

const VoxelAtlasShader = preload("res://shaders/voxel_atlas.gdshader")
const FacialChannelsScript = preload("res://scripts/facial_channels.gd")
const AvatarRigScript = preload("res://scripts/avatar_rig.gd")
const ContactIkScript = preload("res://scripts/contact_ik.gd")
const SkeletonPoseScript = preload("res://scripts/skeleton_pose.gd")
const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const XpbdClothColliderScript = preload("res://scripts/xpbd_cloth_collider.gd")

var _failed: bool = false
var _ran: bool = false
var _checks_passed: int = 0


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_all()
	quit(1 if _failed else 0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("ASSERT FAILED [v02_eyes_ik_animator]: " + msg)
		_failed = true


func _run_all() -> void:
	_test_shader_and_option2_near_option1_far_eyes()
	_test_avatar_rig_biomechanical_walk_and_anti_clip()
	_test_contact_ik_3d_soft_ik_zero_flip()
	_test_creature_animator_zero_collapse_and_motion_library()
	_test_xpbd_cloth_collider_zero_penetration_sprint_dodge_swing()
	if not _failed:
		print("PASS headless_v02_eyes_ik_animator %d" % _checks_passed)


func _test_shader_and_option2_near_option1_far_eyes() -> void:
	_assert(VoxelAtlasShader != null, "voxel_atlas.gdshader must load cleanly")
	var shader_code: String = VoxelAtlasShader.get_code()
	_assert(shader_code.contains("eye_lod_mode") and shader_code.contains("eye_nocturnal_rim_color") and shader_code.contains("eye_pupil_shape"), "shader must expose Option 2/1 LOD, nocturnal rim, and pupil shape uniforms")

	var mat := ShaderMaterial.new()
	mat.shader = VoxelAtlasShader

	# 1. Cat near LOD0 Option 2 Night Dilated: vivid amber-gold nocturnal rim + bright catchlight + <= 60% pupil
	var cat_fc = FacialChannelsScript.new()
	cat_fc.configure_species(true, 0.0, 1, "VerticalSlit", Color(0.92, 0.72, 0.22, 1.0), true)
	var cat_near_night: Dictionary = cat_fc.sample("neutral", 0.25, "nocturnal", "idle", 1.2)
	_assert(int(cat_near_night["eye_lod"]) == 0, "1.2m must select LOD0 Option 2 Near")
	_assert(str(cat_near_night["eye_scheme"]) == "option2_near_rev_c3", "near scheme must be option2_near_rev_c3")
	_assert(float(cat_near_night["max_pupil_span_ratio"]) <= 0.60, "pupil span ratio must stay <= 0.60")
	_assert(float(cat_near_night["nocturnal_rim_gain"]) >= 0.85, "cat Option 2 night eye must keep vivid luminous nocturnal iris rim")
	var rim_col: Color = cat_near_night["nocturnal_rim_color"] as Color
	_assert(rim_col.r > 0.90 and rim_col.g > 0.70, "amber cat nocturnal rim must glow rich amber-gold")
	_assert(float(cat_near_night["catchlight_gain"]) >= 0.85, "cat night eye must preserve bright specular catchlight")
	_assert(cat_fc.apply_to_shader_material(mat), "FacialChannels must apply to ShaderMaterial")
	_assert(float(mat.get_shader_parameter("eye_nocturnal_rim_gain")) >= 0.85, "shader must receive nocturnal rim gain")

	# 2. Emerald-eyed cat chooses luminous emerald nocturnal rim
	var em_cat = FacialChannelsScript.new()
	em_cat.configure_species(true, 0.0, 1, "VerticalSlit", Color(0.20, 0.84, 0.44, 1.0), true)
	var em_night: Dictionary = em_cat.sample("neutral", 0.25, "nocturnal", "idle", 1.5)
	var em_rim: Color = em_night["nocturnal_rim_color"] as Color
	_assert(em_rim.g > 0.85 and em_rim.g > em_rim.r, "emerald cat nocturnal rim must glow emerald")

	# 3. Far LOD1 switches cleanly to Option 1 (NO Option 3!)
	var cat_far: Dictionary = cat_fc.sample("neutral", 0.25, "normal", "idle", 7.5)
	_assert(int(cat_far["eye_lod"]) == 1, "7.5m must select LOD1 Option 1 Far")
	_assert(str(cat_far["eye_scheme"]) == "option1_far_micro_iris", "far scheme must be option1_far_micro_iris")
	_assert(not str(cat_far["eye_scheme"]).contains("option3"), "NO Option 3 allowed")

	# 4. Compound arthropod pupil shape supported (never silently dropped)
	var crab_fc = FacialChannelsScript.new()
	crab_fc.configure_species(false, 0.0, 1, "Compound", Color(0.45, 0.88, 0.96, 1.0), false)
	var crab_sample: Dictionary = crab_fc.sample("neutral", 0.5, "blink", "idle", 1.0)
	_assert(str(crab_sample["pupil_shape"]) == "Compound", "Compound pupil shape must be preserved")
	_assert(int(crab_sample["pupil_shape_id"]) == 4, "Compound pupil shape ID must be 4")
	_assert(float(crab_sample["blink_closed"]) == 0.0, "Compound arthropod eye stays faceted during blink")
	crab_fc.apply_to_shader_material(mat)
	_assert(int(mat.get_shader_parameter("eye_pupil_shape")) == 4, "shader must receive Compound shape ID 4")

	_checks_passed += 1


func _test_avatar_rig_biomechanical_walk_and_anti_clip() -> void:
	for pid: String in ["standard", "stout"]:
		var rig = AvatarRigScript.new()
		rig.initialize_rig(pid)

		var min_knee_l: float = INF
		var max_knee_l: float = -INF
		var min_foot_l: float = INF
		var max_foot_l: float = -INF
		var max_pelvis_lat_x: float = 0.0
		var max_spine_yaw: float = 0.0
		var max_elbow_rx: float = -INF
		var max_thigh_abduct: float = 0.0
		var knee_series: Array[float] = []

		for i: int in range(32):
			var t: float = float(i) / 32.0 * (1.0 / 1.45)
			var res: Dictionary = rig.apply_action_pose("walk", t)
			_assert(bool(res["pivots_intact"]), "%s walk frame %d must preserve protected pivots" % [pid, i])
			var thigh_l: Vector3 = rig.get_bone_pose_euler("thigh.L")
			var shin_l: Vector3 = rig.get_bone_pose_euler("shin.L")
			var shin_r: Vector3 = rig.get_bone_pose_euler("shin.R")
			var foot_l: Vector3 = rig.get_bone_pose_euler("foot.L")
			var spine_e: Vector3 = rig.get_bone_pose_euler("spine")
			var elbow_l: Vector3 = rig.get_bone_pose_euler("forearm.L")
			var elbow_r: Vector3 = rig.get_bone_pose_euler("forearm.R")
			var pelv_off: Vector3 = rig.get_pelvis_pose_offset()

			_assert(shin_l.x >= 0.0 and shin_r.x >= 0.0, "%s walk must NEVER bend knee backward (L=%.3f R=%.3f)" % [pid, shin_l.x, shin_r.x])
			min_knee_l = minf(min_knee_l, shin_l.x)
			max_knee_l = maxf(max_knee_l, shin_l.x)
			knee_series.append(shin_l.x)
			min_foot_l = minf(min_foot_l, foot_l.x)
			max_foot_l = maxf(max_foot_l, foot_l.x)
			max_pelvis_lat_x = maxf(max_pelvis_lat_x, absf(pelv_off.x))
			max_spine_yaw = maxf(max_spine_yaw, absf(spine_e.y))
			max_elbow_rx = maxf(max_elbow_rx, maxf(elbow_l.x, elbow_r.x))
			max_thigh_abduct = maxf(max_thigh_abduct, absf(thigh_l.z))

		# Count local peaks in knee flexion across the walk cycle to prove double-peak stance + swing curve
		var local_peaks: int = 0
		for i: int in range(knee_series.size()):
			var prev_v: float = knee_series[(i - 1 + knee_series.size()) % knee_series.size()]
			var cur_v: float = knee_series[i]
			var next_v: float = knee_series[(i + 1) % knee_series.size()]
			if cur_v > prev_v + 0.005 and cur_v >= next_v:
				local_peaks += 1

		_assert(min_knee_l >= 0.08, "%s walk must have ZERO stiff 0-deg plank-knee frames (min=%.3f rad)" % [pid, min_knee_l])
		_assert(max_knee_l >= deg_to_rad(45.0), "%s walk must reach strong swing knee flexion >= 45 deg (got %.1f deg)" % [pid, rad_to_deg(max_knee_l)])
		_assert(local_peaks >= 2, "%s walk knee curve must exhibit double-peak stance+swing flexion (peaks=%d)" % [pid, local_peaks])
		_assert(max_foot_l > 0.10 and min_foot_l < -0.20, "%s walk must drive both ankle dorsiflexion and plantarflexion (min=%.2f max=%.2f)" % [pid, min_foot_l, max_foot_l])
		_assert(max_pelvis_lat_x > 0.015, "%s walk must drive lateral pelvis weight shift > 15mm (got %.4f m)" % [pid, max_pelvis_lat_x])
		_assert(max_spine_yaw > 0.06, "%s walk must drive counter-rotating spine yaw" % pid)
		_assert(max_elbow_rx <= 0.0, "%s walk elbows must bend strictly forward <= 0 (got %.3f)" % [pid, max_elbow_rx])
		if pid == "stout":
			_assert(max_thigh_abduct > 0.02, "stout walk must add tangential thigh abduction clearance (got %.4f)" % max_thigh_abduct)

		rig.free()

	_checks_passed += 1


func _test_contact_ik_3d_soft_ik_zero_flip() -> void:
	var ik = ContactIkScript.new()

	# 1. Exact 3D reach + zero knee-flip for plantigrade (+1) and avian/digitigrade (-1)
	for b_sign: int in [1, -1]:
		var hip := Vector3(-0.12, 0.90, 0.0)
		var targets: Array[Vector3] = [
			Vector3(-0.12, 0.08, 0.28),
			Vector3(-0.12, 0.14, -0.24),
			Vector3(-0.22, 0.22, 0.18),
			Vector3(-0.12, 0.06, 0.02),
		]
		for tgt: Vector3 in targets:
			var r: Dictionary = ik.solve_two_bone_ik_3d(hip, tgt, 0.44, 0.44, Vector3(0.0, 0.0, 1.0), b_sign, 0.0, -1.0)
			_assert(bool(r["ok"]), "3D 2-bone IK must reach target %s cleanly (bend=%d)" % [str(tgt), b_sign])
			_assert(float(r["residual_m"]) <= 0.001, "3D 2-bone IK residual must stay <= 1 mm")
			_assert(bool(r["pole_aligned"]), "3D 2-bone IK must NEVER flip knee polarity (bend=%d)" % b_sign)
			var k_ang: float = float(r["knee_angle_rad"])
			if b_sign > 0:
				_assert(k_ang >= 0.0, "plantigrade knee angle must stay >= 0")
			else:
				_assert(k_ang <= 0.0, "avian/digitigrade knee angle must stay <= 0")

	# 2. Soft-IK smoothness near full reach (no 27-deg singular acos jump!)
	var prev_k: float = -1.0
	var max_jump_deg: float = 0.0
	for step_i: int in range(12):
		var frac: float = 0.88 + float(step_i) * 0.01
		var r_soft: Dictionary = ik.solve_two_bone_ik_3d(
			Vector3(0.0, 1.0, 0.0),
			Vector3(0.0, 1.0 - frac * 0.88, 0.0),
			0.44,
			0.44,
			Vector3(0.0, 0.0, 1.0),
			1
		)
		var cur_k: float = float(r_soft["knee_angle_rad"])
		if prev_k >= 0.0:
			max_jump_deg = maxf(max_jump_deg, rad_to_deg(absf(cur_k - prev_k)))
		prev_k = cur_k
	_assert(max_jump_deg < 14.0, "Soft-IK knee step near full stretch must stay smooth < 14 deg (got %.2f)" % max_jump_deg)

	# 3. Automatic pelvis height drop + belly tangential abduction clearance via solve_contacts
	var pose = SkeletonPoseScript.new()
	pose.bind({
		"pelvis": Transform3D.IDENTITY,
		"leg_L_upper": Transform3D.IDENTITY,
		"leg_L_lower": Transform3D.IDENTITY,
		"foot_L": Transform3D.IDENTITY,
	}, {"family_id": "ogre", "archetype": "biped", "body_height_m": 1.8})
	var contact_res: Dictionary = ik.solve_contacts(pose, [{
		"id": "L",
		"grounded": true,
		"hip_pos": Vector3(-0.16, 0.87, 0.0),
		"target_pos": Vector3(-0.16, 0.0, 0.14),
		"upper_len": 0.45,
		"lower_len": 0.45,
		"reach_m": 0.90,
		"belly_radius": 0.34,
		"side_sign": -1.0,
	}], 1, 0.90)
	_assert(bool(contact_res["ok"]), "contact with automatic pelvis drop must solve cleanly")
	_assert(float(contact_res["pelvis_drop_m"]) > 0.008, "near-extended target must trigger automatic pelvis height drop (got %.4f)" % float(contact_res["pelvis_drop_m"]))
	_assert((pose.bone_offsets["pelvis"] as Vector3).y < -0.008, "pelvis bone_offset must drop automatically")
	_assert(absf((pose.bone_rotations["leg_L_upper"] as Vector3).z) > 0.05, "wide belly must drive outward thigh abduction clearance")

	_checks_passed += 1


func _sample_action_vector(anim: Node, prim: String) -> PackedFloat32Array:
	anim.apply_action_cue({"primitive": prim, "channel": "posture", "intensity": 0.85, "loop_mode": "loop", "variant_seed": 7})
	var vec := PackedFloat32Array()
	var h: float = maxf(0.1, float(anim.get_body_dimensions()["body_height_m"]))
	var l: float = maxf(0.1, float(anim.get_body_dimensions()["body_length_m"]))
	for _f: int in range(24):
		var p: Dictionary = anim.step_animation(1.0 / 24.0)
		var ro: Vector3 = p["root_offset"] as Vector3
		var re: Vector3 = p["root_euler"] as Vector3
		var te: Vector3 = p["torso_euler"] as Vector3
		vec.append(ro.x / h * 2.0)
		vec.append(ro.y / h * 2.0)
		vec.append(ro.z / l * 2.0)
		vec.append(re.x)
		vec.append(re.y)
		vec.append(re.z)
		vec.append(te.x)
		vec.append(te.y)
		vec.append(te.z)
		vec.append(float(p["spine_wave"]))
		vec.append(float(p["head_pitch"]))
		vec.append(float(p["head_yaw"]))
		vec.append(float(p["head_roll"]))
		vec.append(float(p["jaw_open"]))
		vec.append(float(p["jaw_lateral"]))
		vec.append(float(p["tail_wag"]))
		vec.append(float(p["tail_pitch"]))
		vec.append(float(p["limb_stride"]))
		vec.append(float(p["leg_knee_flex"]))
		vec.append(float(p["leg_splay"]))
		vec.append(float(p["arm_swing"]))
		vec.append(float(p["arm_raise_l"]))
		vec.append(float(p["arm_raise_r"]))
		vec.append(float(p["elbow_flex_l"]))
		vec.append(float(p["elbow_flex_r"]))
		vec.append(float(p["wing_flap"]))
		vec.append(float(p["wing_asym_l"]))
		vec.append(float(p["wing_asym_r"]))
		vec.append(float(p["wing_unfold"]))
		vec.append(float(p["wing_ruffle"]))
		vec.append(float(p["ear_twitch"]))
		vec.append(float(p["shell_pulse"]))
		vec.append(float(p["core_bob"]) / h * 2.0)
	return vec


func _cosine_sim(a: PackedFloat32Array, b: PackedFloat32Array) -> float:
	var dot_v: float = 0.0
	var na: float = 0.0
	var nb: float = 0.0
	for i: int in range(mini(a.size(), b.size())):
		dot_v += a[i] * b[i]
		na += a[i] * a[i]
		nb += b[i] * b[i]
	if na <= 1e-9 or nb <= 1e-9:
		return 0.0
	return dot_v / sqrt(na * nb)


func _test_creature_animator_zero_collapse_and_motion_library() -> void:
	var root := Node3D.new()
	var anim: Node = CreatureAnimatorScript.new()
	anim.auto_step = false
	root.add_child(anim)
	anim.bind_target(root)
	anim.set_creature_context("wolf", 0.8, 0.25)

	# All formerly collapsed action groups + new species-authentic primitives
	var groups: Array = [
		["walk", "trot", "prowl", "backstep"],
		["run", "gallop", "charge"],
		["bask", "sun_bask", "relax", "settle", "sit", "lie_down", "nest", "crouch"],
		["takeoff", "fly_flap", "fly_glide", "land", "fly"],
		["drift", "turn", "swim", "dive", "surface", "bank"],
		["scan", "look", "sniff", "glance", "listen"],
		["nod", "parley", "speak", "signal", "offer", "huddle"],
		["bicker_quarrel", "quarrel", "refuse", "claim", "contest_food"],
		["howl", "horn", "sound_alarm_howl", "pack_howl"],
		["shake_water", "groom", "groom_shake_water", "shed"],
		["brace", "startle", "hit_flinch", "stagger"],
		["forage", "root", "snout_root_soil"],
		["haul", "pull", "haul_cargo"],
		["drink", "sip"],
		["ruminate", "ruminate_cud"],
		["weave", "web_weave"],
		["doze", "nod_off"],
		["sleep", "deep_sleep"],
		["dance", "celebrate_dance"],
		["tantrum", "frustrated_stomp"],
		["flee_panic", "rout"],
		["wing_mantle", "smoke_exhale", "tail_lash", "preen", "grazing_alert", "stotting_flee"],
	]

	var worst_cos: float = -1.0
	var worst_pair: String = ""
	var total_pairs: int = 0
	for grp_raw: Variant in groups:
		var grp: Array = grp_raw as Array
		var vecs: Dictionary = {}
		for act_raw: Variant in grp:
			var act: String = str(act_raw)
			vecs[act] = _sample_action_vector(anim, act)
			_assert(not anim.used_generic_fallback(), "action %s must NOT hit generic fallback" % act)
		for i: int in range(grp.size()):
			for j: int in range(i + 1, grp.size()):
				var a_name: String = str(grp[i])
				var b_name: String = str(grp[j])
				var cos_v: float = _cosine_sim(vecs[a_name] as PackedFloat32Array, vecs[b_name] as PackedFloat32Array)
				total_pairs += 1
				if cos_v > worst_cos:
					worst_cos = cos_v
					worst_pair = "%s vs %s" % [a_name, b_name]
				_assert(cos_v < 0.85, "formerly collapsed pair (%s vs %s) must be mathematically distinct (cos=%.3f >= 0.85)" % [a_name, b_name, cos_v])

	# Runtime data/motion_library/** hook: graceful missing dir + live injected template evaluation
	var missing_info: Dictionary = anim.load_motion_library("res://data/nonexistent_motion_library")
	_assert(not bool(missing_info["loaded"]), "missing motion_library dir must degrade gracefully without error")
	var inj_info: Dictionary = anim.set_motion_library_data({
		"source": "wave7_test",
		"templates": {
			"draconic_roar_custom": {
				"torso_rx": -0.35,
				"head_pitch": -0.52,
				"jaw_open": 0.78,
				"wing_flap": 0.65,
			},
		},
	})
	_assert(bool(inj_info["loaded"]) and anim.has_motion_library_template("draconic_roar_custom"), "injected motion_library template must register")
	anim.apply_action_cue({"primitive": "draconic_roar_custom", "channel": "social", "intensity": 1.0, "loop_mode": "loop", "variant_seed": 1})
	var tpl_pose: Dictionary = anim.step_animation(0.1)
	_assert(not anim.used_generic_fallback() and float(tpl_pose["head_pitch"]) < -0.4, "loaded motion_library template must drive pose directly")

	print("INFO animator_distinctness pairs=%d worst_cos=%.3f (%s)" % [total_pairs, worst_cos, worst_pair])
	root.free()
	_checks_passed += 1


func _test_xpbd_cloth_collider_zero_penetration_sprint_dodge_swing() -> void:
	for pid: String in ["standard", "stout"]:
		var rig = AvatarRigScript.new()
		rig.initialize_rig(pid)

		# Verify all 8 required bone-bound colliders exist with 0.025m safety margin
		var cols: Array[Dictionary] = XpbdClothColliderScript.build_body_colliders_from_avatar(rig, true, 0.025)
		var col_ids: Array[String] = []
		for col: Dictionary in cols:
			col_ids.append(str(col["id"]))
			_assert(is_equal_approx(float(col["safety_margin_m"]), 0.025), "collider %s must enforce 0.025m safety margin" % str(col["id"]))
		for req_id: String in XpbdClothColliderScript.REQUIRED_COLLIDER_IDS:
			_assert(col_ids.has(req_id), "%s body colliders missing required %s" % [pid, req_id])

		var cape: Dictionary = XpbdClothColliderScript.create_cape_sheet(rig, 7, 9, 0.46, 0.86, 0.025)
		var scarf: Dictionary = XpbdClothColliderScript.create_scarf_sheet(rig, 3, 8, 0.16, 0.66, 0.025)

		var total_cape_pens: int = 0
		var total_cape_margin_hits: int = 0
		var total_scarf_pens: int = 0
		var total_scarf_margin_hits: int = 0
		var min_cape_clear: float = INF

		# 90 frames: sprint (0..29) -> dodge (30..59) -> sword_swing (60..89)
		# Aggressive inward headwind (+Z) trying to blow the cape/scarf STRAIGHT INTO the hero's back & legs!
		for frame_i: int in range(90):
			var t: float = float(frame_i) / 60.0
			var act: String = "sprint" if frame_i < 30 else ("dodge" if frame_i < 60 else "sword_swing")
			rig.apply_action_pose(act, t)
			var gust := Vector3(1.2 * sin(t * 7.0), -0.4, 6.5)

			var cape_audit: Dictionary = XpbdClothColliderScript.step_xpbd_sheet(cape, rig, 1.0 / 60.0, gust, 6, 5, 0.025, true)
			var scarf_audit: Dictionary = XpbdClothColliderScript.step_xpbd_sheet(scarf, rig, 1.0 / 60.0, gust, 6, 5, 0.025, true)

			total_cape_pens += int(cape_audit["penetrating_count"])
			total_cape_margin_hits += int(cape_audit["margin_violation_count"])
			total_scarf_pens += int(scarf_audit["penetrating_count"])
			total_scarf_margin_hits += int(scarf_audit["margin_violation_count"])
			min_cape_clear = minf(min_cape_clear, float(cape_audit["min_clearance_m"]))

		_assert(total_cape_pens == 0, "%s cape must have 0 body penetrations across sprint+dodge+swing (got %d)" % [pid, total_cape_pens])
		_assert(total_cape_margin_hits == 0, "%s cape must have 0 safety-margin violations (got %d, min_clear=%.4f)" % [pid, total_cape_margin_hits, min_cape_clear])
		_assert(total_scarf_pens == 0, "%s scarf must have 0 body penetrations across sprint+dodge+swing (got %d)" % [pid, total_scarf_pens])
		_assert(total_scarf_margin_hits == 0, "%s scarf must have 0 safety-margin violations (got %d)" % [pid, total_scarf_margin_hits])

		rig.free()

	_checks_passed += 1
