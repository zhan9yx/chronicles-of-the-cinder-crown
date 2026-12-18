class_name PlayerController
extends CharacterBody3D

## Playable character controller with capsule geometry, slope/step-up handling,
## low-beam overhead clearance, climbing, swimming/diving, rolling, hit-stop,
## 1P/3P/Tactical camera switching, UI-focus gating, and muzzle-origin aim LOS
## verification (M3 Wave 310 Seat 310A).
## Preserves 100% of existing M1/M2 public signals, properties, and methods.

signal combat_mode_toggled(is_turn_based: bool)
signal interact_requested()
signal skill_cast_requested(slot_index: int, skill_name: String)
signal camera_distance_changed(preset_name: String, arm_length: float)
signal player_status_changed(hp: float, max_hp: float, stamina: float, max_stamina: float)
signal locomotion_state_changed(prev_state: int, next_state: int)
signal attack_rejected(reason: String, details: Dictionary)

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

@export var walk_speed: float = 5.2
@export var sprint_speed: float = 8.4
@export var jump_velocity: float = 5.8
@export var gravity_accel: float = 16.0
@export var mouse_sensitivity: float = 0.0028
@export var min_pitch_deg: float = -55.0
@export var max_pitch_deg: float = 38.0

@export var capsule_radius: float = 0.34
@export var standing_capsule_height: float = 1.76
@export var crouch_roll_capsule_height: float = 1.05
@export var max_slope_angle_deg: float = 45.0
@export var max_step_height: float = 0.38
@export var climb_speed: float = 3.1
@export var swim_speed: float = 3.6
@export var dive_speed: float = 2.8
@export var roll_speed: float = 9.2
@export var roll_duration_sec: float = 0.42
@export var roll_invuln_sec: float = 0.28
@export var roll_stamina_cost: float = 16.0
@export var max_breath_sec: float = 25.0

@onready var spring_arm: SpringArm3D = get_node_or_null("SpringArm3D") as SpringArm3D
@onready var camera: Camera3D = get_node_or_null("SpringArm3D/Camera3D") as Camera3D
@onready var interaction_ray: InteractionRay = _find_interaction_ray()

var _yaw_rad: float = 0.0
var _pitch_rad: float = deg_to_rad(-16.0)
var _mouse_captured: bool = false
var _is_headless: bool = false

var _arm_presets: Array[Dictionary] = [
	{"name": "第一人称", "length": 0.0, "height": 1.62, "mode": 0},
	{"name": "越肩", "length": 2.6, "height": 1.65, "mode": 1},
	{"name": "标准", "length": 4.5, "height": 1.85, "mode": 1},
	{"name": "战术", "length": 7.2, "height": 2.35, "mode": 2},
]
var _arm_preset_index: int = 2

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

var _locomotion_state: int = LocomotionState.GROUNDED
var _active_capsule_height: float = 1.76
var _roll_timer: float = 0.0
var _invuln_timer: float = 0.0
var _roll_dir: Vector3 = Vector3.ZERO
var _hit_stop_timer: float = 0.0
var _climb_wall_normal: Vector3 = Vector3.ZERO
var _ui_focused: bool = false
var _sim_clock_sec: float = 0.0

var _player_input: Node = null
var _combat_camera: Node = null


func _ready() -> void:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	floor_max_angle = deg_to_rad(max_slope_angle_deg)
	_ensure_avatar_visual()
	_ensure_310a_helpers()
	_apply_camera_preset(_arm_preset_index, false)
	_apply_camera_angles()
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)


func _exit_tree() -> void:
	if not _is_headless and _mouse_captured:
		Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
		_mouse_captured = false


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


func set_ui_focused(focused: bool) -> void:
	_ui_focused = focused
	if interaction_ray != null and interaction_ray.has_method("set_ui_focused"):
		interaction_ray.call("set_ui_focused", focused)


func is_ui_focused() -> bool:
	return _ui_focused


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


## Trigger directional evade roll with compressed capsule and invulnerability window.
func trigger_roll(move_dir: Vector3) -> bool:
	if _ui_focused or _stamina < roll_stamina_cost or _locomotion_state == LocomotionState.ROLLING:
		return false
	var dir: Vector3 = move_dir
	dir.y = 0.0
	if dir.length_squared() <= 0.001:
		dir = (Basis(Vector3.UP, _yaw_rad) * Vector3(0.0, 0.0, -1.0)).normalized()
	else:
		dir = dir.normalized()

	_stamina = maxf(0.0, _stamina - roll_stamina_cost)
	_roll_dir = dir
	_roll_timer = roll_duration_sec
	_invuln_timer = roll_invuln_sec
	_active_capsule_height = crouch_roll_capsule_height
	velocity.x = _roll_dir.x * roll_speed
	velocity.z = _roll_dir.z * roll_speed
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
			KEY_V:
				_arm_preset_index = (_arm_preset_index + 1) % _arm_presets.size()
				_apply_camera_preset(_arm_preset_index, true)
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
	if tick_hit_stop(delta):
		return

	_tick_skill_cooldowns(delta)
	_tick_avatar_flash(delta)

	if _ui_focused:
		velocity.x = move_toward(velocity.x, 0.0, walk_speed * 8.0 * delta)
		velocity.z = move_toward(velocity.z, 0.0, walk_speed * 8.0 * delta)
		move_and_slide()
		return

	if not is_on_floor() and _locomotion_state != LocomotionState.SWIMMING and _locomotion_state != LocomotionState.DIVING and _locomotion_state != LocomotionState.CLIMBING:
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
	var wants_sprint: bool = Input.is_physical_key_pressed(KEY_SHIFT) and is_moving and _stamina > 2.0
	var move_speed: float = sprint_speed if wants_sprint else walk_speed
	if _is_turn_based:
		move_speed *= 0.65

	if is_moving:
		var dir_norm: Vector2 = input_vec.normalized()
		var yaw_basis := Basis(Vector3.UP, _yaw_rad)
		var move_dir: Vector3 = (yaw_basis * Vector3(dir_norm.x, 0.0, dir_norm.y)).normalized()
		velocity.x = move_dir.x * move_speed
		velocity.z = move_dir.z * move_speed
		if _avatar_root != null:
			var target_angle: float = atan2(move_dir.x, move_dir.z)
			_avatar_root.rotation.y = lerp_angle(_avatar_root.rotation.y, target_angle, clampf(delta * 10.0, 0.0, 1.0))
	else:
		velocity.x = move_toward(velocity.x, 0.0, walk_speed * 6.0 * delta)
		velocity.z = move_toward(velocity.z, 0.0, walk_speed * 6.0 * delta)

	if Input.is_physical_key_pressed(KEY_SPACE) and is_on_floor() and _stamina >= 8.0:
		velocity.y = jump_velocity
		_stamina = maxf(0.0, _stamina - 8.0)

	var prev_stamina: float = _stamina
	if wants_sprint:
		_stamina = maxf(0.0, _stamina - 18.0 * delta)
	else:
		_stamina = minf(_max_stamina, _stamina + 14.0 * delta)

	if absf(_stamina - prev_stamina) > 0.05:
		player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)

	move_and_slide()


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
	elif slot_index == 2:
		_hp = minf(_max_hp, _hp + 6.0)

	_trigger_avatar_flash()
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
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)


func restore_vitals(hp_delta: float, stamina_delta: float) -> void:
	_hp = clampf(_hp + hp_delta, 0.0, _max_hp)
	_stamina = clampf(_stamina + stamina_delta, 0.0, _max_stamina)
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)


func set_camera_orbit(yaw_deg: float, pitch_deg: float, arm_length: float) -> void:
	_yaw_rad = deg_to_rad(yaw_deg)
	_pitch_rad = deg_to_rad(clampf(pitch_deg, min_pitch_deg, max_pitch_deg))
	if spring_arm != null:
		spring_arm.spring_length = maxf(0.0, arm_length)
	if _combat_camera != null and _combat_camera.has_method("set_orbit_angles"):
		_combat_camera.call("set_orbit_angles", _yaw_rad, _pitch_rad)
	_apply_camera_angles()


func _apply_camera_preset(index: int, emit_signal: bool) -> void:
	var preset: Dictionary = _arm_presets[index]
	var length_val: float = float(preset.get("length", 4.5))
	var height_val: float = float(preset.get("height", 1.85))
	var mode_val: int = int(preset.get("mode", 1))
	if spring_arm != null:
		spring_arm.spring_length = length_val
		spring_arm.position = Vector3(0.0, height_val, 0.0)
	if _combat_camera != null and _combat_camera.has_method("set_mode"):
		_combat_camera.call("set_mode", mode_val)
	if _avatar_root != null:
		_avatar_root.visible = (mode_val != 0)
	if emit_signal:
		camera_distance_changed.emit(str(preset.get("name", "标准")), length_val)


func _apply_camera_angles() -> void:
	if spring_arm != null:
		spring_arm.rotation = Vector3(_pitch_rad, _yaw_rad, 0.0)


func _tick_skill_cooldowns(delta: float) -> void:
	for i in range(_skills.size()):
		var rem: float = float(_skills[i].get("remaining", 0.0))
		if rem > 0.0:
			_skills[i]["remaining"] = maxf(0.0, rem - delta)


func _trigger_avatar_flash() -> void:
	_avatar_flash_timer = 0.25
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
