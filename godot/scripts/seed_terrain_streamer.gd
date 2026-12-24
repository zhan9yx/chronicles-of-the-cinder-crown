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
const TERRAIN_PBR_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const FLORA_SPRIG_WIND_SHADER_PATH: String = "res://shaders/seed_flora_sprig_wind.gdshader"
const DEFAULT_CATALOG_DIR: String = "res://assets/catalog"
const DEFAULT_RELIEF_V5_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const CONTACT_DECAL_RECEIVER_LAYER: int = 1 << 14

# Keep one 49-tile local habitat window at every quality tier. Regional
# ecotones and the Horizon canopy supply the outer landscape.
const V5_HABITAT_RADIUS_TILES: int = 4

# Reserve the inner two rings for canonical collisions and hero refinement.
# The 96 m mid ring keeps headroom for the 320 m High disk at cliff sites.
const V5_QUALITY_CONFIGS: Dictionary = {
	"Low": {
		"lod0_hero_radius": 2,
		"lod1_radius": 2,
		"lod2_radius": 3,
		"lod3_radius": 5,
		"evict_pad": 2,
		"max_resident_tiles": 120,
	},
	"Medium": {
		"lod0_hero_radius": 2,
		"lod1_radius": 2,
		"lod2_radius": 3,
		"lod3_radius": 7,
		"evict_pad": 2,
		"max_resident_tiles": 190,
	},
	"High": {
		"lod0_hero_radius": 2,
		"lod1_radius": 2,
		"lod2_radius": 3,
		"lod3_radius": 10,
		"evict_pad": 2,
		"max_resident_tiles": 380,
	},
	"Ultra": {
		"lod0_hero_radius": 2,
		"lod1_radius": 2,
		"lod2_radius": 4,
		"lod3_radius": 12,
		"evict_pad": 2,
		"max_resident_tiles": 520,
	},
}
const V5_DEFAULT_HORIZON_RECENTER_M: float = 96.0
const V5_DEFAULT_MAX_DISPATCH_PER_CALL: int = 16
const V5_DEFAULT_MAX_HABITAT_PER_CALL: int = 1
const V5_DEFAULT_TRIANGLE_BUDGET: int = 250000
const V5_COLLIDER_SLICE_THRESHOLD_TRIS: int = 1200
const V5_COLLIDER_PART_TRIS_PER_STEP: int = 128
const V5_HEIGHTMAP_PROBE_STEPS: int = 80
const V5_CENTER_OFFSET: Array[Vector3i] = [Vector3i.ZERO]

# Ordered real-catalog GLB pools (res://assets/catalog/<id>.glb) aligned 1:1 with
# WP-V03-CATALOG's verified 72-asset bake. All present GLBs in each pool are extracted
# automatically into multi-species MultiMeshInstance3D batches at runtime.
const CATALOG_SCATTER_POOLS: Dictionary = {
	"tree_meadow": [
		"c1_flora_summer_canopy_white_oak",
		"c10_bir_tiered_canopy_ancient_oak",
		"c5_flr_spring_blossom_cherry_tree",
		"c5_flr_golden_ginkgo_fan_canopy",
		"c10_bir_waterside_weeping_willow",
	],
	"tree_forest": [
		"c10_bir_buttress_giant_whitebirch",
		"c10_bir_mossy_old_beech_tree",
		"c5_flr_autumn_crimson_maple_tree",
		"c10_bir_golden_autumn_sugar_maple",
		"c10_bir_tiered_canopy_ancient_oak",
	],
	"tree_coastal": [
		"c10_alp_cliff_welcome_pine",
		"c10_bir_waterside_weeping_willow",
		"c1_flora_summer_canopy_white_oak",
	],
	"tree_alpine": [
		"c1_flora_winter_snowladen_larch",
		"c5_flr_winter_rime_snow_spruce",
		"c10_alp_heavy_snow_tower_fir",
		"c10_alp_snowcap_ironthorn_cypress",
		"c10_alp_cliff_welcome_pine",
	],
	"tree_canyon": [
		"c10_alp_cliff_welcome_pine",
		"c5_flr_golden_ginkgo_fan_canopy",
		"c5_flr_autumn_crimson_maple_tree",
	],
	"shrub": [
		"c1_flora_dawn_briar_rose_bush",
		"c10_bir_hydrangea_bloom_shrub",
		"c10_bir_broadleaf_wood_fern_clump",
		"c5_flr_streamside_cattail_reed_bed",
	],
	"boulder": [
		"c10_alp_red_moss_boulder_pile",
		"c8_lnd_boulder_windbreak_hollow",
	],
	"outcrop": [
		"c10_alp_wind_eroded_shale_outcrop",
		"c8_lnd_basalt_pillar_cluster",
		"c8_lnd_windcarved_natural_arch",
		"c1_biome_greyharbor_tidal_coral_arch",
	],
	"ore_vein": [
		"c8_lnd_basalt_pillar_cluster",
		"c10_alp_wind_eroded_shale_outcrop",
	],
	"grass_tuft": [
		"c10_bir_clover_wildflower_sward",
		"c10_bir_bluebell_meadow_tuft",
		"c5_flr_streamside_cattail_reed_bed",
		"c10_bir_broadleaf_wood_fern_clump",
	],
}

const CHUNK_SIZE_M: float = 32.0
const NEAR_CHUNK_CELLS: int = 32
const NEAR_CELL_SIZE_M: float = 1.0
const CHUNK_CELLS: int = 16
const CELL_SIZE_M: float = 2.0
const NEAR_LOD_RADIUS_CHUNKS: int = 2
const MASK_CLEARANCE_M: float = 0.5
const DEFAULT_SITE_PLAN_PATH: String = "res://data/capital_site_plan.json"
const DEFAULT_SPAWN_ANCHOR: Vector3 = Vector3(-312.0, 34.0, -520.0)

const BIOME_COASTAL_BAY: int = 0
const BIOME_WILDFLOWER_MEADOW: int = 1
const BIOME_WHISPERING_FOREST: int = 2
const BIOME_TERRACOTTA_CANYON: int = 3
const BIOME_HIGHLAND_STEPPE: int = 4
const BIOME_BASALT_GORGE: int = 5
const BIOME_ALPINE_SNOWPEAK: int = 6
const BIOME_MARSH_FEN: int = 7

const BIOME_DEFS: Array[Dictionary] = [
	{"code": 0, "id": "coastal_bay", "name_cn": "海湾海岸"},
	{"code": 1, "id": "wildflower_meadow", "name_cn": "野花草甸"},
	{"code": 2, "id": "whispering_forest", "name_cn": "低语密林"},
	{"code": 3, "id": "terracotta_canyon", "name_cn": "赤陶峡谷"},
	{"code": 4, "id": "highland_steppe", "name_cn": "高地草原"},
	{"code": 5, "id": "basalt_gorge", "name_cn": "玄武深谷"},
	{"code": 6, "id": "alpine_snowpeak", "name_cn": "雪峰高山"},
	{"code": 7, "id": "marsh_fen", "name_cn": "沼泽泽地"},
]

const QUALITY_STREAM_RADII: Dictionary = {
	"Low": 4,
	"Medium": 6,
	"High": 8,
	"Ultra": 10,
}

const QUALITY_PHYSICS_RADII: Dictionary = {
	"Low": 3,
	"Medium": 4,
	"High": 4,
	"Ultra": 5,
}

const QUALITY_MAX_RESIDENT: Dictionary = {
	"Low": 120,
	"Medium": 220,
	"High": 320,
	"Ultra": 460,
}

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
var _scatter_meshes: Dictionary = {}
var _scatter_materials: Dictionary = {}
var _foliage_wind_materials: Array[ShaderMaterial] = []
var _grass_blade_tex: ImageTexture = null
var _catalog_dir: String = DEFAULT_CATALOG_DIR
var _catalog_loaded_ids: Dictionary = {}
var _catalog_uses_direct_mesh: Dictionary = {}
var _catalog_pool_variants: Dictionary = {}
var _catalog_mesh_cache: Dictionary = {}
var _foliage_sim_time_s: float = 0.0
var _vegetation_coverage: COVERAGE_SCRIPT = COVERAGE_SCRIPT.new()
var _stream_budget: STREAM_BUDGET = STREAM_BUDGET.new()
var _legacy_dirty_scatter: Dictionary = {}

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
const V6_NEAR_FIELD_RADIUS_TILES: Dictionary = {
	"Low": 2,
	"Medium": 2,
	"High": 3,
	"Ultra": 4,
}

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
var _v6_commit_samples_ms: Array[float] = []
var _v6_p95_commit_ms: float = 0.0
var _v6_p95_commit_dirty: bool = false
var _v6_last_commit_ms: float = 0.0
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
	if not _initialized or _foliage_wind_materials.is_empty():
		return
	_foliage_sim_time_s += maxf(delta, 0.0)
	for fmat: ShaderMaterial in _foliage_wind_materials:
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

	_last_camera_pos = camera_pos
	var center: Vector2i = world_to_chunk(camera_pos)
	_last_center_chunk = center
	_lru_tick += 1

	var stream_r: int = int(QUALITY_STREAM_RADII.get(_quality_tier, 8))
	var phys_r: int = mini(stream_r, int(QUALITY_PHYSICS_RADII.get(_quality_tier, 4)))
	var stream_r_sq: int = stream_r * stream_r
	var phys_r_sq: int = phys_r * phys_r
	var near_r_sq: int = NEAR_LOD_RADIUS_CHUNKS * NEAR_LOD_RADIUS_CHUNKS
	var near_hyst_sq: int = (NEAR_LOD_RADIUS_CHUNKS + 1) * (NEAR_LOD_RADIUS_CHUNKS + 1)
	var evict_r_sq: int = (stream_r + 1) * (stream_r + 1)

	var loaded_this_call: int = 0
	var unloaded_this_call: int = 0
	var call_build_ms: float = 0.0

	# Collect desired contiguous Ring 0 disk ordered nearest-first for instant near-ring collision
	var coords: Array[Vector3i] = []
	for dz: int in range(-stream_r, stream_r + 1):
		for dx: int in range(-stream_r, stream_r + 1):
			var d2: int = dx * dx + dz * dz
			if d2 <= stream_r_sq:
				coords.append(Vector3i(center.x + dx, center.y + dz, d2))
	coords.sort_custom(func(a: Vector3i, b: Vector3i) -> bool: return a.z < b.z)

	for item: Vector3i in coords:
		var cx: int = item.x
		var cz: int = item.y
		var d2: int = item.z
		var need_phys: bool = d2 <= phys_r_sq
		var want_near_lod: bool = d2 <= near_r_sq
		var key: String = _chunk_key(cx, cz)
		if _chunks.has(key):
			var rec: Dictionary = _chunks[key] as Dictionary
			rec["last_used"] = _lru_tick
			var is_near_now: bool = bool(rec.get("is_near_lod", false))
			# Hysteresis prevents LOD thrashing across the 1.0m <-> 2.0m ring boundary
			var need_lod_rebuild: bool = (want_near_lod and not is_near_now) or (is_near_now and d2 > near_hyst_sq)
			if need_lod_rebuild:
				var t0_l: int = Time.get_ticks_usec()
				_evict_chunk(key, false)
				_build_and_store_chunk(cx, cz, need_phys, want_near_lod)
				call_build_ms += float(Time.get_ticks_usec() - t0_l) / 1000.0
				loaded_this_call += 1
			else:
				var has_phys: bool = bool(rec.get("has_physics", false))
				if need_phys and not has_phys:
					_attach_chunk_physics(rec)
				elif not need_phys and has_phys:
					_detach_chunk_physics(rec)
		else:
			var t0: int = Time.get_ticks_usec()
			_build_and_store_chunk(cx, cz, need_phys, want_near_lod)
			call_build_ms += float(Time.get_ticks_usec() - t0) / 1000.0
			loaded_this_call += 1

	# Clean LRU unloading outside hysteresis band + resident cap enforcement
	var to_evict: Array[String] = []
	for key_v: Variant in _chunks.keys():
		var key: String = str(key_v)
		var rec: Dictionary = _chunks[key] as Dictionary
		var dcx: int = int(rec["cx"]) - center.x
		var dcz: int = int(rec["cz"]) - center.y
		if dcx * dcx + dcz * dcz > evict_r_sq:
			to_evict.append(key)

	for key: String in to_evict:
		_evict_chunk(key)
		unloaded_this_call += 1

	var max_res: int = int(QUALITY_MAX_RESIDENT.get(_quality_tier, 320))
	if _chunks.size() > max_res:
		var candidates: Array[Dictionary] = []
		for key_v: Variant in _chunks.keys():
			var key: String = str(key_v)
			var rec: Dictionary = _chunks[key] as Dictionary
			if int(rec.get("last_used", 0)) < _lru_tick:
				candidates.append({"key": key, "last_used": int(rec.get("last_used", 0))})
		candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
			return int(a["last_used"]) < int(b["last_used"])
		)
		var excess: int = _chunks.size() - max_res
		for i: int in range(mini(excess, candidates.size())):
			_evict_chunk(str(candidates[i]["key"]))
			unloaded_this_call += 1

	# Automatically sync 4-Ring Continuous Far Horizon to active camera & Ring 0 radius
	var ring0_outer_m: float = minf(256.0, float(stream_r) * CHUNK_SIZE_M)
	var horizon_sync: Dictionary = {}
	if _horizon != null and is_instance_valid(_horizon):
		horizon_sync = _horizon.sync_camera(camera_pos, ring0_outer_m)

	var phys_count: int = 0
	var near_count: int = 0
	var mid_count: int = 0
	for key_v: Variant in _chunks.keys():
		var rec: Dictionary = _chunks[str(key_v)] as Dictionary
		if bool(rec.get("has_physics", false)):
			phys_count += 1
		if bool(rec.get("is_near_lod", false)):
			near_count += 1
		else:
			mid_count += 1

	return {
		"ok": true,
		"center_chunk": center,
		"quality_tier": _quality_tier,
		"stream_radius_chunks": stream_r,
		"physics_radius_chunks": phys_r,
		"loaded_this_call": loaded_this_call,
		"unloaded_this_call": unloaded_this_call,
		"chunk_count": _chunks.size(),
		"near_1m_chunk_count": near_count,
		"mid_2m_chunk_count": mid_count,
		"physics_chunk_count": phys_count,
		"call_build_ms": call_build_ms,
		"avg_chunk_build_ms": (_total_build_time_ms / float(maxi(1, _total_chunks_built))),
		"horizon_synced": bool(horizon_sync.get("ok", false)),
		"horizon_rebuilt_rings": horizon_sync.get("rebuilt_rings", []),
		"active_biomes": _collect_active_biomes(),
	}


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

	var h_final: float = _finalize_cell_height_fallback(col_x, col_z, h_raw, slope_est, snap_cs, _capital_masks, _terrain_edits)
	var h_w_fin: float = _finalize_cell_height_fallback(col_x - snap_cs, col_z, h_w_raw, slope_est, snap_cs, _capital_masks, _terrain_edits)
	var h_e_fin: float = _finalize_cell_height_fallback(col_x + snap_cs, col_z, h_e_raw, slope_est, snap_cs, _capital_masks, _terrain_edits)
	var h_n_fin: float = _finalize_cell_height_fallback(col_x, col_z - snap_cs, h_n_raw, slope_est, snap_cs, _capital_masks, _terrain_edits)
	var h_s_fin: float = _finalize_cell_height_fallback(col_x, col_z + snap_cs, h_s_raw, slope_est, snap_cs, _capital_masks, _terrain_edits)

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
	_scatter_meshes.clear()
	_scatter_materials.clear()
	_foliage_wind_materials.clear()
	_catalog_loaded_ids.clear()
	_catalog_uses_direct_mesh.clear()
	_catalog_pool_variants.clear()
	_catalog_mesh_cache.clear()
	_grass_blade_tex = null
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
	return _foliage_wind_materials.duplicate()


func set_catalog_dir(dir_path: String) -> void:
	var clean: String = dir_path.strip_edges()
	_catalog_dir = clean if not clean.is_empty() else DEFAULT_CATALOG_DIR


func get_loaded_catalog_scatter_ids() -> Dictionary:
	return _catalog_loaded_ids.duplicate(true)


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

	for fmat: ShaderMaterial in _foliage_wind_materials:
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
	var phys_chunks: int = 0
	var near_1m_chunks: int = 0
	var mid_2m_chunks: int = 0
	var total_verts: int = 0
	var total_tris: int = 0
	var total_scatter: int = 0
	var total_ores: int = 0
	var total_overhangs: int = 0
	for key_v: Variant in _chunks.keys():
		var rec: Dictionary = _chunks[str(key_v)] as Dictionary
		if bool(rec.get("has_physics", false)):
			phys_chunks += 1
		if bool(rec.get("is_near_lod", false)):
			near_1m_chunks += 1
		else:
			mid_2m_chunks += 1
		total_verts += int(rec.get("vertex_count", 0))
		total_tris += int(rec.get("triangle_count", 0))
		total_scatter += int(rec.get("scatter_count", 0))
		total_ores += int(rec.get("ore_count", 0))
		total_overhangs += int(rec.get("overhang_count", 0))

	var h_stats: Dictionary = _horizon.get_ring_stats() if (_horizon != null and is_instance_valid(_horizon)) else {}
	return {
		"world_seed": _world_seed,
		"quality_tier": _quality_tier,
		"rust_world_gen_active": _rust_world_gen_active,
		"rust_terrain_edits_active": _rust_terrain_edits_active,
		"chunk_count": _chunks.size(),
		"near_1m_chunk_count": near_1m_chunks,
		"mid_2m_chunk_count": mid_2m_chunks,
		"physics_chunk_count": phys_chunks,
		"total_chunks_built": _total_chunks_built,
		"total_chunks_evicted": _total_chunks_evicted,
		"avg_chunk_build_ms": _total_build_time_ms / float(maxi(1, _total_chunks_built)),
		"max_chunk_build_ms": _max_chunk_build_ms,
		"vertex_count": total_verts,
		"triangle_count": total_tris,
		"overhang_count": total_overhangs,
		"scatter_instance_count": total_scatter,
		"ore_vein_count": total_ores,
		"capital_mask_count": _capital_masks.size(),
		"edit_count": _terrain_edits.size(),
		"edit_revision": _edit_revision,
		"horizon_attached": bool(h_stats.get("attached", false)),
		"horizon_ring_count": int(h_stats.get("ring_count", 0)),
		"horizon_total_triangles": int(h_stats.get("total_triangles", 0)),
		"horizon_water_triangles": int(h_stats.get("water_triangles", 0)),
		"terrain_uses_shader_material": _terrain_material is ShaderMaterial,
		"catalog_scatter_loaded_count": _catalog_loaded_ids.size(),
	}


# ------------------------------------------------------------------------------
# Internal Initialization, Rust Bridge & 4-Ring Horizon Mounting
# ------------------------------------------------------------------------------

func _normalize_quality(tier: String) -> String:
	var clean: String = tier.strip_edges()
	if QUALITY_STREAM_RADII.has(clean):
		return clean
	return "High"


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
				final_heights[idx] = _finalize_cell_height_fallback(wx, wz, raw_padded[idx], slope_est, cs, local_masks, local_edits)
				if lx >= 0 and lx < cells and lz >= 0 and lz < cells:
					biome_presence[int(padded_biomes[idx])] = true
		mesh_data = _build_stepped_chunk_mesh_fallback(final_heights, padded_biomes, origin_x, origin_z)

	var positions: PackedVector3Array = mesh_data["positions"] as PackedVector3Array
	var normals: PackedVector3Array = mesh_data["normals"] as PackedVector3Array
	var colors: PackedColorArray = mesh_data["colors"] as PackedColorArray
	var indices: PackedInt32Array = mesh_data["indices"] as PackedInt32Array
	var collider_faces: PackedVector3Array = mesh_data["collider_faces"] as PackedVector3Array

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = positions
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_COLOR] = colors
	arrays[Mesh.ARRAY_INDEX] = indices

	var array_mesh: ArrayMesh = ArrayMesh.new()
	array_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	array_mesh.surface_set_material(0, _terrain_material)

	var chunk_node: Node3D = Node3D.new()
	chunk_node.name = "TerrainChunk_%d_%d" % [cx, cz]
	chunk_node.position = Vector3(origin_x, 0.0, origin_z)

	var mesh_inst: MeshInstance3D = MeshInstance3D.new()
	mesh_inst.name = "VoxelSurfaceMesh"
	mesh_inst.mesh = array_mesh
	mesh_inst.layers |= CONTACT_DECAL_RECEIVER_LAYER
	mesh_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	chunk_node.add_child(mesh_inst)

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
		_attach_chunk_physics(rec)

	var elapsed_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	_total_chunks_built += 1
	_total_build_time_ms += elapsed_ms
	_max_chunk_build_ms = maxf(_max_chunk_build_ms, elapsed_ms)

	_chunks[str(rec["key"])] = rec
	return rec


func _attach_chunk_physics(rec: Dictionary) -> void:
	if bool(rec.get("has_physics", false)):
		return
	var chunk_node: Node3D = rec.get("node", null) as Node3D
	if chunk_node == null or not is_instance_valid(chunk_node):
		return
	var faces: PackedVector3Array = rec.get("collider_faces", PackedVector3Array()) as PackedVector3Array
	if faces.is_empty():
		return

	var body: StaticBody3D = StaticBody3D.new()
	body.name = "TerrainJoltBody"
	var col: CollisionShape3D = CollisionShape3D.new()
	col.name = "TerrainConcaveShape"
	var shape: ConcavePolygonShape3D = ConcavePolygonShape3D.new()
	shape.backface_collision = true
	shape.set_faces(faces)
	col.shape = shape
	body.add_child(col)
	chunk_node.add_child(body)

	rec["body"] = body
	rec["has_physics"] = true


func _detach_chunk_physics(rec: Dictionary) -> void:
	if not bool(rec.get("has_physics", false)):
		return
	var body_v: Variant = rec.get("body", null)
	if body_v is Node and is_instance_valid(body_v):
		var body_node: Node = body_v as Node
		if body_node.get_parent() != null:
			body_node.get_parent().remove_child(body_node)
		body_node.free()
	rec["body"] = null
	rec["has_physics"] = false


func _evict_chunk(key: String, count_stat: bool = true) -> void:
	_legacy_dirty_scatter.erase(key)
	if not _chunks.has(key):
		return
	var rec: Dictionary = _chunks[key] as Dictionary
	_detach_chunk_physics(rec)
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
# Real Catalog GLB LOD0 Pool & Crafted Botanical Foliage / Stratified Rock Scatter
# (ZERO 2-box cubes, ZERO stacked 7-sided N64 cones!)
# ------------------------------------------------------------------------------

func _path_exists_any(res_or_abs: String) -> bool:
	if res_or_abs.is_empty():
		return false
	if FileAccess.file_exists(res_or_abs):
		return true
	var abs_p: String = ProjectSettings.globalize_path(res_or_abs)
	return FileAccess.file_exists(abs_p)


func _resolve_catalog_glb_path(entry_id: String) -> String:
	var clean_id: String = entry_id.strip_edges()
	if clean_id.is_empty():
		return ""
	var candidates: Array[String] = [
		_catalog_dir.path_join("%s.glb" % clean_id),
		_catalog_dir.path_join(clean_id).path_join("model.glb"),
		"res://assets/m1_samples/%s.glb" % clean_id,
	]
	for cand: String in candidates:
		if _path_exists_any(cand):
			return cand
	return ""


## Extract LOD0 sculpted mesh & active material from a real catalog `.glb` file
## directly via runtime-safe GLTFDocument, freeing the temporary scene immediately
## with strictly 0 orphan node leaks.
func extract_catalog_lod0_mesh(glb_path: String) -> Dictionary:
	if glb_path.is_empty() or not _path_exists_any(glb_path):
		return {"ok": false, "error": "glb_not_found", "path": glb_path}

	var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(glb_path)
	if raw_bytes.is_empty():
		var abs_p: String = ProjectSettings.globalize_path(glb_path)
		if FileAccess.file_exists(abs_p):
			raw_bytes = FileAccess.get_file_as_bytes(abs_p)
	if raw_bytes.is_empty():
		return {"ok": false, "error": "glb_empty", "path": glb_path}

	var gltf_doc: GLTFDocument = GLTFDocument.new()
	var gltf_state: GLTFState = GLTFState.new()
	var base_dir: String = ProjectSettings.globalize_path(glb_path.get_base_dir())
	var err: Error = gltf_doc.append_from_buffer(raw_bytes, base_dir, gltf_state)
	if err != OK:
		return {"ok": false, "error": "gltf_parse_failed", "code": int(err), "path": glb_path}

	var root_node: Node = gltf_doc.generate_scene(gltf_state)
	if root_node == null:
		return {"ok": false, "error": "gltf_scene_null", "path": glb_path}

	var lod0_items: Array[Dictionary] = []
	var all_items: Array[Dictionary] = []
	_collect_lod0_meshes_recursive(root_node, Transform3D.IDENTITY, lod0_items, all_items)
	var chosen: Array[Dictionary] = lod0_items if not lod0_items.is_empty() else all_items

	var extracted_mesh: Mesh = null
	var extracted_mat: Material = null
	var total_verts: int = 0

	if chosen.size() == 1:
		var item: Dictionary = chosen[0]
		var src_mesh: Mesh = item["mesh"] as Mesh
		var xf: Transform3D = item["xform"] as Transform3D
		if src_mesh != null and src_mesh.get_surface_count() > 0:
			extracted_mat = _normalize_catalog_material(item.get("material", null) as Material, src_mesh, 0)
			if xf.is_equal_approx(Transform3D.IDENTITY):
				extracted_mesh = src_mesh.duplicate() as Mesh
				var arrays0: Array = src_mesh.surface_get_arrays(0)
				if arrays0.size() > Mesh.ARRAY_VERTEX and arrays0[Mesh.ARRAY_VERTEX] is PackedVector3Array:
					total_verts = (arrays0[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()
			else:
				var baked_single: Dictionary = _bake_collected_meshes_to_array_mesh(chosen)
				extracted_mesh = baked_single.get("mesh", null) as Mesh
				total_verts = int(baked_single.get("vertex_count", 0))
	elif chosen.size() > 1:
		var first_item: Dictionary = chosen[0]
		var first_mesh: Mesh = first_item["mesh"] as Mesh
		if first_mesh != null and first_mesh.get_surface_count() > 0:
			extracted_mat = _normalize_catalog_material(first_item.get("material", null) as Material, first_mesh, 0)
		var baked: Dictionary = _bake_collected_meshes_to_array_mesh(chosen)
		extracted_mesh = baked.get("mesh", null) as Mesh
		total_verts = int(baked.get("vertex_count", 0))

	root_node.free()

	if extracted_mesh == null or extracted_mesh.get_surface_count() == 0:
		return {"ok": false, "error": "no_lod0_mesh_surface", "path": glb_path}

	return {
		"ok": true,
		"path": glb_path,
		"mesh": extracted_mesh,
		"material": extracted_mat,
		"vertex_count": total_verts,
	}


func _collect_lod0_meshes_recursive(
	node: Node,
	parent_xf: Transform3D,
	lod0_out: Array[Dictionary],
	all_out: Array[Dictionary]
) -> void:
	var local_xf: Transform3D = parent_xf
	if node is Node3D:
		local_xf = parent_xf * (node as Node3D).transform
	var lower: String = node.name.to_lower()
	if lower.contains("lod1") or lower.contains("lod2") or lower.contains("collider") or lower.contains("collision"):
		return
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(0)
			var rec: Dictionary = {"mesh": mi.mesh, "xform": local_xf, "material": mat}
			all_out.append(rec)
			if lower.contains("lod0"):
				lod0_out.append(rec)
	for child: Node in node.get_children():
		_collect_lod0_meshes_recursive(child, local_xf, lod0_out, all_out)


func _normalize_catalog_material(src_mat: Material, mesh: Mesh, surf_idx: int) -> Material:
	var has_vcol: bool = false
	if mesh != null and surf_idx < mesh.get_surface_count():
		var arrays: Array = mesh.surface_get_arrays(surf_idx)
		if arrays.size() > Mesh.ARRAY_COLOR and arrays[Mesh.ARRAY_COLOR] is PackedColorArray:
			has_vcol = not (arrays[Mesh.ARRAY_COLOR] as PackedColorArray).is_empty()
	if src_mat is ShaderMaterial:
		return src_mat.duplicate() as ShaderMaterial
	if src_mat is BaseMaterial3D:
		var dup: BaseMaterial3D = (src_mat as BaseMaterial3D).duplicate() as BaseMaterial3D
		if has_vcol:
			dup.vertex_color_use_as_albedo = true
		if dup.albedo_texture != null:
			dup.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
		return dup
	var fallback_m: StandardMaterial3D = StandardMaterial3D.new()
	fallback_m.vertex_color_use_as_albedo = has_vcol
	fallback_m.roughness = 0.86
	return fallback_m


func _bake_collected_meshes_to_array_mesh(items: Array[Dictionary]) -> Dictionary:
	var out_pos: PackedVector3Array = PackedVector3Array()
	var out_nrm: PackedVector3Array = PackedVector3Array()
	var out_uv: PackedVector2Array = PackedVector2Array()
	var out_col: PackedColorArray = PackedColorArray()
	var out_idx: PackedInt32Array = PackedInt32Array()

	for item: Dictionary in items:
		var m: Mesh = item["mesh"] as Mesh
		var xf: Transform3D = item["xform"] as Transform3D
		var n_basis: Basis = xf.basis.inverse().transposed()
		for s_idx: int in range(m.get_surface_count()):
			var arr: Array = m.surface_get_arrays(s_idx)
			if arr.size() <= Mesh.ARRAY_VERTEX or not (arr[Mesh.ARRAY_VERTEX] is PackedVector3Array):
				continue
			var verts: PackedVector3Array = arr[Mesh.ARRAY_VERTEX] as PackedVector3Array
			if verts.is_empty():
				continue
			var has_n: bool = arr.size() > Mesh.ARRAY_NORMAL and arr[Mesh.ARRAY_NORMAL] is PackedVector3Array and (arr[Mesh.ARRAY_NORMAL] as PackedVector3Array).size() == verts.size()
			var has_uv: bool = arr.size() > Mesh.ARRAY_TEX_UV and arr[Mesh.ARRAY_TEX_UV] is PackedVector2Array and (arr[Mesh.ARRAY_TEX_UV] as PackedVector2Array).size() == verts.size()
			var has_c: bool = arr.size() > Mesh.ARRAY_COLOR and arr[Mesh.ARRAY_COLOR] is PackedColorArray and (arr[Mesh.ARRAY_COLOR] as PackedColorArray).size() == verts.size()
			var src_nrm: PackedVector3Array = arr[Mesh.ARRAY_NORMAL] as PackedVector3Array if has_n else PackedVector3Array()
			var src_uv: PackedVector2Array = arr[Mesh.ARRAY_TEX_UV] as PackedVector2Array if has_uv else PackedVector2Array()
			var src_col: PackedColorArray = arr[Mesh.ARRAY_COLOR] as PackedColorArray if has_c else PackedColorArray()

			var base: int = out_pos.size()
			for vi: int in range(verts.size()):
				out_pos.append(xf * verts[vi])
				var nn: Vector3 = (n_basis * src_nrm[vi]).normalized() if has_n else Vector3.UP
				out_nrm.append(nn)
				out_uv.append(src_uv[vi] if has_uv else Vector2.ZERO)
				out_col.append(src_col[vi] if has_c else Color.WHITE)

			if arr.size() > Mesh.ARRAY_INDEX and arr[Mesh.ARRAY_INDEX] is PackedInt32Array and not (arr[Mesh.ARRAY_INDEX] as PackedInt32Array).is_empty():
				var src_idx: PackedInt32Array = arr[Mesh.ARRAY_INDEX] as PackedInt32Array
				for ii: int in range(src_idx.size()):
					out_idx.append(base + src_idx[ii])
			else:
				for vi: int in range(verts.size()):
					out_idx.append(base + vi)

	if out_pos.is_empty():
		return {"mesh": null, "vertex_count": 0}

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = out_pos
	arrays[Mesh.ARRAY_NORMAL] = out_nrm
	arrays[Mesh.ARRAY_TEX_UV] = out_uv
	arrays[Mesh.ARRAY_COLOR] = out_col
	arrays[Mesh.ARRAY_INDEX] = out_idx
	var am: ArrayMesh = ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return {"mesh": am, "vertex_count": out_pos.size()}


func _try_load_catalog_pool_variants(pool_key: String) -> Array[Dictionary]:
	var pool: Array = CATALOG_SCATTER_POOLS.get(pool_key, []) as Array
	var loaded: Array[Dictionary] = []
	for id_v: Variant in pool:
		var cid: String = str(id_v)
		if _catalog_mesh_cache.has(cid):
			var cached: Dictionary = _catalog_mesh_cache[cid] as Dictionary
			if bool(cached.get("ok", false)):
				loaded.append(cached)
			continue
		var glb_path: String = _resolve_catalog_glb_path(cid)
		if glb_path.is_empty():
			continue
		var res: Dictionary = extract_catalog_lod0_mesh(glb_path)
		if bool(res.get("ok", false)):
			res["entry_id"] = cid
			_catalog_mesh_cache[cid] = res
			loaded.append(res)
		else:
			_catalog_mesh_cache[cid] = {"ok": false}
	return loaded


func _register_catalog_variants(pool_key: String, variants: Array[Dictionary], fallback_mat: Material) -> bool:
	if variants.is_empty():
		return false
	var keys: Array[String] = []
	var ids: Array[String] = []
	for i: int in range(variants.size()):
		var v: Dictionary = variants[i]
		var mkey: String = "%s__cat_%d" % [pool_key, i]
		_scatter_meshes[mkey] = v["mesh"] as Mesh
		var vmat: Material = v.get("material", null) as Material
		_scatter_materials[mkey] = vmat if vmat != null else fallback_mat
		keys.append(mkey)
		ids.append(str(v.get("entry_id", "")))
	_scatter_meshes[pool_key] = variants[0]["mesh"] as Mesh
	_scatter_materials[pool_key] = _scatter_materials[keys[0]]
	_catalog_pool_variants[pool_key] = keys
	_catalog_loaded_ids[pool_key] = ids
	_catalog_uses_direct_mesh[pool_key] = true
	return true


func _create_botanical_grass_blade_texture() -> ImageTexture:
	# Crisp 32x32 voxel-art botanical multi-blade grass tuft + wildflower tip cutout texture
	# UV.y = 1.0 (bottom row y=31) is ground root; UV.y = 0.0 (top row y=0) is swaying blade tip.
	var w: int = 32
	var h: int = 32
	var img: Image = Image.create(w, h, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.0, 0.0, 0.0, 0.0))

	var blades: Array[Dictionary] = [
		{"bx": 5.0, "tx": 2.0, "top": 8, "w_base": 2.4, "flower": false},
		{"bx": 10.0, "tx": 7.0, "top": 3, "w_base": 2.6, "flower": true, "fcol": Color(1.0, 0.92, 0.42, 1.0)},
		{"bx": 15.0, "tx": 15.5, "top": 2, "w_base": 2.8, "flower": false},
		{"bx": 20.0, "tx": 23.0, "top": 4, "w_base": 2.6, "flower": true, "fcol": Color(0.98, 0.97, 0.90, 1.0)},
		{"bx": 26.0, "tx": 29.0, "top": 9, "w_base": 2.3, "flower": false},
		{"bx": 13.0, "tx": 11.0, "top": 11, "w_base": 2.2, "flower": false},
		{"bx": 22.0, "tx": 25.0, "top": 12, "w_base": 2.1, "flower": false},
	]

	for y: int in range(h):
		var v_up: float = float(h - 1 - y) / float(h - 1) # 0 at root, 1 at top
		for x: int in range(w):
			var best_a: float = 0.0
			var best_col: Color = Color(0.0, 0.0, 0.0, 0.0)
			for bl: Dictionary in blades:
				var top_y: int = int(bl["top"])
				if y < top_y:
					continue
				var t: float = float(h - 1 - y) / float(maxi(1, h - 1 - top_y)) # 0 root .. 1 tip
				var cx: float = lerpf(float(bl["bx"]), float(bl["tx"]), t * t * 0.72 + t * 0.28)
				var half_w: float = maxf(0.55, float(bl["w_base"]) * (1.0 - t * 0.78))
				var dx: float = absf(float(x) + 0.5 - cx)
				if dx <= half_w:
					var shade: float = lerpf(0.68, 1.0, t) * (1.0 - (dx / maxf(half_w, 0.5)) * 0.14)
					best_a = 1.0
					best_col = Color(shade, minf(shade * 1.05, 1.0), shade * 0.86, 1.0)
					if bool(bl.get("flower", false)) and y <= top_y + 3 and dx <= 1.65:
						best_col = bl["fcol"] as Color
					break
			if best_a > 0.5:
				# Slight warm sunlight lift near upper tips
				var lift: float = v_up * 0.06
				img.set_pixel(x, y, Color(
					clampf(best_col.r + lift, 0.0, 1.0),
					clampf(best_col.g + lift, 0.0, 1.0),
					clampf(best_col.b + lift * 0.6, 0.0, 1.0),
					1.0
				))

	return ImageTexture.create_from_image(img)


func _create_flora_wind_material(use_grass_tex: bool, fill: float = 1.16) -> ShaderMaterial:
	if not ResourceLoader.exists(FLORA_SPRIG_WIND_SHADER_PATH):
		return null
	var f_shader: Shader = ResourceLoader.load(FLORA_SPRIG_WIND_SHADER_PATH) as Shader
	if f_shader == null:
		return null
	var sm: ShaderMaterial = ShaderMaterial.new()
	sm.shader = f_shader
	sm.set_shader_parameter("use_albedo_texture", use_grass_tex)
	if use_grass_tex and _grass_blade_tex != null:
		sm.set_shader_parameter("albedo_tex", _grass_blade_tex)
	sm.set_shader_parameter("alpha_scissor", 0.44 if use_grass_tex else 0.46)
	sm.set_shader_parameter("dome_tilt_strength", 0.0)
	sm.set_shader_parameter("sprig_arch_droop", 0.14 if use_grass_tex else 0.18)
	sm.set_shader_parameter("card_density_fill", fill)
	# Neutral bright botanical gradient so MultiMesh per-instance biome COLOR tints richly
	sm.set_shader_parameter("leaf_base_color", Color(0.56, 0.68, 0.52, 1.0))
	sm.set_shader_parameter("leaf_tip_color", Color(0.96, 1.0, 0.88, 1.0))
	sm.set_shader_parameter("vein_accent_color", Color(0.72, 0.82, 0.66, 1.0))
	sm.set_shader_parameter("subsurface_color", Color(0.58, 0.82, 0.28, 1.0))
	sm.set_shader_parameter("subsurface_strength", 0.64)
	sm.set_shader_parameter("wind_gust_strength", 0.42 if use_grass_tex else 0.28)
	sm.set_shader_parameter("flutter_amplitude_m", 0.045 if use_grass_tex else 0.032)
	sm.set_shader_parameter("sim_time", _foliage_sim_time_s)
	_foliage_wind_materials.append(sm)
	return sm


func _create_terrain_pbr_material(is_rock_scatter: bool = false) -> Material:
	if ResourceLoader.exists(TERRAIN_PBR_SHADER_PATH):
		var t_shader: Shader = ResourceLoader.load(TERRAIN_PBR_SHADER_PATH) as Shader
		if t_shader != null:
			var sm: ShaderMaterial = ShaderMaterial.new()
			sm.shader = t_shader
			sm.set_shader_parameter("is_horizon_ring", 0.0)
			sm.set_shader_parameter("voxel_grid_size_m", 0.18 if is_rock_scatter else 0.25)
			sm.set_shader_parameter("voxel_step_edge_m", 0.50 if is_rock_scatter else 1.0)
			sm.set_shader_parameter("relief_strength", 1.15 if is_rock_scatter else 1.08)
			sm.set_shader_parameter("strata_contrast", 0.98 if is_rock_scatter else 0.90)
			sm.set_shader_parameter("overhang_lip_shadow", 0.52 if is_rock_scatter else 0.76)
			sm.set_shader_parameter("turf_speckle_strength", 0.70 if is_rock_scatter else 0.92)
			sm.set_shader_parameter("snow_sparkle_strength", 0.88)
			sm.set_shader_parameter("wet_shore_height_m", 2.2)
			return sm
	var fb: StandardMaterial3D = StandardMaterial3D.new()
	fb.vertex_color_use_as_albedo = true
	fb.roughness = 0.90
	fb.metallic = 0.0
	return fb


func _ensure_shared_resources() -> void:
	if _terrain_material == null:
		_terrain_material = _create_terrain_pbr_material(false)

	if _grass_blade_tex == null:
		_grass_blade_tex = _create_botanical_grass_blade_texture()

	if not _scatter_meshes.is_empty():
		return

	_foliage_wind_materials.clear()
	_catalog_loaded_ids.clear()
	_catalog_uses_direct_mesh.clear()
	_catalog_pool_variants.clear()

	var rock_pbr_mat: Material = _create_terrain_pbr_material(true)
	var grass_wind_mat: ShaderMaterial = _create_flora_wind_material(true, 1.08)
	var shrub_wind_mat: ShaderMaterial = _create_flora_wind_material(false, 1.18)
	var canopy_wind_mat: ShaderMaterial = _create_flora_wind_material(false, 1.22)

	var bark_mat: StandardMaterial3D = StandardMaterial3D.new()
	bark_mat.vertex_color_use_as_albedo = true
	bark_mat.roughness = 0.92
	bark_mat.metallic = 0.0

	var ore_mat: StandardMaterial3D = StandardMaterial3D.new()
	ore_mat.vertex_color_use_as_albedo = true
	ore_mat.roughness = 0.30
	ore_mat.metallic = 0.56

	# 1. Boulders, outcrops, ore veins (multi-variant real catalog GLBs when baked on disk)
	if not _register_catalog_variants("boulder", _try_load_catalog_pool_variants("boulder"), rock_pbr_mat):
		_scatter_meshes["boulder"] = _create_sculpted_boulder_mesh()
		_scatter_materials["boulder"] = rock_pbr_mat
		_catalog_uses_direct_mesh["boulder"] = false

	if not _register_catalog_variants("outcrop", _try_load_catalog_pool_variants("outcrop"), rock_pbr_mat):
		_scatter_meshes["outcrop"] = _create_sculpted_outcrop_mesh()
		_scatter_materials["outcrop"] = rock_pbr_mat
		_catalog_uses_direct_mesh["outcrop"] = false

	if not _register_catalog_variants("ore_vein", _try_load_catalog_pool_variants("ore_vein"), ore_mat):
		_scatter_meshes["ore_vein"] = _create_sculpted_ore_vein_mesh()
		_scatter_materials["ore_vein"] = ore_mat
		_catalog_uses_direct_mesh["ore_vein"] = false

	# 2. Ground grass tufts & wildflowers (crisp wind-swaying botanical blades or real catalog GLBs)
	if not _register_catalog_variants("grass_tuft", _try_load_catalog_pool_variants("grass_tuft"), grass_wind_mat):
		_scatter_meshes["grass_tuft"] = _create_botanical_grass_tuft_mesh()
		_scatter_materials["grass_tuft"] = grass_wind_mat
		_catalog_uses_direct_mesh["grass_tuft"] = false

	# 3. Layered micro-voxel botanical shrubs (multi-variant real catalog GLBs when baked on disk)
	if not _register_catalog_variants("shrub", _try_load_catalog_pool_variants("shrub"), shrub_wind_mat):
		_scatter_meshes["shrub"] = _create_botanical_shrub_mesh()
		_scatter_materials["shrub"] = shrub_wind_mat
		_catalog_uses_direct_mesh["shrub"] = false

	# 4. Biome trees: multi-variant real catalog GLB pools when present, else gnarled trunks + 3D sprig canopies (ZERO stacked cones!)
	var tree_styles: Dictionary = {
		"tree_meadow": "broadleaf",
		"tree_forest": "broadleaf",
		"tree_coastal": "coastal",
		"tree_alpine": "conifer",
		"tree_canyon": "coastal",
	}
	var trunk_cache: Dictionary = {}
	var canopy_cache: Dictionary = {}
	for tkey_v: Variant in tree_styles.keys():
		var tkey: String = str(tkey_v)
		var style: String = str(tree_styles[tkey])
		if not _register_catalog_variants(tkey, _try_load_catalog_pool_variants(tkey), bark_mat):
			if not trunk_cache.has(style):
				trunk_cache[style] = _create_sculpted_tree_trunk_mesh(style)
				canopy_cache[style] = _create_botanical_tree_canopy_mesh(style)
			_scatter_meshes[tkey + "_trunk"] = trunk_cache[style] as Mesh
			_scatter_materials[tkey + "_trunk"] = bark_mat
			_scatter_meshes[tkey + "_canopy"] = canopy_cache[style] as Mesh
			_scatter_materials[tkey + "_canopy"] = canopy_wind_mat
			_catalog_uses_direct_mesh[tkey] = false


func _resolve_tree_pool_key(biome: int) -> String:
	match biome:
		BIOME_WHISPERING_FOREST:
			return "tree_forest"
		BIOME_COASTAL_BAY:
			return "tree_coastal"
		BIOME_ALPINE_SNOWPEAK, BIOME_HIGHLAND_STEPPE:
			return "tree_alpine"
		BIOME_TERRACOTTA_CANYON:
			return "tree_canyon"
		_:
			return "tree_meadow"


func _scatter_tree_canopy_color(biome: int, shade_var: float) -> Color:
	var v: float = 0.90 + shade_var * 0.22
	var base: Color
	match biome:
		BIOME_WHISPERING_FOREST:
			base = Color(0.20, 0.44, 0.22, 1.0)
		BIOME_COASTAL_BAY:
			base = Color(0.24, 0.48, 0.30, 1.0)
		BIOME_ALPINE_SNOWPEAK:
			base = Color(0.22, 0.38, 0.32, 1.0)
		BIOME_HIGHLAND_STEPPE:
			base = Color(0.32, 0.46, 0.25, 1.0)
		BIOME_TERRACOTTA_CANYON:
			base = Color(0.56, 0.54, 0.26, 1.0)
		BIOME_BASALT_GORGE, BIOME_MARSH_FEN:
			base = Color(0.22, 0.43, 0.30, 1.0)
		_:
			base = Color(0.30, 0.56, 0.24, 1.0)
	return Color(clampf(base.r * v, 0.0, 1.0), clampf(base.g * v, 0.0, 1.0), clampf(base.b * v, 0.0, 1.0), 1.0)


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
	var stride: int = cells + 2
	var cell_step: int = maxi(1, int(round(2.0 / cs)))
	var boulders: Array[Dictionary] = []
	var outcrops: Array[Dictionary] = []
	var tufts: Array[Dictionary] = []
	var shrubs: Array[Dictionary] = []
	var ores: Array[Dictionary] = []
	var tree_buckets: Dictionary = {}

	for lz: int in range(0, cells, cell_step):
		var pz: int = lz + 1
		var local_z: float = (float(lz) + 0.5) * cs
		var wz: float = origin_z + local_z
		var gz: int = int(floor(wz / 2.0))
		for lx: int in range(0, cells, cell_step):
			var px: int = lx + 1
			var local_x: float = (float(lx) + 0.5) * cs
			var wx: float = origin_x + local_x
			var gx: int = int(floor(wx / 2.0))

			var idx: int = pz * stride + px
			var y_top: float = padded_heights[idx]
			if y_top <= 0.6 or y_top >= 182.0:
				continue

			if not local_masks.is_empty() and _point_in_mask_list(wx, wz, local_masks, 2.0):
				continue

			var max_step: float = maxf(
				maxf(absf(y_top - padded_heights[idx - 1]), absf(y_top - padded_heights[idx + 1])),
				maxf(absf(y_top - padded_heights[idx - stride]), absf(y_top - padded_heights[idx + stride]))
			)
			if max_step > 1.6:
				continue

			var biome: int = int(padded_biomes[idx])
			var roll: float = _hash_2d(_seed_lo, _seed_hi, gx, gz, 131)
			var yaw: float = _hash_2d(_seed_lo, _seed_hi, gx, gz, 149) * TAU
			var sc: float = 0.80 + _hash_2d(_seed_lo, _seed_hi, gx, gz, 163) * 0.52
			var off_x: float = (_hash_2d(_seed_lo, _seed_hi, gx, gz, 173) - 0.5) * 0.9
			var off_z: float = (_hash_2d(_seed_lo, _seed_hi, gx, gz, 181) - 0.5) * 0.9
			if is_vegetation_excluded(Vector3(wx + off_x, y_top, wz + off_z), 0.5):
				continue
			var xform: Transform3D = Transform3D(
				Basis(Vector3.UP, yaw).scaled(Vector3(sc, sc, sc)),
				Vector3(local_x + off_x, y_top, local_z + off_z)
			)

			var rocky_biome: bool = (
				biome == BIOME_HIGHLAND_STEPPE
				or biome == BIOME_TERRACOTTA_CANYON
				or biome == BIOME_BASALT_GORGE
				or biome == BIOME_ALPINE_SNOWPEAK
			)
			var tree_chance: float = 0.0
			if y_top > 3.2 and y_top < 142.0 and max_step <= 1.05:
				if local_masks.is_empty() or not _point_in_mask_list(wx, wz, local_masks, 6.5):
					if biome == BIOME_WHISPERING_FOREST:
						tree_chance = 0.042
					elif biome == BIOME_WILDFLOWER_MEADOW or biome == BIOME_MARSH_FEN:
						tree_chance = 0.020
					elif biome == BIOME_COASTAL_BAY or biome == BIOME_HIGHLAND_STEPPE:
						tree_chance = 0.015
					elif biome == BIOME_TERRACOTTA_CANYON or biome == BIOME_ALPINE_SNOWPEAK:
						tree_chance = 0.009

			if roll < 0.016 and (rocky_biome or max_step >= 0.85):
				var ore_col: Color = Color(0.55, 0.64, 0.74, 1.0)
				if biome == BIOME_TERRACOTTA_CANYON:
					ore_col = Color(0.84, 0.50, 0.24, 1.0)
				elif biome == BIOME_BASALT_GORGE or biome == BIOME_COASTAL_BAY:
					ore_col = Color(0.36, 0.56, 0.62, 1.0)
				ores.append({"xform": xform, "color": ore_col})
			elif roll < 0.016 + tree_chance:
				var tkey: String = _resolve_tree_pool_key(biome)
				var t_sc: float = 0.88 + _hash_2d(_seed_lo, _seed_hi, gx, gz, 197) * 0.58
				var t_xf: Transform3D = Transform3D(
					Basis(Vector3.UP, yaw).scaled(Vector3(t_sc, t_sc * (0.94 + _hash_2d(_seed_lo, _seed_hi, gx, gz, 211) * 0.22), t_sc)),
					Vector3(local_x + off_x, y_top - 0.06, local_z + off_z)
				)
				if not tree_buckets.has(tkey):
					tree_buckets[tkey] = []
				var shade_v: float = _hash_2d(_seed_lo, _seed_hi, gx, gz, 223)
				(tree_buckets[tkey] as Array).append({
					"xform": t_xf,
					"color": _scatter_tree_canopy_color(biome, shade_v),
				})
			elif roll < 0.088:
				boulders.append({"xform": xform, "color": _scatter_rock_color(biome)})
			elif roll < 0.118:
				outcrops.append({"xform": xform, "color": _scatter_rock_color(biome).lightened(0.08)})
			elif roll < 0.155 and y_top > 2.6 and y_top < 146.0:
				shrubs.append({"xform": xform, "color": _scatter_tuft_color(biome).darkened(0.06)})
			elif roll < 0.255 and y_top > 2.6 and y_top < 156.0:
				tufts.append({"xform": xform, "color": _scatter_tuft_color(biome)})

	var total_count: int = 0
	total_count += _attach_pool_or_fallback_scatter(chunk_node, "ScatterBoulders", "boulder", boulders)
	total_count += _attach_pool_or_fallback_scatter(chunk_node, "ScatterOutcrops", "outcrop", outcrops)
	total_count += _attach_pool_or_fallback_scatter(chunk_node, "ScatterGrassTufts", "grass_tuft", tufts)
	total_count += _attach_pool_or_fallback_scatter(chunk_node, "ScatterShrubs", "shrub", shrubs)
	total_count += _attach_pool_or_fallback_scatter(chunk_node, "ScatterOreVeins", "ore_vein", ores)

	for tkey_v: Variant in tree_buckets.keys():
		var tkey: String = str(tkey_v)
		var items_raw: Array = tree_buckets[tkey] as Array
		var items: Array[Dictionary] = []
		for it_v: Variant in items_raw:
			items.append(it_v as Dictionary)
		if bool(_catalog_uses_direct_mesh.get(tkey, false)):
			total_count += _attach_pool_or_fallback_scatter(chunk_node, "Scatter_%s" % tkey, tkey, items)
		else:
			var trunk_items: Array[Dictionary] = []
			for it: Dictionary in items:
				trunk_items.append({"xform": it["xform"], "color": Color.WHITE})
			_attach_scatter_multimesh(chunk_node, "Scatter_%s_Trunks" % tkey, tkey + "_trunk", trunk_items)
			total_count += _attach_scatter_multimesh(chunk_node, "Scatter_%s_Canopies" % tkey, tkey + "_canopy", items)

	return {"total": total_count, "ore_count": ores.size()}


func _attach_pool_or_fallback_scatter(
	parent_node: Node3D,
	base_name: String,
	pool_key: String,
	items: Array[Dictionary]
) -> int:
	if items.is_empty():
		return 0
	if bool(_catalog_uses_direct_mesh.get(pool_key, false)) and _catalog_pool_variants.has(pool_key):
		var vkeys: Array = _catalog_pool_variants[pool_key] as Array
		if vkeys.size() == 1:
			return _attach_scatter_multimesh(parent_node, base_name, str(vkeys[0]), items, false)
		var buckets: Array = []
		for _bi: int in range(vkeys.size()):
			buckets.append([])
		for idx: int in range(items.size()):
			var bidx: int = idx % vkeys.size()
			(buckets[bidx] as Array).append(items[idx])
		var sum_n: int = 0
		for bi: int in range(vkeys.size()):
			var sub_raw: Array = buckets[bi] as Array
			if sub_raw.is_empty():
				continue
			var sub_items: Array[Dictionary] = []
			for s_v: Variant in sub_raw:
				sub_items.append(s_v as Dictionary)
			sum_n += _attach_scatter_multimesh(parent_node, "%s_V%d" % [base_name, bi], str(vkeys[bi]), sub_items, false)
		return sum_n
	return _attach_scatter_multimesh(parent_node, base_name, pool_key, items, true)


func _attach_scatter_multimesh(
	parent_node: Node3D,
	node_name: String,
	mesh_key: String,
	items: Array[Dictionary],
	use_instance_colors: bool = true
) -> int:
	if items.is_empty() or not _scatter_meshes.has(mesh_key):
		return 0
	var mm: MultiMesh = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = use_instance_colors
	mm.mesh = _scatter_meshes[mesh_key] as Mesh
	mm.instance_count = items.size()
	for i: int in range(items.size()):
		var item: Dictionary = items[i]
		mm.set_instance_transform(i, item["xform"] as Transform3D)
		if use_instance_colors:
			mm.set_instance_color(i, item["color"] as Color)

	var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
	mmi.name = node_name
	mmi.multimesh = mm
	if _scatter_materials.has(mesh_key) and _scatter_materials[mesh_key] != null:
		mmi.material_override = _scatter_materials[mesh_key] as Material
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF if mesh_key == "grass_tuft" else GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	parent_node.add_child(mmi)
	return items.size()


func _point_in_mask_list(wx: float, wz: float, masks: Array[Dictionary], margin: float) -> bool:
	for m: Dictionary in masks:
		if wx >= float(m["min_x"]) - margin and wx <= float(m["max_x"]) + margin and wz >= float(m["min_z"]) - margin and wz <= float(m["max_z"]) + margin:
			return true
	return false


func _scatter_rock_color(biome: int) -> Color:
	match biome:
		BIOME_TERRACOTTA_CANYON:
			return Color(0.68, 0.39, 0.24, 1.0)
		BIOME_COASTAL_BAY, BIOME_BASALT_GORGE:
			return Color(0.28, 0.31, 0.35, 1.0)
		BIOME_ALPINE_SNOWPEAK:
			return Color(0.56, 0.59, 0.63, 1.0)
		BIOME_HIGHLAND_STEPPE:
			return Color(0.49, 0.49, 0.46, 1.0)
		BIOME_MARSH_FEN:
			return Color(0.33, 0.38, 0.34, 1.0)
		_:
			return Color(0.47, 0.49, 0.44, 1.0)


func _scatter_tuft_color(biome: int) -> Color:
	match biome:
		BIOME_TERRACOTTA_CANYON:
			return Color(0.65, 0.54, 0.28, 1.0)
		BIOME_COASTAL_BAY:
			return Color(0.46, 0.55, 0.35, 1.0)
		BIOME_BASALT_GORGE:
			return Color(0.24, 0.45, 0.34, 1.0)
		BIOME_WHISPERING_FOREST:
			return Color(0.20, 0.43, 0.24, 1.0)
		BIOME_HIGHLAND_STEPPE:
			return Color(0.52, 0.55, 0.30, 1.0)
		BIOME_MARSH_FEN:
			return Color(0.25, 0.47, 0.33, 1.0)
		BIOME_ALPINE_SNOWPEAK:
			return Color(0.55, 0.61, 0.58, 1.0)
		_:
			return Color(0.34, 0.62, 0.27, 1.0)


func _make_geo_builder() -> Dictionary:
	return {"pos": [], "nrm": [], "uv": [], "col": [], "idx": []}


func _finalize_geo_builder(b: Dictionary) -> ArrayMesh:
	var pos_arr: Array = b["pos"] as Array
	if pos_arr.is_empty():
		return ArrayMesh.new()
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array(pos_arr)
	arrays[Mesh.ARRAY_NORMAL] = PackedVector3Array(b["nrm"] as Array)
	arrays[Mesh.ARRAY_TEX_UV] = PackedVector2Array(b["uv"] as Array)
	arrays[Mesh.ARRAY_COLOR] = PackedColorArray(b["col"] as Array)
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array(b["idx"] as Array)
	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _push_geo_tri(b: Dictionary, a: Vector3, c: Vector3, d: Vector3, color: Color, ua: Vector2 = Vector2.ZERO, uc: Vector2 = Vector2(1.0, 0.0), ud: Vector2 = Vector2(1.0, 1.0), explicit_n: Vector3 = Vector3.ZERO) -> void:
	var n: Vector3 = explicit_n if explicit_n.length_squared() > 1e-6 else (d - a).cross(c - a)
	if n.length_squared() < 1e-10:
		return
	n = n.normalized()
	var pos: Array = b["pos"] as Array
	var nrm: Array = b["nrm"] as Array
	var uv: Array = b["uv"] as Array
	var col: Array = b["col"] as Array
	var idx: Array = b["idx"] as Array
	var base: int = pos.size()
	pos.append(a)
	pos.append(c)
	pos.append(d)
	nrm.append(n)
	nrm.append(n)
	nrm.append(n)
	uv.append(ua)
	uv.append(uc)
	uv.append(ud)
	col.append(color)
	col.append(color)
	col.append(color)
	idx.append(base)
	idx.append(base + 1)
	idx.append(base + 2)


func _push_geo_quad(b: Dictionary, v0: Vector3, v1: Vector3, v2: Vector3, v3: Vector3, color: Color, u0: Vector2 = Vector2(0.0, 1.0), u1: Vector2 = Vector2(1.0, 1.0), u2: Vector2 = Vector2(1.0, 0.0), u3: Vector2 = Vector2(0.0, 0.0), explicit_n: Vector3 = Vector3.ZERO) -> void:
	_push_geo_tri(b, v0, v1, v2, color, u0, u1, u2, explicit_n)
	_push_geo_tri(b, v0, v2, v3, color, u0, u2, u3, explicit_n)


func _push_chamfered_rock_tier(
	b: Dictionary,
	center: Vector3,
	rx: float,
	rz: float,
	height: float,
	sides: int,
	yaw: float,
	taper: float,
	col_side: Color,
	col_top: Color
) -> void:
	var n_s: int = maxi(5, sides)
	var bot_pts: Array[Vector3] = []
	var mid_pts: Array[Vector3] = []
	var top_pts: Array[Vector3] = []
	for i: int in range(n_s):
		var ang: float = yaw + (float(i) / float(n_s)) * TAU
		var asym: float = 0.84 + 0.28 * sin(ang * 2.0 + yaw * 1.7)
		var ca: float = cos(ang) * asym
		var sa: float = sin(ang) * asym
		bot_pts.append(center + Vector3(ca * rx, 0.0, sa * rz))
		mid_pts.append(center + Vector3(ca * rx * 0.94, height * 0.72, sa * rz * 0.94))
		top_pts.append(center + Vector3(ca * rx * taper, height, sa * rz * taper))
	var cap_c: Vector3 = center + Vector3(0.0, height * 1.04, 0.0)
	for i: int in range(n_s):
		var ni: int = (i + 1) % n_s
		var shade: float = 0.84 + 0.16 * cos(float(i) * 1.2 + yaw)
		var c_low: Color = col_side * Color(shade * 0.88, shade * 0.88, shade * 0.88, 1.0)
		var c_bev: Color = col_side.lerp(col_top, 0.55) * Color(shade, shade, shade, 1.0)
		_push_geo_quad(b, bot_pts[i], bot_pts[ni], mid_pts[ni], mid_pts[i], c_low)
		_push_geo_quad(b, mid_pts[i], mid_pts[ni], top_pts[ni], top_pts[i], c_bev)
		_push_geo_tri(b, cap_c, top_pts[i], top_pts[ni], col_top)


func _create_sculpted_boulder_mesh() -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	var side_c: Color = Color(0.84, 0.84, 0.82, 1.0)
	var top_c: Color = Color(0.98, 0.98, 0.96, 1.0)
	_push_chamfered_rock_tier(b, Vector3(0.0, -0.06, 0.0), 0.74, 0.62, 0.54, 7, 0.25, 0.68, side_c, top_c)
	_push_chamfered_rock_tier(b, Vector3(0.14, 0.36, -0.06), 0.44, 0.38, 0.34, 6, 0.90, 0.52, side_c * 0.96, top_c)
	_push_chamfered_rock_tier(b, Vector3(-0.46, -0.04, 0.26), 0.36, 0.32, 0.32, 6, 1.55, 0.58, side_c * 0.90, top_c * 0.96)
	return _finalize_geo_builder(b)


func _create_sculpted_outcrop_mesh() -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	var side_c: Color = Color(0.82, 0.82, 0.80, 1.0)
	var top_c: Color = Color(0.96, 0.97, 0.94, 1.0)
	# Three stepped stratified geological ledges (zero boxy cubes)
	_push_chamfered_rock_tier(b, Vector3(0.0, -0.08, 0.0), 1.08, 0.74, 0.30, 8, 0.15, 0.86, side_c, top_c)
	_push_chamfered_rock_tier(b, Vector3(-0.18, 0.20, 0.06), 0.74, 0.52, 0.28, 7, 0.45, 0.82, side_c * 0.94, top_c)
	_push_chamfered_rock_tier(b, Vector3(-0.28, 0.44, 0.02), 0.42, 0.34, 0.22, 6, 0.80, 0.74, side_c * 0.90, top_c)
	return _finalize_geo_builder(b)


func _push_angled_crystal_spire(
	b: Dictionary,
	base_pos: Vector3,
	axis_dir: Vector3,
	radius: float,
	length_m: float,
	col_base: Color,
	col_tip: Color
) -> void:
	var up_n: Vector3 = axis_dir.normalized()
	var ref: Vector3 = Vector3.RIGHT if absf(up_n.y) > 0.9 else Vector3.UP
	var right_n: Vector3 = ref.cross(up_n).normalized()
	var fwd_n: Vector3 = up_n.cross(right_n).normalized()
	var ring_bot: Array[Vector3] = []
	var ring_shoulder: Array[Vector3] = []
	for i: int in range(6):
		var ang: float = (float(i) / 6.0) * TAU
		var radial: Vector3 = right_n * cos(ang) + fwd_n * sin(ang)
		ring_bot.append(base_pos + radial * radius)
		ring_shoulder.append(base_pos + up_n * (length_m * 0.74) + radial * (radius * 0.86))
	var tip_pt: Vector3 = base_pos + up_n * length_m
	for i: int in range(6):
		var ni: int = (i + 1) % 6
		var shade: float = 0.88 + 0.12 * cos(float(i) * 1.05)
		var c_body: Color = col_base.lerp(col_tip, 0.45) * Color(shade, shade, shade, 1.0)
		_push_geo_quad(b, ring_bot[ni], ring_bot[i], ring_shoulder[i], ring_shoulder[ni], c_body)
		_push_geo_tri(b, ring_shoulder[ni], ring_shoulder[i], tip_pt, col_tip)


func _create_sculpted_ore_vein_mesh() -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	var host: Color = Color(0.42, 0.44, 0.48, 1.0)
	var host_top: Color = Color(0.54, 0.56, 0.60, 1.0)
	var cry_base: Color = Color(0.84, 0.90, 0.96, 1.0)
	var cry_tip: Color = Color(1.0, 1.0, 1.0, 1.0)
	_push_chamfered_rock_tier(b, Vector3(0.0, -0.06, 0.0), 0.62, 0.54, 0.38, 7, 0.2, 0.76, host, host_top)
	_push_angled_crystal_spire(b, Vector3(0.05, 0.26, 0.02), Vector3(0.14, 1.0, 0.08), 0.16, 0.76, cry_base, cry_tip)
	_push_angled_crystal_spire(b, Vector3(-0.20, 0.22, -0.08), Vector3(-0.34, 0.92, -0.18), 0.13, 0.56, cry_base, cry_tip)
	_push_angled_crystal_spire(b, Vector3(0.22, 0.18, -0.16), Vector3(0.42, 0.84, -0.26), 0.11, 0.48, cry_base, cry_tip)
	_push_angled_crystal_spire(b, Vector3(-0.08, 0.18, 0.20), Vector3(-0.18, 0.88, 0.36), 0.10, 0.42, cry_base, cry_tip)
	return _finalize_geo_builder(b)


func _push_botanical_sprig_card(
	b: Dictionary,
	anchor: Vector3,
	out_dir: Vector3,
	width_m: float,
	height_m: float,
	roll_rad: float,
	color: Color,
	dome_normal: Vector3
) -> void:
	var up_n: Vector3 = out_dir.normalized()
	var ref: Vector3 = Vector3.RIGHT if absf(up_n.y) > 0.92 else Vector3.UP
	var right_0: Vector3 = ref.cross(up_n).normalized()
	var fwd_0: Vector3 = up_n.cross(right_0).normalized()
	var cr: float = cos(roll_rad)
	var sr: float = sin(roll_rad)
	var right_n: Vector3 = (right_0 * cr + fwd_0 * sr).normalized()
	var hw: float = width_m * 0.5

	# UV.y = 1.0 pinned at card base (anchor); UV.y = 0.0 at outward swaying tip
	var v0: Vector3 = anchor - right_n * hw
	var v1: Vector3 = anchor + right_n * hw
	var v2: Vector3 = anchor + up_n * height_m + right_n * hw
	var v3: Vector3 = anchor + up_n * height_m - right_n * hw
	var n_out: Vector3 = dome_normal.normalized() if dome_normal.length_squared() > 1e-6 else up_n
	_push_geo_quad(b, v0, v1, v2, v3, color, Vector2(0.0, 1.0), Vector2(1.0, 1.0), Vector2(1.0, 0.0), Vector2(0.0, 0.0), n_out)


func _create_botanical_grass_tuft_mesh() -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	# 3 inner crossed botanical blade planes + 3 outer splayed wind-catching blade fans
	for i: int in range(3):
		var ang: float = (float(i) / 3.0) * PI + 0.18
		var lean: Vector3 = Vector3(cos(ang) * 0.16, 1.0, sin(ang) * 0.16).normalized()
		var dome_n: Vector3 = Vector3(cos(ang) * 0.35, 0.94, sin(ang) * 0.35).normalized()
		_push_botanical_sprig_card(b, Vector3(0.0, -0.02, 0.0), lean, 0.68, 0.56, ang, Color(0.98, 1.0, 0.96, 1.0), dome_n)

	for j: int in range(3):
		var ang2: float = (float(j) / 3.0) * TAU + 0.52
		var off: Vector3 = Vector3(cos(ang2) * 0.16, -0.02, sin(ang2) * 0.16)
		var out_lean: Vector3 = Vector3(cos(ang2) * 0.46, 0.88, sin(ang2) * 0.46).normalized()
		var dome_n2: Vector3 = Vector3(cos(ang2) * 0.52, 0.85, sin(ang2) * 0.52).normalized()
		_push_botanical_sprig_card(b, off, out_lean, 0.54, 0.44, ang2 + 1.57, Color(0.90, 0.96, 0.88, 1.0), dome_n2)

	return _finalize_geo_builder(b)


func _create_botanical_shrub_mesh() -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	var center: Vector3 = Vector3(0.0, 0.38, 0.0)
	# Layered 3D hemispherical dome of 14 outward-angled crossed leaf-sprig cards
	var rings: Array[Dictionary] = [
		{"count": 6, "y": 0.14, "r": 0.22, "elev": 0.38, "w": 0.64, "h": 0.66, "shade": 0.84},
		{"count": 5, "y": 0.34, "r": 0.18, "elev": 0.68, "w": 0.60, "h": 0.62, "shade": 0.95},
		{"count": 3, "y": 0.52, "r": 0.08, "elev": 0.92, "w": 0.54, "h": 0.54, "shade": 1.0},
	]
	for ri: int in range(rings.size()):
		var rdef: Dictionary = rings[ri]
		var cnt: int = int(rdef["count"])
		var sh: float = float(rdef["shade"])
		var col: Color = Color(sh, minf(sh * 1.02, 1.0), sh * 0.96, 1.0)
		for i: int in range(cnt):
			var ang: float = (float(i) / float(cnt)) * TAU + float(ri) * 0.65
			var anchor: Vector3 = Vector3(cos(ang) * float(rdef["r"]), float(rdef["y"]), sin(ang) * float(rdef["r"]))
			var out_d: Vector3 = Vector3(cos(ang) * (1.0 - float(rdef["elev"]) * 0.55), float(rdef["elev"]), sin(ang) * (1.0 - float(rdef["elev"]) * 0.55)).normalized()
			var dome_n: Vector3 = ((anchor + out_d * 0.45) - center + Vector3(0.0, 0.25, 0.0)).normalized()
			_push_botanical_sprig_card(b, anchor, out_d, float(rdef["w"]), float(rdef["h"]), ang * 0.7 + 0.4, col, dome_n)
	return _finalize_geo_builder(b)


func _push_tapered_branch(
	b: Dictionary,
	p0: Vector3,
	p1: Vector3,
	r0: float,
	r1: float,
	sides: int,
	col0: Color,
	col1: Color
) -> void:
	var seg: Vector3 = p1 - p0
	if seg.length_squared() < 1e-6:
		return
	var up_n: Vector3 = seg.normalized()
	var ref: Vector3 = Vector3.RIGHT if absf(up_n.y) > 0.9 else Vector3.UP
	var right_n: Vector3 = ref.cross(up_n).normalized()
	var fwd_n: Vector3 = up_n.cross(right_n).normalized()
	var n_s: int = maxi(5, sides)
	var bot: Array[Vector3] = []
	var top: Array[Vector3] = []
	for i: int in range(n_s):
		var ang: float = (float(i) / float(n_s)) * TAU
		var rad: Vector3 = right_n * cos(ang) + fwd_n * sin(ang)
		bot.append(p0 + rad * r0)
		top.append(p1 + rad * r1)
	for i: int in range(n_s):
		var ni: int = (i + 1) % n_s
		var sh: float = 0.84 + 0.16 * cos(float(i) * 1.15)
		var c: Color = col0.lerp(col1, 0.5) * Color(sh, sh, sh, 1.0)
		_push_geo_quad(b, bot[ni], bot[i], top[i], top[ni], c)


func _create_sculpted_tree_trunk_mesh(style: String) -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	var bark_dark: Color = Color(0.28, 0.20, 0.14, 1.0)
	var bark_mid: Color = Color(0.38, 0.28, 0.20, 1.0)
	var bark_hi: Color = Color(0.46, 0.36, 0.26, 1.0)
	if style == "conifer":
		bark_dark = Color(0.24, 0.18, 0.14, 1.0)
		bark_mid = Color(0.34, 0.25, 0.19, 1.0)

	# Root buttress flare (4 splayed roots seating solidly into stepped terrain)
	for i: int in range(4):
		var ang: float = (float(i) / 4.0) * TAU + 0.35
		var root_foot: Vector3 = Vector3(cos(ang) * 0.58, -0.18, sin(ang) * 0.58)
		_push_tapered_branch(b, root_foot, Vector3(cos(ang) * 0.14, 0.72, sin(ang) * 0.14), 0.18, 0.12, 5, bark_dark, bark_mid)

	if style == "conifer":
		# Tall gently curving alpine conifer bole + radiating tiered bough struts
		_push_tapered_branch(b, Vector3(0.0, -0.12, 0.0), Vector3(0.08, 2.2, -0.05), 0.30, 0.21, 7, bark_dark, bark_mid)
		_push_tapered_branch(b, Vector3(0.08, 2.15, -0.05), Vector3(-0.04, 4.6, 0.06), 0.21, 0.11, 6, bark_mid, bark_hi)
		_push_tapered_branch(b, Vector3(-0.04, 4.55, 0.06), Vector3(0.0, 6.2, 0.0), 0.11, 0.04, 5, bark_mid, bark_hi)
		for tier: int in range(3):
			var ty: float = 2.0 + float(tier) * 1.25
			var reach: float = 1.45 - float(tier) * 0.32
			for bi: int in range(4):
				var bang: float = float(bi) * (TAU / 4.0) + float(tier) * 0.78
				_push_tapered_branch(b, Vector3(0.0, ty, 0.0), Vector3(cos(bang) * reach, ty - 0.18, sin(bang) * reach), 0.09, 0.035, 4, bark_mid, bark_hi)
	elif style == "coastal":
		# Wind-sculpted leaning coastal pine trunk + asymmetric spreading sea-breeze crown limbs
		_push_tapered_branch(b, Vector3(0.0, -0.12, 0.0), Vector3(0.45, 1.85, -0.18), 0.32, 0.22, 7, bark_dark, bark_mid)
		_push_tapered_branch(b, Vector3(0.45, 1.80, -0.18), Vector3(0.95, 3.65, -0.25), 0.22, 0.13, 6, bark_mid, bark_hi)
		_push_tapered_branch(b, Vector3(0.65, 2.60, -0.20), Vector3(-0.45, 3.45, 0.55), 0.15, 0.06, 5, bark_mid, bark_hi)
		_push_tapered_branch(b, Vector3(0.85, 3.35, -0.24), Vector3(1.85, 4.05, -0.60), 0.13, 0.05, 5, bark_mid, bark_hi)
		_push_tapered_branch(b, Vector3(0.82, 3.40, -0.22), Vector3(0.60, 4.45, 0.75), 0.12, 0.05, 5, bark_mid, bark_hi)
	else:
		# Broadleaf oak / birch gnarled trunk splitting into 4 spreading boughs
		_push_tapered_branch(b, Vector3(0.0, -0.12, 0.0), Vector3(0.10, 1.55, -0.06), 0.36, 0.26, 7, bark_dark, bark_mid)
		_push_tapered_branch(b, Vector3(0.10, 1.50, -0.06), Vector3(-0.06, 2.95, 0.08), 0.26, 0.18, 7, bark_mid, bark_hi)
		var boughs: Array[Vector3] = [
			Vector3(1.38, 4.15, 0.42),
			Vector3(-1.28, 4.30, 0.56),
			Vector3(0.32, 4.50, -1.32),
			Vector3(-0.55, 4.65, -0.82),
		]
		for tip: Vector3 in boughs:
			_push_tapered_branch(b, Vector3(-0.04, 2.75, 0.06), tip, 0.15, 0.06, 5, bark_mid, bark_hi)

	return _finalize_geo_builder(b)


func _create_botanical_tree_canopy_mesh(style: String) -> ArrayMesh:
	# Multi-lobe outward-tilted 3D crossed botanical leaf-sprig dome clusters (ZERO stacked cones!)
	var b: Dictionary = _make_geo_builder()
	var lobes: Array[Dictionary] = []
	if style == "conifer":
		lobes = [
			{"c": Vector3(0.0, 2.25, 0.0), "rx": 1.75, "ry": 0.65, "count": 10, "w": 1.35, "h": 1.25, "sh": 0.80},
			{"c": Vector3(0.06, 3.45, -0.04), "rx": 1.35, "ry": 0.62, "count": 9, "w": 1.22, "h": 1.15, "sh": 0.88},
			{"c": Vector3(-0.04, 4.65, 0.05), "rx": 0.92, "ry": 0.58, "count": 7, "w": 1.05, "h": 1.02, "sh": 0.95},
			{"c": Vector3(0.0, 5.75, 0.0), "rx": 0.45, "ry": 0.55, "count": 5, "w": 0.82, "h": 0.92, "sh": 1.00},
		]
	elif style == "coastal":
		lobes = [
			{"c": Vector3(1.55, 4.15, -0.52), "rx": 1.45, "ry": 0.72, "count": 10, "w": 1.32, "h": 1.22, "sh": 0.94},
			{"c": Vector3(-0.35, 3.60, 0.52), "rx": 1.22, "ry": 0.65, "count": 8, "w": 1.18, "h": 1.12, "sh": 0.86},
			{"c": Vector3(0.68, 4.55, 0.55), "rx": 1.28, "ry": 0.68, "count": 9, "w": 1.24, "h": 1.16, "sh": 0.98},
			{"c": Vector3(0.72, 5.15, -0.10), "rx": 0.95, "ry": 0.58, "count": 6, "w": 1.10, "h": 1.02, "sh": 1.00},
		]
	else:
		lobes = [
			{"c": Vector3(1.22, 4.10, 0.38), "rx": 1.35, "ry": 0.95, "count": 9, "w": 1.36, "h": 1.30, "sh": 0.88},
			{"c": Vector3(-1.15, 4.25, 0.48), "rx": 1.32, "ry": 0.92, "count": 9, "w": 1.34, "h": 1.28, "sh": 0.86},
			{"c": Vector3(0.28, 4.45, -1.18), "rx": 1.30, "ry": 0.92, "count": 8, "w": 1.30, "h": 1.24, "sh": 0.92},
			{"c": Vector3(-0.18, 5.15, -0.12), "rx": 1.48, "ry": 0.95, "count": 10, "w": 1.42, "h": 1.34, "sh": 1.00},
		]

	var crown_center: Vector3 = Vector3(0.0, 3.8, 0.0)
	for li: int in range(lobes.size()):
		var lobe: Dictionary = lobes[li]
		var lc: Vector3 = lobe["c"] as Vector3
		var rx: float = float(lobe["rx"])
		var ry: float = float(lobe["ry"])
		var cnt: int = int(lobe["count"])
		var cw: float = float(lobe["w"])
		var ch: float = float(lobe["h"])
		var sh: float = float(lobe["sh"])
		for i: int in range(cnt):
			var ang: float = (float(i) / float(cnt)) * TAU + float(li) * 0.73
			var pitch_t: float = 0.25 + 0.55 * fmod(float(i) * 0.618 + float(li) * 0.29, 1.0)
			var dir_rad: Vector3 = Vector3(cos(ang) * (1.0 - pitch_t * 0.45), pitch_t, sin(ang) * (1.0 - pitch_t * 0.45)).normalized()
			var anchor: Vector3 = lc + Vector3(cos(ang) * rx * 0.48, (pitch_t - 0.42) * ry * 0.65, sin(ang) * rx * 0.48)
			var dome_n: Vector3 = (anchor + dir_rad * 0.6 - crown_center + Vector3(0.0, 0.35, 0.0)).normalized()
			var c_shade: float = clampf(sh * (0.88 + 0.16 * pitch_t), 0.0, 1.0)
			var col: Color = Color(c_shade, minf(c_shade * 1.03, 1.0), c_shade * 0.95, 1.0)
			_push_botanical_sprig_card(b, anchor, dir_rad, cw, ch, ang + 0.55, col, dome_n)

	return _finalize_geo_builder(b)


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
# Exact Deterministic GDScript Multi-Noise Spline Fallback (parity with Rust)
# ------------------------------------------------------------------------------

const _CONTINENT_SPLINE: Array = [
	[-1.00, -26.0, 14.0],
	[-0.58, -13.0, 28.0],
	[-0.24, -2.0, 30.0],
	[-0.08, 4.5, 48.0],
	[0.06, 14.0, 82.0],
	[0.24, 36.0, 120.0],
	[0.46, 80.0, 210.0],
	[0.68, 142.0, 240.0],
	[0.88, 190.0, 190.0],
	[1.00, 214.0, 110.0],
]

const _EROSION_SPLINE: Array = [
	[-1.00, 1.85, -0.45],
	[-0.48, 1.48, -0.88],
	[0.00, 1.00, -0.96],
	[0.45, 0.52, -0.78],
	[1.00, 0.24, -0.25],
]

const _PV_SPLINE: Array = [
	[-1.00, -26.0, 20.0],
	[-0.76, -17.0, 54.0],
	[-0.48, -4.0, 36.0],
	[0.00, 4.0, 16.0],
	[0.52, 20.0, 46.0],
	[1.00, 44.0, 52.0],
]


func _eval_spline(nodes: Array, x: float) -> float:
	var n: int = nodes.size()
	if n == 0:
		return 0.0
	if x <= float(nodes[0][0]):
		return float(nodes[0][1])
	if x >= float(nodes[n - 1][0]):
		return float(nodes[n - 1][1])
	for i: int in range(n - 1):
		var a: Array = nodes[i] as Array
		var b: Array = nodes[i + 1] as Array
		if x <= float(b[0]):
			var dx: float = float(b[0]) - float(a[0])
			var t: float = (x - float(a[0])) / dx
			var t2: float = t * t
			var t3: float = t2 * t
			var h00: float = 2.0 * t3 - 3.0 * t2 + 1.0
			var h10: float = t3 - 2.0 * t2 + t
			var h01: float = -2.0 * t3 + 3.0 * t2
			var h11: float = t3 - t2
			return h00 * float(a[1]) + h10 * dx * float(a[2]) + h01 * float(b[1]) + h11 * dx * float(b[2])
	return float(nodes[n - 1][1])


func _hash_2d(s_lo: int, s_hi: int, gx: int, gz: int, salt: int) -> float:
	var h: int = ((gx & 0xFFFFFFFF) ^ ((s_lo + salt) & 0xFFFFFFFF)) & 0xFFFFFFFF
	h = ((h ^ (h >> 16)) * 0x27d4eb2d) & 0xFFFFFFFF
	h = (h ^ ((gz + s_hi) & 0xFFFFFFFF)) & 0xFFFFFFFF
	h = ((h ^ (h >> 15)) * 0x165667b1) & 0xFFFFFFFF
	h = (h ^ ((salt * 0x326139a5) & 0xFFFFFFFF)) & 0xFFFFFFFF
	h = ((h ^ (h >> 16)) * 0x27d4eb2d) & 0xFFFFFFFF
	h = (h ^ (h >> 13)) & 0xFFFFFFFF
	return float(h & 0x00FFFFFF) / 16777216.0


func _smootherstep(edge0: float, edge1: float, x: float) -> float:
	if absf(edge1 - edge0) <= 1e-9:
		return 1.0 if x >= edge1 else 0.0
	var t: float = clampf((x - edge0) / (edge1 - edge0), 0.0, 1.0)
	return t * t * t * (t * (t * 6.0 - 15.0) + 10.0)


func _vnoise_2d(wx: float, wz: float, scale: float, salt: int) -> float:
	var sx: float = wx / scale
	var sz: float = wz / scale
	var fx: float = floor(sx)
	var fz: float = floor(sz)
	var gx0: int = int(fx)
	var gz0: int = int(fz)
	var gx1: int = gx0 + 1
	var gz1: int = gz0 + 1
	var tx: float = sx - fx
	var tz: float = sz - fz
	var ux: float = tx * tx * tx * (tx * (tx * 6.0 - 15.0) + 10.0)
	var uz: float = tz * tz * tz * (tz * (tz * 6.0 - 15.0) + 10.0)
	var v00: float = _hash_2d(_seed_lo, _seed_hi, gx0, gz0, salt)
	var v10: float = _hash_2d(_seed_lo, _seed_hi, gx1, gz0, salt)
	var v01: float = _hash_2d(_seed_lo, _seed_hi, gx0, gz1, salt)
	var v11: float = _hash_2d(_seed_lo, _seed_hi, gx1, gz1, salt)
	var nx0: float = v00 + (v10 - v00) * ux
	var nx1: float = v01 + (v11 - v01) * ux
	return nx0 + (nx1 - nx0) * uz


func _fbm_2d(wx: float, wz: float, base_scale: float, octaves: int, salt: int) -> float:
	var total: float = 0.0
	var amp: float = 1.0
	var norm: float = 0.0
	var scale: float = base_scale
	for oct: int in range(octaves):
		total += _vnoise_2d(wx, wz, scale, salt + oct * 17) * amp
		norm += amp
		amp *= 0.5
		scale *= 0.5
	return total / norm if norm > 0.0 else 0.5


func _evaluate_procedural_terrain_fallback(wx: float, wz: float) -> Dictionary:
	var warp_x: float = (_fbm_2d(wx + 137.0, wz - 89.0, 420.0, 2, 101) - 0.5) * 140.0
	var warp_z: float = (_fbm_2d(wx - 211.0, wz + 173.0, 420.0, 2, 113) - 0.5) * 140.0
	var qwx: float = wx + warp_x
	var qwz: float = wz + warp_z

	var c: float = clampf((_fbm_2d(qwx, qwz, 1080.0, 4, 11) - 0.5) * 3.1, -1.0, 1.0)
	var e: float = clampf((_fbm_2d(qwx * 0.92, qwz * 0.92, 640.0, 3, 29) - 0.5) * 3.1, -1.0, 1.0)
	var w_raw: float = clampf((_fbm_2d(qwx, qwz, 430.0, 4, 47) - 0.5) * 3.2, -1.0, 1.0)
	var pv: float = clampf(1.0 - absf(3.0 * absf(w_raw) - 2.0), -1.0, 1.0)
	var t: float = clampf((_fbm_2d(wx, wz, 880.0, 3, 79) - 0.5) * 3.1, -1.0, 1.0)
	var h_hum: float = clampf((_fbm_2d(wx, wz, 790.0, 3, 97) - 0.5) * 3.1, -1.0, 1.0)
	var detail: float = (_fbm_2d(wx, wz, 42.0, 3, 61) - 0.5) * 2.0

	var bay_x_span: float = 1100.0 + (maxf(wz, -220.0) + 220.0) * 0.95
	var bay_x_w: float = 1.0 - _smootherstep(bay_x_span * 0.65, bay_x_span * 1.25, absf(wx))
	var bay_z_w: float = _smootherstep(-260.0, 60.0, wz)
	var south_sea_w: float = bay_x_w * bay_z_w
	if south_sea_w > 0.001:
		var target_c: float = -0.50 - _smootherstep(120.0, 1800.0, wz) * 0.28 + detail * 0.04
		c = c * (1.0 - south_sea_w * 0.90) + target_c * (south_sea_w * 0.90)
		e = e * (1.0 - south_sea_w * 0.45) + 0.35 * (south_sea_w * 0.45)
		h_hum = clampf(h_hum + south_sea_w * 0.35, -1.0, 1.0)

	var flank_west: float = (1.0 - _smootherstep(110.0, 380.0, absf(wx + 940.0))) * (1.0 - _smootherstep(110.0, 340.0, absf(wz + 190.0)))
	var flank_east: float = (1.0 - _smootherstep(110.0, 380.0, absf(wx - 900.0))) * (1.0 - _smootherstep(110.0, 340.0, absf(wz + 210.0)))
	var headland_w: float = maxf(flank_west, flank_east)
	if headland_w > 0.001:
		c = c * (1.0 - headland_w * 0.72) + 0.14 * (headland_w * 0.72)
		e = e * (1.0 - headland_w * 0.75) + (-0.62) * (headland_w * 0.75)
		pv = pv * (1.0 - headland_w * 0.55) + 0.52 * (headland_w * 0.55)

	var cap_x_env: float = 1.0 - _smootherstep(620.0, 1280.0, absf(wx - 120.0))
	var cap_z_env: float = _smootherstep(-1680.0, -1240.0, wz) * (1.0 - _smootherstep(-260.0, -40.0, wz))
	var amphitheater_w: float = cap_x_env * cap_z_env
	if amphitheater_w > 0.001:
		var climb_t: float = clampf((-240.0 - wz) / 1080.0, 0.0, 1.0)
		var climb_smooth: float = climb_t * climb_t * (3.0 - 2.0 * climb_t)
		var target_c2: float = -0.02 + climb_smooth * 0.72
		var blend_c: float = amphitheater_w * 0.76
		c = c * (1.0 - blend_c) + target_c2 * blend_c
		e = e * (1.0 - amphitheater_w * 0.35) + 0.12 * (amphitheater_w * 0.35)

	var dx_massif: float = (wx - 340.0) / 720.0
	var dz_massif: float = (wz + 1680.0) / 380.0
	var massif_w: float = 1.0 - _smootherstep(0.25, 1.35, sqrt(dx_massif * dx_massif + dz_massif * dz_massif))
	if massif_w > 0.001:
		var m_c: float = 0.86 + detail * 0.08
		c = maxf(c, c * (1.0 - massif_w * 0.88) + m_c * (massif_w * 0.88))
		e = e * (1.0 - massif_w * 0.65) + (-0.58) * (massif_w * 0.65)
		pv = pv * (1.0 - massif_w * 0.55) + (0.48 + detail * 0.25) * (massif_w * 0.55)
		t = clampf(t - massif_w * 0.55, -1.0, 1.0)

	var far_range_z: float = 1.0 - _smootherstep(180.0, 1150.0, absf(wz + 2750.0 + sin(wx * 0.0011) * 340.0))
	var far_range_x: float = 1.0 - _smootherstep(1900.0, 4200.0, absf(wx - 220.0))
	var far_range_w: float = far_range_z * far_range_x
	if far_range_w > 0.001:
		var ridge_c: float = 0.72 + pv * 0.22
		c = maxf(c, c * (1.0 - far_range_w * 0.65) + ridge_c * (far_range_w * 0.65))
		e = e * (1.0 - far_range_w * 0.45) + (-0.42) * (far_range_w * 0.45)

	var dw_x: float = (wx + 740.0) / 260.0
	var dw_z: float = (wz + 620.0) / 240.0
	var wilds_gate_w: float = 1.0 - _smootherstep(0.32, 1.20, sqrt(dw_x * dw_x + dw_z * dw_z))
	if wilds_gate_w > 0.001:
		c = c * (1.0 - wilds_gate_w * 0.62) + 0.22 * (wilds_gate_w * 0.62)
		e = e * (1.0 - wilds_gate_w * 0.50) + 0.28 * (wilds_gate_w * 0.50)
		t = t * (1.0 - wilds_gate_w * 0.45) + 0.05 * (wilds_gate_w * 0.45)
		h_hum = h_hum * (1.0 - wilds_gate_w * 0.45) + 0.08 * (wilds_gate_w * 0.45)

	var gorge_active_z: float = (1.0 - _smootherstep(-310.0, -160.0, wz)) * _smootherstep(-1560.0, -1240.0, wz)
	var gorge_center_x: float = -327.0 + (wz + 520.0) * 0.35 + sin(wz * 0.0082) * 42.0
	var dist_cap_gorge: float = absf(wx - gorge_center_x)
	var cap_gorge_channel: float = (1.0 - _smootherstep(18.0, 56.0, dist_cap_gorge)) * gorge_active_z
	var cap_gorge_wall: float = (_smootherstep(34.0, 74.0, dist_cap_gorge) * (1.0 - _smootherstep(86.0, 178.0, dist_cap_gorge))) * gorge_active_z

	if cap_gorge_channel > 0.001:
		pv = pv * (1.0 - cap_gorge_channel * 0.92) + (-0.98) * (cap_gorge_channel * 0.92)
		e = e * (1.0 - cap_gorge_channel * 0.50) + (-0.35) * (cap_gorge_channel * 0.50)
		h_hum = clampf(h_hum + cap_gorge_channel * 0.40, -1.0, 1.0)
	if cap_gorge_wall > 0.001:
		e = e * (1.0 - cap_gorge_wall * 0.65) + (-0.68) * (cap_gorge_wall * 0.65)

	var land_w: float = _smootherstep(-0.24, -0.02, c)
	var base_cont_h: float = _eval_spline(_CONTINENT_SPLINE, c)
	var erosion_amp: float = _eval_spline(_EROSION_SPLINE, e)
	var pv_delta: float = _eval_spline(_PV_SPLINE, pv)
	var coast_band: float = _smootherstep(-0.26, -0.10, c) * (1.0 - _smootherstep(-0.04, 0.14, c))
	var sea_cliff_boost: float = coast_band * (1.0 - _smootherstep(-0.55, 0.05, e)) * 14.0

	var height: float = base_cont_h + pv_delta * erosion_amp * (0.35 + 0.65 * land_w) + detail * (1.8 + 2.8 * erosion_amp) + sea_cliff_boost
	var wild_river_t: float = (1.0 - _smootherstep(-0.96, -0.66, pv)) * land_w
	var river_factor: float = maxf(cap_gorge_channel, wild_river_t * (1.0 - south_sea_w))
	var water_surface_y: float = 0.0

	if cap_gorge_wall > 0.001:
		height += cap_gorge_wall * (14.0 + (1.0 - e) * 6.0)
	if river_factor > 0.001:
		var r_water: float = (0.5 + clampf((-220.0 - wz) / 1150.0, 0.0, 1.0) * 44.0) if cap_gorge_channel >= wild_river_t else clampf((base_cont_h - 4.0) * 0.34, 0.25, 36.0)
		water_surface_y = r_water
		var bed_target: float = r_water - (1.8 + 2.4 * river_factor)
		var carve_w: float = _smootherstep(0.0, 0.85, river_factor) * 0.88
		height = height * (1.0 - carve_w) + bed_target * carve_w

	var t_eff: float = clampf(t - minf(maxf(height - 35.0, 0.0) * 0.0048, 1.15), -1.0, 1.0)
	var h_eff: float = clampf(h_hum + river_factor * 0.35 + (1.0 - land_w) * 0.25, -1.0, 1.0)

	var scores: PackedFloat64Array = PackedFloat64Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0])
	scores[0] = ((1.0 - _smootherstep(-0.22, 0.04, c)) * 2.4 + (1.0 - _smootherstep(-1.0, 5.5, height)) * 1.4 + south_sea_w * 2.2 + headland_w * 1.9) * (1.0 - _smootherstep(120.0, 155.0, height))
	scores[1] = 0.45 + (1.0 - _smootherstep(0.18, 0.62, absf(t_eff - 0.02))) * (1.0 - _smootherstep(0.15, 0.58, absf(h_eff + 0.04))) * _smootherstep(1.5, 8.0, height) * (1.0 - _smootherstep(48.0, 78.0, height)) * 2.1
	scores[2] = _smootherstep(-0.02, 0.48, h_eff) * (1.0 - _smootherstep(0.28, 0.72, absf(t_eff + 0.08))) * _smootherstep(3.0, 14.0, height) * (1.0 - _smootherstep(82.0, 125.0, height)) * (0.45 + 0.55 * (1.0 - _smootherstep(0.28, 0.62, e) * (1.0 - _smootherstep(14.0, 26.0, height)))) * 2.35
	scores[3] = _smootherstep(0.08, 0.48, t_eff) * (1.0 - _smootherstep(-0.42, 0.08, h_eff)) * _smootherstep(5.0, 18.0, height) * (1.0 - _smootherstep(112.0, 148.0, height)) * 2.65
	scores[4] = _smootherstep(46.0, 74.0, height) * (1.0 - _smootherstep(132.0, 162.0, height)) * (0.55 + 0.45 * (1.0 - _smootherstep(-0.10, 0.45, h_eff))) * 2.40
	scores[5] = (river_factor * 2.55 + cap_gorge_wall * 1.85 + (1.0 - _smootherstep(-0.85, -0.45, pv)) * (1.0 - _smootherstep(-0.35, 0.25, e)) * 1.45) * _smootherstep(-0.16, 0.02, c)
	scores[6] = _smootherstep(126.0, 158.0, height) * 3.1 + _smootherstep(88.0, 132.0, height) * (1.0 - _smootherstep(-0.55, -0.10, t_eff)) * 1.9
	scores[7] = _smootherstep(0.18, 0.58, e) * _smootherstep(0.12, 0.52, h_eff) * _smootherstep(-0.5, 4.0, height) * (1.0 - _smootherstep(18.0, 36.0, height)) * 2.90

	var max_s: float = -INF
	for i: int in range(8):
		max_s = maxf(max_s, scores[i])
	var exp_sum: float = 0.0
	var exps: PackedFloat64Array = PackedFloat64Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0])
	for i: int in range(8):
		exps[i] = exp((scores[i] - max_s) * 5.5)
		exp_sum += exps[i]
	var inv_s: float = 1.0 / exp_sum if exp_sum > 1e-12 else 1.0
	var best_i: int = 1
	var best_w: float = -1.0
	var sec_i: int = 1
	var sec_w: float = -1.0
	for i: int in range(8):
		var w: float = exps[i] * inv_s
		exps[i] = w
		if w > best_w:
			sec_w = best_w
			sec_i = best_i
			best_w = w
			best_i = i
		elif w > sec_w:
			sec_w = w
			sec_i = i

	if exps[3] > 0.01:
		height += (sin(height * 0.34) * 0.85 - cos(height * 0.17) * 0.40) * exps[3]
	if exps[7] > 0.01:
		height = height * (1.0 - exps[7] * 0.48) + (3.2 + detail * 1.4) * (exps[7] * 0.48)
	if exps[0] > 0.05 and height > -2.0 and height < 5.0 and e > -0.10 and headland_w < 0.25:
		var bw: float = exps[0] * _smootherstep(-0.10, 0.35, e) * 0.38
		height = height * (1.0 - bw) + 1.4 * bw

	return {
		"height_m": height,
		"water_surface_y_m": water_surface_y,
		"river_factor": river_factor,
		"biome_code": best_i,
		"secondary_biome_code": sec_i,
		"secondary_weight": clampf(sec_w / (best_w + sec_w), 0.0, 0.5) if (best_w + sec_w) > 1e-6 else 0.0,
		"temperature_c": clampf(17.5 + t_eff * 15.0, -14.0, 38.0),
	}


func _finalize_cell_height_fallback(
	wx: float,
	wz: float,
	raw_h: float,
	slope_est: float,
	cs: float,
	masks: Array[Dictionary],
	edits: Array[Dictionary]
) -> float:
	var h: float = raw_h
	var inside_any: bool = false
	var min_inside_y: float = INF
	var apron_blend: float = 0.0

	if not masks.is_empty():
		var half_c: float = cs * 0.5
		var sum_wy: float = 0.0
		var sum_w: float = 0.0
		var complement: float = 1.0
		for m: Dictionary in masks:
			var x0: float = float(m["min_x"]) - half_c
			var x1: float = float(m["max_x"]) + half_c
			var z0: float = float(m["min_z"]) - half_c
			var z1: float = float(m["max_z"]) + half_c
			var dx: float = maxf(0.0, maxf(x0 - wx, wx - x1))
			var dz: float = maxf(0.0, maxf(z0 - wz, wz - z1))
			if dx == 0.0 and dz == 0.0:
				inside_any = true
				min_inside_y = minf(min_inside_y, float(m["y"]))
			elif not inside_any:
				var d: float = sqrt(dx * dx + dz * dz)
				var edge_y: float = float(m["y"]) - MASK_CLEARANCE_M
				var dh: float = absf(edge_y - raw_h)
				var is_basin: bool = bool(m.get("is_water_basin", false))
				var margin: float = float(m.get("blend_margin_m", 60.0 if is_basin else 48.0))
				var apron_m: float = clampf(maxf(dh * (4.4 if is_basin else 5.2), margin), 40.0, 220.0)
				if d < apron_m:
					var u: float = 1.0 - _smootherstep(0.0, apron_m, d)
					var inv_w: float = (u * u) / ((d + 0.75) * (d + 0.75))
					sum_wy += inv_w * edge_y
					sum_w += inv_w
					complement *= (1.0 - u)
		if inside_any:
			h = min_inside_y - MASK_CLEARANCE_M
			apron_blend = 1.0
		elif sum_w > 1e-12:
			apron_blend = clampf(1.0 - complement, 0.0, 1.0)
			h = lerpf(raw_h, sum_wy / sum_w, apron_blend)

	if not edits.is_empty():
		for e: Dictionary in edits:
			var r: float = float(e["radius_m"])
			var dx: float = wx - float(e["x"])
			var dz: float = wz - float(e["z"])
			var d2: float = dx * dx + dz * dz
			if d2 < r * r:
				var falloff: float = 1.0 - _smootherstep(0.0, r, sqrt(d2))
				h += float(e["delta_y"]) * falloff

	if inside_any:
		h = minf(h, min_inside_y - MASK_CLEARANCE_M)
		return floor(h * 2.0) * 0.5

	var q_step: float = 0.25 if apron_blend > 0.02 else 0.5
	return round(h / q_step) * q_step


func _sample_chunk_grid_fallback(cx: int, cz: int) -> Dictionary:
	var stride: int = CHUNK_CELLS + 2
	var padded_heights: PackedFloat32Array = PackedFloat32Array()
	var padded_biomes: PackedByteArray = PackedByteArray()
	padded_heights.resize(stride * stride)
	padded_biomes.resize(stride * stride)
	var base_x: float = float(cx) * CHUNK_SIZE_M
	var base_z: float = float(cz) * CHUNK_SIZE_M

	for pz: int in range(stride):
		var wz: float = base_z + (float(pz - 1) + 0.5) * CELL_SIZE_M
		for px: int in range(stride):
			var wx: float = base_x + (float(px - 1) + 0.5) * CELL_SIZE_M
			var pt: Dictionary = _evaluate_procedural_terrain_fallback(wx, wz)
			var idx: int = pz * stride + px
			padded_heights[idx] = float(pt["height_m"])
			padded_biomes[idx] = int(pt["biome_code"])

	return {
		"padded_heights": padded_heights,
		"padded_biome_ids": padded_biomes,
	}


func _build_stepped_chunk_mesh_fallback(
	padded_heights: PackedFloat32Array,
	padded_biomes: PackedByteArray,
	origin_x: float,
	origin_z: float
) -> Dictionary:
	var stride: int = CHUNK_CELLS + 2
	var positions: PackedVector3Array = PackedVector3Array()
	var normals: PackedVector3Array = PackedVector3Array()
	var colors: PackedColorArray = PackedColorArray()
	var indices: PackedInt32Array = PackedInt32Array()
	var collider_faces: PackedVector3Array = PackedVector3Array()
	var min_y: float = INF
	var max_y: float = -INF

	for lz: int in range(CHUNK_CELLS):
		var pz: int = lz + 1
		var z0: float = float(lz) * CELL_SIZE_M
		var z1: float = z0 + CELL_SIZE_M
		var wz_cell: int = int(floor((origin_z + z0) / CELL_SIZE_M))
		for lx: int in range(CHUNK_CELLS):
			var px: int = lx + 1
			var idx: int = pz * stride + px
			var y_top: float = padded_heights[idx]
			var biome: int = int(padded_biomes[idx])
			var x0: float = float(lx) * CELL_SIZE_M
			var x1: float = x0 + CELL_SIZE_M
			var wx_cell: int = int(floor((origin_x + x0) / CELL_SIZE_M))
			min_y = minf(min_y, y_top)
			max_y = maxf(max_y, y_top)

			var h_w: float = padded_heights[idx - 1]
			var h_e: float = padded_heights[idx + 1]
			var h_n: float = padded_heights[idx - stride]
			var h_s: float = padded_heights[idx + stride]
			var max_step: float = maxf(maxf(absf(y_top - h_w), absf(y_top - h_e)), maxf(absf(y_top - h_n), absf(y_top - h_s)))
			var jitter: float = _hash_2d(_seed_lo, _seed_hi, wx_cell, wz_cell, 71)
			var top_col: Color = _fb_top_color(biome, y_top, max_step, jitter)

			var v0: Vector3 = Vector3(x0, y_top, z0)
			var v1: Vector3 = Vector3(x1, y_top, z0)
			var v2: Vector3 = Vector3(x1, y_top, z1)
			var v3: Vector3 = Vector3(x0, y_top, z1)
			_fb_push_quad(positions, normals, colors, indices, collider_faces, v0, v1, v2, v3, Vector3.UP, top_col, top_col)

			if y_top > h_w + 0.04:
				_fb_push_riser(positions, normals, colors, indices, collider_faces, Vector3(x0, 0.0, z0), Vector3(x0, 0.0, z1), y_top, h_w, Vector3.LEFT, biome, top_col)
				min_y = minf(min_y, h_w)
			if y_top > h_e + 0.04:
				_fb_push_riser(positions, normals, colors, indices, collider_faces, Vector3(x1, 0.0, z1), Vector3(x1, 0.0, z0), y_top, h_e, Vector3.RIGHT, biome, top_col)
				min_y = minf(min_y, h_e)
			if y_top > h_n + 0.04:
				_fb_push_riser(positions, normals, colors, indices, collider_faces, Vector3(x1, 0.0, z0), Vector3(x0, 0.0, z0), y_top, h_n, Vector3.FORWARD, biome, top_col)
				min_y = minf(min_y, h_n)
			if y_top > h_s + 0.04:
				_fb_push_riser(positions, normals, colors, indices, collider_faces, Vector3(x0, 0.0, z1), Vector3(x1, 0.0, z1), y_top, h_s, Vector3.BACK, biome, top_col)
				min_y = minf(min_y, h_s)

	return {
		"ok": true,
		"positions": positions,
		"normals": normals,
		"colors": colors,
		"indices": indices,
		"collider_faces": collider_faces,
		"min_y": min_y if min_y < INF else 0.0,
		"max_y": max_y if max_y > -INF else 0.0,
		"vertex_count": positions.size(),
		"triangle_count": indices.size() / 3,
		"overhang_count": 0,
	}


func _fb_top_color(biome: int, y: float, max_step: float, jitter: float) -> Color:
	var tj: float = (jitter - 0.5) * 0.07
	if y >= 158.0:
		return Color(clampf(0.90 + tj * 0.4, 0.0, 1.0), clampf(0.93 + tj * 0.4, 0.0, 1.0), clampf(0.97 + tj * 0.3, 0.0, 1.0), 1.0)
	if y <= 0.2:
		return Color(0.22, 0.27, 0.31, 1.0)
	if y <= 2.8 and biome != BIOME_BASALT_GORGE and biome != BIOME_MARSH_FEN:
		return Color(clampf(0.75 + tj, 0.0, 1.0), clampf(0.68 + tj, 0.0, 1.0), clampf(0.50 + tj, 0.0, 1.0), 1.0)
	if max_step >= 2.2 and biome != BIOME_TERRACOTTA_CANYON:
		return _scatter_rock_color(biome)
	match biome:
		BIOME_COASTAL_BAY:
			return Color(clampf(0.32 + tj, 0.0, 1.0), clampf(0.38 + tj, 0.0, 1.0), clampf(0.35 + tj, 0.0, 1.0), 1.0)
		BIOME_WHISPERING_FOREST:
			return Color(clampf(0.19 + tj, 0.0, 1.0), clampf(0.38 + tj, 0.0, 1.0), clampf(0.22 + tj, 0.0, 1.0), 1.0)
		BIOME_TERRACOTTA_CANYON:
			return Color(clampf(0.74 + tj, 0.0, 1.0), clampf(0.43 + tj, 0.0, 1.0), clampf(0.25 + tj, 0.0, 1.0), 1.0)
		BIOME_HIGHLAND_STEPPE:
			return Color(clampf(0.46 + tj, 0.0, 1.0), clampf(0.50 + tj, 0.0, 1.0), clampf(0.30 + tj, 0.0, 1.0), 1.0)
		BIOME_BASALT_GORGE:
			return Color(clampf(0.26 + tj, 0.0, 1.0), clampf(0.35 + tj, 0.0, 1.0), clampf(0.32 + tj, 0.0, 1.0), 1.0)
		BIOME_ALPINE_SNOWPEAK:
			return Color(clampf(0.78 + tj, 0.0, 1.0), clampf(0.83 + tj, 0.0, 1.0), clampf(0.88 + tj, 0.0, 1.0), 1.0)
		BIOME_MARSH_FEN:
			return Color(clampf(0.24 + tj, 0.0, 1.0), clampf(0.41 + tj, 0.0, 1.0), clampf(0.29 + tj, 0.0, 1.0), 1.0)
		_:
			return Color(clampf(0.31 + tj, 0.0, 1.0), clampf(0.55 + tj, 0.0, 1.0), clampf(0.26 + tj, 0.0, 1.0), 1.0)


func _fb_push_quad(
	positions: PackedVector3Array,
	normals: PackedVector3Array,
	colors: PackedColorArray,
	indices: PackedInt32Array,
	collider_faces: PackedVector3Array,
	v0: Vector3,
	v1: Vector3,
	v2: Vector3,
	v3: Vector3,
	n: Vector3,
	c_top: Color,
	c_bot: Color
) -> void:
	var base: int = positions.size()
	positions.append(v0)
	positions.append(v1)
	positions.append(v2)
	positions.append(v3)
	normals.append(n)
	normals.append(n)
	normals.append(n)
	normals.append(n)
	colors.append(c_top)
	colors.append(c_top)
	colors.append(c_bot)
	colors.append(c_bot)
	indices.append(base)
	indices.append(base + 1)
	indices.append(base + 2)
	indices.append(base)
	indices.append(base + 2)
	indices.append(base + 3)

	collider_faces.append(v0)
	collider_faces.append(v1)
	collider_faces.append(v2)
	collider_faces.append(v0)
	collider_faces.append(v2)
	collider_faces.append(v3)


func _fb_push_riser(
	positions: PackedVector3Array,
	normals: PackedVector3Array,
	colors: PackedColorArray,
	indices: PackedInt32Array,
	collider_faces: PackedVector3Array,
	pa: Vector3,
	pb: Vector3,
	y_hi: float,
	y_lo: float,
	n: Vector3,
	biome: int,
	top_col: Color
) -> void:
	var rock_col: Color = _scatter_rock_color(biome).darkened(0.14)
	_fb_push_quad(
		positions,
		normals,
		colors,
		indices,
		collider_faces,
		Vector3(pa.x, y_hi, pa.z),
		Vector3(pb.x, y_hi, pb.z),
		Vector3(pb.x, y_lo, pb.z),
		Vector3(pa.x, y_lo, pa.z),
		n,
		top_col.darkened(0.12),
		rock_col
	)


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
	_terrain_material = _create_v5_semantic_terrain_material()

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
	return _stream_relief_around_core(focus_pos, sync_immediate_radius_tiles, max_commit_ms, Time.get_ticks_usec(), true)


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
	include_full_stats: bool
) -> Dictionary:
	if not _relief_v5_active or _v5_world_gen_node == null or not is_instance_valid(_v5_world_gen_node) or _v5_queue == null:
		return {
			"ok": false,
			"active": false,
			"error": "relief_v5_not_configured",
		}

	var budget_ms: float = maxf(max_commit_ms, 0.25)
	var interactive_mode: bool = budget_ms <= 3.0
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
			var best_sk: String = _pick_best_v5_staging_key(focus_tile)
			if not best_sk.is_empty():
				var sjob: Dictionary = _v5_staging_tiles[best_sk] as Dictionary
				var job_urgent: bool = bool(sjob.get("urgent", false))
				var est_slice_ms: float = _estimate_v5_staging_step_ms(sjob)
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
	var qstats: Dictionary = _v5_queue.get_stats() if _v5_queue != null else {}
	var total_dropped: int = int(qstats.get("dropped_stale", 0)) + _v5_rust_dropped_stale
	var hab_tiles: int = _v5_loaded_habitat_keys.size()
	if _v5_micro_runtime != null and is_instance_valid(_v5_micro_runtime) and _v5_micro_runtime.has_method("get_habitat_stats"):
		var hst: Dictionary = _v5_micro_runtime.call("get_habitat_stats") as Dictionary
		hab_tiles = maxi(hab_tiles, int(hst.get("tile_count", 0)))

	var lod_counts: Dictionary = {"lod0": 0, "lod1": 0, "lod2": 0, "lod3": 0}
	var collider_counts: Dictionary = {"heightmap": 0, "concave": 0}
	var total_collider_tris: int = 0
	var refined_tile_count: int = 0
	for rec_v: Variant in _v5_resident_tiles.values():
		var rec: Dictionary = rec_v as Dictionary
		var lkey: String = "lod%d" % clampi(int(rec.get("lod", 1)), 0, 3)
		lod_counts[lkey] = int(lod_counts.get(lkey, 0)) + 1
		total_collider_tris += int(rec.get("collider_triangle_count", 0))
		if bool(rec.get("refined", false)):
			refined_tile_count += 1
		var body: StaticBody3D = rec.get("body", null) as StaticBody3D
		if is_instance_valid(body):
			var kind: String = str(body.get_meta("collision_kind", "concave"))
			collider_counts[kind] = int(collider_counts.get(kind, 0)) + 1

	var base_pending: int = int(qstats.get("pending_tiles", 0)) + _v5_ring_backlog_size() + _v5_pending_evictions.size()
	var ref_pending: int = _v7_scheduler.get_refinement_pending_count() if (_v6_refinement_enabled and _v7_scheduler != null) else 0
	var total_pending: int = base_pending + ref_pending

	return {
		"active": _relief_v5_active,
		"v6_active": _v6_refinement_enabled,
		"revision": _v5_revision,
		"loaded_tiles": _v5_resident_tiles.size(),
		"refined_tiles": refined_tile_count,
		"pending_tiles": total_pending,
		"base_pending_tiles": base_pending,
		"refinement_pending_candidates": ref_pending,
		"has_pending_visual_work": has_pending_visual_work() if _relief_v5_active else false,
		"dropped_stale": total_dropped,
		"underfoot_missing_count": _v5_underfoot_missing_count,
		"collision_gap_frames": _v6_collision_gap_frames,
		"duplicate_model_loads": _v6_duplicate_model_loads,
		"last_commit_ms": float(qstats.get("last_commit_ms", 0.0)),
		"p95_commit_ms": float(qstats.get("p95_commit_ms", 0.0)),
		"terrain_tris": int(qstats.get("terrain_tris", 0)),
		"habitat_tiles": hab_tiles,
		"habitat_pending": _v5_habitat_candidates.size() + _v5_dirty_habitat_keys.size() + _v5_pending_habitat_evictions.size(),
		"lru_evictions": int(qstats.get("lru_evictions", 0)),
		"pending_evictions": _v5_pending_evictions.size(),
		"quality_tier": _quality_tier,
		"lod_counts": lod_counts,
		"collider_counts": collider_counts,
		"collider_tris": total_collider_tris,
		"ring_request_backlog": _v5_ring_backlog_size(),
		"ring0_outer_m": _get_v5_ring0_outer_m(),
		"last_live_pump_ms": _v5_last_pump_ms,
		"peak_live_pump_ms": _v5_peak_pump_ms,
		"estimated_memory_mib": float(qstats.get("estimated_memory_mib", 0.0)),
		"queued_tiles": int(qstats.get("queued_tiles", 0)),
		"inflight_tiles": int(qstats.get("inflight_tiles", 0)),
		"ready_to_commit": int(qstats.get("ready_to_commit", 0)),
		"staging_tiles": _v5_staging_tiles.size(),
		"sync_builds": _v5_sync_builds,
		"async_commits": _v5_async_commits,
		"atomic_swaps": _v5_atomic_swaps,
		"horizon_rebuilds": _v5_horizon_rebuilds,
	}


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
	var base: Dictionary = (V5_QUALITY_CONFIGS.get(_quality_tier, V5_QUALITY_CONFIGS["High"]) as Dictionary).duplicate()
	for k: String in _v5_overrides:
		if base.has(k):
			base[k] = _v5_overrides[k]
	base["lod3_radius"] = clampi(int(base["lod3_radius"]), 1, 12)
	base["habitat_radius"] = clampi(int(_v5_overrides.get("habitat_radius", V5_HABITAT_RADIUS_TILES)), 0, int(base["lod3_radius"]))
	_v5_cached_quality_config = base
	_v5_cached_quality_tier = _quality_tier
	return base


func _get_v5_immediate_offsets(radius: int) -> Array[Vector3i]:
	if radius <= 0:
		return V5_CENTER_OFFSET
	if not _v5_immediate_offsets.has(radius):
		var offsets: Array[Vector3i] = []
		for dz: int in range(-radius, radius + 1):
			for dx: int in range(-radius, radius + 1):
				offsets.append(Vector3i(dx, dz, dx * dx + dz * dz))
		offsets.sort_custom(func(a: Vector3i, b: Vector3i) -> bool: return a.z < b.z)
		_v5_immediate_offsets[radius] = offsets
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


func _create_v5_semantic_terrain_material() -> Material:
	if ResourceLoader.exists(TERRAIN_PBR_SHADER_PATH):
		var sh: Shader = ResourceLoader.load(TERRAIN_PBR_SHADER_PATH) as Shader
		if sh != null:
			var sm: ShaderMaterial = ShaderMaterial.new()
			sm.shader = sh
			sm.set_shader_parameter("is_horizon_ring", 0.0)
			sm.set_shader_parameter("use_relief_semantic_channels", true)
			sm.set_shader_parameter("voxel_grid_size_m", 0.25)
			sm.set_shader_parameter("voxel_step_edge_m", 0.50)
			sm.set_shader_parameter("relief_strength", 1.08)
			sm.set_shader_parameter("strata_contrast", 0.90)
			sm.set_shader_parameter("overhang_lip_shadow", 0.74)
			sm.set_shader_parameter("semantic_strata_scale_m", 2.6)
			sm.set_shader_parameter("semantic_fault_warp", 0.85)
			sm.set_shader_parameter("semantic_moss_strength", 1.0)
			sm.set_shader_parameter("semantic_contact_ao_strength", 0.78)
			sm.set_shader_parameter("alpine_snowline_m", 178.0)
			return sm
	var fb: StandardMaterial3D = StandardMaterial3D.new()
	fb.vertex_color_use_as_albedo = true
	fb.roughness = 0.88
	fb.metallic = 0.0
	return fb


func _extract_v5_hero_envelopes() -> void:
	_v5_hero_aabbs_xz.clear()
	_v5_multispan_aabbs_xz.clear()
	_v7_edge_aabbs_xz.clear()
	_v7_seating_aabbs_xz.clear()
	_v7_road_aabbs_xz.clear()
	_v7_shore_aabbs_xz.clear()
	_v5_pilot_bounds_xz = [-460.0, -610.0, -140.0, -310.0]

	var b_v: Variant = _v5_plan_dict.get("boundsXZ", null)
	if b_v is Array and (b_v as Array).size() >= 4:
		var ba: Array = b_v as Array
		_v5_pilot_bounds_xz = [float(ba[0]), float(ba[1]), float(ba[2]), float(ba[3])]

	# Focal South Bluff cliff & sea-gate arch corridor for LOD 0 (0.5 m) hero detail
	_v5_hero_aabbs_xz.append([-350.0, -440.0, -290.0, -360.0])
	_v7_edge_aabbs_xz.append([-350.0, -440.0, -290.0, -360.0])

	# Include solved arches & sea caves from Rust city solution
	if _v5_world_gen_node != null and is_instance_valid(_v5_world_gen_node) and _v5_world_gen_node.has_method("get_relief_city_solution_v5"):
		var city_v: Variant = _v5_world_gen_node.call("get_relief_city_solution_v5")
		if city_v is Dictionary and bool((city_v as Dictionary).get("ok", false)):
			var city: Dictionary = city_v as Dictionary
			for list_key: String in ["arches", "sea_caves"]:
				var arr_v: Variant = city.get(list_key, [])
				if arr_v is Array:
					for feat_v: Variant in (arr_v as Array):
						if feat_v is Dictionary:
							var fb_v: Variant = (feat_v as Dictionary).get("bounds_xz", null)
							if fb_v is Array and (fb_v as Array).size() >= 4:
								var fb: Array = fb_v as Array
								var box: Array = [
									float(fb[0]) - 2.0,
									float(fb[1]) - 2.0,
									float(fb[2]) + 2.0,
									float(fb[3]) + 2.0,
								]
								_v5_hero_aabbs_xz.append(box)
								_v7_edge_aabbs_xz.append(box)
								_v5_multispan_aabbs_xz.append([
									float(fb[0]) - 0.5,
									float(fb[1]) - 0.5,
									float(fb[2]) + 0.5,
									float(fb[3]) + 0.5,
								])

	# Include explicit cliffEdge polylines (for C_edge priority ONLY, not base LOD 0 inflation)
	# and passageways (for base LOD 0 multi-span support).
	var edges_v: Variant = _v5_plan_dict.get("cliffEdges", [])
	if edges_v is Array:
		for ce_v: Variant in (edges_v as Array):
			if not (ce_v is Dictionary):
				continue
			var ce: Dictionary = ce_v as Dictionary
			_append_polyline_segment_aabbs(ce.get("polylineXZ", null), 4.0, _v7_edge_aabbs_xz)
			var pass_v: Variant = ce.get("passageways", [])
			if pass_v is Array:
				for p_v: Variant in (pass_v as Array):
					if not (p_v is Dictionary):
						continue
					var pd: Dictionary = p_v as Dictionary
					var c_v: Variant = pd.get("centerXYZ", null)
					if c_v is Array and (c_v as Array).size() >= 3:
						var cx: float = float((c_v as Array)[0])
						var cz: float = float((c_v as Array)[2])
						var rad: float = maxf(float(pd.get("widthM", 8.0)), float(pd.get("lengthM", 16.0))) * 0.5 + 2.0
						var pbox: Array = [cx - rad, cz - rad, cx + rad, cz + rad]
						_v5_hero_aabbs_xz.append(pbox)
						_v7_edge_aabbs_xz.append(pbox)
						_v5_multispan_aabbs_xz.append(pbox)

	# Key building seating parcels (C_contact)
	var parcels_v: Variant = _v5_plan_dict.get("parcels", [])
	if parcels_v is Array:
		for pv: Variant in (parcels_v as Array):
			if pv is Dictionary:
				var pbox: Array = _polygon_or_polyline_to_aabb_xz((pv as Dictionary).get("polygonXZ", null), 2.0)
				if pbox.size() == 4:
					_v7_seating_aabbs_xz.append(pbox)

	# Road graph nodes (C_road)
	var rg_v: Variant = _v5_plan_dict.get("roadGraph", null)
	if rg_v is Dictionary:
		var nodes_v: Variant = (rg_v as Dictionary).get("nodes", [])
		if nodes_v is Array:
			for nv: Variant in (nodes_v as Array):
				if nv is Dictionary:
					var nd: Dictionary = nv as Dictionary
					var pos_v: Variant = nd.get("posXYZ", nd.get("posXZ", null))
					if pos_v is Array and (pos_v as Array).size() >= 2:
						var pa: Array = pos_v as Array
						var rx: float = float(pa[0])
						var rz: float = float(pa[2]) if pa.size() >= 3 else float(pa[1])
						_v7_road_aabbs_xz.append([rx - 6.0, rz - 6.0, rx + 6.0, rz + 6.0])

	# Watershed outlets / channels (C_shore)
	var ws_v: Variant = _v5_plan_dict.get("watershedOutlets", [])
	if ws_v is Array:
		for wv: Variant in (ws_v as Array):
			if wv is Dictionary:
				var wd: Dictionary = wv as Dictionary
				_append_polyline_segment_aabbs(wd.get("centerlineXYZ", null), maxf(4.0, float(wd.get("channelWidthM", 6.0)) * 0.5), _v7_shore_aabbs_xz)


func _tile_overlaps_aabb(tx: int, tz: int, aabb: Array) -> bool:
	var x0: float = float(tx) * CHUNK_SIZE_M
	var z0: float = float(tz) * CHUNK_SIZE_M
	var x1: float = x0 + CHUNK_SIZE_M
	var z1: float = z0 + CHUNK_SIZE_M
	return x1 >= float(aabb[0]) and x0 <= float(aabb[2]) and z1 >= float(aabb[1]) and z0 <= float(aabb[3])


func _is_v5_hero_tile(tx: int, tz: int) -> bool:
	for aabb: Array in _v5_hero_aabbs_xz:
		if _tile_overlaps_aabb(tx, tz, aabb):
			return true
	return false


func _is_v5_multispan_tile(tx: int, tz: int) -> bool:
	for aabb: Array in _v5_multispan_aabbs_xz:
		if _tile_overlaps_aabb(tx, tz, aabb):
			return true
	return false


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
	var positions: PackedVector3Array = pkt.get("positions", PackedVector3Array()) as PackedVector3Array
	var normals: PackedVector3Array = pkt.get("normals", PackedVector3Array()) as PackedVector3Array
	var uvs: PackedVector2Array = pkt.get("uvs", PackedVector2Array()) as PackedVector2Array
	var colors: PackedColorArray = pkt.get("colors", PackedColorArray()) as PackedColorArray
	var custom0: PackedFloat32Array = pkt.get("custom0", PackedFloat32Array()) as PackedFloat32Array
	var custom1: PackedFloat32Array = pkt.get("custom1", PackedFloat32Array()) as PackedFloat32Array
	var indices: PackedInt32Array = pkt.get("indices", PackedInt32Array()) as PackedInt32Array

	var vcount: int = positions.size()
	var tri_count: int = indices.size() / 3
	var is_refined: bool = bool(pkt.get("refined", false))
	var digest_str: String = str(pkt.get("digest", ""))
	var pkt_schema: int = int(pkt.get("schema_version", 5))
	var cache_key: String = _make_v6_tile_mesh_cache_key(tx, tz, lod, pkt_rev, is_refined, digest_str)

	var tile_node: Node3D = Node3D.new()
	tile_node.name = "TerrainChunk_%d_%d" % [tx, tz]
	tile_node.position = Vector3(float(tx) * CHUNK_SIZE_M, 0.0, float(tz) * CHUNK_SIZE_M)
	tile_node.set_meta("relief_category", "terrain")
	tile_node.set_meta("tile_x", tx)
	tile_node.set_meta("tile_z", tz)
	tile_node.set_meta("lod", lod)
	tile_node.set_meta("revision", pkt_rev)
	tile_node.set_meta("digest", digest_str)
	tile_node.set_meta("schema_version", pkt_schema)
	tile_node.set_meta("refined", is_refined)
	if pkt.has("finest_voxel_size_m"):
		tile_node.set_meta("finest_voxel_size_m", float(pkt.get("finest_voxel_size_m", 0.5 * float(1 << lod))))
	if pkt.has("max_walkable_deviation_m"):
		tile_node.set_meta("max_walkable_deviation_m", float(pkt.get("max_walkable_deviation_m", 0.0)))

	var mesh_inst: MeshInstance3D = MeshInstance3D.new()
	mesh_inst.name = "VoxelSurfaceMesh"
	mesh_inst.set_meta("relief_category", "terrain")
	mesh_inst.layers |= CONTACT_DECAL_RECEIVER_LAYER
	mesh_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON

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

	if not cache_hit and vcount > 0 and indices.size() >= 3:
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = positions
		arrays[Mesh.ARRAY_NORMAL] = normals
		arrays[Mesh.ARRAY_TEX_UV] = uvs
		arrays[Mesh.ARRAY_COLOR] = colors
		arrays[Mesh.ARRAY_INDEX] = indices

		var surface_flags: int = 0
		if custom0.size() == vcount * 4 and custom1.size() == vcount * 4:
			arrays[Mesh.ARRAY_CUSTOM0] = custom0
			arrays[Mesh.ARRAY_CUSTOM1] = custom1
			surface_flags = (
				(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
				| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
			)

		var amesh: ArrayMesh = ArrayMesh.new()
		amesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, surface_flags)
		if _terrain_material != null:
			amesh.surface_set_material(0, _terrain_material)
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
	var body: StaticBody3D = StaticBody3D.new()
	body.name = "TerrainJoltBody"
	body.collision_layer = 0
	body.collision_mask = 0
	body.set_meta("relief_category", "terrain")
	body.set_meta("tile_x", tx)
	body.set_meta("tile_z", tz)
	tile_node.add_child(body)
	_v5_staging_root.add_child(tile_node)

	# Partition collider into overlapping XZ cells so every interior grid vertex shares all 4 adjacent
	# quads inside a single Jolt MeshShape (eliminating cross-shape quantization pinholes; 3969/3969 watertight).
	var grid_n: int = 6 if col_tris > 4500 else 3
	var cell_step_m: float = 0.5 * float(1 << lod)
	var pad_m: float = cell_step_m + 0.10
	var cell_buckets: Array[PackedVector3Array] = []
	cell_buckets.resize(grid_n * grid_n)
	for bi: int in range(cell_buckets.size()):
		cell_buckets[bi] = PackedVector3Array()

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
		"grid_n": grid_n,
		"pad_m": pad_m,
		"cell_buckets": cell_buckets,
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


func _pick_best_v5_staging_key(focus_tile: Vector2i) -> String:
	var best_k: String = ""
	var best_score: float = INF
	for k_v: Variant in _v5_staging_tiles.keys():
		var k: String = str(k_v)
		var job: Dictionary = _v5_staging_tiles[k] as Dictionary
		var dx: float = float(int(job["tile_x"]) - focus_tile.x)
		var dz: float = float(int(job["tile_z"]) - focus_tile.y)
		var score: float = dx * dx + dz * dz + (-10000.0 if bool(job.get("urgent", false)) else 0.0)
		if score < best_score or (absf(score - best_score) <= 1e-5 and (best_k.is_empty() or k < best_k)):
			best_score = score
			best_k = k
	return best_k


func _estimate_v5_staging_step_ms(job: Dictionary) -> float:
	var stage: String = str(job.get("stage", "finalize"))
	if stage == "heightmap_probe":
		return 0.75
	if stage == "heightmap_attach":
		return 0.90
	if stage == "partition":
		return 0.85
	if stage == "attach":
		var buckets: Array[PackedVector3Array] = job["cell_buckets"] as Array[PackedVector3Array]
		var idx: int = int(job.get("attach_cell_idx", 0))
		while idx < buckets.size() and buckets[idx].size() < 3:
			idx += 1
		if idx < buckets.size():
			var cell_tris: int = buckets[idx].size() / 3
			return 0.30 + float(cell_tris) * 0.00080
	return 0.45


func _step_v5_staging_job(tkey: String) -> Dictionary:
	if not _v5_staging_tiles.has(tkey):
		return {"advanced": false, "finalized": false}
	var job: Dictionary = _v5_staging_tiles[tkey] as Dictionary
	if int(job.get("revision", 0)) < _v5_revision:
		_abort_v5_staging_job(tkey, true)
		return {"advanced": false, "finalized": false}

	var stage: String = str(job.get("stage", "finalize"))
	if stage == "heightmap_probe":
		var heightmap: HEIGHTMAP_SCRIPT.Candidate = job["heightmap"]
		heightmap.advance(V5_HEIGHTMAP_PROBE_STEPS)
		if heightmap.failed:
			job.erase("heightmap")
			job["stage"] = "partition"
		elif heightmap.is_complete():
			job["stage"] = "heightmap_attach"
		return {"advanced": true, "finalized": false}
	if stage == "heightmap_attach":
		var heightmap: HEIGHTMAP_SCRIPT.Candidate = job["heightmap"]
		var body: StaticBody3D = job["body"]
		heightmap.attach_to(body)
		body.set_meta("collision_kind", "heightmap")
		job.erase("heightmap")
		job["stage"] = "finalize"
		return {"advanced": true, "finalized": false}
	if stage == "partition":
		var faces: PackedVector3Array = job["collider_tris"] as PackedVector3Array
		var total_tris: int = faces.size() / 3
		var t_start: int = int(job.get("part_tri_idx", 0))
		var t_end: int = mini(total_tris, t_start + V5_COLLIDER_PART_TRIS_PER_STEP)
		var deadline_usec := Time.get_ticks_usec() + 650
		var grid_n: int = int(job.get("grid_n", 6))
		var pad_m: float = float(job.get("pad_m", 0.6))
		var cell_size: float = CHUNK_SIZE_M / float(grid_n)
		var inv_cell: float = 1.0 / cell_size
		var buckets: Array[PackedVector3Array] = job["cell_buckets"] as Array[PackedVector3Array]

		for t: int in range(t_start, t_end):
			# Wide cliff faces can cross many cells. Keep the shared overlap
			# for Jolt, but yield the remainder of this partition on a busy CPU.
			if t > t_start and (t - t_start) % 16 == 0 and Time.get_ticks_usec() >= deadline_usec:
				t_end = t
				break
			var b3: int = t * 3
			var a: Vector3 = faces[b3]
			var b: Vector3 = faces[b3 + 1]
			var c: Vector3 = faces[b3 + 2]
			var min_x: float = minf(a.x, minf(b.x, c.x)) - pad_m
			var max_x: float = maxf(a.x, maxf(b.x, c.x)) + pad_m
			var min_z: float = minf(a.z, minf(b.z, c.z)) - pad_m
			var max_z: float = maxf(a.z, maxf(b.z, c.z)) + pad_m
			var cx0: int = clampi(int(floor(min_x * inv_cell)), 0, grid_n - 1)
			var cx1: int = clampi(int(floor(max_x * inv_cell)), 0, grid_n - 1)
			var cz0: int = clampi(int(floor(min_z * inv_cell)), 0, grid_n - 1)
			var cz1: int = clampi(int(floor(max_z * inv_cell)), 0, grid_n - 1)
			for cz: int in range(cz0, cz1 + 1):
				var row_base: int = cz * grid_n
				for cx: int in range(cx0, cx1 + 1):
					var cidx: int = row_base + cx
					buckets[cidx].append(a)
					buckets[cidx].append(b)
					buckets[cidx].append(c)

		job["part_tri_idx"] = t_end
		if t_end >= total_tris:
			job["stage"] = "attach"
			job["attach_cell_idx"] = 0
		return {"advanced": true, "finalized": false}

	if stage == "attach":
		var buckets: Array[PackedVector3Array] = job["cell_buckets"] as Array[PackedVector3Array]
		var idx: int = int(job.get("attach_cell_idx", 0))
		while idx < buckets.size() and buckets[idx].size() < 3:
			idx += 1
		if idx < buckets.size():
			var sub_faces: PackedVector3Array = buckets[idx]
			buckets[idx] = PackedVector3Array()
			var body: StaticBody3D = job["body"] as StaticBody3D
			var sidx: int = int(job.get("slice_index", 0))
			var cs: CollisionShape3D = CollisionShape3D.new()
			cs.name = "TerrainConcaveShape_%d" % sidx
			var concave: ConcavePolygonShape3D = ConcavePolygonShape3D.new()
			concave.backface_collision = false
			concave.set_faces(sub_faces)
			cs.shape = concave
			body.add_child(cs)
			body.set_meta("collision_kind", "concave")
			job["slice_index"] = sidx + 1
			idx += 1
			while idx < buckets.size() and buckets[idx].size() < 3:
				idx += 1
			job["attach_cell_idx"] = idx
			if idx >= buckets.size():
				job["stage"] = "finalize"
			return {"advanced": true, "finalized": false}
		job["stage"] = "finalize"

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
		body = StaticBody3D.new()
		body.name = "TerrainJoltBody"
		body.set_meta("relief_category", "terrain")
		body.set_meta("tile_x", tx)
		body.set_meta("tile_z", tz)
		var heightmap: HEIGHTMAP_SCRIPT.Candidate = _heightmap_candidate(collider_tris, tx, tz)
		if heightmap != null:
			heightmap.advance(col_tri_count * 2)
		if heightmap != null and heightmap.is_complete():
			heightmap.attach_to(body)
			body.set_meta("collision_kind", "heightmap")
		else:
			var col_shape := CollisionShape3D.new()
			col_shape.name = "TerrainConcaveShape"
			var concave := ConcavePolygonShape3D.new()
			concave.backface_collision = false
			concave.set_faces(collider_tris)
			col_shape.shape = concave
			body.add_child(col_shape)
			body.set_meta("collision_kind", "concave")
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
	var cache_key: String = _make_v6_tile_mesh_cache_key(tx, tz, lod, pkt_rev, is_v6_refined, digest_str)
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
	_record_v6_commit_ms(commit_ms)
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
		var best_sk: String = _pick_best_v5_staging_key(focus_tile)
		if best_sk.is_empty():
			break
		var sjob: Dictionary = _v5_staging_tiles[best_sk] as Dictionary
		var est_ms: float = _estimate_v5_staging_step_ms(sjob)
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
		_record_v6_commit_ms(elapsed_ms)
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
	var base_stats: Dictionary = _stream_relief_around_core(focus_pos, sync_immediate_radius_tiles, max_commit_ms, start_usec, true)
	if not bool(base_stats.get("ok", false)):
		return base_stats
	if int(base_stats.get("committed_this_call", 0)) > 0 or int(base_stats.get("staging_tiles", 0)) > 0:
		var base_commit_ms: float = float(base_stats.get("last_commit_ms", 0.0))
		if base_commit_ms > 0.0:
			_record_v6_commit_ms(base_commit_ms)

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
	return out


func get_v6_streaming_stats() -> Dictionary:
	var base: Dictionary = get_relief_streaming_stats()
	var refined_tris_total: int = 0
	var refined_count: int = 0
	for rec_v: Variant in _v5_resident_tiles.values():
		var rec: Dictionary = rec_v as Dictionary
		if bool(rec.get("refined", false)):
			refined_count += 1
			refined_tris_total += int(rec.get("triangle_count", 0))
	base["v6_active"] = _v6_refinement_enabled
	base["refined_tiles"] = refined_count
	base["refined_tris_total"] = refined_tris_total
	base["refined_budget_tris"] = _v6_tile_tri_budget
	base["refined_total_budget_tris"] = _v6_total_tri_budget
	base["cached_meshes"] = _v6_mesh_cache.size()
	base["v6_cache_hits"] = _v6_cache_hits
	base["v6_cache_misses"] = _v6_cache_misses
	base["duplicate_model_loads"] = _v6_duplicate_model_loads
	base["collision_gap_frames"] = _v6_collision_gap_frames
	base["handover_count"] = _v6_handover_count
	base["refined_swap_count"] = _v6_refined_swap_count
	base["fallback_v5_tiles"] = _v6_fallback_v5_tiles
	base["v6_last_commit_ms"] = _v6_last_commit_ms
	base["v6_p95_commit_ms"] = _compute_v6_p95_commit_ms()
	base["v6_last_rust_refine_ms"] = _v6_last_rust_refine_ms
	base["composition_packet_hash"] = str(_v6_composition_packet.get("packet_hash", ""))
	if _v7_scheduler != null:
		var base_p: int = int(base.get("base_pending_tiles", 0))
		var b_state: Dictionary = _v7_scheduler.compute_budget_state(
			_v5_resident_tiles,
			_v5_staging_tiles,
			int(base.get("terrain_tris", 0)),
			base_p
		)
		base["budget_remaining_tris"] = int(b_state.get("remaining_global_tris", 0))
		base["budget_net_refined_delta_tris"] = int(b_state.get("net_refined_delta_tris", 0))
	return base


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
	var budget_ms: float = maxf(max_commit_ms, 0.25)
	var interactive_mode: bool = budget_ms <= 3.0
	var t0_usec: int = Time.get_ticks_usec()
	if profile_visual_work:
		visual_work_stage_usec.clear()

	if not _v7_scheduler.has_focus():
		var fallback_pos: Vector3 = _v5_last_focus_pos if _v5_has_focus else _last_camera_pos
		_v7_scheduler.sync_focus_position(fallback_pos, _v5_last_heading_xz)

	var focus_pos: Vector3 = _v7_scheduler.get_focus_pos()
	if _v5_world_gen_node != null and is_instance_valid(_v5_world_gen_node) and _v5_world_gen_node.has_method("set_refinement_focus_v6"):
		_v5_world_gen_node.call("set_refinement_focus_v6", focus_pos)

	# 1. Guarantee the exact underfoot collider synchronously. Adjacent tiles
	# receive urgent worker requests during interactive movement and teleports.
	var focus_tile: Vector2i = world_to_chunk(focus_pos)
	var base_res: Dictionary = _stream_relief_around_core(focus_pos, 0, budget_ms, t0_usec, false)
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
		var max_ref_promotions: int = 1 if budget_ms <= 3.0 else clampi(int(budget_ms / 2.0), 1, 6)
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
	}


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
			"last_commit_ms": maxf(_v6_last_commit_ms, _v5_queue.get_last_commit_ms() if _v5_queue != null else 0.0),
			"p95_commit_ms": maxf(_compute_v6_p95_commit_ms(), _v5_queue.get_p95_commit_ms() if _v5_queue != null else 0.0),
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


func _polygon_or_polyline_to_aabb_xz(raw_pts: Variant, pad_m: float = 0.0) -> Array:
	if not (raw_pts is Array):
		return []
	var pts: Array = raw_pts as Array
	if pts.is_empty():
		return []
	var min_x: float = INF
	var min_z: float = INF
	var max_x: float = -INF
	var max_z: float = -INF
	var found: bool = false
	for p_v: Variant in pts:
		var px: float = 0.0
		var pz: float = 0.0
		if p_v is Array and (p_v as Array).size() >= 2:
			var pa: Array = p_v as Array
			px = float(pa[0])
			pz = float(pa[2]) if pa.size() >= 3 else float(pa[1])
		elif p_v is Vector3:
			px = (p_v as Vector3).x
			pz = (p_v as Vector3).z
		elif p_v is Vector2:
			px = (p_v as Vector2).x
			pz = (p_v as Vector2).y
		else:
			continue
		if is_nan(px) or is_inf(px) or is_nan(pz) or is_inf(pz):
			continue
		min_x = minf(min_x, px)
		max_x = maxf(max_x, px)
		min_z = minf(min_z, pz)
		max_z = maxf(max_z, pz)
		found = true
	if not found:
		return []
	return [min_x - pad_m, min_z - pad_m, max_x + pad_m, max_z + pad_m]


func _append_polyline_segment_aabbs(raw_pts: Variant, pad_m: float, out_list: Array[Array]) -> void:
	if not (raw_pts is Array):
		return
	var pts: Array = raw_pts as Array
	if pts.is_empty():
		return
	var parsed: Array[Vector2] = []
	for p_v: Variant in pts:
		var px: float = 0.0
		var pz: float = 0.0
		if p_v is Array and (p_v as Array).size() >= 2:
			var pa: Array = p_v as Array
			px = float(pa[0])
			pz = float(pa[2]) if pa.size() >= 3 else float(pa[1])
		elif p_v is Vector3:
			px = (p_v as Vector3).x
			pz = (p_v as Vector3).z
		elif p_v is Vector2:
			px = (p_v as Vector2).x
			pz = (p_v as Vector2).y
		else:
			continue
		if is_nan(px) or is_inf(px) or is_nan(pz) or is_inf(pz):
			continue
		parsed.append(Vector2(px, pz))
	if parsed.size() == 1:
		var p0: Vector2 = parsed[0]
		out_list.append([p0.x - pad_m, p0.y - pad_m, p0.x + pad_m, p0.y + pad_m])
		return
	for i: int in range(parsed.size() - 1):
		var a: Vector2 = parsed[i]
		var b: Vector2 = parsed[i + 1]
		out_list.append([
			minf(a.x, b.x) - pad_m,
			minf(a.y, b.y) - pad_m,
			maxf(a.x, b.x) + pad_m,
			maxf(a.y, b.y) + pad_m,
		])


func _clear_v6_streaming_state() -> void:
	_v6_refinement_enabled = false
	_v6_composition_packet.clear()
	_v6_mesh_cache.clear()
	_v6_built_mesh_keys.clear()
	_v6_commit_samples_ms.clear()
	_v6_p95_commit_ms = 0.0
	_v6_p95_commit_dirty = false
	_v6_cache_hits = 0
	_v6_cache_misses = 0
	_v6_duplicate_model_loads = 0
	_v6_collision_gap_frames = 0
	_v6_handover_count = 0
	_v6_refined_swap_count = 0
	_v6_fallback_v5_tiles = 0
	_v6_last_commit_ms = 0.0
	_v6_last_rust_refine_ms = 0.0
	_v7_pending_refinement.clear()
	_v7_worker_refinement_results_accepted = 0
	if _v7_scheduler != null:
		_v7_scheduler.clear()
		_v7_scheduler = null


func _make_v6_tile_mesh_cache_key(
	tx: int,
	tz: int,
	lod: int,
	pkt_rev: int,
	is_refined: bool,
	digest_str: String
) -> String:
	return "%d,%d|L%d|R%d|V%d|%s" % [tx, tz, lod, pkt_rev, 6 if is_refined else 5, digest_str]


func _store_v6_cached_mesh(cache_key: String, amesh: ArrayMesh, vcount: int, tri_count: int) -> void:
	_v6_cache_misses += 1
	if _v6_mesh_cache.has(cache_key):
		_v6_duplicate_model_loads += 1
	if _v6_mesh_cache.size() >= V6_MAX_CACHED_TILE_MESHES:
		var oldest_key: String = ""
		var oldest_tick: int = 2147483647
		for k_v: Variant in _v6_mesh_cache.keys():
			var rec: Dictionary = _v6_mesh_cache[k_v] as Dictionary
			var lu: int = int(rec.get("last_used", 0))
			if lu < oldest_tick:
				oldest_tick = lu
				oldest_key = str(k_v)
		if not oldest_key.is_empty():
			_v6_mesh_cache.erase(oldest_key)
			_v6_built_mesh_keys.erase(oldest_key)
	_v6_mesh_cache[cache_key] = {
		"mesh": amesh,
		"vcount": vcount,
		"tri_count": tri_count,
		"last_used": _lru_tick,
	}
	var prev_cnt: int = int(_v6_built_mesh_keys.get(cache_key, 0))
	_v6_built_mesh_keys[cache_key] = prev_cnt + 1
	if prev_cnt >= 1:
		_v6_duplicate_model_loads += 1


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

	var positions: PackedVector3Array = pkt.get("positions", PackedVector3Array()) as PackedVector3Array
	var normals: PackedVector3Array = pkt.get("normals", PackedVector3Array()) as PackedVector3Array
	var uvs: PackedVector2Array = pkt.get("uvs", PackedVector2Array()) as PackedVector2Array
	var colors: PackedColorArray = pkt.get("colors", PackedColorArray()) as PackedColorArray
	var custom0: PackedFloat32Array = pkt.get("custom0", PackedFloat32Array()) as PackedFloat32Array
	var custom1: PackedFloat32Array = pkt.get("custom1", PackedFloat32Array()) as PackedFloat32Array
	var indices: PackedInt32Array = pkt.get("indices", PackedInt32Array()) as PackedInt32Array
	var vcount: int = positions.size()
	var tri_count: int = indices.size() / 3
	if vcount <= 0 or indices.size() < 3:
		return {"mesh": null, "vertex_count": 0, "triangle_count": 0, "cache_hit": false}

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = positions
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_COLOR] = colors
	arrays[Mesh.ARRAY_INDEX] = indices
	var surface_flags: int = 0
	if custom0.size() == vcount * 4 and custom1.size() == vcount * 4:
		arrays[Mesh.ARRAY_CUSTOM0] = custom0
		arrays[Mesh.ARRAY_CUSTOM1] = custom1
		surface_flags = (
			(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
			| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
		)
	var amesh: ArrayMesh = ArrayMesh.new()
	amesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, surface_flags)
	if _terrain_material != null:
		amesh.surface_set_material(0, _terrain_material)
	if not digest_str.is_empty():
		_store_v6_cached_mesh(cache_key, amesh, vcount, tri_count)
	return {
		"mesh": amesh,
		"vertex_count": vcount,
		"triangle_count": tri_count,
		"cache_hit": false,
	}


func _is_body_collider_active(body: StaticBody3D) -> bool:
	if body == null or not is_instance_valid(body):
		return false
	if body.collision_layer == 0 or body.get_child_count() == 0:
		return false
	if is_inside_tree() and not body.is_inside_tree():
		return false
	return true


func _extract_v6_near_field_envelopes(comp_pkt: Dictionary) -> void:
	var rf_v: Variant = comp_pkt.get("rock_formations", null)
	if rf_v is Dictionary:
		var forms_v: Variant = (rf_v as Dictionary).get("formations", [])
		if forms_v is Array:
			for f_raw: Variant in (forms_v as Array):
				if f_raw is Dictionary:
					var b_v: Variant = (f_raw as Dictionary).get("bounds_xz", null)
					if b_v is Array and (b_v as Array).size() >= 4:
						var ba: Array = b_v as Array
						var rbox: Array = [float(ba[0]), float(ba[1]), float(ba[2]), float(ba[3])]
						_v5_hero_aabbs_xz.append(rbox)
						_v7_edge_aabbs_xz.append(rbox)

	# Solved urban blocks -> key seating areas (C_contact)
	var blks_v: Variant = comp_pkt.get("blocks", [])
	if blks_v is Array:
		for blk_raw: Variant in (blks_v as Array):
			if blk_raw is Dictionary:
				var bbox: Array = _polygon_or_polyline_to_aabb_xz((blk_raw as Dictionary).get("polygon_xz", null), 2.0)
				if bbox.size() == 4:
					_v7_seating_aabbs_xz.append(bbox)

	# Solved streets -> C_road (tight per-segment AABBs)
	var st_v: Variant = comp_pkt.get("streets", null)
	if st_v is Dictionary:
		var se_v: Variant = (st_v as Dictionary).get("edges", [])
		if se_v is Array:
			for e_raw: Variant in (se_v as Array):
				if e_raw is Dictionary:
					var ed: Dictionary = e_raw as Dictionary
					_append_polyline_segment_aabbs(ed.get("polyline_xz", ed.get("points_xz", null)), 4.0, _v7_road_aabbs_xz)

	# Solved waterfront quays & bridges -> C_shore
	var wf_v: Variant = comp_pkt.get("waterfront", null)
	if wf_v is Dictionary:
		var wfd: Dictionary = wf_v as Dictionary
		for wk: String in ["quays", "stone_piers", "bridges", "boat_launch_steps"]:
			var warr_v: Variant = wfd.get(wk, [])
			if warr_v is Array:
				for wi_raw: Variant in (warr_v as Array):
					if wi_raw is Dictionary:
						var wid: Dictionary = wi_raw as Dictionary
						var wbox: Array = _polygon_or_polyline_to_aabb_xz(wid.get("polygon_xz", wid.get("polyline_xz", null)), 4.0)
						if wbox.size() == 4:
							_v7_shore_aabbs_xz.append(wbox)
						else:
							var b_v2: Variant = wid.get("bounds_xz", null)
							if b_v2 is Array and (b_v2 as Array).size() >= 4:
								var ba2: Array = b_v2 as Array
								_v7_shore_aabbs_xz.append([float(ba2[0]) - 4.0, float(ba2[1]) - 4.0, float(ba2[2]) + 4.0, float(ba2[3]) + 4.0])

	# Solved arcades -> C_edge priority ONLY (never inflate base LOD 0 tile count!)
	var arc_v: Variant = comp_pkt.get("arcades", [])
	if arc_v is Array:
		for ar_raw: Variant in (arc_v as Array):
			if ar_raw is Dictionary:
				var ard: Dictionary = ar_raw as Dictionary
				_append_polyline_segment_aabbs(ard.get("polyline_xz", null), 4.0, _v7_edge_aabbs_xz)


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


func _record_v6_commit_ms(ms: float) -> void:
	_v6_last_commit_ms = ms
	_v6_commit_samples_ms.append(ms)
	if _v6_commit_samples_ms.size() > 256:
		_v6_commit_samples_ms.pop_front()
	_v6_p95_commit_dirty = true


func _compute_v6_p95_commit_ms() -> float:
	if _v6_p95_commit_dirty:
		var sorted: Array[float] = _v6_commit_samples_ms.duplicate()
		sorted.sort()
		_v6_p95_commit_ms = sorted[ceili(float(sorted.size()) * 0.95) - 1]
		_v6_p95_commit_dirty = false
	return _v6_p95_commit_ms
