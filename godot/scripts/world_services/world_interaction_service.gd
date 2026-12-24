class_name WorldInteractionService
extends "res://scripts/world_services/world_service_base.gd"

## Service 8/11: Proximity magnet focus, interactive doors, loot chests, hydro-mill
## sluice/bucket/trough actions, and dungeon transition triggers.
##
## Migrates from seed_world_main.gd:
## - _refresh_interaction_magnet_pool, _handle_interact_key, _on_interacted,
##   _toggle_interactive_door, _open_interactive_chest, set_sluice_open,
##   mill_scoop_water / mill_pour_trough, enter/exit_deepwell_dungeon.

var _door_states: Dictionary = {}       # door_id -> bool(is_open)
var _opened_chests: PackedStringArray = PackedStringArray()
var _sluice_open: bool = false
var _focused_target_id: String = ""
var _interaction_count: int = 0


func get_service_id() -> StringName:
	return &"world_interaction"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"interaction.door_states",
		"interaction.opened_chests",
		"interaction.sluice_open",
		"interaction.focused_target_id",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_streaming", "world_quest", "world_combat"])


func set_focused_target(target_id: String) -> void:
	_focused_target_id = target_id.strip_edges()


func get_focused_target() -> String:
	return _focused_target_id


func toggle_door(door_id: String) -> bool:
	var clean: String = door_id.strip_edges()
	if clean.is_empty():
		return false
	var next_open: bool = not bool(_door_states.get(clean, false))
	_door_states[clean] = next_open
	_interaction_count += 1
	if _context != null:
		_context.emit_domain_event(&"interaction.door_toggled", {
			"door_id": clean,
			"is_open": next_open,
		}, _last_tick)
	return next_open


func open_chest(chest_id: String) -> Dictionary:
	var clean: String = chest_id.strip_edges()
	if clean.is_empty():
		return {"ok": false, "reason": "empty_chest_id"}
	if _opened_chests.has(clean):
		return {"ok": true, "chest_id": clean, "already_opened": true}
	_opened_chests.append(clean)
	_interaction_count += 1
	if _context != null:
		_context.emit_domain_event(&"interaction.chest_opened", {"chest_id": clean}, _last_tick)
	return {"ok": true, "chest_id": clean, "already_opened": false}


func set_sluice_open(is_open: bool) -> Dictionary:
	_sluice_open = is_open
	_interaction_count += 1
	if _context != null:
		_context.emit_domain_event(&"interaction.sluice_changed", {"is_open": _sluice_open}, _last_tick)
	return {"ok": true, "sluice_open": _sluice_open}


func is_sluice_open() -> bool:
	return _sluice_open


func dispatch_interaction(target_id: String, verb: String, payload: Dictionary = {}) -> Dictionary:
	_interaction_count += 1
	return {
		"ok": true,
		"target_id": target_id,
		"verb": verb,
		"interaction_count": _interaction_count,
		"payload": payload.duplicate(true),
	}


func _on_configure(_context: WorldContext) -> Error:
	_door_states.clear()
	_opened_chests = PackedStringArray()
	_sluice_open = false
	_focused_target_id = ""
	_interaction_count = 0
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"door_states": _door_states.duplicate(true),
		"opened_chests": Array(_opened_chests),
		"sluice_open": _sluice_open,
		"focused_target_id": _focused_target_id,
		"interaction_count": _interaction_count,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_door_states = (data.get("door_states", {}) as Dictionary).duplicate(true)
	_opened_chests = PackedStringArray()
	for cid_v: Variant in (data.get("opened_chests", []) as Array):
		_opened_chests.append(str(cid_v))
	_sluice_open = bool(data.get("sluice_open", false))
	_focused_target_id = str(data.get("focused_target_id", ""))
	_interaction_count = maxi(0, int(data.get("interaction_count", 0)))
	return OK
