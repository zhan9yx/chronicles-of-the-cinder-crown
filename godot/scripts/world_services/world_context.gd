class_name WorldContext
extends RefCounted

## Shared immutable-by-convention wiring context passed to all WorldServiceBase
## instances during `configure(context: WorldContext) -> Error`.
##
## Owns:
## - Authoritative launch/world configuration metadata (seed, generator version, tier)
## - Scene-tree mount root (`world_root`) and optional Rust GDExtension handles
## - Read-only peer service lookup via the owning WorldServiceRegistry
## - Deterministic FIFO domain event bus (zero cyclic direct service references)
## - Ordered lifecycle trace log for deterministic parity and testing

var world_seed: int = 20261221
var world_seed_id: String = "cinder_crown_20261221"
var generator_version: int = 5
var quality_tier: String = "High"
var launch_config: Dictionary = {}
var world_root: Node3D = null
var world_host: Node3D = null
var runtime_node: Node = null
var world_gen_node: Node = null
var save_node: Node = null
var quest_runtime_node: Node = null
var fluid_exchange_node: Node = null
var terrain_edits_node: Node = null
var is_headless: bool = true
var fixed_tick_rate_hz: int = 20
var lifecycle_trace: Array[String] = []

var _service_lookup: Callable = Callable()
var _event_seq: int = 0
var _event_log: Array[Dictionary] = []
var _event_subscribers: Dictionary = {} # StringName(topic) -> Array[Dictionary{listener_id, callback}]


func bind_service_lookup(lookup_callable: Callable) -> void:
	_service_lookup = lookup_callable


func get_service(service_id: StringName) -> RefCounted:
	if not _service_lookup.is_valid():
		return null
	var found: Variant = _service_lookup.call(service_id)
	if found is RefCounted:
		return found as RefCounted
	return null


func has_service(service_id: StringName) -> bool:
	return get_service(service_id) != null


func record_trace(entry: String) -> void:
	lifecycle_trace.append(entry)


func clear_trace() -> void:
	lifecycle_trace.clear()


func subscribe_domain_event(topic: StringName, listener_id: StringName, callback: Callable) -> void:
	if topic == &"" or listener_id == &"" or not callback.is_valid():
		return
	if not _event_subscribers.has(topic):
		_event_subscribers[topic] = []
	var listeners: Array = _event_subscribers[topic] as Array
	for entry_v: Variant in listeners:
		var entry: Dictionary = entry_v as Dictionary
		if entry.get("listener_id", &"") == listener_id:
			entry["callback"] = callback
			return
	listeners.append({
		"listener_id": listener_id,
		"callback": callback,
	})


func unsubscribe_domain_event(topic: StringName, listener_id: StringName) -> void:
	if not _event_subscribers.has(topic):
		return
	var listeners: Array = _event_subscribers[topic] as Array
	var kept: Array = []
	for entry_v: Variant in listeners:
		var entry: Dictionary = entry_v as Dictionary
		if entry.get("listener_id", &"") != listener_id:
			kept.append(entry)
	if kept.is_empty():
		_event_subscribers.erase(topic)
	else:
		_event_subscribers[topic] = kept


func unsubscribe_all_for(listener_id: StringName) -> void:
	var topics: Array = _event_subscribers.keys()
	for topic_v: Variant in topics:
		unsubscribe_domain_event(topic_v as StringName, listener_id)


func emit_domain_event(topic: StringName, payload: Dictionary = {}, tick: int = -1) -> int:
	_event_seq += 1
	var event_record: Dictionary = {
		"seq": _event_seq,
		"tick": tick,
		"topic": String(topic),
		"payload": payload.duplicate(true),
	}
	_event_log.append(event_record)
	if _event_subscribers.has(topic):
		var listeners: Array = (_event_subscribers[topic] as Array).duplicate()
		for entry_v: Variant in listeners:
			var entry: Dictionary = entry_v as Dictionary
			var cb: Callable = entry.get("callback", Callable()) as Callable
			if cb.is_valid():
				cb.call(event_record)
	return _event_seq


func get_event_log() -> Array[Dictionary]:
	return _event_log.duplicate(true)


func get_event_seq() -> int:
	return _event_seq


func reset_event_bus() -> void:
	_event_seq = 0
	_event_log.clear()
	_event_subscribers.clear()
