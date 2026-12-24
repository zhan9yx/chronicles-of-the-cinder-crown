class_name WorldSocietyService
extends "res://scripts/world_services/world_service_base.gd"

## Service 5/11: NPC daily schedules, living society dialogue choices, market
## economy, crafting stations, and player estate progression.
##
## Migrates from seed_world_main.gd:
## - _init_track_b8_destruction_and_economy, _init_track_b9_society_director,
##   _step_society_schedules, execute_market_trade, execute_station_recipe,
##   choose_society_dialogue_option, upgrade_player_estate.

var _npc_schedules: Dictionary = {} # npc_id -> Dictionary{role, district, last_tick}
var _dialogue_flags: Dictionary = {} # flag_id -> Variant
var _market_prices: Dictionary = {} # item_id -> int
var _estate_level: int = 1
var _trade_count: int = 0


func get_service_id() -> StringName:
	return &"world_society"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"society.npc_schedules",
		"society.dialogue_flags",
		"society.market_prices",
		"society.estate_level",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_clock", "world_streaming", "world_character"])


func register_npc_schedule(npc_id: String, schedule: Dictionary) -> void:
	var clean: String = npc_id.strip_edges()
	if clean.is_empty():
		return
	_npc_schedules[clean] = schedule.duplicate(true)


func choose_dialogue_option(npc_id: String, option_id: String) -> Dictionary:
	var flag_key: String = "%s:%s" % [npc_id, option_id]
	_dialogue_flags[flag_key] = _last_tick
	if _context != null:
		_context.emit_domain_event(&"society.dialogue_chosen", {
			"npc_id": npc_id,
			"option_id": option_id,
		}, _last_tick)
	return {"ok": true, "npc_id": npc_id, "option_id": option_id, "flag_key": flag_key}


func execute_market_trade(item_id: String, qty: int, is_buy: bool, district_id: String = "") -> Dictionary:
	if item_id.strip_edges().is_empty() or qty <= 0:
		return {"ok": false, "reason": "invalid_trade_params"}
	var unit_price: int = int(_market_prices.get(item_id, 10))
	_trade_count += 1
	var next_price: int = clampi(unit_price + (1 if is_buy else -1), 1, 10000)
	_market_prices[item_id] = next_price
	return {
		"ok": true,
		"item_id": item_id,
		"qty": qty,
		"is_buy": is_buy,
		"district_id": district_id,
		"unit_price": unit_price,
		"total_price": unit_price * qty,
		"new_unit_price": next_price,
	}


func get_society_summary() -> Dictionary:
	return {
		"npc_count": _npc_schedules.size(),
		"dialogue_flag_count": _dialogue_flags.size(),
		"estate_level": _estate_level,
		"trade_count": _trade_count,
	}


func _on_configure(_context: WorldContext) -> Error:
	_npc_schedules.clear()
	_dialogue_flags.clear()
	_market_prices = {
		"grain_sack": 12,
		"iron_ingot": 28,
		"timber_plank": 8,
	}
	_estate_level = 1
	_trade_count = 0
	return OK


func _on_tick_simulation(tick: int) -> void:
	for npc_id: String in _npc_schedules.keys():
		var rec: Dictionary = _npc_schedules[npc_id] as Dictionary
		rec["last_tick"] = tick


func _on_capture_state() -> Dictionary:
	return {
		"npc_schedules": _npc_schedules.duplicate(true),
		"dialogue_flags": _dialogue_flags.duplicate(true),
		"market_prices": _market_prices.duplicate(true),
		"estate_level": _estate_level,
		"trade_count": _trade_count,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_npc_schedules = (data.get("npc_schedules", {}) as Dictionary).duplicate(true)
	_dialogue_flags = (data.get("dialogue_flags", {}) as Dictionary).duplicate(true)
	_market_prices = (data.get("market_prices", {}) as Dictionary).duplicate(true)
	_estate_level = maxi(1, int(data.get("estate_level", 1)))
	_trade_count = maxi(0, int(data.get("trade_count", 0)))
	return OK
