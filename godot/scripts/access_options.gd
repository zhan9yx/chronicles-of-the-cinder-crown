class_name AccessOptions
extends Node

const VALID_LOCALES: Array[String] = ["zh-CN", "en-US", "ja-JP"]
const VALID_COLORBLIND_PRESETS: Array[String] = ["none", "protanopia", "deuteranopia", "tritanopia"]
const VALID_DEVICES: Array[String] = ["keyboard", "gamepad"]

const DEFAULT_KEYBOARD_BINDINGS: Dictionary = {
	"move_forward": "W",
	"move_back": "S",
	"move_left": "A",
	"move_right": "D",
	"interact": "E",
	"attack": "MouseLeft",
	"dodge": "Space",
	"rally_call": "R",
	"open_menu": "Escape",
	"confirm": "Enter",
	"cancel": "Backspace",
}

const DEFAULT_GAMEPAD_BINDINGS: Dictionary = {
	"move_forward": "LeftStickUp",
	"move_back": "LeftStickDown",
	"move_left": "LeftStickLeft",
	"move_right": "LeftStickRight",
	"interact": "JoyA",
	"attack": "JoyX",
	"dodge": "JoyB",
	"rally_call": "JoyLB",
	"open_menu": "JoyStart",
	"confirm": "JoyA",
	"cancel": "JoyB",
}

const COLORBLIND_MARKER_SHAPES: Dictionary = {
	"ally": "circle_solid",
	"enemy": "diamond_stripe",
	"objective": "triangle_hollow",
	"hazard": "square_cross",
}

const LOCALIZED_LABELS: Dictionary = {
	"zh-CN": {
		"route_ember_watch": "烬望要塞巡路",
		"quest_ember_beacon": "点亮烬火烽燧",
		"region_ashfen": "灰沼边疆",
		"room_watchtower": "守望塔庭院",
		"encounter_cinder_skirmish": "烬甲前哨遭遇战",
		"menu_pause": "暂停菜单",
	},
	"en-US": {
		"route_ember_watch": "Ember Watch Campaign Route",
		"quest_ember_beacon": "Ignite the Cinder Beacon",
		"region_ashfen": "Ashfen Frontier",
		"room_watchtower": "Watchtower Courtyard",
		"encounter_cinder_skirmish": "Cinder Vanguard Skirmish",
		"menu_pause": "Pause Menu",
	},
	"ja-JP": {
		"route_ember_watch": "灰望砦キャンペーン経路",
		"quest_ember_beacon": "燼火の狼煙を灯す",
		"region_ashfen": "灰沼の辺境",
		"room_watchtower": "監視塔の中庭",
		"encounter_cinder_skirmish": "燼甲前哨の遭遇戦",
		"menu_pause": "ポーズメニュー",
	},
}

var locale: String = "zh-CN"
var high_contrast: bool = false
var subtitles_enabled: bool = true
var subtitle_speaker_prefix: bool = true
var font_scale: float = 1.0
var subtitle_scale: float = 1.0
var colorblind_preset: String = "none"
var colorblind_markers: bool = false
var rumble_enabled: bool = true
var rumble_strength: float = 0.8
var reduced_motion: bool = false
var camera_shake_enabled: bool = true

var _bindings: Dictionary = {}


func _init() -> void:
	reset_defaults()


func reset_defaults() -> void:
	locale = "zh-CN"
	high_contrast = false
	subtitles_enabled = true
	subtitle_speaker_prefix = true
	font_scale = 1.0
	subtitle_scale = 1.0
	colorblind_preset = "none"
	colorblind_markers = false
	rumble_enabled = true
	rumble_strength = 0.8
	reduced_motion = false
	camera_shake_enabled = true
	_bindings = {
		"keyboard": DEFAULT_KEYBOARD_BINDINGS.duplicate(true),
		"gamepad": DEFAULT_GAMEPAD_BINDINGS.duplicate(true),
	}


func apply_options(opts: Dictionary) -> Dictionary:
	var rejected: Array[String] = []

	if opts.has("locale"):
		var loc_res: Dictionary = set_locale(str(opts["locale"]))
		if not loc_res.get("ok", false):
			rejected.append("locale")

	if opts.has("high_contrast"):
		high_contrast = bool(opts["high_contrast"])

	if opts.has("subtitles_enabled"):
		subtitles_enabled = bool(opts["subtitles_enabled"])

	if opts.has("subtitle_speaker_prefix"):
		subtitle_speaker_prefix = bool(opts["subtitle_speaker_prefix"])

	if opts.has("font_scale"):
		font_scale = clampf(float(opts["font_scale"]), 1.0, 1.5)

	if opts.has("subtitle_scale"):
		subtitle_scale = clampf(float(opts["subtitle_scale"]), 1.0, 1.5)

	if opts.has("colorblind_preset"):
		var preset: String = str(opts["colorblind_preset"])
		if VALID_COLORBLIND_PRESETS.has(preset):
			colorblind_preset = preset
		else:
			rejected.append("colorblind_preset")

	if opts.has("colorblind_markers"):
		colorblind_markers = bool(opts["colorblind_markers"])

	if opts.has("rumble_enabled"):
		rumble_enabled = bool(opts["rumble_enabled"])

	if opts.has("rumble_strength"):
		rumble_strength = clampf(float(opts["rumble_strength"]), 0.0, 1.0)

	if opts.has("reduced_motion"):
		reduced_motion = bool(opts["reduced_motion"])

	if opts.has("camera_shake_enabled"):
		camera_shake_enabled = bool(opts["camera_shake_enabled"])

	return {
		"ok": rejected.is_empty(),
		"rejected": rejected,
		"snapshot": to_dict(),
	}


func set_locale(locale_code: String) -> Dictionary:
	if not VALID_LOCALES.has(locale_code):
		return {
			"ok": false,
			"reason": "unsupported_locale",
			"locale": locale,
		}
	locale = locale_code
	return {
		"ok": true,
		"locale": locale,
	}


func localize_label(canonical_id: String) -> String:
	var table: Dictionary = LOCALIZED_LABELS.get(locale, {})
	if table.has(canonical_id):
		return str(table[canonical_id])
	return canonical_id


func verify_canonical_ids_unchanged(before_ids: Dictionary, after_ids: Dictionary) -> Dictionary:
	var drifted: Array[String] = []
	for key in before_ids.keys():
		if not after_ids.has(key) or str(before_ids[key]) != str(after_ids[key]):
			drifted.append(str(key))
	for key in after_ids.keys():
		if not before_ids.has(key) and not drifted.has(str(key)):
			drifted.append(str(key))
	return {
		"ok": drifted.is_empty(),
		"drifted_keys": drifted,
		"locale": locale,
	}


func effective_camera_shake() -> bool:
	return camera_shake_enabled and not reduced_motion


func effective_rumble_strength() -> float:
	if not rumble_enabled:
		return 0.0
	return rumble_strength


func marker_for_faction(faction_id: String) -> Dictionary:
	var shape: String = str(COLORBLIND_MARKER_SHAPES.get(faction_id, "ring_dashed"))
	return {
		"faction_id": faction_id,
		"preset": colorblind_preset,
		"markers_enabled": colorblind_markers,
		"shape": shape if colorblind_markers else "color_only",
	}


func get_binding(device: String, action_id: String) -> String:
	if not _bindings.has(device):
		return ""
	var dev_map: Dictionary = _bindings[device]
	return str(dev_map.get(action_id, ""))


func rebind_action(device: String, action_id: String, new_binding: String) -> Dictionary:
	if not VALID_DEVICES.has(device):
		return {"ok": false, "reason": "invalid_device"}
	var dev_map: Dictionary = _bindings[device]
	if not dev_map.has(action_id):
		return {"ok": false, "reason": "unknown_action"}
	var trimmed: String = new_binding.strip_edges()
	if trimmed.is_empty():
		return {"ok": false, "reason": "empty_binding"}

	# Prevent silent conflict with distinct primary gameplay actions (allow confirm/interact sharing on gamepad defaults)
	for existing_action in dev_map.keys():
		if str(existing_action) == action_id:
			continue
		if str(dev_map[existing_action]) == trimmed:
			var is_allowed_ui_pair: bool = (
				device == "gamepad"
				and ((action_id == "confirm" and str(existing_action) == "interact")
				or (action_id == "interact" and str(existing_action) == "confirm")
				or (action_id == "cancel" and str(existing_action) == "dodge")
				or (action_id == "dodge" and str(existing_action) == "cancel"))
			)
			if not is_allowed_ui_pair:
				return {
					"ok": false,
					"reason": "binding_conflict",
					"conflict_action": str(existing_action),
				}

	var previous: String = str(dev_map[action_id])
	dev_map[action_id] = trimmed
	_bindings[device] = dev_map
	return {
		"ok": true,
		"device": device,
		"action_id": action_id,
		"previous": previous,
		"binding": trimmed,
	}


func reset_bindings(device: String = "") -> Dictionary:
	if device.is_empty():
		_bindings["keyboard"] = DEFAULT_KEYBOARD_BINDINGS.duplicate(true)
		_bindings["gamepad"] = DEFAULT_GAMEPAD_BINDINGS.duplicate(true)
		return {"ok": true, "device": "all"}
	if device == "keyboard":
		_bindings["keyboard"] = DEFAULT_KEYBOARD_BINDINGS.duplicate(true)
		return {"ok": true, "device": "keyboard"}
	if device == "gamepad":
		_bindings["gamepad"] = DEFAULT_GAMEPAD_BINDINGS.duplicate(true)
		return {"ok": true, "device": "gamepad"}
	return {"ok": false, "reason": "invalid_device"}


func recover_menu(device: String) -> Dictionary:
	if not VALID_DEVICES.has(device):
		return {"ok": false, "reason": "invalid_device", "menu_opened": false}
	var dev_map: Dictionary = _bindings[device]
	var binding: String = str(dev_map.get("open_menu", "")).strip_edges()
	var restored: bool = false
	if binding.is_empty():
		binding = str(DEFAULT_KEYBOARD_BINDINGS["open_menu"]) if device == "keyboard" else str(DEFAULT_GAMEPAD_BINDINGS["open_menu"])
		dev_map["open_menu"] = binding
		_bindings[device] = dev_map
		restored = true
	return {
		"ok": true,
		"device": device,
		"action_id": "open_menu",
		"binding": binding,
		"restored_default": restored,
		"menu_opened": true,
		"menu_label": localize_label("menu_pause"),
	}


func apply_to_seed_game(game_node: Node) -> Dictionary:
	if game_node == null or not game_node.has_method("apply_settings"):
		return {"ok": false, "reason": "seed_game_missing"}
	return game_node.apply_settings({
		"locale": locale,
		"high_contrast": high_contrast,
		"subtitles_enabled": subtitles_enabled,
		"font_scale": font_scale,
		"subtitle_scale": subtitle_scale,
		"colorblind_preset": colorblind_preset,
		"colorblind_markers": colorblind_markers,
		"rumble_enabled": rumble_enabled,
		"rumble_strength": effective_rumble_strength(),
		"reduced_motion": reduced_motion,
		"camera_shake_enabled": effective_camera_shake(),
	})


func to_dict() -> Dictionary:
	return {
		"locale": locale,
		"high_contrast": high_contrast,
		"subtitles_enabled": subtitles_enabled,
		"subtitle_speaker_prefix": subtitle_speaker_prefix,
		"font_scale": font_scale,
		"subtitle_scale": subtitle_scale,
		"colorblind_preset": colorblind_preset,
		"colorblind_markers": colorblind_markers,
		"rumble_enabled": rumble_enabled,
		"rumble_strength": rumble_strength,
		"effective_rumble": effective_rumble_strength(),
		"reduced_motion": reduced_motion,
		"camera_shake_enabled": camera_shake_enabled,
		"effective_camera_shake": effective_camera_shake(),
		"bindings": _bindings.duplicate(true),
	}
