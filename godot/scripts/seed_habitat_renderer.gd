class_name SeedHabitatRenderer
extends Node3D

## Batched Multi-Tier Hillside Forest & Ecology Renderer (v0.6.0, WP-060-F).
##
## Consumes deterministic v0.5.0/v0.6.0 habitat packets produced by
## `SeedMicroLandscapeNode.sample_habitat_tile_v5(...)` (`seed_core::relief::habitat`)
## and renders real baked catalog `.glb` flora & boulder meshes grouped by
## `(species_id, lod)` into per-instance adaptive `MultiMeshInstance3D` buckets:
## - Screen-projected & distance-adaptive `LOD0 / LOD1 / LOD2 / CrownProxy` selection
##   (`select_species_lod`) with smooth +/-3 m hysteresis bands and matched AABB scale
##   bounds so near-field trees, saplings, shrubs, and boulders (`<= 18 m`, guaranteed
##   `LOD0` inside `<= 12 m` on High/Ultra) never fall back to coarse `LOD2` up close
##   while distant hillside canopies (> 90-140 m) step down to `LOD2` / lightweight
##   voxel-crown proxies within the `<= 250k` High visible foliage triangle budget.
## - Per-species cached real `LOD0`, `LOD1`, and `LOD2` sub-meshes
##   (`_species_lod_mesh_cache[species_id][lod]`) sharing textures/materials with 0 RID leaks.
## - Headless-safe MultiMesh transform & authoritative ID sidecar metadata
##   (`instance_transforms`, `instance_transforms_12`, `authoritative_instance_ids`,
##   `habitat_lod`) on every active `MultiMeshInstance3D`.
## - Live root re-sampling (`support_fn: Callable`) keeping roots embedded
##   `[0.08..0.20 m]` below authoritative terrain support with zero floating trunks.
## - Stale revision rejection (`packet.revision < current_revision`).
## - Quality tier switching (`Low`/`Medium`/`High`/`Ultra`) strictly adjusts
##   draw distance, LOD thresholds, shadows, and visual grass cull
##   WITHOUT EVER mutating authoritative `instance_id`s, positions, or trunk colliders.

const LAYER_CANOPY_TREE: int = 0
const LAYER_SAPLING: int = 1
const LAYER_SHRUB: int = 2
const LAYER_GRASS_CLUMP: int = 3
const LAYER_BOULDER: int = 4
const LAYER_WILDFLOWER: int = 5

const LOD_0: int = 0
const LOD_1: int = 1
const LOD_2: int = 2
const LOD_CROWN_PROXY: int = 3

const LOD_TAGS: Dictionary = {
	0: "lod0",
	1: "lod1",
	2: "lod2",
	3: "crown_proxy",
}

const LOD_HYSTERESIS_M: float = 3.0
const LOD_NEAR_HERO_DIST_M: float = 12.0
const LOD_NEAR_DETAIL_DIST_M: float = 18.0
const CANOPY_BAND_NEAR_MAX_M: float = 35.0
const CANOPY_BAND_MID_MAX_M: float = 120.0
const CANOPY_BAND_CLUSTER_MAX_M: float = 450.0
const CANOPY_BAND_BELT_MAX_M: float = 1400.0
const MAX_ADJACENT_CROWN_WIDTH_DELTA: float = 0.12
const MAX_ADJACENT_COLOR_DELTA: float = 0.12
const DEFAULT_CAMERA_FOV_DEG: float = 72.0
const DEFAULT_VIEWPORT_HEIGHT_PX: float = 1080.0

const MAX_VISIBLE_FOLIAGE_TRIANGLES: int = 250000
const DEFAULT_MIN_ROOT_EMBED_M: float = 0.08
const DEFAULT_MAX_ROOT_EMBED_M: float = 0.20

const HYDRATOR_SCRIPT: Script = preload("res://scripts/seed_asset_hydrator.gd")
const DEMAND_PLANNER_SCRIPT: Script = preload("res://scripts/terrain_services/tile_demand_planner.gd")
const FloraPolicy = preload("res://scripts/seed_flora_policy.gd")
const FLORA_SPRIG_WIND_SHADER_PATH: String = "res://shaders/seed_flora_sprig_wind.gdshader"
const WORLD_ATLAS_PATH: String = "res://data/world_atlas_v1.json"

const MIDFIELD_CANOPY_INNER_M: float = 128.0
const MIDFIELD_CANOPY_OUTER_M: float = 352.0
const MIDFIELD_CANOPY_TRI_BUDGET_HIGH: int = 18000
const GRASS_CARPET_CHUNK_M: float = 16.0
const GRASS_CARPET_MAX_DIST_M: float = 65.0
const GRASS_CARPET_DITHER_START_M: float = 55.0
const GRASS_CARPET_DITHER_END_M: float = 68.0
const GRASS_CARPET_TRI_BUDGET_HIGH: int = 24000

const SUBBIOME_ECOLOGY_PROFILES: Dictionary = {
	"birch_sunlit_grove": {
		"canopy_color": Color(0.26, 0.50, 0.22, 1.0),
		"canopy_alt_color": Color(0.46, 0.56, 0.20, 1.0),
		"grass_color": Color(0.32, 0.52, 0.22, 1.0),
		"grass_tip_color": Color(0.56, 0.68, 0.30, 1.0),
		"bloom_color": Color(0.86, 0.84, 0.58, 1.0),
		"canopy_density": 0.64,
		"grass_density": 0.94,
		"bloom_ratio": 0.24,
		"fern_ratio": 0.28,
		"canopy_height_m": 10.6,
		"card_form": 0,
	},
	"ancient_dense_pinewood": {
		"canopy_color": Color(0.14, 0.34, 0.16, 1.0),
		"canopy_alt_color": Color(0.19, 0.40, 0.20, 1.0),
		"grass_color": Color(0.20, 0.38, 0.21, 1.0),
		"grass_tip_color": Color(0.38, 0.54, 0.28, 1.0),
		"bloom_color": Color(0.68, 0.78, 0.52, 1.0),
		"canopy_density": 0.80,
		"grass_density": 0.90,
		"bloom_ratio": 0.08,
		"fern_ratio": 0.42,
		"canopy_height_m": 12.2,
		"card_form": 1,
	},
	"mistfen_willow_mire": {
		"canopy_color": Color(0.18, 0.42, 0.26, 1.0),
		"canopy_alt_color": Color(0.24, 0.48, 0.30, 1.0),
		"grass_color": Color(0.22, 0.44, 0.28, 1.0),
		"grass_tip_color": Color(0.42, 0.58, 0.34, 1.0),
		"bloom_color": Color(0.64, 0.70, 0.82, 1.0),
		"canopy_density": 0.56,
		"grass_density": 0.95,
		"bloom_ratio": 0.16,
		"fern_ratio": 0.24,
		"canopy_height_m": 9.8,
		"card_form": 2,
	},
	"highland_windswept_larch": {
		"canopy_color": Color(0.24, 0.38, 0.20, 1.0),
		"canopy_alt_color": Color(0.34, 0.44, 0.22, 1.0),
		"grass_color": Color(0.32, 0.42, 0.22, 1.0),
		"grass_tip_color": Color(0.54, 0.54, 0.30, 1.0),
		"bloom_color": Color(0.84, 0.76, 0.52, 1.0),
		"canopy_density": 0.44,
		"grass_density": 0.82,
		"bloom_ratio": 0.16,
		"fern_ratio": 0.18,
		"canopy_height_m": 9.2,
		"card_form": 0,
	},
	"alpine_frost_ridge": {
		"canopy_color": Color(0.18, 0.34, 0.30, 1.0),
		"canopy_alt_color": Color(0.26, 0.40, 0.36, 1.0),
		"grass_color": Color(0.24, 0.38, 0.32, 1.0),
		"grass_tip_color": Color(0.44, 0.52, 0.44, 1.0),
		"bloom_color": Color(0.86, 0.88, 0.80, 1.0),
		"canopy_density": 0.30,
		"grass_density": 0.62,
		"bloom_ratio": 0.18,
		"fern_ratio": 0.12,
		"canopy_height_m": 8.6,
		"card_form": 1,
	},
	"cinder_charred_thicket": {
		"canopy_color": Color(0.22, 0.24, 0.18, 1.0),
		"canopy_alt_color": Color(0.28, 0.26, 0.20, 1.0),
		"grass_color": Color(0.28, 0.26, 0.20, 1.0),
		"grass_tip_color": Color(0.46, 0.36, 0.22, 1.0),
		"bloom_color": Color(0.62, 0.38, 0.22, 1.0),
		"canopy_density": 0.24,
		"grass_density": 0.48,
		"bloom_ratio": 0.04,
		"fern_ratio": 0.35,
		"canopy_height_m": 7.6,
		"card_form": 0,
	},
	"coastal_saltmarsh_harbor": {
		"canopy_color": Color(0.18, 0.38, 0.24, 1.0),
		"canopy_alt_color": Color(0.24, 0.44, 0.26, 1.0),
		"grass_color": Color(0.30, 0.44, 0.24, 1.0),
		"grass_tip_color": Color(0.54, 0.56, 0.32, 1.0),
		"bloom_color": Color(0.80, 0.72, 0.58, 1.0),
		"canopy_density": 0.38,
		"grass_density": 0.84,
		"bloom_ratio": 0.10,
		"fern_ratio": 0.12,
		"canopy_height_m": 9.4,
		"card_form": 2,
	},
	"steppe_windgrass_plateau": {
		"canopy_color": Color(0.30, 0.40, 0.18, 1.0),
		"canopy_alt_color": Color(0.40, 0.44, 0.20, 1.0),
		"grass_color": Color(0.42, 0.46, 0.20, 1.0),
		"grass_tip_color": Color(0.68, 0.62, 0.30, 1.0),
		"bloom_color": Color(0.88, 0.78, 0.40, 1.0),
		"canopy_density": 0.26,
		"grass_density": 0.96,
		"bloom_ratio": 0.20,
		"fern_ratio": 0.06,
		"canopy_height_m": 8.0,
		"card_form": 0,
	},
	"amber_canyon_badlands": {
		"canopy_color": Color(0.46, 0.40, 0.18, 1.0),
		"canopy_alt_color": Color(0.32, 0.38, 0.18, 1.0),
		"grass_color": Color(0.46, 0.38, 0.20, 1.0),
		"grass_tip_color": Color(0.66, 0.54, 0.28, 1.0),
		"bloom_color": Color(0.84, 0.64, 0.34, 1.0),
		"canopy_density": 0.22,
		"grass_density": 0.54,
		"bloom_ratio": 0.08,
		"fern_ratio": 0.10,
		"canopy_height_m": 7.8,
		"card_form": 0,
	},
	"dawncrest_alluvial_farmland": {
		"canopy_color": Color(0.24, 0.46, 0.20, 1.0),
		"canopy_alt_color": Color(0.34, 0.52, 0.24, 1.0),
		"grass_color": Color(0.34, 0.48, 0.20, 1.0),
		"grass_tip_color": Color(0.58, 0.64, 0.30, 1.0),
		"bloom_color": Color(0.92, 0.86, 0.50, 1.0),
		"canopy_density": 0.36,
		"grass_density": 0.96,
		"bloom_ratio": 0.28,
		"fern_ratio": 0.12,
		"canopy_height_m": 9.6,
		"card_form": 0,
	},
	"underdark_mycelium_cavern": {
		"canopy_color": Color(0.22, 0.44, 0.52, 1.0),
		"canopy_alt_color": Color(0.34, 0.52, 0.62, 1.0),
		"grass_color": Color(0.20, 0.46, 0.48, 1.0),
		"grass_tip_color": Color(0.36, 0.68, 0.64, 1.0),
		"bloom_color": Color(0.46, 0.78, 0.86, 1.0),
		"canopy_density": 0.0,
		"grass_density": 0.0,
		"bloom_ratio": 0.0,
		"fern_ratio": 0.0,
		"canopy_height_m": 8.0,
		"card_form": 1,
	},
	"deepwell_salt_karst_darkriver": {
		"canopy_color": Color(0.24, 0.36, 0.40, 1.0),
		"canopy_alt_color": Color(0.30, 0.44, 0.46, 1.0),
		"grass_color": Color(0.24, 0.38, 0.36, 1.0),
		"grass_tip_color": Color(0.40, 0.54, 0.48, 1.0),
		"bloom_color": Color(0.54, 0.70, 0.74, 1.0),
		"canopy_density": 0.0,
		"grass_density": 0.0,
		"bloom_ratio": 0.0,
		"fern_ratio": 0.0,
		"canopy_height_m": 7.0,
		"card_form": 2,
	},
}

const CARD_SWARD: int = 0
const CARD_FERN: int = 1
const CARD_REED: int = 2
const CARD_BLOOM: int = 3
const CARD_ATLAS_COLUMNS: int = 4

# Width, height and leaf tones describe existing groundcover: sunny grass,
# sheltered ferns, wind-exposed scrub, alpine understory and bankside reeds.
const GROUND_COVER_PROFILES: Dictionary = {
	"meadow": [Vector2(0.88, 0.89), Color(0.33, 0.43, 0.21), Color(0.56, 0.60, 0.34), CARD_SWARD],
	"woodland": [Vector2(0.94, 0.91), Color(0.22, 0.39, 0.23), Color(0.41, 0.55, 0.30), CARD_FERN],
	"coastal": [Vector2(0.86, 0.80), Color(0.33, 0.42, 0.23), Color(0.55, 0.53, 0.31), CARD_SWARD],
	"scrub": [Vector2(0.80, 0.74), Color(0.40, 0.37, 0.22), Color(0.64, 0.55, 0.32), CARD_SWARD],
	"alpine": [Vector2(0.82, 0.76), Color(0.24, 0.37, 0.33), Color(0.42, 0.51, 0.43), CARD_FERN],
	"riparian": [Vector2(0.77, 1.07), Color(0.24, 0.42, 0.27), Color(0.44, 0.59, 0.34), CARD_REED],
}

const QUALITY_TIERS: Dictionary = {
	"Low": {
		"tree_near_dist_m": 28.0,
		"tree_draw_dist_m": 220.0,
		"sapling_near_dist_m": 22.0,
		"sapling_draw_dist_m": 140.0,
		"shrub_near_dist_m": 18.0,
		"shrub_draw_dist_m": 64.0,
		"boulder_near_dist_m": 32.0,
		"boulder_draw_dist_m": 120.0,
		"grass_draw_dist_m": 36.0,
		"wildflower_near_dist_m": 14.0,
		"wildflower_draw_dist_m": 34.0,
		"grass_density_ratio": 0.45,
		"wildflower_density_ratio": 0.48,
		"near_tree_shadows": false,
		"proxy_shadows": false,
		"tri_budget": 110000,
		"grass_tri_reserve": 12000,
	},
	"Medium": {
		"tree_near_dist_m": 44.0,
		"tree_draw_dist_m": 320.0,
		"sapling_near_dist_m": 32.0,
		"sapling_draw_dist_m": 200.0,
		"shrub_near_dist_m": 24.0,
		"shrub_draw_dist_m": 82.0,
		"boulder_near_dist_m": 48.0,
		"boulder_draw_dist_m": 165.0,
		"grass_draw_dist_m": 50.0,
		"wildflower_near_dist_m": 18.0,
		"wildflower_draw_dist_m": 46.0,
		"grass_density_ratio": 0.72,
		"wildflower_density_ratio": 0.74,
		"near_tree_shadows": true,
		"proxy_shadows": false,
		"tri_budget": 165000,
		"grass_tri_reserve": 18000,
	},
	"High": {
		"tree_near_dist_m": 64.0,
		"tree_draw_dist_m": 460.0,
		"sapling_near_dist_m": 42.0,
		"sapling_draw_dist_m": 260.0,
		"shrub_near_dist_m": 32.0,
		"shrub_draw_dist_m": 100.0,
		"boulder_near_dist_m": 64.0,
		"boulder_draw_dist_m": 220.0,
		"grass_draw_dist_m": 65.0,
		"wildflower_near_dist_m": 24.0,
		"wildflower_draw_dist_m": 58.0,
		"grass_density_ratio": 0.92,
		"wildflower_density_ratio": 0.92,
		"near_tree_shadows": true,
		"proxy_shadows": false,
		"tri_budget": 244000,
		"grass_tri_reserve": 24000,
	},
	"Ultra": {
		"tree_near_dist_m": 88.0,
		"tree_draw_dist_m": 680.0,
		"sapling_near_dist_m": 56.0,
		"sapling_draw_dist_m": 340.0,
		"shrub_near_dist_m": 40.0,
		"shrub_draw_dist_m": 125.0,
		"boulder_near_dist_m": 84.0,
		"boulder_draw_dist_m": 300.0,
		"grass_draw_dist_m": 68.0,
		"wildflower_near_dist_m": 30.0,
		"wildflower_draw_dist_m": 68.0,
		"grass_density_ratio": 1.0,
		"wildflower_density_ratio": 1.0,
		"near_tree_shadows": true,
		"proxy_shadows": true,
		"tri_budget": 249000,
		"grass_tri_reserve": 26000,
	},
}

var _tiles: Dictionary = {}  # tile_key -> Dictionary
var _species_cache: Dictionary = {}  # species_id -> Dictionary
var _species_lod_mesh_cache: Dictionary = {}  # species_id -> {0: Dict, 1: Dict, 2: Dict}
var _proxy_mesh_cache: Dictionary = {}  # "species_id::layer" -> Dictionary
var _quality_tier: String = "High"
var _current_revision: int = 0
var _rejected_stale_count: int = 0
var _focus_position: Vector3 = Vector3.ZERO
var _has_explicit_focus: bool = false
var _camera_fov_deg: float = DEFAULT_CAMERA_FOV_DEG
var _viewport_height_px: float = DEFAULT_VIEWPORT_HEIGHT_PX
var _enable_trunk_collision: bool = true

var _hydrator: Object = null
var _owned_hydrator: RefCounted = null
var _support_fn: Callable = Callable()
var _catalog_override_dir: String = ""

var _grass_blade_tex: ImageTexture = null
var _grass_wind_mat: Material = null
var _wildflower_wind_mat: Material = null
var _grass_carpet_mat: Material = null
var _proxy_foliage_mat: Material = null
var _proxy_rock_mat: Material = null
var _midfield_canopy_mat: Material = null
static var _habitat_proxy_shader_cull: Shader = null
static var _habitat_proxy_shader_nocull: Shader = null
var _grass_card_mesh: ArrayMesh = null
var _wildflower_card_mesh: ArrayMesh = null
var _grass_carpet_mesh: ArrayMesh = null
var _midfield_crown_mesh: ArrayMesh = null
var _grass_card_tris: int = 0
var _wildflower_card_tris: int = 0
var _grass_carpet_mesh_tris: int = 0
var _midfield_crown_tris: int = 0
var _wind_time_s: float = 0.0
var _player_trample_pos: Vector3 = Vector3(0.0, -10000.0, 0.0)
var _has_explicit_trample_pos: bool = false

# W2-05 Decoupled Mid-Field Canopy-Proxy Band (128..352 m) & Dense 0..65 m Grass Carpet
var _atlas_exclusions: Dictionary = {}  # {settlements, roads, rivers, belts, loaded}
var _midfield_enabled: bool = false
var _midfield_sampler_fn: Callable = Callable()
var _midfield_world_seed: int = 20261221
var _midfield_root: Node3D = null
var _midfield_tiles: Dictionary = {}  # "tx_tz" -> {node, instances, tris, dist_m}
var _midfield_last_focus_tile: Vector2i = Vector2i(2147483647, 2147483647)
var _midfield_last_tier: String = ""
var _midfield_instance_count: int = 0
var _midfield_triangles: int = 0
var _midfield_excluded_count: int = 0

var _grass_carpet_enabled: bool = false
var _grass_carpet_sampler_fn: Callable = Callable()
var _grass_carpet_world_seed: int = 20261221
var _grass_carpet_root: Node3D = null
var _grass_carpet_chunks: Dictionary = {}  # "cx_cz" -> {node, instances, tris}
var _grass_carpet_last_chunk: Vector2i = Vector2i(2147483647, 2147483647)
var _grass_carpet_last_tier: String = ""
var _grass_carpet_instance_count: int = 0
var _grass_carpet_triangles: int = 0
var _grass_carpet_excluded_count: int = 0

var _cached_stats: Dictionary = {}
var _asset_defect_diagnostics: Array[Dictionary] = []
var _asset_defect_keys: Dictionary = {}
var _exclusion_masks: Dictionary = {}
var _vegetation_exclusion_query: Callable = Callable()
var _excluded_by_mask_count: int = 0
var _ecological_plan_digest: String = ""
var _ecological_zones: Array[Dictionary] = []
var _ground_cover_noise: FastNoiseLite = FastNoiseLite.new()
const VIEW_REPLAN_COOLDOWN_S: float = 0.30
const VIEW_REPLAN_MIN_DOT: float = 0.90
var _last_view_cam_id: int = 0
var _last_view_fwd: Vector3 = Vector3.ZERO
var _view_replan_cooldown_s: float = 0.0


func _process(delta: float) -> void:
	if _view_replan_cooldown_s > 0.0:
		_view_replan_cooldown_s = maxf(0.0, _view_replan_cooldown_s - maxf(delta, 0.0))
	if _tiles.is_empty() or not _has_explicit_focus:
		return
	var vc: Dictionary = _active_view_cone(_focus_position)
	if not bool(vc.get("active", false)):
		return
	var cid: int = int(vc["id"])
	var fwd: Vector3 = vc["fwd"] as Vector3
	var cam_swapped: bool = (cid != _last_view_cam_id)
	var cam_turned: bool = (_view_replan_cooldown_s <= 0.0 and _last_view_fwd.dot(fwd) < VIEW_REPLAN_MIN_DOT)
	if not cam_swapped and not cam_turned:
		return
	_last_view_cam_id = cid
	_last_view_fwd = fwd
	_view_replan_cooldown_s = VIEW_REPLAN_COOLDOWN_S
	# Strictly time-sliced replanning during live GPU gameplay (ZERO main-thread frame spikes on RTX 4060!);
	# synchronous replan only when explicitly non-live or on headless camera-swap capture sync.
	if cam_swapped and (not _live_budget_enabled or DisplayServer.get_name() == "headless"):
		_cancel_budget_replan()
		_budget_dirty = false
		_plan_quality_and_budget()
	else:
		_refresh_quality_and_budget()


func _active_view_cone(plan_focus: Vector3) -> Dictionary:
	if not is_inside_tree():
		return {"active": false}
	var vp: Viewport = get_viewport()
	if vp == null:
		return {"active": false}
	var cam: Camera3D = vp.get_camera_3d()
	if cam == null or not is_instance_valid(cam):
		return {"active": false}
	var cam_pos: Vector3 = cam.global_position
	if not cam_pos.is_finite() or cam_pos.distance_squared_to(plan_focus) > 100.0:
		return {"active": false}
	var fwd: Vector3 = (-cam.global_basis.z).normalized()
	if not fwd.is_finite() or fwd.length_squared() < 0.5:
		return {"active": false}
	return {
		"active": true,
		"pos": cam_pos,
		"fwd": fwd,
		"id": cam.get_instance_id(),
	}

class BudgetReplan extends RefCounted:
	signal resume

	var deadline_usec: int = 0
	var cancelled: bool = false

	func checkpoint() -> bool:
		if Time.get_ticks_usec() >= deadline_usec:
			await resume
		return not cancelled

class TileInstall extends BudgetReplan:
	var node: Node3D = null
	var complete: bool = false
	var profile_usec: Variant = null

var _live_budget_enabled: bool = false
var _budget_dirty: bool = false
var _budget_replan: BudgetReplan = null
var _tile_install: TileInstall = null


func _init() -> void:
	_ground_cover_noise.seed = 4219
	_ground_cover_noise.frequency = 0.085
	_ground_cover_noise.fractal_type = FastNoiseLite.FRACTAL_NONE


func _exit_tree() -> void:
	clear_all()


# ==============================================================================
# Public API (Contract for WP-050-Q & Headless Verification)
# ==============================================================================

func set_hydrator(hydrator: Object) -> void:
	_hydrator = hydrator


func set_catalog_override_dir(dir_path: String) -> void:
	_catalog_override_dir = dir_path.strip_edges().rstrip("/")
	_species_cache.clear()
	_species_lod_mesh_cache.clear()
	_proxy_mesh_cache.clear()


func set_support_query(support_fn: Callable) -> void:
	_support_fn = support_fn


func set_enable_trunk_collision(enabled: bool) -> void:
	_enable_trunk_collision = enabled


func set_current_revision(revision: int) -> void:
	if revision > _current_revision:
		_current_revision = revision


func get_current_revision() -> int:
	return _current_revision


func get_quality_tier() -> String:
	return _quality_tier


## Use the same authored zones as the sampler. Scope them to its plan digest so
## packets from an earlier configuration cannot inherit another map's palette.
func configure_ecological_zones(plan_json: String, plan_digest: String) -> void:
	if not plan_digest.is_empty() and plan_digest == _ecological_plan_digest:
		return
	_ecological_plan_digest = ""
	_ecological_zones.clear()
	if plan_digest.is_empty():
		return
	var plan: Variant = JSON.parse_string(plan_json)
	if not (plan is Dictionary):
		return
	var zones: Variant = (plan as Dictionary).get("habitatZones", [])
	if not (zones is Array):
		return

	for zone: Variant in (zones as Array):
		if not (zone is Dictionary):
			continue
		var id: String = str(zone.get("id", ""))
		var points: Variant = zone.get("polygonXZ", [])
		if id.is_empty() or not (points is Array):
			continue
		var polygon := PackedVector2Array()
		for point: Variant in (points as Array):
			if not (point is Array) or point.size() < 2:
				break
			if not (point[0] is float or point[0] is int) or not (point[1] is float or point[1] is int):
				break
			var p := Vector2(float(point[0]), float(point[1]))
			if not p.is_finite():
				break
			polygon.append(p)
		if polygon.size() < 3 or polygon.size() != points.size():
			continue
		var bounds := Rect2(polygon[0], Vector2.ZERO)
		for p: Vector2 in polygon:
			bounds = bounds.expand(p)
		_ecological_zones.append({
			"id": id,
			"biome": str(zone.get("biome", "whispering_forest")),
			"profile": _ecological_profile_name(str(zone.get("biome", ""))),
			"bounds": bounds.grow(0.001),
			"polygon": polygon,
		})
	# The sampler uses the lexically first zone at an overlap.
	_ecological_zones.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a["id"] < b["id"])
	_ecological_plan_digest = plan_digest


func _ecological_profile_name(biome: String) -> String:
	match biome:
		"mixed_hillside_forest", "upper_ridge_woodland", "whispering_forest":
			return "woodland"
		"gorge_alpine_conifer", "pine_highland", "alpine", "snowline":
			return "alpine"
		"coastal_bluff_pine":
			return "coastal"
		"cliff_crevice_scrub", "steppe", "autumn_steppe":
			return "scrub"
		"riparian_bank", "riparian", "marsh":
			return "riparian"
	return "meadow"


func _habitat_layer_name(lyr: int) -> StringName:
	match lyr:
		LAYER_CANOPY_TREE, LAYER_SAPLING:
			return &"canopy"
		LAYER_SHRUB:
			return &"understory"
		LAYER_GRASS_CLUMP, LAYER_WILDFLOWER:
			return &"groundcover"
		LAYER_BOULDER:
			return &"lithic"
		_:
			return &"canopy"


func _resolve_habitat_biome_at(pos: Vector3, fallback_biome: String, use_zones: bool) -> String:
	if use_zones:
		var xz := Vector2(pos.x, pos.z)
		for zone: Dictionary in _ecological_zones:
			var bounds: Rect2 = zone["bounds"]
			var polygon: PackedVector2Array = zone["polygon"]
			if bounds.has_point(xz) and Geometry2D.is_point_in_polygon(xz, polygon):
				var zb: String = str(zone.get("biome", ""))
				if not zb.is_empty():
					return zb
	return fallback_biome if not fallback_biome.is_empty() else "whispering_forest"


func _ground_cover_profile(
	pos: Vector3, species_id: String, use_zones: bool
) -> Array:
	if use_zones:
		var xz := Vector2(pos.x, pos.z)
		for zone: Dictionary in _ecological_zones:
			var bounds: Rect2 = zone["bounds"]
			var polygon: PackedVector2Array = zone["polygon"]
			if bounds.has_point(xz) and Geometry2D.is_point_in_polygon(xz, polygon):
				return GROUND_COVER_PROFILES[zone["profile"]]
	match species_id:
		"c5_flr_streamside_cattail_reed_bed":
			return GROUND_COVER_PROFILES["riparian"]
		"c10_bir_broadleaf_wood_fern_clump":
			return GROUND_COVER_PROFILES["woodland"]
	return GROUND_COVER_PROFILES["meadow"]


func set_wind_time(sim_time_s: float) -> void:
	_wind_time_s = maxf(sim_time_s, 0.0)
	if _grass_wind_mat is ShaderMaterial:
		(_grass_wind_mat as ShaderMaterial).set_shader_parameter("sim_time", _wind_time_s)
	if _wildflower_wind_mat is ShaderMaterial:
		(_wildflower_wind_mat as ShaderMaterial).set_shader_parameter("sim_time", _wind_time_s)
	if _grass_carpet_mat is ShaderMaterial:
		(_grass_carpet_mat as ShaderMaterial).set_shader_parameter("sim_time", _wind_time_s)


func set_player_trample_position(player_pos: Vector3) -> void:
	if not player_pos.is_finite():
		return
	_player_trample_pos = player_pos
	_has_explicit_trample_pos = true
	_push_player_trample_uniforms(player_pos)


func _push_player_trample_uniforms(pos: Vector3) -> void:
	for mat_v: Variant in [_grass_wind_mat, _wildflower_wind_mat, _grass_carpet_mat]:
		if mat_v is ShaderMaterial:
			(mat_v as ShaderMaterial).set_shader_parameter("player_world_pos", pos)


func set_camera_projection(fov_deg: float, viewport_h: float) -> void:
	var clamped_fov: float = clampf(fov_deg, 20.0, 140.0) if (not is_nan(fov_deg) and fov_deg > 0.0) else _camera_fov_deg
	var clamped_vh: float = clampf(viewport_h, 240.0, 4320.0) if (not is_nan(viewport_h) and viewport_h > 0.0) else _viewport_height_px
	var changed: bool = absf(clamped_fov - _camera_fov_deg) > 1e-3 or absf(clamped_vh - _viewport_height_px) > 1e-2
	_camera_fov_deg = clamped_fov
	_viewport_height_px = clamped_vh
	if changed and not _tiles.is_empty():
		_refresh_quality_and_budget()


func get_camera_projection() -> Dictionary:
	return {
		"fov_deg": _camera_fov_deg,
		"viewport_h": _viewport_height_px,
		"focal_length_px": _compute_focal_length_px(_camera_fov_deg, _viewport_height_px),
	}


func compute_projected_px(
	world_extent_m: float,
	distance_m: float,
	fov_deg: float = -1.0,
	viewport_h: float = -1.0
) -> float:
	var eff_fov: float = clampf(fov_deg, 20.0, 140.0) if fov_deg > 0.0 else _camera_fov_deg
	var eff_vh: float = clampf(viewport_h, 240.0, 4320.0) if viewport_h > 0.0 else _viewport_height_px
	var fy: float = _compute_focal_length_px(eff_fov, eff_vh)
	var d: float = maxf(distance_m, 0.25)
	return maxf(world_extent_m, 0.05) * fy / d


## Screen-projected & distance-adaptive LOD selector with smooth +/-3 m hysteresis.
## Returns: 0 = LOD0, 1 = LOD1, 2 = LOD2, 3 = CrownProxy.
## Near-field guarantee: within <= 18 m (<= 12 m guaranteed LOD0 on High/Ultra,
## LOD0/1 on Medium) hero trees, saplings, shrubs, and boulders strictly select
## real LOD0 or LOD1 and are never forced to LOD2 or CrownProxy up close.
func select_species_lod(
	projected_px: float,
	distance_m: float,
	tier: String = "",
	layer: int = 0,
	prev_lod: int = -1
) -> int:
	var canonical_tier: String = _normalize_quality_tier(tier) if not tier.strip_edges().is_empty() else _quality_tier
	var d: float = maxf(distance_m, 0.0)
	var px: float = maxf(projected_px, 0.0)

	if layer == LAYER_GRASS_CLUMP:
		var qcfg: Dictionary = QUALITY_TIERS.get(canonical_tier, QUALITY_TIERS["High"]) as Dictionary
		var g_draw: float = float(qcfg.get("grass_draw_dist_m", 46.0))
		return LOD_0 if d <= g_draw else LOD_CROWN_PROXY

	var th: Dictionary = _get_lod_thresholds(canonical_tier, layer)
	var d_ths: Array[float] = [float(th["d01"]), float(th["d12"]), float(th["d23"])]
	var px_ths: Array[float] = [float(th["px01"]), float(th["px12"]), float(th["px23"])]
	var near_fidelity: bool = layer in [LAYER_CANOPY_TREE, LAYER_SAPLING, LAYER_SHRUB, LAYER_BOULDER]
	return _select_species_lod_with_thresholds(px, d, d_ths, px_ths, prev_lod,
		near_fidelity, canonical_tier == "High" or canonical_tier == "Ultra")


func _select_species_lod_with_thresholds(
	px: float, d: float, d_ths: Array[float], px_ths: Array[float],
	prev_lod: int, near_fidelity: bool, high_detail: bool
) -> int:

	var chosen: int = LOD_CROWN_PROXY
	for b: int in range(3):
		var d_th: float = d_ths[b]
		var px_th: float = px_ths[b]
		var d_eff: float = d_th
		if prev_lod >= 0:
			if prev_lod <= b:
				d_eff = d_th + LOD_HYSTERESIS_M
			else:
				d_eff = maxf(0.0, d_th - LOD_HYSTERESIS_M)
		# Keep screen-pixel hysteresis mathematically locked to the +/-3 m distance band.
		var px_eff: float = px_th * (d_th / maxf(d_eff, 0.5))
		if d <= d_eff or px >= px_eff:
			chosen = b
			break

	# Hard near-field visual fidelity guard: ban forcing LOD2/proxy up close.
	if near_fidelity:
		if d <= LOD_NEAR_HERO_DIST_M and high_detail:
			chosen = LOD_0
		elif d <= LOD_NEAR_DETAIL_DIST_M:
			chosen = mini(chosen, LOD_1)
		elif d <= CANOPY_BAND_NEAR_MAX_M:
			# WP-070-N: 0-35 m band must never fall back to simplified crown_proxy.
			chosen = mini(chosen, LOD_2)

	return chosen


## WP-070-N Public LOD & Canopy Continuity Resolver.
##
## Resolves an instance's exact LOD, Astra §8.2 distance band, crown width, and
## species-continuous albedo across all 5 distance bands:
## - `0-35 m`    : true `lod0` full GLB + understory (crown_proxy strictly forbidden!)
## - `35-120 m`  : simplified tree MultiMesh (`lod1` / `lod2`, crown_proxy forbidden)
## - `120-450 m` : canopy clusters & treeline (`crown_proxy`)
## - `450-1400 m`: forest belt geometry & coverage (`crown_proxy`)
## - `> 1400 m`  : mountain horizon shading coverage (`crown_proxy`)
func resolve_habitat_lod(
	instance: Dictionary,
	distance_m: float,
	projected_height_px: float
) -> Dictionary:
	var d: float = 0.0
	if is_nan(distance_m):
		d = 0.0
	elif is_inf(distance_m):
		d = 2000.0 if distance_m > 0.0 else 0.0
	else:
		d = maxf(distance_m, 0.0)
	var px: float = 0.0 if (is_nan(projected_height_px) or is_inf(projected_height_px)) else maxf(projected_height_px, 0.0)

	var species_id: String = str(instance.get("species_id", instance.get("entry_id", "")))
	var patch_id: String = str(instance.get("patch_id", ""))
	var layer: int = int(instance.get("layer", LAYER_CANOPY_TREE))
	var tier_raw: String = str(instance.get("tier", ""))
	var canonical_tier: String = _normalize_quality_tier(tier_raw) if not tier_raw.strip_edges().is_empty() else _quality_tier
	var sc: float = maxf(float(instance.get("scale", 1.0)), 0.1)
	var prev_lod: int = int(instance.get("prev_lod", -1))

	var band_index: int = 0
	var band_name: String = "near_full_glb"
	var representation: String = "full_glb_understory"
	if d <= CANOPY_BAND_NEAR_MAX_M:
		band_index = 0
		band_name = "near_full_glb"
		representation = "full_glb_understory"
	elif d <= CANOPY_BAND_MID_MAX_M:
		band_index = 1
		band_name = "mid_multimesh"
		representation = "simplified_multimesh"
	elif d <= CANOPY_BAND_CLUSTER_MAX_M:
		band_index = 2
		band_name = "cluster_treeline"
		representation = "canopy_cluster_treeline"
	elif d <= CANOPY_BAND_BELT_MAX_M:
		band_index = 3
		band_name = "forest_belt"
		representation = "forest_belt_geometry"
	else:
		band_index = 4
		band_name = "horizon_shading"
		representation = "mountain_horizon_shading"

	var qcfg: Dictionary = QUALITY_TIERS.get(canonical_tier, QUALITY_TIERS["High"]) as Dictionary
	var base_albedo: Color = _resolve_species_continuous_albedo(species_id, layer)
	var band_albedo: Color = _compute_band_continuous_albedo(base_albedo, band_index)

	var base_width_m: float = _resolve_species_base_crown_width_m(species_id, layer, instance, sc)
	var canopy_height_m: float = _resolve_species_canopy_height_m(species_id, layer, instance, sc)

	var lod_index: int = LOD_0
	var lod_tag: String = "lod0"
	var is_crown_proxy: bool = false
	var is_grass_card: bool = (layer == LAYER_GRASS_CLUMP)
	var use_full_glb: bool = false
	var is_visible: bool = true
	var casts_shadow: bool = false
	var alpha_scissor: bool = false
	var crown_width_m: float = base_width_m

	if is_grass_card:
		var grass_draw: float = float(qcfg.get("grass_draw_dist_m", 46.0))
		lod_index = LOD_0
		lod_tag = "grass_card"
		is_crown_proxy = false
		use_full_glb = false
		is_visible = (d <= grass_draw)
		casts_shadow = false
		alpha_scissor = true
		crown_width_m = base_width_m
	else:
		if d <= CANOPY_BAND_NEAR_MAX_M:
			# WP-070-N strict near-field contract: 0-35 m MUST use true LOD0 / full GLB,
			# NEVER falling back to simplified crown_proxy.
			lod_index = LOD_0
			lod_tag = "lod0"
			is_crown_proxy = false
			use_full_glb = true
			casts_shadow = bool(qcfg.get("near_tree_shadows", true)) and (layer in [LAYER_CANOPY_TREE, LAYER_SAPLING, LAYER_BOULDER])
		elif d <= CANOPY_BAND_MID_MAX_M:
			# 35-120 m: simplified real MultiMesh (LOD1 or LOD2, never crown_proxy).
			var mid_split_m: float = 72.0
			if prev_lod == LOD_1:
				mid_split_m += LOD_HYSTERESIS_M
			elif prev_lod == LOD_2:
				mid_split_m -= LOD_HYSTERESIS_M
			lod_index = LOD_1 if (d <= mid_split_m or px >= 88.0) else LOD_2
			lod_tag = str(LOD_TAGS.get(lod_index, "lod1"))
			is_crown_proxy = false
			use_full_glb = true
			casts_shadow = bool(qcfg.get("near_tree_shadows", true)) and (layer in [LAYER_CANOPY_TREE, LAYER_BOULDER])
		else:
			# > 120 m: cluster treeline (120-450 m), forest belt (450-1400 m), horizon (> 1400 m).
			lod_index = LOD_CROWN_PROXY
			lod_tag = "crown_proxy"
			is_crown_proxy = true
			use_full_glb = false
			casts_shadow = bool(qcfg.get("proxy_shadows", false)) and (layer == LAYER_CANOPY_TREE) and (band_index == 2)
		alpha_scissor = (layer == LAYER_WILDFLOWER and is_crown_proxy)
		crown_width_m = _resolve_species_lod_crown_width_m(species_id, layer, lod_index, band_index, base_width_m, sc)

	return {
		"species_id": species_id,
		"patch_id": patch_id,
		"layer": layer,
		"tier": canonical_tier,
		"distance_m": d,
		"projected_height_px": px,
		"band_index": band_index,
		"band_name": band_name,
		"representation": representation,
		"lod_index": lod_index,
		"lod_tag": lod_tag,
		"use_full_glb": use_full_glb,
		"is_crown_proxy": is_crown_proxy,
		"is_grass_card": is_grass_card,
		"visible": is_visible,
		"cast_shadow": casts_shadow,
		"alpha_scissor": alpha_scissor,
		"crown_width_m": crown_width_m,
		"crown_radius_m": crown_width_m * 0.5,
		"canopy_height_m": canopy_height_m,
		"albedo_color": band_albedo,
		"base_albedo_color": base_albedo,
	}


## Audit crown-width continuity (<= 12% adjacent delta) and same-species albedo continuity
## across all LODs and 5 Astra §8.2 distance bands for a cached species.
func audit_species_lod_continuity(species_id: String, layer: int = LAYER_CANOPY_TREE) -> Dictionary:
	var sample_distances: Array[float] = [12.0, 35.0, 75.0, 240.0, 850.0, 1750.0]
	var sample_px: Array[float] = [320.0, 140.0, 70.0, 26.0, 8.0, 3.0]
	var bands_out: Array[Dictionary] = []
	var max_width_delta: float = 0.0
	var max_color_delta: float = 0.0
	var any_near_proxy: bool = false

	for i: int in range(sample_distances.size()):
		var res: Dictionary = resolve_habitat_lod(
			{"species_id": species_id, "layer": layer, "scale": 1.0},
			sample_distances[i],
			sample_px[i]
		)
		bands_out.append(res)
		if sample_distances[i] <= CANOPY_BAND_NEAR_MAX_M and bool(res.get("is_crown_proxy", false)):
			any_near_proxy = true
		if i > 0:
			var prev: Dictionary = bands_out[i - 1]
			var w0: float = maxf(float(prev.get("crown_width_m", 1.0)), 1e-4)
			var w1: float = maxf(float(res.get("crown_width_m", 1.0)), 1e-4)
			var wd: float = maxf(absf(w1 - w0) / w0, absf(w0 - w1) / w1)
			max_width_delta = maxf(max_width_delta, wd)
			var c0: Color = prev.get("albedo_color", Color.WHITE) as Color
			var c1: Color = res.get("albedo_color", Color.WHITE) as Color
			var cd: float = Vector3(c1.r - c0.r, c1.g - c0.g, c1.b - c0.b).length()
			max_color_delta = maxf(max_color_delta, cd)

	return {
		"species_id": species_id,
		"layer": layer,
		"any_near_35m_crown_proxy": any_near_proxy,
		"max_adjacent_crown_width_delta": max_width_delta,
		"max_adjacent_color_delta": max_color_delta,
		"passes_crown_width_gate": max_width_delta <= MAX_ADJACENT_CROWN_WIDTH_DELTA + 1e-6,
		"passes_color_gate": max_color_delta <= MAX_ADJACENT_COLOR_DELTA + 1e-6,
		"samples": bands_out,
	}


## Return structured asset-intrinsic flora defect records logged for Helium handoff
## (engineering seat never resculpts catalog assets in place).
func get_asset_defect_diagnostics() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for d: Dictionary in _asset_defect_diagnostics:
		out.append(d.duplicate(true))
	return out


func clear_asset_defect_diagnostics() -> void:
	_asset_defect_diagnostics.clear()
	_asset_defect_keys.clear()


## Configure optional Godot-side spatial exclusion masks (`paved_roads`, `paved_polygons`,
## `retaining_walls`, `water_polygons`, `water_datum_y_m`, `shore_buffer_m`) enforced during
## `apply_habitat_tile` and `is_point_excluded`.
func set_exclusion_masks(masks: Dictionary) -> void:
	_exclusion_masks = masks.duplicate(true)


func set_vegetation_exclusion_query(query: Callable) -> void:
	_vegetation_exclusion_query = query


func clear_exclusion_masks() -> void:
	_exclusion_masks.clear()
	_excluded_by_mask_count = 0


func is_point_excluded(world_pos: Vector3, clearance_r: float = 0.25) -> Dictionary:
	if _vegetation_exclusion_query.is_valid() and bool(_vegetation_exclusion_query.call(world_pos, clearance_r)):
		return {"excluded": true, "reason": "terrain_footprint"}
	return _is_point_excluded_by_masks(world_pos, clearance_r)


func _is_point_excluded_by_masks(world_pos: Vector3, clearance_r: float) -> Dictionary:
	if _exclusion_masks.is_empty():
		return {"excluded": false, "reason": ""}
	var r: float = maxf(clearance_r, 0.0)

	if _exclusion_masks.has("water_datum_y_m"):
		var datum_y: float = float(_exclusion_masks["water_datum_y_m"])
		var shore_buf: float = maxf(float(_exclusion_masks.get("shore_buffer_m", 0.35)), 0.0)
		if world_pos.y <= datum_y + shore_buf:
			return {"excluded": true, "reason": "water_body"}

	var water_polys: Array = _exclusion_masks.get("water_polygons", []) as Array
	for wp_v: Variant in water_polys:
		var poly: Array = wp_v as Array
		if _point_in_or_near_poly_xz(world_pos.x, world_pos.z, poly, r + float(_exclusion_masks.get("shore_buffer_m", 0.35))):
			return {"excluded": true, "reason": "water_body"}

	var wall_segs: Array = _exclusion_masks.get("retaining_walls", []) as Array
	for w_v: Variant in wall_segs:
		var w: Dictionary = w_v as Dictionary
		var pts: Array = w.get("polyline_xz", []) as Array
		var fhw: float = maxf(float(w.get("footing_half_width_m", 1.35)), 0.5) + r
		var min_y: float = float(w.get("base_y_m", -1e6)) - 2.0
		var max_y: float = float(w.get("top_y_m", 1e6)) + 3.0
		if world_pos.y < min_y or world_pos.y > max_y:
			continue
		if _point_near_polyline_xz(world_pos.x, world_pos.z, pts, fhw):
			return {"excluded": true, "reason": "retaining_wall_footing"}

	var paved_roads: Array = _exclusion_masks.get("paved_roads", []) as Array
	for r_v: Variant in paved_roads:
		var rd: Dictionary = r_v as Dictionary
		var pts: Array = rd.get("polyline_xz", []) as Array
		var hw: float = maxf(float(rd.get("half_width_m", 3.0)), 0.5) + maxf(float(rd.get("curb_margin_m", 0.35)), 0.0) + r
		if _point_near_polyline_xz(world_pos.x, world_pos.z, pts, hw):
			return {"excluded": true, "reason": "paved_road"}

	var paved_polys: Array = _exclusion_masks.get("paved_polygons", []) as Array
	for pp_v: Variant in paved_polys:
		var poly: Array = pp_v as Array
		if _point_in_or_near_poly_xz(world_pos.x, world_pos.z, poly, r):
			return {"excluded": true, "reason": "cobble_paving"}

	var building_fps: Array = _exclusion_masks.get("building_footprints", []) as Array
	for bf_v: Variant in building_fps:
		if bf_v is Array:
			var bfa: Array = bf_v as Array
			if bfa.size() == 4 and not (bfa[0] is Array):
				if world_pos.x >= float(bfa[0]) - r and world_pos.x <= float(bfa[2]) + r and world_pos.z >= float(bfa[1]) - r and world_pos.z <= float(bfa[3]) + r:
					return {"excluded": true, "reason": "building_footprint"}
			elif _point_in_or_near_poly_xz(world_pos.x, world_pos.z, bfa, r):
				return {"excluded": true, "reason": "building_footprint"}
		elif bf_v is Dictionary:
			var bfd: Dictionary = bf_v as Dictionary
			if bfd.has("polygon_xz") and _point_in_or_near_poly_xz(world_pos.x, world_pos.z, bfd["polygon_xz"] as Array, r):
				return {"excluded": true, "reason": "building_footprint"}
			elif bfd.has("min_x") and bfd.has("max_x") and bfd.has("min_z") and bfd.has("max_z"):
				if world_pos.x >= float(bfd["min_x"]) - r and world_pos.x <= float(bfd["max_x"]) + r and world_pos.z >= float(bfd["min_z"]) - r and world_pos.z <= float(bfd["max_z"]) + r:
					return {"excluded": true, "reason": "building_footprint"}

	var settlement_pads: Array = _exclusion_masks.get("settlement_pads", []) as Array
	for sp_v: Variant in settlement_pads:
		if sp_v is Dictionary:
			var spd: Dictionary = sp_v as Dictionary
			var rad: float = maxf(float(spd.get("radius_m", 0.0)), 0.0) + r
			var c_v: Variant = spd.get("center_xz", null)
			var cx: float = float(spd.get("x", 0.0))
			var cz: float = float(spd.get("z", 0.0))
			if c_v is Array and (c_v as Array).size() >= 2:
				cx = float((c_v as Array)[0])
				cz = float((c_v as Array)[1])
			elif c_v is Vector2:
				cx = (c_v as Vector2).x
				cz = (c_v as Vector2).y
			if Vector2(world_pos.x - cx, world_pos.z - cz).length_squared() <= rad * rad:
				return {"excluded": true, "reason": "settlement_pad"}

	var rivers_m: Array = _exclusion_masks.get("rivers", []) as Array
	for rv_v: Variant in rivers_m:
		if rv_v is Dictionary:
			var rvd: Dictionary = rv_v as Dictionary
			var pts: Array = rvd.get("polyline_xz", rvd.get("points", [])) as Array
			var hw: float = maxf(float(rvd.get("half_width_m", float(rvd.get("width_m", 12.0)) * 0.5)), 1.0) + float(_exclusion_masks.get("shore_buffer_m", 0.5)) + r
			if _point_near_polyline_xz(world_pos.x, world_pos.z, pts, hw):
				return {"excluded": true, "reason": "river_channel"}

	return {"excluded": false, "reason": ""}


## Generalized built-clearing detector (hamlet courtyards, town yards, palisaded monster lairs).
## Uses only `_vegetation_exclusion_query` with O(1) broad-phase skip in open wilderness:
## requires tight enclosure (<= 18m probe reach, >= 2 opposite axes AND >= 5 of 8 surrounding rays)
## so open woodland between parallel roads (~55m apart) is NEVER falsely cleared.
func _is_inside_built_clearing(pos: Vector3) -> bool:
	if not _vegetation_exclusion_query.is_valid():
		return false
	if not bool(_vegetation_exclusion_query.call(pos, 18.0)):
		return false
	var axes: Array[Vector2] = [
		Vector2(1.0, 0.0),
		Vector2(0.0, 1.0),
		Vector2(0.70710678, 0.70710678),
		Vector2(0.70710678, -0.70710678),
	]
	var opposite_pairs: int = 0
	var total_dir_hits: int = 0
	for axis: Vector2 in axes:
		var hit_pos: bool = false
		var hit_neg: bool = false
		for d_m: float in [6.0, 12.0, 18.0]:
			if not hit_pos:
				var p_pos := Vector3(pos.x + axis.x * d_m, pos.y, pos.z + axis.y * d_m)
				if bool(_vegetation_exclusion_query.call(p_pos, 3.4)):
					hit_pos = true
			if not hit_neg:
				var p_neg := Vector3(pos.x - axis.x * d_m, pos.y, pos.z - axis.y * d_m)
				if bool(_vegetation_exclusion_query.call(p_neg, 3.4)):
					hit_neg = true
			if hit_pos and hit_neg:
				break
		if hit_pos:
			total_dir_hits += 1
		if hit_neg:
			total_dir_hits += 1
		if hit_pos and hit_neg:
			opposite_pairs += 1
	return opposite_pairs >= 2 and total_dir_hits >= 5


func get_species_lod_cache_info(species_id: String) -> Dictionary:
	if not _species_cache.has(species_id):
		return {"ok": false, "species_id": species_id}
	var proto: Dictionary = _species_cache[species_id] as Dictionary
	var ref_aabb: AABB = proto.get("bounds", AABB()) as AABB
	var lod_map: Dictionary = _species_lod_mesh_cache.get(species_id, {}) as Dictionary
	var lods_out: Dictionary = {}
	var max_ratio_delta: float = 0.0
	for l_idx: int in [LOD_0, LOD_1, LOD_2]:
		var lrec: Dictionary = lod_map.get(l_idx, {}) as Dictionary
		var laabb: AABB = lrec.get("aabb", ref_aabb) as AABB
		var delta: float = _compute_aabb_ratio_delta(ref_aabb, laabb)
		max_ratio_delta = maxf(max_ratio_delta, delta)
		lods_out[l_idx] = {
			"tris": int(lrec.get("tris", 0)),
			"part_count": (lrec.get("parts", []) as Array).size(),
			"source_lod": int(lrec.get("source_lod", l_idx)),
			"aabb_size": laabb.size,
			"aabb_pos": laabb.position,
			"ratio_delta": delta,
		}
	var proxy_out: Dictionary = {}
	for layer_i: int in [LAYER_CANOPY_TREE, LAYER_SAPLING, LAYER_SHRUB, LAYER_BOULDER, LAYER_WILDFLOWER]:
		var pkey: String = "%s::%d" % [species_id, layer_i]
		if _proxy_mesh_cache.has(pkey):
			var prec: Dictionary = _proxy_mesh_cache[pkey] as Dictionary
			var pm: Mesh = prec.get("mesh", null) as Mesh
			var pxf: Transform3D = prec.get("local_xform", Transform3D.IDENTITY) as Transform3D
			var paabb: AABB = _transform_aabb(pm.get_aabb(), pxf) if pm != null else ref_aabb
			var pdelta: float = _compute_aabb_ratio_delta(ref_aabb, paabb)
			max_ratio_delta = maxf(max_ratio_delta, pdelta)
			proxy_out[layer_i] = {
				"tris": int(prec.get("tris", 0)),
				"aabb_size": paabb.size,
				"aabb_pos": paabb.position,
				"ratio_delta": pdelta,
			}
	return {
		"ok": true,
		"species_id": species_id,
		"hydrated_from": str(proto.get("hydrated_from", "fallback")),
		"ref_aabb_size": ref_aabb.size,
		"ref_aabb_pos": ref_aabb.position,
		"lods": lods_out,
		"proxies": proxy_out,
		"max_aabb_ratio_delta": max_ratio_delta,
	}


func update_focus_position(
	world_pos: Vector3,
	fov_deg: float = -1.0,
	viewport_h: float = -1.0
) -> void:
	if not world_pos.is_finite():
		return
	var old_focus: Vector3 = _focus_position
	var old_fov: float = _camera_fov_deg
	var old_viewport: float = _viewport_height_px
	var had_explicit_focus: bool = _has_explicit_focus
	_focus_position = world_pos
	_has_explicit_focus = true
	if not is_nan(fov_deg) and fov_deg > 0.0:
		_camera_fov_deg = clampf(fov_deg, 20.0, 140.0)
	if not is_nan(viewport_h) and viewport_h > 0.0:
		_viewport_height_px = clampf(viewport_h, 240.0, 4320.0)
	if not _has_explicit_trample_pos:
		_player_trample_pos = world_pos
		_push_player_trample_uniforms(world_pos)
	if _midfield_enabled and _midfield_sampler_fn.is_valid():
		sync_midfield_canopy_band(world_pos, _quality_tier)
	if _grass_carpet_enabled and _grass_carpet_sampler_fn.is_valid():
		sync_grass_carpet(world_pos, _quality_tier)
	if _live_budget_enabled and had_explicit_focus and old_focus == world_pos and old_fov == _camera_fov_deg and old_viewport == _viewport_height_px:
		return
	_refresh_quality_and_budget()


func set_quality_tier(tier: String) -> void:
	var canonical: String = _normalize_quality_tier(tier)
	if canonical != _quality_tier:
		_cancel_budget_replan()
		_reset_lod_hysteresis_state()
	_quality_tier = canonical
	_refresh_quality_and_budget()


## Instantiate a deterministic v0.5.0 habitat tile packet into batched
## `MultiMeshInstance3D` nodes (real baked catalog `.glb` near + lightweight
## voxel-crown proxy far) with headless transform & authoritative ID sidecars.
## Rejects stale packets (`packet.revision < current_revision`) by returning `null`.
func apply_habitat_tile(
	packet: Dictionary,
	revision: int,
	hydrator: Object = null,
	support_fn: Callable = Callable(),
	profile_usec: Variant = null
) -> Node3D:
	# Without a live install job the shared builder runs through all stages immediately.
	return call("_install_habitat_tile", packet, revision, hydrator, support_fn, profile_usec) as Node3D


func begin_live_tile_install(
	packet: Dictionary, revision: int, hydrator: Object, support_fn: Callable, profile_usec: Variant = null
) -> bool:
	if _tile_install != null:
		return false
	_tile_install = TileInstall.new()
	_tile_install.profile_usec = profile_usec
	_build_live_tile(packet, revision, hydrator, support_fn, _tile_install)
	return true


func _build_live_tile(
	packet: Dictionary, revision: int, hydrator: Object, support_fn: Callable, install: TileInstall
) -> void:
	if not (await install.checkpoint()):
		return
	var result: Node3D = await _install_habitat_tile(packet, revision, hydrator, support_fn, null, install)
	if not install.cancelled:
		install.node = result
		install.complete = true


func pump_live_tile_install(deadline_usec: int) -> bool:
	if _tile_install == null:
		return true
	if not _tile_install.complete and Time.get_ticks_usec() < deadline_usec:
		_tile_install.deadline_usec = deadline_usec
		_tile_install.resume.emit()
	return _tile_install.complete


func take_live_tile_install() -> Node3D:
	if _tile_install == null or not _tile_install.complete:
		return null
	var node: Node3D = _tile_install.node
	_tile_install = null
	return node


func cancel_live_tile_install() -> void:
	if _tile_install == null:
		return
	var install: TileInstall = _tile_install
	_tile_install = null
	install.cancelled = true
	if not install.complete:
		install.resume.emit()
	if is_instance_valid(install.node) and install.node.get_parent() == null:
		install.node.free()


func _install_habitat_tile(
	packet: Dictionary, revision: int, hydrator: Object, support_fn: Callable,
	profile_usec: Variant, install: TileInstall = null
) -> Node3D:
	if packet.is_empty():
		return null
	if packet.has("ok") and not bool(packet.get("ok", false)):
		return null

	var pkt_rev: int = int(packet.get("revision", revision))
	var effective_rev: int = mini(revision, pkt_rev) if packet.has("revision") else revision
	if effective_rev < _current_revision:
		_rejected_stale_count += 1
		if not _cached_stats.is_empty():
			_cached_stats["rejected_stale_packets"] = _rejected_stale_count
		return null
	var tile_x: int = int(packet.get("tile_x", 0))
	var tile_z: int = int(packet.get("tile_z", 0))
	var tile_size_m: float = maxf(float(packet.get("tile_size_m", 32.0)), 1.0)
	var tile_key: String = "%d_%d" % [tile_x, tile_z]
	var plan_digest: String = str(packet.get("plan_digest", ""))
	var use_ecological_zones: bool = not plan_digest.is_empty() and plan_digest == _ecological_plan_digest

	var active_hydrator: Object = _resolve_active_hydrator(hydrator)
	var active_support: Callable = support_fn if support_fn.is_valid() else _support_fn
	var profile_live: bool = install != null and install.profile_usec is Dictionary
	var start_usec: int = Time.get_ticks_usec() if profile_live else 0
	_ensure_shared_resources()
	if profile_live:
		_add_install_time("terrain_habitat_shared_resources", Time.get_ticks_usec() - start_usec)

	var raw_ids: PackedInt64Array = _as_packed_i64(packet.get("instance_ids", PackedInt64Array()))
	var raw_species: PackedStringArray = _as_packed_str(packet.get("species_ids", PackedStringArray()))
	var raw_layers: PackedInt32Array = _as_packed_i32(packet.get("layers", PackedInt32Array()))
	var raw_positions: PackedVector3Array = _as_packed_vec3(packet.get("positions", PackedVector3Array()))
	var raw_yaws: PackedFloat32Array = _as_packed_f32(packet.get("rotations_y", PackedFloat32Array()))
	var raw_scales: PackedFloat32Array = _as_packed_f32(packet.get("scales", PackedFloat32Array()))
	var raw_crowns: PackedFloat32Array = _as_packed_f32(packet.get("crown_radii", PackedFloat32Array()))
	var raw_slopes: PackedFloat32Array = _as_packed_f32(packet.get("ground_slopes_rad", PackedFloat32Array()))

	var count: int = mini(
		mini(raw_ids.size(), raw_species.size()),
		mini(raw_layers.size(), raw_positions.size())
	)

	var ids: PackedInt64Array = PackedInt64Array()
	var species: PackedStringArray = PackedStringArray()
	var layers: PackedInt32Array = PackedInt32Array()
	var positions: PackedVector3Array = PackedVector3Array()
	var yaws: PackedFloat32Array = PackedFloat32Array()
	var scales: PackedFloat32Array = PackedFloat32Array()
	var crowns: PackedFloat32Array = PackedFloat32Array()
	var slopes: PackedFloat32Array = PackedFloat32Array()

	# Group instances by (layer, species_id) while preserving deterministic ordering and
	# enforcing active exclusion masks (paved roads, retaining-wall footings, water bodies).
	var group_keys: Array[String] = []
	var groups: Dictionary = {}  # gkey -> Dictionary{layer, species_id, indices}
	var layer_counts: Array[int] = [0, 0, 0, 0, 0, 0]
	var accepted_idx: int = 0
	var stage_start: int = Time.get_ticks_usec() if profile_usec is Dictionary else 0
	var exclusion_usec: int = 0
	var support_usec: int = 0

	var packet_biome: String = str(packet.get("biome_id", packet.get("biome", "whispering_forest")))
	if FloraPolicy.owner_of(&"capital_relief_near", true, &"habitat_canopy") != &"seed_micro_landscape_runtime":
		return null

	# Live procedural tiles (> 24 raw instances) enforce natural micro-voxel spacing, built-clearing
	# exclusion (hamlet courtyards, roads, palisaded lairs), and breathable meadow clusters while
	# keeping small synthetic test fixtures 100% deterministic.
	var live_tile_polish: bool = count > 24
	var shrub_cells: Dictionary = {}
	var boulder_cells: Dictionary = {}
	var sapling_cells: Dictionary = {}

	const COASTAL_CANOPY_FALLBACKS: Array[String] = [
		"c10_cst_windbent_coastal_palm",
		"c10_alp_cliff_welcome_pine",
		"eco_can_coastal_sea_buckthorn_windbent",
		"eco_can_scots_pine_windswept_crown",
	]
	for i: int in range(count):
		if install != null and (i & 127) == 0:
			if profile_live:
				_add_install_time("terrain_habitat_exclusion", exclusion_usec)
				_add_install_time("terrain_habitat_root_support", support_usec)
				exclusion_usec = 0
				support_usec = 0
			if not (await install.checkpoint()):
				return null
		var iid: int = raw_ids[i]
		var sp: String = raw_species[i]
		var lyr: int = raw_layers[i]
		var pos: Vector3 = raw_positions[i]
		var biome_s: String = _resolve_habitat_biome_at(pos, packet_biome, use_ecological_zones)
		var lyr_sn: StringName = _habitat_layer_name(lyr)
		var pzone: StringName = FloraPolicy.zone_at(Vector2(pos.x, pos.z), {"biome": biome_s, "elevation_m": pos.y})
		if not FloraPolicy.admit(StringName(sp), StringName(biome_s), pzone, lyr_sn, pos.y):
			var is_intertidal_coastal: bool = FloraPolicy.is_coastal_biome_or_zone(StringName(biome_s), pzone) \
				or (is_finite(pos.y) and pos.y < FloraPolicy.COASTAL_INTERTIDAL_ELEVATION_M)
			if is_intertidal_coastal and lyr in [LAYER_CANOPY_TREE, LAYER_SAPLING]:
				sp = COASTAL_CANOPY_FALLBACKS[posmod(int(iid), COASTAL_CANOPY_FALLBACKS.size())]
			elif is_intertidal_coastal and lyr == LAYER_SHRUB:
				sp = "eco_can_coastal_sea_buckthorn_windbent"
			else:
				sp = FloraPolicy.resolve_admitted_species(StringName(sp), StringName(biome_s), pzone, lyr_sn, pos.y)
		var yaw: float = raw_yaws[i] if i < raw_yaws.size() else 0.0
		var sc: float = maxf(raw_scales[i] if i < raw_scales.size() else 1.0, 0.1)
		var cr: float = raw_crowns[i] if i < raw_crowns.size() else (3.2 * sc)
		var sl: float = raw_slopes[i] if i < raw_slopes.size() else 0.0
		if rad_to_deg(sl) > 32.0:
			continue
		var excl_r: float = clampf(cr * 0.25, 0.25, 1.5) if lyr in [LAYER_CANOPY_TREE, LAYER_SAPLING] else clampf(0.35 * sc, 0.20, 1.2)
		if live_tile_polish:
			if lyr == LAYER_SHRUB or lyr == LAYER_BOULDER:
				excl_r = maxf(excl_r, 3.20)
			elif lyr == LAYER_CANOPY_TREE or lyr == LAYER_SAPLING:
				excl_r = maxf(excl_r, 2.40)
		# Spatial footprints apply at every elevation. Check before requesting live support.
		if _vegetation_exclusion_query.is_valid():
			start_usec = Time.get_ticks_usec() if profile_live else 0
			var excluded: bool = bool(_vegetation_exclusion_query.call(pos, excl_r))
			if not excluded and live_tile_polish and lyr in [LAYER_CANOPY_TREE, LAYER_SAPLING, LAYER_SHRUB, LAYER_BOULDER]:
				excluded = _is_inside_built_clearing(pos)
			if profile_live:
				exclusion_usec += Time.get_ticks_usec() - start_usec
			if excluded:
				_excluded_by_mask_count += 1
				continue

		# Prevent wall-to-wall shrub/boulder/sapling crowding on dense live tiles: keep organically
		# clumped micro-voxel understory pockets with clear meadow/forest breathing room.
		if live_tile_polish and lyr == LAYER_SHRUB:
			var pocket_n: float = _ground_cover_noise.get_noise_2d(pos.x * 0.85 + 17.3, pos.z * 0.85 - 23.1)
			if pocket_n < -0.22:
				continue
			var scell := Vector2i(floori(pos.x / 3.0), floori(pos.z / 3.0))
			if shrub_cells.has(scell):
				continue
			shrub_cells[scell] = true
		elif live_tile_polish and lyr == LAYER_BOULDER:
			var bcell := Vector2i(floori(pos.x / 3.8), floori(pos.z / 3.8))
			if boulder_cells.has(bcell):
				continue
			boulder_cells[bcell] = true
		elif live_tile_polish and lyr == LAYER_SAPLING:
			var pcell := Vector2i(floori(pos.x / 4.2), floori(pos.z / 4.2))
			if sapling_cells.has(pcell):
				continue
			sapling_cells[pcell] = true

		if active_support.is_valid():
			start_usec = Time.get_ticks_usec() if profile_live else 0
			var resampled: Dictionary = _eval_support_callback(active_support, pos)
			if profile_live:
				support_usec += Time.get_ticks_usec() - start_usec
			if bool(resampled.get("ok", false)):
				var sup_y: float = float(resampled["y_m"])
				var eff_slope: float = float(resampled.get("slope_rad", sl))
				var sup_nrm_y: float = 1.0
				if resampled.has("normal") and resampled["normal"] is Vector3:
					var sn: Vector3 = (resampled["normal"] as Vector3)
					if sn.length_squared() > 1e-6:
						sup_nrm_y = sn.normalized().y
				if rad_to_deg(eff_slope) > 32.0 or sup_nrm_y < 0.848:
					continue
				var embed_m: float = _compute_root_embedment_m(lyr, eff_slope, iid)
				pos.y = sup_y - embed_m
				sl = eff_slope
				# Re-check FloraPolicy with resampled ground elevation so shoreline drops below 5m
				# never admit broad-leaf oaks, birches, maples, or weeping willows.
				pzone = FloraPolicy.zone_at(Vector2(pos.x, pos.z), {"biome": biome_s, "elevation_m": sup_y})
				if not FloraPolicy.admit(StringName(sp), StringName(biome_s), pzone, lyr_sn, sup_y):
					var is_intertidal_sup: bool = FloraPolicy.is_coastal_biome_or_zone(StringName(biome_s), pzone) \
						or (is_finite(sup_y) and sup_y < FloraPolicy.COASTAL_INTERTIDAL_ELEVATION_M)
					if is_intertidal_sup and lyr in [LAYER_CANOPY_TREE, LAYER_SAPLING]:
						sp = COASTAL_CANOPY_FALLBACKS[posmod(int(iid), COASTAL_CANOPY_FALLBACKS.size())]
					elif is_intertidal_sup and lyr == LAYER_SHRUB:
						sp = "eco_can_coastal_sea_buckthorn_windbent"
					else:
						sp = FloraPolicy.resolve_admitted_species(StringName(sp), StringName(biome_s), pzone, lyr_sn, sup_y)

		if not _exclusion_masks.is_empty():
			start_usec = Time.get_ticks_usec() if profile_live else 0
			var excl_res: Dictionary = _is_point_excluded_by_masks(pos, excl_r)
			if profile_live:
				exclusion_usec += Time.get_ticks_usec() - start_usec
			if bool(excl_res.get("excluded", false)):
				_excluded_by_mask_count += 1
				continue

		ids.append(iid)
		species.append(sp)
		layers.append(lyr)
		positions.append(pos)
		yaws.append(yaw)
		scales.append(sc)
		crowns.append(cr)
		slopes.append(sl)

		if lyr >= 0 and lyr < 6:
			layer_counts[lyr] += 1

		var gkey: String = "%d::%s" % [lyr, sp]
		if not groups.has(gkey):
			group_keys.append(gkey)
			groups[gkey] = {
				"layer": lyr,
				"species_id": sp,
				"indices": [],
			}
		((groups[gkey] as Dictionary)["indices"] as Array).append(accepted_idx)
		accepted_idx += 1

	if profile_live:
		_add_install_time("terrain_habitat_exclusion", exclusion_usec)
		_add_install_time("terrain_habitat_root_support", support_usec)
	count = accepted_idx
	if profile_usec is Dictionary:
		var now: int = Time.get_ticks_usec()
		profile_usec["terrain_habitat_ground_and_filter"] = now - stage_start
		stage_start = now

	var tile_node: Node3D = Node3D.new()
	tile_node.visible = not _live_budget_enabled
	if install != null:
		install.node = tile_node
	tile_node.name = "HabitatTile_%s" % tile_key
	tile_node.transform = Transform3D.IDENTITY
	tile_node.set_meta("relief_category", "foliage")
	tile_node.set_meta("habitat_tile_key", tile_key)
	tile_node.set_meta("tile_x", tile_x)
	tile_node.set_meta("tile_z", tile_z)
	tile_node.set_meta("tile_size_m", tile_size_m)
	tile_node.set_meta("revision", effective_rev)
	tile_node.set_meta("authoritative_instance_count", count)

	var batches: Array[Dictionary] = []
	for gkey: String in group_keys:
		if install != null and not (await install.checkpoint()):
			return null
		var g: Dictionary = groups[gkey] as Dictionary
		var lyr: int = int(g["layer"])
		var sp: String = str(g["species_id"])
		var idx_arr: Array = g["indices"] as Array
		if idx_arr.is_empty():
			continue
		start_usec = Time.get_ticks_usec() if profile_live else 0
		var batch: Dictionary = _build_species_batch(
			tile_node,
			tile_key,
			lyr,
			sp,
			idx_arr,
			ids,
			positions,
			yaws,
			scales,
			active_hydrator,
			use_ecological_zones
		)
		if profile_live:
			_add_install_time("terrain_habitat_species_batches", Time.get_ticks_usec() - start_usec)
		if not batch.is_empty():
			batches.append(batch)

	if profile_usec is Dictionary:
		var now: int = Time.get_ticks_usec()
		profile_usec["terrain_habitat_mesh_batches"] = now - stage_start
		stage_start = now
	if install != null and not (await install.checkpoint()):
		return null

	start_usec = Time.get_ticks_usec() if profile_live else 0
	var trunk_body: StaticBody3D = null
	var trunk_shapes: Dictionary = {}  # instance_index -> {shape_node: CollisionShape3D, half_h: float}
	if _enable_trunk_collision and layer_counts[LAYER_CANOPY_TREE] > 0:
		trunk_body = StaticBody3D.new()
		trunk_body.name = "HabitatTrunkColliders_%s" % tile_key
		trunk_body.set_meta("relief_category", "foliage")
		trunk_body.set_meta("habitat_tile_key", tile_key)
		if _live_budget_enabled:
			trunk_body.process_mode = Node.PROCESS_MODE_DISABLED
		tile_node.add_child(trunk_body)
		for i: int in range(count):
			if layers[i] != LAYER_CANOPY_TREE:
				continue
			var sc_t: float = scales[i]
			var tr_r: float = clampf(0.26 * sc_t, 0.18, 0.52)
			var tr_h: float = clampf(3.6 * sc_t, 2.6, 5.4)
			var cs: CollisionShape3D = CollisionShape3D.new()
			cs.name = "TrunkCol_%d" % i
			var cyl: CylinderShape3D = CylinderShape3D.new()
			cyl.radius = tr_r
			cyl.height = tr_h
			cs.shape = cyl
			cs.position = positions[i] + Vector3(0.0, tr_h * 0.5, 0.0)
			cs.set_meta("authoritative_instance_id", ids[i])
			cs.set_meta("species_id", species[i])
			trunk_body.add_child(cs)
			trunk_shapes[i] = {"node": cs, "half_h": tr_h * 0.5}

	var center_xz: Vector2 = Vector2(
		(float(tile_x) + 0.5) * tile_size_m,
		(float(tile_z) + 0.5) * tile_size_m
	)
	var sum_y: float = 0.0
	for i: int in range(count):
		sum_y += positions[i].y
	var mean_y: float = (sum_y / float(count)) if count > 0 else 0.0

	var desired_lods: PackedInt32Array = PackedInt32Array()
	desired_lods.resize(count)
	desired_lods.fill(-1)

	if effective_rev < _current_revision:
		_rejected_stale_count += 1
		tile_node.free()
		return null
	_cancel_budget_replan()
	if _tiles.has(tile_key):
		evict_tile(tile_key)
	_current_revision = effective_rev
	add_child(tile_node)
	_tiles[tile_key] = {
		"tile_key": tile_key,
		"tile_x": tile_x,
		"tile_z": tile_z,
		"tile_size_m": tile_size_m,
		"center_pos": Vector3(center_xz.x, mean_y, center_xz.y),
		"revision": effective_rev,
		"plan_digest": plan_digest,
		"canopy_coverage_pct": float(packet.get("canopy_coverage_pct", 0.0)),
		"node": tile_node,
		"authoritative_instance_ids": ids,
		"species_ids": species,
		"layers": layers,
		"positions": positions,
		"rotations_y": yaws,
		"scales": scales,
		"crown_radii": crowns,
		"ground_slopes_rad": slopes,
		"layer_counts": layer_counts,
		"desired_lods": desired_lods,
		"batches": batches,
		"trunk_body": trunk_body,
		"trunk_shapes": trunk_shapes,
		"trunk_collider_count": trunk_shapes.size(),
	}

	if not _has_explicit_focus:
		_recompute_default_focus_position()
	_refresh_quality_and_budget()
	if profile_usec is Dictionary:
		profile_usec["terrain_habitat_trunks_and_mount"] = Time.get_ticks_usec() - stage_start
	if profile_live:
		_add_install_time("terrain_habitat_trunks_and_mount", Time.get_ticks_usec() - start_usec)
	return tile_node


func _add_install_time(stage: String, elapsed_usec: int) -> void:
	if elapsed_usec > 0:
		var timings: Dictionary = _tile_install.profile_usec
		timings[stage] = int(timings.get(stage, 0)) + elapsed_usec


func evict_tile(tile_key: String) -> void:
	if not _tiles.has(tile_key):
		return
	_cancel_budget_replan()
	var rec: Dictionary = _tiles[tile_key] as Dictionary
	var tnode: Node3D = rec.get("node", null) as Node3D
	_tiles.erase(tile_key)
	if tnode != null and is_instance_valid(tnode):
		if tnode.get_parent() == self:
			remove_child(tnode)
		tnode.free()
	if not _has_explicit_focus:
		_recompute_default_focus_position()
	_refresh_quality_and_budget()


func has_tile(tile_key: String) -> bool:
	return _tiles.has(tile_key)


func get_active_tile_keys() -> PackedStringArray:
	var keys: Array[String] = []
	for k_v: Variant in _tiles.keys():
		keys.append(str(k_v))
	keys.sort()
	return PackedStringArray(keys)


## Live root re-sampling for a loaded habitat tile when authoritative terrain
## chunks stream in or change. Embeds every instance root strictly `[0.08..0.20 m]`
## below the queried support surface and updates MultiMesh GPU buffers, headless
## metadata sidecars, and tree trunk colliders atomically.
func reground_tile(tile_key: String, support_fn: Callable = Callable()) -> Dictionary:
	if not _tiles.has(tile_key):
		return {"ok": false, "error": "tile_not_found", "tile_key": tile_key, "updated_count": 0}
	var cb: Callable = support_fn if support_fn.is_valid() else _support_fn
	if not cb.is_valid():
		return {"ok": false, "error": "invalid_support_callable", "tile_key": tile_key, "updated_count": 0}
	if _budget_replan != null:
		_cancel_budget_replan()
		_budget_dirty = true

	var rec: Dictionary = _tiles[tile_key] as Dictionary
	var ids: PackedInt64Array = rec["authoritative_instance_ids"] as PackedInt64Array
	var layers: PackedInt32Array = rec["layers"] as PackedInt32Array
	var positions: PackedVector3Array = rec["positions"] as PackedVector3Array
	var slopes: PackedFloat32Array = rec["ground_slopes_rad"] as PackedFloat32Array
	var trunk_shapes: Dictionary = rec["trunk_shapes"] as Dictionary

	var updated: int = 0
	var skipped: int = 0
	var min_embed: float = 999.0
	var max_embed: float = 0.0

	for i: int in range(positions.size()):
		var cur_pos: Vector3 = positions[i]
		var res: Dictionary = _eval_support_callback(cb, cur_pos)
		if not bool(res.get("ok", false)):
			skipped += 1
			continue
		var sup_y: float = float(res["y_m"])
		var sl: float = float(res.get("slope_rad", slopes[i]))
		var embed_m: float = _compute_root_embedment_m(layers[i], sl, ids[i])
		var new_y: float = sup_y - embed_m
		positions[i] = Vector3(cur_pos.x, new_y, cur_pos.z)
		slopes[i] = sl
		min_embed = minf(min_embed, embed_m)
		max_embed = maxf(max_embed, embed_m)
		updated += 1

		if trunk_shapes.has(i):
			var ts: Dictionary = trunk_shapes[i] as Dictionary
			var cs: CollisionShape3D = ts.get("node", null) as CollisionShape3D
			var half_h: float = float(ts.get("half_h", 1.8))
			if cs != null and is_instance_valid(cs):
				cs.position = Vector3(cur_pos.x, new_y + half_h, cur_pos.z)

	rec["positions"] = positions
	rec["ground_slopes_rad"] = slopes

	# Refresh every MultiMeshInstance3D & headless metadata sidecar in this tile.
	var batches: Array = rec["batches"] as Array
	for b_v: Variant in batches:
		var batch: Dictionary = b_v as Dictionary
		var idx_arr: PackedInt32Array = batch["instance_indices"] as PackedInt32Array
		var base_y_off: float = float(batch.get("base_y_offset", 0.0))
		var seat_scaled_root: bool = bool(batch["seat_scaled_root"])
		var xforms: Array = batch["transforms"] as Array
		for li: int in range(idx_arr.size()):
			var xf: Transform3D = xforms[li] as Transform3D
			var root_offset: float = base_y_off * xf.basis.y.length() if seat_scaled_root else base_y_off
			xf.origin.y = positions[idx_arr[li]].y + root_offset
			xforms[li] = xf
		batch["transforms"] = xforms
		_sync_batch_bucket_transforms(batch)

	return {
		"ok": true,
		"tile_key": tile_key,
		"updated_count": updated,
		"skipped_count": skipped,
		"min_embed_m": min_embed if updated > 0 else 0.0,
		"max_embed_m": max_embed if updated > 0 else 0.0,
	}


func reground_all_tiles(support_fn: Callable = Callable()) -> Dictionary:
	var total_updated: int = 0
	var total_skipped: int = 0
	var min_embed: float = 999.0
	var max_embed: float = 0.0
	for tk: String in get_active_tile_keys():
		var res: Dictionary = reground_tile(tk, support_fn)
		if bool(res.get("ok", false)):
			var u: int = int(res.get("updated_count", 0))
			total_updated += u
			total_skipped += int(res.get("skipped_count", 0))
			if u > 0:
				min_embed = minf(min_embed, float(res.get("min_embed_m", 0.08)))
				max_embed = maxf(max_embed, float(res.get("max_embed_m", 0.20)))
	return {
		"ok": true,
		"tile_count": _tiles.size(),
		"updated_count": total_updated,
		"skipped_count": total_skipped,
		"min_embed_m": min_embed if total_updated > 0 else 0.0,
		"max_embed_m": max_embed if total_updated > 0 else 0.0,
	}


func get_authoritative_instance_ids() -> PackedInt64Array:
	var all_ids: Array[int] = []
	for tk: String in get_active_tile_keys():
		var rec: Dictionary = _tiles[tk] as Dictionary
		var ids: PackedInt64Array = rec["authoritative_instance_ids"] as PackedInt64Array
		for i: int in range(ids.size()):
			all_ids.append(ids[i])
	all_ids.sort()
	return PackedInt64Array(all_ids)


func get_tile_authoritative_data(tile_key: String) -> Dictionary:
	if not _tiles.has(tile_key):
		return {}
	var rec: Dictionary = _tiles[tile_key] as Dictionary
	return {
		"tile_key": tile_key,
		"tile_x": int(rec["tile_x"]),
		"tile_z": int(rec["tile_z"]),
		"tile_size_m": float(rec["tile_size_m"]),
		"revision": int(rec["revision"]),
		"canopy_coverage_pct": float(rec["canopy_coverage_pct"]),
		"authoritative_instance_ids": rec["authoritative_instance_ids"],
		"species_ids": rec["species_ids"],
		"layers": rec["layers"],
		"positions": rec["positions"],
		"rotations_y": rec["rotations_y"],
		"scales": rec["scales"],
		"crown_radii": rec["crown_radii"],
		"trunk_collider_count": int(rec["trunk_collider_count"]),
	}


func get_active_stats() -> Dictionary:
	if _cached_stats.is_empty() and not has_pending_live_budget():
		_refresh_quality_and_budget()
	_cached_stats["rejected_stale_packets"] = _rejected_stale_count
	_cached_stats["current_revision"] = _current_revision
	return _cached_stats.duplicate(true)


func clear_all() -> void:
	clear_midfield_canopy_band()
	clear_grass_carpet()
	cancel_live_tile_install()
	_cancel_budget_replan()
	_live_budget_enabled = false
	_budget_dirty = false
	var keys: Array = _tiles.keys()
	for k_v: Variant in keys:
		var rec: Dictionary = _tiles[k_v] as Dictionary
		var tnode: Node3D = rec.get("node", null) as Node3D
		if tnode != null and is_instance_valid(tnode):
			if tnode.get_parent() == self:
				remove_child(tnode)
			tnode.free()
	_tiles.clear()
	_species_cache.clear()
	_species_lod_mesh_cache.clear()
	_proxy_mesh_cache.clear()
	_cached_stats.clear()
	_asset_defect_diagnostics.clear()
	_asset_defect_keys.clear()
	_exclusion_masks.clear()
	_atlas_exclusions.clear()
	_excluded_by_mask_count = 0
	_current_revision = 0
	_rejected_stale_count = 0
	_has_explicit_focus = false
	_focus_position = Vector3.ZERO
	_camera_fov_deg = DEFAULT_CAMERA_FOV_DEG
	_viewport_height_px = DEFAULT_VIEWPORT_HEIGHT_PX
	_grass_blade_tex = null
	_grass_wind_mat = null
	_wildflower_wind_mat = null
	_grass_carpet_mat = null
	_proxy_foliage_mat = null
	_proxy_rock_mat = null
	_midfield_canopy_mat = null
	_grass_card_mesh = null
	_wildflower_card_mesh = null
	_grass_carpet_mesh = null
	_midfield_crown_mesh = null
	_grass_card_tris = 0
	_wildflower_card_tris = 0
	_grass_carpet_mesh_tris = 0
	_midfield_crown_tris = 0
	_midfield_sampler_fn = Callable()
	_grass_carpet_sampler_fn = Callable()
	_midfield_enabled = false
	_grass_carpet_enabled = false
	_has_explicit_trample_pos = false
	_player_trample_pos = Vector3(0.0, -10000.0, 0.0)
	if _owned_hydrator != null:
		if _owned_hydrator.has_method("clear_cache"):
			_owned_hydrator.call("clear_cache")
		_owned_hydrator = null


# ==============================================================================
# Internal Batching, Catalog Extraction, Voxel-Crown Proxy & LOD Budget Engine
# ==============================================================================

func _resolve_active_hydrator(explicit_hydrator: Object) -> Object:
	if explicit_hydrator != null:
		return explicit_hydrator
	if _hydrator != null:
		return _hydrator
	if _owned_hydrator == null:
		_owned_hydrator = HYDRATOR_SCRIPT.new() as RefCounted
	return _owned_hydrator


func _normalize_quality_tier(tier: String) -> String:
	var clean: String = tier.strip_edges().to_lower()
	match clean:
		"low":
			return "Low"
		"medium", "med":
			return "Medium"
		"ultra":
			return "Ultra"
		_:
			return "High"


func _recompute_default_focus_position() -> void:
	if _tiles.is_empty():
		_focus_position = Vector3.ZERO
		return
	var acc: Vector3 = Vector3.ZERO
	for rec_v: Variant in _tiles.values():
		acc += (rec_v as Dictionary).get("center_pos", Vector3.ZERO) as Vector3
	_focus_position = acc / float(_tiles.size())


func _build_species_batch(
	tile_node: Node3D,
	tile_key: String,
	layer: int,
	species_id: String,
	idx_arr: Array,
	ids: PackedInt64Array,
	positions: PackedVector3Array,
	yaws: PackedFloat32Array,
	scales: PackedFloat32Array,
	hydrator: Object,
	use_ecological_zones: bool
) -> Dictionary:
	var proto: Dictionary = _resolve_species_prototype(species_id, hydrator)
	var batch_count: int = idx_arr.size()
	var is_grass_card: bool = (layer == LAYER_GRASS_CLUMP)
	var seat_scaled_root: bool = layer == LAYER_SHRUB or layer == LAYER_WILDFLOWER or layer == LAYER_BOULDER
	# Grass tuft cards have their own grounded root origin at y=-0.02..0.0; never inherit an unrelated GLB pivot offset!
	var base_y_off: float = 0.0 if is_grass_card else float(proto.get("base_y_offset", 0.0))
	var ref_aabb: AABB = proto.get("bounds", AABB(Vector3(-1.5, 0.0, -1.5), Vector3(3.0, 5.0, 3.0))) as AABB
	if seat_scaled_root:
		base_y_off = -ref_aabb.position.y
	# Normalize oversized coarse shrub/boulder prototypes down to crisp micro-voxel proportions matching
	# micro-voxel buildings & fences (prevents 3.5-5.6m blocky Lego bushes/boulders in foreground!).
	var prop_norm: float = 1.0
	if layer == LAYER_SHRUB:
		var sh_horiz: float = maxf(ref_aabb.size.x, ref_aabb.size.z)
		var sh_h: float = ref_aabb.size.y
		if sh_horiz > 1.55:
			prop_norm = minf(prop_norm, 1.42 / sh_horiz)
		if sh_h > 1.15:
			prop_norm = minf(prop_norm, 1.05 / sh_h)
		prop_norm = clampf(prop_norm, 0.30, 0.92)
	elif layer == LAYER_BOULDER:
		var bd_horiz: float = maxf(ref_aabb.size.x, ref_aabb.size.z)
		var bd_h: float = ref_aabb.size.y
		if bd_horiz > 1.45:
			prop_norm = minf(prop_norm, 1.32 / bd_horiz)
		if bd_h > 0.95:
			prop_norm = minf(prop_norm, 0.88 / bd_h)
		prop_norm = clampf(prop_norm, 0.36, 0.86)
	var base_extent_m: float = maxf(ref_aabb.size.y, maxf(ref_aabb.size.x, ref_aabb.size.z)) * prop_norm
	if base_extent_m < 0.1:
		base_extent_m = 2.0

	var batch_ids: PackedInt64Array = PackedInt64Array()
	var inst_indices: PackedInt32Array = PackedInt32Array()
	batch_ids.resize(batch_count)
	inst_indices.resize(batch_count)
	var xforms: Array = []
	xforms.resize(batch_count)
	var colors := PackedColorArray()
	var custom_data := PackedColorArray()
	if is_grass_card:
		colors.resize(batch_count)
		custom_data.resize(batch_count)

	for li: int in range(batch_count):
		var ti: int = int(idx_arr[li])
		inst_indices[li] = ti
		batch_ids[li] = ids[ti]
		var p: Vector3 = positions[ti]
		var sc: float = scales[ti]
		if layer == LAYER_SHRUB:
			sc = clampf(sc, 0.72, 1.05) * prop_norm
		elif layer == LAYER_BOULDER:
			sc = clampf(sc, 0.72, 1.02) * prop_norm
		elif layer == LAYER_CANOPY_TREE:
			var is_micro_birch_coastal: bool = (
				species_id.begins_with("c10_bir_")
				or species_id.begins_with("c10_cst_")
				or species_id.begins_with("eco_can_birch_")
			)
			sc = clampf(sc, 0.76, 1.00) if is_micro_birch_coastal else clampf(sc, 0.76, 1.05)
		var render_scale := Vector3.ONE * sc
		if is_grass_card or layer == LAYER_SHRUB or layer == LAYER_WILDFLOWER:
			# Smooth world-space patches persist across stream seams. The ID contributes
			# a smaller amount of variation and does not depend on bucket order or RNG.
			var patch: float = clampf(0.5 + _ground_cover_noise.get_noise_2d(p.x, p.z) * 0.68, 0.0, 1.0)
			var seed: float = float((hash(ids[ti]) & 0xffff) + 1) / 65536.0
			var profile: Array = _ground_cover_profile(p, species_id, use_ecological_zones)
			var shape: Vector2 = profile[0]
			var width: float = minf(shape.x * lerpf(0.88, 1.08, patch), 1.0)
			var height: float = shape.y * lerpf(0.70, 1.12, patch * 0.78 + seed * 0.22)
			if is_grass_card:
				var form: int = int(profile[3])
				match species_id:
					"c10_bir_clover_wildflower_sward":
						form = CARD_SWARD
					"c10_bir_broadleaf_wood_fern_clump":
						form = CARD_FERN
					"c5_flr_streamside_cattail_reed_bed":
						form = CARD_REED
						width *= 0.78
				var shade: Color = (profile[1] as Color).lerp(profile[2] as Color, patch * 0.87 + seed * 0.13)
				colors[li] = shade.srgb_to_linear()
				custom_data[li] = Color(float(form) / float(CARD_ATLAS_COLUMNS), 0.0, 0.0, seed)
			else:
				# The modeled understory retains its PBR colors and crisp micro-voxel proportions.
				width = lerpf(1.0, width, 0.27)
				height = lerpf(1.0, height, 0.35)
			render_scale = Vector3(width, height, width) * sc
		var root_offset: float = base_y_off * render_scale.y if seat_scaled_root else base_y_off
		var basis: Basis = Basis(Vector3.UP, yaws[ti]).scaled(render_scale)
		xforms[li] = Transform3D(basis, Vector3(p.x, p.y + root_offset, p.z))

	var grass_mmi: MultiMeshInstance3D = null
	var lod_tris: Array[int] = [0, 0, 0, 0]

	if is_grass_card:
		# The original eight triangles and existing batch cover all three leaf forms.
		grass_mmi = _create_multimesh_node(
			"Hab_%s_L%d_%s_Grass" % [tile_key, layer, _sanitize_name(species_id)],
			_grass_card_mesh,
			_grass_wind_mat,
			xforms,
			Transform3D.IDENTITY,
			batch_ids,
			species_id,
			str(proto.get("hydrated_from", "fallback")),
			str(proto.get("glb_path", "")),
			layer,
			tile_key,
			"grass_card",
			0,
			true,
			colors,
			custom_data
		)
		grass_mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		tile_node.add_child(grass_mmi)
		lod_tris = [_grass_card_tris, _grass_card_tris, _grass_card_tris, _grass_card_tris]
	else:
		var proxy_spec: Dictionary = _get_or_build_proxy_mesh(species_id, layer, ref_aabb)
		var proxy_t: int = maxi(1, int(proxy_spec.get("tris", 16)))
		var lod_map: Dictionary = _species_lod_mesh_cache.get(species_id, {}) as Dictionary
		for l_idx: int in [LOD_0, LOD_1, LOD_2]:
			var lrec: Dictionary = lod_map.get(l_idx, {}) as Dictionary
			var lparts: Array = lrec.get("parts", []) as Array
			if not lparts.is_empty():
				lod_tris[l_idx] = maxi(1, int(lrec.get("tris", proxy_t)))
			else:
				lod_tris[l_idx] = proxy_t
		lod_tris[LOD_CROWN_PROXY] = proxy_t

	return {
		"tile_node": tile_node,
		"tile_key": tile_key,
		"species_id": species_id,
		"layer": layer,
		"hydrated_from": str(proto.get("hydrated_from", "fallback")),
		"glb_path": str(proto.get("glb_path", "")),
		"base_y_offset": base_y_off,
		"seat_scaled_root": seat_scaled_root,
		"ref_aabb": ref_aabb,
		"base_extent_m": base_extent_m,
		"authoritative_count": batch_count,
		"authoritative_ids": batch_ids,
		"instance_indices": inst_indices,
		"transforms": xforms,
		"grass_mmi": grass_mmi,
		"lod_buckets": {},
		"lod_tris": lod_tris,
		"near_tris_per_inst": lod_tris[LOD_0],
		"proxy_tris_per_inst": lod_tris[LOD_CROWN_PROXY],
		"is_grass_card": is_grass_card,
	}


func _ensure_batch_lod_bucket(batch: Dictionary, lod_idx: int) -> Dictionary:
	var buckets: Dictionary = batch["lod_buckets"] as Dictionary
	if buckets.has(lod_idx):
		return buckets[lod_idx] as Dictionary

	var tile_node: Node3D = batch["tile_node"] as Node3D
	var tile_key: String = str(batch["tile_key"])
	var layer: int = int(batch["layer"])
	var species_id: String = str(batch["species_id"])
	var hsrc: String = str(batch["hydrated_from"])
	var glb_path: String = str(batch["glb_path"])
	var ref_aabb: AABB = batch["ref_aabb"] as AABB

	var mmis: Array[MultiMeshInstance3D] = []
	var part_xforms: Array[Transform3D] = []
	var use_colors: bool = false
	var inst_color: Color = Color.WHITE
	var lod_tag: String = str(LOD_TAGS.get(lod_idx, "crown_proxy"))
	var is_real_glb: bool = false

	if lod_idx in [LOD_0, LOD_1, LOD_2]:
		var lod_map: Dictionary = _species_lod_mesh_cache.get(species_id, {}) as Dictionary
		var lrec: Dictionary = lod_map.get(lod_idx, {}) as Dictionary
		var parts: Array = lrec.get("parts", []) as Array
		if not parts.is_empty():
			is_real_glb = (hsrc != "fallback")
			for pi: int in range(parts.size()):
				var part: Dictionary = parts[pi] as Dictionary
				var pmesh: Mesh = part["mesh"] as Mesh
				var pxf: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
				var suffix: String = ("LOD%d" % lod_idx) if parts.size() == 1 else ("LOD%d_P%d" % [lod_idx, pi])
				var mmi: MultiMeshInstance3D = _create_multimesh_node(
					"Hab_%s_L%d_%s_%s" % [tile_key, layer, _sanitize_name(species_id), suffix],
					pmesh,
					null,
					[],
					pxf,
					PackedInt64Array(),
					species_id,
					hsrc,
					glb_path,
					layer,
					tile_key,
					lod_tag,
					lod_idx,
					false
				)
				mmi.visible = false
				tile_node.add_child(mmi)
				mmis.append(mmi)
				part_xforms.append(pxf)

	if mmis.is_empty():
		var proxy_spec: Dictionary = _get_or_build_proxy_mesh(species_id, layer, ref_aabb)
		var pmesh: Mesh = proxy_spec["mesh"] as Mesh
		var pmat: Material = proxy_spec.get("material", null) as Material
		var pxf: Transform3D = proxy_spec.get("local_xform", Transform3D.IDENTITY) as Transform3D
		use_colors = bool(proxy_spec.get("use_colors", false))
		inst_color = proxy_spec.get("inst_color", Color.WHITE) as Color
		var suffix_p: String = "CrownProxy" if lod_idx == LOD_CROWN_PROXY else ("LOD%d_Fallback" % lod_idx)
		var pmmi: MultiMeshInstance3D = _create_multimesh_node(
			"Hab_%s_L%d_%s_%s" % [tile_key, layer, _sanitize_name(species_id), suffix_p],
			pmesh,
			pmat,
			[],
			pxf,
			PackedInt64Array(),
			species_id,
			hsrc,
			glb_path,
			layer,
			tile_key,
			lod_tag,
			lod_idx,
			use_colors
		)
		pmmi.visible = false
		tile_node.add_child(pmmi)
		mmis.append(pmmi)
		part_xforms.append(pxf)

	var bucket: Dictionary = {
		"lod": lod_idx,
		"mmis": mmis,
		"part_xforms": part_xforms,
		"local_indices": PackedInt32Array(),
		"use_colors": use_colors,
		"inst_color": inst_color,
		"is_real_glb": is_real_glb,
	}
	buckets[lod_idx] = bucket
	return bucket


func _apply_batch_lod_bucket(
	batch: Dictionary,
	lod_idx: int,
	local_indices: PackedInt32Array,
	shadow_setting: GeometryInstance3D.ShadowCastingSetting,
	vis_end_m: float,
	force_rewrite: bool = false
) -> int:
	var buckets: Dictionary = batch["lod_buckets"] as Dictionary
	var k: int = local_indices.size()
	if k <= 0:
		if not buckets.has(lod_idx):
			return 0
		var existing: Dictionary = buckets[lod_idx] as Dictionary
		var prev_idx: PackedInt32Array = existing["local_indices"] as PackedInt32Array
		var ex_mmis: Array = existing["mmis"] as Array
		if prev_idx.is_empty() and not force_rewrite:
			for mmi_v: Variant in ex_mmis:
				var mmi: MultiMeshInstance3D = mmi_v as MultiMeshInstance3D
				if mmi != null and is_instance_valid(mmi):
					mmi.visible = false
			return 0
		for mmi_v: Variant in ex_mmis:
			var mmi: MultiMeshInstance3D = mmi_v as MultiMeshInstance3D
			if mmi == null or not is_instance_valid(mmi):
				continue
			mmi.visible = false
			if mmi.multimesh != null:
				mmi.multimesh.instance_count = 0
				mmi.multimesh.visible_instance_count = 0
			mmi.set_meta("authoritative_instance_ids", PackedInt64Array())
			mmi.set_meta("instance_transforms", [])
			mmi.set_meta("instance_transforms_12", PackedFloat32Array())
			if mmi.has_meta("instance_colors"):
				mmi.remove_meta("instance_colors")
		existing["local_indices"] = PackedInt32Array()
		return 0

	var bucket: Dictionary = _ensure_batch_lod_bucket(batch, lod_idx)
	var mmis: Array = bucket["mmis"] as Array
	var part_xforms: Array = bucket["part_xforms"] as Array
	var prev_indices: PackedInt32Array = bucket["local_indices"] as PackedInt32Array
	var unchanged: bool = (not force_rewrite and prev_indices == local_indices)

	if unchanged:
		for mmi_v: Variant in mmis:
			var mmi: MultiMeshInstance3D = mmi_v as MultiMeshInstance3D
			if mmi == null or not is_instance_valid(mmi):
				continue
			mmi.visible = true
			mmi.visibility_range_begin = 0.0
			mmi.visibility_range_end = vis_end_m
			mmi.cast_shadow = shadow_setting
			if mmi.multimesh != null:
				mmi.multimesh.visible_instance_count = k
		return mmis.size()

	var all_xforms: Array = batch["transforms"] as Array
	var all_ids: PackedInt64Array = batch["authoritative_ids"] as PackedInt64Array
	var sub_xforms: Array = []
	sub_xforms.resize(k)
	var sub_ids: PackedInt64Array = PackedInt64Array()
	sub_ids.resize(k)
	for i: int in range(k):
		var li: int = local_indices[i]
		sub_xforms[i] = all_xforms[li]
		sub_ids[i] = all_ids[li]

	var colors := PackedColorArray()
	if bool(bucket["use_colors"]):
		colors.resize(k)
		colors.fill(bucket["inst_color"] as Color)

	for pi: int in range(mmis.size()):
		var mmi: MultiMeshInstance3D = mmis[pi] as MultiMeshInstance3D
		if mmi == null or not is_instance_valid(mmi) or mmi.multimesh == null:
			continue
		var mm: MultiMesh = mmi.multimesh
		mm.instance_count = k
		mm.visible_instance_count = k
		mmi.visible = true
		mmi.visibility_range_begin = 0.0
		mmi.visibility_range_end = vis_end_m
		mmi.cast_shadow = shadow_setting
		mmi.set_meta("authoritative_instance_ids", sub_ids)
		var part_xf: Transform3D = part_xforms[pi] as Transform3D if pi < part_xforms.size() else Transform3D.IDENTITY
		_write_multimesh_transforms_and_sidecar(mmi, sub_xforms, part_xf, colors)

	bucket["local_indices"] = local_indices.duplicate()
	return mmis.size()


func _sync_batch_bucket_transforms(batch: Dictionary) -> void:
	if bool(batch.get("is_grass_card", false)):
		var gmmi: MultiMeshInstance3D = batch.get("grass_mmi", null) as MultiMeshInstance3D
		if gmmi != null and is_instance_valid(gmmi):
			# Reseating only uploads transforms. The instance color and leaf form stay intact.
			_write_multimesh_transforms_and_sidecar(gmmi, batch["transforms"] as Array, Transform3D.IDENTITY)
		return
	var buckets: Dictionary = batch.get("lod_buckets", {}) as Dictionary
	for lod_v: Variant in buckets.keys():
		var lod_idx: int = int(lod_v)
		var bucket: Dictionary = buckets[lod_v] as Dictionary
		var local_indices: PackedInt32Array = bucket.get("local_indices", PackedInt32Array()) as PackedInt32Array
		if local_indices.is_empty():
			continue
		var mmis: Array = bucket.get("mmis", []) as Array
		var shadow_s: GeometryInstance3D.ShadowCastingSetting = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		var vis_end: float = 480.0
		if not mmis.is_empty() and is_instance_valid(mmis[0]):
			shadow_s = (mmis[0] as MultiMeshInstance3D).cast_shadow
			vis_end = (mmis[0] as MultiMeshInstance3D).visibility_range_end
		_apply_batch_lod_bucket(batch, lod_idx, local_indices, shadow_s, vis_end, true)


func _create_multimesh_node(
	node_name: String,
	mesh: Mesh,
	mat_override: Material,
	xforms: Array,
	part_local_xf: Transform3D,
	auth_ids: PackedInt64Array,
	species_id: String,
	hydrated_from: String,
	glb_path: String,
	layer: int,
	tile_key: String,
	lod_tag: String,
	lod_index: int,
	use_colors: bool,
	instance_colors: PackedColorArray = PackedColorArray(),
	instance_custom: PackedColorArray = PackedColorArray()
) -> MultiMeshInstance3D:
	var count: int = xforms.size()
	var mm: MultiMesh = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = use_colors
	mm.use_custom_data = not instance_custom.is_empty()
	mm.mesh = mesh
	mm.instance_count = count
	mm.visible_instance_count = count

	var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
	mmi.name = node_name
	mmi.multimesh = mm
	if mat_override != null:
		mmi.material_override = mat_override
	mmi.set_meta("relief_category", "foliage")
	mmi.set_meta("entry_id", species_id)
	mmi.set_meta("species_id", species_id)
	mmi.set_meta("hydrated_from", hydrated_from)
	mmi.set_meta("glb_path", glb_path)
	mmi.set_meta("habitat_layer", layer)
	mmi.set_meta("habitat_tile_key", tile_key)
	mmi.set_meta("habitat_lod", lod_tag)
	mmi.set_meta("habitat_lod_index", lod_index)
	mmi.set_meta("lod_level", lod_index)
	mmi.set_meta("authoritative_instance_ids", auth_ids)

	if count > 0:
		_write_multimesh_transforms_and_sidecar(mmi, xforms, part_local_xf, instance_colors, instance_custom)
	else:
		mmi.set_meta("instance_transforms", [])
		mmi.set_meta("instance_transforms_12", PackedFloat32Array())
	return mmi


func _write_multimesh_transforms_and_sidecar(
	mmi: MultiMeshInstance3D,
	xforms: Array,
	part_local_xf: Transform3D,
	instance_colors: PackedColorArray = PackedColorArray(),
	instance_custom: PackedColorArray = PackedColorArray()
) -> void:
	if mmi == null or not is_instance_valid(mmi) or mmi.multimesh == null:
		return
	var mm: MultiMesh = mmi.multimesh
	var count: int = xforms.size()
	var is_identity_part: bool = part_local_xf.is_equal_approx(Transform3D.IDENTITY)
	var stored_xforms: Array = []
	stored_xforms.resize(count)
	var packed12: PackedFloat32Array = PackedFloat32Array()
	packed12.resize(count * 12)
	var write_colors: bool = mm.use_colors and instance_colors.size() == count
	var write_custom: bool = mm.use_custom_data and instance_custom.size() == count

	for i: int in range(count):
		var base_xf: Transform3D = xforms[i] as Transform3D
		var final_xf: Transform3D = base_xf if is_identity_part else (base_xf * part_local_xf)
		mm.set_instance_transform(i, final_xf)
		if write_colors:
			mm.set_instance_color(i, instance_colors[i])
		if write_custom:
			mm.set_instance_custom_data(i, instance_custom[i])
		stored_xforms[i] = final_xf
		var b: Basis = final_xf.basis
		var o: Vector3 = final_xf.origin
		var off: int = i * 12
		packed12[off + 0] = b.x.x
		packed12[off + 1] = b.x.y
		packed12[off + 2] = b.x.z
		packed12[off + 3] = b.y.x
		packed12[off + 4] = b.y.y
		packed12[off + 5] = b.y.z
		packed12[off + 6] = b.z.x
		packed12[off + 7] = b.z.y
		packed12[off + 8] = b.z.z
		packed12[off + 9] = o.x
		packed12[off + 10] = o.y
		packed12[off + 11] = o.z

	# Store BOTH authoritative sidecar keys so SeedReliefProbe (Tier A1 & A2) and
	# headless quality-tier audits recover exact world transforms under Dummy renderer!
	mmi.set_meta("instance_transforms", stored_xforms)
	mmi.set_meta("instance_transforms_12", packed12)
	if write_colors:
		mmi.set_meta("instance_colors", instance_colors)
	if write_custom:
		mmi.set_meta("instance_custom_data", instance_custom)


func _resolve_species_prototype(species_id: String, hydrator: Object) -> Dictionary:
	if _species_cache.has(species_id):
		return _species_cache[species_id] as Dictionary
	var profile_live: bool = _tile_install != null and _tile_install.profile_usec is Dictionary
	var start_usec: int = Time.get_ticks_usec() if profile_live else 0

	var proto: Dictionary = {
		"species_id": species_id,
		"hydrated_from": "fallback",
		"glb_path": "",
		"bounds": AABB(Vector3(-1.5, 0.0, -1.5), Vector3(3.0, 5.0, 3.0)),
		"base_y_offset": 0.0,
		"near_parts": [],
		"near_tris": 0,
		"species_albedo": _species_palette_color(species_id, LAYER_CANOPY_TREE),
		"albedo_extracted": false,
	}

	if hydrator != null and hydrator.has_method("hydrate_asset"):
		var h_opts: Dictionary = {
			"collision": false,
			"as_creature": false,
			"node_name": "HabProto_%s" % _sanitize_name(species_id),
		}
		if not _catalog_override_dir.is_empty():
			var ov_glb: String = _catalog_override_dir.path_join("%s.glb" % species_id)
			if FileAccess.file_exists(ov_glb):
				h_opts["glb_path"] = ov_glb
				var ov_meta: String = _catalog_override_dir.path_join("%s.meta.json" % species_id)
				if FileAccess.file_exists(ov_meta):
					h_opts["meta_path"] = ov_meta
		var hres_v: Variant = hydrator.call(
			"hydrate_asset",
			species_id,
			null,
			Transform3D.IDENTITY,
			h_opts
		)
		if hres_v is Dictionary:
			var hres: Dictionary = hres_v as Dictionary
			var root_node: Node3D = hres.get("node", null) as Node3D
			var hsrc: String = str(hres.get("hydrated_from", "fallback"))
			var glb_path: String = str(hres.get("glb_path", ""))
			var bounds: AABB = hres.get("bounds", AABB()) as AABB
			var lod_nodes: Dictionary = hres.get("lod_nodes", {}) as Dictionary

			proto["hydrated_from"] = hsrc
			proto["glb_path"] = glb_path
			if bounds.size.length_squared() > 1e-4:
				proto["bounds"] = bounds
				if bounds.position.y > 0.02:
					proto["base_y_offset"] = -bounds.position.y

			if root_node != null:
				if hsrc != "fallback":
					# Extract and cache real LOD0, LOD1, and LOD2 sub-meshes per species
					# without duplicating textures or leaking RIDs, normalizing scale bounds
					# to LOD0 so LOD transitions exhibit zero popping or scale jumps.
					var lod_cache_entry: Dictionary = _extract_all_lod_parts(
						species_id,
						root_node,
						lod_nodes,
						proto["bounds"] as AABB
					)
					_species_lod_mesh_cache[species_id] = lod_cache_entry
					var l0_rec: Dictionary = lod_cache_entry.get(LOD_0, {}) as Dictionary
					var l0_aabb: AABB = l0_rec.get("aabb", proto["bounds"]) as AABB
					if l0_aabb.size.length_squared() > 1e-4:
						proto["bounds"] = l0_aabb
						if l0_aabb.position.y > 0.05 or l0_aabb.position.y < -0.15:
							_record_asset_defect(
								species_id,
								"pivot_y_offset",
								"minor",
								"LOD0 mesh base Y pivot offset (%.3f m) compensated at runtime; author pivot at y=0" % l0_aabb.position.y,
								{"aabb_min_y": l0_aabb.position.y, "aabb_size": l0_aabb.size}
							)
						proto["base_y_offset"] = -l0_aabb.position.y if l0_aabb.position.y > 0.02 else 0.0
					var l0_parts: Array = l0_rec.get("parts", []) as Array
					proto["near_parts"] = l0_parts
					proto["near_tris"] = int(l0_rec.get("tris", 0))
					var albedo_info: Dictionary = _extract_species_dominant_albedo(l0_parts, species_id)
					proto["species_albedo"] = albedo_info.get("color", proto["species_albedo"])
					proto["albedo_extracted"] = bool(albedo_info.get("extracted", false))
					if int(proto["near_tris"]) <= 0:
						_record_asset_defect(
							species_id,
							"empty_lod0_geometry",
							"minor",
							"Hydrated GLB contained zero LOD0 triangles",
							{"glb_path": glb_path}
						)
				else:
					_record_asset_defect(
						species_id,
						"missing_or_fallback_glb",
						"minor",
						"Species hydrated via fallback instead of catalog GLB",
						{"glb_path": glb_path}
					)
				root_node.free()

	_species_cache[species_id] = proto
	if profile_live:
		_add_install_time("terrain_habitat_species_hydration", Time.get_ticks_usec() - start_usec)
	return proto


func _extract_all_lod_parts(
	species_id: String,
	root_node: Node3D,
	lod_nodes: Dictionary,
	fallback_bounds: AABB
) -> Dictionary:
	var raw_by_lod: Dictionary = {}
	for lod_idx: int in [LOD_0, LOD_1, LOD_2]:
		var parts: Array[Dictionary] = []
		var group_v: Variant = lod_nodes.get(lod_idx, [])
		if group_v is Array and not (group_v as Array).is_empty():
			for n_v: Variant in (group_v as Array):
				if n_v is Node:
					var rel_xf: Transform3D = _compute_relative_xform(root_node, n_v as Node)
					_collect_meshes_ignoring_visibility(n_v as Node, rel_xf, parts)
		if not parts.is_empty():
			raw_by_lod[lod_idx] = parts

	# Single-mesh GLBs without explicit LOD0/1/2 groups: collect all meshes as LOD0
	# and synthesize clean UV/material-preserving voxel-stepped LOD1 & LOD2 meshes
	# once in the species cache so high-poly single-LOD assets (e.g. 60k-tri willow)
	# participate in adaptive LOD switching without blowing the 250k budget.
	if raw_by_lod.is_empty():
		var all_parts: Array[Dictionary] = []
		_collect_meshes_ignoring_visibility(root_node, Transform3D.IDENTITY, all_parts)
		if not all_parts.is_empty():
			raw_by_lod[LOD_0] = all_parts

	# Track whether the GLB provided an explicit authored LOD1 sub-node before fallback synthesis.
	var has_authored_l1: bool = raw_by_lod.has(LOD_1)
	var l0_tris: int = 0
	if raw_by_lod.has(LOD_0):
		var l0_raw: Array = raw_by_lod[LOD_0] as Array
		for p_v: Variant in l0_raw:
			l0_tris += int((p_v as Dictionary).get("tris", 0))
		if not raw_by_lod.has(LOD_1) and l0_tris >= 8000:
			_record_asset_defect(
				species_id,
				"missing_authored_lod1",
				"minor",
				"High-poly flora GLB (%d tris) missing authored LOD1 sub-node; synthesized voxel LOD1 at runtime" % l0_tris,
				{"lod0_tris": l0_tris}
			)
			var syn1: Array[Dictionary] = _synthesize_voxel_lod_parts(l0_raw, 2.2)
			if not syn1.is_empty():
				raw_by_lod[LOD_1] = syn1
		if not raw_by_lod.has(LOD_2) and l0_tris >= 4000:
			var syn2: Array[Dictionary] = _synthesize_voxel_lod_parts(l0_raw, 5.0)
			if not syn2.is_empty():
				raw_by_lod[LOD_2] = syn2

	# WP-070-N / C27-4B LOD1 fidelity guard: preserve authored micro-voxel LOD1 meshes directly
	# (e.g. hero silver birches at 6k-8.4k tris authored at clean 0.125m lodStep=2) instead of
	# destructively re-cubifying them into 0.29-0.55m Lego blocks via `_synthesize_voxel_lod_parts`.
	# Only compact LOD1 when it is unauthored synthetic fallback or ultra-bloated (> 16,000 tris for
	# hero canopy trees / > 12,000 tris for other authored assets), or if authored LOD1 >= LOD0 tris.
	if raw_by_lod.has(LOD_1):
		var l1_raw: Array[Dictionary] = []
		l1_raw.assign(raw_by_lod[LOD_1] as Array)
		var l1_tris: int = 0
		for p_v: Dictionary in l1_raw:
			l1_tris += int(p_v.get("tris", 0))
		var l1_aabb: AABB = _compute_parts_aabb(l1_raw, fallback_bounds)
		var is_non_canopy_prop: bool = (
			species_id.contains("boulder")
			or species_id.contains("rock")
			or species_id.contains("stump")
			or species_id.contains("log")
			or species_id.contains("shrub")
			or species_id.contains("bush")
			or species_id.contains("fern")
			or species_id.contains("grass")
			or species_id.contains("sward")
			or species_id.contains("tuft")
			or species_id.contains("cactus")
		)
		var is_hero_canopy_species: bool = (
			l1_aabb.size.y >= 4.0
			or (not is_non_canopy_prop and (
				species_id.begins_with("eco_can_")
				or species_id.contains("birch")
				or species_id.contains("pine")
				or species_id.contains("oak")
				or species_id.contains("spruce")
				or species_id.contains("willow")
				or species_id.contains("poplar")
				or species_id.contains("larch")
				or species_id.contains("cherry")
				or species_id.contains("maple")
				or species_id.contains("cypress")
				or species_id.contains("cedar")
				or species_id.contains("beech")
				or species_id.contains("elm")
				or species_id.contains("fir")
				or species_id.contains("palm")
				or species_id.contains("tree")
				or species_id.contains("canopy")
			))
		)
		var l1_compact_threshold: int = 16000 if (has_authored_l1 and is_hero_canopy_species) else (4200 if has_authored_l1 else 3200)
		var violates_lod0_hierarchy: bool = (l0_tris > 0 and l1_tris >= l0_tris)
		if l1_tris > l1_compact_threshold:
			_record_asset_defect(
				species_id,
				"high_lod1_triangle_count",
				"minor",
				"Authored LOD1 triangle count (%d tris) exceeds %d-tri cap; compacted cleanly at load for Helium follow-up" % [l1_tris, l1_compact_threshold],
				{"authored_lod1_tris": l1_tris}
			)
		if l1_tris > l1_compact_threshold or violates_lod0_hierarchy:
			var l1_steps: Array[float] = [2.4, 3.4, 4.6]
			var best_l1: Array[Dictionary] = []
			var best_l1_tris: int = l1_tris
			for st1: float in l1_steps:
				var syn_l1: Array[Dictionary] = _synthesize_voxel_lod_parts(l1_raw, st1)
				if syn_l1.is_empty():
					continue
				var s1_tris: int = 0
				for sp1_v: Variant in syn_l1:
					s1_tris += int((sp1_v as Dictionary).get("tris", 0))
				if s1_tris >= 900 and s1_tris < best_l1_tris and (l0_tris <= 0 or s1_tris < l0_tris):
					best_l1 = syn_l1
					best_l1_tris = s1_tris
				if best_l1_tris <= (6000 if is_hero_canopy_species else 2600):
					break
			if not best_l1.is_empty():
				raw_by_lod[LOD_1] = best_l1

	# WP-070-N budget continuity guard (LOD2): if authored LOD2 is heavy (> 900 tris, e.g. 2.7k-3.1k
	# shrub/tree LOD2), record an asset optimization diagnostic for Helium; and whenever LOD2
	# exceeds 260 tris, synthesize a compact UV/material-preserving voxel LOD2 (~80-220 tris)
	# so far-field reserves stay small and foreground 0-35 m flora gets crisp LOD0/LOD1 headroom!
	if raw_by_lod.has(LOD_2):
		var l2_raw: Array = raw_by_lod[LOD_2] as Array
		var l2_tris: int = 0
		for p_v: Variant in l2_raw:
			l2_tris += int((p_v as Dictionary).get("tris", 0))
		if l2_tris > 900:
			_record_asset_defect(
				species_id,
				"high_lod2_triangle_count",
				"minor",
				"Authored LOD2 triangle count (%d tris) exceeds 900-tri near-band budget; decimated cleanly at load for Helium follow-up" % l2_tris,
				{"authored_lod2_tris": l2_tris}
			)
		if l2_tris > 120:
			var step_candidates: Array[float] = [10.0, 15.0, 22.0, 30.0]
			if l2_tris >= 1800:
				step_candidates = [13.0, 19.0, 26.0, 34.0]
			var best_syn: Array[Dictionary] = []
			var best_tris: int = l2_tris
			for st_step: float in step_candidates:
				var syn_l2: Array[Dictionary] = _synthesize_voxel_lod_parts(l2_raw, st_step)
				if syn_l2.is_empty():
					continue
				var s_tris: int = 0
				for sp_v: Variant in syn_l2:
					s_tris += int((sp_v as Dictionary).get("tris", 0))
				if s_tris >= 48 and s_tris < best_tris:
					best_syn = syn_l2
					best_tris = s_tris
				if best_tris <= 96:
					break
			if not best_syn.is_empty():
				raw_by_lod[LOD_2] = best_syn

	# Resolve fallback chain preferring higher detail (never silently demoting LOD0/1 to LOD2 when LOD0 exists).
	var resolved_parts: Dictionary = {}
	var resolved_src: Dictionary = {}
	var fallback_orders: Dictionary = {
		LOD_0: [LOD_0, LOD_1, LOD_2],
		LOD_1: [LOD_1, LOD_0, LOD_2],
		LOD_2: [LOD_2, LOD_1, LOD_0],
	}
	for target_lod: int in [LOD_0, LOD_1, LOD_2]:
		var order: Array = fallback_orders[target_lod] as Array
		var chosen_parts: Array[Dictionary] = []
		var chosen_src: int = target_lod
		for cand_v: Variant in order:
			var cand: int = int(cand_v)
			if raw_by_lod.has(cand):
				var src_arr: Array = raw_by_lod[cand] as Array
				chosen_parts = _clone_part_entries(src_arr)
				chosen_src = cand
				break
		resolved_parts[target_lod] = chosen_parts
		resolved_src[target_lod] = chosen_src

	var l0_parts: Array[Dictionary] = resolved_parts[LOD_0] as Array[Dictionary]
	var ref_aabb: AABB = _compute_parts_aabb(l0_parts, fallback_bounds)

	var out: Dictionary = {}
	for lod_idx: int in [LOD_0, LOD_1, LOD_2]:
		var parts: Array[Dictionary] = resolved_parts[lod_idx] as Array[Dictionary]
		var lod_aabb: AABB = _compute_parts_aabb(parts, ref_aabb)
		if lod_idx != LOD_0 and not parts.is_empty():
			var ref_w: float = maxf(maxf(ref_aabb.size.x, ref_aabb.size.z), 1e-4)
			var raw_w: float = maxf(maxf(lod_aabb.size.x, lod_aabb.size.z), 1e-4)
			var raw_w_delta: float = absf(raw_w - ref_w) / ref_w
			if raw_w_delta > MAX_ADJACENT_CROWN_WIDTH_DELTA:
				_record_asset_defect(
					species_id,
					"raw_lod%d_crown_width_drift" % lod_idx,
					"minor",
					"Raw LOD%d crown width deviated %.1f%% from LOD0 before renderer AABB alignment" % [lod_idx, raw_w_delta * 100.0],
					{"lod": lod_idx, "raw_delta": raw_w_delta}
				)
			lod_aabb = _align_parts_to_reference_aabb(parts, lod_aabb, ref_aabb)
		var total_tris: int = 0
		for p: Dictionary in parts:
			total_tris += int(p.get("tris", 0))
		out[lod_idx] = {
			"parts": parts,
			"tris": total_tris,
			"aabb": lod_aabb,
			"source_lod": int(resolved_src[lod_idx]),
		}
	return out


func _clone_part_entries(src_parts: Array) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for p_v: Variant in src_parts:
		var p: Dictionary = p_v as Dictionary
		out.append({
			"name": str(p.get("name", "")),
			"mesh": p["mesh"],
			"local_xform": p.get("local_xform", Transform3D.IDENTITY) as Transform3D,
			"tris": int(p.get("tris", 0)),
		})
	return out


func _synthesize_voxel_lod_parts(src_parts: Array, step_scale: float) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var src_total: int = 0
	var dst_total: int = 0
	for p_v: Variant in src_parts:
		var p: Dictionary = p_v as Dictionary
		var smesh: Mesh = p.get("mesh", null) as Mesh
		var stris: int = int(p.get("tris", 0))
		src_total += stris
		if smesh == null or stris <= 0:
			continue
		var dmesh: Mesh = _synthesize_voxel_lod_mesh(smesh, step_scale)
		var dtris: int = _count_mesh_triangles(dmesh)
		if dtris <= 0:
			continue
		dst_total += dtris
		out.append({
			"name": "%s_SynLOD" % str(p.get("name", "part")),
			"mesh": dmesh,
			"local_xform": p.get("local_xform", Transform3D.IDENTITY) as Transform3D,
			"tris": dtris,
		})
	if out.is_empty() or dst_total >= src_total:
		return []
	return out


func _synthesize_voxel_lod_mesh(src_mesh: Mesh, step_scale: float) -> Mesh:
	if src_mesh == null or src_mesh.get_surface_count() <= 0:
		return src_mesh
	var aabb: AABB = src_mesh.get_aabb()
	if aabb.size.length_squared() <= 1e-6:
		return src_mesh
	var base_cell: float = clampf(aabb.size.length() / 72.0, 0.06, 0.22)
	var cell_m: float = maxf(base_cell * step_scale, 0.12)
	var inv_cell: float = 1.0 / cell_m

	var dst_mesh: ArrayMesh = ArrayMesh.new()
	var built_any: bool = false

	for s_idx: int in range(src_mesh.get_surface_count()):
		if src_mesh.surface_get_primitive_type(s_idx) != Mesh.PRIMITIVE_TRIANGLES:
			continue
		var arrays: Array = src_mesh.surface_get_arrays(s_idx)
		if not (arrays[Mesh.ARRAY_VERTEX] is PackedVector3Array):
			continue
		var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array
		var has_nrm: bool = arrays[Mesh.ARRAY_NORMAL] is PackedVector3Array
		var nrms: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array if has_nrm else PackedVector3Array()
		var has_uv: bool = arrays[Mesh.ARRAY_TEX_UV] is PackedVector2Array
		var uvs: PackedVector2Array = arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array if has_uv else PackedVector2Array()
		var has_col: bool = arrays[Mesh.ARRAY_COLOR] is PackedColorArray
		var cols: PackedColorArray = arrays[Mesh.ARRAY_COLOR] as PackedColorArray if has_col else PackedColorArray()
		var has_idx: bool = arrays[Mesh.ARRAY_INDEX] is PackedInt32Array
		var idxs: PackedInt32Array = arrays[Mesh.ARRAY_INDEX] as PackedInt32Array if has_idx else PackedInt32Array()

		var index_count: int = idxs.size() if has_idx else verts.size()
		if index_count < 6:
			continue

		# Group voxel faces into (cell_x, cell_y, cell_z, cardinal_normal) buckets using
		# compact 64-bit integer keys; keep outermost face UV/color and merged cell span.
		var stride: int = 6 if (index_count % 6 == 0) else 3
		var buckets: Dictionary = {}  # int key -> Array[depth, min_x, min_y, min_z, max_x, max_y, max_z, uv_x, uv_y, col_r, col_g, col_b, col_a]
		var i: int = 0
		while i + stride <= index_count:
			var i0: int = idxs[i] if has_idx else i
			var i1: int = idxs[i + 1] if has_idx else (i + 1)
			var i2: int = idxs[i + 2] if has_idx else (i + 2)
			var p0: Vector3 = verts[i0]
			var p1: Vector3 = verts[i1]
			var p2: Vector3 = verts[i2]
			var p3: Vector3 = p2
			var i3: int = i2
			if stride == 6:
				var j0: int = idxs[i + 3] if has_idx else (i + 3)
				var j1: int = idxs[i + 4] if has_idx else (i + 4)
				var j2: int = idxs[i + 5] if has_idx else (i + 5)
				if j0 != i0 and j0 != i1 and j0 != i2:
					i3 = j0
				elif j1 != i0 and j1 != i1 and j1 != i2:
					i3 = j1
				else:
					i3 = j2
				p3 = verts[i3]
			i += stride

			var n: Vector3 = nrms[i0] if has_nrm else (p2 - p0).cross(p1 - p0).normalized()
			var ax: float = absf(n.x)
			var ay: float = absf(n.y)
			var az: float = absf(n.z)
			var dir_id: int = 0
			var depth: float = 0.0
			var c: Vector3 = (p0 + p1 + p2 + p3) * 0.25 if stride == 6 else (p0 + p1 + p2) / 3.0
			if ax >= ay and ax >= az:
				dir_id = 0 if n.x >= 0.0 else 1
				depth = c.x if dir_id == 0 else -c.x
			elif ay >= ax and ay >= az:
				dir_id = 2 if n.y >= 0.0 else 3
				depth = c.y if dir_id == 2 else -c.y
			else:
				dir_id = 4 if n.z >= 0.0 else 5
				depth = c.z if dir_id == 4 else -c.z

			var gx: int = clampi(int(floor(c.x * inv_cell)) + 2048, 0, 4095)
			var gy: int = clampi(int(floor(c.y * inv_cell)) + 2048, 0, 4095)
			var gz: int = clampi(int(floor(c.z * inv_cell)) + 2048, 0, 4095)
			var key: int = (gx << 27) | (gy << 15) | (gz << 3) | dir_id

			var mnx: float = minf(minf(p0.x, p1.x), minf(p2.x, p3.x))
			var mny: float = minf(minf(p0.y, p1.y), minf(p2.y, p3.y))
			var mnz: float = minf(minf(p0.z, p1.z), minf(p2.z, p3.z))
			var mxx: float = maxf(maxf(p0.x, p1.x), maxf(p2.x, p3.x))
			var mxy: float = maxf(maxf(p0.y, p1.y), maxf(p2.y, p3.y))
			var mxz: float = maxf(maxf(p0.z, p1.z), maxf(p2.z, p3.z))

			var uvc: Vector2 = ((uvs[i0] + uvs[i1] + uvs[i2] + uvs[i3]) * 0.25) if has_uv else Vector2.ZERO
			var colc: Color = cols[i0] if has_col else Color.WHITE

			if not buckets.has(key):
				buckets[key] = [depth, mnx, mny, mnz, mxx, mxy, mxz, uvc.x, uvc.y, colc.r, colc.g, colc.b, colc.a]
			else:
				var b: Array = buckets[key] as Array
				b[1] = minf(float(b[1]), mnx)
				b[2] = minf(float(b[2]), mny)
				b[3] = minf(float(b[3]), mnz)
				b[4] = maxf(float(b[4]), mxx)
				b[5] = maxf(float(b[5]), mxy)
				b[6] = maxf(float(b[6]), mxz)
				if depth > float(b[0]):
					b[0] = depth
					b[7] = uvc.x
					b[8] = uvc.y
					b[9] = colc.r
					b[10] = colc.g
					b[11] = colc.b
					b[12] = colc.a

		var bcount: int = buckets.size()
		if bcount <= 0:
			continue

		var out_v: PackedVector3Array = PackedVector3Array()
		var out_n: PackedVector3Array = PackedVector3Array()
		var out_uv: PackedVector2Array = PackedVector2Array()
		var out_c: PackedColorArray = PackedColorArray()
		var out_i: PackedInt32Array = PackedInt32Array()
		out_v.resize(bcount * 4)
		out_n.resize(bcount * 4)
		if has_uv:
			out_uv.resize(bcount * 4)
		if has_col:
			out_c.resize(bcount * 4)
		out_i.resize(bcount * 6)

		var q_idx: int = 0
		for k_v: Variant in buckets.keys():
			var key: int = int(k_v)
			var dir_id: int = key & 7
			var b: Array = buckets[k_v] as Array
			var mnx: float = float(b[1])
			var mny: float = float(b[2])
			var mnz: float = float(b[3])
			var mxx: float = float(b[4])
			var mxy: float = float(b[5])
			var mxz: float = float(b[6])

			var cn: Vector3 = Vector3.RIGHT
			var q0: Vector3
			var q1: Vector3
			var q2: Vector3
			var q3: Vector3
			match dir_id:
				0:
					cn = Vector3.RIGHT
					q0 = Vector3(mxx, mny, mnz)
					q1 = Vector3(mxx, mny, mxz)
					q2 = Vector3(mxx, mxy, mxz)
					q3 = Vector3(mxx, mxy, mnz)
				1:
					cn = Vector3.LEFT
					q0 = Vector3(mnx, mny, mxz)
					q1 = Vector3(mnx, mny, mnz)
					q2 = Vector3(mnx, mxy, mnz)
					q3 = Vector3(mnx, mxy, mxz)
				2:
					cn = Vector3.UP
					q0 = Vector3(mnx, mxy, mnz)
					q1 = Vector3(mxx, mxy, mnz)
					q2 = Vector3(mxx, mxy, mxz)
					q3 = Vector3(mnx, mxy, mxz)
				3:
					cn = Vector3.DOWN
					q0 = Vector3(mnx, mny, mxz)
					q1 = Vector3(mxx, mny, mxz)
					q2 = Vector3(mxx, mny, mnz)
					q3 = Vector3(mnx, mny, mnz)
				4:
					cn = Vector3.BACK
					q0 = Vector3(mnx, mny, mxz)
					q1 = Vector3(mnx, mxy, mxz)
					q2 = Vector3(mxx, mxy, mxz)
					q3 = Vector3(mxx, mny, mxz)
				_:
					cn = Vector3.FORWARD
					q0 = Vector3(mxx, mny, mnz)
					q1 = Vector3(mxx, mxy, mnz)
					q2 = Vector3(mnx, mxy, mnz)
					q3 = Vector3(mnx, mny, mnz)

			if (q2 - q0).cross(q1 - q0).dot(cn) < 0.0:
				var tmp: Vector3 = q1
				q1 = q3
				q3 = tmp

			var vb: int = q_idx * 4
			out_v[vb + 0] = q0
			out_v[vb + 1] = q1
			out_v[vb + 2] = q2
			out_v[vb + 3] = q3
			out_n[vb + 0] = cn
			out_n[vb + 1] = cn
			out_n[vb + 2] = cn
			out_n[vb + 3] = cn
			if has_uv:
				var uv_pt := Vector2(float(b[7]), float(b[8]))
				out_uv[vb + 0] = uv_pt
				out_uv[vb + 1] = uv_pt
				out_uv[vb + 2] = uv_pt
				out_uv[vb + 3] = uv_pt
			if has_col:
				var cc := Color(float(b[9]), float(b[10]), float(b[11]), float(b[12]))
				out_c[vb + 0] = cc
				out_c[vb + 1] = cc
				out_c[vb + 2] = cc
				out_c[vb + 3] = cc
			var ib: int = q_idx * 6
			out_i[ib + 0] = vb + 0
			out_i[ib + 1] = vb + 1
			out_i[ib + 2] = vb + 2
			out_i[ib + 3] = vb + 0
			out_i[ib + 4] = vb + 2
			out_i[ib + 5] = vb + 3
			q_idx += 1

		var dst_arr: Array = []
		dst_arr.resize(Mesh.ARRAY_MAX)
		dst_arr[Mesh.ARRAY_VERTEX] = out_v
		dst_arr[Mesh.ARRAY_NORMAL] = out_n
		if has_uv:
			dst_arr[Mesh.ARRAY_TEX_UV] = out_uv
		if has_col:
			dst_arr[Mesh.ARRAY_COLOR] = out_c
		dst_arr[Mesh.ARRAY_INDEX] = out_i
		dst_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, dst_arr)
		# Share exact Material & Texture2D references with LOD0 (0 texture duplication!).
		var smat: Material = src_mesh.surface_get_material(s_idx)
		if smat != null:
			dst_mesh.surface_set_material(dst_mesh.get_surface_count() - 1, smat)
		built_any = true

	return dst_mesh if built_any else src_mesh


func _compute_parts_aabb(parts: Array[Dictionary], fallback_aabb: AABB) -> AABB:
	var combined: AABB = AABB()
	var has_any: bool = false
	for p: Dictionary in parts:
		var mesh: Mesh = p.get("mesh", null) as Mesh
		if mesh == null:
			continue
		var xf: Transform3D = p.get("local_xform", Transform3D.IDENTITY) as Transform3D
		var pa: AABB = _transform_aabb(mesh.get_aabb(), xf)
		if not has_any:
			combined = pa
			has_any = true
		else:
			combined = combined.merge(pa)
	if has_any and combined.size.length_squared() > 1e-6:
		return combined
	return fallback_aabb


func _align_parts_to_reference_aabb(
	parts: Array[Dictionary],
	lod_aabb: AABB,
	ref_aabb: AABB
) -> AABB:
	if ref_aabb.size.length_squared() <= 1e-6 or lod_aabb.size.length_squared() <= 1e-6:
		return lod_aabb
	var ratio_delta: float = _compute_aabb_ratio_delta(ref_aabb, lod_aabb)
	var base_y_delta: float = absf(lod_aabb.position.y - ref_aabb.position.y)
	if ratio_delta <= 0.025 and base_y_delta <= maxf(0.03 * ref_aabb.size.y, 0.02):
		return lod_aabb
	var align_xf: Transform3D = _compute_aabb_fit_xform(lod_aabb, ref_aabb, 0.80, 1.25)
	for p: Dictionary in parts:
		var prev_xf: Transform3D = p.get("local_xform", Transform3D.IDENTITY) as Transform3D
		p["local_xform"] = align_xf * prev_xf
	return _compute_parts_aabb(parts, ref_aabb)


func _compute_relative_xform(ancestor: Node, target: Node) -> Transform3D:
	var chain: Array[Transform3D] = []
	var cur: Node = target.get_parent()
	while cur != null and cur != ancestor:
		if cur is Node3D:
			chain.append((cur as Node3D).transform)
		cur = cur.get_parent()
	var acc: Transform3D = Transform3D.IDENTITY
	for i: int in range(chain.size() - 1, -1, -1):
		acc = acc * chain[i]
	return acc


func _collect_meshes_ignoring_visibility(
	node: Node,
	parent_xf: Transform3D,
	out_parts: Array[Dictionary]
) -> void:
	var cur_xf: Transform3D = parent_xf
	if node is Node3D:
		cur_xf = parent_xf * (node as Node3D).transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var sc: int = mi.mesh.get_surface_count()
			var needs_mat_bind: bool = false
			for s_idx: int in range(sc):
				var active_mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(s_idx)
				if active_mat != null and mi.mesh.surface_get_material(s_idx) != active_mat:
					needs_mat_bind = true
					break
			# Share the existing Mesh + Material + Texture2D references whenever materials are
			# already bound on the mesh; only shallow-duplicate the Mesh shell (subresources=false)
			# if MeshInstance3D carries a surface/material override (0 texture duplication).
			var cached_mesh: Mesh = mi.mesh
			if needs_mat_bind:
				var dup_mesh: Mesh = mi.mesh.duplicate(false) as Mesh
				if dup_mesh != null:
					for s_idx: int in range(sc):
						var active_mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(s_idx)
						if active_mat != null:
							dup_mesh.surface_set_material(s_idx, active_mat)
					cached_mesh = dup_mesh
			if cached_mesh != null:
				var tris: int = _count_mesh_triangles(cached_mesh)
				if tris > 0:
					out_parts.append({
						"name": str(mi.name),
						"mesh": cached_mesh,
						"local_xform": cur_xf,
						"tris": tris,
					})
	for ch: Node in node.get_children():
		_collect_meshes_ignoring_visibility(ch, cur_xf, out_parts)


func _reset_lod_hysteresis_state() -> void:
	for rec_v: Variant in _tiles.values():
		var rec: Dictionary = rec_v as Dictionary
		var dlods: PackedInt32Array = rec.get("desired_lods", PackedInt32Array()) as PackedInt32Array
		for i: int in range(dlods.size()):
			dlods[i] = -1
		rec["desired_lods"] = dlods


func _compute_focal_length_px(fov_deg: float, viewport_h: float) -> float:
	var half_rad: float = deg_to_rad(clampf(fov_deg, 20.0, 140.0) * 0.5)
	return clampf(viewport_h, 240.0, 4320.0) / maxf(2.0 * tan(half_rad), 0.1)


func _get_lod_thresholds(canonical_tier: String, layer: int) -> Dictionary:
	# Calibrated so distance thresholds and screen-projected pixel thresholds agree at
	# 72 deg vertical FOV / 1080p, while +/-3 m hysteresis bands keep <= 12 m guaranteed
	# LOD0 on High/Ultra and <= 18 m strictly LOD0/LOD1 across all tiers.
	match layer:
		LAYER_SAPLING:
			match canonical_tier:
				"Ultra":
					return {"d01": 16.0, "d12": 40.0, "d23": 106.0, "px01": 205.0, "px12": 82.0, "px23": 31.0}
				"High":
					return {"d01": 15.0, "d12": 32.0, "d23": 86.0, "px01": 225.0, "px12": 104.0, "px23": 38.0}
				"Medium":
					return {"d01": 9.5, "d12": 24.0, "d23": 62.0, "px01": 340.0, "px12": 136.0, "px23": 52.0}
				_:
					return {"d01": 5.5, "d12": 21.0, "d23": 42.0, "px01": 540.0, "px12": 175.0, "px23": 78.0}
		LAYER_SHRUB:
			match canonical_tier:
				"Ultra":
					return {"d01": 22.0, "d12": 40.0, "d23": 72.0, "px01": 52.0, "px12": 24.0, "px23": 16.0}
				"High":
					return {"d01": 18.0, "d12": 36.0, "d23": 58.0, "px01": 64.0, "px12": 28.0, "px23": 20.0}
				"Medium":
					return {"d01": 10.0, "d12": 24.0, "d23": 44.0, "px01": 140.0, "px12": 62.0, "px23": 30.0}
				_:
					return {"d01": 5.0, "d12": 21.0, "d23": 38.0, "px01": 260.0, "px12": 104.0, "px23": 44.0}
		LAYER_WILDFLOWER:
			match canonical_tier:
				"Ultra":
					return {"d01": 10.0, "d12": 20.0, "d23": 38.0, "px01": 85.0, "px12": 44.0, "px23": 22.0}
				"High":
					return {"d01": 9.0, "d12": 18.0, "d23": 32.0, "px01": 96.0, "px12": 50.0, "px23": 26.0}
				"Medium":
					return {"d01": 6.0, "d12": 13.0, "d23": 24.0, "px01": 140.0, "px12": 68.0, "px23": 36.0}
				_:
					return {"d01": 4.0, "d12": 10.0, "d23": 18.0, "px01": 200.0, "px12": 92.0, "px23": 48.0}
		_:
			# Hero CanopyTree (0) & Boulder (4)
			match canonical_tier:
				"Ultra":
					return {"d01": 22.0, "d12": 52.0, "d23": 138.0, "px01": 180.0, "px12": 76.0, "px23": 32.0}
				"High":
					return {"d01": 18.0, "d12": 44.0, "d23": 104.0, "px01": 210.0, "px12": 88.0, "px23": 42.0}
				"Medium":
					return {"d01": 10.0, "d12": 28.0, "d23": 78.0, "px01": 420.0, "px12": 154.0, "px23": 56.0}
				_:
					return {"d01": 6.0, "d12": 21.0, "d23": 52.0, "px01": 650.0, "px12": 205.0, "px23": 82.0}


func _layer_draw_distance_m(cfg: Dictionary, layer: int) -> float:
	match layer:
		LAYER_SAPLING:
			return float(cfg.get("sapling_draw_dist_m", 260.0))
		LAYER_SHRUB:
			return float(cfg.get("shrub_draw_dist_m", 100.0))
		LAYER_BOULDER:
			return float(cfg.get("boulder_draw_dist_m", 220.0))
		LAYER_GRASS_CLUMP:
			return float(cfg.get("grass_draw_dist_m", 46.0))
		LAYER_WILDFLOWER:
			return float(cfg.get("wildflower_draw_dist_m", 54.0))
		_:
			return float(cfg.get("tree_draw_dist_m", 460.0))


func enable_live_budget() -> void:
	_live_budget_enabled = true


func disable_live_budget() -> void:
	if not _live_budget_enabled:
		return
	_cancel_budget_replan()
	_live_budget_enabled = false
	_budget_dirty = false
	_plan_quality_and_budget()


func has_pending_live_budget() -> bool:
	return _budget_dirty or _budget_replan != null


func pump_live_budget(deadline_usec: int) -> void:
	if Time.get_ticks_usec() >= deadline_usec:
		return
	if _budget_replan != null:
		_budget_replan.deadline_usec = deadline_usec
		_budget_replan.resume.emit()
	elif _budget_dirty:
		_budget_dirty = false
		_budget_replan = BudgetReplan.new()
		_budget_replan.deadline_usec = deadline_usec
		_plan_quality_and_budget(_budget_replan)


func _cancel_budget_replan() -> void:
	if _budget_replan == null:
		return
	var cancelled: BudgetReplan = _budget_replan
	_budget_replan = null
	cancelled.cancelled = true
	cancelled.resume.emit()


func _refresh_quality_and_budget() -> void:
	if _live_budget_enabled:
		_budget_dirty = true
	else:
		_plan_quality_and_budget()


func _plan_quality_and_budget(job: BudgetReplan = null) -> void:
	var cfg: Dictionary = QUALITY_TIERS.get(_quality_tier, QUALITY_TIERS["High"]) as Dictionary
	var plan_focus: Vector3 = _focus_position
	var plan_tier: String = _quality_tier
	var plan_fov: float = _camera_fov_deg
	var plan_viewport: float = _viewport_height_px
	var tier_budget: int = mini(int(cfg.get("tri_budget", 244000)), MAX_VISIBLE_FOLIAGE_TRIANGLES)
	var grass_reserve_cfg: int = int(cfg.get("grass_tri_reserve", 20000))
	var grass_ratio: float = clampf(float(cfg.get("grass_density_ratio", 0.85)), 0.0, 1.0)
	var wf_ratio: float = clampf(float(cfg.get("wildflower_density_ratio", 0.90)), 0.0, 1.0)
	var near_shadows: bool = bool(cfg.get("near_tree_shadows", true))
	var proxy_shadows: bool = bool(cfg.get("proxy_shadows", false))
	var high_detail: bool = _quality_tier == "High" or _quality_tier == "Ultra"
	var fy: float = _compute_focal_length_px(_camera_fov_deg, _viewport_height_px)
	var distance_thresholds: Array = []
	var pixel_thresholds: Array = []
	for layer: int in range(6):
		var thresholds: Dictionary = _get_lod_thresholds(_quality_tier, layer)
		var d: Array[float] = [float(thresholds["d01"]), float(thresholds["d12"]), float(thresholds["d23"])]
		var px: Array[float] = [float(thresholds["px01"]), float(thresholds["px12"]), float(thresholds["px23"])]
		distance_thresholds.append(d)
		pixel_thresholds.append(px)

	# Sort active tiles deterministically nearest-first from `_focus_position`.
	var ordered: Array[Dictionary] = []
	for tk_v: Variant in _tiles.keys():
		var rec: Dictionary = _tiles[tk_v] as Dictionary
		var cpos: Vector3 = rec.get("center_pos", Vector3.ZERO) as Vector3
		var d2: float = Vector2(cpos.x - plan_focus.x, cpos.z - plan_focus.z).length_squared()
		ordered.append({"key": str(tk_v), "dist": sqrt(d2), "rec": rec})
	ordered.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var da: float = float(a["dist"])
		var db: float = float(b["dist"])
		if absf(da - db) > 1e-4:
			return da < db
		return str(a["key"]) < str(b["key"])
	)

	var grass_reserve_tris: int = mini(grass_reserve_cfg, tier_budget / 2)
	var non_grass_ceiling: int = maxi(0, tier_budget - grass_reserve_tris)

	# Prioritize the active camera's forward view cone (~150 deg) so visible foreground trees,
	# saplings, shrubs, and boulders ALWAYS win crisp LOD0/LOD1 headroom over unseen flora behind the camera!
	var view_cone: Dictionary = _active_view_cone(plan_focus)
	var use_view_cone: bool = bool(view_cone.get("active", false))
	var vc_pos: Vector3 = view_cone.get("pos", plan_focus) as Vector3
	var vc_fwd: Vector3 = view_cone.get("fwd", Vector3.FORWARD) as Vector3
	var vc_fwd_xz: Vector2 = Vector2(vc_fwd.x, vc_fwd.z)
	if vc_fwd_xz.length_squared() > 1e-4:
		vc_fwd_xz = vc_fwd_xz.normalized()
	else:
		vc_fwd_xz = Vector2(0.0, -1.0)
	if use_view_cone:
		_last_view_cam_id = int(view_cone["id"])
		_last_view_fwd = vc_fwd

	# Gather per-instance adaptive LOD plans for non-grass batches + batch-level grass plans.
	var grass_plans: Array[Dictionary] = []
	var batch_states: Array[Dictionary] = []
	var primary_items: Array[Dictionary] = []  # CanopyTree, Sapling, Boulder
	var shrub_items: Array[Dictionary] = []    # Shrub
	var wildflower_items: Array[Dictionary] = []  # Wildflower
	var desired_by_tile: Array[Dictionary] = []

	for entry: Dictionary in ordered:
		if job != null and not (await job.checkpoint()):
			return
		var rec: Dictionary = entry["rec"] as Dictionary
		var tile_dist_m: float = float(entry["dist"])
		var half_diag: float = float(rec.get("tile_size_m", 32.0)) * 0.72
		var eff_dist: float = maxf(0.0, tile_dist_m - half_diag)
		var scales: PackedFloat32Array = rec["scales"] as PackedFloat32Array
		var ids: PackedInt64Array = rec["authoritative_instance_ids"] as PackedInt64Array
		var desired_lods: PackedInt32Array = rec["desired_lods"] as PackedInt32Array
		var batches: Array = rec["batches"] as Array

		for b_v: Variant in batches:
			var batch: Dictionary = b_v as Dictionary
			var lyr: int = int(batch["layer"])
			var cnt: int = int(batch["authoritative_count"])
			var draw_d: float = _layer_draw_distance_m(cfg, lyr)
			var inst_indices: PackedInt32Array = batch["instance_indices"] as PackedInt32Array

			if bool(batch.get("is_grass_card", false)):
				grass_plans.append({
					"batch": batch,
					"rec": rec,
					"count": cnt,
					"in_draw": eff_dist <= draw_d,
					"draw_d": draw_d,
					"visible_count": 0,
				})
				continue

			var b_lod_tris: Array = batch["lod_tris"] as Array
			var t0: int = int(b_lod_tris[LOD_0])
			var t1: int = int(b_lod_tris[LOD_1])
			var t2: int = int(b_lod_tris[LOD_2])
			var tp: int = int(b_lod_tris[LOD_CROWN_PROXY])
			var base_ext: float = float(batch.get("base_extent_m", 2.0))

			var b_assigned: Array[int] = []
			b_assigned.resize(cnt)
			b_assigned.fill(-1)

			var b_state_idx: int = batch_states.size()
			batch_states.append({
				"batch": batch,
				"layer": lyr,
				"draw_d": draw_d,
				"assigned": b_assigned,
				"lod_tris": [t0, t1, t2, tp],
			})

			if eff_dist > draw_d:
				for li: int in range(cnt):
					var ti: int = inst_indices[li]
					desired_lods[ti] = -1
				continue

			var threshold_layer: int = lyr if lyr >= 0 and lyr < distance_thresholds.size() else LAYER_CANOPY_TREE
			var d_ths: Array[float] = distance_thresholds[threshold_layer]
			var px_ths: Array[float] = pixel_thresholds[threshold_layer]
			var near_fidelity: bool = lyr in [LAYER_CANOPY_TREE, LAYER_SAPLING, LAYER_SHRUB, LAYER_BOULDER]
			var max_far_px: float = (base_ext * 1.6 * fy) / maxf(eff_dist, 0.25)
			var far_proxy_fast: bool = (
				eff_dist > d_ths[2] + LOD_HYSTERESIS_M
				and eff_dist > CANOPY_BAND_NEAR_MAX_M + LOD_HYSTERESIS_M
				and max_far_px < px_ths[2] * 0.80
			)

			var wf_limit: int = cnt
			if lyr == LAYER_WILDFLOWER:
				wf_limit = clampi(int(round(float(cnt) * wf_ratio)), 0, cnt)

			var b_xforms: Array = batch["transforms"] as Array

			for li: int in range(cnt):
				var ti: int = inst_indices[li]
				if lyr == LAYER_WILDFLOWER and li >= wf_limit:
					desired_lods[ti] = -1
					continue

				var p: Vector3 = (b_xforms[li] as Transform3D).origin
				var dist_m: float = p.distance_to(plan_focus)
				var xz_dist_m: float = Vector2(p.x - plan_focus.x, p.z - plan_focus.z).length()
				if dist_m > draw_d:
					desired_lods[ti] = -1
					continue

				var in_front: bool = true
				var in_view: bool = true
				if use_view_cone:
					# Use horizontal XZ view cone so elevated cameras looking across tall tree crowns
					# never mark foreground trees whose roots sit 8-10 m below eye level as out-of-view!
					# Track `in_front` separately so trees directly ahead of the camera always win LOD0
					# ahead of behind-camera <= 14 m trees.
					var to_xz := Vector2(p.x - vc_pos.x, p.z - vc_pos.z)
					var xz_len: float = to_xz.length()
					in_front = (xz_len <= 2.5) or ((to_xz / maxf(xz_len, 1e-4)).dot(vc_fwd_xz) >= 0.20)
					in_view = (xz_len <= 14.0) or in_front

				var des_lod: int = LOD_CROWN_PROXY
				if not far_proxy_fast:
					var world_ext: float = base_ext * scales[ti]
					var proj_px: float = (world_ext * fy) / maxf(dist_m, 0.25)
					des_lod = _select_species_lod_with_thresholds(proj_px, dist_m, d_ths, px_ths,
						desired_lods[ti], near_fidelity, high_detail)
				desired_lods[ti] = des_lod

				var item: Dictionary = {
					"bs_idx": b_state_idx,
					"li": li,
					"id": ids[ti],
					"layer": lyr,
					"dist": dist_m,
					"xz_dist": xz_dist_m,
					"in_front": in_front,
					"in_view": in_view,
					"desired": des_lod,
					"assigned": -1,
					"t0": t0,
					"t1": t1,
					"t2": t2,
					"tp": tp,
				}
				if lyr == LAYER_SHRUB:
					shrub_items.append(item)
				elif lyr == LAYER_WILDFLOWER:
					wildflower_items.append(item)
				else:
					primary_items.append(item)

		desired_by_tile.append({"rec": rec, "lods": desired_lods})

	# Sort instance candidate pools deterministically: front-of-camera FIRST, then close in-view,
	# then nearest-first (`in_front` implies `in_view`, keeping all `in_view` items contiguous).
	var sort_nearest := func(a: Dictionary, b: Dictionary) -> bool:
		var fa: bool = bool(a["in_front"])
		var fb: bool = bool(b["in_front"])
		if fa != fb:
			return fa
		var va: bool = bool(a["in_view"])
		var vb: bool = bool(b["in_view"])
		if va != vb:
			return va
		var da: float = float(a["dist"])
		var db: float = float(b["dist"])
		if absf(da - db) > 1e-4:
			return da < db
		return int(a["id"]) < int(b["id"])
	if job != null and not (await job.checkpoint()):
		return
	primary_items.sort_custom(sort_nearest)
	if job != null and not (await job.checkpoint()):
		return
	shrub_items.sort_custom(sort_nearest)
	if job != null and not (await job.checkpoint()):
		return
	wildflower_items.sort_custom(sort_nearest)

	var used_tris: int = 0

	# Pass 1a: Reserve lightweight CrownProxy floor for in-view or nearby (<= 90 m) CanopyTrees first
	# so unseen distant trees > 90 m behind the camera NEVER steal 100k tris from visible foreground LOD0 heroes!
	if job != null and not (await job.checkpoint()):
		return
	for item: Dictionary in primary_items:
		if int(item["layer"]) != LAYER_CANOPY_TREE:
			continue
		if use_view_cone and not bool(item["in_view"]) and float(item["dist"]) > 90.0:
			continue
		var tp: int = int(item["tp"])
		if used_tris + tp <= non_grass_ceiling:
			item["assigned"] = LOD_CROWN_PROXY
			used_tris += tp

	# Pass 1c: Reserve lightweight CrownProxy floor for nearby (<= 65 m) Saplings & Boulders;
	# distant > 65 m understory saplings/boulders fill AFTER foreground LOD0 hero trees so
	# hundreds of distant forest-floor saplings never starve 4-10 m foreground hero trees out of LOD0!
	for item: Dictionary in primary_items:
		if int(item["assigned"]) >= 0:
			continue
		if float(item["dist"]) > 65.0:
			continue
		var tp: int = int(item["tp"])
		if used_tris + tp <= non_grass_ceiling:
			item["assigned"] = LOD_CROWN_PROXY
			used_tris += tp

	# Pass 2a2 (WP-070-N): Reserve >= LOD2 floor for ALL 0-35 m primary instances and shrubs BEFORE
	# Pass 1b LOD1 allocation so heavy front-of-camera LOD1s can never starve the 0-35 m zero-
	# crown-proxy invariant on Low/Medium/High in any direction!
	if job != null and not (await job.checkpoint()):
		return
	for item: Dictionary in primary_items:
		if float(item["dist"]) > CANOPY_BAND_NEAR_MAX_M:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l >= 0 and cur_l <= LOD_2:
			continue
		var delta: int = int(item["t2"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= non_grass_ceiling:
			item["assigned"] = LOD_2
			used_tris += delta

	for item: Dictionary in shrub_items:
		if float(item["dist"]) > CANOPY_BAND_NEAR_MAX_M:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l >= 0 and cur_l <= LOD_2:
			continue
		var delta: int = int(item["t2"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= non_grass_ceiling:
			item["assigned"] = LOD_2
			used_tris += delta

	# Pass 1b: Guarantee FRONT-OF-CAMERA near-field hero trees & boulders (<= 12 m 3D / <= 14 m XZ)
	# start at >= LOD1 first (behind-camera <= 12 m heroes upgrade later in Pass 2b/2e) so unseen
	# trunks behind the camera never steal authored LOD1/LOD0 triangle headroom from visible heroes!
	for item: Dictionary in primary_items:
		if use_view_cone and not bool(item["in_front"]):
			break
		var lyr: int = int(item["layer"])
		if lyr != LAYER_CANOPY_TREE and lyr != LAYER_BOULDER:
			continue
		if (float(item["dist"]) > LOD_NEAR_HERO_DIST_M and float(item["xz_dist"]) > 14.0) or int(item["desired"]) > LOD_1:
			continue
		var cur_l: int = int(item["assigned"])
		var delta: int = int(item["t1"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= non_grass_ceiling:
			item["assigned"] = LOD_1
			used_tris += delta

	# A longer lens also promotes distant proxies. Prioritize the magnified foreground first.
	var normal_fy := _compute_focal_length_px(DEFAULT_CAMERA_FOV_DEG, DEFAULT_VIEWPORT_HEIGHT_PX)
	var detail_radius := clampf(maxf(CANOPY_BAND_NEAR_MAX_M, LOD_NEAR_DETAIL_DIST_M * fy / normal_fy),
		CANOPY_BAND_NEAR_MAX_M, CANOPY_BAND_MID_MAX_M)

	# Compute exact triangle reserve required to guarantee ALL in-view foreground (0-35 m primary,
	# 0-28 m shrubs) reach crisp >= LOD1 so Pass 2a can spend ALL remaining headroom on true micro-voxel LOD0
	# for the closest foreground hero trees, boulders, saplings & shrubs right in front of the lens!
	var in_view_lod1_reserve: int = 0
	for item: Dictionary in primary_items:
		if use_view_cone and not bool(item["in_view"]):
			break
		if float(item["dist"]) > detail_radius or int(item["desired"]) > LOD_1:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l >= 0 and cur_l <= LOD_1:
			continue
		in_view_lod1_reserve += maxi(int(item["t1"]) - _item_lod_tris(item, cur_l), 0)
	for item: Dictionary in shrub_items:
		if use_view_cone and not bool(item["in_view"]):
			break
		if float(item["dist"]) > 28.0 or int(item["desired"]) > LOD_1:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l >= 0 and cur_l <= LOD_1:
			continue
		in_view_lod1_reserve += maxi(int(item["t1"]) - _item_lod_tris(item, cur_l), 0)
	# Cap reserve so closest 2-4 hero trees/boulders right in front of the lens ALWAYS get true LOD0!
	in_view_lod1_reserve = mini(in_view_lod1_reserve, 22000)

	# Pass 2a: Prioritize nearest front-of-camera foreground hero canopy trunks (`dist <= 16 m`,
	# sorted ascending by camera distance) FIRST so foreground silver birches & canopy trunks right
	# in front of the lens win full micro-voxel LOD0 ahead of boulders, behind-camera trees,
	# mid-distance (`> 16 m`) canopies, and shrubs, while strictly honoring `non_grass_ceiling`!
	var pass2a_ceiling: int = maxi(non_grass_ceiling - in_view_lod1_reserve - 4000, used_tris)
	# Pass 2a-0: Front-of-camera hero canopy trunks within `<= 16 m` (primary_items is already
	# sorted by `in_front desc, in_view desc, dist asc, id asc`, so this runs nearest-first).
	for item: Dictionary in primary_items:
		if use_view_cone and not bool(item["in_front"]):
			break
		if int(item["layer"]) != LAYER_CANOPY_TREE:
			continue
		if (float(item["dist"]) > 16.0 and float(item["xz_dist"]) > 16.0) or int(item["desired"]) != LOD_0:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l == LOD_0:
			continue
		var delta: int = int(item["t0"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= pass2a_ceiling:
			item["assigned"] = LOD_0
			used_tris += delta
	# Pass 2a-1: Remaining front-of-camera hero trees & boulders (`<= 20 m 3D` / `<= 16 m XZ`).
	for item: Dictionary in primary_items:
		if use_view_cone and not bool(item["in_front"]):
			break
		var lyr: int = int(item["layer"])
		if lyr != LAYER_CANOPY_TREE and lyr != LAYER_BOULDER:
			continue
		if (float(item["dist"]) > 20.0 and float(item["xz_dist"]) > 16.0) or int(item["desired"]) != LOD_0:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l == LOD_0:
			continue
		var delta: int = int(item["t0"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= pass2a_ceiling:
			item["assigned"] = LOD_0
			used_tris += delta
	# Pass 2a-2: Remaining 360-deg close heroes (`<= 12 m`) so quick camera turns stay crisp.
	for item: Dictionary in primary_items:
		var lyr: int = int(item["layer"])
		if lyr != LAYER_CANOPY_TREE and lyr != LAYER_BOULDER:
			continue
		if float(item["dist"]) > LOD_NEAR_HERO_DIST_M or int(item["desired"]) != LOD_0:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l == LOD_0:
			continue
		var delta: int = int(item["t0"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= pass2a_ceiling:
			item["assigned"] = LOD_0
			used_tris += delta
	# Pass 2a-3: Mid-distance (`> 16 m .. 36 m`) in-view hero trees & boulders.
	for item: Dictionary in primary_items:
		if use_view_cone and not bool(item["in_view"]):
			break
		var lyr: int = int(item["layer"])
		if lyr != LAYER_CANOPY_TREE and lyr != LAYER_BOULDER:
			continue
		if (float(item["dist"]) > 36.0 and float(item["xz_dist"]) > 32.0) or int(item["desired"]) > LOD_1:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l == LOD_0:
			continue
		var delta: int = int(item["t0"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= pass2a_ceiling:
			item["assigned"] = LOD_0
			used_tris += delta
	# Pass 2a-4: In-view foreground shrubs (`<= 24 m 3D` / `<= 20 m XZ`) after hero canopies.
	for item: Dictionary in shrub_items:
		if use_view_cone and not bool(item["in_view"]):
			break
		if (float(item["dist"]) > 24.0 and float(item["xz_dist"]) > 20.0) or int(item["desired"]) > LOD_1:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l == LOD_0:
			continue
		var delta: int = int(item["t0"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= pass2a_ceiling:
			item["assigned"] = LOD_0
			used_tris += delta

	# Pass 2b: Upgrade ALL remaining IN-VIEW foreground (0-35 m+) trees, boulders, AND saplings -> crisp LOD1!
	for phase_b: int in range(2):
		if job != null and not (await job.checkpoint()):
			return
		for item: Dictionary in primary_items:
			if use_view_cone and not bool(item["in_view"]):
				break
			if float(item["dist"]) > detail_radius or int(item["desired"]) > LOD_1:
				continue
			var lyr: int = int(item["layer"])
			var is_hero: bool = (lyr == LAYER_CANOPY_TREE or lyr == LAYER_BOULDER)
			if phase_b == 0 and not is_hero:
				continue
			if phase_b == 1 and is_hero:
				continue
			var cur_l: int = int(item["assigned"])
			if cur_l >= 0 and cur_l <= LOD_1:
				continue
			var delta: int = int(item["t1"]) - _item_lod_tris(item, cur_l)
			if used_tris + delta <= non_grass_ceiling:
				item["assigned"] = LOD_1
				used_tris += delta

	# Pass 2d: Upgrade ALL remaining IN-VIEW foreground (0-35 m) Shrubs -> crisp LOD1!
	if job != null and not (await job.checkpoint()):
		return
	for item: Dictionary in shrub_items:
		if use_view_cone and not bool(item["in_view"]):
			break
		if float(item["dist"]) > CANOPY_BAND_NEAR_MAX_M or int(item["desired"]) > LOD_1:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l >= 0 and cur_l <= LOD_1:
			continue
		var delta: int = int(item["t1"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= non_grass_ceiling:
			item["assigned"] = LOD_1
			used_tris += delta

	# Pass 2c: Upgrade mid-field CanopyTrees, Boulders, and Saplings (desired <= LOD2) -> LOD2
	# (in-view first, then 360-degree surround) so midground hillside trees stay real GLB.
	for item: Dictionary in primary_items:
		if int(item["desired"]) > LOD_2:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l >= 0 and cur_l <= LOD_2:
			continue
		var delta: int = int(item["t2"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= non_grass_ceiling:
			item["assigned"] = LOD_2
			used_tris += delta

	# Pass 2c2: Fill CrownProxy floor for remaining distant (> 65 m saplings/boulders & > 90 m out-of-view trees).
	for item: Dictionary in primary_items:
		if int(item["assigned"]) >= 0:
			continue
		var tp: int = int(item["tp"])
		if used_tris + tp <= non_grass_ceiling:
			item["assigned"] = LOD_CROWN_PROXY
			used_tris += tp

	# Pass 2e: Upgrade remaining eligible trees, boulders and saplings to LOD1.
	for item: Dictionary in primary_items:
		if float(item["dist"]) <= detail_radius or int(item["desired"]) > LOD_1:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l >= 0 and cur_l <= LOD_1:
			continue
		var delta: int = int(item["t1"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= non_grass_ceiling:
			item["assigned"] = LOD_1
			used_tris += delta

	# Pass 2f: Upgrade remaining desired == LOD0 (near saplings, > 12 m hero trees/boulders, near shrubs) -> LOD0.
	for phase_f: int in range(4):
		if job != null and not (await job.checkpoint()):
			return
		var src_list: Array[Dictionary] = []
		if phase_f == 2 or phase_f == 3:
			src_list.assign(shrub_items)
		else:
			src_list.assign(primary_items)
		for item: Dictionary in src_list:
			if int(item["desired"]) != LOD_0:
				continue
			var cur_l: int = int(item["assigned"])
			if cur_l == LOD_0:
				continue
			var lyr: int = int(item["layer"])
			var d_m: float = float(item["dist"])
			var match_f: bool = false
			match phase_f:
				0:
					match_f = (lyr == LAYER_SAPLING) and d_m <= LOD_NEAR_HERO_DIST_M
				1:
					match_f = d_m > LOD_NEAR_HERO_DIST_M
				2:
					match_f = d_m <= LOD_NEAR_HERO_DIST_M
				3:
					match_f = d_m > LOD_NEAR_HERO_DIST_M
			if not match_f:
				continue
			var delta: int = int(item["t0"]) - _item_lod_tris(item, cur_l)
			if used_tris + delta <= non_grass_ceiling:
				item["assigned"] = LOD_0
				used_tris += delta

	# Pass 2g: Remaining in-draw Shrubs -> LOD2 (within desired <= LOD2) then CrownProxy.
	if job != null and not (await job.checkpoint()):
		return
	for item: Dictionary in shrub_items:
		if int(item["desired"]) > LOD_2:
			continue
		var cur_l: int = int(item["assigned"])
		if cur_l >= 0 and cur_l <= LOD_2:
			continue
		var delta: int = int(item["t2"]) - _item_lod_tris(item, cur_l)
		if used_tris + delta <= non_grass_ceiling:
			item["assigned"] = LOD_2
			used_tris += delta

	for item: Dictionary in shrub_items:
		if int(item["assigned"]) >= 0:
			continue
		if float(item["dist"]) <= CANOPY_BAND_NEAR_MAX_M:
			continue
		var tp: int = int(item["tp"])
		if used_tris + tp <= non_grass_ceiling:
			item["assigned"] = LOD_CROWN_PROXY
			used_tris += tp

	# Pass 3a: Allocate GrassClump visual groundcover using its dedicated monotonic slice
	# so grass density scales strictly Low <= Medium <= High <= Ultra within tier_budget.
	var grass_budget_remaining: int = mini(grass_reserve_tris, maxi(0, tier_budget - used_tris))
	for gp: Dictionary in grass_plans:
		if not bool(gp["in_draw"]):
			continue
		var batch: Dictionary = gp["batch"] as Dictionary
		var cnt: int = int(gp["count"])
		var desired_vis: int = clampi(int(round(float(cnt) * grass_ratio)), 0, cnt)
		if desired_vis <= 0:
			continue
		var tpi: int = maxi(1, int(batch["near_tris_per_inst"]))
		var max_fit: int = mini(desired_vis, maxi(0, grass_budget_remaining / tpi))
		if max_fit > 0:
			gp["visible_count"] = max_fit
			var cost: int = tpi * max_fit
			grass_budget_remaining -= cost
			used_tris += cost

	# Pass 3b: Allocate Wildflowers (real LOD0/1/2 up close, sprig proxy farther) in remaining budget.
	if job != null and not (await job.checkpoint()):
		return
	for item: Dictionary in wildflower_items:
		if int(item["assigned"]) == LOD_1:
			# Already counted in the magnified foreground. Charge only the
			# difference when the full flower mesh fits.
			var extra: int = int(item["t0"]) - int(item["t1"])
			if int(item["desired"]) == LOD_0 and used_tris + extra <= tier_budget:
				item["assigned"] = LOD_0
				used_tris += extra
			continue
		var des_l: int = int(item["desired"])
		var chosen_l: int = -1
		if des_l <= LOD_2:
			for try_l: int in range(des_l, LOD_CROWN_PROXY + 1):
				var cost_l: int = _item_lod_tris(item, try_l)
				if used_tris + cost_l <= tier_budget:
					chosen_l = try_l
					used_tris += cost_l
					break
		else:
			var tp: int = int(item["tp"])
			if used_tris + tp <= tier_budget:
				chosen_l = LOD_CROWN_PROXY
				used_tris += tp
		item["assigned"] = chosen_l

	# Commit per-instance LOD assignments into the batches.
	var near_12m_hero_count: int = 0
	var near_12m_hero_lod0_count: int = 0
	var near_12m_hero_lod1_count: int = 0
	var near_12m_hero_lod2_or_proxy_count: int = 0
	var near_35m_crown_proxy_count: int = 0

	for src_list: Array[Dictionary] in [primary_items, shrub_items, wildflower_items]:
		if job != null and not (await job.checkpoint()):
			return
		for item: Dictionary in src_list:
			var bs_idx: int = int(item["bs_idx"])
			var li: int = int(item["li"])
			var final_l: int = int(item["assigned"])
			var bs: Dictionary = batch_states[bs_idx] as Dictionary
			var b_ass: Array[int] = bs["assigned"]
			b_ass[li] = final_l

			var lyr: int = int(item["layer"])
			var d_m: float = float(item["dist"])
			if d_m <= CANOPY_BAND_NEAR_MAX_M and final_l == LOD_CROWN_PROXY and lyr in [LAYER_CANOPY_TREE, LAYER_SAPLING, LAYER_SHRUB, LAYER_BOULDER]:
				near_35m_crown_proxy_count += 1
			if (lyr == LAYER_CANOPY_TREE or lyr == LAYER_BOULDER) and d_m <= LOD_NEAR_HERO_DIST_M:
				near_12m_hero_count += 1
				if final_l == LOD_0:
					near_12m_hero_lod0_count += 1
				elif final_l == LOD_1:
					near_12m_hero_lod1_count += 1
				else:
					near_12m_hero_lod2_or_proxy_count += 1

	# Apply the whole budget together so new buckets cannot overlap the old allocation.
	if job != null and not (await job.checkpoint()):
		return
	for entry: Dictionary in desired_by_tile:
		entry["rec"]["desired_lods"] = entry["lods"]
	var lod_inst_counts: Array[int] = [0, 0, 0, 0]
	var lod_batch_counts: Array[int] = [0, 0, 0, 0]
	var lod_tri_totals: Array[int] = [0, 0, 0, 0]
	var visible_grass_instances: int = 0
	var grass_triangles: int = 0

	for bs: Dictionary in batch_states:
		var batch: Dictionary = bs["batch"] as Dictionary
		var lyr: int = int(bs["layer"])
		var draw_d: float = float(bs["draw_d"])
		var b_ass: Array[int] = bs["assigned"]
		var b_tris: Array = bs["lod_tris"] as Array

		var by_lod: Array = [[], [], [], []]
		for li: int in range(b_ass.size()):
			var al: int = b_ass[li]
			if al >= 0 and al <= LOD_CROWN_PROXY:
				(by_lod[al] as Array).append(li)

		var shadow_near: GeometryInstance3D.ShadowCastingSetting = (
			GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			if (near_shadows and lyr in [LAYER_CANOPY_TREE, LAYER_SAPLING, LAYER_BOULDER])
			else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		)
		var shadow_proxy: GeometryInstance3D.ShadowCastingSetting = (
			GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			if (proxy_shadows and lyr == LAYER_CANOPY_TREE)
			else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		)

		for l_idx: int in [LOD_0, LOD_1, LOD_2, LOD_CROWN_PROXY]:
			var sub_indices: PackedInt32Array = PackedInt32Array(by_lod[l_idx] as Array)
			# RTX 4060 shadow discipline: cast_shadow = ON strictly on LOD0 trees/saplings/boulders and close
			# LOD1 boulders (<= 90m), OFF on LOD1+ trees/saplings, all LOD2, shrubs, and wildflowers;
			# LOD_CROWN_PROXY follows `proxy_shadows` (OFF on Low/Medium/High, ON for canopy trees on Ultra).
			var allow_lod_shadow: bool = (l_idx == LOD_0) or (l_idx == LOD_1 and lyr == LAYER_BOULDER)
			var shadow_s: GeometryInstance3D.ShadowCastingSetting = (
				shadow_proxy if l_idx == LOD_CROWN_PROXY else (shadow_near if allow_lod_shadow else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF)
			)
			var vis_end: float = draw_d + 32.0
			var active_mmis: int = _apply_batch_lod_bucket(batch, l_idx, sub_indices, shadow_s, vis_end, false)
			var scnt: int = sub_indices.size()
			if scnt > 0:
				lod_inst_counts[l_idx] += scnt
				lod_batch_counts[l_idx] += active_mmis
				lod_tri_totals[l_idx] += int(b_tris[l_idx]) * scnt

	for gp: Dictionary in grass_plans:
		var batch: Dictionary = gp["batch"] as Dictionary
		var vis_cnt: int = int(gp["visible_count"])
		var draw_d: float = float(gp["draw_d"])
		var gmmi: MultiMeshInstance3D = batch.get("grass_mmi", null) as MultiMeshInstance3D
		var show_g: bool = vis_cnt > 0
		if gmmi != null and is_instance_valid(gmmi):
			gmmi.visible = show_g
			gmmi.visibility_range_begin = 0.0
			gmmi.visibility_range_end = draw_d + 8.0
			gmmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			if gmmi.multimesh != null:
				gmmi.multimesh.visible_instance_count = vis_cnt if show_g else 0
		if show_g:
			visible_grass_instances += vis_cnt
			grass_triangles += int(batch["near_tris_per_inst"]) * vis_cnt

	var near_glb_batches: int = lod_batch_counts[LOD_0] + lod_batch_counts[LOD_1] + lod_batch_counts[LOD_2]
	var near_glb_instances: int = lod_inst_counts[LOD_0] + lod_inst_counts[LOD_1] + lod_inst_counts[LOD_2]
	var proxy_batches: int = lod_batch_counts[LOD_CROWN_PROXY]
	var proxy_instances: int = lod_inst_counts[LOD_CROWN_PROXY]
	var final_visible_tris: int = (
		lod_tri_totals[LOD_0]
		+ lod_tri_totals[LOD_1]
		+ lod_tri_totals[LOD_2]
		+ lod_tri_totals[LOD_CROWN_PROXY]
		+ grass_triangles
		+ _midfield_triangles
		+ _grass_carpet_triangles
	)

	# Aggregate authoritative counts & species catalog resolution census.
	var total_auth: int = 0
	var layer_totals: Array[int] = [0, 0, 0, 0, 0, 0]
	var trunk_total: int = 0
	var cov_sum: float = 0.0
	for rec_v: Variant in _tiles.values():
		var rec: Dictionary = rec_v as Dictionary
		var node: Node3D = rec["node"] as Node3D
		if not node.visible:
			node.visible = true
			var trunk_body: StaticBody3D = rec["trunk_body"] as StaticBody3D
			if is_instance_valid(trunk_body):
				trunk_body.process_mode = Node.PROCESS_MODE_INHERIT
		var lcs: Array = rec["layer_counts"] as Array
		for li: int in range(6):
			var c_li: int = int(lcs[li])
			layer_totals[li] += c_li
			total_auth += c_li
		trunk_total += int(rec.get("trunk_collider_count", 0))
		cov_sum += float(rec.get("canopy_coverage_pct", 0.0))

	var catalog_sp: int = 0
	var fallback_sp: int = 0
	var sp_sources: Dictionary = {}
	for sp_v: Variant in _species_cache.keys():
		var sp_id: String = str(sp_v)
		var src: String = str((_species_cache[sp_v] as Dictionary).get("hydrated_from", "fallback"))
		sp_sources[sp_id] = src
		if src == "fallback":
			fallback_sp += 1
		else:
			catalog_sp += 1

	_cached_stats = {
		"tile_count": _tiles.size(),
		"active_tile_keys": get_active_tile_keys(),
		"current_revision": _current_revision,
		"rejected_stale_packets": _rejected_stale_count,
		"quality_tier": plan_tier,
		"focus_position": plan_focus,
		"camera_fov_deg": plan_fov,
		"viewport_height_px": plan_viewport,
		"authoritative_instance_count": total_auth,
		"canopy_count": layer_totals[LAYER_CANOPY_TREE],
		"sapling_count": layer_totals[LAYER_SAPLING],
		"shrub_count": layer_totals[LAYER_SHRUB],
		"understory_count": layer_totals[LAYER_SAPLING] + layer_totals[LAYER_SHRUB],
		"grass_count": layer_totals[LAYER_GRASS_CLUMP],
		"wildflower_count": layer_totals[LAYER_WILDFLOWER],
		"groundcover_count": layer_totals[LAYER_GRASS_CLUMP] + layer_totals[LAYER_WILDFLOWER],
		"boulder_count": layer_totals[LAYER_BOULDER],
		"collision_trunk_count": trunk_total,
		"lod0_instances": lod_inst_counts[LOD_0],
		"lod1_instances": lod_inst_counts[LOD_1],
		"lod2_instances": lod_inst_counts[LOD_2],
		"crown_proxy_instances": lod_inst_counts[LOD_CROWN_PROXY],
		"lod0_batches": lod_batch_counts[LOD_0],
		"lod1_batches": lod_batch_counts[LOD_1],
		"lod2_batches": lod_batch_counts[LOD_2],
		"crown_proxy_batches": lod_batch_counts[LOD_CROWN_PROXY],
		"lod0_triangles": lod_tri_totals[LOD_0],
		"lod1_triangles": lod_tri_totals[LOD_1],
		"lod2_triangles": lod_tri_totals[LOD_2],
		"crown_proxy_triangles": lod_tri_totals[LOD_CROWN_PROXY],
		"grass_triangles": grass_triangles,
		"near_12m_hero_count": near_12m_hero_count,
		"near_12m_hero_lod0_count": near_12m_hero_lod0_count,
		"near_12m_hero_lod1_count": near_12m_hero_lod1_count,
		"near_12m_hero_lod2_or_proxy_count": near_12m_hero_lod2_or_proxy_count,
		"near_35m_crown_proxy_count": near_35m_crown_proxy_count,
		"asset_defect_count": _asset_defect_diagnostics.size(),
		"excluded_by_mask_count": _excluded_by_mask_count,
		"near_glb_batch_count": near_glb_batches,
		"near_glb_instance_count": near_glb_instances,
		"crown_proxy_batch_count": proxy_batches,
		"crown_proxy_count": proxy_instances,
		"visible_grass_instance_count": visible_grass_instances + _grass_carpet_instance_count,
		"grass_carpet_chunk_count": _grass_carpet_chunks.size(),
		"grass_carpet_instance_count": _grass_carpet_instance_count,
		"grass_carpet_triangles": _grass_carpet_triangles,
		"grass_carpet_excluded_count": _grass_carpet_excluded_count,
		"midfield_canopy_tile_count": _midfield_tiles.size(),
		"midfield_canopy_instance_count": _midfield_instance_count,
		"midfield_canopy_triangles": _midfield_triangles,
		"midfield_canopy_excluded_count": _midfield_excluded_count,
		"midfield_canopy_band_m": [MIDFIELD_CANOPY_INNER_M, DEMAND_PLANNER_SCRIPT.get_midfield_canopy_band_m(plan_tier).y],
		"estimated_visible_triangles": final_visible_tris,
		"triangle_budget": MAX_VISIBLE_FOLIAGE_TRIANGLES,
		"tier_triangle_budget": tier_budget,
		"within_triangle_budget": final_visible_tris <= MAX_VISIBLE_FOLIAGE_TRIANGLES,
		"species_lod_cache_count": _species_lod_mesh_cache.size(),
		"resolved_catalog_species_count": catalog_sp,
		"fallback_species_count": fallback_sp,
		"resolved_species_sources": sp_sources,
		"mean_tile_canopy_coverage_pct": (cov_sum / float(_tiles.size())) if not _tiles.is_empty() else 0.0,
	}
	if job != null:
		_budget_replan = null


func _item_lod_tris(item: Dictionary, lod_idx: int) -> int:
	match lod_idx:
		LOD_0:
			return int(item["t0"])
		LOD_1:
			return int(item["t1"])
		LOD_2:
			return int(item["t2"])
		LOD_CROWN_PROXY:
			return int(item["tp"])
		_:
			return 0


# ==============================================================================
# Live Root Grounding Helpers (0.08..0.20 m Embedment)
# ==============================================================================

func _eval_support_callback(cb: Callable, pos: Vector3) -> Dictionary:
	var arg_cnt: int = cb.get_argument_count()
	var raw: Variant = null
	if arg_cnt == 2:
		raw = cb.call(pos.x, pos.z)
	else:
		raw = cb.call(pos.x, pos.y + 4.0, pos.z)

	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		if d.has("ok") and not bool(d.get("ok", false)):
			return {"ok": false}
		var y_val: float = NAN
		for k: String in ["y_m", "floor_y", "support_y", "height_m", "y"]:
			if d.has(k):
				y_val = float(d[k])
				break
		if is_nan(y_val) or is_inf(y_val):
			return {"ok": false}
		var out: Dictionary = {"ok": true, "y_m": y_val}
		if d.has("slope_rad"):
			out["slope_rad"] = float(d["slope_rad"])
		elif d.has("normal") and d["normal"] is Vector3:
			var n: Vector3 = (d["normal"] as Vector3).normalized()
			out["slope_rad"] = acos(clampf(n.y, -1.0, 1.0))
		return out
	elif raw is Vector3:
		var v: Vector3 = raw as Vector3
		if v.is_finite():
			return {"ok": true, "y_m": v.y}
	elif raw is float or raw is int:
		var f: float = float(raw)
		if not is_nan(f) and not is_inf(f):
			return {"ok": true, "y_m": f}
	return {"ok": false}


func _compute_root_embedment_m(layer: int, slope_rad: float, instance_id: int) -> float:
	var slope_deg: float = rad_to_deg(absf(slope_rad))
	var slope_frac: float = clampf(slope_deg / 38.0, 0.0, 1.0)
	var h: int = absi((instance_id * 1103515245 + 12345) & 0x7fffffff)
	var embed_t: float = float(h % 1000) / 999.0
	var bias: float = 0.25
	match layer:
		LAYER_CANOPY_TREE:
			bias = 0.30 + 0.45 * slope_frac + 0.25 * embed_t
		LAYER_BOULDER:
			bias = 0.35 + 0.40 * slope_frac + 0.25 * embed_t
		LAYER_SAPLING:
			bias = 0.20 + 0.40 * slope_frac + 0.25 * embed_t
		LAYER_SHRUB:
			bias = 0.15 + 0.35 * slope_frac + 0.20 * embed_t
		_:
			bias = 0.10 + 0.25 * embed_t
	bias = clampf(bias, 0.0, 1.0)
	return clampf(
		DEFAULT_MIN_ROOT_EMBED_M + (DEFAULT_MAX_ROOT_EMBED_M - DEFAULT_MIN_ROOT_EMBED_M) * bias,
		DEFAULT_MIN_ROOT_EMBED_M,
		DEFAULT_MAX_ROOT_EMBED_M
	)


# ==============================================================================
# Shared Lightweight Voxel-Crown Proxy & Botanical Grass-Card Mesh Builders
# (Pure indexed ArrayMesh — ZERO BoxMesh primitives!)
# ==============================================================================

static func clear_static_cache() -> void:
	_habitat_proxy_shader_cull = null
	_habitat_proxy_shader_nocull = null


static func _make_habitat_proxy_material(roughness: float, metallic: float = 0.0, cull_disabled: bool = false) -> ShaderMaterial:
	var sh: Shader = _habitat_proxy_shader_nocull if cull_disabled else _habitat_proxy_shader_cull
	if sh == null:
		sh = Shader.new()
		var cull_mode_str: String = "cull_disabled" if cull_disabled else "cull_back"
		sh.code = """shader_type spatial;
render_mode %s, depth_draw_opaque, blend_mix;
uniform float roughness_val : hint_range(0.04, 1.0) = 0.88;
uniform float metallic_val : hint_range(0.0, 1.0) = 0.0;
void fragment() {
	ALBEDO = COLOR.rgb;
	ROUGHNESS = roughness_val;
	METALLIC = metallic_val;
}
""" % cull_mode_str
		if cull_disabled:
			_habitat_proxy_shader_nocull = sh
		else:
			_habitat_proxy_shader_cull = sh
	var sm := ShaderMaterial.new()
	sm.shader = sh
	sm.set_shader_parameter("roughness_val", roughness)
	sm.set_shader_parameter("metallic_val", metallic)
	return sm


func _ensure_shared_resources() -> void:
	if _grass_blade_tex == null:
		_grass_blade_tex = _build_grass_blade_texture()
	if _grass_wind_mat == null:
		_grass_wind_mat = _build_flora_wind_material(true, false)
	if _wildflower_wind_mat == null:
		_wildflower_wind_mat = _build_flora_wind_material(true, true)
	if _grass_carpet_mat == null:
		_grass_carpet_mat = _build_flora_wind_material(true, false)
	if _proxy_foliage_mat == null:
		_proxy_foliage_mat = _make_habitat_proxy_material(0.88, 0.0)
	if _midfield_canopy_mat == null:
		_midfield_canopy_mat = _make_habitat_proxy_material(0.90, 0.0)
	if _proxy_rock_mat == null:
		_proxy_rock_mat = _make_habitat_proxy_material(0.92, 0.02)
	if _grass_card_mesh == null:
		_grass_card_mesh = _build_botanical_grass_card_mesh(false)
		_grass_card_tris = _count_mesh_triangles(_grass_card_mesh)
	if _wildflower_card_mesh == null:
		_wildflower_card_mesh = _build_botanical_grass_card_mesh(true)
		_wildflower_card_tris = _count_mesh_triangles(_wildflower_card_mesh)
	if _grass_carpet_mesh == null:
		_grass_carpet_mesh = _build_grass_carpet_tuft_mesh()
		_grass_carpet_mesh_tris = _count_mesh_triangles(_grass_carpet_mesh)
	if _midfield_crown_mesh == null:
		_midfield_crown_mesh = _build_midfield_multi_lobe_crown_mesh()
		_midfield_crown_tris = _count_mesh_triangles(_midfield_crown_mesh)


func _build_flora_wind_material(use_tex: bool, is_wildflower: bool) -> Material:
	if ResourceLoader.exists(FLORA_SPRIG_WIND_SHADER_PATH):
		var sh: Shader = ResourceLoader.load(FLORA_SPRIG_WIND_SHADER_PATH) as Shader
		if sh != null:
			var sm: ShaderMaterial = ShaderMaterial.new()
			sm.shader = sh
			sm.set_shader_parameter("use_albedo_texture", use_tex)
			if use_tex and _grass_blade_tex != null:
				sm.set_shader_parameter("albedo_tex", _grass_blade_tex)
				sm.set_shader_parameter("ground_cover_atlas_columns", float(CARD_ATLAS_COLUMNS))
				if is_wildflower:
					sm.set_shader_parameter("ground_cover_atlas_offset", float(CARD_BLOOM) / float(CARD_ATLAS_COLUMNS))
			sm.set_shader_parameter("alpha_scissor", 0.44)
			sm.set_shader_parameter("dome_tilt_strength", 0.0)
			sm.set_shader_parameter("sprig_arch_droop", 0.12)
			sm.set_shader_parameter("card_density_fill", 1.12)
			sm.set_shader_parameter("upward_normal_bias", 0.78)
			sm.set_shader_parameter("backface_ambient_lift", 0.24)
			sm.set_shader_parameter("lod_harmony_start_m", CANOPY_BAND_NEAR_MAX_M)
			sm.set_shader_parameter("lod_harmony_end_m", CANOPY_BAND_MID_MAX_M)
			sm.set_shader_parameter("lod_harmony_strength", 0.35)
			sm.set_shader_parameter("root_pin_uv_threshold", 0.94)
			sm.set_shader_parameter("subsurface_color", Color(0.54, 0.80, 0.28, 1.0))
			sm.set_shader_parameter("subsurface_strength", 0.62)
			sm.set_shader_parameter("wind_gust_strength", 0.38)
			sm.set_shader_parameter("flutter_amplitude_m", 0.042)
			sm.set_shader_parameter("sim_time", _wind_time_s)
			sm.set_shader_parameter("player_world_pos", _player_trample_pos)
			sm.set_shader_parameter("player_trample_radius_m", 1.65)
			sm.set_shader_parameter("player_trample_strength", 0.85)
			sm.set_shader_parameter("terrain_normal_align", 0.70)
			sm.set_shader_parameter("dither_fade_start_m", GRASS_CARPET_DITHER_START_M)
			sm.set_shader_parameter("dither_fade_end_m", GRASS_CARPET_DITHER_END_M)
			sm.set_shader_parameter("distance_dither_strength", 1.0)
			sm.set_shader_parameter("biome_tint_variation", 0.14)
			return sm
	return _make_habitat_proxy_material(0.86, 0.0, true)


func _build_grass_blade_texture() -> ImageTexture:
	var cell_size: int = 32
	var img: Image = Image.create(cell_size * CARD_ATLAS_COLUMNS, cell_size, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.0, 0.0, 0.0, 0.0))
	# A blade specifies root X, tip X, tip Y and widest half-width, in atlas pixels.
	var silhouettes: Array[Array] = [
		[Vector4(8, 2, 12, 1.9), Vector4(11, 7, 6, 1.7), Vector4(14, 11, 3, 2.0),
			Vector4(17, 19, 2, 1.7), Vector4(20, 25, 7, 2.0), Vector4(23, 30, 12, 1.7)],
		[Vector4(13, 2, 14, 4.0), Vector4(14, 6, 8, 3.2), Vector4(16, 16, 4, 3.0),
			Vector4(17, 25, 7, 3.6), Vector4(18, 30, 14, 3.9)],
		[Vector4(10, 7, 12, 1.2), Vector4(13, 12, 4, 1.3), Vector4(17, 18, 2, 1.25),
			Vector4(21, 22, 8, 1.2), Vector4(24, 28, 14, 1.25)],
		[Vector4(12, 6, 10, 1.2), Vector4(15, 12, 4, 1.1), Vector4(16, 16, 3, 1.2),
			Vector4(18, 23, 8, 1.2), Vector4(20, 27, 14, 1.1)],
	]
	for page: int in range(silhouettes.size()):
		for y: int in range(cell_size):
			for blade: Vector4 in silhouettes[page]:
				var tip_y: int = int(blade.z)
				if y < tip_y:
					continue
				var t: float = float(cell_size - 1 - y) / float(cell_size - 1 - tip_y)
				var center_x: float = lerpf(blade.x, blade.y, t * (0.4 + 0.6 * t))
				var half_width: float = blade.w * (1.0 - t * 0.82)
				if page == CARD_FERN:
					var leaflet: float = 0.6 if y % 3 == 0 else 1.0
					half_width = blade.w * sin(PI * t) * leaflet
				elif page == CARD_REED and t > 0.75:
					half_width = 1.35 if t < 0.97 else 0.5
				elif page == CARD_BLOOM and y <= tip_y + 4:
					half_width = 1.25 if y == tip_y or y == tip_y + 4 else 2.5
				var shade: float = lerpf(0.73, 1.0, t)
				var x0: int = maxi(0, ceili(center_x - maxf(half_width, 0.55) - 0.5))
				var x1: int = mini(cell_size - 1, floori(center_x + maxf(half_width, 0.55) - 0.5))
				for x: int in range(x0, x1 + 1):
					img.set_pixel(page * cell_size + x, y, Color(shade, shade, shade, 1.0))
	return ImageTexture.create_from_image(img)


func _build_botanical_grass_card_mesh(is_wildflower: bool) -> ArrayMesh:
	# 4-plane irregular tapered star-tuft (8 triangles; wildflower adds 4-tri bloom cap = 12 tris).
	# Root vertices strictly anchored at y=-0.02 and UV.y=1.0; strongly upward-biased normals (n.y >= 0.90)
	# eliminate rectangular billboard silhouettes and dark backlit slabs.
	var pos: Array = []
	var nrm: Array = []
	var uv: Array = []
	var col: Array = []
	var idx: Array = []

	var card_specs: Array[Dictionary] = [
		{"ang": 0.18, "w": 0.54, "h": 0.44, "lean": 0.08, "taper": 0.66},
		{"ang": 0.96, "w": 0.48, "h": 0.50, "lean": 0.10, "taper": 0.62},
		{"ang": 1.74, "w": 0.52, "h": 0.38, "lean": 0.07, "taper": 0.68},
		{"ang": 2.48, "w": 0.46, "h": 0.46, "lean": 0.09, "taper": 0.64},
	]
	var height_scale: float = 1.0 if not is_wildflower else 0.94
	var base_c: Color = Color(0.84, 0.84, 0.84, 1.0)
	var tip_c: Color = Color.WHITE

	for spec: Dictionary in card_specs:
		var ang: float = float(spec["ang"])
		var w_half: float = float(spec["w"]) * 0.5
		var h_card: float = float(spec["h"]) * height_scale
		var lean_m: float = float(spec["lean"])
		var taper: float = float(spec["taper"])
		var right: Vector3 = Vector3(cos(ang), 0.0, sin(ang)) * w_half
		var lean: Vector3 = Vector3(-sin(ang) * lean_m, h_card, cos(ang) * lean_m)
		var n: Vector3 = Vector3(-sin(ang) * 0.22, 0.96, cos(ang) * 0.22).normalized()
		var v0: Vector3 = -right + Vector3(0.0, -0.02, 0.0)
		var v1: Vector3 = right + Vector3(0.0, -0.02, 0.0)
		var v2: Vector3 = right * taper + lean
		var v3: Vector3 = -right * taper + lean
		var base: int = pos.size()
		pos.append(v0)
		pos.append(v1)
		pos.append(v2)
		pos.append(v3)
		nrm.append(n)
		nrm.append(n)
		nrm.append(n)
		nrm.append(n)
		uv.append(Vector2(0.0, 1.0))
		uv.append(Vector2(1.0, 1.0))
		uv.append(Vector2(1.0, 0.0))
		uv.append(Vector2(0.0, 0.0))
		col.append(base_c)
		col.append(base_c)
		col.append(tip_c)
		col.append(tip_c)
		idx.append(base)
		idx.append(base + 1)
		idx.append(base + 2)
		idx.append(base)
		idx.append(base + 2)
		idx.append(base + 3)

	if is_wildflower:
		var center: Vector3 = Vector3(0.0, 0.42 * height_scale, 0.0)
		var r_bl: float = 0.20
		var bc: Color = Color.WHITE
		var base_r: int = pos.size()
		pos.append(center + Vector3(0.0, 0.05, 0.0))
		nrm.append(Vector3.UP)
		uv.append(Vector2(0.5, 0.2))
		col.append(bc)
		for k: int in range(4):
			var a: float = float(k) * (TAU * 0.25) + 0.4
			pos.append(center + Vector3(cos(a) * r_bl, 0.0, sin(a) * r_bl))
			nrm.append(Vector3.UP)
			uv.append(Vector2(0.5, 0.25))
			col.append(bc)
		for k: int in range(4):
			idx.append(base_r)
			idx.append(base_r + 1 + k)
			idx.append(base_r + 1 + ((k + 1) % 4))

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array(pos)
	arrays[Mesh.ARRAY_NORMAL] = PackedVector3Array(nrm)
	arrays[Mesh.ARRAY_TEX_UV] = PackedVector2Array(uv)
	arrays[Mesh.ARRAY_COLOR] = PackedColorArray(col)
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array(idx)
	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _get_or_build_proxy_mesh(species_id: String, layer: int, bounds: AABB) -> Dictionary:
	var pkey: String = "%s::%d" % [species_id, layer]
	if _proxy_mesh_cache.has(pkey):
		return _proxy_mesh_cache[pkey] as Dictionary

	var target_aabb: AABB = bounds
	if target_aabb.size.length_squared() < 0.02:
		var def_sz: Vector3 = Vector3(4.2, 5.4, 4.2) if layer in [LAYER_CANOPY_TREE, LAYER_SAPLING] else Vector3(1.4, 1.2, 1.4)
		target_aabb = AABB(Vector3(-def_sz.x * 0.5, 0.0, -def_sz.z * 0.5), def_sz)

	# Use exact species-extracted LOD0 foliage albedo so LOD2 <-> CrownProxy transitions have 0 color jump!
	var col: Color = _resolve_species_continuous_albedo(species_id, layer)
	if layer == LAYER_WILDFLOWER:
		var proto: Dictionary = _species_cache.get(species_id, {})
		var flower_parts: Array = proto.get("near_parts", [])
		var atlas_color: Color = _sample_wildflower_albedo(flower_parts, col)
		var wf_xf: Transform3D = _compute_aabb_fit_xform(_wildflower_card_mesh.get_aabb(), target_aabb, 0.25, 4.0)
		var wf_rec: Dictionary = {
			"mesh": _wildflower_card_mesh,
			"material": _wildflower_wind_mat,
			"tris": _wildflower_card_tris,
			"local_xform": wf_xf,
			"use_colors": true,
			"inst_color": atlas_color.srgb_to_linear(),
		}
		_proxy_mesh_cache[pkey] = wf_rec
		return wf_rec

	var mesh: ArrayMesh
	var mat: Material = _proxy_foliage_mat
	var sz: Vector3 = target_aabb.size

	if layer == LAYER_BOULDER:
		mesh = _build_chamfered_boulder_proxy_mesh(sz, col)
		mat = _proxy_rock_mat
	elif layer == LAYER_SHRUB:
		mesh = _build_voxel_shrub_proxy_mesh(sz, col)
		mat = _proxy_foliage_mat
	else:
		var is_conifer: bool = (
			species_id.contains("pine")
			or species_id.contains("spruce")
			or species_id.contains("fir")
			or species_id.contains("larch")
			or species_id.contains("cypress")
		)
		mesh = _build_voxel_crown_tree_proxy_mesh(sz, col, is_conifer, layer == LAYER_SAPLING)
		mat = _proxy_foliage_mat

	# Fit proxy vertices cleanly to the exact LOD0 reference AABB so transitioning
	# LOD2 <-> CrownProxy never produces scale jumps or vertical popping.
	mesh = _fit_array_mesh_to_aabb(mesh, target_aabb)

	var tris: int = _count_mesh_triangles(mesh)
	var rec: Dictionary = {
		"mesh": mesh,
		"material": mat,
		"tris": tris,
		"local_xform": Transform3D.IDENTITY,
		"use_colors": false,
		"inst_color": Color.WHITE,
	}
	_proxy_mesh_cache[pkey] = rec
	return rec


func _build_voxel_crown_tree_proxy_mesh(
	sz: Vector3,
	canopy_col: Color,
	is_conifer: bool,
	is_sapling: bool = false
) -> ArrayMesh:
	# Compact stepped outward-CW voxel crown + narrow tapered trunk (~32-38 tris total)
	# so distant CrownProxy batches stay well within the 244k High habitat triangle budget
	# while avoiding dark downward-tilted lower-crown normals.
	var pos: Array = []
	var nrm: Array = []
	var col: Array = []
	var idx: Array = []

	var total_h: float = maxf(sz.y, 0.8)
	var crown_r: float = maxf(maxf(sz.x, sz.z) * 0.5, 0.4)
	var bark_lo: Color = Color(0.30, 0.22, 0.15, 1.0)
	var bark_hi: Color = Color(0.42, 0.32, 0.22, 1.0)
	var trunk_h: float = total_h * (0.30 if is_conifer else 0.40)
	var sides: int = 4 if is_sapling else 5
	_append_frustum_prism(pos, nrm, col, idx, Vector3.ZERO, trunk_h, crown_r * 0.13, crown_r * 0.085, 4, bark_lo, bark_hi, false, false, 0.0)

	var dark_c: Color = canopy_col.darkened(0.12)
	var mid_c: Color = canopy_col
	var top_c: Color = canopy_col.lightened(0.16)

	if is_conifer:
		# 2 stepped conifer whorls with crisp peak cap and sunlit upward normal bias (~28-33 tris).
		_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, total_h * 0.24, 0.0), total_h * 0.36, crown_r * 1.0, crown_r * 0.48, sides, dark_c, mid_c, false, false, 0.24)
		_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, total_h * 0.54, 0.0), total_h * 0.46, crown_r * 0.72, crown_r * 0.08, sides, mid_c, top_c, true, false, 0.30)
	else:
		# Broadleaf 2-tier stepped organic voxel crown (tapered inward so side normals catch sunlight, ~28-33 tris).
		_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, total_h * 0.35, 0.0), total_h * 0.35, crown_r * 1.0, crown_r * 0.88, sides, dark_c, mid_c, false, false, 0.28)
		_append_frustum_prism(pos, nrm, col, idx, Vector3(crown_r * 0.07, total_h * 0.65, -crown_r * 0.05), total_h * 0.35, crown_r * 0.82, crown_r * 0.32, sides, mid_c, top_c, true, false, 0.34)

	return _finalize_colored_array_mesh(pos, nrm, col, idx)


func _build_voxel_shrub_proxy_mesh(sz: Vector3, shrub_col: Color) -> ArrayMesh:
	var pos: Array = []
	var nrm: Array = []
	var col: Array = []
	var idx: Array = []
	var h: float = maxf(sz.y, 0.35)
	var r: float = maxf(maxf(sz.x, sz.z) * 0.5, 0.25)
	_append_frustum_prism(pos, nrm, col, idx, Vector3.ZERO, h * 0.62, r * 0.88, r * 1.0, 4, shrub_col.darkened(0.20), shrub_col, false)
	_append_frustum_prism(pos, nrm, col, idx, Vector3(0.0, h * 0.54, 0.0), h * 0.44, r * 0.80, r * 0.32, 4, shrub_col, shrub_col.lightened(0.14), true)
	return _finalize_colored_array_mesh(pos, nrm, col, idx)


func _build_chamfered_boulder_proxy_mesh(sz: Vector3, rock_col: Color) -> ArrayMesh:
	var pos: Array = []
	var nrm: Array = []
	var col: Array = []
	var idx: Array = []
	var h: float = maxf(sz.y, 0.25)
	var r: float = maxf(maxf(sz.x, sz.z) * 0.5, 0.20)
	_append_frustum_prism(pos, nrm, col, idx, Vector3.ZERO, h * 0.68, r * 1.0, r * 0.84, 5, rock_col.darkened(0.16), rock_col, false)
	_append_frustum_prism(pos, nrm, col, idx, Vector3(r * 0.05, h * 0.60, -r * 0.04), h * 0.38, r * 0.82, r * 0.42, 5, rock_col, rock_col.lightened(0.12), true)
	return _finalize_colored_array_mesh(pos, nrm, col, idx)


func _fit_array_mesh_to_aabb(src_mesh: ArrayMesh, target_aabb: AABB) -> ArrayMesh:
	if src_mesh == null or src_mesh.get_surface_count() <= 0 or target_aabb.size.length_squared() <= 1e-6:
		return src_mesh
	var src_aabb: AABB = src_mesh.get_aabb()
	if src_aabb.size.length_squared() <= 1e-6:
		return src_mesh
	var sx: float = target_aabb.size.x / maxf(src_aabb.size.x, 1e-4)
	var sy: float = target_aabb.size.y / maxf(src_aabb.size.y, 1e-4)
	var sz: float = target_aabb.size.z / maxf(src_aabb.size.z, 1e-4)
	var inv_s := Vector3(1.0 / maxf(sx, 1e-4), 1.0 / maxf(sy, 1e-4), 1.0 / maxf(sz, 1e-4))

	var dst_mesh: ArrayMesh = ArrayMesh.new()
	for s_idx: int in range(src_mesh.get_surface_count()):
		var arrays: Array = src_mesh.surface_get_arrays(s_idx)
		var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array
		for i: int in range(verts.size()):
			var v: Vector3 = verts[i]
			verts[i] = Vector3(
				target_aabb.position.x + (v.x - src_aabb.position.x) * sx,
				target_aabb.position.y + (v.y - src_aabb.position.y) * sy,
				target_aabb.position.z + (v.z - src_aabb.position.z) * sz
			)
		arrays[Mesh.ARRAY_VERTEX] = verts
		if arrays[Mesh.ARRAY_NORMAL] is PackedVector3Array:
			var nrms: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array
			for i: int in range(nrms.size()):
				var n: Vector3 = nrms[i]
				var nn: Vector3 = Vector3(n.x * inv_s.x, n.y * inv_s.y, n.z * inv_s.z)
				nrms[i] = nn.normalized() if nn.length_squared() > 1e-8 else Vector3.UP
			arrays[Mesh.ARRAY_NORMAL] = nrms
		dst_mesh.add_surface_from_arrays(src_mesh.surface_get_primitive_type(s_idx), arrays)
		var smat: Material = src_mesh.surface_get_material(s_idx)
		if smat != null:
			dst_mesh.surface_set_material(s_idx, smat)
	return dst_mesh


func _append_frustum_prism(
	pos: Array,
	nrm: Array,
	col: Array,
	idx: Array,
	origin: Vector3,
	height: float,
	r_bot: float,
	r_top: float,
	sides: int,
	col_bot: Color,
	col_top: Color,
	cap_top: bool,
	cap_bottom: bool = false,
	upward_normal_bias: float = 0.0
) -> void:
	var n_s: int = maxi(4, sides)
	var bot: Array[Vector3] = []
	var top: Array[Vector3] = []
	for i: int in range(n_s):
		var a: float = (float(i) / float(n_s)) * TAU
		var asym: float = 0.90 + 0.14 * sin(a * 2.0 + 0.5)
		var ca: float = cos(a) * asym
		var sa: float = sin(a) * asym
		bot.append(origin + Vector3(ca * r_bot, 0.0, sa * r_bot))
		top.append(origin + Vector3(ca * r_top, height, sa * r_top))

	for i: int in range(n_s):
		var ni: int = (i + 1) % n_s
		var p0: Vector3 = bot[i]
		var p1: Vector3 = bot[ni]
		var p2: Vector3 = top[ni]
		var p3: Vector3 = top[i]
		# Enforce strict Godot outward-CW front-face winding: (p2 - p0) x (p1 - p0) must point outward.
		var gn: Vector3 = (p2 - p0).cross(p1 - p0)
		var fmid: Vector3 = (p0 + p1 + p2 + p3) * 0.25
		var radial: Vector3 = Vector3(fmid.x - origin.x, 0.0, fmid.z - origin.z)
		var swapped: bool = false
		if gn.dot(radial) < 0.0:
			var sw: Vector3 = p1
			p1 = p3
			p3 = sw
			gn = -gn
			swapped = true
		var fn: Vector3 = gn.normalized() if gn.length_squared() >= 1e-6 else Vector3.UP
		if upward_normal_bias > 0.0:
			fn = (fn + Vector3.UP * upward_normal_bias).normalized()
		var shade: float = 0.88 + 0.12 * cos(float(i) * 1.1)
		var cb: Color = Color(col_bot.r * shade, col_bot.g * shade, col_bot.b * shade, 1.0)
		var ct: Color = Color(col_top.r * shade, col_top.g * shade, col_top.b * shade, 1.0)
		var base: int = pos.size()
		pos.append(p0)
		pos.append(p1)
		pos.append(p2)
		pos.append(p3)
		nrm.append(fn)
		nrm.append(fn)
		nrm.append(fn)
		nrm.append(fn)
		col.append(cb)
		col.append(ct if swapped else cb)
		col.append(ct)
		col.append(cb if swapped else ct)
		idx.append(base)
		idx.append(base + 1)
		idx.append(base + 2)
		idx.append(base)
		idx.append(base + 2)
		idx.append(base + 3)

	if cap_top and r_top > 0.02:
		var cap_c: Vector3 = origin + Vector3(0.0, height + minf(height * 0.14, 0.06), 0.0)
		for i: int in range(n_s):
			var ni: int = (i + 1) % n_s
			var p0: Vector3 = cap_c
			var p1: Vector3 = top[i]
			var p2: Vector3 = top[ni]
			var fn: Vector3 = (p2 - p0).cross(p1 - p0).normalized()
			if fn.y < 0.0:
				var tmp: Vector3 = p1
				p1 = p2
				p2 = tmp
				fn = -fn
			var base: int = pos.size()
			pos.append(p0)
			pos.append(p1)
			pos.append(p2)
			nrm.append(fn)
			nrm.append(fn)
			nrm.append(fn)
			col.append(col_top)
			col.append(col_top)
			col.append(col_top)
			idx.append(base)
			idx.append(base + 1)
			idx.append(base + 2)

	if cap_bottom and r_bot > 0.02:
		var cap_b: Vector3 = origin + Vector3(0.0, -minf(height * 0.05, 0.02), 0.0)
		var bot_c: Color = col_bot.darkened(0.08)
		for i: int in range(n_s):
			var ni: int = (i + 1) % n_s
			var p0: Vector3 = cap_b
			var p1: Vector3 = bot[ni]
			var p2: Vector3 = bot[i]
			var fn: Vector3 = (p2 - p0).cross(p1 - p0).normalized()
			if fn.y > 0.0:
				var tmp: Vector3 = p1
				p1 = p2
				p2 = tmp
				fn = -fn
			var base: int = pos.size()
			pos.append(p0)
			pos.append(p1)
			pos.append(p2)
			nrm.append(fn)
			nrm.append(fn)
			nrm.append(fn)
			col.append(bot_c)
			col.append(bot_c)
			col.append(bot_c)
			idx.append(base)
			idx.append(base + 1)
			idx.append(base + 2)


func _finalize_colored_array_mesh(pos: Array, nrm: Array, col: Array, idx: Array) -> ArrayMesh:
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array(pos)
	arrays[Mesh.ARRAY_NORMAL] = PackedVector3Array(nrm)
	arrays[Mesh.ARRAY_COLOR] = PackedColorArray(col)
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array(idx)
	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _species_palette_color(species_id: String, layer: int) -> Color:
	var low: String = species_id.to_lower()
	if layer == LAYER_BOULDER:
		if low.contains("basalt"):
			return Color(0.28, 0.30, 0.34, 1.0)
		if low.contains("moss"):
			return Color(0.42, 0.48, 0.38, 1.0)
		return Color(0.52, 0.50, 0.46, 1.0)
	if low.contains("crimson") or low.contains("maple"):
		return Color(0.72, 0.30, 0.16, 1.0)
	if low.contains("golden") or low.contains("ginkgo") or low.contains("sugar_maple"):
		return Color(0.78, 0.62, 0.20, 1.0)
	if low.contains("cherry") or low.contains("blossom"):
		return Color(0.86, 0.62, 0.68, 1.0)
	if low.contains("snow") or low.contains("rime") or low.contains("larch") or low.contains("fir"):
		return Color(0.22, 0.38, 0.32, 1.0)
	if low.contains("pine") or low.contains("cypress"):
		return Color(0.18, 0.36, 0.24, 1.0)
	if low.contains("birch") or low.contains("beech") or low.contains("oak"):
		return Color(0.24, 0.48, 0.24, 1.0)
	if low.contains("willow") or low.contains("fern") or low.contains("reed"):
		return Color(0.28, 0.54, 0.30, 1.0)
	if low.contains("bluebell") or low.contains("hydrangea"):
		return Color(0.46, 0.56, 0.84, 1.0)
	if low.contains("rose") or low.contains("briar"):
		return Color(0.32, 0.50, 0.28, 1.0)
	return Color(0.30, 0.54, 0.26, 1.0)


# ==============================================================================
# Pure Utility Helpers
# ==============================================================================

func _transform_aabb(local_aabb: AABB, xf: Transform3D) -> AABB:
	var p: Vector3 = local_aabb.position
	var s: Vector3 = local_aabb.size
	var corners: Array[Vector3] = [
		Vector3(p.x, p.y, p.z),
		Vector3(p.x + s.x, p.y, p.z),
		Vector3(p.x, p.y + s.y, p.z),
		Vector3(p.x, p.y, p.z + s.z),
		Vector3(p.x + s.x, p.y + s.y, p.z),
		Vector3(p.x + s.x, p.y, p.z + s.z),
		Vector3(p.x, p.y + s.y, p.z + s.z),
		Vector3(p.x + s.x, p.y + s.y, p.z + s.z),
	]
	var mn := Vector3(INF, INF, INF)
	var mx := Vector3(-INF, -INF, -INF)
	for c: Vector3 in corners:
		var wc: Vector3 = xf * c
		mn.x = minf(mn.x, wc.x)
		mn.y = minf(mn.y, wc.y)
		mn.z = minf(mn.z, wc.z)
		mx.x = maxf(mx.x, wc.x)
		mx.y = maxf(mx.y, wc.y)
		mx.z = maxf(mx.z, wc.z)
	return AABB(mn, mx - mn)


func _compute_aabb_fit_xform(
	src_aabb: AABB,
	dst_aabb: AABB,
	min_scale: float = 0.80,
	max_scale: float = 1.25
) -> Transform3D:
	if src_aabb.size.length_squared() <= 1e-6 or dst_aabb.size.length_squared() <= 1e-6:
		return Transform3D.IDENTITY
	var sx: float = clampf(dst_aabb.size.x / maxf(src_aabb.size.x, 1e-4), min_scale, max_scale)
	var sy: float = clampf(dst_aabb.size.y / maxf(src_aabb.size.y, 1e-4), min_scale, max_scale)
	var sz: float = clampf(dst_aabb.size.z / maxf(src_aabb.size.z, 1e-4), min_scale, max_scale)
	var src_anchor := Vector3(
		src_aabb.position.x + src_aabb.size.x * 0.5,
		src_aabb.position.y,
		src_aabb.position.z + src_aabb.size.z * 0.5
	)
	var dst_anchor := Vector3(
		dst_aabb.position.x + dst_aabb.size.x * 0.5,
		dst_aabb.position.y,
		dst_aabb.position.z + dst_aabb.size.z * 0.5
	)
	var scale_basis: Basis = Basis.from_scale(Vector3(sx, sy, sz))
	var origin: Vector3 = dst_anchor - (scale_basis * src_anchor)
	return Transform3D(scale_basis, origin)


func _compute_aabb_ratio_delta(ref_aabb: AABB, test_aabb: AABB) -> float:
	if ref_aabb.size.length_squared() <= 1e-6 or test_aabb.size.length_squared() <= 1e-6:
		return 0.0
	var dx: float = absf(test_aabb.size.x / maxf(ref_aabb.size.x, 1e-4) - 1.0)
	var dy: float = absf(test_aabb.size.y / maxf(ref_aabb.size.y, 1e-4) - 1.0)
	var dz: float = absf(test_aabb.size.z / maxf(ref_aabb.size.z, 1e-4) - 1.0)
	var dd: float = absf(test_aabb.size.length() / maxf(ref_aabb.size.length(), 1e-4) - 1.0)
	return maxf(maxf(dx, dy), maxf(dz, dd))


func _count_mesh_triangles(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var total: int = 0
	var sc: int = mesh.get_surface_count()
	for s: int in range(sc):
		if mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
			continue
		var ilen: int = mesh.surface_get_array_index_len(s)
		if ilen >= 3:
			total += ilen / 3
		else:
			total += mesh.surface_get_array_len(s) / 3
	return total


func _sanitize_name(raw: String) -> String:
	var out: String = raw.strip_edges()
	for ch: String in ["/", ":", ".", "@", "\"", " "]:
		out = out.replace(ch, "_")
	return out if not out.is_empty() else "species"


func _as_packed_i64(v: Variant) -> PackedInt64Array:
	if v is PackedInt64Array:
		return v as PackedInt64Array
	if v is Array:
		return PackedInt64Array(v as Array)
	return PackedInt64Array()


func _as_packed_i32(v: Variant) -> PackedInt32Array:
	if v is PackedInt32Array:
		return v as PackedInt32Array
	if v is Array:
		return PackedInt32Array(v as Array)
	return PackedInt32Array()


func _as_packed_f32(v: Variant) -> PackedFloat32Array:
	if v is PackedFloat32Array:
		return v as PackedFloat32Array
	if v is Array:
		return PackedFloat32Array(v as Array)
	return PackedFloat32Array()


func _as_packed_str(v: Variant) -> PackedStringArray:
	if v is PackedStringArray:
		return v as PackedStringArray
	if v is Array:
		return PackedStringArray(v as Array)
	return PackedStringArray()


func _as_packed_vec3(v: Variant) -> PackedVector3Array:
	if v is PackedVector3Array:
		return v as PackedVector3Array
	if v is Array:
		return PackedVector3Array(v as Array)
	return PackedVector3Array()


# ==============================================================================
# WP-070-N Continuity, Albedo Extraction, Diagnostics & Exclusion Mask Helpers
# ==============================================================================

func _record_asset_defect(
	species_id: String,
	defect_code: String,
	severity: String,
	detail: String,
	metrics_dict: Dictionary = {}
) -> void:
	var dkey: String = "%s::%s" % [species_id, defect_code]
	if _asset_defect_keys.has(dkey):
		return
	_asset_defect_keys[dkey] = true
	_asset_defect_diagnostics.append({
		"species_id": species_id,
		"defect_code": defect_code,
		"severity": severity,
		"detail": detail,
		"handoff_owner": "helium",
		"action": "handoff_to_helium_do_not_resculpt_in_engine",
		"metrics": metrics_dict.duplicate(true),
	})


func _extract_species_dominant_albedo(parts: Array, species_id: String) -> Dictionary:
	var fallback_col: Color = _species_palette_color(species_id, LAYER_CANOPY_TREE)
	var sum_r: float = 0.0
	var sum_g: float = 0.0
	var sum_b: float = 0.0
	var samples: int = 0

	for p_v: Variant in parts:
		var p: Dictionary = p_v as Dictionary
		var mesh: Mesh = p.get("mesh", null) as Mesh
		if mesh == null:
			continue
		var aabb: AABB = mesh.get_aabb()
		var canopy_y_cut: float = aabb.position.y + aabb.size.y * 0.38
		for s_idx: int in range(mesh.get_surface_count()):
			var arrays: Array = mesh.surface_get_arrays(s_idx)
			var smat: Material = mesh.surface_get_material(s_idx)
			var mat_col: Color = Color.WHITE
			if smat is StandardMaterial3D:
				mat_col = (smat as StandardMaterial3D).albedo_color
			if arrays.size() > Mesh.ARRAY_COLOR and arrays[Mesh.ARRAY_COLOR] is PackedColorArray:
				var cols: PackedColorArray = arrays[Mesh.ARRAY_COLOR] as PackedColorArray
				var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array if (arrays[Mesh.ARRAY_VERTEX] is PackedVector3Array) else PackedVector3Array()
				var step: int = maxi(1, cols.size() / 96)
				var i: int = 0
				while i < cols.size():
					var accept: bool = true
					if i < verts.size() and aabb.size.y > 1.8 and verts[i].y < canopy_y_cut:
						accept = false
					if accept:
						var c: Color = cols[i] * mat_col
						sum_r += c.r
						sum_g += c.g
						sum_b += c.b
						samples += 1
					i += step
			elif smat is StandardMaterial3D:
				var std_m: StandardMaterial3D = smat as StandardMaterial3D
				if std_m.albedo_texture != null:
					var img: Image = std_m.albedo_texture.get_image()
					if img != null and not img.is_empty():
						var iw: int = img.get_width()
						var ih: int = img.get_height()
						for sy: int in range(0, ih, maxi(1, ih / 8)):
							for sx: int in range(0, iw, maxi(1, iw / 8)):
								var px_c: Color = img.get_pixel(sx, sy)
								if px_c.a > 0.35:
									sum_r += px_c.r * mat_col.r
									sum_g += px_c.g * mat_col.g
									sum_b += px_c.b * mat_col.b
									samples += 1
				elif not mat_col.is_equal_approx(Color.WHITE):
					sum_r += mat_col.r
					sum_g += mat_col.g
					sum_b += mat_col.b
					samples += 1

	if samples > 0:
		var avg := Color(
			clampf(sum_r / float(samples), 0.04, 0.96),
			clampf(sum_g / float(samples), 0.04, 0.96),
			clampf(sum_b / float(samples), 0.04, 0.96),
			1.0
		)
		return {"extracted": true, "color": avg}
	return {"extracted": false, "color": fallback_col}


## Sample the bloom part of the actual LOD0 atlas at mesh UVs. Atlas padding and
## lower stems are poor proxies for the hue seen just before the card takes over.
func _sample_wildflower_albedo(parts: Array, fallback_color: Color) -> Color:
	var total := Vector3.ZERO
	var samples: int = 0
	var petals := Vector3.ZERO
	var petal_samples := 0
	for part: Dictionary in parts:
		var mesh: Mesh = part["mesh"]
		var local_bounds: AABB = mesh.get_aabb()
		var bloom_y: float = local_bounds.position.y + local_bounds.size.y * 0.56
		for surface: int in range(mesh.get_surface_count()):
			var material: Material = mesh.surface_get_material(surface)
			var texture: Texture2D = null
			if material is ShaderMaterial and material.has_meta("atlas_page_key"):
				texture = (material as ShaderMaterial).get_shader_parameter("albedo_ao_tex") as Texture2D
			elif material is StandardMaterial3D:
				texture = (material as StandardMaterial3D).albedo_texture
			if texture == null:
				continue
			var arrays: Array = mesh.surface_get_arrays(surface)
			if arrays[Mesh.ARRAY_TEX_UV] == null:
				continue
			var uv: PackedVector2Array = arrays[Mesh.ARRAY_TEX_UV]
			var vertices: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
			var img: Image = texture.get_image()
			if img == null or img.is_empty():
				continue
			if img.is_compressed() and img.decompress() != OK:
				continue
			var w: int = img.get_width()
			var h: int = img.get_height()
			for i: int in range(0, mini(uv.size(), vertices.size()), maxi(1, uv.size() / 192)):
				if vertices[i].y < bloom_y:
					continue
				var x: int = clampi(floori(uv[i].x * w), 0, w - 1)
				var y: int = clampi(floori(uv[i].y * h), 0, h - 1)
				var c: Color = img.get_pixel(x, y)
				if c.a <= 0.02:
					continue
				total += Vector3(c.r, c.g, c.b)
				samples += 1
				# Tall leaves often outnumber blossoms even at crown height.
				# Prefer lit, non-leaf samples of any hue. Keep the crown mean
				# for green blooms or sparse atlases with no distinct accent.
				if maxf(c.r, c.b) >= 0.4 and c.g <= maxf(c.r, c.b) + 0.03:
					petals += Vector3(c.r, c.g, c.b)
					petal_samples += 1
	if samples == 0:
		return fallback_color
	if petal_samples >= maxi(3, ceili(samples * 0.06)):
		var tint := petals / float(petal_samples)
		return Color(tint.x, tint.y, tint.z, 1.0)
	var avg: Vector3 = total / float(samples)
	return Color(avg.x, avg.y, avg.z, 1.0)


func _resolve_species_continuous_albedo(species_id: String, layer: int) -> Color:
	if _species_cache.has(species_id):
		var proto: Dictionary = _species_cache[species_id] as Dictionary
		if bool(proto.get("albedo_extracted", false)):
			return proto.get("species_albedo", _species_palette_color(species_id, layer)) as Color
	return _species_palette_color(species_id, layer)


func _compute_band_continuous_albedo(base_col: Color, band_index: int) -> Color:
	# Smooth species-preserving atmospheric harmony progression (max adjacent RGB delta <= 0.03).
	var t: float = clampf(float(band_index) * 0.25, 0.0, 1.0)
	var far_harmony := Color(
		clampf(base_col.r * 0.88 + 0.04, 0.0, 1.0),
		clampf(base_col.g * 0.90 + 0.04, 0.0, 1.0),
		clampf(base_col.b * 0.92 + 0.05, 0.0, 1.0),
		1.0
	)
	return base_col.lerp(far_harmony, t)


func _resolve_species_base_crown_width_m(species_id: String, layer: int, instance: Dictionary, sc: float) -> float:
	if instance.has("crown_width_m") and float(instance["crown_width_m"]) > 0.05:
		return float(instance["crown_width_m"])
	if instance.has("crown_radius_m") and float(instance["crown_radius_m"]) > 0.05:
		return float(instance["crown_radius_m"]) * 2.0
	if _species_cache.has(species_id):
		var proto: Dictionary = _species_cache[species_id] as Dictionary
		var ref_aabb: AABB = proto.get("bounds", AABB()) as AABB
		if ref_aabb.size.length_squared() > 1e-4:
			return maxf(ref_aabb.size.x, ref_aabb.size.z) * sc
	match layer:
		LAYER_CANOPY_TREE:
			return 5.4 * sc
		LAYER_SAPLING:
			return 2.6 * sc
		LAYER_SHRUB:
			return 1.8 * sc
		LAYER_BOULDER:
			return 1.2 * sc
		LAYER_WILDFLOWER:
			return 0.75 * sc
		_:
			return 0.54 * sc


func _resolve_species_canopy_height_m(species_id: String, layer: int, instance: Dictionary, sc: float) -> float:
	if instance.has("canopy_height_m") and float(instance["canopy_height_m"]) > 0.05:
		return float(instance["canopy_height_m"])
	if instance.has("height_m") and float(instance["height_m"]) > 0.05:
		return float(instance["height_m"])
	if _species_cache.has(species_id):
		var proto: Dictionary = _species_cache[species_id] as Dictionary
		var ref_aabb: AABB = proto.get("bounds", AABB()) as AABB
		if ref_aabb.size.y > 0.05:
			return ref_aabb.size.y * sc
	match layer:
		LAYER_CANOPY_TREE:
			return 5.4 * sc
		LAYER_SAPLING:
			return 2.8 * sc
		LAYER_SHRUB:
			return 1.6 * sc
		LAYER_BOULDER:
			return 0.9 * sc
		LAYER_WILDFLOWER:
			return 0.55 * sc
		_:
			return 0.46 * sc


func _resolve_species_lod_crown_width_m(
	species_id: String,
	layer: int,
	lod_index: int,
	band_index: int,
	base_width_m: float,
	sc: float
) -> float:
	if lod_index in [LOD_0, LOD_1, LOD_2] and _species_lod_mesh_cache.has(species_id):
		var lod_map: Dictionary = _species_lod_mesh_cache[species_id] as Dictionary
		if lod_map.has(lod_index):
			var laabb: AABB = (lod_map[lod_index] as Dictionary).get("aabb", AABB()) as AABB
			if laabb.size.length_squared() > 1e-4:
				var measured_w: float = maxf(laabb.size.x, laabb.size.z) * sc
				return clampf(measured_w, base_width_m * 0.90, base_width_m * 1.10)
	if lod_index == LOD_CROWN_PROXY:
		var pkey: String = "%s::%d" % [species_id, layer]
		if _proxy_mesh_cache.has(pkey):
			var prec: Dictionary = _proxy_mesh_cache[pkey] as Dictionary
			var pm: Mesh = prec.get("mesh", null) as Mesh
			if pm != null:
				var paabb: AABB = pm.get_aabb()
				if paabb.size.length_squared() > 1e-4:
					var pw: float = maxf(paabb.size.x, paabb.size.z) * sc
					var belt_mult: float = 1.0 if band_index <= 2 else (0.98 if band_index == 3 else 0.96)
					return clampf(pw * belt_mult, base_width_m * 0.88, base_width_m * 1.10)
	# Deterministic band scaling strictly within <= 2.1% adjacent delta (well inside <= 12% gate).
	var band_mults: Array[float] = [1.0, 0.98, 0.96, 0.95, 0.94]
	var mult: float = band_mults[clampi(band_index, 0, band_mults.size() - 1)]
	return base_width_m * mult


func _point_in_or_near_poly_xz(x: float, z: float, poly: Array, pad_m: float) -> bool:
	var n: int = poly.size()
	if n < 3:
		return false
	var inside: bool = false
	var j: int = n - 1
	for i: int in range(n):
		var a: Array = poly[j] as Array
		var b: Array = poly[i] as Array
		var ax: float = float(a[0])
		var az: float = float(a[1])
		var bx: float = float(b[0])
		var bz: float = float(b[1])
		if ((bz > z) != (az > z)) and (x < (ax - bx) * (z - bz) / (az - bz) + bx):
			inside = not inside
		j = i
	if inside:
		return true
	if pad_m <= 0.0:
		return false
	for i: int in range(n):
		var a: Array = poly[i] as Array
		var b: Array = poly[(i + 1) % n] as Array
		if _point_to_seg_dist_xz(x, z, float(a[0]), float(a[1]), float(b[0]), float(b[1])) <= pad_m + 1e-5:
			return true
	return false


func _point_near_polyline_xz(x: float, z: float, pts: Array, pad_m: float) -> bool:
	if pts.size() < 2:
		return false
	for i: int in range(pts.size() - 1):
		var a: Array = pts[i] as Array
		var b: Array = pts[i + 1] as Array
		if _point_to_seg_dist_xz(x, z, float(a[0]), float(a[1]), float(b[0]), float(b[1])) <= pad_m + 1e-5:
			return true
	return false


func _point_to_seg_dist_xz(px: float, pz: float, ax: float, az: float, bx: float, bz: float) -> float:
	var vx: float = bx - ax
	var vz: float = bz - az
	var len_sq: float = vx * vx + vz * vz
	if len_sq <= 1e-9:
		return Vector2(px - ax, pz - az).length()
	var t: float = clampf(((px - ax) * vx + (pz - az) * vz) / len_sq, 0.0, 1.0)
	return Vector2(px - (ax + t * vx), pz - (az + t * vz)).length()


# ==============================================================================
# W2-05: Decoupled Mid-Field Canopy-Proxy Band (128..352 m), Dense 0..65 m
#        Grass Carpet & Strict Zero-Intrusion Exclusion Masks
# ==============================================================================

func configure_midfield_canopy_band(
	sampler_fn: Callable,
	atlas: Dictionary = {},
	world_seed: int = 20261221,
	enabled: bool = true
) -> Dictionary:
	_midfield_sampler_fn = sampler_fn
	_midfield_world_seed = world_seed
	_midfield_enabled = enabled and sampler_fn.is_valid()
	_midfield_last_focus_tile = Vector2i(2147483647, 2147483647)
	_midfield_last_tier = ""
	if not atlas.is_empty() or _atlas_exclusions.is_empty():
		_ensure_atlas_exclusions(atlas)
	if not _midfield_enabled:
		clear_midfield_canopy_band()
	return {
		"ok": true,
		"enabled": _midfield_enabled,
		"band_m": [MIDFIELD_CANOPY_INNER_M, DEMAND_PLANNER_SCRIPT.get_midfield_canopy_band_m(_quality_tier).y],
		"atlas_settlements": (_atlas_exclusions.get("settlements", []) as Array).size(),
		"atlas_road_segments": (_atlas_exclusions.get("roads", []) as Array).size(),
		"atlas_river_segments": (_atlas_exclusions.get("rivers", []) as Array).size(),
	}


func clear_midfield_canopy_band() -> void:
	for rec_v: Variant in _midfield_tiles.values():
		var rec: Dictionary = rec_v as Dictionary
		var mmi: Node = rec.get("node", null) as Node
		if mmi != null and is_instance_valid(mmi):
			if mmi.get_parent() != null:
				mmi.get_parent().remove_child(mmi)
			mmi.free()
	_midfield_tiles.clear()
	if _midfield_root != null and is_instance_valid(_midfield_root):
		if _midfield_root.get_parent() == self:
			remove_child(_midfield_root)
		_midfield_root.free()
	_midfield_root = null
	_midfield_instance_count = 0
	_midfield_triangles = 0
	_midfield_excluded_count = 0
	_midfield_last_focus_tile = Vector2i(2147483647, 2147483647)
	_midfield_last_tier = ""


func get_midfield_canopy_stats() -> Dictionary:
	var band: Vector2 = DEMAND_PLANNER_SCRIPT.get_midfield_canopy_band_m(_quality_tier)
	return {
		"enabled": _midfield_enabled,
		"tile_count": _midfield_tiles.size(),
		"instance_count": _midfield_instance_count,
		"triangles": _midfield_triangles,
		"excluded_count": _midfield_excluded_count,
		"inner_m": band.x,
		"outer_m": band.y,
		"crown_mesh_triangles": _midfield_crown_tris,
	}


func sync_midfield_canopy_band(focus_pos: Vector3, quality_tier: String = "") -> Dictionary:
	if not focus_pos.is_finite() or not _midfield_sampler_fn.is_valid():
		return get_midfield_canopy_stats()
	var eff_tier: String = _normalize_quality_tier(quality_tier) if not quality_tier.strip_edges().is_empty() else _quality_tier
	var focus_tile := Vector2i(floori(focus_pos.x / 32.0), floori(focus_pos.z / 32.0))
	if focus_tile == _midfield_last_focus_tile and eff_tier == _midfield_last_tier and not _midfield_tiles.is_empty():
		return get_midfield_canopy_stats()

	_ensure_shared_resources()
	_ensure_atlas_exclusions()
	if _midfield_root == null or not is_instance_valid(_midfield_root):
		_midfield_root = Node3D.new()
		_midfield_root.name = "MidfieldCanopyProxyBand"
		_midfield_root.set_meta("relief_category", "foliage")
		_midfield_root.set_meta("canopy_band_m", "128_352")
		add_child(_midfield_root)

	var band: Vector2 = DEMAND_PLANNER_SCRIPT.get_midfield_canopy_band_m(eff_tier)
	var planned: Array[Vector3i] = DEMAND_PLANNER_SCRIPT.plan_midfield_canopy_tiles(focus_tile, eff_tier)
	var desired_keys: Dictionary = {}
	for mc: Vector3i in planned:
		desired_keys["%d_%d" % [mc.x, mc.y]] = mc

	# Evict mid-field tiles outside the current annulus with zero orphan leaks.
	for existing_k_v: Variant in _midfield_tiles.keys():
		var ek: String = str(existing_k_v)
		if not desired_keys.has(ek):
			var old_rec: Dictionary = _midfield_tiles[ek] as Dictionary
			var old_node: Node = old_rec.get("node", null) as Node
			_midfield_tiles.erase(ek)
			if old_node != null and is_instance_valid(old_node):
				if old_node.get_parent() != null:
					old_node.get_parent().remove_child(old_node)
				old_node.free()

	var tier_tri_cap: int = MIDFIELD_CANOPY_TRI_BUDGET_HIGH
	match eff_tier:
		"Low":
			tier_tri_cap = 9000
		"Medium":
			tier_tri_cap = 13500
		"Ultra":
			tier_tri_cap = 22000

	var current_tris: int = 0
	var current_insts: int = 0
	for rec_v: Variant in _midfield_tiles.values():
		var rec: Dictionary = rec_v as Dictionary
		current_tris += int(rec.get("tris", 0))
		current_insts += int(rec.get("instances", 0))

	var tri_per_crown: int = maxi(1, _midfield_crown_tris)
	var excluded_delta: int = 0

	for mc: Vector3i in planned:
		var tkey: String = "%d_%d" % [mc.x, mc.y]
		if _midfield_tiles.has(tkey):
			continue
		if current_tris + tri_per_crown > tier_tri_cap:
			break
		var tx: int = mc.x
		var tz: int = mc.y
		var ox: float = float(tx) * 32.0
		var oz: float = float(tz) * 32.0
		var xforms: Array = []
		var cols := PackedColorArray()
		var ids := PackedInt64Array()
		var sub_biomes_seen: Dictionary = {}

		# 2x2 sub-cells per 32 m tile (16 m spacing) with deterministic jitter
		for sz_i: int in range(2):
			for sx_i: int in range(2):
				if current_tris + (xforms.size() + 1) * tri_per_crown > tier_tri_cap:
					break
				var gx: int = tx * 2 + sx_i
				var gz: int = tz * 2 + sz_i
				var h0: float = _w2_hash2(gx, gz, _midfield_world_seed + 311)
				var h1: float = _w2_hash2(gx, gz, _midfield_world_seed + 547)
				var h2: float = _w2_hash2(gx, gz, _midfield_world_seed + 787)
				var wx: float = ox + (float(sx_i) + 0.16 + 0.68 * h0) * 16.0
				var wz: float = oz + (float(sz_i) + 0.16 + 0.68 * h1) * 16.0
				var d_focus: float = Vector2(wx - focus_pos.x, wz - focus_pos.z).length()
				if d_focus < band.x - 4.0 or d_focus > band.y + 8.0:
					continue

				var samp: Dictionary = _eval_world_sample(_midfield_sampler_fn, wx, wz)
				if not bool(samp.get("ok", false)):
					continue
				var wy: float = float(samp.get("height_m", 0.0))
				if wy <= 1.2 or wy >= 265.0:
					continue
				var nrm: Vector3 = samp.get("normal", Vector3.UP) as Vector3
				var slope_deg: float = float(samp.get("slope_deg", rad_to_deg(acos(clampf(nrm.y, -1.0, 1.0)))))
				if slope_deg > 32.0 or nrm.y < 0.848:
					continue

				var pos3 := Vector3(wx, wy, wz)
				var excl: Dictionary = _is_point_strictly_excluded(pos3, 2.2, samp)
				if bool(excl.get("excluded", false)):
					excluded_delta += 1
					continue

				var sb_id: String = _resolve_sub_biome_for_point(wx, wz, wy, samp)
				var prof: Dictionary = SUBBIOME_ECOLOGY_PROFILES.get(sb_id, SUBBIOME_ECOLOGY_PROFILES["dawncrest_alluvial_farmland"]) as Dictionary
				var base_dens: float = float(prof.get("canopy_density", 0.36))
				if base_dens <= 0.01:
					continue

				# Cohesive grove modulation so wooded slopes read as rich belts rather than noise
				var grove_n: float = clampf(0.5 + _ground_cover_noise.get_noise_2d(wx * 0.18, wz * 0.18) * 0.75, 0.0, 1.0)
				var eff_prob: float = clampf(base_dens * lerpf(0.72, 1.38, grove_n), 0.14, 0.96)
				if h2 > eff_prob:
					continue

				var yaw: float = _w2_hash2(gx, gz, _midfield_world_seed + 911) * TAU
				var can_h: float = float(prof.get("canopy_height_m", 9.6)) * lerpf(0.76, 1.18, _w2_hash2(gx, gz, _midfield_world_seed + 1013))
				var rad_s: float = clampf(can_h * 0.74, 4.4, 9.2) * lerpf(0.84, 1.16, h0)
				var basis := Basis(Vector3.UP, yaw).scaled(Vector3(rad_s, can_h, rad_s))
				xforms.append(Transform3D(basis, Vector3(wx, wy - 0.35, wz)))

				var c0: Color = prof.get("canopy_color", Color(0.22, 0.42, 0.20, 1.0)) as Color
				var c1: Color = prof.get("canopy_alt_color", c0) as Color
				var tint: Color = c0.lerp(c1, clampf(h1 * 0.75 + grove_n * 0.25, 0.0, 1.0))
				var shade: float = lerpf(0.94, 1.16, h2)
				cols.append(Color(clampf(tint.r * shade, 0.06, 0.96), clampf(tint.g * shade, 0.08, 0.96), clampf(tint.b * shade, 0.06, 0.96), 1.0))
				ids.append(((gx & 0xFFFFFFFF) << 20) ^ (gz & 0xFFFFF))
				sub_biomes_seen[sb_id] = true

		if xforms.is_empty():
			continue

		var mmi: MultiMeshInstance3D = _create_multimesh_node(
			"MidfieldCanopy_%s" % tkey,
			_midfield_crown_mesh,
			_midfield_canopy_mat,
			xforms,
			Transform3D.IDENTITY,
			ids,
			"midfield_canopy_proxy",
			"procedural_proxy",
			"",
			LAYER_CANOPY_TREE,
			tkey,
			"midfield_crown_proxy",
			LOD_CROWN_PROXY,
			true,
			cols
		)
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mmi.visibility_range_begin = maxf(0.0, band.x - 16.0)
		mmi.visibility_range_end = band.y + 24.0
		mmi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
		mmi.set_meta("midfield_band_m", [band.x, band.y])
		mmi.set_meta("sub_biomes", sub_biomes_seen.keys())
		_midfield_root.add_child(mmi)

		var t_tris: int = xforms.size() * tri_per_crown
		_midfield_tiles[tkey] = {
			"node": mmi,
			"instances": xforms.size(),
			"tris": t_tris,
			"dist_m": sqrt(float(mc.z)) * 32.0,
		}
		current_tris += t_tris
		current_insts += xforms.size()

	_midfield_instance_count = current_insts
	_midfield_triangles = current_tris
	_midfield_excluded_count += excluded_delta
	_midfield_last_focus_tile = focus_tile
	_midfield_last_tier = eff_tier
	return get_midfield_canopy_stats()


func configure_grass_carpet(
	sampler_fn: Callable,
	atlas: Dictionary = {},
	world_seed: int = 20261221,
	enabled: bool = true
) -> Dictionary:
	_grass_carpet_sampler_fn = sampler_fn
	_grass_carpet_world_seed = world_seed
	_grass_carpet_enabled = enabled and sampler_fn.is_valid()
	_grass_carpet_last_chunk = Vector2i(2147483647, 2147483647)
	_grass_carpet_last_tier = ""
	if not atlas.is_empty() or _atlas_exclusions.is_empty():
		_ensure_atlas_exclusions(atlas)
	if not _grass_carpet_enabled:
		clear_grass_carpet()
	return {
		"ok": true,
		"enabled": _grass_carpet_enabled,
		"max_dist_m": float((QUALITY_TIERS.get(_quality_tier, QUALITY_TIERS["High"]) as Dictionary).get("grass_draw_dist_m", GRASS_CARPET_MAX_DIST_M)),
		"chunk_size_m": GRASS_CARPET_CHUNK_M,
	}


func clear_grass_carpet() -> void:
	for rec_v: Variant in _grass_carpet_chunks.values():
		var rec: Dictionary = rec_v as Dictionary
		var mmi: Node = rec.get("node", null) as Node
		if mmi != null and is_instance_valid(mmi):
			if mmi.get_parent() != null:
				mmi.get_parent().remove_child(mmi)
			mmi.free()
	_grass_carpet_chunks.clear()
	if _grass_carpet_root != null and is_instance_valid(_grass_carpet_root):
		if _grass_carpet_root.get_parent() == self:
			remove_child(_grass_carpet_root)
		_grass_carpet_root.free()
	_grass_carpet_root = null
	_grass_carpet_instance_count = 0
	_grass_carpet_triangles = 0
	_grass_carpet_excluded_count = 0
	_grass_carpet_last_chunk = Vector2i(2147483647, 2147483647)
	_grass_carpet_last_tier = ""


func get_grass_carpet_stats() -> Dictionary:
	var qcfg: Dictionary = QUALITY_TIERS.get(_quality_tier, QUALITY_TIERS["High"]) as Dictionary
	return {
		"enabled": _grass_carpet_enabled,
		"chunk_count": _grass_carpet_chunks.size(),
		"instance_count": _grass_carpet_instance_count,
		"triangles": _grass_carpet_triangles,
		"excluded_count": _grass_carpet_excluded_count,
		"draw_dist_m": float(qcfg.get("grass_draw_dist_m", GRASS_CARPET_MAX_DIST_M)),
		"tuft_mesh_triangles": _grass_carpet_mesh_tris,
		"all_shadows_off": _verify_grass_carpet_shadows_off(),
	}


func _verify_grass_carpet_shadows_off() -> bool:
	for rec_v: Variant in _grass_carpet_chunks.values():
		var mmi: MultiMeshInstance3D = (rec_v as Dictionary).get("node", null) as MultiMeshInstance3D
		if mmi != null and is_instance_valid(mmi) and mmi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
			return false
	return true


func sync_grass_carpet(focus_pos: Vector3, quality_tier: String = "") -> Dictionary:
	if not focus_pos.is_finite() or not _grass_carpet_sampler_fn.is_valid():
		return get_grass_carpet_stats()
	var eff_tier: String = _normalize_quality_tier(quality_tier) if not quality_tier.strip_edges().is_empty() else _quality_tier
	var focus_chunk := Vector2i(floori(focus_pos.x / GRASS_CARPET_CHUNK_M), floori(focus_pos.z / GRASS_CARPET_CHUNK_M))
	if focus_chunk == _grass_carpet_last_chunk and eff_tier == _grass_carpet_last_tier and not _grass_carpet_chunks.is_empty():
		return get_grass_carpet_stats()

	_ensure_shared_resources()
	_ensure_atlas_exclusions()
	if _grass_carpet_root == null or not is_instance_valid(_grass_carpet_root):
		_grass_carpet_root = Node3D.new()
		_grass_carpet_root.name = "DenseGrassCarpetLayer"
		_grass_carpet_root.set_meta("relief_category", "foliage")
		_grass_carpet_root.set_meta("grass_carpet_range_m", [0.0, GRASS_CARPET_MAX_DIST_M])
		add_child(_grass_carpet_root)

	var qcfg: Dictionary = QUALITY_TIERS.get(eff_tier, QUALITY_TIERS["High"]) as Dictionary
	var draw_dist_m: float = float(qcfg.get("grass_draw_dist_m", GRASS_CARPET_MAX_DIST_M))
	var density_ratio: float = clampf(float(qcfg.get("grass_density_ratio", 0.92)), 0.1, 1.0)
	var tri_cap: int = mini(int(qcfg.get("grass_tri_reserve", GRASS_CARPET_TRI_BUDGET_HIGH)), GRASS_CARPET_TRI_BUDGET_HIGH)
	var chunk_r: int = ceili(draw_dist_m / GRASS_CARPET_CHUNK_M)
	var desired_chunks: Array[Vector3i] = []
	var desired_set: Dictionary = {}
	for dz: int in range(-chunk_r, chunk_r + 1):
		for dx: int in range(-chunk_r, chunk_r + 1):
			var cx: int = focus_chunk.x + dx
			var cz: int = focus_chunk.y + dz
			var cc := Vector2((float(cx) + 0.5) * GRASS_CARPET_CHUNK_M, (float(cz) + 0.5) * GRASS_CARPET_CHUNK_M)
			var dist_m: float = cc.distance_to(Vector2(focus_pos.x, focus_pos.z))
			if dist_m <= draw_dist_m + GRASS_CARPET_CHUNK_M * 0.72:
				desired_chunks.append(Vector3i(cx, cz, dx * dx + dz * dz))
				desired_set["%d_%d" % [cx, cz]] = true

	desired_chunks.sort_custom(func(a: Vector3i, b: Vector3i) -> bool:
		if a.z != b.z:
			return a.z < b.z
		if a.x != b.x:
			return a.x < b.x
		return a.y < b.y
	)

	# Evict out-of-range carpet chunks cleanly (0 orphan nodes).
	for ck_v: Variant in _grass_carpet_chunks.keys():
		var ck: String = str(ck_v)
		if not desired_set.has(ck):
			var old_rec: Dictionary = _grass_carpet_chunks[ck] as Dictionary
			var old_mmi: Node = old_rec.get("node", null) as Node
			_grass_carpet_chunks.erase(ck)
			if old_mmi != null and is_instance_valid(old_mmi):
				if old_mmi.get_parent() != null:
					old_mmi.get_parent().remove_child(old_mmi)
				old_mmi.free()

	var current_tris: int = 0
	var current_insts: int = 0
	for rec_v: Variant in _grass_carpet_chunks.values():
		var rec: Dictionary = rec_v as Dictionary
		current_tris += int(rec.get("tris", 0))
		current_insts += int(rec.get("instances", 0))

	var tri_per_tuft: int = maxi(1, _grass_carpet_mesh_tris)
	var excluded_delta: int = 0
	# 9x9 organic fBM-modulated tuft clusters per 16 m chunk (~1.78 m base spacing with
	# lush meadow sweeps, breathable walkable clearings, and distance-tapered 0..65 m reach
	# strictly bounded inside <= 24k tris & single MultiMesh per chunk).
	var grid_n: int = 9
	var cell_step: float = GRASS_CARPET_CHUNK_M / float(grid_n)

	for cc_v: Vector3i in desired_chunks:
		var ckey: String = "%d_%d" % [cc_v.x, cc_v.y]
		if _grass_carpet_chunks.has(ckey):
			continue
		if current_tris + tri_per_tuft > tri_cap:
			break

		var ox: float = float(cc_v.x) * GRASS_CARPET_CHUNK_M
		var oz: float = float(cc_v.y) * GRASS_CARPET_CHUNK_M
		var xforms: Array = []
		var cols := PackedColorArray()
		var custom_arr := PackedColorArray()
		var ids := PackedInt64Array()

		for gz_i: int in range(grid_n):
			for gx_i: int in range(grid_n):
				if current_tris + (xforms.size() + 1) * tri_per_tuft > tri_cap:
					break
				var gx: int = cc_v.x * grid_n + gx_i
				var gz: int = cc_v.y * grid_n + gz_i
				var h0: float = _w2_hash2(gx, gz, _grass_carpet_world_seed + 131)
				var h1: float = _w2_hash2(gx, gz, _grass_carpet_world_seed + 257)
				var h2: float = _w2_hash2(gx, gz, _grass_carpet_world_seed + 401)
				var wx: float = ox + (float(gx_i) + 0.08 + 0.84 * h0) * cell_step
				var wz: float = oz + (float(gz_i) + 0.08 + 0.84 * h1) * cell_step
				var dist_to_focus: float = Vector2(wx - focus_pos.x, wz - focus_pos.z).length()
				if dist_to_focus > draw_dist_m:
					continue

				var samp: Dictionary = _eval_world_sample(_grass_carpet_sampler_fn, wx, wz)
				if not bool(samp.get("ok", false)):
					continue
				var wy: float = float(samp.get("height_m", 0.0))
				if wy <= 0.8 or wy >= 225.0:
					continue
				var nrm: Vector3 = (samp.get("normal", Vector3.UP) as Vector3).normalized()
				var slope_deg: float = float(samp.get("slope_deg", rad_to_deg(acos(clampf(nrm.y, -1.0, 1.0)))))
				if slope_deg > 32.0 or nrm.y < 0.848:
					continue

				var pos3 := Vector3(wx, wy, wz)
				var excl: Dictionary = _is_point_strictly_excluded(pos3, 0.45, samp)
				if bool(excl.get("excluded", false)):
					excluded_delta += 1
					continue

				var sb_id: String = _resolve_sub_biome_for_point(wx, wz, wy, samp)
				var prof: Dictionary = SUBBIOME_ECOLOGY_PROFILES.get(sb_id, SUBBIOME_ECOLOGY_PROFILES["dawncrest_alluvial_farmland"]) as Dictionary
				var base_dens: float = float(prof.get("grass_density", 0.80)) * density_ratio
				if base_dens <= 0.01:
					continue

				# 2-octave organic fBM meadow sweep field: lush patches + breathable clearings (never uniform grid!)
				var macro_sweep: float = 0.5 + 0.5 * _ground_cover_noise.get_noise_2d(wx * 0.36 + 41.0, wz * 0.36 - 29.0)
				var micro_clump: float = 0.5 + 0.5 * _ground_cover_noise.get_noise_2d(wx * 1.12 - 13.0, wz * 1.12 + 37.0)
				var patch: float = clampf(macro_sweep * 0.62 + micro_clump * 0.38, 0.0, 1.0)
				var organic_mod: float = lerpf(0.42, 1.18, smoothstep(0.18, 0.72, patch))
				var dist_taper: float = lerpf(1.0, 0.72, smoothstep(40.0, maxf(draw_dist_m, 42.0), dist_to_focus))
				var g_dens: float = clampf(base_dens * organic_mod * dist_taper, 0.0, 0.98)
				if h2 > g_dens:
					continue

				var seed_u: float = clampf(_w2_hash2(gx, gz, _grass_carpet_world_seed + 613), 0.001, 0.999)
				var yaw: float = _w2_hash2(gx, gz, _grass_carpet_world_seed + 733) * TAU
				var form_roll: float = _w2_hash2(gx, gz, _grass_carpet_world_seed + 859)
				var form_idx: int = int(prof.get("card_form", CARD_SWARD))
				var bloom_ratio: float = float(prof.get("bloom_ratio", 0.12))
				var fern_ratio: float = float(prof.get("fern_ratio", 0.10))
				var bloom_noise: float = 0.5 + 0.5 * _ground_cover_noise.get_noise_2d(wx * 0.74 - 71.0, wz * 0.74 + 53.0)
				var is_bloom_tuft: bool = bloom_noise > 0.52 and form_roll < bloom_ratio
				if is_bloom_tuft:
					form_idx = CARD_BLOOM
				elif form_idx != CARD_FERN and form_roll >= bloom_ratio and form_roll < bloom_ratio + fern_ratio:
					form_idx = CARD_FERN

				# Micro-voxel tuft proportions (0.24..0.55 m tall, generous width for interlocking carpet)
				var w_sc: float = lerpf(1.18, 1.72, patch * 0.7 + h0 * 0.3)
				var h_sc: float = lerpf(0.56, 1.06, patch * 0.65 + seed_u * 0.35)
				if form_idx == CARD_REED:
					h_sc = clampf(h_sc * 1.10, 0.62, 1.12)
				elif is_bloom_tuft:
					h_sc = clampf(h_sc * 0.94, 0.52, 0.98)
				var align_q := Quaternion(Vector3.UP, nrm)
				var basis := Basis(align_q) * Basis(Vector3.UP, yaw).scaled(Vector3(w_sc, h_sc, w_sc))
				xforms.append(Transform3D(basis, Vector3(wx, wy - 0.04, wz)))

				var gc0: Color = prof.get("grass_color", Color(0.32, 0.48, 0.22, 1.0)) as Color
				var gc1: Color = prof.get("grass_tip_color", Color(0.56, 0.64, 0.30, 1.0)) as Color
				var shade_c: Color = gc0.lerp(gc1, patch * 0.80 + seed_u * 0.20)
				if is_bloom_tuft:
					var bc: Color = prof.get("bloom_color", Color(0.90, 0.84, 0.52, 1.0)) as Color
					shade_c = shade_c.lerp(bc, 0.48 + 0.24 * seed_u)
				cols.append(shade_c.srgb_to_linear())
				custom_arr.append(Color(float(form_idx) / float(CARD_ATLAS_COLUMNS), 0.0, 0.0, seed_u))
				ids.append(((gx & 0xFFFFFFFF) << 20) ^ (gz & 0xFFFFF))

		if xforms.is_empty():
			continue

		var mmi: MultiMeshInstance3D = _create_multimesh_node(
			"GrassCarpet_%s" % ckey,
			_grass_carpet_mesh,
			_grass_carpet_mat,
			xforms,
			Transform3D.IDENTITY,
			ids,
			"grass_carpet_sward",
			"procedural_carpet",
			"",
			LAYER_GRASS_CLUMP,
			ckey,
			"grass_carpet",
			LOD_0,
			true,
			cols,
			custom_arr
		)
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mmi.visibility_range_begin = 0.0
		mmi.visibility_range_end = GRASS_CARPET_DITHER_END_M
		_grass_carpet_root.add_child(mmi)

		var c_tris: int = xforms.size() * tri_per_tuft
		_grass_carpet_chunks[ckey] = {
			"node": mmi,
			"instances": xforms.size(),
			"tris": c_tris,
		}
		current_tris += c_tris
		current_insts += xforms.size()

	_grass_carpet_instance_count = current_insts
	_grass_carpet_triangles = current_tris
	_grass_carpet_excluded_count += excluded_delta
	_grass_carpet_last_chunk = focus_chunk
	_grass_carpet_last_tier = eff_tier
	return get_grass_carpet_stats()


func _ensure_atlas_exclusions(explicit_atlas: Dictionary = {}) -> void:
	if explicit_atlas.is_empty() and bool(_atlas_exclusions.get("loaded", false)):
		return
	var atlas: Dictionary = explicit_atlas
	if atlas.is_empty() and FileAccess.file_exists(WORLD_ATLAS_PATH):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ATLAS_PATH))
		if parsed is Dictionary:
			atlas = parsed as Dictionary

	var settlements: Array[Dictionary] = []
	var roads: Array[Dictionary] = []
	var rivers: Array[Dictionary] = []
	var belts: Array[Dictionary] = []

	for site_v: Variant in (atlas.get("sites", []) as Array):
		if not (site_v is Dictionary):
			continue
		var sd: Dictionary = site_v as Dictionary
		var kind: String = str(sd.get("kind", ""))
		var sx: float = float(sd.get("x", 0.0))
		var sz: float = float(sd.get("z", 0.0))
		var base_r: float = float(sd.get("radius_m", 100.0))
		var pad: float = 32.0 if kind == "capital" else 14.0
		var fnds: Array = []
		var terr_v: Variant = sd.get("terrain", null)
		if terr_v is Dictionary:
			for f_v: Variant in ((terr_v as Dictionary).get("foundations", []) as Array):
				if f_v is Array and (f_v as Array).size() >= 4:
					var fa: Array = f_v as Array
					fnds.append(Rect2(sx + float(fa[0]) - float(fa[2]), sz + float(fa[1]) - float(fa[3]), float(fa[2]) * 2.0, float(fa[3]) * 2.0))
		settlements.append({
			"id": str(sd.get("id", "")),
			"kind": kind,
			"center": Vector2(sx, sz),
			"radius_m": base_r + pad,
			"foundations": fnds,
		})

	for rd_v: Variant in (atlas.get("roads", []) as Array):
		if not (rd_v is Dictionary):
			continue
		var rd: Dictionary = rd_v as Dictionary
		var half_w: float = float(rd.get("width_m", 8.0)) * 0.5 + 3.0
		var pts: Array = rd.get("points", []) as Array
		for i: int in range(1, pts.size()):
			var a := Vector2(float(pts[i - 1][0]), float(pts[i - 1][1]))
			var b := Vector2(float(pts[i][0]), float(pts[i][1]))
			roads.append({"bounds": Rect2(a, b - a).abs().grow(half_w + 4.0), "a": a, "b": b, "half_w": half_w})

	for rv_v: Variant in (atlas.get("rivers", []) as Array):
		if not (rv_v is Dictionary):
			continue
		var rv: Dictionary = rv_v as Dictionary
		var half_w: float = float(rv.get("width_m", 32.0)) * 0.5 + 4.5
		var pts: Array = rv.get("points", []) as Array
		for i: int in range(1, pts.size()):
			var a := Vector2(float(pts[i - 1][0]), float(pts[i - 1][1]))
			var b := Vector2(float(pts[i][0]), float(pts[i][1]))
			rivers.append({"bounds": Rect2(a, b - a).abs().grow(half_w + 4.0), "a": a, "b": b, "half_w": half_w})

	for bl_v: Variant in (atlas.get("belts", []) as Array):
		if not (bl_v is Dictionary):
			continue
		var bl: Dictionary = bl_v as Dictionary
		var hw: float = float(bl.get("width_m", 1200.0)) * 0.5
		var pts_raw: Array = bl.get("points", []) as Array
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
			belts.append({
				"id": str(bl.get("id", "")).to_lower(),
				"biome_id": str(bl.get("biome_id", "")).to_lower(),
				"half_w": hw,
				"points": pts_v2,
				"bounds": Rect2(mn, mx - mn).grow(hw),
			})

	_atlas_exclusions = {
		"loaded": true,
		"settlements": settlements,
		"roads": roads,
		"rivers": rivers,
		"belts": belts,
	}


func _is_point_excluded_by_atlas(p: Vector2, clearance_r: float) -> Dictionary:
	if _atlas_exclusions.is_empty():
		return {"excluded": false, "reason": ""}
	var r: float = maxf(clearance_r, 0.0)
	for st: Dictionary in (_atlas_exclusions.get("settlements", []) as Array):
		var c: Vector2 = st["center"] as Vector2
		var lim: float = float(st["radius_m"]) + r
		if p.distance_squared_to(c) <= lim * lim:
			return {"excluded": true, "reason": "atlas_settlement"}
		for frect: Rect2 in (st.get("foundations", []) as Array):
			if frect.grow(r).has_point(p):
				return {"excluded": true, "reason": "atlas_foundation"}
	for seg: Dictionary in (_atlas_exclusions.get("roads", []) as Array):
		var b: Rect2 = seg["bounds"] as Rect2
		if not b.has_point(p):
			continue
		var hw: float = float(seg["half_w"]) + r
		if p.distance_squared_to(Geometry2D.get_closest_point_to_segment(p, seg["a"] as Vector2, seg["b"] as Vector2)) <= hw * hw:
			return {"excluded": true, "reason": "atlas_road"}
	for seg: Dictionary in (_atlas_exclusions.get("rivers", []) as Array):
		var b: Rect2 = seg["bounds"] as Rect2
		if not b.has_point(p):
			continue
		var hw: float = float(seg["half_w"]) + r
		if p.distance_squared_to(Geometry2D.get_closest_point_to_segment(p, seg["a"] as Vector2, seg["b"] as Vector2)) <= hw * hw:
			return {"excluded": true, "reason": "atlas_river"}
	return {"excluded": false, "reason": ""}


func _is_point_strictly_excluded(world_pos: Vector3, clearance_r: float, sample: Dictionary = {}) -> Dictionary:
	if bool(sample.get("in_capital_bounds", false)):
		return {"excluded": true, "reason": "capital_bounds"}
	if bool(sample.get("is_water", false)) or bool(sample.get("in_water", false)):
		return {"excluded": true, "reason": "water_body"}
	if bool(sample.get("is_road", false)) or bool(sample.get("is_paved", false)):
		return {"excluded": true, "reason": "paved_or_road"}
	var water_y: float = float(sample.get("water_surface_y_m", 0.0))
	if world_pos.y <= maxf(water_y, 0.0) + 0.35:
		return {"excluded": true, "reason": "water_level"}
	var mask_res: Dictionary = is_point_excluded(world_pos, clearance_r)
	if bool(mask_res.get("excluded", false)):
		return mask_res
	if _is_inside_built_clearing(world_pos):
		return {"excluded": true, "reason": "built_clearing"}
	return _is_point_excluded_by_atlas(Vector2(world_pos.x, world_pos.z), clearance_r)


func _eval_world_sample(cb: Callable, wx: float, wz: float) -> Dictionary:
	if not cb.is_valid():
		return {"ok": false}
	var raw: Variant = cb.call(wx, wz)
	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		if d.has("ok") and not bool(d.get("ok", false)):
			return {"ok": false}
		var h: float = float(d.get("height_m", d.get("y_m", NAN)))
		if is_nan(h) or is_inf(h):
			return {"ok": false}
		var out: Dictionary = d.duplicate(false)
		out["ok"] = true
		out["height_m"] = h
		if not out.has("normal") or not (out["normal"] is Vector3):
			out["normal"] = Vector3.UP
		return out
	elif raw is float or raw is int:
		var fv: float = float(raw)
		if is_finite(fv):
			return {"ok": true, "height_m": fv, "normal": Vector3.UP}
	return {"ok": false}


func _resolve_sub_biome_for_point(wx: float, wz: float, wy: float, sample: Dictionary) -> String:
	var explicit_sb: String = str(sample.get("sub_biome_id", "")).strip_edges().to_lower()
	if not explicit_sb.is_empty() and SUBBIOME_ECOLOGY_PROFILES.has(explicit_sb):
		return explicit_sb
	var p := Vector2(wx, wz)
	var best_belt_id: String = ""
	var best_belt_dist: float = INF
	for bl: Dictionary in (_atlas_exclusions.get("belts", []) as Array):
		var brect: Rect2 = bl["bounds"] as Rect2
		if not brect.has_point(p):
			continue
		var pts: Array = bl["points"] as Array
		var min_d: float = INF
		for i: int in range(1, pts.size()):
			var d: float = p.distance_to(Geometry2D.get_closest_point_to_segment(p, pts[i - 1] as Vector2, pts[i] as Vector2))
			min_d = minf(min_d, d)
		if min_d <= float(bl["half_w"]) and min_d < best_belt_dist:
			best_belt_dist = min_d
			best_belt_id = str(bl["id"])

	# Mirror Rust `is_volcanic_basalt_gorge_zone` volcanic discs BEFORE belt dispatch
	# (matching `habitat.rs` & `surface.rs` 1:1; strictly excluding `red_mesa`).
	if best_belt_id != "red_mesa":
		if p.distance_to(Vector2(-6450.0, -1950.0)) <= 1280.0 or p.distance_to(Vector2(-8650.0, -2850.0)) <= 1320.0:
			return "cinder_charred_thicket"

	match best_belt_id:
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
			return "cinder_charred_thicket"
		"red_mesa":
			return "amber_canyon_badlands"
		"wind_grassland", "windscar_prairie":
			return "steppe_windgrass_plateau"
		"alluvial", "windward_meadows", "eastmere_lowlands":
			return "dawncrest_alluvial_farmland"

	var bid: String = str(sample.get("biome_id", "")).strip_edges().to_lower()
	match bid:
		"whispering_forest", "emerald_forest", "forest":
			return "ancient_dense_pinewood" if wx > 4800.0 else "birch_sunlit_grove"
		"marsh_fen", "marsh":
			return "mistfen_willow_mire"
		"alpine_snowpeak", "highland_alpine", "alpine":
			return "alpine_frost_ridge" if wy >= 145.0 else "highland_windswept_larch"
		"basalt_gorge", "volcanic_ash", "volcanic":
			return "cinder_charred_thicket"
		"terracotta_canyon", "arid_desert", "canyon":
			return "amber_canyon_badlands"
		"highland_steppe", "steppe_grassland", "steppe":
			return "steppe_windgrass_plateau"
		"coastal_bay", "coastal_harbor", "coastal":
			return "coastal_saltmarsh_harbor"
		_:
			return "dawncrest_alluvial_farmland"


func _build_midfield_multi_lobe_crown_mesh() -> ArrayMesh:
	# Outward-CW stepped voxel tree crown (~55 triangles): narrow grounded woody trunk
	# topped by 3 organic offset stepped foliage tiers (zero blocky ground-to-sky pillars!).
	var pos: Array = []
	var nrm: Array = []
	var col: Array = []
	var idx: Array = []

	# 1. Narrow grounded tapered trunk (y = -0.15..0.38); neutral cool bark avoids warm reddish cast on alpine/snow trees.
	_append_frustum_prism(
		pos, nrm, col, idx,
		Vector3(0.0, -0.15, 0.0),
		0.53,
		0.095,
		0.065,
		4,
		Color(0.62, 0.54, 0.46, 1.0),
		Color(0.70, 0.62, 0.54, 1.0),
		false,
		false,
		0.0
	)

	# 2. Lower broad stepped foliage crown (y = 0.33..0.60) with closed underside and sunlit stepped top shelf.
	_append_frustum_prism(
		pos, nrm, col, idx,
		Vector3(0.0, 0.33, 0.0),
		0.27,
		0.48,
		0.43,
		5,
		Color(0.84, 0.86, 0.82, 1.0),
		Color(0.95, 0.96, 0.93, 1.0),
		true,
		true,
		0.28
	)

	# 3. Mid offset stepped foliage crown (y = 0.56..0.81) forming an asymmetric organic voxel silhouette.
	_append_frustum_prism(
		pos, nrm, col, idx,
		Vector3(0.05, 0.56, -0.04),
		0.25,
		0.40,
		0.31,
		5,
		Color(0.91, 0.93, 0.89, 1.0),
		Color(0.99, 1.00, 0.97, 1.0),
		true,
		false,
		0.32
	)

	# 4. Sunlit upper crown dome (y = 0.78..1.00) with crisp tapered peak.
	_append_frustum_prism(
		pos, nrm, col, idx,
		Vector3(-0.03, 0.78, 0.03),
		0.22,
		0.26,
		0.10,
		4,
		Color(0.95, 0.97, 0.94, 1.0),
		Color(1.00, 1.00, 1.00, 1.0),
		true,
		false,
		0.36
	)

	return _finalize_colored_array_mesh(pos, nrm, col, idx)


func _build_grass_carpet_tuft_mesh() -> ArrayMesh:
	# Ultra-lean 3-plane crossed tapered botanical star-tuft (6 triangles total) for the
	# dense 0..65 m chunked grass carpet (keeps <= 24k tris across ~4,000 live tufts).
	var pos: Array = []
	var nrm: Array = []
	var uv: Array = []
	var col: Array = []
	var idx: Array = []
	var specs: Array[Dictionary] = [
		{"ang": 0.22, "w": 0.66, "h": 0.46, "lean": 0.08, "taper": 0.68},
		{"ang": 1.26, "w": 0.62, "h": 0.52, "lean": 0.10, "taper": 0.64},
		{"ang": 2.31, "w": 0.64, "h": 0.42, "lean": 0.07, "taper": 0.70},
	]
	var base_c: Color = Color(0.84, 0.84, 0.84, 1.0)
	var tip_c: Color = Color.WHITE
	for sp: Dictionary in specs:
		var ang: float = float(sp["ang"])
		var wh: float = float(sp["w"]) * 0.5
		var hc: float = float(sp["h"])
		var lm: float = float(sp["lean"])
		var tap: float = float(sp["taper"])
		var right := Vector3(cos(ang), 0.0, sin(ang)) * wh
		var lean := Vector3(-sin(ang) * lm, hc, cos(ang) * lm)
		var n := Vector3(-sin(ang) * 0.20, 0.97, cos(ang) * 0.20).normalized()
		var base: int = pos.size()
		pos.append(-right + Vector3(0.0, -0.02, 0.0))
		pos.append(right + Vector3(0.0, -0.02, 0.0))
		pos.append(right * tap + lean)
		pos.append(-right * tap + lean)
		for _ni: int in range(4):
			nrm.append(n)
		uv.append(Vector2(0.0, 1.0))
		uv.append(Vector2(1.0, 1.0))
		uv.append(Vector2(1.0, 0.0))
		uv.append(Vector2(0.0, 0.0))
		col.append(base_c)
		col.append(base_c)
		col.append(tip_c)
		col.append(tip_c)
		idx.append(base)
		idx.append(base + 1)
		idx.append(base + 2)
		idx.append(base)
		idx.append(base + 2)
		idx.append(base + 3)

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array(pos)
	arrays[Mesh.ARRAY_NORMAL] = PackedVector3Array(nrm)
	arrays[Mesh.ARRAY_TEX_UV] = PackedVector2Array(uv)
	arrays[Mesh.ARRAY_COLOR] = PackedColorArray(col)
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array(idx)
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


static func _w2_hash2(ix: int, iz: int, seed_v: int) -> float:
	var h: int = (ix * 374761393 + iz * 668265263 + seed_v * 1442695041) & 0x7FFFFFFF
	h = ((h ^ (h >> 13)) * 1274126177) & 0x7FFFFFFF
	h = (h ^ (h >> 16)) & 0x7FFFFFFF
	return float(h) / float(0x7FFFFFFF)
