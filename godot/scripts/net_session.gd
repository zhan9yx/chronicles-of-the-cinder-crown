class_name NetSession
extends Node

## Authoritative host/client multiplayer session skeleton built on ENetMultiplayerPeer.
## Forwards client JSON commands via reliable RPC to the authoritative SeedRuntimeNode
## (loaded dynamically via ClassDB) and broadcasts snapshots/deltas back to peers,
## with seamless offline single-player fallback.

signal session_started(mode: String)
signal session_closed()
signal peer_connected_session(peer_id: int)
signal peer_disconnected_session(peer_id: int)
signal command_executed(peer_id: int, command_json: String, response_json: String)
signal snapshot_received(snapshot_json: String)

const MODE_OFFLINE: String = "offline"
const MODE_HOST: String = "host"
const MODE_CLIENT: String = "client"

var _mode: String = MODE_OFFLINE
var _peer: ENetMultiplayerPeer = null
var _runtime_node: Node = null
var _owns_runtime_node: bool = false
var _bound_port: int = 0
var _bound_address: String = ""
var _connected_peers: PackedInt32Array = PackedInt32Array()
var _last_snapshot_json: String = ""
var _command_count: int = 0
var _signals_connected: bool = false


func _ready() -> void:
	if _runtime_node == null:
		_try_auto_bind_runtime()
	_connect_multiplayer_signals()


func _exit_tree() -> void:
	leave_session()
	if _owns_runtime_node and _runtime_node != null and is_instance_valid(_runtime_node):
		_runtime_node.queue_free()
	_runtime_node = null
	_owns_runtime_node = false


func bind_runtime_node(runtime_node: Node) -> void:
	if _owns_runtime_node and _runtime_node != null and _runtime_node != runtime_node and is_instance_valid(_runtime_node):
		_runtime_node.queue_free()
	_runtime_node = runtime_node
	_owns_runtime_node = false


func start_host(port: int, max_clients: int = 24) -> Error:
	leave_session()
	var clamped_clients: int = clampi(max_clients, 1, 256)
	var enet: ENetMultiplayerPeer = ENetMultiplayerPeer.new()
	var err: Error = enet.create_server(port, clamped_clients)
	if err != OK:
		return err

	_peer = enet
	_mode = MODE_HOST
	_bound_port = port
	_bound_address = "0.0.0.0"
	_connected_peers = PackedInt32Array([1])

	if is_inside_tree():
		_connect_multiplayer_signals()
		multiplayer.multiplayer_peer = _peer

	if _runtime_node == null:
		_try_auto_bind_runtime()

	session_started.emit(_mode)
	return OK


func join_host(address: String, port: int) -> Error:
	leave_session()
	var target_addr: String = address.strip_edges()
	if target_addr.is_empty():
		return ERR_INVALID_PARAMETER

	var enet: ENetMultiplayerPeer = ENetMultiplayerPeer.new()
	var err: Error = enet.create_client(target_addr, port)
	if err != OK:
		return err

	_peer = enet
	_mode = MODE_CLIENT
	_bound_port = port
	_bound_address = target_addr
	_connected_peers = PackedInt32Array()

	if is_inside_tree():
		_connect_multiplayer_signals()
		multiplayer.multiplayer_peer = _peer

	session_started.emit(_mode)
	return OK


func leave_session() -> void:
	var was_online: bool = (_mode != MODE_OFFLINE or _peer != null)
	if _peer != null:
		_peer.close()
		_peer = null
	if is_inside_tree() and multiplayer != null:
		multiplayer.multiplayer_peer = null
	_mode = MODE_OFFLINE
	_bound_port = 0
	_bound_address = ""
	_connected_peers = PackedInt32Array()
	if was_online:
		session_closed.emit()


func submit_command_json(command_json: String) -> String:
	if _mode == MODE_CLIENT and is_inside_tree() and multiplayer != null and multiplayer.multiplayer_peer != null:
		rpc_id(1, "rpc_submit_command", command_json)
		return JSON.stringify({"ok": true, "queued": true, "mode": MODE_CLIENT})

	var sender_id: int = 1
	var response_json: String = _execute_authoritative_command(sender_id, command_json)
	return response_json


func broadcast_snapshot(snapshot_json: String) -> void:
	_last_snapshot_json = snapshot_json
	if _mode == MODE_HOST and is_inside_tree() and multiplayer != null and multiplayer.multiplayer_peer != null:
		rpc("rpc_receive_snapshot", snapshot_json)
		return
	snapshot_received.emit(snapshot_json)


@rpc("any_peer", "reliable")
func rpc_submit_command(command_json: String) -> void:
	if _mode == MODE_CLIENT:
		return
	var sender_id: int = 1
	if is_inside_tree() and multiplayer != null:
		var remote_id: int = multiplayer.get_remote_sender_id()
		if remote_id > 0:
			sender_id = remote_id
	var response_json: String = _execute_authoritative_command(sender_id, command_json)
	if _mode == MODE_HOST and not response_json.is_empty():
		var snap: String = _pull_runtime_snapshot()
		if not snap.is_empty():
			broadcast_snapshot(snap)


@rpc("authority", "reliable")
func rpc_receive_snapshot(snapshot_json: String) -> void:
	_last_snapshot_json = snapshot_json
	if _runtime_node != null and is_instance_valid(_runtime_node) and _runtime_node.has_method("restore_snapshot_json"):
		_runtime_node.call("restore_snapshot_json", snapshot_json)
	snapshot_received.emit(snapshot_json)


func get_session_status() -> Dictionary:
	var local_peer_id: int = 1
	if _peer != null and is_inside_tree() and multiplayer != null and multiplayer.multiplayer_peer != null:
		local_peer_id = multiplayer.get_unique_id()
	return {
		"mode": _mode,
		"is_online": _mode != MODE_OFFLINE,
		"is_authority": _mode != MODE_CLIENT,
		"peer_id": local_peer_id,
		"connected_peers": _connected_peers.duplicate(),
		"port": _bound_port,
		"address": _bound_address,
		"has_runtime_node": _runtime_node != null and is_instance_valid(_runtime_node),
		"command_count": _command_count,
		"last_snapshot_bytes": _last_snapshot_json.length(),
	}


func get_last_snapshot_json() -> String:
	return _last_snapshot_json


func _execute_authoritative_command(peer_id: int, command_json: String) -> String:
	_command_count += 1
	var response_json: String = ""
	if _runtime_node != null and is_instance_valid(_runtime_node) and _runtime_node.has_method("dispatch_command_json"):
		var res_val: Variant = _runtime_node.call("dispatch_command_json", command_json)
		response_json = str(res_val)
	else:
		var parsed: Variant = JSON.parse_string(command_json)
		var valid_json: bool = (parsed is Dictionary or parsed is Array)
		var fallback_resp: Dictionary = {
			"ok": valid_json,
			"mode": _mode,
			"fallback": true,
			"peer_id": peer_id,
			"seq": _command_count,
		}
		response_json = JSON.stringify(fallback_resp)

	command_executed.emit(peer_id, command_json, response_json)
	return response_json


func _pull_runtime_snapshot() -> String:
	if _runtime_node != null and is_instance_valid(_runtime_node) and _runtime_node.has_method("snapshot_json"):
		var snap_val: Variant = _runtime_node.call("snapshot_json")
		return str(snap_val)
	return ""


func _try_auto_bind_runtime() -> void:
	if ClassDB.class_exists(&"SeedRuntimeNode"):
		var inst: Object = ClassDB.instantiate(&"SeedRuntimeNode")
		if inst is Node:
			_runtime_node = inst as Node
			_owns_runtime_node = true
			add_child(_runtime_node)


func _connect_multiplayer_signals() -> void:
	if _signals_connected or not is_inside_tree() or multiplayer == null:
		return
	if not multiplayer.peer_connected.is_connected(_on_peer_connected):
		multiplayer.peer_connected.connect(_on_peer_connected)
	if not multiplayer.peer_disconnected.is_connected(_on_peer_disconnected):
		multiplayer.peer_disconnected.connect(_on_peer_disconnected)
	_signals_connected = true


func _on_peer_connected(peer_id: int) -> void:
	if not _connected_peers.has(peer_id):
		_connected_peers.append(peer_id)
	peer_connected_session.emit(peer_id)
	if _mode == MODE_HOST:
		var snap: String = _pull_runtime_snapshot()
		if not snap.is_empty():
			rpc_id(peer_id, "rpc_receive_snapshot", snap)


func _on_peer_disconnected(peer_id: int) -> void:
	var kept: PackedInt32Array = PackedInt32Array()
	for existing_id: int in _connected_peers:
		if existing_id != peer_id:
			kept.append(existing_id)
	_connected_peers = kept
	peer_disconnected_session.emit(peer_id)
