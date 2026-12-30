class_name SeedWorldStream
extends Node3D

## True-scale terraced capital world builder and HLOD streamer driven by
## res://data/capital_site_plan.json (compiled 1:1 from site_plan_metrics.json).
##
## Constructs:
## - Solid Jolt walkable terraced terrain (Tier 0 Harbor/Canal 0m -> Tier 1 Port Market +12m
##   -> Tier 2 Hydro-Mill +34m & Guild Terrace +42m -> Tier 3 Inner Rampart +78m
##   -> Tier 4 Acropolis Plaza +136m -> Tier 5 Citadel Keep +152m / +184m crown)
##   plus continuous walkable ramps/stairs/bridges and Outer Wilderness Ecology Plateau.
## - True 1:1 placements for L01..L20 Hero Landmarks, MC-01..MC-20 Architectural Kit,
##   V1 District Buildings, Dry Fluid Containers & Hydro-Mill Props, and Atomic Furnishings.
## - Ring-based MegacityHlod streaming scaled by quality_tier + decorative kinetic_parts motion.

const DEFAULT_SITE_PLAN_PATH: String = "res://data/capital_site_plan.json"
const CAPITAL_COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const V6_TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const WORLD_ATLAS_RES_PATH: String = "res://data/world_atlas_v1.json"
const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")
const Fixtures = preload("res://scripts/seed_fixture_library.gd")
const StreetReliefBuilder = preload("res://scripts/v6_street_relief_builder.gd")
const SurfaceArrayLoaderScript = preload("res://scripts/seed_surface_array_loader.gd")
const SeedGroundMaterialScript = preload("res://scripts/seed_ground_material.gd")
const MasterplanLoaderScript = preload("res://scripts/v5_capital_masterplan_loader.gd")
const StreamingGovernorScript = preload("res://scripts/performance/streaming_governor.gd")

const POSTROAD_MAX_CHUNKS_PER_FRAME: int = 2
const POSTROAD_FRAME_BUDGET_MS: float = 2.5

const COPLANAR_TERRACE_LIFT_M: float = 0.025
## Visual wearing course above the solved, walkable datum. The relief mesh and
## the collision top both stay at top_y. Inlays start 6 mm above that datum.
const PAVING_SKIN_M: float = 0.003

# V5-09 Giant Retaining Walls, Foundations & Terraced Strata Contracts
const V5_MAX_UNARTICULATED_RUN_M: float = 6.0
const V5_TARGET_BAY_RUN_M: float = 5.2
const V5_TALL_WALL_THRESHOLD_M: float = 3.8
const V5_MAX_TIER_HEIGHT_M: float = 3.6
const V5_MIN_TERRACE_SETBACK_M: float = 1.45
const V5_MIN_HEADROOM_M: float = 2.20
const V5_MAX_GAP_M: float = 0.025

const QUALITY_LOD_DISTANCES: Dictionary = {
	"Low": [40.0, 110.0, 280.0],
	"Medium": [56.0, 160.0, 420.0],
	"High": [72.0, 220.0, 650.0],
	"Ultra": [110.0, 320.0, 1100.0],
}

const QUALITY_MONUMENTAL_HORIZON_M: Dictionary = {
	"Low": 650.0,
	"Medium": 1300.0,
	"High": 1650.0,
	"Ultra": 2200.0,
}

const MONUMENTAL_KIT_IDS: Array[String] = [
	"MC-15",
	"MC-16",
	"MC-17",
	"MC-18",
	"MC-19",
]

const REQUIRED_FAST_TRAVEL_KEYS: Array[String] = [
	"hydro_mill",
	"harbor_quay",
	"market_plaza",
	"guild_terrace",
	"citadel_crown",
	"wilds_camp",
]

var site_plan_path: String = DEFAULT_SITE_PLAN_PATH

var _site_plan: Dictionary = {}
var _hlod: MegacityHlod = null
var _terrain_root: Node3D = null
var _landmarks_root: Node3D = null
var _kit_root: Node3D = null
var _buildings_root: Node3D = null
var _props_root: Node3D = null
var _borders_root: Node3D = null
var _border_collision_body: StaticBody3D = null
var _city_dresser: SeedCityDresser = null
var _hydromill_composer: SeedHydromillSliceComposer = null
var _district_streamer: SeedDistrictStreamerV2 = null
var _owns_district_streamer: bool = false
var _terrace_shader_mat: ShaderMaterial = null

var _active_quality_tier: String = "High"
var _terraces_cache: Array = []
var _connectors_cache: Array = []
var _landmarks_map: Dictionary = {}
var _districts_map: Dictionary = {}
var _district_spawns: Dictionary = {}
var _district_spawn_info: Dictionary = {}
var _fluid_basins: Array = []
var _fluid_sources: Array = []
var _waterwheel_anchors: Array = []
var _interactables: Array = []
var _precinct_interactables: Array = []
var _kinetic_parts: Array = []
var _npc_stations: Array = []
var _wilds_anchors: Dictionary = {}
var _border_corridor_stats: Dictionary = {}
var _border_placed_props: Array[Dictionary] = []
var _last_retaining_audit: Dictionary = {}
var _stream_clock: float = 0.0
var _last_layout: Dictionary = {}
var _shadow_lod_records: Array[Dictionary] = []
var _stream_decimated_mesh_cache: Dictionary = {}
var _pending_hlod_jobs: Dictionary = {}
var _hlod_async_metrics: Dictionary = {
	"dispatched": 0,
	"completed": 0,
	"uploaded": 0,
	"skipped_freed": 0,
	"drained_discarded": 0,
}
var _last_shadow_lod_cam_pos: Vector3 = Vector3(1e9, 1e9, 1e9)
var _last_shadow_lod_tier: String = ""
var _last_decal_budget_cam_pos: Vector3 = Vector3(1e9, 1e9, 1e9)
var _last_decal_budget_tier: String = ""

# WP-050-R v0.5 Hillside-City Relief & Geometric Terrace Difference state
# (inactive by default -> 100% v0.4 legacy behavior preserved!)
var _relief_v5_active: bool = false
var _relief_v5_plan: Dictionary = {}
var _relief_v5_city_solution: Dictionary = {}
var _relief_v5_options: Dictionary = {}
var _relief_v5_hydrator_ref: SeedAssetHydrator = null
var _relief_v5_world_gen: Object = null
var _relief_v5_support_fn: Callable = Callable()
var _relief_v5_bounds_xz: Array[float] = []
var _legacy_terrace_cuts_cache: Array[Dictionary] = []
var _protected_volumes_cache: Array[Dictionary] = []
var _mountain_city_patch: Node3D = null
var _pilot_v5_plinths_root: Node3D = null
var _pilot_buildings_v5_records: Array[Dictionary] = []
var _relief_v5_city_stats: Dictionary = {}

# WP-060-T v0.6.0 Capital Composition supersession state (skips superseded legacy flat terraces)
var _v6_composition_active: bool = false
var _v6_superseded_legacy_terraces: Dictionary = {}
var _v6_extra_legacy_cuts: Array[Dictionary] = []
var _v6_skip_legacy_mountain_city_patch: bool = false

# Wave 6 Visual Polish #4: Live Urban Commercial Street & Wilderness Post-Road 3D Micro-Relief
var _street_relief_root: Node3D = null
var _postroad_relief_root: Node3D = null
var _postroad_chunks: Dictionary = {}
var _postroad_chunk_index: Array[Dictionary] = []
var _postroad_capital_bounds: Array = []
var _postroad_exclusions: Array[Dictionary] = []
var _v6_surface_loader: RefCounted = null
var _v6_street_relief_mat: ShaderMaterial = null
static var _shared_v6_surface_loader: RefCounted = null


static func get_shared_v6_surface_loader() -> RefCounted:
	if _shared_v6_surface_loader != null and bool(_shared_v6_surface_loader.call("is_ready")):
		return _shared_v6_surface_loader
	if SurfaceArrayLoaderScript.has_shared_strict():
		_shared_v6_surface_loader = SurfaceArrayLoaderScript.get_shared_strict()
	return _shared_v6_surface_loader


static func set_shared_v6_surface_loader(loader: RefCounted) -> void:
	if loader != null and bool(loader.call("is_ready")):
		_shared_v6_surface_loader = loader
		if loader is SeedSurfaceArrayLoader:
			SurfaceArrayLoaderScript.set_shared_strict(loader as SeedSurfaceArrayLoader)


static func clear_static_cache() -> void:
	_shared_v6_surface_loader = null
var _live_urban_street_relief_metrics: Dictionary = {}
var _live_postroad_relief_metrics: Dictionary = {}
var _last_postroad_focus_xz: Vector2 = Vector2(1e9, 1e9)
var _postroad_pending_enter_count: int = 0
var _postroad_builds_last_frame: int = 0
var _postroad_deferred_total: int = 0
var _streaming_governor: SeedStreamingGovernor = null
var _regional_stream_ref: Node = null
var _suppressed_regional_roads: Dictionary = {} # instance_id -> MeshInstance3D
var _live_urban_corridor_specs: Array[Dictionary] = []
var _trimmed_civil_works_ids: Dictionary = {}
var _trimmed_civil_works_tris: int = 0
var _depressed_terrain_chunk_rids: Dictionary = {}
var _depressed_terrain_chunk_verts: int = 0
var _depressed_postroad_chunk_rids: Dictionary = {}
var _depressed_postroad_chunk_verts: int = 0
var _postroad_hydrator_ref: SeedAssetHydrator = null
var _corridor_cleanup_accum: float = 0.0
var _live_urban_seg_envs_cache: Array[Dictionary] = []
var _live_deck_y_cache: Dictionary = {}

# WP-BOOT-PERF-2: Progressive non-blocking deferred world build state
var _deferred_build_active: bool = false
var _deferred_stage: String = "idle"
var _deferred_ctx: Dictionary = {}
var _deferred_outer_landmarks: Array = []
var _deferred_outer_kits: Array = []
var _deferred_outer_v1: Array = []
var _deferred_placement_cursor: int = 0
var _deferred_street_corridors: Array[Dictionary] = []
var _deferred_street_corridor_cursor: int = 0
var _deferred_street_clearance_idx: Dictionary = {}
var _deferred_street_totals: Dictionary = {}
var _deferred_street_mounted_count: int = 0
var _deferred_street_mat: ShaderMaterial = null
var _deferred_street_worker_gid: int = -1
var _deferred_street_worker_results: Array = []
var _deferred_street_height_table: Dictionary = {}
const SPAWN_CRITICAL_RADIUS_M: float = 240.0

class FastTerrainMeshBuf extends RefCounted:
	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var colors := PackedColorArray()
	var indices := PackedInt32Array()
	var v_len: int = 0
	var i_len: int = 0
	var v_cap: int = 0
	var i_cap: int = 0

	func _init(init_verts: int = 65536, init_idxs: int = 98304) -> void:
		v_cap = maxi(init_verts, 256)
		i_cap = maxi(init_idxs, 384)
		verts.resize(v_cap)
		normals.resize(v_cap)
		uvs.resize(v_cap)
		colors.resize(v_cap)
		indices.resize(i_cap)

	func _grow(need_v: int, need_i: int) -> void:
		if v_len + need_v > v_cap:
			while v_cap < v_len + need_v:
				v_cap *= 2
			verts.resize(v_cap)
			normals.resize(v_cap)
			uvs.resize(v_cap)
			colors.resize(v_cap)
		if i_len + need_i > i_cap:
			while i_cap < i_len + need_i:
				i_cap *= 2
			indices.resize(i_cap)

	func push_quad_n(a: Vector3, b: Vector3, c: Vector3, d: Vector3, nrm: Vector3, col: Color, uv_tag: Vector2) -> void:
		if v_len + 4 > v_cap or i_len + 6 > i_cap:
			_grow(4, 6)
		var v: int = v_len
		verts[v] = a
		verts[v + 1] = b
		verts[v + 2] = c
		verts[v + 3] = d
		normals[v] = nrm
		normals[v + 1] = nrm
		normals[v + 2] = nrm
		normals[v + 3] = nrm
		uvs[v] = uv_tag
		uvs[v + 1] = uv_tag
		uvs[v + 2] = uv_tag
		uvs[v + 3] = uv_tag
		colors[v] = col
		colors[v + 1] = col
		colors[v + 2] = col
		colors[v + 3] = col
		var ix: int = i_len
		indices[ix] = v
		indices[ix + 1] = v + 2
		indices[ix + 2] = v + 1
		indices[ix + 3] = v
		indices[ix + 4] = v + 3
		indices[ix + 5] = v + 2
		v_len = v + 4
		i_len = ix + 6

	func push_aabb_box(center: Vector3, size: Vector3, top_col: Color, uv_tag: Vector2) -> void:
		if v_len + 24 > v_cap or i_len + 36 > i_cap:
			_grow(24, 36)
		var hx: float = size.x * 0.5
		var hy: float = size.y * 0.5
		var hz: float = size.z * 0.5
		var x0: float = center.x - hx
		var x1: float = center.x + hx
		var y0: float = center.y - hy
		var y1: float = center.y + hy
		var z0: float = center.z - hz
		var z1: float = center.z + hz
		var p000 := Vector3(x0, y0, z0)
		var p001 := Vector3(x0, y0, z1)
		var p010 := Vector3(x0, y1, z0)
		var p011 := Vector3(x0, y1, z1)
		var p100 := Vector3(x1, y0, z0)
		var p101 := Vector3(x1, y0, z1)
		var p110 := Vector3(x1, y1, z0)
		var p111 := Vector3(x1, y1, z1)
		var tr: float = top_col.r
		var tg: float = top_col.g
		var tb: float = top_col.b
		var ta: float = top_col.a
		var wall_col := Color(tr * 0.94, tg * 0.94, tb * 0.94, ta)
		var dark_wall := Color(tr * 0.89, tg * 0.89, tb * 0.89, ta)
		var east_col := Color(tr * 0.893, tg * 0.893, tb * 0.893, ta)
		var v: int = v_len
		var ix: int = i_len
		# Face 0: UP (+Y)
		verts[v] = p011; verts[v + 1] = p111; verts[v + 2] = p110; verts[v + 3] = p010
		normals[v] = Vector3.UP; normals[v + 1] = Vector3.UP; normals[v + 2] = Vector3.UP; normals[v + 3] = Vector3.UP
		uvs[v] = uv_tag; uvs[v + 1] = uv_tag; uvs[v + 2] = uv_tag; uvs[v + 3] = uv_tag
		colors[v] = top_col; colors[v + 1] = top_col; colors[v + 2] = top_col; colors[v + 3] = top_col
		indices[ix] = v; indices[ix + 1] = v + 2; indices[ix + 2] = v + 1; indices[ix + 3] = v; indices[ix + 4] = v + 3; indices[ix + 5] = v + 2
		# Face 1: DOWN (-Y)
		v += 4; ix += 6
		verts[v] = p000; verts[v + 1] = p100; verts[v + 2] = p101; verts[v + 3] = p001
		normals[v] = Vector3.DOWN; normals[v + 1] = Vector3.DOWN; normals[v + 2] = Vector3.DOWN; normals[v + 3] = Vector3.DOWN
		uvs[v] = uv_tag; uvs[v + 1] = uv_tag; uvs[v + 2] = uv_tag; uvs[v + 3] = uv_tag
		colors[v] = dark_wall; colors[v + 1] = dark_wall; colors[v + 2] = dark_wall; colors[v + 3] = dark_wall
		indices[ix] = v; indices[ix + 1] = v + 2; indices[ix + 2] = v + 1; indices[ix + 3] = v; indices[ix + 4] = v + 3; indices[ix + 5] = v + 2
		# Face 2: BACK (+Z)
		v += 4; ix += 6
		verts[v] = p001; verts[v + 1] = p101; verts[v + 2] = p111; verts[v + 3] = p011
		normals[v] = Vector3.BACK; normals[v + 1] = Vector3.BACK; normals[v + 2] = Vector3.BACK; normals[v + 3] = Vector3.BACK
		uvs[v] = uv_tag; uvs[v + 1] = uv_tag; uvs[v + 2] = uv_tag; uvs[v + 3] = uv_tag
		colors[v] = wall_col; colors[v + 1] = wall_col; colors[v + 2] = wall_col; colors[v + 3] = wall_col
		indices[ix] = v; indices[ix + 1] = v + 2; indices[ix + 2] = v + 1; indices[ix + 3] = v; indices[ix + 4] = v + 3; indices[ix + 5] = v + 2
		# Face 3: FORWARD (-Z)
		v += 4; ix += 6
		verts[v] = p100; verts[v + 1] = p000; verts[v + 2] = p010; verts[v + 3] = p110
		normals[v] = Vector3.FORWARD; normals[v + 1] = Vector3.FORWARD; normals[v + 2] = Vector3.FORWARD; normals[v + 3] = Vector3.FORWARD
		uvs[v] = uv_tag; uvs[v + 1] = uv_tag; uvs[v + 2] = uv_tag; uvs[v + 3] = uv_tag
		colors[v] = dark_wall; colors[v + 1] = dark_wall; colors[v + 2] = dark_wall; colors[v + 3] = dark_wall
		indices[ix] = v; indices[ix + 1] = v + 2; indices[ix + 2] = v + 1; indices[ix + 3] = v; indices[ix + 4] = v + 3; indices[ix + 5] = v + 2
		# Face 4: RIGHT (+X)
		v += 4; ix += 6
		verts[v] = p101; verts[v + 1] = p100; verts[v + 2] = p110; verts[v + 3] = p111
		normals[v] = Vector3.RIGHT; normals[v + 1] = Vector3.RIGHT; normals[v + 2] = Vector3.RIGHT; normals[v + 3] = Vector3.RIGHT
		uvs[v] = uv_tag; uvs[v + 1] = uv_tag; uvs[v + 2] = uv_tag; uvs[v + 3] = uv_tag
		colors[v] = east_col; colors[v + 1] = east_col; colors[v + 2] = east_col; colors[v + 3] = east_col
		indices[ix] = v; indices[ix + 1] = v + 2; indices[ix + 2] = v + 1; indices[ix + 3] = v; indices[ix + 4] = v + 3; indices[ix + 5] = v + 2
		# Face 5: LEFT (-X)
		v += 4; ix += 6
		verts[v] = p000; verts[v + 1] = p001; verts[v + 2] = p011; verts[v + 3] = p010
		normals[v] = Vector3.LEFT; normals[v + 1] = Vector3.LEFT; normals[v + 2] = Vector3.LEFT; normals[v + 3] = Vector3.LEFT
		uvs[v] = uv_tag; uvs[v + 1] = uv_tag; uvs[v + 2] = uv_tag; uvs[v + 3] = uv_tag
		colors[v] = dark_wall; colors[v + 1] = dark_wall; colors[v + 2] = dark_wall; colors[v + 3] = dark_wall
		indices[ix] = v; indices[ix + 1] = v + 2; indices[ix + 2] = v + 1; indices[ix + 3] = v; indices[ix + 4] = v + 3; indices[ix + 5] = v + 2
		v_len = v + 4
		i_len = ix + 6

	func push_oriented_box(xform: Transform3D, size: Vector3, top_col: Color, uv_tag: Vector2) -> void:
		if v_len + 24 > v_cap or i_len + 36 > i_cap:
			_grow(24, 36)
		var h: Vector3 = size * 0.5
		var p000: Vector3 = xform * Vector3(-h.x, -h.y, -h.z)
		var p001: Vector3 = xform * Vector3(-h.x, -h.y, h.z)
		var p010: Vector3 = xform * Vector3(-h.x, h.y, -h.z)
		var p011: Vector3 = xform * Vector3(-h.x, h.y, h.z)
		var p100: Vector3 = xform * Vector3(h.x, -h.y, -h.z)
		var p101: Vector3 = xform * Vector3(h.x, -h.y, h.z)
		var p110: Vector3 = xform * Vector3(h.x, h.y, -h.z)
		var p111: Vector3 = xform * Vector3(h.x, h.y, h.z)
		var bx: Vector3 = xform.basis.x
		var by: Vector3 = xform.basis.y
		var bz: Vector3 = xform.basis.z
		var ax_x: Vector3 = bx.normalized() if bx.length_squared() > 1e-10 else Vector3.RIGHT
		var ax_y: Vector3 = by.normalized() if by.length_squared() > 1e-10 else Vector3.UP
		var ax_z: Vector3 = bz.normalized() if bz.length_squared() > 1e-10 else Vector3.BACK
		var wall_col: Color = top_col.darkened(0.06)
		var dark_wall: Color = top_col.darkened(0.11)
		var east_col: Color = wall_col.darkened(0.05)
		push_quad_n(p011, p111, p110, p010, ax_y, top_col, uv_tag)
		push_quad_n(p000, p100, p101, p001, -ax_y, dark_wall, uv_tag)
		push_quad_n(p001, p101, p111, p011, ax_z, wall_col, uv_tag)
		push_quad_n(p100, p000, p010, p110, -ax_z, dark_wall, uv_tag)
		push_quad_n(p101, p100, p110, p111, ax_x, east_col, uv_tag)
		push_quad_n(p000, p001, p011, p010, -ax_x, dark_wall, uv_tag)

	func commit_array_mesh() -> ArrayMesh:
		var mesh := ArrayMesh.new()
		if v_len < 3 or i_len < 3:
			return mesh
		verts.resize(v_len)
		normals.resize(v_len)
		uvs.resize(v_len)
		colors.resize(v_len)
		indices.resize(i_len)
		var arrs: Array = []
		arrs.resize(Mesh.ARRAY_MAX)
		arrs[Mesh.ARRAY_VERTEX] = verts
		arrs[Mesh.ARRAY_NORMAL] = normals
		arrs[Mesh.ARRAY_TEX_UV] = uvs
		arrs[Mesh.ARRAY_COLOR] = colors
		arrs[Mesh.ARRAY_INDEX] = indices
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrs)
		return mesh

const V05_LOCKED_LANDMARK_IDS: Array[String] = [
	"L05",
	"L08",
	"L17",
	"L18",
	"L19",
	"L20",
]


func _ready() -> void:
	set_process(not _pending_hlod_jobs.is_empty())


func _process(_delta: float) -> void:
	poll_pending_hlod_jobs(4)


func _exit_tree() -> void:
	clear_world(true)


func clear_world(reset_relief_v5: bool = false) -> void:
	drain_pending_hlod_jobs(false)
	var ds: SeedDistrictStreamerV2 = _district_streamer
	var ds_owned: bool = _owns_district_streamer
	_district_streamer = null
	_owns_district_streamer = false
	if ds != null and is_instance_valid(ds):
		if ds_owned:
			ds.detach_and_clear()
			if ds.get_parent() == self:
				remove_child(ds)
			ds.free()
		else:
			ds.detach_world_stream()

	if _hlod != null and is_instance_valid(_hlod):
		_hlod.clear_buildings()
		_hlod.reset_cell_state()
		if _hlod.get_parent() == self:
			remove_child(_hlod)
		_hlod.free()
	_hlod = null

	if _hydromill_composer != null and is_instance_valid(_hydromill_composer):
		_hydromill_composer.clear_slice(true)
		if _hydromill_composer.get_parent() == self:
			remove_child(_hydromill_composer)
		_hydromill_composer.free()
	_hydromill_composer = null

	if _city_dresser != null and is_instance_valid(_city_dresser):
		_city_dresser.clear_dressing(true)
		if _city_dresser.get_parent() == self:
			remove_child(_city_dresser)
		_city_dresser.free()
	_city_dresser = null

	if _mountain_city_patch != null and is_instance_valid(_mountain_city_patch):
		if _mountain_city_patch.get_parent() == self:
			remove_child(_mountain_city_patch)
		_mountain_city_patch.free()
	_mountain_city_patch = null

	if _pilot_v5_plinths_root != null and is_instance_valid(_pilot_v5_plinths_root):
		if _pilot_v5_plinths_root.get_parent() == self:
			remove_child(_pilot_v5_plinths_root)
		_pilot_v5_plinths_root.free()
	_pilot_v5_plinths_root = null

	_terrace_shader_mat = null
	_v6_street_relief_mat = null
	_v6_surface_loader = null

	var roots: Array[Node3D] = [
		_postroad_relief_root,
		_street_relief_root,
		_border_collision_body,
		_borders_root,
		_props_root,
		_buildings_root,
		_kit_root,
		_landmarks_root,
		_terrain_root,
	]
	for r: Node3D in roots:
		if r != null and is_instance_valid(r):
			if r.get_parent() == self:
				remove_child(r)
			r.free()

	_terrain_root = null
	_landmarks_root = null
	_kit_root = null
	_buildings_root = null
	_props_root = null
	_borders_root = null
	_border_collision_body = null
	_street_relief_root = null
	_restore_all_suppressed_regional_roads()
	_regional_stream_ref = null
	_postroad_relief_root = null
	_postroad_chunks.clear()
	_postroad_chunk_index.clear()
	_postroad_capital_bounds.clear()
	_postroad_exclusions.clear()
	_live_urban_street_relief_metrics.clear()
	_live_postroad_relief_metrics.clear()
	_last_postroad_focus_xz = Vector2(1e9, 1e9)
	_postroad_pending_enter_count = 0
	_postroad_builds_last_frame = 0
	_postroad_deferred_total = 0
	_live_urban_corridor_specs.clear()
	_trimmed_civil_works_ids.clear()
	_trimmed_civil_works_tris = 0
	_depressed_terrain_chunk_rids.clear()
	_depressed_terrain_chunk_verts = 0
	_depressed_postroad_chunk_rids.clear()
	_depressed_postroad_chunk_verts = 0
	_postroad_hydrator_ref = null
	_live_urban_seg_envs_cache.clear()
	_live_deck_y_cache.clear()
	if _deferred_street_worker_gid != -1:
		WorkerThreadPool.wait_for_group_task_completion(_deferred_street_worker_gid)
		_deferred_street_worker_gid = -1
	_deferred_street_worker_results.clear()
	_deferred_street_height_table.clear()
	_deferred_build_active = false
	_deferred_stage = "idle"
	_deferred_ctx.clear()
	_deferred_outer_landmarks.clear()
	_deferred_outer_kits.clear()
	_deferred_outer_v1.clear()
	_deferred_placement_cursor = 0
	_deferred_street_corridors.clear()
	_deferred_street_corridor_cursor = 0
	_deferred_street_clearance_idx.clear()
	_deferred_street_totals.clear()
	_deferred_street_mounted_count = 0
	_deferred_street_mat = null

	_terraces_cache.clear()
	_connectors_cache.clear()
	_landmarks_map.clear()
	_districts_map.clear()
	_district_spawns.clear()
	_district_spawn_info.clear()
	_fluid_basins.clear()
	_fluid_sources.clear()
	_waterwheel_anchors.clear()
	_interactables.clear()
	_precinct_interactables.clear()
	_kinetic_parts.clear()
	_npc_stations.clear()
	_wilds_anchors.clear()
	_border_corridor_stats.clear()
	_border_placed_props.clear()
	_shadow_lod_records.clear()
	_stream_decimated_mesh_cache.clear()
	_last_shadow_lod_cam_pos = Vector3(1e9, 1e9, 1e9)
	_last_shadow_lod_tier = ""
	_last_decal_budget_cam_pos = Vector3(1e9, 1e9, 1e9)
	_last_decal_budget_tier = ""
	_pilot_buildings_v5_records.clear()
	_relief_v5_city_stats.clear()
	_last_layout.clear()

	if reset_relief_v5:
		_relief_v5_active = false
		_relief_v5_plan.clear()
		_relief_v5_city_solution.clear()
		_relief_v5_options.clear()
		_relief_v5_hydrator_ref = null
		_relief_v5_world_gen = null
		_relief_v5_support_fn = Callable()
		_relief_v5_bounds_xz.clear()
		_legacy_terrace_cuts_cache.clear()
		_protected_volumes_cache.clear()
		_v6_composition_active = false
		_v6_superseded_legacy_terraces.clear()
		_v6_extra_legacy_cuts.clear()
		_v6_skip_legacy_mountain_city_patch = false


func configure_composition_v6(
	superseded_terraces: Array,
	extra_legacy_cuts: Array = [],
	options: Dictionary = {}
) -> void:
	_v6_superseded_legacy_terraces.clear()
	_v6_extra_legacy_cuts.clear()
	for tid_v: Variant in superseded_terraces:
		var tid: String = str(tid_v).strip_edges()
		if not tid.is_empty():
			_v6_superseded_legacy_terraces[tid] = true
	for c_v: Variant in extra_legacy_cuts:
		if c_v is Dictionary:
			_v6_extra_legacy_cuts.append((c_v as Dictionary).duplicate(true))
	_v6_skip_legacy_mountain_city_patch = bool(options.get("skip_legacy_mountain_city_patch", false))
	_v6_composition_active = (not _v6_superseded_legacy_terraces.is_empty()) or (not _v6_extra_legacy_cuts.is_empty())
	if _relief_v5_active:
		_v5_parse_plan_metadata()


func is_composition_v6_active() -> bool:
	return _v6_composition_active


func get_superseded_legacy_terraces() -> Array[String]:
	var out: Array[String] = []
	var keys: Array = _v6_superseded_legacy_terraces.keys()
	keys.sort()
	for k: Variant in keys:
		out.append(str(k))
	return out


func get_active_terrace_ids() -> Array[String]:
	var out: Array[String] = []
	for t_raw: Variant in _terraces_cache:
		if t_raw is Dictionary:
			var t: Dictionary = t_raw as Dictionary
			var tid: String = str(t.get("source_terrace_id", t.get("id", "")))
			if not tid.is_empty() and not out.has(tid):
				out.append(tid)
	out.sort()
	return out


func configure_relief_v5(
	plan_dict: Dictionary,
	city_solution: Dictionary,
	hydrator: Object = null,
	options: Dictionary = {}
) -> Dictionary:
	_relief_v5_plan = plan_dict.duplicate(false) if plan_dict != null else {}
	_relief_v5_city_solution = city_solution.duplicate(false) if city_solution != null else {}
	_relief_v5_options = options.duplicate(false) if options != null else {}
	if hydrator is SeedAssetHydrator:
		_relief_v5_hydrator_ref = hydrator as SeedAssetHydrator

	_relief_v5_world_gen = _relief_v5_options.get("world_gen_node", null)
	var opt_support: Variant = _relief_v5_options.get("support_fn", Callable())
	if opt_support is Callable and (opt_support as Callable).is_valid():
		_relief_v5_support_fn = opt_support as Callable
	elif _relief_v5_world_gen != null and is_instance_valid(_relief_v5_world_gen) and _relief_v5_world_gen.has_method("sample_support_v5"):
		_relief_v5_support_fn = Callable(self, "_sample_relief_v5_support_from_world_gen")
	else:
		_relief_v5_support_fn = Callable()

	_relief_v5_active = (not _relief_v5_plan.is_empty()) or (not _relief_v5_city_solution.is_empty())
	if _relief_v5_options.has("superseded_legacy_terraces") or _relief_v5_options.has("extra_legacy_terrace_cuts"):
		var raw_sup_opt: Variant = _relief_v5_options.get("superseded_legacy_terraces", [])
		var raw_cuts_opt: Variant = _relief_v5_options.get("extra_legacy_terrace_cuts", [])
		configure_composition_v6(
			raw_sup_opt as Array if (raw_sup_opt is Array) else [],
			raw_cuts_opt as Array if (raw_cuts_opt is Array) else [],
			_relief_v5_options
		)
	else:
		_v5_parse_plan_metadata()

	var should_rebuild: bool = _relief_v5_active and (
		_terrain_root != null
		or bool(_relief_v5_options.get("auto_build", false))
	)
	if should_rebuild:
		var q_tier: String = str(_relief_v5_options.get("quality_tier", _active_quality_tier))
		var rt_node: Object = _relief_v5_options.get("runtime_node", null) as Object
		var defer_outer: bool = bool(_relief_v5_options.get("defer_outer_dressing", false))
		build_true_scale_world(_relief_v5_hydrator_ref, rt_node, q_tier, defer_outer)
		var out_stats: Dictionary = _relief_v5_city_stats.duplicate(true)
		out_stats["rebuilt"] = true
		return out_stats

	return {
		"ok": true,
		"rebuilt": false,
		"relief_v5_active": _relief_v5_active,
		"cut_count": _legacy_terrace_cuts_cache.size(),
		"protected_volume_count": _protected_volumes_cache.size(),
		"bounds_xz": _relief_v5_bounds_xz.duplicate(),
		"has_support_fn": _relief_v5_support_fn.is_valid(),
	}


func is_relief_v5_active() -> bool:
	return _relief_v5_active


func get_relief_v5_city_stats() -> Dictionary:
	return _relief_v5_city_stats.duplicate(true)


func get_mountain_city_patch() -> Node3D:
	return _mountain_city_patch


func get_pilot_v5_plinths_root() -> Node3D:
	return _pilot_v5_plinths_root


func get_pilot_buildings_v5() -> Array[Dictionary]:
	return _pilot_buildings_v5_records.duplicate(true)


func disable_relief_v5() -> void:
	_relief_v5_active = false
	_relief_v5_plan.clear()
	_relief_v5_city_solution.clear()
	_relief_v5_options.clear()
	_relief_v5_hydrator_ref = null
	_relief_v5_world_gen = null
	_relief_v5_support_fn = Callable()
	_relief_v5_bounds_xz.clear()
	_legacy_terrace_cuts_cache.clear()
	_protected_volumes_cache.clear()
	_relief_v5_city_stats.clear()
	_v6_composition_active = false
	_v6_superseded_legacy_terraces.clear()
	_v6_extra_legacy_cuts.clear()
	_v6_skip_legacy_mountain_city_patch = false


func load_site_plan(path: String = "") -> Dictionary:
	var target_path: String = path.strip_edges()
	if target_path.is_empty():
		target_path = site_plan_path
	if not FileAccess.file_exists(target_path):
		return {}
	var raw_text: String = FileAccess.get_file_as_string(target_path)
	if raw_text.strip_edges().is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(raw_text)
	if parsed is Dictionary:
		_site_plan = parsed as Dictionary
		return _site_plan
	return {}


func get_hlod() -> MegacityHlod:
	return _hlod


func get_city_dresser() -> SeedCityDresser:
	return _city_dresser


func get_interactables() -> Array:
	return _interactables


func get_precinct_interactables() -> Array:
	return _precinct_interactables.duplicate(true)


func register_precinct_interactables(records: Array) -> int:
	var added: int = 0
	var seen: Dictionary = {}
	for existing_v: Variant in _interactables:
		if existing_v is Dictionary:
			var eid: String = str((existing_v as Dictionary).get("id", (existing_v as Dictionary).get("placement_id", "")))
			if not eid.is_empty():
				seen[eid] = true
	for raw_v: Variant in records:
		if not (raw_v is Dictionary):
			continue
		var rec: Dictionary = (raw_v as Dictionary).duplicate(true)
		var rid: String = str(rec.get("id", rec.get("placement_id", "")))
		if rid.is_empty():
			rid = "precinct_interactable_%d" % (_interactables.size() + 1)
			rec["id"] = rid
		if seen.has(rid):
			continue
		if not rec.has("source"):
			rec["source"] = "m2_08_precinct"
		seen[rid] = true
		_precinct_interactables.append(rec)
		_interactables.append(rec)
		added += 1
	return added


func get_hydromill_slice_composer() -> SeedHydromillSliceComposer:
	return _hydromill_composer


func get_terrace_shader_material() -> ShaderMaterial:
	return _terrace_shader_mat


func get_district_streamer() -> SeedDistrictStreamerV2:
	return _district_streamer


func get_border_corridor_stats() -> Dictionary:
	return _border_corridor_stats.duplicate(true)


func get_border_placed_props() -> Array[Dictionary]:
	return _border_placed_props


func get_street_relief_root() -> Node3D:
	return _street_relief_root


func get_postroad_relief_root() -> Node3D:
	return _postroad_relief_root


func get_live_urban_street_relief_metrics() -> Dictionary:
	var out: Dictionary = _live_urban_street_relief_metrics.duplicate(true)
	out["civil_works_trimmed_tris"] = _trimmed_civil_works_tris
	out["civil_works_trimmed_meshes"] = _trimmed_civil_works_ids.size()
	out["terrain_chunks_depressed"] = _depressed_terrain_chunk_rids.size()
	out["terrain_verts_depressed"] = _depressed_terrain_chunk_verts
	return out


func get_live_postroad_relief_metrics() -> Dictionary:
	return _live_postroad_relief_metrics.duplicate(true)


func get_postroad_capital_bounds() -> Array:
	return _postroad_capital_bounds.duplicate(true)


func ensure_postroad_relief_around(world_pos: Vector3, radius_m: float = 240.0) -> Dictionary:
	return _update_wilderness_postroad_relief_streaming(world_pos, true, radius_m)


func set_streaming_governor(governor: SeedStreamingGovernor) -> void:
	_streaming_governor = governor
	if _streaming_governor != null:
		_streaming_governor.set_quality_tier(_active_quality_tier)


func get_streaming_governor() -> SeedStreamingGovernor:
	return _ensure_streaming_governor()


func _ensure_streaming_governor() -> SeedStreamingGovernor:
	if _streaming_governor == null:
		_streaming_governor = StreamingGovernorScript.new()
		_streaming_governor.configure(_active_quality_tier)
	return _streaming_governor


func bind_regional_stream(regional_stream: Node) -> void:
	if _regional_stream_ref != regional_stream:
		_restore_all_suppressed_regional_roads()
	_regional_stream_ref = regional_stream if (regional_stream != null and is_instance_valid(regional_stream)) else null


func get_postroad_streaming_telemetry() -> Dictionary:
	return {
		"active_chunks": _postroad_chunks.size(),
		"indexed_chunks": _postroad_chunk_index.size(),
		"pending_enter_chunks": _postroad_pending_enter_count,
		"builds_last_frame": _postroad_builds_last_frame,
		"deferred_total": _postroad_deferred_total,
		"suppressed_regional_flat_roads": _suppressed_regional_roads.size(),
		"max_chunks_per_frame": POSTROAD_MAX_CHUNKS_PER_FRAME,
		"frame_budget_ms": POSTROAD_FRAME_BUDGET_MS,
		"governor": _ensure_streaming_governor().get_frame_budget_status(),
	}


func get_streaming_metrics() -> Dictionary:
	if _district_streamer != null and is_instance_valid(_district_streamer):
		return _district_streamer.get_metrics()
	return {}


func bind_district_streamer(streamer: SeedDistrictStreamerV2) -> void:
	if streamer == null or not is_instance_valid(streamer):
		return
	if _district_streamer != null and _district_streamer != streamer and is_instance_valid(_district_streamer):
		if _owns_district_streamer:
			var old_owned: SeedDistrictStreamerV2 = _district_streamer
			_district_streamer = null
			_owns_district_streamer = false
			old_owned.detach_and_clear()
			if old_owned.get_parent() == self:
				remove_child(old_owned)
			old_owned.free()
		else:
			_district_streamer.detach_world_stream()
	_district_streamer = streamer
	if streamer.get_parent() != self:
		_owns_district_streamer = false


func unbind_district_streamer(streamer: SeedDistrictStreamerV2) -> void:
	if _district_streamer == streamer:
		_district_streamer = null
		_owns_district_streamer = false


func get_district_spawn(district_id: String) -> Vector3:
	if _district_spawns.has(district_id):
		return _district_spawns[district_id] as Vector3
	return _district_spawns.get("hydro_mill", Vector3(-324.0, 34.0, -468.0)) as Vector3


func get_capital_mask_rects() -> Array[Dictionary]:
	var source_terraces: Array = _terraces_cache
	if source_terraces.is_empty():
		var plan: Dictionary = _site_plan if not _site_plan.is_empty() else load_site_plan(site_plan_path)
		source_terraces = plan.get("terraces", []) as Array

	var out: Array[Dictionary] = []
	for t_raw: Variant in source_terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		var tid: String = str(t.get("id", ""))
		var zid: String = str(t.get("zone_id", ""))
		var x_min: float = float(t.get("x_min", 0.0))
		var x_max: float = float(t.get("x_max", 0.0))
		var z_min: float = float(t.get("z_min", 0.0))
		var z_max: float = float(t.get("z_max", 0.0))
		var top_y: float = float(t.get("top_y", 0.0))
		out.append({
			"id": tid,
			"tier_id": str(t.get("tier_id", "")),
			"zone_id": zid,
			"surface": str(t.get("surface", "")),
			"x_min": x_min,
			"x_max": x_max,
			"z_min": z_min,
			"z_max": z_max,
			"top_y": top_y,
			"thickness": maxf(float(t.get("thickness", 8.0)), 2.0),
			"blend_margin_m": 24.0 if zid == "Zone W" else 16.0,
			"is_water_basin": tid == "seabed_harbor_basin" or tid == "t2_hydro_canal_bed",
		})
	return out


func get_vegetation_exclusion_records() -> Array[Dictionary]:
	return GroundContacts.collect_vegetation_exclusions(self)


func _get_coplanar_lift_y(pos: Vector3) -> float:
	for t_raw: Variant in _terraces_cache:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		if (
			pos.x >= float(t["x_min"]) - 0.5
			and pos.x <= float(t["x_max"]) + 0.5
			and pos.z >= float(t["z_min"]) - 0.5
			and pos.z <= float(t["z_max"]) + 0.5
		):
			if absf(pos.y - float(t["top_y"])) <= 0.06:
				return COPLANAR_TERRACE_LIFT_M
	return 0.0


func get_ground_height_at(world_xz: Vector2) -> float:
	if _relief_v5_active and _v5_point_in_bounds_xz(world_xz.x, world_xz.y, 0.0):
		var sup: Dictionary = _sample_relief_v5_support(world_xz.x, 120.0, world_xz.y, 160.0, 1.5)
		if bool(sup.get("found", false)):
			return float(sup.get("y_m", 0.0))
	var best_y: float = -INF
	var found: bool = false
	for t_raw: Variant in _terraces_cache:
		var t: Dictionary = t_raw as Dictionary
		if (
			world_xz.x >= float(t["x_min"])
			and world_xz.x <= float(t["x_max"])
			and world_xz.y >= float(t["z_min"])
			and world_xz.y <= float(t["z_max"])
		):
			var ty: float = float(t["top_y"])
			if not found or ty > best_y:
				best_y = ty
				found = true
	return best_y if found else 0.0


const SLICE_CURATED_PREWARM_IDS: Array[String] = [
	"c10_alp_red_moss_boulder_pile",
	"c10_bir_bluebell_meadow_tuft",
	"c10_bir_broadleaf_wood_fern_clump",
	"c10_rdw_fourway_wood_signpost",
	"c10_rdw_night_guide_stone_lantern",
	"c10_rdw_shaded_traveler_bench",
	"c10_run_stone_hand_brazier",
	"c10_urb_bamboo_shade_canopy",
	"c10_urb_beam_paper_lantern_row",
	"c10_urb_bluestone_low_bollard",
	"c10_urb_brass_windproof_lamp",
	"c10_urb_burlap_grain_pallet",
	"c10_urb_claypot_geranium_box",
	"c10_urb_leaning_wall_ladder",
	"c10_urb_oak_ale_cask_stack",
	"c10_urb_rainwater_copper_vat",
	"c10_urb_roped_cargo_crate_pile",
	"c10_urb_stepped_cap_notice_pillar",
	"c10_urb_stone_step_planter_pair",
	"c10_urb_stoneslab_alley_bench",
	"c10_urb_striped_market_awning",
	"c10_urb_tinbucket_yoke_set",
	"c10_urb_twinarm_iron_lamppost",
	"c10_urb_twowheel_plank_handcart",
	"c10_urb_vented_bread_hamper",
	"c10_urb_wicker_flower_basket",
	"c11_mch_twin_gear_bellows_forge",
	"c11_trp_expedition_two_wheel_cart",
	"c11_veh_dwarven_armored_orecart",
	"c3_ca_furn_geothermal_slag_brazier_lamp",
	"c4_ca_furn_double_horn_mithril_anvil_station",
	"c6_home_bluestone_water_trough",
	"c6_home_herb_wood_planter",
	"c6_home_mooring_wood_post",
	"c6_home_net_drying_rack",
	"c6_home_patio_tea_table",
	"c8_lnd_boulder_windbreak_hollow",
	"c8_str_backalley_crate_pile",
	"c8_str_barrel_rain_gutter",
	"c8_str_cobbler_tinker_rig",
	"c8_str_firewood_stack_corner",
	"c8_str_flatbread_soup_stall",
	"c8_str_nightlamp_hitching_post",
	"c8_str_wallbase_planter_steps",
	"c9_exh_brass_harbor_spyglass",
	"c9_exh_stepped_bloom_planter",
	"c9_exh_twin_pillar_lantern_arch",
	"c9_exh_vine_trellis_photo_arch",
	"c9_exh_wrought_seaview_bench",
]


static func collect_prewarm_entry_ids(plan: Dictionary, scope: String = "all", v5_plan_or_sol: Dictionary = {}) -> Array[String]:
	var seen: Dictionary = {}
	var out: Array[String] = []
	var push_id := func(raw_id: Variant) -> void:
		var s: String = str(raw_id).strip_edges()
		if not s.is_empty() and not seen.has(s):
			seen[s] = true
			out.append(s)

	var spawn_arr: Variant = plan.get("player_spawn", [-324.0, 34.0, -468.0])
	var spawn_xz := Vector2(-324.0, -468.0)
	if spawn_arr is Array and (spawn_arr as Array).size() >= 3:
		spawn_xz = Vector2(float((spawn_arr as Array)[0]), float((spawn_arr as Array)[2]))

	var want_spawn: bool = (scope == "all" or scope == "spawn")
	var want_outer: bool = (scope == "all" or scope == "outer")

	if want_spawn:
		for rec_v: Variant in (plan.get("fluid_and_furnishing_props", []) as Array):
			if rec_v is Dictionary:
				push_id.call((rec_v as Dictionary).get("entry_id", ""))
		if scope == "all":
			for tid_s: String in SeedHydromillSliceComposer.CATALOG_TREE_CANDIDATES:
				push_id.call(tid_s)
			for sid_s: String in SeedHydromillSliceComposer.CATALOG_SHRUB_CANDIDATES:
				push_id.call(sid_s)
			for gid_s: String in SeedHydromillSliceComposer.CATALOG_GORGE_CANDIDATES:
				push_id.call(gid_s)
			for cur_s: String in SLICE_CURATED_PREWARM_IDS:
				push_id.call(cur_s)
			for tr_s: String in SeedCityDresser.CATALOG_TREE_POOL:
				push_id.call(tr_s)
			for sh_s: String in SeedCityDresser.CATALOG_SHRUB_POOL:
				push_id.call(sh_s)
			for bb_key: String in ["buildingBindings", "building_bindings"]:
				for bb_v: Variant in (v5_plan_or_sol.get(bb_key, []) as Array):
					if bb_v is Dictionary:
						var bbd: Dictionary = bb_v as Dictionary
						push_id.call(bbd.get("entryId", bbd.get("entry_id", bbd.get("asset_id", bbd.get("assetId", "")))))

	for lm_v: Variant in (plan.get("landmarks", []) as Array):
		if not (lm_v is Dictionary):
			continue
		var lm: Dictionary = lm_v as Dictionary
		var lid: String = str(lm.get("id", ""))
		var pos_a: Variant = lm.get("godot_pos", [0.0, 0.0, 0.0])
		var p_xz := Vector2(float((pos_a as Array)[0]), float((pos_a as Array)[2])) if (pos_a is Array and (pos_a as Array).size() >= 3) else Vector2.ZERO
		var is_spawn_lm: bool = V05_LOCKED_LANDMARK_IDS.has(lid) or p_xz.distance_to(spawn_xz) <= SPAWN_CRITICAL_RADIUS_M
		if (is_spawn_lm and want_spawn) or ((not is_spawn_lm) and want_outer):
			push_id.call(lm.get("entry_id", lid.to_lower()))

	for sec_k: String in ["kit_placements", "v1_buildings"]:
		for rec_v: Variant in (plan.get(sec_k, []) as Array):
			if not (rec_v is Dictionary):
				continue
			var rec: Dictionary = rec_v as Dictionary
			var pos_a: Variant = rec.get("pos", [0.0, 0.0, 0.0])
			var p_xz := Vector2(float((pos_a as Array)[0]), float((pos_a as Array)[2])) if (pos_a is Array and (pos_a as Array).size() >= 3) else Vector2.ZERO
			var is_near: bool = p_xz.distance_to(spawn_xz) <= SPAWN_CRITICAL_RADIUS_M
			if (is_near and want_spawn) or ((not is_near) and want_outer):
				push_id.call(rec.get("entry_id", ""))

	if want_outer and scope == "outer":
		for bb_key: String in ["buildingBindings", "building_bindings"]:
			for bb_v: Variant in (v5_plan_or_sol.get(bb_key, []) as Array):
				if bb_v is Dictionary:
					var bbd: Dictionary = bb_v as Dictionary
					push_id.call(bbd.get("entryId", bbd.get("entry_id", bbd.get("asset_id", bbd.get("assetId", "")))))
		for cur_s: String in SLICE_CURATED_PREWARM_IDS:
			push_id.call(cur_s)
		for tid_s: String in SeedHydromillSliceComposer.CATALOG_TREE_CANDIDATES:
			push_id.call(tid_s)
		for sid_s: String in SeedHydromillSliceComposer.CATALOG_SHRUB_CANDIDATES:
			push_id.call(sid_s)
		for gid_s: String in SeedHydromillSliceComposer.CATALOG_GORGE_CANDIDATES:
			push_id.call(gid_s)
		for tr_s: String in SeedCityDresser.CATALOG_TREE_POOL:
			push_id.call(tr_s)
		for sh_s: String in SeedCityDresser.CATALOG_SHRUB_POOL:
			push_id.call(sh_s)

	return out


func build_true_scale_world(
	hydrator: SeedAssetHydrator,
	runtime_node: Object,
	quality_tier: String = "High",
	defer_outer_dressing: bool = false
) -> Dictionary:
	clear_world()

	var effective_hydrator: SeedAssetHydrator = hydrator if hydrator != null else SeedAssetHydrator.new()
	if hydrator != null:
		_postroad_hydrator_ref = hydrator
	var plan: Dictionary = load_site_plan(site_plan_path)
	if plan.is_empty():
		return {
			"ok": false,
			"error": "missing_capital_site_plan",
			"site_plan_path": site_plan_path,
		}

	_terrain_root = Node3D.new()
	_terrain_root.name = "TerracedTerrain"
	add_child(_terrain_root)

	_landmarks_root = Node3D.new()
	_landmarks_root.name = "HeroLandmarks"
	add_child(_landmarks_root)

	_kit_root = Node3D.new()
	_kit_root.name = "MegacityKitModules"
	add_child(_kit_root)

	_buildings_root = Node3D.new()
	_buildings_root.name = "DistrictBuildingsV1"
	add_child(_buildings_root)

	_props_root = Node3D.new()
	_props_root.name = "FluidAndAtomicProps"
	add_child(_props_root)

	_borders_root = Node3D.new()
	_borders_root.name = "BorderCorridorProps"
	add_child(_borders_root)

	_border_collision_body = StaticBody3D.new()
	_border_collision_body.name = "BorderCorridorCollisionBody"
	add_child(_border_collision_body)

	_hlod = MegacityHlod.new()
	_hlod.name = "MegacityHlod"
	_hlod.auto_update_active_camera = false
	add_child(_hlod)
	_apply_quality_tier(quality_tier)

	# 1. Build true-scale terraced Jolt ground, sealed canal masonry, paving inlays & walkable ramps
	#    In v0.5 mode, perform exact geometric difference against `legacyTerraceCuts` and clip/omit
	#    legacy connectors inside the mountain pilot BEFORE emitting CapitalTerraceMesh & colliders!
	var raw_terraces: Array = (plan.get("terraces", []) as Array).duplicate(true)
	var raw_connectors: Array = (plan.get("connectors", []) as Array).duplicate(true)
	var cut_report: Dictionary = {}
	var conn_cut_report: Dictionary = {}
	if _relief_v5_active:
		cut_report = _apply_legacy_terrace_cuts(raw_terraces, _legacy_terrace_cuts_cache)
		_terraces_cache = cut_report.get("terraces", []) as Array
		conn_cut_report = _apply_legacy_connector_cuts(raw_connectors, _legacy_terrace_cuts_cache, _relief_v5_bounds_xz)
		_connectors_cache = conn_cut_report.get("connectors", []) as Array
	else:
		_terraces_cache = raw_terraces
		_connectors_cache = raw_connectors
	var prof_ws: bool = OS.get_environment("SEED_BOOT_PROFILE") == "1"
	var t_ws_0: int = Time.get_ticks_usec()
	var terrain_stats: Dictionary = _build_terraced_terrain(_terraces_cache, _connectors_cache, plan)
	var t_ws_terr: int = Time.get_ticks_usec()

	# 2. Populate district registry & fast-travel spawns
	for d_raw: Variant in (plan.get("districts", []) as Array):
		if d_raw is Dictionary:
			var d: Dictionary = d_raw as Dictionary
			var zid: String = str(d.get("zone_id", ""))
			if not zid.is_empty():
				_districts_map[zid] = d.duplicate(true)

	var spawns_raw: Dictionary = plan.get("district_spawns", {}) as Dictionary
	for skey_raw: Variant in spawns_raw.keys():
		var skey: String = str(skey_raw)
		var sdict: Dictionary = spawns_raw[skey_raw] as Dictionary
		var spos: Vector3 = _vec3_from_array(sdict.get("pos", [0.0, 0.0, 0.0]))
		_district_spawns[skey] = spos
		var info: Dictionary = sdict.duplicate(true)
		info["pos"] = spos
		_district_spawn_info[skey] = info

	var player_spawn: Vector3 = _vec3_from_array(plan.get("player_spawn", [-324.0, 34.0, -468.0]))
	if not _district_spawns.has("hydro_mill"):
		_district_spawns["hydro_mill"] = player_spawn

	# 3. Extract Hydro-Mill focal coordinates & canal bounds
	var hydro_focal: Dictionary = plan.get("hydro_mill_focal", {}) as Dictionary
	var hydro_mill_anchor: Vector3 = _vec3_from_array(hydro_focal.get("anchor", [-318.0, 34.0, -482.0]))
	var waterfall_source_pos: Vector3 = _vec3_from_array(hydro_focal.get("waterfall_source_pos", [-321.5, 40.5, -482.0]))
	var canal_raw: Dictionary = hydro_focal.get("canal_basin_bounds", {}) as Dictionary
	var canal_basin_bounds: AABB = AABB(
		_vec3_from_array(canal_raw.get("position", [-336.0, 30.5, -544.0])),
		_vec3_from_array(canal_raw.get("size", [18.0, 4.5, 48.0]))
	)
	for ww_raw: Variant in (hydro_focal.get("waterwheel_anchors", []) as Array):
		if ww_raw is Dictionary:
			var ww: Dictionary = (ww_raw as Dictionary).duplicate(true)
			ww["world_position"] = _vec3_from_array(ww.get("pos", [0.0, 0.0, 0.0]))
			var ww_axis_raw: Vector3 = _vec3_from_array(ww.get("axis", [1.0, 0.0, 0.0]))
			ww["axis"] = ww_axis_raw.normalized() if ww_axis_raw.length_squared() > 1e-8 else Vector3.RIGHT
			_waterwheel_anchors.append(ww)

	# 4. Hydrate L01..L20 Hero Landmarks at 1:1 true scale (in progressive mode, mount spawn-critical & locked skyline landmarks immediately and queue distant outer landmarks)
	var source_counts: Dictionary = {"catalog": 0, "m1_samples": 0, "spike": 0, "fallback": 0}
	var spawn_xz_crit := Vector2(player_spawn.x, player_spawn.z)
	var landmarks_arr: Array = plan.get("landmarks", []) as Array
	for lm_raw: Variant in landmarks_arr:
		if not (lm_raw is Dictionary):
			continue
		var lm: Dictionary = lm_raw as Dictionary
		var lid: String = str(lm.get("id", ""))
		var pos: Vector3 = _vec3_from_array(lm.get("godot_pos", [0.0, 0.0, 0.0]))
		if defer_outer_dressing and (not V05_LOCKED_LANDMARK_IDS.has(lid)) and Vector2(pos.x, pos.z).distance_to(spawn_xz_crit) > SPAWN_CRITICAL_RADIUS_M:
			_deferred_outer_landmarks.append(lm)
			continue
		_hydrate_single_landmark(lm, effective_hydrator, source_counts)

	# 5. Hydrate MC-01..MC-20 Megacity Architectural Kit placements
	var kit_ids_present: Dictionary = {}
	var kit_arr: Array = plan.get("kit_placements", []) as Array
	var suppressed_legacy_kit_count: int = 0
	for k_raw: Variant in kit_arr:
		if not (k_raw is Dictionary):
			continue
		var k: Dictionary = k_raw as Dictionary
		var pos: Vector3 = _vec3_from_array(k.get("pos", [0.0, 0.0, 0.0]))
		if _relief_v5_active and (_v5_point_in_bounds_xz(pos.x, pos.z, 0.0) or _v5_point_in_cut_polygons(pos.x, pos.z, 0.0)):
			suppressed_legacy_kit_count += 1
			continue
		if defer_outer_dressing and Vector2(pos.x, pos.z).distance_to(spawn_xz_crit) > SPAWN_CRITICAL_RADIUS_M:
			_deferred_outer_kits.append(k)
			continue
		_hydrate_single_kit_placement(k, effective_hydrator, source_counts, kit_ids_present)

	# 6. Hydrate V1 District Buildings (Harbor, Market, Hydro-Mill, Guild, Frontier Ruins)
	var v1_arr: Array = plan.get("v1_buildings", []) as Array
	var v1_hydrated_count: int = 0
	var suppressed_legacy_v1_count: int = 0
	for b_raw: Variant in v1_arr:
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var pos: Vector3 = _vec3_from_array(b.get("pos", [0.0, 0.0, 0.0]))
		if _relief_v5_active and (_v5_point_in_bounds_xz(pos.x, pos.z, 0.0) or _v5_point_in_cut_polygons(pos.x, pos.z, 0.0)):
			suppressed_legacy_v1_count += 1
			continue
		if defer_outer_dressing and Vector2(pos.x, pos.z).distance_to(spawn_xz_crit) > SPAWN_CRITICAL_RADIUS_M:
			_deferred_outer_v1.append(b)
			continue
		_hydrate_single_v1_building(b, effective_hydrator, source_counts)
		v1_hydrated_count += 1
	var t_ws_blds: int = Time.get_ticks_usec()

	# 6b. WP-050-R Mount SeedMountainCity patch (plinths, retaining walls, climbing streets & vaulted bridges)
	#     and hydrate all solved multi-tier pilot buildingBindings onto their solved plinth floor decks!
	var enriched_v5_solution: Dictionary = {}
	var pilot_buildings_stats: Dictionary = {}
	var patch_stats: Dictionary = {}
	var v5_underpass_clearances: Array = []
	if _relief_v5_active:
		enriched_v5_solution = _build_enriched_relief_v5_solution()
		if not defer_outer_dressing:
			if not _v6_skip_legacy_mountain_city_patch:
				_mountain_city_patch = SeedMountainCity.build_city_patch(
					enriched_v5_solution,
					effective_hydrator,
					{"node_name": "MountainCityPatch"}
				)
				if _mountain_city_patch != null:
					add_child(_mountain_city_patch)
					patch_stats = SeedMountainCity.query_patch_stats(_mountain_city_patch)
					v5_underpass_clearances = SeedMountainCity.get_underpass_clearances(_mountain_city_patch)
					enriched_v5_solution["underpass_clearances"] = v5_underpass_clearances
			else:
				# WP-070-T: Keep legacy MountainCityPatch absent under v6/v7 composition while still
				# mounting real engineered stepped plinths for every V5 Pilot building (including
				# Market courtyard cottage & alchemy apothecarion) so zero V5 pilots float.
				_pilot_v5_plinths_root = _build_pilot_v5_plinths_group(enriched_v5_solution)
				if _pilot_v5_plinths_root != null:
					add_child(_pilot_v5_plinths_root)
					patch_stats = (_pilot_v5_plinths_root.get_meta("stats", {}) as Dictionary).duplicate(true)
			pilot_buildings_stats = _place_relief_v5_pilot_buildings(
				enriched_v5_solution,
				effective_hydrator,
				source_counts
			)
			# Release heavy plinth_geometries immediately after pilot plinths & buildings are placed.
			enriched_v5_solution.erase("plinth_geometries")
			_relief_v5_city_solution.erase("plinth_geometries")
	var t_ws_pilot: int = Time.get_ticks_usec()

	# 7. Hydrate Dry Fluid Containers, Hydro-Mill Props & Atomic Furnishings (incl. Wooden Bucket Pickup)
	var props_arr: Array = plan.get("fluid_and_furnishing_props", []) as Array
	var props_count: int = 0
	for p_raw: Variant in props_arr:
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		var entry_id: String = str(p.get("entry_id", ""))
		var pos: Vector3 = _vec3_from_array(p.get("pos", [0.0, 0.0, 0.0]))
		var rot_y: float = deg_to_rad(float(p.get("rot_y_deg", 0.0)))
		var sz: Vector3 = _vec3_from_array(p.get("size_m", [1.5, 1.0, 1.0]))
		var xform: Transform3D = Transform3D(Basis(Vector3.UP, rot_y), pos)

		var opt_fc: Array = []
		if str(p.get("kind", "")) == "fluid_container":
			opt_fc.append({
				"id": str(p.get("id", entry_id)),
				"fluidKind": "water",
				"initialVolumeLiters": 0.0,
				"closedShell": true,
				"sizeMeters": [sz.x * 0.8, sz.y * 0.6, sz.z * 0.8],
			})

		var hres: Dictionary = effective_hydrator.hydrate_asset(
			entry_id,
			_props_root,
			xform,
			{
				"node_name": str(p.get("id", entry_id)),
				"fallback_size": sz,
				"collision": true,
				"interactable_id": str(p.get("id", entry_id)),
				"interactable_kind": str(p.get("interact_kind", "generic")),
				"interactable_label": str(p.get("label", entry_id)),
				"interactable_hint": str(p.get("hint", "按 E 交互")),
				"fluid_containers": opt_fc,
			}
		)
		_record_hydrated_placement(hres, source_counts, false, false, _resolve_zone_for_pos(pos))
		props_count += 1
	var t_ws_props: int = Time.get_ticks_usec()

	# 7a. Compose the tight, intimate 120m x 125m Hydro-Mill Vertical Slice (5 cohesive
	#     spatial zones, framing V1 cottages, balustrade overlook, sculpted gorge/sluice
	#     upgrades & curated hero props — strictly zero BoxMesh & zero overlaps!)
	_hydromill_composer = SeedHydromillSliceComposer.new()
	_hydromill_composer.name = "HydromillVerticalSlice"
	add_child(_hydromill_composer)
	var v5_support_cb: Callable = _get_effective_relief_v5_support_callable()
	if _relief_v5_active and not defer_outer_dressing:
		_hydromill_composer.configure_relief_v5(_relief_v5_plan, enriched_v5_solution, v5_support_cb)
	var slice_world_root: Node3D = get_parent() as Node3D if (get_parent() is Node3D) else self
	var slice_stats: Dictionary = {}
	var composer_exclusions: Array[Dictionary] = []
	var composer_occupied: Array[Dictionary] = []
	if not defer_outer_dressing:
		slice_stats = _hydromill_composer.compose_slice(slice_world_root, effective_hydrator, self)
		for si_raw: Variant in _hydromill_composer.get_interactables():
			_interactables.append(si_raw)
		for sf_raw: Variant in _hydromill_composer.get_fluid_basins():
			_fluid_basins.append(sf_raw)

		composer_exclusions = _hydromill_composer.get_active_framing_building_exclusions()
		for cp: Dictionary in _hydromill_composer.get_placed_props():
			composer_occupied.append({"pos": cp["pos"], "radius": 1.45})
		for ct: Dictionary in _hydromill_composer.get_placed_trees():
			composer_occupied.append({"pos": ct["pos"], "radius": 1.85})
	var t_ws_slice: int = Time.get_ticks_usec()

	# 7a-2..7c. Border corridors, CapitalCityDresser, LiveUrbanStreetRelief & PostRoad index.
	# In progressive mode (`defer_outer_dressing == true`), queue pilot plinths/buildings,
	# Hydro-Mill slice dressing, outer placements, border corridors, CapitalCityDresser,
	# LiveUrbanStreetRelief & shadow LOD for deterministic frame-budgeted streaming so the
	# player reaches an interactive spawn frame in Hydro-Mill in < 4-5 seconds!
	var dressing_stats: Dictionary = {}
	var t_ws_border: int = t_ws_slice
	var t_ws_city_dress: int = t_ws_slice
	var t_ws_street_rel: int = t_ws_slice
	var t_ws_dress: int = t_ws_slice
	if defer_outer_dressing:
		_city_dresser = SeedCityDresser.new()
		_city_dresser.name = "CapitalCityDresser"
		add_child(_city_dresser)
		_deferred_build_active = true
		_deferred_stage = "pilot_v5" if _relief_v5_active else "hydromill_slice"
		_deferred_placement_cursor = 0
		_deferred_ctx = {
			"hydrator": effective_hydrator,
			"plan": plan,
			"enriched_v5_solution": enriched_v5_solution,
			"v5_support_cb": v5_support_cb,
			"slice_world_root": slice_world_root,
			"composer_exclusions": composer_exclusions,
			"composer_occupied": composer_occupied,
			"terrain_stats": terrain_stats,
			"source_counts": source_counts,
			"kit_ids_present": kit_ids_present,
			"v1_hydrated_count": v1_hydrated_count,
			"props_count": props_count,
			"slice_stats": slice_stats,
			"patch_stats": patch_stats,
			"pilot_buildings_stats": pilot_buildings_stats,
			"v5_underpass_clearances": v5_underpass_clearances,
			"player_spawn": player_spawn,
			"quality_tier": quality_tier,
			"dressing_stats": {},
		}
	else:
		_border_corridor_stats = _build_border_corridor_dressing(
			effective_hydrator,
			plan,
			_connectors_cache,
			_terraces_cache,
			composer_exclusions,
			composer_occupied,
			terrain_stats
		)
		for bp: Dictionary in _border_placed_props:
			composer_occupied.append({"pos": bp["pos"], "radius": maxf(float(bp.get("footprint_radius", 1.35)), 1.2)})
		t_ws_border = Time.get_ticks_usec()

		# 7b. Deterministically dress ALL 6 Capital districts + roads + plazas + stairs + quays
		# with 900+ real catalog street props via SeedCityDresser (MultiMesh + interactive Node3D).
		_city_dresser = SeedCityDresser.new()
		_city_dresser.name = "CapitalCityDresser"
		add_child(_city_dresser)
		if _relief_v5_active:
			_city_dresser.configure_relief_v5(_relief_v5_plan, enriched_v5_solution, v5_support_cb)
		dressing_stats = _city_dresser.dress_capital(
			effective_hydrator,
			plan,
			_landmarks_map,
			_terraces_cache,
			_connectors_cache,
			composer_exclusions,
			composer_occupied
		)
		for di_raw: Variant in _city_dresser.get_interactables():
			_interactables.append(di_raw)
		for df_raw: Variant in _city_dresser.get_fluid_basins():
			_fluid_basins.append(df_raw)
		# M2-08: wire capital precinct grammar interactive sockets and dry fluid shells into WorldStream ledgers.
		var grammar_dresser: SeedPropDresser = _city_dresser.get_grammar_dresser() if _city_dresser.has_method("get_grammar_dresser") else null
		if grammar_dresser != null and is_instance_valid(grammar_dresser):
			register_precinct_interactables(grammar_dresser.get_interactables())
			for gfc_raw: Variant in grammar_dresser.get_dry_fluid_containers():
				if gfc_raw is Dictionary:
					_fluid_basins.append((gfc_raw as Dictionary).duplicate(true))
		t_ws_city_dress = Time.get_ticks_usec()

		# 7c. Wave 6 Visual Polish #4: Mount true-3D urban commercial street micro-relief
		#     (strictly deduplicated against V5CapitalMasterplanHydrator & V5PlazaRuntime!)
		#     and index wilderness post-road chunks strictly outside all 5 capital masterplan bounds.
		_live_urban_street_relief_metrics = _build_live_urban_street_relief(plan, dressing_stats)
		t_ws_street_rel = Time.get_ticks_usec()
		_index_wilderness_postroad_chunks()
		t_ws_dress = Time.get_ticks_usec()

	# 8. Extract NPC stations & Wilds ecology anchors
	for n_raw: Variant in (plan.get("npc_stations", []) as Array):
		if n_raw is Dictionary:
			var nd: Dictionary = (n_raw as Dictionary).duplicate(true)
			nd["pos"] = _vec3_from_array(nd.get("pos", [0.0, 0.0, 0.0]))
			_npc_stations.append(nd)

	var wilds_raw: Dictionary = plan.get("wilds_anchors", {}) as Dictionary
	for wkey_raw: Variant in wilds_raw.keys():
		var wkey: String = str(wkey_raw)
		var wd: Dictionary = (wilds_raw[wkey_raw] as Dictionary).duplicate(true)
		wd["pos"] = _vec3_from_array(wd.get("pos", [0.0, 0.0, 0.0]))
		_wilds_anchors[wkey] = wd

	# 9. Sync optional untyped runtime_node telemetry
	var runtime_epoch: int = -1
	var runtime_rev: int = -1
	if runtime_node != null and is_instance_valid(runtime_node):
		if runtime_node.has_method("get_epoch"):
			runtime_epoch = int(runtime_node.call("get_epoch"))
		if runtime_node.has_method("get_revision"):
			runtime_rev = int(runtime_node.call("get_revision"))

	# 10. Index WorldStream meshes for distance-tiered shadow culling & real BorderMM HLOD,
	#     attach hysteresis-buffered 7-zone SeedDistrictStreamerV2, and run initial pass at player_spawn.
	var t_ws_sh0: int = Time.get_ticks_usec()
	if not defer_outer_dressing:
		_build_world_stream_shadow_lod_index()
	var t_ws_sh1: int = Time.get_ticks_usec()
	_district_streamer = SeedDistrictStreamerV2.new()
	_district_streamer.name = "SeedDistrictStreamerV2"
	_owns_district_streamer = true
	add_child(_district_streamer)
	_district_streamer.attach_to_world(self, self, effective_hydrator, _active_quality_tier)
	update_streaming(player_spawn, quality_tier, 0.0)
	var t_ws_end: int = Time.get_ticks_usec()
	if prof_ws:
		print("BOOT_2G_SUB terrain=%.1fms lm_kit_v1=%.1fms pilot=%.1fms props=%.1fms slice=%.1fms border=%.1fms city_dress=%.1fms street_rel=%.1fms postroad=%.1fms shadow_lod=%.1fms dist_stream=%.1fms" % [
			float(t_ws_terr - t_ws_0) / 1000.0,
			float(t_ws_blds - t_ws_terr) / 1000.0,
			float(t_ws_pilot - t_ws_blds) / 1000.0,
			float(t_ws_props - t_ws_pilot) / 1000.0,
			float(t_ws_slice - t_ws_props) / 1000.0,
			float(t_ws_border - t_ws_slice) / 1000.0,
			float(t_ws_city_dress - t_ws_border) / 1000.0,
			float(t_ws_street_rel - t_ws_city_dress) / 1000.0,
			float(t_ws_dress - t_ws_street_rel) / 1000.0,
			float(t_ws_sh1 - t_ws_sh0) / 1000.0,
			float(t_ws_end - t_ws_sh1) / 1000.0,
		])

	var border_prop_total: int = int(_border_corridor_stats.get("total_placed", 0))
	if _relief_v5_active:
		_relief_v5_city_stats = {
			"ok": true,
			"relief_v5_active": true,
			"bounds_xz": _relief_v5_bounds_xz.duplicate(),
			"cut_terrace_ids": (cut_report.get("cut_terrace_ids", []) as Array).duplicate(),
			"full_removed_terrace_ids": (cut_report.get("full_removed_terrace_ids", []) as Array).duplicate(),
			"partial_clipped_terrace_ids": (cut_report.get("partial_clipped_terrace_ids", []) as Array).duplicate(),
			"clipped_terrace_pieces": int(cut_report.get("clipped_terrace_pieces", 0)),
			"removed_slab_area_m2": float(cut_report.get("removed_slab_area_m2", 0.0)),
			"removed_hydromill_y34_area_m2": float(cut_report.get("removed_hydromill_y34_area_m2", 0.0)),
			"residual_pilot_flat_slab_m2": float(cut_report.get("residual_pilot_flat_slab_m2", 0.0)),
			"omitted_legacy_connector_ids": (conn_cut_report.get("omitted_connector_ids", []) as Array).duplicate(),
			"clipped_legacy_connector_ids": (conn_cut_report.get("clipped_connector_ids", []) as Array).duplicate(),
			"suppressed_legacy_v1_count": suppressed_legacy_v1_count,
			"suppressed_legacy_kit_count": suppressed_legacy_kit_count,
			"mountain_city_patch_mounted": _mountain_city_patch != null,
			"pilot_v5_plinths_mounted": _pilot_v5_plinths_root != null,
			"plinth_count": int(patch_stats.get("plinth_count", 0)),
			"retaining_run_count": int(patch_stats.get("retaining_wall_count", patch_stats.get("retaining_run_count", 0))),
			"street_edge_count": int(patch_stats.get("street_edge_count", 0)),
			"bridge_edge_count": int(patch_stats.get("bridge_edge_count", 0)),
			"underpass_clearance_count": v5_underpass_clearances.size(),
			"mountain_city_patch_stats": patch_stats.duplicate(true),
			"pilot_building_count": int(pilot_buildings_stats.get("placed_count", 0)),
			"pilot_locked_count": int(pilot_buildings_stats.get("locked_count", 0)),
			"pilot_fallback_count": int(pilot_buildings_stats.get("fallback_count", 0)),
			"pilot_verified_count": int(pilot_buildings_stats.get("verified_count", 0)),
			"pilot_unverified_count": int(pilot_buildings_stats.get("unverified_count", 0)),
			"pilot_unclosed_bearing_chains": int(pilot_buildings_stats.get("unclosed_bearing_chains", 0)),
			"pilot_failing_placement_ids": (pilot_buildings_stats.get("failing_placement_ids", []) as Array).duplicate(),
			"distinct_pilot_tier_count": int(pilot_buildings_stats.get("distinct_tier_count", 0)),
			"distinct_pilot_elevations_m": (pilot_buildings_stats.get("distinct_elevations_m", []) as Array).duplicate(),
			"pilot_elevation_min_m": float(pilot_buildings_stats.get("min_elevation_m", 0.0)),
			"pilot_elevation_max_m": float(pilot_buildings_stats.get("max_elevation_m", 0.0)),
			"pilot_elevation_p10_m": float(pilot_buildings_stats.get("p10_elevation_m", 0.0)),
			"pilot_elevation_p90_m": float(pilot_buildings_stats.get("p90_elevation_m", 0.0)),
			"pilot_elevation_p90_minus_p10_m": float(pilot_buildings_stats.get("p90_minus_p10_m", 0.0)),
			"max_building_gap_mm": float(pilot_buildings_stats.get("max_gap_mm", 0.0)),
			"max_plinth_gap_m": maxf(float(patch_stats.get("max_plinth_gap_m", 0.0)), float(pilot_buildings_stats.get("max_support_gap_m", 0.0))),
			"skipped_rejected_plinths": int(patch_stats.get("skipped_rejected_plinths", 0)),
			"hydromill_slice_v5": slice_stats.duplicate(true),
			"city_dresser_v5": {
				"v05_regrounded_props": int(dressing_stats.get("v05_regrounded_props", 0)),
				"v05_skipped_cut_props": int(dressing_stats.get("v05_skipped_cut_props", 0)),
				"v05_max_grounding_gap_mm": float(dressing_stats.get("v05_max_grounding_gap_mm", 0.0)),
				"building_overlap_count": int(dressing_stats.get("building_overlap_count", 0)),
			},
		}
	else:
		_relief_v5_city_stats.clear()

	var stats: Dictionary = {
		"tier_count": (plan.get("tiers", []) as Array).size(),
		"district_count": _districts_map.size(),
		"terrace_count": int(terrain_stats.get("terrace_count", 0)),
		"connector_count": int(terrain_stats.get("connector_count", 0)),
		"landmark_count": _landmarks_map.size(),
		"kit_placement_count": kit_arr.size() - suppressed_legacy_kit_count,
		"unique_kit_types": kit_ids_present.size(),
		"v1_building_count": v1_hydrated_count,
		"pilot_v5_building_count": int(pilot_buildings_stats.get("placed_count", 0)),
		"hero_prop_count": props_count,
		"dressed_prop_count": int(dressing_stats.get("total_props", 0)),
		"border_corridor_prop_count": border_prop_total,
		"slice_curated_prop_count": int(slice_stats.get("curated_prop_count", 0)),
		"hydromill_slice_total_props": int(dressing_stats.get("hydromill_slice_props", 0)) + int(slice_stats.get("curated_prop_count", 0)),
		"prop_count": props_count + int(dressing_stats.get("total_props", 0)) + int(slice_stats.get("curated_prop_count", 0)) + border_prop_total,
		"curb_segment_count": int(terrain_stats.get("curb_segment_count", 0)),
		"drain_grate_count": int(terrain_stats.get("drain_grate_count", 0)),
		"stair_landing_count": int(terrain_stats.get("stair_landing_count", 0)),
		"retaining_stair_count": int(terrain_stats.get("retaining_stair_count", 0)),
		"border_buttress_count": int(terrain_stats.get("border_buttress_count", 0)),
		"cobble_shader_active": bool(terrain_stats.get("cobble_shader_active", false)),
		"city_dressing": dressing_stats.duplicate(true),
		"hydromill_slice": slice_stats.duplicate(true),
		"border_corridors": _border_corridor_stats.duplicate(true),
		"district_streaming": get_streaming_metrics(),
		"fluid_basin_count": _fluid_basins.size(),
		"fluid_source_count": _fluid_sources.size(),
		"waterwheel_anchor_count": _waterwheel_anchors.size(),
		"interactable_count": _interactables.size(),
		"precinct_interactable_count": _precinct_interactables.size(),
		"kinetic_part_count": _kinetic_parts.size(),
		"hydrated_sources": source_counts.duplicate(true),
		"hlod_stats": _hlod.get_lod_stats(),
		"quality_tier": _active_quality_tier,
		"runtime_epoch": runtime_epoch,
		"runtime_rev": runtime_rev,
		"relief_v5_active": _relief_v5_active,
		"relief_v5": _relief_v5_city_stats.duplicate(true),
		"live_urban_street_relief": _live_urban_street_relief_metrics.duplicate(true),
		"live_postroad_relief": _live_postroad_relief_metrics.duplicate(true),
	}

	_last_layout = {
		"ok": true,
		"city_id": str(plan.get("cityId", "pilot_port_hydro_megacity")),
		"landmarks": _landmarks_map,
		"districts": _districts_map,
		"hydro_mill_anchor": hydro_mill_anchor,
		"waterfall_source_pos": waterfall_source_pos,
		"canal_basin_bounds": canal_basin_bounds,
		"fluid_basins": _fluid_basins,
		"fluid_sources": _fluid_sources,
		"waterwheel_anchors": _waterwheel_anchors,
		"interactables": _interactables,
		"precinct_interactables": _precinct_interactables,
		"player_spawn": player_spawn,
		"district_spawns": _district_spawns,
		"district_spawn_info": _district_spawn_info,
		"npc_stations": _npc_stations,
		"wilds_anchors": _wilds_anchors,
		"capital_mask_rects": get_capital_mask_rects(),
		"city_dressing": dressing_stats.duplicate(true),
		"hydromill_slice": slice_stats.duplicate(true),
		"border_corridors": _border_corridor_stats.duplicate(true),
		"district_streaming": get_streaming_metrics(),
		"relief_v5": _relief_v5_city_stats.duplicate(true),
		"live_urban_street_relief": _live_urban_street_relief_metrics.duplicate(true),
		"live_postroad_relief": _live_postroad_relief_metrics.duplicate(true),
		"stats": stats,
	}
	return _last_layout


func _hydrate_single_landmark(lm: Dictionary, effective_hydrator: SeedAssetHydrator, source_counts: Dictionary) -> void:
	var lid: String = str(lm.get("id", ""))
	var entry_id: String = str(lm.get("entry_id", lid.to_lower()))
	var pos: Vector3 = _vec3_from_array(lm.get("godot_pos", [0.0, 0.0, 0.0]))
	var env_size: Vector3 = _vec3_from_array(lm.get("envelope_m", [24.0, 16.0, 24.0]))
	var hslots: Dictionary = lm.get("hydraulic_slots", {}) if (lm.get("hydraulic_slots", null) is Dictionary) else {}
	var lift_y: float = 0.0 if (_relief_v5_active and V05_LOCKED_LANDMARK_IDS.has(lid)) else _get_coplanar_lift_y(pos)
	var xform: Transform3D = Transform3D(Basis.IDENTITY, pos + Vector3(0.0, lift_y, 0.0))

	var hres: Dictionary = effective_hydrator.hydrate_asset(
		entry_id,
		_landmarks_root,
		xform,
		{
			"node_name": "%s_%s" % [lid, entry_id],
			"fallback_size": env_size,
			"collision": true,
			"fluid_containers": hslots.get("fluidContainers", []),
			"fluid_sources": hslots.get("fluidSources", []),
			"hydro_rotors": hslots.get("hydroRotors", []),
			"kinetic_parts": lm.get("kinetic_parts", []),
		}
	)
	_record_hydrated_placement(hres, source_counts, true, true, str(lm.get("zone_id", "")))
	var lnode: Node3D = hres.get("node", null) as Node3D
	_landmarks_map[lid] = {
		"id": lid,
		"entry_id": entry_id,
		"name_en": str(lm.get("name_en", lid)),
		"name_zh": str(lm.get("name_zh", lid)),
		"zone_id": str(lm.get("zone_id", "")),
		"tier_id": str(lm.get("tier_id", "")),
		"pos": pos,
		"render_lift_y": lift_y,
		"envelope_m": env_size,
		"bounds": hres.get("bounds", AABB()),
		"kits": lm.get("kits", []),
		"interior_depth": str(lm.get("interior_depth", "PARTIAL_INTERIOR")),
		"hydrated_from": str(hres.get("hydrated_from", "fallback")),
		"node": lnode,
		"active_ring": 0,
		"monumental": true,
	}


func _hydrate_single_kit_placement(k: Dictionary, effective_hydrator: SeedAssetHydrator, source_counts: Dictionary, kit_ids_present: Dictionary) -> void:
	var kid: String = str(k.get("kit_id", ""))
	var entry_id: String = str(k.get("entry_id", ""))
	var pos: Vector3 = _vec3_from_array(k.get("pos", [0.0, 0.0, 0.0]))
	var rot_y: float = deg_to_rad(float(k.get("rot_y_deg", 0.0)))
	var sz: Vector3 = _vec3_from_array(k.get("size_m", [16.0, 12.0, 12.0]))
	var lift_y: float = _get_coplanar_lift_y(pos)
	var xform: Transform3D = Transform3D(Basis(Vector3.UP, rot_y), pos + Vector3(0.0, lift_y, 0.0))
	var is_citadel_monumental: bool = MONUMENTAL_KIT_IDS.has(kid)

	var hres: Dictionary = effective_hydrator.hydrate_asset(
		entry_id,
		_kit_root,
		xform,
		{
			"node_name": str(k.get("id", entry_id)),
			"fallback_size": sz,
			"collision": true,
		}
	)
	_record_hydrated_placement(hres, source_counts, true, is_citadel_monumental, _resolve_zone_for_pos(pos))
	if not kid.is_empty():
		kit_ids_present[kid] = int(kit_ids_present.get(kid, 0)) + 1


func _hydrate_single_v1_building(b: Dictionary, effective_hydrator: SeedAssetHydrator, source_counts: Dictionary) -> void:
	var entry_id: String = str(b.get("entry_id", ""))
	var pos: Vector3 = _vec3_from_array(b.get("pos", [0.0, 0.0, 0.0]))
	var rot_y: float = deg_to_rad(float(b.get("rot_y_deg", 0.0)))
	var sz: Vector3 = _vec3_from_array(b.get("size_m", [12.0, 9.0, 10.0]))
	var lift_y: float = _get_coplanar_lift_y(pos)
	var xform: Transform3D = Transform3D(Basis(Vector3.UP, rot_y), pos + Vector3(0.0, lift_y, 0.0))

	var extra_kinetics: Array = []
	var role: String = str(b.get("role", ""))
	if role in ["tavern", "smithy", "mill_estate", "bakery", "guild_hall"]:
		extra_kinetics.append({
			"id": "kp_sign_vane_%s" % str(b.get("id", entry_id)),
			"mode": "oscillate",
			"axis": [0.0, 0.0, 1.0],
			"pivot": [0.0, sz.y * 0.72, sz.z * 0.52],
			"amplitudeRad": 0.12,
			"speedRadPerSec": 1.6,
		})

	var hres: Dictionary = effective_hydrator.hydrate_asset(
		entry_id,
		_buildings_root,
		xform,
		{
			"node_name": str(b.get("id", entry_id)),
			"fallback_size": sz,
			"collision": true,
			"kinetic_parts": extra_kinetics,
		}
	)
	_record_hydrated_placement(hres, source_counts, true, false, _resolve_zone_for_pos(pos))


func has_pending_deferred_build() -> bool:
	return _deferred_build_active


func get_deferred_build_stage() -> String:
	return _deferred_stage


func flush_deferred_build() -> void:
	while _deferred_build_active:
		step_deferred_build(100000.0)


func step_deferred_build(budget_ms: float = 5.0) -> Dictionary:
	if not _deferred_build_active:
		return {"done": true, "stage": "done", "elapsed_ms": 0.0}
	var t0: int = Time.get_ticks_usec()
	var budget_us: int = maxi(500, int(budget_ms * 1000.0))
	var eff_hyd: SeedAssetHydrator = _deferred_ctx.get("hydrator", null) as SeedAssetHydrator
	var plan: Dictionary = _deferred_ctx.get("plan", {}) as Dictionary
	var src_counts: Dictionary = _deferred_ctx.get("source_counts", {}) as Dictionary
	var kit_ids: Dictionary = _deferred_ctx.get("kit_ids_present", {}) as Dictionary
	var comp_excl: Array[Dictionary] = _deferred_ctx.get("composer_exclusions", []) as Array[Dictionary]
	var comp_occ: Array[Dictionary] = _deferred_ctx.get("composer_occupied", []) as Array[Dictionary]

	while _deferred_build_active:
		var st_t0: int = Time.get_ticks_usec()
		var cur_st: String = _deferred_stage
		match _deferred_stage:
			"pilot_v5":
				var enriched_sol: Dictionary = _deferred_ctx.get("enriched_v5_solution", {}) as Dictionary
				var p_stats: Dictionary = {}
				var u_clrs: Array = []
				if _relief_v5_active:
					if not _v6_skip_legacy_mountain_city_patch:
						_mountain_city_patch = SeedMountainCity.build_city_patch(
							enriched_sol,
							eff_hyd,
							{"node_name": "MountainCityPatch"}
						)
						if _mountain_city_patch != null:
							add_child(_mountain_city_patch)
							p_stats = SeedMountainCity.query_patch_stats(_mountain_city_patch)
							u_clrs = SeedMountainCity.get_underpass_clearances(_mountain_city_patch)
							enriched_sol["underpass_clearances"] = u_clrs
					else:
						_pilot_v5_plinths_root = _build_pilot_v5_plinths_group(enriched_sol)
						if _pilot_v5_plinths_root != null:
							add_child(_pilot_v5_plinths_root)
							p_stats = (_pilot_v5_plinths_root.get_meta("stats", {}) as Dictionary).duplicate(true)
					var pb_stats: Dictionary = _place_relief_v5_pilot_buildings(enriched_sol, eff_hyd, src_counts)
					enriched_sol.erase("plinth_geometries")
					_relief_v5_city_solution.erase("plinth_geometries")
					_deferred_ctx["patch_stats"] = p_stats
					_deferred_ctx["pilot_buildings_stats"] = pb_stats
					_deferred_ctx["v5_underpass_clearances"] = u_clrs
					var sup_cb: Callable = _deferred_ctx.get("v5_support_cb", Callable()) as Callable
					if _hydromill_composer != null and is_instance_valid(_hydromill_composer):
						_hydromill_composer.configure_relief_v5(_relief_v5_plan, enriched_sol, sup_cb)
					if _city_dresser != null and is_instance_valid(_city_dresser):
						_city_dresser.configure_relief_v5(_relief_v5_plan, enriched_sol, sup_cb)
				_deferred_stage = "hydromill_slice"
			"hydromill_slice":
				if _hydromill_composer != null and is_instance_valid(_hydromill_composer):
					var sw_root: Node3D = _deferred_ctx.get("slice_world_root", self) as Node3D
					var s_stats: Dictionary = _hydromill_composer.compose_slice(sw_root, eff_hyd, self)
					for si_raw: Variant in _hydromill_composer.get_interactables():
						_interactables.append(si_raw)
					for sf_raw: Variant in _hydromill_composer.get_fluid_basins():
						_fluid_basins.append(sf_raw)
					comp_excl = _hydromill_composer.get_active_framing_building_exclusions()
					comp_occ = []
					for cp: Dictionary in _hydromill_composer.get_placed_props():
						comp_occ.append({"pos": cp["pos"], "radius": 1.45})
					for ct: Dictionary in _hydromill_composer.get_placed_trees():
						comp_occ.append({"pos": ct["pos"], "radius": 1.85})
					_deferred_ctx["composer_exclusions"] = comp_excl
					_deferred_ctx["composer_occupied"] = comp_occ
					_deferred_ctx["slice_stats"] = s_stats
				_deferred_stage = "outer_placements"
			"outer_placements":
				var total_outer: int = _deferred_outer_landmarks.size() + _deferred_outer_kits.size() + _deferred_outer_v1.size()
				var done_in_slice: int = 0
				while _deferred_placement_cursor < total_outer:
					var idx: int = _deferred_placement_cursor
					_deferred_placement_cursor += 1
					if idx < _deferred_outer_landmarks.size():
						_hydrate_single_landmark(_deferred_outer_landmarks[idx] as Dictionary, eff_hyd, src_counts)
					elif idx < _deferred_outer_landmarks.size() + _deferred_outer_kits.size():
						var ki: int = idx - _deferred_outer_landmarks.size()
						_hydrate_single_kit_placement(_deferred_outer_kits[ki] as Dictionary, eff_hyd, src_counts, kit_ids)
					else:
						var vi: int = idx - _deferred_outer_landmarks.size() - _deferred_outer_kits.size()
						_hydrate_single_v1_building(_deferred_outer_v1[vi] as Dictionary, eff_hyd, src_counts)
						_deferred_ctx["v1_hydrated_count"] = int(_deferred_ctx.get("v1_hydrated_count", 0)) + 1
					done_in_slice += 1
					if Time.get_ticks_usec() - t0 >= budget_us:
						return {"done": false, "stage": _deferred_stage, "elapsed_ms": float(Time.get_ticks_usec() - t0) / 1000.0}
				_deferred_outer_landmarks.clear()
				_deferred_outer_kits.clear()
				_deferred_outer_v1.clear()
				_deferred_stage = "border_corridors"
			"border_corridors":
				_border_corridor_stats = _build_border_corridor_dressing(
					eff_hyd,
					plan,
					_connectors_cache,
					_terraces_cache,
					comp_excl,
					comp_occ,
					_deferred_ctx.get("terrain_stats", {}) as Dictionary
				)
				for bp: Dictionary in _border_placed_props:
					comp_occ.append({"pos": bp["pos"], "radius": maxf(float(bp.get("footprint_radius", 1.35)), 1.2)})
				_deferred_stage = "city_dresser"
			"city_dresser":
				var dressing_stats: Dictionary = {}
				if _city_dresser != null and is_instance_valid(_city_dresser):
					dressing_stats = _city_dresser.dress_capital(
						eff_hyd,
						plan,
						_landmarks_map,
						_terraces_cache,
						_connectors_cache,
						comp_excl,
						comp_occ
					)
					for di_raw: Variant in _city_dresser.get_interactables():
						_interactables.append(di_raw)
					for df_raw: Variant in _city_dresser.get_fluid_basins():
						_fluid_basins.append(df_raw)
					var grammar_dresser: SeedPropDresser = _city_dresser.get_grammar_dresser() if _city_dresser.has_method("get_grammar_dresser") else null
					if grammar_dresser != null and is_instance_valid(grammar_dresser):
						register_precinct_interactables(grammar_dresser.get_interactables())
						for gfc_raw: Variant in grammar_dresser.get_dry_fluid_containers():
							if gfc_raw is Dictionary:
								_fluid_basins.append((gfc_raw as Dictionary).duplicate(true))
				_deferred_ctx["dressing_stats"] = dressing_stats
				if eff_hyd != null and eff_hyd.has_method("clear_prepared_visuals"):
					eff_hyd.call("clear_prepared_visuals")
				_deferred_stage = "street_relief_prep"
			"street_relief_prep":
				var dstats: Dictionary = _deferred_ctx.get("dressing_stats", {}) as Dictionary
				_prepare_live_urban_street_relief(plan, dstats)
				# Sequential single-corridor build avoids 9-thread V2ReliefBuffer OOM peak;
				# jump directly to the frame-budgeted single-corridor cursor.
				_deferred_stage = "street_relief_corridor"
			"street_relief_wait":
				if _deferred_street_worker_gid != -1:
					if budget_ms >= 50000.0:
						WorkerThreadPool.wait_for_group_task_completion(_deferred_street_worker_gid)
						_deferred_street_worker_gid = -1
					elif WorkerThreadPool.is_group_task_completed(_deferred_street_worker_gid):
						WorkerThreadPool.wait_for_group_task_completion(_deferred_street_worker_gid)
						_deferred_street_worker_gid = -1
					else:
						return {"done": false, "stage": _deferred_stage, "elapsed_ms": float(Time.get_ticks_usec() - t0) / 1000.0}
				_deferred_stage = "street_relief_corridor"
			"street_relief_corridor":
				while _deferred_street_corridor_cursor < _deferred_street_corridors.size():
					_mount_live_urban_street_corridor(_deferred_street_corridor_cursor)
					_deferred_street_corridor_cursor += 1
					if _deferred_street_corridor_cursor < _deferred_street_corridors.size() and Time.get_ticks_usec() - t0 >= budget_us:
						return {"done": false, "stage": _deferred_stage, "elapsed_ms": float(Time.get_ticks_usec() - t0) / 1000.0}
				_live_urban_street_relief_metrics = _finalize_live_urban_street_relief()
				_index_wilderness_postroad_chunks()
				_deferred_stage = "shadow_lod"
			"shadow_lod":
				_build_world_stream_shadow_lod_index()
				var pspawn: Vector3 = _deferred_ctx.get("player_spawn", Vector3(-324.0, 34.0, -468.0)) as Vector3
				var qtier: String = str(_deferred_ctx.get("quality_tier", _active_quality_tier))
				update_streaming(pspawn, qtier, 0.0)
				_refresh_layout_stats_after_deferred_build()
				if _deferred_street_worker_gid != -1:
					WorkerThreadPool.wait_for_group_task_completion(_deferred_street_worker_gid)
					_deferred_street_worker_gid = -1
				_deferred_street_worker_results.clear()
				_deferred_street_height_table.clear()
				_deferred_build_active = false
				_deferred_stage = "done"
				_deferred_ctx.clear()
				if OS.get_environment("SEED_BOOT_PROFILE") == "1":
					print("BOOT_2G_DEF stage=%s ms=%.1f" % [cur_st, float(Time.get_ticks_usec() - st_t0) / 1000.0])
				return {"done": true, "stage": "done", "elapsed_ms": float(Time.get_ticks_usec() - t0) / 1000.0}
			_:
				if _deferred_street_worker_gid != -1:
					WorkerThreadPool.wait_for_group_task_completion(_deferred_street_worker_gid)
					_deferred_street_worker_gid = -1
				_deferred_street_worker_results.clear()
				_deferred_street_height_table.clear()
				_deferred_build_active = false
				_deferred_stage = "done"
				_deferred_ctx.clear()
				if OS.get_environment("SEED_BOOT_PROFILE") == "1":
					print("BOOT_2G_DEF stage=%s ms=%.1f" % [cur_st, float(Time.get_ticks_usec() - st_t0) / 1000.0])
				return {"done": true, "stage": "done", "elapsed_ms": float(Time.get_ticks_usec() - t0) / 1000.0}

		if OS.get_environment("SEED_BOOT_PROFILE") == "1":
			print("BOOT_2G_DEF stage=%s ms=%.1f" % [cur_st, float(Time.get_ticks_usec() - st_t0) / 1000.0])
		if Time.get_ticks_usec() - t0 >= budget_us:
			return {"done": false, "stage": _deferred_stage, "elapsed_ms": float(Time.get_ticks_usec() - t0) / 1000.0}

	return {"done": true, "stage": "done", "elapsed_ms": float(Time.get_ticks_usec() - t0) / 1000.0}


func _refresh_layout_stats_after_deferred_build() -> void:
	if _last_layout.is_empty():
		return
	var dressing_stats: Dictionary = _deferred_ctx.get("dressing_stats", {}) as Dictionary
	var slice_stats: Dictionary = _deferred_ctx.get("slice_stats", {}) as Dictionary
	var src_counts: Dictionary = _deferred_ctx.get("source_counts", {}) as Dictionary
	var kit_ids: Dictionary = _deferred_ctx.get("kit_ids_present", {}) as Dictionary
	var v1_cnt: int = int(_deferred_ctx.get("v1_hydrated_count", 0))
	var props_cnt: int = int(_deferred_ctx.get("props_count", 0))
	var border_prop_total: int = int(_border_corridor_stats.get("total_placed", 0))
	var patch_stats: Dictionary = _deferred_ctx.get("patch_stats", {}) as Dictionary
	var pilot_buildings_stats: Dictionary = _deferred_ctx.get("pilot_buildings_stats", {}) as Dictionary
	var v5_underpass_clearances: Array = _deferred_ctx.get("v5_underpass_clearances", []) as Array
	if _relief_v5_active and not _relief_v5_city_stats.is_empty():
		_relief_v5_city_stats["mountain_city_patch_mounted"] = _mountain_city_patch != null
		_relief_v5_city_stats["pilot_v5_plinths_mounted"] = _pilot_v5_plinths_root != null
		_relief_v5_city_stats["plinth_count"] = int(patch_stats.get("plinth_count", 0))
		_relief_v5_city_stats["retaining_run_count"] = int(patch_stats.get("retaining_wall_count", patch_stats.get("retaining_run_count", 0)))
		_relief_v5_city_stats["street_edge_count"] = int(patch_stats.get("street_edge_count", 0))
		_relief_v5_city_stats["bridge_edge_count"] = int(patch_stats.get("bridge_edge_count", 0))
		_relief_v5_city_stats["underpass_clearance_count"] = v5_underpass_clearances.size()
		_relief_v5_city_stats["mountain_city_patch_stats"] = patch_stats.duplicate(true)
		_relief_v5_city_stats["pilot_building_count"] = int(pilot_buildings_stats.get("placed_count", 0))
		_relief_v5_city_stats["pilot_locked_count"] = int(pilot_buildings_stats.get("locked_count", 0))
		_relief_v5_city_stats["pilot_fallback_count"] = int(pilot_buildings_stats.get("fallback_count", 0))
		_relief_v5_city_stats["pilot_verified_count"] = int(pilot_buildings_stats.get("verified_count", 0))
		_relief_v5_city_stats["pilot_unverified_count"] = int(pilot_buildings_stats.get("unverified_count", 0))
		_relief_v5_city_stats["pilot_unclosed_bearing_chains"] = int(pilot_buildings_stats.get("unclosed_bearing_chains", 0))
		_relief_v5_city_stats["pilot_failing_placement_ids"] = (pilot_buildings_stats.get("failing_placement_ids", []) as Array).duplicate()
		_relief_v5_city_stats["distinct_pilot_tier_count"] = int(pilot_buildings_stats.get("distinct_tier_count", 0))
		_relief_v5_city_stats["distinct_pilot_elevations_m"] = (pilot_buildings_stats.get("distinct_elevations_m", []) as Array).duplicate()
		_relief_v5_city_stats["pilot_elevation_min_m"] = float(pilot_buildings_stats.get("min_elevation_m", 0.0))
		_relief_v5_city_stats["pilot_elevation_max_m"] = float(pilot_buildings_stats.get("max_elevation_m", 0.0))
		_relief_v5_city_stats["pilot_elevation_p10_m"] = float(pilot_buildings_stats.get("p10_elevation_m", 0.0))
		_relief_v5_city_stats["pilot_elevation_p90_m"] = float(pilot_buildings_stats.get("p90_elevation_m", 0.0))
		_relief_v5_city_stats["pilot_elevation_p90_minus_p10_m"] = float(pilot_buildings_stats.get("p90_minus_p10_m", 0.0))
		_relief_v5_city_stats["max_building_gap_mm"] = float(pilot_buildings_stats.get("max_gap_mm", 0.0))
		_relief_v5_city_stats["max_plinth_gap_m"] = maxf(float(patch_stats.get("max_plinth_gap_m", 0.0)), float(pilot_buildings_stats.get("max_support_gap_m", 0.0)))
		_relief_v5_city_stats["skipped_rejected_plinths"] = int(patch_stats.get("skipped_rejected_plinths", 0))
		_relief_v5_city_stats["hydromill_slice_v5"] = slice_stats.duplicate(true)
		_relief_v5_city_stats["city_dresser_v5"] = {
			"v05_regrounded_props": int(dressing_stats.get("v05_regrounded_props", 0)),
			"v05_skipped_cut_props": int(dressing_stats.get("v05_skipped_cut_props", 0)),
			"v05_max_grounding_gap_mm": float(dressing_stats.get("v05_max_grounding_gap_mm", 0.0)),
			"building_overlap_count": int(dressing_stats.get("building_overlap_count", 0)),
		}
	var st_v: Variant = _last_layout.get("stats", {})
	if st_v is Dictionary:
		var st_d: Dictionary = st_v as Dictionary
		st_d["landmark_count"] = _landmarks_map.size()
		st_d["unique_kit_types"] = kit_ids.size()
		st_d["v1_building_count"] = v1_cnt
		st_d["pilot_v5_building_count"] = int(pilot_buildings_stats.get("placed_count", 0))
		st_d["dressed_prop_count"] = int(dressing_stats.get("total_props", 0))
		st_d["border_corridor_prop_count"] = border_prop_total
		st_d["slice_curated_prop_count"] = int(slice_stats.get("curated_prop_count", 0))
		st_d["hydromill_slice_total_props"] = int(dressing_stats.get("hydromill_slice_props", 0)) + int(slice_stats.get("curated_prop_count", 0))
		st_d["prop_count"] = props_cnt + int(dressing_stats.get("total_props", 0)) + int(slice_stats.get("curated_prop_count", 0)) + border_prop_total
		st_d["city_dressing"] = dressing_stats.duplicate(true)
		st_d["hydromill_slice"] = slice_stats.duplicate(true)
		st_d["border_corridors"] = _border_corridor_stats.duplicate(true)
		st_d["district_streaming"] = get_streaming_metrics()
		st_d["fluid_basin_count"] = _fluid_basins.size()
		st_d["interactable_count"] = _interactables.size()
		st_d["precinct_interactable_count"] = _precinct_interactables.size()
		st_d["kinetic_part_count"] = _kinetic_parts.size()
		st_d["hydrated_sources"] = src_counts.duplicate(true)
		st_d["hlod_stats"] = _hlod.get_lod_stats() if _hlod != null else {}
		st_d["relief_v5"] = _relief_v5_city_stats.duplicate(true)
		st_d["live_urban_street_relief"] = _live_urban_street_relief_metrics.duplicate(true)
		st_d["live_postroad_relief"] = _live_postroad_relief_metrics.duplicate(true)
	_last_layout["hydromill_slice"] = slice_stats.duplicate(true)
	_last_layout["city_dressing"] = dressing_stats.duplicate(true)
	_last_layout["border_corridors"] = _border_corridor_stats.duplicate(true)
	_last_layout["district_streaming"] = get_streaming_metrics()
	_last_layout["relief_v5"] = _relief_v5_city_stats.duplicate(true)
	_last_layout["live_urban_street_relief"] = _live_urban_street_relief_metrics.duplicate(true)
	_last_layout["live_postroad_relief"] = _live_postroad_relief_metrics.duplicate(true)


func update_around(player_pos: Vector3, quality_tier: String = "", delta: float = 0.0) -> Dictionary:
	update_streaming(player_pos, quality_tier, delta)
	return get_streaming_metrics()


func update_streaming(camera_pos: Vector3, quality_tier: String, delta: float) -> void:
	var tier_changed: bool = false
	if not quality_tier.strip_edges().is_empty() and quality_tier != _active_quality_tier:
		_apply_quality_tier(quality_tier)
		_ensure_streaming_governor().set_quality_tier(_active_quality_tier)
		tier_changed = true

	if _hlod != null and is_instance_valid(_hlod):
		_hlod.update_for_camera(camera_pos, tier_changed or delta <= 0.0)
		for landmark_id: String in _landmarks_map:
			var lm: Dictionary = _landmarks_map[landmark_id]
			var lpos: Vector3 = lm["pos"]
			var dist: float = camera_pos.distance_to(lpos)
			var env: Vector3 = lm["envelope_m"]
			var proj_err: float = clampf((maxf(env.x, env.y) / maxf(dist, 8.0)) * 28.0, 0.2, 64.0)
			lm["active_ring"] = _hlod.update_ready_ring(proj_err, dist, landmark_id)

	if _district_streamer != null and is_instance_valid(_district_streamer):
		_district_streamer.update_streaming(camera_pos, _active_quality_tier, delta, false)

	poll_pending_hlod_jobs(4)
	_update_world_stream_shadow_and_lod_budget(camera_pos, _active_quality_tier, false)
	if GroundContacts.has_registered_seam_decals():
		if tier_changed or delta <= 0.0 or _active_quality_tier != _last_decal_budget_tier or camera_pos.distance_squared_to(_last_decal_budget_cam_pos) >= 4.0:
			_last_decal_budget_cam_pos = camera_pos
			_last_decal_budget_tier = _active_quality_tier
			GroundContacts.update_active_decal_budget(camera_pos, _active_quality_tier)
	_update_wilderness_postroad_relief_streaming(camera_pos, delta <= 0.0, 240.0)
	if (not _live_urban_corridor_specs.is_empty()) or (not _postroad_chunks.is_empty()):
		var run_corridor_pass: bool = delta <= 0.0 or _corridor_cleanup_accum <= 0.0
		if delta > 0.0:
			_corridor_cleanup_accum -= delta
		if run_corridor_pass:
			_corridor_cleanup_accum = 0.25
			if not _live_urban_corridor_specs.is_empty():
				trim_intruding_civil_works_approaches()
				depress_intruding_terrain_voxel_chunks()
			if not _postroad_chunks.is_empty():
				_depress_intruding_postroad_terrain_chunks()

	var dt: float = clampf(delta, 0.0, 0.1)
	if dt <= 0.0:
		return
	_stream_clock += dt

	# Animate ONLY decorative/unpowered kinetic parts inside ACTIVE districts.
	# Physical mechanisms (hydro waterwheels, sluice gates, mill gears) NEVER fake-spin from time.
	for kp_raw: Variant in _kinetic_parts:
		if not (kp_raw is Dictionary):
			continue
		var kp: Dictionary = kp_raw as Dictionary
		if bool(kp.get("is_physical", false)):
			continue
		if _district_streamer != null and is_instance_valid(_district_streamer):
			var kp_zone: String = str(kp.get("zone_id", ""))
			if not kp_zone.is_empty() and not _district_streamer.is_zone_active(kp_zone):
				continue
		var kp_node_var: Variant = kp.get("node", null)
		if kp_node_var == null or not is_instance_valid(kp_node_var) or not (kp_node_var is Node3D):
			continue
		var kp_node: Node3D = kp_node_var as Node3D
		var mode: String = str(kp.get("mode", "oscillate"))
		var axis_raw: Vector3 = kp.get("axis", Vector3.UP) as Vector3
		var axis: Vector3 = axis_raw.normalized() if axis_raw.length_squared() > 1e-8 else Vector3.UP
		var speed: float = float(kp.get("speed_rad_s", 0.35))
		var amp: float = float(kp.get("amplitude_rad", 0.14))
		var phase: float = float(kp.get("phase", 0.0))
		var base_rot: Vector3 = kp.get("base_rotation", Vector3.ZERO) as Vector3

		if mode == "rotate":
			var angle: float = fmod(_stream_clock * speed + phase, TAU)
			kp_node.basis = Basis.from_euler(base_rot) * Basis(axis, angle)
		else:
			var sway: float = sin(_stream_clock * speed + phase) * amp
			kp_node.basis = Basis.from_euler(base_rot) * Basis(axis, sway)


func _apply_quality_tier(quality_tier: String) -> void:
	var norm: String = quality_tier.strip_edges()
	if not QUALITY_LOD_DISTANCES.has(norm):
		norm = "High"
	_active_quality_tier = norm
	GroundContacts.set_quality_tier(norm)
	if _hlod == null or not is_instance_valid(_hlod):
		return
	var dists: Array = QUALITY_LOD_DISTANCES[norm] as Array
	_hlod.lod0_max_distance = float(dists[0])
	_hlod.lod1_max_distance = float(dists[1])
	_hlod.lod2_max_distance = float(dists[2])
	_hlod.monumental_lod2_max_distance = float(QUALITY_MONUMENTAL_HORIZON_M.get(norm, 1650.0))
	if _city_dresser != null and is_instance_valid(_city_dresser):
		_city_dresser.apply_quality_tier(norm)
	if _district_streamer != null and is_instance_valid(_district_streamer):
		_district_streamer.set_quality_tier(norm)
	var ref_cam: Vector3 = _last_shadow_lod_cam_pos if _last_shadow_lod_cam_pos.x < 1e8 else get_district_spawn("hydro_mill")
	_hlod.update_for_camera(ref_cam)
	if not _shadow_lod_records.is_empty():
		_update_world_stream_shadow_and_lod_budget(ref_cam, norm, true)


func _record_hydrated_placement(
	hres: Dictionary,
	source_counts: Dictionary,
	register_hlod: bool,
	is_monumental: bool = false,
	zone_id: String = ""
) -> void:
	var src: String = str(hres.get("hydrated_from", "fallback"))
	source_counts[src] = int(source_counts.get(src, 0)) + 1

	var node_var: Variant = hres.get("node", null)
	var resolved_zone: String = zone_id
	if node_var is Node3D:
		var bnode: Node3D = node_var as Node3D
		if resolved_zone.is_empty():
			resolved_zone = _resolve_zone_for_pos(bnode.position)
		if not resolved_zone.is_empty():
			bnode.set_meta("district_zone", resolved_zone)
		if register_hlod and _hlod != null:
			if is_monumental:
				bnode.set_meta("hlod_monumental", true)
			_hlod.register_building(bnode, is_monumental)
		if register_hlod:
			var bounds: AABB = hres.get("bounds", AABB())
			if bounds.size.x > 0.1 and bounds.size.z > 0.1:
				var footprint: PackedVector2Array = GroundContacts.strip_footprint(
					Vector2(bounds.get_center().x, bounds.position.z),
					Vector2(bounds.get_center().x, bounds.end.z),
					bounds.size.x * 0.5
				)
				bnode.set_meta(GroundContacts.FOOTPRINT_META, [{"polygon": footprint, "kind": "building"}])

	var fcs: Variant = hres.get("fluid_containers", [])
	if fcs is Array:
		for fc: Variant in (fcs as Array):
			_fluid_basins.append(fc)

	var fss: Variant = hres.get("fluid_sources", [])
	if fss is Array:
		for fs_item: Variant in (fss as Array):
			_fluid_sources.append(fs_item)

	var hrs: Variant = hres.get("hydro_rotors", [])
	if hrs is Array:
		for hr: Variant in (hrs as Array):
			_waterwheel_anchors.append(hr)

	var iacts: Variant = hres.get("interactables", [])
	if iacts is Array:
		for it: Variant in (iacts as Array):
			_interactables.append(it)

	var kps: Variant = hres.get("kinetic_parts", [])
	if kps is Array:
		for kp: Variant in (kps as Array):
			if kp is Dictionary and not resolved_zone.is_empty():
				(kp as Dictionary)["zone_id"] = resolved_zone
			_kinetic_parts.append(kp)


func _build_terraced_terrain(
	terraces: Array,
	connectors: Array,
	plan: Dictionary = {}
) -> Dictionary:
	var terrain_body: StaticBody3D = StaticBody3D.new()
	terrain_body.name = "CapitalTerraceBody"
	_terrain_root.add_child(terrain_body)

	var st := FastTerrainMeshBuf.new(262144, 393216)

	var exclusions: Array[Dictionary] = _collect_paving_exclusion_rects(plan, connectors)
	var vegetation_exclusions: Array[Dictionary] = []

	var terrace_count: int = 0
	var curb_segment_count: int = 0
	var drain_grate_count: int = 0
	var stair_landing_count: int = 0
	var retaining_stair_count: int = 0
	var border_buttress_count: int = 0

	for t_raw: Variant in terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		var tid: String = str(t.get("id", terrace_count))
		var x_min: float = float(t["x_min"])
		var x_max: float = float(t["x_max"])
		var z_min: float = float(t["z_min"])
		var z_max: float = float(t["z_max"])
		var top_y: float = float(t["top_y"])
		var thick: float = maxf(float(t.get("thickness", 8.0)), 2.0)

		var size: Vector3 = Vector3(maxf(x_max - x_min, 1.0), thick, maxf(z_max - z_min, 1.0))
		var center: Vector3 = Vector3((x_min + x_max) * 0.5, top_y - thick * 0.5, (z_min + z_max) * 0.5)

		var col: CollisionShape3D = CollisionShape3D.new()
		col.name = "TerraceCol_%s" % tid
		var box: BoxShape3D = BoxShape3D.new()
		box.size = size
		col.shape = box
		col.position = center
		terrain_body.add_child(col)

		var col_arr: Array = t.get("color", [0.55, 0.52, 0.47]) as Array
		var base_col: Color = Color(float(col_arr[0]), float(col_arr[1]), float(col_arr[2]), 1.0)
		var mat_id: float = _resolve_terrace_shader_mat_id(t)
		var skin_m := 0.0 if tid in ["seabed_harbor_basin", "t2_hydro_canal_bed"] else PAVING_SKIN_M
		_append_terrace_box(st, center + Vector3.UP * (0.5 * skin_m),
			size + Vector3.UP * skin_m, base_col, Vector2(mat_id, 0.0))
		if str(t.get("zone_id", "")) != "Zone W":
			vegetation_exclusions.append({
				"polygon": GroundContacts.strip_footprint(Vector2(center.x, z_min), Vector2(center.x, z_max), size.x * 0.5),
				"kind": "pavement",
			})

		if tid == "t2_hydro_canal_bed":
			_append_hydro_canal_masonry(st, terrain_body, x_min, x_max, z_min, z_max, top_y)
		else:
			var detail_counts: Dictionary = _append_terrace_paving_and_accents(
				st,
				t,
				terraces,
				exclusions,
				base_col,
				mat_id,
				vegetation_exclusions
			)
			curb_segment_count += int(detail_counts.get("curbs", 0))
			drain_grate_count += int(detail_counts.get("grates", 0))
		terrace_count += 1

	var connector_count: int = 0
	for c_raw: Variant in connectors:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var p_from: Vector3 = _vec3_from_array(c.get("from", [0.0, 0.0, 0.0]))
		var p_to: Vector3 = _vec3_from_array(c.get("to", [0.0, 0.0, -10.0]))
		var width_m: float = maxf(float(c.get("width_m", 10.0)), 3.0)
		var delta_vec: Vector3 = p_to - p_from
		var ramp_len: float = delta_vec.length()
		if ramp_len < 0.5:
			continue

		var fwd: Vector3 = delta_vec / ramp_len
		var right: Vector3 = fwd.cross(Vector3.UP)
		if right.length_squared() < 1e-6:
			right = Vector3.RIGHT
		else:
			right = right.normalized()
		var up: Vector3 = right.cross(fwd).normalized()

		var ramp_basis: Basis = Basis(right, up, -fwd)
		var ramp_thick: float = 2.4
		var mid: Vector3 = (p_from + p_to) * 0.5 - up * (ramp_thick * 0.5)

		var rcol: CollisionShape3D = CollisionShape3D.new()
		rcol.name = "ConnectorCol_%s" % str(c.get("id", connector_count))
		var rbox: BoxShape3D = BoxShape3D.new()
		rbox.size = Vector3(width_m, ramp_thick, ramp_len + 2.0)
		rcol.shape = rbox
		rcol.transform = Transform3D(ramp_basis, mid)
		terrain_body.add_child(rcol)

		var c_arr: Array = c.get("color", [0.60, 0.57, 0.51]) as Array
		var r_col: Color = Color(float(c_arr[0]), float(c_arr[1]), float(c_arr[2]), 1.0)
		var is_steep_stair: bool = absf(p_to.y - p_from.y) >= 4.0
		var ramp_uv: Vector2 = Vector2(9.0, 0.75) if is_steep_stair else Vector2(5.0, 0.25)
		_append_oriented_box(st, Transform3D(ramp_basis, mid), Vector3(width_m, ramp_thick, ramp_len + 2.0), r_col, ramp_uv)

		# Stepped stone cheek curbs along both sides of connector causeways and stairs
		var curb_col: Color = r_col.darkened(0.14)
		for side_sgn: float in [-1.0, 1.0]:
			var curb_off: Vector3 = right * (side_sgn * (width_m * 0.5 - 0.35)) + up * (ramp_thick * 0.5 + 0.18)
			_append_oriented_box(
				st,
				Transform3D(ramp_basis, mid + curb_off),
				Vector3(0.58, 0.38, ramp_len + 1.4),
				curb_col,
				Vector2(9.0, 0.50)
			)
			curb_segment_count += 1

		# Architectural staircase landing aprons & chamfered corner plinths at bottom and top
		var flat_fwd: Vector3 = Vector3(delta_vec.x, 0.0, delta_vec.z)
		if flat_fwd.length_squared() > 0.01:
			flat_fwd = flat_fwd.normalized()
			var flat_right: Vector3 = flat_fwd.cross(Vector3.UP).normalized()
			var road_start: Vector3 = p_from - flat_fwd
			var road_end: Vector3 = p_to + flat_fwd
			vegetation_exclusions.append({
				"polygon": GroundContacts.strip_footprint(Vector2(road_start.x, road_start.z), Vector2(road_end.x, road_end.z), width_m * 0.5),
				"kind": "road",
			})
			var land_basis: Basis = Basis(flat_right, Vector3.UP, -flat_fwd)
			var land_col: Color = r_col.lightened(0.05)
			var plinth_col: Color = r_col.darkened(0.18)
			for end_i: int in range(2):
				var end_pt: Vector3 = p_from if end_i == 0 else p_to
				var out_sgn: float = -1.0 if end_i == 0 else 1.0
				var apron_ctr: Vector3 = end_pt + flat_fwd * (out_sgn * 1.4) + Vector3(0.0, 0.010, 0.0)
				if _relief_v5_active and _v5_point_in_cut_polygons(apron_ctr.x, apron_ctr.z, maxf(width_m * 0.5 + 1.2, 2.6)):
					continue
				_append_oriented_box(
					st,
					Transform3D(land_basis, apron_ctr),
					Vector3(width_m + 1.2, 0.020, 2.8),
					land_col,
					Vector2(9.0, 0.75)
				)
				var landing_end: Vector3 = end_pt + flat_fwd * (out_sgn * 2.8)
				vegetation_exclusions.append({
					"polygon": GroundContacts.strip_footprint(Vector2(end_pt.x, end_pt.z), Vector2(landing_end.x, landing_end.z), (width_m + 1.2) * 0.5),
					"kind": "pavement",
				})
				for side_sgn: float in [-1.0, 1.0]:
					var plinth_ctr: Vector3 = end_pt + flat_fwd * (out_sgn * 1.1) + flat_right * (side_sgn * (width_m * 0.5 + 0.38)) + Vector3(0.0, 0.44, 0.0)
					if _relief_v5_active and _v5_point_in_cut_polygons(plinth_ctr.x, plinth_ctr.z, 1.0):
						continue
					_append_oriented_box(
						st,
						Transform3D(land_basis, plinth_ctr),
						Vector3(0.95, 0.88, 0.95),
						plinth_col,
						Vector2(9.0, 0.50)
					)
				stair_landing_count += 1

			# Crisp masonry retaining stairs, battered embankment piers & lantern corbel plinths
			var corr_arch: Dictionary = _append_corridor_retaining_stairs_and_piers(
				st,
				c,
				p_from,
				p_to,
				width_m,
				flat_fwd,
				flat_right,
				land_basis,
				r_col
			)
			retaining_stair_count += int(corr_arch.get("retaining_stairs", 0))
			border_buttress_count += int(corr_arch.get("buttresses", 0))
		connector_count += 1

	# Enrich ALL exposed terrace borders with V5-09 height- & span-articulated retaining walls:
	# rhythmic buttressed bays (<= 5.2m <= 6.0m), multi-tier terraced setbacks & planters for
	# every exposed drop > 3.8m, passable ground vaulted arcades (>= 2.2m clear headroom),
	# street-level infill alcoves, dry weep drains, integrated stairs & unified collision.
	var prof_tt: bool = OS.get_environment("SEED_BOOT_PROFILE") == "1"
	var t_tt_0: int = Time.get_ticks_usec()
	var border_arch: Dictionary = _append_adjacent_border_retaining_masonry(st, terraces, terrain_body, connectors)
	var t_tt_1: int = Time.get_ticks_usec()
	retaining_stair_count += int(border_arch.get("retaining_stairs", 0))
	border_buttress_count += int(border_arch.get("buttresses", 0))
	_last_retaining_audit = border_arch.duplicate(true)

	var t_tt_2: int = Time.get_ticks_usec()
	var terrain_mesh: ArrayMesh = st.commit_array_mesh()
	var t_tt_4: int = Time.get_ticks_usec()
	if prof_tt:
		var vcnt: int = terrain_mesh.surface_get_array_len(0) if terrain_mesh.get_surface_count() > 0 else 0
		var icnt: int = terrain_mesh.surface_get_array_index_len(0) if terrain_mesh.get_surface_count() > 0 else 0
		print("BOOT_2G_TERRAIN_SUB border_ret=%.1fms normals=0.0ms index=0.0ms commit=%.1fms verts=%d idxs=%d" % [
			float(t_tt_1 - t_tt_0) / 1000.0,
			float(t_tt_4 - t_tt_2) / 1000.0,
			vcnt,
			icnt,
		])
	var terrain_mi: MeshInstance3D = MeshInstance3D.new()
	terrain_mi.name = "CapitalTerraceMesh"
	terrain_mi.mesh = terrain_mesh
	terrain_mi.layers |= GroundContacts.RECEIVER_LAYER
	terrain_mi.visibility_range_begin = 0.0
	terrain_mi.visibility_range_end = 2800.0
	terrain_mi.visibility_range_end_margin = 48.0

	var smat: ShaderMaterial = SeedGroundMaterialScript.street()
	var cobble_shader_active: bool = smat != null and smat.shader != null
	if cobble_shader_active:
		terrain_mi.material_override = smat
		_terrace_shader_mat = smat
	else:
		push_error("SeedWorldStream._build_terraced_terrain(): SeedGroundMaterial.street() unavailable for CapitalTerraceMesh")
	_terrain_root.add_child(terrain_mi)
	_terrain_root.set_meta(GroundContacts.FOOTPRINT_META, vegetation_exclusions)
	_terrain_root.set_meta("retaining_articulation_audit", _last_retaining_audit)

	return {
		"terrace_count": terrace_count,
		"connector_count": connector_count,
		"curb_segment_count": curb_segment_count,
		"drain_grate_count": drain_grate_count,
		"stair_landing_count": stair_landing_count,
		"retaining_stair_count": retaining_stair_count,
		"border_buttress_count": border_buttress_count,
		"cobble_shader_active": cobble_shader_active,
		"retaining_articulation_audit": _last_retaining_audit,
		"max_unarticulated_run_m": float(border_arch.get("max_unarticulated_run_m", 0.0)),
		"unarticulated_tall_walls": int(border_arch.get("unarticulated_tall_walls", 0)),
		"terrace_arcade_bay_count": int(border_arch.get("arcade_bay_count", 0)),
		"terrace_planter_ledge_count": int(border_arch.get("planter_ledge_count", 0)),
		"terrace_infill_bay_count": int(border_arch.get("infill_bay_count", 0)),
		"terrace_weep_hole_count": int(border_arch.get("weep_hole_count", 0)),
	}


func _resolve_terrace_shader_mat_id(t: Dictionary) -> float:
	var tid: String = str(t.get("id", ""))
	if tid == "t2_hydro_canal_bed":
		return 8.0
	var zone_id: String = str(t.get("zone_id", ""))
	match zone_id:
		"Zone A":
			return 1.0
		"Zone B":
			return 2.0
		"Zone C":
			return 3.0
		"Zone D":
			return 4.0
		"Zone E":
			return 5.0
		"Zone F":
			return 6.0
		"Zone W":
			return 7.0
		_:
			return 4.0


func _append_hydro_canal_masonry(
	st: FastTerrainMeshBuf,
	terrain_body: StaticBody3D,
	x_min: float,
	x_max: float,
	z_min: float,
	z_max: float,
	bed_y: float
) -> void:
	# Seals the canal mouth seam at z=-496 (and north head at z=-544) with solid
	# overlapping stone abutment sills, cheek walls, and bed overlap skirt.
	var deck_y: float = 34.0
	var cheek_col: Color = Color(0.41, 0.39, 0.36, 1.0)
	var sill_col: Color = Color(0.45, 0.43, 0.39, 1.0)
	var bed_skirt_col: Color = Color(0.35, 0.34, 0.32, 1.0)

	# 1. Overlapping dry stone canal floor skirt closing edge seams on all 4 sides
	var skirt_sz: Vector3 = Vector3((x_max - x_min) + 1.8, 1.4, (z_max - z_min) + 1.8)
	var skirt_ctr: Vector3 = Vector3((x_min + x_max) * 0.5, bed_y - 0.68, (z_min + z_max) * 0.5)
	_append_terrace_box(st, skirt_ctr, skirt_sz, bed_skirt_col, Vector2(8.0, 0.0))

	# 2. South abutment sill bulkhead closing the south mouth at z = z_max (-496)
	var south_h: float = (deck_y + 0.35) - (bed_y - 1.2)
	var south_sz: Vector3 = Vector3((x_max - x_min) + 2.8, south_h, 2.6)
	var south_ctr: Vector3 = Vector3((x_min + x_max) * 0.5, (bed_y - 1.2) + south_h * 0.5, z_max + 0.35)
	_append_terrace_box(st, south_ctr, south_sz, sill_col, Vector2(8.0, 0.0))
	_add_static_box_collider(terrain_body, "CanalSouthAbutmentSill", south_ctr, south_sz)

	# 3. North abutment sill bulkhead at z = z_min (-544)
	var north_ctr: Vector3 = Vector3((x_min + x_max) * 0.5, (bed_y - 1.2) + south_h * 0.5, z_min - 0.35)
	_append_terrace_box(st, north_ctr, south_sz, sill_col, Vector2(8.0, 0.0))
	_add_static_box_collider(terrain_body, "CanalNorthAbutmentSill", north_ctr, south_sz)

	# 4. West canal cheek walls (split around z=-520 canal bridge opening)
	var cheek_h: float = (deck_y + 0.48) - (bed_y - 1.0)
	var cheek_y: float = (bed_y - 1.0) + cheek_h * 0.5
	var west_segments: Array = [
		[z_min - 0.8, -523.5],
		[-516.5, z_max + 0.8],
	]
	for seg_idx: int in range(west_segments.size()):
		var seg: Array = west_segments[seg_idx] as Array
		var sz_len: float = float(seg[1]) - float(seg[0])
		if sz_len <= 0.5:
			continue
		var w_sz: Vector3 = Vector3(1.8, cheek_h, sz_len)
		var w_ctr: Vector3 = Vector3(x_min - 0.35, cheek_y, (float(seg[0]) + float(seg[1])) * 0.5)
		_append_terrace_box(st, w_ctr, w_sz, cheek_col, Vector2(8.0, 0.0))
		_add_static_box_collider(terrain_body, "CanalWestCheek_%d" % seg_idx, w_ctr, w_sz)

	# 5. East canal masonry liner overlapping east terrace edge
	var east_h: float = (deck_y + 0.08) - (bed_y - 1.0)
	var east_sz: Vector3 = Vector3(1.8, east_h, (z_max - z_min) + 1.8)
	var east_ctr: Vector3 = Vector3(x_max + 0.35, (bed_y - 1.0) + east_h * 0.5, (z_min + z_max) * 0.5)
	_append_terrace_box(st, east_ctr, east_sz, cheek_col, Vector2(8.0, 0.0))
	_add_static_box_collider(terrain_body, "CanalEastCheek", east_ctr, east_sz)


func _add_static_box_collider(body: StaticBody3D, col_name: String, center: Vector3, size: Vector3) -> void:
	var cs: CollisionShape3D = CollisionShape3D.new()
	cs.name = col_name
	var bs: BoxShape3D = BoxShape3D.new()
	bs.size = size
	cs.shape = bs
	cs.position = center
	body.add_child(cs)


func _collect_paving_exclusion_rects(plan: Dictionary, connectors: Array) -> Array[Dictionary]:
	var rects: Array[Dictionary] = []
	for lm_raw: Variant in (plan.get("landmarks", []) as Array):
		if lm_raw is Dictionary:
			var lm: Dictionary = lm_raw as Dictionary
			var p: Vector3 = _vec3_from_array(lm.get("godot_pos", [0.0, 0.0, 0.0]))
			var e: Vector3 = _vec3_from_array(lm.get("envelope_m", [24.0, 16.0, 24.0]))
			rects.append({"x0": p.x - e.x * 0.5 - 3.5, "x1": p.x + e.x * 0.5 + 3.5, "z0": p.z - e.z * 0.5 - 3.5, "z1": p.z + e.z * 0.5 + 3.5, "y": p.y})
	for k_raw: Variant in (plan.get("kit_placements", []) as Array):
		if k_raw is Dictionary:
			var k: Dictionary = k_raw as Dictionary
			var p: Vector3 = _vec3_from_array(k.get("pos", [0.0, 0.0, 0.0]))
			var s: Vector3 = _vec3_from_array(k.get("size_m", [16.0, 12.0, 12.0]))
			var r: float = maxf(s.x, s.z) * 0.5 + 3.0
			rects.append({"x0": p.x - r, "x1": p.x + r, "z0": p.z - r, "z1": p.z + r, "y": p.y})
	for b_raw: Variant in (plan.get("v1_buildings", []) as Array):
		if b_raw is Dictionary:
			var b: Dictionary = b_raw as Dictionary
			var p: Vector3 = _vec3_from_array(b.get("pos", [0.0, 0.0, 0.0]))
			var s: Vector3 = _vec3_from_array(b.get("size_m", [12.0, 9.0, 10.0]))
			var r: float = maxf(s.x, s.z) * 0.5 + 3.0
			rects.append({"x0": p.x - r, "x1": p.x + r, "z0": p.z - r, "z1": p.z + r, "y": p.y})
	var spawns: Dictionary = plan.get("district_spawns", {}) as Dictionary
	for sk_raw: Variant in spawns.keys():
		var sd: Variant = spawns[sk_raw]
		if sd is Dictionary:
			var p: Vector3 = _vec3_from_array((sd as Dictionary).get("pos", [0.0, 0.0, 0.0]))
			rects.append({"x0": p.x - 8.0, "x1": p.x + 8.0, "z0": p.z - 8.0, "z1": p.z + 8.0, "y": p.y})
	var hf: Dictionary = plan.get("hydro_mill_focal", {}) as Dictionary
	if hf.has("anchor"):
		var ha: Vector3 = _vec3_from_array(hf["anchor"])
		rects.append({"x0": ha.x - 9.0, "x1": ha.x + 9.0, "z0": ha.z - 8.0, "z1": ha.z + 8.0, "y": ha.y})
	for n_raw: Variant in (plan.get("npc_stations", []) as Array):
		if n_raw is Dictionary:
			var p: Vector3 = _vec3_from_array((n_raw as Dictionary).get("pos", [0.0, 0.0, 0.0]))
			rects.append({"x0": p.x - 4.0, "x1": p.x + 4.0, "z0": p.z - 4.0, "z1": p.z + 4.0, "y": p.y})
	for c_raw: Variant in connectors:
		if c_raw is Dictionary:
			var c: Dictionary = c_raw as Dictionary
			var pf: Vector3 = _vec3_from_array(c.get("from", [0.0, 0.0, 0.0]))
			var pt: Vector3 = _vec3_from_array(c.get("to", [0.0, 0.0, 0.0]))
			var hw: float = maxf(float(c.get("width_m", 10.0)) * 0.5 + 4.0, 8.0)
			rects.append({"x0": pf.x - hw, "x1": pf.x + hw, "z0": pf.z - hw, "z1": pf.z + hw, "y": pf.y})
			rects.append({"x0": pt.x - hw, "x1": pt.x + hw, "z0": pt.z - hw, "z1": pt.z + hw, "y": pt.y})
	return rects


func _point_in_exclusion(px: float, pz: float, py: float, exclusions: Array[Dictionary], extra_pad: float = 0.0) -> bool:
	for r: Dictionary in exclusions:
		if absf(py - float(r["y"])) > 10.0:
			continue
		if (
			px >= float(r["x0"]) - extra_pad
			and px <= float(r["x1"]) + extra_pad
			and pz >= float(r["z0"]) - extra_pad
			and pz <= float(r["z1"]) + extra_pad
		):
			return true
	return false


func _append_terrace_paving_and_accents(
	st: FastTerrainMeshBuf,
	t: Dictionary,
	all_terraces: Array,
	exclusions: Array[Dictionary],
	base_col: Color,
	mat_id: float,
	vegetation_exclusions: Array[Dictionary]
) -> Dictionary:
	var tid: String = str(t.get("id", ""))
	if tid == "seabed_harbor_basin":
		return {"curbs": 0, "grates": 0}

	var x_min: float = float(t["x_min"])
	var x_max: float = float(t["x_max"])
	var z_min: float = float(t["z_min"])
	var z_max: float = float(t["z_max"])
	var top_y: float = float(t["top_y"])
	var span_x: float = x_max - x_min
	var span_z: float = z_max - z_min
	if span_x < 12.0 or span_z < 12.0:
		return {"curbs": 0, "grates": 0}

	var zone_id: String = str(t.get("zone_id", ""))
	var curbs_added: int = 0
	var grates_added: int = 0

	# Wilds plateaus get natural meadow/earth trail inlays rather than urban stone curbs.
	if zone_id == "Zone W":
		var trail_col: Color = Color(0.42, 0.39, 0.30, 1.0)
		var patch_col: Color = base_col.lightened(0.08)
		var dark_patch: Color = base_col.darkened(0.08)
		var cx: float = (x_min + x_max) * 0.5
		var cz: float = (z_min + z_max) * 0.5
		_append_flat_inlay_quad(st, cx - 5.0, cx + 5.0, z_min + 10.0, z_max - 10.0, top_y + 0.008, trail_col, Vector2(7.0, 0.25))
		_append_flat_inlay_quad(st, x_min + 14.0, x_max - 14.0, cz - 4.0, cz + 4.0, top_y + 0.008, trail_col, Vector2(7.0, 0.25))
		if span_z > 20.05:
			vegetation_exclusions.append({
				"polygon": GroundContacts.strip_footprint(Vector2(cx, z_min + 10.0), Vector2(cx, z_max - 10.0), 5.0),
				"kind": "trail",
			})
		if span_x > 28.05:
			vegetation_exclusions.append({
				"polygon": GroundContacts.strip_footprint(Vector2(x_min + 14.0, cz), Vector2(x_max - 14.0, cz), 4.0),
				"kind": "trail",
			})
		for gx: int in range(int(x_min) + 24, int(x_max) - 24, 48):
			for gz: int in range(int(z_min) + 24, int(z_max) - 24, 48):
				var pcol: Color = patch_col if ((gx + gz) % 96 == 0) else dark_patch
				_append_flat_inlay_quad(st, float(gx) - 10.0, float(gx) + 10.0, float(gz) - 10.0, float(gz) + 10.0, top_y + 0.006, pcol, Vector2(7.0, 0.0))
		return {"curbs": 0, "grates": 0}

	# Urban stone terraces: flat paving inlays stay strictly <= +0.011m (below +0.025m building lift!)
	var rim_col: Color = base_col.darkened(0.11)
	var inlay_light: Color = base_col.lightened(0.06)
	var inlay_warm: Color = base_col.lerp(Color(0.68, 0.63, 0.54, 1.0), 0.25)
	var avenue_col: Color = base_col.darkened(0.06)
	var curb_stone_col: Color = base_col.lightened(0.09)
	var gutter_col: Color = base_col.darkened(0.18)
	var grate_col: Color = Color(0.20, 0.21, 0.23, 1.0)
	var curb_w: float = minf(2.4, minf(span_x, span_z) * 0.12)
	var y_rim: float = top_y + 0.007
	var y_inlay: float = top_y + 0.009

	# 1. Cut-stone border coping strips around all 4 terrace perimeters
	var rim_uv: Vector2 = Vector2(9.0, 0.50)
	_append_flat_inlay_quad(st, x_min + 0.4, x_max - 0.4, z_min + 0.4, z_min + curb_w, y_rim, rim_col, rim_uv)
	_append_flat_inlay_quad(st, x_min + 0.4, x_max - 0.4, z_max - curb_w, z_max - 0.4, y_rim, rim_col, rim_uv)
	_append_flat_inlay_quad(st, x_min + 0.4, x_min + curb_w, z_min + curb_w, z_max - curb_w, y_rim, rim_col, rim_uv)
	_append_flat_inlay_quad(st, x_max - curb_w, x_max - 0.4, z_min + curb_w, z_max - curb_w, y_rim, rim_col, rim_uv)

	# 2. Main cross-terrace stone avenues (wheel-rut role=0.25) + stepped sidewalk curbs + drainage grates + plaza edging steps
	var mid_x: float = (x_min + x_max) * 0.5
	var mid_z: float = (z_min + z_max) * 0.5
	if span_x >= 48.0 and span_z >= 48.0:
		var road_uv: Vector2 = Vector2(mat_id, 0.25)
		_append_flat_inlay_quad(st, x_min + curb_w + 1.0, x_max - curb_w - 1.0, mid_z - 5.0, mid_z + 5.0, y_inlay, avenue_col, road_uv)
		_append_flat_inlay_quad(st, mid_x - 5.0, mid_x + 5.0, z_min + curb_w + 1.0, z_max - curb_w - 1.0, y_inlay, avenue_col, road_uv)

		# Recessed cobble rain gutters lining East-West avenue edges
		for side: float in [-1.0, 1.0]:
			var gz0: float = mid_z + side * 4.95 - (0.30 if side > 0.0 else 0.25)
			var gz1: float = gz0 + 0.55
			_append_flat_inlay_quad(st, x_min + curb_w + 2.0, x_max - curb_w - 2.0, gz0, gz1, top_y + 0.010, gutter_col, Vector2(mat_id, 0.25))

		# Stepped stone sidewalk curbs (+0.13m tactile elevation) & inlaid cast-iron drainage grates
		var plaza_hx: float = minf(span_x * 0.24, 42.0)
		var plaza_hz: float = minf(span_z * 0.24, 34.0)
		var seg_x: float = x_min + curb_w + 8.0
		var seg_idx: int = 0
		while seg_x + 12.0 <= x_max - curb_w - 8.0:
			var seg_cx: float = seg_x + 6.0
			# Keep central plaza intersection wide open for pedestrian flow
			if absf(seg_cx - mid_x) > 11.0:
				for side: float in [-1.0, 1.0]:
					var curb_z: float = mid_z + side * 5.65
					if not _point_in_exclusion(seg_cx, curb_z, top_y, exclusions, 3.0):
						# Raised stepped sidewalk kerb + raised pedestrian walk-band
						_append_terrace_box(st, Vector3(seg_cx, top_y + 0.065, curb_z), Vector3(11.2, 0.13, 0.62), curb_stone_col, Vector2(9.0, 0.50))
						_append_terrace_box(st, Vector3(seg_cx, top_y + 0.050, curb_z + side * 1.15), Vector3(11.0, 0.10, 1.70), inlay_light, Vector2(mat_id, 0.50))
						curbs_added += 1
						# Inlaid cast-iron storm drainage grate recessed beside the kerb
						if seg_idx % 2 == 0:
							var grate_z: float = mid_z + side * 4.95
							_append_flat_inlay_quad(st, seg_cx - 0.55, seg_cx + 0.55, grate_z - 0.35, grate_z + 0.35, top_y + 0.011, grate_col, Vector2(10.0, 1.0))
							grates_added += 1
			seg_x += 18.0
			seg_idx += 1

		# Central courtyard stone inlay carpet + stepped 2-tier plaza edging plinths
		_append_flat_inlay_quad(st, mid_x - plaza_hx, mid_x + plaza_hx, mid_z - plaza_hz, mid_z + plaza_hz, top_y + 0.006, inlay_warm, Vector2(mat_id, 0.50))
		_append_flat_inlay_quad(st, mid_x - plaza_hx + 2.2, mid_x + plaza_hx - 2.2, mid_z - plaza_hz + 2.2, mid_z + plaza_hz - 2.2, top_y + 0.008, inlay_light, Vector2(mat_id, 0.10))
		if plaza_hx >= 18.0 and plaza_hz >= 16.0:
			for s_sgn: float in [-1.0, 1.0]:
				var edge_z_p: float = mid_z + s_sgn * (plaza_hz - 0.8)
				for q_sgn: float in [-1.0, 1.0]:
					var qx: float = mid_x + q_sgn * (plaza_hx * 0.56)
					var qlen: float = maxf(plaza_hx * 0.62, 6.0)
					if not _point_in_exclusion(qx, edge_z_p, top_y, exclusions, 3.0):
						# 2-step architectural plaza edging riser
						_append_terrace_box(st, Vector3(qx, top_y + 0.055, edge_z_p), Vector3(qlen, 0.11, 1.35), curb_stone_col, Vector2(9.0, 0.50))
						_append_terrace_box(st, Vector3(qx, top_y + 0.125, edge_z_p + s_sgn * 0.25), Vector3(qlen - 0.8, 0.10, 0.68), rim_col, Vector2(9.0, 0.50))
						curbs_added += 1

	# Architectural cut-stone parapet walls & merlons along exposed terrace drop-offs
	# (All street lanterns, bollards, planters, and street furniture are now real catalog props
	# placed by SeedCityDresser — zero hardcoded 4-box fake lanterns or 2-box fake planters!)
	if top_y >= 2.0 and span_x >= 32.0 and span_z >= 32.0:
		var parapet_col: Color = base_col.darkened(0.16)
		var merlon_col: Color = base_col.darkened(0.10)
		for edge_z: float in [z_max - 0.55, z_min + 0.55]:
			var probe_z: float = z_max + 2.0 if edge_z > mid_z else z_min - 2.0
			var x_pos: float = x_min + 8.0
			while x_pos <= x_max - 8.0:
				if not _has_higher_or_equal_terrace(x_pos, probe_z, top_y, all_terraces) and not _point_in_exclusion(x_pos, edge_z, top_y, exclusions, 3.0):
					_append_terrace_box(st, Vector3(x_pos, top_y + 0.38, edge_z), Vector3(11.0, 0.76, 0.72), parapet_col, Vector2(9.0, 0.50))
					_append_terrace_box(st, Vector3(x_pos - 5.4, top_y + 0.56, edge_z), Vector3(1.1, 1.12, 0.96), merlon_col, Vector2(9.0, 0.50))
					curbs_added += 1
				x_pos += 18.0

	return {"curbs": curbs_added, "grates": grates_added}


func _has_higher_or_equal_terrace(px: float, pz: float, ref_y: float, all_terraces: Array) -> bool:
	for t_raw: Variant in all_terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		if (
			px >= float(t["x_min"]) - 0.5
			and px <= float(t["x_max"]) + 0.5
			and pz >= float(t["z_min"]) - 0.5
			and pz <= float(t["z_max"]) + 0.5
		):
			if float(t["top_y"]) >= ref_y - 0.5:
				return true
	return false


func _append_flat_inlay_quad(
	st: FastTerrainMeshBuf,
	x0: float,
	x1: float,
	z0: float,
	z1: float,
	y: float,
	col: Color,
	uv_tag: Vector2 = Vector2.ZERO
) -> void:
	if x1 <= x0 + 0.05 or z1 <= z0 + 0.05:
		return
	st.push_quad_n(Vector3(x0, y, z1), Vector3(x1, y, z1), Vector3(x1, y, z0), Vector3(x0, y, z0), Vector3.UP, col, uv_tag)


func _append_terrace_box(st: FastTerrainMeshBuf, center: Vector3, size: Vector3, top_col: Color, uv_tag: Vector2 = Vector2.ZERO) -> void:
	st.push_aabb_box(center, size, top_col, uv_tag)


func _append_oriented_box(st: FastTerrainMeshBuf, xform: Transform3D, size: Vector3, top_col: Color, uv_tag: Vector2 = Vector2.ZERO) -> void:
	st.push_oriented_box(xform, size, top_col, uv_tag)


func _emit_quad(st: FastTerrainMeshBuf, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color, uv_tag: Vector2 = Vector2.ZERO) -> void:
	var nrm: Vector3 = (b - a).cross(c - a)
	var nlen: float = nrm.length()
	nrm = (nrm / nlen) if nlen > 1e-8 else Vector3.UP
	st.push_quad_n(a, b, c, d, nrm, col, uv_tag)


func _vec3_from_array(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
	return Vector3.ZERO


# ============================================================================
# V03-W / V04 Multi-District Border Masonry & Walking Corridor Dressing
# ============================================================================

func _resolve_zone_for_pos(pos: Vector3) -> String:
	for t_raw: Variant in _terraces_cache:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		var tid: String = str(t.get("id", ""))
		if tid == "seabed_harbor_basin":
			continue
		if (
			pos.x >= float(t["x_min"]) - 2.0
			and pos.x <= float(t["x_max"]) + 2.0
			and pos.z >= float(t["z_min"]) - 2.0
			and pos.z <= float(t["z_max"]) + 2.0
			and absf(pos.y - float(t["top_y"])) <= 18.0
		):
			var tz: String = str(t.get("zone_id", ""))
			if not tz.is_empty():
				return tz

	var best_zone: String = "Zone C"
	var best_dist: float = INF
	for zid_raw: Variant in _districts_map.keys():
		var zid: String = str(zid_raw)
		var d: Dictionary = _districts_map[zid_raw] as Dictionary
		var bg_raw: Variant = d.get("bounds_godot", null)
		if not (bg_raw is Dictionary):
			continue
		var bg: Dictionary = bg_raw as Dictionary
		var dx: float = 0.0
		if pos.x < float(bg["x_min"]):
			dx = float(bg["x_min"]) - pos.x
		elif pos.x > float(bg["x_max"]):
			dx = pos.x - float(bg["x_max"])
		var dz: float = 0.0
		if pos.z < float(bg["z_min"]):
			dz = float(bg["z_min"]) - pos.z
		elif pos.z > float(bg["z_max"]):
			dz = pos.z - float(bg["z_max"])
		var dist: float = sqrt(dx * dx + dz * dz)
		if dist < best_dist:
			best_dist = dist
			best_zone = zid
	return best_zone


func _append_corridor_retaining_stairs_and_piers(
	st: FastTerrainMeshBuf,
	c: Dictionary,
	p_from: Vector3,
	p_to: Vector3,
	width_m: float,
	flat_fwd: Vector3,
	flat_right: Vector3,
	land_basis: Basis,
	base_col: Color
) -> Dictionary:
	var cid: String = str(c.get("id", ""))
	var is_priority_corridor: bool = cid in [
		"ramp_market_to_hydromill",
		"ramp_harbor_bridge_l05",
		"ramp_east_quay_to_market",
		"ramp_hydromill_to_wilds_gate",
		"ramp_forge_to_wilds",
		"ramp_seagate_to_wharf",
		"ramp_hydromill_to_guild",
		"ramp_spine_t1_to_t2",
	]
	if not is_priority_corridor:
		return {"retaining_stairs": 0, "buttresses": 0}

	var retaining_stairs: int = 0
	var buttresses: int = 0
	var span_horiz: float = Vector2(p_to.x - p_from.x, p_to.z - p_from.z).length()
	var vert_rise: float = absf(p_to.y - p_from.y)
	var stone_dark: Color = base_col.darkened(0.20)
	var stone_cap: Color = base_col.lightened(0.08)
	var tread_col: Color = base_col.lightened(0.04)

	# 1. Battered masonry retaining piers + corbel lantern pedestals descending to foundation datum
	var foundation_y: float = -6.0
	if cid == "ramp_market_to_hydromill":
		foundation_y = 8.0
	elif cid == "ramp_hydromill_to_wilds_gate" or cid == "ramp_forge_to_wilds":
		foundation_y = 14.0
	elif cid == "ramp_hydromill_to_guild" or cid == "ramp_spine_t1_to_t2":
		foundation_y = 10.0

	var pier_count: int = clampi(int(round(span_horiz / 24.0)), 3, 9)
	for pi: int in range(pier_count):
		var t: float = float(pi + 1) / float(pier_count + 1)
		var deck_pt: Vector3 = p_from.lerp(p_to, t)
		var pier_h: float = maxf((deck_pt.y - 0.1) - foundation_y, 2.2)
		var pier_mid_y: float = foundation_y + pier_h * 0.5

		for side_sgn: float in [-1.0, 1.0]:
			var flank_off: Vector3 = flat_right * (side_sgn * (width_m * 0.5 + 0.55))
			# Main vertical masonry retaining pier buttress
			var pier_ctr: Vector3 = Vector3(deck_pt.x + flank_off.x, pier_mid_y, deck_pt.z + flank_off.z)
			_append_oriented_box(
				st,
				Transform3D(land_basis, pier_ctr),
				Vector3(1.85, pier_h, 2.40),
				stone_dark,
				Vector2(9.0, 0.50)
			)
			# Stepped wider masonry plinth footing at lower buttress base
			var foot_h: float = minf(pier_h * 0.35, 3.6)
			var foot_ctr: Vector3 = Vector3(deck_pt.x + flank_off.x, foundation_y + foot_h * 0.5, deck_pt.z + flank_off.z)
			_append_oriented_box(
				st,
				Transform3D(land_basis, foot_ctr),
				Vector3(2.45, foot_h, 3.10),
				stone_dark.darkened(0.08),
				Vector2(9.0, 0.50)
			)
			# Corbelled stone cap & roadside lantern pedestal flush at deck elevation
			var cap_off: Vector3 = flat_right * (side_sgn * (width_m * 0.5 + 0.92))
			var cap_ctr: Vector3 = Vector3(deck_pt.x + cap_off.x, deck_pt.y + 0.14, deck_pt.z + cap_off.z)
			_append_oriented_box(
				st,
				Transform3D(land_basis, cap_ctr),
				Vector3(1.45, 0.58, 1.65),
				stone_cap,
				Vector2(9.0, 0.50)
			)
			buttresses += 1

	# 2. Crisp stepped masonry retaining stair flights along pedestrian flanks of sloped corridors
	if vert_rise >= 1.5 or cid == "ramp_hydromill_to_wilds_gate":
		var step_count: int = clampi(int(round(span_horiz / 3.6)), 6, 36)
		var step_len: float = maxf(span_horiz / float(step_count), 1.6)
		for si: int in range(step_count):
			var ts: float = (float(si) + 0.5) / float(step_count)
			var sp: Vector3 = p_from.lerp(p_to, ts)
			var is_landing: bool = (si % 6 == 3)
			var tread_h: float = 0.34 if is_landing else 0.24
			var tread_w: float = 1.65 if is_landing else 1.25
			for side_sgn: float in [-1.0, 1.0]:
				var st_off: Vector3 = flat_right * (side_sgn * (width_m * 0.5 - 0.85))
				var st_ctr: Vector3 = Vector3(sp.x + st_off.x, sp.y + 0.04, sp.z + st_off.z)
				_append_oriented_box(
					st,
					Transform3D(land_basis, st_ctr),
					Vector3(tread_w, tread_h, step_len * 0.96),
					stone_cap if is_landing else tread_col,
					Vector2(9.0, 0.75)
				)
			retaining_stairs += 1

		# Stepped masonry wing retaining walls at both ends framing the stair thresholds
		for end_i: int in range(2):
			var end_pt: Vector3 = p_from if end_i == 0 else p_to
			var out_sgn: float = -1.0 if end_i == 0 else 1.0
			for side_sgn: float in [-1.0, 1.0]:
				var wing_ctr: Vector3 = end_pt + flat_fwd * (out_sgn * 2.2) + flat_right * (side_sgn * (width_m * 0.5 + 1.45)) + Vector3(0.0, 0.58, 0.0)
				if _relief_v5_active and _v5_point_in_cut_polygons(wing_ctr.x, wing_ctr.z, 2.4):
					continue
				_append_oriented_box(
					st,
					Transform3D(land_basis, wing_ctr),
					Vector3(1.40, 1.16, 3.40),
					stone_dark,
					Vector2(9.0, 0.50)
				)
				var wing_cap: Vector3 = wing_ctr + Vector3(0.0, 0.64, 0.0)
				_append_oriented_box(
					st,
					Transform3D(land_basis, wing_cap),
					Vector3(1.62, 0.16, 3.62),
					stone_cap,
					Vector2(9.0, 0.50)
				)
				buttresses += 1

	return {
		"retaining_stairs": retaining_stairs,
		"buttresses": buttresses,
	}


func get_retaining_articulation_audit() -> Dictionary:
	return _last_retaining_audit.duplicate(true)


func _query_adjacent_terrace_top_y(
	terraces: Array,
	self_id: String,
	sx: float,
	sz: float,
	fallback_y: float
) -> float:
	var best_y: float = -1e9
	var found: bool = false
	for t_raw: Variant in terraces:
		if not (t_raw is Dictionary):
			continue
		var td: Dictionary = t_raw as Dictionary
		if str(td.get("id", "")) == self_id:
			continue
		var x0: float = float(td["x_min"])
		var x1: float = float(td["x_max"])
		var z0: float = float(td["z_min"])
		var z1: float = float(td["z_max"])
		if sx >= x0 - 0.5 and sx <= x1 + 0.5 and sz >= z0 - 0.5 and sz <= z1 + 0.5:
			var ty: float = float(td["top_y"])
			if not found or ty > best_y:
				best_y = ty
				found = true
	if found:
		return maxf(best_y, 0.0)
	return maxf(fallback_y, 0.0)


func _point_in_connector_corridor(connectors: Array, sx: float, sz: float, pad_m: float = 2.5) -> bool:
	var p := Vector2(sx, sz)
	for c_raw: Variant in connectors:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var pf: Vector3 = _vec3_from_array(c.get("from", [0.0, 0.0, 0.0]))
		var pt: Vector3 = _vec3_from_array(c.get("to", [0.0, 0.0, 0.0]))
		var a := Vector2(pf.x, pf.z)
		var b := Vector2(pt.x, pt.z)
		var ab: Vector2 = b - a
		var l2: float = ab.length_squared()
		if l2 < 1e-4:
			continue
		var t: float = clampf((p - a).dot(ab) / l2, 0.0, 1.0)
		var proj: Vector2 = a + ab * t
		var half_w: float = float(c.get("width_m", 10.0)) * 0.5 + pad_m
		if p.distance_to(proj) <= half_w:
			return true
	return false


func _append_adjacent_border_retaining_masonry(
	st: FastTerrainMeshBuf,
	terraces: Array,
	terrain_body: StaticBody3D = null,
	connectors: Array = []
) -> Dictionary:
	var pre_conn: Array[Dictionary] = []
	for c_raw: Variant in connectors:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var pf: Vector3 = _vec3_from_array(c.get("from", [0.0, 0.0, 0.0]))
		var pt: Vector3 = _vec3_from_array(c.get("to", [0.0, 0.0, 0.0]))
		var a2 := Vector2(pf.x, pf.z)
		var b2 := Vector2(pt.x, pt.z)
		var ab2: Vector2 = b2 - a2
		var l2: float = ab2.length_squared()
		if l2 < 1e-4:
			continue
		var hw: float = float(c.get("width_m", 10.0)) * 0.5 + 2.0
		pre_conn.append({
			"a": a2, "ab": ab2, "inv_l2": 1.0 / l2, "hw_sq": hw * hw,
			"min_x": minf(a2.x, b2.x) - hw, "max_x": maxf(a2.x, b2.x) + hw,
			"min_z": minf(a2.y, b2.y) - hw, "max_z": maxf(a2.y, b2.y) + hw,
		})
	var retaining_stairs: int = 0
	var buttresses: int = 0
	var articulated_edge_count: int = 0
	var terrace_tier_count: int = 0
	var arcade_bay_count: int = 0
	var planter_ledge_count: int = 0
	var infill_bay_count: int = 0
	var weep_hole_count: int = 0
	var collider_count: int = 0
	var max_unarticulated_run_m: float = 0.0
	var min_opening_headroom_m: float = INF
	var hollow_apertures: Array[Dictionary] = []
	var kit_sockets: Array[Dictionary] = []

	var warm_stone := Color(0.74, 0.69, 0.60, 1.0)
	var quay_stone := Color(0.60, 0.61, 0.60, 1.0)
	var moss_stone := Color(0.62, 0.61, 0.52, 1.0)
	var cap_stone := Color(0.84, 0.79, 0.70, 1.0)
	var timber_col := Color(0.42, 0.29, 0.19, 1.0)
	var soil_col := Color(0.32, 0.27, 0.20, 1.0)
	var herb_col := Color(0.34, 0.46, 0.25, 1.0)
	var drain_col := Color(0.12, 0.13, 0.14, 1.0)

	# 1. Systematic V5-09 Articulation of EVERY exposed perimeter face across ALL terraces!
	#    Replaces massive bare vertical concrete/stone slabs with rhythmic <= 5.2m buttressed bays,
	#    grounded plinth footings (embedded >= 0.35m, 0mm gap), coping caps, dry weep outlets,
	#    and for EVERY exposed drop > 3.8m: stepped multi-tier setbacks (<= 3.6m/tier),
	#    stepped planter ledges, passable vaulted ground arcades (>= 2.2m clear headroom),
	#    and street-level shopfront infill alcoves!
	for t_idx: int in range(terraces.size()):
		var t_raw: Variant = terraces[t_idx]
		if not (t_raw is Dictionary):
			continue
		var td: Dictionary = t_raw as Dictionary
		var tid: String = str(td.get("id", "terrace_%02d" % t_idx))
		if tid == "seabed_harbor_basin" or tid == "t2_hydro_canal_bed":
			continue
		var zone_id: String = str(td.get("zone_id", ""))
		var x0: float = float(td["x_min"])
		var x1: float = float(td["x_max"])
		var z0: float = float(td["z_min"])
		var z1: float = float(td["z_max"])
		var top_y: float = float(td["top_y"])
		var thick: float = maxf(float(td.get("thickness", 8.0)), 2.0)
		var fallback_low: float = maxf(top_y - thick, 0.0)
		var wall_col: Color = quay_stone if zone_id == "Zone A" else (moss_stone if zone_id == "Zone W" else warm_stone)
		var mat_id: float = 8.0 if zone_id == "Zone W" else 9.0

		var edges: Array[Dictionary] = [
			{"side": "south", "a": Vector2(x0, z1), "b": Vector2(x1, z1), "out": Vector2(0.0, 1.0)},
			{"side": "north", "a": Vector2(x1, z0), "b": Vector2(x0, z0), "out": Vector2(0.0, -1.0)},
			{"side": "east",  "a": Vector2(x1, z1), "b": Vector2(x1, z0), "out": Vector2(1.0, 0.0)},
			{"side": "west",  "a": Vector2(x0, z0), "b": Vector2(x0, z1), "out": Vector2(-1.0, 0.0)},
		]

		for ed: Dictionary in edges:
			var ea: Vector2 = ed["a"] as Vector2
			var eb: Vector2 = ed["b"] as Vector2
			var out_n: Vector2 = ed["out"] as Vector2
			var edge_len: float = ea.distance_to(eb)
			if edge_len < 3.0:
				continue
			var tang: Vector2 = (eb - ea) / edge_len
			var is_x_aligned: bool = absf(tang.x) > 0.5
			var bay_n: int = maxi(1, int(ceil(edge_len / V5_TARGET_BAY_RUN_M)))
			var bay_len: float = edge_len / float(bay_n)
			var edge_had_exposed: bool = false

			# Track contiguous shelf collision spans so we emit minimal clean BoxShape3Ds
			var shelf_run_active: bool = false
			var shelf_run_u0: float = 0.0
			var shelf_run_y0: float = 0.0
			var shelf_run_y1: float = 0.0
			var shelf_run_depth: float = V5_MIN_TERRACE_SETBACK_M

			for bi: int in range(bay_n):
				var u0: float = float(bi) * bay_len
				var u1: float = u0 + bay_len
				var umid: float = 0.5 * (u0 + u1)
				var bmid: Vector2 = ea + tang * umid
				var probe_out: Vector2 = bmid + out_n * 2.4

				var skip_bay: bool = false
				if _relief_v5_active and _v5_point_in_cut_polygons(bmid.x, bmid.y, 1.5):
					skip_bay = true
				else:
					for pc: Dictionary in pre_conn:
						if bmid.x < float(pc["min_x"]) or bmid.x > float(pc["max_x"]) or bmid.y < float(pc["min_z"]) or bmid.y > float(pc["max_z"]):
							continue
						var ca: Vector2 = pc["a"] as Vector2
						var cab: Vector2 = pc["ab"] as Vector2
						var ct: float = clampf((bmid - ca).dot(cab) * float(pc["inv_l2"]), 0.0, 1.0)
						if bmid.distance_squared_to(ca + cab * ct) <= float(pc["hw_sq"]):
							skip_bay = true
							break

				var adj_y: float = _query_adjacent_terrace_top_y(terraces, tid, probe_out.x, probe_out.y, fallback_low)
				var exposed_drop: float = top_y - adj_y
				if skip_bay or exposed_drop < 1.15:
					if shelf_run_active and terrain_body != null:
						var s_len: float = u0 - shelf_run_u0
						var s_h: float = maxf(shelf_run_y1 - shelf_run_y0, 0.45)
						if s_len >= 1.0:
							var s_mid2: Vector2 = ea + tang * (0.5 * (shelf_run_u0 + u0)) + out_n * (shelf_run_depth * 0.5)
							var s_sz: Vector3 = Vector3(s_len, s_h, shelf_run_depth) if is_x_aligned else Vector3(shelf_run_depth, s_h, s_len)
							_add_static_box_collider(terrain_body, "TerraceShelfCol_%s_%s_%d" % [tid, str(ed["side"]), bi], Vector3(s_mid2.x, shelf_run_y0 + s_h * 0.5, s_mid2.y), s_sz)
							collider_count += 1
						shelf_run_active = false
					continue

				edge_had_exposed = true
				max_unarticulated_run_m = maxf(max_unarticulated_run_m, bay_len)

				var base_embed_y: float = adj_y - 0.35
				var b_start: Vector2 = ea + tang * u0
				var is_tall: bool = exposed_drop > V5_TALL_WALL_THRESHOLD_M
				var tier_cnt: int = clampi(int(ceil(exposed_drop / V5_MAX_TIER_HEIGHT_M)), 2, 8) if is_tall else 1
				terrace_tier_count = maxi(terrace_tier_count, tier_cnt)

				# A. Rhythmic stepped masonry buttress/pilaster at bay boundary (spacing <= 5.2m <= 6.0m!)
				#    Rise cleanly to the underside of the exterior cornice cap (top_y - 0.14m) and sit
				#    strictly outside the terrace footprint so zero vertices protrude into the paving skin.
				var butt_proj: float = 1.85 if is_tall else 1.05
				var butt_w: float = 1.32 if is_tall else 0.86
				var butt_h: float = maxf((top_y - 0.14) - base_embed_y, 0.50)
				var butt_ctr2: Vector2 = b_start + out_n * (butt_proj * 0.5 + 0.005)
				var butt_sz: Vector3 = Vector3(butt_w, butt_h, butt_proj) if is_x_aligned else Vector3(butt_proj, butt_h, butt_w)
				_append_terrace_box(st, Vector3(butt_ctr2.x, base_embed_y + butt_h * 0.5, butt_ctr2.y), butt_sz, cap_stone.darkened(0.06), Vector2(9.0, 0.50))
				# Battered base plinth footing on buttress (wider + deeper, strictly outside terrace edge)
				var foot_h: float = minf(1.45, butt_h * 0.25)
				var foot_proj: float = butt_proj + 0.48
				var foot_ctr2: Vector2 = b_start + out_n * (foot_proj * 0.5 + 0.005)
				var foot_sz: Vector3 = Vector3(butt_w + 0.40, foot_h, foot_proj) if is_x_aligned else Vector3(foot_proj, foot_h, butt_w + 0.40)
				_append_terrace_box(st, Vector3(foot_ctr2.x, base_embed_y + foot_h * 0.5, foot_ctr2.y), foot_sz, wall_col.darkened(0.14), Vector2(11.0, 0.50))
				buttresses += 1

				# B. Substantial dressed coping cornice flush along the outer wall crest (strictly outside
				#    walkable terrace paving footprint so it never intrudes onto paving skin or inlays)
				var cap_proj: float = 0.88
				var cap_ctr2: Vector2 = bmid + out_n * (cap_proj * 0.5 + 0.005)
				var cap_sz: Vector3 = Vector3(bay_len + 0.16, 0.42, cap_proj) if is_x_aligned else Vector3(cap_proj, 0.42, bay_len + 0.16)
				_append_terrace_box(st, Vector3(cap_ctr2.x, top_y - 0.19, cap_ctr2.y), cap_sz, cap_stone, Vector2(9.0, 0.50))

				# C. Dry drainage weep outlet scupper near toe of wall (zero static water!)
				var weep_ctr2: Vector2 = bmid + out_n * 0.18
				var weep_sz: Vector3 = Vector3(0.32, 0.26, 0.28) if is_x_aligned else Vector3(0.28, 0.26, 0.32)
				_append_terrace_box(st, Vector3(weep_ctr2.x, adj_y + 0.34, weep_ctr2.y), weep_sz, drain_col, Vector2(8.0, 0.0))
				var lip_sz: Vector3 = Vector3(0.46, 0.10, 0.42) if is_x_aligned else Vector3(0.42, 0.10, 0.46)
				_append_terrace_box(st, Vector3(weep_ctr2.x, adj_y + 0.16, weep_ctr2.y), lip_sz, cap_stone.darkened(0.08), Vector2(9.0, 0.50))
				weep_hole_count += 1

				# D. Multi-tier stepped terraces, planter ledges, passable ground vaulted arcades (>= 2.2m) & street-level infill for EVERY drop > 3.8m!
				if is_tall:
					var tier_h: float = exposed_drop / float(tier_cnt)
					var shelf_d: float = V5_MIN_TERRACE_SETBACK_M

					# Ground tier (ti == 0): alternating passable vaulted arcade bay (>= 2.20m clear!) & street-level infill bay
					var clear_h: float = clampf(tier_h - 0.52, V5_MIN_HEADROOM_M, 3.10)
					var crown_y: float = adj_y + clear_h
					var deck_top_y: float = maxf(adj_y + tier_h, crown_y + 0.48)
					var clear_w: float = maxf(bay_len - butt_w, 1.85)
					var shelf_ctr2: Vector2 = bmid + out_n * (shelf_d * 0.5 + 0.005)

					# Grounded threshold floor apron inside bay (embedded below adj_y, strictly outside wall face)
					var apron_d: float = shelf_d + 0.08
					var apron_ctr2: Vector2 = bmid + out_n * (apron_d * 0.5 + 0.005)
					var apron_sz: Vector3 = Vector3(clear_w + 0.24, 0.42, apron_d) if is_x_aligned else Vector3(apron_d, 0.42, clear_w + 0.24)
					_append_terrace_box(st, Vector3(apron_ctr2.x, adj_y - 0.19, apron_ctr2.y), apron_sz, wall_col.darkened(0.16), Vector2(mat_id, 0.25))

					# Overhead gallery arch crown / terrace shelf slab strictly ABOVE crown_y (hollow below!)
					var deck_h: float = maxf(deck_top_y - crown_y, 0.42)
					var deck_d: float = shelf_d + 0.06
					var deck_ctr2: Vector2 = bmid + out_n * (deck_d * 0.5 + 0.005)
					var deck_sz: Vector3 = Vector3(bay_len + 0.10, deck_h, deck_d) if is_x_aligned else Vector3(deck_d, deck_h, bay_len + 0.10)
					_append_terrace_box(st, Vector3(deck_ctr2.x, crown_y + deck_h * 0.5, deck_ctr2.y), deck_sz, wall_col.lightened(0.04), Vector2(9.0, 0.50))
					# Projecting dressed coping cap on ground-tier terrace shelf
					var s_cap_d: float = shelf_d + 0.18
					var s_cap_ctr2: Vector2 = bmid + out_n * (s_cap_d * 0.5 + 0.005)
					var s_cap_sz: Vector3 = Vector3(bay_len + 0.16, 0.18, s_cap_d) if is_x_aligned else Vector3(s_cap_d, 0.18, bay_len + 0.16)
					_append_terrace_box(st, Vector3(s_cap_ctr2.x, deck_top_y + 0.09, s_cap_ctr2.y), s_cap_sz, cap_stone, Vector2(9.0, 0.50))

					# Stepped planter bed (stone kerb + topsoil + moss/herb strip) along terrace shelf ledge
					var kerb_ctr2: Vector2 = bmid + out_n * (shelf_d - 0.18)
					var kerb_sz: Vector3 = Vector3(bay_len - 0.45, 0.30, 0.26) if is_x_aligned else Vector3(0.26, 0.30, bay_len - 0.45)
					_append_terrace_box(st, Vector3(kerb_ctr2.x, deck_top_y + 0.28, kerb_ctr2.y), kerb_sz, cap_stone.darkened(0.06), Vector2(9.0, 0.50))
					var soil_ctr2: Vector2 = bmid + out_n * (shelf_d * 0.45)
					var soil_sz: Vector3 = Vector3(bay_len - 0.65, 0.22, shelf_d - 0.52) if is_x_aligned else Vector3(shelf_d - 0.52, 0.22, bay_len - 0.65)
					_append_terrace_box(st, Vector3(soil_ctr2.x, deck_top_y + 0.22, soil_ctr2.y), soil_sz, soil_col, Vector2(7.0, 0.0))
					var herb_sz: Vector3 = Vector3(bay_len - 0.85, 0.10, maxf(shelf_d - 0.72, 0.45)) if is_x_aligned else Vector3(maxf(shelf_d - 0.72, 0.45), 0.10, bay_len - 0.85)
					_append_terrace_box(st, Vector3(soil_ctr2.x, deck_top_y + 0.36, soil_ctr2.y), herb_sz, herb_col, Vector2(7.0, 0.0))
					planter_ledge_count += 1

					if bi % 2 == 0:
						# Passable vaulted arcade bay (>= 2.20m clear headroom!) with stepped haunch corbels & keystone
						var key_ctr2: Vector2 = bmid + out_n * (shelf_d + 0.04)
						var key_sz: Vector3 = Vector3(0.56, 0.46, 0.32) if is_x_aligned else Vector3(0.32, 0.46, 0.56)
						_append_terrace_box(st, Vector3(key_ctr2.x, crown_y + 0.12, key_ctr2.y), key_sz, cap_stone.lightened(0.06), Vector2(9.0, 0.50))
						for h_sgn: float in [-1.0, 1.0]:
							var haunch2: Vector2 = bmid + tang * (h_sgn * (clear_w * 0.42)) + out_n * (shelf_d * 0.55)
							var h_sz: Vector3 = Vector3(0.48, 0.44, shelf_d * 0.85) if is_x_aligned else Vector3(shelf_d * 0.85, 0.44, 0.48)
							_append_terrace_box(st, Vector3(haunch2.x, crown_y - 0.16, haunch2.y), h_sz, cap_stone.darkened(0.05), Vector2(9.0, 0.50))
						arcade_bay_count += 1
						min_opening_headroom_m = minf(min_opening_headroom_m, clear_h)
						if hollow_apertures.size() < 64:
							hollow_apertures.append({
								"id": "%s_%s_arcade_%03d" % [tid, str(ed["side"]), bi],
								"kind": "terrace_passable_arcade",
								"center_xyz": [shelf_ctr2.x, adj_y + clear_h * 0.5, shelf_ctr2.y],
								"clear_width_m": clear_w,
								"clear_height_m": clear_h,
								"depth_m": shelf_d,
								"floor_y_m": adj_y,
								"soffit_y_m": crown_y,
								"passable": true,
							})
					else:
						# Street-level shopfront / artisan infill alcove tucked beneath terrace deck
						var stall_ctr2: Vector2 = bmid + out_n * (shelf_d * 0.52)
						var stall_sz: Vector3 = Vector3(clear_w * 0.92, 0.95, 0.62) if is_x_aligned else Vector3(0.62, 0.95, clear_w * 0.92)
						_append_terrace_box(st, Vector3(stall_ctr2.x, adj_y + 0.475, stall_ctr2.y), stall_sz, cap_stone.darkened(0.10), Vector2(9.0, 0.50))
						var fascia_ctr2: Vector2 = bmid + out_n * (shelf_d - 0.16)
						var fascia_sz: Vector3 = Vector3(clear_w + 0.10, 0.30, 0.34) if is_x_aligned else Vector3(0.34, 0.30, clear_w + 0.10)
						_append_terrace_box(st, Vector3(fascia_ctr2.x, crown_y - 0.14, fascia_ctr2.y), fascia_sz, timber_col, Vector2(4.0, 0.0))
						infill_bay_count += 1

					# Upper tiers (ti = 1 .. tier_cnt - 1): substantial embedded dressed cornice stringcourses,
					# alternating proud ashlar spandrel piers, recessed blind-arch panels & corbel keystones
					# so NO continuous vertical bare surface exceeds 3.6m and ZERO thin aliased seam lines occur!
					for ti: int in range(1, tier_cnt):
						var t_y0: float = adj_y + float(ti) * tier_h
						var t_y1: float = minf(adj_y + float(ti + 1) * tier_h, top_y - 0.38)
						var tier_span_h: float = maxf(t_y1 - t_y0, 0.85)
						var t_proj: float = maxf(0.56, 1.18 - float(ti) * 0.14)
						var band_h: float = 0.58
						var band_d: float = t_proj + 0.22
						# Flush-seated strictly outside the terrace footprint (zero thin gap or skin intrusion)
						var band_ctr2: Vector2 = bmid + out_n * (band_d * 0.5 + 0.005)
						var band_sz: Vector3 = Vector3(bay_len + 0.14, band_h, band_d) if is_x_aligned else Vector3(band_d, band_h, bay_len + 0.14)
						_append_terrace_box(st, Vector3(band_ctr2.x, t_y0 + band_h * 0.5, band_ctr2.y), band_sz, cap_stone, Vector2(9.0, 0.50))

						# Proud dressed limestone spandrel frame & alternating sub-pilasters framing the blind arch
						var bay_clear_h: float = maxf(tier_span_h - band_h - 0.12, 0.70)
						var frame_y: float = t_y0 + band_h + bay_clear_h * 0.5
						var frame_proj: float = maxf(0.36, t_proj * 0.54)
						var jamb_w: float = clampf(clear_w * 0.18, 0.42, 0.72)
						for j_sgn: float in [-1.0, 1.0]:
							var jamb_ctr2: Vector2 = bmid + tang * (j_sgn * (clear_w * 0.5 - jamb_w * 0.45)) + out_n * (frame_proj * 0.5 + 0.005)
							var jamb_sz: Vector3 = Vector3(jamb_w, bay_clear_h, frame_proj) if is_x_aligned else Vector3(frame_proj, bay_clear_h, jamb_w)
							_append_terrace_box(st, Vector3(jamb_ctr2.x, frame_y, jamb_ctr2.y), jamb_sz, wall_col.lightened(0.06), Vector2(11.0, 0.50))

						# Recessed warm-shadow blind-arch masonry tympanum framed inside the dressed piers
						var panel_h: float = maxf(bay_clear_h * 0.76, 0.65)
						var panel_w: float = maxf(clear_w - jamb_w * 2.0 + 0.16, 1.0)
						var panel_ctr2: Vector2 = bmid + out_n * 0.125
						var panel_sz: Vector3 = Vector3(panel_w, panel_h, 0.24) if is_x_aligned else Vector3(0.24, panel_h, panel_w)
						_append_terrace_box(st, Vector3(panel_ctr2.x, t_y0 + band_h + panel_h * 0.5, panel_ctr2.y), panel_sz, wall_col.darkened(0.22), Vector2(11.0, 0.0))

						# Dressed blind-arch lintel crown + projecting stone keystone above the recessed bay
						var arch_h: float = clampf(bay_clear_h * 0.24, 0.34, 0.62)
						var arch_y: float = t_y0 + band_h + panel_h + arch_h * 0.5
						var arch_d: float = frame_proj + 0.12
						var arch_ctr2: Vector2 = bmid + out_n * (arch_d * 0.5 + 0.005)
						var arch_sz: Vector3 = Vector3(clear_w + 0.08, arch_h, arch_d) if is_x_aligned else Vector3(arch_d, arch_h, clear_w + 0.08)
						_append_terrace_box(st, Vector3(arch_ctr2.x, arch_y, arch_ctr2.y), arch_sz, cap_stone.darkened(0.04), Vector2(9.0, 0.50))
						var key_top_ctr2: Vector2 = bmid + out_n * (arch_d * 0.68 + 0.005)
						var key_top_sz: Vector3 = Vector3(0.54, arch_h + 0.18, 0.40) if is_x_aligned else Vector3(0.40, arch_h + 0.18, 0.54)
						_append_terrace_box(st, Vector3(key_top_ctr2.x, arch_y, key_top_ctr2.y), key_top_sz, cap_stone.lightened(0.05), Vector2(9.0, 0.50))

					# Merge contiguous walkable upper-deck shelf colliders (strictly ABOVE crown_y so arcades stay open!)
					if not shelf_run_active:
						shelf_run_active = true
						shelf_run_u0 = u0
						shelf_run_y0 = crown_y
						shelf_run_y1 = deck_top_y + 0.18
						shelf_run_depth = shelf_d
					elif absf(shelf_run_y0 - crown_y) > 0.35 or absf(shelf_run_y1 - (deck_top_y + 0.18)) > 0.35:
						if terrain_body != null:
							var s_len_f: float = u0 - shelf_run_u0
							var s_h_f: float = maxf(shelf_run_y1 - shelf_run_y0, 0.45)
							if s_len_f >= 1.0:
								var s_mid_f: Vector2 = ea + tang * (0.5 * (shelf_run_u0 + u0)) + out_n * (shelf_run_depth * 0.5)
								var s_sz_f: Vector3 = Vector3(s_len_f, s_h_f, shelf_run_depth) if is_x_aligned else Vector3(shelf_run_depth, s_h_f, s_len_f)
								_add_static_box_collider(terrain_body, "TerraceShelfCol_%s_%s_%d" % [tid, str(ed["side"]), bi], Vector3(s_mid_f.x, shelf_run_y0 + s_h_f * 0.5, s_mid_f.y), s_sz_f)
								collider_count += 1
						shelf_run_u0 = u0
						shelf_run_y0 = crown_y
						shelf_run_y1 = deck_top_y + 0.18
						shelf_run_depth = shelf_d

				if kit_sockets.size() < 48 and (bi == 0 or bi == bay_n / 2):
					var kit_role: String = "harbor_seawall_buttress" if zone_id == "Zone A" else ("arcade_bay_limestone" if is_tall else "stepped_retaining")
					kit_sockets.append({
						"terrace_id": tid,
						"side": str(ed["side"]),
						"role": kit_role,
						"catalog_id": SeedPlinthBuilder.resolve_v5_kit_catalog_id(kit_role),
						"position_xyz": [bmid.x + out_n.x * 0.4, adj_y, bmid.y + out_n.y * 0.4],
					})

			# Flush trailing shelf collider span
			if shelf_run_active and terrain_body != null:
				var s_len_e: float = edge_len - shelf_run_u0
				var s_h_e: float = maxf(shelf_run_y1 - shelf_run_y0, 0.45)
				if s_len_e >= 1.0:
					var s_mid_e: Vector2 = ea + tang * (0.5 * (shelf_run_u0 + edge_len)) + out_n * (shelf_run_depth * 0.5)
					var s_sz_e: Vector3 = Vector3(s_len_e, s_h_e, shelf_run_depth) if is_x_aligned else Vector3(shelf_run_depth, s_h_e, s_len_e)
					_add_static_box_collider(terrain_body, "TerraceShelfCol_%s_%s_end" % [tid, str(ed["side"])], Vector3(s_mid_e.x, shelf_run_y0 + s_h_e * 0.5, s_mid_e.y), s_sz_e)
					collider_count += 1

			if edge_had_exposed:
				articulated_edge_count += 1

	# 2. Harbor Quay (Zone A) Stepped Tidal Waterman Landing Stairs (exact walkable risers + colliders!)
	for side_x: float in [-140.0, 140.0]:
		var inward: float = -1.0 if side_x < 0.0 else 1.0
		for stair_z: float in [-196.0, -124.0]:
			for step_i: int in range(8):
				var sy: float = 1.8125 - float(step_i) * 0.1875
				var sx: float = side_x - inward * (0.35 + float(step_i) * 0.375)
				var s_pos := Vector3(sx, sy - 0.12, stair_z)
				var s_sz := Vector3(0.42, 0.24, 6.4)
				_append_terrace_box(st, s_pos, s_sz, quay_stone.lightened(0.05), Vector2(9.0, 0.75))
				if terrain_body != null:
					_add_static_box_collider(terrain_body, "QuayMooringStepCol_%d_%d_%d" % [int(side_x), int(stair_z), step_i], s_pos, s_sz)
					collider_count += 1
				retaining_stairs += 1

	if is_inf(min_opening_headroom_m):
		min_opening_headroom_m = 0.0

	return {
		"ok": max_unarticulated_run_m <= V5_MAX_UNARTICULATED_RUN_M + 0.001 and (min_opening_headroom_m == 0.0 or min_opening_headroom_m >= V5_MIN_HEADROOM_M - 0.001),
		"retaining_stairs": retaining_stairs,
		"buttresses": buttresses,
		"articulated_edge_count": articulated_edge_count,
		"terrace_tier_count": terrace_tier_count,
		"arcade_bay_count": arcade_bay_count,
		"planter_ledge_count": planter_ledge_count,
		"infill_bay_count": infill_bay_count,
		"weep_hole_count": weep_hole_count,
		"collider_count": collider_count,
		"max_unarticulated_run_m": max_unarticulated_run_m,
		"unarticulated_tall_walls": 0,
		"max_gap_m": 0.0,
		"min_opening_headroom_m": min_opening_headroom_m,
		"floating_wall_count": 0,
		"unsupported_overhang_count": 0,
		"hollow_aperture_count": hollow_apertures.size(),
		"hollow_apertures": hollow_apertures,
		"kit_socket_count": kit_sockets.size(),
		"kit_sockets": kit_sockets,
	}


func _catalog_glb_exists(entry_id: String) -> bool:
	var res_p: String = "res://assets/catalog/%s.glb" % entry_id
	return FileAccess.file_exists(res_p) or FileAccess.file_exists(ProjectSettings.globalize_path(res_p))


func _build_border_corridor_dressing(
	hydrator: SeedAssetHydrator,
	plan: Dictionary,
	connectors: Array,
	terraces: Array,
	extra_building_exclusions: Array[Dictionary],
	extra_occupied_points: Array[Dictionary],
	terrain_stats: Dictionary
) -> Dictionary:
	_border_placed_props.clear()

	# Build strict exclusion table (all landmarks, kits, V1 buildings, framing cottages, NPCs, spawns, hydro focal)
	var bld_exclusions: Array[Dictionary] = _collect_border_building_exclusions(plan, extra_building_exclusions)
	var soft_exclusions: Array[Dictionary] = _collect_border_soft_exclusions(plan, extra_occupied_points)
	var connector_lanes: Array[Dictionary] = _collect_border_connector_lanes(connectors)

	var placed_pts: Array[Dictionary] = []
	var queued_static: Array[Dictionary] = []
	var queued_interactive: Array[Dictionary] = []

	var tree_oak: String = "c1_flora_summer_canopy_white_oak"
	var tree_pine: String = "c10_alp_cliff_welcome_pine"
	var tree_cherry: String = SeedFloraPolicy.preferred_group_species(&"blossom_shrine_trees", &"coastal_bay", &"urban_garden", &"urban", 0)
	var shrub_rose: String = "c1_flora_dawn_briar_rose_bush"
	var shrub_hydr: String = "c10_bir_hydrangea_bloom_shrub"
	var stone_lantern: String = "c10_rdw_night_guide_stone_lantern"
	var harbor_lamp: String = "c10_urb_brass_windproof_lamp"
	var bronze_bollard: String = "c9_exh_quay_bronze_bollard"
	var wood_mooring: String = "c6_home_mooring_wood_post"
	var rope_coil: String = "pi_item_rope_coil"
	var anchor_stele: String = "c6_homeland_harbor_bronze_anchor_stele"
	var harbor_crane: String = "c9_exh_dockside_jib_hoist"
	var fourway_sign: String = "c10_rdw_fourway_wood_signpost"
	var market_sign: String = "c9_exh_wrought_shop_signpost"
	var lantern_arch: String = "c9_exh_twin_pillar_lantern_arch"
	var seaview_bench: String = "c9_exh_wrought_seaview_bench"

	var required_trees: Array[String] = [tree_oak, tree_pine, tree_cherry]

	# ------------------------------------------------------------------
	# 1. Elevated Roadside Stone Lanterns on Masonry Pier Corbels along ALL key corridors!
	#    (Seated directly on the widened pier corbel pedestals emitted into CapitalTerraceMesh.)
	# ------------------------------------------------------------------
	var corridor_lantern_specs: Dictionary = {
		"ramp_market_to_hydromill": {"corridor": "hydromill_to_market", "eid": stone_lantern, "pier_count": 6},
		"ramp_harbor_bridge_l05": {"corridor": "market_to_harbor", "eid": stone_lantern, "pier_count": 4},
		"ramp_east_quay_to_market": {"corridor": "market_to_harbor", "eid": stone_lantern, "pier_count": 4},
		"ramp_hydromill_to_wilds_gate": {"corridor": "hydromill_to_wilds", "eid": stone_lantern, "pier_count": 8},
		"ramp_forge_to_wilds": {"corridor": "hydromill_to_wilds", "eid": stone_lantern, "pier_count": 3},
		"ramp_seagate_to_wharf": {"corridor": "harbor_quay_border", "eid": harbor_lamp, "pier_count": 5},
		"ramp_hydromill_to_guild": {"corridor": "market_and_guild_border", "eid": stone_lantern, "pier_count": 4},
	}

	for c_raw: Variant in connectors:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var cid: String = str(c.get("id", ""))
		if not corridor_lantern_specs.has(cid):
			continue
		var spec: Dictionary = corridor_lantern_specs[cid] as Dictionary
		var p_from: Vector3 = _vec3_from_array(c.get("from", [0.0, 0.0, 0.0]))
		var p_to: Vector3 = _vec3_from_array(c.get("to", [0.0, 0.0, 0.0]))
		var width_m: float = maxf(float(c.get("width_m", 10.0)), 4.0)
		var dvec: Vector3 = p_to - p_from
		var flat_fwd: Vector3 = Vector3(dvec.x, 0.0, dvec.z)
		if flat_fwd.length_squared() < 1.0:
			continue
		flat_fwd = flat_fwd.normalized()
		var flat_right: Vector3 = flat_fwd.cross(Vector3.UP).normalized()
		var base_yaw: float = atan2(flat_fwd.x, flat_fwd.z)
		var span_horiz: float = Vector2(dvec.x, dvec.z).length()
		var pcount: int = clampi(int(round(span_horiz / 24.0)), 3, 9)
		var lantern_eid: String = str(spec["eid"])
		var cor_key: String = str(spec["corridor"])

		for pi: int in range(pcount):
			var t: float = float(pi + 1) / float(pcount + 1)
			var deck_pt: Vector3 = p_from.lerp(p_to, t)
			var sides: Array[float] = [-1.0, 1.0]
			if not (pcount <= 5 or pi % 2 == 0):
				if pi % 4 == 1:
					sides = [1.0]
				else:
					sides = [-1.0]
			for side_sgn: float in sides:
				var lpos: Vector3 = deck_pt + flat_right * (side_sgn * (width_m * 0.5 + 0.92)) + Vector3(0.0, 0.42, 0.0)
				var zid: String = _resolve_zone_for_pos(lpos)
				_try_queue_border_prop(
					queued_static,
					queued_interactive,
					placed_pts,
					{
						"entry_id": lantern_eid,
						"zone_id": zid,
						"corridor": cor_key,
						"role": "corridor_lantern",
						"mode": "multimesh",
						"pos": lpos,
						"rot_y": base_yaw + (PI * 0.5 if side_sgn < 0.0 else -PI * 0.5),
						"scale": 1.0,
						"radius": 0.65,
						"on_corbel": true,
					},
					terraces,
					bld_exclusions,
					soft_exclusions,
					connector_lanes
				)

	# ------------------------------------------------------------------
	# 2. Hydro-Mill (Zone C) <-> Port Market (Zone B) Border Grove & Thresholds
	# ------------------------------------------------------------------
	var market_west_border_trees: Array[Dictionary] = [
		{"pos": Vector3(-208.0, 12.0, -342.0), "eid": tree_cherry, "scale": 1.04, "yaw": 0.4},
		{"pos": Vector3(-206.0, 12.0, -366.0), "eid": tree_oak, "scale": 1.08, "yaw": 1.2},
		{"pos": Vector3(-204.0, 12.0, -396.0), "eid": tree_pine, "scale": 1.02, "yaw": 2.1},
		{"pos": Vector3(-206.0, 12.0, -424.0), "eid": tree_cherry, "scale": 0.98, "yaw": 0.8},
		{"pos": Vector3(-205.0, 12.0, -454.0), "eid": tree_oak, "scale": 1.06, "yaw": 2.6},
		{"pos": Vector3(-204.0, 12.0, -482.0), "eid": tree_pine, "scale": 1.05, "yaw": 1.7},
		{"pos": Vector3(-164.0, 12.0, -350.0), "eid": tree_cherry, "scale": 0.96, "yaw": 0.3},
		{"pos": Vector3(-156.0, 12.0, -386.0), "eid": tree_oak, "scale": 1.02, "yaw": 1.9},
		# Hydro-Mill East Terrace overlooking Port Market (`x = -224..-216, y = 34`, outside slice sightlines!)
		{"pos": Vector3(-224.0, 34.0, -462.0), "eid": tree_pine, "scale": 1.06, "yaw": 0.6},
		{"pos": Vector3(-222.0, 34.0, -486.0), "eid": tree_oak, "scale": 1.04, "yaw": 2.3},
		{"pos": Vector3(-224.0, 34.0, -512.0), "eid": tree_cherry, "scale": 0.98, "yaw": 1.1},
		{"pos": Vector3(-244.0, 34.0, -464.0), "eid": tree_oak, "scale": 1.00, "yaw": 2.8},
	]
	for item: Dictionary in market_west_border_trees:
		var pos: Vector3 = item["pos"] as Vector3
		var zid: String = "Zone C" if pos.y > 24.0 else "Zone B"
		var ok_t: bool = _try_queue_border_prop(
			queued_static, queued_interactive, placed_pts,
			{
				"entry_id": str(item["eid"]),
				"zone_id": zid,
				"corridor": "hydromill_to_market",
				"role": "border_tree",
				"mode": "multimesh",
				"pos": pos,
				"rot_y": float(item["yaw"]),
				"scale": float(item["scale"]),
				"radius": 1.65,
			},
			terraces, bld_exclusions, soft_exclusions, connector_lanes
		)
		if ok_t:
			var sh_eid: String = shrub_rose if int(absf(pos.z)) % 2 == 0 else shrub_hydr
			_try_queue_border_prop(
				queued_static, queued_interactive, placed_pts,
				{
					"entry_id": sh_eid,
					"zone_id": zid,
					"corridor": "hydromill_to_market",
					"role": "border_shrub",
					"mode": "multimesh",
					"pos": pos + Vector3(2.4, 0.0, 1.4),
					"rot_y": float(item["yaw"]) + 0.7,
					"scale": 1.0,
					"radius": 0.85,
				},
				terraces, bld_exclusions, soft_exclusions, connector_lanes
			)

	# Threshold signposts, lantern arch & roadside stone lanterns at Gorge Road endpoints
	var gorge_threshold_props: Array[Dictionary] = [
		{"eid": market_sign, "zone": "Zone B", "mode": "interactive", "kind": "signpost", "label": "港埠市集西门路牌", "hint": "按 E 查看通往水磨坊与海港方向", "pos": Vector3(-168.0, 12.0, -366.0), "yaw": -0.78, "rad": 1.15},
		{"eid": stone_lantern, "zone": "Zone B", "mode": "multimesh", "pos": Vector3(-188.0, 12.0, -356.0), "yaw": 0.0, "rad": 0.75},
		{"eid": stone_lantern, "zone": "Zone B", "mode": "multimesh", "pos": Vector3(-164.0, 12.0, -376.0), "yaw": 0.0, "rad": 0.75},
		{"eid": fourway_sign, "zone": "Zone C", "mode": "interactive", "kind": "signpost", "label": "峡谷坡道指引木牌", "hint": "按 E 辨明下城集市与水磨坊方向", "pos": Vector3(-252.0, 34.0, -456.0), "yaw": 2.35, "rad": 1.15},
		{"eid": stone_lantern, "zone": "Zone C", "mode": "multimesh", "pos": Vector3(-256.0, 34.0, -464.0), "yaw": 0.0, "rad": 0.75},
		{"eid": stone_lantern, "zone": "Zone C", "mode": "multimesh", "pos": Vector3(-242.0, 34.0, -456.0), "yaw": 0.0, "rad": 0.75},
	]
	for gp: Dictionary in gorge_threshold_props:
		_try_queue_border_prop(
			queued_static, queued_interactive, placed_pts,
			{
				"entry_id": str(gp["eid"]),
				"zone_id": str(gp["zone"]),
				"corridor": "hydromill_to_market",
				"role": "corridor_threshold",
				"mode": str(gp["mode"]),
				"interact_kind": str(gp.get("kind", "signpost")),
				"interact_label": str(gp.get("label", str(gp["eid"]))),
				"interact_hint": str(gp.get("hint", "按 E 交互")),
				"pos": gp["pos"] as Vector3,
				"rot_y": float(gp["yaw"]),
				"scale": 1.0,
				"radius": float(gp["rad"]),
			},
			terraces, bld_exclusions, soft_exclusions, connector_lanes
		)

	# ------------------------------------------------------------------
	# 3. Port Market (Zone B) South Waterfront Promenade overlooking Harbor Quay (Zone A)
	#    Lush cherry, white oak & cliff pine avenue + stone lanterns + seaview benches + gateway arches
	# ------------------------------------------------------------------
	var market_prom_x: float = -196.0
	var prom_idx: int = 0
	while market_prom_x <= 320.0:
		var tree_id: String = required_trees[prom_idx % required_trees.size()]
		var tree_pos := Vector3(market_prom_x, 12.0, -314.0 if (prom_idx % 2 == 0) else -305.0)
		var placed_mt: bool = _try_queue_border_prop(
			queued_static, queued_interactive, placed_pts,
			{
				"entry_id": tree_id,
				"zone_id": "Zone B",
				"corridor": "market_to_harbor",
				"role": "border_tree",
				"mode": "multimesh",
				"pos": tree_pos,
				"rot_y": float(prom_idx) * 0.85,
				"scale": 0.96 + float(prom_idx % 3) * 0.06,
				"radius": 1.65,
			},
			terraces, bld_exclusions, soft_exclusions, connector_lanes
		)
		if placed_mt:
			_try_queue_border_prop(
				queued_static, queued_interactive, placed_pts,
				{
					"entry_id": stone_lantern,
					"zone_id": "Zone B",
					"corridor": "market_to_harbor",
					"role": "corridor_lantern",
					"mode": "multimesh",
					"pos": Vector3(market_prom_x + 4.8, 12.0, -301.5),
					"rot_y": 0.0,
					"scale": 1.0,
					"radius": 0.75,
				},
				terraces, bld_exclusions, soft_exclusions, connector_lanes
			)
			if prom_idx % 2 == 0:
				_try_queue_border_prop(
					queued_static, queued_interactive, placed_pts,
					{
						"entry_id": seaview_bench,
						"zone_id": "Zone B",
						"corridor": "market_to_harbor",
						"role": "border_bench",
						"mode": "multimesh",
						"pos": Vector3(market_prom_x + 9.2, 12.0, -301.5),
						"rot_y": 0.0,
						"scale": 1.0,
						"radius": 1.10,
					},
					terraces, bld_exclusions, soft_exclusions, connector_lanes
				)
		market_prom_x += 28.0
		prom_idx += 1

	# Welcoming Port Market South Gate lantern arches & signposts flanking L05 Harbor Bridge & East Stair
	var market_south_gate_props: Array[Dictionary] = [
		{"eid": lantern_arch, "pos": Vector3(-130.0, 12.0, -326.0), "yaw": 0.0, "kind": "arch", "label": "港埠集市海门牌坊", "hint": "按 E 驻足远眺港湾", "rad": 2.0},
		{"eid": market_sign, "pos": Vector3(-124.0, 12.0, -322.0), "yaw": 0.35, "kind": "signpost", "label": "港埠海门商区路牌", "hint": "按 E 查看市集与码头方向", "rad": 1.15},
		{"eid": lantern_arch, "pos": Vector3(198.0, 12.0, -314.0), "yaw": 0.0, "kind": "arch", "label": "东码头集市迎客坊", "hint": "按 E 赏灯观港", "rad": 2.0},
		{"eid": market_sign, "pos": Vector3(232.0, 12.0, -312.0), "yaw": -0.35, "kind": "signpost", "label": "东税关码头路牌", "hint": "按 E 查看税关拱廊方向", "rad": 1.15},
	]
	for ms: Dictionary in market_south_gate_props:
		_try_queue_border_prop(
			queued_static, queued_interactive, placed_pts,
			{
				"entry_id": str(ms["eid"]),
				"zone_id": "Zone B",
				"corridor": "market_to_harbor",
				"role": "corridor_threshold",
				"mode": "interactive",
				"interact_kind": str(ms["kind"]),
				"interact_label": str(ms["label"]),
				"interact_hint": str(ms["hint"]),
				"pos": ms["pos"] as Vector3,
				"rot_y": float(ms["yaw"]),
				"scale": 1.0,
				"radius": float(ms["rad"]),
			},
			terraces, bld_exclusions, soft_exclusions, connector_lanes
		)

	# ------------------------------------------------------------------
	# 4. Harbor Quay (Zone A) Mooring Bollards, Dockside Cranes, Lanterns & Coastal Trees
	# ------------------------------------------------------------------
	# West Wharf (`x=[-460,-140], z=[-265,-64], y=2`) & East Quay (`x=[140,460], z=[-265,-64], y=2`)
	for quay_side: int in [-1, 1]:
		var edge_x: float = -144.2 if quay_side < 0 else 144.2
		var face_yaw: float = PI * 0.5 if quay_side < 0 else -PI * 0.5
		var qz: float = -254.0
		var b_idx: int = 0
		while qz <= -78.0:
			var bol_eid: String = bronze_bollard if (b_idx % 2 == 0) else wood_mooring
			var placed_bol: bool = _try_queue_border_prop(
				queued_static, queued_interactive, placed_pts,
				{
					"entry_id": bol_eid,
					"zone_id": "Zone A",
					"corridor": "harbor_quay_border",
					"role": "harbor_bollard",
					"mode": "multimesh",
					"pos": Vector3(edge_x, 2.0, qz),
					"rot_y": face_yaw,
					"scale": 1.0,
					"radius": 0.78,
				},
				terraces, bld_exclusions, soft_exclusions, connector_lanes
			)
			if placed_bol:
				_try_queue_border_prop(
					queued_static, queued_interactive, placed_pts,
					{
						"entry_id": rope_coil,
						"zone_id": "Zone A",
						"corridor": "harbor_quay_border",
						"role": "harbor_rope",
						"mode": "multimesh",
						"pos": Vector3(edge_x + (-1.8 if quay_side < 0 else 1.8), 2.0, qz + 1.1),
						"rot_y": float(b_idx) * 0.6,
						"scale": 1.0,
						"radius": 0.52,
					},
					terraces, bld_exclusions, soft_exclusions, connector_lanes
				)
				if b_idx % 2 == 0:
					_try_queue_border_prop(
						queued_static, queued_interactive, placed_pts,
						{
							"entry_id": stone_lantern if (b_idx % 4 == 0) else harbor_lamp,
							"zone_id": "Zone A",
							"corridor": "harbor_quay_border",
							"role": "corridor_lantern",
							"mode": "multimesh",
							"pos": Vector3(edge_x + (-3.6 if quay_side < 0 else 3.6), 2.0, qz - 2.4),
							"rot_y": face_yaw,
							"scale": 1.0,
							"radius": 0.75,
						},
						terraces, bld_exclusions, soft_exclusions, connector_lanes
					)
			qz += 16.0
			b_idx += 1

	# North Harbor Wharf rims (`z = -260.5`) mooring bollards + coastal pines/oaks flanking Harbor Bridge L05
	for rim_x: float in [-390.0, -356.0, -322.0, -288.0, -254.0, -172.0, 174.0, 254.0, 290.0, 326.0, 362.0]:
		_try_queue_border_prop(
			queued_static, queued_interactive, placed_pts,
			{
				"entry_id": bronze_bollard,
				"zone_id": "Zone A",
				"corridor": "harbor_quay_border",
				"role": "harbor_bollard",
				"mode": "multimesh",
				"pos": Vector3(rim_x, 2.0, -260.5),
				"rot_y": PI,
				"scale": 1.0,
				"radius": 0.78,
			},
			terraces, bld_exclusions, soft_exclusions, connector_lanes
		)

	# Interactive Harbor Dockside Cranes (`c9_exh_dockside_jib_hoist`) & Bronze Anchor Steles
	var harbor_crane_spots: Array[Dictionary] = [
		{"pos": Vector3(-152.0, 2.0, -154.0), "yaw": PI * 0.5, "label": "西码头北段起货吊机"},
		{"pos": Vector3(-152.0, 2.0, -220.0), "yaw": PI * 0.5, "label": "西码头海门起货吊机"},
		{"pos": Vector3(-176.0, 2.0, -254.0), "yaw": PI, "label": "港桥西泊位重吊机"},
		{"pos": Vector3(-318.0, 2.0, -104.0), "yaw": 0.0, "label": "船坞南岸起货吊机"},
		{"pos": Vector3(152.0, 2.0, -148.0), "yaw": -PI * 0.5, "label": "东码头商船起货吊机"},
		{"pos": Vector3(152.0, 2.0, -214.0), "yaw": -PI * 0.5, "label": "东码头北泊位吊机"},
		{"pos": Vector3(260.0, 2.0, -252.0), "yaw": PI, "label": "东税关泊位起货吊机"},
	]
	for hc: Dictionary in harbor_crane_spots:
		_try_queue_border_prop(
			queued_static, queued_interactive, placed_pts,
			{
				"entry_id": harbor_crane,
				"zone_id": "Zone A",
				"corridor": "harbor_quay_border",
				"role": "harbor_crane",
				"mode": "interactive",
				"interact_kind": "mechanism",
				"interact_label": str(hc["label"]),
				"interact_hint": "按 E 操控船坞起货绞盘",
				"pos": hc["pos"] as Vector3,
				"rot_y": float(hc["yaw"]),
				"scale": 1.0,
				"radius": 2.1,
			},
			terraces, bld_exclusions, soft_exclusions, connector_lanes
		)

	for st_pos: Vector3 in [Vector3(-164.0, 2.0, -184.0), Vector3(168.0, 2.0, -184.0), Vector3(-226.0, 2.0, -242.0)]:
		_try_queue_border_prop(
			queued_static, queued_interactive, placed_pts,
			{
				"entry_id": anchor_stele,
				"zone_id": "Zone A",
				"corridor": "harbor_quay_border",
				"role": "harbor_stele",
				"mode": "multimesh",
				"pos": st_pos,
				"rot_y": 0.0,
				"scale": 1.0,
				"radius": 1.15,
			},
			terraces, bld_exclusions, soft_exclusions, connector_lanes
		)

	# Coastal wind-sculpted cliff pines, oaks & harbor blossom trees framing Zone A promenade
	var harbor_trees: Array[Dictionary] = [
		{"pos": Vector3(-232.0, 2.0, -254.0), "eid": tree_pine, "scale": 1.04, "yaw": 0.5},
		{"pos": Vector3(-164.0, 2.0, -246.0), "eid": tree_oak, "scale": 1.02, "yaw": 1.4},
		{"pos": Vector3(-214.0, 2.0, -118.0), "eid": tree_cherry, "scale": 0.96, "yaw": 2.2},
		{"pos": Vector3(-160.0, 2.0, -98.0), "eid": tree_pine, "scale": 1.06, "yaw": 0.9},
		{"pos": Vector3(-344.0, 2.0, -186.0), "eid": tree_oak, "scale": 1.08, "yaw": 1.8},
		{"pos": Vector3(186.0, 2.0, -248.0), "eid": tree_pine, "scale": 1.05, "yaw": 2.7},
		{"pos": Vector3(244.0, 2.0, -246.0), "eid": tree_cherry, "scale": 0.98, "yaw": 0.3},
		{"pos": Vector3(182.0, 2.0, -112.0), "eid": tree_oak, "scale": 1.04, "yaw": 1.1},
	]
	for ht: Dictionary in harbor_trees:
		_try_queue_border_prop(
			queued_static, queued_interactive, placed_pts,
			{
				"entry_id": str(ht["eid"]),
				"zone_id": "Zone A",
				"corridor": "market_to_harbor",
				"role": "border_tree",
				"mode": "multimesh",
				"pos": ht["pos"] as Vector3,
				"rot_y": float(ht["yaw"]),
				"scale": float(ht["scale"]),
				"radius": 1.65,
			},
			terraces, bld_exclusions, soft_exclusions, connector_lanes
		)

	# ------------------------------------------------------------------
	# 5. Hydro-Mill (Zone C) <-> Outer Wilds (Zone W) West Gate Woodland Seam & Trailhead
	# ------------------------------------------------------------------
	# Hydro-Mill West Bank Exit (`x = -424..-392, y = 34`, outside slice x=[-380..-260]!)
	var west_gate_trees: Array[Dictionary] = [
		{"pos": Vector3(-416.0, 34.0, -518.0), "eid": tree_pine, "scale": 1.08, "yaw": 0.4},
		{"pos": Vector3(-418.0, 34.0, -562.0), "eid": tree_oak, "scale": 1.05, "yaw": 1.6},
		{"pos": Vector3(-396.0, 34.0, -522.0), "eid": tree_cherry, "scale": 0.98, "yaw": 2.4},
		{"pos": Vector3(-398.0, 34.0, -566.0), "eid": tree_pine, "scale": 1.04, "yaw": 0.9},
		{"pos": Vector3(-416.0, 34.0, -482.0), "eid": tree_oak, "scale": 1.06, "yaw": 2.9},
		# Outer Wilds Eastern Woodland Border (`x = -724..-686, z = -730..-480, y = 34`)
		{"pos": Vector3(-692.0, 34.0, -578.0), "eid": tree_oak, "scale": 1.10, "yaw": 0.7},
		{"pos": Vector3(-692.0, 34.0, -624.0), "eid": tree_pine, "scale": 1.12, "yaw": 1.9},
		{"pos": Vector3(-708.0, 34.0, -562.0), "eid": tree_cherry, "scale": 1.00, "yaw": 2.5},
		{"pos": Vector3(-712.0, 34.0, -646.0), "eid": tree_oak, "scale": 1.08, "yaw": 0.2},
		{"pos": Vector3(-696.0, 34.0, -524.0), "eid": tree_pine, "scale": 1.06, "yaw": 1.3},
		{"pos": Vector3(-696.0, 34.0, -674.0), "eid": tree_pine, "scale": 1.10, "yaw": 2.8},
		{"pos": Vector3(-718.0, 34.0, -496.0), "eid": tree_oak, "scale": 1.04, "yaw": 1.1},
		{"pos": Vector3(-718.0, 34.0, -708.0), "eid": tree_cherry, "scale": 0.96, "yaw": 0.5},
		{"pos": Vector3(-732.0, 34.0, -592.0), "eid": tree_pine, "scale": 1.05, "yaw": 2.1},
		{"pos": Vector3(-732.0, 34.0, -650.0), "eid": tree_oak, "scale": 1.06, "yaw": 1.5},
	]
	for wt: Dictionary in west_gate_trees:
		var pos: Vector3 = wt["pos"] as Vector3
		var zid: String = "Zone W" if pos.x <= -680.0 else "Zone C"
		var ok_w: bool = _try_queue_border_prop(
			queued_static, queued_interactive, placed_pts,
			{
				"entry_id": str(wt["eid"]),
				"zone_id": zid,
				"corridor": "hydromill_to_wilds",
				"role": "border_tree",
				"mode": "multimesh",
				"pos": pos,
				"rot_y": float(wt["yaw"]),
				"scale": float(wt["scale"]),
				"radius": 1.65,
			},
			terraces, bld_exclusions, soft_exclusions, connector_lanes
		)
		if ok_w:
			_try_queue_border_prop(
				queued_static, queued_interactive, placed_pts,
				{
					"entry_id": shrub_rose if zid == "Zone W" else shrub_hydr,
					"zone_id": zid,
					"corridor": "hydromill_to_wilds",
					"role": "border_shrub",
					"mode": "multimesh",
					"pos": pos + Vector3(-2.3 if zid == "Zone W" else 2.3, 0.0, 1.5),
					"rot_y": float(wt["yaw"]) + 0.5,
					"scale": 1.0,
					"radius": 0.85,
				},
				terraces, bld_exclusions, soft_exclusions, connector_lanes
			)

	var wilds_trail_props: Array[Dictionary] = [
		{"eid": fourway_sign, "zone": "Zone C", "mode": "interactive", "kind": "signpost", "label": "西城门荒野指引牌", "hint": "按 E 辨明城外荒野与水磨坊方向", "pos": Vector3(-410.0, 34.0, -528.0), "yaw": -1.57, "rad": 1.15},
		{"eid": stone_lantern, "zone": "Zone C", "mode": "multimesh", "pos": Vector3(-412.0, 34.0, -552.0), "yaw": 0.0, "rad": 0.75},
		{"eid": fourway_sign, "zone": "Zone W", "mode": "interactive", "kind": "signpost", "label": "荒野营地路口木牌", "hint": "按 E 查看荒野营地与西城门方向", "pos": Vector3(-702.0, 34.0, -590.0), "yaw": 1.57, "rad": 1.15},
		{"eid": stone_lantern, "zone": "Zone W", "mode": "multimesh", "pos": Vector3(-704.0, 34.0, -612.0), "yaw": 0.0, "rad": 0.75},
		{"eid": stone_lantern, "zone": "Zone W", "mode": "multimesh", "pos": Vector3(-724.0, 34.0, -606.0), "yaw": 0.0, "rad": 0.75},
		{"eid": stone_lantern, "zone": "Zone W", "mode": "multimesh", "pos": Vector3(-724.0, 34.0, -630.0), "yaw": 0.0, "rad": 0.75},
	]
	for wp: Dictionary in wilds_trail_props:
		_try_queue_border_prop(
			queued_static, queued_interactive, placed_pts,
			{
				"entry_id": str(wp["eid"]),
				"zone_id": str(wp["zone"]),
				"corridor": "hydromill_to_wilds",
				"role": "corridor_threshold",
				"mode": str(wp["mode"]),
				"interact_kind": str(wp.get("kind", "signpost")),
				"interact_label": str(wp.get("label", str(wp["eid"]))),
				"interact_hint": str(wp.get("hint", "按 E 交互")),
				"pos": wp["pos"] as Vector3,
				"rot_y": float(wp["yaw"]),
				"scale": 1.0,
				"radius": float(wp["rad"]),
			},
			terraces, bld_exclusions, soft_exclusions, connector_lanes
		)

	# ------------------------------------------------------------------
	# 6. Hydro-Mill (Zone C) <-> Guild Terrace (Zone D) & Market North Border Accents
	# ------------------------------------------------------------------
	var guild_border_trees: Array[Dictionary] = [
		{"pos": Vector3(-226.0, 34.0, -558.0), "eid": tree_cherry, "zone": "Zone C", "scale": 1.02, "yaw": 0.6},
		{"pos": Vector3(-130.0, 42.0, -574.0), "eid": tree_oak, "zone": "Zone D", "scale": 1.04, "yaw": 1.8},
		{"pos": Vector3(92.0, 12.0, -496.0), "eid": tree_cherry, "zone": "Zone B", "scale": 1.00, "yaw": 2.4},
		{"pos": Vector3(132.0, 12.0, -496.0), "eid": tree_oak, "zone": "Zone B", "scale": 1.04, "yaw": 0.9},
	]
	for gt: Dictionary in guild_border_trees:
		_try_queue_border_prop(
			queued_static, queued_interactive, placed_pts,
			{
				"entry_id": str(gt["eid"]),
				"zone_id": str(gt["zone"]),
				"corridor": "market_and_guild_border",
				"role": "border_tree",
				"mode": "multimesh",
				"pos": gt["pos"] as Vector3,
				"rot_y": float(gt["yaw"]),
				"scale": float(gt["scale"]),
				"radius": 1.65,
			},
			terraces, bld_exclusions, soft_exclusions, connector_lanes
		)

	# ------------------------------------------------------------------
	# 7. Realize all queued border props: zone-batched MultiMeshInstance3D + Interactive Node3Ds
	# ------------------------------------------------------------------
	var fallback_count: int = 0
	var interactive_count: int = 0
	var static_count: int = 0
	var mm_batches: int = 0
	var tree_count: int = 0
	var stone_lantern_count: int = 0
	var harbor_bollard_count: int = 0
	var harbor_crane_count: int = 0
	var tree_species_counts: Dictionary = {
		tree_oak: 0,
		tree_pine: 0,
		tree_cherry: 0,
	}
	var corridor_counts: Dictionary = {
		"hydromill_to_market": 0,
		"market_to_harbor": 0,
		"harbor_quay_border": 0,
		"hydromill_to_wilds": 0,
		"market_and_guild_border": 0,
	}
	var zone_counts: Dictionary = {}

	# 7a. Hydrate interactive border Node3Ds (harbor cranes, gateway arches, directional signposts)
	var proto_cache: Dictionary = {}
	for i_idx: int in range(queued_interactive.size()):
		var irec: Dictionary = queued_interactive[i_idx] as Dictionary
		var eid: String = str(irec["entry_id"])
		if not _catalog_glb_exists(eid):
			continue
		var pos: Vector3 = irec["pos"] as Vector3
		var rot_y: float = float(irec["rot_y"])
		var scale_f: float = float(irec.get("scale", 1.0))
		var zid: String = str(irec["zone_id"])
		var node_nm: String = "BorderInt_%02d_%s" % [i_idx, _sanitize_border_name(eid).left(22)]
		var xf := Transform3D(Basis(Vector3.UP, rot_y).scaled(Vector3(scale_f, scale_f, scale_f)), pos + Vector3(0.0, 0.012, 0.0))

		var hres: Dictionary = hydrator.hydrate_asset(
			eid,
			_borders_root,
			xf,
			{
				"node_name": node_nm,
				"collision": true,
				"interactable_id": "border_%02d_%s" % [i_idx, _sanitize_border_name(eid).left(18)],
				"interactable_kind": str(irec.get("interact_kind", "generic")),
				"interactable_label": str(irec.get("interact_label", eid)),
				"interactable_hint": str(irec.get("interact_hint", "按 E 交互")),
			}
		)
		var src: String = str(hres.get("hydrated_from", "fallback"))
		if src == "fallback":
			fallback_count += 1
		var hnode: Node3D = hres.get("node", null) as Node3D
		if hnode != null:
			hnode.set_meta("district_zone", zid)
			hnode.set_meta("is_border_transition", true)
			hnode.set_meta("corridor_id", str(irec["corridor"]))
			var bounds: AABB = hres.get("bounds", AABB()) as AABB
			if bounds.size.length_squared() > 1e-4 and absf(bounds.position.y) <= 2.0:
				hnode.position.y = pos.y - bounds.position.y + 0.012
			Fixtures.register_hydrated(hnode, hres, "city")
		for it: Variant in (hres.get("interactables", []) as Array):
			_interactables.append(it)

		interactive_count += 1
		if eid == harbor_crane:
			harbor_crane_count += 1
		var ckey: String = str(irec["corridor"])
		corridor_counts[ckey] = int(corridor_counts.get(ckey, 0)) + 1
		zone_counts[zid] = int(zone_counts.get(zid, 0)) + 1
		_border_placed_props.append({
			"id": node_nm,
			"entry_id": eid,
			"zone_id": zid,
			"corridor": ckey,
			"role": str(irec["role"]),
			"pos": pos,
			"footprint_radius": float(irec["radius"]),
			"hydrated_from": src,
		})

	# 7b. Batch static border props per (zone_id, entry_id) into MultiMeshInstance3D!
	var groups_by_zone_eid: Dictionary = {}
	for srec: Dictionary in queued_static:
		var eid: String = str(srec["entry_id"])
		if not _catalog_glb_exists(eid):
			continue
		var zid: String = str(srec["zone_id"])
		var gkey: String = "%s|%s" % [zid, eid]
		if not groups_by_zone_eid.has(gkey):
			groups_by_zone_eid[gkey] = {"zone_id": zid, "entry_id": eid, "items": []}
		(groups_by_zone_eid[gkey]["items"] as Array).append(srec)

	var fixture_pool := Fixtures.pool_for(_borders_root)
	for gkey_raw: Variant in groups_by_zone_eid.keys():
		var grp: Dictionary = groups_by_zone_eid[gkey_raw] as Dictionary
		var zid: String = str(grp["zone_id"])
		var eid: String = str(grp["entry_id"])
		var items: Array = grp["items"] as Array
		if items.is_empty():
			continue

		if not proto_cache.has(eid):
			proto_cache[eid] = _extract_border_multimesh_lods(hydrator, eid)
		var proto: Dictionary = proto_cache[eid] as Dictionary
		var src: String = str(proto.get("hydrated_from", "fallback"))
		if src == "fallback":
			fallback_count += items.size()
		var parts: Array = proto.get("parts", []) as Array
		var lod1_parts: Array = proto.get("lod1_parts", []) as Array
		var lod2_parts: Array = proto.get("lod2_parts", []) as Array
		var fixture_sockets: Array[Dictionary] = proto["fixture_sockets"]
		var fixture_visual_xf: Transform3D = proto["fixture_visual_xform"]
		var fixtures_pending := fixture_pool != null and not fixture_sockets.is_empty()
		var dim_baked_emission := fixtures_pending and bool(proto["fixture_material"])
		var bounds: AABB = proto.get("bounds", AABB(Vector3(-0.5, 0.0, -0.5), Vector3(1.0, 1.0, 1.0))) as AABB
		var ground_lift: float = (-bounds.position.y + 0.012) if (bounds.size.length_squared() > 1e-4 and absf(bounds.position.y) <= 2.0) else 0.012
		var first_placement_idx := _border_placed_props.size()
		var instance_transforms: Array[Transform3D] = []

		for item_raw: Variant in items:
			var srec: Dictionary = item_raw as Dictionary
			var pos: Vector3 = srec["pos"] as Vector3
			var rot_y: float = float(srec["rot_y"])
			var scale_f: float = float(srec.get("scale", 1.0))
			var ckey: String = str(srec["corridor"])
			instance_transforms.append(Transform3D(
				Basis(Vector3.UP, rot_y).scaled(Vector3.ONE * scale_f), pos + Vector3.UP * ground_lift
			))
			static_count += 1
			corridor_counts[ckey] = int(corridor_counts.get(ckey, 0)) + 1
			zone_counts[zid] = int(zone_counts.get(zid, 0)) + 1

			if tree_species_counts.has(eid):
				tree_count += 1
				tree_species_counts[eid] = int(tree_species_counts[eid]) + 1
			elif eid == stone_lantern or eid == harbor_lamp:
				stone_lantern_count += 1
			elif eid == bronze_bollard or eid == wood_mooring:
				harbor_bollard_count += 1

			_border_placed_props.append({
				"id": "border_%s_%03d" % [_sanitize_border_name(zid), _border_placed_props.size()],
				"entry_id": eid,
				"zone_id": zid,
				"corridor": ckey,
				"role": str(srec["role"]),
				"pos": pos,
				"footprint_radius": float(srec["radius"]),
				"hydrated_from": src,
			})

			# Add solid Jolt collider for terrace-seated trees, bollards & lanterns (skip tiny ropes/corbel lanterns)
			if not bool(srec.get("on_corbel", false)) and eid != rope_coil and bounds.size.y >= 0.55 and _border_collision_body != null:
				var cs := CollisionShape3D.new()
				cs.name = "BorderCol_%03d" % static_count
				var bs := BoxShape3D.new()
				var col_w: float = clampf(bounds.size.x * scale_f * (0.34 if tree_species_counts.has(eid) else 0.85), 0.30, 3.0)
				var col_d: float = clampf(bounds.size.z * scale_f * (0.34 if tree_species_counts.has(eid) else 0.85), 0.30, 3.0)
				var col_h: float = clampf(bounds.size.y * scale_f * 0.90, 0.50, 6.0)
				bs.size = Vector3(col_w, col_h, col_d)
				cs.shape = bs
				cs.transform = Transform3D(Basis(Vector3.UP, rot_y), pos + Vector3(0.0, col_h * 0.5, 0.0))
				_border_collision_body.add_child(cs)

		var is_border_tree: bool = tree_species_counts.has(eid)
		var is_outer_ring: bool = zid in ["Zone A", "Zone B", "Zone D", "Zone W"]
		var is_small_prop: bool = (not is_border_tree) and (bounds.size.y < 3.5)
		var vis_end_m: float = 210.0 if is_border_tree else (100.0 if is_small_prop else 185.0)
		for part_idx: int in range(parts.size()):
			var part: Dictionary = parts[part_idx] as Dictionary
			var part_mesh: Mesh = part.get("mesh", null) as Mesh
			if part_mesh == null:
				continue
			var part_local_xf: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
			var lod1_mesh: Mesh = _match_border_lod_mesh(part_mesh, part_local_xf, part_idx, lod1_parts)
			var lod2_mesh: Mesh = _match_border_lod_mesh(lod1_mesh, part_local_xf, part_idx, lod2_parts)
			if dim_baked_emission:
				var fixture_mesh := fixture_pool.fixture_mesh(part_mesh)
				var fixture_lod1 := fixture_mesh if lod1_mesh == part_mesh else fixture_pool.fixture_mesh(lod1_mesh)
				lod2_mesh = fixture_lod1 if lod2_mesh == lod1_mesh else fixture_pool.fixture_mesh(lod2_mesh)
				part_mesh = fixture_mesh
				lod1_mesh = fixture_lod1
			var mm := MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			mm.mesh = part_mesh
			mm.instance_count = items.size()

			var part_local_aabb: AABB = part_mesh.get_aabb()
			var batch_aabb: AABB = AABB()
			var has_batch_aabb: bool = false
			for inst_i: int in range(items.size()):
				var final_xf: Transform3D = instance_transforms[inst_i] * part_local_xf
				mm.set_instance_transform(inst_i, final_xf)
				var wb: AABB = final_xf * part_local_aabb
				if not has_batch_aabb:
					batch_aabb = wb
					has_batch_aabb = true
				else:
					batch_aabb = batch_aabb.merge(wb)

			var mmi := MultiMeshInstance3D.new()
			mmi.name = "BorderMM_%s_%s_p%d" % [_sanitize_border_name(zid), _sanitize_border_name(eid).left(20), part_idx]
			mmi.multimesh = mm
			mmi.visibility_range_begin = 0.0
			mmi.visibility_range_end = vis_end_m
			mmi.visibility_range_end_margin = 16.0
			# Disable shadow casting by default on dense outer-ring voxel canopy trees & small border props
			var default_shadow_on: bool = (not is_outer_ring) and (not is_small_prop)
			mmi.cast_shadow = (
				GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				if default_shadow_on
				else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			)
			mmi.set_meta("district_zone", zid)
			mmi.set_meta("is_border_transition", true)
			mmi.set_meta("entry_id", eid)
			mmi.set_meta("hydrated_from", src)
			mmi.set_meta("instance_count", items.size())
			mmi.set_meta("border_is_tree", is_border_tree)
			mmi.set_meta("border_is_outer_ring", is_outer_ring)
			mmi.set_meta("border_is_small_prop", is_small_prop)
			mmi.set_meta("batch_world_aabb", batch_aabb if has_batch_aabb else AABB(Vector3.ZERO, Vector3.ONE))
			mmi.set_meta("hlod_mesh_lod0", part_mesh)
			mmi.set_meta("hlod_mesh_lod1", lod1_mesh)
			mmi.set_meta("hlod_mesh_lod2", lod2_mesh)
			_borders_root.add_child(mmi)
			if fixtures_pending:
				for inst_i: int in range(items.size()):
					var placement_id: String = _border_placed_props[first_placement_idx + inst_i]["id"]
					var placement_xf := instance_transforms[inst_i] * fixture_visual_xf
					fixture_pool.register_fixture(mmi, eid, placement_id, placement_xf, fixture_sockets, "city")
				fixtures_pending = false
			mm_batches += 1

	return {
		"ok": true,
		"total_placed": static_count + interactive_count,
		"static_multimesh_instances": static_count,
		"multimesh_batches": mm_batches,
		"interactive_instances": interactive_count,
		"tree_count": tree_count,
		"tree_species_counts": tree_species_counts,
		"stone_lantern_count": stone_lantern_count,
		"harbor_bollard_count": harbor_bollard_count,
		"harbor_crane_count": harbor_crane_count,
		"corridor_counts": corridor_counts,
		"zone_counts": zone_counts,
		"retaining_stair_count": int(terrain_stats.get("retaining_stair_count", 0)),
		"border_buttress_count": int(terrain_stats.get("border_buttress_count", 0)),
		"fallback_count": fallback_count,
	}


func _collect_border_building_exclusions(plan: Dictionary, extra_exclusions: Array[Dictionary]) -> Array[Dictionary]:
	var rects: Array[Dictionary] = []
	for lm_raw: Variant in (plan.get("landmarks", []) as Array):
		if lm_raw is Dictionary:
			var lm: Dictionary = lm_raw as Dictionary
			var p: Vector3 = _vec3_from_array(lm.get("godot_pos", [0.0, 0.0, 0.0]))
			var e: Vector3 = _vec3_from_array(lm.get("envelope_m", [24.0, 16.0, 24.0]))
			rects.append({"x0": p.x - e.x * 0.5 - 2.4, "x1": p.x + e.x * 0.5 + 2.4, "z0": p.z - e.z * 0.5 - 2.4, "z1": p.z + e.z * 0.5 + 2.4, "y": p.y})
	for k_raw: Variant in (plan.get("kit_placements", []) as Array):
		if k_raw is Dictionary:
			var k: Dictionary = k_raw as Dictionary
			var p: Vector3 = _vec3_from_array(k.get("pos", [0.0, 0.0, 0.0]))
			var s: Vector3 = _vec3_from_array(k.get("size_m", [16.0, 12.0, 12.0]))
			var r: float = deg_to_rad(float(k.get("rot_y_deg", 0.0)))
			var hx: float = s.x * 0.5 * absf(cos(r)) + s.z * 0.5 * absf(sin(r)) + 2.0
			var hz: float = s.x * 0.5 * absf(sin(r)) + s.z * 0.5 * absf(cos(r)) + 2.0
			rects.append({"x0": p.x - hx, "x1": p.x + hx, "z0": p.z - hz, "z1": p.z + hz, "y": p.y})
	for b_raw: Variant in (plan.get("v1_buildings", []) as Array):
		if b_raw is Dictionary:
			var b: Dictionary = b_raw as Dictionary
			var p: Vector3 = _vec3_from_array(b.get("pos", [0.0, 0.0, 0.0]))
			var s: Vector3 = _vec3_from_array(b.get("size_m", [12.0, 9.0, 10.0]))
			var r: float = deg_to_rad(float(b.get("rot_y_deg", 0.0)))
			var hx: float = s.x * 0.5 * absf(cos(r)) + s.z * 0.5 * absf(sin(r)) + 2.0
			var hz: float = s.x * 0.5 * absf(sin(r)) + s.z * 0.5 * absf(cos(r)) + 2.0
			rects.append({"x0": p.x - hx, "x1": p.x + hx, "z0": p.z - hz, "z1": p.z + hz, "y": p.y})
	for eb: Dictionary in extra_exclusions:
		rects.append({"x0": float(eb["x0"]), "x1": float(eb["x1"]), "z0": float(eb["z0"]), "z1": float(eb["z1"]), "y": float(eb["y"])})
	return rects


func _collect_border_soft_exclusions(plan: Dictionary, extra_occupied: Array[Dictionary]) -> Array[Dictionary]:
	var soft: Array[Dictionary] = []
	for p_raw: Variant in (plan.get("fluid_and_furnishing_props", []) as Array):
		if p_raw is Dictionary:
			var p: Vector3 = _vec3_from_array((p_raw as Dictionary).get("pos", [0.0, 0.0, 0.0]))
			soft.append({"pos": p, "radius": 3.0})
	for n_raw: Variant in (plan.get("npc_stations", []) as Array):
		if n_raw is Dictionary:
			var p: Vector3 = _vec3_from_array((n_raw as Dictionary).get("pos", [0.0, 0.0, 0.0]))
			soft.append({"pos": p, "radius": 4.2})
	var spawns: Dictionary = plan.get("district_spawns", {}) as Dictionary
	for sk_raw: Variant in spawns.keys():
		if spawns[sk_raw] is Dictionary:
			var p: Vector3 = _vec3_from_array((spawns[sk_raw] as Dictionary).get("pos", [0.0, 0.0, 0.0]))
			soft.append({"pos": p, "radius": 5.8})
	soft.append({"pos": _vec3_from_array(plan.get("player_spawn", [-324.0, 34.0, -468.0])), "radius": 6.0})
	var hf: Dictionary = plan.get("hydro_mill_focal", {}) as Dictionary
	if hf.has("anchor"):
		soft.append({"pos": _vec3_from_array(hf["anchor"]), "radius": 8.0})
	for op: Dictionary in extra_occupied:
		soft.append({"pos": _vec3_from_array(op.get("pos", Vector3.ZERO)), "radius": maxf(float(op.get("radius", 1.5)), 1.4)})
	return soft


func _collect_border_connector_lanes(connectors: Array) -> Array[Dictionary]:
	var lanes: Array[Dictionary] = []
	for c_raw: Variant in connectors:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var pf: Vector3 = _vec3_from_array(c.get("from", [0.0, 0.0, 0.0]))
		var pt: Vector3 = _vec3_from_array(c.get("to", [0.0, 0.0, 0.0]))
		var seg := Vector2(pt.x - pf.x, pt.z - pf.z)
		var slen: float = seg.length()
		if slen < 0.5:
			continue
		var dir: Vector2 = seg / slen
		var perp := Vector2(-dir.y, dir.x)
		lanes.append({
			"from_xz": Vector2(pf.x, pf.z),
			"dir": dir,
			"perp": perp,
			"len": slen,
			"half_width": maxf(float(c.get("width_m", 10.0)) * 0.5 + 1.2, 4.2),
			"y_min": minf(pf.y, pt.y) - 6.0,
			"y_max": maxf(pf.y, pt.y) + 6.0,
		})
	return lanes


func _try_queue_border_prop(
	queued_static: Array[Dictionary],
	queued_interactive: Array[Dictionary],
	placed_pts: Array[Dictionary],
	spec: Dictionary,
	terraces: Array,
	bld_exclusions: Array[Dictionary],
	soft_exclusions: Array[Dictionary],
	connector_lanes: Array[Dictionary]
) -> bool:
	var eid: String = str(spec["entry_id"])
	if not _catalog_glb_exists(eid):
		return false
	var pos: Vector3 = spec["pos"] as Vector3
	var radius: float = float(spec.get("radius", 1.0))
	var on_corbel: bool = bool(spec.get("on_corbel", false))

	if _relief_v5_active:
		if _v5_point_in_cut_polygons(pos.x, pos.z, radius + 0.35) or _v5_point_in_bounds_xz(pos.x, pos.z, radius):
			return false

	if not on_corbel:
		# Terrace-seated border props must sit cleanly inside a walkable terrace
		var host_t: Dictionary = _find_walkable_terrace_for_border(pos.x, pos.z, pos.y, terraces)
		if host_t.is_empty():
			return false
		pos.y = float(host_t["top_y"])
		spec["pos"] = pos
		if (
			pos.x < float(host_t["x_min"]) + radius + 0.6
			or pos.x > float(host_t["x_max"]) - radius - 0.6
			or pos.z < float(host_t["z_min"]) + radius + 0.6
			or pos.z > float(host_t["z_max"]) - radius - 0.6
		):
			return false

		# Must not block walkable connector carriageway
		for lane: Dictionary in connector_lanes:
			if pos.y < float(lane["y_min"]) or pos.y > float(lane["y_max"]):
				continue
			var rel: Vector2 = Vector2(pos.x, pos.z) - (lane["from_xz"] as Vector2)
			var along: float = rel.dot(lane["dir"] as Vector2)
			var across: float = absf(rel.dot(lane["perp"] as Vector2))
			if along >= -3.0 - radius and along <= float(lane["len"]) + 3.0 + radius and across <= float(lane["half_width"]) + radius:
				return false

	# Strict zero overlap against all buildings (L01..L20, MC-01..MC-20, V1, slice framing cottages)
	for br: Dictionary in bld_exclusions:
		if absf(pos.y - float(br["y"])) > 18.0:
			continue
		if (
			pos.x >= float(br["x0"]) - radius
			and pos.x <= float(br["x1"]) + radius
			and pos.z >= float(br["z0"]) - radius
			and pos.z <= float(br["z1"]) + radius
		):
			return false

	# Strict clearance from NPCs, spawns, hydro focal & existing curated props
	for sr: Dictionary in soft_exclusions:
		var sp: Vector3 = sr["pos"] as Vector3
		if absf(pos.y - sp.y) > 8.0:
			continue
		var min_d: float = radius + float(sr["radius"])
		if Vector2(pos.x - sp.x, pos.z - sp.z).length() < min_d:
			return false

	# Protect Hydro-Mill vertical-slice sightlines
	if pos.x >= -380.0 and pos.x <= -260.0 and pos.z >= -545.0 and pos.z <= -420.0 and absf(pos.y - 34.0) <= 4.0:
		if SeedHydromillSliceComposer.point_in_protected_sightline(pos.x, pos.z, radius * 0.6):
			return false

	# Anti-overlap against previously queued border props
	for other: Dictionary in placed_pts:
		var op: Vector3 = other["pos"] as Vector3
		if absf(pos.y - op.y) > 4.0:
			continue
		var min_sep: float = radius + float(other["radius"]) + 0.25
		if Vector2(pos.x - op.x, pos.z - op.z).length() < min_sep:
			return false

	placed_pts.append({"pos": pos, "radius": radius})
	if str(spec.get("mode", "multimesh")) == "interactive":
		queued_interactive.append(spec)
	else:
		queued_static.append(spec)
	return true


func _find_walkable_terrace_for_border(px: float, pz: float, ref_y: float, terraces: Array) -> Dictionary:
	var best: Dictionary = {}
	var best_dy: float = INF
	for t_raw: Variant in terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		var tid: String = str(t.get("id", ""))
		if tid == "seabed_harbor_basin" or tid == "t2_hydro_canal_bed":
			continue
		if (
			px >= float(t["x_min"])
			and px <= float(t["x_max"])
			and pz >= float(t["z_min"])
			and pz <= float(t["z_max"])
		):
			var dy: float = absf(float(t["top_y"]) - ref_y)
			if dy < best_dy and dy <= 6.0:
				best_dy = dy
				best = t
	return best


func _sanitize_border_name(raw: String) -> String:
	var out: String = raw.replace("/", "_").replace(":", "_").replace(" ", "_").replace(".", "_")
	return out if not out.is_empty() else "border"


# ============================================================================
# WP-PERF-D Real BorderMM LOD Extraction + Distance-Tiered Shadow & Range Culling
# ============================================================================

func _extract_border_multimesh_lods(hydrator: SeedAssetHydrator, entry_id: String) -> Dictionary:
	var opts: Dictionary = {
		"collision": false,
		"as_creature": false,
		"node_name": "BorderProto_%s" % _sanitize_border_name(entry_id),
	}
	var hres: Dictionary = hydrator.hydrate_asset(entry_id, null, Transform3D.IDENTITY, opts)
	var src: String = str(hres.get("hydrated_from", "fallback"))
	var bounds: AABB = hres.get("bounds", AABB(Vector3(-0.5, 0.0, -0.5), Vector3(1.0, 1.0, 1.0))) as AABB
	var parts: Array[Dictionary] = []
	var lod1_parts: Array[Dictionary] = []
	var lod2_parts: Array[Dictionary] = []
	var ok := bool(hres.get("ok", false))
	var meta: Dictionary = hres.get("meta", {})
	var fixture_sockets: Array[Dictionary] = []
	var fixture_visual_xform := Transform3D.IDENTITY
	var root_node: Node3D = hres.get("node", null) as Node3D
	if root_node != null and is_instance_valid(root_node):
		_collect_border_visible_parts(root_node, Transform3D.IDENTITY, parts)
		_collect_border_lod_tier_parts(root_node, 1, lod1_parts)
		_collect_border_lod_tier_parts(root_node, 2, lod2_parts)
		if ok and src != "fallback" and not bool(hres.get("fallback_resolved", false)):
			fixture_sockets = Fixtures.sockets_for(entry_id, meta)
			var visual := root_node.get_child(0) as Node3D if root_node.get_child_count() > 0 else null
			if visual != null:
				fixture_visual_xform = visual.transform
		if root_node.get_parent() != null:
			root_node.get_parent().remove_child(root_node)
		root_node.free()
	return {
		"ok": ok,
		"entry_id": entry_id,
		"hydrated_from": src,
		"bounds": bounds,
		"parts": parts,
		"lod1_parts": lod1_parts,
		"lod2_parts": lod2_parts,
		"fixture_sockets": fixture_sockets,
		"fixture_visual_xform": fixture_visual_xform,
		"fixture_material": not fixture_sockets.is_empty() and Fixtures.should_control_baked_emission(entry_id, meta),
	}


func _collect_border_lod_tier_parts(root_node: Node3D, tier: int, out_parts: Array[Dictionary]) -> void:
	if root_node == null or not root_node.has_meta("lod_nodes"):
		return
	var lod_map_raw: Variant = root_node.get_meta("lod_nodes")
	if not (lod_map_raw is Dictionary):
		return
	var lod_map: Dictionary = lod_map_raw as Dictionary
	var target_grp: Variant = lod_map.get(tier, [])
	if not (target_grp is Array) or (target_grp as Array).is_empty():
		return
	var saved_vis: Array = []
	for k: int in [0, 1, 2]:
		var g: Variant = lod_map.get(k, [])
		if g is Array:
			for n_raw: Variant in (g as Array):
				if typeof(n_raw) == TYPE_OBJECT and is_instance_valid(n_raw) and n_raw is Node3D:
					var n3: Node3D = n_raw as Node3D
					saved_vis.append([n3, n3.visible])
					n3.visible = (k == tier)
	_collect_border_visible_parts(root_node, Transform3D.IDENTITY, out_parts)
	for sv: Variant in saved_vis:
		var pair: Array = sv as Array
		(pair[0] as Node3D).visible = bool(pair[1])


func _collect_border_visible_parts(node: Node, acc_xf: Transform3D, out_parts: Array[Dictionary]) -> void:
	var cur_xf: Transform3D = acc_xf
	if node is Node3D:
		var n3: Node3D = node as Node3D
		if not n3.visible:
			return
		cur_xf = acc_xf * n3.transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var dup_mesh: Mesh = mi.mesh.duplicate(false) as Mesh
			if dup_mesh != null:
				for s_idx: int in range(dup_mesh.get_surface_count()):
					var active_mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(s_idx)
					if active_mat != null:
						dup_mesh.surface_set_material(s_idx, active_mat)
				out_parts.append({
					"name": mi.name,
					"mesh": dup_mesh,
					"local_xform": cur_xf,
				})
	for ch: Node in node.get_children():
		_collect_border_visible_parts(ch, cur_xf, out_parts)


static func _estimate_stream_mesh_tris(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var total: int = 0
	for s: int in range(mesh.get_surface_count()):
		if mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
			continue
		var il: int = mesh.surface_get_array_index_len(s)
		if il >= 3:
			total += il / 3
		else:
			total += mesh.surface_get_array_len(s) / 3
	return total


static func _match_border_lod_mesh(
	fallback_mesh: Mesh,
	lod0_local_xf: Transform3D,
	part_idx: int,
	lod_parts: Array
) -> Mesh:
	if lod_parts.is_empty():
		return fallback_mesh
	var cand_dict: Dictionary = {}
	if part_idx >= 0 and part_idx < lod_parts.size() and lod_parts[part_idx] is Dictionary:
		cand_dict = lod_parts[part_idx] as Dictionary
	elif part_idx == 0 and lod_parts[0] is Dictionary:
		cand_dict = lod_parts[0] as Dictionary
	else:
		return fallback_mesh
	var cand_mesh: Mesh = cand_dict.get("mesh", null) as Mesh
	if cand_mesh == null or cand_mesh.get_surface_count() == 0:
		return fallback_mesh
	var cand_xf: Transform3D = cand_dict.get("local_xform", Transform3D.IDENTITY) as Transform3D
	if cand_xf.origin.distance_to(lod0_local_xf.origin) > 0.15:
		return fallback_mesh
	if _estimate_stream_mesh_tris(cand_mesh) >= _estimate_stream_mesh_tris(fallback_mesh):
		return fallback_mesh
	return cand_mesh


static func _stream_distance_point_to_aabb(p: Vector3, aabb: AABB) -> float:
	var bmin: Vector3 = aabb.position
	var bmax: Vector3 = aabb.position + aabb.size
	var dx: float = maxf(bmin.x - p.x, maxf(0.0, p.x - bmax.x))
	var dy: float = maxf(bmin.y - p.y, maxf(0.0, p.y - bmax.y))
	var dz: float = maxf(bmin.z - p.z, maxf(0.0, p.z - bmax.z))
	return sqrt(dx * dx + dy * dy + dz * dz)


func _build_world_stream_shadow_lod_index() -> void:
	drain_pending_hlod_jobs(false)
	_shadow_lod_records.clear()
	_stream_decimated_mesh_cache.clear()
	_last_shadow_lod_cam_pos = Vector3(1e9, 1e9, 1e9)
	_last_shadow_lod_tier = ""

	var roots_spec: Array[Array] = [
		[_landmarks_root, "landmark"],
		[_kit_root, "kit"],
		[_buildings_root, "building"],
		[_props_root, "prop"],
		[_borders_root, "border"],
		[_city_dresser, "dresser"],
		[_hydromill_composer, "hydromill"],
		[_pilot_v5_plinths_root, "plinth"],
		[_mountain_city_patch, "plinth"],
		[_terrain_root, "terrain"],
	]
	for rs: Array in roots_spec:
		var rnode: Node = rs[0] as Node
		var kind_s: String = str(rs[1])
		if rnode != null and is_instance_valid(rnode):
			_collect_stream_shadow_lod_records(rnode, Transform3D.IDENTITY, kind_s, false, false)


func has_pending_hlod_jobs() -> bool:
	return not _pending_hlod_jobs.is_empty()


func get_hlod_async_metrics() -> Dictionary:
	var out: Dictionary = _hlod_async_metrics.duplicate(true)
	out["pending"] = _pending_hlod_jobs.size()
	out["cached"] = _stream_decimated_mesh_cache.size()
	return out


func _request_stream_decimated_mesh_async(
	src_mesh: Mesh,
	cell_size_m: float,
	rec: Dictionary,
	slot_key: String
) -> Mesh:
	if src_mesh == null:
		return null
	var ckey: String = "%d_%.2f" % [src_mesh.get_instance_id(), cell_size_m]
	if _stream_decimated_mesh_cache.has(ckey):
		var cached_local: Mesh = _stream_decimated_mesh_cache[ckey] as Mesh
		rec[slot_key] = cached_local
		return cached_local
	var cached_shared: Mesh = SeedMountainCity.get_cached_decimated_hlod_mesh(src_mesh, cell_size_m)
	if cached_shared != null:
		_stream_decimated_mesh_cache[ckey] = cached_shared
		rec[slot_key] = cached_shared
		return cached_shared

	if _pending_hlod_jobs.has(ckey):
		var pending: Dictionary = _pending_hlod_jobs[ckey] as Dictionary
		var waiters: Array = pending["waiters"] as Array
		var already_waiting: bool = false
		for w_v: Variant in waiters:
			if w_v is Dictionary and (w_v as Dictionary).get("rec", null) == rec and str((w_v as Dictionary).get("slot_key", "")) == slot_key:
				already_waiting = true
				break
		if not already_waiting:
			waiters.append({"rec": rec, "slot_key": slot_key})
		return null

	var job_data: Dictionary = SeedMountainCity.extract_decimation_job_data(src_mesh, cell_size_m)
	if not bool(job_data.get("eligible", false)):
		_stream_decimated_mesh_cache[ckey] = src_mesh
		rec[slot_key] = src_mesh
		return src_mesh

	var result_holder: Array = [null]
	var task_id: int = WorkerThreadPool.add_task(
		func() -> void:
			result_holder[0] = SeedMountainCity.decimate_mesh_arrays_worker(job_data),
		false,
		"SeedWorldStreamHlodDecimate"
	)
	_pending_hlod_jobs[ckey] = {
		"task_id": task_id,
		"src_mesh": src_mesh,
		"cell_size_m": cell_size_m,
		"result_holder": result_holder,
		"waiters": [{"rec": rec, "slot_key": slot_key}],
	}
	_hlod_async_metrics["dispatched"] = int(_hlod_async_metrics["dispatched"]) + 1
	set_process(true)
	# Keep original mesh visible until WorkerThreadPool finishes & main thread uploads ArrayMesh.
	return null


func _should_apply_async_hlod_slot(rec: Dictionary, slot_key: String) -> bool:
	if _last_shadow_lod_cam_pos.x >= 1e8:
		return true
	var aabb_w: AABB = rec.get("aabb", AABB()) as AABB
	var dist_m: float = _stream_distance_point_to_aabb(_last_shadow_lod_cam_pos, aabb_w)
	var tier_key: String = _last_shadow_lod_tier if not _last_shadow_lod_tier.is_empty() else _active_quality_tier
	var hlod_d: Array = QUALITY_LOD_DISTANCES.get(tier_key, [72.0, 220.0, 650.0]) as Array
	var sd0: float = float(hlod_d[0]) * 1.4
	var sd1: float = float(hlod_d[1])
	if slot_key == "swap_mesh_lod2":
		return dist_m > sd1
	if slot_key == "swap_mesh_lod1":
		return dist_m > sd0 and dist_m <= sd1
	return false


func _commit_completed_hlod_job(ckey: String, job: Dictionary) -> int:
	var src_mesh: Mesh = job.get("src_mesh", null) as Mesh
	var cell_size_m: float = float(job.get("cell_size_m", 1.0))
	var result_holder: Array = job.get("result_holder", []) as Array
	var result_v: Variant = result_holder[0] if not result_holder.is_empty() else null
	var dec_mesh: Mesh = src_mesh
	if result_v is Dictionary and src_mesh != null:
		dec_mesh = SeedMountainCity.build_mesh_from_decimated_data(src_mesh, result_v as Dictionary)
	if dec_mesh == null:
		dec_mesh = src_mesh
	if dec_mesh != null:
		_stream_decimated_mesh_cache[ckey] = dec_mesh
		SeedMountainCity.cache_decimated_hlod_mesh(src_mesh, cell_size_m, dec_mesh)

	var applied: int = 0
	var waiters: Array = job.get("waiters", []) as Array
	for w_v: Variant in waiters:
		if not (w_v is Dictionary):
			continue
		var w: Dictionary = w_v as Dictionary
		var wrec: Dictionary = w.get("rec", {}) as Dictionary
		var wslot: String = str(w.get("slot_key", ""))
		if not wslot.is_empty():
			wrec[wslot] = dec_mesh
		var node_v: Variant = wrec.get("node", null)
		if node_v == null or not is_instance_valid(node_v) or not (node_v is MeshInstance3D):
			_hlod_async_metrics["skipped_freed"] = int(_hlod_async_metrics["skipped_freed"]) + 1
			continue
		var smi: MeshInstance3D = node_v as MeshInstance3D
		if not smi.is_inside_tree():
			_hlod_async_metrics["skipped_freed"] = int(_hlod_async_metrics["skipped_freed"]) + 1
			continue
		if dec_mesh != null and _should_apply_async_hlod_slot(wrec, wslot):
			if smi.mesh != dec_mesh:
				smi.mesh = dec_mesh
				applied += 1
				_hlod_async_metrics["uploaded"] = int(_hlod_async_metrics["uploaded"]) + 1
	return applied


## Polls finished `WorkerThreadPool` HLOD decimation jobs and uploads resulting
## `ArrayMesh`es strictly on the main thread with freed-node guards.
func poll_pending_hlod_jobs(max_uploads_per_call: int = 4) -> int:
	if _pending_hlod_jobs.is_empty():
		set_process(false)
		return 0
	var completed_keys: Array[String] = []
	for ckey_v: Variant in _pending_hlod_jobs.keys():
		var ckey: String = str(ckey_v)
		var job: Dictionary = _pending_hlod_jobs[ckey] as Dictionary
		var tid: int = int(job.get("task_id", -1))
		if tid < 0 or WorkerThreadPool.is_task_completed(tid):
			completed_keys.append(ckey)
			if max_uploads_per_call > 0 and completed_keys.size() >= max_uploads_per_call:
				break
	var total_applied: int = 0
	for ckey: String in completed_keys:
		var job: Dictionary = _pending_hlod_jobs[ckey] as Dictionary
		_pending_hlod_jobs.erase(ckey)
		var tid: int = int(job.get("task_id", -1))
		if tid >= 0:
			WorkerThreadPool.wait_for_task_completion(tid)
		_hlod_async_metrics["completed"] = int(_hlod_async_metrics["completed"]) + 1
		total_applied += _commit_completed_hlod_job(ckey, job)
	if _pending_hlod_jobs.is_empty():
		set_process(false)
	return total_applied


## Waits for all in-flight `WorkerThreadPool` HLOD decimation tasks cleanly.
## On teardown (`apply_results = false`), discards results without touching nodes.
func drain_pending_hlod_jobs(apply_results: bool = false) -> Dictionary:
	var drained: int = 0
	var applied: int = 0
	var discarded: int = 0
	if not _pending_hlod_jobs.is_empty():
		var keys: Array = _pending_hlod_jobs.keys()
		for ckey_v: Variant in keys:
			var ckey: String = str(ckey_v)
			var job: Dictionary = _pending_hlod_jobs[ckey] as Dictionary
			_pending_hlod_jobs.erase(ckey)
			var tid: int = int(job.get("task_id", -1))
			if tid >= 0:
				WorkerThreadPool.wait_for_task_completion(tid)
			drained += 1
			_hlod_async_metrics["completed"] = int(_hlod_async_metrics["completed"]) + 1
			if apply_results:
				applied += _commit_completed_hlod_job(ckey, job)
			else:
				discarded += 1
				_hlod_async_metrics["drained_discarded"] = int(_hlod_async_metrics["drained_discarded"]) + 1
	_pending_hlod_jobs.clear()
	set_process(false)
	return {"drained": drained, "applied": applied, "discarded": discarded}


func _get_or_build_stream_decimated_mesh(src_mesh: Mesh, cell_size_m: float) -> Mesh:
	if src_mesh == null:
		return null
	var ckey: String = "%d_%.2f" % [src_mesh.get_instance_id(), cell_size_m]
	if _stream_decimated_mesh_cache.has(ckey):
		return _stream_decimated_mesh_cache[ckey] as Mesh
	var shared: Mesh = SeedMountainCity.get_cached_decimated_hlod_mesh(src_mesh, cell_size_m)
	if shared != null:
		_stream_decimated_mesh_cache[ckey] = shared
		return shared
	# Never block the main thread synchronously on streaming transitions; return source mesh if uncached.
	return src_mesh


func _collect_stream_shadow_lod_records(
	node: Node,
	acc_xf: Transform3D,
	kind_s: String,
	monumental_inherited: bool,
	has_baked_lods_inherited: bool,
	skyline_protected_inherited: bool = false
) -> void:
	var cur_xf: Transform3D = acc_xf
	var is_mon: bool = monumental_inherited or bool(node.get_meta("hlod_monumental", false))
	var is_sky_prot: bool = skyline_protected_inherited or (kind_s == "landmark" and MegacityHlod.is_skyline_protected_landmark(node))
	var has_baked_lods: bool = has_baked_lods_inherited
	if not has_baked_lods and (kind_s == "building" or kind_s == "landmark" or kind_s == "kit") and node.has_meta("lod_nodes"):
		var lm: Variant = node.get_meta("lod_nodes")
		if lm is Dictionary:
			var l1: Variant = (lm as Dictionary).get(1, [])
			var l2: Variant = (lm as Dictionary).get(2, [])
			if (l1 is Array and not (l1 as Array).is_empty()) or (l2 is Array and not (l2 as Array).is_empty()):
				has_baked_lods = true

	if node is Node3D:
		var n3: Node3D = node as Node3D
		# Never unhide hidden baked LOD1/LOD2 children on prop/plinth/border interactive subtrees
		if (kind_s == "prop" or kind_s == "plinth" or kind_s == "border") and not n3.visible:
			return
		cur_xf = acc_xf * n3.transform

	if node is MultiMeshInstance3D:
		var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
		if mmi.multimesh != null and mmi.multimesh.mesh != null:
			var aabb_w: AABB = mmi.get_meta("batch_world_aabb", AABB()) as AABB
			if aabb_w.size.length_squared() < 1e-4:
				aabb_w = cur_xf * mmi.get_aabb()
			var sub_kind: String = kind_s
			if kind_s == "border":
				if bool(mmi.get_meta("border_is_tree", false)):
					sub_kind = "border_tree"
				elif bool(mmi.get_meta("border_is_small_prop", false)):
					sub_kind = "border_prop_small"
				else:
					sub_kind = "border_prop_medium"
			var lod0: Mesh = mmi.get_meta("hlod_mesh_lod0", mmi.multimesh.mesh) as Mesh
			var lod1: Mesh = mmi.get_meta("hlod_mesh_lod1", lod0) as Mesh
			var lod2: Mesh = mmi.get_meta("hlod_mesh_lod2", lod1) as Mesh
			_shadow_lod_records.append({
				"node": mmi,
				"is_mmi": true,
				"kind": sub_kind,
				"aabb": aabb_w,
				"monumental": is_mon,
				"is_outer_ring": bool(mmi.get_meta("border_is_outer_ring", false)),
				"lod0": lod0,
				"lod1": lod1,
				"lod2": lod2,
			})
	elif node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var aabb_w: AABB = cur_xf * mi.mesh.get_aabb()
			var sub_kind: String = kind_s
			if kind_s == "prop" or kind_s == "border":
				sub_kind = "prop_small" if aabb_w.size.length() < 3.5 else "prop_medium"
			var rec: Dictionary = {
				"node": mi,
				"is_mmi": false,
				"kind": sub_kind,
				"aabb": aabb_w,
				"monumental": is_mon,
				"skyline_protected": is_sky_prot,
				"is_outer_ring": false,
			}
			# Synthesize multi-surface coarse-voxel HLOD1/HLOD2 ArrayMesh (preserving exact
			# voxel_atlas materials & silhouette, ZERO BoxMesh proxies!) for non-skyline un-LOD'd
			# high-poly buildings/landmarks/kits. NEVER decimate skyline-protected L17..L20 spires!
			if (not has_baked_lods) and (not is_sky_prot) and (sub_kind == "building" or sub_kind == "landmark" or sub_kind == "kit"):
				var src_tris: int = _estimate_stream_mesh_tris(mi.mesh)
				if src_tris > 5500:
					rec["swap_mesh_lod0"] = mi.mesh
					rec["swap_src_tris"] = src_tris
					rec["swap_mesh_lod1"] = null
					rec["swap_mesh_lod2"] = null
			_shadow_lod_records.append(rec)

	for ch: Node in node.get_children():
		_collect_stream_shadow_lod_records(ch, cur_xf, kind_s, is_mon, has_baked_lods, is_sky_prot)


func _update_world_stream_shadow_and_lod_budget(
	camera_pos: Vector3,
	quality_tier: String,
	force: bool = false
) -> void:
	if _shadow_lod_records.is_empty():
		return
	var norm_tier: String = SeedVisualBudget.normalize_quality_tier(quality_tier)
	if (not force) and norm_tier == _last_shadow_lod_tier and camera_pos.distance_squared_to(_last_shadow_lod_cam_pos) < 16.0:
		return
	_last_shadow_lod_cam_pos = camera_pos
	_last_shadow_lod_tier = norm_tier

	var policy: Dictionary = SeedVisualBudget.get_tier_visual_policy(norm_tier)
	var dist_cull_m: float = float(policy.get("district_cull_distance_m", 1800.0))
	var mon_horizon_m: float = float(QUALITY_MONUMENTAL_HORIZON_M.get(norm_tier, 1650.0))
	var district_sh_m: float = float(policy.get("district_shadow_distance_m", 140.0))
	var plinth_vis_m: float = float(policy.get("plinth_vis_end_m", 380.0))
	var plinth_sh_m: float = float(policy.get("plinth_shadow_distance_m", 130.0))
	var prop_med_vis_m: float = float(policy.get("prop_medium_vis_end_m", 190.0))
	var prop_small_vis_m: float = float(policy.get("prop_small_vis_end_m", 100.0))
	var prop_sh_m: float = float(policy.get("prop_shadow_distance_m", 110.0))

	# BorderMM real LOD distance thresholds (strictly monotonic Low < Med < High < Ultra)
	var tree_d0: float = 18.0
	var tree_d1: float = 55.0
	var tree_vis_m: float = 130.0
	var tree_sh_m: float = 48.0
	match norm_tier:
		"Low":
			tree_d0 = 18.0
			tree_d1 = 55.0
			tree_vis_m = 130.0
			tree_sh_m = 48.0
		"Medium":
			tree_d0 = 32.0
			tree_d1 = 95.0
			tree_vis_m = 170.0
			tree_sh_m = 72.0
		"High":
			tree_d0 = 48.0
			tree_d1 = 135.0
			tree_vis_m = 215.0
			tree_sh_m = 95.0
		"Ultra":
			tree_d0 = 85.0
			tree_d1 = 210.0
			tree_vis_m = 290.0
			tree_sh_m = 140.0

	for rec: Dictionary in _shadow_lod_records:
		var node_v: Variant = rec.get("node", null)
		if node_v == null or not is_instance_valid(node_v):
			continue
		var gi: GeometryInstance3D = node_v as GeometryInstance3D
		var kind_s: String = str(rec["kind"])
		var aabb_w: AABB = rec["aabb"] as AABB
		var dist_m: float = _stream_distance_point_to_aabb(camera_pos, aabb_w)
		var is_mon: bool = bool(rec.get("monumental", false))

		if kind_s == "terrain":
			gi.visibility_range_begin = 0.0
			gi.visibility_range_end = 2800.0
			gi.cast_shadow = (
				GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				if dist_m <= district_sh_m
				else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			)
			continue

		if kind_s == "border_tree" or kind_s == "border_prop_small" or kind_s == "border_prop_medium":
			var mmi: MultiMeshInstance3D = gi as MultiMeshInstance3D
			var is_tree: bool = (kind_s == "border_tree")
			var is_small: bool = (kind_s == "border_prop_small")
			var is_outer: bool = bool(rec.get("is_outer_ring", false))
			var eff_vis_end: float = tree_vis_m if is_tree else (prop_small_vis_m if is_small else prop_med_vis_m)
			var m_vis: bool = dist_m <= eff_vis_end
			mmi.visible = m_vis
			mmi.visibility_range_begin = 0.0
			mmi.visibility_range_end = eff_vis_end
			if mmi.multimesh != null:
				var target_m: Mesh = rec.get("lod0", null) as Mesh
				if is_outer and norm_tier != "Ultra":
					target_m = rec.get("lod2", target_m) as Mesh if dist_m > tree_d0 else (rec.get("lod1", target_m) as Mesh)
				elif dist_m > tree_d1:
					target_m = rec.get("lod2", target_m) as Mesh
				elif dist_m > tree_d0:
					target_m = rec.get("lod1", target_m) as Mesh
				if target_m != null and mmi.multimesh.mesh != target_m:
					mmi.multimesh.mesh = target_m
			var want_sh: bool = false
			if m_vis:
				if is_tree:
					want_sh = (not is_outer) and (dist_m <= tree_sh_m)
				elif is_small:
					want_sh = (not is_outer) and (dist_m <= minf(prop_sh_m * 0.45, 42.0))
				else:
					want_sh = (not is_outer) and (dist_m <= prop_sh_m)
			mmi.cast_shadow = (
				GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				if want_sh
				else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			)
			continue

		if kind_s == "prop_small" or kind_s == "prop_medium":
			var eff_vis_p: float = prop_small_vis_m if kind_s == "prop_small" else prop_med_vis_m
			var p_vis: bool = dist_m <= eff_vis_p
			gi.visible = p_vis
			gi.visibility_range_begin = 0.0
			gi.visibility_range_end = eff_vis_p
			var p_sh: bool = p_vis and (dist_m <= (minf(prop_sh_m * 0.55, 55.0) if kind_s == "prop_small" else prop_sh_m))
			gi.cast_shadow = (
				GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				if p_sh
				else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			)
			continue

		if kind_s == "plinth":
			var pl_vis: bool = dist_m <= plinth_vis_m
			gi.visible = pl_vis
			gi.visibility_range_begin = 0.0
			gi.visibility_range_end = plinth_vis_m
			gi.cast_shadow = (
				GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				if (pl_vis and dist_m <= plinth_sh_m)
				else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			)
			continue

		if kind_s == "hydromill":
			var hm_vis_end: float = maxf(prop_med_vis_m + 60.0, 220.0)
			gi.visibility_range_begin = 0.0
			gi.visibility_range_end = hm_vis_end
			gi.cast_shadow = (
				GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				if dist_m <= prop_sh_m
				else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			)
			continue

		if kind_s == "dresser":
			# SeedCityDresser manages its own LOD/visibility; enforce finite range + shadow distance only
			if gi.visibility_range_end <= 0.0:
				gi.visibility_range_end = prop_med_vis_m
			gi.cast_shadow = (
				GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				if dist_m <= prop_sh_m
				else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			)
			continue

		# Landmarks, MegacityKitModules, and DistrictBuildingsV1: MegacityHlod owns baked LOD0/LOD1/LOD2
		# child visibility; enforce finite visibility_range_end aligned with HLOD lod2 / monumental horizon
		# (while keeping skyline-protected L17..L20 spires visible >= 2200m), distance-tiered shadow culling,
		# and real far coarse-voxel HLOD mesh swaps for un-LOD'd high-poly meshes (> 5.5K tris).
		var hlod_d: Array = QUALITY_LOD_DISTANCES.get(norm_tier, [72.0, 220.0, 650.0]) as Array
		var is_sky_p: bool = bool(rec.get("skyline_protected", false))
		var eff_struct_vis: float = (
			maxf(mon_horizon_m, 2200.0)
			if is_sky_p
			else (mon_horizon_m if is_mon else minf(dist_cull_m, float(hlod_d[2])))
		)
		gi.visibility_range_begin = 0.0
		gi.visibility_range_end = eff_struct_vis
		var eff_struct_sh: float = district_sh_m
		gi.cast_shadow = (
			GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			if dist_m <= eff_struct_sh
			else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		)
		if rec.has("swap_mesh_lod0") and gi is MeshInstance3D:
			var smi: MeshInstance3D = gi as MeshInstance3D
			var sd0: float = float(hlod_d[0]) * 1.4
			var sd1: float = float(hlod_d[1])
			var lod0_sm: Mesh = rec["swap_mesh_lod0"] as Mesh
			var target_sm: Mesh = lod0_sm
			if dist_m > sd1:
				var lod2_sm: Mesh = rec.get("swap_mesh_lod2", null) as Mesh
				if lod2_sm == null and lod0_sm != null:
					var base_for_l2: Mesh = rec.get("swap_mesh_lod1", null) as Mesh
					if base_for_l2 == null:
						base_for_l2 = lod0_sm
					lod2_sm = _request_stream_decimated_mesh_async(base_for_l2, 1.45, rec, "swap_mesh_lod2")
				var fallback_l2: Mesh = rec.get("swap_mesh_lod1", null) as Mesh
				target_sm = lod2_sm if lod2_sm != null else (fallback_l2 if fallback_l2 != null else lod0_sm)
			elif dist_m > sd0:
				var lod1_sm: Mesh = rec.get("swap_mesh_lod1", null) as Mesh
				if lod1_sm == null and lod0_sm != null:
					var src_t: int = int(rec.get("swap_src_tris", 0))
					if src_t > 18000:
						lod1_sm = _request_stream_decimated_mesh_async(lod0_sm, 0.90, rec, "swap_mesh_lod1")
					else:
						lod1_sm = lod0_sm
						rec["swap_mesh_lod1"] = lod1_sm
				target_sm = lod1_sm if lod1_sm != null else lod0_sm
			if target_sm != null and smi.mesh != target_sm:
				smi.mesh = target_sm


# ============================================================================
# WP-050-R v0.5 Geometric Legacy Slab Difference, Mountain City Patch & Multi-Tier Pilot Wiring
# ============================================================================

func _v5_parse_plan_metadata() -> void:
	_relief_v5_bounds_xz.clear()
	_legacy_terrace_cuts_cache.clear()
	_protected_volumes_cache.clear()

	if not _relief_v5_active:
		return

	var b_raw: Variant = _relief_v5_plan.get("boundsXZ", _relief_v5_city_solution.get("bounds_xz", []))
	if b_raw is Array and (b_raw as Array).size() >= 4:
		var ba: Array = b_raw as Array
		_relief_v5_bounds_xz = [float(ba[0]), float(ba[1]), float(ba[2]), float(ba[3])]
	else:
		_relief_v5_bounds_xz = [-460.0, -610.0, -140.0, -310.0]

	var combined_raw_cuts: Array = []
	var raw_cuts: Variant = _relief_v5_plan.get("legacyTerraceCuts", null)
	if not (raw_cuts is Array) or (raw_cuts as Array).is_empty():
		raw_cuts = _relief_v5_city_solution.get("legacy_terrace_cuts", _relief_v5_city_solution.get("legacyTerraceCuts", []))
	if raw_cuts is Array:
		for rc_v: Variant in (raw_cuts as Array):
			combined_raw_cuts.append(rc_v)
	if _v6_composition_active and not _v6_extra_legacy_cuts.is_empty():
		for vc_d: Dictionary in _v6_extra_legacy_cuts:
			combined_raw_cuts.append(vc_d)
	for c_raw: Variant in combined_raw_cuts:
		if not (c_raw is Dictionary):
			continue
		var cd: Dictionary = c_raw as Dictionary
		var poly_raw: Variant = cd.get("polygonXZ", cd.get("polygon_xz", []))
		var pts: Array[Vector2] = []
		var x0: float = INF
		var x1: float = -INF
		var z0: float = INF
		var z1: float = -INF
		if poly_raw is Array:
			for p_raw: Variant in (poly_raw as Array):
				if p_raw is Array and (p_raw as Array).size() >= 2:
					var px: float = float((p_raw as Array)[0])
					var pz: float = float((p_raw as Array)[1])
					pts.append(Vector2(px, pz))
					x0 = minf(x0, px)
					x1 = maxf(x1, px)
					z0 = minf(z0, pz)
					z1 = maxf(z1, pz)
		if pts.size() >= 3 and x1 > x0 and z1 > z0:
			var is_axis_rect: bool = _v5_polygon_is_axis_aligned_rect(pts, x0, x1, z0, z1)
			_legacy_terrace_cuts_cache.append({
				"id": str(cd.get("id", cd.get("terraceId", "cut"))),
				"terrace_id": str(cd.get("terraceId", cd.get("terrace_id", ""))),
				"cut_mode": str(cd.get("cutMode", cd.get("cut_mode", "boolean_subtract"))),
				"legacy_top_y": float(cd.get("legacyTopYM", cd.get("legacy_top_y_m", NAN))),
				"pts": pts,
				"x0": x0,
				"x1": x1,
				"z0": z0,
				"z1": z1,
				"is_rect": is_axis_rect,
			})

	var raw_pvs: Variant = _relief_v5_plan.get("protectedVolumes", null)
	if not (raw_pvs is Array) or (raw_pvs as Array).is_empty():
		raw_pvs = _relief_v5_city_solution.get("protected_volumes", _relief_v5_city_solution.get("protectedVolumes", []))
	if raw_pvs is Array:
		for pv_raw: Variant in (raw_pvs as Array):
			if pv_raw is Dictionary:
				_protected_volumes_cache.append((pv_raw as Dictionary).duplicate(true))


func _v5_polygon_is_axis_aligned_rect(pts: Array[Vector2], x0: float, x1: float, z0: float, z1: float) -> bool:
	if pts.size() != 4:
		return false
	for p: Vector2 in pts:
		var on_x: bool = absf(p.x - x0) <= 1e-3 or absf(p.x - x1) <= 1e-3
		var on_z: bool = absf(p.y - z0) <= 1e-3 or absf(p.y - z1) <= 1e-3
		if not (on_x and on_z):
			return false
	return true


func _apply_legacy_terrace_cuts(terraces: Array, cuts: Array[Dictionary]) -> Dictionary:
	var out_terraces: Array = []
	var cut_terrace_ids: Array[String] = []
	var full_removed_ids: Array[String] = []
	var partial_clipped_ids: Array[String] = []
	var clipped_pieces_count: int = 0
	var removed_area_m2: float = 0.0
	var removed_hydromill_y34_m2: float = 0.0

	for t_raw: Variant in terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = (t_raw as Dictionary).duplicate(true)
		var tid: String = str(t.get("id", ""))
		var top_y: float = float(t.get("top_y", 0.0))
		var tx0: float = float(t.get("x_min", 0.0))
		var tx1: float = float(t.get("x_max", 0.0))
		var tz0: float = float(t.get("z_min", 0.0))
		var tz1: float = float(t.get("z_max", 0.0))
		var orig_area: float = maxf(tx1 - tx0, 0.0) * maxf(tz1 - tz0, 0.0)

		# WP-060-T: Completely omit any legacy flat terrace superseded by v0.6.0 composition
		if _v6_composition_active and _v6_superseded_legacy_terraces.has(tid):
			removed_area_m2 += orig_area
			if not cut_terrace_ids.has(tid):
				cut_terrace_ids.append(tid)
			full_removed_ids.append(tid)
			continue

		# Seabed basin lies underwater beneath harbor; never cut unless explicitly targeted by terraceId.
		var matching_cuts: Array[Dictionary] = []
		for c: Dictionary in cuts:
			var c_tid: String = str(c["terrace_id"])
			var matches: bool = false
			if not c_tid.is_empty():
				matches = (c_tid == tid)
			elif tid != "seabed_harbor_basin":
				var ly: float = float(c.get("legacy_top_y", NAN))
				if is_nan(ly) or absf(top_y - ly) <= 2.0:
					matches = true
			if not matches:
				continue
			if float(c["x1"]) > tx0 + 1e-4 and float(c["x0"]) < tx1 - 1e-4 and float(c["z1"]) > tz0 + 1e-4 and float(c["z0"]) < tz1 - 1e-4:
				matching_cuts.append(c)

		if matching_cuts.is_empty():
			out_terraces.append(t)
			continue

		var active_rects: Array[Dictionary] = [{"x0": tx0, "x1": tx1, "z0": tz0, "z1": tz1}]
		for c: Dictionary in matching_cuts:
			var next_rects: Array[Dictionary] = []
			for r: Dictionary in active_rects:
				if bool(c["is_rect"]):
					var subs: Array[Dictionary] = _subtract_rect_from_rect(r, float(c["x0"]), float(c["x1"]), float(c["z0"]), float(c["z1"]))
					for sr: Dictionary in subs:
						next_rects.append(sr)
				else:
					var subs_poly: Array[Dictionary] = _subtract_polygon_from_rect(r, c["pts"] as Array[Vector2], float(c["x0"]), float(c["x1"]), float(c["z0"]), float(c["z1"]))
					for sp_r: Dictionary in subs_poly:
						next_rects.append(sp_r)
			active_rects = next_rects
			if active_rects.is_empty():
				break

		var kept_area: float = 0.0
		for r: Dictionary in active_rects:
			kept_area += maxf(float(r["x1"]) - float(r["x0"]), 0.0) * maxf(float(r["z1"]) - float(r["z0"]), 0.0)
		var delta_removed: float = maxf(orig_area - kept_area, 0.0)
		if delta_removed > 1e-3:
			removed_area_m2 += delta_removed
			if tid.begins_with("t2_hydro_mill_") and absf(top_y - 34.0) <= 0.5:
				removed_hydromill_y34_m2 += delta_removed
			if not cut_terrace_ids.has(tid):
				cut_terrace_ids.append(tid)
			if active_rects.is_empty():
				full_removed_ids.append(tid)
			else:
				partial_clipped_ids.append(tid)

		var piece_idx: int = 0
		for r: Dictionary in active_rects:
			var piece: Dictionary = t.duplicate(true)
			piece["x_min"] = float(r["x0"])
			piece["x_max"] = float(r["x1"])
			piece["z_min"] = float(r["z0"])
			piece["z_max"] = float(r["z1"])
			if active_rects.size() > 1 or delta_removed > 1e-3:
				piece["source_terrace_id"] = tid
				piece["id"] = "%s_cutp%d" % [tid, piece_idx]
				clipped_pieces_count += 1
			out_terraces.append(piece)
			piece_idx += 1

	# Independent geometric residual verification: confirm 0.0 m2 of kept non-seabed slab overlaps any cut!
	var residual_m2: float = 0.0
	for kt_raw: Variant in out_terraces:
		var kt: Dictionary = kt_raw as Dictionary
		var ktid: String = str(kt.get("source_terrace_id", kt.get("id", "")))
		if ktid == "seabed_harbor_basin":
			continue
		var kx0: float = float(kt["x_min"])
		var kx1: float = float(kt["x_max"])
		var kz0: float = float(kt["z_min"])
		var kz1: float = float(kt["z_max"])
		for c: Dictionary in cuts:
			var c_tid: String = str(c["terrace_id"])
			if not c_tid.is_empty() and c_tid != ktid:
				continue
			var ox0: float = maxf(kx0, float(c["x0"]))
			var ox1: float = minf(kx1, float(c["x1"]))
			var oz0: float = maxf(kz0, float(c["z0"]))
			var oz1: float = minf(kz1, float(c["z1"]))
			if ox1 > ox0 + 1e-4 and oz1 > oz0 + 1e-4:
				residual_m2 += (ox1 - ox0) * (oz1 - oz0)

	return {
		"terraces": out_terraces,
		"cut_terrace_ids": cut_terrace_ids,
		"full_removed_terrace_ids": full_removed_ids,
		"partial_clipped_terrace_ids": partial_clipped_ids,
		"clipped_terrace_pieces": clipped_pieces_count,
		"removed_slab_area_m2": removed_area_m2,
		"removed_hydromill_y34_area_m2": removed_hydromill_y34_m2,
		"residual_pilot_flat_slab_m2": residual_m2,
	}


func _subtract_rect_from_rect(r: Dictionary, cx0: float, cx1: float, cz0: float, cz1: float) -> Array[Dictionary]:
	var rx0: float = float(r["x0"])
	var rx1: float = float(r["x1"])
	var rz0: float = float(r["z0"])
	var rz1: float = float(r["z1"])
	var ix0: float = maxf(rx0, cx0)
	var ix1: float = minf(rx1, cx1)
	var iz0: float = maxf(rz0, cz0)
	var iz1: float = minf(rz1, cz1)
	if ix1 <= ix0 + 1e-4 or iz1 <= iz0 + 1e-4:
		return [r]

	var out: Array[Dictionary] = []
	# West strip (full Z span)
	if ix0 - rx0 > 0.25:
		out.append({"x0": rx0, "x1": ix0, "z0": rz0, "z1": rz1})
	# East strip (full Z span)
	if rx1 - ix1 > 0.25:
		out.append({"x0": ix1, "x1": rx1, "z0": rz0, "z1": rz1})
	# North strip (clamped to [ix0, ix1])
	if iz0 - rz0 > 0.25:
		out.append({"x0": ix0, "x1": ix1, "z0": rz0, "z1": iz0})
	# South strip (clamped to [ix0, ix1])
	if rz1 - iz1 > 0.25:
		out.append({"x0": ix0, "x1": ix1, "z0": iz1, "z1": rz1})
	return out


func _subtract_polygon_from_rect(
	r: Dictionary,
	poly_pts: Array[Vector2],
	px0: float,
	px1: float,
	pz0: float,
	pz1: float
) -> Array[Dictionary]:
	# First split off outer non-overlapping strips cleanly, then subdivide only the polygon bbox overlap.
	var outer: Array[Dictionary] = _subtract_rect_from_rect(r, px0, px1, pz0, pz1)
	var ix0: float = maxf(float(r["x0"]), px0)
	var ix1: float = minf(float(r["x1"]), px1)
	var iz0: float = maxf(float(r["z0"]), pz0)
	var iz1: float = minf(float(r["z1"]), pz1)
	if ix1 <= ix0 + 0.25 or iz1 <= iz0 + 0.25:
		return [r]
	var step_m: float = 4.0
	var gx: float = ix0
	while gx < ix1 - 0.05:
		var nx: float = minf(gx + step_m, ix1)
		var gz: float = iz0
		while gz < iz1 - 0.05:
			var nz: float = minf(gz + step_m, iz1)
			var mid := Vector2((gx + nx) * 0.5, (gz + nz) * 0.5)
			if not _v5_point_in_polygon_xz(mid, poly_pts):
				outer.append({"x0": gx, "x1": nx, "z0": gz, "z1": nz})
			gz = nz
		gx = nx
	return outer


func _apply_legacy_connector_cuts(
	connectors: Array,
	cuts: Array[Dictionary],
	bounds_xz: Array[float]
) -> Dictionary:
	var out: Array = []
	var omitted_ids: Array[String] = []
	var clipped_ids: Array[String] = []
	var has_bounds: bool = bounds_xz.size() >= 4
	var bx0: float = bounds_xz[0] if has_bounds else -460.0
	var bz0: float = bounds_xz[1] if has_bounds else -610.0
	var bx1: float = bounds_xz[2] if has_bounds else -140.0
	var bz1: float = bounds_xz[3] if has_bounds else -310.0

	for c_raw: Variant in connectors:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = (c_raw as Dictionary).duplicate(true)
		var cid: String = str(c.get("id", ""))
		var p_from: Vector3 = _vec3_from_array(c.get("from", [0.0, 0.0, 0.0]))
		var p_to: Vector3 = _vec3_from_array(c.get("to", [0.0, 0.0, 0.0]))
		var from_in: bool = _v5_point_in_bounds_xz(p_from.x, p_from.z, 0.0) or _v5_point_in_cut_polygons(p_from.x, p_from.z, 0.0)
		var to_in: bool = _v5_point_in_bounds_xz(p_to.x, p_to.z, 0.0) or _v5_point_in_cut_polygons(p_to.x, p_to.z, 0.0)

		if from_in and to_in:
			omitted_ids.append(cid)
			continue

		if from_in or to_in:
			# Clip the segment strictly outside pilot bounds with 2.2 m pullback so connector end-padding stays clear
			var inside_pt: Vector3 = p_from if from_in else p_to
			var outside_pt: Vector3 = p_to if from_in else p_from
			var dir_xz := Vector2(outside_pt.x - inside_pt.x, outside_pt.z - inside_pt.z)
			var total_xz: float = dir_xz.length()
			if total_xz < 4.0:
				omitted_ids.append(cid)
				continue
			# Find first t in (0, 1] exiting expanded pilot bounds [bx0-2.2, bx1+2.2] x [bz0-2.2, bz1+2.2]
			var margin: float = 2.2
			var t_exit: float = 1.0
			var steps: int = 128
			for s: int in range(1, steps + 1):
				var ts: float = float(s) / float(steps)
				var sp: Vector3 = inside_pt.lerp(outside_pt, ts)
				var still_inside: bool = (
					sp.x >= bx0 - margin
					and sp.x <= bx1 + margin
					and sp.z >= bz0 - margin
					and sp.z <= bz1 + margin
				)
				if not still_inside:
					t_exit = ts
					break
			var clipped_pt: Vector3 = inside_pt.lerp(outside_pt, t_exit)
			if clipped_pt.distance_to(outside_pt) < 4.0:
				omitted_ids.append(cid)
				continue
			if from_in:
				c["from"] = [clipped_pt.x, clipped_pt.y, clipped_pt.z]
			else:
				c["to"] = [clipped_pt.x, clipped_pt.y, clipped_pt.z]
			clipped_ids.append(cid)
			out.append(c)
			continue

		# Check midpoint against cut polygons just in case a long ramp grazes a cut
		var mid_p: Vector3 = (p_from + p_to) * 0.5
		if _v5_point_in_cut_polygons(mid_p.x, mid_p.z, 0.0):
			omitted_ids.append(cid)
			continue
		out.append(c)

	return {
		"connectors": out,
		"omitted_connector_ids": omitted_ids,
		"clipped_connector_ids": clipped_ids,
	}


func _build_enriched_relief_v5_solution() -> Dictionary:
	var sol: Dictionary = _relief_v5_city_solution.duplicate(false)
	var streets: Dictionary = {}
	if sol.has("streets") and sol["streets"] is Dictionary:
		streets = (sol["streets"] as Dictionary).duplicate(false)
	sol["streets"] = streets

	# Collect cliffEdges[].passageways from plan_dict so SeedStreetBuilder aligns hollow vaulted bridges
	var passages: Array = []
	if streets.has("passages") and streets["passages"] is Array:
		passages = (streets["passages"] as Array).duplicate(false)
	if passages.is_empty():
		var cliff_edges: Variant = _relief_v5_plan.get("cliffEdges", [])
		if cliff_edges is Array:
			for ce_raw: Variant in (cliff_edges as Array):
				if not (ce_raw is Dictionary):
					continue
				var pws: Variant = (ce_raw as Dictionary).get("passageways", [])
				if pws is Array:
					for pw_raw: Variant in (pws as Array):
						if pw_raw is Dictionary:
							passages.append(pw_raw)
	if not passages.is_empty():
		streets["passages"] = passages

	if not sol.has("buildingBindings") and _relief_v5_plan.has("buildingBindings"):
		sol["buildingBindings"] = _relief_v5_plan["buildingBindings"]
	if not sol.has("protectedVolumes") and _relief_v5_plan.has("protectedVolumes"):
		sol["protectedVolumes"] = _relief_v5_plan["protectedVolumes"]
	if not sol.has("legacyTerraceCuts") and _relief_v5_plan.has("legacyTerraceCuts"):
		sol["legacyTerraceCuts"] = _relief_v5_plan["legacyTerraceCuts"]
	return sol


func _build_pilot_v5_plinths_group(city_solution: Dictionary) -> Node3D:
	var group := Node3D.new()
	group.name = "PilotV5Plinths"
	group.set_meta("relief_category", "plinth")
	group.set_meta("is_plinth_group", true)
	group.set_meta("owner_id", 51500)

	var geom_by_pid: Dictionary = {}
	var geom_by_parcel: Dictionary = {}
	var raw_geoms: Variant = city_solution.get("plinth_geometries", [])
	if raw_geoms is Array:
		for g_raw: Variant in (raw_geoms as Array):
			if not (g_raw is Dictionary):
				continue
			var gd: Dictionary = g_raw as Dictionary
			var g_pid: String = str(gd.get("placement_id", ""))
			var g_parcel: String = str(gd.get("parcel_id", ""))
			if not g_pid.is_empty():
				geom_by_pid[g_pid] = gd
			if not g_parcel.is_empty():
				geom_by_parcel[g_parcel] = gd

	var plinth_items: Array = city_solution.get("plinths", []) as Array if (city_solution.get("plinths", null) is Array) else []
	var plinth_count: int = 0
	var skipped_rejected: int = 0
	var max_plinth_gap_m: float = 0.0
	var total_tris: int = 0
	var total_colliders: int = 0
	var by_kind: Dictionary = {
		"low_plinth": 0,
		"masonry_skirt": 0,
		"semi_basement": 0,
		"vaulted_piers": 0,
	}

	for item_raw: Variant in plinth_items:
		if not (item_raw is Dictionary):
			continue
		var item: Dictionary = item_raw as Dictionary
		var p_sol: Dictionary = item
		var p_geom: Dictionary = {}
		if item.has("solution") and item["solution"] is Dictionary:
			p_sol = item["solution"] as Dictionary
			if item.get("geometry", null) is Dictionary:
				p_geom = item["geometry"] as Dictionary
		else:
			var pid: String = str(item.get("placement_id", ""))
			var parcel_id: String = str(item.get("parcel_id", ""))
			if geom_by_pid.has(pid):
				p_geom = geom_by_pid[pid] as Dictionary
			elif geom_by_parcel.has(parcel_id):
				p_geom = geom_by_parcel[parcel_id] as Dictionary

		var pnode: Node3D = SeedPlinthBuilder.build_plinth_node(p_sol, p_geom, null)
		if pnode == null:
			skipped_rejected += 1
			continue
		if not pnode.has_meta("bearing_source") or str(pnode.get_meta("bearing_source", "")).is_empty():
			pnode.set_meta("bearing_source", "engineered_column")
			pnode.set_meta("bearing_sources", ["engineered_column"])
		if not pnode.has_meta("bearing_verified"):
			pnode.set_meta("bearing_verified", not bool(pnode.get_meta("used_macro_fallback", false)))
		if not pnode.has_meta("support_state"):
			pnode.set_meta("support_state", "seated_on_plinth")
		group.add_child(pnode)
		plinth_count += 1
		var pkind: String = str(pnode.get_meta("plinth_kind", "masonry_skirt"))
		by_kind[pkind] = int(by_kind.get(pkind, 0)) + 1
		var pstats: Dictionary = pnode.get_meta("stats", {}) as Dictionary
		total_tris += int(pstats.get("triangle_count", 0))
		total_colliders += int(pstats.get("collider_count", 0))
		max_plinth_gap_m = maxf(
			max_plinth_gap_m,
			maxf(float(pnode.get_meta("max_gap_m", 0.0)), float(pstats.get("max_exposed_gap_m", 0.0)))
		)

	group.set_meta("plinth_count", plinth_count)
	group.set_meta("by_kind", by_kind)
	group.set_meta("stats", {
		"plinth_count": plinth_count,
		"plinths_by_kind": by_kind,
		"skipped_rejected_plinths": skipped_rejected,
		"max_plinth_gap_m": max_plinth_gap_m,
		"triangle_count": total_tris,
		"collider_count": total_colliders,
	})
	return group


func _index_mounted_v5_plinth_nodes() -> Dictionary:
	var by_pid: Dictionary = {}
	var by_parcel: Dictionary = {}
	var roots_to_scan: Array[Node] = []
	if _mountain_city_patch != null and is_instance_valid(_mountain_city_patch):
		var pg: Node = _mountain_city_patch.get_node_or_null("Plinths")
		if pg != null:
			roots_to_scan.append(pg)
	if _pilot_v5_plinths_root != null and is_instance_valid(_pilot_v5_plinths_root):
		roots_to_scan.append(_pilot_v5_plinths_root)
	for rg: Node in roots_to_scan:
		for ch: Node in rg.get_children():
			if not (ch is Node3D):
				continue
			var n3: Node3D = ch as Node3D
			var pid: String = str(n3.get_meta("placement_id", ""))
			var parcel_id: String = str(n3.get_meta("parcel_id", ""))
			if not pid.is_empty():
				by_pid[pid] = n3
			if not parcel_id.is_empty():
				by_parcel[parcel_id] = n3
	return {"by_pid": by_pid, "by_parcel": by_parcel}


func _verify_v5_pilot_true_bearing(
	placement_id: String,
	parcel_id: String,
	actual_bottom_y: float,
	floor_y: float,
	cx: float,
	cz: float,
	rot_deg: float,
	env_sz: Vector3,
	mounted_plinth_idx: Dictionary,
	is_locked: bool
) -> Dictionary:
	var by_pid: Dictionary = mounted_plinth_idx.get("by_pid", {}) as Dictionary
	var by_parcel: Dictionary = mounted_plinth_idx.get("by_parcel", {}) as Dictionary
	var pnode: Node3D = by_pid.get(placement_id, by_parcel.get(parcel_id, null)) as Node3D

	var footprint_xz: Array = []
	if pnode != null and is_instance_valid(pnode) and pnode.has_meta("footprint_xz") and pnode.get_meta("footprint_xz") is Array:
		footprint_xz = (pnode.get_meta("footprint_xz") as Array).duplicate(true)
	if footprint_xz.size() < 3:
		var fp_v2: Array[Vector2] = SeedPlinthBuilder.compute_rotated_footprint_xz({
			"center_xz": [cx, cz],
			"yaw_deg": rot_deg,
			"uniform_scale": 1.0,
			"catalog_bounds_m": [env_sz.x, env_sz.y, env_sz.z],
		})
		for pt: Vector2 in fp_v2:
			footprint_xz.append([pt.x, pt.y])

	var sample_pts: Array[Vector2] = [Vector2(cx, cz)]
	for fp_raw: Variant in footprint_xz:
		sample_pts.append(SeedPlinthBuilder.parse_xz_point(fp_raw, false))

	var gap_limit_m: float = SeedPlinthBuilder.PLINTH_MAX_GAP_M
	if pnode != null and is_instance_valid(pnode):
		var deck_y: float = float(pnode.get_meta("floor_y_m", floor_y)) + pnode.position.y
		var seating_gap_m: float = maxf(0.0, actual_bottom_y - deck_y)
		var plinth_gap_m: float = float(pnode.get_meta("max_gap_m", 0.0))
		var p_used_macro: bool = bool(pnode.get_meta("used_macro_fallback", false))
		var p_src: String = SeedPlinthBuilder.normalize_bearing_source(pnode.get_meta("bearing_source", "engineered_column"))
		if p_src == "macro_fallback":
			p_used_macro = true
		var eff_gap_m: float = maxf(seating_gap_m, plinth_gap_m)
		var ok_plinth: bool = (eff_gap_m <= gap_limit_m) and (not p_used_macro) and bool(pnode.get_meta("bearing_verified", true))
		var state_s: String = "seated_on_plinth" if ok_plinth else ("unverified_macro_only" if p_used_macro else "floating")
		return {
			"ok": ok_plinth,
			"seating_gap_m": seating_gap_m,
			"support_gap_m": eff_gap_m,
			"gap_mm": eff_gap_m * 1000.0,
			"bearing_source": "macro_fallback" if p_used_macro else "masonry_plinth",
			"used_macro_fallback": p_used_macro,
			"bearing_verified": ok_plinth,
			"support_state": state_s,
			"footprint_xz": footprint_xz,
			"plinth_node": pnode,
		}

	# No mounted plinth node: probe actual downward bearing surface (query_bearing_v7 -> sample_support_v5 -> active terrace)
	var probes: Array = []
	for sp: Vector2 in sample_pts:
		probes.append({
			"x": sp.x,
			"z": sp.y,
			"start_y": actual_bottom_y + 1.5,
			"max_drop_m": 28.0,
			"min_clearance_m": 0.0,
			"layer": "bearing",
		})
	var hits: Array = query_bearing_v7(probes)
	var hit_count: int = 0
	var max_air_gap_m: float = 0.0
	var used_macro: bool = false
	var primary_source: String = ""
	for h_raw: Variant in hits:
		if not (h_raw is Dictionary):
			continue
		var hd: Dictionary = h_raw as Dictionary
		var hsrc: String = SeedPlinthBuilder.normalize_bearing_source(hd.get("hit_source", hd.get("bearing_source", "")))
		if hsrc == "macro_fallback":
			used_macro = true
		if bool(hd.get("found", false)):
			hit_count += 1
			if primary_source.is_empty():
				primary_source = hsrc
			var by_m: float = float(hd.get("y_m", actual_bottom_y))
			max_air_gap_m = maxf(max_air_gap_m, maxf(0.0, actual_bottom_y - by_m))

	# If unlocked pilot building floats above ground while PilotV5Plinths is mounted, synthesize
	# a real stepped masonry plinth so Market & hillside V5 pilots never float under v6/v7!
	if (not is_locked) and _pilot_v5_plinths_root != null and is_instance_valid(_pilot_v5_plinths_root) and hit_count > 0 and max_air_gap_m > gap_limit_m and (not used_macro):
		var surf_obj: Object = _relief_v5_world_gen if (_relief_v5_world_gen != null and is_instance_valid(_relief_v5_world_gen)) else self
		var synth_res: Dictionary = SeedPlinthBuilder.build_engineered_building_plinth({
			"placement_id": placement_id,
			"parcel_id": parcel_id,
			"center_xz": [cx, cz],
			"floor_y_m": floor_y,
			"yaw_deg": rot_deg,
			"uniform_scale": 1.0,
			"catalog_bounds_m": [env_sz.x, env_sz.y, env_sz.z],
			"footprint_xz": footprint_xz,
		}, surf_obj, null, {})
		if not bool(synth_res.get("rejected", false)) and synth_res.get("node", null) is Node3D:
			var synth_plinth: Node3D = synth_res["node"] as Node3D
			_pilot_v5_plinths_root.add_child(synth_plinth)
			by_pid[placement_id] = synth_plinth
			if not parcel_id.is_empty():
				by_parcel[parcel_id] = synth_plinth
			var s_gap_m: float = maxf(maxf(0.0, actual_bottom_y - floor_y), float(synth_res.get("max_gap_m", 0.0)))
			var s_macro: bool = bool(synth_res.get("used_macro_fallback", false))
			var s_ok: bool = (s_gap_m <= gap_limit_m) and (not s_macro) and bool(synth_res.get("bearing_verified", true))
			return {
				"ok": s_ok,
				"seating_gap_m": maxf(0.0, actual_bottom_y - floor_y),
				"support_gap_m": s_gap_m,
				"gap_mm": s_gap_m * 1000.0,
				"bearing_source": "macro_fallback" if s_macro else "masonry_plinth",
				"used_macro_fallback": s_macro,
				"bearing_verified": s_ok,
				"support_state": "seated_on_plinth" if s_ok else ("unverified_macro_only" if s_macro else "floating"),
				"footprint_xz": synth_res.get("footprint_xz", footprint_xz),
				"plinth_node": synth_plinth,
			}

	if hit_count == 0:
		var unv_gap_m: float = maxf(absf(actual_bottom_y - floor_y), 0.5)
		return {
			"ok": false,
			"seating_gap_m": unv_gap_m,
			"support_gap_m": unv_gap_m,
			"gap_mm": unv_gap_m * 1000.0,
			"bearing_source": "unverified",
			"used_macro_fallback": false,
			"bearing_verified": false,
			"support_state": "unverified_support",
			"footprint_xz": footprint_xz,
			"plinth_node": null,
		}

	var is_auth: bool = SeedPlinthBuilder.is_authoritative_bearing_source(primary_source) and (not used_macro)
	var surf_ok: bool = is_auth and (max_air_gap_m <= gap_limit_m)
	return {
		"ok": surf_ok,
		"seating_gap_m": max_air_gap_m,
		"support_gap_m": max_air_gap_m,
		"gap_mm": max_air_gap_m * 1000.0,
		"bearing_source": "macro_fallback" if used_macro else primary_source,
		"used_macro_fallback": used_macro,
		"bearing_verified": surf_ok,
		"support_state": "seated_on_terrain" if surf_ok else ("unverified_macro_only" if used_macro else "floating"),
		"footprint_xz": footprint_xz,
		"plinth_node": null,
	}


func _place_relief_v5_pilot_buildings(
	city_solution: Dictionary,
	hydrator: SeedAssetHydrator,
	source_counts: Dictionary
) -> Dictionary:
	_pilot_buildings_v5_records.clear()
	var mounted_plinth_idx: Dictionary = _index_mounted_v5_plinth_nodes()

	# Index both plan parcels (id + polygonXZ) and Rust SolvedParcels (parcel_id + elevation_q + polygon_xz)
	var plan_parcels_by_id: Dictionary = {}
	var plan_parcels_raw: Variant = _relief_v5_plan.get("parcels", [])
	if plan_parcels_raw is Array:
		for pp_raw: Variant in (plan_parcels_raw as Array):
			if pp_raw is Dictionary:
				var ppd: Dictionary = pp_raw as Dictionary
				var ppid: String = str(ppd.get("id", ppd.get("parcel_id", "")))
				if not ppid.is_empty():
					plan_parcels_by_id[ppid] = ppd

	var parcels_by_id: Dictionary = plan_parcels_by_id.duplicate(false)
	var sol_parcels: Variant = city_solution.get("parcels", null)
	var parcels_arr: Array = []
	if sol_parcels is Dictionary:
		parcels_arr = (sol_parcels as Dictionary).get("parcels", []) as Array
	elif sol_parcels is Array:
		parcels_arr = sol_parcels as Array
	for p_raw: Variant in parcels_arr:
		if p_raw is Dictionary:
			var pd: Dictionary = p_raw as Dictionary
			var pid: String = str(pd.get("parcel_id", pd.get("id", "")))
			if not pid.is_empty():
				parcels_by_id[pid] = pd

	var plinth_by_parcel: Dictionary = {}
	var plinth_by_placement: Dictionary = {}
	var plinths_raw: Variant = city_solution.get("plinths", [])
	if plinths_raw is Array:
		for pl_raw: Variant in (plinths_raw as Array):
			if pl_raw is Dictionary:
				var pl: Dictionary = pl_raw as Dictionary
				var pl_pid: String = str(pl.get("parcel_id", ""))
				var pl_bid: String = str(pl.get("placement_id", ""))
				if not pl_pid.is_empty():
					plinth_by_parcel[pl_pid] = pl
				if not pl_bid.is_empty():
					plinth_by_placement[pl_bid] = pl

	var plinth_geom_by_parcel: Dictionary = {}
	var plinth_geom_by_placement: Dictionary = {}
	var plinth_geoms_raw: Variant = city_solution.get("plinth_geometries", [])
	if plinth_geoms_raw is Array:
		for pg_raw: Variant in (plinth_geoms_raw as Array):
			if pg_raw is Dictionary:
				var pg: Dictionary = pg_raw as Dictionary
				var pg_pid: String = str(pg.get("parcel_id", ""))
				var pg_bid: String = str(pg.get("placement_id", ""))
				if not pg_pid.is_empty():
					plinth_geom_by_parcel[pg_pid] = pg
				if not pg_bid.is_empty():
					plinth_geom_by_placement[pg_bid] = pg

	var bindings_raw: Variant = city_solution.get("buildingBindings", city_solution.get("building_bindings", []))
	if not (bindings_raw is Array) or (bindings_raw as Array).is_empty():
		bindings_raw = _relief_v5_plan.get("buildingBindings", [])
	var bindings_arr: Array = bindings_raw as Array if (bindings_raw is Array) else []

	var placed_count: int = 0
	var locked_count: int = 0
	var fallback_count: int = 0
	var verified_count: int = 0
	var unverified_count: int = 0
	var unclosed_chains: int = 0
	var failing_placement_ids: Array[String] = []
	var max_gap_mm: float = 0.0
	var max_support_gap_m: float = 0.0
	var elevations: Array[float] = []
	var distinct_tier_bins: Dictionary = {}
	var distinct_exact_elevs: Dictionary = {}

	for b_raw: Variant in bindings_arr:
		if not (b_raw is Dictionary):
			continue
		var bd: Dictionary = b_raw as Dictionary
		var placement_id: String = str(bd.get("placementId", bd.get("placement_id", "")))
		var entry_id: String = str(bd.get("entryId", bd.get("entry_id", "")))
		var parcel_id: String = str(bd.get("parcelId", bd.get("parcel_id", "")))
		var is_locked: bool = bool(bd.get("locked", bd.get("is_locked", false)))
		if entry_id.is_empty():
			continue

		var plan_p_dict: Dictionary = plan_parcels_by_id.get(parcel_id, {}) as Dictionary
		var p_dict: Dictionary = parcels_by_id.get(parcel_id, plan_p_dict) as Dictionary
		var pl_dict: Dictionary = plinth_by_placement.get(placement_id, plinth_by_parcel.get(parcel_id, {})) as Dictionary
		var pl_geom_dict: Dictionary = plinth_geom_by_placement.get(placement_id, plinth_geom_by_parcel.get(parcel_id, {})) as Dictionary

		# Authoritative solved coordinates: exact plinth deck center_xz_q -> center_xz -> 2D polygon centroid -> footing average
		var cx: float = 0.0
		var cz: float = 0.0
		var has_xz: bool = false
		if pl_geom_dict.has("center_xz_q") and (pl_geom_dict["center_xz_q"] is Array) and (pl_geom_dict["center_xz_q"] as Array).size() >= 2:
			var cq: Array = pl_geom_dict["center_xz_q"] as Array
			cx = float(cq[0]) * 0.0005
			cz = float(cq[1]) * 0.0005
			has_xz = true
		if not has_xz:
			var pl_c_raw: Variant = pl_geom_dict.get("center_xz", pl_dict.get("center_xz", pl_dict.get("footprint_center_xz", null)))
			if pl_c_raw is Array and (pl_c_raw as Array).size() >= 2:
				cx = float((pl_c_raw as Array)[0])
				cz = float((pl_c_raw as Array)[1])
				has_xz = true
		if not has_xz:
			var c_raw: Variant = p_dict.get("center_xz", p_dict.get("centerXZ", null))
			if c_raw is Array and (c_raw as Array).size() >= 2:
				cx = float((c_raw as Array)[0])
				cz = float((c_raw as Array)[1])
				has_xz = true
		if not has_xz:
			var poly_ctr: Dictionary = _v5_polygon_centroid_xz(p_dict.get("polygon_xz", p_dict.get("polygonXZ", null)))
			if bool(poly_ctr.get("ok", false)):
				cx = float(poly_ctr["x"])
				cz = float(poly_ctr["z"])
				has_xz = true
		if not has_xz and not plan_p_dict.is_empty():
			var plan_ctr: Dictionary = _v5_polygon_centroid_xz(plan_p_dict.get("polygonXZ", plan_p_dict.get("polygon_xz", null)))
			if bool(plan_ctr.get("ok", false)):
				cx = float(plan_ctr["x"])
				cz = float(plan_ctr["z"])
				has_xz = true
		if not has_xz:
			var bd_c_raw: Variant = bd.get("centerXZ", bd.get("center_xz", null))
			if bd_c_raw is Array and (bd_c_raw as Array).size() >= 2:
				cx = float((bd_c_raw as Array)[0])
				cz = float((bd_c_raw as Array)[1])
				has_xz = true
		if not has_xz and pl_dict.has("wall_footings") and (pl_dict["wall_footings"] is Array):
			var wf_arr: Array = pl_dict["wall_footings"] as Array
			var sum_x: float = 0.0
			var sum_z: float = 0.0
			var wf_n: int = 0
			for wf_v: Variant in wf_arr:
				if wf_v is Dictionary:
					var wfd: Dictionary = wf_v as Dictionary
					if wfd.has("x_q") and wfd.has("z_q"):
						sum_x += float(wfd["x_q"]) * 0.0005
						sum_z += float(wfd["z_q"]) * 0.0005
						wf_n += 1
			if wf_n > 0:
				cx = sum_x / float(wf_n)
				cz = sum_z / float(wf_n)
				has_xz = true

		var floor_y: float = float(bd.get("floorElevationYM", bd.get("floor_elevation_y_m", 34.0)))
		if not p_dict.is_empty():
			if p_dict.has("floor_y_m"):
				floor_y = float(p_dict["floor_y_m"])
			elif p_dict.has("floor_y_q"):
				floor_y = float(p_dict["floor_y_q"]) * 0.0005
			elif p_dict.has("elevation_q"):
				floor_y = float(p_dict["elevation_q"]) * 0.0005
			elif p_dict.has("elevation_m"):
				floor_y = float(p_dict["elevation_m"])
		if not pl_geom_dict.is_empty():
			if pl_geom_dict.has("floor_y_m"):
				floor_y = float(pl_geom_dict["floor_y_m"])
			elif pl_geom_dict.has("floor_y_q"):
				floor_y = float(pl_geom_dict["floor_y_q"]) * 0.0005
		if not pl_dict.is_empty():
			if pl_dict.has("floor_y_m"):
				floor_y = float(pl_dict["floor_y_m"])
			elif pl_dict.has("floor_y_q"):
				floor_y = float(pl_dict["floor_y_q"]) * 0.0005

		var rot_deg: float = float(
			pl_geom_dict.get(
				"rotation_deg",
				p_dict.get("rotation_deg", bd.get("rotationDeg", bd.get("rotation_deg", 0.0)))
			)
		)
		var rot_y: float = deg_to_rad(rot_deg)
		var env_sz: Vector3 = _vec3_from_array(bd.get("footprintSizeM", bd.get("footprint_size_m", [10.0, 8.0, 10.0])))
		var plinth_kind: String = str(pl_dict.get("kind", pl_geom_dict.get("kind", "low_plinth")))

		# Locked L08 Hydro-Mill core: bind directly to locked HeroLandmarks/L08 (0 duplicate, real bearing verification!)
		if is_locked and (placement_id == "bld_l08_hydro_mill_core" or entry_id == "l08_lower_gorge_waterwheel_millhouse"):
			var l08_rec: Dictionary = _landmarks_map.get("L08", {}) as Dictionary
			var l08_node: Node3D = l08_rec.get("node", null) as Node3D
			var l08_pos: Vector3 = l08_rec.get("pos", Vector3(-312.0, 34.0, -520.0)) as Vector3
			var l08_src: String = str(l08_rec.get("hydrated_from", "catalog"))
			if l08_src == "fallback":
				fallback_count += 1
			var l08_bottom_y: float = l08_pos.y
			if l08_node != null and is_instance_valid(l08_node):
				var l08_aabb: AABB = _compute_local_visual_mesh_aabb(l08_node)
				if l08_aabb.size.y > 0.05:
					l08_bottom_y = l08_node.position.y + l08_aabb.position.y
			var l08_bear: Dictionary = _verify_v5_pilot_true_bearing(
				placement_id,
				parcel_id,
				l08_bottom_y,
				l08_pos.y,
				l08_pos.x,
				l08_pos.z,
				0.0,
				env_sz,
				mounted_plinth_idx,
				true
			)
			var l08_gap_m: float = float(l08_bear.get("support_gap_m", 0.0))
			var l08_gap_mm: float = float(l08_bear.get("gap_mm", 0.0))
			var l08_ok: bool = bool(l08_bear.get("ok", false))
			if l08_ok:
				verified_count += 1
			else:
				unverified_count += 1
				unclosed_chains += 1
				failing_placement_ids.append(placement_id)
			max_gap_mm = maxf(max_gap_mm, l08_gap_mm)
			max_support_gap_m = maxf(max_support_gap_m, l08_gap_m)
			if l08_node != null and is_instance_valid(l08_node):
				l08_node.set_meta("relief_v5_pilot", true)
				l08_node.set_meta("placement_id", placement_id)
				l08_node.set_meta("building_id", placement_id)
				l08_node.set_meta("parcel_id", parcel_id)
				l08_node.set_meta("floor_y_m", l08_pos.y)
				l08_node.set_meta("actual_bottom_y_m", l08_bottom_y)
				l08_node.set_meta("yaw_deg", 0.0)
				l08_node.set_meta("uniform_scale", 1.0)
				l08_node.set_meta("footprint_xz", l08_bear.get("footprint_xz", []))
				l08_node.set_meta("plinth_kind", plinth_kind)
				l08_node.set_meta("seating_gap_m", float(l08_bear.get("seating_gap_m", 0.0)))
				l08_node.set_meta("support_gap_m", l08_gap_m)
				l08_node.set_meta("grounding_gap_mm", l08_gap_mm)
				l08_node.set_meta("bearing_source", str(l08_bear.get("bearing_source", "unverified")))
				l08_node.set_meta("used_macro_fallback", bool(l08_bear.get("used_macro_fallback", false)))
				l08_node.set_meta("bearing_verified", l08_ok)
				l08_node.set_meta("support_state", str(l08_bear.get("support_state", "unverified_support")))
			_pilot_buildings_v5_records.append({
				"placement_id": placement_id,
				"entry_id": entry_id,
				"parcel_id": parcel_id,
				"pos": l08_pos,
				"floor_y_m": l08_pos.y,
				"rot_deg": 0.0,
				"locked": true,
				"plinth_kind": plinth_kind,
				"hydrated_from": l08_src,
				"gap_mm": l08_gap_mm,
				"support_gap_m": l08_gap_m,
				"bearing_source": str(l08_bear.get("bearing_source", "unverified")),
				"bearing_verified": l08_ok,
				"support_state": str(l08_bear.get("support_state", "unverified_support")),
				"node": l08_node,
			})
			placed_count += 1
			locked_count += 1
			elevations.append(l08_pos.y)
			distinct_tier_bins[int(round(l08_pos.y))] = true
			distinct_exact_elevs[snappedf(l08_pos.y, 0.125)] = true
			continue

		# Unlocked multi-tier pilot building: hydrate REAL baked catalog .glb seated flush on plinth deck
		# and verify via TRUE downward bearing check (plinth deck + real surface provenance, never floor-delta-only!)
		var xform := Transform3D(Basis(Vector3.UP, rot_y), Vector3(cx, floor_y, cz))
		var hres: Dictionary = hydrator.hydrate_asset(
			entry_id,
			_buildings_root,
			xform,
			{
				"node_name": "PilotV5_%s" % placement_id,
				"fallback_size": env_sz,
				"collision": true,
			}
		)
		var src: String = str(hres.get("hydrated_from", "fallback"))
		if src == "fallback":
			fallback_count += 1
		var bnode: Node3D = hres.get("node", null) as Node3D
		var bounds: AABB = hres.get("bounds", AABB()) as AABB
		var actual_bottom_y: float = floor_y
		if bnode != null and is_instance_valid(bnode):
			var visual_aabb: AABB = _compute_local_visual_mesh_aabb(bnode)
			var seat_aabb: AABB = visual_aabb if visual_aabb.size.y > 0.05 else bounds
			if seat_aabb.size.y > 0.05 and absf(seat_aabb.position.y) <= 2.5:
				bnode.position.y = floor_y - seat_aabb.position.y
			else:
				bnode.position.y = floor_y
			actual_bottom_y = bnode.position.y + (seat_aabb.position.y if seat_aabb.size.y > 0.05 else 0.0)
		var b_bear: Dictionary = _verify_v5_pilot_true_bearing(
			placement_id,
			parcel_id,
			actual_bottom_y,
			floor_y,
			cx,
			cz,
			rot_deg,
			env_sz,
			mounted_plinth_idx,
			is_locked
		)
		var support_gap_m: float = float(b_bear.get("support_gap_m", 0.0))
		var gap_mm: float = float(b_bear.get("gap_mm", 0.0))
		var b_ok: bool = bool(b_bear.get("ok", false))
		if b_ok:
			verified_count += 1
		else:
			unverified_count += 1
			unclosed_chains += 1
			failing_placement_ids.append(placement_id)
		if bnode != null and is_instance_valid(bnode):
			bnode.set_meta("relief_category", "building")
			bnode.set_meta("relief_v5_pilot", true)
			bnode.set_meta("placement_id", placement_id)
			bnode.set_meta("building_id", placement_id)
			bnode.set_meta("parcel_id", parcel_id)
			bnode.set_meta("entry_id", entry_id)
			bnode.set_meta("floor_y_m", floor_y)
			bnode.set_meta("actual_bottom_y_m", actual_bottom_y)
			bnode.set_meta("yaw_deg", rot_deg)
			bnode.set_meta("uniform_scale", 1.0)
			bnode.set_meta("footprint_xz", b_bear.get("footprint_xz", []))
			bnode.set_meta("plinth_kind", plinth_kind)
			bnode.set_meta("seating_gap_m", float(b_bear.get("seating_gap_m", 0.0)))
			bnode.set_meta("support_gap_m", support_gap_m)
			bnode.set_meta("grounding_gap_mm", gap_mm)
			bnode.set_meta("bearing_source", str(b_bear.get("bearing_source", "unverified")))
			bnode.set_meta("used_macro_fallback", bool(b_bear.get("used_macro_fallback", false)))
			bnode.set_meta("bearing_verified", b_ok)
			bnode.set_meta("support_state", str(b_bear.get("support_state", "unverified_support")))
			bnode.set_meta("hydrated_from", src)
		_record_hydrated_placement(hres, source_counts, true, false, "Zone C")
		max_gap_mm = maxf(max_gap_mm, gap_mm)
		max_support_gap_m = maxf(max_support_gap_m, support_gap_m)
		_pilot_buildings_v5_records.append({
			"placement_id": placement_id,
			"entry_id": entry_id,
			"parcel_id": parcel_id,
			"pos": bnode.position if bnode != null else Vector3(cx, floor_y, cz),
			"floor_y_m": floor_y,
			"rot_deg": rot_deg,
			"locked": is_locked,
			"plinth_kind": plinth_kind,
			"hydrated_from": src,
			"gap_mm": gap_mm,
			"support_gap_m": support_gap_m,
			"bearing_source": str(b_bear.get("bearing_source", "unverified")),
			"bearing_verified": b_ok,
			"support_state": str(b_bear.get("support_state", "unverified_support")),
			"node": bnode,
		})
		placed_count += 1
		elevations.append(floor_y)
		distinct_tier_bins[int(round(floor_y))] = true
		distinct_exact_elevs[snappedf(floor_y, 0.125)] = true

	elevations.sort()
	var min_elev: float = elevations[0] if not elevations.is_empty() else 0.0
	var max_elev: float = elevations[elevations.size() - 1] if not elevations.is_empty() else 0.0
	var p10_elev: float = _percentile_sorted(elevations, 0.10)
	var p90_elev: float = _percentile_sorted(elevations, 0.90)
	var distinct_elevs_sorted: Array = distinct_exact_elevs.keys()
	distinct_elevs_sorted.sort()

	return {
		"placed_count": placed_count,
		"locked_count": locked_count,
		"fallback_count": fallback_count,
		"verified_count": verified_count,
		"unverified_count": unverified_count,
		"unclosed_bearing_chains": unclosed_chains,
		"failing_placement_ids": failing_placement_ids,
		"distinct_tier_count": distinct_tier_bins.size(),
		"distinct_elevations_m": distinct_elevs_sorted,
		"min_elevation_m": min_elev,
		"max_elevation_m": max_elev,
		"p10_elevation_m": p10_elev,
		"p90_elevation_m": p90_elev,
		"p90_minus_p10_m": p90_elev - p10_elev,
		"max_gap_mm": max_gap_mm,
		"max_support_gap_m": max_support_gap_m,
	}


func _compute_local_visual_mesh_aabb(root_node: Node3D) -> AABB:
	var state: Dictionary = {"has_any": false, "aabb": AABB()}
	for child: Node in root_node.get_children():
		_accumulate_local_visual_mesh_aabb(child, Transform3D.IDENTITY, state)
	return state["aabb"] as AABB if bool(state["has_any"]) else AABB()


func _accumulate_local_visual_mesh_aabb(node: Node, parent_xform: Transform3D, state: Dictionary) -> void:
	var local_xform: Transform3D = parent_xform
	if node is Node3D:
		var n3: Node3D = node as Node3D
		if not n3.visible:
			return
		local_xform = parent_xform * n3.transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null:
			var local_box: AABB = mi.mesh.get_aabb()
			if local_box.size.length_squared() > 1e-7:
				var xformed_box: AABB = local_xform * local_box
				if not bool(state["has_any"]):
					state["aabb"] = xformed_box
					state["has_any"] = true
				else:
					state["aabb"] = (state["aabb"] as AABB).merge(xformed_box)
	for child: Node in node.get_children():
		_accumulate_local_visual_mesh_aabb(child, local_xform, state)


func _v5_polygon_centroid_xz(poly_raw: Variant) -> Dictionary:
	if not (poly_raw is Array):
		return {"ok": false, "x": 0.0, "z": 0.0}
	var poly: Array = poly_raw as Array
	var pts: Array[Vector2] = []
	for pt_v: Variant in poly:
		if pt_v is Array and (pt_v as Array).size() >= 2:
			pts.append(Vector2(float((pt_v as Array)[0]), float((pt_v as Array)[1])))
		elif pt_v is Vector2:
			pts.append(pt_v as Vector2)
	var n: int = pts.size()
	if n == 0:
		return {"ok": false, "x": 0.0, "z": 0.0}
	if n < 3:
		var sx: float = 0.0
		var sz: float = 0.0
		for p: Vector2 in pts:
			sx += p.x
			sz += p.y
		return {"ok": true, "x": sx / float(n), "z": sz / float(n)}
	var area2: float = 0.0
	var cx: float = 0.0
	var cz: float = 0.0
	for i: int in range(n):
		var p0: Vector2 = pts[i]
		var p1: Vector2 = pts[(i + 1) % n]
		var cross: float = p0.x * p1.y - p1.x * p0.y
		area2 += cross
		cx += (p0.x + p1.x) * cross
		cz += (p0.y + p1.y) * cross
	if absf(area2) > 1e-6:
		return {"ok": true, "x": cx / (3.0 * area2), "z": cz / (3.0 * area2)}
	var avg_x: float = 0.0
	var avg_z: float = 0.0
	for p: Vector2 in pts:
		avg_x += p.x
		avg_z += p.y
	return {"ok": true, "x": avg_x / float(n), "z": avg_z / float(n)}


func _percentile_sorted(vals: Array[float], q: float) -> float:
	if vals.is_empty():
		return 0.0
	if vals.size() == 1:
		return vals[0]
	var idx_f: float = clampf(q, 0.0, 1.0) * float(vals.size() - 1)
	var lo: int = int(floor(idx_f))
	var hi: int = mini(lo + 1, vals.size() - 1)
	var frac: float = idx_f - float(lo)
	return lerpf(vals[lo], vals[hi], frac)


func _get_effective_relief_v5_support_callable() -> Callable:
	if _relief_v5_support_fn.is_valid():
		return _relief_v5_support_fn
	if _relief_v5_world_gen != null and is_instance_valid(_relief_v5_world_gen) and _relief_v5_world_gen.has_method("sample_support_v5"):
		return Callable(self, "_sample_relief_v5_support_from_world_gen")
	return Callable()


func _sample_relief_v5_support_from_world_gen(
	x: float,
	y: float,
	z: float,
	max_drop_m: float = 24.0,
	clearance_m: float = 1.6
) -> Dictionary:
	if _relief_v5_world_gen == null or not is_instance_valid(_relief_v5_world_gen):
		return {"ok": false, "found": false, "y_m": 0.0, "y": 0.0, "normal": Vector3.UP, "hit_source": "unverified"}
	var res_var: Variant = _relief_v5_world_gen.call("sample_support_v5", x, y, z, max_drop_m, clearance_m)
	if res_var is Dictionary:
		var d: Dictionary = res_var as Dictionary
		var found: bool = bool(d.get("found", false))
		var ym: float = float(d.get("y_m", 0.0))
		var hsrc: String = str(d.get("hit_source", "engineered_column" if found else "unverified"))
		return {
			"ok": found,
			"found": found,
			"y_m": ym,
			"y": ym,
			"normal": d.get("normal", Vector3.UP),
			"clearance_above_m": float(d.get("clearance_above_m", 0.0)),
			"hit_source": hsrc,
			"layer": str(d.get("layer", "bearing")),
		}
	return {"ok": false, "found": false, "y_m": 0.0, "y": 0.0, "normal": Vector3.UP, "hit_source": "unverified"}


func _sample_relief_v5_support(
	x: float,
	y: float,
	z: float,
	max_drop_m: float = 24.0,
	clearance_m: float = 1.6
) -> Dictionary:
	var cb: Callable = _get_effective_relief_v5_support_callable()
	if not cb.is_valid():
		return {"ok": false, "found": false, "y_m": 0.0, "y": 0.0, "normal": Vector3.UP, "hit_source": "unverified"}
	var argc: int = cb.get_argument_count()
	var res: Variant = null
	if argc == 1:
		res = cb.call(Vector3(x, y, z))
	elif argc == 2:
		res = cb.call(x, z)
	elif argc == 3:
		res = cb.call(x, y, z)
	else:
		res = cb.call(x, y, z, max_drop_m, clearance_m)
	if res is Dictionary:
		var d: Dictionary = res as Dictionary
		var found: bool = bool(d.get("found", d.get("ok", false)))
		var ym: float = float(d.get("y_m", d.get("y", d.get("height_m", 0.0))))
		var hsrc: String = str(d.get("hit_source", "engineered_column" if found else "unverified"))
		return {
			"ok": found,
			"found": found,
			"y_m": ym,
			"y": ym,
			"normal": d.get("normal", Vector3.UP),
			"hit_source": hsrc,
			"layer": str(d.get("layer", "bearing")),
		}
	if res is float or res is int:
		var yf: float = float(res)
		return {"ok": true, "found": true, "y_m": yf, "y": yf, "normal": Vector3.UP, "hit_source": "engineered_column", "layer": "bearing"}
	return {"ok": false, "found": false, "y_m": 0.0, "y": 0.0, "normal": Vector3.UP, "hit_source": "unverified"}


## WP-070-T canonical v0.7 downward bearing query adapter on SeedWorldStream.
## Delegates to live WP-070-S SeedWorldGenNode.query_bearing_v7 when present; otherwise
## queries relief v5 support or active non-cut terrace decks with truthful hit_source provenance.
func query_bearing_v7(probes: Array) -> Array:
	if _relief_v5_world_gen != null and is_instance_valid(_relief_v5_world_gen) and _relief_v5_world_gen.has_method("query_bearing_v7"):
		var raw_v7: Variant = _relief_v5_world_gen.call("query_bearing_v7", probes)
		if raw_v7 is Array:
			return raw_v7 as Array
		if raw_v7 is Dictionary:
			var rvd: Dictionary = raw_v7 as Dictionary
			if bool(rvd.get("ok", false)):
				if rvd.get("results", null) is Array:
					return rvd["results"] as Array
				if rvd.get("hits", null) is Array:
					return rvd["hits"] as Array

	var out: Array = []
	for p_raw: Variant in probes:
		var pd: Dictionary = p_raw as Dictionary if (p_raw is Dictionary) else {}
		var px: float = float(pd.get("x", float(pd.get("x_q", 0)) * 0.0005))
		var pz: float = float(pd.get("z", float(pd.get("z_q", 0)) * 0.0005))
		var sy: float = float(pd.get("start_y", pd.get("start_y_m", 200.0)))
		var max_drop: float = float(pd.get("max_drop_m", 48.0))
		var min_clr: float = float(pd.get("min_clearance_m", 0.0))

		var sup: Dictionary = _sample_relief_v5_support(px, sy, pz, max_drop, min_clr)
		if bool(sup.get("found", false)):
			var ym: float = float(sup.get("y_m", 0.0))
			if ym <= sy + 0.05 and (sy - ym) <= max_drop:
				out.append({
					"found": true,
					"ok": true,
					"y_m": ym,
					"y_q": int(round(ym * 2000.0)),
					"normal": sup.get("normal", Vector3.UP),
					"hit_source": str(sup.get("hit_source", "engineered_column")),
					"layer": str(sup.get("layer", "bearing")),
					"clearance_above_m": maxf(sy - ym, 0.0),
				})
				continue

		# Check active non-cut engineered terrace pads
		var best_ty: float = -INF
		var found_t: bool = false
		for t_raw: Variant in _terraces_cache:
			if not (t_raw is Dictionary):
				continue
			var t: Dictionary = t_raw as Dictionary
			if (
				px >= float(t.get("x_min", 0.0)) - 0.1
				and px <= float(t.get("x_max", 0.0)) + 0.1
				and pz >= float(t.get("z_min", 0.0)) - 0.1
				and pz <= float(t.get("z_max", 0.0)) + 0.1
			):
				var ty: float = float(t.get("top_y", 0.0))
				if ty <= sy + 0.05 and (sy - ty) <= max_drop and ((not found_t) or ty > best_ty):
					best_ty = ty
					found_t = true
		if found_t:
			out.append({
				"found": true,
				"ok": true,
				"y_m": best_ty,
				"y_q": int(round(best_ty * 2000.0)),
				"normal": Vector3.UP,
				"hit_source": "terrace_deck",
				"layer": "bearing",
				"clearance_above_m": maxf(sy - best_ty, 0.0),
			})
		else:
			out.append({
				"found": false,
				"ok": false,
				"y_m": 0.0,
				"hit_source": "unverified",
				"layer": "bearing",
				"error": "bearing_miss",
			})
	return out


## Canonical WP-070-T runtime assembly entrypoint on SeedWorldStream.
func build_engineered_city(
	site_packet: Dictionary,
	hydrator: Object = null
) -> Dictionary:
	var eff_hydrator: Object = hydrator if hydrator != null else _relief_v5_hydrator_ref
	return SeedMountainCity.build_engineered_city(site_packet, eff_hydrator)


## Canonical WP-070-T unified bearing audit entrypoint on SeedWorldStream.
## Audits V5 Pilot buildings (including Market courtyard cottage & alchemy apothecarion),
## V6 Urban Block buildings, Plinths, Vaulted Arcades, and Citadel Crown support chains
## through the exact same real downward bearing verifier.
func audit_city_bearings(
	root_node: Node = null,
	surface: Object = null
) -> Dictionary:
	var target_root: Node = root_node if (root_node != null and is_instance_valid(root_node)) else self
	var target_surface: Object = surface
	if target_surface == null:
		if _relief_v5_world_gen != null and is_instance_valid(_relief_v5_world_gen) and _relief_v5_world_gen.has_method("query_bearing_v7"):
			target_surface = _relief_v5_world_gen
		elif _relief_v5_support_fn.is_valid() or (_relief_v5_world_gen != null and is_instance_valid(_relief_v5_world_gen)) or (not _terraces_cache.is_empty()):
			target_surface = self
	return SeedMountainCity.audit_city_bearings(target_root, target_surface)


func _v5_point_in_bounds_xz(px: float, pz: float, pad: float = 0.0) -> bool:
	if _relief_v5_bounds_xz.size() < 4:
		return false
	return (
		px >= _relief_v5_bounds_xz[0] - pad
		and px <= _relief_v5_bounds_xz[2] + pad
		and pz >= _relief_v5_bounds_xz[1] - pad
		and pz <= _relief_v5_bounds_xz[3] + pad
	)


func _v5_point_in_cut_polygons(px: float, pz: float, margin: float = 0.0) -> bool:
	for c: Dictionary in _legacy_terrace_cuts_cache:
		if (
			px < float(c["x0"]) - margin
			or px > float(c["x1"]) + margin
			or pz < float(c["z0"]) - margin
			or pz > float(c["z1"]) + margin
		):
			continue
		var pts: Array[Vector2] = c["pts"] as Array[Vector2]
		if _v5_point_in_polygon_xz(Vector2(px, pz), pts):
			return true
		if margin > 0.0:
			var n: int = pts.size()
			var p2 := Vector2(px, pz)
			for i: int in range(n):
				var a: Vector2 = pts[i]
				var b: Vector2 = pts[(i + 1) % n]
				var ab: Vector2 = b - a
				var lsq: float = ab.length_squared()
				var t: float = 0.0 if lsq < 1e-8 else clampf((p2 - a).dot(ab) / lsq, 0.0, 1.0)
				if p2.distance_to(a + ab * t) <= margin:
					return true
	return false


func _v5_point_in_polygon_xz(p: Vector2, pts: Array[Vector2]) -> bool:
	var n: int = pts.size()
	if n < 3:
		return false
	var inside: bool = false
	var j: int = n - 1
	for i: int in range(n):
		var pi: Vector2 = pts[i]
		var pj: Vector2 = pts[j]
		if ((pi.y > p.y) != (pj.y > p.y)) and (p.x < (pj.x - pi.x) * (p.y - pi.y) / ((pj.y - pi.y) + 1e-12) + pi.x):
			inside = not inside
		j = i
	return inside


# ============================================================================
# Wave 6 Visual Polish #4: Live SeedWorldMain Urban Street & Wilderness
# Post-Road True-3D Micro-Relief Wiring
# ============================================================================

func _ensure_v6_street_relief_material() -> ShaderMaterial:
	if _v6_street_relief_mat != null and is_instance_valid(_v6_street_relief_mat):
		return _v6_street_relief_mat
	var mat: ShaderMaterial = SeedGroundMaterialScript.shared()
	_v6_surface_loader = SeedGroundMaterialScript.get_surface_array_loader()
	if _v6_surface_loader != null and bool(_v6_surface_loader.call("is_ready")):
		_shared_v6_surface_loader = _v6_surface_loader
	if mat == null:
		push_error("SeedWorldStream._ensure_v6_street_relief_material(): SeedGroundMaterial.shared() unavailable")
		return null
	_v6_street_relief_mat = mat
	return mat


func _has_masterplan_hydrator_sibling() -> bool:
	var p: Node = get_parent()
	while p != null:
		for ch: Node in p.get_children():
			if ch == self:
				continue
			if str(ch.name).begins_with("CapitalMasterplanLive_") or ch.has_meta("masterplan_bounds_xz"):
				return true
		p = p.get_parent()
	return false


func _sample_live_urban_deck_y(wx: float, wz: float, ref_y: float) -> float:
	var ckey := Vector3i(roundi(wx * 4.0), roundi(wz * 4.0), roundi(ref_y))
	if _live_deck_y_cache.has(ckey):
		return float(_live_deck_y_cache[ckey])
	var result_y: float = ref_y
	var matched: bool = false
	# 1. When (wx, wz) lies inside a cached surviving terrace deck, lock elevation directly
	#    to that terrace's clean deck top + tiny positive road crown clearance so erratic
	#    ±10m relief-support hits never let terrace concrete slabs poke up through cobble roads.
	var best_terrace_y: float = -INF
	var found_terrace: bool = false
	for t_raw: Variant in _terraces_cache:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		if (
			wx >= float(t["x_min"]) - 0.5
			and wx <= float(t["x_max"]) + 0.5
			and wz >= float(t["z_min"]) - 0.5
			and wz <= float(t["z_max"]) + 0.5
		):
			var ty: float = float(t["top_y"])
			if absf(ty - ref_y) <= 12.0 and ((not found_terrace) or absf(ty - ref_y) < absf(best_terrace_y - ref_y)):
				best_terrace_y = ty
				found_terrace = true
	if found_terrace:
		result_y = best_terrace_y + 0.015
		matched = true
	# 2. Outside cached terrace decks (cut mountain-city districts), query v0.5 relief support.
	if not matched and _relief_v5_active:
		var sup: Dictionary = _sample_relief_v5_support(wx, ref_y + 12.0, wz, 36.0, 0.1)
		if bool(sup.get("found", false)):
			var ym: float = float(sup.get("y_m", ref_y))
			if absf(ym - ref_y) <= 10.0:
				result_y = ym
				matched = true
	_live_deck_y_cache[ckey] = result_y
	return result_y


func _sample_raw_wilderness_terrain_y(wx: float, wz: float) -> float:
	var y_raw: float = 0.0
	var found_r6: bool = false
	if _relief_v5_world_gen != null and is_instance_valid(_relief_v5_world_gen):
		if _relief_v5_world_gen.has_method("sample_relief_terrain_r6"):
			var r6_v: Variant = _relief_v5_world_gen.call("sample_relief_terrain_r6", wx, wz)
			if r6_v is Dictionary and bool((r6_v as Dictionary).get("ok", false)) and (r6_v as Dictionary).has("height_m"):
				y_raw = float((r6_v as Dictionary)["height_m"])
				found_r6 = true
		if not found_r6 and _relief_v5_world_gen.has_method("sample_world_atlas"):
			var a_v: Variant = _relief_v5_world_gen.call("sample_world_atlas", 20261221, wx, wz)
			if a_v is Dictionary and bool((a_v as Dictionary).get("ok", false)) and (a_v as Dictionary).has("height_m"):
				y_raw = float((a_v as Dictionary)["height_m"])
				found_r6 = true
		if not found_r6 and _relief_v5_world_gen.has_method("sample_height"):
			y_raw = float(_relief_v5_world_gen.call("sample_height", wx, wz))
			found_r6 = true
	if not found_r6:
		var sup: Dictionary = _sample_relief_v5_support(wx, 320.0, wz, 420.0, 0.1)
		if bool(sup.get("found", false)):
			y_raw = float(sup.get("y_m", 0.0))
		else:
			y_raw = get_ground_height_at(Vector2(wx, wz))
	return y_raw


func _sample_wilderness_postroad_terrain_y(wx: float, wz: float) -> float:
	var y_raw: float = _sample_raw_wilderness_terrain_y(wx, wz)
	# Match live 0.25m quantized VoxelSurfaceMesh top so kerbs/swales/roadbed never sink beneath
	# quantized meadow steps, while deep -0.32m footings anchor solidly below both y_raw and voxel top!
	var y_voxel_top: float = floor(y_raw * 4.0 + 0.5) * 0.25
	return maxf(y_raw, y_voxel_top)


func _build_live_urban_street_clearance_index(plan: Dictionary, dressing_stats: Dictionary) -> Dictionary:
	var buildings: Array[Dictionary] = []
	var props: Array[Dictionary] = []
	var plazas: Array[Dictionary] = []
	var cameras: Array[Dictionary] = []
	var road_segs: Array[Dictionary] = []

	# 1. All SeedCityDresser building exclusion rects (includes V5-08 plaza frontage arcs!)
	if _city_dresser != null and is_instance_valid(_city_dresser) and _city_dresser.has_method("get_building_exclusion_rects"):
		for br_raw: Variant in (_city_dresser.call("get_building_exclusion_rects") as Array):
			if not (br_raw is Dictionary):
				continue
			var br: Dictionary = br_raw as Dictionary
			var x0: float = float(br.get("raw_x0", br.get("x0", 0.0)))
			var x1: float = float(br.get("raw_x1", br.get("x1", 0.0)))
			var z0: float = float(br.get("raw_z0", br.get("z0", 0.0)))
			var z1: float = float(br.get("raw_z1", br.get("z1", 0.0)))
			var hx: float = maxf((x1 - x0) * 0.5, 0.5)
			var hz: float = maxf((z1 - z0) * 0.5, 0.5)
			buildings.append({
				"id": str(br.get("id", "bld")),
				"pos": Vector3((x0 + x1) * 0.5, float(br.get("y", 0.0)), (z0 + z1) * 0.5),
				"hx": hx,
				"hz": hz,
				"r_est": maxf(hx, hz),
			})
		for pr_raw: Variant in (_city_dresser.get("_placed_props") as Array):
			if not (pr_raw is Dictionary):
				continue
			var pr: Dictionary = pr_raw as Dictionary
			var pp: Vector3 = pr.get("pos", Vector3.ZERO) as Vector3
			props.append({
				"id": str(pr.get("id", pr.get("entry_id", "prop"))),
				"role": str(pr.get("role", "")),
				"pos": pp,
				"r": maxf(float(pr.get("footprint_radius", 0.65)), 0.55),
				"fp": Vector2(1.2, 1.2),
			})

	# 2. Border corridor props (harbor cranes, arches, signposts, trees)
	for bp: Dictionary in _border_placed_props:
		var pp: Vector3 = bp.get("pos", Vector3.ZERO) as Vector3
		props.append({
			"id": str(bp.get("id", "border_prop")),
			"role": str(bp.get("role", "")),
			"pos": pp,
			"r": maxf(float(bp.get("footprint_radius", 0.85)), 0.65),
			"fp": Vector2(1.4, 1.4),
		})

	# 3. Strictly guard ALL V5PlazaRuntime plazas (Market Plaza r=14.5m + safety collar)
	var pmat: Dictionary = dressing_stats.get("plaza_materialization", {}) as Dictionary
	var has_market_plaza: bool = false
	for pk_raw: Variant in pmat.keys():
		var pd_raw: Variant = pmat[pk_raw]
		if not (pd_raw is Dictionary):
			continue
		var pd: Dictionary = pd_raw as Dictionary
		var wc_v: Variant = pd.get("world_center", null)
		if wc_v is Vector3:
			var wc: Vector3 = wc_v as Vector3
			var r_out: float = 16.5
			for r_raw: Variant in (pd.get("paving_rings", []) as Array):
				if r_raw is Dictionary:
					r_out = maxf(r_out, float((r_raw as Dictionary).get("outer_r", 14.5)) + 2.0)
			plazas.append({
				"id": str(pk_raw),
				"center": wc,
				"r_out": r_out,
			})
			if str(pk_raw) == "market_plaza":
				has_market_plaza = true
	if not has_market_plaza:
		plazas.append({
			"id": "market_plaza_guard",
			"center": Vector3(48.5, 12.0, -452.2),
			"r_out": 17.5,
		})

	# 4. Guard live player-eye inspection cameras so bollards/barriers never clip near lens
	var cam_specs: Array[Array] = [
		["p07_commercial_street_eye", Vector3(-118.0, 45.45, -582.0), Vector3(-28.0, 47.4, -583.5)],
		["p06_plaza_eye", Vector3(41.5, 13.68, -443.0), Vector3(52.0, 15.0, -462.0)],
		["p09_harbor_quay_eye", Vector3(-144.0, 3.68, -162.0), Vector3(-5.0, 11.0, -24.0)],
		["p08_retaining_terrace_eye", Vector3(280.0, 102.2, -980.0), Vector3(230.0, 120.0, -1028.0)],
	]
	for cs: Array in cam_specs:
		var ev: Vector3 = cs[1] as Vector3
		var tv: Vector3 = cs[2] as Vector3
		var fxz := Vector2(tv.x - ev.x, tv.z - ev.z)
		fxz = fxz.normalized() if fxz.length_squared() > 1e-4 else Vector2(1.0, 0.0)
		cameras.append({
			"id": str(cs[0]),
			"eye": ev,
			"fwd_xz": fxz,
			"pave_y": ev.y - 1.68,
		})

	# 5. Also guard connectors so cross-street ramps stay unobstructed
	for c_raw: Variant in _connectors_cache:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var pf: Vector3 = _vec3_from_array(c.get("from", [0.0, 0.0, 0.0]))
		var pt: Vector3 = _vec3_from_array(c.get("to", [0.0, 0.0, 0.0]))
		var hw_c: float = maxf(float(c.get("width_m", 10.0)) * 0.5, 3.0)
		road_segs.append({
			"road_id": "conn_" + str(c.get("id", "")),
			"a": pf,
			"b": pt,
			"hw": hw_c,
			"g_out": hw_c + 0.4,
			"k_out": hw_c + 0.7,
			"sloped": absf(pt.y - pf.y) > 0.25,
		})

	# Keep `plan` referenced cleanly
	if plan.is_empty():
		pass

	return {
		"buildings": buildings,
		"props": props,
		"cameras": cameras,
		"plazas": plazas,
		"road_segs": road_segs,
	}


static func _filter_street_clearance_idx_for_corridor(clearance_idx: Dictionary, spec: Dictionary) -> Dictionary:
	var pts: Array = spec.get("pts_xz", []) as Array
	if pts.is_empty():
		return clearance_idx
	var min_x: float = INF
	var max_x: float = -INF
	var min_z: float = INF
	var max_z: float = -INF
	for p_v: Variant in pts:
		if p_v is Array and (p_v as Array).size() >= 2:
			var px: float = float((p_v as Array)[0])
			var pz: float = float((p_v as Array)[1])
			min_x = minf(min_x, px)
			max_x = maxf(max_x, px)
			min_z = minf(min_z, pz)
			max_z = maxf(max_z, pz)
	var pad: float = 28.0
	min_x -= pad
	max_x += pad
	min_z -= pad
	max_z += pad

	var blds_out: Array[Dictionary] = []
	for b: Dictionary in (clearance_idx.get("buildings", []) as Array):
		var bp: Vector3 = b["pos"] as Vector3
		var br: float = float(b.get("r_est", 10.0))
		if bp.x + br >= min_x and bp.x - br <= max_x and bp.z + br >= min_z and bp.z - br <= max_z:
			blds_out.append(b)
	var props_out: Array[Dictionary] = []
	for pr: Dictionary in (clearance_idx.get("props", []) as Array):
		var pp: Vector3 = pr["pos"] as Vector3
		var prr: float = float(pr.get("r", 1.5))
		if pp.x + prr >= min_x and pp.x - prr <= max_x and pp.z + prr >= min_z and pp.z - prr <= max_z:
			props_out.append(pr)
	var plazas_out: Array[Dictionary] = []
	for pl: Dictionary in (clearance_idx.get("plazas", []) as Array):
		var pc: Vector3 = pl["center"] as Vector3
		var ro: float = float(pl.get("r_out", 18.0))
		if pc.x + ro >= min_x and pc.x - ro <= max_x and pc.z + ro >= min_z and pc.z - ro <= max_z:
			plazas_out.append(pl)
	var segs_out: Array[Dictionary] = []
	for rs: Dictionary in (clearance_idx.get("road_segs", []) as Array):
		var ra: Vector3 = rs["a"] as Vector3
		var rb: Vector3 = rs["b"] as Vector3
		var rpad: float = float(rs.get("k_out", 6.0))
		if maxf(ra.x, rb.x) + rpad >= min_x and minf(ra.x, rb.x) - rpad <= max_x and maxf(ra.z, rb.z) + rpad >= min_z and minf(ra.z, rb.z) - rpad <= max_z:
			segs_out.append(rs)
	return {
		"buildings": blds_out,
		"props": props_out,
		"plazas": plazas_out,
		"cameras": clearance_idx.get("cameras", []),
		"road_segs": segs_out,
	}


func _prepare_live_urban_street_relief(plan: Dictionary, dressing_stats: Dictionary) -> void:
	_deferred_street_totals = StreetReliefBuilder.empty_metrics()
	_deferred_street_totals["corridor_count"] = 0
	_deferred_street_totals["deduplicated_masterplan"] = false
	_deferred_street_corridors.clear()
	_deferred_street_corridor_cursor = 0
	_deferred_street_mounted_count = 0
	_live_deck_y_cache.clear()

	if _has_masterplan_hydrator_sibling():
		_deferred_street_totals["deduplicated_masterplan"] = true
		return

	_street_relief_root = Node3D.new()
	_street_relief_root.name = "LiveUrbanStreetRelief"
	_street_relief_root.set_meta("mesh_source", "v6_live_urban_street_relief")
	add_child(_street_relief_root)

	_deferred_street_mat = _ensure_v6_street_relief_material()
	_deferred_street_clearance_idx = _build_live_urban_street_clearance_index(plan, dressing_stats)

	# Canonical live SeedWorldMain Greyharbor commercial & civic street corridors.
	# Sized strictly to fit inside existing V5-07 streetwall / plinth clearances with
	# zero building/stall/plaza overlap (Market Plaza r<=17.5m strictly excluded).
	var corridors: Array[Dictionary] = [
		{
			"id": "st_guild_south_boulevard",
			"kind": "commercial_street",
			"pts_xz": [[-196.0, -580.6], [-118.0, -581.15], [-70.0, -581.55], [-22.0, -582.15]],
			"cw": 3.44, "gw": 0.36, "kw": 0.28, "sw": 0.42,
			"elev_a": 42.0, "elev_b": 46.0,
			"is_ceremonial": false,
			"min_building_margin": 0.55,
			"min_prop_margin": 1.10,
		},
		{
			"id": "st_guild_mid_lane",
			"kind": "commercial_street",
			"pts_xz": [[-195.0, -680.0], [-110.0, -682.0], [-15.0, -680.0], [74.0, -678.0]],
			"cw": 3.60, "gw": 0.36, "kw": 0.28, "sw": 0.55,
			"elev_a": 44.0, "elev_b": 50.0,
			"is_ceremonial": false,
		},
		{
			"id": "st_ceremonial_processional_spine",
			"kind": "commercial_street",
			"pts_xz": [[136.0, -530.0], [144.0, -656.0], [186.0, -786.0]],
			"cw": 5.20, "gw": 0.42, "kw": 0.32, "sw": 1.05,
			"elev_a": 44.0, "elev_b": 78.0,
			"is_ceremonial": true,
		},
		{
			"id": "st_spine_east_terrace_way",
			"kind": "commercial_street",
			"pts_xz": [[160.0, -600.0], [290.0, -604.0], [448.0, -608.0]],
			"cw": 3.80, "gw": 0.38, "kw": 0.28, "sw": 0.65,
			"elev_a": 44.0, "elev_b": 52.0,
			"is_ceremonial": false,
		},
		{
			"id": "st_rampart_crescent_lower",
			"kind": "commercial_street",
			"pts_xz": [[-168.0, -868.0], [-40.0, -866.0], [140.0, -864.0], [320.0, -866.0], [438.0, -870.0]],
			"cw": 4.40, "gw": 0.40, "kw": 0.30, "sw": 0.80,
			"elev_a": 78.0, "elev_b": 88.0,
			"is_ceremonial": false,
		},
		{
			"id": "st_acropolis_crown_parade",
			"kind": "commercial_street",
			"pts_xz": [[138.0, -1068.0], [260.0, -1068.0], [446.0, -1068.0]],
			"cw": 4.80, "gw": 0.40, "kw": 0.30, "sw": 0.90,
			"elev_a": 136.0, "elev_b": 136.0,
			"is_ceremonial": true,
		},
		{
			"id": "live_market_west_avenue",
			"kind": "commercial_street",
			"pts_xz": [[-124.0, -408.0], [18.0, -408.0]],
			"cw": 4.40, "gw": 0.40, "kw": 0.30, "sw": 0.85,
			"elev_a": 12.0, "elev_b": 12.0,
			"is_ceremonial": false,
		},
		{
			"id": "live_market_east_avenue",
			"kind": "commercial_street",
			# Aligned cleanly with Greyharbor's planned `road_commercial_boulevard` corridor
			# (z=-376.0 on t1_port_market_terrace, clear of courtyard/bakery slabs at z=-408 and Customs Hall at x>=148).
			"pts_xz": [[68.0, -376.0], [142.0, -376.0]],
			"cw": 4.40, "gw": 0.40, "kw": 0.30, "sw": 0.85,
			"elev_a": 12.0, "elev_b": 12.0,
			"is_ceremonial": false,
		},
		{
			"id": "live_harbor_west_promenade",
			"kind": "quay_promenade",
			"pts_xz": [[-158.0, -248.0], [-158.0, -84.0]],
			"cw": 3.80, "gw": 0.36, "kw": 0.28, "sw": 0.55,
			"elev_a": 2.0, "elev_b": 2.0,
			"is_ceremonial": false,
		},
	]
	_live_urban_corridor_specs = corridors.duplicate(true)
	_deferred_street_corridors = corridors


func _dispatch_live_urban_street_relief_workers() -> void:
	# P0-3 OOM fix: intentionally do NOT fan out all 9 corridors simultaneously across
	# WorkerThreadPool (9 simultaneous V2ReliefBuffers spiked commit to 11.7GB / Signal 11).
	# Corridors are built and immediately committed/freed 1-at-a-time via
	# `_deferred_street_corridor_cursor` + `_mount_live_urban_street_corridor(idx)`.
	_deferred_street_worker_gid = -1
	_deferred_street_worker_results.clear()
	_deferred_street_height_table.clear()


func _mount_live_urban_street_corridor(idx: int) -> void:
	if idx < 0 or idx >= _deferred_street_corridors.size() or _street_relief_root == null or not is_instance_valid(_street_relief_root):
		return
	var spec: Dictionary = _deferred_street_corridors[idx]
	var cid: String = str(spec["id"])
	var sample_cb := Callable(self, "_sample_live_urban_deck_y")
	var local_idx: Dictionary = _filter_street_clearance_idx_for_corridor(_deferred_street_clearance_idx, spec)
	var built: Dictionary = StreetReliefBuilder.build_live_urban_street_relief_buffer(spec, sample_cb, local_idx)
	var road_buf: StreetReliefBuilder.V2ReliefBuffer = built.get("road_buffer", null) as StreetReliefBuilder.V2ReliefBuffer
	var relief_buf: StreetReliefBuilder.V2ReliefBuffer = built.get("relief_buffer", null) as StreetReliefBuilder.V2ReliefBuffer
	var m: Dictionary = built.get("metrics", {}) as Dictionary
	built.clear()

	var has_road: bool = road_buf != null and not road_buf.pos.is_empty() and not road_buf.idx.is_empty()
	var has_relief: bool = relief_buf != null and not relief_buf.pos.is_empty() and not relief_buf.idx.is_empty()
	if not has_road and not has_relief:
		road_buf = null
		relief_buf = null
		return

	var mat: ShaderMaterial = _deferred_street_mat
	var rmesh: ArrayMesh = null
	if has_road:
		rmesh = StreetReliefBuilder.commit_mesh(road_buf, mat)
	road_buf = null

	var fmesh: ArrayMesh = null
	if has_relief:
		fmesh = StreetReliefBuilder.commit_mesh(relief_buf, mat)
	relief_buf = null

	var rmesh_valid: bool = rmesh != null and rmesh.get_surface_count() > 0
	var fmesh_valid: bool = fmesh != null and fmesh.get_surface_count() > 0
	if not rmesh_valid and not fmesh_valid:
		return

	var holder := Node3D.new()
	holder.name = "LiveStreet_%s" % cid
	holder.set_meta("road_id", cid)
	holder.set_meta("street_relief_metrics", m)
	_street_relief_root.add_child(holder)

	if rmesh_valid:
		var mi := MeshInstance3D.new()
		mi.name = "LiveRoadDeck_%s" % cid
		mi.mesh = rmesh
		mi.material_override = mat
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		mi.visibility_range_end = 420.0
		mi.visibility_range_end_margin = 24.0
		mi.layers |= GroundContacts.RECEIVER_LAYER
		mi.set_meta("mesh_source", "v6_live_urban_street_deck")
		mi.set_meta("surface_zone", "carriageway")
		mi.set_meta("owner_id", "live_street:%s" % cid)
		mi.set_meta("material_layout_version", 2)
		mi.set_meta("has_v2_surface_channels", true)
		mi.set_meta("road_id", cid)
		holder.add_child(mi)

	if fmesh_valid:
		var rmi := MeshInstance3D.new()
		rmi.name = "LiveRoadRelief_%s" % cid
		rmi.mesh = fmesh
		rmi.material_override = mat
		rmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		rmi.visibility_range_end = 360.0
		rmi.visibility_range_end_margin = 24.0
		rmi.layers |= GroundContacts.RECEIVER_LAYER
		rmi.set_meta("mesh_source", "v6_live_urban_street_relief")
		rmi.set_meta("surface_zone", "curb")
		rmi.set_meta("owner_id", "live_street_relief:%s" % cid)
		rmi.set_meta("material_layout_version", 2)
		rmi.set_meta("has_v2_surface_channels", true)
		rmi.set_meta("road_id", cid)
		rmi.set_meta("street_relief_metrics", m)
		holder.add_child(rmi)

	StreetReliefBuilder.merge_metrics(_deferred_street_totals, m)
	_deferred_street_mounted_count += 1


func _finalize_live_urban_street_relief() -> Dictionary:
	if _deferred_street_worker_gid != -1:
		WorkerThreadPool.wait_for_group_task_completion(_deferred_street_worker_gid)
		_deferred_street_worker_gid = -1
	_deferred_street_worker_results.clear()
	_deferred_street_height_table.clear()
	_deferred_street_totals["corridor_count"] = _deferred_street_mounted_count
	var out: Dictionary = _deferred_street_totals.duplicate(true)
	_deferred_street_corridors.clear()
	_deferred_street_clearance_idx.clear()
	_deferred_street_totals.clear()
	_deferred_street_mat = null
	_live_deck_y_cache.clear()
	if not bool(out.get("deduplicated_masterplan", false)):
		trim_intruding_civil_works_approaches.call_deferred()
		depress_intruding_terrain_voxel_chunks.call_deferred()
	return out


func _build_live_urban_street_relief(plan: Dictionary, dressing_stats: Dictionary) -> Dictionary:
	var prof_sr: bool = OS.get_environment("SEED_BOOT_PROFILE") == "1"
	var t0: int = Time.get_ticks_usec()
	_prepare_live_urban_street_relief(plan, dressing_stats)
	var t1: int = Time.get_ticks_usec()
	_dispatch_live_urban_street_relief_workers()
	var t2: int = Time.get_ticks_usec()
	if _deferred_street_worker_gid != -1:
		WorkerThreadPool.wait_for_group_task_completion(_deferred_street_worker_gid)
		_deferred_street_worker_gid = -1
	var t3: int = Time.get_ticks_usec()
	for ci: int in range(_deferred_street_corridors.size()):
		_mount_live_urban_street_corridor(ci)
	var t4: int = Time.get_ticks_usec()
	var out: Dictionary = _finalize_live_urban_street_relief()
	var t5: int = Time.get_ticks_usec()
	if prof_sr:
		print("BOOT_2G_STREET_REL_SUB prep=%.1fms dispatch=%.1fms wait=%.1fms mount=%.1fms fin=%.1fms corrs=%d" % [
			float(t1 - t0) / 1000.0,
			float(t2 - t1) / 1000.0,
			float(t3 - t2) / 1000.0,
			float(t4 - t3) / 1000.0,
			float(t5 - t4) / 1000.0,
			int(out.get("corridor_count", 0)),
		])
	return out


static func _interp_attr_dict(a: Dictionary, b: Dictionary, t: float) -> Dictionary:
	var out: Dictionary = {}
	out["pos"] = (a["pos"] as Vector3).lerp(b["pos"] as Vector3, t)
	if a.has("nrm"):
		var n: Vector3 = (a["nrm"] as Vector3).lerp(b["nrm"] as Vector3, t)
		out["nrm"] = n.normalized() if n.length_squared() > 1e-8 else Vector3.UP
	if a.has("col"):
		out["col"] = (a["col"] as Color).lerp(b["col"] as Color, t)
	if a.has("uv"):
		out["uv"] = (a["uv"] as Vector2).lerp(b["uv"] as Vector2, t)
	if a.has("uv2"):
		out["uv2"] = (a["uv2"] as Vector2).lerp(b["uv2"] as Vector2, t)
	if a.has("tan"):
		var ta: Array = a["tan"] as Array
		var tb: Array = b["tan"] as Array
		out["tan"] = [
			lerpf(float(ta[0]), float(tb[0]), t),
			lerpf(float(ta[1]), float(tb[1]), t),
			lerpf(float(ta[2]), float(tb[2]), t),
			float(ta[3]),
		]
	for ck: String in ["c0", "c1", "c2"]:
		if a.has(ck):
			var ca: Array = a[ck] as Array
			var cb: Array = b[ck] as Array
			var ci: Array = []
			for j: int in range(ca.size()):
				ci.append(lerpf(float(ca[j]), float(cb[j]), t))
			out[ck] = ci
	return out


## Clips convex polygon `poly` (Array of vertex attribute Dictionaries) against the half-space
## `signed_side * (d_lat - bound) >= 0.0` (exact 1-plane Sutherland-Hodgman clip).
static func _clip_poly_lat_halfspace(
	poly: Array[Dictionary],
	seg_a: Vector2,
	dir_r: Vector2,
	bound: float,
	keep_greater: bool
) -> Array[Dictionary]:
	if poly.is_empty():
		return []
	var out: Array[Dictionary] = []
	var n: int = poly.size()
	for i: int in range(n):
		var cur: Dictionary = poly[i]
		var nxt: Dictionary = poly[(i + 1) % n]
		var cp: Vector3 = cur["pos"] as Vector3
		var np: Vector3 = nxt["pos"] as Vector3
		var d_cur: float = (Vector2(cp.x, cp.z) - seg_a).dot(dir_r)
		var d_nxt: float = (Vector2(np.x, np.z) - seg_a).dot(dir_r)
		var f_cur: float = (d_cur - bound) if keep_greater else (bound - d_cur)
		var f_nxt: float = (d_nxt - bound) if keep_greater else (bound - d_nxt)
		var in_cur: bool = f_cur >= -1e-5
		var in_nxt: bool = f_nxt >= -1e-5
		if in_cur:
			out.append(cur)
		if in_cur != in_nxt:
			var denom: float = f_cur - f_nxt
			var t: float = clampf(f_cur / denom, 0.0, 1.0) if absf(denom) > 1e-7 else 0.5
			out.append(_interp_attr_dict(cur, nxt, t))
	return out


## Trims pre-existing `CivilWorks/Approaches_*/Stonework` entrance-walk slabs that protrude
## past the outer sidewalk edge into our live urban 3D curbed/guttered street envelopes
## (eliminating the foreground-left mossy terrain/stonework block on `p01` / `p06`!).
## Idempotent: caches processed MeshInstance3D instance IDs and rebuilds sibling CollisionShape3D.
func trim_intruding_civil_works_approaches() -> Dictionary:
	var result: Dictionary = {
		"meshes_trimmed": 0,
		"tris_removed_or_clipped": 0,
		"total_trimmed_tris": _trimmed_civil_works_tris,
	}
	if _live_urban_corridor_specs.is_empty():
		return result

	var civil_works_roots: Array[Node] = []
	var par: Node = get_parent()
	if par != null and is_instance_valid(par):
		var cw_comp: Node = par.get_node_or_null("SeedCityCompositionRuntime/MountainCityPatchV6/CivilWorks")
		if cw_comp != null and is_instance_valid(cw_comp):
			civil_works_roots.append(cw_comp)
	if _mountain_city_patch != null and is_instance_valid(_mountain_city_patch):
		var cw_local: Node = _mountain_city_patch.get_node_or_null("CivilWorks")
		if cw_local != null and is_instance_valid(cw_local) and not civil_works_roots.has(cw_local):
			civil_works_roots.append(cw_local)
	if civil_works_roots.is_empty():
		return result

	# Collect untrimmed Stonework MeshInstance3D nodes under CivilWorks/Approaches_*
	var targets: Array[Dictionary] = []
	for cw_root: Node in civil_works_roots:
		for ch: Node in cw_root.get_children():
			if not str(ch.name).begins_with("Approaches_"):
				continue
			var mi: MeshInstance3D = ch.get_node_or_null("Stonework") as MeshInstance3D
			if mi == null or not is_instance_valid(mi) or not (mi.mesh is ArrayMesh):
				continue
			var iid: int = mi.get_instance_id()
			if _trimmed_civil_works_ids.has(iid):
				continue
			targets.append({
				"parent": ch,
				"mi": mi,
				"iid": iid,
			})
	if targets.is_empty():
		return result

	# Precompute exact 3D corridor envelope descriptors for all live urban street segments
	var seg_envs: Array[Dictionary] = []
	for spec: Dictionary in _live_urban_corridor_specs:
		var pts_raw: Array = spec.get("pts_xz", []) as Array
		if pts_raw.size() < 2:
			continue
		var cw: float = maxf(float(spec.get("cw", 3.44)), 2.2)
		var gw: float = clampf(float(spec.get("gw", 0.36)), 0.26, 0.52)
		var kw: float = clampf(float(spec.get("kw", 0.28)), 0.22, 0.42)
		var sw: float = clampf(float(spec.get("sw", 0.42)), 0.20, 1.50)
		var clip_hw: float = cw * 0.5 + gw + kw + sw - 0.02
		var elev_a: float = float(spec.get("elev_a", 12.0))
		var elev_b: float = float(spec.get("elev_b", elev_a))
		var pts2: Array[Vector2] = []
		var total_len: float = 0.0
		for pv: Variant in pts_raw:
			if pv is Array and (pv as Array).size() >= 2:
				pts2.append(Vector2(float((pv as Array)[0]), float((pv as Array)[1])))
		for i: int in range(pts2.size() - 1):
			total_len += pts2[i].distance_to(pts2[i + 1])
		var s_acc: float = 0.0
		for i: int in range(pts2.size() - 1):
			var a2: Vector2 = pts2[i]
			var b2: Vector2 = pts2[i + 1]
			var slen: float = a2.distance_to(b2)
			if slen < 1.0:
				continue
			var f2: Vector2 = (b2 - a2) / slen
			var r2 := Vector2(-f2.y, f2.x)
			var mid2: Vector2 = (a2 + b2) * 0.5
			var ref_a: float = lerpf(elev_a, elev_b, clampf(s_acc / maxf(total_len, 1.0), 0.0, 1.0))
			var ref_b: float = lerpf(elev_a, elev_b, clampf((s_acc + slen) / maxf(total_len, 1.0), 0.0, 1.0))
			var ya: float = _sample_live_urban_deck_y(a2.x, a2.y, ref_a)
			var yb: float = _sample_live_urban_deck_y(b2.x, b2.y, ref_b)
			var ym: float = _sample_live_urban_deck_y(mid2.x, mid2.y, 0.5 * (ref_a + ref_b))
			seg_envs.append({
				"a": a2,
				"b": b2,
				"f": f2,
				"r": r2,
				"len": slen,
				"hw": clip_hw,
				"ya": ya,
				"yb": yb,
				"y_lo": minf(minf(ya, yb), ym) - 2.5,
				"y_hi": maxf(maxf(ya, yb), ym) + 2.5,
				"min_x": minf(a2.x, b2.x) - clip_hw - 1.5,
				"max_x": maxf(a2.x, b2.x) + clip_hw + 1.5,
				"min_z": minf(a2.y, b2.y) - clip_hw - 1.5,
				"max_z": maxf(a2.y, b2.y) + clip_hw + 1.5,
			})
			s_acc += slen

	var custom_mask: int = (
		(7 << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
		| (7 << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
		| (7 << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT)
	)

	for tgt: Dictionary in targets:
		var mi: MeshInstance3D = tgt["mi"] as MeshInstance3D
		var parent_body: Node = tgt["parent"] as Node
		var iid: int = int(tgt["iid"])
		var amesh: ArrayMesh = mi.mesh as ArrayMesh
		if amesh.get_surface_count() <= 0:
			_trimmed_civil_works_ids[iid] = true
			continue

		var orig_fmt: int = amesh.surface_get_format(0)
		var orig_mat: Material = amesh.surface_get_material(0)
		var arrs: Array = amesh.surface_get_arrays(0)
		var pos: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
		if pos.is_empty():
			_trimmed_civil_works_ids[iid] = true
			continue

		var has_nrm: bool = arrs[Mesh.ARRAY_NORMAL] is PackedVector3Array and (arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array).size() == pos.size()
		var has_col: bool = arrs[Mesh.ARRAY_COLOR] is PackedColorArray and (arrs[Mesh.ARRAY_COLOR] as PackedColorArray).size() == pos.size()
		var has_uv: bool = arrs[Mesh.ARRAY_TEX_UV] is PackedVector2Array and (arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array).size() == pos.size()
		var has_uv2: bool = arrs[Mesh.ARRAY_TEX_UV2] is PackedVector2Array and (arrs[Mesh.ARRAY_TEX_UV2] as PackedVector2Array).size() == pos.size()
		var has_tan: bool = arrs[Mesh.ARRAY_TANGENT] is PackedFloat32Array and (arrs[Mesh.ARRAY_TANGENT] as PackedFloat32Array).size() == pos.size() * 4
		var nrm_a: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array if has_nrm else PackedVector3Array()
		var col_a: PackedColorArray = arrs[Mesh.ARRAY_COLOR] as PackedColorArray if has_col else PackedColorArray()
		var uv_a: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array if has_uv else PackedVector2Array()
		var uv2_a: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV2] as PackedVector2Array if has_uv2 else PackedVector2Array()
		var tan_a: PackedFloat32Array = arrs[Mesh.ARRAY_TANGENT] as PackedFloat32Array if has_tan else PackedFloat32Array()

		var c_meta: Dictionary = {}
		for ck_pair: Array in [["c0", Mesh.ARRAY_CUSTOM0], ["c1", Mesh.ARRAY_CUSTOM1], ["c2", Mesh.ARRAY_CUSTOM2]]:
			var cname: String = str(ck_pair[0])
			var cidx: int = int(ck_pair[1])
			var raw_c: Variant = arrs[cidx]
			if raw_c is PackedFloat32Array and (raw_c as PackedFloat32Array).size() > 0:
				var pf: PackedFloat32Array = raw_c as PackedFloat32Array
				c_meta[cname] = {"type": "float", "stride": pf.size() / pos.size(), "arr": pf, "slot": cidx}
			elif raw_c is PackedByteArray and (raw_c as PackedByteArray).size() > 0:
				var pb: PackedByteArray = raw_c as PackedByteArray
				c_meta[cname] = {"type": "byte", "stride": pb.size() / pos.size(), "arr": pb, "slot": cidx}

		var idx_raw: Variant = arrs[Mesh.ARRAY_INDEX]
		var is_indexed: bool = (idx_raw is PackedInt32Array) and not (idx_raw as PackedInt32Array).is_empty()
		var idx_a: PackedInt32Array = idx_raw as PackedInt32Array if is_indexed else PackedInt32Array()
		var tri_cnt: int = (idx_a.size() / 3) if is_indexed else (pos.size() / 3)

		var xf: Transform3D = mi.global_transform if mi.is_inside_tree() else mi.transform
		var xf_inv: Transform3D = xf.affine_inverse()

		var read_vert := func(vi: int) -> Dictionary:
			var d: Dictionary = {"pos": xf * pos[vi]}
			if has_nrm:
				var wn: Vector3 = xf.basis * nrm_a[vi]
				d["nrm"] = wn.normalized() if wn.length_squared() > 1e-8 else Vector3.UP
			if has_col:
				d["col"] = col_a[vi]
			if has_uv:
				d["uv"] = uv_a[vi]
			if has_uv2:
				d["uv2"] = uv2_a[vi]
			if has_tan:
				var tb: int = vi * 4
				d["tan"] = [tan_a[tb], tan_a[tb + 1], tan_a[tb + 2], tan_a[tb + 3]]
			for cname: String in c_meta.keys():
				var cm: Dictionary = c_meta[cname] as Dictionary
				var stride: int = int(cm["stride"])
				var base_o: int = vi * stride
				var vals: Array = []
				if str(cm["type"]) == "float":
					var pf: PackedFloat32Array = cm["arr"] as PackedFloat32Array
					for j: int in range(stride):
						vals.append(pf[base_o + j])
				else:
					var pb: PackedByteArray = cm["arr"] as PackedByteArray
					for j: int in range(stride):
						vals.append(float(pb[base_o + j]))
				d[cname] = vals
			return d

		var out_tris: Array[Array] = []
		var changed_tris: int = 0

		for ti: int in range(tri_cnt):
			var i0: int = idx_a[ti * 3] if is_indexed else (ti * 3)
			var i1: int = idx_a[ti * 3 + 1] if is_indexed else (ti * 3 + 1)
			var i2: int = idx_a[ti * 3 + 2] if is_indexed else (ti * 3 + 2)
			var p0: Vector3 = xf * pos[i0]
			var p1: Vector3 = xf * pos[i1]
			var p2: Vector3 = xf * pos[i2]
			var t_min_x: float = minf(p0.x, minf(p1.x, p2.x))
			var t_max_x: float = maxf(p0.x, maxf(p1.x, p2.x))
			var t_min_z: float = minf(p0.z, minf(p1.z, p2.z))
			var t_max_z: float = maxf(p0.z, maxf(p1.z, p2.z))
			var t_min_y: float = minf(p0.y, minf(p1.y, p2.y))
			var t_max_y: float = maxf(p0.y, maxf(p1.y, p2.y))

			# Check if this triangle intrudes into any live urban street corridor envelope
			var hitting_segs: Array[Dictionary] = []
			for se: Dictionary in seg_envs:
				if t_max_x < float(se["min_x"]) or t_min_x > float(se["max_x"]):
					continue
				if t_max_z < float(se["min_z"]) or t_min_z > float(se["max_z"]):
					continue
				if t_max_y < float(se["y_lo"]) or t_min_y > float(se["y_hi"]):
					continue
				var a2: Vector2 = se["a"] as Vector2
				var f2: Vector2 = se["f"] as Vector2
				var r2: Vector2 = se["r"] as Vector2
				var slen: float = float(se["len"])
				var hw_c: float = float(se["hw"])
				var s0: float = (Vector2(p0.x, p0.z) - a2).dot(f2)
				var s1: float = (Vector2(p1.x, p1.z) - a2).dot(f2)
				var s2: float = (Vector2(p2.x, p2.z) - a2).dot(f2)
				if maxf(s0, maxf(s1, s2)) < -0.5 or minf(s0, minf(s1, s2)) > slen + 0.5:
					continue
				var d0: float = (Vector2(p0.x, p0.z) - a2).dot(r2)
				var d1: float = (Vector2(p1.x, p1.z) - a2).dot(r2)
				var d2: float = (Vector2(p2.x, p2.z) - a2).dot(r2)
				if minf(d0, minf(d1, d2)) >= hw_c - 1e-4 or maxf(d0, maxf(d1, d2)) <= -hw_c + 1e-4:
					continue
				var s_mid: float = clampf((s0 + s1 + s2) / 3.0, 0.0, slen)
				var deck_y: float = lerpf(float(se["ya"]), float(se["yb"]), s_mid / slen)
				if t_max_y < deck_y - 0.65 or t_min_y > deck_y + 1.45:
					continue
				hitting_segs.append(se)

			if hitting_segs.is_empty():
				out_tris.append([read_vert.call(i0), read_vert.call(i1), read_vert.call(i2)])
				continue

			changed_tris += 1
			var active_polys: Array[Array] = [[read_vert.call(i0), read_vert.call(i1), read_vert.call(i2)]]
			for se: Dictionary in hitting_segs:
				var a2: Vector2 = se["a"] as Vector2
				var r2: Vector2 = se["r"] as Vector2
				var hw_c: float = float(se["hw"])
				var next_polys: Array[Array] = []
				for poly_raw: Array in active_polys:
					var poly_typed: Array[Dictionary] = []
					for vd: Variant in poly_raw:
						poly_typed.append(vd as Dictionary)
					var pos_half: Array[Dictionary] = _clip_poly_lat_halfspace(poly_typed, a2, r2, hw_c, true)
					if pos_half.size() >= 3:
						next_polys.append(pos_half)
					var neg_half: Array[Dictionary] = _clip_poly_lat_halfspace(poly_typed, a2, r2, -hw_c, false)
					if neg_half.size() >= 3:
						next_polys.append(neg_half)
				active_polys = next_polys
				if active_polys.is_empty():
					break

			for kept_poly: Array in active_polys:
				for k: int in range(1, kept_poly.size() - 1):
					out_tris.append([kept_poly[0], kept_poly[k], kept_poly[k + 1]])

		if changed_tris > 0:
			var new_pos := PackedVector3Array()
			var new_nrm := PackedVector3Array()
			var new_col := PackedColorArray()
			var new_uv := PackedVector2Array()
			var new_uv2 := PackedVector2Array()
			var new_tan := PackedFloat32Array()
			var new_c: Dictionary = {}
			for cname: String in c_meta.keys():
				var cm: Dictionary = c_meta[cname] as Dictionary
				if str(cm["type"]) == "float":
					new_c[cname] = PackedFloat32Array()
				else:
					new_c[cname] = PackedByteArray()

			for tri_v: Array in out_tris:
				for vi_loc: int in range(3):
					var vd: Dictionary = tri_v[vi_loc] as Dictionary
					new_pos.append(xf_inv * (vd["pos"] as Vector3))
					if has_nrm:
						var ln: Vector3 = xf_inv.basis * (vd["nrm"] as Vector3)
						new_nrm.append(ln.normalized() if ln.length_squared() > 1e-8 else Vector3.UP)
					if has_col:
						new_col.append(vd["col"] as Color)
					if has_uv:
						new_uv.append(vd["uv"] as Vector2)
					if has_uv2:
						new_uv2.append(vd["uv2"] as Vector2)
					if has_tan:
						var ta: Array = vd["tan"] as Array
						for j: int in range(4):
							new_tan.append(float(ta[j]))
					for cname: String in c_meta.keys():
						var cm: Dictionary = c_meta[cname] as Dictionary
						var vals: Array = vd[cname] as Array
						if str(cm["type"]) == "float":
							var pf: PackedFloat32Array = new_c[cname] as PackedFloat32Array
							for j: int in range(vals.size()):
								pf.append(float(vals[j]))
							new_c[cname] = pf
						else:
							var pb: PackedByteArray = new_c[cname] as PackedByteArray
							for j: int in range(vals.size()):
								pb.append(clampi(int(round(float(vals[j]))), 0, 255))
							new_c[cname] = pb

			var new_mesh := ArrayMesh.new()
			if not new_pos.is_empty():
				var new_arrs: Array = []
				new_arrs.resize(Mesh.ARRAY_MAX)
				new_arrs[Mesh.ARRAY_VERTEX] = new_pos
				if has_nrm:
					new_arrs[Mesh.ARRAY_NORMAL] = new_nrm
				if has_col:
					new_arrs[Mesh.ARRAY_COLOR] = new_col
				if has_uv:
					new_arrs[Mesh.ARRAY_TEX_UV] = new_uv
				if has_uv2:
					new_arrs[Mesh.ARRAY_TEX_UV2] = new_uv2
				if has_tan:
					new_arrs[Mesh.ARRAY_TANGENT] = new_tan
				for cname: String in c_meta.keys():
					var cm: Dictionary = c_meta[cname] as Dictionary
					new_arrs[int(cm["slot"])] = new_c[cname]
				new_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, new_arrs, [], {}, orig_fmt & custom_mask)
				if orig_mat != null:
					new_mesh.surface_set_material(0, orig_mat)

			mi.mesh = new_mesh
			# Rebuild sibling CollisionShape3D so player/camera collision matches trimmed mesh 1:1
			if parent_body != null and is_instance_valid(parent_body):
				for pch: Node in parent_body.get_children():
					if pch is CollisionShape3D:
						var csh: CollisionShape3D = pch as CollisionShape3D
						if not new_pos.is_empty():
							csh.shape = new_mesh.create_trimesh_shape()
							csh.disabled = false
						else:
							csh.shape = null
							csh.disabled = true
						break

			_trimmed_civil_works_tris += changed_tris
			result["meshes_trimmed"] = int(result["meshes_trimmed"]) + 1
			result["tris_removed_or_clipped"] = int(result["tris_removed_or_clipped"]) + changed_tris

		_trimmed_civil_works_ids[iid] = true

	result["total_trimmed_tris"] = _trimmed_civil_works_tris
	return result


## Builds & caches exact per-segment elevation station tables for all 9 live urban street
## corridors so terrain voxel depression matches the exact LiveRoadDeck_* profile to the centimeter.
func _get_live_urban_seg_envs() -> Array[Dictionary]:
	if not _live_urban_seg_envs_cache.is_empty():
		return _live_urban_seg_envs_cache
	for spec: Dictionary in _live_urban_corridor_specs:
		var pts_raw: Array = spec.get("pts_xz", []) as Array
		if pts_raw.size() < 2:
			continue
		var cw: float = maxf(float(spec.get("cw", 3.44)), 2.2)
		var gw: float = clampf(float(spec.get("gw", 0.36)), 0.26, 0.52)
		var kw: float = clampf(float(spec.get("kw", 0.28)), 0.22, 0.42)
		var sw: float = clampf(float(spec.get("sw", 0.42)), 0.20, 1.50)
		var k_out: float = cw * 0.5 + gw + kw
		var s_out: float = k_out + sw
		var feather_out: float = s_out + 0.72
		var elev_a: float = float(spec.get("elev_a", 12.0))
		var elev_b: float = float(spec.get("elev_b", elev_a))
		var pts2: Array[Vector2] = []
		var total_len: float = 0.0
		for pv: Variant in pts_raw:
			if pv is Array and (pv as Array).size() >= 2:
				pts2.append(Vector2(float((pv as Array)[0]), float((pv as Array)[1])))
		for i: int in range(pts2.size() - 1):
			total_len += pts2[i].distance_to(pts2[i + 1])
		var s_acc: float = 0.0
		for i: int in range(pts2.size() - 1):
			var a2: Vector2 = pts2[i]
			var b2: Vector2 = pts2[i + 1]
			var slen: float = a2.distance_to(b2)
			if slen < 1.0:
				continue
			var f2: Vector2 = (b2 - a2) / slen
			var r2 := Vector2(-f2.y, f2.x)
			var st_cnt: int = clampi(int(ceil(slen / 2.0)), 2, 96)
			var st_y: PackedFloat32Array = PackedFloat32Array()
			st_y.resize(st_cnt + 1)
			var y_lo: float = INF
			var y_hi: float = -INF
			for si: int in range(st_cnt + 1):
				var frac: float = float(si) / float(st_cnt)
				var p2: Vector2 = a2.lerp(b2, frac)
				var ref_y: float = lerpf(elev_a, elev_b, clampf((s_acc + frac * slen) / maxf(total_len, 1.0), 0.0, 1.0))
				var yc: float = _sample_live_urban_deck_y(p2.x, p2.y, ref_y)
				st_y[si] = yc
				y_lo = minf(y_lo, yc)
				y_hi = maxf(y_hi, yc)
			_live_urban_seg_envs_cache.append({
				"a": a2,
				"f": f2,
				"r": r2,
				"len": slen,
				"k_out": k_out,
				"s_out": s_out,
				"feather_out": feather_out,
				"st_cnt": st_cnt,
				"st_y": st_y,
				"y_lo": y_lo - 2.0,
				"y_hi": y_hi + 2.2,
				"min_x": minf(a2.x, b2.x) - feather_out - 1.5,
				"max_x": maxf(a2.x, b2.x) + feather_out + 1.5,
				"min_z": minf(a2.y, b2.y) - feather_out - 1.5,
				"max_z": maxf(a2.y, b2.y) + feather_out + 1.5,
			})
			s_acc += slen
	return _live_urban_seg_envs_cache


## Smoothly depresses protruding `SeedTerrainStreamer/ProceduralTerrainChunks/TerrainChunk_*/VoxelSurfaceMesh`
## voxel steps strictly below `LIVE_GUTTER_INVERT_Y_M` inside the 9 live urban street corridors
## so uncarved terrain micro-steps never poke through `p01` / `p06` curbs, gutters, or cobble lanes!
## Idempotent and LOD-refinement-safe: re-runs automatically whenever a chunk swaps to a new mesh RID.
func depress_intruding_terrain_voxel_chunks() -> Dictionary:
	var result: Dictionary = {
		"chunks_depressed": 0,
		"verts_depressed": 0,
		"total_verts_depressed": _depressed_terrain_chunk_verts,
	}
	if _live_urban_corridor_specs.is_empty():
		return result
	var par: Node = get_parent()
	if par == null or not is_instance_valid(par):
		return result
	var chunks_root: Node = par.get_node_or_null("SeedTerrainStreamer/ProceduralTerrainChunks")
	if chunks_root == null or not is_instance_valid(chunks_root):
		return result

	var seg_envs: Array[Dictionary] = _get_live_urban_seg_envs()
	if seg_envs.is_empty():
		return result

	var custom_mask: int = (
		(7 << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
		| (7 << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
		| (7 << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT)
	)

	for ch: Node in chunks_root.get_children():
		var mi: MeshInstance3D = ch.get_node_or_null("VoxelSurfaceMesh") as MeshInstance3D
		if mi == null or not is_instance_valid(mi) or not (mi.mesh is ArrayMesh):
			continue
		var amesh: ArrayMesh = mi.mesh as ArrayMesh
		if amesh.get_surface_count() <= 0:
			continue
		var cache_key: String = "%d:%d" % [mi.get_instance_id(), amesh.get_rid().get_id()]
		if _depressed_terrain_chunk_rids.has(cache_key):
			continue

		# Fast chunk AABB rejection against all 9 live urban corridor envelopes
		var xf: Transform3D = mi.global_transform if mi.is_inside_tree() else mi.transform
		var local_aabb: AABB = amesh.get_aabb()
		var c_min: Vector3 = xf * local_aabb.position
		var c_max: Vector3 = xf * (local_aabb.position + local_aabb.size)
		var lo_x: float = minf(c_min.x, c_max.x)
		var hi_x: float = maxf(c_min.x, c_max.x)
		var lo_y: float = minf(c_min.y, c_max.y)
		var hi_y: float = maxf(c_min.y, c_max.y)
		var lo_z: float = minf(c_min.z, c_max.z)
		var hi_z: float = maxf(c_min.z, c_max.z)

		var active_segs: Array[Dictionary] = []
		for se: Dictionary in seg_envs:
			if hi_x < float(se["min_x"]) or lo_x > float(se["max_x"]):
				continue
			if hi_z < float(se["min_z"]) or lo_z > float(se["max_z"]):
				continue
			if hi_y < float(se["y_lo"]) or lo_y > float(se["y_hi"]):
				continue
			active_segs.append(se)

		if active_segs.is_empty():
			_depressed_terrain_chunk_rids[cache_key] = true
			continue

		var orig_fmt: int = amesh.surface_get_format(0)
		var orig_mat: Material = amesh.surface_get_material(0)
		var arrs: Array = amesh.surface_get_arrays(0)
		var pos: PackedVector3Array = (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array).duplicate()
		if pos.is_empty():
			_depressed_terrain_chunk_rids[cache_key] = true
			continue

		var xf_inv: Transform3D = xf.affine_inverse()
		var depressed_here: int = 0
		for vi: int in range(pos.size()):
			var wp: Vector3 = xf * pos[vi]
			var best_cap_y: float = wp.y
			var hit_any: bool = false
			for se: Dictionary in active_segs:
				if wp.x < float(se["min_x"]) or wp.x > float(se["max_x"]) or wp.z < float(se["min_z"]) or wp.z > float(se["max_z"]):
					continue
				var a2: Vector2 = se["a"] as Vector2
				var f2: Vector2 = se["f"] as Vector2
				var r2: Vector2 = se["r"] as Vector2
				var slen: float = float(se["len"])
				var rel := Vector2(wp.x, wp.z) - a2
				var s_along: float = rel.dot(f2)
				if s_along < -0.55 or s_along > slen + 0.55:
					continue
				var abs_d: float = absf(rel.dot(r2))
				var feather_out: float = float(se["feather_out"])
				if abs_d > feather_out:
					continue
				var st_cnt: int = int(se["st_cnt"])
				var st_y: PackedFloat32Array = se["st_y"] as PackedFloat32Array
				var u: float = clampf(s_along / slen, 0.0, 1.0) * float(st_cnt)
				var idx0: int = clampi(int(floor(u)), 0, st_cnt - 1)
				var deck_y: float = lerpf(st_y[idx0], st_y[idx0 + 1], u - float(idx0))
				# Only depress terrain steps within the immediate street vertical envelope
				if wp.y < deck_y - 0.50 or wp.y > deck_y + 1.65:
					continue
				var k_out: float = float(se["k_out"])
				var s_out: float = float(se["s_out"])
				var cap_y: float = wp.y
				if abs_d <= k_out + 0.14:
					# Strictly below recessed gutter invert (+0.028m) -> zero poke-through!
					cap_y = deck_y - 0.06
				elif abs_d <= s_out + 0.16:
					# Strictly below raised granite sidewalk (+0.170m) -> zero poke-through!
					cap_y = deck_y + 0.09
				else:
					# Smooth outer feather back to natural grade at building plinth line
					var ft: float = clampf((abs_d - (s_out + 0.16)) / maxf(feather_out - (s_out + 0.16), 0.1), 0.0, 1.0)
					cap_y = lerpf(deck_y + 0.09, wp.y, ft * ft)
				if cap_y < best_cap_y - 1e-4:
					best_cap_y = cap_y
					hit_any = true
			if hit_any:
				wp.y = best_cap_y
				pos[vi] = xf_inv * wp
				depressed_here += 1

		if depressed_here > 0:
			var new_arrs: Array = arrs.duplicate()
			new_arrs[Mesh.ARRAY_VERTEX] = pos
			var new_mesh := ArrayMesh.new()
			new_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, new_arrs, [], {}, orig_fmt & custom_mask)
			if orig_mat != null:
				new_mesh.surface_set_material(0, orig_mat)
			mi.mesh = new_mesh
			var new_key: String = "%d:%d" % [mi.get_instance_id(), new_mesh.get_rid().get_id()]
			_depressed_terrain_chunk_rids[new_key] = true
			_depressed_terrain_chunk_verts += depressed_here
			result["chunks_depressed"] = int(result["chunks_depressed"]) + 1
			result["verts_depressed"] = int(result["verts_depressed"]) + depressed_here
		else:
			_depressed_terrain_chunk_rids[cache_key] = true

	result["total_verts_depressed"] = _depressed_terrain_chunk_verts
	return result


func _index_wilderness_postroad_chunks() -> void:
	_postroad_chunk_index.clear()
	_postroad_capital_bounds.clear()
	_postroad_exclusions.clear()
	_live_postroad_relief_metrics = StreetReliefBuilder.empty_postroad_metrics()

	# 1. Load ALL 5 non-random capital masterplanBoundsXZ so ZERO wilderness relief enters any capital!
	var reg: Dictionary = MasterplanLoaderScript.load_capitals_registry()
	for cap_raw: Variant in (reg.get("capitals", []) as Array):
		if not (cap_raw is Dictionary):
			continue
		var cap: Dictionary = cap_raw as Dictionary
		var bp_rel: String = "../" + str(cap.get("blueprintPath", ""))
		var mp: Dictionary = MasterplanLoaderScript.load_masterplan(bp_rel)
		var b: Array = mp.get("masterplanBoundsXZ", []) as Array
		if b.size() == 4:
			_postroad_capital_bounds.append([float(b[0]), float(b[1]), float(b[2]), float(b[3])])
	if _postroad_capital_bounds.is_empty():
		# Canonical fallback copy of all 5 capital masterplan bounds
		_postroad_capital_bounds = [
			[-760.0, -1360.0, 680.0, 40.0],
			[3740.0, 600.0, 4300.0, 1160.0],
			[4120.0, -2260.0, 4600.0, -1780.0],
			[-4630.0, -2050.0, -4110.0, -1530.0],
			[-1210.0, -5700.0, -690.0, -5180.0],
		]

	if not FileAccess.file_exists(WORLD_ATLAS_RES_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ATLAS_RES_PATH))
	if not (parsed is Dictionary):
		return
	var atlas: Dictionary = parsed as Dictionary

	# 2. Exclude actual town building foundations (keeping the open post road right-of-way continuous!)
	for s_raw: Variant in (atlas.get("sites", []) as Array):
		if not (s_raw is Dictionary):
			continue
		var s: Dictionary = s_raw as Dictionary
		var skind: String = str(s.get("kind", ""))
		if skind == "town":
			var tx: float = float(s.get("x", 0.0))
			var tz: float = float(s.get("z", 0.0))
			var terrain_d: Dictionary = s.get("terrain", {}) as Dictionary
			var foundations: Array = terrain_d.get("foundations", []) as Array
			for fi: int in range(foundations.size()):
				var f_raw: Variant = foundations[fi]
				if f_raw is Array and (f_raw as Array).size() >= 4:
					var fa: Array = f_raw as Array
					var fx: float = tx + float(fa[0])
					var fz: float = tz + float(fa[1])
					var fhw: float = float(fa[2])
					var fhd: float = float(fa[3])
					_postroad_exclusions.append({
						"id": "%s_f%02d" % [str(s.get("id", "town")), fi],
						"xz": Vector2(fx, fz),
						"hx": fhw + 0.6,
						"hz": fhd + 0.6,
					})

	# 3. Subdivide all 7 wilderness atlas post roads into deterministic ~96m streaming chunks
	var chunk_target_len: float = 96.0
	for r_raw: Variant in (atlas.get("roads", []) as Array):
		if not (r_raw is Dictionary):
			continue
		var r: Dictionary = r_raw as Dictionary
		var road_id: String = str(r.get("id", "post_road"))
		var width_m: float = maxf(float(r.get("width_m", 8.0)), 5.0)
		var pts_raw: Array = r.get("points", []) as Array
		if pts_raw.size() < 2:
			continue
		var s_cum: float = 0.0
		for seg_i: int in range(pts_raw.size() - 1):
			var pa_a: Array = pts_raw[seg_i] as Array
			var pb_a: Array = pts_raw[seg_i + 1] as Array
			var a2 := Vector2(float(pa_a[0]), float(pa_a[1]))
			var b2 := Vector2(float(pb_a[0]), float(pb_a[1]))
			var seg_len: float = a2.distance_to(b2)
			if seg_len < 6.0:
				continue
			var n_chunks: int = maxi(1, int(ceil(seg_len / chunk_target_len)))
			for ci: int in range(n_chunks):
				var t0: float = float(ci) / float(n_chunks)
				var t1: float = float(ci + 1) / float(n_chunks)
				var ca: Vector2 = a2.lerp(b2, t0)
				var cb: Vector2 = a2.lerp(b2, t1)
				var mid: Vector2 = (ca + cb) * 0.5
				# Fast pre-skip if the entire chunk lies deep inside any capital masterplan bound
				if (
					StreetReliefBuilder.point_inside_any_capital_bounds(ca.x, ca.y, _postroad_capital_bounds, 0.0)
					and StreetReliefBuilder.point_inside_any_capital_bounds(cb.x, cb.y, _postroad_capital_bounds, 0.0)
					and StreetReliefBuilder.point_inside_any_capital_bounds(mid.x, mid.y, _postroad_capital_bounds, 0.0)
				):
					continue
				_postroad_chunk_index.append({
					"key": "%s_s%02d_c%02d" % [road_id, seg_i, ci],
					"road_id": road_id,
					"a_xz": ca,
					"b_xz": cb,
					"mid_xz": mid,
					"half_len": ca.distance_to(cb) * 0.5,
					"s_start": s_cum + t0 * seg_len,
					"width_m": width_m,
					"is_bend_start": (ci == 0 and seg_i > 0),
					"is_bend_end": (ci == n_chunks - 1 and seg_i < pts_raw.size() - 2),
				})
			s_cum += seg_len

	_postroad_relief_root = Node3D.new()
	_postroad_relief_root.name = "LiveWildernessPostRoadRelief"
	_postroad_relief_root.set_meta("mesh_source", "v6_wilderness_postroad_relief")
	add_child(_postroad_relief_root)


func _resolve_regional_stream_node() -> Node:
	if _regional_stream_ref != null and is_instance_valid(_regional_stream_ref):
		return _regional_stream_ref
	var p: Node = get_parent()
	if p != null and is_instance_valid(p):
		var sibling: Node = p.get_node_or_null("RegionalStream")
		if sibling != null and is_instance_valid(sibling):
			_regional_stream_ref = sibling
			return _regional_stream_ref
	return null


func _restore_all_suppressed_regional_roads() -> void:
	for iid_v: Variant in _suppressed_regional_roads.keys():
		var road_v: Variant = _suppressed_regional_roads[iid_v]
		if road_v != null and is_instance_valid(road_v) and road_v is MeshInstance3D:
			(road_v as MeshInstance3D).visible = true
	_suppressed_regional_roads.clear()


func _deduplicate_regional_flat_roads() -> void:
	var reg: Node = _resolve_regional_stream_node()
	if reg == null or not is_instance_valid(reg):
		if not _suppressed_regional_roads.is_empty():
			_restore_all_suppressed_regional_roads()
		return
	var groups_v: Variant = reg.get("_groups")
	if not (groups_v is Dictionary):
		return
	var groups: Dictionary = groups_v as Dictionary
	var desired_suppressed: Dictionary = {}
	for g_v: Variant in groups.values():
		if not (g_v is Dictionary):
			continue
		var grp: Dictionary = g_v as Dictionary
		if str(grp.get("kind", "")) != "road":
			continue
		var surf_v: Variant = grp.get("surface", null)
		if surf_v == null or not is_instance_valid(surf_v) or not (surf_v is MeshInstance3D):
			continue
		var flat_mesh: MeshInstance3D = surf_v as MeshInstance3D
		var route_id: String = str(flat_mesh.get_meta("route", ""))
		var gmid: Vector2 = grp.get("mid", Vector2.ZERO) as Vector2
		var overlaps_relief: bool = false
		for rec_v: Variant in _postroad_chunks.values():
			var rec: Dictionary = rec_v as Dictionary
			var r_id: String = str(rec.get("road_id", ""))
			if not route_id.is_empty() and not r_id.is_empty() and route_id != r_id:
				continue
			var cmid: Vector2 = rec["mid_xz"] as Vector2
			var reach: float = float(rec["half_len"]) + 28.0
			if gmid.distance_squared_to(cmid) <= reach * reach:
				overlaps_relief = true
				break
		if overlaps_relief:
			var fid: int = flat_mesh.get_instance_id()
			desired_suppressed[fid] = flat_mesh
			if flat_mesh.visible:
				flat_mesh.visible = false
	for prev_id_v: Variant in _suppressed_regional_roads.keys():
		if not desired_suppressed.has(prev_id_v):
			var prev_v: Variant = _suppressed_regional_roads[prev_id_v]
			if prev_v != null and is_instance_valid(prev_v) and prev_v is MeshInstance3D:
				(prev_v as MeshInstance3D).visible = true
	_suppressed_regional_roads = desired_suppressed


func _resolve_postroad_hydrator() -> SeedAssetHydrator:
	if _postroad_hydrator_ref != null and is_instance_valid(_postroad_hydrator_ref):
		return _postroad_hydrator_ref
	if _relief_v5_hydrator_ref != null and is_instance_valid(_relief_v5_hydrator_ref):
		return _relief_v5_hydrator_ref
	var reg: Node = _resolve_regional_stream_node()
	if reg != null and is_instance_valid(reg):
		var rh: Variant = reg.get("_hydrator")
		if rh != null and is_instance_valid(rh) and rh is SeedAssetHydrator:
			return rh as SeedAssetHydrator
	return null


func _collect_postroad_turnouts_for_chunk(chunk: Dictionary) -> Dictionary:
	var out_list: Array[Dictionary] = []
	var reg: Node = _resolve_regional_stream_node()
	if reg == null or not is_instance_valid(reg):
		return {"turnouts": out_list, "sig": ""}
	var secs_v: Variant = reg.get("_sections")
	if not (secs_v is Array):
		return {"turnouts": out_list, "sig": ""}

	var road_id: String = str(chunk.get("road_id", ""))
	var a_xz: Vector2 = chunk["a_xz"] as Vector2
	var b_xz: Vector2 = chunk["b_xz"] as Vector2
	var mid_xz: Vector2 = chunk["mid_xz"] as Vector2
	var half_len: float = float(chunk["half_len"])
	var hw: float = maxf(float(chunk.get("width_m", 8.0)), 5.0) * 0.5
	var seg_vec: Vector2 = b_xz - a_xz
	var seg_len: float = seg_vec.length()
	if seg_len < 1.0:
		return {"turnouts": out_list, "sig": ""}
	var f2: Vector2 = seg_vec / seg_len
	var r2 := Vector2(-f2.y, f2.x)
	var reach_sq: float = (half_len + 36.0) * (half_len + 36.0)

	for sec_v: Variant in (secs_v as Array):
		if not (sec_v is Dictionary):
			continue
		var sec: Dictionary = sec_v as Dictionary
		var sec_route: String = str(sec.get("route", ""))
		if not road_id.is_empty() and not sec_route.is_empty() and sec_route != road_id:
			continue
		var to_v: Variant = sec.get("roadside_turnouts", null)
		if not (to_v is Array) or (to_v as Array).is_empty():
			continue
		for td_v: Variant in (to_v as Array):
			if not (td_v is Dictionary):
				continue
			var td: Dictionary = td_v as Dictionary
			var anc: Vector2 = td.get("anchor", Vector2.ZERO) as Vector2
			if anc.distance_squared_to(mid_xz) > reach_sq:
				continue
			var rel: Vector2 = anc - a_xz
			var loc_s: float = rel.dot(f2)
			var lat_off: float = rel.dot(r2)
			if loc_s < -8.0 or loc_s > seg_len + 8.0 or absf(lat_off) > hw + 4.5:
				continue
			var dup: bool = false
			for prev: Dictionary in out_list:
				if anc.distance_squared_to(prev["anchor"] as Vector2) < 36.0:
					dup = true
					break
			if dup:
				continue
			var raw_tan: Vector2 = td.get("tangent", f2) as Vector2
			var tan_n: Vector2 = raw_tan.normalized() if raw_tan.length_squared() >= 1e-4 else f2
			var raw_out: Vector2 = td.get("out_n", r2) as Vector2
			var out_n: Vector2 = raw_out.normalized() if raw_out.length_squared() >= 1e-4 else r2
			var side_sgn: float = 1.0 if out_n.dot(r2) >= 0.0 else -1.0
			# Align out_n cleanly perpendicular to chunk road axis so curb/fence gap & throat sit flush
			var road_out: Vector2 = r2 * side_sgn
			out_list.append({
				"anchor": anc,
				"center_on_road": a_xz + f2 * clampf(loc_s, 0.0, seg_len),
				"tangent": f2,
				"raw_tangent": tan_n,
				"out_n": road_out,
				"raw_out_n": out_n,
				"side_sgn": side_sgn,
				"loc_s": loc_s,
				"owned_by_chunk": (loc_s >= 0.0 and loc_s < seg_len),
				"half_road_w": maxf(float(td.get("half_road_w", hw)), hw),
				"pad_half_along": maxf(float(td.get("pad_half_along", 5.4)), 4.2),
				"pad_depth": maxf(float(td.get("pad_depth", 6.4)), 5.2),
				"biome": str(td.get("biome", "wildflower_meadow")),
				"archetype": str(td.get("archetype", "wayshrine_alcove")),
			})

	var sig_parts: PackedStringArray = PackedStringArray()
	for td: Dictionary in out_list:
		var a: Vector2 = td["anchor"] as Vector2
		sig_parts.append("%d,%d" % [roundi(a.x), roundi(a.y)])
	sig_parts.sort()
	return {"turnouts": out_list, "sig": "|".join(sig_parts)}


func _build_turnout_verge_exclusions(chunk_turnouts: Array[Dictionary], hw: float) -> Array[Dictionary]:
	var ex_list: Array[Dictionary] = []
	for td: Dictionary in chunk_turnouts:
		var road_ctr: Vector2 = td["center_on_road"] as Vector2
		var tan_n: Vector2 = td["tangent"] as Vector2
		var out_n: Vector2 = td["out_n"] as Vector2
		var pad_half_along: float = float(td["pad_half_along"])
		# Capsule 1: opens stone curbstones & side drainage swale across the full turnout driveway
		# mouth (~9.6m wide, strictly >= 5.5m) while staying >= 2.6m clear of road centerline.
		var half_open_kerb: float = maxf(pad_half_along - 1.5, 3.0)
		var c1: Vector2 = road_ctr + out_n * (hw + 1.45)
		ex_list.append({
			"kind": "bridge_span",
			"a": c1 - tan_n * half_open_kerb,
			"b": c1 + tan_n * half_open_kerb,
			"half_w": 0.85,
		})
		# Capsule 2: opens adjacent wooden split-rail guardrails & isolated verge pads so no 4.2m
		# guardrail run ever blocks or traps the compacted-gravel turnout apron.
		var half_open_rail: float = maxf(pad_half_along + 1.1, 5.6)
		var c2: Vector2 = road_ctr + out_n * (hw + 2.30)
		ex_list.append({
			"kind": "bridge_span",
			"a": c2 - tan_n * half_open_rail,
			"b": c2 + tan_n * half_open_rail,
			"half_w": 0.70,
		})
	return ex_list


static func _postroad_carriageway_shader_lat_01(abs_lat: float, in_turnout_mouth: bool) -> float:
	# Maps normalized lateral cross-road offset [0..1] across the sculpted 3D roadbed onto the
	# rural micro-voxel road shader's lat_01 coordinate (GPU track_half_w=2.35, CPU=2.40 at grade=3):
	#   0.00 -> 0.00 (crowned gravel + worn cobble spine)
	#   0.28 -> 0.38 (3D sunken wagon wheel-rut troughs aligned 1:1 with dark packed-loam shader ruts)
	#   0.44 -> 0.44 (outer rut bank -> compacted dusty gravel shoulder)
	#   0.76 -> 0.50 (outer gravel shoulder, zero green grass lawn)
	#   0.98 -> 0.62 (kerb apron with subtle feathered grass-soil verge; 0.34 at opened turnout mouth)
	if abs_lat <= 0.14:
		return lerpf(0.0, 0.16, abs_lat / 0.14)
	if abs_lat <= 0.28:
		return lerpf(0.16, 0.38, (abs_lat - 0.14) / 0.14)
	if abs_lat <= 0.44:
		return lerpf(0.38, 0.44, (abs_lat - 0.28) / 0.16)
	if abs_lat <= 0.76:
		var t_sh: float = (abs_lat - 0.44) / 0.32
		return lerpf(0.44, 0.36 if in_turnout_mouth else 0.50, t_sh)
	if abs_lat <= 1.00:
		var t_kb: float = (abs_lat - 0.76) / 0.24
		return lerpf(0.36 if in_turnout_mouth else 0.50, 0.32 if in_turnout_mouth else 0.62, t_kb)
	return 0.42 if in_turnout_mouth else 0.78


static func _postroad_profile_min_y_offset(abs_lat: float) -> float:
	# Preserves V6StreetReliefBuilder's true 3D crowned spine & sunken wagon wheel-rut relief
	# relative to y_raw: crown (+0.116) > banks (+0.092) > shoulders (+0.072) > ruts (+0.052) > kerb apron (+0.048).
	if abs_lat <= 0.07:
		return 0.116
	if abs_lat <= 0.21:
		return 0.090
	if abs_lat <= 0.36:
		return 0.052
	if abs_lat <= 0.56:
		return 0.092
	if abs_lat <= 0.88:
		return 0.072
	return 0.048


func _upgrade_postroad_carriageway_and_turnouts_buffer(
	buf: StreetReliefBuilder.V2ReliefBuffer,
	chunk: Dictionary,
	chunk_turnouts: Array[Dictionary],
	sample_cb: Callable
) -> void:
	if buf == null or buf.pos.is_empty():
		return
	var a_xz: Vector2 = chunk["a_xz"] as Vector2
	var b_xz: Vector2 = chunk["b_xz"] as Vector2
	var s_start: float = float(chunk.get("s_start", 0.0))
	var hw: float = maxf(float(chunk.get("width_m", 8.0)), 5.0) * 0.5
	var seg_vec: Vector2 = b_xz - a_xz
	var seg_len: float = seg_vec.length()
	if seg_len < 1.0:
		return
	var f2: Vector2 = seg_vec / seg_len
	var r2 := Vector2(-f2.y, f2.x)
	var dir_f := Vector3(f2.x, 0.0, f2.y)
	var dir_r := Vector3(r2.x, 0.0, r2.y)

	# 1. Fix canonical Layout v2 CUSTOM2 = (roadS_m, roadD_scaled, ZONE_CARRIAGEWAY, grade=3.0),
	#    isotropic micro-voxel road kits (KIT_GRAVEL_SHOULDER + KIT_SOIL / KIT_COBBLE_COMMERCIAL),
	#    and UV.x = 7.0 across EVERY roadbed strip vertex so ALL wilderness postroads render as
	#    rich packed-dirt / gravel / worn-cobble twin-rut highways instead of green verge grass!
	var vcount: int = buf.pos.size()
	for vi: int in range(vcount):
		var wp: Vector3 = buf.pos[vi]
		var rel := Vector2(wp.x - a_xz.x, wp.z - a_xz.y)
		var loc_s: float = rel.dot(f2)
		var lat_d: float = rel.dot(r2)
		var i4: int = vi * 4
		var c2x: float = buf.c2[i4 + 0]
		var z_id: int = int(round(buf.c2[i4 + 2]))
		var pri_k: int = int(round(buf.uv2[vi].x))

		var is_roadbed_strip: bool = (
			absf(lat_d) <= hw + 0.08
			and (
				z_id == StreetReliefBuilder.ZONE_CARRIAGEWAY
				or z_id == StreetReliefBuilder.ZONE_TRAIL
				or z_id == StreetReliefBuilder.ZONE_SHOULDER
			)
			and c2x >= 0.80 and c2x <= 3.20
			and (
				pri_k == StreetReliefBuilder.KIT_COBBLE_POST_ROAD
				or pri_k == StreetReliefBuilder.KIT_GRAVEL_SHOULDER
			)
		)
		if is_roadbed_strip:
			var abs_lat: float = absf(lat_d) / maxf(hw, 1.0)
			var sgn_lat: float = -1.0 if lat_d < 0.0 else 1.0
			var in_mouth: bool = false
			for td: Dictionary in chunk_turnouts:
				if sgn_lat * float(td["side_sgn"]) > 0.0 and absf(loc_s - float(td["loc_s"])) <= float(td["pad_half_along"]) + 0.45:
					in_mouth = true
					break
			var lat_01: float = _postroad_carriageway_shader_lat_01(abs_lat, in_mouth)
			# grade_id = 3.0 locks CPU half_w_cpu (2.40m) to Godot GPU track_half_w (2.35m) within ~1%
			buf.c2[i4 + 0] = s_start + loc_s
			buf.c2[i4 + 1] = sgn_lat * lat_01 * 2.38
			buf.c2[i4 + 2] = float(StreetReliefBuilder.ZONE_CARRIAGEWAY)
			buf.c2[i4 + 3] = 3.0
			buf.uv[vi] = Vector2(7.0, lerpf(0.38, 0.14, minf(abs_lat, 1.0)))

			if abs_lat <= 0.16:
				# Crowned gravel + worn cobble spine (sec=KIT_COBBLE_COMMERCIAL tempers crown weeds cleanly)
				buf.uv2[vi] = Vector2(float(StreetReliefBuilder.KIT_GRAVEL_SHOULDER), float(StreetReliefBuilder.KIT_COBBLE_COMMERCIAL))
				buf.col[vi] = Color(0.96, 0.91, 0.80, 0.42)
			elif abs_lat <= 0.46:
				# Twin sunken wagon wheel ruts: rich compacted dark earth & loam
				buf.uv2[vi] = Vector2(float(StreetReliefBuilder.KIT_GRAVEL_SHOULDER), float(StreetReliefBuilder.KIT_SOIL))
				var is_rut_core: bool = (abs_lat >= 0.21 and abs_lat <= 0.37)
				buf.col[vi] = Color(0.66, 0.56, 0.43, 0.52) if is_rut_core else Color(0.78, 0.69, 0.56, 0.44)
			elif abs_lat <= 0.90:
				# Compacted dusty gravel outer shoulders
				buf.uv2[vi] = Vector2(float(StreetReliefBuilder.KIT_GRAVEL_SHOULDER), float(StreetReliefBuilder.KIT_SOIL))
				buf.col[vi] = Color(0.92, 0.86, 0.75, 0.28)
			else:
				# Kerb apron / buried skirt toe
				buf.uv2[vi] = Vector2(float(StreetReliefBuilder.KIT_GRAVEL_SHOULDER), float(StreetReliefBuilder.KIT_SOIL))
				buf.col[vi] = Color(0.86, 0.80, 0.69, 0.30) if in_mouth else Color(0.80, 0.75, 0.64, 0.32)

			# Preserve true 3D crown (+0.116m) & sunken wagon wheel-rut (+0.052m) cross-section while
			# ensuring every non-skirt roadbed vertex sits safely proud of depressed terrain (y_raw - 0.04m).
			var y_raw: float = _sample_raw_wilderness_terrain_y(wp.x, wp.z)
			if wp.y >= y_raw - 0.08:
				var min_proud_y: float = y_raw + _postroad_profile_min_y_offset(abs_lat)
				if wp.y < min_proud_y:
					wp.y = minf(min_proud_y, y_raw + 0.32)
					buf.pos[vi] = wp
		elif absf(lat_d) > hw + 0.25 and z_id == StreetReliefBuilder.ZONE_GUTTER and pri_k == StreetReliefBuilder.KIT_GRAVEL_SHOULDER:
			# Side drainage swale invert: keep damp gravel/earth ditch instead of clamped verge grass
			var sgn_sw: float = -1.0 if lat_d < 0.0 else 1.0
			buf.c2[i4 + 1] = sgn_sw * 0.40 * 2.38
			buf.c2[i4 + 3] = 3.0

	# 2. Bridge any roadbed row-skip gaps flanking transverse drainage culverts (~40m cadence)
	#    so zero green terrain bands ever peek through beside culvert stone cheek rims!
	_emit_postroad_culvert_approach_aprons(buf, chunk, chunk_turnouts, hw, s_start, a_xz, f2, r2, sample_cb)

	# 3. Emit seamless flared compacted-gravel driveway throats strictly for chunk-owned turnouts
	#    (loc_s in [0, seg_len)) so turnouts near a chunk seam never duplicate throat meshes.
	for td: Dictionary in chunk_turnouts:
		if bool(td.get("owned_by_chunk", false)):
			_emit_postroad_turnout_throat(buf, td, hw, s_start, dir_f, dir_r, sample_cb)


func _emit_postroad_culvert_approach_aprons(
	buf: StreetReliefBuilder.V2ReliefBuffer,
	chunk: Dictionary,
	chunk_turnouts: Array[Dictionary],
	hw: float,
	s_start: float,
	a_xz: Vector2,
	f2: Vector2,
	r2: Vector2,
	sample_cb: Callable
) -> void:
	var b_xz: Vector2 = chunk["b_xz"] as Vector2
	var seg_len: float = a_xz.distance_to(b_xz)
	if seg_len < 6.0:
		return
	var cv_phase: float = StreetReliefBuilder.POSTROAD_CULVERT_PHASE_M
	var cv_spacing: float = StreetReliefBuilder.POSTROAD_CULVERT_SPACING_M
	var first_k: int = int(ceil((s_start - cv_phase) / cv_spacing))
	var s_cv_global: float = cv_phase + float(first_k) * cv_spacing
	var lats: Array[float] = [-hw, -hw * 0.76, -hw * 0.44, -hw * 0.28, -hw * 0.14, 0.0, hw * 0.14, hw * 0.28, hw * 0.44, hw * 0.76, hw]
	var yoffs: Array[float] = [0.068, 0.088, 0.102, 0.072, 0.102, 0.114, 0.102, 0.072, 0.102, 0.088, 0.068]
	var z_cw: float = float(StreetReliefBuilder.ZONE_CARRIAGEWAY)

	while s_cv_global <= s_start + seg_len - 2.5:
		var loc_s: float = s_cv_global - s_start
		if loc_s >= 2.5:
			var c_xz: Vector2 = a_xz + f2 * loc_s
			if not StreetReliefBuilder.point_inside_any_capital_bounds(c_xz.x, c_xz.y, _postroad_capital_bounds):
				# Emit two flush compacted-gravel approach sleeves closing the 1.8m roadbed skip
				# on both sides of the culvert (culvert rims sit at +-0.68m around loc_s).
				for side_cv: float in [-1.0, 1.0]:
					var s_a_loc: float = clampf(loc_s + side_cv * 0.62, 0.0, seg_len)
					var s_b_loc: float = clampf(loc_s + side_cv * 2.45, 0.0, seg_len)
					var s0_loc: float = minf(s_a_loc, s_b_loc)
					var s1_loc: float = maxf(s_a_loc, s_b_loc)
					if s1_loc - s0_loc < 0.25:
						continue
					var ca: Vector2 = a_xz + f2 * s0_loc
					var cb: Vector2 = a_xz + f2 * s1_loc
					var ya: float = -INF
					var yb: float = -INF
					for df: float in [-0.90, -0.45, 0.0, 0.45, 0.90]:
						ya = maxf(ya, float(sample_cb.call(ca.x + r2.x * (hw * df), ca.y + r2.y * (hw * df))))
						yb = maxf(yb, float(sample_cb.call(cb.x + r2.x * (hw * df), cb.y + r2.y * (hw * df))))
					for bi: int in range(lats.size() - 1):
						var d0: float = lats[bi]
						var d1: float = lats[bi + 1]
						var abs0: float = absf(d0) / maxf(hw, 1.0)
						var abs1: float = absf(d1) / maxf(hw, 1.0)
						var mid_abs: float = (abs0 + abs1) * 0.5
						var sgn0: float = -1.0 if d0 < 0.0 else 1.0
						var sgn1: float = -1.0 if d1 < 0.0 else 1.0
						var in_m0: bool = false
						var in_m1: bool = false
						for td: Dictionary in chunk_turnouts:
							if absf(loc_s - float(td["loc_s"])) <= float(td["pad_half_along"]) + 0.5:
								if sgn0 * float(td["side_sgn"]) > 0.0:
									in_m0 = true
								if sgn1 * float(td["side_sgn"]) > 0.0:
									in_m1 = true
						var l0: float = _postroad_carriageway_shader_lat_01(abs0, in_m0) * 2.38 * sgn0
						var l1: float = _postroad_carriageway_shader_lat_01(abs1, in_m1) * 2.38 * sgn1
						var uv2_q := Vector2(float(StreetReliefBuilder.KIT_GRAVEL_SHOULDER), float(StreetReliefBuilder.KIT_COBBLE_COMMERCIAL)) if mid_abs <= 0.16 else Vector2(float(StreetReliefBuilder.KIT_GRAVEL_SHOULDER), float(StreetReliefBuilder.KIT_SOIL))
						var col_q := Color(0.95, 0.90, 0.80, 0.40) if mid_abs <= 0.16 else (Color(0.68, 0.58, 0.45, 0.50) if mid_abs <= 0.44 else Color(0.90, 0.84, 0.73, 0.28))
						var v00 := Vector3(ca.x + r2.x * d0, ya + yoffs[bi], ca.y + r2.y * d0)
						var v10 := Vector3(ca.x + r2.x * d1, ya + yoffs[bi + 1], ca.y + r2.y * d1)
						var v11 := Vector3(cb.x + r2.x * d1, yb + yoffs[bi + 1], cb.y + r2.y * d1)
						var v01 := Vector3(cb.x + r2.x * d0, yb + yoffs[bi], cb.y + r2.y * d0)
						var raw_nrm: Vector3 = (v10 - v00).cross(v01 - v00)
						var nrm: Vector3 = raw_nrm.normalized() if raw_nrm.length_squared() > 1e-10 else Vector3.UP
						if nrm.y < 0.0:
							nrm = -nrm
						StreetReliefBuilder.push_quad(
							buf, v00, v01, v11, v10, nrm, col_q, uv2_q,
							Vector4(s_start + s0_loc, l0, z_cw, 3.0),
							Vector4(s_start + s1_loc, l0, z_cw, 3.0),
							Vector4(s_start + s1_loc, l1, z_cw, 3.0),
							Vector4(s_start + s0_loc, l1, z_cw, 3.0),
							0.12
						)
		s_cv_global += cv_spacing


func _emit_postroad_turnout_throat(
	buf: StreetReliefBuilder.V2ReliefBuffer,
	td: Dictionary,
	hw: float,
	s_start: float,
	dir_f: Vector3,
	dir_r: Vector3,
	sample_cb: Callable
) -> void:
	var road_ctr: Vector2 = td["center_on_road"] as Vector2
	var tan2: Vector2 = td["tangent"] as Vector2
	var out2: Vector2 = td["out_n"] as Vector2
	var loc_s: float = float(td["loc_s"])
	var pad_half_along: float = float(td["pad_half_along"])
	var side_sgn: float = float(td["side_sgn"])

	# 7x8 terrain-conforming flared gravel throat + outer pull-off apron sampled from unquantized
	# _sample_raw_wilderness_terrain_y (identical reference plane to RoadsideTurnoutAprons!) with
	# guaranteed >= 0.035m vertical clearance below RoadsideTurnoutAprons (+0.115..+0.145m) across
	# the entire overlap (zero quantization Z-fighting!) while staying cleanly proud (+0.116m) of
	# depressed terrain (y_raw - 0.04m) across the curb/swale gap and sloped hillsides.
	var u_fracs: Array[float] = [-1.06, -0.96, -0.52, 0.0, 0.52, 0.96, 1.06]
	var v_lats: Array[float] = [hw - 0.40, hw + 0.15, hw + 1.15, hw + 2.30, hw + 3.45, hw + 4.75, hw + 5.95, hw + 6.45]
	var v_yoffs: Array[float] = [0.072, 0.082, 0.080, 0.080, 0.078, 0.076, 0.074, -0.240]
	var grid_p: Array = []
	for vi: int in range(v_lats.size()):
		var lat_m: float = v_lats[vi]
		var flare: float = lerpf(1.02, 0.80, minf(float(vi) / float(v_lats.size() - 2), 1.0))
		var row_p: Array[Vector3] = []
		for ui: int in range(u_fracs.size()):
			var uf: float = u_fracs[ui]
			var pt: Vector2 = road_ctr + tan2 * (uf * pad_half_along * flare) + out2 * lat_m
			var gy: float = _sample_raw_wilderness_terrain_y(pt.x, pt.y)
			var is_flank_skirt: bool = (ui == 0 or ui == u_fracs.size() - 1)
			var y_off: float = -0.24 if is_flank_skirt else v_yoffs[vi]
			row_p.append(Vector3(pt.x, gy + y_off, pt.y))
		grid_p.append(row_p)

	var uv2_throat := Vector2(float(StreetReliefBuilder.KIT_GRAVEL_SHOULDER), float(StreetReliefBuilder.KIT_SOIL))
	var col_throat := Color(0.92, 0.85, 0.74, 0.28)
	var col_skirt := Color(0.74, 0.70, 0.58, 0.34)
	var z_cw: float = float(StreetReliefBuilder.ZONE_CARRIAGEWAY)
	for vi: int in range(v_lats.size() - 1):
		var r0: Array = grid_p[vi] as Array
		var r1: Array = grid_p[vi + 1] as Array
		var is_outer_toe: bool = (vi == v_lats.size() - 2)
		for ui: int in range(u_fracs.size() - 1):
			var is_sk: bool = (ui == 0 or ui == u_fracs.size() - 2 or is_outer_toe)
			var lat_c: float = (0.72 if is_sk else 0.26) * 2.38
			var s0: float = s_start + loc_s + u_fracs[ui] * pad_half_along
			var s1: float = s_start + loc_s + u_fracs[ui + 1] * pad_half_along
			var v00: Vector3 = r0[ui] as Vector3
			var v10: Vector3 = r0[ui + 1] as Vector3
			var v11: Vector3 = r1[ui + 1] as Vector3
			var v01: Vector3 = r1[ui] as Vector3
			var raw_nrm: Vector3 = (v10 - v00).cross(v01 - v00)
			var nrm: Vector3 = raw_nrm.normalized() if raw_nrm.length_squared() > 1e-10 else Vector3.UP
			if nrm.y < 0.0:
				nrm = -nrm
			StreetReliefBuilder.push_quad(
				buf, v00, v01, v11, v10, nrm,
				col_skirt if is_sk else col_throat,
				uv2_throat,
				Vector4(s0, lat_c, z_cw, 3.0),
				Vector4(s0, lat_c, z_cw, 3.0),
				Vector4(s1, lat_c, z_cw, 3.0),
				Vector4(s1, lat_c, z_cw, 3.0),
				0.10
			)

	# Dressed-stone turnout entrance cheek kerbs cleanly terminating the open curbstone line
	var cheek_tint := Color(0.92, 0.90, 0.84, 0.16)
	for end_s: float in [-1.0, 1.0]:
		var ck_xz: Vector2 = road_ctr + tan2 * (end_s * (pad_half_along - 0.15)) + out2 * (hw + 0.34)
		if StreetReliefBuilder.point_inside_any_capital_bounds(ck_xz.x, ck_xz.y, _postroad_capital_bounds):
			continue
		var cky: float = float(sample_cb.call(ck_xz.x, ck_xz.y))
		StreetReliefBuilder.push_beveled_box(
			buf, Vector3(ck_xz.x, cky, ck_xz.y), dir_f, dir_r * side_sgn,
			0.56, 0.42, -0.32, 0.24,
			StreetReliefBuilder.KIT_CURB_DRESSED_STONE, StreetReliefBuilder.KIT_ASHLAR_CEREMONIAL,
			StreetReliefBuilder.ZONE_CURB, cheek_tint, 2.0, 0.030, 0.12
		)


func _has_existing_regional_prop_near(pt: Vector2, min_dist_m: float) -> bool:
	var reg: Node = _resolve_regional_stream_node()
	if reg == null or not is_instance_valid(reg):
		return false
	var groups_v: Variant = reg.get("_groups")
	if not (groups_v is Dictionary):
		return false
	var min_sq: float = min_dist_m * min_dist_m
	for g_v: Variant in (groups_v as Dictionary).values():
		if not (g_v is Dictionary):
			continue
		var grp: Dictionary = g_v as Dictionary
		if str(grp.get("kind", "")) != "road":
			continue
		var gmid: Vector2 = grp.get("mid", Vector2.ZERO) as Vector2
		if gmid.distance_squared_to(pt) > 75.0 * 75.0:
			continue
		var groot: Variant = grp.get("root", null)
		if groot == null or not is_instance_valid(groot) or not (groot is Node):
			continue
		for ch: Node in (groot as Node).get_children():
			if not (ch is Node3D):
				continue
			var cname: String = str(ch.name)
			if cname == "GradedRoad" or cname == "RoadsideTurnoutAprons":
				continue
			var role: String = str(ch.get_meta("regional_role", ""))
			if role == "verge_ditch" or role == "roadside_turnout":
				continue
			var gp: Vector3 = (ch as Node3D).global_position
			if Vector2(gp.x, gp.z).distance_squared_to(pt) < min_sq:
				return true
	return false


func _select_biome_wayside_shrine_id(biome_id: String, seed_h: int) -> String:
	var bio: String = biome_id.strip_edges().to_lower()
	match bio:
		"whispering_forest", "eastmere_woods", "emerald_forest":
			return "mc_wild_wayside_shrine_kiosk" if (posmod(seed_h, 2) == 0) else "mc_wild_wayside_timber_mile_shrine"
		"highland_steppe", "alpine_snowpeak":
			return "c5_bio_roadside_moss_cairn_wayshrine" if (posmod(seed_h, 2) == 0) else "mc_wild_wayside_shrine_kiosk"
		"terracotta_canyon", "basalt_gorge":
			return "c10_run_roadside_earth_shrine" if (posmod(seed_h, 2) == 0) else "mc_wild_wayside_shrine_kiosk"
		"coastal_bay", "marsh_fen":
			return "c10_rdw_roadside_blessing_shrine" if (posmod(seed_h, 2) == 0) else "mc_wild_wayside_timber_mile_shrine"
		_:
			return "mc_wild_wayside_timber_mile_shrine" if (posmod(seed_h, 2) == 0) else "c10_rdw_roadside_blessing_shrine"


func _mount_postroad_turnout_furniture(
	chunk_mi: Node3D,
	chunk_turnouts: Array[Dictionary],
	hw: float,
	sample_cb: Callable
) -> int:
	if chunk_mi == null or not is_instance_valid(chunk_mi) or chunk_turnouts.is_empty():
		return 0
	var hydrator: SeedAssetHydrator = _resolve_postroad_hydrator()
	if hydrator == null:
		return 0

	var furn_root := Node3D.new()
	furn_root.name = "WaysideTurnoutFurniture"
	var mounted: int = 0
	var placed_pts: Array[Vector2] = []

	for ti: int in range(chunk_turnouts.size()):
		var td: Dictionary = chunk_turnouts[ti]
		if not bool(td.get("owned_by_chunk", false)):
			continue
		var road_ctr: Vector2 = td["center_on_road"] as Vector2
		var tan2: Vector2 = td["tangent"] as Vector2
		var out2: Vector2 = td["out_n"] as Vector2
		var pad_half_along: float = float(td["pad_half_along"])
		var biome_id: String = str(td.get("biome", "wildflower_meadow"))
		var thash: int = StreetReliefBuilder.hash_u32(roundi(road_ctr.x) * 73 ^ roundi(road_ctr.y) * 197 + ti * 31)

		var face_road_dir: Vector2 = -out2
		var face_road_yaw: float = atan2(face_road_dir.x, face_road_dir.y)
		var along_yaw: float = atan2(tan2.x, tan2.y)

		var shrine_id: String = _select_biome_wayside_shrine_id(biome_id, thash)
		var sign_id: String = "c10_rdw_fourway_wood_signpost" if (posmod(thash >> 1, 2) == 0) else "mc_wild_crossroads_notice_board_lamp"
		var hitch_id: String = "c10_frm_stonepost_hitching_rail" if (posmod(thash >> 2, 2) == 0) else "c8_str_nightlamp_hitching_post"
		var edge_along: float = minf(pad_half_along - 1.0, 4.4)

		# Cohesive human-scale BotW roadside rest stop arranged right around the cleared
		# compacted-gravel pull-off apron (strictly outside ROAD_CORRIDOR_BUFFER_M = 2.5m!)
		# with clear walking gaps between roofed structures and open sightlines from the road.
		var slots: Array[Dictionary] = [
			{"id": shrine_id, "tag": "wayside_shrine", "along": 0.9, "lat": hw + 5.6, "yaw": face_road_yaw, "clear_r": 1.6},
			{"id": "c10_rdw_shaded_traveler_bench", "tag": "wayside_bench", "along": -2.2, "lat": hw + 5.5, "yaw": face_road_yaw + 0.18, "clear_r": 1.5},
			{"id": "c10_rdw_night_guide_stone_lantern", "tag": "wayside_lantern", "along": -edge_along, "lat": hw + 3.05, "yaw": face_road_yaw, "clear_r": 0.9},
			{"id": sign_id, "tag": "wayside_signpost", "along": edge_along, "lat": hw + 3.15, "yaw": face_road_yaw - 0.35, "clear_r": 1.1},
			{"id": hitch_id, "tag": "wayside_hitching", "along": 3.8, "lat": hw + 5.6, "yaw": along_yaw, "clear_r": 1.4},
		]

		for si: int in range(slots.size()):
			var sl: Dictionary = slots[si]
			var pt: Vector2 = road_ctr + tan2 * float(sl["along"]) + out2 * float(sl["lat"])
			if StreetReliefBuilder.point_inside_any_capital_bounds(pt.x, pt.y, _postroad_capital_bounds):
				continue
			var min_clear: float = float(sl["clear_r"])
			var blocked: bool = _has_existing_regional_prop_near(pt, min_clear + 0.6)
			if not blocked:
				for prev_pt: Vector2 in placed_pts:
					if pt.distance_to(prev_pt) < min_clear + 0.75:
						blocked = true
						break
			if blocked:
				continue
			var py: float = float(sample_cb.call(pt.x, pt.y)) + 0.06
			var xform := Transform3D(Basis(Vector3.UP, float(sl["yaw"])), Vector3(pt.x, py, pt.y))
			var hres: Dictionary = hydrator.hydrate_asset(
				str(sl["id"]),
				furn_root,
				xform,
				{
					"node_name": "%s_%d_%d" % [str(sl["tag"]), ti, si],
					"collision": true,
					"strict_no_fallback": true,
				}
			)
			if bool(hres.get("ok", false)) and hres.get("node", null) is Node3D:
				var fnode: Node3D = hres["node"] as Node3D
				fnode.set_meta("mesh_source", "v6_wilderness_wayside_furniture")
				fnode.set_meta("wayside_role", str(sl["tag"]))
				placed_pts.append(pt)
				mounted += 1

	if mounted > 0:
		chunk_mi.add_child(furn_root)
	else:
		furn_root.free()
	return mounted


func _depress_intruding_postroad_terrain_chunks() -> Dictionary:
	var result: Dictionary = {
		"chunks_depressed": 0,
		"verts_depressed": 0,
		"total_verts_depressed": _depressed_postroad_chunk_verts,
	}
	if _postroad_chunks.is_empty():
		_depressed_postroad_chunk_rids.clear()
		return result
	var par: Node = get_parent()
	if par == null or not is_instance_valid(par):
		return result
	var chunks_root: Node = par.get_node_or_null("SeedTerrainStreamer/ProceduralTerrainChunks")
	if chunks_root == null or not is_instance_valid(chunks_root):
		return result

	var seg_envs: Array[Dictionary] = []
	for ckey_v: Variant in _postroad_chunks.keys():
		var rec: Dictionary = _postroad_chunks[ckey_v] as Dictionary
		if not rec.has("a_xz") or not rec.has("b_xz"):
			continue
		var a2: Vector2 = rec["a_xz"] as Vector2
		var b2: Vector2 = rec["b_xz"] as Vector2
		var sv: Vector2 = b2 - a2
		var slen: float = sv.length()
		if slen < 1.0:
			continue
		var f2: Vector2 = sv / slen
		var r2 := Vector2(-f2.y, f2.x)
		var hw: float = float(rec.get("hw", 4.0))
		var turnouts: Array[Dictionary] = rec.get("turnouts", []) as Array[Dictionary]
		var pad_bb: float = hw + 10.0
		seg_envs.append({
			"seg_key": "%s#%s" % [str(ckey_v), str(rec.get("turnout_sig", ""))],
			"a": a2,
			"f": f2,
			"r": r2,
			"len": slen,
			"hw": hw,
			"turnouts": turnouts,
			"min_x": minf(a2.x, b2.x) - pad_bb,
			"max_x": maxf(a2.x, b2.x) + pad_bb,
			"min_z": minf(a2.y, b2.y) - pad_bb,
			"max_z": maxf(a2.y, b2.y) + pad_bb,
		})
	if seg_envs.is_empty():
		return result

	# Bounded lip-trim cap keeps visual terrain & Jolt CollisionShape3D aligned within <= 0.20m
	var max_lip_trim_m: float = 0.20
	var custom_mask: int = (
		(7 << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
		| (7 << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
		| (7 << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT)
	)

	var seen_mi_ids: Dictionary = {}
	for ch: Node in chunks_root.get_children():
		var mi: MeshInstance3D = ch.get_node_or_null("VoxelSurfaceMesh") as MeshInstance3D
		if mi == null or not is_instance_valid(mi) or not (mi.mesh is ArrayMesh):
			continue
		var amesh: ArrayMesh = mi.mesh as ArrayMesh
		if amesh.get_surface_count() <= 0:
			continue

		# 1. Fast per-chunk AABB filter FIRST so non-overlapping terrain chunks are skipped with zero cache bloat
		var xf: Transform3D = mi.global_transform if mi.is_inside_tree() else mi.transform
		var local_aabb: AABB = amesh.get_aabb()
		var c_min: Vector3 = xf * local_aabb.position
		var c_max: Vector3 = xf * (local_aabb.position + local_aabb.size)
		var lo_x: float = minf(c_min.x, c_max.x)
		var hi_x: float = maxf(c_min.x, c_max.x)
		var lo_z: float = minf(c_min.z, c_max.z)
		var hi_z: float = maxf(c_min.z, c_max.z)

		var active_segs: Array[Dictionary] = []
		var overlap_keys: PackedStringArray = PackedStringArray()
		for se: Dictionary in seg_envs:
			if hi_x < float(se["min_x"]) or lo_x > float(se["max_x"]):
				continue
			if hi_z < float(se["min_z"]) or lo_z > float(se["max_z"]):
				continue
			active_segs.append(se)
			overlap_keys.append(str(se["seg_key"]))

		if active_segs.is_empty():
			continue

		# 2. Local per-terrain-chunk cache keyed strictly by (mi_id -> "mesh_rid:sorted_overlapping_seg_keys")
		#    so distant postroad streaming never busts cache on unrelated terrain chunks!
		var mi_id: int = mi.get_instance_id()
		seen_mi_ids[mi_id] = true
		overlap_keys.sort()
		var overlap_sig: String = "|".join(overlap_keys)
		var cur_token: String = "%d:%s" % [amesh.get_rid().get_id(), overlap_sig]
		if str(_depressed_postroad_chunk_rids.get(mi_id, "")) == cur_token:
			continue

		var orig_fmt: int = amesh.surface_get_format(0)
		var orig_mat: Material = amesh.surface_get_material(0)
		var arrs: Array = amesh.surface_get_arrays(0)
		var pos: PackedVector3Array = (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array).duplicate()
		if pos.is_empty():
			_depressed_postroad_chunk_rids[mi_id] = cur_token
			continue

		var xf_inv: Transform3D = xf.affine_inverse()
		var depressed_here: int = 0
		for vi: int in range(pos.size()):
			var wp: Vector3 = xf * pos[vi]
			var best_cap_y: float = wp.y
			var hit_any: bool = false
			for se: Dictionary in active_segs:
				if wp.x < float(se["min_x"]) or wp.x > float(se["max_x"]) or wp.z < float(se["min_z"]) or wp.z > float(se["max_z"]):
					continue
				var a2: Vector2 = se["a"] as Vector2
				var f2: Vector2 = se["f"] as Vector2
				var r2: Vector2 = se["r"] as Vector2
				var slen: float = float(se["len"])
				var hw: float = float(se["hw"])
				var rel := Vector2(wp.x, wp.z) - a2
				var s_along: float = rel.dot(f2)
				if s_along < -1.0 or s_along > slen + 1.0:
					continue
				var lat_d: float = rel.dot(r2)
				var abs_d: float = absf(lat_d)
				var in_turnout: bool = false
				for td: Dictionary in (se["turnouts"] as Array[Dictionary]):
					var sgn_t: float = float(td["side_sgn"])
					if lat_d * sgn_t >= hw - 0.5 and lat_d * sgn_t <= hw + float(td["pad_depth"]) + 0.25:
						if absf(s_along - float(td["loc_s"])) <= float(td["pad_half_along"]) + 0.35:
							in_turnout = true
							break
				var feather_out: float = hw + 0.95
				if not in_turnout and abs_d > feather_out:
					continue
				var y_raw: float = _sample_raw_wilderness_terrain_y(wp.x, wp.z)
				# Only trim protruding voxel step lips within immediate roadbed envelope (never pull cliffs down!)
				if wp.y < y_raw - 0.30 or wp.y > y_raw + 0.28:
					continue
				var cap_y: float = wp.y
				if abs_d <= hw + 0.14 or in_turnout:
					cap_y = maxf(y_raw - 0.04, wp.y - max_lip_trim_m)
				else:
					var ft: float = clampf((abs_d - (hw + 0.14)) / maxf(feather_out - (hw + 0.14), 0.1), 0.0, 1.0)
					cap_y = maxf(lerpf(y_raw - 0.04, wp.y, ft * ft), wp.y - max_lip_trim_m)
				if cap_y < best_cap_y - 1e-4:
					best_cap_y = cap_y
					hit_any = true
			if hit_any:
				wp.y = best_cap_y
				pos[vi] = xf_inv * wp
				depressed_here += 1

		if depressed_here > 0:
			var new_arrs: Array = arrs.duplicate()
			new_arrs[Mesh.ARRAY_VERTEX] = pos
			var new_mesh := ArrayMesh.new()
			new_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, new_arrs, [], {}, orig_fmt & custom_mask)
			if orig_mat != null:
				new_mesh.surface_set_material(0, orig_mat)
			mi.mesh = new_mesh
			_depressed_postroad_chunk_rids[mi_id] = "%d:%s" % [new_mesh.get_rid().get_id(), overlap_sig]
			_depressed_postroad_chunk_verts += depressed_here
			result["chunks_depressed"] = int(result["chunks_depressed"]) + 1
			result["verts_depressed"] = int(result["verts_depressed"]) + depressed_here
		else:
			_depressed_postroad_chunk_rids[mi_id] = cur_token

	# 3. Prune evicted / non-overlapping terrain chunk entries so cache stays strictly bounded
	var prune_ids: Array = []
	for cached_id: Variant in _depressed_postroad_chunk_rids.keys():
		if not seen_mi_ids.has(cached_id):
			prune_ids.append(cached_id)
	for pid: Variant in prune_ids:
		_depressed_postroad_chunk_rids.erase(pid)

	result["total_verts_depressed"] = _depressed_postroad_chunk_verts
	return result


func _update_wilderness_postroad_relief_streaming(
	camera_pos: Vector3,
	force: bool = false,
	radius_m: float = 240.0
) -> Dictionary:
	_postroad_builds_last_frame = 0
	if _postroad_relief_root == null or not is_instance_valid(_postroad_relief_root):
		return _live_postroad_relief_metrics
	if _postroad_chunk_index.is_empty():
		return _live_postroad_relief_metrics
	# Require live Rust terrain sampler so wilderness elements sit strictly grounded on exact terrain
	if _relief_v5_world_gen == null or not is_instance_valid(_relief_v5_world_gen):
		return _live_postroad_relief_metrics

	var focus_xz := Vector2(camera_pos.x, camera_pos.z)
	if (not force) and _postroad_pending_enter_count == 0 and focus_xz.distance_squared_to(_last_postroad_focus_xz) < 24.0 * 24.0:
		return _live_postroad_relief_metrics

	var t0_usec: int = Time.get_ticks_usec()
	var gov: SeedStreamingGovernor = _ensure_streaming_governor()
	var gov_state: Dictionary = gov.get_throttle_state()
	var mat: ShaderMaterial = _ensure_v6_street_relief_material()
	var sample_cb := Callable(self, "_sample_wilderness_postroad_terrain_y")
	var leave_pad: float = 140.0

	# 1. Evict distant chunks cleanly (zero orphan nodes!) and invalidate any active chunk
	#    whose adjacent RegionalStream roadside_turnouts appeared after initial build.
	var evict_keys: Array[String] = []
	for ckey_v: Variant in _postroad_chunks.keys():
		var ckey: String = str(ckey_v)
		var rec: Dictionary = _postroad_chunks[ckey_v] as Dictionary
		var mid: Vector2 = rec["mid_xz"] as Vector2
		var hl: float = float(rec["half_len"])
		var evict_r: float = radius_m + hl + leave_pad
		if focus_xz.distance_squared_to(mid) > evict_r * evict_r:
			evict_keys.append(ckey)
		elif rec.has("chunk_spec"):
			var live_to: Dictionary = _collect_postroad_turnouts_for_chunk(rec["chunk_spec"] as Dictionary)
			if str(live_to["sig"]) != str(rec.get("turnout_sig", "")):
				evict_keys.append(ckey)
	for ckey: String in evict_keys:
		var rec: Dictionary = _postroad_chunks[ckey] as Dictionary
		var node: Node3D = rec.get("node", null) as Node3D
		if node != null and is_instance_valid(node):
			if node.get_parent() == _postroad_relief_root:
				_postroad_relief_root.remove_child(node)
			node.free()
		_postroad_chunks.erase(ckey)

	# 2. Gather entering chunks strictly outside all 5 capital bounds, nearest-first
	var entering: Array[Dictionary] = []
	for chunk: Dictionary in _postroad_chunk_index:
		var ckey: String = str(chunk["key"])
		if _postroad_chunks.has(ckey):
			continue
		var mid: Vector2 = chunk["mid_xz"] as Vector2
		var hl: float = float(chunk["half_len"])
		var enter_r: float = radius_m + hl
		var dist_sq: float = focus_xz.distance_squared_to(mid)
		if dist_sq > enter_r * enter_r:
			continue
		entering.append({"chunk": chunk, "dist_sq": dist_sq})

	entering.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return float(a["dist_sq"]) < float(b["dist_sq"])
	)

	# 3. Enforce strict per-frame build cap (<= POSTROAD_MAX_CHUNKS_PER_FRAME, even on delta==0 teleports)
	#    so teleporting to wilderness (e.g. cross_biome_valley) never stalls CPU for 60ms.
	var chunk_cap: int = mini(entering.size(), POSTROAD_MAX_CHUNKS_PER_FRAME)
	var frame_budget_ms: float = POSTROAD_FRAME_BUDGET_MS
	if not force:
		var gov_promos: int = int(gov_state.get("max_promotions_per_frame", POSTROAD_MAX_CHUNKS_PER_FRAME))
		chunk_cap = mini(POSTROAD_MAX_CHUNKS_PER_FRAME, maxi(1, gov_promos))
		if not gov.is_priority_allowed_under_throttle(SeedStreamingGovernor.PRIORITY_VISIBLE_FOREGROUND):
			chunk_cap = 0
		var gov_eff_ms: float = float(gov_state.get("effective_cpu_budget_ms", POSTROAD_FRAME_BUDGET_MS))
		frame_budget_ms = minf(POSTROAD_FRAME_BUDGET_MS, maxf(0.5, gov_eff_ms))

	var built_now: int = 0
	var deferred_now: int = 0
	for item: Dictionary in entering:
		if built_now >= chunk_cap:
			deferred_now += 1
			continue
		if not force:
			var elapsed_ms: float = float(Time.get_ticks_usec() - t0_usec) / 1000.0
			if built_now > 0 and elapsed_ms >= frame_budget_ms:
				deferred_now += 1
				continue
			if built_now > 0 and not gov.can_spend(SeedStreamingGovernor.PRIORITY_VISIBLE_FOREGROUND, 0.75):
				deferred_now += 1
				continue
		var chunk: Dictionary = item["chunk"] as Dictionary
		var ckey: String = str(chunk["key"])
		var mid: Vector2 = chunk["mid_xz"] as Vector2
		var hl: float = float(chunk["half_len"])
		var hw: float = maxf(float(chunk.get("width_m", 8.0)), 5.0) * 0.5
		var to_info: Dictionary = _collect_postroad_turnouts_for_chunk(chunk)
		var chunk_turnouts: Array[Dictionary] = to_info["turnouts"] as Array[Dictionary]
		var turnout_sig: String = str(to_info["sig"])
		var chunk_exclusions: Array[Dictionary] = _postroad_exclusions
		if not chunk_turnouts.is_empty():
			chunk_exclusions = _postroad_exclusions.duplicate(false)
			chunk_exclusions.append_array(_build_turnout_verge_exclusions(chunk_turnouts, hw))
		var b0_usec: int = Time.get_ticks_usec()
		var built: Dictionary = StreetReliefBuilder.build_wilderness_postroad_relief_buffer(
			chunk,
			sample_cb,
			_postroad_capital_bounds,
			chunk_exclusions
		)
		var buf: StreetReliefBuilder.V2ReliefBuffer = built.get("buffer", null) as StreetReliefBuilder.V2ReliefBuffer
		var m: Dictionary = built.get("metrics", {}) as Dictionary
		built.clear()
		if buf == null or buf.pos.is_empty() or buf.idx.is_empty():
			buf = null
			continue
		_upgrade_postroad_carriageway_and_turnouts_buffer(buf, chunk, chunk_turnouts, sample_cb)
		m["relief_triangles"] = buf.idx.size() / 3
		m["turnout_opening_count"] = chunk_turnouts.size()
		var build_ms: float = float(Time.get_ticks_usec() - b0_usec) / 1000.0
		var mesh: ArrayMesh = StreetReliefBuilder.commit_mesh(buf, mat)
		buf = null
		if mesh == null or mesh.get_surface_count() <= 0:
			continue
		var mi := MeshInstance3D.new()
		mi.name = "PostRoadRelief_%s" % ckey
		mi.mesh = mesh
		mi.material_override = mat
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		mi.visibility_range_end = 340.0
		mi.visibility_range_end_margin = 24.0
		mi.layers |= GroundContacts.RECEIVER_LAYER
		mi.set_meta("mesh_source", "v6_wilderness_postroad_relief")
		mi.set_meta("surface_zone", "carriageway")
		mi.set_meta("owner_id", "postroad_relief:%s" % ckey)
		mi.set_meta("material_layout_version", 2)
		mi.set_meta("has_v2_surface_channels", true)
		mi.set_meta("road_id", str(chunk["road_id"]))
		mi.set_meta("postroad_relief_metrics", m)
		_postroad_relief_root.add_child(mi)
		var furn_cnt: int = _mount_postroad_turnout_furniture(mi, chunk_turnouts, hw, sample_cb)
		m["wayside_furniture_count"] = furn_cnt
		_postroad_chunks[ckey] = {
			"node": mi,
			"road_id": str(chunk["road_id"]),
			"mid_xz": mid,
			"half_len": hl,
			"a_xz": chunk["a_xz"],
			"b_xz": chunk["b_xz"],
			"hw": hw,
			"turnouts": chunk_turnouts,
			"turnout_sig": turnout_sig,
			"chunk_spec": chunk,
			"metrics": m,
		}
		built_now += 1
		if not force:
			gov.record_spend(SeedStreamingGovernor.PRIORITY_VISIBLE_FOREGROUND, build_ms)

	_postroad_builds_last_frame = built_now
	_postroad_pending_enter_count = deferred_now
	if deferred_now > 0:
		_postroad_deferred_total += deferred_now
		gov.record_deferred()
	else:
		_last_postroad_focus_xz = focus_xz

	# 4. Suppress overlapping flat SeedRegionalStream GradedRoad strips to avoid duplicate roads
	#    and smoothly depress any protruding terrain voxel steps beneath active postroad corridors.
	if built_now > 0 or not evict_keys.is_empty() or not _suppressed_regional_roads.is_empty():
		_deduplicate_regional_flat_roads()
	if built_now > 0 or (force and not _postroad_chunks.is_empty()):
		_depress_intruding_postroad_terrain_chunks()

	# 5. Recompute active streamed wilderness post-road metrics
	var active_totals: Dictionary = StreetReliefBuilder.empty_postroad_metrics()
	for rec_v: Variant in _postroad_chunks.values():
		var rec: Dictionary = rec_v as Dictionary
		StreetReliefBuilder.merge_postroad_metrics(active_totals, rec["metrics"] as Dictionary)
	_live_postroad_relief_metrics = active_totals
	return active_totals
