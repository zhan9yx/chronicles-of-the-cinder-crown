class_name DesktopMain
extends Node

## Official single-player desktop entry controller composing 318 (SeedGame),
## 410 (CapitalSlice), 412 (SaveSlots + CloudSync), 413 (QualityPolicy + StreamBudget
## + AccessibilityVideo), and DesktopServices (Blueprint section 3.5 Seat 414A).
##
## Invariants:
## - Single official desktop entry point: res://scenes/desktop_main.tscn.
## - Preflights GDExtension classes via untyped ClassDB.class_exists (zero static Seed*Node types).
## - Fails gracefully to offline diagnostic mode when native extensions are absent.
## - Multiplayer entry strictly reports "multiplayer_tbd" unavailable.

const SEED_GAME_SCENE_PATH: String = "res://scenes/seed_game.tscn"
const CAPITAL_SLICE_SCENE_PATH: String = "res://scenes/capital_slice.tscn"
const REQUIRED_EXTENSION_CLASSES: Array[String] = ["SeedRuntimeNode", "SeedSaveNode"]

var boot_mode: String = "uninitialized"
var paused: bool = false
var _mounted_game: Node = null
var _mounted_city: Node = null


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
		quality_plan = qp.call("select", {"p95_frame_ms": 14.0}, "vulkan", "High")

	var sb: Node = get_node_or_null("StreamBudget")
	var stream_plan: Dictionary = {}
	if sb != null and sb.has_method("allocate_frame_budget"):
		stream_plan = sb.call("allocate_frame_budget", str(quality_plan.get("tier", "High")), 1024.0)

	var av: Node = get_node_or_null("AccessibilityVideo")
	var access_opts: Dictionary = {}
	if av != null and av.has_method("get_options"):
		access_opts = av.call("get_options")

	return {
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
	}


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
	return {"ok": true, "paused": paused}


func shutdown_clean() -> Dictionary:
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
	boot_mode = "shutdown_complete"
	return {"ok": true, "boot_mode": boot_mode}
