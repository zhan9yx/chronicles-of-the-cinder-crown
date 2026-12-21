class_name MegacityHlod
extends Node3D

## Megacity HLOD ring selector with bidirectional hysteresis, prewarm,
## double-buffered residency swap, occlusion culling, and entity-driven
## physics activation (Blueprint section 3.5 Seat 409A).
##
## Iron rules:
## - Ring thresholds start at 60 / 180 / 600 / 2500 m.
## - Double-buffered swap commits pending_ring -> active_ring ONLY when residency ready == true.
## - Physics activation is driven strictly by real entity proximity (player / NPC / vehicle),
##   NEVER by camera zoom or FOV narrowing.

const RING_DISTANCES_M: Array[float] = [60.0, 180.0, 600.0, 2500.0]
const RING_ERROR_THRESHOLDS_PX: Array[float] = [1.5, 4.0, 10.0, 24.0]
const RING_NAMES: Array[String] = [
	"hero_lod0",
	"mid_lod1",
	"district_hlod",
	"skyline_proxy",
	"horizon",
]

const HYSTERESIS_RATIO: float = 0.10
const PREWARM_LEAD_RATIO: float = 0.18
const DEFAULT_PHYSICS_RADIUS_M: float = 75.0
const MAX_RING_INDEX: int = 4

# M1 backwards-compatible per-building HLOD tier constants & state
const TIER_LOD0: int = 0
const TIER_LOD1: int = 1
const TIER_LOD2: int = 2
const TIER_IMPOSTOR: int = 3

@export var lod0_max_distance: float = 48.0
@export var lod1_max_distance: float = 128.0
@export var lod2_max_distance: float = 320.0
@export var monumental_lod2_max_distance: float = 0.0
@export var auto_update_active_camera: bool = true

var _cell_states: Dictionary = {}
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


func reset_cell_state(cell_id: String = "") -> void:
	if cell_id.is_empty():
		_cell_states.clear()
	else:
		_cell_states.erase(cell_id)


func get_cell_state(cell_id: String) -> Dictionary:
	if not _cell_states.has(cell_id):
		return {}
	return (_cell_states[cell_id] as Dictionary).duplicate(true)


func _ring_from_distance(distance: float) -> int:
	var d: float = maxf(0.0, distance)
	for i: int in range(RING_DISTANCES_M.size()):
		if d <= RING_DISTANCES_M[i]:
			return i
	return MAX_RING_INDEX


func _ring_from_projected_error(projected_error: float) -> int:
	var err: float = maxf(0.0, projected_error)
	if err >= RING_ERROR_THRESHOLDS_PX[3]:
		return 0
	if err >= RING_ERROR_THRESHOLDS_PX[2]:
		return 1
	if err >= RING_ERROR_THRESHOLDS_PX[1]:
		return 2
	if err >= RING_ERROR_THRESHOLDS_PX[0]:
		return 3
	return MAX_RING_INDEX


func _apply_hysteresis(current_ring: int, distance: float, projected_error: float) -> Dictionary:
	var clamped_current: int = clampi(current_ring, 0, MAX_RING_INDEX)
	var dist_ring: int = _ring_from_distance(distance)
	var err_ring: int = _ring_from_projected_error(projected_error)
	var raw_target: int = mini(dist_ring, err_ring)
	var held: bool = false
	var target: int = raw_target

	if raw_target > clamped_current:
		# Demoting to a coarser ring requires clearing the upper hysteresis band (+10%).
		var upper_bound_idx: int = mini(clamped_current, RING_DISTANCES_M.size() - 1)
		var demote_dist: float = RING_DISTANCES_M[upper_bound_idx] * (1.0 + HYSTERESIS_RATIO)
		var demote_err: float = RING_ERROR_THRESHOLDS_PX[upper_bound_idx] * (1.0 - HYSTERESIS_RATIO)
		if distance <= demote_dist or projected_error >= demote_err:
			target = clamped_current
			held = true
	elif raw_target < clamped_current:
		# Promoting to a finer ring requires clearing the lower hysteresis band (-10%).
		var lower_bound_idx: int = maxi(0, clamped_current - 1)
		var promote_dist: float = RING_DISTANCES_M[lower_bound_idx] * (1.0 - HYSTERESIS_RATIO)
		var promote_err: float = RING_ERROR_THRESHOLDS_PX[lower_bound_idx] * (1.0 + HYSTERESIS_RATIO)
		if distance >= promote_dist and projected_error <= promote_err:
			target = clamped_current
			held = true

	return {
		"raw_target": raw_target,
		"desired_ring": target,
		"hysteresis_held": held,
	}


func _compute_prewarm_ring(active_ring: int, desired_ring: int, distance: float) -> int:
	if desired_ring != active_ring:
		return desired_ring
	# Check proximity to finer ring boundary (approaching).
	if active_ring > 0:
		var inner_boundary: float = RING_DISTANCES_M[active_ring - 1]
		if distance <= inner_boundary * (1.0 + PREWARM_LEAD_RATIO):
			return active_ring - 1
	# Check proximity to coarser ring boundary (receding).
	if active_ring < MAX_RING_INDEX:
		var outer_boundary: float = RING_DISTANCES_M[active_ring]
		if distance >= outer_boundary * (1.0 - PREWARM_LEAD_RATIO):
			return active_ring + 1
	return active_ring


func _is_ring_ready(residency: Dictionary, ring_idx: int) -> bool:
	if residency.has("ready_rings") and residency["ready_rings"] is Array:
		var rr: Array = residency["ready_rings"]
		if rr.has(ring_idx):
			return true
	if residency.has("ready"):
		return bool(residency["ready"])
	return false


func choose_ring(projected_error: float, distance: float, residency: Dictionary) -> Dictionary:
	var safe_res: Dictionary = residency if residency is Dictionary else {}
	var cell_id: String = str(safe_res.get("cell_id", "default"))
	var occluded: bool = bool(safe_res.get("occluded", false))
	var d: float = maxf(0.0, distance)
	var err: float = maxf(0.0, projected_error)

	var has_prev: bool = _cell_states.has(cell_id) or safe_res.has("current_ring")
	var active_ring: int = 0
	var last_committed_ring: int = -1
	if safe_res.has("current_ring"):
		active_ring = clampi(int(safe_res["current_ring"]), 0, MAX_RING_INDEX)
		last_committed_ring = active_ring
	elif _cell_states.has(cell_id):
		var prev: Dictionary = _cell_states[cell_id]
		active_ring = clampi(int(prev.get("active_ring", 0)), 0, MAX_RING_INDEX)
		last_committed_ring = int(prev.get("last_committed_ring", active_ring))
	else:
		active_ring = mini(_ring_from_distance(d), _ring_from_projected_error(err))
		last_committed_ring = active_ring

	var hyst: Dictionary = _apply_hysteresis(active_ring, d, err)
	var desired_ring: int = int(hyst["desired_ring"])
	var hysteresis_held: bool = bool(hyst["hysteresis_held"])
	if not has_prev:
		desired_ring = active_ring
		hysteresis_held = false

	var target_ready: bool = _is_ring_ready(safe_res, desired_ring)
	var swapped: bool = false
	var pending_ring: int = active_ring
	var stale_flash: bool = false

	if desired_ring != active_ring:
		if target_ready:
			# Double-buffered atomic commit: only switch once residency reports ready.
			last_committed_ring = active_ring
			active_ring = desired_ring
			pending_ring = desired_ring
			swapped = true
		else:
			# Hold active_ring until pending_ring residency completes upload.
			pending_ring = desired_ring
			swapped = false
	else:
		pending_ring = active_ring

	var prewarm_ring: int = _compute_prewarm_ring(active_ring, desired_ring, d)
	var visible: bool = not occluded

	var state: Dictionary = {
		"cell_id": cell_id,
		"active_ring": active_ring,
		"active_ring_name": RING_NAMES[active_ring],
		"desired_ring": desired_ring,
		"pending_ring": pending_ring,
		"prewarm_ring": prewarm_ring,
		"last_committed_ring": last_committed_ring,
		"swapped": swapped,
		"ready": target_ready,
		"occluded": occluded,
		"visible": visible,
		"hysteresis_held": hysteresis_held,
		"ghost_count": 0,
		"stale_flash": stale_flash,
		"projected_error": err,
		"distance": d,
	}
	_cell_states[cell_id] = state.duplicate(true)
	return state


func should_activate_physics(
	cell_pos: Vector3,
	entity_positions: Array,
	_camera_fov: float = 70.0,
	activation_radius_m: float = DEFAULT_PHYSICS_RADIUS_M
) -> Dictionary:
	# Physics activation is strictly driven by real player/NPC/vehicle proximity.
	# Camera FOV / zoom is intentionally ignored so telephoto zooming never wakes distant physics.
	var radius: float = maxf(0.0, activation_radius_m)
	var min_dist: float = INF
	var trigger_idx: int = -1

	for i: int in range(entity_positions.size()):
		var raw_pos = entity_positions[i]
		var pos: Vector3 = Vector3.ZERO
		if raw_pos is Vector3:
			pos = raw_pos
		elif raw_pos is Dictionary:
			pos = Vector3(
				float(raw_pos.get("x", 0.0)),
				float(raw_pos.get("y", 0.0)),
				float(raw_pos.get("z", 0.0))
			)
		else:
			continue
		var dist: float = cell_pos.distance_to(pos)
		if dist < min_dist:
			min_dist = dist
			trigger_idx = i

	var active: bool = trigger_idx >= 0 and min_dist <= radius
	return {
		"active": active,
		"min_entity_distance_m": min_dist if trigger_idx >= 0 else -1.0,
		"activation_radius_m": radius,
		"camera_fov_ignored": true,
		"triggering_entity_index": trigger_idx if active else -1,
	}


# --- M1 backwards-compatible building node HLOD API ---

func _process(_delta: float) -> void:
	if not auto_update_active_camera or _entries.is_empty():
		return
	var vp: Viewport = get_viewport()
	if vp == null:
		return
	var cam: Camera3D = vp.get_camera_3d()
	if cam != null:
		update_for_camera(cam.global_position)


func register_building(node: Node3D, is_monumental: bool = false) -> void:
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
	var monumental_flag: bool = is_monumental or bool(node.get_meta("hlod_monumental", false))

	var entry: Dictionary = {
		"id": inst_id,
		"node": node,
		"lod0": lod0_nodes,
		"lod1": lod1_nodes,
		"lod2": lod2_nodes,
		"impostor": impostor_nodes,
		"has_explicit_lods": has_explicit_lods,
		"is_monumental": monumental_flag,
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
		var effective_lod2_max: float = lod2_max_distance
		if bool(entry.get("is_monumental", false)) and monumental_lod2_max_distance > effective_lod2_max:
			effective_lod2_max = monumental_lod2_max_distance
		var tier: int = _classify_distance_with_limit(dist, effective_lod2_max)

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
	return _classify_distance_with_limit(distance_m, lod2_max_distance)


func _classify_distance_with_limit(distance_m: float, effective_lod2_max: float) -> int:
	if distance_m < lod0_max_distance:
		return TIER_LOD0
	if distance_m < lod1_max_distance:
		return TIER_LOD1
	if distance_m < effective_lod2_max:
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
			var n3: Node3D = child as Node3D
			var upper_name: String = n3.name.to_upper()
			var ex_lod: int = -1
			if n3.has_meta("extras"):
				var ex_raw: Variant = n3.get_meta("extras")
				if ex_raw is Dictionary and (ex_raw as Dictionary).has("lodIndex"):
					ex_lod = int((ex_raw as Dictionary)["lodIndex"])
			if ex_lod == 0 or upper_name == "LOD0" or upper_name == "LOD_0" or upper_name.ends_with("_LOD0") or upper_name.ends_with("-LOD0"):
				lod0_nodes.append(n3)
				matched = true
			elif ex_lod == 1 or upper_name == "LOD1" or upper_name == "LOD_1" or upper_name.ends_with("_LOD1") or upper_name.ends_with("-LOD1"):
				lod1_nodes.append(n3)
				matched = true
			elif ex_lod == 2 or upper_name == "LOD2" or upper_name == "LOD_2" or upper_name.ends_with("_LOD2") or upper_name.ends_with("-LOD2"):
				lod2_nodes.append(n3)
				matched = true
			elif upper_name == "IMPOSTOR" or upper_name.ends_with("_IMPOSTOR"):
				impostor_nodes.append(n3)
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
