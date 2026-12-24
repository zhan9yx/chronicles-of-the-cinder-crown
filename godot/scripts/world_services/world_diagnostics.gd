class_name WorldDiagnostics
extends "res://scripts/world_services/world_service_base.gd"

## Service 11/11: Read-only runtime telemetry, readiness audits, orphan node
## monitoring, and health alert aggregation across all sibling services.
##
## Migrates from seed_world_main.gd:
## - get_runtime_status, get_v5_relief_status, get_v6_composition_status,
##   get_lighting_diagnostics_v7, get_visual_readiness, get_v07_release_status,
##   get_convergence_telemetry, get_character_v2_production_audit.

var _sample_count: int = 0
var _last_tick_observed: int = -1
var _health_alerts: Array[Dictionary] = []


func get_service_id() -> StringName:
	return &"world_diagnostics"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"diagnostics.sample_count",
		"diagnostics.last_tick_observed",
		"diagnostics.health_alerts",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray([
		"world_bootstrap",
		"world_clock",
		"world_streaming",
		"world_save",
		"world_presentation",
	])


func record_alert(code: String, detail: String) -> void:
	_health_alerts.append({
		"tick": _last_tick_observed,
		"code": code.strip_edges(),
		"detail": detail.strip_edges(),
	})


func get_orphan_node_count() -> int:
	return int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))


func collect_world_report() -> Dictionary:
	var clock: RefCounted = _context.get_service(&"world_clock") if _context != null else null
	var streaming: RefCounted = _context.get_service(&"world_streaming") if _context != null else null
	return {
		"sample_count": _sample_count,
		"last_tick_observed": _last_tick_observed,
		"alert_count": _health_alerts.size(),
		"orphan_node_count": get_orphan_node_count(),
		"clock_day": int(clock.call("get_world_day")) if clock != null and clock.has_method("get_world_day") else 1,
		"active_district": str(streaming.call("get_active_district_id")) if streaming != null and streaming.has_method("get_active_district_id") else "",
		"event_seq": _context.get_event_seq() if _context != null else 0,
	}


func _on_configure(_context: WorldContext) -> Error:
	_sample_count = 0
	_last_tick_observed = -1
	_health_alerts.clear()
	return OK


func _on_tick_simulation(tick: int) -> void:
	_last_tick_observed = tick
	_sample_count += 1


func _on_capture_state() -> Dictionary:
	return {
		"sample_count": _sample_count,
		"last_tick_observed": _last_tick_observed,
		"health_alerts": _health_alerts.duplicate(true),
	}


func _on_restore_state(data: Dictionary) -> Error:
	_sample_count = maxi(0, int(data.get("sample_count", 0)))
	_last_tick_observed = int(data.get("last_tick_observed", -1))
	_health_alerts.clear()
	for alert_v: Variant in (data.get("health_alerts", []) as Array):
		if alert_v is Dictionary:
			_health_alerts.append((alert_v as Dictionary).duplicate(true))
	return OK
