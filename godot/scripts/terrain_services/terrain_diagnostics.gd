class_name TerrainDiagnostics
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 8/8: Read-only telemetry aggregator for terrain streaming
## budgets, commit latency, resident tile counts, and collision readiness.
##
## Migrates from seed_terrain_streamer.gd:
## - get_stats, get_relief_streaming_stats, get_v6_streaming_stats,
##   get_visual_readiness, _record_v6_commit_ms / _compute_v6_p95_commit_ms.

var _sample_count: int = 0
var _last_commit_ms: float = 0.0
var _budget_overruns: int = 0
var _last_summary: Dictionary = {}


func get_service_id() -> StringName:
	return &"terrain_diagnostics"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.diagnostics.sample_count",
		"terrain.diagnostics.last_commit_ms",
		"terrain.diagnostics.budget_overruns",
	])


func record_step_sample(
	commit_ms: float,
	budget_ms: float,
	resident_count: int,
	uploaded_count: int,
	collision_count: int,
	pending_jobs: int
) -> void:
	_sample_count += 1
	_last_commit_ms = snappedf(maxf(commit_ms, 0.0), 0.001)
	if commit_ms > budget_ms and budget_ms > 0.0:
		_budget_overruns += 1
	_last_summary = {
		"sample_count": _sample_count,
		"last_commit_ms": _last_commit_ms,
		"budget_overruns": _budget_overruns,
		"resident_count": resident_count,
		"uploaded_count": uploaded_count,
		"collision_count": collision_count,
		"pending_jobs": pending_jobs,
	}


func get_summary() -> Dictionary:
	return _last_summary.duplicate(true)


func _on_configure(_context: TerrainServiceContext) -> Error:
	_sample_count = 0
	_last_commit_ms = 0.0
	_budget_overruns = 0
	_last_summary.clear()
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"sample_count": _sample_count,
		"last_commit_ms": snappedf(_last_commit_ms, 0.001),
		"budget_overruns": _budget_overruns,
		"last_summary": _last_summary.duplicate(true),
	}


func _on_restore_state(data: Dictionary) -> Error:
	_sample_count = maxi(0, int(data.get("sample_count", 0)))
	_last_commit_ms = maxf(0.0, float(data.get("last_commit_ms", 0.0)))
	_budget_overruns = maxi(0, int(data.get("budget_overruns", 0)))
	_last_summary = (data.get("last_summary", {}) as Dictionary).duplicate(true)
	return OK


func _on_shutdown() -> void:
	_last_summary.clear()
