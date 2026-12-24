class_name WorldClockService
extends "res://scripts/world_services/world_service_base.gd"

## Service 2/11: Deterministic simulation tick clock, world day/minute calendar,
## pause state, and time-scale authority mirror.
##
## Migrates from seed_world_main.gd:
## - _world_day, _world_minutes, _world_paused, set_world_paused, get_sim_tick,
##   _on_day_night_jump, and deterministic clock stepping out of _process.

const MINUTES_PER_DAY: float = 1440.0
const DEFAULT_START_MINUTES: float = 9.5 * 60.0 # 09:30

var _sim_tick: int = 0
var _world_day: int = 1
var _world_minutes: float = DEFAULT_START_MINUTES
var _paused: bool = false
var _time_scale: float = 1.0
var _minutes_per_tick: float = 0.06 # 1.2 game minutes / sec @ 20 Hz


func get_service_id() -> StringName:
	return &"world_clock"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"clock.sim_tick",
		"clock.world_day",
		"clock.world_minutes",
		"clock.paused",
		"clock.time_scale",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_bootstrap"])


func get_sim_tick() -> int:
	return _sim_tick


func get_world_day() -> int:
	return _world_day


func get_world_minutes() -> float:
	return _world_minutes


func get_day_phase() -> float:
	return fposmod(_world_minutes / MINUTES_PER_DAY, 1.0)


func is_paused() -> bool:
	return _paused


func set_paused(paused_state: bool) -> void:
	_paused = paused_state
	if _context != null:
		_context.emit_domain_event(&"clock.pause_changed", {"paused": _paused}, _sim_tick)


func set_time_scale(scale: float) -> void:
	_time_scale = clampf(scale, 0.0, 16.0)


func get_time_scale() -> float:
	return _time_scale


func jump_to_hour(hour_24: float) -> void:
	_world_minutes = fposmod(hour_24, 24.0) * 60.0
	if _context != null:
		_context.emit_domain_event(&"clock.time_jumped", {
			"world_day": _world_day,
			"world_minutes": snappedf(_world_minutes, 0.001),
		}, _sim_tick)


func _on_configure(context: WorldContext) -> Error:
	_sim_tick = 0
	_world_day = 1
	_world_minutes = DEFAULT_START_MINUTES
	_paused = false
	_time_scale = 1.0
	var hz: int = maxi(1, context.fixed_tick_rate_hz)
	_minutes_per_tick = 1.2 / float(hz)
	return OK


func _on_tick_simulation(tick: int) -> void:
	_sim_tick = tick
	if _paused or _time_scale <= 0.0:
		return
	_world_minutes = snappedf(_world_minutes + _minutes_per_tick * _time_scale, 0.0001)
	if _world_minutes >= MINUTES_PER_DAY:
		var extra_days: int = int(_world_minutes / MINUTES_PER_DAY)
		_world_day += extra_days
		_world_minutes = snappedf(fposmod(_world_minutes, MINUTES_PER_DAY), 0.0001)


func _on_capture_state() -> Dictionary:
	return {
		"sim_tick": _sim_tick,
		"world_day": _world_day,
		"world_minutes": snappedf(_world_minutes, 0.0001),
		"paused": _paused,
		"time_scale": snappedf(_time_scale, 0.0001),
	}


func _on_restore_state(data: Dictionary) -> Error:
	_sim_tick = int(data.get("sim_tick", 0))
	_world_day = maxi(1, int(data.get("world_day", 1)))
	_world_minutes = clampf(float(data.get("world_minutes", DEFAULT_START_MINUTES)), 0.0, MINUTES_PER_DAY)
	_paused = bool(data.get("paused", false))
	_time_scale = clampf(float(data.get("time_scale", 1.0)), 0.0, 16.0)
	return OK
