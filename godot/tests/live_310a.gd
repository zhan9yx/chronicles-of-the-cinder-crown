extends SceneTree

## M-level live verification harness for M3 Wave 310 Seat 310A.
## Builds a live 3D test yard (doorway, low beam, slope, water basin, corner occlusion wall,
## and interactable targets), steps PlayerController + CombatCamera + InteractionRay + PlayerInput
## across rendered frames, records LIVE_310A_TELEMETRY, and exits cleanly.

var _has_run: bool = false
var _frame_count: int = 0
var _cases_passed: int = 0
var _scene_root: Node3D = null
var _controller: Node = null
var _player_input: Node = null
var _combat_cam: Node = null
var _interact_ray: Node = null
var _telemetry: Dictionary = {}


func _process(delta: float) -> bool:
	if not _has_run:
		_has_run = true
		if not _setup_live_scene():
			_cleanup()
			quit(1)
			return false
		return false

	_frame_count += 1
	if _frame_count == 1:
		if not _run_frame1_near_door_low_beam_slope(delta):
			_cleanup()
			quit(1)
			return false
	elif _frame_count == 2:
		if not _run_frame2_water_aim_reverse_ui(delta):
			_cleanup()
			quit(1)
			return false
	elif _frame_count >= 3:
		_telemetry["frames_rendered"] = _frame_count
		_telemetry["cases_passed"] = _cases_passed
		print("LIVE_310A_TELEMETRY " + JSON.stringify(_telemetry))
		print("PASS live_310a %d" % _cases_passed)
		_cleanup()
		quit(0)
	return false


func _load_script_instance(res_path: String) -> Object:
	var res: Resource = ResourceLoader.load(res_path)
	if not (res is GDScript):
		return null
	return (res as GDScript).new()


func _setup_live_scene() -> bool:
	_scene_root = Node3D.new()
	_scene_root.name = "Live310AYard"
	root.add_child(_scene_root)

	var ctrl_obj: Object = _load_script_instance("res://scripts/player_controller.gd")
	var in_obj: Object = _load_script_instance("res://scripts/player_input.gd")
	var cam_obj: Object = _load_script_instance("res://scripts/combat_camera.gd")
	var ray_obj: Object = _load_script_instance("res://scripts/interaction_ray.gd")
	if ctrl_obj == null or in_obj == null or cam_obj == null or ray_obj == null:
		printerr("FAIL live_310a script_load_failed")
		return false

	_controller = ctrl_obj as Node
	_player_input = in_obj as Node
	_combat_cam = cam_obj as Node
	_interact_ray = ray_obj as Node

	_scene_root.add_child(_controller)
	_controller.add_child(_player_input)
	_controller.add_child(_combat_cam)
	_controller.add_child(_interact_ray)
	_controller.call("bind_310a_components", _player_input, _combat_cam)

	var cam3d := Camera3D.new()
	cam3d.name = "LivePreviewCamera"
	cam3d.current = true
	cam3d.position = Vector3(0.0, 2.2, 5.0)
	_scene_root.add_child(cam3d)

	_telemetry["gdext_available"] = ClassDB.class_exists(&"SeedRuntimeNode")
	return true


func _run_frame1_near_door_low_beam_slope(_delta: float) -> bool:
	# 1. Near doorway: door has higher interaction priority than nearby generic crate,
	#    while occluded target behind door pillar is rejected.
	var pillar_blocker: Array = [
		{"id": "door_jamb", "aabb": AABB(Vector3(-0.5, 0.0, -1.5), Vector3(1.0, 2.5, 0.4))}
	]
	var door_candidates: Array = [
		{"interactable_id": "door_oak", "interactable_kind": "door", "world_position": Vector3(1.2, 1.1, -1.2)},
		{"interactable_id": "hidden_urn", "interactable_kind": "chest", "world_position": Vector3(0.0, 1.0, -2.6)},
	]
	var pick: Dictionary = _interact_ray.call(
		"resolve_prioritized_target",
		door_candidates,
		Vector3(0.0, 1.2, 0.0),
		pillar_blocker
	)
	if str(pick["selected_id"]) != "door_oak":
		printerr("FAIL live_310a near_door_priority_failed")
		return false
	_cases_passed += 1

	# 2. Low beam clearance forces crouch capsule.
	var low_beam: Dictionary = _controller.call("low_beam_clearance_check", 1.30)
	if bool(low_beam["can_stand"]):
		printerr("FAIL live_310a low_beam_standing_not_blocked")
		return false
	_cases_passed += 1

	# 3. Slope traversal and stair step-up.
	var slope_ok: Dictionary = _controller.call("evaluate_slope_and_step", 28.0, 0.0, false)
	var step_ok: Dictionary = _controller.call("evaluate_slope_and_step", 0.0, 0.32, true)
	if not bool(slope_ok["traversable"]) or not bool(step_ok["stepped_up"]):
		printerr("FAIL live_310a slope_or_step_failed")
		return false
	_cases_passed += 1

	_telemetry["frame1_door_selected"] = str(pick["selected_id"])
	_telemetry["frame1_low_beam_capsule"] = float(low_beam["active_capsule_height"])
	return true


func _run_frame2_water_aim_reverse_ui(delta: float) -> bool:
	var dt: float = maxf(delta, 1.0 / 60.0)

	# 4. Water entry -> swimming -> diving.
	var swim: Dictionary = _controller.call("update_water_submersion", 1.1, false, false, dt)
	var dive: Dictionary = _controller.call("update_water_submersion", 1.6, true, false, 0.5)
	if int(swim["state"]) != 4 or int(dive["state"]) != 5:
		printerr("FAIL live_310a water_swim_dive_failed")
		return false
	_controller.call("update_water_submersion", 0.0, false, false, dt)
	_cases_passed += 1

	# 5. Over-the-shoulder aim visible to camera but blocked from muzzle by wall -> rejected.
	var wall: Array = [
		{"id": "parapet_wall", "aabb": AABB(Vector3(-1.2, 0.0, -3.5), Vector3(1.5, 2.8, 0.4))}
	]
	var blocked_shot: Dictionary = _controller.call(
		"attempt_aimed_attack",
		Vector3(1.3, 1.7, 2.0),
		Vector3(0.0, 1.2, -9.0),
		{},
		wall
	)
	if bool(blocked_shot["hit"]) or not bool(blocked_shot["camera_visible"]) or str(blocked_shot["reason"]) != "muzzle_los_blocked":
		printerr("FAIL live_310a over_shoulder_wall_block_failed")
		return false
	_cases_passed += 1

	# 6. Reverse movement + UI focus anti-misfire.
	var rev: Dictionary = _controller.call(
		"sample_and_apply_intent",
		{"move_axis": Vector2(0.0, 1.0)},
		{},
		{"yaw_rad": 0.0},
		dt
	)
	var vel: Vector3 = rev["velocity"] as Vector3
	if vel.z <= 0.5:
		printerr("FAIL live_310a reverse_movement_failed")
		return false

	var ui_shot: Dictionary = _controller.call(
		"attempt_aimed_attack",
		Vector3(1.3, 1.7, 2.0),
		Vector3(0.0, 1.2, -9.0),
		{"ui_focused": true},
		[]
	)
	if bool(ui_shot["hit"]) or str(ui_shot["reason"]) != "ui_focus_active":
		printerr("FAIL live_310a ui_focus_anti_misfire_failed")
		return false
	_cases_passed += 1

	# 7. Ghost-free 1P / 3P / Tactical camera cycle.
	var s1p: Dictionary = _combat_cam.call("set_mode", 0)
	var s3p: Dictionary = _combat_cam.call("set_mode", 1)
	var stac: Dictionary = _combat_cam.call("set_mode", 2)
	if bool(s1p["avatar_visible"]) or not bool(s3p["avatar_visible"]) or float(stac["arm_length"]) < 7.0:
		printerr("FAIL live_310a camera_mode_switch_failed")
		return false
	_cases_passed += 1

	_telemetry["frame2_reverse_vz"] = vel.z
	_telemetry["frame2_muzzle_blocked_reason"] = str(blocked_shot["reason"])
	_telemetry["frame2_ui_blocked_reason"] = str(ui_shot["reason"])
	return true


func _cleanup() -> void:
	if _scene_root != null:
		if _scene_root.get_parent() != null:
			_scene_root.get_parent().remove_child(_scene_root)
		_scene_root.free()
		_scene_root = null
