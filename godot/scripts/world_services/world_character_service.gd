class_name WorldCharacterService
extends "res://scripts/world_services/world_service_base.gd"

## Service 4/11: Playable character race, appearance recipe v2, equipment/wardrobe
## transactions, combat weapon state, and character zone lifecycle.
##
## Migrates from seed_world_main.gd:
## - PLAYABLE_RACES switching, _hydrate_player_voxel_avatar, Character v2 services
##   (L10005-L12246), equipment transactions, and zone unload/reload.

var _active_race_id: String = "race_morningstar_human"
var _player_recipe: Dictionary = {}
var _wardrobe_slots: Dictionary = {}
var _active_weapon_id: String = "iron_longsword"
var _loaded_zones: Dictionary = {} # zone_id -> bool
var _tx_seq: int = 0


func get_service_id() -> StringName:
	return &"world_character"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"character.active_race_id",
		"character.player_recipe",
		"character.wardrobe_slots",
		"character.active_weapon_id",
		"character.loaded_zones",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_bootstrap", "world_streaming"])


func select_race(race_id: String) -> Error:
	var clean: String = race_id.strip_edges()
	if clean.is_empty():
		return ERR_INVALID_PARAMETER
	_active_race_id = clean
	_player_recipe["raceId"] = clean
	if _context != null:
		_context.emit_domain_event(&"character.race_changed", {"race_id": clean}, _last_tick)
	return OK


func get_active_race_id() -> String:
	return _active_race_id


func apply_appearance_recipe(recipe: Dictionary) -> Dictionary:
	if recipe.is_empty():
		return {"ok": false, "reason": "empty_recipe"}
	_player_recipe = recipe.duplicate(true)
	if _player_recipe.has("raceId"):
		_active_race_id = str(_player_recipe["raceId"])
	if _context != null:
		_context.emit_domain_event(&"character.appearance_committed", {
			"actor_id": str(_player_recipe.get("actorId", "player_hero")),
			"revision": int(_player_recipe.get("revision", 1)),
		}, _last_tick)
	return {"ok": true, "recipe": _player_recipe.duplicate(true)}


func execute_equipment_tx(op: Dictionary) -> Dictionary:
	var slot_id: String = str(op.get("slot_id", "")).strip_edges()
	var item_id: String = str(op.get("item_id", "")).strip_edges()
	var action: String = str(op.get("action", "equip")).strip_edges().to_lower()
	if slot_id.is_empty():
		return {"ok": false, "reason": "missing_slot_id"}
	_tx_seq += 1
	if action == "unequip" or item_id.is_empty():
		_wardrobe_slots.erase(slot_id)
	else:
		_wardrobe_slots[slot_id] = item_id
	var receipt: Dictionary = {
		"ok": true,
		"tx_seq": _tx_seq,
		"action": action,
		"slot_id": slot_id,
		"item_id": item_id,
	}
	if _context != null:
		_context.emit_domain_event(&"character.equipment_tx", receipt, _last_tick)
	return receipt


func set_active_weapon(weapon_id: String) -> void:
	var clean: String = weapon_id.strip_edges()
	if clean.is_empty():
		return
	_active_weapon_id = clean


func get_active_weapon_id() -> String:
	return _active_weapon_id


func sync_character_zone(zone_id: String, loaded: bool) -> Dictionary:
	var clean: String = zone_id.strip_edges()
	if clean.is_empty():
		return {"ok": false}
	_loaded_zones[clean] = loaded
	return {"ok": true, "zone_id": clean, "loaded": loaded}


func _on_configure(context: WorldContext) -> Error:
	_active_race_id = str(context.launch_config.get("selected_character_id", "race_morningstar_human"))
	_player_recipe = {
		"actorId": "player_hero",
		"raceId": _active_race_id,
		"revision": 1,
	}
	_wardrobe_slots = {
		"upper": "c3_ms_garment_suncrest_chancellor_surcoat",
		"cloak": "c2_ward_cloak_morningstar_heraldic_halfcape",
	}
	_active_weapon_id = "iron_longsword"
	_loaded_zones = {"hydro_mill": true}
	_tx_seq = 0
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"active_race_id": _active_race_id,
		"player_recipe": _player_recipe.duplicate(true),
		"wardrobe_slots": _wardrobe_slots.duplicate(true),
		"active_weapon_id": _active_weapon_id,
		"loaded_zones": _loaded_zones.duplicate(true),
		"tx_seq": _tx_seq,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_active_race_id = str(data.get("active_race_id", "race_morningstar_human"))
	_player_recipe = (data.get("player_recipe", {}) as Dictionary).duplicate(true)
	_wardrobe_slots = (data.get("wardrobe_slots", {}) as Dictionary).duplicate(true)
	_active_weapon_id = str(data.get("active_weapon_id", "iron_longsword"))
	_loaded_zones = (data.get("loaded_zones", {}) as Dictionary).duplicate(true)
	_tx_seq = int(data.get("tx_seq", 0))
	return OK
