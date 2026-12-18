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
	var freq: float = _resolve_frequency(_active_primitive, _active_channel)
	if _active_loop_mode == "once":
		_phase = minf(_phase + dt * freq, TAU)
	elif _active_loop_mode == "hold":
		_phase = minf(_phase + dt * freq, PI * 0.5)
	else:
		_phase = fmod(_phase + dt * freq, TAU * 64.0)

	var pose: Dictionary = _evaluate_pose(_active_primitive, _active_channel, _active_intensity, _phase)
	_last_pose = pose
	_apply_pose_to_target(pose)
	return pose.duplicate(true)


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
		"charge", "gallop", "startle":
			return 8.0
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
		_:
			return "additive"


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
