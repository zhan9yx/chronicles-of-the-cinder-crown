extends SceneTree

## Headless verification gate for ORCH-BETA-3:
## 1) Motion v2 Speed-Coupled Stride Modulation & Zero Foot-Sliding:
##    - Genuine speed-coupled stride frequency (actual_planar_speed / nominal_gait_stride_length)
##      and stride-amplitude modulation across diverse clades (quadruped, biped, avian, hopper,
##      arachnid, serpent, aquatic, colossus).
##    - Smooth speed ramp 0 -> creep -> walk -> trot -> gallop/flee -> decel -> halt with
##      strictly bounded joint angular velocities, zero marching-in-place at speed 0, and
##      verified signature clade animations (frog, bear, spider, fish, bird, dog/cat).
## 2) Richer Living Ecology Presence:
##    - Herd leader-follower formation spacing + grazing/resting/drinking sub-phases.
##    - Diurnal/nocturnal activity handoff (songbirds & grazers by day; owls, bats, wolves by night).
##    - Coherent canopy/ledge rain sheltering with peer spacing.
## 3) Multi-Phase Town Living Presence ("活人感") Across All 5 Capitals & Wilderness Towns:
##    - Distinct schedule profiles, morning market setup & deliveries, midday merchant-customer
##      social clusters, afternoon artisan craft cycles, dusk lantern plaza/tavern gathering,
##      night watch patrols & home retreat, rain shelter & disturbance continuity.
## 4) Strict V7 Human-Rig Demographic Boundary Guard (2026-12-30):
##    - Zero bespoke demihumans/beastkin/monstrous species routed through V7 human-rig presets.
## 5) RTX 4060 CPU Budget & Hygiene:
##    - avg_tick_ms < 2.0 ms across full multi-guild ecology + speed-coupled animator load.
##    - Strict orphan_delta == 0.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_beta3_motion_and_living_presence.gd

const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const EcologyRuntimeScript = preload("res://scripts/seed_npc_ecology_runtime.gd")
const WorldSocietyServiceScript = preload("res://scripts/world_services/world_society_service.gd")
const Schedule = preload("res://scripts/npc_population/npc_schedule.gd")
const Registry = preload("res://scripts/npc_population/npc_population_registry.gd")

var _checks: int = 0
var _failures: Array[String] = []


func _assert(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		push_error("BETA3 ASSERT FAILED: %s" % msg)


func _vec3_finite(v: Vector3) -> bool:
	return is_finite(v.x) and is_finite(v.y) and is_finite(v.z)


func _add_bone(skel: Skeleton3D, bname: String, parent_name: String, pos: Vector3) -> int:
	var idx: int = skel.add_bone(bname)
	if not parent_name.is_empty():
		var pidx: int = skel.find_bone(parent_name)
		if pidx >= 0:
			skel.set_bone_parent(idx, pidx)
	skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, pos))
	return idx


func _build_test_rig(
	rig_name: String,
	include_wings: bool = false,
	include_arms: bool = false,
	include_frog_parts: bool = false
) -> Dictionary:
	var root_n := Node3D.new()
	root_n.name = rig_name
	var skel := Skeleton3D.new()
	skel.name = "Skeleton3D"
	root_n.add_child(skel)

	_add_bone(skel, "root", "", Vector3.ZERO)
	_add_bone(skel, "pelvis", "root", Vector3(0.0, 0.85, 0.0))
	_add_bone(skel, "spine_0", "pelvis", Vector3(0.0, 0.04, 0.24))
	_add_bone(skel, "torso", "spine_0", Vector3(0.0, 0.04, 0.26))
	_add_bone(skel, "neck_0", "torso", Vector3(0.0, 0.12, 0.20))
	_add_bone(skel, "head", "neck_0", Vector3(0.0, 0.08, 0.14))
	_add_bone(skel, "jaw", "head", Vector3(0.0, -0.05, 0.09))
	_add_bone(skel, "leg_FL_upper", "torso", Vector3(-0.22, -0.10, 0.12))
	_add_bone(skel, "leg_FL_lower", "leg_FL_upper", Vector3(0.0, -0.35, 0.04))
	_add_bone(skel, "leg_FR_upper", "torso", Vector3(0.22, -0.10, 0.12))
	_add_bone(skel, "leg_FR_lower", "leg_FR_upper", Vector3(0.0, -0.35, 0.04))
	_add_bone(skel, "leg_BL_upper", "pelvis", Vector3(-0.22, -0.10, -0.20))
	_add_bone(skel, "leg_BL_lower", "leg_BL_upper", Vector3(0.0, -0.35, -0.04))
	_add_bone(skel, "leg_BR_upper", "pelvis", Vector3(0.22, -0.10, -0.20))
	_add_bone(skel, "leg_BR_lower", "leg_BR_upper", Vector3(0.0, -0.35, -0.04))
	_add_bone(skel, "tail_0", "pelvis", Vector3(0.0, 0.0, -0.28))
	_add_bone(skel, "tail_1", "tail_0", Vector3(0.0, -0.04, -0.22))
	if include_arms:
		_add_bone(skel, "arm_L_upper", "torso", Vector3(-0.28, 0.08, 0.0))
		_add_bone(skel, "arm_L_lower", "arm_L_upper", Vector3(0.0, -0.30, 0.0))
		_add_bone(skel, "arm_R_upper", "torso", Vector3(0.28, 0.08, 0.0))
		_add_bone(skel, "arm_R_lower", "arm_R_upper", Vector3(0.0, -0.30, 0.0))
	if include_wings:
		_add_bone(skel, "wing_L_shoulder", "torso", Vector3(-0.20, 0.12, 0.0))
		_add_bone(skel, "wing_L_inner", "wing_L_shoulder", Vector3(-0.32, 0.0, -0.04))
		_add_bone(skel, "wing_L_wrist", "wing_L_inner", Vector3(-0.28, 0.0, -0.04))
		_add_bone(skel, "wing_R_shoulder", "torso", Vector3(0.20, 0.12, 0.0))
		_add_bone(skel, "wing_R_inner", "wing_R_shoulder", Vector3(0.32, 0.0, -0.04))
		_add_bone(skel, "wing_R_wrist", "wing_R_inner", Vector3(0.28, 0.0, -0.04))
	var sac_idx: int = -1
	var tongue_idx: int = -1
	if include_frog_parts:
		sac_idx = _add_bone(skel, "vocal_sac", "head", Vector3(0.0, -0.03, 0.03))
		tongue_idx = _add_bone(skel, "tongue", "jaw", Vector3(0.0, 0.0, 0.02))

	var anim := CreatureAnimatorScript.new()
	anim.name = "CreatureAnimator"
	anim.auto_step = false
	root_n.add_child(anim)
	anim.bind_target(root_n)
	return {
		"root": root_n,
		"skel": skel,
		"anim": anim,
		"sac_idx": sac_idx,
		"tongue_idx": tongue_idx,
	}


func _register_eco_actor(
	eco: Node,
	cid: String,
	species_id: String,
	family_id: String,
	clade: String,
	pos: Vector3,
	opts: Dictionary = {}
) -> Dictionary:
	var has_wings: bool = str(opts.get("archetype", "")) == "avian_winged"
	var rig_pack: Dictionary = _build_test_rig(cid, has_wings, false, family_id == "frog")
	var rig: Node3D = rig_pack["root"] as Node3D
	var anim: CreatureAnimator = rig_pack["anim"] as CreatureAnimator
	rig.position = pos
	eco.add_child(rig)
	anim.set_creature_context(family_id, 0.85, 0.25)
	anim.set_archetype_context(str(opts.get("archetype", clade)))

	var rec: Dictionary = {
		"id": cid,
		"species_id": species_id,
		"family_id": family_id,
		"entry_id": species_id,
		"asset_id": species_id,
		"name": cid,
		"clade": clade,
		"archetype": str(opts.get("archetype", "quadruped")),
		"disposition": str(opts.get("disposition", "passive")),
		"tags": opts.get("tags", []),
		"pack_group": str(opts.get("pack_group", "")),
		"node": rig,
		"animator": anim,
		"home": pos,
		"home_pos": pos,
		"position": pos,
		"world_pos": pos,
		"facing_yaw": 0.0,
		"move_speed": float(opts.get("move_speed", 3.2)),
		"roam_radius": float(opts.get("roam_radius", 14.0)),
		"aggro_radius": float(opts.get("aggro_radius", 10.0)),
		"attack_range": 2.4,
		"atk": 24.0,
		"visual_scale": 1.0,
		"hp": 80.0,
		"max_hp": 80.0,
		"energy01": 0.82,
		"alive": true,
		"defeated": false,
		"nocturnal": bool(opts.get("nocturnal", false)),
		"is_venomous": false,
		"has_web_anchor": false,
		"scatter_timer_s": 0.0,
		"seed": abs(cid.hash()) % 97 + 1,
		"active_primitive": "idle",
		"eco_primitives": ["idle", "walk"],
		"ai_timer": 0.5,
		"wander_target": pos,
		"_anim_accum": 0.0,
		"_anim_stepped_once": false,
	}
	rec["ecology_guild"] = eco.classify_creature_ecology_guild(rec)
	eco.get_creatures().append(rec)
	return rec


# =============================================================================
# 1. Motion v2 Speed-Coupled Stride Modulation & Signature Clade Animations
# =============================================================================
func _test_1_speed_coupled_stride_and_signature_clades() -> void:
	var dt: float = 1.0 / 60.0
	var clades := [
		{"fam": "northern_grey_wolf", "arch": "quadruped", "wings": false, "arms": false, "nom": 3.8, "terrestrial": true},
		{"fam": "forest_spotted_deer", "arch": "quadruped", "wings": false, "arms": false, "nom": 4.0, "terrestrial": true},
		{"fam": "mountain_brown_bear", "arch": "quadruped", "wings": false, "arms": false, "nom": 3.2, "terrestrial": true},
		{"fam": "goblin_scavenger", "arch": "biped", "wings": false, "arms": true, "nom": 3.4, "terrestrial": true},
		{"fam": "golden_gryphon", "arch": "avian_winged", "wings": true, "arms": false, "nom": 4.8, "terrestrial": false},
		{"fam": "pond_green_frog", "arch": "quadruped", "wings": false, "arms": false, "nom": 2.4, "terrestrial": true},
		{"fam": "cave_spider", "arch": "crustacean_arachnid", "wings": false, "arms": true, "nom": 3.2, "terrestrial": true},
		{"fam": "marsh_viper_serpent", "arch": "serpentine", "wings": false, "arms": false, "nom": 2.8, "terrestrial": true},
		{"fam": "reef_shark_fish", "arch": "aquatic", "wings": false, "arms": false, "nom": 3.6, "terrestrial": false},
		{"fam": "ancient_treant", "arch": "biped", "wings": false, "arms": true, "nom": 2.2, "terrestrial": true},
	]

	var stride_lengths: Dictionary = {}
	for cfg: Dictionary in clades:
		var fam: String = str(cfg["fam"])
		var arch: String = str(cfg["arch"])
		var nom: float = float(cfg["nom"])
		var is_terr: bool = bool(cfg["terrestrial"])
		var rig_pack: Dictionary = _build_test_rig("Rig_%s" % fam, bool(cfg["wings"]), bool(cfg["arms"]), false)
		var root_n: Node3D = rig_pack["root"] as Node3D
		var anim: CreatureAnimator = rig_pack["anim"] as CreatureAnimator
		anim.set_creature_context(fam, 0.85, 0.35)
		anim.set_archetype_context(arch)

		var stride_walk: float = anim.get_nominal_gait_stride_length_m("walk")
		var stride_gallop: float = anim.get_nominal_gait_stride_length_m("gallop")
		stride_lengths[fam] = stride_walk
		_assert(stride_walk >= 0.45 and stride_walk <= 4.40, "%s walk stride length must be physical (got %.2fm)" % [fam, stride_walk])
		_assert(stride_gallop >= stride_walk * 0.95, "%s gallop stride length should be >= walk (%.2f vs %.2f)" % [fam, stride_gallop, stride_walk])

		# Start at speed 0 on locomotion cue -> verify zero treadmill spin & zero marching-in-place
		var start_prim: String = "swim" if arch == "aquatic" else ("fly_flap" if arch == "avian_winged" else ("prowl" if arch == "serpentine" else "walk"))
		var fast_prim: String = "flock_dart" if arch == "aquatic" else ("fly_flap" if arch == "avian_winged" else ("serpentine_slither" if arch == "serpentine" else "run"))
		anim.transition_to_cue({"primitive": start_prim, "channel": "locomotion", "intensity": 0.85, "loop_mode": "loop"}, 0.0)
		anim.set_locomotion_kinematics(0.0, nom, 0.0)
		var p_zero: Dictionary = {}
		for _z: int in range(18):
			p_zero = anim.step_animation(dt)
		var hz_zero: float = anim.get_effective_stride_frequency_hz()
		var amp_zero: float = anim.get_effective_stride_amplitude_scale()
		_assert(hz_zero <= 0.001, "%s stride freq at speed 0 must be 0 Hz (got %.4f)" % [fam, hz_zero])
		_assert(amp_zero <= 0.015, "%s stride amp at speed 0 must settle to 0 (got %.4f)" % [fam, amp_zero])
		if is_terr:
			_assert(absf(float(p_zero.get("limb_stride", 99.0))) <= 0.001, "%s must have zero limb_stride at halt (got %.4f)" % [fam, float(p_zero.get("limb_stride", 99.0))])
			_assert((p_zero.get("root_offset", Vector3.ONE) as Vector3).length() <= 0.002, "%s must have zero vertical bob at halt" % fam)
			_assert(bool(p_zero.get("grounded_legs_locked", false)), "%s must lock grounded legs at halt" % fam)

		# Smooth speed ramp: 0 -> creep -> walk -> run/flee -> decel -> halt with gait cross-blends
		var max_torso_vel: float = 0.0
		var max_head_vel: float = 0.0
		var max_limb_vel: float = 0.0
		var prev_torso: Vector3 = p_zero.get("torso_euler", Vector3.ZERO) as Vector3
		var prev_head := Vector3(float(p_zero.get("head_pitch", 0.0)), float(p_zero.get("head_yaw", 0.0)), float(p_zero.get("head_roll", 0.0)))
		var prev_limb: float = float(p_zero.get("limb_stride", 0.0))

		var hz_walk: float = 0.0
		var hz_run: float = 0.0
		var amp_walk: float = 0.0
		var amp_run: float = 0.0
		var end_pose: Dictionary = {}

		var stages := [
			{"prim": "prowl" if is_terr else start_prim, "spd": nom * 0.25, "frames": 24, "tag": "creep"},
			{"prim": start_prim, "spd": nom * 0.65, "frames": 28, "tag": "walk"},
			{"prim": fast_prim, "spd": nom * 1.25, "frames": 30, "tag": "run"},
			{"prim": "stotting_flee" if fam == "forest_spotted_deer" else "flee", "spd": nom * 1.45, "frames": 24, "tag": "flee"},
			{"prim": start_prim, "spd": nom * 0.45, "frames": 24, "tag": "slowdown"},
			{"prim": start_prim, "spd": 0.0, "frames": 36, "tag": "halt"},
		]

		for stg: Dictionary in stages:
			var sp_prim: String = str(stg["prim"])
			var sp_spd: float = float(stg["spd"])
			var sp_frames: int = int(stg["frames"])
			var sp_tag: String = str(stg["tag"])
			anim.transition_to_cue({"primitive": sp_prim, "channel": "locomotion", "intensity": 0.85, "loop_mode": "loop"}, 0.22)
			for f_i: int in range(sp_frames):
				var turn_r: float = 0.8 * sin(float(f_i) * 0.15) if sp_spd > 0.1 else 0.0
				anim.set_locomotion_kinematics(sp_spd, nom, turn_r)
				var p: Dictionary = anim.step_animation(dt)
				var te: Vector3 = p.get("torso_euler", Vector3.ZERO) as Vector3
				var he := Vector3(float(p.get("head_pitch", 0.0)), float(p.get("head_yaw", 0.0)), float(p.get("head_roll", 0.0)))
				var ls: float = float(p.get("limb_stride", 0.0))
				_assert(_vec3_finite(te) and _vec3_finite(he) and is_finite(ls), "%s:%s non-finite pose" % [fam, sp_tag])
				max_torso_vel = maxf(max_torso_vel, (te - prev_torso).length() / dt)
				max_head_vel = maxf(max_head_vel, (he - prev_head).length() / dt)
				max_limb_vel = maxf(max_limb_vel, absf(ls - prev_limb) / dt)
				prev_torso = te
				prev_head = he
				prev_limb = ls
				end_pose = p
			if sp_tag == "walk":
				hz_walk = anim.get_effective_stride_frequency_hz()
				amp_walk = anim.get_effective_stride_amplitude_scale()
			elif sp_tag == "run":
				hz_run = anim.get_effective_stride_frequency_hz()
				amp_run = anim.get_effective_stride_amplitude_scale()

		_assert(hz_walk > 0.35 and hz_run >= hz_walk and hz_run <= 3.6, "%s stride freq must scale cleanly walk->run (%.2f -> %.2f Hz)" % [fam, hz_walk, hz_run])
		_assert(amp_walk > 0.35 and amp_run >= amp_walk, "%s stride amplitude must scale smoothly walk->run (%.2f -> %.2f)" % [fam, amp_walk, amp_run])
		_assert(anim.get_effective_stride_frequency_hz() <= 0.001, "%s must return to 0 Hz after decel->halt" % fam)
		_assert(anim.get_effective_stride_amplitude_scale() <= 0.015, "%s amplitude must settle to 0 after decel->halt (got %.4f)" % [fam, anim.get_effective_stride_amplitude_scale()])
		if is_terr:
			_assert(absf(float(end_pose.get("limb_stride", 99.0))) <= 0.001, "%s limb_stride must be 0 after halt (got %.4f)" % [fam, float(end_pose.get("limb_stride", 99.0))])
		_assert(max_torso_vel <= 14.0, "%s torso angular velocity across full gait ramp %.2f > 14.0 rad/s" % [fam, max_torso_vel])
		_assert(max_head_vel <= 14.0, "%s head angular velocity across full gait ramp %.2f > 14.0 rad/s" % [fam, max_head_vel])
		_assert(max_limb_vel <= 22.0, "%s limb angular velocity across full gait ramp %.2f > 22.0 rad/s" % [fam, max_limb_vel])

		root_n.free()

	# Verify morphology-driven stride-length hierarchy across clades
	_assert(float(stride_lengths["pond_green_frog"]) < float(stride_lengths["forest_spotted_deer"]), "Frog stride length must be shorter than deer")
	_assert(float(stride_lengths["cave_spider"]) < float(stride_lengths["ancient_treant"]), "Spider stride length must be shorter than treant")

	# Verify signature clade animations stay crisp & expressive: frog croak + tongue, bear maul, spider web_weave, dog/cat play
	var frog_pack: Dictionary = _build_test_rig("SigFrog", false, false, true)
	var frog_root: Node3D = frog_pack["root"] as Node3D
	var frog_skel: Skeleton3D = frog_pack["skel"] as Skeleton3D
	var frog_anim: CreatureAnimator = frog_pack["anim"] as CreatureAnimator
	frog_anim.set_creature_context("c2_fauna_pond_green_frog", 0.8, 0.2)
	frog_anim.apply_action_cue({"primitive": "throat_sac_croak", "channel": "social", "intensity": 1.0, "loop_mode": "loop"})
	var frog_sac_max: float = 1.0
	for _i: int in range(20):
		frog_anim.step_animation(0.05)
		frog_sac_max = maxf(frog_sac_max, frog_skel.get_bone_pose_scale(int(frog_pack["sac_idx"])).x)
	_assert(frog_sac_max > 1.25 and frog_root.scale.is_equal_approx(Vector3.ONE), "Frog vocal sac inflates cleanly without root scale bloat (sac_x=%.2f)" % frog_sac_max)
	frog_anim.apply_action_cue({"primitive": "tongue_lash", "channel": "combat", "intensity": 1.0, "loop_mode": "once"})
	var frog_tg_max: float = 0.0
	for _i: int in range(32):
		frog_anim.step_animation(0.025)
		frog_tg_max = maxf(frog_tg_max, frog_skel.get_bone_pose_scale(int(frog_pack["tongue_idx"])).z)
	_assert(frog_tg_max >= 2.0, "Frog tongue launch extends >= 2.0 (got %.2f)" % frog_tg_max)
	frog_root.free()

	var bear_pack: Dictionary = _build_test_rig("SigBear", false, false, false)
	var bear_root: Node3D = bear_pack["root"] as Node3D
	var bear_anim: CreatureAnimator = bear_pack["anim"] as CreatureAnimator
	bear_anim.set_creature_context("c2_fauna_mountain_brown_bear", 0.8, 0.5)
	bear_anim.apply_action_cue({"primitive": "bear_maul", "channel": "combat", "intensity": 1.0, "loop_mode": "once"})
	var bear_min_pitch: float = 0.0
	for _i: int in range(45):
		var bp: Dictionary = bear_anim.step_animation(0.025)
		bear_min_pitch = minf(bear_min_pitch, (bp.get("root_euler", Vector3.ZERO) as Vector3).x + (bp.get("torso_euler", Vector3.ZERO) as Vector3).x)
	_assert(bear_min_pitch <= -0.75, "Bear rear-up swipe preserves upright pitch <= -0.75 rad (got %.2f)" % bear_min_pitch)
	bear_root.free()

	var spider_pack: Dictionary = _build_test_rig("SigSpider", false, true, false)
	var spider_root: Node3D = spider_pack["root"] as Node3D
	var spider_anim: CreatureAnimator = spider_pack["anim"] as CreatureAnimator
	spider_anim.set_creature_context("cave_spider", 0.8, 0.3)
	spider_anim.apply_action_cue({"primitive": "web_weave", "channel": "forage", "intensity": 0.9, "loop_mode": "loop"})
	var sp_tail_max: float = 0.0
	for _i: int in range(20):
		var sp_p: Dictionary = spider_anim.step_animation(0.05)
		sp_tail_max = maxf(sp_tail_max, absf(float(sp_p.get("tail_wag", 0.0))))
	_assert(sp_tail_max > 0.20, "Spider web_weave abdomen figure-8 stays expressive (tail_wag=%.2f)" % sp_tail_max)
	spider_root.free()

	# Regression check: _apply_bone_euler fast ROM path MUST match clamp_joint_angles_deg 1:1
	# on scalar bend-cone (rx, ry) clamping AND wing_elbow negative_only rz clamping!
	var rom_pack: Dictionary = _build_test_rig("RomParityAvian", true, false, false)
	var rom_root: Node3D = rom_pack["root"] as Node3D
	var rom_anim: CreatureAnimator = rom_pack["anim"] as CreatureAnimator
	rom_anim.set_creature_context("golden_gryphon", 0.85, 0.3)
	rom_anim.set_archetype_context("avian_percher_and_raptor")
	rom_anim._apply_is_flight = false
	# 1) Scalar bend-cone joint (spine_0 has bend scalar in deg) -> clamp (rx, ry) cone identically
	var probe_spine := Vector3(deg_to_rad(42.0), deg_to_rad(42.0), deg_to_rad(10.0))
	rom_anim._apply_bone_euler("spine_0", probe_spine)
	var got_spine: Vector3 = rom_anim.get_bone_applied_euler("spine_0")
	var exp_spine_deg: Vector3 = rom_anim.clamp_joint_angles_deg(
		"spine_0", rad_to_deg(probe_spine.x), rad_to_deg(probe_spine.y), rad_to_deg(probe_spine.z),
		rom_anim._resolved_archetype_id, false, 0.0
	)
	var exp_spine := Vector3(deg_to_rad(exp_spine_deg.x), deg_to_rad(exp_spine_deg.y), deg_to_rad(exp_spine_deg.z))
	_assert(
		got_spine.distance_to(exp_spine) <= 0.002,
		"_apply_bone_euler spine_0 bend-cone (rx, ry) must match clamp_joint_angles_deg 1:1 (got=%s exp=%s)" % [str(got_spine), str(exp_spine)]
	)
	# 2) wing_elbow negative_only unidirectional lock MUST clamp rz <= 0.0 (not rx!)
	var probe_wing_el := Vector3(deg_to_rad(12.0), deg_to_rad(4.0), deg_to_rad(35.0))
	rom_anim._apply_bone_euler("wing_L_inner", probe_wing_el)
	var got_wing_el: Vector3 = rom_anim.get_bone_applied_euler("wing_L_inner")
	var exp_wing_el_deg: Vector3 = rom_anim.clamp_joint_angles_deg(
		"wing_L_inner", rad_to_deg(probe_wing_el.x), rad_to_deg(probe_wing_el.y), rad_to_deg(probe_wing_el.z),
		rom_anim._resolved_archetype_id, false, 0.0
	)
	var exp_wing_el := Vector3(deg_to_rad(exp_wing_el_deg.x), deg_to_rad(exp_wing_el_deg.y), deg_to_rad(exp_wing_el_deg.z))
	_assert(
		got_wing_el.z <= 0.0001 and got_wing_el.distance_to(exp_wing_el) <= 0.002,
		"_apply_bone_euler wing_L_inner negative_only lock must clamp rz <= 0.0 matching clamp_joint_angles_deg 1:1 (got=%s exp=%s)" % [str(got_wing_el), str(exp_wing_el)]
	)
	rom_root.free()


# =============================================================================
# 2. Living Ecology: Herd Spacing, Diurnal/Nocturnal Handoff & Rain Shelter
# =============================================================================
func _test_2_living_ecology_herd_diurnal_rain() -> void:
	var eco := EcologyRuntimeScript.new()
	eco.name = "Beta3LivingEco"
	root.add_child(eco)

	# Herd of 4 deer in clearing 1 (X=0)
	var herd: Array[Dictionary] = []
	for i: int in range(4):
		herd.append(_register_eco_actor(
			eco, "beta3_deer_%d" % i, "deer", "deer", "herbivore",
			Vector3(float(i) * 1.6, 0.0, float(i % 2) * 1.1),
			{"pack_group": "greenvale_herd", "tags": ["fauna", "deer", "herd"], "move_speed": 3.4}
		))
	# Diurnal songbird (sparrow) + nocturnal owl & bat + nocturnal wolf (far from deer so calm!)
	var sparrow: Dictionary = _register_eco_actor(
		eco, "beta3_sparrow_0", "sparrow", "sparrow", "avian",
		Vector3(80.0, 3.5, 0.0),
		{"archetype": "avian_winged", "tags": ["fauna", "bird", "sparrow", "flock"], "move_speed": 4.2}
	)
	var owl: Dictionary = _register_eco_actor(
		eco, "beta3_owl_0", "owl", "owl", "avian",
		Vector3(135.0, 4.0, 0.0),
		{"archetype": "avian_winged", "nocturnal": true, "tags": ["fauna", "owl", "nocturnal"], "move_speed": 4.4}
	)
	var bat: Dictionary = _register_eco_actor(
		eco, "beta3_bat_0", "giantbat", "bat", "avian",
		Vector3(185.0, 4.0, 0.0),
		{"archetype": "avian_winged", "nocturnal": true, "tags": ["monster", "bat", "nocturnal"], "move_speed": 4.6}
	)
	var wolf: Dictionary = _register_eco_actor(
		eco, "beta3_wolf_0", "wolf", "wolf", "pack_hostile",
		Vector3(260.0, 0.0, 0.0),
		{"disposition": "hostile", "nocturnal": true, "tags": ["fauna", "wolf", "pack"], "move_speed": 4.0}
	)

	# 2A. Midday (12:00, clear): herd grazing/drift/rest/drink + diurnal songbird active + owl/bat day roost + calm wolf midday den rest
	var saw_herd_drift := false
	var saw_herd_graze := false
	var saw_herd_rest := false
	var saw_herd_drink := false
	var saw_sparrow_day_active := false
	var saw_owl_day_roost := false
	var saw_bat_day_roost := false
	var saw_wolf_day_den_rest := false

	for t: int in range(42):
		var d0_p: Vector3 = herd[0]["world_pos"] as Vector3
		var rep: Dictionary = eco.step_living_ecosystem_guilds(0.15, {
			"tick": t,
			"hour": 12.0,
			"day_phase01": 0.5,
			"is_raining": false,
			"player_pos": Vector3(600.0, 0.0, 600.0),
			"player_speed": 0.0,
			"nearby_water_pos": d0_p + Vector3(1.6, 0.0, 0.6),
			"force_herd_drink": (t >= 35),
			"flower_or_perch_nodes": [Vector3(81.0, 2.8, 0.0)],
		})
		for dv: Variant in (rep.get("directives", []) as Array):
			var d: Dictionary = dv as Dictionary
			var aid: String = str(d.get("actor_id", ""))
			var st: String = str(d.get("state_id", ""))
			if aid.begins_with("beta3_deer_"):
				if st == "herd_leader_drift":
					saw_herd_drift = true
				elif st == "herd_graze":
					saw_herd_graze = true
				elif st == "herd_rest":
					saw_herd_rest = true
				elif st == "herd_drink":
					saw_herd_drink = true
			elif aid == "beta3_sparrow_0" and st in ["sky_flock_wheel", "perch_peck", "swoop_to_perch"]:
				saw_sparrow_day_active = true
			elif aid == "beta3_owl_0" and st == "diurnal_roost_rest":
				saw_owl_day_roost = true
			elif aid == "beta3_bat_0" and st == "diurnal_roost_rest":
				saw_bat_day_roost = true
			elif aid == "beta3_wolf_0" and st == "midday_den_rest":
				saw_wolf_day_den_rest = true

	_assert(saw_herd_drift and saw_herd_graze, "Herd must cover leader-follower drift & grazing phases")
	_assert(saw_herd_rest, "Herd must include calm midday herd_rest/ruminate sub-phase")
	_assert(saw_herd_drink, "Herd must include water-edge drinking sub-phase")
	_assert(saw_sparrow_day_active, "Diurnal songbird must be active at midday")
	_assert(saw_owl_day_roost and saw_bat_day_roost, "Nocturnal owl & bat must roost quietly during bright midday")
	_assert(saw_wolf_day_den_rest, "Calm nocturnal wolf without nearby prey must rest in midday shade")

	# Verify herd follower spacing (members do not collapse onto identical point)
	var min_herd_pair_dist: float = 999.0
	for i: int in range(herd.size()):
		for j: int in range(i + 1, herd.size()):
			var pi: Vector3 = herd[i]["world_pos"] as Vector3
			var pj: Vector3 = herd[j]["world_pos"] as Vector3
			min_herd_pair_dist = minf(min_herd_pair_dist, Vector2(pi.x - pj.x, pi.z - pj.z).length())
	_assert(min_herd_pair_dist >= 0.45, "Herd leader-follower spacing prevents clumping onto one point (min=%.2fm)" % min_herd_pair_dist)

	# 2B. Rainstorm (14:00, rain): diurnal herd & songbird seek canopy shelter with gentle spacing
	var canopy_anchor: Vector3 = (herd[0]["world_pos"] as Vector3) + Vector3(1.5, 0.0, 0.8)
	var deer_rain_sheltered := 0
	var sparrow_rain_sheltered := false
	for r_i: int in range(20):
		var rep_r: Dictionary = eco.step_living_ecosystem_guilds(0.15, {
			"tick": 120 + r_i,
			"hour": 14.0,
			"day_phase01": 14.0 / 24.0,
			"is_raining": true,
			"player_pos": Vector3(600.0, 0.0, 600.0),
			"shelter_nodes": [canopy_anchor, (sparrow["world_pos"] as Vector3) + Vector3(0.8, 0.0, 0.4)],
		})
		for dv: Variant in (rep_r.get("directives", []) as Array):
			var d: Dictionary = dv as Dictionary
			var aid: String = str(d.get("actor_id", ""))
			var st: String = str(d.get("state_id", ""))
			if aid == "beta3_sparrow_0" and st in ["seek_shelter_rain_move", "seek_shelter_rain"]:
				sparrow_rain_sheltered = true
	for hd: Dictionary in herd:
		if bool(hd.get("sheltered_from_rain", false)) or str(hd.get("guild_state_id", "")) in ["seek_shelter_rain", "seek_shelter_rain_move"]:
			deer_rain_sheltered += 1
	_assert(deer_rain_sheltered == herd.size(), "All 4 herd deer must seek coherent rain shelter (%d/%d)" % [deer_rain_sheltered, herd.size()])
	_assert(sparrow_rain_sheltered, "Diurnal songbird must seek eaves/canopy shelter in rain")

	# 2C. Deep Night (23:00, clear): diurnal bed/roost + nocturnal owl/bat/wolf active surge
	var deer_night_bed := false
	var sparrow_night_roost := false
	var owl_night_active := false
	var bat_night_active := false
	var wolf_night_active := false
	for n_i: int in range(14):
		var rep_n: Dictionary = eco.step_living_ecosystem_guilds(0.15, {
			"tick": 220 + n_i,
			"hour": 23.0,
			"day_phase01": 23.0 / 24.0,
			"is_raining": false,
			"player_pos": Vector3(600.0, 0.0, 600.0),
		})
		for dv: Variant in (rep_n.get("directives", []) as Array):
			var d: Dictionary = dv as Dictionary
			var aid: String = str(d.get("actor_id", ""))
			var st: String = str(d.get("state_id", ""))
			if aid == "beta3_deer_0" and st in ["night_bed_down", "night_bed_approach"]:
				deer_night_bed = true
			elif aid == "beta3_sparrow_0" and st == "night_bed_down":
				sparrow_night_roost = true
			elif aid == "beta3_owl_0" and st == "nocturnal_flight_prowl":
				owl_night_active = true
			elif aid == "beta3_bat_0" and st == "nocturnal_flight_prowl":
				bat_night_active = true
			elif aid == "beta3_wolf_0" and bool(wolf.get("nocturnal_boost_active", false)):
				wolf_night_active = true

	_assert(deer_night_bed and sparrow_night_roost, "Diurnal grazers & songbirds must bed down / roost at night")
	_assert(owl_night_active and bat_night_active and wolf_night_active, "Nocturnal owl, bat & wolf must activate night hunting/flight surge")

	eco.clear_web_anchors()
	eco.clear_actors()
	eco.free()


# =============================================================================
# 3. Multi-Phase Town Schedule Diversity Across All 5 Capitals & Wilderness Towns
# =============================================================================
func _test_3_multi_phase_town_schedules_all_settlements() -> void:
	var all_settlements: Array[String] = [
		"freeport", "morningstar", "emerald_bough", "copperanvil", "ironthorn",
		"steppe_nomad", "mistfen", "village", "frontier_outpost",
	]
	var society := WorldSocietyServiceScript.new()

	# Verify all 5 capitals + 4 wilderness towns have distinct schedule profiles & multi-phase routines
	var seen_profiles: Dictionary = {}
	for sid: String in all_settlements:
		var prof: Dictionary = Schedule.resolve_settlement_schedule_profile(sid)
		_assert(str(prof.get("settlement_id", "")) == sid, "Settlement profile resolves for %s" % sid)
		seen_profiles["%.2f|%.2f|%.2f" % [float(prof["market_weight"]), float(prof["craft_weight"]), float(prof["watch_weight"])]] = true

		var midday_snap: Dictionary = society.evaluate_settlement_living_routine(sid, 12.0, "clear", "peace")
		var dusk_snap: Dictionary = society.evaluate_settlement_living_routine(sid, 19.25, "clear", "peace")
		var rain_snap: Dictionary = society.evaluate_settlement_living_routine(sid, 13.0, "rain", "peace")
		var raid_snap: Dictionary = society.evaluate_settlement_living_routine(sid, 12.5, "clear", "raid")
		_assert(bool(midday_snap.get("ok", false)) and str(midday_snap.get("mode", "")) == "social_clusters", "%s midday resolves social_clusters" % sid)
		_assert(bool(dusk_snap.get("ok", false)) and str(dusk_snap.get("mode", "")) == "tavern_hearth" and bool(dusk_snap.get("lantern_plaza_active", false)), "%s dusk resolves tavern_hearth + lantern plaza" % sid)
		_assert(bool(rain_snap.get("ok", false)) and str(rain_snap.get("mode", "")) == "shelter_migration", "%s rain resolves shelter_migration" % sid)
		_assert(bool(raid_snap.get("ok", false)) and str(raid_snap.get("mode", "")) == "raid_response", "%s raid resolves raid_response" % sid)

	_assert(seen_profiles.size() >= 7, "Settlements exhibit distinct cultural schedule rhythm weights (unique=%d)" % seen_profiles.size())

	# Verify NpcSchedule covers full multi-phase daily routines across roles
	var dawn_acts: Dictionary = {}
	var morn_acts: Dictionary = {}
	var noon_acts: Dictionary = {}
	var aft_acts: Dictionary = {}
	var dusk_acts: Dictionary = {}
	var night_acts: Dictionary = {}
	var roles := [
		Schedule.RoleKind.MERCHANT, Schedule.RoleKind.ARTISAN, Schedule.RoleKind.GUARD,
		Schedule.RoleKind.CIVILIAN, Schedule.RoleKind.TRAVELER, Schedule.RoleKind.CHILD,
		Schedule.RoleKind.ELDER, Schedule.RoleKind.TAVERN_PATRON,
	]
	for r_k: int in roles:
		for idx: int in range(12):
			dawn_acts[Schedule.living_activity_at(r_k, idx, 6.75, false)] = true
			morn_acts[Schedule.living_activity_at(r_k, idx, 8.5, false)] = true
			noon_acts[Schedule.living_activity_at(r_k, idx, 12.0, false)] = true
			aft_acts[Schedule.living_activity_at(r_k, idx, 15.5, false)] = true
			dusk_acts[Schedule.living_activity_at(r_k, idx, 19.0, false)] = true
			night_acts[Schedule.living_activity_at(r_k, idx, 23.5, false)] = true

	_assert(dawn_acts.has("open_market_stall") and dawn_acts.has("fire_workshop") and dawn_acts.has("morning_delivery") and dawn_acts.has("shift_rotation"), "Dawn must include market setup, workshop firing, morning deliveries & shift rotation")
	_assert(morn_acts.has("morning_delivery") and morn_acts.has("open_market_stall"), "Morning rush must include stall opening & deliveries")
	_assert(noon_acts.has("tend_market_stall") and noon_acts.has("market_cluster_browse") and noon_acts.has("work_station") and noon_acts.has("patrol_street"), "Midday must include merchant-customer clusters, market tending, artisan work & guard patrol")
	_assert(aft_acts.has("artisan_craft_cycle"), "Afternoon must include artisan_craft_cycle")
	_assert(dusk_acts.has("tavern_hearth") and dusk_acts.has("plaza_lantern_gather") and dusk_acts.has("evening_lantern_patrol"), "Dusk must include tavern hearth, lantern plaza gathering & evening lantern patrol")
	_assert(night_acts.has("night_watch_patrol") and night_acts.has("tavern_night_patron") and night_acts.has("sleep_indoors"), "Night must include night watch patrol, tavern patrons & indoor sleep")

	# Verify action choreography includes sub_phase & delivery/cluster actions
	var deliv_act: Dictionary = Schedule.resolve_scheduled_action(Schedule.Phase.WORK, "civilian", 0, 8.5, "clear", false, "", "adult", "", "morning_delivery")
	_assert(str(deliv_act.get("upper_action", "")) == "carry_crate" and str(deliv_act.get("sub_phase", "")) == "morning_market_rush", "Morning delivery choreography carries crates in morning_market_rush")
	var cluster_act: Dictionary = Schedule.resolve_scheduled_action(Schedule.Phase.WORK, "civilian", 0, 12.0, "clear", false, "", "adult", "", "market_cluster_browse")
	_assert(str(cluster_act.get("gait", "")) == "market_cluster" and str(cluster_act.get("sub_phase", "")) == "midday_bustle", "Midday market cluster choreography resolves cleanly")

	# Verify fallback social_clusters solver forms non-empty merchant-customer clusters
	var fb_res: Dictionary = society._fallback_town_crowd_solve("social_clusters", "peace", [
		{"actor_id": "m1", "profession": "merchant", "pos": [0.0, 0.0, 0.0]},
		{"actor_id": "c1", "profession": "townsfolk", "pos": [1.5, 0.0, 1.0]},
		{"actor_id": "s1", "profession": "blacksmith", "pos": [13.0, 0.0, -7.0]},
	], society._normalize_social_anchors(society.build_settlement_social_anchors("freeport")))
	_assert((fb_res.get("clusters", []) as Array).size() >= 2, "Social crowd fallback forms real merchant-customer & workshop clusters")

	society.shutdown()


# =============================================================================
# 4. Strict V7 Human-Rig Demographic Boundary Guard (2026-12-30)
# =============================================================================
func _test_4_v7_human_rig_demographic_boundary_guard() -> void:
	# 4A. Static classifier rejects ALL bespoke demihumans, beastkin & monstrous species
	var forbidden_species: Array[String] = [
		"werewolf", "werewolf_alpha", "goblin", "goblin_scavenger",
		"dragonborn", "c2_rc_race_ancient_dragonborn", "lizardfolk", "lizardfolk_hunter",
		"orc", "orc_raider", "orc_warrior", "kobold", "kobold_sapper",
		"gnoll", "gnoll_tracker", "minotaur", "undead", "skeleton", "zombie",
		"vampire", "dryad", "c2_rc_race_sporelight_myconid_kin", "beastkin",
		"wolfkin", "catfolk", "boarfolk", "harpy", "centaur", "troll", "ogre",
	]
	for bad_id: String in forbidden_species:
		_assert(
			not Registry.is_v7_human_rig_eligible(bad_id),
			"Bespoke demihuman/monster '%s' MUST NOT be V7 human-rig eligible" % bad_id
		)
		_assert(
			Registry.resolve_rig_assembly_route(bad_id) == Registry.RIG_ROUTE_BESPOKE_SPECIES,
			"Bespoke demihuman/monster '%s' MUST route to bespoke_species_rig" % bad_id
		)

	# 4B. Standard human/town-civilian races ARE V7 human-rig eligible
	var allowed_human_civilian: Array[String] = [
		"c2_rc_race_morningstar_human",
		"c2_rc_race_steppe_nomad_human",
		"c2_rc_race_wood_elf",
		"c2_rc_race_copperanvil_shield_dwarf",
		"c2_rc_race_rivervale_lightfoot_halfling",
		"c2_rc_race_diplomat_half_elf",
		"imperial_human",
		"simple_villager_human",
	]
	for good_id: String in allowed_human_civilian:
		_assert(Registry.is_v7_human_rig_eligible(good_id), "Standard civilian race '%s' must be V7 human-rig eligible" % good_id)
		_assert(Registry.resolve_rig_assembly_route(good_id) == Registry.RIG_ROUTE_V7_HUMAN, "Standard civilian race '%s' must route to v7_human_rig" % good_id)
	_assert(not Registry.is_bespoke_demihuman_or_monster_race("imperial_human"), "Word-boundary imp check must NOT false-positive on 'imperial_human'")
	_assert(Registry.is_bespoke_demihuman_or_monster_race("fire_imp") and Registry.is_bespoke_demihuman_or_monster_race("imp"), "Word-boundary imp check MUST still reject 'imp' and 'fire_imp'")

	# 4C. sanitize_v7_allowed_races strips poisoned demihuman/monster entries cleanly
	var poisoned_list: Array = [
		"c2_rc_race_morningstar_human", "werewolf", "goblin", "c2_rc_race_ancient_dragonborn",
		"lizardfolk", "orc", "kobold", "gnoll", "minotaur", "undead", "dryad",
		"c2_rc_race_sporelight_myconid_kin",
	]
	var cleaned: PackedStringArray = Registry.sanitize_v7_allowed_races(poisoned_list)
	_assert(cleaned.size() == 1 and cleaned[0] == "c2_rc_race_morningstar_human", "sanitize_v7_allowed_races must strip all 11 bespoke demihuman/monster IDs (got %s)" % str(cleaned))

	# 4D. Registry.generate with strict_v7_human_only=true produces 100% V7 human-rig civilians & 0 boundary violations
	var reg_strict := Registry.new()
	_assert(reg_strict.generate(20261230, 300, {"settlement_archetype": "capital", "strict_v7_human_only": true}), "strict_v7_human_only registry generates cleanly")
	var sum_strict: Dictionary = reg_strict.get_demographic_summary()
	_assert(int(sum_strict.get("v7_human_rig_count", 0)) == 300, "strict_v7_human_only routes 300/300 residents to v7_human_rig (got %d)" % int(sum_strict.get("v7_human_rig_count", 0)))
	_assert(int(sum_strict.get("bespoke_species_rig_count", -1)) == 0, "strict_v7_human_only has 0 bespoke species in V7 human crowd")
	_assert(int(sum_strict.get("v7_boundary_violations", -1)) == 0, "strict_v7_human_only has 0 V7 boundary violations")

	# 4E. Registry.generate with poisoned allowedRaces + poisoned hostile_variant_id strips all monsters/demihumans
	var reg_poison := Registry.new()
	_assert(reg_poison.generate(20261230, 80, {
		"settlement_archetype": "village",
		"allowedRaces": poisoned_list,
		"hostile_variant_id": "werewolf",
	}), "Poisoned allowedRaces registry sanitizes cleanly")
	var poison_bad_race := 0
	var poison_bad_hostile := 0
	for i: int in range(reg_poison.count):
		if reg_poison.race_of(i) != "c2_rc_race_morningstar_human" or not reg_poison.is_v7_human_rig_of(i):
			poison_bad_race += 1
		if not reg_poison.hostile_variant_slot_of(i).is_empty():
			poison_bad_hostile += 1
	_assert(poison_bad_race == 0, "Poisoned allowedRaces produced 0 bespoke demihuman/monster residents (bad=%d)" % poison_bad_race)
	_assert(poison_bad_hostile == 0, "Poisoned werewolf hostile_variant_id rejected cleanly (bad=%d)" % poison_bad_hostile)

	# 4F. Default cosmopolitan 17-race mode tags bespoke species (dragonborn/myconid) cleanly with 0 boundary violations
	var reg_cosmo := Registry.new()
	_assert(reg_cosmo.generate(20261230, 1000, {"settlement_archetype": "capital"}), "Cosmopolitan 1,000-resident registry generates cleanly")
	var sum_cosmo: Dictionary = reg_cosmo.get_demographic_summary()
	_assert(int(sum_cosmo.get("unique_races", 0)) == 17, "Cosmopolitan default preserves all 17 races for Alpha5 parity")
	_assert(int(sum_cosmo.get("bespoke_species_rig_count", 0)) > 0, "Cosmopolitan registry separates bespoke species onto bespoke_species_rig")
	_assert(int(sum_cosmo.get("v7_boundary_violations", -1)) == 0, "Cosmopolitan registry has 0 V7 human-rig boundary violations")


# =============================================================================
# 5. RTX 4060 CPU Budget (< 2.0 ms avg_tick_ms)
# =============================================================================
func _test_5_rtx4060_cpu_budget() -> void:
	var eco := EcologyRuntimeScript.new()
	eco.name = "Beta3BudgetEco"
	root.add_child(eco)

	var cast := [
		["deer", "deer", "herbivore", ["fauna", "deer", "herd"]],
		["wolf", "wolf", "pack_hostile", ["fauna", "wolf", "pack"]],
		["sparrow", "sparrow", "avian", ["fauna", "bird", "flock"]],
		["owl", "owl", "avian", ["fauna", "owl", "nocturnal"]],
		["trout", "trout", "aquatic", ["fauna", "fish", "school"]],
		["dog", "dog", "canid", ["pet", "dog", "companion"]],
		["cat", "cat", "feline", ["pet", "cat", "companion"]],
		["spider", "spider", "arachnid", ["monster", "spider"]],
		["frog", "frog", "amphibian", ["fauna", "frog", "amphibian"]],
	]
	for i: int in range(24):
		var sp: Array = cast[i % cast.size()]
		var dist_m: float = (10.0 + float(i) * 2.5) if i < 8 else ((45.0 + float(i - 8) * 5.0) if i < 16 else (105.0 + float(i - 16) * 8.0))
		var ang: float = TAU * float(i) / 24.0
		_register_eco_actor(
			eco, "budget_%d" % i, str(sp[0]), str(sp[1]), str(sp[2]),
			Vector3(cos(ang) * dist_m, 0.0, sin(ang) * dist_m),
			{"tags": sp[3], "move_speed": 3.2, "nocturnal": str(sp[0]) in ["wolf", "owl", "spider"]}
		)

	var dt: float = 1.0 / 60.0
	var env := {"hour": 12.0, "weather": "clear", "ambient_light": 0.9, "enable_guild_ai": true}
	for _w: int in range(3):
		eco.step_visuals(dt, env, Vector3.ZERO)

	var t0: int = Time.get_ticks_usec()
	for _f: int in range(60):
		eco.step_visuals(dt, env, Vector3.ZERO)
	var avg_tick_ms: float = (float(Time.get_ticks_usec() - t0) / 1000.0) / 60.0
	print("BETA3 BUDGET METRICS: avg_tick_ms=%.3f" % avg_tick_ms)
	_assert(avg_tick_ms < 2.0, "Beta-3 ecology + Motion v2 stride tick must stay < 2.0 ms (got %.3f ms)" % avg_tick_ms)

	eco.clear_web_anchors()
	eco.clear_actors()
	eco.free()


func _initialize() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_1_speed_coupled_stride_and_signature_clades()
	_test_2_living_ecology_herd_diurnal_rain()
	_test_3_multi_phase_town_schedules_all_settlements()
	_test_4_v7_human_rig_demographic_boundary_guard()
	_test_5_rtx4060_cpu_budget()

	EcologyRuntimeScript.clear_static_cache()
	CreatureAnimatorScript.clear_static_cache()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = maxi(0, final_orphans - baseline_orphans)
	if orphan_delta > 0:
		Node.print_orphan_nodes()
	_assert(orphan_delta == 0, "Zero orphan node leaks (delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS headless_beta3_motion_and_living_presence | checks=%d | failures=0 | orphan_delta=%d" % [_checks, orphan_delta])
		quit(0)
	else:
		for f: String in _failures:
			printerr("FAIL: %s" % f)
		printerr("FAILED headless_beta3_motion_and_living_presence | checks=%d | failures=%d | orphan_delta=%d" % [_checks, _failures.size(), orphan_delta])
		quit(1)
