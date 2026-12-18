class_name PlayerInput
extends Node

## Multi-domain player input sampler with gamepad support, UI-focus combat gating,
## camera-relative reverse movement projection, and deterministic action buffering
## (M3 Wave 310 Seat 310A).
##
## Domains strictly separated:
## - movement: walk/sprint/jump/roll/climb/swim/dive
## - attack: primary_attack/heavy_attack/aim/skill_1..3/interact
## - build: place/rotate/demolish/blueprint_cycle
## - menu: confirm/cancel/pause/tab_next/tab_prev

signal intent_sampled(intent: Dictionary)
signal input_blocked_by_ui(domain: String, reason: String)

const DOMAIN_MOVEMENT: String = "movement"
const DOMAIN_ATTACK: String = "attack"
const DOMAIN_BUILD: String = "build"
const DOMAIN_MENU: String = "menu"

const DEFAULT_BUFFER_TTL_SEC: float = 0.16

@export var stick_deadzone: float = 0.18
@export var look_sensitivity_gamepad: float = 2.4
@export var mouse_sensitivity: float = 0.0028

var _action_buffer: Dictionary = {}
var _last_intent: Dictionary = {}


func sample_intent(
	input_state: Dictionary,
	focus_state: Dictionary,
	camera_state: Dictionary
) -> Dictionary:
	var ui_focused: bool = bool(focus_state.get("ui_focused", false))
	var modal_open: bool = bool(focus_state.get("modal_open", false))
	var text_active: bool = bool(focus_state.get("text_input_active", false))
	var build_mode: bool = bool(focus_state.get("build_mode", false))
	var blocked_for_gameplay: bool = ui_focused or modal_open or text_active

	var raw_move: Vector2 = _read_move_axis(input_state)
	var raw_look: Vector2 = _read_look_axis(input_state)

	var menu_confirm: bool = bool(input_state.get("menu_confirm", false))
	var menu_cancel: bool = bool(input_state.get("menu_cancel", false))
	var menu_pause: bool = bool(input_state.get("menu_pause", false)) or bool(input_state.get("btn_start_menu", false))
	var menu_nav: Vector2 = _extract_vec2(input_state.get("menu_nav", Vector2.ZERO))

	var active_domain: String = DOMAIN_MOVEMENT
	if blocked_for_gameplay:
		active_domain = DOMAIN_MENU
	elif build_mode:
		active_domain = DOMAIN_BUILD

	var move_world: Vector3 = Vector3.ZERO
	var sprint_held: bool = false
	var jump_pressed: bool = false
	var roll_pressed: bool = false
	var dive_held: bool = false
	var surface_held: bool = false

	var attack_pressed: bool = false
	var heavy_attack_pressed: bool = false
	var aim_held: bool = false
	var interact_pressed: bool = false
	var skill_slot: int = 0

	var build_action: String = ""

	if blocked_for_gameplay:
		clear_combat_buffer()
		var attempted_attack: bool = bool(input_state.get("attack", false)) \
			or bool(input_state.get("rt_attack", false)) \
			or int(input_state.get("skill_slot", 0)) > 0
		if attempted_attack:
			input_blocked_by_ui.emit(DOMAIN_ATTACK, "ui_focus_active")
	else:
		var yaw_rad: float = float(camera_state.get("yaw_rad", 0.0))
		move_world = project_move_to_world(raw_move, yaw_rad, camera_state)
		sprint_held = bool(input_state.get("sprint", false)) or bool(input_state.get("l3_sprint", false))
		jump_pressed = bool(input_state.get("jump", false)) or bool(input_state.get("btn_south_jump", false))
		roll_pressed = bool(input_state.get("roll", false)) or bool(input_state.get("rb_roll", false))
		dive_held = bool(input_state.get("dive", false)) or bool(input_state.get("crouch", false))
		surface_held = jump_pressed

		if build_mode:
			build_action = _resolve_build_action(input_state)
			interact_pressed = bool(input_state.get("interact", false)) or bool(input_state.get("btn_west_interact", false))
		else:
			attack_pressed = bool(input_state.get("attack", false)) or bool(input_state.get("rt_attack", false))
			heavy_attack_pressed = bool(input_state.get("heavy_attack", false))
			aim_held = bool(input_state.get("aim", false)) or bool(input_state.get("lt_aim", false))
			interact_pressed = bool(input_state.get("interact", false)) or bool(input_state.get("btn_west_interact", false))
			skill_slot = clampi(int(input_state.get("skill_slot", 0)), 0, 3)
			if attack_pressed or heavy_attack_pressed or skill_slot > 0:
				active_domain = DOMAIN_ATTACK

	var is_reverse_move: bool = raw_move.y > 0.1 and not blocked_for_gameplay
	var intent: Dictionary = {
		"active_domain": active_domain,
		"blocked_by_ui_focus": blocked_for_gameplay,
		"gamepad_active": bool(input_state.get("gamepad_active", false)),
		"move_axis": Vector2.ZERO if blocked_for_gameplay else raw_move,
		"move_world": move_world,
		"is_reverse_move": is_reverse_move,
		"look_delta": Vector2.ZERO if blocked_for_gameplay else raw_look,
		"sprint": sprint_held,
		"jump": jump_pressed,
		"roll": roll_pressed,
		"dive": dive_held,
		"surface": surface_held,
		"attack": attack_pressed,
		"heavy_attack": heavy_attack_pressed,
		"aim": aim_held,
		"interact": interact_pressed,
		"skill_slot": skill_slot,
		"build_action": build_action,
		"menu": {
			"confirm": menu_confirm,
			"cancel": menu_cancel,
			"pause": menu_pause,
			"nav": menu_nav,
		},
	}

	_last_intent = intent.duplicate(true)
	intent_sampled.emit(intent)
	return intent


func project_move_to_world(
	move_axis: Vector2,
	yaw_rad: float,
	camera_state: Dictionary = {}
) -> Vector3:
	if move_axis.length_squared() <= 0.0001:
		return Vector3.ZERO

	var clamped: Vector2 = move_axis
	if clamped.length() > 1.0:
		clamped = clamped.normalized()

	var cam_mode: String = str(camera_state.get("mode", "third_person"))
	var basis: Basis = Basis(Vector3.UP, yaw_rad)
	# Godot forward is -Z, right is +X. move_axis.y > 0 is backward (S / stick down).
	var local_dir: Vector3 = Vector3(clamped.x, 0.0, clamped.y)
	if cam_mode == "tactical" and camera_state.has("tactical_yaw_rad"):
		basis = Basis(Vector3.UP, float(camera_state.get("tactical_yaw_rad", yaw_rad)))

	var world_vec: Vector3 = basis * local_dir
	world_vec.y = 0.0
	if world_vec.length_squared() <= 0.0001:
		return Vector3.ZERO
	return world_vec.normalized() * clamped.length()


func buffer_action(
	action_name: String,
	now_sec: float,
	ttl_sec: float = DEFAULT_BUFFER_TTL_SEC
) -> void:
	if action_name.strip_edges().is_empty():
		return
	_action_buffer[action_name] = now_sec + maxf(0.01, ttl_sec)


func consume_buffered_action(action_name: String, now_sec: float) -> bool:
	if not _action_buffer.has(action_name):
		return false
	var expires_at: float = float(_action_buffer[action_name])
	_action_buffer.erase(action_name)
	return now_sec <= expires_at


func has_buffered_action(action_name: String, now_sec: float) -> bool:
	if not _action_buffer.has(action_name):
		return false
	return now_sec <= float(_action_buffer[action_name])


func clear_combat_buffer() -> void:
	_action_buffer.erase("attack")
	_action_buffer.erase("heavy_attack")
	_action_buffer.erase("roll")
	_action_buffer.erase("skill_1")
	_action_buffer.erase("skill_2")
	_action_buffer.erase("skill_3")


func clear_all_buffers() -> void:
	_action_buffer.clear()


func get_last_intent() -> Dictionary:
	return _last_intent.duplicate(true)


func _read_move_axis(input_state: Dictionary) -> Vector2:
	var key_vec: Vector2 = _extract_vec2(input_state.get("move_axis", Vector2.ZERO))
	var stick_vec: Vector2 = _apply_radial_deadzone(
		_extract_vec2(input_state.get("move_stick", Vector2.ZERO)),
		stick_deadzone
	)
	var combined: Vector2 = key_vec + stick_vec
	if combined.length() > 1.0:
		return combined.normalized()
	return combined


func _read_look_axis(input_state: Dictionary) -> Vector2:
	var mouse_delta: Vector2 = _extract_vec2(input_state.get("mouse_delta", Vector2.ZERO)) * mouse_sensitivity
	var stick_raw: Vector2 = _apply_radial_deadzone(
		_extract_vec2(input_state.get("look_stick", Vector2.ZERO)),
		stick_deadzone
	)
	var delta_sec: float = float(input_state.get("delta", 1.0 / 60.0))
	return mouse_delta + stick_raw * look_sensitivity_gamepad * delta_sec


func _resolve_build_action(input_state: Dictionary) -> String:
	if bool(input_state.get("build_place", false)) or bool(input_state.get("rt_attack", false)):
		return "place"
	if bool(input_state.get("build_rotate", false)) or bool(input_state.get("rb_roll", false)):
		return "rotate"
	if bool(input_state.get("build_demolish", false)) or bool(input_state.get("lt_aim", false)):
		return "demolish"
	if bool(input_state.get("build_cycle", false)) or bool(input_state.get("lb_build", false)):
		return "cycle_blueprint"
	return ""


func _apply_radial_deadzone(v: Vector2, deadzone: float) -> Vector2:
	var mag: float = v.length()
	if mag <= deadzone:
		return Vector2.ZERO
	var scaled: float = clampf((mag - deadzone) / maxf(0.001, 1.0 - deadzone), 0.0, 1.0)
	return (v / mag) * scaled


func _extract_vec2(raw: Variant) -> Vector2:
	if raw is Vector2:
		return raw as Vector2
	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector2(float(d.get("x", 0.0)), float(d.get("y", 0.0)))
	return Vector2.ZERO
