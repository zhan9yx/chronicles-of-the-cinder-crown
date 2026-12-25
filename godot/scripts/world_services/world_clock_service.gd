class_name WorldClockService
extends "res://scripts/world_services/world_service_base.gd"

## Service 2/11: Deterministic simulation tick clock, world day/minute calendar,
## pause state, runtime simulation stepping, and time-scale authority mirror.

const MINUTES_PER_DAY: float = 1440.0
const DEFAULT_START_MINUTES: float = 9.5 * 60.0 # 09:30 (M1-11 standalone default)
const HERO_START_MINUTES: float = SeedLightingFrame.DEFAULT_HERO_TIME_OF_DAY_H * 60.0

var _sim_tick: int = 0
var _sim_tick_fallback: int = 0
var _world_day: int = 1
var _world_minutes: float = HERO_START_MINUTES
var _paused: bool = false
var _time_scale: float = 1.0
var _minutes_per_tick: float = 0.06 # 1.2 game minutes / sec @ 20 Hz
var _ready_process_frame: int = -1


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


func get_live_sim_tick(runtime_node: Node = null) -> int:
	var rt: Node = runtime_node
	if rt == null and _context != null:
		rt = _context.runtime_node
	if rt != null and is_instance_valid(rt):
		if rt.has_method("get_tick"):
			return int(rt.call("get_tick"))
	return _sim_tick_fallback


func step_runtime_sim_ms(delta: float, runtime_node: Node = null) -> int:
	var dt_ms: int = maxi(1, int(round(delta * 1000.0)))
	var rt: Node = runtime_node
	if rt == null and _context != null:
		rt = _context.runtime_node
	if rt != null and is_instance_valid(rt):
		if rt.has_method("step_sim_ms"):
			rt.call("step_sim_ms", dt_ms)
		elif rt.has_method("step_ms"):
			rt.call("step_ms", dt_ms)
	else:
		_sim_tick_fallback += 1
	return get_live_sim_tick(rt)


func advance_frame_clock(delta: float, visual_tour_active: bool = false) -> float:
	var cur_proc_frame: int = Engine.get_process_frames()
	if cur_proc_frame != _ready_process_frame and not visual_tour_active:
		var safe_clock_dt: float = clampf(delta, 0.0, 0.1)
		_world_minutes += safe_clock_dt * 1.2 * _time_scale
		if _world_minutes >= MINUTES_PER_DAY:
			_world_day += int(_world_minutes / MINUTES_PER_DAY)
			_world_minutes = fmod(_world_minutes, MINUTES_PER_DAY)
	return get_day_phase()


func get_world_day() -> int:
	return _world_day


func get_world_minutes() -> float:
	return _world_minutes


func get_world_hour() -> float:
	return fposmod(_world_minutes / 60.0, 24.0)


func get_day_phase() -> float:
	return fposmod(_world_minutes / MINUTES_PER_DAY, 1.0)


func is_paused() -> bool:
	return _paused


func set_paused(paused_state: bool) -> void:
	_paused = paused_state
	if _context != null:
		_context.emit_domain_event(&"clock.pause_changed", {"paused": _paused}, _sim_tick)


func set_world_paused(
	paused_state: bool,
	atmo_ctrl: Node = null,
	weather_vol: Node = null,
	runtime_node: Node = null
) -> void:
	set_paused(paused_state)
	if atmo_ctrl != null and is_instance_valid(atmo_ctrl) and atmo_ctrl.has_method("set_paused"):
		atmo_ctrl.call("set_paused", _paused)
	if weather_vol != null and is_instance_valid(weather_vol) and weather_vol.has_method("set_paused"):
		weather_vol.call("set_paused", _paused)
	var rt: Node = runtime_node
	if rt == null and _context != null:
		rt = _context.runtime_node
	if rt != null and is_instance_valid(rt) and rt.has_method("set_paused"):
		rt.call("set_paused", _paused)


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


func jump_day_night_cycle() -> Dictionary:
	var h: float = get_world_hour()
	var next_h: float = 20.5 if (h >= 6.0 and h < 18.0) else 10.0
	jump_to_hour(next_h)
	return {
		"hour": next_h,
		"day_phase": get_day_phase(),
		"label": "夜幕 (20:30)" if next_h >= 18.0 else "白昼 (10:00)",
	}


func mark_ready_frame() -> void:
	_ready_process_frame = Engine.get_process_frames()


func _on_configure(context: WorldContext) -> Error:
	_sim_tick = 0
	_sim_tick_fallback = 0
	_world_day = 1
	if context.world_host != null:
		_world_minutes = float(context.launch_config.get("start_time_of_day_h", SeedLightingFrame.DEFAULT_HERO_TIME_OF_DAY_H)) * 60.0
	else:
		_world_minutes = DEFAULT_START_MINUTES
	_paused = false
	_time_scale = 1.0
	_ready_process_frame = -1
	var hz: int = maxi(1, context.fixed_tick_rate_hz)
	_minutes_per_tick = 1.2 / float(hz)
	return OK


func _on_tick_simulation(tick: int) -> void:
	_sim_tick = tick
	if _paused or _time_scale <= 0.0:
		return
	if _world() != null:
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
