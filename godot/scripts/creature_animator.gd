class_name CreatureAnimator
extends Node

## 49-family, 17-clade procedural creature animator consuming Rust ActionVocabulary ActionCue JSON.
## Features:
## - Archetype-aware full skeleton discovery (pelvis, torso, chest, spine_0..N, segment_0..N,
##   neck_0..N, head, jaw/beak_lower, ear_L/R, arm_L/R_upper/lower, leg_L/R & FL/FR/BL/BR &
##   arachnid leg_L/R_1..4, paw/hoof/foot distal bones, 4-segment wings, tail_0..N, core, shell).
## - Anatomical polarity inference on bind_target() from Skeleton3D rest transforms + archetype:
##   human knee (+X) vs avian/digitigrade intertarsal (-X), forward-only elbow flexion (-X),
##   zero stance/swing knee inversion.
## - Zero idle leg jitter: pelvis steady in grounded idle; slow height-scaled breathing
##   (0.28-0.55 Hz) placed strictly on unloaded torso/chest, neck, head, tail, ears, wings.
## - Height-normalized root offsets and mass-scaled attack tempo (zero underground sink).
## - Full repertoire: all 45 ActivityMatrix primitives (0 generic-fallback leaks), real bird
##   preen distinct from fan/idle, all 25 clade life/social cues, and all 16 morphological
##   AttackStyle curves with active leg drive on attack_charge.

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

const ACTIVITY_MATRIX_PRIMITIVES: Array = [
	"bask",
	"brace",
	"check",
	"chew",
	"claim",
	"coil",
	"dig",
	"draw_bow",
	"drift",
	"fan",
	"glance",
	"groom",
	"guard_shield",
	"hang",
	"hop",
	"horn",
	"huddle",
	"listen",
	"look",
	"nest",
	"nod",
	"offer",
	"parley",
	"peck",
	"preen",
	"pull",
	"refuse",
	"relax",
	"root",
	"ruminate",
	"scan",
	"scratch",
	"settle",
	"shed",
	"signal",
	"sip",
	"sniff",
	"speak",
	"startle",
	"trot",
	"turn",
	"unload",
	"wake",
	"weave",
	"yield",
]

const CLADE_LIFE_CUES: Array = [
	"preen",
	"play_bow",
	"hiss_arch_back",
	"rooster_crow",
	"pack_howl",
	"ruminate_cud",
	"snout_root_soil",
	"dust_bathe",
	"bipedal_stand_roar",
	"antler_display",
	"throat_sac_croak",
	"web_weave",
	"bone_rattle_idle",
	"bicker_quarrel",
	"cackle_taunt",
	"chest_beat_roar",
	"tail_swish",
	"sun_bask",
	"paw_lick_groom",
	"hoof_paw_ground",
	"doze",
	"sleep",
	"dance",
	"tantrum",
	"flee_panic",
]

const ATTACK_STYLES: Array = [
	"antler_gore",
	"horn_butt",
	"hoof_kick",
	"bear_maul",
	"canid_lunge_bite",
	"feline_pounce_rake",
	"tusk_gore",
	"beak_peck_spur",
	"raptor_talon_dive",
	"spider_fang_stab",
	"tongue_snap",
	"slime_body_slam",
	"tail_whip",
	"club_overhead",
	"nimble_stab",
	"shield_bash",
]

@export var auto_step: bool = true

var _target_root: Node3D = null
var _skeleton: Skeleton3D = null
var _bone_indices: Dictionary = {}
var _part_nodes: Dictionary = {}
var _base_root_pos: Vector3 = Vector3.ZERO
var _base_root_rot: Vector3 = Vector3.ZERO

# Full archetype-aware skeleton groups discovered dynamically in bind_target().
var _pelvis_bone: String = ""
var _torso_bones: PackedStringArray = PackedStringArray()
var _spine_bones: PackedStringArray = PackedStringArray()
var _segment_bones: PackedStringArray = PackedStringArray()
var _neck_bones: PackedStringArray = PackedStringArray()
var _head_bone: String = ""
var _jaw_bones: PackedStringArray = PackedStringArray()
var _ear_bones: Dictionary = {}
var _arm_chains: Dictionary = {}
var _leg_chains: Dictionary = {}
var _wing_chains: Dictionary = {}
var _tail_bones: PackedStringArray = PackedStringArray()
var _core_bones: PackedStringArray = PackedStringArray()
var _shell_bones: PackedStringArray = PackedStringArray()
var _leg_bend_signs: Dictionary = {}
var _applied_bone_eulers: Dictionary = {}

# Morphological & clade runtime context.
var _family_id: String = ""
var _archetype: String = "quadruped"
var _attack_style: String = "canid_lunge_bite"
var _wing_bind: String = "spread"
var _body_height_m: float = 1.0
var _body_length_m: float = 1.2
var _has_explicit_dimensions: bool = false
var _mass_scale: float = 1.05
var _breath_hz: float = 0.42

var _active_primitive: String = "idle"
var _active_channel: String = "posture"
var _active_intensity: float = 0.35
var _active_loop_mode: String = "loop"
var _active_target_pos: Vector3 = Vector3.ZERO
var _has_target_pos: bool = false
var _variant_seed: int = 0
var _phase: float = 0.0
var _action_elapsed: float = 0.0
var _used_generic_fallback: bool = false
var _last_pose: Dictionary = {}
var _prev_pose: Dictionary = {}
var _blend_duration: float = 0.0
var _blend_elapsed: float = 0.0
var _eye_clock: float = 0.0
var _ambient_light: float = 0.75
var _alertness: float = 0.20
var _last_eye_state: Dictionary = {}
var _bound_shader_materials: Array[ShaderMaterial] = []

# Runtime data/motion_library/** hook (populated automatically when Wave 7 JSON lands).
var _motion_library_loaded: bool = false
var _motion_library_source: String = "builtin"
var _motion_library_templates: Dictionary = {}
var _motion_library_taxonomy: Dictionary = {}
var _motion_library_rom: Dictionary = {}
var _motion_library_archetypes: Dictionary = {}


func load_motion_library(base_dir: String = "res://data/motion_library") -> Dictionary:
	_motion_library_loaded = false
	_motion_library_source = "builtin"
	_motion_library_templates.clear()
	_motion_library_taxonomy.clear()
	_motion_library_rom.clear()
	_motion_library_archetypes.clear()

	var candidates: Array[String] = [base_dir, "res://../data/motion_library"]
	var chosen: String = ""
	for cand: String in candidates:
		var clean: String = cand.trim_suffix("/")
		if FileAccess.file_exists(clean + "/templates_72.json") or FileAccess.file_exists(clean + "/taxonomy_4d.json"):
			chosen = clean
			break
	if chosen.is_empty():
		return get_motion_library_info()

	_motion_library_templates = _read_json_dict(chosen + "/templates_72.json")
	_motion_library_taxonomy = _read_json_dict(chosen + "/taxonomy_4d.json")
	_motion_library_rom = _read_json_dict(chosen + "/rom_limits.json")
	_motion_library_archetypes = _read_json_dict(chosen + "/archetypes.json")
	_motion_library_loaded = not (_motion_library_templates.is_empty() and _motion_library_taxonomy.is_empty())
	_motion_library_source = chosen if _motion_library_loaded else "builtin"
	return get_motion_library_info()


func set_motion_library_data(data: Dictionary) -> Dictionary:
	_motion_library_templates = (data.get("templates", {}) as Dictionary).duplicate(true) if data.get("templates", null) is Dictionary else {}
	_motion_library_taxonomy = (data.get("taxonomy", {}) as Dictionary).duplicate(true) if data.get("taxonomy", null) is Dictionary else {}
	_motion_library_rom = (data.get("rom", {}) as Dictionary).duplicate(true) if data.get("rom", null) is Dictionary else {}
	_motion_library_archetypes = (data.get("archetypes", {}) as Dictionary).duplicate(true) if data.get("archetypes", null) is Dictionary else {}
	_motion_library_loaded = not (_motion_library_templates.is_empty() and _motion_library_taxonomy.is_empty())
	_motion_library_source = str(data.get("source", "injected")) if _motion_library_loaded else "builtin"
	return get_motion_library_info()


func has_motion_library_template(template_id: String) -> bool:
	return _motion_library_templates.has(template_id.strip_edges().to_lower())


func get_motion_library_info() -> Dictionary:
	return {
		"loaded": _motion_library_loaded,
		"source": _motion_library_source,
		"template_count": _motion_library_templates.size(),
		"taxonomy_keys": _motion_library_taxonomy.size(),
		"rom_keys": _motion_library_rom.size(),
		"archetype_count": _motion_library_archetypes.size(),
	}


func _read_json_dict(file_path: String) -> Dictionary:
	if not FileAccess.file_exists(file_path):
		return {}
	var txt: String = FileAccess.get_file_as_string(file_path)
	if txt.is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(txt)
	return parsed as Dictionary if parsed is Dictionary else {}


func _process(delta: float) -> void:
	if auto_step and _target_root != null and is_instance_valid(_target_root):
		step_animation(delta)


func bind_target(target_root: Node3D) -> void:
	_target_root = target_root
	_skeleton = null
	_bone_indices.clear()
	_part_nodes.clear()
	_clear_skeleton_groups()
	_applied_bone_eulers.clear()
	_has_explicit_dimensions = false
	if _target_root == null:
		return

	_base_root_pos = _target_root.position
	_base_root_rot = _target_root.rotation

	if _target_root.has_meta("archetype"):
		_archetype = str(_target_root.get_meta("archetype")).strip_edges().to_lower()
	if _target_root.has_meta("family_id"):
		_family_id = str(_target_root.get_meta("family_id")).strip_edges().to_lower()
	if _target_root.has_meta("attack_style"):
		_attack_style = str(_target_root.get_meta("attack_style")).strip_edges().to_lower()
	if _target_root.has_meta("wing_bind"):
		_wing_bind = str(_target_root.get_meta("wing_bind")).strip_edges().to_lower()

	_skeleton = _find_skeleton(_target_root)
	if _skeleton != null:
		_discover_skeleton(_skeleton)
	_cache_part_nodes(_target_root)
	_measure_body_dimensions(_target_root)
	_infer_all_leg_bend_signs()
	_recompute_mass_scale()

	_bound_shader_materials.clear()
	_cache_shader_materials(_target_root)


func set_creature_context(family_id: String, ambient_light: float = 0.75, alertness: float = 0.20) -> void:
	_family_id = family_id.strip_edges().to_lower()
	_ambient_light = clampf(ambient_light, 0.0, 1.0)
	_alertness = clampf(alertness, 0.0, 1.0)
	var defaults: Dictionary = _resolve_family_defaults(_family_id)
	_archetype = str(defaults["archetype"])
	_attack_style = str(defaults["attack_style"])
	if not _has_explicit_dimensions and (_skeleton == null or _skeleton.get_bone_count() < 3):
		_body_height_m = float(defaults["height_m"])
		_body_length_m = float(defaults["length_m"])
	_infer_all_leg_bend_signs()
	_recompute_mass_scale()


func set_archetype_context(
	archetype: String,
	attack_style: String = "",
	body_height_m: float = 0.0,
	body_length_m: float = 0.0,
	wing_bind: String = ""
) -> void:
	if not archetype.strip_edges().is_empty():
		_archetype = archetype.strip_edges().to_lower()
	if not attack_style.strip_edges().is_empty():
		_attack_style = attack_style.strip_edges().to_lower()
	if body_height_m > 0.0:
		_body_height_m = maxf(0.08, body_height_m)
		_has_explicit_dimensions = true
	if body_length_m > 0.0:
		_body_length_m = maxf(0.08, body_length_m)
		_has_explicit_dimensions = true
	if not wing_bind.strip_edges().is_empty():
		_wing_bind = wing_bind.strip_edges().to_lower()
	_infer_all_leg_bend_signs()
	_recompute_mass_scale()


func set_leg_bend_sign(leg_id: String, bend_sign: float) -> void:
	var s: float = 1.0 if bend_sign >= 0.0 else -1.0
	_leg_bend_signs[leg_id] = s
	if _leg_chains.has(leg_id):
		var chain: Dictionary = _leg_chains[leg_id] as Dictionary
		chain["bend_sign"] = s


func get_leg_bend_sign(leg_id: String) -> float:
	if _leg_bend_signs.has(leg_id):
		return float(_leg_bend_signs[leg_id])
	return _infer_leg_bend_sign_fallback(leg_id)


func get_bone_applied_euler(bone_name: String) -> Vector3:
	if _applied_bone_eulers.has(bone_name):
		return _applied_bone_eulers[bone_name] as Vector3
	return Vector3.ZERO


func get_discovered_bones() -> PackedStringArray:
	var out := PackedStringArray()
	for k: Variant in _bone_indices.keys():
		out.append(str(k))
	out.sort()
	return out


func get_body_dimensions() -> Dictionary:
	return {
		"body_height_m": _body_height_m,
		"body_length_m": _body_length_m,
		"mass_scale": _mass_scale,
		"breath_hz": _breath_hz,
		"archetype": _archetype,
		"attack_style": _attack_style,
		"wing_bind": _wing_bind,
	}


func get_attack_timing(style_override: String = "") -> Dictionary:
	var style: String = style_override.strip_edges().to_lower()
	if style.is_empty():
		style = _attack_style
	var kin: Dictionary = _attack_style_kinematics(style)
	var windup_sec: float = clampf(float(kin["windup"]) * _mass_scale, 0.14, 1.85)
	var strike_sec: float = clampf(float(kin["strike"]) * pow(_mass_scale, 0.65), 0.09, 0.70)
	var recovery_sec: float = clampf(float(kin["recovery"]) * _mass_scale, 0.18, 1.80)
	var lunge_m: float = clampf(float(kin["lunge_frac"]) * _body_length_m, 0.02, 2.40)
	var drop_m: float = clampf(float(kin["drop_frac"]) * _body_height_m, 0.0, 0.14 * _body_height_m)
	return {
		"attack_style": style,
		"mass_scale": _mass_scale,
		"windup_sec": windup_sec,
		"strike_sec": strike_sec,
		"recovery_sec": recovery_sec,
		"total_sec": windup_sec + strike_sec + recovery_sec,
		"lunge_m": lunge_m,
		"max_drop_m": drop_m,
	}


func used_generic_fallback() -> bool:
	return _used_generic_fallback


func has_explicit_primitive(prim: String) -> bool:
	var p: String = prim.strip_edges().to_lower()
	if ACTIVITY_MATRIX_PRIMITIVES.has(p) or CLADE_LIFE_CUES.has(p):
		return true
	if p == "idle" or p == "walk" or p == "run" or p == "prowl" or p == "backstep":
		return true
	if p == "trot" or p == "gallop" or p == "crouch" or p == "sit" or p == "lie_down":
		return true
	if p == "swim" or p == "dive" or p == "surface" or p == "bank":
		return true
	if p == "takeoff" or p == "fly_flap" or p == "fly_glide" or p == "land" or p == "fly":
		return true
	if p == "roar" or p == "graze" or p == "hit_flinch" or p == "stagger" or p == "death":
		return true
	if p == "attack" or p.begins_with("attack_") or ATTACK_STYLES.has(p):
		return true
	if p in [
		"forage", "drink", "howl", "sound_alarm_howl", "shake_water", "groom_shake_water",
		"quarrel", "contest_food", "haul", "haul_cargo", "charge", "nod_off", "deep_sleep",
		"celebrate_dance", "frustrated_stomp", "rout",
		"wing_mantle", "smoke_exhale", "neck_coil_intimidate", "tail_lash", "roost_fold",
		"grazing_alert", "stotting_flee", "core_hum_idle", "hydraulic_brace", "gear_vent_steam",
		"root_anchor_sway", "spore_shriek_pulse", "fin_hover_idle", "tail_burst_dart",
		"lateral_scuttle", "pincer_wave_threat", "upright_sniff_alert",
	]:
		return true
	if _motion_library_templates.has(p):
		return true
	return false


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
	_action_elapsed = 0.0
	_used_generic_fallback = false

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
	_action_elapsed += dt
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
	var h: float = _body_height_m
	var l: float = _body_length_m
	var root_offset: Vector3 = Vector3.ZERO
	var root_euler: Vector3 = Vector3.ZERO
	var torso_euler: Vector3 = Vector3.ZERO
	var spine_wave: float = 0.0
	var head_pitch: float = 0.0
	var head_yaw: float = 0.0
	var head_roll: float = 0.0
	var jaw_open: float = 0.0
	var jaw_lateral: float = 0.0
	var tail_wag: float = 0.0
	var tail_pitch: float = 0.0
	var limb_stride: float = 0.0
	var leg_knee_flex: float = 0.0
	var leg_splay: float = 0.0
	var arm_swing: float = 0.0
	var arm_raise_l: float = 0.0
	var arm_raise_r: float = 0.0
	var elbow_flex_l: float = -0.18
	var elbow_flex_r: float = -0.18
	var wing_flap: float = 0.0
	var wing_asym_l: float = 0.0
	var wing_asym_r: float = 0.0
	var wing_unfold: float = 0.0
	var wing_ruffle: float = 0.0
	var ear_twitch: float = 0.0
	var shell_pulse: float = 0.0
	var core_bob: float = 0.0
	var grounded_legs_locked: bool = false
	var is_attack_clip: bool = false

	var s: float = sin(ph)
	var c: float = cos(ph)
	var s2: float = sin(ph * 2.0)
	var breath_wave: float = sin(_eye_clock * TAU * _breath_hz + float(posmod(_variant_seed, 29)) * 0.21)

	_used_generic_fallback = false

	# Dispatch morphological attack styles & generic attack
	if prim == "attack" or prim.begins_with("attack_") or ATTACK_STYLES.has(prim):
		is_attack_clip = true
		var atk: Dictionary = _evaluate_attack_pose(prim, inten, ph)
		root_offset = atk["root_offset"] as Vector3
		root_euler = atk["root_euler"] as Vector3
		torso_euler = atk["torso_euler"] as Vector3
		head_pitch = float(atk["head_pitch"])
		head_yaw = float(atk["head_yaw"])
		jaw_open = float(atk["jaw_open"])
		tail_wag = float(atk["tail_wag"])
		limb_stride = float(atk["limb_stride"])
		leg_knee_flex = float(atk["leg_knee_flex"])
		arm_raise_l = float(atk["arm_raise_l"])
		arm_raise_r = float(atk["arm_raise_r"])
		elbow_flex_l = float(atk["elbow_flex_l"])
		elbow_flex_r = float(atk["elbow_flex_r"])
		wing_flap = float(atk["wing_flap"])
		wing_unfold = float(atk["wing_unfold"])
		ear_twitch = float(atk["ear_twitch"])
		core_bob = float(atk["core_bob"])
	else:
		match prim:
			"idle":
				# ZERO IDLE LEG JITTER: pelvis stays planted & steady; slow height-scaled
				# breathing goes strictly onto unloaded torso/chest, neck, head, tail, ears, wings.
				grounded_legs_locked = not _is_floating_or_aquatic()
				if _is_floating_or_aquatic():
					core_bob = 0.045 * h * breath_wave
					root_offset = Vector3(0.0, core_bob, 0.0)
					spine_wave = 0.08 * breath_wave
				torso_euler = Vector3(0.028 * breath_wave, 0.015 * sin(_eye_clock * 0.6), 0.012 * breath_wave)
				head_pitch = 0.032 * breath_wave
				head_yaw = 0.065 * sin(_eye_clock * 0.55 + float(posmod(_variant_seed, 17)) * 0.3)
				tail_wag = 0.08 * sin(_eye_clock * 1.1)
				ear_twitch = 0.06 * pow(maxf(0.0, sin(_eye_clock * 1.4)), 4.0)
				wing_flap = 0.035 * breath_wave
				elbow_flex_l = -0.14
				elbow_flex_r = -0.14
			"walk":
				# Steady alternating stride with lateral COM shift & double-peak knee drive
				root_offset = Vector3(0.032 * h * s * inten, 0.022 * h * absf(s) * inten, 0.0)
				root_euler = Vector3(0.03 * inten, 0.05 * s * inten, -0.035 * s * inten)
				torso_euler = Vector3(0.04 * inten, -0.09 * s * inten, 0.03 * s * inten)
				limb_stride = 0.50 * s * inten
				leg_knee_flex = 0.62 * inten
				arm_swing = -0.44 * s * inten
				elbow_flex_l = -0.28 * inten
				elbow_flex_r = -0.28 * inten
				head_pitch = 0.02 * inten
				tail_wag = 0.16 * c * inten
				spine_wave = 0.12 * s * inten
			"trot":
				# Brisk bouncy diagonal 2-beat cadence with proud upright head & tucked forelimbs
				var bounce: float = absf(s2)
				root_offset = Vector3(0.0, 0.055 * h * bounce * inten, 0.02 * l * c * inten)
				root_euler = Vector3(-0.04 * inten, 0.0, 0.02 * c * inten)
				torso_euler = Vector3(-0.08 * inten, 0.04 * c * inten, 0.02 * s2 * inten)
				limb_stride = 0.62 * c * inten
				leg_knee_flex = 0.92 * inten
				arm_raise_l = -0.34 * inten
				arm_raise_r = -0.34 * inten
				arm_swing = -0.32 * c * inten
				elbow_flex_l = -0.86 * inten
				elbow_flex_r = -0.86 * inten
				head_pitch = (-0.26 - 0.06 * bounce) * inten
				tail_pitch = 0.34 * inten
				tail_wag = 0.12 * s2 * inten
				ear_twitch = 0.18 * inten
			"prowl":
				# Deep stealth predator crouch: slow slinking rib wave, pinned ears, stretched low head
				root_offset = Vector3(0.02 * l * c * inten, -0.14 * h * inten, 0.0)
				root_euler = Vector3(0.16 * inten, 0.10 * s * inten, 0.06 * c * inten)
				torso_euler = Vector3(0.22 * inten, 0.24 * s * inten, -0.08 * c * inten)
				limb_stride = 0.36 * s * inten
				leg_knee_flex = 1.05 * inten
				leg_splay = 0.26 * inten
				arm_raise_l = (-0.42 + 0.18 * s) * inten
				arm_raise_r = (-0.42 - 0.18 * s) * inten
				elbow_flex_l = -0.74 * inten
				elbow_flex_r = -0.74 * inten
				head_pitch = 0.34 * inten
				head_yaw = -0.16 * s * inten
				ear_twitch = -0.44 * inten
				tail_pitch = -0.36 * inten
				tail_wag = 0.26 * sin(ph * 1.5) * inten
				spine_wave = 0.36 * c * inten
			"backstep":
				# Defensive retreating gait: REVERSED leg drive, lean back, raised guard arms
				root_offset = Vector3(0.0, 0.018 * h * absf(s) * inten, -0.06 * l * absf(s) * inten)
				root_euler = Vector3(-0.16 * inten, -0.08 * c * inten, 0.04 * s * inten)
				torso_euler = Vector3(-0.24 * inten, 0.14 * c * inten, 0.0)
				limb_stride = -0.48 * s * inten
				leg_knee_flex = 0.68 * inten
				arm_raise_l = -0.84 * inten
				arm_raise_r = -0.68 * inten
				elbow_flex_l = -1.14 * inten
				elbow_flex_r = -1.02 * inten
				head_pitch = 0.18 * inten
				head_yaw = 0.12 * s * inten
				tail_pitch = -0.22 * inten
			"run":
				# Athletic forward sprint with strong alternating counter-arm pump
				root_offset = Vector3(0.025 * h * s * inten, 0.065 * h * absf(s) * inten, 0.04 * l * absf(s) * inten)
				root_euler = Vector3(0.14 * inten, 0.08 * s * inten, 0.04 * c * inten)
				torso_euler = Vector3(0.16 * inten, -0.16 * s * inten, 0.05 * s * inten)
				limb_stride = 0.84 * s * inten
				leg_knee_flex = 1.08 * inten
				arm_swing = -0.92 * s * inten
				elbow_flex_l = -1.04 * inten
				elbow_flex_r = -1.04 * inten
				head_pitch = -0.06 * inten
				tail_wag = 0.16 * c * inten
				spine_wave = 0.18 * s * inten
			"gallop":
				# Bounding quadruped/suspension stride with dramatic spine flexion-extension pitch wave
				var bound_arc: float = maxf(0.0, s)
				root_offset = Vector3(0.0, 0.14 * h * bound_arc * inten, 0.08 * l * c * inten)
				root_euler = Vector3(0.32 * c * inten, 0.0, 0.0)
				torso_euler = Vector3(-0.28 * s * inten, 0.0, 0.0)
				limb_stride = 0.96 * c * inten
				leg_knee_flex = (0.45 + 0.72 * bound_arc) * inten
				arm_raise_l = -0.58 * c * inten
				arm_raise_r = -0.58 * c * inten
				elbow_flex_l = -0.62 * inten
				elbow_flex_r = -0.62 * inten
				head_pitch = (-0.22 * c - 0.10) * inten
				tail_pitch = 0.44 * inten
				tail_wag = -0.34 * c * inten
				spine_wave = 0.34 * c * inten
			"charge":
				# Lowered battering-ram head, wide braced stride, roaring forward Z thrust
				root_offset = Vector3(0.0, -0.04 * h * inten + 0.03 * h * absf(s2) * inten, 0.12 * l * inten)
				root_euler = Vector3(0.24 * inten, 0.0, 0.06 * s * inten)
				torso_euler = Vector3(0.38 * inten, 0.08 * s * inten, 0.04 * c * inten)
				limb_stride = 0.88 * s2 * inten
				leg_knee_flex = 0.82 * inten
				leg_splay = 0.30 * inten
				arm_raise_l = -0.26 * inten
				arm_raise_r = 0.32 * inten
				elbow_flex_l = -0.92 * inten
				elbow_flex_r = -0.45 * inten
				head_pitch = 0.58 * inten
				jaw_open = 0.56 * inten
				ear_twitch = -0.46 * inten
				tail_pitch = 0.20 * inten
			"preen":
				# Real bird preen: asymmetric single-wing lift + unfold, neck/head turned down &
				# back toward lifted wing, delicate rapid beak nibbling + feather ruffle.
				grounded_legs_locked = true
				var preen_side: float = -1.0 if posmod(_variant_seed, 2) == 0 else 1.0
				var nibble: float = absf(sin(ph * 4.2))
				var ruffle: float = sin(ph * 6.0) * 0.14 * inten
				torso_euler = Vector3(0.08 * inten, preen_side * 0.14 * inten, -preen_side * 0.09 * inten)
				head_pitch = (0.46 + 0.12 * nibble) * inten
				head_yaw = preen_side * (0.76 + 0.14 * s) * inten
				head_roll = -preen_side * 0.28 * inten
				jaw_open = (0.12 + 0.16 * nibble) * inten
				if preen_side < 0.0:
					wing_asym_l = (0.58 + 0.12 * s) * inten
					wing_asym_r = 0.06 * inten
				else:
					wing_asym_r = (0.58 + 0.12 * s) * inten
					wing_asym_l = 0.06 * inten
				wing_unfold = 0.42 * inten
				wing_ruffle = ruffle
				tail_wag = -preen_side * 0.16 * inten
			"fan":
				# Symmetrical threat/display wing spread (distinct from asymmetric preen!)
				grounded_legs_locked = true
				torso_euler = Vector3(-0.18 * inten, 0.0, 0.03 * s * inten)
				head_pitch = -0.26 * inten
				head_yaw = 0.10 * s * inten
				jaw_open = 0.28 * inten
				wing_flap = (0.82 + 0.22 * s) * inten
				wing_unfold = 0.92 * inten
				tail_pitch = 0.34 * inten
			"wing_mantle":
				# Regal dragon intimidating arched-wing mantle (grounded, proud, zero clownish bounce)
				grounded_legs_locked = true
				var swell: float = 0.5 + 0.5 * s
				torso_euler = Vector3((-0.24 - 0.06 * swell) * inten, 0.08 * c * inten, 0.0)
				head_pitch = (-0.28 + 0.06 * c) * inten
				head_yaw = 0.20 * s * inten
				jaw_open = 0.22 * swell * inten
				wing_flap = (0.64 + 0.16 * swell) * inten
				wing_unfold = 1.0 * inten
				tail_pitch = 0.36 * inten
				tail_wag = 0.22 * c * inten
			"smoke_exhale":
				# Regal dragon deliberate nostril smoke exhale (inhale swell -> composed slow release)
				grounded_legs_locked = true
				var inhale: float = maxf(0.0, s)
				var exhale: float = maxf(0.0, -s)
				torso_euler = Vector3((-0.14 * inhale + 0.10 * exhale) * inten, 0.0, 0.0)
				head_pitch = (-0.22 * inhale + 0.18 * exhale) * inten
				head_yaw = 0.08 * c * inten
				jaw_open = 0.18 * exhale * inten
				shell_pulse = 0.22 * inhale * inten
				tail_wag = 0.08 * c * inten
			"neck_coil_intimidate":
				grounded_legs_locked = true
				torso_euler = Vector3(-0.16 * inten, 0.24 * s * inten, -0.08 * s * inten)
				spine_wave = 0.38 * s * inten
				head_pitch = 0.26 * inten
				head_yaw = -0.44 * s * inten
				jaw_open = (0.28 + 0.14 * absf(s)) * inten
				tail_wag = -0.42 * s * inten
			"tail_lash":
				# Heavy counter-torque draconic tail whip
				var lash_env: float = sin(ph * 1.6)
				torso_euler = Vector3(0.06 * inten, (0.46 * c - 0.62 * maxf(0.0, lash_env)) * inten, 0.12 * lash_env * inten)
				head_yaw = -0.48 * lash_env * inten
				tail_wag = -1.25 * lash_env * inten
				tail_pitch = 0.24 * absf(lash_env) * inten
				wing_flap = 0.42 * absf(lash_env) * inten
				wing_unfold = 0.55 * inten
			"roost_fold":
				root_offset = Vector3(0.0, -0.15 * h * inten + 0.008 * h * breath_wave, 0.0)
				torso_euler = Vector3(0.12 * inten, 0.0, 0.0)
				head_pitch = (0.28 + 0.04 * breath_wave) * inten
				head_yaw = 0.16 * inten
				wing_flap = -0.42 * inten
				wing_unfold = 0.0
				tail_wag = 0.34 * inten
			"grazing_alert":
				# Prey 2-phase: first half head-down grazing, second half instant upright snap-alert!
				grounded_legs_locked = true
				var alert_snap: float = 1.0 if s > 0.20 else 0.0
				torso_euler = Vector3((-0.14 if alert_snap > 0.5 else 0.34) * inten, 0.0, 0.0)
				head_pitch = ((-0.28) if alert_snap > 0.5 else (0.60 + 0.08 * s2)) * inten
				head_yaw = (0.34 * c if alert_snap > 0.5 else 0.04 * s) * inten
				ear_twitch = (0.48 if alert_snap > 0.5 else -0.14) * inten
				jaw_open = (0.0 if alert_snap > 0.5 else 0.16 * absf(s2)) * inten
				tail_pitch = (0.32 if alert_snap > 0.5 else -0.10) * inten
			"stotting_flee":
				# Four-legged vertical pronking bounds with white-tail flag high
				var stot_arc: float = maxf(0.0, s)
				root_offset = Vector3(0.0, 0.26 * h * stot_arc * inten, 0.12 * l * stot_arc * inten)
				root_euler = Vector3((-0.26 * stot_arc + 0.18 * (1.0 - stot_arc)) * inten, 0.0, 0.0)
				torso_euler = Vector3((-0.18 * stot_arc + 0.14 * (1.0 - stot_arc)) * inten, 0.0, 0.0)
				limb_stride = (-0.64 * stot_arc + 0.32 * (1.0 - stot_arc)) * inten
				leg_knee_flex = (0.22 * stot_arc + 0.88 * (1.0 - stot_arc)) * inten
				tail_pitch = 0.68 * inten
				ear_twitch = -0.32 * inten
			"core_hum_idle":
				grounded_legs_locked = true
				core_bob = 0.04 * h * sin(ph * 1.6) * inten
				shell_pulse = 0.18 * sin(ph * 1.6) * inten
				torso_euler = Vector3(0.02 * s * inten, 0.0, 0.0)
			"hydraulic_brace":
				grounded_legs_locked = true
				root_offset = Vector3(0.0, -0.08 * h * inten, 0.0)
				torso_euler = Vector3(0.14 * inten, 0.12 * inten, 0.0)
				arm_raise_l = -0.86 * inten
				arm_raise_r = -0.66 * inten
				elbow_flex_l = -1.16 * inten
				elbow_flex_r = -0.96 * inten
				leg_splay = 0.28 * inten
			"gear_vent_steam":
				grounded_legs_locked = true
				var vent: float = pow(maxf(0.0, sin(ph * 1.8)), 3.0)
				torso_euler = Vector3(-0.14 * vent * inten, 0.0, 0.0)
				head_pitch = -0.18 * vent * inten
				shell_pulse = 0.34 * vent * inten
				arm_raise_l = -0.32 * vent * inten
				arm_raise_r = -0.32 * vent * inten
			"root_anchor_sway":
				grounded_legs_locked = true
				torso_euler = Vector3(0.04 * c * inten, 0.14 * c * inten, 0.16 * s * inten)
				head_roll = 0.22 * sin(ph - 0.5) * inten
				arm_raise_l = (-0.28 + 0.16 * s) * inten
				arm_raise_r = (-0.28 - 0.16 * s) * inten
			"spore_shriek_pulse":
				grounded_legs_locked = true
				var shriek: float = pow(maxf(0.0, sin(ph * 1.8)), 2.0)
				torso_euler = Vector3(-0.26 * shriek * inten, 0.0, 0.0)
				head_pitch = -0.38 * shriek * inten
				jaw_open = 0.72 * shriek * inten
				arm_raise_l = -1.18 * shriek * inten
				arm_raise_r = -1.18 * shriek * inten
				shell_pulse = 0.32 * shriek * inten
			"fin_hover_idle":
				core_bob = 0.04 * h * s * inten
				root_offset = Vector3(0.0, core_bob, 0.0)
				torso_euler = Vector3(0.0, 0.0, 0.08 * c * inten)
				tail_wag = 0.26 * s * inten
				arm_swing = 0.22 * c * inten
			"tail_burst_dart":
				root_offset = Vector3(0.0, 0.0, 0.12 * l * maxf(0.0, s) * inten)
				torso_euler = Vector3(0.0, 0.22 * s2 * inten, 0.0)
				spine_wave = 0.56 * s2 * inten
				tail_wag = 0.94 * s2 * inten
			"lateral_scuttle":
				root_offset = Vector3(0.09 * l * s * inten, 0.02 * h * absf(s2) * inten, 0.0)
				torso_euler = Vector3(0.0, 0.0, 0.12 * s * inten)
				limb_stride = 0.64 * s2 * inten
				leg_splay = 0.44 * inten
				arm_raise_l = -0.42 * inten
				arm_raise_r = -0.42 * inten
			"pincer_wave_threat":
				grounded_legs_locked = true
				torso_euler = Vector3(-0.24 * inten, 0.14 * s * inten, 0.0)
				arm_raise_l = (-1.18 + 0.26 * s) * inten
				arm_raise_r = (-1.18 - 0.26 * s) * inten
				elbow_flex_l = -0.45 * inten
				elbow_flex_r = -0.45 * inten
				leg_splay = 0.36 * inten
			"upright_sniff_alert":
				grounded_legs_locked = true
				root_offset = Vector3(0.0, 0.08 * h * inten, 0.0)
				torso_euler = Vector3(-0.34 * inten, 0.0, 0.0)
				head_pitch = (-0.18 + 0.14 * sin(ph * 5.0)) * inten
				head_yaw = 0.28 * s * inten
				arm_raise_l = -0.58 * inten
				arm_raise_r = -0.58 * inten
				elbow_flex_l = -1.32 * inten
				elbow_flex_r = -1.32 * inten
				ear_twitch = 0.42 * inten
			"forage":
				# Sweeping side-to-side browsing gather
				grounded_legs_locked = true
				torso_euler = Vector3(0.24 * inten, 0.24 * s * inten, 0.0)
				head_pitch = 0.36 * inten
				head_yaw = 0.56 * s * inten
				arm_raise_r = (-0.48 + 0.26 * c) * inten
				elbow_flex_r = -0.68 * inten
				tail_wag = 0.14 * c * inten
			"root":
				# Deep vertical digging plunge with active forelimb pawing
				root_offset = Vector3(0.0, -0.10 * h * inten, 0.0)
				torso_euler = Vector3(0.44 * inten, 0.0, 0.0)
				head_pitch = 0.62 * inten
				limb_stride = 0.62 * s2 * inten
				leg_knee_flex = 0.76 * inten
				jaw_open = 0.10 * inten
			"snout_root_soil":
				# Explosive upward-scooping porcine snout flicks
				grounded_legs_locked = true
				var scoop: float = pow(maxf(0.0, sin(ph * 2.8)), 2.0)
				torso_euler = Vector3((0.28 - 0.14 * scoop) * inten, 0.0, 0.10 * sin(ph * 2.8) * inten)
				head_pitch = (0.70 - 0.54 * scoop) * inten
				head_roll = 0.32 * sin(ph * 2.8) * inten
				jaw_open = 0.22 * scoop * inten
				tail_wag = 0.48 * sin(ph * 4.0) * inten
			"peck":
				grounded_legs_locked = true
				var strike_peck: float = pow(maxf(0.0, sin(ph * 2.2)), 3.0)
				torso_euler = Vector3((0.20 + 0.26 * strike_peck) * inten, 0.0, 0.0)
				head_pitch = (0.36 + 0.48 * strike_peck) * inten
				jaw_open = 0.24 * strike_peck * inten
				tail_pitch = 0.24 * strike_peck * inten
			"dig":
				root_offset = Vector3(0.0, -0.06 * h * inten, 0.0)
				torso_euler = Vector3(0.32 * inten, 0.08 * s * inten, 0.05 * c * inten)
				head_pitch = 0.46 * inten
				limb_stride = 0.48 * s2 * inten
				leg_knee_flex = 0.55 * inten
				arm_raise_l = -0.45 * maxf(0.0, s2) * inten
				arm_raise_r = -0.45 * maxf(0.0, -s2) * inten
				elbow_flex_l = -0.65 * inten
				elbow_flex_r = -0.65 * inten
				tail_wag = 0.16 * s * inten
			"drink":
				# Sustained deep bow to water + rapid lapping jaw cycles
				grounded_legs_locked = true
				torso_euler = Vector3(0.42 * inten, 0.0, 0.0)
				head_pitch = (0.72 + 0.06 * sin(ph * 4.0)) * inten
				jaw_open = (0.12 + 0.24 * absf(sin(ph * 4.0))) * inten
				tail_wag = 0.08 * s * inten
			"sip":
				# Dainty avian dip-then-skyward-swallow cycle
				grounded_legs_locked = true
				var tilt_up: float = _smooth01((s + 0.2) / 0.5)
				torso_euler = Vector3(lerpf(0.32, -0.16, tilt_up) * inten, 0.0, 0.0)
				head_pitch = lerpf(0.68, -0.46, tilt_up) * inten
				jaw_open = 0.14 * (1.0 - tilt_up) * inten
				tail_pitch = lerpf(0.28, -0.18, tilt_up) * inten
			"chew":
				grounded_legs_locked = true
				torso_euler = Vector3(0.06 * inten + 0.02 * breath_wave, 0.0, 0.0)
				head_pitch = (0.16 + 0.08 * s2) * inten
				jaw_open = (0.12 + 0.22 * absf(s2)) * inten
				ear_twitch = 0.08 * c * inten
				tail_wag = 0.08 * s * inten
			"ruminate":
				# Calm standing contemplative chew with soft breathing
				grounded_legs_locked = true
				torso_euler = Vector3(0.03 * breath_wave, 0.0, 0.08 * c * inten)
				head_pitch = 0.22 * inten
				jaw_open = 0.14 * absf(s) * inten
				ear_twitch = -0.18 * inten
			"ruminate_cud":
				# Exaggerated figure-8 lateral mandibular grind + swallow wave
				grounded_legs_locked = true
				var grind: float = sin(ph * 1.8)
				torso_euler = Vector3(-0.04 * inten, 0.08 * grind * inten, 0.0)
				head_pitch = (0.06 + 0.08 * absf(grind)) * inten
				head_yaw = 0.26 * grind * inten
				head_roll = 0.18 * cos(ph * 1.8) * inten
				jaw_open = (0.12 + 0.20 * absf(grind)) * inten
				jaw_lateral = 0.34 * grind * inten
				tail_wag = 0.34 * sin(ph * 0.9) * inten
			"check":
				grounded_legs_locked = true
				torso_euler = Vector3(0.18 * inten, 0.14 * s * inten, 0.04 * c * inten)
				head_pitch = (0.26 + 0.08 * c) * inten
				head_yaw = 0.22 * s * inten
				arm_raise_r = (-0.52 - 0.20 * s) * inten
				arm_raise_l = (-0.28 + 0.14 * c) * inten
				elbow_flex_r = -0.78 * inten
				elbow_flex_l = -0.52 * inten
			"scratch":
				grounded_legs_locked = false
				var itch: float = sin(ph * 4.8)
				torso_euler = Vector3(0.08 * inten, 0.12 * inten, 0.16 * inten)
				head_pitch = 0.18 * inten
				head_roll = 0.22 * inten
				arm_raise_r = (-0.62 + 0.26 * itch) * inten
				elbow_flex_r = -0.92 * inten
				limb_stride = 0.34 * itch * inten
				leg_knee_flex = 0.55 * inten
				ear_twitch = -0.24 * inten
			"unload":
				var heave: float = sin(ph)
				root_offset = Vector3(0.0, -0.07 * h * maxf(0.0, heave) * inten, 0.0)
				torso_euler = Vector3((0.26 * maxf(0.0, heave) - 0.08 * maxf(0.0, -heave)) * inten, 0.08 * c * inten, 0.0)
				arm_raise_l = (-0.48 * maxf(0.0, heave) - 0.14) * inten
				arm_raise_r = (-0.48 * maxf(0.0, heave) - 0.14) * inten
				elbow_flex_l = -0.58 * inten
				elbow_flex_r = -0.58 * inten
				head_pitch = 0.16 * heave * inten
			"wake":
				var rise: float = clampf(ph / (PI * 1.4), 0.0, 1.0)
				var yawn: float = sin(clampf((rise - 0.35) / 0.55, 0.0, 1.0) * PI)
				root_offset = Vector3(0.0, -0.14 * h * (1.0 - rise) * inten, 0.0)
				torso_euler = Vector3((-0.14 * yawn + 0.12 * (1.0 - rise)) * inten, 0.0, 0.0)
				head_pitch = (-0.24 * yawn + 0.20 * (1.0 - rise)) * inten
				jaw_open = 0.46 * yawn * inten
				arm_raise_l = -0.45 * yawn * inten
				arm_raise_r = -0.45 * yawn * inten
				elbow_flex_l = -0.25 * inten
				elbow_flex_r = -0.25 * inten
				ear_twitch = 0.24 * rise * inten
			"weave":
				# Upright artisan loom shuttle pass
				grounded_legs_locked = true
				torso_euler = Vector3(0.10 * inten, 0.18 * s * inten, 0.0)
				head_pitch = 0.24 * inten
				head_yaw = 0.36 * s * inten
				arm_raise_l = (-0.78 + 0.35 * s) * inten
				arm_raise_r = (-0.78 - 0.35 * s) * inten
				elbow_flex_l = -0.95 * inten
				elbow_flex_r = -0.95 * inten
			"web_weave":
				# Low arachnid abdomen spinneret figure-8 orbit
				root_offset = Vector3(0.05 * l * s * inten, -0.07 * h * inten, 0.04 * l * c * inten)
				torso_euler = Vector3(0.18 * inten, 0.26 * c * inten, 0.14 * s * inten)
				head_pitch = 0.32 * inten
				limb_stride = 0.52 * s2 * inten
				leg_splay = 0.42 * c * inten
				tail_wag = 0.68 * s * inten
				tail_pitch = 0.34 * c * inten
			"hang":
				# Inverted roost posture for bats / ceiling hangers
				root_offset = Vector3(0.0, 0.08 * h * inten, 0.0)
				root_euler = Vector3(PI * 0.92 * inten, 0.06 * s * inten, 0.04 * c * inten)
				torso_euler = Vector3(0.06 * breath_wave, 0.0, 0.0)
				head_pitch = -0.18 * inten
				head_yaw = 0.24 * s * inten
				wing_flap = -0.42 * inten
				wing_unfold = 0.0
				leg_knee_flex = 0.72 * inten
			"yield":
				grounded_legs_locked = true
				root_offset = Vector3(0.0, -0.04 * h * inten, -0.05 * l * inten)
				torso_euler = Vector3(-0.14 * inten, 0.16 * inten, 0.0)
				head_pitch = 0.26 * inten
				head_yaw = 0.32 * inten
				arm_raise_l = -0.22 * inten
				arm_raise_r = -0.22 * inten
				elbow_flex_l = -0.48 * inten
				elbow_flex_r = -0.48 * inten
				ear_twitch = -0.34 * inten
				tail_pitch = -0.36 * inten
			"howl":
				# Sustained solemn solo skyward arch
				grounded_legs_locked = true
				torso_euler = Vector3(-0.28 * inten, 0.0, 0.0)
				head_pitch = (-0.82 - 0.08 * s) * inten
				jaw_open = (0.56 + 0.08 * absf(s)) * inten
				ear_twitch = -0.28 * inten
				tail_pitch = -0.24 * inten
			"horn":
				# Bipedal war-horn blow with hoisted right hand
				grounded_legs_locked = true
				torso_euler = Vector3(-0.16 * inten, -0.28 * inten, 0.0)
				head_pitch = -0.34 * inten
				head_roll = 0.22 * inten
				jaw_open = 0.10 * inten
				arm_raise_r = -1.32 * inten
				elbow_flex_r = -1.42 * inten
				arm_raise_l = -0.25 * inten
				elbow_flex_l = -0.55 * inten
			"sound_alarm_howl":
				# Urgent staccato double-bark bursts with alert scanning head
				grounded_legs_locked = true
				var bark_burst: float = pow(maxf(0.0, s2), 2.0)
				torso_euler = Vector3(0.18 * inten, 0.16 * s * inten, 0.0)
				head_pitch = (-0.24 + 0.34 * bark_burst) * inten
				head_yaw = 0.56 * s2 * inten
				jaw_open = 0.58 * bark_burst * inten
				ear_twitch = 0.45 * inten
			"pack_howl":
				# Rhythmic rising chorus sway with sweeping head arc and high pack tail
				grounded_legs_locked = true
				torso_euler = Vector3(-0.20 * inten, 0.0, 0.24 * s * inten)
				head_pitch = (-0.58 + 0.26 * c) * inten
				head_yaw = 0.38 * c * inten
				jaw_open = (0.48 + 0.16 * s) * inten
				tail_pitch = 0.46 * inten
				tail_wag = 0.42 * s * inten
			"rooster_crow":
				grounded_legs_locked = true
				var crow_env: float = sin(clampf(ph / PI, 0.0, 1.0) * PI)
				torso_euler = Vector3(-0.26 * crow_env * inten, 0.0, 0.0)
				head_pitch = (-0.62 * crow_env - 0.08 * s2) * inten
				jaw_open = (0.58 * crow_env) * inten
				wing_flap = 0.56 * crow_env * inten
				wing_unfold = 0.55 * crow_env * inten
				tail_pitch = 0.32 * crow_env * inten
			"play_bow":
				# Canid social play invitation: forechest lowered, hindquarters raised, vigorous tail wag
				root_offset = Vector3(0.0, -0.06 * h * inten, 0.0)
				torso_euler = Vector3(0.38 * inten, 0.08 * s * inten, 0.0)
				head_pitch = -0.34 * inten
				head_yaw = 0.18 * s * inten
				jaw_open = 0.24 * inten
				tail_pitch = 0.42 * inten
				tail_wag = 0.62 * sin(ph * 3.5) * inten
				ear_twitch = 0.22 * inten
			"hiss_arch_back":
				# Feline defensive arch: dorsal spine flexed high, ears pinned, jaw open hissing
				grounded_legs_locked = true
				torso_euler = Vector3(-0.28 * inten, 0.0, 0.04 * s2 * inten)
				spine_wave = -0.32 * inten
				head_pitch = 0.14 * inten
				jaw_open = (0.48 + 0.08 * absf(s2)) * inten
				ear_twitch = -0.45 * inten
				tail_pitch = 0.58 * inten
				tail_wag = 0.14 * sin(ph * 4.0) * inten
			"dust_bathe":
				var wiggle: float = sin(ph * 4.0)
				root_offset = Vector3(0.02 * l * wiggle * inten, -0.14 * h * inten, 0.0)
				root_euler = Vector3(0.08 * inten, 0.12 * wiggle * inten, 0.28 * wiggle * inten)
				torso_euler = Vector3(0.10 * inten, 0.16 * wiggle * inten, 0.22 * wiggle * inten)
				wing_flap = 0.36 * absf(wiggle) * inten
				wing_ruffle = 0.26 * wiggle * inten
				head_yaw = 0.22 * wiggle * inten
			"bipedal_stand_roar":
				# Ursine rearing upright roar
				var rear_env: float = sin(clampf(ph / PI, 0.0, 1.0) * PI)
				root_offset = Vector3(0.0, 0.18 * h * rear_env * inten, -0.06 * l * rear_env * inten)
				root_euler = Vector3(-0.62 * rear_env * inten, 0.0, 0.06 * s2 * rear_env * inten)
				torso_euler = Vector3(-0.24 * rear_env * inten, 0.08 * s * inten, 0.0)
				head_pitch = -0.32 * rear_env * inten
				jaw_open = (0.64 * rear_env) * inten
				arm_raise_l = -0.75 * rear_env * inten
				arm_raise_r = -0.75 * rear_env * inten
				elbow_flex_l = -0.65 * inten
				elbow_flex_r = -0.65 * inten
			"antler_display":
				grounded_legs_locked = true
				torso_euler = Vector3(-0.10 * inten, 0.14 * s * inten, 0.06 * c * inten)
				head_pitch = (0.28 + 0.12 * c) * inten
				head_yaw = 0.44 * s * inten
				head_roll = 0.28 * s * inten
				ear_twitch = 0.20 * c * inten
			"throat_sac_croak":
				grounded_legs_locked = true
				var croak: float = pow(maxf(0.0, sin(ph * 1.8)), 2.0)
				torso_euler = Vector3(-0.12 * croak * inten, 0.0, 0.0)
				head_pitch = -0.22 * croak * inten
				jaw_open = 0.34 * croak * inten
				shell_pulse = 0.24 * croak * inten
			"bone_rattle_idle":
				grounded_legs_locked = true
				var clatter: float = sin(ph * 7.5) * pow(maxf(0.0, sin(ph * 0.9)), 3.0)
				torso_euler = Vector3(0.04 * breath_wave, 0.08 * clatter * inten, 0.06 * clatter * inten)
				head_yaw = 0.22 * clatter * inten
				jaw_open = 0.28 * absf(clatter) * inten
				arm_swing = 0.14 * clatter * inten
				elbow_flex_l = -0.35
				elbow_flex_r = -0.35
			"bicker_quarrel":
				# Rapid alternating jabbing arms + twisting torso + shouting jaw
				grounded_legs_locked = true
				var jab: float = sin(ph * 3.0)
				torso_euler = Vector3(-0.08 * s * inten, 0.28 * c * inten, 0.10 * s * inten)
				head_pitch = -0.14 * inten
				head_yaw = 0.42 * s * inten
				jaw_open = 0.44 * maxf(0.0, jab) * inten
				arm_raise_r = (-0.58 + 0.34 * jab) * inten
				arm_raise_l = (-0.38 - 0.28 * jab) * inten
				elbow_flex_r = -0.76 * inten
				elbow_flex_l = -0.62 * inten
				tail_wag = 0.36 * s2 * inten
				ear_twitch = -0.30 * inten
			"quarrel":
				# Square-off puffed chest thrust + sharp aggressive forward chin snap
				grounded_legs_locked = true
				torso_euler = Vector3(-0.26 * inten, 0.0, 0.0)
				head_pitch = (-0.32 + 0.24 * s2) * inten
				jaw_open = 0.54 * absf(s) * inten
				arm_raise_l = 0.22 * inten
				arm_raise_r = 0.22 * inten
				elbow_flex_l = -0.38 * inten
				elbow_flex_r = -0.38 * inten
				ear_twitch = -0.44 * inten
			"refuse":
				# Emphatic side-to-side head shake + lean back + pushing-away forearm
				grounded_legs_locked = true
				torso_euler = Vector3(-0.20 * inten, -0.16 * inten, 0.0)
				head_yaw = 0.76 * sin(ph * 3.6) * inten
				arm_raise_l = -0.74 * inten
				elbow_flex_l = -0.45 * inten
				arm_raise_r = 0.16 * inten
				jaw_open = 0.0
			"claim":
				# Towering dominant display: chest high, arms/wings flared wide, proud chin lift
				grounded_legs_locked = true
				root_offset = Vector3(0.0, 0.06 * h * inten, 0.0)
				torso_euler = Vector3(-0.30 * inten, 0.0, 0.0)
				head_pitch = -0.42 * inten
				arm_raise_l = -1.16 * inten
				arm_raise_r = -1.16 * inten
				elbow_flex_l = -0.26 * inten
				elbow_flex_r = -0.26 * inten
				wing_unfold = 0.86 * inten
				wing_flap = 0.56 * inten
				tail_pitch = 0.44 * inten
			"contest_food":
				# Low crouched tug-of-war yank with thrashing head roll & digging legs
				root_offset = Vector3(0.0, -0.11 * h * inten, 0.0)
				torso_euler = Vector3(0.42 * inten, 0.14 * s * inten, 0.0)
				head_pitch = 0.48 * inten
				head_roll = 0.44 * sin(ph * 4.2) * inten
				jaw_open = 0.36 * inten
				limb_stride = 0.58 * s2 * inten
				leg_knee_flex = 0.88 * inten
			"cackle_taunt":
				grounded_legs_locked = true
				var laugh: float = absf(sin(ph * 4.5))
				torso_euler = Vector3((-0.14 + 0.16 * laugh) * inten, 0.16 * s * inten, 0.06 * c * inten)
				head_pitch = (-0.26 + 0.18 * laugh) * inten
				head_yaw = 0.24 * s * inten
				jaw_open = (0.36 + 0.24 * laugh) * inten
				arm_raise_l = -0.42 * laugh * inten
				arm_raise_r = -0.68 * inten
				elbow_flex_l = -0.82 * inten
				elbow_flex_r = -0.45 * inten
			"chest_beat_roar":
				grounded_legs_locked = true
				var beat_drum: float = sin(ph * 5.2)
				torso_euler = Vector3(-0.18 * inten, 0.06 * beat_drum * inten, 0.04 * beat_drum * inten)
				head_pitch = -0.36 * inten
				jaw_open = (0.58 + 0.12 * absf(beat_drum)) * inten
				arm_raise_l = (-0.72 + 0.32 * beat_drum) * inten
				arm_raise_r = (-0.72 - 0.32 * beat_drum) * inten
				elbow_flex_l = -1.18 * inten
				elbow_flex_r = -1.18 * inten
			"tail_swish":
				grounded_legs_locked = true
				torso_euler = Vector3(0.02 * breath_wave, 0.05 * s * inten, 0.0)
				tail_wag = 0.68 * sin(ph * 2.2) * inten
				tail_pitch = 0.12 * c * inten
				ear_twitch = 0.12 * s * inten
			"paw_lick_groom":
				grounded_legs_locked = true
				var lick: float = sin(ph * 2.8)
				torso_euler = Vector3(0.16 * inten, 0.14 * inten, 0.05 * inten)
				head_pitch = (0.38 + 0.14 * lick) * inten
				head_yaw = 0.24 * inten
				jaw_open = 0.16 * maxf(0.0, lick) * inten
				arm_raise_r = (-0.64 + 0.16 * lick) * inten
				elbow_flex_r = -0.95 * inten
			"hoof_paw_ground":
				var scrape: float = sin(ph * 3.0)
				torso_euler = Vector3(0.14 * inten, 0.0, 0.04 * scrape * inten)
				head_pitch = (0.22 + 0.10 * scrape) * inten
				limb_stride = 0.44 * scrape * inten
				leg_knee_flex = 0.64 * inten
				ear_twitch = -0.24 * inten
				tail_wag = 0.28 * s * inten
			"shake_water":
				# Explosive high-frequency axial torso/head roll torsion
				var shake: float = sin(ph * 6.5)
				torso_euler = Vector3(0.04 * inten, 0.14 * shake * inten, 0.56 * shake * inten)
				head_roll = 0.68 * sin(ph * 6.5 - 0.5) * inten
				tail_wag = 0.62 * shake * inten
				ear_twitch = 0.55 * shake * inten
			"groom":
				# Slow methodical curved flank lick (zero axial roll shake!)
				grounded_legs_locked = true
				torso_euler = Vector3(0.26 * inten, 0.44 * inten, 0.0)
				head_pitch = (0.52 + 0.10 * s2) * inten
				head_yaw = 0.62 * inten
				jaw_open = 0.20 * absf(s2) * inten
			"groom_shake_water":
				# Two-phase: first half low shoulder rub, second half upward dry-off flutter
				var burst: float = 1.0 if s > 0.0 else 0.0
				var flutter: float = sin(ph * 7.0)
				root_offset = Vector3(0.0, lerpf(-0.10, 0.05, burst) * h * inten, 0.0)
				torso_euler = Vector3(lerpf(0.32, -0.10, burst) * inten, 0.0, burst * 0.44 * flutter * inten)
				head_pitch = lerpf(0.42, -0.18, burst) * inten
				wing_ruffle = burst * 0.55 * flutter * inten
			"shed":
				# Serpentine/chitin writhing molt wave
				torso_euler = Vector3(0.0, -0.34 * c * inten, 0.12 * s * inten)
				spine_wave = 0.62 * s * inten
				shell_pulse = 0.46 * absf(s2) * inten
				leg_splay = 0.36 * absf(c) * inten
				root_offset = Vector3(0.0, -0.04 * h * inten, 0.05 * l * s * inten)
			"haul":
				# Heavy forward-leaning grind
				root_offset = Vector3(0.0, -0.08 * h * inten + 0.02 * h * absf(s) * inten, 0.0)
				torso_euler = Vector3(0.40 * inten, 0.0, 0.06 * s * inten)
				head_pitch = 0.34 * inten
				limb_stride = 0.58 * s * inten
				leg_knee_flex = 0.66 * inten
				arm_swing = -0.45 * s * inten
				elbow_flex_l = -0.68 * inten
				elbow_flex_r = -0.68 * inten
			"pull":
				# Backward-leaning tug-of-war heave
				root_offset = Vector3(0.0, -0.04 * h * inten, -0.09 * l * absf(s) * inten)
				torso_euler = Vector3(-0.34 * inten, 0.0, 0.0)
				head_pitch = -0.22 * inten
				limb_stride = -0.48 * c * inten
				leg_knee_flex = 0.72 * inten
				arm_raise_l = -0.96 * inten
				arm_raise_r = -0.96 * inten
				elbow_flex_l = -0.35 * inten
				elbow_flex_r = -0.35 * inten
			"haul_cargo":
				# Burdened upright broad-shouldered waddle holding overhead/shoulder pack
				root_offset = Vector3(0.04 * h * s * inten, -0.03 * h * inten, 0.0)
				root_euler = Vector3(0.0, 0.0, 0.16 * s * inten)
				torso_euler = Vector3(0.08 * inten, 0.0, 0.22 * s * inten)
				limb_stride = 0.38 * s * inten
				leg_splay = 0.24 * inten
				arm_raise_l = -1.28 * inten
				arm_raise_r = -1.28 * inten
				elbow_flex_l = -1.32 * inten
				elbow_flex_r = -1.32 * inten
			"brace":
				# Immovable low wide defensive crouch
				root_offset = Vector3(0.0, -0.11 * h * inten, 0.0)
				torso_euler = Vector3(0.24 * inten, 0.0, 0.0)
				head_pitch = 0.28 * inten
				leg_splay = 0.42 * inten
				leg_knee_flex = 0.78 * inten
				arm_raise_l = -0.88 * inten
				arm_raise_r = -0.88 * inten
				elbow_flex_l = -1.25 * inten
				elbow_flex_r = -1.25 * inten
			"startle":
				# Explosive upward flinch-jump with flared limbs
				var jump: float = maxf(0.0, s)
				root_offset = Vector3(0.0, 0.16 * h * jump * inten, 0.0)
				torso_euler = Vector3(-0.32 * jump * inten, 0.0, 0.0)
				head_pitch = -0.36 * jump * inten
				arm_raise_l = -1.25 * jump * inten
				arm_raise_r = -1.25 * jump * inten
				wing_flap = 0.85 * jump * inten
				ear_twitch = 0.52 * inten
			"hit_flinch":
				# Sharp backward-diagonal whiplash recoil
				var hit_env: float = absf(s)
				root_offset = Vector3(0.0, -0.04 * h * hit_env * inten, -0.10 * l * hit_env * inten)
				torso_euler = Vector3(-0.38 * hit_env * inten, 0.34 * hit_env * inten, -0.26 * hit_env * inten)
				head_pitch = -0.44 * hit_env * inten
				head_yaw = 0.42 * hit_env * inten
				jaw_open = 0.48 * hit_env * inten
				ear_twitch = -0.40 * inten
			"stagger":
				# Dizzy off-balance stumbling lateral weave
				root_offset = Vector3(0.10 * l * s * inten, -0.05 * h * absf(c) * inten, 0.0)
				root_euler = Vector3(0.0, 0.0, 0.42 * s * inten)
				torso_euler = Vector3(0.12 * c * inten, 0.0, 0.36 * c * inten)
				head_roll = -0.48 * s * inten
				limb_stride = 0.54 * s * inten
				leg_knee_flex = 0.58 * inten
				arm_swing = 0.68 * c * inten
			"scan":
				# Deliberate wide horizon sweep
				grounded_legs_locked = true
				torso_euler = Vector3(0.0, 0.24 * s * inten, 0.0)
				head_pitch = -0.14 * inten
				head_yaw = 0.72 * s * inten
				tail_pitch = 0.18 * inten
			"look":
				# Focused target fixation with curious tilt
				grounded_legs_locked = true
				torso_euler = Vector3(-0.12 * inten, 0.0, 0.0)
				head_pitch = -0.36 * inten
				head_yaw = 0.22 * inten
				head_roll = 0.42 * c * inten
				ear_twitch = 0.26 * inten
			"sniff":
				# Low ground-hugging nose-bob tracking
				grounded_legs_locked = true
				torso_euler = Vector3(0.38 * inten, 0.0, 0.0)
				head_pitch = (0.64 + 0.14 * sin(ph * 5.0)) * inten
				jaw_open = 0.12 * absf(sin(ph * 5.0)) * inten
				tail_pitch = 0.36 * inten
			"glance":
				# Sudden brief over-the-shoulder snap check (frozen between spikes)
				grounded_legs_locked = true
				var snap: float = pow(maxf(0.0, s), 5.0)
				torso_euler = Vector3(0.0, -0.28 * snap * inten, 0.0)
				head_yaw = -0.88 * snap * inten
				head_roll = 0.18 * snap * inten
			"listen":
				# Frozen body + high-frequency asymmetric ear swivel
				grounded_legs_locked = true
				head_pitch = -0.10 * inten
				head_roll = -0.34 * s * inten
				ear_twitch = 0.68 * sin(ph * 3.4) * inten
			"nod":
				# Crisp vertical affirmative head dips
				grounded_legs_locked = true
				torso_euler = Vector3(0.10 * absf(s2) * inten, 0.0, 0.0)
				head_pitch = 0.52 * absf(s2) * inten
			"parley":
				# Diplomatic open-palms alternating conversational gesture (upright, wide yaw)
				grounded_legs_locked = true
				torso_euler = Vector3(-0.08 * inten, 0.36 * s * inten, 0.08 * c * inten)
				head_yaw = 0.52 * c * inten
				head_roll = 0.24 * s * inten
				jaw_open = 0.26 * absf(s2) * inten
				arm_raise_l = (-0.88 + 0.52 * s) * inten
				arm_raise_r = (-0.34 - 0.48 * s) * inten
				elbow_flex_l = -0.36 * inten
				elbow_flex_r = -0.52 * inten
				tail_wag = 0.44 * s * inten
			"speak":
				# Expressive talking jaw articulation + right-hand cadence
				grounded_legs_locked = true
				var talk: float = sin(ph * 3.6)
				head_pitch = 0.16 * talk * inten
				jaw_open = 0.42 * absf(talk) * inten
				jaw_lateral = 0.08 * c * inten
				arm_raise_r = (-0.52 + 0.26 * sin(ph * 2.4)) * inten
				elbow_flex_r = -1.05 * inten
			"signal":
				# High sweeping overhead right-arm beacon wave
				grounded_legs_locked = true
				torso_euler = Vector3(0.0, 0.0, -0.18 * inten)
				head_pitch = -0.28 * inten
				head_yaw = -0.34 * inten
				arm_raise_r = (-1.48 + 0.16 * s) * inten
				elbow_flex_r = -0.22 * inten
				arm_raise_l = 0.18 * inten
			"offer":
				# Deep respectful kneeling bow presenting with extended forward forearms
				root_offset = Vector3(0.0, -0.10 * h * inten, 0.04 * l * inten)
				torso_euler = Vector3(0.62 * inten, 0.0, 0.0)
				head_pitch = 0.56 * inten
				leg_knee_flex = 0.78 * inten
				arm_raise_l = -0.36 * inten
				arm_raise_r = -0.36 * inten
				elbow_flex_l = -0.38 * inten
				elbow_flex_r = -0.38 * inten
			"huddle":
				# Cold shivering tight inward crouch with rapid lateral chill tremor & wrapped elbows
				var shiver: float = sin(ph * 9.0)
				root_offset = Vector3(0.0, -0.15 * h * inten, -0.04 * l * inten)
				root_euler = Vector3(0.0, 0.0, 0.26 * s * inten)
				torso_euler = Vector3(0.16 * inten, 0.0, 0.36 * shiver * inten)
				head_pitch = 0.22 * inten
				head_roll = 0.42 * c * inten
				head_yaw = 0.28 * shiver * inten
				arm_raise_l = 0.34 * inten
				arm_raise_r = 0.34 * inten
				elbow_flex_l = -1.68 * inten
				elbow_flex_r = -1.68 * inten
				leg_splay = -0.22 * inten
				ear_twitch = -0.42 * inten
			"bask":
				# Flat belly sprawl basking with wide splayed legs & turned head
				root_offset = Vector3(0.0, -0.19 * h * inten, 0.0)
				torso_euler = Vector3(0.08 * inten, 0.0, 0.04 * breath_wave)
				head_yaw = 0.52 * inten
				head_roll = 0.32 * inten
				leg_splay = 0.65 * inten
				arm_raise_l = 0.28 * inten
				arm_raise_r = 0.28 * inten
				tail_wag = 0.12 * s * inten
			"sun_bask":
				# Skyward stretching warmth soak: arched back, uplifted chin, spread wings/arms
				root_offset = Vector3(0.0, -0.10 * h * inten, 0.0)
				torso_euler = Vector3(-0.28 * inten + 0.04 * breath_wave, 0.0, 0.0)
				head_pitch = -0.46 * inten
				head_yaw = -0.28 * inten
				arm_raise_l = -0.62 * inten
				arm_raise_r = -0.62 * inten
				elbow_flex_l = -0.15 * inten
				elbow_flex_r = -0.15 * inten
				wing_unfold = 0.68 * inten
				wing_flap = 0.22 * inten
			"relax":
				# Upright loose-limbed sway & sigh
				root_offset = Vector3(0.0, -0.04 * h * inten, 0.0)
				torso_euler = Vector3(0.02 * breath_wave, 0.0, 0.16 * s * inten)
				head_roll = -0.24 * c * inten
				arm_raise_l = 0.18 * inten
				arm_raise_r = 0.18 * inten
				elbow_flex_l = -0.10 * inten
				elbow_flex_r = -0.10 * inten
				tail_wag = 0.38 * s * inten
			"settle":
				# Active circling-down nesting turn
				root_offset = Vector3(0.0, -0.12 * h * inten, 0.0)
				root_euler = Vector3(0.0, 0.62 * s * inten, 0.0)
				torso_euler = Vector3(0.18 * inten, 0.42 * c * inten, 0.0)
				head_pitch = 0.44 * inten
				limb_stride = 0.38 * s2 * inten
				arm_raise_l = -0.48 * maxf(0.0, s) * inten
			"sit":
				# Upright haunches-down sit: torso proud & tilted back, folded hind knees, alert head
				root_offset = Vector3(0.0, -0.15 * h * inten, 0.0)
				root_euler = Vector3(-0.24 * inten, 0.0, 0.0)
				torso_euler = Vector3(-0.34 * inten, 0.0, 0.0)
				head_pitch = -0.16 * inten
				head_yaw = 0.18 * c * inten
				leg_knee_flex = 1.24 * inten
				ear_twitch = 0.36 * inten
				tail_pitch = -0.18 * inten
				tail_wag = 0.55 * s * inten
			"lie_down":
				# Full lateral flank recumbency rolled onto side
				root_offset = Vector3(0.0, -0.21 * h * inten, 0.0)
				root_euler = Vector3(0.0, 0.0, 0.44 * inten)
				torso_euler = Vector3(0.04 * breath_wave, 0.0, 0.14 * inten)
				head_pitch = 0.52 * inten
				head_roll = -0.42 * inten
				leg_knee_flex = 0.72 * inten
				ear_twitch = -0.35 * inten
			"nest":
				# Brooding tucked shuffle with rapid lateral wing-tuck shimmy
				root_offset = Vector3(0.0, -0.16 * h * inten, 0.0)
				torso_euler = Vector3(0.14 * inten, 0.0, 0.26 * sin(ph * 3.5) * inten)
				head_pitch = 0.24 * inten
				head_yaw = -0.38 * s * inten
				wing_flap = -0.35 * inten
				wing_ruffle = 0.42 * sin(ph * 4.0) * inten
				tail_pitch = 0.45 * inten
			"crouch":
				# Coiled predatory ambush spring: low torso, cocked arms, high knee spring, forward glare
				root_offset = Vector3(0.0, -0.13 * h * inten, 0.0)
				torso_euler = Vector3(0.34 * inten, 0.0, 0.0)
				head_pitch = -0.32 * inten
				leg_knee_flex = 1.05 * inten
				arm_raise_l = -0.82 * inten
				arm_raise_r = -0.82 * inten
				elbow_flex_l = -1.25 * inten
				elbow_flex_r = -1.25 * inten
				ear_twitch = 0.32 * inten
				tail_pitch = -0.28 * inten
				tail_wag = 0.14 * sin(ph * 4.0) * inten
			"doze":
				# Slumped side-leaning drowsy lull with heavy head roll
				grounded_legs_locked = false
				root_offset = Vector3(0.0, -0.15 * h * inten + 0.008 * h * breath_wave, 0.0)
				root_euler = Vector3(0.0, 0.0, 0.28 * inten)
				torso_euler = Vector3(0.10 * inten + 0.025 * breath_wave, 0.0, 0.16 * inten)
				head_pitch = (0.42 + 0.08 * s) * inten
				head_roll = 0.46 * inten
				ear_twitch = -0.34 * inten
			"nod_off":
				# Slow downward drift followed by sudden startled snap-awake recoil!
				grounded_legs_locked = false
				var cyc_n: float = fposmod(ph * 1.4, TAU) / TAU
				var snap: float = 1.0 if cyc_n > 0.65 else 0.0
				root_offset = Vector3(0.0, lerpf(-0.08, 0.06, snap) * h * inten, 0.0)
				torso_euler = Vector3(lerpf(0.24, -0.34, snap) * inten, 0.0, 0.0)
				head_pitch = lerpf(0.56, -0.58, snap) * inten
				head_yaw = (0.34 * s if snap > 0.5 else 0.0) * inten
				arm_raise_l = (-0.62 * snap) * inten
				arm_raise_r = (-0.62 * snap) * inten
				ear_twitch = lerpf(-0.22, 0.82, snap) * inten
			"sleep":
				# Curled side rest with gentle steady breath
				root_offset = Vector3(0.0, -0.20 * h * inten + 0.010 * h * breath_wave, 0.0)
				root_euler = Vector3(0.08 * inten, 0.0, 0.26 * inten)
				torso_euler = Vector3(0.03 * breath_wave, 0.18 * inten, 0.0)
				head_pitch = 0.42 * inten
				head_yaw = 0.35 * inten
				ear_twitch = -0.28 * inten
			"deep_sleep":
				# Flat sprawling deep slumber with heavy rib expansion & dream twitch
				var dream: float = pow(maxf(0.0, s), 5.0)
				root_offset = Vector3(0.0, -0.21 * h * inten + 0.014 * h * breath_wave, 0.0)
				root_euler = Vector3(0.0, 0.0, -0.14 * inten)
				torso_euler = Vector3(0.12 * breath_wave, 0.0, 0.0)
				head_pitch = 0.56 * inten
				jaw_open = 0.18 * maxf(0.0, breath_wave) * inten
				leg_splay = 0.48 * inten
				tail_wag = 0.28 * dream * inten
			"dance":
				# Groovy rhythmic side-to-side hip/shoulder step
				root_offset = Vector3(0.05 * l * s * inten, 0.06 * h * absf(s2) * inten, 0.0)
				root_euler = Vector3(-0.04 * c * inten, 0.38 * s * inten, 0.16 * c * inten)
				torso_euler = Vector3(-0.06 * c * inten, 0.26 * s * inten, 0.14 * c * inten)
				head_yaw = 0.32 * c * inten
				limb_stride = 0.48 * s2 * inten
				leg_knee_flex = 0.54 * inten
				arm_raise_l = (-0.65 + 0.36 * s) * inten
				arm_raise_r = (-0.65 - 0.36 * s) * inten
				elbow_flex_l = -0.86 * inten
				elbow_flex_r = -0.86 * inten
				tail_wag = 0.46 * s2 * inten
			"celebrate_dance":
				# High jubilant vertical victory jumps with both arms thrust skyward
				var hop_v: float = maxf(0.0, s2)
				root_offset = Vector3(0.0, 0.18 * h * hop_v * inten, 0.0)
				torso_euler = Vector3(-0.24 * inten, 0.0, 0.0)
				head_pitch = -0.34 * inten
				jaw_open = 0.48 * hop_v * inten
				arm_raise_l = -1.48 * inten
				arm_raise_r = -1.48 * inten
				elbow_flex_l = -0.24 * inten
				elbow_flex_r = -0.24 * inten
				leg_knee_flex = (0.24 * hop_v + 0.72 * (1.0 - hop_v)) * inten
				ear_twitch = 0.34 * inten
			"tantrum":
				# Wild flailing fists + furious head thrashing
				var stomp: float = sin(ph * 3.0)
				root_offset = Vector3(0.04 * l * stomp * inten, 0.07 * h * absf(stomp) * inten, 0.03 * l * c * inten)
				torso_euler = Vector3(0.16 * stomp * inten, 0.28 * s * inten, 0.18 * stomp * inten)
				head_pitch = -0.24 * inten
				head_yaw = 0.56 * stomp * inten
				jaw_open = 0.58 * absf(stomp) * inten
				limb_stride = 0.72 * stomp * inten
				leg_knee_flex = 0.78 * inten
				arm_raise_l = (-0.84 + 0.42 * stomp) * inten
				arm_raise_r = (-0.84 - 0.42 * stomp) * inten
				elbow_flex_l = -0.95 * inten
				elbow_flex_r = -0.95 * inten
				ear_twitch = -0.38 * inten
				tail_wag = 0.54 * stomp * inten
			"frustrated_stomp":
				# Deliberate heavy ground stomp with clenched arms & downward glare
				var imp: float = pow(maxf(0.0, s), 3.0)
				root_offset = Vector3(0.0, -0.10 * h * imp * inten, 0.0)
				torso_euler = Vector3(0.32 * imp * inten, 0.0, 0.0)
				head_pitch = 0.28 * inten
				limb_stride = 0.65 * imp * inten
				leg_knee_flex = 0.92 * inten
				arm_raise_l = -0.35 * inten
				arm_raise_r = -0.35 * inten
				elbow_flex_l = -1.35 * inten
				elbow_flex_r = -1.35 * inten
			"flee_panic":
				# Frantic over-the-shoulder zigzag bolt with flailing arms
				var panic_wave: float = sin(ph * 2.5)
				root_offset = Vector3(0.08 * l * panic_wave * inten, 0.10 * h * absf(s) * inten, 0.08 * l * s * inten)
				root_euler = Vector3(0.16 * inten, 0.18 * panic_wave * inten, 0.14 * s * inten)
				torso_euler = Vector3(0.14 * inten, 0.14 * panic_wave * inten, 0.10 * s * inten)
				head_pitch = -0.14 * inten
				head_yaw = 0.72 * s * inten
				jaw_open = 0.42 * absf(s) * inten
				limb_stride = 0.94 * s * inten
				leg_knee_flex = 1.05 * inten
				arm_raise_l = (-1.10 + 0.35 * panic_wave) * inten
				arm_raise_r = (-1.10 - 0.35 * panic_wave) * inten
				elbow_flex_l = -0.90 * inten
				elbow_flex_r = -0.90 * inten
				ear_twitch = -0.44 * inten
			"rout":
				# Head-down full-tilt breakaway sprint with tucked tail
				root_offset = Vector3(0.0, 0.08 * h * absf(s) * inten, 0.14 * l * inten)
				root_euler = Vector3(0.28 * inten, 0.0, 0.0)
				torso_euler = Vector3(0.36 * inten, 0.0, 0.0)
				head_pitch = 0.34 * inten
				limb_stride = 1.02 * c * inten
				leg_knee_flex = 1.12 * inten
				arm_swing = -0.95 * c * inten
				elbow_flex_l = -1.08 * inten
				elbow_flex_r = -1.08 * inten
				tail_pitch = -0.52 * inten
			"hop":
				var hop_arc: float = maxf(0.0, s)
				root_offset = Vector3(0.0, 0.22 * h * hop_arc * inten, 0.10 * l * hop_arc * inten)
				torso_euler = Vector3((-0.18 * hop_arc + 0.12 * (1.0 - hop_arc)) * inten, 0.0, 0.0)
				limb_stride = 0.68 * s * inten
				leg_knee_flex = (0.92 * (1.0 - hop_arc) + 0.25 * hop_arc) * inten
				tail_wag = 0.18 * c * inten
			"drift":
				# Serene buoyant float with gentle fin sway
				core_bob = 0.06 * h * s * inten
				root_offset = Vector3(0.0, core_bob, 0.0)
				torso_euler = Vector3(0.0, 0.0, 0.10 * c * inten)
				arm_raise_l = (-0.18 + 0.10 * s) * inten
				arm_raise_r = (-0.18 + 0.10 * s) * inten
			"turn":
				# Sharp horizontal C-bend steering yaw
				root_euler = Vector3(0.0, 0.58 * s * inten, 0.0)
				torso_euler = Vector3(0.0, 0.42 * s * inten, 0.0)
				head_yaw = 0.65 * s * inten
				tail_wag = -0.58 * s * inten
			"swim":
				# Active sinusoidal S-wave forward propulsion
				root_offset = Vector3(0.0, 0.02 * h * c * inten, 0.08 * l * absf(s) * inten)
				spine_wave = 0.54 * s * inten
				tail_wag = 0.88 * c * inten
				limb_stride = 0.55 * s * inten
				arm_swing = -0.62 * s * inten
			"dive":
				# Steep nose-down vertical plunge
				root_offset = Vector3(0.0, -0.14 * h * absf(s) * inten, 0.0)
				root_euler = Vector3(0.68 * inten, 0.0, 0.0)
				torso_euler = Vector3(0.34 * inten, 0.0, 0.0)
				head_pitch = 0.42 * inten
				arm_raise_l = 0.65 * inten
				arm_raise_r = 0.65 * inten
				tail_pitch = -0.44 * inten
			"surface":
				# Steep breaching nose-up ascent with gasp
				root_offset = Vector3(0.0, 0.20 * h * maxf(0.0, s) * inten, 0.0)
				root_euler = Vector3(-0.64 * inten, 0.0, 0.0)
				torso_euler = Vector3(-0.32 * inten, 0.0, 0.0)
				head_pitch = -0.48 * inten
				jaw_open = 0.44 * inten
				arm_raise_l = -0.58 * inten
				arm_raise_r = -0.58 * inten
				tail_pitch = 0.46 * inten
			"bank":
				# Steep axial hydrofoil/wing banking carve
				root_euler = Vector3(0.0, 0.0, 0.78 * s * inten)
				torso_euler = Vector3(0.0, 0.0, 0.42 * s * inten)
				head_roll = -0.45 * s * inten
				wing_asym_l = 0.65 * s * inten
				wing_asym_r = -0.65 * s * inten
			"takeoff":
				# Explosive climbing launch: steep pitch up, massive downstroke, trailing thrust legs
				var climb_u: float = clampf(fmod(ph, TAU) / TAU, 0.0, 1.0)
				root_offset = Vector3(0.0, (-0.08 + 0.42 * climb_u) * h * inten, 0.0)
				root_euler = Vector3(-0.48 * inten, 0.0, 0.0)
				torso_euler = Vector3(-0.32 * inten, 0.0, 0.0)
				head_pitch = -0.38 * inten
				wing_flap = 1.25 * sin(ph * 2.0) * inten
				wing_unfold = 1.0 * inten
				limb_stride = 0.85 * inten
				leg_knee_flex = 0.18 * inten
			"fly_flap":
				# Level cruising figure-8 wingbeat with tucked legs & counter-pumping tail
				root_offset = Vector3(0.0, (0.26 - 0.07 * c) * h * inten, 0.0)
				torso_euler = Vector3(0.08 * inten, 0.0, 0.0)
				wing_flap = 0.88 * s * inten
				wing_unfold = 0.96 * inten
				leg_knee_flex = 0.85 * inten
				tail_pitch = -0.24 * s * inten
			"fly_glide":
				# Locked wide dihedral soar with gentle bank & downward head scan
				root_offset = Vector3(0.0, (0.30 + 0.03 * s) * h * inten, 0.0)
				root_euler = Vector3(0.0, 0.0, 0.34 * s * inten)
				head_pitch = 0.32 * inten
				head_yaw = 0.42 * c * inten
				wing_flap = 0.14 * inten
				wing_unfold = 1.0 * inten
				tail_pitch = 0.12 * inten
			"land":
				# High-angle airbrake flare: cupped wings, forward-extended talons, braking tail drop
				var desc_u: float = clampf(fmod(ph, TAU) / TAU, 0.0, 1.0)
				root_offset = Vector3(0.0, (0.28 - 0.24 * desc_u) * h * inten, 0.0)
				root_euler = Vector3(-0.52 * inten, 0.0, 0.0)
				torso_euler = Vector3(-0.36 * inten, 0.0, 0.0)
				head_pitch = 0.48 * inten
				wing_flap = (0.65 + 0.25 * c) * inten
				wing_unfold = 0.92 * inten
				limb_stride = -0.88 * inten
				leg_knee_flex = 0.22 * inten
				tail_pitch = -0.62 * inten
			"fly":
				# Agile weaving flight with banking roll and asymmetric wing trim
				root_offset = Vector3(0.12 * l * s * inten, 0.28 * h * inten, 0.0)
				root_euler = Vector3(0.0, 0.36 * c * inten, -0.44 * s * inten)
				wing_asym_l = 0.48 * s * inten
				wing_asym_r = -0.48 * s * inten
				wing_flap = 0.55 * s2 * inten
				wing_unfold = 0.90 * inten
			"coil":
				grounded_legs_locked = false
				torso_euler = Vector3(0.06 * inten, 0.22 * s * inten, 0.06 * c * inten)
				spine_wave = 0.48 * s * inten
				tail_wag = 0.72 * s * inten
			"roar":
				grounded_legs_locked = true
				var roar_env: float = pow(sin(clampf(fmod(ph, PI) / PI, 0.0, 1.0) * PI), 1.4)
				torso_euler = Vector3(-0.24 * roar_env * inten, 0.0, 0.0)
				head_pitch = -0.44 * roar_env * inten
				jaw_open = 0.66 * roar_env * inten
				ear_twitch = -0.32 * roar_env * inten
			"graze":
				grounded_legs_locked = true
				torso_euler = Vector3(0.24 * inten, 0.0, 0.0)
				head_pitch = (0.56 + 0.08 * s2) * inten
				jaw_open = 0.16 * absf(s2) * inten
			"draw_bow":
				grounded_legs_locked = true
				torso_euler = Vector3(0.04 * inten, -0.36 * inten, 0.0)
				head_yaw = 0.34 * inten
				arm_raise_l = -0.92 * inten
				elbow_flex_l = -0.18 * inten
				arm_raise_r = -0.84 * inten
				elbow_flex_r = -1.25 * inten
			"guard_shield":
				grounded_legs_locked = true
				root_offset = Vector3(0.0, -0.05 * h * inten, -0.03 * l * inten)
				torso_euler = Vector3(0.08 * inten, 0.26 * inten, 0.0)
				head_yaw = -0.22 * inten
				arm_raise_l = -0.76 * inten
				elbow_flex_l = -1.05 * inten
				arm_raise_r = -0.34 * inten
				elbow_flex_r = -0.72 * inten
			"death":
				var fall: float = clampf(ph / (PI * 0.9), 0.0, 1.0)
				var ease_fall: float = fall * fall * (3.0 - 2.0 * fall)
				root_offset = Vector3(0.0, -0.22 * h * ease_fall, 0.0)
				root_euler = Vector3(0.0, 0.0, 1.42 * ease_fall)
				head_pitch = 0.30 * ease_fall
				jaw_open = 0.18 * ease_fall
			_:
				if _motion_library_templates.has(prim):
					# Consume parametric template from loaded data/motion_library/templates_72.json
					var tpl: Dictionary = _motion_library_templates[prim] as Dictionary
					torso_euler = Vector3(
						float(tpl.get("torso_rx", 0.0)) * inten,
						float(tpl.get("torso_ry", 0.0)) * s * inten,
						float(tpl.get("torso_rz", 0.0)) * c * inten
					)
					head_pitch = float(tpl.get("head_pitch", 0.0)) * inten
					head_yaw = float(tpl.get("head_yaw", 0.0)) * s * inten
					jaw_open = float(tpl.get("jaw_open", 0.0)) * absf(s) * inten
					limb_stride = float(tpl.get("limb_stride", 0.0)) * s * inten
					leg_knee_flex = float(tpl.get("leg_knee_flex", 0.0)) * inten
					wing_flap = float(tpl.get("wing_flap", 0.0)) * s * inten
					tail_wag = float(tpl.get("tail_wag", 0.0)) * s * inten
				else:
					_used_generic_fallback = true
					grounded_legs_locked = not _is_floating_or_aquatic()
					torso_euler = Vector3(0.03 * breath_wave, 0.04 * c * inten, 0.0)
					tail_wag = 0.10 * s * inten
					head_yaw = 0.08 * c * inten

	# Reinforce the active 15-channel axis without disturbing grounded idle legs
	if prim != "idle" and not is_attack_clip:
		match chan:
			"locomotion":
				if absf(limb_stride) <= 0.05 and not grounded_legs_locked:
					limb_stride = 0.55 * s * inten
					leg_knee_flex = maxf(leg_knee_flex, 0.55 * inten)
			"upper_body":
				torso_euler.x += 0.08 * s * inten
			"head_look":
				head_yaw += 0.18 * s * inten
			"jaw":
				jaw_open = maxf(jaw_open, 0.26 * absf(s) * inten)
			"tail":
				tail_wag += 0.30 * s * inten
			"wing":
				if prim != "preen":
					wing_flap += 0.36 * s * inten
			"ear":
				ear_twitch += 0.26 * s2 * inten
			"additive":
				torso_euler.z += 0.10 * s2 * inten
			"full_body":
				if not grounded_legs_locked:
					root_offset.y += 0.035 * h * absf(s) * inten
			"posture":
				if not grounded_legs_locked:
					root_offset.y -= 0.025 * h * inten
			"social":
				head_pitch += 0.10 * s * inten
			"combat":
				torso_euler.x -= 0.06 * inten
			"forage":
				head_pitch += 0.14 * inten
			"environment":
				torso_euler.z += 0.04 * c * inten
			"eye":
				head_yaw += 0.06 * s * inten

	# Height-normalized underground-sink safety floor (never sinks tiny frogs/sparrows below floor)
	var min_y_floor: float = -0.14 * h if is_attack_clip else (-0.22 * h)
	root_offset.y = maxf(root_offset.y, min_y_floor)

	if grounded_legs_locked:
		root_offset.x = 0.0
		root_offset.y = maxf(0.0, root_offset.y)
		limb_stride = 0.0
		leg_knee_flex = 0.0

	return {
		"primitive": prim,
		"channel": chan,
		"intensity": inten,
		"phase": ph,
		"root_offset": root_offset,
		"root_euler": root_euler,
		"torso_euler": torso_euler,
		"spine_wave": spine_wave,
		"head_pitch": head_pitch,
		"head_yaw": head_yaw,
		"head_roll": head_roll,
		"jaw_open": jaw_open,
		"jaw_lateral": jaw_lateral,
		"tail_wag": tail_wag,
		"tail_pitch": tail_pitch,
		"limb_stride": limb_stride,
		"leg_knee_flex": leg_knee_flex,
		"leg_splay": leg_splay,
		"arm_swing": arm_swing,
		"arm_raise_l": arm_raise_l,
		"arm_raise_r": arm_raise_r,
		"elbow_flex_l": minf(elbow_flex_l, 0.0),
		"elbow_flex_r": minf(elbow_flex_r, 0.0),
		"wing_flap": wing_flap,
		"wing_asym_l": wing_asym_l,
		"wing_asym_r": wing_asym_r,
		"wing_unfold": wing_unfold,
		"wing_ruffle": wing_ruffle,
		"ear_twitch": ear_twitch,
		"shell_pulse": shell_pulse,
		"core_bob": core_bob,
		"grounded_legs_locked": grounded_legs_locked,
	}


func _evaluate_attack_pose(prim: String, inten: float, ph: float) -> Dictionary:
	var style: String = _resolve_attack_style_from_primitive(prim)
	var timing: Dictionary = get_attack_timing(style)
	var w: float = float(timing["windup_sec"])
	var s_dur: float = float(timing["strike_sec"])
	var r_dur: float = float(timing["recovery_sec"])
	var total: float = w + s_dur + r_dur
	var t_atk: float = fmod(_action_elapsed, total) if _active_loop_mode == "loop" else minf(_action_elapsed, total)
	var load_w: float = _smooth01(t_atk / maxf(0.05, w)) * (1.0 - _smooth01((t_atk - w) / maxf(0.04, s_dur)))
	var strike_f: float = _smooth01((t_atk - w) / maxf(0.04, s_dur)) * (1.0 - _smooth01((t_atk - w - s_dur) / maxf(0.05, r_dur)))

	var h: float = _body_height_m
	var l: float = _body_length_m
	var lunge_m: float = float(timing["lunge_m"])
	var drop_m: float = float(timing["max_drop_m"])

	var root_offset := Vector3.ZERO
	var root_euler := Vector3.ZERO
	var torso_euler := Vector3.ZERO
	var head_pitch: float = 0.0
	var head_yaw: float = 0.0
	var jaw_open: float = 0.0
	var tail_wag: float = 0.0
	var limb_stride: float = 0.0
	var leg_knee_flex: float = 0.25 * inten
	var arm_raise_l: float = -0.15
	var arm_raise_r: float = -0.15
	var elbow_flex_l: float = -0.35
	var elbow_flex_r: float = -0.35
	var wing_flap: float = 0.0
	var wing_unfold: float = 0.0
	var ear_twitch: float = -0.25 * inten
	var core_bob: float = 0.0

	if prim == "attack_charge":
		# Active running leg drive during charge (NEVER frozen legs!)
		var gallop_wave: float = sin(ph * 2.4)
		root_offset = Vector3(0.0, 0.05 * h * absf(gallop_wave) - drop_m * 0.5 * load_w, lunge_m * (strike_f - 0.30 * load_w))
		torso_euler = Vector3((0.28 * load_w + 0.16 * strike_f) * inten, 0.0, 0.05 * gallop_wave * inten)
		head_pitch = (0.36 * load_w + 0.20 * strike_f) * inten
		limb_stride = 0.78 * gallop_wave * inten
		leg_knee_flex = 0.88 * inten
		jaw_open = 0.32 * (load_w + strike_f) * inten
		tail_wag = 0.24 * cos(ph * 2.4) * inten
	else:
		match style:
			"antler_gore":
				# Head lowered steeply, upward sweeping antler toss on strike + charging forelegs
				root_offset = Vector3(0.0, -drop_m * load_w, lunge_m * (strike_f - 0.28 * load_w))
				torso_euler = Vector3((0.26 * load_w - 0.18 * strike_f) * inten, (0.18 * load_w - 0.36 * strike_f) * inten, 0.0)
				head_pitch = (0.62 * load_w - 0.42 * strike_f) * inten
				head_yaw = (0.28 * load_w - 0.52 * strike_f) * inten
				limb_stride = 0.45 * sin(ph * 2.0) * inten
				leg_knee_flex = 0.55 * inten
			"horn_butt":
				# Low braced shoulder ram, head pitched straight down, heavy neck thrust (no bear rear-up!)
				root_offset = Vector3(0.0, -drop_m * load_w, lunge_m * (strike_f - 0.35 * load_w))
				torso_euler = Vector3((0.30 * load_w + 0.12 * strike_f) * inten, 0.0, 0.0)
				head_pitch = (0.68 * load_w - 0.18 * strike_f) * inten
				limb_stride = 0.52 * sin(ph * 2.2) * inten
				leg_knee_flex = 0.62 * inten
			"hoof_kick":
				# Hindquarters buck upward while forechest dips forward
				root_offset = Vector3(0.0, 0.12 * h * strike_f - drop_m * 0.5 * load_w, -0.14 * l * strike_f)
				root_euler = Vector3((0.36 * strike_f - 0.12 * load_w) * inten, 0.0, 0.0)
				torso_euler = Vector3(0.22 * strike_f * inten, 0.0, 0.0)
				limb_stride = (-0.92 * strike_f + 0.24 * load_w) * inten
				leg_knee_flex = (0.88 * load_w + 0.20 * strike_f) * inten
				tail_wag = 0.45 * strike_f * inten
			"bear_maul":
				# Heavy rear-up on hind legs + sweeping overhead forepaw slam
				root_offset = Vector3(0.0, 0.16 * h * load_w - drop_m * 0.4 * strike_f, lunge_m * (strike_f - 0.24 * load_w))
				root_euler = Vector3((-0.44 * load_w + 0.16 * strike_f) * inten, (0.14 * load_w - 0.22 * strike_f) * inten, 0.0)
				torso_euler = Vector3((-0.24 * load_w + 0.34 * strike_f) * inten, (0.20 * load_w - 0.38 * strike_f) * inten, 0.0)
				arm_raise_r = (-1.15 * load_w + 0.55 * strike_f) * inten
				arm_raise_l = (-0.62 * load_w + 0.18 * strike_f) * inten
				elbow_flex_r = (-0.85 * load_w - 0.22 * strike_f) * inten
				elbow_flex_l = -0.60 * inten
				jaw_open = (0.58 * load_w + 0.22 * strike_f) * inten
			"canid_lunge_bite":
				# Coiled horizontal spring crouch -> rapid forward neck snap & jaw clamp
				root_offset = Vector3(0.0, -drop_m * load_w + 0.06 * h * strike_f, lunge_m * (strike_f - 0.28 * load_w))
				torso_euler = Vector3((0.18 * load_w - 0.14 * strike_f) * inten, 0.0, 0.0)
				head_pitch = (-0.22 * load_w + 0.28 * strike_f) * inten
				jaw_open = (0.72 * load_w + 0.08 * strike_f) * inten
				limb_stride = (0.64 * strike_f - 0.35 * load_w) * inten
				leg_knee_flex = (0.85 * load_w + 0.30 * strike_f) * inten
			"feline_pounce_rake":
				# Low stalk coil -> ballistic parabolic leap + dual forepaw rake
				root_offset = Vector3(0.0, -drop_m * load_w + 0.22 * h * strike_f, lunge_m * (strike_f - 0.25 * load_w))
				torso_euler = Vector3((0.24 * load_w - 0.26 * strike_f) * inten, 0.0, 0.0)
				arm_raise_l = (-0.90 * strike_f) * inten
				arm_raise_r = (-0.90 * strike_f) * inten
				elbow_flex_l = (-0.75 * load_w - 0.20 * strike_f) * inten
				elbow_flex_r = (-0.75 * load_w - 0.20 * strike_f) * inten
				jaw_open = 0.54 * (load_w + strike_f) * inten
				tail_wag = 0.52 * strike_f * inten
			"tusk_gore":
				# Low snout dip -> explosive diagonal upward tusk hook
				root_offset = Vector3(0.0, -drop_m * load_w + 0.04 * h * strike_f, lunge_m * (strike_f - 0.24 * load_w))
				torso_euler = Vector3((0.28 * load_w - 0.22 * strike_f) * inten, (-0.18 * load_w + 0.34 * strike_f) * inten, 0.0)
				head_pitch = (0.52 * load_w - 0.48 * strike_f) * inten
				head_yaw = (-0.25 * load_w + 0.48 * strike_f) * inten
				limb_stride = 0.48 * sin(ph * 2.4) * inten
				leg_knee_flex = 0.56 * inten
			"beak_peck_spur":
				# Quick flutter hop + rapid needle beak dart + spur kick
				root_offset = Vector3(0.0, 0.14 * h * strike_f - drop_m * 0.4 * load_w, lunge_m * strike_f)
				torso_euler = Vector3((-0.16 * load_w + 0.30 * strike_f) * inten, 0.0, 0.0)
				head_pitch = (-0.28 * load_w + 0.58 * strike_f) * inten
				jaw_open = (0.34 * load_w + 0.10 * strike_f) * inten
				wing_flap = 0.72 * (load_w + strike_f) * inten
				wing_unfold = 0.65 * (load_w + strike_f) * inten
				limb_stride = 0.55 * strike_f * inten
				leg_knee_flex = 0.65 * inten
			"raptor_talon_dive":
				# Wings flared high, talons thrust forward-down in swooping rake
				root_offset = Vector3(0.0, 0.24 * h * load_w - drop_m * 0.3 * strike_f, lunge_m * strike_f)
				root_euler = Vector3((-0.24 * load_w + 0.32 * strike_f) * inten, 0.0, 0.0)
				wing_flap = (0.95 * load_w - 0.68 * strike_f) * inten
				wing_unfold = 0.96 * inten
				limb_stride = -0.82 * strike_f * inten
				leg_knee_flex = 0.72 * inten
				jaw_open = 0.48 * strike_f * inten
			"spider_fang_stab":
				# Cephalothorax rears up with forelegs spread, then snaps downward into fang bite
				root_offset = Vector3(0.0, 0.08 * h * load_w - drop_m * 0.6 * strike_f, lunge_m * strike_f)
				torso_euler = Vector3((-0.34 * load_w + 0.38 * strike_f) * inten, 0.0, 0.0)
				jaw_open = (0.62 * load_w + 0.14 * strike_f) * inten
				limb_stride = 0.62 * (load_w - strike_f) * inten
				leg_knee_flex = 0.72 * inten
			"tongue_snap":
				# Frog/amphibian height-safe crouch (zero underground sink!) + rapid throat/jaw snap
				root_offset = Vector3(0.0, -drop_m * load_w + 0.05 * h * strike_f, lunge_m * strike_f)
				torso_euler = Vector3((-0.12 * load_w + 0.24 * strike_f) * inten, 0.0, 0.0)
				head_pitch = (-0.18 * load_w + 0.22 * strike_f) * inten
				jaw_open = (0.22 * load_w + 0.78 * strike_f) * inten
				leg_knee_flex = (0.72 * load_w + 0.18 * strike_f) * inten
			"slime_body_slam":
				# Compress gelatin core, surge forward-up, then slam
				core_bob = -drop_m * load_w + 0.22 * h * strike_f
				root_offset = Vector3(0.0, core_bob, lunge_m * (strike_f - 0.20 * load_w))
				root_euler = Vector3((0.28 * strike_f - 0.18 * load_w) * inten, 0.0, 0.0)
			"tail_whip":
				# Counter-rotate torso then whip segmented tail across wide arc
				root_offset = Vector3(0.0, 0.0, 0.08 * l * strike_f)
				torso_euler = Vector3(0.0, (0.42 * load_w - 0.66 * strike_f) * inten, 0.0)
				tail_wag = (0.58 * load_w - 1.12 * strike_f) * inten
				head_yaw = (-0.28 * load_w + 0.44 * strike_f) * inten
			"club_overhead":
				# Slow massive two-handed overhead windup -> crushing vertical slam
				root_offset = Vector3(0.0, 0.06 * h * load_w - drop_m * strike_f, lunge_m * (strike_f - 0.25 * load_w))
				torso_euler = Vector3((-0.34 * load_w + 0.48 * strike_f) * inten, (0.18 * load_w - 0.24 * strike_f) * inten, 0.0)
				arm_raise_l = (-1.45 * load_w + 0.85 * strike_f) * inten
				arm_raise_r = (-1.45 * load_w + 0.85 * strike_f) * inten
				elbow_flex_l = (-0.82 * load_w - 0.24 * strike_f) * inten
				elbow_flex_r = (-0.82 * load_w - 0.24 * strike_f) * inten
				jaw_open = 0.52 * (load_w + strike_f) * inten
				leg_knee_flex = (0.35 * load_w + 0.65 * strike_f) * inten
			"nimble_stab":
				# Quick low-slung coil -> darting right-hand lunge thrust
				root_offset = Vector3(0.0, -drop_m * 0.7 * load_w, lunge_m * (strike_f - 0.20 * load_w))
				torso_euler = Vector3((0.14 * load_w + 0.22 * strike_f) * inten, (-0.34 * load_w + 0.44 * strike_f) * inten, 0.0)
				arm_raise_r = (-0.24 * load_w - 0.96 * strike_f) * inten
				elbow_flex_r = (-1.15 * load_w - 0.14 * strike_f) * inten
				arm_raise_l = 0.28 * strike_f * inten
				elbow_flex_l = -0.65 * inten
				limb_stride = 0.42 * strike_f * inten
				leg_knee_flex = 0.48 * inten
			"shield_bash":
				# Braced shoulder twist -> compact heavy offhand shield ram
				root_offset = Vector3(0.0, -drop_m * 0.6 * load_w, lunge_m * (strike_f - 0.18 * load_w))
				torso_euler = Vector3((0.12 * load_w + 0.18 * strike_f) * inten, (0.38 * load_w - 0.46 * strike_f) * inten, 0.0)
				arm_raise_l = (-0.64 * load_w - 0.36 * strike_f) * inten
				elbow_flex_l = (-1.18 * load_w - 0.72 * strike_f) * inten
				arm_raise_r = (-0.22 * load_w + 0.24 * strike_f) * inten
				elbow_flex_r = -0.78 * inten
				limb_stride = 0.36 * strike_f * inten
				leg_knee_flex = 0.42 * inten
			_:
				root_offset = Vector3(0.0, -drop_m * load_w, lunge_m * strike_f)
				torso_euler = Vector3((-0.18 * load_w + 0.24 * strike_f) * inten, 0.0, 0.0)

	return {
		"root_offset": root_offset,
		"root_euler": root_euler,
		"torso_euler": torso_euler,
		"head_pitch": head_pitch,
		"head_yaw": head_yaw,
		"jaw_open": jaw_open,
		"tail_wag": tail_wag,
		"limb_stride": limb_stride,
		"leg_knee_flex": leg_knee_flex,
		"arm_raise_l": arm_raise_l,
		"arm_raise_r": arm_raise_r,
		"elbow_flex_l": elbow_flex_l,
		"elbow_flex_r": elbow_flex_r,
		"wing_flap": wing_flap,
		"wing_unfold": wing_unfold,
		"ear_twitch": ear_twitch,
		"core_bob": core_bob,
	}


func _apply_pose_to_target(pose: Dictionary) -> void:
	if _target_root == null or not is_instance_valid(_target_root):
		return

	_applied_bone_eulers.clear()
	var root_offset: Vector3 = pose["root_offset"] as Vector3
	var root_euler: Vector3 = pose["root_euler"] as Vector3
	_target_root.position = _base_root_pos + root_offset
	_target_root.rotation = _base_root_rot + root_euler

	var torso_euler: Vector3 = pose.get("torso_euler", Vector3.ZERO) as Vector3
	var spine_wave: float = float(pose.get("spine_wave", 0.0))
	var head_pitch: float = float(pose.get("head_pitch", 0.0))
	var head_yaw: float = float(pose.get("head_yaw", 0.0))
	var head_roll: float = float(pose.get("head_roll", 0.0))
	var jaw_open: float = float(pose.get("jaw_open", 0.0))
	var jaw_lateral: float = float(pose.get("jaw_lateral", 0.0))
	var tail_wag: float = float(pose.get("tail_wag", 0.0))
	var tail_pitch: float = float(pose.get("tail_pitch", 0.0))
	var limb_stride: float = float(pose.get("limb_stride", 0.0))
	var leg_knee_flex: float = float(pose.get("leg_knee_flex", 0.0))
	var leg_splay: float = float(pose.get("leg_splay", 0.0))
	var arm_swing: float = float(pose.get("arm_swing", 0.0))
	var arm_raise_l: float = float(pose.get("arm_raise_l", 0.0))
	var arm_raise_r: float = float(pose.get("arm_raise_r", 0.0))
	var elbow_flex_l: float = minf(float(pose.get("elbow_flex_l", 0.0)), 0.0)
	var elbow_flex_r: float = minf(float(pose.get("elbow_flex_r", 0.0)), 0.0)
	var wing_flap: float = float(pose.get("wing_flap", 0.0))
	var wing_asym_l: float = float(pose.get("wing_asym_l", 0.0))
	var wing_asym_r: float = float(pose.get("wing_asym_r", 0.0))
	var wing_unfold: float = float(pose.get("wing_unfold", 0.0))
	var wing_ruffle: float = float(pose.get("wing_ruffle", 0.0))
	var ear_twitch: float = float(pose.get("ear_twitch", 0.0))
	var shell_pulse: float = float(pose.get("shell_pulse", 0.0))
	var core_bob: float = float(pose.get("core_bob", 0.0))
	var legs_locked: bool = bool(pose.get("grounded_legs_locked", false))

	if _skeleton != null and is_instance_valid(_skeleton):
		# 1. Pelvis stays strictly locked in grounded idle; torso/chest carry unloaded breathing.
		if not _pelvis_bone.is_empty():
			var pelv_rot: Vector3 = Vector3.ZERO if legs_locked else Vector3(torso_euler.x * 0.25, torso_euler.y * 0.35, torso_euler.z * 0.25)
			_apply_bone_euler(_pelvis_bone, pelv_rot)

		var torso_count: int = maxi(1, _torso_bones.size())
		for i: int in range(_torso_bones.size()):
			var share: float = 1.0 / float(torso_count)
			_apply_bone_euler(_torso_bones[i], torso_euler * share)

		# 2. Spine & serpentine segments (propagating wave)
		for i: int in range(_spine_bones.size()):
			var frac: float = float(i + 1) / float(maxi(1, _spine_bones.size()))
			_apply_bone_euler(_spine_bones[i], Vector3(torso_euler.x * 0.25 * frac, spine_wave * frac, torso_euler.z * 0.25 * frac))
		for i: int in range(_segment_bones.size()):
			var seg_phase: float = sin(_phase - float(i) * 0.55)
			_apply_bone_euler(_segment_bones[i], Vector3(0.04 * seg_phase, spine_wave * seg_phase, 0.0))

		# 3. Neck chain + head (shared distribution: 40/35/25% for 3-bone neck+head, or equal split)
		var neck_n: int = _neck_bones.size()
		if neck_n > 0:
			var neck_total: float = 0.55 if not _head_bone.is_empty() else 1.0
			for i: int in range(neck_n):
				var w_i: float = neck_total / float(neck_n)
				_apply_bone_euler(_neck_bones[i], Vector3(head_pitch * w_i, head_yaw * w_i, head_roll * w_i))
		if not _head_bone.is_empty():
			var head_w: float = 0.45 if neck_n > 0 else 1.0
			_apply_bone_euler(_head_bone, Vector3(head_pitch * head_w, head_yaw * head_w, head_roll * head_w))

		# 4. Jaw / lower beak
		for jb: String in _jaw_bones:
			_apply_bone_euler(jb, Vector3(maxf(0.0, jaw_open), jaw_lateral, 0.0))

		# 5. Ears
		if _ear_bones.has("L"):
			_apply_bone_euler(str(_ear_bones["L"]), Vector3(ear_twitch, 0.0, ear_twitch * 0.5))
		if _ear_bones.has("R"):
			_apply_bone_euler(str(_ear_bones["R"]), Vector3(ear_twitch, 0.0, -ear_twitch * 0.5))

		# 6. Arms (ENFORCED: arm_*_lower ALWAYS <= 0.0 -> forward elbow flexion ONLY!)
		for side_key: String in ["L", "R"]:
			if not _arm_chains.has(side_key):
				continue
			var ac: Dictionary = _arm_chains[side_key] as Dictionary
			var is_left: bool = side_key == "L"
			var upper_rx: float = (arm_raise_l + arm_swing) if is_left else (arm_raise_r - arm_swing)
			var lower_rx: float = minf(elbow_flex_l if is_left else elbow_flex_r, 0.0)
			if not str(ac.get("upper", "")).is_empty():
				_apply_bone_euler(str(ac["upper"]), Vector3(upper_rx, 0.0, 0.0))
			if not str(ac.get("lower", "")).is_empty():
				_apply_bone_euler(str(ac["lower"]), Vector3(lower_rx, 0.0, 0.0))

		# 7. Legs (ZERO jitter in grounded idle; STRICT same-sign anatomical knee/intertarsal polarity!)
		for leg_id: Variant in _leg_chains.keys():
			var lid: String = str(leg_id)
			var lc: Dictionary = _leg_chains[lid] as Dictionary
			var upper_b: String = str(lc.get("upper", ""))
			var lower_b: String = str(lc.get("lower", ""))
			var distal_b: String = str(lc.get("distal", ""))
			var bend_sign: float = get_leg_bend_sign(lid)
			if legs_locked:
				if not upper_b.is_empty():
					_apply_bone_euler(upper_b, Vector3.ZERO)
				if not lower_b.is_empty():
					_apply_bone_euler(lower_b, Vector3.ZERO)
				if not distal_b.is_empty():
					_apply_bone_euler(distal_b, Vector3.ZERO)
				continue

			var side_sign: float = float(lc.get("side", 1.0))
			var is_hind: bool = bool(lc.get("is_hind", false))
			var pair_idx: int = int(lc.get("pair_index", 0))
			var phase_polarity: float = (-1.0 if side_sign < 0.0 else 1.0) * (-1.0 if is_hind else 1.0)
			if pair_idx > 0 and pair_idx % 2 == 0:
				phase_polarity = -phase_polarity

			var raw_swing: float = limb_stride * phase_polarity
			var swing_lift: float = maxf(0.0, -raw_swing) if absf(limb_stride) > 0.01 else 0.0
			# Double-peak stance-yield + swing-clearance flexion (eliminates 0-deg dead-plank legs!)
			var stance_yield: float = 0.24 * maxf(0.0, raw_swing) if absf(limb_stride) > 0.01 else 0.0
			var knee_mag: float = clampf(leg_knee_flex * (0.28 + 0.68 * clampf(swing_lift * 1.45, 0.0, 1.0) + stance_yield), 0.0, 1.85)
			var lower_rx: float = bend_sign * knee_mag
			# Guarantee exact same-sign polarity (zero knee inversion!)
			if bend_sign > 0.0:
				lower_rx = maxf(0.0, lower_rx)
			else:
				lower_rx = minf(0.0, lower_rx)
			var upper_rx: float = raw_swing - 0.45 * lower_rx
			var belly_abduct: float = side_sign * 0.14 * sin(maxf(0.0, -upper_rx)) if _mass_scale > 1.25 else 0.0
			var upper_rz: float = side_sign * leg_splay + belly_abduct
			if not upper_b.is_empty():
				_apply_bone_euler(upper_b, Vector3(upper_rx, 0.0, upper_rz))
			if not lower_b.is_empty():
				_apply_bone_euler(lower_b, Vector3(lower_rx, 0.0, 0.0))
			if not distal_b.is_empty():
				var foot_roll: float = -(upper_rx + lower_rx) * 0.65 + (0.14 * swing_lift - 0.18 * maxf(0.0, raw_swing))
				_apply_bone_euler(distal_b, Vector3(clampf(foot_roll, -0.68, 0.68), 0.0, 0.0))

		# 8. Four-segment wings (respects wing_bind folded vs spread; zero overfold clip!)
		for side_key: String in ["L", "R"]:
			if not _wing_chains.has(side_key):
				continue
			var wc: Dictionary = _wing_chains[side_key] as Dictionary
			var side_sign: float = -1.0 if side_key == "L" else 1.0
			var asym_lift: float = wing_asym_l if side_key == "L" else wing_asym_r
			var total_flap: float = wing_flap + asym_lift
			var fold_rest_wrist: float = 0.0 if _wing_bind == "folded" else -0.52 * (1.0 - clampf(wing_unfold, 0.0, 1.0))
			var wrist_rz: float = clampf(fold_rest_wrist + total_flap * 0.48 + wing_ruffle, -0.75, 0.75)

			var b_sh: String = str(wc.get("shoulder", ""))
			var b_in: String = str(wc.get("inner", ""))
			var b_wr: String = str(wc.get("wrist", ""))
			var b_tp: String = str(wc.get("tip", ""))
			var b_leg: String = str(wc.get("legacy", ""))
			if not b_sh.is_empty():
				_apply_bone_euler(b_sh, Vector3(asym_lift * 0.28, side_sign * wing_unfold * 0.18, side_sign * total_flap))
			if not b_in.is_empty():
				_apply_bone_euler(b_in, Vector3(0.0, 0.0, side_sign * (total_flap * 0.68 + wing_ruffle * 0.5)))
			if not b_wr.is_empty():
				_apply_bone_euler(b_wr, Vector3(0.0, 0.0, side_sign * wrist_rz))
			if not b_tp.is_empty():
				_apply_bone_euler(b_tp, Vector3(0.0, 0.0, side_sign * (total_flap * 0.35 + wing_ruffle)))
			if not b_leg.is_empty():
				_apply_bone_euler(b_leg, Vector3(asym_lift * 0.25, 0.0, side_sign * total_flap))

		# 9. Tail chain (propagating phase lag root -> tip)
		var tail_n: int = _tail_bones.size()
		for i: int in range(tail_n):
			var gain: float = 0.55 + 0.45 * (float(i) / float(maxi(1, tail_n - 1)))
			_apply_bone_euler(_tail_bones[i], Vector3(tail_pitch * gain * 0.5, tail_wag * gain, 0.0))

		# 10. Core & shell bones
		for cb: String in _core_bones:
			_apply_bone_euler(cb, Vector3(torso_euler.x, torso_euler.y + core_bob * 0.5, torso_euler.z))
		for sb: String in _shell_bones:
			_apply_bone_euler(sb, Vector3(shell_pulse * 0.4, 0.0, shell_pulse * 0.2))

	# Fallback part-node rig synchronization
	_apply_part_euler("head", Vector3(head_pitch, head_yaw, head_roll))
	_apply_part_euler("jaw", Vector3(maxf(0.0, jaw_open), jaw_lateral, 0.0))
	_apply_part_euler("tail", Vector3(tail_pitch, tail_wag, 0.0))
	var limb_val: float = 0.0 if legs_locked else limb_stride
	_apply_part_euler("limb_fl", Vector3(limb_val, 0.0, 0.0))
	_apply_part_euler("limb_fr", Vector3(-limb_val, 0.0, 0.0))
	_apply_part_euler("limb_bl", Vector3(-limb_val * 0.85, 0.0, 0.0))
	_apply_part_euler("limb_br", Vector3(limb_val * 0.85, 0.0, 0.0))
	_apply_part_euler("wing_l", Vector3(0.0, 0.0, wing_flap + wing_asym_l))
	_apply_part_euler("wing_r", Vector3(0.0, 0.0, -(wing_flap + wing_asym_r)))


func _apply_bone_euler(bone_key: String, euler: Vector3) -> void:
	if not _bone_indices.has(bone_key):
		return
	var idx: int = int(_bone_indices[bone_key])
	if idx < 0 or _skeleton == null:
		return
	_applied_bone_eulers[bone_key] = euler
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
	var tempo_scale: float = 1.0 / clampf(pow(_mass_scale, 0.45), 0.72, 1.55)
	match prim:
		"idle":
			return _breath_hz * TAU
		"shake_water", "groom_shake_water", "shed", "dust_bathe":
			return 5.8 * tempo_scale
		"charge", "gallop", "startle", "flee_panic", "rout":
			return 8.2 * tempo_scale
		"tantrum", "frustrated_stomp", "chest_beat_roar":
			return 6.4 * tempo_scale
		"dance", "celebrate_dance", "play_bow":
			return 4.6 * tempo_scale
		"doze":
			return 1.1
		"nod_off":
			return 3.4
		"sleep", "deep_sleep":
			return 0.75
		"howl", "horn", "sound_alarm_howl", "pack_howl", "rooster_crow", "bipedal_stand_roar":
			return 2.2 * tempo_scale
		"ruminate", "ruminate_cud":
			return 1.5
		"drink", "sip", "bask", "sun_bask", "relax", "hang":
			return 1.8
		"preen", "paw_lick_groom":
			return 3.4 * tempo_scale
		"forage", "root", "snout_root_soil", "peck", "dig", "weave", "web_weave":
			return 4.0 * tempo_scale
		"quarrel", "bicker_quarrel", "cackle_taunt", "refuse", "claim":
			return 5.0 * tempo_scale
		"haul", "pull", "haul_cargo", "unload":
			return 3.2 * tempo_scale
		_:
			return (3.0 if chan != "locomotion" else 5.2) * tempo_scale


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
			return "posture"


func _lerp_pose(a: Dictionary, b: Dictionary, w: float) -> Dictionary:
	var out: Dictionary = b.duplicate(true)
	for vkey: String in ["root_offset", "root_euler", "torso_euler"]:
		out[vkey] = (a.get(vkey, Vector3.ZERO) as Vector3).lerp(b.get(vkey, Vector3.ZERO) as Vector3, w)
	for key: String in [
		"spine_wave", "head_pitch", "head_yaw", "head_roll", "jaw_open", "jaw_lateral",
		"tail_wag", "tail_pitch", "limb_stride", "leg_knee_flex", "leg_splay",
		"arm_swing", "arm_raise_l", "arm_raise_r", "elbow_flex_l", "elbow_flex_r",
		"wing_flap", "wing_asym_l", "wing_asym_r", "wing_unfold", "wing_ruffle",
		"ear_twitch", "shell_pulse", "core_bob",
	]:
		out[key] = lerpf(float(a.get(key, 0.0)), float(b.get(key, 0.0)), w)
	return out


func _evaluate_eye_state(family_id: String, prim: String, ambient: float, alert: float, t: float, seed_val: int) -> Dictionary:
	var darkness: float = 1.0 - clampf(ambient, 0.0, 1.0)
	var nocturnal: bool = _has_any_word_or_substr(family_id, ["leopard", "wolf", "werewolf", "vampire", "giantbat", "spider"], ["cat", "fox", "bat", "owl"])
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
	elif prim in ["tantrum", "roar", "quarrel", "bicker_quarrel", "hiss_arch_back", "bipedal_stand_roar", "chest_beat_roar", "charge"] or prim.begins_with("attack"):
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
	var is_compound: bool = _has_any_word_or_substr(family_id, ["spider", "crab", "scorpion", "beetle", "mantis", "butterfly", "firefl", "honeybee"], ["bee", "wasp", "ant"])
	var is_slit: bool = _has_any_word_or_substr(family_id, ["leopard", "tiger", "lizard", "dragon", "wyvern", "drake", "snake", "vampire"], ["cat", "fox"])
	var is_horiz: bool = _has_any_word_or_substr(family_id, ["deer", "goat", "sheep", "horse", "cattle", "camel"], ["cow", "ox", "ram"])
	var p_shape: String = "Compound" if is_compound else ("VerticalSlit" if is_slit else ("HorizontalRect" if is_horiz else "Round"))
	var p_shape_id: int = 4 if is_compound else (1 if is_slit else (2 if is_horiz else 0))
	var rim_gain: float = 0.0
	var rim_color: Color = Color(0.98, 0.78, 0.28, 1.0)
	if mood == "nocturnal" and (nocturnal or is_slit):
		rim_gain = 1.15 * open_factor
	elif mood == "hostile_crimson":
		rim_gain = 0.72 * open_factor
		rim_color = tint
	return {
		"mood": mood,
		"blink_closed": 0.0 if is_compound else blink_closed,
		"pupil_dilation": dilation,
		"pupil_shape": p_shape,
		"pupil_shape_id": p_shape_id,
		"iris_tint": tint,
		"catchlight_gain": 0.94 * open_factor,
		"night_glow": night_glow * open_factor,
		"nocturnal_rim_color": rim_color,
		"nocturnal_rim_gain": rim_gain,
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
	var p_shape_id: int = int(eye_state.get("pupil_shape_id", 0))
	var rim_col: Color = eye_state.get("nocturnal_rim_color", Color(0.98, 0.78, 0.28, 1.0)) as Color
	var rim_gain: float = float(eye_state.get("nocturnal_rim_gain", 0.0))
	for sm: ShaderMaterial in _bound_shader_materials:
		if sm != null and is_instance_valid(sm):
			sm.set_shader_parameter("eye_blink_closed", blink)
			sm.set_shader_parameter("eye_pupil_dilation", dilation)
			sm.set_shader_parameter("eye_tint_color", tint)
			sm.set_shader_parameter("eye_night_glow", glow)
			sm.set_shader_parameter("eye_catchlight_gain", catchlight)
			sm.set_shader_parameter("eye_pupil_shape", p_shape_id)
			sm.set_shader_parameter("eye_nocturnal_rim_color", rim_col)
			sm.set_shader_parameter("eye_nocturnal_rim_gain", rim_gain)


func _find_skeleton(node: Node) -> Skeleton3D:
	if node is Skeleton3D:
		return node as Skeleton3D
	for child: Node in node.get_children():
		var found: Skeleton3D = _find_skeleton(child)
		if found != null:
			return found
	return null


func _clear_skeleton_groups() -> void:
	_pelvis_bone = ""
	_torso_bones = PackedStringArray()
	_spine_bones = PackedStringArray()
	_segment_bones = PackedStringArray()
	_neck_bones = PackedStringArray()
	_head_bone = ""
	_jaw_bones = PackedStringArray()
	_ear_bones.clear()
	_arm_chains.clear()
	_leg_chains.clear()
	_wing_chains.clear()
	_tail_bones = PackedStringArray()
	_core_bones = PackedStringArray()
	_shell_bones = PackedStringArray()
	_leg_bend_signs.clear()


func _discover_skeleton(skel: Skeleton3D) -> void:
	var spines: Array = []
	var segments: Array = []
	var necks: Array = []
	var tails: Array = []
	var count: int = skel.get_bone_count()

	for idx: int in range(count):
		var bname: String = skel.get_bone_name(idx)
		_bone_indices[bname] = idx
		var lower: String = bname.to_lower()

		if lower == "pelvis" or (lower == "body" and _pelvis_bone.is_empty()):
			_pelvis_bone = bname
		elif lower == "torso" or lower == "chest":
			_torso_bones.append(bname)
		elif lower == "spine" or lower.begins_with("spine_"):
			spines.append([_extract_trailing_int(lower), bname])
		elif lower.begins_with("segment_"):
			segments.append([_extract_trailing_int(lower), bname])
		elif lower == "neck" or lower.begins_with("neck_"):
			necks.append([_extract_trailing_int(lower), bname])
		elif lower == "head":
			_head_bone = bname
		elif lower == "jaw" or lower == "beak_lower":
			_jaw_bones.append(bname)
		elif lower == "ear_l":
			_ear_bones["L"] = bname
		elif lower == "ear_r":
			_ear_bones["R"] = bname
		elif lower.begins_with("tail"):
			tails.append([_extract_trailing_int(lower), bname])
		elif lower == "core" or lower.begins_with("core_") or lower == "nucleus":
			_core_bones.append(bname)
		elif lower == "shell" or lower == "carapace" or lower == "mantle":
			_shell_bones.append(bname)
		elif lower.begins_with("arm_") or lower.begins_with("hand_"):
			_register_arm_bone(bname, lower)
		elif lower.begins_with("leg_") or lower.begins_with("thigh.") or lower.begins_with("shin.") or lower.begins_with("paw_") or lower.begins_with("hoof_") or lower.begins_with("foot_") or lower.begins_with("foot."):
			_register_leg_bone(bname, lower)
		elif lower.begins_with("wing_"):
			_register_wing_bone(bname, lower)

	spines.sort_custom(func(a: Array, b: Array) -> bool: return int(a[0]) < int(b[0]))
	segments.sort_custom(func(a: Array, b: Array) -> bool: return int(a[0]) < int(b[0]))
	necks.sort_custom(func(a: Array, b: Array) -> bool: return int(a[0]) < int(b[0]))
	tails.sort_custom(func(a: Array, b: Array) -> bool: return int(a[0]) < int(b[0]))
	for row: Variant in spines:
		_spine_bones.append(str((row as Array)[1]))
	for row: Variant in segments:
		_segment_bones.append(str((row as Array)[1]))
	for row: Variant in necks:
		_neck_bones.append(str((row as Array)[1]))
	for row: Variant in tails:
		_tail_bones.append(str((row as Array)[1]))


func _register_arm_bone(bname: String, lower: String) -> void:
	var side_key: String = "L" if (lower.contains("_l_") or lower.ends_with("_l")) else ("R" if (lower.contains("_r_") or lower.ends_with("_r")) else "")
	if side_key.is_empty():
		return
	if not _arm_chains.has(side_key):
		_arm_chains[side_key] = {"upper": "", "lower": "", "hand": ""}
	var entry: Dictionary = _arm_chains[side_key] as Dictionary
	if lower.ends_with("_upper"):
		entry["upper"] = bname
	elif lower.ends_with("_lower"):
		entry["lower"] = bname
	elif lower.begins_with("hand_"):
		entry["hand"] = bname


func _register_leg_bone(bname: String, lower: String) -> void:
	var leg_id: String = ""
	var slot: String = ""
	var side_sign: float = 1.0
	var is_hind: bool = false
	var pair_index: int = 0

	if lower.begins_with("thigh."):
		leg_id = "L" if lower.ends_with(".l") else "R"
		slot = "upper"
		side_sign = -1.0 if leg_id == "L" else 1.0
	elif lower.begins_with("shin."):
		leg_id = "L" if lower.ends_with(".l") else "R"
		slot = "lower"
		side_sign = -1.0 if leg_id == "L" else 1.0
	elif lower.begins_with("foot."):
		leg_id = "L" if lower.ends_with(".l") else "R"
		slot = "distal"
		side_sign = -1.0 if leg_id == "L" else 1.0
	elif lower.begins_with("paw_") or lower.begins_with("hoof_") or lower.begins_with("foot_"):
		var suffix: String = lower.substr(lower.find("_") + 1).to_upper()
		leg_id = suffix
		slot = "distal"
		side_sign = -1.0 if (suffix == "L" or suffix == "FL" or suffix == "BL" or suffix.begins_with("L_")) else 1.0
		is_hind = suffix == "BL" or suffix == "BR"
	elif lower.begins_with("leg_"):
		var parts: PackedStringArray = lower.split("_")
		if parts.size() >= 3:
			if parts[1] in ["fl", "fr", "bl", "br"]:
				leg_id = parts[1].to_upper()
				side_sign = -1.0 if (leg_id == "FL" or leg_id == "BL") else 1.0
				is_hind = leg_id == "BL" or leg_id == "BR"
				slot = "upper" if parts[2] == "upper" else ("lower" if parts[2] == "lower" else "distal")
			elif parts[1] in ["l", "r"] and parts.size() >= 4 and parts[2].is_valid_int():
				pair_index = int(parts[2])
				leg_id = "%s_%d" % [parts[1].to_upper(), pair_index]
				side_sign = -1.0 if parts[1] == "l" else 1.0
				is_hind = pair_index >= 3
				slot = "upper" if parts[3] == "upper" else ("lower" if parts[3] == "lower" else "distal")
			elif parts[1] in ["l", "r"]:
				leg_id = parts[1].to_upper()
				side_sign = -1.0 if leg_id == "L" else 1.0
				slot = "upper" if parts[2] == "upper" else ("lower" if parts[2] == "lower" else "distal")

	if leg_id.is_empty() or slot.is_empty():
		return
	if not _leg_chains.has(leg_id):
		_leg_chains[leg_id] = {
			"upper": "",
			"lower": "",
			"distal": "",
			"side": side_sign,
			"is_hind": is_hind,
			"pair_index": pair_index,
			"bend_sign": 1.0,
		}
	var lc: Dictionary = _leg_chains[leg_id] as Dictionary
	lc[slot] = bname


func _register_wing_bone(bname: String, lower: String) -> void:
	var side_key: String = "L" if (lower == "wing_l" or lower.begins_with("wing_l_")) else ("R" if (lower == "wing_r" or lower.begins_with("wing_r_")) else "")
	if side_key.is_empty():
		return
	if not _wing_chains.has(side_key):
		_wing_chains[side_key] = {"shoulder": "", "inner": "", "wrist": "", "tip": "", "legacy": ""}
	var wc: Dictionary = _wing_chains[side_key] as Dictionary
	if lower.ends_with("_shoulder"):
		wc["shoulder"] = bname
	elif lower.ends_with("_inner"):
		wc["inner"] = bname
	elif lower.ends_with("_wrist") or lower.ends_with("_outer"):
		wc["wrist"] = bname
	elif lower.ends_with("_tip"):
		wc["tip"] = bname
	else:
		wc["legacy"] = bname


func _infer_all_leg_bend_signs() -> void:
	if _target_root != null and _target_root.has_meta("bend_sign"):
		var forced: float = 1.0 if float(_target_root.get_meta("bend_sign")) >= 0.0 else -1.0
		for lid: Variant in _leg_chains.keys():
			set_leg_bend_sign(str(lid), forced)
		return

	for lid_var: Variant in _leg_chains.keys():
		var lid: String = str(lid_var)
		var lc: Dictionary = _leg_chains[lid] as Dictionary
		var inferred: float = _infer_leg_bend_sign_from_rest(lid, lc)
		_leg_bend_signs[lid] = inferred
		lc["bend_sign"] = inferred


func _infer_leg_bend_sign_from_rest(leg_id: String, lc: Dictionary) -> float:
	if _skeleton != null and is_instance_valid(_skeleton):
		var up_name: String = str(lc.get("upper", ""))
		var lo_name: String = str(lc.get("lower", ""))
		var di_name: String = str(lc.get("distal", ""))
		if _bone_indices.has(up_name) and _bone_indices.has(lo_name):
			var up_idx: int = int(_bone_indices[up_name])
			var lo_idx: int = int(_bone_indices[lo_name])
			var up_pos: Vector3 = _skeleton.get_bone_global_rest(up_idx).origin
			var lo_pos: Vector3 = _skeleton.get_bone_global_rest(lo_idx).origin
			var a: Vector3 = lo_pos - up_pos
			if _bone_indices.has(di_name):
				var di_idx: int = int(_bone_indices[di_name])
				var di_pos: Vector3 = _skeleton.get_bone_global_rest(di_idx).origin
				var b: Vector3 = di_pos - lo_pos
				var rest_cross: float = a.z * (-b.y) - b.z * (-a.y)
				if absf(rest_cross) > 0.001:
					return 1.0 if rest_cross > 0.0 else -1.0
			elif absf(a.z) > 0.001:
				return 1.0 if a.z > 0.0 else -1.0
	return _infer_leg_bend_sign_fallback(leg_id)


func _infer_leg_bend_sign_fallback(leg_id: String) -> float:
	var arch: String = _archetype
	if arch in ["avian", "avian_winged", "winged_drake", "digitigrade_biped"]:
		return -1.0
	if _has_any_word_or_substr(_family_id, ["sparrow", "chicken", "rooster", "duck", "goose", "crane", "eagle", "hawk", "falcon", "harpy", "wyvern", "drake", "cockatrice", "werewolf", "satyr", "goatman", "gnoll", "kobold"], ["hen", "owl", "roc", "bat"]):
		return -1.0
	if leg_id == "BL" or leg_id == "BR":
		return -1.0
	return 1.0


func _measure_body_dimensions(target_root: Node3D) -> void:
	if target_root.has_meta("body_height_m") and target_root.has_meta("body_length_m"):
		_body_height_m = maxf(0.08, float(target_root.get_meta("body_height_m")))
		_body_length_m = maxf(0.08, float(target_root.get_meta("body_length_m")))
		_has_explicit_dimensions = true
		return

	if _skeleton != null and is_instance_valid(_skeleton) and _skeleton.get_bone_count() >= 3:
		var min_v := Vector3(INF, INF, INF)
		var max_v := Vector3(-INF, -INF, -INF)
		for idx: int in range(_skeleton.get_bone_count()):
			var p: Vector3 = _skeleton.get_bone_global_rest(idx).origin
			min_v.x = minf(min_v.x, p.x)
			min_v.y = minf(min_v.y, p.y)
			min_v.z = minf(min_v.z, p.z)
			max_v.x = maxf(max_v.x, p.x)
			max_v.y = maxf(max_v.y, p.y)
			max_v.z = maxf(max_v.z, p.z)
		var span_y: float = max_v.y - min_v.y
		var span_z: float = max_v.z - min_v.z
		if span_y > 0.04:
			_body_height_m = maxf(0.08, span_y)
			_body_length_m = maxf(0.08, maxf(span_z, span_y * 0.55))
			_has_explicit_dimensions = true
			return

	var defaults: Dictionary = _resolve_family_defaults(_family_id)
	_body_height_m = float(defaults["height_m"])
	_body_length_m = float(defaults["length_m"])


func _recompute_mass_scale() -> void:
	var raw: float = pow(maxf(0.01, _body_height_m * _body_length_m), 0.28)
	_mass_scale = clampf(raw, 0.5, 2.2)
	_breath_hz = clampf(0.46 / pow(_mass_scale, 0.45), 0.28, 0.55)


func _is_floating_or_aquatic() -> bool:
	return _archetype in ["floating_ethereal", "slime_elemental", "aquatic", "serpentine_aquatic"] or _leg_chains.is_empty() and _archetype == "serpentine"


func _resolve_attack_style_from_primitive(prim: String) -> String:
	var stripped: String = prim.substr(7) if prim.begins_with("attack_") else prim
	if ATTACK_STYLES.has(stripped):
		return stripped
	match prim:
		"attack_bite":
			return "canid_lunge_bite"
		"attack_pounce":
			return "feline_pounce_rake"
		"attack_claw_l", "attack_claw_r":
			return "bear_maul"
		"attack_tail_sweep":
			return "tail_whip"
		"attack_wing_gust":
			return "raptor_talon_dive"
		"attack_stomp":
			return "hoof_kick" if _archetype == "quadruped" else "club_overhead"
		_:
			return _attack_style


func _attack_style_kinematics(style: String) -> Dictionary:
	match style:
		"antler_gore":
			return {"windup": 0.42, "strike": 0.22, "recovery": 0.44, "lunge_frac": 0.34, "drop_frac": 0.08}
		"horn_butt":
			return {"windup": 0.46, "strike": 0.20, "recovery": 0.48, "lunge_frac": 0.30, "drop_frac": 0.09}
		"hoof_kick":
			return {"windup": 0.34, "strike": 0.16, "recovery": 0.40, "lunge_frac": 0.16, "drop_frac": 0.06}
		"bear_maul":
			return {"windup": 0.52, "strike": 0.24, "recovery": 0.56, "lunge_frac": 0.28, "drop_frac": 0.05}
		"canid_lunge_bite":
			return {"windup": 0.30, "strike": 0.16, "recovery": 0.36, "lunge_frac": 0.42, "drop_frac": 0.10}
		"feline_pounce_rake":
			return {"windup": 0.32, "strike": 0.18, "recovery": 0.34, "lunge_frac": 0.48, "drop_frac": 0.12}
		"tusk_gore":
			return {"windup": 0.36, "strike": 0.18, "recovery": 0.40, "lunge_frac": 0.36, "drop_frac": 0.10}
		"beak_peck_spur":
			return {"windup": 0.24, "strike": 0.12, "recovery": 0.28, "lunge_frac": 0.26, "drop_frac": 0.06}
		"raptor_talon_dive":
			return {"windup": 0.34, "strike": 0.18, "recovery": 0.38, "lunge_frac": 0.46, "drop_frac": 0.05}
		"spider_fang_stab":
			return {"windup": 0.26, "strike": 0.14, "recovery": 0.30, "lunge_frac": 0.28, "drop_frac": 0.08}
		"tongue_snap":
			return {"windup": 0.22, "strike": 0.11, "recovery": 0.26, "lunge_frac": 0.22, "drop_frac": 0.08}
		"slime_body_slam":
			return {"windup": 0.44, "strike": 0.22, "recovery": 0.46, "lunge_frac": 0.30, "drop_frac": 0.10}
		"tail_whip":
			return {"windup": 0.38, "strike": 0.20, "recovery": 0.42, "lunge_frac": 0.18, "drop_frac": 0.06}
		"club_overhead":
			return {"windup": 0.56, "strike": 0.24, "recovery": 0.58, "lunge_frac": 0.24, "drop_frac": 0.08}
		"nimble_stab":
			return {"windup": 0.26, "strike": 0.13, "recovery": 0.28, "lunge_frac": 0.32, "drop_frac": 0.07}
		"shield_bash":
			return {"windup": 0.36, "strike": 0.18, "recovery": 0.38, "lunge_frac": 0.26, "drop_frac": 0.06}
		_:
			return {"windup": 0.36, "strike": 0.18, "recovery": 0.40, "lunge_frac": 0.28, "drop_frac": 0.08}


func _resolve_family_defaults(fam: String) -> Dictionary:
	if fam.contains("frog") or fam.contains("toad"):
		return {"archetype": "quadruped", "attack_style": "tongue_snap", "height_m": 0.12, "length_m": 0.16}
	if fam.contains("ogre") or fam.contains("troll") or fam.contains("cyclops"):
		return {"archetype": "biped", "attack_style": "club_overhead", "height_m": 3.20, "length_m": 1.75}
	if fam.contains("goblin") or fam.contains("kobold"):
		return {"archetype": "biped", "attack_style": "nimble_stab", "height_m": 1.05, "length_m": 0.55}
	if fam.contains("sparrow") or fam.contains("songbird"):
		return {"archetype": "avian_winged", "attack_style": "beak_peck_spur", "height_m": 0.21, "length_m": 0.28}
	if fam.contains("chicken") or fam.contains("duck") or fam.contains("crane") or fam.contains("goose") or fam.contains("bird") or fam.contains("avian"):
		return {"archetype": "avian_winged", "attack_style": "beak_peck_spur", "height_m": 0.48, "length_m": 0.65}
	if fam.contains("eagle") or fam.contains("hawk") or fam.contains("harpy") or fam.contains("wyvern") or fam.contains("griffin"):
		return {"archetype": "avian_winged", "attack_style": "raptor_talon_dive", "height_m": 1.35, "length_m": 1.85}
	if fam.contains("cattle") or fam.contains("sheep") or fam.contains("goat") or _has_any_word_or_substr(fam, ["buffalo", "rhino"], ["cow", "ox", "ram", "bull"]):
		return {"archetype": "quadruped", "attack_style": "horn_butt", "height_m": 1.38, "length_m": 2.20}
	if fam.contains("deer") or fam.contains("stag") or fam.contains("moose"):
		return {"archetype": "quadruped", "attack_style": "antler_gore", "height_m": 1.62, "length_m": 1.55}
	if fam.contains("horse") or fam.contains("donkey") or fam.contains("pony"):
		return {"archetype": "quadruped", "attack_style": "hoof_kick", "height_m": 1.72, "length_m": 2.30}
	if fam.contains("bear"):
		return {"archetype": "quadruped", "attack_style": "bear_maul", "height_m": 1.55, "length_m": 2.35}
	if fam.contains("boar") or _has_any_word_or_substr(fam, ["piglet"], ["pig"]):
		return {"archetype": "quadruped", "attack_style": "tusk_gore", "height_m": 0.88, "length_m": 1.50}
	if fam.contains("wolf") or fam.contains("hound") or _has_any_word_or_substr(fam, ["warg"], ["fox", "dog"]):
		return {"archetype": "quadruped", "attack_style": "canid_lunge_bite", "height_m": 0.92, "length_m": 1.65}
	if fam.contains("leopard") or fam.contains("tiger") or fam.contains("lion") or _has_any_word_or_substr(fam, [], ["cat"]):
		return {"archetype": "quadruped", "attack_style": "feline_pounce_rake", "height_m": 0.42, "length_m": 0.78}
	if fam.contains("spider") or fam.contains("crab") or fam.contains("scorpion"):
		return {"archetype": "crustacean_arachnid", "attack_style": "spider_fang_stab", "height_m": 0.62, "length_m": 1.15}
	if fam.contains("slime") or fam.contains("elemental") or fam.contains("ghost"):
		return {"archetype": "floating_ethereal", "attack_style": "slime_body_slam", "height_m": 0.78, "length_m": 0.85}
	if fam.contains("fish") or fam.contains("shark") or fam.contains("whale") or fam.contains("snake") or fam.contains("serpent"):
		return {"archetype": "aquatic", "attack_style": "tail_whip", "height_m": 0.60, "length_m": 1.60}
	if fam.contains("human") or fam.contains("elf") or fam.contains("dwarf") or fam.contains("bandit") or fam.contains("skeleton"):
		return {"archetype": "biped", "attack_style": "shield_bash", "height_m": 1.75, "length_m": 0.65}
	return {"archetype": "quadruped", "attack_style": "canid_lunge_bite", "height_m": 1.0, "length_m": 1.2}


func _has_any_word_or_substr(haystack: String, substrs: Array, words: Array) -> bool:
	if haystack.is_empty():
		return false
	for sub: Variant in substrs:
		if haystack.contains(str(sub)):
			return true
	var parts: PackedStringArray = haystack.split("_")
	for w: Variant in words:
		if parts.has(str(w)):
			return true
	return false


func _extract_trailing_int(text: String) -> int:
	var parts: PackedStringArray = text.split("_")
	if parts.size() > 1 and parts[parts.size() - 1].is_valid_int():
		return int(parts[parts.size() - 1])
	return 0


func _smooth01(t: float) -> float:
	var u: float = clampf(t, 0.0, 1.0)
	return u * u * (3.0 - 2.0 * u)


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


# ============================================================================
# Ticket 312B: Unified 6-Stage Pose Pipeline (bind_skeleton & sample_pose)
# bind pose -> gait -> habit & equipment -> contact IK (1mm) -> constraints -> facial (Option B eye)
# ============================================================================

const _SkeletonPoseScript = preload("res://scripts/skeleton_pose.gd")
const _ContactIkScript = preload("res://scripts/contact_ik.gd")
const _FacialChannelsScript = preload("res://scripts/facial_channels.gd")

var _w312b_pose: Variant = null
var _w312b_ik: Variant = null
var _w312b_facial: Variant = null
var _w312b_motion_set: Dictionary = {}
var _w312b_bound_material: ShaderMaterial = null


func bind_skeleton(nodes: Variant, motion_set: Dictionary) -> Dictionary:
	_w312b_motion_set = motion_set.duplicate(true)
	_w312b_pose = _SkeletonPoseScript.new()
	_w312b_ik = _ContactIkScript.new()
	_w312b_facial = _FacialChannelsScript.new()
	var clone_key: String = str(motion_set.get("clone_id", str(get_instance_id())))
	var bind_res: Dictionary = _w312b_pose.bind(nodes, _w312b_motion_set, clone_key)
	var cap: Dictionary = _w312b_motion_set.get("capability", {})
	var mp: Dictionary = _w312b_motion_set.get("motion_profile", _w312b_motion_set.get("motionProfile", {}))
	var has_ears_flag: bool = bool(_w312b_motion_set.get("has_ears", cap.get("has_ears", true)))
	var droop: float = float(mp.get("ear_droop_rad", _w312b_motion_set.get("ear_droop_rad", 0.0)))
	var recess_vox: int = int(mp.get("orbital_socket_depth_vox", _w312b_motion_set.get("orbital_socket_depth_vox", 1)))
	var p_shape: String = str(mp.get("pupilShape", mp.get("pupil_shape", _w312b_motion_set.get("pupil_shape", "Round"))))
	var is_noc: bool = bool(mp.get("nocturnal", _w312b_motion_set.get("nocturnal", false)))
	var iris_c: Color = Color(0.92, 0.72, 0.24, 1.0)
	var raw_iris: Variant = mp.get("iris_color", _w312b_motion_set.get("iris_color", null))
	if raw_iris is Color:
		iris_c = raw_iris as Color
	_w312b_facial.configure_species(has_ears_flag, droop, recess_vox, p_shape, iris_c, is_noc)
	if nodes is Dictionary and nodes.has("shader_material") and nodes["shader_material"] is ShaderMaterial:
		_w312b_bound_material = nodes["shader_material"]
	else:
		_w312b_bound_material = null
	return bind_res


func sample_pose(cue: Dictionary, t: float, contacts: Array = []) -> Dictionary:
	if _w312b_pose == null:
		bind_skeleton({}, {})
	# Stage 1: Bind pose reset
	_w312b_pose.reset_to_bind_pose()
	# Stage 2: Gait stage (Turn 25 anatomicalPreset / bendSign / attackStyle)
	_w312b_pose.apply_gait_stage(cue, t)
	# Stage 3: Habit & equipment stage (4-segment wingBind / weapon trail)
	_w312b_pose.apply_habit_and_equipment_stage(cue, t)
	# Stage 4: Ground Contact IK (strict 1 mm = 0.001 m tolerance)
	var reach_m: float = float(_w312b_motion_set.get("max_leg_reach_m", maxf(0.20, _w312b_pose.body_height_m * 0.85)))
	var ik_res: Dictionary = _w312b_ik.solve_contacts(_w312b_pose, contacts, _w312b_pose.bend_sign, reach_m)
	# Stage 5: Joint constraints (elbow <= 0, knee bendSign lock, wing overfold clamp)
	var constraint_res: Dictionary = _w312b_pose.apply_joint_constraints()
	# Stage 6: Eye (Option B micro-voxel), ear, mouth closure, and 17 expressions
	var expr: String = str(cue.get("expression", "neutral"))
	var eye_state: String = str(cue.get("eye_state", "normal"))
	var prim: String = str(cue.get("primitive", "idle"))
	var dist_m: float = float(cue.get("distance_m", 1.5))
	var facial_res: Dictionary = _w312b_facial.sample(expr, t, eye_state, prim, dist_m)
	if _w312b_bound_material != null:
		_w312b_facial.apply_to_shader_material(_w312b_bound_material)

	return {
		"ok": bool(ik_res.get("ok", true)),
		"reject_reason": str(ik_res.get("reason", "")),
		"instance_id": _w312b_pose.instance_id,
		"path_mode": _w312b_pose.path_mode,
		"anatomical_preset": _w312b_pose.anatomical_preset,
		"bend_sign": _w312b_pose.bend_sign,
		"wing_bind": _w312b_pose.wing_bind,
		"attack_style": _w312b_pose.attack_style,
		"bone_rotations": _w312b_pose.bone_rotations.duplicate(true),
		"transforms": _w312b_pose.current_transforms.duplicate(true),
		"local_spaces": _w312b_pose.local_spaces.duplicate(true),
		"wing_segment_angles_deg": _w312b_pose.wing_segment_angles_deg.duplicate(),
		"weapon_trail_points": _w312b_pose.weapon_trail_points.duplicate(),
		"contact_ik": ik_res,
		"constraints": constraint_res,
		"facial": facial_res,
	}
