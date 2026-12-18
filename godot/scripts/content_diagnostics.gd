class_name ContentDiagnostics
extends Node

## Runtime diagnostics panel data interface for catalog streaming, residency
## watermarks, cold first-frame latency, dropped pages, world-gate rejections,
## and A/B consistency audits (Blueprint §3.5 404B).

var _total_requests: int = 0
var _succeeded_requests: int = 0
var _deduplicated_hits: int = 0
var _rejected_requests: int = 0
var _rejection_counts: Dictionary = {} # reason -> int
var _cold_first_frame_samples: Array = [] # Array of {asset_key, duration_ms}
var _dropped_page_events: Array = []
var _world_gate_rejections: Array = []
var _ab_consistency_checks: Array = []


func reset() -> void:
	_total_requests = 0
	_succeeded_requests = 0
	_deduplicated_hits = 0
	_rejected_requests = 0
	_rejection_counts.clear()
	_cold_first_frame_samples.clear()
	_dropped_page_events.clear()
	_world_gate_rejections.clear()
	_ab_consistency_checks.clear()


func record_request(event: Dictionary) -> void:
	_total_requests += 1
	if bool(event.get("ok", false)):
		_succeeded_requests += 1
		if bool(event.get("deduplicated", false)):
			_deduplicated_hits += 1
	else:
		_rejected_requests += 1
		var reason: String = str(event.get("reason", "unknown"))
		_rejection_counts[reason] = int(_rejection_counts.get(reason, 0)) + 1


func record_cold_first_frame(asset_key: String, duration_ms: float) -> void:
	_cold_first_frame_samples.append({
		"asset_key": asset_key,
		"duration_ms": max(0.0, duration_ms),
	})


func record_page_drop(asset_key: String, reason: String) -> void:
	_dropped_page_events.append({
		"asset_key": asset_key,
		"reason": reason,
	})


func record_world_gate_rejection(world_id: String, missing_items: Array) -> void:
	_world_gate_rejections.append({
		"world_id": world_id,
		"missing_count": missing_items.size(),
		"missing_items": missing_items.duplicate(true),
	})


func record_ab_consistency_check(asset_key: String, consistent: bool, diff: Dictionary = {}) -> void:
	_ab_consistency_checks.append({
		"asset_key": asset_key,
		"consistent": consistent,
		"diff": diff.duplicate(true),
	})


func get_cold_first_frame_summary() -> Dictionary:
	if _cold_first_frame_samples.is_empty():
		return {"count": 0, "max_ms": 0.0, "avg_ms": 0.0}
	var sum_ms: float = 0.0
	var max_ms: float = 0.0
	for s in _cold_first_frame_samples:
		var d: float = float(s.get("duration_ms", 0.0))
		sum_ms += d
		if d > max_ms:
			max_ms = d
	return {
		"count": _cold_first_frame_samples.size(),
		"max_ms": max_ms,
		"avg_ms": sum_ms / float(_cold_first_frame_samples.size()),
	}


func build_panel_snapshot(residency_node: Node = null) -> Dictionary:
	var watermark: Dictionary = {}
	if residency_node != null:
		watermark = residency_node.call("get_residency_watermark")

	var ab_passed: int = 0
	var ab_failed: int = 0
	for rec in _ab_consistency_checks:
		if bool(rec.get("consistent", false)):
			ab_passed += 1
		else:
			ab_failed += 1

	var dedup_ratio: float = 0.0
	if _succeeded_requests > 0:
		dedup_ratio = float(_deduplicated_hits) / float(_succeeded_requests)

	return {
		"total_requests": _total_requests,
		"succeeded_requests": _succeeded_requests,
		"rejected_requests": _rejected_requests,
		"deduplicated_hits": _deduplicated_hits,
		"deduplication_ratio": dedup_ratio,
		"rejection_counts": _rejection_counts.duplicate(true),
		"cold_first_frame": get_cold_first_frame_summary(),
		"dropped_page_count": _dropped_page_events.size(),
		"world_gate_rejection_count": _world_gate_rejections.size(),
		"ab_consistency": {
			"passed": ab_passed,
			"failed": ab_failed,
		},
		"residency_watermark": watermark,
	}
