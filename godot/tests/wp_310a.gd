extends SceneTree

## H-level headless verification harness for M3 Wave 310 Seat 310A.
## Verifies sample_intent(input, focus, camera), 4-domain input separation + gamepad deadzone,
## UI-focus anti-misfire, camera-relative reverse movement, ghost-free 1P/3P/Tactical camera
## switching, anti-wall-clip, lock-on LOS timeout, over-the-shoulder wall-blocked aim rejection,
## interaction ray priority & occlusion, low-beam capsule clearance, slope/step-up limits,
## climbing, swimming/diving, rolling, and hit-stop input buffering.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS 310a %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL 310a %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _load_script_instance(res_path: String) -> Object:
	var res: Resource = ResourceLoader.load(res_path)
	if not (res is GDScript):
		return null
	return (res as GDScript).new()


func _free_node(obj: Object) -> void:
	if obj == null:
		return
	if obj is Node:
		var n: Node = obj as Node
		if n.get_parent() != null:
			n.get_parent().remove_child(n)
		n.free()
	else:
		obj.free()


func _run_all_cases() -> bool:
	var input_obj: Object = _load_script_instance("res://scripts/player_input.gd")
	var cam_obj: Object = _load_script_instance("res://scripts/combat_camera.gd")
	var ray_obj: Object = _load_script_instance("res://scripts/interaction_ray.gd")
	var ctrl_obj: Object = _load_script_instance("res://scripts/player_controller.gd")

	if input_obj == null or cam_obj == null or ray_obj == null or ctrl_obj == null:
		_free_node(input_obj)
		_free_node(cam_obj)
		_free_node(ray_obj)
		_free_node(ctrl_obj)
		return _fail("load_310a_scripts_failed")

	var player_input: Node = input_obj as Node
	var combat_cam: Node = cam_obj as Node
	var interact_ray: Node = ray_obj as Node
	var controller: Node = ctrl_obj as Node

	root.add_child(controller)
	controller.add_child(player_input)
	controller.add_child(combat_cam)
	controller.add_child(interact_ray)
	controller.call("bind_310a_components", player_input, combat_cam)

	var ok: bool = true
	if ok:
		ok = _case_1_domains_and_gamepad(player_input)
	if ok:
		ok = _case_2_ui_focus_blocks_attack(player_input, controller, interact_ray)
	if ok:
		ok = _case_3_reverse_movement_projection(player_input)
	if ok:
		ok = _case_4_camera_modes_wall_clip_and_lock(combat_cam)
	if ok:
		ok = _case_5_over_shoulder_wall_blocks_muzzle_los(combat_cam, controller)
	if ok:
		ok = _case_6_interaction_ray_priority_and_occlusion(interact_ray)
	if ok:
		ok = _case_7_low_beam_slope_and_step_up(controller)
	if ok:
		ok = _case_8_climb_swim_dive_roll_and_hit_stop(controller, player_input)

	_free_node(controller)
	return ok


func _case_1_domains_and_gamepad(player_input: Node) -> bool:
	# Small stick noise inside deadzone must zero out.
	var dead_intent: Dictionary = player_input.call(
		"sample_intent",
		{"move_stick": Vector2(0.08, -0.05), "gamepad_active": true},
		{},
		{"yaw_rad": 0.0}
	)
	if (dead_intent["move_world"] as Vector3).length() > 0.001:
		return _fail("gamepad_deadzone_not_zeroed")

	# Build domain routes RT to build place instead of attack.
	var build_intent: Dictionary = player_input.call(
		"sample_intent",
		{"rt_attack": true, "gamepad_active": true},
		{"build_mode": true},
		{"yaw_rad": 0.0}
	)
	if str(build_intent["active_domain"]) != "build" or str(build_intent["build_action"]) != "place" or bool(build_intent["attack"]):
		return _fail("build_domain_separation_failed")

	# Attack domain in gameplay mode.
	var atk_intent: Dictionary = player_input.call(
		"sample_intent",
		{"rt_attack": true, "gamepad_active": true},
		{},
		{"yaw_rad": 0.0}
	)
	if str(atk_intent["active_domain"]) != "attack" or not bool(atk_intent["attack"]):
		return _fail("attack_domain_sampling_failed")

	_cases_passed += 1
	return true


func _case_2_ui_focus_blocks_attack(player_input: Node, controller: Node, interact_ray: Node) -> bool:
	player_input.call("buffer_action", "attack", 1.0, 0.2)
	var ui_intent: Dictionary = player_input.call(
		"sample_intent",
		{"attack": true, "rt_attack": true, "skill_slot": 1, "move_axis": Vector2(0.0, -1.0), "menu_confirm": true},
		{"ui_focused": true},
		{"yaw_rad": 0.0}
	)
	if not bool(ui_intent["blocked_by_ui_focus"]):
		return _fail("ui_focus_flag_not_set")
	if bool(ui_intent["attack"]) or int(ui_intent["skill_slot"]) != 0:
		return _fail("ui_focus_leaked_attack")
	if (ui_intent["move_world"] as Vector3).length() > 0.001:
		return _fail("ui_focus_leaked_movement")
	if bool(player_input.call("has_buffered_action", "attack", 1.05)):
		return _fail("ui_focus_did_not_clear_combat_buffer")
	if not bool((ui_intent["menu"] as Dictionary)["confirm"]):
		return _fail("ui_focus_blocked_menu_confirm")

	controller.call("set_ui_focused", true)
	if bool(controller.call("cast_skill", 1)):
		return _fail("controller_cast_skill_allowed_during_ui_focus")
	var atk_res: Dictionary = controller.call(
		"attempt_aimed_attack",
		Vector3(0.5, 1.7, 3.0),
		Vector3(0.0, 1.2, -6.0),
		{"ui_focused": true}
	)
	if bool(atk_res["hit"]) or str(atk_res["reason"]) != "ui_focus_active":
		return _fail("attempt_aimed_attack_allowed_during_ui_focus")
	interact_ray.call("set_ui_focused", true)
	if bool(interact_ray.call("try_interact")):
		return _fail("interaction_ray_allowed_during_ui_focus")
	controller.call("set_ui_focused", false)
	interact_ray.call("set_ui_focused", false)

	_cases_passed += 1
	return true


func _case_3_reverse_movement_projection(player_input: Node) -> bool:
	# Facing -Z (yaw = 0): pressing S (move_axis.y = +1.0) must move toward +Z.
	var rev_intent: Dictionary = player_input.call(
		"sample_intent",
		{"move_axis": Vector2(0.0, 1.0)},
		{},
		{"yaw_rad": 0.0}
	)
	var mw: Vector3 = rev_intent["move_world"] as Vector3
	if not bool(rev_intent["is_reverse_move"]) or mw.z < 0.95 or absf(mw.x) > 0.05:
		return _fail("reverse_move_yaw0_incorrect")

	# Facing +X (yaw = -PI/2): pressing S must move toward -X.
	var rev_rot: Dictionary = player_input.call(
		"sample_intent",
		{"move_axis": Vector2(0.0, 1.0)},
		{},
		{"yaw_rad": -PI * 0.5}
	)
	var mw2: Vector3 = rev_rot["move_world"] as Vector3
	if mw2.x > -0.95 or absf(mw2.z) > 0.05:
		return _fail("reverse_move_rotated_incorrect")

	_cases_passed += 1
	return true


func _case_4_camera_modes_wall_clip_and_lock(combat_cam: Node) -> bool:
	# 1P hides avatar and snaps arm to 0 (ghost-free).
	var s1p: Dictionary = combat_cam.call("set_mode", 0)
	if bool(s1p["avatar_visible"]) or float(s1p["arm_length"]) > 0.001:
		return _fail("first_person_ghost_not_cleared")

	# 3P restores avatar and tightens arm when wall is closer than desired arm length.
	combat_cam.call("set_mode", 1)
	var pos_res: Dictionary = combat_cam.call("resolve_camera_position", Vector3.ZERO, 1.2)
	if not bool(pos_res["wall_clipped"]) or float(pos_res["effective_arm_length"]) >= 1.2:
		return _fail("anti_wall_clip_failed")

	# Tactical mode increases arm length.
	var stac: Dictionary = combat_cam.call("set_mode", 2)
	if float(stac["arm_length"]) < 7.0:
		return _fail("tactical_mode_arm_length_invalid")

	# Target lock acquires with LOS and drops after grace timeout when LOS lost.
	if not bool(combat_cam.call("acquire_lock", "enemy_01", Vector3(0.0, 1.0, -8.0), Vector3.ZERO, true)):
		return _fail("lock_acquire_failed")
	var still_locked: Dictionary = combat_cam.call("update_lock", Vector3.ZERO, Vector3(0.0, 1.0, -8.0), false, 0.2)
	if not bool(still_locked["locked"]):
		return _fail("lock_dropped_before_grace")
	var dropped: Dictionary = combat_cam.call("update_lock", Vector3.ZERO, Vector3(0.0, 1.0, -8.0), false, 0.6)
	if bool(dropped["locked"]) or str(dropped["reason"]) != "los_lost":
		return _fail("lock_did_not_drop_after_los_grace")

	_cases_passed += 1
	return true


func _case_5_over_shoulder_wall_blocks_muzzle_los(combat_cam: Node, controller: Node) -> bool:
	# Counterexample: over-the-shoulder camera at x=+1.4 sees target at (0, 1.2, -10) cleanly,
	# while a corner wall blocks the character's muzzle at (0, 1.26, -0.35) -> target!
	var corner_wall: Array = [
		{
			"id": "corner_wall_left",
			"aabb": AABB(Vector3(-1.5, 0.0, -4.0), Vector3(1.8, 3.0, 0.5)),
		}
	]
	var cam_origin: Vector3 = Vector3(1.4, 1.7, 2.0)
	var target_pt: Vector3 = Vector3(0.0, 1.2, -10.0)
	var muzzle: Vector3 = controller.call("get_muzzle_origin") as Vector3

	var los: Dictionary = combat_cam.call("verify_aim_line_of_sight", cam_origin, target_pt, muzzle, null, corner_wall)
	if not bool(los["camera_visible"]):
		return _fail("over_shoulder_setup_camera_should_see_target")
	if bool(los["can_hit"]) or str(los["reason"]) != "muzzle_los_blocked":
		return _fail("over_shoulder_wall_blocked_shot_not_rejected")

	var atk: Dictionary = controller.call("attempt_aimed_attack", cam_origin, target_pt, {}, corner_wall)
	if bool(atk["hit"]) or str(atk["reason"]) != "muzzle_los_blocked":
		return _fail("controller_did_not_reject_wall_occluded_shot")

	# With no wall, shot succeeds and triggers hit-stop.
	var clear_atk: Dictionary = controller.call("attempt_aimed_attack", cam_origin, target_pt, {}, [])
	if not bool(clear_atk["hit"]) or not bool(controller.call("is_in_hit_stop")):
		return _fail("clear_shot_failed_or_missing_hit_stop")

	_cases_passed += 1
	return true


func _case_6_interaction_ray_priority_and_occlusion(interact_ray: Node) -> bool:
	var wall: Array = [
		{
			"id": "door_pillar",
			"aabb": AABB(Vector3(-0.6, 0.0, -1.6), Vector3(1.2, 3.0, 0.3)),
		}
	]
	var candidates: Array = [
		{
			"interactable_id": "chest_behind_wall",
			"interactable_kind": "door",
			"world_position": Vector3(0.0, 1.0, -2.5),
		},
		{
			"interactable_id": "npc_smith",
			"interactable_kind": "blacksmith_npc",
			"world_position": Vector3(1.8, 1.0, -1.0),
		},
		{
			"interactable_id": "crate_generic",
			"interactable_kind": "generic",
			"world_position": Vector3(1.2, 1.0, -0.8),
		},
	]
	var res: Dictionary = interact_ray.call("resolve_prioritized_target", candidates, Vector3(0.0, 1.2, 0.0), wall)
	if str(res["selected_id"]) != "npc_smith":
		return _fail("interaction_priority_or_occlusion_mismatch")
	var occluded: Array = res["rejected_occluded_ids"] as Array
	if not occluded.has("chest_behind_wall"):
		return _fail("occluded_interactable_not_rejected")

	_cases_passed += 1
	return true


func _case_7_low_beam_slope_and_step_up(controller: Node) -> bool:
	# Low beam at 1.35m < standing 1.76m must prevent standing and compress capsule to 1.05m.
	var beam: Dictionary = controller.call("low_beam_clearance_check", 1.35)
	if bool(beam["can_stand"]) or float(beam["active_capsule_height"]) > 1.06:
		return _fail("low_beam_failed_to_compress_capsule")

	# Open ceiling restores standing capsule.
	var clear_head: Dictionary = controller.call("low_beam_clearance_check", 2.4)
	if not bool(clear_head["can_stand"]) or float(clear_head["active_capsule_height"]) < 1.75:
		return _fail("standing_capsule_not_restored")

	# Walkable 30 deg slope vs too-steep 55 deg slope.
	var ok_slope: Dictionary = controller.call("evaluate_slope_and_step", 30.0, 0.0, false)
	if not bool(ok_slope["traversable"]) or bool(ok_slope["sliding"]):
		return _fail("walkable_slope_rejected")
	var steep_slope: Dictionary = controller.call("evaluate_slope_and_step", 55.0, 0.0, false)
	if bool(steep_slope["traversable"]) or not bool(steep_slope["sliding"]):
		return _fail("steep_slope_not_sliding")

	# Step-up 0.30m ok vs 0.65m rejected.
	var ok_step: Dictionary = controller.call("evaluate_slope_and_step", 0.0, 0.30, true)
	if not bool(ok_step["stepped_up"]):
		return _fail("valid_step_up_rejected")
	var high_step: Dictionary = controller.call("evaluate_slope_and_step", 0.0, 0.65, true)
	if bool(high_step["stepped_up"]) or bool(high_step["traversable"]):
		return _fail("excessive_step_height_allowed")

	_cases_passed += 1
	return true


func _case_8_climb_swim_dive_roll_and_hit_stop(controller: Node, player_input: Node) -> bool:
	# Climbing
	if not bool(controller.call("enter_climb", Vector3(0.0, 0.0, 1.0))):
		return _fail("enter_climb_failed")
	var climb_step: Dictionary = controller.call("step_climb", 1.0, 0.1)
	if not bool(climb_step["climbing"]):
		return _fail("step_climb_failed")
	controller.call("exit_climb")

	# Swimming & Diving
	var swim: Dictionary = controller.call("update_water_submersion", 1.0, false, false, 0.5)
	if not bool(swim["in_water"]) or int(swim["state"]) != 4:
		return _fail("swimming_state_failed")
	var dive: Dictionary = controller.call("update_water_submersion", 1.6, true, false, 1.0)
	if int(dive["state"]) != 5 or float(dive["breath_sec"]) >= 25.0:
		return _fail("diving_state_or_breath_failed")
	controller.call("update_water_submersion", 0.0, false, false, 0.5)

	# Hit-stop buffers roll and executes it on the first frame after hit-stop ends.
	controller.call("trigger_hit_stop", 0.05)
	var frozen: Dictionary = controller.call(
		"sample_and_apply_intent",
		{"roll": true, "move_axis": Vector2(0.0, -1.0)},
		{},
		{"yaw_rad": 0.0},
		0.02
	)
	if not bool(frozen["hit_stopped"]):
		return _fail("hit_stop_did_not_freeze")
	var resumed: Dictionary = controller.call(
		"sample_and_apply_intent",
		{"move_axis": Vector2(0.0, -1.0)},
		{},
		{"yaw_rad": 0.0},
		0.04
	)
	if bool(resumed["hit_stopped"]) or int(resumed["locomotion_state"]) != 6:
		return _fail("buffered_roll_did_not_fire_after_hit_stop")
	if not bool(controller.call("is_invulnerable")):
		return _fail("roll_invulnerability_missing")

	_cases_passed += 1
	return true
