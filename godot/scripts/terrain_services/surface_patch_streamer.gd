class_name SurfacePatchStreamer
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 6/8: Typed adapter wrapping `res://scripts/seed_surface_patch_streamer.gd`
## (8m live micro-relief surface patch overlay around the player).
##
## Works both when bound to a live `seed_surface_patch_streamer.gd` Node3D and
## in pure headless contract mode when native GDExtension workers are absent.

const PATCH_M: float = 8.0

var _legacy_streamer: Node = null
var _focus_tile: Vector2i = Vector2i.ZERO
var _quality_tier: String = "High"
var _stamp_count: int = 0
var _update_count: int = 0


func get_service_id() -> StringName:
	return &"surface_patch_streamer"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.surface_patch.focus_tile",
		"terrain.surface_patch.quality_tier",
		"terrain.surface_patch.stamp_count",
	])


func bind_legacy_streamer(streamer_node: Node) -> Error:
	if streamer_node == null or not is_instance_valid(streamer_node):
		return ERR_INVALID_PARAMETER
	_legacy_streamer = streamer_node
	return OK


func has_legacy_streamer() -> bool:
	return _legacy_streamer != null and is_instance_valid(_legacy_streamer)


func set_stamps(placements: Array) -> bool:
	_stamp_count = placements.size()
	if has_legacy_streamer() and _legacy_streamer.has_method("set_stamps"):
		return bool(_legacy_streamer.call("set_stamps", placements))
	return true


func update_focus(focus_pos: Vector3, quality_tier: String) -> void:
	if not focus_pos.is_finite():
		return
	_focus_tile = Vector2i(floori(focus_pos.x / PATCH_M), floori(focus_pos.z / PATCH_M))
	_quality_tier = quality_tier if not quality_tier.strip_edges().is_empty() else _quality_tier
	_update_count += 1
	if has_legacy_streamer() and _legacy_streamer.has_method("update_focus"):
		_legacy_streamer.call("update_focus", focus_pos, _quality_tier)


func get_patch_at(world_pos: Vector3) -> Dictionary:
	if has_legacy_streamer() and _legacy_streamer.has_method("get_patch_at"):
		return _legacy_streamer.call("get_patch_at", world_pos) as Dictionary
	var tile: Vector2i = Vector2i(floori(world_pos.x / PATCH_M), floori(world_pos.z / PATCH_M))
	return {
		"ok": tile == _focus_tile and _update_count > 0,
		"tile": [tile.x, tile.y],
		"quality_tier": _quality_tier,
	}


func get_adapter_stats() -> Dictionary:
	if has_legacy_streamer() and _legacy_streamer.has_method("get_stats"):
		return _legacy_streamer.call("get_stats") as Dictionary
	return {
		"bound": false,
		"focus_tile": [_focus_tile.x, _focus_tile.y],
		"quality_tier": _quality_tier,
		"stamp_count": _stamp_count,
		"update_count": _update_count,
	}


func _on_configure(context: TerrainServiceContext) -> Error:
	_focus_tile = Vector2i.ZERO
	_quality_tier = context.quality_tier
	_stamp_count = 0
	_update_count = 0
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"focus_tile": [_focus_tile.x, _focus_tile.y],
		"quality_tier": _quality_tier,
		"stamp_count": _stamp_count,
		"update_count": _update_count,
	}


func _on_restore_state(data: Dictionary) -> Error:
	var ft: Array = data.get("focus_tile", [0, 0]) as Array
	if ft.size() != 2:
		return ERR_INVALID_DATA
	_focus_tile = Vector2i(int(ft[0]), int(ft[1]))
	_quality_tier = str(data.get("quality_tier", "High"))
	_stamp_count = maxi(0, int(data.get("stamp_count", 0)))
	_update_count = maxi(0, int(data.get("update_count", 0)))
	return OK


func _on_shutdown() -> void:
	_legacy_streamer = null
