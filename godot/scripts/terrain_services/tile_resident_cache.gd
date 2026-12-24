class_name TileResidentCache
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 3/8: Authoritative resident tile ledger, LRU access tracking,
## and deterministic eviction candidate selection.
##
## Migrates from seed_terrain_streamer.gd:
## - _chunks / _v5_resident_tiles ledger, _lru_tick, _evict_chunk / _evict_v5_tile,
##   and _v6_mesh_cache resident cap enforcement.

var _resident_tiles: Dictionary = {} # tile_key -> Dictionary{tx, tz, lod, edit_revision, last_used, has_collision, triangle_count}
var _lru_tick: int = 0
var _eviction_count: int = 0
var _max_resident_tiles: int = 380


func get_service_id() -> StringName:
	return &"tile_resident_cache"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.cache.resident_tiles",
		"terrain.cache.lru_tick",
		"terrain.cache.eviction_count",
	])


func advance_lru_tick() -> int:
	_lru_tick += 1
	return _lru_tick


func get_lru_tick() -> int:
	return _lru_tick


func upsert_tile(tile_key: String, record: Dictionary) -> void:
	var rec: Dictionary = record.duplicate(true)
	rec["last_used"] = _lru_tick
	_resident_tiles[tile_key] = rec


func touch_tile(tile_key: String, lru_tick: int = -1) -> bool:
	if not _resident_tiles.has(tile_key):
		return false
	var rec: Dictionary = _resident_tiles[tile_key] as Dictionary
	rec["last_used"] = lru_tick if lru_tick >= 0 else _lru_tick
	return true


func has_tile(tile_key: String) -> bool:
	return _resident_tiles.has(tile_key)


func is_tile_current(tile_key: String, lod: int, edit_revision: int) -> bool:
	if not _resident_tiles.has(tile_key):
		return false
	var rec: Dictionary = _resident_tiles[tile_key] as Dictionary
	return int(rec.get("lod", -1)) == lod and int(rec.get("edit_revision", -1)) == edit_revision


func get_tile(tile_key: String) -> Dictionary:
	if not _resident_tiles.has(tile_key):
		return {}
	return (_resident_tiles[tile_key] as Dictionary).duplicate(true)


func remove_tile(tile_key: String, count_eviction: bool = true) -> Dictionary:
	if not _resident_tiles.has(tile_key):
		return {}
	var removed: Dictionary = (_resident_tiles[tile_key] as Dictionary).duplicate(true)
	_resident_tiles.erase(tile_key)
	if count_eviction:
		_eviction_count += 1
	return removed


func collect_eviction_candidates(
	focus_tile: Vector2i,
	evict_radius_tiles: int,
	max_resident_override: int = -1
) -> PackedStringArray:
	var out: PackedStringArray = PackedStringArray()
	var evict_r_sq: int = evict_radius_tiles * evict_radius_tiles
	var remaining: Array[Dictionary] = []

	var sorted_keys: Array = _resident_tiles.keys()
	sorted_keys.sort()
	for key_v: Variant in sorted_keys:
		var key: String = str(key_v)
		var rec: Dictionary = _resident_tiles[key] as Dictionary
		var dx: int = int(rec.get("tx", 0)) - focus_tile.x
		var dz: int = int(rec.get("tz", 0)) - focus_tile.y
		if dx * dx + dz * dz > evict_r_sq:
			out.append(key)
		else:
			remaining.append({
				"key": key,
				"last_used": int(rec.get("last_used", 0)),
			})

	var cap: int = max_resident_override if max_resident_override > 0 else _max_resident_tiles
	var excess: int = remaining.size() - cap
	if excess > 0:
		remaining.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
			var la: int = int(a["last_used"])
			var lb: int = int(b["last_used"])
			if la != lb:
				return la < lb
			return str(a["key"]) < str(b["key"])
		)
		for i: int in range(mini(excess, remaining.size())):
			out.append(str(remaining[i]["key"]))
	return out


func get_resident_count() -> int:
	return _resident_tiles.size()


func get_eviction_count() -> int:
	return _eviction_count


func _on_configure(context: TerrainServiceContext) -> Error:
	_resident_tiles.clear()
	_lru_tick = 0
	_eviction_count = 0
	_max_resident_tiles = maxi(16, context.max_resident_tiles)
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"resident_tiles": _resident_tiles.duplicate(true),
		"lru_tick": _lru_tick,
		"eviction_count": _eviction_count,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_resident_tiles = (data.get("resident_tiles", {}) as Dictionary).duplicate(true)
	_lru_tick = maxi(0, int(data.get("lru_tick", 0)))
	_eviction_count = maxi(0, int(data.get("eviction_count", 0)))
	return OK


func _on_shutdown() -> void:
	_resident_tiles.clear()
