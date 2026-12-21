class_name PlayerController
extends CharacterBody3D

## Playable character controller with AAA instant-feel responsiveness:
## - Zero-lag 0.14s input buffering (Jump, Roll/Dodge, Primary Attack/Cast, Interact)
## - Crisp 0.12s coyote time on terrace ledges/stairways
## - Instant ground acceleration impulse, snappy deceleration (zero ice-skating),
##   responsive air steering, automatic 0.55m stair step-up helper, and dodge-cancel
##   out of attack recovery frames
## - 0.045s tactile impact hitstop, directional camera micro-shake, dynamic FOV kick
##   (sprint/dodge/heavy hit), SpringArm3D wall collision, and soft combat target lock-on
## - Preserves 100% of M1/M2/310A public signals, enums, properties, and methods.

signal combat_mode_toggled(is_turn_based: bool)
signal interact_requested()
signal skill_cast_requested(slot_index: int, skill_name: String)
signal camera_distance_changed(preset_name: String, arm_length: float)
signal perspective_changed(is_first_person: bool, preset_name: String, fov_deg: float)
signal viewmodel_changed(slot_index: int, item_id: String, item_name_zh: String)
signal player_status_changed(hp: float, max_hp: float, stamina: float, max_stamina: float)
signal locomotion_state_changed(prev_state: int, next_state: int)
signal attack_rejected(reason: String, details: Dictionary)
signal buffered_attack_executed()
signal buffered_interact_executed()
signal dodge_cancelled_attack()
signal lock_on_target_changed(locked: bool, target_id: String, target_pos: Vector3)

enum LocomotionState {
	GROUNDED = 0,
	SLOPE = 1,
	STEP_UP = 2,
	CLIMBING = 3,
	SWIMMING = 4,
	DIVING = 5,
	ROLLING = 6,
	AIRBORNE = 7,
}

@export var walk_speed: float = 5.6
@export var sprint_speed: float = 8.8
@export var jump_velocity: float = 6.2
@export var gravity_accel: float = 17.5
@export var mouse_sensitivity: float = 0.0026
@export var min_pitch_deg: float = -78.0
@export var max_pitch_deg: float = 72.0

@export var capsule_radius: float = 0.34
@export var standing_capsule_height: float = 1.76
@export var crouch_roll_capsule_height: float = 1.05
@export var max_slope_angle_deg: float = 45.0
@export var max_step_height: float = 0.55
@export var climb_speed: float = 3.1
@export var swim_speed: float = 3.6
@export var dive_speed: float = 2.8
@export var roll_speed: float = 9.8
@export var roll_duration_sec: float = 0.38
@export var roll_invuln_sec: float = 0.28
@export var roll_stamina_cost: float = 15.0
@export var max_breath_sec: float = 25.0

# Track B3 + WP-V02-D First-Person POV & instant-feel tuning
@export var input_buffer_window_sec: float = 0.14
@export var coyote_time_sec: float = 0.12
@export var default_hit_stop_sec: float = 0.045
@export var ground_stop_decel: float = 140.0
@export var air_steer_accel: float = 34.0
@export var first_person_eye_height: float = 1.62
@export var first_person_fov: float = 72.0
@export var base_camera_fov: float = 72.0
@export var sprint_fov_bonus: float = 5.5
@export var walk_bob_frequency: float = 9.2
@export var walk_bob_amplitude_y: float = 0.032
@export var walk_bob_amplitude_x: float = 0.014
@export var soft_lock_max_distance: float = 28.0

const VIEWMODEL_SLOT_ITEMS: Dictionary = {
	0: {"id": "empty", "name_zh": "空手"},
	1: {"id": "sword", "name_zh": "晨曦长剑"},
	2: {"id": "bucket", "name_zh": "橡木水桶"},
	3: {"id": "water_staff", "name_zh": "涌泉水法杖"},
	4: {"id": "fire_staff", "name_zh": "烬焰火法杖"},
	5: {"id": "pickaxe", "name_zh": "精铁矿镐"},
	6: {"id": "ration", "name_zh": "热麦饼干粮"},
	7: {"id": "lantern", "name_zh": "烬火提灯"},
	8: {"id": "map", "name_zh": "王城舆图"},
}

@onready var spring_arm: SpringArm3D = get_node_or_null("SpringArm3D") as SpringArm3D
@onready var camera: Camera3D = get_node_or_null("SpringArm3D/Camera3D") as Camera3D
@onready var interaction_ray: InteractionRay = _find_interaction_ray()

var _yaw_rad: float = 0.0
var _pitch_rad: float = deg_to_rad(-6.0)
var _mouse_captured: bool = false
var _is_headless: bool = false

var _arm_presets: Array[Dictionary] = [
	{"name": "第一人称", "id": "first_person", "length": 0.0, "height": 1.62, "fov": 72.0, "mode": 0},
	{"name": "越肩", "id": "over_shoulder", "length": 2.6, "height": 1.65, "fov": 64.0, "mode": 1},
	{"name": "标准", "id": "third_person", "length": 4.5, "height": 1.85, "fov": 60.0, "mode": 1},
	{"name": "战术", "id": "tactical", "length": 7.2, "height": 2.35, "fov": 56.0, "mode": 2},
]
var _arm_preset_index: int = 0
var _last_third_person_preset_index: int = 2

var _is_turn_based: bool = false
var _hp: float = 100.0
var _max_hp: float = 100.0
var _stamina: float = 100.0
var _max_stamina: float = 100.0
var _breath_sec: float = 25.0

var _skills: Array[Dictionary] = [
	{"slot": 1, "name": "烬焰斩", "cost": 18.0, "cooldown": 2.0, "remaining": 0.0},
	{"slot": 2, "name": "灰盾格挡", "cost": 14.0, "cooldown": 3.5, "remaining": 0.0},
	{"slot": 3, "name": "余烬疾步", "cost": 22.0, "cooldown": 4.0, "remaining": 0.0},
]

var _avatar_root: Node3D = null
var _avatar_flash_timer: float = 0.0
var _avatar_body_mat: StandardMaterial3D = null
var _avatar_eye_height_scale: float = 1.0

var _locomotion_state: int = LocomotionState.GROUNDED
var _active_capsule_height: float = 1.76
var _roll_timer: float = 0.0
var _invuln_timer: float = 0.0
var _roll_dir: Vector3 = Vector3.ZERO
var _hit_stop_timer: float = 0.0
var _visual_hitstop_timer: float = 0.0
var _climb_wall_normal: Vector3 = Vector3.ZERO
var _ui_focused: bool = false
var _sim_clock_sec: float = 0.0

# Track B3 instant-feel state
var _input_buffers: Dictionary = {}
var _coyote_timer: float = 0.0
var _was_on_floor: bool = false
var _attack_recovery_timer: float = 0.0
var _dodge_cancel_count: int = 0
var _step_up_count: int = 0
var _camera_step_offset_y: float = 0.0

# Tactile camera juice state (micro-shake, dynamic FOV, walk bob, spring-arm wall collision)
var _shake_intensity: float = 0.0
var _shake_dir: Vector2 = Vector2.ZERO
var _shake_phase: float = 0.0
var _fov_kick_deg: float = 0.0
var _current_fov_deg: float = 72.0
var _spring_arm_collision_ready: bool = false
var _walk_bob_phase: float = 0.0
var _walk_bob_offset_y: float = 0.0
var _walk_bob_offset_x: float = 0.0

# First-Person Held Viewmodel Rig state
var _fp_viewmodel_root: Node3D = null
var _fp_viewmodel_rig: Node3D = null
var _fp_viewmodel_nodes: Dictionary = {}
var _fp_bucket_water_mesh: MeshInstance3D = null
var _fp_bucket_water_mat: StandardMaterial3D = null
var _fp_active_slot: int = 1
var _fp_active_item_id: String = "sword"
var _fp_active_item_name_zh: String = "晨曦长剑"
var _fp_bucket_liters: float = 0.0
var _fp_bucket_max_liters: float = 28.0
var _fp_action_kind: String = ""
var _fp_action_timer: float = 0.0
var _fp_action_duration: float = 0.24
var _fp_action_kick_pos: Vector3 = Vector3.ZERO
var _fp_action_kick_rot: Vector3 = Vector3.ZERO
var _fp_look_sway: Vector2 = Vector2.ZERO
var _fp_rest_pos: Vector3 = Vector3(0.32, -0.27, -0.52)

# Soft combat target lock-on state
var _lock_target_id: String = ""
var _lock_target_node: Node3D = null
var _lock_target_pos: Vector3 = Vector3.ZERO

var _player_input: Node = null
var _combat_camera: Node = null


func _ready() -> void:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	floor_max_angle = deg_to_rad(max_slope_angle_deg)
	floor_snap_length = 0.35
	_arm_presets[0]["height"] = first_person_eye_height
	_arm_presets[0]["fov"] = first_person_fov
	_ensure_avatar_visual()
	_ensure_310a_helpers()
	_configure_spring_arm_wall_collision()
	_ensure_fp_viewmodel_rig()
	_apply_camera_preset(_arm_preset_index, false)
	_apply_camera_angles()
	set_viewmodel_slot(_fp_active_slot)
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)


func _exit_tree() -> void:
	clear_lock_on_target()
	_input_buffers.clear()
	if _avatar_root != null and is_instance_valid(_avatar_root):
		if _avatar_root.child_entered_tree.is_connected(_on_avatar_child_entered):
			_avatar_root.child_entered_tree.disconnect(_on_avatar_child_entered)
	_fp_viewmodel_nodes.clear()
	_fp_bucket_water_mesh = null
	_fp_bucket_water_mat = null
	_fp_viewmodel_rig = null
	_fp_viewmodel_root = null
	if not _is_headless and _mouse_captured:
		Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
		_mouse_captured = false


func _configure_spring_arm_wall_collision() -> void:
	if spring_arm == null:
		return
	if spring_arm.shape == null:
		var sphere := SphereShape3D.new()
		sphere.radius = 0.24
		spring_arm.shape = sphere
	spring_arm.margin = 0.18
	spring_arm.collision_mask = 1
	if get_rid().is_valid():
		spring_arm.add_excluded_object(get_rid())
	_spring_arm_collision_ready = true


func _ensure_310a_helpers() -> void:
	if _player_input == null:
		var existing_in: Node = get_node_or_null("PlayerInput")
		if existing_in != null:
			_player_input = existing_in
		else:
			var in_res: Resource = ResourceLoader.load("res://scripts/player_input.gd")
			if in_res is GDScript:
				var inst: Object = (in_res as GDScript).new()
				if inst is Node:
					_player_input = inst as Node
					_player_input.name = "PlayerInput"
					add_child(_player_input)

	if _combat_camera == null:
		var existing_cam: Node = get_node_or_null("CombatCamera")
		if existing_cam != null:
			_combat_camera = existing_cam
		else:
			var cam_res: Resource = ResourceLoader.load("res://scripts/combat_camera.gd")
			if cam_res is GDScript:
				var inst_cam: Object = (cam_res as GDScript).new()
				if inst_cam is Node:
					_combat_camera = inst_cam as Node
					_combat_camera.name = "CombatCamera"
					add_child(_combat_camera)


func bind_310a_components(input_node: Node, camera_node: Node) -> void:
	if input_node != null:
		_player_input = input_node
	if camera_node != null:
		_combat_camera = camera_node


func get_locomotion_state() -> int:
	return _locomotion_state


func get_active_capsule_height() -> float:
	return _active_capsule_height


func get_breath_sec() -> float:
	return _breath_sec


func set_avatar_eye_height_scale(scale_val: float) -> void:
	_avatar_eye_height_scale = clampf(scale_val, 0.72, 1.18)
	_apply_camera_preset(_arm_preset_index, false)


func set_ui_focused(focused: bool) -> void:
	_ui_focused = focused
	if focused:
		_input_buffers.clear()
	if interaction_ray != null and interaction_ray.has_method("set_ui_focused"):
		interaction_ray.call("set_ui_focused", focused)


func is_ui_focused() -> bool:
	return _ui_focused


## ============================================================================
## Track B3 Zero-Lag Input Buffer (0.14s) + Coyote Time (0.12s) + Recovery
## ============================================================================

func buffer_input_action(action_name: String, ttl_sec: float = -1.0) -> void:
	var key: String = action_name.strip_edges().to_lower()
	if key.is_empty():
		return
	var win: float = input_buffer_window_sec if ttl_sec <= 0.0 else maxf(0.01, ttl_sec)
	_input_buffers[key] = win
	if _player_input != null and _player_input.has_method("buffer_action"):
		_player_input.call("buffer_action", key, _sim_clock_sec, win)


func has_buffered_input(action_name: String) -> bool:
	var key: String = action_name.strip_edges().to_lower()
	return float(_input_buffers.get(key, 0.0)) > 0.0


func consume_buffered_input(action_name: String) -> bool:
	var key: String = action_name.strip_edges().to_lower()
	if float(_input_buffers.get(key, 0.0)) > 0.0:
		_input_buffers.erase(key)
		if _player_input != null and _player_input.has_method("consume_buffered_action"):
			_player_input.call("consume_buffered_action", key, _sim_clock_sec)
		return true
	return false


func get_input_buffer_state() -> Dictionary:
	return _input_buffers.duplicate(true)


func get_coyote_timer() -> float:
	return _coyote_timer


func can_coyote_jump() -> bool:
	return _coyote_timer > 0.0 and _stamina >= 8.0 and not _ui_focused


func start_attack_recovery(duration_sec: float = 0.22) -> void:
	_attack_recovery_timer = maxf(_attack_recovery_timer, clampf(duration_sec, 0.0, 0.8))
	if is_first_person() and _fp_action_timer <= 0.02:
		var act: String = "swing"
		if _fp_active_item_id == "bucket":
			act = "scoop"
		elif _fp_active_item_id == "water_staff" or _fp_active_item_id == "fire_staff":
			act = "cast"
		elif _fp_active_item_id == "ration":
			act = "eat"
		trigger_viewmodel_action(act)


func is_in_attack_recovery() -> bool:
	return _attack_recovery_timer > 0.0


func get_attack_recovery_timer() -> float:
	return _attack_recovery_timer


## Deterministic step helper for coyote time + input buffering (used in live loop and headless E2E).
## `grounded_override`: -1 uses `is_on_floor()`, 1 forces grounded, 0 forces airborne.
func step_coyote_and_buffer(delta: float, grounded_override: int = -1) -> Dictionary:
	var dt: float = maxf(0.0, delta)
	_sim_clock_sec += dt

	# Decay all active input buffers
	var expired_keys: Array[String] = []
	for k_raw: Variant in _input_buffers.keys():
		var k: String = str(k_raw)
		var rem: float = float(_input_buffers[k]) - dt
		if rem <= 0.0:
			expired_keys.append(k)
		else:
			_input_buffers[k] = rem
	for ek: String in expired_keys:
		_input_buffers.erase(ek)

	if _attack_recovery_timer > 0.0:
		_attack_recovery_timer = maxf(0.0, _attack_recovery_timer - dt)

	var grounded: bool = is_on_floor() if grounded_override < 0 else (grounded_override == 1)
	if grounded:
		_coyote_timer = coyote_time_sec
		_was_on_floor = true
	else:
		_coyote_timer = maxf(0.0, _coyote_timer - dt)
		_was_on_floor = false

	var executed: Array[String] = []

	# 1. Buffered Dodge/Roll (highest priority: dodge-cancels attack recovery!)
	if has_buffered_input("roll") and _locomotion_state != LocomotionState.ROLLING and _stamina >= roll_stamina_cost and not _ui_focused:
		if consume_buffered_input("roll"):
			if trigger_roll(_get_forward_xz()):
				executed.append("roll")

	# 2. Buffered Jump (fires on first grounded OR coyote frame!)
	if has_buffered_input("jump") and (grounded or _coyote_timer > 0.0) and _stamina >= 8.0 and not _ui_focused:
		if consume_buffered_input("jump"):
			velocity.y = jump_velocity
			_stamina = maxf(0.0, _stamina - 8.0)
			_coyote_timer = 0.0
			_set_locomotion_state(LocomotionState.AIRBORNE)
			player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)
			executed.append("jump")

	# 3. Buffered Primary Attack (fires on first frame after attack recovery/hitstop!)
	if has_buffered_input("attack") and _attack_recovery_timer <= 0.0 and _hit_stop_timer <= 0.0 and _locomotion_state != LocomotionState.ROLLING and not _ui_focused:
		if consume_buffered_input("attack"):
			buffered_attack_executed.emit()
			executed.append("attack")

	# 4. Buffered Interact
	if has_buffered_input("interact") and _hit_stop_timer <= 0.0 and not _ui_focused:
		if consume_buffered_input("interact"):
			buffered_interact_executed.emit()
			executed.append("interact")

	return {
		"grounded": grounded,
		"coyote_timer": _coyote_timer,
		"attack_recovery_timer": _attack_recovery_timer,
		"executed": executed,
		"buffers": _input_buffers.duplicate(true),
	}


## ============================================================================
## Tactile Camera Juice (Hitstop, Micro-Shake, Dynamic FOV, Soft Lock-On)
## ============================================================================

func trigger_impact_hitstop(
	duration_sec: float = -1.0,
	shake_strength: float = 0.22,
	fov_kick_deg: float = 3.6,
	impact_dir: Vector3 = Vector3.ZERO
) -> void:
	var dur: float = default_hit_stop_sec if duration_sec <= 0.0 else clampf(duration_sec, 0.01, 0.12)
	_visual_hitstop_timer = maxf(_visual_hitstop_timer, dur)
	# Keep real-time tiny hitstop non-blocking in headless mode while still exposing active state
	_hit_stop_timer = maxf(_hit_stop_timer, dur)
	add_camera_shake(shake_strength, impact_dir)
	add_fov_kick(fov_kick_deg)
	_trigger_avatar_flash()


func add_camera_shake(intensity: float, world_dir: Vector3 = Vector3.ZERO) -> void:
	_shake_intensity = maxf(_shake_intensity, clampf(intensity, 0.0, 1.0))
	if world_dir.length_squared() > 1e-4:
		var local_d: Vector3 = Basis(Vector3.UP, -_yaw_rad) * world_dir.normalized()
		_shake_dir = Vector2(local_d.x, local_d.y).normalized()
	else:
		_shake_dir = Vector2(0.8, 0.6).normalized()


func add_fov_kick(delta_fov: float) -> void:
	_fov_kick_deg = clampf(_fov_kick_deg + delta_fov, -6.0, 14.0)


func set_lock_on_target(target_id: String, target_node: Node3D) -> bool:
	if target_id.strip_edges().is_empty() or target_node == null or not is_instance_valid(target_node):
		clear_lock_on_target()
		return false
	var tpos: Vector3 = target_node.global_position + Vector3(0.0, 0.9, 0.0)
	if global_position.distance_to(tpos) > soft_lock_max_distance:
		return false
	_lock_target_id = target_id
	_lock_target_node = target_node
	_lock_target_pos = tpos
	if _combat_camera != null and _combat_camera.has_method("acquire_lock"):
		_combat_camera.call("acquire_lock", target_id, tpos, global_position, true)
	lock_on_target_changed.emit(true, _lock_target_id, _lock_target_pos)
	return true


func clear_lock_on_target() -> void:
	var had_lock: bool = not _lock_target_id.is_empty()
	_lock_target_id = ""
	_lock_target_node = null
	_lock_target_pos = Vector3.ZERO
	if _combat_camera != null and _combat_camera.has_method("release_lock"):
		_combat_camera.call("release_lock")
	if had_lock:
		lock_on_target_changed.emit(false, "", Vector3.ZERO)


func is_locked_on() -> bool:
	return not _lock_target_id.is_empty() and _lock_target_node != null and is_instance_valid(_lock_target_node)


func get_locked_target_id() -> String:
	return _lock_target_id if is_locked_on() else ""


func get_locked_target_node() -> Node3D:
	return _lock_target_node if is_locked_on() else null


func get_feel_telemetry() -> Dictionary:
	return {
		"input_buffer_window_sec": input_buffer_window_sec,
		"coyote_time_sec": coyote_time_sec,
		"coyote_timer": _coyote_timer,
		"default_hit_stop_sec": default_hit_stop_sec,
		"hit_stop_timer": _hit_stop_timer,
		"visual_hitstop_timer": _visual_hitstop_timer,
		"attack_recovery_timer": _attack_recovery_timer,
		"dodge_cancel_count": _dodge_cancel_count,
		"step_up_count": _step_up_count,
		"max_step_height": max_step_height,
		"shake_intensity": _shake_intensity,
		"current_fov": _current_fov_deg,
		"fov_kick_deg": _fov_kick_deg,
		"is_first_person": is_first_person(),
		"eye_height_m": get_eye_height(),
		"walk_bob_offset_y": _walk_bob_offset_y,
		"spring_arm_wall_collision": _spring_arm_collision_ready,
		"locked_on": is_locked_on(),
		"locked_target_id": get_locked_target_id(),
		"active_buffers": _input_buffers.duplicate(true),
		"viewmodel": get_viewmodel_state(),
	}


## ============================================================================
## WP-V02-D First-Person POV, Shadow-Only Body & Held Viewmodel Rig API
## ============================================================================

func is_first_person() -> bool:
	if _arm_preset_index < 0 or _arm_preset_index >= _arm_presets.size():
		return true
	return int(_arm_presets[_arm_preset_index].get("mode", 0)) == 0


func set_first_person(enabled: bool, emit_signal_flag: bool = true) -> void:
	if enabled:
		_arm_preset_index = 0
	else:
		_arm_preset_index = clampi(_last_third_person_preset_index, 1, _arm_presets.size() - 1)
	_apply_camera_preset(_arm_preset_index, emit_signal_flag)


func toggle_camera_perspective() -> bool:
	if is_first_person():
		set_first_person(false, true)
	else:
		_last_third_person_preset_index = clampi(_arm_preset_index, 1, _arm_presets.size() - 1)
		set_first_person(true, true)
	return is_first_person()


func cycle_camera_preset() -> int:
	_arm_preset_index = (_arm_preset_index + 1) % _arm_presets.size()
	if _arm_preset_index > 0:
		_last_third_person_preset_index = _arm_preset_index
	_apply_camera_preset(_arm_preset_index, true)
	return _arm_preset_index


func get_eye_height() -> float:
	var preset: Dictionary = _arm_presets[clampi(_arm_preset_index, 0, _arm_presets.size() - 1)]
	return float(preset.get("height", first_person_eye_height)) * _avatar_eye_height_scale


func get_camera_fov() -> float:
	return camera.fov if camera != null else _current_fov_deg


func get_heading_degrees() -> float:
	# Convert Godot yaw (0 = -Z North, +yaw CCW) into compass bearing [0, 360) where 0=N, 90=E, 180=S, 270=W.
	return fposmod(-rad_to_deg(_yaw_rad), 360.0)


func get_camera_mode_info() -> Dictionary:
	var preset: Dictionary = _arm_presets[clampi(_arm_preset_index, 0, _arm_presets.size() - 1)]
	return {
		"preset_index": _arm_preset_index,
		"preset_id": str(preset.get("id", "first_person")),
		"preset_name": str(preset.get("name", "第一人称")),
		"is_first_person": is_first_person(),
		"eye_height_m": get_eye_height(),
		"arm_length_m": spring_arm.spring_length if spring_arm != null else float(preset.get("length", 0.0)),
		"fov_deg": get_camera_fov(),
		"heading_deg": get_heading_degrees(),
		"pitch_deg": rad_to_deg(_pitch_rad),
		"avatar_shadow_summary": get_avatar_shadow_mode_summary(),
	}


func get_avatar_shadow_mode_summary() -> Dictionary:
	var total: int = 0
	var shadows_only: int = 0
	var normal_on: int = 0
	if _avatar_root != null and is_instance_valid(_avatar_root):
		var stack: Array[Node] = [_avatar_root]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is GeometryInstance3D:
				total += 1
				var cs: int = (cur as GeometryInstance3D).cast_shadow
				if cs == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY:
					shadows_only += 1
				elif cs == GeometryInstance3D.SHADOW_CASTING_SETTING_ON:
					normal_on += 1
			for child: Node in cur.get_children():
				stack.append(child)
	return {
		"avatar_visible": _avatar_root.visible if _avatar_root != null else false,
		"total_meshes": total,
		"shadows_only_meshes": shadows_only,
		"normal_meshes": normal_on,
	}


func set_viewmodel_slot(slot_index: int) -> Dictionary:
	var clamped: int = clampi(slot_index, 0, 8)
	_fp_active_slot = clamped
	var spec: Dictionary = VIEWMODEL_SLOT_ITEMS.get(clamped, VIEWMODEL_SLOT_ITEMS[0]) as Dictionary
	return set_viewmodel_item(str(spec.get("id", "empty")))


func set_viewmodel_item(item_id: String) -> Dictionary:
	_ensure_fp_viewmodel_rig()
	var norm: String = _normalize_viewmodel_item_id(item_id)
	_fp_active_item_id = norm
	_fp_active_item_name_zh = _viewmodel_name_for_id(norm)

	for key_raw: Variant in _fp_viewmodel_nodes.keys():
		var key: String = str(key_raw)
		var nd: Variant = _fp_viewmodel_nodes[key]
		if nd is Node3D and is_instance_valid(nd):
			(nd as Node3D).visible = (key == norm)

	if _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root):
		_fp_viewmodel_root.visible = is_first_person()

	# Crisp draw-in micro-kick when switching held items
	_fp_action_kind = "equip"
	_fp_action_duration = 0.16
	_fp_action_timer = 0.16
	_fp_action_kick_pos = Vector3(0.0, -0.075, 0.04)
	_fp_action_kick_rot = Vector3(deg_to_rad(-14.0), 0.0, 0.0)
	_apply_viewmodel_transform_now()
	viewmodel_changed.emit(_fp_active_slot, _fp_active_item_id, _fp_active_item_name_zh)
	return get_viewmodel_state()


func update_viewmodel_bucket_water(liters: float, max_liters: float = 28.0) -> Dictionary:
	_fp_bucket_max_liters = maxf(1.0, max_liters)
	_fp_bucket_liters = clampf(liters, 0.0, _fp_bucket_max_liters)
	var ratio: float = _fp_bucket_liters / _fp_bucket_max_liters
	if _fp_bucket_water_mesh != null and is_instance_valid(_fp_bucket_water_mesh):
		_fp_bucket_water_mesh.visible = (ratio > 0.01)
		_fp_bucket_water_mesh.position.y = lerpf(-0.075, 0.078, ratio)
		var rad_scale: float = lerpf(0.86, 1.0, ratio)
		_fp_bucket_water_mesh.scale = Vector3(rad_scale, maxf(0.15, ratio), rad_scale)
	if _fp_bucket_water_mat != null:
		_fp_bucket_water_mat.albedo_color = Color(0.14, 0.56, 0.88, lerpf(0.72, 0.90, ratio))
	return get_viewmodel_state()


func trigger_viewmodel_action(action_kind: String = "swing") -> Dictionary:
	_ensure_fp_viewmodel_rig()
	var kind: String = action_kind.strip_edges().to_lower()
	if kind.is_empty():
		kind = "swing"
	_fp_action_kind = kind
	match kind:
		"pour":
			_fp_action_duration = 0.30
			_fp_action_kick_pos = Vector3(-0.09, -0.04, -0.11)
			_fp_action_kick_rot = Vector3(deg_to_rad(-44.0), deg_to_rad(18.0), deg_to_rad(42.0))
		"scoop":
			_fp_action_duration = 0.26
			_fp_action_kick_pos = Vector3(-0.04, -0.10, -0.14)
			_fp_action_kick_rot = Vector3(deg_to_rad(28.0), deg_to_rad(10.0), deg_to_rad(-16.0))
		"cast":
			_fp_action_duration = 0.28
			_fp_action_kick_pos = Vector3(-0.05, 0.035, -0.16)
			_fp_action_kick_rot = Vector3(deg_to_rad(-22.0), deg_to_rad(14.0), deg_to_rad(-12.0))
		"mine":
			_fp_action_duration = 0.26
			_fp_action_kick_pos = Vector3(-0.07, -0.08, -0.14)
			_fp_action_kick_rot = Vector3(deg_to_rad(-62.0), deg_to_rad(12.0), deg_to_rad(18.0))
		"eat":
			_fp_action_duration = 0.28
			_fp_action_kick_pos = Vector3(-0.14, 0.09, 0.08)
			_fp_action_kick_rot = Vector3(deg_to_rad(16.0), deg_to_rad(24.0), deg_to_rad(8.0))
		_:
			# Crisp <1-frame diagonal sword slash kick
			_fp_action_duration = 0.22
			_fp_action_kick_pos = Vector3(-0.16, -0.05, -0.12)
			_fp_action_kick_rot = Vector3(deg_to_rad(-48.0), deg_to_rad(42.0), deg_to_rad(54.0))
	_fp_action_timer = _fp_action_duration
	# Apply frame-0 kick synchronously right now (<1-frame latency!)
	_apply_viewmodel_transform_now()
	return get_viewmodel_state()


func get_viewmodel_state() -> Dictionary:
	var active_node: Variant = _fp_viewmodel_nodes.get(_fp_active_item_id, null)
	var mesh_count: int = 0
	if active_node is Node and is_instance_valid(active_node):
		var stack: Array[Node] = [active_node as Node]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is MeshInstance3D:
				mesh_count += 1
			for child: Node in cur.get_children():
				stack.append(child)
	return {
		"mounted": _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root),
		"visible": _fp_viewmodel_root.visible if (_fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root)) else false,
		"slot": _fp_active_slot,
		"item_id": _fp_active_item_id,
		"item_name_zh": _fp_active_item_name_zh,
		"bucket_liters": _fp_bucket_liters,
		"bucket_max_liters": _fp_bucket_max_liters,
		"bucket_fill_ratio": _fp_bucket_liters / maxf(1.0, _fp_bucket_max_liters),
		"bucket_water_visible": _fp_bucket_water_mesh.visible if (_fp_bucket_water_mesh != null and is_instance_valid(_fp_bucket_water_mesh)) else false,
		"action_kind": _fp_action_kind,
		"action_timer": _fp_action_timer,
		"action_active": _fp_action_timer > 0.0,
		"mesh_count": mesh_count,
		"rig_position": _fp_viewmodel_rig.position if (_fp_viewmodel_rig != null and is_instance_valid(_fp_viewmodel_rig)) else Vector3.ZERO,
	}


func get_viewmodel_root() -> Node3D:
	return _fp_viewmodel_root


## Character weapon/hand muzzle origin in world space (used for second-pass LOS check).
func get_muzzle_origin() -> Vector3:
	var forward: Vector3 = (Basis(Vector3.UP, _yaw_rad) * Vector3(0.0, 0.0, -1.0)).normalized()
	var height: float = _active_capsule_height * 0.72
	return global_position + Vector3(0.0, height, 0.0) + forward * 0.35


## Low-beam overhead clearance check: refuses standing up into a low beam.
func low_beam_clearance_check(overhead_clearance: float) -> Dictionary:
	var can_stand: bool = overhead_clearance >= standing_capsule_height
	if not can_stand:
		_active_capsule_height = minf(_active_capsule_height, crouch_roll_capsule_height)
	elif _locomotion_state != LocomotionState.ROLLING:
		_active_capsule_height = standing_capsule_height
	return {
		"can_stand": can_stand,
		"overhead_clearance": overhead_clearance,
		"active_capsule_height": _active_capsule_height,
		"requires_crouch": not can_stand,
	}


## Evaluate slope traversal and stair step-up limits.
func evaluate_slope_and_step(
	slope_angle_deg: float,
	step_height: float,
	forward_blocked: bool = false
) -> Dictionary:
	if slope_angle_deg > max_slope_angle_deg:
		_set_locomotion_state(LocomotionState.AIRBORNE)
		return {
			"traversable": false,
			"sliding": true,
			"stepped_up": false,
			"reason": "slope_too_steep",
		}

	if forward_blocked and step_height > 0.0:
		if step_height <= max_step_height:
			_set_locomotion_state(LocomotionState.STEP_UP)
			return {
				"traversable": true,
				"sliding": false,
				"stepped_up": true,
				"step_delta_y": step_height,
				"reason": "step_up_ok",
			}
		return {
			"traversable": false,
			"sliding": false,
			"stepped_up": false,
			"reason": "step_too_high",
		}

	if slope_angle_deg > 1.0:
		_set_locomotion_state(LocomotionState.SLOPE)
	else:
		_set_locomotion_state(LocomotionState.GROUNDED)
	return {
		"traversable": true,
		"sliding": false,
		"stepped_up": false,
		"reason": "walkable",
	}


## Enter wall climbing state.
func enter_climb(wall_normal: Vector3) -> bool:
	if _stamina < 6.0 or wall_normal.length_squared() <= 0.001:
		return false
	_climb_wall_normal = wall_normal.normalized()
	_set_locomotion_state(LocomotionState.CLIMBING)
	return true


func step_climb(vertical_input: float, delta: float) -> Dictionary:
	if _locomotion_state != LocomotionState.CLIMBING:
		return {"climbing": false, "velocity": Vector3.ZERO}
	if _stamina <= 0.5:
		exit_climb()
		return {"climbing": false, "velocity": Vector3.ZERO, "reason": "stamina_depleted"}

	var vy: float = clampf(vertical_input, -1.0, 1.0) * climb_speed
	velocity = Vector3(0.0, vy, 0.0)
	_stamina = maxf(0.0, _stamina - 8.5 * maxf(0.0, delta))
	return {
		"climbing": true,
		"velocity": velocity,
		"stamina": _stamina,
	}


func exit_climb() -> void:
	if _locomotion_state == LocomotionState.CLIMBING:
		_climb_wall_normal = Vector3.ZERO
		_set_locomotion_state(LocomotionState.GROUNDED)


## Swimming & diving state machine driven by water submersion depth.
func update_water_submersion(
	submersion_depth: float,
	dive_pressed: bool,
	surface_pressed: bool,
	delta: float
) -> Dictionary:
	var dt: float = maxf(0.0, delta)
	if submersion_depth < 0.85:
		_breath_sec = minf(max_breath_sec, _breath_sec + 6.0 * dt)
		if _locomotion_state == LocomotionState.SWIMMING or _locomotion_state == LocomotionState.DIVING:
			_set_locomotion_state(LocomotionState.GROUNDED)
		return {
			"in_water": false,
			"state": _locomotion_state,
			"breath_sec": _breath_sec,
		}

	if submersion_depth >= 1.35 and dive_pressed and not surface_pressed:
		_set_locomotion_state(LocomotionState.DIVING)
		_breath_sec = maxf(0.0, _breath_sec - dt)
		velocity.y = -dive_speed
	else:
		_set_locomotion_state(LocomotionState.SWIMMING)
		_breath_sec = minf(max_breath_sec, _breath_sec + 4.0 * dt)
		velocity.y = swim_speed * 0.5 if surface_pressed else 0.0

	return {
		"in_water": true,
		"state": _locomotion_state,
		"breath_sec": _breath_sec,
		"buoyant_vy": velocity.y,
	}


## Trigger directional evade roll with compressed capsule, invulnerability window,
## FOV punch, and instant dodge-cancel out of attack recovery frames.
func trigger_roll(move_dir: Vector3) -> bool:
	if _ui_focused or _stamina < roll_stamina_cost or _locomotion_state == LocomotionState.ROLLING:
		if not _ui_focused and _locomotion_state == LocomotionState.ROLLING:
			buffer_input_action("roll")
		return false

	# Dodge-cancel out of attack recovery or visual hitstop immediately!
	if _attack_recovery_timer > 0.0:
		_attack_recovery_timer = 0.0
		_hit_stop_timer = 0.0
		_visual_hitstop_timer = 0.0
		_dodge_cancel_count += 1
		dodge_cancelled_attack.emit()

	var dir: Vector3 = move_dir
	dir.y = 0.0
	if dir.length_squared() <= 0.001:
		dir = _get_forward_xz()
	else:
		dir = dir.normalized()

	_stamina = maxf(0.0, _stamina - roll_stamina_cost)
	_roll_dir = dir
	_roll_timer = roll_duration_sec
	_invuln_timer = roll_invuln_sec
	_active_capsule_height = crouch_roll_capsule_height
	velocity.x = _roll_dir.x * roll_speed
	velocity.z = _roll_dir.z * roll_speed
	add_fov_kick(7.5)
	add_camera_shake(0.10, _roll_dir)
	_set_locomotion_state(LocomotionState.ROLLING)
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)
	return true


func is_invulnerable() -> bool:
	return _invuln_timer > 0.0


## Trigger hit-stop freeze window (freezes locomotion & cooldown drift cleanly).
func trigger_hit_stop(duration_sec: float) -> void:
	_hit_stop_timer = maxf(_hit_stop_timer, clampf(duration_sec, 0.0, 0.35))


func is_in_hit_stop() -> bool:
	return _hit_stop_timer > 0.0


func tick_hit_stop(delta: float) -> bool:
	if _hit_stop_timer <= 0.0:
		return false
	_hit_stop_timer = maxf(0.0, _hit_stop_timer - maxf(0.0, delta))
	return _hit_stop_timer > 0.0


## Sample multi-domain intent through PlayerInput and apply movement / roll / camera / attack gates.
func sample_and_apply_intent(
	input_state: Dictionary,
	focus_state: Dictionary,
	camera_state: Dictionary,
	delta: float
) -> Dictionary:
	_ensure_310a_helpers()
	_sim_clock_sec += maxf(0.0, delta)
	set_ui_focused(bool(focus_state.get("ui_focused", false)) or bool(focus_state.get("modal_open", false)))

	var intent: Dictionary = {}
	if _player_input != null and _player_input.has_method("sample_intent"):
		intent = _player_input.call("sample_intent", input_state, focus_state, camera_state)

	if tick_hit_stop(delta):
		if bool(intent.get("roll", false)) and _player_input != null and _player_input.has_method("buffer_action"):
			_player_input.call("buffer_action", "roll", _sim_clock_sec)
		return {
			"intent": intent,
			"hit_stopped": true,
			"velocity": Vector3.ZERO,
			"locomotion_state": _locomotion_state,
		}

	if _roll_timer > 0.0:
		_roll_timer = maxf(0.0, _roll_timer - delta)
		_invuln_timer = maxf(0.0, _invuln_timer - delta)
		if _roll_timer <= 0.0:
			_set_locomotion_state(LocomotionState.GROUNDED)
			_active_capsule_height = standing_capsule_height

	var move_world: Vector3 = intent.get("move_world", Vector3.ZERO) as Vector3
	var buffered_roll: bool = false
	if _player_input != null and _player_input.has_method("consume_buffered_action"):
		buffered_roll = bool(_player_input.call("consume_buffered_action", "roll", _sim_clock_sec))

	if (bool(intent.get("roll", false)) or buffered_roll) and not bool(intent.get("blocked_by_ui_focus", false)):
		trigger_roll(move_world)
	elif _locomotion_state != LocomotionState.ROLLING:
		var speed: float = sprint_speed if bool(intent.get("sprint", false)) else walk_speed
		if _is_turn_based:
			speed *= 0.65
		velocity.x = move_world.x * speed
		velocity.z = move_world.z * speed

	return {
		"intent": intent,
		"hit_stopped": false,
		"velocity": velocity,
		"locomotion_state": _locomotion_state,
	}


## Attempt an aimed attack: rejects when UI is focused OR when muzzle-origin LOS is blocked
## even if the over-the-shoulder camera can see `camera_hit_point`.
func attempt_aimed_attack(
	camera_origin: Vector3,
	camera_hit_point: Vector3,
	focus_state: Dictionary,
	synthetic_blockers: Array = [],
	world_space_state: Variant = null
) -> Dictionary:
	_ensure_310a_helpers()
	if bool(focus_state.get("ui_focused", false)) or bool(focus_state.get("modal_open", false)) or _ui_focused:
		var ui_res: Dictionary = {"hit": false, "reason": "ui_focus_active", "camera_visible": false}
		attack_rejected.emit("ui_focus_active", ui_res)
		return ui_res

	var muzzle: Vector3 = get_muzzle_origin()
	var los: Dictionary = {"can_hit": true, "blocked": false, "camera_visible": true, "reason": "clear"}
	if _combat_camera != null and _combat_camera.has_method("verify_aim_line_of_sight"):
		los = _combat_camera.call(
			"verify_aim_line_of_sight",
			camera_origin,
			camera_hit_point,
			muzzle,
			world_space_state,
			synthetic_blockers
		)

	if not bool(los.get("can_hit", false)):
		var res_blocked: Dictionary = {
			"hit": false,
			"reason": str(los.get("reason", "muzzle_los_blocked")),
			"camera_visible": bool(los.get("camera_visible", false)),
			"blocker_id": str(los.get("blocker_id", "wall")),
		}
		attack_rejected.emit(str(res_blocked["reason"]), res_blocked)
		return res_blocked

	trigger_hit_stop(0.06)
	return {
		"hit": true,
		"reason": "clear",
		"camera_visible": bool(los.get("camera_visible", true)),
		"aim_point": camera_hit_point,
		"muzzle_origin": muzzle,
	}


func _set_locomotion_state(next_state: int) -> void:
	if next_state == _locomotion_state:
		return
	var prev: int = _locomotion_state
	_locomotion_state = next_state
	locomotion_state_changed.emit(prev, next_state)


func _find_interaction_ray() -> InteractionRay:
	var candidate: Node = get_node_or_null("SpringArm3D/Camera3D/InteractionRay")
	if candidate is InteractionRay:
		return candidate as InteractionRay
	var fallback: Node = get_node_or_null("InteractionRay")
	if fallback is InteractionRay:
		return fallback as InteractionRay
	return null


func _ensure_avatar_visual() -> void:
	var existing: Node = get_node_or_null("AvatarVisual")
	if existing is Node3D:
		_avatar_root = existing as Node3D
		if not _avatar_root.child_entered_tree.is_connected(_on_avatar_child_entered):
			_avatar_root.child_entered_tree.connect(_on_avatar_child_entered)
		return

	_avatar_root = Node3D.new()
	_avatar_root.name = "AvatarVisual"

	var body_mesh := MeshInstance3D.new()
	body_mesh.name = "TorsoMesh"
	var capsule := CapsuleMesh.new()
	capsule.radius = capsule_radius
	capsule.height = 1.32
	body_mesh.mesh = capsule
	body_mesh.position = Vector3(0.0, 0.92, 0.0)

	_avatar_body_mat = StandardMaterial3D.new()
	_avatar_body_mat.albedo_color = Color(0.26, 0.33, 0.42, 1.0)
	_avatar_body_mat.roughness = 0.72
	body_mesh.material_override = _avatar_body_mat
	_avatar_root.add_child(body_mesh)

	var cloak_mesh := MeshInstance3D.new()
	cloak_mesh.name = "CloakMantle"
	var box := BoxMesh.new()
	box.size = Vector3(0.76, 0.42, 0.44)
	cloak_mesh.mesh = box
	cloak_mesh.position = Vector3(0.0, 1.24, 0.06)
	var cloak_mat := StandardMaterial3D.new()
	cloak_mat.albedo_color = Color(0.62, 0.24, 0.16, 1.0)
	cloak_mat.roughness = 0.85
	cloak_mesh.material_override = cloak_mat
	_avatar_root.add_child(cloak_mesh)

	add_child(_avatar_root)
	if not _avatar_root.child_entered_tree.is_connected(_on_avatar_child_entered):
		_avatar_root.child_entered_tree.connect(_on_avatar_child_entered)


func _on_avatar_child_entered(_child: Node) -> void:
	_sync_avatar_shadow_mode()


func _sync_avatar_shadow_mode() -> void:
	if _avatar_root == null or not is_instance_valid(_avatar_root):
		return
	# Keep full voxel body active in 1P so the hero casts real dynamic world shadows
	# without clipping into the first-person eye camera.
	_avatar_root.visible = true
	var desired_shadow: int = (
		GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY
		if is_first_person()
		else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	)
	var stack: Array[Node] = [_avatar_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is GeometryInstance3D:
			(cur as GeometryInstance3D).cast_shadow = desired_shadow
		for child: Node in cur.get_children():
			stack.append(child)


func _ensure_fp_viewmodel_rig() -> void:
	if _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root):
		return
	var host: Node3D = camera if camera != null else (spring_arm if spring_arm != null else self)
	var existing: Node = host.get_node_or_null("FirstPersonViewmodelRoot")
	if existing is Node3D:
		_fp_viewmodel_root = existing as Node3D
		_fp_viewmodel_rig = _fp_viewmodel_root.get_node_or_null("ViewmodelRig") as Node3D
		return

	_fp_viewmodel_root = Node3D.new()
	_fp_viewmodel_root.name = "FirstPersonViewmodelRoot"
	host.add_child(_fp_viewmodel_root)

	_fp_viewmodel_rig = Node3D.new()
	_fp_viewmodel_rig.name = "ViewmodelRig"
	_fp_viewmodel_rig.position = _fp_rest_pos
	_fp_viewmodel_root.add_child(_fp_viewmodel_rig)

	_fp_viewmodel_nodes.clear()
	_fp_viewmodel_nodes["sword"] = _build_vm_sword()
	_fp_viewmodel_nodes["bucket"] = _build_vm_bucket()
	_fp_viewmodel_nodes["water_staff"] = _build_vm_staff("WaterStaffModel", Color(0.36, 0.26, 0.18), Color(0.24, 0.84, 1.0))
	_fp_viewmodel_nodes["fire_staff"] = _build_vm_staff("FireStaffModel", Color(0.24, 0.18, 0.16), Color(1.0, 0.44, 0.14))
	_fp_viewmodel_nodes["pickaxe"] = _build_vm_pickaxe()
	_fp_viewmodel_nodes["ration"] = _build_vm_ration()
	_fp_viewmodel_nodes["lantern"] = _build_vm_lantern()
	_fp_viewmodel_nodes["map"] = _build_vm_map()
	_fp_viewmodel_nodes["empty"] = _build_vm_empty_hand()

	for key_raw: Variant in _fp_viewmodel_nodes.keys():
		var nd: Node3D = _fp_viewmodel_nodes[key_raw] as Node3D
		nd.visible = (str(key_raw) == _fp_active_item_id)
		_fp_viewmodel_rig.add_child(nd)

	_fp_viewmodel_root.visible = is_first_person()


func _make_vm_box(
	node_name: String,
	sz: Vector3,
	pos: Vector3,
	col: Color,
	metallic: float = 0.0,
	roughness: float = 0.65,
	emission_col: Color = Color(0.0, 0.0, 0.0, 1.0),
	emission_energy: float = 0.0
) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.name = node_name
	var bm := BoxMesh.new()
	bm.size = sz
	mi.mesh = bm
	mi.position = pos
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var mat := StandardMaterial3D.new()
	mat.albedo_color = col
	mat.metallic = metallic
	mat.roughness = roughness
	if emission_energy > 0.01:
		mat.emission_enabled = true
		mat.emission = emission_col
		mat.emission_energy_multiplier = emission_energy
	mi.material_override = mat
	return mi


func _build_vm_sword() -> Node3D:
	var root_n := Node3D.new()
	root_n.name = "SwordModel"
	root_n.rotation_degrees = Vector3(-16.0, -18.0, 10.0)
	root_n.add_child(_make_vm_box("Grip", Vector3(0.032, 0.14, 0.032), Vector3(0.0, -0.07, 0.0), Color(0.28, 0.17, 0.10), 0.05, 0.82))
	root_n.add_child(_make_vm_box("Pommel", Vector3(0.044, 0.036, 0.044), Vector3(0.0, -0.15, 0.0), Color(0.86, 0.68, 0.28), 0.85, 0.30))
	root_n.add_child(_make_vm_box("Crossguard", Vector3(0.18, 0.028, 0.042), Vector3(0.0, 0.01, 0.0), Color(0.88, 0.70, 0.30), 0.85, 0.28))
	root_n.add_child(_make_vm_box("Blade", Vector3(0.052, 0.56, 0.014), Vector3(0.0, 0.30, 0.0), Color(0.82, 0.86, 0.92), 0.90, 0.22))
	root_n.add_child(_make_vm_box("FullerRune", Vector3(0.016, 0.40, 0.018), Vector3(0.0, 0.26, 0.0), Color(1.0, 0.66, 0.22), 0.4, 0.3, Color(1.0, 0.54, 0.16), 1.4))
	root_n.add_child(_make_vm_box("Tip", Vector3(0.034, 0.09, 0.012), Vector3(0.0, 0.61, 0.0), Color(0.88, 0.91, 0.96), 0.92, 0.20))
	return root_n


func _build_vm_bucket() -> Node3D:
	var root_n := Node3D.new()
	root_n.name = "BucketModel"
	root_n.position = Vector3(-0.04, -0.04, -0.04)
	root_n.rotation_degrees = Vector3(14.0, -16.0, 4.0)
	var oak := Color(0.48, 0.31, 0.17)
	var iron := Color(0.24, 0.26, 0.30)
	root_n.add_child(_make_vm_box("Base", Vector3(0.18, 0.024, 0.18), Vector3(0.0, -0.095, 0.0), oak, 0.0, 0.84))
	root_n.add_child(_make_vm_box("StaveN", Vector3(0.20, 0.21, 0.022), Vector3(0.0, 0.0, -0.095), oak, 0.0, 0.82))
	root_n.add_child(_make_vm_box("StaveS", Vector3(0.20, 0.21, 0.022), Vector3(0.0, 0.0, 0.095), oak, 0.0, 0.82))
	root_n.add_child(_make_vm_box("StaveW", Vector3(0.022, 0.21, 0.18), Vector3(-0.095, 0.0, 0.0), oak.darkened(0.06), 0.0, 0.82))
	root_n.add_child(_make_vm_box("StaveE", Vector3(0.022, 0.21, 0.18), Vector3(0.095, 0.0, 0.0), oak.darkened(0.06), 0.0, 0.82))
	root_n.add_child(_make_vm_box("HoopLow", Vector3(0.214, 0.022, 0.214), Vector3(0.0, -0.055, 0.0), iron, 0.78, 0.42))
	root_n.add_child(_make_vm_box("HoopHigh", Vector3(0.218, 0.022, 0.218), Vector3(0.0, 0.062, 0.0), iron, 0.78, 0.42))
	root_n.add_child(_make_vm_box("Handle", Vector3(0.22, 0.018, 0.018), Vector3(0.0, 0.145, 0.0), iron, 0.8, 0.38))

	_fp_bucket_water_mesh = MeshInstance3D.new()
	_fp_bucket_water_mesh.name = "BucketWaterFill"
	var wbox := BoxMesh.new()
	wbox.size = Vector3(0.165, 0.032, 0.165)
	_fp_bucket_water_mesh.mesh = wbox
	_fp_bucket_water_mesh.position = Vector3(0.0, -0.06, 0.0)
	_fp_bucket_water_mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_fp_bucket_water_mat = StandardMaterial3D.new()
	_fp_bucket_water_mat.albedo_color = Color(0.16, 0.62, 0.92, 0.84)
	_fp_bucket_water_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_fp_bucket_water_mat.roughness = 0.12
	_fp_bucket_water_mat.emission_enabled = true
	_fp_bucket_water_mat.emission = Color(0.12, 0.48, 0.76)
	_fp_bucket_water_mat.emission_energy_multiplier = 0.45
	_fp_bucket_water_mesh.material_override = _fp_bucket_water_mat
	_fp_bucket_water_mesh.visible = (_fp_bucket_liters > 0.05)
	root_n.add_child(_fp_bucket_water_mesh)
	return root_n


func _build_vm_staff(node_name: String, wood_col: Color, crystal_col: Color) -> Node3D:
	var root_n := Node3D.new()
	root_n.name = node_name
	root_n.rotation_degrees = Vector3(-12.0, -14.0, 8.0)
	root_n.add_child(_make_vm_box("Shaft", Vector3(0.032, 0.64, 0.032), Vector3(0.0, 0.12, 0.0), wood_col, 0.05, 0.78))
	root_n.add_child(_make_vm_box("BrassCollar", Vector3(0.058, 0.055, 0.058), Vector3(0.0, 0.43, 0.0), Color(0.84, 0.66, 0.28), 0.82, 0.30))
	root_n.add_child(_make_vm_box("ProngL", Vector3(0.016, 0.10, 0.016), Vector3(-0.034, 0.49, 0.0), Color(0.84, 0.66, 0.28), 0.82, 0.30))
	root_n.add_child(_make_vm_box("ProngR", Vector3(0.016, 0.10, 0.016), Vector3(0.034, 0.49, 0.0), Color(0.84, 0.66, 0.28), 0.82, 0.30))
	var orb := _make_vm_box("FocusCrystal", Vector3(0.068, 0.095, 0.068), Vector3(0.0, 0.52, 0.0), crystal_col, 0.15, 0.14, crystal_col, 2.0)
	orb.rotation_degrees = Vector3(12.0, 45.0, 12.0)
	root_n.add_child(orb)
	return root_n


func _build_vm_pickaxe() -> Node3D:
	var root_n := Node3D.new()
	root_n.name = "PickaxeModel"
	root_n.rotation_degrees = Vector3(-14.0, -24.0, 10.0)
	root_n.add_child(_make_vm_box("Handle", Vector3(0.032, 0.56, 0.032), Vector3(0.0, 0.14, 0.0), Color(0.44, 0.28, 0.15), 0.0, 0.82))
	root_n.add_child(_make_vm_box("Socket", Vector3(0.064, 0.064, 0.058), Vector3(0.0, 0.41, 0.0), Color(0.32, 0.35, 0.40), 0.84, 0.36))
	var spike_f := _make_vm_box("FrontPick", Vector3(0.034, 0.042, 0.22), Vector3(0.0, 0.39, -0.11), Color(0.58, 0.63, 0.70), 0.88, 0.28)
	spike_f.rotation_degrees = Vector3(16.0, 0.0, 0.0)
	root_n.add_child(spike_f)
	var spike_b := _make_vm_box("BackPick", Vector3(0.038, 0.048, 0.14), Vector3(0.0, 0.40, 0.08), Color(0.50, 0.55, 0.62), 0.86, 0.32)
	spike_b.rotation_degrees = Vector3(-12.0, 0.0, 0.0)
	root_n.add_child(spike_b)
	return root_n


func _build_vm_ration() -> Node3D:
	var root_n := Node3D.new()
	root_n.name = "RationModel"
	root_n.position = Vector3(-0.04, -0.02, -0.02)
	root_n.add_child(_make_vm_box("WrapCloth", Vector3(0.14, 0.025, 0.14), Vector3(0.0, -0.02, 0.0), Color(0.76, 0.70, 0.56), 0.0, 0.90))
	root_n.add_child(_make_vm_box("HearthBread", Vector3(0.12, 0.065, 0.11), Vector3(0.0, 0.025, 0.0), Color(0.78, 0.52, 0.24), 0.0, 0.78))
	return root_n


func _build_vm_lantern() -> Node3D:
	var root_n := Node3D.new()
	root_n.name = "LanternModel"
	root_n.position = Vector3(-0.02, -0.02, -0.04)
	var iron := Color(0.20, 0.22, 0.25)
	root_n.add_child(_make_vm_box("LanternBase", Vector3(0.11, 0.025, 0.11), Vector3(0.0, -0.08, 0.0), iron, 0.80, 0.42))
	root_n.add_child(_make_vm_box("LanternCap", Vector3(0.12, 0.032, 0.12), Vector3(0.0, 0.085, 0.0), iron, 0.80, 0.42))
	root_n.add_child(_make_vm_box("AmberCore", Vector3(0.078, 0.135, 0.078), Vector3(0.0, 0.0, 0.0), Color(1.0, 0.78, 0.34), 0.1, 0.15, Color(1.0, 0.66, 0.20), 2.2))
	return root_n


func _build_vm_map() -> Node3D:
	var root_n := Node3D.new()
	root_n.name = "MapScrollModel"
	root_n.rotation_degrees = Vector3(18.0, -14.0, 6.0)
	root_n.add_child(_make_vm_box("Parchment", Vector3(0.22, 0.16, 0.012), Vector3(0.0, 0.02, 0.0), Color(0.88, 0.80, 0.62), 0.0, 0.88))
	root_n.add_child(_make_vm_box("RollerL", Vector3(0.024, 0.19, 0.024), Vector3(-0.115, 0.02, 0.0), Color(0.42, 0.26, 0.14), 0.0, 0.80))
	root_n.add_child(_make_vm_box("RollerR", Vector3(0.024, 0.19, 0.024), Vector3(0.115, 0.02, 0.0), Color(0.42, 0.26, 0.14), 0.0, 0.80))
	root_n.add_child(_make_vm_box("WaxSeal", Vector3(0.028, 0.028, 0.018), Vector3(0.05, -0.02, 0.008), Color(0.76, 0.16, 0.14), 0.1, 0.45))
	return root_n


func _build_vm_empty_hand() -> Node3D:
	var root_n := Node3D.new()
	root_n.name = "EmptyHandModel"
	root_n.position = Vector3(0.02, -0.06, 0.04)
	root_n.rotation_degrees = Vector3(-22.0, -18.0, 8.0)
	root_n.add_child(_make_vm_box("ForearmSleeve", Vector3(0.085, 0.18, 0.085), Vector3(0.0, -0.08, 0.04), Color(0.24, 0.34, 0.50), 0.0, 0.82))
	root_n.add_child(_make_vm_box("GloveCuff", Vector3(0.094, 0.045, 0.094), Vector3(0.0, 0.02, 0.02), Color(0.36, 0.22, 0.13), 0.05, 0.78))
	root_n.add_child(_make_vm_box("GlovedFist", Vector3(0.078, 0.088, 0.082), Vector3(0.0, 0.085, 0.0), Color(0.32, 0.20, 0.12), 0.05, 0.76))
	return root_n


func _normalize_viewmodel_item_id(raw_id: String) -> String:
	var k: String = raw_id.strip_edges().to_lower()
	match k:
		"sword", "longsword", "长剑", "晨曦长剑", "1":
			return "sword"
		"bucket", "木桶", "橡木水桶", "2":
			return "bucket"
		"water_staff", "water", "水法杖", "涌泉水术", "涌泉水法杖", "3":
			return "water_staff"
		"fire_staff", "fire", "火法杖", "烬焰火术", "烬焰火法杖", "4":
			return "fire_staff"
		"pickaxe", "pick", "镐", "矿镐", "精铁矿镐", "5":
			return "pickaxe"
		"ration", "bread", "干粮", "热麦饼", "6":
			return "ration"
		"lantern", "提灯", "烬火提灯", "7":
			return "lantern"
		"map", "舆图", "王城舆图", "8":
			return "map"
		_:
			return "empty"


func _viewmodel_name_for_id(norm_id: String) -> String:
	for k_raw: Variant in VIEWMODEL_SLOT_ITEMS.keys():
		var spec: Dictionary = VIEWMODEL_SLOT_ITEMS[k_raw] as Dictionary
		if str(spec.get("id", "")) == norm_id:
			return str(spec.get("name_zh", "空手"))
	return "空手"


func _apply_viewmodel_transform_now() -> void:
	if _fp_viewmodel_rig == null or not is_instance_valid(_fp_viewmodel_rig):
		return
	var kick_t: float = 0.0
	if _fp_action_timer > 0.0 and _fp_action_duration > 0.001:
		# Fast frame-0 snap peaking immediately and decaying smoothly
		var norm_rem: float = clampf(_fp_action_timer / _fp_action_duration, 0.0, 1.0)
		kick_t = sin(norm_rem * PI * 0.5)
	var bob_pos := Vector3(_walk_bob_offset_x * 0.85, _walk_bob_offset_y * 0.65, 0.0)
	var sway_pos := Vector3(_fp_look_sway.x, _fp_look_sway.y, 0.0)
	_fp_viewmodel_rig.position = _fp_rest_pos + bob_pos + sway_pos + _fp_action_kick_pos * kick_t
	_fp_viewmodel_rig.rotation = _fp_action_kick_rot * kick_t + Vector3(_fp_look_sway.y * 2.2, _fp_look_sway.x * 2.6, -_walk_bob_offset_x * 1.4)


func _unhandled_input(event: InputEvent) -> void:
	if _ui_focused:
		return

	if event is InputEventMouseButton:
		var mb: InputEventMouseButton = event as InputEventMouseButton
		if not _is_headless and mb.pressed and mb.button_index == MOUSE_BUTTON_RIGHT:
			_mouse_captured = true
			Input.set_mouse_mode(Input.MOUSE_MODE_CAPTURED)
		elif not _is_headless and not mb.pressed and mb.button_index == MOUSE_BUTTON_RIGHT:
			_mouse_captured = false
			Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
		return

	if event is InputEventMouseMotion:
		var mm: InputEventMouseMotion = event as InputEventMouseMotion
		if _mouse_captured or Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT):
			_yaw_rad -= mm.relative.x * mouse_sensitivity
			var min_p: float = deg_to_rad(min_pitch_deg)
			var max_p: float = deg_to_rad(max_pitch_deg)
			_pitch_rad = clampf(_pitch_rad - mm.relative.y * mouse_sensitivity, min_p, max_p)
			_fp_look_sway.x = clampf(_fp_look_sway.x - mm.relative.x * 0.00028, -0.032, 0.032)
			_fp_look_sway.y = clampf(_fp_look_sway.y + mm.relative.y * 0.00022, -0.024, 0.024)
			_apply_camera_angles()
		return

	if event is InputEventKey:
		var key_ev: InputEventKey = event as InputEventKey
		if not key_ev.pressed or key_ev.echo:
			return
		match key_ev.physical_keycode:
			KEY_ESCAPE:
				if not _is_headless and _mouse_captured:
					_mouse_captured = false
					Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
			KEY_SPACE:
				buffer_input_action("jump")
			KEY_V:
				if key_ev.shift_pressed:
					cycle_camera_preset()
				else:
					toggle_camera_perspective()
			KEY_TAB:
				toggle_combat_mode()
			KEY_E:
				trigger_interact()
			KEY_1:
				cast_skill(1)
			KEY_2:
				cast_skill(2)
			KEY_3:
				cast_skill(3)


func _physics_process(delta: float) -> void:
	_tick_camera_juice(delta)
	_tick_avatar_flash(delta)

	if _visual_hitstop_timer > 0.0:
		_visual_hitstop_timer = maxf(0.0, _visual_hitstop_timer - delta)

	if tick_hit_stop(delta):
		# Keep input buffers alive during tiny 0.045s impact hitstop without blocking timers
		if not _ui_focused and Input.is_physical_key_pressed(KEY_SPACE):
			buffer_input_action("jump")
		return

	_tick_skill_cooldowns(delta)

	if _ui_focused:
		velocity.x = move_toward(velocity.x, 0.0, ground_stop_decel * delta)
		velocity.z = move_toward(velocity.z, 0.0, ground_stop_decel * delta)
		move_and_slide()
		return

	var grounded_now: bool = is_on_floor()
	var buf_res: Dictionary = step_coyote_and_buffer(delta, 1 if grounded_now else 0)

	# Tick roll duration cleanly
	if _roll_timer > 0.0:
		_roll_timer = maxf(0.0, _roll_timer - delta)
		_invuln_timer = maxf(0.0, _invuln_timer - delta)
		var roll_t: float = clampf(_roll_timer / maxf(roll_duration_sec, 0.05), 0.0, 1.0)
		var roll_spd: float = lerpf(walk_speed * 0.85, roll_speed, clampf(roll_t * 1.35, 0.0, 1.0))
		velocity.x = _roll_dir.x * roll_spd
		velocity.z = _roll_dir.z * roll_spd
		if _roll_timer <= 0.0:
			_active_capsule_height = standing_capsule_height
			_set_locomotion_state(LocomotionState.GROUNDED if grounded_now else LocomotionState.AIRBORNE)

	if not grounded_now and _locomotion_state != LocomotionState.SWIMMING and _locomotion_state != LocomotionState.DIVING and _locomotion_state != LocomotionState.CLIMBING:
		velocity.y -= gravity_accel * delta

	var input_vec := Vector2.ZERO
	if Input.is_physical_key_pressed(KEY_W):
		input_vec.y -= 1.0
	if Input.is_physical_key_pressed(KEY_S):
		input_vec.y += 1.0
	if Input.is_physical_key_pressed(KEY_A):
		input_vec.x -= 1.0
	if Input.is_physical_key_pressed(KEY_D):
		input_vec.x += 1.0

	var is_moving: bool = input_vec.length_squared() > 0.001
	var wants_sprint: bool = Input.is_physical_key_pressed(KEY_SHIFT) and is_moving and _stamina > 2.0 and _locomotion_state != LocomotionState.ROLLING
	var move_speed: float = sprint_speed if wants_sprint else walk_speed
	if _is_turn_based:
		move_speed *= 0.65

	var move_dir: Vector3 = Vector3.ZERO
	if _locomotion_state != LocomotionState.ROLLING:
		if is_moving:
			var dir_norm: Vector2 = input_vec.normalized()
			var yaw_basis := Basis(Vector3.UP, _yaw_rad)
			move_dir = (yaw_basis * Vector3(dir_norm.x, 0.0, dir_norm.y)).normalized()
			if grounded_now or _coyote_timer > 0.0:
				# Instant ground acceleration impulse (0 mushy ramp-up!)
				velocity.x = move_dir.x * move_speed
				velocity.z = move_dir.z * move_speed
			else:
				# Responsive air steering without snapping away momentum
				velocity.x = move_toward(velocity.x, move_dir.x * move_speed, air_steer_accel * delta)
				velocity.z = move_toward(velocity.z, move_dir.z * move_speed, air_steer_accel * delta)
			if _avatar_root != null:
				var target_angle: float = atan2(move_dir.x, move_dir.z)
				_avatar_root.rotation.y = lerp_angle(_avatar_root.rotation.y, target_angle, clampf(delta * 16.0, 0.0, 1.0))
		else:
			if grounded_now or _coyote_timer > 0.0:
				# Crisp deceleration (0 ice-skating slide!)
				velocity.x = move_toward(velocity.x, 0.0, ground_stop_decel * delta)
				velocity.z = move_toward(velocity.z, 0.0, ground_stop_decel * delta)
			else:
				velocity.x = move_toward(velocity.x, 0.0, air_steer_accel * 0.25 * delta)
				velocity.z = move_toward(velocity.z, 0.0, air_steer_accel * 0.25 * delta)

	# Direct Space hold + coyote jump support (if not already fired via buffer above)
	var already_jumped: bool = (buf_res.get("executed", []) as Array).has("jump")
	if not already_jumped and Input.is_physical_key_pressed(KEY_SPACE) and (grounded_now or _coyote_timer > 0.0) and _stamina >= 8.0:
		velocity.y = jump_velocity
		_stamina = maxf(0.0, _stamina - 8.0)
		_coyote_timer = 0.0
		_set_locomotion_state(LocomotionState.AIRBORNE)

	# Automatic 0.55m stair step-up helper for smooth capital stairways
	if (grounded_now or _coyote_timer > 0.0) and Vector2(velocity.x, velocity.z).length() > 0.25 and velocity.y <= 0.1:
		_try_auto_step_up(delta)

	# Dynamic sprint FOV target (72 deg base in 1P, 60 deg base in 3P chase cam)
	var desired_fov: float = base_camera_fov + (sprint_fov_bonus if wants_sprint else 0.0) + _fov_kick_deg
	_current_fov_deg = lerpf(_current_fov_deg, clampf(desired_fov, 50.0, 92.0), clampf(delta * 12.0, 0.0, 1.0))
	if camera != null:
		camera.fov = _current_fov_deg

	# Subtle 1P walk/sprint head & viewmodel bob
	var horiz_spd: float = Vector2(velocity.x, velocity.z).length()
	if is_first_person() and grounded_now and horiz_spd > 0.35 and _locomotion_state != LocomotionState.ROLLING:
		var spd_ratio: float = clampf(horiz_spd / maxf(walk_speed, 0.1), 0.0, 1.6)
		_walk_bob_phase += delta * walk_bob_frequency * lerpf(0.85, 1.32, clampf(spd_ratio - 0.3, 0.0, 1.0))
		var bob_scale: float = minf(1.5, spd_ratio)
		_walk_bob_offset_y = sin(_walk_bob_phase * 2.0) * walk_bob_amplitude_y * bob_scale
		_walk_bob_offset_x = cos(_walk_bob_phase) * walk_bob_amplitude_x * bob_scale
	else:
		_walk_bob_offset_y = lerpf(_walk_bob_offset_y, 0.0, clampf(delta * 12.0, 0.0, 1.0))
		_walk_bob_offset_x = lerpf(_walk_bob_offset_x, 0.0, clampf(delta * 12.0, 0.0, 1.0))

	# Soft combat target lock-on camera bias
	_step_soft_lock_camera(delta)

	var prev_stamina: float = _stamina
	if wants_sprint:
		_stamina = maxf(0.0, _stamina - 16.0 * delta)
	else:
		_stamina = minf(_max_stamina, _stamina + 18.0 * delta)

	if absf(_stamina - prev_stamina) > 0.05:
		player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)

	move_and_slide()

	if _locomotion_state != LocomotionState.ROLLING and _locomotion_state != LocomotionState.CLIMBING and _locomotion_state != LocomotionState.SWIMMING and _locomotion_state != LocomotionState.DIVING:
		if is_on_floor():
			var f_angle: float = rad_to_deg(get_floor_angle())
			_set_locomotion_state(LocomotionState.SLOPE if f_angle > 2.5 else LocomotionState.GROUNDED)
		else:
			_set_locomotion_state(LocomotionState.AIRBORNE)


func _try_auto_step_up(delta: float) -> bool:
	var horiz_motion := Vector3(velocity.x * delta, 0.0, velocity.z * delta)
	if horiz_motion.length_squared() < 1e-6:
		return false
	# Only attempt step-up if horizontal forward motion actually hits an obstacle
	var fwd_col := KinematicCollision3D.new()
	if not test_move(global_transform, horiz_motion, fwd_col):
		return false
	# Ignore gentle ramps (already walked smoothly by CharacterBody3D)
	if fwd_col.get_normal().y > 0.65:
		return false

	# Lift up by max_step_height (0.55m)
	var up_vec := Vector3(0.0, max_step_height, 0.0)
	if test_move(global_transform, up_vec):
		return false
	var lifted_xf: Transform3D = global_transform.translated(up_vec)
	var step_probe: Vector3 = horiz_motion.normalized() * maxf(horiz_motion.length(), 0.14)
	if test_move(lifted_xf, step_probe):
		return false

	# Sweep downward to settle cleanly on the stair tread
	var down_col := KinematicCollision3D.new()
	var after_fwd_xf: Transform3D = lifted_xf.translated(step_probe)
	if not test_move(after_fwd_xf, -up_vec, down_col):
		return false
	if down_col.get_normal().y < cos(deg_to_rad(max_slope_angle_deg)):
		return false

	var step_rise: float = max_step_height - down_col.get_travel().length()
	if step_rise <= 0.02 or step_rise > max_step_height + 0.01:
		return false

	global_position.y += step_rise
	_camera_step_offset_y = clampf(_camera_step_offset_y - step_rise, -max_step_height, 0.0)
	_step_up_count += 1
	_set_locomotion_state(LocomotionState.STEP_UP)
	return true


func _step_soft_lock_camera(delta: float) -> void:
	if not is_locked_on():
		if not _lock_target_id.is_empty():
			clear_lock_on_target()
		return
	var tpos: Vector3 = _lock_target_node.global_position + Vector3(0.0, 0.9, 0.0)
	var delta_v: Vector3 = tpos - global_position
	var dist: float = delta_v.length()
	if dist > soft_lock_max_distance or dist < 0.2:
		clear_lock_on_target()
		return
	_lock_target_pos = tpos
	var desired_yaw: float = atan2(-delta_v.x, -delta_v.z)
	var horiz_d: float = maxf(Vector2(delta_v.x, delta_v.z).length(), 0.25)
	var desired_pitch: float = clampf(atan2(delta_v.y - 1.5, horiz_d), deg_to_rad(-32.0), deg_to_rad(18.0))
	# Soft bias (gentle magnetic framing without fighting player look)
	_yaw_rad = lerp_angle(_yaw_rad, desired_yaw, clampf(delta * 5.2, 0.0, 1.0))
	_pitch_rad = lerpf(_pitch_rad, desired_pitch, clampf(delta * 3.8, 0.0, 1.0))
	_apply_camera_angles()


func _tick_camera_juice(delta: float) -> void:
	if _fov_kick_deg != 0.0:
		_fov_kick_deg = lerpf(_fov_kick_deg, 0.0, clampf(delta * 10.0, 0.0, 1.0))
		if absf(_fov_kick_deg) < 0.04:
			_fov_kick_deg = 0.0

	if _camera_step_offset_y != 0.0:
		_camera_step_offset_y = lerpf(_camera_step_offset_y, 0.0, clampf(delta * 14.0, 0.0, 1.0))
		if absf(_camera_step_offset_y) < 0.005:
			_camera_step_offset_y = 0.0

	if spring_arm != null:
		var base_h: float = float(_arm_presets[_arm_preset_index].get("height", first_person_eye_height)) * _avatar_eye_height_scale
		var bob_y: float = _walk_bob_offset_y if is_first_person() else 0.0
		var bob_x: float = _walk_bob_offset_x if is_first_person() else 0.0
		spring_arm.position = Vector3(bob_x, base_h + _camera_step_offset_y + bob_y, 0.0)

	if _fp_action_timer > 0.0:
		_fp_action_timer = maxf(0.0, _fp_action_timer - delta)
		if _fp_action_timer <= 0.0:
			_fp_action_kind = ""
	if _fp_look_sway.length_squared() > 1e-6:
		_fp_look_sway = _fp_look_sway.lerp(Vector2.ZERO, clampf(delta * 10.0, 0.0, 1.0))
	_apply_viewmodel_transform_now()

	if _shake_intensity > 0.0:
		_shake_phase += delta * 58.0
		_shake_intensity = maxf(0.0, _shake_intensity - delta * 1.9)
		if camera != null:
			var amp: float = _shake_intensity * 0.085
			camera.h_offset = (sin(_shake_phase) * 0.65 + _shake_dir.x * 0.35) * amp
			camera.v_offset = (cos(_shake_phase * 1.3) * 0.65 + _shake_dir.y * 0.35) * amp
	elif camera != null and (absf(camera.h_offset) > 1e-4 or absf(camera.v_offset) > 1e-4):
		camera.h_offset = 0.0
		camera.v_offset = 0.0


func _get_forward_xz() -> Vector3:
	return (Basis(Vector3.UP, _yaw_rad) * Vector3(0.0, 0.0, -1.0)).normalized()


func toggle_combat_mode() -> void:
	_is_turn_based = not _is_turn_based
	combat_mode_toggled.emit(_is_turn_based)


func is_turn_based_mode() -> bool:
	return _is_turn_based


func trigger_interact() -> void:
	if _ui_focused:
		return
	interact_requested.emit()
	if interaction_ray != null:
		interaction_ray.try_interact()


func cast_skill(slot_index: int) -> bool:
	if _ui_focused:
		attack_rejected.emit("ui_focus_active", {"slot_index": slot_index})
		return false
	var idx: int = slot_index - 1
	if idx < 0 or idx >= _skills.size():
		return false
	var skill: Dictionary = _skills[idx]
	var remaining: float = float(skill.get("remaining", 0.0))
	var cost: float = float(skill.get("cost", 0.0))
	if remaining > 0.05 or _stamina < cost:
		return false

	_stamina = maxf(0.0, _stamina - cost)
	skill["remaining"] = float(skill.get("cooldown", 2.0))
	_skills[idx] = skill

	if slot_index == 3:
		var dash_dir: Vector3 = (Basis(Vector3.UP, _yaw_rad) * Vector3(0.0, 0.0, -1.0)).normalized()
		velocity.x += dash_dir.x * 9.5
		velocity.z += dash_dir.z * 9.5
		add_fov_kick(6.5)
	elif slot_index == 2:
		_hp = minf(_max_hp, _hp + 6.0)

	_trigger_avatar_flash()
	if is_first_person():
		trigger_viewmodel_action("cast" if slot_index == 3 else "swing")
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)
	skill_cast_requested.emit(slot_index, str(skill.get("name", "技能")))
	return true


func get_skill_states() -> Array[Dictionary]:
	var copy_list: Array[Dictionary] = []
	for item in _skills:
		copy_list.append(item.duplicate(true))
	return copy_list


func get_vitals() -> Dictionary:
	return {
		"hp": _hp,
		"max_hp": _max_hp,
		"stamina": _stamina,
		"max_stamina": _max_stamina,
		"breath_sec": _breath_sec,
	}


func apply_damage(amount: float) -> void:
	if is_invulnerable():
		return
	_hp = clampf(_hp - maxf(0.0, amount), 0.0, _max_hp)
	add_camera_shake(0.28)
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)


func restore_vitals(hp_delta: float, stamina_delta: float) -> void:
	_hp = clampf(_hp + hp_delta, 0.0, _max_hp)
	_stamina = clampf(_stamina + stamina_delta, 0.0, _max_stamina)
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)


func set_camera_orbit(yaw_deg: float, pitch_deg: float, arm_length: float) -> void:
	var prev_yaw: float = _yaw_rad
	var prev_pitch: float = _pitch_rad
	_yaw_rad = deg_to_rad(yaw_deg)
	_pitch_rad = deg_to_rad(clampf(pitch_deg, min_pitch_deg, max_pitch_deg))
	if is_first_person():
		var dyaw: float = wrapf(_yaw_rad - prev_yaw, -PI, PI)
		var dpitch: float = _pitch_rad - prev_pitch
		_fp_look_sway.x = clampf(_fp_look_sway.x + dyaw * 0.08, -0.032, 0.032)
		_fp_look_sway.y = clampf(_fp_look_sway.y - dpitch * 0.06, -0.024, 0.024)
	if spring_arm != null:
		spring_arm.spring_length = maxf(0.0, arm_length)
	if _combat_camera != null and _combat_camera.has_method("set_orbit_angles"):
		_combat_camera.call("set_orbit_angles", _yaw_rad, _pitch_rad)
	_apply_camera_angles()


func _apply_camera_preset(index: int, emit_signal: bool) -> void:
	var idx: int = clampi(index, 0, _arm_presets.size() - 1)
	_arm_preset_index = idx
	var preset: Dictionary = _arm_presets[idx]
	var length_val: float = float(preset.get("length", 0.0))
	var height_val: float = float(preset.get("height", first_person_eye_height)) * _avatar_eye_height_scale
	var fov_val: float = float(preset.get("fov", first_person_fov))
	var mode_val: int = int(preset.get("mode", 0))
	base_camera_fov = fov_val
	_current_fov_deg = fov_val
	if spring_arm != null:
		spring_arm.spring_length = length_val
		spring_arm.position = Vector3(0.0, height_val + _camera_step_offset_y, 0.0)
	if camera != null:
		camera.fov = fov_val
		camera.near = 0.06 if mode_val == 0 else 0.08
	if _combat_camera != null and _combat_camera.has_method("set_mode"):
		_combat_camera.call("set_mode", mode_val)
	_sync_avatar_shadow_mode()
	if _fp_viewmodel_root != null and is_instance_valid(_fp_viewmodel_root):
		_fp_viewmodel_root.visible = (mode_val == 0)
	if emit_signal:
		var pname: String = str(preset.get("name", "第一人称"))
		camera_distance_changed.emit(pname, length_val)
		perspective_changed.emit(mode_val == 0, pname, fov_val)


func _apply_camera_angles() -> void:
	if spring_arm != null:
		spring_arm.rotation = Vector3(_pitch_rad, _yaw_rad, 0.0)


func _tick_skill_cooldowns(delta: float) -> void:
	for i in range(_skills.size()):
		var rem: float = float(_skills[i].get("remaining", 0.0))
		if rem > 0.0:
			_skills[i]["remaining"] = maxf(0.0, rem - delta)


func _trigger_avatar_flash() -> void:
	_avatar_flash_timer = 0.18
	if _avatar_body_mat != null:
		_avatar_body_mat.emission_enabled = true
		_avatar_body_mat.emission = Color(0.95, 0.48, 0.18, 1.0)
		_avatar_body_mat.emission_energy_multiplier = 1.4


func _tick_avatar_flash(delta: float) -> void:
	if _avatar_flash_timer <= 0.0:
		return
	_avatar_flash_timer = maxf(0.0, _avatar_flash_timer - delta)
	if _avatar_flash_timer <= 0.0 and _avatar_body_mat != null:
		_avatar_body_mat.emission_enabled = false
