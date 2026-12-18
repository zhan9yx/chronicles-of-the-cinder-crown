class_name AssetResidency
extends Node

## Asset residency cache, reference counting, lease tracking, LRU VRAM budget
## eviction, and main-thread frame-sliced upload scheduler (Blueprint §3.5 404B).

var vram_budget_bytes: int = 134217728 # 128 MiB default desktop baseline
var upload_budget_per_frame_bytes: int = 8388608 # 8 MiB per frame slice

var _residents: Dictionary = {} # asset_key -> Dictionary
var _leases: Dictionary = {} # lease_id -> Dictionary
var _upload_queue: Array = [] # Array of Dictionary
var _current_bytes: int = 0
var _peak_bytes: int = 0
var _eviction_count: int = 0
var _expired_reaped_count: int = 0
var _lru_clock: int = 0


func configure_budget(budget_bytes: int, per_frame_upload_bytes: int = 8388608) -> void:
	vram_budget_bytes = max(1, budget_bytes)
	upload_budget_per_frame_bytes = max(1, per_frame_upload_bytes)


func has_resident(asset_key: String) -> bool:
	return _residents.has(asset_key)


func get_resident(asset_key: String) -> Dictionary:
	if not _residents.has(asset_key):
		return {}
	return (_residents[asset_key] as Dictionary).duplicate(true)


func is_lease_active(lease_id: String, current_tick: int) -> bool:
	if not _leases.has(lease_id):
		return false
	var rec: Dictionary = _leases[lease_id]
	if bool(rec.get("released", false)):
		return false
	return current_tick <= int(rec.get("expires_tick", -1))


func acquire_lease(
	asset_key: String,
	lease_id: String,
	size_bytes: int,
	payload: Dictionary,
	current_tick: int,
	ttl_ticks: int = 600,
	zone_id: String = "default"
) -> Dictionary:
	if asset_key.is_empty() or lease_id.is_empty():
		return {"ok": false, "reason": "invalid_lease_arguments"}
	if ttl_ticks <= 0:
		return {"ok": false, "reason": "expired_lease"}

	reap_expired_leases(current_tick)

	var deduplicated: bool = false
	_lru_clock += 1

	if _residents.has(asset_key):
		var existing: Dictionary = _residents[asset_key]
		existing["ref_count"] = int(existing["ref_count"]) + 1
		existing["last_used_seq"] = _lru_clock
		existing["zone_id"] = zone_id
		deduplicated = true
	else:
		var clamped_size: int = max(0, size_bytes)
		_residents[asset_key] = {
			"asset_key": asset_key,
			"size_bytes": clamped_size,
			"ref_count": 1,
			"last_used_seq": _lru_clock,
			"zone_id": zone_id,
			"uploaded": false,
			"payload": payload.duplicate(true),
		}
		_current_bytes += clamped_size
		if _current_bytes > _peak_bytes:
			_peak_bytes = _current_bytes
		queue_upload(asset_key, clamped_size, payload)

	var expires_tick: int = current_tick + ttl_ticks
	_leases[lease_id] = {
		"lease_id": lease_id,
		"asset_key": asset_key,
		"zone_id": zone_id,
		"issued_tick": current_tick,
		"expires_tick": expires_tick,
		"released": false,
	}

	var evicted: Array = evict_lru_to_budget()
	return {
		"ok": true,
		"lease_id": lease_id,
		"asset_key": asset_key,
		"deduplicated": deduplicated,
		"ref_count": int(_residents[asset_key]["ref_count"]),
		"expires_tick": expires_tick,
		"evicted_keys": evicted,
	}


func release(lease_id: String) -> Dictionary:
	if lease_id.is_empty() or not _leases.has(lease_id):
		return {"ok": false, "reason": "unknown_lease", "lease_id": lease_id}

	var rec: Dictionary = _leases[lease_id]
	if bool(rec.get("released", false)):
		return {"ok": true, "already_released": true, "lease_id": lease_id}

	rec["released"] = true
	var asset_key: String = str(rec.get("asset_key", ""))
	var remaining_refs: int = 0
	if _residents.has(asset_key):
		var res_entry: Dictionary = _residents[asset_key]
		res_entry["ref_count"] = max(0, int(res_entry["ref_count"]) - 1)
		remaining_refs = int(res_entry["ref_count"])

	var evicted: Array = evict_lru_to_budget()
	return {
		"ok": true,
		"already_released": false,
		"lease_id": lease_id,
		"asset_key": asset_key,
		"remaining_ref_count": remaining_refs,
		"evicted_keys": evicted,
	}


func reap_expired_leases(current_tick: int) -> int:
	var reaped: int = 0
	for lid in _leases.keys():
		var rec: Dictionary = _leases[lid]
		if bool(rec.get("released", false)):
			continue
		if current_tick > int(rec.get("expires_tick", -1)):
			rec["released"] = true
			var asset_key: String = str(rec.get("asset_key", ""))
			if _residents.has(asset_key):
				var res_entry: Dictionary = _residents[asset_key]
				res_entry["ref_count"] = max(0, int(res_entry["ref_count"]) - 1)
			reaped += 1
			_expired_reaped_count += 1
	if reaped > 0:
		evict_lru_to_budget()
	return reaped


func evict_lru_to_budget() -> Array:
	var evicted: Array = []
	while _current_bytes > vram_budget_bytes:
		var victim_key: String = ""
		var oldest_seq: int = 9223372036854775807
		for key in _residents.keys():
			var entry: Dictionary = _residents[key]
			if int(entry.get("ref_count", 0)) > 0:
				continue
			var seq: int = int(entry.get("last_used_seq", 0))
			if seq < oldest_seq:
				oldest_seq = seq
				victim_key = str(key)
		if victim_key.is_empty():
			break
		var victim: Dictionary = _residents[victim_key]
		_current_bytes = max(0, _current_bytes - int(victim.get("size_bytes", 0)))
		_residents.erase(victim_key)
		_eviction_count += 1
		evicted.append(victim_key)
	return evicted


func queue_upload(asset_key: String, size_bytes: int, payload: Dictionary) -> void:
	for item in _upload_queue:
		if str(item.get("asset_key", "")) == asset_key:
			return
	_upload_queue.append({
		"asset_key": asset_key,
		"size_bytes": max(0, size_bytes),
		"uploaded_bytes": 0,
		"payload_keys": payload.keys(),
	})


func step_frame_upload(current_tick: int) -> Dictionary:
	reap_expired_leases(current_tick)
	var budget_left: int = upload_budget_per_frame_bytes
	var uploaded_this_frame: int = 0
	var completed_keys: Array = []

	while not _upload_queue.is_empty() and budget_left > 0:
		var job: Dictionary = _upload_queue[0]
		var remaining: int = int(job["size_bytes"]) - int(job["uploaded_bytes"])
		if remaining <= budget_left:
			job["uploaded_bytes"] = int(job["size_bytes"])
			budget_left -= remaining
			uploaded_this_frame += remaining
			var key: String = str(job["asset_key"])
			if _residents.has(key):
				_residents[key]["uploaded"] = true
			completed_keys.append(key)
			_upload_queue.remove_at(0)
		else:
			job["uploaded_bytes"] = int(job["uploaded_bytes"]) + budget_left
			uploaded_this_frame += budget_left
			budget_left = 0

	return {
		"tick": current_tick,
		"uploaded_bytes": uploaded_this_frame,
		"completed_keys": completed_keys,
		"pending_jobs": _upload_queue.size(),
	}


func get_residency_watermark() -> Dictionary:
	var active_leases: int = 0
	for lid in _leases.keys():
		if not bool(_leases[lid].get("released", false)):
			active_leases += 1
	return {
		"current_bytes": _current_bytes,
		"peak_bytes": _peak_bytes,
		"budget_bytes": vram_budget_bytes,
		"utilization_ratio": float(_current_bytes) / float(max(1, vram_budget_bytes)),
		"resident_count": _residents.size(),
		"pending_upload_count": _upload_queue.size(),
		"eviction_count": _eviction_count,
		"expired_leases_reaped": _expired_reaped_count,
		"active_lease_count": active_leases,
	}
