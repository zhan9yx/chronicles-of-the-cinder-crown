class_name TerrainServiceBase
extends RefCounted

const TerrainServiceContext = preload("res://scripts/terrain_services/terrain_service_context.gd")

## Frozen 7-method lifecycle base class for the 8 terrain streaming sub-services
## orchestrated by TerrainStreamingCoordinator (Astra Blueprint Section 8).

enum LifecycleState {
	UNCONFIGURED = 0,
	CONFIGURED = 1,
	ACTIVE = 2,
	SHUTDOWN = 3,
}

var _context: TerrainServiceContext = null
var _lifecycle_state: int = LifecycleState.UNCONFIGURED
var _owned_nodes: Array[Node] = []
var _ticks_executed: int = 0
var _present_calls: int = 0
var _last_tick: int = -1


func get_service_id() -> StringName:
	return &"terrain_service_base"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray()


func get_state_schema_version() -> int:
	return 1


func get_lifecycle_state() -> int:
	return _lifecycle_state


func is_active() -> bool:
	return _lifecycle_state == LifecycleState.ACTIVE


func configure(context: TerrainServiceContext) -> Error:
	if context == null:
		return ERR_INVALID_PARAMETER
	if _lifecycle_state == LifecycleState.ACTIVE:
		return ERR_ALREADY_IN_USE
	_context = context
	_ticks_executed = 0
	_present_calls = 0
	_last_tick = -1
	var err: Error = _on_configure(context)
	if err != OK:
		release_owned_nodes()
		_context = null
		_lifecycle_state = LifecycleState.UNCONFIGURED
		return err
	_lifecycle_state = LifecycleState.CONFIGURED
	_context.record_trace("terrain.configure:%s" % String(get_service_id()))
	return OK


func activate() -> Error:
	if _lifecycle_state != LifecycleState.CONFIGURED or _context == null:
		return ERR_UNCONFIGURED
	var err: Error = _on_activate()
	if err != OK:
		return err
	_lifecycle_state = LifecycleState.ACTIVE
	_context.record_trace("terrain.activate:%s" % String(get_service_id()))
	return OK


func tick_simulation(tick: int) -> void:
	if _lifecycle_state != LifecycleState.ACTIVE:
		return
	_last_tick = tick
	_ticks_executed += 1
	if _context != null:
		_context.record_trace("terrain.tick:%d:%s" % [tick, String(get_service_id())])
	_on_tick_simulation(tick)


func present(delta: float) -> void:
	if _lifecycle_state != LifecycleState.ACTIVE:
		return
	var safe_delta: float = maxf(delta, 0.0)
	_present_calls += 1
	if _context != null:
		_context.record_trace("terrain.present:%s" % String(get_service_id()))
	_on_present(safe_delta)


func capture_state() -> Dictionary:
	return {
		"service_id": String(get_service_id()),
		"schema_version": get_state_schema_version(),
		"data": _on_capture_state().duplicate(true),
	}


func validate_state_envelope(state: Dictionary) -> Error:
	if state.is_empty():
		return ERR_INVALID_DATA
	if str(state.get("service_id", "")) != String(get_service_id()):
		return ERR_INVALID_DATA
	if int(state.get("schema_version", -1)) != get_state_schema_version():
		return ERR_FILE_UNRECOGNIZED
	if not (state.get("data", null) is Dictionary):
		return ERR_INVALID_DATA
	return OK


func restore_state(state: Dictionary) -> Error:
	var verr: Error = validate_state_envelope(state)
	if verr != OK:
		return verr
	var err: Error = _on_restore_state((state["data"] as Dictionary).duplicate(true))
	if err == OK and _context != null:
		_context.record_trace("terrain.restore:%s" % String(get_service_id()))
	return err


func shutdown() -> void:
	if _lifecycle_state == LifecycleState.SHUTDOWN or _lifecycle_state == LifecycleState.UNCONFIGURED:
		release_owned_nodes()
		_lifecycle_state = LifecycleState.SHUTDOWN
		return
	_on_shutdown()
	if _context != null:
		_context.record_trace("terrain.shutdown:%s" % String(get_service_id()))
	release_owned_nodes()
	_lifecycle_state = LifecycleState.SHUTDOWN
	_context = null


func attach_owned_node(node: Node, parent: Node = null) -> Node:
	if node == null or not is_instance_valid(node):
		return null
	var target_parent: Node = parent
	if target_parent == null and _context != null:
		target_parent = _context.terrain_root
	if target_parent != null and is_instance_valid(target_parent) and node.get_parent() == null:
		target_parent.add_child(node)
	if not _owned_nodes.has(node):
		_owned_nodes.append(node)
	return node


func release_owned_nodes() -> void:
	for i: int in range(_owned_nodes.size() - 1, -1, -1):
		var node: Node = _owned_nodes[i]
		if node != null and is_instance_valid(node):
			var p: Node = node.get_parent()
			if p != null and is_instance_valid(p):
				p.remove_child(node)
			node.free()
	_owned_nodes.clear()


func get_owned_node_count() -> int:
	var live: int = 0
	for node: Node in _owned_nodes:
		if node != null and is_instance_valid(node):
			live += 1
	return live


func get_diagnostics_snapshot() -> Dictionary:
	return {
		"service_id": String(get_service_id()),
		"lifecycle_state": _lifecycle_state,
		"schema_version": get_state_schema_version(),
		"ticks_executed": _ticks_executed,
		"present_calls": _present_calls,
		"last_tick": _last_tick,
		"owned_node_count": get_owned_node_count(),
	}


func _on_configure(_context: TerrainServiceContext) -> Error:
	return OK


func _on_activate() -> Error:
	return OK


func _on_tick_simulation(_tick: int) -> void:
	pass


func _on_present(_delta: float) -> void:
	pass


func _on_capture_state() -> Dictionary:
	return {}


func _on_restore_state(_data: Dictionary) -> Error:
	return OK


func _on_shutdown() -> void:
	pass
