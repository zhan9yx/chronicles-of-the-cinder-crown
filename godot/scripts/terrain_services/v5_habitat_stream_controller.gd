class_name V5HabitatStreamController
extends RefCounted

## Single-owner relief habitat streaming, regrounding, eviction, and live-budget
## worker install controller (extracted from SeedTerrainStreamer in V5-06).

const RELIEF_TILE_QUEUE_SCRIPT = preload("res://scripts/seed_relief_tile_queue.gd")
const STREAM_BUDGET = preload("res://scripts/seed_terrain_stream_budget.gd")
const TERRAIN_FALLBACK = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")

const CHUNK_SIZE_M: float = TERRAIN_FALLBACK.CHUNK_SIZE_M
const DEFAULT_MAX_HABITAT_PER_CALL: int = 1

var micro_runtime: Node = null
var owns_micro_runtime: bool = false
var habitat_renderer: Node = null
var hydrator: Object = null

var loaded_habitat_keys: Dictionary = {}             # "tx_tz" -> Vector2i(tx, tz)
var dirty_habitat_keys: Dictionary = {}              # "tx_tz" -> true
var pending_habitat_evictions: Dictionary = {}       # "tx_tz" -> true
var attempted_empty_habitat_keys: Dictionary = {}    # "tx_tz" -> revision
var habitat_candidates: Dictionary = {}              # Vector2i -> true
var habitat_candidate_order: Array[Vector2i] = []
var habitat_candidate_order_dirty: bool = true
var pending_habitat_sample: Dictionary = {}
var pending_habitat_install: Dictionary = {}
var habitat_worker_results_accepted: int = 0
var habitat_window_dirty: bool = true
var habitat_focus_tile: Vector2i = Vector2i.ZERO
var habitat_window_radius: int = 0
var habitat_window_revision: int = 0
var last_habitat_focus_pos: Vector3 = Vector3(INF, INF, INF)
var max_habitat_per_call: int = DEFAULT_MAX_HABITAT_PER_CALL


static func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.v5.habitat.runtime_refs",
		"terrain.v5.habitat.loaded_keys",
		"terrain.v5.habitat.dirty_keys",
		"terrain.v5.habitat.pending_evictions",
		"terrain.v5.habitat.attempted_empty",
		"terrain.v5.habitat.candidates",
		"terrain.v5.habitat.worker_pipeline",
		"terrain.v5.habitat.window",
	])


func configure_runtime(
	host,
	p_micro_runtime: Node,
	p_hydrator: Object,
	world_seed: int,
	plan_json: String,
	quality_tier: String,
	max_per_call: int
) -> Dictionary:
	max_habitat_per_call = clampi(max_per_call, 0, 12)
	last_habitat_focus_pos = Vector3(INF, INF, INF)
	var habitat_cfg: Dictionary = {}
	hydrator = p_hydrator
	if p_micro_runtime != null and is_instance_valid(p_micro_runtime):
		micro_runtime = p_micro_runtime
		owns_micro_runtime = false
		if micro_runtime.has_method("configure_habitat_v5"):
			var hb_v: Variant = micro_runtime.call("configure_habitat_v5", world_seed, plan_json, p_hydrator)
			if hb_v is Dictionary:
				habitat_cfg = hb_v as Dictionary
		if micro_runtime.has_method("set_habitat_support_query"):
			micro_runtime.call("set_habitat_support_query", Callable(host, "_v5_habitat_support_callback"))
		if micro_runtime.has_method("set_habitat_quality_tier"):
			micro_runtime.call("set_habitat_quality_tier", quality_tier)
		bind_exclusions(Callable(host, "is_vegetation_excluded"))
	return habitat_cfg


func set_quality_tier(quality_tier: String) -> void:
	# Visual foliage tier ONLY (never alters authoritative instance IDs, positions, or collision)
	if micro_runtime != null and is_instance_valid(micro_runtime) and micro_runtime.has_method("set_habitat_quality_tier"):
		micro_runtime.call("set_habitat_quality_tier", quality_tier)


func set_focus_position(focus_pos: Vector3, safe_fov: float, viewport_h: float) -> void:
	if micro_runtime != null and is_instance_valid(micro_runtime) and micro_runtime.has_method("set_habitat_focus_position"):
		micro_runtime.call("set_habitat_focus_position", focus_pos, safe_fov, viewport_h)
		last_habitat_focus_pos = focus_pos


func bind_exclusions(query: Callable) -> void:
	if query.is_valid() and not is_instance_valid(habitat_renderer) and micro_runtime != null and is_instance_valid(micro_runtime) and micro_runtime.has_method("get_habitat_renderer"):
		habitat_renderer = micro_runtime.call("get_habitat_renderer") as Node
	if is_instance_valid(habitat_renderer) and habitat_renderer.has_method("set_vegetation_exclusion_query"):
		habitat_renderer.call("set_vegetation_exclusion_query", query)


func habitat_support_callback(host, x: float, y: float, z: float) -> Dictionary:
	if is_instance_valid(host._v5_world_gen_node) and host._v5_world_gen_node.has_method("sample_habitat_support_lod"):
		var key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(floori(x / CHUNK_SIZE_M), floori(z / CHUNK_SIZE_M))
		if host._resident_store.resident_tiles.has(key):
			var resident: Dictionary = host._resident_store.resident_tiles[key]
			return host._v5_world_gen_node.call("sample_habitat_support_lod", x, y, z, int(resident["lod"])) as Dictionary
	var sup: Dictionary = host.sample_support_v5(Vector3(x, y, z), 12.0, 1.5)
	if not bool(sup.get("found", false)):
		sup = host.sample_support_v5(Vector3(x, y + 12.0, z), 48.0, 1.0)
	if not bool(sup.get("found", false)):
		return {"ok": false}
	return {
		"ok": true,
		"y_m": float(sup.get("y_m", 0.0)),
		"normal": sup.get("normal", Vector3.UP),
	}


func prepare_support(host, tile: Vector2i, lod: int) -> int:
	if not is_instance_valid(host._v5_world_gen_node) or not host._v5_world_gen_node.has_method("prepare_habitat_support_lod"):
		return -1
	var start: int = Time.get_ticks_usec() if host._readiness_tracker.profile_visual_work else 0
	var token: int = int(host._v5_world_gen_node.call("prepare_habitat_support_lod", tile.x, tile.y, lod))
	if host._readiness_tracker.profile_visual_work:
		host._readiness_tracker.record_stage("terrain_habitat_support_prepare", start)
	return token


func reground_resident(tx: int, tz: int, resident_store) -> void:
	# A change of terrain LOD can move a root even when the edit revision is unchanged.
	var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tx, tz)
	if loaded_habitat_keys.has(hkey):
		if is_instance_valid(micro_runtime) and micro_runtime.has_method("reground_habitat_tile_v5"):
			dirty_habitat_keys[hkey] = true
	else:
		add_candidate(Vector2i(tx, tz), resident_store)


func on_terrain_tile_evicted(tx: int, tz: int, readiness_tracker) -> void:
	if habitat_candidates.erase(Vector2i(tx, tz)):
		habitat_candidate_order_dirty = true
	var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tx, tz)
	attempted_empty_habitat_keys.erase(hkey)
	if loaded_habitat_keys.has(hkey):
		drop_habitat(hkey, readiness_tracker)


func invalidate_excluded_tile(tile: Vector2i, resident_store, readiness_tracker) -> void:
	var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tile.x, tile.y)
	if pending_habitat_install.get("tile") == tile:
		cancel_install(readiness_tracker)
	if loaded_habitat_keys.has(hkey):
		drop_habitat(hkey, readiness_tracker)
	if attempted_empty_habitat_keys.erase(hkey):
		readiness_tracker.invalidate()
	add_candidate(tile, resident_store)


func drop_habitat(hkey: String, readiness_tracker) -> void:
	loaded_habitat_keys.erase(hkey)
	dirty_habitat_keys.erase(hkey)
	pending_habitat_evictions.erase(hkey)
	if readiness_tracker != null:
		readiness_tracker.foliage_stable_frames = 0
		readiness_tracker.invalidate()
	if is_instance_valid(micro_runtime) and micro_runtime.has_method("evict_habitat_tile_v5"):
		micro_runtime.call("evict_habitat_tile_v5", hkey)


func step_dirty_habitat(host) -> void:
	if dirty_habitat_keys.is_empty() or not is_instance_valid(micro_runtime) or not micro_runtime.has_method("reground_habitat_tile_v5"):
		return
	if not pending_habitat_install.is_empty() or has_render_work():
		return
	for hkey: String in dirty_habitat_keys.keys():
		if pending_habitat_evictions.has(hkey):
			continue
		var tile: Vector2i = loaded_habitat_keys.get(hkey, Vector2i.ZERO)
		var tile_key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
		if host._resident_store.staging_tiles.has(tile_key):
			continue
		var resident: Dictionary = host._resident_store.resident_tiles.get(tile_key, {})
		if not resident.is_empty() and prepare_support(host, tile, int(resident["lod"])) == 0:
			return
		dirty_habitat_keys.erase(hkey)
		var start: int = Time.get_ticks_usec() if host._readiness_tracker.profile_visual_work else 0
		micro_runtime.call("reground_habitat_tile_v5", hkey, Callable(host, "_v5_habitat_support_callback"))
		if host._readiness_tracker.profile_visual_work:
			host._readiness_tracker.record_stage("terrain_habitat_reground", start)
		host._readiness_tracker.foliage_stable_frames = 0
		host._readiness_tracker.invalidate()
		return


func add_candidate(tile: Vector2i, resident_store) -> void:
	if habitat_window_dirty or not is_instance_valid(micro_runtime):
		return
	if pending_habitat_install.get("tile") == tile:
		return
	if tile.distance_squared_to(habitat_focus_tile) > habitat_window_radius * habitat_window_radius:
		return
	var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tile.x, tile.y)
	if loaded_habitat_keys.has(hkey) or int(attempted_empty_habitat_keys.get(hkey, -1)) == habitat_window_revision:
		return
	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
	if resident_store.resident_tiles.has(tkey) and not resident_store.staging_tiles.has(tkey):
		habitat_candidates[tile] = true
		habitat_candidate_order_dirty = true


func refresh_window(focus_tile: Vector2i, radius: int, revision: int, stream_budget, resident_store) -> void:
	if not habitat_window_dirty and focus_tile == habitat_focus_tile and radius == habitat_window_radius and revision == habitat_window_revision:
		return
	habitat_window_dirty = false
	habitat_focus_tile = focus_tile
	habitat_window_radius = radius
	habitat_window_revision = revision
	habitat_candidate_order_dirty = true
	habitat_candidates.clear()
	pending_habitat_evictions.clear()
	for hkey: String in loaded_habitat_keys.keys():
		var tile: Vector2i = loaded_habitat_keys[hkey]
		if tile.distance_squared_to(focus_tile) > radius * radius:
			pending_habitat_evictions[hkey] = true
	for offset: Vector3i in stream_budget.ring_offsets(radius):
		add_candidate(focus_tile + Vector2i(offset.x, offset.y), resident_store)


func stream_around(
	host,
	focus_pos: Vector3,
	focus_tile: Vector2i,
	qcfg: Dictionary,
	deadline_t0_usec: int = -1,
	budget_ms: float = 0.0,
	max_tiles_override: int = -1,
	allow_background: bool = false
) -> int:
	if micro_runtime == null or not is_instance_valid(micro_runtime):
		return 0
	if not micro_runtime.has_method("stream_habitat_tile_v5"):
		return 0
	if micro_runtime.has_method("is_habitat_v5_configured") and not bool(micro_runtime.call("is_habitat_v5_configured")):
		return 0

	if micro_runtime.has_method("set_habitat_focus_position"):
		if last_habitat_focus_pos.distance_squared_to(focus_pos) >= 4.0:
			micro_runtime.call("set_habitat_focus_position", focus_pos)
			last_habitat_focus_pos = focus_pos

	if max_habitat_per_call <= 0:
		return 0

	var hab_rev: int = maxi(1, host._v5_revision + 1)
	refresh_window(focus_tile, int(qcfg.get("habitat_radius", 3)), hab_rev, host._stream_budget, host._resident_store)
	if not pending_habitat_evictions.is_empty():
		var start: int = Time.get_ticks_usec() if host._readiness_tracker.profile_visual_work else 0
		drop_habitat(str(pending_habitat_evictions.keys()[0]), host._readiness_tracker)
		if host._readiness_tracker.profile_visual_work:
			host._readiness_tracker.record_stage("terrain_habitat_eviction", start)
		return 0
	var render_pending: bool = has_render_work()
	if habitat_candidates.is_empty() and pending_habitat_sample.is_empty() and pending_habitat_install.is_empty() and not render_pending:
		return 0
	if habitat_candidate_order_dirty:
		habitat_candidate_order.assign(habitat_candidates.keys())
		habitat_candidate_order.sort_custom(func(a: Vector2i, b: Vector2i) -> bool:
			var da: int = a.distance_squared_to(focus_tile)
			var db: int = b.distance_squared_to(focus_tile)
			if da != db:
				return da > db
			if a.x != b.x:
				return a.x > b.x
			return a.y > b.y
		)
		habitat_candidate_order_dirty = false

	var streamed: int = 0
	var support_cb: Callable = Callable(host, "_v5_habitat_support_callback")
	var use_worker: bool = (
		(allow_background or not pending_habitat_sample.is_empty())
		and micro_runtime.has_method("supports_background_habitat_sampling")
		and bool(micro_runtime.call("supports_background_habitat_sampling"))
	)
	if not pending_habitat_install.is_empty():
		if use_worker and pending_habitat_sample.is_empty():
			enqueue_next(hab_rev, host._resident_store)
		return resume_install(host, hab_rev, deadline_t0_usec + int(budget_ms * 1000.0))
	if render_pending:
		if use_worker and pending_habitat_sample.is_empty():
			enqueue_next(hab_rev, host._resident_store)
		var render_start: int = Time.get_ticks_usec()
		var deadline: int = deadline_t0_usec + int(budget_ms * 1000.0) if deadline_t0_usec > 0 else render_start + 2000
		(habitat_renderer as SeedHabitatRenderer).pump_live_budget(deadline)
		if host._readiness_tracker.profile_visual_work:
			host._readiness_tracker.record_stage("terrain_habitat_budget", render_start)
		if not has_render_work():
			host._readiness_tracker.invalidate()
		return 0
	if use_worker:
		if deadline_t0_usec > 0 and budget_ms > 0.0 and STREAM_BUDGET.elapsed_ms(deadline_t0_usec) >= budget_ms:
			return 0
		if habitat_renderer is SeedHabitatRenderer:
			(habitat_renderer as SeedHabitatRenderer).enable_live_budget()
		var worker_count: int = stream_from_worker(host, hab_rev, support_cb)
		if worker_count >= 0:
			return worker_count

	var eff_max_hab: int = max_habitat_per_call if max_tiles_override < 0 else mini(max_habitat_per_call, max_tiles_override)
	var limit: int = mini(eff_max_hab, habitat_candidate_order.size())
	for _i: int in range(limit):
		if deadline_t0_usec > 0 and budget_ms > 0.0 and STREAM_BUDGET.elapsed_ms(deadline_t0_usec) >= budget_ms:
			break
		var m: Vector2i = habitat_candidate_order.pop_back()
		habitat_candidates.erase(m)
		var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(m.x, m.y)
		if host._resident_store.staging_tiles.has(tkey):
			continue
		var hnode_v: Variant = micro_runtime.call(
			"stream_habitat_tile_v5",
			m.x,
			m.y,
			CHUNK_SIZE_M,
			hab_rev,
			hydrator,
			support_cb
		)
		streamed += record_tile(m, hab_rev, hnode_v, host._readiness_tracker)
	return streamed


func stream_from_worker(host, revision: int, support_cb: Callable) -> int:
	var poll_start: int = Time.get_ticks_usec() if host._readiness_tracker.profile_visual_work else 0
	var packet: Dictionary = micro_runtime.call("poll_habitat_tile_v5")
	if bool(packet.get("pending", false)):
		return 0
	if host._readiness_tracker.profile_visual_work and not packet.is_empty():
		host._readiness_tracker.record_stage("terrain_habitat_poll", poll_start)
	if not pending_habitat_sample.is_empty():
		var tile: Vector2i = pending_habitat_sample["tile"]
		pending_habitat_sample.clear()
		host._readiness_tracker.invalidate()
		if (
			bool(packet.get("ok", false))
			and int(packet["tile_x"]) == tile.x
			and int(packet["tile_z"]) == tile.y
			and int(packet["revision"]) == revision
			and habitat_candidates.has(tile)
			and not host._resident_store.staging_tiles.has(RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y))
		):
			var timings: Dictionary = {}
			var renderer: SeedHabitatRenderer = habitat_renderer as SeedHabitatRenderer
			if is_instance_valid(renderer) and micro_runtime is SeedMicroLandscapeRuntime:
				var runtime := micro_runtime as SeedMicroLandscapeRuntime
				var timing_target: Variant = host._readiness_tracker.visual_work_stage_usec if host._readiness_tracker.profile_visual_work else null
				if runtime.begin_live_habitat_install_v5(packet, revision, hydrator, support_cb, timing_target):
					var tile_key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
					var terrain_node: Node = host._resident_store.resident_tiles[tile_key]["node"] as Node
					pending_habitat_install = {"tile": tile, "revision": revision, "terrain_id": terrain_node.get_instance_id()}
					habitat_candidates.erase(tile)
					habitat_candidate_order_dirty = true
					return 0
			var start: int = Time.get_ticks_usec() if host._readiness_tracker.profile_visual_work else 0
			var node: Variant
			if host._readiness_tracker.profile_visual_work and micro_runtime is SeedMicroLandscapeRuntime:
				node = (micro_runtime as SeedMicroLandscapeRuntime).apply_habitat_tile_v5(
					packet, revision, hydrator, support_cb, timings
				)
				host._readiness_tracker.visual_work_stage_usec.merge(timings, true)
			else:
				node = micro_runtime.call("apply_habitat_tile_v5", packet, revision, hydrator, support_cb)
			if host._readiness_tracker.profile_visual_work:
				host._readiness_tracker.record_stage("terrain_habitat_apply", start)
			habitat_candidates.erase(tile)
			habitat_candidate_order_dirty = true
			var installed: int = record_tile(tile, revision, node, host._readiness_tracker)
			habitat_worker_results_accepted += installed
			return installed

	return enqueue_next(revision, host._resident_store)


func resume_install(host, revision: int, deadline_usec: int) -> int:
	var tile: Vector2i = pending_habitat_install["tile"]
	var tile_key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
	var resident: Dictionary = host._resident_store.resident_tiles.get(tile_key, {})
	var terrain_node: Node = resident.get("node") as Node
	var renderer: SeedHabitatRenderer = habitat_renderer as SeedHabitatRenderer
	if (
		int(pending_habitat_install["revision"]) != revision
		or tile.distance_squared_to(habitat_focus_tile) > habitat_window_radius * habitat_window_radius
		or not is_instance_valid(terrain_node)
		or int(pending_habitat_install["terrain_id"]) != terrain_node.get_instance_id()
		or not is_instance_valid(renderer)
	):
		cancel_install(host._readiness_tracker)
		add_candidate(tile, host._resident_store)
		return 0
	if host._resident_store.staging_tiles.has(tile_key):
		return 0
	var previous_token: int = int(pending_habitat_install.get("support_token", 0))
	var support_token: int = prepare_support(host, tile, int(resident["lod"]))
	# If the native revision or the site changes between slices, discard the partial install.
	if previous_token > 0 and support_token != previous_token:
		cancel_install(host._readiness_tracker)
		add_candidate(tile, host._resident_store)
		return 0
	if support_token == 0:
		return 0
	pending_habitat_install["support_token"] = support_token
	var start: int = Time.get_ticks_usec() if host._readiness_tracker.profile_visual_work else 0
	var complete: bool = renderer.pump_live_tile_install(deadline_usec)
	if host._readiness_tracker.profile_visual_work:
		host._readiness_tracker.record_stage("terrain_habitat_apply", start)
	if not complete:
		return 0
	var node: Node3D = renderer.take_live_tile_install()
	pending_habitat_install.clear()
	var installed: int = record_tile(tile, revision, node, host._readiness_tracker)
	habitat_worker_results_accepted += installed
	return installed


func cancel_install(readiness_tracker) -> void:
	if pending_habitat_install.is_empty():
		return
	pending_habitat_install.clear()
	if is_instance_valid(habitat_renderer) and habitat_renderer is SeedHabitatRenderer:
		(habitat_renderer as SeedHabitatRenderer).cancel_live_tile_install()
	if readiness_tracker != null:
		readiness_tracker.invalidate()


func enqueue_next(revision: int, resident_store) -> int:
	if habitat_candidate_order.is_empty():
		return 0
	var next_tile: Vector2i = habitat_candidate_order.back()
	if resident_store.staging_tiles.has(RELIEF_TILE_QUEUE_SCRIPT.tile_key(next_tile.x, next_tile.y)):
		habitat_candidate_order.pop_back()
		habitat_candidates.erase(next_tile)
		return 0
	if not bool(micro_runtime.call("enqueue_habitat_tile_v5", next_tile, CHUNK_SIZE_M, revision)):
		return -1
	pending_habitat_sample = {"tile": next_tile}
	return 0


func has_render_work() -> bool:
	return (
		is_instance_valid(habitat_renderer)
		and habitat_renderer is SeedHabitatRenderer
		and (habitat_renderer as SeedHabitatRenderer).has_pending_live_budget()
	)


func has_pending_work() -> bool:
	return (
		not dirty_habitat_keys.is_empty()
		or not habitat_candidates.is_empty()
		or not pending_habitat_evictions.is_empty()
		or not pending_habitat_sample.is_empty()
		or not pending_habitat_install.is_empty()
		or has_render_work()
	)


func record_tile(tile: Vector2i, revision: int, node: Variant, readiness_tracker) -> int:
	var key: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tile.x, tile.y)
	if node is Node3D:
		loaded_habitat_keys[key] = tile
		attempted_empty_habitat_keys.erase(key)
		return 1
	attempted_empty_habitat_keys[key] = revision
	if readiness_tracker != null:
		readiness_tracker.invalidate()
	return 0


func compute_readiness_metrics(
	relief_active: bool,
	focus_tile: Vector2i,
	qcfg: Dictionary,
	revision: int,
	resident_tiles: Dictionary,
	base_pending: int,
	foliage_stable_frames: int
) -> Dictionary:
	var hab_configured: bool = (
		micro_runtime != null
		and is_instance_valid(micro_runtime)
		and micro_runtime.has_method("stream_habitat_tile_v5")
		and (not micro_runtime.has_method("is_habitat_v5_configured") or bool(micro_runtime.call("is_habitat_v5_configured")))
		and max_habitat_per_call > 0
	)
	var desired_hab: int = 0
	var missing_hab: int = 0
	var hab_rev: int = maxi(1, revision + 1)
	if hab_configured and relief_active:
		var hab_r: int = int(qcfg.get("habitat_radius", 3))
		var hab_r_sq: int = hab_r * hab_r
		for dz: int in range(-hab_r, hab_r + 1):
			for dx: int in range(-hab_r, hab_r + 1):
				if dx * dx + dz * dz > hab_r_sq:
					continue
				desired_hab += 1
				var tx: int = focus_tile.x + dx
				var tz: int = focus_tile.y + dz
				var hk: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tx, tz)
				if loaded_habitat_keys.has(hk):
					continue
				if int(attempted_empty_habitat_keys.get(hk, -1)) == hab_rev:
					continue
				var tk_h: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
				if resident_tiles.has(tk_h) or base_pending > 0:
					missing_hab += 1

	return {
		"configured": hab_configured,
		"loaded_habitat_tiles": loaded_habitat_keys.size(),
		"desired_habitat_tiles": desired_hab,
		"missing_habitat_tiles": missing_hab,
		"dirty_reground_tiles": dirty_habitat_keys.size(),
		"pending_evictions": pending_habitat_evictions.size(),
		"worker_pending": not pending_habitat_sample.is_empty(),
		"install_pending": not pending_habitat_install.is_empty(),
		"render_pending": has_render_work(),
		"worker_results_accepted": habitat_worker_results_accepted,
		"stable_frames": foliage_stable_frames,
	}


func clear(host, readiness_tracker) -> void:
	cancel_install(readiness_tracker)
	# Evict any habitat tiles we streamed into an externally owned micro_runtime
	if micro_runtime != null and is_instance_valid(micro_runtime):
		bind_exclusions(Callable())
		if micro_runtime.has_method("evict_habitat_tile_v5"):
			for hk_v: Variant in loaded_habitat_keys.keys():
				micro_runtime.call("evict_habitat_tile_v5", str(hk_v))
		if habitat_renderer is SeedHabitatRenderer:
			(habitat_renderer as SeedHabitatRenderer).disable_live_budget()
		if owns_micro_runtime:
			if micro_runtime.has_method("clear_world"):
				micro_runtime.call("clear_world")
			if micro_runtime.get_parent() == host:
				host.remove_child(micro_runtime)
			micro_runtime.free()
	micro_runtime = null
	owns_micro_runtime = false
	habitat_renderer = null
	hydrator = null
	loaded_habitat_keys.clear()
	dirty_habitat_keys.clear()
	pending_habitat_evictions.clear()
	attempted_empty_habitat_keys.clear()
	habitat_candidates.clear()
	habitat_candidate_order.clear()
	habitat_candidate_order_dirty = true
	pending_habitat_sample.clear()
	habitat_worker_results_accepted = 0
	habitat_window_dirty = true
	last_habitat_focus_pos = Vector3(INF, INF, INF)
