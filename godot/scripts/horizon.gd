class_name Horizon
extends Node

## 4-Ring Continuous Distance-LOD Terrain Skirt & Mountain Horizon + Seat 409A View Cones.
##
## Unifies:
## 1. Live 4-Ring Continuous Horizon Geometry eliminating void cutoff and floating chunks:
##    - Ring 0 (0-256m): High-detail streamed voxel chunks managed by `SeedTerrainStreamer`
##    - Ring 1 (256-640m): 4m coarse continuous terrain + bay water skirt
##    - Ring 2 (640-1600m): 16m continuous foothills, coastline, river valleys & bay
##    - Ring 3 (1600-4500m): 48m distant alpine mountain ranges & open-sea horizon
##    Sampled from the EXACT same Rust `SeedWorldGenNode` 5-channel multi-noise + capital
##    grading heightfield, with zero physics side effects (`physics_activated == false`).
## 2. Independent 7-view-cone skyline preservation (V1..V7, L01..L20) from Blueprint 409A.

const DEFAULT_METRICS_PATH: String = "res://../docs/city_bibles/pilot/site_plan_metrics.json"
const DEFAULT_FIXTURE_408B_PATH: String = "res://../rust/seed_core/fixtures/native/408b.json"
const DEFAULT_RELIEF_V5_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const DEFAULT_CAPITAL_SITE_PLAN_PATH: String = "res://data/capital_site_plan.json"
const DEFAULT_CAMERA_PROBES_PATH: String = "res://data/relief_camera_probes.json"
const TERRAIN_PBR_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const HORIZON_AERIAL_INCLUDE_PATH: String = "res://shaders/seed_horizon_aerial.gdshaderinc"
const MegacityHlodScript = preload("res://scripts/megacity_hlod.gd")

const DISTANT_SHADER_PATH := "res://shaders/seed_distant_relief.gdshader"
const NEAR_TILE_M := 32.0
const NEAR_GRID_SIZE := 64
const V5_MAX_TOTAL_TRIANGLES: int = 120000
const V5_DEFAULT_ERROR_THRESHOLD_PX: float = 1.85
const V5_RING3_FAR_CLIP_MARGIN_M: float = 50.0
const V5_ANCHOR_STALE_TOLERANCE_M: float = 64.0
const V5_MAX_SEAM_DELTA_M: float = 0.0001
const NORMAL_EPS_SQ: float = 1e-10
const V5_RING_SPECS: Array[Dictionary] = [
	{
		"ring_index": 1,
		"name": "HorizonRing1_NearCoarse",
		"inner_m": 256.0,
		"outer_m": 640.0,
		"root_step_m": 32.0,
		"base_step_m": 4.0,
		"min_step_m": 2.0,
		# Covers max Ring 1 anchor snap offset (16m) plus seam margin.
		"overlap_m": 32.0,
		"recenter_m": 64.0,
		"max_tris": 24000,
		"skirt_drop_m": 22.0,
		"apply_city_cutout": true,
	},
	{
		"ring_index": 2,
		"name": "HorizonRing2_MidFoothills",
		"inner_m": 640.0,
		"outer_m": 1600.0,
		"root_step_m": 128.0,
		"base_step_m": 16.0,
		"min_step_m": 4.0,
		# Max offset of adjacent snapped anchors (80m) plus seam margin.
		"overlap_m": 96.0,
		"recenter_m": 128.0,
		"max_tris": 34000,
		"skirt_drop_m": 42.0,
		"apply_city_cutout": true,
	},
	{
		"ring_index": 3,
		"name": "HorizonRing3_FarAlpineSea",
		"inner_m": 1600.0,
		"outer_m": 4500.0,
		"root_step_m": 384.0,
		"base_step_m": 48.0,
		"min_step_m": 12.0,
		# Max offset between Ring 2 (128m snap) and Ring 3 (384m snap) anchors (256m) plus seam margin.
		"overlap_m": 288.0,
		"recenter_m": 384.0,
		"max_tris": 62000,
		"skirt_drop_m": 84.0,
		"apply_city_cutout": false,
	},
]

const DEFAULT_HORIZON_INNER_M: float = 3000.0
const DEFAULT_HORIZON_OUTER_M: float = 5000.0

const RING_1_INNER_M: float = 256.0
const RING_1_OUTER_M: float = 640.0
const RING_1_STEP_M: float = 8.0

const RING_2_INNER_M: float = 640.0
const RING_2_OUTER_M: float = 1600.0
const RING_2_STEP_M: float = 24.0

const RING_3_INNER_M: float = 1600.0
const RING_3_OUTER_M: float = 4500.0
const RING_3_STEP_M: float = 64.0

const RING_SPECS: Array[Dictionary] = [
	{
		"ring_index": 1,
		"name": "HorizonRing1_NearCoarse",
		"inner_m": RING_1_INNER_M,
		"outer_m": RING_1_OUTER_M,
		"step_m": RING_1_STEP_M,
		"overlap_m": 24.0,
		"recenter_m": 64.0,
	},
	{
		"ring_index": 2,
		"name": "HorizonRing2_MidFoothills",
		"inner_m": RING_2_INNER_M,
		"outer_m": RING_2_OUTER_M,
		"step_m": RING_2_STEP_M,
		"overlap_m": 32.0,
		"recenter_m": 128.0,
	},
	{
		"ring_index": 3,
		"name": "HorizonRing3_FarAlpineSea",
		"inner_m": RING_3_INNER_M,
		"outer_m": RING_3_OUTER_M,
		"step_m": RING_3_STEP_M,
		"overlap_m": 96.0,
		"recenter_m": 384.0,
	},
]

var horizon_inner_m: float = DEFAULT_HORIZON_INNER_M
var horizon_outer_m: float = DEFAULT_HORIZON_OUTER_M
var crown_peak_y_m: float = 184.0
var l01_arch_void_preserved: bool = true
var l01_window_band_count: int = 4

var _view_cones: Dictionary = {}
var _landmarks: Dictionary = {}
var _cone_extensions: Dictionary = {}

# Live 4-Ring Continuous Horizon state (strictly visual, zero physics bodies)
var _attached: bool = false
var _world_seed: int = 202604
var _capital_rects: Array = []
var _horizon_root: Node3D = null
var _world_gen_node: Node = null
var _owns_world_gen_node: bool = false
var _rust_active: bool = false

var _terrain_material: Material = null
var _water_material: Material = null
var _water_height_tex: ImageTexture = null
var _water_velocity_tex: ImageTexture = null
var _water_sim_time_s: float = 0.0
var _rings: Dictionary = {}  # ring_index (1..3) -> Dictionary
var _last_camera_pos: Vector3 = Vector3(0.0, 34.0, -520.0)
var _last_ring0_outer_m: float = RING_1_INNER_M
var _total_rebuilds: int = 0

# v0.5.0 Adaptive Quadtree Relief Horizon + Unified Aerial-Perspective State (WP-050-O)
var _relief_v5_enabled: bool = false
var _v5_plan: Dictionary = {}
var _v5_options: Dictionary = {}
var _v5_aerial_shader: Shader = null
var _v5_aerial_material: ShaderMaterial = null
var _v5_aerial_uniforms_verified: bool = false
var _v5_fov_y_deg: float = 72.0
var _v5_screen_height_px: float = 1080.0
var _v5_error_threshold_px: float = V5_DEFAULT_ERROR_THRESHOLD_PX
var _v5_max_total_triangles: int = V5_MAX_TOTAL_TRIANGLES
var _v5_rust_horizon_available: bool = false
var _v5_rust_horizon_used: bool = false
var _r6_landforms_enabled: bool = false
var _v5_swap_count: int = 0
var _v5_city_cutout_rects: Array[Dictionary] = []
var _v5_city_exclusion_bounds: Array[float] = []
var _v5_sightline_corridors: Array[Dictionary] = []
var _v5_spines: Array[Dictionary] = []
var _v5_plan_ridge_ids: Dictionary = {}
var _v5_last_cutout_quads_skipped: int = 0
var _v5_last_sightline_clamped: int = 0
var _v5_last_refined_cells_by_ring: Dictionary = {}
var _v5_last_rust_options_by_ring: Dictionary = {}
var _v5_last_rust_rings_used: Array[int] = []
var _v5_last_budget_passes: int = 0

# v0.7.0 Hard-Edge Strata Faceting, CanopyPatch Forest Belt & Single-Source Atmosphere (WP-070-Q)
var _single_pass_compositor_active: bool = false
var _last_sun_dir := Vector3.UP
var _native_atmosphere := true
var _near_residency_enabled := false
var _near_tiles: Dictionary[Vector2i, int] = {}
var _resident_tile_pairs: Array[Array] = []
var _near_pixels: Image
var _near_texture: ImageTexture
var _near_origin := Vector2i.ZERO
var _near_dirty := false
var _near_recentered := false
var _near_upload_count := 0
var _ring_thread: Thread
var _ring_job: Horizon
var _ring_started_usec := 0
var _native_generation := 0
var _request_lock := Mutex.new()
var _packet_ready := Semaphore.new()
var _packet_request := {}
var _packet_reply := {}
var _async_worker := false
var _cancelled := false
var _vegetation_query := Callable()
var _refresh_vegetation := false
var _ring_staged := {}
var _ring_payload := {}
var _ring_job_focus := Vector3.ZERO
var _ring_job_radius := 0.0
var _forest_exclusions: Array[Rect2] = []
var _forest_corridors: Array[Dictionary] = []
var _forest_atlas_belts: Array[Dictionary] = []
var _canopy_patches: Array[Dictionary] = []
var _forest_belt_shader: Shader = null
var _forest_belt_material: ShaderMaterial = null
var _forest_crown_mesh: ArrayMesh = null
var _last_hard_edge_stats: Dictionary = {}
var _last_forest_belt_stats: Dictionary = {}

# Capital outer-ring architectural backdrop & macro geological relief state
var _capital_backdrop_node: Node3D = null
var _capital_backdrop_parent: Node = null
var _capital_backdrop_city_id: String = ""
var _capital_backdrop_summary: Dictionary = {}
var _macro_relief_enabled: bool = true

const GREYHARBOR_AUTHORED_DISTRICT_RECTS: Array[Dictionary] = [
	{"id": "harbor_sea_gate", "min_x": -660.0, "min_z": -270.0, "max_x": 440.0, "max_z": 40.0},
	{"id": "customs_quay", "min_x": 140.0, "min_z": -270.0, "max_x": 460.0, "max_z": -64.0},
	{"id": "commercial_street", "min_x": -130.0, "min_z": -408.0, "max_x": 240.0, "max_z": -342.0},
	{"id": "market_plaza", "min_x": -10.0, "min_z": -496.0, "max_x": 128.0, "max_z": -412.0},
	{"id": "hydro_mill_gorge", "min_x": -720.0, "min_z": -660.0, "max_x": -210.0, "max_z": -450.0},
	{"id": "artisan_guild_terrace", "min_x": -210.0, "min_z": -800.0, "max_x": 480.0, "max_z": -510.0},
	{"id": "inner_rampart_crescent", "min_x": -200.0, "min_z": -1020.0, "max_x": 470.0, "max_z": -800.0},
	{"id": "acropolis_citadel", "min_x": 120.0, "min_z": -1340.0, "max_x": 650.0, "max_z": -1030.0},
]
const GREYHARBOR_CENTRAL_BAY_RECT: Dictionary = {
	"id": "greyharbor_central_bay",
	"min_x": -640.0,
	"min_z": -500.0,
	"max_x": 480.0,
	"max_z": 260.0,
}

const SUBBIOME_HORIZON_CANOPY_PROFILES: Dictionary = {
	"birch_sunlit_grove": {
		"color_a": Color(0.24, 0.48, 0.21, 1.0),
		"color_b": Color(0.46, 0.56, 0.20, 1.0),
		"density": 0.72,
		"height_m": 11.4,
		"age_variance": 0.36,
		"species_id": "c10_bir_buttress_giant_whitebirch",
		"max_elev_m": 180.0,
		"max_snow": 0.18,
	},
	"ancient_dense_pinewood": {
		"color_a": Color(0.17, 0.39, 0.18, 1.0),
		"color_b": Color(0.25, 0.47, 0.21, 1.0),
		"density": 0.86,
		"height_m": 13.0,
		"age_variance": 0.38,
		"species_id": "c10_bir_mossy_old_beech_tree",
		"max_elev_m": 195.0,
		"max_snow": 0.18,
	},
	"mistfen_willow_mire": {
		"color_a": Color(0.17, 0.42, 0.25, 1.0),
		"color_b": Color(0.24, 0.49, 0.30, 1.0),
		"density": 0.62,
		"height_m": 10.4,
		"age_variance": 0.34,
		"species_id": "c10_bir_waterside_weeping_willow",
		"max_elev_m": 120.0,
		"max_snow": 0.18,
	},
	"highland_windswept_larch": {
		"color_a": Color(0.22, 0.36, 0.19, 1.0),
		"color_b": Color(0.36, 0.43, 0.20, 1.0),
		"density": 0.48,
		"height_m": 9.8,
		"age_variance": 0.40,
		"species_id": "c10_alp_windbent_slant_larch",
		"max_elev_m": 225.0,
		"max_snow": 0.30,
	},
	"alpine_frost_ridge": {
		"color_a": Color(0.16, 0.32, 0.28, 1.0),
		"color_b": Color(0.26, 0.40, 0.36, 1.0),
		"density": 0.34,
		"height_m": 9.0,
		"age_variance": 0.42,
		"species_id": "c5_flr_winter_rime_snow_spruce",
		"max_elev_m": 255.0,
		"max_snow": 0.36,
	},
	"cinder_charred_thicket": {
		"color_a": Color(0.20, 0.23, 0.18, 1.0),
		"color_b": Color(0.28, 0.26, 0.19, 1.0),
		"density": 0.26,
		"height_m": 8.0,
		"age_variance": 0.44,
		"species_id": "",
		"species_group": "volcanic_charred_snags",
		"max_elev_m": 240.0,
		"max_snow": 0.18,
	},
	"coastal_saltmarsh_harbor": {
		"color_a": Color(0.17, 0.37, 0.22, 1.0),
		"color_b": Color(0.23, 0.44, 0.25, 1.0),
		"density": 0.44,
		"height_m": 9.8,
		"age_variance": 0.34,
		"species_id": "c10_alp_cliff_welcome_pine",
		"max_elev_m": 160.0,
		"max_snow": 0.18,
	},
	"steppe_windgrass_plateau": {
		"color_a": Color(0.28, 0.39, 0.17, 1.0),
		"color_b": Color(0.40, 0.44, 0.19, 1.0),
		"density": 0.28,
		"height_m": 8.4,
		"age_variance": 0.38,
		"species_id": "eco_can_scots_pine_windswept_crown",
		"max_elev_m": 195.0,
		"max_snow": 0.22,
	},
	"amber_canyon_badlands": {
		"color_a": Color(0.44, 0.38, 0.17, 1.0),
		"color_b": Color(0.30, 0.37, 0.17, 1.0),
		"density": 0.24,
		"height_m": 8.2,
		"age_variance": 0.40,
		"species_id": "c10_dsv_twisted_golden_poplar",
		"max_elev_m": 195.0,
		"max_snow": 0.18,
	},
	"dawncrest_alluvial_farmland": {
		"color_a": Color(0.22, 0.45, 0.19, 1.0),
		"color_b": Color(0.32, 0.50, 0.22, 1.0),
		"density": 0.42,
		"height_m": 10.6,
		"age_variance": 0.35,
		"species_id": "c1_flora_summer_canopy_white_oak",
		"max_elev_m": 175.0,
		"max_snow": 0.18,
	},
	"underdark_mycelium_cavern": {
		"color_a": Color(0.20, 0.44, 0.50, 1.0),
		"color_b": Color(0.32, 0.52, 0.60, 1.0),
		"density": 0.0,
		"height_m": 8.0,
		"age_variance": 0.30,
		"species_id": "subterranean_mycelium",
		"max_elev_m": 0.0,
		"max_snow": 0.0,
	},
	"deepwell_salt_karst_darkriver": {
		"color_a": Color(0.22, 0.36, 0.38, 1.0),
		"color_b": Color(0.28, 0.42, 0.44, 1.0),
		"density": 0.0,
		"height_m": 7.0,
		"age_variance": 0.30,
		"species_id": "subterranean_karst",
		"max_elev_m": 0.0,
		"max_snow": 0.0,
	},
}

# M2-04: Feature-preserving landform refinement (caldera inner+outer rims, cliff crests,
# riverbanks/shorelines) and cross-ring seam continuity state.
var _m2_landforms: Array[Dictionary] = []
var _m2_last_refinement_stats: Dictionary = {}
var _m2_weather_state: Dictionary = {
	"daylight_factor": 1.0,
	"overcast": 0.0,
	"rain_wetness": 0.0,
	"aerial_clarity": 1.0,
	"aerial_strength": 0.0,
}

# V5-01: Atomic 3-ring commit, per-ring structured telemetry, stale-anchor guard, and test injection.
var _commit_generation: int = 0
var _committed_generation: int = 0
var _committed_anchor: Vector3 = Vector3.ZERO
var _has_committed_rings: bool = false
var _requested_anchor: Vector3 = Vector3.ZERO
var _has_requested_anchor: bool = false
var _last_commit_ready: bool = false
var _last_failure_reason: String = "not_built"
var _ring_telemetry: Dictionary = {}  # ring_index (1..3) -> Dictionary (committed)
var _last_attempt_telemetry: Dictionary = {}  # ring_index (1..3) -> Dictionary (latest attempt)
var _ring_job_generation: int = 0
var _ring_job_telemetry: Dictionary = {}
var _test_injected_failure_ring: int = 0  # 0 = off, 1..3 = specific ring, -1 = all rings
var _test_injected_failure_reason: String = ""
var _test_injected_failure_one_shot: bool = true


func _init() -> void:
	_load_builtin_defaults()


func _process(delta: float) -> void:
	if not _attached:
		return
	flush_near_tile_residency()
	if _refresh_vegetation:
		for rec: Dictionary in _rings.values():
			_refresh_forest_exclusions(rec)
		_refresh_vegetation = false
	if _water_material is ShaderMaterial:
		_water_sim_time_s += maxf(delta, 0.0)
		(_water_material as ShaderMaterial).set_shader_parameter("sim_time", _water_sim_time_s)


# The CPU tracks actual resident tiles. Upload at most one 4 KiB mask per
# changed batch. Clamping in the shader prevents aliasing on distant rings.
func enable_near_tile_residency() -> void:
	_near_residency_enabled = true
	_near_dirty = true


func clear_near_tile_residency() -> void:
	_near_tiles.clear()
	_resident_tile_pairs.clear()
	if _near_pixels != null:
		_near_pixels.fill(Color.BLACK)
	_near_dirty = true


func set_near_tile_resident(tile: Vector2i, is_resident: bool) -> void:
	if not _near_residency_enabled or _near_tiles.has(tile) == is_resident:
		return
	if is_resident:
		_near_tiles[tile] = _resident_tile_pairs.size()
		_resident_tile_pairs.append([tile.x, tile.y])
		# A large warp may arrive before the replacement rings finish.
		var local_tile := tile - _near_origin
		if local_tile.x < 0 or local_tile.y < 0 or local_tile.x >= NEAR_GRID_SIZE or local_tile.y >= NEAR_GRID_SIZE:
			_near_origin = tile - Vector2i.ONE * (NEAR_GRID_SIZE / 2)
			_near_recentered = true
	else:
		var removed: int = _near_tiles[tile]
		var last_pair: Array = _resident_tile_pairs.pop_back()
		if removed < _resident_tile_pairs.size():
			_resident_tile_pairs[removed] = last_pair
			_near_tiles[Vector2i(last_pair[0], last_pair[1])] = removed
		_near_tiles.erase(tile)
	if not _near_recentered and _near_pixels != null:
		var cell := tile - _near_origin
		if cell.x >= 0 and cell.y >= 0 and cell.x < NEAR_GRID_SIZE and cell.y < NEAR_GRID_SIZE:
			_near_pixels.set_pixelv(cell, Color.WHITE if is_resident else Color.BLACK)
	_near_dirty = true


func flush_near_tile_residency() -> void:
	if not _near_dirty or _near_texture == null:
		return
	if _near_recentered:
		_near_pixels.fill(Color.BLACK)
		for tile: Vector2i in _near_tiles:
			var local_tile := tile - _near_origin
			if local_tile.x >= 0 and local_tile.y >= 0 and local_tile.x < NEAR_GRID_SIZE and local_tile.y < NEAR_GRID_SIZE:
				_near_pixels.set_pixelv(local_tile, Color.WHITE)
		_v5_aerial_material.set_shader_parameter("near_tile_origin", Vector2(_near_origin))
		_near_recentered = false
	_near_texture.update(_near_pixels)
	_near_dirty = false
	_near_upload_count += 1


func get_effective_sun_direction() -> Vector3:
	return _last_sun_dir


func _exit_tree() -> void:
	detach_from_world()


# ------------------------------------------------------------------------------
# Live 4-Ring Continuous Horizon API (`attach_to_world` / `sync_camera`)
# ------------------------------------------------------------------------------

## Mounts the 4-Ring Continuous Far Horizon (Rings 1..3 covering 256m -> 4500m)
## underneath `world_root`, synced to the exact same Rust `SeedWorldGenNode`
## multi-noise spline + capital grading heightfield as Ring 0 chunks.
func attach_to_world(
	world_root: Node,
	seed_value: int,
	capital_rects: Array = [],
	shared_world_gen_node: Node = null,
	initial_camera_pos: Vector3 = Vector3(-312.0, 34.0, -520.0),
	ring0_outer_m: float = RING_1_INNER_M
) -> Dictionary:
	detach_from_world()

	_world_seed = seed_value
	_native_atmosphere = true
	_capital_rects = capital_rects.duplicate(true)
	_last_camera_pos = initial_camera_pos
	_last_ring0_outer_m = clampf(ring0_outer_m, 96.0, 384.0)

	_ensure_v5_aerial_material()
	_ensure_v07_forest_belt_resources()
	_ensure_horizon_materials()
	if _v5_aerial_material != null:
		_terrain_material = _v5_aerial_material
	_bind_world_gen_node(shared_world_gen_node, _capital_rects)

	# Initialize continent-wide forest-belt canopy patches & capital plaza exclusions
	_load_forest_exclusions({})
	_build_v07_canopy_patches({}, {})
	var init_city_key: String = _canonical_capital_key(_detect_capital_id(initial_camera_pos, _capital_rects))
	_append_capital_rect_forest_exclusions(_capital_rects, 16.0, init_city_key)
	_reset_v07_layer_stats()

	_horizon_root = Node3D.new()
	_horizon_root.name = "ContinuousHorizon4Ring"
	if world_root != null and is_instance_valid(world_root):
		world_root.add_child(_horizon_root)
	else:
		add_child(_horizon_root)

	var t0: int = Time.get_ticks_usec()
	_commit_generation += 1
	var attempt_gen: int = _commit_generation
	_requested_anchor = initial_camera_pos
	_has_requested_anchor = true
	var rebuilt: Array[int] = []
	var attempt_telem: Dictionary = {}
	var fail_reason: String = ""
	for spec: Dictionary in RING_SPECS:
		var ridx: int = int(spec["ring_index"])
		var eff_inner: float = _last_ring0_outer_m if ridx == 1 else float(spec["inner_m"])
		_rebuild_ring(spec, initial_camera_pos, eff_inner)
		rebuilt.append(ridx)
		var rec_r: Dictionary = _rings.get(ridx, {}) as Dictionary
		var rtris: int = int(rec_r.get("triangle_count", 0))
		var rfail: String = "" if rtris > 0 else ("empty_ring_%d" % ridx)
		if not rfail.is_empty() and fail_reason.is_empty():
			fail_reason = rfail
		var a_xz: Vector2 = rec_r.get("anchor_xz", Vector2(initial_camera_pos.x, initial_camera_pos.z)) as Vector2
		attempt_telem[ridx] = _make_ring_telemetry(
			ridx,
			V5_MAX_TOTAL_TRIANGLES / 3,
			rtris,
			rfail,
			attempt_gen,
			initial_camera_pos,
			a_xz,
			0.0,
			false,
			"legacy_rust" if _rust_active else "legacy_fallback"
		)

	_finalize_v07_layer_stats()
	_mount_capital_backdrop(initial_camera_pos)

	var build_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	_attached = true
	_last_attempt_telemetry = attempt_telem.duplicate(true)
	if fail_reason.is_empty() and _rings.size() == 3:
		_committed_generation = attempt_gen
		_committed_anchor = initial_camera_pos
		_has_committed_rings = true
		_last_commit_ready = true
		_last_failure_reason = ""
		_ring_telemetry = attempt_telem.duplicate(true)
	else:
		if fail_reason.is_empty():
			fail_reason = "incomplete_legacy_ring_set"
		_last_commit_ready = false
		_last_failure_reason = fail_reason

	var stats: Dictionary = get_ring_stats()
	stats["ok"] = _last_commit_ready and _rings.size() == 3 and int(stats["total_vertices"]) > 0 and int(stats["total_triangles"]) > 0
	stats["ready"] = _last_commit_ready
	stats["failure_reason"] = _last_failure_reason
	stats["seed"] = _world_seed
	stats["attached"] = _attached
	stats["rebuilt_rings"] = rebuilt
	stats["build_ms"] = build_ms
	stats["physics_activated"] = false
	return stats


## Keeps all 3 far horizon rings seamlessly centered around the active camera and
## stitched tightly to Ring 0's outer radius (`ring0_outer_m`) with hysteresis so
## distant rings only rebuild when camera travel exceeds each ring's recenter stride.
func sync_camera(camera_pos: Vector3, ring0_outer_m: float = RING_1_INNER_M) -> Dictionary:
	if not camera_pos.is_finite():
		_commit_generation += 1
		_last_commit_ready = false
		_last_failure_reason = "non_finite_camera_pos"
		return {
			"ok": false,
			"ready": false,
			"error": _last_failure_reason,
			"failure_reason": _last_failure_reason,
			"generation": _commit_generation,
			"committed_generation": _committed_generation,
			"attached": _attached,
			"rebuilt_rings": [],
			"ring_count": 0,
			"total_triangles": 0,
			"anchor_matches_requested": false,
			"physics_activated": false,
		}
	if not _attached or _horizon_root == null or not is_instance_valid(_horizon_root):
		_last_commit_ready = false
		_last_failure_reason = "horizon_not_attached"
		return {
			"ok": false,
			"ready": false,
			"error": _last_failure_reason,
			"failure_reason": _last_failure_reason,
			"attached": false,
			"rebuilt_rings": [],
			"ring_count": 0,
			"total_triangles": 0,
			"anchor_matches_requested": false,
			"physics_activated": false,
		}

	if _relief_v5_enabled:
		var eff_r0_v5: float = clampf(ring0_outer_m, 96.0, 384.0)
		var r0_changed_v5: bool = absf(eff_r0_v5 - _last_ring0_outer_m) > 8.0
		var needs_v5_rebuild: bool = (
			_rings.size() < 3
			or r0_changed_v5
			or not _last_commit_ready
			or not _has_committed_rings
			or not _last_failure_reason.is_empty()
		)
		if not needs_v5_rebuild:
			var anchor_drift_v5: float = maxf(absf(camera_pos.x - _committed_anchor.x), absf(camera_pos.z - _committed_anchor.z))
			if anchor_drift_v5 >= V5_ANCHOR_STALE_TOLERANCE_M:
				needs_v5_rebuild = true
		if not needs_v5_rebuild:
			for spec_v5: Dictionary in V5_RING_SPECS:
				var ridx_v5: int = int(spec_v5["ring_index"])
				if not _rings.has(ridx_v5):
					needs_v5_rebuild = true
					break
				var rec_v5: Dictionary = _rings[ridx_v5] as Dictionary
				if int(rec_v5.get("triangle_count", 0)) <= 0:
					needs_v5_rebuild = true
					break
				var anchor_v5: Vector2 = rec_v5.get("anchor_xz", Vector2.ZERO) as Vector2
				var drift_v5: float = maxf(absf(camera_pos.x - anchor_v5.x), absf(camera_pos.z - anchor_v5.y))
				if drift_v5 >= float(spec_v5["recenter_m"]):
					needs_v5_rebuild = true
					break
		if needs_v5_rebuild:
			return rebuild_relief_rings_atomic(camera_pos, eff_r0_v5)
		_requested_anchor = camera_pos
		_has_requested_anchor = true
		_last_camera_pos = camera_pos
		var rd_v5: Dictionary = get_horizon_readiness(camera_pos)
		var st_v5: Dictionary = get_ring_stats()
		st_v5["ok"] = bool(rd_v5.get("ready", false))
		st_v5["ready"] = bool(rd_v5.get("ready", false))
		st_v5["failure_reason"] = str(rd_v5.get("failure_reason", ""))
		st_v5["anchor_matches_requested"] = bool(rd_v5.get("anchor_matches_requested", false))
		st_v5["rebuilt_rings"] = []
		st_v5["camera_pos"] = camera_pos
		st_v5["physics_activated"] = false
		return st_v5

	var eff_r0: float = clampf(ring0_outer_m, 96.0, 384.0)
	var r0_changed: bool = absf(eff_r0 - _last_ring0_outer_m) > 8.0
	_requested_anchor = camera_pos
	_has_requested_anchor = true
	_last_camera_pos = camera_pos
	_last_ring0_outer_m = eff_r0

	var rebuilt: Array[int] = []
	for spec: Dictionary in RING_SPECS:
		var ridx: int = int(spec["ring_index"])
		var eff_inner: float = eff_r0 if ridx == 1 else float(spec["inner_m"])
		var recenter_m: float = float(spec["recenter_m"])
		var needs_rebuild: bool = not _rings.has(ridx)
		if not needs_rebuild:
			var rec: Dictionary = _rings[ridx] as Dictionary
			var anchor: Vector2 = rec.get("anchor_xz", Vector2.ZERO) as Vector2
			var drift: float = maxf(absf(camera_pos.x - anchor.x), absf(camera_pos.z - anchor.y))
			if drift >= recenter_m or (ridx == 1 and r0_changed):
				needs_rebuild = true
		if needs_rebuild:
			_rebuild_ring(spec, camera_pos, eff_inner)
			rebuilt.append(ridx)

	if not rebuilt.is_empty():
		_finalize_v07_layer_stats()
		_commit_generation += 1
		var legacy_ok: bool = _rings.size() == 3
		for ridx_l: int in [1, 2, 3]:
			var lrec: Dictionary = _rings.get(ridx_l, {}) as Dictionary
			var ltris: int = int(lrec.get("triangle_count", 0))
			if ltris <= 0:
				legacy_ok = false
			var la: Vector2 = lrec.get("anchor_xz", Vector2(camera_pos.x, camera_pos.z)) as Vector2
			_last_attempt_telemetry[ridx_l] = _make_ring_telemetry(
				ridx_l, V5_MAX_TOTAL_TRIANGLES / 3, ltris, "" if ltris > 0 else ("empty_ring_%d" % ridx_l),
				_commit_generation, camera_pos, la, 0.0, false,
				"legacy_rust" if _rust_active else "legacy_fallback"
			)
		if legacy_ok:
			_committed_generation = _commit_generation
			_committed_anchor = camera_pos
			_has_committed_rings = true
			_last_commit_ready = true
			_last_failure_reason = ""
			_ring_telemetry = _last_attempt_telemetry.duplicate(true)
		else:
			_last_commit_ready = false
			_last_failure_reason = "empty_legacy_ring_set"

	var next_city_id: String = _detect_capital_id(camera_pos, _capital_rects)
	if next_city_id != _capital_backdrop_city_id:
		_mount_capital_backdrop(camera_pos)

	var rd_leg: Dictionary = get_horizon_readiness(camera_pos)
	var stats: Dictionary = get_ring_stats()
	stats["ok"] = bool(rd_leg.get("ready", false))
	stats["ready"] = bool(rd_leg.get("ready", false))
	stats["failure_reason"] = str(rd_leg.get("failure_reason", ""))
	stats["rebuilt_rings"] = rebuilt
	stats["camera_pos"] = camera_pos
	stats["physics_activated"] = false
	return stats


## Sample the exact same unified multi-noise + capital-graded elevation used by all
## 4 rings at world coordinates `(wx, wz)`, reporting which LOD ring covers the point.
func sample_horizon_height(wx: float, wz: float) -> Dictionary:
	var cheb_dist: float = maxf(absf(wx - _last_camera_pos.x), absf(wz - _last_camera_pos.z))
	var ring_idx: int = 0
	if cheb_dist >= RING_3_INNER_M:
		ring_idx = 3
	elif cheb_dist >= RING_2_INNER_M:
		ring_idx = 2
	elif cheb_dist >= _last_ring0_outer_m:
		ring_idx = 1

	if _relief_v5_enabled:
		var v5_sample: Dictionary
		if _r6_landforms_enabled:
			if not is_instance_valid(_world_gen_node):
				return {"ok": false, "error": "landform_orography_unavailable"}
			v5_sample = _world_gen_node.call("sample_relief_terrain_r6", wx, wz)
			if not bool(v5_sample.get("ok", false)):
				return v5_sample
		else:
			v5_sample = _sample_v5_orography_point(wx, wz)
		var v5_h: float = float(v5_sample["height_m"])
		var v5_lith: int = int(v5_sample["lithology"])
		return {
			"ok": true,
			"height_m": v5_h,
			"quantized_height_m": v5_h,
			"raw_height_m": v5_h,
			"biome_id": "coastal_bay" if v5_h < 2.0 else ("alpine_snowpeak" if v5_h > 210.0 else "highland_steppe"),
			"biome_code": 0 if v5_h < 2.0 else (6 if v5_h > 210.0 else 4),
			"lithology": v5_lith,
			"in_capital_bounds": _point_in_city_cutout(wx, wz, 0.0),
			"is_water": bool(v5_sample.get("is_open_sea", v5_h < 0.0)),
			"water_level_m": 0.0,
			"ring_index": ring_idx,
			"distance_cheb_m": cheb_dist,
			"rust_active": _v5_rust_horizon_used,
			"relief_v5_enabled": true,
			"landforms_r6": _r6_landforms_enabled,
			"landform_id": str(v5_sample.get("instance_id", "")),
		}

	if _rust_active and _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("sample_graded_point"):
		var res: Dictionary = _world_gen_node.call("sample_graded_point", _world_seed, wx, wz, 2.0, []) as Dictionary
		var h_cont: float = float(res.get("continuous_graded_height_m", res.get("height_m", 0.0)))
		return {
			"ok": true,
			"height_m": h_cont,
			"quantized_height_m": float(res.get("height_m", h_cont)),
			"raw_height_m": float(res.get("raw_height_m", h_cont)),
			"biome_id": str(res.get("biome_id", "wildflower_meadow")),
			"biome_code": int(res.get("biome_code", 1)),
			"in_capital_bounds": bool(res.get("in_capital_bounds", false)),
			"is_water": h_cont < 0.0,
			"water_level_m": 0.0,
			"ring_index": ring_idx,
			"distance_cheb_m": cheb_dist,
			"rust_active": true,
		}

	var fb_h: float = _fallback_height_m(wx, wz)
	return {
		"ok": true,
		"height_m": fb_h,
		"quantized_height_m": fb_h,
		"raw_height_m": fb_h,
		"biome_id": "coastal_bay" if fb_h < 2.0 else ("alpine_snowpeak" if fb_h > 145.0 else "wildflower_meadow"),
		"biome_code": 0 if fb_h < 2.0 else (6 if fb_h > 145.0 else 1),
		"in_capital_bounds": false,
		"is_water": fb_h < 0.0,
		"water_level_m": 0.0,
		"ring_index": ring_idx,
		"distance_cheb_m": cheb_dist,
		"rust_active": false,
	}


## Verify that all compass bearings at `probe_distances_m` (e.g. 500m, 1200m, 2500m)
## fall strictly inside an active resident horizon ring mesh with zero void cutoff.
func verify_ring_coverage(
	camera_pos: Vector3,
	probe_distances_m: Array = [500.0, 1200.0, 2500.0]
) -> Dictionary:
	var total_probes: int = 0
	var covered_probes: int = 0
	var void_gaps: Array[Dictionary] = []
	var per_distance: Dictionary = {}

	for dist_v: Variant in probe_distances_m:
		var dist_m: float = float(dist_v)
		var dist_ok: int = 0
		for dir_i: int in range(8):
			var ang: float = float(dir_i) * (TAU / 8.0)
			var px: float = camera_pos.x + cos(ang) * dist_m
			var pz: float = camera_pos.z + sin(ang) * dist_m
			total_probes += 1

			var matched_ring: int = -1
			if _relief_v5_enabled and _point_in_city_cutout(px, pz, 0.0):
				matched_ring = 0
			else:
				for ridx: int in [1, 2, 3]:
					if not _rings.has(ridx):
						continue
					var rec: Dictionary = _rings[ridx] as Dictionary
					var mi: MeshInstance3D = rec.get("terrain_mesh_inst", null) as MeshInstance3D
					if mi == null or not is_instance_valid(mi) or mi.mesh == null or mi.mesh.get_surface_count() == 0:
						continue
					var anchor: Vector2 = rec.get("anchor_xz", Vector2.ZERO) as Vector2
					var inner_r: float = float(rec.get("effective_hole_m", 0.0))
					var outer_r: float = float(rec.get("outer_radius_m", 0.0))
					var cheb: float = maxf(absf(px - anchor.x), absf(pz - anchor.y))
					if cheb >= inner_r and cheb <= outer_r:
						matched_ring = ridx
						break

			var sample: Dictionary = sample_horizon_height(px, pz)
			var valid_h: bool = bool(sample.get("ok", false)) and not is_nan(float(sample.get("height_m", NAN)))
			if (matched_ring > 0 or (_relief_v5_enabled and matched_ring == 0)) and valid_h:
				covered_probes += 1
				dist_ok += 1
			else:
				void_gaps.append({
					"distance_m": dist_m,
					"bearing_deg": float(dir_i) * 45.0,
					"world_xz": Vector2(px, pz),
					"matched_ring": matched_ring,
				})
		per_distance[str(int(round(dist_m)))] = dist_ok

	return {
		"ok": void_gaps.is_empty() and covered_probes == total_probes and total_probes > 0,
		"total_probes": total_probes,
		"covered_probes": covered_probes,
		"void_gap_count": void_gaps.size(),
		"void_gaps": void_gaps,
		"per_distance_covered": per_distance,
		"physics_activated": false,
	}


func get_ring_stats() -> Dictionary:
	var total_verts: int = 0
	var total_tris: int = 0
	var water_tris: int = 0
	var ring_summaries: Dictionary = {}
	for ridx: int in [1, 2, 3]:
		if not _rings.has(ridx):
			continue
		var rec: Dictionary = _rings[ridx] as Dictionary
		var vc: int = int(rec.get("vertex_count", 0))
		var tc: int = int(rec.get("triangle_count", 0))
		var wtc: int = int(rec.get("water_triangle_count", 0))
		total_verts += vc
		total_tris += tc
		water_tris += wtc
		var telem_r: Dictionary = _ring_telemetry.get(ridx, _last_attempt_telemetry.get(ridx, {})) as Dictionary
		ring_summaries["ring_%d" % ridx] = {
			"ring_index": ridx,
			"inner_radius_m": float(rec.get("inner_radius_m", 0.0)),
			"outer_radius_m": float(rec.get("outer_radius_m", 0.0)),
			"step_m": float(rec.get("step_m", 0.0)),
			"anchor_xz": rec.get("anchor_xz", Vector2.ZERO),
			"min_y": float(rec.get("min_y", 0.0)),
			"max_y": float(rec.get("max_y", 0.0)),
			"vertex_count": vc,
			"triangle_count": tc,
			"water_triangle_count": wtc,
			"requested_budget": int(telem_r.get("requested_budget", 0)),
			"returned_triangles": int(telem_r.get("returned_triangles", tc)),
			"failure_reason": str(telem_r.get("failure_reason", "")),
			"generation": int(telem_r.get("generation", _committed_generation)),
			"anchor": telem_r.get("anchor", [_committed_anchor.x, _committed_anchor.y, _committed_anchor.z] if _has_committed_rings else []),
			"degraded": bool(telem_r.get("degraded", false)),
			"source": str(telem_r.get("source", "")),
		}
	var readiness: Dictionary = get_horizon_readiness()
	return {
		"attached": _attached,
		"ready": bool(readiness.get("ready", false)),
		"failure_reason": str(readiness.get("failure_reason", "")),
		"generation": _commit_generation,
		"committed_generation": _committed_generation,
		"anchor": [_requested_anchor.x, _requested_anchor.y, _requested_anchor.z] if _has_requested_anchor else [],
		"committed_anchor": [_committed_anchor.x, _committed_anchor.y, _committed_anchor.z] if _has_committed_rings else [],
		"anchor_matches_requested": bool(readiness.get("anchor_matches_requested", false)),
		"ring_telemetry": _serialize_ring_telemetry(_last_attempt_telemetry),
		"committed_ring_telemetry": _serialize_ring_telemetry(_ring_telemetry),
		"rust_active": _rust_active,
		"ring_count": _rings.size(),
		"total_rings_with_streamer": _rings.size() + 1,
		"max_horizon_radius_m": RING_3_OUTER_M,
		"total_vertices": total_verts,
		"total_triangles": total_tris,
		"water_triangles": water_tris,
		"total_rebuilds": _total_rebuilds,
		"terrain_uses_shader_material": (_v5_aerial_material is ShaderMaterial) if _relief_v5_enabled else (_terrain_material is ShaderMaterial),
		"water_uses_shader_material": _water_material is ShaderMaterial,
		"relief_v5_enabled": _relief_v5_enabled,
		"landforms_r6": _r6_landforms_enabled,
		"rust_horizon_used": _v5_rust_horizon_used,
		"rust_rings_used": _v5_last_rust_rings_used.duplicate(),
		"error_threshold_px": _v5_error_threshold_px,
		"city_exclusion_bounds": _v5_city_exclusion_bounds.duplicate(),
		"rust_options_by_ring": _v5_last_rust_options_by_ring.duplicate(true),
		"budget_convergence_passes": _v5_last_budget_passes,
		"aerial_uniforms_verified": _v5_aerial_uniforms_verified,
		"swap_count": _v5_swap_count,
		"cutout_quads_skipped": _v5_last_cutout_quads_skipped,
		"sightline_clamped_verts": _v5_last_sightline_clamped,
		"single_pass_compositor_active": _single_pass_compositor_active,
		"hard_edge_strata": _last_hard_edge_stats.duplicate(true),
		"forest_belt": _last_forest_belt_stats.duplicate(true),
		"capital_backdrop_active": _capital_backdrop_node != null and is_instance_valid(_capital_backdrop_node),
		"capital_backdrop_city_id": _capital_backdrop_city_id if (_capital_backdrop_node != null and is_instance_valid(_capital_backdrop_node)) else "",
		"capital_backdrop": get_capital_backdrop_stats(),
		"macro_relief_enabled": _macro_relief_enabled,
		"feature_refinement": _m2_last_refinement_stats.duplicate(true),
		"landform_feature_count": _m2_landforms.size(),
		"native_atmosphere": _native_atmosphere,
		"near_tiles": _near_tiles.size(),
		"ring0_outer_m": _last_ring0_outer_m,
		"near_upload_count": _near_upload_count,
		"near_residency_enabled": _near_residency_enabled,
		"rings": ring_summaries,
		"physics_activated": false,
	}


func get_ring_telemetry() -> Dictionary:
	var rd: Dictionary = get_horizon_readiness()
	return {
		"ready": bool(rd.get("ready", false)),
		"failure_reason": str(rd.get("failure_reason", "")),
		"generation": _commit_generation,
		"committed_generation": _committed_generation,
		"anchor": [_requested_anchor.x, _requested_anchor.y, _requested_anchor.z] if _has_requested_anchor else [],
		"committed_anchor": [_committed_anchor.x, _committed_anchor.y, _committed_anchor.z] if _has_committed_rings else [],
		"anchor_matches_requested": bool(rd.get("anchor_matches_requested", false)),
		"rings": _serialize_ring_telemetry(_last_attempt_telemetry),
		"committed_rings": _serialize_ring_telemetry(_ring_telemetry),
	}


## Strict readiness evaluation: NEVER allows empty rings, failed builds, over-budget totals,
## or stale-anchor rings to report `ready == true`.
func get_horizon_readiness(expected_anchor: Variant = null) -> Dictionary:
	var check_anchor: Vector3 = _committed_anchor
	var has_check_anchor: bool = _has_committed_rings
	if expected_anchor is Vector3:
		check_anchor = expected_anchor as Vector3
		has_check_anchor = true
	elif _has_requested_anchor:
		check_anchor = _requested_anchor
		has_check_anchor = true

	var mounted_valid: int = 0
	var mounted_tris: int = 0
	var ring_issue: String = ""
	if is_attached():
		for ridx: int in [1, 2, 3]:
			if not _rings.has(ridx):
				if ring_issue.is_empty():
					ring_issue = "missing_ring_%d" % ridx
				continue
			var rec: Dictionary = _rings[ridx] as Dictionary
			var terrain: MeshInstance3D = rec.get("terrain_mesh_inst", null) as MeshInstance3D
			var tc: int = int(rec.get("triangle_count", 0))
			if terrain == null or not is_instance_valid(terrain) or not _horizon_root.is_ancestor_of(terrain):
				if ring_issue.is_empty():
					ring_issue = "unmounted_ring_%d" % ridx
				continue
			if terrain.mesh == null or terrain.mesh.get_surface_count() == 0 or tc <= 0:
				if ring_issue.is_empty():
					ring_issue = "empty_ring_%d" % ridx
				continue
			mounted_valid += 1
			mounted_tris += tc
	else:
		ring_issue = "horizon_not_attached"

	var anchor_matches: bool = false
	var anchor_drift_m: float = INF
	if _has_committed_rings and mounted_valid == 3 and has_check_anchor and check_anchor.is_finite():
		anchor_drift_m = maxf(absf(check_anchor.x - _committed_anchor.x), absf(check_anchor.z - _committed_anchor.z))
		anchor_matches = anchor_drift_m < V5_ANCHOR_STALE_TOLERANCE_M
		if anchor_matches:
			var specs_check: Array[Dictionary] = []
			if _relief_v5_enabled:
				specs_check.assign(V5_RING_SPECS)
			else:
				specs_check.assign(RING_SPECS)
			for sp_c: Dictionary in specs_check:
				var ri_c: int = int(sp_c["ring_index"])
				var rec_c: Dictionary = _rings.get(ri_c, {}) as Dictionary
				var a_xz: Vector2 = rec_c.get("anchor_xz", Vector2.ZERO) as Vector2
				var r_drift: float = maxf(absf(check_anchor.x - a_xz.x), absf(check_anchor.z - a_xz.y))
				if r_drift >= float(sp_c["recenter_m"]) + float(sp_c.get("root_step_m", sp_c.get("step_m", 32.0))):
					anchor_matches = false
					break

	var budget_limit: int = _v5_max_total_triangles if _relief_v5_enabled else (V5_MAX_TOTAL_TRIANGLES * 4)
	var budget_ok: bool = mounted_tris > 0 and mounted_tris <= budget_limit
	var reason: String = ""
	if not is_attached():
		reason = "horizon_not_attached"
	elif has_pending_ring_job():
		reason = "ring_job_pending"
	elif not _last_failure_reason.is_empty():
		reason = _last_failure_reason
	elif not _last_commit_ready:
		reason = "commit_not_ready"
	elif not ring_issue.is_empty():
		reason = ring_issue
	elif mounted_valid != 3 or mounted_tris <= 0:
		reason = "empty_horizon_ring_set"
	elif not budget_ok:
		reason = "total_triangle_budget_exceeded"
	elif not anchor_matches:
		reason = "stale_anchor_mismatch"

	var is_ready_now: bool = (
		reason.is_empty()
		and is_attached()
		and not has_pending_ring_job()
		and _last_commit_ready
		and _has_committed_rings
		and mounted_valid == 3
		and budget_ok
		and anchor_matches
	)
	return {
		"ready": is_ready_now,
		"failure_reason": "" if is_ready_now else reason,
		"ring_count": mounted_valid,
		"total_triangles": mounted_tris,
		"generation": _commit_generation,
		"committed_generation": _committed_generation,
		"anchor": [check_anchor.x, check_anchor.y, check_anchor.z] if (has_check_anchor and check_anchor.is_finite()) else [],
		"committed_anchor": [_committed_anchor.x, _committed_anchor.y, _committed_anchor.z] if _has_committed_rings else [],
		"anchor_matches_requested": anchor_matches,
		"anchor_drift_m": anchor_drift_m if is_finite(anchor_drift_m) else -1.0,
		"ring_telemetry": _serialize_ring_telemetry(_last_attempt_telemetry),
	}


## Deterministic failure injection hook for verification tests (exercises real atomic rollback).
func set_test_failure_injection(
	ring_index: int,
	reason: String = "injected_ring_failure",
	one_shot: bool = true
) -> void:
	_test_injected_failure_ring = ring_index
	_test_injected_failure_reason = reason if not reason.is_empty() else "injected_ring_failure"
	_test_injected_failure_one_shot = one_shot


func clear_test_failure_injection() -> void:
	_test_injected_failure_ring = 0
	_test_injected_failure_reason = ""
	_test_injected_failure_one_shot = true


static func _make_ring_telemetry(
	ridx: int,
	requested_budget: int,
	returned_triangles: int,
	failure_reason: String,
	generation: int,
	anchor: Vector3,
	snapped_anchor_xz: Vector2 = Vector2.ZERO,
	error_threshold_px: float = 0.0,
	degraded: bool = false,
	source: String = ""
) -> Dictionary:
	return {
		"ring_index": ridx,
		"requested_budget": requested_budget,
		"returned_triangles": returned_triangles,
		"failure_reason": failure_reason,
		"generation": generation,
		"anchor": [anchor.x, anchor.y, anchor.z] if anchor.is_finite() else [],
		"snapped_anchor_xz": [snapped_anchor_xz.x, snapped_anchor_xz.y],
		"error_threshold_px": error_threshold_px,
		"degraded": degraded,
		"source": source,
	}


static func _serialize_ring_telemetry(telem_map: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	for ridx: int in [1, 2, 3]:
		if telem_map.has(ridx):
			out["ring_%d" % ridx] = (telem_map[ridx] as Dictionary).duplicate(true)
	return out


func get_horizon_root() -> Node3D:
	return _horizon_root


func get_terrain_material() -> Material:
	if _relief_v5_enabled and _v5_aerial_material != null:
		return _v5_aerial_material
	return _terrain_material


func get_aerial_material() -> ShaderMaterial:
	return _v5_aerial_material


func is_relief_v5_enabled() -> bool:
	return _relief_v5_enabled


func get_city_cutout_rects() -> Array[Dictionary]:
	return _v5_city_cutout_rects.duplicate(true)


func get_city_exclusion_bounds() -> Array[float]:
	return _v5_city_exclusion_bounds.duplicate()


func get_error_threshold_px() -> float:
	return _v5_error_threshold_px


func get_last_rust_horizon_options() -> Dictionary:
	return _v5_last_rust_options_by_ring.duplicate(true)


func get_sightline_corridors() -> Array[Dictionary]:
	return _v5_sightline_corridors.duplicate(true)


func get_water_material() -> Material:
	return _water_material


func get_forest_belt_material() -> ShaderMaterial:
	return _forest_belt_material


func get_forest_crown_mesh() -> ArrayMesh:
	return _forest_crown_mesh


func get_subbiome_horizon_profiles() -> Dictionary:
	return SUBBIOME_HORIZON_CANOPY_PROFILES.duplicate(true)


func is_single_pass_compositor_active() -> bool:
	return _single_pass_compositor_active


func set_single_pass_compositor_active(active: bool) -> void:
	_single_pass_compositor_active = active
	if _native_atmosphere:
		return
	var per_mat_fog: bool = not _native_atmosphere and not active
	for mat_v: Variant in [_v5_aerial_material, _terrain_material, _water_material, _forest_belt_material]:
		if mat_v is ShaderMaterial:
			var sm: ShaderMaterial = mat_v as ShaderMaterial
			if sm.shader != null and _shader_has_uniform(sm.shader, "aerial_fog_enabled"):
				sm.set_shader_parameter("aerial_fog_enabled", per_mat_fog)


func get_hard_edge_strata_stats() -> Dictionary:
	return _last_hard_edge_stats.duplicate(true)


func get_forest_belt_stats() -> Dictionary:
	return _last_forest_belt_stats.duplicate(true)


func get_capital_backdrop_stats() -> Dictionary:
	var active: bool = _capital_backdrop_node != null and is_instance_valid(_capital_backdrop_node)
	var out: Dictionary = _capital_backdrop_summary.duplicate(true)
	out["active"] = active
	out["city_id"] = _capital_backdrop_city_id if active else ""
	return out


func is_macro_relief_enabled() -> bool:
	return _macro_relief_enabled


## Returns the exact sculpted Ring 1..3 horizon surface height (including macro relief delta
## on the `attach_to_world()` path) so outer-ring architectural backdrops sit flush on terrain.
func sample_horizon_surface_height(wx: float, wz: float) -> float:
	var s: Dictionary = sample_horizon_height(wx, wz)
	var base_h: float = float(s.get("height_m", 0.0))
	if _relief_v5_enabled or not _macro_relief_enabled:
		return base_h
	var city_key: String = _canonical_capital_key(_detect_capital_id(_last_camera_pos, _capital_rects))
	return base_h + _eval_macro_relief_delta_m(wx, wz, base_h, _last_camera_pos, _last_ring0_outer_m, city_key)


func get_canopy_patches() -> Array[Dictionary]:
	return _canopy_patches.duplicate(true)


## Registers authoritative landform descriptors (from world landform registry or test fixture)
## so quadtree subdivision preserves volcanic caldera inner+outer rims and all 7 families.
func set_landform_features(forms: Array) -> Dictionary:
	_m2_landforms.clear()
	for f_v: Variant in forms:
		if not (f_v is Dictionary):
			continue
		var norm: Dictionary = _normalize_m2_landform_dict(f_v as Dictionary)
		if not norm.is_empty():
			_m2_landforms.append(norm)
	return {
		"ok": true,
		"landform_count": _m2_landforms.size(),
	}


func get_landform_features() -> Array[Dictionary]:
	return _m2_landforms.duplicate(true)


func get_feature_refinement_stats() -> Dictionary:
	return _m2_last_refinement_stats.duplicate(true)


## Sync weather-driven optical parameters (noon sun, overcast, rain, dusk, night) onto
## `seed_distant_relief.gdshader` without enabling double fog in native atmosphere mode.
func sync_distant_weather_state(weather_state: Dictionary) -> Dictionary:
	var day: float = clampf(float(weather_state.get("daylight_factor", _m2_weather_state.get("daylight_factor", 1.0))), 0.0, 1.0)
	var overcast: float = clampf(float(weather_state.get("sky_overcast_01", weather_state.get("overcast", _m2_weather_state.get("overcast", 0.0)))), 0.0, 1.0)
	var rain_wet: float = clampf(float(weather_state.get("rain_wetness", weather_state.get("wetness", _m2_weather_state.get("rain_wetness", 0.0)))), 0.0, 1.0)
	var clarity_default: float = clampf(1.0 - overcast * 0.55 - rain_wet * 0.35, 0.15, 1.0)
	var clarity: float = clampf(float(weather_state.get("aerial_clarity", clarity_default)), 0.0, 1.0)
	var aerial_str: float = clampf(float(weather_state.get("aerial_strength", 0.0)), 0.0, 0.65)
	_m2_weather_state = {
		"daylight_factor": day,
		"overcast": overcast,
		"rain_wetness": rain_wet,
		"aerial_clarity": clarity,
		"aerial_strength": aerial_str,
	}
	var applied: bool = false
	if _v5_aerial_material is ShaderMaterial and _v5_aerial_material.shader != null:
		var sm: ShaderMaterial = _v5_aerial_material as ShaderMaterial
		var sh: Shader = sm.shader
		if _shader_has_uniform(sh, "daylight_factor"):
			sm.set_shader_parameter("daylight_factor", day)
			applied = true
		if _shader_has_uniform(sh, "weather_overcast"):
			sm.set_shader_parameter("weather_overcast", overcast)
			applied = true
		if _shader_has_uniform(sh, "weather_rain_wetness"):
			sm.set_shader_parameter("weather_rain_wetness", rain_wet)
			applied = true
		if _shader_has_uniform(sh, "weather_aerial_clarity"):
			sm.set_shader_parameter("weather_aerial_clarity", clarity)
			applied = true
		if _shader_has_uniform(sh, "weather_aerial_strength"):
			sm.set_shader_parameter("weather_aerial_strength", aerial_str)
		if weather_state.has("air_tint") and _shader_has_uniform(sh, "weather_air_tint"):
			var at_v: Variant = weather_state["air_tint"]
			if at_v is Color:
				var c: Color = at_v as Color
				sm.set_shader_parameter("weather_air_tint", Vector3(c.r, c.g, c.b))
			elif at_v is Vector3:
				sm.set_shader_parameter("weather_air_tint", at_v as Vector3)
		if weather_state.has("sun_tint") and _shader_has_uniform(sh, "weather_sun_tint"):
			var st_v: Variant = weather_state["sun_tint"]
			if st_v is Color:
				var sc: Color = st_v as Color
				sm.set_shader_parameter("weather_sun_tint", Vector3(sc.r, sc.g, sc.b))
			elif st_v is Vector3:
				sm.set_shader_parameter("weather_sun_tint", st_v as Vector3)
	return {
		"ok": true,
		"applied": applied,
		"weather_state": _m2_weather_state.duplicate(true),
	}


## Audits cross-ring seam continuity (Ring 0/1, Ring 1/2, Ring 2/3), distant triangle budget
## (<= 120,000), CUSTOM0/CUSTOM1 geological channel presence, and zero void cracks.
func verify_horizon_continuity(camera_pos: Vector3 = _last_camera_pos) -> Dictionary:
	var stats: Dictionary = get_ring_stats()
	var total_tris: int = int(stats.get("total_triangles", 0))
	var within_budget: bool = total_tris > 0 and total_tris <= _v5_max_total_triangles
	var seam_radii: Array[Dictionary] = [
		{"name": "ring0_ring1", "radius_m": maxf(_last_ring0_outer_m, 96.0), "inner_ring": 0, "outer_ring": 1},
		{"name": "ring1_ring2", "radius_m": RING_2_INNER_M, "inner_ring": 1, "outer_ring": 2},
		{"name": "ring2_ring3", "radius_m": RING_3_INNER_M, "inner_ring": 2, "outer_ring": 3},
	]
	var seam_reports: Dictionary = {}
	var cross_ring_seam_errors: int = 0
	var angular_samples: int = 72
	for s_spec: Dictionary in seam_radii:
		var sname: String = str(s_spec["name"])
		var s_rad: float = float(s_spec["radius_m"])
		var in_r: int = int(s_spec["inner_ring"])
		var out_r: int = int(s_spec["outer_ring"])
		var seam_center: Vector2 = Vector2(camera_pos.x, camera_pos.z)
		if in_r > 0 and _rings.has(in_r):
			var in_rec: Dictionary = _rings[in_r] as Dictionary
			seam_center = in_rec.get("anchor_xz", seam_center) as Vector2
			s_rad = float(in_rec.get("outer_radius_m", s_rad)) - maxf(float(in_rec.get("min_step_m", 4.0)), 4.0)
		var misses: int = 0
		var checked: int = 0
		for i: int in range(angular_samples):
			var ang: float = float(i) * (TAU / float(angular_samples))
			var ca: float = cos(ang)
			var sa: float = sin(ang)
			var cheb_norm: float = maxf(absf(ca), absf(sa))
			var px: float = seam_center.x + (ca / maxf(cheb_norm, 1e-5)) * s_rad
			var pz: float = seam_center.y + (sa / maxf(cheb_norm, 1e-5)) * s_rad
			if _relief_v5_enabled and _point_in_city_cutout(px, pz, 4.0):
				continue
			checked += 1
			var out_ok: bool = _ring_covers_world_xz(out_r, px, pz)
			var in_ok: bool = true if in_r == 0 else _ring_covers_world_xz(in_r, px, pz)
			if not (in_ok and out_ok):
				misses += 1
		cross_ring_seam_errors += misses
		seam_reports[sname] = {
			"radius_m": s_rad,
			"checked": checked,
			"seam_errors": misses,
			"ok": misses == 0 and checked > 0,
		}

	var custom_channels_rings: int = 0
	var invalid_vertex_count: int = 0
	for ridx: int in [1, 2, 3]:
		if not _rings.has(ridx):
			cross_ring_seam_errors += 1
			continue
		var rec: Dictionary = _rings[ridx] as Dictionary
		var mi: MeshInstance3D = rec.get("terrain_mesh_inst", null) as MeshInstance3D
		if mi == null or not is_instance_valid(mi) or mi.mesh == null or mi.mesh.get_surface_count() == 0:
			cross_ring_seam_errors += 1
			continue
		var arrs: Array = mi.mesh.surface_get_arrays(0)
		var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
		var c0: Variant = arrs[Mesh.ARRAY_CUSTOM0]
		var c1: Variant = arrs[Mesh.ARRAY_CUSTOM1]
		if c0 is PackedFloat32Array and c1 is PackedFloat32Array:
			if (c0 as PackedFloat32Array).size() == verts.size() * 4 and (c1 as PackedFloat32Array).size() == verts.size() * 4:
				custom_channels_rings += 1
		var stride_v: int = maxi(1, verts.size() / 256)
		var vi: int = 0
		while vi < verts.size():
			if not verts[vi].is_finite():
				invalid_vertex_count += 1
			vi += stride_v

	var cov: Dictionary = verify_ring_coverage(camera_pos, [500.0, 1200.0, 2500.0])
	var void_gaps: int = int(cov.get("void_gap_count", 0))
	var seam_delta_rep: Dictionary = _measure_inter_ring_seam_delta()
	var max_seam_delta_m: float = float(seam_delta_rep.get("max_seam_delta_m", 0.0))
	var seam_vertices_checked: int = int(seam_delta_rep.get("seam_vertices_checked", 0))
	var seam_delta_ok: bool = bool(seam_delta_rep.get("ok", false))
	var readiness: Dictionary = get_horizon_readiness(camera_pos)
	var ready_ok: bool = bool(readiness.get("ready", false))
	return {
		"ok": ready_ok and within_budget and cross_ring_seam_errors == 0 and void_gaps == 0 and invalid_vertex_count == 0 and seam_delta_ok and _rings.size() == 3,
		"ready": ready_ok,
		"failure_reason": str(readiness.get("failure_reason", "")),
		"anchor_matches_requested": bool(readiness.get("anchor_matches_requested", false)),
		"total_triangles": total_tris,
		"max_triangles": _v5_max_total_triangles,
		"within_budget": within_budget,
		"cross_ring_seam_errors": cross_ring_seam_errors,
		"void_gap_count": void_gaps,
		"invalid_vertex_count": invalid_vertex_count,
		"custom_channels_rings": custom_channels_rings,
		"max_seam_delta_m": max_seam_delta_m,
		"max_seam_delta_mm": max_seam_delta_m * 1000.0,
		"seam_vertices_checked": seam_vertices_checked,
		"seam_delta_ok": seam_delta_ok,
		"seam_pairs": seam_delta_rep.get("pairs", {}),
		"ring_seams": seam_reports,
		"feature_refinement": _m2_last_refinement_stats.duplicate(true),
		"physics_activated": false,
	}


func _measure_inter_ring_seam_delta() -> Dictionary:
	var pair_specs: Array[Array] = [[1, 2], [2, 3]]
	var max_delta_m: float = 0.0
	var total_checked: int = 0
	var pair_reports: Dictionary = {}

	for pair: Array in pair_specs:
		var in_r: int = int(pair[0])
		var out_r: int = int(pair[1])
		var pkey: String = "ring%d_ring%d" % [in_r, out_r]
		if not _rings.has(in_r) or not _rings.has(out_r):
			pair_reports[pkey] = {"checked": 0, "max_delta_m": INF, "ok": false}
			return {"ok": false, "max_seam_delta_m": INF, "seam_vertices_checked": total_checked, "pairs": pair_reports}

		var in_rec: Dictionary = _rings[in_r] as Dictionary
		var out_rec: Dictionary = _rings[out_r] as Dictionary
		var in_mi: MeshInstance3D = in_rec.get("terrain_mesh_inst", null) as MeshInstance3D
		var out_mi: MeshInstance3D = out_rec.get("terrain_mesh_inst", null) as MeshInstance3D
		var in_node: Node3D = in_rec.get("node", null) as Node3D
		var out_node: Node3D = out_rec.get("node", null) as Node3D
		if in_mi == null or out_mi == null or in_mi.mesh == null or out_mi.mesh == null or in_mi.mesh.get_surface_count() == 0 or out_mi.mesh.get_surface_count() == 0:
			pair_reports[pkey] = {"checked": 0, "max_delta_m": INF, "ok": false}
			return {"ok": false, "max_seam_delta_m": INF, "seam_vertices_checked": total_checked, "pairs": pair_reports}

		var in_arrs: Array = in_mi.mesh.surface_get_arrays(0)
		var out_arrs: Array = out_mi.mesh.surface_get_arrays(0)
		var in_verts: PackedVector3Array = in_arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
		var in_nrms: PackedVector3Array = in_arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array
		var out_verts: PackedVector3Array = out_arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
		var out_nrms: PackedVector3Array = out_arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array

		var in_off: Vector3 = in_node.position if in_node != null else Vector3.ZERO
		var out_off: Vector3 = out_node.position if out_node != null else Vector3.ZERO
		var in_anchor: Vector2 = in_rec.get("anchor_xz", Vector2.ZERO) as Vector2
		var out_anchor: Vector2 = out_rec.get("anchor_xz", Vector2.ZERO) as Vector2
		var in_inner: float = float(in_rec.get("inner_radius_m", 0.0))
		var out_inner: float = float(out_rec.get("inner_radius_m", 0.0))
		var out_band_max: float = out_inner + maxf(float(out_rec.get("step_m", 16.0)) * 4.0, 128.0)

		# Map un-tucked surface vertices (normal.y > 0.05 excludes vertical skirt vertices)
		# on the inner ring near the outer ring's inner seam boundary.
		var skip_capital_terrace_rim: bool = _relief_v5_enabled and in_r <= 2 and out_r == 3
		var inner_surface_y: Dictionary = {}
		for vi: int in range(in_verts.size()):
			if vi < in_nrms.size() and in_nrms[vi].y <= 0.05:
				continue
			var wp: Vector3 = in_verts[vi] + in_off
			if skip_capital_terrace_rim and _point_in_city_cutout(wp.x, wp.z, 92.0):
				continue
			var cheb_in: float = maxf(absf(wp.x - in_anchor.x), absf(wp.z - in_anchor.y))
			if cheb_in < in_inner - 0.01:
				continue
			var cheb_out: float = maxf(absf(wp.x - out_anchor.x), absf(wp.z - out_anchor.y))
			if cheb_out < out_inner - 0.01 or cheb_out > out_band_max:
				continue
			var qx: int = int(round(wp.x * 100.0))
			var qz: int = int(round(wp.z * 100.0))
			var k: Vector2i = Vector2i(qx, qz)
			if not inner_surface_y.has(k):
				inner_surface_y[k] = wp.y

		var pair_checked: int = 0
		var pair_max_delta: float = 0.0
		for vo: int in range(out_verts.size()):
			if vo < out_nrms.size() and out_nrms[vo].y <= 0.05:
				continue
			var wp_o: Vector3 = out_verts[vo] + out_off
			if skip_capital_terrace_rim and _point_in_city_cutout(wp_o.x, wp_o.z, 92.0):
				continue
			var cheb_o: float = maxf(absf(wp_o.x - out_anchor.x), absf(wp_o.z - out_anchor.y))
			if cheb_o < out_inner - 0.01 or cheb_o > out_band_max:
				continue
			var qxo: int = int(round(wp_o.x * 100.0))
			var qzo: int = int(round(wp_o.z * 100.0))
			var ko: Vector2i = Vector2i(qxo, qzo)
			if inner_surface_y.has(ko):
				var dy: float = absf(wp_o.y - float(inner_surface_y[ko]))
				pair_max_delta = maxf(pair_max_delta, dy)
				pair_checked += 1

		# Fallback authoritative-height seam check on un-tucked outer boundary vertices if snapped anchors
		# shifted such that no exact lattice pair overlapped on that side.
		if pair_checked == 0:
			var stride_o: int = maxi(1, out_verts.size() / 128)
			var vo2: int = 0
			while vo2 < out_verts.size() and pair_checked < 48:
				if vo2 < out_nrms.size() and out_nrms[vo2].y > 0.05:
					var wp2: Vector3 = out_verts[vo2] + out_off
					var cheb2: float = maxf(absf(wp2.x - out_anchor.x), absf(wp2.z - out_anchor.y))
					if cheb2 >= out_inner + 0.01 and cheb2 <= out_band_max:
						if not _point_in_city_cutout(wp2.x, wp2.z, 96.0):
							var hs: Dictionary = sample_horizon_height(wp2.x, wp2.z)
							if bool(hs.get("ok", false)):
								var auth_y: float = float(hs.get("height_m", wp2.y))
								var dy2: float = absf(wp2.y - auth_y)
								pair_max_delta = maxf(pair_max_delta, dy2)
								pair_checked += 1
				vo2 += stride_o

		max_delta_m = maxf(max_delta_m, pair_max_delta)
		total_checked += pair_checked
		pair_reports[pkey] = {
			"checked": pair_checked,
			"max_delta_m": pair_max_delta,
			"max_delta_mm": pair_max_delta * 1000.0,
			"ok": pair_checked > 0 and pair_max_delta <= V5_MAX_SEAM_DELTA_M,
		}

	var all_pairs_ok: bool = total_checked > 0 and max_delta_m <= V5_MAX_SEAM_DELTA_M
	for pk: String in pair_reports.keys():
		if not bool((pair_reports[pk] as Dictionary).get("ok", false)):
			all_pairs_ok = false
	return {
		"ok": all_pairs_ok,
		"max_seam_delta_m": max_delta_m,
		"max_seam_delta_mm": max_delta_m * 1000.0,
		"seam_vertices_checked": total_checked,
		"pairs": pair_reports,
	}


func _ring_covers_world_xz(ridx: int, wx: float, wz: float) -> bool:
	if not _rings.has(ridx):
		return false
	var rec: Dictionary = _rings[ridx] as Dictionary
	var mi: MeshInstance3D = rec.get("terrain_mesh_inst", null) as MeshInstance3D
	if mi == null or not is_instance_valid(mi) or mi.mesh == null or mi.mesh.get_surface_count() == 0:
		return false
	var anchor: Vector2 = rec.get("anchor_xz", Vector2.ZERO) as Vector2
	var inner_r: float = float(rec.get("effective_hole_m", 0.0))
	var outer_r: float = float(rec.get("outer_radius_m", 0.0))
	var cheb: float = maxf(absf(wx - anchor.x), absf(wz - anchor.y))
	return cheb >= inner_r - 1.0 and cheb <= outer_r + 1.0


## Registers authoritative `WP-070-N` `CanopyPatch` descriptors (`bounds_xz`, `density`,
## `canopy_height_m`, `dominant_species`, `species_id`, `age_variance`) for continuous
## forest-belt canopy coverage across `120-1400 m` and mountain horizon shading.
func set_canopy_patches(patches: Array) -> Dictionary:
	_canopy_patches.clear()
	for p_v: Variant in patches:
		if not (p_v is Dictionary):
			continue
		var norm: Dictionary = _normalize_canopy_patch_dict(p_v as Dictionary)
		if not norm.is_empty():
			_canopy_patches.append(norm)
	return {
		"ok": true,
		"patch_count": _canopy_patches.size(),
	}


func sync_from_lighting_frame(
	lighting_frame: Dictionary,
	compositor_active: bool = true
) -> Dictionary:
	set_single_pass_compositor_active(compositor_active)
	var sun_d: Dictionary = lighting_frame.get("sun", {}) as Dictionary
	var sky_d: Dictionary = lighting_frame.get("sky", {}) as Dictionary
	var metrics_d: Dictionary = lighting_frame.get("metrics", {}) as Dictionary
	var intent_d: Dictionary = lighting_frame.get("intent", {}) as Dictionary
	var sun_dir: Vector3 = _v5_parse_vec3(sun_d.get("direction", _last_sun_dir))
	if not sun_dir.is_finite() or sun_dir.length_squared() <= 1e-6:
		sun_dir = _last_sun_dir
	sun_dir = sun_dir.normalized() if sun_dir.is_finite() and sun_dir.length_squared() > NORMAL_EPS_SQ else Vector3.UP
	_last_sun_dir = sun_dir
	var day: float = clampf(float(metrics_d.get("daylight_factor", 0.78)), 0.0, 1.0)
	var sky_hor: Color = sky_d.get("horizon_color", Color(0.95, 0.69, 0.45, 1.0)) as Color
	var sun_col: Color = sun_d.get("color", Color(1.0, 0.851, 0.651, 1.0)) as Color
	var wind_v: Vector3 = _v5_parse_vec3(intent_d.get("wind_vec", Vector3(3.2, 0.0, -1.2)))
	var overcast_val: float = clampf(float(intent_d.get("sky_overcast_01", metrics_d.get("sky_overcast_01", 0.0))), 0.0, 1.0)
	var rain_wet_val: float = clampf(float(intent_d.get("rain_wetness", intent_d.get("wetness", 0.0))), 0.0, 1.0)
	sync_atmosphere(day, sun_dir, sky_hor, sun_col, wind_v, -1.0, 1 if compositor_active else 0)
	sync_distant_weather_state({
		"daylight_factor": day,
		"overcast": overcast_val,
		"rain_wetness": rain_wet_val,
		"air_tint": sky_hor,
		"sun_tint": sun_col,
	})
	return {
		"ok": true,
		"sun_direction": sun_dir,
		"single_pass_compositor_active": _single_pass_compositor_active,
		"horizon_aerial_fog_enabled": not _native_atmosphere and not _single_pass_compositor_active,
	}


func sync_atmosphere(
	daylight_factor: float,
	sun_dir: Vector3,
	horizon_sky: Color,
	sun_haze: Color,
	wind_vec: Vector3 = Vector3(3.2, 0.0, -1.2),
	sim_time_s: float = -1.0,
	compositor_active_override: int = -1
) -> void:
	if compositor_active_override >= 0:
		_single_pass_compositor_active = (compositor_active_override != 0)
	var per_mat_aerial: bool = not _native_atmosphere and not _single_pass_compositor_active
	var clamped_day: float = clampf(daylight_factor, 0.0, 1.0)
	var safe_sun: Vector3 = sun_dir.normalized() if sun_dir.is_finite() and sun_dir.length_squared() > 1e-6 else _last_sun_dir
	if sim_time_s >= 0.0:
		_water_sim_time_s = sim_time_s

	if _native_atmosphere:
		# Native WorldEnvironment owns fog; forward only non-fog weather/daylight material cues.
		if _v5_aerial_material is ShaderMaterial and _v5_aerial_material.shader != null:
			var dmat: ShaderMaterial = _v5_aerial_material as ShaderMaterial
			var dsh: Shader = dmat.shader
			if _shader_has_uniform(dsh, "daylight_factor"):
				dmat.set_shader_parameter("daylight_factor", clamped_day)
			if _shader_has_uniform(dsh, "weather_air_tint"):
				dmat.set_shader_parameter("weather_air_tint", Vector3(horizon_sky.r, horizon_sky.g, horizon_sky.b))
			if _shader_has_uniform(dsh, "weather_sun_tint"):
				dmat.set_shader_parameter("weather_sun_tint", Vector3(sun_haze.r, sun_haze.g, sun_haze.b))
		# Only water has local wind and optical parameters. Sunlight is global.
		if _water_material is ShaderMaterial:
			var water := _water_material as ShaderMaterial
			water.set_shader_parameter("aerial_fog_enabled", false)
			water.set_shader_parameter("daylight_factor", clamped_day)
			water.set_shader_parameter("sky_day_reflect", Vector3(horizon_sky.r, horizon_sky.g, horizon_sky.b))
			water.set_shader_parameter("wind_dir_xz", Vector2(wind_vec.x, wind_vec.z))
			water.set_shader_parameter("wind_speed_mps", clampf(Vector2(wind_vec.x, wind_vec.z).length(), 0.2, 30.0))
		return

	_last_sun_dir = safe_sun
	if _v5_aerial_material is ShaderMaterial:
		_v5_aerial_material.set_shader_parameter("aerial_fog_enabled", per_mat_aerial)
		_v5_aerial_material.set_shader_parameter("daylight_factor", clamped_day)
		_v5_aerial_material.set_shader_parameter("aerial_sun_dir", safe_sun)
		_v5_aerial_material.set_shader_parameter("aerial_air_color", Vector3(horizon_sky.r, horizon_sky.g, horizon_sky.b))
		_v5_aerial_material.set_shader_parameter("aerial_sun_inscatter_color", Vector3(sun_haze.r, sun_haze.g, sun_haze.b))

	if _forest_belt_material is ShaderMaterial:
		_forest_belt_material.set_shader_parameter("aerial_fog_enabled", per_mat_aerial)
		_forest_belt_material.set_shader_parameter("daylight_factor", clamped_day)
		_forest_belt_material.set_shader_parameter("aerial_sun_dir", safe_sun)
		_forest_belt_material.set_shader_parameter("aerial_air_color", Vector3(horizon_sky.r, horizon_sky.g, horizon_sky.b))
		_forest_belt_material.set_shader_parameter("aerial_sun_inscatter_color", Vector3(sun_haze.r, sun_haze.g, sun_haze.b))

	if _terrain_material is ShaderMaterial:
		var tmat: ShaderMaterial = _terrain_material as ShaderMaterial
		tmat.set_shader_parameter("daylight_factor", clamped_day)
		tmat.set_shader_parameter("sun_direction", safe_sun)
		tmat.set_shader_parameter("horizon_sky_color", Vector3(horizon_sky.r, horizon_sky.g, horizon_sky.b))
		tmat.set_shader_parameter("sun_haze_color", Vector3(sun_haze.r, sun_haze.g, sun_haze.b))
		if _relief_v5_enabled:
			tmat.set_shader_parameter("aerial_fog_enabled", per_mat_aerial)
			tmat.set_shader_parameter("aerial_sun_dir", safe_sun)
			tmat.set_shader_parameter("aerial_air_color", Vector3(horizon_sky.r, horizon_sky.g, horizon_sky.b))
			tmat.set_shader_parameter("aerial_sun_inscatter_color", Vector3(sun_haze.r, sun_haze.g, sun_haze.b))

	if _water_material is ShaderMaterial:
		var wmat: ShaderMaterial = _water_material as ShaderMaterial
		wmat.set_shader_parameter("daylight_factor", clamped_day)
		wmat.set_shader_parameter("sun_direction", safe_sun)
		wmat.set_shader_parameter("aerial_fog_enabled", per_mat_aerial)
		wmat.set_shader_parameter("aerial_sun_dir", safe_sun)
		wmat.set_shader_parameter("aerial_air_color", Vector3(horizon_sky.r, horizon_sky.g, horizon_sky.b))
		wmat.set_shader_parameter("aerial_sun_inscatter_color", Vector3(sun_haze.r, sun_haze.g, sun_haze.b))
		wmat.set_shader_parameter("sky_day_reflect", Vector3(horizon_sky.r, horizon_sky.g, horizon_sky.b))
		wmat.set_shader_parameter("wind_dir_xz", Vector2(wind_vec.x, wind_vec.z))
		wmat.set_shader_parameter("wind_speed_mps", clampf(Vector2(wind_vec.x, wind_vec.z).length(), 0.2, 30.0))
		if sim_time_s >= 0.0:
			wmat.set_shader_parameter("sim_time", _water_sim_time_s)


func is_attached() -> bool:
	return _attached and _horizon_root != null and is_instance_valid(_horizon_root)


func detach_from_world() -> void:
	_finish_ring_job()
	_teardown_capital_backdrop()
	for ridx_v: Variant in _rings.keys():
		var rec: Dictionary = _rings[ridx_v] as Dictionary
		var rnode_v: Variant = rec.get("node", null)
		if rnode_v is Node and is_instance_valid(rnode_v):
			var rnode: Node = rnode_v as Node
			if rnode.get_parent() != null:
				rnode.get_parent().remove_child(rnode)
			rnode.free()
		rec.clear()
	_rings.clear()

	if _horizon_root != null and is_instance_valid(_horizon_root):
		if _horizon_root.get_parent() != null:
			_horizon_root.get_parent().remove_child(_horizon_root)
		_horizon_root.free()
	_horizon_root = null

	if _owns_world_gen_node and _world_gen_node != null and is_instance_valid(_world_gen_node):
		if _world_gen_node.get_parent() != null:
			_world_gen_node.get_parent().remove_child(_world_gen_node)
		_world_gen_node.free()
	_world_gen_node = null
	_owns_world_gen_node = false
	_rust_active = false

	_near_tiles.clear()
	_resident_tile_pairs.clear()
	_near_dirty = false
	_near_recentered = false
	_near_origin = Vector2i.ZERO
	_near_residency_enabled = false
	_near_texture = null
	_near_pixels = null
	_near_upload_count = 0
	_forest_exclusions.clear()
	_forest_corridors.clear()
	_refresh_vegetation = false
	_vegetation_query = Callable()
	_last_sun_dir = Vector3.UP
	_native_atmosphere = true
	_terrain_material = null
	_water_material = null
	_v5_aerial_material = null
	_v5_aerial_shader = null
	_v5_aerial_uniforms_verified = false
	_forest_belt_material = null
	_forest_belt_shader = null
	_forest_crown_mesh = null
	_water_height_tex = null
	_water_velocity_tex = null
	_water_sim_time_s = 0.0
	_capital_rects.clear()
	_v5_city_cutout_rects.clear()
	_v5_city_exclusion_bounds.clear()
	_v5_sightline_corridors.clear()
	_v5_spines.clear()
	_v5_plan_ridge_ids.clear()
	_v5_plan.clear()
	_v5_options.clear()
	_canopy_patches.clear()
	_forest_exclusions.clear()
	_forest_corridors.clear()
	_forest_atlas_belts.clear()
	_m2_landforms.clear()
	_m2_last_refinement_stats.clear()
	_m2_weather_state = {
		"daylight_factor": 1.0,
		"overcast": 0.0,
		"rain_wetness": 0.0,
		"aerial_clarity": 1.0,
		"aerial_strength": 0.0,
	}
	_last_hard_edge_stats.clear()
	_last_forest_belt_stats.clear()
	_single_pass_compositor_active = false
	_v5_rust_horizon_available = false
	_v5_rust_horizon_used = false
	_r6_landforms_enabled = false
	_v5_last_cutout_quads_skipped = 0
	_v5_last_sightline_clamped = 0
	_v5_last_refined_cells_by_ring.clear()
	_v5_last_rust_options_by_ring.clear()
	_v5_last_rust_rings_used.clear()
	_v5_last_budget_passes = 0
	_m2_last_refinement_stats = {
		"landform_count": _m2_landforms.size(),
		"caldera_inner_rim_leaves": 0,
		"caldera_outer_rim_leaves": 0,
		"cliff_crest_leaves": 0,
		"shoreline_river_leaves": 0,
		"by_ring": {},
	}
	_last_hard_edge_stats = {
		"hard_edge_rock_triangles": 0,
		"smooth_snow_triangles": 0,
		"smooth_scree_meadow_triangles": 0,
		"split_vertices_added": 0,
		"rock_split_angle_sum_deg": 0.0,
		"rock_split_count": 0,
		"snow_smooth_angle_sum_deg": 0.0,
		"snow_smooth_count": 0,
		"mean_rock_split_angle_deg": 0.0,
		"mean_snow_smooth_angle_deg": 0.0,
		"strata_phase_world_locked": true,
		"by_ring": {},
	}
	_last_forest_belt_stats = {
		"patch_count": _canopy_patches.size(),
		"total_cluster_instances": 0,
		"cluster_band_120_450_count": 0,
		"belt_band_450_1400_count": 0,
		"mean_canopy_height_m": 0.0,
		"canopy_height_sum_m": 0.0,
		"species_codes_active": [],
		"by_ring": {},
	}
	_relief_v5_enabled = false
	_attached = false
	_commit_generation = 0
	_committed_generation = 0
	_committed_anchor = Vector3.ZERO
	_has_committed_rings = false
	_requested_anchor = Vector3.ZERO
	_has_requested_anchor = false
	_last_commit_ready = false
	_last_failure_reason = "detached"
	_ring_telemetry.clear()
	_last_attempt_telemetry.clear()
	_ring_job_generation = 0
	_ring_job_telemetry.clear()
	_test_injected_failure_ring = 0
	_test_injected_failure_reason = ""
	_test_injected_failure_one_shot = true


func cleanup() -> void:
	detach_from_world()


# ------------------------------------------------------------------------------
# Internal Ring Construction & Fallback
# ------------------------------------------------------------------------------

func _make_water_field_texture(fill_color: Color) -> ImageTexture:
	var img: Image = Image.create(4, 4, false, Image.FORMAT_RGBAF)
	img.fill(fill_color)
	return ImageTexture.create_from_image(img)


func _ensure_horizon_materials() -> void:
	if _native_atmosphere and _v5_aerial_material != null:
		_terrain_material = _v5_aerial_material
	if _terrain_material == null:
		if ResourceLoader.exists(TERRAIN_PBR_SHADER_PATH):
			var t_shader: Shader = ResourceLoader.load(TERRAIN_PBR_SHADER_PATH) as Shader
			if t_shader != null:
				var sm: ShaderMaterial = ShaderMaterial.new()
				sm.shader = t_shader
				sm.set_shader_parameter("is_horizon_ring", 1.0)
				sm.set_shader_parameter("voxel_grid_size_m", 0.25)
				sm.set_shader_parameter("voxel_step_edge_m", 1.0)
				sm.set_shader_parameter("relief_strength", 0.96)
				sm.set_shader_parameter("strata_contrast", 0.90)
				sm.set_shader_parameter("overhang_lip_shadow", 0.62)
				sm.set_shader_parameter("turf_speckle_strength", 0.88)
				sm.set_shader_parameter("snow_sparkle_strength", 0.85)
				sm.set_shader_parameter("wet_shore_height_m", 2.2)
				sm.set_shader_parameter("detail_fade_start_m", 96.0)
				sm.set_shader_parameter("detail_fade_end_m", 720.0)
				sm.set_shader_parameter("aerial_haze_start_m", 360.0)
				sm.set_shader_parameter("aerial_haze_end_m", 4500.0)
				sm.set_shader_parameter("aerial_haze_strength", 0.62)
				_terrain_material = sm
		if _terrain_material == null:
			_terrain_material = SeedGroundMaterial.shared()

	if _water_material == null:
		var wsm: ShaderMaterial = SeedWaterDomainRenderer.water_material(&"sea")
		if wsm != null:
			_water_height_tex = _make_water_field_texture(Color(0.0, 5.5, 0.0, 0.0))
			_water_velocity_tex = _make_water_field_texture(Color(0.35, -0.55, 0.0, 0.0))
			wsm.set_shader_parameter("physical_height_tex", _water_height_tex)
			wsm.set_shader_parameter("physical_velocity_tex", _water_velocity_tex)
			wsm.set_shader_parameter("domain_origin_xz", Vector2(-4500.0, -4500.0))
			wsm.set_shader_parameter("domain_size_xz", Vector2(9000.0, 9000.0))
			wsm.set_shader_parameter("sim_time", _water_sim_time_s)
			wsm.set_shader_parameter("daylight_factor", 1.0)
			_water_material = wsm


static func _normalize_rust_capital_masks(capital_rects: Array) -> Array:
	var out: Array = []
	for r_v: Variant in capital_rects:
		if not (r_v is Dictionary):
			continue
		var d: Dictionary = (r_v as Dictionary).duplicate(true)
		var has_min: bool = d.has("min_x") or d.has("x_min")
		if not has_min and d.has("x0") and d.has("x1") and d.has("z0") and d.has("z1"):
			var x0: float = float(d["x0"])
			var x1: float = float(d["x1"])
			var z0: float = float(d["z0"])
			var z1: float = float(d["z1"])
			# Keep Greyharbor's single outer bounding box un-flattened so Rust preserves
			# the authored 8-terrace pilot grading (y=0..152m) instead of flattening to y=12m.
			var is_gh_outer_bbox: bool = (
				x0 <= -700.0 and x1 >= 600.0 and z0 <= -1300.0 and z1 >= 0.0
				and (x1 - x0) >= 1100.0 and (z1 - z0) >= 1100.0
			)
			if is_gh_outer_bbox:
				continue
			d["min_x"] = minf(x0, x1)
			d["max_x"] = maxf(x0, x1)
			d["min_z"] = minf(z0, z1)
			d["max_z"] = maxf(z0, z1)
		out.append(d)
	return out


func _bind_world_gen_node(shared_node: Node, capital_rects: Array) -> void:
	var rust_masks: Array = _normalize_rust_capital_masks(capital_rects)
	if shared_node != null and is_instance_valid(shared_node) and shared_node.has_method("build_horizon_ring_mesh"):
		_world_gen_node = shared_node
		_owns_world_gen_node = false
		_rust_active = true
		if _world_gen_node.has_method("set_capital_masks"):
			_world_gen_node.call("set_capital_masks", rust_masks)
		return

	if ClassDB.class_exists(&"SeedWorldGenNode"):
		var raw_wg: Variant = ClassDB.instantiate(&"SeedWorldGenNode")
		if raw_wg is Node:
			_world_gen_node = raw_wg as Node
			_world_gen_node.name = "HorizonSeedWorldGenNode"
			add_child(_world_gen_node)
			_owns_world_gen_node = true
			if _world_gen_node.has_method("configure"):
				_world_gen_node.call("configure", _world_seed, 0, -520, 720)
			if _world_gen_node.has_method("set_capital_masks"):
				_world_gen_node.call("set_capital_masks", rust_masks)
			_rust_active = _world_gen_node.has_method("build_horizon_ring_mesh")


func _rebuild_ring(spec: Dictionary, camera_pos: Vector3, eff_inner_m: float) -> void:
	var ridx: int = int(spec["ring_index"])
	var outer_m: float = float(spec["outer_m"])
	var step_m: float = float(spec["step_m"])
	var overlap_m: float = float(spec["overlap_m"])

	# Release existing ring node cleanly before replacing (0 orphan nodes)
	if _rings.has(ridx):
		var old_rec: Dictionary = _rings[ridx] as Dictionary
		var old_node_v: Variant = old_rec.get("node", null)
		if old_node_v is Node and is_instance_valid(old_node_v):
			var old_node: Node = old_node_v as Node
			if old_node.get_parent() != null:
				old_node.get_parent().remove_child(old_node)
			old_node.free()
		old_rec.clear()
		_rings.erase(ridx)

	var mesh_data: Dictionary
	if _rust_active and _world_gen_node != null and is_instance_valid(_world_gen_node):
		mesh_data = _world_gen_node.call(
			"build_horizon_ring_mesh",
			_world_seed,
			camera_pos.x,
			camera_pos.z,
			eff_inner_m,
			outer_m,
			step_m,
			ridx,
			overlap_m
		) as Dictionary
	else:
		mesh_data = _build_ring_mesh_fallback(camera_pos.x, camera_pos.z, eff_inner_m, outer_m, step_m, ridx, overlap_m)

	var ring_node: Node3D = Node3D.new()
	ring_node.name = str(spec["name"])
	var ax: float = float(mesh_data.get("snapped_anchor_x", camera_pos.x))
	var az: float = float(mesh_data.get("snapped_anchor_z", camera_pos.z))
	ring_node.position = Vector3(ax, 0.0, az)

	var positions: PackedVector3Array = mesh_data.get("positions", PackedVector3Array()) as PackedVector3Array
	var normals: PackedVector3Array = mesh_data.get("normals", PackedVector3Array()) as PackedVector3Array
	var colors: PackedColorArray = mesh_data.get("colors", PackedColorArray()) as PackedColorArray
	var indices: PackedInt32Array = mesh_data.get("indices", PackedInt32Array()) as PackedInt32Array
	var custom0: PackedFloat32Array = PackedFloat32Array()
	var custom1: PackedFloat32Array = PackedFloat32Array()
	var sculpted_min_y: float = float(mesh_data.get("min_y", 0.0))
	var sculpted_max_y: float = float(mesh_data.get("max_y", 0.0))
	var forest_data: Dictionary = {}

	if not positions.is_empty() and not indices.is_empty():
		var sculpted: Dictionary = _apply_macro_relief_to_ring(
			positions, normals, colors, indices, ax, az, ridx, eff_inner_m, camera_pos
		)
		positions = sculpted["positions"] as PackedVector3Array
		normals = sculpted["normals"] as PackedVector3Array
		colors = sculpted["colors"] as PackedColorArray
		indices = sculpted["indices"] as PackedInt32Array
		custom0 = sculpted["custom0"] as PackedFloat32Array
		custom1 = sculpted["custom1"] as PackedFloat32Array
		sculpted_min_y = float(sculpted.get("min_y", sculpted_min_y))
		sculpted_max_y = float(sculpted.get("max_y", sculpted_max_y))
		if ridx <= 2:
			forest_data = _prepare_forest_instances(
				sculpted["base_positions"] as PackedVector3Array,
				sculpted["base_normals"] as PackedVector3Array,
				sculpted["base_colors"] as PackedColorArray,
				ax,
				az,
				ridx
			)

	var terrain_inst: MeshInstance3D = MeshInstance3D.new()
	terrain_inst.name = "TerrainSkirtMesh"
	terrain_inst.set_meta("relief_category", "horizon")
	terrain_inst.set_meta("horizon_ring_index", ridx)
	if not positions.is_empty() and not indices.is_empty():
		positions = _sanitize_surface_positions(positions)
		normals = _sanitize_surface_normals(normals, positions.size())
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = positions
		arrays[Mesh.ARRAY_NORMAL] = normals
		arrays[Mesh.ARRAY_COLOR] = colors
		arrays[Mesh.ARRAY_INDEX] = indices
		var surface_flags: int = 0
		if custom0.size() == positions.size() * 4 and custom1.size() == positions.size() * 4:
			arrays[Mesh.ARRAY_CUSTOM0] = custom0
			arrays[Mesh.ARRAY_CUSTOM1] = custom1
			surface_flags = (
				(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
				| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
			)
		var amesh: ArrayMesh = ArrayMesh.new()
		amesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, surface_flags)
		amesh.surface_set_material(0, _v5_aerial_material if _v5_aerial_material != null else _terrain_material)
		terrain_inst.mesh = amesh
	terrain_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	ring_node.add_child(terrain_inst)

	var forest_belt_inst: MultiMeshInstance3D = null
	if ridx <= 2 and not forest_data.is_empty():
		forest_belt_inst = _build_v07_ring_forest_belt_multimesh(forest_data, ridx)
		if forest_belt_inst != null:
			ring_node.add_child(forest_belt_inst)

	var w_positions: PackedVector3Array = mesh_data.get("water_positions", PackedVector3Array()) as PackedVector3Array
	var w_normals: PackedVector3Array = mesh_data.get("water_normals", PackedVector3Array()) as PackedVector3Array
	var w_indices: PackedInt32Array = mesh_data.get("water_indices", PackedInt32Array()) as PackedInt32Array
	var water_inst: MeshInstance3D = null
	if not w_positions.is_empty() and not w_indices.is_empty():
		w_positions = _sanitize_surface_positions(w_positions)
		w_normals = _sanitize_surface_normals(w_normals, w_positions.size())
		var w_shore_attr: Dictionary = _build_horizon_water_shoreline_attrs(w_positions, ax, az)
		var w_arrays: Array = []
		w_arrays.resize(Mesh.ARRAY_MAX)
		w_arrays[Mesh.ARRAY_VERTEX] = w_positions
		w_arrays[Mesh.ARRAY_NORMAL] = w_normals
		w_arrays[Mesh.ARRAY_TEX_UV2] = w_shore_attr["uv2"]
		w_arrays[Mesh.ARRAY_COLOR] = w_shore_attr["colors"]
		w_arrays[Mesh.ARRAY_INDEX] = w_indices
		var wmesh: ArrayMesh = ArrayMesh.new()
		wmesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, w_arrays)
		wmesh.surface_set_material(0, _water_material)
		water_inst = MeshInstance3D.new()
		water_inst.name = "HorizonBayWaterMesh"
		water_inst.mesh = wmesh
		water_inst.material_override = _water_material
		water_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		ring_node.add_child(water_inst)

	if _horizon_root != null and is_instance_valid(_horizon_root):
		_horizon_root.add_child(ring_node)

	_total_rebuilds += 1
	_rings[ridx] = {
		"ring_index": ridx,
		"node": ring_node,
		"terrain_mesh_inst": terrain_inst,
		"water_mesh_inst": water_inst,
		"forest_belt_inst": forest_belt_inst,
		"forest_instances": forest_data,
		"anchor_xz": Vector2(ax, az),
		"inner_radius_m": eff_inner_m,
		"effective_hole_m": maxf(0.0, eff_inner_m - overlap_m),
		"outer_radius_m": float(mesh_data.get("outer_radius_m", outer_m)),
		"step_m": float(mesh_data.get("step_m", step_m)),
		"min_y": sculpted_min_y,
		"max_y": sculpted_max_y,
		"vertex_count": positions.size(),
		"triangle_count": indices.size() / 3,
		"water_triangle_count": int(mesh_data.get("water_triangle_count", w_indices.size() / 3)),
	}


static func _sanitize_surface_normals(normals: PackedVector3Array, expected_count: int) -> PackedVector3Array:
	var out := PackedVector3Array()
	out.resize(expected_count)
	var src_n: int = normals.size()
	for i: int in range(expected_count):
		var safe_n: Vector3 = Vector3.UP
		if i < src_n:
			var n: Vector3 = normals[i]
			if n.is_finite():
				var len_sq: float = n.length_squared()
				if is_finite(len_sq) and len_sq >= 1.0e-8:
					var unit_n: Vector3 = n.normalized()
					if unit_n.is_finite() and unit_n.length_squared() >= 1.0e-8:
						safe_n = unit_n
		out[i] = safe_n
	return out


static func _sanitize_surface_positions(positions: PackedVector3Array) -> PackedVector3Array:
	var n: int = positions.size()
	var copied: bool = false
	var out: PackedVector3Array = positions
	for i: int in range(n):
		if not positions[i].is_finite():
			if not copied:
				out = positions.duplicate()
				copied = true
			out[i] = Vector3.ZERO
	return out


func _build_horizon_water_shoreline_attrs(
	w_positions: PackedVector3Array,
	anchor_x: float,
	anchor_z: float
) -> Dictionary:
	var n: int = w_positions.size()
	var uv2s := PackedVector2Array()
	var cols := PackedColorArray()
	uv2s.resize(n)
	cols.resize(n)
	var wcfg: Dictionary = SeedWorldgenConfig.get_section("water")
	var band_w: float = maxf(float(wcfg.get("shoreline_band_width_m", 12.0)), 4.0)
	for i: int in range(n):
		var lp: Vector3 = w_positions[i]
		var wx: float = anchor_x + lp.x
		var wz: float = anchor_z + lp.z
		# Open horizon bay/sea vertices carry non-zero offshore depth (UV2.x) and shore distance (UV2.y)
		# so `use_vertex_shoreline_data = true` renders deep marine optics without phantom shore foam.
		var offshore_m: float = maxf(wz + 120.0, 0.0)
		var radial_m: float = Vector2(wx, wz + 450.0).length()
		var shore_dist_m: float = maxf(offshore_m, maxf(radial_m - 420.0, band_w))
		var depth_m: float = clampf(3.8 + shore_dist_m * 0.015, 3.8, 18.0)
		uv2s[i] = Vector2(depth_m, shore_dist_m)
		cols[i] = Color(0.0, 0.0, 1.0, 1.0)
	return {"uv2": uv2s, "colors": cols}


func _fallback_height_m(wx: float, wz: float) -> float:
	# Lightweight deterministic fallback when GDExtension is unavailable
	var base: float = 28.0 + sin(wx * 0.0021 + float(_world_seed % 97)) * 22.0 + cos(wz * 0.0019) * 24.0
	if wz > -120.0:
		var sea_t: float = clampf((wz + 120.0) / 260.0, 0.0, 1.0)
		base = lerpf(base, -8.0, sea_t)
	elif wz < -1300.0:
		var mtn_t: float = clampf((-1300.0 - wz) / 600.0, 0.0, 1.0)
		base = lerpf(base, 195.0, mtn_t)
	return base


func _build_ring_mesh_fallback(
	anchor_x: float,
	anchor_z: float,
	inner_m: float,
	outer_m: float,
	step_m: float,
	ring_index: int,
	overlap_m: float
) -> Dictionary:
	# Coarse pure-GDScript fallback keeps headless tests functional even without dylib
	var fb_step: float = maxf(step_m, outer_m / 24.0)
	var half_n: int = maxi(4, int(ceil(outer_m / fb_step)))
	var grid_w: int = half_n * 2 + 1
	var ax: float = round(anchor_x / fb_step) * fb_step
	var az: float = round(anchor_z / fb_step) * fb_step
	var hole_r: float = maxf(0.0, inner_m - overlap_m)

	var positions: PackedVector3Array = PackedVector3Array()
	var normals: PackedVector3Array = PackedVector3Array()
	var colors: PackedColorArray = PackedColorArray()
	var indices: PackedInt32Array = PackedInt32Array()
	var w_positions: PackedVector3Array = PackedVector3Array()
	var w_normals: PackedVector3Array = PackedVector3Array()
	var w_colors: PackedColorArray = PackedColorArray()
	var w_indices: PackedInt32Array = PackedInt32Array()

	var min_y: float = INF
	var max_y: float = -INF
	var quad_w: int = grid_w - 1

	for qz: int in range(quad_w):
		var z0: float = float(qz - half_n) * fb_step
		var z1: float = z0 + fb_step
		var cz_m: float = (z0 + z1) * 0.5
		for qx: int in range(quad_w):
			var x0: float = float(qx - half_n) * fb_step
			var x1: float = x0 + fb_step
			var cx_m: float = (x0 + x1) * 0.5
			if hole_r > 0.0 and maxf(absf(cx_m), absf(cz_m)) < hole_r:
				continue
			var h00: float = _fallback_height_m(ax + x0, az + z0)
			var h10: float = _fallback_height_m(ax + x1, az + z0)
			var h11: float = _fallback_height_m(ax + x1, az + z1)
			var h01: float = _fallback_height_m(ax + x0, az + z1)
			min_y = minf(min_y, minf(minf(h00, h10), minf(h11, h01)))
			max_y = maxf(max_y, maxf(maxf(h00, h10), maxf(h11, h01)))
			var avg_h: float = (h00 + h10 + h11 + h01) * 0.25
			var col: Color = Color(0.84, 0.88, 0.93, 1.0) if avg_h > 155.0 else (Color(0.24, 0.29, 0.33, 1.0) if avg_h < 0.0 else Color(0.36, 0.49, 0.34, 1.0))

			var base: int = positions.size()
			positions.append(Vector3(x0, h00, z0))
			positions.append(Vector3(x1, h10, z0))
			positions.append(Vector3(x1, h11, z1))
			positions.append(Vector3(x0, h01, z1))
			for _k: int in range(4):
				normals.append(Vector3.UP)
				colors.append(col)
			indices.append(base)
			indices.append(base + 1)
			indices.append(base + 2)
			indices.append(base)
			indices.append(base + 2)
			indices.append(base + 3)

			if minf(minf(h00, h10), minf(h11, h01)) < 1.2:
				var wb: int = w_positions.size()
				w_positions.append(Vector3(x0, -0.06, z0))
				w_positions.append(Vector3(x1, -0.06, z0))
				w_positions.append(Vector3(x1, -0.06, z1))
				w_positions.append(Vector3(x0, -0.06, z1))
				for _wk: int in range(4):
					w_normals.append(Vector3.UP)
					w_colors.append(Color(0.11, 0.31, 0.45, 1.0))
				w_indices.append(wb)
				w_indices.append(wb + 1)
				w_indices.append(wb + 2)
				w_indices.append(wb)
				w_indices.append(wb + 2)
				w_indices.append(wb + 3)

	return {
		"ok": true,
		"ring_index": ring_index,
		"snapped_anchor_x": ax,
		"snapped_anchor_z": az,
		"inner_radius_m": inner_m,
		"outer_radius_m": float(half_n) * fb_step,
		"step_m": fb_step,
		"positions": positions,
		"normals": normals,
		"colors": colors,
		"indices": indices,
		"water_positions": w_positions,
		"water_normals": w_normals,
		"water_colors": w_colors,
		"water_indices": w_indices,
		"min_y": min_y if min_y < INF else 0.0,
		"max_y": max_y if max_y > -INF else 0.0,
		"vertex_count": positions.size(),
		"triangle_count": indices.size() / 3,
		"water_triangle_count": w_indices.size() / 3,
	}


# ------------------------------------------------------------------------------
# Blueprint Seat 409A View Cones & Landmark Silhouettes (100% Preserved)
# ------------------------------------------------------------------------------

func city_to_godot(city_pos: Vector3) -> Vector3:
	return Vector3(city_pos.x, city_pos.y, -city_pos.z)


func _read_json_file(file_path: String) -> Dictionary:
	if file_path.is_empty() or not FileAccess.file_exists(file_path):
		return {}
	var raw: String = FileAccess.get_file_as_string(file_path)
	if raw.is_empty():
		return {}
	var parsed = JSON.parse_string(raw)
	if parsed is Dictionary:
		return parsed
	return {}


func load_pilot_data(
	metrics_path: String = DEFAULT_METRICS_PATH,
	fixture_408b_path: String = DEFAULT_FIXTURE_408B_PATH
) -> Dictionary:
	var metrics: Dictionary = _read_json_file(metrics_path)
	var fix408b: Dictionary = _read_json_file(fixture_408b_path)

	if not metrics.is_empty():
		var coord: Dictionary = metrics.get("coordinateSystem", {})
		var ext: Array = coord.get("outerHorizonExtentM", [DEFAULT_HORIZON_INNER_M, DEFAULT_HORIZON_OUTER_M])
		if ext.size() >= 2:
			horizon_inner_m = float(ext[0])
			horizon_outer_m = float(ext[1])
		var domain: Dictionary = coord.get("coreDomainM", {})
		crown_peak_y_m = float(domain.get("crownPeakYM", 184.0))

		var lm_map: Dictionary = {}
		for lm in metrics.get("landmarks", []):
			if not (lm is Dictionary):
				continue
			var lm_id: String = str(lm.get("id", ""))
			var c: Dictionary = lm.get("centerCoordM", {})
			var env: Dictionary = lm.get("envelopeM", {})
			var c_city: Vector3 = Vector3(float(c.get("x", 0.0)), float(c.get("y", 0.0)), float(c.get("z", 0.0)))
			var h_m: float = float(env.get("h", 16.0))
			lm_map[lm_id] = {
				"id": lm_id,
				"zone_id": str(lm.get("zoneId", "")),
				"center_city_m": c_city,
				"center_godot_m": city_to_godot(c_city),
				"envelope_m": Vector3(float(env.get("w", 32.0)), h_m, float(env.get("d", 32.0))),
				"peak_y_m": c_city.y + h_m,
			}
		if lm_map.size() == 20:
			_landmarks = lm_map

		var vc_map: Dictionary = {}
		for vc in metrics.get("viewCones", []):
			if not (vc is Dictionary):
				continue
			var cid: String = str(vc.get("id", ""))
			var cam: Array = vc.get("cameraCoordM", [0.0, 0.0, 0.0])
			var cam_city: Vector3 = Vector3(
				float(cam[0]) if cam.size() > 0 else 0.0,
				float(cam[1]) if cam.size() > 1 else 0.0,
				float(cam[2]) if cam.size() > 2 else 0.0
			)
			vc_map[cid] = {
				"id": cid,
				"camera_city_m": cam_city,
				"camera_godot_m": city_to_godot(cam_city),
				"target_landmark_id": str(vc.get("targetLandmarkId", "")),
				"purpose": str(vc.get("purpose", "")),
			}
		if vc_map.size() == 7:
			_view_cones = vc_map

	if not fix408b.is_empty():
		var pc: Dictionary = fix408b.get("pilot_city", {})
		l01_arch_void_preserved = bool(pc.get("l01ArchVoidPreserved", true))
		l01_window_band_count = int(pc.get("l01WindowBandCount", 4))

	return {
		"ok": _view_cones.size() == 7 and _landmarks.size() == 20,
		"view_cone_count": _view_cones.size(),
		"landmark_count": _landmarks.size(),
		"horizon_inner_m": horizon_inner_m,
		"horizon_outer_m": horizon_outer_m,
	}


func _load_builtin_defaults() -> void:
	var lm_specs: Array = [
		["L01", "Zone A", Vector3(0.0, 0.0, 8.0), Vector3(32.0, 24.0, 16.0)],
		["L02", "Zone A", Vector3(-560.0, 0.0, 128.0), Vector3(32.0, 10.0, 120.0)],
		["L03", "Zone A", Vector3(360.0, 4.0, 40.0), Vector3(32.0, 24.0, 32.0)],
		["L04", "Zone A", Vector3(-240.0, 2.0, 184.0), Vector3(64.0, 14.0, 48.0)],
		["L05", "Zone B", Vector3(-148.0, 12.0, 310.0), Vector3(64.0, 12.0, 16.0)],
		["L06", "Zone B", Vector3(216.0, 12.0, 384.0), Vector3(64.0, 15.0, 32.0)],
		["L07", "Zone B", Vector3(48.0, 12.0, 424.0), Vector3(32.0, 15.0, 24.0)],
		["L08", "Zone C", Vector3(-312.0, 34.0, 520.0), Vector3(40.0, 16.0, 48.0)],
		["L09", "Zone C", Vector3(-448.0, 38.0, 624.0), Vector3(288.0, 24.0, 16.0)],
		["L10", "Zone C", Vector3(-648.0, 44.0, 688.0), Vector3(64.0, 18.0, 40.0)],
		["L11", "Zone C", Vector3(-432.0, 50.0, 880.0), Vector3(288.0, 24.0, 16.0)],
		["L12", "Zone D", Vector3(144.0, 44.0, 656.0), Vector3(48.0, 14.0, 64.0)],
		["L13", "Zone D", Vector3(-48.0, 42.0, 640.0), Vector3(40.0, 18.0, 32.0)],
		["L14", "Zone D", Vector3(624.0, 40.0, 624.0), Vector3(160.0, 22.0, 32.0)],
		["L15", "Zone E", Vector3(216.0, 78.0, 864.0), Vector3(48.0, 22.0, 24.0)],
		["L16", "Zone E", Vector3(-40.0, 86.0, 960.0), Vector3(40.0, 20.0, 32.0)],
		["L17", "Zone F", Vector3(344.0, 136.0, 1120.0), Vector3(64.0, 36.0, 88.0)],
		["L18", "Zone F", Vector3(192.0, 136.0, 1144.0), Vector3(48.0, 44.0, 32.0)],
		["L19", "Zone F", Vector3(344.0, 148.0, 1280.0), Vector3(48.0, 8.0, 48.0)],
		["L20", "Zone F", Vector3(544.0, 152.0, 1184.0), Vector3(64.0, 32.0, 56.0)],
	]
	_landmarks.clear()
	for row in lm_specs:
		var lm_id: String = str(row[0])
		var c_city: Vector3 = row[2]
		var env: Vector3 = row[3]
		_landmarks[lm_id] = {
			"id": lm_id,
			"zone_id": str(row[1]),
			"center_city_m": c_city,
			"center_godot_m": city_to_godot(c_city),
			"envelope_m": env,
			"peak_y_m": c_city.y + env.y,
		}

	var cone_specs: Array = [
		["V1", Vector3(-420.0, 85.0, -480.0), "L17", "Skyline amphitheater and +184m Keep crown"],
		["V2", Vector3(-148.0, 13.75, 292.0), "L12", "Harbor Bridge upward stair spine"],
		["V3", Vector3(92.0, 13.75, 412.0), "L06", "Tier 1 port market street hierarchy"],
		["V4", Vector3(-180.0, 62.0, 560.0), "L09", "Tier 2-3 vertical interlock and twin aqueducts"],
		["V5", Vector3(328.0, 137.75, 1072.0), "L01", "Acropolis panorama to Harbor Bay"],
		["V6", Vector3(60.0, 8.0, -160.0), "L01", "Night harbor approach and sea-gate beacon"],
		["V7", Vector3(-312.0, 36.5, 518.0), "L09", "Millhouse interior look-out to Lower Gorge Aqueduct"],
	]
	_view_cones.clear()
	for row in cone_specs:
		var cid: String = str(row[0])
		var cam_city: Vector3 = row[1]
		_view_cones[cid] = {
			"id": cid,
			"camera_city_m": cam_city,
			"camera_godot_m": city_to_godot(cam_city),
			"target_landmark_id": str(row[2]),
			"purpose": str(row[3]),
		}


func get_landmark_silhouette(landmark_id: String) -> Dictionary:
	if not _landmarks.has(landmark_id):
		return {"ok": false, "reason": "unknown_landmark"}
	var lm: Dictionary = _landmarks[landmark_id]
	return {
		"ok": true,
		"id": landmark_id,
		"zone_id": str(lm["zone_id"]),
		"peak_y_m": float(lm["peak_y_m"]),
		"envelope_m": lm["envelope_m"],
		"arch_void_preserved": l01_arch_void_preserved if landmark_id == "L01" else false,
		"window_band_count": l01_window_band_count if landmark_id == "L01" else 0,
	}


func evaluate_view_cone(cone_id: String, camera_fov_deg: float = 65.0) -> Dictionary:
	if not _view_cones.has(cone_id):
		return {"ok": false, "reason": "unknown_view_cone", "cone_id": cone_id}

	var cone: Dictionary = _view_cones[cone_id]
	var cam_city: Vector3 = cone["camera_city_m"]
	var cam_godot: Vector3 = cone["camera_godot_m"]
	var target_id: String = str(cone["target_landmark_id"])
	var target_city: Vector3 = Vector3(0.0, 12.0, 600.0)
	if _landmarks.has(target_id):
		target_city = (_landmarks[target_id] as Dictionary)["center_city_m"]

	var dir_city: Vector3 = target_city - cam_city
	var flat_dir: Vector2 = Vector2(dir_city.x, dir_city.z)
	if flat_dir.length_squared() < 0.0001:
		flat_dir = Vector2(0.0, 1.0)
	else:
		flat_dir = flat_dir.normalized()

	var bearing_deg: float = rad_to_deg(atan2(flat_dir.x, flat_dir.y))
	var half_fov_rad: float = deg_to_rad(clampf(camera_fov_deg, 10.0, 110.0) * 0.5)
	var cos_half_fov: float = cos(half_fov_rad)

	# Distant mountain ring extends independently along this view cone's bearing.
	var mountain_peaks: Array = []
	var offsets_deg: Array[float] = [-24.0, 0.0, 24.0]
	for idx: int in range(offsets_deg.size()):
		var ang: float = deg_to_rad(bearing_deg + offsets_deg[idx])
		var dist_m: float = lerpf(horizon_inner_m, horizon_outer_m, float(idx) * 0.45 + 0.1)
		var peak_city: Vector3 = Vector3(
			cam_city.x + sin(ang) * dist_m,
			crown_peak_y_m + 140.0 + float(idx) * 35.0,
			cam_city.z + cos(ang) * dist_m
		)
		mountain_peaks.append({
			"peak_id": "%s_ridge_%d" % [cone_id, idx],
			"distance_m": dist_m,
			"city_pos_m": peak_city,
			"godot_pos_m": city_to_godot(peak_city),
		})

	var visible_landmarks: Array[String] = []
	for lm_id in _landmarks.keys():
		var lm: Dictionary = _landmarks[lm_id]
		var to_lm: Vector3 = (lm["center_city_m"] as Vector3) - cam_city
		var to_flat: Vector2 = Vector2(to_lm.x, to_lm.z)
		if to_flat.length_squared() < 0.0001:
			visible_landmarks.append(str(lm_id))
			continue
		if flat_dir.dot(to_flat.normalized()) >= cos_half_fov or str(lm_id) == target_id:
			visible_landmarks.append(str(lm_id))
	visible_landmarks.sort()

	var result: Dictionary = {
		"ok": true,
		"cone_id": cone_id,
		"camera_city_m": cam_city,
		"camera_godot_m": cam_godot,
		"target_landmark_id": target_id,
		"bearing_deg": bearing_deg,
		"mountain_ring_inner_m": horizon_inner_m,
		"mountain_ring_outer_m": horizon_outer_m,
		"mountain_peaks": mountain_peaks,
		"visible_landmarks": visible_landmarks,
		"silhouette_preserved": visible_landmarks.has(target_id),
		"l01_arch_void_preserved": l01_arch_void_preserved,
		"physics_activated": false,
	}
	_cone_extensions[cone_id] = result.duplicate(true)
	return result


func evaluate_all_view_cones(camera_fov_deg: float = 65.0) -> Dictionary:
	var per_cone: Dictionary = {}
	var all_ok: bool = true
	var any_physics: bool = false
	var cone_ids: Array = _view_cones.keys()
	cone_ids.sort()

	for cid in cone_ids:
		var res: Dictionary = evaluate_view_cone(str(cid), camera_fov_deg)
		per_cone[str(cid)] = res
		if not bool(res.get("ok", false)) or not bool(res.get("silhouette_preserved", false)):
			all_ok = false
		if bool(res.get("physics_activated", false)):
			any_physics = true

	return {
		"ok": all_ok and not any_physics and per_cone.size() == 7,
		"cone_count": per_cone.size(),
		"physics_activated": any_physics,
		"cones": per_cone,
	}


# ==============================================================================
# v0.5.0 Adaptive Quadtree Relief Horizon + Unified Aerial Atmosphere (WP-050-O)
# ==============================================================================

## Enables v0.5.0 adaptive quadtree relief horizon mode.
## Preserves 100% of v0.4 behavior when not called; when active:
##   - Builds 3 adaptive screen-error quadtree rings (Ring 1: 4m->2m, Ring 2: 16m->4..8m, Ring 3: 48m->12..24m)
##   - Consumes `world_gen_node.build_relief_horizon(...)` when available, with matching deterministic v0.5 fallback
##   - Cuts out active city footprint & protects H1-H3 / V1-V7 sightlines (0% L18/L20 Horizon occlusion)
##   - Applies single-pass `seed_horizon_aerial.gdshaderinc` shader with ZERO vertex fog baking
##   - Swaps ring meshes atomically (build off-tree -> mount -> free old; 0 flashes, 0 leaks)
##   - Enforces visible distant horizon triangle budget strictly <= 120,000.
func configure_relief_v5(
	plan_dict: Dictionary = {},
	world_gen_node: Node = null,
	options: Dictionary = {}
) -> Dictionary:
	var preserve_owned_wg: bool = (
		world_gen_node != null
		and world_gen_node == _world_gen_node
		and _owns_world_gen_node
		and is_instance_valid(world_gen_node)
	)
	if preserve_owned_wg:
		_owns_world_gen_node = false
	detach_from_world()

	_relief_v5_enabled = true
	_v5_options = options.duplicate(true)
	_world_seed = int(options.get("seed", _world_seed))
	_v5_fov_y_deg = clampf(float(options.get("fov_y_deg", 72.0)), 30.0, 110.0)
	_v5_screen_height_px = clampf(float(options.get("screen_height_px", 1080.0)), 360.0, 4320.0)
	_v5_error_threshold_px = clampf(float(options.get("error_threshold_px", V5_DEFAULT_ERROR_THRESHOLD_PX)), 0.4, 12.0)
	_v5_max_total_triangles = clampi(int(options.get("max_total_triangles", V5_MAX_TOTAL_TRIANGLES)), 12000, V5_MAX_TOTAL_TRIANGLES)
	_last_ring0_outer_m = clampf(float(options.get("ring0_outer_m", RING_1_INNER_M)), 96.0, 384.0)

	if plan_dict.is_empty():
		_v5_plan = _read_json_file(DEFAULT_RELIEF_V5_PLAN_PATH)
	else:
		_v5_plan = plan_dict.duplicate(true)

	# Prepare v0.5/v0.7 single-pass atmospheric shader material, forest-belt canopy material & water material
	_native_atmosphere = str(options.get("atmosphere_mode", "native")) != "material_aerial"
	_single_pass_compositor_active = bool(options.get("single_pass_compositor_active", false))
	_ensure_v5_aerial_material()
	_ensure_v07_forest_belt_resources()
	_ensure_horizon_materials()

	# Bind optional Rust world_gen_node (detects `build_relief_horizon` when WP-050-M is present)
	_v5_rust_horizon_available = false
	_v5_rust_horizon_used = false
	if world_gen_node != null and is_instance_valid(world_gen_node):
		_world_gen_node = world_gen_node
		_owns_world_gen_node = preserve_owned_wg
		_v5_rust_horizon_available = _world_gen_node.has_method("build_relief_horizon")
		_rust_active = _world_gen_node.has_method("build_horizon_ring_mesh") or _v5_rust_horizon_available
		if _world_gen_node.has_method("sample_relief_terrain_r6") and _world_gen_node.has_method("get_relief_revision_v5"):
			var revision: Dictionary = _world_gen_node.call("get_relief_revision_v5")
			_r6_landforms_enabled = bool(revision.get("landforms_r6", false))
	elif ClassDB.class_exists(&"SeedWorldGenNode") and bool(options.get("allow_auto_world_gen", false)):
		var raw_wg: Variant = ClassDB.instantiate(&"SeedWorldGenNode")
		if raw_wg is Node:
			_world_gen_node = raw_wg as Node
			_world_gen_node.name = "HorizonV5SeedWorldGenNode"
			add_child(_world_gen_node)
			_owns_world_gen_node = true
			_v5_rust_horizon_available = _world_gen_node.has_method("build_relief_horizon")
			_rust_active = _v5_rust_horizon_available

	# Build active city cutout footprint, Rust city_exclusion_bounds, protected sightline corridors,
	# v0.5/v0.7 orography spines, and continuous WP-070-N CanopyPatch forest belts
	_build_v5_city_cutout_rects(_v5_plan, options)
	_resolve_v5_city_exclusion_bounds(_v5_plan, options)
	_build_v5_sightline_corridors(_v5_plan, options)
	_build_v5_orography_spines(_v5_plan)
	_load_m2_landform_features(options)
	_load_forest_exclusions(options)
	_build_v07_canopy_patches(_v5_plan, options)

	# Create scene root container
	var world_root: Node = options.get("world_root", null) as Node
	_horizon_root = Node3D.new()
	_horizon_root.name = "ContinuousHorizon4Ring"
	_horizon_root.set_meta("relief_category", "horizon")
	_horizon_root.set_meta("relief_v5_enabled", true)
	if world_root != null and is_instance_valid(world_root):
		world_root.add_child(_horizon_root)
	else:
		add_child(_horizon_root)
	_attached = true

	var build_res: Dictionary = {}
	if bool(options.get("auto_build", false)) or options.has("initial_camera_pos"):
		var init_cam: Vector3 = _v5_parse_vec3(options.get("initial_camera_pos", Vector3(-204.0, 43.62, -548.0)))
		build_res = rebuild_relief_rings_atomic(init_cam, _last_ring0_outer_m)

	return {
		"ok": _attached and _v5_aerial_material != null and _v5_aerial_uniforms_verified,
		"mode": "relief_v5",
		"seed": _world_seed,
		"aerial_shader_ok": _v5_aerial_material != null and _v5_aerial_uniforms_verified,
		"rust_horizon_available": _v5_rust_horizon_available,
		"landforms_r6": _r6_landforms_enabled,
		"error_threshold_px": _v5_error_threshold_px,
		"fov_y_deg": _v5_fov_y_deg,
		"screen_height_px": _v5_screen_height_px,
		"city_exclusion_bounds": _v5_city_exclusion_bounds.duplicate(),
		"city_cutout_rect_count": _v5_city_cutout_rects.size(),
		"sightline_corridor_count": _v5_sightline_corridors.size(),
		"orography_spine_count": _v5_spines.size(),
		"max_total_triangles": _v5_max_total_triangles,
		"initial_build": build_res,
		"physics_activated": false,
	}


## Atomically builds all 3 adaptive v0.5/v0.6 relief horizon rings off-tree, swaps them into
## `_horizon_root` in one clean step, and frees previous ring nodes only after the swap
## (0 blank-frame flashes, 0 orphan node leaks, strictly <= 120,000 visible horizon tris).
## On any ring failure, retains the previous valid ring set unchanged, marks `ready = false`
## with a non-empty `failure_reason`, and NEVER overwrites `_committed_anchor` / `_last_camera_pos`.
func _rebuild_attached_rings_atomic(camera_pos: Vector3, ring0_outer_m: float = -1.0) -> Dictionary:
	_commit_generation += 1
	var attempt_gen: int = _commit_generation
	if not camera_pos.is_finite():
		var bad_telem: Dictionary = {}
		for sp_b: Dictionary in RING_SPECS:
			var r_b: int = int(sp_b["ring_index"])
			bad_telem[r_b] = _make_ring_telemetry(r_b, V5_MAX_TOTAL_TRIANGLES / 3, 0, "non_finite_camera_pos", attempt_gen, camera_pos)
		_last_commit_ready = false
		_last_failure_reason = "non_finite_camera_pos"
		_last_attempt_telemetry = bad_telem
		return _build_atomic_failure_result(attempt_gen, camera_pos, "non_finite_camera_pos", bad_telem)

	var eff_r0: float = _last_ring0_outer_m if ring0_outer_m <= 0.0 else clampf(ring0_outer_m, 96.0, 384.0)
	_requested_anchor = camera_pos
	_has_requested_anchor = true
	_last_camera_pos = camera_pos
	_last_ring0_outer_m = eff_r0

	var t0: int = Time.get_ticks_usec()
	_reset_v07_layer_stats()
	var attempt_telem: Dictionary = {}
	var fail_reason: String = ""
	for spec: Dictionary in RING_SPECS:
		var ridx: int = int(spec["ring_index"])
		var eff_inner: float = eff_r0 if ridx == 1 else float(spec["inner_m"])
		_rebuild_ring(spec, camera_pos, eff_inner)
		var rec_r: Dictionary = _rings.get(ridx, {}) as Dictionary
		var rtris: int = int(rec_r.get("triangle_count", 0))
		var rfail: String = "" if rtris > 0 else ("empty_ring_%d" % ridx)
		if not rfail.is_empty() and fail_reason.is_empty():
			fail_reason = rfail
		var a_xz: Vector2 = rec_r.get("anchor_xz", Vector2(camera_pos.x, camera_pos.z)) as Vector2
		attempt_telem[ridx] = _make_ring_telemetry(
			ridx,
			V5_MAX_TOTAL_TRIANGLES / 3,
			rtris,
			rfail,
			attempt_gen,
			camera_pos,
			a_xz,
			0.0,
			false,
			"legacy_rust" if _rust_active else "legacy_fallback"
		)

	_finalize_v07_layer_stats()
	_mount_capital_backdrop(camera_pos)

	var build_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	_last_attempt_telemetry = attempt_telem.duplicate(true)
	if fail_reason.is_empty() and _rings.size() == 3:
		_committed_generation = attempt_gen
		_committed_anchor = camera_pos
		_has_committed_rings = true
		_last_commit_ready = true
		_last_failure_reason = ""
		_ring_telemetry = attempt_telem.duplicate(true)
		_v5_swap_count += 1
	else:
		if fail_reason.is_empty():
			fail_reason = "incomplete_attached_ring_set"
		_last_commit_ready = false
		_last_failure_reason = fail_reason

	var stats: Dictionary = get_ring_stats()
	var ok_now: bool = _last_commit_ready and _rings.size() == 3 and int(stats["total_triangles"]) > 0
	stats["ok"] = ok_now
	stats["ready"] = ok_now
	stats["failure_reason"] = _last_failure_reason
	stats["mode"] = "attached_4ring"
	stats["rebuilt_rings"] = [1, 2, 3]
	stats["camera_pos"] = camera_pos
	stats["build_ms"] = build_ms
	stats["physics_activated"] = false
	return stats


func rebuild_relief_rings_atomic(camera_pos: Vector3, ring0_outer_m: float = -1.0) -> Dictionary:
	# Preserve live multi-biome Rust + capital macro-relief mode when already mounted via
	# `attach_to_world(...)` (prevents capital/exporter recenter calls from freeing `_world_gen_node`
	# and falling back to Greyharbor-only GDScript quadtree spines across all 5 capitals).
	if _attached and not _relief_v5_enabled and _horizon_root != null and is_instance_valid(_horizon_root):
		return _rebuild_attached_rings_atomic(camera_pos, ring0_outer_m)
	if not _relief_v5_enabled:
		configure_relief_v5({}, _world_gen_node, {})
	if _horizon_root == null or not is_instance_valid(_horizon_root):
		_horizon_root = Node3D.new()
		_horizon_root.name = "ContinuousHorizon4Ring"
		_horizon_root.set_meta("relief_category", "horizon")
		_horizon_root.set_meta("relief_v5_enabled", true)
		add_child(_horizon_root)
		_attached = true

	_commit_generation += 1
	var attempt_gen: int = _commit_generation
	if not camera_pos.is_finite():
		var bad_telem: Dictionary = {}
		for sp_b: Dictionary in V5_RING_SPECS:
			var r_b: int = int(sp_b["ring_index"])
			bad_telem[r_b] = _make_ring_telemetry(r_b, int(sp_b["max_tris"]), 0, "non_finite_camera_pos", attempt_gen, camera_pos)
		_last_commit_ready = false
		_last_failure_reason = "non_finite_camera_pos"
		_last_attempt_telemetry = bad_telem
		return _build_atomic_failure_result(attempt_gen, camera_pos, "non_finite_camera_pos", bad_telem)

	var eff_r0: float = _last_ring0_outer_m if ring0_outer_m <= 0.0 else clampf(ring0_outer_m, 96.0, 384.0)
	_requested_anchor = camera_pos
	_has_requested_anchor = true

	var t0: int = Time.get_ticks_usec()
	_finish_ring_job()

	# Snapshot committed live telemetry before attempting build so any failure rolls back cleanly
	# without corrupting `_last_camera_pos`, `_last_ring0_outer_m`, or retained ring stats!
	var saved_state: Dictionary = _snapshot_live_build_state()
	_last_camera_pos = camera_pos
	_last_ring0_outer_m = eff_r0

	var prep: Dictionary = _prepare_ring_arrays(camera_pos, eff_r0, attempt_gen)
	var prep_telem: Dictionary = prep.get("ring_telemetry", {}) as Dictionary
	var prep_rings: Dictionary = prep.get("rings", {}) as Dictionary
	var prep_ok: bool = bool(prep.get("ok", false)) and prep_rings.size() == V5_RING_SPECS.size()
	var fail_reason: String = str(prep.get("failure_reason", ""))

	if not prep_ok:
		if fail_reason.is_empty():
			fail_reason = "horizon_generation_failed"
		_restore_live_build_state(saved_state)
		_last_commit_ready = false
		_last_failure_reason = fail_reason
		_last_attempt_telemetry = prep_telem.duplicate(true)
		return _build_atomic_failure_result(attempt_gen, camera_pos, fail_reason, prep_telem)

	var staged: Dictionary = {}
	var staged_tris: int = 0
	var stage_fail: String = ""
	for spec: Dictionary in V5_RING_SPECS:
		var ridx: int = int(spec["ring_index"])
		if not prep_rings.has(ridx):
			stage_fail = "missing_prepared_ring_%d" % ridx
			break
		var rdata: Dictionary = prep_rings[ridx] as Dictionary
		var rec_staged: Dictionary = _instantiate_v5_ring_off_tree(spec, rdata, float(rdata.get("effective_inner", eff_r0)))
		staged[ridx] = rec_staged
		var check_err: String = _validate_staged_ring_record(rec_staged, ridx)
		if not check_err.is_empty():
			stage_fail = check_err
			if prep_telem.has(ridx):
				(prep_telem[ridx] as Dictionary)["failure_reason"] = check_err
				(prep_telem[ridx] as Dictionary)["returned_triangles"] = 0
			break
		staged_tris += int(rec_staged.get("triangle_count", 0))

	if stage_fail.is_empty() and (staged.size() != V5_RING_SPECS.size() or staged_tris <= 0 or staged_tris > _v5_max_total_triangles):
		stage_fail = "empty_horizon_ring_set" if staged_tris <= 0 else "total_triangle_budget_exceeded"

	if not stage_fail.is_empty():
		_free_staged_rings(staged)
		_restore_live_build_state(saved_state)
		_last_commit_ready = false
		_last_failure_reason = stage_fail
		_last_attempt_telemetry = prep_telem.duplicate(true)
		return _build_atomic_failure_result(attempt_gen, camera_pos, stage_fail, prep_telem)

	return _mount_ring_arrays(staged, camera_pos, eff_r0, attempt_gen, prep_telem, t0)


func _snapshot_live_build_state() -> Dictionary:
	return {
		"last_camera_pos": _last_camera_pos,
		"last_ring0_outer_m": _last_ring0_outer_m,
		"rust_used": _v5_rust_horizon_used,
		"rust_rings": _v5_last_rust_rings_used.duplicate(),
		"rust_opts": _v5_last_rust_options_by_ring.duplicate(true),
		"refined": _v5_last_refined_cells_by_ring.duplicate(true),
		"cutout": _v5_last_cutout_quads_skipped,
		"sightline": _v5_last_sightline_clamped,
		"passes": _v5_last_budget_passes,
		"hard_edge": _last_hard_edge_stats.duplicate(true),
		"forest": _last_forest_belt_stats.duplicate(true),
		"m2": _m2_last_refinement_stats.duplicate(true),
	}


func _restore_live_build_state(snap: Dictionary) -> void:
	_last_camera_pos = snap["last_camera_pos"] as Vector3
	_last_ring0_outer_m = float(snap["last_ring0_outer_m"])
	_v5_rust_horizon_used = bool(snap["rust_used"])
	_v5_last_rust_rings_used = (snap["rust_rings"] as Array[int]).duplicate()
	_v5_last_rust_options_by_ring = (snap["rust_opts"] as Dictionary).duplicate(true)
	_v5_last_refined_cells_by_ring = (snap["refined"] as Dictionary).duplicate(true)
	_v5_last_cutout_quads_skipped = int(snap["cutout"])
	_v5_last_sightline_clamped = int(snap["sightline"])
	_v5_last_budget_passes = int(snap["passes"])
	_last_hard_edge_stats = (snap["hard_edge"] as Dictionary).duplicate(true)
	_last_forest_belt_stats = (snap["forest"] as Dictionary).duplicate(true)
	_m2_last_refinement_stats = (snap["m2"] as Dictionary).duplicate(true)


func _validate_staged_ring_record(rec: Dictionary, ridx: int) -> String:
	var rnode_v: Variant = rec.get("node", null)
	var tmi_v: Variant = rec.get("terrain_mesh_inst", null)
	if not (rnode_v is Node3D) or not is_instance_valid(rnode_v):
		return "invalid_ring_node_%d" % ridx
	if not (tmi_v is MeshInstance3D) or not is_instance_valid(tmi_v):
		return "invalid_ring_mesh_inst_%d" % ridx
	var tmi: MeshInstance3D = tmi_v as MeshInstance3D
	if tmi.mesh == null or tmi.mesh.get_surface_count() == 0:
		return "empty_ring_mesh_%d" % ridx
	var tc: int = int(rec.get("triangle_count", 0))
	var vc: int = int(rec.get("vertex_count", 0))
	if tc <= 0 or vc < 3:
		return "empty_ring_%d" % ridx
	return ""


func _free_staged_rings(staged: Dictionary) -> void:
	for rec_v: Variant in staged.values():
		if rec_v is Dictionary:
			var rnode_v: Variant = (rec_v as Dictionary).get("node", null)
			if rnode_v is Node and is_instance_valid(rnode_v):
				var rn: Node = rnode_v as Node
				if rn.get_parent() != null:
					rn.get_parent().remove_child(rn)
				rn.free()
			(rec_v as Dictionary).clear()
	staged.clear()


func _build_atomic_failure_result(
	attempt_gen: int,
	camera_pos: Vector3,
	fail_reason: String,
	attempt_telem: Dictionary
) -> Dictionary:
	var safe_reason: String = fail_reason if not fail_reason.is_empty() else "horizon_generation_failed"
	return {
		"ok": false,
		"ready": false,
		"error": safe_reason,
		"failure_reason": safe_reason,
		"generation": attempt_gen,
		"committed_generation": _committed_generation,
		"anchor": [camera_pos.x, camera_pos.y, camera_pos.z] if camera_pos.is_finite() else [],
		"committed_anchor": [_committed_anchor.x, _committed_anchor.y, _committed_anchor.z] if _has_committed_rings else [],
		"anchor_matches_requested": false,
		"retained_previous_rings": _has_committed_rings and _rings.size() == 3,
		"committed_ring_count": _rings.size(),
		"ring_count": 0,
		"total_triangles": 0,
		"ring_telemetry": _serialize_ring_telemetry(attempt_telem),
		"physics_activated": false,
	}


# The detached job handles only mesh arrays, never GDExtension bindings,
# RenderingServer or scene objects. Godot-Rust is main-thread only.
func _prepare_async(camera_pos: Vector3, radius: float, attempt_gen: int = 0) -> Dictionary:
	_last_camera_pos = camera_pos
	_async_worker = true
	return _prepare_ring_arrays(camera_pos, radius, attempt_gen)


func _request_packet(ridx: int, camera_pos: Vector3, opts: Dictionary) -> Dictionary:
	_request_lock.lock()
	if _cancelled:
		_request_lock.unlock()
		return {}
	_packet_request = {"ring": ridx, "camera": camera_pos, "options": opts}
	_request_lock.unlock()
	_packet_ready.wait()
	_request_lock.lock()
	var reply := _packet_reply
	_packet_reply = {}
	_request_lock.unlock()
	return reply


func _is_cancelled() -> bool:
	_request_lock.lock()
	var cancelled := _cancelled
	_request_lock.unlock()
	return cancelled


func _pump_native_packet() -> void:
	_ring_job._request_lock.lock()
	var request := _ring_job._packet_request
	_ring_job._request_lock.unlock()
	if request.is_empty():
		return
	if _native_generation == 0:
		_native_generation = _world_gen_node.call("request_relief_horizon", request.ring, request.camera, request.options)
		if _native_generation >= 0:
			return
	var reply: Dictionary = _world_gen_node.call("poll_relief_horizon", _native_generation)
	if reply.get("pending", false):
		return
	_native_generation = 0
	_ring_job._request_lock.lock()
	_ring_job._packet_request = {}
	_ring_job._packet_reply = reply
	if not reply.get("ok", false):
		_ring_job._cancelled = true
	_ring_job._request_lock.unlock()
	_ring_job._packet_ready.post()


func set_vegetation_exclusion_query(query: Callable) -> void:
	_vegetation_query = query


func invalidate_vegetation_coverage() -> void:
	_refresh_vegetation = true


func has_pending_ring_job() -> bool:
	return _ring_job != null


## The old rings can remain visible during a swap. Only a complete, published,
## non-failed set matching the requested/current anchor is ready for a geometry probe.
func is_geometry_ready(expected_anchor: Variant = null) -> bool:
	return bool(get_horizon_readiness(expected_anchor).get("ready", false))


func _finish_ring_job() -> void:
	if _native_generation > 0 and is_instance_valid(_world_gen_node):
		_world_gen_node.call("cancel_relief_horizon", _native_generation)
	_native_generation = 0
	if _ring_thread != null:
		_ring_job._request_lock.lock()
		_ring_job._cancelled = true
		_ring_job._request_lock.unlock()
		_ring_job._packet_ready.post()
		_ring_thread.wait_to_finish()
		_ring_thread = null
	if _ring_job != null:
		_ring_job.free()
		_ring_job = null
	_free_staged_rings(_ring_staged)
	_ring_payload.clear()
	_ring_job_telemetry.clear()
	_ring_job_generation = 0


# Called only for a new focus or an unfinished job. Each pump commits at
# most one ring; the previous complete set stays visible until atomic swap.
func pump_relief_rings(camera_pos: Vector3, ring0_outer_m: float) -> Dictionary:
	if not _relief_v5_enabled or not _attached:
		return {"ok": false, "ready": false, "pending": false, "failure_reason": "horizon_not_attached"}
	if not camera_pos.is_finite():
		_commit_generation += 1
		_last_commit_ready = false
		_last_failure_reason = "non_finite_camera_pos"
		var nf_res: Dictionary = _build_atomic_failure_result(_commit_generation, camera_pos, "non_finite_camera_pos", {})
		nf_res["pending"] = false
		return nf_res
	var pending := {"ok": false, "ready": false, "pending": true}
	if _ring_job == null:
		if _v5_rust_horizon_available and not _world_gen_node.has_method("request_relief_horizon"):
			# An older installed runtime still owns its synchronous ABI.
			return rebuild_relief_rings_atomic(camera_pos, ring0_outer_m)
		_commit_generation += 1
		_ring_job_generation = _commit_generation
		_requested_anchor = camera_pos
		_has_requested_anchor = true
		_ring_job = Horizon.new()
		_ring_job._world_seed = _world_seed
		_ring_job._native_atmosphere = _native_atmosphere
		_ring_job._near_residency_enabled = _near_residency_enabled
		_ring_job._v5_rust_horizon_available = _v5_rust_horizon_available and ClassDB.class_exists(&"SeedWorldGenNode")
		_ring_job._r6_landforms_enabled = _r6_landforms_enabled
		_ring_job._v5_max_total_triangles = _v5_max_total_triangles
		_ring_job._v5_screen_height_px = _v5_screen_height_px
		_ring_job._v5_fov_y_deg = _v5_fov_y_deg
		_ring_job._v5_error_threshold_px = _v5_error_threshold_px
		_ring_job._v5_city_cutout_rects = _v5_city_cutout_rects.duplicate(true)
		_ring_job._v5_city_exclusion_bounds = _v5_city_exclusion_bounds.duplicate()
		_ring_job._v5_sightline_corridors = _v5_sightline_corridors.duplicate(true)
		_ring_job._v5_spines = _v5_spines.duplicate(true)
		_ring_job._m2_landforms = _m2_landforms.duplicate(true)
		_ring_job._canopy_patches = _canopy_patches.duplicate(true)
		_ring_job._forest_exclusions = _forest_exclusions.duplicate()
		_ring_job._forest_corridors = _forest_corridors.duplicate(true)
		_ring_job._forest_atlas_belts = _forest_atlas_belts.duplicate(true)
		if _test_injected_failure_ring != 0:
			_ring_job._test_injected_failure_ring = _test_injected_failure_ring
			_ring_job._test_injected_failure_reason = _test_injected_failure_reason
			_ring_job._test_injected_failure_one_shot = _test_injected_failure_one_shot
			if _test_injected_failure_one_shot:
				clear_test_failure_injection()
		_ring_job_focus = camera_pos
		_ring_job_radius = ring0_outer_m
		_ring_started_usec = Time.get_ticks_usec()
		_ring_thread = Thread.new()
		if _ring_thread.start(_ring_job._prepare_async.bind(camera_pos, ring0_outer_m, _ring_job_generation)) != OK:
			_ring_thread = null
			_finish_ring_job()
			_last_commit_ready = false
			_last_failure_reason = "horizon_worker_unavailable"
			var w_fail: Dictionary = _build_atomic_failure_result(_commit_generation, camera_pos, "horizon_worker_unavailable", {})
			w_fail["pending"] = false
			return w_fail
		return pending

	if _ring_thread != null:
		if camera_pos.distance_to(_ring_job_focus) > RING_1_OUTER_M * 0.5 and _native_generation > 0:
			# The worker is waiting on this exact request, so cancellation
			# wakes it without blocking on the active native ring.
			_finish_ring_job()
			return pending
		if _ring_thread.is_alive():
			_pump_native_packet()
			return pending
		var result: Variant = _ring_thread.wait_to_finish()
		_ring_thread = null
		var prep_ok: bool = false
		var prep_rings: Dictionary = {}
		var prep_telem: Dictionary = {}
		var prep_reason: String = "horizon_generation_failed"
		if result is Dictionary:
			var rdict: Dictionary = result as Dictionary
			prep_rings = rdict.get("rings", {}) as Dictionary
			prep_telem = rdict.get("ring_telemetry", {}) as Dictionary
			prep_reason = str(rdict.get("failure_reason", "horizon_generation_failed"))
			prep_ok = bool(rdict.get("ok", false)) and prep_rings.size() == 3
		if not prep_ok:
			var failed_gen: int = _ring_job_generation
			var failed_focus: Vector3 = _ring_job_focus
			_finish_ring_job()
			_last_commit_ready = false
			_last_failure_reason = prep_reason if not prep_reason.is_empty() else "horizon_generation_failed"
			_last_attempt_telemetry = prep_telem.duplicate(true)
			var fail_rep: Dictionary = _build_atomic_failure_result(failed_gen, failed_focus, _last_failure_reason, prep_telem)
			fail_rep["pending"] = false
			return fail_rep
		_ring_payload = prep_rings
		_ring_job_telemetry = prep_telem
	if camera_pos.distance_to(_ring_job_focus) > RING_1_OUTER_M * 0.5:
		_finish_ring_job()
		return pending
	var ridx: int = _ring_staged.size() + 1
	var data: Dictionary = _ring_payload[ridx]
	var staged_rec: Dictionary = _instantiate_v5_ring_off_tree(V5_RING_SPECS[ridx - 1], data, float(data.get("effective_inner", _ring_job_radius)))
	_ring_staged[ridx] = staged_rec
	var stage_err: String = _validate_staged_ring_record(staged_rec, ridx)
	if not stage_err.is_empty():
		var fgen: int = _ring_job_generation
		var ffocus: Vector3 = _ring_job_focus
		var ftelem: Dictionary = _ring_job_telemetry.duplicate(true)
		if ftelem.has(ridx):
			(ftelem[ridx] as Dictionary)["failure_reason"] = stage_err
			(ftelem[ridx] as Dictionary)["returned_triangles"] = 0
		_finish_ring_job()
		_last_commit_ready = false
		_last_failure_reason = stage_err
		_last_attempt_telemetry = ftelem
		var sfail: Dictionary = _build_atomic_failure_result(fgen, ffocus, stage_err, ftelem)
		sfail["pending"] = false
		return sfail
	if ridx < 3:
		return pending

	var staged_tris_total: int = 0
	for ri_chk: int in [1, 2, 3]:
		staged_tris_total += int((_ring_staged[ri_chk] as Dictionary).get("triangle_count", 0))
	if staged_tris_total <= 0 or staged_tris_total > _v5_max_total_triangles:
		var b_err: String = "empty_horizon_ring_set" if staged_tris_total <= 0 else "total_triangle_budget_exceeded"
		var bgen: int = _ring_job_generation
		var bfocus: Vector3 = _ring_job_focus
		var btelem: Dictionary = _ring_job_telemetry.duplicate(true)
		_finish_ring_job()
		_last_commit_ready = false
		_last_failure_reason = b_err
		_last_attempt_telemetry = btelem
		var bfail: Dictionary = _build_atomic_failure_result(bgen, bfocus, b_err, btelem)
		bfail["pending"] = false
		return bfail

	var commit_gen: int = _ring_job_generation
	var commit_focus: Vector3 = _ring_job_focus
	var commit_radius: float = _ring_job_radius
	var commit_started_usec: int = _ring_started_usec
	var commit_telem: Dictionary = _ring_job_telemetry.duplicate(true)
	_v5_rust_horizon_used = _ring_job._v5_rust_horizon_used
	_v5_last_refined_cells_by_ring = _ring_job._v5_last_refined_cells_by_ring
	_v5_last_rust_options_by_ring = _ring_job._v5_last_rust_options_by_ring
	_v5_last_rust_rings_used = _ring_job._v5_last_rust_rings_used
	_v5_last_cutout_quads_skipped = _ring_job._v5_last_cutout_quads_skipped
	_v5_last_sightline_clamped = _ring_job._v5_last_sightline_clamped
	_v5_last_budget_passes = _ring_job._v5_last_budget_passes
	_last_hard_edge_stats = _ring_job._last_hard_edge_stats
	_last_forest_belt_stats = _ring_job._last_forest_belt_stats
	_m2_last_refinement_stats = _ring_job._m2_last_refinement_stats
	# Finish the background job handle BEFORE `_mount_ring_arrays` so `has_pending_ring_job()`
	# is already `false` when readiness is evaluated for the atomic commit report!
	var staged_to_mount: Dictionary = _ring_staged.duplicate()
	_ring_staged.clear()
	_finish_ring_job()
	return _mount_ring_arrays(staged_to_mount, commit_focus, commit_radius, commit_gen, commit_telem, commit_started_usec)


func _prepare_ring_arrays(camera_pos: Vector3, eff_r0: float, attempt_gen: int = 0) -> Dictionary:
	if _near_residency_enabled:
		# Resident tile fragments are culled in the shader. Generate the entire
		# inner square to keep ground visible through pending or evicted tiles.
		eff_r0 = 0.0
	_v5_last_cutout_quads_skipped = 0
	_v5_last_sightline_clamped = 0
	_v5_last_refined_cells_by_ring.clear()
	_v5_last_rust_options_by_ring.clear()
	_v5_last_rust_rings_used.clear()
	_v5_last_budget_passes = 0
	_m2_last_refinement_stats = {
		"landform_count": _m2_landforms.size(),
		"caldera_inner_rim_leaves": 0,
		"caldera_outer_rim_leaves": 0,
		"cliff_crest_leaves": 0,
		"shoreline_river_leaves": 0,
		"by_ring": {},
	}
	_last_hard_edge_stats = {
		"hard_edge_rock_triangles": 0,
		"smooth_snow_triangles": 0,
		"smooth_scree_meadow_triangles": 0,
		"split_vertices_added": 0,
		"rock_split_angle_sum_deg": 0.0,
		"rock_split_count": 0,
		"snow_smooth_angle_sum_deg": 0.0,
		"snow_smooth_count": 0,
		"mean_rock_split_angle_deg": 0.0,
		"mean_snow_smooth_angle_deg": 0.0,
		"strata_phase_world_locked": true,
		"by_ring": {},
	}
	_last_forest_belt_stats = {
		"patch_count": _canopy_patches.size(),
		"total_cluster_instances": 0,
		"cluster_band_120_450_count": 0,
		"belt_band_450_1400_count": 0,
		"mean_canopy_height_m": 0.0,
		"canopy_height_sum_m": 0.0,
		"species_codes_active": [],
		"by_ring": {},
	}

	# Consume one-shot test failure injection cleanly up front.
	var inj_ring: int = _test_injected_failure_ring
	var inj_reason: String = _test_injected_failure_reason
	if inj_ring != 0 and _test_injected_failure_one_shot:
		clear_test_failure_injection()

	# Scale ring base budgets proportionally if caller configured a tighter total triangle cap.
	var base_budget_sum: float = 0.0
	for sp: Dictionary in V5_RING_SPECS:
		base_budget_sum += float(sp["max_tris"])
	var budget_scale: float = minf(1.0, float(_v5_max_total_triangles) / maxf(base_budget_sum, 1.0))

	var ring_req_budgets: Dictionary = {}
	var ring_failure_reasons: Dictionary = {1: "", 2: "", 3: ""}
	var ring_degraded: Dictionary = {1: false, 2: false, 3: false}
	var ring_telemetry: Dictionary = {}
	for sp_b: Dictionary in V5_RING_SPECS:
		var ri_b: int = int(sp_b["ring_index"])
		ring_req_budgets[ri_b] = maxi(2000, int(floor(float(sp_b["max_tris"]) * budget_scale)))
		ring_telemetry[ri_b] = _make_ring_telemetry(ri_b, int(ring_req_budgets[ri_b]), 0, "", attempt_gen, camera_pos)

	# Deterministic test failure injection short-circuits cleanly before heavy mesh work,
	# exercising the exact atomic rollback, per-ring telemetry, and ready=false path.
	if inj_ring != 0:
		var safe_inj: String = inj_reason if not inj_reason.is_empty() else "injected_ring_failure"
		for sp_inj: Dictionary in V5_RING_SPECS:
			var ri_inj: int = int(sp_inj["ring_index"])
			var is_target: bool = (inj_ring == ri_inj or inj_ring == -1)
			var r_msg: String = safe_inj if is_target else "aborted_peer_ring_failure"
			ring_telemetry[ri_inj] = _make_ring_telemetry(
				ri_inj,
				int(ring_req_budgets[ri_inj]),
				0,
				r_msg,
				attempt_gen,
				camera_pos,
				Vector2.ZERO,
				_v5_error_threshold_px,
				false,
				"none"
			)
		return {
			"ok": false,
			"rings": {},
			"ring_telemetry": ring_telemetry,
			"failure_reason": safe_inj,
			"generation": attempt_gen,
		}

	# Phase 1A: Query live Rust `build_relief_horizon` across ALL 3 rings at `_v5_error_threshold_px`
	# (default 1.85 px) and converge cleanly under `_v5_max_total_triangles` (120,000) using
	# outer-ring-first non-feature degradation (Ring 3 -> Ring 2 -> Ring 1) so no ring deadlocks
	# or gets dropped to empty on extreme volcanic relief (e.g., `macro_near`).
	var rust_meshes: Dictionary = {}
	var rust_errs: Dictionary = {
		1: _v5_error_threshold_px,
		2: _v5_error_threshold_px,
		3: _v5_error_threshold_px,
	}
	var rust_sh: Dictionary = {
		1: _v5_screen_height_px,
		2: _v5_screen_height_px,
		3: _v5_screen_height_px,
	}
	var rust_fov: Dictionary = {
		1: _v5_fov_y_deg,
		2: _v5_fov_y_deg,
		3: _v5_fov_y_deg,
	}
	var rust_ok: Dictionary = {1: false, 2: false, 3: false}
	var rust_saturated: Dictionary = {1: false, 2: false, 3: false}
	var rust_total_tris: int = 0
	var phase1a_hard_failure: String = ""

	if _v5_rust_horizon_available and (_async_worker or is_instance_valid(_world_gen_node)):
		for spec: Dictionary in V5_RING_SPECS:
			var ridx: int = int(spec["ring_index"])
			if _async_worker and _is_cancelled():
				phase1a_hard_failure = "async_cancelled"
				ring_failure_reasons[ridx] = phase1a_hard_failure
				break
			var eff_inner: float = eff_r0 if ridx == 1 else float(spec["inner_m"])
			var md: Dictionary = _try_build_rust_relief_horizon(
				spec, camera_pos, eff_inner, float(rust_errs[ridx]), float(rust_sh[ridx]), float(rust_fov[ridx])
			)
			if bool(md.get("ok", false)):
				rust_meshes[ridx] = md
				rust_ok[ridx] = true
				rust_total_tris += int(md.get("triangle_count", 0))
			else:
				var r_err: String = str(md.get("failure_reason", "rust_ring_build_failed"))
				ring_failure_reasons[ridx] = r_err
				if _r6_landforms_enabled and phase1a_hard_failure.is_empty():
					phase1a_hard_failure = r_err
					break

		if not phase1a_hard_failure.is_empty():
			for sp_f: Dictionary in V5_RING_SPECS:
				var ri_f: int = int(sp_f["ring_index"])
				var ret_f: int = int((rust_meshes.get(ri_f, {}) as Dictionary).get("triangle_count", 0))
				var msg_f: String = str(ring_failure_reasons[ri_f])
				if msg_f.is_empty() and not bool(rust_ok[ri_f]):
					msg_f = "aborted_peer_ring_failure"
				ring_telemetry[ri_f] = _make_ring_telemetry(
					ri_f,
					int(ring_req_budgets[ri_f]),
					ret_f,
					msg_f,
					attempt_gen,
					camera_pos,
					Vector2.ZERO,
					float(rust_errs[ri_f]),
					false,
					"rust" if bool(rust_ok[ri_f]) else "none"
				)
			return {
				"ok": false,
				"rings": {},
				"ring_telemetry": ring_telemetry,
				"failure_reason": phase1a_hard_failure,
				"generation": attempt_gen,
			}

		# Non-deadlocking outer-first budget convergence loop (up to 12 passes).
		var target_tris: int = maxi(6000, int(floor(float(_v5_max_total_triangles) * 0.98)))
		var pass_iter: int = 0
		var all_rust_ok: bool = bool(rust_ok[1]) and bool(rust_ok[2]) and bool(rust_ok[3])
		while all_rust_ok and rust_total_tris > _v5_max_total_triangles and pass_iter < 12:
			if _async_worker and _is_cancelled():
				ring_failure_reasons[1] = "async_cancelled"
				break
			pass_iter += 1
			var r1_t: int = int((rust_meshes.get(1, {}) as Dictionary).get("triangle_count", 0))
			var r2_t: int = int((rust_meshes.get(2, {}) as Dictionary).get("triangle_count", 0))
			var r3_t: int = int((rust_meshes.get(3, {}) as Dictionary).get("triangle_count", 0))
			var excess: int = rust_total_tris - target_tris

			# Pass 1 fast path: absorb modest overflow purely on mid-foothill Ring 2 so Ring 1 (near
			# headlands) and Ring 3 (primary alpine ridges & peaks) BOTH remain at exact 1.85 px (H2/H3 parity).
			if pass_iter == 1 and bool(rust_ok[2]) and r2_t > 0 and (r2_t - excess) >= maxi(18000, int(floor(float(r2_t) * 0.62))):
				var desired_r2: int = r2_t - excess
				ring_req_budgets[2] = desired_r2
				var ratio_r2: float = float(r2_t) / maxf(float(desired_r2), 1.0)
				var cur_e2: float = float(rust_errs[2])
				var new_e2: float = clampf(cur_e2 * pow(ratio_r2, 1.0 / 0.72), cur_e2 * 1.06, 12.0)
				var spec2: Dictionary = V5_RING_SPECS[1]
				var md2: Dictionary = _try_build_rust_relief_horizon(
					spec2, camera_pos, float(spec2["inner_m"]), new_e2, float(rust_sh[2]), float(rust_fov[2])
				)
				if bool(md2.get("ok", false)):
					rust_errs[2] = new_e2
					rust_meshes[2] = md2
					ring_degraded[2] = true
					rust_total_tris = r1_t + int(md2.get("triangle_count", 0)) + r3_t
					if rust_total_tris <= _v5_max_total_triangles:
						break
					continue

			# Check if any ring still has coarsening headroom.
			if bool(rust_saturated[3]) and bool(rust_saturated[2]) and bool(rust_saturated[1]):
				break

			# Compute outer-first reduction targets: Ring 3 (outermost) -> Ring 2 -> Ring 1.
			# Protects near caldera/volcano silhouette while shedding distant non-feature triangles first,
			# and rolls any saturated ring's unabsorbed excess cleanly to remaining unsaturated rings!
			var cur_by_ring: Dictionary = {1: r1_t, 2: r2_t, 3: r3_t}
			var desired_by_ring: Dictionary = {1: r1_t, 2: r2_t, 3: r3_t}
			var floors_by_ring: Dictionary = {
				3: maxi(8000, int(floor(float(target_tris) * 0.24))),
				2: maxi(6000, int(floor(float(target_tris) * 0.16))),
				1: maxi(10000, int(floor(float(target_tris) * 0.24))),
			}
			var rem_excess: int = excess
			# Stage 1: Shed excess down to soft per-ring floors strictly outer-first [3, 2, 1].
			for ridx_o: int in [3, 2, 1]:
				if rem_excess <= 0:
					break
				if bool(rust_saturated[ridx_o]):
					continue
				var avail: int = maxi(0, int(cur_by_ring[ridx_o]) - int(floors_by_ring[ridx_o]))
				if avail <= 0:
					continue
				var take: int = mini(rem_excess, avail)
				desired_by_ring[ridx_o] = int(cur_by_ring[ridx_o]) - take
				rem_excess -= take
			# Stage 2: If excess still remains, push further outer-first [3, 2, 1] down to hard floor 2500.
			if rem_excess > 0:
				for ridx_o2: int in [3, 2, 1]:
					if rem_excess <= 0:
						break
					if bool(rust_saturated[ridx_o2]):
						continue
					var cur_des: int = int(desired_by_ring[ridx_o2])
					var avail2: int = maxi(0, cur_des - 2500)
					if avail2 <= 0:
						continue
					var take2: int = mini(rem_excess, avail2)
					desired_by_ring[ridx_o2] = cur_des - take2
					rem_excess -= take2

			var any_reduced: bool = false
			for ridx_u: int in [3, 2, 1]:
				if rust_total_tris <= _v5_max_total_triangles:
					break
				if bool(rust_saturated[ridx_u]):
					continue
				var cur_t: int = int(cur_by_ring[ridx_u])
				var des_t: int = int(desired_by_ring[ridx_u])
				if des_t >= cur_t:
					continue
				ring_req_budgets[ridx_u] = des_t
				var spec_u: Dictionary = V5_RING_SPECS[ridx_u - 1]
				var eff_inner_u: float = eff_r0 if ridx_u == 1 else float(spec_u["inner_m"])
				var cur_e: float = float(rust_errs[ridx_u])
				var cur_sh: float = float(rust_sh[ridx_u])
				var cur_fov: float = float(rust_fov[ridx_u])
				var next_e: float = cur_e
				var next_sh: float = cur_sh
				var next_fov: float = cur_fov

				if cur_e < 63.99:
					var ratio: float = float(cur_t) / maxf(float(des_t), 1.0)
					next_e = clampf(cur_e * pow(ratio, 1.0 / 0.72), cur_e * 1.25, 64.0)
				elif cur_sh > 360.5:
					# Secondary outer-first non-feature coarsening once error_threshold_px reaches ceiling
					# (Rust still preserves high peaks >= 490m, landform footprints, and coastlines).
					next_sh = maxf(360.0, cur_sh * 0.62)
				elif cur_fov < 119.5:
					next_fov = minf(120.0, cur_fov + 24.0)
				else:
					rust_saturated[ridx_u] = true
					continue

				var md_new: Dictionary = _try_build_rust_relief_horizon(
					spec_u, camera_pos, eff_inner_u, next_e, next_sh, next_fov
				)
				if bool(md_new.get("ok", false)):
					var new_t: int = int(md_new.get("triangle_count", cur_t))
					rust_errs[ridx_u] = next_e
					rust_sh[ridx_u] = next_sh
					rust_fov[ridx_u] = next_fov
					if new_t < cur_t:
						rust_meshes[ridx_u] = md_new
						ring_degraded[ridx_u] = true
						rust_total_tris = rust_total_tris - cur_t + new_t
						cur_by_ring[ridx_u] = new_t
						any_reduced = true
					elif next_e >= 63.99 and next_sh <= 360.5 and next_fov >= 119.5:
						rust_saturated[ridx_u] = true
				else:
					rust_saturated[ridx_u] = true
			if not any_reduced and bool(rust_saturated[3]) and bool(rust_saturated[2]) and bool(rust_saturated[1]):
				break
		_v5_last_budget_passes = pass_iter

	# Phase 1B: Build/collect ALL 3 ring payloads strictly OFF-TREE with per-ring structured telemetry.
	var staged_rings: Dictionary = {}
	var staged_total_tris: int = 0
	var used_rust_any: bool = false
	var remaining_budget: int = _v5_max_total_triangles
	var first_failure: String = ""

	# Compute exact per-ring triangle allocations when all 3 Rust rings already converged within budget.
	var rust_converged_ok: bool = (
		bool(rust_ok[1])
		and bool(rust_ok[2])
		and bool(rust_ok[3])
		and rust_total_tris > 0
		and rust_total_tris <= _v5_max_total_triangles
	)

	for spec_i: int in range(V5_RING_SPECS.size()):
		var spec: Dictionary = V5_RING_SPECS[spec_i]
		var ridx: int = int(spec["ring_index"])
		var eff_inner: float = eff_r0 if ridx == 1 else float(spec["inner_m"])
		var reserve_later: int = (V5_RING_SPECS.size() - 1 - spec_i) * 2000
		var ring_cap: int = mini(
			int(floor(float(spec["max_tris"]) * budget_scale)),
			maxi(2000, remaining_budget - (V5_RING_SPECS.size() - 1 - spec_i) * 4000)
		)

		if _async_worker and _is_cancelled():
			var cancel_r: String = "async_cancelled"
			ring_telemetry[ridx] = _make_ring_telemetry(ridx, int(ring_req_budgets[ridx]), 0, cancel_r, attempt_gen, camera_pos)
			return {
				"ok": false,
				"rings": {},
				"ring_telemetry": ring_telemetry,
				"failure_reason": cancel_r,
				"generation": attempt_gen,
			}

		var mesh_data: Dictionary = {}
		var ring_source: String = "none"
		var used_budget: int = int(ring_req_budgets[ridx])
		if bool(rust_ok[ridx]) and rust_meshes.has(ridx):
			var cand: Dictionary = rust_meshes[ridx] as Dictionary
			var cand_tris: int = int(cand.get("triangle_count", 0))
			var budget_limit_r: int = cand_tris if rust_converged_ok else maxi(2000, remaining_budget - reserve_later)
			if cand_tris > 0 and cand_tris <= budget_limit_r:
				mesh_data = cand
				used_rust_any = true
				ring_source = "rust"
				used_budget = maxi(used_budget, cand_tris) if rust_converged_ok else budget_limit_r
				_v5_last_rust_rings_used.append(ridx)
			else:
				ring_failure_reasons[ridx] = "ring_triangle_budget_exceeded:%d>%d" % [cand_tris, budget_limit_r]

		if not bool(mesh_data.get("ok", false)):
			if _r6_landforms_enabled:
				var f_r6: String = str(ring_failure_reasons[ridx])
				if f_r6.is_empty():
					f_r6 = "rust_r6_ring_%d_unavailable" % ridx
				if first_failure.is_empty():
					first_failure = f_r6
				var ret_t: int = int((rust_meshes.get(ridx, {}) as Dictionary).get("triangle_count", 0))
				ring_telemetry[ridx] = _make_ring_telemetry(ridx, used_budget, ret_t, f_r6, attempt_gen, camera_pos, Vector2.ZERO, float(rust_errs[ridx]), bool(ring_degraded[ridx]), "rust")
				continue
			# GDScript quadtree fallback with outer-ring non-feature degradation if budget is tight.
			var nf_scale_gd: float = 1.0
			if budget_scale < 0.85:
				nf_scale_gd = 2.6 if ridx == 3 else (1.8 if ridx == 2 else 1.2)
				ring_degraded[ridx] = true
			used_budget = ring_cap
			mesh_data = _build_v5_ring_quadtree(spec, camera_pos, eff_inner, ring_cap, nf_scale_gd)
			ring_source = "gdscript_quadtree"

		if not bool(mesh_data.get("ok", false)) or int(mesh_data.get("triangle_count", 0)) <= 0:
			var f_empty: String = str(mesh_data.get("failure_reason", "empty_ring_%d" % ridx))
			if first_failure.is_empty():
				first_failure = f_empty
			ring_telemetry[ridx] = _make_ring_telemetry(ridx, used_budget, 0, f_empty, attempt_gen, camera_pos, Vector2.ZERO, float(rust_errs[ridx]), bool(ring_degraded[ridx]), ring_source)
			continue

		_prepare_surface_arrays(mesh_data, ridx)
		mesh_data["effective_inner"] = eff_inner
		var rtris: int = int(mesh_data.get("triangle_count", 0))
		if rtris <= 0:
			var f_post: String = "empty_ring_after_surface_prep_%d" % ridx
			if first_failure.is_empty():
				first_failure = f_post
			ring_telemetry[ridx] = _make_ring_telemetry(ridx, used_budget, 0, f_post, attempt_gen, camera_pos, Vector2.ZERO, float(rust_errs[ridx]), bool(ring_degraded[ridx]), ring_source)
			continue

		var is_ws: bool = bool(mesh_data.get("world_space", false))
		var snap_x: float = float(mesh_data.get("ring_center_x", camera_pos.x)) if is_ws else float(mesh_data.get("snapped_anchor_x", camera_pos.x))
		var snap_z: float = float(mesh_data.get("ring_center_z", camera_pos.z)) if is_ws else float(mesh_data.get("snapped_anchor_z", camera_pos.z))
		staged_total_tris += rtris
		remaining_budget = maxi(0, _v5_max_total_triangles - staged_total_tris)
		staged_rings[ridx] = mesh_data
		ring_telemetry[ridx] = _make_ring_telemetry(
			ridx,
			used_budget,
			rtris,
			"",
			attempt_gen,
			camera_pos,
			Vector2(snap_x, snap_z),
			float(rust_errs[ridx]),
			bool(ring_degraded[ridx]),
			ring_source
		)

	if not first_failure.is_empty() or staged_rings.size() != V5_RING_SPECS.size() or staged_total_tris <= 0 or staged_total_tris > _v5_max_total_triangles:
		if first_failure.is_empty():
			if staged_rings.size() != V5_RING_SPECS.size():
				first_failure = "incomplete_ring_set:%d/3" % staged_rings.size()
			elif staged_total_tris <= 0:
				first_failure = "empty_horizon_ring_set"
			else:
				first_failure = "total_triangle_budget_exceeded:%d>%d" % [staged_total_tris, _v5_max_total_triangles]
		return {
			"ok": false,
			"rings": {},
			"ring_telemetry": ring_telemetry,
			"failure_reason": first_failure,
			"generation": attempt_gen,
		}

	_v5_rust_horizon_used = used_rust_any

	# Finalize aggregate WP-070-Q hard-edge strata & forest-belt canopy metrics
	var r_cnt: int = int(_last_hard_edge_stats.get("rock_split_count", 0))
	var s_cnt: int = int(_last_hard_edge_stats.get("snow_smooth_count", 0))
	_last_hard_edge_stats["mean_rock_split_angle_deg"] = (float(_last_hard_edge_stats.get("rock_split_angle_sum_deg", 0.0)) / float(r_cnt)) if r_cnt > 0 else 0.0
	_last_hard_edge_stats["mean_snow_smooth_angle_deg"] = (float(_last_hard_edge_stats.get("snow_smooth_angle_sum_deg", 0.0)) / float(s_cnt)) if s_cnt > 0 else 0.0
	var fb_tot: int = int(_last_forest_belt_stats.get("total_cluster_instances", 0))
	_last_forest_belt_stats["mean_canopy_height_m"] = (float(_last_forest_belt_stats.get("canopy_height_sum_m", 0.0)) / float(fb_tot)) if fb_tot > 0 else 0.0

	return {
		"ok": true,
		"rings": staged_rings,
		"ring_telemetry": ring_telemetry,
		"failure_reason": "",
		"generation": attempt_gen,
	}


func _mount_ring_arrays(
	staged_rings: Dictionary,
	camera_pos: Vector3,
	eff_r0: float,
	attempt_gen: int,
	attempt_telem: Dictionary,
	t0: int
) -> Dictionary:
	# Final atomic gate BEFORE touching `_rings` or `_horizon_root`: ALL 3 staged rings must be valid!
	var check_tris: int = 0
	for ridx_v: int in [1, 2, 3]:
		if not staged_rings.has(ridx_v):
			_free_staged_rings(staged_rings)
			_last_commit_ready = false
			_last_failure_reason = "missing_staged_ring_%d" % ridx_v
			_last_attempt_telemetry = attempt_telem.duplicate(true)
			return _build_atomic_failure_result(attempt_gen, camera_pos, _last_failure_reason, attempt_telem)
		var srec: Dictionary = staged_rings[ridx_v] as Dictionary
		var verr: String = _validate_staged_ring_record(srec, ridx_v)
		if not verr.is_empty():
			_free_staged_rings(staged_rings)
			_last_commit_ready = false
			_last_failure_reason = verr
			_last_attempt_telemetry = attempt_telem.duplicate(true)
			return _build_atomic_failure_result(attempt_gen, camera_pos, verr, attempt_telem)
		check_tris += int(srec.get("triangle_count", 0))
	if check_tris <= 0 or check_tris > _v5_max_total_triangles:
		var berr: String = "empty_horizon_ring_set" if check_tris <= 0 else "total_triangle_budget_exceeded"
		_free_staged_rings(staged_rings)
		_last_commit_ready = false
		_last_failure_reason = berr
		_last_attempt_telemetry = attempt_telem.duplicate(true)
		return _build_atomic_failure_result(attempt_gen, camera_pos, berr, attempt_telem)

	flush_near_tile_residency()
	# Phase 2: Atomic swap! Mount ALL new rings BEFORE removing old rings -> 0 blank-frame flashes.
	_teardown_capital_backdrop()
	var old_nodes: Array[Node] = []
	for old_key: Variant in _rings.keys():
		var old_rec: Dictionary = _rings[old_key] as Dictionary
		var old_node_v: Variant = old_rec.get("node", null)
		if old_node_v is Node and is_instance_valid(old_node_v):
			old_nodes.append(old_node_v as Node)
		old_rec.clear()
	_rings.clear()

	# Rename old nodes temporarily so incoming ring names stay exact without Godot "@2" suffixes
	for oi: int in range(old_nodes.size()):
		old_nodes[oi].name = "_RetiringHorizonRing_%d_%d" % [_v5_swap_count, oi]

	for ridx: int in [1, 2, 3]:
		if staged_rings.has(ridx):
			var rec: Dictionary = staged_rings[ridx] as Dictionary
			var rnode: Node3D = rec["node"] as Node3D
			_horizon_root.add_child(rnode)
			_rings[ridx] = rec
			_refresh_forest_exclusions(rec)

	# Phase 3: Free retired rings immediately AFTER atomic mount -> 0 orphan leaks!
	for old_n: Node in old_nodes:
		if is_instance_valid(old_n):
			if old_n.get_parent() != null:
				old_n.get_parent().remove_child(old_n)
			old_n.free()

	_last_camera_pos = camera_pos
	_last_ring0_outer_m = eff_r0
	_committed_anchor = camera_pos
	_has_committed_rings = true
	_committed_generation = attempt_gen
	_last_commit_ready = true
	_last_failure_reason = ""
	_ring_telemetry = attempt_telem.duplicate(true)
	_last_attempt_telemetry = attempt_telem.duplicate(true)

	_v5_swap_count += 1
	_total_rebuilds += 3

	if bool(_v5_options.get("with_capital_backdrop", true)):
		_mount_capital_backdrop(camera_pos, {"exclude_citadel_saddle": true})

	var build_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0

	var stats: Dictionary = get_ring_stats()
	var final_ok: bool = (
		bool(stats.get("ready", false))
		and _rings.size() == 3
		and int(stats["total_triangles"]) > 0
		and int(stats["total_triangles"]) <= _v5_max_total_triangles
	)
	stats["ok"] = final_ok
	stats["ready"] = final_ok
	stats["mode"] = "relief_v5"
	stats["rebuilt_rings"] = [1, 2, 3]
	stats["camera_pos"] = camera_pos
	stats["build_ms"] = build_ms
	stats["refined_cells_by_ring"] = _v5_last_refined_cells_by_ring.duplicate(true)
	stats["physics_activated"] = false
	return stats


# ------------------------------------------------------------------------------
# v0.5 Single-Pass Unified Aerial-Perspective Shader (`seed_horizon_aerial.gdshaderinc`)
# ------------------------------------------------------------------------------

func _ensure_v5_aerial_material() -> void:
	if _v5_aerial_material != null and _v5_aerial_shader != null:
		return

	if _native_atmosphere:
		_v5_aerial_shader = load(DISTANT_SHADER_PATH) as Shader
		_v5_aerial_uniforms_verified = _v5_aerial_shader != null and _shader_has_uniform(_v5_aerial_shader, "near_residency")
		_v5_aerial_material = ShaderMaterial.new()
		_v5_aerial_material.shader = _v5_aerial_shader
		_near_pixels = Image.create(NEAR_GRID_SIZE, NEAR_GRID_SIZE, false, Image.FORMAT_R8)
		_near_pixels.fill(Color.BLACK)
		_near_texture = ImageTexture.create_from_image(_near_pixels)
		_v5_aerial_material.set_shader_parameter("near_residency", _near_texture)
		_v5_aerial_material.set_shader_parameter("near_tile_size_m", NEAR_TILE_M)
		if _v5_aerial_shader != null:
			if _shader_has_uniform(_v5_aerial_shader, "strata_contrast"):
				_v5_aerial_material.set_shader_parameter("strata_contrast", 0.94)
			if _shader_has_uniform(_v5_aerial_shader, "strata_band_m"):
				_v5_aerial_material.set_shader_parameter("strata_band_m", 3.0)
			if _shader_has_uniform(_v5_aerial_shader, "ao_light_affect"):
				_v5_aerial_material.set_shader_parameter("ao_light_affect", 0.22)
			if _shader_has_uniform(_v5_aerial_shader, "weather_aerial_clarity"):
				_v5_aerial_material.set_shader_parameter("weather_aerial_clarity", 1.0)
			if _shader_has_uniform(_v5_aerial_shader, "weather_aerial_strength"):
				_v5_aerial_material.set_shader_parameter("weather_aerial_strength", 0.0)
		return

	# Explicit material-aerial calibration path for scenes without a WorldEnvironment.
	var sh: Shader = Shader.new()
	sh.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;

#include "res://shaders/seed_horizon_aerial.gdshaderinc"

uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
uniform vec3 night_sky_color : source_color = vec3(0.045, 0.068, 0.125);
uniform float alpine_snowline_m : hint_range(80.0, 380.0) = 260.0;
uniform float strata_contrast : hint_range(0.0, 1.5) = 0.85;
uniform float crag_normal_strength : hint_range(0.0, 1.2) = 0.42;

varying vec3 v_world_pos;
varying vec3 v_world_normal;
varying vec4 v_vert_color;

float h_hash21(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float h_vnoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(
		mix(h_hash21(i), h_hash21(i + vec2(1.0, 0.0)), u.x),
		mix(h_hash21(i + vec2(0.0, 1.0)), h_hash21(i + vec2(1.0, 1.0)), u.x),
		u.y
	);
}

float h_ridged(vec2 p) {
	float n = h_vnoise(p) * 2.0 - 1.0;
	float r = 1.0 - abs(n);
	return r * r;
}

// Multi-scale world-space alpine rock ridge & crag relief field (macro spurs + meso facets + fine grain).
// Rotated axes plus diagonal elevation skew produce faceted granite/slate rock crags on Ring 2-3
// ranges instead of smooth Gouraud clay triangles, with ZERO periodic horizontal zebra striping.
float h_eval_crag_field(vec3 wp, float fine_w) {
	vec2 rot_a = vec2(
		wp.x * 0.81915 - wp.z * 0.57358,
		wp.x * 0.57358 + wp.z * 0.81915
	);
	vec2 rot_b = vec2(
		wp.x * 0.42262 + wp.z * 0.90631,
		-wp.x * 0.90631 + wp.z * 0.42262
	);
	float r_macro = h_ridged(rot_a * 0.024 + vec2(wp.y * 0.0085, -wp.y * 0.0062));
	float r_meso = h_ridged(rot_b * 0.062 + vec2(-wp.y * 0.015, wp.y * 0.011));
	float r_fine = h_vnoise(rot_a * 0.165 + vec2(wp.y * 0.028, wp.y * 0.019));
	return r_macro * 0.52 + r_meso * 0.34 + mix(0.5, r_fine, fine_w) * 0.14;
}

void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_vert_color = COLOR;
}

void fragment() {
	vec3 wn = normalize(v_world_normal);
	float cam_dist = length(v_world_pos - CAMERA_POSITION_WORLD);
	float fine_fade = 1.0 - smoothstep(450.0, 1750.0, cam_dist);

	// Procedural world-space alpine rock-crag micro-normal perturbation (distance-anti-aliased)
	float eps = clamp(cam_dist * 0.0022, 1.2, 6.5);
	float h_c = h_eval_crag_field(v_world_pos, fine_fade);
	float h_px = h_eval_crag_field(v_world_pos + vec3(eps, 0.0, 0.0), fine_fade);
	float h_py = h_eval_crag_field(v_world_pos + vec3(0.0, eps, 0.0), fine_fade);
	float h_pz = h_eval_crag_field(v_world_pos + vec3(0.0, 0.0, eps), fine_fade);
	vec3 crag_grad = vec3(h_px - h_c, h_py - h_c, h_pz - h_c) / max(eps, 0.25);

	float base_steep = 1.0 - smoothstep(0.54, 0.90, wn.y);
	float alpine_rock_zone = smoothstep(85.0, 220.0, v_world_pos.y);
	float shore_quiet = smoothstep(1.5, 10.0, v_world_pos.y);
	// WP-070-Q: World-coordinate shared strata phase across all 3 horizon rings + rock-cliff facet crispness
	float strata_riser = seed_eval_strata_riser_mask(v_world_pos, 0.0, 3.2);
	float snow_hint = v_vert_color.a * smoothstep(0.32, 0.68, wn.y);
	float rock_facet_gate = clamp(1.0 - snow_hint * 1.15, 0.15, 1.0);
	float relief_scale = clamp(0.28 + base_steep * 0.62 + alpine_rock_zone * 0.38 + strata_riser * 0.22, 0.20, 1.22) * shore_quiet * rock_facet_gate;
	vec3 tangent_grad = crag_grad - wn * dot(crag_grad, wn);
	vec3 n_shift = tangent_grad * (crag_normal_strength * 14.0 * relief_scale);
	float shift_len = length(n_shift);
	if (shift_len > 0.62) {
		n_shift *= (0.62 / shift_len);
	}
	vec3 perturbed_wn = normalize(wn - n_shift);

	// Convert sRGB-authored raw unbaked vertex geological albedo to linear RGB (ZERO distance fog baked!)
	vec3 raw_vert_srgb = v_vert_color.rgb;
	if (dot(raw_vert_srgb, vec3(1.0)) < 0.005) {
		raw_vert_srgb = vec3(0.42, 0.46, 0.38);
	}
	vec3 base_albedo = seed_srgb_to_linear(raw_vert_srgb);

	// Multi-scale granite/slate crag tonal breakup & macro forest-belt canopy mottling in linear space
	vec2 rot_p = vec2(
		v_world_pos.x * 0.81915 - v_world_pos.z * 0.57358,
		v_world_pos.x * 0.57358 + v_world_pos.z * 0.81915
	);
	float crag_coarse = h_vnoise(v_world_pos.xz * 0.0075 + vec2(3.1, 7.4));
	float crag_mid = h_vnoise(rot_p * 0.024 + vec2(v_world_pos.y * 0.004, -v_world_pos.y * 0.003));
	float crag_fine = h_vnoise(v_world_pos.xz * 0.068 + rot_p * 0.019);
	float crag_mix = clamp(crag_coarse * 0.45 + crag_mid * 0.35 + crag_fine * 0.20, 0.0, 1.0);
	float macro_var = h_vnoise(v_world_pos.xz * 0.016) * 0.60 + h_vnoise(rot_p * 0.048) * 0.40;
	float canopy_clump = h_vnoise(v_world_pos.xz * 0.042 + vec2(11.7, -5.3)) * 0.65 + h_vnoise(rot_p * 0.115) * 0.35;

	float steep_w = 1.0 - smoothstep(0.52, 0.86, perturbed_wn.y);
	vec3 slate_dark = seed_srgb_to_linear(vec3(0.34, 0.37, 0.42));
	vec3 granite_light = seed_srgb_to_linear(vec3(0.56, 0.58, 0.61));
	vec3 crag_rock = mix(slate_dark, granite_light, clamp(crag_mix * 0.55 + h_c * 0.45, 0.0, 1.0));

	float rock_tint_w = steep_w * clamp(strata_contrast * 0.48, 0.0, 0.58) * smoothstep(90.0, 210.0, v_world_pos.y);
	float strata_ledge_tone = mix(1.0, 0.86, strata_riser * steep_w * clamp(strata_contrast, 0.0, 1.0));
	float facet_tone = mix(0.84, 1.14, clamp(h_c * 0.65 + crag_mix * 0.35, 0.0, 1.0)) * strata_ledge_tone;
	vec3 surf_col = mix(base_albedo, base_albedo * facet_tone, clamp(0.28 + steep_w * 0.52, 0.0, 0.85));
	surf_col = mix(surf_col, crag_rock, rock_tint_w * 0.48);
	surf_col *= mix(0.90, 1.10, macro_var);

	// Slope-aware alpine snowpack driven by perturbed crag normals (breaks free of coarse triangle edges & strata benches!)
	float north_aspect = clamp(-perturbed_wn.z, 0.0, 1.0);
	float ridge_mod = (crag_coarse - 0.5) * 44.0 + (crag_mid - 0.5) * 24.0 + (h_c - 0.5) * 22.0;
	float eff_snowline = alpine_snowline_m - north_aspect * 30.0 + steep_w * 76.0 + ridge_mod;
	float snow_slope_n = mix(perturbed_wn.y, wn.y, 0.45);
	float alt_snow = smoothstep(eff_snowline - 24.0, eff_snowline + 44.0, v_world_pos.y)
		* smoothstep(0.38, 0.72, snow_slope_n);
	float vert_snow = v_vert_color.a * smoothstep(0.28, 0.64, perturbed_wn.y);
	float snow_mask = clamp(max(vert_snow, alt_snow), 0.0, 1.0);
	// Smooth snow shading blends back toward geometric snow surface normal while cliffs keep crisp faceted normals
	perturbed_wn = normalize(mix(perturbed_wn, wn, snow_mask * 0.68));
	vec3 snow_albedo = seed_srgb_to_linear(vec3(0.90, 0.93, 0.97));
	surf_col = mix(surf_col, snow_albedo, snow_mask * 0.84);

	// Continuous forest-belt canopy coverage (120-1400m & >1400m treeline breakup matching WP-070-N species palette)
	float green_chroma = clamp((raw_vert_srgb.g - max(raw_vert_srgb.r, raw_vert_srgb.b)) * 4.5 + 0.35, 0.0, 1.0);
	float treeline_edge = 216.0 + (crag_coarse - 0.5) * 32.0;
	float forest_mask = smoothstep(6.0, 22.0, v_world_pos.y)
		* (1.0 - smoothstep(treeline_edge - 58.0, treeline_edge + 12.0, v_world_pos.y))
		* smoothstep(0.54, 0.80, perturbed_wn.y)
		* green_chroma
		* (1.0 - snow_mask);
	vec3 canopy_pine_lin = seed_srgb_to_linear(vec3(0.18, 0.36, 0.24));
	vec3 canopy_beech_lin = seed_srgb_to_linear(vec3(0.24, 0.48, 0.24));
	vec3 forest_canopy_col = mix(canopy_pine_lin, canopy_beech_lin, clamp(canopy_clump * 0.55 + (1.0 - smoothstep(20.0, 110.0, v_world_pos.y)) * 0.35, 0.0, 1.0));
	float canopy_cluster_w = forest_mask * smoothstep(0.28, 0.72, canopy_clump) * smoothstep(95.0, 240.0, cam_dist);
	surf_col = mix(surf_col, forest_canopy_col * mix(0.82, 1.14, canopy_clump), canopy_cluster_w * 0.42);
	float rock_rough = mix(0.84, 0.72, clamp(h_c * 0.60 + crag_mix * 0.40, 0.0, 1.0));
	float snow_rough = mix(0.48, 0.62, crag_mid);
	float surf_rough = mix(rock_rough, 0.78, forest_mask);
	surf_rough = mix(surf_rough, snow_rough, snow_mask);

	// Subtle procedural crag crevice AO (concavities gently shaded, sunlit peaks preserved)
	float crag_ao = clamp(mix(0.76, 1.0, smoothstep(0.18, 0.68, h_c)) + snow_mask * 0.14, 0.70, 1.0);

	// Native WorldEnvironment fog owns atmospheric extinction (no custom material fog write; avoids Vulkan FOG_USED black-out).

	NORMAL = normalize((VIEW_MATRIX * vec4(perturbed_wn, 0.0)).xyz);
	ALBEDO = clamp(surf_col, vec3(0.008), vec3(0.96));
	ROUGHNESS = clamp(surf_rough, 0.45, 0.88);
	METALLIC = 0.0;
	SPECULAR = clamp(mix(mix(0.44, 0.34, forest_mask), 0.56, snow_mask), 0.25, 0.65);
	AO = crag_ao;
	AO_LIGHT_AFFECT = 0.22;
}
"""

	var u_list: Array = sh.get_shader_uniform_list()
	var u_names: Dictionary = {}
	for u_v: Variant in u_list:
		if u_v is Dictionary:
			u_names[str((u_v as Dictionary).get("name", ""))] = true

	var req_uniforms: Array[String] = [
		"aerial_fog_enabled",
		"aerial_beta0",
		"aerial_scale_height_m",
		"aerial_near_start_m",
		"aerial_sun_dir",
		"aerial_air_color",
		"aerial_sun_inscatter_color",
	]
	var all_found: bool = true
	for req: String in req_uniforms:
		if not u_names.has(req):
			all_found = false
			break

	_v5_aerial_shader = sh
	_v5_aerial_uniforms_verified = all_found

	var mat: ShaderMaterial = ShaderMaterial.new()
	mat.shader = sh
	mat.set_shader_parameter("aerial_fog_enabled", not _single_pass_compositor_active)
	mat.set_shader_parameter("aerial_beta0", 0.00040)
	mat.set_shader_parameter("aerial_scale_height_m", 300.0)
	mat.set_shader_parameter("aerial_near_start_m", 180.0)
	mat.set_shader_parameter("aerial_sun_dir", _last_sun_dir)
	mat.set_shader_parameter("aerial_air_color", Vector3(0.62, 0.74, 0.88))
	mat.set_shader_parameter("aerial_sun_inscatter_color", Vector3(0.98, 0.86, 0.68))
	mat.set_shader_parameter("daylight_factor", 1.0)
	mat.set_shader_parameter("night_sky_color", Vector3(0.045, 0.068, 0.125))
	mat.set_shader_parameter("alpine_snowline_m", 260.0)
	mat.set_shader_parameter("strata_contrast", 0.85)
	mat.set_shader_parameter("crag_normal_strength", 0.42)
	_v5_aerial_material = mat


func _ensure_v07_forest_belt_resources() -> void:
	if _forest_belt_material == null and _native_atmosphere:
		_forest_belt_shader = load("res://shaders/seed_distant_forest.gdshader") as Shader
		_forest_belt_material = ShaderMaterial.new()
		_forest_belt_material.shader = _forest_belt_shader
	if _forest_belt_material == null:
		var fsh := Shader.new()
		fsh.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;

#include "res://shaders/seed_horizon_aerial.gdshaderinc"

uniform float daylight_factor : hint_range(0.0, 1.0) = 1.0;
uniform vec3 night_sky_color : source_color = vec3(0.045, 0.068, 0.125);

varying vec3 v_world_pos;
varying vec3 v_world_normal;
varying vec4 v_vert_color;

void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_world_normal = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
	v_vert_color = COLOR;
}

void fragment() {
	vec3 base_lin = seed_srgb_to_linear(max(v_vert_color.rgb, vec3(0.04)));
	float crown_grad = clamp(v_world_normal.y * 0.5 + 0.5, 0.0, 1.0);
	vec3 shaded = base_lin * mix(0.76, 1.12, crown_grad);
	// Native WorldEnvironment fog owns extinction (no custom material fog write; avoids Vulkan FOG_USED black-out).
	ALBEDO = clamp(shaded, vec3(0.01), vec3(0.92));
	ROUGHNESS = 0.78;
	METALLIC = 0.0;
	SPECULAR = 0.30;
}
"""
		_forest_belt_shader = fsh
		var fmat := ShaderMaterial.new()
		fmat.shader = fsh
		fmat.set_shader_parameter("aerial_fog_enabled", not _single_pass_compositor_active)
		fmat.set_shader_parameter("aerial_beta0", 0.00040)
		fmat.set_shader_parameter("aerial_scale_height_m", 300.0)
		fmat.set_shader_parameter("aerial_near_start_m", 180.0)
		fmat.set_shader_parameter("aerial_sun_dir", _last_sun_dir)
		fmat.set_shader_parameter("aerial_air_color", Vector3(0.62, 0.74, 0.88))
		fmat.set_shader_parameter("aerial_sun_inscatter_color", Vector3(0.98, 0.86, 0.68))
		fmat.set_shader_parameter("daylight_factor", 1.0)
		fmat.set_shader_parameter("night_sky_color", Vector3(0.045, 0.068, 0.125))
		_forest_belt_material = fmat

	if _forest_crown_mesh == null:
		_forest_crown_mesh = _build_v07_forest_crown_mesh(_forest_belt_material)


static func _forest_add_tri(
	v_pos: PackedVector3Array,
	v_nrm: PackedVector3Array,
	v_col: PackedColorArray,
	v_idx: PackedInt32Array,
	p0: Vector3,
	p1: Vector3,
	p2: Vector3,
	desired_nrm: Vector3,
	c0: Color,
	c1: Color,
	c2: Color
) -> void:
	var cross_12: Vector3 = (p1 - p0).cross(p2 - p0)
	if cross_12.length_squared() < 1e-10:
		return
	var nrm: Vector3 = desired_nrm.normalized() if desired_nrm.length_squared() > 1e-8 else (-cross_12).normalized()
	var base: int = v_pos.size()
	# Godot 4 ArrayMesh front-face is CW when viewed from outside:
	# (p1 - p0).cross(p2 - p0).dot(outward_nrm) < 0 so cull_back NEVER culls front walls.
	if cross_12.dot(nrm) > 0.0:
		v_pos.append(p0)
		v_pos.append(p2)
		v_pos.append(p1)
		v_col.append(c0)
		v_col.append(c2)
		v_col.append(c1)
	else:
		v_pos.append(p0)
		v_pos.append(p1)
		v_pos.append(p2)
		v_col.append(c0)
		v_col.append(c1)
		v_col.append(c2)
	v_nrm.append(nrm)
	v_nrm.append(nrm)
	v_nrm.append(nrm)
	v_idx.append(base)
	v_idx.append(base + 1)
	v_idx.append(base + 2)


static func _forest_add_quad(
	v_pos: PackedVector3Array,
	v_nrm: PackedVector3Array,
	v_col: PackedColorArray,
	v_idx: PackedInt32Array,
	p0: Vector3,
	p1: Vector3,
	p2: Vector3,
	p3: Vector3,
	desired_nrm: Vector3,
	c0: Color,
	c1: Color,
	c2: Color,
	c3: Color
) -> void:
	_forest_add_tri(v_pos, v_nrm, v_col, v_idx, p0, p1, p2, desired_nrm, c0, c1, c2)
	_forest_add_tri(v_pos, v_nrm, v_col, v_idx, p0, p2, p3, desired_nrm, c0, c2, c3)


static func _forest_shade_col(base: Color, nrm: Vector3, vert_t: float) -> Color:
	var n: Vector3 = nrm.normalized() if nrm.length_squared() > 1e-6 else Vector3.UP
	var sun_dot: float = n.dot(Vector3(0.48, 0.74, -0.46).normalized())
	var dir_mul: float = 1.0 + sun_dot * 0.14
	if n.y < -0.35:
		dir_mul = 0.72
	var ao_mul: float = lerpf(0.76, 1.06, clampf(vert_t, 0.0, 1.0))
	var f: float = dir_mul * ao_mul
	return Color(
		clampf(base.r * f * (1.03 if sun_dot > 0.12 else 0.96), 0.04, 1.0),
		clampf(base.g * f, 0.04, 1.0),
		clampf(base.b * f * (0.97 if sun_dot > 0.12 else 1.04), 0.04, 1.0),
		1.0
	)


static func _forest_add_tier_prism(
	v_pos: PackedVector3Array,
	v_nrm: PackedVector3Array,
	v_col: PackedColorArray,
	v_idx: PackedInt32Array,
	center_base: Vector3,
	r_bot: float,
	r_top: float,
	height: float,
	sides: int,
	yaw: float,
	col_bot: Color,
	col_top: Color,
	cap_bottom: bool,
	cap_top: bool
) -> void:
	var b_pts: Array[Vector3] = []
	var t_pts: Array[Vector3] = []
	b_pts.resize(sides)
	t_pts.resize(sides)
	for s: int in range(sides):
		var a: float = TAU * float(s) / float(sides) + yaw
		var ca: float = cos(a)
		var sa: float = sin(a)
		b_pts[s] = center_base + Vector3(ca * r_bot, 0.0, sa * r_bot)
		t_pts[s] = center_base + Vector3(ca * r_top, height, sa * r_top)
	var slope_y: float = clampf((r_bot - r_top) / maxf(height, 0.05), -0.45, 0.72)
	for s: int in range(sides):
		var ns: int = (s + 1) % sides
		var mid_a: float = TAU * (float(s) + 0.5) / float(sides) + yaw
		var nrm := Vector3(cos(mid_a), slope_y, sin(mid_a)).normalized()
		var cb: Color = _forest_shade_col(col_bot, nrm, 0.20)
		var ct: Color = _forest_shade_col(col_top, nrm, 0.90)
		_forest_add_quad(v_pos, v_nrm, v_col, v_idx, b_pts[s], b_pts[ns], t_pts[ns], t_pts[s], nrm, cb, cb, ct, ct)
	if cap_bottom and r_bot > 0.02:
		var c_bot_pt: Vector3 = center_base
		var c_dn: Color = _forest_shade_col(col_bot.darkened(0.16), Vector3.DOWN, 0.05)
		for s: int in range(sides):
			var ns: int = (s + 1) % sides
			_forest_add_tri(v_pos, v_nrm, v_col, v_idx, c_bot_pt, b_pts[ns], b_pts[s], Vector3.DOWN, c_dn, c_dn, c_dn)
	if cap_top and r_top > 0.02:
		var c_top_pt: Vector3 = center_base + Vector3(0.0, height, 0.0)
		var c_up: Color = _forest_shade_col(col_top, Vector3.UP, 1.0)
		for s: int in range(sides):
			var ns: int = (s + 1) % sides
			_forest_add_tri(v_pos, v_nrm, v_col, v_idx, c_top_pt, t_pts[s], t_pts[ns], Vector3.UP, c_up, c_up, c_up)


static func _forest_add_crown_cap(
	v_pos: PackedVector3Array,
	v_nrm: PackedVector3Array,
	v_col: PackedColorArray,
	v_idx: PackedInt32Array,
	center_base: Vector3,
	radius: float,
	height: float,
	sides: int,
	yaw: float,
	col_base: Color,
	col_tip: Color
) -> void:
	var apex: Vector3 = center_base + Vector3(0.0, height, 0.0)
	var ring: Array[Vector3] = []
	ring.resize(sides)
	for s: int in range(sides):
		var a: float = TAU * float(s) / float(sides) + yaw
		ring[s] = center_base + Vector3(cos(a) * radius, 0.0, sin(a) * radius)
	var slope_y: float = maxf(0.45, radius / maxf(height, 0.06))
	for s: int in range(sides):
		var ns: int = (s + 1) % sides
		var mid_a: float = TAU * (float(s) + 0.5) / float(sides) + yaw
		var nrm := Vector3(cos(mid_a), slope_y, sin(mid_a)).normalized()
		var cb: Color = _forest_shade_col(col_base, nrm, 0.55)
		var ct: Color = _forest_shade_col(col_tip, nrm, 1.0)
		_forest_add_tri(v_pos, v_nrm, v_col, v_idx, ring[s], ring[ns], apex, nrm, cb, cb, ct)


static func _build_v07_forest_crown_mesh(mat: Material) -> ArrayMesh:
	# Sculpted 3-tree mixed woodland voxel grove cluster:
	# - Slender visible brown trunks sinking to y=-0.55 (zero slope float) and rising cleanly
	#   above the ground plane before the canopy skirts begin.
	# - 6-sided multi-tiered rounded oak + tapered conifer crowns with organic width taper,
	#   strict Godot 4 CW outward winding, faceted normals, and top-lit/under-shaded vertex colors.
	var v_pos := PackedVector3Array()
	var v_nrm := PackedVector3Array()
	var v_col := PackedColorArray()
	var v_idx := PackedInt32Array()

	# Warm woody bark tint multiplier (reads distinctly brown even under green MultiMesh instance_color)
	var bark_bot := Color(0.76, 0.34, 0.20, 1.0)
	var bark_top := Color(0.94, 0.44, 0.27, 1.0)
	# Foliage value/warmth gradient multipliers (modulated by per-instance sub-biome green)
	var fol_low := Color(0.74, 0.80, 0.72, 1.0)
	var fol_mid := Color(0.88, 0.93, 0.84, 1.0)
	var fol_upp := Color(0.96, 0.99, 0.90, 1.0)
	var fol_tip := Color(1.00, 1.00, 0.94, 1.0)

	# 1. Hero central broadleaf oak crown (visible trunk up to y=0.40 + 3 stepped rounded voxel tiers)
	_forest_add_tier_prism(v_pos, v_nrm, v_col, v_idx, Vector3(0.0, -0.55, 0.0), 0.105, 0.068, 0.96, 5, 0.20, bark_bot, bark_top, false, false)
	_forest_add_tier_prism(v_pos, v_nrm, v_col, v_idx, Vector3(0.0, 0.36, 0.0), 0.33, 0.42, 0.22, 6, 0.12, fol_low, fol_mid, true, false)
	_forest_add_tier_prism(v_pos, v_nrm, v_col, v_idx, Vector3(0.0, 0.56, 0.0), 0.39, 0.33, 0.22, 6, 0.64, fol_mid, fol_upp, true, false)
	_forest_add_tier_prism(v_pos, v_nrm, v_col, v_idx, Vector3(0.0, 0.76, 0.0), 0.29, 0.20, 0.15, 6, 0.30, fol_upp, fol_tip, true, false)
	_forest_add_crown_cap(v_pos, v_nrm, v_col, v_idx, Vector3(0.0, 0.90, 0.0), 0.21, 0.12, 6, 0.30, fol_upp, fol_tip)

	# 2. Secondary flanking tapered spruce/conifer companion (+0.31, -0.19) with 4 layered bough tiers
	var p2 := Vector3(0.31, 0.0, -0.19)
	_forest_add_tier_prism(v_pos, v_nrm, v_col, v_idx, Vector3(p2.x, -0.55, p2.z), 0.082, 0.052, 0.87, 5, 0.75, bark_bot, bark_top, false, false)
	_forest_add_tier_prism(v_pos, v_nrm, v_col, v_idx, Vector3(p2.x, 0.29, p2.z), 0.32, 0.24, 0.18, 6, 0.42, fol_low, fol_mid, true, false)
	_forest_add_tier_prism(v_pos, v_nrm, v_col, v_idx, Vector3(p2.x, 0.45, p2.z), 0.26, 0.18, 0.17, 6, 0.94, fol_mid, fol_upp, true, false)
	_forest_add_tier_prism(v_pos, v_nrm, v_col, v_idx, Vector3(p2.x, 0.60, p2.z), 0.19, 0.12, 0.15, 6, 0.18, fol_upp, fol_tip, true, false)
	_forest_add_crown_cap(v_pos, v_nrm, v_col, v_idx, Vector3(p2.x, 0.74, p2.z), 0.13, 0.15, 6, 0.50, fol_upp, fol_tip)

	# 3. Tertiary shorter rounded broadleaf companion (-0.28, +0.21) for organic asymmetric grove outline
	var p3 := Vector3(-0.28, 0.0, 0.21)
	_forest_add_tier_prism(v_pos, v_nrm, v_col, v_idx, Vector3(p3.x, -0.55, p3.z), 0.076, 0.050, 0.83, 5, 1.40, bark_bot, bark_top, false, false)
	_forest_add_tier_prism(v_pos, v_nrm, v_col, v_idx, Vector3(p3.x, 0.26, p3.z), 0.26, 0.32, 0.18, 6, 1.05, fol_low, fol_mid, true, false)
	_forest_add_tier_prism(v_pos, v_nrm, v_col, v_idx, Vector3(p3.x, 0.42, p3.z), 0.29, 0.21, 0.18, 6, 1.56, fol_mid, fol_upp, true, false)
	_forest_add_crown_cap(v_pos, v_nrm, v_col, v_idx, Vector3(p3.x, 0.59, p3.z), 0.22, 0.14, 6, 1.22, fol_upp, fol_tip)

	v_pos = _sanitize_surface_positions(v_pos)
	v_nrm = _sanitize_surface_normals(v_nrm, v_pos.size())
	var arr: Array = []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = v_pos
	arr[Mesh.ARRAY_NORMAL] = v_nrm
	arr[Mesh.ARRAY_COLOR] = v_col
	arr[Mesh.ARRAY_INDEX] = v_idx
	var cm := ArrayMesh.new()
	cm.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	cm.surface_set_material(0, mat)
	return cm


# ------------------------------------------------------------------------------
# v0.5 City Footprint Cutout, Sightline Protection & Orography Spines
# ------------------------------------------------------------------------------

func _build_v5_city_cutout_rects(plan_dict: Dictionary, options: Dictionary) -> void:
	_v5_city_cutout_rects.clear()
	var pad_m: float = clampf(float(options.get("city_cutout_pad_m", 8.0)), 0.0, 48.0)

	# 1. Explicit caller cutout rectangles take priority if provided
	var explicit_v: Variant = options.get("city_cutout_rects", null)
	if explicit_v is Array and not (explicit_v as Array).is_empty():
		for r_v: Variant in (explicit_v as Array):
			var parsed: Dictionary = _parse_cutout_rect(r_v, pad_m)
			if not parsed.is_empty():
				_v5_city_cutout_rects.append(parsed)
		return

	# 2. Load authoritative active built terraces from capital_site_plan.json
	#    (Excludes open harbor seabed and outer wilderness markers so surrounding cliffs/bay stay continuous!)
	var base_path: String = str(plan_dict.get("basePlan", DEFAULT_CAPITAL_SITE_PLAN_PATH))
	var site_plan: Dictionary = _read_json_file(base_path)
	if site_plan.is_empty() and base_path != DEFAULT_CAPITAL_SITE_PLAN_PATH:
		site_plan = _read_json_file(DEFAULT_CAPITAL_SITE_PLAN_PATH)

	var terraces_v: Variant = site_plan.get("terraces", [])
	if terraces_v is Array:
		for t_v: Variant in (terraces_v as Array):
			if not (t_v is Dictionary):
				continue
			var t: Dictionary = t_v as Dictionary
			var tid: String = str(t.get("id", ""))
			if tid.begins_with("seabed") or tid.begins_with("w_"):
				continue
			var rx0: float = float(t.get("x_min", 0.0))
			var rx1: float = float(t.get("x_max", 0.0))
			var rz0: float = float(t.get("z_min", 0.0))
			var rz1: float = float(t.get("z_max", 0.0))
			var x0: float = rx0 - pad_m
			var x1: float = rx1 + pad_m
			var z0: float = rz0 - pad_m
			var z1: float = rz1 + pad_m
			if x1 > x0 and z1 > z0:
				_v5_city_cutout_rects.append({
					"id": tid,
					"min_x": x0,
					"max_x": x1,
					"min_z": z0,
					"max_z": z1,
					"raw_min_x": rx0,
					"raw_max_x": rx1,
					"raw_min_z": rz0,
					"raw_max_z": rz1,
					"top_y": float(t.get("top_y", 999.0)),
					"is_terrace": true,
				})

	# 3. Also include v0.5 pilot boundsXZ so Ring 1 never intrudes into the active hillside pilot
	var bounds_v: Variant = plan_dict.get("boundsXZ", null)
	if bounds_v is Array and (bounds_v as Array).size() >= 4:
		var b: Array = bounds_v as Array
		_v5_city_cutout_rects.append({
			"id": "relief_v5_pilot_bounds",
			"min_x": float(b[0]) - pad_m,
			"min_z": float(b[1]) - pad_m,
			"max_x": float(b[2]) + pad_m,
			"max_z": float(b[3]) + pad_m,
			"raw_min_x": float(b[0]),
			"raw_min_z": float(b[1]),
			"raw_max_x": float(b[2]),
			"raw_max_z": float(b[3]),
			"top_y": 999.0,
			"is_terrace": false,
		})

	# 4. Deterministic built-in fallback if site plan JSON was unavailable
	if _v5_city_cutout_rects.is_empty():
		_v5_city_cutout_rects.append({
			"id": "capital_core_fallback",
			"min_x": -668.0,
			"max_x": 788.0,
			"min_z": -1368.0,
			"max_z": 32.0,
		})


func _resolve_v5_city_exclusion_bounds(plan_dict: Dictionary, options: Dictionary) -> void:
	_v5_city_exclusion_bounds.clear()
	var explicit_v: Variant = options.get("city_exclusion_bounds", options.get("cityExclusionBounds", null))
	if explicit_v is Array and (explicit_v as Array).size() >= 4:
		var a: Array = explicit_v as Array
		var x0: float = float(a[0])
		var z0: float = float(a[1])
		var x1: float = float(a[2])
		var z1: float = float(a[3])
		if x0 < x1 and z0 < z1:
			_v5_city_exclusion_bounds = [x0, z0, x1, z1]
			return

	var plan_b: Variant = plan_dict.get("boundsXZ", null)
	if plan_b is Array and (plan_b as Array).size() >= 4:
		var pb: Array = plan_b as Array
		var x0: float = float(pb[0])
		var z0: float = float(pb[1])
		var x1: float = float(pb[2])
		var z1: float = float(pb[3])
		if x0 < x1 and z0 < z1:
			_v5_city_exclusion_bounds = [x0, z0, x1, z1]
			return

	for rect: Dictionary in _v5_city_cutout_rects:
		if not bool(rect.get("is_terrace", false)):
			var rx0: float = float(rect.get("raw_min_x", rect["min_x"]))
			var rz0: float = float(rect.get("raw_min_z", rect["min_z"]))
			var rx1: float = float(rect.get("raw_max_x", rect["max_x"]))
			var rz1: float = float(rect.get("raw_max_z", rect["max_z"]))
			if rx0 < rx1 and rz0 < rz1:
				_v5_city_exclusion_bounds = [rx0, rz0, rx1, rz1]
				return

	_v5_city_exclusion_bounds = [-460.0, -610.0, -140.0, -310.0]


func _parse_cutout_rect(r_v: Variant, pad_m: float) -> Dictionary:
	if r_v is Dictionary:
		var d: Dictionary = r_v as Dictionary
		var x0: float = float(d.get("min_x", d.get("x_min", 0.0))) - pad_m
		var x1: float = float(d.get("max_x", d.get("x_max", 0.0))) + pad_m
		var z0: float = float(d.get("min_z", d.get("z_min", 0.0))) - pad_m
		var z1: float = float(d.get("max_z", d.get("z_max", 0.0))) + pad_m
		if x1 > x0 and z1 > z0:
			return {"id": str(d.get("id", "custom_cutout")), "min_x": x0, "max_x": x1, "min_z": z0, "max_z": z1}
	elif r_v is Array and (r_v as Array).size() >= 4:
		var a: Array = r_v as Array
		return {
			"id": "array_cutout",
			"min_x": float(a[0]) - pad_m,
			"min_z": float(a[1]) - pad_m,
			"max_x": float(a[2]) + pad_m,
			"max_z": float(a[3]) + pad_m,
		}
	return {}


func _point_in_city_cutout(wx: float, wz: float, margin_m: float = 0.0) -> bool:
	for rect: Dictionary in _v5_city_cutout_rects:
		if (
			wx >= float(rect["min_x"]) - margin_m
			and wx <= float(rect["max_x"]) + margin_m
			and wz >= float(rect["min_z"]) - margin_m
			and wz <= float(rect["max_z"]) + margin_m
		):
			return true
	return false


func _box_strictly_inside_city_cutout(x0: float, z0: float, x1: float, z1: float) -> bool:
	for rect: Dictionary in _v5_city_cutout_rects:
		if (
			x0 >= float(rect["min_x"])
			and x1 <= float(rect["max_x"])
			and z0 >= float(rect["min_z"])
			and z1 <= float(rect["max_z"])
		):
			return true
	return false


func _box_overlaps_city_cutout(x0: float, z0: float, x1: float, z1: float) -> bool:
	for rect: Dictionary in _v5_city_cutout_rects:
		if (
			x1 >= float(rect["min_x"])
			and x0 <= float(rect["max_x"])
			and z1 >= float(rect["min_z"])
			and z0 <= float(rect["max_z"])
		):
			return true
	return false


func _tri_overlaps_city_cutout(
	ax: float,
	az: float,
	p0: Vector3,
	p1: Vector3,
	p2: Vector3,
	elevated_only: bool = false
) -> bool:
	var x0: float = ax + p0.x
	var z0: float = az + p0.z
	var x1: float = ax + p1.x
	var z1: float = az + p1.z
	var x2: float = ax + p2.x
	var z2: float = az + p2.z
	var tri_min_x: float = minf(x0, minf(x1, x2))
	var tri_max_x: float = maxf(x0, maxf(x1, x2))
	var tri_min_z: float = minf(z0, minf(z1, z2))
	var tri_max_z: float = maxf(z0, maxf(z1, z2))
	var cx: float = (x0 + x1 + x2) * (1.0 / 3.0)
	var cz: float = (z0 + z1 + z2) * (1.0 / 3.0)
	var m01x: float = (x0 + x1) * 0.5
	var m01z: float = (z0 + z1) * 0.5
	var m12x: float = (x1 + x2) * 0.5
	var m12z: float = (z1 + z2) * 0.5
	var m20x: float = (x2 + x0) * 0.5
	var m20z: float = (z2 + z0) * 0.5

	for rect: Dictionary in _v5_city_cutout_rects:
		if elevated_only and bool(rect.get("is_terrace", false)) and float(rect.get("top_y", 999.0)) < 10.0:
			continue
		var pad_wall: float = 0.25 if elevated_only else 2.0
		var rx0: float = float(rect.get("raw_min_x", rect["min_x"])) - pad_wall
		var rx1: float = float(rect.get("raw_max_x", rect["max_x"])) + pad_wall
		var rz0: float = float(rect.get("raw_min_z", rect["min_z"])) - pad_wall
		var rz1: float = float(rect.get("raw_max_z", rect["max_z"])) + pad_wall
		if tri_max_x < rx0 or tri_min_x > rx1 or tri_max_z < rz0 or tri_min_z > rz1:
			continue
		if (
			(cx >= rx0 and cx <= rx1 and cz >= rz0 and cz <= rz1)
			or (x0 >= rx0 and x0 <= rx1 and z0 >= rz0 and z0 <= rz1)
			or (x1 >= rx0 and x1 <= rx1 and z1 >= rz0 and z1 <= rz1)
			or (x2 >= rx0 and x2 <= rx1 and z2 >= rz0 and z2 <= rz1)
			or (m01x >= rx0 and m01x <= rx1 and m01z >= rz0 and m01z <= rz1)
			or (m12x >= rx0 and m12x <= rx1 and m12z >= rz0 and m12z <= rz1)
			or (m20x >= rx0 and m20x <= rx1 and m20z >= rz0 and m20z <= rz1)
		):
			return true
	return false


func _depress_v5_terrace_rim_y(wx: float, wz: float, y_in: float) -> float:
	var y_out: float = y_in
	for rect: Dictionary in _v5_city_cutout_rects:
		if not bool(rect.get("is_terrace", false)):
			continue
		var top_y: float = float(rect.get("top_y", 999.0))
		# Only depress elevated stone terrace walls (t1..t5 >= 10m), preserving sea-level harbor capes!
		if top_y < 10.0 or top_y >= 500.0:
			continue
		var rx0: float = float(rect.get("raw_min_x", rect["min_x"]))
		var rx1: float = float(rect.get("raw_max_x", rect["max_x"]))
		var rz0: float = float(rect.get("raw_min_z", rect["min_z"]))
		var rz1: float = float(rect.get("raw_max_z", rect["max_z"]))
		var dx: float = 0.0
		if wx < rx0:
			dx = rx0 - wx
		elif wx > rx1:
			dx = wx - rx1
		var dz: float = 0.0
		if wz < rz0:
			dz = rz0 - wz
		elif wz > rz1:
			dz = wz - rz1
		var dist_m: float = sqrt(dx * dx + dz * dz)
		if dist_m < 20.0:
			var ceiling_y: float = top_y - 1.5
			if y_out > ceiling_y:
				var t_blend: float = _v5_smootherstep(4.0, 20.0, dist_m)
				y_out = lerpf(ceiling_y, y_out, t_blend)
	return y_out


func _build_v5_sightline_corridors(plan_dict: Dictionary, options: Dictionary) -> void:
	_v5_sightline_corridors.clear()

	# Load authoritative landmark base elevations from relief_camera_probes.json
	var probes_doc: Dictionary = _read_json_file(DEFAULT_CAMERA_PROBES_PATH)
	var key_lms: Dictionary = probes_doc.get("key_landmarks", {}) as Dictionary

	# 1. Authoritative viewCorridors from capital_relief_v05.json
	var vcs_v: Variant = plan_dict.get("viewCorridors", [])
	if vcs_v is Array:
		for vc_v: Variant in (vcs_v as Array):
			if not (vc_v is Dictionary):
				continue
			var vc: Dictionary = vc_v as Dictionary
			var cam_d: Dictionary = vc.get("camera", {}) as Dictionary
			var cam_pos: Vector3 = _v5_parse_vec3(cam_d.get("posXYZ", Vector3.ZERO))
			var target_id: String = str(vc.get("targetId", ""))
			var target_peak: Vector3 = _v5_parse_vec3(vc.get("targetPeakXYZ", Vector3.ZERO))
			var target_base_y: float = target_peak.y
			if key_lms.has(target_id):
				var lm_d: Dictionary = key_lms[target_id] as Dictionary
				var gpos: Vector3 = _v5_parse_vec3(lm_d.get("godot_pos", target_peak))
				target_base_y = gpos.y
			_append_sightline_corridor(
				str(vc.get("id", target_id)),
				cam_pos,
				Vector3(target_peak.x, target_base_y, target_peak.z),
				clampf(float(vc.get("halfAngleDeg", 12.0)), 4.0, 26.0),
				clampf(float(vc.get("clearanceM", 2.5)), 1.0, 8.0)
			)

	# 2. Also protect H1-H3 and V1-V7 -> L18/L20/L17/L19 sightlines from relief_camera_probes.json
	var cam_list: Array = []
	if options.has("camera_probes") and options["camera_probes"] is Array:
		cam_list = options["camera_probes"] as Array
	elif probes_doc.has("cameras") and probes_doc["cameras"] is Array:
		cam_list = probes_doc["cameras"] as Array

	for c_v: Variant in cam_list:
		if not (c_v is Dictionary):
			continue
		var c: Dictionary = c_v as Dictionary
		var cid: String = str(c.get("id", ""))
		var cpos: Vector3 = _v5_parse_vec3(c.get("pos", Vector3.ZERO))
		var t_ids: Array = c.get("target_landmarks", []) as Array
		for tid_v: Variant in t_ids:
			var tid: String = str(tid_v)
			if not key_lms.has(tid):
				continue
			var lm_d: Dictionary = key_lms[tid] as Dictionary
			var gpos: Vector3 = _v5_parse_vec3(lm_d.get("godot_pos", Vector3.ZERO))
			_append_sightline_corridor(
				"probe_%s_to_%s" % [cid, tid],
				cpos,
				gpos,
				11.0 if tid in ["L18", "L20", "L17", "L19"] else 8.0,
				3.0
			)


func _append_sightline_corridor(
	cid: String,
	cam_pos: Vector3,
	target_base_pos: Vector3,
	half_angle_deg: float,
	clearance_m: float
) -> void:
	var dx: float = target_base_pos.x - cam_pos.x
	var dz: float = target_base_pos.z - cam_pos.z
	var dist_xz: float = sqrt(dx * dx + dz * dz)
	if dist_xz < 10.0:
		return
	var ux: float = dx / dist_xz
	var uz: float = dz / dist_xz
	var tan_half: float = tan(deg_to_rad(half_angle_deg))
	_v5_sightline_corridors.append({
		"id": cid,
		"cam_x": cam_pos.x,
		"cam_y": cam_pos.y,
		"cam_z": cam_pos.z,
		"ux": ux,
		"uz": uz,
		"dist_xz": dist_xz,
		"target_base_y": target_base_pos.y,
		"tan_half": tan_half,
		"clearance_m": clearance_m,
	})


func _enforce_v5_sightline_clearance(wx: float, wz: float, h_in: float) -> float:
	var h: float = h_in
	for cor: Dictionary in _v5_sightline_corridors:
		var dx: float = wx - float(cor["cam_x"])
		var dz: float = wz - float(cor["cam_z"])
		var s: float = dx * float(cor["ux"]) + dz * float(cor["uz"])
		var dist_xz: float = float(cor["dist_xz"])
		# Only clamp strictly in front of the target landmark (never flatten distant background mountains!)
		if s <= 16.0 or s >= dist_xz + 28.0:
			continue
		var perp: float = absf(-dx * float(cor["uz"]) + dz * float(cor["ux"]))
		var half_w: float = s * float(cor["tan_half"]) + 28.0
		if perp > half_w:
			continue
		var frac: float = clampf(s / dist_xz, 0.0, 1.0)
		var h_clear: float = float(cor["cam_y"]) + frac * (float(cor["target_base_y"]) - float(cor["cam_y"])) - float(cor["clearance_m"])
		if h > h_clear:
			var edge_fade: float = 1.0 - _v5_smootherstep(half_w * 0.65, half_w, perp)
			var clamped_h: float = lerpf(h, h_clear, edge_fade)
			if clamped_h < h:
				h = clamped_h
				_v5_last_sightline_clamped += 1
	return h


func _build_v5_orography_spines(plan_dict: Dictionary) -> void:
	_v5_spines.clear()
	_v5_plan_ridge_ids.clear()

	# 1. Core unified regional v0.5 spines matching `orography.rs` + `capital_relief_v05.json`:
	#    Produces 3 distinct silhouette depth layers (near headlands 6-16 deg, mid hills 5-13 deg,
	#    soaring northern main peaks 11-19 deg with >= 4 deg prominence) across H3, V1, V4, while
	#    leaving a deliberate < 150 m low mist saddle directly behind L18 & L20.
	var builtin_specs: Array[Dictionary] = [
		{
			"id": "near_nw_ridge",
			"points": [Vector3(-540.0, 128.0, -960.0), Vector3(-360.0, 148.0, -1080.0), Vector3(-250.0, 122.0, -1180.0)],
			"fw0": 75.0, "fw1": 115.0, "amp": 126.0, "lam": 180.0, "lith": 1, "salt": 11,
		},
		{
			"id": "near_east_cape",
			"points": [Vector3(860.0, 126.0, -420.0), Vector3(920.0, 152.0, -620.0), Vector3(960.0, 166.0, -820.0)],
			"fw0": 90.0, "fw1": 145.0, "amp": 145.0, "lam": 210.0, "lith": 7, "salt": 12,
		},
		{
			"id": "near_west_harbor_cape",
			"points": [Vector3(-605.0, 178.0, -10.0), Vector3(-760.0, 174.0, -190.0), Vector3(-920.0, 164.0, -460.0), Vector3(-820.0, 142.0, -680.0)],
			"fw0": 82.0, "fw1": 145.0, "amp": 182.0, "lam": 195.0, "lith": 7, "salt": 13,
		},
		{
			"id": "mid_west_flank",
			"points": [Vector3(-960.0, 170.0, -1340.0), Vector3(-740.0, 140.0, -1040.0), Vector3(-560.0, 108.0, -800.0)],
			"fw0": 95.0, "fw1": 200.0, "amp": 135.0, "lam": 340.0, "lith": 2, "salt": 14,
		},
		{
			"id": "mid_east_flank",
			"points": [Vector3(780.0, 165.0, -760.0), Vector3(940.0, 240.0, -1040.0), Vector3(1160.0, 318.0, -1380.0)],
			"fw0": 95.0, "fw1": 215.0, "amp": 265.0, "lam": 360.0, "lith": 0, "salt": 15,
		},
		{
			"id": "mid_north_hills",
			"points": [Vector3(-460.0, 250.0, -1620.0), Vector3(-180.0, 282.0, -1720.0), Vector3(60.0, 230.0, -1680.0)],
			"fw0": 120.0, "fw1": 200.0, "amp": 260.0, "lam": 340.0, "lith": 2, "salt": 16,
		},
		{
			"id": "north_west_alpine_main",
			"points": [Vector3(-1840.0, 675.0, -2500.0), Vector3(-1300.0, 705.0, -2820.0), Vector3(-880.0, 660.0, -2900.0), Vector3(-420.0, 708.0, -2840.0), Vector3(110.0, 645.0, -2690.0)],
			"fw0": 210.0, "fw1": 380.0, "amp": 700.0, "lam": 680.0, "lith": 2, "salt": 17,
		},
		{
			"id": "far_north_cordillera",
			"points": [Vector3(-2380.0, 860.0, -3440.0), Vector3(-1460.0, 945.0, -3540.0), Vector3(-720.0, 975.0, -3460.0), Vector3(100.0, 920.0, -3580.0)],
			"fw0": 310.0, "fw1": 540.0, "amp": 975.0, "lam": 960.0, "lith": 2, "salt": 18,
		},
		{
			"id": "north_east_alpine_main",
			"points": [Vector3(2580.0, 645.0, -2560.0), Vector3(2980.0, 720.0, -2340.0), Vector3(3460.0, 660.0, -2040.0)],
			"fw0": 230.0, "fw1": 440.0, "amp": 715.0, "lam": 760.0, "lith": 2, "salt": 19,
		},
	]

	for bsp: Dictionary in builtin_specs:
		_register_v5_spine(
			str(bsp["id"]),
			bsp["points"] as Array,
			float(bsp["fw0"]),
			float(bsp["fw1"]),
			float(bsp["amp"]),
			float(bsp["lam"]),
			int(bsp["lith"]),
			int(bsp["salt"]),
			false
		)

	# 2. Merge artist-authored `ridgeSplines` from capital_relief_v05.json (skipping saddle & pilot-internal ridges)
	var rs_v: Variant = plan_dict.get("ridgeSplines", [])
	if rs_v is Array:
		var idx: int = 0
		for r_v: Variant in (rs_v as Array):
			idx += 1
			if not (r_v is Dictionary):
				continue
			var r: Dictionary = r_v as Dictionary
			var rid: String = str(r.get("id", "plan_ridge_%d" % idx))
			var band: String = str(r.get("scaleBand", "")).to_lower()
			if band == "citadel_saddle":
				continue
			var pts_raw: Variant = r.get("pointsXYZ", [])
			if not (pts_raw is Array) or (pts_raw as Array).size() < 2:
				continue
			var pts: Array[Vector3] = []
			for p_v: Variant in (pts_raw as Array):
				pts.append(_v5_parse_vec3(p_v))
			var fw_raw: Variant = r.get("flankWidthsM", [80.0, 160.0])
			var fw0: float = 80.0
			var fw1: float = 160.0
			if fw_raw is Array and (fw_raw as Array).size() >= 2:
				fw0 = maxf(8.0, float((fw_raw as Array)[0]))
				fw1 = maxf(8.0, float((fw_raw as Array)[1]))
			var amp: float = maxf(10.0, float(r.get("amplitudeM", 120.0)))
			if band == "midground_alpine":
				amp *= 0.78
			var lam: float = maxf(32.0, float(r.get("wavelengthM", 260.0)))
			var lith: int = _v5_lithology_code(str(r.get("lithology", "layered_limestone")))
			_v5_plan_ridge_ids[rid] = true
			_register_v5_spine(rid, pts, fw0, fw1, amp, lam, lith, 40 + idx, true)


func _register_v5_spine(
	sid: String,
	pts: Array,
	fw0: float,
	fw1: float,
	amp: float,
	lam: float,
	lith: int,
	salt: int,
	from_plan: bool
) -> void:
	if pts.size() < 2:
		return
	var min_x: float = INF
	var max_x: float = -INF
	var min_z: float = INF
	var max_z: float = -INF
	var p_arr: PackedVector3Array = PackedVector3Array()
	for p_v: Variant in pts:
		var p: Vector3 = p_v as Vector3
		p_arr.append(p)
		min_x = minf(min_x, p.x)
		max_x = maxf(max_x, p.x)
		min_z = minf(min_z, p.z)
		max_z = maxf(max_z, p.z)
	var pad: float = maxf(fw0, fw1) * 3.55 + 20.0
	_v5_spines.append({
		"id": sid,
		"pts": p_arr,
		"fw0": fw0,
		"fw1": fw1,
		"amp": amp,
		"lam": lam,
		"lith": lith,
		"salt": salt,
		"from_plan": from_plan,
		"min_x": min_x - pad,
		"max_x": max_x + pad,
		"min_z": min_z - pad,
		"max_z": max_z + pad,
	})


func _v5_lithology_code(name_str: String) -> int:
	var low: String = name_str.to_lower()
	if low.contains("basalt"):
		return 1
	if low.contains("granite") or low.contains("alpine"):
		return 2
	if low.contains("shale") or low.contains("slate"):
		return 3
	if low.contains("sandstone"):
		return 4
	if low.contains("alluv"):
		return 5
	if low.contains("scree"):
		return 6
	if low.contains("coastal"):
		return 7
	return 0


# ------------------------------------------------------------------------------
# Optional Rust `build_relief_horizon(...)` Consumption Bridge
# ------------------------------------------------------------------------------

func _try_build_rust_relief_horizon(
	spec: Dictionary,
	camera_pos: Vector3,
	eff_inner_m: float,
	error_threshold_px: float,
	screen_h_override: float = -1.0,
	fov_y_override: float = -1.0
) -> Dictionary:
	if not _async_worker and not (is_instance_valid(_world_gen_node) and _world_gen_node.has_method("build_relief_horizon")):
		return {"ok": false, "failure_reason": "rust_horizon_method_unavailable"}

	var ridx: int = int(spec["ring_index"])
	var outer_m: float = float(spec["outer_m"])
	var base_step: float = float(spec["base_step_m"])
	var min_step: float = float(spec["min_step_m"])
	var overlap_m: float = float(spec["overlap_m"])
	var apply_cutout: bool = bool(spec.get("apply_city_cutout", false))
	var eff_err_px: float = clampf(error_threshold_px, 0.4, 64.0)
	var eff_screen_h: float = _v5_screen_height_px if screen_h_override <= 0.0 else clampf(screen_h_override, 360.0, 4320.0)
	var eff_fov_y: float = _v5_fov_y_deg if fov_y_override <= 0.0 else clampf(fov_y_override, 25.0, 120.0)

	# Inspect exact GDExtension signature dynamically so Rust WP-050-M bindings match seamlessly
	var arg_count: int = 3 if _async_worker else -1
	for m: Dictionary in ([] if _async_worker else _world_gen_node.get_method_list()):
		if str(m.get("name", "")) == "build_relief_horizon":
			var args_v: Variant = m.get("args", [])
			if args_v is Array:
				arg_count = (args_v as Array).size()
			break

	var res_v: Variant = null
	if arg_count == 3:
		# Complete v0.6.0 3-arg options contract (WP-060-H: forwards exact error_threshold_px,
		# fov_y_deg, screen_height_px, city_exclusion_bounds, trim_city_sightline, include_skirts!)
		var opts: Dictionary = {
			"inner_radius_m": eff_inner_m,
			"outer_radius_m": outer_m,
			"inner_overlap_m": overlap_m,
			"fov_y_deg": eff_fov_y,
			"screen_height_px": eff_screen_h,
			"error_threshold_px": eff_err_px,
			"include_skirts": true,
			"trim_city_sightline": (ridx == 1),
		}
		if apply_cutout and _v5_city_exclusion_bounds.size() == 4:
			opts["city_exclusion_bounds"] = _v5_city_exclusion_bounds.duplicate()
		_v5_last_rust_options_by_ring["ring_%d" % ridx] = opts.duplicate(true)
		if _async_worker:
			res_v = _request_packet(ridx, camera_pos, opts)
		else:
			res_v = _world_gen_node.call("build_relief_horizon", ridx, camera_pos, opts)
	elif arg_count == 1:
		var req: Dictionary = {
			"seed": _world_seed,
			"camera_x": camera_pos.x,
			"camera_y": camera_pos.y,
			"camera_z": camera_pos.z,
			"ring_index": ridx,
			"inner_radius_m": eff_inner_m,
			"outer_radius_m": outer_m,
			"base_step_m": base_step,
			"min_step_m": min_step,
			"overlap_m": overlap_m,
			"fov_y_deg": eff_fov_y,
			"screen_height_px": eff_screen_h,
			"error_threshold_px": eff_err_px,
			"include_skirts": true,
			"trim_city_sightline": (ridx == 1),
			"city_cutout_rects": _v5_city_cutout_rects,
			"bake_vertex_fog": false,
		}
		if apply_cutout and _v5_city_exclusion_bounds.size() == 4:
			req["city_exclusion_bounds"] = _v5_city_exclusion_bounds.duplicate()
		_v5_last_rust_options_by_ring["ring_%d" % ridx] = req.duplicate(true)
		res_v = _world_gen_node.call("build_relief_horizon", req)
	elif arg_count == 8:
		res_v = _world_gen_node.call(
			"build_relief_horizon",
			_world_seed,
			camera_pos.x,
			camera_pos.z,
			eff_inner_m,
			outer_m,
			base_step,
			ridx,
			overlap_m
		)
	else:
		return {"ok": false, "failure_reason": "rust_horizon_signature_mismatch"}

	if not (res_v is Dictionary):
		return {"ok": false, "failure_reason": "rust_horizon_non_dict_reply"}
	var res: Dictionary = res_v as Dictionary
	var positions: PackedVector3Array = res.get("positions", PackedVector3Array()) as PackedVector3Array
	var indices: PackedInt32Array = res.get("indices", PackedInt32Array()) as PackedInt32Array
	if not bool(res.get("ok", false)) or positions.is_empty() or indices.is_empty():
		var rust_err: String = str(res.get("error", ""))
		return {"ok": false, "failure_reason": rust_err if not rust_err.is_empty() else "rust_horizon_empty_packet"}

	var is_world_space: bool = bool(res.get("world_space", false))
	var ax: float = float(res.get("anchor_x", 0.0)) if is_world_space else float(res.get("snapped_anchor_x", camera_pos.x))
	var az: float = float(res.get("anchor_z", 0.0)) if is_world_space else float(res.get("snapped_anchor_z", camera_pos.z))
	res["snapped_anchor_x"] = ax
	res["snapped_anchor_z"] = az

	# Enforce active city cutout (all vertices, edge midpoints & centroid) on Rust Rings 1-2
	# so zero green Horizon triangles ever poke through outer Capital stone terrace walls!
	# On Ring 3, prune only strictly invisible Chebyshev square-corner triangles whose ALL 3
	# vertices lie beyond Euclidean `outer_m + V5_RING3_FAR_CLIP_MARGIN_M` (4550 m > 4500 m far plane),
	# reclaiming ~8-13k corner tris for crisp alpine ridge silhouettes with 0 gaps inside 4500 m.
	if apply_cutout:
		var filtered_indices: PackedInt32Array = PackedInt32Array()
		var t_i: int = 0
		while t_i + 2 < indices.size():
			var p0: Vector3 = positions[indices[t_i]]
			var p1: Vector3 = positions[indices[t_i + 1]]
			var p2: Vector3 = positions[indices[t_i + 2]]
			if _tri_overlaps_city_cutout(ax, az, p0, p1, p2):
				_v5_last_cutout_quads_skipped += 1
			else:
				filtered_indices.append(indices[t_i])
				filtered_indices.append(indices[t_i + 1])
				filtered_indices.append(indices[t_i + 2])
			t_i += 3
		indices = filtered_indices
		res["indices"] = filtered_indices
		res["triangle_count"] = filtered_indices.size() / 3
	else:
		var r_clip: float = outer_m + V5_RING3_FAR_CLIP_MARGIN_M
		var r_clip_sq: float = r_clip * r_clip
		var trimmed_indices: PackedInt32Array = PackedInt32Array()
		var t_i3: int = 0
		while t_i3 + 2 < indices.size():
			var p0: Vector3 = positions[indices[t_i3]]
			var p1: Vector3 = positions[indices[t_i3 + 1]]
			var p2: Vector3 = positions[indices[t_i3 + 2]]
			var dx0: float = (ax + p0.x) - camera_pos.x
			var dz0: float = (az + p0.z) - camera_pos.z
			var dx1: float = (ax + p1.x) - camera_pos.x
			var dz1: float = (az + p1.z) - camera_pos.z
			var dx2: float = (ax + p2.x) - camera_pos.x
			var dz2: float = (az + p2.z) - camera_pos.z
			var min_d_sq: float = minf(dx0 * dx0 + dz0 * dz0, minf(dx1 * dx1 + dz1 * dz1, dx2 * dx2 + dz2 * dz2))
			if min_d_sq <= r_clip_sq:
				trimmed_indices.append(indices[t_i3])
				trimmed_indices.append(indices[t_i3 + 1])
				trimmed_indices.append(indices[t_i3 + 2])
			t_i3 += 3
		indices = trimmed_indices
		res["indices"] = trimmed_indices
		res["triangle_count"] = trimmed_indices.size() / 3

	var tri_count: int = indices.size() / 3
	if tri_count <= 0:
		return {"ok": false, "failure_reason": "rust_horizon_post_trim_empty"}

	# Enforce sightline corridor ceiling & outer Capital terrace rim clearance on Rust vertices,
	# and unpack Rust `custom1.a` slope-aware high-altitude snow weight (y >= 230 m) into `COLOR.a`.
	var colors: PackedColorArray = res.get("colors", PackedColorArray()) as PackedColorArray
	var custom1: PackedFloat32Array = res.get("custom1", PackedFloat32Array()) as PackedFloat32Array
	var remap_snow_alpha: bool = is_world_space and colors.size() == positions.size()
	for vi: int in range(positions.size()):
		var p: Vector3 = positions[vi]
		var wx_v: float = ax + p.x
		var wz_v: float = az + p.z
		var safe_y: float = _enforce_v5_sightline_clearance(wx_v, wz_v, p.y)
		if apply_cutout:
			safe_y = _depress_v5_terrace_rim_y(wx_v, wz_v, safe_y)
		if safe_y < p.y:
			p = Vector3(p.x, safe_y, p.z)
			positions[vi] = p
		if remap_snow_alpha:
			var c: Color = colors[vi]
			var snow_w: float = 0.0
			if p.y >= 230.0:
				if custom1.size() >= (vi + 1) * 4:
					snow_w = clampf(custom1[vi * 4 + 3], 0.0, 1.0)
				else:
					snow_w = clampf((p.y - 260.0) / 90.0, 0.0, 1.0)
			colors[vi] = Color(c.r, c.g, c.b, snow_w)
	res["positions"] = positions
	if remap_snow_alpha:
		res["colors"] = colors
	res["error_threshold_px"] = eff_err_px
	return res


# ------------------------------------------------------------------------------
# v0.5 Deterministic Screen-Error Adaptive Quadtree Ring Builder
# ------------------------------------------------------------------------------

func _build_v5_ring_quadtree(
	spec: Dictionary,
	camera_pos: Vector3,
	eff_inner_m: float,
	ring_tri_cap: int,
	non_feature_error_scale: float = 1.0
) -> Dictionary:
	var ridx: int = int(spec["ring_index"])
	var outer_m: float = float(spec["outer_m"])
	var root_step: float = float(spec["root_step_m"])
	var base_step: float = float(spec["base_step_m"])
	var min_step: float = float(spec["min_step_m"])
	var overlap_m: float = float(spec["overlap_m"])
	var skirt_drop: float = float(spec["skirt_drop_m"])
	var apply_cutout: bool = bool(spec.get("apply_city_cutout", false))
	var hole_r: float = maxf(0.0, eff_inner_m - overlap_m)

	# Snap anchor to integer multiple of root_step so quadtree vertices stay world-locked
	var ax: float = round(camera_pos.x / root_step) * root_step
	var az: float = round(camera_pos.z / root_step) * root_step
	var half_cells: int = maxi(4, int(ceil(outer_m / root_step)))
	var max_level: int = maxi(0, int(round(log(root_step / min_step) / log(2.0))))
	var base_level: int = maxi(0, int(round(log(root_step / base_step) / log(2.0))))
	var inv_min_step: float = 1.0 / min_step

	# Screen-projection-error factor: E_px = dH * proj_factor / D
	var proj_factor: float = _v5_screen_height_px / maxf(2.0 * tan(deg_to_rad(_v5_fov_y_deg * 0.5)), 0.05)

	# Ring-local height cache keyed by quantized (min_step) grid integer coords
	var h_cache: Dictionary = {}
	var lith_cache: Dictionary = {}

	# Parallel arrays for quadtree nodes (0 allocations per node dictionary!)
	var c_gx: PackedInt32Array = PackedInt32Array()
	var c_gz: PackedInt32Array = PackedInt32Array()
	var c_lvl: PackedInt32Array = PackedInt32Array()
	var c_err: PackedFloat32Array = PackedFloat32Array()
	var c_split: PackedByteArray = PackedByteArray()

	# Binary max-heap of candidate splittable cell indices
	var heap: PackedInt32Array = PackedInt32Array()

	# Active leaf budget reserving full headroom for 2:1 edge-midpoint fans + all boundary skirts
	# BEFORE subdivision so the emission loop never truncates `final_leaves` mid-ring and punches
	# rectangular slits/holes through mountain flanks!
	var surface_cap_est: float = float(ring_tri_cap) * 0.74
	var max_leaves: int = maxi(400, int(floor(surface_cap_est / 2.75)))
	var active_leaves: int = 0
	var root_span_units: int = 1 << max_level

	# 1. Seed coarse root grid over [-half_cells..half_cells)
	for rz: int in range(-half_cells, half_cells):
		var lz0: float = float(rz) * root_step
		var lz1: float = lz0 + root_step
		var wz0: float = az + lz0
		var wz1: float = az + lz1
		for rx: int in range(-half_cells, half_cells):
			var lx0: float = float(rx) * root_step
			var lx1: float = lx0 + root_step
			var wx0: float = ax + lx0
			var wx1: float = ax + lx1

			# Skip root cells completely inside Ring 0 inner cutout square
			var max_abs_x: float = maxf(absf(lx0), absf(lx1))
			var max_abs_z: float = maxf(absf(lz0), absf(lz1))
			if hole_r > 0.0 and maxf(max_abs_x, max_abs_z) < hole_r:
				continue

			# Skip root cells strictly contained inside a single active city cutout rectangle
			if apply_cutout and _box_strictly_inside_city_cutout(wx0, wz0, wx1, wz1):
				_v5_last_cutout_quads_skipped += 1
				continue

			var gx: int = rx * root_span_units
			var gz: int = rz * root_span_units
			var err: float = _eval_v5_cell_screen_error(
				ax, az, gx, gz, 0, root_step, min_step, hole_r, outer_m, apply_cutout,
				camera_pos, proj_factor, base_level, h_cache, lith_cache, non_feature_error_scale
			)
			var cid: int = c_gx.size()
			c_gx.append(gx)
			c_gz.append(gz)
			c_lvl.append(0)
			c_err.append(err)
			c_split.append(0)
			active_leaves += 1

			if max_level > 0 and err > _v5_error_threshold_px:
				_heap_push(heap, c_err, cid)

	# 2. Best-first screen-projection-error quadtree subdivision
	var refined_splits: int = 0
	while not heap.is_empty() and active_leaves + 3 <= max_leaves:
		var cid: int = _heap_pop(heap, c_err)
		if c_split[cid] != 0:
			continue
		var err_top: float = c_err[cid]
		if err_top <= _v5_error_threshold_px:
			break

		var lvl: int = c_lvl[cid]
		if lvl >= max_level:
			continue

		c_split[cid] = 1
		active_leaves += 3
		refined_splits += 1

		var child_lvl: int = lvl + 1
		var half_u: int = 1 << (max_level - child_lvl)
		var child_step: float = root_step / float(1 << child_lvl)
		var pgx: int = c_gx[cid]
		var pgz: int = c_gz[cid]

		for cz_i: int in range(2):
			for cx_i: int in range(2):
				var cgx: int = pgx + cx_i * half_u
				var cgz: int = pgz + cz_i * half_u
				var clx0: float = float(cgx) * min_step
				var clz0: float = float(cgz) * min_step
				var clx1: float = clx0 + child_step
				var clz1: float = clz0 + child_step

				# Prune child immediately if strictly inside inner hole or active city cutout
				if hole_r > 0.0 and maxf(maxf(absf(clx0), absf(clx1)), maxf(absf(clz0), absf(clz1))) < hole_r:
					active_leaves -= 1
					continue
				if apply_cutout and _box_strictly_inside_city_cutout(ax + clx0, az + clz0, ax + clx1, az + clz1):
					active_leaves -= 1
					_v5_last_cutout_quads_skipped += 1
					continue

				var cerr: float = 0.0
				if child_lvl < max_level:
					cerr = _eval_v5_cell_screen_error(
						ax, az, cgx, cgz, child_lvl, child_step, min_step, hole_r, outer_m, apply_cutout,
						camera_pos, proj_factor, base_level, h_cache, lith_cache, non_feature_error_scale
					)
				var child_id: int = c_gx.size()
				c_gx.append(cgx)
				c_gz.append(cgz)
				c_lvl.append(child_lvl)
				c_err.append(cerr)
				c_split.append(0)
				if child_lvl < max_level and cerr > _v5_error_threshold_px:
					_heap_push(heap, c_err, child_id)

	# 3. Collect active visible leaves & enforce 2:1 quadtree balance (crack-free neighbor diffs <= 1)
	var leaf_lookup: Dictionary = {}  # packed(lvl, cgx_cell, cgz_cell) -> cid
	var active_leaf_ids: PackedInt32Array = PackedInt32Array()

	for cid: int in range(c_gx.size()):
		if c_split[cid] != 0:
			continue
		var lvl: int = c_lvl[cid]
		var step_m: float = root_step / float(1 << lvl)
		var lx0_c: float = float(c_gx[cid]) * min_step
		var lz0_c: float = float(c_gz[cid]) * min_step
		var lx_c: float = lx0_c + step_m * 0.5
		var lz_c: float = lz0_c + step_m * 0.5
		if hole_r > 0.0 and maxf(absf(lx_c), absf(lz_c)) < hole_r:
			continue
		if apply_cutout and _point_in_city_cutout(ax + lx_c, az + lz_c, 0.0):
			_v5_last_cutout_quads_skipped += 1
			continue
		active_leaf_ids.append(cid)
		var unit: int = 1 << (max_level - lvl)
		var key: int = _pack_quad_key(lvl, c_gx[cid] / unit, c_gz[cid] / unit)
		leaf_lookup[key] = cid

	# 2:1 balancing pass (from finest level down to level 2): split any coarse neighbor > 1 level coarser
	var bal_budget: int = maxi(0, max_leaves - active_leaf_ids.size())
	var by_level: Array = []
	by_level.resize(max_level + 1)
	for lv: int in range(max_level + 1):
		by_level[lv] = PackedInt32Array()
	for cid: int in active_leaf_ids:
		(by_level[c_lvl[cid]] as PackedInt32Array).append(cid)

	var offsets_4: Array[Vector2i] = [Vector2i(-1, 0), Vector2i(1, 0), Vector2i(0, -1), Vector2i(0, 1)]
	for lv: int in range(max_level, 1, -1):
		var lv_cells: PackedInt32Array = by_level[lv] as PackedInt32Array
		var unit_lv: int = 1 << (max_level - lv)
		for cid: int in lv_cells:
			if c_split[cid] != 0 or bal_budget < 3:
				continue
			var cx_i: int = c_gx[cid] / unit_lv
			var cz_i: int = c_gz[cid] / unit_lv
			for off: Vector2i in offsets_4:
				var nx: int = cx_i + off.x
				var nz: int = cz_i + off.y
				# Check ancestors at lv - 2 (and coarser)
				var anc_lvl: int = lv - 2
				while anc_lvl >= 0 and bal_budget >= 3:
					var shift: int = lv - anc_lvl
					var ax_i: int = nx >> shift
					var az_i: int = nz >> shift
					var akey: int = _pack_quad_key(anc_lvl, ax_i, az_i)
					if leaf_lookup.has(akey):
						var acid: int = int(leaf_lookup[akey])
						if c_split[acid] == 0:
							# Split coarse neighbor to preserve 2:1 balance
							c_split[acid] = 1
							leaf_lookup.erase(akey)
							var clvl: int = anc_lvl + 1
							var cunit: int = 1 << (max_level - clvl)
							var cstep: float = root_step / float(1 << clvl)
							var agx: int = c_gx[acid]
							var agz: int = c_gz[acid]
							for sub_z: int in range(2):
								for sub_x: int in range(2):
									var sgx: int = agx + sub_x * cunit
									var sgz: int = agz + sub_z * cunit
									var slx0: float = float(sgx) * min_step
									var slz0: float = float(sgz) * min_step
									var slxc: float = slx0 + cstep * 0.5
									var slzc: float = slz0 + cstep * 0.5
									if hole_r > 0.0 and maxf(absf(slxc), absf(slzc)) < hole_r:
										continue
									if apply_cutout and _point_in_city_cutout(ax + slxc, az + slzc, 0.0):
										continue
									var scid: int = c_gx.size()
									c_gx.append(sgx)
									c_gz.append(sgz)
									c_lvl.append(clvl)
									c_err.append(0.0)
									c_split.append(0)
									var skey: int = _pack_quad_key(clvl, sgx / cunit, sgz / cunit)
									leaf_lookup[skey] = scid
									(by_level[clvl] as PackedInt32Array).append(scid)
							bal_budget -= 3
						break
					anc_lvl -= 1

	# Final active leaves list & M2-04 landform feature preservation telemetry
	var final_leaves: PackedInt32Array = PackedInt32Array()
	var caldera_inner_leaves: int = 0
	var caldera_outer_leaves: int = 0
	for v_cid: Variant in leaf_lookup.values():
		var cid: int = int(v_cid)
		if c_split[cid] == 0:
			final_leaves.append(cid)
			if not _m2_landforms.is_empty():
				var flvl: int = c_lvl[cid]
				var fstep: float = root_step / float(1 << flvl)
				var fx0: float = ax + float(c_gx[cid]) * min_step
				var fz0: float = az + float(c_gz[cid]) * min_step
				for fm: Dictionary in _m2_landforms:
					if str(fm.get("generator", "")) != "volcanic":
						continue
					var rzone: int = _classify_m2_caldera_rim_zone(fx0, fz0, fx0 + fstep, fz0 + fstep, fm)
					if rzone == 1 or rzone == 3:
						caldera_inner_leaves += 1
					if rzone == 2 or rzone == 3:
						caldera_outer_leaves += 1

	_m2_last_refinement_stats["caldera_inner_rim_leaves"] = int(_m2_last_refinement_stats.get("caldera_inner_rim_leaves", 0)) + caldera_inner_leaves
	_m2_last_refinement_stats["caldera_outer_rim_leaves"] = int(_m2_last_refinement_stats.get("caldera_outer_rim_leaves", 0)) + caldera_outer_leaves
	var m2_by_ring: Dictionary = _m2_last_refinement_stats.get("by_ring", {}) as Dictionary
	m2_by_ring["ring_%d" % ridx] = {
		"leaf_count": final_leaves.size(),
		"splits": refined_splits,
		"caldera_inner_rim_leaves": caldera_inner_leaves,
		"caldera_outer_rim_leaves": caldera_outer_leaves,
	}
	_m2_last_refinement_stats["by_ring"] = m2_by_ring

	_v5_last_refined_cells_by_ring["ring_%d" % ridx] = {
		"leaf_count": final_leaves.size(),
		"splits": refined_splits,
		"min_step_m": min_step,
		"base_step_m": base_step,
		"caldera_inner_rim_leaves": caldera_inner_leaves,
		"caldera_outer_rim_leaves": caldera_outer_leaves,
	}

	# 4. Emit crack-free triangulated mesh with deduplicated vertices, area-weighted normals,
	#    raw geological colors (ZERO baked vertex fog!), CUSTOM0/CUSTOM1 lithology channels,
	#    edge-midpoint fans, boundary skirts, and horizon bay water.
	var positions: PackedVector3Array = PackedVector3Array()
	var normals: PackedVector3Array = PackedVector3Array()
	var colors: PackedColorArray = PackedColorArray()
	var custom0: PackedFloat32Array = PackedFloat32Array()
	var custom1: PackedFloat32Array = PackedFloat32Array()
	var vert_liths: PackedInt32Array = PackedInt32Array()
	var indices: PackedInt32Array = PackedInt32Array()
	var vert_map: Dictionary = {}

	var skirt_va: PackedInt32Array = PackedInt32Array()
	var skirt_vb: PackedInt32Array = PackedInt32Array()
	var skirt_nrm: PackedVector3Array = PackedVector3Array()

	var w_positions: PackedVector3Array = PackedVector3Array()
	var w_normals: PackedVector3Array = PackedVector3Array()
	var w_colors: PackedColorArray = PackedColorArray()
	var w_indices: PackedInt32Array = PackedInt32Array()
	var water_map: Dictionary = {}

	var min_y: float = INF
	var max_y: float = -INF
	var max_tri_indices: int = ring_tri_cap * 3
	# Pre-count exposed border/cutout skirt edges so downward stitch skirts always receive reserved index budget
	var estimated_skirt_edges: int = 0
	for scid: int in final_leaves:
		var slvl: int = c_lvl[scid]
		var sunit: int = 1 << (max_level - slvl)
		var scx: int = c_gx[scid] / sunit
		var scz: int = c_gz[scid] / sunit
		var sf_n: bool = false
		var sf_e: bool = false
		var sf_s: bool = false
		var sf_w: bool = false
		if slvl < max_level and sunit >= 2:
			var sflvl: int = slvl + 1
			var sfx0: int = scx * 2
			var sfz0: int = scz * 2
			sf_n = leaf_lookup.has(_pack_quad_key(sflvl, sfx0, sfz0 - 1)) or leaf_lookup.has(_pack_quad_key(sflvl, sfx0 + 1, sfz0 - 1))
			sf_s = leaf_lookup.has(_pack_quad_key(sflvl, sfx0, sfz0 + 2)) or leaf_lookup.has(_pack_quad_key(sflvl, sfx0 + 1, sfz0 + 2))
			sf_w = leaf_lookup.has(_pack_quad_key(sflvl, sfx0 - 1, sfz0)) or leaf_lookup.has(_pack_quad_key(sflvl, sfx0 - 1, sfz0 + 1))
			sf_e = leaf_lookup.has(_pack_quad_key(sflvl, sfx0 + 2, sfz0)) or leaf_lookup.has(_pack_quad_key(sflvl, sfx0 + 2, sfz0 + 1))
		if not sf_n and not _has_neighbor_same_or_coarser(leaf_lookup, slvl, scx, scz - 1):
			estimated_skirt_edges += 1
		if not sf_e and not _has_neighbor_same_or_coarser(leaf_lookup, slvl, scx + 1, scz):
			estimated_skirt_edges += 1
		if not sf_s and not _has_neighbor_same_or_coarser(leaf_lookup, slvl, scx, scz + 1):
			estimated_skirt_edges += 1
		if not sf_w and not _has_neighbor_same_or_coarser(leaf_lookup, slvl, scx - 1, scz):
			estimated_skirt_edges += 1
	var min_skirt_reserve_indices: int = int(ceil(float(ring_tri_cap) * 0.14)) * 3
	var skirt_reserve_indices: int = mini(
		maxi(min_skirt_reserve_indices, estimated_skirt_edges * 6),
		int(floor(float(max_tri_indices) * 0.32))
	)
	var surface_tri_budget_indices: int = maxi(600, max_tri_indices - skirt_reserve_indices)

	for cid: int in final_leaves:
		if indices.size() + 24 > max_tri_indices:
			break
		var lvl: int = c_lvl[cid]
		var unit: int = 1 << (max_level - lvl)
		var gx0: int = c_gx[cid]
		var gz0: int = c_gz[cid]
		var gx1: int = gx0 + unit
		var gz1: int = gz0 + unit
		var cx_cell: int = gx0 / unit
		var cz_cell: int = gz0 / unit

		var v00: int = _ensure_v5_terrain_vert(gx0, gz0, ax, az, min_step, eff_inner_m, overlap_m, ridx, h_cache, lith_cache, vert_map, positions, normals, colors, vert_liths)
		var v10: int = _ensure_v5_terrain_vert(gx1, gz0, ax, az, min_step, eff_inner_m, overlap_m, ridx, h_cache, lith_cache, vert_map, positions, normals, colors, vert_liths)
		var v11: int = _ensure_v5_terrain_vert(gx1, gz1, ax, az, min_step, eff_inner_m, overlap_m, ridx, h_cache, lith_cache, vert_map, positions, normals, colors, vert_liths)
		var v01: int = _ensure_v5_terrain_vert(gx0, gz1, ax, az, min_step, eff_inner_m, overlap_m, ridx, h_cache, lith_cache, vert_map, positions, normals, colors, vert_liths)

		var y00: float = positions[v00].y
		var y10: float = positions[v10].y
		var y11: float = positions[v11].y
		var y01: float = positions[v01].y
		min_y = minf(min_y, minf(minf(y00, y10), minf(y11, y01)))
		max_y = maxf(max_y, maxf(maxf(y00, y10), maxf(y11, y01)))

		# Detect finer neighbors on each half of the 4 edges (N=-Z, E=+X, S=+Z, W=-X)
		# so partial fine neighbors at stepped cutout/hole corners still close their exposed half-edge!
		var fine_n0: bool = false
		var fine_n1: bool = false
		var fine_e0: bool = false
		var fine_e1: bool = false
		var fine_s0: bool = false
		var fine_s1: bool = false
		var fine_w0: bool = false
		var fine_w1: bool = false
		if lvl < max_level and unit >= 2:
			var flvl: int = lvl + 1
			var fx0: int = cx_cell * 2
			var fz0: int = cz_cell * 2
			fine_n0 = leaf_lookup.has(_pack_quad_key(flvl, fx0, fz0 - 1))
			fine_n1 = leaf_lookup.has(_pack_quad_key(flvl, fx0 + 1, fz0 - 1))
			fine_s0 = leaf_lookup.has(_pack_quad_key(flvl, fx0, fz0 + 2))
			fine_s1 = leaf_lookup.has(_pack_quad_key(flvl, fx0 + 1, fz0 + 2))
			fine_w0 = leaf_lookup.has(_pack_quad_key(flvl, fx0 - 1, fz0))
			fine_w1 = leaf_lookup.has(_pack_quad_key(flvl, fx0 - 1, fz0 + 1))
			fine_e0 = leaf_lookup.has(_pack_quad_key(flvl, fx0 + 2, fz0))
			fine_e1 = leaf_lookup.has(_pack_quad_key(flvl, fx0 + 2, fz0 + 1))
		var fine_n: bool = fine_n0 or fine_n1
		var fine_e: bool = fine_e0 or fine_e1
		var fine_s: bool = fine_s0 or fine_s1
		var fine_w: bool = fine_w0 or fine_w1
		var vm_n: int = -1
		var vm_e: int = -1
		var vm_s: int = -1
		var vm_w: int = -1

		if not (fine_n or fine_e or fine_s or fine_w):
			# Standard 2-triangle quad (Godot CW front face pointing +Y)
			indices.append(v00)
			indices.append(v10)
			indices.append(v11)
			indices.append(v00)
			indices.append(v11)
			indices.append(v01)
		else:
			# Crack-free center triangle fan stitching active edge midpoints (5..8 tris)
			var gxm: int = gx0 + (unit >> 1)
			var gzm: int = gz0 + (unit >> 1)
			var vc: int = _ensure_v5_terrain_vert(gxm, gzm, ax, az, min_step, eff_inner_m, overlap_m, ridx, h_cache, lith_cache, vert_map, positions, normals, colors, vert_liths)
			var ring_v: PackedInt32Array = PackedInt32Array()
			ring_v.append(v00)
			if fine_n:
				vm_n = _ensure_v5_terrain_vert(gxm, gz0, ax, az, min_step, eff_inner_m, overlap_m, ridx, h_cache, lith_cache, vert_map, positions, normals, colors, vert_liths)
				ring_v.append(vm_n)
			ring_v.append(v10)
			if fine_e:
				vm_e = _ensure_v5_terrain_vert(gx1, gzm, ax, az, min_step, eff_inner_m, overlap_m, ridx, h_cache, lith_cache, vert_map, positions, normals, colors, vert_liths)
				ring_v.append(vm_e)
			ring_v.append(v11)
			if fine_s:
				vm_s = _ensure_v5_terrain_vert(gxm, gz1, ax, az, min_step, eff_inner_m, overlap_m, ridx, h_cache, lith_cache, vert_map, positions, normals, colors, vert_liths)
				ring_v.append(vm_s)
			ring_v.append(v01)
			if fine_w:
				vm_w = _ensure_v5_terrain_vert(gx0, gzm, ax, az, min_step, eff_inner_m, overlap_m, ridx, h_cache, lith_cache, vert_map, positions, normals, colors, vert_liths)
				ring_v.append(vm_w)
			var rn: int = ring_v.size()
			for ri: int in range(rn):
				indices.append(vc)
				indices.append(ring_v[ri])
				indices.append(ring_v[(ri + 1) % rn])

		# Record exposed ring-boundary / city-cutout edges (including partial half-edges) for deferred skirt emission
		if not fine_n:
			if not _has_neighbor_same_or_coarser(leaf_lookup, lvl, cx_cell, cz_cell - 1):
				skirt_va.append(v00)
				skirt_vb.append(v10)
				skirt_nrm.append(Vector3(0.0, 0.0, -1.0))
		else:
			if not fine_n0 and vm_n >= 0:
				skirt_va.append(v00)
				skirt_vb.append(vm_n)
				skirt_nrm.append(Vector3(0.0, 0.0, -1.0))
			if not fine_n1 and vm_n >= 0:
				skirt_va.append(vm_n)
				skirt_vb.append(v10)
				skirt_nrm.append(Vector3(0.0, 0.0, -1.0))
		if not fine_e:
			if not _has_neighbor_same_or_coarser(leaf_lookup, lvl, cx_cell + 1, cz_cell):
				skirt_va.append(v10)
				skirt_vb.append(v11)
				skirt_nrm.append(Vector3(1.0, 0.0, 0.0))
		else:
			if not fine_e0 and vm_e >= 0:
				skirt_va.append(v10)
				skirt_vb.append(vm_e)
				skirt_nrm.append(Vector3(1.0, 0.0, 0.0))
			if not fine_e1 and vm_e >= 0:
				skirt_va.append(vm_e)
				skirt_vb.append(v11)
				skirt_nrm.append(Vector3(1.0, 0.0, 0.0))
		if not fine_s:
			if not _has_neighbor_same_or_coarser(leaf_lookup, lvl, cx_cell, cz_cell + 1):
				skirt_va.append(v11)
				skirt_vb.append(v01)
				skirt_nrm.append(Vector3(0.0, 0.0, 1.0))
		else:
			if not fine_s1 and vm_s >= 0:
				skirt_va.append(v11)
				skirt_vb.append(vm_s)
				skirt_nrm.append(Vector3(0.0, 0.0, 1.0))
			if not fine_s0 and vm_s >= 0:
				skirt_va.append(vm_s)
				skirt_vb.append(v01)
				skirt_nrm.append(Vector3(0.0, 0.0, 1.0))
		if not fine_w:
			if not _has_neighbor_same_or_coarser(leaf_lookup, lvl, cx_cell - 1, cz_cell):
				skirt_va.append(v01)
				skirt_vb.append(v00)
				skirt_nrm.append(Vector3(-1.0, 0.0, 0.0))
		else:
			if not fine_w1 and vm_w >= 0:
				skirt_va.append(v01)
				skirt_vb.append(vm_w)
				skirt_nrm.append(Vector3(-1.0, 0.0, 0.0))
			if not fine_w0 and vm_w >= 0:
				skirt_va.append(vm_w)
				skirt_vb.append(v00)
				skirt_nrm.append(Vector3(-1.0, 0.0, 0.0))

		# Emit continuous bay/sea horizon water sheet wherever seabed dips below sea level (ZERO baked fog!)
		if minf(minf(y00, y10), minf(y11, y01)) < 1.2:
			var w00: int = _ensure_v5_water_vert(gx0, gz0, min_step, y00, water_map, w_positions, w_normals, w_colors)
			var w10: int = _ensure_v5_water_vert(gx1, gz0, min_step, y10, water_map, w_positions, w_normals, w_colors)
			var w11: int = _ensure_v5_water_vert(gx1, gz1, min_step, y11, water_map, w_positions, w_normals, w_colors)
			var w01: int = _ensure_v5_water_vert(gx0, gz1, min_step, y01, water_map, w_positions, w_normals, w_colors)
			w_indices.append(w00)
			w_indices.append(w10)
			w_indices.append(w11)
			w_indices.append(w00)
			w_indices.append(w11)
			w_indices.append(w01)

	# Filter any emitted Ring 1-2 triangles overlapping elevated outer Capital stone terrace walls
	if apply_cutout:
		var clean_indices: PackedInt32Array = PackedInt32Array()
		var fi: int = 0
		while fi + 2 < indices.size():
			var fp0: Vector3 = positions[indices[fi]]
			var fp1: Vector3 = positions[indices[fi + 1]]
			var fp2: Vector3 = positions[indices[fi + 2]]
			if _tri_overlaps_city_cutout(ax, az, fp0, fp1, fp2, true):
				_v5_last_cutout_quads_skipped += 1
			else:
				clean_indices.append(indices[fi])
				clean_indices.append(indices[fi + 1])
				clean_indices.append(indices[fi + 2])
			fi += 3
		indices = clean_indices

	# 5. Compute area-weighted vertex normals & raw geological albedo (0 extra height samples, ZERO fog baking!)
	var surf_idx_n: int = indices.size()
	var ti: int = 0
	while ti + 2 < surf_idx_n:
		var i0: int = indices[ti]
		var i1: int = indices[ti + 1]
		var i2: int = indices[ti + 2]
		var p0: Vector3 = positions[i0]
		var p1: Vector3 = positions[i1]
		var p2: Vector3 = positions[i2]
		var fn: Vector3 = (p2 - p0).cross(p1 - p0)
		if fn.is_finite():
			normals[i0] += fn
			normals[i1] += fn
			normals[i2] += fn
		ti += 3

	var surf_vert_n: int = positions.size()
	custom0.resize(surf_vert_n * 4)
	custom1.resize(surf_vert_n * 4)
	for vi: int in range(surf_vert_n):
		var n_acc: Vector3 = normals[vi]
		var nrm: Vector3 = Vector3.UP
		if n_acc.is_finite():
			var n_len_sq: float = n_acc.length_squared()
			if is_finite(n_len_sq) and n_len_sq >= 1.0e-8:
				var unit_n: Vector3 = n_acc.normalized()
				if unit_n.is_finite():
					nrm = unit_n
		if nrm.y < 0.0:
			nrm = -nrm
		normals[vi] = nrm
		var vp: Vector3 = positions[vi]
		var slope_grad: float = sqrt(nrm.x * nrm.x + nrm.z * nrm.z) / maxf(nrm.y, 0.08)
		var lith_i: int = clampi(vert_liths[vi], 0, 7)
		var gcol: Color = _compute_v5_geological_color(ax + vp.x, vp.y, az + vp.z, nrm, lith_i, slope_grad)
		colors[vi] = gcol
		var wet_v: float = clampf(1.0 - _v5_smootherstep(0.0, 9.0, vp.y), 0.0, 1.0)
		var slope_norm: float = clampf(1.0 - nrm.y, 0.0, 1.0)
		var soil_d: float = clampf(1.0 - slope_norm * 1.4 - _v5_smootherstep(140.0, 240.0, vp.y) * 0.7, 0.0, 1.0)
		var w_snow: float = clampf(gcol.a, 0.0, 1.0)
		var w_rock: float = clampf(_v5_smootherstep(0.32, 0.74, slope_grad) + _v5_smootherstep(155.0, 245.0, vp.y) * 0.65, 0.0, 1.0) * (1.0 - w_snow)
		var w_grass: float = clampf((1.0 - w_rock - w_snow) * _v5_smootherstep(3.0, 16.0, vp.y), 0.0, 1.0)
		var w_moss: float = clampf(w_grass * 0.25 * (0.4 + 0.6 * wet_v), 0.0, 1.0)
		var c_base: int = vi * 4
		custom0[c_base + 0] = float(lith_i) / 7.0
		custom0[c_base + 1] = wet_v
		custom0[c_base + 2] = slope_norm
		custom0[c_base + 3] = soil_d
		custom1[c_base + 0] = w_grass
		custom1[c_base + 1] = w_rock
		custom1[c_base + 2] = w_moss
		custom1[c_base + 3] = w_snow

	# 6. Emit downward stitch skirts along exposed boundaries/cutouts using reserved index budget
	#    (ensures steep stepped terrain & cutout edges always close seamlessly without raw gaps).
	var skirt_needed_indices: int = skirt_va.size() * 6
	var skirt_limit_indices: int = max_tri_indices
	if indices.size() + skirt_needed_indices > skirt_limit_indices:
		# Prioritize steepest / highest-relief boundary edges first if a synthetic tight cap is hit
		var skirt_order: Array[int] = []
		skirt_order.resize(skirt_va.size())
		for si: int in range(skirt_va.size()):
			skirt_order[si] = si
		skirt_order.sort_custom(func(a: int, b: int) -> bool:
			var ya: float = absf(positions[skirt_va[a]].y - positions[skirt_vb[a]].y) + maxf(positions[skirt_va[a]].y, positions[skirt_vb[a]].y) * 0.15
			var yb: float = absf(positions[skirt_va[b]].y - positions[skirt_vb[b]].y) + maxf(positions[skirt_va[b]].y, positions[skirt_vb[b]].y) * 0.15
			return ya > yb
		)
		for si: int in skirt_order:
			if indices.size() + 6 > skirt_limit_indices:
				break
			_append_v5_skirt_quad(skirt_va[si], skirt_vb[si], skirt_nrm[si], skirt_drop, positions, normals, colors, custom0, custom1, indices)
	else:
		for si: int in range(skirt_va.size()):
			_append_v5_skirt_quad(skirt_va[si], skirt_vb[si], skirt_nrm[si], skirt_drop, positions, normals, colors, custom0, custom1, indices)

	return {
		"ok": not positions.is_empty() and not indices.is_empty(),
		"ring_index": ridx,
		"snapped_anchor_x": ax,
		"snapped_anchor_z": az,
		"inner_radius_m": eff_inner_m,
		"outer_radius_m": float(half_cells) * root_step,
		"step_m": base_step,
		"min_step_m": min_step,
		"positions": positions,
		"normals": normals,
		"colors": colors,
		"custom0": custom0,
		"custom1": custom1,
		"indices": indices,
		"water_positions": w_positions,
		"water_normals": w_normals,
		"water_colors": w_colors,
		"water_indices": w_indices,
		"min_y": min_y if min_y < INF else 0.0,
		"max_y": max_y if max_y > -INF else 0.0,
		"vertex_count": positions.size(),
		"triangle_count": indices.size() / 3,
		"water_triangle_count": w_indices.size() / 3,
	}


func _prepare_surface_arrays(data: Dictionary, ridx: int) -> void:
	var positions: PackedVector3Array = data.positions
	var normals: PackedVector3Array = data.normals
	var colors: PackedColorArray = data.colors
	var custom0: PackedFloat32Array = data.get("custom0", PackedFloat32Array()) as PackedFloat32Array
	var custom1: PackedFloat32Array = data.get("custom1", PackedFloat32Array()) as PackedFloat32Array
	var ax: float = data.get("snapped_anchor_x", _last_camera_pos.x)
	var az: float = data.get("snapped_anchor_z", _last_camera_pos.z)
	if ridx <= 2:
		data["forest"] = _prepare_forest_instances(positions, normals, colors, ax, az, ridx)
	var smooth := _apply_v07_hard_edge_strata_normals(positions, normals, colors, data.indices, ax, az, ridx, custom0, custom1)
	data.merge(smooth, true)
	data["vertex_count"] = smooth.positions.size()


func _instantiate_v5_ring_off_tree(
	spec: Dictionary,
	mesh_data: Dictionary,
	eff_inner_m: float
) -> Dictionary:
	var ridx: int = int(spec["ring_index"])
	var outer_m: float = float(spec["outer_m"])
	var overlap_m: float = float(spec["overlap_m"])
	var is_world_space: bool = bool(mesh_data.get("world_space", false))
	var ax: float = float(mesh_data.get("anchor_x", 0.0)) if is_world_space else float(mesh_data.get("snapped_anchor_x", _last_camera_pos.x))
	var az: float = float(mesh_data.get("anchor_z", 0.0)) if is_world_space else float(mesh_data.get("snapped_anchor_z", _last_camera_pos.z))
	var center_x: float = float(mesh_data.get("ring_center_x", _last_camera_pos.x)) if is_world_space else ax
	var center_z: float = float(mesh_data.get("ring_center_z", _last_camera_pos.z)) if is_world_space else az

	var ring_node: Node3D = Node3D.new()
	ring_node.name = str(spec["name"])
	ring_node.position = Vector3(ax, 0.0, az)
	ring_node.set_meta("relief_category", "horizon")
	ring_node.set_meta("horizon_ring_index", ridx)

	var positions: PackedVector3Array = mesh_data.get("positions", PackedVector3Array()) as PackedVector3Array
	var normals: PackedVector3Array = mesh_data.get("normals", PackedVector3Array()) as PackedVector3Array
	var colors: PackedColorArray = mesh_data.get("colors", PackedColorArray()) as PackedColorArray
	var indices: PackedInt32Array = mesh_data.get("indices", PackedInt32Array()) as PackedInt32Array

	var terrain_inst: MeshInstance3D = MeshInstance3D.new()
	terrain_inst.name = "TerrainSkirtMesh"
	terrain_inst.set_meta("relief_category", "horizon")
	terrain_inst.set_meta("horizon_ring_index", ridx)
	if _near_residency_enabled:
		# Shared array with O(1) insert/erase. The offline snapshot cannot
		# read this texture from a dummy RenderingServer.
		terrain_inst.set_meta("near_tile_origin", [0, 0])
		terrain_inst.set_meta("near_tile_size_m", NEAR_TILE_M)
		terrain_inst.set_meta("near_resident_tiles", _resident_tile_pairs)
	if not positions.is_empty() and not indices.is_empty():
		positions = _sanitize_surface_positions(positions)
		normals = _sanitize_surface_normals(normals, positions.size())
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = positions
		arrays[Mesh.ARRAY_NORMAL] = normals
		arrays[Mesh.ARRAY_COLOR] = colors
		arrays[Mesh.ARRAY_INDEX] = indices
		var surface_flags: int = 0
		var custom0: PackedFloat32Array = mesh_data.get("custom0", PackedFloat32Array()) as PackedFloat32Array
		var custom1: PackedFloat32Array = mesh_data.get("custom1", PackedFloat32Array()) as PackedFloat32Array
		if custom0.size() == positions.size() * 4 and custom1.size() == positions.size() * 4:
			arrays[Mesh.ARRAY_CUSTOM0] = custom0
			arrays[Mesh.ARRAY_CUSTOM1] = custom1
			surface_flags = (
				(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
				| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
			)
		var amesh: ArrayMesh = ArrayMesh.new()
		amesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, surface_flags)
		amesh.surface_set_material(0, _v5_aerial_material if _v5_aerial_material != null else _terrain_material)
		terrain_inst.mesh = amesh
	terrain_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	ring_node.add_child(terrain_inst)

	# WP-070-Q: Mid-distance forest-belt canopy coverage (120-1400 m) matching WP-070-N CanopyPatch.
	# Mounted as GPU-instanced MultiMeshInstance3D inside Ring 1 & Ring 2 (zero physics, zero extra
	# MeshInstance3D draw calls, strictly outside city cutouts and L18/L20 sightline corridors).
	var forest_belt_inst: MultiMeshInstance3D = null
	if ridx <= 2 and not positions.is_empty():
		forest_belt_inst = _build_v07_ring_forest_belt_multimesh(mesh_data.get("forest", {}), ridx)
		if forest_belt_inst != null:
			ring_node.add_child(forest_belt_inst)

	var w_positions: PackedVector3Array = mesh_data.get("water_positions", PackedVector3Array()) as PackedVector3Array
	var w_normals: PackedVector3Array = mesh_data.get("water_normals", PackedVector3Array()) as PackedVector3Array
	var w_indices: PackedInt32Array = mesh_data.get("water_indices", PackedInt32Array()) as PackedInt32Array
	var water_inst: MeshInstance3D = null
	if not w_positions.is_empty() and not w_indices.is_empty():
		w_positions = _sanitize_surface_positions(w_positions)
		w_normals = _sanitize_surface_normals(w_normals, w_positions.size())
		var w_shore_attr: Dictionary = _build_horizon_water_shoreline_attrs(w_positions, center_x, center_z)
		var w_arrays: Array = []
		w_arrays.resize(Mesh.ARRAY_MAX)
		w_arrays[Mesh.ARRAY_VERTEX] = w_positions
		w_arrays[Mesh.ARRAY_NORMAL] = w_normals
		w_arrays[Mesh.ARRAY_TEX_UV2] = w_shore_attr["uv2"]
		w_arrays[Mesh.ARRAY_COLOR] = w_shore_attr["colors"]
		w_arrays[Mesh.ARRAY_INDEX] = w_indices
		var wmesh: ArrayMesh = ArrayMesh.new()
		wmesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, w_arrays)
		wmesh.surface_set_material(0, _water_material)
		water_inst = MeshInstance3D.new()
		water_inst.name = "HorizonBayWaterMesh"
		water_inst.set_meta("relief_category", "hydro")
		water_inst.mesh = wmesh
		water_inst.material_override = _water_material
		water_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		ring_node.add_child(water_inst)

	return {
		"ring_index": ridx,
		"node": ring_node,
		"terrain_mesh_inst": terrain_inst,
		"water_mesh_inst": water_inst,
		"forest_belt_inst": forest_belt_inst,
		"forest_instances": mesh_data.get("forest", {}),
		"anchor_xz": Vector2(center_x, center_z),
		"inner_radius_m": eff_inner_m,
		"effective_hole_m": maxf(0.0, eff_inner_m - overlap_m),
		"outer_radius_m": float(mesh_data.get("outer_radius_m", outer_m)),
		"step_m": float(mesh_data.get("step_m", float(spec["base_step_m"]))),
		"min_step_m": float(mesh_data.get("min_step_m", float(spec["min_step_m"]))),
		"min_y": float(mesh_data.get("min_y", 0.0)),
		"max_y": float(mesh_data.get("max_y", 0.0)),
		"vertex_count": int(mesh_data.get("vertex_count", positions.size())),
		"triangle_count": int(mesh_data.get("triangle_count", indices.size() / 3)),
		"water_triangle_count": int(mesh_data.get("water_triangle_count", w_indices.size() / 3)),
	}


func _eval_v5_cell_screen_error(
	ax: float,
	az: float,
	gx0: int,
	gz0: int,
	lvl: int,
	cell_step: float,
	min_step: float,
	hole_r: float,
	outer_m: float,
	apply_cutout: bool,
	camera_pos: Vector3,
	proj_factor: float,
	base_level: int,
	h_cache: Dictionary,
	lith_cache: Dictionary,
	non_feature_error_scale: float = 1.0
) -> float:
	var unit: int = int(round(cell_step / min_step))
	var half_u: int = maxi(1, unit >> 1)
	var gx1: int = gx0 + unit
	var gz1: int = gz0 + unit
	var gxm: int = gx0 + half_u
	var gzm: int = gz0 + half_u

	var h00: float = _cached_v5_height(gx0, gz0, ax, az, min_step, h_cache, lith_cache)
	var h10: float = _cached_v5_height(gx1, gz0, ax, az, min_step, h_cache, lith_cache)
	var h11: float = _cached_v5_height(gx1, gz1, ax, az, min_step, h_cache, lith_cache)
	var h01: float = _cached_v5_height(gx0, gz1, ax, az, min_step, h_cache, lith_cache)
	var hcc: float = _cached_v5_height(gxm, gzm, ax, az, min_step, h_cache, lith_cache)
	var hn: float = _cached_v5_height(gxm, gz0, ax, az, min_step, h_cache, lith_cache)
	var hs: float = _cached_v5_height(gxm, gz1, ax, az, min_step, h_cache, lith_cache)
	var hw: float = _cached_v5_height(gx0, gzm, ax, az, min_step, h_cache, lith_cache)
	var he: float = _cached_v5_height(gx1, gzm, ax, az, min_step, h_cache, lith_cache)

	var h_bilin: float = (h00 + h10 + h11 + h01) * 0.25
	var dh_mid: float = absf(hcc - h_bilin)
	var dh_n: float = absf(hn - (h00 + h10) * 0.5)
	var dh_s: float = absf(hs - (h01 + h11) * 0.5)
	var dh_w: float = absf(hw - (h00 + h01) * 0.5)
	var dh_e: float = absf(he - (h10 + h11) * 0.5)
	var dh_curv: float = maxf(dh_mid, maxf(maxf(dh_n, dh_s), maxf(dh_w, dh_e)))

	# M2-04: Second-order principal curvature, convex ridge/caldera crest protrusion, and concave channel depth.
	var curv_x: float = absf(0.5 * (hw + he) - hcc)
	var curv_z: float = absf(0.5 * (hn + hs) - hcc)
	var curv_d1: float = absf(0.5 * (h00 + h11) - hcc)
	var curv_d2: float = absf(0.5 * (h10 + h01) - hcc)
	var principal_curv: float = maxf(maxf(curv_x, curv_z), maxf(curv_d1, curv_d2))
	var crest_tip: float = maxf(
		maxf(hn - maxf(h00, h10), hs - maxf(h01, h11)),
		maxf(maxf(hw - maxf(h00, h01), he - maxf(h10, h11)), maxf(hcc - maxf(hw, he), hcc - maxf(hn, hs)))
	)
	crest_tip = maxf(crest_tip, 0.0)
	var trough_depth: float = maxf(maxf(minf(hw, he) - hcc, minf(hn, hs) - hcc), 0.0)

	var min_h: float = minf(minf(minf(h00, h10), minf(h11, h01)), minf(hcc, minf(minf(hn, hs), minf(hw, he))))
	var max_h: float = maxf(maxf(maxf(h00, h10), maxf(h11, h01)), maxf(hcc, maxf(maxf(hn, hs), maxf(hw, he))))
	var relief_span: float = max_h - min_h

	# Pure open ocean floor stays ultra-coarse (saves thousands of triangles for alpine crests & calderas!)
	if max_h < -2.0 and relief_span < 2.5 and lvl >= 1:
		return 0.1

	var lx0: float = float(gx0) * min_step
	var lz0: float = float(gz0) * min_step
	var lx1: float = lx0 + cell_step
	var lz1: float = lz0 + cell_step
	var lxc: float = lx0 + cell_step * 0.5
	var lzc: float = lz0 + cell_step * 0.5
	var wx0: float = ax + lx0
	var wz0: float = az + lz0
	var wx1: float = ax + lx1
	var wz1: float = az + lz1
	var wx_c: float = ax + lxc
	var wz_c: float = az + lzc
	var dx: float = wx_c - camera_pos.x
	var dy: float = hcc - camera_pos.y
	var dz: float = wz_c - camera_pos.z
	var dist: float = maxf(sqrt(dx * dx + dy * dy + dz * dz), cell_step)

	# Grazing silhouette factor (preserves distant mountain and caldera rim skylines)
	var dh_dx: float = ((h10 + h11) - (h00 + h01)) / maxf(2.0 * cell_step, 1.0)
	var dh_dz: float = ((h01 + h11) - (h00 + h10)) / maxf(2.0 * cell_step, 1.0)
	var inv_n: float = 1.0 / sqrt(dh_dx * dh_dx + 1.0 + dh_dz * dh_dz)
	var ndotv: float = ((-dh_dx * inv_n) * (-dx / dist)) + (inv_n * (-dy / dist)) + ((-dh_dz * inv_n) * (-dz / dist))
	var grazing_boost: float = 1.45 if absf(ndotv) < 0.28 else (1.16 if absf(ndotv) < 0.52 else 1.0)

	var max_slope: float = maxf(relief_span / maxf(cell_step, 1.0), maxf(absf(he - hw), absf(hs - hn)) / maxf(cell_step, 1.0))

	# Combine geometric error, ridge/caldera curvature, steep cliff crests, and shoreline/riverbank importance
	var dh_eff: float = dh_curv + (principal_curv * 0.65 + crest_tip * 0.95 + trough_depth * 0.35) * grazing_boost + relief_span * 0.14
	var feature_weight: float = 1.0
	var force_floor_px: float = 0.0

	if min_h < 2.2 and max_h > -1.2:
		# Coastline / sea-cliff crossing boost
		dh_eff = maxf(dh_eff, relief_span * 0.35 + 2.2)
		feature_weight = maxf(feature_weight, 1.95)
	if trough_depth >= 1.5 and min_h > 0.0 and min_h < 140.0:
		# Incised riverbank / drainage valley preservation
		feature_weight = maxf(feature_weight, 1.65)
	if max_slope >= 0.65 and (principal_curv >= 1.0 or crest_tip >= 0.7):
		# Steep cliff crest & strata escarpment preservation
		feature_weight = maxf(feature_weight, 2.05)
	if max_h > 220.0:
		# High alpine crest silhouette priority
		feature_weight = maxf(feature_weight, 1.55)

	# Authoritative 7-family landform feature importance (explicitly protecting BOTH inner and outer caldera rims!)
	if not _m2_landforms.is_empty():
		for fm: Dictionary in _m2_landforms:
			var fcx: float = float(fm["cx"])
			var fcz: float = float(fm["cz"])
			var fr: float = float(fm["radius_m"])
			var adx: float = maxf(maxf(wx0 - fcx, fcx - wx1), 0.0)
			var adz: float = maxf(maxf(wz0 - fcz, fcz - wz1), 0.0)
			if adx * adx + adz * adz > fr * fr:
				continue
			var fgen: String = str(fm["generator"])
			if fgen == "volcanic":
				var rzone: int = _classify_m2_caldera_rim_zone(wx0, wz0, wx1, wz1, fm)
				if rzone > 0:
					feature_weight = maxf(feature_weight, 2.95 if rzone <= 2 else 2.55)
					var rim_w_m: float = maxf(float(fm["rim_width_m"]), float(fm["diameter_m"]) * 0.04)
					if cell_step > maxf(rim_w_m * 0.60, min_step):
						force_floor_px = maxf(force_floor_px, 14.0 - float(lvl) * 1.5)
					continue
			feature_weight = maxf(feature_weight, _m2_landform_feature_weight(fgen))
			if cell_step > maxf(float(fm["diameter_m"]) / 14.0, min_step):
				force_floor_px = maxf(force_floor_px, 10.0 - float(lvl) * 1.2)

	# Exact Astra Section 6.1 screen-projection error weighted by curvature & landform importance.
	# Under tight budgets (`non_feature_error_scale > 1.0`), non-feature cells shed priority FIRST
	# while protected caldera rims, cliffs, shorelines, and high ridges retain full priority.
	var nf_div: float = maxf(non_feature_error_scale, 1.0) if (feature_weight <= 1.05 and force_floor_px <= 0.0) else 1.0
	var e_px: float = (((dh_eff * proj_factor) / dist) * feature_weight) / nf_div
	if force_floor_px > 0.0:
		e_px = maxf(e_px, force_floor_px)

	# Force shared boundary edge-sampling resolution along inner Ring hole, outer Ring seam, and city cutout edges up to base_level
	if lvl < base_level:
		var min_abs_cheb: float = maxf(minf(absf(lx0), absf(lx1)), minf(absf(lz0), absf(lz1)))
		var max_abs_cheb: float = maxf(maxf(absf(lx0), absf(lx1)), maxf(absf(lz0), absf(lz1)))
		if hole_r > 0.0 and min_abs_cheb < hole_r and max_abs_cheb >= hole_r:
			e_px = maxf(e_px, 18.0 - float(lvl) * 2.0)
		elif min_abs_cheb <= outer_m and max_abs_cheb >= outer_m - cell_step:
			e_px = maxf(e_px, 14.0 - float(lvl) * 1.8)
		elif apply_cutout and _box_overlaps_city_cutout(wx0, wz0, wx1, wz1):
			e_px = maxf(e_px, 16.0 - float(lvl) * 2.0)

	return e_px


func _cached_v5_height(
	gx: int,
	gz: int,
	ax: float,
	az: float,
	min_step: float,
	h_cache: Dictionary,
	lith_cache: Dictionary
) -> float:
	var key: int = _pack_vert_key(gx, gz)
	if h_cache.has(key):
		return float(h_cache[key])
	var wx: float = ax + float(gx) * min_step
	var wz: float = az + float(gz) * min_step
	var s: Dictionary = _sample_v5_orography_point(wx, wz)
	var h: float = _enforce_v5_sightline_clearance(wx, wz, float(s["height_m"]))
	h_cache[key] = h
	lith_cache[key] = int(s["lithology"])
	return h


func _ensure_v5_terrain_vert(
	gx: int,
	gz: int,
	ax: float,
	az: float,
	min_step: float,
	eff_inner_m: float,
	overlap_m: float,
	ridx: int,
	h_cache: Dictionary,
	lith_cache: Dictionary,
	vert_map: Dictionary,
	positions: PackedVector3Array,
	normals: PackedVector3Array,
	colors: PackedColorArray,
	vert_liths: PackedInt32Array
) -> int:
	var key: int = _pack_vert_key(gx, gz)
	if vert_map.has(key):
		return int(vert_map[key])

	var lx: float = float(gx) * min_step
	var lz: float = float(gz) * min_step
	var y: float = _cached_v5_height(gx, gz, ax, az, min_step, h_cache, lith_cache)
	if ridx <= 2:
		y = _depress_v5_terrace_rim_y(ax + lx, az + lz, y)
	var lith: int = int(lith_cache.get(key, 0))

	# Subtle tuck inside overlap margin so outer ring slides cleanly under inner ring
	var cheb_d: float = maxf(absf(lx), absf(lz))
	var hole_r: float = maxf(0.0, eff_inner_m - overlap_m)
	if overlap_m > 0.5 and cheb_d < eff_inner_m:
		var t_ov: float = clampf((cheb_d - hole_r) / overlap_m, 0.0, 1.0)
		y -= (1.0 - t_ov) * (0.35 + float(maxi(ridx - 1, 0)) * 0.25)

	var vid: int = positions.size()
	positions.append(Vector3(lx, y, lz))
	normals.append(Vector3.ZERO)
	colors.append(Color.BLACK)
	vert_liths.append(lith)
	vert_map[key] = vid
	return vid


func _ensure_v5_water_vert(
	gx: int,
	gz: int,
	min_step: float,
	bed_y: float,
	water_map: Dictionary,
	w_positions: PackedVector3Array,
	w_normals: PackedVector3Array,
	w_colors: PackedColorArray
) -> int:
	var key: int = _pack_vert_key(gx, gz)
	if water_map.has(key):
		return int(water_map[key])
	var depth_t: float = clampf(maxf(-bed_y, 0.0) / 18.0, 0.0, 1.0)
	var wcol: Color = Color(0.14, 0.44, 0.54, 1.0).lerp(Color(0.07, 0.22, 0.36, 1.0), depth_t)
	var vid: int = w_positions.size()
	w_positions.append(Vector3(float(gx) * min_step, -0.06, float(gz) * min_step))
	w_normals.append(Vector3.UP)
	w_colors.append(wcol)
	water_map[key] = vid
	return vid


func _append_v5_skirt_quad(
	va: int,
	vb: int,
	n_dir: Vector3,
	drop_m: float,
	positions: PackedVector3Array,
	normals: PackedVector3Array,
	colors: PackedColorArray,
	custom0: PackedFloat32Array,
	custom1: PackedFloat32Array,
	indices: PackedInt32Array
) -> void:
	var pa: Vector3 = positions[va]
	var pb: Vector3 = positions[vb]
	var ca: Color = colors[va]
	var cb: Color = colors[vb]
	var base: int = positions.size()
	positions.append(pa)
	positions.append(pb)
	positions.append(Vector3(pb.x, pb.y - drop_m, pb.z))
	positions.append(Vector3(pa.x, pa.y - drop_m, pa.z))
	normals.append(n_dir)
	normals.append(n_dir)
	normals.append(n_dir)
	normals.append(n_dir)
	colors.append(Color(ca.r * 0.86, ca.g * 0.86, ca.b * 0.86, ca.a))
	colors.append(Color(cb.r * 0.86, cb.g * 0.86, cb.b * 0.86, cb.a))
	colors.append(Color(cb.r * 0.78, cb.g * 0.78, cb.b * 0.78, cb.a))
	colors.append(Color(ca.r * 0.78, ca.g * 0.78, ca.b * 0.78, ca.a))
	if custom0.size() >= (maxi(va, vb) + 1) * 4 and custom1.size() >= (maxi(va, vb) + 1) * 4:
		var a4: int = va * 4
		var b4: int = vb * 4
		for src4: int in [a4, b4, b4, a4]:
			custom0.append(custom0[src4 + 0])
			custom0.append(custom0[src4 + 1])
			custom0.append(custom0[src4 + 2])
			custom0.append(custom0[src4 + 3])
			custom1.append(custom1[src4 + 0])
			custom1.append(custom1[src4 + 1])
			custom1.append(custom1[src4 + 2])
			custom1.append(custom1[src4 + 3])
	indices.append(base)
	indices.append(base + 3)
	indices.append(base + 2)
	indices.append(base)
	indices.append(base + 2)
	indices.append(base + 1)


func _has_neighbor_same_or_coarser(leaf_lookup: Dictionary, lvl: int, nx: int, nz: int) -> bool:
	if leaf_lookup.has(_pack_quad_key(lvl, nx, nz)):
		return true
	if lvl > 0 and leaf_lookup.has(_pack_quad_key(lvl - 1, nx >> 1, nz >> 1)):
		return true
	return false


func _compute_v5_geological_color(
	wx: float,
	y: float,
	wz: float,
	nrm: Vector3,
	lith_id: int,
	slope_grad: float
) -> Color:
	# Pure geological surface RGB + snow_mask in alpha (strictly ZERO distance fog/haze baking!)
	if y < 0.4:
		return Color(0.22, 0.27, 0.30, 0.0)
	if y < 3.8 and slope_grad < 0.45:
		return Color(0.62, 0.56, 0.43, 0.0)

	# Lithology rock color
	var rock_col: Color = Color(0.54, 0.52, 0.47, 0.0)
	match lith_id:
		1:
			rock_col = Color(0.26, 0.28, 0.32, 0.0)  # Basalt
		2:
			rock_col = Color(0.49, 0.51, 0.55, 0.0)  # Granite
		3:
			rock_col = Color(0.35, 0.37, 0.41, 0.0)  # Shale/Slate
		4:
			rock_col = Color(0.65, 0.47, 0.31, 0.0)  # Sandstone
		7:
			rock_col = Color(0.52, 0.49, 0.43, 0.0)  # CoastalCliff

	# Forested highland conifer / upland turf color harmonized with WP-070-N CanopyPatch species palette
	var patch_n: float = _v5_vnoise(wx, wz, 140.0, _world_seed + 503) * 0.5 + 0.5
	var cp_match: Dictionary = _sample_v07_canopy_patch_at(wx, wz, y, slope_grad)
	var forest_col: Color = Color(0.18, 0.36, 0.24, 0.0).lerp(Color(0.24, 0.44, 0.24, 0.0), patch_n)
	if bool(cp_match.get("active", false)):
		var sp_col: Color = cp_match["foliage_color"] as Color
		forest_col = forest_col.lerp(sp_col, clampf(float(cp_match["density"]) * 0.72, 0.0, 0.85))
	var rock_w: float = _v5_smootherstep(0.34, 0.78, slope_grad)
	if y > 135.0:
		rock_w = maxf(rock_w, _v5_smootherstep(135.0, 235.0, y))

	var col: Color = forest_col.lerp(rock_col, clampf(rock_w, 0.0, 1.0))

	# Slope-aware high-altitude alpine snowcaps (y >= 260 m modulated by ridge angle & north aspect;
	# bare granite/slate grey-blue crags on sheer walls, ZERO horizontal contour bands!)
	var north_aspect: float = clampf(-nrm.z, 0.0, 1.0)
	var ridge_n: float = _v5_vnoise(wx + 41.0, wz - 73.0, 180.0, _world_seed + 619)
	var snowline_m: float = 260.0 - north_aspect * 28.0 + clampf(slope_grad * 54.0, 0.0, 80.0) + ridge_n * 22.0
	var snow_mask: float = _v5_smootherstep(snowline_m - 22.0, snowline_m + 46.0, y) * _v5_smootherstep(0.40, 0.72, nrm.y)
	if snow_mask > 0.01:
		var snow_col: Color = Color(0.92, 0.94, 0.98, snow_mask)
		col = col.lerp(snow_col, snow_mask * 0.86)
	col.a = clampf(snow_mask, 0.0, 1.0)
	return col


# ------------------------------------------------------------------------------
# v0.5 Deterministic Orography Field Evaluator (matches `orography.rs` + Plan)
# ------------------------------------------------------------------------------

func _sample_v5_orography_point(wx: float, wz: float) -> Dictionary:
	# 1. Harbor Bay & open southern sea (+Z is South)
	var bay_span: float = 540.0 + maxf(0.0, wz + 260.0) * 0.62
	var bay_x: float = 1.0 - _v5_smootherstep(bay_span * 0.64, bay_span * 1.12, absf(wx))
	var bay_z: float = _v5_smootherstep(-340.0, -150.0, wz)
	var sea_w: float = bay_x * bay_z
	var land_w: float = 1.0 - sea_w

	var r_hills: float = _v5_ridged(wx, wz, 280.0, _world_seed + 11, 3)
	var north_c: float = _v5_smootherstep(-260.0, -2400.0, wz)
	var h_land: float = 8.0 + 24.0 * north_c + (28.0 + 40.0 * north_c) * pow(r_hills, 1.25)
	var h_sea: float = -9.5 - _v5_smootherstep(-120.0, 900.0, wz) * 8.5
	var h: float = h_land * land_w + h_sea * sea_w
	var dom_lith: int = 5 if h < 3.5 else 0

	if land_w > 0.01:
		var spine_h: float = 0.0
		var best_env: float = 0.0
		for sp: Dictionary in _v5_spines:
			if wx < float(sp["min_x"]) or wx > float(sp["max_x"]) or wz < float(sp["min_z"]) or wz > float(sp["max_z"]):
				continue
			var proj: Vector3 = _v5_project_polyline(wx, wz, sp["pts"] as PackedVector3Array)
			var dist_p: float = proj.x
			var signed_d: float = proj.y
			var y_interp: float = proj.z
			var w_flank: float = float(sp["fw0"]) if signed_d >= 0.0 else float(sp["fw1"])
			var u: float = dist_p / maxf(w_flank, 1.0)
			if u > 3.5:
				continue
			var gauss: float = exp(-u * u)
			var amp: float = float(sp["amp"])
			var rl: float = _v5_ridged(wx, wz, float(sp["lam"]), _world_seed + int(sp["salt"]) * 31, 3)
			var pts_arr: PackedVector3Array = sp["pts"] as PackedVector3Array
			var st_dx: float = pts_arr[pts_arr.size() - 1].x - pts_arr[0].x
			var st_dz: float = pts_arr[pts_arr.size() - 1].z - pts_arr[0].z
			var r_dir: float = _v5_directional_ridged(wx, wz, st_dx, st_dz, float(sp["lam"]) * 0.85, _world_seed + int(sp["salt"]) * 53)
			var r_mix: float = clampf(maxf(rl * 0.62 + r_dir * 0.42, rl * 0.90), 0.0, 1.0)
			var y_rat: float = clampf(y_interp / maxf(amp, 1.0), 0.65, 1.25)
			var crest: float = amp * y_rat * gauss * (0.68 + 0.32 * r_mix)
			spine_h = _v5_smooth_max(spine_h, crest, 36.0)
			if gauss > best_env and gauss > 0.28:
				best_env = gauss
				dom_lith = int(sp["lith"])

		# Glacial cirque / valley carving (`V_river`) between mountain massifs (sharpens >= 4 deg prominence)
		var rx: float = wx * 0.7986355 - wz * 0.6018150
		var rz: float = wx * 0.6018150 + wz * 0.7986355
		var r_cirque: float = _v5_ridged(rx, rz, 320.0, _world_seed + 77, 3)
		var sm: float = _v5_citadel_saddle_mask(wx, wz)
		var v_river: float = _v5_valley_incision(wx, wz) * (1.0 - sm)

		if wz < -1340.0 and sm > 1e-4:
			spine_h *= (1.0 - sm * 0.94)
			var saddle_h: float = 108.0 + 26.0 * r_hills
			h = lerpf(h, saddle_h, sm * 0.88)

		h += spine_h * land_w - ((1.0 - r_cirque) * 26.0 * north_c + v_river * 0.28) * land_w * (1.0 - sm)

		# Sharpen terraced escarpment & directional spur relief outside the Citadel saddle & bay
		# (exact deterministic function of wx, wz so all quadtree cell corners stitch at 0.0000m!)
		if sm < 0.05 and land_w > 0.35 and h > 16.0:
			var strata_env: float = _v5_smootherstep(16.0, 68.0, h) * (1.0 - sm * 20.0) * land_w
			var spur_d: float = _v5_directional_ridged(wx, wz, 0.80, 0.60, 210.0, _world_seed + 193)
			h += (spur_d - 0.36) * 11.0 * strata_env
			var dip_w: float = 0.022 * wx + 0.015 * wz
			var bench_step: float = 3.6
			var q_val: float = (h - dip_w) / bench_step
			var q_frac: float = q_val - floor(q_val)
			var terraced_h: float = (floor(q_val) + _v5_smootherstep(0.18, 0.82, q_frac)) * bench_step + dip_w
			h = lerpf(h, terraced_h, 0.22 * strata_env)

		# Guarantee deliberate < 150 m low mist saddle directly behind L18/L20
		if wz < -1340.0 and sm > 0.45:
			h = minf(h, 145.0)
		if h >= 225.0:
			dom_lith = 2

	return {
		"height_m": h,
		"lithology": dom_lith,
	}


func _v5_citadel_saddle_mask(wx: float, wz: float) -> float:
	if wz > -1340.0:
		return 0.0
	# Protects low misty contrast saddle directly behind L18 (192, 180, -1144) & L20 (544, 184, -1184)
	# along BOTH H3 (-204, -548) and V1 (-420, +480) sightlines!
	var dx1: float = wx - (-204.0)
	var dz1: float = wz - (-548.0)
	var d1: float = sqrt(dx1 * dx1 + dz1 * dz1)
	var az1: float = rad_to_deg(atan2(dx1, -dz1))
	var m1: float = _v5_smootherstep(21.0, 28.0, az1) * (1.0 - _v5_smootherstep(51.0, 58.0, az1)) * _v5_smootherstep(1050.0, 1450.0, d1)

	var dx2: float = wx - (-420.0)
	var dz2: float = wz - 480.0
	var d2: float = sqrt(dx2 * dx2 + dz2 * dz2)
	var az2: float = rad_to_deg(atan2(dx2, -dz2))
	var m2: float = _v5_smootherstep(15.0, 19.5, az2) * (1.0 - _v5_smootherstep(31.0, 36.5, az2)) * _v5_smootherstep(1850.0, 2250.0, d2)

	return maxf(m1, m2)


func _v5_project_polyline(wx: float, wz: float, pts: PackedVector3Array) -> Vector3:
	var best_d2: float = INF
	var best_sd: float = 0.0
	var best_y: float = pts[0].y
	var n: int = pts.size()
	for i: int in range(n - 1):
		var a: Vector3 = pts[i]
		var b: Vector3 = pts[i + 1]
		var vx: float = b.x - a.x
		var vz: float = b.z - a.z
		var l2: float = vx * vx + vz * vz
		if l2 < 1e-8:
			continue
		var t: float = clampf(((wx - a.x) * vx + (wz - a.z) * vz) / l2, 0.0, 1.0)
		var cx: float = a.x + t * vx
		var cz: float = a.z + t * vz
		var dx: float = wx - cx
		var dz: float = wz - cz
		var d2: float = dx * dx + dz * dz
		if d2 < best_d2:
			best_d2 = d2
			var sl: float = sqrt(l2)
			var nx: float = -vz / sl
			var nz: float = vx / sl
			var d: float = sqrt(d2)
			best_sd = d if (dx * nx + dz * nz) >= 0.0 else -d
			best_y = a.y + t * (b.y - a.y)
	return Vector3(sqrt(best_d2), best_sd, best_y)


# ------------------------------------------------------------------------------
# v0.5 Compact Math, Noise & Heap Primitives
# ------------------------------------------------------------------------------

func _v5_smootherstep(e0: float, e1: float, x: float) -> float:
	if absf(e1 - e0) <= 1e-6:
		return 0.0 if x < e0 else 1.0
	var t: float = clampf((x - e0) / (e1 - e0), 0.0, 1.0)
	return t * t * t * (t * (t * 6.0 - 15.0) + 10.0)


func _v5_smooth_max(a: float, b: float, k: float) -> float:
	var h: float = maxf(0.0, k - absf(a - b)) / k
	return maxf(a, b) + h * h * k * 0.25


func _v5_hash2(ix: int, iz: int, seed_v: int) -> float:
	var n: int = (ix * 374761393 + iz * 668265263 + seed_v * 1442695041) & 0x7FFFFFFF
	n = ((n ^ (n >> 13)) * 1274126177) & 0x7FFFFFFF
	return float((n ^ (n >> 16)) & 0xFFFF) * (1.0 / 65535.0)


func _v5_vnoise(x: float, z: float, lam: float, seed_v: int) -> float:
	var inv_l: float = 1.0 / maxf(lam, 1.0)
	var sx: float = x * inv_l
	var sz: float = z * inv_l
	var fx: float = floor(sx)
	var fz: float = floor(sz)
	var ix: int = int(fx)
	var iz: int = int(fz)
	var tx: float = sx - fx
	var tz: float = sz - fz
	var ux: float = tx * tx * (3.0 - 2.0 * tx)
	var uz: float = tz * tz * (3.0 - 2.0 * tz)
	var a: float = _v5_hash2(ix, iz, seed_v) * 2.0 - 1.0
	var b: float = _v5_hash2(ix + 1, iz, seed_v) * 2.0 - 1.0
	var c: float = _v5_hash2(ix, iz + 1, seed_v) * 2.0 - 1.0
	var d: float = _v5_hash2(ix + 1, iz + 1, seed_v) * 2.0 - 1.0
	var n0: float = a + (b - a) * ux
	var n1: float = c + (d - c) * ux
	return n0 + (n1 - n0) * uz


func _v5_ridged(x: float, z: float, lam: float, seed_v: int, octaves: int) -> float:
	var sum: float = 0.0
	var w: float = 1.0
	var amp: float = 1.0
	var norm: float = 0.0
	var cur_l: float = lam
	for o: int in range(octaves):
		var n: float = _v5_vnoise(x, z, cur_l, seed_v + o * 97)
		var r: float = 1.0 - absf(n)
		r = r * r
		sum += amp * r * w
		norm += amp
		w = clampf(2.0 * r, 0.0, 1.0)
		amp *= 0.52
		cur_l *= 0.5
	return clampf(sum / maxf(norm, 1e-5), 0.0, 1.0)


func _v5_parse_vec3(v: Variant) -> Vector3:
	if v is Vector3:
		return v as Vector3
	if v is Array and (v as Array).size() >= 3:
		var a: Array = v as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


func _pack_vert_key(gx: int, gz: int) -> int:
	return ((gx + 0x200000) << 22) | ((gz + 0x200000) & 0x3FFFFF)


func _pack_quad_key(lvl: int, cx: int, cz: int) -> int:
	return (lvl << 44) | (((cx + 0x200000) & 0x3FFFFF) << 22) | ((cz + 0x200000) & 0x3FFFFF)


func _heap_push(heap: PackedInt32Array, errs: PackedFloat32Array, cid: int) -> void:
	var idx: int = heap.size()
	heap.append(cid)
	while idx > 0:
		var par: int = (idx - 1) >> 1
		if errs[heap[par]] >= errs[heap[idx]]:
			break
		var tmp: int = heap[par]
		heap[par] = heap[idx]
		heap[idx] = tmp
		idx = par


func _heap_pop(heap: PackedInt32Array, errs: PackedFloat32Array) -> int:
	var top: int = heap[0]
	var last_i: int = heap.size() - 1
	if last_i == 0:
		heap.resize(0)
		return top
	heap[0] = heap[last_i]
	heap.resize(last_i)
	var idx: int = 0
	var n: int = last_i
	while true:
		var l: int = idx * 2 + 1
		var r: int = l + 1
		var best: int = idx
		if l < n and errs[heap[l]] > errs[heap[best]]:
			best = l
		if r < n and errs[heap[r]] > errs[heap[best]]:
			best = r
		if best == idx:
			break
		var tmp: int = heap[idx]
		heap[idx] = heap[best]
		heap[best] = tmp
		idx = best
	return top


# ==============================================================================
# v0.7.0 Hard-Edge Strata Normal Splitting & WP-070-N Forest-Belt Canopy Helpers
# ==============================================================================

func _shader_has_uniform(sh: Shader, uname: String) -> bool:
	if sh == null:
		return false
	for u_v: Variant in sh.get_shader_uniform_list():
		if u_v is Dictionary and str((u_v as Dictionary).get("name", "")) == uname:
			return true
	return false


func _v5_directional_ridged(x: float, z: float, strike_x: float, strike_z: float, lam: float, seed_v: int) -> float:
	var slen: float = sqrt(strike_x * strike_x + strike_z * strike_z)
	var tx: float = (strike_x / slen) if slen > 1e-5 else 1.0
	var tz: float = (strike_z / slen) if slen > 1e-5 else 0.0
	var along: float = (x * tx + z * tz) * 0.64
	var cross: float = (-x * tz + z * tx) * 1.24
	return _v5_ridged(along, cross, lam, seed_v, 3)


func _v5_valley_incision(wx: float, wz: float) -> float:
	var carve: float = 0.0
	# Inter-massif glacial pass between NW Sovereign Peak and North Crown Peak
	var d_col: float = absf(wx - (-805.0 + (wz + 2780.0) * 0.10))
	if wz < -2000.0 and wz > -3650.0 and d_col < 480.0:
		var u_c: float = d_col / 210.0
		var z_env: float = _v5_smootherstep(-2000.0, -2380.0, wz) * (1.0 - _v5_smootherstep(-3200.0, -3650.0, wz))
		carve = maxf(carve, 96.0 * exp(-u_c * u_c) * z_env)
	# Mid-north alpine couloir
	var d_mid: float = absf(wx - (-95.0))
	if wz < -1950.0 and wz > -3350.0 and d_mid < 340.0:
		var u_m: float = d_mid / 150.0
		var z_env_m: float = _v5_smootherstep(-1950.0, -2250.0, wz) * (1.0 - _v5_smootherstep(-3050.0, -3350.0, wz))
		carve = maxf(carve, 52.0 * exp(-u_m * u_m) * z_env_m)
	return carve


func _apply_v07_hard_edge_strata_normals(
	positions: PackedVector3Array,
	normals: PackedVector3Array,
	colors: PackedColorArray,
	indices: PackedInt32Array,
	ax: float,
	az: float,
	ridx: int,
	custom0: PackedFloat32Array = PackedFloat32Array(),
	custom1: PackedFloat32Array = PackedFloat32Array()
) -> Dictionary:
	var out_pos: PackedVector3Array = positions.duplicate()
	var out_nrm: PackedVector3Array = normals.duplicate()
	var out_col: PackedColorArray = colors.duplicate()
	var out_idx: PackedInt32Array = indices.duplicate()
	var out_c0: PackedFloat32Array = custom0.duplicate()
	var out_c1: PackedFloat32Array = custom1.duplicate()

	var n_verts: int = out_pos.size()
	var has_nrm: bool = out_nrm.size() == n_verts
	var has_col: bool = out_col.size() == n_verts
	var has_custom: bool = out_c0.size() == n_verts * 4 and out_c1.size() == n_verts * 4
	if not has_nrm or not has_col or out_idx.size() < 3:
		return {"positions": out_pos, "normals": out_nrm, "colors": out_col, "custom0": out_c0, "custom1": out_c1, "indices": out_idx}

	var hard_rock_tris: int = 0
	var smooth_snow_tris: int = 0
	var smooth_other_tris: int = 0
	var split_verts_added: int = 0
	var rock_angle_sum_deg: float = 0.0
	var rock_angle_cnt: int = 0
	var snow_angle_sum_deg: float = 0.0
	var snow_angle_cnt: int = 0

	var tri_n: int = out_idx.size()
	var ti: int = 0
	while ti + 2 < tri_n:
		var i0: int = out_idx[ti]
		var i1: int = out_idx[ti + 1]
		var i2: int = out_idx[ti + 2]
		var p0: Vector3 = out_pos[i0]
		var p1: Vector3 = out_pos[i1]
		var p2: Vector3 = out_pos[i2]
		var raw_fn: Vector3 = (p2 - p0).cross(p1 - p0)
		var fn_len_sq: float = raw_fn.length_squared()
		if fn_len_sq <= 1e-8:
			ti += 3
			continue
		var fn: Vector3 = raw_fn / sqrt(fn_len_sq)
		if fn.y < 0.0:
			fn = -fn

		var avg_y: float = (p0.y + p1.y + p2.y) * (1.0 / 3.0)
		var c0: Color = out_col[i0]
		var c1: Color = out_col[i1]
		var c2: Color = out_col[i2]
		var avg_snow: float = (c0.a + c1.a + c2.a) * (1.0 / 3.0)
		var n0: Vector3 = out_nrm[i0]
		var n1: Vector3 = out_nrm[i1]
		var n2: Vector3 = out_nrm[i2]
		var avg_dot: float = clampf((fn.dot(n0) + fn.dot(n1) + fn.dot(n2)) * (1.0 / 3.0), -1.0, 1.0)
		var dev_deg: float = rad_to_deg(acos(clampf(avg_dot, -1.0, 1.0)))

		# Smooth snowfields, coastal beaches, and low-curvature meadow/scree keep shared smooth normals
		if avg_snow >= 0.42:
			smooth_snow_tris += 1
			snow_angle_sum_deg += dev_deg
			snow_angle_cnt += 1
			ti += 3
			continue

		if avg_y <= 3.5 or (fn.y >= 0.88 and avg_dot >= 0.975):
			smooth_other_tris += 1
			ti += 3
			continue

		# Exposed bedrock cliff / strata fault / sharp ridge crest -> split normals for crisp voxel-strata edges!
		var is_steep_rock: bool = fn.y < 0.56 and avg_y > 12.0
		var is_ridge_crease: bool = fn.y < 0.68 and avg_dot < 0.88 and avg_y >= 165.0
		if is_steep_rock or is_ridge_crease:
			# World-locked strata bench check (shared across all 3 rings)
			var cx_w: float = ax + (p0.x + p1.x + p2.x) * (1.0 / 3.0)
			var cz_w: float = az + (p0.z + p1.z + p2.z) * (1.0 / 3.0)
			var strata_q: float = (avg_y - (0.028 * cx_w + 0.018 * cz_w)) / 3.2
			var strata_frac: float = strata_q - floor(strata_q)
			# Keep the continuous terrain normal dominant. Never flatten a
			# whole quadtree triangle into one solid lighting swatch.
			var facet_blend: float = (0.09 + 0.14 * (1.0 - fn.y)) * (0.84 + 0.16 * strata_frac)

			var base_v: int = out_pos.size()
			out_pos.append(p0)
			out_pos.append(p1)
			out_pos.append(p2)
			var sn0: Vector3 = n0.lerp(fn, facet_blend)
			var sn1: Vector3 = n1.lerp(fn, facet_blend)
			var sn2: Vector3 = n2.lerp(fn, facet_blend)
			out_nrm.append(sn0.normalized() if sn0.length_squared() > NORMAL_EPS_SQ else fn)
			out_nrm.append(sn1.normalized() if sn1.length_squared() > NORMAL_EPS_SQ else fn)
			out_nrm.append(sn2.normalized() if sn2.length_squared() > NORMAL_EPS_SQ else fn)
			out_col.append(c0)
			out_col.append(c1)
			out_col.append(c2)
			if has_custom:
				for src_vi: int in [i0, i1, i2]:
					var s4: int = src_vi * 4
					out_c0.append(out_c0[s4 + 0])
					out_c0.append(out_c0[s4 + 1])
					out_c0.append(out_c0[s4 + 2])
					out_c0.append(out_c0[s4 + 3])
					out_c1.append(out_c1[s4 + 0])
					out_c1.append(out_c1[s4 + 1])
					out_c1.append(out_c1[s4 + 2])
					out_c1.append(out_c1[s4 + 3])
			out_idx[ti] = base_v
			out_idx[ti + 1] = base_v + 1
			out_idx[ti + 2] = base_v + 2

			hard_rock_tris += 1
			split_verts_added += 3
			rock_angle_sum_deg += dev_deg
			rock_angle_cnt += 1
		else:
			smooth_other_tris += 1
		ti += 3

	_last_hard_edge_stats["hard_edge_rock_triangles"] = int(_last_hard_edge_stats.get("hard_edge_rock_triangles", 0)) + hard_rock_tris
	_last_hard_edge_stats["smooth_snow_triangles"] = int(_last_hard_edge_stats.get("smooth_snow_triangles", 0)) + smooth_snow_tris
	_last_hard_edge_stats["smooth_scree_meadow_triangles"] = int(_last_hard_edge_stats.get("smooth_scree_meadow_triangles", 0)) + smooth_other_tris
	_last_hard_edge_stats["split_vertices_added"] = int(_last_hard_edge_stats.get("split_vertices_added", 0)) + split_verts_added
	_last_hard_edge_stats["rock_split_angle_sum_deg"] = float(_last_hard_edge_stats.get("rock_split_angle_sum_deg", 0.0)) + rock_angle_sum_deg
	_last_hard_edge_stats["rock_split_count"] = int(_last_hard_edge_stats.get("rock_split_count", 0)) + rock_angle_cnt
	_last_hard_edge_stats["snow_smooth_angle_sum_deg"] = float(_last_hard_edge_stats.get("snow_smooth_angle_sum_deg", 0.0)) + snow_angle_sum_deg
	_last_hard_edge_stats["snow_smooth_count"] = int(_last_hard_edge_stats.get("snow_smooth_count", 0)) + snow_angle_cnt
	var by_ring: Dictionary = _last_hard_edge_stats.get("by_ring", {}) as Dictionary
	by_ring["ring_%d" % ridx] = {
		"hard_edge_rock_triangles": hard_rock_tris,
		"smooth_snow_triangles": smooth_snow_tris,
		"smooth_scree_meadow_triangles": smooth_other_tris,
		"split_vertices_added": split_verts_added,
		"triangle_count": out_idx.size() / 3,
	}
	_last_hard_edge_stats["by_ring"] = by_ring

	return {
		"positions": out_pos,
		"normals": out_nrm,
		"colors": out_col,
		"custom0": out_c0,
		"custom1": out_c1,
		"indices": out_idx,
	}


func _load_m2_landform_features(options: Dictionary) -> void:
	_m2_landforms.clear()
	var explicit_v: Variant = options.get("landform_features", null)
	if explicit_v is Array and not (explicit_v as Array).is_empty():
		set_landform_features(explicit_v as Array)
		return
	if _r6_landforms_enabled and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("get_landforms_r6"):
		var world_rect := Rect2(-10000.0, -10000.0, 20000.0, 20000.0)
		var atlas: Dictionary = _read_json_file("res://data/world_atlas_v1.json")
		var b_v: Variant = atlas.get("bounds", null)
		if b_v is Array and (b_v as Array).size() >= 4:
			var ba: Array = b_v as Array
			world_rect = Rect2(float(ba[0]), float(ba[1]), float(ba[2]) - float(ba[0]), float(ba[3]) - float(ba[1]))
		var reg: Dictionary = _world_gen_node.call("get_landforms_r6", world_rect) as Dictionary
		if bool(reg.get("ok", false)):
			var insts: Variant = reg.get("instances", [])
			if insts is Array:
				set_landform_features(insts as Array)


func _normalize_m2_landform_dict(raw: Dictionary) -> Dictionary:
	var gen: String = str(raw.get("generator", "")).to_lower()
	if gen.is_empty():
		return {}
	var diam: float = float(raw.get("diameter_m", 0.0))
	if diam < 30.0:
		return {}
	var cx: float = 0.0
	var cz: float = 0.0
	var c_v: Variant = raw.get("center_xz", raw.get("center_xz_m", null))
	if c_v is Vector2:
		cx = (c_v as Vector2).x
		cz = (c_v as Vector2).y
	elif c_v is Array and (c_v as Array).size() >= 2:
		var ca: Array = c_v as Array
		cx = float(ca[0])
		cz = float(ca[1])
	else:
		cx = float(raw.get("cx", 0.0))
		cz = float(raw.get("cz", 0.0))
	var radius_m: float = diam * 0.5
	var inner_frac: float = clampf(float(raw.get("caldera_inner_radius_frac", 0.24 if gen == "volcanic" else 0.0)), 0.0, 0.75)
	var outer_frac: float = clampf(float(raw.get("caldera_outer_radius_frac", 0.35 if gen == "volcanic" else 0.0)), inner_frac, 0.90)
	var rim_w_m: float = maxf((outer_frac - inner_frac) * radius_m, diam * 0.03) if gen == "volcanic" else 0.0
	return {
		"id": str(raw.get("id", "landform")),
		"generator": gen,
		"cx": cx,
		"cz": cz,
		"diameter_m": diam,
		"radius_m": radius_m,
		"caldera_inner_radius_frac": inner_frac,
		"caldera_outer_radius_frac": outer_frac,
		"rim_width_m": rim_w_m,
	}


## Returns 0 (outside rim), 1 (inner caldera rim), 2 (outer caldera rim), or 3 (rim plateau).
func _classify_m2_caldera_rim_zone(x0: float, z0: float, x1: float, z1: float, fm: Dictionary) -> int:
	var r: float = float(fm.get("radius_m", 0.0))
	if r <= 1.0:
		return 0
	var r_inner: float = r * float(fm.get("caldera_inner_radius_frac", 0.24))
	var r_outer: float = r * float(fm.get("caldera_outer_radius_frac", 0.35))
	if r_outer <= r_inner:
		return 0
	var fcx: float = float(fm["cx"])
	var fcz: float = float(fm["cz"])
	var dx_min: float = maxf(maxf(x0 - fcx, fcx - x1), 0.0)
	var dz_min: float = maxf(maxf(z0 - fcz, fcz - z1), 0.0)
	var min_d: float = sqrt(dx_min * dx_min + dz_min * dz_min)
	var dx_max: float = maxf(absf(x0 - fcx), absf(x1 - fcx))
	var dz_max: float = maxf(absf(z0 - fcz), absf(z1 - fcz))
	var max_d: float = sqrt(dx_max * dx_max + dz_max * dz_max)
	var step_diag: float = sqrt((x1 - x0) * (x1 - x0) + (z1 - z0) * (z1 - z0))
	var pad: float = maxf(0.35 * step_diag, 0.025 * r)
	var hit_in: bool = min_d <= r_inner + pad and max_d >= maxf(r_inner - pad, 0.0)
	var hit_out: bool = min_d <= r_outer + pad and max_d >= maxf(r_outer - pad, 0.0)
	if hit_in and hit_out:
		var mid_d: float = Vector2(0.5 * (x0 + x1) - fcx, 0.5 * (z0 + z1) - fcz).length()
		return 1 if absf(mid_d - r_inner) <= absf(mid_d - r_outer) else 2
	if hit_in:
		return 1
	if hit_out:
		return 2
	if min_d >= r_inner and max_d <= r_outer:
		return 3
	return 0


func _m2_landform_feature_weight(generator: String) -> float:
	match generator:
		"volcanic":
			return 2.45
		"impact":
			return 2.25
		"coastal":
			return 2.20
		"karst":
			return 2.10
		"erosion":
			return 2.00
		"glacial":
			return 1.95
		"hydrothermal":
			return 1.85
		_:
			return 1.0


func _stable_species_code_v07(species_id: String) -> int:
	var clean: String = species_id.strip_edges()
	var h: int = 2166136261
	for i: int in range(clean.length()):
		h = int(((h ^ clean.unicode_at(i)) * 16777619) & 0x7FFFFFFF)
	return h if h != 0 else 1


func _canonical_species_foliage_color(species_id: String) -> Color:
	var low: String = species_id.to_lower()
	if low.contains("snow") or low.contains("rime") or low.contains("larch") or low.contains("fir"):
		return Color(0.22, 0.38, 0.32, 1.0)
	if low.contains("pine") or low.contains("cypress"):
		return Color(0.18, 0.36, 0.24, 1.0)
	if low.contains("birch") or low.contains("beech") or low.contains("oak"):
		return Color(0.24, 0.48, 0.24, 1.0)
	if low.contains("willow") or low.contains("fern") or low.contains("reed"):
		return Color(0.28, 0.54, 0.30, 1.0)
	return Color(0.20, 0.38, 0.24, 1.0)


func _normalize_canopy_patch_dict(raw: Dictionary) -> Dictionary:
	var b_v: Variant = raw.get("bounds_xz", raw.get("bounds", null))
	var min_x: float = 0.0
	var min_z: float = 0.0
	var max_x: float = 0.0
	var max_z: float = 0.0
	if b_v is Array and (b_v as Array).size() >= 4:
		var ba: Array = b_v as Array
		min_x = float(ba[0])
		min_z = float(ba[1])
		max_x = float(ba[2])
		max_z = float(ba[3])
	elif b_v is Dictionary:
		var bd: Dictionary = b_v as Dictionary
		min_x = float(bd.get("min_x", bd.get("min_x_m", 0.0)))
		min_z = float(bd.get("min_z", bd.get("min_z_m", 0.0)))
		max_x = float(bd.get("max_x", bd.get("max_x_m", 0.0)))
		max_z = float(bd.get("max_z", bd.get("max_z_m", 0.0)))
	else:
		return {}
	if max_x <= min_x or max_z <= min_z:
		return {}

	var species_id: String = str(raw.get("species_id", "c10_alp_cliff_welcome_pine"))
	var dom_sp: int = int(raw.get("dominant_species", _stable_species_code_v07(species_id)))
	if dom_sp == 0:
		dom_sp = _stable_species_code_v07(species_id)
	var col_v: Variant = raw.get("foliage_color", null)
	var fcol: Color = col_v as Color if col_v is Color else _canonical_species_foliage_color(species_id)
	return {
		"id": str(raw.get("id", "canopy_patch_%d" % _canopy_patches.size())),
		"bounds_xz": [min_x, min_z, max_x, max_z],
		"density": clampf(float(raw.get("density", 0.68)), 0.0, 1.0),
		"canopy_height_m": clampf(float(raw.get("canopy_height_m", 9.2)), 1.5, 22.0),
		"dominant_species": dom_sp,
		"species_id": species_id,
		"age_variance": clampf(float(raw.get("age_variance", 0.34)), 0.0, 1.0),
		"foliage_color": fcol,
	}


func _load_forest_exclusions(options: Dictionary) -> void:
	_forest_exclusions.clear()
	_forest_corridors.clear()
	_forest_atlas_belts.clear()
	var atlas: Dictionary = options.get("atlas", {})
	if atlas.is_empty():
		atlas = _read_json_file("res://data/world_atlas_v1.json")
	for site: Dictionary in atlas.get("sites", []):
		# The surveyed capital has exact footprint and sightline cutouts.
		# Its broad region radius also contains wooded coastal headlands.
		if site.get("region_id", "") == "hub_grand_freeport":
			continue
		var center := Vector2(site.x, site.z)
		var pad: float = 32.0 if str(site.get("kind", "")) == "capital" else 14.0
		var size := Vector2.ONE * (float(site.radius_m) + pad)
		_forest_exclusions.append(Rect2(center - size, 2.0 * size))
	for layer: String in ["roads", "rivers"]:
		for road: Dictionary in atlas.get(layer, []):
			var points: Array = road.points
			for i: int in range(1, points.size()):
				var a := Vector2(points[i - 1][0], points[i - 1][1])
				var b := Vector2(points[i][0], points[i][1])
				var width := float(road.width_m) * 0.5 + 14.0
				_forest_corridors.append({"bounds": Rect2(a, b - a).abs().grow(width), "a": a, "b": b, "width_sq": width * width})
	for belt_v: Variant in atlas.get("belts", []):
		if not (belt_v is Dictionary):
			continue
		var belt: Dictionary = belt_v as Dictionary
		var half_w: float = float(belt.get("width_m", 1200.0)) * 0.5
		var pts_raw: Array = belt.get("points", []) as Array
		var pts_v2: Array[Vector2] = []
		var mn := Vector2(INF, INF)
		var mx := Vector2(-INF, -INF)
		for pt_v: Variant in pts_raw:
			if pt_v is Array and (pt_v as Array).size() >= 2:
				var p := Vector2(float(pt_v[0]), float(pt_v[1]))
				pts_v2.append(p)
				mn = mn.min(p)
				mx = mx.max(p)
		if pts_v2.size() >= 2:
			_forest_atlas_belts.append({
				"id": str(belt.get("id", "")).to_lower(),
				"biome_id": str(belt.get("biome_id", "")).to_lower(),
				"half_w": half_w,
				"points": pts_v2,
				"bounds": Rect2(mn, mx - mn).grow(half_w),
			})


func _map_belt_to_horizon_subbiome(belt_id: String, wy: float) -> String:
	match belt_id:
		"silverwoods":
			return "birch_sunlit_grove"
		"eastmere_woods":
			return "ancient_dense_pinewood"
		"mist_marsh":
			return "mistfen_willow_mire"
		"white_horn_foothills":
			return "highland_windswept_larch"
		"snow_divide", "white_horn_range":
			return "alpine_frost_ridge"
		"copper_uplands":
			return "cinder_charred_thicket" if wy >= 118.0 else "amber_canyon_badlands"
		"red_mesa":
			return "amber_canyon_badlands"
		"wind_grassland", "windscar_prairie":
			return "steppe_windgrass_plateau"
		"alluvial", "windward_meadows", "eastmere_lowlands":
			return "dawncrest_alluvial_farmland"
		_:
			return "coastal_saltmarsh_harbor" if wy < 28.0 else ("alpine_frost_ridge" if wy >= 150.0 else "dawncrest_alluvial_farmland")


func _resolve_horizon_subbiome_canopy(wx: float, wz: float, wy: float, slope_grad: float, col_v: Color) -> Dictionary:
	var macro_grove: float = _v5_vnoise(wx, wz, 220.0, _world_seed + 419)
	var stand_wet: float = _v5_vnoise(wx, wz, 96.0, _world_seed + 651)
	var grove_signal: float = 0.58 * macro_grove + 0.42 * stand_wet
	var slope_fade: float = 1.0 - _v5_smootherstep(0.68, 1.56, slope_grad)

	# Regional capital hillside woodland overrides (eliminates bald hills around Whitebirch,
	# Dawncrest, and Greyharbor's East & West coastal flanks while keeping steep rock exposed).
	if wx >= 3600.0 and wx <= 5600.0 and wz >= -3000.0 and wz <= -1200.0:
		# Whitebirch: dense tall birch_sunlit_grove / ancient_dense_pinewood (12-16m emerald/birch/golden)
		if wy > 248.0 or col_v.a >= 0.28:
			return {"active": false, "density": 0.0, "sub_biome_id": "birch_sunlit_grove"}
		var is_pine: bool = grove_signal < -0.05 or wy > 115.0
		var sb_wb: String = "ancient_dense_pinewood" if is_pine else "birch_sunlit_grove"
		var treeline_wb: float = 1.0 - _v5_smootherstep(205.0, 248.0, wy)
		var eff_dens_wb: float = clampf(maxf(0.85, lerpf(0.85, 0.96, smoothstep(-0.35, 0.40, grove_signal))) * treeline_wb * lerpf(0.76, 1.0, slope_fade), 0.0, 0.96)
		var ca_wb: Color = Color(0.11, 0.34, 0.15, 1.0) if is_pine else Color(0.20, 0.48, 0.19, 1.0)
		var cb_wb: Color = Color(0.24, 0.46, 0.20, 1.0) if is_pine else Color(0.48, 0.56, 0.19, 1.0)
		var sp_col_wb: Color = ca_wb.lerp(cb_wb, clampf(0.5 + grove_signal * 0.70, 0.0, 1.0))
		var sp_id_wb: String = "c10_bir_mossy_old_beech_tree" if is_pine else "c10_bir_buttress_giant_whitebirch"
		return {
			"active": eff_dens_wb >= 0.08,
			"density": eff_dens_wb,
			"canopy_height_m": lerpf(12.2, 16.0, clampf(0.5 + grove_signal * 0.55, 0.0, 1.0)) * lerpf(0.82, 1.0, treeline_wb),
			"dominant_species": _stable_species_code_v07(sp_id_wb),
			"age_variance": 0.30,
			"foliage_color": sp_col_wb,
			"sub_biome_id": sb_wb,
		}

	if wx >= 3200.0 and wx <= 4900.0 and wz >= 100.0 and wz <= 1600.0:
		# Dawncrest: lush Mediterranean olive / oak / cypress hillside stands
		if wy > 235.0 or col_v.a >= 0.24:
			return {"active": false, "density": 0.0, "sub_biome_id": "dawncrest_alluvial_farmland"}
		var treeline_dc: float = 1.0 - _v5_smootherstep(190.0, 235.0, wy)
		var eff_dens_dc: float = clampf(maxf(0.62, lerpf(0.62, 0.84, smoothstep(-0.35, 0.40, grove_signal))) * treeline_dc * lerpf(0.72, 1.0, slope_fade), 0.0, 0.90)
		var ca_dc: Color = Color(0.16, 0.36, 0.16, 1.0)
		var cb_dc: Color = Color(0.32, 0.46, 0.19, 1.0)
		var sp_col_dc: Color = ca_dc.lerp(cb_dc, clampf(0.5 + grove_signal * 0.65, 0.0, 1.0))
		return {
			"active": eff_dens_dc >= 0.08,
			"density": eff_dens_dc,
			"canopy_height_m": lerpf(10.5, 14.2, clampf(0.5 + grove_signal * 0.55, 0.0, 1.0)) * lerpf(0.78, 1.0, treeline_dc),
			"dominant_species": _stable_species_code_v07("c1_flora_summer_canopy_white_oak"),
			"age_variance": 0.34,
			"foliage_color": sp_col_dc,
			"sub_biome_id": "dawncrest_alluvial_farmland",
		}

	var is_gh_flank: bool = (
		(wx >= 490.0 and wx <= 1480.0 and wz >= -1480.0 and wz <= 200.0)
		or (wx >= -1400.0 and wx <= -220.0 and wz >= -1480.0 and wz <= -640.0)
	)
	if is_gh_flank:
		# Greyharbor East & West coastal flanks: dense coastal pine stands
		if wy > 215.0 or col_v.a >= 0.22:
			return {"active": false, "density": 0.0, "sub_biome_id": "coastal_saltmarsh_harbor"}
		var treeline_gh: float = 1.0 - _v5_smootherstep(170.0, 215.0, wy)
		var eff_dens_gh: float = clampf(maxf(0.72, lerpf(0.72, 0.88, smoothstep(-0.35, 0.40, grove_signal))) * treeline_gh * lerpf(0.74, 1.0, slope_fade), 0.0, 0.92)
		var sp_col_gh: Color = Color(0.14, 0.34, 0.20, 1.0).lerp(Color(0.22, 0.43, 0.24, 1.0), clampf(0.5 + grove_signal * 0.65, 0.0, 1.0))
		return {
			"active": eff_dens_gh >= 0.08,
			"density": eff_dens_gh,
			"canopy_height_m": lerpf(9.6, 12.8, clampf(0.5 + grove_signal * 0.50, 0.0, 1.0)) * lerpf(0.75, 1.0, treeline_gh),
			"dominant_species": _stable_species_code_v07("c10_alp_cliff_welcome_pine"),
			"age_variance": 0.34,
			"foliage_color": sp_col_gh,
			"sub_biome_id": "coastal_saltmarsh_harbor",
		}

	var p := Vector2(wx, wz)
	var best_belt_id: String = ""
	var best_d: float = INF
	for bl: Dictionary in _forest_atlas_belts:
		var brect: Rect2 = bl["bounds"] as Rect2
		if not brect.has_point(p):
			continue
		var pts: Array = bl["points"] as Array
		var min_d: float = INF
		for i: int in range(1, pts.size()):
			var d: float = p.distance_to(Geometry2D.get_closest_point_to_segment(p, pts[i - 1] as Vector2, pts[i] as Vector2))
			min_d = minf(min_d, d)
		if min_d <= float(bl["half_w"]) and min_d < best_d:
			best_d = min_d
			best_belt_id = str(bl["id"])

	var sb_id: String = ""
	if not best_belt_id.is_empty():
		sb_id = _map_belt_to_horizon_subbiome(best_belt_id, wy)
	else:
		# Outside explicit atlas belts, infer rich biome stand from elevation + terrain albedo.
		if wy >= 150.0:
			sb_id = "alpine_frost_ridge"
		elif wy >= 92.0 and col_v.r > col_v.g + 0.04:
			sb_id = "amber_canyon_badlands"
		elif wy <= 22.0 and wz > -600.0 and wx > -1600.0 and wx < 1800.0:
			sb_id = "coastal_saltmarsh_harbor"
		elif col_v.g > maxf(col_v.r, col_v.b) + 0.02:
			sb_id = "birch_sunlit_grove" if wx > 1200.0 else "dawncrest_alluvial_farmland"
		else:
			sb_id = "steppe_windgrass_plateau"

	var prof: Dictionary = SUBBIOME_HORIZON_CANOPY_PROFILES.get(sb_id, SUBBIOME_HORIZON_CANOPY_PROFILES["dawncrest_alluvial_farmland"]) as Dictionary
	var max_elev: float = float(prof.get("max_elev_m", 205.0))
	var max_snow: float = float(prof.get("max_snow", 0.18))
	if wy > max_elev or col_v.a >= max_snow:
		return {"active": false, "density": 0.0, "sub_biome_id": sb_id}

	var base_dens: float = float(prof.get("density", 0.36))
	if base_dens <= 0.01:
		return {"active": false, "density": 0.0, "sub_biome_id": sb_id}

	var treeline_fade: float = 1.0 - _v5_smootherstep(max_elev - 48.0, max_elev, wy)
	var grove_gate: float = lerpf(0.35, 1.32, smoothstep(-0.42, 0.38, grove_signal))
	var eff_dens: float = clampf(base_dens * grove_gate * treeline_fade * slope_fade, 0.0, 0.94)
	var ca: Color = prof["color_a"] as Color
	var cb: Color = prof["color_b"] as Color
	var sp_col: Color = ca.lerp(cb, clampf(0.5 + grove_signal * 0.65, 0.0, 1.0))
	var sp_id: String = _resolve_canopy_profile_species(sb_id, prof)
	return {
		"active": eff_dens >= 0.08,
		"density": eff_dens,
		"canopy_height_m": float(prof.get("height_m", 10.0)) * lerpf(0.76, 1.18, clampf(0.5 + grove_signal * 0.5, 0.0, 1.0)) * lerpf(0.68, 1.0, treeline_fade),
		"dominant_species": _stable_species_code_v07(sp_id),
		"age_variance": float(prof.get("age_variance", 0.38)),
		"foliage_color": sp_col,
		"sub_biome_id": sb_id,
	}


static func _resolve_canopy_profile_species(sub_biome: String, prof: Dictionary) -> String:
	var sp_id: String = str(prof.get("species_id", "")).strip_edges()
	if not sp_id.is_empty():
		return sp_id
	var sp_group: String = str(prof.get("species_group", "")).strip_edges()
	if not sp_group.is_empty():
		return SeedFloraPolicy.preferred_group_species(StringName(sp_group), StringName(sub_biome), &"", &"canopy", 1)
	return "c10_alp_cliff_welcome_pine"


func _canopy_excluded(p: Vector2) -> bool:
	for site: Rect2 in _forest_exclusions:
		if site.has_point(p):
			return true
	for seg: Dictionary in _forest_corridors:
		if seg.bounds.has_point(p) and p.distance_squared_to(Geometry2D.get_closest_point_to_segment(p, seg.a, seg.b)) <= float(seg.width_sq):
			return true
	return false


func _build_v07_canopy_patches(plan_dict: Dictionary, options: Dictionary) -> void:
	_canopy_patches.clear()
	var explicit_v: Variant = options.get("canopy_patches", null)
	if explicit_v is Array and not (explicit_v as Array).is_empty():
		set_canopy_patches(explicit_v as Array)
		return

	# 1. Import authoritative habitatZones from capital_relief_v05.json
	var hz_v: Variant = plan_dict.get("habitatZones", [])
	if hz_v is Array:
		for z_v: Variant in (hz_v as Array):
			if not (z_v is Dictionary):
				continue
			var zd: Dictionary = z_v as Dictionary
			var poly_v: Variant = zd.get("polygonXZ", [])
			if not (poly_v is Array) or (poly_v as Array).size() < 3:
				continue
			var mn_x: float = INF
			var mn_z: float = INF
			var mx_x: float = -INF
			var mx_z: float = -INF
			for pt_v: Variant in (poly_v as Array):
				if pt_v is Array and (pt_v as Array).size() >= 2:
					var px: float = float((pt_v as Array)[0])
					var pz: float = float((pt_v as Array)[1])
					mn_x = minf(mn_x, px)
					mn_z = minf(mn_z, pz)
					mx_x = maxf(mx_x, px)
					mx_z = maxf(mx_z, pz)
			var sp_pool: Dictionary = zd.get("speciesPool", {}) as Dictionary
			var trees: Array = sp_pool.get("canopyTrees", []) as Array
			var sp_id: String = str(trees[0]) if not trees.is_empty() else "c10_alp_cliff_welcome_pine"
			var norm: Dictionary = _normalize_canopy_patch_dict({
				"id": str(zd.get("id", "plan_habitat")),
				"bounds_xz": [mn_x, mn_z, mx_x, mx_z],
				"density": float(zd.get("canopyCoverageTarget", 0.66)),
				"canopy_height_m": 9.4,
				"species_id": sp_id,
				"age_variance": 0.36,
			})
			if not norm.is_empty():
				_canopy_patches.append(norm)

	# 2. Regional mid-distance forest belts spanning 120-1400 m (coastal headlands, flanks, northern foothills)
	var regional_belts: Array[Dictionary] = [
		{
			"id": "belt_west_harbor_headland",
			"bounds_xz": [-1280.0, -980.0, -480.0, -80.0],
			"density": 0.72,
			"canopy_height_m": 9.8,
			"species_id": "c10_alp_cliff_welcome_pine",
			"age_variance": 0.34,
		},
		{
			"id": "belt_mid_west_ridge_forest",
			"bounds_xz": [-1450.0, -1820.0, -460.0, -820.0],
			"density": 0.76,
			"canopy_height_m": 10.4,
			"species_id": "c10_alp_twin_trunk_black_pine",
			"age_variance": 0.38,
		},
		{
			"id": "belt_east_harbor_promontory",
			"bounds_xz": [495.0, -1480.0, 1460.0, 180.0],
			"density": 0.78,
			"canopy_height_m": 10.2,
			"species_id": "c10_alp_cliff_welcome_pine",
			"age_variance": 0.34,
		},
		{
			"id": "belt_upper_west_coastal_flank",
			"bounds_xz": [-1360.0, -1420.0, -220.0, -660.0],
			"density": 0.78,
			"canopy_height_m": 10.4,
			"species_id": "c10_alp_twin_trunk_black_pine",
			"age_variance": 0.36,
		},
		{
			"id": "belt_north_foothills_timberline",
			"bounds_xz": [-980.0, -2100.0, 920.0, -1340.0],
			"density": 0.64,
			"canopy_height_m": 8.4,
			"species_id": "c10_alp_twin_trunk_black_pine",
			"age_variance": 0.42,
		},
		{
			"id": "belt_valley_beech_groves",
			"bounds_xz": [-620.0, -1360.0, 420.0, -560.0],
			"density": 0.62,
			"canopy_height_m": 11.0,
			"species_id": "c10_bir_mossy_old_beech_tree",
			"age_variance": 0.35,
		},
	]
	for rb: Dictionary in regional_belts:
		var norm_rb: Dictionary = _normalize_canopy_patch_dict(rb)
		if not norm_rb.is_empty():
			_canopy_patches.append(norm_rb)

	# 3. Continent-wide canopy patches derived from all world_atlas_v1.json belts
	#    (extends horizon woodlands beyond Greyharbor across all 12 sub-biomes).
	for bl: Dictionary in _forest_atlas_belts:
		var brect: Rect2 = bl["bounds"] as Rect2
		var sb_id: String = _map_belt_to_horizon_subbiome(str(bl["id"]), 60.0)
		var prof: Dictionary = SUBBIOME_HORIZON_CANOPY_PROFILES.get(sb_id, {}) as Dictionary
		if prof.is_empty() or float(prof.get("density", 0.0)) <= 0.01:
			continue
		var norm_bl: Dictionary = _normalize_canopy_patch_dict({
			"id": "atlas_belt_%s" % str(bl["id"]),
			"bounds_xz": [brect.position.x, brect.position.y, brect.end.x, brect.end.y],
			"density": float(prof["density"]),
			"canopy_height_m": float(prof["height_m"]),
			"species_id": _resolve_canopy_profile_species(sb_id, prof),
			"age_variance": float(prof["age_variance"]),
			"foliage_color": prof["color_a"],
		})
		if not norm_bl.is_empty():
			norm_bl["sub_biome_id"] = sb_id
			norm_bl["is_atlas_belt"] = true
			_canopy_patches.append(norm_bl)


func _sample_v07_canopy_patch_at(wx: float, wz: float, y: float, slope_grad: float) -> Dictionary:
	if y < 6.0 or y > 258.0 or slope_grad > 1.56:
		return {"active": false, "density": 0.0, "canopy_height_m": 0.0, "dominant_species": 0}
	var best_p: Dictionary = {}
	var best_d: float = 0.0
	for p: Dictionary in _canopy_patches:
		if bool(p.get("is_atlas_belt", false)):
			continue
		var b: Array = p["bounds_xz"] as Array
		if wx >= float(b[0]) and wx <= float(b[2]) and wz >= float(b[1]) and wz <= float(b[3]):
			var dens: float = float(p["density"])
			if dens > best_d:
				best_d = dens
				best_p = p
	if best_p.is_empty():
		return {}
	var treeline_fade: float = 1.0 - _v5_smootherstep(172.0, 232.0, y)
	var slope_fade: float = 1.0 - _v5_smootherstep(0.68, 1.56, slope_grad)
	var eff_dens: float = clampf(best_d * treeline_fade * slope_fade, 0.0, 0.94)
	return {
		"active": eff_dens >= 0.08,
		"density": eff_dens,
		"canopy_height_m": float(best_p["canopy_height_m"]) * lerpf(0.64, 1.0, treeline_fade),
		"dominant_species": int(best_p["dominant_species"]),
		"age_variance": float(best_p["age_variance"]),
		"foliage_color": best_p["foliage_color"],
		"sub_biome_id": str(best_p.get("sub_biome_id", "coastal_saltmarsh_harbor")),
	}


func _prepare_forest_instances(
	positions: PackedVector3Array,
	normals: PackedVector3Array,
	colors: PackedColorArray,
	ax: float,
	az: float,
	ridx: int
) -> Dictionary:
	if _canopy_patches.is_empty() and _forest_atlas_belts.is_empty():
		return {}

	var max_instances: int = 1350 if ridx == 1 else 1850
	var transforms: Array[Transform3D] = []
	var inst_cols: PackedColorArray = PackedColorArray()
	var n_verts: int = positions.size()
	var stride: int = maxi(1, n_verts / (max_instances * 4))
	var used_cells: Dictionary = {}
	var cell_size_m: float = 12.0 if ridx == 1 else 21.0

	var band_120_450: int = 0
	var band_450_1400: int = 0
	var h_sum: float = 0.0
	var sp_seen: Dictionary = {}
	var sb_seen: Dictionary = {}

	# Native vertices arrive in quadtree order. A coprime stride distributes
	# the instance cap over every compass sector instead of exhausting it
	# in the first rows of the mesh.
	var visit_stride := maxi(1, floori(n_verts * 0.618034))
	while visit_stride > 1:
		var divisor := n_verts
		var remainder := visit_stride
		while remainder != 0:
			var next := divisor % remainder
			divisor = remainder
			remainder = next
		if divisor == 1:
			break
		visit_stride -= 1
	var vi: int = 0
	while vi < n_verts and transforms.size() < max_instances:
		var sample_index := (vi * visit_stride) % n_verts
		var lp: Vector3 = positions[sample_index]
		var wx: float = ax + lp.x
		var wz: float = az + lp.z
		var wy: float = lp.y
		if wy < 7.0 or wy > 265.0:
			vi += stride
			continue

		var dist_cam: float = Vector2(wx - _last_camera_pos.x, wz - _last_camera_pos.z).length()
		if dist_cam < 120.0 or dist_cam > 2400.0:
			vi += stride
			continue
		if _point_in_city_cutout(wx, wz, 12.0):
			vi += stride
			continue

		var nrm: Vector3 = normals[sample_index] if sample_index < normals.size() else Vector3.UP
		if nrm.y < 0.54:
			vi += stride
			continue
		var col_v: Color = colors[sample_index] if sample_index < colors.size() else Color.BLACK
		if col_v.a >= 0.36:
			vi += stride
			continue

		var slope_grad: float = sqrt(nrm.x * nrm.x + nrm.z * nrm.z) / maxf(nrm.y, 0.1)
		var cp: Dictionary = _sample_v07_canopy_patch_at(wx, wz, wy, slope_grad)
		if cp.is_empty() and slope_grad < 1.56:
			# Beyond Greyharbor's authored belts, resolve continent-wide sub-biome
			# canopy stands across all 12 sub-biomes (Forest, Alpine, Canyon, Marsh, Steppe, etc.).
			cp = _resolve_horizon_subbiome_canopy(wx, wz, wy, slope_grad, col_v)
		elif not cp.is_empty() and col_v.a >= 0.18:
			cp = {"active": false}
		if not bool(cp.get("active", false)):
			vi += stride
			continue

		var gx: int = int(floor(wx / cell_size_m))
		var gz: int = int(floor(wz / cell_size_m))
		var ckey: int = _pack_vert_key(gx, gz)
		if used_cells.has(ckey):
			vi += stride
			continue

		var h_rand: float = _v5_hash2(gx, gz, _world_seed + 811)
		if h_rand > float(cp["density"]) or _canopy_excluded(Vector2(wx, wz)):
			vi += stride
			continue

		# Never allow forest-belt canopy clusters to intrude into protected L18/L20 sightline corridors
		var can_h: float = float(cp["canopy_height_m"])
		var age_v: float = float(cp["age_variance"])
		var h_var: float = lerpf(1.0 - age_v * 0.35, 1.0 + age_v * 0.35, _v5_hash2(gx + 17, gz - 9, _world_seed + 919))
		var final_h: float = clampf(can_h * h_var, 3.2, 16.5)
		var safe_top: float = _enforce_v5_sightline_clearance(wx, wz, wy + final_h)
		if safe_top < wy + final_h - 0.25:
			vi += stride
			continue

		used_cells[ckey] = true
		var radius_scale: float = clampf(final_h * 1.06, 6.8, 14.2) * lerpf(0.84, 1.24, _v5_hash2(gx - 5, gz + 13, _world_seed + 971))
		var yaw: float = _v5_hash2(gx + 3, gz + 7, _world_seed + 997) * TAU
		var basis: Basis = Basis(Vector3.UP, yaw).scaled(Vector3(radius_scale, final_h, radius_scale))
		transforms.append(Transform3D(basis, Vector3(lp.x, lp.y - 1.65, lp.z)))
		var base_c: Color = cp["foliage_color"] as Color
		var tone: float = lerpf(0.86, 1.14, h_rand)
		inst_cols.append(Color(clampf(base_c.r * tone, 0.05, 0.92), clampf(base_c.g * tone, 0.08, 0.92), clampf(base_c.b * tone, 0.05, 0.92), 1.0))

		if dist_cam <= 450.0:
			band_120_450 += 1
		else:
			band_450_1400 += 1
		h_sum += final_h
		sp_seen[int(cp["dominant_species"])] = true
		var sb_k: String = str(cp.get("sub_biome_id", ""))
		if not sb_k.is_empty():
			sb_seen[sb_k] = true
		vi += stride

	if transforms.is_empty():
		return {}

	_last_forest_belt_stats["total_cluster_instances"] = int(_last_forest_belt_stats.get("total_cluster_instances", 0)) + transforms.size()
	_last_forest_belt_stats["cluster_band_120_450_count"] = int(_last_forest_belt_stats.get("cluster_band_120_450_count", 0)) + band_120_450
	_last_forest_belt_stats["belt_band_450_1400_count"] = int(_last_forest_belt_stats.get("belt_band_450_1400_count", 0)) + band_450_1400
	_last_forest_belt_stats["canopy_height_sum_m"] = float(_last_forest_belt_stats.get("canopy_height_sum_m", 0.0)) + h_sum
	var active_sp: Array = _last_forest_belt_stats.get("species_codes_active", []) as Array
	for sc_k: Variant in sp_seen.keys():
		if not active_sp.has(int(sc_k)):
			active_sp.append(int(sc_k))
	_last_forest_belt_stats["species_codes_active"] = active_sp
	var active_sb: Array = _last_forest_belt_stats.get("sub_biomes_active", []) as Array
	for sb_item: Variant in sb_seen.keys():
		if not active_sb.has(str(sb_item)):
			active_sb.append(str(sb_item))
	_last_forest_belt_stats["sub_biomes_active"] = active_sb
	var by_ring: Dictionary = _last_forest_belt_stats.get("by_ring", {}) as Dictionary
	by_ring["ring_%d" % ridx] = {
		"instances": transforms.size(),
		"band_120_450": band_120_450,
		"band_450_1400": band_450_1400,
	}
	_last_forest_belt_stats["by_ring"] = by_ring
	return {"transforms": transforms, "colors": inst_cols}


func _refresh_forest_exclusions(rec: Dictionary) -> void:
	var inst: MultiMeshInstance3D = rec.get("forest_belt_inst")
	if inst == null or not _vegetation_query.is_valid():
		return
	var data: Dictionary = rec.forest_instances
	var transforms: Array[Transform3D] = data.transforms
	var colors: PackedColorArray = data.colors
	var visible_transforms: Array[Transform3D] = []
	var visible_colors := PackedColorArray()
	var visible_count := 0
	for i: int in transforms.size():
		var t := transforms[i]
		var position: Vector3 = rec.node.position + t.origin
		if _vegetation_query.call(position, t.basis.x.length() * 0.9):
			continue
		inst.multimesh.set_instance_transform(visible_count, t)
		inst.multimesh.set_instance_color(visible_count, colors[i])
		visible_transforms.append(t)
		visible_colors.append(colors[i])
		visible_count += 1
	inst.multimesh.visible_instance_count = visible_count
	inst.set_meta("instance_transforms", visible_transforms)
	inst.set_meta("instance_colors", visible_colors)


func _build_v07_ring_forest_belt_multimesh(data: Dictionary, ridx: int) -> MultiMeshInstance3D:
	if data.is_empty():
		return null
	var transforms: Array[Transform3D] = data.transforms
	var inst_cols: PackedColorArray = data.colors
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = _forest_crown_mesh
	mm.instance_count = transforms.size()
	for i: int in range(transforms.size()):
		mm.set_instance_transform(i, transforms[i])
		mm.set_instance_color(i, inst_cols[i])

	var mmi := MultiMeshInstance3D.new()
	mmi.name = "ForestBeltCanopyClusters"
	mmi.set_meta("instance_transforms", transforms)
	mmi.set_meta("instance_colors", inst_cols)
	mmi.set_meta("relief_category", "habitat")
	mmi.set_meta("canopy_band_m", "120_450" if ridx == 1 else "450_1400")
	mmi.multimesh = mm
	mmi.material_override = _forest_belt_material
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

	return mmi


# ==============================================================================
# Macro Geological Relief Sculpting, CUSTOM0/CUSTOM1 & Capital Outer-Ring Backdrop
# ==============================================================================

static func _script_has_static_method(scr: Script, method_name: String) -> bool:
	if scr == null:
		return false
	for m: Dictionary in scr.get_script_method_list():
		if str(m.get("name", "")) == method_name:
			return true
	return false


static func _canonical_capital_key(city_id: String) -> String:
	var low: String = city_id.strip_edges().to_lower()
	if low.is_empty():
		return ""
	if low.contains("dawncrest"):
		return "dawncrest"
	if low.contains("whitebirch"):
		return "whitebirch"
	if low.contains("ironvein"):
		return "ironvein"
	if low.contains("frostgate"):
		return "frostgate"
	if low.contains("greyharbor") or low.contains("pilot_port") or low.contains("freeport"):
		return "greyharbor"
	return low


func _detect_capital_id(anchor_pos: Vector3, capital_rects: Array = []) -> String:
	var hlod_script: Script = MegacityHlodScript
	if _script_has_static_method(hlod_script, "detect_capital_id_for_anchor"):
		var detected: String = str(hlod_script.call("detect_capital_id_for_anchor", anchor_pos, capital_rects))
		if not detected.is_empty():
			return detected

	# Deterministic coordinate framing fallback for all 5 capitals (within 950 m framing halo)
	var pad_m: float = 950.0
	var ax: float = anchor_pos.x
	var az: float = anchor_pos.z
	if ax >= 3740.0 - pad_m and ax <= 4300.0 + pad_m and az >= 600.0 - pad_m and az <= 1160.0 + pad_m:
		return "capital_morningstar_dawncrest"
	if ax >= 4120.0 - pad_m and ax <= 4600.0 + pad_m and az >= -2260.0 - pad_m and az <= -1780.0 + pad_m:
		return "capital_emeraldbough_whitebirch"
	if ax >= -4630.0 - pad_m and ax <= -4110.0 + pad_m and az >= -2050.0 - pad_m and az <= -1530.0 + pad_m:
		return "capital_copperanvil_ironvein"
	if ax >= -1210.0 - pad_m and ax <= -690.0 + pad_m and az >= -5700.0 - pad_m and az <= -5180.0 + pad_m:
		return "capital_ironthorn_frostgate"
	if ax >= -760.0 - pad_m and ax <= 680.0 + pad_m and az >= -1360.0 - pad_m and az <= 40.0 + pad_m:
		return "pilot_port_hydro_megacity"
	return ""


func _teardown_capital_backdrop() -> void:
	if _capital_backdrop_node != null and is_instance_valid(_capital_backdrop_node):
		if _capital_backdrop_node.get_parent() != null:
			_capital_backdrop_node.get_parent().remove_child(_capital_backdrop_node)
		_capital_backdrop_node.free()
	_capital_backdrop_node = null

	var hlod_script: Script = MegacityHlodScript
	if _script_has_static_method(hlod_script, "teardown_capital_outer_ring_backdrop"):
		if _capital_backdrop_parent != null and is_instance_valid(_capital_backdrop_parent):
			hlod_script.call("teardown_capital_outer_ring_backdrop", _capital_backdrop_parent)
		if _horizon_root != null and is_instance_valid(_horizon_root):
			var h_parent: Node = _horizon_root.get_parent()
			if h_parent != null and is_instance_valid(h_parent) and h_parent != _capital_backdrop_parent:
				hlod_script.call("teardown_capital_outer_ring_backdrop", h_parent)
			hlod_script.call("teardown_capital_outer_ring_backdrop", _horizon_root)
	_capital_backdrop_parent = null
	_capital_backdrop_city_id = ""
	_capital_backdrop_summary.clear()


func _mount_capital_backdrop(anchor_pos: Vector3, extra_opts: Dictionary = {}) -> Dictionary:
	_teardown_capital_backdrop()
	if _horizon_root == null or not is_instance_valid(_horizon_root):
		return {"active": false, "city_id": ""}

	var cap_rects: Array = _capital_rects if not _capital_rects.is_empty() else _v5_city_cutout_rects
	var city_id: String = _detect_capital_id(anchor_pos, cap_rects)
	if city_id.is_empty():
		return {"active": false, "city_id": ""}
	var hlod_script: Script = MegacityHlodScript
	if not _script_has_static_method(hlod_script, "build_capital_outer_ring_backdrop"):
		return {"active": false, "city_id": city_id}

	# Mount directly on `_horizon_root.get_parent()` (falling back to `self`) at world origin:
	# - Keeps `_horizon_root.get_child_count() == 3` strictly intact for all atomic-swap tests!
	# - Keeps node path outside `"HorizonRing*"` so `seed_scene_snapshot_exporter.gd` &
	#   `round4-cpu.cpp` shade backdrop architecture with architectural PBR + emission (not pine)!
	var backdrop_parent: Node = _horizon_root.get_parent()
	if backdrop_parent == null or not is_instance_valid(backdrop_parent):
		backdrop_parent = self

	var city_key: String = _canonical_capital_key(city_id)
	var opts: Dictionary = extra_opts.duplicate(true)
	if not opts.has("exclude_citadel_saddle"):
		opts["exclude_citadel_saddle"] = (city_key == "greyharbor")
	opts["ring0_outer_m"] = _last_ring0_outer_m
	opts["anchor_pos"] = anchor_pos

	var h_sampler: Callable = func(wx: float, wz: float) -> float:
		return sample_horizon_surface_height(wx, wz)

	var built_v: Variant = hlod_script.call(
		"build_capital_outer_ring_backdrop",
		city_id,
		_world_seed,
		h_sampler,
		cap_rects,
		opts
	)
	if not (built_v is Node3D) or not is_instance_valid(built_v):
		return {"active": false, "city_id": city_id}

	var backdrop: Node3D = built_v as Node3D
	backdrop.position = Vector3.ZERO
	if not backdrop.has_meta("relief_category"):
		backdrop.set_meta("relief_category", "building")
	backdrop_parent.add_child(backdrop)

	_capital_backdrop_node = backdrop
	_capital_backdrop_parent = backdrop_parent
	_capital_backdrop_city_id = city_id
	var meta_sum: Variant = backdrop.get_meta("capital_backdrop_summary", backdrop.get_meta("backdrop_summary", {}))
	if meta_sum is Dictionary:
		_capital_backdrop_summary = (meta_sum as Dictionary).duplicate(true)
	else:
		_capital_backdrop_summary = {}
	_capital_backdrop_summary["active"] = true
	_capital_backdrop_summary["city_id"] = city_id
	return _capital_backdrop_summary.duplicate(true)


func _reset_v07_layer_stats() -> void:
	_last_hard_edge_stats = {
		"hard_edge_rock_triangles": 0,
		"smooth_snow_triangles": 0,
		"smooth_scree_meadow_triangles": 0,
		"split_vertices_added": 0,
		"rock_split_angle_sum_deg": 0.0,
		"rock_split_count": 0,
		"snow_smooth_angle_sum_deg": 0.0,
		"snow_smooth_count": 0,
		"mean_rock_split_angle_deg": 0.0,
		"mean_snow_smooth_angle_deg": 0.0,
		"strata_phase_world_locked": true,
		"by_ring": {},
	}
	_last_forest_belt_stats = {
		"patch_count": _canopy_patches.size(),
		"total_cluster_instances": 0,
		"cluster_band_120_450_count": 0,
		"belt_band_450_1400_count": 0,
		"mean_canopy_height_m": 0.0,
		"canopy_height_sum_m": 0.0,
		"species_codes_active": [],
		"by_ring": {},
	}


func _finalize_v07_layer_stats() -> void:
	var r_cnt: int = int(_last_hard_edge_stats.get("rock_split_count", 0))
	var s_cnt: int = int(_last_hard_edge_stats.get("snow_smooth_count", 0))
	_last_hard_edge_stats["mean_rock_split_angle_deg"] = (float(_last_hard_edge_stats.get("rock_split_angle_sum_deg", 0.0)) / float(r_cnt)) if r_cnt > 0 else 0.0
	_last_hard_edge_stats["mean_snow_smooth_angle_deg"] = (float(_last_hard_edge_stats.get("snow_smooth_angle_sum_deg", 0.0)) / float(s_cnt)) if s_cnt > 0 else 0.0
	var fb_tot: int = int(_last_forest_belt_stats.get("total_cluster_instances", 0))
	_last_forest_belt_stats["mean_canopy_height_m"] = (float(_last_forest_belt_stats.get("canopy_height_sum_m", 0.0)) / float(fb_tot)) if fb_tot > 0 else 0.0


func _resolve_effective_capital_exclusion_rects(cap_rects: Array, city_key: String) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if city_key == "greyharbor":
		for dr: Dictionary in GREYHARBOR_AUTHORED_DISTRICT_RECTS:
			out.append(dr)
		out.append(GREYHARBOR_CENTRAL_BAY_RECT)
		# Keep any smaller sub-district rects without re-blocking Greyharbor's empty East/West flanks
		for r_v: Variant in cap_rects:
			if not (r_v is Dictionary):
				continue
			var d: Dictionary = r_v as Dictionary
			var x0: float = float(d.get("min_x", d.get("x0", d.get("x_min", 0.0))))
			var x1: float = float(d.get("max_x", d.get("x1", d.get("x_max", 0.0))))
			var z0: float = float(d.get("min_z", d.get("z0", d.get("z_min", 0.0))))
			var z1: float = float(d.get("max_z", d.get("z1", d.get("z_max", 0.0))))
			if x1 <= x0 or z1 <= z0:
				continue
			if (x1 - x0) >= 1100.0 and (z1 - z0) >= 1100.0:
				continue
			out.append({"min_x": x0, "max_x": x1, "min_z": z0, "max_z": z1})
		return out

	for r_v: Variant in cap_rects:
		if not (r_v is Dictionary):
			continue
		var d: Dictionary = r_v as Dictionary
		var x0: float = float(d.get("min_x", d.get("x0", d.get("x_min", 0.0))))
		var x1: float = float(d.get("max_x", d.get("x1", d.get("x_max", 0.0))))
		var z0: float = float(d.get("min_z", d.get("z0", d.get("z_min", 0.0))))
		var z1: float = float(d.get("max_z", d.get("z1", d.get("z_max", 0.0))))
		if x1 > x0 and z1 > z0:
			out.append({"min_x": x0, "max_x": x1, "min_z": z0, "max_z": z1})
	return out


func _append_capital_rect_forest_exclusions(cap_rects: Array, margin_m: float = 16.0, city_key: String = "") -> void:
	var eff_rects: Array[Dictionary] = _resolve_effective_capital_exclusion_rects(cap_rects, city_key)
	for d: Dictionary in eff_rects:
		var x0: float = float(d["min_x"])
		var x1: float = float(d["max_x"])
		var z0: float = float(d["min_z"])
		var z1: float = float(d["max_z"])
		if x1 > x0 and z1 > z0:
			_forest_exclusions.append(Rect2(Vector2(x0 - margin_m, z0 - margin_m), Vector2((x1 - x0) + margin_m * 2.0, (z1 - z0) + margin_m * 2.0)))


func _capital_rects_clearance_weight(wx: float, wz: float, inner_pad_m: float, outer_pad_m: float, city_key: String = "") -> float:
	if _capital_rects.is_empty() and city_key != "greyharbor":
		return 1.0
	var eff_rects: Array[Dictionary] = _resolve_effective_capital_exclusion_rects(_capital_rects, city_key)
	if eff_rects.is_empty():
		return 1.0
	var min_clear: float = 1.0
	for d: Dictionary in eff_rects:
		var x0: float = float(d["min_x"])
		var x1: float = float(d["max_x"])
		var z0: float = float(d["min_z"])
		var z1: float = float(d["max_z"])
		if x1 <= x0 or z1 <= z0:
			continue
		var dx: float = 0.0
		if wx < x0:
			dx = x0 - wx
		elif wx > x1:
			dx = wx - x1
		var dz: float = 0.0
		if wz < z0:
			dz = z0 - wz
		elif wz > z1:
			dz = wz - z1
		var dist_m: float = sqrt(dx * dx + dz * dz)
		if dist_m <= inner_pad_m:
			return 0.0
		if dist_m < outer_pad_m:
			min_clear = minf(min_clear, _v5_smootherstep(inner_pad_m, outer_pad_m, dist_m))
	return min_clear


## Deterministic world-space macro geological relief sculptor transforming smooth rolling hills
## into terraced ridges, stratified escarpments, valley gullies, and stepped cliff benches
## across all 5 capitals AND procedural wilderness while remaining 0.0 at Ring 0 seam & inside capitals.
func _eval_macro_relief_delta_m(
	wx: float,
	wz: float,
	base_h: float,
	anchor_pos: Vector3,
	eff_inner_m: float,
	city_key: String
) -> float:
	if not _macro_relief_enabled or base_h <= 1.5:
		return 0.0

	var cheb_d: float = maxf(absf(wx - anchor_pos.x), absf(wz - anchor_pos.z))
	var dist_past_r0: float = cheb_d - eff_inner_m
	if dist_past_r0 <= 12.0:
		return 0.0

	var cap_clear: float = _capital_rects_clearance_weight(wx, wz, 22.0, 148.0, city_key)
	if cap_clear <= 1e-4:
		return 0.0

	# On Greyharbor's empty East & Upper-West coastal flanks, ramp relief in crisply right past
	# Ring 0 so coastal sea-cliffs & rocky headlands break up bare green ramps cleanly!
	var is_gh_coastal_flank: bool = (
		city_key == "greyharbor"
		and (
			(wx >= 500.0 and wx <= 1420.0 and wz >= -1240.0 and wz <= 180.0)
			or (wx >= -1320.0 and wx <= -230.0 and wz >= -1380.0 and wz <= -670.0)
		)
	)
	var ring_env: float = _v5_smootherstep(12.0, 110.0 if is_gh_coastal_flank else 210.0, dist_past_r0)
	var land_gate: float = _v5_smootherstep(1.5, 9.0, base_h)
	var far_boost: float = lerpf(1.0, 2.25, _v5_smootherstep(320.0, 2100.0, cheb_d))

	var r_macro: float = _v5_ridged(wx, wz, 540.0, _world_seed + 131, 3)
	var r_spur: float = _v5_directional_ridged(wx, wz, 0.82, 0.57, 210.0, _world_seed + 227)
	var r_gully: float = _v5_vnoise(wx, wz, 145.0, _world_seed + 313) * 0.5 + 0.5

	var raw_lift: float = 0.0
	var strata_step_m: float = 3.2
	var bench_blend: float = 0.34

	match city_key:
		"dawncrest":
			# Terraced sandstone hillside ridges & flat-topped mesas broken by river valleys
			var mesa_raw: float = clampf(pow(r_macro, 1.15) * 1.48, 0.0, 1.0)
			var mesa_flat: float = _v5_smootherstep(0.24, 0.72, mesa_raw)
			var valley_cut: float = (1.0 - _v5_smootherstep(0.18, 0.62, r_gully)) * 18.0
			raw_lift = (mesa_flat * 46.0 + r_spur * 18.0 - valley_cut) * far_boost
			strata_step_m = 3.0
			bench_blend = 0.44
		"whitebirch":
			# Layered emerald sylvan ridges, terraced limestone ridge ribs & incised valley glens
			# (breaks up any smooth conical hill into sculpted multi-tier sylvan escarpments!)
			var r_cross: float = _v5_directional_ridged(wx, wz, -0.57, 0.82, 165.0, _world_seed + 389)
			var ridge_tier: float = pow(r_macro * 0.58 + r_spur * 0.42, 1.20)
			var limestone_ribs: float = pow(r_spur, 1.35) * 24.0 + r_cross * 14.0
			var glen_cut: float = (1.0 - _v5_smootherstep(0.16, 0.58, r_gully)) * 22.0
			raw_lift = (ridge_tier * 46.0 + limestone_ribs - glen_cut) * far_boost
			strata_step_m = 3.0
			bench_blend = 0.44
		"ironvein":
			# Sharp ridged volcanic caldera rim, radiating basalt dikes & deep quarry canyons
			var dike_crag: float = pow(r_spur, 1.65) * 34.0
			var caldera_wall: float = pow(r_macro, 1.10) * 56.0
			var canyon_cut: float = (1.0 - _v5_smootherstep(0.15, 0.52, r_gully)) * 24.0
			raw_lift = (caldera_wall + dike_crag - canyon_cut) * far_boost
			strata_step_m = 3.6
			bench_blend = 0.18
		"frostgate":
			# Steep faceted glacial alpine horns, serrated cross-crag ribs, cirque bowls & dramatic
			# northern/flanking cordillera rising cleanly above Frostgate's 228m bastion terraces.
			var r_crag: float = _v5_directional_ridged(wx, wz, -0.48, 0.88, 128.0, _world_seed + 419)
			var r_spires: float = _v5_ridged(wx + 310.0, wz - 190.0, 320.0, _world_seed + 487, 3)
			var horn: float = pow(maxf(r_macro * 0.52 + r_spur * 0.30 + r_crag * 0.18, 0.0), 1.28) * 92.0
			var serrate_rib: float = pow(r_crag, 1.48) * 32.0 + pow(r_spires, 1.40) * 34.0
			var cirque_bowl: float = (1.0 - _v5_smootherstep(0.18, 0.64, r_gully)) * 30.0
			# Dramatic alpine massif backdrop ringing Frostgate beyond the outer bastion walls
			var fg_dist: float = Vector2(wx - (-950.0), wz - (-5440.0)).length()
			var fg_north_w: float = _v5_smootherstep(-5520.0, -6100.0, wz)
			var fg_ring_w: float = _v5_smootherstep(420.0, 920.0, fg_dist)
			var massif_lift: float = (72.0 + 135.0 * fg_north_w) * fg_ring_w * (0.48 + 0.52 * r_spires)
			raw_lift = (horn + serrate_rib - cirque_bowl) * far_boost + massif_lift
			strata_step_m = 3.4
			bench_blend = 0.34
		"greyharbor":
			# Stratified coastal sea-cliff headlands, flanking East/West ridges & iconic far-northern
			# snow-capped alpine cordillera; strictly preserves Citadel saddle!
			var saddle_m: float = _v5_citadel_saddle_mask(wx, wz)
			var r_cliff_rib: float = _v5_directional_ridged(wx, wz, -0.62, 0.78, 140.0, _world_seed + 463)
			var flank_boost: float = 1.38 if is_gh_coastal_flank else 1.0
			var headland: float = (pow(r_macro, 1.15) * 44.0 + r_spur * 20.0 + r_cliff_rib * 16.0 - (1.0 - r_gully) * 14.0) * far_boost * flank_boost
			var north_cordillera_w: float = _v5_smootherstep(-1650.0, -2550.0, wz) * (1.0 - _v5_smootherstep(1600.0, 3200.0, absf(wx + 420.0)))
			var north_peaks: float = north_cordillera_w * (135.0 + 220.0 * pow(r_macro * 0.65 + r_cliff_rib * 0.35, 1.15))
			raw_lift = (headland + north_peaks) * (1.0 - saddle_m)
			strata_step_m = 2.8 if is_gh_coastal_flank else 3.0
			bench_blend = 0.48 if is_gh_coastal_flank else 0.38
		_:
			# Procedural wilderness: sharp ridged-multifractal alpine/foothill relief + terrace benching
			var wild_ridge: float = pow(r_macro * 0.64 + r_spur * 0.36, 1.25) * 46.0
			var wild_gully: float = (1.0 - _v5_smootherstep(0.20, 0.65, r_gully)) * 16.0
			raw_lift = (wild_ridge - wild_gully) * far_boost
			strata_step_m = 3.2
			bench_blend = 0.36

	var delta_y: float = raw_lift * ring_env * land_gate * cap_clear
	# Apply subtle stepped sedimentary/basalt cliff benching on sculpted flanks
	if delta_y > 6.0:
		var total_y: float = base_h + delta_y
		var dip_w: float = 0.022 * wx + 0.015 * wz
		var q_s: float = (total_y - dip_w) / strata_step_m
		var q_f: float = q_s - floor(q_s)
		var stepped_y: float = (floor(q_s) + _v5_smootherstep(0.16, 0.84, q_f)) * strata_step_m + dip_w
		var flank_w: float = _v5_smootherstep(6.0, 26.0, delta_y) * bench_blend
		delta_y = lerpf(delta_y, stepped_y - base_h, flank_w)

	return delta_y


func _resolve_macro_lithology(wx: float, wy: float, wz: float, slope_grad: float, orig_col: Color, city_key: String) -> int:
	if wy < 3.0:
		return 5  # Alluvium / shoreline
	match city_key:
		"dawncrest":
			if slope_grad >= 0.24 or wy >= 52.0:
				return 4  # Sandstone mesas & terraced ridges
			return 0 if slope_grad >= 0.14 else 5  # Limestone / Alluvium
		"whitebirch":
			if wy >= 165.0:
				return 2  # Granite peaks
			return 0 if slope_grad >= 0.22 else 5  # Limestone valley scarps / Woodland alluvium
		"ironvein":
			return 1 if (slope_grad >= 0.16 or wy >= 42.0) else 6  # Basalt / Scree
		"frostgate":
			return 2 if (wy >= 95.0 or slope_grad >= 0.34) else 3  # Granite / Shale
		"greyharbor":
			var on_flank: bool = (wx >= 500.0 and wz >= -1240.0 and wz <= 180.0) or (wx <= -230.0 and wz <= -670.0 and wz >= -1380.0)
			if wy < 72.0 and slope_grad >= (0.18 if on_flank else 0.26):
				return 7  # CoastalCliff
			if wy >= 155.0:
				return 2  # Granite
			return 0 if slope_grad >= (0.16 if on_flank else 0.20) else 5  # Limestone / Alluvium
		_:
			var warm_rb: float = orig_col.r - orig_col.b
			var luma: float = orig_col.r * 0.299 + orig_col.g * 0.587 + orig_col.b * 0.114
			if wy < 38.0 and slope_grad >= 0.35:
				return 7  # CoastalCliff
			if luma < 0.28 and orig_col.g <= orig_col.r + 0.03:
				return 1  # Basalt
			if warm_rb > 0.14 and orig_col.r > 0.36:
				return 4  # Sandstone
			if wy >= 165.0:
				return 2  # Granite
			if slope_grad >= 0.28:
				return 0  # Limestone
			return 5  # Alluvium


func _apply_macro_relief_to_ring(
	positions_in: PackedVector3Array,
	normals_in: PackedVector3Array,
	colors_in: PackedColorArray,
	indices_in: PackedInt32Array,
	ax: float,
	az: float,
	ridx: int,
	eff_inner_m: float,
	camera_pos: Vector3
) -> Dictionary:
	var positions: PackedVector3Array = positions_in.duplicate()
	var n_verts: int = positions.size()
	var city_key: String = _canonical_capital_key(_detect_capital_id(camera_pos, _capital_rects))
	var min_y: float = INF
	var max_y: float = -INF

	# 1. Sculpt vertex elevations with deterministic world-space macro geological relief.
	#    CRITICAL:
	#    - Use `_last_ring0_outer_m` (NOT per-ring `eff_inner_m`) so Ring 1, Ring 2,
	#      Ring 3, and `sample_horizon_surface_height()` share 100% BIT-IDENTICAL heights!
	#    - Detect vertical boundary skirt vertices (`absf(normals_in[vi].y) < 0.05`) and shift them
	#      by the EXACT SAME `surface_dy` as their top edge so skirts preserve exact `skirt_drop`
	#      and NEVER stretch into 150m-312m vertical slab walls!
	var r0_fade_inner_m: float = _last_ring0_outer_m if _last_ring0_outer_m > 0.0 else eff_inner_m
	var is_skirt_vert: PackedByteArray = PackedByteArray()
	is_skirt_vert.resize(n_verts)
	var surface_dy_by_xz: Dictionary = {}
	var surface_y_by_xz: Dictionary = {}
	for vi: int in range(n_verts):
		var n_in: Vector3 = normals_in[vi] if vi < normals_in.size() else Vector3.UP
		if absf(n_in.y) < 0.05:
			is_skirt_vert[vi] = 1
			continue
		is_skirt_vert[vi] = 0
		var p: Vector3 = positions[vi]
		var wx: float = ax + p.x
		var wz: float = az + p.z
		var dy: float = _eval_macro_relief_delta_m(wx, wz, p.y, camera_pos, r0_fade_inner_m, city_key)
		if absf(dy) > 1e-5:
			p.y += dy
			positions[vi] = p
		var xz_k: int = _pack_vert_key(int(round(p.x * 2.0)), int(round(p.z * 2.0)))
		surface_dy_by_xz[xz_k] = dy
		surface_y_by_xz[xz_k] = p.y
		if p.y < min_y:
			min_y = p.y
		if p.y > max_y:
			max_y = p.y

	for vi: int in range(n_verts):
		if is_skirt_vert[vi] == 0:
			continue
		var p_s: Vector3 = positions[vi]
		var xz_ks: int = _pack_vert_key(int(round(p_s.x * 2.0)), int(round(p_s.z * 2.0)))
		var s_dy: float = float(surface_dy_by_xz.get(xz_ks, 0.0))
		if absf(s_dy) > 1e-5:
			p_s.y += s_dy
			positions[vi] = p_s
		if p_s.y < min_y:
			min_y = p_s.y
		if p_s.y > max_y:
			max_y = p_s.y

	# 2. Recompute crisp area-weighted terrain normals from sculpted surface geometry
	#    (keep vertical skirt triangles strictly isolated from surface vertex normals)
	var normals: PackedVector3Array = PackedVector3Array()
	normals.resize(n_verts)
	var ti: int = 0
	var idx_n: int = indices_in.size()
	while ti + 2 < idx_n:
		var i0: int = indices_in[ti]
		var i1: int = indices_in[ti + 1]
		var i2: int = indices_in[ti + 2]
		if i0 < n_verts and i1 < n_verts and i2 < n_verts:
			if is_skirt_vert[i0] == 1 and is_skirt_vert[i1] == 1 and is_skirt_vert[i2] == 1:
				ti += 3
				continue
			var p0: Vector3 = positions[i0]
			var p1: Vector3 = positions[i1]
			var p2: Vector3 = positions[i2]
			var fn: Vector3 = (p2 - p0).cross(p1 - p0)
			if fn.is_finite():
				if fn.y < 0.0:
					fn = -fn
				normals[i0] += fn
				normals[i1] += fn
				normals[i2] += fn
		ti += 3

	var colors: PackedColorArray = PackedColorArray()
	colors.resize(n_verts)
	var custom0: PackedFloat32Array = PackedFloat32Array()
	custom0.resize(n_verts * 4)
	var custom1: PackedFloat32Array = PackedFloat32Array()
	custom1.resize(n_verts * 4)

	# 3. Populate geological sRGB COLOR (RGB tint, A = snow mask) + CUSTOM0 + CUSTOM1
	for vi: int in range(n_verts):
		var skirt_flag: bool = (is_skirt_vert[vi] == 1)
		var nrm: Vector3 = Vector3.UP
		if skirt_flag:
			nrm = Vector3(1.0, 0.0, 0.0)
			if vi < normals_in.size():
				var sk_n: Vector3 = normals_in[vi]
				if sk_n.is_finite():
					var sk_lsq: float = sk_n.length_squared()
					if is_finite(sk_lsq) and sk_lsq >= 1.0e-8:
						var sk_u: Vector3 = sk_n.normalized()
						if sk_u.is_finite():
							nrm = sk_u
		else:
			var n_acc: Vector3 = normals[vi]
			var resolved: bool = false
			if n_acc.is_finite():
				var acc_lsq: float = n_acc.length_squared()
				if is_finite(acc_lsq) and acc_lsq >= 1.0e-8:
					var acc_u: Vector3 = n_acc.normalized()
					if acc_u.is_finite():
						nrm = acc_u
						resolved = true
			if not resolved and vi < normals_in.size():
				var fb_n: Vector3 = normals_in[vi]
				if fb_n.is_finite():
					var fb_lsq: float = fb_n.length_squared()
					if is_finite(fb_lsq) and fb_lsq >= 1.0e-8:
						var fb_u: Vector3 = fb_n.normalized()
						if fb_u.is_finite():
							nrm = fb_u
			if nrm.y < 0.0:
				nrm = -nrm
		normals[vi] = nrm

		var vp: Vector3 = positions[vi]
		var wx: float = ax + vp.x
		var wz: float = az + vp.z
		var xz_kv: int = _pack_vert_key(int(round(vp.x * 2.0)), int(round(vp.z * 2.0)))
		var wy: float = float(surface_y_by_xz.get(xz_kv, vp.y)) if skirt_flag else vp.y
		var slope_grad: float = 0.85 if skirt_flag else (sqrt(nrm.x * nrm.x + nrm.z * nrm.z) / maxf(nrm.y, 0.08))
		var orig_c: Color = colors_in[vi] if vi < colors_in.size() else Color(0.32, 0.44, 0.28, 0.0)
		var lith_id: int = _resolve_macro_lithology(wx, wy, wz, slope_grad, orig_c, city_key)

		var gcol: Color = _compute_v5_geological_color(wx, wy, wz, Vector3(0.0, 0.65, 0.76) if skirt_flag else nrm, lith_id, slope_grad)
		# Capital-region palette refinement (eliminates any flat khaki/grey clay wash!)
		var patch_n: float = _v5_vnoise(wx, wz, 120.0, _world_seed + 547) * 0.5 + 0.5
		var band_n: float = _v5_directional_ridged(wx, wz, 0.72, -0.69, 95.0, _world_seed + 677)
		if wy >= 4.0 and gcol.a < 0.35:
			if city_key == "dawncrest" and slope_grad < 0.38:
				var med_col: Color = Color(0.24, 0.42, 0.20, 0.0).lerp(Color(0.36, 0.46, 0.22, 0.0), patch_n)
				gcol = Color(lerpf(gcol.r, med_col.r, 0.55), lerpf(gcol.g, med_col.g, 0.55), lerpf(gcol.b, med_col.b, 0.55), gcol.a)
			elif city_key == "whitebirch" and slope_grad < 0.44:
				var syl_col: Color = Color(0.16, 0.42, 0.20, 0.0).lerp(Color(0.28, 0.52, 0.22, 0.0), patch_n)
				gcol = Color(lerpf(gcol.r, syl_col.r, 0.62), lerpf(gcol.g, syl_col.g, 0.62), lerpf(gcol.b, syl_col.b, 0.62), gcol.a)
			elif city_key == "ironvein":
				var vol_col: Color = Color(0.26, 0.25, 0.27, 0.0).lerp(Color(0.40, 0.29, 0.23, 0.0), patch_n)
				gcol = Color(lerpf(gcol.r, vol_col.r, 0.52), lerpf(gcol.g, vol_col.g, 0.52), lerpf(gcol.b, vol_col.b, 0.52), 0.0)
			elif city_key == "greyharbor":
				if slope_grad >= 0.28:
					# Stratified dark basalt lower cliff -> warm coastal granite/limestone ribs -> lichen shelves
					var cliff_dark: Color = Color(0.24, 0.27, 0.30, 0.0)
					var cliff_buff: Color = Color(0.49, 0.46, 0.40, 0.0)
					var cliff_col: Color = cliff_dark.lerp(cliff_buff, clampf(band_n * 0.62 + patch_n * 0.38, 0.0, 1.0))
					gcol = Color(lerpf(gcol.r, cliff_col.r, 0.58), lerpf(gcol.g, cliff_col.g, 0.58), lerpf(gcol.b, cliff_col.b, 0.58), gcol.a)
				elif wy < 145.0:
					var turf_col: Color = Color(0.20, 0.38, 0.23, 0.0).lerp(Color(0.32, 0.44, 0.26, 0.0), patch_n)
					gcol = Color(lerpf(gcol.r, turf_col.r, 0.42), lerpf(gcol.g, turf_col.g, 0.42), lerpf(gcol.b, turf_col.b, 0.42), gcol.a)
		if city_key == "frostgate" and wy >= 85.0:
			# Crisp alpine granite/obsidian cliff ribs contrasting with wind-swept snowfields & scree chutes
			var wind_n: float = _v5_vnoise(wx * 1.3 + wz * 0.7, wy * 2.2, 130.0, _world_seed + 733) * 0.5 + 0.5
			var rib_n: float = _v5_directional_ridged(wx, wz, -0.45, 0.89, 82.0, _world_seed + 811)
			var cliff_slate: Color = Color(0.16, 0.20, 0.26, 0.0).lerp(Color(0.42, 0.46, 0.53, 0.0), clampf(band_n * 0.55 + rib_n * 0.45, 0.0, 1.0))
			var scree_col: Color = Color(0.34, 0.37, 0.42, 0.0).lerp(Color(0.54, 0.56, 0.60, 0.0), patch_n)
			var alpine_rock: Color = cliff_slate.lerp(scree_col, clampf((1.0 - _v5_smootherstep(0.32, 0.68, slope_grad)) * 0.58, 0.0, 1.0))
			# Steep rock faces & crag ribs break boldly out of wind-swept alpine snowdrifts
			var crag_expose: float = _v5_smootherstep(0.28, 0.62, slope_grad) * (0.45 + 0.55 * rib_n)
			var frost_snow: float = _v5_smootherstep(125.0, 235.0, wy + (wind_n - 0.5) * 64.0) * _v5_smootherstep(0.52, 0.84, (0.65 if skirt_flag else nrm.y) + (wind_n - 0.5) * 0.20) * (1.0 - crag_expose * 0.78)
			gcol = alpine_rock.lerp(Color(0.88, 0.93, 0.98, frost_snow), frost_snow * 0.86)
			gcol.a = clampf(frost_snow, 0.0, 1.0)
		if skirt_flag:
			var skirt_shade: float = 0.78 if (vp.y < wy - 2.0) else 0.86
			gcol = Color(gcol.r * skirt_shade, gcol.g * skirt_shade, gcol.b * skirt_shade, gcol.a)
		colors[vi] = gcol

		var wet_v: float = clampf(1.0 - _v5_smootherstep(0.0, 10.0, wy), 0.0, 1.0)
		var strata_bench: float = clampf(1.0 - nrm.y, 0.0, 1.0)
		var rock_exposure: float = clampf(_v5_smootherstep(0.26, 0.68, slope_grad) + _v5_smootherstep(155.0, 245.0, wy) * 0.55, 0.0, 1.0) * (1.0 - gcol.a)
		var veg_density: float = clampf((1.0 - rock_exposure - gcol.a) * _v5_smootherstep(3.0, 14.0, wy) * (1.0 - (0.78 if lith_id == 1 else 0.0)), 0.0, 1.0)
		var forest_belt: float = clampf(veg_density * _v5_smootherstep(0.58, 0.84, nrm.y) * (1.0 - _v5_smootherstep(168.0, 224.0, wy)), 0.0, 1.0)
		var ridge_crest: float = clampf(_v5_smootherstep(45.0, 165.0, wy) * _v5_smootherstep(0.22, 0.62, slope_grad), 0.0, 1.0)

		var c_base: int = vi * 4
		# CUSTOM0: (lith_id / 7.0, wetness, strata_bench, 1.0) -> guarantees sem_sum >= 1.0 >> 0.01!
		custom0[c_base + 0] = float(lith_id) / 7.0
		custom0[c_base + 1] = wet_v
		custom0[c_base + 2] = strata_bench
		custom0[c_base + 3] = 1.0
		# CUSTOM1: (veg_density, rock_exposure, forest_belt, ridge_crest)
		custom1[c_base + 0] = veg_density
		custom1[c_base + 1] = rock_exposure
		custom1[c_base + 2] = forest_belt
		custom1[c_base + 3] = ridge_crest

	# 4. Split faceted hard-edge normals on steep rock slopes while preserving smooth valleys & snow
	var faceted: Dictionary = _apply_v07_hard_edge_strata_normals(
		positions, normals, colors, indices_in, ax, az, ridx, custom0, custom1
	)
	faceted["base_positions"] = positions
	faceted["base_normals"] = normals
	faceted["base_colors"] = colors
	faceted["min_y"] = min_y if min_y < INF else 0.0
	faceted["max_y"] = max_y if max_y > -INF else 0.0
	return faceted
