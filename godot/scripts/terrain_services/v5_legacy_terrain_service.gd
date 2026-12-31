class_name V5LegacyTerrainService
extends RefCounted

## Single-owner legacy (WP-V02-A) capital masks, terrain edits persistence/sync,
## biome/height sampling, and chunk mesh/height builder (extracted from
## SeedTerrainStreamer in V5-06).

const TERRAIN_FALLBACK = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")
const TERRAIN_MESH_UPLOADER = preload("res://scripts/terrain_services/terrain_mesh_uploader.gd")
const TERRAIN_COLLISION_SERVICE = preload("res://scripts/terrain_services/terrain_collision_service.gd")

const CHUNK_SIZE_M: float = TERRAIN_FALLBACK.CHUNK_SIZE_M
const NEAR_CHUNK_CELLS: int = 32
const NEAR_CELL_SIZE_M: float = 1.0
const CHUNK_CELLS: int = TERRAIN_FALLBACK.CHUNK_CELLS
const CELL_SIZE_M: float = TERRAIN_FALLBACK.CELL_SIZE_M
const DEFAULT_SITE_PLAN_PATH: String = "res://data/capital_site_plan.json"
const BIOME_DEFS: Array[Dictionary] = TERRAIN_FALLBACK.BIOME_DEFS
const BIOME_WILDFLOWER_MEADOW: int = TERRAIN_FALLBACK.BIOME_WILDFLOWER_MEADOW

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

var capital_masks: Array[Dictionary] = []
var terrain_edits: Array[Dictionary] = []
var edit_revision: int = 0
var edit_epoch: int = 1
var next_edit_id: int = 1

var total_chunks_built: int = 0
var total_build_time_ms: float = 0.0
var max_chunk_build_ms: float = 0.0
var total_chunks_evicted: int = 0

var _cached_v5_sea_level_m: float = NAN
var _cached_v5_sea_level_seed: int = 0
var _cached_v5_sea_level_revision: int = -1
var _cached_v5_sea_level_host_id: int = 0


static func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.legacy.masks",
		"terrain.legacy.edits",
		"terrain.legacy.stats",
	])


func reset_for_init() -> void:
	edit_revision = 0
	edit_epoch = 1
	next_edit_id = 1
	_cached_v5_sea_level_m = NAN
	_cached_v5_sea_level_seed = 0
	_cached_v5_sea_level_revision = -1
	_cached_v5_sea_level_host_id = 0


func clear_all() -> void:
	capital_masks.clear()
	terrain_edits.clear()
	edit_revision = 0
	next_edit_id = 1
	total_chunks_built = 0
	total_build_time_ms = 0.0
	max_chunk_build_ms = 0.0
	total_chunks_evicted = 0
	_cached_v5_sea_level_m = NAN
	_cached_v5_sea_level_seed = 0
	_cached_v5_sea_level_revision = -1
	_cached_v5_sea_level_host_id = 0


func load_capital_masks(input_masks: Array) -> void:
	capital_masks.clear()
	if not input_masks.is_empty():
		for m_v: Variant in input_masks:
			if not (m_v is Dictionary):
				continue
			var md: Dictionary = m_v as Dictionary
			if str(md.get("zone_id", "")) == "Zone W":
				continue
			var norm: Dictionary = normalize_mask_rect(md)
			if not norm.is_empty():
				capital_masks.append(norm)
		if not capital_masks.is_empty():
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
					var norm: Dictionary = normalize_mask_rect(td)
					if not norm.is_empty():
						capital_masks.append(norm)

	if capital_masks.is_empty():
		for fb: Dictionary in FALLBACK_CAPITAL_MASKS:
			capital_masks.append(fb.duplicate(true))


static func normalize_mask_rect(raw: Dictionary) -> Dictionary:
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


func masks_affecting_chunk(origin_x: float, origin_z: float) -> Array[Dictionary]:
	var pad: float = 240.0
	var c_min_x: float = origin_x - pad
	var c_max_x: float = origin_x + CHUNK_SIZE_M + pad
	var c_min_z: float = origin_z - pad
	var c_max_z: float = origin_z + CHUNK_SIZE_M + pad
	var out: Array[Dictionary] = []
	for m: Dictionary in capital_masks:
		if float(m["max_x"]) >= c_min_x and float(m["min_x"]) <= c_max_x and float(m["max_z"]) >= c_min_z and float(m["min_z"]) <= c_max_z:
			out.append(m)
	return out


func edits_affecting_chunk(origin_x: float, origin_z: float) -> Array[Dictionary]:
	if terrain_edits.is_empty():
		return []
	var c_min_x: float = origin_x - CELL_SIZE_M * 2.0
	var c_max_x: float = origin_x + CHUNK_SIZE_M + CELL_SIZE_M * 2.0
	var c_min_z: float = origin_z - CELL_SIZE_M * 2.0
	var c_max_z: float = origin_z + CHUNK_SIZE_M + CELL_SIZE_M * 2.0
	var out: Array[Dictionary] = []
	for e: Dictionary in terrain_edits:
		var r: float = float(e["radius_m"])
		var ex: float = float(e["x"])
		var ez: float = float(e["z"])
		if ex + r >= c_min_x and ex - r <= c_max_x and ez + r >= c_min_z and ez - r <= c_max_z:
			out.append(e)
	return out


static func chunk_coords_overlapping_circle(wx: float, wz: float, radius_m: float) -> Array[Vector2i]:
	var min_cx: int = int(floor((wx - radius_m) / CHUNK_SIZE_M))
	var max_cx: int = int(floor((wx + radius_m) / CHUNK_SIZE_M))
	var min_cz: int = int(floor((wz - radius_m) / CHUNK_SIZE_M))
	var max_cz: int = int(floor((wz + radius_m) / CHUNK_SIZE_M))
	var out: Array[Vector2i] = []
	for cz: int in range(min_cz, max_cz + 1):
		for cx: int in range(min_cx, max_cx + 1):
			out.append(Vector2i(cx, cz))
	return out


func is_point_in_capital_masks(wx: float, wz: float) -> bool:
	for m: Dictionary in capital_masks:
		if wx >= float(m["min_x"]) and wx <= float(m["max_x"]) and wz >= float(m["min_z"]) and wz <= float(m["max_z"]):
			return true
	return false


func sync_edit_to_rust_node(
	terrain_edits_node: Node,
	rust_terrain_edits_active: bool,
	base_rev: int,
	next_rev: int,
	affected_coords: Array[Vector2i],
	delta_y: float
) -> bool:
	if not rust_terrain_edits_active or terrain_edits_node == null or not is_instance_valid(terrain_edits_node):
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
			"epoch": edit_epoch,
		},
		"base_rev": base_rev,
		"rev": next_rev,
		"bricks": bricks,
		"collider_changes": col_changes,
		"portal_changes": [],
		"water_revision": next_rev,
	})
	var staged_raw: String = str(terrain_edits_node.call("stage_edit_set_json", payload))
	var staged_v: Variant = JSON.parse_string(staged_raw)
	if not (staged_v is Dictionary) or not bool((staged_v as Dictionary).get("ok", false)):
		return false
	var token_id: int = int((staged_v as Dictionary).get("token_id", 0))
	if token_id <= 0:
		return false
	var commit_raw: String = str(terrain_edits_node.call("commit_token", token_id))
	var commit_v: Variant = JSON.parse_string(commit_raw)
	return (commit_v is Dictionary) and bool((commit_v as Dictionary).get("ok", false))


func apply_terrain_edit(host, world_pos: Vector3, radius_m: float, delta_y: float) -> Dictionary:
	var safe_radius: float = clampf(radius_m, 0.5, 96.0)
	var safe_delta: float = clampf(delta_y, -64.0, 64.0)
	if absf(safe_delta) < 0.01:
		return {
			"ok": false,
			"error": "delta_y_too_small",
			"rev": edit_revision,
			"rebuilt_chunk_count": 0,
		}

	var before_h: float = float(host.sample_biome_and_height(world_pos)["height_m"])
	var base_rev: int = edit_revision
	var next_rev: int = edit_revision + 1
	var edit_id: int = next_edit_id
	next_edit_id += 1
	edit_revision = next_rev

	var edit_rec: Dictionary = {
		"id": edit_id,
		"x": world_pos.x,
		"y": world_pos.y,
		"z": world_pos.z,
		"radius_m": safe_radius,
		"delta_y": safe_delta,
		"rev": next_rev,
	}
	terrain_edits.append(edit_rec)

	var affected_coords: Array[Vector2i] = chunk_coords_overlapping_circle(world_pos.x, world_pos.z, safe_radius + CELL_SIZE_M)
	var rust_synced: bool = sync_edit_to_rust_node(
		host._terrain_edits_node, host._rust_terrain_edits_active, base_rev, next_rev, affected_coords, safe_delta
	)

	var rebuilt_keys: Array[String] = []
	for coord: Vector2i in affected_coords:
		var key: String = host._chunk_key(coord.x, coord.y)
		if host._chunks.has(key):
			var old_rec: Dictionary = host._chunks[key] as Dictionary
			var keep_phys: bool = bool(old_rec.get("has_physics", false))
			var keep_near: bool = bool(old_rec.get("is_near_lod", false))
			var old_lru: int = int(old_rec.get("last_used", host._lru_tick))
			host._evict_chunk(key, false)
			var rebuilt: Dictionary = host._build_and_store_chunk(coord.x, coord.y, keep_phys, keep_near)
			rebuilt["last_used"] = old_lru
			rebuilt_keys.append(key)

	var after_h: float = float(host.sample_biome_and_height(world_pos)["height_m"])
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


func serialize_edits_json(world_seed: int) -> String:
	var out_edits: Array[Dictionary] = []
	for e: Dictionary in terrain_edits:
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
		"world_seed": world_seed,
		"edit_revision": edit_revision,
		"edits": out_edits,
	}
	return JSON.stringify(payload)


func restore_edits_json(host, json_text: String) -> bool:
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
	for old_e: Dictionary in terrain_edits:
		for coord: Vector2i in chunk_coords_overlapping_circle(float(old_e["x"]), float(old_e["z"]), float(old_e["radius_m"]) + CELL_SIZE_M):
			var key: String = host._chunk_key(coord.x, coord.y)
			if host._chunks.has(key):
				dirty_chunks[key] = coord
	for new_e: Dictionary in validated:
		for coord: Vector2i in chunk_coords_overlapping_circle(float(new_e["x"]), float(new_e["z"]), float(new_e["radius_m"]) + CELL_SIZE_M):
			var key: String = host._chunk_key(coord.x, coord.y)
			if host._chunks.has(key):
				dirty_chunks[key] = coord

	terrain_edits = validated
	edit_revision = maxi(max_rev, int(doc.get("edit_revision", validated.size())))
	next_edit_id = maxi(max_id + 1, validated.size() + 1)

	if host._rust_terrain_edits_active and host._terrain_edits_node != null and is_instance_valid(host._terrain_edits_node):
		host._terrain_edits_node.call("reset")
		edit_epoch += 1
		if edit_revision > 0:
			var sync_coords: Array[Vector2i] = []
			for k_v: Variant in dirty_chunks.keys():
				sync_coords.append(dirty_chunks[k_v] as Vector2i)
			if sync_coords.is_empty():
				sync_coords.append(Vector2i(0, 0))
			sync_edit_to_rust_node(host._terrain_edits_node, host._rust_terrain_edits_active, 0, edit_revision, sync_coords, -1.0)

	for key_v: Variant in dirty_chunks.keys():
		var key: String = str(key_v)
		var coord: Vector2i = dirty_chunks[key_v] as Vector2i
		if host._chunks.has(key):
			var old_rec: Dictionary = host._chunks[key] as Dictionary
			var keep_phys: bool = bool(old_rec.get("has_physics", false))
			var keep_near: bool = bool(old_rec.get("is_near_lod", false))
			var old_lru: int = int(old_rec.get("last_used", host._lru_tick))
			host._evict_chunk(key, false)
			var rebuilt: Dictionary = host._build_and_store_chunk(coord.x, coord.y, keep_phys, keep_near)
			rebuilt["last_used"] = old_lru

	return true


func _resolve_v5_water_surface_y_m(host, _world_pos: Vector3) -> float:
	if host == null:
		return 0.0
	if host.has_method("get_sea_level_m"):
		var sl_v: Variant = host.call("get_sea_level_m")
		if (sl_v is float or sl_v is int) and is_finite(float(sl_v)):
			return float(sl_v)
	var seed_v: Variant = host.get("_world_seed")
	var cur_seed: int = int(seed_v) if (seed_v is int or seed_v is float) else 0
	var rev_v: Variant = host.get("_v5_revision")
	var cur_rev: int = int(rev_v) if (rev_v is int or rev_v is float) else 0
	var host_id: int = host.get_instance_id() if host is Object else 0
	if (
		is_finite(_cached_v5_sea_level_m)
		and _cached_v5_sea_level_seed == cur_seed
		and _cached_v5_sea_level_revision == cur_rev
		and _cached_v5_sea_level_host_id == host_id
	):
		return _cached_v5_sea_level_m

	var resolved_sl: float = 0.0
	var found: bool = false
	var plan_v: Variant = host.get("_v5_plan_dict")
	if plan_v is Dictionary:
		var pd: Dictionary = plan_v as Dictionary
		for k: String in ["sea_level_m", "seaLevelM", "water_surface_y_m", "waterSurfaceYM"]:
			if pd.has(k) and is_finite(float(pd[k])):
				resolved_sl = float(pd[k])
				found = true
				break
	if not found:
		var parent_n: Variant = host.get_parent() if host.has_method("get_parent") else null
		if parent_n != null and is_instance_valid(parent_n):
			if parent_n.has_method("get_sea_level_m"):
				var psl_v: Variant = parent_n.call("get_sea_level_m")
				if (psl_v is float or psl_v is int) and is_finite(float(psl_v)):
					resolved_sl = float(psl_v)
					found = true
			if not found:
				for pk: String in ["sea_level_m", "_sea_level_m"]:
					var pv: Variant = parent_n.get(pk)
					if (pv is float or pv is int) and is_finite(float(pv)):
						resolved_sl = float(pv)
						found = true
						break
	_cached_v5_sea_level_m = resolved_sl
	_cached_v5_sea_level_seed = cur_seed
	_cached_v5_sea_level_revision = cur_rev
	_cached_v5_sea_level_host_id = host_id
	return _cached_v5_sea_level_m


func sample_biome_and_height(host, world_pos: Vector3) -> Dictionary:
	if host._relief_v5_active:
		var has_hint_y: bool = absf(world_pos.y) > 0.01
		var top_y: float = maxf(world_pos.y + 420.0, 720.0)
		var sky_drop_m: float = top_y + 120.0
		var sup: Dictionary = {}
		if has_hint_y:
			sup = host.sample_support_v5(Vector3(world_pos.x, world_pos.y + 4.0, world_pos.z), 32.0, 1.5)
			if not bool(sup.get("found", false)):
				sup = host.sample_support_v5(Vector3(world_pos.x, top_y, world_pos.z), sky_drop_m, 1.0)
		else:
			sup = host.sample_support_v5(Vector3(world_pos.x, top_y, world_pos.z), sky_drop_m, 1.0)
		var sup_y: float = float(sup.get("y_m", 0.0))
		var sup_n: Vector3 = sup.get("normal", Vector3.UP) as Vector3
		var slope_deg_v5: float = rad_to_deg(acos(clampf(sup_n.normalized().y, -1.0, 1.0)))
		var water_y_v5: float = _resolve_v5_water_surface_y_m(host, world_pos)
		var result: Dictionary = host.sample_environment(world_pos)
		result.merge({
			"ok": bool(sup.get("found", false)),
			"biome_id": "coastal_bay" if sup_y < water_y_v5 + 2.0 else ("alpine_snowpeak" if sup_y > 175.0 else "wildflower_meadow"),
			"biome_code": 0 if sup_y < water_y_v5 + 2.0 else (6 if sup_y > 175.0 else 1),
			"height_m": sup_y,
			"continuous_graded_height_m": sup_y,
			"raw_height_m": sup_y,
			"water_surface_y_m": water_y_v5,
			"river_factor": 0.0,
			"slope_deg": slope_deg_v5,
		})
		return result

	# Match the active chunk's horizontal step resolution (1.0m near or 2.0m mid)
	# so sampled height aligns with the rendered stepped top quad and Jolt collider.
	var snap_cs: float = host._resolve_cell_size_at(world_pos)
	var col_x: float = (floor(world_pos.x / snap_cs) + 0.5) * snap_cs
	var col_z: float = (floor(world_pos.z / snap_cs) + 0.5) * snap_cs

	if host._rust_world_gen_active and host._world_gen_node != null and is_instance_valid(host._world_gen_node) and host._world_gen_node.has_method("sample_graded_point"):
		var res: Dictionary = host._world_gen_node.call(
			"sample_graded_point",
			host._world_seed,
			col_x,
			col_z,
			snap_cs,
			terrain_edits
		) as Dictionary
		if bool(res.get("ok", false)):
			return res

	# Deterministic GDScript fallback when GDExtension is unavailable
	var c_raw: Dictionary = host._evaluate_procedural_terrain_fallback(col_x, col_z)
	var b_code: int = int(c_raw["biome_code"])
	var h_raw: float = float(c_raw["height_m"])
	var h_w_raw: float = float(host._evaluate_procedural_terrain_fallback(col_x - snap_cs, col_z)["height_m"])
	var h_e_raw: float = float(host._evaluate_procedural_terrain_fallback(col_x + snap_cs, col_z)["height_m"])
	var h_n_raw: float = float(host._evaluate_procedural_terrain_fallback(col_x, col_z - snap_cs)["height_m"])
	var h_s_raw: float = float(host._evaluate_procedural_terrain_fallback(col_x, col_z + snap_cs)["height_m"])

	var grad_x: float = (h_e_raw - h_w_raw) / (2.0 * snap_cs)
	var grad_z: float = (h_s_raw - h_n_raw) / (2.0 * snap_cs)
	var slope_est: float = sqrt(grad_x * grad_x + grad_z * grad_z)

	var h_final: float = TERRAIN_FALLBACK.finalize_cell_height(col_x, col_z, h_raw, slope_est, snap_cs, capital_masks, terrain_edits)
	var h_w_fin: float = TERRAIN_FALLBACK.finalize_cell_height(col_x - snap_cs, col_z, h_w_raw, slope_est, snap_cs, capital_masks, terrain_edits)
	var h_e_fin: float = TERRAIN_FALLBACK.finalize_cell_height(col_x + snap_cs, col_z, h_e_raw, slope_est, snap_cs, capital_masks, terrain_edits)
	var h_n_fin: float = TERRAIN_FALLBACK.finalize_cell_height(col_x, col_z - snap_cs, h_n_raw, slope_est, snap_cs, capital_masks, terrain_edits)
	var h_s_fin: float = TERRAIN_FALLBACK.finalize_cell_height(col_x, col_z + snap_cs, h_s_raw, slope_est, snap_cs, capital_masks, terrain_edits)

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
		"in_capital_bounds": is_point_in_capital_masks(world_pos.x, world_pos.z),
		"temperature_c": float(c_raw.get("temperature_c", 17.5)),
	}


func sample_wilderness_biome_and_ground(host, world_pos: Vector3, streamed_support: bool = false) -> Dictionary:
	var px: float = world_pos.x
	var pz: float = world_pos.z

	var in_v5_pilot: bool = false
	if host._v5_pilot_bounds_xz.size() >= 4:
		in_v5_pilot = (
			px >= host._v5_pilot_bounds_xz[0]
			and px <= host._v5_pilot_bounds_xz[2]
			and pz >= host._v5_pilot_bounds_xz[1]
			and pz <= host._v5_pilot_bounds_xz[3]
		)
	var in_cap_masks: bool = is_point_in_capital_masks(px, pz)

	# Query full 8-biome field from Rust world_gen when available, else deterministic GDScript fallback
	var wg: Node = host._v5_world_gen_node if (host._v5_world_gen_node != null and is_instance_valid(host._v5_world_gen_node)) else host._world_gen_node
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
		var rg: Variant = wg.call("sample_graded_point", host._world_seed, px, pz, 2.0, terrain_edits)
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
		var c_raw: Dictionary = host._evaluate_procedural_terrain_fallback(px, pz)
		biome_code = clampi(int(c_raw.get("biome_code", BIOME_WILDFLOWER_MEADOW)), 0, BIOME_DEFS.size() - 1)
		var b_def: Dictionary = BIOME_DEFS[biome_code]
		biome_id = str(b_def["id"])
		biome_name_cn = str(b_def["name_cn"])
		height_m = float(c_raw.get("height_m", 0.0))
		water_y_m = float(c_raw.get("water_surface_y_m", 0.0))
		river_factor = float(c_raw.get("river_factor", 0.0))
		temperature_c = float(c_raw.get("temperature_c", 17.0))
		var h_w: float = float(host._evaluate_procedural_terrain_fallback(px - 2.0, pz).get("height_m", height_m))
		var h_e: float = float(host._evaluate_procedural_terrain_fallback(px + 2.0, pz).get("height_m", height_m))
		var h_n: float = float(host._evaluate_procedural_terrain_fallback(px, pz - 2.0).get("height_m", height_m))
		var h_s: float = float(host._evaluate_procedural_terrain_fallback(px, pz + 2.0).get("height_m", height_m))
		var gx: float = (h_e - h_w) * 0.25
		var gz: float = (h_s - h_n) * 0.25
		slope_deg = rad_to_deg(atan(sqrt(gx * gx + gz * gz)))

	var relief_grounded: bool = false
	if host._relief_v5_active:
		var probe_y: float = maxf(height_m + 420.0, 720.0)
		var probe_drop: float = probe_y + 120.0
		var sup: Dictionary
		if streamed_support and is_instance_valid(host._v5_world_gen_node) \
				and host._v5_world_gen_node.has_method("sample_support_v5_streamed"):
			sup = host._v5_world_gen_node.call("sample_support_v5_streamed", px, probe_y, pz, probe_drop, 1.0)
			if sup.get("pending", false):
				return {"ok": false, "pending": true}
		else:
			sup = host.sample_support_v5(Vector3(px, probe_y, pz), probe_drop, 1.0)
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


func build_and_store_chunk(host, cx: int, cz: int, with_physics: bool, is_near_lod: bool = false) -> Dictionary:
	var t0: int = Time.get_ticks_usec()
	var origin_x: float = float(cx) * CHUNK_SIZE_M
	var origin_z: float = float(cz) * CHUNK_SIZE_M
	var cells: int = NEAR_CHUNK_CELLS if is_near_lod else CHUNK_CELLS
	var cs: float = NEAR_CELL_SIZE_M if is_near_lod else CELL_SIZE_M
	var stride: int = cells + 2
	var skirt_drop: float = 1.25 if is_near_lod else 2.25

	var local_masks: Array[Dictionary] = masks_affecting_chunk(origin_x, origin_z)
	var local_edits: Array[Dictionary] = edits_affecting_chunk(origin_x, origin_z)

	var final_heights: PackedFloat32Array
	var padded_biomes: PackedByteArray
	var mesh_data: Dictionary
	var biome_presence: Dictionary = {}

	if host._rust_world_gen_active and host._world_gen_node != null and is_instance_valid(host._world_gen_node):
		var grid: Dictionary = host._world_gen_node.call(
			"sample_graded_chunk_grid",
			host._world_seed,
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

		mesh_data = host._world_gen_node.call(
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
			host._world_seed,
			skirt_drop
		) as Dictionary
	else:
		# Pure GDScript fallback uses 2.0m cells for responsive headless performance
		cells = CHUNK_CELLS
		cs = CELL_SIZE_M
		stride = cells + 2
		is_near_lod = false
		var fb_grid: Dictionary = host._sample_chunk_grid_fallback(cx, cz)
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
		mesh_data = host._build_stepped_chunk_mesh_fallback(final_heights, padded_biomes, origin_x, origin_z)

	var positions: PackedVector3Array = mesh_data["positions"] as PackedVector3Array
	var indices: PackedInt32Array = mesh_data["indices"] as PackedInt32Array
	var collider_faces: PackedVector3Array = mesh_data["collider_faces"] as PackedVector3Array
	var mounted: Dictionary = TERRAIN_MESH_UPLOADER.new_legacy_chunk_node(cx, cz, mesh_data, host._terrain_material)
	var chunk_node: Node3D = mounted["node"] as Node3D
	var mesh_inst: MeshInstance3D = mounted["mesh_inst"] as MeshInstance3D

	var scatter_info: Dictionary = host._build_chunk_scatter(
		chunk_node,
		final_heights,
		padded_biomes,
		cells,
		cs,
		origin_x,
		origin_z,
		local_masks
	)

	if host._chunks_root != null and is_instance_valid(host._chunks_root):
		host._chunks_root.add_child(chunk_node)

	var biome_ids: Array[String] = []
	for bc_v: Variant in biome_presence.keys():
		var bc: int = clampi(int(bc_v), 0, BIOME_DEFS.size() - 1)
		biome_ids.append(str(BIOME_DEFS[bc]["id"]))

	var rec: Dictionary = {
		"key": host._chunk_key(cx, cz),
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
		"last_used": host._lru_tick,
	}

	if with_physics:
		TERRAIN_COLLISION_SERVICE.attach_chunk_physics(rec)

	var elapsed_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	total_chunks_built += 1
	total_build_time_ms += elapsed_ms
	max_chunk_build_ms = maxf(max_chunk_build_ms, elapsed_ms)

	host._chunks[str(rec["key"])] = rec
	return rec
