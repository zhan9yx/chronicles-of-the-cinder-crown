class_name SeedTerrainStreamer
extends Node3D

## Unified 5-Channel Multi-Noise Spline Terrain & 4-Ring Horizon Streamer (WP-V02-A).
##
## Streams contiguous 32m x 32m stepped 3D micro-voxel terrain chunks (Ring 0: 0-256m)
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
const TERRAIN_PBR_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const FLORA_SPRIG_WIND_SHADER_PATH: String = "res://shaders/seed_flora_sprig_wind.gdshader"
const DEFAULT_CATALOG_DIR: String = "res://assets/catalog"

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

# Telemetry counters
var _total_chunks_built: int = 0
var _total_build_time_ms: float = 0.0
var _max_chunk_build_ms: float = 0.0
var _total_chunks_evicted: int = 0
var _last_center_chunk: Vector2i = Vector2i(0, 0)
var _last_camera_pos: Vector3 = DEFAULT_SPAWN_ANCHOR


func _process(delta: float) -> void:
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


func sample_biome_and_height(world_pos: Vector3) -> Dictionary:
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
	return _chunks.size()


func get_chunk_node(cx: int, cz: int) -> Node3D:
	var key: String = _chunk_key(cx, cz)
	if not _chunks.has(key):
		return null
	var rec: Dictionary = _chunks[key] as Dictionary
	var node_v: Variant = rec.get("node", null)
	if node_v is Node3D and is_instance_valid(node_v):
		return node_v as Node3D
	return null


func get_horizon() -> Horizon:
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
	var safe_sun: Vector3 = sun_dir.normalized() if sun_dir.length_squared() > 1e-6 else Vector3(0.35, 0.80, 0.48).normalized()
	if sim_time_s >= 0.0:
		_foliage_sim_time_s = sim_time_s

	if _terrain_material is ShaderMaterial:
		var tmat: ShaderMaterial = _terrain_material as ShaderMaterial
		tmat.set_shader_parameter("daylight_factor", clamped_day)
		tmat.set_shader_parameter("sun_direction", safe_sun)
		tmat.set_shader_parameter("horizon_sky_color", Vector3(horizon_sky.r, horizon_sky.g, horizon_sky.b))
		tmat.set_shader_parameter("sun_haze_color", Vector3(sun_haze.r, sun_haze.g, sun_haze.b))
		tmat.set_shader_parameter("wetness_global", clampf(wetness_01, 0.0, 1.0))

	for fmat: ShaderMaterial in _foliage_wind_materials:
		if fmat != null:
			fmat.set_shader_parameter("daylight_factor", clamped_day)
			fmat.set_shader_parameter("sun_direction", safe_sun)
			fmat.set_shader_parameter("world_wind_vector", wind_vec)
			fmat.set_shader_parameter("wet_gloss_01", clampf(wetness_01, 0.0, 1.0))
			fmat.set_shader_parameter("snow_dusting_01", clampf(snow_dusting_01, 0.0, 1.0))
			if sim_time_s >= 0.0:
				fmat.set_shader_parameter("sim_time", _foliage_sim_time_s)

	if _horizon != null and is_instance_valid(_horizon):
		_horizon.sync_atmosphere(clamped_day, safe_sun, horizon_sky, sun_haze, wind_vec, sim_time_s)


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
			sm.set_shader_parameter("aerial_haze_start_m", 360.0)
			sm.set_shader_parameter("aerial_haze_end_m", 4500.0)
			sm.set_shader_parameter("aerial_haze_strength", 0.62)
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
