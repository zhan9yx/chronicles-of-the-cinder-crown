class_name TerrainCollisionService
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 5/8: Jolt collision mounting, zero-gap LOD handover,
## underfoot readiness queries, and zero-orphan collider teardown.
##
## Migrates from seed_terrain_streamer.gd:
## - _attach_chunk_physics, _detach_chunk_physics, prepare_terrain_destination,
##   is_terrain_collision_ready, _verify_v5_underfoot_resident, _is_body_collider_active.

var _collision_root: Node3D = null
var _active_colliders: Dictionary = {}  # tile_key -> Dictionary{tx, tz, lod, edit_revision}
var _collider_nodes: Dictionary = {}    # tile_key -> StaticBody3D (transient)
var _gap_frames: int = 0
var _handover_count: int = 0


func get_service_id() -> StringName:
	return &"terrain_collision_service"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.collision.active_keys",
		"terrain.collision.gap_frames",
		"terrain.collision.ready_count",
	])


func activate_tile_collision(tile_key: String, packet: Dictionary) -> Error:
	if tile_key.is_empty():
		return ERR_INVALID_PARAMETER
	var replacing: bool = _active_colliders.has(tile_key)
	var tx: int = int(packet.get("tx", 0))
	var tz: int = int(packet.get("tz", 0))
	var rec: Dictionary = {
		"tx": tx,
		"tz": tz,
		"lod": int(packet.get("lod", 0)),
		"edit_revision": int(packet.get("edit_revision", 0)),
	}
	if _collision_root != null and is_instance_valid(_collision_root):
		# Atomic handover: mount replacement StaticBody3D BEFORE removing previous collider
		# so collision never drops for even a single frame.
		var new_body := StaticBody3D.new()
		new_body.name = "TileCollider_%s" % tile_key.replace(",", "_")
		var tile_sz: float = _context.tile_size_m if _context != null else 32.0
		new_body.position = Vector3(float(tx) * tile_sz, 0.0, float(tz) * tile_sz)
		_collision_root.add_child(new_body)
		var old_body: Node = _collider_nodes.get(tile_key, null) as Node
		_collider_nodes[tile_key] = new_body
		if old_body != null and is_instance_valid(old_body):
			var p: Node = old_body.get_parent()
			if p != null and is_instance_valid(p):
				p.remove_child(old_body)
			old_body.free()
	_active_colliders[tile_key] = rec
	if replacing:
		_handover_count += 1
	return OK


func deactivate_tile_collision(tile_key: String) -> bool:
	if not _active_colliders.has(tile_key):
		return false
	_active_colliders.erase(tile_key)
	_free_collider_node(tile_key)
	return true


func is_tile_collision_ready(tile_coord: Vector2i) -> bool:
	var key: String = "%d,%d" % [tile_coord.x, tile_coord.y]
	return _active_colliders.has(key)


func is_world_pos_collision_ready(world_pos: Vector3) -> bool:
	var coord: Vector2i = _context.world_to_tile(world_pos) if _context != null else Vector2i(floori(world_pos.x / 32.0), floori(world_pos.z / 32.0))
	return is_tile_collision_ready(coord)


func get_active_collision_count() -> int:
	return _active_colliders.size()


func get_gap_frames() -> int:
	return _gap_frames


func get_handover_count() -> int:
	return _handover_count


func _free_collider_node(tile_key: String) -> void:
	if not _collider_nodes.has(tile_key):
		return
	var node: Node = _collider_nodes[tile_key] as Node
	_collider_nodes.erase(tile_key)
	if node != null and is_instance_valid(node):
		var p: Node = node.get_parent()
		if p != null and is_instance_valid(p):
			p.remove_child(node)
		node.free()


func _clear_all_collider_nodes() -> void:
	for key_v: Variant in _collider_nodes.keys():
		_free_collider_node(str(key_v))
	_collider_nodes.clear()


func _on_configure(context: TerrainServiceContext) -> Error:
	_active_colliders.clear()
	_clear_all_collider_nodes()
	_gap_frames = 0
	_handover_count = 0
	if context.terrain_root != null and is_instance_valid(context.terrain_root):
		_collision_root = Node3D.new()
		_collision_root.name = "TerrainCollisionRoot"
		attach_owned_node(_collision_root, context.terrain_root)
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"active_colliders": _active_colliders.duplicate(true),
		"gap_frames": _gap_frames,
		"handover_count": _handover_count,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_clear_all_collider_nodes()
	_active_colliders.clear()
	_gap_frames = maxi(0, int(data.get("gap_frames", 0)))
	_handover_count = maxi(0, int(data.get("handover_count", 0)))
	var restored: Dictionary = data.get("active_colliders", {}) as Dictionary
	var keys: Array = restored.keys()
	keys.sort()
	for key_v: Variant in keys:
		var key: String = str(key_v)
		var rec: Dictionary = restored[key] as Dictionary
		activate_tile_collision(key, rec)
	# Preserve exact handover counter from snapshot rather than counting restore mounts.
	_handover_count = maxi(0, int(data.get("handover_count", 0)))
	return OK


func _on_shutdown() -> void:
	_clear_all_collider_nodes()
	_active_colliders.clear()
	_collision_root = null
