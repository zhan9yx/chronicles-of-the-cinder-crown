class_name WorldServiceRegistry
extends RefCounted

const WorldContext = preload("res://scripts/world_services/world_context.gd")
const WorldServiceBase = preload("res://scripts/world_services/world_service_base.gd")

## Deterministic world service lifecycle orchestrator (Astra Blueprint Section 8).
##
## Enforces:
## 1. Canonical deterministic initialization & tick order (topologically validated).
## 2. Strict reverse-order shutdown with zero orphan leaks.
## 3. Single mutable state owner invariant across services AND transitional legacy
##    monolith state claims (Rule 6: old and new never own duplicate mutable state).
## 4. Schema-versioned state capture/restore round-trip with canonical SHA-256 digest.

const REGISTRY_SCHEMA_VERSION: int = 1

const CANONICAL_BOOT_ORDER: Array[StringName] = [
	&"world_bootstrap",
	&"world_clock",
	&"world_streaming",
	&"world_character",
	&"world_society",
	&"world_quest",
	&"world_combat",
	&"world_interaction",
	&"world_save",
	&"world_presentation",
	&"world_diagnostics",
]

var _services_by_id: Dictionary = {}       # StringName -> WorldServiceBase
var _ordered_services: Array[WorldServiceBase] = []
var _state_owners: Dictionary = {}         # String(state_key) -> StringName(owner_id)
var _legacy_claims: Dictionary = {}        # String(legacy_owner) -> PackedStringArray
var _context: WorldContext = null
var _last_tick: int = -1
var _configured: bool = false
var _activated: bool = false
var _last_error: String = ""


func get_last_error() -> String:
	return _last_error


func get_last_tick() -> int:
	return _last_tick


func is_configured() -> bool:
	return _configured


func is_activated() -> bool:
	return _activated


func register_service(service: WorldServiceBase) -> Error:
	_last_error = ""
	if service == null:
		_last_error = "cannot register null world service"
		return ERR_INVALID_PARAMETER
	if _configured or _activated:
		_last_error = "cannot register services after configure_all"
		return ERR_ALREADY_IN_USE
	var sid: StringName = service.get_service_id()
	if sid == &"":
		_last_error = "service_id must not be empty"
		return ERR_INVALID_PARAMETER
	if _services_by_id.has(sid):
		_last_error = "duplicate service_id: %s" % String(sid)
		return ERR_ALREADY_EXISTS

	var keys: PackedStringArray = service.get_state_owner_keys()
	var seen_local: Dictionary = {}
	for key: String in keys:
		var clean_key: String = key.strip_edges()
		if clean_key.is_empty():
			_last_error = "service %s declared empty state owner key" % String(sid)
			return ERR_INVALID_PARAMETER
		if seen_local.has(clean_key):
			_last_error = "service %s declared duplicate local state key: %s" % [String(sid), clean_key]
			return ERR_ALREADY_IN_USE
		seen_local[clean_key] = true
		if _state_owners.has(clean_key):
			_last_error = "duplicate mutable state owner for '%s': existing=%s rejected=%s" % [
				clean_key,
				String(_state_owners[clean_key]),
				String(sid),
			]
			return ERR_ALREADY_IN_USE

	_services_by_id[sid] = service
	for key: String in seen_local.keys():
		_state_owners[key] = sid
	return OK


func claim_legacy_state_keys(legacy_owner: String, keys: PackedStringArray) -> Error:
	_last_error = ""
	var owner_name: String = legacy_owner.strip_edges()
	if owner_name.is_empty():
		_last_error = "legacy_owner must not be empty"
		return ERR_INVALID_PARAMETER
	var owner_sn := StringName("legacy:%s" % owner_name)
	var clean_keys: PackedStringArray = PackedStringArray()
	for key: String in keys:
		var k: String = key.strip_edges()
		if k.is_empty():
			continue
		if _state_owners.has(k) and _state_owners[k] != owner_sn:
			_last_error = "legacy claim conflict for '%s': owned by %s" % [k, String(_state_owners[k])]
			return ERR_ALREADY_IN_USE
		clean_keys.append(k)
	var existing: PackedStringArray = _legacy_claims.get(owner_name, PackedStringArray()) as PackedStringArray
	for k: String in clean_keys:
		_state_owners[k] = owner_sn
		if not existing.has(k):
			existing.append(k)
	_legacy_claims[owner_name] = existing
	return OK


func release_legacy_state_keys(legacy_owner: String) -> void:
	var owner_name: String = legacy_owner.strip_edges()
	if not _legacy_claims.has(owner_name):
		return
	var owner_sn := StringName("legacy:%s" % owner_name)
	var claimed: PackedStringArray = _legacy_claims[owner_name] as PackedStringArray
	for k: String in claimed:
		if _state_owners.get(k, &"") == owner_sn:
			_state_owners.erase(k)
	_legacy_claims.erase(owner_name)


func get_service(service_id: StringName) -> WorldServiceBase:
	return _services_by_id.get(service_id, null) as WorldServiceBase


func has_service(service_id: StringName) -> bool:
	return _services_by_id.has(service_id)


func get_service_count() -> int:
	return _services_by_id.size()


func get_state_owner(state_key: String) -> StringName:
	return _state_owners.get(state_key, &"") as StringName


func get_all_state_owners() -> Dictionary:
	var out: Dictionary = {}
	var sorted_keys: Array = _state_owners.keys()
	sorted_keys.sort()
	for k_v: Variant in sorted_keys:
		var k: String = str(k_v)
		out[k] = String(_state_owners[k])
	return out


func resolve_deterministic_order() -> Array[WorldServiceBase]:
	_last_error = ""
	var ordered: Array[WorldServiceBase] = []
	var placed: Dictionary = {}

	# Canonical order first for known core services.
	for cid: StringName in CANONICAL_BOOT_ORDER:
		if _services_by_id.has(cid):
			ordered.append(_services_by_id[cid] as WorldServiceBase)
			placed[cid] = true

	# Any additional custom/extension services sorted lexicographically by service_id.
	var extra_ids: Array[String] = []
	for sid_v: Variant in _services_by_id.keys():
		var sid: StringName = sid_v as StringName
		if not placed.has(sid):
			extra_ids.append(String(sid))
	extra_ids.sort()
	for sid_str: String in extra_ids:
		var sid := StringName(sid_str)
		ordered.append(_services_by_id[sid] as WorldServiceBase)
		placed[sid] = true

	# Validate that every declared dependency exists and precedes its dependent.
	var rank: Dictionary = {}
	for i: int in range(ordered.size()):
		rank[ordered[i].get_service_id()] = i

	for svc: WorldServiceBase in ordered:
		var sid: StringName = svc.get_service_id()
		var my_rank: int = int(rank[sid])
		for dep: StringName in svc.get_dependencies():
			if not rank.has(dep):
				_last_error = "service '%s' missing required dependency '%s'" % [String(sid), String(dep)]
				return []
			if int(rank[dep]) >= my_rank:
				_last_error = "dependency order violation: '%s' requires '%s' earlier in boot order" % [
					String(sid),
					String(dep),
				]
				return []
	return ordered


func get_ordered_service_ids() -> PackedStringArray:
	var out: PackedStringArray = PackedStringArray()
	var list: Array[WorldServiceBase] = []
	if not _ordered_services.is_empty():
		list.assign(_ordered_services)
	else:
		list.assign(resolve_deterministic_order())
	for svc: WorldServiceBase in list:
		out.append(String(svc.get_service_id()))
	return out


func configure_all(context: WorldContext) -> Error:
	_last_error = ""
	if context == null:
		_last_error = "configure_all requires a non-null WorldContext"
		return ERR_INVALID_PARAMETER
	var resolved: Array[WorldServiceBase] = resolve_deterministic_order()
	if resolved.is_empty() and not _services_by_id.is_empty():
		return ERR_UNCONFIGURED

	_context = context
	_context.bind_service_lookup(Callable(self, "get_service"))
	_ordered_services = resolved
	_last_tick = -1

	var configured_so_far: Array[WorldServiceBase] = []
	for svc: WorldServiceBase in _ordered_services:
		var err: Error = svc.configure(_context)
		if err != OK:
			_last_error = "configure failed for '%s': err=%d" % [String(svc.get_service_id()), err]
			for i: int in range(configured_so_far.size() - 1, -1, -1):
				configured_so_far[i].shutdown()
			_ordered_services.clear()
			_context = null
			_configured = false
			return err
		configured_so_far.append(svc)

	_configured = true
	return OK


func activate_all() -> Error:
	_last_error = ""
	if not _configured:
		_last_error = "activate_all called before configure_all"
		return ERR_UNCONFIGURED
	for svc: WorldServiceBase in _ordered_services:
		var err: Error = svc.activate()
		if err != OK:
			_last_error = "activate failed for '%s': err=%d" % [String(svc.get_service_id()), err]
			shutdown_all()
			return err
	_activated = true
	return OK


func tick_simulation_all(tick: int) -> Error:
	_last_error = ""
	if not _activated:
		_last_error = "tick_simulation_all called while registry is not active"
		return ERR_UNCONFIGURED
	if tick < _last_tick:
		_last_error = "non-monotonic simulation tick: %d < %d" % [tick, _last_tick]
		return ERR_INVALID_PARAMETER
	_last_tick = tick
	for svc: WorldServiceBase in _ordered_services:
		svc.tick_simulation(tick)
	return OK


func present_all(delta: float) -> void:
	if not _activated:
		return
	var safe_delta: float = maxf(delta, 0.0)
	for svc: WorldServiceBase in _ordered_services:
		svc.present(safe_delta)


func capture_all_state() -> Dictionary:
	var service_order: Array[String] = []
	var service_states: Dictionary = {}
	for svc: WorldServiceBase in _ordered_services:
		var sid_str: String = String(svc.get_service_id())
		service_order.append(sid_str)
		service_states[sid_str] = svc.capture_state()

	var body: Dictionary = {
		"registry_schema_version": REGISTRY_SCHEMA_VERSION,
		"last_tick": _last_tick,
		"world_seed": _context.world_seed if _context != null else 0,
		"generator_version": _context.generator_version if _context != null else 5,
		"service_order": service_order,
		"services": service_states,
	}
	var canonical_body: Variant = canonicalize_variant(body)
	var envelope: Dictionary = canonical_body as Dictionary
	envelope["state_digest_sha256"] = compute_digest_sha256(canonical_body)
	return envelope


func restore_all_state(envelope: Dictionary) -> Error:
	_last_error = ""
	if not _configured:
		_last_error = "restore_all_state requires configured registry"
		return ERR_UNCONFIGURED
	if envelope.is_empty():
		_last_error = "empty state envelope"
		return ERR_INVALID_DATA
	if int(envelope.get("registry_schema_version", -1)) != REGISTRY_SCHEMA_VERSION:
		_last_error = "unsupported registry_schema_version: %s (expected %d)" % [
			str(envelope.get("registry_schema_version", "missing")),
			REGISTRY_SCHEMA_VERSION,
		]
		return ERR_FILE_UNRECOGNIZED

	if envelope.has("state_digest_sha256"):
		var claimed_digest: String = str(envelope.get("state_digest_sha256", ""))
		var body_for_hash: Dictionary = envelope.duplicate(true)
		body_for_hash.erase("state_digest_sha256")
		var computed_digest: String = compute_digest_sha256(body_for_hash)
		if claimed_digest != computed_digest:
			_last_error = "state digest mismatch: claimed=%s computed=%s" % [claimed_digest, computed_digest]
			return ERR_FILE_CORRUPT

	if not (envelope.get("services", null) is Dictionary):
		_last_error = "missing services dictionary in state envelope"
		return ERR_INVALID_DATA
	var services_map: Dictionary = envelope["services"] as Dictionary

	# Pre-validate every registered service envelope before mutating any state.
	for svc: WorldServiceBase in _ordered_services:
		var sid_str: String = String(svc.get_service_id())
		if not services_map.has(sid_str) or not (services_map[sid_str] is Dictionary):
			_last_error = "missing state payload for service '%s'" % sid_str
			return ERR_INVALID_DATA
		var verr: Error = svc.validate_state_envelope(services_map[sid_str] as Dictionary)
		if verr != OK:
			_last_error = "schema validation failed for service '%s': err=%d" % [sid_str, verr]
			return verr

	# Restore in deterministic forward order.
	for svc: WorldServiceBase in _ordered_services:
		var sid_str: String = String(svc.get_service_id())
		var err: Error = svc.restore_state(services_map[sid_str] as Dictionary)
		if err != OK:
			_last_error = "restore_state failed for service '%s': err=%d" % [sid_str, err]
			return err

	_last_tick = int(envelope.get("last_tick", -1))
	return OK


func shutdown_all() -> void:
	for i: int in range(_ordered_services.size() - 1, -1, -1):
		var svc: WorldServiceBase = _ordered_services[i]
		if svc != null:
			svc.shutdown()
	if _context != null:
		_context.reset_event_bus()
		_context.bind_service_lookup(Callable())
	_activated = false
	_configured = false
	_ordered_services.clear()
	_context = null


func collect_diagnostics() -> Dictionary:
	var svc_reports: Dictionary = {}
	for svc: WorldServiceBase in _ordered_services:
		svc_reports[String(svc.get_service_id())] = svc.get_diagnostics_snapshot()
	return {
		"registry_schema_version": REGISTRY_SCHEMA_VERSION,
		"configured": _configured,
		"activated": _activated,
		"last_tick": _last_tick,
		"service_count": _services_by_id.size(),
		"state_owner_count": _state_owners.size(),
		"services": svc_reports,
	}


static func canonicalize_variant(v: Variant) -> Variant:
	if v is Dictionary:
		var d: Dictionary = v as Dictionary
		var keys: Array = d.keys()
		keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
		var out: Dictionary = {}
		for k: Variant in keys:
			out[str(k)] = canonicalize_variant(d[k])
		return out
	if v is Array:
		var arr: Array = v as Array
		var out_arr: Array = []
		for item: Variant in arr:
			out_arr.append(canonicalize_variant(item))
		return out_arr
	if v is PackedStringArray:
		var out_s: Array = []
		for s: String in (v as PackedStringArray):
			out_s.append(s)
		return out_s
	if v is Vector2i:
		var v2i: Vector2i = v as Vector2i
		return [v2i.x, v2i.y]
	if v is Vector3:
		var v3: Vector3 = v as Vector3
		return [snappedf(v3.x, 0.0001), snappedf(v3.y, 0.0001), snappedf(v3.z, 0.0001)]
	return v


static func compute_digest_sha256(payload: Variant) -> String:
	var canonical: Variant = canonicalize_variant(payload)
	var text: String = JSON.stringify(canonical)
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(text.to_utf8_buffer())
	return ctx.finish().hex_encode()
