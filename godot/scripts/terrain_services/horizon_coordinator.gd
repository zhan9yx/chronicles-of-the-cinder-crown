class_name HorizonCoordinator
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 7/8: Typed adapter coordinating the 4-Ring Continuous Far
## Horizon (`res://scripts/horizon.gd`, Rings 1-3: 256m to 4500m) with Ring 0.
##
## Guarantees zero physics side effects (`physics_activated == false`).

const DEFAULT_RING0_OUTER_M: float = 256.0
const MAX_HORIZON_TRIANGLES: int = 120000
const ANCHOR_STALE_TOLERANCE_M: float = 64.0
const RING_BOUNDS_M: Array[Dictionary] = [
	{"ring_index": 1, "inner_m": 256.0, "outer_m": 640.0, "base_step_m": 4.0},
	{"ring_index": 2, "inner_m": 640.0, "outer_m": 1600.0, "base_step_m": 16.0},
	{"ring_index": 3, "inner_m": 1600.0, "outer_m": 4500.0, "base_step_m": 48.0},
]

var _horizon_node: Node = null
var _anchor_pos: Vector3 = Vector3.ZERO
var _committed_anchor_pos: Vector3 = Vector3.ZERO
var _has_committed_anchor: bool = false
var _ring0_outer_m: float = DEFAULT_RING0_OUTER_M
var _sync_count: int = 0
var _generation: int = 0
var _committed_generation: int = 0
var _ready: bool = false
var _failure_reason: String = "horizon_unbound"
var _last_ring_count: int = 0
var _last_total_triangles: int = 0
var _last_ring_telemetry: Dictionary = {}


func get_service_id() -> StringName:
	return &"horizon_coordinator"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.horizon.anchor_pos",
		"terrain.horizon.committed_anchor_pos",
		"terrain.horizon.ring0_outer_m",
		"terrain.horizon.sync_count",
		"terrain.horizon.generation",
		"terrain.horizon.ready",
		"terrain.horizon.failure_reason",
	])


func bind_horizon(horizon_node: Node) -> Error:
	if horizon_node == null or not is_instance_valid(horizon_node):
		return ERR_INVALID_PARAMETER
	_horizon_node = horizon_node
	_refresh_from_bound_horizon()
	return OK


func has_bound_horizon() -> bool:
	return _horizon_node != null and is_instance_valid(_horizon_node)


func sync_camera(camera_pos: Vector3, ring0_outer_m: float = DEFAULT_RING0_OUTER_M) -> Dictionary:
	if not camera_pos.is_finite():
		_generation += 1
		_ready = false
		_failure_reason = "non_finite_camera_pos"
		return _build_failure_response(camera_pos, _failure_reason)
	_anchor_pos = camera_pos
	_ring0_outer_m = maxf(64.0, ring0_outer_m)
	_sync_count += 1
	if has_bound_horizon() and _horizon_node.has_method("sync_camera"):
		var raw: Dictionary = _horizon_node.call("sync_camera", camera_pos, _ring0_outer_m) as Dictionary
		return _ingest_horizon_result(camera_pos, raw)
	_ready = false
	_failure_reason = "horizon_unbound"
	_last_ring_count = 0
	_last_total_triangles = 0
	return {
		"ok": true,
		"bound": false,
		"ready": false,
		"failure_reason": _failure_reason,
		"ring_count": 0,
		"total_triangles": 0,
		"generation": _generation,
		"committed_generation": _committed_generation,
		"anchor_matches_requested": false,
		"ring0_outer_m": _ring0_outer_m,
		"sync_count": _sync_count,
		"physics_activated": false,
	}


func rebuild_atomic(camera_pos: Vector3, ring0_outer_m: float = -1.0) -> Dictionary:
	if not camera_pos.is_finite():
		_generation += 1
		_ready = false
		_failure_reason = "non_finite_camera_pos"
		return _build_failure_response(camera_pos, _failure_reason)
	_anchor_pos = camera_pos
	if ring0_outer_m > 0.0:
		_ring0_outer_m = maxf(64.0, ring0_outer_m)
	_sync_count += 1
	if not has_bound_horizon() or not _horizon_node.has_method("rebuild_relief_rings_atomic"):
		_generation += 1
		_ready = false
		_failure_reason = "horizon_unbound"
		return _build_failure_response(camera_pos, _failure_reason)
	var raw: Dictionary = _horizon_node.call("rebuild_relief_rings_atomic", camera_pos, _ring0_outer_m) as Dictionary
	return _ingest_horizon_result(camera_pos, raw)


func is_ready(expected_anchor: Variant = null) -> bool:
	return bool(get_readiness_report(expected_anchor).get("ready", false))


func get_readiness_report(expected_anchor: Variant = null) -> Dictionary:
	var check_pos: Vector3 = expected_anchor as Vector3 if expected_anchor is Vector3 else _anchor_pos
	if not check_pos.is_finite():
		return {
			"ready": false,
			"failure_reason": "non_finite_anchor",
			"anchor_matches_requested": false,
			"ring_count": _last_ring_count,
			"total_triangles": _last_total_triangles,
			"generation": _generation,
			"committed_generation": _committed_generation,
			"ring_telemetry": _last_ring_telemetry.duplicate(true),
		}
	if has_bound_horizon() and _horizon_node.has_method("get_horizon_readiness"):
		var hz_rd: Dictionary = _horizon_node.call("get_horizon_readiness", check_pos) as Dictionary
		var hz_ready: bool = bool(hz_rd.get("ready", false))
		var hz_reason: String = str(hz_rd.get("failure_reason", ""))
		var hz_anchor_ok: bool = bool(hz_rd.get("anchor_matches_requested", false))
		var hz_tris: int = int(hz_rd.get("total_triangles", 0))
		var hz_rings: int = int(hz_rd.get("ring_count", 0))
		var strict_ready: bool = hz_ready and hz_reason.is_empty() and hz_anchor_ok and hz_rings == 3 and hz_tris > 0 and hz_tris <= MAX_HORIZON_TRIANGLES
		if not strict_ready and hz_reason.is_empty():
			hz_reason = "empty_horizon_ring_set" if (hz_rings < 3 or hz_tris <= 0) else ("stale_anchor_mismatch" if not hz_anchor_ok else "horizon_not_ready")
		return {
			"ready": strict_ready,
			"failure_reason": "" if strict_ready else hz_reason,
			"anchor_matches_requested": hz_anchor_ok,
			"ring_count": hz_rings,
			"total_triangles": hz_tris,
			"generation": int(hz_rd.get("generation", _generation)),
			"committed_generation": int(hz_rd.get("committed_generation", _committed_generation)),
			"committed_anchor": hz_rd.get("committed_anchor", _vec3_to_arr(_committed_anchor_pos) if _has_committed_anchor else []),
			"ring_telemetry": (hz_rd.get("ring_telemetry", _last_ring_telemetry) as Dictionary).duplicate(true),
		}

	var drift: float = maxf(absf(check_pos.x - _committed_anchor_pos.x), absf(check_pos.z - _committed_anchor_pos.z)) if _has_committed_anchor else INF
	var anchor_ok: bool = _has_committed_anchor and drift < ANCHOR_STALE_TOLERANCE_M
	var strict_local: bool = _ready and _failure_reason.is_empty() and anchor_ok and _last_ring_count == 3 and _last_total_triangles > 0 and _last_total_triangles <= MAX_HORIZON_TRIANGLES
	var reason: String = _failure_reason
	if not strict_local and reason.is_empty():
		reason = "stale_anchor_mismatch" if not anchor_ok else "empty_horizon_ring_set"
	return {
		"ready": strict_local,
		"failure_reason": "" if strict_local else reason,
		"anchor_matches_requested": anchor_ok,
		"ring_count": _last_ring_count,
		"total_triangles": _last_total_triangles,
		"generation": _generation,
		"committed_generation": _committed_generation,
		"committed_anchor": _vec3_to_arr(_committed_anchor_pos) if _has_committed_anchor else [],
		"ring_telemetry": _last_ring_telemetry.duplicate(true),
	}


func get_ring_telemetry() -> Dictionary:
	if has_bound_horizon() and _horizon_node.has_method("get_ring_telemetry"):
		return (_horizon_node.call("get_ring_telemetry") as Dictionary).duplicate(true)
	return _last_ring_telemetry.duplicate(true)


func get_ring_specs() -> Array[Dictionary]:
	return RING_BOUNDS_M.duplicate(true)


func get_capital_backdrop_stats() -> Dictionary:
	if has_bound_horizon() and _horizon_node.has_method("get_capital_backdrop_stats"):
		return (_horizon_node.call("get_capital_backdrop_stats") as Dictionary).duplicate(true)
	return {
		"active": false,
		"city_id": "",
	}


func get_forest_belt_stats() -> Dictionary:
	if has_bound_horizon() and _horizon_node.has_method("get_forest_belt_stats"):
		return (_horizon_node.call("get_forest_belt_stats") as Dictionary).duplicate(true)
	return {
		"total_cluster_instances": 0,
	}


func get_adapter_stats() -> Dictionary:
	var rd: Dictionary = get_readiness_report(_anchor_pos)
	var cb_stats: Dictionary = get_capital_backdrop_stats()
	var fb_stats: Dictionary = get_forest_belt_stats()
	var macro_on: bool = false
	if has_bound_horizon() and _horizon_node.has_method("is_macro_relief_enabled"):
		macro_on = bool(_horizon_node.call("is_macro_relief_enabled"))
	return {
		"bound": has_bound_horizon(),
		"ready": bool(rd.get("ready", false)),
		"failure_reason": str(rd.get("failure_reason", "")),
		"generation": int(rd.get("generation", _generation)),
		"committed_generation": int(rd.get("committed_generation", _committed_generation)),
		"anchor_pos": [snappedf(_anchor_pos.x, 0.001), snappedf(_anchor_pos.y, 0.001), snappedf(_anchor_pos.z, 0.001)],
		"committed_anchor_pos": [snappedf(_committed_anchor_pos.x, 0.001), snappedf(_committed_anchor_pos.y, 0.001), snappedf(_committed_anchor_pos.z, 0.001)] if _has_committed_anchor else [],
		"anchor_matches_requested": bool(rd.get("anchor_matches_requested", false)),
		"ring_count": int(rd.get("ring_count", 0)),
		"total_triangles": int(rd.get("total_triangles", 0)),
		"ring_telemetry": (rd.get("ring_telemetry", {}) as Dictionary).duplicate(true),
		"ring0_outer_m": _ring0_outer_m,
		"sync_count": _sync_count,
		"capital_backdrop_active": bool(cb_stats.get("active", false)),
		"capital_backdrop_city_id": str(cb_stats.get("city_id", "")),
		"forest_belt_instances": int(fb_stats.get("total_cluster_instances", 0)),
		"macro_relief_enabled": macro_on,
		"physics_activated": false,
	}


func _ingest_horizon_result(requested_pos: Vector3, raw: Dictionary) -> Dictionary:
	var out: Dictionary = raw.duplicate(true)
	var gen: int = int(raw.get("generation", _generation + 1))
	_generation = maxi(_generation, gen)
	var telem_v: Variant = raw.get("ring_telemetry", {})
	if telem_v is Dictionary and not (telem_v as Dictionary).is_empty():
		_last_ring_telemetry = (telem_v as Dictionary).duplicate(true)

	var ok_flag: bool = bool(raw.get("ok", false))
	var ready_flag: bool = bool(raw.get("ready", ok_flag))
	var ring_count: int = int(raw.get("ring_count", 0))
	var total_tris: int = int(raw.get("total_triangles", 0))
	var reason: String = str(raw.get("failure_reason", raw.get("error", "")))
	var anchor_matches: bool = bool(raw.get("anchor_matches_requested", ok_flag))

	# Enforce strict atomic invariants: NEVER allow empty ring set, over-budget set, or stale anchor to report ready!
	var valid_commit: bool = (
		ok_flag
		and ready_flag
		and reason.is_empty()
		and anchor_matches
		and ring_count == 3
		and total_tris > 0
		and total_tris <= MAX_HORIZON_TRIANGLES
	)
	if valid_commit and has_bound_horizon() and _horizon_node.has_method("is_geometry_ready"):
		if not bool(_horizon_node.call("is_geometry_ready", requested_pos)):
			valid_commit = false
			reason = "horizon_geometry_not_ready"

	if valid_commit:
		_committed_anchor_pos = requested_pos
		_has_committed_anchor = true
		_committed_generation = int(raw.get("committed_generation", _generation))
		_ready = true
		_failure_reason = ""
		_last_ring_count = ring_count
		_last_total_triangles = total_tris
		out["ok"] = true
		out["ready"] = true
		out["failure_reason"] = ""
		out["generation"] = _generation
		out["committed_generation"] = _committed_generation
		out["anchor_matches_requested"] = true
		out["physics_activated"] = false
		return out

	if reason.is_empty():
		if ring_count < 3 or total_tris <= 0:
			reason = "empty_horizon_ring_set"
		elif total_tris > MAX_HORIZON_TRIANGLES:
			reason = "total_triangle_budget_exceeded"
		elif not anchor_matches:
			reason = "stale_anchor_mismatch"
		else:
			reason = "horizon_commit_failed"

	# Retain previous `_committed_anchor_pos` and `_committed_generation` untouched; explicitly mark not ready!
	_ready = false
	_failure_reason = reason
	out["ok"] = false
	out["ready"] = false
	out["error"] = reason
	out["failure_reason"] = reason
	out["generation"] = _generation
	out["committed_generation"] = _committed_generation
	out["committed_anchor"] = _vec3_to_arr(_committed_anchor_pos) if _has_committed_anchor else []
	out["anchor_matches_requested"] = false
	out["retained_previous_rings"] = _has_committed_anchor and _last_ring_count == 3
	out["physics_activated"] = false
	return out


func _refresh_from_bound_horizon() -> void:
	if not has_bound_horizon() or not _horizon_node.has_method("get_ring_stats"):
		return
	var st: Dictionary = _horizon_node.call("get_ring_stats") as Dictionary
	_last_ring_count = int(st.get("ring_count", 0))
	_last_total_triangles = int(st.get("total_triangles", 0))
	_generation = int(st.get("generation", _generation))
	_committed_generation = int(st.get("committed_generation", _committed_generation))
	var ca_v: Variant = st.get("committed_anchor", [])
	if ca_v is Array and (ca_v as Array).size() == 3:
		var ca: Array = ca_v as Array
		_committed_anchor_pos = Vector3(float(ca[0]), float(ca[1]), float(ca[2]))
		_has_committed_anchor = _last_ring_count == 3 and _last_total_triangles > 0
	else:
		_has_committed_anchor = false
	var telem_v: Variant = st.get("ring_telemetry", {})
	if telem_v is Dictionary:
		_last_ring_telemetry = (telem_v as Dictionary).duplicate(true)
	_ready = bool(st.get("ready", false)) and _last_ring_count == 3 and _last_total_triangles > 0
	_failure_reason = "" if _ready else str(st.get("failure_reason", "not_built"))


func _build_failure_response(requested_pos: Vector3, reason: String) -> Dictionary:
	return {
		"ok": false,
		"ready": false,
		"error": reason,
		"failure_reason": reason,
		"generation": _generation,
		"committed_generation": _committed_generation,
		"anchor": _vec3_to_arr(requested_pos) if requested_pos.is_finite() else [],
		"committed_anchor": _vec3_to_arr(_committed_anchor_pos) if _has_committed_anchor else [],
		"anchor_matches_requested": false,
		"retained_previous_rings": _has_committed_anchor and _last_ring_count == 3,
		"ring_count": 0,
		"total_triangles": 0,
		"ring_telemetry": _last_ring_telemetry.duplicate(true),
		"physics_activated": false,
	}


static func _vec3_to_arr(v: Vector3) -> Array[float]:
	return [snappedf(v.x, 0.001), snappedf(v.y, 0.001), snappedf(v.z, 0.001)]


func _on_configure(_context: TerrainServiceContext) -> Error:
	_anchor_pos = Vector3.ZERO
	_committed_anchor_pos = Vector3.ZERO
	_has_committed_anchor = false
	_ring0_outer_m = DEFAULT_RING0_OUTER_M
	_sync_count = 0
	_generation = 0
	_committed_generation = 0
	_ready = false
	_failure_reason = "horizon_unbound"
	_last_ring_count = 0
	_last_total_triangles = 0
	_last_ring_telemetry.clear()
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"anchor_pos": [
			snappedf(_anchor_pos.x, 0.0001),
			snappedf(_anchor_pos.y, 0.0001),
			snappedf(_anchor_pos.z, 0.0001),
		],
		"committed_anchor_pos": [
			snappedf(_committed_anchor_pos.x, 0.0001),
			snappedf(_committed_anchor_pos.y, 0.0001),
			snappedf(_committed_anchor_pos.z, 0.0001),
		],
		"has_committed_anchor": _has_committed_anchor,
		"ring0_outer_m": snappedf(_ring0_outer_m, 0.0001),
		"sync_count": _sync_count,
		"generation": _generation,
		"committed_generation": _committed_generation,
		"ready": _ready,
		"failure_reason": _failure_reason,
		"last_ring_count": _last_ring_count,
		"last_total_triangles": _last_total_triangles,
	}


func _on_restore_state(data: Dictionary) -> Error:
	var pos_arr: Array = data.get("anchor_pos", [0.0, 0.0, 0.0]) as Array
	if pos_arr.size() != 3:
		return ERR_INVALID_DATA
	_anchor_pos = Vector3(float(pos_arr[0]), float(pos_arr[1]), float(pos_arr[2]))
	var cpos_arr: Array = data.get("committed_anchor_pos", [0.0, 0.0, 0.0]) as Array
	if cpos_arr.size() == 3:
		_committed_anchor_pos = Vector3(float(cpos_arr[0]), float(cpos_arr[1]), float(cpos_arr[2]))
	else:
		_committed_anchor_pos = Vector3.ZERO
	_has_committed_anchor = bool(data.get("has_committed_anchor", false))
	_ring0_outer_m = maxf(64.0, float(data.get("ring0_outer_m", DEFAULT_RING0_OUTER_M)))
	_sync_count = maxi(0, int(data.get("sync_count", 0)))
	_generation = maxi(0, int(data.get("generation", 0)))
	_committed_generation = maxi(0, int(data.get("committed_generation", 0)))
	_ready = bool(data.get("ready", false))
	_failure_reason = str(data.get("failure_reason", "horizon_unbound"))
	_last_ring_count = maxi(0, int(data.get("last_ring_count", 0)))
	_last_total_triangles = maxi(0, int(data.get("last_total_triangles", 0)))
	return OK


func _on_shutdown() -> void:
	_horizon_node = null
	_ready = false
	_failure_reason = "shutdown"
	_has_committed_anchor = false
	_last_ring_count = 0
	_last_total_triangles = 0
	_last_ring_telemetry.clear()
