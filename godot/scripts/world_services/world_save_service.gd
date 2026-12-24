class_name WorldSaveService
extends "res://scripts/world_services/world_service_base.gd"

const WorldServiceRegistry = preload("res://scripts/world_services/world_service_registry.gd")

## Service 9/11: Save envelope assembly, canonical SHA-256 digest tracking,
## schema validation, and rollback-safe load coordination.
##
## Owns ONLY save metadata keys (never duplicates mutable gameplay state owned
## by peer services).
##
## Migrates from seed_world_main.gd:
## - quick_save, quick_load, _peek_save_header, _compute_canonical_save_digest,
##   _validate_save_candidate, _replay_v5_relief_edits_clean.

const SAVE_ENVELOPE_SCHEMA_VERSION: int = 2
const DEFAULT_QUICKSAVE_PATH: String = "user://saves/quicksave.json"

var _last_save_path: String = DEFAULT_QUICKSAVE_PATH
var _last_digest_sha256: String = ""
var _save_counter: int = 0


func get_service_id() -> StringName:
	return &"world_save"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"save.last_save_path",
		"save.last_digest_sha256",
		"save.save_counter",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray([
		"world_bootstrap",
		"world_clock",
		"world_streaming",
		"world_character",
		"world_society",
		"world_quest",
		"world_combat",
		"world_interaction",
	])


func build_save_envelope(registry_snapshot: Dictionary, save_path: String = "") -> Dictionary:
	var resolved_path: String = save_path if not save_path.strip_edges().is_empty() else _last_save_path
	_last_save_path = resolved_path
	_save_counter += 1
	var body: Dictionary = {
		"save_schema_version": SAVE_ENVELOPE_SCHEMA_VERSION,
		"save_counter": _save_counter,
		"save_path": resolved_path,
		"registry_snapshot": registry_snapshot.duplicate(true),
	}
	var digest: String = WorldServiceRegistry.compute_digest_sha256(body)
	_last_digest_sha256 = digest
	var envelope: Dictionary = WorldServiceRegistry.canonicalize_variant(body) as Dictionary
	envelope["envelope_digest_sha256"] = digest
	if _context != null:
		_context.emit_domain_event(&"save.envelope_built", {
			"save_counter": _save_counter,
			"digest": digest,
		}, _last_tick)
	return envelope


func validate_save_envelope(envelope: Dictionary) -> Dictionary:
	if envelope.is_empty():
		return {"ok": false, "error": ERR_INVALID_DATA, "reason": "empty_envelope"}
	if int(envelope.get("save_schema_version", -1)) != SAVE_ENVELOPE_SCHEMA_VERSION:
		return {"ok": false, "error": ERR_FILE_UNRECOGNIZED, "reason": "unsupported_save_schema_version"}
	var claimed: String = str(envelope.get("envelope_digest_sha256", ""))
	if claimed.length() != 64:
		return {"ok": false, "error": ERR_FILE_CORRUPT, "reason": "invalid_digest_format"}
	var body: Dictionary = envelope.duplicate(true)
	body.erase("envelope_digest_sha256")
	var computed: String = WorldServiceRegistry.compute_digest_sha256(body)
	if claimed != computed:
		return {"ok": false, "error": ERR_FILE_CORRUPT, "reason": "digest_mismatch"}
	if not (envelope.get("registry_snapshot", null) is Dictionary):
		return {"ok": false, "error": ERR_INVALID_DATA, "reason": "missing_registry_snapshot"}
	return {"ok": true, "error": OK, "digest": computed}


func get_last_digest_sha256() -> String:
	return _last_digest_sha256


func get_save_counter() -> int:
	return _save_counter


func _on_configure(context: WorldContext) -> Error:
	_last_save_path = str(context.launch_config.get("save_path", DEFAULT_QUICKSAVE_PATH))
	if _last_save_path.strip_edges().is_empty():
		_last_save_path = DEFAULT_QUICKSAVE_PATH
	_last_digest_sha256 = ""
	_save_counter = 0
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"last_save_path": _last_save_path,
		"last_digest_sha256": _last_digest_sha256,
		"save_counter": _save_counter,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_last_save_path = str(data.get("last_save_path", DEFAULT_QUICKSAVE_PATH))
	_last_digest_sha256 = str(data.get("last_digest_sha256", ""))
	_save_counter = maxi(0, int(data.get("save_counter", 0)))
	return OK
