class_name HorizonCoordinator
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 7/8: Typed adapter coordinating the 4-Ring Continuous Far
## Horizon (`res://scripts/horizon.gd`, Rings 1-3: 256m to 4500m) with Ring 0.
##
## Guarantees zero physics side effects (`physics_activated == false`).

const DEFAULT_RING0_OUTER_M: float = 256.0
const RING_BOUNDS_M: Array[Dictionary] = [
	{"ring_index": 1, "inner_m": 256.0, "outer_m": 640.0, "base_step_m": 4.0},
	{"ring_index": 2, "inner_m": 640.0, "outer_m": 1600.0, "base_step_m": 16.0},
	{"ring_index": 3, "inner_m": 1600.0, "outer_m": 4500.0, "base_step_m": 48.0},
]

var _horizon_node: Node = null
var _anchor_pos: Vector3 = Vector3.ZERO
var _ring0_outer_m: float = DEFAULT_RING0_OUTER_M
var _sync_count: int = 0


func get_service_id() -> StringName:
	return &"horizon_coordinator"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.horizon.anchor_pos",
		"terrain.horizon.ring0_outer_m",
		"terrain.horizon.sync_count",
	])


func bind_horizon(horizon_node: Node) -> Error:
	if horizon_node == null or not is_instance_valid(horizon_node):
		return ERR_INVALID_PARAMETER
	_horizon_node = horizon_node
	return OK


func has_bound_horizon() -> bool:
	return _horizon_node != null and is_instance_valid(_horizon_node)


func sync_camera(camera_pos: Vector3, ring0_outer_m: float = DEFAULT_RING0_OUTER_M) -> Dictionary:
	if not camera_pos.is_finite():
		return {"ok": false, "reason": "non_finite_camera_pos"}
	_anchor_pos = camera_pos
	_ring0_outer_m = maxf(64.0, ring0_outer_m)
	_sync_count += 1
	if has_bound_horizon() and _horizon_node.has_method("sync_camera"):
		return _horizon_node.call("sync_camera", camera_pos, _ring0_outer_m) as Dictionary
	return {
		"ok": true,
		"bound": false,
		"ring0_outer_m": _ring0_outer_m,
		"sync_count": _sync_count,
		"physics_activated": false,
	}


func get_ring_specs() -> Array[Dictionary]:
	return RING_BOUNDS_M.duplicate(true)


func get_adapter_stats() -> Dictionary:
	return {
		"bound": has_bound_horizon(),
		"anchor_pos": [snappedf(_anchor_pos.x, 0.001), snappedf(_anchor_pos.y, 0.001), snappedf(_anchor_pos.z, 0.001)],
		"ring0_outer_m": _ring0_outer_m,
		"sync_count": _sync_count,
		"physics_activated": false,
	}


func _on_configure(_context: TerrainServiceContext) -> Error:
	_anchor_pos = Vector3.ZERO
	_ring0_outer_m = DEFAULT_RING0_OUTER_M
	_sync_count = 0
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"anchor_pos": [
			snappedf(_anchor_pos.x, 0.0001),
			snappedf(_anchor_pos.y, 0.0001),
			snappedf(_anchor_pos.z, 0.0001),
		],
		"ring0_outer_m": snappedf(_ring0_outer_m, 0.0001),
		"sync_count": _sync_count,
	}


func _on_restore_state(data: Dictionary) -> Error:
	var pos_arr: Array = data.get("anchor_pos", [0.0, 0.0, 0.0]) as Array
	if pos_arr.size() != 3:
		return ERR_INVALID_DATA
	_anchor_pos = Vector3(float(pos_arr[0]), float(pos_arr[1]), float(pos_arr[2]))
	_ring0_outer_m = maxf(64.0, float(data.get("ring0_outer_m", DEFAULT_RING0_OUTER_M)))
	_sync_count = maxi(0, int(data.get("sync_count", 0)))
	return OK


func _on_shutdown() -> void:
	_horizon_node = null
