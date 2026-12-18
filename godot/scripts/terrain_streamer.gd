class_name TerrainStreamer
extends Node3D

signal chunk_loaded(cx: int, cz: int, world_origin: Vector3)
signal chunk_unloaded(cx: int, cz: int)
signal chunk_committed(coord: Vector3i, revision: int, epoch: int)
signal chunk_commit_rejected(coord: Vector3i, reason: String)

const CHUNK_MESH_BUILDER_PATH: String = "res://scripts/chunk_mesh_builder.gd"
const GDEXT_VOXEL_CHUNK_CLASS: StringName = &"SeedVoxelChunkNode"
const GDEXT_WORLD_GEN_CLASS: StringName = &"SeedWorldGenNode"
const GDEXT_CHUNK_JOBS_CLASS: StringName = &"SeedChunkJobsNode"

const JOB_STATE_QUEUED: String = "queued"
const JOB_STATE_MESHING: String = "meshing"
const JOB_STATE_READY: String = "ready"
const JOB_STATE_COMMITTED: String = "committed"
const JOB_STATE_CANCELLED: String = "cancelled"

@export var view_radius_chunks: int = 2
@export var max_chunks_per_frame: int = 2
@export var chunk_size_voxels: int = 16
@export var voxel_size_meters: float = 0.5
@export var world_seed: int = 1337
@export var auto_stream: bool = true
@export var target_node_path: NodePath = NodePath("")
@export var vegetation_instancer_path: NodePath = NodePath("")
@export var vegetation_density_per_chunk: int = 28
@export var max_resident_chunks: int = 49

var loaded_chunk_count: int = 0

var _center_chunk: Vector2i = Vector2i(0, 0)
var _has_center_chunk: bool = false
var _loaded_chunks: Dictionary = {}
var _load_queue: Array[Vector2i] = []
var _unload_queue: Array[Vector2i] = []
var _queued_load_set: Dictionary = {}
var _queued_unload_set: Dictionary = {}

var _total_chunks_built: int = 0
var _total_chunks_unloaded: int = 0
var _using_gdext: bool = false
var _using_chunk_jobs_gdext: bool = false
var _backend_initialized: bool = false

var _world_gen_node: Node = null
var _chunk_jobs_node: Node = null
var _mesh_builder: Object = null
var _target_node: Node3D = null
var _vegetation_instancer: Node3D = null
var _fallback_material: StandardMaterial3D = null

# M2 async streaming state (mirrors SeedChunkJobsNode for pure-GDScript fallback)
var _current_epoch: int = 1
var _next_local_job_id: int = 1
var _lru_clock: int = 0
var _stale_rejected_count: int = 0
var _expected_revisions: Dictionary = {}
var _active_collision_revisions: Dictionary = {}
var _resident_lru: Dictionary = {}
var _jobs: Dictionary = {}
var _cancelled_jobs: Dictionary = {}
var _last_view_dir: Vector3 = Vector3.ZERO
var _has_last_view_dir: bool = false


func _ready() -> void:
	_resolve_scene_bindings()
	_init_backend_helpers()
	_ensure_fallback_material()
	if not _has_center_chunk:
		if _target_node != null:
			set_focus_world_position(_target_node.global_position)
		else:
			update_streaming_target(0, 0)


func _process(_delta: float) -> void:
	if not auto_stream:
		return
	if _target_node != null and is_instance_valid(_target_node):
		set_focus_world_position(_target_node.global_position)
	step_streaming()


func _exit_tree() -> void:
	shutdown()


func set_target_node(target: Node3D) -> void:
	_target_node = target


func set_vegetation_instancer(instancer: Node3D) -> void:
	_vegetation_instancer = instancer


func get_chunk_world_size() -> float:
	return float(maxi(chunk_size_voxels, 1)) * maxf(voxel_size_meters, 0.05)


func world_to_chunk_coords(world_pos: Vector3) -> Vector2i:
	var chunk_span: float = get_chunk_world_size()
	var cx: int = int(floor(world_pos.x / chunk_span))
	var cz: int = int(floor(world_pos.z / chunk_span))
	return Vector2i(cx, cz)


func chunk_to_world_origin(cx: int, cz: int) -> Vector3:
	var chunk_span: float = get_chunk_world_size()
	return Vector3(float(cx) * chunk_span, 0.0, float(cz) * chunk_span)


func set_focus_world_position(world_pos: Vector3) -> void:
	var coords: Vector2i = world_to_chunk_coords(world_pos)
	update_streaming_target(coords.x, coords.y)


func update_streaming_target(cx: int, cz: int) -> void:
	var next_center: Vector2i = Vector2i(cx, cz)
	if _has_center_chunk and next_center == _center_chunk:
		return
	_center_chunk = next_center
	_has_center_chunk = true
	_rebuild_stream_queues()


func enqueue_chunk(coord: Variant, priority: int = 0, lod: int = 0) -> int:
	_ensure_backend_ready()
	var c3: Vector3i = _normalize_chunk_coord(coord)
	var clamped_lod: int = clampi(lod, 0, 255)

	# Supersede any existing queued job for the same coord
	var existing_ids: Array = _jobs.keys()
	for raw_id: Variant in existing_ids:
		var jid: int = int(raw_id)
		var rec: Dictionary = _jobs[jid] as Dictionary
		if (rec.get("coord", Vector3i.ZERO) as Vector3i) == c3 and str(rec.get("state", "")) == JOB_STATE_QUEUED:
			rec["state"] = JOB_STATE_CANCELLED
			_cancelled_jobs[jid] = true

	var job_id: int = 0
	var rev: int = 0
	var epoch: int = _current_epoch
	var neighbor_revs: Array[int] = _get_neighbor_revisions(c3)

	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		var raw_json: String = str(_chunk_jobs_node.call("enqueue_chunk_job", c3.x, c3.y, c3.z, priority, clamped_lod))
		var parsed: Variant = JSON.parse_string(raw_json)
		if parsed is Dictionary:
			var d: Dictionary = parsed as Dictionary
			job_id = int(d.get("job_id", 0))
			rev = int(d.get("revision", 1))
			epoch = int(d.get("epoch", _current_epoch))
			_current_epoch = epoch
			_expected_revisions[c3] = rev
			var raw_nrevs: Variant = d.get("neighbor_revisions", [])
			if raw_nrevs is Array and (raw_nrevs as Array).size() == 6:
				neighbor_revs = []
				for nv: Variant in (raw_nrevs as Array):
					neighbor_revs.append(int(nv))

	if job_id <= 0:
		rev = int(_expected_revisions.get(c3, 1))
		if rev <= 0:
			rev = 1
		neighbor_revs = _get_neighbor_revisions(c3)
		job_id = _next_local_job_id
		_next_local_job_id += 1

	_jobs[job_id] = {
		"job_id": job_id,
		"coord": c3,
		"revision": rev,
		"neighbor_revisions": neighbor_revs,
		"epoch": epoch,
		"priority": priority,
		"lod": clamped_lod,
		"state": JOB_STATE_QUEUED,
	}
	return job_id


func complete_job(job_id: int) -> bool:
	_ensure_backend_ready()
	if not _jobs.has(job_id):
		return false
	var rec: Dictionary = _jobs[job_id] as Dictionary
	var st: String = str(rec.get("state", ""))
	if st == JOB_STATE_CANCELLED or st == JOB_STATE_COMMITTED:
		return false

	var accepted: bool = true
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		var raw_json: String = str(_chunk_jobs_node.call("complete_synthetic_job", job_id))
		var parsed: Variant = JSON.parse_string(raw_json)
		if parsed is Dictionary:
			accepted = bool((parsed as Dictionary).get("ok", false))
	if accepted:
		rec["state"] = JOB_STATE_READY
	return accepted


func try_commit_job(job_id: int) -> Dictionary:
	_ensure_backend_ready()
	if not _jobs.has(job_id):
		_stale_rejected_count += 1
		return {
			"ok": false,
			"job_id": job_id,
			"decision": "rejected_cancelled",
			"coord": Vector3i.ZERO,
			"revision": 0,
		}

	var rec: Dictionary = _jobs[job_id] as Dictionary
	var c3: Vector3i = rec.get("coord", Vector3i.ZERO) as Vector3i
	var rev: int = int(rec.get("revision", 0))
	var epoch: int = int(rec.get("epoch", 0))
	var neighbor_revs: Array = rec.get("neighbor_revisions", [0, 0, 0, 0, 0, 0]) as Array
	var st: String = str(rec.get("state", ""))

	var decision: String = ""
	var committed: bool = false

	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		var raw_json: String = str(_chunk_jobs_node.call("try_commit_job", job_id))
		var parsed: Variant = JSON.parse_string(raw_json)
		if parsed is Dictionary:
			var d: Dictionary = parsed as Dictionary
			committed = bool(d.get("ok", false))
			decision = str(d.get("decision", "rejected_cancelled"))
			_stale_rejected_count = int(d.get("stale_rejected_count", _stale_rejected_count))
		else:
			decision = "rejected_cancelled"
			_stale_rejected_count += 1
	else:
		# Pure-GDScript strict commit guard matching seed_core::terrain_jobs
		var expected_rev: int = int(_expected_revisions.get(c3, 1))
		var current_nrevs: Array[int] = _get_neighbor_revisions(c3)
		if epoch != _current_epoch:
			decision = "rejected_stale_epoch"
			_stale_rejected_count += 1
		elif expected_rev <= 0 or rev != expected_rev:
			decision = "rejected_stale_revision"
			_stale_rejected_count += 1
		elif not _arrays_equal_6(neighbor_revs, current_nrevs):
			decision = "rejected_neighbor_mismatch"
			_stale_rejected_count += 1
		elif _cancelled_jobs.has(job_id) or st == JOB_STATE_CANCELLED or st == JOB_STATE_COMMITTED:
			decision = "rejected_cancelled"
			_stale_rejected_count += 1
		else:
			decision = "committed"
			committed = true

	if not committed:
		rec["state"] = JOB_STATE_CANCELLED
		_cancelled_jobs[job_id] = true
		chunk_commit_rejected.emit(c3, decision)
		return {
			"ok": false,
			"job_id": job_id,
			"decision": decision,
			"coord": c3,
			"revision": rev,
			"epoch": epoch,
		}

	# Atomic visual + collision swap: build new chunk before removing old chunk
	_commit_chunk_node_atomic(c3, rev)
	rec["state"] = JOB_STATE_COMMITTED
	_lru_clock += 1
	_resident_lru[c3] = _lru_clock
	chunk_committed.emit(c3, rev, epoch)

	return {
		"ok": true,
		"job_id": job_id,
		"decision": "committed",
		"coord": c3,
		"revision": rev,
		"epoch": epoch,
	}


func step_streaming(focus_pos: Variant = null, view_dir: Vector3 = Vector3.ZERO, budget: int = -1) -> int:
	_ensure_backend_ready()
	var effective_budget: int = budget if budget > 0 else maxi(max_chunks_per_frame, 1)

	# M2 async streaming mode when focus_pos is supplied
	if focus_pos is Vector3:
		var focus_v3: Vector3 = focus_pos as Vector3
		var center2d: Vector2i = world_to_chunk_coords(focus_v3)
		_center_chunk = center2d
		_has_center_chunk = true
		var center3d: Vector3i = Vector3i(center2d.x, 0, center2d.y)
		var radius: int = maxi(view_radius_chunks, 0)

		# Cancel any pending/in-flight jobs outside view radius
		_cancel_jobs_outside_radius_internal(center3d, radius)

		# Detect sharp turnaround and cancel queued jobs strictly behind new heading
		var horiz_dir: Vector3 = Vector3(view_dir.x, 0.0, view_dir.z)
		var has_dir: bool = horiz_dir.length_squared() > 0.0001
		if has_dir:
			horiz_dir = horiz_dir.normalized()
			if _has_last_view_dir and _last_view_dir.dot(horiz_dir) < -0.25:
				_cancel_behind_direction_jobs(center3d, horiz_dir)
			_last_view_dir = horiz_dir
			_has_last_view_dir = true

		# Enqueue missing chunks within view radius prioritized by distance & view_dir
		for dz: int in range(-radius, radius + 1):
			for dx: int in range(-radius, radius + 1):
				var key2d: Vector2i = Vector2i(center2d.x + dx, center2d.y + dz)
				var c3: Vector3i = Vector3i(key2d.x, 0, key2d.y)
				if _loaded_chunks.has(key2d):
					_touch_resident_internal(c3)
					continue
				if _has_active_job_for_coord(c3):
					continue
				var dist_sq: int = dx * dx + dz * dz
				var prio: int = 1000 - dist_sq * 25
				if has_dir and dist_sq > 0:
					var to_chunk: Vector3 = Vector3(float(dx), 0.0, float(dz)).normalized()
					prio += int(round(to_chunk.dot(horiz_dir) * 60.0))
				enqueue_chunk(c3, prio, 0)

		var committed_this_frame: int = _process_async_job_budget(effective_budget)

		# Evict chunks outside view radius or exceeding resident budget
		var loaded_keys: Array = _loaded_chunks.keys()
		for raw_key: Variant in loaded_keys:
			if raw_key is Vector2i:
				var k2: Vector2i = raw_key as Vector2i
				if not _is_within_view_radius(k2):
					_unload_chunk_internal(k2, false)
		if max_resident_chunks > 0 and _loaded_chunks.size() > max_resident_chunks:
			evict_to_budget(max_resident_chunks)

		loaded_chunk_count = _loaded_chunks.size()
		return committed_this_frame

	# Classic M1 mode (0-arg step_streaming()) plus draining any explicitly enqueued M2 jobs
	var unload_limit: int = maxi(effective_budget * 2, 2)
	var unloaded_this_frame: int = 0
	while not _unload_queue.is_empty() and unloaded_this_frame < unload_limit:
		var key: Vector2i = _unload_queue.pop_front()
		_queued_unload_set.erase(key)
		if _unload_chunk_internal(key, false):
			unloaded_this_frame += 1

	var built_this_frame: int = _process_async_job_budget(effective_budget)
	while not _load_queue.is_empty() and built_this_frame < effective_budget:
		var key: Vector2i = _load_queue.pop_front()
		_queued_load_set.erase(key)
		if not _is_within_view_radius(key):
			continue
		if _loaded_chunks.has(key):
			continue
		if _load_chunk_internal(key):
			built_this_frame += 1

	loaded_chunk_count = _loaded_chunks.size()
	return built_this_frame


func on_chunk_edit(coord: Variant) -> int:
	_ensure_backend_ready()
	var c3: Vector3i = _normalize_chunk_coord(coord)
	var prev_rev: int = int(_expected_revisions.get(c3, 1))
	var next_rev: int = prev_rev + 1

	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		var raw_json: String = str(_chunk_jobs_node.call("invalidate_chunk", c3.x, c3.y, c3.z, next_rev))
		var parsed: Variant = JSON.parse_string(raw_json)
		if parsed is Dictionary:
			next_rev = int((parsed as Dictionary).get("revision", next_rev))

	_expected_revisions[c3] = next_rev

	# Cancel pending/in-flight jobs for c3 and its 6 neighbors WITHOUT dropping active collision
	var affected: Dictionary = {c3: true}
	for n: Vector3i in _neighbors_6(c3):
		affected[n] = true

	var job_ids: Array = _jobs.keys()
	for raw_id: Variant in job_ids:
		var jid: int = int(raw_id)
		var rec: Dictionary = _jobs[jid] as Dictionary
		var st: String = str(rec.get("state", ""))
		if st == JOB_STATE_QUEUED or st == JOB_STATE_MESHING or st == JOB_STATE_READY:
			var jc: Vector3i = rec.get("coord", Vector3i.ZERO) as Vector3i
			if affected.has(jc):
				rec["state"] = JOB_STATE_CANCELLED
				_cancelled_jobs[jid] = true

	# Re-enqueue edited chunk at high priority while old collision remains active
	enqueue_chunk(c3, 2000, 0)
	return next_rev


func on_teleport(new_pos: Vector3) -> int:
	_ensure_backend_ready()
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		_current_epoch = int(_chunk_jobs_node.call("bump_epoch"))
	else:
		_current_epoch += 1

	# Cancel all pending/in-flight jobs so 0 pre-teleport outputs can commit
	var job_ids: Array = _jobs.keys()
	for raw_id: Variant in job_ids:
		var jid: int = int(raw_id)
		var rec: Dictionary = _jobs[jid] as Dictionary
		var st: String = str(rec.get("state", ""))
		if st == JOB_STATE_QUEUED or st == JOB_STATE_MESHING or st == JOB_STATE_READY:
			rec["state"] = JOB_STATE_CANCELLED
			_cancelled_jobs[jid] = true

	_load_queue.clear()
	_queued_load_set.clear()
	_has_last_view_dir = false
	set_focus_world_position(new_pos)
	return _current_epoch


func evict_to_budget(max_resident: int) -> Array[Vector3i]:
	_ensure_backend_ready()
	var cap: int = maxi(max_resident, 0)
	var evicted: Array[Vector3i] = []

	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		var raw_json: String = str(_chunk_jobs_node.call("evict_lru", cap))
		var parsed: Variant = JSON.parse_string(raw_json)
		if parsed is Dictionary:
			var raw_coords: Variant = (parsed as Dictionary).get("evicted_coords", [])
			if raw_coords is Array:
				for item: Variant in (raw_coords as Array):
					var c3: Vector3i = _normalize_chunk_coord(item)
					evicted.append(c3)
					_unload_chunk_internal(Vector2i(c3.x, c3.z), true)
					_resident_lru.erase(c3)
					_active_collision_revisions.erase(c3)

	# Ensure local scene chunk map also respects cap (covers M1-loaded or fallback chunks)
	while _loaded_chunks.size() > cap:
		var victim_key: Vector2i = Vector2i.ZERO
		var victim_c3: Vector3i = Vector3i.ZERO
		var oldest_seq: int = 9223372036854775807
		var found: bool = false
		var keys: Array = _loaded_chunks.keys()
		for raw_k: Variant in keys:
			if not (raw_k is Vector2i):
				continue
			var k2: Vector2i = raw_k as Vector2i
			var c3: Vector3i = Vector3i(k2.x, 0, k2.y)
			var seq: int = int(_resident_lru.get(c3, 0))
			if not found or seq < oldest_seq or (seq == oldest_seq and (k2.x < victim_key.x or (k2.x == victim_key.x and k2.y < victim_key.y))):
				oldest_seq = seq
				victim_key = k2
				victim_c3 = c3
				found = true
		if not found:
			break
		_unload_chunk_internal(victim_key, true)
		_resident_lru.erase(victim_c3)
		_active_collision_revisions.erase(victim_c3)
		if not evicted.has(victim_c3):
			evicted.append(victim_c3)

	loaded_chunk_count = _loaded_chunks.size()
	return evicted


func get_collision_revision(coord: Variant) -> int:
	var c3: Vector3i = _normalize_chunk_coord(coord)
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		var rust_rev: int = int(_chunk_jobs_node.call("active_collision_revision", c3.x, c3.y, c3.z))
		if rust_rev > 0:
			return rust_rev
	return int(_active_collision_revisions.get(c3, 0))


func has_active_collision(coord: Variant) -> bool:
	var c3: Vector3i = _normalize_chunk_coord(coord)
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		if bool(_chunk_jobs_node.call("has_active_collision", c3.x, c3.y, c3.z)):
			return true
	return int(_active_collision_revisions.get(c3, 0)) > 0 and _loaded_chunks.has(Vector2i(c3.x, c3.z))


func get_pending_job_count() -> int:
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		return int(_chunk_jobs_node.call("pending_job_count"))
	var count: int = 0
	for raw_rec: Variant in _jobs.values():
		var rec: Dictionary = raw_rec as Dictionary
		var st: String = str(rec.get("state", ""))
		if st == JOB_STATE_QUEUED or st == JOB_STATE_MESHING or st == JOB_STATE_READY:
			count += 1
	return count


func get_stale_rejected_count() -> int:
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		return int(_chunk_jobs_node.call("stale_rejected_count"))
	return _stale_rejected_count


func get_current_epoch() -> int:
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		return int(_chunk_jobs_node.call("current_epoch"))
	return _current_epoch


func is_chunk_loaded(cx: int, cz: int) -> bool:
	return _loaded_chunks.has(Vector2i(cx, cz))


func get_chunk_node(cx: int, cz: int) -> Node3D:
	var key: Vector2i = Vector2i(cx, cz)
	if not _loaded_chunks.has(key):
		return null
	var node_val: Variant = _loaded_chunks[key]
	if node_val is Node3D and is_instance_valid(node_val):
		return node_val as Node3D
	return null


func clear_all_chunks() -> void:
	_clear_all_chunks_internal(false)


func shutdown() -> void:
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		_chunk_jobs_node.call("shutdown")
	_jobs.clear()
	_cancelled_jobs.clear()
	_resident_lru.clear()
	_active_collision_revisions.clear()
	_expected_revisions.clear()
	_clear_all_chunks_internal(true)

	if _chunk_jobs_node != null:
		if is_instance_valid(_chunk_jobs_node):
			if _chunk_jobs_node.get_parent() != null:
				_chunk_jobs_node.get_parent().remove_child(_chunk_jobs_node)
			_chunk_jobs_node.free()
		_chunk_jobs_node = null
	if _world_gen_node != null:
		if is_instance_valid(_world_gen_node):
			if _world_gen_node.get_parent() != null:
				_world_gen_node.get_parent().remove_child(_world_gen_node)
			_world_gen_node.free()
		_world_gen_node = null
	if _mesh_builder != null:
		if _mesh_builder is Node and is_instance_valid(_mesh_builder):
			var builder_node: Node = _mesh_builder as Node
			if builder_node.get_parent() != null:
				builder_node.get_parent().remove_child(builder_node)
			builder_node.free()
		_mesh_builder = null
	_fallback_material = null
	_target_node = null
	_vegetation_instancer = null
	_backend_initialized = false
	_using_chunk_jobs_gdext = false


func get_stream_stats() -> Dictionary:
	return {
		"loaded_chunk_count": loaded_chunk_count,
		"pending_load_count": _load_queue.size(),
		"pending_unload_count": _unload_queue.size(),
		"center_chunk": _center_chunk,
		"view_radius_chunks": view_radius_chunks,
		"max_chunks_per_frame": max_chunks_per_frame,
		"chunk_world_size": get_chunk_world_size(),
		"using_gdext": _using_gdext,
		"using_chunk_jobs_gdext": _using_chunk_jobs_gdext,
		"total_chunks_built": _total_chunks_built,
		"total_chunks_unloaded": _total_chunks_unloaded,
		"epoch": get_current_epoch(),
		"pending_job_count": get_pending_job_count(),
		"stale_rejected_count": get_stale_rejected_count(),
		"resident_count": loaded_chunk_count,
	}


func _resolve_scene_bindings() -> void:
	if _target_node == null and not target_node_path.is_empty():
		var found_target: Node = get_node_or_null(target_node_path)
		if found_target is Node3D:
			_target_node = found_target as Node3D
	if _vegetation_instancer == null and not vegetation_instancer_path.is_empty():
		var found_veg: Node = get_node_or_null(vegetation_instancer_path)
		if found_veg is Node3D:
			_vegetation_instancer = found_veg as Node3D


func _ensure_backend_ready() -> void:
	if not _backend_initialized:
		_init_backend_helpers()
	_ensure_fallback_material()


func _ensure_fallback_material() -> void:
	if _fallback_material == null:
		_fallback_material = _create_fallback_material()


func _init_backend_helpers() -> void:
	if _backend_initialized:
		return
	_backend_initialized = true

	var has_chunk_ext: bool = ClassDB.class_exists(GDEXT_VOXEL_CHUNK_CLASS)
	var has_gen_ext: bool = ClassDB.class_exists(GDEXT_WORLD_GEN_CLASS)
	var has_jobs_ext: bool = ClassDB.class_exists(GDEXT_CHUNK_JOBS_CLASS)
	_using_gdext = has_chunk_ext
	_using_chunk_jobs_gdext = has_jobs_ext

	if has_jobs_ext and _chunk_jobs_node == null:
		var jobs_obj: Variant = ClassDB.instantiate(GDEXT_CHUNK_JOBS_CLASS)
		if jobs_obj is Node:
			_chunk_jobs_node = jobs_obj as Node
			_chunk_jobs_node.name = "SeedChunkJobsRuntime"
			add_child(_chunk_jobs_node)
		elif jobs_obj != null and not (jobs_obj is RefCounted):
			(jobs_obj as Object).free()
			_using_chunk_jobs_gdext = false

	if has_gen_ext and _world_gen_node == null:
		var gen_obj: Variant = ClassDB.instantiate(GDEXT_WORLD_GEN_CLASS)
		if gen_obj is Node:
			_world_gen_node = gen_obj as Node
			_world_gen_node.name = "SeedWorldGenRuntime"
			add_child(_world_gen_node)
			if _world_gen_node.has_method("configure"):
				_world_gen_node.call("configure", world_seed, 0, 0, 48)
		elif gen_obj != null and not (gen_obj is RefCounted):
			(gen_obj as Object).free()

	if _mesh_builder == null and ResourceLoader.exists(CHUNK_MESH_BUILDER_PATH):
		var builder_res: Resource = load(CHUNK_MESH_BUILDER_PATH)
		if builder_res is Script:
			var builder_script: Script = builder_res as Script
			var builder_inst: Variant = builder_script.call("new")
			if builder_inst is Object:
				_mesh_builder = builder_inst as Object
				if _mesh_builder is Node:
					var builder_node: Node = _mesh_builder as Node
					builder_node.name = "ChunkMeshBuilderRuntime"
					add_child(builder_node)


func _process_async_job_budget(budget: int) -> int:
	var committed_count: int = 0
	var attempts: int = 0
	var max_attempts: int = maxi(budget * 4, 8)
	while committed_count < budget and attempts < max_attempts:
		attempts += 1
		var next_id: int = _pop_next_job_internal()
		if next_id <= 0:
			break
		if not complete_job(next_id):
			continue
		var res: Dictionary = try_commit_job(next_id)
		if bool(res.get("ok", false)):
			committed_count += 1
	return committed_count


func _pop_next_job_internal() -> int:
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		var raw_json: String = str(_chunk_jobs_node.call("pop_next_job"))
		var parsed: Variant = JSON.parse_string(raw_json)
		if parsed is Dictionary:
			var d: Dictionary = parsed as Dictionary
			if bool(d.get("ok", false)):
				var jid: int = int(d.get("job_id", 0))
				if _jobs.has(jid):
					(_jobs[jid] as Dictionary)["state"] = JOB_STATE_MESHING
				return jid
		return 0

	var best_id: int = 0
	var best_prio: int = -2147483648
	for raw_id: Variant in _jobs.keys():
		var jid: int = int(raw_id)
		var rec: Dictionary = _jobs[jid] as Dictionary
		if str(rec.get("state", "")) != JOB_STATE_QUEUED:
			continue
		var prio: int = int(rec.get("priority", 0))
		if best_id == 0 or prio > best_prio or (prio == best_prio and jid < best_id):
			best_id = jid
			best_prio = prio

	if best_id > 0:
		(_jobs[best_id] as Dictionary)["state"] = JOB_STATE_MESHING
	return best_id


func _cancel_jobs_outside_radius_internal(center3d: Vector3i, radius: int) -> int:
	var cancelled: int = 0
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		cancelled = int(_chunk_jobs_node.call("cancel_outside_radius", center3d.x, center3d.y, center3d.z, radius))

	var local_cancelled: int = 0
	for raw_id: Variant in _jobs.keys():
		var jid: int = int(raw_id)
		var rec: Dictionary = _jobs[jid] as Dictionary
		var st: String = str(rec.get("state", ""))
		if st != JOB_STATE_QUEUED and st != JOB_STATE_MESHING and st != JOB_STATE_READY:
			continue
		var jc: Vector3i = rec.get("coord", Vector3i.ZERO) as Vector3i
		var dist: int = maxi(absi(jc.x - center3d.x), maxi(absi(jc.y - center3d.y), absi(jc.z - center3d.z)))
		if dist > radius:
			rec["state"] = JOB_STATE_CANCELLED
			_cancelled_jobs[jid] = true
			local_cancelled += 1

	return cancelled if _using_chunk_jobs_gdext else local_cancelled


func _cancel_behind_direction_jobs(center3d: Vector3i, horiz_dir: Vector3) -> void:
	for raw_id: Variant in _jobs.keys():
		var jid: int = int(raw_id)
		var rec: Dictionary = _jobs[jid] as Dictionary
		if str(rec.get("state", "")) != JOB_STATE_QUEUED:
			continue
		var jc: Vector3i = rec.get("coord", Vector3i.ZERO) as Vector3i
		var dx: int = jc.x - center3d.x
		var dz: int = jc.z - center3d.z
		var dist_sq: int = dx * dx + dz * dz
		if dist_sq <= 1:
			continue
		var to_chunk: Vector3 = Vector3(float(dx), 0.0, float(dz)).normalized()
		if to_chunk.dot(horiz_dir) < -0.1:
			rec["state"] = JOB_STATE_CANCELLED
			_cancelled_jobs[jid] = true
			if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
				_chunk_jobs_node.call("cancel_job", jid)


func _touch_resident_internal(c3: Vector3i) -> void:
	_lru_clock += 1
	_resident_lru[c3] = _lru_clock
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		_chunk_jobs_node.call("touch_resident", c3.x, c3.y, c3.z)


func _has_active_job_for_coord(c3: Vector3i) -> bool:
	for raw_rec: Variant in _jobs.values():
		var rec: Dictionary = raw_rec as Dictionary
		var st: String = str(rec.get("state", ""))
		if st == JOB_STATE_QUEUED or st == JOB_STATE_MESHING or st == JOB_STATE_READY:
			if (rec.get("coord", Vector3i.ZERO) as Vector3i) == c3:
				return true
	return false


func _commit_chunk_node_atomic(c3: Vector3i, revision: int) -> void:
	var key2d: Vector2i = Vector2i(c3.x, c3.z)
	var origin: Vector3 = chunk_to_world_origin(c3.x, c3.z)
	var new_root: Node3D = Node3D.new()
	new_root.name = "Chunk_%d_%d_r%d" % [c3.x, c3.z, revision]
	new_root.position = origin

	var built_with_gdext: bool = _try_build_gdext_chunk(new_root, c3.x, c3.z, revision)
	if not built_with_gdext:
		_build_fallback_chunk(new_root, c3.x, c3.z)

	# Add new mesh + collision to scene tree FIRST so collision never drops to void
	add_child(new_root)

	# Then remove and free previous chunk node if rebuilding an existing coord
	var old_val: Variant = _loaded_chunks.get(key2d, null)
	_loaded_chunks[key2d] = new_root
	_active_collision_revisions[c3] = revision
	loaded_chunk_count = _loaded_chunks.size()
	_total_chunks_built += 1

	if old_val is Node and is_instance_valid(old_val):
		var old_node: Node = old_val as Node
		var old_builder_key: String = str(old_node.get_meta("builder_chunk_key", ""))
		if not old_builder_key.is_empty() and _mesh_builder != null and _mesh_builder.has_method("remove_chunk"):
			_mesh_builder.call("remove_chunk", old_builder_key)
		if old_node.get_parent() != null:
			old_node.get_parent().remove_child(old_node)
		old_node.free()

	if _vegetation_instancer != null and is_instance_valid(_vegetation_instancer):
		if _vegetation_instancer.has_method("populate_chunk"):
			var chunk_seed: int = _hash_chunk_seed(c3.x, c3.z)
			_vegetation_instancer.call("populate_chunk", c3.x, c3.z, origin, vegetation_density_per_chunk, chunk_seed)

	chunk_loaded.emit(c3.x, c3.z, origin)


func _rebuild_stream_queues() -> void:
	var radius: int = maxi(view_radius_chunks, 0)
	var desired: Dictionary = {}

	# Enqueue missing chunks sorted by squared distance from center
	var candidates: Array[Vector2i] = []
	for dz in range(-radius, radius + 1):
		for dx in range(-radius, radius + 1):
			var coord: Vector2i = Vector2i(_center_chunk.x + dx, _center_chunk.y + dz)
			desired[coord] = true
			if not _loaded_chunks.has(coord) and not _queued_load_set.has(coord):
				candidates.append(coord)

	candidates.sort_custom(_sort_by_center_distance)
	for coord in candidates:
		_load_queue.append(coord)
		_queued_load_set[coord] = true

	# Prune stale queued loads outside current view window
	var kept_loads: Array[Vector2i] = []
	for queued_coord in _load_queue:
		if desired.has(queued_coord):
			kept_loads.append(queued_coord)
		else:
			_queued_load_set.erase(queued_coord)
	_load_queue = kept_loads

	# Enqueue loaded chunks that fell outside view radius
	var loaded_keys: Array = _loaded_chunks.keys()
	for raw_key in loaded_keys:
		if raw_key is Vector2i:
			var key: Vector2i = raw_key as Vector2i
			if not desired.has(key) and not _queued_unload_set.has(key):
				_unload_queue.append(key)
				_queued_unload_set[key] = true


func _sort_by_center_distance(a: Vector2i, b: Vector2i) -> bool:
	var da: Vector2i = a - _center_chunk
	var db: Vector2i = b - _center_chunk
	var dist_a: int = da.x * da.x + da.y * da.y
	var dist_b: int = db.x * db.x + db.y * db.y
	if dist_a == dist_b:
		if a.x == b.x:
			return a.y < b.y
		return a.x < b.x
	return dist_a < dist_b


func _is_within_view_radius(coord: Vector2i) -> bool:
	var radius: int = maxi(view_radius_chunks, 0)
	return absi(coord.x - _center_chunk.x) <= radius and absi(coord.y - _center_chunk.y) <= radius


func _load_chunk_internal(coord: Vector2i) -> bool:
	var c3: Vector3i = Vector3i(coord.x, 0, coord.y)
	var rev: int = int(_expected_revisions.get(c3, 1))
	if rev <= 0:
		rev = 1
	_expected_revisions[c3] = rev
	_commit_chunk_node_atomic(c3, rev)
	_lru_clock += 1
	_resident_lru[c3] = _lru_clock
	return true


func _clear_all_chunks_internal(immediate_free: bool) -> void:
	var keys: Array = _loaded_chunks.keys()
	for raw_key in keys:
		if raw_key is Vector2i:
			var key: Vector2i = raw_key as Vector2i
			_unload_chunk_internal(key, immediate_free)
	_loaded_chunks.clear()
	_load_queue.clear()
	_unload_queue.clear()
	_queued_load_set.clear()
	_queued_unload_set.clear()
	loaded_chunk_count = 0


func _unload_chunk_internal(coord: Vector2i, immediate_free: bool = false) -> bool:
	if not _loaded_chunks.has(coord):
		return false
	var chunk_val: Variant = _loaded_chunks[coord]
	_loaded_chunks.erase(coord)
	var c3: Vector3i = Vector3i(coord.x, 0, coord.y)
	_active_collision_revisions.erase(c3)
	_resident_lru.erase(c3)

	if _vegetation_instancer != null and is_instance_valid(_vegetation_instancer):
		if _vegetation_instancer.has_method("clear_chunk"):
			_vegetation_instancer.call("clear_chunk", coord.x, coord.y)

	if chunk_val is Node and is_instance_valid(chunk_val):
		var chunk_node: Node = chunk_val as Node
		var builder_key: String = str(chunk_node.get_meta("builder_chunk_key", ""))
		if not builder_key.is_empty() and _mesh_builder != null and _mesh_builder.has_method("remove_chunk"):
			_mesh_builder.call("remove_chunk", builder_key)
		if chunk_node.get_parent() != null:
			chunk_node.get_parent().remove_child(chunk_node)
		if immediate_free:
			chunk_node.free()
		else:
			chunk_node.queue_free()

	loaded_chunk_count = _loaded_chunks.size()
	_total_chunks_unloaded += 1
	chunk_unloaded.emit(coord.x, coord.y)
	return true


func _try_build_gdext_chunk(chunk_root: Node3D, cx: int, cz: int, revision: int = 1) -> bool:
	if not ClassDB.class_exists(GDEXT_VOXEL_CHUNK_CLASS):
		return false
	var chunk_obj: Variant = ClassDB.instantiate(GDEXT_VOXEL_CHUNK_CLASS)
	if not (chunk_obj is Node3D):
		if chunk_obj != null and not (chunk_obj is RefCounted):
			(chunk_obj as Object).free()
		return false
	var chunk_node: Node3D = chunk_obj as Node3D
	chunk_node.name = "SeedVoxelChunk"
	chunk_root.add_child(chunk_node)

	if chunk_node.has_method("build_chunk_mesh_json"):
		chunk_node.call("build_chunk_mesh_json", world_seed, cx, cz, 16, 0.25)

	if _mesh_builder != null and _mesh_builder.has_method("build_chunk_from_node"):
		var builder_key: String = "%d_%d_r%d" % [cx, cz, revision]
		var built_chunk: Variant = _mesh_builder.call("build_chunk_from_node", builder_key, chunk_node, Vector3.ZERO)
		if built_chunk is Node3D:
			var built_node: Node3D = built_chunk as Node3D
			if built_node.get_parent() != null:
				built_node.get_parent().remove_child(built_node)
			chunk_root.add_child(built_node)
			chunk_root.set_meta("builder_chunk_key", builder_key)
			return true

	# If chunk_node populates its own mesh internally, accept it when it has child visuals
	if chunk_node.get_child_count() > 0:
		return true

	# Otherwise remove unused gdext node and fall back to deterministic stepped blocks
	chunk_root.remove_child(chunk_node)
	chunk_node.free()
	return false


func _build_fallback_chunk(chunk_root: Node3D, cx: int, cz: int) -> void:
	_ensure_fallback_material()
	var grid_res: int = 4
	var chunk_span: float = get_chunk_world_size()
	var cell_span: float = chunk_span / float(grid_res)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var body: StaticBody3D = StaticBody3D.new()
	body.name = "FallbackCollision"
	chunk_root.add_child(body)

	for gz in range(grid_res):
		for gx in range(grid_res):
			var step_h: float = _sample_fallback_height(cx * grid_res + gx, cz * grid_res + gz)
			var color: Color = _sample_fallback_color(step_h)
			var x0: float = float(gx) * cell_span
			var z0: float = float(gz) * cell_span
			var x1: float = x0 + cell_span
			var z1: float = z0 + cell_span
			var y0: float = -1.0
			var y1: float = step_h
			_append_box_to_surface_tool(st, Vector3(x0, y0, z0), Vector3(x1, y1, z1), color)

			var box_shape: BoxShape3D = BoxShape3D.new()
			var height_span: float = maxf(y1 - y0, 0.25)
			box_shape.size = Vector3(cell_span, height_span, cell_span)
			var col: CollisionShape3D = CollisionShape3D.new()
			col.shape = box_shape
			col.position = Vector3(x0 + cell_span * 0.5, y0 + height_span * 0.5, z0 + cell_span * 0.5)
			body.add_child(col)

	st.generate_normals()
	var mesh: ArrayMesh = st.commit()
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = "FallbackTerrainMesh"
	mi.mesh = mesh
	mi.material_override = _fallback_material
	chunk_root.add_child(mi)


func _sample_fallback_height(cell_x: int, cell_z: int) -> float:
	var h1: float = sin(float(cell_x + world_seed % 97) * 0.27) * cos(float(cell_z - world_seed % 53) * 0.23)
	var h2: float = sin(float(cell_x - cell_z) * 0.14 + float(world_seed % 31) * 0.1) * 0.5
	var raw_steps: int = clampi(int(round((h1 + h2 + 1.4) * 2.5)), 1, 8)
	return float(raw_steps) * voxel_size_meters


func _sample_fallback_color(height_m: float) -> Color:
	var norm_h: float = clampf(height_m / maxf(voxel_size_meters * 8.0, 0.1), 0.0, 1.0)
	if norm_h < 0.22:
		return Color(0.72, 0.66, 0.48, 1.0)
	if norm_h < 0.65:
		return Color(0.28, 0.52, 0.24, 1.0)
	return Color(0.46, 0.47, 0.49, 1.0)


func _append_box_to_surface_tool(st: SurfaceTool, p_min: Vector3, p_max: Vector3, color: Color) -> void:
	var p000: Vector3 = Vector3(p_min.x, p_min.y, p_min.z)
	var p100: Vector3 = Vector3(p_max.x, p_min.y, p_min.z)
	var p110: Vector3 = Vector3(p_max.x, p_max.y, p_min.z)
	var p010: Vector3 = Vector3(p_min.x, p_max.y, p_min.z)
	var p001: Vector3 = Vector3(p_min.x, p_min.y, p_max.z)
	var p101: Vector3 = Vector3(p_max.x, p_min.y, p_max.z)
	var p111: Vector3 = Vector3(p_max.x, p_max.y, p_max.z)
	var p011: Vector3 = Vector3(p_min.x, p_max.y, p_max.z)

	var side_color: Color = color.darkened(0.14)
	# Top (+Y)
	_append_quad(st, p010, p110, p111, p011, color)
	# North (-Z)
	_append_quad(st, p100, p000, p010, p110, side_color)
	# South (+Z)
	_append_quad(st, p001, p101, p111, p011, side_color)
	# West (-X)
	_append_quad(st, p000, p001, p011, p010, side_color)
	# East (+X)
	_append_quad(st, p101, p100, p110, p111, side_color)


func _append_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, color: Color) -> void:
	st.set_color(color)
	st.add_vertex(a)
	st.set_color(color)
	st.add_vertex(b)
	st.set_color(color)
	st.add_vertex(c)

	st.set_color(color)
	st.add_vertex(a)
	st.set_color(color)
	st.add_vertex(c)
	st.set_color(color)
	st.add_vertex(d)


func _create_fallback_material() -> StandardMaterial3D:
	var mat: StandardMaterial3D = StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.88
	mat.metallic = 0.0
	return mat


func _hash_chunk_seed(cx: int, cz: int) -> int:
	var h: int = (cx * 73856093) ^ (cz * 19349663) ^ (world_seed * 83492791)
	return h & 0x7FFFFFFF


func _normalize_chunk_coord(coord: Variant) -> Vector3i:
	if coord is Vector3i:
		return coord as Vector3i
	if coord is Vector2i:
		var v2: Vector2i = coord as Vector2i
		return Vector3i(v2.x, 0, v2.y)
	if coord is Array:
		var arr: Array = coord as Array
		if arr.size() >= 3:
			return Vector3i(int(arr[0]), int(arr[1]), int(arr[2]))
		if arr.size() == 2:
			return Vector3i(int(arr[0]), 0, int(arr[1]))
	return Vector3i.ZERO


func _neighbors_6(c: Vector3i) -> Array[Vector3i]:
	return [
		Vector3i(c.x + 1, c.y, c.z),
		Vector3i(c.x - 1, c.y, c.z),
		Vector3i(c.x, c.y + 1, c.z),
		Vector3i(c.x, c.y - 1, c.z),
		Vector3i(c.x, c.y, c.z + 1),
		Vector3i(c.x, c.y, c.z - 1),
	]


func _get_neighbor_revisions(c: Vector3i) -> Array[int]:
	var out: Array[int] = []
	for n: Vector3i in _neighbors_6(c):
		out.append(int(_expected_revisions.get(n, 1)))
	return out


func _arrays_equal_6(a: Array, b: Array) -> bool:
	if a.size() != 6 or b.size() != 6:
		return false
	for i: int in range(6):
		if int(a[i]) != int(b[i]):
			return false
	return true
