class_name SessionComposition
extends Node

## Authoritative single-player session service composition (Wave W318 Seat 318A).
## Assembles services across M3 (301-317) and reuses M2 (216) runtime components
## without ever embedding a second concurrent session.
##
## Scope Ruling (Mandatory):
## Multiplayer is TBD (non-P0). Multiplayer entry strictly returns an unavailable
## diagnostic (`multiplayer_tbd`) with zero ENet, Steam, or external network code.

signal session_composed(session_id: String, epoch: int)
signal session_released(session_id: String, epoch: int)
signal composition_rejected(reason: String, detail: Dictionary)
signal capability_boundary_updated(boundaries: Dictionary)

const SUPPORTED_SAVE_SCHEMA_VERSION: int = 1
const ALLOWED_QUALITY_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]
const MULTIPLAYER_UNAVAILABLE_REASON: String = "multiplayer_tbd"

var session_active: bool = false
var active_session_id: String = ""
var session_epoch: int = 0
var composed_services: Dictionary = {}
var capability_boundaries: Dictionary = {}
var _session_callbacks: Array[Dictionary] = []
var callbacks_fired_after_release: int = 0


func _init() -> void:
	_reset_capability_boundaries()


func _reset_capability_boundaries() -> void:
	capability_boundaries = {
		"multiplayer": {
			"available": false,
			"status": "unavailable",
			"reason": MULTIPLAYER_UNAVAILABLE_REASON,
			"visible": true,
		},
		"local_model": {
			"available": false,
			"status": "rule_fallback_active",
			"reason": "no_local_model",
			"visible": true,
		},
		"offline": {
			"offline_mode": true,
			"single_player_ready": true,
			"visible": true,
		},
		"quality_tier": {
			"tier": "High",
			"low_quality_notice": false,
			"visible": true,
		},
		"extension": {
			"gdext_available": false,
			"fallback": "gdscript_contract",
			"reason": "missing_extension",
			"visible": true,
		},
		"save_schema": {
			"supported_version": SUPPORTED_SAVE_SCHEMA_VERSION,
			"version_mismatch": false,
			"visible": true,
		},
	}


func get_capability_boundaries() -> Dictionary:
	return capability_boundaries.duplicate(true)


func configure_runtime_boundaries(opts: Dictionary) -> Dictionary:
	var tier: String = str(opts.get("quality_tier", "High"))
	if not ALLOWED_QUALITY_TIERS.has(tier):
		tier = "High"
	var has_local_model: bool = bool(opts.get("has_local_model", false))
	var offline_mode: bool = bool(opts.get("offline", true))
	var gdext_loaded: bool = bool(opts.get("gdext_available", false))
	var save_version: int = int(opts.get("save_schema_version", SUPPORTED_SAVE_SCHEMA_VERSION))
	var version_mismatch: bool = save_version != SUPPORTED_SAVE_SCHEMA_VERSION

	capability_boundaries["local_model"] = {
		"available": has_local_model,
		"status": "ready" if has_local_model else "rule_fallback_active",
		"reason": "ok" if has_local_model else "no_local_model",
		"visible": true,
	}
	capability_boundaries["offline"] = {
		"offline_mode": offline_mode,
		"single_player_ready": true,
		"visible": true,
	}
	capability_boundaries["quality_tier"] = {
		"tier": tier,
		"low_quality_notice": tier == "Low",
		"visible": true,
	}
	capability_boundaries["extension"] = {
		"gdext_available": gdext_loaded,
		"fallback": "native_gdext" if gdext_loaded else "gdscript_contract",
		"reason": "ok" if gdext_loaded else "missing_extension",
		"visible": true,
	}
	capability_boundaries["save_schema"] = {
		"supported_version": SUPPORTED_SAVE_SCHEMA_VERSION,
		"provided_version": save_version,
		"version_mismatch": version_mismatch,
		"visible": true,
	}
	capability_boundaries["multiplayer"] = {
		"available": false,
		"status": "unavailable",
		"reason": MULTIPLAYER_UNAVAILABLE_REASON,
		"visible": true,
	}
	capability_boundary_updated.emit(get_capability_boundaries())
	return get_capability_boundaries()


## Mandatory scope-ruling stub: multiplayer is TBD (non-P0), zero ENet/Steam/external network.
func request_multiplayer_entry(_opts: Dictionary = {}) -> Dictionary:
	var diag: Dictionary = {
		"ok": false,
		"available": false,
		"status": "unavailable",
		"reason": MULTIPLAYER_UNAVAILABLE_REASON,
		"detail": "Multiplayer is TBD (non-P0); single-player session only.",
	}
	composition_rejected.emit(MULTIPLAYER_UNAVAILABLE_REASON, diag)
	return diag


func compose_session(config: Dictionary) -> Dictionary:
	if session_active:
		var err: Dictionary = {
			"ok": false,
			"reason": "second_session_forbidden",
			"active_session_id": active_session_id,
		}
		composition_rejected.emit("second_session_forbidden", err)
		return err

	var save_version: int = int(config.get("save_schema_version", SUPPORTED_SAVE_SCHEMA_VERSION))
	configure_runtime_boundaries(config)
	if save_version != SUPPORTED_SAVE_SCHEMA_VERSION:
		var mismatch: Dictionary = {
			"ok": false,
			"reason": "save_version_mismatch",
			"expected_version": SUPPORTED_SAVE_SCHEMA_VERSION,
			"provided_version": save_version,
		}
		composition_rejected.emit("save_version_mismatch", mismatch)
		return mismatch

	session_epoch += 1
	session_active = true
	active_session_id = str(config.get("session_id", "sp_session_%d" % session_epoch))
	callbacks_fired_after_release = 0
	_session_callbacks.clear()

	# Assemble single-player service registry (301-317 + reused 216 components)
	composed_services = {
		"session_frame": {"ticket": "301A", "status": "bound"},
		"world_cards": {"ticket": "301B", "status": "bound"},
		"world_life": {"ticket": "307B", "status": "bound"},
		"combat_encounter": {"ticket": "309A", "status": "bound"},
		"local_dialogue": {
			"ticket": "309B",
			"status": "rule_fallback" if not bool(capability_boundaries["local_model"]["available"]) else "bound",
		},
		"room_streaming": {"ticket": "311B", "status": "bound"},
		"journal_and_dialogue": {"ticket": "313B", "status": "bound"},
		"physics_yard_components": {"ticket": "216A", "status": "reused"},
		"multiplayer_stub": {"status": "unavailable", "reason": MULTIPLAYER_UNAVAILABLE_REASON},
	}

	session_composed.emit(active_session_id, session_epoch)
	return {
		"ok": true,
		"session_id": active_session_id,
		"epoch": session_epoch,
		"services": composed_services.keys(),
		"boundaries": get_capability_boundaries(),
	}


func register_session_callback(tag: String, cb: Callable) -> int:
	if not session_active:
		return -1
	_session_callbacks.append({
		"tag": tag,
		"callable": cb,
		"epoch": session_epoch,
	})
	return session_epoch


func active_callback_count() -> int:
	return _session_callbacks.size()


func notify_session_callback(event_name: String, payload: Dictionary, token_epoch: int) -> int:
	if not session_active or token_epoch != session_epoch:
		return 0
	var delivered: int = 0
	for entry: Dictionary in _session_callbacks:
		if int(entry.get("epoch", -1)) != session_epoch:
			continue
		var cb: Variant = entry.get("callable", Callable())
		if cb is Callable and (cb as Callable).is_valid():
			(cb as Callable).call(event_name, payload)
			delivered += 1
	return delivered


func release_session() -> Dictionary:
	var released_id: String = active_session_id
	var released_epoch: int = session_epoch
	var cleared_callbacks: int = _session_callbacks.size()
	_session_callbacks.clear()
	composed_services.clear()
	session_active = false
	active_session_id = ""
	session_epoch += 1
	session_released.emit(released_id, released_epoch)
	return {
		"ok": true,
		"released_session_id": released_id,
		"released_epoch": released_epoch,
		"cleared_callbacks": cleared_callbacks,
		"remaining_callbacks": _session_callbacks.size(),
		"callbacks_fired_after_release": callbacks_fired_after_release,
	}
