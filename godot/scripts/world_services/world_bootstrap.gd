class_name WorldBootstrap
extends "res://scripts/world_services/world_service_base.gd"

## Service 1/11: World bootstrap, generator version resolution, seed authority,
## and frozen initialization order trace.
##
## Migrates from seed_world_main.gd:
## - configure_launch, _ready boot header resolution, _init_authoritative_runtime,
##   _open_runtime_world, _init_world_v4_legacy_order / _init_world_v5_relief_frozen_order.

const DEFAULT_GENERATOR_VERSION: int = 5
const LEGACY_GENERATOR_VERSION: int = 4

var _generator_version: int = DEFAULT_GENERATOR_VERSION
var _world_seed: int = 20261221
var _world_seed_id: String = "cinder_crown_20261221"
var _launch_config: Dictionary = {}
var _init_trace: PackedStringArray = PackedStringArray()


func get_service_id() -> StringName:
	return &"world_bootstrap"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"bootstrap.generator_version",
		"bootstrap.world_seed",
		"bootstrap.launch_config",
		"bootstrap.init_trace",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray()


func resolve_generator_version(save_header: Dictionary = {}) -> int:
	if not save_header.is_empty():
		var raw_gv: int = int(save_header.get("generatorVersion", LEGACY_GENERATOR_VERSION))
		if raw_gv == LEGACY_GENERATOR_VERSION or raw_gv == DEFAULT_GENERATOR_VERSION:
			_generator_version = raw_gv
	return _generator_version


func get_generator_version() -> int:
	return _generator_version


func get_world_seed() -> int:
	return _world_seed


func get_world_seed_id() -> String:
	return _world_seed_id


func get_launch_config() -> Dictionary:
	return _launch_config.duplicate(true)


func get_init_order_trace() -> PackedStringArray:
	return _init_trace.duplicate()


func record_boot_milestone(milestone: String) -> void:
	if milestone.strip_edges().is_empty():
		return
	_init_trace.append(milestone)


func _on_configure(context: WorldContext) -> Error:
	_world_seed = context.world_seed if context.world_seed > 0 else 20261221
	_world_seed_id = context.world_seed_id if not context.world_seed_id.is_empty() else "cinder_crown_%d" % _world_seed
	_generator_version = context.generator_version if (
		context.generator_version == LEGACY_GENERATOR_VERSION or context.generator_version == DEFAULT_GENERATOR_VERSION
	) else DEFAULT_GENERATOR_VERSION
	_launch_config = context.launch_config.duplicate(true)
	_init_trace = PackedStringArray(["generator_version_resolved:%d" % _generator_version])
	return OK


func _on_activate() -> Error:
	record_boot_milestone("runtime_world_opened")
	if _context != null:
		_context.emit_domain_event(&"world.bootstrapped", {
			"world_seed": _world_seed,
			"generator_version": _generator_version,
		}, 0)
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"generator_version": _generator_version,
		"world_seed": _world_seed,
		"world_seed_id": _world_seed_id,
		"launch_config": _launch_config.duplicate(true),
		"init_trace": Array(_init_trace),
	}


func _on_restore_state(data: Dictionary) -> Error:
	var gv: int = int(data.get("generator_version", DEFAULT_GENERATOR_VERSION))
	if gv != LEGACY_GENERATOR_VERSION and gv != DEFAULT_GENERATOR_VERSION:
		return ERR_INVALID_DATA
	_generator_version = gv
	_world_seed = int(data.get("world_seed", _world_seed))
	_world_seed_id = str(data.get("world_seed_id", _world_seed_id))
	_launch_config = (data.get("launch_config", {}) as Dictionary).duplicate(true)
	_init_trace = PackedStringArray()
	for entry_v: Variant in (data.get("init_trace", []) as Array):
		_init_trace.append(str(entry_v))
	return OK


func _on_shutdown() -> void:
	_init_trace.clear()
