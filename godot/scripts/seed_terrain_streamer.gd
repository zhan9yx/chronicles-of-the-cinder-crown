class_name SeedTerrainStreamer
extends Node3D

## Unified 5-Channel Multi-Noise Spline Terrain & 4-Ring Horizon Streamer (WP-V02-A).
##
## Streams contiguous 32m x 32m stepped 3D micro-voxel terrain chunks (Ring 0: 160-384m by tier)
## around the camera/player and automatically mounts & syncs the 4-Ring Continuous
## Distance-LOD Far Horizon (`Horizon`: Ring 1 256-640m @4m, Ring 2 640-1600m @16m,
## Ring 3 1600-4500m @48m) from the EXACT same Rust `SeedWorldGenNode` heightfield:
## - 5-channel multi-noise splines (`continentalness`, `erosion`, `peaks_and_valleys`,
##   `temperature`, `humidity`) driving smooth 8-biome blending:
##   `coastal_bay`, `wildflower_meadow`, `whispering_forest`, `terracotta_canyon`,
##   `highland_steppe`, `basalt_gorge`, `alpine_snowpeak`, `marsh_fen`.
## - Finer `1.0m` horizontal step resolution (32x32) in near chunks transitioning cleanly
##   with watertight perimeter skirts to `2.0m` mid chunks (16x16), with 3D stratified
##   cliff overhangs and carved continuous river gorges.
## - Wired Rust `CapitalGradingField` (`city_grading` + `terrain_blend`) eliminating
##   boxy terrace seams via smooth radial/spline embankments, road-grade blending,
##   coastal harbor slopes, and dressed stone retaining-wall feathering.
## - Real Jolt `StaticBody3D` + `ConcavePolygonShape3D` collision on near-ring chunks,
##   live crater/mound edits (`apply_terrain_edit`) with F5/F9 JSON persistence, and
##   0 orphan / 0 RID leak teardown.

const HORIZON_SCRIPT = preload("res://scripts/horizon.gd")
const RELIEF_TILE_QUEUE_SCRIPT = preload("res://scripts/seed_relief_tile_queue.gd")
const REFINEMENT_SCHEDULER_SCRIPT = preload("res://scripts/seed_refinement_scheduler.gd")
const HEIGHTMAP_SCRIPT = preload("res://scripts/seed_terrain_heightmap.gd")
const COVERAGE_SCRIPT = preload("res://scripts/seed_terrain_coverage.gd")
const STREAM_BUDGET = preload("res://scripts/seed_terrain_stream_budget.gd")

# M2-11 decomposition: cohesive slices live in terrain_services/; this node keeps the
# public contract and the mutable streaming state those static slices operate on.
const TILE_DEMAND_PLANNER = preload("res://scripts/terrain_services/tile_demand_planner.gd")
const TILE_JOB_DISPATCHER = preload("res://scripts/terrain_services/tile_job_dispatcher.gd")
const TILE_RESIDENT_CACHE = preload("res://scripts/terrain_services/tile_resident_cache.gd")
const TERRAIN_MESH_UPLOADER = preload("res://scripts/terrain_services/terrain_mesh_uploader.gd")
const TERRAIN_COLLISION_SERVICE = preload("res://scripts/terrain_services/terrain_collision_service.gd")
const TERRAIN_DIAGNOSTICS = preload("res://scripts/terrain_services/terrain_diagnostics.gd")
const TERRAIN_FALLBACK = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")
const TERRAIN_SCATTER_LIBRARY = preload("res://scripts/terrain_services/terrain_scatter_library.gd")

const TERRAIN_PBR_SHADER_PATH: String = TERRAIN_MESH_UPLOADER.TERRAIN_PBR_SHADER_PATH
const FLORA_SPRIG_WIND_SHADER_PATH: String = TERRAIN_SCATTER_LIBRARY.FLORA_SPRIG_WIND_SHADER_PATH
const DEFAULT_CATALOG_DIR: String = TERRAIN_SCATTER_LIBRARY.DEFAULT_CATALOG_DIR
const DEFAULT_RELIEF_V5_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const CONTACT_DECAL_RECEIVER_LAYER: int = TERRAIN_MESH_UPLOADER.CONTACT_DECAL_RECEIVER_LAYER

const V5_HABITAT_RADIUS_TILES: int = TILE_DEMAND_PLANNER.V5_HABITAT_RADIUS_TILES
const V5_QUALITY_CONFIGS: Dictionary = TILE_DEMAND_PLANNER.V5_QUALITY_CONFIGS
const V5_DEFAULT_HORIZON_RECENTER_M: float = 96.0
const V5_DEFAULT_MAX_DISPATCH_PER_CALL: int = 16
const V5_DEFAULT_MAX_HABITAT_PER_CALL: int = 1
const V5_DEFAULT_TRIANGLE_BUDGET: int = 250000
const V5_COLLIDER_SLICE_THRESHOLD_TRIS: int = TERRAIN_COLLISION_SERVICE.COLLIDER_SLICE_THRESHOLD_TRIS
const V5_COLLIDER_PART_TRIS_PER_STEP: int = TERRAIN_COLLISION_SERVICE.COLLIDER_PART_TRIS_PER_STEP
const V5_HEIGHTMAP_PROBE_STEPS: int = TERRAIN_COLLISION_SERVICE.HEIGHTMAP_PROBE_STEPS
const V5_CENTER_OFFSET: Array[Vector3i] = [Vector3i.ZERO]

const CATALOG_SCATTER_POOLS: Dictionary = TERRAIN_SCATTER_LIBRARY.CATALOG_SCATTER_POOLS

const CHUNK_SIZE_M: float = TERRAIN_FALLBACK.CHUNK_SIZE_M
const NEAR_CHUNK_CELLS: int = 32
const NEAR_CELL_SIZE_M: float = 1.0
const CHUNK_CELLS: int = TERRAIN_FALLBACK.CHUNK_CELLS
const CELL_SIZE_M: float = TERRAIN_FALLBACK.CELL_SIZE_M
const NEAR_LOD_RADIUS_CHUNKS: int = 2
const MASK_CLEARANCE_M: float = TERRAIN_FALLBACK.MASK_CLEARANCE_M
# Budgeted legacy streaming builds this Chebyshev ring synchronously (underfoot support).
const LEGACY_IMMEDIATE_RADIUS_CHUNKS: int = 1
const DEFAULT_SITE_PLAN_PATH: String = "res://data/capital_site_plan.json"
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

# Built-in fallback urban capital terrace masks (Zones A..F matching capital_site_plan.json)
const FALLBACK_CAPITAL_MASKS: Array[Dictionary] = [
	{"id": "seabed_harbor_basin", "min_x": -900.0, "max_x": 900.0, "min_z": -320.0, "max_z": 60.0, "y": -6.0, "is_water_basin": true, "blend_margin_m": 64.0},
	{"id": "t0_seawall_apron", "min_x": -460.0, "max_x": 460.0, "min_z": -64.0, "max_z": 24.0, "y": 0.0, "is_water_basin": false, "blend_margin_m": 48.0},
	{"id": "t0_west_locks_quay", "min_x": -660.0, "max_x": -460.0, "min_z": -260.0, "max_z": -40.0, "y": 0.0, "is_water_basin": false, "blend_margin_m": 48.0},
	{"id": "t0_west_wharf_deck", "min_x": -460.0, "max_x": -140.0, "min_z": -265.0, "max_z": -64.0, "y": 2.0, "is_water_basin": false, "blend_margin_m": 40.0},
	{"id": "t0_east_quay_deck", "min_x": 140.0, "max_x": 460.0, "min_z": -265.0, "max_z": -64.0, "y": 2.0, "is_water_basin": false, "blend_margin_m": 40.0},
	{"id": "t0_east_bastion_pad", "min_x": 300.0, "max_x": 430.0, "min_z": -92.0, "max_z": -8.0, "y": 4.0, "is_water_basin": false, "blend_margin_m": 40.0},
	{"id": "t1_port_market_terrace", "min_x": -220.0, "max_x": 780.0, "min_z": -520.0, "max_z": -296.0, "y": 12.0, "is_water_basin": false, "blend_margin_m": 52.0},
	{"id": "t2_hydro_mill_west_bank", "min_x": -430.0, "max_x": -336.0, "min_z": -600.0, "max_z": -450.0, "y": 34.0, "is_water_basin": false, "blend_margin_m": 48.0},
	{"id": "t2_hydro_mill_east_terrace", "min_x": -318.0, "max_x": -210.0, "min_z": -600.0, "max_z": -450.0, "y": 34.0, "is_water_basin": false, "blend_margin_m": 48.0},
	{"id": "t2_hydro_mill_north_deck", "min_x": -336.0, "max_x": -318.0, "min_z": -600.0, "max_z": -544.0, "y": 34.0, "is_water_basin": false, "blend_margin_m": 48.0},
	{"id": "t2_hydro_mill_south_deck", "min_x": -336.0, "max_x": -318.0, "min_z": -496.0, "max_z": -450.0, "y": 34.0, "is_water_basin": false, "blend_margin_m": 48.0},
	{"id": "t2_hydro_canal_bed", "min_x": -336.0, "max_x": -318.0, "min_z": -544.0, "max_z": -496.0, "y": 30.5, "is_water_basin": true, "blend_margin_m": 48.0},
	{"id": "t2_lower_aqueduct_bank", "min_x": -620.0, "max_x": -280.0, "min_z": -660.0, "max_z": -600.0, "y": 38.0, "is_water_basin": false, "blend_margin_m": 52.0},
	{"id": "t2_west_cliff_forge", "min_x": -700.0, "max_x": -570.0, "min_z": -740.0, "max_z": -640.0, "y": 44.0, "is_water_basin": false, "blend_margin_m": 56.0},
	{"id": "t2_upper_aqueduct_bank", "min_x": -610.0, "max_x": -260.0, "min_z": -930.0, "max_z": -830.0, "y": 50.0, "is_water_basin": false, "blend_margin_m": 56.0},
	{"id": "t2_guild_terrace_west", "min_x": -210.0, "max_x": 80.0, "min_z": -800.0, "max_z": -520.0, "y": 42.0, "is_water_basin": false, "blend_margin_m": 56.0},
	{"id": "t2_spine_switchback_deck", "min_x": 80.0, "max_x": 480.0, "min_z": -800.0, "max_z": -520.0, "y": 44.0, "is_water_basin": false, "blend_margin_m": 56.0},
	{"id": "t2_east_cove_terrace", "min_x": 480.0, "max_x": 780.0, "min_z": -780.0, "max_z": -520.0, "y": 40.0, "is_water_basin": false, "blend_margin_m": 56.0},
	{"id": "t3_inner_rampart_terrace", "min_x": 60.0, "max_x": 720.0, "min_z": -1020.0, "max_z": -800.0, "y": 78.0, "is_water_basin": false, "blend_margin_m": 72.0},
	{"id": "t3_merchant_crescent_deck", "min_x": -220.0, "max_x": 60.0, "min_z": -1060.0, "max_z": -820.0, "y": 86.0, "is_water_basin": false, "blend_margin_m": 72.0},
	{"id": "t4_acropolis_civic_plaza", "min_x": 120.0, "max_x": 470.0, "min_z": -1220.0, "max_z": -1030.0, "y": 136.0, "is_water_basin": false, "blend_margin_m": 96.0},
	{"id": "t5_high_reservoir_deck", "min_x": 260.0, "max_x": 440.0, "min_z": -1360.0, "max_z": -1220.0, "y": 148.0, "is_water_basin": false, "blend_margin_m": 110.0},
	{"id": "t5_eastern_keep_bailey", "min_x": 470.0, "max_x": 660.0, "min_z": -1280.0, "max_z": -1090.0, "y": 152.0, "is_water_basin": false, "blend_margin_m": 110.0},
]

var _world_seed: int = 202604
var _seed_lo: int = 202604
var _seed_hi: int = 0
var _quality_tier: String = "High"
var _initialized: bool = false

# Optional Rust GDExtension nodes (untyped for headless / fallback safety)
var _world_gen_node: Node = null
var _terrain_edits_node: Node = null
var _rust_world_gen_active: bool = false
var _rust_terrain_edits_active: bool = false

# Live 4-Ring Continuous Far Horizon (Rings 1..3 synced automatically around camera)
var _horizon: Horizon = null

var _chunks_root: Node3D = null
var _capital_masks: Array[Dictionary] = []
var _terrain_edits: Array[Dictionary] = []
var _edit_revision: int = 0
var _edit_epoch: int = 1
var _next_edit_id: int = 1

# Active chunk dictionary keyed by "cx,cz"
var _chunks: Dictionary = {}
var _lru_tick: int = 0

# Shared visual resources (released cleanly on clear_terrain)
var _terrain_material: Material = null
var _scatter_lib: TERRAIN_SCATTER_LIBRARY = TERRAIN_SCATTER_LIBRARY.new()
var _foliage_sim_time_s: float = 0.0
var _vegetation_coverage: COVERAGE_SCRIPT = COVERAGE_SCRIPT.new()
var _stream_budget: STREAM_BUDGET = STREAM_BUDGET.new()
var _legacy_dirty_scatter: Dictionary = {}
# Opt-in budgeted legacy streaming: outer-ring chunk builds wait in the dispatcher queue.
var _legacy_jobs: TILE_JOB_DISPATCHER = TILE_JOB_DISPATCHER.new()
var _legacy_budgeted: bool = false
var _legacy_heading_xz: Vector2 = Vector2(0.0, -1.0)
var _last_stream_frame_usec: int = 0

# Telemetry counters
var _total_chunks_built: int = 0
var _total_build_time_ms: float = 0.0
var _max_chunk_build_ms: float = 0.0
var _total_chunks_evicted: int = 0
var _last_center_chunk: Vector2i = Vector2i(0, 0)
var _last_camera_pos: Vector3 = DEFAULT_SPAWN_ANCHOR

# v0.5.0 Atomic Multi-Span Relief Streaming State (WP-050-Q; completely inert when false)
var _relief_v5_active: bool = false
var _v5_plan_dict: Dictionary = {}
var _v5_plan_json: String = ""
var _v5_options: Dictionary = {}
var _v5_world_gen_node: Node = null
var _owns_v5_world_gen: bool = false
var _v5_horizon_node: Node = null
var _owns_v5_horizon: bool = false
var _v5_micro_runtime: Node = null
var _owns_v5_micro_runtime: bool = false
var _v5_habitat_renderer: Node = null
var _v5_hydrator: Object = null
var _v5_queue: RELIEF_TILE_QUEUE_SCRIPT = null
var _v5_tiles_root: Node3D = null
var _v5_staging_root: Node3D = null
var _v5_resident_tiles: Dictionary = {}  # "tx,tz" -> Dictionary
var _v5_staging_tiles: Dictionary = {}   # "tx,tz" -> Dictionary (incremental Jolt collider staging)
var _v5_loaded_habitat_keys: Dictionary = {}  # "tx_tz" -> Vector2i(tx, tz)
var _v5_dirty_habitat_keys: Dictionary = {}   # "tx_tz" -> true
var _v5_pending_habitat_evictions: Dictionary = {} # "tx_tz" -> true
var _v5_hero_aabbs_xz: Array[Array] = []      # Array of [min_x, min_z, max_x, max_z]
var _v5_multispan_aabbs_xz: Array[Array] = [] # Exact arches / sea caves / passageways requiring LOD 0 sync
var _v5_canonical_support_lods: Dictionary[Vector2i, int] = {}
var _v5_pilot_bounds_xz: Array[float] = [-460.0, -610.0, -140.0, -310.0]
var _v5_revision: int = 0
var _v5_rust_dropped_stale: int = 0
var _v5_underfoot_missing_count: int = 0
var _v5_swap_seq: int = 0
var _v5_sync_builds: int = 0
var _v5_async_commits: int = 0
var _v5_atomic_swaps: int = 0
var _v5_horizon_built: bool = false
var _v5_horizon_anchor_xz: Vector2 = Vector2.ZERO
var _v5_horizon_recenter_m: float = V5_DEFAULT_HORIZON_RECENTER_M
var _v5_horizon_rebuilds: int = 0
var _v5_horizon_last_ring0_m: float = 224.0
var _v5_last_focus_pos: Vector3 = Vector3.ZERO
var _v5_has_focus: bool = false
var _v5_last_heading_xz: Vector2 = Vector2(0.0, -1.0)
var _v5_last_habitat_focus_pos: Vector3 = Vector3(INF, INF, INF)
var _v5_max_dispatch_per_call: int = V5_DEFAULT_MAX_DISPATCH_PER_CALL
var _v5_max_habitat_per_call: int = V5_DEFAULT_MAX_HABITAT_PER_CALL
var _v5_overrides: Dictionary = {}
var _v5_cached_quality_config: Dictionary = {}
var _v5_cached_quality_tier: String = ""
var _v5_immediate_offsets: Dictionary = {}
var _v5_ring_request_cursor: int = 0
var _v5_ring_offsets: Array[Vector3i] = []
var _v5_inflight_limit: int = RELIEF_TILE_QUEUE_SCRIPT.DEFAULT_MAX_INFLIGHT
var _v5_pending_evictions: Array[String] = []
var _v5_destination_key: String = ""
var _v5_destination_pos: Vector3 = Vector3.ZERO
var _v5_destination_requested_revision: int = -1
var _v5_habitat_candidates: Dictionary = {} # Vector2i -> true, updated on terrain residency changes
var _v5_habitat_candidate_order: Array[Vector2i] = []
var _v5_habitat_candidate_order_dirty: bool = true
var _v5_pending_habitat_sample: Dictionary = {}
var _v5_pending_habitat_install: Dictionary = {}
var _v5_habitat_worker_results_accepted: int = 0
var _v5_habitat_window_dirty: bool = true
var _v5_habitat_focus_tile: Vector2i = Vector2i.ZERO
var _v5_habitat_window_radius: int = 0
var _v5_habitat_window_revision: int = 0
var _v5_last_pump_ms: float = 0.0
var _v5_peak_pump_ms: float = 0.0

# v0.6.0 Near-Field Refined Tile Streaming, Mesh Deduplication Cache & Zero-Gap Handover (WP-060-S)
const V6_MAX_CACHED_TILE_MESHES: int = 256
const V6_DEFAULT_TILE_TRI_BUDGET: int = 48000
const V6_DEFAULT_TOTAL_TRI_BUDGET: int = 250000
const V6_NEAR_FIELD_RADIUS_TILES: Dictionary = TILE_DEMAND_PLANNER.V6_NEAR_FIELD_RADIUS_TILES

var _v6_refinement_enabled: bool = false
var _v6_composition_packet: Dictionary = {}
var _v6_tile_tri_budget: int = V6_DEFAULT_TILE_TRI_BUDGET
var _v6_total_tri_budget: int = V6_DEFAULT_TOTAL_TRI_BUDGET
var _v6_near_field_radius_tiles: int = 3
var _v6_mesh_cache: Dictionary = {}       # cache_key -> {mesh, vcount, tri_count, last_used}
var _v6_built_mesh_keys: Dictionary = {}  # cache_key -> int (active-cache build count, invariant <= 1)
var _v6_cache_hits: int = 0
var _v6_cache_misses: int = 0
var _v6_duplicate_model_loads: int = 0
var _v6_collision_gap_frames: int = 0
var _v6_handover_count: int = 0
var _v6_refined_swap_count: int = 0
var _v6_fallback_v5_tiles: int = 0
var _v6_commit_window: TERRAIN_DIAGNOSTICS.CommitWindow = TERRAIN_DIAGNOSTICS.CommitWindow.new()
var _v6_last_rust_refine_ms: float = 0.0
var _v7_pending_refinement: Dictionary = {}
var _v7_worker_refinement_results_accepted: int = 0
var profile_visual_work: bool = false
var visual_work_stage_usec: Dictionary = {}

# v0.7.0 Explicit Refinement Scheduler & 6-Category Visual Readiness State (WP-070-D)
var _v7_scheduler: REFINEMENT_SCHEDULER_SCRIPT = null
var _v5_attempted_empty_habitat_keys: Dictionary = {} # "tx_tz" -> revision
var _v7_edge_aabbs_xz: Array[Array] = []
var _v7_seating_aabbs_xz: Array[Array] = []
var _v7_road_aabbs_xz: Array[Array] = []
var _v7_shore_aabbs_xz: Array[Array] = []
var _v7_total_commits: int = 0
var _v7_horizon_stable_frames: int = 0
var _v7_foliage_stable_frames: int = 0
var _v7_aerial_synced: bool = false
var _v7_near_field_radius_override: int = -1
var _v5_enqueued_ring_valid: bool = false
var _v5_last_enqueued_focus_tile: Vector2i = Vector2i(2147483647, 2147483647)
var _v5_last_enqueued_revision: int = -1
var _v5_last_enqueued_tier: String = ""
var _v7_cached_desired_base_r: int = -1
var _v7_cached_desired_base_cnt: int = 0
var _v7_cached_col_commits: int = -1
var _v7_cached_col_res_sz: int = -1
var _v7_cached_col_in_tree: bool = false
var _v7_cached_active_col_tiles: int = 0
var _v7_cached_missing_col_tiles: int = 0
var _v7_last_readiness_cache_valid: bool = false
var _v7_last_readiness_has_pending: bool = true


func _process(delta: float) -> void:
	if not _legacy_dirty_scatter.is_empty():
		var key: String = str(_legacy_dirty_scatter.keys()[0])
		_legacy_dirty_scatter.erase(key)
		if _chunks.has(key):
			var rec: Dictionary = _chunks[key]
			var origin: Vector3 = rec["origin"]
			var result: Dictionary = _build_chunk_scatter(rec["node"], rec["scatter_heights"], rec["scatter_biomes"], rec["cells"], rec["cell_size_m"], origin.x, origin.z, _masks_affecting_chunk(origin.x, origin.z))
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
# Public API
# ------------------------------------------------------------------------------

func init_terrain(world_seed: int, capital_masks: Array, quality_tier: String = "High") -> Dictionary:
	clear_terrain()

	_world_seed = world_seed
	_seed_lo = world_seed & 0xFFFFFFFF
	_seed_hi = (world_seed >> 32) & 0xFFFFFFFF
	_quality_tier = _normalize_quality(quality_tier)
	_edit_revision = 0
	_edit_epoch = 1
	_next_edit_id = 1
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

	# Contiguous Ring 0 disk ordered nearest-first for instant near-ring collision. Budgeted
	# mode builds only the immediate ring now and queues the rest by priority ring.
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
			# Hysteresis prevents LOD thrashing across the 1.0m <-> 2.0m ring boundary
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

	# Clean LRU unloading outside hysteresis band + resident cap enforcement
	for key: String in TILE_RESIDENT_CACHE.legacy_out_of_radius_keys(_chunks, center, evict_r_sq):
		_evict_chunk(key)
		unloaded_this_call += 1
	var max_res: int = int(QUALITY_MAX_RESIDENT.get(_quality_tier, 320))
	for key: String in TILE_RESIDENT_CACHE.legacy_lru_overflow_keys(_chunks, max_res, _lru_tick):
		_evict_chunk(key)
		unloaded_this_call += 1

	# Automatically sync 4-Ring Continuous Far Horizon to active camera & Ring 0 radius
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
		"avg_chunk_build_ms": (_total_build_time_ms / float(maxi(1, _total_chunks_built))),
		"horizon_synced": bool(horizon_sync.get("ok", false)),
		"horizon_rebuilt_rings": horizon_sync.get("rebuilt_rings", []),
		"active_biomes": _collect_active_biomes(),
	}


## Enables the budgeted legacy chunk streamer: `update_around` builds only the immediate
## ring synchronously and `pump_legacy_streaming` (auto-called from `_process`) installs
## the queued outer ring under the 2.5 ms steady / 4.5 ms burst main-thread cap.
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
	_stream_budget.begin_frame(_last_camera_pos, _stream_frame_delta_s(), _legacy_jobs.count_deferred_at_most(STREAM_BUDGET.PRIORITY_IMMEDIATE))
	var budget_ms: float = maxf(_stream_budget.resolve_frame_budget_ms(max_commit_ms), 0.25)
	var stream_r: int = int(QUALITY_STREAM_RADII.get(_quality_tier, 8))
	var phys_r: int = mini(stream_r, int(QUALITY_PHYSICS_RADII.get(_quality_tier, 4)))
	var near_r_sq: int = NEAR_LOD_RADIUS_CHUNKS * NEAR_LOD_RADIUS_CHUNKS
	var near_hyst_sq: int = (NEAR_LOD_RADIUS_CHUNKS + 1) * (NEAR_LOD_RADIUS_CHUNKS + 1)
	var built: int = 0
	while _initialized and _legacy_jobs.get_deferred_count() > 0:
		# Admit the next build only if its average cost still fits this frame.
		var avg_ms: float = _total_build_time_ms / float(maxi(1, _total_chunks_built))
		if built > 0 and STREAM_BUDGET.elapsed_ms(t0) + avg_ms > budget_ms:
			break
		var job: Dictionary = _legacy_jobs.take_next_deferred_build()
		var cx: int = int(job["cx"])
		var cz: int = int(job["cz"])
		var dx: int = cx - center.x
		var dz: int = cz - center.y
		var d2: int = dx * dx + dz * dz
		if d2 > stream_r * stream_r:
			continue
		var want_near_lod: bool = d2 <= near_r_sq
		var key: String = _chunk_key(cx, cz)
		if _chunks.has(key):
			var is_near_now: bool = bool((_chunks[key] as Dictionary).get("is_near_lod", false))
			if not ((want_near_lod and not is_near_now) or (is_near_now and d2 > near_hyst_sq)):
				continue
			_evict_chunk(key, false)
		_build_and_store_chunk(cx, cz, d2 <= phys_r * phys_r, want_near_lod)
		built += 1
	var elapsed_ms: float = STREAM_BUDGET.elapsed_ms(t0)
	_stream_budget.record_frame_ms(elapsed_ms)
	return {
		"ok": true,
		"built": built,
		"remaining": _legacy_jobs.get_deferred_count(),
		"elapsed_ms": elapsed_ms,
		"budget_ms": budget_ms,
		"burst": _stream_budget.is_burst(),
	}


func get_stream_budget_telemetry() -> Dictionary:
	return _stream_budget.get_telemetry()


func _legacy_priority(cx: int, cz: int, center: Vector2i) -> int:
	return STREAM_BUDGET.classify_priority(Vector2i(cx, cz), center, _legacy_heading_xz, STREAM_BUDGET.DEFAULT_VIEW_COS, LEGACY_IMMEDIATE_RADIUS_CHUNKS)


func _stream_frame_delta_s() -> float:
	var now: int = Time.get_ticks_usec()
	var delta_s: float = STREAM_BUDGET.MIN_FRAME_DELTA_S if _last_stream_frame_usec <= 0 else float(now - _last_stream_frame_usec) * 0.000001
	_last_stream_frame_usec = now
	return delta_s


func sample_environment(world_pos: Vector3) -> Dictionary:
	# The relief HUD uses district climate only. Avoid a synchronous support
	# query while streaming, especially on a cold arrival at a distant camp.
	if _relief_v5_active:
		return {"biome_name_cn": "山地地貌", "in_capital_bounds": true, "temperature_c": 16.5, "relief_v5": true}
	return sample_biome_and_height(world_pos)


func sample_biome_and_height(world_pos: Vector3) -> Dictionary:
	if _relief_v5_active:
		var probe_y: float = world_pos.y + 4.0 if absf(world_pos.y) > 0.01 else 260.0
		var drop_m: float = 32.0 if absf(world_pos.y) > 0.01 else 320.0
		var sup: Dictionary = sample_support_v5(Vector3(world_pos.x, probe_y, world_pos.z), drop_m, 1.5)
		if not bool(sup.get("found", false)):
			sup = sample_support_v5(Vector3(world_pos.x, 260.0, world_pos.z), 320.0, 1.0)
		var sup_y: float = float(sup.get("y_m", 0.0))
		var sup_n: Vector3 = sup.get("normal", Vector3.UP) as Vector3
		var slope_deg_v5: float = rad_to_deg(acos(clampf(sup_n.normalized().y, -1.0, 1.0)))
		var result := sample_environment(world_pos)
		result.merge({
			"ok": bool(sup.get("found", false)),
			"biome_id": "coastal_bay" if sup_y < 2.0 else ("alpine_snowpeak" if sup_y > 175.0 else "wildflower_meadow"),
			"biome_code": 0 if sup_y < 2.0 else (6 if sup_y > 175.0 else 1),
			"height_m": sup_y,
			"continuous_graded_height_m": sup_y,
			"raw_height_m": sup_y,
			"water_surface_y_m": 0.0,
			"river_factor": 0.0,
			"slope_deg": slope_deg_v5,
		})
		return result

	# Match the active chunk's horizontal step resolution (1.0m near or 2.0m mid)
	# so sampled height aligns with the rendered stepped top quad and Jolt collider.
	var snap_cs: float = _resolve_cell_size_at(world_pos)
	var col_x: float = (floor(world_pos.x / snap_cs) + 0.5) * snap_cs
	var col_z: float = (floor(world_pos.z / snap_cs) + 0.5) * snap_cs

	if _rust_world_gen_active and _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("sample_graded_point"):
		var res: Dictionary = _world_gen_node.call(
			"sample_graded_point",
			_world_seed,
			col_x,
			col_z,
			snap_cs,
			_terrain_edits
		) as Dictionary
		if bool(res.get("ok", false)):
			return res

	# Deterministic GDScript fallback when GDExtension is unavailable
	var c_raw: Dictionary = _evaluate_procedural_terrain_fallback(col_x, col_z)
	var b_code: int = int(c_raw["biome_code"])
	var h_raw: float = float(c_raw["height_m"])
	var h_w_raw: float = float(_evaluate_procedural_terrain_fallback(col_x - snap_cs, col_z)["height_m"])
	var h_e_raw: float = float(_evaluate_procedural_terrain_fallback(col_x + snap_cs, col_z)["height_m"])
	var h_n_raw: float = float(_evaluate_procedural_terrain_fallback(col_x, col_z - snap_cs)["height_m"])
	var h_s_raw: float = float(_evaluate_procedural_terrain_fallback(col_x, col_z + snap_cs)["height_m"])

	var grad_x: float = (h_e_raw - h_w_raw) / (2.0 * snap_cs)
	var grad_z: float = (h_s_raw - h_n_raw) / (2.0 * snap_cs)
	var slope_est: float = sqrt(grad_x * grad_x + grad_z * grad_z)

	var h_final: float = TERRAIN_FALLBACK.finalize_cell_height(col_x, col_z, h_raw, slope_est, snap_cs, _capital_masks, _terrain_edits)
	var h_w_fin: float = TERRAIN_FALLBACK.finalize_cell_height(col_x - snap_cs, col_z, h_w_raw, slope_est, snap_cs, _capital_masks, _terrain_edits)
	var h_e_fin: float = TERRAIN_FALLBACK.finalize_cell_height(col_x + snap_cs, col_z, h_e_raw, slope_est, snap_cs, _capital_masks, _terrain_edits)
	var h_n_fin: float = TERRAIN_FALLBACK.finalize_cell_height(col_x, col_z - snap_cs, h_n_raw, slope_est, snap_cs, _capital_masks, _terrain_edits)
	var h_s_fin: float = TERRAIN_FALLBACK.finalize_cell_height(col_x, col_z + snap_cs, h_s_raw, slope_est, snap_cs, _capital_masks, _terrain_edits)

	var fin_gx: float = (h_e_fin - h_w_fin) / (2.0 * snap_cs)
	var fin_gz: float = (h_s_fin - h_n_fin) / (2.0 * snap_cs)
	var slope_deg: float = rad_to_deg(atan(sqrt(fin_gx * fin_gx + fin_gz * fin_gz)))
	var b_def: Dictionary = BIOME_DEFS[clampi(b_code, 0, BIOME_DEFS.size() - 1)]

	return {
		"ok": true,
		"biome_id": str(b_def["id"]),
		"biome_name_cn": str(b_def["name_cn"]),
		"biome_code": b_code,
		"secondary_biome_id": str(BIOME_DEFS[clampi(int(c_raw.get("secondary_biome_code", b_code)), 0, BIOME_DEFS.size() - 1)]["id"]),
		"secondary_weight": float(c_raw.get("secondary_weight", 0.0)),
		"height_m": h_final,
		"continuous_graded_height_m": h_final,
		"raw_height_m": h_raw,
		"water_surface_y_m": float(c_raw.get("water_surface_y_m", 0.0)),
		"river_factor": float(c_raw.get("river_factor", 0.0)),
		"slope_deg": slope_deg,
		"in_capital_bounds": _is_point_in_capital_masks(world_pos.x, world_pos.z),
		"temperature_c": float(c_raw.get("temperature_c", 17.5)),
	}


## Additive on-demand 8-biome wilderness sampler (zero impact on WP-PERF-A streaming budgets).
## Accurately classifies all 8 biomes even while v0.5/v0.7 relief mode is active and grounds
## height using live relief support when available.
func sample_wilderness_biome_and_ground(world_pos: Vector3, streamed_support: bool = false) -> Dictionary:
	var px: float = world_pos.x
	var pz: float = world_pos.z

	var in_v5_pilot: bool = false
	if _v5_pilot_bounds_xz.size() >= 4:
		in_v5_pilot = (
			px >= _v5_pilot_bounds_xz[0]
			and px <= _v5_pilot_bounds_xz[2]
			and pz >= _v5_pilot_bounds_xz[1]
			and pz <= _v5_pilot_bounds_xz[3]
		)
	var in_cap_masks: bool = _is_point_in_capital_masks(px, pz)

	# Query full 8-biome field from Rust world_gen when available, else deterministic GDScript fallback
	var wg: Node = _v5_world_gen_node if (_v5_world_gen_node != null and is_instance_valid(_v5_world_gen_node)) else _world_gen_node
	var biome_id: String = "wildflower_meadow"
	var biome_name_cn: String = "野花草甸"
	var biome_code: int = BIOME_WILDFLOWER_MEADOW
	var height_m: float = 0.0
	var water_y_m: float = 0.0
	var river_factor: float = 0.0
	var slope_deg: float = 0.0
	var temperature_c: float = 17.0
	var queried_rust: bool = false
	var atlas_fields: Dictionary = {}

	if wg != null and is_instance_valid(wg) and wg.has_method("sample_graded_point"):
		var rg: Variant = wg.call("sample_graded_point", _world_seed, px, pz, 2.0, _terrain_edits)
		if rg is Dictionary and bool((rg as Dictionary).get("ok", false)):
			var rgd: Dictionary = rg as Dictionary
			biome_id = str(rgd.get("biome_id", biome_id))
			biome_name_cn = str(rgd.get("biome_name_cn", biome_name_cn))
			biome_code = int(rgd.get("biome_code", biome_code))
			height_m = float(rgd.get("height_m", 0.0))
			water_y_m = float(rgd.get("water_surface_y_m", 0.0))
			river_factor = float(rgd.get("river_factor", 0.0))
			slope_deg = float(rgd.get("slope_deg", 0.0))
			temperature_c = float(rgd.get("temperature_c", 17.0))
			for key: String in ["biome_weights", "secondary_biome_id", "secondary_weight", "road_weight", "atlas_wetness", "scatter_scale"]:
				if rgd.has(key):
					atlas_fields[key] = rgd[key]
			queried_rust = true

	if not queried_rust:
		var c_raw: Dictionary = _evaluate_procedural_terrain_fallback(px, pz)
		biome_code = clampi(int(c_raw.get("biome_code", BIOME_WILDFLOWER_MEADOW)), 0, BIOME_DEFS.size() - 1)
		var b_def: Dictionary = BIOME_DEFS[biome_code]
		biome_id = str(b_def["id"])
		biome_name_cn = str(b_def["name_cn"])
		height_m = float(c_raw.get("height_m", 0.0))
		water_y_m = float(c_raw.get("water_surface_y_m", 0.0))
		river_factor = float(c_raw.get("river_factor", 0.0))
		temperature_c = float(c_raw.get("temperature_c", 17.0))
		var h_w: float = float(_evaluate_procedural_terrain_fallback(px - 2.0, pz).get("height_m", height_m))
		var h_e: float = float(_evaluate_procedural_terrain_fallback(px + 2.0, pz).get("height_m", height_m))
		var h_n: float = float(_evaluate_procedural_terrain_fallback(px, pz - 2.0).get("height_m", height_m))
		var h_s: float = float(_evaluate_procedural_terrain_fallback(px, pz + 2.0).get("height_m", height_m))
		var gx: float = (h_e - h_w) * 0.25
		var gz: float = (h_s - h_n) * 0.25
		slope_deg = rad_to_deg(atan(sqrt(gx * gx + gz * gz)))

	var relief_grounded: bool = false
	if _relief_v5_active:
		var probe_y := maxf(height_m + 32.0, 220.0)
		var sup: Dictionary
		if streamed_support and is_instance_valid(_v5_world_gen_node) \
				and _v5_world_gen_node.has_method("sample_support_v5_streamed"):
			sup = _v5_world_gen_node.call("sample_support_v5_streamed", px, probe_y, pz, 320.0, 1.0)
			if sup.get("pending", false):
				return {"ok": false, "pending": true}
		else:
			sup = sample_support_v5(Vector3(px, probe_y, pz), 320.0, 1.0)
		if bool(sup.get("found", false)):
			var sy: float = float(sup.get("y_m", height_m))
			if is_finite(sy):
				height_m = sy
				var sn: Vector3 = (sup.get("normal", Vector3.UP) as Vector3).normalized()
				slope_deg = rad_to_deg(acos(clampf(sn.y, -1.0, 1.0)))
				relief_grounded = true

	var near_water: bool = river_factor >= 0.22 or height_m <= (water_y_m + 3.5) or biome_id == "coastal_bay" or biome_id == "marsh_fen"
	var result: Dictionary = {
		"ok": true,
		"biome_id": biome_id,
		"biome_name_cn": biome_name_cn,
		"biome_code": biome_code,
		"height_m": height_m,
		"water_surface_y_m": water_y_m,
		"river_factor": river_factor,
		"slope_deg": slope_deg,
		"near_water": near_water,
		"temperature_c": temperature_c,
		"in_capital_bounds": in_cap_masks or in_v5_pilot,
		"relief_grounded": relief_grounded,
	}
	result.merge(atlas_fields)
	return result


func apply_terrain_edit(world_pos: Vector3, radius_m: float, delta_y: float) -> Dictionary:
	var safe_radius: float = clampf(radius_m, 0.5, 96.0)
	var safe_delta: float = clampf(delta_y, -64.0, 64.0)
	if absf(safe_delta) < 0.01:
		return {
			"ok": false,
			"error": "delta_y_too_small",
			"rev": _edit_revision,
			"rebuilt_chunk_count": 0,
		}

	var before_h: float = float(sample_biome_and_height(world_pos)["height_m"])
	var base_rev: int = _edit_revision
	var next_rev: int = _edit_revision + 1
	var edit_id: int = _next_edit_id
	_next_edit_id += 1
	_edit_revision = next_rev

	var edit_rec: Dictionary = {
		"id": edit_id,
		"x": world_pos.x,
		"y": world_pos.y,
		"z": world_pos.z,
		"radius_m": safe_radius,
		"delta_y": safe_delta,
		"rev": next_rev,
	}
	_terrain_edits.append(edit_rec)

	var affected_coords: Array[Vector2i] = _chunk_coords_overlapping_circle(world_pos.x, world_pos.z, safe_radius + CELL_SIZE_M)
	var rust_synced: bool = _sync_edit_to_rust_node(base_rev, next_rev, affected_coords, safe_delta)

	var rebuilt_keys: Array[String] = []
	for coord: Vector2i in affected_coords:
		var key: String = _chunk_key(coord.x, coord.y)
		if _chunks.has(key):
			var old_rec: Dictionary = _chunks[key] as Dictionary
			var keep_phys: bool = bool(old_rec.get("has_physics", false))
			var keep_near: bool = bool(old_rec.get("is_near_lod", false))
			var old_lru: int = int(old_rec.get("last_used", _lru_tick))
			_evict_chunk(key, false)
			var rebuilt: Dictionary = _build_and_store_chunk(coord.x, coord.y, keep_phys, keep_near)
			rebuilt["last_used"] = old_lru
			rebuilt_keys.append(key)

	var after_h: float = float(sample_biome_and_height(world_pos)["height_m"])
	return {
		"ok": true,
		"edit_id": edit_id,
		"rev": next_rev,
		"affected_chunks": rebuilt_keys,
		"rebuilt_chunk_count": rebuilt_keys.size(),
		"rust_edits_synced": rust_synced,
		"center_height_before_m": before_h,
		"center_height_after_m": after_h,
	}


func serialize_edits_json() -> String:
	var out_edits: Array[Dictionary] = []
	for e: Dictionary in _terrain_edits:
		out_edits.append({
			"id": int(e.get("id", 0)),
			"x": float(e.get("x", 0.0)),
			"y": float(e.get("y", 0.0)),
			"z": float(e.get("z", 0.0)),
			"radius_m": float(e.get("radius_m", 1.0)),
			"delta_y": float(e.get("delta_y", 0.0)),
			"rev": int(e.get("rev", 1)),
		})
	var payload: Dictionary = {
		"schema_version": 1,
		"world_seed": _world_seed,
		"edit_revision": _edit_revision,
		"edits": out_edits,
	}
	return JSON.stringify(payload)


func restore_edits_json(json_text: String) -> bool:
	var trimmed: String = json_text.strip_edges()
	if trimmed.is_empty():
		return false
	var parser: JSON = JSON.new()
	if parser.parse(trimmed) != OK:
		return false
	var parsed: Variant = parser.data
	if not (parsed is Dictionary):
		return false
	var doc: Dictionary = parsed as Dictionary
	if int(doc.get("schema_version", 0)) != 1:
		return false
	var raw_edits: Variant = doc.get("edits", null)
	if not (raw_edits is Array):
		return false

	var validated: Array[Dictionary] = []
	var max_id: int = 0
	var max_rev: int = 0
	for item_v: Variant in (raw_edits as Array):
		if not (item_v is Dictionary):
			return false
		var item: Dictionary = item_v as Dictionary
		if not item.has("x") or not item.has("z") or not item.has("radius_m") or not item.has("delta_y"):
			return false
		var ex: float = float(item["x"])
		var ey: float = float(item.get("y", 0.0))
		var ez: float = float(item["z"])
		var er: float = float(item["radius_m"])
		var ed: float = float(item["delta_y"])
		if is_nan(ex) or is_inf(ex) or is_nan(ez) or is_inf(ez) or is_nan(er) or is_inf(er) or er <= 0.0 or is_nan(ed) or is_inf(ed):
			return false
		var eid: int = int(item.get("id", validated.size() + 1))
		var erev: int = maxi(1, int(item.get("rev", validated.size() + 1)))
		max_id = maxi(max_id, eid)
		max_rev = maxi(max_rev, erev)
		validated.append({
			"id": eid,
			"x": ex,
			"y": ey,
			"z": ez,
			"radius_m": clampf(er, 0.5, 96.0),
			"delta_y": clampf(ed, -64.0, 64.0),
			"rev": erev,
		})

	var dirty_chunks: Dictionary = {}
	for old_e: Dictionary in _terrain_edits:
		for coord: Vector2i in _chunk_coords_overlapping_circle(float(old_e["x"]), float(old_e["z"]), float(old_e["radius_m"]) + CELL_SIZE_M):
			var key: String = _chunk_key(coord.x, coord.y)
			if _chunks.has(key):
				dirty_chunks[key] = coord
	for new_e: Dictionary in validated:
		for coord: Vector2i in _chunk_coords_overlapping_circle(float(new_e["x"]), float(new_e["z"]), float(new_e["radius_m"]) + CELL_SIZE_M):
			var key: String = _chunk_key(coord.x, coord.y)
			if _chunks.has(key):
				dirty_chunks[key] = coord

	_terrain_edits = validated
	_edit_revision = maxi(max_rev, int(doc.get("edit_revision", validated.size())))
	_next_edit_id = maxi(max_id + 1, validated.size() + 1)

	if _rust_terrain_edits_active and _terrain_edits_node != null and is_instance_valid(_terrain_edits_node):
		_terrain_edits_node.call("reset")
		_edit_epoch += 1
		if _edit_revision > 0:
			var sync_coords: Array[Vector2i] = []
			for k_v: Variant in dirty_chunks.keys():
				sync_coords.append(dirty_chunks[k_v] as Vector2i)
			if sync_coords.is_empty():
				sync_coords.append(Vector2i(0, 0))
			_sync_edit_to_rust_node(0, _edit_revision, sync_coords, -1.0)

	for key_v: Variant in dirty_chunks.keys():
		var key: String = str(key_v)
		var coord: Vector2i = dirty_chunks[key_v] as Vector2i
		if _chunks.has(key):
			var old_rec: Dictionary = _chunks[key] as Dictionary
			var keep_phys: bool = bool(old_rec.get("has_physics", false))
			var keep_near: bool = bool(old_rec.get("is_near_lod", false))
			var old_lru: int = int(old_rec.get("last_used", _lru_tick))
			_evict_chunk(key, false)
			var rebuilt: Dictionary = _build_and_store_chunk(coord.x, coord.y, keep_phys, keep_near)
			rebuilt["last_used"] = old_lru

	return true


func clear_terrain() -> void:
	_clear_relief_v5_state()
	_vegetation_coverage.clear()
	_legacy_dirty_scatter.clear()
	_legacy_jobs.clear_deferred_builds()
	_stream_budget.reset_focus()
	_last_stream_frame_usec = 0

	# Detach and free 4-ring continuous horizon first (before freeing shared _world_gen_node)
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

	if _terrain_edits_node != null and is_instance_valid(_terrain_edits_node):
		if _terrain_edits_node.has_method("reset"):
			_terrain_edits_node.call("reset")
		if _terrain_edits_node.get_parent() == self:
			remove_child(_terrain_edits_node)
		_terrain_edits_node.free()
	_terrain_edits_node = null
	_rust_terrain_edits_active = false

	_capital_masks.clear()
	_terrain_edits.clear()
	_scatter_lib.clear()
	_terrain_material = null
	_foliage_sim_time_s = 0.0

	_edit_revision = 0
	_next_edit_id = 1
	_lru_tick = 0
	_total_chunks_built = 0
	_total_build_time_ms = 0.0
	_max_chunk_build_ms = 0.0
	_total_chunks_evicted = 0
	_initialized = false


func world_to_chunk(world_pos: Vector3) -> Vector2i:
	return Vector2i(
		int(floor(world_pos.x / CHUNK_SIZE_M)),
		int(floor(world_pos.z / CHUNK_SIZE_M))
	)


func get_chunk_count() -> int:
	if _relief_v5_active:
		return _v5_resident_tiles.size()
	return _chunks.size()


func get_chunk_node(cx: int, cz: int) -> Node3D:
	var key: String = _chunk_key(cx, cz)
	if _relief_v5_active:
		if not _v5_resident_tiles.has(key):
			return null
		var vrec: Dictionary = _v5_resident_tiles[key] as Dictionary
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



## Producers replace one source at a time with polygons, rectangles or road capsules in world XZ.
func set_vegetation_exclusions(source_id: String, records: Array) -> void:
	var changed: Array[Vector2i] = _vegetation_coverage.replace_source(source_id, records)
	if changed.is_empty():
		return
	var affected: Dictionary = {}
	for tile: Vector2i in changed:
		# Root clearances can reach across a tile boundary from either side.
		for z: int in range(-1, 2):
			for x: int in range(-1, 2):
				affected[tile + Vector2i(x, z)] = true
	for tile: Vector2i in affected:
		var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tile.x, tile.y)
		if _v5_pending_habitat_install.get("tile") == tile:
			_cancel_v5_habitat_install()
		if _v5_loaded_habitat_keys.has(hkey):
			_drop_v5_habitat(hkey)
		if _v5_attempted_empty_habitat_keys.erase(hkey):
			_v7_last_readiness_cache_valid = false
		_add_v5_habitat_candidate(tile)
		_invalidate_legacy_scatter(tile)
	if is_instance_valid(_v5_horizon_node) and _v5_horizon_node.has_method("invalidate_vegetation_coverage"):
		_v5_horizon_node.call("invalidate_vegetation_coverage")
	_v7_last_readiness_cache_valid = false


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
	return _capital_masks.duplicate(true)


func is_rust_world_gen_active() -> bool:
	return _rust_world_gen_active


func get_edit_count() -> int:
	return _terrain_edits.size()


func get_stats() -> Dictionary:
	return TERRAIN_DIAGNOSTICS.build_legacy_stats(self)


# ------------------------------------------------------------------------------
# Internal Initialization, Rust Bridge & 4-Ring Horizon Mounting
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
				_world_gen_node.call("set_capital_masks", _capital_masks)
			_rust_world_gen_active = _world_gen_node.has_method("sample_graded_chunk_grid")

	if ClassDB.class_exists(&"SeedTerrainEditsNode"):
		var raw_te: Variant = ClassDB.instantiate(&"SeedTerrainEditsNode")
		if raw_te is Node:
			_terrain_edits_node = raw_te as Node
			_terrain_edits_node.name = "SeedTerrainEditsNode"
			add_child(_terrain_edits_node)
			_rust_terrain_edits_active = (
				_terrain_edits_node.has_method("stage_edit_set_json")
				and _terrain_edits_node.has_method("commit_token")
			)


func _mount_continuous_horizon(anchor_pos: Vector3) -> Dictionary:
	_horizon = HORIZON_SCRIPT.new() as Horizon
	_horizon.name = "Horizon4RingController"
	add_child(_horizon)
	var stream_r: int = int(QUALITY_STREAM_RADII.get(_quality_tier, 8))
	var ring0_outer_m: float = minf(256.0, float(stream_r) * CHUNK_SIZE_M)
	return _horizon.attach_to_world(
		self,
		_world_seed,
		_capital_masks,
		_world_gen_node,
		anchor_pos,
		ring0_outer_m
	)


func _load_capital_masks(input_masks: Array) -> void:
	_capital_masks.clear()
	if not input_masks.is_empty():
		for m_v: Variant in input_masks:
			if not (m_v is Dictionary):
				continue
			var md: Dictionary = m_v as Dictionary
			if str(md.get("zone_id", "")) == "Zone W":
				continue
			var norm: Dictionary = _normalize_mask_rect(md)
			if not norm.is_empty():
				_capital_masks.append(norm)
		if not _capital_masks.is_empty():
			return

	if FileAccess.file_exists(DEFAULT_SITE_PLAN_PATH):
		var raw: String = FileAccess.get_file_as_string(DEFAULT_SITE_PLAN_PATH)
		var parsed: Variant = JSON.parse_string(raw)
		if parsed is Dictionary:
			var terraces_v: Variant = (parsed as Dictionary).get("terraces", [])
			if terraces_v is Array:
				for t_v: Variant in (terraces_v as Array):
					if not (t_v is Dictionary):
						continue
					var td: Dictionary = t_v as Dictionary
					if str(td.get("zone_id", "")) == "Zone W":
						continue
					var norm: Dictionary = _normalize_mask_rect(td)
					if not norm.is_empty():
						_capital_masks.append(norm)

	if _capital_masks.is_empty():
		for fb: Dictionary in FALLBACK_CAPITAL_MASKS:
			_capital_masks.append(fb.duplicate(true))


func _normalize_mask_rect(raw: Dictionary) -> Dictionary:
	var has_min_max: bool = raw.has("min_x") and raw.has("max_x") and raw.has("min_z") and raw.has("max_z")
	var has_xy_min_max: bool = raw.has("x_min") and raw.has("x_max") and raw.has("z_min") and raw.has("z_max")
	if not has_min_max and not has_xy_min_max:
		return {}
	var x0: float = float(raw["min_x"]) if has_min_max else float(raw["x_min"])
	var x1: float = float(raw["max_x"]) if has_min_max else float(raw["x_max"])
	var z0: float = float(raw["min_z"]) if has_min_max else float(raw["z_min"])
	var z1: float = float(raw["max_z"]) if has_min_max else float(raw["z_max"])
	var y_val: float = float(raw.get("y", raw.get("top_y", 0.0)))
	var id_str: String = str(raw.get("id", "mask"))
	var is_basin: bool = bool(raw.get("is_water_basin", id_str == "seabed_harbor_basin" or id_str == "t2_hydro_canal_bed"))
	var margin: float = float(raw.get("blend_margin_m", 60.0 if is_basin else 48.0))
	return {
		"id": id_str,
		"min_x": minf(x0, x1),
		"max_x": maxf(x0, x1),
		"min_z": minf(z0, z1),
		"max_z": maxf(z0, z1),
		"y": y_val,
		"is_water_basin": is_basin,
		"blend_margin_m": margin,
	}


func _sync_edit_to_rust_node(
	base_rev: int,
	next_rev: int,
	affected_coords: Array[Vector2i],
	delta_y: float
) -> bool:
	if not _rust_terrain_edits_active or _terrain_edits_node == null or not is_instance_valid(_terrain_edits_node):
		return false
	var bricks: Array[Dictionary] = []
	var col_changes: Array[Dictionary] = []
	var change_kind: String = "excavate" if delta_y < 0.0 else "solidify"
	for c: Vector2i in affected_coords:
		bricks.append({
			"coord": [c.x, 0, c.y],
			"revision": next_rev,
			"dirty_mask": 1,
		})
		col_changes.append({
			"brick": [c.x, 0, c.y],
			"change_kind": change_kind,
			"box_count": 1,
		})
	var payload: String = JSON.stringify({
		"scope": {
			"world": "cinder_crown",
			"domain": 0,
			"floor": 0,
			"region": "procedural_terrain",
			"epoch": _edit_epoch,
		},
		"base_rev": base_rev,
		"rev": next_rev,
		"bricks": bricks,
		"collider_changes": col_changes,
		"portal_changes": [],
		"water_revision": next_rev,
	})
	var staged_raw: String = str(_terrain_edits_node.call("stage_edit_set_json", payload))
	var staged_v: Variant = JSON.parse_string(staged_raw)
	if not (staged_v is Dictionary) or not bool((staged_v as Dictionary).get("ok", false)):
		return false
	var token_id: int = int((staged_v as Dictionary).get("token_id", 0))
	if token_id <= 0:
		return false
	var commit_raw: String = str(_terrain_edits_node.call("commit_token", token_id))
	var commit_v: Variant = JSON.parse_string(commit_raw)
	return (commit_v is Dictionary) and bool((commit_v as Dictionary).get("ok", false))


# ------------------------------------------------------------------------------
# Chunk Build (1.0m Near / 2.0m Mid LOD), Physics & Eviction
# ------------------------------------------------------------------------------

func _chunk_key(cx: int, cz: int) -> String:
	return "%d,%d" % [cx, cz]


func _build_and_store_chunk(cx: int, cz: int, with_physics: bool, is_near_lod: bool = false) -> Dictionary:
	var t0: int = Time.get_ticks_usec()
	var origin_x: float = float(cx) * CHUNK_SIZE_M
	var origin_z: float = float(cz) * CHUNK_SIZE_M
	var cells: int = NEAR_CHUNK_CELLS if is_near_lod else CHUNK_CELLS
	var cs: float = NEAR_CELL_SIZE_M if is_near_lod else CELL_SIZE_M
	var stride: int = cells + 2
	var skirt_drop: float = 1.25 if is_near_lod else 2.25

	var local_masks: Array[Dictionary] = _masks_affecting_chunk(origin_x, origin_z)
	var local_edits: Array[Dictionary] = _edits_affecting_chunk(origin_x, origin_z)

	var final_heights: PackedFloat32Array
	var padded_biomes: PackedByteArray
	var mesh_data: Dictionary
	var biome_presence: Dictionary = {}

	if _rust_world_gen_active and _world_gen_node != null and is_instance_valid(_world_gen_node):
		var grid: Dictionary = _world_gen_node.call(
			"sample_graded_chunk_grid",
			_world_seed,
			cx,
			cz,
			cells,
			cs,
			local_edits
		) as Dictionary
		final_heights = grid.get("padded_heights", PackedFloat32Array()) as PackedFloat32Array
		padded_biomes = grid.get("padded_biome_ids", PackedByteArray()) as PackedByteArray
		var sec_biomes: PackedByteArray = grid.get("padded_secondary_biome_ids", PackedByteArray()) as PackedByteArray
		var b_blends: PackedFloat32Array = grid.get("padded_biome_blends", PackedFloat32Array()) as PackedFloat32Array
		var u_weights: PackedFloat32Array = grid.get("padded_urban_weights", PackedFloat32Array()) as PackedFloat32Array
		var r_weights: PackedFloat32Array = grid.get("padded_road_weights", PackedFloat32Array()) as PackedFloat32Array
		var q_weights: PackedFloat32Array = grid.get("padded_quay_weights", PackedFloat32Array()) as PackedFloat32Array
		var eros_arr: PackedFloat32Array = grid.get("padded_erosion", PackedFloat32Array()) as PackedFloat32Array

		var inner_biomes: PackedByteArray = grid.get("biome_ids", PackedByteArray()) as PackedByteArray
		for bi: int in range(inner_biomes.size()):
			biome_presence[int(inner_biomes[bi])] = true

		mesh_data = _world_gen_node.call(
			"build_stepped_chunk_mesh_v2",
			final_heights,
			padded_biomes,
			sec_biomes,
			b_blends,
			u_weights,
			r_weights,
			q_weights,
			eros_arr,
			cells,
			cs,
			origin_x,
			origin_z,
			_world_seed,
			skirt_drop
		) as Dictionary
	else:
		# Pure GDScript fallback uses 2.0m cells for responsive headless performance
		cells = CHUNK_CELLS
		cs = CELL_SIZE_M
		stride = cells + 2
		is_near_lod = false
		var fb_grid: Dictionary = _sample_chunk_grid_fallback(cx, cz)
		var raw_padded: PackedFloat32Array = fb_grid["padded_heights"] as PackedFloat32Array
		padded_biomes = fb_grid["padded_biome_ids"] as PackedByteArray
		final_heights = PackedFloat32Array()
		final_heights.resize(stride * stride)
		for pz: int in range(stride):
			var lz: int = pz - 1
			var wz: float = origin_z + (float(lz) + 0.5) * cs
			for px: int in range(stride):
				var lx: int = px - 1
				var wx: float = origin_x + (float(lx) + 0.5) * cs
				var idx: int = pz * stride + px
				var slope_est: float = 0.0
				if px > 0 and px < stride - 1 and pz > 0 and pz < stride - 1:
					var gx: float = (raw_padded[idx + 1] - raw_padded[idx - 1]) / (2.0 * cs)
					var gz: float = (raw_padded[idx + stride] - raw_padded[idx - stride]) / (2.0 * cs)
					slope_est = sqrt(gx * gx + gz * gz)
				final_heights[idx] = TERRAIN_FALLBACK.finalize_cell_height(wx, wz, raw_padded[idx], slope_est, cs, local_masks, local_edits)
				if lx >= 0 and lx < cells and lz >= 0 and lz < cells:
					biome_presence[int(padded_biomes[idx])] = true
		mesh_data = _build_stepped_chunk_mesh_fallback(final_heights, padded_biomes, origin_x, origin_z)

	var positions: PackedVector3Array = mesh_data["positions"] as PackedVector3Array
	var indices: PackedInt32Array = mesh_data["indices"] as PackedInt32Array
	var collider_faces: PackedVector3Array = mesh_data["collider_faces"] as PackedVector3Array
	var mounted: Dictionary = TERRAIN_MESH_UPLOADER.new_legacy_chunk_node(cx, cz, mesh_data, _terrain_material)
	var chunk_node: Node3D = mounted["node"] as Node3D
	var mesh_inst: MeshInstance3D = mounted["mesh_inst"] as MeshInstance3D

	var scatter_info: Dictionary = _build_chunk_scatter(
		chunk_node,
		final_heights,
		padded_biomes,
		cells,
		cs,
		origin_x,
		origin_z,
		local_masks
	)

	if _chunks_root != null and is_instance_valid(_chunks_root):
		_chunks_root.add_child(chunk_node)

	var biome_ids: Array[String] = []
	for bc_v: Variant in biome_presence.keys():
		var bc: int = clampi(int(bc_v), 0, BIOME_DEFS.size() - 1)
		biome_ids.append(str(BIOME_DEFS[bc]["id"]))

	var rec: Dictionary = {
		"key": _chunk_key(cx, cz),
		"cx": cx,
		"cz": cz,
		"cells": cells,
		"cell_size_m": cs,
		"is_near_lod": is_near_lod,
		"origin": Vector3(origin_x, 0.0, origin_z),
		"node": chunk_node,
		"mesh_inst": mesh_inst,
		"body": null,
		"has_physics": false,
		"collider_faces": collider_faces,
		"vertex_count": int(mesh_data.get("vertex_count", positions.size())),
		"triangle_count": int(mesh_data.get("triangle_count", indices.size() / 3)),
		"overhang_count": int(mesh_data.get("overhang_count", 0)),
		"min_y": float(mesh_data.get("min_y", 0.0)),
		"max_y": float(mesh_data.get("max_y", 0.0)),
		"biomes": biome_ids,
		"scatter_count": int(scatter_info["total"]),
		"scatter_heights": final_heights,
		"scatter_biomes": padded_biomes,
		"ore_count": int(scatter_info["ore_count"]),
		"last_used": _lru_tick,
	}

	if with_physics:
		TERRAIN_COLLISION_SERVICE.attach_chunk_physics(rec)

	var elapsed_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	_total_chunks_built += 1
	_total_build_time_ms += elapsed_ms
	_max_chunk_build_ms = maxf(_max_chunk_build_ms, elapsed_ms)

	_chunks[str(rec["key"])] = rec
	return rec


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
		_total_chunks_evicted += 1


# ------------------------------------------------------------------------------
# Mask / Edit Spatial Filtering
# ------------------------------------------------------------------------------

func _masks_affecting_chunk(origin_x: float, origin_z: float) -> Array[Dictionary]:
	var pad: float = 240.0
	var c_min_x: float = origin_x - pad
	var c_max_x: float = origin_x + CHUNK_SIZE_M + pad
	var c_min_z: float = origin_z - pad
	var c_max_z: float = origin_z + CHUNK_SIZE_M + pad
	var out: Array[Dictionary] = []
	for m: Dictionary in _capital_masks:
		if float(m["max_x"]) >= c_min_x and float(m["min_x"]) <= c_max_x and float(m["max_z"]) >= c_min_z and float(m["min_z"]) <= c_max_z:
			out.append(m)
	return out


func _edits_affecting_chunk(origin_x: float, origin_z: float) -> Array[Dictionary]:
	if _terrain_edits.is_empty():
		return []
	var c_min_x: float = origin_x - CELL_SIZE_M * 2.0
	var c_max_x: float = origin_x + CHUNK_SIZE_M + CELL_SIZE_M * 2.0
	var c_min_z: float = origin_z - CELL_SIZE_M * 2.0
	var c_max_z: float = origin_z + CHUNK_SIZE_M + CELL_SIZE_M * 2.0
	var out: Array[Dictionary] = []
	for e: Dictionary in _terrain_edits:
		var r: float = float(e["radius_m"])
		var ex: float = float(e["x"])
		var ez: float = float(e["z"])
		if ex + r >= c_min_x and ex - r <= c_max_x and ez + r >= c_min_z and ez - r <= c_max_z:
			out.append(e)
	return out


func _chunk_coords_overlapping_circle(wx: float, wz: float, radius_m: float) -> Array[Vector2i]:
	var min_cx: int = int(floor((wx - radius_m) / CHUNK_SIZE_M))
	var max_cx: int = int(floor((wx + radius_m) / CHUNK_SIZE_M))
	var min_cz: int = int(floor((wz - radius_m) / CHUNK_SIZE_M))
	var max_cz: int = int(floor((wz + radius_m) / CHUNK_SIZE_M))
	var out: Array[Vector2i] = []
	for cz: int in range(min_cz, max_cz + 1):
		for cx: int in range(min_cx, max_cx + 1):
			out.append(Vector2i(cx, cz))
	return out


func _is_point_in_capital_masks(wx: float, wz: float) -> bool:
	for m: Dictionary in _capital_masks:
		if wx >= float(m["min_x"]) and wx <= float(m["max_x"]) and wz >= float(m["min_z"]) and wz <= float(m["max_z"]):
			return true
	return false


# ------------------------------------------------------------------------------
# Scatter & catalog slice (TerrainScatterLibrary owns all scatter resources)
# ------------------------------------------------------------------------------

## Extract LOD0 sculpted mesh & active material from a real catalog `.glb` file
## (runtime-safe GLTFDocument, temporary scene freed immediately, 0 orphan nodes).
func extract_catalog_lod0_mesh(glb_path: String) -> Dictionary:
	return TERRAIN_SCATTER_LIBRARY.extract_catalog_lod0_mesh(glb_path)


func _ensure_shared_resources() -> void:
	if _terrain_material == null:
		_terrain_material = TERRAIN_MESH_UPLOADER.create_terrain_pbr_material(false)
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


# ------------------------------------------------------------------------------
# Exact Deterministic GDScript Multi-Noise Spline Fallback (TerrainProceduralFallback)
# ------------------------------------------------------------------------------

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
	clear_terrain()

	_v5_options = options.duplicate(true)
	_world_seed = int(options.get("seed", _world_seed))
	_seed_lo = _world_seed & 0xFFFFFFFF
	_seed_hi = (_world_seed >> 32) & 0xFFFFFFFF
	if options.has("quality_tier"):
		_quality_tier = _normalize_quality(str(options["quality_tier"]))

	# Resolve v0.5 site plan dictionary and canonical JSON text
	var plan_path: String = str(options.get("plan_path", DEFAULT_RELIEF_V5_PLAN_PATH))
	var explicit_json: String = str(options.get("plan_json", ""))
	if not plan_dict.is_empty():
		_v5_plan_dict = plan_dict.duplicate(true)
		if not explicit_json.is_empty():
			_v5_plan_json = explicit_json
		else:
			_v5_plan_json = JSON.stringify(_v5_plan_dict)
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
		return {
			"ok": false,
			"active": false,
			"error": "missing_or_invalid_relief_v5_plan",
		}

	# Bind or create real Rust SeedWorldGenNode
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
		return {
			"ok": false,
			"active": false,
			"error": "seed_world_gen_node_unavailable",
		}

	if not _v5_world_gen_node.has_method("configure_relief_v5") or not _v5_world_gen_node.has_method("request_relief_tiles"):
		return {
			"ok": false,
			"active": false,
			"error": "seed_world_gen_node_missing_v5_bindings",
		}

	var already_cfg: bool = (
		_v5_world_gen_node.has_method("is_relief_v5_configured")
		and bool(_v5_world_gen_node.call("is_relief_v5_configured"))
	)
	var wg_cfg: Dictionary = {"ok": true, "reused": true}
	if not already_cfg or bool(options.get("force_reconfigure_world_gen", false)):
		var wg_opts: Dictionary = {
			"worker_threads": clampi(int(options.get("worker_threads", 4)), 1, 4),
		}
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

	# Extract pilot bounds and hero arch / cliff / cave XZ envelopes for LOD 0 (0.5 m) priority
	_extract_v5_hero_envelopes()

	# Optional per-caller streaming overrides (e.g. tight LRU cap in tests)
	_v5_overrides = {}
	for okey: String in ["lod0_hero_radius", "lod1_radius", "lod2_radius", "lod3_radius", "evict_pad", "max_resident_tiles", "max_memory_mib", "habitat_radius", "max_inflight"]:
		if options.has(okey):
			_v5_overrides[okey] = options[okey]

	_v5_horizon_recenter_m = clampf(float(options.get("horizon_recenter_m", V5_DEFAULT_HORIZON_RECENTER_M)), 16.0, 256.0)
	_v5_max_dispatch_per_call = clampi(int(options.get("max_dispatch_per_call", V5_DEFAULT_MAX_DISPATCH_PER_CALL)), 2, 48)
	_v5_max_habitat_per_call = clampi(int(options.get("max_habitat_tiles_per_frame", V5_DEFAULT_MAX_HABITAT_PER_CALL)), 0, 12)

	# Configure SeedReliefTileQueue
	var qcfg: Dictionary = _get_v5_quality_config()
	_v5_inflight_limit = clampi(int(_v5_overrides.get("max_inflight", RELIEF_TILE_QUEUE_SCRIPT.DEFAULT_MAX_INFLIGHT)), 2, 64)
	_v5_queue = RELIEF_TILE_QUEUE_SCRIPT.new()
	_v5_queue.configure({
		"max_resident_tiles": int(_v5_overrides.get("max_resident_tiles", qcfg["max_resident_tiles"])),
		"max_memory_mib": float(_v5_overrides.get("max_memory_mib", RELIEF_TILE_QUEUE_SCRIPT.DEFAULT_MAX_MEMORY_MIB)),
		"max_inflight": _v5_inflight_limit,
		"initial_revision": _v5_revision,
	})

	# Create semantic terrain material. Directional light and atmosphere are scene state.
	_terrain_material = TERRAIN_MESH_UPLOADER.create_relief_semantic_material()

	# Create scene root for atomic relief tiles (classified as terrain by SeedReliefProbe/Skyline)
	_v5_tiles_root = Node3D.new()
	_v5_tiles_root.name = "ProceduralTerrainChunks"
	_v5_tiles_root.set_meta("relief_category", "terrain")
	_v5_tiles_root.set_meta("relief_v5_active", true)
	add_child(_v5_tiles_root)

	# Dormant sibling root for time-sliced Jolt collider staging (invisible, layer=0 until atomic swap)
	_v5_staging_root = Node3D.new()
	_v5_staging_root.name = "_StagingReliefTiles"
	add_child(_v5_staging_root)

	# Configure optional Horizon controller in v0.5 adaptive quadtree mode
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

	# Configure optional SeedMicroLandscapeRuntime in v0.5 habitat mode
	var habitat_cfg: Dictionary = {}
	_v5_hydrator = hydrator
	if micro_runtime != null and is_instance_valid(micro_runtime):
		_v5_micro_runtime = micro_runtime
		_owns_v5_micro_runtime = false
		if _v5_micro_runtime.has_method("configure_habitat_v5"):
			var hb_v: Variant = _v5_micro_runtime.call("configure_habitat_v5", _world_seed, _v5_plan_json, hydrator)
			if hb_v is Dictionary:
				habitat_cfg = hb_v as Dictionary
		if _v5_micro_runtime.has_method("set_habitat_support_query"):
			_v5_micro_runtime.call("set_habitat_support_query", Callable(self, "_v5_habitat_support_callback"))
		if _v5_micro_runtime.has_method("set_habitat_quality_tier"):
			_v5_micro_runtime.call("set_habitat_quality_tier", _quality_tier)
		_bind_v5_habitat_exclusions(Callable(self, "is_vegetation_excluded"))

	_lru_tick = 1
	_v5_underfoot_missing_count = 0
	_v5_swap_seq = 0
	_v5_sync_builds = 0
	_v5_async_commits = 0
	_v5_atomic_swaps = 0
	_v5_horizon_built = false
	_v5_horizon_rebuilds = 0
	_v5_has_focus = false
	_v5_last_habitat_focus_pos = Vector3(INF, INF, INF)
	_relief_v5_active = true
	_initialized = true

	_v7_aerial_synced = ProjectSettings.has_setting("shader_globals/seed_sun_dir")
	_ensure_v7_scheduler()
	_v7_scheduler.configure({
		"enabled": false,
		"quality_tier": _quality_tier,
		"revision": _v5_revision,
		"tile_tri_budget": _v6_tile_tri_budget,
		"total_tri_budget": _v6_total_tri_budget,
	})
	_sync_v7_scheduler_spatial_features()

	return {
		"ok": true,
		"active": true,
		"mode": "relief_v5",
		"seed": _world_seed,
		"quality_tier": _quality_tier,
		"revision": _v5_revision,
		"hero_envelope_count": _v5_hero_aabbs_xz.size(),
		"world_gen_configured": bool(wg_cfg.get("ok", true)),
		"horizon_configured": bool(horizon_cfg.get("ok", false)),
		"habitat_configured": bool(habitat_cfg.get("ok", false)),
		"aerial_synced": _v7_aerial_synced,
		"aerial_sync": {"ok": _v7_aerial_synced},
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


## Ask the existing worker pool for a teleport destination while the actor stays at its
## current position. Arrival can proceed when is_terrain_collision_ready() succeeds.
func prepare_terrain_destination(world_pos: Vector3) -> bool:
	if not _relief_v5_active or _v5_queue == null or not world_pos.is_finite():
		return false
	var tile: Vector2i = world_to_chunk(world_pos)
	_v5_destination_key = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
	_v5_destination_pos = world_pos
	_v5_destination_requested_revision = _v5_revision
	if not is_terrain_collision_ready(world_pos):
		var lod: int = _get_v5_exact_support_lod(tile.x, tile.y)
		var neighbor_lods: Array[int] = [lod, lod, lod, lod]
		_v5_queue.enqueue_urgent_tile(tile.x, tile.y, lod, neighbor_lods, _last_center_chunk, _v5_last_heading_xz)
		_v7_last_readiness_cache_valid = false
	return true


func is_terrain_collision_ready(world_pos: Vector3) -> bool:
	if not _relief_v5_active or not world_pos.is_finite():
		return false
	var tile: Vector2i = world_to_chunk(world_pos)
	var key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
	var resident: Dictionary = _v5_resident_tiles.get(key, {})
	var required_lod: int = _get_v5_exact_support_lod(tile.x, tile.y)
	return int(resident.get("revision", -1)) == _v5_revision and int(resident.get("lod", 3)) <= required_lod and _verify_v5_underfoot_resident(tile)


## Surface micro-relief uses canonical columns. A coarse or stale receiver
## can have different support heights at the same point, so wait for a match.
func get_surface_patch_receiver(world_pos: Vector3, expected_revision: int) -> Material:
	if not _relief_v5_active or not world_pos.is_finite():
		return null
	var tile: Vector2i = world_to_chunk(world_pos)
	var key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
	var resident: Dictionary = _v5_resident_tiles.get(key, {})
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
		return {
			"ok": false,
			"active": false,
			"error": "relief_v5_not_configured",
		}

	var budget_ms: float = maxf(max_commit_ms, 0.25)
	# Callers pass the resolved frame cap; interactivity follows the original request.
	var interactive_mode: bool = budget_ms <= 3.0 if interactive_hint < 0 else interactive_hint == 1
	var stage_start: int = Time.get_ticks_usec() if profile_visual_work else 0

	_lru_tick += 1
	_last_camera_pos = focus_pos
	var focus_tile: Vector2i = world_to_chunk(focus_pos)
	var focus_tile_changed: bool = (focus_tile != _last_center_chunk)
	_last_center_chunk = focus_tile
	if focus_tile_changed:
		_v5_canonical_support_lods.clear()

	# Update movement / view heading vector for directional priority boost
	if _v5_has_focus:
		var delta_xz: Vector2 = Vector2(focus_pos.x - _v5_last_focus_pos.x, focus_pos.z - _v5_last_focus_pos.z)
		if delta_xz.length_squared() > 0.0625:
			_v5_last_heading_xz = delta_xz.normalized()
	_v5_last_focus_pos = focus_pos
	_v5_has_focus = true

	# Sync authoritative revision snapshot from Rust node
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

	# 2. Synchronous immediate ring on spawn / missing underfoot guarantee (NEVER spawn over void!)
	var sync_built_this_call: int = 0
	var need_underfoot_key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(focus_tile.x, focus_tile.y)
	if _v5_destination_key == need_underfoot_key:
		_v5_destination_key = ""
	for offset: Vector3i in _get_v5_immediate_offsets(imm_r):
		var tx: int = focus_tile.x + offset.x
		var tz: int = focus_tile.y + offset.y
		var is_underfoot: bool = offset.z == 0
		var tkey: String = need_underfoot_key if is_underfoot else RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
		if _v5_resident_tiles.has(tkey):
			continue
		var target_lod: int = _compute_v5_target_lod(tx, tz, focus_tile, qcfg)
		# Use canonical support underfoot on cold arrival. Workers install the
		# neighboring seam-aware view without blocking the arrival frame.
		var sync_lod: int = _get_v5_exact_support_lod(tx, tz) if is_underfoot else maxi(1, target_lod)
		var pkt_v: Variant = _v5_world_gen_node.call("build_relief_tile_sync", tx, tz, sync_lod)
		if pkt_v is Dictionary and bool((pkt_v as Dictionary).get("ok", false)):
			var same_nl: String = RELIEF_TILE_QUEUE_SCRIPT.neighbor_lods_signature([sync_lod, sync_lod, sync_lod, sync_lod])
			if _install_v5_tile_atomic(pkt_v as Dictionary, same_nl, true):
				sync_built_this_call += 1
				_v5_sync_builds += 1
				_v7_last_readiness_cache_valid = false

	# 3. Poll completed async packets from Rust worker pool only when workers have inflight jobs
	if profile_visual_work:
		stage_start = _record_visual_work_stage("terrain_support", stage_start)
	var polled_count: int = 0
	var staged_count: int = 0
	if _v5_queue.get_inflight_count() > 0:
		var poll_limit: int = STREAM_BUDGET.POLL_BATCH if interactive_mode else 48
		var polled_v: Variant = _v5_world_gen_node.call("poll_relief_tiles", poll_limit)
		if polled_v is Array:
			var polled: Array = polled_v
			polled_count = polled.size()
			if polled_count > 0:
				staged_count = int(_v5_queue.stage_polled_packets(polled, focus_tile)["staged"])
				_v7_last_readiness_cache_valid = false
		_sync_v5_revision_from_rust()
	if not _v5_staging_tiles.is_empty():
		if ring_needs_enqueue or focus_tile_changed:
			_purge_stale_v5_staging_jobs()
			_prune_distant_v5_staging_jobs(focus_tile, keep_r)

	# 4. Budgeted main-thread atomic installation with strict wall-clock Time.get_ticks_usec() guard.
	var commit_t0_usec: int = Time.get_ticks_usec()
	var committed_this_call: int = 0
	var commit_work_units: int = 0
	# Small collider buckets can take only a few microseconds. Let the
	# monotonic deadline and the next slice estimate govern those batches.
	var max_loop_steps: int = 8 if interactive_mode else 24
	for _step_i: int in range(max_loop_steps):
		var wall_elapsed_ms: float = float(Time.get_ticks_usec() - frame_t0_usec) / 1000.0
		if commit_work_units > 0 and wall_elapsed_ms >= budget_ms * (0.75 if interactive_mode else 0.85):
			break
		if commit_work_units == 0 and sync_built_this_call > 0 and wall_elapsed_ms >= budget_ms:
			break
		var advanced_any: bool = false
		if not _v5_staging_tiles.is_empty():
			var best_sk: String = TILE_JOB_DISPATCHER.pick_best_staging_key(_v5_staging_tiles, focus_tile)
			if not best_sk.is_empty():
				var sjob: Dictionary = _v5_staging_tiles[best_sk] as Dictionary
				var job_urgent: bool = bool(sjob.get("urgent", false))
				var est_slice_ms: float = TERRAIN_COLLISION_SERVICE.estimate_staging_step_ms(sjob)
				if _v5_queue.should_continue_commit(frame_t0_usec, budget_ms, commit_work_units, job_urgent, est_slice_ms):
					var step_t0_usec: int = Time.get_ticks_usec()
					var step_out: Dictionary = _step_v5_staging_job(best_sk)
					if bool(step_out.get("advanced", false)):
						commit_work_units += 1
						advanced_any = true
						_v7_last_readiness_cache_valid = false
						var step_ms: float = float(Time.get_ticks_usec() - step_t0_usec) / 1000.0
						_v5_queue.record_tile_install_ms(step_ms)
						if bool(step_out.get("finalized", false)):
							committed_this_call += 1
							_v5_async_commits += 1
						continue

		var staged_rec: Dictionary = _v5_queue.pop_next_budgeted_ready_packet(
			focus_tile, frame_t0_usec, budget_ms, commit_work_units, V5_COLLIDER_SLICE_THRESHOLD_TRIS
		)
		if staged_rec.is_empty():
			break
		var pkt_rev: int = int(staged_rec.get("revision", 0))
		if pkt_rev < _v5_revision:
			_v5_queue.add_dropped_stale(1)
			continue
		# The old worker request has finished, but its mesh need not enter the scene
		# after the actor moves away. The pinned destination can remain out of range.
		var packet_tile := Vector2i(staged_rec["tile_x"], staged_rec["tile_z"])
		if str(staged_rec["key"]) != _v5_destination_key and (packet_tile - focus_tile).length_squared() > keep_r * keep_r:
			continue
		var tile_t0_usec: int = Time.get_ticks_usec()
		var pkt: Dictionary = staged_rec["packet"] as Dictionary
		var nl_sig: String = str(staged_rec.get("neighbor_sig", "1,1,1,1"))
		var col_v: Variant = pkt.get("collider_tris", null)
		var col_tris: int = (col_v as PackedVector3Array).size() / 3 if (col_v is PackedVector3Array) else 0
		if col_tris > V5_COLLIDER_SLICE_THRESHOLD_TRIS:
			if _begin_v5_staging_tile(pkt, nl_sig, bool(staged_rec.get("urgent", false))):
				commit_work_units += 1
				advanced_any = true
				_v7_last_readiness_cache_valid = false
				var begin_ms: float = float(Time.get_ticks_usec() - tile_t0_usec) / 1000.0
				_v5_queue.record_tile_install_ms(begin_ms)
		else:
			if _install_v5_tile_atomic(pkt, nl_sig, false):
				commit_work_units += 1
				committed_this_call += 1
				_v5_async_commits += 1
				advanced_any = true
				_v7_last_readiness_cache_valid = false
				var tile_ms: float = float(Time.get_ticks_usec() - tile_t0_usec) / 1000.0
				_v5_queue.record_tile_install_ms(tile_ms)
		if not advanced_any:
			break

	var commit_elapsed_ms: float = float(Time.get_ticks_usec() - commit_t0_usec) / 1000.0
	if commit_work_units > 0:
		_v5_queue.record_commit_duration_ms(commit_elapsed_ms)

	# 5. Incremental Ring 0 requests. Keep the Rust queue fed without a full
	# traversal/sort of the expanded ring on movement or on stationary frames.
	var enqueued_local: int = 0
	var dispatched_rust: int = 0
	var previous_focus_tile: Vector2i = _v5_last_enqueued_focus_tile
	if ring_needs_enqueue:
		_v5_queue.prune_pending_outside(focus_tile, outer_r + 1)
		_v5_ring_offsets = _stream_budget.ring_offsets(outer_r)
		_v5_ring_request_cursor = 0
		_v5_enqueued_ring_valid = true
		_v5_last_enqueued_focus_tile = focus_tile
		_v5_last_enqueued_revision = _v5_revision
		_v5_last_enqueued_tier = _quality_tier

	if _v5_ring_request_cursor < _v5_ring_offsets.size() and _v5_queue.get_queued_count() < _v5_inflight_limit * 2:
		var desired_reqs: Array[Dictionary] = []
		var end: int = mini(_v5_ring_offsets.size(), _v5_ring_request_cursor + STREAM_BUDGET.REQUEST_BATCH)
		while _v5_ring_request_cursor < end:
			if not desired_reqs.is_empty() and STREAM_BUDGET.elapsed_ms(frame_t0_usec) >= budget_ms * 0.80:
				break
			var offset: Vector3i = _v5_ring_offsets[_v5_ring_request_cursor]
			_v5_ring_request_cursor += 1
			var tx: int = focus_tile.x + offset.x
			var tz: int = focus_tile.y + offset.y
			_v5_queue.touch_resident(tx, tz, _lru_tick)
			if _has_current_v5_refinement(tx, tz):
				continue
			desired_reqs.append({
				"tile_x": tx,
				"tile_z": tz,
				"lod": _compute_v5_target_lod(tx, tz, focus_tile, qcfg),
				"neighbor_lods": _compute_v5_neighbor_lods(tx, tz, focus_tile, qcfg),
				"urgent": offset.z <= 2,
			})
		enqueued_local = _v5_queue.enqueue_requests(desired_reqs, focus_tile, _v5_last_heading_xz)
		if enqueued_local > 0:
			_v7_last_readiness_cache_valid = false

	# Keep completed Rust packets and partially built Jolt shapes in the same
	# bounded pipeline as running jobs, so fast workers cannot outrun commits.
	var active_jobs: int = _v5_queue.get_inflight_count() + _v5_queue.peek_ready_count() + _v5_staging_tiles.size()
	var dispatch_slots: int = _v5_inflight_limit - active_jobs
	if _v5_queue.get_queued_count() > 0 and dispatch_slots > 0:
		var dispatch_batch: Array = _v5_queue.pop_dispatch_batch(
			mini(_v5_max_dispatch_per_call, dispatch_slots),
			focus_tile,
			_v5_last_heading_xz
		)
		if not dispatch_batch.is_empty():
			dispatched_rust = int(_v5_world_gen_node.call("request_relief_tiles", dispatch_batch))

	# 6. Safe LRU eviction STRICTLY OUTSIDE active keep radius (only when focus/resident set changed)
	var evicted_this_call: int = 0
	var max_res_cfg: int = int(qcfg["max_resident_tiles"])
	var max_bytes: float = float(_v5_overrides.get("max_memory_mib", RELIEF_TILE_QUEUE_SCRIPT.DEFAULT_MAX_MEMORY_MIB)) * RELIEF_TILE_QUEUE_SCRIPT.BYTES_PER_MIB
	var limits_exceeded: bool = _v5_resident_tiles.size() > max_res_cfg or _v5_queue.get_total_resident_bytes() > max_bytes
	if ring_needs_enqueue or (_v5_pending_evictions.is_empty() and limits_exceeded and (committed_this_call > 0 or sync_built_this_call > 0)):
		var protected_evict: Dictionary = {need_underfoot_key: true}
		if not _v5_destination_key.is_empty():
			protected_evict[_v5_destination_key] = true

		var evict_keys: Array[String] = _v5_queue.collect_eviction_keys(
			focus_tile,
			outer_r,
			keep_r,
			protected_evict
		)
		var evict_set: Dictionary = {}
		for ek0: String in evict_keys:
			evict_set[ek0] = true
		# Also reclaim off-focus refined tiles & excess hysteresis tiles strictly outside `outer_r`
		# so moving between distant viewpoints immediately frees triangle budget for the new camera.
		if _v6_refinement_enabled:
			var projected_tris_ev: int = _v5_queue.get_total_terrain_tris()
			var off_ring_candidates: Array[Dictionary] = []
			for rk_v: Variant in _v5_resident_tiles.keys():
				var rk: String = str(rk_v)
				if evict_set.has(rk) or protected_evict.has(rk):
					continue
				var rrec: Dictionary = _v5_resident_tiles[rk] as Dictionary
				var rtx: int = int(rrec.get("tile_x", 0))
				var rtz: int = int(rrec.get("tile_z", 0))
				var rdx: int = rtx - focus_tile.x
				var rdz: int = rtz - focus_tile.y
				if absi(rdx) <= 1 and absi(rdz) <= 1:
					continue
				var rd2: int = rdx * rdx + rdz * rdz
				if rd2 > outer_r * outer_r:
					if bool(rrec.get("refined", false)):
						evict_keys.append(rk)
						evict_set[rk] = true
						projected_tris_ev = maxi(0, projected_tris_ev - int(rrec.get("triangle_count", 0)))
					else:
						off_ring_candidates.append({
							"key": rk,
							"d2": rd2,
							"tris": int(rrec.get("triangle_count", 0)),
						})
			var soft_tri_cap: int = int(float(_v6_total_tri_budget) * 0.72)
			if projected_tris_ev > soft_tri_cap and not off_ring_candidates.is_empty():
				off_ring_candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
					var da: int = int(a["d2"])
					var db: int = int(b["d2"])
					if da != db:
						return da > db
					return str(a["key"]) < str(b["key"])
				)
				for oc: Dictionary in off_ring_candidates:
					if projected_tris_ev <= soft_tri_cap:
						break
					var okey: String = str(oc["key"])
					evict_keys.append(okey)
					evict_set[okey] = true
					projected_tris_ev = maxi(0, projected_tris_ev - int(oc["tris"]))
		# Release the previous exact support first when a jump leaves its keep ring.
		# Other stale tiles still retire in bounded batches.
		if previous_focus_tile != focus_tile:
			var departed_key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(previous_focus_tile.x, previous_focus_tile.y)
			var departed_idx: int = evict_keys.find(departed_key)
			if departed_idx >= 0:
				evict_keys.remove_at(departed_idx)
				evict_keys.append(departed_key)
		_v5_pending_evictions = evict_keys
	var evict_limit: int = STREAM_BUDGET.EVICT_BATCH if interactive_mode else 12
	for i: int in range(mini(evict_limit, _v5_pending_evictions.size())):
		if STREAM_BUDGET.elapsed_ms(frame_t0_usec) >= budget_ms * 0.85 and (commit_work_units > 0 or i > 0):
			break
		var key: String = _v5_pending_evictions.pop_back()
		if key != _v5_destination_key and _evict_v5_tile(key, true):
			evicted_this_call += 1
	if evicted_this_call > 0:
		_v7_last_readiness_cache_valid = false

	# 7. Trigger atomic Horizon recenter when focus drift exceeds threshold
	if profile_visual_work:
		stage_start = _record_visual_work_stage("terrain_packets_and_eviction", stage_start)
	var horizon_budgeted: bool = not include_full_stats or bool(_v5_options.get("budgeted_horizon", false))
	var horizon_rebuilt: bool = false
	if not horizon_budgeted or STREAM_BUDGET.elapsed_ms(frame_t0_usec) < budget_ms * 0.85:
		horizon_rebuilt = _maybe_rebuild_v5_horizon(focus_pos, horizon_budgeted)
	if include_full_stats and is_instance_valid(_v5_horizon_node) and _v5_horizon_node.has_method("flush_near_tile_residency"):
		_v5_horizon_node.call("flush_near_tile_residency")
	if horizon_rebuilt:
		_v7_horizon_stable_frames = 0
		_v7_last_readiness_cache_valid = false
	elif _v5_horizon_built:
		_v7_horizon_stable_frames += 1

	# 8. Stream & reground matching habitat tiles via SeedMicroLandscapeRuntime on non-saturated frames
	if profile_visual_work:
		stage_start = _record_visual_work_stage("terrain_horizon", stage_start)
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
		elif include_full_stats and _v5_queue.get_pending_count() == 0 and _v5_staging_tiles.is_empty() and _v5_loaded_habitat_keys.is_empty() and pre_hab_ms <= budget_ms * 0.85:
			allow_hab_here = true
			hab_tile_cap = 1
	if allow_hab_here:
		habitat_streamed = _stream_v5_habitat_around(
			focus_pos, focus_tile, qcfg, frame_t0_usec, budget_ms, hab_tile_cap, interactive_mode and not include_full_stats
		)
	if habitat_streamed == 0 and STREAM_BUDGET.elapsed_ms(frame_t0_usec) < budget_ms * 0.80:
		_step_v5_dirty_habitat()
	if habitat_streamed > 0:
		_v7_foliage_stable_frames = 0
		_v7_last_readiness_cache_valid = false
	elif _v5_dirty_habitat_keys.is_empty():
		_v7_foliage_stable_frames += 1

	# 9. Hard underfoot collision & mesh continuity check
	if profile_visual_work:
		_record_visual_work_stage("terrain_habitat", stage_start)
	var underfoot_ok: bool = _verify_v5_underfoot_resident(focus_tile)
	if not underfoot_ok:
		_v5_underfoot_missing_count += 1

	var stats: Dictionary = {}
	if include_full_stats:
		stats = get_relief_streaming_stats()
		# Direct v5 callers settle base terrain without waiting for refinement.
		stats["pending_tiles"] = int(stats.get("base_pending_tiles", stats.get("pending_tiles", 0)))
	else:
		stats["pending_tiles"] = _v5_queue.get_pending_count() + _v5_ring_backlog_size() + _v5_pending_evictions.size()
		stats["last_commit_ms"] = _v5_queue.get_last_commit_ms()
		stats["staging_tiles"] = _v5_staging_tiles.size()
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
		return {
			"ok": false,
			"rejected": true,
			"error": "relief_v5_not_configured",
			"affected_tiles": [],
		}

	var res_v: Variant = _v5_world_gen_node.call("apply_relief_edit_v5", edit_dict)
	if not (res_v is Dictionary):
		return {
			"ok": false,
			"rejected": true,
			"error": "apply_relief_edit_v5_non_dict",
			"affected_tiles": [],
		}

	var res: Dictionary = (res_v as Dictionary).duplicate(true)
	var accepted: bool = bool(res.get("ok", false)) and not bool(res.get("rejected", false))
	if not accepted:
		# ProtectedVolume or invalid edit: return cleanly WITHOUT invalidating any resident tile!
		return res

	var rev_d: Dictionary = res.get("revision", {}) as Dictionary
	var new_rev: int = int(rev_d.get("terrain_edit_revision", _v5_revision + 1))
	_v5_revision = new_rev
	_v5_enqueued_ring_valid = false
	_v7_last_readiness_cache_valid = false
	_v5_attempted_empty_habitat_keys.clear()
	if _v7_scheduler != null:
		_v7_scheduler.set_revision(_v5_revision)
	var dropped_local: int = _v5_queue.set_expected_revision(new_rev)
	dropped_local += _purge_stale_v5_staging_jobs()

	# Drain any stale packets already sitting in Rust's rx queue so Rust increments dropped_stale_count
	var stale_drain: Variant = _v5_world_gen_node.call("poll_relief_tiles", 64)
	if stale_drain is Array:
		var drain_stage: Dictionary = _v5_queue.stage_polled_packets(stale_drain as Array, _last_center_chunk)
		dropped_local += int(drain_stage.get("dropped_stale", 0))
	_sync_v5_revision_from_rust()

	# NEVER unload affected tiles! Enqueue urgent replacement builds that will swap atomically when ready.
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
		var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
		var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tx, tz)
		if _v5_loaded_habitat_keys.has(hkey):
			_reground_resident_habitat(tx, tz)
		if _v5_resident_tiles.has(tkey):
			var rec: Dictionary = _v5_resident_tiles[tkey] as Dictionary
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
	res["atomic_preserved_tiles"] = _v5_resident_tiles.size()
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
	_v5_enqueued_ring_valid = false
	_v7_last_readiness_cache_valid = false
	if not _relief_v5_active:
		return

	var qcfg: Dictionary = _get_v5_quality_config()
	if _v5_queue != null:
		var max_res: int = int(_v5_overrides.get("max_resident_tiles", qcfg["max_resident_tiles"]))
		var max_mib: float = float(_v5_overrides.get("max_memory_mib", RELIEF_TILE_QUEUE_SCRIPT.DEFAULT_MAX_MEMORY_MIB))
		_v5_queue.set_limits(max_res, max_mib, _v5_inflight_limit)

	# Visual foliage tier ONLY (never alters authoritative instance IDs, positions, or collision)
	if _v5_micro_runtime != null and is_instance_valid(_v5_micro_runtime) and _v5_micro_runtime.has_method("set_habitat_quality_tier"):
		_v5_micro_runtime.call("set_habitat_quality_tier", _quality_tier)
	if _v7_near_field_radius_override > 0:
		_v6_near_field_radius_tiles = _v7_near_field_radius_override
	else:
		_v6_near_field_radius_tiles = int(V6_NEAR_FIELD_RADIUS_TILES.get(_quality_tier, 3))
	if _v7_scheduler != null:
		_v7_scheduler.set_quality_tier(_quality_tier, _v7_near_field_radius_override)


func get_relief_streaming_stats() -> Dictionary:
	return TERRAIN_DIAGNOSTICS.build_relief_streaming_stats(self)


# ------------------------------------------------------------------------------
# Internal v0.5 Helpers (LOD Selection, Atomic Swap, Habitat & Aerial Sync)
# ------------------------------------------------------------------------------

func _clear_relief_v5_state() -> void:
	_cancel_v5_habitat_install()
	# Evict any habitat tiles we streamed into an externally owned micro_runtime
	if _v5_micro_runtime != null and is_instance_valid(_v5_micro_runtime):
		_bind_v5_habitat_exclusions(Callable())
		if _v5_micro_runtime.has_method("evict_habitat_tile_v5"):
			for hk_v: Variant in _v5_loaded_habitat_keys.keys():
				_v5_micro_runtime.call("evict_habitat_tile_v5", str(hk_v))
		if _v5_habitat_renderer is SeedHabitatRenderer:
			(_v5_habitat_renderer as SeedHabitatRenderer).disable_live_budget()
		if _owns_v5_micro_runtime:
			if _v5_micro_runtime.has_method("clear_world"):
				_v5_micro_runtime.call("clear_world")
			if _v5_micro_runtime.get_parent() == self:
				remove_child(_v5_micro_runtime)
			_v5_micro_runtime.free()
	_v5_micro_runtime = null
	_owns_v5_micro_runtime = false
	_v5_habitat_renderer = null
	_v5_hydrator = null
	_v5_loaded_habitat_keys.clear()
	_v5_dirty_habitat_keys.clear()
	_v5_pending_habitat_evictions.clear()
	_v5_attempted_empty_habitat_keys.clear()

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

	# Free every active staging job cleanly (0 orphan nodes, 0 physics leaks)
	var staging_keys: Array = _v5_staging_tiles.keys()
	for sk_v: Variant in staging_keys:
		_abort_v5_staging_job(str(sk_v), false)
	_v5_staging_tiles.clear()
	if _v5_staging_root != null and is_instance_valid(_v5_staging_root):
		if _v5_staging_root.get_parent() == self:
			remove_child(_v5_staging_root)
		_v5_staging_root.free()
	_v5_staging_root = null

	# Free every resident v0.5 tile node cleanly (0 orphan nodes, 0 physics leaks)
	for tkey_v: Variant in _v5_resident_tiles.keys():
		var rec: Dictionary = _v5_resident_tiles[tkey_v] as Dictionary
		var tnode_v: Variant = rec.get("node", null)
		if tnode_v is Node and is_instance_valid(tnode_v):
			var tnode: Node = tnode_v as Node
			if tnode.get_parent() != null:
				tnode.get_parent().remove_child(tnode)
			tnode.free()
		rec.clear()
	_v5_resident_tiles.clear()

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
	_v7_edge_aabbs_xz.clear()
	_v7_seating_aabbs_xz.clear()
	_v7_road_aabbs_xz.clear()
	_v7_shore_aabbs_xz.clear()
	_v5_revision = 0
	_v5_rust_dropped_stale = 0
	_v5_underfoot_missing_count = 0
	_v5_swap_seq = 0
	_v5_sync_builds = 0
	_v5_async_commits = 0
	_v5_atomic_swaps = 0
	_v5_horizon_built = false
	_v5_horizon_rebuilds = 0
	_v5_has_focus = false
	_v5_last_habitat_focus_pos = Vector3(INF, INF, INF)
	_v7_total_commits = 0
	_v7_horizon_stable_frames = 0
	_v7_foliage_stable_frames = 0
	_v7_aerial_synced = false
	_v7_near_field_radius_override = -1
	_v5_enqueued_ring_valid = false
	_v5_last_enqueued_focus_tile = Vector2i(2147483647, 2147483647)
	_v5_last_enqueued_revision = -1
	_v5_last_enqueued_tier = ""
	_v5_ring_request_cursor = 0
	_v5_ring_offsets = []
	_v5_pending_evictions.clear()
	_v5_destination_key = ""
	_v5_destination_requested_revision = -1
	_v5_habitat_candidates.clear()
	_v5_habitat_candidate_order.clear()
	_v5_habitat_candidate_order_dirty = true
	_v5_pending_habitat_sample.clear()
	_v5_habitat_worker_results_accepted = 0
	_v5_habitat_window_dirty = true
	_v5_last_pump_ms = 0.0
	_v5_peak_pump_ms = 0.0
	_v7_cached_desired_base_r = -1
	_v7_cached_desired_base_cnt = 0
	_v7_cached_col_commits = -1
	_v7_cached_col_res_sz = -1
	_v7_cached_col_in_tree = false
	_v7_cached_active_col_tiles = 0
	_v7_cached_missing_col_tiles = 0
	_v7_last_readiness_cache_valid = false
	_v7_last_readiness_has_pending = true
	_relief_v5_active = false
	_clear_v6_streaming_state()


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


func _has_current_v5_refinement(tx: int, tz: int) -> bool:
	if not _v6_refinement_enabled or _v7_scheduler == null or not _v7_scheduler.is_tile_in_active_refinement_zone(tx, tz):
		return false
	var key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
	var resident: Dictionary = _v5_resident_tiles.get(key, {})
	if bool(resident.get("refined", false)) and int(resident.get("revision", -1)) == _v5_revision and str(resident.get("quality_tier", "")) == _quality_tier:
		return true
	var staging: Dictionary = _v5_staging_tiles.get(key, {})
	return bool(staging.get("refined", false)) and int(staging.get("revision", -1)) == _v5_revision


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
	_v7_edge_aabbs_xz.assign(env["edge"])
	_v7_seating_aabbs_xz.assign(env["seating"])
	_v7_road_aabbs_xz.assign(env["road"])
	_v7_shore_aabbs_xz.assign(env["shore"])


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

	# Keep 0.5 m base tiles where the authoritative terrain has overlapping
	# spans. The separate hero refinement still handles visual detail.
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
		_compute_v5_target_lod(tx - 1, tz, focus_tile, qcfg), # west (-X)
		_compute_v5_target_lod(tx + 1, tz, focus_tile, qcfg), # east (+X)
		_compute_v5_target_lod(tx, tz - 1, focus_tile, qcfg), # north (-Z)
		_compute_v5_target_lod(tx, tz + 1, focus_tile, qcfg), # south (+Z)
	]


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


func _build_v5_tile_mesh_node(pkt: Dictionary, tx: int, tz: int, lod: int, pkt_rev: int) -> Dictionary:
	var vcount: int = (pkt.get("positions", PackedVector3Array()) as PackedVector3Array).size()
	var tri_count: int = (pkt.get("indices", PackedInt32Array()) as PackedInt32Array).size() / 3
	var digest_str: String = str(pkt.get("digest", ""))
	var cache_key: String = TERRAIN_MESH_UPLOADER.make_tile_mesh_cache_key(tx, tz, lod, pkt_rev, bool(pkt.get("refined", false)), digest_str)
	var created: Dictionary = TERRAIN_MESH_UPLOADER.new_relief_tile_node(pkt, tx, tz, lod, pkt_rev)
	var tile_node: Node3D = created["tile_node"] as Node3D
	var mesh_inst: MeshInstance3D = created["mesh_inst"] as MeshInstance3D

	var cache_hit: bool = false
	if not digest_str.is_empty() and _v6_mesh_cache.has(cache_key):
		var crec: Dictionary = _v6_mesh_cache[cache_key] as Dictionary
		var cmesh: ArrayMesh = crec.get("mesh", null) as ArrayMesh
		if cmesh != null:
			crec["last_used"] = _lru_tick
			mesh_inst.mesh = cmesh
			vcount = int(crec.get("vcount", vcount))
			tri_count = int(crec.get("tri_count", tri_count))
			_v6_cache_hits += 1
			cache_hit = true

	if not cache_hit:
		var amesh: ArrayMesh = TERRAIN_MESH_UPLOADER.build_relief_array_mesh(pkt, _terrain_material)["mesh"]
		if amesh != null:
			mesh_inst.mesh = amesh
			if not digest_str.is_empty():
				_store_v6_cached_mesh(cache_key, amesh, vcount, tri_count)

	tile_node.add_child(mesh_inst)

	return {
		"tile_node": tile_node,
		"mesh_inst": mesh_inst,
		"vertex_count": vcount,
		"triangle_count": tri_count,
		"cache_hit": cache_hit,
		"cache_key": cache_key,
	}


func _begin_v5_staging_tile(pkt: Dictionary, nl_sig: String, is_urgent: bool) -> bool:
	if _v5_staging_root == null or not is_instance_valid(_v5_staging_root):
		return _install_v5_tile_atomic(pkt, nl_sig, false)
	if not bool(pkt.get("ok", false)):
		return false

	var tx: int = int(pkt.get("tile_x", 0))
	var tz: int = int(pkt.get("tile_z", 0))
	var lod: int = clampi(int(pkt.get("lod", 1)), 0, 3)
	var rev_d: Dictionary = pkt.get("revision", {}) as Dictionary
	var pkt_rev: int = int(rev_d.get("terrain_edit_revision", _v5_revision))
	if pkt_rev < _v5_revision:
		if _v5_queue != null:
			_v5_queue.add_dropped_stale(1)
		return false

	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
	if _v5_staging_tiles.has(tkey):
		_abort_v5_staging_job(tkey, false)

	var built: Dictionary = _build_v5_tile_mesh_node(pkt, tx, tz, lod, pkt_rev)
	var tile_node: Node3D = built["tile_node"] as Node3D
	var mesh_inst: MeshInstance3D = built["mesh_inst"] as MeshInstance3D
	_v5_swap_seq += 1
	tile_node.name = "_StagingReliefTile_%d_%d_%d" % [_v5_swap_seq, tx, tz]
	mesh_inst.visible = false

	var collider_tris: PackedVector3Array = pkt.get("collider_tris", PackedVector3Array()) as PackedVector3Array
	var col_tris: int = collider_tris.size() / 3
	var heightmap: HEIGHTMAP_SCRIPT.Candidate = _heightmap_candidate(collider_tris, tx, tz)
	var staging: Dictionary = TERRAIN_COLLISION_SERVICE.new_staging_collider(collider_tris, tx, tz, lod)
	var body: StaticBody3D = staging["body"] as StaticBody3D
	tile_node.add_child(body)
	_v5_staging_root.add_child(tile_node)

	_v5_staging_tiles[tkey] = {
		"key": tkey,
		"tile_x": tx,
		"tile_z": tz,
		"lod": lod,
		"revision": pkt_rev,
		"neighbor_sig": nl_sig,
		"digest": str(pkt.get("digest", "")),
		"schema_version": int(pkt.get("schema_version", 5)),
		"refined": bool(pkt.get("refined", false)),
		"finest_voxel_size_m": float(pkt.get("finest_voxel_size_m", 0.5 * float(1 << lod))),
		"max_walkable_deviation_m": float(pkt.get("max_walkable_deviation_m", 0.0)),
		"quality_tier": str(pkt.get("quality_tier", _quality_tier)),
		"urgent": is_urgent,
		"tile_node": tile_node,
		"mesh_inst": mesh_inst,
		"body": body,
		"collider_tris": collider_tris,
		"heightmap": heightmap,
		"stage": "heightmap_probe" if heightmap != null else "partition",
		"grid_n": staging["grid_n"],
		"pad_m": staging["pad_m"],
		"cell_buckets": staging["cell_buckets"],
		"part_tri_idx": 0,
		"attach_cell_idx": 0,
		"slice_index": 0,
		"vertex_count": int(built["vertex_count"]),
		"triangle_count": int(built["triangle_count"]),
		"collider_triangle_count": col_tris,
		"est_bytes": RELIEF_TILE_QUEUE_SCRIPT.estimate_packet_bytes(pkt),
	}
	if _v5_queue != null:
		_v5_queue.mark_staging(tx, tz, lod, pkt_rev, nl_sig)
	return true


func _step_v5_staging_job(tkey: String) -> Dictionary:
	if not _v5_staging_tiles.has(tkey):
		return {"advanced": false, "finalized": false}
	var job: Dictionary = _v5_staging_tiles[tkey] as Dictionary
	if int(job.get("revision", 0)) < _v5_revision:
		_abort_v5_staging_job(tkey, true)
		return {"advanced": false, "finalized": false}
	if TERRAIN_COLLISION_SERVICE.advance_staging_collider(job):
		return {"advanced": true, "finalized": false}

	# All overlapping spatial cells compiled inside Jolt! Atomically swap into _v5_tiles_root (~0.06 ms)
	var ok_fin: bool = _finalize_v5_staging_job(tkey)
	return {"advanced": ok_fin, "finalized": ok_fin}


func _finalize_v5_staging_job(tkey: String) -> bool:
	if not _v5_staging_tiles.has(tkey):
		return false
	var job: Dictionary = _v5_staging_tiles[tkey] as Dictionary
	_v5_staging_tiles.erase(tkey)
	if _v5_queue != null:
		_v5_queue.clear_staging_key(tkey)

	var tile_node: Node3D = job.get("tile_node", null) as Node3D
	var mesh_inst: MeshInstance3D = job.get("mesh_inst", null) as MeshInstance3D
	var body: StaticBody3D = job.get("body", null) as StaticBody3D
	if _v5_tiles_root == null or not is_instance_valid(_v5_tiles_root) or tile_node == null or not is_instance_valid(tile_node):
		if tile_node != null and is_instance_valid(tile_node):
			if tile_node.get_parent() != null:
				tile_node.get_parent().remove_child(tile_node)
			tile_node.free()
		return false

	var tx: int = int(job["tile_x"])
	var tz: int = int(job["tile_z"])
	var lod: int = int(job["lod"])
	var pkt_rev: int = int(job["revision"])
	var nl_sig: String = str(job["neighbor_sig"])

	# Check existing resident tile BEFORE mounting; NEVER drop live collision for an inactive replacement!
	var old_node: Node = null
	var old_name: String = ""
	var old_had_collider: bool = false
	if _v5_resident_tiles.has(tkey):
		var old_rec: Dictionary = _v5_resident_tiles[tkey] as Dictionary
		var old_body: StaticBody3D = old_rec.get("body", null) as StaticBody3D
		old_had_collider = bool(old_rec.get("has_physics", false)) and int(old_rec.get("collider_triangle_count", 0)) > 0 and _is_body_collider_active(old_body)
		var old_n_v: Variant = old_rec.get("node", null)
		if old_n_v is Node and is_instance_valid(old_n_v):
			old_node = old_n_v as Node
			old_name = old_node.name
			_v5_swap_seq += 1
			old_node.name = "_RetiringReliefTile_%d_%d_%d" % [_v5_swap_seq, tx, tz]

	# Move fully compiled tile from _v5_staging_root -> _v5_tiles_root and activate (~0.06 ms)
	if tile_node.get_parent() != null:
		tile_node.get_parent().remove_child(tile_node)
	tile_node.name = "TerrainChunk_%d_%d" % [tx, tz]
	if mesh_inst != null and is_instance_valid(mesh_inst):
		mesh_inst.visible = true
	if body != null and is_instance_valid(body):
		body.collision_layer = 1
		body.collision_mask = 1
	_v5_tiles_root.add_child(tile_node)

	var new_collider_ready: bool = _is_body_collider_active(body)
	if old_node != null and old_had_collider and not new_collider_ready:
		# Atomic safety abort: preserve old live collider rather than introducing a collision-missing frame!
		if tile_node.get_parent() != null:
			tile_node.get_parent().remove_child(tile_node)
		tile_node.free()
		old_node.name = old_name
		if _v7_scheduler != null:
			_v7_scheduler.record_staging_aborted(tkey, "collider_handoff_aborted")
		job.clear()
		return false

	if _v5_resident_tiles.has(tkey):
		(_v5_resident_tiles[tkey] as Dictionary).clear()

	var vcount: int = int(job["vertex_count"])
	var tri_count: int = int(job["triangle_count"])
	var col_tri_count: int = int(job["collider_triangle_count"])
	var est_bytes: int = int(job["est_bytes"])
	var is_refined_job: bool = bool(job.get("refined", false))
	var finest_vox_m: float = float(job.get("finest_voxel_size_m", 0.5 * float(1 << lod)))

	_v5_resident_tiles[tkey] = {
		"key": tkey,
		"tile_x": tx,
		"tile_z": tz,
		"lod": lod,
		"revision": pkt_rev,
		"neighbor_sig": nl_sig,
		"digest": str(job.get("digest", "")),
		"schema_version": int(job.get("schema_version", 5)),
		"refined": is_refined_job,
		"finest_voxel_size_m": finest_vox_m,
		"max_walkable_deviation_m": float(job.get("max_walkable_deviation_m", 0.0)),
		"quality_tier": str(job.get("quality_tier", _quality_tier)),
		"node": tile_node,
		"mesh_inst": mesh_inst,
		"body": body,
		"has_physics": body != null,
		"vertex_count": vcount,
		"triangle_count": tri_count,
		"collider_triangle_count": col_tri_count,
		"collider_tris": job["collider_tris"],
		"est_bytes": est_bytes,
		"is_sync": false,
	}
	if _v5_queue != null:
		_v5_queue.register_resident(tx, tz, lod, pkt_rev, nl_sig, tri_count, est_bytes, _lru_tick)
	_v7_total_commits += 1
	if _v7_scheduler != null:
		_v7_scheduler.record_staging_finalized(tkey, is_refined_job, finest_vox_m, tri_count)
	_set_v5_near_coverage(tx, tz, mesh_inst)

	# Free retired tile ONLY AFTER the new tile + full Jolt collider are active in _v5_tiles_root!
	if old_node != null and is_instance_valid(old_node):
		if old_node.get_parent() != null:
			old_node.get_parent().remove_child(old_node)
		old_node.free()
		_v5_atomic_swaps += 1
		_v6_handover_count += 1
		if is_refined_job:
			_v6_refined_swap_count += 1

	_reground_resident_habitat(tx, tz)
	job.clear()
	return true


func _abort_v5_staging_job(tkey: String, count_stale: bool) -> void:
	if not _v5_staging_tiles.has(tkey):
		return
	var job: Dictionary = _v5_staging_tiles[tkey] as Dictionary
	_v5_staging_tiles.erase(tkey)
	if _v5_queue != null:
		_v5_queue.clear_staging_key(tkey)
		if count_stale:
			_v5_queue.add_dropped_stale(1)
	if _v7_scheduler != null and bool(job.get("refined", false)):
		_v7_scheduler.record_staging_aborted(tkey, "staging_aborted_stale" if count_stale else "staging_aborted")
	var tnode_v: Variant = job.get("tile_node", null)
	if tnode_v is Node and is_instance_valid(tnode_v):
		var tnode: Node = tnode_v as Node
		if tnode.get_parent() != null:
			tnode.get_parent().remove_child(tnode)
		tnode.free()
	job.clear()


func _purge_stale_v5_staging_jobs() -> int:
	var stale_keys: Array[String] = []
	for k_v: Variant in _v5_staging_tiles.keys():
		var job: Dictionary = _v5_staging_tiles[k_v] as Dictionary
		if int(job.get("revision", 0)) < _v5_revision:
			stale_keys.append(str(k_v))
	for k: String in stale_keys:
		_abort_v5_staging_job(k, true)
	return stale_keys.size()


func _prune_distant_v5_staging_jobs(focus_tile: Vector2i, max_radius_tiles: int) -> void:
	var max_r_sq: int = max_radius_tiles * max_radius_tiles
	var drop_keys: Array[String] = []
	for k_v: Variant in _v5_staging_tiles.keys():
		if str(k_v) == _v5_destination_key:
			continue
		var job: Dictionary = _v5_staging_tiles[k_v] as Dictionary
		var dx: int = int(job["tile_x"]) - focus_tile.x
		var dz: int = int(job["tile_z"]) - focus_tile.y
		if dx * dx + dz * dz > max_r_sq:
			drop_keys.append(str(k_v))
	for k: String in drop_keys:
		_abort_v5_staging_job(k, false)


## Builds replacement tile ArrayMesh (with ARRAY_CUSTOM0 & ARRAY_CUSTOM1 RGBA_FLOAT) +
## StaticBody3D/ConcavePolygonShape3D strictly OFF-TREE, mounts it into `_v5_tiles_root`,
## and ONLY THEN frees the retired tile node -> ZERO momentary holes (`underfoot_missing_count == 0`).
func _install_v5_tile_atomic(pkt: Dictionary, nl_sig: String, is_sync: bool) -> bool:
	if _v5_tiles_root == null or not is_instance_valid(_v5_tiles_root):
		return false
	if not bool(pkt.get("ok", false)):
		return false

	var tx: int = int(pkt.get("tile_x", 0))
	var tz: int = int(pkt.get("tile_z", 0))
	var lod: int = clampi(int(pkt.get("lod", 1)), 0, 3)
	var rev_d: Dictionary = pkt.get("revision", {}) as Dictionary
	var pkt_rev: int = int(rev_d.get("terrain_edit_revision", _v5_revision))
	if pkt_rev < _v5_revision:
		if _v5_queue != null:
			_v5_queue.add_dropped_stale(1)
		return false

	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
	if _v5_staging_tiles.has(tkey):
		_abort_v5_staging_job(tkey, false)

	var collider_tris: PackedVector3Array = pkt.get("collider_tris", PackedVector3Array()) as PackedVector3Array
	var col_tri_count: int = collider_tris.size() / 3

	# Phase 1: Construct the ArrayMesh and physics shape off-tree.
	var built: Dictionary = _build_v5_tile_mesh_node(pkt, tx, tz, lod, pkt_rev)
	var tile_node: Node3D = built["tile_node"] as Node3D
	var mesh_inst: MeshInstance3D = built["mesh_inst"] as MeshInstance3D
	var vcount: int = int(built["vertex_count"])
	var tri_count: int = int(built["triangle_count"])

	var body: StaticBody3D = null
	if collider_tris.size() >= 3:
		body = TERRAIN_COLLISION_SERVICE.build_relief_collider_body(collider_tris, tx, tz, _heightmap_candidate(collider_tris, tx, tz))
		tile_node.add_child(body)

	# Phase 2: Atomic swap! Mount new tile BEFORE removing or freeing any existing tile!
	var old_node: Node = null
	var old_name: String = ""
	var old_had_collider: bool = false
	if _v5_resident_tiles.has(tkey):
		var old_rec: Dictionary = _v5_resident_tiles[tkey] as Dictionary
		var old_body: StaticBody3D = old_rec.get("body", null) as StaticBody3D
		old_had_collider = bool(old_rec.get("has_physics", false)) and int(old_rec.get("collider_triangle_count", 0)) > 0 and _is_body_collider_active(old_body)
		var old_n_v: Variant = old_rec.get("node", null)
		if old_n_v is Node and is_instance_valid(old_n_v):
			old_node = old_n_v as Node
			old_name = old_node.name
			_v5_swap_seq += 1
			old_node.name = "_RetiringReliefTile_%d_%d_%d" % [_v5_swap_seq, tx, tz]

	_v5_tiles_root.add_child(tile_node)

	if old_node != null and old_had_collider and not _is_body_collider_active(body):
		# Atomic safety abort: keep old live collider intact rather than dropping collision!
		if tile_node.get_parent() != null:
			tile_node.get_parent().remove_child(tile_node)
		tile_node.free()
		old_node.name = old_name
		return false

	if _v5_resident_tiles.has(tkey):
		(_v5_resident_tiles[tkey] as Dictionary).clear()

	var est_bytes: int = RELIEF_TILE_QUEUE_SCRIPT.estimate_packet_bytes(pkt)
	var is_refined_pkt: bool = bool(pkt.get("refined", false))
	_v5_resident_tiles[tkey] = {
		"key": tkey,
		"tile_x": tx,
		"tile_z": tz,
		"lod": lod,
		"revision": pkt_rev,
		"neighbor_sig": nl_sig,
		"digest": str(pkt.get("digest", "")),
		"schema_version": int(pkt.get("schema_version", 5)),
		"refined": is_refined_pkt,
		"finest_voxel_size_m": float(pkt.get("finest_voxel_size_m", 0.5 * float(1 << lod))),
		"max_walkable_deviation_m": float(pkt.get("max_walkable_deviation_m", 0.0)),
		"quality_tier": str(pkt.get("quality_tier", _quality_tier)),
		"node": tile_node,
		"mesh_inst": mesh_inst,
		"body": body,
		"has_physics": body != null,
		"vertex_count": vcount,
		"triangle_count": tri_count,
		"collider_triangle_count": col_tri_count,
		"collider_tris": collider_tris,
		"est_bytes": est_bytes,
		"is_sync": is_sync,
	}
	if _v5_queue != null:
		_v5_queue.register_resident(tx, tz, lod, pkt_rev, nl_sig, tri_count, est_bytes, _lru_tick)
	_v7_total_commits += 1
	_set_v5_near_coverage(tx, tz, mesh_inst)

	# Phase 3: Free retired tile ONLY AFTER the new tile + collider are live in the scene tree
	if old_node != null and is_instance_valid(old_node):
		if old_node.get_parent() != null:
			old_node.get_parent().remove_child(old_node)
		old_node.free()
		_v5_atomic_swaps += 1
		_v6_handover_count += 1
		if is_refined_pkt:
			_v6_refined_swap_count += 1

	_reground_resident_habitat(tx, tz)
	return true


func _reground_resident_habitat(tx: int, tz: int) -> void:
	# A change of terrain LOD can move a root even when the edit revision is unchanged.
	var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tx, tz)
	if _v5_loaded_habitat_keys.has(hkey):
		if is_instance_valid(_v5_micro_runtime) and _v5_micro_runtime.has_method("reground_habitat_tile_v5"):
			_v5_dirty_habitat_keys[hkey] = true
	else:
		_add_v5_habitat_candidate(Vector2i(tx, tz))


func _evict_v5_tile(tkey: String, count_stat: bool = true) -> bool:
	if _v5_staging_tiles.has(tkey):
		_abort_v5_staging_job(tkey, false)
	if not _v5_resident_tiles.has(tkey):
		return false
	var rec: Dictionary = _v5_resident_tiles[tkey] as Dictionary
	var tx: int = int(rec.get("tile_x", 0))
	var tz: int = int(rec.get("tile_z", 0))
	var tnode_v: Variant = rec.get("node", null)
	_v5_resident_tiles.erase(tkey)
	_set_v5_near_coverage(tx, tz, null)
	if _v5_habitat_candidates.erase(Vector2i(tx, tz)):
		_v5_habitat_candidate_order_dirty = true
	if _v5_queue != null:
		_v5_queue.unregister_resident_key(tkey, count_stat)
	if _v7_scheduler != null:
		_v7_scheduler.clear_tile_tracking(tkey)
	if tnode_v is Node and is_instance_valid(tnode_v):
		var tnode: Node = tnode_v as Node
		if tnode.get_parent() != null:
			tnode.get_parent().remove_child(tnode)
		tnode.free()
	rec.clear()

	# Evict matching habitat tile cleanly
	var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tx, tz)
	_v5_attempted_empty_habitat_keys.erase(hkey)
	if _v5_loaded_habitat_keys.has(hkey):
		_drop_v5_habitat(hkey)
	return true


func _verify_v5_underfoot_resident(focus_tile: Vector2i) -> bool:
	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(focus_tile.x, focus_tile.y)
	if not _v5_resident_tiles.has(tkey):
		return false
	var rec: Dictionary = _v5_resident_tiles[tkey] as Dictionary
	var tnode: Node3D = rec.get("node", null) as Node3D
	if tnode == null or not is_instance_valid(tnode):
		return false
	if is_inside_tree() and not tnode.is_inside_tree():
		return false
	var mi: MeshInstance3D = rec.get("mesh_inst", null) as MeshInstance3D
	if mi == null or not is_instance_valid(mi) or mi.mesh == null or mi.mesh.get_surface_count() == 0:
		return false
	var body: StaticBody3D = rec.get("body", null) as StaticBody3D
	return _is_body_collider_active(body)


func _v5_habitat_support_callback(x: float, y: float, z: float) -> Dictionary:
	if is_instance_valid(_v5_world_gen_node) and _v5_world_gen_node.has_method("sample_habitat_support_lod"):
		var key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(floori(x / CHUNK_SIZE_M), floori(z / CHUNK_SIZE_M))
		if _v5_resident_tiles.has(key):
			var resident: Dictionary = _v5_resident_tiles[key]
			return _v5_world_gen_node.call("sample_habitat_support_lod", x, y, z, int(resident["lod"])) as Dictionary
	var sup: Dictionary = sample_support_v5(Vector3(x, y, z), 12.0, 1.5)
	if not bool(sup.get("found", false)):
		sup = sample_support_v5(Vector3(x, y + 12.0, z), 48.0, 1.0)
	if not bool(sup.get("found", false)):
		return {"ok": false}
	return {
		"ok": true,
		"y_m": float(sup.get("y_m", 0.0)),
		"normal": sup.get("normal", Vector3.UP),
	}


func _prepare_v5_habitat_support(tile: Vector2i, lod: int) -> int:
	if not is_instance_valid(_v5_world_gen_node) or not _v5_world_gen_node.has_method("prepare_habitat_support_lod"):
		return -1
	var start: int = Time.get_ticks_usec() if profile_visual_work else 0
	var token: int = int(_v5_world_gen_node.call("prepare_habitat_support_lod", tile.x, tile.y, lod))
	if profile_visual_work:
		_record_visual_work_stage("terrain_habitat_support_prepare", start)
	return token


func _bind_v5_habitat_exclusions(query: Callable) -> void:
	if query.is_valid() and not is_instance_valid(_v5_habitat_renderer) and _v5_micro_runtime.has_method("get_habitat_renderer"):
		_v5_habitat_renderer = _v5_micro_runtime.call("get_habitat_renderer") as Node
	if is_instance_valid(_v5_habitat_renderer) and _v5_habitat_renderer.has_method("set_vegetation_exclusion_query"):
		_v5_habitat_renderer.call("set_vegetation_exclusion_query", query)


func _drop_v5_habitat(hkey: String) -> void:
	_v5_loaded_habitat_keys.erase(hkey)
	_v5_dirty_habitat_keys.erase(hkey)
	_v5_pending_habitat_evictions.erase(hkey)
	_v7_foliage_stable_frames = 0
	_v7_last_readiness_cache_valid = false
	if is_instance_valid(_v5_micro_runtime) and _v5_micro_runtime.has_method("evict_habitat_tile_v5"):
		_v5_micro_runtime.call("evict_habitat_tile_v5", hkey)


func _step_v5_dirty_habitat() -> void:
	if _v5_dirty_habitat_keys.is_empty() or not is_instance_valid(_v5_micro_runtime) or not _v5_micro_runtime.has_method("reground_habitat_tile_v5"):
		return
	if not _v5_pending_habitat_install.is_empty() or _has_v5_habitat_render_work():
		return
	for hkey: String in _v5_dirty_habitat_keys.keys():
		if _v5_pending_habitat_evictions.has(hkey):
			continue
		var tile: Vector2i = _v5_loaded_habitat_keys.get(hkey, Vector2i.ZERO)
		var tile_key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
		if _v5_staging_tiles.has(tile_key):
			continue
		var resident: Dictionary = _v5_resident_tiles.get(tile_key, {})
		if not resident.is_empty() and _prepare_v5_habitat_support(tile, int(resident["lod"])) == 0:
			return
		_v5_dirty_habitat_keys.erase(hkey)
		var start: int = Time.get_ticks_usec() if profile_visual_work else 0
		_v5_micro_runtime.call("reground_habitat_tile_v5", hkey, Callable(self, "_v5_habitat_support_callback"))
		if profile_visual_work:
			_record_visual_work_stage("terrain_habitat_reground", start)
		_v7_foliage_stable_frames = 0
		_v7_last_readiness_cache_valid = false
		return


func _add_v5_habitat_candidate(tile: Vector2i) -> void:
	if _v5_habitat_window_dirty or not is_instance_valid(_v5_micro_runtime):
		return
	if _v5_pending_habitat_install.get("tile") == tile:
		return
	if tile.distance_squared_to(_v5_habitat_focus_tile) > _v5_habitat_window_radius * _v5_habitat_window_radius:
		return
	var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tile.x, tile.y)
	if _v5_loaded_habitat_keys.has(hkey) or int(_v5_attempted_empty_habitat_keys.get(hkey, -1)) == _v5_habitat_window_revision:
		return
	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
	if _v5_resident_tiles.has(tkey) and not _v5_staging_tiles.has(tkey):
		_v5_habitat_candidates[tile] = true
		_v5_habitat_candidate_order_dirty = true


func _refresh_v5_habitat_window(focus_tile: Vector2i, radius: int, revision: int) -> void:
	if not _v5_habitat_window_dirty and focus_tile == _v5_habitat_focus_tile and radius == _v5_habitat_window_radius and revision == _v5_habitat_window_revision:
		return
	_v5_habitat_window_dirty = false
	_v5_habitat_focus_tile = focus_tile
	_v5_habitat_window_radius = radius
	_v5_habitat_window_revision = revision
	_v5_habitat_candidate_order_dirty = true
	_v5_habitat_candidates.clear()
	_v5_pending_habitat_evictions.clear()
	for hkey: String in _v5_loaded_habitat_keys.keys():
		var tile: Vector2i = _v5_loaded_habitat_keys[hkey]
		if tile.distance_squared_to(focus_tile) > radius * radius:
			_v5_pending_habitat_evictions[hkey] = true
	for offset: Vector3i in _stream_budget.ring_offsets(radius):
		_add_v5_habitat_candidate(focus_tile + Vector2i(offset.x, offset.y))


func _stream_v5_habitat_around(
	focus_pos: Vector3,
	focus_tile: Vector2i,
	qcfg: Dictionary,
	deadline_t0_usec: int = -1,
	budget_ms: float = 0.0,
	max_tiles_override: int = -1,
	allow_background: bool = false
) -> int:
	if _v5_micro_runtime == null or not is_instance_valid(_v5_micro_runtime):
		return 0
	if not _v5_micro_runtime.has_method("stream_habitat_tile_v5"):
		return 0
	if _v5_micro_runtime.has_method("is_habitat_v5_configured") and not bool(_v5_micro_runtime.call("is_habitat_v5_configured")):
		return 0

	if _v5_micro_runtime.has_method("set_habitat_focus_position"):
		if _v5_last_habitat_focus_pos.distance_squared_to(focus_pos) >= 4.0:
			_v5_micro_runtime.call("set_habitat_focus_position", focus_pos)
			_v5_last_habitat_focus_pos = focus_pos

	if _v5_max_habitat_per_call <= 0:
		return 0

	var hab_rev: int = maxi(1, _v5_revision + 1)
	_refresh_v5_habitat_window(focus_tile, int(qcfg.get("habitat_radius", 3)), hab_rev)
	if not _v5_pending_habitat_evictions.is_empty():
		var start: int = Time.get_ticks_usec() if profile_visual_work else 0
		_drop_v5_habitat(str(_v5_pending_habitat_evictions.keys()[0]))
		if profile_visual_work:
			_record_visual_work_stage("terrain_habitat_eviction", start)
		return 0
	var render_pending: bool = _has_v5_habitat_render_work()
	if _v5_habitat_candidates.is_empty() and _v5_pending_habitat_sample.is_empty() and _v5_pending_habitat_install.is_empty() and not render_pending:
		return 0
	if _v5_habitat_candidate_order_dirty:
		_v5_habitat_candidate_order.assign(_v5_habitat_candidates.keys())
		_v5_habitat_candidate_order.sort_custom(func(a: Vector2i, b: Vector2i) -> bool:
			var da: int = a.distance_squared_to(focus_tile)
			var db: int = b.distance_squared_to(focus_tile)
			if da != db:
				return da > db
			if a.x != b.x:
				return a.x > b.x
			return a.y > b.y
		)
		_v5_habitat_candidate_order_dirty = false

	var streamed: int = 0
	var support_cb: Callable = Callable(self, "_v5_habitat_support_callback")
	var use_worker: bool = (
		(allow_background or not _v5_pending_habitat_sample.is_empty())
		and _v5_micro_runtime.has_method("supports_background_habitat_sampling")
		and bool(_v5_micro_runtime.call("supports_background_habitat_sampling"))
	)
	if not _v5_pending_habitat_install.is_empty():
		if use_worker and _v5_pending_habitat_sample.is_empty():
			_enqueue_next_v5_habitat(hab_rev)
		return _resume_v5_habitat_install(hab_rev, deadline_t0_usec + int(budget_ms * 1000.0))
	if render_pending:
		if use_worker and _v5_pending_habitat_sample.is_empty():
			_enqueue_next_v5_habitat(hab_rev)
		var render_start: int = Time.get_ticks_usec()
		var deadline: int = deadline_t0_usec + int(budget_ms * 1000.0) if deadline_t0_usec > 0 else render_start + 2000
		(_v5_habitat_renderer as SeedHabitatRenderer).pump_live_budget(deadline)
		if profile_visual_work:
			_record_visual_work_stage("terrain_habitat_budget", render_start)
		if not _has_v5_habitat_render_work():
			_v7_last_readiness_cache_valid = false
		return 0
	if use_worker:
		if deadline_t0_usec > 0 and budget_ms > 0.0 and STREAM_BUDGET.elapsed_ms(deadline_t0_usec) >= budget_ms:
			return 0
		if _v5_habitat_renderer is SeedHabitatRenderer:
			(_v5_habitat_renderer as SeedHabitatRenderer).enable_live_budget()
		var worker_count: int = _stream_v5_habitat_from_worker(hab_rev, support_cb)
		if worker_count >= 0:
			return worker_count

	var eff_max_hab: int = _v5_max_habitat_per_call if max_tiles_override < 0 else mini(_v5_max_habitat_per_call, max_tiles_override)
	var limit: int = mini(eff_max_hab, _v5_habitat_candidate_order.size())
	for i: int in range(limit):
		if deadline_t0_usec > 0 and budget_ms > 0.0 and STREAM_BUDGET.elapsed_ms(deadline_t0_usec) >= budget_ms:
			break
		var m: Vector2i = _v5_habitat_candidate_order.pop_back()
		_v5_habitat_candidates.erase(m)
		var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(m.x, m.y)
		if _v5_staging_tiles.has(tkey):
			continue
		var hnode_v: Variant = _v5_micro_runtime.call(
			"stream_habitat_tile_v5",
			m.x,
			m.y,
			CHUNK_SIZE_M,
			hab_rev,
			_v5_hydrator,
			support_cb
		)
		streamed += _record_v5_habitat_tile(m, hab_rev, hnode_v)
	return streamed


func _stream_v5_habitat_from_worker(revision: int, support_cb: Callable) -> int:
	var poll_start: int = Time.get_ticks_usec() if profile_visual_work else 0
	var packet: Dictionary = _v5_micro_runtime.call("poll_habitat_tile_v5")
	if bool(packet.get("pending", false)):
		return 0
	if profile_visual_work and not packet.is_empty():
		_record_visual_work_stage("terrain_habitat_poll", poll_start)
	if not _v5_pending_habitat_sample.is_empty():
		var tile: Vector2i = _v5_pending_habitat_sample["tile"]
		_v5_pending_habitat_sample.clear()
		_v7_last_readiness_cache_valid = false
		if (
			bool(packet.get("ok", false))
			and int(packet["tile_x"]) == tile.x
			and int(packet["tile_z"]) == tile.y
			and int(packet["revision"]) == revision
			and _v5_habitat_candidates.has(tile)
			and not _v5_staging_tiles.has(RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y))
		):
			var timings: Dictionary = {}
			var renderer: SeedHabitatRenderer = _v5_habitat_renderer as SeedHabitatRenderer
			if is_instance_valid(renderer) and _v5_micro_runtime is SeedMicroLandscapeRuntime:
				var runtime := _v5_micro_runtime as SeedMicroLandscapeRuntime
				var timing_target: Variant = visual_work_stage_usec if profile_visual_work else null
				if runtime.begin_live_habitat_install_v5(packet, revision, _v5_hydrator, support_cb, timing_target):
					var tile_key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
					var terrain_node: Node = _v5_resident_tiles[tile_key]["node"] as Node
					_v5_pending_habitat_install = {"tile": tile, "revision": revision, "terrain_id": terrain_node.get_instance_id()}
					_v5_habitat_candidates.erase(tile)
					_v5_habitat_candidate_order_dirty = true
					return 0
			var start: int = Time.get_ticks_usec() if profile_visual_work else 0
			var node: Variant
			if profile_visual_work and _v5_micro_runtime is SeedMicroLandscapeRuntime:
				node = (_v5_micro_runtime as SeedMicroLandscapeRuntime).apply_habitat_tile_v5(
					packet, revision, _v5_hydrator, support_cb, timings
				)
				visual_work_stage_usec.merge(timings, true)
			else:
				node = _v5_micro_runtime.call("apply_habitat_tile_v5", packet, revision, _v5_hydrator, support_cb)
			if profile_visual_work:
				_record_visual_work_stage("terrain_habitat_apply", start)
			_v5_habitat_candidates.erase(tile)
			_v5_habitat_candidate_order_dirty = true
			var installed: int = _record_v5_habitat_tile(tile, revision, node)
			_v5_habitat_worker_results_accepted += installed
			return installed

	return _enqueue_next_v5_habitat(revision)


func _resume_v5_habitat_install(revision: int, deadline_usec: int) -> int:
	var tile: Vector2i = _v5_pending_habitat_install["tile"]
	var tile_key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y)
	var resident: Dictionary = _v5_resident_tiles.get(tile_key, {})
	var terrain_node: Node = resident.get("node") as Node
	var renderer: SeedHabitatRenderer = _v5_habitat_renderer as SeedHabitatRenderer
	if (
		int(_v5_pending_habitat_install["revision"]) != revision
		or tile.distance_squared_to(_v5_habitat_focus_tile) > _v5_habitat_window_radius * _v5_habitat_window_radius
		or not is_instance_valid(terrain_node)
		or int(_v5_pending_habitat_install["terrain_id"]) != terrain_node.get_instance_id()
		or not is_instance_valid(renderer)
	):
		_cancel_v5_habitat_install()
		_add_v5_habitat_candidate(tile)
		return 0
	if _v5_staging_tiles.has(tile_key):
		return 0
	var previous_token: int = int(_v5_pending_habitat_install.get("support_token", 0))
	var support_token: int = _prepare_v5_habitat_support(tile, int(resident["lod"]))
	# If the native revision or the site changes between slices, discard the partial install.
	if previous_token > 0 and support_token != previous_token:
		_cancel_v5_habitat_install()
		_add_v5_habitat_candidate(tile)
		return 0
	if support_token == 0:
		return 0
	_v5_pending_habitat_install["support_token"] = support_token
	var start: int = Time.get_ticks_usec() if profile_visual_work else 0
	var complete: bool = renderer.pump_live_tile_install(deadline_usec)
	if profile_visual_work:
		_record_visual_work_stage("terrain_habitat_apply", start)
	if not complete:
		return 0
	var node: Node3D = renderer.take_live_tile_install()
	_v5_pending_habitat_install.clear()
	var installed: int = _record_v5_habitat_tile(tile, revision, node)
	_v5_habitat_worker_results_accepted += installed
	return installed


func _cancel_v5_habitat_install() -> void:
	if _v5_pending_habitat_install.is_empty():
		return
	_v5_pending_habitat_install.clear()
	if is_instance_valid(_v5_habitat_renderer) and _v5_habitat_renderer is SeedHabitatRenderer:
		(_v5_habitat_renderer as SeedHabitatRenderer).cancel_live_tile_install()
	_v7_last_readiness_cache_valid = false


func _enqueue_next_v5_habitat(revision: int) -> int:
	if _v5_habitat_candidate_order.is_empty():
		return 0
	var next_tile: Vector2i = _v5_habitat_candidate_order.back()
	if _v5_staging_tiles.has(RELIEF_TILE_QUEUE_SCRIPT.tile_key(next_tile.x, next_tile.y)):
		_v5_habitat_candidate_order.pop_back()
		_v5_habitat_candidates.erase(next_tile)
		return 0
	if not bool(_v5_micro_runtime.call("enqueue_habitat_tile_v5", next_tile, CHUNK_SIZE_M, revision)):
		return -1
	_v5_pending_habitat_sample = {"tile": next_tile}
	return 0


func _has_v5_habitat_render_work() -> bool:
	return (
		is_instance_valid(_v5_habitat_renderer)
		and _v5_habitat_renderer is SeedHabitatRenderer
		and (_v5_habitat_renderer as SeedHabitatRenderer).has_pending_live_budget()
	)


func _record_v5_habitat_tile(tile: Vector2i, revision: int, node: Variant) -> int:
	var key: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tile.x, tile.y)
	if node is Node3D:
		_v5_loaded_habitat_keys[key] = tile
		_v5_attempted_empty_habitat_keys.erase(key)
		return 1
	_v5_attempted_empty_habitat_keys[key] = revision
	_v7_last_readiness_cache_valid = false
	return 0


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
# v0.6.0 Near-Field Refined Tile Streaming, Mesh Cache & V5 Fallback (WP-060-S)
# ==============================================================================

func is_relief_v6_active() -> bool:
	return _relief_v5_active and _v6_refinement_enabled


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

	_v6_tile_tri_budget = clampi(int(options.get("refined_tile_budget_tris", V6_DEFAULT_TILE_TRI_BUDGET)), 0, 200000)
	_v6_total_tri_budget = clampi(int(options.get("refined_total_budget_tris", V6_DEFAULT_TOTAL_TRI_BUDGET)), 0, 2000000)
	if options.has("near_field_radius_tiles"):
		_v7_near_field_radius_override = clampi(int(options["near_field_radius_tiles"]), 1, 6)
		_v6_near_field_radius_tiles = _v7_near_field_radius_override
	else:
		_v7_near_field_radius_override = -1
		_v6_near_field_radius_tiles = clampi(int(V6_NEAR_FIELD_RADIUS_TILES.get(_quality_tier, 3)), 1, 6)

	var has_refined_api: bool = (
		_v5_world_gen_node != null
		and is_instance_valid(_v5_world_gen_node)
		and (_v5_world_gen_node.has_method("request_refined_tile") or _v5_world_gen_node.has_method("request_refined_tile_v7"))
	)

	var fallback_v5_used: bool = false
	var comp_packet: Dictionary = {}
	if composition_spec_or_packet is Dictionary:
		var cd: Dictionary = composition_spec_or_packet as Dictionary
		if int(cd.get("schema_version", 0)) >= 6 and bool(cd.get("ok", true)) and cd.has("blocks"):
			comp_packet = cd
		elif not cd.is_empty() and int(cd.get("generatorVersion", 0)) >= 6:
			if _v5_world_gen_node != null and _v5_world_gen_node.has_method("build_composition_packet"):
				var built_v: Variant = _v5_world_gen_node.call("build_composition_packet", cd, _world_seed)
				if built_v is Dictionary and bool((built_v as Dictionary).get("ok", false)):
					comp_packet = built_v as Dictionary
				else:
					fallback_v5_used = true
			else:
				fallback_v5_used = true
		elif not cd.is_empty():
			# Legacy v5 plan passed into v6 entry point -> clean automatic v5 fallback
			fallback_v5_used = true
	elif composition_spec_or_packet is String:
		var cstr: String = (composition_spec_or_packet as String).strip_edges()
		if not cstr.is_empty() and _v5_world_gen_node != null and _v5_world_gen_node.has_method("build_composition_packet"):
			var built_s: Variant = _v5_world_gen_node.call("build_composition_packet", cstr, _world_seed)
			if built_s is Dictionary and bool((built_s as Dictionary).get("ok", false)):
				comp_packet = built_s as Dictionary
			else:
				fallback_v5_used = true

	_v6_composition_packet = comp_packet
	_v6_refinement_enabled = has_refined_api and not fallback_v5_used
	if not comp_packet.is_empty():
		_extract_v6_near_field_envelopes(comp_packet)

	_ensure_v7_scheduler()
	var sched_opts: Dictionary = {
		"enabled": _v6_refinement_enabled,
		"quality_tier": _quality_tier,
		"revision": _v5_revision,
		"tile_tri_budget": _v6_tile_tri_budget,
		"total_tri_budget": _v6_total_tri_budget,
		"max_retries": int(options.get("refinement_max_retries", REFINEMENT_SCHEDULER_SCRIPT.DEFAULT_MAX_RETRIES)),
		"cooldown_pumps": int(options.get("refinement_cooldown_pumps", REFINEMENT_SCHEDULER_SCRIPT.DEFAULT_COOLDOWN_PUMPS)),
	}
	if _v7_near_field_radius_override > 0:
		sched_opts["near_field_radius_tiles"] = _v7_near_field_radius_override
	_v7_scheduler.configure(sched_opts)
	_sync_v7_scheduler_spatial_features()

	var out: Dictionary = base_cfg.duplicate(true)
	out["schema_version"] = 6 if _v6_refinement_enabled else 5
	out["mode"] = "relief_v6" if _v6_refinement_enabled else "v5_fallback"
	out["v6_active"] = _v6_refinement_enabled
	out["fallback_v5_used"] = fallback_v5_used or not has_refined_api
	out["composition_packet_hash"] = str(comp_packet.get("packet_hash", ""))
	out["refined_tile_budget_tris"] = _v6_tile_tri_budget
	out["v6_stats"] = get_v6_streaming_stats()
	return out


func request_and_install_refined_tile_v6(
	tx: int,
	tz: int,
	budget_tris: int = -1,
	quality_tier: String = "",
	allow_staged: bool = false
) -> Dictionary:
	if not _relief_v5_active or _v5_world_gen_node == null or not is_instance_valid(_v5_world_gen_node):
		return {
			"ok": false,
			"refined": false,
			"fallback_used": true,
			"fallback_reason": "relief_v5_not_configured",
			"duplicate_model_loads": _v6_duplicate_model_loads,
			"collision_gap_frames": _v6_collision_gap_frames,
		}

	var eff_tier: String = _normalize_quality(quality_tier) if not quality_tier.strip_edges().is_empty() else _quality_tier
	var eff_budget: int = _v6_tile_tri_budget if budget_tris < 0 else maxi(0, budget_tris)
	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)

	# Cache / resident short-circuit: never double-load an already-refined resident tile at same rev & tier!
	if _v5_resident_tiles.has(tkey):
		var cur_rec: Dictionary = _v5_resident_tiles[tkey] as Dictionary
		if (
			bool(cur_rec.get("refined", false))
			and int(cur_rec.get("revision", -1)) == _v5_revision
			and str(cur_rec.get("quality_tier", "")) == eff_tier
			and eff_budget > 0
		):
			_v6_cache_hits += 1
			return {
				"ok": true,
				"tile_x": tx,
				"tile_z": tz,
				"schema_version": 6,
				"refined": true,
				"staged": false,
				"cache_hit": true,
				"fallback_used": false,
				"fallback_reason": "",
				"finest_voxel_size_m": float(cur_rec.get("finest_voxel_size_m", 0.25)),
				"max_walkable_deviation_m": float(cur_rec.get("max_walkable_deviation_m", 0.0)),
				"commit_ms": 0.0,
				"duplicate_model_loads": _v6_duplicate_model_loads,
				"collision_gap_frames": _v6_collision_gap_frames,
			}

	# Automatic legacy v5 bridge fallback if SeedWorldGenNode lacks request_refined_tile
	if not _v5_world_gen_node.has_method("request_refined_tile"):
		var fb_lod: int = 0 if _is_v5_hero_tile(tx, tz) else 1
		var fb_pkt_v: Variant = _v5_world_gen_node.call("build_relief_tile_sync", tx, tz, fb_lod)
		if fb_pkt_v is Dictionary and bool((fb_pkt_v as Dictionary).get("ok", false)):
			var fb_res: Dictionary = install_tile_packet_compat(fb_pkt_v as Dictionary, allow_staged)
			fb_res["fallback_used"] = true
			fb_res["fallback_reason"] = "legacy_v5_bridge"
			_v6_fallback_v5_tiles += 1
			return fb_res
		return {
			"ok": false,
			"refined": false,
			"fallback_used": true,
			"fallback_reason": "legacy_v5_bridge_failed",
		}

	var t_rust0: int = Time.get_ticks_usec()
	var pkt_v: Variant = _v5_world_gen_node.call("request_refined_tile", tx, tz, eff_budget, eff_tier)
	_v6_last_rust_refine_ms = float(Time.get_ticks_usec() - t_rust0) / 1000.0
	if not (pkt_v is Dictionary) or not bool((pkt_v as Dictionary).get("ok", false)):
		return {
			"ok": false,
			"tile_x": tx,
			"tile_z": tz,
			"refined": false,
			"fallback_used": true,
			"fallback_reason": str((pkt_v as Dictionary).get("error", "request_refined_tile_failed")) if (pkt_v is Dictionary) else "non_dict_response",
			"duplicate_model_loads": _v6_duplicate_model_loads,
			"collision_gap_frames": _v6_collision_gap_frames,
		}

	var pkt: Dictionary = pkt_v as Dictionary
	var install_res: Dictionary = install_tile_packet_compat(pkt, allow_staged)
	install_res["rust_refine_ms"] = _v6_last_rust_refine_ms
	install_res["refined"] = bool(pkt.get("refined", false))
	install_res["fallback_used"] = bool(pkt.get("fallback_used", false))
	install_res["fallback_reason"] = str(pkt.get("fallback_reason", ""))
	install_res["finest_voxel_size_m"] = float(pkt.get("finest_voxel_size_m", 0.5))
	install_res["max_walkable_deviation_m"] = float(pkt.get("max_walkable_deviation_m", 0.0))
	install_res["collider_parity_ok"] = bool(pkt.get("collider_parity_ok", true))
	install_res["output_visual_triangles"] = int(pkt.get("output_visual_triangles", pkt.get("triangle_count", 0)))
	if bool(pkt.get("fallback_used", false)):
		_v6_fallback_v5_tiles += 1
	return install_res


func install_tile_packet_compat(pkt: Dictionary, allow_staged: bool = false) -> Dictionary:
	if not _relief_v5_active or _v5_tiles_root == null or not is_instance_valid(_v5_tiles_root):
		return {
			"ok": false,
			"error": "relief_streamer_not_configured",
			"collision_gap_frames": _v6_collision_gap_frames,
			"duplicate_model_loads": _v6_duplicate_model_loads,
		}
	if not bool(pkt.get("ok", false)):
		return {
			"ok": false,
			"error": str(pkt.get("error", "invalid_tile_packet")),
			"collision_gap_frames": _v6_collision_gap_frames,
			"duplicate_model_loads": _v6_duplicate_model_loads,
		}

	var t0_usec: int = Time.get_ticks_usec()
	var tx: int = int(pkt.get("tile_x", 0))
	var tz: int = int(pkt.get("tile_z", 0))
	var lod: int = clampi(int(pkt.get("lod", 1)), 0, 3)
	var schema_ver: int = int(pkt.get("schema_version", 5))
	var is_v6_refined: bool = (schema_ver >= 6 and bool(pkt.get("refined", false)))
	var fallback_v5: bool = (schema_ver < 6) or bool(pkt.get("fallback_used", false))
	var rev_d: Dictionary = pkt.get("revision", {}) as Dictionary if (pkt.get("revision", null) is Dictionary) else {}
	var pkt_rev: int = int(rev_d.get("terrain_edit_revision", _v5_revision))
	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
	var nl_sig: String = RELIEF_TILE_QUEUE_SCRIPT.neighbor_lods_signature([lod, lod, lod, lod])
	var digest_str: String = str(pkt.get("digest", ""))
	var cache_key: String = TERRAIN_MESH_UPLOADER.make_tile_mesh_cache_key(tx, tz, lod, pkt_rev, is_v6_refined, digest_str)
	var col_v: Variant = pkt.get("collider_tris", PackedVector3Array())
	var col_tris: int = (col_v as PackedVector3Array).size() / 3 if (col_v is PackedVector3Array) else 0

	var cache_hit: bool = false
	var installed: bool = false
	var staged: bool = false

	# Zero-gap fast path: when upgrading/switching a resident tile whose authoritative multi-span
	# collider is bit-for-bit identical (same LOD, same revision, same collider faces,
	# live active StaticBody3D already in tree), swap ONLY the cached ArrayMesh in-place (~0.1ms,
	# literally zero collider detachment!).
	if _v5_resident_tiles.has(tkey):
		var rec: Dictionary = _v5_resident_tiles[tkey] as Dictionary
		var existing_body: StaticBody3D = rec.get("body", null) as StaticBody3D
		var existing_mi: MeshInstance3D = rec.get("mesh_inst", null) as MeshInstance3D
		var existing_node: Node3D = rec.get("node", null) as Node3D
		var same_collider: bool = (
			int(rec.get("lod", -1)) == lod
			and int(rec.get("revision", -1)) == pkt_rev
			and int(rec.get("collider_triangle_count", -1)) == col_tris
			and rec.get("collider_tris", null) == col_v
			and _is_body_collider_active(existing_body)
			and existing_mi != null
			and is_instance_valid(existing_mi)
			and existing_node != null
			and is_instance_valid(existing_node)
		)
		if same_collider:
			var mesh_out: Dictionary = _get_or_build_v6_array_mesh(pkt, cache_key)
			var amesh: ArrayMesh = mesh_out.get("mesh", null) as ArrayMesh
			cache_hit = bool(mesh_out.get("cache_hit", false))
			if amesh != null:
				existing_mi.mesh = amesh
				var new_vcount: int = int(mesh_out.get("vertex_count", 0))
				var new_tris: int = int(mesh_out.get("triangle_count", 0))
				var est_bytes: int = RELIEF_TILE_QUEUE_SCRIPT.estimate_packet_bytes(pkt)
				rec["digest"] = digest_str
				rec["schema_version"] = schema_ver
				rec["refined"] = is_v6_refined
				rec["finest_voxel_size_m"] = float(pkt.get("finest_voxel_size_m", 0.5 * float(1 << lod)))
				rec["max_walkable_deviation_m"] = float(pkt.get("max_walkable_deviation_m", 0.0))
				rec["quality_tier"] = str(pkt.get("quality_tier", _quality_tier))
				rec["vertex_count"] = new_vcount
				rec["triangle_count"] = new_tris
				rec["est_bytes"] = est_bytes
				existing_node.set_meta("digest", digest_str)
				existing_node.set_meta("schema_version", schema_ver)
				existing_node.set_meta("refined", is_v6_refined)
				existing_node.set_meta("finest_voxel_size_m", rec["finest_voxel_size_m"])
				existing_node.set_meta("max_walkable_deviation_m", rec["max_walkable_deviation_m"])
				if _v5_queue != null:
					_v5_queue.register_resident(tx, tz, lod, pkt_rev, nl_sig, new_tris, est_bytes, _lru_tick)
				_v7_total_commits += 1
				_v5_atomic_swaps += 1
				_v6_handover_count += 1
				if is_v6_refined:
					_v6_refined_swap_count += 1
				_set_v5_near_coverage(tx, tz, existing_mi)
				installed = true

	if not installed:
		var before_hits: int = _v6_cache_hits
		if allow_staged and col_tris > V5_COLLIDER_SLICE_THRESHOLD_TRIS and _v5_staging_root != null and is_instance_valid(_v5_staging_root):
			installed = _begin_v5_staging_tile(pkt, nl_sig, true)
			staged = installed
		else:
			installed = _install_v5_tile_atomic(pkt, nl_sig, true)
		cache_hit = (_v6_cache_hits > before_hits)

	var commit_ms: float = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	_v6_commit_window.record(commit_ms)
	if _v5_queue != null and installed and (staged or col_tris <= V5_COLLIDER_SLICE_THRESHOLD_TRIS):
		_v5_queue.record_commit_duration_ms(commit_ms)
	if fallback_v5 and installed and not is_v6_refined:
		_v6_fallback_v5_tiles += 1

	return {
		"ok": installed,
		"tile_x": tx,
		"tile_z": tz,
		"lod": lod,
		"schema_version": schema_ver,
		"refined": is_v6_refined,
		"staged": staged,
		"fallback_v5_used": fallback_v5,
		"cache_hit": cache_hit,
		"commit_ms": commit_ms,
		"collision_gap_frames": _v6_collision_gap_frames,
		"duplicate_model_loads": _v6_duplicate_model_loads,
	}


func is_tile_staging(tx: int, tz: int) -> bool:
	return _v5_staging_tiles.has(RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz))


func pump_v6_staging_budget(focus_pos: Vector3, max_commit_ms: float = 2.0) -> Dictionary:
	if not _relief_v5_active or _v5_queue == null:
		return {"ok": false, "advanced": 0, "finalized": 0, "staging_remaining": 0, "commit_ms": 0.0}
	var focus_tile: Vector2i = world_to_chunk(focus_pos)
	var t0_usec: int = Time.get_ticks_usec()
	var work_units: int = 0
	var finalized: int = 0
	while not _v5_staging_tiles.is_empty():
		var best_sk: String = TILE_JOB_DISPATCHER.pick_best_staging_key(_v5_staging_tiles, focus_tile)
		if best_sk.is_empty():
			break
		var sjob: Dictionary = _v5_staging_tiles[best_sk] as Dictionary
		var est_ms: float = TERRAIN_COLLISION_SERVICE.estimate_staging_step_ms(sjob)
		if not _v5_queue.should_continue_commit(t0_usec, max_commit_ms, work_units, bool(sjob.get("urgent", false)), est_ms):
			break
		var out: Dictionary = _step_v5_staging_job(best_sk)
		if not bool(out.get("advanced", false)):
			break
		work_units += 1
		if bool(out.get("finalized", false)):
			finalized += 1
	var elapsed_ms: float = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	if work_units > 0:
		_v6_commit_window.record(elapsed_ms)
		_v5_queue.record_commit_duration_ms(elapsed_ms)
	return {
		"ok": true,
		"advanced": work_units,
		"finalized": finalized,
		"staging_remaining": _v5_staging_tiles.size(),
		"commit_ms": elapsed_ms,
		"collision_gap_frames": _v6_collision_gap_frames,
	}


func stream_relief_v6_around(
	focus_pos: Vector3,
	sync_immediate_radius_tiles: int = 1,
	max_commit_ms: float = 2.0
) -> Dictionary:
	if not _relief_v5_active:
		return {
			"ok": false,
			"active": false,
			"v6_active": false,
			"error": "relief_v5_not_configured",
		}

	_ensure_v7_scheduler()
	_v7_scheduler.sync_focus_position(focus_pos, _v5_last_heading_xz)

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
			_v6_commit_window.record(base_commit_ms)

	var ref_step: Dictionary = {"evaluated": 0, "refined_started": 0}
	var time_left: float = max_commit_ms - STREAM_BUDGET.elapsed_ms(start_usec)
	if time_left > 0.25 and int(base_stats.get("pending_tiles", 0)) == 0:
		ref_step = _pump_v7_refinement_candidates(time_left, 1)
	_v7_scheduler.mark_pump_executed()
	_sync_v7_candidate_window_now()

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


# ==============================================================================
# v0.7.0 Explicit Visual Focus, Refinement Pump & Readiness API (WP-070-D)
# ==============================================================================

func request_visual_focus(camera: Transform3D, fov_y: float, viewport_size: Vector2i) -> void:
	_ensure_v7_scheduler()
	var res: Dictionary = _v7_scheduler.request_visual_focus(camera, fov_y, viewport_size)
	var focus_pos: Vector3 = res["focus_pos"] as Vector3
	var cam_fwd: Vector3 = res["camera_forward"] as Vector3
	var safe_fov: float = float(res["fov_y_deg"])
	var safe_vp: Vector2i = res["viewport_size"] as Vector2i

	_last_camera_pos = focus_pos
	_v5_last_focus_pos = focus_pos
	_v5_has_focus = true
	_last_center_chunk = world_to_chunk(focus_pos)
	var fwd_xz := Vector2(cam_fwd.x, cam_fwd.z)
	if fwd_xz.length_squared() > 1e-4:
		_v5_last_heading_xz = fwd_xz.normalized()

	if bool(res.get("changed", false)):
		_v7_horizon_stable_frames = 0
		_v7_foliage_stable_frames = 0
		_v7_last_readiness_cache_valid = false

	if _v5_world_gen_node != null and is_instance_valid(_v5_world_gen_node) and _v5_world_gen_node.has_method("set_refinement_focus_v6"):
		_v5_world_gen_node.call("set_refinement_focus_v6", focus_pos)
	if _v5_micro_runtime != null and is_instance_valid(_v5_micro_runtime) and _v5_micro_runtime.has_method("set_habitat_focus_position"):
		_v5_micro_runtime.call("set_habitat_focus_position", focus_pos, safe_fov, float(safe_vp.y))
		_v5_last_habitat_focus_pos = focus_pos
	if _v5_horizon_node != null and is_instance_valid(_v5_horizon_node):
		if _v5_horizon_node.get("_v5_fov_y_deg") != null:
			_v5_horizon_node.set("_v5_fov_y_deg", safe_fov)

func has_pending_visual_work() -> bool:
	if not _relief_v5_active:
		return false
	# O(1) fast path: check active queues/staging/dirty/focus before falling back to full readiness scan
	if not _v5_staging_tiles.is_empty() or not _v5_dirty_habitat_keys.is_empty():
		return true
	if not _v5_enqueued_ring_valid or _v5_ring_backlog_size() > 0 or not _v5_pending_evictions.is_empty():
		return true
	if not _v5_habitat_candidates.is_empty() or not _v5_pending_habitat_evictions.is_empty() or not _v5_pending_habitat_sample.is_empty():
		return true
	if not _v5_pending_habitat_install.is_empty():
		return true
	if _has_v5_habitat_render_work():
		return true
	if _v5_queue != null and _v5_queue.get_pending_count() > 0:
		return true
	if _last_center_chunk != _v5_last_enqueued_focus_tile:
		return true
	if _v7_scheduler != null and _v7_scheduler.has_focus() and _v7_scheduler._pumps_for_focus <= 0:
		return true
	if _v6_refinement_enabled and _v7_scheduler != null and _v7_scheduler.get_refinement_pending_count() > 0:
		return true
	if _v5_horizon_node != null and is_instance_valid(_v5_horizon_node) and _v5_horizon_node.has_method("rebuild_relief_rings_atomic"):
		if not _v5_horizon_built or _v5_horizon_has_pending_job():
			return true
		var fp_hz: Vector3 = _v7_scheduler.get_focus_pos() if (_v7_scheduler != null and _v7_scheduler.has_focus()) else (_v5_last_focus_pos if _v5_has_focus else _last_camera_pos)
		var hz_d: float = maxf(absf(fp_hz.x - _v5_horizon_anchor_xz.x), absf(fp_hz.z - _v5_horizon_anchor_xz.y))
		if hz_d >= _v5_horizon_recenter_m or absf(_get_v5_ring0_outer_m() - _v5_horizon_last_ring0_m) > 8.0:
			return true
	if _v7_last_readiness_cache_valid:
		return _v7_last_readiness_has_pending
	var readiness: Dictionary = get_visual_readiness()
	return bool(readiness.get("has_pending_work", false))


func pump_visual_work(max_commit_ms: float) -> Dictionary:
	if not _relief_v5_active:
		return {
			"ok": false,
			"error": "relief_v5_not_configured",
			"ready": true,
			"has_pending_work": false,
		}

	_ensure_v7_scheduler()
	var interactive_mode: bool = maxf(max_commit_ms, 0.25) <= 3.0
	var t0_usec: int = Time.get_ticks_usec()
	if profile_visual_work:
		visual_work_stage_usec.clear()

	if not _v7_scheduler.has_focus():
		var fallback_pos: Vector3 = _v5_last_focus_pos if _v5_has_focus else _last_camera_pos
		_v7_scheduler.sync_focus_position(fallback_pos, _v5_last_heading_xz)

	var focus_pos: Vector3 = _v7_scheduler.get_focus_pos()
	var budget_ms: float = _begin_relief_frame(focus_pos, max_commit_ms)
	if _v5_world_gen_node != null and is_instance_valid(_v5_world_gen_node) and _v5_world_gen_node.has_method("set_refinement_focus_v6"):
		_v5_world_gen_node.call("set_refinement_focus_v6", focus_pos)

	# 1. Guarantee the exact underfoot collider synchronously. Adjacent tiles
	# receive urgent worker requests during interactive movement and teleports.
	var focus_tile: Vector2i = world_to_chunk(focus_pos)
	var base_res: Dictionary = _stream_relief_around_core(focus_pos, 0, budget_ms, t0_usec, false, 1 if interactive_mode else 0)
	if not bool(base_res.get("ok", false)):
		return base_res

	var base_committed: int = int(base_res.get("committed_this_call", 0))
	var base_work_units: int = int(base_res.get("commit_work_units", 0))
	var base_pending_now: int = int(base_res.get("pending_tiles", 0))
	var habitat_streamed: int = int(base_res.get("habitat_streamed", 0))
	var horizon_rebuilt: bool = bool(base_res.get("horizon_rebuilt", false))
	var stage_start: int = Time.get_ticks_usec() if profile_visual_work else 0

	# 2. Additional staging budget step ONLY if wall-clock budget remains
	var staging_finalized: int = 0
	var elapsed_ms: float = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	if not _v5_staging_tiles.is_empty() and elapsed_ms < budget_ms * (0.65 if interactive_mode else 0.85):
		if not interactive_mode or base_work_units == 0:
			var st_out: Dictionary = pump_v6_staging_budget(focus_pos, maxf(0.25, budget_ms - elapsed_ms))
			staging_finalized += int(st_out.get("finalized", 0))
			if int(st_out.get("advanced", 0)) > 0:
				_v7_last_readiness_cache_valid = false

	# 4. Ensure Foliage / Habitat stability & dirty reground flush within wall-clock budget
	elapsed_ms = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	var qcfg: Dictionary = _get_v5_quality_config()
	var did_work_so_far: bool = (base_work_units > 0 or base_committed > 0 or staging_finalized > 0 or horizon_rebuilt)
	var allow_extra_hab: bool = (
		habitat_streamed == 0
		and (
			(not interactive_mode and (elapsed_ms < budget_ms * 0.80 or (base_pending_now == 0 and elapsed_ms < budget_ms)))
			or (interactive_mode and elapsed_ms < budget_ms * 0.55 and (not did_work_so_far or base_pending_now == 0))
		)
	)
	if allow_extra_hab:
		var extra_hab: int = _stream_v5_habitat_around(focus_pos, focus_tile, qcfg, t0_usec, budget_ms, -1, interactive_mode)
		if extra_hab > 0:
			habitat_streamed += extra_hab
			_v7_foliage_stable_frames = 0
			_v7_last_readiness_cache_valid = false
			did_work_so_far = true

	# 5. Advance near-field refinement candidates (works on 100% stationary cameras!)
	if profile_visual_work:
		stage_start = _record_visual_work_stage("terrain_staging_and_extra_habitat", stage_start)
	# Wait until base ring requests finish streaming and strictly respect wall-clock budget.
	elapsed_ms = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	var ref_step: Dictionary = {"evaluated": 0, "refined_started": 0, "skipped": 0, "failed": 0}
	if base_pending_now == 0 and (elapsed_ms < budget_ms * 0.80 or not did_work_so_far):
		var rem_ms: float = maxf(0.25, budget_ms - elapsed_ms)
		var max_ref_promotions: int = 1 if interactive_mode else clampi(int(budget_ms / 2.0), 1, 6)
		ref_step = _pump_v7_refinement_candidates(rem_ms, max_ref_promotions, interactive_mode)
		if int(ref_step.get("evaluated", 0)) > 0:
			_v7_last_readiness_cache_valid = false

	# 6. If a newly staged refined tile fits in remaining time budget, step it immediately
	if profile_visual_work:
		stage_start = _record_visual_work_stage("terrain_refinement", stage_start)
	elapsed_ms = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	if not _v5_staging_tiles.is_empty() and elapsed_ms < budget_ms * (0.75 if interactive_mode else 0.88):
		var st_out2: Dictionary = pump_v6_staging_budget(focus_pos, maxf(0.25, budget_ms - elapsed_ms))
		staging_finalized += int(st_out2.get("finalized", 0))
		if int(st_out2.get("advanced", 0)) > 0:
			_v7_last_readiness_cache_valid = false

	_v7_scheduler.mark_pump_executed()
	if is_instance_valid(_v5_horizon_node) and _v5_horizon_node.has_method("flush_near_tile_residency"):
		_v5_horizon_node.call("flush_near_tile_residency")

	# Fast interactive readiness summary when base tiles are still actively draining; full audit when settled or non-interactive
	var readiness: Dictionary = {}
	var is_ready_out: bool = false
	var has_pend_out: bool = true
	if interactive_mode and base_pending_now > 0:
		readiness = {
			"ok": true,
			"ready": false,
			"has_pending_work": true,
			"collision_handoff": {
				"missing_collider_tiles": _v7_cached_missing_col_tiles if _v7_cached_col_commits == _v7_total_commits else 0,
			},
		}
		is_ready_out = false
		has_pend_out = true
		_v7_last_readiness_cache_valid = false
	else:
		readiness = get_visual_readiness()
		is_ready_out = bool(readiness.get("ready", false))
		has_pend_out = bool(readiness.get("has_pending_work", false))
	if profile_visual_work:
		_record_visual_work_stage("terrain_finalize_and_readiness", stage_start)
	_v5_last_pump_ms = STREAM_BUDGET.elapsed_ms(t0_usec)
	_v5_peak_pump_ms = maxf(_v5_peak_pump_ms, _v5_last_pump_ms)
	_stream_budget.record_frame_ms(_v5_last_pump_ms)
	return {
		"ok": true,
		"elapsed_ms": _v5_last_pump_ms,
		"base_committed": base_committed,
		"staging_finalized": staging_finalized,
		"refined_this_pump": int(ref_step.get("refined_started", 0)),
		"evaluated_candidates": int(ref_step.get("evaluated", 0)),
		"habitat_streamed": habitat_streamed,
		"horizon_rebuilt": horizon_rebuilt,
		"ready": is_ready_out,
		"has_pending_work": has_pend_out,
		"readiness": readiness,
		"frame_budget_ms": budget_ms,
		"burst": _stream_budget.is_burst(),
	}


## Opens a relief streaming frame on the shared budget and resolves the caller's request
## (2.5 ms steady / 4.5 ms burst; loading-screen requests pass through). A missing
## underfoot tile counts as immediate-ring backlog.
func _begin_relief_frame(focus_pos: Vector3, requested_ms: float) -> float:
	var tile: Vector2i = world_to_chunk(focus_pos)
	var underfoot_missing: bool = not _v5_resident_tiles.has(RELIEF_TILE_QUEUE_SCRIPT.tile_key(tile.x, tile.y))
	_stream_budget.begin_frame(focus_pos, _stream_frame_delta_s(), 1 if underfoot_missing else 0)
	return maxf(_stream_budget.resolve_frame_budget_ms(requested_ms), 0.25)


func _record_visual_work_stage(stage: String, start_usec: int) -> int:
	var now: int = Time.get_ticks_usec()
	visual_work_stage_usec[stage] = now - start_usec
	return now


func get_visual_readiness() -> Dictionary:
	_ensure_v7_scheduler()
	var focus_pos: Vector3 = _v7_scheduler.get_focus_pos() if _v7_scheduler.has_focus() else (_v5_last_focus_pos if _v5_has_focus else _last_camera_pos)
	var focus_tile: Vector2i = world_to_chunk(focus_pos)
	var qcfg: Dictionary = _get_v5_quality_config()

	var base_staging: int = 0
	var refined_staging: int = 0
	for key: String in _v5_staging_tiles:
		var sj: Dictionary = _v5_staging_tiles[key]
		if bool(sj.get("refined", false)):
			refined_staging += 1
		else:
			base_staging += 1

	var queued_tiles: int = _v5_queue.get_queued_count() if _v5_queue != null else 0
	var inflight_tiles: int = _v5_queue.get_inflight_count() if _v5_queue != null else 0
	var ready_to_commit: int = _v5_queue.peek_ready_count() if _v5_queue != null else 0
	var base_pending: int = queued_tiles + inflight_tiles + ready_to_commit + base_staging + _v5_ring_backlog_size() + _v5_pending_evictions.size()
	var total_tris: int = _v5_queue.get_total_terrain_tris() if _v5_queue != null else 0

	if _relief_v5_active and _v7_scheduler.has_focus():
		_v7_scheduler.sync_candidate_window(
			_v5_resident_tiles,
			_v5_staging_tiles,
			base_pending == 0,
			total_tris,
			queued_tiles + inflight_tiles + ready_to_commit + _v5_ring_backlog_size(),
			false
		)

	# Compute desired base tile count in active ring (cached by outer_r)
	var outer_r: int = int(qcfg.get("lod3_radius", 6))
	var desired_base: int = _v7_cached_desired_base_cnt
	if outer_r != _v7_cached_desired_base_r:
		var outer_r_sq: int = outer_r * outer_r
		desired_base = 0
		for dz: int in range(-outer_r, outer_r + 1):
			for dx: int in range(-outer_r, outer_r + 1):
				if dx * dx + dz * dz <= outer_r_sq:
					desired_base += 1
		_v7_cached_desired_base_r = outer_r
		_v7_cached_desired_base_cnt = desired_base

	var underfoot_ok: bool = _verify_v5_underfoot_resident(focus_tile) if _relief_v5_active else false

	# Audit active colliders across resident tiles (cached while commit/resident count & tree state unchanged)
	var in_tree_now: bool = is_inside_tree()
	var active_col_tiles: int = _v7_cached_active_col_tiles
	var missing_col_tiles: int = _v7_cached_missing_col_tiles
	if (
		_v7_cached_col_commits != _v7_total_commits
		or _v7_cached_col_res_sz != _v5_resident_tiles.size()
		or _v7_cached_col_in_tree != in_tree_now
	):
		active_col_tiles = 0
		missing_col_tiles = 0
		for rec_v: Variant in _v5_resident_tiles.values():
			var rec: Dictionary = rec_v as Dictionary
			var body: StaticBody3D = rec.get("body", null) as StaticBody3D
			if _is_body_collider_active(body):
				active_col_tiles += 1
			elif bool(rec.get("has_physics", false)) or int(rec.get("collider_triangle_count", 0)) > 0:
				missing_col_tiles += 1
		_v7_cached_col_commits = _v7_total_commits
		_v7_cached_col_res_sz = _v5_resident_tiles.size()
		_v7_cached_col_in_tree = in_tree_now
		_v7_cached_active_col_tiles = active_col_tiles
		_v7_cached_missing_col_tiles = missing_col_tiles

	# Foliage / habitat stability telemetry
	var hab_configured: bool = (
		_v5_micro_runtime != null
		and is_instance_valid(_v5_micro_runtime)
		and _v5_micro_runtime.has_method("stream_habitat_tile_v5")
		and (not _v5_micro_runtime.has_method("is_habitat_v5_configured") or bool(_v5_micro_runtime.call("is_habitat_v5_configured")))
		and _v5_max_habitat_per_call > 0
	)
	var desired_hab: int = 0
	var missing_hab: int = 0
	var hab_rev: int = maxi(1, _v5_revision + 1)
	if hab_configured and _relief_v5_active:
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
				if _v5_loaded_habitat_keys.has(hk):
					continue
				if int(_v5_attempted_empty_habitat_keys.get(hk, -1)) == hab_rev:
					continue
				var tk_h: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
				if _v5_resident_tiles.has(tk_h) or base_pending > 0:
					missing_hab += 1

	# Horizon stability telemetry
	var hz_configured: bool = (
		_v5_horizon_node != null
		and is_instance_valid(_v5_horizon_node)
		and _v5_horizon_node.has_method("rebuild_relief_rings_atomic")
	)
	var hz_ring_count: int = 0
	if hz_configured and _v5_horizon_node.has_method("get_ring_stats"):
		var hz_st_v: Variant = _v5_horizon_node.call("get_ring_stats")
		if hz_st_v is Dictionary:
			hz_ring_count = int((hz_st_v as Dictionary).get("ring_count", 0))
	var eff_r0: float = _get_v5_ring0_outer_m()
	var hz_drift: float = maxf(absf(focus_pos.x - _v5_horizon_anchor_xz.x), absf(focus_pos.z - _v5_horizon_anchor_xz.y)) if _v5_horizon_built else INF
	var hz_needs_rebuild: bool = hz_configured and (
		not _v5_horizon_built
		or hz_drift >= _v5_horizon_recenter_m
		or absf(eff_r0 - _v5_horizon_last_ring0_m) > 8.0
		or _v5_horizon_has_pending_job()
	)

	var snapshot: Dictionary = {
		"active": _relief_v5_active,
		"resident_tiles": _v5_resident_tiles,
		"staging_tiles": _v5_staging_tiles,
		"refinement_worker_pending": not _v7_pending_refinement.is_empty(),
		"refinement_worker_results_accepted": _v7_worker_refinement_results_accepted,
		"base_requests": {
			"loaded_tiles": _v5_resident_tiles.size(),
			"desired_tiles": desired_base,
			"queued_tiles": queued_tiles,
			"inflight_tiles": inflight_tiles,
			"ready_to_commit": ready_to_commit,
			"pending_tiles": base_pending,
			"pending_evictions": _v5_pending_evictions.size(),
			"dropped_stale": (_v5_queue.get_dropped_stale_count() if _v5_queue != null else 0) + _v5_rust_dropped_stale,
			"underfoot_resident": underfoot_ok,
			"underfoot_missing_count": _v5_underfoot_missing_count,
			"terrain_tris": total_tris,
		},
		"staged_commits": {
			"ready_to_commit": ready_to_commit,
			"staging_tiles": _v5_staging_tiles.size(),
			"base_staging_tiles": base_staging,
			"refined_staging_tiles": refined_staging,
			"last_commit_ms": maxf(_v6_commit_window.last_ms, _v5_queue.get_last_commit_ms() if _v5_queue != null else 0.0),
			"p95_commit_ms": maxf(_v6_commit_window.p95_ms(), _v5_queue.get_p95_commit_ms() if _v5_queue != null else 0.0),
			"total_commits": _v7_total_commits,
			"duplicate_model_loads": _v6_duplicate_model_loads,
		},
		"collision_handoff": {
			"underfoot_missing_count": _v5_underfoot_missing_count,
			"collision_gap_frames": _v6_collision_gap_frames,
			"handover_count": _v6_handover_count,
			"refined_swap_count": _v6_refined_swap_count,
			"atomic_swaps": _v5_atomic_swaps,
			"active_collider_tiles": active_col_tiles,
			"missing_collider_tiles": missing_col_tiles,
		},
		"foliage_stability": {
			"configured": hab_configured,
			"loaded_habitat_tiles": _v5_loaded_habitat_keys.size(),
			"desired_habitat_tiles": desired_hab,
			"missing_habitat_tiles": missing_hab,
			"dirty_reground_tiles": _v5_dirty_habitat_keys.size(),
			"pending_evictions": _v5_pending_habitat_evictions.size(),
			"worker_pending": not _v5_pending_habitat_sample.is_empty(),
			"install_pending": not _v5_pending_habitat_install.is_empty(),
			"render_pending": _has_v5_habitat_render_work(),
			"worker_results_accepted": _v5_habitat_worker_results_accepted,
			"stable_frames": _v7_foliage_stable_frames,
		},
		"horizon_stability": {
			"configured": hz_configured,
			"built": _v5_horizon_built,
			"needs_rebuild": hz_needs_rebuild,
			"ring_count": hz_ring_count,
			"rebuilds": _v5_horizon_rebuilds,
			"drift_from_focus_m": hz_drift if is_finite(hz_drift) else -1.0,
			"recenter_threshold_m": _v5_horizon_recenter_m,
			"ring0_outer_m": eff_r0,
			"aerial_synced": _v7_aerial_synced,
			"stable_frames": _v7_horizon_stable_frames,
		},
	}
	var rd_out: Dictionary = _v7_scheduler.build_visual_readiness(snapshot)
	_v7_last_readiness_has_pending = bool(rd_out.get("has_pending_work", false))
	_v7_last_readiness_cache_valid = true
	return rd_out


func _ensure_v7_scheduler() -> void:
	if _v7_scheduler == null:
		_v7_scheduler = REFINEMENT_SCHEDULER_SCRIPT.new()


func _sync_v7_scheduler_spatial_features() -> void:
	if _v7_scheduler != null:
		_v7_scheduler.set_spatial_features(
			_v7_edge_aabbs_xz,
			_v7_seating_aabbs_xz,
			_v7_road_aabbs_xz,
			_v7_shore_aabbs_xz
		)


func _sync_v7_candidate_window_now() -> void:
	if _v7_scheduler == null or not _relief_v5_active or not _v7_scheduler.has_focus():
		return
	var base_staging: int = 0
	for key: String in _v5_staging_tiles:
		if not bool((_v5_staging_tiles[key] as Dictionary).get("refined", false)):
			base_staging += 1
	var pending_base: int = _v5_ring_backlog_size()
	if _v5_queue != null:
		pending_base += _v5_queue.get_queued_count() + _v5_queue.get_inflight_count() + _v5_queue.peek_ready_count()
	_v7_scheduler.sync_candidate_window(
		_v5_resident_tiles,
		_v5_staging_tiles,
		pending_base + base_staging == 0,
		_v5_queue.get_total_terrain_tris() if _v5_queue != null else 0,
		pending_base,
		false
	)


func _pump_v7_refinement_candidates(max_ms: float, max_promotions: int, interactive: bool = false) -> Dictionary:
	var stats: Dictionary = {"evaluated": 0, "refined_started": 0, "skipped": 0, "failed": 0}
	if not _v6_refinement_enabled or _v7_scheduler == null or not is_instance_valid(_v5_world_gen_node):
		return stats
	var has_v7_api: bool = _v5_world_gen_node.has_method("request_refined_tile_v7")
	if not has_v7_api and not _v5_world_gen_node.has_method("request_refined_tile"):
		return stats
	var use_worker: bool = (
		(interactive or not _v7_pending_refinement.is_empty())
		and _v5_world_gen_node.has_method("enqueue_refined_tile_v7")
		and _v5_world_gen_node.has_method("poll_refined_tile_v7")
	)

	_v7_scheduler.advance_cooldowns()
	_sync_v7_candidate_window_now()

	var t0_usec: int = Time.get_ticks_usec()
	var max_evals: int = maxi(4, max_promotions * 4)
	var max_concurrent_staging: int = 1 if max_ms <= 2.5 else 2
	var polled: bool = false
	while int(stats["evaluated"]) < max_evals and int(stats["refined_started"]) < max_promotions:
		if _v5_staging_tiles.size() >= max_concurrent_staging:
			break
		if int(stats["evaluated"]) > 0 and STREAM_BUDGET.elapsed_ms(t0_usec) >= max_ms:
			break

		var cand: Dictionary = {}
		var tile_budget: int = 0
		var packet: Variant = null
		var from_worker: bool = false
		if use_worker and not polled:
			polled = true
			var reply: Dictionary = _v5_world_gen_node.call("poll_refined_tile_v7")
			if not _v7_pending_refinement.is_empty():
				if reply.is_empty():
					break
				var pending: Dictionary = _v7_pending_refinement
				_v7_pending_refinement = {}
				var request_candidate: Dictionary = pending["candidate"]
				var request_key: String = request_candidate["key"]
				if (
					int(reply.get("request_id", -1)) == int(pending["request_id"])
					and not bool(reply.get("stale", false))
					and pending["quality_tier"] == _quality_tier
					and _v7_scheduler.is_pending_candidate(request_key, request_candidate["target_voxel_size_m"])
					and _v5_resident_tiles.has(request_key)
					and int(_v5_resident_tiles[request_key]["revision"]) == _v5_revision
					and not _v5_staging_tiles.has(request_key)
				):
					cand = request_candidate
					cand["old_tile_tris"] = int(_v5_resident_tiles[request_key]["triangle_count"])
					tile_budget = int(pending["tile_budget"])
					packet = reply
					_v6_last_rust_refine_ms = float(reply.get("build_ms", 0.0))
					from_worker = true

		if cand.is_empty():
			cand = _v7_scheduler.pick_next_candidate(_v5_resident_tiles, _v5_staging_tiles)
			if not bool(cand.get("ok", false)):
				break

		var tkey: String = cand["key"]
		var tx: int = cand["tile_x"]
		var tz: int = cand["tile_z"]
		var old_tris: int = cand["old_tile_tris"]
		var cur_tris: int = _v5_queue.get_total_terrain_tris() if _v5_queue != null else 0
		var pending_base: int = 0
		if _v5_queue != null:
			pending_base = _v5_queue.get_queued_count() + _v5_queue.get_inflight_count() + _v5_queue.peek_ready_count()
		var budget_state: Dictionary = _v7_scheduler.compute_budget_state(
			_v5_resident_tiles, _v5_staging_tiles, cur_tris, pending_base, false
		)
		stats["evaluated"] += 1

		if not from_worker:
			var tb: Dictionary = _v7_scheduler.compute_tile_budget(tkey, old_tris, budget_state)
			if not bool(tb.get("allowed", false)):
				stats["skipped"] += 1
				_v7_scheduler.record_attempt_result(tkey, {
					"status": "terminal_skip",
					"reason": str(tb.get("reason", "budget_exhausted")),
					"tile_x": tx,
					"tile_z": tz,
					"old_tile_tris": old_tris,
					"output_tris": old_tris,
					"budget_tris": 0,
				})
				continue

			tile_budget = int(tb["tile_budget"])
			var t_rust0: int = Time.get_ticks_usec()
			if has_v7_api:
				var focus_spec := _v7_worker_focus_spec(cand)
				if use_worker:
					var request_id: int = _v5_world_gen_node.call(
						"enqueue_refined_tile_v7", tx, tz, tile_budget, _quality_tier, focus_spec
					)
					if request_id > 0:
						_v7_pending_refinement = {
							"request_id": request_id,
							"candidate": cand,
							"tile_budget": tile_budget,
							"quality_tier": _quality_tier,
						}
						_prefetch_v7_candidates(tkey, budget_state)
					if request_id >= 0:
						break
					packet = {"ok": false, "error": "refinement_worker_unavailable"}
				else:
					packet = _v5_world_gen_node.call("request_refined_tile_v7", tx, tz, tile_budget, _quality_tier, focus_spec)
			else:
				packet = _v5_world_gen_node.call("request_refined_tile", tx, tz, tile_budget, _quality_tier)
			_v6_last_rust_refine_ms = STREAM_BUDGET.elapsed_ms(t_rust0)

		var result: String = _finish_v7_refinement(cand, packet, tile_budget, budget_state)
		stats[result] += 1
		if from_worker:
			if result == "refined_started":
				_v7_worker_refinement_results_accepted += 1
			# Bound main-thread packet conversion and staging to one worker result per pump.
			break

	return stats


func _v7_worker_focus_spec(cand: Dictionary) -> Dictionary:
	return {
		"focus_pos": _v7_scheduler.get_focus_pos(),
		"camera_forward": _v7_scheduler.get_camera_forward(),
		"fov_y_deg": _v7_scheduler.get_fov_y_deg(),
		"viewport_size": _v7_scheduler.get_viewport_size(),
		"distance_m": cand["distance_m"],
		"target_voxel_size_m": cand["target_voxel_size_m"],
		"in_focus_band": cand["in_focus_band"],
		"priority": cand["priority"],
	}


# The foreground picker still decides the exact order and cost. Only a byte-equivalent
# request (including the recomputed fair budget) can consume a speculative result.
func _prefetch_v7_candidates(head: String, budget_state: Dictionary) -> void:
	if OS.get_processor_count() < 6:
		return
	var excluded := _v5_staging_tiles.duplicate()
	excluded[head] = true
	for index in 3:
		var next := _v7_scheduler.pick_next_candidate(_v5_resident_tiles, excluded, false)
		if not next.get("ok", false):
			return
		var key: String = next.key
		excluded[key] = true
		var budget := _v7_scheduler.compute_tile_budget(key, next.old_tile_tris, budget_state)
		if not budget.allowed:
			return
		var spec := _v7_worker_focus_spec(next)
		spec["prefetch"] = true
		var job: int = _v5_world_gen_node.call("enqueue_refined_tile_v7", next.tile_x, next.tile_z, budget.tile_budget, _quality_tier, spec)
		if job <= 0:
			return


func _finish_v7_refinement(cand: Dictionary, packet: Variant, tile_budget: int, budget_state: Dictionary) -> String:
	var tkey: String = cand["key"]
	var old_tris: int = cand["old_tile_tris"]
	var outcome: Dictionary = {
		"tile_x": cand["tile_x"],
		"tile_z": cand["tile_z"],
		"old_tile_tris": old_tris,
		"output_tris": old_tris,
		"budget_tris": tile_budget,
	}
	if not (packet is Dictionary) or not bool(packet.get("ok", false)):
		outcome["status"] = "transient_fail"
		outcome["reason"] = str(packet.get("error", "request_refined_tile_failed")) if packet is Dictionary else "non_dict_response"
		_v7_scheduler.record_attempt_result(tkey, outcome)
		return "failed"

	var pkt: Dictionary = packet
	var out_tris: int = int(pkt.get("output_visual_triangles", 0))
	if out_tris <= 0 and pkt.get("indices", null) is PackedInt32Array:
		out_tris = (pkt["indices"] as PackedInt32Array).size() / 3
	outcome["output_tris"] = out_tris

	var skip_reason: String = ""
	if not bool(pkt.get("refined", false)):
		skip_reason = str(pkt.get("fallback_reason", ""))
		if skip_reason.is_empty():
			skip_reason = "unrefined_fallback"
		if bool(pkt.get("fallback_used", false)):
			_v6_fallback_v5_tiles += 1
	elif not bool(pkt.get("collider_parity_ok", true)):
		skip_reason = "collider_parity_failed"
	elif not bool(_v7_scheduler.validate_net_delta(old_tris, out_tris, budget_state).get("ok", false)):
		skip_reason = "budget_overflow_rejected"
	if not skip_reason.is_empty():
		outcome["status"] = "terminal_skip"
		outcome["reason"] = skip_reason
		_v7_scheduler.record_attempt_result(tkey, outcome)
		return "skipped"

	var install_res: Dictionary = install_tile_packet_compat(pkt, true)
	if not bool(install_res.get("ok", false)):
		outcome["status"] = "transient_fail"
		outcome["reason"] = str(install_res.get("error", "install_refined_tile_failed"))
		_v7_scheduler.record_attempt_result(tkey, outcome)
		return "failed"

	outcome["status"] = "staged" if bool(install_res.get("staged", false)) else "refined"
	outcome["finest_voxel_size_m"] = float(pkt.get("finest_voxel_size_m", cand["target_voxel_size_m"]))
	_v7_scheduler.record_attempt_result(tkey, outcome)
	return "refined_started"


func _clear_v6_streaming_state() -> void:
	_v6_refinement_enabled = false
	_v6_composition_packet.clear()
	_v6_mesh_cache.clear()
	_v6_built_mesh_keys.clear()
	_v6_commit_window.clear()
	_v6_cache_hits = 0
	_v6_cache_misses = 0
	_v6_duplicate_model_loads = 0
	_v6_collision_gap_frames = 0
	_v6_handover_count = 0
	_v6_refined_swap_count = 0
	_v6_fallback_v5_tiles = 0
	_v6_last_rust_refine_ms = 0.0
	_v7_pending_refinement.clear()
	_v7_worker_refinement_results_accepted = 0
	if _v7_scheduler != null:
		_v7_scheduler.clear()
		_v7_scheduler = null



func _store_v6_cached_mesh(cache_key: String, amesh: ArrayMesh, vcount: int, tri_count: int) -> void:
	_v6_cache_misses += 1
	_v6_duplicate_model_loads += TILE_RESIDENT_CACHE.store_cached_mesh(
		_v6_mesh_cache, _v6_built_mesh_keys, cache_key, amesh, vcount, tri_count, _lru_tick, V6_MAX_CACHED_TILE_MESHES
	)


func _get_or_build_v6_array_mesh(pkt: Dictionary, cache_key: String) -> Dictionary:
	var digest_str: String = str(pkt.get("digest", ""))
	if not digest_str.is_empty() and _v6_mesh_cache.has(cache_key):
		var crec: Dictionary = _v6_mesh_cache[cache_key] as Dictionary
		var cmesh: ArrayMesh = crec.get("mesh", null) as ArrayMesh
		if cmesh != null:
			crec["last_used"] = _lru_tick
			_v6_cache_hits += 1
			return {
				"mesh": cmesh,
				"vertex_count": int(crec.get("vcount", 0)),
				"triangle_count": int(crec.get("tri_count", 0)),
				"cache_hit": true,
			}

	var built: Dictionary = TERRAIN_MESH_UPLOADER.build_relief_array_mesh(pkt, _terrain_material)
	var amesh: ArrayMesh = built["mesh"]
	if amesh == null:
		return {"mesh": null, "vertex_count": 0, "triangle_count": 0, "cache_hit": false}
	var vcount: int = int(built["vertex_count"])
	var tri_count: int = int(built["triangle_count"])
	if not digest_str.is_empty():
		_store_v6_cached_mesh(cache_key, amesh, vcount, tri_count)
	return {
		"mesh": amesh,
		"vertex_count": vcount,
		"triangle_count": tri_count,
		"cache_hit": false,
	}


func _is_body_collider_active(body: StaticBody3D) -> bool:
	return TERRAIN_COLLISION_SERVICE.is_body_collider_active(body, is_inside_tree())


func _extract_v6_near_field_envelopes(comp_pkt: Dictionary) -> void:
	var env: Dictionary = TILE_DEMAND_PLANNER.extract_near_field_envelopes(comp_pkt)
	_v5_hero_aabbs_xz.append_array(env["hero"])
	_v7_edge_aabbs_xz.append_array(env["edge"])
	_v7_seating_aabbs_xz.append_array(env["seating"])
	_v7_road_aabbs_xz.append_array(env["road"])
	_v7_shore_aabbs_xz.append_array(env["shore"])


func _pick_next_v6_refinement_candidate(focus_tile: Vector2i) -> Vector2i:
	if _v7_scheduler != null and _v7_scheduler.has_focus():
		var cand: Dictionary = _v7_scheduler.pick_next_candidate(_v5_resident_tiles, _v5_staging_tiles)
		if bool(cand.get("ok", false)):
			return Vector2i(int(cand["tile_x"]), int(cand["tile_z"]))
		return Vector2i(2147483647, 2147483647)
	var max_r: int = _v6_near_field_radius_tiles
	var max_r_sq: int = max_r * max_r
	var best_tile: Vector2i = Vector2i(2147483647, 2147483647)
	var best_score: float = INF
	for dz: int in range(-max_r, max_r + 1):
		for dx: int in range(-max_r, max_r + 1):
			var d2: int = dx * dx + dz * dz
			if d2 > max_r_sq:
				continue
			var tx: int = focus_tile.x + dx
			var tz: int = focus_tile.y + dz
			var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
			if not _v5_resident_tiles.has(tkey) or _v5_staging_tiles.has(tkey):
				continue
			var rec: Dictionary = _v5_resident_tiles[tkey] as Dictionary
			if bool(rec.get("refined", false)) and int(rec.get("revision", -1)) == _v5_revision and str(rec.get("quality_tier", "")) == _quality_tier:
				continue
			var score: float = float(d2) - (2.0 if _is_v5_hero_tile(tx, tz) else 0.0)
			if score < best_score:
				best_score = score
				best_tile = Vector2i(tx, tz)
	return best_tile


