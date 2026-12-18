class_name MegacityHlod
extends Node3D

## Megacity multi-tier HLOD manager.
## Switches registered building nodes between LOD0, LOD1, LOD2, and IMPOSTOR
## based on camera distance, auto-discovering LOD0/LOD1/LOD2/IMPOSTOR child
## subtrees inside exported GLB assets.

const TIER_LOD0: int = 0
const TIER_LOD1: int = 1
const TIER_LOD2: int = 2
const TIER_IMPOSTOR: int = 3

@export var lod0_max_distance: float = 48.0
@export var lod1_max_distance: float = 128.0
@export var lod2_max_distance: float = 320.0
@export var auto_update_active_camera: bool = true

var _entries: Array[Dictionary] = []
var _registered_ids: Dictionary = {}
var _last_stats: Dictionary = {
	"total": 0,
	"lod0": 0,
	"lod1": 0,
	"lod2": 0,
	"impostor": 0,
	"thresholds_m": [48.0, 128.0, 320.0],
}


func _process(_delta: float) -> void:
	if not auto_update_active_camera or _entries.is_empty():
		return
	var vp: Viewport = get_viewport()
	if vp == null:
		return
	var cam: Camera3D = vp.get_camera_3d()
	if cam != null:
		update_for_camera(cam.global_position)


func register_building(node: Node3D) -> void:
	if node == null or not is_instance_valid(node):
		return
	var inst_id: int = node.get_instance_id()
	if _registered_ids.has(inst_id):
		return

	var lod0_nodes: Array[Node3D] = []
	var lod1_nodes: Array[Node3D] = []
	var lod2_nodes: Array[Node3D] = []
	var impostor_nodes: Array[Node3D] = []
	_collect_lod_children(node, lod0_nodes, lod1_nodes, lod2_nodes, impostor_nodes)

	var has_explicit_lods: bool = (
		not lod0_nodes.is_empty()
		or not lod1_nodes.is_empty()
		or not lod2_nodes.is_empty()
		or not impostor_nodes.is_empty()
	)

	var entry: Dictionary = {
		"id": inst_id,
		"node": node,
		"lod0": lod0_nodes,
		"lod1": lod1_nodes,
		"lod2": lod2_nodes,
		"impostor": impostor_nodes,
		"has_explicit_lods": has_explicit_lods,
		"active_tier": TIER_LOD0,
	}
	_entries.append(entry)
	_registered_ids[inst_id] = true
	_apply_tier_to_entry(entry, TIER_LOD0)
	_recompute_stats()


func unregister_building(node: Node3D) -> void:
	if node == null:
		return
	var inst_id: int = node.get_instance_id()
	if not _registered_ids.has(inst_id):
		return
	_registered_ids.erase(inst_id)
	var kept: Array[Dictionary] = []
	for entry: Dictionary in _entries:
		if int(entry["id"]) != inst_id:
			kept.append(entry)
	_entries = kept
	_recompute_stats()


func clear_buildings() -> void:
	_entries.clear()
	_registered_ids.clear()
	_recompute_stats()


func update_for_camera(cam_pos: Vector3) -> void:
	var valid_entries: Array[Dictionary] = []
	var count_lod0: int = 0
	var count_lod1: int = 0
	var count_lod2: int = 0
	var count_impostor: int = 0

	for entry: Dictionary in _entries:
		var node_obj: Variant = entry["node"]
		if node_obj == null or not is_instance_valid(node_obj):
			_registered_ids.erase(int(entry["id"]))
			continue

		var bnode: Node3D = node_obj as Node3D
		if bnode == null:
			_registered_ids.erase(int(entry["id"]))
			continue

		var bpos: Vector3 = bnode.global_position if bnode.is_inside_tree() else bnode.position
		var dist: float = cam_pos.distance_to(bpos)
		var tier: int = _classify_distance(dist)

		if int(entry["active_tier"]) != tier:
			_apply_tier_to_entry(entry, tier)
			entry["active_tier"] = tier

		match tier:
			TIER_LOD0:
				count_lod0 += 1
			TIER_LOD1:
				count_lod1 += 1
			TIER_LOD2:
				count_lod2 += 1
			_:
				count_impostor += 1

		valid_entries.append(entry)

	_entries = valid_entries
	_last_stats = {
		"total": _entries.size(),
		"lod0": count_lod0,
		"lod1": count_lod1,
		"lod2": count_lod2,
		"impostor": count_impostor,
		"thresholds_m": [lod0_max_distance, lod1_max_distance, lod2_max_distance],
	}


func get_lod_stats() -> Dictionary:
	return _last_stats.duplicate(true)


func _classify_distance(distance_m: float) -> int:
	if distance_m < lod0_max_distance:
		return TIER_LOD0
	if distance_m < lod1_max_distance:
		return TIER_LOD1
	if distance_m < lod2_max_distance:
		return TIER_LOD2
	return TIER_IMPOSTOR


func _collect_lod_children(
	root_node: Node,
	lod0_nodes: Array[Node3D],
	lod1_nodes: Array[Node3D],
	lod2_nodes: Array[Node3D],
	impostor_nodes: Array[Node3D]
) -> void:
	for child: Node in root_node.get_children():
		var matched: bool = false
		if child is Node3D:
			var upper_name: String = child.name.to_upper()
			if upper_name == "LOD0" or upper_name.ends_with("_LOD0"):
				lod0_nodes.append(child as Node3D)
				matched = true
			elif upper_name == "LOD1" or upper_name.ends_with("_LOD1"):
				lod1_nodes.append(child as Node3D)
				matched = true
			elif upper_name == "LOD2" or upper_name.ends_with("_LOD2"):
				lod2_nodes.append(child as Node3D)
				matched = true
			elif upper_name == "IMPOSTOR" or upper_name.ends_with("_IMPOSTOR"):
				impostor_nodes.append(child as Node3D)
				matched = true
		if not matched:
			_collect_lod_children(child, lod0_nodes, lod1_nodes, lod2_nodes, impostor_nodes)


func _apply_tier_to_entry(entry: Dictionary, tier: int) -> void:
	var has_explicit: bool = bool(entry["has_explicit_lods"])
	var bnode: Node3D = entry["node"] as Node3D
	if bnode == null or not is_instance_valid(bnode):
		return

	if not has_explicit:
		bnode.visible = (tier != TIER_IMPOSTOR)
		return

	var lod0_list: Array[Node3D] = entry["lod0"] as Array[Node3D]
	var lod1_list: Array[Node3D] = entry["lod1"] as Array[Node3D]
	var lod2_list: Array[Node3D] = entry["lod2"] as Array[Node3D]
	var imp_list: Array[Node3D] = entry["impostor"] as Array[Node3D]

	var show_lod0: bool = false
	var show_lod1: bool = false
	var show_lod2: bool = false
	var show_imp: bool = false

	match tier:
		TIER_LOD0:
			if not lod0_list.is_empty():
				show_lod0 = true
			elif not lod1_list.is_empty():
				show_lod1 = true
			elif not lod2_list.is_empty():
				show_lod2 = true
		TIER_LOD1:
			if not lod1_list.is_empty():
				show_lod1 = true
			elif not lod0_list.is_empty():
				show_lod0 = true
			elif not lod2_list.is_empty():
				show_lod2 = true
		TIER_LOD2:
			if not lod2_list.is_empty():
				show_lod2 = true
			elif not lod1_list.is_empty():
				show_lod1 = true
			elif not lod0_list.is_empty():
				show_lod0 = true
		_:
			if not imp_list.is_empty():
				show_imp = true

	_set_nodes_visible(lod0_list, show_lod0)
	_set_nodes_visible(lod1_list, show_lod1)
	_set_nodes_visible(lod2_list, show_lod2)
	_set_nodes_visible(imp_list, show_imp)
	bnode.visible = show_lod0 or show_lod1 or show_lod2 or show_imp


func _set_nodes_visible(nodes: Array[Node3D], is_vis: bool) -> void:
	for n: Node3D in nodes:
		if n != null and is_instance_valid(n):
			n.visible = is_vis


func _recompute_stats() -> void:
	var count_lod0: int = 0
	var count_lod1: int = 0
	var count_lod2: int = 0
	var count_impostor: int = 0
	for entry: Dictionary in _entries:
		match int(entry["active_tier"]):
			TIER_LOD0:
				count_lod0 += 1
			TIER_LOD1:
				count_lod1 += 1
			TIER_LOD2:
				count_lod2 += 1
			_:
				count_impostor += 1
	_last_stats = {
		"total": _entries.size(),
		"lod0": count_lod0,
		"lod1": count_lod1,
		"lod2": count_lod2,
		"impostor": count_impostor,
		"thresholds_m": [lod0_max_distance, lod1_max_distance, lod2_max_distance],
	}
