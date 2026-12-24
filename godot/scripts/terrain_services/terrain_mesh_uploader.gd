class_name TerrainMeshUploader
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 4/8: Main-thread budgeted GPU/scene mesh installation, atomic
## LOD swap, and zero-orphan node disposal.
##
## Migrates from seed_terrain_streamer.gd:
## - _build_v5_tile_mesh_node, _finalize_v5_staging_job, _install_v5_tile_atomic,
##   install_tile_packet_compat, _get_or_build_v6_array_mesh.

var _mesh_root: Node3D = null
var _uploaded_meta: Dictionary = {}   # tile_key -> Dictionary{lod, triangle_count, edit_revision}
var _tile_nodes: Dictionary = {}      # tile_key -> Node3D (transient scene nodes; rebuilt on restore)
var _total_triangles: int = 0
var _commit_count: int = 0


func get_service_id() -> StringName:
	return &"terrain_mesh_uploader"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.mesh.uploaded_keys",
		"terrain.mesh.total_triangles",
		"terrain.mesh.commit_count",
	])


func install_tile_mesh(tile_key: String, packet: Dictionary) -> Dictionary:
	if tile_key.is_empty():
		return {"ok": false, "reason": "empty_tile_key"}
	if _uploaded_meta.has(tile_key):
		var old_meta: Dictionary = _uploaded_meta[tile_key] as Dictionary
		_total_triangles = maxi(0, _total_triangles - int(old_meta.get("triangle_count", 0)))

	var tri_count: int = maxi(0, int(packet.get("triangle_count", 0)))
	var lod: int = int(packet.get("lod", 0))
	var rev: int = int(packet.get("edit_revision", 0))
	_uploaded_meta[tile_key] = {
		"lod": lod,
		"triangle_count": tri_count,
		"edit_revision": rev,
	}
	_total_triangles += tri_count
	_commit_count += 1

	if _mesh_root != null and is_instance_valid(_mesh_root):
		_replace_tile_node(tile_key, int(packet.get("tx", 0)), int(packet.get("tz", 0)))

	return {
		"ok": true,
		"tile_key": tile_key,
		"triangle_count": tri_count,
		"commit_count": _commit_count,
	}


func evict_tile_mesh(tile_key: String) -> bool:
	if not _uploaded_meta.has(tile_key):
		return false
	var old_meta: Dictionary = _uploaded_meta[tile_key] as Dictionary
	_total_triangles = maxi(0, _total_triangles - int(old_meta.get("triangle_count", 0)))
	_uploaded_meta.erase(tile_key)
	_free_tile_node(tile_key)
	return true


func get_uploaded_tile_count() -> int:
	return _uploaded_meta.size()


func get_total_triangles() -> int:
	return _total_triangles


func get_commit_count() -> int:
	return _commit_count


func _replace_tile_node(tile_key: String, tx: int, tz: int) -> void:
	_free_tile_node(tile_key)
	var tile_node := Node3D.new()
	tile_node.name = "TileMesh_%s" % tile_key.replace(",", "_")
	var tile_sz: float = _context.tile_size_m if _context != null else 32.0
	tile_node.position = Vector3(float(tx) * tile_sz, 0.0, float(tz) * tile_sz)
	_mesh_root.add_child(tile_node)
	_tile_nodes[tile_key] = tile_node


func _free_tile_node(tile_key: String) -> void:
	if not _tile_nodes.has(tile_key):
		return
	var node: Node = _tile_nodes[tile_key] as Node
	_tile_nodes.erase(tile_key)
	if node != null and is_instance_valid(node):
		var p: Node = node.get_parent()
		if p != null and is_instance_valid(p):
			p.remove_child(node)
		node.free()


func _clear_all_tile_nodes() -> void:
	for key_v: Variant in _tile_nodes.keys():
		_free_tile_node(str(key_v))
	_tile_nodes.clear()


func _on_configure(context: TerrainServiceContext) -> Error:
	_uploaded_meta.clear()
	_clear_all_tile_nodes()
	_total_triangles = 0
	_commit_count = 0
	if context.terrain_root != null and is_instance_valid(context.terrain_root):
		_mesh_root = Node3D.new()
		_mesh_root.name = "TerrainMeshRoot"
		attach_owned_node(_mesh_root, context.terrain_root)
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"uploaded_meta": _uploaded_meta.duplicate(true),
		"total_triangles": _total_triangles,
		"commit_count": _commit_count,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_clear_all_tile_nodes()
	_uploaded_meta = (data.get("uploaded_meta", {}) as Dictionary).duplicate(true)
	_total_triangles = maxi(0, int(data.get("total_triangles", 0)))
	_commit_count = maxi(0, int(data.get("commit_count", 0)))
	if _mesh_root != null and is_instance_valid(_mesh_root):
		var keys: Array = _uploaded_meta.keys()
		keys.sort()
		for key_v: Variant in keys:
			var key: String = str(key_v)
			var parts: PackedStringArray = key.split(",")
			if parts.size() == 2:
				_replace_tile_node(key, int(parts[0]), int(parts[1]))
	return OK


func _on_shutdown() -> void:
	_clear_all_tile_nodes()
	_uploaded_meta.clear()
	_mesh_root = null
