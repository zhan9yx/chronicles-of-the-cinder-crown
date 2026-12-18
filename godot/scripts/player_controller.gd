class_name PlayerController
extends CharacterBody3D

signal combat_mode_toggled(is_turn_based: bool)
signal interact_requested()
signal skill_cast_requested(slot_index: int, skill_name: String)
signal camera_distance_changed(preset_name: String, arm_length: float)
signal player_status_changed(hp: float, max_hp: float, stamina: float, max_stamina: float)

@export var walk_speed: float = 5.2
@export var sprint_speed: float = 8.4
@export var jump_velocity: float = 5.8
@export var gravity_accel: float = 16.0
@export var mouse_sensitivity: float = 0.0028
@export var min_pitch_deg: float = -55.0
@export var max_pitch_deg: float = 38.0

@onready var spring_arm: SpringArm3D = get_node_or_null("SpringArm3D") as SpringArm3D
@onready var camera: Camera3D = get_node_or_null("SpringArm3D/Camera3D") as Camera3D
@onready var interaction_ray: InteractionRay = _find_interaction_ray()

var _yaw_rad: float = 0.0
var _pitch_rad: float = deg_to_rad(-16.0)
var _mouse_captured: bool = false
var _is_headless: bool = false

var _arm_presets: Array[Dictionary] = [
	{"name": "越肩", "length": 2.6, "height": 1.65},
	{"name": "标准", "length": 4.5, "height": 1.85},
	{"name": "战术", "length": 7.2, "height": 2.35}
]
var _arm_preset_index: int = 1

var _is_turn_based: bool = false
var _hp: float = 100.0
var _max_hp: float = 100.0
var _stamina: float = 100.0
var _max_stamina: float = 100.0

var _skills: Array[Dictionary] = [
	{"slot": 1, "name": "烬焰斩", "cost": 18.0, "cooldown": 2.0, "remaining": 0.0},
	{"slot": 2, "name": "灰盾格挡", "cost": 14.0, "cooldown": 3.5, "remaining": 0.0},
	{"slot": 3, "name": "余烬疾步", "cost": 22.0, "cooldown": 4.0, "remaining": 0.0}
]

var _avatar_root: Node3D = null
var _avatar_flash_timer: float = 0.0
var _avatar_body_mat: StandardMaterial3D = null


func _ready() -> void:
	_is_headless = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	_ensure_avatar_visual()
	_apply_camera_preset(_arm_preset_index, false)
	_apply_camera_angles()
	player_status_changed.emit(_hp, _max_hp, _stamina, _max_stamina)


func _exit_tree() -> void:
	if not _is_headless and _mouse_captured:
		Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
		_mouse_captured = false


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
	capsule.radius = 0.34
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
	_tick_skill_cooldowns(delta)
	_tick_avatar_flash(delta)

	if not is_on_floor():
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
	interact_requested.emit()
	if interaction_ray != null:
		interaction_ray.try_interact()


func cast_skill(slot_index: int) -> bool:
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

	# Local playable kinetic feedback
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
		"max_stamina": _max_stamina
	}


func apply_damage(amount: float) -> void:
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
		spring_arm.spring_length = maxf(1.2, arm_length)
	_apply_camera_angles()


func _apply_camera_preset(index: int, emit_signal: bool) -> void:
	var preset: Dictionary = _arm_presets[index]
	var length_val: float = float(preset.get("length", 4.5))
	var height_val: float = float(preset.get("height", 1.85))
	if spring_arm != null:
		spring_arm.spring_length = length_val
		spring_arm.position = Vector3(0.0, height_val, 0.0)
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
