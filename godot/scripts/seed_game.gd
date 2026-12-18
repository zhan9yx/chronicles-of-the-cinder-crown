class_name SeedGame
extends Node

## Primary single-player game composition root (Wave W318 Seat 318A).
## Connects Title -> CreateOrLoad -> Authorize -> Region -> Character -> Interact ->
## Combat -> Settle -> Save -> Exit in a single authoritative session, wiring
## combat, room streaming, journal/dialogue, settings, audio, input, error recovery,
## and HUD consumption.
##
## Zero static Seed*Node type annotations. Zero ENet/Steam/external network code.

signal hud_updated(snapshot: Dictionary)
signal error_recovered(source: String, recovery_stage: String)
signal campaign_saved(slot_id: String, revision: int)

@onready var composition: SessionComposition = get_node_or_null("SessionComposition") as SessionComposition
@onready var transition: SceneTransition = get_node_or_null("SceneTransition") as SceneTransition
@onready var session_frame: SessionFrame = get_node_or_null("SessionFrame") as SessionFrame

var active_slot_id: String = ""
var active_character_id: String = ""
var active_archetype: String = "standard"
var active_region_id: String = ""
var active_room_id: String = ""
var journal_entries: Array[Dictionary] = []
var dialogue_log: Array[Dictionary] = []
var combat_receipts: Array[Dictionary] = []
var input_log: Array[String] = []
var audio_levels: Dictionary = {"master": 0.8, "music": 0.65, "sfx": 0.85}
var settings_state: Dictionary = {"quality_tier": "High", "subtitles": true, "local_model": false}
var save_revision: int = 0
var last_error: String = ""
var _initialized_children: bool = false


func _ready() -> void:
	_ensure_components()
	_refresh_hud()


func _ensure_components() -> void:
	if _initialized_children:
		return
	if composition == null:
		composition = SessionComposition.new()
		composition.name = "SessionComposition"
		add_child(composition)
	if transition == null:
		transition = SceneTransition.new()
		transition.name = "SceneTransition"
		add_child(transition)
	if session_frame == null:
		session_frame = SessionFrame.new()
		session_frame.name = "SessionFrame"
		add_child(session_frame)
	_initialized_children = true


func enter_title() -> Dictionary:
	_ensure_components()
	transition.reset()
	var res: Dictionary = transition.advance_stage("Title", "title_screen", "")
	_refresh_hud()
	return res


func enter_multiplayer(opts: Dictionary = {}) -> Dictionary:
	_ensure_components()
	var diag: Dictionary = composition.request_multiplayer_entry(opts)
	last_error = str(diag.get("reason", "multiplayer_tbd"))
	_refresh_hud()
	return diag


func create_or_load_save(mode: String, slot_id: String, config: Dictionary = {}) -> Dictionary:
	_ensure_components()
	var merged: Dictionary = config.duplicate(true)
	merged["session_id"] = "sp_%s_%s" % [mode, slot_id]
	var comp_res: Dictionary = composition.compose_session(merged)
	if not bool(comp_res.get("ok", false)):
		last_error = str(comp_res.get("reason", "compose_failed"))
		_refresh_hud()
		return comp_res
	active_slot_id = slot_id
	var stage_res: Dictionary = transition.advance_stage("CreateOrLoad", "save_loader", "")
	_refresh_hud()
	return {
		"ok": bool(stage_res.get("ok", false)),
		"mode": mode,
		"slot_id": slot_id,
		"session_id": comp_res.get("session_id", ""),
		"epoch": comp_res.get("epoch", 0),
		"boundaries": comp_res.get("boundaries", {}),
	}


func authorize_session(player_profile: Dictionary) -> Dictionary:
	_ensure_components()
	if not composition.session_active:
		return {"ok": false, "reason": "no_active_session"}
	var profile_name: String = str(player_profile.get("profile_id", "local_hero"))
	if profile_name.strip_edges().is_empty():
		return {"ok": false, "reason": "invalid_profile"}
	var stage_res: Dictionary = transition.advance_stage("Authorize", "session_gate", "")
	_refresh_hud()
	return {"ok": bool(stage_res.get("ok", false)), "profile_id": profile_name}


func enter_region(region_id: String, room_id: String) -> Dictionary:
	_ensure_components()
	if not composition.session_active:
		return {"ok": false, "reason": "no_active_session"}
	active_region_id = region_id
	active_room_id = room_id
	var stage_res: Dictionary = transition.advance_stage("Region", region_id, room_id)
	_refresh_hud()
	return stage_res


func stream_to_room(region_id: String, room_id: String) -> Dictionary:
	_ensure_components()
	if not composition.session_active:
		return {"ok": false, "reason": "no_active_session"}
	var res: Dictionary = transition.transition_region_room(region_id, room_id)
	if bool(res.get("ok", false)):
		active_region_id = region_id
		active_room_id = room_id
	_refresh_hud()
	return res


func select_character(character_id: String, archetype: String = "standard") -> Dictionary:
	_ensure_components()
	if not composition.session_active:
		return {"ok": false, "reason": "no_active_session"}
	active_character_id = character_id
	active_archetype = archetype
	var stage_res: Dictionary = transition.advance_stage("Character", active_region_id, active_room_id)
	_refresh_hud()
	return {
		"ok": bool(stage_res.get("ok", false)),
		"character_id": active_character_id,
		"archetype": active_archetype,
	}


func interact_with_world(target_id: String, quest_title: String, dialogue_line: String) -> Dictionary:
	_ensure_components()
	if not composition.session_active:
		return {"ok": false, "reason": "no_active_session"}
	var stage_res: Dictionary = transition.advance_stage("Interact", active_region_id, active_room_id)
	journal_entries.append({
		"target_id": target_id,
		"title": quest_title,
		"status": "active",
	})
	dialogue_log.append({
		"speaker": target_id,
		"line": dialogue_line,
		"source": "rule_fallback" if not bool(composition.capability_boundaries["local_model"]["available"]) else "local_model",
	})
	_refresh_hud()
	return {
		"ok": bool(stage_res.get("ok", false)),
		"journal_count": journal_entries.size(),
		"dialogue_count": dialogue_log.size(),
	}


func run_combat_encounter(encounter_id: String, simulate_error: bool = false) -> Dictionary:
	_ensure_components()
	if not composition.session_active:
		return {"ok": false, "reason": "no_active_session"}
	var stage_res: Dictionary = transition.advance_stage("Combat", active_region_id, active_room_id)
	if simulate_error:
		last_error = "combat_actor_desync_recovered"
		var rec: Dictionary = transition.advance_stage("Region", active_region_id, active_room_id)
		error_recovered.emit("combat", "Region")
		_refresh_hud()
		return {
			"ok": false,
			"recovered": bool(rec.get("ok", false)),
			"reason": last_error,
			"stage": transition.current_stage,
		}
	_refresh_hud()
	return {
		"ok": bool(stage_res.get("ok", false)),
		"encounter_id": encounter_id,
		"stage": transition.current_stage,
	}


func settle_encounter(receipt_id: String, xp_gain: int, gold_gain: int) -> Dictionary:
	_ensure_components()
	if not composition.session_active:
		return {"ok": false, "reason": "no_active_session"}
	var stage_res: Dictionary = transition.advance_stage("Settle", active_region_id, active_room_id)
	combat_receipts.append({
		"receipt_id": receipt_id,
		"xp": xp_gain,
		"gold": gold_gain,
	})
	_refresh_hud()
	return {
		"ok": bool(stage_res.get("ok", false)),
		"receipt_id": receipt_id,
		"receipt_count": combat_receipts.size(),
	}


func save_checkpoint(slot_id: String) -> Dictionary:
	_ensure_components()
	if not composition.session_active:
		return {"ok": false, "reason": "no_active_session"}
	var stage_res: Dictionary = transition.advance_stage("Save", active_region_id, active_room_id)
	save_revision += 1
	active_slot_id = slot_id
	campaign_saved.emit(slot_id, save_revision)
	_refresh_hud()
	return {
		"ok": bool(stage_res.get("ok", false)),
		"slot_id": slot_id,
		"save_revision": save_revision,
	}


func exit_session() -> Dictionary:
	_ensure_components()
	var tr_res: Dictionary = transition.teardown_active_scene()
	var comp_res: Dictionary = composition.release_session()
	journal_entries.clear()
	dialogue_log.clear()
	combat_receipts.clear()
	active_character_id = ""
	active_region_id = ""
	active_room_id = ""
	_refresh_hud()
	return {
		"ok": true,
		"scene_remaining_callbacks": int(tr_res.get("remaining_callbacks", -1)),
		"session_remaining_callbacks": int(comp_res.get("remaining_callbacks", -1)),
		"released_session_id": comp_res.get("released_session_id", ""),
	}


func handle_input_action(action_name: String) -> Dictionary:
	_ensure_components()
	input_log.append(action_name)
	_refresh_hud()
	return {"ok": true, "action": action_name, "count": input_log.size()}


func apply_settings(opts: Dictionary) -> Dictionary:
	_ensure_components()
	for k: Variant in opts.keys():
		settings_state[k] = opts[k]
	var boundaries: Dictionary = composition.configure_runtime_boundaries(opts)
	_refresh_hud()
	return {"ok": true, "settings": settings_state.duplicate(true), "boundaries": boundaries}


func set_audio_levels(master: float, music: float, sfx: float) -> Dictionary:
	audio_levels["master"] = clampf(master, 0.0, 1.0)
	audio_levels["music"] = clampf(music, 0.0, 1.0)
	audio_levels["sfx"] = clampf(sfx, 0.0, 1.0)
	_refresh_hud()
	return audio_levels.duplicate(true)


func get_hud_snapshot() -> Dictionary:
	_ensure_components()
	return {
		"stage": transition.current_stage,
		"zone": transition.current_zone,
		"room_id": active_room_id,
		"character_id": active_character_id,
		"session_active": composition.session_active,
		"journal_count": journal_entries.size(),
		"dialogue_count": dialogue_log.size(),
		"combat_receipts": combat_receipts.size(),
		"save_revision": save_revision,
		"audio": audio_levels.duplicate(true),
		"settings": settings_state.duplicate(true),
		"boundaries": composition.get_capability_boundaries(),
		"last_error": last_error,
	}


func _refresh_hud() -> void:
	var snap: Dictionary = get_hud_snapshot()
	var status_label: Label = get_node_or_null("UiLayer/HudRoot/StatusLabel") as Label
	if status_label != null:
		status_label.text = "Stage: %s | Zone: %s | Room: %s" % [
			str(snap.get("stage", "")),
			str(snap.get("zone", "")),
			str(snap.get("room_id", "")),
		]
	var cap_label: Label = get_node_or_null("UiLayer/HudRoot/CapabilityBanner") as Label
	if cap_label != null:
		var b: Dictionary = snap.get("boundaries", {})
		var mp: Dictionary = b.get("multiplayer", {})
		var lm: Dictionary = b.get("local_model", {})
		var qt: Dictionary = b.get("quality_tier", {})
		cap_label.text = "MP:%s | Model:%s | Quality:%s" % [
			str(mp.get("reason", "multiplayer_tbd")),
			str(lm.get("reason", "no_local_model")),
			str(qt.get("tier", "High")),
		]
	hud_updated.emit(snap)
