class_name WorldQuestService
extends "res://scripts/world_services/world_service_base.gd"

## Service 6/11: Quest graph mirror, campaign milestones, and hydro-mill contract
## lifecycle synchronized with Rust quest runtime.
##
## Migrates from seed_world_main.gd:
## - _sync_mill_quest_entry, mill_accept_contract, mill_settle_contract, _complete_quest.

var _active_quests: Dictionary = {}    # quest_id -> Dictionary{stage, accepted_tick}
var _completed_quests: PackedStringArray = PackedStringArray()
var _mill_contract_state: Dictionary = {"accepted": false, "settled": false, "flour_units": 0}


func get_service_id() -> StringName:
	return &"world_quest"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"quest.active_quests",
		"quest.completed_quests",
		"quest.mill_contract_state",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_clock", "world_society"])


func accept_quest(quest_id: String, metadata: Dictionary = {}) -> Dictionary:
	var clean: String = quest_id.strip_edges()
	if clean.is_empty():
		return {"ok": false, "reason": "empty_quest_id"}
	if _completed_quests.has(clean):
		return {"ok": false, "reason": "already_completed"}
	_active_quests[clean] = {
		"stage": str(metadata.get("stage", "started")),
		"accepted_tick": _last_tick,
	}
	if _context != null:
		_context.emit_domain_event(&"quest.accepted", {"quest_id": clean}, _last_tick)
	return {"ok": true, "quest_id": clean}


func advance_quest_stage(quest_id: String, stage_id: String) -> Dictionary:
	if not _active_quests.has(quest_id):
		return {"ok": false, "reason": "quest_not_active"}
	var rec: Dictionary = _active_quests[quest_id] as Dictionary
	rec["stage"] = stage_id
	rec["updated_tick"] = _last_tick
	return {"ok": true, "quest_id": quest_id, "stage": stage_id}


func complete_quest(quest_id: String) -> Dictionary:
	if not _active_quests.has(quest_id):
		return {"ok": false, "reason": "quest_not_active"}
	_active_quests.erase(quest_id)
	if not _completed_quests.has(quest_id):
		_completed_quests.append(quest_id)
	if _context != null:
		_context.emit_domain_event(&"quest.completed", {"quest_id": quest_id}, _last_tick)
	return {"ok": true, "quest_id": quest_id}


func get_quest_status(quest_id: String) -> String:
	if _completed_quests.has(quest_id):
		return "completed"
	if _active_quests.has(quest_id):
		return "active:%s" % str((_active_quests[quest_id] as Dictionary).get("stage", "started"))
	return "inactive"


func set_mill_contract_state(accepted: bool, settled: bool, flour_units: int) -> void:
	_mill_contract_state = {
		"accepted": accepted,
		"settled": settled,
		"flour_units": maxi(0, flour_units),
	}


func _on_configure(_context: WorldContext) -> Error:
	_active_quests.clear()
	_completed_quests = PackedStringArray()
	_mill_contract_state = {"accepted": false, "settled": false, "flour_units": 0}
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"active_quests": _active_quests.duplicate(true),
		"completed_quests": Array(_completed_quests),
		"mill_contract_state": _mill_contract_state.duplicate(true),
	}


func _on_restore_state(data: Dictionary) -> Error:
	_active_quests = (data.get("active_quests", {}) as Dictionary).duplicate(true)
	_completed_quests = PackedStringArray()
	for q_v: Variant in (data.get("completed_quests", []) as Array):
		_completed_quests.append(str(q_v))
	_mill_contract_state = (data.get("mill_contract_state", {}) as Dictionary).duplicate(true)
	return OK
