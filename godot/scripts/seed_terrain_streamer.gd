class_name SeedTerrainStreamer
extends Node3D

## Procedural Seed-Driven 3D Voxel Terrain & Biome WorldGen Streamer (Track B4).
##
## Streams infinite 32m x 32m stepped micro-voxel terrain chunks around the camera/player:
## - Reuses deterministic Rust `SeedWorldGenNode` (batched `sample_chunk_grid` +
##   `build_stepped_chunk_mesh`) & `SeedTerrainEditsNode` via `ClassDB.instantiate`,
##   with a bit-exact deterministic GDScript fallback when GDExtension is absent.
## - Blends seamlessly underneath Cinder Crown Capital terraced decks (`capital_masks`)
##   with zero plaza poke-through while sculpting coastal cliffs, northern mountain
##   backdrop ridges (+190m..+260m behind Citadel), and river gorge rock walls.
## - Generates stepped 0.5m-1.0m micro-voxel strata across 5 seed-driven biomes:
##   `emerald_meadow`, `pine_highland`, `redsand_ridge`, `river_gorge`, `coastal_cliffs`.
## - Builds real Jolt `StaticBody3D` + `ConcavePolygonShape3D` collision on near-ring
##   chunks and lightweight `MultiMeshInstance3D` non-Delay-5 ground cover & ore veins.
## - Supports live crater/earth edits (`apply_terrain_edit`) with F5/F9 JSON persistence
##   (`serialize_edits_json` / `restore_edits_json`) and 0 orphan / 0 RID leak teardown.

const CHUNK_SIZE_M: float = 32.0
const CHUNK_CELLS: int = 16
const CELL_SIZE_M: float = 2.0
const MASK_CLEARANCE_M: float = 0.5
const MASK_FEATHER_M: float = 28.0
const DEFAULT_SITE_PLAN_PATH: String = "res://data/capital_site_plan.json"

const BIOME_EMERALD_MEADOW: int = 0
const BIOME_PINE_HIGHLAND: int = 1
const BIOME_REDSAND_RIDGE: int = 2
const BIOME_RIVER_GORGE: int = 3
const BIOME_COASTAL_CLIFFS: int = 4

const BIOME_DEFS: Array[Dictionary] = [
	{"code": 0, "id": "emerald_meadow", "name_cn": "翡翠草甸"},
	{"code": 1, "id": "pine_highland", "name_cn": "苍松高地"},
	{"code": 2, "id": "redsand_ridge", "name_cn": "赤砂岩岭"},
	{"code": 3, "id": "river_gorge", "name_cn": "急流峡谷"},
	{"code": 4, "id": "coastal_cliffs", "name_cn": "玄武海崖"},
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
	{"id": "seabed_harbor_basin", "min_x": -900.0, "max_x": 900.0, "min_z": -320.0, "max_z": 60.0, "y": -6.0},
	{"id": "t0_seawall_apron", "min_x": -460.0, "max_x": 460.0, "min_z": -64.0, "max_z": 24.0, "y": 0.0},
	{"id": "t0_west_locks_quay", "min_x": -660.0, "max_x": -460.0, "min_z": -260.0, "max_z": -40.0, "y": 0.0},
	{"id": "t0_west_wharf_deck", "min_x": -460.0, "max_x": -140.0, "min_z": -265.0, "max_z": -64.0, "y": 2.0},
	{"id": "t0_east_quay_deck", "min_x": 140.0, "max_x": 460.0, "min_z": -265.0, "max_z": -64.0, "y": 2.0},
	{"id": "t0_east_bastion_pad", "min_x": 300.0, "max_x": 430.0, "min_z": -92.0, "max_z": -8.0, "y": 4.0},
	{"id": "t1_port_market_terrace", "min_x": -220.0, "max_x": 780.0, "min_z": -520.0, "max_z": -296.0, "y": 12.0},
	{"id": "t2_hydro_mill_west_bank", "min_x": -430.0, "max_x": -336.0, "min_z": -600.0, "max_z": -450.0, "y": 34.0},
	{"id": "t2_hydro_mill_east_terrace", "min_x": -318.0, "max_x": -210.0, "min_z": -600.0, "max_z": -450.0, "y": 34.0},
	{"id": "t2_hydro_mill_north_deck", "min_x": -336.0, "max_x": -318.0, "min_z": -600.0, "max_z": -544.0, "y": 34.0},
	{"id": "t2_hydro_mill_south_deck", "min_x": -336.0, "max_x": -318.0, "min_z": -496.0, "max_z": -450.0, "y": 34.0},
	{"id": "t2_hydro_canal_bed", "min_x": -336.0, "max_x": -318.0, "min_z": -544.0, "max_z": -496.0, "y": 30.5},
	{"id": "t2_lower_aqueduct_bank", "min_x": -620.0, "max_x": -280.0, "min_z": -660.0, "max_z": -600.0, "y": 38.0},
	{"id": "t2_west_cliff_forge", "min_x": -700.0, "max_x": -570.0, "min_z": -740.0, "max_z": -640.0, "y": 44.0},
	{"id": "t2_upper_aqueduct_bank", "min_x": -610.0, "max_x": -260.0, "min_z": -930.0, "max_z": -830.0, "y": 50.0},
	{"id": "t2_guild_terrace_west", "min_x": -210.0, "max_x": 80.0, "min_z": -800.0, "max_z": -520.0, "y": 42.0},
	{"id": "t2_spine_switchback_deck", "min_x": 80.0, "max_x": 480.0, "min_z": -800.0, "max_z": -520.0, "y": 44.0},
	{"id": "t2_east_cove_terrace", "min_x": 480.0, "max_x": 780.0, "min_z": -780.0, "max_z": -520.0, "y": 40.0},
	{"id": "t3_inner_rampart_terrace", "min_x": 60.0, "max_x": 720.0, "min_z": -1020.0, "max_z": -800.0, "y": 78.0},
	{"id": "t3_merchant_crescent_deck", "min_x": -220.0, "max_x": 60.0, "min_z": -1060.0, "max_z": -820.0, "y": 86.0},
	{"id": "t4_acropolis_civic_plaza", "min_x": 120.0, "max_x": 470.0, "min_z": -1220.0, "max_z": -1030.0, "y": 136.0},
	{"id": "t5_high_reservoir_deck", "min_x": 260.0, "max_x": 440.0, "min_z": -1360.0, "max_z": -1220.0, "y": 148.0},
	{"id": "t5_eastern_keep_bailey", "min_x": 470.0, "max_x": 660.0, "min_z": -1280.0, "max_z": -1090.0, "y": 152.0},
]

# Initial anchor seeds covering capital perimeter, river gorge, coastal cliffs,
# northern alpine backdrop, and outer wilderness (Zone W and beyond).
const INITIAL_ANCHORS: Array[Dictionary] = [
	{"pos": Vector3(-312.0, 34.0, -520.0), "radius": 2, "physics": true},
	{"pos": Vector3(-210.0, 2.0, -184.0), "radius": 1, "physics": true},
	{"pos": Vector3(-820.0, 18.0, -190.0), "radius": 1, "physics": false},
	{"pos": Vector3(760.0, 18.0, -200.0), "radius": 1, "physics": false},
	{"pos": Vector3(344.0, 136.0, -1072.0), "radius": 1, "physics": true},
	{"pos": Vector3(350.0, 210.0, -1620.0), "radius": 1, "physics": false},
	{"pos": Vector3(-740.0, 34.0, -620.0), "radius": 2, "physics": true},
	{"pos": Vector3(-900.0, 36.0, -900.0), "radius": 1, "physics": true},
]

var _world_seed: int = 202604
var _seed_lo: int = 202604
var _seed_hi: int = 0
var _quality_tier: String = "High"
var _initialized: bool = false

# Optional Rust GDExtension nodes (strictly untyped for headless / fallback safety)
var _world_gen_node: Node = null
var _terrain_edits_node: Node = null
var _rust_world_gen_active: bool = false
var _rust_terrain_edits_active: bool = false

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
var _terrain_material: StandardMaterial3D = null
var _scatter_meshes: Dictionary = {}
var _scatter_materials: Dictionary = {}

# Telemetry counters
var _total_chunks_built: int = 0
var _total_build_time_ms: float = 0.0
var _max_chunk_build_ms: float = 0.0
var _total_chunks_evicted: int = 0
var _last_center_chunk: Vector2i = Vector2i(0, 0)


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

	_init_rust_nodes()
	_load_capital_masks(capital_masks)
	_ensure_shared_resources()

	_chunks_root = Node3D.new()
	_chunks_root.name = "ProceduralTerrainChunks"
	add_child(_chunks_root)

	# Generate initial perimeter chunks covering capital decks, river gorge,
	# coastal cliffs, northern alpine backdrop ridges, and outer wilderness.
	for anchor: Dictionary in INITIAL_ANCHORS:
		var pos: Vector3 = anchor["pos"] as Vector3
		var r_chunks: int = int(anchor["radius"])
		var with_phys: bool = bool(anchor["physics"])
		var center: Vector2i = world_to_chunk(pos)
		for dz: int in range(-r_chunks, r_chunks + 1):
			for dx: int in range(-r_chunks, r_chunks + 1):
				if dx * dx + dz * dz > r_chunks * r_chunks + 1:
					continue
				var cx: int = center.x + dx
				var cz: int = center.y + dz
				var key: String = _chunk_key(cx, cz)
				if _chunks.has(key):
					var rec: Dictionary = _chunks[key] as Dictionary
					rec["last_used"] = _lru_tick
					if with_phys and not bool(rec.get("has_physics", false)):
						_attach_chunk_physics(rec)
				else:
					_build_and_store_chunk(cx, cz, with_phys)

	_initialized = true
	return {
		"ok": true,
		"world_seed": _world_seed,
		"rust_world_gen_active": _rust_world_gen_active,
		"rust_terrain_edits_active": _rust_terrain_edits_active,
		"chunk_count": _chunks.size(),
		"active_biomes": _collect_active_biomes(),
		"stats": get_stats(),
	}


func update_around(camera_pos: Vector3, quality_tier: String = "") -> Dictionary:
	if not _initialized:
		init_terrain(_world_seed, [], quality_tier if not quality_tier.is_empty() else _quality_tier)
	elif not quality_tier.strip_edges().is_empty():
		_quality_tier = _normalize_quality(quality_tier)

	var center: Vector2i = world_to_chunk(camera_pos)
	_last_center_chunk = center
	_lru_tick += 1

	var stream_r: int = int(QUALITY_STREAM_RADII.get(_quality_tier, 8))
	var phys_r: int = mini(stream_r, int(QUALITY_PHYSICS_RADII.get(_quality_tier, 4)))
	var stream_r_sq: int = stream_r * stream_r
	var phys_r_sq: int = phys_r * phys_r
	var evict_r_sq: int = (stream_r + 1) * (stream_r + 1)

	var loaded_this_call: int = 0
	var unloaded_this_call: int = 0
	var call_build_ms: float = 0.0

	# Collect desired ring coords ordered nearest-first for responsive near-ring collision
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
		var need_phys: bool = item.z <= phys_r_sq
		var key: String = _chunk_key(cx, cz)
		if _chunks.has(key):
			var rec: Dictionary = _chunks[key] as Dictionary
			rec["last_used"] = _lru_tick
			var has_phys: bool = bool(rec.get("has_physics", false))
			if need_phys and not has_phys:
				_attach_chunk_physics(rec)
			elif not need_phys and has_phys:
				_detach_chunk_physics(rec)
		else:
			var t0: int = Time.get_ticks_usec()
			_build_and_store_chunk(cx, cz, need_phys)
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

	var phys_count: int = 0
	for key_v: Variant in _chunks.keys():
		var rec: Dictionary = _chunks[str(key_v)] as Dictionary
		if bool(rec.get("has_physics", false)):
			phys_count += 1

	return {
		"ok": true,
		"center_chunk": center,
		"quality_tier": _quality_tier,
		"stream_radius_chunks": stream_r,
		"physics_radius_chunks": phys_r,
		"loaded_this_call": loaded_this_call,
		"unloaded_this_call": unloaded_this_call,
		"chunk_count": _chunks.size(),
		"physics_chunk_count": phys_count,
		"call_build_ms": call_build_ms,
		"avg_chunk_build_ms": (_total_build_time_ms / float(maxi(1, _total_chunks_built))),
		"active_biomes": _collect_active_biomes(),
	}


func sample_biome_and_height(world_pos: Vector3) -> Dictionary:
	# Snap to the stepped voxel column center so sampled height matches the
	# rendered voxel top quad and Jolt physics surface exactly.
	var col_x: float = (floor(world_pos.x / CELL_SIZE_M) + 0.5) * CELL_SIZE_M
	var col_z: float = (floor(world_pos.z / CELL_SIZE_M) + 0.5) * CELL_SIZE_M

	var c_raw: Dictionary = _sample_raw_point(col_x, col_z)
	var b_code: int = int(c_raw["biome_code"])
	var h_raw: float = float(c_raw["height_m"])

	var h_w_raw: float = float(_sample_raw_point(col_x - CELL_SIZE_M, col_z)["height_m"])
	var h_e_raw: float = float(_sample_raw_point(col_x + CELL_SIZE_M, col_z)["height_m"])
	var h_n_raw: float = float(_sample_raw_point(col_x, col_z - CELL_SIZE_M)["height_m"])
	var h_s_raw: float = float(_sample_raw_point(col_x, col_z + CELL_SIZE_M)["height_m"])

	var grad_x: float = (h_e_raw - h_w_raw) / (2.0 * CELL_SIZE_M)
	var grad_z: float = (h_s_raw - h_n_raw) / (2.0 * CELL_SIZE_M)
	var slope_est: float = sqrt(grad_x * grad_x + grad_z * grad_z)

	var h_final: float = _finalize_cell_height(col_x, col_z, h_raw, b_code, slope_est, _capital_masks, _terrain_edits)
	var h_w_fin: float = _finalize_cell_height(col_x - CELL_SIZE_M, col_z, h_w_raw, b_code, slope_est, _capital_masks, _terrain_edits)
	var h_e_fin: float = _finalize_cell_height(col_x + CELL_SIZE_M, col_z, h_e_raw, b_code, slope_est, _capital_masks, _terrain_edits)
	var h_n_fin: float = _finalize_cell_height(col_x, col_z - CELL_SIZE_M, h_n_raw, b_code, slope_est, _capital_masks, _terrain_edits)
	var h_s_fin: float = _finalize_cell_height(col_x, col_z + CELL_SIZE_M, h_s_raw, b_code, slope_est, _capital_masks, _terrain_edits)

	var fin_gx: float = (h_e_fin - h_w_fin) / (2.0 * CELL_SIZE_M)
	var fin_gz: float = (h_s_fin - h_n_fin) / (2.0 * CELL_SIZE_M)
	var slope_deg: float = rad_to_deg(atan(sqrt(fin_gx * fin_gx + fin_gz * fin_gz)))

	var b_def: Dictionary = BIOME_DEFS[clampi(b_code, 0, BIOME_DEFS.size() - 1)]
	return {
		"biome_id": str(b_def["id"]),
		"biome_name_cn": str(b_def["name_cn"]),
		"biome_code": b_code,
		"height_m": h_final,
		"slope_deg": slope_deg,
		"in_capital_bounds": _is_point_in_capital_masks(world_pos.x, world_pos.z),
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
			var old_lru: int = int(old_rec.get("last_used", _lru_tick))
			_evict_chunk(key, false)
			var rebuilt: Dictionary = _build_and_store_chunk(coord.x, coord.y, keep_phys)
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

	# Collect union of loaded chunks touched by old edits AND restored edits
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

	# Re-sync Rust SeedTerrainEditsNode cleanly on restore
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
			var old_lru: int = int(old_rec.get("last_used", _lru_tick))
			_evict_chunk(key, false)
			var rebuilt: Dictionary = _build_and_store_chunk(coord.x, coord.y, keep_phys)
			rebuilt["last_used"] = old_lru

	return true


func clear_terrain() -> void:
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
	_terrain_material = null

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


func get_capital_masks() -> Array[Dictionary]:
	return _capital_masks.duplicate(true)


func is_rust_world_gen_active() -> bool:
	return _rust_world_gen_active


func get_edit_count() -> int:
	return _terrain_edits.size()


func get_stats() -> Dictionary:
	var phys_chunks: int = 0
	var total_verts: int = 0
	var total_tris: int = 0
	var total_scatter: int = 0
	var total_ores: int = 0
	for key_v: Variant in _chunks.keys():
		var rec: Dictionary = _chunks[str(key_v)] as Dictionary
		if bool(rec.get("has_physics", false)):
			phys_chunks += 1
		total_verts += int(rec.get("vertex_count", 0))
		total_tris += int(rec.get("triangle_count", 0))
		total_scatter += int(rec.get("scatter_count", 0))
		total_ores += int(rec.get("ore_count", 0))
	return {
		"world_seed": _world_seed,
		"quality_tier": _quality_tier,
		"rust_world_gen_active": _rust_world_gen_active,
		"rust_terrain_edits_active": _rust_terrain_edits_active,
		"chunk_count": _chunks.size(),
		"physics_chunk_count": phys_chunks,
		"total_chunks_built": _total_chunks_built,
		"total_chunks_evicted": _total_chunks_evicted,
		"avg_chunk_build_ms": _total_build_time_ms / float(maxi(1, _total_chunks_built)),
		"max_chunk_build_ms": _max_chunk_build_ms,
		"vertex_count": total_verts,
		"triangle_count": total_tris,
		"scatter_instance_count": total_scatter,
		"ore_vein_count": total_ores,
		"capital_mask_count": _capital_masks.size(),
		"edit_count": _terrain_edits.size(),
		"edit_revision": _edit_revision,
	}


# ------------------------------------------------------------------------------
# Internal Initialization & Rust Bridge
# ------------------------------------------------------------------------------

func _normalize_quality(tier: String) -> String:
	var clean: String = tier.strip_edges()
	if QUALITY_STREAM_RADII.has(clean):
		return clean
	return "High"


func _init_rust_nodes() -> void:
	if ClassDB.class_exists(&"SeedWorldGenNode"):
		var raw_wg: Variant = ClassDB.instantiate(&"SeedWorldGenNode")
		if raw_wg is Node:
			_world_gen_node = raw_wg as Node
			_world_gen_node.name = "SeedWorldGenNode"
			add_child(_world_gen_node)
			if _world_gen_node.has_method("configure"):
				_world_gen_node.call("configure", _world_seed, 0, -520, 720)
			_rust_world_gen_active = _world_gen_node.has_method("sample_chunk_grid")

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


func _load_capital_masks(input_masks: Array) -> void:
	_capital_masks.clear()
	if not input_masks.is_empty():
		for m_v: Variant in input_masks:
			if not (m_v is Dictionary):
				continue
			var norm: Dictionary = _normalize_mask_rect(m_v as Dictionary)
			if not norm.is_empty():
				_capital_masks.append(norm)
		if not _capital_masks.is_empty():
			return

	# Built-in default fallback matching capital_site_plan.json (Zones A..F urban decks)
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
					# Zone W is outer wilderness meadow/ruins outside the city walls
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
	return {
		"id": str(raw.get("id", "mask")),
		"min_x": minf(x0, x1),
		"max_x": maxf(x0, x1),
		"min_z": minf(z0, z1),
		"max_z": maxf(z0, z1),
		"y": y_val,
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
# Chunk Build, Physics & Eviction
# ------------------------------------------------------------------------------

func _chunk_key(cx: int, cz: int) -> String:
	return "%d,%d" % [cx, cz]


func _build_and_store_chunk(cx: int, cz: int, with_physics: bool) -> Dictionary:
	var t0: int = Time.get_ticks_usec()
	var origin_x: float = float(cx) * CHUNK_SIZE_M
	var origin_z: float = float(cz) * CHUNK_SIZE_M
	var stride: int = CHUNK_CELLS + 2

	# 1. Sample raw procedural heights & biomes (Rust batched fast path or exact GDScript fallback)
	var raw_padded_heights: PackedFloat32Array
	var padded_biomes: PackedByteArray
	if _rust_world_gen_active and _world_gen_node != null and is_instance_valid(_world_gen_node):
		var grid: Dictionary = _world_gen_node.call("sample_chunk_grid", _world_seed, cx, cz, CHUNK_CELLS, CELL_SIZE_M) as Dictionary
		raw_padded_heights = grid.get("padded_heights", PackedFloat32Array()) as PackedFloat32Array
		padded_biomes = grid.get("padded_biome_ids", PackedByteArray()) as PackedByteArray
	else:
		var fb_grid: Dictionary = _sample_chunk_grid_fallback(cx, cz)
		raw_padded_heights = fb_grid["padded_heights"] as PackedFloat32Array
		padded_biomes = fb_grid["padded_biome_ids"] as PackedByteArray

	# 2. Pre-filter masks & edits overlapping this chunk (+feather/+halo)
	var local_masks: Array[Dictionary] = _masks_affecting_chunk(origin_x, origin_z)
	var local_edits: Array[Dictionary] = _edits_affecting_chunk(origin_x, origin_z)

	# 3. Apply capital mask blending, live crater edits & stepped 0.5m-1.0m quantization
	var final_heights: PackedFloat32Array = PackedFloat32Array()
	final_heights.resize(stride * stride)
	var biome_presence: Dictionary = {}

	for pz: int in range(stride):
		var lz: int = pz - 1
		var wz: float = origin_z + (float(lz) + 0.5) * CELL_SIZE_M
		for px: int in range(stride):
			var lx: int = px - 1
			var wx: float = origin_x + (float(lx) + 0.5) * CELL_SIZE_M
			var idx: int = pz * stride + px
			var raw_h: float = raw_padded_heights[idx]
			var b_code: int = int(padded_biomes[idx])

			var slope_est: float = 0.0
			if px > 0 and px < stride - 1 and pz > 0 and pz < stride - 1:
				var gx: float = (raw_padded_heights[idx + 1] - raw_padded_heights[idx - 1]) / (2.0 * CELL_SIZE_M)
				var gz: float = (raw_padded_heights[idx + stride] - raw_padded_heights[idx - stride]) / (2.0 * CELL_SIZE_M)
				slope_est = sqrt(gx * gx + gz * gz)

			final_heights[idx] = _finalize_cell_height(wx, wz, raw_h, b_code, slope_est, local_masks, local_edits)

			if lx >= 0 and lx < CHUNK_CELLS and lz >= 0 and lz < CHUNK_CELLS:
				biome_presence[b_code] = true

	# 4. Build stepped voxel surface mesh & collider faces (Rust fast mesher or GDScript fallback)
	var mesh_data: Dictionary
	if _rust_world_gen_active and _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("build_stepped_chunk_mesh"):
		mesh_data = _world_gen_node.call(
			"build_stepped_chunk_mesh",
			final_heights,
			padded_biomes,
			CHUNK_CELLS,
			CELL_SIZE_M,
			origin_x,
			origin_z,
			_world_seed
		) as Dictionary
	else:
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

	# 5. Procedural non-Delay-5 MultiMesh ground cover & minable ore veins
	var scatter_info: Dictionary = _build_chunk_scatter(
		chunk_node,
		final_heights,
		padded_biomes,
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
		"origin": Vector3(origin_x, 0.0, origin_z),
		"node": chunk_node,
		"mesh_inst": mesh_inst,
		"body": null,
		"has_physics": false,
		"collider_faces": collider_faces,
		"vertex_count": int(mesh_data.get("vertex_count", positions.size())),
		"triangle_count": int(mesh_data.get("triangle_count", indices.size() / 3)),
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
# Capital Mask Blending, Edits & Height Quantization
# ------------------------------------------------------------------------------

func _masks_affecting_chunk(origin_x: float, origin_z: float) -> Array[Dictionary]:
	var pad: float = MASK_FEATHER_M + CELL_SIZE_M * 2.0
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


func _finalize_cell_height(
	wx: float,
	wz: float,
	raw_h: float,
	biome_code: int,
	slope_est: float,
	masks: Array[Dictionary],
	edits: Array[Dictionary]
) -> float:
	var h: float = raw_h
	var inside_any: bool = false
	var min_inside_y: float = INF

	if not masks.is_empty():
		var half_c: float = CELL_SIZE_M * 0.5
		var best_dist: float = INF
		var nearest_mask_y: float = 0.0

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
				if d < best_dist:
					best_dist = d
					nearest_mask_y = float(m["y"])

		if inside_any:
			h = min_inside_y - MASK_CLEARANCE_M
		elif best_dist < MASK_FEATHER_M:
			var w: float = _smootherstep(0.0, MASK_FEATHER_M, best_dist)
			h = lerpf(nearest_mask_y - MASK_CLEARANCE_M, raw_h, w)

	# Apply live craters / raised earth stamps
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
		# Never allow any vertex overlapping a capital deck to poke above mask.y - clearance
		h = minf(h, min_inside_y - MASK_CLEARANCE_M)
		return floor(h * 2.0) * 0.5

	# Quantize stepped micro-voxel strata: 0.5m on rolling terrain, 1.0m on steep cliffs/mesas/highlands
	var q_step: float = 1.0 if (slope_est >= 0.42 or h >= 85.0 or biome_code == BIOME_REDSAND_RIDGE) else 0.5
	return round(h / q_step) * q_step


# ------------------------------------------------------------------------------
# Procedural Non-Delay-5 Ground Cover & Resource Scatter (MultiMeshInstance3D)
# ------------------------------------------------------------------------------

func _ensure_shared_resources() -> void:
	if _terrain_material == null:
		var mat: StandardMaterial3D = StandardMaterial3D.new()
		mat.vertex_color_use_as_albedo = true
		mat.roughness = 0.90
		mat.metallic = 0.0
		_terrain_material = mat

	if _scatter_meshes.is_empty():
		_scatter_meshes["boulder"] = _create_voxel_boulder_mesh()
		_scatter_meshes["outcrop"] = _create_voxel_outcrop_mesh()
		_scatter_meshes["grass_tuft"] = _create_voxel_grass_tuft_mesh()
		_scatter_meshes["ore_vein"] = _create_voxel_ore_vein_mesh()

	if _scatter_materials.is_empty():
		var rock_mat: StandardMaterial3D = StandardMaterial3D.new()
		rock_mat.vertex_color_use_as_albedo = true
		rock_mat.roughness = 0.92
		_scatter_materials["boulder"] = rock_mat
		_scatter_materials["outcrop"] = rock_mat

		var tuft_mat: StandardMaterial3D = StandardMaterial3D.new()
		tuft_mat.vertex_color_use_as_albedo = true
		tuft_mat.roughness = 0.86
		tuft_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
		_scatter_materials["grass_tuft"] = tuft_mat

		var ore_mat: StandardMaterial3D = StandardMaterial3D.new()
		ore_mat.vertex_color_use_as_albedo = true
		ore_mat.roughness = 0.42
		ore_mat.metallic = 0.58
		_scatter_materials["ore_vein"] = ore_mat


func _build_chunk_scatter(
	chunk_node: Node3D,
	padded_heights: PackedFloat32Array,
	padded_biomes: PackedByteArray,
	origin_x: float,
	origin_z: float,
	local_masks: Array[Dictionary]
) -> Dictionary:
	var stride: int = CHUNK_CELLS + 2
	var boulders: Array[Dictionary] = []
	var outcrops: Array[Dictionary] = []
	var tufts: Array[Dictionary] = []
	var ores: Array[Dictionary] = []

	for lz: int in range(CHUNK_CELLS):
		var pz: int = lz + 1
		var local_z: float = (float(lz) + 0.5) * CELL_SIZE_M
		var wz: float = origin_z + local_z
		var gz: int = int(floor(wz / CELL_SIZE_M))
		for lx: int in range(CHUNK_CELLS):
			var px: int = lx + 1
			var local_x: float = (float(lx) + 0.5) * CELL_SIZE_M
			var wx: float = origin_x + local_x
			var gx: int = int(floor(wx / CELL_SIZE_M))

			var idx: int = pz * stride + px
			var y_top: float = padded_heights[idx]
			if y_top <= 0.6 or y_top >= 182.0:
				continue

			# Skip scatter inside capital plaza masks so streets & decks remain clean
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
			var sc: float = 0.78 + _hash_2d(_seed_lo, _seed_hi, gx, gz, 163) * 0.54
			var off_x: float = (_hash_2d(_seed_lo, _seed_hi, gx, gz, 173) - 0.5) * 0.9
			var off_z: float = (_hash_2d(_seed_lo, _seed_hi, gx, gz, 181) - 0.5) * 0.9
			var xform: Transform3D = Transform3D(
				Basis(Vector3.UP, yaw).scaled(Vector3(sc, sc, sc)),
				Vector3(local_x + off_x, y_top, local_z + off_z)
			)

			# Minable ore veins on highlands, redsand canyons, gorge walls, and cliffs
			if roll < 0.018 and (biome == BIOME_PINE_HIGHLAND or biome == BIOME_REDSAND_RIDGE or biome == BIOME_RIVER_GORGE or max_step >= 0.9):
				var ore_col: Color = Color(0.55, 0.64, 0.74, 1.0)
				if biome == BIOME_REDSAND_RIDGE:
					ore_col = Color(0.84, 0.50, 0.24, 1.0)
				elif biome == BIOME_RIVER_GORGE or biome == BIOME_COASTAL_CLIFFS:
					ore_col = Color(0.36, 0.56, 0.62, 1.0)
				ores.append({"xform": xform, "color": ore_col})
			elif roll < 0.052:
				boulders.append({"xform": xform, "color": _scatter_rock_color(biome)})
			elif roll < 0.088:
				outcrops.append({"xform": xform, "color": _scatter_rock_color(biome).lightened(0.08)})
			elif roll < 0.165 and y_top > 3.0 and y_top < 158.0:
				tufts.append({"xform": xform, "color": _scatter_tuft_color(biome)})

	var total_count: int = 0
	total_count += _attach_scatter_multimesh(chunk_node, "ScatterBoulders", "boulder", boulders)
	total_count += _attach_scatter_multimesh(chunk_node, "ScatterOutcrops", "outcrop", outcrops)
	total_count += _attach_scatter_multimesh(chunk_node, "ScatterGrassTufts", "grass_tuft", tufts)
	total_count += _attach_scatter_multimesh(chunk_node, "ScatterOreVeins", "ore_vein", ores)
	return {"total": total_count, "ore_count": ores.size()}


func _attach_scatter_multimesh(
	parent_node: Node3D,
	node_name: String,
	mesh_key: String,
	items: Array[Dictionary]
) -> int:
	if items.is_empty():
		return 0
	var mm: MultiMesh = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = _scatter_meshes[mesh_key] as Mesh
	mm.instance_count = items.size()
	for i: int in range(items.size()):
		var item: Dictionary = items[i]
		mm.set_instance_transform(i, item["xform"] as Transform3D)
		mm.set_instance_color(i, item["color"] as Color)

	var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
	mmi.name = node_name
	mmi.multimesh = mm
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
		BIOME_REDSAND_RIDGE:
			return Color(0.68, 0.39, 0.24, 1.0)
		BIOME_COASTAL_CLIFFS:
			return Color(0.28, 0.30, 0.34, 1.0)
		BIOME_RIVER_GORGE:
			return Color(0.32, 0.36, 0.38, 1.0)
		BIOME_PINE_HIGHLAND:
			return Color(0.46, 0.48, 0.49, 1.0)
		_:
			return Color(0.48, 0.49, 0.44, 1.0)


func _scatter_tuft_color(biome: int) -> Color:
	match biome:
		BIOME_REDSAND_RIDGE:
			return Color(0.64, 0.54, 0.28, 1.0)
		BIOME_COASTAL_CLIFFS:
			return Color(0.46, 0.54, 0.35, 1.0)
		BIOME_RIVER_GORGE:
			return Color(0.24, 0.46, 0.34, 1.0)
		BIOME_PINE_HIGHLAND:
			return Color(0.22, 0.42, 0.26, 1.0)
		_:
			return Color(0.34, 0.62, 0.27, 1.0)


func _create_voxel_boulder_mesh() -> ArrayMesh:
	var boxes: Array[Dictionary] = [
		{"c": Vector3(0.0, 0.26, 0.0), "s": Vector3(0.92, 0.52, 0.84), "shade": 0.94},
		{"c": Vector3(0.14, 0.56, -0.06), "s": Vector3(0.56, 0.34, 0.54), "shade": 1.04},
		{"c": Vector3(-0.34, 0.16, 0.22), "s": Vector3(0.42, 0.32, 0.40), "shade": 0.86},
	]
	return _build_voxel_box_cluster_mesh(boxes)


func _create_voxel_outcrop_mesh() -> ArrayMesh:
	var boxes: Array[Dictionary] = [
		{"c": Vector3(0.0, 0.12, 0.0), "s": Vector3(1.28, 0.24, 0.96), "shade": 0.92},
		{"c": Vector3(-0.18, 0.28, 0.08), "s": Vector3(0.76, 0.18, 0.62), "shade": 1.02},
	]
	return _build_voxel_box_cluster_mesh(boxes)


func _create_voxel_grass_tuft_mesh() -> ArrayMesh:
	var boxes: Array[Dictionary] = [
		{"c": Vector3(-0.14, 0.18, 0.0), "s": Vector3(0.10, 0.36, 0.10), "shade": 0.96},
		{"c": Vector3(0.12, 0.22, 0.09), "s": Vector3(0.10, 0.44, 0.10), "shade": 1.06},
		{"c": Vector3(0.02, 0.15, -0.14), "s": Vector3(0.10, 0.30, 0.10), "shade": 0.90},
	]
	return _build_voxel_box_cluster_mesh(boxes)


func _create_voxel_ore_vein_mesh() -> ArrayMesh:
	var boxes: Array[Dictionary] = [
		{"c": Vector3(0.0, 0.18, 0.0), "s": Vector3(0.76, 0.36, 0.68), "shade": 0.72},
		{"c": Vector3(0.10, 0.46, 0.04), "s": Vector3(0.22, 0.42, 0.22), "shade": 1.18},
		{"c": Vector3(-0.18, 0.38, -0.10), "s": Vector3(0.20, 0.32, 0.20), "shade": 1.12},
		{"c": Vector3(0.04, 0.32, -0.22), "s": Vector3(0.18, 0.28, 0.18), "shade": 1.08},
	]
	return _build_voxel_box_cluster_mesh(boxes)


func _build_voxel_box_cluster_mesh(boxes: Array[Dictionary]) -> ArrayMesh:
	var pos: PackedVector3Array = PackedVector3Array()
	var nrm: PackedVector3Array = PackedVector3Array()
	var col: PackedColorArray = PackedColorArray()
	var idx: PackedInt32Array = PackedInt32Array()

	for b: Dictionary in boxes:
		var c: Vector3 = b["c"] as Vector3
		var h: Vector3 = (b["s"] as Vector3) * 0.5
		var s: float = float(b.get("shade", 1.0))
		var faces: Array[Dictionary] = [
			{"n": Vector3.UP, "sh": 1.04, "v": [c + Vector3(-h.x, h.y, -h.z), c + Vector3(h.x, h.y, -h.z), c + Vector3(h.x, h.y, h.z), c + Vector3(-h.x, h.y, h.z)]},
			{"n": Vector3.DOWN, "sh": 0.72, "v": [c + Vector3(-h.x, -h.y, h.z), c + Vector3(h.x, -h.y, h.z), c + Vector3(h.x, -h.y, -h.z), c + Vector3(-h.x, -h.y, -h.z)]},
			{"n": Vector3.BACK, "sh": 0.94, "v": [c + Vector3(-h.x, h.y, h.z), c + Vector3(h.x, h.y, h.z), c + Vector3(h.x, -h.y, h.z), c + Vector3(-h.x, -h.y, h.z)]},
			{"n": Vector3.FORWARD, "sh": 0.88, "v": [c + Vector3(h.x, h.y, -h.z), c + Vector3(-h.x, h.y, -h.z), c + Vector3(-h.x, -h.y, -h.z), c + Vector3(h.x, -h.y, -h.z)]},
			{"n": Vector3.RIGHT, "sh": 0.90, "v": [c + Vector3(h.x, h.y, h.z), c + Vector3(h.x, h.y, -h.z), c + Vector3(h.x, -h.y, -h.z), c + Vector3(h.x, -h.y, h.z)]},
			{"n": Vector3.LEFT, "sh": 0.84, "v": [c + Vector3(-h.x, h.y, -h.z), c + Vector3(-h.x, h.y, h.z), c + Vector3(-h.x, -h.y, h.z), c + Vector3(-h.x, -h.y, -h.z)]},
		]
		for f: Dictionary in faces:
			var base: int = pos.size()
			var fn: Vector3 = f["n"] as Vector3
			var shade: float = clampf(s * float(f["sh"]), 0.0, 1.0)
			var vc: Color = Color(shade, shade, shade, 1.0)
			var verts: Array = f["v"] as Array
			for vi: int in range(4):
				pos.append(verts[vi] as Vector3)
				nrm.append(fn)
				col.append(vc)
			idx.append(base)
			idx.append(base + 1)
			idx.append(base + 2)
			idx.append(base)
			idx.append(base + 2)
			idx.append(base + 3)

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = pos
	arrays[Mesh.ARRAY_NORMAL] = nrm
	arrays[Mesh.ARRAY_COLOR] = col
	arrays[Mesh.ARRAY_INDEX] = idx
	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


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
# Exact Deterministic GDScript Fallback (bit-identical to Rust SeedWorldGenNode)
# ------------------------------------------------------------------------------

func _sample_raw_point(wx: float, wz: float) -> Dictionary:
	if _rust_world_gen_active and _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("sample_terrain_point"):
		var res: Dictionary = _world_gen_node.call("sample_terrain_point", _world_seed, wx, wz) as Dictionary
		return {
			"height_m": float(res.get("height_m", 0.0)),
			"biome_code": int(res.get("biome_id", BIOME_EMERALD_MEADOW)),
		}
	return _evaluate_procedural_terrain_fallback(wx, wz)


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
		total += _vnoise_2d(wx, wz, scale, salt + oct * 13) * amp
		norm += amp
		amp *= 0.5
		scale *= 0.5
	return total / norm if norm > 0.0 else 0.5


func _evaluate_procedural_terrain_fallback(wx: float, wz: float) -> Dictionary:
	var continent: float = _fbm_2d(wx, wz, 420.0, 2, 11)
	var hills: float = _fbm_2d(wx, wz, 130.0, 3, 23)
	var ridge_raw: float = _vnoise_2d(wx, wz, 190.0, 37)
	var ridge: float = 1.0 - absf(ridge_raw * 2.0 - 1.0)
	var detail: float = _vnoise_2d(wx, wz, 30.0, 53)
	var moisture: float = _fbm_2d(wx, wz, 340.0, 2, 67)
	var heat: float = _fbm_2d(wx, wz, 380.0, 2, 83)
	var river_warp: float = (_vnoise_2d(wx, wz, 260.0, 97) - 0.5) * 180.0

	var h: float = 14.0 + continent * 38.0 + (hills - 0.5) * 32.0 + ridge * ridge * 28.0 + (detail - 0.5) * 5.0

	var coast_x_band: float = 1.0 - _smootherstep(760.0, 1280.0, absf(wx))
	var sea_slope_w: float = _smootherstep(-240.0, 40.0, wz) * coast_x_band
	if sea_slope_w > 0.001:
		var seabed_h: float = -6.5 + (detail - 0.5) * 2.0
		h = h * (1.0 - sea_slope_w) + seabed_h * sea_slope_w

	var flank_west: float = (1.0 - _smootherstep(80.0, 320.0, absf(wx + 830.0))) * (1.0 - _smootherstep(90.0, 300.0, absf(wz + 190.0)))
	var flank_east: float = (1.0 - _smootherstep(80.0, 320.0, absf(wx - 780.0))) * (1.0 - _smootherstep(90.0, 300.0, absf(wz + 210.0)))
	var coastal_cliff_w: float = maxf(flank_west, flank_east)
	if coastal_cliff_w > 0.001:
		var cliff_h: float = 18.0 + ridge * 26.0 + detail * 6.0
		h = h * (1.0 - coastal_cliff_w * 0.85) + cliff_h * (coastal_cliff_w * 0.85)

	var gorge_active_z: float = (1.0 - _smootherstep(-320.0, -180.0, wz)) * _smootherstep(-1520.0, -1240.0, wz)
	var gorge_center_x: float = -327.0 + (wz + 520.0) * 0.36 + sin(wz * 0.0085) * 44.0
	var dist_cap_gorge: float = absf(wx - gorge_center_x)
	var cap_gorge_channel: float = (1.0 - _smootherstep(16.0, 48.0, dist_cap_gorge)) * gorge_active_z
	var cap_gorge_wall: float = (_smootherstep(36.0, 72.0, dist_cap_gorge) * (1.0 - _smootherstep(84.0, 165.0, dist_cap_gorge))) * gorge_active_z

	var inf_river_wave: float = sin((wx + river_warp) * 0.0046) + cos((wz - river_warp * 0.55) * 0.0034) * 0.42
	var inf_river_dist: float = absf(inf_river_wave)
	var outer_wild_w: float = _smootherstep(750.0, 1250.0, sqrt(wx * wx + (wz + 640.0) * (wz + 640.0)))
	var inf_river_channel: float = (1.0 - _smootherstep(0.035, 0.115, inf_river_dist)) * outer_wild_w

	var river_channel_w: float = maxf(cap_gorge_channel, inf_river_channel)
	if cap_gorge_wall > 0.001:
		h += cap_gorge_wall * (18.0 + ridge * 14.0)
	if river_channel_w > 0.001:
		var bed_y: float = 0.0
		if cap_gorge_channel >= inf_river_channel:
			var t_up: float = clampf((-240.0 - wz) / 1100.0, 0.0, 1.0)
			bed_y = 2.0 + t_up * 46.0
		else:
			bed_y = clampf(h * 0.32, 1.5, 22.0)
		h = h * (1.0 - river_channel_w * 0.82) + bed_y * (river_channel_w * 0.82)

	var dx_massif: float = (wx - 350.0) / 560.0
	var dz_massif: float = (wz + 1630.0) / 260.0
	var massif_r: float = sqrt(dx_massif * dx_massif + dz_massif * dz_massif)
	var massif_w: float = 1.0 - _smootherstep(0.28, 1.25, massif_r)
	if massif_w > 0.001:
		var peak_target: float = 192.0 + ridge * 46.0 + hills * 24.0 + detail * 8.0
		var alpine_blend: float = _smootherstep(0.0, 0.85, massif_w)
		h = maxf(h, h * (1.0 - alpine_blend) + peak_target * alpine_blend)

	var dx_east: float = (wx - 880.0) / 290.0
	var dz_east: float = (wz + 1140.0) / 360.0
	var east_w: float = 1.0 - _smootherstep(0.25, 1.15, sqrt(dx_east * dx_east + dz_east * dz_east))
	if east_w > 0.001:
		var east_h: float = 92.0 + ridge * 68.0 + hills * 22.0
		h = maxf(h, h * (1.0 - east_w * 0.85) + east_h * (east_w * 0.85))

	var dw_x: float = (wx + 740.0) / 220.0
	var dw_z: float = (wz + 620.0) / 210.0
	var wilds_gate_w: float = 1.0 - _smootherstep(0.35, 1.15, sqrt(dw_x * dw_x + dw_z * dw_z))
	if wilds_gate_w > 0.001:
		var meadow_h: float = 30.0 + (hills - 0.5) * 16.0 + (detail - 0.5) * 4.0
		h = h * (1.0 - wilds_gate_w * 0.72) + meadow_h * (wilds_gate_w * 0.72)

	var is_coastal: bool = sea_slope_w > 0.12 or coastal_cliff_w > 0.18 or (outer_wild_w > 0.35 and continent < 0.25 and h < 22.0)
	var is_river: bool = river_channel_w > 0.22 or cap_gorge_wall > 0.38

	var biome_code: int = BIOME_EMERALD_MEADOW
	if is_coastal:
		biome_code = BIOME_COASTAL_CLIFFS
	elif is_river:
		biome_code = BIOME_RIVER_GORGE
	elif h >= 68.0 or massif_w > 0.18 or (moisture >= 0.50 and heat < 0.56 and h >= 40.0):
		biome_code = BIOME_PINE_HIGHLAND
	elif heat > 0.53 and moisture < 0.50 and wilds_gate_w < 0.35:
		biome_code = BIOME_REDSAND_RIDGE

	if biome_code == BIOME_REDSAND_RIDGE:
		h += sin(h * 0.34) * 1.15
	elif biome_code == BIOME_COASTAL_CLIFFS and h < 4.5 and h > -1.5 and coastal_cliff_w < 0.25:
		h = h * 0.72 + 1.2 * 0.28

	return {"height_m": h, "biome_code": biome_code}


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
	}


func _fb_top_color(biome: int, y: float, max_step: float, jitter: float) -> Color:
	var tj: float = (jitter - 0.5) * 0.07
	if y >= 165.0:
		return Color(clampf(0.90 + tj * 0.4, 0.0, 1.0), clampf(0.93 + tj * 0.4, 0.0, 1.0), clampf(0.97 + tj * 0.3, 0.0, 1.0), 1.0)
	if y <= 0.25:
		return Color(0.24, 0.28, 0.31, 1.0)
	if y <= 3.0:
		return Color(clampf(0.75 + tj, 0.0, 1.0), clampf(0.68 + tj, 0.0, 1.0), clampf(0.50 + tj, 0.0, 1.0), 1.0)
	if max_step >= 2.5 and biome != BIOME_REDSAND_RIDGE:
		return _scatter_rock_color(biome)
	match biome:
		BIOME_PINE_HIGHLAND:
			return Color(clampf(0.24 + tj, 0.0, 1.0), clampf(0.41 + tj, 0.0, 1.0), clampf(0.25 + tj, 0.0, 1.0), 1.0)
		BIOME_REDSAND_RIDGE:
			return Color(clampf(0.72 + tj, 0.0, 1.0), clampf(0.43 + tj, 0.0, 1.0), clampf(0.25 + tj, 0.0, 1.0), 1.0)
		BIOME_RIVER_GORGE:
			return Color(clampf(0.27 + tj, 0.0, 1.0), clampf(0.39 + tj, 0.0, 1.0), clampf(0.32 + tj, 0.0, 1.0), 1.0)
		BIOME_COASTAL_CLIFFS:
			return Color(clampf(0.31 + tj, 0.0, 1.0), clampf(0.35 + tj, 0.0, 1.0), clampf(0.34 + tj, 0.0, 1.0), 1.0)
		_:
			return Color(clampf(0.31 + tj, 0.0, 1.0), clampf(0.54 + tj, 0.0, 1.0), clampf(0.26 + tj, 0.0, 1.0), 1.0)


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
