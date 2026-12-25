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

# v0.5.0 Citadel Spire & Skyline Silhouette Protection (WP-050-S)
const SKYLINE_PROTECTED_LANDMARK_IDS: Array[String] = [
	"L17",
	"L18",
	"L19",
	"L20",
]
const SKYLINE_PART_KEYWORDS: Array[String] = [
	"spire",
	"belfry",
	"bell_tower",
	"observatory",
	"crown",
	"pinnacle",
	"finial",
	"crest",
	"turret",
	"dome",
	"lantern_crown",
	"roof_spire",
	"outer_keep",
]
const SKYLINE_PROTECTED_HORIZON_MIN_M: float = 2600.0

# M1 backwards-compatible per-building HLOD tier constants & state
const TIER_LOD0: int = 0
const TIER_LOD1: int = 1
const TIER_LOD2: int = 2
const TIER_IMPOSTOR: int = 3

@export var lod0_max_distance: float = 48.0
@export var lod1_max_distance: float = 128.0
@export var lod2_max_distance: float = 320.0
@export var monumental_lod2_max_distance: float = 0.0
@export var skyline_protected_max_distance: float = SKYLINE_PROTECTED_HORIZON_MIN_M
@export var auto_update_active_camera: bool = true
@export var camera_move_threshold_m: float = 0.75
@export var camera_rot_threshold_deg: float = 2.0

var _cell_states: Dictionary = {}
const READY_CELL: Dictionary = {"ready": true}
var _entries: Array[Dictionary] = []
var _registered_ids: Dictionary = {}
var _entry_index_by_id: Dictionary = {}
var _stats_dirty: bool = false
var _entries_dirty_for_camera: bool = true
var _has_last_camera_pose: bool = false
var _last_camera_pos: Vector3 = Vector3.ZERO
var _last_camera_forward: Vector3 = Vector3.FORWARD
var _last_threshold_sig: Vector3 = Vector3(48.0, 128.0, 320.0)
var _last_stats: Dictionary = {
	"total": 0,
	"lod0": 0,
	"lod1": 0,
	"lod2": 0,
	"impostor": 0,
	"skyline_protected_total": 0,
	"skyline_protected_visible": 0,
	"thresholds_m": [48.0, 128.0, 320.0],
}


static func extract_landmark_id(node: Node) -> String:
	if node == null:
		return ""
	if node.has_meta("landmark_id"):
		var raw_id: String = str(node.get_meta("landmark_id", "")).strip_edges().to_upper()
		if not raw_id.is_empty():
			return raw_id
	var nname: String = str(node.name).strip_edges().to_upper()
	if nname.length() >= 3 and nname[0] == "L":
		var d1: int = nname.unicode_at(1)
		var d2: int = nname.unicode_at(2)
		if d1 >= 48 and d1 <= 57 and d2 >= 48 and d2 <= 57:
			if nname.length() == 3 or nname[3] == "_" or nname[3] == "-":
				return nname.substr(0, 3)
	return ""


static func is_skyline_protected_landmark(node: Node) -> bool:
	if node == null:
		return false
	if bool(node.get_meta("skyline_silhouette_protected", false)) or bool(node.get_meta("citadel_spire_protected", false)):
		return true
	var lid: String = extract_landmark_id(node)
	if SKYLINE_PROTECTED_LANDMARK_IDS.has(lid):
		return true
	var low_name: String = str(node.name).to_lower()
	for kw: String in ["twin_bell", "bell_spire", "observatory_spire", "crown_tower", "citadel_keep", "outer_keep", "acropolis_plaza", "citadel_crown", "spire_tower"]:
		if low_name.contains(kw):
			return true
	if str(node.get_meta("district_zone", "")) == "Zone F" and bool(node.get_meta("hlod_monumental", false)):
		return true
	return false


static func is_skyline_critical_mesh(mi: MeshInstance3D, parent_protected: bool = false, parent_top_y: float = 0.0) -> bool:
	if mi == null or mi.mesh == null:
		return false
	if bool(mi.get_meta("skyline_silhouette_protected", false)) or bool(mi.get_meta("citadel_spire_protected", false)):
		return true
	var lname: String = str(mi.name).to_lower()
	for kw: String in SKYLINE_PART_KEYWORDS:
		if lname.contains(kw):
			return true
	if parent_protected:
		var aabb: AABB = mi.mesh.get_aabb()
		var sz: Vector3 = aabb.size
		var horiz_max: float = maxf(sz.x, sz.z)
		# Protect slender vertical spires, belfries, crown finials, and uppermost keep crests
		# without disabling small-prop/interior-trim culling on lower wall/courtyard clutter.
		if sz.y >= 3.5 and sz.y >= horiz_max * 1.10:
			return true
		var local_top_y: float = mi.position.y + aabb.end.y
		if parent_top_y > 8.0 and local_top_y >= parent_top_y * 0.80 and sz.y >= 2.5:
			return true
	return false


static func tag_skyline_protected_node(node: Node3D, landmark_id: String = "") -> int:
	if node == null or not is_instance_valid(node):
		return 0
	var resolved_id: String = landmark_id.strip_edges().to_upper()
	if resolved_id.is_empty():
		resolved_id = extract_landmark_id(node)
	node.set_meta("skyline_silhouette_protected", true)
	node.set_meta("citadel_spire_protected", true)
	node.set_meta("hlod_monumental", true)
	if not resolved_id.is_empty() and not node.has_meta("landmark_id"):
		node.set_meta("landmark_id", resolved_id)

	var meshes: Array[MeshInstance3D] = []
	var top_y: float = -INF
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null:
				meshes.append(mi)
				var aabb_top: float = mi.position.y + mi.mesh.get_aabb().end.y
				if aabb_top > top_y:
					top_y = aabb_top
		for ch: Node in cur.get_children():
			stack.append(ch)

	if top_y < 0.0:
		top_y = 0.0
	var tagged: int = 0
	for mi: MeshInstance3D in meshes:
		if is_skyline_critical_mesh(mi, true, top_y):
			mi.set_meta("skyline_silhouette_protected", true)
			mi.set_meta("citadel_spire_protected", true)
			tagged += 1
	return tagged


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


func _apply_hysteresis(current_ring: int, raw_target: int, distance: float, projected_error: float) -> int:
	if raw_target > current_ring:
		# Demoting to a coarser ring requires clearing the upper hysteresis band (+10%).
		var upper_bound_idx: int = mini(current_ring, RING_DISTANCES_M.size() - 1)
		var demote_dist: float = RING_DISTANCES_M[upper_bound_idx] * (1.0 + HYSTERESIS_RATIO)
		var demote_err: float = RING_ERROR_THRESHOLDS_PX[upper_bound_idx] * (1.0 - HYSTERESIS_RATIO)
		if distance <= demote_dist or projected_error >= demote_err:
			return current_ring
	elif raw_target < current_ring:
		# Promoting to a finer ring requires clearing the lower hysteresis band (-10%).
		var lower_bound_idx: int = maxi(0, current_ring - 1)
		var promote_dist: float = RING_DISTANCES_M[lower_bound_idx] * (1.0 - HYSTERESIS_RATIO)
		var promote_err: float = RING_ERROR_THRESHOLDS_PX[lower_bound_idx] * (1.0 + HYSTERESIS_RATIO)
		if distance >= promote_dist and projected_error <= promote_err:
			return current_ring
	return raw_target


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
	var cell_id: String = str(residency.get("cell_id", "default"))
	return _update_ring_state(projected_error, distance, cell_id, residency).duplicate()


func update_ready_ring(projected_error: float, distance: float, cell_id: String) -> int:
	return int(_update_ring_state(projected_error, distance, cell_id, READY_CELL)["active_ring"])


func _update_ring_state(projected_error: float, distance: float, cell_id: String, residency: Dictionary) -> Dictionary:
	var skyline_protected: bool = bool(residency.get("skyline_protected", false))
	var occluded: bool = false if skyline_protected else bool(residency.get("occluded", false))
	var d: float = maxf(0.0, distance)
	var err: float = maxf(0.0, projected_error)

	var state: Dictionary = _cell_states[cell_id] if _cell_states.has(cell_id) else {}
	var has_prev: bool = not state.is_empty() or residency.has("current_ring")
	var raw_target: int = mini(_ring_from_distance(d), _ring_from_projected_error(err))
	var active_ring: int = 0
	var last_committed_ring: int = -1
	if residency.has("current_ring"):
		active_ring = clampi(int(residency["current_ring"]), 0, MAX_RING_INDEX)
		last_committed_ring = active_ring
	elif has_prev:
		active_ring = int(state["active_ring"])
		last_committed_ring = int(state["last_committed_ring"])
	else:
		active_ring = raw_target
		last_committed_ring = active_ring

	var desired_ring: int = _apply_hysteresis(active_ring, raw_target, d, err)
	var hysteresis_held: bool = desired_ring != raw_target
	if skyline_protected:
		active_ring = mini(active_ring, 3)
		desired_ring = mini(desired_ring, 3)

	var target_ready: bool = _is_ring_ready(residency, desired_ring)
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

	state["cell_id"] = cell_id
	state["active_ring"] = active_ring
	state["active_ring_name"] = RING_NAMES[active_ring]
	state["desired_ring"] = desired_ring
	state["pending_ring"] = pending_ring
	state["prewarm_ring"] = prewarm_ring
	state["last_committed_ring"] = last_committed_ring
	state["swapped"] = swapped
	state["ready"] = target_ready
	state["occluded"] = occluded
	state["visible"] = visible
	state["hysteresis_held"] = hysteresis_held
	state["ghost_count"] = 0
	state["stale_flash"] = stale_flash
	state["projected_error"] = err
	state["distance"] = d
	_cell_states[cell_id] = state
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
	var radius_sq: float = radius * radius
	var min_dist_sq: float = INF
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
		var dist_sq: float = cell_pos.distance_squared_to(pos)
		if dist_sq < min_dist_sq:
			min_dist_sq = dist_sq
			trigger_idx = i

	var active: bool = trigger_idx >= 0 and min_dist_sq <= radius_sq
	return {
		"active": active,
		"min_entity_distance_m": sqrt(min_dist_sq) if trigger_idx >= 0 else -1.0,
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
	if cam == null:
		return
	var cam_pos: Vector3 = cam.global_position
	var cam_fwd: Vector3 = (-cam.global_transform.basis.z).normalized()
	var threshold_sig := Vector3(lod0_max_distance, lod1_max_distance, lod2_max_distance)
	if not _entries_dirty_for_camera and _has_last_camera_pose and threshold_sig == _last_threshold_sig:
		var move_thresh_sq: float = camera_move_threshold_m * camera_move_threshold_m
		var moved: bool = cam_pos.distance_squared_to(_last_camera_pos) >= move_thresh_sq
		var cos_thresh: float = cos(deg_to_rad(clampf(camera_rot_threshold_deg, 0.0, 180.0)))
		var rotated: bool = cam_fwd.dot(_last_camera_forward) <= cos_thresh
		if not moved and not rotated:
			return
	_last_camera_forward = cam_fwd
	update_for_camera(cam_pos, true)


func register_building(node: Node3D, is_monumental: bool = false, is_skyline_protected: bool = false) -> void:
	if node == null or not is_instance_valid(node):
		return
	var inst_id: int = node.get_instance_id()
	if _registered_ids.has(inst_id):
		if is_skyline_protected or is_skyline_protected_landmark(node):
			protect_skyline_landmark(node)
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
	var skyline_flag: bool = is_skyline_protected or is_skyline_protected_landmark(node)
	var landmark_id: String = extract_landmark_id(node)
	if skyline_flag:
		tag_skyline_protected_node(node, landmark_id)
	var monumental_flag: bool = is_monumental or skyline_flag or bool(node.get_meta("hlod_monumental", false))

	var entry: Dictionary = {
		"id": inst_id,
		"node": node,
		"lod0": lod0_nodes,
		"lod1": lod1_nodes,
		"lod2": lod2_nodes,
		"impostor": impostor_nodes,
		"has_explicit_lods": has_explicit_lods,
		"is_monumental": monumental_flag,
		"is_skyline_protected": skyline_flag,
		"landmark_id": landmark_id,
		"active_tier": TIER_LOD0,
	}
	var new_idx: int = _entries.size()
	_entries.append(entry)
	_registered_ids[inst_id] = true
	_entry_index_by_id[inst_id] = new_idx
	_apply_tier_to_entry(entry, TIER_LOD0)
	_stats_dirty = true
	_entries_dirty_for_camera = true


func protect_skyline_landmark(node: Node3D, landmark_id: String = "") -> bool:
	if node == null or not is_instance_valid(node):
		return false
	tag_skyline_protected_node(node, landmark_id)
	var inst_id: int = node.get_instance_id()
	var idx: int = int(_entry_index_by_id.get(inst_id, -1))
	if idx >= 0 and idx < _entries.size():
		var entry: Dictionary = _entries[idx]
		entry["is_monumental"] = true
		entry["is_skyline_protected"] = true
		var lid: String = landmark_id.strip_edges().to_upper()
		if not lid.is_empty():
			entry["landmark_id"] = lid
		_stats_dirty = true
		_entries_dirty_for_camera = true
		return true
	return false


func get_skyline_protected_status() -> Dictionary:
	var total: int = 0
	var visible_cnt: int = 0
	var items: Array[Dictionary] = []
	for entry: Dictionary in _entries:
		if not bool(entry.get("is_skyline_protected", false)):
			continue
		var node_obj: Variant = entry.get("node", null)
		if node_obj == null or not is_instance_valid(node_obj):
			continue
		var bnode: Node3D = node_obj as Node3D
		total += 1
		if bnode.visible:
			visible_cnt += 1
		items.append({
			"name": str(bnode.name),
			"landmark_id": str(entry.get("landmark_id", "")),
			"visible": bnode.visible,
			"active_tier": int(entry.get("active_tier", TIER_LOD0)),
		})
	return {
		"total": total,
		"visible": visible_cnt,
		"all_visible": total == visible_cnt,
		"max_distance_m": skyline_protected_max_distance,
		"items": items,
	}


func unregister_building(node: Node3D) -> void:
	if node == null:
		return
	var inst_id: int = node.get_instance_id()
	if not _registered_ids.has(inst_id):
		return
	_registered_ids.erase(inst_id)
	var idx: int = int(_entry_index_by_id.get(inst_id, -1))
	_entry_index_by_id.erase(inst_id)
	if idx >= 0 and idx < _entries.size():
		var last_idx: int = _entries.size() - 1
		if idx != last_idx:
			var moved_entry: Dictionary = _entries[last_idx]
			_entries[idx] = moved_entry
			_entry_index_by_id[int(moved_entry["id"])] = idx
		_entries.pop_back()
	_stats_dirty = true
	_entries_dirty_for_camera = true


func clear_buildings() -> void:
	_entries.clear()
	_registered_ids.clear()
	_entry_index_by_id.clear()
	_has_last_camera_pose = false
	_entries_dirty_for_camera = true
	_stats_dirty = true
	_recompute_stats()


func update_for_camera(cam_pos: Vector3, force: bool = true) -> void:
	var threshold_sig := Vector3(lod0_max_distance, lod1_max_distance, lod2_max_distance)
	if not force and not _entries_dirty_for_camera and _has_last_camera_pose and threshold_sig == _last_threshold_sig:
		var move_thresh_sq: float = camera_move_threshold_m * camera_move_threshold_m
		if cam_pos.distance_squared_to(_last_camera_pos) < move_thresh_sq:
			return

	_last_camera_pos = cam_pos
	_has_last_camera_pose = true
	_entries_dirty_for_camera = false
	_last_threshold_sig = threshold_sig

	var valid_count: int = 0
	var count_lod0: int = 0
	var count_lod1: int = 0
	var count_lod2: int = 0
	var count_impostor: int = 0
	var count_skyline_total: int = 0
	var count_skyline_visible: int = 0

	var lod0_sq: float = lod0_max_distance * lod0_max_distance
	var lod1_sq: float = lod1_max_distance * lod1_max_distance
	var default_lod2_max: float = lod2_max_distance
	var skyline_min_max: float = maxf(skyline_protected_max_distance, SKYLINE_PROTECTED_HORIZON_MIN_M)

	for index: int in range(_entries.size()):
		var entry: Dictionary = _entries[index]
		var inst_id: int = int(entry["id"])
		var node_obj: Variant = entry["node"]
		if node_obj == null or not is_instance_valid(node_obj):
			_registered_ids.erase(inst_id)
			_entry_index_by_id.erase(inst_id)
			continue

		var bnode: Node3D = node_obj as Node3D
		if bnode == null:
			_registered_ids.erase(inst_id)
			_entry_index_by_id.erase(inst_id)
			continue

		var bpos: Vector3 = bnode.global_position if bnode.is_inside_tree() else bnode.position
		var dist_sq: float = cam_pos.distance_squared_to(bpos)
		var is_skyline: bool = bool(entry.get("is_skyline_protected", false))
		var effective_lod2_max: float = default_lod2_max
		if bool(entry.get("is_monumental", false)) and monumental_lod2_max_distance > effective_lod2_max:
			effective_lod2_max = monumental_lod2_max_distance
		if is_skyline:
			effective_lod2_max = maxf(effective_lod2_max, skyline_min_max)
		var tier: int = _classify_distance_sq_with_limit(dist_sq, lod0_sq, lod1_sq, effective_lod2_max * effective_lod2_max)

		if int(entry["active_tier"]) != tier or (is_skyline and not bnode.visible):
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

		if is_skyline:
			count_skyline_total += 1
			if bnode.visible:
				count_skyline_visible += 1

		if valid_count != index:
			_entries[valid_count] = entry
			_entry_index_by_id[inst_id] = valid_count
		valid_count += 1

	if valid_count != _entries.size():
		_entries.resize(valid_count)
	_last_stats["total"] = valid_count
	_last_stats["lod0"] = count_lod0
	_last_stats["lod1"] = count_lod1
	_last_stats["lod2"] = count_lod2
	_last_stats["impostor"] = count_impostor
	_last_stats["skyline_protected_total"] = count_skyline_total
	_last_stats["skyline_protected_visible"] = count_skyline_visible
	var thresholds: Array = _last_stats["thresholds_m"]
	thresholds[0] = lod0_max_distance
	thresholds[1] = lod1_max_distance
	thresholds[2] = lod2_max_distance
	_stats_dirty = false


func get_lod_stats() -> Dictionary:
	if _stats_dirty:
		_recompute_stats()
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


func _classify_distance_sq_with_limit(distance_sq: float, lod0_sq: float, lod1_sq: float, effective_lod2_sq: float) -> int:
	if distance_sq < lod0_sq:
		return TIER_LOD0
	if distance_sq < lod1_sq:
		return TIER_LOD1
	if distance_sq < effective_lod2_sq:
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
	var is_skyline: bool = bool(entry.get("is_skyline_protected", false))
	var bnode: Node3D = entry["node"] as Node3D
	if bnode == null or not is_instance_valid(bnode):
		return

	if not has_explicit:
		bnode.visible = true if is_skyline else (tier != TIER_IMPOSTOR)
		if is_skyline:
			_ensure_protected_spire_meshes_visible(bnode)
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
			elif is_skyline:
				# Protected Citadel spires & crown silhouettes NEVER vanish when no impostor mesh exists.
				if not lod2_list.is_empty():
					show_lod2 = true
				elif not lod1_list.is_empty():
					show_lod1 = true
				elif not lod0_list.is_empty():
					show_lod0 = true

	_set_nodes_visible(lod0_list, show_lod0)
	_set_nodes_visible(lod1_list, show_lod1)
	_set_nodes_visible(lod2_list, show_lod2)
	_set_nodes_visible(imp_list, show_imp)
	bnode.visible = show_lod0 or show_lod1 or show_lod2 or show_imp
	if is_skyline and bnode.visible:
		var active_group: Array[Node3D] = lod0_list if show_lod0 else (lod1_list if show_lod1 else (lod2_list if show_lod2 else imp_list))
		for n3: Node3D in active_group:
			if n3 != null and is_instance_valid(n3):
				_ensure_protected_spire_meshes_visible(n3)


func _ensure_protected_spire_meshes_visible(root_n: Node) -> void:
	var stack: Array[Node] = [root_n]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if bool(mi.get_meta("skyline_silhouette_protected", false)) or bool(mi.get_meta("citadel_spire_protected", false)):
				if not mi.visible:
					mi.visible = true
		for ch: Node in cur.get_children():
			stack.append(ch)


func _set_nodes_visible(nodes: Array[Node3D], is_vis: bool) -> void:
	for n: Node3D in nodes:
		if n != null and is_instance_valid(n):
			n.visible = is_vis


func _recompute_stats() -> void:
	var count_lod0: int = 0
	var count_lod1: int = 0
	var count_lod2: int = 0
	var count_impostor: int = 0
	var count_skyline_total: int = 0
	var count_skyline_visible: int = 0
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
		if bool(entry.get("is_skyline_protected", false)):
			count_skyline_total += 1
			var nobj: Variant = entry.get("node", null)
			if nobj is Node3D and is_instance_valid(nobj) and (nobj as Node3D).visible:
				count_skyline_visible += 1
	_last_stats = {
		"total": _entries.size(),
		"lod0": count_lod0,
		"lod1": count_lod1,
		"lod2": count_lod2,
		"impostor": count_impostor,
		"skyline_protected_total": count_skyline_total,
		"skyline_protected_visible": count_skyline_visible,
		"thresholds_m": [lod0_max_distance, lod1_max_distance, lod2_max_distance],
	}
	_stats_dirty = false
