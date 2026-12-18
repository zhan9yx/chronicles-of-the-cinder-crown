class_name CreatureAnimator
extends Node

## 49-family procedural creature animator consuming Rust ActionVocabulary ActionCue JSON.
## Drives root motion plus head/neck, jaw, ears, limbs, tail, and wings across all
## 14 orthogonal ActionChannel layers so emergent primitives remain visually distinct
## instead of collapsing to generic walk or idle cycles.

const SUPPORTED_CHANNELS: Array = [
	"locomotion",
	"upper_body",
	"head_look",
	"jaw",
	"tail",
	"wing",
	"ear",
	"additive",
	"full_body",
	"posture",
	"social",
	"combat",
	"forage",
	"environment",
	"eye",
]

@export var auto_step: bool = true

var _target_root: Node3D = null
var _skeleton: Skeleton3D = null
var _bone_indices: Dictionary = {}
var _part_nodes: Dictionary = {}
var _base_root_pos: Vector3 = Vector3.ZERO
var _base_root_rot: Vector3 = Vector3.ZERO

var _active_primitive: String = "idle"
var _active_channel: String = "posture"
var _active_intensity: float = 0.35
var _active_loop_mode: String = "loop"
var _active_target_pos: Vector3 = Vector3.ZERO
var _has_target_pos: bool = false
var _variant_seed: int = 0
var _phase: float = 0.0
var _last_pose: Dictionary = {}
var _prev_pose: Dictionary = {}
var _blend_duration: float = 0.0
var _blend_elapsed: float = 0.0
var _eye_clock: float = 0.0
var _family_id: String = ""
var _ambient_light: float = 0.75
var _alertness: float = 0.20
var _last_eye_state: Dictionary = {}
var _bound_shader_materials: Array[ShaderMaterial] = []


func _process(delta: float) -> void:
	if auto_step and _target_root != null and is_instance_valid(_target_root):
		step_animation(delta)


func bind_target(target_root: Node3D) -> void:
	_target_root = target_root
	_skeleton = null
	_bone_indices.clear()
	_part_nodes.clear()
	if _target_root == null:
		return

	_base_root_pos = _target_root.position
	_base_root_rot = _target_root.rotation
	_skeleton = _find_skeleton(_target_root)
	if _skeleton != null:
		_cache_bone_indices(_skeleton)
	_cache_part_nodes(_target_root)
	_bound_shader_materials.clear()
	_cache_shader_materials(_target_root)


func set_creature_context(family_id: String, ambient_light: float = 0.75, alertness: float = 0.20) -> void:
	_family_id = family_id.strip_edges().to_lower()
	_ambient_light = clampf(ambient_light, 0.0, 1.0)
	_alertness = clampf(alertness, 0.0, 1.0)


func transition_to_cue(cue: Dictionary, blend_sec: float = 0.25) -> bool:
	if not _last_pose.is_empty():
		_prev_pose = _last_pose.duplicate(true)
		_blend_duration = clampf(blend_sec, 0.0, 1.5)
		_blend_elapsed = 0.0
	return apply_action_cue(cue)


func apply_action_cue_json(cue_json: String) -> bool:
	var parsed: Variant = JSON.parse_string(cue_json)
	if not (parsed is Dictionary):
		return false
	return apply_action_cue(parsed as Dictionary)


func apply_action_cue(cue: Dictionary) -> bool:
	var prim: String = str(cue.get("primitive", "idle")).strip_edges().to_lower()
	if prim.is_empty():
		prim = "idle"
	var chan: String = _normalize_channel(str(cue.get("channel", "posture")))
	var inten: float = clampf(float(cue.get("intensity", 0.65)), 0.05, 1.50)
	var lmode: String = str(cue.get("loop_mode", "loop")).strip_edges().to_lower()
	if lmode.is_empty():
		lmode = "loop"

	_active_primitive = prim
	_active_channel = chan
	_active_intensity = inten
	_active_loop_mode = lmode
	_variant_seed = int(cue.get("variant_seed", 0))
	_phase = float(posmod(_variant_seed, 31)) * 0.07

	var tpos_raw: Variant = cue.get("target_pos", null)
	if tpos_raw is Array:
		var arr: Array = tpos_raw as Array
		if arr.size() >= 3:
			_active_target_pos = Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
			_has_target_pos = true
		else:
			_has_target_pos = false
	elif tpos_raw is Vector3:
		_active_target_pos = tpos_raw as Vector3
		_has_target_pos = true
	else:
		_has_target_pos = false

	return true


func step_animation(delta: float) -> Dictionary:
	var dt: float = clampf(delta, 0.0, 0.1)
	_eye_clock += dt
	var freq: float = _resolve_frequency(_active_primitive, _active_channel)
	if _active_loop_mode == "once":
		_phase = minf(_phase + dt * freq, TAU)
	elif _active_loop_mode == "hold":
		_phase = minf(_phase + dt * freq, PI * 0.5)
	else:
		_phase = fmod(_phase + dt * freq, TAU * 64.0)

	var target_pose: Dictionary = _evaluate_pose(_active_primitive, _active_channel, _active_intensity, _phase)
	var pose: Dictionary = target_pose
	if _blend_duration > 0.001 and not _prev_pose.is_empty():
		_blend_elapsed = minf(_blend_elapsed + dt, _blend_duration)
		var alpha: float = clampf(_blend_elapsed / _blend_duration, 0.0, 1.0)
		var smooth: float = alpha * alpha * (3.0 - 2.0 * alpha)
		pose = _lerp_pose(_prev_pose, target_pose, smooth)
		if alpha >= 1.0:
			_blend_duration = 0.0
			_prev_pose.clear()

	_last_pose = pose
	_apply_pose_to_target(pose)
	_last_eye_state = _evaluate_eye_state(_family_id, _active_primitive, _ambient_light, _alertness, _eye_clock, _variant_seed)
	_apply_eye_state_to_materials(_last_eye_state)
	return pose.duplicate(true)


func get_eye_state() -> Dictionary:
	return _last_eye_state.duplicate(true)


func get_supported_channels() -> PackedStringArray:
	return SUPPORTED_CHANNELS.duplicate()


func get_active_cue() -> Dictionary:
	return {
		"primitive": _active_primitive,
		"channel": _active_channel,
		"intensity": _active_intensity,
		"loop_mode": _active_loop_mode,
		"phase": _phase,
		"has_target_pos": _has_target_pos,
		"target_pos": _active_target_pos,
	}


func get_last_pose() -> Dictionary:
	return _last_pose.duplicate(true)


func _evaluate_pose(prim: String, chan: String, inten: float, ph: float) -> Dictionary:
	var root_offset: Vector3 = Vector3.ZERO
	var root_euler: Vector3 = Vector3.ZERO
	var head_pitch: float = 0.0
	var head_yaw: float = 0.0
	var jaw_open: float = 0.0
	var tail_wag: float = 0.0
	var limb_stride: float = 0.0
	var wing_flap: float = 0.0
	var ear_twitch: float = 0.0

	var s: float = sin(ph)
	var c: float = cos(ph)
	var s2: float = sin(ph * 2.0)

	match prim:
		"forage", "root", "peck", "dig":
			root_offset = Vector3(0.0, -0.08 * inten, 0.03 * s * inten)
			root_euler = Vector3(0.24 * inten, 0.06 * s * inten, 0.0)
			head_pitch = (0.48 + 0.22 * absf(s2)) * inten
			head_yaw = 0.16 * s * inten
			jaw_open = 0.18 * maxf(0.0, s2) * inten
			limb_stride = 0.32 * s * inten
			tail_wag = 0.14 * s * inten
		"drink", "sip":
			root_offset = Vector3(0.0, -0.14 * inten, 0.0)
			root_euler = Vector3(0.32 * inten, 0.0, 0.0)
			head_pitch = (0.64 + 0.08 * s) * inten
			jaw_open = (0.14 + 0.12 * absf(s)) * inten
			tail_wag = 0.06 * s * inten
		"howl", "horn", "sound_alarm_howl":
			root_offset = Vector3(0.0, 0.07 * inten, 0.0)
			root_euler = Vector3(-0.22 * inten, 0.0, 0.0)
			head_pitch = (-0.68 - 0.10 * s) * inten
			jaw_open = (0.52 + 0.14 * absf(s)) * inten
			ear_twitch = -0.25 * inten
			tail_wag = -0.18 * inten
		"shake_water", "groom", "groom_shake_water", "shed":
			var shake: float = sin(ph * 4.5)
			root_offset = Vector3(0.02 * shake * inten, 0.02 * absf(s) * inten, 0.0)
			root_euler = Vector3(0.04 * inten, 0.14 * shake * inten, 0.36 * shake * inten)
			head_yaw = 0.42 * shake * inten
			tail_wag = 0.48 * shake * inten
			ear_twitch = 0.38 * shake * inten
		"quarrel", "refuse", "claim", "contest_food":
			root_offset = Vector3(0.0, 0.04 * absf(s) * inten, 0.08 * maxf(0.0, s) * inten)
			root_euler = Vector3(-0.10 * s * inten, 0.22 * c * inten, 0.08 * s * inten)
			head_pitch = -0.14 * inten
			head_yaw = 0.34 * s * inten
			jaw_open = 0.40 * maxf(0.0, s) * inten
			tail_wag = 0.36 * s2 * inten
			ear_twitch = -0.30 * inten
		"haul", "pull", "haul_cargo":
			root_offset = Vector3(0.0, -0.06 * inten + 0.03 * absf(s) * inten, 0.0)
			root_euler = Vector3(0.28 * inten, 0.0, 0.07 * s * inten)
			head_pitch = 0.22 * inten
			limb_stride = 0.58 * s * inten
			tail_wag = 0.08 * s * inten
		"charge", "gallop", "brace", "startle":
			root_offset = Vector3(0.0, 0.12 * absf(s) * inten, 0.14 * s * inten)
			root_euler = Vector3(0.18 * c * inten, 0.0, 0.06 * s * inten)
			head_pitch = -0.18 * inten
			jaw_open = 0.26 * inten
			limb_stride = 0.92 * s * inten
			tail_wag = 0.22 * c * inten
		"scan", "look", "sniff", "glance", "listen":
			root_offset = Vector3(0.0, 0.015 * s * inten, 0.0)
			head_pitch = (0.16 if prim == "sniff" else -0.05) * inten
			head_yaw = 0.46 * s * inten
			ear_twitch = 0.32 * absf(c) * inten
			tail_wag = 0.12 * s * inten
		"nod", "parley", "speak", "signal", "offer", "huddle":
			root_offset = Vector3(0.0, 0.02 * s * inten, 0.0)
			head_pitch = 0.26 * s * inten
			jaw_open = (0.28 * absf(s2) * inten) if prim == "speak" else 0.06 * inten
			tail_wag = 0.24 * s * inten
		"bask", "relax", "settle", "sit", "lie_down", "nest":
			root_offset = Vector3(0.0, -0.18 * inten, 0.0)
			root_euler = Vector3(0.04 * inten, 0.0, 0.03 * s * inten)
			head_pitch = 0.10 * inten
			tail_wag = 0.05 * s * inten
		"doze", "nod_off":
			root_offset = Vector3(0.0, -0.20 * inten + 0.008 * s * inten, 0.0)
			root_euler = Vector3(0.06 * inten, 0.0, 0.04 * s * inten)
			head_pitch = (0.36 + 0.18 * maxf(0.0, s)) * inten
			head_yaw = 0.06 * c * inten
			ear_twitch = -0.18 * inten
			tail_wag = 0.03 * s * inten
		"sleep", "deep_sleep":
			root_offset = Vector3(0.0, -0.28 * inten + 0.012 * s * inten, 0.0)
			root_euler = Vector3(0.10 * inten, 0.0, 0.22 * inten)
			head_pitch = 0.44 * inten
			ear_twitch = -0.28 * inten
			tail_wag = 0.02 * s * inten
		"dance", "celebrate_dance":
			root_offset = Vector3(0.05 * s * inten, 0.11 * absf(s2) * inten, 0.0)
			root_euler = Vector3(-0.06 * c * inten, 0.34 * s * inten, 0.16 * c * inten)
			head_pitch = -0.14 * absf(s2) * inten
			head_yaw = 0.28 * c * inten
			jaw_open = 0.24 * maxf(0.0, s2) * inten
			limb_stride = 0.52 * s2 * inten
			tail_wag = 0.44 * s2 * inten
			ear_twitch = 0.25 * absf(s) * inten
		"tantrum", "frustrated_stomp":
			var stomp: float = sin(ph * 3.0)
			root_offset = Vector3(0.03 * stomp * inten, 0.08 * absf(stomp) * inten, 0.04 * c * inten)
			root_euler = Vector3(0.16 * stomp * inten, 0.28 * s * inten, 0.18 * stomp * inten)
			head_pitch = -0.24 * inten
			head_yaw = 0.45 * stomp * inten
			jaw_open = 0.56 * absf(stomp) * inten
			limb_stride = 0.78 * stomp * inten
			ear_twitch = -0.36 * inten
			tail_wag = 0.52 * stomp * inten
		"flee_panic", "rout":
			var panic_wave: float = sin(ph * 2.5)
			root_offset = Vector3(0.04 * panic_wave * inten, 0.14 * absf(s) * inten, 0.18 * s * inten)
			root_euler = Vector3(0.24 * inten, 0.14 * panic_wave * inten, 0.12 * s * inten)
			head_pitch = -0.12 * inten
			head_yaw = 0.58 * s * inten
			jaw_open = 0.34 * absf(s) * inten
			limb_stride = 1.05 * s * inten
			ear_twitch = -0.40 * inten
			tail_wag = -0.28 * inten
		"hop", "trot", "drift", "turn":
			root_offset = Vector3(0.0, 0.14 * maxf(0.0, s) * inten, 0.0)
			root_euler = Vector3(0.08 * c * inten, 0.18 * s * inten if prim == "turn" else 0.0, 0.0)
			limb_stride = 0.65 * s * inten
			tail_wag = 0.18 * c * inten
		"fan", "preen":
			wing_flap = 0.62 * s * inten
			head_yaw = 0.22 * c * inten
		"coil":
			root_euler = Vector3(0.0, 0.20 * s * inten, 0.0)
			tail_wag = 0.72 * s * inten
		"draw_bow", "guard_shield":
			root_offset = Vector3(0.0, -0.05 * inten, -0.04 * inten)
			root_euler = Vector3(0.06 * inten, -0.28 * inten, 0.0)
			head_yaw = 0.26 * inten
			limb_stride = 0.18 * inten
		_:
			# Channel-aware breathing / subtle baseline for idle or custom primitives
			root_offset = Vector3(0.0, 0.02 * s * inten, 0.0)
			tail_wag = 0.10 * s * inten
			head_yaw = 0.06 * c * inten

	# Reinforce the active 14-channel axis so every channel leaves a measurable signature
	match chan:
		"locomotion":
			limb_stride = limb_stride if absf(limb_stride) > 0.05 else 0.55 * s * inten
		"upper_body":
			root_euler.x += 0.10 * s * inten
		"head_look":
			head_yaw += 0.20 * s * inten
		"jaw":
			jaw_open = maxf(jaw_open, 0.30 * absf(s) * inten)
		"tail":
			tail_wag += 0.35 * s * inten
		"wing":
			wing_flap += 0.45 * s * inten
		"ear":
			ear_twitch += 0.30 * s2 * inten
		"additive":
			root_euler.z += 0.12 * s2 * inten
		"full_body":
			root_offset.y += 0.05 * absf(s) * inten
		"posture":
			root_offset.y -= 0.04 * inten
		"social":
			head_pitch += 0.12 * s * inten
		"combat":
			root_euler.x -= 0.08 * inten
			limb_stride += 0.20 * c * inten
		"forage":
			head_pitch += 0.18 * inten
		"environment":
			root_euler.z += 0.05 * c * inten
		"eye":
			head_yaw += 0.08 * s * inten

	return {
		"primitive": prim,
		"channel": chan,
		"intensity": inten,
		"phase": ph,
		"root_offset": root_offset,
		"root_euler": root_euler,
		"head_pitch": head_pitch,
		"head_yaw": head_yaw,
		"jaw_open": jaw_open,
		"tail_wag": tail_wag,
		"limb_stride": limb_stride,
		"wing_flap": wing_flap,
		"ear_twitch": ear_twitch,
	}


func _apply_pose_to_target(pose: Dictionary) -> void:
	if _target_root == null or not is_instance_valid(_target_root):
		return

	var root_offset: Vector3 = pose["root_offset"] as Vector3
	var root_euler: Vector3 = pose["root_euler"] as Vector3
	_target_root.position = _base_root_pos + root_offset
	_target_root.rotation = _base_root_rot + root_euler

	var head_pitch: float = float(pose["head_pitch"])
	var head_yaw: float = float(pose["head_yaw"])
	var jaw_open: float = float(pose["jaw_open"])
	var tail_wag: float = float(pose["tail_wag"])
	var limb_stride: float = float(pose["limb_stride"])
	var wing_flap: float = float(pose["wing_flap"])
	var ear_twitch: float = float(pose["ear_twitch"])

	if _skeleton != null and is_instance_valid(_skeleton):
		_apply_bone_euler("neck_0", Vector3(head_pitch * 0.45, head_yaw * 0.4, 0.0))
		_apply_bone_euler("head", Vector3(head_pitch * 0.55, head_yaw * 0.6, 0.0))
		_apply_bone_euler("jaw", Vector3(jaw_open, 0.0, 0.0))
		_apply_bone_euler("ear_L", Vector3(ear_twitch, 0.0, ear_twitch * 0.5))
		_apply_bone_euler("ear_R", Vector3(ear_twitch, 0.0, -ear_twitch * 0.5))
		_apply_bone_euler("tail_0", Vector3(0.0, tail_wag * 0.6, 0.0))
		_apply_bone_euler("tail_1", Vector3(0.0, tail_wag * 0.8, 0.0))
		_apply_bone_euler("tail_2", Vector3(0.0, tail_wag, 0.0))
		_apply_bone_euler("leg_FL_upper", Vector3(limb_stride, 0.0, 0.0))
		_apply_bone_euler("leg_FR_upper", Vector3(-limb_stride, 0.0, 0.0))
		_apply_bone_euler("leg_BL_upper", Vector3(-limb_stride * 0.85, 0.0, 0.0))
		_apply_bone_euler("leg_BR_upper", Vector3(limb_stride * 0.85, 0.0, 0.0))
		_apply_bone_euler("wing_L", Vector3(0.0, 0.0, wing_flap))
		_apply_bone_euler("wing_R", Vector3(0.0, 0.0, -wing_flap))

	_apply_part_euler("head", Vector3(head_pitch, head_yaw, 0.0))
	_apply_part_euler("jaw", Vector3(jaw_open, 0.0, 0.0))
	_apply_part_euler("tail", Vector3(0.0, tail_wag, 0.0))
	_apply_part_euler("limb_fl", Vector3(limb_stride, 0.0, 0.0))
	_apply_part_euler("limb_fr", Vector3(-limb_stride, 0.0, 0.0))
	_apply_part_euler("limb_bl", Vector3(-limb_stride * 0.85, 0.0, 0.0))
	_apply_part_euler("limb_br", Vector3(limb_stride * 0.85, 0.0, 0.0))
	_apply_part_euler("wing_l", Vector3(0.0, 0.0, wing_flap))
	_apply_part_euler("wing_r", Vector3(0.0, 0.0, -wing_flap))


func _apply_bone_euler(bone_key: String, euler: Vector3) -> void:
	if not _bone_indices.has(bone_key):
		return
	var idx: int = int(_bone_indices[bone_key])
	if idx < 0 or _skeleton == null:
		return
	var rest: Transform3D = _skeleton.get_bone_rest(idx)
	var delta_q: Quaternion = Quaternion.from_euler(euler)
	_skeleton.set_bone_pose_rotation(idx, rest.basis.get_rotation_quaternion() * delta_q)


func _apply_part_euler(part_key: String, euler: Vector3) -> void:
	if not _part_nodes.has(part_key):
		return
	var part_obj: Variant = _part_nodes[part_key]
	if part_obj != null and is_instance_valid(part_obj) and part_obj is Node3D:
		(part_obj as Node3D).rotation = euler


func _resolve_frequency(prim: String, chan: String) -> float:
	match prim:
		"shake_water", "groom_shake_water", "shed":
			return 6.0
		"charge", "gallop", "startle", "flee_panic", "rout":
			return 8.5
		"tantrum", "frustrated_stomp":
			return 6.8
		"dance", "celebrate_dance":
			return 4.6
		"doze", "nod_off":
			return 1.1
		"sleep", "deep_sleep":
			return 0.75
		"howl", "horn", "sound_alarm_howl":
			return 2.2
		"drink", "sip", "bask", "relax", "idle":
			return 1.8
		"forage", "root", "peck", "dig":
			return 4.2
		"quarrel", "refuse", "claim":
			return 5.2
		"haul", "pull", "haul_cargo":
			return 3.4
		_:
			return 3.0 if chan != "locomotion" else 5.5


func _normalize_channel(raw_channel: String) -> String:
	var trimmed: String = raw_channel.strip_edges()
	if trimmed.is_empty():
		return "posture"
	var lower: String = trimmed.to_lower()
	if SUPPORTED_CHANNELS.has(lower):
		return lower
	match trimmed:
		"Locomotion":
			return "locomotion"
		"UpperBody":
			return "upper_body"
		"HeadLook":
			return "head_look"
		"Jaw":
			return "jaw"
		"Tail":
			return "tail"
		"Wing":
			return "wing"
		"Ear":
			return "ear"
		"Additive":
			return "additive"
		"FullBody":
			return "full_body"
		"Posture":
			return "posture"
		"Social":
			return "social"
		"Combat":
			return "combat"
		"Forage":
			return "forage"
		"Environment":
			return "environment"
		"Eye":
			return "eye"
		_:
			return "additive"


func _lerp_pose(a: Dictionary, b: Dictionary, w: float) -> Dictionary:
	var out: Dictionary = b.duplicate(true)
	out["root_offset"] = (a.get("root_offset", Vector3.ZERO) as Vector3).lerp(b.get("root_offset", Vector3.ZERO) as Vector3, w)
	out["root_euler"] = (a.get("root_euler", Vector3.ZERO) as Vector3).lerp(b.get("root_euler", Vector3.ZERO) as Vector3, w)
	for key: String in ["head_pitch", "head_yaw", "jaw_open", "tail_wag", "limb_stride", "wing_flap", "ear_twitch"]:
		out[key] = lerpf(float(a.get(key, 0.0)), float(b.get(key, 0.0)), w)
	return out


func _evaluate_eye_state(family_id: String, prim: String, ambient: float, alert: float, t: float, seed_val: int) -> Dictionary:
	var darkness: float = 1.0 - clampf(ambient, 0.0, 1.0)
	var nocturnal: bool = family_id.contains("cat") or family_id.contains("wolf") or family_id.contains("fox") or family_id.contains("werewolf") or family_id.contains("vampire") or family_id.contains("bat")
	var period: float = 3.4 + float(posmod(seed_val, 19)) * 0.1
	var phase_off: float = float(posmod(seed_val * 37, 255)) / 255.0 * period
	var cyc: float = fmod(t + phase_off, period)
	var natural_blink: float = 0.0
	if cyc < 0.07:
		natural_blink = cyc / 0.07
	elif cyc < 0.14:
		natural_blink = 1.0 - (cyc - 0.07) / 0.07

	var blink_closed: float = natural_blink
	var mood: String = "calm"
	var dilation: float = clampf((0.34 + 0.62 * darkness) if nocturnal else (0.38 + 0.42 * darkness), 0.24, 0.98)
	var tint: Color = Color(0.82, 0.86, 0.84, 1.0)
	var night_glow: float = 0.0

	if prim == "sleep" or prim == "deep_sleep":
		blink_closed = 1.0
		mood = "sleeping"
		dilation = 0.28
	elif prim == "doze" or prim == "nod_off":
		blink_closed = maxf(natural_blink, clampf(0.62 + 0.25 * absf(sin(t * 0.9)), 0.55, 0.92))
		mood = "drowsy"
		dilation *= 0.80
	elif prim == "tantrum" or prim == "roar" or prim == "quarrel" or prim.begins_with("attack") or prim == "charge":
		mood = "hostile_crimson"
		dilation = clampf(dilation + 0.18, 0.45, 0.98)
		tint = Color(0.96, 0.22, 0.14, 1.0)
		night_glow = 0.42 + 0.35 * darkness if (nocturnal or darkness > 0.55) else 0.18
	elif prim == "flee_panic" or prim == "rout" or prim == "startle":
		mood = "fear_constricted"
		dilation = 0.24
		tint = Color(0.92, 0.86, 0.52, 1.0)
		night_glow = 0.08 * darkness
	elif darkness > 0.60:
		mood = "nocturnal"
		if family_id.contains("vampire") or family_id.contains("werewolf"):
			tint = Color(0.94, 0.24, 0.18, 1.0)
		elif nocturnal:
			tint = Color(0.92, 0.76, 0.28, 1.0)
		night_glow = 0.55 * clampf((darkness - 0.50) * 2.0, 0.0, 1.0) if nocturnal else 0.10 * darkness
	elif alert > 0.65:
		mood = "alert"
		tint = Color(0.95, 0.72, 0.24, 1.0)
		night_glow = 0.08

	var open_factor: float = clampf(1.0 - blink_closed, 0.0, 1.0)
	return {
		"mood": mood,
		"blink_closed": blink_closed,
		"pupil_dilation": dilation,
		"iris_tint": tint,
		"catchlight_gain": 0.92 * open_factor,
		"night_glow": night_glow * open_factor,
	}


func _cache_shader_materials(node: Node) -> void:
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.material_override is ShaderMaterial:
			_bound_shader_materials.append(mi.material_override as ShaderMaterial)
		if mi.mesh != null:
			for s_idx: int in range(mi.mesh.get_surface_count()):
				var sm: Material = mi.get_active_material(s_idx)
				if sm is ShaderMaterial and not _bound_shader_materials.has(sm):
					_bound_shader_materials.append(sm as ShaderMaterial)
	for child: Node in node.get_children():
		_cache_shader_materials(child)


func _apply_eye_state_to_materials(eye_state: Dictionary) -> void:
	if _bound_shader_materials.is_empty():
		return
	var blink: float = float(eye_state.get("blink_closed", 0.0))
	var dilation: float = float(eye_state.get("pupil_dilation", 0.5))
	var tint: Color = eye_state.get("iris_tint", Color(0.85, 0.88, 0.86, 1.0)) as Color
	var glow: float = float(eye_state.get("night_glow", 0.0))
	var catchlight: float = float(eye_state.get("catchlight_gain", 0.92))
	for sm: ShaderMaterial in _bound_shader_materials:
		if sm != null and is_instance_valid(sm):
			sm.set_shader_parameter("eye_blink_closed", blink)
			sm.set_shader_parameter("eye_pupil_dilation", dilation)
			sm.set_shader_parameter("eye_tint_color", tint)
			sm.set_shader_parameter("eye_night_glow", glow)
			sm.set_shader_parameter("eye_catchlight_gain", catchlight)


func _find_skeleton(node: Node) -> Skeleton3D:
	if node is Skeleton3D:
		return node as Skeleton3D
	for child: Node in node.get_children():
		var found: Skeleton3D = _find_skeleton(child)
		if found != null:
			return found
	return null


func _cache_bone_indices(skel: Skeleton3D) -> void:
	var tracked: PackedStringArray = PackedStringArray([
		"pelvis",
		"torso",
		"neck_0",
		"head",
		"jaw",
		"ear_L",
		"ear_R",
		"tail_0",
		"tail_1",
		"tail_2",
		"leg_FL_upper",
		"leg_FR_upper",
		"leg_BL_upper",
		"leg_BR_upper",
		"wing_L",
		"wing_R",
	])
	for bname: String in tracked:
		var idx: int = skel.find_bone(bname)
		if idx >= 0:
			_bone_indices[bname] = idx


func _cache_part_nodes(node: Node) -> void:
	for child: Node in node.get_children():
		if child is Node3D:
			var lname: String = child.name.to_lower()
			if lname == "head" or lname.ends_with("_head"):
				_part_nodes["head"] = child
			elif lname == "jaw":
				_part_nodes["jaw"] = child
			elif lname == "tail" or lname.begins_with("tail"):
				_part_nodes["tail"] = child
			elif lname == "limbfl" or lname == "limb_fl":
				_part_nodes["limb_fl"] = child
			elif lname == "limbfr" or lname == "limb_fr":
				_part_nodes["limb_fr"] = child
			elif lname == "limbbl" or lname == "limb_bl":
				_part_nodes["limb_bl"] = child
			elif lname == "limbbr" or lname == "limb_br":
				_part_nodes["limb_br"] = child
			elif lname == "wingl" or lname == "wing_l":
				_part_nodes["wing_l"] = child
			elif lname == "wingr" or lname == "wing_r":
				_part_nodes["wing_r"] = child
		_cache_part_nodes(child)
