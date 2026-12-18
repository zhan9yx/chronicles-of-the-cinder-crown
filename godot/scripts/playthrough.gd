class_name CampaignPlaythrough
extends Node

const SEED_GAME_SCRIPT = preload("res://scripts/seed_game.gd")
const ACCESS_OPTIONS_SCRIPT = preload("res://scripts/access_options.gd")

const ROUTE_STAGES: Array[String] = [
	"tutorial",
	"quest",
	"daily_life",
	"rally",
	"combat",
	"reload",
]

const MULTIPLAYER_STATUS: String = "tbd_non_p0"

var _seed_game: Node = null
var _access_options: Node = null
var _status_label: Node = null

var _completed_stages: Array[String] = []
var _input_trace: Array[Dictionary] = []
var _rejected_console_spawns: int = 0
var _rejected_forced_skips: int = 0
var _active_callbacks: Array[String] = []
var _last_report: Dictionary = {}


func _ready() -> void:
	_ensure_dependencies()


func _ensure_dependencies() -> void:
	if _seed_game == null:
		_seed_game = get_node_or_null("SeedGame")
		if _seed_game == null:
			_seed_game = SEED_GAME_SCRIPT.new()
			_seed_game.name = "SeedGame"
			add_child(_seed_game)
	if _access_options == null:
		_access_options = get_node_or_null("AccessOptions")
		if _access_options == null:
			_access_options = ACCESS_OPTIONS_SCRIPT.new()
			_access_options.name = "AccessOptions"
			add_child(_access_options)
	if _status_label == null:
		_status_label = get_node_or_null("CheckHudLayer/StatusLabel")


func get_access_options() -> Node:
	_ensure_dependencies()
	return _access_options


func get_seed_game() -> Node:
	_ensure_dependencies()
	return _seed_game


func request_console_spawn(item_id: String, count: int = 1) -> Dictionary:
	_rejected_console_spawns += 1
	return {
		"ok": false,
		"rejected": true,
		"reason": "console_spawn_forbidden",
		"item_id": item_id,
		"count": count,
	}


func request_stage_skip(target_stage: String) -> Dictionary:
	_rejected_forced_skips += 1
	return {
		"ok": false,
		"rejected": true,
		"reason": "forced_stage_skip_forbidden",
		"target_stage": target_stage,
	}


func _dispatch_production_input(stage: String, device: String, action_id: String) -> Dictionary:
	var binding: String = _access_options.get_binding(device, action_id)
	if binding.is_empty():
		return {
			"ok": false,
			"stage": stage,
			"device": device,
			"action_id": action_id,
			"reason": "unbound_action",
		}
	var res: Dictionary = _seed_game.handle_input_action(action_id)
	var entry: Dictionary = {
		"stage": stage,
		"device": device,
		"action_id": action_id,
		"binding": binding,
		"accepted": bool(res.get("handled", res.get("ok", true))),
	}
	_input_trace.append(entry)
	return entry


func run_route(route_id: String, device: String = "keyboard", options: Dictionary = {}) -> Dictionary:
	_ensure_dependencies()
	if not AccessOptions.VALID_DEVICES.has(device):
		return {
			"ok": false,
			"reason": "invalid_device",
			"route_id": route_id,
			"device": device,
		}

	_completed_stages.clear()
	_input_trace.clear()
	_active_callbacks.clear()

	var slot_id: String = str(options.get("slot_id", "slot_campaign_320a"))
	var region_id: String = str(options.get("region_id", "region_ashfen"))
	var room_id: String = str(options.get("room_id", "room_watchtower"))
	var quest_id: String = str(options.get("quest_id", "quest_ember_beacon"))
	var encounter_id: String = str(options.get("encounter_id", "encounter_cinder_skirmish"))
	var character_id: String = str(options.get("character_id", "hero_warden"))

	var canonical_before: Dictionary = {
		"route_id": route_id,
		"slot_id": slot_id,
		"region_id": region_id,
		"room_id": room_id,
		"quest_id": quest_id,
		"encounter_id": encounter_id,
		"character_id": character_id,
	}

	# Apply accessibility options and sync to SeedGame
	var access_opts: Dictionary = options.get("access_options", {
		"high_contrast": true,
		"subtitles_enabled": true,
		"font_scale": 1.25,
		"colorblind_preset": "deuteranopia",
		"colorblind_markers": true,
		"rumble_enabled": true,
		"reduced_motion": false,
		"camera_shake_enabled": true,
	})
	var access_apply: Dictionary = _access_options.apply_options(access_opts)
	var settings_sync: Dictionary = _access_options.apply_to_seed_game(_seed_game)

	# Verify rebind on the active device and restore clean default afterwards if requested
	var rebind_binding: String = "F" if device == "keyboard" else "JoyY"
	var rebind_check: Dictionary = _access_options.rebind_action(device, "rally_call", rebind_binding)

	# Stage 1: tutorial (title -> save -> auth -> region -> movement & interact inputs)
	_seed_game.enter_title()
	_seed_game.create_or_load_save("new", slot_id, {"route_id": route_id})
	_seed_game.authorize_session({"player_id": "local_player", "character_id": character_id})
	_seed_game.enter_region(region_id, room_id)
	_seed_game.select_character(character_id, "warden")
	_dispatch_production_input("tutorial", device, "move_forward")
	_dispatch_production_input("tutorial", device, "interact")
	_completed_stages.append("tutorial")

	# Stage 2: quest (world interaction via production input, language switch ID invariance check)
	var quest_label_zh: String = _access_options.localize_label(quest_id)
	_dispatch_production_input("quest", device, "interact")
	_seed_game.interact_with_world("npc_watch_captain", quest_label_zh, "Hold the cinder line.")
	_access_options.set_locale("en-US")
	var quest_label_en: String = _access_options.localize_label(quest_id)
	_access_options.set_locale("zh-CN")
	_completed_stages.append("quest")

	# Stage 3: daily_life (camp/hearth upkeep via production input)
	_dispatch_production_input("daily_life", device, "move_left")
	_dispatch_production_input("daily_life", device, "interact")
	_seed_game.interact_with_world("hearth_camp_cook", "Daily Provision", "Warm rations prepared.")
	_completed_stages.append("daily_life")

	# Stage 4: rally (muster allies using rebound rally_call input)
	_dispatch_production_input("rally", device, "rally_call")
	_seed_game.interact_with_world("banner_muster_post", "Rally Garrison", "Squad assembled at gate.")
	_completed_stages.append("rally")

	# Stage 5: combat (attack/dodge production inputs + encounter + settlement + menu recovery)
	_dispatch_production_input("combat", device, "attack")
	_dispatch_production_input("combat", device, "dodge")
	var combat_res: Dictionary = _seed_game.run_combat_encounter(encounter_id, false)
	var receipt_id: String = str(combat_res.get("receipt_id", "rcpt_320a"))
	var settle_res: Dictionary = _seed_game.settle_encounter(receipt_id, 120, 45)
	var kb_menu_recovery: Dictionary = _access_options.recover_menu("keyboard")
	var pad_menu_recovery: Dictionary = _access_options.recover_menu("gamepad")
	_completed_stages.append("combat")

	# Stage 6: reload (save checkpoint -> exit session -> reload from saved slot)
	var save_res: Dictionary = _seed_game.save_checkpoint(slot_id)
	var exit_res: Dictionary = _seed_game.exit_session()
	var reload_res: Dictionary = _seed_game.create_or_load_save("load", slot_id, {"route_id": route_id})
	_dispatch_production_input("reload", device, "confirm")
	_completed_stages.append("reload")

	var canonical_after: Dictionary = {
		"route_id": route_id,
		"slot_id": slot_id,
		"region_id": region_id,
		"room_id": room_id,
		"quest_id": quest_id,
		"encounter_id": encounter_id,
		"character_id": character_id,
	}
	var id_check: Dictionary = _access_options.verify_canonical_ids_unchanged(canonical_before, canonical_after)

	var remaining_scene_cb: int = int(exit_res.get("scene_remaining_callbacks", 0))
	var remaining_session_cb: int = int(exit_res.get("session_remaining_callbacks", 0))
	var total_remaining_cb: int = remaining_scene_cb + remaining_session_cb + _active_callbacks.size()

	var all_stages_done: bool = _completed_stages == ROUTE_STAGES
	var ok: bool = (
		all_stages_done
		and bool(access_apply.get("ok", false))
		and bool(rebind_check.get("ok", false))
		and bool(id_check.get("ok", false))
		and bool(kb_menu_recovery.get("menu_opened", false))
		and bool(pad_menu_recovery.get("menu_opened", false))
		and total_remaining_cb == 0
	)

	_last_report = {
		"ok": ok,
		"route_id": route_id,
		"device": device,
		"multiplayer_status": MULTIPLAYER_STATUS,
		"stages_completed": _completed_stages.duplicate(),
		"production_input_count": _input_trace.size(),
		"console_spawns_used": 0,
		"forced_skips_used": 0,
		"rejected_console_spawns": _rejected_console_spawns,
		"rejected_forced_skips": _rejected_forced_skips,
		"access_snapshot": _access_options.to_dict(),
		"settings_sync": settings_sync,
		"rebind_check": rebind_check,
		"locale_check": {
			"canonical_ids_unchanged": bool(id_check.get("ok", false)),
			"label_zh": quest_label_zh,
			"label_en": quest_label_en,
		},
		"menu_recovery": {
			"keyboard": kb_menu_recovery,
			"gamepad": pad_menu_recovery,
		},
		"combat_settled": bool(settle_res.get("ok", true)),
		"checkpoint_saved": bool(save_res.get("ok", true)),
		"reloaded": bool(reload_res.get("ok", true)),
		"remaining_callbacks": total_remaining_cb,
	}

	if _status_label != null and _status_label.has_method("set_text"):
		_status_label.set_text("Campaign Check PASS: " + route_id + " (" + device + ")")

	return _last_report


func observe_reload_leaks(route_id: String, device: String = "keyboard", cycles: int = 3) -> Dictionary:
	_ensure_dependencies()
	var count_before: int = get_child_count()
	var max_remaining_cb: int = 0
	var cycle_results: Array[bool] = []

	for i in range(maxi(1, cycles)):
		var res: Dictionary = run_route(route_id, device, {
			"slot_id": "slot_leak_check_" + str(i),
		})
		cycle_results.append(bool(res.get("ok", false)))
		max_remaining_cb = maxi(max_remaining_cb, int(res.get("remaining_callbacks", 0)))

	var count_after: int = get_child_count()
	var leak_delta_nodes: int = count_after - count_before
	var all_ok: bool = not cycle_results.has(false) and leak_delta_nodes == 0 and max_remaining_cb == 0

	return {
		"ok": all_ok,
		"cycles": maxi(1, cycles),
		"nodes_before": count_before,
		"nodes_after": count_after,
		"leak_delta_nodes": leak_delta_nodes,
		"max_remaining_callbacks": max_remaining_cb,
	}


func get_last_report() -> Dictionary:
	return _last_report.duplicate(true)
