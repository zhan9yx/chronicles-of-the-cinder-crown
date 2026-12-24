class_name TileJobDispatcher
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 2/8: Asynchronous tile build job queue, stale-revision
## cancellation, dispatch throttling, and the Rust `SeedChunkJobsNode` bridge.
##
## Migrates from seed_terrain_streamer.gd:
## - _stream_relief_around_core enqueue/poll loops, _pick_best_v5_staging_key,
##   _purge_stale_v5_staging_jobs, _prune_distant_v5_staging_jobs, and the budgeted
##   legacy chunk build queue (`pump_legacy_streaming`).
##
## With `context.chunk_jobs_node` bound to a `SeedChunkJobsNode`, dispatched jobs are
## built off the main thread by the Rust worker pool and pass the Rust safe-commit
## guard before they surface as packets; otherwise jobs complete in deterministic
## contract mode (sorted by job id).

var _pending_queue: Array[Dictionary] = []
var _in_flight: Dictionary = {} # tile_key -> Dictionary(job_spec)
var _completed_count: int = 0
var _discarded_count: int = 0
var _next_job_id: int = 1
var _max_dispatch_per_tick: int = 16
var _rust_jobs: Node = null
var _rust_job_keys: Dictionary = {} # rust job id -> tile_key
var _deferred_builds: Dictionary = {} # legacy chunk key -> {key, cx, cz, priority, d2}


func get_service_id() -> StringName:
	return &"tile_job_dispatcher"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.jobs.pending",
		"terrain.jobs.in_flight",
		"terrain.jobs.completed_count",
		"terrain.jobs.discarded_count",
	])


func is_rust_bridge_active() -> bool:
	return _rust_jobs != null and is_instance_valid(_rust_jobs)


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
			"ring": int(req.get("ring", 2)),
			"dist_sq": int(req.get("dist_sq", 0)),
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
			_cancel_rust_job(job)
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
		if is_rust_bridge_active():
			var spec: Variant = JSON.parse_string(str(_rust_jobs.call(
				"enqueue_ring_job", int(job["tx"]), int(job["tz"]), int(job.get("ring", 2)), int(job.get("dist_sq", 0)), int(job["lod"])
			)))
			var rust_id: int = int((spec as Dictionary).get("job_id", 0)) if spec is Dictionary else 0
			if rust_id > 0:
				job["rust_job_id"] = rust_id
				_rust_job_keys[rust_id] = key
		_in_flight[key] = job
		dispatched += 1
	if dispatched > 0 and is_rust_bridge_active():
		_rust_jobs.call("dispatch_background", dispatched)
	return dispatched


func poll_completed_packets(max_packets: int = 8) -> Array[Dictionary]:
	if is_rust_bridge_active():
		return _poll_rust_packets(max_packets)
	# Contract mode completes in-flight jobs deterministically sorted by job_id.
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
		ready.append(_packet_for(job, tri_estimate))
	return ready


func get_pending_count() -> int:
	return _pending_queue.size()


func get_in_flight_count() -> int:
	return _in_flight.size()


func get_completed_count() -> int:
	return _completed_count


func get_discarded_count() -> int:
	return _discarded_count


# ------------------------------------------------------------------------------
# Budgeted legacy chunk build queue (SeedTerrainStreamer.pump_legacy_streaming)
# ------------------------------------------------------------------------------

func defer_legacy_build(key: String, cx: int, cz: int, priority: int, d2: int) -> void:
	_deferred_builds[key] = {"key": key, "cx": cx, "cz": cz, "priority": priority, "d2": d2}


func has_deferred_build(key: String) -> bool:
	return _deferred_builds.has(key)


func get_deferred_count() -> int:
	return _deferred_builds.size()


func count_deferred_at_most(max_priority: int) -> int:
	var n: int = 0
	for rec_v: Variant in _deferred_builds.values():
		if int((rec_v as Dictionary)["priority"]) <= max_priority:
			n += 1
	return n


## Removes and returns the next deferred build by (priority ring, distance, key).
func take_next_deferred_build() -> Dictionary:
	var best: Dictionary = {}
	for rec_v: Variant in _deferred_builds.values():
		var rec: Dictionary = rec_v as Dictionary
		if best.is_empty() or _deferred_before(rec, best):
			best = rec
	if not best.is_empty():
		_deferred_builds.erase(str(best["key"]))
	return best


func drop_deferred_outside(center: Vector2i, max_r_sq: int) -> int:
	var drop: Array[String] = []
	for rec_v: Variant in _deferred_builds.values():
		var rec: Dictionary = rec_v as Dictionary
		var dx: int = int(rec["cx"]) - center.x
		var dz: int = int(rec["cz"]) - center.y
		if dx * dx + dz * dz > max_r_sq:
			drop.append(str(rec["key"]))
	for key: String in drop:
		_deferred_builds.erase(key)
	_discarded_count += drop.size()
	return drop.size()


func clear_deferred_builds() -> void:
	_deferred_builds.clear()


## Nearest staging job to the focus; urgent jobs first, ties broken by key.
static func pick_best_staging_key(staging_tiles: Dictionary, focus_tile: Vector2i) -> String:
	var best_k: String = ""
	var best_score: float = INF
	for k_v: Variant in staging_tiles.keys():
		var k: String = str(k_v)
		var job: Dictionary = staging_tiles[k] as Dictionary
		var dx: float = float(int(job["tile_x"]) - focus_tile.x)
		var dz: float = float(int(job["tile_z"]) - focus_tile.y)
		var score: float = dx * dx + dz * dz + (-10000.0 if bool(job.get("urgent", false)) else 0.0)
		if score < best_score or (absf(score - best_score) <= 1e-5 and (best_k.is_empty() or k < best_k)):
			best_score = score
			best_k = k
	return best_k


static func _deferred_before(a: Dictionary, b: Dictionary) -> bool:
	if int(a["priority"]) != int(b["priority"]):
		return int(a["priority"]) < int(b["priority"])
	if int(a["d2"]) != int(b["d2"]):
		return int(a["d2"]) < int(b["d2"])
	return str(a["key"]) < str(b["key"])


func _packet_for(job: Dictionary, triangle_count: int) -> Dictionary:
	return {
		"job_id": int(job["job_id"]),
		"key": str(job["key"]),
		"tx": int(job["tx"]),
		"tz": int(job["tz"]),
		"lod": int(job["lod"]),
		"needs_collision": bool(job["needs_collision"]),
		"edit_revision": int(job["edit_revision"]),
		"triangle_count": triangle_count,
	}


func _poll_rust_packets(max_packets: int) -> Array[Dictionary]:
	var ready: Array[Dictionary] = []
	var polled: Variant = JSON.parse_string(str(_rust_jobs.call("poll_background", maxi(0, max_packets))))
	if not (polled is Dictionary):
		return ready
	for out_v: Variant in ((polled as Dictionary).get("ready", []) as Array):
		var out: Dictionary = out_v as Dictionary
		var rust_id: int = int(out.get("job_id", 0))
		var key: String = str(_rust_job_keys.get(rust_id, ""))
		_rust_job_keys.erase(rust_id)
		var job: Dictionary = _in_flight.get(key, {}) as Dictionary
		if job.is_empty() or int(job.get("rust_job_id", -1)) != rust_id:
			_rust_jobs.call("cancel_job", rust_id)
			_discarded_count += 1
			continue
		var commit: Variant = JSON.parse_string(str(_rust_jobs.call("try_commit_job", rust_id)))
		if not (commit is Dictionary) or str((commit as Dictionary).get("decision", "")) != "committed":
			# Rejected by the Rust safe-commit guard; the next demand pass re-requests it.
			_in_flight.erase(key)
			_discarded_count += 1
			continue
		_in_flight.erase(key)
		_completed_count += 1
		ready.append(_packet_for(job, int(out.get("triangle_count", 0))))
	return ready


func _cancel_rust_job(job: Dictionary) -> void:
	var rust_id: int = int(job.get("rust_job_id", 0))
	if rust_id <= 0:
		return
	_rust_job_keys.erase(rust_id)
	if is_rust_bridge_active():
		_rust_jobs.call("cancel_job", rust_id)


func _has_pending_match(key: String, lod: int, edit_revision: int) -> bool:
	for job: Dictionary in _pending_queue:
		if str(job.get("key", "")) == key and int(job.get("lod", -1)) == lod and int(job.get("edit_revision", -1)) == edit_revision:
			return true
	return false


func _on_configure(context: TerrainServiceContext) -> Error:
	_pending_queue.clear()
	_in_flight.clear()
	_rust_job_keys.clear()
	_deferred_builds.clear()
	_completed_count = 0
	_discarded_count = 0
	_next_job_id = 1
	_max_dispatch_per_tick = maxi(1, context.max_dispatch_per_tick)
	_rust_jobs = null
	var node: Node = context.chunk_jobs_node
	if node != null and is_instance_valid(node) and node.has_method("dispatch_background"):
		_rust_jobs = node
		_rust_jobs.call("configure_background_worker", context.world_seed, context.tile_size_m)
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
	if is_rust_bridge_active():
		for job_v: Variant in _in_flight.values():
			_cancel_rust_job(job_v as Dictionary)
		_rust_jobs.call("drain_background_blocking", 2000)
	_pending_queue.clear()
	_in_flight.clear()
	_rust_job_keys.clear()
	_deferred_builds.clear()
	_rust_jobs = null
