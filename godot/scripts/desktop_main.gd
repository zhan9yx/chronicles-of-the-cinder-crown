class_name DesktopMain
extends Node

## Official single-player desktop entry controller composing 318 (SeedGame),
## 410 (CapitalSlice), 412 (SaveSlots + CloudSync), 413 (QualityPolicy + StreamBudget
## + AccessibilityVideo), DesktopServices (Blueprint section 3.5 Seat 414A),
## and Track A4 interactive LaunchMenu -> SeedWorldMain unified playable world.
##
## Invariants:
## - Single official desktop entry point: res://scenes/desktop_main.tscn.
## - Preflights GDExtension classes via untyped ClassDB.class_exists (zero static Seed*Node types).
## - Fails gracefully to offline diagnostic mode when native extensions are absent.
## - Multiplayer entry strictly reports "multiplayer_tbd" unavailable.
## - 100% backwards-compatible with wp_414a.gd and live_414a.gd.

const SEED_GAME_SCENE_PATH: String = "res://scenes/seed_game.tscn"
const CAPITAL_SLICE_SCENE_PATH: String = "res://scenes/capital_slice.tscn"
const LAUNCH_MENU_SCENE_PATH: String = "res://scenes/launch_menu.tscn"
const SEED_WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const QUICKSAVE_PATH: String = "user://saves/quicksave.json"
const REQUIRED_EXTENSION_CLASSES: Array[String] = ["SeedRuntimeNode", "SeedSaveNode"]

@export var force_auto_boot: bool = false

var boot_mode: String = "uninitialized"
var paused: bool = false
var active_quality_tier: String = "High"

var _mounted_game: Node = null
var _mounted_city: Node = null
var _mounted_launch_menu: Node = null
var _mounted_world: Node = null
var _last_boot_report: Dictionary = {}
var _interactive_booted: bool = false


func _ready() -> void:
	var cli: Dictionary = parse_launch_args()
	var requested_tier: String = str(cli.get("quality", ""))
	if not requested_tier.is_empty():
		active_quality_tier = _normalize_tier(requested_tier)

	if bool(cli.get("no_auto_boot", false)):
		return

	# Keep passive for unit/integration SceneTree harnesses (wp_414a / live_414a)
	# unless explicitly opted in via force_auto_boot or --auto-boot / --quick-play.
	if _is_script_runner() and not force_auto_boot and not bool(cli.get("auto_boot", false)) and not bool(cli.get("quick_play", false)):
		return

	boot_interactive({
		"quick_play": bool(cli.get("quick_play", false)),
		"quality": active_quality_tier,
	})


func _exit_tree() -> void:
	_disconnect_launch_menu_signals()
	_disconnect_world_signals()


func _is_script_runner() -> bool:
	var args: PackedStringArray = OS.get_cmdline_args()
	for i: int in range(args.size()):
		var tok: String = args[i]
		if tok == "--script" or tok == "-s":
			return true
	return false


func parse_launch_args() -> Dictionary:
	var no_auto_boot: bool = false
	var auto_boot: bool = false
	var quick_play: bool = false
	var quality: String = ""

	var arg_lists: Array[PackedStringArray] = [
		OS.get_cmdline_user_args(),
		OS.get_cmdline_args(),
	]
	for args: PackedStringArray in arg_lists:
		for i: int in range(args.size()):
			var tok: String = args[i].strip_edges()
			if tok == "--no-auto-boot":
				no_auto_boot = true
			elif tok == "--auto-boot":
				auto_boot = true
			elif tok == "--quick-play":
				quick_play = true
			elif tok == "--quality" and i + 1 < args.size():
				quality = args[i + 1].strip_edges()
			elif tok.begins_with("--quality="):
				quality = tok.substr("--quality=".length()).strip_edges()

	return {
		"no_auto_boot": no_auto_boot,
		"auto_boot": auto_boot,
		"quick_play": quick_play,
		"quality": quality,
	}


func _normalize_tier(raw: String) -> String:
	match raw.strip_edges().to_lower():
		"low":
			return "Low"
		"med", "medium":
			return "Medium"
		"high":
			return "High"
		"ultra":
			return "Ultra"
		_:
			return "High"


func _policy_tier_name(tier: String) -> String:
	var norm: String = _normalize_tier(tier)
	if norm == "Medium":
		return "Med"
	return norm


func preflight_extensions() -> Dictionary:
	var present: Array[String] = []
	var missing: Array[String] = []
	for cls_name in REQUIRED_EXTENSION_CLASSES:
		if ClassDB.class_exists(cls_name):
			present.append(cls_name)
		else:
			missing.append(cls_name)

	var all_ok: bool = missing.is_empty()
	boot_mode = "official_desktop_ready" if all_ok else "offline_diagnostic_fallback"

	var banner: Node = get_node_or_null("DiagnosticLayer/DiagnosticBanner")
	if banner != null and banner is Label:
		if all_ok:
			(banner as Label).text = "DesktopMain: Extensions verified (official single-player ready)"
		else:
			(banner as Label).text = (
				"DesktopMain: Offline diagnostic fallback (missing extensions: %s)"
				% ", ".join(missing)
			)

	return {
		"ok": all_ok,
		"boot_mode": boot_mode,
		"present_classes": present,
		"missing_classes": missing,
		"fallback_active": not all_ok,
	}


func boot_sequence(save_dir: String = "") -> Dictionary:
	var preflight: Dictionary = preflight_extensions()

	var services: Node = get_node_or_null("DesktopServices")
	var platform: Dictionary = {}
	if services != null and services.has_method("get_platform_summary"):
		platform = services.call("get_platform_summary")
		services.call(
			"record_diagnostic_event",
			"boot_preflight",
			"Completed extension preflight",
			{"boot_mode": boot_mode, "missing_count": (preflight["missing_classes"] as Array).size()}
		)

	var save_slots: Node = get_node_or_null("SaveSlots")
	var repair: Dictionary = {"ok": true, "skipped": true}
	if save_slots != null:
		if not save_dir.is_empty():
			save_slots.set("save_dir", save_dir)
		if save_slots.has_method("cold_start_repair"):
			repair = save_slots.call("cold_start_repair", save_dir)

	var cloud_sync: Node = get_node_or_null("CloudSync")
	var cloud_status: Dictionary = {"available": false, "status": "steam_cloud_unavailable"}
	if cloud_sync != null and cloud_sync.has_method("get_cloud_status"):
		cloud_status = cloud_sync.call("get_cloud_status")

	var qp: Node = get_node_or_null("QualityPolicy")
	var quality_plan: Dictionary = {}
	if qp != null and qp.has_method("select"):
		quality_plan = qp.call("select", {"p95_frame_ms": 14.0}, _detect_gpu_backend(), _policy_tier_name(active_quality_tier))

	var sb: Node = get_node_or_null("StreamBudget")
	var stream_plan: Dictionary = {}
	if sb != null and sb.has_method("allocate_frame_budget"):
		stream_plan = sb.call("allocate_frame_budget", str(quality_plan.get("tier", "High")), 1024.0)

	var av: Node = get_node_or_null("AccessibilityVideo")
	var access_opts: Dictionary = {}
	if av != null and av.has_method("get_options"):
		access_opts = av.call("get_options")

	var report: Dictionary = {
		"ok": true,
		"entry_scene": "res://scenes/desktop_main.tscn",
		"preflight": preflight,
		"platform": platform,
		"save_repair": repair,
		"cloud_status": cloud_status,
		"quality_plan": quality_plan,
		"stream_budget": stream_plan,
		"accessibility_video": access_opts,
		"multiplayer": request_multiplayer_entry(),
		"quality_tier": active_quality_tier,
	}
	_last_boot_report = report.duplicate(true)
	return report


func get_boot_report() -> Dictionary:
	var report: Dictionary = _last_boot_report.duplicate(true)
	report["boot_mode"] = boot_mode
	report["paused"] = paused
	report["quality_tier"] = active_quality_tier
	report["interactive_booted"] = _interactive_booted
	report["launch_menu_mounted"] = (_mounted_launch_menu != null and is_instance_valid(_mounted_launch_menu))
	report["seed_world_mounted"] = (_mounted_world != null and is_instance_valid(_mounted_world))
	report["legacy_game_mounted"] = (_mounted_game != null and is_instance_valid(_mounted_game))
	report["capital_slice_mounted"] = (_mounted_city != null and is_instance_valid(_mounted_city))
	return report


func boot_interactive(opts: Dictionary = {}) -> Dictionary:
	if opts.has("quality"):
		active_quality_tier = _normalize_tier(str(opts["quality"]))
	var boot_rep: Dictionary = boot_sequence(str(opts.get("save_dir", "")))
	_interactive_booted = true

	var banner: Node = get_node_or_null("DiagnosticLayer/DiagnosticBanner")
	if banner is CanvasItem:
		(banner as CanvasItem).visible = false

	if bool(opts.get("quick_play", false)):
		var world_res: Dictionary = mount_seed_world({
			"quality_tier": active_quality_tier,
			"load_save": bool(opts.get("load_save", false)),
		})
		return {
			"ok": bool(world_res.get("ok", false)),
			"mode": "quick_play",
			"boot": boot_rep,
			"world": world_res,
		}

	var menu_res: Dictionary = mount_launch_menu()
	return {
		"ok": bool(menu_res.get("ok", false)),
		"mode": "launch_menu",
		"boot": boot_rep,
		"launch_menu": menu_res,
	}


func mount_launch_menu() -> Dictionary:
	if _mounted_launch_menu != null and is_instance_valid(_mounted_launch_menu):
		_refresh_launch_menu_diagnostics()
		return {"ok": true, "scene": LAUNCH_MENU_SCENE_PATH, "already_mounted": true}
	if not ResourceLoader.exists(LAUNCH_MENU_SCENE_PATH):
		return {"ok": false, "reason": "launch_menu_scene_missing", "scene": LAUNCH_MENU_SCENE_PATH}
	var packed: Resource = ResourceLoader.load(LAUNCH_MENU_SCENE_PATH)
	if packed == null or not (packed is PackedScene):
		return {"ok": false, "reason": "launch_menu_load_failed", "scene": LAUNCH_MENU_SCENE_PATH}

	var inst: Node = (packed as PackedScene).instantiate()
	var menu_layer: Node = get_node_or_null("MenuLayer")
	if menu_layer != null:
		menu_layer.add_child(inst)
	else:
		add_child(inst)
	_mounted_launch_menu = inst
	_connect_launch_menu_signals()
	if _mounted_launch_menu.has_method("set_quality_tier"):
		_mounted_launch_menu.call("set_quality_tier", active_quality_tier)
	_refresh_launch_menu_diagnostics()
	return {"ok": true, "scene": LAUNCH_MENU_SCENE_PATH, "already_mounted": false}


func unmount_launch_menu(immediate: bool = false) -> void:
	_disconnect_launch_menu_signals()
	var menu: Node = _mounted_launch_menu
	_mounted_launch_menu = null
	if menu != null and is_instance_valid(menu):
		if menu.get_parent() != null:
			menu.get_parent().remove_child(menu)
		if immediate:
			menu.free()
		else:
			menu.queue_free()


func get_mounted_launch_menu() -> Node:
	if _mounted_launch_menu != null and is_instance_valid(_mounted_launch_menu):
		return _mounted_launch_menu
	return null


func mount_seed_world(opts: Dictionary = {}) -> Dictionary:
	if opts.has("quality_tier"):
		active_quality_tier = _normalize_tier(str(opts["quality_tier"]))
	if not ResourceLoader.exists(SEED_WORLD_SCENE_PATH):
		return {"ok": false, "reason": "seed_world_scene_missing", "scene": SEED_WORLD_SCENE_PATH}
	var packed: Resource = ResourceLoader.load(SEED_WORLD_SCENE_PATH)
	if packed == null or not (packed is PackedScene):
		return {"ok": false, "reason": "seed_world_load_failed", "scene": SEED_WORLD_SCENE_PATH}

	unmount_launch_menu()
	unmount_seed_world()

	var inst: Node = (packed as PackedScene).instantiate()
	if inst.has_method("configure_launch"):
		inst.call("configure_launch", {
			"quality_tier": active_quality_tier,
			"load_save": bool(opts.get("load_save", false)),
			"save_path": str(opts.get("save_path", QUICKSAVE_PATH)),
			"world_seed": int(opts.get("world_seed", 202604)),
			"world_seed_id": str(opts.get("world_seed_id", "cinder_crown_202604")),
			"selected_character_id": str(opts.get("selected_character_id", "char_cinder")),
		})

	var mount_parent: Node = get_node_or_null("WorldMount")
	if mount_parent != null:
		mount_parent.add_child(inst)
	else:
		add_child(inst)
	_mounted_world = inst
	_connect_world_signals()
	return {"ok": true, "scene": SEED_WORLD_SCENE_PATH, "quality_tier": active_quality_tier}


func unmount_seed_world(immediate: bool = false) -> void:
	_disconnect_world_signals()
	var world: Node = _mounted_world
	_mounted_world = null
	if world != null and is_instance_valid(world):
		if world.has_method("cleanup"):
			world.call("cleanup")
		if world.get_parent() != null:
			world.get_parent().remove_child(world)
		if immediate:
			world.free()
		else:
			world.queue_free()


func get_mounted_seed_world() -> Node:
	if _mounted_world != null and is_instance_valid(_mounted_world):
		return _mounted_world
	return null


func set_quality_tier(tier: String) -> String:
	active_quality_tier = _normalize_tier(tier)
	var qp: Node = get_node_or_null("QualityPolicy")
	if qp != null and qp.has_method("select"):
		qp.call("select", {"p95_frame_ms": 14.0}, _detect_gpu_backend(), _policy_tier_name(active_quality_tier))
	var sb: Node = get_node_or_null("StreamBudget")
	if sb != null and sb.has_method("allocate_frame_budget"):
		sb.call("allocate_frame_budget", _policy_tier_name(active_quality_tier), 1024.0)
	if _mounted_launch_menu != null and is_instance_valid(_mounted_launch_menu) and _mounted_launch_menu.has_method("set_quality_tier"):
		_mounted_launch_menu.call("set_quality_tier", active_quality_tier)
	if _mounted_world != null and is_instance_valid(_mounted_world) and _mounted_world.has_method("set_quality_tier"):
		_mounted_world.call("set_quality_tier", active_quality_tier)
	return active_quality_tier


func mount_game_scene() -> Dictionary:
	if _mounted_game != null and is_instance_valid(_mounted_game):
		return {"ok": true, "scene": SEED_GAME_SCENE_PATH, "already_mounted": true}
	if not ResourceLoader.exists(SEED_GAME_SCENE_PATH):
		return {"ok": false, "reason": "seed_game_scene_missing", "scene": SEED_GAME_SCENE_PATH}
	var packed = ResourceLoader.load(SEED_GAME_SCENE_PATH)
	if packed == null or not (packed is PackedScene):
		return {"ok": false, "reason": "seed_game_load_failed", "scene": SEED_GAME_SCENE_PATH}
	var inst: Node = (packed as PackedScene).instantiate()
	var mount_parent: Node = get_node_or_null("GameMount")
	if mount_parent != null:
		mount_parent.add_child(inst)
	else:
		add_child(inst)
	_mounted_game = inst
	return {"ok": true, "scene": SEED_GAME_SCENE_PATH, "already_mounted": false}


func mount_capital_slice() -> Dictionary:
	if _mounted_city != null and is_instance_valid(_mounted_city):
		return {"ok": true, "scene": CAPITAL_SLICE_SCENE_PATH, "already_mounted": true}
	if not ResourceLoader.exists(CAPITAL_SLICE_SCENE_PATH):
		return {"ok": false, "reason": "capital_slice_scene_missing", "scene": CAPITAL_SLICE_SCENE_PATH}
	var packed = ResourceLoader.load(CAPITAL_SLICE_SCENE_PATH)
	if packed == null or not (packed is PackedScene):
		return {"ok": false, "reason": "capital_slice_load_failed", "scene": CAPITAL_SLICE_SCENE_PATH}
	var inst: Node = (packed as PackedScene).instantiate()
	var mount_parent: Node = get_node_or_null("CityMount")
	if mount_parent != null:
		mount_parent.add_child(inst)
	else:
		add_child(inst)
	_mounted_city = inst
	return {"ok": true, "scene": CAPITAL_SLICE_SCENE_PATH, "already_mounted": false}


func request_multiplayer_entry() -> Dictionary:
	return {
		"ok": false,
		"available": false,
		"status": "multiplayer_tbd",
		"reason": "singleplayer_only_rc",
	}


func pause_session(next_paused: bool) -> Dictionary:
	paused = next_paused
	if _mounted_world != null and is_instance_valid(_mounted_world) and _mounted_world.has_method("set_world_paused"):
		_mounted_world.call("set_world_paused", paused)
	return {"ok": true, "paused": paused}


func shutdown_clean() -> Dictionary:
	unmount_seed_world(true)
	unmount_launch_menu(true)

	if _mounted_city != null and is_instance_valid(_mounted_city):
		if _mounted_city.has_method("cleanup"):
			_mounted_city.call("cleanup")
		if _mounted_city.get_parent() != null:
			_mounted_city.get_parent().remove_child(_mounted_city)
		_mounted_city.free()
	_mounted_city = null

	if _mounted_game != null and is_instance_valid(_mounted_game):
		if _mounted_game.get_parent() != null:
			_mounted_game.get_parent().remove_child(_mounted_game)
		_mounted_game.free()
	_mounted_game = null

	var save_slots: Node = get_node_or_null("SaveSlots")
	if save_slots != null and save_slots.has_method("cleanup"):
		save_slots.call("cleanup")

	paused = false
	_interactive_booted = false
	boot_mode = "shutdown_complete"
	return {"ok": true, "boot_mode": boot_mode}


func _detect_gpu_backend() -> String:
	if OS.get_name() == "macOS":
		return "metal"
	return "vulkan"


func _refresh_launch_menu_diagnostics() -> void:
	if _mounted_launch_menu == null or not is_instance_valid(_mounted_launch_menu):
		return
	if not _mounted_launch_menu.has_method("set_diagnostics"):
		return
	var preflight: Dictionary = _last_boot_report.get("preflight", preflight_extensions()) as Dictionary
	var present: Array = preflight.get("present_classes", []) as Array
	_mounted_launch_menu.call("set_diagnostics", {
		"runtime_loaded": present.has("SeedRuntimeNode") or ClassDB.class_exists("SeedRuntimeNode"),
		"save_loaded": present.has("SeedSaveNode") or ClassDB.class_exists("SeedSaveNode"),
		"boot_mode": boot_mode,
	})


func _connect_launch_menu_signals() -> void:
	if _mounted_launch_menu == null:
		return
	if _mounted_launch_menu.has_signal("new_world_requested") and not _mounted_launch_menu.is_connected("new_world_requested", _on_menu_new_world):
		_mounted_launch_menu.connect("new_world_requested", _on_menu_new_world)
	if _mounted_launch_menu.has_signal("continue_save_requested") and not _mounted_launch_menu.is_connected("continue_save_requested", _on_menu_continue_save):
		_mounted_launch_menu.connect("continue_save_requested", _on_menu_continue_save)
	if _mounted_launch_menu.has_signal("quality_tier_changed") and not _mounted_launch_menu.is_connected("quality_tier_changed", _on_menu_quality_changed):
		_mounted_launch_menu.connect("quality_tier_changed", _on_menu_quality_changed)
	if _mounted_launch_menu.has_signal("quit_requested") and not _mounted_launch_menu.is_connected("quit_requested", _on_menu_quit):
		_mounted_launch_menu.connect("quit_requested", _on_menu_quit)


func _disconnect_launch_menu_signals() -> void:
	if _mounted_launch_menu == null or not is_instance_valid(_mounted_launch_menu):
		return
	if _mounted_launch_menu.has_signal("new_world_requested") and _mounted_launch_menu.is_connected("new_world_requested", _on_menu_new_world):
		_mounted_launch_menu.disconnect("new_world_requested", _on_menu_new_world)
	if _mounted_launch_menu.has_signal("continue_save_requested") and _mounted_launch_menu.is_connected("continue_save_requested", _on_menu_continue_save):
		_mounted_launch_menu.disconnect("continue_save_requested", _on_menu_continue_save)
	if _mounted_launch_menu.has_signal("quality_tier_changed") and _mounted_launch_menu.is_connected("quality_tier_changed", _on_menu_quality_changed):
		_mounted_launch_menu.disconnect("quality_tier_changed", _on_menu_quality_changed)
	if _mounted_launch_menu.has_signal("quit_requested") and _mounted_launch_menu.is_connected("quit_requested", _on_menu_quit):
		_mounted_launch_menu.disconnect("quit_requested", _on_menu_quit)


func _connect_world_signals() -> void:
	if _mounted_world == null:
		return
	if _mounted_world.has_signal("return_to_menu_requested") and not _mounted_world.is_connected("return_to_menu_requested", _on_world_return_to_menu):
		_mounted_world.connect("return_to_menu_requested", _on_world_return_to_menu)
	if _mounted_world.has_signal("quality_tier_changed") and not _mounted_world.is_connected("quality_tier_changed", _on_world_quality_changed):
		_mounted_world.connect("quality_tier_changed", _on_world_quality_changed)


func _disconnect_world_signals() -> void:
	if _mounted_world == null or not is_instance_valid(_mounted_world):
		return
	if _mounted_world.has_signal("return_to_menu_requested") and _mounted_world.is_connected("return_to_menu_requested", _on_world_return_to_menu):
		_mounted_world.disconnect("return_to_menu_requested", _on_world_return_to_menu)
	if _mounted_world.has_signal("quality_tier_changed") and _mounted_world.is_connected("quality_tier_changed", _on_world_quality_changed):
		_mounted_world.disconnect("quality_tier_changed", _on_world_quality_changed)


func _on_menu_new_world(options: Dictionary) -> void:
	var launch_opts: Dictionary = options.duplicate(true)
	launch_opts["load_save"] = false
	mount_seed_world(launch_opts)


func _on_menu_continue_save(options: Dictionary) -> void:
	var launch_opts: Dictionary = options.duplicate(true)
	launch_opts["load_save"] = true
	mount_seed_world(launch_opts)


func _on_menu_quality_changed(tier: String) -> void:
	set_quality_tier(tier)


func _on_menu_quit() -> void:
	shutdown_clean()
	if get_tree() != null:
		get_tree().quit(0)


func _on_world_return_to_menu() -> void:
	unmount_seed_world()
	mount_launch_menu()


func _on_world_quality_changed(tier: String) -> void:
	active_quality_tier = _normalize_tier(tier)
	var qp: Node = get_node_or_null("QualityPolicy")
	if qp != null and qp.has_method("select"):
		qp.call("select", {"p95_frame_ms": 14.0}, _detect_gpu_backend(), _policy_tier_name(active_quality_tier))
