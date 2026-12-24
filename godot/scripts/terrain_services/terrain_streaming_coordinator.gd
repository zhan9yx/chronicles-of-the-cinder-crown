class_name TerrainStreamingCoordinator
extends RefCounted

const WorldContext = preload("res://scripts/world_services/world_context.gd")
const WorldServiceRegistry = preload("res://scripts/world_services/world_service_registry.gd")
const TerrainServiceContext = preload("res://scripts/terrain_services/terrain_service_context.gd")
const TerrainServiceBase = preload("res://scripts/terrain_services/terrain_service_base.gd")
const TileDemandPlanner = preload("res://scripts/terrain_services/tile_demand_planner.gd")
const TileJobDispatcher = preload("res://scripts/terrain_services/tile_job_dispatcher.gd")
const TileResidentCache = preload("res://scripts/terrain_services/tile_resident_cache.gd")
const TerrainMeshUploader = preload("res://scripts/terrain_services/terrain_mesh_uploader.gd")
const TerrainCollisionService = preload("res://scripts/terrain_services/terrain_collision_service.gd")
const SurfacePatchStreamer = preload("res://scripts/terrain_services/surface_patch_streamer.gd")
const HorizonCoordinator = preload("res://scripts/terrain_services/horizon_coordinator.gd")
const TerrainDiagnostics = preload("res://scripts/terrain_services/terrain_diagnostics.gd")
const TerrainFrameBudget = preload("res://scripts/seed_terrain_stream_budget.gd")

## Top-level terrain streaming coordinator (Astra Blueprint Section 8).
##
## Composes all 8 typed terrain services in strict deterministic order:
##   1. TileDemandPlanner
##   2. TileJobDispatcher
##   3. TileResidentCache
##   4. TerrainMeshUploader
##   5. TerrainCollisionService
##   6. SurfacePatchStreamer
##   7. HorizonCoordinator
##   8. TerrainDiagnostics
##
## Implements the exact 7-method frozen lifecycle contract (`configure`,
## `activate`, `tick_simulation`, `present`, `capture_state`, `restore_state`,
## `shutdown`) with duplicate-state-owner rejection, schema-versioned state
## round-trip, reverse-order shutdown, and zero orphan node leaks.
##
## Each tick runs under the shared main-thread TerrainFrameBudget: missing tiles are
## requested in priority-ring order (immediate -> view frustum -> outer) and packet
## installs are capped per tick (steady quota, raised during fast cross-region travel).

const COORDINATOR_SCHEMA_VERSION: int = 1
# Fixed simulation step used for travel-speed (burst) detection; never wall clock.
const SIM_TICK_DT_S: float = 1.0 / 60.0

var demand_planner: TileDemandPlanner = null
var job_dispatcher: TileJobDispatcher = null
var resident_cache: TileResidentCache = null
var mesh_uploader: TerrainMeshUploader = null
var collision_service: TerrainCollisionService = null
var surface_patch_streamer: SurfacePatchStreamer = null
var horizon_coordinator: HorizonCoordinator = null
var diagnostics: TerrainDiagnostics = null

var _ordered_services: Array[TerrainServiceBase] = []
var _state_owners: Dictionary = {}
var _terrain_context: TerrainServiceContext = null
var _world_context: WorldContext = null
var _coordinator_root: Node3D = null
var _focus_pos: Vector3 = Vector3(-312.0, 34.0, -520.0)
var _quality_tier: String = "High"
var _edit_revision: int = 0
var _configured: bool = false
var _activated: bool = false
var _last_error: String = ""
var _budget: TerrainFrameBudget = TerrainFrameBudget.new()
var _view_xz: Vector2 = Vector2(0.0, -1.0)
var _installs_last_tick: int = 0


func _init() -> void:
	demand_planner = TileDemandPlanner.new()
	job_dispatcher = TileJobDispatcher.new()
	resident_cache = TileResidentCache.new()
	mesh_uploader = TerrainMeshUploader.new()
	collision_service = TerrainCollisionService.new()
	surface_patch_streamer = SurfacePatchStreamer.new()
	horizon_coordinator = HorizonCoordinator.new()
	diagnostics = TerrainDiagnostics.new()


func get_last_error() -> String:
	return _last_error


func get_terrain_context() -> TerrainServiceContext:
	return _terrain_context


func get_ordered_service_ids() -> PackedStringArray:
	var out: PackedStringArray = PackedStringArray()
	for svc: TerrainServiceBase in _ordered_services:
		out.append(String(svc.get_service_id()))
	return out


func configure(world_context: WorldContext) -> Error:
	if world_context == null:
		_last_error = "TerrainStreamingCoordinator.configure requires non-null WorldContext"
		return ERR_INVALID_PARAMETER
	_world_context = world_context
	var tctx: TerrainServiceContext = TerrainServiceContext.from_world_context(world_context)
	return configure_terrain(tctx)


func configure_terrain(context: TerrainServiceContext) -> Error:
	_last_error = ""
	if context == null:
		_last_error = "TerrainStreamingCoordinator.configure_terrain requires non-null TerrainServiceContext"
		return ERR_INVALID_PARAMETER

	_state_owners.clear()
	_ordered_services = [
		demand_planner,
		job_dispatcher,
		resident_cache,
		mesh_uploader,
		collision_service,
		surface_patch_streamer,
		horizon_coordinator,
		diagnostics,
	]

	# Enforce duplicate-state-owner rejection across all 8 terrain services.
	for svc: TerrainServiceBase in _ordered_services:
		var sid: StringName = svc.get_service_id()
		for key: String in svc.get_state_owner_keys():
			if _state_owners.has(key):
				_last_error = "duplicate terrain state owner for '%s': existing=%s rejected=%s" % [
					key,
					String(_state_owners[key]),
					String(sid),
				]
				return ERR_ALREADY_IN_USE
			_state_owners[key] = sid

	_terrain_context = context
	_quality_tier = context.quality_tier
	_edit_revision = 0
	_budget = TerrainFrameBudget.new()
	_view_xz = Vector2(0.0, -1.0)
	_installs_last_tick = 0

	var child_ctx: TerrainServiceContext = context
	if context.terrain_root != null and is_instance_valid(context.terrain_root):
		_coordinator_root = Node3D.new()
		_coordinator_root.name = "TerrainStreamingCoordinatorRoot"
		context.terrain_root.add_child(_coordinator_root)
		child_ctx = TerrainServiceContext.new()
		child_ctx.world_seed = context.world_seed
		child_ctx.generator_version = context.generator_version
		child_ctx.quality_tier = context.quality_tier
		child_ctx.tile_size_m = context.tile_size_m
		child_ctx.frame_commit_budget_ms = context.frame_commit_budget_ms
		child_ctx.max_dispatch_per_tick = context.max_dispatch_per_tick
		child_ctx.max_resident_tiles = context.max_resident_tiles
		child_ctx.terrain_root = _coordinator_root
		child_ctx.world_gen_node = context.world_gen_node
		child_ctx.chunk_jobs_node = context.chunk_jobs_node
		child_ctx.terrain_edits_node = context.terrain_edits_node
		child_ctx.is_headless = context.is_headless
		child_ctx.lifecycle_trace = context.lifecycle_trace
		_terrain_context = child_ctx

	var configured_so_far: Array[TerrainServiceBase] = []
	for svc: TerrainServiceBase in _ordered_services:
		var err: Error = svc.configure(_terrain_context)
		if err != OK:
			_last_error = "terrain service configure failed for '%s': err=%d" % [String(svc.get_service_id()), err]
			for i: int in range(configured_so_far.size() - 1, -1, -1):
				configured_so_far[i].shutdown()
			_free_coordinator_root()
			_configured = false
			return err
		configured_so_far.append(svc)

	_configured = true
	return OK


func activate() -> Error:
	_last_error = ""
	if not _configured:
		_last_error = "TerrainStreamingCoordinator.activate called before configure"
		return ERR_UNCONFIGURED
	for svc: TerrainServiceBase in _ordered_services:
		var err: Error = svc.activate()
		if err != OK:
			_last_error = "terrain service activate failed for '%s': err=%d" % [String(svc.get_service_id()), err]
			shutdown()
			return err
	_activated = true
	return OK


func set_focus(world_pos: Vector3, quality_tier: String = "") -> void:
	if world_pos.is_finite():
		_focus_pos = world_pos
	if not quality_tier.strip_edges().is_empty():
		_quality_tier = quality_tier.strip_edges()


## Camera forward used to rank the view-frustum priority ring (XZ projection).
func set_view_direction(forward: Vector3) -> void:
	var fwd := Vector2(forward.x, forward.z)
	if fwd.is_finite() and fwd.length_squared() > 1e-6:
		_view_xz = fwd.normalized()


func notify_terrain_edit(edit_revision: int) -> void:
	if edit_revision > _edit_revision:
		_edit_revision = edit_revision
		job_dispatcher.cancel_stale_jobs(_edit_revision)


func is_collision_ready(world_pos: Vector3) -> bool:
	return collision_service.is_world_pos_collision_ready(world_pos)


func tick_simulation(tick: int) -> void:
	if not _activated:
		return
	for svc: TerrainServiceBase in _ordered_services:
		svc.tick_simulation(tick)

	var lru_tick: int = resident_cache.advance_lru_tick()
	var plan: Dictionary = demand_planner.plan_demand(_focus_pos, _quality_tier, _edit_revision)
	var desired: Array = plan.get("desired_tiles", []) as Array
	var focus_tile: Vector2i = plan["focus_tile"] as Vector2i

	var missing: Array = []
	var immediate_backlog: int = 0
	for item_v: Variant in desired:
		var item: Dictionary = item_v as Dictionary
		var key: String = str(item["key"])
		var lod: int = int(item["lod"])
		if resident_cache.is_tile_current(key, lod, _edit_revision):
			resident_cache.touch_tile(key, lru_tick)
		else:
			var ring: int = TerrainFrameBudget.classify_priority(Vector2i(int(item["tx"]), int(item["tz"])), focus_tile, _view_xz)
			item["ring"] = ring
			if ring == TerrainFrameBudget.PRIORITY_IMMEDIATE:
				immediate_backlog += 1
			missing.append(item)
	_budget.begin_frame(_focus_pos, SIM_TICK_DT_S, immediate_backlog)
	var missing_requests: Array[Dictionary] = []
	for item_v: Variant in TerrainFrameBudget.order_by_priority(missing, focus_tile, _view_xz):
		missing_requests.append(item_v as Dictionary)

	job_dispatcher.cancel_stale_jobs(_edit_revision)
	job_dispatcher.enqueue_requests(missing_requests, _edit_revision)
	job_dispatcher.dispatch_batch(_terrain_context.max_dispatch_per_tick if _terrain_context != null else 16)
	var completed: Array[Dictionary] = job_dispatcher.poll_completed_packets(_budget.install_quota())
	_installs_last_tick = completed.size()

	for pkt: Dictionary in completed:
		var key: String = str(pkt["key"])
		mesh_uploader.install_tile_mesh(key, pkt)
		var has_col: bool = false
		if bool(pkt.get("needs_collision", false)):
			collision_service.activate_tile_collision(key, pkt)
			has_col = true
		else:
			collision_service.deactivate_tile_collision(key)
		resident_cache.upsert_tile(key, {
			"tx": int(pkt["tx"]),
			"tz": int(pkt["tz"]),
			"lod": int(pkt["lod"]),
			"edit_revision": int(pkt["edit_revision"]),
			"has_collision": has_col,
			"triangle_count": int(pkt["triangle_count"]),
		})

	var evict_keys: PackedStringArray = resident_cache.collect_eviction_candidates(
		plan["focus_tile"] as Vector2i,
		int(plan["evict_radius_tiles"]),
		int(plan["max_resident_tiles"])
	)
	for evict_key: String in evict_keys:
		resident_cache.remove_tile(evict_key, true)
		mesh_uploader.evict_tile_mesh(evict_key)
		collision_service.deactivate_tile_collision(evict_key)


func present(delta: float) -> void:
	if not _activated:
		return
	var safe_delta: float = maxf(delta, 0.0)
	for svc: TerrainServiceBase in _ordered_services:
		svc.present(safe_delta)
	surface_patch_streamer.update_focus(_focus_pos, _quality_tier)
	var ring0_m: float = minf(256.0, float(demand_planner.get_evict_radius_tiles()) * (_terrain_context.tile_size_m if _terrain_context != null else 32.0))
	horizon_coordinator.sync_camera(_focus_pos, ring0_m)
	# Deterministic zero-wall-clock synthetic commit budget check for reproducible replay parity.
	var budget_ms: float = _terrain_context.frame_commit_budget_ms if _terrain_context != null else 2.0
	_budget.record_frame_ms(0.0)
	diagnostics.record_step_sample(
		0.0,
		budget_ms,
		resident_cache.get_resident_count(),
		mesh_uploader.get_uploaded_tile_count(),
		collision_service.get_active_collision_count(),
		job_dispatcher.get_pending_count()
	)


func capture_state() -> Dictionary:
	var sub_states: Dictionary = {}
	var order: Array[String] = []
	for svc: TerrainServiceBase in _ordered_services:
		var sid_str: String = String(svc.get_service_id())
		order.append(sid_str)
		sub_states[sid_str] = svc.capture_state()
	var body: Dictionary = {
		"coordinator_schema_version": COORDINATOR_SCHEMA_VERSION,
		"focus_pos": [
			snappedf(_focus_pos.x, 0.0001),
			snappedf(_focus_pos.y, 0.0001),
			snappedf(_focus_pos.z, 0.0001),
		],
		"quality_tier": _quality_tier,
		"edit_revision": _edit_revision,
		"view_xz": [snappedf(_view_xz.x, 0.0001), snappedf(_view_xz.y, 0.0001)],
		"budget": _budget.capture_state(),
		"service_order": order,
		"services": sub_states,
	}
	var canonical: Dictionary = WorldServiceRegistry.canonicalize_variant(body) as Dictionary
	canonical["state_digest_sha256"] = WorldServiceRegistry.compute_digest_sha256(canonical)
	return canonical


func restore_state(state: Dictionary) -> Error:
	_last_error = ""
	if not _configured:
		_last_error = "TerrainStreamingCoordinator.restore_state requires configured coordinator"
		return ERR_UNCONFIGURED
	if state.is_empty():
		_last_error = "empty terrain coordinator state"
		return ERR_INVALID_DATA
	if int(state.get("coordinator_schema_version", -1)) != COORDINATOR_SCHEMA_VERSION:
		_last_error = "unsupported coordinator_schema_version"
		return ERR_FILE_UNRECOGNIZED
	if state.has("state_digest_sha256"):
		var claimed: String = str(state.get("state_digest_sha256", ""))
		var body_copy: Dictionary = state.duplicate(true)
		body_copy.erase("state_digest_sha256")
		var computed: String = WorldServiceRegistry.compute_digest_sha256(body_copy)
		if claimed != computed:
			_last_error = "terrain coordinator digest mismatch"
			return ERR_FILE_CORRUPT
	if not (state.get("services", null) is Dictionary):
		_last_error = "missing terrain services dictionary"
		return ERR_INVALID_DATA
	var services_map: Dictionary = state["services"] as Dictionary
	for svc: TerrainServiceBase in _ordered_services:
		var sid_str: String = String(svc.get_service_id())
		if not services_map.has(sid_str) or not (services_map[sid_str] is Dictionary):
			_last_error = "missing state for terrain service '%s'" % sid_str
			return ERR_INVALID_DATA
		var verr: Error = svc.validate_state_envelope(services_map[sid_str] as Dictionary)
		if verr != OK:
			_last_error = "schema validation failed for terrain service '%s'" % sid_str
			return verr
	var fpos: Array = state.get("focus_pos", [0.0, 0.0, 0.0]) as Array
	if fpos.size() != 3:
		return ERR_INVALID_DATA
	_focus_pos = Vector3(float(fpos[0]), float(fpos[1]), float(fpos[2]))
	_quality_tier = str(state.get("quality_tier", "High"))
	_edit_revision = maxi(0, int(state.get("edit_revision", 0)))
	var vxz: Array = state.get("view_xz", [0.0, -1.0]) as Array
	_view_xz = Vector2(float(vxz[0]), float(vxz[1])) if vxz.size() == 2 else Vector2(0.0, -1.0)
	_budget.restore_state(state.get("budget", {}) as Dictionary)
	for svc: TerrainServiceBase in _ordered_services:
		var sid_str: String = String(svc.get_service_id())
		var err: Error = svc.restore_state(services_map[sid_str] as Dictionary)
		if err != OK:
			_last_error = "restore failed for terrain service '%s'" % sid_str
			return err
	return OK


func shutdown() -> void:
	for i: int in range(_ordered_services.size() - 1, -1, -1):
		var svc: TerrainServiceBase = _ordered_services[i]
		if svc != null:
			svc.shutdown()
	_free_coordinator_root()
	_activated = false
	_configured = false
	_terrain_context = null
	_world_context = null


func get_diagnostics_report() -> Dictionary:
	return {
		"configured": _configured,
		"activated": _activated,
		"quality_tier": _quality_tier,
		"edit_revision": _edit_revision,
		"resident_tiles": resident_cache.get_resident_count(),
		"uploaded_meshes": mesh_uploader.get_uploaded_tile_count(),
		"active_colliders": collision_service.get_active_collision_count(),
		"pending_jobs": job_dispatcher.get_pending_count(),
		"in_flight_jobs": job_dispatcher.get_in_flight_count(),
		"completed_jobs": job_dispatcher.get_completed_count(),
		"installs_last_tick": _installs_last_tick,
		"install_quota": _budget.install_quota(),
		"rust_chunk_jobs": job_dispatcher.is_rust_bridge_active(),
		"budget": _budget.get_telemetry(),
		"surface_patch": surface_patch_streamer.get_adapter_stats(),
		"horizon": horizon_coordinator.get_adapter_stats(),
		"diagnostics": diagnostics.get_summary(),
	}


func _free_coordinator_root() -> void:
	if _coordinator_root != null and is_instance_valid(_coordinator_root):
		var p: Node = _coordinator_root.get_parent()
		if p != null and is_instance_valid(p):
			p.remove_child(_coordinator_root)
		_coordinator_root.free()
	_coordinator_root = null
