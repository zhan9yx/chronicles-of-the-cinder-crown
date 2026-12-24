class_name TileJobDispatcher
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 2/8: Asynchronous tile build job queue, stale-revision
## cancellation, dispatch throttling, and Rust `chunk_jobs_node.rs` bridge seam.
##
## Migrates from seed_terrain_streamer.gd:
## - _stream_relief_around_core enqueue/poll loops, _begin_v5_staging_tile,
##   _purge_stale_v5_staging_jobs, _prune_distant_v5_staging_jobs.

var _pending_queue: Array[Dictionary] = []
var _in_flight: Dictionary = {} # tile_key -> Dictionary(job_spec)
var _completed_count: int = 0
var _discarded_count: int = 0
var _next_job_id: int = 1
var _max_dispatch_per_tick: int = 16


func get_service_id() -> StringName:
	return &"tile_job_dispatcher"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.jobs.pending",
		"terrain.jobs.in_flight",
		"terrain.jobs.completed_count",
		"terrain.jobs.discarded_count",
	])


func enqueue_requests(requests: Array[Dictionary], edit_revision: int) -> int:
	var enqueued: int = 0
	for req: Dictionary in requests:
		var key: String = str(req.get("key", ""))
		if key.is_empty():
			continue
		if _in_flight.has(key):
			var existing: Dictionary = _in_flight[key] as Dictionary
			if int(existing.get("edit_revision", -1)) == edit_revision and int(existing.get("lod", -1)) == int(req.get("lod", 0)):
				continue
		if _has_pending_match(key, int(req.get("lod", 0)), edit_revision):
			continue
		var job: Dictionary = {
			"job_id": _next_job_id,
			"key": key,
			"tx": int(req.get("tx", 0)),
			"tz": int(req.get("tz", 0)),
			"lod": int(req.get("lod", 0)),
			"needs_collision": bool(req.get("needs_collision", false)),
			"edit_revision": edit_revision,
		}
		_next_job_id += 1
		_pending_queue.append(job)
		enqueued += 1
	return enqueued


func cancel_stale_jobs(current_revision: int) -> int:
	var cancelled: int = 0
	var kept_pending: Array[Dictionary] = []
	for job: Dictionary in _pending_queue:
		if int(job.get("edit_revision", -1)) != current_revision:
			cancelled += 1
		else:
			kept_pending.append(job)
	_pending_queue = kept_pending

	for key_v: Variant in _in_flight.keys():
		var key: String = str(key_v)
		var job: Dictionary = _in_flight[key] as Dictionary
		if int(job.get("edit_revision", -1)) != current_revision:
			_in_flight.erase(key)
			cancelled += 1

	_discarded_count += cancelled
	return cancelled


func dispatch_batch(max_jobs: int = -1) -> int:
	var limit: int = max_jobs if max_jobs > 0 else _max_dispatch_per_tick
	var dispatched: int = 0
	while dispatched < limit and not _pending_queue.is_empty():
		var job: Dictionary = _pending_queue.pop_front() as Dictionary
		var key: String = str(job["key"])
		_in_flight[key] = job
		dispatched += 1
	return dispatched


func poll_completed_packets(max_packets: int = 8) -> Array[Dictionary]:
	# In M2-11 this polls Rust ChunkJobsNode; in pure contract mode it completes
	# in-flight jobs deterministically sorted by job_id.
	var ready: Array[Dictionary] = []
	var jobs: Array[Dictionary] = []
	for key_v: Variant in _in_flight.keys():
		jobs.append(_in_flight[str(key_v)] as Dictionary)
	jobs.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return int(a["job_id"]) < int(b["job_id"])
	)
	var limit: int = mini(maxi(0, max_packets), jobs.size())
	for i: int in range(limit):
		var job: Dictionary = jobs[i]
		var key: String = str(job["key"])
		_in_flight.erase(key)
		_completed_count += 1
		var lod: int = int(job["lod"])
		var tri_estimate: int = 2048 if lod == 0 else (512 if lod == 1 else 128)
		ready.append({
			"job_id": int(job["job_id"]),
			"key": key,
			"tx": int(job["tx"]),
			"tz": int(job["tz"]),
			"lod": lod,
			"needs_collision": bool(job["needs_collision"]),
			"edit_revision": int(job["edit_revision"]),
			"triangle_count": tri_estimate,
		})
	return ready


func get_pending_count() -> int:
	return _pending_queue.size()


func get_in_flight_count() -> int:
	return _in_flight.size()


func get_completed_count() -> int:
	return _completed_count


func get_discarded_count() -> int:
	return _discarded_count


func _has_pending_match(key: String, lod: int, edit_revision: int) -> bool:
	for job: Dictionary in _pending_queue:
		if str(job.get("key", "")) == key and int(job.get("lod", -1)) == lod and int(job.get("edit_revision", -1)) == edit_revision:
			return true
	return false


func _on_configure(context: TerrainServiceContext) -> Error:
	_pending_queue.clear()
	_in_flight.clear()
	_completed_count = 0
	_discarded_count = 0
	_next_job_id = 1
	_max_dispatch_per_tick = maxi(1, context.max_dispatch_per_tick)
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"pending_queue": _pending_queue.duplicate(true),
		"in_flight": _in_flight.duplicate(true),
		"completed_count": _completed_count,
		"discarded_count": _discarded_count,
		"next_job_id": _next_job_id,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_pending_queue.clear()
	for job_v: Variant in (data.get("pending_queue", []) as Array):
		if job_v is Dictionary:
			_pending_queue.append((job_v as Dictionary).duplicate(true))
	_in_flight = (data.get("in_flight", {}) as Dictionary).duplicate(true)
	_completed_count = maxi(0, int(data.get("completed_count", 0)))
	_discarded_count = maxi(0, int(data.get("discarded_count", 0)))
	_next_job_id = maxi(1, int(data.get("next_job_id", 1)))
	return OK


func _on_shutdown() -> void:
	_pending_queue.clear()
	_in_flight.clear()
