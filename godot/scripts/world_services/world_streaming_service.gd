class_name WorldStreamingService
extends "res://scripts/world_services/world_service_base.gd"

## Service 3/11: World streaming orchestration (districts, terrain coordinator,
## quality tier streaming budget, and visual focus dispatch).
##
## Composes TerrainStreamingCoordinator (`godot/scripts/terrain_services/`)
## without duplicating terrain sub-service mutable state.

const VALID_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]

var _focus_position: Vector3 = Vector3(-312.0, 34.0, -520.0)
var _quality_tier: String = "High"
var _active_district_id: String = "hydro_mill"
var _terrain_coordinator: RefCounted = null
var _terrain_root: Node3D = null


func get_service_id() -> StringName:
	return &"world_streaming"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"streaming.focus_position",
		"streaming.quality_tier",
		"streaming.active_district_id",
		"streaming.terrain_coordinator_state",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_bootstrap", "world_clock"])


func bind_terrain_coordinator(coordinator: RefCounted) -> Error:
	if coordinator == null:
		return ERR_INVALID_PARAMETER
	_terrain_coordinator = coordinator
	return OK


func get_terrain_coordinator() -> RefCounted:
	return _terrain_coordinator


func set_focus_position(world_pos: Vector3) -> void:
	if not world_pos.is_finite():
		return
	_focus_position = world_pos
	if _terrain_coordinator != null and _terrain_coordinator.has_method("set_focus"):
		_terrain_coordinator.call("set_focus", _focus_position, _quality_tier)


func get_focus_position() -> Vector3:
	return _focus_position


func set_quality_tier(tier: String) -> String:
	var clean: String = tier.strip_edges()
	if not VALID_TIERS.has(clean):
		clean = "High"
	_quality_tier = clean
	if _terrain_coordinator != null and _terrain_coordinator.has_method("set_focus"):
		_terrain_coordinator.call("set_focus", _focus_position, _quality_tier)
	if _context != null:
		_context.emit_domain_event(&"streaming.quality_tier_changed", {"quality_tier": _quality_tier}, _last_tick)
	return _quality_tier


func get_quality_tier() -> String:
	return _quality_tier


func get_active_district_id() -> String:
	return _active_district_id


func request_district_transition(district_id: String, target_pos: Vector3) -> Dictionary:
	var clean_id: String = district_id.strip_edges()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_district_id"}
	_active_district_id = clean_id
	set_focus_position(target_pos)
	if _context != null:
		_context.emit_domain_event(&"streaming.district_changed", {
			"district_id": _active_district_id,
			"focus_position": [snappedf(target_pos.x, 0.001), snappedf(target_pos.y, 0.001), snappedf(target_pos.z, 0.001)],
		}, _last_tick)
	return {
		"ok": true,
		"district_id": _active_district_id,
		"collision_ready": is_destination_collision_ready(target_pos),
	}


func is_destination_collision_ready(world_pos: Vector3) -> bool:
	if _terrain_coordinator != null and _terrain_coordinator.has_method("is_collision_ready"):
		return bool(_terrain_coordinator.call("is_collision_ready", world_pos))
	return false


func _on_configure(context: WorldContext) -> Error:
	_quality_tier = context.quality_tier if VALID_TIERS.has(context.quality_tier) else "High"
	_active_district_id = "hydro_mill"
	if context.world_root != null and is_instance_valid(context.world_root):
		_terrain_root = Node3D.new()
		_terrain_root.name = "WorldStreamingTerrainRoot"
		attach_owned_node(_terrain_root, context.world_root)
	if _terrain_coordinator != null and _terrain_coordinator.has_method("configure"):
		var err: Error = int(_terrain_coordinator.call("configure", context)) as Error
		if err != OK:
			return err
		if _terrain_coordinator.has_method("set_focus"):
			_terrain_coordinator.call("set_focus", _focus_position, _quality_tier)
	return OK


func _on_activate() -> Error:
	if _terrain_coordinator != null and _terrain_coordinator.has_method("activate"):
		return int(_terrain_coordinator.call("activate")) as Error
	return OK


func _on_tick_simulation(tick: int) -> void:
	if _terrain_coordinator != null and _terrain_coordinator.has_method("tick_simulation"):
		_terrain_coordinator.call("tick_simulation", tick)


func _on_present(delta: float) -> void:
	if _terrain_coordinator != null and _terrain_coordinator.has_method("present"):
		_terrain_coordinator.call("present", delta)


func _on_capture_state() -> Dictionary:
	var coord_state: Dictionary = {}
	if _terrain_coordinator != null and _terrain_coordinator.has_method("capture_state"):
		coord_state = _terrain_coordinator.call("capture_state") as Dictionary
	return {
		"focus_position": [
			snappedf(_focus_position.x, 0.0001),
			snappedf(_focus_position.y, 0.0001),
			snappedf(_focus_position.z, 0.0001),
		],
		"quality_tier": _quality_tier,
		"active_district_id": _active_district_id,
		"terrain_coordinator": coord_state,
	}


func _on_restore_state(data: Dictionary) -> Error:
	var pos_arr: Array = data.get("focus_position", [-312.0, 34.0, -520.0]) as Array
	if pos_arr.size() != 3:
		return ERR_INVALID_DATA
	_focus_position = Vector3(float(pos_arr[0]), float(pos_arr[1]), float(pos_arr[2]))
	var tier: String = str(data.get("quality_tier", "High"))
	if not VALID_TIERS.has(tier):
		return ERR_INVALID_DATA
	_quality_tier = tier
	_active_district_id = str(data.get("active_district_id", "hydro_mill"))
	var coord_state: Dictionary = data.get("terrain_coordinator", {}) as Dictionary
	if _terrain_coordinator != null and not coord_state.is_empty() and _terrain_coordinator.has_method("restore_state"):
		var cerr: Error = int(_terrain_coordinator.call("restore_state", coord_state)) as Error
		if cerr != OK:
			return cerr
	return OK


func _on_shutdown() -> void:
	if _terrain_coordinator != null and _terrain_coordinator.has_method("shutdown"):
		_terrain_coordinator.call("shutdown")
	_terrain_root = null
