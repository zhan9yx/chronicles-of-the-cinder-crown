extends SceneTree

## Headless verification suite for refined humanoid locomotion, combat, everyday life,
## craft, social emote choreography, smooth crossfade blending, upper/lower overlay
## layering, FacialChannels sync, NPC schedule diversity, and PlayerController state machine.
##
## Run on host Godot:
##   godot --headless --path godot --script res://tests/headless_humanoid_actions_v2.gd

const AvatarRigScript := preload("res://scripts/avatar_rig.gd")
const CreatureAnimatorScript := preload("res://scripts/creature_animator.gd")
const FacialChannelsScript := preload("res://scripts/facial_channels.gd")
const NpcScheduleScript := preload("res://scripts/npc_population/npc_schedule.gd")
const NpcRigPoolScript := preload("res://scripts/npc_population/npc_rig_pool.gd")
const PlayerControllerScript := preload("res://scripts/player_controller.gd")

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []
var _ran: bool = false


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		_failures.append(msg)
		printerr("FAIL [humanoid_actions_v2]: ", msg)


func _run() -> void:
	if _ran:
		return
	_ran = true
	var orphans_start: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_avatar_rig_full_repertoire_and_anatomical_limits()
	_test_crossfade_blending_and_upper_body_overlay()
	_test_death_freeze_and_legacy_unknown_fallback()
	_test_facial_channels_humanoid_sync()
	_test_creature_animator_humanoid_mirror_and_botw_isolation()
	_test_npc_schedule_choreography_diversity()
	_test_npc_rig_pool_blend_and_facial_reuse()
	_test_player_controller_action_state_machine()

	await process_frame
	var orphans_end: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_end - orphans_start
	_check(orphan_delta == 0, "Zero orphan nodes required (delta=%d)" % orphan_delta)

	if _failed == 0:
		print("PASS headless_humanoid_actions_v2 passed=%d failed=0 orphan_delta=%d" % [_passed, orphan_delta])
		quit(0)
	else:
		print("FAIL headless_humanoid_actions_v2 passed=%d failed=%d orphan_delta=%d" % [_passed, _failed, orphan_delta])
		quit(1)


func _is_vec3_finite(v: Vector3) -> bool:
	return is_finite(v.x) and is_finite(v.y) and is_finite(v.z)


func _test_avatar_rig_full_repertoire_and_anatomical_limits() -> void:
	var all_actions: Array = AvatarRigScript.list_all_actions()
	_check(all_actions.size() >= 70, "Expected >= 70 distinct AvatarRig actions (got %d)" % all_actions.size())

	var profiles: Array[String] = ["standard", "stout", "petite", "tall"]
	for prof: String in profiles:
		var rig: AvatarRig = AvatarRigScript.new()
		root.add_child(rig)
		var init_res: Dictionary = rig.initialize_rig_v2(prof, {
			"include_facial_bones": true,
			"include_split_skirt_bones": true,
			"enable_motion_v2": false,
		})
		_check(int(init_res.get("bone_count", 0)) == 27, "%s rig has 20+5+2=27 bones" % prof)
		var bone_snap: Dictionary = rig.get_bone_index_snapshot()
		var unique_pose_sigs: Dictionary = {}

		for act_v: Variant in all_actions:
			var act: String = str(act_v)
			for sample_t: float in [0.0, 0.22, 0.55]:
				var res: Dictionary = rig.apply_action_pose(act, sample_t)
				_check(bool(res.get("soft_zone_214_connected", false)), "%s:%s connected to soft zone" % [prof, act])
				_check(bool(res.get("pivots_intact", false)), "%s:%s preserves protected pivots" % [prof, act])
				var imp: Vector3 = res.get("soft_zone_impulse", Vector3.ZERO) as Vector3
				var poff: Vector3 = res.get("pelvis_pose_offset", Vector3.ZERO) as Vector3
				_check(_is_vec3_finite(imp) and _is_vec3_finite(poff), "%s:%s finite impulse & pelvis offset" % [prof, act])
				if act != "idle":
					_check(imp.length() > 0.001, "%s:%s emits non-zero soft-zone impulse" % [prof, act])

				var shin_l: Vector3 = rig.get_bone_pose_euler("shin.L")
				var shin_r: Vector3 = rig.get_bone_pose_euler("shin.R")
				var fa_l: Vector3 = rig.get_bone_pose_euler("forearm.L")
				var fa_r: Vector3 = rig.get_bone_pose_euler("forearm.R")
				_check(shin_l.x >= -0.0001 and shin_r.x >= -0.0001, "%s:%s zero backward knees (L=%.3f R=%.3f)" % [prof, act, shin_l.x, shin_r.x])
				_check(fa_l.x <= 0.0001 and fa_r.x <= 0.0001, "%s:%s zero hyperextended elbows (L=%.3f R=%.3f)" % [prof, act, fa_l.x, fa_r.x])
				_check(shin_l.x <= 2.301 and shin_r.x <= 2.301, "%s:%s knee within ROM max" % [prof, act])
				_check(fa_l.x >= -2.351 and fa_r.x >= -2.351, "%s:%s elbow within ROM max" % [prof, act])

				if sample_t == 0.22:
					var sp: Vector3 = rig.get_bone_pose_euler("spine")
					var ua_l: Vector3 = rig.get_bone_pose_euler("upperArm.L")
					var ua_r: Vector3 = rig.get_bone_pose_euler("upperArm.R")
					var hd: Vector3 = rig.get_bone_pose_euler("head")
					var sig: String = "%.2f,%.2f|%.2f,%.2f|%.2f,%.2f|%.2f,%.2f" % [
						poff.y, sp.x, ua_l.x, fa_l.x, ua_r.x, fa_r.x, hd.x, hd.y
					]
					unique_pose_sigs[sig] = true

				for bn: String in rig.bone_pose_eulers.keys():
					_check(_is_vec3_finite(rig.get_bone_pose_euler(bn)), "%s:%s:%s finite euler" % [prof, act, bn])

		_check(rig.get_bone_index_snapshot() == bone_snap, "%s bone indices remain immutable" % prof)
		_check(unique_pose_sigs.size() >= 45, "%s actions produce distinct poses (got %d unique)" % [prof, unique_pose_sigs.size()])

		root.remove_child(rig)
		rig.free()


func _test_crossfade_blending_and_upper_body_overlay() -> void:
	var rig: AvatarRig = AvatarRigScript.new()
	root.add_child(rig)
	rig.initialize_rig_v2("standard", {"include_facial_bones": true, "include_split_skirt_bones": true, "enable_motion_v2": false})

	var f0: Dictionary = rig.blend_action_pose("walk", 0.2, 0.016)
	_check(not bool(f0.get("blending", true)), "Initial blend frame starts cleanly without blending")
	var walk_pelvis: Vector3 = rig.get_pelvis_pose_offset()

	var f1: Dictionary = rig.blend_action_pose("sit_chair", 0.0, 0.06)
	_check(bool(f1.get("blending", false)), "Transition walk -> sit_chair enters smooth crossfade")
	var mid_alpha: float = float(f1.get("blend_alpha", 1.0))
	_check(mid_alpha > 0.0 and mid_alpha < 1.0, "Mid-crossfade alpha lies strictly in (0,1) (got %.3f)" % mid_alpha)
	var mid_pelvis: Vector3 = rig.get_pelvis_pose_offset()
	_check(mid_pelvis.y < walk_pelvis.y and mid_pelvis.y > -0.40, "Mid-crossfade pelvis interpolates smoothly (got %.3f)" % mid_pelvis.y)

	var f_done: Dictionary = {}
	for _i: int in range(6):
		f_done = rig.blend_action_pose("sit_chair", 0.2, 0.05)
	_check(not bool(f_done.get("blending", true)) and is_equal_approx(float(f_done.get("blend_alpha", 0.0)), 1.0), "Crossfade settles at alpha=1.0")

	var f_hit: Dictionary = rig.blend_action_pose("hit_react", 0.05, 0.04)
	_check(bool(f_hit.get("blending", false)) and float(f_hit.get("blend_duration_s", 0.0)) <= 0.09, "Combat reaction uses crisp 0.08s blend duration")

	# Upper-body overlay layering: walk legs + wave_greet upper body
	var walk_only: Dictionary = rig.apply_action_pose("walk", 0.18)
	var base_thigh_l: Vector3 = rig.get_bone_pose_euler("thigh.L")
	var base_arm_r: Vector3 = rig.get_bone_pose_euler("upperArm.R")
	var overlay_res: Dictionary = rig.apply_action_pose("walk", 0.18, {"upper_action": "wave_greet", "upper_weight": 1.0})
	_check(bool(walk_only.get("pivots_intact", false)) and str(overlay_res.get("upper_action", "")) == "wave_greet", "Upper-body overlay reports applied action")
	_check(rig.get_bone_pose_euler("thigh.L").is_equal_approx(base_thigh_l), "Upper-body overlay preserves lower-body thigh.L walk cycle")
	_check(rig.get_bone_pose_euler("upperArm.R").distance_to(base_arm_r) > 0.5, "Upper-body overlay drives upperArm.R wave_greet")

	rig.reset_blend_state()
	root.remove_child(rig)
	rig.free()


func _test_death_freeze_and_legacy_unknown_fallback() -> void:
	var rig: AvatarRig = AvatarRigScript.new()
	root.add_child(rig)
	rig.initialize_rig("standard")

	rig.apply_action_pose("death", 1.2)
	var d1_arm: Vector3 = rig.get_bone_pose_euler("upperArm.R")
	var d1_chest: Vector3 = rig.get_bone_pose_euler("chest")
	var d1_pelvis: Vector3 = rig.get_pelvis_pose_offset()
	rig.apply_action_pose("death", 4.5)
	_check(rig.get_bone_pose_euler("upperArm.R").is_equal_approx(d1_arm), "death has zero oscillation on upperArm.R after settle")
	_check(rig.get_bone_pose_euler("chest").is_equal_approx(d1_chest), "death has zero breathing on chest after settle")
	_check(rig.get_pelvis_pose_offset().is_equal_approx(d1_pelvis), "death has zero pelvis drift after settle")

	# Preserve legacy motion_avatar_baseline contract when Motion v2 is disabled
	var spear_res: Dictionary = rig.apply_action_pose("spear_thrust", 0.20)
	var cast_res: Dictionary = rig.apply_action_pose("staff_cast", 0.20)
	_check(not bool(spear_res.get("soft_zone_214_connected", true)), "Non-v2 spear_thrust preserves legacy fallback contract")
	_check(not bool(cast_res.get("soft_zone_214_connected", true)), "Non-v2 staff_cast preserves legacy fallback contract")
	_check(rig.get_bone_pose_euler("upperArm.R").length() < 0.001, "Non-v2 unknown action leaves upperArm.R at zero")

	root.remove_child(rig)
	rig.free()


func _test_facial_channels_humanoid_sync() -> void:
	_check(FacialChannelsScript.EXPRESSIONS_17.size() == 17, "EXPRESSIONS_17 count preserved")
	var fc: FacialChannels = FacialChannelsScript.new()
	for act_v: Variant in AvatarRigScript.list_all_actions():
		var act: String = str(act_v)
		var meta: Dictionary = FacialChannelsScript.resolve_expression_for_humanoid_action(act)
		var expr: String = str(meta.get("expression", ""))
		_check(FacialChannelsScript.EXPRESSIONS_17.has(expr), "Action '%s' maps to valid EXPRESSIONS_17 preset '%s'" % [act, expr])
		var sampled: Dictionary = fc.sample(expr, 0.35, str(meta.get("eye_state", "normal")), act, 2.0)
		var rots: Dictionary = FacialChannelsScript.compute_facial_bone_rotations(sampled, meta, 0.35)
		for fbone: String in AvatarRigScript.FACIAL_BONES_5:
			_check(rots.has(fbone) and _is_vec3_finite(rots[fbone] as Vector3), "Facial bone '%s' computed cleanly for '%s'" % [fbone, act])

	var talk_meta: Dictionary = FacialChannelsScript.resolve_expression_for_humanoid_action("talk_gesture")
	_check(str(talk_meta.get("mood_tag", "")) == "talking" and str(talk_meta.get("expression", "")) == "speak", "talk_gesture maps to speak/talking")
	var sleep_meta: Dictionary = FacialChannelsScript.resolve_expression_for_humanoid_action("sleep_bed")
	_check(str(sleep_meta.get("expression", "")) == "sleeping" and float(sleep_meta.get("lid_bias", 0.0)) >= 0.99, "sleep_bed closes eyelids fully")
	var hurt_meta: Dictionary = FacialChannelsScript.resolve_expression_for_humanoid_action("hit_react")
	_check(str(hurt_meta.get("expression", "")) == "pain" and str(hurt_meta.get("mood_tag", "")) == "hurt", "hit_react maps to pain/hurt")


func _test_creature_animator_humanoid_mirror_and_botw_isolation() -> void:
	var h_root := Node3D.new()
	root.add_child(h_root)
	var h_skel := Skeleton3D.new()
	h_root.add_child(h_skel)
	var bones := ["root", "pelvis", "spine", "chest", "neck", "head", "arm_L_upper", "arm_L_lower", "arm_R_upper", "arm_R_lower", "leg_L_upper", "leg_L_lower", "leg_R_upper", "leg_R_lower"]
	for i: int in range(bones.size()):
		var bi: int = h_skel.add_bone(bones[i])
		if i > 0:
			h_skel.set_bone_parent(bi, 0)
		h_skel.set_bone_rest(bi, Transform3D(Basis.IDENTITY, Vector3(0.0, 0.5, 0.0)))

	var anim: CreatureAnimator = CreatureAnimatorScript.new()
	anim.auto_step = false
	h_root.add_child(anim)
	anim.bind_target(h_root)
	anim.set_creature_context("humanoid", 0.8, 0.2)

	for act_v: Variant in ["smith_hammer", "cook_stir", "wave_greet", "sit_chair", "talk_emphatic", "combo_slash_1", "shield_block", "jog", "play_lute"]:
		var act: String = str(act_v)
		_check(anim.has_explicit_primitive(act), "CreatureAnimator humanoid supports '%s'" % act)
		_check(anim.apply_action_cue({"primitive": act, "channel": "posture", "intensity": 1.0}), "CreatureAnimator applies '%s'" % act)
		var pose: Dictionary = anim.step_animation(0.18)
		_check(not anim.used_generic_fallback(), "Humanoid action '%s' avoids generic fallback" % act)
		_check(float(pose.get("elbow_flex_l", 0.0)) <= 0.0001 and float(pose.get("elbow_flex_r", 0.0)) <= 0.0001, "CreatureAnimator '%s' elbows forward-only" % act)
		_check(float(pose.get("leg_knee_flex", 0.0)) >= -0.0001, "CreatureAnimator '%s' knee >= 0" % act)

	# Verify non-humanoid BotW creature topology isolation
	anim.set_creature_context("goblin", 0.8, 0.2)
	_check(not anim.has_explicit_primitive("smith_hammer"), "Non-humanoid goblin does not claim humanoid smith_hammer mirror")
	_check(anim.has_explicit_primitive("roast_food"), "BotW goblin keeps roast_food primitive intact")

	root.remove_child(h_root)
	h_root.free()


func _test_npc_schedule_choreography_diversity() -> void:
	var work_actions: Dictionary = {}
	var roles := [
		"smith", "cook", "baker", "guard", "merchant", "woodcutter", "miner",
		"fisher", "farmer", "porter", "scholar", "servant", "bard",
		"alchemist", "chancellor", "civilian", "falconer", "harbor", "ranger", "scout",
	]
	for idx: int in range(roles.size()):
		var res: Dictionary = NpcScheduleScript.resolve_scheduled_action(
			NpcScheduleScript.Phase.WORK, roles[idx], idx, 10.5, "clear", false, ""
		)
		var act: String = str(res.get("action", ""))
		_check(not act.is_empty(), "Schedule resolves work action for %s" % roles[idx])
		_check(FacialChannelsScript.EXPRESSIONS_17.has(str(res.get("expression", ""))), "Schedule expression valid for %s" % roles[idx])
		work_actions[act] = true
	_check(work_actions.size() >= 12, "Diverse profession work actions (got %d unique)" % work_actions.size())

	var rain_commute: Dictionary = NpcScheduleScript.resolve_scheduled_action(
		NpcScheduleScript.Phase.COMMUTE_OUT, "civilian", 1, 6.5, "rain", false, ""
	)
	_check(str(rain_commute.get("action", "")) == "jog" and str(rain_commute.get("upper_action", "")) == "cower_rain", "Rain commute uses jog + cower_rain overlay")

	var porter_commute: Dictionary = NpcScheduleScript.resolve_scheduled_action(
		NpcScheduleScript.Phase.COMMUTE_OUT, "porter", 2, 6.5, "clear", false, ""
	)
	_check(str(porter_commute.get("upper_action", "")) == "carry_crate", "Porter commute overlays carry_crate")

	var dlg_res: Dictionary = NpcScheduleScript.resolve_scheduled_action(
		NpcScheduleScript.Phase.WORK, "merchant", 3, 11.0, "clear", true, "dialogue"
	)
	_check(str(dlg_res.get("action", "")) in ["bow_courtesy", "talk_gesture", "talk_emphatic", "nod_agree"], "Dialogue focus selects conversational action")

	var evening_actions: Dictionary = {}
	for idx2: int in range(20):
		var lres: Dictionary = NpcScheduleScript.resolve_scheduled_action(
			NpcScheduleScript.Phase.LEISURE, "civilian", idx2, 20.0, "clear", false, ""
		)
		evening_actions[str(lres.get("action", ""))] = true
	_check(evening_actions.has("warm_hands_fire") and evening_actions.size() >= 6, "Evening leisure includes warm_hands_fire and variety")


func _test_npc_rig_pool_blend_and_facial_reuse() -> void:
	var pool: Node3D = NpcRigPoolScript.new()
	root.add_child(pool)
	var resident := {
		"npc_id": "npc_action_test_01",
		"race_id": "c2_rc_race_morningstar_human",
		"loadout": {},
		"height_permille": 1000,
		"dye": {},
	}
	var handle: Dictionary = pool.acquire(resident, [])
	_check(not handle.is_empty(), "NpcRigPool acquires resident handle")
	pool.step("npc_action_test_01", 0.05, "walk", Vector3.ZERO)
	pool.step("npc_action_test_01", 0.05, "walk", Vector3.ZERO, "wave_greet", 0.85, "happy", 0.18)
	var after_h: Dictionary = pool.get_handle("npc_action_test_01")
	_check(str(after_h.get("active_action", "")) == "walk", "Pool handle tracks base action")
	_check(str(after_h.get("active_upper_action", "")) == "wave_greet", "Pool handle tracks upper overlay action")
	_check(str(after_h.get("active_expression", "")) == "happy", "Pool handle tracks facial expression")
	pool.release("npc_action_test_01")
	pool.clear()
	root.remove_child(pool)
	pool.free()


func _test_player_controller_action_state_machine() -> void:
	var player: PlayerController = PlayerControllerScript.new()
	root.add_child(player)

	var st_idle: Dictionary = player.resolve_player_action_state()
	_check(str(st_idle.get("action", "")) == "idle", "Player starts in idle action")

	player.velocity = Vector3(0.0, 0.0, -4.0)
	_check(str(player.resolve_player_action_state().get("action", "")) == "jog", "Player speed 4.0 maps to jog")
	player.velocity = Vector3(0.0, 0.0, -8.2)
	_check(str(player.resolve_player_action_state().get("action", "")) == "sprint", "Player speed 8.2 maps to sprint")

	player.set_crouching(true)
	player.velocity = Vector3.ZERO
	_check(str(player.resolve_player_action_state().get("action", "")) == "crouch", "Crouched player still -> crouch")
	player.velocity = Vector3(0.0, 0.0, -2.0)
	_check(str(player.resolve_player_action_state().get("action", "")) == "crouch_walk", "Crouched player moving -> crouch_walk")
	player.set_crouching(false)

	# 3-hit melee combo chain
	player.velocity = Vector3.ZERO
	var c1: Dictionary = player.request_combat_action("attack")
	var a1: String = str(player.resolve_player_action_state().get("action", ""))
	player.step_player_action_state(0.50)
	var c2: Dictionary = player.request_combat_action("attack")
	var a2: String = str(player.resolve_player_action_state().get("action", ""))
	player.step_player_action_state(0.50)
	var c3: Dictionary = player.request_combat_action("attack")
	var a3: String = str(player.resolve_player_action_state().get("action", ""))
	_check(bool(c1.get("ok", false)) and a1 == "combo_slash_1", "First melee attack triggers combo_slash_1 (got %s)" % a1)
	_check(bool(c2.get("ok", false)) and a2 == "combo_slash_2", "Second melee attack triggers combo_slash_2 (got %s)" % a2)
	_check(bool(c3.get("ok", false)) and a3 == "combo_slash_3", "Third melee attack triggers combo_slash_3 (got %s)" % a3)

	# Upper-body emote while moving
	player.step_player_action_state(0.70)
	player.velocity = Vector3(0.0, 0.0, -2.5)
	var em_res: Dictionary = player.trigger_player_emote("wave_greet", 1.2)
	var em_st: Dictionary = player.resolve_player_action_state()
	_check(bool(em_res.get("ok", false)) and bool(em_res.get("upper_overlay", false)), "Wave emote while moving activates upper overlay")
	_check(str(em_st.get("upper_action", "")) == "wave_greet", "Player state exposes upper_action=wave_greet while walking")

	# Damage triggers hit_react
	player.apply_damage(10.0)
	_check(str(player.resolve_player_action_state().get("action", "")) == "hit_react", "apply_damage triggers hit_react")

	root.remove_child(player)
	player.free()
