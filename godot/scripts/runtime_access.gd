class_name RuntimeAccess
extends Node

## Single-ownership access facade for SeedRuntimeNode (Blueprint 3.1 / 204B).
## Probes ClassDB dynamically (zero static GDExtension type annotations), stops all
## authoritative writes with diagnostic output when the extension is missing, guards
## against callback re-entrancy and repeated disconnect crashes, and synchronizes
## registered read-only projection nodes to the same (epoch, rev).

signal frame_ready(epoch: int, seq: int)
signal command_resolved(command_id: String, code: String, rev: int)
signal capability_changed(key: String, reason: String)
signal epoch_changed(epoch: int, rev: int)

const RUNTIME_CLASS: StringName = &"SeedRuntimeNode"

var _runtime_node: Object = null
var _gdext_available: bool = false
var _last_diagnostic: String = ""
var _in_callback_dispatch: bool = false
var _is_disconnected: bool = false
var _bound_nodes: Array = []


func _ready() -> void:
	probe_extension()


func _exit_tree() -> void:
	disconnect_all_safe()


## Probe ClassDB for SeedRuntimeNode and instantiate a single owned instance if available.
## When the extension is absent, records a diagnostic message and halts writes without faking state.
func probe_extension() -> bool:
	if _runtime_node != null and is_instance_valid(_runtime_node):
		_gdext_available = true
		return true

	if not ClassDB.class_exists(RUNTIME_CLASS):
		_gdext_available = false
		_runtime_node = null
		_last_diagnostic = "gdext_missing: SeedRuntimeNode is not registered in ClassDB; authoritative writes disabled"
		push_warning("RuntimeAccess: " + _last_diagnostic)
		_emit_capability_changed_safe("seed_runtime", "gdext_missing")
		return false

	var inst: Object = ClassDB.instantiate(RUNTIME_CLASS)
	if inst == null:
		_gdext_available = false
		_runtime_node = null
		_last_diagnostic = "gdext_instantiate_failed: ClassDB.instantiate(SeedRuntimeNode) returned null"
		push_warning("RuntimeAccess: " + _last_diagnostic)
		_emit_capability_changed_safe("seed_runtime", "instantiate_failed")
		return false

	_runtime_node = inst
	if inst is Node:
		var rt_as_node: Node = inst as Node
		rt_as_node.name = "AuthoritativeSeedRuntime"
		add_child(rt_as_node)
	_gdext_available = true
	_is_disconnected = false
	_last_diagnostic = "ok: SeedRuntimeNode attached"
	_emit_capability_changed_safe("seed_runtime", "available")
	return true


func is_gdext_available() -> bool:
	return _gdext_available and _runtime_node != null and is_instance_valid(_runtime_node)


func get_diagnostic() -> String:
	return _last_diagnostic


func get_epoch() -> int:
	if not is_gdext_available():
		return 0
	return int(_runtime_node.call("get_epoch"))


func get_revision() -> int:
	if not is_gdext_available():
		return 0
	return int(_runtime_node.call("get_revision"))


func get_seq() -> int:
	if not is_gdext_available():
		return 0
	return int(_runtime_node.call("get_seq"))


func get_tick() -> int:
	if not is_gdext_available():
		return 0
	return int(_runtime_node.call("get_tick"))


func get_lifecycle_state() -> String:
	if not is_gdext_available():
		return "Unavailable"
	return str(_runtime_node.call("get_lifecycle_state"))


func get_world_id() -> String:
	if not is_gdext_available():
		return ""
	return str(_runtime_node.call("get_world_id"))


func set_paused(paused: bool) -> bool:
	if not is_gdext_available() or _in_callback_dispatch:
		return false
	return bool(_runtime_node.call("set_paused", paused))


func is_paused() -> bool:
	if not is_gdext_available():
		return true
	return bool(_runtime_node.call("is_paused"))


func snapshot_json() -> String:
	if not is_gdext_available():
		return JSON.stringify({"ok": false, "code": "unavailable", "error": _last_diagnostic})
	return str(_runtime_node.call("snapshot_json"))


## Register a read-only projection or command-forwarding node so it always tracks
## the same authoritative (epoch, rev) as SeedRuntimeNode.
func register_projection_node(node: Object) -> bool:
	if node == null or not is_instance_valid(node):
		return false
	if not node.has_method("bind_runtime_epoch"):
		return false
	if not _bound_nodes.has(node):
		_bound_nodes.append(node)
	if is_gdext_available():
		node.call("bind_runtime_epoch", get_epoch(), get_revision())
	return true


func unregister_projection_node(node: Object) -> void:
	if _bound_nodes.has(node):
		_bound_nodes.erase(node)


## Synchronize all valid registered projection nodes to the active (epoch, rev).
func sync_bound_nodes() -> int:
	var epoch: int = get_epoch()
	var rev: int = get_revision()
	var live_nodes: Array = []
	var synced: int = 0
	for item: Variant in _bound_nodes:
		if item is Object:
			var obj: Object = item as Object
			if is_instance_valid(obj) and obj.has_method("bind_runtime_epoch"):
				obj.call("bind_runtime_epoch", epoch, rev)
				live_nodes.append(obj)
				synced += 1
	_bound_nodes = live_nodes
	return synced


## Open a new or restored authoritative session via SeedRuntimeNode.open(bytes).
## Accepts PackedByteArray, String (JSON), or Dictionary.
func open_session(config_or_snapshot: Variant) -> Dictionary:
	if not is_gdext_available():
		return _unavailable_dict("open_session")
	if _in_callback_dispatch:
		return _reentrancy_dict("open_session")

	var raw_bytes: PackedByteArray = _to_utf8_bytes(config_or_snapshot)
	var reply_str: String = str(_runtime_node.call("open", raw_bytes))
	var reply: Dictionary = _parse_json_dict(reply_str)
	if bool(reply.get("ok", false)):
		sync_bound_nodes()
		_emit_epoch_changed_safe(get_epoch(), get_revision())
	return reply


## Submit a command envelope via SeedRuntimeNode.submit(bytes).
## Accepts PackedByteArray, String (JSON), or Dictionary.
func submit_command(command_payload: Variant) -> Dictionary:
	if not is_gdext_available():
		return _unavailable_dict("submit_command")
	if _in_callback_dispatch:
		return _reentrancy_dict("submit_command")

	var raw_bytes: PackedByteArray = _to_utf8_bytes(command_payload)
	var reply_str: String = str(_runtime_node.call("submit", raw_bytes))
	var reply: Dictionary = _parse_json_dict(reply_str)
	if bool(reply.get("ok", false)):
		sync_bound_nodes()
	var cmd_id: String = str(reply.get("id", ""))
	var code: String = str(reply.get("code", "unknown"))
	var rev: int = int(reply.get("afterRev", get_revision()))
	_emit_command_resolved_safe(cmd_id, code, rev)
	return reply


## Advance fixed 60 Hz simulation steps via SeedRuntimeNode.advance_fixed(steps).
func advance_fixed(steps: int) -> int:
	if not is_gdext_available():
		return -1
	if _in_callback_dispatch:
		return get_seq()

	var before_seq: int = get_seq()
	var next_seq: int = int(_runtime_node.call("advance_fixed", steps))
	if next_seq != before_seq:
		sync_bound_nodes()
		_emit_frame_ready_safe(get_epoch(), next_seq)
	return next_seq


## Poll incremental projection deltas strictly newer than since_seq.
func poll_since(since_seq: int) -> Dictionary:
	if not is_gdext_available():
		return _unavailable_dict("poll_since")
	var raw_bytes: PackedByteArray = _runtime_node.call("poll_since", since_seq) as PackedByteArray
	var text: String = raw_bytes.get_string_from_utf8()
	return _parse_json_dict(text)


## Idempotently close the active authoritative session (Quiescing -> Closed).
## Passing epoch < 0 closes the currently active epoch.
func close_session(epoch: int = -1) -> bool:
	if not is_gdext_available():
		return false
	if _in_callback_dispatch:
		return false
	var target_epoch: int = epoch
	if target_epoch < 0:
		target_epoch = get_epoch()
	var closed: bool = bool(_runtime_node.call("close", target_epoch))
	if closed:
		sync_bound_nodes()
	return closed


## Rebind to a new world or restored snapshot after load.
## If pre-check fails, the old session and old node bindings remain untouched.
func rebind_after_load(snapshot_or_config: Variant, nodes_to_bind: Array = []) -> Dictionary:
	if not is_gdext_available():
		return _unavailable_dict("rebind_after_load")
	if _in_callback_dispatch:
		return _reentrancy_dict("rebind_after_load")

	var result: Dictionary = open_session(snapshot_or_config)
	if not bool(result.get("ok", false)):
		return result

	for item: Variant in nodes_to_bind:
		if item is Object:
			register_projection_node(item as Object)
	sync_bound_nodes()
	return result


## Safely disconnect signals and close the session idempotently.
## Repeated calls are guaranteed safe and never crash.
func disconnect_all_safe() -> void:
	if not _is_disconnected:
		_is_disconnected = true
		if is_gdext_available() and not _in_callback_dispatch:
			var active_epoch: int = get_epoch()
			_runtime_node.call("close", active_epoch)
	_disconnect_signal_connections(&"frame_ready")
	_disconnect_signal_connections(&"command_resolved")
	_disconnect_signal_connections(&"capability_changed")
	_disconnect_signal_connections(&"epoch_changed")
	_bound_nodes.clear()


func _disconnect_signal_connections(sig_name: StringName) -> void:
	var conns: Array = get_signal_connection_list(sig_name)
	for entry: Variant in conns:
		if entry is Dictionary:
			var conn_dict: Dictionary = entry as Dictionary
			var cb: Variant = conn_dict.get("callable")
			if cb is Callable:
				var callable_ref: Callable = cb as Callable
				if is_connected(sig_name, callable_ref):
					disconnect(sig_name, callable_ref)


func _emit_frame_ready_safe(epoch: int, seq: int) -> void:
	if _in_callback_dispatch:
		return
	_in_callback_dispatch = true
	if is_gdext_available():
		_runtime_node.call("enter_callback_guard")
	frame_ready.emit(epoch, seq)
	if is_gdext_available():
		_runtime_node.call("leave_callback_guard")
	_in_callback_dispatch = false


func _emit_command_resolved_safe(command_id: String, code: String, rev: int) -> void:
	if _in_callback_dispatch:
		return
	_in_callback_dispatch = true
	if is_gdext_available():
		_runtime_node.call("enter_callback_guard")
	command_resolved.emit(command_id, code, rev)
	if is_gdext_available():
		_runtime_node.call("leave_callback_guard")
	_in_callback_dispatch = false


func _emit_capability_changed_safe(key: String, reason: String) -> void:
	if _in_callback_dispatch:
		return
	_in_callback_dispatch = true
	capability_changed.emit(key, reason)
	_in_callback_dispatch = false


func _emit_epoch_changed_safe(epoch: int, rev: int) -> void:
	if _in_callback_dispatch:
		return
	_in_callback_dispatch = true
	if is_gdext_available():
		_runtime_node.call("enter_callback_guard")
	epoch_changed.emit(epoch, rev)
	if is_gdext_available():
		_runtime_node.call("leave_callback_guard")
	_in_callback_dispatch = false


func _to_utf8_bytes(payload: Variant) -> PackedByteArray:
	if payload is PackedByteArray:
		return payload as PackedByteArray
	if payload is String:
		return (payload as String).to_utf8_buffer()
	if payload is Dictionary or payload is Array:
		return JSON.stringify(payload).to_utf8_buffer()
	return PackedByteArray()


func _parse_json_dict(raw: String) -> Dictionary:
	var parsed: Variant = JSON.parse_string(raw)
	if parsed is Dictionary:
		return parsed as Dictionary
	return {
		"ok": false,
		"code": "invalid_schema",
		"error": "failed to parse JSON response from SeedRuntimeNode"
	}


func _unavailable_dict(op: String) -> Dictionary:
	return {
		"ok": false,
		"code": "unavailable",
		"operation": op,
		"error": _last_diagnostic if not _last_diagnostic.is_empty() else "SeedRuntimeNode unavailable"
	}


func _reentrancy_dict(op: String) -> Dictionary:
	return {
		"ok": false,
		"code": "reentrancy_rejected",
		"operation": op,
		"retryable": true,
		"error": "re-entrant call rejected during callback dispatch"
	}
