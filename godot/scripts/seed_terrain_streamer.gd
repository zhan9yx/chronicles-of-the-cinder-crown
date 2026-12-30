class_name SeedTerrainStreamer
extends Node3D

## Unified 5-Channel Multi-Noise Spline Terrain & 4-Ring Horizon Streamer (WP-V02-A).
##
## Thin composition root and backward-compatible public adapter. Cohesive runtime
## responsibilities live in single-owner modules under `res://scripts/terrain_services/`:
## - `tile_demand_planner.gd`       : quality configs, ring ordering, hero/feature envelopes
## - `tile_job_dispatcher.gd`       : deferred legacy queue & staging key selection
## - `tile_resident_cache.gd`       : legacy eviction helpers & mesh cache LRU
## - `terrain_mesh_uploader.gd`     : PBR/semantic materials & ArrayMesh construction
## - `terrain_collision_service.gd` : Jolt heightmap/concave collider build & slicing
## - `terrain_diagnostics.gd`       : legacy/relief/v6 stats aggregation & CommitWindow
## - `terrain_procedural_fallback.gd` & `terrain_scatter_library.gd`
## - `v5_terrain_resident_store.gd` : relief resident/staging tiles, mesh cache, atomic swap
## - `v5_habitat_stream_controller.gd`: relief habitat window, regrounding & live-budget installs
## - `v5_refinement_coordinator.gd` : v0.6/v0.7 refinement scheduling & worker prefetch/poll
## - `v5_visual_readiness_tracker.gd`: visual work queue pump, readiness & stage profiling
## - `v5_legacy_terrain_service.gd` : legacy capital masks, edits persistence & sampling

const HORIZON_SCRIPT = preload("res://scripts/horizon.gd")
const RELIEF_TILE_QUEUE_SCRIPT = preload("res://scripts/seed_relief_tile_queue.gd")
const REFINEMENT_SCHEDULER_SCRIPT = preload("res://scripts/seed_refinement_scheduler.gd")
const HEIGHTMAP_SCRIPT = preload("res://scripts/seed_terrain_heightmap.gd")
const COVERAGE_SCRIPT = preload("res://scripts/seed_terrain_coverage.gd")
const STREAM_BUDGET = preload("res://scripts/seed_terrain_stream_budget.gd")
const STREAMING_GOVERNOR_SCRIPT = preload("res://scripts/performance/streaming_governor.gd")

const TILE_DEMAND_PLANNER = preload("res://scripts/terrain_services/tile_demand_planner.gd")
const TILE_JOB_DISPATCHER = preload("res://scripts/terrain_services/tile_job_dispatcher.gd")
const TILE_RESIDENT_CACHE = preload("res://scripts/terrain_services/tile_resident_cache.gd")
const TERRAIN_MESH_UPLOADER = preload("res://scripts/terrain_services/terrain_mesh_uploader.gd")
const SEED_GROUND_MATERIAL = preload("res://scripts/seed_ground_material.gd")
const TERRAIN_COLLISION_SERVICE = preload("res://scripts/terrain_services/terrain_collision_service.gd")
const TERRAIN_DIAGNOSTICS = preload("res://scripts/terrain_services/terrain_diagnostics.gd")
const TERRAIN_FALLBACK = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")
const TERRAIN_SCATTER_LIBRARY = preload("res://scripts/terrain_services/terrain_scatter_library.gd")

const V5_RESIDENT_STORE = preload("res://scripts/terrain_services/v5_terrain_resident_store.gd")
const V5_HABITAT_CTRL = preload("res://scripts/terrain_services/v5_habitat_stream_controller.gd")
const V5_REFINEMENT_CTRL = preload("res://scripts/terrain_services/v5_refinement_coordinator.gd")
const V5_READINESS_TRACKER = preload("res://scripts/terrain_services/v5_visual_readiness_tracker.gd")
const V5_LEGACY_SVC = preload("res://scripts/terrain_services/v5_legacy_terrain_service.gd")

const TERRAIN_PBR_SHADER_PATH: String = TERRAIN_MESH_UPLOADER.TERRAIN_PBR_SHADER_PATH
const FLORA_SPRIG_WIND_SHADER_PATH: String = TERRAIN_SCATTER_LIBRARY.FLORA_SPRIG_WIND_SHADER_PATH
const DEFAULT_CATALOG_DIR: String = TERRAIN_SCATTER_LIBRARY.DEFAULT_CATALOG_DIR
const DEFAULT_RELIEF_V5_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const CONTACT_DECAL_RECEIVER_LAYER: int = TERRAIN_MESH_UPLOADER.CONTACT_DECAL_RECEIVER_LAYER

const V5_HABITAT_RADIUS_TILES: int = TILE_DEMAND_PLANNER.V5_HABITAT_RADIUS_TILES
const V5_QUALITY_CONFIGS: Dictionary = TILE_DEMAND_PLANNER.V5_QUALITY_CONFIGS
const V5_DEFAULT_HORIZON_RECENTER_M: float = 96.0
const V5_DEFAULT_MAX_DISPATCH_PER_CALL: int = 16
const V5_DEFAULT_MAX_HABITAT_PER_CALL: int = V5_HABITAT_CTRL.DEFAULT_MAX_HABITAT_PER_CALL
const V5_DEFAULT_TRIANGLE_BUDGET: int = 250000
const V5_COLLIDER_SLICE_THRESHOLD_TRIS: int = TERRAIN_COLLISION_SERVICE.COLLIDER_SLICE_THRESHOLD_TRIS
const V5_COLLIDER_PART_TRIS_PER_STEP: int = TERRAIN_COLLISION_SERVICE.COLLIDER_PART_TRIS_PER_STEP
const V5_HEIGHTMAP_PROBE_STEPS: int = TERRAIN_COLLISION_SERVICE.HEIGHTMAP_PROBE_STEPS
const V5_CENTER_OFFSET: Array[Vector3i] = [Vector3i.ZERO]

const CATALOG_SCATTER_POOLS: Dictionary = TERRAIN_SCATTER_LIBRARY.CATALOG_SCATTER_POOLS

const CHUNK_SIZE_M: float = TERRAIN_FALLBACK.CHUNK_SIZE_M
const NEAR_CHUNK_CELLS: int = V5_LEGACY_SVC.NEAR_CHUNK_CELLS
const NEAR_CELL_SIZE_M: float = V5_LEGACY_SVC.NEAR_CELL_SIZE_M
const CHUNK_CELLS: int = TERRAIN_FALLBACK.CHUNK_CELLS
const CELL_SIZE_M: float = TERRAIN_FALLBACK.CELL_SIZE_M
const NEAR_LOD_RADIUS_CHUNKS: int = 2
const MASK_CLEARANCE_M: float = TERRAIN_FALLBACK.MASK_CLEARANCE_M
const LEGACY_IMMEDIATE_RADIUS_CHUNKS: int = 1
const DEFAULT_SITE_PLAN_PATH: String = V5_LEGACY_SVC.DEFAULT_SITE_PLAN_PATH
const DEFAULT_SPAWN_ANCHOR: Vector3 = Vector3(-312.0, 34.0, -520.0)

const BIOME_COASTAL_BAY: int = TERRAIN_FALLBACK.BIOME_COASTAL_BAY
const BIOME_WILDFLOWER_MEADOW: int = TERRAIN_FALLBACK.BIOME_WILDFLOWER_MEADOW
const BIOME_WHISPERING_FOREST: int = TERRAIN_FALLBACK.BIOME_WHISPERING_FOREST
const BIOME_TERRACOTTA_CANYON: int = TERRAIN_FALLBACK.BIOME_TERRACOTTA_CANYON
const BIOME_HIGHLAND_STEPPE: int = TERRAIN_FALLBACK.BIOME_HIGHLAND_STEPPE
const BIOME_BASALT_GORGE: int = TERRAIN_FALLBACK.BIOME_BASALT_GORGE
const BIOME_ALPINE_SNOWPEAK: int = TERRAIN_FALLBACK.BIOME_ALPINE_SNOWPEAK
const BIOME_MARSH_FEN: int = TERRAIN_FALLBACK.BIOME_MARSH_FEN
const BIOME_DEFS: Array[Dictionary] = TERRAIN_FALLBACK.BIOME_DEFS

const QUALITY_STREAM_RADII: Dictionary = TILE_DEMAND_PLANNER.QUALITY_STREAM_RADII
const QUALITY_PHYSICS_RADII: Dictionary = TILE_DEMAND_PLANNER.QUALITY_PHYSICS_RADII
const QUALITY_MAX_RESIDENT: Dictionary = TILE_DEMAND_PLANNER.QUALITY_MAX_RESIDENT
const FALLBACK_CAPITAL_MASKS: Array[Dictionary] = V5_LEGACY_SVC.FALLBACK_CAPITAL_MASKS

const V6_MAX_CACHED_TILE_MESHES: int = V5_RESIDENT_STORE.MAX_CACHED_TILE_MESHES
const V6_DEFAULT_TILE_TRI_BUDGET: int = V5_REFINEMENT_CTRL.DEFAULT_TILE_TRI_BUDGET
const V6_DEFAULT_TOTAL_TRI_BUDGET: int = V5_REFINEMENT_CTRL.DEFAULT_TOTAL_TRI_BUDGET
const V6_NEAR_FIELD_RADIUS_TILES: Dictionary = TILE_DEMAND_PLANNER.V6_NEAR_FIELD_RADIUS_TILES

# Single-owner extracted service instances (zero duplicate mutable state)
var _resident_store: V5_RESIDENT_STORE = V5_RESIDENT_STORE.new()
var _habitat_ctrl: V5_HABITAT_CTRL = V5_HABITAT_CTRL.new()
var _refinement_ctrl: V5_REFINEMENT_CTRL = V5_REFINEMENT_CTRL.new()
var _readiness_tracker: V5_READINESS_TRACKER = V5_READINESS_TRACKER.new()
var _legacy_svc: V5_LEGACY_SVC = V5_LEGACY_SVC.new()

# Coordinator-owned session and scene-root references
var _world_seed: int = 202604
var _seed_lo: int = 202604
var _seed_hi: int = 0
var _quality_tier: String = "High"
var _initialized: bool = false

var _world_gen_node: Node = null
var _terrain_edits_node: Node = null
var _owns_terrain_edits_node: bool = false
var _chunk_jobs_node: Node = null
var _owns_chunk_jobs_node: bool = false
var _rust_world_gen_active: bool = false
var _rust_terrain_edits_active: bool = false
var _rust_chunk_jobs_active: bool = false
var _chunk_jobs_inflight: Dictionary = {} # key -> {rust_job_id, cx, cz, lod, needs_physics, is_near_lod, mode}
var _chunk_jobs_by_id: Dictionary = {} # rust_job_id -> key
var _streaming_governor: SeedStreamingGovernor = null
var _horizon: Horizon = null
var _chunks_root: Node3D = null

var _chunks: Dictionary = {}
var _lru_tick: int = 0
var _terrain_material: Material = null
var _scatter_lib: TERRAIN_SCATTER_LIBRARY = TERRAIN_SCATTER_LIBRARY.new()
var _foliage_sim_time_s: float = 0.0
var _vegetation_coverage: COVERAGE_SCRIPT = COVERAGE_SCRIPT.new()
var _stream_budget: STREAM_BUDGET = STREAM_BUDGET.new()
var _legacy_dirty_scatter: Dictionary = {}
var _legacy_jobs: TILE_JOB_DISPATCHER = TILE_JOB_DISPATCHER.new()
var _legacy_budgeted: bool = false
var _legacy_heading_xz: Vector2 = Vector2(0.0, -1.0)
var _last_stream_frame_usec: int = 0
var _last_center_chunk: Vector2i = Vector2i(0, 0)
var _last_camera_pos: Vector3 = DEFAULT_SPAWN_ANCHOR

# Relief v5 coordinator session & ring-cursor state
var _relief_v5_active: bool = false
var _v5_plan_dict: Dictionary = {}
var _v5_plan_json: String = ""
var _v5_options: Dictionary = {}
var _v5_world_gen_node: Node = null
var _owns_v5_world_gen: bool = false
var _v5_horizon_node: Node = null
var _owns_v5_horizon: bool = false
var _v5_queue: RELIEF_TILE_QUEUE_SCRIPT = null
var _v5_tiles_root: Node3D = null
var _v5_staging_root: Node3D = null
var _v5_hero_aabbs_xz: Array[Array] = []
var _v5_multispan_aabbs_xz: Array[Array] = []
var _v5_canonical_support_lods: Dictionary[Vector2i, int] = {}
var _v5_pilot_bounds_xz: Array[float] = [-460.0, -610.0, -140.0, -310.0]
var _v5_revision: int = 0
var _v5_rust_dropped_stale: int = 0
var _v5_horizon_built: bool = false
var _v5_horizon_anchor_xz: Vector2 = Vector2.ZERO
var _v5_horizon_recenter_m: float = V5_DEFAULT_HORIZON_RECENTER_M
var _v5_horizon_rebuilds: int = 0
var _v5_horizon_last_ring0_m: float = 224.0
var _v5_last_focus_pos: Vector3 = Vector3.ZERO
var _v5_has_focus: bool = false
var _v5_last_heading_xz: Vector2 = Vector2(0.0, -1.0)
var _v5_max_dispatch_per_call: int = V5_DEFAULT_MAX_DISPATCH_PER_CALL
var _v5_overrides: Dictionary = {}
var _v5_cached_quality_config: Dictionary = {}
var _v5_cached_quality_tier: String = ""
var _v5_immediate_offsets: Dictionary = {}
var _v5_ring_request_cursor: int = 0
var _v5_ring_offsets: Array[Vector3i] = []
var _v5_inflight_limit: int = RELIEF_TILE_QUEUE_SCRIPT.DEFAULT_MAX_INFLIGHT
var _v5_destination_key: String = ""
var _v5_destination_pos: Vector3 = Vector3.ZERO
var _v5_destination_requested_revision: int = -1
var _v5_enqueued_ring_valid: bool = false
var _v5_last_enqueued_focus_tile: Vector2i = Vector2i(2147483647, 2147483647)
var _v5_last_enqueued_revision: int = -1
var _v5_last_enqueued_tier: String = ""

# Zero-storage compatibility forwarding properties (single mutable owner in v5_*.gd services)
var _v5_resident_tiles: Dictionary:
	get:
		return _resident_store.resident_tiles
var _v6_duplicate_model_loads: int:
	get:
		return _resident_store.duplicate_model_loads
var _v5_loaded_habitat_keys: Dictionary:
	get:
		return _habitat_ctrl.loaded_habitat_keys
var _v5_dirty_habitat_keys: Dictionary:
	get:
		return _habitat_ctrl.dirty_habitat_keys
var _v5_max_habitat_per_call: int:
	get:
		return _habitat_ctrl.max_habitat_per_call
	set(v):
		_habitat_ctrl.max_habitat_per_call = v
var _v5_habitat_renderer: Node:
	get:
		return _habitat_ctrl.habitat_renderer
	set(v):
		_habitat_ctrl.habitat_renderer = v
var _v5_last_habitat_focus_pos: Vector3:
	get:
		return _habitat_ctrl.last_habitat_focus_pos
	set(v):
		_habitat_ctrl.last_habitat_focus_pos = v
var profile_visual_work: bool:
	get:
		return _readiness_tracker.profile_visual_work
	set(v):
		_readiness_tracker.profile_visual_work = v
var visual_work_stage_usec: Dictionary:
	get:
		return _readiness_tracker.visual_work_stage_usec
	set(v):
		_readiness_tracker.visual_work_stage_usec = v
var _capital_masks: Array[Dictionary]:
	get:
		return _legacy_svc.capital_masks
var _terrain_edits: Array[Dictionary]:
	get:
		return _legacy_svc.terrain_edits
var _edit_revision: int:
	get:
		return _legacy_svc.edit_revision


func get_v5_service_state_owners() -> Dictionary:
	var owners: Dictionary = {}
	var services: Array = [
		["v5_terrain_resident_store", V5_RESIDENT_STORE.get_state_owner_keys()],
		["v5_habitat_stream_controller", V5_HABITAT_CTRL.get_state_owner_keys()],
		["v5_refinement_coordinator", V5_REFINEMENT_CTRL.get_state_owner_keys()],
		["v5_visual_readiness_tracker", V5_READINESS_TRACKER.get_state_owner_keys()],
		["v5_legacy_terrain_service", V5_LEGACY_SVC.get_state_owner_keys()],
	]
	for pair: Array in services:
		var sid: String = str(pair[0])
		for key: String in (pair[1] as PackedStringArray):
			owners[key] = sid
	return owners


func _process(delta: float) -> void:
	if not _legacy_dirty_scatter.is_empty():
		var key: String = str(_legacy_dirty_scatter.keys()[0])
		_legacy_dirty_scatter.erase(key)
		if _chunks.has(key):
			var rec: Dictionary = _chunks[key]
			var origin: Vector3 = rec["origin"]
			var result: Dictionary = _build_chunk_scatter(
				rec["node"],
				rec["scatter_heights"],
				rec["scatter_biomes"],
				rec["cells"],
				rec["cell_size_m"],
				origin.x,
				origin.z,
				_legacy_svc.masks_affecting_chunk(origin.x, origin.z)
			)
			rec["scatter_count"] = result["total"]
			rec["ore_count"] = result["ore_count"]
	if _legacy_budgeted and _initialized and _legacy_jobs.get_deferred_count() > 0:
		pump_legacy_streaming(STREAM_BUDGET.STEADY_BUDGET_MS)
	var foliage: Array[ShaderMaterial] = _scatter_lib.get_foliage_materials()
	if not _initialized or foliage.is_empty():
		return
	_foliage_sim_time_s += maxf(delta, 0.0)
	for fmat: ShaderMaterial in foliage:
		if fmat != null:
			fmat.set_shader_parameter("sim_time", _foliage_sim_time_s)


func _exit_tree() -> void:
	clear_terrain()


# ------------------------------------------------------------------------------
# Public API (Legacy WP-V02-A Streamer & Shared Accessors)
# ------------------------------------------------------------------------------

func init_terrain(world_seed: int, capital_masks: Array, quality_tier: String = "High") -> Dictionary:
	clear_terrain(true)

	_world_seed = world_seed
	_seed_lo = world_seed & 0xFFFFFFFF
	_seed_hi = (world_seed >> 32) & 0xFFFFFFFF
	_quality_tier = _normalize_quality(quality_tier)
	_ensure_streaming_governor().set_quality_tier(_quality_tier)
	_legacy_svc.reset_for_init()
	_lru_tick = 1
	_last_camera_pos = DEFAULT_SPAWN_ANCHOR

	_load_capital_masks(capital_masks)
	_init_rust_nodes()
	_ensure_shared_resources()

	_chunks_root = Node3D.new()
	_chunks_root.name = "ProceduralTerrainChunks"
	add_child(_chunks_root)

	# Build ONE contiguous Ring 0 disk around the initial anchor (zero floating disconnected chunks!)
	var center: Vector2i = world_to_chunk(DEFAULT_SPAWN_ANCHOR)
	_last_center_chunk = center
	var init_radius: int = 3
	var near_r_sq: int = NEAR_LOD_RADIUS_CHUNKS * NEAR_LOD_RADIUS_CHUNKS
	var phys_r_sq: int = 2 * 2
	for dz: int in range(-init_radius, init_radius + 1):
		for dx: int in range(-init_radius, init_radius + 1):
			var d2: int = dx * dx + dz * dz
			if d2 > init_radius * init_radius + 1:
				continue
			var cx: int = center.x + dx
			var cz: int = center.y + dz
			var is_near_lod: bool = d2 <= near_r_sq
			var with_phys: bool = d2 <= phys_r_sq
			_build_and_store_chunk(cx, cz, with_phys, is_near_lod)

	# Mount 4-Ring Continuous Far Horizon (Rings 1..3 covering Ring 0 outer edge -> 4500m)
	var horizon_info: Dictionary = _mount_continuous_horizon(DEFAULT_SPAWN_ANCHOR)

	_initialized = true
	return {
		"ok": true,
		"world_seed": _world_seed,
		"rust_world_gen_active": _rust_world_gen_active,
		"rust_terrain_edits_active": _rust_terrain_edits_active,
		"rust_chunk_jobs_active": _rust_chunk_jobs_active,
		"chunk_count": _chunks.size(),
		"horizon_attached": bool(horizon_info.get("ok", false)),
		"horizon_ring_count": int(horizon_info.get("ring_count", 0)),
		"active_biomes": _collect_active_biomes(),
		"stats": get_stats(),
	}


func update_around(camera_pos: Vector3, quality_tier: String = "") -> Dictionary:
	if not _initialized:
		init_terrain(_world_seed, [], quality_tier if not quality_tier.is_empty() else _quality_tier)
	elif not quality_tier.strip_edges().is_empty():
		_quality_tier = _normalize_quality(quality_tier)

	var travel_xz := Vector2(camera_pos.x - _last_camera_pos.x, camera_pos.z - _last_camera_pos.z)
	if travel_xz.length_squared() > 0.0625:
		_legacy_heading_xz = travel_xz.normalized()
	_last_camera_pos = camera_pos
	var center: Vector2i = world_to_chunk(camera_pos)
	_last_center_chunk = center
	_lru_tick += 1

	var stream_r: int = int(QUALITY_STREAM_RADII.get(_quality_tier, 8))
	var phys_r: int = mini(stream_r, int(QUALITY_PHYSICS_RADII.get(_quality_tier, 4)))
	var phys_r_sq: int = phys_r * phys_r
	var near_r_sq: int = NEAR_LOD_RADIUS_CHUNKS * NEAR_LOD_RADIUS_CHUNKS
	var near_hyst_sq: int = (NEAR_LOD_RADIUS_CHUNKS + 1) * (NEAR_LOD_RADIUS_CHUNKS + 1)
	var evict_r_sq: int = (stream_r + 1) * (stream_r + 1)

	var loaded_this_call: int = 0
	var unloaded_this_call: int = 0
	var deferred_this_call: int = 0
	var call_build_ms: float = 0.0
	if _legacy_budgeted:
		_legacy_jobs.drop_deferred_outside(center, stream_r * stream_r)

	for item: Vector3i in TILE_DEMAND_PLANNER.legacy_ring_coords(center, stream_r):
		var cx: int = item.x
		var cz: int = item.y
		var d2: int = item.z
		var need_phys: bool = d2 <= phys_r_sq
		var want_near_lod: bool = d2 <= near_r_sq
		var key: String = _chunk_key(cx, cz)
		var defer: bool = _legacy_budgeted and maxi(absi(cx - center.x), absi(cz - center.y)) > LEGACY_IMMEDIATE_RADIUS_CHUNKS
		if _chunks.has(key):
			var rec: Dictionary = _chunks[key] as Dictionary
			rec["last_used"] = _lru_tick
			var is_near_now: bool = bool(rec.get("is_near_lod", false))
			var need_lod_rebuild: bool = (want_near_lod and not is_near_now) or (is_near_now and d2 > near_hyst_sq)
			if need_lod_rebuild and defer:
				_legacy_jobs.defer_legacy_build(key, cx, cz, _legacy_priority(cx, cz, center), d2)
				deferred_this_call += 1
			elif need_lod_rebuild:
				var t0_l: int = Time.get_ticks_usec()
				_evict_chunk(key, false)
				_build_and_store_chunk(cx, cz, need_phys, want_near_lod)
				call_build_ms += float(Time.get_ticks_usec() - t0_l) / 1000.0
				loaded_this_call += 1
			else:
				var has_phys: bool = bool(rec.get("has_physics", false))
				if need_phys and not has_phys:
					TERRAIN_COLLISION_SERVICE.attach_chunk_physics(rec)
				elif not need_phys and has_phys:
					TERRAIN_COLLISION_SERVICE.detach_chunk_physics(rec)
		elif defer:
			_legacy_jobs.defer_legacy_build(key, cx, cz, _legacy_priority(cx, cz, center), d2)
			deferred_this_call += 1
		else:
			var t0: int = Time.get_ticks_usec()
			_build_and_store_chunk(cx, cz, need_phys, want_near_lod)
			call_build_ms += float(Time.get_ticks_usec() - t0) / 1000.0
			loaded_this_call += 1

	for key: String in TILE_RESIDENT_CACHE.legacy_out_of_radius_keys(_chunks, center, evict_r_sq):
		_evict_chunk(key)
		unloaded_this_call += 1
	var max_res: int = int(QUALITY_MAX_RESIDENT.get(_quality_tier, 320))
	for key: String in TILE_RESIDENT_CACHE.legacy_lru_overflow_keys(_chunks, max_res, _lru_tick):
		_evict_chunk(key)
		unloaded_this_call += 1

	var ring0_outer_m: float = minf(256.0, float(stream_r) * CHUNK_SIZE_M)
	var horizon_sync: Dictionary = {}
	if _horizon != null and is_instance_valid(_horizon):
		horizon_sync = _horizon.sync_camera(camera_pos, ring0_outer_m)

	var counts: Dictionary = TERRAIN_DIAGNOSTICS.legacy_chunk_counts(_chunks)
	return {
		"ok": true,
		"center_chunk": center,
		"quality_tier": _quality_tier,
		"stream_radius_chunks": stream_r,
		"physics_radius_chunks": phys_r,
		"loaded_this_call": loaded_this_call,
		"unloaded_this_call": unloaded_this_call,
		"deferred_this_call": deferred_this_call,
		"pending_builds": _legacy_jobs.get_deferred_count(),
		"chunk_count": _chunks.size(),
		"near_1m_chunk_count": int(counts["near"]),
		"mid_2m_chunk_count": int(counts["mid"]),
		"physics_chunk_count": int(counts["physics"]),
		"call_build_ms": call_build_ms,
		"avg_chunk_build_ms": (_legacy_svc.total_build_time_ms / float(maxi(1, _legacy_svc.total_chunks_built))),
		"horizon_synced": bool(horizon_sync.get("ok", false)),
		"horizon_rebuilt_rings": horizon_sync.get("rebuilt_rings", []),
		"active_biomes": _collect_active_biomes(),
	}


func set_legacy_budgeted_streaming(enabled: bool) -> void:
	_legacy_budgeted = enabled
	if not enabled:
		_legacy_jobs.clear_deferred_builds()


func is_legacy_budgeted_streaming() -> bool:
	return _legacy_budgeted


func get_legacy_pending_count() -> int:
	return _legacy_jobs.get_deferred_count()


func pump_legacy_streaming(max_commit_ms: float = STREAM_BUDGET.STEADY_BUDGET_MS) -> Dictionary:
	var t0: int = Time.get_ticks_usec()
	var center: Vector2i = _last_center_chunk
	var gov: SeedStreamingGovernor = _ensure_streaming_governor()
	_stream_budget.begin_frame(_last_camera_pos, _stream_frame_delta_s(), _legacy_jobs.count_deferred_at_most(STREAM_BUDGET.PRIORITY_IMMEDIATE))
	var resolved_ms: float = maxf(_stream_budget.resolve_frame_budget_ms(max_commit_ms), 0.25)
	var gov_frame: Dictionary = gov.begin_frame(resolved_ms)
	var budget_ms: float = minf(resolved_ms, maxf(float(gov_frame.get("effective_budget_ms", resolved_ms)), 0.25))
	var stream_r: int = int(QUALITY_STREAM_RADII.get(_quality_tier, 8))
	var phys_r: int = mini(stream_r, int(QUALITY_PHYSICS_RADII.get(_quality_tier, 4)))
	var near_r_sq: int = NEAR_LOD_RADIUS_CHUNKS * NEAR_LOD_RADIUS_CHUNKS
	var near_hyst_sq: int = (NEAR_LOD_RADIUS_CHUNKS + 1) * (NEAR_LOD_RADIUS_CHUNKS + 1)
	var built: int = 0
	var dispatched_rust: int = 0
	var polled_rust: int = 0

	if _initialized and _rust_chunk_jobs_active:
		# 1. Poll finished Rust worker chunk jobs and commit safely within budget.
		var ready_jobs: Array[Dictionary] = _poll_rust_chunk_jobs(8, "legacy")
		polled_rust = ready_jobs.size()
		for rj: Dictionary in ready_jobs:
			var r_cx: int = int(rj["cx"])
			var r_cz: int = int(rj["cz"])
			var r_dx: int = r_cx - center.x
			var r_dz: int = r_cz - center.y
			var r_d2: int = r_dx * r_dx + r_dz * r_dz
			if r_d2 > stream_r * stream_r:
				continue
			var r_pclass: int = _gov_priority_for_legacy_d2(r_d2)
			var r_avg_ms: float = _legacy_svc.total_build_time_ms / float(maxi(1, _legacy_svc.total_chunks_built))
			if built > 0 and (STREAM_BUDGET.elapsed_ms(t0) + r_avg_ms > budget_ms or not gov.can_spend(r_pclass, r_avg_ms)):
				_legacy_jobs.defer_legacy_build(str(rj["key"]), r_cx, r_cz, _legacy_priority(r_cx, r_cz, center), r_d2)
				gov.record_deferred()
				continue
			var r_want_near: bool = r_d2 <= near_r_sq
			var r_key: String = _chunk_key(r_cx, r_cz)
			var b0_usec: int = Time.get_ticks_usec()
			if _chunks.has(r_key):
				var r_is_near: bool = bool((_chunks[r_key] as Dictionary).get("is_near_lod", false))
				if not ((r_want_near and not r_is_near) or (r_is_near and r_d2 > near_hyst_sq)):
					continue
				_evict_chunk(r_key, false)
			_build_and_store_chunk(r_cx, r_cz, r_d2 <= phys_r * phys_r, r_want_near)
			gov.record_spend(r_pclass, float(Time.get_ticks_usec() - b0_usec) / 1000.0)
			built += 1

		# 2. Offload queued legacy chunk meshing jobs to Rust worker threads.
		var max_dispatch: int = maxi(1, int(gov.get_throttle_state().get("max_threaded_loads", 4)))
		while dispatched_rust < max_dispatch and _legacy_jobs.get_deferred_count() > 0:
			var next_job: Dictionary = _legacy_jobs.take_next_deferred_build()
			var d_cx: int = int(next_job["cx"])
			var d_cz: int = int(next_job["cz"])
			var d_dx: int = d_cx - center.x
			var d_dz: int = d_cz - center.y
			var d_d2: int = d_dx * d_dx + d_dz * d_dz
			if d_d2 > stream_r * stream_r:
				continue
			var d_pclass: int = _gov_priority_for_legacy_d2(d_d2)
			if not gov.is_priority_allowed_under_throttle(d_pclass):
				_legacy_jobs.defer_legacy_build(str(next_job["key"]), d_cx, d_cz, int(next_job["priority"]), d_d2)
				gov.record_deferred()
				break
			var d_lod: int = 0 if d_d2 <= near_r_sq else 1
			if _enqueue_rust_chunk_job(str(next_job["key"]), d_cx, d_cz, int(next_job["priority"]), d_d2, d_lod, d_d2 <= phys_r * phys_r, d_d2 <= near_r_sq, "legacy"):
				dispatched_rust += 1
		if dispatched_rust > 0:
			_dispatch_rust_chunk_jobs(dispatched_rust)
	else:
		# Pure GDScript / headless fallback when SeedChunkJobsNode GDExtension is unavailable.
		while _initialized and _legacy_jobs.get_deferred_count() > 0:
			var avg_ms: float = _legacy_svc.total_build_time_ms / float(maxi(1, _legacy_svc.total_chunks_built))
			if built > 0 and STREAM_BUDGET.elapsed_ms(t0) + avg_ms > budget_ms:
				gov.record_deferred()
				break
			var job: Dictionary = _legacy_jobs.take_next_deferred_build()
			var cx: int = int(job["cx"])
			var cz: int = int(job["cz"])
			var dx: int = cx - center.x
			var dz: int = cz - center.y
			var d2: int = dx * dx + dz * dz
			if d2 > stream_r * stream_r:
				continue
			var pclass: int = _gov_priority_for_legacy_d2(d2)
			if built > 0 and not gov.can_spend(pclass, avg_ms):
				_legacy_jobs.defer_legacy_build(str(job["key"]), cx, cz, int(job["priority"]), d2)
				gov.record_deferred()
				break
			var want_near_lod: bool = d2 <= near_r_sq
			var key: String = _chunk_key(cx, cz)
			var c0_usec: int = Time.get_ticks_usec()
			if _chunks.has(key):
				var is_near_now: bool = bool((_chunks[key] as Dictionary).get("is_near_lod", false))
				if not ((want_near_lod and not is_near_now) or (is_near_now and d2 > near_hyst_sq)):
					continue
				_evict_chunk(key, false)
			_build_and_store_chunk(cx, cz, d2 <= phys_r * phys_r, want_near_lod)
			gov.record_spend(pclass, float(Time.get_ticks_usec() - c0_usec) / 1000.0)
			built += 1

	var elapsed_ms: float = STREAM_BUDGET.elapsed_ms(t0)
	_stream_budget.record_frame_ms(elapsed_ms)
	return {
		"ok": true,
		"built": built,
		"remaining": _legacy_jobs.get_deferred_count(),
		"rust_chunk_jobs_active": _rust_chunk_jobs_active,
		"rust_dispatched": dispatched_rust,
		"rust_polled": polled_rust,
		"elapsed_ms": elapsed_ms,
		"budget_ms": budget_ms,
		"burst": _stream_budget.is_burst(),
		"governor": gov.get_frame_budget_status(),
	}


func get_stream_budget_telemetry() -> Dictionary:
	var out: Dictionary = _stream_budget.get_telemetry()
	out["governor"] = _ensure_streaming_governor().get_frame_budget_status()
	out["rust_chunk_jobs_active"] = _rust_chunk_jobs_active
	return out


func _legacy_priority(cx: int, cz: int, center: Vector2i) -> int:
	return STREAM_BUDGET.classify_priority(Vector2i(cx, cz), center, _legacy_heading_xz, STREAM_BUDGET.DEFAULT_VIEW_COS, LEGACY_IMMEDIATE_RADIUS_CHUNKS)


func _stream_frame_delta_s() -> float:
	var now: int = Time.get_ticks_usec()
	var delta_s: float = STREAM_BUDGET.MIN_FRAME_DELTA_S if _last_stream_frame_usec <= 0 else float(now - _last_stream_frame_usec) * 0.000001
	_last_stream_frame_usec = now
	return delta_s


func sample_environment(world_pos: Vector3) -> Dictionary:
	if _relief_v5_active:
		return {"biome_name_cn": "山地地貌", "in_capital_bounds": true, "temperature_c": 16.5, "relief_v5": true}
	return sample_biome_and_height(world_pos)


func sample_biome_and_height(world_pos: Vector3) -> Dictionary:
	return _legacy_svc.sample_biome_and_height(self, world_pos)


func sample_wilderness_biome_and_ground(world_pos: Vector3, streamed_support: bool = false) -> Dictionary:
	return _legacy_svc.sample_wilderness_biome_and_ground(self, world_pos, streamed_support)


func apply_terrain_edit(world_pos: Vector3, radius_m: float, delta_y: float) -> Dictionary:
	var res: Dictionary = _legacy_svc.apply_terrain_edit(self, world_pos, radius_m, delta_y)
	if bool(res.get("ok", false)) and _rust_chunk_jobs_active:
		var rev: int = int(res.get("rev", _legacy_svc.edit_revision))
		for coord: Vector2i in V5_LEGACY_SVC.chunk_coords_overlapping_circle(world_pos.x, world_pos.z, clampf(radius_m, 0.5, 96.0) + CELL_SIZE_M):
			_invalidate_rust_chunk_job(coord.x, coord.y, rev)
	return res


func notify_external_terrain_edit(
	world_pos: Vector3,
	radius_m: float = 4.0,
	delta_y: float = -1.2,
	revision: int = -1,
	affected_bricks: Array = []
) -> Dictionary:
	if _relief_v5_active:
		if world_pos.is_finite() and absf(delta_y) >= 0.01:
			return apply_relief_edit_v5({
				"kind": "crater" if delta_y < 0.0 else "fill",
				"x": world_pos.x,
				"y": world_pos.y,
				"z": world_pos.z,
				"radius_m": clampf(radius_m, 0.5, 96.0),
				"delta_y": clampf(delta_y, -64.0, 64.0),
			})
		var rev_num: int = revision if revision > 0 else (_v5_revision + 1)
		_v5_revision = maxi(_v5_revision, rev_num)
		_v5_enqueued_ring_valid = false
		_readiness_tracker.invalidate()
		if _v5_queue != null:
			_v5_queue.set_expected_revision(_v5_revision)
		for b_v: Variant in affected_bricks:
			if b_v is Array and (b_v as Array).size() >= 3:
				var ba: Array = b_v as Array
				_invalidate_rust_chunk_job(int(ba[0]), int(ba[2]), _v5_revision)
		return {"ok": true, "mode": "relief_v5", "revision": _v5_revision, "invalidated_bricks": affected_bricks.size()}

	if _initialized and world_pos.is_finite() and absf(delta_y) >= 0.01:
		return apply_terrain_edit(world_pos, radius_m, delta_y)

	var rebuilt: int = 0
	var rev_applied: int = revision if revision > 0 else (_legacy_svc.edit_revision + 1)
	for b_v: Variant in affected_bricks:
		if b_v is Array and (b_v as Array).size() >= 3:
			var ba: Array = b_v as Array
			var cx: int = int(ba[0])
			var cz: int = int(ba[2])
			_invalidate_rust_chunk_job(cx, cz, rev_applied)
			var key: String = _chunk_key(cx, cz)
			if _chunks.has(key):
				var old_rec: Dictionary = _chunks[key] as Dictionary
				var keep_phys: bool = bool(old_rec.get("has_physics", false))
				var keep_near: bool = bool(old_rec.get("is_near_lod", false))
				var old_lru: int = int(old_rec.get("last_used", _lru_tick))
				_evict_chunk(key, false)
				var rec: Dictionary = _build_and_store_chunk(cx, cz, keep_phys, keep_near)
				rec["last_used"] = old_lru
				rebuilt += 1
	return {"ok": true, "mode": "legacy", "revision": rev_applied, "rebuilt_chunk_count": rebuilt}


func serialize_edits_json() -> String:
	return _legacy_svc.serialize_edits_json(_world_seed)


func restore_edits_json(json_text: String) -> bool:
	return _legacy_svc.restore_edits_json(self, json_text)


func clear_terrain(preserve_shared_injections: bool = false) -> void:
	_clear_relief_v5_state()
	_vegetation_coverage.clear()
	_legacy_dirty_scatter.clear()
	_legacy_jobs.clear_deferred_builds()
	_stream_budget.reset_focus()
	_last_stream_frame_usec = 0

	if _horizon != null and is_instance_valid(_horizon):
		_horizon.detach_from_world()
		if _horizon.get_parent() == self:
			remove_child(_horizon)
		_horizon.free()
	_horizon = null

	var keys: Array = _chunks.keys()
	for key_v: Variant in keys:
		_evict_chunk(str(key_v), false)
	_chunks.clear()

	if _chunks_root != null and is_instance_valid(_chunks_root):
		if _chunks_root.get_parent() == self:
			remove_child(_chunks_root)
		_chunks_root.free()
	_chunks_root = null

	if _world_gen_node != null and is_instance_valid(_world_gen_node):
		if _world_gen_node.get_parent() == self:
			remove_child(_world_gen_node)
		_world_gen_node.free()
	_world_gen_node = null
	_rust_world_gen_active = false

	_teardown_chunk_jobs_node(preserve_shared_injections)

	if _terrain_edits_node != null and is_instance_valid(_terrain_edits_node):
		if _owns_terrain_edits_node:
			if _terrain_edits_node.has_method("reset"):
				_terrain_edits_node.call("reset")
			if _terrain_edits_node.get_parent() == self:
				remove_child(_terrain_edits_node)
			_terrain_edits_node.free()
			_terrain_edits_node = null
			_owns_terrain_edits_node = false
			_rust_terrain_edits_active = false
		elif not preserve_shared_injections:
			_terrain_edits_node = null
			_rust_terrain_edits_active = false
	elif not preserve_shared_injections:
		_terrain_edits_node = null
		_owns_terrain_edits_node = false
		_rust_terrain_edits_active = false

	_legacy_svc.clear_all()
	_scatter_lib.clear()
	_terrain_material = null
	_foliage_sim_time_s = 0.0
	_lru_tick = 0
	_initialized = false


func world_to_chunk(world_pos: Vector3) -> Vector2i:
	return Vector2i(
		int(floor(world_pos.x / CHUNK_SIZE_M)),
		int(floor(world_pos.z / CHUNK_SIZE_M))
	)


func get_chunk_count() -> int:
	if _relief_v5_active:
		return _resident_store.resident_tiles.size()
	return _chunks.size()


func get_chunk_node(cx: int, cz: int) -> Node3D:
	var key: String = _chunk_key(cx, cz)
	if _relief_v5_active:
		if not _resident_store.resident_tiles.has(key):
			return null
		var vrec: Dictionary = _resident_store.resident_tiles[key] as Dictionary
		var vnode_v: Variant = vrec.get("node", null)
		if vnode_v is Node3D and is_instance_valid(vnode_v):
			return vnode_v as Node3D
		return null
	if not _chunks.has(key):
		return null
	var rec: Dictionary = _chunks[key] as Dictionary
	var node_v: Variant = rec.get("node", null)
	if node_v is Node3D and is_instance_valid(node_v):
		return node_v as Node3D
	return null


func get_horizon() -> Horizon:
	if _relief_v5_active and _v5_horizon_node is Horizon and is_instance_valid(_v5_horizon_node):
		return _v5_horizon_node as Horizon
	return _horizon


func get_terrain_material() -> Material:
	return _terrain_material


func get_foliage_materials() -> Array[ShaderMaterial]:
	return _scatter_lib.get_foliage_materials().duplicate()


func set_catalog_dir(dir_path: String) -> void:
	_scatter_lib.set_catalog_dir(dir_path)


func get_loaded_catalog_scatter_ids() -> Dictionary:
	return _scatter_lib.get_loaded_catalog_scatter_ids()


func sync_atmosphere(
	daylight_factor: float,
	sun_dir: Vector3,
	horizon_sky: Color,
	sun_haze: Color,
	wind_vec: Vector3 = Vector3(3.2, 0.0, -1.2),
	sim_time_s: float = -1.0,
	wetness_01: float = 0.0,
	snow_dusting_01: float = 0.0
) -> void:
	var clamped_day: float = clampf(daylight_factor, 0.0, 1.0)
	if sim_time_s >= 0.0:
		_foliage_sim_time_s = sim_time_s

	if _terrain_material is ShaderMaterial:
		var tmat: ShaderMaterial = _terrain_material as ShaderMaterial
		tmat.set_shader_parameter("wetness_global", clampf(wetness_01, 0.0, 1.0))

	for fmat: ShaderMaterial in _scatter_lib.get_foliage_materials():
		if fmat != null:
			fmat.set_shader_parameter("daylight_factor", clamped_day)
			fmat.set_shader_parameter("world_wind_vector", wind_vec)
			fmat.set_shader_parameter("wet_gloss_01", clampf(wetness_01, 0.0, 1.0))
			fmat.set_shader_parameter("snow_dusting_01", clampf(snow_dusting_01, 0.0, 1.0))
			if sim_time_s >= 0.0:
				fmat.set_shader_parameter("sim_time", _foliage_sim_time_s)

	if _horizon != null and is_instance_valid(_horizon):
		_horizon.sync_atmosphere(clamped_day, sun_dir, horizon_sky, sun_haze, wind_vec, sim_time_s)


func set_vegetation_exclusions(source_id: String, records: Array) -> void:
	var changed: Array[Vector2i] = _vegetation_coverage.replace_source(source_id, records)
	if changed.is_empty():
		return
	var affected: Dictionary = {}
	for tile: Vector2i in changed:
		for z: int in range(-1, 2):
			for x: int in range(-1, 2):
				affected[tile + Vector2i(x, z)] = true
	for tile: Vector2i in affected:
		_habitat_ctrl.invalidate_excluded_tile(tile, _resident_store, _readiness_tracker)
		_invalidate_legacy_scatter(tile)
	if is_instance_valid(_v5_horizon_node) and _v5_horizon_node.has_method("invalidate_vegetation_coverage"):
		_v5_horizon_node.call("invalidate_vegetation_coverage")
	_readiness_tracker.invalidate()


func is_vegetation_excluded(world_pos: Vector3, margin_m: float = 0.0) -> bool:
	return _vegetation_coverage.is_excluded(world_pos, margin_m)


func _invalidate_legacy_scatter(tile: Vector2i) -> void:
	var key: String = _chunk_key(tile.x, tile.y)
	if not _chunks.has(key) or _legacy_dirty_scatter.has(key):
		return
	var rec: Dictionary = _chunks[key]
	var chunk: Node3D = rec["node"]
	for mesh: Node in chunk.get_children():
		if mesh is MultiMeshInstance3D:
			chunk.remove_child(mesh)
			mesh.queue_free()
	rec["scatter_count"] = 0
	rec["ore_count"] = 0
	_legacy_dirty_scatter[key] = true


func get_capital_masks() -> Array[Dictionary]:
	return _legacy_svc.capital_masks.duplicate(true)


func is_rust_world_gen_active() -> bool:
	return _rust_world_gen_active


func is_rust_terrain_edits_active() -> bool:
	return _rust_terrain_edits_active


func is_rust_chunk_jobs_active() -> bool:
	return _rust_chunk_jobs_active


func get_terrain_edits_node() -> Node:
	return _terrain_edits_node


func set_shared_terrain_edits_node(node: Node, take_ownership: bool = false) -> bool:
	if _terrain_edits_node == node and _terrain_edits_node != null and is_instance_valid(_terrain_edits_node):
		_rust_terrain_edits_active = (
			_terrain_edits_node.has_method("stage_edit_set_json")
			and _terrain_edits_node.has_method("commit_token")
		)
		return _rust_terrain_edits_active
	if _terrain_edits_node != null and is_instance_valid(_terrain_edits_node) and _owns_terrain_edits_node:
		if _terrain_edits_node.get_parent() == self:
			remove_child(_terrain_edits_node)
		_terrain_edits_node.free()
	_terrain_edits_node = node if (node != null and is_instance_valid(node)) else null
	_owns_terrain_edits_node = take_ownership and _terrain_edits_node != null
	if _owns_terrain_edits_node and _terrain_edits_node.get_parent() == null:
		add_child(_terrain_edits_node)
	_rust_terrain_edits_active = (
		_terrain_edits_node != null
		and _terrain_edits_node.has_method("stage_edit_set_json")
		and _terrain_edits_node.has_method("commit_token")
	)
	return _rust_terrain_edits_active


func get_chunk_jobs_node() -> Node:
	return _chunk_jobs_node


func set_chunk_jobs_node(node: Node, take_ownership: bool = false) -> bool:
	if _chunk_jobs_node == node and _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		return _configure_chunk_jobs_node_instance()
	_teardown_chunk_jobs_node(false)
	_chunk_jobs_node = node if (node != null and is_instance_valid(node)) else null
	_owns_chunk_jobs_node = take_ownership and _chunk_jobs_node != null
	if _owns_chunk_jobs_node and _chunk_jobs_node.get_parent() == null:
		add_child(_chunk_jobs_node)
	return _configure_chunk_jobs_node_instance()


func set_streaming_governor(governor: SeedStreamingGovernor) -> void:
	_streaming_governor = governor
	if _streaming_governor != null:
		_streaming_governor.set_quality_tier(_quality_tier)


func get_streaming_governor() -> SeedStreamingGovernor:
	return _ensure_streaming_governor()


func _ensure_streaming_governor() -> SeedStreamingGovernor:
	if _streaming_governor == null:
		_streaming_governor = STREAMING_GOVERNOR_SCRIPT.new()
		_streaming_governor.configure(_quality_tier)
	return _streaming_governor


func report_frame_load(cpu_frame_ms: float, gpu_frame_ms: Variant = "unknown") -> Dictionary:
	return _ensure_streaming_governor().observe_frame_load(cpu_frame_ms, gpu_frame_ms)


func get_edit_count() -> int:
	return _legacy_svc.terrain_edits.size()


func get_stats() -> Dictionary:
	var stats: Dictionary = TERRAIN_DIAGNOSTICS.build_legacy_stats(self)
	stats["rust_chunk_jobs_active"] = _rust_chunk_jobs_active
	stats["chunk_jobs_stats"] = _get_rust_chunk_jobs_stats()
	stats["streaming_governor"] = _ensure_streaming_governor().get_frame_budget_status()
	return stats


# ------------------------------------------------------------------------------
# Internal Initialization, Rust Bridge, Legacy Chunk & Fallback Adapters
# ------------------------------------------------------------------------------

func _normalize_quality(tier: String) -> String:
	return TILE_DEMAND_PLANNER.normalize_quality(tier)


func _resolve_cell_size_at(world_pos: Vector3) -> float:
	var cc: Vector2i = world_to_chunk(world_pos)
	var key: String = _chunk_key(cc.x, cc.y)
	if _chunks.has(key):
		var rec: Dictionary = _chunks[key] as Dictionary
		return float(rec.get("cell_size_m", CELL_SIZE_M))
	var dcx: int = cc.x - _last_center_chunk.x
	var dcz: int = cc.y - _last_center_chunk.y
	if dcx * dcx + dcz * dcz <= NEAR_LOD_RADIUS_CHUNKS * NEAR_LOD_RADIUS_CHUNKS:
		return NEAR_CELL_SIZE_M
	return CELL_SIZE_M


func _init_rust_nodes() -> void:
	if ClassDB.class_exists(&"SeedWorldGenNode"):
		var raw_wg: Variant = ClassDB.instantiate(&"SeedWorldGenNode")
		if raw_wg is Node:
			_world_gen_node = raw_wg as Node
			_world_gen_node.name = "SeedWorldGenNode"
			add_child(_world_gen_node)
			if _world_gen_node.has_method("configure"):
				_world_gen_node.call("configure", _world_seed, 0, -520, 720)
			if _world_gen_node.has_method("set_capital_masks"):
				_world_gen_node.call("set_capital_masks", _legacy_svc.capital_masks)
			_rust_world_gen_active = _world_gen_node.has_method("sample_graded_chunk_grid")

	if _terrain_edits_node != null and is_instance_valid(_terrain_edits_node):
		_rust_terrain_edits_active = (
			_terrain_edits_node.has_method("stage_edit_set_json")
			and _terrain_edits_node.has_method("commit_token")
		)
	elif ClassDB.class_exists(&"SeedTerrainEditsNode"):
		var raw_te: Variant = ClassDB.instantiate(&"SeedTerrainEditsNode")
		if raw_te is Node:
			_terrain_edits_node = raw_te as Node
			_terrain_edits_node.name = "SeedTerrainEditsNode"
			add_child(_terrain_edits_node)
			_owns_terrain_edits_node = true
			_rust_terrain_edits_active = (
				_terrain_edits_node.has_method("stage_edit_set_json")
				and _terrain_edits_node.has_method("commit_token")
			)

	_init_chunk_jobs_node()


func _init_chunk_jobs_node() -> bool:
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		return _configure_chunk_jobs_node_instance()
	if ClassDB.class_exists(&"SeedChunkJobsNode"):
		var raw_cj: Variant = ClassDB.instantiate(&"SeedChunkJobsNode")
		if raw_cj is Node:
			_chunk_jobs_node = raw_cj as Node
			_chunk_jobs_node.name = "SeedChunkJobsNode"
			add_child(_chunk_jobs_node)
			_owns_chunk_jobs_node = true
			return _configure_chunk_jobs_node_instance()
	_rust_chunk_jobs_active = false
	return false


func _configure_chunk_jobs_node_instance() -> bool:
	if _chunk_jobs_node == null or not is_instance_valid(_chunk_jobs_node):
		_rust_chunk_jobs_active = false
		return false
	var has_worker_api: bool = (
		_chunk_jobs_node.has_method("configure_background_worker")
		and _chunk_jobs_node.has_method("enqueue_ring_job")
		and _chunk_jobs_node.has_method("dispatch_background")
		and _chunk_jobs_node.has_method("poll_background")
		and _chunk_jobs_node.has_method("try_commit_job")
	)
	if not has_worker_api:
		_rust_chunk_jobs_active = false
		return false
	var ok_bg: bool = bool(_chunk_jobs_node.call("configure_background_worker", _world_seed, CHUNK_SIZE_M))
	_rust_chunk_jobs_active = ok_bg
	return ok_bg


func _teardown_chunk_jobs_node(preserve_shared: bool) -> void:
	if _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node):
		for job_v: Variant in _chunk_jobs_inflight.values():
			var rid: int = int((job_v as Dictionary).get("rust_job_id", 0))
			if rid > 0 and _chunk_jobs_node.has_method("cancel_job"):
				_chunk_jobs_node.call("cancel_job", rid)
		if _owns_chunk_jobs_node:
			if _chunk_jobs_node.has_method("shutdown"):
				_chunk_jobs_node.call("shutdown")
			if _chunk_jobs_node.get_parent() == self:
				remove_child(_chunk_jobs_node)
			_chunk_jobs_node.free()
			_chunk_jobs_node = null
			_owns_chunk_jobs_node = false
			_rust_chunk_jobs_active = false
		elif not preserve_shared:
			_chunk_jobs_node = null
			_rust_chunk_jobs_active = false
	elif not preserve_shared:
		_chunk_jobs_node = null
		_owns_chunk_jobs_node = false
		_rust_chunk_jobs_active = false
	_chunk_jobs_inflight.clear()
	_chunk_jobs_by_id.clear()


func _enqueue_rust_chunk_job(
	key: String,
	cx: int,
	cz: int,
	ring: int,
	order: int,
	lod: int,
	needs_physics: bool,
	is_near_lod: bool,
	mode: String
) -> bool:
	if not _rust_chunk_jobs_active or _chunk_jobs_node == null or not is_instance_valid(_chunk_jobs_node):
		return false
	if _chunk_jobs_inflight.has(key):
		var existing: Dictionary = _chunk_jobs_inflight[key] as Dictionary
		if int(existing.get("lod", -1)) == lod:
			return false
		var old_id: int = int(existing.get("rust_job_id", 0))
		if old_id > 0 and _chunk_jobs_node.has_method("cancel_job"):
			_chunk_jobs_node.call("cancel_job", old_id)
		_chunk_jobs_by_id.erase(old_id)
	var raw_spec: String = str(_chunk_jobs_node.call("enqueue_ring_job", cx, cz, ring, order, lod))
	var parsed: Variant = JSON.parse_string(raw_spec)
	var rust_id: int = int((parsed as Dictionary).get("job_id", 0)) if parsed is Dictionary else 0
	if rust_id <= 0:
		return false
	_chunk_jobs_inflight[key] = {
		"key": key,
		"rust_job_id": rust_id,
		"cx": cx,
		"cz": cz,
		"lod": lod,
		"needs_physics": needs_physics,
		"is_near_lod": is_near_lod,
		"mode": mode,
	}
	_chunk_jobs_by_id[rust_id] = key
	return true


func _dispatch_rust_chunk_jobs(max_jobs: int) -> int:
	if not _rust_chunk_jobs_active or _chunk_jobs_node == null or not is_instance_valid(_chunk_jobs_node) or max_jobs <= 0:
		return 0
	return int(_chunk_jobs_node.call("dispatch_background", max_jobs))


func _poll_rust_chunk_jobs(max_results: int, mode_filter: String = "") -> Array[Dictionary]:
	var ready_out: Array[Dictionary] = []
	if not _rust_chunk_jobs_active or _chunk_jobs_node == null or not is_instance_valid(_chunk_jobs_node):
		return ready_out
	if _chunk_jobs_inflight.is_empty():
		return ready_out
	var raw_polled: String = str(_chunk_jobs_node.call("poll_background", maxi(1, max_results)))
	var parsed: Variant = JSON.parse_string(raw_polled)
	if not (parsed is Dictionary):
		return ready_out
	for item_v: Variant in ((parsed as Dictionary).get("ready", []) as Array):
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var rust_id: int = int(item.get("job_id", 0))
		var key: String = str(_chunk_jobs_by_id.get(rust_id, ""))
		_chunk_jobs_by_id.erase(rust_id)
		var rec: Dictionary = _chunk_jobs_inflight.get(key, {}) as Dictionary
		if rec.is_empty() or int(rec.get("rust_job_id", -1)) != rust_id:
			if rust_id > 0 and _chunk_jobs_node.has_method("cancel_job"):
				_chunk_jobs_node.call("cancel_job", rust_id)
			continue
		var commit_v: Variant = JSON.parse_string(str(_chunk_jobs_node.call("try_commit_job", rust_id)))
		_chunk_jobs_inflight.erase(key)
		if not (commit_v is Dictionary) or str((commit_v as Dictionary).get("decision", "")) != "committed":
			continue
		if not mode_filter.is_empty() and str(rec.get("mode", "")) != mode_filter:
			continue
		rec["triangle_count"] = int(item.get("triangle_count", 0))
		rec["build_us"] = int(item.get("build_us", 0))
		ready_out.append(rec)
	return ready_out


func _invalidate_rust_chunk_job(cx: int, cz: int, new_rev: int) -> void:
	if not _rust_chunk_jobs_active or _chunk_jobs_node == null or not is_instance_valid(_chunk_jobs_node):
		return
	if _chunk_jobs_node.has_method("invalidate_chunk"):
		_chunk_jobs_node.call("invalidate_chunk", cx, 0, cz, new_rev)
	var key: String = _chunk_key(cx, cz)
	if _chunk_jobs_inflight.has(key):
		var old_id: int = int((_chunk_jobs_inflight[key] as Dictionary).get("rust_job_id", 0))
		_chunk_jobs_by_id.erase(old_id)
		_chunk_jobs_inflight.erase(key)


func _get_rust_chunk_jobs_stats() -> Dictionary:
	if not _rust_chunk_jobs_active or _chunk_jobs_node == null or not is_instance_valid(_chunk_jobs_node):
		return {"active": false, "workers": 0, "in_flight": 0}
	if _chunk_jobs_node.has_method("get_background_stats"):
		var parsed: Variant = JSON.parse_string(str(_chunk_jobs_node.call("get_background_stats")))
		if parsed is Dictionary:
			var out: Dictionary = (parsed as Dictionary).duplicate(true)
			out["active"] = true
			return out
	return {"active": true, "workers": 0, "in_flight": _chunk_jobs_inflight.size()}


static func _gov_priority_for_legacy_d2(d2: int) -> int:
	if d2 <= 2:
		return SeedStreamingGovernor.PRIORITY_NEAR_PLAYER_INTERACTION
	if d2 <= 16:
		return SeedStreamingGovernor.PRIORITY_VISIBLE_FOREGROUND
	return SeedStreamingGovernor.PRIORITY_BACKGROUND_PREWARM


func _mount_continuous_horizon(anchor_pos: Vector3) -> Dictionary:
	_horizon = HORIZON_SCRIPT.new() as Horizon
	_horizon.name = "Horizon4RingController"
	add_child(_horizon)
	var stream_r: int = int(QUALITY_STREAM_RADII.get(_quality_tier, 8))
	var ring0_outer_m: float = minf(256.0, float(stream_r) * CHUNK_SIZE_M)
	return _horizon.attach_to_world(
		self,
		_world_seed,
		_legacy_svc.capital_masks,
		_world_gen_node,
		anchor_pos,
		ring0_outer_m
	)


func _load_capital_masks(input_masks: Array) -> void:
	_legacy_svc.load_capital_masks(input_masks)


func _chunk_key(cx: int, cz: int) -> String:
	return "%d,%d" % [cx, cz]


func _build_and_store_chunk(cx: int, cz: int, with_physics: bool, is_near_lod: bool = false) -> Dictionary:
	return _legacy_svc.build_and_store_chunk(self, cx, cz, with_physics, is_near_lod)


func _evict_chunk(key: String, count_stat: bool = true) -> void:
	_legacy_dirty_scatter.erase(key)
	if not _chunks.has(key):
		return
	var rec: Dictionary = _chunks[key] as Dictionary
	TERRAIN_COLLISION_SERVICE.detach_chunk_physics(rec)
	var node_v: Variant = rec.get("node", null)
	if node_v is Node and is_instance_valid(node_v):
		var n: Node = node_v as Node
		if n.get_parent() != null:
			n.get_parent().remove_child(n)
		n.free()
	rec.clear()
	_chunks.erase(key)
	if count_stat:
		_legacy_svc.total_chunks_evicted += 1


func extract_catalog_lod0_mesh(glb_path: String) -> Dictionary:
	return TERRAIN_SCATTER_LIBRARY.extract_catalog_lod0_mesh(glb_path)


func _ensure_shared_resources() -> void:
	if _terrain_material == null:
		_terrain_material = SEED_GROUND_MATERIAL.shared()
	_scatter_lib.ensure_scatter_resources(_foliage_sim_time_s)


func _build_chunk_scatter(
	chunk_node: Node3D,
	padded_heights: PackedFloat32Array,
	padded_biomes: PackedByteArray,
	cells: int,
	cs: float,
	origin_x: float,
	origin_z: float,
	local_masks: Array[Dictionary]
) -> Dictionary:
	return _scatter_lib.build_chunk_scatter(
		chunk_node, padded_heights, padded_biomes, cells, cs, origin_x, origin_z, local_masks,
		_seed_lo, _seed_hi, _vegetation_coverage
	)


func _collect_active_biomes() -> Array[String]:
	var seen: Dictionary = {}
	for key_v: Variant in _chunks.keys():
		var rec: Dictionary = _chunks[str(key_v)] as Dictionary
		var blist: Array = rec.get("biomes", []) as Array
		for b_v: Variant in blist:
			seen[str(b_v)] = true
	var out: Array[String] = []
	for bd: Dictionary in BIOME_DEFS:
		var bid: String = str(bd["id"])
		if seen.has(bid):
			out.append(bid)
	return out


func _evaluate_procedural_terrain_fallback(wx: float, wz: float) -> Dictionary:
	return TERRAIN_FALLBACK.evaluate(_seed_lo, _seed_hi, wx, wz)


func _sample_chunk_grid_fallback(cx: int, cz: int) -> Dictionary:
	return TERRAIN_FALLBACK.sample_chunk_grid(_seed_lo, _seed_hi, cx, cz)


func _build_stepped_chunk_mesh_fallback(
	padded_heights: PackedFloat32Array,
	padded_biomes: PackedByteArray,
	origin_x: float,
	origin_z: float
) -> Dictionary:
	return TERRAIN_MESH_UPLOADER.build_stepped_chunk_mesh_fallback(_seed_lo, _seed_hi, padded_heights, padded_biomes, origin_x, origin_z)


## Single-spine local ground patch helpers (worker-safe arrays + main-thread upload).
func build_ground_patch_arrays(req: Dictionary) -> Array:
	return TERRAIN_MESH_UPLOADER.build_ground_arrays(req)


func build_ground_patch_mesh(req: Dictionary, material: Material = null) -> ArrayMesh:
	var arrays: Array = TERRAIN_MESH_UPLOADER.build_ground_arrays(req)
	var eff_mat: Material = material if material != null else (_terrain_material if _terrain_material != null else SEED_GROUND_MATERIAL.shared())
	return TERRAIN_MESH_UPLOADER.upload_ground_arrays(arrays, eff_mat)


# ==============================================================================
# v0.5.0 Atomic Multi-Span Relief Terrain Streaming & Editing (WP-050-Q)
# ==============================================================================

func is_relief_v5_active() -> bool:
	return _relief_v5_active


func configure_relief_v5(
	world_gen_node: Node,
	plan_dict: Dictionary,
	horizon_node: Node = null,
	micro_runtime: Node = null,
	hydrator: Object = null,
	options: Dictionary = {}
) -> Dictionary:
	clear_terrain(true)

	_v5_options = options.duplicate(true)
	_world_seed = int(options.get("seed", _world_seed))
	_seed_lo = _world_seed & 0xFFFFFFFF
	_seed_hi = (_world_seed >> 32) & 0xFFFFFFFF
	if options.has("quality_tier"):
		_quality_tier = _normalize_quality(str(options["quality_tier"]))
	if options.get("terrain_edits_node", null) is Node:
		set_shared_terrain_edits_node(options["terrain_edits_node"] as Node, false)
	if options.get("chunk_jobs_node", null) is Node:
		set_chunk_jobs_node(options["chunk_jobs_node"] as Node, false)
	if options.get("streaming_governor", null) is SeedStreamingGovernor:
		set_streaming_governor(options["streaming_governor"] as SeedStreamingGovernor)
	_ensure_streaming_governor().set_quality_tier(_quality_tier)

	var plan_path: String = str(options.get("plan_path", DEFAULT_RELIEF_V5_PLAN_PATH))
	var explicit_json: String = str(options.get("plan_json", ""))
	if not plan_dict.is_empty():
		_v5_plan_dict = plan_dict.duplicate(true)
		_v5_plan_json = explicit_json if not explicit_json.is_empty() else JSON.stringify(_v5_plan_dict)
	else:
		if not explicit_json.is_empty():
			_v5_plan_json = explicit_json
		elif FileAccess.file_exists(plan_path):
			_v5_plan_json = FileAccess.get_file_as_string(plan_path)
		else:
			_v5_plan_json = ""
		if not _v5_plan_json.is_empty():
			var parsed_v: Variant = JSON.parse_string(_v5_plan_json)
			if parsed_v is Dictionary:
				_v5_plan_dict = parsed_v as Dictionary

	if _v5_plan_dict.is_empty() or _v5_plan_json.is_empty():
		return {"ok": false, "active": false, "error": "missing_or_invalid_relief_v5_plan"}

	if world_gen_node != null and is_instance_valid(world_gen_node):
		_v5_world_gen_node = world_gen_node
		_owns_v5_world_gen = false
	elif ClassDB.class_exists(&"SeedWorldGenNode"):
		var raw_wg: Variant = ClassDB.instantiate(&"SeedWorldGenNode")
		if raw_wg is Node:
			_v5_world_gen_node = raw_wg as Node
			_v5_world_gen_node.name = "ReliefV5SeedWorldGenNode"
			add_child(_v5_world_gen_node)
			_owns_v5_world_gen = true

	if _v5_world_gen_node == null or not is_instance_valid(_v5_world_gen_node):
		return {"ok": false, "active": false, "error": "seed_world_gen_node_unavailable"}

	if not _v5_world_gen_node.has_method("configure_relief_v5") or not _v5_world_gen_node.has_method("request_relief_tiles"):
		return {"ok": false, "active": false, "error": "seed_world_gen_node_missing_v5_bindings"}

	var already_cfg: bool = (
		_v5_world_gen_node.has_method("is_relief_v5_configured")
		and bool(_v5_world_gen_node.call("is_relief_v5_configured"))
	)
	var wg_cfg: Dictionary = {"ok": true, "reused": true}
	if not already_cfg or bool(options.get("force_reconfigure_world_gen", false)):
		var wg_opts: Dictionary = {"worker_threads": clampi(int(options.get("worker_threads", 4)), 1, 4)}
		var cfg_v: Variant = _v5_world_gen_node.call("configure_relief_v5", _world_seed, _v5_plan_json, wg_opts)
		if not (cfg_v is Dictionary) or not bool((cfg_v as Dictionary).get("ok", false)):
			var err_msg: String = str((cfg_v as Dictionary).get("error", "configure_relief_v5_failed")) if (cfg_v is Dictionary) else "configure_relief_v5_non_dict"
			_clear_relief_v5_state()
			return {"ok": false, "active": false, "error": err_msg}
		wg_cfg = cfg_v as Dictionary

	var rev_dict: Dictionary = _v5_world_gen_node.call("get_relief_revision_v5") as Dictionary
	_v5_revision = int(rev_dict.get("terrain_edit_revision", 0))
	_v5_rust_dropped_stale = int(rev_dict.get("dropped_stale_count", 0))
	_rust_world_gen_active = true

	_extract_v5_hero_envelopes()

	_v5_overrides = {}
	for okey: String in ["lod0_hero_radius", "lod1_radius", "lod2_radius", "lod3_radius", "evict_pad", "max_resident_tiles", "max_memory_mib", "habitat_radius", "max_inflight"]:
		if options.has(okey):
			_v5_overrides[okey] = options[okey]

	_v5_horizon_recenter_m = clampf(float(options.get("horizon_recenter_m", V5_DEFAULT_HORIZON_RECENTER_M)), 16.0, 256.0)
	_v5_max_dispatch_per_call = clampi(int(options.get("max_dispatch_per_call", V5_DEFAULT_MAX_DISPATCH_PER_CALL)), 2, 48)

	var qcfg: Dictionary = _get_v5_quality_config()
	_v5_inflight_limit = clampi(int(_v5_overrides.get("max_inflight", RELIEF_TILE_QUEUE_SCRIPT.DEFAULT_MAX_INFLIGHT)), 2, 64)
	_v5_queue = RELIEF_TILE_QUEUE_SCRIPT.new()
	_v5_queue.configure({
		"max_resident_tiles": int(_v5_overrides.get("max_resident_tiles", qcfg["max_resident_tiles"])),
		"max_memory_mib": float(_v5_overrides.get("max_memory_mib", RELIEF_TILE_QUEUE_SCRIPT.DEFAULT_MAX_MEMORY_MIB)),
		"max_inflight": _v5_inflight_limit,
		"initial_revision": _v5_revision,
	})
	_init_chunk_jobs_node()

	_terrain_material = SEED_GROUND_MATERIAL.shared()
	if _terrain_material is ShaderMaterial:
		(_terrain_material as ShaderMaterial).set_shader_parameter("use_relief_semantic_channels", true)

	_v5_tiles_root = Node3D.new()
	_v5_tiles_root.name = "ProceduralTerrainChunks"
	_v5_tiles_root.set_meta("relief_category", "terrain")
	_v5_tiles_root.set_meta("relief_v5_active", true)
	add_child(_v5_tiles_root)

	_v5_staging_root = Node3D.new()
	_v5_staging_root.name = "_StagingReliefTiles"
	add_child(_v5_staging_root)

	var horizon_cfg: Dictionary = {}
	if horizon_node != null and is_instance_valid(horizon_node):
		_v5_horizon_node = horizon_node
		_owns_v5_horizon = false
		if _v5_horizon_node.has_method("configure_relief_v5"):
			var r0_outer: float = _get_v5_ring0_outer_m()
			_v5_horizon_last_ring0_m = r0_outer
			var hz_opts: Dictionary = {
				"seed": _world_seed,
				"plan_json": _v5_plan_json,
				"ring0_outer_m": r0_outer,
				"fov_y_deg": float(options.get("fov_y_deg", 72.0)),
				"screen_height_px": float(options.get("screen_height_px", 1080.0)),
				"max_total_triangles": int(options.get("max_horizon_triangles", 120000)),
				"auto_build": false,
			}
			if options.has("horizon_world_root"):
				hz_opts["world_root"] = options["horizon_world_root"]
			if options.has("camera_probes"):
				hz_opts["camera_probes"] = options["camera_probes"]
			var hz_v: Variant = _v5_horizon_node.call("configure_relief_v5", _v5_plan_dict, _v5_world_gen_node, hz_opts)
			if hz_v is Dictionary:
				horizon_cfg = hz_v as Dictionary
			if _v5_horizon_node.has_method("enable_near_tile_residency"):
				_v5_horizon_node.call("enable_near_tile_residency")
			if _v5_horizon_node.has_method("set_vegetation_exclusion_query"):
				_v5_horizon_node.call("set_vegetation_exclusion_query", Callable(self, "is_vegetation_excluded"))

	var habitat_cfg: Dictionary = _habitat_ctrl.configure_runtime(
		self,
		micro_runtime,
		hydrator,
		_world_seed,
		_v5_plan_json,
		_quality_tier,
		int(options.get("max_habitat_tiles_per_frame", V5_DEFAULT_MAX_HABITAT_PER_CALL))
	)

	_lru_tick = 1
	_v5_horizon_built = false
	_v5_horizon_rebuilds = 0
	_v5_has_focus = false
	_relief_v5_active = true
	_initialized = true

	_readiness_tracker.aerial_synced = ProjectSettings.has_setting("shader_globals/seed_sun_dir")
	_refinement_ctrl.configure_base(_quality_tier, _v5_revision)

	return {
		"ok": true,
		"active": true,
		"mode": "relief_v5",
		"seed": _world_seed,
		"quality_tier": _quality_tier,
		"revision": _v5_revision,
		"hero_envelope_count": _v5_hero_aabbs_xz.size(),
		"world_gen_configured": bool(wg_cfg.get("ok", true)),
		"rust_chunk_jobs_active": _rust_chunk_jobs_active,
		"horizon_configured": bool(horizon_cfg.get("ok", false)),
		"habitat_configured": bool(habitat_cfg.get("ok", false)),
		"aerial_synced": _readiness_tracker.aerial_synced,
		"aerial_sync": {"ok": _readiness_tracker.aerial_synced},
		"stats": get_relief_streaming_stats(),
	}


func stream_relief_around(
	focus_pos: Vector3,
	sync_immediate_radius_tiles: int = 1,
	max_commit_ms: float = 2.0
) -> Dictionary:
	var t0_usec: int = Time.get_ticks_usec()
	var interactive: bool = maxf(max_commit_ms, 0.25) <= 3.0
	var budget_ms: float = _begin_relief_frame(focus_pos, max_commit_ms)
	var out: Dictionary = _stream_relief_around_core(focus_pos, sync_immediate_radius_tiles, budget_ms, t0_usec, true, 1 if interactive else 0)
	_stream_budget.record_frame_ms(STREAM_BUDGET.elapsed_ms(t0_usec))
	return out


func prepare_terrain_destination(world_pos: Vector3) -> bool:
	if not _relief_v5_active or _v5_queue == null or not world_pos.is_finite():
		return false
	var tile: Vector2i = world_to_chunk(world_pos)
	_v5_destination_key = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
	_v5_destination_pos = world_pos
	_v5_destination_requested_revision = _v5_revision
	if not is_terrain_collision_ready(world_pos):
		var qcfg: Dictionary = _get_v5_quality_config()
		var lod: int = _get_v5_exact_support_lod(tile.x, tile.y)
		var neighbor_lods: Array[int] = _compute_v5_neighbor_lods(tile.x, tile.y, tile, qcfg)
		_v5_queue.enqueue_urgent_tile(tile.x, tile.y, lod, neighbor_lods, _last_center_chunk, _v5_last_heading_xz)
		_readiness_tracker.invalidate()
	return true


func is_terrain_collision_ready(world_pos: Vector3) -> bool:
	if not _relief_v5_active or not world_pos.is_finite():
		return false
	var tile: Vector2i = world_to_chunk(world_pos)
	var key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
	var resident: Dictionary = _resident_store.resident_tiles.get(key, {})
	var required_lod: int = _get_v5_exact_support_lod(tile.x, tile.y)
	return int(resident.get("revision", -1)) == _v5_revision and int(resident.get("lod", 3)) <= required_lod and _verify_v5_underfoot_resident(tile)


func get_surface_patch_receiver(world_pos: Vector3, expected_revision: int) -> Material:
	if not _relief_v5_active or not world_pos.is_finite():
		return null
	var tile: Vector2i = world_to_chunk(world_pos)
	var key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
	var resident: Dictionary = _resident_store.resident_tiles.get(key, {})
	if expected_revision != _v5_revision or int(resident.get("revision", -1)) != expected_revision:
		return null
	if int(resident.get("lod", -1)) != _get_v5_exact_support_lod(tile.x, tile.y):
		return null
	if not _verify_v5_underfoot_resident(tile):
		return null
	var mesh_instance: MeshInstance3D = resident["mesh_inst"] as MeshInstance3D
	return mesh_instance.get_active_material(0)


func _stream_relief_around_core(
	focus_pos: Vector3,
	sync_immediate_radius_tiles: int,
	max_commit_ms: float,
	frame_t0_usec: int,
	include_full_stats: bool,
	interactive_hint: int = -1
) -> Dictionary:
	if not _relief_v5_active or _v5_world_gen_node == null or not is_instance_valid(_v5_world_gen_node) or _v5_queue == null:
		return {"ok": false, "active": false, "error": "relief_v5_not_configured"}

	var budget_ms: float = maxf(max_commit_ms, 0.25)
	var interactive_mode: bool = budget_ms <= 3.0 if interactive_hint < 0 else interactive_hint == 1
	var prof: bool = _readiness_tracker.profile_visual_work
	var stage_start: int = Time.get_ticks_usec() if prof else 0

	_lru_tick += 1
	_last_camera_pos = focus_pos
	var focus_tile: Vector2i = world_to_chunk(focus_pos)
	var focus_tile_changed: bool = (focus_tile != _last_center_chunk)
	_last_center_chunk = focus_tile
	if focus_tile_changed:
		_v5_canonical_support_lods.clear()

	if _v5_has_focus:
		var delta_xz: Vector2 = Vector2(focus_pos.x - _v5_last_focus_pos.x, focus_pos.z - _v5_last_focus_pos.z)
		if delta_xz.length_squared() > 0.0625:
			_v5_last_heading_xz = delta_xz.normalized()
	_v5_last_focus_pos = focus_pos
	_v5_has_focus = true

	_sync_v5_revision_from_rust()
	if not _v5_destination_key.is_empty() and _v5_destination_requested_revision != _v5_revision:
		prepare_terrain_destination(_v5_destination_pos)

	var qcfg: Dictionary = _get_v5_quality_config()
	var outer_r: int = int(qcfg["lod3_radius"])
	var keep_r: int = outer_r + maxi(1, int(qcfg["evict_pad"]))
	var imm_r: int = clampi(sync_immediate_radius_tiles, -1, 3)

	var ring_needs_enqueue: bool = (
		not _v5_enqueued_ring_valid
		or focus_tile != _v5_last_enqueued_focus_tile
		or _v5_revision != _v5_last_enqueued_revision
		or _quality_tier != _v5_last_enqueued_tier
	)
	if ring_needs_enqueue or focus_tile_changed:
		_v5_canonical_support_lods.clear()
		_v5_queue.prune_pending_outside(focus_tile, outer_r + 1, _v5_destination_key)
		if not _resident_store.staging_tiles.is_empty():
			_resident_store.purge_stale_staging_jobs(_v5_revision, _v5_queue, _refinement_ctrl.scheduler)
			_resident_store.prune_distant_staging_jobs(focus_tile, keep_r, _v5_destination_key, _v5_queue, _refinement_ctrl.scheduler)

	# 2. Synchronous immediate ring on spawn / missing underfoot guarantee
	var sync_built_this_call: int = 0
	var need_underfoot_key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(focus_tile.x, focus_tile.y)
	if _v5_destination_key == need_underfoot_key:
		_v5_destination_key = ""
	for offset: Vector3i in _get_v5_immediate_offsets(imm_r):
		var tx: int = focus_tile.x + offset.x
		var tz: int = focus_tile.y + offset.y
		var is_underfoot: bool = offset.z == 0
		var tkey: String = need_underfoot_key if is_underfoot else RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
		if _resident_store.resident_tiles.has(tkey):
			continue
		var target_lod: int = _compute_v5_target_lod(tx, tz, focus_tile, qcfg)
		var sync_lod: int = _get_v5_exact_support_lod(tx, tz) if is_underfoot else maxi(1, target_lod)
		var sync_nl: Array[int] = _compute_v5_neighbor_lods(tx, tz, focus_tile, qcfg)
		var sync_built: Dictionary = _build_v5_sync_tile_packet(tx, tz, sync_lod, sync_nl)
		if not sync_built.is_empty():
			var built_pkt: Dictionary = sync_built["packet"] as Dictionary
			var built_nl_sig: String = str(sync_built["neighbor_sig"])
			if _resident_store.install_tile_atomic(self, built_pkt, built_nl_sig, true):
				sync_built_this_call += 1
				_resident_store.sync_builds += 1
				_readiness_tracker.invalidate()
				if not bool(sync_built.get("stitched", true)):
					_v5_queue.enqueue_urgent_tile(tx, tz, sync_lod, sync_nl, focus_tile, _v5_last_heading_xz)
				_requeue_border_neighbors_if_stitch_stale(tx, tz, focus_tile, qcfg)

	# 3. Poll completed async packets from Rust worker pool
	if prof:
		stage_start = _readiness_tracker.record_stage("terrain_support", stage_start)
	var polled_count: int = 0
	var staged_count: int = 0
	if _v5_queue.get_inflight_count() > 0 or _v5_queue.has_unpolled_pruned_inflight():
		var poll_limit: int = STREAM_BUDGET.POLL_BATCH if interactive_mode else 48
		if not _v5_queue.has_unpolled_pruned_inflight() and budget_ms <= 2.0:
			poll_limit = mini(poll_limit, STREAM_BUDGET.POLL_BATCH)
		var polled_v: Variant = _v5_world_gen_node.call("poll_relief_tiles", poll_limit)
		if polled_v is Array:
			var polled: Array = polled_v
			polled_count = polled.size()
			if polled_count > 0:
				staged_count = int(_v5_queue.stage_polled_packets(polled, focus_tile, outer_r + 1, _v5_destination_key)["staged"])
				_readiness_tracker.invalidate()
			else:
				_v5_queue.note_empty_poll()
		_sync_v5_revision_from_rust()
		if _v5_queue.get_inflight_count() > 0:
			_v5_queue.sweep_stale_inflight()

	# 4. Budgeted main-thread atomic installation with strict wall-clock guard
	var gov: SeedStreamingGovernor = _ensure_streaming_governor()
	var commit_t0_usec: int = Time.get_ticks_usec()
	var committed_this_call: int = 0
	var commit_work_units: int = 0
	var max_loop_steps: int = 8 if interactive_mode else 24
	for _step_i: int in range(max_loop_steps):
		var wall_elapsed_ms: float = float(Time.get_ticks_usec() - frame_t0_usec) / 1000.0
		if commit_work_units >= gov.get_min_commits_per_frame() and wall_elapsed_ms >= budget_ms * (0.75 if interactive_mode else 0.85):
			break
		var ready_backing_up: bool = _v5_queue.peek_ready_count() > 0 or not _resident_store.staging_tiles.is_empty()
		if commit_work_units == 0 and sync_built_this_call > 0 and wall_elapsed_ms >= budget_ms and not ready_backing_up:
			break
		var advanced_any: bool = false
		if not _resident_store.staging_tiles.is_empty():
			var best_sk: String = TILE_JOB_DISPATCHER.pick_best_staging_key(_resident_store.staging_tiles, focus_tile)
			if not best_sk.is_empty():
				var sjob: Dictionary = _resident_store.staging_tiles[best_sk] as Dictionary
				var job_urgent: bool = bool(sjob.get("urgent", false))
				var job_tx: int = int(sjob.get("tile_x", 0))
				var job_tz: int = int(sjob.get("tile_z", 0))
				var stage_name: String = str(sjob.get("stage", "finalize"))
				var fallback_slice_ms: float = 0.08 if stage_name == "finalize" else TERRAIN_COLLISION_SERVICE.estimate_staging_step_ms(sjob)
				var est_slice_ms: float = _v5_queue.estimate_staging_step_ms(stage_name, fallback_slice_ms)
				if _v5_queue.should_continue_commit(frame_t0_usec, budget_ms, commit_work_units, job_urgent, est_slice_ms, true):
					var step_t0_usec: int = Time.get_ticks_usec()
					var step_out: Dictionary = _resident_store.step_staging_job(self, best_sk)
					if bool(step_out.get("advanced", false)):
						commit_work_units += 1
						advanced_any = true
						_readiness_tracker.invalidate()
						_v5_queue.record_staging_step_ms(stage_name, float(Time.get_ticks_usec() - step_t0_usec) / 1000.0)
						if bool(step_out.get("finalized", false)):
							committed_this_call += 1
							_resident_store.async_commits += 1
							_requeue_border_neighbors_if_stitch_stale(job_tx, job_tz, focus_tile, qcfg)
						continue

		var effective_slice_tris: int = V5_COLLIDER_SLICE_THRESHOLD_TRIS if interactive_mode else maxi(V5_COLLIDER_SLICE_THRESHOLD_TRIS, 1600)
		var staged_rec: Dictionary = _v5_queue.pop_next_budgeted_ready_packet(
			focus_tile, frame_t0_usec, budget_ms, commit_work_units, effective_slice_tris
		)
		if staged_rec.is_empty():
			break
		var pkt_rev: int = int(staged_rec.get("revision", 0))
		if pkt_rev < _v5_revision:
			_v5_queue.add_dropped_stale(1)
			continue
		var packet_tile := Vector2i(staged_rec["tile_x"], staged_rec["tile_z"])
		if str(staged_rec["key"]) != _v5_destination_key and (packet_tile - focus_tile).length_squared() > keep_r * keep_r:
			continue
		var tile_t0_usec: int = Time.get_ticks_usec()
		var pkt: Dictionary = staged_rec["packet"] as Dictionary
		var nl_sig: String = str(staged_rec.get("neighbor_sig", "1,1,1,1"))
		var col_v: Variant = pkt.get("collider_tris", null)
		var col_tris: int = (col_v as PackedVector3Array).size() / 3 if (col_v is PackedVector3Array) else 0
		if col_tris > effective_slice_tris:
			if _resident_store.begin_staging_tile(self, pkt, nl_sig, bool(staged_rec.get("urgent", false))):
				commit_work_units += 1
				advanced_any = true
				_readiness_tracker.invalidate()
				_v5_queue.record_tile_install_ms(float(Time.get_ticks_usec() - tile_t0_usec) / 1000.0)
		else:
			if _resident_store.install_tile_atomic(self, pkt, nl_sig, false):
				commit_work_units += 1
				committed_this_call += 1
				_resident_store.async_commits += 1
				advanced_any = true
				_readiness_tracker.invalidate()
				_v5_queue.record_tile_install_ms(float(Time.get_ticks_usec() - tile_t0_usec) / 1000.0)
				_requeue_border_neighbors_if_stitch_stale(packet_tile.x, packet_tile.y, focus_tile, qcfg)
		if not advanced_any:
			break

	if _rust_chunk_jobs_active:
		_poll_rust_chunk_jobs(STREAM_BUDGET.POLL_BATCH if interactive_mode else 48, "relief_v5")

	var commit_elapsed_ms: float = float(Time.get_ticks_usec() - commit_t0_usec) / 1000.0
	if commit_work_units > 0:
		_v5_queue.record_commit_duration_ms(commit_elapsed_ms)
		gov.record_spend(SeedStreamingGovernor.PRIORITY_VISIBLE_FOREGROUND, commit_elapsed_ms)

	# 5. Incremental Ring 0 requests
	var enqueued_local: int = 0
	var dispatched_rust: int = 0
	var previous_focus_tile: Vector2i = _v5_last_enqueued_focus_tile
	if ring_needs_enqueue:
		if _rust_chunk_jobs_active and _chunk_jobs_node != null and is_instance_valid(_chunk_jobs_node) and _chunk_jobs_node.has_method("cancel_outside_radius"):
			_chunk_jobs_node.call("cancel_outside_radius", focus_tile.x, 0, focus_tile.y, outer_r + 1)
		_v5_ring_offsets = _stream_budget.ring_offsets(outer_r)
		_v5_ring_request_cursor = 0
		_v5_enqueued_ring_valid = true
		_v5_last_enqueued_focus_tile = focus_tile
		_v5_last_enqueued_revision = _v5_revision
		_v5_last_enqueued_tier = _quality_tier

	if _v5_ring_request_cursor < _v5_ring_offsets.size() and _v5_queue.get_queued_count() < _v5_inflight_limit * 2:
		var desired_reqs: Array[Dictionary] = []
		var pipeline_dry: bool = (
			_v5_queue.get_queued_count() == 0
			and _v5_queue.get_inflight_count() == 0
			and _v5_queue.peek_ready_count() == 0
		)
		var end: int = mini(_v5_ring_offsets.size(), _v5_ring_request_cursor + STREAM_BUDGET.REQUEST_BATCH)
		while _v5_ring_request_cursor < end:
			if not desired_reqs.is_empty() and not (pipeline_dry and desired_reqs.size() < _v5_inflight_limit) and STREAM_BUDGET.elapsed_ms(frame_t0_usec) >= budget_ms * 0.80:
				break
			var offset: Vector3i = _v5_ring_offsets[_v5_ring_request_cursor]
			_v5_ring_request_cursor += 1
			var tx: int = focus_tile.x + offset.x
			var tz: int = focus_tile.y + offset.y
			_v5_queue.touch_resident(tx, tz, _lru_tick)
			if _refinement_ctrl.has_current_refinement(tx, tz, _resident_store, _v5_revision, _quality_tier):
				continue
			var req_lod: int = _compute_v5_target_lod(tx, tz, focus_tile, qcfg)
			var req_nl: Array[int] = _compute_v5_neighbor_lods(tx, tz, focus_tile, qcfg)
			if pipeline_dry:
				var req_eff_nl: Array[int] = RELIEF_TILE_QUEUE_SCRIPT.effective_neighbor_lods(req_lod, req_nl)
				var req_nl_sig: String = RELIEF_TILE_QUEUE_SCRIPT.neighbor_lods_signature(req_eff_nl)
				if _v5_queue.is_resident_matching(tx, tz, req_lod, _v5_revision, req_nl_sig):
					continue
			desired_reqs.append({
				"tile_x": tx,
				"tile_z": tz,
				"lod": req_lod,
				"neighbor_lods": req_nl,
				"urgent": offset.z <= 2,
			})
		enqueued_local = _v5_queue.enqueue_requests(desired_reqs, focus_tile, _v5_last_heading_xz)
		if enqueued_local > 0:
			_readiness_tracker.invalidate()

	var active_jobs: int = _v5_queue.get_inflight_count() + _v5_queue.peek_ready_count() + _resident_store.staging_tiles.size()
	var dispatch_slots: int = _v5_inflight_limit - active_jobs
	if interactive_mode and not gov.is_priority_allowed_under_throttle(SeedStreamingGovernor.PRIORITY_BACKGROUND_PREWARM):
		dispatch_slots = mini(dispatch_slots, maxi(1, int(gov.get_throttle_state().get("max_threaded_loads", 2))))
	if _v5_queue.get_queued_count() > 0 and dispatch_slots > 0:
		var dispatch_batch: Array = _v5_queue.pop_dispatch_batch(
			mini(_v5_max_dispatch_per_call, dispatch_slots),
			focus_tile,
			_v5_last_heading_xz
		)
		if not dispatch_batch.is_empty():
			dispatched_rust = int(_v5_world_gen_node.call("request_relief_tiles", dispatch_batch))
			if _rust_chunk_jobs_active:
				var cj_enq: int = 0
				for req_v: Variant in dispatch_batch:
					if req_v is Dictionary:
						var rd: Dictionary = req_v as Dictionary
						var rx: int = int(rd.get("tile_x", 0))
						var rz: int = int(rd.get("tile_z", 0))
						var rlod: int = int(rd.get("lod", 1))
						var rd2: int = (rx - focus_tile.x) * (rx - focus_tile.x) + (rz - focus_tile.y) * (rz - focus_tile.y)
						var rring: int = 0 if rd2 <= 2 else (1 if rd2 <= 16 else 2)
						if _enqueue_rust_chunk_job(RELIEF_TILE_QUEUE_SCRIPT.tile_key(rx, rz), rx, rz, rring, rd2, rlod, rring == 0, rlod <= 1, "relief_v5"):
							cj_enq += 1
				if cj_enq > 0:
					_dispatch_rust_chunk_jobs(cj_enq)

	# 6. Safe LRU eviction strictly outside active keep radius
	var evicted_this_call: int = 0
	var max_res_cfg: int = int(qcfg["max_resident_tiles"])
	var max_bytes: float = float(_v5_overrides.get("max_memory_mib", RELIEF_TILE_QUEUE_SCRIPT.DEFAULT_MAX_MEMORY_MIB)) * RELIEF_TILE_QUEUE_SCRIPT.BYTES_PER_MIB
	var limits_exceeded: bool = _resident_store.resident_tiles.size() > max_res_cfg or _v5_queue.get_total_resident_bytes() > max_bytes
	if ring_needs_enqueue or (_resident_store.pending_evictions.is_empty() and limits_exceeded and (committed_this_call > 0 or sync_built_this_call > 0)):
		_resident_store.pending_evictions = _resident_store.collect_relief_eviction_keys(
			focus_tile,
			outer_r,
			keep_r,
			need_underfoot_key,
			_v5_destination_key,
			previous_focus_tile,
			_v5_queue,
			_refinement_ctrl.enabled,
			_refinement_ctrl.total_tri_budget
		)
	var evict_limit: int = STREAM_BUDGET.EVICT_BATCH if interactive_mode else 12
	for i: int in range(mini(evict_limit, _resident_store.pending_evictions.size())):
		if STREAM_BUDGET.elapsed_ms(frame_t0_usec) >= budget_ms * 0.85 and (commit_work_units > 0 or i > 0):
			break
		var key: String = _resident_store.pending_evictions.pop_back()
		if key != _v5_destination_key and _resident_store.evict_tile(self, key, true):
			evicted_this_call += 1
	if evicted_this_call > 0:
		_readiness_tracker.invalidate()

	# 7. Trigger atomic Horizon recenter when focus drift exceeds threshold
	if prof:
		stage_start = _readiness_tracker.record_stage("terrain_packets_and_eviction", stage_start)
	var horizon_budgeted: bool = not include_full_stats or bool(_v5_options.get("budgeted_horizon", false))
	var horizon_rebuilt: bool = false
	if not horizon_budgeted or STREAM_BUDGET.elapsed_ms(frame_t0_usec) < budget_ms * 0.85:
		horizon_rebuilt = _maybe_rebuild_v5_horizon(focus_pos, horizon_budgeted)
	if include_full_stats and is_instance_valid(_v5_horizon_node) and _v5_horizon_node.has_method("flush_near_tile_residency"):
		_v5_horizon_node.call("flush_near_tile_residency")
	if horizon_rebuilt:
		_readiness_tracker.horizon_stable_frames = 0
		_readiness_tracker.invalidate()
	elif _v5_horizon_built:
		_readiness_tracker.horizon_stable_frames += 1

	# 8. Stream & reground matching habitat tiles on non-saturated frames
	if prof:
		stage_start = _readiness_tracker.record_stage("terrain_horizon", stage_start)
	var habitat_streamed: int = 0
	var pre_hab_ms: float = float(Time.get_ticks_usec() - frame_t0_usec) / 1000.0
	var hab_tile_cap: int = -1
	var allow_hab_here: bool = false
	if sync_built_this_call == 0 and not horizon_rebuilt:
		if not interactive_mode:
			allow_hab_here = pre_hab_ms <= budget_ms * 0.75
		elif commit_work_units == 0:
			allow_hab_here = pre_hab_ms <= budget_ms * 0.65
		elif pre_hab_ms <= budget_ms * 0.50:
			allow_hab_here = true
			hab_tile_cap = 1
		elif include_full_stats and _v5_queue.get_pending_count() == 0 and _resident_store.staging_tiles.is_empty() and _habitat_ctrl.loaded_habitat_keys.is_empty() and pre_hab_ms <= budget_ms * 0.85:
			allow_hab_here = true
			hab_tile_cap = 1
	if allow_hab_here:
		habitat_streamed = _habitat_ctrl.stream_around(
			self, focus_pos, focus_tile, qcfg, frame_t0_usec, budget_ms, hab_tile_cap, interactive_mode and not include_full_stats
		)
	if habitat_streamed == 0 and STREAM_BUDGET.elapsed_ms(frame_t0_usec) < budget_ms * 0.80:
		_habitat_ctrl.step_dirty_habitat(self)
	if habitat_streamed > 0:
		_readiness_tracker.foliage_stable_frames = 0
		_readiness_tracker.invalidate()
	elif _habitat_ctrl.dirty_habitat_keys.is_empty():
		_readiness_tracker.foliage_stable_frames += 1

	# 9. Hard underfoot collision & mesh continuity check
	if prof:
		_readiness_tracker.record_stage("terrain_habitat", stage_start)
	var underfoot_ok: bool = _verify_v5_underfoot_resident(focus_tile)
	if not underfoot_ok:
		_resident_store.underfoot_missing_count += 1

	var stats: Dictionary = {}
	if include_full_stats:
		stats = get_relief_streaming_stats()
		stats["pending_tiles"] = int(stats.get("base_pending_tiles", stats.get("pending_tiles", 0)))
	else:
		stats["pending_tiles"] = _v5_queue.get_pending_count() + _v5_ring_backlog_size() + _resident_store.pending_evictions.size()
		stats["last_commit_ms"] = _v5_queue.get_last_commit_ms()
		stats["staging_tiles"] = _resident_store.staging_tiles.size()
	stats["ok"] = true
	stats["focus_tile"] = focus_tile
	stats["sync_built"] = sync_built_this_call
	stats["polled_count"] = polled_count
	stats["staged_count"] = staged_count
	stats["committed_this_call"] = committed_this_call
	stats["commit_work_units"] = commit_work_units
	stats["enqueued_local"] = enqueued_local
	stats["dispatched_rust"] = dispatched_rust
	stats["evicted_this_call"] = evicted_this_call
	stats["habitat_streamed"] = habitat_streamed
	stats["horizon_rebuilt"] = horizon_rebuilt
	stats["underfoot_ok"] = underfoot_ok
	return stats


func apply_relief_edit_v5(edit_dict: Dictionary) -> Dictionary:
	if not _relief_v5_active or _v5_world_gen_node == null or not is_instance_valid(_v5_world_gen_node) or _v5_queue == null:
		return {"ok": false, "rejected": true, "error": "relief_v5_not_configured", "affected_tiles": []}

	var res_v: Variant = _v5_world_gen_node.call("apply_relief_edit_v5", edit_dict)
	if not (res_v is Dictionary):
		return {"ok": false, "rejected": true, "error": "apply_relief_edit_v5_non_dict", "affected_tiles": []}

	var res: Dictionary = (res_v as Dictionary).duplicate(true)
	var accepted: bool = bool(res.get("ok", false)) and not bool(res.get("rejected", false))
	if not accepted:
		return res

	var rev_d: Dictionary = res.get("revision", {}) as Dictionary
	var new_rev: int = int(rev_d.get("terrain_edit_revision", _v5_revision + 1))
	_v5_revision = new_rev
	_v5_enqueued_ring_valid = false
	_readiness_tracker.invalidate()
	_habitat_ctrl.attempted_empty_habitat_keys.clear()
	_refinement_ctrl.set_revision(_v5_revision)
	var dropped_local: int = _v5_queue.set_expected_revision(new_rev)
	dropped_local += _resident_store.purge_stale_staging_jobs(_v5_revision, _v5_queue, _refinement_ctrl.scheduler)

	var stale_drain: Variant = _v5_world_gen_node.call("poll_relief_tiles", 64)
	if stale_drain is Array:
		var drain_stage: Dictionary = _v5_queue.stage_polled_packets(stale_drain as Array, _last_center_chunk)
		dropped_local += int(drain_stage.get("dropped_stale", 0))
	_sync_v5_revision_from_rust()

	var qcfg: Dictionary = _get_v5_quality_config()
	var affected_raw: Variant = res.get("affected_tiles", [])
	var affected_list: Array = affected_raw as Array if (affected_raw is Array) else []
	var rebuild_reqs: Array[Dictionary] = []

	for at_v: Variant in affected_list:
		if not (at_v is Dictionary):
			continue
		var at: Dictionary = at_v as Dictionary
		var tx: int = int(at.get("tile_x", 0))
		var tz: int = int(at.get("tile_z", 0))
		_invalidate_rust_chunk_job(tx, tz, _v5_revision)
		var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
		var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tx, tz)
		if _habitat_ctrl.loaded_habitat_keys.has(hkey):
			_reground_resident_habitat(tx, tz)
		if _resident_store.resident_tiles.has(tkey):
			var rec: Dictionary = _resident_store.resident_tiles[tkey] as Dictionary
			var lod: int = int(rec.get("lod", _compute_v5_target_lod(tx, tz, _last_center_chunk, qcfg)))
			var nl: Array[int] = _compute_v5_neighbor_lods(tx, tz, _last_center_chunk, qcfg)
			rebuild_reqs.append({
				"tile_x": tx,
				"tile_z": tz,
				"lod": lod,
				"neighbor_lods": nl,
				"urgent": true,
			})

	var enqueued_rebuilds: int = 0
	var dispatched_rebuilds: int = 0
	if not rebuild_reqs.is_empty():
		enqueued_rebuilds = _v5_queue.enqueue_requests(rebuild_reqs, _last_center_chunk, _v5_last_heading_xz)
		var dispatch_batch: Array = _v5_queue.pop_dispatch_batch(
			maxi(rebuild_reqs.size(), _v5_max_dispatch_per_call),
			_last_center_chunk,
			_v5_last_heading_xz
		)
		if not dispatch_batch.is_empty():
			dispatched_rebuilds = int(_v5_world_gen_node.call("request_relief_tiles", dispatch_batch))

	res["revision_number"] = _v5_revision
	res["dropped_stale_local"] = dropped_local
	res["enqueued_rebuilds"] = enqueued_rebuilds
	res["dispatched_rebuilds"] = dispatched_rebuilds
	res["atomic_preserved_tiles"] = _resident_store.resident_tiles.size()
	return res


func sample_support_v5(world_pos: Vector3, max_drop_m: float = 8.0, clearance_m: float = 2.0) -> Dictionary:
	if _v5_world_gen_node != null and is_instance_valid(_v5_world_gen_node) and _v5_world_gen_node.has_method("sample_support_v5"):
		var res_v: Variant = _v5_world_gen_node.call(
			"sample_support_v5",
			world_pos.x,
			world_pos.y,
			world_pos.z,
			max_drop_m,
			clearance_m
		)
		if res_v is Dictionary:
			return res_v as Dictionary
	return {
		"ok": false,
		"found": false,
		"error": "relief_v5_world_gen_unavailable",
		"y_m": 0.0,
		"normal": Vector3.UP,
	}


func set_relief_quality_tier(tier: String) -> void:
	var norm: String = _normalize_quality(tier)
	_quality_tier = norm
	_ensure_streaming_governor().set_quality_tier(norm)
	_v5_enqueued_ring_valid = false
	_readiness_tracker.invalidate()
	if not _relief_v5_active:
		return

	var qcfg: Dictionary = _get_v5_quality_config()
	if _v5_queue != null:
		var max_res: int = int(_v5_overrides.get("max_resident_tiles", qcfg["max_resident_tiles"]))
		var max_mib: float = float(_v5_overrides.get("max_memory_mib", RELIEF_TILE_QUEUE_SCRIPT.DEFAULT_MAX_MEMORY_MIB))
		_v5_queue.set_limits(max_res, max_mib, _v5_inflight_limit)

	_habitat_ctrl.set_quality_tier(_quality_tier)
	_refinement_ctrl.set_quality_tier(_quality_tier)


func get_relief_streaming_stats() -> Dictionary:
	var stats: Dictionary = TERRAIN_DIAGNOSTICS.build_relief_streaming_stats(self)
	stats["rust_chunk_jobs_active"] = _rust_chunk_jobs_active
	stats["chunk_jobs_stats"] = _get_rust_chunk_jobs_stats()
	stats["streaming_governor"] = _ensure_streaming_governor().get_frame_budget_status()
	return stats


# ------------------------------------------------------------------------------
# Internal v0.5 Helpers & Teardown
# ------------------------------------------------------------------------------

func _clear_relief_v5_state() -> void:
	_habitat_ctrl.clear(self, _readiness_tracker)

	if _v5_horizon_node != null and is_instance_valid(_v5_horizon_node):
		if _v5_horizon_node.has_method("clear_near_tile_residency"):
			_v5_horizon_node.call("clear_near_tile_residency")
		if _v5_horizon_node.has_method("set_vegetation_exclusion_query"):
			_v5_horizon_node.call("set_vegetation_exclusion_query", Callable())
		if _owns_v5_horizon:
			if _v5_horizon_node.has_method("detach_from_world"):
				_v5_horizon_node.call("detach_from_world")
			if _v5_horizon_node.get_parent() == self:
				remove_child(_v5_horizon_node)
			_v5_horizon_node.free()
	_v5_horizon_node = null
	_owns_v5_horizon = false

	_resident_store.clear_all(_v5_queue, _refinement_ctrl.scheduler)

	if _v5_staging_root != null and is_instance_valid(_v5_staging_root):
		if _v5_staging_root.get_parent() == self:
			remove_child(_v5_staging_root)
		_v5_staging_root.free()
	_v5_staging_root = null

	if _v5_tiles_root != null and is_instance_valid(_v5_tiles_root):
		if _v5_tiles_root.get_parent() == self:
			remove_child(_v5_tiles_root)
		_v5_tiles_root.free()
	_v5_tiles_root = null

	if _v5_world_gen_node != null and is_instance_valid(_v5_world_gen_node) and _owns_v5_world_gen:
		if _v5_world_gen_node.get_parent() == self:
			remove_child(_v5_world_gen_node)
		_v5_world_gen_node.free()
	_v5_world_gen_node = null
	_owns_v5_world_gen = false

	if _v5_queue != null:
		_v5_queue.clear()
		_v5_queue = null

	_v5_plan_dict.clear()
	_v5_plan_json = ""
	_v5_options.clear()
	_v5_overrides.clear()
	_v5_cached_quality_config.clear()
	_v5_cached_quality_tier = ""
	_v5_hero_aabbs_xz.clear()
	_v5_multispan_aabbs_xz.clear()
	_v5_canonical_support_lods.clear()
	_v5_revision = 0
	_v5_rust_dropped_stale = 0
	_v5_horizon_built = false
	_v5_horizon_rebuilds = 0
	_v5_has_focus = false
	_v5_enqueued_ring_valid = false
	_v5_last_enqueued_focus_tile = Vector2i(2147483647, 2147483647)
	_v5_last_enqueued_revision = -1
	_v5_last_enqueued_tier = ""
	_v5_ring_request_cursor = 0
	_v5_ring_offsets = []
	_v5_destination_key = ""
	_v5_destination_requested_revision = -1
	_relief_v5_active = false
	_refinement_ctrl.clear_envelopes()
	_refinement_ctrl.clear()
	_readiness_tracker.clear()


func _get_v5_quality_config() -> Dictionary:
	if _v5_cached_quality_tier == _quality_tier:
		return _v5_cached_quality_config
	_v5_cached_quality_config = TILE_DEMAND_PLANNER.resolve_relief_quality_config(_quality_tier, _v5_overrides)
	_v5_cached_quality_tier = _quality_tier
	return _v5_cached_quality_config


func _get_v5_immediate_offsets(radius: int) -> Array[Vector3i]:
	if radius <= 0:
		return V5_CENTER_OFFSET
	if not _v5_immediate_offsets.has(radius):
		_v5_immediate_offsets[radius] = TILE_DEMAND_PLANNER.build_immediate_offsets(radius)
	return _v5_immediate_offsets[radius]


func _v5_ring_backlog_size() -> int:
	return _v5_ring_offsets.size() - _v5_ring_request_cursor


func _get_v5_ring0_outer_m() -> float:
	var qcfg: Dictionary = _get_v5_quality_config()
	var outer_r: int = int(qcfg.get("lod3_radius", 7))
	return clampf(float(outer_r) * CHUNK_SIZE_M, 128.0, 384.0)


func _extract_v5_hero_envelopes() -> void:
	var city_v: Variant = null
	if _v5_world_gen_node != null and is_instance_valid(_v5_world_gen_node) and _v5_world_gen_node.has_method("get_relief_city_solution_v5"):
		city_v = _v5_world_gen_node.call("get_relief_city_solution_v5")
	var env: Dictionary = TILE_DEMAND_PLANNER.extract_relief_envelopes(_v5_plan_dict, city_v)
	_v5_pilot_bounds_xz.assign(env["pilot_bounds"])
	_v5_hero_aabbs_xz.assign(env["hero"])
	_v5_multispan_aabbs_xz.assign(env["multispan"])
	_refinement_ctrl.assign_envelopes(env)


func _extract_v6_near_field_envelopes(comp_pkt: Dictionary) -> void:
	var env: Dictionary = TILE_DEMAND_PLANNER.extract_near_field_envelopes(comp_pkt)
	_v5_hero_aabbs_xz.append_array(env["hero"])
	_refinement_ctrl.append_near_field_envelopes(env)


func _is_v5_hero_tile(tx: int, tz: int) -> bool:
	return TILE_DEMAND_PLANNER.tile_overlaps_any(_v5_hero_aabbs_xz, tx, tz)


func _is_v5_multispan_tile(tx: int, tz: int) -> bool:
	return TILE_DEMAND_PLANNER.tile_overlaps_any(_v5_multispan_aabbs_xz, tx, tz)


func _get_v5_native_support_lod(tx: int, tz: int) -> int:
	var tile := Vector2i(tx, tz)
	if _v5_canonical_support_lods.has(tile):
		return _v5_canonical_support_lods[tile]
	if not is_instance_valid(_v5_world_gen_node) or not _v5_world_gen_node.has_method("canonical_support_lod"):
		return -1
	var lod: int = int(_v5_world_gen_node.call("canonical_support_lod", tx, tz))
	if lod == 0 or lod == 1:
		_v5_canonical_support_lods[tile] = lod
	return lod


func _get_v5_exact_support_lod(tx: int, tz: int) -> int:
	var lod: int = _get_v5_native_support_lod(tx, tz)
	if lod == 0 or lod == 1:
		return lod
	return 0 if _is_v5_multispan_tile(tx, tz) else 1


func _heightmap_candidate(faces: PackedVector3Array, tx: int, tz: int) -> HEIGHTMAP_SCRIPT.Candidate:
	if _is_v5_multispan_tile(tx, tz):
		return null
	return HEIGHTMAP_SCRIPT.begin(faces, CHUNK_SIZE_M)


func _set_v5_near_coverage(tx: int, tz: int, mesh_inst: MeshInstance3D) -> void:
	if not is_instance_valid(_v5_horizon_node) or not _v5_horizon_node.has_method("set_near_tile_resident"):
		return
	var covered: bool = mesh_inst != null and mesh_inst.mesh != null and mesh_inst.mesh.get_surface_count() > 0
	_v5_horizon_node.call("set_near_tile_resident", Vector2i(tx, tz), covered)


func _compute_v5_target_lod(tx: int, tz: int, focus_tile: Vector2i, qcfg: Dictionary) -> int:
	var dx: int = tx - focus_tile.x
	var dz: int = tz - focus_tile.y
	var d2: int = dx * dx + dz * dz
	var lod0_r: int = int(qcfg.get("lod0_hero_radius", 2))
	var lod1_r: int = int(qcfg.get("lod1_radius", 2))
	var lod2_r: int = int(qcfg.get("lod2_radius", 4))
	if d2 <= lod0_r * lod0_r:
		var support_lod: int = _get_v5_native_support_lod(tx, tz)
		if support_lod == 0 or (support_lod < 0 and _is_v5_hero_tile(tx, tz)):
			return 0
	if d2 <= lod1_r * lod1_r:
		return 1
	if d2 <= lod2_r * lod2_r:
		return 2
	return 3


func _compute_v5_neighbor_lods(tx: int, tz: int, focus_tile: Vector2i, qcfg: Dictionary) -> Array[int]:
	return [
		_compute_v5_target_lod(tx - 1, tz, focus_tile, qcfg),
		_compute_v5_target_lod(tx + 1, tz, focus_tile, qcfg),
		_compute_v5_target_lod(tx, tz - 1, focus_tile, qcfg),
		_compute_v5_target_lod(tx, tz + 1, focus_tile, qcfg),
	]


func _build_v5_sync_tile_packet(
	tx: int,
	tz: int,
	sync_lod: int,
	neighbor_lods: Array[int]
) -> Dictionary:
	var eff_nl: Array[int] = RELIEF_TILE_QUEUE_SCRIPT.effective_neighbor_lods(sync_lod, neighbor_lods)
	var same_nl_sig: String = RELIEF_TILE_QUEUE_SCRIPT.neighbor_lods_signature([sync_lod, sync_lod, sync_lod, sync_lod])
	var target_nl_sig: String = RELIEF_TILE_QUEUE_SCRIPT.neighbor_lods_signature(eff_nl)
	var needs_stitch: bool = (target_nl_sig != same_nl_sig)
	if needs_stitch and _v5_world_gen_node.has_method("request_surface_tile_v7"):
		var nl_untyped: Array = []
		for v: int in eff_nl:
			nl_untyped.append(v)
		var v7_pkt_v: Variant = _v5_world_gen_node.call("request_surface_tile_v7", tx, tz, {
			"lod": sync_lod,
			"neighbor_lods": nl_untyped,
			"refine": false,
		})
		if v7_pkt_v is Dictionary and bool((v7_pkt_v as Dictionary).get("ok", false)):
			return {
				"packet": v7_pkt_v as Dictionary,
				"neighbor_sig": target_nl_sig,
				"stitched": true,
			}
	var pkt_v: Variant = _v5_world_gen_node.call("build_relief_tile_sync", tx, tz, sync_lod)
	if pkt_v is Dictionary and bool((pkt_v as Dictionary).get("ok", false)):
		return {
			"packet": pkt_v as Dictionary,
			"neighbor_sig": same_nl_sig,
			"stitched": not needs_stitch,
		}
	return {}


func _requeue_border_neighbors_if_stitch_stale(
	tx: int,
	tz: int,
	focus_tile: Vector2i,
	qcfg: Dictionary
) -> int:
	if _v5_queue == null:
		return 0
	var outer_r: int = int(qcfg.get("lod3_radius", 7))
	var outer_r_sq: int = outer_r * outer_r
	var requeue_reqs: Array[Dictionary] = []
	var cardinals: Array[Vector2i] = [
		Vector2i(tx - 1, tz),
		Vector2i(tx + 1, tz),
		Vector2i(tx, tz - 1),
		Vector2i(tx, tz + 1),
	]
	for nc: Vector2i in cardinals:
		var dx: int = nc.x - focus_tile.x
		var dz: int = nc.y - focus_tile.y
		var d2: int = dx * dx + dz * dz
		if d2 > outer_r_sq:
			continue
		var nkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(nc.x, nc.y)
		if not _resident_store.resident_tiles.has(nkey):
			continue
		if _refinement_ctrl.has_current_refinement(nc.x, nc.y, _resident_store, _v5_revision, _quality_tier):
			continue
		var nrec: Dictionary = _resident_store.resident_tiles[nkey] as Dictionary
		var target_lod: int = _compute_v5_target_lod(nc.x, nc.y, focus_tile, qcfg)
		var target_nl: Array[int] = _compute_v5_neighbor_lods(nc.x, nc.y, focus_tile, qcfg)
		var eff_nl: Array[int] = RELIEF_TILE_QUEUE_SCRIPT.effective_neighbor_lods(target_lod, target_nl)
		var target_sig: String = RELIEF_TILE_QUEUE_SCRIPT.neighbor_lods_signature(eff_nl)
		if int(nrec.get("lod", -1)) == target_lod and str(nrec.get("neighbor_sig", "")) == target_sig:
			continue
		requeue_reqs.append({
			"tile_x": nc.x,
			"tile_z": nc.y,
			"lod": target_lod,
			"neighbor_lods": target_nl,
			"urgent": d2 <= 4,
		})
	if requeue_reqs.is_empty():
		return 0
	return _v5_queue.enqueue_requests(requeue_reqs, focus_tile, _v5_last_heading_xz)


func _sync_v5_revision_from_rust() -> void:
	if _v5_world_gen_node == null or not is_instance_valid(_v5_world_gen_node):
		return
	var rev_d: Dictionary = _v5_world_gen_node.call("get_relief_revision_v5") as Dictionary
	if bool(rev_d.get("configured", false)):
		var r_rev: int = int(rev_d.get("terrain_edit_revision", _v5_revision))
		if r_rev > _v5_revision:
			_v5_revision = r_rev
			_v5_canonical_support_lods.clear()
			if _v5_queue != null:
				_v5_queue.set_expected_revision(_v5_revision)
		_v5_rust_dropped_stale = int(rev_d.get("dropped_stale_count", _v5_rust_dropped_stale))


func _reground_resident_habitat(tx: int, tz: int) -> void:
	_habitat_ctrl.reground_resident(tx, tz, _resident_store)


func _verify_v5_underfoot_resident(focus_tile: Vector2i) -> bool:
	return _resident_store.verify_underfoot_resident(focus_tile, is_inside_tree())


func _v5_habitat_support_callback(x: float, y: float, z: float) -> Dictionary:
	return _habitat_ctrl.habitat_support_callback(self, x, y, z)


func _maybe_rebuild_v5_horizon(focus_pos: Vector3, budgeted: bool = false) -> bool:
	if _v5_horizon_node == null or not is_instance_valid(_v5_horizon_node):
		return false
	if not _v5_horizon_node.has_method("rebuild_relief_rings_atomic"):
		return false

	var eff_r0: float = _get_v5_ring0_outer_m()
	var drift: float = maxf(absf(focus_pos.x - _v5_horizon_anchor_xz.x), absf(focus_pos.z - _v5_horizon_anchor_xz.y))
	var need_rebuild: bool = (
		not _v5_horizon_built
		or drift >= _v5_horizon_recenter_m
		or absf(eff_r0 - _v5_horizon_last_ring0_m) > 8.0
		or _v5_horizon_has_pending_job()
	)
	if not need_rebuild:
		return false

	var method: StringName = &"rebuild_relief_rings_atomic"
	if budgeted and _v5_horizon_node.has_method("pump_relief_rings"):
		method = &"pump_relief_rings"
	var res_v: Variant = _v5_horizon_node.call(method, focus_pos, eff_r0)
	if res_v is Dictionary and bool((res_v as Dictionary).get("ok", false)):
		var built_focus: Vector3 = (res_v as Dictionary).get("camera_pos", focus_pos)
		_v5_horizon_built = true
		_v5_horizon_anchor_xz = Vector2(built_focus.x, built_focus.z)
		_v5_horizon_last_ring0_m = float((res_v as Dictionary).get("ring0_outer_m", eff_r0))
		_v5_horizon_rebuilds += 1
		return true
	return false


func _v5_horizon_has_pending_job() -> bool:
	return is_instance_valid(_v5_horizon_node) and _v5_horizon_node.has_method("has_pending_ring_job") and bool(_v5_horizon_node.call("has_pending_ring_job"))


# ==============================================================================
# v0.6.0 & v0.7.0 Refinement, Visual Work Queue & Readiness Forwarding Adapters
# ==============================================================================

func is_relief_v6_active() -> bool:
	return _relief_v5_active and _refinement_ctrl.enabled


func configure_relief_v6(
	world_gen_node: Node,
	plan_dict: Dictionary,
	composition_spec_or_packet: Variant = {},
	horizon_node: Node = null,
	micro_runtime: Node = null,
	hydrator: Object = null,
	options: Dictionary = {}
) -> Dictionary:
	var base_cfg: Dictionary = configure_relief_v5(
		world_gen_node,
		plan_dict,
		horizon_node,
		micro_runtime,
		hydrator,
		options
	)
	if not bool(base_cfg.get("ok", false)):
		return base_cfg
	return _refinement_ctrl.configure_v6(self, composition_spec_or_packet, options, base_cfg)


func request_and_install_refined_tile_v6(
	tx: int,
	tz: int,
	budget_tris: int = -1,
	quality_tier: String = "",
	allow_staged: bool = false
) -> Dictionary:
	return _refinement_ctrl.request_and_install_refined_tile(self, tx, tz, budget_tris, quality_tier, allow_staged)


func install_tile_packet_compat(pkt: Dictionary, allow_staged: bool = false) -> Dictionary:
	return _resident_store.install_tile_packet_compat(self, pkt, allow_staged)


func is_tile_staging(tx: int, tz: int) -> bool:
	return _resident_store.is_tile_staging(tx, tz)


func pump_v6_staging_budget(focus_pos: Vector3, max_commit_ms: float = 2.0) -> Dictionary:
	return _resident_store.pump_staging_budget(self, focus_pos, max_commit_ms)


func stream_relief_v6_around(
	focus_pos: Vector3,
	sync_immediate_radius_tiles: int = 1,
	max_commit_ms: float = 2.0
) -> Dictionary:
	if not _relief_v5_active:
		return {"ok": false, "active": false, "v6_active": false, "error": "relief_v5_not_configured"}

	_refinement_ctrl.ensure_scheduler()
	_refinement_ctrl.scheduler.sync_focus_position(focus_pos, _v5_last_heading_xz)

	if _v5_world_gen_node != null and is_instance_valid(_v5_world_gen_node) and _v5_world_gen_node.has_method("set_refinement_focus_v6"):
		_v5_world_gen_node.call("set_refinement_focus_v6", focus_pos)

	var start_usec: int = Time.get_ticks_usec()
	var interactive: bool = maxf(max_commit_ms, 0.25) <= 3.0
	max_commit_ms = _begin_relief_frame(focus_pos, max_commit_ms)
	var base_stats: Dictionary = _stream_relief_around_core(focus_pos, sync_immediate_radius_tiles, max_commit_ms, start_usec, true, 1 if interactive else 0)
	if not bool(base_stats.get("ok", false)):
		return base_stats
	if int(base_stats.get("committed_this_call", 0)) > 0 or int(base_stats.get("staging_tiles", 0)) > 0:
		var base_commit_ms: float = float(base_stats.get("last_commit_ms", 0.0))
		if base_commit_ms > 0.0:
			_resident_store.commit_window.record(base_commit_ms)

	var ref_step: Dictionary = {"evaluated": 0, "refined_started": 0}
	var time_left: float = max_commit_ms - STREAM_BUDGET.elapsed_ms(start_usec)
	if time_left > 0.25 and int(base_stats.get("pending_tiles", 0)) == 0:
		ref_step = _refinement_ctrl.pump_refinement_candidates(self, time_left, 1)
	_refinement_ctrl.scheduler.mark_pump_executed()
	_refinement_ctrl.sync_candidate_window(_resident_store, _v5_queue, _relief_v5_active, _v5_ring_backlog_size())

	var out: Dictionary = get_v6_streaming_stats()
	for k_v: Variant in base_stats.keys():
		var k: String = str(k_v)
		if not out.has(k):
			out[k] = base_stats[k]
	out["ok"] = true
	out["refined_this_call"] = int(ref_step.get("refined_started", 0))
	out["refinement_attempted_this_call"] = int(ref_step.get("evaluated", 0))
	_stream_budget.record_frame_ms(STREAM_BUDGET.elapsed_ms(start_usec))
	return out


func get_v6_streaming_stats() -> Dictionary:
	return TERRAIN_DIAGNOSTICS.build_v6_streaming_stats(self)


func request_visual_focus(camera: Transform3D, fov_y: float, viewport_size: Vector2i) -> void:
	_refinement_ctrl.ensure_scheduler()
	var res: Dictionary = _refinement_ctrl.scheduler.request_visual_focus(camera, fov_y, viewport_size)
	var focus_pos: Vector3 = res["focus_pos"] as Vector3
	var cam_fwd: Vector3 = res["camera_forward"] as Vector3
	var safe_fov: float = float(res["fov_y_deg"])
	var safe_vp: Vector2i = res["viewport_size"] as Vector2i

	var prev_chunk: Vector2i = _last_center_chunk
	_last_camera_pos = focus_pos
	_v5_last_focus_pos = focus_pos
	_v5_has_focus = true
	_last_center_chunk = world_to_chunk(focus_pos)
	if _relief_v5_active and _v5_queue != null and _last_center_chunk != prev_chunk:
		var qcfg: Dictionary = _get_v5_quality_config()
		var outer_r: int = int(qcfg["lod3_radius"])
		var keep_r: int = outer_r + maxi(1, int(qcfg["evict_pad"]))
		_v5_queue.prune_pending_outside(_last_center_chunk, outer_r + 1, _v5_destination_key)
		if not _resident_store.staging_tiles.is_empty():
			_resident_store.prune_distant_staging_jobs(_last_center_chunk, keep_r, _v5_destination_key, _v5_queue, _refinement_ctrl.scheduler)
		_v5_enqueued_ring_valid = false
		_v5_ring_request_cursor = _v5_ring_offsets.size()
	var fwd_xz := Vector2(cam_fwd.x, cam_fwd.z)
	if fwd_xz.length_squared() > 1e-4:
		_v5_last_heading_xz = fwd_xz.normalized()

	if bool(res.get("changed", false)):
		_readiness_tracker.horizon_stable_frames = 0
		_readiness_tracker.foliage_stable_frames = 0
		_readiness_tracker.invalidate()

	if _v5_world_gen_node != null and is_instance_valid(_v5_world_gen_node) and _v5_world_gen_node.has_method("set_refinement_focus_v6"):
		_v5_world_gen_node.call("set_refinement_focus_v6", focus_pos)
	_habitat_ctrl.set_focus_position(focus_pos, safe_fov, float(safe_vp.y))
	if _v5_horizon_node != null and is_instance_valid(_v5_horizon_node):
		if _v5_horizon_node.get("_v5_fov_y_deg") != null:
			_v5_horizon_node.set("_v5_fov_y_deg", safe_fov)


func has_pending_visual_work() -> bool:
	return _readiness_tracker.has_pending_visual_work(self)


func pump_visual_work(max_commit_ms: float) -> Dictionary:
	return _readiness_tracker.pump_visual_work(self, max_commit_ms)


func _begin_relief_frame(focus_pos: Vector3, requested_ms: float) -> float:
	var tile: Vector2i = world_to_chunk(focus_pos)
	var underfoot_missing: bool = not _resident_store.resident_tiles.has(RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y))
	_stream_budget.begin_frame(focus_pos, _stream_frame_delta_s(), 1 if underfoot_missing else 0)
	var resolved_ms: float = maxf(_stream_budget.resolve_frame_budget_ms(requested_ms), 0.25)
	var gov: SeedStreamingGovernor = _ensure_streaming_governor()
	var gov_frame: Dictionary = gov.begin_frame(resolved_ms)
	var gov_cap_ms: float = maxf(float(gov_frame.get("effective_budget_ms", resolved_ms)), 0.25)
	if underfoot_missing:
		return maxf(gov_cap_ms, minf(resolved_ms, 4.0))
	return minf(resolved_ms, gov_cap_ms)


func get_visual_readiness() -> Dictionary:
	return _readiness_tracker.build_visual_readiness(self)
