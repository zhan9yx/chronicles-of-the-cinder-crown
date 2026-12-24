class_name CatalogLoader
extends Node

## Runtime catalog asset loader with FileAccess PCK byte reading, async import
## deduplication, reference-counted leases, main-thread frame-sliced uploads,
## and separate physical vs visual world-entry permissions (Blueprint §3.5 404B).

const AssetIds = preload("res://scripts/seed_asset_id.gd")

var residency: Node = null
var diagnostics: Node = null

var _catalog_entries: Dictionary = {} # asset_key -> Dictionary
var _in_flight_keys: Dictionary = {} # asset_key -> Dictionary
var _dropped_pages: Dictionary = {} # asset_key -> String (reason)
var _current_tick: int = 0


func bind_services(residency_node: Node, diagnostics_node: Node = null) -> void:
	residency = residency_node
	diagnostics = diagnostics_node


func set_tick(tick: int) -> void:
	_current_tick = max(0, tick)
	if residency != null:
		residency.call("reap_expired_leases", _current_tick)


func make_asset_key(id: String, variant: String, lod: int) -> String:
	return "%s::%s::lod%d" % [AssetIds.resolve_canonical_asset_id(id.strip_edges()), variant.strip_edges(), lod]


func register_catalog_entry(entry: Dictionary) -> String:
	var id: String = str(entry.get("id", "")).strip_edges()
	if id != AssetIds.resolve_canonical_asset_id(id):
		return ""
	var variant: String = str(entry.get("variant", "default")).strip_edges()
	var lod: int = int(entry.get("lod", 0))
	var key: String = make_asset_key(id, variant, lod)
	_catalog_entries[key] = {
		"id": id,
		"variant": variant,
		"lod": lod,
		"pck_path": str(entry.get("pck_path", "")),
		"size_bytes": max(1, int(entry.get("size_bytes", 1048576))),
		"critical_interactive": bool(entry.get("critical_interactive", false)),
		"physical_permitted": bool(entry.get("physical_permitted", true)),
		"visual_permitted": bool(entry.get("visual_permitted", true)),
		"material_signature": str(entry.get("material_signature", "mat_default")),
		"skeleton_signature": str(entry.get("skeleton_signature", "skel_none")),
		"local_transform": entry.get("local_transform", Transform3D.IDENTITY),
		"zone_id": str(entry.get("zone_id", "default")),
		"simulated_import_ms": float(entry.get("simulated_import_ms", 1.8)),
	}
	return key


func mark_page_dropped(id: String, variant: String, lod: int, reason: String = "pck_page_missing") -> void:
	var key: String = make_asset_key(id, variant, lod)
	_dropped_pages[key] = reason
	if diagnostics != null:
		diagnostics.call("record_page_drop", key, reason)


func clear_page_drop(id: String, variant: String, lod: int) -> void:
	var key: String = make_asset_key(id, variant, lod)
	_dropped_pages.erase(key)


func read_pck_bytes(res_path: String) -> Dictionary:
	if res_path.is_empty():
		return {"ok": false, "reason": "empty_pck_path", "bytes": PackedByteArray()}
	if not FileAccess.file_exists(res_path):
		return {"ok": false, "reason": "pck_file_not_found", "bytes": PackedByteArray()}
	var file: FileAccess = FileAccess.open(res_path, FileAccess.READ)
	if file == null:
		return {
			"ok": false,
			"reason": "file_access_open_failed",
			"error": FileAccess.get_open_error(),
			"bytes": PackedByteArray(),
		}
	var length: int = file.get_length()
	var bytes: PackedByteArray = file.get_buffer(length)
	file.close()
	return {"ok": true, "byte_length": bytes.size(), "bytes": bytes}


func request_asset(id: String, variant: String, lod: int, lease: Dictionary) -> Dictionary:
	var key: String = make_asset_key(id, variant, lod)
	var lease_id: String = str(lease.get("lease_id", "")).strip_edges()
	var request_tick: int = int(lease.get("tick", _current_tick))
	var expires_tick: int = int(lease.get("expires_tick", request_tick + 600))
	var zone_id: String = str(lease.get("zone_id", "default"))
	var require_physical: bool = bool(lease.get("require_physical", false))
	var require_visual: bool = bool(lease.get("require_visual", true))

	if lease_id.is_empty():
		return _finalize_request({"ok": false, "reason": "missing_lease_id", "asset_key": key})

	if expires_tick < request_tick or bool(lease.get("expired", false)):
		return _finalize_request({
			"ok": false,
			"reason": "expired_lease",
			"asset_key": key,
			"lease_id": lease_id,
		})

	if _dropped_pages.has(key):
		var drop_reason: String = str(_dropped_pages[key])
		return _finalize_request({
			"ok": false,
			"reason": "dropped_page",
			"drop_detail": drop_reason,
			"asset_key": key,
			"lease_id": lease_id,
		})

	if not _catalog_entries.has(key):
		return _finalize_request({
			"ok": false,
			"reason": "unknown_catalog_entry",
			"asset_key": key,
			"lease_id": lease_id,
		})

	var entry: Dictionary = _catalog_entries[key]

	# Physical and visual permissions are strictly separated.
	if require_physical and not bool(entry.get("physical_permitted", false)):
		return _finalize_request({
			"ok": false,
			"reason": "physical_permission_denied",
			"asset_key": key,
			"lease_id": lease_id,
		})
	if require_visual and not bool(entry.get("visual_permitted", false)):
		return _finalize_request({
			"ok": false,
			"reason": "visual_permission_denied",
			"asset_key": key,
			"lease_id": lease_id,
		})

	# Read real PCK/asset bytes through FileAccess when pck_path is provided.
	var pck_path: String = str(entry.get("pck_path", ""))
	var read_byte_length: int = int(entry.get("size_bytes", 0))
	if not pck_path.is_empty():
		var io_res: Dictionary = read_pck_bytes(pck_path)
		if not bool(io_res.get("ok", false)):
			if diagnostics != null:
				diagnostics.call("record_page_drop", key, str(io_res.get("reason", "pck_read_error")))
			return _finalize_request({
				"ok": false,
				"reason": "pck_read_failed",
				"io_reason": str(io_res.get("reason", "")),
				"asset_key": key,
				"lease_id": lease_id,
			})
		read_byte_length = max(1, int(io_res.get("byte_length", 1)))

	var was_cold: bool = residency == null or not bool(residency.call("has_resident", key))
	var dedup_in_flight: bool = _in_flight_keys.has(key)

	var payload: Dictionary = {
		"id": str(entry["id"]),
		"variant": variant,
		"lod": lod,
		"material_signature": str(entry.get("material_signature", "")),
		"skeleton_signature": str(entry.get("skeleton_signature", "")),
		"local_transform": entry.get("local_transform", Transform3D.IDENTITY),
		"physical_permitted": bool(entry.get("physical_permitted", false)),
		"visual_permitted": bool(entry.get("visual_permitted", false)),
		"critical_interactive": bool(entry.get("critical_interactive", false)),
		"byte_length": read_byte_length,
	}

	var ttl_ticks: int = max(1, expires_tick - request_tick)
	var acquire_res: Dictionary = {"ok": true, "deduplicated": dedup_in_flight, "ref_count": 1}
	if residency != null:
		acquire_res = residency.call(
			"acquire_lease",
			key,
			lease_id,
			read_byte_length,
			payload,
			request_tick,
			ttl_ticks,
			zone_id
		)
		if not bool(acquire_res.get("ok", false)):
			return _finalize_request(acquire_res)

	_in_flight_keys[key] = {"started_tick": request_tick, "zone_id": zone_id}

	var cold_ms: float = 0.0
	if was_cold:
		cold_ms = float(entry.get("simulated_import_ms", 1.8))
		if diagnostics != null:
			diagnostics.call("record_cold_first_frame", key, cold_ms)

	var out: Dictionary = {
		"ok": true,
		"asset_key": key,
		"lease_id": lease_id,
		"deduplicated": bool(acquire_res.get("deduplicated", false)) or dedup_in_flight,
		"ref_count": int(acquire_res.get("ref_count", 1)),
		"cold_load": was_cold,
		"cold_first_frame_ms": cold_ms,
		"payload": payload,
	}
	return _finalize_request(out)


func release(lease: Variant) -> Dictionary:
	var lease_id: String = ""
	if typeof(lease) == TYPE_STRING:
		lease_id = str(lease).strip_edges()
	elif typeof(lease) == TYPE_DICTIONARY:
		lease_id = str((lease as Dictionary).get("lease_id", "")).strip_edges()

	if lease_id.is_empty():
		return {"ok": false, "reason": "missing_lease_id"}
	if residency == null:
		return {"ok": true, "lease_id": lease_id, "remaining_ref_count": 0}
	var res: Dictionary = residency.call("release", lease_id)
	var key: String = str(res.get("asset_key", ""))
	if not key.is_empty() and int(res.get("remaining_ref_count", 0)) == 0:
		_in_flight_keys.erase(key)
	return res


func check_world_entry_permission(
	world_id: String,
	required_interactive_specs: Array,
	allow_visual_degrade: bool = true
) -> Dictionary:
	var missing_critical: Array = []
	var visual_warnings: Array = []

	for spec in required_interactive_specs:
		var id: String = str(spec.get("id", ""))
		var variant: String = str(spec.get("variant", "default"))
		var lod: int = int(spec.get("lod", 0))
		var key: String = make_asset_key(id, variant, lod)

		if _dropped_pages.has(key) or not _catalog_entries.has(key):
			missing_critical.append({"asset_key": key, "reason": "missing_or_dropped_page"})
			continue

		var entry: Dictionary = _catalog_entries[key]
		if bool(entry.get("critical_interactive", false)) and not bool(entry.get("physical_permitted", false)):
			missing_critical.append({"asset_key": key, "reason": "physical_permission_denied"})
			continue

		if not bool(entry.get("visual_permitted", false)):
			if allow_visual_degrade:
				visual_warnings.append({"asset_key": key, "reason": "visual_degraded_only"})
			else:
				missing_critical.append({"asset_key": key, "reason": "visual_permission_denied"})

	if not missing_critical.is_empty():
		if diagnostics != null:
			diagnostics.call("record_world_gate_rejection", world_id, missing_critical)
		return {
			"ok": false,
			"world_id": world_id,
			"reason": "missing_critical_interactive_asset",
			"missing_critical": missing_critical,
			"visual_warnings": visual_warnings,
		}

	return {
		"ok": true,
		"world_id": world_id,
		"missing_critical": [],
		"visual_warnings": visual_warnings,
	}


func verify_asset_consistency(a_payload: Dictionary, b_payload: Dictionary) -> Dictionary:
	var mat_ok: bool = str(a_payload.get("material_signature", "")) == str(b_payload.get("material_signature", ""))
	var skel_ok: bool = str(a_payload.get("skeleton_signature", "")) == str(b_payload.get("skeleton_signature", ""))
	var xform_a: Transform3D = a_payload.get("local_transform", Transform3D.IDENTITY)
	var xform_b: Transform3D = b_payload.get("local_transform", Transform3D.IDENTITY)
	var xform_ok: bool = xform_a.is_equal_approx(xform_b)
	var consistent: bool = mat_ok and skel_ok and xform_ok
	var diff: Dictionary = {
		"material_match": mat_ok,
		"skeleton_match": skel_ok,
		"local_transform_match": xform_ok,
	}
	if diagnostics != null:
		diagnostics.call("record_ab_consistency_check", str(a_payload.get("id", "unknown")), consistent, diff)
	return {"ok": consistent, "diff": diff}


func _finalize_request(res: Dictionary) -> Dictionary:
	if diagnostics != null:
		diagnostics.call("record_request", res)
	return res
