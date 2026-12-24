class_name WorldCombatService
extends "res://scripts/world_services/world_service_base.gd"

## Service 7/11: Dual-mode combat coordination (realtime + tactical turn-based),
## lock-on target state, deterministic buff timers, and combat command submission.
##
## Migrates from seed_world_main.gd:
## - _init_instant_combat_and_focus_fx, apply_player_buff, lock-on targeting,
##   trigger_primary_action, _submit_canonical_melee_attack, elemental spells.

var _mode_turn_based: bool = false
var _lock_target_id: String = ""
var _active_buffs: Dictionary = {} # buff_id -> int(remaining_ticks)
var _command_seq: int = 0


func get_service_id() -> StringName:
	return &"world_combat"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"combat.mode_turn_based",
		"combat.lock_target_id",
		"combat.active_buffs",
		"combat.command_seq",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_clock", "world_character"])


func set_turn_based_mode(enabled: bool) -> void:
	_mode_turn_based = enabled
	if _context != null:
		_context.emit_domain_event(&"combat.mode_changed", {"turn_based": _mode_turn_based}, _last_tick)


func is_turn_based_mode() -> bool:
	return _mode_turn_based


func set_lock_target(target_id: String) -> void:
	_lock_target_id = target_id.strip_edges()


func get_lock_target() -> String:
	return _lock_target_id


func apply_buff(buff_id: String, duration_ticks: int) -> void:
	var clean: String = buff_id.strip_edges()
	if clean.is_empty() or duration_ticks <= 0:
		return
	_active_buffs[clean] = duration_ticks


func submit_combat_action(action_kind: String, payload: Dictionary = {}) -> Dictionary:
	var clean: String = action_kind.strip_edges()
	if clean.is_empty():
		return {"ok": false, "reason": "empty_action_kind"}
	_command_seq += 1
	var receipt: Dictionary = {
		"ok": true,
		"command_seq": _command_seq,
		"action_kind": clean,
		"turn_based": _mode_turn_based,
		"lock_target_id": _lock_target_id,
		"tick": _last_tick,
		"payload": payload.duplicate(true),
	}
	if _context != null:
		_context.emit_domain_event(&"combat.action_submitted", receipt, _last_tick)
	return receipt


func _on_configure(_context: WorldContext) -> Error:
	_mode_turn_based = false
	_lock_target_id = ""
	_active_buffs.clear()
	_command_seq = 0
	return OK


func _on_tick_simulation(_tick: int) -> void:
	var expired: Array[String] = []
	for buff_id: String in _active_buffs.keys():
		var rem: int = int(_active_buffs[buff_id]) - 1
		if rem <= 0:
			expired.append(buff_id)
		else:
			_active_buffs[buff_id] = rem
	for buff_id: String in expired:
		_active_buffs.erase(buff_id)


func _on_capture_state() -> Dictionary:
	return {
		"mode_turn_based": _mode_turn_based,
		"lock_target_id": _lock_target_id,
		"active_buffs": _active_buffs.duplicate(true),
		"command_seq": _command_seq,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_mode_turn_based = bool(data.get("mode_turn_based", false))
	_lock_target_id = str(data.get("lock_target_id", ""))
	_active_buffs = (data.get("active_buffs", {}) as Dictionary).duplicate(true)
	_command_seq = maxi(0, int(data.get("command_seq", 0)))
	return OK
