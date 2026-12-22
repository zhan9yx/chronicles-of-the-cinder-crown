extends SceneTree

## V06-WIRE-MOTION-LIBRARY Headless Acceptance Test (`godot --headless`).
## Verifies:
## 1. CreatureAnimator loads all 4 real Wave-7 JSON files from res://data/motion_library/
##    with using_builtin_fallback == false, templates_loaded == 72, clades_loaded == 26,
##    archetypes_loaded == 10, rom_joints_loaded == 20.
## 2. All 72 canonical templates sample cleanly across 7 representative clades
##    (dragon, goblin, wolf, bird, slime, boarfolk, quadruped_herbivore) with 0 ROM violations
##    and 0 generic-fallback leaks.
## 3. Clade dignity gating strictly blocks dragon (ApexRegal) from tantrum / tantrum_stomp_flail
##    and preen / preen_wing_feather while allowing draconic_wing_mantle; goblin allows tantrum.
## 4. Bird preen & preen_wing_feather produce true asymmetric wing + neck/head + beak motion
##    on a full Skeleton3D with 0 ROM violations.
## 5. Archetype defaults from archetypes_10.json bind properly and disambiguation rules hold.
## 6. 0 orphan node leaks on teardown.

const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")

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


func _check(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		push_error("ASSERT FAILED [v06_motion_library]: " + msg)
		_failed = true


func _add_bone(skel: Skeleton3D, bname: String, parent_name: String, pos: Vector3) -> int:
	var idx: int = skel.add_bone(bname)
	if not parent_name.is_empty():
		var pidx: int = skel.find_bone(parent_name)
		if pidx >= 0:
			skel.set_bone_parent(idx, pidx)
	skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, pos))
	return idx


func _build_full_test_rig(is_digitigrade: bool = false) -> Node3D:
	var root := Node3D.new()
	var skel := Skeleton3D.new()
	_add_bone(skel, "root", "", Vector3.ZERO)
	_add_bone(skel, "pelvis", "root", Vector3(0.0, 0.90, 0.0))
	_add_bone(skel, "spine_0", "pelvis", Vector3(0.0, 0.18, 0.0))
	_add_bone(skel, "torso", "spine_0", Vector3(0.0, 0.24, 0.0))
	_add_bone(skel, "neck_0", "torso", Vector3(0.0, 0.16, 0.05))
	_add_bone(skel, "head", "neck_0", Vector3(0.0, 0.14, 0.04))
	_add_bone(skel, "beak_lower", "head", Vector3(0.0, -0.04, 0.06))
	_add_bone(skel, "ear_L", "head", Vector3(-0.08, 0.06, 0.0))
	_add_bone(skel, "ear_R", "head", Vector3(0.08, 0.06, 0.0))
	_add_bone(skel, "arm_L_upper", "torso", Vector3(-0.22, 0.06, 0.0))
	_add_bone(skel, "arm_L_lower", "arm_L_upper", Vector3(0.0, -0.26, 0.0))
	_add_bone(skel, "arm_R_upper", "torso", Vector3(0.22, 0.06, 0.0))
	_add_bone(skel, "arm_R_lower", "arm_R_upper", Vector3(0.0, -0.26, 0.0))
	var knee_z: float = -0.05 if is_digitigrade else 0.05
	var foot_z: float = 0.05 if is_digitigrade else -0.03
	_add_bone(skel, "leg_L_upper", "pelvis", Vector3(-0.12, -0.04, 0.0))
	_add_bone(skel, "leg_L_lower", "leg_L_upper", Vector3(0.0, -0.40, knee_z))
	_add_bone(skel, "foot_L", "leg_L_lower", Vector3(0.0, -0.42, foot_z))
	_add_bone(skel, "leg_R_upper", "pelvis", Vector3(0.12, -0.04, 0.0))
	_add_bone(skel, "leg_R_lower", "leg_R_upper", Vector3(0.0, -0.40, knee_z))
	_add_bone(skel, "foot_R", "leg_R_lower", Vector3(0.0, -0.42, foot_z))
	_add_bone(skel, "wing_L_shoulder", "torso", Vector3(-0.18, 0.06, -0.02))
	_add_bone(skel, "wing_L_inner", "wing_L_shoulder", Vector3(-0.26, 0.0, -0.04))
	_add_bone(skel, "wing_L_wrist", "wing_L_inner", Vector3(-0.24, 0.0, -0.04))
	_add_bone(skel, "wing_L_tip", "wing_L_wrist", Vector3(-0.20, 0.0, -0.04))
	_add_bone(skel, "wing_R_shoulder", "torso", Vector3(0.18, 0.06, -0.02))
	_add_bone(skel, "wing_R_inner", "wing_R_shoulder", Vector3(0.26, 0.0, -0.04))
	_add_bone(skel, "wing_R_wrist", "wing_R_inner", Vector3(0.24, 0.0, -0.04))
	_add_bone(skel, "wing_R_tip", "wing_R_wrist", Vector3(0.20, 0.0, -0.04))
	_add_bone(skel, "tail_0", "pelvis", Vector3(0.0, 0.0, -0.18))
	_add_bone(skel, "tail_1", "tail_0", Vector3(0.0, 0.0, -0.22))
	_add_bone(skel, "core", "torso", Vector3(0.0, 0.0, 0.0))
	root.add_child(skel)
	return root


func _run_all() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_status_and_file_loading()
	_test_clade_resolution_and_archetype_binding()
	_test_dragon_and_goblin_dignity_gating()
	_test_bird_asymmetric_preen()
	_test_all_72_templates_zero_rom_violations()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans_after == orphans_before, "Zero orphan node leaks expected (before=%d after=%d)" % [orphans_before, orphans_after])

	if not _failed:
		print("PASS headless_v06_motion_library_wiring %d" % _checks_passed)


func _test_status_and_file_loading() -> void:
	var anim: Node = CreatureAnimatorScript.new()
	var status: Dictionary = anim.get_motion_library_status()
	_check(bool(status.get("loaded", false)) == true, "motion library must auto-load cleanly")
	_check(bool(status.get("using_builtin_fallback", true)) == false, "using_builtin_fallback must be false")
	_check(str(status.get("source", "")) == "data/motion_library", "source must be 'data/motion_library', got '%s'" % str(status.get("source", "")))
	_check(int(status.get("templates_loaded", 0)) == 72, "templates_loaded must be 72, got %d" % int(status.get("templates_loaded", 0)))
	_check(int(status.get("clades_loaded", 0)) == 26, "clades_loaded must be 26, got %d" % int(status.get("clades_loaded", 0)))
	_check(int(status.get("archetypes_loaded", 0)) == 10, "archetypes_loaded must be 10, got %d" % int(status.get("archetypes_loaded", 0)))
	_check(int(status.get("rom_joints_loaded", 0)) == 20, "rom_joints_loaded must be 20, got %d" % int(status.get("rom_joints_loaded", 0)))

	# Explicit reload from res://data/motion_library stays non-fallback
	var reloaded: Dictionary = anim.load_motion_library("res://data/motion_library")
	_check(bool(reloaded.get("using_builtin_fallback", true)) == false, "explicit reload must not fall back to builtin")
	_check(int(reloaded.get("templates_loaded", 0)) == 72, "explicit reload must keep 72 templates")
	anim.free()


func _test_clade_resolution_and_archetype_binding() -> void:
	var anim: Node = CreatureAnimatorScript.new()

	var clade_cases: Array = [
		["dragon", "dragon", "draconic_winged_apex", "ApexRegal"],
		["goblin", "goblin", "agile_biped", "MischievousSocial"],
		["wolf", "wolf_canid", "digitigrade_predator", "WildPredator"],
		["bird", "poultry_waterfowl_songbird", "avian_percher_and_raptor", "SkittishPrey"],
		["slime", "amorphous_slime_elemental", "amorphous_slime", "StoicConstruct"],
		["boarfolk", "horse_cattle_swine", "ungulate_quadruped", "SkittishPrey"],
		["quadruped_herbivore", "deer_cervid", "ungulate_quadruped", "SkittishPrey"],
		["mandrake", "botanical_treant_mandrake", "heavy_biped", "StoicConstruct"],
		["giant_crab", "crustacean_crab", "arachnid_multileg", "StoicConstruct"],
		["shield_dwarf", "humanoid", "agile_biped", "MischievousSocial"],
		["skeletal_dragon", "skeleton_undead", "agile_biped", "MindlessUndead"],
		["clockwork_spider", "construct_golem", "heavy_biped", "StoicConstruct"],
	]
	for row_v: Variant in clade_cases:
		var row: Array = row_v as Array
		var fam: String = str(row[0])
		var exp_clade: String = str(row[1])
		var exp_arch: String = str(row[2])
		var exp_dig: String = str(row[3])
		anim.set_creature_context(fam, 0.8, 0.2)
		var profile: Dictionary = anim.get_clade_profile()
		var dims: Dictionary = anim.get_body_dimensions()
		var arch_cfg: Dictionary = anim.get_archetype_config()
		_check(str(profile.get("id", "")) == exp_clade, "%s resolved clade mismatch: got %s expected %s" % [fam, str(profile.get("id", "")), exp_clade])
		_check(str(dims.get("motion_library_archetype", "")) == exp_arch, "%s archetype mismatch: got %s expected %s" % [fam, str(dims.get("motion_library_archetype", "")), exp_arch])
		_check(str(profile.get("dignityTier", "")) == exp_dig, "%s dignityTier mismatch: got %s expected %s" % [fam, str(profile.get("dignityTier", "")), exp_dig])
		_check(not arch_cfg.is_empty() and str(arch_cfg.get("id", "")) == exp_arch, "%s archetype config from archetypes_10.json must bind" % fam)

	anim.free()


func _test_dragon_and_goblin_dignity_gating() -> void:
	var drake_root: Node3D = _build_full_test_rig(true)
	var drake_anim: Node = CreatureAnimatorScript.new()
	drake_anim.auto_step = false
	drake_root.add_child(drake_anim)
	drake_anim.bind_target(drake_root)
	drake_anim.set_creature_context("dragon", 0.75, 0.3)

	_check(drake_anim.is_action_allowed_for_clade("tantrum") == false, "dragon must forbid tantrum")
	_check(drake_anim.is_action_allowed_for_clade("tantrum_stomp_flail") == false, "dragon must forbid tantrum_stomp_flail")
	_check(drake_anim.is_action_allowed_for_clade("preen") == false, "dragon must forbid preen")
	_check(drake_anim.is_action_allowed_for_clade("preen_wing_feather") == false, "dragon must forbid preen_wing_feather")
	_check(drake_anim.is_action_allowed_for_clade("draconic_wing_mantle") == true, "dragon must allow draconic_wing_mantle")

	var ok_tantrum: bool = drake_anim.apply_action_cue({"primitive": "tantrum", "channel": "social", "intensity": 1.0})
	_check(ok_tantrum == false and drake_anim.was_last_cue_blocked(), "dragon apply_action_cue(tantrum) must be strictly blocked")
	var ok_tantrum_canon: bool = drake_anim.apply_action_cue({"primitive": "tantrum_stomp_flail", "channel": "social", "intensity": 1.0})
	_check(ok_tantrum_canon == false and drake_anim.was_last_cue_blocked(), "dragon apply_action_cue(tantrum_stomp_flail) must be strictly blocked")
	var ok_preen: bool = drake_anim.apply_action_cue({"primitive": "preen", "channel": "wing", "intensity": 1.0})
	_check(ok_preen == false and drake_anim.was_last_cue_blocked(), "dragon apply_action_cue(preen) must be strictly blocked")
	var ok_preen_canon: bool = drake_anim.apply_action_cue({"primitive": "preen_wing_feather", "channel": "wing", "intensity": 1.0})
	_check(ok_preen_canon == false and drake_anim.was_last_cue_blocked(), "dragon apply_action_cue(preen_wing_feather) must be strictly blocked")

	var ok_mantle: bool = drake_anim.apply_action_cue({"primitive": "draconic_wing_mantle", "channel": "social", "intensity": 1.0})
	_check(ok_mantle == true and not drake_anim.was_last_cue_blocked(), "dragon apply_action_cue(draconic_wing_mantle) must succeed")
	var mantle_pose: Dictionary = drake_anim.step_animation(0.35)
	_check(str(mantle_pose.get("template_id", "")) == "draconic_wing_mantle", "dragon wing mantle must evaluate real Wave-7 template")
	_check(int(mantle_pose.get("rom_violation_count", -1)) == 0, "dragon wing mantle must have 0 ROM violations")

	# Goblin allows tantrum_stomp_flail but blocks preen_wing_feather
	var gob_root: Node3D = _build_full_test_rig(false)
	var gob_anim: Node = CreatureAnimatorScript.new()
	gob_anim.auto_step = false
	gob_root.add_child(gob_anim)
	gob_anim.bind_target(gob_root)
	gob_anim.set_creature_context("goblin", 0.75, 0.3)
	_check(gob_anim.is_action_allowed_for_clade("tantrum_stomp_flail") == true, "goblin must allow tantrum_stomp_flail")
	_check(gob_anim.apply_action_cue({"primitive": "tantrum_stomp_flail", "channel": "social", "intensity": 1.0}) == true, "goblin tantrum_stomp_flail must play")
	_check(gob_anim.apply_action_cue({"primitive": "preen_wing_feather", "channel": "wing", "intensity": 1.0}) == false, "goblin preen_wing_feather must be blocked")

	gob_root.free()
	drake_root.free()


func _test_bird_asymmetric_preen() -> void:
	var bird_root: Node3D = _build_full_test_rig(true)
	var bird_anim: Node = CreatureAnimatorScript.new()
	bird_anim.auto_step = false
	bird_root.add_child(bird_anim)
	bird_anim.bind_target(bird_root)
	bird_anim.set_creature_context("bird", 0.85, 0.2)

	_check(bird_anim.is_action_allowed_for_clade("preen_wing_feather") == true, "bird must allow preen_wing_feather")
	_check(bird_anim.apply_action_cue({"primitive": "preen_wing_feather", "channel": "wing", "intensity": 1.0, "loop_mode": "loop"}) == true, "bird preen_wing_feather must play")

	var max_wing_diff_deg: float = 0.0
	var max_neck_yaw_deg: float = 0.0
	var max_beak_deg: float = 0.0
	var rom_violations_total: int = 0
	for _step: int in range(30):
		var p: Dictionary = bird_anim.step_animation(2.5 / 30.0)
		rom_violations_total += int(p.get("rom_violation_count", 0))
		var wl: Vector3 = bird_anim.get_bone_applied_euler("wing_L_shoulder") as Vector3
		var wr: Vector3 = bird_anim.get_bone_applied_euler("wing_R_shoulder") as Vector3
		max_wing_diff_deg = maxf(max_wing_diff_deg, rad_to_deg((wl - wr).length()))
		max_neck_yaw_deg = maxf(max_neck_yaw_deg, absf(rad_to_deg((bird_anim.get_bone_applied_euler("neck_0") as Vector3).y)))
		max_beak_deg = maxf(max_beak_deg, rad_to_deg((bird_anim.get_bone_applied_euler("beak_lower") as Vector3).x))

	_check(max_wing_diff_deg >= 15.0, "bird preen_wing_feather must be asymmetric across L/R wings >= 15 deg (got %.2f)" % max_wing_diff_deg)
	_check(max_neck_yaw_deg >= 25.0, "bird preen_wing_feather must turn neck toward wing >= 25 deg (got %.2f)" % max_neck_yaw_deg)
	_check(max_beak_deg >= 5.0, "bird preen_wing_feather must articulate beak nibble >= 5 deg (got %.2f)" % max_beak_deg)
	_check(rom_violations_total == 0, "bird preen_wing_feather must have 0 ROM violations (got %d)" % rom_violations_total)

	# Also verify legacy short cue "preen" remains asymmetric & 0 ROM violations on bird
	_check(bird_anim.apply_action_cue({"primitive": "preen", "channel": "wing", "intensity": 0.9, "loop_mode": "loop", "variant_seed": 2}) == true, "bird legacy preen must play")
	var legacy_asym_deg: float = 0.0
	for _step: int in range(20):
		bird_anim.step_animation(1.0 / 20.0)
		var wl2: Vector3 = bird_anim.get_bone_applied_euler("wing_L_shoulder") as Vector3
		var wr2: Vector3 = bird_anim.get_bone_applied_euler("wing_R_shoulder") as Vector3
		legacy_asym_deg = maxf(legacy_asym_deg, absf(rad_to_deg(absf(wl2.z) - absf(wr2.z))))
	_check(legacy_asym_deg >= 14.0, "bird legacy preen must keep strong L/R wing asymmetry >= 14 deg (got %.2f)" % legacy_asym_deg)

	bird_root.free()


func _test_all_72_templates_zero_rom_violations() -> void:
	var probe_anim: Node = CreatureAnimatorScript.new()
	var all_ids: PackedStringArray = probe_anim.get_motion_template_ids()
	_check(all_ids.size() == 72, "get_motion_template_ids must return exactly 72 templates (got %d)" % all_ids.size())
	probe_anim.free()

	var rep_clades: Array[String] = [
		"dragon",
		"goblin",
		"wolf",
		"bird",
		"slime",
		"boarfolk",
		"quadruped_herbivore",
	]
	var phase_points: Array[float] = [0.0, 0.25, 0.5, 0.75, 1.0]
	var total_samples: int = 0
	var total_violations: int = 0
	var total_empty_samples: int = 0
	var total_live_bone_violations: int = 0

	for clade_name: String in rep_clades:
		var is_digi: bool = clade_name in ["dragon", "wolf", "bird"]
		var rig_root: Node3D = _build_full_test_rig(is_digi)
		var anim: Node = CreatureAnimatorScript.new()
		anim.auto_step = false
		rig_root.add_child(anim)
		anim.bind_target(rig_root)
		anim.set_creature_context(clade_name, 0.8, 0.2)
		var arch_id: String = str(anim.get_body_dimensions().get("motion_library_archetype", ""))

		for tid: String in all_ids:
			for u: float in phase_points:
				var sample: Dictionary = anim.sample_motion_template(tid, u, 1.0)
				total_samples += 1
				if sample.is_empty():
					total_empty_samples += 1
					continue
				var vlist: Array = sample.get("rom_violations", []) as Array
				total_violations += vlist.size()

		# Live step_animation check on every allowed template for this clade
		var allowed: PackedStringArray = anim.get_allowed_templates()
		_check(allowed.size() >= 6, "%s must expose >= 6 whitelisted canonical templates (got %d)" % [clade_name, allowed.size()])
		for tid: String in allowed:
			var ok_cue: bool = anim.apply_action_cue({"primitive": tid, "channel": "posture", "intensity": 1.0, "loop_mode": "loop"})
			_check(ok_cue, "%s whitelisted template %s must play cleanly" % [clade_name, tid])
			var pose: Dictionary = anim.step_animation(0.25)
			_check(not anim.used_generic_fallback(), "%s template %s must never hit generic fallback" % [clade_name, tid])
			var bone_deg_map: Dictionary = {}
			for bname: String in anim.get_discovered_bones():
				var e_rad: Vector3 = anim.get_bone_applied_euler(bname) as Vector3
				bone_deg_map[bname] = Vector3(rad_to_deg(e_rad.x), rad_to_deg(e_rad.y), rad_to_deg(e_rad.z))
			var b_viols: Array[Dictionary] = anim.check_pose_rom_violations(bone_deg_map, arch_id, tid in ["takeoff_thrust", "fly_flap", "fly_glide", "land_flare", "soar_hover_intimidate", "raptor_talon_dive"])
			total_live_bone_violations += b_viols.size()

		rig_root.free()

	_check(total_samples == 72 * 7 * 5, "Expected 2520 template samples across 72 templates x 7 clades x 5 phases, got %d" % total_samples)
	_check(total_empty_samples == 0, "Zero empty template samples expected (got %d)" % total_empty_samples)
	_check(total_violations == 0, "Zero ROM violations expected across all 2520 samples (got %d)" % total_violations)
	_check(total_live_bone_violations == 0, "Zero live Skeleton3D ROM violations expected across all clade whitelists (got %d)" % total_live_bone_violations)
	print("INFO v06_godot_motion_library samples=%d rom_violations=%d live_bone_violations=%d" % [total_samples, total_violations, total_live_bone_violations])
