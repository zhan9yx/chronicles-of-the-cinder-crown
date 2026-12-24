class_name SeedDesktopLiveControls
extends Node

## Wave C Seat 1: Desktop Real-GPU Live Controls, Style A/B/C Switcher,
## Instant Hero Vista Teleports, Clean HUD Toggle & Native GPU Screenshots.
##
## Mounted as the last child of DesktopMain when SeedWorldMain enters gameplay so
## reverse-tree _input(event) cleanly handles:
## - F1: Clean HUD Toggle (hide/restore HUD chrome for unobstructed scenic screenshots)
## - F6: Live Visual Style A/B/C Switcher (updates SeedLightingFrame + SeedGroundMaterialBinding)
## - F7: Instant Hero Vista Teleport Cycle (reads canonical coords from visual_tour_v07.json &
##       relief_camera_probes.json + safely snaps above bearing surface + restores play position)
## - F8: Instant Native GPU Screenshot (user://screenshots/ + optional ./screenshots/ mirror;
##       honestly skipped with structured no-op under --headless / Dummy renderer)
##
## Preserves F2 (quality tier), F3 (status pill toggle), and F5/F9 (quick save/load) 100% intact.
## Strictly duck-typed against world_root & hud (WeakRef bindings, zero orphan leaks).
##
## Developer mode (M3-12): every hotkey above, the telemetry pill and the world's own
## debug keys (F3 telemetry, F6 water style, F7 race cycle, F8 district jump, F10
## weather event) belong to developers. Player mode is the default; F12, the
## --dev-controls flag or SEED_DEV_CONTROLS=1 turns developer mode on. Script runs
## (--script) are automated QA and start in developer mode unless --player-ui is given.

signal style_preset_changed(style_code: String, style_info: Dictionary)
signal hero_vista_teleported(vista_id: String, vista_info: Dictionary)
signal screenshot_completed(receipt: Dictionary)
signal clean_hud_toggled(hidden: bool)
signal dev_mode_changed(enabled: bool)

const VISUAL_TOUR_V07_PATH: String = "res://data/visual_tour_v07.json"
const RELIEF_CAMERA_PROBES_PATH: String = "res://data/relief_camera_probes.json"
const USER_SCREENSHOT_DIR: String = "user://screenshots"
const SAFE_FOOT_CLEARANCE_M: float = 0.15
const DEFAULT_EYE_HEIGHT_M: float = 1.62
const TOAST_DURATION_S: float = 3.0
const STATUS_PILL_UPDATE_INTERVAL_S: float = 0.20

const STYLE_ORDER: Array[String] = ["A", "B", "C"]

const DEV_CONTROLS_FLAG: String = "--dev-controls"
const PLAYER_UI_FLAG: String = "--player-ui"
const DEV_CONTROLS_ENV: String = "SEED_DEV_CONTROLS"
const DEV_MODE_KEY: Key = KEY_F12
## Consumed without effect in player mode so they never reach world debug handlers.
const PLAYER_MODE_SILENCED_KEYS: Array[Key] = [KEY_F3, KEY_F6, KEY_F7, KEY_F8, KEY_F10]

const STYLE_DEFINITIONS: Dictionary = {
	"A": {
		"code": "A",
		"id": "mediterranean_limestone",
		"title": "Mediterranean Limestone",
		"summary": "Nest-City sunlit limestone & terracotta",
		"lighting_preset": "A_crisp_daylight",
		"ground_preset": "A_precision_flagstone",
		"palette_preset": "A_nest_capital",
		"regional_style_preset": 0,
		"default_hour": 11.0,
		"default_weather_id": "clear",
		"weather_index": 0,
	},
	"B": {
		"code": "B",
		"id": "aldermere_slate",
		"title": "Aldermere Slate",
		"summary": "Warm stone, blue-slate spires & crisp dark cliffs",
		"lighting_preset": "B_warm_sun_cool_sky",
		"ground_preset": "B_weathered_cobble_moss",
		"palette_preset": "B_aldermere_hybrid",
		"regional_style_preset": 1,
		"default_hour": 16.25,
		"default_weather_id": "clear",
		"weather_index": 0,
	},
	"C": {
		"code": "C",
		"id": "seed_voxel_strata",
		"title": "Seed Voxel Strata",
		"summary": "Bold voxel strata, lush forest floor & crisp warm/cool shadows",
		"lighting_preset": "C_soft_overcast_wet_stone",
		"ground_preset": "C_rough_stone_earth",
		"palette_preset": "C_emberfall_crisp",
		"regional_style_preset": 2,
		"default_hour": 13.5,
		"default_weather_id": "overcast",
		"weather_index": 1,
	},
}

## Canonical Hero Vista order; coordinates are ALWAYS read dynamically from
## res://data/visual_tour_v07.json and res://data/relief_camera_probes.json.
const HERO_VISTA_SPECS: Array[Dictionary] = [
	{"id": "H1", "camera_id": "H1", "label": "H1 Hydro-Mill", "slug": "H1_hydro_mill"},
	{"id": "H2", "camera_id": "H2", "label": "H2 South Bluff Harbor", "slug": "H2_south_bluff_harbor"},
	{"id": "H3", "camera_id": "H3", "label": "H3 Guild Corner Citadel", "slug": "H3_guild_corner_citadel"},
	{"id": "Market", "camera_id": "Market", "label": "Market Plaza", "slug": "Market_plaza"},
	{"id": "HarborDock", "camera_id": "V2", "label": "Harbor Dock", "slug": "Harbor_dock"},
]

var _world_ref: WeakRef = null
var _hud_ref: WeakRef = null
var _world_exit_connected: bool = false
var _quality_signal_connected: bool = false
var _post_draw_connected: bool = false

var _visual_tour_active: bool = false
var _active_style_code: String = "B"
var _user_selected_style: bool = false
var _active_quality_tier: String = "High"
var _clean_hud_hidden: bool = false
var _dev_mode_enabled: bool = false
var _dev_mode_source: String = "player_default"

var _vista_entries: Array[Dictionary] = []
var _vista_cycle_index: int = -1
var _saved_play_pose: Dictionary = {}
var _has_saved_play_pose: bool = false

var _smoothed_frame_ms: float = 16.67
var _pill_update_accum: float = 0.0
var _style_guard_accum: float = 0.0

var _pending_screenshot_meta: Dictionary = {}
var _last_screenshot_receipt: Dictionary = {}
var _last_style_report: Dictionary = {}
var _last_vista_report: Dictionary = {}

var _ground_binding: SeedGroundMaterialBinding = null


func _init() -> void:
	apply_launch_policy(OS.get_cmdline_args(), OS.get_cmdline_user_args(), OS.get_environment(DEV_CONTROLS_ENV))


func _ready() -> void:
	set_process(false)
	set_process_input(true)
	_reload_canonical_vistas()


func _exit_tree() -> void:
	cleanup()


func _process(delta: float) -> void:
	var world: Node = get_bound_world()
	if world == null:
		detach_world()
		return
	if _is_visual_tour_blocking():
		return

	var dt_ms: float = clampf(delta * 1000.0, 0.05, 500.0)
	_smoothed_frame_ms = lerpf(_smoothed_frame_ms, dt_ms, 0.18)

	_pill_update_accum += delta
	if _pill_update_accum >= STATUS_PILL_UPDATE_INTERVAL_S:
		_pill_update_accum = 0.0
		_sync_quality_from_world(world)
		_push_hud_status_pill()

	if _user_selected_style:
		_style_guard_accum += delta
		if _style_guard_accum >= 0.45:
			_style_guard_accum = 0.0
			_ensure_selected_lighting_preset_intact(world)


func _input(event: InputEvent) -> void:
	if not (event is InputEventKey):
		return
	var kev: InputEventKey = event as InputEventKey
	if not kev.pressed or kev.echo:
		return
	if kev.ctrl_pressed or kev.alt_pressed or kev.meta_pressed:
		return
	if get_bound_world() == null:
		return
	if _is_visual_tour_blocking():
		return

	var code: Key = kev.physical_keycode if kev.physical_keycode != KEY_NONE else kev.keycode
	var handled: bool = handle_live_hotkey(code)
	if handled:
		var vp: Viewport = get_viewport()
		if vp != null:
			vp.set_input_as_handled()


# ============================================================================
# Lifecycle & Duck-Typed World / HUD Binding
# ============================================================================

func attach_world(world_root: Node, hud_override: Node = null) -> void:
	detach_world()
	if world_root == null or not is_instance_valid(world_root):
		return

	_world_ref = weakref(world_root)
	if hud_override != null and is_instance_valid(hud_override):
		_hud_ref = weakref(hud_override)
	else:
		var detected_hud: Node = _resolve_hud_from_world(world_root)
		if detected_hud != null:
			_hud_ref = weakref(detected_hud)

	if world_root.has_signal("tree_exiting") and not world_root.tree_exiting.is_connected(_on_world_tree_exiting):
		world_root.tree_exiting.connect(_on_world_tree_exiting)
		_world_exit_connected = true
	if world_root.has_signal("quality_tier_changed") and not world_root.is_connected("quality_tier_changed", _on_world_quality_tier_changed):
		world_root.connect("quality_tier_changed", _on_world_quality_tier_changed)
		_quality_signal_connected = true

	if _vista_entries.is_empty():
		_reload_canonical_vistas()

	_vista_cycle_index = -1
	_saved_play_pose.clear()
	_has_saved_play_pose = false
	_user_selected_style = false
	_clean_hud_hidden = false
	_pill_update_accum = 0.0
	_style_guard_accum = 0.0

	_sync_quality_from_world(world_root)
	_sync_initial_style_from_world(world_root)

	var hud: Node = get_bound_hud()
	if hud != null and hud.has_method("set_developer_mode"):
		hud.call("set_developer_mode", _dev_mode_enabled)
	if _dev_mode_enabled and not _is_visual_tour_blocking():
		if hud != null and hud.has_method("set_live_status_pill_visible"):
			hud.call("set_live_status_pill_visible", true)
		_push_hud_status_pill()

	set_process(true)


func detach_world() -> void:
	_disconnect_post_draw()
	_pending_screenshot_meta.clear()

	if _clean_hud_hidden:
		set_clean_hud_hidden(false, false)

	var world: Node = get_bound_world()
	if world != null:
		if _world_exit_connected and world.has_signal("tree_exiting") and world.tree_exiting.is_connected(_on_world_tree_exiting):
			world.tree_exiting.disconnect(_on_world_tree_exiting)
		if _quality_signal_connected and world.has_signal("quality_tier_changed") and world.is_connected("quality_tier_changed", _on_world_quality_tier_changed):
			world.disconnect("quality_tier_changed", _on_world_quality_tier_changed)

	_world_exit_connected = false
	_quality_signal_connected = false
	_world_ref = null
	_hud_ref = null
	_vista_cycle_index = -1
	_saved_play_pose.clear()
	_has_saved_play_pose = false
	_user_selected_style = false
	set_process(false)


func cleanup() -> void:
	detach_world()
	_ground_binding = null
	_vista_entries.clear()
	_last_screenshot_receipt.clear()
	_last_style_report.clear()
	_last_vista_report.clear()


func get_bound_world() -> Node:
	if _world_ref == null:
		return null
	var obj: Variant = _world_ref.get_ref()
	if obj is Node and is_instance_valid(obj):
		return obj as Node
	return null


func get_bound_hud() -> Node:
	if _hud_ref != null:
		var obj: Variant = _hud_ref.get_ref()
		if obj is Node and is_instance_valid(obj):
			return obj as Node
	var world: Node = get_bound_world()
	if world != null:
		var detected: Node = _resolve_hud_from_world(world)
		if detected != null:
			_hud_ref = weakref(detected)
			return detected
	return null


func set_visual_tour_active(active: bool) -> void:
	_visual_tour_active = active
	if not active and _dev_mode_enabled and get_bound_world() != null:
		var hud: Node = get_bound_hud()
		if hud != null and hud.has_method("set_live_status_pill_visible") and not _clean_hud_hidden:
			hud.call("set_live_status_pill_visible", true)
		_push_hud_status_pill()


func sync_quality_tier(tier: String) -> void:
	var norm: String = SeedLightingFrame.normalize_quality_tier(tier)
	_active_quality_tier = norm
	_push_hud_status_pill()


# ============================================================================
# Developer Mode Gate (F12 / --dev-controls / SEED_DEV_CONTROLS)
# ============================================================================

static func resolve_dev_mode(args: PackedStringArray, user_args: PackedStringArray, env_value: String = "") -> Dictionary:
	var all_args := PackedStringArray(args)
	all_args.append_array(user_args)
	if all_args.has(PLAYER_UI_FLAG):
		return {"enabled": false, "source": PLAYER_UI_FLAG}
	if all_args.has(DEV_CONTROLS_FLAG):
		return {"enabled": true, "source": DEV_CONTROLS_FLAG}
	var env_clean: String = env_value.strip_edges().to_lower()
	if env_clean == "1" or env_clean == "true" or env_clean == "on":
		return {"enabled": true, "source": DEV_CONTROLS_ENV}
	if all_args.has("--script") or all_args.has("-s"):
		return {"enabled": true, "source": "script_runner"}
	return {"enabled": false, "source": "player_default"}


func apply_launch_policy(args: PackedStringArray, user_args: PackedStringArray, env_value: String = "") -> bool:
	var policy: Dictionary = resolve_dev_mode(args, user_args, env_value)
	_dev_mode_source = str(policy["source"])
	set_dev_mode_enabled(bool(policy["enabled"]), false)
	return _dev_mode_enabled


func is_dev_mode_enabled() -> bool:
	return _dev_mode_enabled


func get_dev_mode_source() -> String:
	return _dev_mode_source


func toggle_dev_mode(announce: bool = true) -> bool:
	_dev_mode_source = "toggle"
	return set_dev_mode_enabled(not _dev_mode_enabled, announce)


func set_dev_mode_enabled(enabled: bool, announce: bool = true) -> bool:
	if enabled == _dev_mode_enabled:
		return _dev_mode_enabled
	if not enabled:
		# Leave no developer state behind: chrome back, player back where they were.
		if _clean_hud_hidden:
			set_clean_hud_hidden(false, false)
		if _has_saved_play_pose and get_bound_world() != null:
			restore_play_position(false)
	_dev_mode_enabled = enabled
	var hud: Node = get_bound_hud()
	if hud != null:
		if hud.has_method("set_developer_mode"):
			hud.call("set_developer_mode", enabled)
		if hud.has_method("set_live_status_pill_visible"):
			hud.call("set_live_status_pill_visible", enabled and not _is_visual_tour_blocking())
		if enabled:
			_push_hud_status_pill()
			if announce:
				_show_hud_toast("开发者模式", 1.6)
	dev_mode_changed.emit(enabled)
	return _dev_mode_enabled


func get_dev_controls_report() -> Dictionary:
	var silenced: Array[String] = []
	for key: Key in PLAYER_MODE_SILENCED_KEYS:
		silenced.append(OS.get_keycode_string(key))
	return {
		"dev_mode": _dev_mode_enabled,
		"source": _dev_mode_source,
		"toggle_key": OS.get_keycode_string(DEV_MODE_KEY),
		"cli_flag": DEV_CONTROLS_FLAG,
		"player_flag": PLAYER_UI_FLAG,
		"env": DEV_CONTROLS_ENV,
		"developer_hotkeys": ["F1", "F6", "F7", "F8"],
		"player_mode_silenced_keys": silenced,
	}


# ============================================================================
# Public Hotkey Dispatcher (F12 always; F1, F6, F7, F8 in developer mode)
# ============================================================================

func handle_live_hotkey(keycode: Key) -> bool:
	if keycode == DEV_MODE_KEY:
		toggle_dev_mode(true)
		return true
	if not _dev_mode_enabled:
		return PLAYER_MODE_SILENCED_KEYS.has(keycode)
	match keycode:
		KEY_F1:
			toggle_clean_hud(true)
			return true
		KEY_F6:
			cycle_visual_style(true)
			return true
		KEY_F7:
			cycle_hero_vista(true)
			return true
		KEY_F8:
			capture_native_screenshot(true)
			return true
		_:
			return false


# ============================================================================
# F1: Clean HUD Toggle
# ============================================================================

func set_clean_hud_hidden(hidden: bool, show_restore_toast: bool = true) -> bool:
	_clean_hud_hidden = hidden
	var hud: Node = get_bound_hud()
	if hud != null:
		if hud.has_method("set_clean_hud_hidden"):
			hud.call("set_clean_hud_hidden", hidden)
		elif hud is CanvasLayer:
			(hud as CanvasLayer).visible = not hidden
		elif hud is CanvasItem:
			(hud as CanvasItem).visible = not hidden

		if not hidden:
			_push_hud_status_pill()
			if show_restore_toast:
				_show_hud_toast("[F1] HUD Restored", 2.0)

	clean_hud_toggled.emit(_clean_hud_hidden)
	return _clean_hud_hidden


func toggle_clean_hud(show_restore_toast: bool = true) -> bool:
	return set_clean_hud_hidden(not _clean_hud_hidden, show_restore_toast)


func is_clean_hud_hidden() -> bool:
	return _clean_hud_hidden


# ============================================================================
# F6: Live Visual Style A/B/C Switcher
# ============================================================================

static func normalize_style_code(raw: String) -> String:
	var low: String = raw.strip_edges().to_lower()
	if low == "a" or low.begins_with("a_") or low.contains("mediterranean") or low.contains("limestone") or low.contains("nest") or low.contains("flagstone") or low.contains("crisp_daylight"):
		return "A"
	if low == "c" or low.begins_with("c_") or low.contains("voxel_strata") or low.contains("rough_stone") or low.contains("overcast") or low.contains("emberfall"):
		return "C"
	return "B"


static func get_style_definition(style_key: String) -> Dictionary:
	var code: String = normalize_style_code(style_key)
	return (STYLE_DEFINITIONS[code] as Dictionary).duplicate(true)


func get_active_style_code() -> String:
	return _active_style_code


func get_active_style_info() -> Dictionary:
	return get_style_definition(_active_style_code)


func cycle_visual_style(show_toast_flag: bool = true) -> Dictionary:
	var idx: int = STYLE_ORDER.find(_active_style_code)
	if idx < 0:
		idx = 1
	var next_code: String = STYLE_ORDER[(idx + 1) % STYLE_ORDER.size()]
	return apply_visual_style(next_code, show_toast_flag)


func apply_visual_style(style_key: String, show_toast_flag: bool = true) -> Dictionary:
	var code: String = normalize_style_code(style_key)
	var def: Dictionary = get_style_definition(code)
	_active_style_code = code
	_user_selected_style = true
	_style_guard_accum = 0.0

	var world: Node = get_bound_world()
	var lighting_applied: bool = false
	var lighting_method: String = "none"
	var ground_applied: bool = false
	var ground_method: String = "none"
	var ground_materials_bound: int = 0
	var regional_materials_updated: int = 0
	var applied_lighting_frame: Dictionary = {}

	if world != null:
		_sync_quality_from_world(world)

		# 1. Prefer unified WP-070-V duck-typed hook on world_root if present
		var world_handled_lighting: bool = false
		var world_handled_ground: bool = false
		for hook_name: String in ["apply_visual_style_preset", "set_visual_style_preset", "set_style_preset"]:
			if world.has_method(hook_name):
				var hook_res: Variant = world.call(hook_name, code)
				if hook_res is Dictionary:
					var hd: Dictionary = hook_res as Dictionary
					if bool(hd.get("ok", true)):
						world_handled_lighting = bool(hd.get("lighting_applied", true))
						world_handled_ground = bool(hd.get("ground_applied", hd.get("ground_bind_ok", true)))
						if world_handled_lighting:
							lighting_applied = true
							lighting_method = "world." + hook_name
						if world_handled_ground:
							ground_applied = true
							ground_method = "world." + hook_name
							ground_materials_bound = maxi(
								ground_materials_bound,
								int(hd.get("ground_materials_bound", hd.get("ground_bind_count", 1)))
							)
				elif hook_res is bool and bool(hook_res):
					world_handled_lighting = true
					world_handled_ground = true
					lighting_applied = true
					lighting_method = "world." + hook_name
					ground_applied = true
					ground_method = "world." + hook_name
					ground_materials_bound = maxi(ground_materials_bound, 1)
				break

		# 2. Apply SeedLightingFrame preset
		if not world_handled_lighting:
			var l_res: Dictionary = _apply_lighting_preset_to_world(world, def)
			lighting_applied = bool(l_res.get("ok", false))
			lighting_method = str(l_res.get("method", "none"))
			if l_res.has("frame") and l_res["frame"] is Dictionary:
				applied_lighting_frame = l_res["frame"] as Dictionary

		# 3. Apply SeedGroundMaterialBinding preset
		if not world_handled_ground:
			var g_res: Dictionary = _apply_ground_preset_to_world(world, def, applied_lighting_frame)
			ground_applied = bool(g_res.get("ok", false))
			ground_method = str(g_res.get("method", "none"))
			ground_materials_bound = int(g_res.get("bound_count", 0))
			regional_materials_updated = int(g_res.get("regional_count", 0))

	_push_hud_status_pill()

	var toast_msg: String = "[F6] Style %s (%s): %s | %s" % [
		code,
		str(def["id"]),
		str(def["title"]),
		str(def["summary"]),
	]
	if show_toast_flag:
		_show_hud_toast(toast_msg, TOAST_DURATION_S)

	var report: Dictionary = {
		"ok": true,
		"code": code,
		"id": str(def["id"]),
		"title": str(def["title"]),
		"summary": str(def["summary"]),
		"lighting_preset": str(def["lighting_preset"]),
		"ground_preset": str(def["ground_preset"]),
		"palette_preset": str(def["palette_preset"]),
		"quality_tier": _active_quality_tier,
		"lighting_applied": lighting_applied,
		"lighting_method": lighting_method,
		"ground_applied": ground_applied,
		"ground_method": ground_method,
		"ground_materials_bound": ground_materials_bound,
		"regional_materials_updated": regional_materials_updated,
		"toast": toast_msg,
	}
	_last_style_report = report.duplicate(true)
	style_preset_changed.emit(code, report)
	return report


func get_last_style_report() -> Dictionary:
	return _last_style_report.duplicate(true)


# ============================================================================
# F7: Instant Hero Vista Teleport Cycle
# ============================================================================

func get_hero_vistas() -> Array[Dictionary]:
	if _vista_entries.is_empty():
		_reload_canonical_vistas()
	var out: Array[Dictionary] = []
	for v: Dictionary in _vista_entries:
		out.append(v.duplicate(true))
	return out


func get_active_vista_index() -> int:
	return _vista_cycle_index


func get_active_vista_slug() -> String:
	if _vista_cycle_index >= 0 and _vista_cycle_index < _vista_entries.size():
		return str(_vista_entries[_vista_cycle_index].get("slug", "vista"))
	return "freeplay"


func cycle_hero_vista(show_toast_flag: bool = true) -> Dictionary:
	if _vista_entries.is_empty():
		_reload_canonical_vistas()
	if _vista_entries.is_empty():
		return {"ok": false, "reason": "no_canonical_vistas_loaded"}

	var world: Node = get_bound_world()
	if world == null:
		return {"ok": false, "reason": "world_not_bound"}

	# On entering vista cycle from free play, capture exact play pose for final restore step.
	if _vista_cycle_index < 0:
		_capture_play_pose(world)
		_vista_cycle_index = 0
		return _teleport_to_vista_entry(world, _vista_entries[0], 0, show_toast_flag)

	# Advance to next vista, or restore play position after last vista.
	var next_idx: int = _vista_cycle_index + 1
	if next_idx < _vista_entries.size():
		_vista_cycle_index = next_idx
		return _teleport_to_vista_entry(world, _vista_entries[next_idx], next_idx, show_toast_flag)

	return restore_play_position(show_toast_flag)


func teleport_to_vista_id(vista_id: String, show_toast_flag: bool = true) -> Dictionary:
	if _vista_entries.is_empty():
		_reload_canonical_vistas()
	var world: Node = get_bound_world()
	if world == null:
		return {"ok": false, "reason": "world_not_bound"}
	var low: String = vista_id.strip_edges().to_lower()
	for i: int in range(_vista_entries.size()):
		var entry: Dictionary = _vista_entries[i]
		if str(entry.get("id", "")).to_lower() == low or str(entry.get("camera_id", "")).to_lower() == low:
			if _vista_cycle_index < 0 and not _has_saved_play_pose:
				_capture_play_pose(world)
			_vista_cycle_index = i
			return _teleport_to_vista_entry(world, entry, i, show_toast_flag)
	return {"ok": false, "reason": "unknown_vista_id", "vista_id": vista_id}


func restore_play_position(show_toast_flag: bool = true) -> Dictionary:
	var world: Node = get_bound_world()
	_vista_cycle_index = -1
	if world == null:
		return {"ok": false, "reason": "world_not_bound"}
	if not _has_saved_play_pose:
		return {"ok": false, "reason": "no_saved_play_pose"}

	var player: Node = _resolve_player_from_world(world)
	var saved_pos: Vector3 = _saved_play_pose.get("position", Vector3.ZERO) as Vector3
	var saved_yaw_deg: float = float(_saved_play_pose.get("yaw_deg", 0.0))
	var saved_pitch_deg: float = float(_saved_play_pose.get("pitch_deg", -10.0))
	var saved_arm: float = float(_saved_play_pose.get("arm_length", 0.0))

	if player is Node3D and is_instance_valid(player):
		var p3: Node3D = player as Node3D
		if p3 is CharacterBody3D:
			(p3 as CharacterBody3D).velocity = Vector3.ZERO
		if p3.is_inside_tree():
			p3.global_position = saved_pos
		else:
			p3.position = saved_pos
		if player.has_method("set_camera_orbit"):
			player.call("set_camera_orbit", saved_yaw_deg, saved_pitch_deg, saved_arm)

	_notify_world_after_teleport(world, saved_pos, saved_yaw_deg, saved_pitch_deg)
	_has_saved_play_pose = false
	_saved_play_pose.clear()

	var toast_msg: String = "[F7] Restored Play Position (%.0f, %.1f, %.0f)" % [saved_pos.x, saved_pos.y, saved_pos.z]
	if show_toast_flag:
		_show_hud_toast(toast_msg, TOAST_DURATION_S)

	var report: Dictionary = {
		"ok": true,
		"restored": true,
		"vista_id": "restore",
		"label": "Restore Play Position",
		"position": [snappedf(saved_pos.x, 0.01), snappedf(saved_pos.y, 0.01), snappedf(saved_pos.z, 0.01)],
		"yaw_deg": snappedf(saved_yaw_deg, 0.01),
		"pitch_deg": snappedf(saved_pitch_deg, 0.01),
		"toast": toast_msg,
	}
	_last_vista_report = report.duplicate(true)
	hero_vista_teleported.emit("restore", report)
	return report


func get_last_vista_report() -> Dictionary:
	return _last_vista_report.duplicate(true)


# ============================================================================
# F8: Instant Native GPU Screenshot
# ============================================================================

func capture_native_screenshot(show_toast_flag: bool = true) -> Dictionary:
	var style_def: Dictionary = get_style_definition(_active_style_code)
	var preset_slug: String = _sanitize_slug("%s_%s" % [str(style_def["code"]), str(style_def["id"])])
	var vista_slug: String = _sanitize_slug(get_active_vista_slug())
	var ts_slug: String = _build_timestamp_slug()
	var filename: String = "seed_live_%s_%s_%s.png" % [preset_slug, vista_slug, ts_slug]
	var user_path: String = USER_SCREENSHOT_DIR.path_join(filename)

	var probe: Dictionary = SeedNativeVisualCapture.probe_native_renderer()
	var native_available: bool = bool(probe.get("available", false)) and bool(probe.get("native_godot_forward_plus", false))
	if not native_available:
		var noop_receipt: Dictionary = {
			"ok": false,
			"skipped": true,
			"reason": "headless_dummy_renderer",
			"proof_backend": str(probe.get("proof_backend", "dummy_headless")),
			"native_gpu": false,
			"preset": preset_slug,
			"vista": vista_slug,
			"filename": filename,
			"user_path": user_path,
			"abs_path": "",
			"mirror_path": "",
		}
		_last_screenshot_receipt = noop_receipt.duplicate(true)
		if show_toast_flag:
			_show_hud_toast("[F8] Screenshot skipped (headless / Dummy renderer)", TOAST_DURATION_S)
		screenshot_completed.emit(noop_receipt)
		return noop_receipt

	var vp: Viewport = get_viewport()
	if vp == null:
		var err_rec: Dictionary = {
			"ok": false,
			"skipped": true,
			"reason": "viewport_unavailable",
			"proof_backend": str(probe.get("proof_backend", "")),
			"native_gpu": true,
			"filename": filename,
			"user_path": user_path,
			"abs_path": "",
			"mirror_path": "",
		}
		_last_screenshot_receipt = err_rec.duplicate(true)
		screenshot_completed.emit(err_rec)
		return err_rec

	_pending_screenshot_meta = {
		"filename": filename,
		"user_path": user_path,
		"preset": preset_slug,
		"vista": vista_slug,
		"show_toast": show_toast_flag,
		"proof_backend": str(probe.get("proof_backend", "godot_native_forward_plus")),
		"gpu_device": str(probe.get("gpu_device", "")),
	}

	if not _post_draw_connected:
		if not RenderingServer.frame_post_draw.is_connected(_on_screenshot_frame_post_draw):
			RenderingServer.frame_post_draw.connect(_on_screenshot_frame_post_draw, CONNECT_ONE_SHOT)
		_post_draw_connected = true

	return {
		"ok": true,
		"pending": true,
		"skipped": false,
		"native_gpu": true,
		"proof_backend": str(probe.get("proof_backend", "godot_native_forward_plus")),
		"filename": filename,
		"user_path": user_path,
	}


func get_last_screenshot_receipt() -> Dictionary:
	return _last_screenshot_receipt.duplicate(true)


func _on_screenshot_frame_post_draw() -> void:
	_post_draw_connected = false
	if _pending_screenshot_meta.is_empty():
		return
	var meta: Dictionary = _pending_screenshot_meta.duplicate(true)
	_pending_screenshot_meta.clear()

	var vp: Viewport = get_viewport()
	var tex: ViewportTexture = vp.get_texture() if vp != null else null
	var img: Image = tex.get_image() if tex != null else null
	if img == null or img.is_empty():
		var fail_rec: Dictionary = {
			"ok": false,
			"skipped": false,
			"reason": "viewport_image_empty",
			"native_gpu": true,
			"filename": str(meta.get("filename", "")),
			"user_path": str(meta.get("user_path", "")),
			"abs_path": "",
			"mirror_path": "",
		}
		_last_screenshot_receipt = fail_rec.duplicate(true)
		if bool(meta.get("show_toast", true)):
			_show_hud_toast("[F8] Screenshot failed: empty viewport image", TOAST_DURATION_S)
		screenshot_completed.emit(fail_rec)
		return

	var filename: String = str(meta.get("filename", "seed_live.png"))
	var user_path: String = str(meta.get("user_path", USER_SCREENSHOT_DIR.path_join(filename)))
	var user_dir_abs: String = ProjectSettings.globalize_path(USER_SCREENSHOT_DIR)
	DirAccess.make_dir_recursive_absolute(user_dir_abs)
	var user_abs_path: String = ProjectSettings.globalize_path(user_path)
	var save_err: Error = img.save_png(user_abs_path)

	var mirror_abs_path: String = ""
	if save_err == OK:
		mirror_abs_path = _try_mirror_screenshot_to_repo(img, filename)

	var receipt: Dictionary = {
		"ok": (save_err == OK),
		"skipped": false,
		"error_code": int(save_err),
		"native_gpu": true,
		"proof_backend": str(meta.get("proof_backend", "godot_native_forward_plus")),
		"gpu_device": str(meta.get("gpu_device", "")),
		"resolution": [img.get_width(), img.get_height()],
		"preset": str(meta.get("preset", "")),
		"vista": str(meta.get("vista", "")),
		"filename": filename,
		"user_path": user_path,
		"abs_path": user_abs_path if save_err == OK else "",
		"mirror_path": mirror_abs_path,
	}
	_last_screenshot_receipt = receipt.duplicate(true)

	if bool(meta.get("show_toast", true)):
		if save_err == OK:
			var display_path: String = mirror_abs_path if not mirror_abs_path.is_empty() else user_abs_path
			_show_hud_toast("[F8] Screenshot saved: %s" % display_path, 3.5)
		else:
			_show_hud_toast("[F8] Screenshot save error (%d): %s" % [int(save_err), user_path], TOAST_DURATION_S)

	screenshot_completed.emit(receipt)


func _try_mirror_screenshot_to_repo(img: Image, filename: String) -> String:
	var res_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	if res_abs.is_empty():
		return ""
	var repo_root: String = res_abs.get_base_dir()
	if repo_root.is_empty():
		return ""
	var mirror_dir: String = repo_root.path_join("screenshots")
	var mk_err: Error = DirAccess.make_dir_recursive_absolute(mirror_dir)
	if mk_err != OK and mk_err != ERR_ALREADY_EXISTS:
		return ""
	var target_path: String = mirror_dir.path_join(filename)
	if img.save_png(target_path) == OK:
		return target_path
	return ""


func _disconnect_post_draw() -> void:
	if _post_draw_connected:
		if RenderingServer.frame_post_draw.is_connected(_on_screenshot_frame_post_draw):
			RenderingServer.frame_post_draw.disconnect(_on_screenshot_frame_post_draw)
		_post_draw_connected = false


# ============================================================================
# Internal Style Application (LightingFrame + GroundMaterialBinding)
# ============================================================================

func _apply_lighting_preset_to_world(world: Node, def: Dictionary) -> Dictionary:
	var cal_preset: String = str(def["lighting_preset"])
	var tod_h: float = float(def["default_hour"])
	var weather_id: String = str(def["default_weather_id"])
	var weather_idx: int = int(def["weather_index"])

	if world.has_method("apply_lighting_preset"):
		var wres: Variant = world.call("apply_lighting_preset", cal_preset)
		if wres is Dictionary:
			return {"ok": bool((wres as Dictionary).get("ok", true)), "method": "world.apply_lighting_preset", "frame": (wres as Dictionary).get("frame", {})}
		return {"ok": true, "method": "world.apply_lighting_preset", "frame": {}}

	# Sync world time/weather gently so SeedWorldMain periodic atmosphere ticks match the chosen regime
	if world.get("_world_minutes") is float or world.get("_world_minutes") is int:
		world.set("_world_minutes", tod_h * 60.0)
	if world.get("_weather_index") is int or world.get("_weather_index") is float:
		world.set("_weather_index", weather_idx)

	var atmo: Variant = world.get("atmo_ctrl")
	if atmo is Node and is_instance_valid(atmo):
		if (atmo as Node).has_method("set_weather"):
			(atmo as Node).call("set_weather", weather_id)
		if (atmo as Node).has_method("set_time_of_day"):
			(atmo as Node).call("set_time_of_day", fposmod(tod_h / 24.0, 1.0))

	var atmo_v2: Variant = world.get("_atmosphere_v2")
	if atmo_v2 is Node and is_instance_valid(atmo_v2):
		if (atmo_v2 as Node).has_method("set_day_phase"):
			(atmo_v2 as Node).call("set_day_phase", fposmod(tod_h / 24.0, 1.0))
		if (atmo_v2 as Node).has_method("set_everyday_weather"):
			var mapped: String = str(world.call("_map_weather_id_to_v2", weather_id)) if world.has_method("_map_weather_id_to_v2") else weather_id
			(atmo_v2 as Node).call("set_everyday_weather", mapped)

	var sun_light: DirectionalLight3D = _resolve_sun_light(world)
	var world_env: WorldEnvironment = _resolve_world_env(world)
	var comp_rt: Node = _resolve_composition_runtime(world)

	if comp_rt != null:
		if comp_rt.get("_active_style_preset") is String:
			comp_rt.set("_active_style_preset", str(def["code"]))
		if comp_rt.has_method("configure_lighting_and_atmosphere"):
			var comp_res: Dictionary = comp_rt.call(
				"configure_lighting_and_atmosphere",
				world,
				sun_light,
				world_env,
				tod_h,
				{"weather_id": weather_id},
				_active_quality_tier,
				{
					"calibration_preset": cal_preset,
					"update_tier": false,
					"telemetry_authority": false,
				}
			) as Dictionary
			return {
				"ok": bool(comp_res.get("ok", false)),
				"method": "composition_runtime.configure_lighting_and_atmosphere",
				"frame": comp_res.get("frame", {}),
			}

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun_light, world_env, world)
	var apply_res: Dictionary = lf.apply_calibrated_frame(
		tod_h,
		{"weather_id": weather_id},
		_active_quality_tier,
		{
			"preset_id": cal_preset,
			"unified_aerial_active": true,
		}
	)
	lf.unbind_targets()
	return {
		"ok": bool(apply_res.get("ok", false)),
		"method": "SeedLightingFrame.apply_calibrated_frame",
		"frame": apply_res.get("frame", {}),
	}


func _ensure_selected_lighting_preset_intact(world: Node) -> void:
	if world.has_method("apply_visual_style_preset") or world.has_method("set_visual_style_preset") or world.has_method("set_style_preset"):
		return
	var def: Dictionary = get_style_definition(_active_style_code)
	var want_cal: String = str(def["lighting_preset"])
	var sun_light: DirectionalLight3D = _resolve_sun_light(world)
	var world_env: WorldEnvironment = _resolve_world_env(world)
	var last_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(world_env, sun_light)
	var cur_cal: String = str((last_frame.get("calibration", {}) as Dictionary).get("preset_id", ""))
	if cur_cal != want_cal:
		_apply_lighting_preset_to_world(world, def)


func _apply_ground_preset_to_world(world: Node, def: Dictionary, lighting_frame: Dictionary) -> Dictionary:
	var ground_preset: String = str(def["ground_preset"])
	var regional_idx: int = int(def["regional_style_preset"])

	if world.has_method("apply_ground_material_preset"):
		var r1: Variant = world.call("apply_ground_material_preset", ground_preset)
		var ok1: bool = bool((r1 as Dictionary).get("ok", true)) if (r1 is Dictionary) else bool(r1)
		return {"ok": ok1, "method": "world.apply_ground_material_preset", "bound_count": 1 if ok1 else 0, "regional_count": 0}
	if world.has_method("set_ground_material_preset"):
		var r2: Variant = world.call("set_ground_material_preset", ground_preset)
		var ok2: bool = bool((r2 as Dictionary).get("ok", true)) if (r2 is Dictionary) else bool(r2)
		return {"ok": ok2, "method": "world.set_ground_material_preset", "bound_count": 1 if ok2 else 0, "regional_count": 0}

	if _ground_binding == null:
		_ground_binding = SeedGroundMaterialBinding.new()

	var overrides: Dictionary = {}
	if not lighting_frame.is_empty():
		overrides["lighting_frame"] = lighting_frame
	var packet: Dictionary = SeedGroundMaterialBinding.build_default_packet(ground_preset, overrides)

	var seen_mat_ids: Dictionary = {}
	var candidates: Array[ShaderMaterial] = []

	var ts_v: Variant = world.get("_terrain_streamer")
	if ts_v is Object and is_instance_valid(ts_v) and (ts_v as Object).has_method("get_terrain_material"):
		var tmat_v: Variant = (ts_v as Object).call("get_terrain_material")
		if tmat_v is ShaderMaterial:
			_append_unique_shader_material(tmat_v as ShaderMaterial, seen_mat_ids, candidates)

	_collect_shader_materials_recursive(world, seen_mat_ids, candidates)

	var bound_cnt: int = 0
	var regional_cnt: int = 0
	for smat: ShaderMaterial in candidates:
		if smat == null or not is_instance_valid(smat) or smat.shader == null:
			continue
		var err: Error = _ground_binding.bind_ground_cover(smat, packet)
		if err == OK:
			bound_cnt += 1
		elif _shader_has_uniform(smat.shader, "regional_style_preset"):
			smat.set_shader_parameter("regional_style_preset", regional_idx)
			regional_cnt += 1

	return {
		"ok": (bound_cnt > 0 or regional_cnt > 0),
		"method": "SeedGroundMaterialBinding.bind_ground_cover",
		"bound_count": bound_cnt,
		"regional_count": regional_cnt,
	}


func _append_unique_shader_material(
	mat: ShaderMaterial,
	seen: Dictionary,
	out: Array[ShaderMaterial]
) -> void:
	if mat == null or not is_instance_valid(mat):
		return
	var iid: int = mat.get_instance_id()
	if seen.has(iid):
		return
	seen[iid] = true
	out.append(mat)


func _collect_shader_materials_recursive(
	node: Node,
	seen: Dictionary,
	out: Array[ShaderMaterial]
) -> void:
	if node == null or not is_instance_valid(node):
		return
	if node is GeometryInstance3D:
		var gi: GeometryInstance3D = node as GeometryInstance3D
		if gi.material_override is ShaderMaterial:
			_append_unique_shader_material(gi.material_override as ShaderMaterial, seen, out)
		if node is MeshInstance3D:
			var mi: MeshInstance3D = node as MeshInstance3D
			var mesh_r: Mesh = mi.mesh
			if mesh_r != null:
				var sc: int = mesh_r.get_surface_count()
				for si: int in range(sc):
					var ov: Material = mi.get_surface_override_material(si)
					if ov is ShaderMaterial:
						_append_unique_shader_material(ov as ShaderMaterial, seen, out)
					var sm: Material = mesh_r.surface_get_material(si)
					if sm is ShaderMaterial:
						_append_unique_shader_material(sm as ShaderMaterial, seen, out)
		elif node is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
			if mmi.multimesh != null and mmi.multimesh.mesh != null:
				var mm_mesh: Mesh = mmi.multimesh.mesh
				for si: int in range(mm_mesh.get_surface_count()):
					var sm2: Material = mm_mesh.surface_get_material(si)
					if sm2 is ShaderMaterial:
						_append_unique_shader_material(sm2 as ShaderMaterial, seen, out)

	for child: Node in node.get_children():
		_collect_shader_materials_recursive(child, seen, out)


func _shader_has_uniform(shader: Shader, uniform_name: String) -> bool:
	if shader == null or not is_instance_valid(shader):
		return false
	for u_v: Variant in shader.get_shader_uniform_list():
		if u_v is Dictionary and str((u_v as Dictionary).get("name", "")) == uniform_name:
			return true
	return false


# ============================================================================
# Internal Vista Loading & Safe Surface-Snapped Teleport
# ============================================================================

func _reload_canonical_vistas() -> void:
	_vista_entries.clear()
	var cameras_by_id: Dictionary = {}

	# Load relief_camera_probes.json first (covers V1-V7 + H1/H2/H3/Market), then overlay
	# visual_tour_v07.json so v0.7 tour coordinates take authoritative precedence.
	_merge_cameras_from_json(RELIEF_CAMERA_PROBES_PATH, cameras_by_id)
	_merge_cameras_from_json(VISUAL_TOUR_V07_PATH, cameras_by_id)

	for spec: Dictionary in HERO_VISTA_SPECS:
		var cid: String = str(spec["camera_id"])
		if not cameras_by_id.has(cid):
			continue
		var cam_d: Dictionary = cameras_by_id[cid] as Dictionary
		var pos_v: Vector3 = _parse_vec3(cam_d.get("pos", []))
		var look_v: Vector3 = _parse_vec3(cam_d.get("look_at", []))
		var has_verified_ground: bool = cam_d.has("verified_ground_y_m")
		var verified_gnd: float = float(cam_d.get("verified_ground_y_m", pos_v.y - DEFAULT_EYE_HEIGHT_M))
		_vista_entries.append({
			"id": str(spec["id"]),
			"camera_id": cid,
			"label": str(spec["label"]),
			"slug": str(spec["slug"]),
			"source_path": str(cam_d.get("_source_path", VISUAL_TOUR_V07_PATH)),
			"pos": pos_v,
			"look_at": look_v,
			"fov_deg": float(cam_d.get("fov_deg", 72.0)),
			"has_verified_ground_y": has_verified_ground,
			"verified_ground_y_m": verified_gnd,
		})


func _merge_cameras_from_json(path: String, out_by_id: Dictionary) -> void:
	if not FileAccess.file_exists(path):
		return
	var raw: String = FileAccess.get_file_as_string(path)
	if raw.strip_edges().is_empty():
		return
	var parsed: Variant = JSON.parse_string(raw)
	if not (parsed is Dictionary):
		return
	var cams: Variant = (parsed as Dictionary).get("cameras", [])
	if not (cams is Array):
		return
	for c_v: Variant in (cams as Array):
		if not (c_v is Dictionary):
			continue
		var cd: Dictionary = (c_v as Dictionary).duplicate(true)
		var cid: String = str(cd.get("id", "")).strip_edges()
		if cid.is_empty():
			continue
		cd["_source_path"] = path
		out_by_id[cid] = cd


func _capture_play_pose(world: Node) -> void:
	var player: Node = _resolve_player_from_world(world)
	if player == null or not (player is Node3D):
		return
	var p3: Node3D = player as Node3D
	var pos: Vector3 = p3.global_position if p3.is_inside_tree() else p3.position
	var yaw_deg: float = 0.0
	var pitch_deg: float = -10.0
	var arm_len: float = 0.0

	var yr_v: Variant = player.get("_yaw_rad")
	if yr_v is float or yr_v is int:
		yaw_deg = rad_to_deg(float(yr_v))
	var pr_v: Variant = player.get("_pitch_rad")
	if pr_v is float or pr_v is int:
		pitch_deg = rad_to_deg(float(pr_v))
	var sa_v: Variant = player.get("spring_arm")
	if sa_v is SpringArm3D and is_instance_valid(sa_v):
		arm_len = (sa_v as SpringArm3D).spring_length

	_saved_play_pose = {
		"position": pos,
		"yaw_deg": yaw_deg,
		"pitch_deg": pitch_deg,
		"arm_length": arm_len,
	}
	_has_saved_play_pose = true


func _teleport_to_vista_entry(
	world: Node,
	entry: Dictionary,
	idx: int,
	show_toast_flag: bool
) -> Dictionary:
	var player: Node = _resolve_player_from_world(world)
	var cam_pos: Vector3 = entry["pos"] as Vector3
	var look_at: Vector3 = entry["look_at"] as Vector3
	var eye_h: float = DEFAULT_EYE_HEIGHT_M
	if player != null and player.has_method("get_eye_height"):
		eye_h = maxf(0.5, float(player.call("get_eye_height")))

	var bearing_res: Dictionary = _resolve_safe_bearing_surface_y(world, player, cam_pos, entry, eye_h)
	var bearing_y: float = float(bearing_res["bearing_y"])
	var foot_pos := Vector3(cam_pos.x, bearing_y + SAFE_FOOT_CLEARANCE_M, cam_pos.z)
	var eye_pos := Vector3(foot_pos.x, foot_pos.y + eye_h, foot_pos.z)

	var dir: Vector3 = look_at - eye_pos
	if dir.length_squared() < 1e-6:
		dir = Vector3(0.0, 0.0, -1.0)
	else:
		dir = dir.normalized()
	var yaw_deg: float = rad_to_deg(atan2(-dir.x, -dir.z))
	var pitch_deg: float = rad_to_deg(asin(clampf(dir.y, -0.96, 0.96)))

	if player is Node3D and is_instance_valid(player):
		var p3: Node3D = player as Node3D
		if p3 is CharacterBody3D:
			(p3 as CharacterBody3D).velocity = Vector3.ZERO
		if p3.is_inside_tree():
			p3.global_position = foot_pos
		else:
			p3.position = foot_pos
		var arm_len: float = 0.0
		var sa_v: Variant = player.get("spring_arm")
		if sa_v is SpringArm3D and is_instance_valid(sa_v):
			arm_len = (sa_v as SpringArm3D).spring_length
		if player.has_method("set_camera_orbit"):
			player.call("set_camera_orbit", yaw_deg, pitch_deg, arm_len)

	if world.has_method("release_combat_lock"):
		world.call("release_combat_lock")
	_notify_world_after_teleport(world, foot_pos, yaw_deg, pitch_deg)

	var label: String = str(entry["label"])
	var toast_msg: String = "[F7] Vista %d/%d: %s (%.0f, %.1f, %.0f)" % [
		idx + 1,
		_vista_entries.size(),
		label,
		foot_pos.x,
		foot_pos.y,
		foot_pos.z,
	]
	if show_toast_flag:
		_show_hud_toast(toast_msg, TOAST_DURATION_S)

	var report: Dictionary = {
		"ok": true,
		"restored": false,
		"vista_index": idx,
		"vista_count": _vista_entries.size(),
		"vista_id": str(entry["id"]),
		"camera_id": str(entry["camera_id"]),
		"label": label,
		"source_path": str(entry["source_path"]),
		"camera_pos": [snappedf(cam_pos.x, 0.01), snappedf(cam_pos.y, 0.01), snappedf(cam_pos.z, 0.01)],
		"look_at": [snappedf(look_at.x, 0.01), snappedf(look_at.y, 0.01), snappedf(look_at.z, 0.01)],
		"bearing_y_m": snappedf(bearing_y, 0.01),
		"bearing_source": str(bearing_res["source"]),
		"player_pos": [snappedf(foot_pos.x, 0.01), snappedf(foot_pos.y, 0.01), snappedf(foot_pos.z, 0.01)],
		"yaw_deg": snappedf(yaw_deg, 0.01),
		"pitch_deg": snappedf(pitch_deg, 0.01),
		"toast": toast_msg,
	}
	_last_vista_report = report.duplicate(true)
	hero_vista_teleported.emit(str(entry["id"]), report)
	return report


func _resolve_safe_bearing_surface_y(
	world: Node,
	player: Node,
	cam_pos: Vector3,
	entry: Dictionary,
	eye_h: float
) -> Dictionary:
	var has_verified: bool = bool(entry.get("has_verified_ground_y", false))
	var verified_y: float = float(entry.get("verified_ground_y_m", cam_pos.y - eye_h))
	var fallback_y: float = verified_y if has_verified else (cam_pos.y - eye_h)
	var queried_y: float = NAN
	var source: String = "canonical_json_verified_ground"

	# 1. Relief v5/v7 authoritative support query on world_root
	if world.has_method("sample_relief_support_v5"):
		var probe_top_y: float = maxf(cam_pos.y, fallback_y) + 4.0
		var sup_v: Variant = world.call("sample_relief_support_v5", cam_pos.x, probe_top_y, cam_pos.z, 32.0, 2.0)
		if sup_v is Dictionary and bool((sup_v as Dictionary).get("found", false)):
			var sy: float = float((sup_v as Dictionary).get("y_m", NAN))
			if not is_nan(sy) and not is_inf(sy):
				queried_y = sy
				source = "world.sample_relief_support_v5"

	# 2. Terrain streamer height sample
	if is_nan(queried_y):
		var ts_v: Variant = world.get("_terrain_streamer")
		if ts_v is Object and is_instance_valid(ts_v) and (ts_v as Object).has_method("sample_biome_and_height"):
			var bh_v: Variant = (ts_v as Object).call("sample_biome_and_height", Vector3(cam_pos.x, maxf(cam_pos.y, fallback_y), cam_pos.z))
			if bh_v is Dictionary and bool((bh_v as Dictionary).get("ok", false)):
				var hy: float = float((bh_v as Dictionary).get("height_m", NAN))
				if not is_nan(hy) and not is_inf(hy):
					queried_y = hy
					source = "terrain_streamer.sample_biome_and_height"

	# 3. WorldStream ground height lookup
	if is_nan(queried_y):
		var ws_v: Variant = world.get("_world_stream")
		if ws_v is Object and is_instance_valid(ws_v) and (ws_v as Object).has_method("get_ground_height_at"):
			var wy: float = float((ws_v as Object).call("get_ground_height_at", Vector2(cam_pos.x, cam_pos.z)))
			if not is_nan(wy) and not is_inf(wy) and wy > -50.0:
				queried_y = wy
				source = "world_stream.get_ground_height_at"

	# 4. Physics 3D downward raycast against loaded colliders
	if is_nan(queried_y) and world is Node3D and (world as Node3D).is_inside_tree():
		var w3d: World3D = (world as Node3D).get_world_3d()
		if w3d != null and w3d.direct_space_state != null:
			var from_p := Vector3(cam_pos.x, maxf(cam_pos.y, fallback_y) + 8.0, cam_pos.z)
			var to_p := Vector3(cam_pos.x, fallback_y - 24.0, cam_pos.z)
			var q := PhysicsRayQueryParameters3D.create(from_p, to_p)
			if player is CollisionObject3D:
				q.exclude = [(player as CollisionObject3D).get_rid()]
			var hit: Dictionary = w3d.direct_space_state.intersect_ray(q)
			if not hit.is_empty() and hit.has("position"):
				queried_y = (hit["position"] as Vector3).y
				source = "physics_raycast"

	if is_nan(queried_y):
		return {"bearing_y": fallback_y, "source": source}

	# Never drop player below verified canonical ground (accounts for paving slabs/decks and unstreamed tiles)
	if has_verified and queried_y < verified_y:
		return {"bearing_y": verified_y, "source": "canonical_json_clamped_over_" + source}
	return {"bearing_y": queried_y, "source": source}


func _notify_world_after_teleport(world: Node, target_pos: Vector3, yaw_deg: float, _pitch_deg: float) -> void:
	var atmo: Variant = world.get("atmo_ctrl")
	if atmo is Object and is_instance_valid(atmo) and (atmo as Object).has_method("notify_teleport"):
		(atmo as Object).call("notify_teleport", target_pos)

	var ws: Variant = world.get("_world_stream")
	if ws is Object and is_instance_valid(ws):
		if (ws as Object).has_method("update_around"):
			(ws as Object).call("update_around", target_pos, _active_quality_tier, 0.0)
		elif (ws as Object).has_method("update_streaming"):
			(ws as Object).call("update_streaming", target_pos, _active_quality_tier, 0.0)

	var ts: Variant = world.get("_terrain_streamer")
	if ts is Object and is_instance_valid(ts):
		if (ts as Object).has_method("stream_relief_v6_around"):
			(ts as Object).call("stream_relief_v6_around", target_pos, 1, 2.0)
		elif (ts as Object).has_method("stream_relief_around"):
			(ts as Object).call("stream_relief_around", target_pos, 1, 2.0)
		elif (ts as Object).has_method("update_around"):
			(ts as Object).call("update_around", target_pos, _active_quality_tier)

	var hud: Node = get_bound_hud()
	if hud != null:
		var heading_deg: float = fposmod(-yaw_deg, 360.0)
		if hud.has_method("update_compass"):
			hud.call("update_compass", heading_deg, target_pos)
		if hud.has_method("update_minimap"):
			var did: String = str(world.call("get_active_district_id")) if world.has_method("get_active_district_id") else ""
			hud.call("update_minimap", target_pos, heading_deg, did)


# ============================================================================
# Internal HUD Sync, Target Resolvers & Utilities
# ============================================================================

func _push_hud_status_pill() -> void:
	var hud: Node = get_bound_hud()
	if hud == null:
		return
	var fps_val: int = int(Engine.get_frames_per_second())
	var style_def: Dictionary = get_style_definition(_active_style_code)
	if hud.has_method("update_live_status_pill"):
		hud.call(
			"update_live_status_pill",
			fps_val,
			_smoothed_frame_ms,
			_active_style_code,
			_active_quality_tier,
			str(style_def["title"])
		)


func _show_hud_toast(msg: String, duration_s: float = TOAST_DURATION_S) -> void:
	var hud: Node = get_bound_hud()
	if hud != null and hud.has_method("show_toast"):
		hud.call("show_toast", msg, duration_s)


func _is_visual_tour_blocking() -> bool:
	if _visual_tour_active:
		return true
	var p: Node = get_parent()
	if p != null and p.has_method("get_visual_tour_status"):
		var st_v: Variant = p.call("get_visual_tour_status")
		if st_v is Dictionary and bool((st_v as Dictionary).get("active", false)):
			return true
	return false


func _sync_quality_from_world(world: Node) -> void:
	if world != null and world.has_method("get_quality_tier"):
		var qt: String = str(world.call("get_quality_tier")).strip_edges()
		if not qt.is_empty():
			_active_quality_tier = SeedLightingFrame.normalize_quality_tier(qt)


func _sync_initial_style_from_world(world: Node) -> void:
	if world != null and world.has_method("get_active_visual_style_preset"):
		_active_style_code = normalize_style_code(str(world.call("get_active_visual_style_preset")))
		return
	if world != null and world.has_method("get_active_style_preset"):
		_active_style_code = normalize_style_code(str(world.call("get_active_style_preset")))
		return
	var comp_rt: Node = _resolve_composition_runtime(world)
	if comp_rt != null and comp_rt.has_method("get_active_style_preset"):
		_active_style_code = normalize_style_code(str(comp_rt.call("get_active_style_preset")))
		return
	_active_style_code = "B"


func _resolve_hud_from_world(world: Node) -> Node:
	if world == null or not is_instance_valid(world):
		return null
	var h_node: Node = world.get_node_or_null("SeedHud")
	if h_node != null and is_instance_valid(h_node):
		return h_node
	var hv: Variant = world.get("hud")
	if hv is Node and is_instance_valid(hv):
		return hv as Node
	return null


func _resolve_player_from_world(world: Node) -> Node:
	if world == null or not is_instance_valid(world):
		return null
	var p_node: Node = world.get_node_or_null("Player")
	if p_node != null and is_instance_valid(p_node):
		return p_node
	var pv: Variant = world.get("player")
	if pv is Node and is_instance_valid(pv):
		return pv as Node
	return null


func _resolve_sun_light(world: Node) -> DirectionalLight3D:
	if world == null or not is_instance_valid(world):
		return null
	var s_node: Node = world.get_node_or_null("SunLight")
	if s_node is DirectionalLight3D:
		return s_node as DirectionalLight3D
	var sv: Variant = world.get("sun_light")
	if sv is DirectionalLight3D and is_instance_valid(sv):
		return sv as DirectionalLight3D
	return null


func _resolve_world_env(world: Node) -> WorldEnvironment:
	if world == null or not is_instance_valid(world):
		return null
	var w_node: Node = world.get_node_or_null("WorldEnvironment")
	if w_node is WorldEnvironment:
		return w_node as WorldEnvironment
	var wv: Variant = world.get("world_env")
	if wv is WorldEnvironment and is_instance_valid(wv):
		return wv as WorldEnvironment
	return null


func _resolve_composition_runtime(world: Node) -> Node:
	if world == null or not is_instance_valid(world):
		return null
	var cv: Variant = world.get("_city_composition_runtime")
	if cv is Node and is_instance_valid(cv):
		return cv as Node
	for path_s: String in ["SeedCityCompositionRuntime", "WorldStreamRoot/SeedCityCompositionRuntime"]:
		var cn: Node = world.get_node_or_null(path_s)
		if cn != null and is_instance_valid(cn):
			return cn
	return null


func _on_world_tree_exiting() -> void:
	detach_world()


func _on_world_quality_tier_changed(tier: String) -> void:
	sync_quality_tier(tier)
	if _user_selected_style:
		var world: Node = get_bound_world()
		if world != null:
			var def: Dictionary = get_style_definition(_active_style_code)
			if world.has_method("apply_visual_style_preset"):
				var sun_light: DirectionalLight3D = _resolve_sun_light(world)
				var world_env: WorldEnvironment = _resolve_world_env(world)
				var last_frame: Dictionary = SeedLightingFrame.get_last_applied_frame(world_env, sun_light)
				var cur_cal: String = str((last_frame.get("calibration", {}) as Dictionary).get("preset_id", ""))
				if cur_cal == str(def["lighting_preset"]):
					return
			_apply_lighting_preset_to_world(world, def)


static func _parse_vec3(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


static func _build_timestamp_slug() -> String:
	var dt: Dictionary = Time.get_datetime_dict_from_system()
	return "%04d%02d%02d_%02d%02d%02d" % [
		int(dt.get("year", 2026)),
		int(dt.get("month", 1)),
		int(dt.get("day", 1)),
		int(dt.get("hour", 0)),
		int(dt.get("minute", 0)),
		int(dt.get("second", 0)),
	]


static func _sanitize_slug(raw: String) -> String:
	var out: String = ""
	var clean: String = raw.strip_edges()
	for i: int in range(clean.length()):
		var ch: String = clean.substr(i, 1)
		var cp: int = clean.unicode_at(i)
		var is_alnum: bool = (cp >= 48 and cp <= 57) or (cp >= 65 and cp <= 90) or (cp >= 97 and cp <= 122)
		if is_alnum or ch == "_" or ch == "-":
			out += ch
		else:
			out += "_"
	return out if not out.is_empty() else "shot"
