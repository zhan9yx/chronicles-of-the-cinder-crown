class_name TileDemandPlanner
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 1/8: Pure deterministic tile demand, LOD ring assignment,
## and eviction hysteresis planner (zero Godot scene mutation).
##
## Migrates from seed_terrain_streamer.gd:
## - V5_QUALITY_CONFIGS, _get_v5_immediate_offsets, _compute_v5_target_lod,
##   _compute_v5_neighbor_lods, request_visual_focus ring ordering.

const QUALITY_PROFILES: Dictionary = {
	"Low": {"lod0_r": 1, "lod1_r": 2, "lod2_r": 2, "evict_pad": 1, "max_resident": 120},
	"Medium": {"lod0_r": 1, "lod1_r": 2, "lod2_r": 3, "evict_pad": 2, "max_resident": 190},
	"High": {"lod0_r": 1, "lod1_r": 2, "lod2_r": 3, "evict_pad": 2, "max_resident": 380},
	"Ultra": {"lod0_r": 2, "lod1_r": 2, "lod2_r": 4, "evict_pad": 2, "max_resident": 520},
}

var _focus_tile: Vector2i = Vector2i.ZERO
var _quality_tier: String = "High"
var _edit_revision: int = 0
var _desired_tiles: Array[Dictionary] = []
var _evict_radius_tiles: int = 5
var _ring_cache: Dictionary = {}


func get_service_id() -> StringName:
	return &"tile_demand_planner"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.demand.focus_tile",
		"terrain.demand.quality_tier",
		"terrain.demand.edit_revision",
		"terrain.demand.desired_tiles",
	])


func get_quality_profile(tier: String) -> Dictionary:
	return (QUALITY_PROFILES.get(tier, QUALITY_PROFILES["High"]) as Dictionary).duplicate(true)


func compute_ring_offsets(radius: int) -> Array[Vector3i]:
	var r: int = maxi(0, radius)
	if not _ring_cache.has(r):
		var offsets: Array[Vector3i] = []
		var r_sq: int = r * r
		for dz: int in range(-r, r + 1):
			for dx: int in range(-r, r + 1):
				var d2: int = dx * dx + dz * dz
				if d2 <= r_sq:
					offsets.append(Vector3i(dx, dz, d2))
		offsets.sort_custom(func(a: Vector3i, b: Vector3i) -> bool:
			if a.z != b.z:
				return a.z < b.z
			if a.x != b.x:
				return a.x < b.x
			return a.y < b.y
		)
		_ring_cache[r] = offsets
	return _ring_cache[r]


func plan_demand(focus_pos: Vector3, quality_tier: String, edit_revision: int) -> Dictionary:
	var tier: String = quality_tier if QUALITY_PROFILES.has(quality_tier) else "High"
	var profile: Dictionary = QUALITY_PROFILES[tier] as Dictionary
	var focus_tile: Vector2i = _context.world_to_tile(focus_pos) if _context != null else Vector2i(floori(focus_pos.x / 32.0), floori(focus_pos.z / 32.0))
	var lod0_r: int = int(profile["lod0_r"])
	var lod1_r: int = int(profile["lod1_r"])
	var outer_r: int = int(profile["lod2_r"])
	var evict_pad: int = int(profile["evict_pad"])

	_focus_tile = focus_tile
	_quality_tier = tier
	_edit_revision = edit_revision
	_evict_radius_tiles = outer_r + evict_pad
	_desired_tiles.clear()

	var lod0_sq: int = lod0_r * lod0_r
	var lod1_sq: int = lod1_r * lod1_r
	var offsets: Array[Vector3i] = compute_ring_offsets(outer_r)
	for off: Vector3i in offsets:
		var tx: int = focus_tile.x + off.x
		var tz: int = focus_tile.y + off.y
		var d2: int = off.z
		var lod: int = 0 if d2 <= lod0_sq else (1 if d2 <= lod1_sq else 2)
		var needs_collision: bool = d2 <= lod1_sq
		_desired_tiles.append({
			"key": "%d,%d" % [tx, tz],
			"tx": tx,
			"tz": tz,
			"lod": lod,
			"dist_sq": d2,
			"needs_collision": needs_collision,
			"edit_revision": edit_revision,
		})

	return {
		"focus_tile": _focus_tile,
		"quality_tier": _quality_tier,
		"edit_revision": _edit_revision,
		"evict_radius_tiles": _evict_radius_tiles,
		"max_resident_tiles": int(profile["max_resident"]),
		"desired_tiles": _desired_tiles.duplicate(true),
	}


func get_focus_tile() -> Vector2i:
	return _focus_tile


func get_desired_tiles() -> Array[Dictionary]:
	return _desired_tiles.duplicate(true)


func get_evict_radius_tiles() -> int:
	return _evict_radius_tiles


func _on_configure(context: TerrainServiceContext) -> Error:
	_focus_tile = Vector2i.ZERO
	_quality_tier = context.quality_tier if QUALITY_PROFILES.has(context.quality_tier) else "High"
	_edit_revision = 0
	_desired_tiles.clear()
	_evict_radius_tiles = int((QUALITY_PROFILES[_quality_tier] as Dictionary)["lod2_r"]) + int((QUALITY_PROFILES[_quality_tier] as Dictionary)["evict_pad"])
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"focus_tile": [_focus_tile.x, _focus_tile.y],
		"quality_tier": _quality_tier,
		"edit_revision": _edit_revision,
		"evict_radius_tiles": _evict_radius_tiles,
		"desired_tiles": _desired_tiles.duplicate(true),
	}


func _on_restore_state(data: Dictionary) -> Error:
	var ft: Array = data.get("focus_tile", [0, 0]) as Array
	if ft.size() != 2:
		return ERR_INVALID_DATA
	_focus_tile = Vector2i(int(ft[0]), int(ft[1]))
	_quality_tier = str(data.get("quality_tier", "High"))
	_edit_revision = int(data.get("edit_revision", 0))
	_evict_radius_tiles = maxi(1, int(data.get("evict_radius_tiles", 5)))
	_desired_tiles.clear()
	for entry_v: Variant in (data.get("desired_tiles", []) as Array):
		if entry_v is Dictionary:
			_desired_tiles.append((entry_v as Dictionary).duplicate(true))
	return OK


func _on_shutdown() -> void:
	_desired_tiles.clear()
	_ring_cache.clear()
