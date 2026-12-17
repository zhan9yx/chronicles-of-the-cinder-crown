class_name SpikeCamera
extends Camera3D

signal water_ball_requested(origin: Vector3, direction: Vector3)
signal sluice_toggle_requested()
signal fog_toggle_requested()

@export var move_speed: float = 5.5
@export var fast_multiplier: float = 2.0
@export var mouse_sensitivity: float = 0.0032
@export var zoom_step: float = 0.85

var _yaw: float = 0.0
var _pitch: float = -0.35
var _dragging_look: bool = false
var _current_preset_label: String = "1: 俯瞰全景"

# Camera presets: [position, look_at_target, label]
const PRESETS: Dictionary = {
	1: {
		"pos": Vector3(5.6, 6.2, 7.6),
		"target": Vector3(-0.2, 2.5, 0.0),
		"label": "1: 俯瞰全景"
	},
	2: {
		"pos": Vector3(0.4, 4.3, 5.2),
		"target": Vector3(-1.3, 3.8, 0.0),
		"label": "2: 瀑布侧面特写"
	},
	3: {
		"pos": Vector3(2.2, 2.7, 3.4),
		"target": Vector3(0.45, 2.25, 0.0),
		"label": "3: 水车特写"
	},
	4: {
		"pos": Vector3(4.5, 2.6, 3.6),
		"target": Vector3(2.35, 1.0, 0.4),
		"label": "4: 石槽与木桶"
	}
}


func _ready() -> void:
	apply_preset(1)


func apply_preset(preset_id: int) -> void:
	if not PRESETS.has(preset_id):
		return
	var p: Dictionary = PRESETS[preset_id]
	global_position = p["pos"]
	look_at(p["target"], Vector3.UP)
	_yaw = rotation.y
	_pitch = rotation.x
	_current_preset_label = p["label"]


func get_preset_label() -> String:
	return _current_preset_label


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseButton:
		var mb := event as InputEventMouseButton
		if mb.button_index == MOUSE_BUTTON_RIGHT:
			_dragging_look = mb.pressed
			if _dragging_look:
				Input.set_mouse_mode(Input.MOUSE_MODE_CAPTURED)
			else:
				Input.set_mouse_mode(Input.MOUSE_MODE_VISIBLE)
		elif mb.pressed and mb.button_index == MOUSE_BUTTON_WHEEL_UP:
			global_position += -global_transform.basis.z * zoom_step
		elif mb.pressed and mb.button_index == MOUSE_BUTTON_WHEEL_DOWN:
			global_position += global_transform.basis.z * zoom_step

	elif event is InputEventMouseMotion and _dragging_look:
		var mm := event as InputEventMouseMotion
		_yaw -= mm.relative.x * mouse_sensitivity
		_pitch = clampf(_pitch - mm.relative.y * mouse_sensitivity, -1.45, 1.45)
		rotation = Vector3(_pitch, _yaw, 0.0)

	elif event is InputEventKey:
		var key := event as InputEventKey
		if not key.pressed or key.echo:
			return
		match key.keycode:
			KEY_1:
				apply_preset(1)
			KEY_2:
				apply_preset(2)
			KEY_3:
				apply_preset(3)
			KEY_4:
				apply_preset(4)
			KEY_F:
				var forward: Vector3 = -global_transform.basis.z.normalized()
				var spawn_origin: Vector3 = global_position + forward * 1.4
				water_ball_requested.emit(spawn_origin, forward)
			KEY_G:
				sluice_toggle_requested.emit()
			KEY_V:
				fog_toggle_requested.emit()


func _process(delta: float) -> void:
	var move_dir := Vector3.ZERO
	var forward: Vector3 = -global_transform.basis.z
	var right: Vector3 = global_transform.basis.x

	if Input.is_key_pressed(KEY_W):
		move_dir += forward
	if Input.is_key_pressed(KEY_S):
		move_dir -= forward
	if Input.is_key_pressed(KEY_D):
		move_dir += right
	if Input.is_key_pressed(KEY_A):
		move_dir -= right
	if Input.is_key_pressed(KEY_SPACE):
		move_dir += Vector3.UP
	if Input.is_key_pressed(KEY_CTRL):
		move_dir -= Vector3.UP

	if move_dir.length_squared() > 0.0001:
		var speed: float = move_speed * (fast_multiplier if Input.is_key_pressed(KEY_SHIFT) else 1.0)
		global_position += move_dir.normalized() * speed * delta
