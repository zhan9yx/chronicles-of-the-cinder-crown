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
@export var auto_update_active_camera: bool = true:
	set(v):
		auto_update_active_camera = v
		set_process(auto_update_active_camera and not _externally_driven)
@export var camera_move_threshold_m: float = 0.75
@export var camera_rot_threshold_deg: float = 2.0

var _externally_driven: bool = false
var _last_external_update_frame: int = -1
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

func _ready() -> void:
	set_process(auto_update_active_camera and not _externally_driven)


func _process(_delta: float) -> void:
	if not auto_update_active_camera or _externally_driven or _entries.is_empty():
		return
	var cur_frame: int = Engine.get_process_frames()
	if _last_external_update_frame >= 0 and (cur_frame - _last_external_update_frame) <= 2:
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
	update_for_camera(cam_pos, true, true)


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


func update_for_camera(cam_pos: Vector3, force: bool = true, _from_internal_process: bool = false) -> void:
	if not _from_internal_process:
		_last_external_update_frame = Engine.get_process_frames()
		if not auto_update_active_camera and not _externally_driven:
			_externally_driven = true
			set_process(false)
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
		var active_group: Array[Node3D] = []
		if show_lod0:
			active_group.assign(lod0_list)
		elif show_lod1:
			active_group.assign(lod1_list)
		elif show_lod2:
			active_group.assign(lod2_list)
		else:
			active_group.assign(imp_list)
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


# ==============================================================================
# Track #11 (WP-HORIZON-BACKDROP-AND-FLAGSHIP-CRAFT):
# Culturally Iconic 5-Capital Outer-Ring Architectural & Landscape Backdrops
# ==============================================================================

const CAPITAL_BACKDROP_DETECT_RADIUS_M: float = 950.0
const CAPITAL_BACKDROP_MIN_EXCLUSION_MARGIN_M: float = 16.0
const CAPITAL_BACKDROP_DEFAULT_MARGIN_M: float = 18.0
const GREYHARBOR_DISTRICT_BUFFER_M: float = 28.0

# Exact authored district bounds for Greyharbor (pilot_port_hydro_megacity) so empty
# East coastal headland (x=+515..+1360) and Upper-West hillside (x=-1260..-250, z=-1320..-700)
# outside the stepped retaining walls are unlocked instead of blocked by the giant outer bbox.
const GREYHARBOR_AUTHORED_DISTRICT_RECTS: Array[Dictionary] = [
	{"id": "harbor_sea_gate", "min_x": -660.0, "min_z": -270.0, "max_x": 440.0, "max_z": 40.0},
	{"id": "customs_quay", "min_x": 140.0, "min_z": -270.0, "max_x": 460.0, "max_z": -64.0},
	{"id": "commercial_street", "min_x": -130.0, "min_z": -408.0, "max_x": 240.0, "max_z": -342.0},
	{"id": "market_plaza", "min_x": -10.0, "min_z": -496.0, "max_x": 128.0, "max_z": -412.0},
	{"id": "hydro_mill_gorge", "min_x": -720.0, "min_z": -660.0, "max_x": -210.0, "max_z": -450.0},
	{"id": "artisan_guild_terrace", "min_x": -210.0, "min_z": -800.0, "max_x": 480.0, "max_z": -510.0},
	{"id": "inner_rampart_crescent", "min_x": -200.0, "min_z": -1020.0, "max_x": 470.0, "max_z": -800.0},
	{"id": "acropolis_citadel", "min_x": 120.0, "min_z": -1340.0, "max_x": 650.0, "max_z": -1030.0},
]
const GREYHARBOR_CENTRAL_BAY_RECT: Dictionary = {
	"min_x": -640.0,
	"min_z": -500.0,
	"max_x": 480.0,
	"max_z": 260.0,
}

const CAPITAL_BACKDROP_PROFILES: Dictionary = {
	"pilot_port_hydro_megacity": {
		"city_id": "pilot_port_hydro_megacity",
		"display_name": "Greyharbor",
		"theme": "maritime_slate_harbor_headland",
		"bounds_xz": [-760.0, -1360.0, 680.0, 40.0],
		"center": Vector3(0.0, 20.0, -660.0),
		"base_y": 20.0,
		"exclusion_margin_m": 18.0,
		"architectural_features": [
			"outer_granite_seawall_and_breakwater_moles",
			"octagonal_banded_coastal_lighthouse_with_golden_beacon",
			"coastal_stone_windmills_with_angled_lattice_sails",
			"cascading_east_and_west_headland_maritime_villas",
			"harbor_flank_watchtowers_and_retaining_terraces",
			"stratified_granite_basalt_coastal_sea_cliffs",
		],
		"foliage_palette": {
			"primary_species": "windbent_maritime_pine",
			"accent_species": "coastal_headland_evergreen",
			"primary_colors": [
				Color(0.16, 0.34, 0.22, 1.0),
				Color(0.20, 0.39, 0.25, 1.0),
				Color(0.14, 0.30, 0.20, 1.0),
			],
			"accent_colors": [
				Color(0.24, 0.42, 0.24, 1.0),
				Color(0.18, 0.35, 0.26, 1.0),
			],
		},
		"mesa_crag_settings": {
			"style": "coastal_cliff",
			"height_min_m": 28.0,
			"height_max_m": 62.0,
			"strata_layers": 3,
		},
		"protected_sightlines": [
			"Preserve northern central sector x in [-220, +680], z < -1280 100% clear of tall backdrop geometry",
			"Never occlude L18 (192, 136, -1144) or L20 (544, 152, -1184) from H3 (-204, 43.62, -548) or V1 (-420, 480)",
		],
	},
	"capital_morningstar_dawncrest": {
		"city_id": "capital_morningstar_dawncrest",
		"display_name": "Dawncrest",
		"theme": "sunspire_mediterranean_sandstone_terraces",
		"bounds_xz": [3740.0, 600.0, 4300.0, 1160.0],
		"center": Vector3(4020.0, 22.0, 880.0),
		"base_y": 22.0,
		"exclusion_margin_m": 18.0,
		"architectural_features": [
			"stepped_sandstone_outer_district_villa_roofscapes",
			"campanile_bell_towers_and_courtyard_retaining_walls",
			"monumental_multi_arch_stone_aqueducts_north_and_west",
			"terraced_dry_stone_vineyard_hillsides",
			"sun_bleached_stratified_sandstone_mesas_with_beacon_watchtowers",
		],
		"foliage_palette": {
			"primary_species": "golden_tuscan_cypress_spire",
			"accent_species": "mediterranean_olive_stone_pine",
			"primary_colors": [
				Color(0.15, 0.35, 0.17, 1.0),
				Color(0.20, 0.40, 0.18, 1.0),
				Color(0.28, 0.43, 0.19, 1.0),
			],
			"accent_colors": [
				Color(0.36, 0.47, 0.25, 1.0),
				Color(0.44, 0.50, 0.24, 1.0),
			],
		},
		"mesa_crag_settings": {
			"style": "sandstone_mesa",
			"height_min_m": 38.0,
			"height_max_m": 82.0,
			"strata_layers": 4,
		},
		"protected_sightlines": [
			"Frame Sanctuary Parvis north vista (4002, 34, 657) with stepped terraces, aqueduct arches, cypress groves, and stratified mesas",
		],
	},
	"capital_emeraldbough_whitebirch": {
		"city_id": "capital_emeraldbough_whitebirch",
		"display_name": "Whitebirch",
		"theme": "silverwood_sylvan_gardens_and_canopy_hills",
		"bounds_xz": [4120.0, -2260.0, 4600.0, -1780.0],
		"center": Vector3(4360.0, 56.0, -2020.0),
		"base_y": 56.0,
		"exclusion_margin_m": 18.0,
		"architectural_features": [
			"stepped_pale_limestone_sylvan_garden_terraces_and_balustrades",
			"curved_arched_limestone_garden_viaduct_bridges",
			"tiered_octagonal_silverwood_tea_watch_pavilions_with_jade_roofs_and_lanterns",
			"layered_whitebirch_and_ancient_emerald_canopy_hills",
		],
		"foliage_palette": {
			"primary_species": "whitebirch_emerald_canopy_cluster",
			"accent_species": "sunlit_gold_birch_and_sakura_blossom",
			"primary_colors": [
				Color(0.20, 0.47, 0.23, 1.0),
				Color(0.26, 0.54, 0.27, 1.0),
				Color(0.16, 0.41, 0.24, 1.0),
			],
			"accent_colors": [
				Color(0.55, 0.62, 0.24, 1.0),
				Color(0.84, 0.63, 0.68, 1.0),
				Color(0.42, 0.60, 0.28, 1.0),
			],
		},
		"mesa_crag_settings": {
			"style": "mossy_outcrop",
			"height_min_m": 16.0,
			"height_max_m": 34.0,
			"strata_layers": 3,
		},
		"protected_sightlines": [
			"Blanket eastern and northern hillside ridges beyond garden walls in dense birch-emerald canopy and sylvan pavilions",
		],
	},
	"capital_copperanvil_ironvein": {
		"city_id": "capital_copperanvil_ironvein",
		"display_name": "Ironvein",
		"theme": "cinder_crown_basalt_quarry_and_foundry_caldera",
		"bounds_xz": [-4630.0, -2050.0, -4110.0, -1530.0],
		"center": Vector3(-4370.0, 132.0, -1790.0),
		"base_y": 132.0,
		"exclusion_margin_m": 18.0,
		"architectural_features": [
			"stepped_dark_basalt_opencast_quarry_terraces_and_iron_derrick_cranes",
			"towering_riveted_iron_and_basalt_foundry_smokestacks_with_furnace_glow",
			"arched_cast_iron_and_basalt_viaduct_bridges",
			"stratified_flat_topped_volcanic_canyon_mesas_with_recessed_magma_clefts",
		],
		"foliage_palette": {
			"primary_species": "windswept_canyon_juniper_cluster",
			"accent_species": "highland_scrub_cedar_pine",
			"primary_colors": [
				Color(0.56, 0.58, 0.44, 1.0),
				Color(0.64, 0.57, 0.41, 1.0),
				Color(0.49, 0.47, 0.40, 1.0),
			],
			"accent_colors": [
				Color(0.52, 0.57, 0.40, 1.0),
				Color(0.68, 0.54, 0.36, 1.0),
			],
		},
		"mesa_crag_settings": {
			"style": "volcanic_caldera",
			"height_min_m": 34.0,
			"height_max_m": 64.0,
			"strata_layers": 5,
		},
		"corridor_exclusions": [
			{
				"id": "wild01_canyon_goblin_lair",
				"center_xz": Vector2(-3780.0, -1420.0),
				"arch_radius_m": 260.0,
				"mesa_radius_m": 260.0,
				"flora_radius_m": 180.0,
			},
			{
				"id": "dio3_canyon_overlook",
				"center_xz": Vector2(-3904.0, -1984.0),
				"arch_radius_m": 0.0,
				"mesa_radius_m": 260.0,
				"flora_radius_m": 56.0,
			},
		],
		"protected_sightlines": [
			"Frame foundry smokestacks and arched iron viaducts cleanly against the stratified volcanic canyon mesa rim",
		],
	},
	"capital_ironthorn_frostgate": {
		"city_id": "capital_ironthorn_frostgate",
		"display_name": "Frostgate",
		"theme": "obsidian_slate_alpine_bastions_and_snow_spruce",
		"bounds_xz": [-1210.0, -5700.0, -690.0, -5180.0],
		"center": Vector3(-950.0, 214.0, -5440.0),
		"base_y": 214.0,
		"exclusion_margin_m": 18.0,
		"architectural_features": [
			"stepped_obsidian_slate_outer_bastion_curtain_walls",
			"angled_glacis_bastions_and_gabled_ice_slate_watchtowers_with_fire_beacons",
			"snow_laden_subalpine_spruce_ridges",
			"faceted_obsidian_slate_and_frost_blue_alpine_crag_peaks",
		],
		"foliage_palette": {
			"primary_species": "snow_laden_subalpine_spruce",
			"accent_species": "frost_crested_silver_fir",
			"primary_colors": [
				Color(0.68, 0.80, 0.80, 1.0),
				Color(0.76, 0.86, 0.88, 1.0),
				Color(0.62, 0.76, 0.75, 1.0),
			],
			"accent_colors": [
				Color(0.84, 0.90, 0.94, 1.0),
				Color(0.72, 0.84, 0.88, 1.0),
			],
		},
		"mesa_crag_settings": {
			"style": "alpine_crag",
			"height_min_m": 48.0,
			"height_max_m": 108.0,
			"strata_layers": 3,
		},
		"protected_sightlines": [
			"Ring mountain approaches with dark slate bastions, beacon towers, frosted spruce ridges, and alpine horn peaks",
		],
	},
}


class _BackdropMeshBuf extends RefCounted:
	var v: PackedVector3Array = PackedVector3Array()
	var n: PackedVector3Array = PackedVector3Array()
	var c: PackedColorArray = PackedColorArray()
	var i: PackedInt32Array = PackedInt32Array()

	func tri_count() -> int:
		return i.size() / 3

	static func safe_norm(vec: Vector3, fallback: Vector3 = Vector3.UP) -> Vector3:
		if is_finite(vec.x) and is_finite(vec.y) and is_finite(vec.z):
			var lsq: float = vec.length_squared()
			if is_finite(lsq) and lsq > 1e-8:
				return vec / sqrt(lsq)
		if is_finite(fallback.x) and is_finite(fallback.y) and is_finite(fallback.z):
			var flsq: float = fallback.length_squared()
			if is_finite(flsq) and flsq > 1e-8:
				return fallback / sqrt(flsq)
		return Vector3.UP

	func add_tri(p0: Vector3, p1: Vector3, p2: Vector3, desired_nrm: Vector3, c0: Color, c1: Color, c2: Color) -> void:
		var cross_12: Vector3 = (p1 - p0).cross(p2 - p0)
		var csq: float = cross_12.length_squared()
		if not is_finite(csq) or csq < 1e-10:
			return
		var nrm: Vector3 = safe_norm(desired_nrm, -cross_12 / sqrt(csq))
		var base: int = v.size()
		# Godot 4 ArrayMesh front-face is CW when viewed from outside:
		# (p1 - p0).cross(p2 - p0).dot(outward_nrm) < 0.
		if cross_12.dot(nrm) > 0.0:
			v.append(p0)
			v.append(p2)
			v.append(p1)
			c.append(c0)
			c.append(c2)
			c.append(c1)
		else:
			v.append(p0)
			v.append(p1)
			v.append(p2)
			c.append(c0)
			c.append(c1)
			c.append(c2)
		n.append(nrm)
		n.append(nrm)
		n.append(nrm)
		i.append(base)
		i.append(base + 1)
		i.append(base + 2)

	func add_tri_vn(
		p0: Vector3,
		p1: Vector3,
		p2: Vector3,
		n0: Vector3,
		n1: Vector3,
		n2: Vector3,
		c0: Color,
		c1: Color,
		c2: Color
	) -> void:
		var cross_12: Vector3 = (p1 - p0).cross(p2 - p0)
		var csq: float = cross_12.length_squared()
		if not is_finite(csq) or csq < 1e-10:
			return
		var fallback_out: Vector3 = -cross_12 / sqrt(csq)
		var un0: Vector3 = safe_norm(n0, fallback_out)
		var un1: Vector3 = safe_norm(n1, fallback_out)
		var un2: Vector3 = safe_norm(n2, fallback_out)
		var ref_n: Vector3 = safe_norm(un0 + un1 + un2, fallback_out)
		var base: int = v.size()
		# Godot 4 ArrayMesh front-face is CW when viewed from outside:
		# (p1 - p0).cross(p2 - p0).dot(outward_nrm) < 0.
		if cross_12.dot(ref_n) > 0.0:
			v.append(p0)
			v.append(p2)
			v.append(p1)
			n.append(un0)
			n.append(un2)
			n.append(un1)
			c.append(c0)
			c.append(c2)
			c.append(c1)
		else:
			v.append(p0)
			v.append(p1)
			v.append(p2)
			n.append(un0)
			n.append(un1)
			n.append(un2)
			c.append(c0)
			c.append(c1)
			c.append(c2)
		i.append(base)
		i.append(base + 1)
		i.append(base + 2)

	func add_quad(p0: Vector3, p1: Vector3, p2: Vector3, p3: Vector3, desired_nrm: Vector3, c0: Color, c1: Color, c2: Color, c3: Color) -> void:
		add_tri(p0, p1, p2, desired_nrm, c0, c1, c2)
		add_tri(p0, p2, p3, desired_nrm, c0, c2, c3)

	func to_array_mesh() -> ArrayMesh:
		if i.is_empty():
			return null
		var arr: Array = []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = v
		arr[Mesh.ARRAY_NORMAL] = n
		arr[Mesh.ARRAY_COLOR] = c
		arr[Mesh.ARRAY_INDEX] = i
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		return am


static func detect_capital_id_for_anchor(anchor_pos: Vector3, capital_rects: Array = []) -> String:
	var best_id: String = ""
	var best_dist: float = CAPITAL_BACKDROP_DETECT_RADIUS_M + 1.0
	for cid_v: Variant in CAPITAL_BACKDROP_PROFILES.keys():
		var cid: String = str(cid_v)
		var prof: Dictionary = CAPITAL_BACKDROP_PROFILES[cid] as Dictionary
		var center: Vector3 = prof["center"] as Vector3
		var dx: float = anchor_pos.x - center.x
		var dz: float = anchor_pos.z - center.z
		var dist_xz: float = sqrt(dx * dx + dz * dz)
		if dist_xz <= CAPITAL_BACKDROP_DETECT_RADIUS_M and dist_xz < best_dist:
			best_dist = dist_xz
			best_id = cid
	if not best_id.is_empty():
		return best_id

	var parsed_rects: Array[Dictionary] = _parse_backdrop_rects(capital_rects)
	if parsed_rects.is_empty():
		return ""

	# Check whether anchor is within 950m of a passed capital rect overlapping a canonical capital,
	# or if caller passed a single explicit capital rect overlapping a canonical capital.
	var best_rect_id: String = ""
	var best_rect_dist: float = INF
	for r: Dictionary in parsed_rects:
		var rx0: float = float(r["min_x"])
		var rz0: float = float(r["min_z"])
		var rx1: float = float(r["max_x"])
		var rz1: float = float(r["max_z"])
		var d_anchor: float = _point_to_rect_dist_xz(anchor_pos.x, anchor_pos.z, rx0, rz0, rx1, rz1)
		var allow_rect: bool = (d_anchor <= CAPITAL_BACKDROP_DETECT_RADIUS_M) or (parsed_rects.size() == 1)
		if not allow_rect:
			continue
		for cid_v2: Variant in CAPITAL_BACKDROP_PROFILES.keys():
			var cid2: String = str(cid_v2)
			var b: Array = (CAPITAL_BACKDROP_PROFILES[cid2] as Dictionary)["bounds_xz"] as Array
			if _rects_overlap_xz(rx0, rz0, rx1, rz1, float(b[0]), float(b[1]), float(b[2]), float(b[3])):
				if d_anchor < best_rect_dist:
					best_rect_dist = d_anchor
					best_rect_id = cid2
	return best_rect_id


static func get_capital_backdrop_profile(city_id: String) -> Dictionary:
	var key: String = city_id.strip_edges()
	if not CAPITAL_BACKDROP_PROFILES.has(key):
		return {}
	return (CAPITAL_BACKDROP_PROFILES[key] as Dictionary).duplicate(true)


static func teardown_capital_outer_ring_backdrop(parent: Node) -> int:
	if parent == null or not is_instance_valid(parent):
		return 0
	var to_free: Array[Node] = []
	for ch: Node in parent.get_children():
		if str(ch.name).begins_with("CapitalOuterRingBackdrop") or bool(ch.get_meta("is_capital_outer_ring_backdrop", false)):
			to_free.append(ch)
	for n: Node in to_free:
		parent.remove_child(n)
		n.free()
	return to_free.size()


static func build_capital_outer_ring_backdrop(
	city_id: String,
	world_seed: int,
	height_sampler: Callable,
	capital_rects: Array = [],
	options: Dictionary = {}
) -> Node3D:
	var key: String = city_id.strip_edges()
	if key.is_empty() or not CAPITAL_BACKDROP_PROFILES.has(key):
		return null

	var profile: Dictionary = CAPITAL_BACKDROP_PROFILES[key] as Dictionary
	var bounds: Array = profile["bounds_xz"] as Array
	var bx0: float = float(bounds[0])
	var bz0: float = float(bounds[1])
	var bx1: float = float(bounds[2])
	var bz1: float = float(bounds[3])
	var base_y: float = float(profile["base_y"])
	var margin_m: float = maxf(
		CAPITAL_BACKDROP_MIN_EXCLUSION_MARGIN_M,
		float(options.get("exclusion_margin_m", float(profile.get("exclusion_margin_m", CAPITAL_BACKDROP_DEFAULT_MARGIN_M))))
	)

	var exclusion_rects: Array[Dictionary] = []
	if key == "pilot_port_hydro_megacity":
		# Use exact 8 authored district bounds + generous 28m buffer AND keep the central
		# Harbor Bay clear so the empty East & Upper-West flank hillsides directly outside
		# the stepped retaining walls are richly populated (never blocked by the giant outer bbox).
		var d_buf: float = maxf(GREYHARBOR_DISTRICT_BUFFER_M, margin_m)
		for dr: Dictionary in GREYHARBOR_AUTHORED_DISTRICT_RECTS:
			exclusion_rects.append({
				"min_x": float(dr["min_x"]) - d_buf,
				"min_z": float(dr["min_z"]) - d_buf,
				"max_x": float(dr["max_x"]) + d_buf,
				"max_z": float(dr["max_z"]) + d_buf,
			})
		exclusion_rects.append(GREYHARBOR_CENTRAL_BAY_RECT.duplicate())
		# Honor any smaller sub-district rects passed by callers without re-blocking the full outer bbox.
		var outer_w: float = bx1 - bx0
		var outer_d: float = bz1 - bz0
		for r: Dictionary in _parse_backdrop_rects(capital_rects):
			var rw: float = float(r["max_x"]) - float(r["min_x"])
			var rd: float = float(r["max_z"]) - float(r["min_z"])
			if rw >= outer_w * 0.80 and rd >= outer_d * 0.80:
				continue
			if _rects_overlap_xz(float(r["min_x"]), float(r["min_z"]), float(r["max_x"]), float(r["max_z"]), bx0 - 200.0, bz0 - 200.0, bx1 + 200.0, bz1 + 200.0):
				exclusion_rects.append({
					"min_x": float(r["min_x"]) - CAPITAL_BACKDROP_MIN_EXCLUSION_MARGIN_M,
					"min_z": float(r["min_z"]) - CAPITAL_BACKDROP_MIN_EXCLUSION_MARGIN_M,
					"max_x": float(r["max_x"]) + CAPITAL_BACKDROP_MIN_EXCLUSION_MARGIN_M,
					"max_z": float(r["max_z"]) + CAPITAL_BACKDROP_MIN_EXCLUSION_MARGIN_M,
				})
	else:
		exclusion_rects.append({
			"min_x": bx0 - margin_m,
			"min_z": bz0 - margin_m,
			"max_x": bx1 + margin_m,
			"max_z": bz1 + margin_m,
		})
		for r: Dictionary in _parse_backdrop_rects(capital_rects):
			if _rects_overlap_xz(float(r["min_x"]), float(r["min_z"]), float(r["max_x"]), float(r["max_z"]), bx0 - 200.0, bz0 - 200.0, bx1 + 200.0, bz1 + 200.0):
				exclusion_rects.append({
					"min_x": float(r["min_x"]) - CAPITAL_BACKDROP_MIN_EXCLUSION_MARGIN_M,
					"min_z": float(r["min_z"]) - CAPITAL_BACKDROP_MIN_EXCLUSION_MARGIN_M,
					"max_x": float(r["max_x"]) + CAPITAL_BACKDROP_MIN_EXCLUSION_MARGIN_M,
					"max_z": float(r["max_z"]) + CAPITAL_BACKDROP_MIN_EXCLUSION_MARGIN_M,
				})

	var corridor_exclusions: Array[Dictionary] = _parse_corridor_exclusions(profile.get("corridor_exclusions", []) as Array)
	if options.has("corridor_exclusions") and options["corridor_exclusions"] is Array:
		corridor_exclusions.append_array(_parse_corridor_exclusions(options["corridor_exclusions"] as Array))

	var sightline_cb: Callable = options.get("sightline_clearance_cb", Callable()) as Callable if (options.get("sightline_clearance_cb", null) is Callable) else Callable()

	var rng := RandomNumberGenerator.new()
	rng.seed = int(hash("%s_%d" % [key, world_seed])) & 0x7FFFFFFF

	var ctx: Dictionary = {
		"city_id": key,
		"bounds": [bx0, bz0, bx1, bz1],
		"base_y": base_y,
		"min_dry_land_y": 3.5 if key == "pilot_port_hydro_megacity" else -10000.0,
		"margin_m": margin_m,
		"exclusions": exclusion_rects,
		"corridor_exclusions": corridor_exclusions,
		"sampler": height_sampler,
		"sightline_cb": sightline_cb,
		"rng": rng,
		"arch": _BackdropMeshBuf.new(),
		"roof": _BackdropMeshBuf.new(),
		"cliff": _BackdropMeshBuf.new(),
		"glow": _BackdropMeshBuf.new(),
		"canopy_xfs": [] as Array[Transform3D],
		"canopy_cols": [] as Array[Color],
		"accent_xfs": [] as Array[Transform3D],
		"accent_cols": [] as Array[Color],
		"sightline_clamped": 0,
		"counts": {
			"villas": 0,
			"towers": 0,
			"aqueduct_spans": 0,
			"viaduct_spans": 0,
			"terrace_walls": 0,
			"mesas_crags": 0,
			"lighthouses": 0,
			"windmills": 0,
			"smokestacks": 0,
			"pavilions": 0,
			"cranes": 0,
		},
	}

	var arch_rough: float = 0.84
	var arch_metal: float = 0.04
	var roof_rough: float = 0.78
	var roof_metal: float = 0.06
	var cliff_rough: float = 0.90
	var cliff_metal: float = 0.02
	var glow_emission: Color = Color(1.0, 0.76, 0.38, 1.0)
	var glow_energy: float = 2.4
	var canopy_mesh: ArrayMesh = null
	var accent_mesh: ArrayMesh = null

	match key:
		"capital_morningstar_dawncrest":
			_populate_dawncrest_backdrop(ctx)
			glow_emission = Color(1.0, 0.78, 0.36, 1.0)
			canopy_mesh = _build_cypress_spire_mesh()
			accent_mesh = _build_multi_lobe_canopy_mesh(false)
		"pilot_port_hydro_megacity":
			_populate_greyharbor_backdrop(ctx)
			roof_metal = 0.10
			glow_emission = Color(1.0, 0.84, 0.46, 1.0)
			glow_energy = 2.6
			canopy_mesh = _build_windbent_pine_mesh()
			accent_mesh = _build_multi_lobe_canopy_mesh(false)
		"capital_ironthorn_frostgate":
			_populate_frostgate_backdrop(ctx)
			arch_rough = 0.86
			roof_metal = 0.14
			glow_emission = Color(1.0, 0.64, 0.24, 1.0)
			glow_energy = 2.5
			canopy_mesh = _build_snow_spruce_mesh(false)
			accent_mesh = _build_snow_spruce_mesh(true)
		"capital_copperanvil_ironvein":
			_populate_ironvein_backdrop(ctx)
			arch_rough = 0.88
			arch_metal = 0.08
			roof_rough = 0.56
			roof_metal = 0.35
			cliff_rough = 0.92
			glow_emission = Color(1.0, 0.42, 0.10, 1.0)
			glow_energy = 2.6
			canopy_mesh = _build_charred_snag_mesh()
			accent_mesh = _build_windbent_pine_mesh()
		"capital_emeraldbough_whitebirch":
			_populate_whitebirch_backdrop(ctx)
			arch_rough = 0.82
			roof_rough = 0.72
			roof_metal = 0.08
			glow_emission = Color(1.0, 0.85, 0.54, 1.0)
			glow_energy = 2.3
			canopy_mesh = _build_multi_lobe_canopy_mesh(true)
			accent_mesh = _build_multi_lobe_canopy_mesh(true)
		_:
			return null

	var root := Node3D.new()
	root.name = "CapitalOuterRingBackdrop_%s" % key
	root.set_meta("is_capital_outer_ring_backdrop", true)
	root.set_meta("capital_id", key)
	root.set_meta("relief_category", "city")
	root.set_meta("physics_activated", false)

	var draw_calls: int = 0
	var arch_buf: _BackdropMeshBuf = ctx["arch"] as _BackdropMeshBuf
	var roof_buf: _BackdropMeshBuf = ctx["roof"] as _BackdropMeshBuf
	var cliff_buf: _BackdropMeshBuf = ctx["cliff"] as _BackdropMeshBuf
	var glow_buf: _BackdropMeshBuf = ctx["glow"] as _BackdropMeshBuf

	var arch_mesh: ArrayMesh = arch_buf.to_array_mesh()
	if arch_mesh != null:
		var mi_arch := MeshInstance3D.new()
		mi_arch.name = "OuterRingArchitectureMesh"
		mi_arch.mesh = arch_mesh
		mi_arch.material_override = _make_backdrop_std_mat(arch_rough, arch_metal, false, Color.BLACK, 0.0)
		mi_arch.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		mi_arch.set_meta("relief_category", "city")
		mi_arch.set_meta("is_capital_outer_ring_backdrop", true)
		root.add_child(mi_arch)
		draw_calls += 1

	var roof_mesh: ArrayMesh = roof_buf.to_array_mesh()
	if roof_mesh != null:
		var mi_roof := MeshInstance3D.new()
		mi_roof.name = "OuterRingRoofAndTrimMesh"
		mi_roof.mesh = roof_mesh
		mi_roof.material_override = _make_backdrop_std_mat(roof_rough, roof_metal, false, Color.BLACK, 0.0)
		mi_roof.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		mi_roof.set_meta("relief_category", "landmark")
		mi_roof.set_meta("is_capital_outer_ring_backdrop", true)
		root.add_child(mi_roof)
		draw_calls += 1

	var cliff_mesh: ArrayMesh = cliff_buf.to_array_mesh()
	if cliff_mesh != null:
		var mi_cliff := MeshInstance3D.new()
		mi_cliff.name = "OuterRingCliffMesaMesh"
		mi_cliff.mesh = cliff_mesh
		mi_cliff.material_override = _make_backdrop_std_mat(cliff_rough, cliff_metal, false, Color.BLACK, 0.0)
		mi_cliff.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		mi_cliff.set_meta("relief_category", "city")
		mi_cliff.set_meta("is_capital_outer_ring_backdrop", true)
		root.add_child(mi_cliff)
		draw_calls += 1

	var glow_mesh: ArrayMesh = glow_buf.to_array_mesh()
	if glow_mesh != null:
		var mi_glow := MeshInstance3D.new()
		mi_glow.name = "OuterRingEmissiveAccentsMesh"
		mi_glow.mesh = glow_mesh
		mi_glow.material_override = _make_backdrop_std_mat(0.35, 0.0, true, glow_emission, glow_energy)
		mi_glow.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi_glow.set_meta("relief_category", "landmark")
		mi_glow.set_meta("is_capital_outer_ring_backdrop", true)
		root.add_child(mi_glow)
		draw_calls += 1

	var canopy_xfs: Array[Transform3D] = ctx["canopy_xfs"] as Array[Transform3D]
	var canopy_cols := PackedColorArray(ctx["canopy_cols"] as Array[Color])
	if canopy_mesh != null and not canopy_xfs.is_empty():
		var mmi_canopy: MultiMeshInstance3D = _make_backdrop_flora_multimesh(
			"OuterRingCanopyMultiMesh", canopy_mesh, canopy_xfs, canopy_cols
		)
		root.add_child(mmi_canopy)
		draw_calls += 1

	var accent_xfs: Array[Transform3D] = ctx["accent_xfs"] as Array[Transform3D]
	var accent_cols := PackedColorArray(ctx["accent_cols"] as Array[Color])
	if accent_mesh != null and not accent_xfs.is_empty():
		var mmi_accent: MultiMeshInstance3D = _make_backdrop_flora_multimesh(
			"OuterRingAccentFloraMultiMesh", accent_mesh, accent_xfs, accent_cols
		)
		root.add_child(mmi_accent)
		draw_calls += 1

	var total_mesh_tris: int = arch_buf.tri_count() + roof_buf.tri_count() + cliff_buf.tri_count() + glow_buf.tri_count()
	var summary: Dictionary = {
		"city_id": key,
		"display_name": str(profile["display_name"]),
		"theme": str(profile["theme"]),
		"world_seed": world_seed,
		"physics_activated": false,
		"draw_calls": draw_calls,
		"architecture_tris": arch_buf.tri_count(),
		"roof_trim_tris": roof_buf.tri_count(),
		"cliff_mesa_tris": cliff_buf.tri_count(),
		"emissive_tris": glow_buf.tri_count(),
		"total_mesh_tris": total_mesh_tris,
		"canopy_instance_count": canopy_xfs.size(),
		"accent_flora_instance_count": accent_xfs.size(),
		"total_flora_instances": canopy_xfs.size() + accent_xfs.size(),
		"bounds_xz": bounds.duplicate(),
		"exclusion_margin_m": margin_m,
		"sightline_clamped_count": int(ctx["sightline_clamped"]),
		"feature_counts": (ctx["counts"] as Dictionary).duplicate(true),
	}
	root.set_meta("capital_backdrop_summary", summary)
	return root


# ------------------------------------------------------------------------------
# Material, Sampling, Exclusion & Sightline Helpers
# ------------------------------------------------------------------------------

static func _create_backdrop_vertex_shader() -> Shader:
	var sh := Shader.new()
	sh.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;
uniform vec4 albedo_color : source_color = vec4(1.0, 1.0, 1.0, 1.0);
uniform float roughness_val : hint_range(0.04, 1.0) = 0.88;
uniform float metallic_val : hint_range(0.0, 1.0) = 0.0;
uniform vec4 emission_color : source_color = vec4(0.0, 0.0, 0.0, 1.0);
uniform float emission_energy : hint_range(0.0, 16.0) = 0.0;
void fragment() {
	ALBEDO = albedo_color.rgb * COLOR.rgb;
	ROUGHNESS = roughness_val;
	METALLIC = metallic_val;
	EMISSION = emission_color.rgb * emission_energy;
}
"""
	return sh


static func _make_backdrop_std_mat(
	roughness_val: float,
	metallic_val: float,
	emissive: bool,
	emission_col: Color,
	emission_energy: float
) -> ShaderMaterial:
	var mat := ShaderMaterial.new()
	mat.shader = _create_backdrop_vertex_shader()
	mat.set_shader_parameter("albedo_color", Color(1.0, 1.0, 1.0, 1.0))
	mat.set_shader_parameter("roughness_val", roughness_val)
	mat.set_shader_parameter("metallic_val", metallic_val)
	if emissive:
		mat.set_shader_parameter("emission_color", emission_col)
		mat.set_shader_parameter("emission_energy", emission_energy)
	else:
		mat.set_shader_parameter("emission_color", Color(0.0, 0.0, 0.0, 1.0))
		mat.set_shader_parameter("emission_energy", 0.0)
	return mat


static func _make_backdrop_flora_multimesh(
	node_name: String,
	mesh: ArrayMesh,
	transforms: Array[Transform3D],
	colors: PackedColorArray
) -> MultiMeshInstance3D:
	var mat: ShaderMaterial = _make_backdrop_std_mat(0.92, 0.0, false, Color.BLACK, 0.0)

	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = mesh
	mm.instance_count = transforms.size()
	for idx: int in range(transforms.size()):
		mm.set_instance_transform(idx, transforms[idx])
		mm.set_instance_color(idx, colors[idx])

	var mmi := MultiMeshInstance3D.new()
	mmi.name = node_name
	mmi.multimesh = mm
	mmi.material_override = mat
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mmi.set_meta("instance_transforms", transforms)
	mmi.set_meta("instance_colors", colors)
	mmi.set_meta("relief_category", "habitat")
	mmi.set_meta("is_capital_outer_ring_backdrop", true)
	return mmi


static func _parse_backdrop_rects(raw_rects: Array) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for item: Variant in raw_rects:
		if item is Dictionary:
			var d: Dictionary = item as Dictionary
			if d.has("min_x") and d.has("max_x") and d.has("min_z") and d.has("max_z"):
				out.append({
					"min_x": minf(float(d["min_x"]), float(d["max_x"])),
					"max_x": maxf(float(d["min_x"]), float(d["max_x"])),
					"min_z": minf(float(d["min_z"]), float(d["max_z"])),
					"max_z": maxf(float(d["min_z"]), float(d["max_z"])),
				})
			elif d.has("x_min") and d.has("x_max") and d.has("z_min") and d.has("z_max"):
				out.append({
					"min_x": minf(float(d["x_min"]), float(d["x_max"])),
					"max_x": maxf(float(d["x_min"]), float(d["x_max"])),
					"min_z": minf(float(d["z_min"]), float(d["z_max"])),
					"max_z": maxf(float(d["z_min"]), float(d["z_max"])),
				})
			elif d.has("x0") and d.has("x1") and d.has("z0") and d.has("z1"):
				out.append({
					"min_x": minf(float(d["x0"]), float(d["x1"])),
					"max_x": maxf(float(d["x0"]), float(d["x1"])),
					"min_z": minf(float(d["z0"]), float(d["z1"])),
					"max_z": maxf(float(d["z0"]), float(d["z1"])),
				})
			elif d.has("bounds_xz") and d["bounds_xz"] is Array and (d["bounds_xz"] as Array).size() >= 4:
				var b: Array = d["bounds_xz"] as Array
				out.append({
					"min_x": minf(float(b[0]), float(b[2])),
					"max_x": maxf(float(b[0]), float(b[2])),
					"min_z": minf(float(b[1]), float(b[3])),
					"max_z": maxf(float(b[1]), float(b[3])),
				})
		elif item is Rect2:
			var r: Rect2 = item as Rect2
			out.append({
				"min_x": r.position.x,
				"max_x": r.position.x + r.size.x,
				"min_z": r.position.y,
				"max_z": r.position.y + r.size.y,
			})
	return out


static func _rects_overlap_xz(ax0: float, az0: float, ax1: float, az1: float, bx0: float, bz0: float, bx1: float, bz1: float) -> bool:
	return ax0 <= bx1 and ax1 >= bx0 and az0 <= bz1 and az1 >= bz0


static func _point_to_rect_dist_xz(px: float, pz: float, x0: float, z0: float, x1: float, z1: float) -> float:
	var dx: float = maxf(maxf(x0 - px, 0.0), px - x1)
	var dz: float = maxf(maxf(z0 - pz, 0.0), pz - z1)
	return sqrt(dx * dx + dz * dz)


static func _sample_ground_y(ctx: Dictionary, wx: float, wz: float) -> float:
	var sampler: Callable = ctx["sampler"] as Callable
	if sampler.is_valid():
		var v: Variant = sampler.call(wx, wz)
		if v is float or v is int:
			var fv: float = float(v)
			if not is_nan(fv) and not is_inf(fv):
				return fv
	return float(ctx["base_y"])


static func _sample_footprint_min_y(ctx: Dictionary, wx: float, wz: float, rx: float, rz: float) -> float:
	var yc: float = _sample_ground_y(ctx, wx, wz)
	var y0: float = _sample_ground_y(ctx, wx - rx, wz - rz)
	var y1: float = _sample_ground_y(ctx, wx + rx, wz - rz)
	var y2: float = _sample_ground_y(ctx, wx - rx, wz + rz)
	var y3: float = _sample_ground_y(ctx, wx + rx, wz + rz)
	return minf(yc, minf(minf(y0, y1), minf(y2, y3)))


static func _parse_corridor_exclusions(raw_corridors: Array) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for item: Variant in raw_corridors:
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		var center_xz := Vector2.ZERO
		var has_center: bool = false
		var c_raw: Variant = d.get("center_xz", null)
		if c_raw is Vector2:
			center_xz = c_raw as Vector2
			has_center = true
		elif c_raw is Vector3:
			var v3: Vector3 = c_raw as Vector3
			center_xz = Vector2(v3.x, v3.z)
			has_center = true
		elif c_raw is Array and (c_raw as Array).size() >= 2:
			var ca: Array = c_raw as Array
			center_xz = Vector2(float(ca[0]), float(ca[1]))
			has_center = true
		elif d.has("x") and d.has("z"):
			center_xz = Vector2(float(d["x"]), float(d["z"]))
			has_center = true
		if not has_center:
			continue
		var fallback_r: float = maxf(0.0, float(d.get("radius_m", 0.0)))
		out.append({
			"id": str(d.get("id", "corridor_%d" % out.size())),
			"center_xz": center_xz,
			"arch_radius_m": maxf(0.0, float(d.get("arch_radius_m", fallback_r))),
			"mesa_radius_m": maxf(0.0, float(d.get("mesa_radius_m", fallback_r))),
			"flora_radius_m": maxf(0.0, float(d.get("flora_radius_m", fallback_r))),
		})
	return out


static func _is_in_corridor_exclusion(ctx: Dictionary, wx: float, wz: float, pad_r: float, corridor_kind: String) -> bool:
	if corridor_kind.is_empty():
		return false
	var corridors: Array = ctx.get("corridor_exclusions", []) as Array
	if corridors.is_empty():
		return false
	var radius_key: String = "%s_radius_m" % corridor_kind
	var pt := Vector2(wx, wz)
	var use_pad: float = maxf(pad_r, 0.0)
	for c_v: Variant in corridors:
		if not (c_v is Dictionary):
			continue
		var c: Dictionary = c_v as Dictionary
		var rad_m: float = float(c.get(radius_key, 0.0))
		if rad_m <= 0.0:
			continue
		var center_xz: Vector2 = c["center_xz"] as Vector2
		var clear_r: float = rad_m + use_pad
		if pt.distance_squared_to(center_xz) < clear_r * clear_r:
			return true
	return false


static func _is_in_exclusion(ctx: Dictionary, wx: float, wz: float, pad_r: float, corridor_kind: String = "arch") -> bool:
	var excl: Array = ctx["exclusions"] as Array
	for r_v: Variant in excl:
		var r: Dictionary = r_v as Dictionary
		if wx + pad_r >= float(r["min_x"]) and wx - pad_r <= float(r["max_x"]) and wz + pad_r >= float(r["min_z"]) and wz - pad_r <= float(r["max_z"]):
			return true
	return _is_in_corridor_exclusion(ctx, wx, wz, pad_r, corridor_kind)


static func _point_to_ray_dist_2d(px: float, pz: float, ox: float, oz: float, tx: float, tz: float, extend_behind: float) -> float:
	var vx: float = tx - ox
	var vz: float = tz - oz
	var seg_len: float = sqrt(vx * vx + vz * vz)
	if seg_len < 1e-4:
		return INF
	var ux: float = vx / seg_len
	var uz: float = vz / seg_len
	var proj: float = (px - ox) * ux + (pz - oz) * uz
	if proj < 0.0 or proj > seg_len + extend_behind:
		return INF
	var perp: float = absf((px - ox) * (-uz) + (pz - oz) * ux)
	return perp


static func _is_greyharbor_sightline_blocked(wx: float, wz: float) -> bool:
	# Protect entire northern central Citadel sector behind L18 (192,136,-1144) and L20 (544,152,-1184)
	if wx >= -240.0 and wx <= 700.0 and wz < -1260.0:
		return true
	# Protect H3 (-204, -548) and V1 (-420, 480) -> L18/L20 sightline corridors
	if _point_to_ray_dist_2d(wx, wz, -204.0, -548.0, 192.0, -1144.0, 650.0) < 52.0:
		return true
	if _point_to_ray_dist_2d(wx, wz, -204.0, -548.0, 544.0, -1184.0, 650.0) < 52.0:
		return true
	if _point_to_ray_dist_2d(wx, wz, -420.0, 480.0, 192.0, -1144.0, 650.0) < 52.0:
		return true
	if _point_to_ray_dist_2d(wx, wz, -420.0, 480.0, 544.0, -1184.0, 650.0) < 52.0:
		return true
	return false


static func _resolve_allowed_height(ctx: Dictionary, wx: float, wz: float, base_y: float, desired_h: float, min_h: float = 3.0) -> float:
	if str(ctx["city_id"]) == "pilot_port_hydro_megacity" and _is_greyharbor_sightline_blocked(wx, wz):
		ctx["sightline_clamped"] = int(ctx["sightline_clamped"]) + 1
		return -1.0
	var cb: Callable = ctx["sightline_cb"] as Callable
	if not cb.is_valid():
		return desired_h
	var argc: int = cb.get_argument_count()
	var res: Variant = null
	if argc == 2:
		res = cb.call(wx, wz)
	else:
		res = cb.call(wx, wz, base_y + desired_h)
	if res is bool:
		if not bool(res):
			ctx["sightline_clamped"] = int(ctx["sightline_clamped"]) + 1
			return -1.0
		return desired_h
	if res is float or res is int:
		var max_top: float = float(res)
		if max_top < base_y + desired_h - 0.05:
			ctx["sightline_clamped"] = int(ctx["sightline_clamped"]) + 1
			var clamped_h: float = max_top - base_y
			return clamped_h if clamped_h >= min_h else -1.0
	return desired_h


# ------------------------------------------------------------------------------
# Architectural Color Shading & Geometry Primitives
# ------------------------------------------------------------------------------

static func _shade_col(base: Color, nrm: Vector3, vert_t: float, ao_bot: float = 0.72) -> Color:
	var n: Vector3 = _BackdropMeshBuf.safe_norm(nrm, Vector3.UP)
	var sun_bias: float = n.dot(Vector3(0.55, 0.65, -0.52).normalized())
	var dir_mul: float = 1.0 + sun_bias * 0.11
	if n.y < -0.35:
		dir_mul = 0.74
	var ao_mul: float = lerpf(ao_bot, 1.05, clampf(vert_t, 0.0, 1.0))
	var f: float = dir_mul * ao_mul
	# Subtle warm lift on sun-facing side, cool shadow tint on shaded side
	var r: float = clampf(base.r * f * (1.02 if sun_bias > 0.1 else 0.96), 0.02, 1.0)
	var g: float = clampf(base.g * f, 0.02, 1.0)
	var b: float = clampf(base.b * f * (0.98 if sun_bias > 0.1 else 1.05), 0.02, 1.0)
	return Color(r, g, b, 1.0)


static func _vary_col(base: Color, rng: RandomNumberGenerator, amt: float = 0.06) -> Color:
	var dv: float = rng.randf_range(-amt, amt)
	var dw: float = rng.randf_range(-amt * 0.5, amt * 0.5)
	return Color(
		clampf(base.r + dv + dw, 0.02, 1.0),
		clampf(base.g + dv, 0.02, 1.0),
		clampf(base.b + dv - dw, 0.02, 1.0),
		1.0
	)


static func _xf_pt(origin: Vector3, lx: float, ly: float, lz: float, cy: float, sy: float) -> Vector3:
	return Vector3(
		origin.x + lx * cy - lz * sy,
		origin.y + ly,
		origin.z + lx * sy + lz * cy
	)


static func _xf_dir(lx: float, ly: float, lz: float, cy: float, sy: float) -> Vector3:
	return Vector3(lx * cy - lz * sy, ly, lx * sy + lz * cy).normalized()


static func _add_box(
	buf: _BackdropMeshBuf,
	origin_base: Vector3,
	w: float,
	h: float,
	d: float,
	yaw: float,
	col_wall: Color,
	col_top: Color,
	ao_bot: float = 0.72,
	include_top: bool = true,
	include_bottom: bool = false
) -> void:
	var hw: float = w * 0.5
	var hd: float = d * 0.5
	var cy: float = cos(yaw)
	var sy: float = sin(yaw)

	var b00: Vector3 = _xf_pt(origin_base, -hw, 0.0, -hd, cy, sy)
	var b10: Vector3 = _xf_pt(origin_base, hw, 0.0, -hd, cy, sy)
	var b11: Vector3 = _xf_pt(origin_base, hw, 0.0, hd, cy, sy)
	var b01: Vector3 = _xf_pt(origin_base, -hw, 0.0, hd, cy, sy)

	var t00: Vector3 = _xf_pt(origin_base, -hw, h, -hd, cy, sy)
	var t10: Vector3 = _xf_pt(origin_base, hw, h, -hd, cy, sy)
	var t11: Vector3 = _xf_pt(origin_base, hw, h, hd, cy, sy)
	var t01: Vector3 = _xf_pt(origin_base, -hw, h, hd, cy, sy)

	var n_nz: Vector3 = _xf_dir(0.0, 0.0, -1.0, cy, sy)
	var n_pz: Vector3 = _xf_dir(0.0, 0.0, 1.0, cy, sy)
	var n_px: Vector3 = _xf_dir(1.0, 0.0, 0.0, cy, sy)
	var n_nx: Vector3 = _xf_dir(-1.0, 0.0, 0.0, cy, sy)

	buf.add_quad(b00, b10, t10, t00, n_nz, _shade_col(col_wall, n_nz, 0.0, ao_bot), _shade_col(col_wall, n_nz, 0.0, ao_bot), _shade_col(col_wall, n_nz, 1.0, ao_bot), _shade_col(col_wall, n_nz, 1.0, ao_bot))
	buf.add_quad(b11, b01, t01, t11, n_pz, _shade_col(col_wall, n_pz, 0.0, ao_bot), _shade_col(col_wall, n_pz, 0.0, ao_bot), _shade_col(col_wall, n_pz, 1.0, ao_bot), _shade_col(col_wall, n_pz, 1.0, ao_bot))
	buf.add_quad(b10, b11, t11, t10, n_px, _shade_col(col_wall, n_px, 0.0, ao_bot), _shade_col(col_wall, n_px, 0.0, ao_bot), _shade_col(col_wall, n_px, 1.0, ao_bot), _shade_col(col_wall, n_px, 1.0, ao_bot))
	buf.add_quad(b01, b00, t00, t01, n_nx, _shade_col(col_wall, n_nx, 0.0, ao_bot), _shade_col(col_wall, n_nx, 0.0, ao_bot), _shade_col(col_wall, n_nx, 1.0, ao_bot), _shade_col(col_wall, n_nx, 1.0, ao_bot))

	if include_top:
		var ct: Color = _shade_col(col_top, Vector3.UP, 1.0, 0.90)
		buf.add_quad(t00, t10, t11, t01, Vector3.UP, ct, ct, ct, ct)
	if include_bottom:
		var cb: Color = _shade_col(col_wall, Vector3.DOWN, 0.0, 0.65)
		buf.add_quad(b00, b01, b11, b10, Vector3.DOWN, cb, cb, cb, cb)


static func _add_tapered_prism(
	buf: _BackdropMeshBuf,
	origin_base: Vector3,
	rbx: float,
	rbz: float,
	rtx: float,
	rtz: float,
	h: float,
	sides: int,
	yaw: float,
	col_bot: Color,
	col_top: Color,
	cap_top: bool = true,
	ao_bot: float = 0.72
) -> void:
	var cy: float = cos(yaw)
	var sy: float = sin(yaw)
	var b_pts: Array[Vector3] = []
	var t_pts: Array[Vector3] = []
	b_pts.resize(sides)
	t_pts.resize(sides)
	for s: int in range(sides):
		var a: float = TAU * float(s) / float(sides) + PI / float(sides)
		var ca: float = cos(a)
		var sa: float = sin(a)
		b_pts[s] = _xf_pt(origin_base, ca * rbx, 0.0, sa * rbz, cy, sy)
		t_pts[s] = _xf_pt(origin_base, ca * rtx, h, sa * rtz, cy, sy)

	for s: int in range(sides):
		var ns: int = (s + 1) % sides
		var mid_a: float = TAU * (float(s) + 0.5) / float(sides) + PI / float(sides)
		var slope_y: float = ((rbx + rbz) - (rtx + rtz)) * 0.5 / maxf(h, 0.5)
		var nrm: Vector3 = _xf_dir(cos(mid_a), clampf(slope_y, -0.4, 0.7), sin(mid_a), cy, sy)
		var cb: Color = _shade_col(col_bot, nrm, 0.0, ao_bot)
		var ct: Color = _shade_col(col_top, nrm, 1.0, ao_bot)
		buf.add_quad(b_pts[s], b_pts[ns], t_pts[ns], t_pts[s], nrm, cb, cb, ct, ct)

	if cap_top and rtx > 0.05 and rtz > 0.05:
		var center_top: Vector3 = origin_base + Vector3(0.0, h, 0.0)
		var cc: Color = _shade_col(col_top, Vector3.UP, 1.0, 0.90)
		for s: int in range(sides):
			var ns: int = (s + 1) % sides
			buf.add_tri(center_top, t_pts[s], t_pts[ns], Vector3.UP, cc, cc, cc)


static func _add_pyramid_cap(
	buf: _BackdropMeshBuf,
	origin_base: Vector3,
	rx: float,
	rz: float,
	h: float,
	sides: int,
	yaw: float,
	col_base: Color,
	col_tip: Color,
	apex_offset: Vector3 = Vector3.ZERO
) -> void:
	var cy: float = cos(yaw)
	var sy: float = sin(yaw)
	var apex: Vector3 = _xf_pt(origin_base, apex_offset.x, h + apex_offset.y, apex_offset.z, cy, sy)
	var ring: Array[Vector3] = []
	ring.resize(sides)
	for s: int in range(sides):
		var a: float = TAU * float(s) / float(sides) + PI / float(sides)
		ring[s] = _xf_pt(origin_base, cos(a) * rx, 0.0, sin(a) * rz, cy, sy)
	for s: int in range(sides):
		var ns: int = (s + 1) % sides
		var mid_a: float = TAU * (float(s) + 0.5) / float(sides) + PI / float(sides)
		var nrm: Vector3 = _xf_dir(cos(mid_a), maxf(0.35, (rx + rz) * 0.5 / maxf(h, 0.5)), sin(mid_a), cy, sy)
		var cb: Color = _shade_col(col_base, nrm, 0.15, 0.78)
		var ct: Color = _shade_col(col_tip, nrm, 1.0, 0.85)
		buf.add_tri(ring[s], ring[ns], apex, nrm, cb, cb, ct)


static func _add_stratified_rock_tier(
	buf: _BackdropMeshBuf,
	origin_base: Vector3,
	rbx: float,
	rbz: float,
	rtx: float,
	rtz: float,
	h: float,
	sides: int,
	yaw: float,
	col_bot: Color,
	col_top: Color,
	col_cap: Color,
	phase: float,
	irr_amp: float = 0.12,
	top_offset: Vector3 = Vector3.ZERO,
	crown_rise: float = 0.0,
	cap_top: bool = true,
	smooth_sides: bool = true,
	ao_bot: float = 0.72,
	ao_top: float = 0.94,
	rim_jitter_y: float = 0.0
) -> void:
	var use_sides: int = maxi(sides, 6)
	var use_h: float = maxf(h, 0.2)
	var cy: float = cos(yaw)
	var sy: float = sin(yaw)
	var b_pts: Array[Vector3] = []
	var t_pts: Array[Vector3] = []
	var tint_mods: Array[float] = []
	b_pts.resize(use_sides)
	t_pts.resize(use_sides)
	tint_mods.resize(use_sides)

	for s: int in range(use_sides):
		var a: float = TAU * float(s) / float(use_sides) + PI / float(use_sides)
		var ca: float = cos(a)
		var sa: float = sin(a)
		var mod_b: float = clampf(1.0 + irr_amp * (0.62 * sin(a * 2.0 + phase) + 0.38 * cos(a * 3.0 - phase * 0.7)), 0.72, 1.32)
		var mod_t: float = clampf(1.0 + irr_amp * (0.58 * sin(a * 2.0 + phase + 0.22) + 0.42 * cos(a * 3.0 - phase * 0.65 + 0.18)), 0.72, 1.32)
		var dy_t: float = rim_jitter_y * (0.65 * sin(a * 2.0 + phase * 1.3) + 0.35 * cos(a * 3.0 - phase * 0.9))
		b_pts[s] = _xf_pt(origin_base, ca * rbx * mod_b, 0.0, sa * rbz * mod_b, cy, sy)
		t_pts[s] = _xf_pt(origin_base, top_offset.x + ca * rtx * mod_t, use_h + dy_t, top_offset.z + sa * rtz * mod_t, cy, sy)
		tint_mods[s] = 1.0 + 0.045 * sin(a * 3.0 + phase * 1.1)

	var c_mid: Vector3 = _xf_pt(origin_base, top_offset.x * 0.5, use_h * 0.5, top_offset.z * 0.5, cy, sy)
	var face_nrms: Array[Vector3] = []
	face_nrms.resize(use_sides)
	for s: int in range(use_sides):
		var ns: int = (s + 1) % use_sides
		var q_mid: Vector3 = (b_pts[s] + b_pts[ns] + t_pts[ns] + t_pts[s]) * 0.25
		var rad_out := Vector3(q_mid.x - c_mid.x, 0.0, q_mid.z - c_mid.z)
		# Opposite of (b[ns]-b[s]) x (t[ns]-b[s]) points outward under CW winding.
		var fn: Vector3 = (t_pts[ns] - b_pts[s]).cross(b_pts[ns] - b_pts[s])
		if rad_out.length_squared() > 1e-6 and fn.dot(rad_out) < 0.0:
			fn = -fn
		face_nrms[s] = _BackdropMeshBuf.safe_norm(fn, _BackdropMeshBuf.safe_norm(rad_out, Vector3.UP))

	var vert_nrms: Array[Vector3] = []
	vert_nrms.resize(use_sides)
	for s: int in range(use_sides):
		var ps: int = (s + use_sides - 1) % use_sides
		if smooth_sides:
			vert_nrms[s] = _BackdropMeshBuf.safe_norm(face_nrms[ps] + face_nrms[s], face_nrms[s])
		else:
			vert_nrms[s] = face_nrms[s]

	for s: int in range(use_sides):
		var ns: int = (s + 1) % use_sides
		var n0: Vector3 = vert_nrms[s] if smooth_sides else face_nrms[s]
		var n1: Vector3 = vert_nrms[ns] if smooth_sides else face_nrms[s]
		var tm_f: float = 0.5 * (tint_mods[s] + tint_mods[ns])
		var tm0: float = tint_mods[s] if smooth_sides else tm_f
		var tm1: float = tint_mods[ns] if smooth_sides else tm_f
		var cb_raw0 := Color(clampf(col_bot.r * tm0, 0.02, 1.0), clampf(col_bot.g * tm0, 0.02, 1.0), clampf(col_bot.b * tm0, 0.02, 1.0), 1.0)
		var cb_raw1 := Color(clampf(col_bot.r * tm1, 0.02, 1.0), clampf(col_bot.g * tm1, 0.02, 1.0), clampf(col_bot.b * tm1, 0.02, 1.0), 1.0)
		var ct_raw0 := Color(clampf(col_top.r * tm0, 0.02, 1.0), clampf(col_top.g * tm0, 0.02, 1.0), clampf(col_top.b * tm0, 0.02, 1.0), 1.0)
		var ct_raw1 := Color(clampf(col_top.r * tm1, 0.02, 1.0), clampf(col_top.g * tm1, 0.02, 1.0), clampf(col_top.b * tm1, 0.02, 1.0), 1.0)
		var cb0: Color = _shade_col(cb_raw0, n0, 0.0, ao_bot)
		var cb1: Color = _shade_col(cb_raw1, n1, 0.0, ao_bot)
		var ct0: Color = _shade_col(ct_raw0, n0, 1.0, ao_bot)
		var ct1: Color = _shade_col(ct_raw1, n1, 1.0, ao_bot)
		buf.add_tri_vn(b_pts[s], b_pts[ns], t_pts[ns], n0, n1, n1, cb0, cb1, ct1)
		buf.add_tri_vn(b_pts[s], t_pts[ns], t_pts[s], n0, n1, n0, cb0, ct1, ct0)

	if cap_top and rtx > 0.05 and rtz > 0.05:
		var center_top: Vector3 = _xf_pt(origin_base, top_offset.x, use_h + crown_rise, top_offset.z, cy, sy)
		var cap_n_c: Vector3 = Vector3.UP
		var rim_nrms: Array[Vector3] = []
		rim_nrms.resize(use_sides)
		for s: int in range(use_sides):
			if crown_rise > 0.01:
				var rim_d := Vector3(t_pts[s].x - center_top.x, 0.0, t_pts[s].z - center_top.z)
				var h_dist: float = maxf(rim_d.length(), 0.25)
				var slp: float = clampf(crown_rise / h_dist, 0.0, 0.65)
				rim_nrms[s] = _BackdropMeshBuf.safe_norm(Vector3.UP + (rim_d / h_dist) * slp, Vector3.UP)
			else:
				rim_nrms[s] = Vector3.UP
		var c_center: Color = _shade_col(col_cap, cap_n_c, 1.0, ao_top)
		var rim_base: Color = col_cap.lerp(col_top, 0.22)
		for s: int in range(use_sides):
			var ns: int = (s + 1) % use_sides
			var cr0: Color = _shade_col(rim_base, rim_nrms[s], 0.92, ao_top)
			var cr1: Color = _shade_col(rim_base, rim_nrms[ns], 0.92, ao_top)
			buf.add_tri_vn(center_top, t_pts[s], t_pts[ns], cap_n_c, rim_nrms[s], rim_nrms[ns], c_center, cr0, cr1)


static func _add_hip_roof(
	buf: _BackdropMeshBuf,
	origin_eave: Vector3,
	w: float,
	d: float,
	ridge_h: float,
	yaw: float,
	col_roof: Color,
	overhang: float = 0.75
) -> void:
	var hw: float = w * 0.5 + overhang
	var hd: float = d * 0.5 + overhang
	var r_hw: float = maxf(0.15, hw - hd * 0.72) if w >= d else 0.12
	var r_hd: float = maxf(0.15, hd - hw * 0.72) if d > w else 0.12
	var cy: float = cos(yaw)
	var sy: float = sin(yaw)

	var e00: Vector3 = _xf_pt(origin_eave, -hw, 0.0, -hd, cy, sy)
	var e10: Vector3 = _xf_pt(origin_eave, hw, 0.0, -hd, cy, sy)
	var e11: Vector3 = _xf_pt(origin_eave, hw, 0.0, hd, cy, sy)
	var e01: Vector3 = _xf_pt(origin_eave, -hw, 0.0, hd, cy, sy)

	var r00: Vector3 = _xf_pt(origin_eave, -r_hw, ridge_h, -r_hd, cy, sy)
	var r10: Vector3 = _xf_pt(origin_eave, r_hw, ridge_h, -r_hd, cy, sy)
	var r11: Vector3 = _xf_pt(origin_eave, r_hw, ridge_h, r_hd, cy, sy)
	var r01: Vector3 = _xf_pt(origin_eave, -r_hw, ridge_h, r_hd, cy, sy)

	var n_nz: Vector3 = _xf_dir(0.0, 0.68, -0.73, cy, sy)
	var n_pz: Vector3 = _xf_dir(0.0, 0.68, 0.73, cy, sy)
	var n_px: Vector3 = _xf_dir(0.73, 0.68, 0.0, cy, sy)
	var n_nx: Vector3 = _xf_dir(-0.73, 0.68, 0.0, cy, sy)

	buf.add_quad(e00, e10, r10, r00, n_nz, _shade_col(col_roof, n_nz, 0.1, 0.76), _shade_col(col_roof, n_nz, 0.1, 0.76), _shade_col(col_roof, n_nz, 1.0, 0.82), _shade_col(col_roof, n_nz, 1.0, 0.82))
	buf.add_quad(e11, e01, r01, r11, n_pz, _shade_col(col_roof, n_pz, 0.1, 0.76), _shade_col(col_roof, n_pz, 0.1, 0.76), _shade_col(col_roof, n_pz, 1.0, 0.82), _shade_col(col_roof, n_pz, 1.0, 0.82))
	buf.add_quad(e10, e11, r11, r10, n_px, _shade_col(col_roof, n_px, 0.1, 0.76), _shade_col(col_roof, n_px, 0.1, 0.76), _shade_col(col_roof, n_px, 1.0, 0.82), _shade_col(col_roof, n_px, 1.0, 0.82))
	buf.add_quad(e01, e00, r00, r01, n_nx, _shade_col(col_roof, n_nx, 0.1, 0.76), _shade_col(col_roof, n_nx, 0.1, 0.76), _shade_col(col_roof, n_nx, 1.0, 0.82), _shade_col(col_roof, n_nx, 1.0, 0.82))
	var cap_c: Color = _shade_col(col_roof, Vector3.UP, 1.0, 0.90)
	buf.add_quad(r00, r10, r11, r01, Vector3.UP, cap_c, cap_c, cap_c, cap_c)


static func _add_gable_roof(
	roof_buf: _BackdropMeshBuf,
	arch_buf: _BackdropMeshBuf,
	origin_eave: Vector3,
	w: float,
	d: float,
	ridge_h: float,
	yaw: float,
	col_roof: Color,
	col_gable: Color,
	overhang: float = 0.7
) -> void:
	var hw: float = w * 0.5 + overhang
	var hd: float = d * 0.5 + overhang
	var w_hw: float = w * 0.5
	var w_hd: float = d * 0.5
	var cy: float = cos(yaw)
	var sy: float = sin(yaw)

	# Ridge runs along local X axis
	var e00: Vector3 = _xf_pt(origin_eave, -hw, 0.0, -hd, cy, sy)
	var e10: Vector3 = _xf_pt(origin_eave, hw, 0.0, -hd, cy, sy)
	var e11: Vector3 = _xf_pt(origin_eave, hw, 0.0, hd, cy, sy)
	var e01: Vector3 = _xf_pt(origin_eave, -hw, 0.0, hd, cy, sy)
	var r0: Vector3 = _xf_pt(origin_eave, -hw, ridge_h, 0.0, cy, sy)
	var r1: Vector3 = _xf_pt(origin_eave, hw, ridge_h, 0.0, cy, sy)

	var n_nz: Vector3 = _xf_dir(0.0, hd, -ridge_h, cy, sy)
	var n_pz: Vector3 = _xf_dir(0.0, hd, ridge_h, cy, sy)
	roof_buf.add_quad(e00, e10, r1, r0, n_nz, _shade_col(col_roof, n_nz, 0.15, 0.76), _shade_col(col_roof, n_nz, 0.15, 0.76), _shade_col(col_roof, n_nz, 1.0, 0.84), _shade_col(col_roof, n_nz, 1.0, 0.84))
	roof_buf.add_quad(e11, e01, r0, r1, n_pz, _shade_col(col_roof, n_pz, 0.15, 0.76), _shade_col(col_roof, n_pz, 0.15, 0.76), _shade_col(col_roof, n_pz, 1.0, 0.84), _shade_col(col_roof, n_pz, 1.0, 0.84))

	# Triangular masonry gable ends
	var g_l0: Vector3 = _xf_pt(origin_eave, -w_hw, 0.0, -w_hd, cy, sy)
	var g_l1: Vector3 = _xf_pt(origin_eave, -w_hw, 0.0, w_hd, cy, sy)
	var g_lt: Vector3 = _xf_pt(origin_eave, -w_hw, ridge_h - 0.1, 0.0, cy, sy)
	var n_nx: Vector3 = _xf_dir(-1.0, 0.0, 0.0, cy, sy)
	var cl: Color = _shade_col(col_gable, n_nx, 0.82, 0.80)
	arch_buf.add_tri(g_l1, g_l0, g_lt, n_nx, cl, cl, _shade_col(col_gable, n_nx, 1.0, 0.85))

	var g_r0: Vector3 = _xf_pt(origin_eave, w_hw, 0.0, -w_hd, cy, sy)
	var g_r1: Vector3 = _xf_pt(origin_eave, w_hw, 0.0, w_hd, cy, sy)
	var g_rt: Vector3 = _xf_pt(origin_eave, w_hw, ridge_h - 0.1, 0.0, cy, sy)
	var n_px: Vector3 = _xf_dir(1.0, 0.0, 0.0, cy, sy)
	var cr: Color = _shade_col(col_gable, n_px, 0.82, 0.80)
	arch_buf.add_tri(g_r0, g_r1, g_rt, n_px, cr, cr, _shade_col(col_gable, n_px, 1.0, 0.85))


static func _add_window_quad(
	buf: _BackdropMeshBuf,
	origin_base: Vector3,
	lx: float,
	ly: float,
	lz: float,
	win_w: float,
	win_h: float,
	face_axis: int,
	yaw: float,
	col: Color
) -> void:
	var cy: float = cos(yaw)
	var sy: float = sin(yaw)
	var hw: float = win_w * 0.5
	var hh: float = win_h * 0.5
	if face_axis == 0:
		# +Z face
		var n: Vector3 = _xf_dir(0.0, 0.0, 1.0, cy, sy)
		buf.add_quad(
			_xf_pt(origin_base, lx - hw, ly - hh, lz, cy, sy),
			_xf_pt(origin_base, lx + hw, ly - hh, lz, cy, sy),
			_xf_pt(origin_base, lx + hw, ly + hh, lz, cy, sy),
			_xf_pt(origin_base, lx - hw, ly + hh, lz, cy, sy),
			n, col, col, col, col
		)
	elif face_axis == 1:
		# -Z face
		var n1: Vector3 = _xf_dir(0.0, 0.0, -1.0, cy, sy)
		buf.add_quad(
			_xf_pt(origin_base, lx + hw, ly - hh, lz, cy, sy),
			_xf_pt(origin_base, lx - hw, ly - hh, lz, cy, sy),
			_xf_pt(origin_base, lx - hw, ly + hh, lz, cy, sy),
			_xf_pt(origin_base, lx + hw, ly + hh, lz, cy, sy),
			n1, col, col, col, col
		)
	elif face_axis == 2:
		# +X face
		var n2: Vector3 = _xf_dir(1.0, 0.0, 0.0, cy, sy)
		buf.add_quad(
			_xf_pt(origin_base, lx, ly - hh, lz + hw, cy, sy),
			_xf_pt(origin_base, lx, ly - hh, lz - hw, cy, sy),
			_xf_pt(origin_base, lx, ly + hh, lz - hw, cy, sy),
			_xf_pt(origin_base, lx, ly + hh, lz + hw, cy, sy),
			n2, col, col, col, col
		)
	else:
		# -X face
		var n3: Vector3 = _xf_dir(-1.0, 0.0, 0.0, cy, sy)
		buf.add_quad(
			_xf_pt(origin_base, lx, ly - hh, lz - hw, cy, sy),
			_xf_pt(origin_base, lx, ly - hh, lz + hw, cy, sy),
			_xf_pt(origin_base, lx, ly + hh, lz + hw, cy, sy),
			_xf_pt(origin_base, lx, ly + hh, lz - hw, cy, sy),
			n3, col, col, col, col
		)


static func _place_villa(
	ctx: Dictionary,
	wx: float,
	wz: float,
	w: float,
	d: float,
	h: float,
	yaw: float,
	col_wall: Color,
	col_plinth: Color,
	col_roof: Color,
	col_win_dark: Color,
	col_win_lit: Color,
	hip_roof: bool,
	roof_pitch: float = 0.44
) -> bool:
	var pad: float = maxf(w, d) * 0.62
	if _is_in_exclusion(ctx, wx, wz, pad):
		return false
	var gy: float = _sample_footprint_min_y(ctx, wx, wz, w * 0.45, d * 0.45)
	if gy < float(ctx.get("min_dry_land_y", -10000.0)):
		return false
	var total_h: float = h + minf(w, d) * roof_pitch
	var allowed_h: float = _resolve_allowed_height(ctx, wx, wz, gy, total_h, 5.0)
	if allowed_h < 0.0:
		return false
	var scale_h: float = clampf(allowed_h / maxf(total_h, 1.0), 0.45, 1.0)
	var use_h: float = h * scale_h
	var ridge_h: float = clampf(minf(w, d) * roof_pitch * scale_h, 2.2, 8.5)

	var rng: RandomNumberGenerator = ctx["rng"] as RandomNumberGenerator
	var arch_buf: _BackdropMeshBuf = ctx["arch"] as _BackdropMeshBuf
	var roof_buf: _BackdropMeshBuf = ctx["roof"] as _BackdropMeshBuf
	var glow_buf: _BackdropMeshBuf = ctx["glow"] as _BackdropMeshBuf

	var wall_c: Color = _vary_col(col_wall, rng, 0.055)
	var plinth_c: Color = _vary_col(col_plinth, rng, 0.04)
	var roof_c: Color = _vary_col(col_roof, rng, 0.06)

	# Grounded foundation skirt (-12m below minimum sampled terrain)
	var skirt_depth: float = 12.0
	_add_box(arch_buf, Vector3(wx, gy - skirt_depth, wz), w + 0.7, skirt_depth + 1.4, d + 0.7, yaw, plinth_c, plinth_c, 0.62, true)
	# Main masonry volume
	_add_box(arch_buf, Vector3(wx, gy + 1.1, wz), w, use_h - 1.1, d, yaw, wall_c, wall_c, 0.76, false)
	# Cornice belt trim at eaves
	_add_box(roof_buf, Vector3(wx, gy + use_h - 0.65, wz), w + 0.55, 0.7, d + 0.55, yaw, plinth_c.lightened(0.08), plinth_c.lightened(0.12), 0.82, true)

	# Roof
	if hip_roof:
		_add_hip_roof(roof_buf, Vector3(wx, gy + use_h, wz), w, d, ridge_h, yaw, roof_c, 0.75)
	else:
		_add_gable_roof(roof_buf, arch_buf, Vector3(wx, gy + use_h, wz), w, d, ridge_h, yaw, roof_c, wall_c, 0.70)

	# Chimney stack on ~55% of villas
	if rng.randf() < 0.55:
		var ch_x: float = rng.randf_range(-w * 0.25, w * 0.25)
		var ch_z: float = rng.randf_range(-d * 0.22, d * 0.22)
		var ch_base: Vector3 = _xf_pt(Vector3(wx, gy + use_h + ridge_h * 0.45, wz), ch_x, 0.0, ch_z, cos(yaw), sin(yaw))
		_add_box(arch_buf, ch_base, 1.35, ridge_h * 0.75 + 1.4, 1.35, yaw, plinth_c, plinth_c.darkened(0.15), 0.78, true)

	# Recessed dark window bays & occasional warm lit windows
	var wy: float = gy + use_h * 0.64
	var w_cnt: int = 2 if w >= 12.0 else 1
	for wi: int in range(w_cnt):
		var lx: float = 0.0 if w_cnt == 1 else lerpf(-w * 0.24, w * 0.24, float(wi))
		var lit_front: bool = rng.randf() < 0.34
		var lit_back: bool = rng.randf() < 0.28
		_add_window_quad(glow_buf if lit_front else arch_buf, Vector3(wx, 0.0, wz), lx, wy, d * 0.5 + 0.09, 1.45, 2.2, 0, yaw, col_win_lit if lit_front else col_win_dark)
		_add_window_quad(glow_buf if lit_back else arch_buf, Vector3(wx, 0.0, wz), lx, wy, -(d * 0.5 + 0.09), 1.45, 2.2, 1, yaw, col_win_lit if lit_back else col_win_dark)

	var counts: Dictionary = ctx["counts"] as Dictionary
	counts["villas"] = int(counts["villas"]) + 1
	return true


static func _place_watchtower(
	ctx: Dictionary,
	wx: float,
	wz: float,
	width: float,
	height: float,
	yaw: float,
	col_wall: Color,
	col_trim: Color,
	col_roof: Color,
	col_glow: Color,
	has_brazier_crown: bool,
	steep_spire: bool = false
) -> bool:
	if _is_in_exclusion(ctx, wx, wz, width * 0.75):
		return false
	var gy: float = _sample_footprint_min_y(ctx, wx, wz, width * 0.5, width * 0.5)
	if gy < float(ctx.get("min_dry_land_y", -10000.0)):
		return false
	var cap_h: float = width * (1.25 if steep_spire else 0.75) if not has_brazier_crown else 3.2
	var allowed_h: float = _resolve_allowed_height(ctx, wx, wz, gy, height + cap_h, 8.0)
	if allowed_h < 0.0:
		return false
	var use_h: float = minf(height, maxf(8.0, allowed_h - cap_h))

	var arch_buf: _BackdropMeshBuf = ctx["arch"] as _BackdropMeshBuf
	var roof_buf: _BackdropMeshBuf = ctx["roof"] as _BackdropMeshBuf
	var glow_buf: _BackdropMeshBuf = ctx["glow"] as _BackdropMeshBuf

	# Grounded battered base skirt (-14m below sampled ground)
	_add_tapered_prism(arch_buf, Vector3(wx, gy - 14.0, wz), width * 0.80, width * 0.80, width * 0.68, width * 0.68, 17.5, 4, yaw, col_trim, col_wall, true, 0.64)
	# Main slightly tapered tower shaft
	_add_tapered_prism(arch_buf, Vector3(wx, gy + 3.2, wz), width * 0.66, width * 0.66, width * 0.56, width * 0.56, use_h - 3.2, 4, yaw, col_wall, col_wall.lightened(0.05), true, 0.76)
	# Mid stringcourse band
	_add_box(roof_buf, Vector3(wx, gy + use_h * 0.56, wz), width * 0.94, 0.9, width * 0.94, yaw, col_trim, col_trim.lightened(0.1), 0.80, true)
	# Corbelled parapet crown
	var crown_w: float = width * 1.12
	_add_box(roof_buf, Vector3(wx, gy + use_h - 1.4, wz), crown_w, 1.8, crown_w, yaw, col_trim, col_trim.lightened(0.08), 0.78, true)

	# 4 corner merlon crenellations
	var cy: float = cos(yaw)
	var sy: float = sin(yaw)
	var m_off: float = crown_w * 0.38
	for sx: float in [-1.0, 1.0]:
		for sz: float in [-1.0, 1.0]:
			var mp: Vector3 = _xf_pt(Vector3(wx, gy + use_h + 0.35, wz), sx * m_off, 0.0, sz * m_off, cy, sy)
			_add_box(roof_buf, mp, crown_w * 0.24, 1.6, crown_w * 0.24, yaw, col_trim.lightened(0.05), col_trim.lightened(0.12), 0.82, true)

	# Upper recessed belfry / arrow-slit windows on 4 sides
	var belfry_y: float = gy + use_h - 4.2
	var face_d: float = width * 0.42 + 0.14
	var dark_arch: Color = col_wall.darkened(0.55)
	for axis: int in range(4):
		var lx: float = face_d if axis == 2 else (-face_d if axis == 3 else 0.0)
		var lz: float = face_d if axis == 0 else (-face_d if axis == 1 else 0.0)
		_add_window_quad(arch_buf, Vector3(wx, 0.0, wz), lx, belfry_y, lz, width * 0.28, 3.2, axis, yaw, dark_arch)

	if has_brazier_crown:
		# Glowing beacon brazier atop the parapet
		_add_box(roof_buf, Vector3(wx, gy + use_h + 0.4, wz), width * 0.42, 1.1, width * 0.42, yaw, col_trim.darkened(0.25), col_trim.darkened(0.15), 0.75, true)
		_add_pyramid_cap(glow_buf, Vector3(wx, gy + use_h + 1.45, wz), width * 0.28, width * 0.28, 2.3, 4, yaw, col_glow, col_glow.lightened(0.25))
	else:
		# Pyramidal roof cap + warm belfry lantern glow
		_add_pyramid_cap(roof_buf, Vector3(wx, gy + use_h + 0.4, wz), crown_w * 0.76, crown_w * 0.76, cap_h, 4, yaw, col_roof, col_roof.lightened(0.14))
		_add_box(glow_buf, Vector3(wx, belfry_y - 0.8, wz), width * 0.26, 1.8, width * 0.26, yaw, col_glow, col_glow, 0.95, true)

	var counts: Dictionary = ctx["counts"] as Dictionary
	counts["towers"] = int(counts["towers"]) + 1
	return true


static func _place_multi_arch_aqueduct(
	ctx: Dictionary,
	pos_a: Vector2,
	pos_b: Vector2,
	curve_mid_offset: Vector2,
	spans: int,
	deck_above_avg_m: float,
	width: float,
	col_stone: Color,
	col_coping: Color,
	iron_viaduct: bool = false
) -> int:
	var arch_buf: _BackdropMeshBuf = ctx["arch"] as _BackdropMeshBuf
	var roof_buf: _BackdropMeshBuf = ctx["roof"] as _BackdropMeshBuf
	var pts: Array[Vector2] = []
	pts.resize(spans + 1)
	var avg_gy: float = 0.0
	var gys: PackedFloat32Array = PackedFloat32Array()
	gys.resize(spans + 1)
	var valid_pts: int = 0
	for k: int in range(spans + 1):
		var t: float = float(k) / float(spans)
		var p: Vector2 = pos_a.lerp(pos_b, t) + curve_mid_offset * (4.0 * t * (1.0 - t))
		pts[k] = p
		var gy: float = _sample_ground_y(ctx, p.x, p.y)
		gys[k] = gy
		avg_gy += gy
		valid_pts += 1
	avg_gy /= float(maxi(valid_pts, 1))
	var max_gy: float = gys[0]
	for k: int in range(spans + 1):
		max_gy = maxf(max_gy, gys[k])
	# Keep aqueduct/viaduct deck graceful on sloped hillsides (avoid towering 40m above valley floor)
	var deck_y: float = minf(avg_gy + deck_above_avg_m + 5.0, max_gy + 6.5)
	deck_y = maxf(deck_y, avg_gy + maxf(9.0, deck_above_avg_m * 0.72))

	var built_spans: int = 0
	var first_built_k: int = -1
	var last_built_k: int = -1
	var first_yaw: float = 0.0
	var last_yaw: float = 0.0
	var pier_w: float = width * 0.62
	var pier_d: float = width * 1.18

	for k: int in range(spans):
		var p0: Vector2 = pts[k]
		var p1: Vector2 = pts[k + 1]
		var mid: Vector2 = (p0 + p1) * 0.5
		if _is_in_exclusion(ctx, mid.x, mid.y, width * 1.4):
			continue
		if _is_in_exclusion(ctx, p0.x, p0.y, width) or _is_in_exclusion(ctx, p1.x, p1.y, width):
			continue
		var min_gy: float = minf(gys[k], gys[k + 1])
		if min_gy < float(ctx.get("min_dry_land_y", -10000.0)):
			continue
		var allow_h: float = _resolve_allowed_height(ctx, mid.x, mid.y, min_gy, deck_y + 2.6 - min_gy, 8.0)
		if allow_h < 0.0:
			continue

		var seg: Vector2 = p1 - p0
		var span_len: float = seg.length()
		if span_len < 6.0:
			continue
		var yaw: float = atan2(seg.y, seg.x)
		var local_deck_y: float = maxf(deck_y, maxf(gys[k], gys[k + 1]) + 4.5)
		var arch_clear_w: float = maxf(3.0, span_len - pier_w)
		var arch_r: float = minf(arch_clear_w * 0.46, 7.2)
		var spring_y: float = local_deck_y - arch_r - 2.0

		if first_built_k < 0:
			first_built_k = k
			first_yaw = yaw
		last_built_k = k + 1
		last_yaw = yaw

		# Grounded pier at p0 (and final end pier at p1 on last span)
		var pier_indices: Array[int] = [k]
		if k == spans - 1:
			pier_indices.append(k + 1)
		for pi: int in pier_indices:
			var pp: Vector2 = pts[pi]
			var pgy: float = _sample_footprint_min_y(ctx, pp.x, pp.y, pier_w * 0.6, pier_d * 0.6)
			var p_bot: float = pgy - 18.0
			var p_h: float = maxf(4.0, spring_y - p_bot)
			_add_box(arch_buf, Vector3(pp.x, p_bot, pp.y), pier_w, p_h, pier_d, yaw, col_stone, col_stone, 0.66, true)
			# Battered plinth & impost capital
			_add_box(arch_buf, Vector3(pp.x, p_bot, pp.y), pier_w + 1.1, 20.5, pier_d + 1.1, yaw, col_stone.darkened(0.10), col_stone.darkened(0.05), 0.62, true)
			_add_box(roof_buf, Vector3(pp.x, spring_y - 0.5, pp.y), pier_w + 0.9, 1.0, pier_d + 0.9, yaw, col_coping, col_coping.lightened(0.08), 0.80, true)

		# Segmented semicircular arch with REAL open daylight void underneath (5 voussoir segments!)
		var arch_segs: int = 5
		var cy: float = cos(yaw)
		var sy: float = sin(yaw)
		var target_arch_buf: _BackdropMeshBuf = roof_buf if iron_viaduct else arch_buf
		var arch_col: Color = col_coping if iron_viaduct else col_stone.lightened(0.05)
		for as_i: int in range(arch_segs):
			var a0: float = PI * (1.0 - float(as_i) / float(arch_segs))
			var a1: float = PI * (1.0 - float(as_i + 1) / float(arch_segs))
			var x0_l: float = cos(a0) * (arch_clear_w * 0.5)
			var y0_l: float = spring_y + sin(a0) * arch_r
			var x1_l: float = cos(a1) * (arch_clear_w * 0.5)
			var y1_l: float = spring_y + sin(a1) * arch_r
			var top_y: float = local_deck_y
			var hw_z: float = width * 0.48

			# Front & back spandrel wall quads from arch curve up to local_deck_y
			var f0: Vector3 = _xf_pt(Vector3(mid.x, y0_l, mid.y), x0_l, 0.0, hw_z, cy, sy)
			var f1: Vector3 = _xf_pt(Vector3(mid.x, y1_l, mid.y), x1_l, 0.0, hw_z, cy, sy)
			var ft1: Vector3 = _xf_pt(Vector3(mid.x, top_y, mid.y), x1_l, 0.0, hw_z, cy, sy)
			var ft0: Vector3 = _xf_pt(Vector3(mid.x, top_y, mid.y), x0_l, 0.0, hw_z, cy, sy)
			var n_f: Vector3 = _xf_dir(0.0, 0.0, 1.0, cy, sy)
			target_arch_buf.add_quad(f0, f1, ft1, ft0, n_f, _shade_col(arch_col, n_f, 0.35, 0.74), _shade_col(arch_col, n_f, 0.35, 0.74), _shade_col(arch_col, n_f, 0.95, 0.80), _shade_col(arch_col, n_f, 0.95, 0.80))

			var b0: Vector3 = _xf_pt(Vector3(mid.x, y0_l, mid.y), x0_l, 0.0, -hw_z, cy, sy)
			var b1: Vector3 = _xf_pt(Vector3(mid.x, y1_l, mid.y), x1_l, 0.0, -hw_z, cy, sy)
			var bt1: Vector3 = _xf_pt(Vector3(mid.x, top_y, mid.y), x1_l, 0.0, -hw_z, cy, sy)
			var bt0: Vector3 = _xf_pt(Vector3(mid.x, top_y, mid.y), x0_l, 0.0, -hw_z, cy, sy)
			var n_b: Vector3 = _xf_dir(0.0, 0.0, -1.0, cy, sy)
			target_arch_buf.add_quad(b1, b0, bt0, bt1, n_b, _shade_col(arch_col, n_b, 0.35, 0.74), _shade_col(arch_col, n_b, 0.35, 0.74), _shade_col(arch_col, n_b, 0.95, 0.80), _shade_col(arch_col, n_b, 0.95, 0.80))

			# Arch intrados (underside vault soffit)
			var n_in: Vector3 = _xf_dir(-cos((a0 + a1) * 0.5), -sin((a0 + a1) * 0.5), 0.0, cy, sy)
			var c_sof: Color = _shade_col(arch_col.darkened(0.22), n_in, 0.2, 0.65)
			target_arch_buf.add_quad(f0, b0, b1, f1, n_in, c_sof, c_sof, c_sof, c_sof)

		# Projecting cornice & twin channel parapet walls across the top
		_add_box(roof_buf, Vector3(mid.x, local_deck_y - 0.1, mid.y), span_len + 0.4, 0.9, width + 1.1, yaw, col_coping, col_coping.lightened(0.08), 0.82, true)
		var para_z: float = width * 0.46
		var p_front: Vector3 = _xf_pt(Vector3(mid.x, local_deck_y + 0.75, mid.y), 0.0, 0.0, para_z, cy, sy)
		var p_back: Vector3 = _xf_pt(Vector3(mid.x, local_deck_y + 0.75, mid.y), 0.0, 0.0, -para_z, cy, sy)
		_add_box(roof_buf, p_front, span_len + 0.2, 1.45, 0.85, yaw, col_coping, col_coping.lightened(0.12), 0.86, true)
		_add_box(roof_buf, p_back, span_len + 0.2, 1.45, 0.85, yaw, col_coping, col_coping.lightened(0.12), 0.86, true)

		built_spans += 1

	# Anchor BOTH endpoints solidly into stepped battered stone abutment piers descending -24m
	# into the hillside with sculpted cornice & hipped cap so NO aqueduct/viaduct ends in a plain box!
	if built_spans > 0 and first_built_k >= 0 and last_built_k >= 0:
		var abut_endpoints: Array[Array] = [
			[pts[first_built_k], first_yaw, -1.0],
			[pts[last_built_k], last_yaw, 1.0],
		]
		for ae: Array in abut_endpoints:
			var ap: Vector2 = ae[0] as Vector2
			var ayaw: float = float(ae[1])
			var asign: float = float(ae[2])
			var aw: float = width * 1.48
			var ad: float = width * 1.38
			var agy: float = _sample_footprint_min_y(ctx, ap.x, ap.y, aw * 0.65, ad * 0.65)
			var atop_y: float = maxf(deck_y + 1.35, agy + 5.5)
			var abot_y: float = agy - 24.0
			var ah: float = maxf(8.0, atop_y - abot_y)
			# Battered lower plinth + tapered stone abutment pier + coping cornice + low hipped stone cap
			_add_tapered_prism(arch_buf, Vector3(ap.x, abot_y, ap.y), aw * 0.86, ad * 0.86, aw * 0.72, ad * 0.72, 25.5, 4, ayaw, col_stone.darkened(0.12), col_stone.darkened(0.05), true, 0.60)
			_add_box(arch_buf, Vector3(ap.x, abot_y, ap.y), aw, ah, ad, ayaw, col_stone, col_stone.lightened(0.04), 0.68, true)
			_add_box(roof_buf, Vector3(ap.x, atop_y - 0.2, ap.y), aw + 0.9, 0.95, ad + 0.9, ayaw, col_coping, col_coping.lightened(0.10), 0.82, true)
			_add_hip_roof(roof_buf, Vector3(ap.x, atop_y + 0.70, ap.y), aw + 0.4, ad + 0.4, 2.0, ayaw, col_coping.darkened(0.06), 0.35)
			# Terraced hillside wing-wall buttress stepping smoothly down into the terrain behind the abutment
			var cy_a: float = cos(ayaw)
			var sy_a: float = sin(ayaw)
			var wing_p: Vector3 = _xf_pt(Vector3(ap.x, abot_y, ap.y), asign * (aw * 0.74), 0.0, 0.0, cy_a, sy_a)
			var wing_h: float = maxf(6.0, (deck_y - 2.6) - abot_y)
			_add_box(arch_buf, wing_p, aw * 0.82, wing_h, ad * 0.72, ayaw, col_stone.darkened(0.06), col_coping, 0.64, true)

	var counts: Dictionary = ctx["counts"] as Dictionary
	if iron_viaduct:
		counts["viaduct_spans"] = int(counts["viaduct_spans"]) + built_spans
	else:
		counts["aqueduct_spans"] = int(counts["aqueduct_spans"]) + built_spans
	return built_spans


static func _place_terrace_wall(
	ctx: Dictionary,
	pos_a: Vector2,
	pos_b: Vector2,
	segments: int,
	height: float,
	thickness: float,
	col_wall: Color,
	col_coping: Color,
	crenellated: bool = false
) -> int:
	var arch_buf: _BackdropMeshBuf = ctx["arch"] as _BackdropMeshBuf
	var roof_buf: _BackdropMeshBuf = ctx["roof"] as _BackdropMeshBuf
	var placed: int = 0
	for s: int in range(segments):
		var t0: float = float(s) / float(segments)
		var t1: float = float(s + 1) / float(segments)
		var p0: Vector2 = pos_a.lerp(pos_b, t0)
		var p1: Vector2 = pos_a.lerp(pos_b, t1)
		var mid: Vector2 = (p0 + p1) * 0.5
		if _is_in_exclusion(ctx, mid.x, mid.y, thickness + 2.0):
			continue
		var gy: float = minf(_sample_ground_y(ctx, p0.x, p0.y), minf(_sample_ground_y(ctx, mid.x, mid.y), _sample_ground_y(ctx, p1.x, p1.y)))
		if gy < float(ctx.get("min_dry_land_y", -10000.0)):
			continue
		var allow_h: float = _resolve_allowed_height(ctx, mid.x, mid.y, gy, height + 1.5, 2.0)
		if allow_h < 0.0:
			continue
		var use_h: float = minf(height, allow_h)
		var seg_v: Vector2 = p1 - p0
		var seg_l: float = seg_v.length() + 0.8
		var yaw: float = atan2(seg_v.y, seg_v.x)
		var skirt: float = 42.0 if float(ctx.get("base_y", 0.0)) >= 120.0 else 22.0
		_add_box(arch_buf, Vector3(mid.x, gy - skirt, mid.y), seg_l, skirt + use_h, thickness, yaw, col_wall, col_wall, 0.64, true)
		_add_box(roof_buf, Vector3(mid.x, gy + use_h - 0.1, mid.y), seg_l + 0.2, 0.65, thickness + 0.45, yaw, col_coping, col_coping.lightened(0.08), 0.82, true)
		if crenellated:
			var m_cnt: int = maxi(2, int(seg_l / 6.5))
			var cy: float = cos(yaw)
			var sy: float = sin(yaw)
			for mi: int in range(m_cnt):
				var frac: float = (float(mi) + 0.5) / float(m_cnt) - 0.5
				var mp: Vector3 = _xf_pt(Vector3(mid.x, gy + use_h + 0.5, mid.y), frac * (seg_l - 2.0), 0.0, 0.0, cy, sy)
				_add_box(roof_buf, mp, 2.2, 1.65, thickness * 0.82, yaw, col_coping.lightened(0.04), col_coping.lightened(0.1), 0.84, true)
		placed += 1
	var counts: Dictionary = ctx["counts"] as Dictionary
	counts["terrace_walls"] = int(counts["terrace_walls"]) + placed
	return placed


static func _place_mesa_or_crag(
	ctx: Dictionary,
	wx: float,
	wz: float,
	rx: float,
	rz: float,
	height: float,
	yaw: float,
	style: String,
	col_base: Color,
	col_mid: Color,
	col_top: Color,
	col_glow: Color = Color(1.0, 0.35, 0.08, 1.0)
) -> bool:
	if _is_in_exclusion(ctx, wx, wz, maxf(rx, rz) + 4.0, ""):
		return false
	if _is_in_corridor_exclusion(ctx, wx, wz, maxf(rx, rz) * 1.24 + 4.0, "mesa"):
		return false
	var gy: float = _sample_footprint_min_y(ctx, wx, wz, rx * 0.65, rz * 0.65)
	var min_cliff_y: float = float(ctx.get("min_dry_land_y", -10000.0)) - 3.0 if style == "coastal_cliff" else float(ctx.get("min_dry_land_y", -10000.0))
	if gy < min_cliff_y:
		return false
	var allow_h: float = _resolve_allowed_height(ctx, wx, wz, gy, height, 10.0)
	if allow_h < 0.0:
		return false
	var use_h: float = minf(height, allow_h)
	var cliff_buf: _BackdropMeshBuf = ctx["cliff"] as _BackdropMeshBuf
	var glow_buf: _BackdropMeshBuf = ctx["glow"] as _BackdropMeshBuf
	var rng: RandomNumberGenerator = ctx["rng"] as RandomNumberGenerator
	var skirt: float = 18.0

	if style == "sandstone_mesa":
		# Sculpted BotW limestone escarpment and terraced hillside knoll using
		# 12-sided smooth irregular travertine ledges and rounded grassy shoulders.
		var cy: float = cos(yaw)
		var sy: float = sin(yaw)
		var ph: float = rng.randf_range(0.0, TAU)
		var col_turf := Color(0.31, 0.45, 0.22, 1.0)
		var col_turf_sun := Color(0.41, 0.52, 0.26, 1.0)
		var col_talus: Color = col_base.lerp(col_mid, 0.36)
		var col_edge_moss: Color = col_top.lerp(col_turf, 0.52)
		# Broad sloped limestone talus apron hugging the hillside
		var h0: float = skirt + use_h * 0.44
		_add_stratified_rock_tier(cliff_buf, Vector3(wx, gy - skirt, wz), rx * 1.26, rz * 1.14, rx * 0.88, rz * 0.78, h0, 12, yaw, col_talus.darkened(0.05), col_mid, col_mid.lerp(col_top, 0.4), ph, 0.13, Vector3.ZERO, 0.0, true, true, 0.76, 0.92, use_h * 0.025)
		# Stepped sun-warmed travertine escarpment bench offset gently uphill (crisp faceted limestone ledge)
		var y1: float = gy - skirt + h0 - 2.0
		var mid_off: Vector3 = _xf_pt(Vector3.ZERO, -rx * 0.07, 0.0, -rz * 0.05, cy, sy)
		var h1: float = use_h * 0.34 + 2.0
		_add_stratified_rock_tier(cliff_buf, Vector3(wx + mid_off.x, y1, wz + mid_off.z), rx * 0.84, rz * 0.74, rx * 0.64, rz * 0.55, h1, 12, yaw + 0.18, col_mid, col_top, col_edge_moss, ph + 0.8, 0.12, mid_off * 0.35, 0.0, true, false, 0.82, 0.94, use_h * 0.020)
		# Softly domed verdant olive-grass plateau crest (aligns cleanly with hilltop estates at ~0.94 * mh)
		var y2: float = y1 + h1 - 1.6
		var crest_x: float = wx + mid_off.x * 1.25
		var crest_z: float = wz + mid_off.z * 1.25
		_add_stratified_rock_tier(cliff_buf, Vector3(crest_x, y2, crest_z), rx * 0.64, rz * 0.56, rx * 0.46, rz * 0.40, use_h * 0.16 + 1.6, 12, yaw + 0.34, col_turf, col_turf_sun, col_turf_sun.lightened(0.06), ph + 1.6, 0.11, Vector3.ZERO, use_h * 0.08, true, true, 0.86, 0.96, use_h * 0.012)
		# Asymmetric east and west gently sloped rounded hillock benches (zero pointy cones)
		var sp_r: Vector3 = _xf_pt(Vector3(wx, gy - skirt, wz), rx * 0.56, 0.0, rz * 0.16, cy, sy)
		_add_stratified_rock_tier(cliff_buf, sp_r, rx * 0.70, rz * 0.60, rx * 0.44, rz * 0.38, skirt + use_h * 0.48, 10, yaw + 0.45, col_talus, col_mid.lerp(col_turf, 0.40), col_turf_sun, ph + 2.3, 0.14, _xf_pt(Vector3.ZERO, rx * 0.08, 0.0, 0.0, cy, sy), use_h * 0.08, true, true, 0.76, 0.94, use_h * 0.015)
		var sp_l: Vector3 = _xf_pt(Vector3(wx, gy - skirt, wz), -rx * 0.54, 0.0, -rz * 0.18, cy, sy)
		_add_stratified_rock_tier(cliff_buf, sp_l, rx * 0.62, rz * 0.54, rx * 0.38, rz * 0.34, skirt + use_h * 0.39, 10, yaw - 0.42, col_talus.darkened(0.04), col_mid.lerp(col_turf, 0.36), col_turf, ph + 3.4, 0.13, _xf_pt(Vector3.ZERO, -rx * 0.06, 0.0, 0.0, cy, sy), use_h * 0.07, true, true, 0.76, 0.94, use_h * 0.012)
	elif style == "alpine_crag":
		# Deeply-grounded, snow-mantled alpine ridge outcrops hugging steep mountain slopes
		# (deep 64m skirt & recessed seating so ZERO floating rock slabs appear on steep alpine faces!)
		var cy: float = cos(yaw)
		var sy: float = sin(yaw)
		var alp_gy: float = gy - 8.0
		var alp_skirt: float = 64.0
		var col_snow_ledge: Color = col_mid.lerp(col_top, 0.68)
		var h0: float = alp_skirt + use_h * 0.44
		_add_tapered_prism(cliff_buf, Vector3(wx, alp_gy - alp_skirt, wz), rx * 1.24, rz * 1.08, rx * 0.84, rz * 0.72, h0, 8, yaw, col_base.darkened(0.08), col_mid, true, 0.68)
		var y1: float = alp_gy - alp_skirt + h0 - 1.2
		var ridge_off: Vector3 = _xf_pt(Vector3(wx, y1, wz), -rx * 0.12, 0.0, rz * 0.06, cy, sy)
		_add_tapered_prism(cliff_buf, ridge_off, rx * 0.78, rz * 0.66, rx * 0.48, rz * 0.38, use_h * 0.30, 8, yaw + 0.28, col_mid, col_snow_ledge, true, 0.78)
		var y2: float = y1 + use_h * 0.27
		_add_pyramid_cap(cliff_buf, Vector3(ridge_off.x, y2, ridge_off.z), rx * 0.50, rz * 0.40, use_h * 0.22, 8, yaw + 0.42, col_snow_ledge, col_top, Vector3(rng.randf_range(-rx * 0.14, rx * 0.14), 0.0, rng.randf_range(-rz * 0.14, rz * 0.14)))
		# Asymmetric flanking rocky ridge shoulders merging naturally into the alpine hillside
		var sh_off: Vector3 = _xf_pt(Vector3(wx, alp_gy - alp_skirt, wz), rx * 0.56, 0.0, rz * 0.20, cy, sy)
		_add_tapered_prism(cliff_buf, sh_off, rx * 0.64, rz * 0.52, rx * 0.36, rz * 0.30, alp_skirt + use_h * 0.50, 7, yaw + 0.75, col_base, col_mid.lightened(0.12), true, 0.72)
		_add_pyramid_cap(cliff_buf, Vector3(sh_off.x, alp_gy + use_h * 0.48, sh_off.z), rx * 0.38, rz * 0.32, use_h * 0.22, 7, yaw + 0.75, col_snow_ledge, col_top)
		var sh_off2: Vector3 = _xf_pt(Vector3(wx, alp_gy - alp_skirt, wz), -rx * 0.54, 0.0, -rz * 0.18, cy, sy)
		_add_tapered_prism(cliff_buf, sh_off2, rx * 0.58, rz * 0.48, rx * 0.32, rz * 0.28, alp_skirt + use_h * 0.42, 7, yaw - 0.68, col_base.darkened(0.06), col_mid.lightened(0.08), true, 0.72)
		_add_pyramid_cap(cliff_buf, Vector3(sh_off2.x, alp_gy + use_h * 0.40, sh_off2.z), rx * 0.34, rz * 0.30, use_h * 0.18, 7, yaw - 0.68, col_snow_ledge, col_top)
	elif style == "volcanic_caldera":
		# BotW-inspired multi-tiered stratified flat-topped volcanic canyon mesa / stepped
		# basalt tableland: 5 layered asymmetric faceted strata benches (smooth_sides = false
		# on every tier so columnar volcanic ridges NEVER render as smooth dark Gouraud drums),
		# warm cinder/iron-oxide mineral contrast, and subtle inward caldera cleft glow only.
		var cy: float = cos(yaw)
		var sy: float = sin(yaw)
		var ph: float = rng.randf_range(0.0, TAU)
		var c_skirt: float = 24.0
		var c_talus: Color = col_base.lerp(col_mid, 0.44).lightened(0.08)
		var c_basalt_low: Color = col_base.lerp(col_mid, 0.24).lightened(0.05)
		var c_strata: Color = col_mid.lerp(Color(0.56, 0.35, 0.23, 1.0), 0.48)
		var c_upper: Color = col_mid.lerp(col_top, 0.62).lightened(0.05)
		var c_cap: Color = col_top.lerp(Color(0.58, 0.43, 0.32, 1.0), 0.42)

		# Tier 1: broad 12-sided faceted talus scree apron blending into canyon ground
		var c_ov: float = maxf(1.8, use_h * 0.04)
		var t1_h: float = c_skirt + use_h * 0.28
		_add_stratified_rock_tier(cliff_buf, Vector3(wx, gy - c_skirt, wz), rx * 1.24, rz * 1.18, rx * 0.94, rz * 0.88, t1_h, 12, yaw, c_talus, c_basalt_low, c_strata, ph, 0.17, Vector3.ZERO, 0.0, true, false, 0.78, 0.92, use_h * 0.028)

		# Tier 2: recessed steep columnar basalt cliff bench (crisp 12-sided facets)
		var t2_y: float = gy - c_skirt + t1_h - c_ov
		var t2_off: Vector3 = _xf_pt(Vector3.ZERO, -rx * 0.06, 0.0, rz * 0.04, cy, sy)
		var t2_h: float = use_h * 0.24 + c_ov
		_add_stratified_rock_tier(cliff_buf, Vector3(wx + t2_off.x, t2_y, wz + t2_off.z), rx * 0.86, rz * 0.80, rx * 0.78, rz * 0.72, t2_h, 12, yaw + 0.14, c_basalt_low, c_strata, c_strata.lightened(0.08), ph + 0.9, 0.18, Vector3.ZERO, 0.0, true, false, 0.76, 0.92, use_h * 0.024)

		# Tier 3: wide oxidized rust-sandstone upper mesa strata shelf (crisp facets)
		var t3_y: float = t2_y + t2_h - c_ov
		var t3_off: Vector3 = _xf_pt(Vector3.ZERO, rx * 0.05, 0.0, -rz * 0.04, cy, sy)
		var t3_h: float = use_h * 0.20 + c_ov
		_add_stratified_rock_tier(cliff_buf, Vector3(wx + t3_off.x, t3_y, wz + t3_off.z), rx * 0.82, rz * 0.75, rx * 0.68, rz * 0.62, t3_h, 12, yaw - 0.12, c_strata.darkened(0.04), c_upper, c_upper.lightened(0.07), ph + 1.8, 0.19, Vector3.ZERO, 0.0, true, false, 0.80, 0.94, use_h * 0.022)

		# Tier 4: weathered flat-topped canyon tableland cliff cap (crisp facets)
		var t4_y: float = t3_y + t3_h - c_ov
		var t4_off: Vector3 = _xf_pt(Vector3.ZERO, -rx * 0.04, 0.0, -rz * 0.05, cy, sy)
		var t4_h: float = use_h * 0.17 + c_ov
		_add_stratified_rock_tier(cliff_buf, Vector3(wx + t4_off.x, t4_y, wz + t4_off.z), rx * 0.64, rz * 0.58, rx * 0.56, rz * 0.50, t4_h, 12, yaw + 0.22, c_upper, c_cap, c_cap.lightened(0.08), ph + 2.7, 0.17, Vector3.ZERO, use_h * 0.025, true, false, 0.82, 0.95, use_h * 0.018)

		# Tier 5: subtle asymmetric stepped rocky crown ridge plateau (faceted, total = 1.00 * use_h)
		var t5_y: float = t4_y + t4_h - c_ov
		var t5_off: Vector3 = _xf_pt(Vector3.ZERO, rx * rng.randf_range(-0.18, 0.18), 0.0, rz * rng.randf_range(-0.16, 0.16), cy, sy)
		var t5_h: float = use_h * 0.08 + c_ov
		_add_stratified_rock_tier(cliff_buf, Vector3(wx + t5_off.x, t5_y, wz + t5_off.z), rx * 0.36, rz * 0.28, rx * 0.28, rz * 0.22, t5_h, 10, yaw - 0.26, c_upper.lightened(0.04), c_cap.lightened(0.05), c_cap.lightened(0.11), ph + 3.5, 0.16, Vector3.ZERO, use_h * 0.03, true, false, 0.86, 0.96, use_h * 0.012)

		# Flanking stepped rocky shoulder benches tapering into the canyon floor (faceted basalt strata)
		var sh_r: Vector3 = _xf_pt(Vector3(wx, gy - c_skirt, wz), rx * 0.54, 0.0, rz * 0.20, cy, sy)
		_add_stratified_rock_tier(cliff_buf, sh_r, rx * 0.64, rz * 0.52, rx * 0.44, rz * 0.36, c_skirt + use_h * 0.44, 10, yaw + 0.52, c_talus, c_strata, c_upper, ph + 4.1, 0.16, _xf_pt(Vector3.ZERO, rx * 0.08, 0.0, 0.0, cy, sy), use_h * 0.02, true, false, 0.78, 0.92, use_h * 0.016)
		var sh_l: Vector3 = _xf_pt(Vector3(wx, gy - c_skirt, wz), -rx * 0.52, 0.0, -rz * 0.18, cy, sy)
		_add_stratified_rock_tier(cliff_buf, sh_l, rx * 0.58, rz * 0.48, rx * 0.38, rz * 0.32, c_skirt + use_h * 0.34, 10, yaw - 0.46, c_talus.darkened(0.03), c_basalt_low.lerp(c_strata, 0.55), c_strata, ph + 5.0, 0.16, _xf_pt(Vector3.ZERO, -rx * 0.06, 0.0, 0.0, cy, sy), use_h * 0.02, true, false, 0.78, 0.92, use_h * 0.014)

		# Subtle recessed ember fissure cleft ONLY on inward caldera-facing flanks
		# (never sticks out across outer canyon views like DIO-03).
		var to_center := Vector2(-4370.0 - (wx + t2_off.x), -1790.0 - (wz + t2_off.z))
		if to_center.length_squared() > 100.0 and rng.randf() < 0.42:
			var inward_yaw: float = atan2(to_center.y, to_center.x)
			var ic: float = cos(inward_yaw)
			var is_y: float = sin(inward_yaw)
			var t2_yaw: float = yaw + 0.14
			var c2y: float = cos(t2_yaw)
			var s2y: float = sin(t2_yaw)
			var dlx: float = ic * c2y + is_y * s2y
			var dlz: float = -ic * s2y + is_y * c2y
			var inv_r_sq: float = (dlx * dlx) / maxf(rx * rx, 1.0) + (dlz * dlz) / maxf(rz * rz, 1.0)
			var r_ell: float = 1.0 / sqrt(maxf(inv_r_sq, 1e-6))
			var loc_a: float = atan2(dlz / maxf(rz, 1.0), dlx / maxf(rx, 1.0))
			var t2_ph: float = ph + 0.9
			var mod_t2: float = clampf(1.0 + 0.15 * (0.62 * sin(loc_a * 2.0 + t2_ph) + 0.38 * cos(loc_a * 3.0 - t2_ph * 0.7)), 0.72, 1.32)
			var r_inward: float = r_ell * 0.815 * mod_t2
			var cleft_p: Vector3 = _xf_pt(Vector3(wx + t2_off.x, gy + use_h * 0.29, wz + t2_off.z), r_inward, 0.0, 0.0, ic, is_y)
			var col_magma: Color = col_glow.lerp(Color(0.62, 0.18, 0.06, 1.0), 0.48)
			_add_box(glow_buf, cleft_p, 1.0, use_h * 0.14, 2.0, inward_yaw, col_magma, col_magma.lightened(0.12), 0.92, false)
	else:
		# Sculpted asymmetric coastal granite headland (crisp faceted rock benches under a soft
		# vegetated crown) or mossy limestone ridge spur (soft rounded outcrops).
		var cy: float = cos(yaw)
		var sy: float = sin(yaw)
		var ph: float = rng.randf_range(0.0, TAU)
		var rock_smooth: bool = (style != "coastal_cliff")
		var h0: float = skirt + use_h * 0.44
		_add_stratified_rock_tier(cliff_buf, Vector3(wx, gy - skirt, wz), rx * 1.18, rz * 1.08, rx * 0.82, rz * 0.74, h0, 12, yaw, col_base.darkened(0.06), col_base.lerp(col_mid, 0.55), col_mid, ph, 0.15, Vector3.ZERO, 0.0, true, rock_smooth, 0.74, 0.92, use_h * 0.022)
		var y1: float = gy - skirt + h0 - 2.0
		var crest_off: Vector3 = _xf_pt(Vector3.ZERO, -rx * 0.09, 0.0, rz * 0.05, cy, sy)
		var h1: float = use_h * 0.34 + 2.0
		_add_stratified_rock_tier(cliff_buf, Vector3(wx + crest_off.x, y1, wz + crest_off.z), rx * 0.78, rz * 0.70, rx * 0.56, rz * 0.50, h1, 12, yaw + 0.24, col_mid.darkened(0.04), col_mid.lerp(col_top, 0.45), col_top, ph + 1.1, 0.14, crest_off * 0.30, 0.0, true, rock_smooth, 0.78, 0.94, use_h * 0.018)
		var y2: float = y1 + h1 - 1.6
		_add_stratified_rock_tier(cliff_buf, Vector3(wx + crest_off.x * 1.25, y2, wz + crest_off.z * 1.25), rx * 0.56, rz * 0.50, rx * 0.38, rz * 0.34, use_h * 0.18 + 1.6, 10, yaw + 0.46, col_top.darkened(0.04), col_top, col_top.lightened(0.08), ph + 2.1, 0.12, Vector3.ZERO, use_h * 0.09, true, true, 0.84, 0.95, use_h * 0.012)
		# Asymmetric flanking shoulder spurs descending naturally into the terrain slope
		var flk_a: Vector3 = _xf_pt(Vector3(wx, gy - skirt, wz), rx * 0.52, 0.0, -rz * 0.16, cy, sy)
		_add_stratified_rock_tier(cliff_buf, flk_a, rx * 0.66, rz * 0.56, rx * 0.40, rz * 0.34, skirt + use_h * 0.50, 10, yaw + 0.62, col_base.darkened(0.06), col_mid, col_top, ph + 3.0, 0.15, _xf_pt(Vector3.ZERO, rx * 0.07, 0.0, 0.0, cy, sy), use_h * 0.08, true, rock_smooth, 0.74, 0.93, use_h * 0.014)
		var flk_b: Vector3 = _xf_pt(Vector3(wx, gy - skirt, wz), -rx * 0.48, 0.0, rz * 0.22, cy, sy)
		_add_stratified_rock_tier(cliff_buf, flk_b, rx * 0.58, rz * 0.50, rx * 0.34, rz * 0.30, skirt + use_h * 0.38, 10, yaw - 0.54, col_base.darkened(0.08), col_mid.darkened(0.03), col_top.darkened(0.04), ph + 4.2, 0.14, _xf_pt(Vector3.ZERO, -rx * 0.06, 0.0, 0.0, cy, sy), use_h * 0.07, true, rock_smooth, 0.74, 0.93, use_h * 0.012)

	var counts: Dictionary = ctx["counts"] as Dictionary
	counts["mesas_crags"] = int(counts["mesas_crags"]) + 1
	return true


static func _try_add_flora(
	ctx: Dictionary,
	wx: float,
	wz: float,
	scale_xz: float,
	scale_y: float,
	yaw: float,
	col: Color,
	is_accent: bool = false,
	embed_m: float = 2.8
) -> bool:
	if _is_in_exclusion(ctx, wx, wz, scale_xz * 0.75 + 2.0, "flora"):
		return false
	# Sample 5-point ±18m diamond minimum terrain elevation so trees NEVER float above
	# sloped coarse Ring 1/2 terrain cells anywhere across all 5 capitals!
	var y_c: float = _sample_ground_y(ctx, wx, wz)
	var y_nx: float = _sample_ground_y(ctx, wx - 18.0, wz)
	var y_px: float = _sample_ground_y(ctx, wx + 18.0, wz)
	var y_nz: float = _sample_ground_y(ctx, wx, wz - 18.0)
	var y_pz: float = _sample_ground_y(ctx, wx, wz + 18.0)
	var min_gy: float = minf(y_c, minf(minf(y_nx, y_px), minf(y_nz, y_pz)))
	if min_gy < float(ctx.get("min_dry_land_y", -10000.0)):
		return false
	var allow_h: float = _resolve_allowed_height(ctx, wx, wz, min_gy, scale_y, 4.0)
	if allow_h < 0.0:
		return false
	var use_sy: float = minf(scale_y, allow_h)
	var use_embed: float = maxf(embed_m, 2.8)
	var b := Basis(Vector3.UP, yaw).scaled(Vector3(scale_xz, use_sy, scale_xz))
	var xf := Transform3D(b, Vector3(wx, min_gy - use_embed, wz))
	if is_accent:
		(ctx["accent_xfs"] as Array[Transform3D]).append(xf)
		(ctx["accent_cols"] as Array[Color]).append(col)
	else:
		(ctx["canopy_xfs"] as Array[Transform3D]).append(xf)
		(ctx["canopy_cols"] as Array[Color]).append(col)
	return true


# ------------------------------------------------------------------------------
# Sculpted Multi-Tiered Voxel Foliage Template Meshes (MultiMeshInstance3D)
# ------------------------------------------------------------------------------

static func _build_cypress_spire_mesh() -> ArrayMesh:
	var buf := _BackdropMeshBuf.new()
	# Deep buried root trunk sinking to -0.55 so ZERO cypresses float on coarse sloped hills
	_add_tapered_prism(buf, Vector3(0.0, -0.55, 0.0), 0.16, 0.16, 0.10, 0.10, 0.69, 5, 0.2, Color(0.45, 0.38, 0.30), Color(0.52, 0.44, 0.35), false, 0.65)
	# 4 stepped tapered 6-sided voxel cypress foliage tiers
	_add_tapered_prism(buf, Vector3(0.0, 0.10, 0.0), 0.30, 0.30, 0.34, 0.34, 0.26, 6, 0.0, Color(0.68, 0.72, 0.68), Color(0.84, 0.88, 0.82), true, 0.70)
	_add_tapered_prism(buf, Vector3(0.0, 0.32, 0.0), 0.32, 0.32, 0.26, 0.26, 0.28, 6, 0.52, Color(0.76, 0.80, 0.74), Color(0.92, 0.94, 0.86), true, 0.76)
	_add_tapered_prism(buf, Vector3(0.0, 0.56, 0.0), 0.24, 0.24, 0.16, 0.16, 0.24, 6, 0.22, Color(0.84, 0.88, 0.80), Color(0.98, 0.99, 0.90), true, 0.82)
	_add_pyramid_cap(buf, Vector3(0.0, 0.78, 0.0), 0.17, 0.17, 0.24, 6, 0.45, Color(0.90, 0.94, 0.84), Color(1.0, 1.0, 0.92))
	return buf.to_array_mesh()


static func _build_multi_lobe_canopy_mesh(white_birch_trunk: bool) -> ArrayMesh:
	var buf := _BackdropMeshBuf.new()
	var trunk_c: Color = Color(0.96, 0.95, 0.92) if white_birch_trunk else Color(0.50, 0.42, 0.34)
	_add_tapered_prism(buf, Vector3(0.0, -0.55, 0.0), 0.18, 0.18, 0.11, 0.11, 0.85, 5, 0.1, trunk_c.darkened(0.08), trunk_c, false, 0.72)
	if white_birch_trunk:
		_add_tapered_prism(buf, Vector3(0.18, -0.55, -0.10), 0.11, 0.11, 0.07, 0.07, 0.81, 4, 0.6, trunk_c.darkened(0.10), trunk_c, false, 0.74)
	# 5 overlapping faceted voxel canopy lobes (organic woodland cluster silhouette)
	var lobes: Array[Dictionary] = [
		{"x": 0.00, "y": 0.40, "z": 0.00, "r": 0.46, "h": 0.60, "rot": 0.15, "tint": 0.96},
		{"x": -0.34, "y": 0.30, "z": -0.18, "r": 0.38, "h": 0.48, "rot": 0.72, "tint": 0.86},
		{"x": 0.32, "y": 0.34, "z": -0.20, "r": 0.39, "h": 0.52, "rot": 1.24, "tint": 0.92},
		{"x": 0.08, "y": 0.28, "z": 0.34, "r": 0.37, "h": 0.46, "rot": 1.86, "tint": 0.88},
		{"x": -0.26, "y": 0.24, "z": 0.24, "r": 0.34, "h": 0.42, "rot": 2.41, "tint": 0.82},
	]
	for lb: Dictionary in lobes:
		var ox: float = float(lb["x"])
		var oy: float = float(lb["y"])
		var oz: float = float(lb["z"])
		var r: float = float(lb["r"])
		var lh: float = float(lb["h"])
		var rot: float = float(lb["rot"])
		var t: float = float(lb["tint"])
		_add_tapered_prism(buf, Vector3(ox, oy, oz), r * 0.82, r * 0.82, r, r, lh * 0.55, 5, rot, Color(t * 0.72, t * 0.76, t * 0.72), Color(t * 0.94, t * 0.96, t * 0.92), false, 0.70)
		_add_pyramid_cap(buf, Vector3(ox, oy + lh * 0.52, oz), r, r, lh * 0.48, 5, rot, Color(t * 0.92, t * 0.95, t * 0.90), Color(minf(1.0, t * 1.04), minf(1.0, t * 1.05), minf(1.0, t * 0.98)))
	return buf.to_array_mesh()


static func _build_snow_spruce_mesh(heavy_frost: bool) -> ArrayMesh:
	var buf := _BackdropMeshBuf.new()
	_add_tapered_prism(buf, Vector3(0.0, -0.55, 0.0), 0.16, 0.16, 0.10, 0.10, 0.71, 5, 0.0, Color(0.34, 0.28, 0.24), Color(0.42, 0.36, 0.30), false, 0.65)
	var bough_c: Color = Color(0.50, 0.64, 0.64) if heavy_frost else Color(0.32, 0.48, 0.46)
	var snow_c: Color = Color(0.98, 1.0, 1.0)
	var tiers: Array[Dictionary] = [
		{"y": 0.12, "r": 0.56, "h": 0.30, "rot": 0.0},
		{"y": 0.34, "r": 0.45, "h": 0.28, "rot": 0.52},
		{"y": 0.55, "r": 0.34, "h": 0.25, "rot": 0.24},
		{"y": 0.74, "r": 0.22, "h": 0.28, "rot": 0.75},
	]
	for tr: Dictionary in tiers:
		var y: float = float(tr["y"])
		var r: float = float(tr["r"])
		var th: float = float(tr["h"])
		var rot: float = float(tr["rot"])
		_add_tapered_prism(buf, Vector3(0.0, y, 0.0), r, r, r * 0.78, r * 0.78, th * 0.42, 6, rot, bough_c.darkened(0.18), bough_c, false, 0.68)
		_add_pyramid_cap(buf, Vector3(0.0, y + th * 0.38, 0.0), r * 0.80, r * 0.80, th * 0.65, 6, rot, bough_c.lerp(snow_c, 0.55), snow_c)
	return buf.to_array_mesh()


static func _build_windbent_pine_mesh() -> ArrayMesh:
	var buf := _BackdropMeshBuf.new()
	# Deep buried leaning coastal trunk sinking to -0.55
	_add_tapered_prism(buf, Vector3(0.0, -0.55, 0.0), 0.17, 0.17, 0.10, 0.10, 0.99, 5, 0.2, Color(0.46, 0.38, 0.30), Color(0.56, 0.46, 0.36), false, 0.68)
	# 3 asymmetric flattened stepped umbrella canopy tiers
	_add_tapered_prism(buf, Vector3(0.10, 0.40, 0.04), 0.52, 0.44, 0.58, 0.48, 0.18, 6, 0.2, Color(0.70, 0.76, 0.72), Color(0.88, 0.92, 0.86), true, 0.72)
	_add_tapered_prism(buf, Vector3(-0.08, 0.58, -0.06), 0.44, 0.40, 0.48, 0.44, 0.18, 6, 0.7, Color(0.78, 0.84, 0.78), Color(0.94, 0.98, 0.92), true, 0.78)
	_add_pyramid_cap(buf, Vector3(0.06, 0.75, 0.02), 0.36, 0.32, 0.24, 6, 0.4, Color(0.86, 0.92, 0.84), Color(1.0, 1.0, 0.94))
	return buf.to_array_mesh()


static func _build_charred_snag_mesh() -> ArrayMesh:
	# Windswept canyon juniper / volcanic scrub-cedar tree: crooked weathered trunk
	# with gnarled outstretched limbs and 4 broad flat-topped layered bough pads
	# (replaces tall dark needle spikes; multiplies with warm sage/ochre instance colors).
	var buf := _BackdropMeshBuf.new()
	var bark_lo := Color(0.56, 0.48, 0.40, 1.0)
	var bark_hi := Color(0.72, 0.62, 0.52, 1.0)
	# Deep buried crooked trunk segments (-0.55 prevents floating on sloped Ring 1/2 terrain)
	_add_stratified_rock_tier(buf, Vector3(0.0, -0.55, 0.0), 0.21, 0.19, 0.15, 0.14, 0.72, 7, 0.2, bark_lo, bark_hi, bark_hi, 0.4, 0.06, Vector3(0.04, 0.0, -0.02), 0.0, false, true, 0.74, 0.88, 0.0)
	_add_stratified_rock_tier(buf, Vector3(0.04, 0.14, -0.02), 0.16, 0.15, 0.11, 0.10, 0.52, 7, 0.7, bark_lo.lightened(0.04), bark_hi, bark_hi, 1.3, 0.06, Vector3(-0.06, 0.0, 0.04), 0.0, false, true, 0.78, 0.90, 0.0)
	_add_stratified_rock_tier(buf, Vector3(-0.02, 0.62, 0.02), 0.11, 0.10, 0.07, 0.07, 0.28, 6, 1.1, bark_hi.darkened(0.06), bark_hi, bark_hi, 2.1, 0.05, Vector3(0.05, 0.0, -0.03), 0.0, true, true, 0.80, 0.92, 0.0)
	# 3 gnarled outstretched primary limbs supporting the asymmetric bough pads
	_add_stratified_rock_tier(buf, Vector3(0.01, 0.42, 0.00), 0.10, 0.09, 0.055, 0.055, 0.28, 6, 0.3, bark_lo.lightened(0.04), bark_hi, bark_hi, 0.8, 0.04, Vector3(0.31, 0.0, 0.11), 0.0, true, true, 0.78, 0.90, 0.0)
	_add_stratified_rock_tier(buf, Vector3(0.00, 0.36, 0.00), 0.10, 0.09, 0.055, 0.055, 0.26, 6, 1.5, bark_lo.lightened(0.02), bark_hi, bark_hi, 1.9, 0.04, Vector3(-0.28, 0.0, -0.11), 0.0, true, true, 0.78, 0.90, 0.0)
	_add_stratified_rock_tier(buf, Vector3(-0.01, 0.48, 0.01), 0.08, 0.08, 0.045, 0.045, 0.24, 6, 2.4, bark_hi.darkened(0.04), bark_hi, bark_hi, 2.7, 0.04, Vector3(0.05, 0.0, -0.24), 0.0, true, true, 0.80, 0.90, 0.0)
	# 4 broad flat-topped layered windswept foliage bough pads (neutral-warm for instance tinting)
	var pad_bot := Color(0.82, 0.86, 0.78, 1.0)
	var pad_top := Color(0.95, 0.97, 0.88, 1.0)
	var pad_cap := Color(1.0, 1.0, 0.92, 1.0)
	_add_stratified_rock_tier(buf, Vector3(-0.29, 0.56, -0.12), 0.40, 0.34, 0.32, 0.27, 0.16, 9, 0.4, pad_bot, pad_top, pad_cap, 0.6, 0.14, Vector3.ZERO, 0.06, true, true, 0.80, 0.96, 0.012)
	_add_stratified_rock_tier(buf, Vector3(0.32, 0.64, 0.11), 0.44, 0.36, 0.34, 0.28, 0.18, 9, 1.3, pad_bot, pad_top, pad_cap, 1.8, 0.14, Vector3.ZERO, 0.07, true, true, 0.80, 0.96, 0.014)
	_add_stratified_rock_tier(buf, Vector3(0.05, 0.68, -0.24), 0.38, 0.32, 0.30, 0.25, 0.16, 9, 2.1, pad_bot, pad_top, pad_cap, 2.9, 0.13, Vector3.ZERO, 0.06, true, true, 0.82, 0.96, 0.012)
	_add_stratified_rock_tier(buf, Vector3(0.04, 0.84, -0.02), 0.48, 0.40, 0.36, 0.30, 0.20, 9, 0.9, pad_bot.lightened(0.06), pad_top, pad_cap, 3.7, 0.15, Vector3.ZERO, 0.09, true, true, 0.84, 0.98, 0.015)
	return buf.to_array_mesh()


# ------------------------------------------------------------------------------
# 1. Dawncrest (Sunspire) — Stepped Sandstone Villas, Aqueducts, Cypress & Mesas
# ------------------------------------------------------------------------------

static func _populate_dawncrest_backdrop(ctx: Dictionary) -> void:
	var rng: RandomNumberGenerator = ctx["rng"] as RandomNumberGenerator
	# Sunlit golden-cream travertine & warm ochre sandstone matching Dawncrest's limestone plaza
	var col_wall := Color(0.87, 0.79, 0.63, 1.0)
	var col_plinth := Color(0.71, 0.61, 0.45, 1.0)
	var col_terra := Color(0.75, 0.36, 0.22, 1.0)
	var col_aqua := Color(0.80, 0.72, 0.56, 1.0)
	var col_coping := Color(0.90, 0.83, 0.67, 1.0)
	var col_win_dark := Color(0.18, 0.14, 0.11, 1.0)
	var col_win_lit := Color(1.0, 0.82, 0.42, 1.0)
	var col_mesa_bot := Color(0.70, 0.48, 0.32, 1.0)
	var col_mesa_mid := Color(0.80, 0.60, 0.40, 1.0)
	var col_mesa_top := Color(0.91, 0.82, 0.65, 1.0)

	# A. Monumental Multi-Arch Stone Aqueducts (shifted ~75m deeper to z~410..445 & lower deck so arches frame behind Twin-Belfry spires!)
	_place_multi_arch_aqueduct(ctx, Vector2(3940.0, 442.0), Vector2(4435.0, 408.0), Vector2(10.0, -14.0), 11, 13.5, 5.8, col_aqua, col_coping, false)
	_place_multi_arch_aqueduct(ctx, Vector2(3592.0, 578.0), Vector2(3690.0, 965.0), Vector2(-18.0, 6.0), 9, 13.5, 5.4, col_aqua, col_coping, false)

	# B. Graceful Stepped Warm-Ochre Dry-Stone Vineyard Retaining Terraces (4.2-4.8m courses, finely segmented to hug hillsides)
	_place_terrace_wall(ctx, Vector2(3690.0, 566.0), Vector2(3930.0, 552.0), 8, 4.2, 2.2, col_plinth, col_coping)
	_place_terrace_wall(ctx, Vector2(4080.0, 554.0), Vector2(4360.0, 570.0), 8, 4.4, 2.2, col_plinth, col_coping)
	_place_terrace_wall(ctx, Vector2(3740.0, 492.0), Vector2(4310.0, 478.0), 10, 4.6, 2.2, col_plinth, col_coping)
	_place_terrace_wall(ctx, Vector2(4345.0, 595.0), Vector2(4430.0, 960.0), 7, 4.5, 2.2, col_plinth, col_coping)
	_place_terrace_wall(ctx, Vector2(3620.0, 620.0), Vector2(3665.0, 1020.0), 7, 4.4, 2.2, col_plinth, col_coping)
	_place_terrace_wall(ctx, Vector2(3790.0, 1210.0), Vector2(4260.0, 1225.0), 7, 4.4, 2.2, col_plinth, col_coping)

	# C. Stepped Sandstone Outer-District Villa Roofscapes (+12 warm terracotta hillside villas on N/NE slope!)
	var villa_specs: Array[Array] = [
		# North-West ridge behind Sanctuary Parvis (Shot 05 left-center)
		[3735.0, 542.0, 16.0, 12.0, 9.5, 0.14],
		[3772.0, 528.0, 14.0, 11.0, 8.8, -0.10],
		[3812.0, 546.0, 18.0, 12.0, 10.2, 0.08],
		[3852.0, 514.0, 15.0, 11.0, 9.4, -0.18],
		[3895.0, 540.0, 16.0, 12.0, 9.8, 0.22],
		[3760.0, 466.0, 19.0, 13.0, 11.2, 0.05],
		[3825.0, 452.0, 16.0, 12.0, 10.4, -0.12],
		[3888.0, 444.0, 17.0, 12.0, 10.8, 0.16],
		# North-Center terraced courtyard villas (kept gracefully low-mid to frame basilica without hiding it)
		[3948.0, 546.0, 14.0, 10.0, 7.6, 0.06],
		[3996.0, 534.0, 15.0, 11.0, 7.2, -0.05],
		[4046.0, 542.0, 14.0, 10.0, 7.8, 0.10],
		[3968.0, 476.0, 16.0, 11.0, 9.2, -0.08],
		[4032.0, 468.0, 16.0, 11.0, 9.4, 0.12],
		# North-East ridge behind Sanctuary Parvis (Shot 05 right-center — enriched with +12 hillside villas!)
		[4075.0, 558.0, 15.0, 11.0, 8.6, 0.08],
		[4105.0, 544.0, 17.0, 12.0, 10.4, -0.14],
		[4132.0, 562.0, 16.0, 11.0, 9.2, 0.16],
		[4152.0, 526.0, 16.0, 12.0, 10.0, 0.18],
		[4182.0, 556.0, 15.0, 11.0, 9.4, -0.10],
		[4200.0, 548.0, 18.0, 12.0, 10.8, -0.06],
		[4235.0, 560.0, 16.0, 11.0, 9.5, 0.14],
		[4252.0, 522.0, 15.0, 11.0, 9.6, 0.20],
		[4282.0, 558.0, 16.0, 12.0, 9.8, -0.12],
		[4304.0, 538.0, 17.0, 12.0, 10.4, -0.16],
		[4345.0, 544.0, 16.0, 11.0, 9.6, 0.18],
		[4068.0, 496.0, 17.0, 12.0, 10.2, -0.08],
		[4118.0, 492.0, 16.0, 11.0, 9.8, 0.14],
		[4174.0, 495.0, 17.0, 12.0, 10.4, -0.16],
		[4236.0, 490.0, 16.0, 11.0, 10.0, 0.10],
		[4298.0, 494.0, 17.0, 12.0, 10.2, -0.14],
		[4358.0, 498.0, 16.0, 11.0, 9.8, 0.20],
		[4092.0, 452.0, 17.0, 12.0, 10.6, 0.06],
		[4140.0, 460.0, 19.0, 13.0, 11.5, 0.08],
		[4215.0, 448.0, 17.0, 12.0, 10.8, -0.12],
		[4292.0, 456.0, 16.0, 12.0, 10.2, 0.22],
		[4362.0, 462.0, 16.0, 11.0, 10.0, -0.10],
		# East & Northeast terraced estates
		[4362.0, 578.0, 16.0, 12.0, 9.6, 1.48],
		[4388.0, 648.0, 17.0, 12.0, 10.2, 1.62],
		[4366.0, 725.0, 15.0, 11.0, 9.4, 1.42],
		[4412.0, 810.0, 18.0, 12.0, 10.6, 1.56],
		[4374.0, 892.0, 16.0, 11.0, 9.5, 1.70],
		[4424.0, 975.0, 17.0, 12.0, 10.2, 1.45],
		[4368.0, 1068.0, 15.0, 11.0, 9.0, 1.60],
		# West flank terraced estates
		[3678.0, 622.0, 16.0, 12.0, 9.8, 1.52],
		[3650.0, 705.0, 17.0, 12.0, 10.4, 1.68],
		[3682.0, 792.0, 15.0, 11.0, 9.2, 1.44],
		[3644.0, 885.0, 18.0, 12.0, 10.6, 1.58],
		[3676.0, 982.0, 16.0, 12.0, 9.6, 1.48],
		[3652.0, 1075.0, 15.0, 11.0, 9.0, 1.65],
		# South flank outer estates
		[3815.0, 1222.0, 16.0, 12.0, 9.4, 0.12],
		[3910.0, 1245.0, 18.0, 12.0, 10.0, -0.08],
		[4025.0, 1230.0, 16.0, 11.0, 9.2, 0.06],
		[4138.0, 1248.0, 17.0, 12.0, 9.8, -0.14],
		[4235.0, 1226.0, 15.0, 11.0, 9.0, 0.18],
	]
	for vs: Array in villa_specs:
		_place_villa(ctx, float(vs[0]), float(vs[1]), float(vs[2]), float(vs[3]), float(vs[4]), float(vs[5]), col_wall, col_plinth, col_terra, col_win_dark, col_win_lit, true, 0.36)

	# D. Slim Campanile Bell Towers in outer districts
	_place_watchtower(ctx, 3845.0, 488.0, 6.2, 24.0, 0.12, col_wall, col_coping, col_terra, col_win_lit, false, false)
	_place_watchtower(ctx, 4178.0, 488.0, 6.4, 26.0, -0.14, col_wall, col_coping, col_terra, col_win_lit, false, false)
	_place_watchtower(ctx, 4405.0, 765.0, 6.0, 22.0, 0.25, col_wall, col_coping, col_terra, col_win_lit, false, false)
	_place_watchtower(ctx, 3648.0, 835.0, 6.0, 22.0, -0.20, col_wall, col_coping, col_terra, col_win_lit, false, false)

	# E. Sculpted Sunstone Terraced Escarpments & Mediterranean Hilltop Vineyard Estates (full 360°)
	# Low-slung organic limestone/sandstone knolls crowned with clustered terracotta vineyard villas,
	# slender campanile watchtowers, dry-stone terrace walls, and cypress groves (NEVER giant flat drums!).
	var mesa_specs: Array[Array] = [
		[3615.0, 325.0, 34.0, 26.0, 18.0, 0.26, true],
		[3835.0, 268.0, 40.0, 30.0, 22.0, -0.22, true],
		[4075.0, 242.0, 42.0, 30.0, 24.0, 0.14, true],
		[4315.0, 288.0, 38.0, 28.0, 20.0, -0.28, true],
		[4525.0, 365.0, 34.0, 26.0, 19.0, 0.38, false],
		[4585.0, 640.0, 38.0, 30.0, 22.0, 1.30, false],
		[4565.0, 985.0, 36.0, 28.0, 20.0, 1.72, true],
		[3445.0, 520.0, 38.0, 30.0, 22.0, 1.40, false],
		[3425.0, 895.0, 40.0, 30.0, 21.0, 1.65, true],
		[3680.0, 1385.0, 34.0, 26.0, 18.0, 0.30, false],
		[4020.0, 1435.0, 38.0, 28.0, 20.0, 0.06, true],
		[4340.0, 1390.0, 34.0, 26.0, 18.0, -0.24, false],
	]
	_place_watchtower(ctx, 4020.0, 1275.0, 6.0, 22.0, 0.08, col_wall, col_coping, col_terra, col_win_lit, false, false)
	var hill_cyp_cols: Array[Color] = [
		Color(0.16, 0.36, 0.16, 1.0),
		Color(0.22, 0.41, 0.18, 1.0),
		Color(0.32, 0.46, 0.22, 1.0),
	]
	for ms: Array in mesa_specs:
		var mx: float = float(ms[0])
		var mz: float = float(ms[1])
		var mrx: float = float(ms[2])
		var mrz: float = float(ms[3])
		var mh: float = float(ms[4])
		var myaw: float = float(ms[5])
		var add_estate: bool = bool(ms[6])
		if _place_mesa_or_crag(ctx, mx, mz, mrx, mrz, mh, myaw, "sandstone_mesa", col_mesa_bot, col_mesa_mid, col_mesa_top) and add_estate:
			# Crown the hilltop promontory with a cohesive Mediterranean hilltop vineyard estate:
			# slender sunstone campanile watchtower + 2 flanking terracotta villas + dry-stone courtyard terrace
			var gy_m: float = _sample_footprint_min_y(ctx, mx, mz, mrx * 0.65, mrz * 0.65)
			var cap_y: float = gy_m + mh * 0.94
			var cy_m: float = cos(myaw)
			var sy_m: float = sin(myaw)
			var arch_buf: _BackdropMeshBuf = ctx["arch"] as _BackdropMeshBuf
			var roof_buf: _BackdropMeshBuf = ctx["roof"] as _BackdropMeshBuf
			var glow_buf: _BackdropMeshBuf = ctx["glow"] as _BackdropMeshBuf
			# Stepped stone estate terrace courtyard wall along the front brow
			var wall_p: Vector3 = _xf_pt(Vector3(mx, cap_y - 3.6, mz), 0.0, 0.0, mrz * 0.22, cy_m, sy_m)
			_add_box(arch_buf, wall_p, mrx * 0.88, 5.2, 2.2, myaw, col_plinth, col_coping, 0.72, true)
			_add_box(roof_buf, Vector3(wall_p.x, cap_y + 1.5, wall_p.z), mrx * 0.90, 0.65, 2.6, myaw, col_coping, col_coping.lightened(0.08), 0.84, true)
			# Main vineyard manor house beside the tower (warm cream stone + terracotta hipped roof)
			var v1_p: Vector3 = _xf_pt(Vector3(mx, cap_y - 2.4, mz), -mrx * 0.20, 0.0, -mrz * 0.04, cy_m, sy_m)
			_add_box(arch_buf, v1_p, 14.5, 11.2, 10.5, myaw + 0.06, col_wall, col_wall, 0.76, false)
			_add_box(roof_buf, Vector3(v1_p.x, cap_y + 8.4, v1_p.z), 15.1, 0.65, 11.1, myaw + 0.06, col_coping, col_coping.lightened(0.1), 0.84, true)
			_add_hip_roof(roof_buf, Vector3(v1_p.x, cap_y + 9.0, v1_p.z), 14.5, 10.5, 4.4, myaw + 0.06, col_terra, 0.75)
			_add_window_quad(glow_buf, Vector3(v1_p.x, 0.0, v1_p.z), -3.2, cap_y + 5.2, 5.36, 1.5, 2.2, 0, myaw + 0.06, col_win_lit)
			_add_window_quad(arch_buf, Vector3(v1_p.x, 0.0, v1_p.z), 3.2, cap_y + 5.2, 5.36, 1.5, 2.2, 0, myaw + 0.06, col_win_dark)
			# Secondary lower terraced wine-press wing on the opposite shoulder
			var v2_p: Vector3 = _xf_pt(Vector3(mx, cap_y - 4.0, mz), mrx * 0.26, 0.0, mrz * 0.06, cy_m, sy_m)
			_add_box(arch_buf, v2_p, 11.5, 9.6, 8.8, myaw - 0.12, col_wall.darkened(0.04), col_wall, 0.74, false)
			_add_hip_roof(roof_buf, Vector3(v2_p.x, cap_y + 5.6, v2_p.z), 11.5, 8.8, 3.6, myaw - 0.12, col_terra.darkened(0.06), 0.65)
			# Slender sunstone campanile bell-tower anchoring the hilltop estate silhouette
			var tw_p: Vector3 = _xf_pt(Vector3(mx, cap_y - 2.6, mz), mrx * 0.06, 0.0, -mrz * 0.10, cy_m, sy_m)
			var tw_h: float = 21.5
			_add_tapered_prism(arch_buf, tw_p, 4.1, 4.1, 3.3, 3.3, tw_h, 4, myaw, col_aqua, col_wall, true, 0.74)
			_add_box(roof_buf, Vector3(tw_p.x, tw_p.y + tw_h * 0.58, tw_p.z), 6.2, 0.75, 6.2, myaw, col_coping, col_coping.lightened(0.08), 0.82, true)
			_add_box(roof_buf, Vector3(tw_p.x, tw_p.y + tw_h - 0.8, tw_p.z), 6.6, 1.4, 6.6, myaw, col_coping, col_coping.lightened(0.10), 0.82, true)
			_add_pyramid_cap(roof_buf, Vector3(tw_p.x, tw_p.y + tw_h + 0.55, tw_p.z), 5.2, 5.2, 5.4, 4, myaw, col_terra, col_terra.lightened(0.12))
			_add_box(glow_buf, Vector3(tw_p.x, tw_p.y + tw_h - 3.6, tw_p.z), 2.1, 2.2, 2.1, myaw, col_win_lit, Color(1.0, 0.94, 0.65), 0.96, true)
			var counts: Dictionary = ctx["counts"] as Dictionary
			counts["towers"] = int(counts["towers"]) + 1
			counts["villas"] = int(counts["villas"]) + 2
			# Ring the rocky shoulder slopes with cypress spires & olive clusters
			for ci: int in range(7):
				var cang: float = myaw + (float(ci) / 7.0) * TAU + rng.randf_range(-0.22, 0.22)
				var crad: float = maxf(mrx, mrz) * rng.randf_range(0.88, 1.32)
				var cx_f: float = mx + cos(cang) * crad
				var cz_f: float = mz + sin(cang) * crad
				var is_ol_h: bool = (ci % 2 == 1)
				_try_add_flora(ctx, cx_f, cz_f, rng.randf_range(7.2, 11.4) if is_ol_h else rng.randf_range(3.8, 5.6), rng.randf_range(9.5, 14.0) if is_ol_h else rng.randf_range(15.0, 22.5), rng.randf_range(0.0, TAU), hill_cyp_cols[ci % hill_cyp_cols.size()], is_ol_h, 2.8)

	# F. Dense Golden Cypress Spires & Mediterranean Olive Groves (330+ trees, heavy North/NE coverage)
	var cyp_cols: Array[Color] = [
		Color(0.15, 0.34, 0.16, 1.0),
		Color(0.19, 0.39, 0.17, 1.0),
		Color(0.25, 0.42, 0.18, 1.0),
		Color(0.32, 0.44, 0.19, 1.0),
	]
	var olive_cols: Array[Color] = [
		Color(0.35, 0.46, 0.24, 1.0),
		Color(0.43, 0.50, 0.25, 1.0),
		Color(0.30, 0.42, 0.23, 1.0),
	]
	# Formal cypress avenues & dense olive groves clothing the N/NE & NW slopes behind Shot 05 (+180 trees!)
	for row_z: float in [574.0, 538.0, 496.0, 452.0, 404.0, 352.0]:
		for i_x: int in range(36):
			var tx: float = lerpf(3620.0, 4480.0, float(i_x) / 35.0) + rng.randf_range(-9.0, 9.0)
			var tz: float = row_z + rng.randf_range(-12.0, 12.0)
			var is_ol: bool = (i_x % 3 == 2)
			if is_ol:
				var oc_n: Color = olive_cols[rng.randi() % olive_cols.size()]
				_try_add_flora(ctx, tx, tz, rng.randf_range(7.8, 12.8), rng.randf_range(9.5, 14.5), rng.randf_range(0.0, TAU), oc_n, true, 2.8)
			else:
				var col_c: Color = cyp_cols[rng.randi() % cyp_cols.size()]
				_try_add_flora(ctx, tx, tz, rng.randf_range(4.0, 6.2), rng.randf_range(15.5, 24.0), rng.randf_range(0.0, TAU), col_c, false, 2.8)
	# Extra dense NE hillside cypress/olive grove cluster on Shot 05 right slope (x=4020..4480, z=360..578)
	for nek: int in range(85):
		var tx_ne: float = rng.randf_range(4020.0, 4480.0)
		var tz_ne: float = rng.randf_range(360.0, 578.0)
		var is_ol_ne: bool = (nek % 3 == 0)
		if is_ol_ne:
			_try_add_flora(ctx, tx_ne, tz_ne, rng.randf_range(8.0, 13.0), rng.randf_range(10.0, 15.0), rng.randf_range(0.0, TAU), olive_cols[rng.randi() % olive_cols.size()], true, 2.8)
		else:
			_try_add_flora(ctx, tx_ne, tz_ne, rng.randf_range(4.2, 6.4), rng.randf_range(16.0, 24.5), rng.randf_range(0.0, TAU), cyp_cols[rng.randi() % cyp_cols.size()], false, 2.8)
	# Encircling ring of cypresses & olive groves across all 4 flanks
	for k: int in range(280):
		var ang: float = (float(k) / 280.0) * TAU + rng.randf_range(-0.04, 0.04)
		var rad_x: float = 315.0 + rng.randf_range(12.0, 225.0)
		var rad_z: float = 315.0 + rng.randf_range(12.0, 230.0)
		var tx: float = 4020.0 + cos(ang) * rad_x
		var tz: float = 880.0 + sin(ang) * rad_z
		var is_olive: bool = (k % 2 == 1)
		if is_olive:
			var oc: Color = olive_cols[rng.randi() % olive_cols.size()]
			_try_add_flora(ctx, tx, tz, rng.randf_range(7.5, 12.5), rng.randf_range(9.0, 14.0), rng.randf_range(0.0, TAU), oc, true, 2.8)
		else:
			var cc: Color = cyp_cols[rng.randi() % cyp_cols.size()]
			_try_add_flora(ctx, tx, tz, rng.randf_range(3.6, 5.6), rng.randf_range(14.5, 22.0), rng.randf_range(0.0, TAU), cc, false, 2.8)


# ------------------------------------------------------------------------------
# 2. Greyharbor — East & West Coastal Headlands, Windmills, Lighthouse, Villas & Sea Cliffs
# ------------------------------------------------------------------------------

static func _populate_greyharbor_backdrop(ctx: Dictionary) -> void:
	var rng: RandomNumberGenerator = ctx["rng"] as RandomNumberGenerator
	var col_granite := Color(0.58, 0.60, 0.62, 1.0)
	var col_granite_dark := Color(0.38, 0.41, 0.45, 1.0)
	var col_plaster := Color(0.82, 0.79, 0.72, 1.0)
	var col_slate := Color(0.24, 0.31, 0.40, 1.0)
	var col_terra := Color(0.66, 0.34, 0.23, 1.0)
	var col_copper := Color(0.26, 0.44, 0.40, 1.0)
	var col_timber := Color(0.36, 0.25, 0.17, 1.0)
	var col_sail := Color(0.90, 0.86, 0.76, 1.0)
	var col_win_dark := Color(0.12, 0.15, 0.19, 1.0)
	var col_win_lit := Color(1.0, 0.84, 0.46, 1.0)
	var col_cliff_bot := Color(0.28, 0.31, 0.35, 1.0)
	var col_cliff_mid := Color(0.42, 0.45, 0.48, 1.0)
	var col_cliff_top := Color(0.34, 0.45, 0.31, 1.0)

	# A. Prominent Eastern & Western Seawall Headlands, Coastal Fortifications & Breakwater Moles (all above dry shoreline)
	_place_terrace_wall(ctx, Vector2(545.0, -395.0), Vector2(745.0, -380.0), 5, 7.6, 4.8, col_granite_dark, col_granite, true)
	_place_terrace_wall(ctx, Vector2(745.0, -380.0), Vector2(855.0, -405.0), 4, 7.2, 4.6, col_granite_dark, col_granite, true)
	_place_terrace_wall(ctx, Vector2(965.0, -310.0), Vector2(1015.0, -85.0), 5, 7.4, 4.8, col_granite_dark, col_granite, true)
	# Western headland fort & breakwater mole
	_place_terrace_wall(ctx, Vector2(-930.0, -145.0), Vector2(-795.0, -35.0), 5, 7.4, 4.8, col_granite_dark, col_granite, true)
	_place_terrace_wall(ctx, Vector2(-845.0, -380.0), Vector2(-775.0, -190.0), 4, 6.4, 4.4, col_granite_dark, col_granite, true)

	# B. Hero Octagonal Banded Cream-and-Slate Coastal Lighthouse commanding the elevated East Headland Bluff (760, y=47m, -385)!
	_place_coastal_lighthouse(ctx, 760.0, -385.0, 12.0, 52.0, col_plaster, col_slate, col_copper, col_win_lit)
	# Outer Harbor Promontory Watch-Beacon Lighthouse & Western Headland Beacon Tower
	_place_coastal_lighthouse(ctx, 995.0, -120.0, 9.5, 42.0, col_plaster, col_slate, col_copper, col_win_lit)
	_place_watchtower(ctx, 845.0, -405.0, 7.4, 26.0, -0.25, col_granite, col_granite_dark, col_slate, col_win_lit, true, false)
	_place_watchtower(ctx, -812.0, -280.0, 7.4, 24.0, 0.35, col_granite, col_granite_dark, col_slate, col_win_lit, true, false)

	# C. 3 Iconic Coastal Stone Windmills perched prominently along the dry East coastal bluff & mid-ridge!
	_place_coastal_windmill(ctx, 640.0, -685.0, 6.2, 26.0, -0.18, col_plaster, col_granite_dark, col_timber, col_sail, col_win_lit)
	_place_coastal_windmill(ctx, 755.0, -650.0, 6.4, 27.5, -0.26, col_plaster, col_granite_dark, col_timber, col_sail, col_win_lit)
	_place_coastal_windmill(ctx, 825.0, -475.0, 6.0, 25.0, -0.34, col_plaster, col_granite_dark, col_timber, col_sail, col_win_lit)

	# D. Cascading East Flank Maritime Villas & Hillside Estates (right beside stepped retaining walls x=530..985, z=-980..-190!)
	var east_villas: Array[Array] = [
		# Inner terraced row right next to retaining walls (x=535..635)
		[542.0, -940.0, 17.0, 12.0, 10.6, 1.54, false],
		[556.0, -845.0, 16.0, 12.0, 10.0, 1.46, true],
		[548.0, -750.0, 18.0, 12.0, 11.0, 1.60, false],
		[558.0, -655.0, 16.0, 11.0, 9.8, 1.48, true],
		[545.0, -555.0, 17.0, 12.0, 10.4, 1.56, false],
		[555.0, -465.0, 18.0, 12.0, 10.8, 1.44, true],
		[572.0, -395.0, 16.0, 11.0, 9.6, 1.38, false],
		[628.0, -412.0, 17.0, 12.0, 10.4, 1.48, true],
		[665.0, -388.0, 16.0, 11.0, 9.8, 1.34, false],
		# Mid East headland terrace cascade (x=675..815, z=-965..-415)
		[675.0, -965.0, 18.0, 12.0, 11.0, 1.52, true],
		[690.0, -860.0, 17.0, 12.0, 10.6, 1.62, false],
		[705.0, -755.0, 16.0, 12.0, 10.2, 1.46, true],
		[710.0, -625.0, 18.0, 12.0, 11.0, 1.58, false],
		[675.0, -515.0, 16.0, 11.0, 9.8, 1.48, true],
		[725.0, -455.0, 17.0, 12.0, 10.4, 1.52, false],
		[795.0, -420.0, 16.0, 11.0, 10.0, 1.38, true],
		# Upper-East outer headland villas & dry outer peninsula crest (x=820..1025)
		[815.0, -1090.0, 17.0, 12.0, 10.4, 1.52, false],
		[845.0, -960.0, 18.0, 12.0, 11.0, 1.60, true],
		[835.0, -825.0, 16.0, 11.0, 10.0, 1.48, false],
		[860.0, -685.0, 18.0, 12.0, 10.8, 1.56, true],
		[855.0, -545.0, 17.0, 12.0, 10.4, 1.46, false],
		[955.0, -765.0, 17.0, 12.0, 10.4, 1.52, false],
		[965.0, -645.0, 18.0, 12.0, 10.8, 1.60, true],
		[992.0, -355.0, 16.0, 11.0, 10.2, 1.42, false],
		[1002.0, -275.0, 17.0, 12.0, 10.4, 1.48, true],
		[998.0, -195.0, 16.0, 12.0, 9.8, 1.38, false],
	]
	for ev: Array in east_villas:
		var use_terra: bool = bool(ev[6])
		_place_villa(ctx, float(ev[0]), float(ev[1]), float(ev[2]), float(ev[3]), float(ev[4]), float(ev[5]), col_plaster, col_granite_dark, col_terra if use_terra else col_slate, col_win_dark, col_win_lit, use_terra, 0.42 if use_terra else 0.48)

	# E. Upper-West & Far-West Flank Maritime Villas (framing left of stepped Citadel walls x=-1050..-270!)
	var west_villas: Array[Array] = [
		# Upper-West hillside right beside Inner Rampart & Citadel (x=-710..-275, z=-1255..-725)
		[-285.0, -1185.0, 17.0, 12.0, 10.4, 1.52, false],
		[-315.0, -1065.0, 16.0, 11.0, 9.8, 1.62, true],
		[-295.0, -945.0, 18.0, 12.0, 10.8, 1.48, false],
		[-310.0, -825.0, 16.0, 12.0, 10.0, 1.58, true],
		[-415.0, -1220.0, 17.0, 12.0, 10.6, 1.46, false],
		[-445.0, -1095.0, 18.0, 12.0, 11.0, 1.60, true],
		[-425.0, -965.0, 16.0, 11.0, 9.8, 1.50, false],
		[-455.0, -835.0, 17.0, 12.0, 10.4, 1.56, true],
		[-565.0, -1165.0, 18.0, 12.0, 10.8, 1.48, false],
		[-585.0, -1015.0, 16.0, 12.0, 10.0, 1.62, true],
		[-575.0, -865.0, 17.0, 12.0, 10.4, 1.52, false],
		[-695.0, -1105.0, 17.0, 12.0, 10.2, 1.56, true],
		[-705.0, -945.0, 16.0, 11.0, 9.8, 1.46, false],
		[-715.0, -785.0, 17.0, 12.0, 10.2, 1.60, true],
		# Far-West coastal hillside terraces (x=-1045..-785, z=-1150..-110)
		[-810.0, -115.0, 16.0, 12.0, 10.0, 1.52, false],
		[-845.0, -210.0, 18.0, 12.0, 10.8, 1.62, true],
		[-818.0, -310.0, 15.0, 11.0, 9.6, 1.44, false],
		[-865.0, -405.0, 17.0, 12.0, 11.0, 1.58, true],
		[-835.0, -520.0, 16.0, 11.0, 10.2, 1.48, false],
		[-885.0, -635.0, 18.0, 12.0, 11.0, 1.64, true],
		[-845.0, -760.0, 16.0, 12.0, 10.0, 1.52, false],
		[-905.0, -895.0, 17.0, 12.0, 10.6, 1.46, true],
		[-860.0, -1035.0, 16.0, 12.0, 10.0, 1.60, false],
		[-985.0, -360.0, 17.0, 12.0, 10.4, 1.56, true],
		[-1005.0, -565.0, 18.0, 12.0, 11.0, 1.48, false],
		[-1015.0, -775.0, 17.0, 12.0, 10.6, 1.62, true],
	]
	for wv: Array in west_villas:
		var use_terra_w: bool = bool(wv[6])
		_place_villa(ctx, float(wv[0]), float(wv[1]), float(wv[2]), float(wv[3]), float(wv[4]), float(wv[5]), col_plaster, col_granite_dark, col_terra if use_terra_w else col_slate, col_win_dark, col_win_lit, use_terra_w, 0.42 if use_terra_w else 0.48)

	# F. East & West Flank Ridge Watchtowers, Terrace Retaining Walls & Arched Stone Viaducts
	_place_watchtower(ctx, 645.0, -905.0, 6.8, 25.0, 0.16, col_granite, col_granite_dark, col_slate, col_win_lit, false, true)
	_place_watchtower(ctx, 815.0, -735.0, 6.6, 24.0, -0.20, col_granite, col_granite_dark, col_slate, col_win_lit, false, true)
	_place_watchtower(ctx, 925.0, -260.0, 6.4, 23.0, -0.24, col_granite, col_granite_dark, col_slate, col_win_lit, true, false)
	_place_watchtower(ctx, -345.0, -1035.0, 6.8, 25.0, 0.18, col_granite, col_granite_dark, col_slate, col_win_lit, false, true)
	_place_watchtower(ctx, -525.0, -875.0, 6.6, 24.0, -0.15, col_granite, col_granite_dark, col_slate, col_win_lit, false, true)
	_place_watchtower(ctx, -892.0, -455.0, 6.6, 24.0, 0.20, col_granite, col_granite_dark, col_slate, col_win_lit, false, true)
	_place_watchtower(ctx, -985.0, -180.0, 6.4, 23.0, 0.28, col_granite, col_granite_dark, col_slate, col_win_lit, true, false)

	# Stepped granite retaining terraces across East ramp & Upper-West flank
	_place_terrace_wall(ctx, Vector2(530.0, -950.0), Vector2(548.0, -210.0), 8, 5.8, 2.8, col_granite_dark, col_granite)
	_place_terrace_wall(ctx, Vector2(655.0, -975.0), Vector2(690.0, -240.0), 8, 6.0, 2.8, col_granite_dark, col_granite)
	_place_terrace_wall(ctx, Vector2(795.0, -1040.0), Vector2(835.0, -290.0), 7, 5.6, 2.8, col_granite_dark, col_granite)
	_place_terrace_wall(ctx, Vector2(-660.0, -1180.0), Vector2(-275.0, -760.0), 6, 5.6, 2.8, col_granite_dark, col_granite)
	_place_terrace_wall(ctx, Vector2(-805.0, -160.0), Vector2(-835.0, -980.0), 7, 5.4, 2.8, col_granite_dark, col_granite)

	# Arched stone coastal viaducts hugging equal-elevation ridge contours so BOTH ends anchor cleanly into matching hillsides!
	_place_multi_arch_aqueduct(ctx, Vector2(560.0, -860.0), Vector2(825.0, -840.0), Vector2(0.0, -16.0), 7, 13.0, 5.4, col_granite, col_granite_dark, false)
	_place_multi_arch_aqueduct(ctx, Vector2(-650.0, -1135.0), Vector2(-325.0, -885.0), Vector2(-12.0, -16.0), 7, 14.0, 5.4, col_granite, col_granite_dark, false)

	# G. Stratified Coastal Granite Sea-Cliff Buttresses & Headlands breaking the entire East & West slopes down to sea level!
	var cliff_specs: Array[Array] = [
		# East headland & shoreline sea-cliffs (all grounded along the dry coastal bluff & outer peninsula!)
		[620.0, -372.0, 44.0, 34.0, 26.0, 0.22],
		[765.0, -365.0, 52.0, 38.0, 32.0, -0.18],
		[855.0, -395.0, 54.0, 40.0, 34.0, 0.30],
		[995.0, -315.0, 58.0, 44.0, 38.0, 0.16],
		[1005.0, -185.0, 62.0, 48.0, 42.0, -0.24],
		[1000.0, -45.0, 56.0, 44.0, 34.0, 0.28],
		[1220.0, -185.0, 72.0, 54.0, 54.0, -0.15],
		[1085.0, -585.0, 70.0, 52.0, 56.0, -0.22],
		[1275.0, -490.0, 76.0, 56.0, 62.0, 0.34],
		[1110.0, -915.0, 72.0, 54.0, 60.0, 0.26],
		[1285.0, -845.0, 76.0, 58.0, 64.0, -0.28],
		[1045.0, -1155.0, 64.0, 48.0, 52.0, 0.14],
		# Upper-West & Far-West coastal granite sea-cliffs (NEVER in north central Citadel sector!)
		[-495.0, -1285.0, 58.0, 44.0, 46.0, -0.20],
		[-785.0, -1240.0, 66.0, 50.0, 54.0, 0.24],
		[-1065.0, -1185.0, 68.0, 52.0, 56.0, -0.18],
		[-1145.0, -865.0, 72.0, 54.0, 60.0, 0.32],
		[-1125.0, -495.0, 68.0, 52.0, 56.0, -0.22],
		[-1065.0, -135.0, 62.0, 48.0, 46.0, 0.25],
		[-945.0, 85.0, 54.0, 42.0, 34.0, -0.30],
	]
	for cs: Array in cliff_specs:
		_place_mesa_or_crag(ctx, float(cs[0]), float(cs[1]), float(cs[2]), float(cs[3]), float(cs[4]), float(cs[5]), "coastal_cliff", col_cliff_bot, col_cliff_mid, col_cliff_top)

	# H. 480+ Dense Layered Coastal Pine & Cypress Forest Groves blanketing East & West headlands!
	var pine_cols: Array[Color] = [
		Color(0.15, 0.33, 0.21, 1.0),
		Color(0.19, 0.39, 0.24, 1.0),
		Color(0.13, 0.29, 0.19, 1.0),
		Color(0.22, 0.41, 0.22, 1.0),
	]
	var scrub_cols: Array[Color] = [
		Color(0.24, 0.43, 0.23, 1.0),
		Color(0.18, 0.36, 0.25, 1.0),
		Color(0.28, 0.45, 0.25, 1.0),
	]
	# 380 lush coastal pine & evergreen clusters blanketing the dry East headland & outer peninsula (strictly above sea level!)
	for ek: int in range(380):
		var tx: float = rng.randf_range(518.0, 1260.0)
		var tz: float = rng.randf_range(-1155.0, -355.0) if ek < 310 else rng.randf_range(-360.0, -20.0)
		if ek >= 310:
			tx = rng.randf_range(955.0, 1075.0)
		var is_acc: bool = (ek % 3 == 0)
		if is_acc:
			_try_add_flora(ctx, tx, tz, rng.randf_range(8.2, 14.0), rng.randf_range(10.0, 16.0), rng.randf_range(0.0, TAU), scrub_cols[rng.randi() % scrub_cols.size()], true, 2.8)
		else:
			_try_add_flora(ctx, tx, tz, rng.randf_range(7.0, 11.6), rng.randf_range(13.5, 22.0), rng.randf_range(0.0, TAU), pine_cols[rng.randi() % pine_cols.size()], false, 2.8)

	# 160 coastal pine & evergreen clusters blanketing the Upper-West hillside (x=-1240..-255, z=-1310..-705)
	for uwk: int in range(160):
		var tx_u: float = rng.randf_range(-1240.0, -255.0)
		var tz_u: float = rng.randf_range(-1310.0, -705.0)
		var is_acc_u: bool = (uwk % 3 == 1)
		if is_acc_u:
			_try_add_flora(ctx, tx_u, tz_u, rng.randf_range(8.2, 13.5), rng.randf_range(10.0, 15.5), rng.randf_range(0.0, TAU), scrub_cols[rng.randi() % scrub_cols.size()], true, 2.8)
		else:
			_try_add_flora(ctx, tx_u, tz_u, rng.randf_range(6.8, 11.2), rng.randf_range(13.5, 21.5), rng.randf_range(0.0, TAU), pine_cols[rng.randi() % pine_cols.size()], false, 2.8)

	# 130 coastal pine & evergreen clusters blanketing the Far-West headland (x=-1240..-768, z=-705..+120)
	for fwk: int in range(130):
		var tx_f: float = rng.randf_range(-1240.0, -768.0)
		var tz_f: float = rng.randf_range(-705.0, 120.0)
		var is_acc_f: bool = (fwk % 3 == 2)
		if is_acc_f:
			_try_add_flora(ctx, tx_f, tz_f, rng.randf_range(8.0, 13.0), rng.randf_range(9.5, 15.0), rng.randf_range(0.0, TAU), scrub_cols[rng.randi() % scrub_cols.size()], true, 2.8)
		else:
			_try_add_flora(ctx, tx_f, tz_f, rng.randf_range(6.6, 10.8), rng.randf_range(13.0, 20.5), rng.randf_range(0.0, TAU), pine_cols[rng.randi() % pine_cols.size()], false, 2.8)


static func _place_coastal_windmill(
	ctx: Dictionary,
	wx: float,
	wz: float,
	base_r: float,
	height: float,
	yaw: float,
	col_stone: Color,
	col_trim: Color,
	col_cap: Color,
	col_sail: Color,
	col_glow: Color
) -> void:
	if _is_in_exclusion(ctx, wx, wz, base_r + 4.0):
		return
	var gy: float = _sample_footprint_min_y(ctx, wx, wz, base_r * 0.75, base_r * 0.75)
	if gy < float(ctx.get("min_dry_land_y", -10000.0)):
		return
	var allow_h: float = _resolve_allowed_height(ctx, wx, wz, gy, height + 10.0, 14.0)
	if allow_h < 0.0:
		return
	var arch_buf: _BackdropMeshBuf = ctx["arch"] as _BackdropMeshBuf
	var roof_buf: _BackdropMeshBuf = ctx["roof"] as _BackdropMeshBuf
	var glow_buf: _BackdropMeshBuf = ctx["glow"] as _BackdropMeshBuf

	# Grounded battered granite plinth (-14m skirt)
	_add_tapered_prism(arch_buf, Vector3(wx, gy - 14.0, wz), base_r * 1.24, base_r * 1.24, base_r * 1.04, base_r * 1.04, 17.5, 8, yaw, col_trim, col_trim.lightened(0.08), true, 0.64)
	# Tapered octagonal stone windmill tower
	var tower_h: float = height - 4.0
	_add_tapered_prism(arch_buf, Vector3(wx, gy + 3.2, wz), base_r * 0.98, base_r * 0.98, base_r * 0.62, base_r * 0.62, tower_h, 8, yaw, col_stone, col_stone.lightened(0.05), true, 0.76)
	# Stone gallery trim collar near cap
	var cap_y: float = gy + 3.2 + tower_h
	_add_tapered_prism(roof_buf, Vector3(wx, cap_y - 0.8, wz), base_r * 0.66, base_r * 0.66, base_r * 0.74, base_r * 0.74, 1.4, 8, yaw, col_trim, col_cap, true, 0.80)
	# Rotating conical timber cap
	_add_pyramid_cap(roof_buf, Vector3(wx, cap_y + 0.5, wz), base_r * 0.76, base_r * 0.76, 5.2, 8, yaw, col_cap, col_cap.lightened(0.14))

	# Warm lit doorway & upper miller window facing harbor (+Z local)
	_add_window_quad(glow_buf, Vector3(wx, 0.0, wz), 0.0, gy + 6.2, base_r * 0.94, 1.5, 2.4, 0, yaw, col_glow)
	_add_window_quad(glow_buf, Vector3(wx, 0.0, wz), 0.0, gy + tower_h * 0.72, base_r * 0.76, 1.3, 1.9, 0, yaw, col_glow)

	# Projecting timber windshaft hub facing harbor (+Z local) + 4 iconic angled wooden lattice sails
	var cy: float = cos(yaw)
	var sy: float = sin(yaw)
	var hub_y: float = cap_y + 1.4
	var hub_z: float = base_r * 0.78
	var hub_pos: Vector3 = _xf_pt(Vector3(wx, hub_y, wz), 0.0, 0.0, hub_z, cy, sy)
	_add_box(roof_buf, Vector3(hub_pos.x, hub_y - 0.65, hub_pos.z), 1.4, 1.3, 2.6, yaw, col_cap, col_cap.lightened(0.1), 0.78, true)

	var sail_plane_z: float = hub_z + 1.15
	var n_front: Vector3 = _xf_dir(0.0, 0.0, 1.0, cy, sy)
	var n_back: Vector3 = _xf_dir(0.0, 0.0, -1.0, cy, sy)
	var c_spar_f: Color = _shade_col(col_cap, n_front, 0.75, 0.80)
	var c_spar_b: Color = _shade_col(col_cap, n_back, 0.75, 0.80)
	var c_sail_f: Color = _shade_col(col_sail, n_front, 0.88, 0.82)
	var c_sail_b: Color = _shade_col(col_sail, n_back, 0.88, 0.82)

	for bi: int in range(4):
		var theta: float = 0.42 + float(bi) * (PI * 0.5)
		var rx: float = cos(theta)
		var ry: float = sin(theta)
		var tx: float = -ry
		var ty: float = rx
		var spar_len: float = 12.8
		var spar_hw: float = 0.28
		# Central timber spar (front & back faces for 360° visibility)
		var sp0: Vector3 = _xf_pt(Vector3(wx, hub_y, wz), -tx * spar_hw, -ty * spar_hw, sail_plane_z, cy, sy)
		var sp1: Vector3 = _xf_pt(Vector3(wx, hub_y, wz), tx * spar_hw, ty * spar_hw, sail_plane_z, cy, sy)
		var sp2: Vector3 = _xf_pt(Vector3(wx, hub_y, wz), rx * spar_len + tx * spar_hw, ry * spar_len + ty * spar_hw, sail_plane_z, cy, sy)
		var sp3: Vector3 = _xf_pt(Vector3(wx, hub_y, wz), rx * spar_len - tx * spar_hw, ry * spar_len - ty * spar_hw, sail_plane_z, cy, sy)
		roof_buf.add_quad(sp0, sp1, sp2, sp3, n_front, c_spar_f, c_spar_f, c_spar_f, c_spar_f)
		roof_buf.add_quad(sp1, sp0, sp3, sp2, n_back, c_spar_b, c_spar_b, c_spar_b, c_spar_b)

		# Lattice sailcloth panel extending along trailing side of spar (r = 2.4m .. 12.4m, width = 2.5m)
		var r0: float = 2.4
		var r1: float = 12.4
		var sw: float = 2.55
		var sl0: Vector3 = _xf_pt(Vector3(wx, hub_y, wz), rx * r0 + tx * 0.25, ry * r0 + ty * 0.25, sail_plane_z - 0.14, cy, sy)
		var sl1: Vector3 = _xf_pt(Vector3(wx, hub_y, wz), rx * r0 + tx * (0.25 + sw), ry * r0 + ty * (0.25 + sw), sail_plane_z + 0.18, cy, sy)
		var sl2: Vector3 = _xf_pt(Vector3(wx, hub_y, wz), rx * r1 + tx * (0.25 + sw), ry * r1 + ty * (0.25 + sw), sail_plane_z + 0.18, cy, sy)
		var sl3: Vector3 = _xf_pt(Vector3(wx, hub_y, wz), rx * r1 + tx * 0.25, ry * r1 + ty * 0.25, sail_plane_z - 0.14, cy, sy)
		roof_buf.add_quad(sl0, sl1, sl2, sl3, n_front, c_sail_f, c_sail_f, c_sail_f, c_sail_f)
		roof_buf.add_quad(sl1, sl0, sl3, sl2, n_back, c_sail_b, c_sail_b, c_sail_b, c_sail_b)

	var counts: Dictionary = ctx["counts"] as Dictionary
	counts["windmills"] = int(counts["windmills"]) + 1


static func _place_coastal_lighthouse(
	ctx: Dictionary,
	wx: float,
	wz: float,
	base_r: float,
	height: float,
	col_cream: Color,
	col_band: Color,
	col_dome: Color,
	col_beacon: Color
) -> void:
	if _is_in_exclusion(ctx, wx, wz, base_r + 2.0):
		return
	var gy: float = _sample_footprint_min_y(ctx, wx, wz, base_r * 0.7, base_r * 0.7)
	if gy < float(ctx.get("min_dry_land_y", -10000.0)):
		return
	var allow_h: float = _resolve_allowed_height(ctx, wx, wz, gy, height + 10.0, 16.0)
	if allow_h < 0.0:
		return
	var arch_buf: _BackdropMeshBuf = ctx["arch"] as _BackdropMeshBuf
	var roof_buf: _BackdropMeshBuf = ctx["roof"] as _BackdropMeshBuf
	var glow_buf: _BackdropMeshBuf = ctx["glow"] as _BackdropMeshBuf

	# Grounded stone jetty plinth (-16m skirt)
	_add_tapered_prism(arch_buf, Vector3(wx, gy - 16.0, wz), base_r * 1.45, base_r * 1.45, base_r * 1.25, base_r * 1.25, 21.0, 8, 0.2, col_band, col_band.lightened(0.08), true, 0.62)

	# 5 alternating cream & dark-granite banded octagonal shaft segments
	var shaft_h: float = height - 10.0
	var seg_h: float = shaft_h / 5.0
	for bi: int in range(5):
		var f0: float = float(bi) / 5.0
		var f1: float = float(bi + 1) / 5.0
		var r0: float = lerpf(base_r * 0.96, base_r * 0.56, f0)
		var r1: float = lerpf(base_r * 0.96, base_r * 0.56, f1)
		var band_c: Color = col_cream if (bi % 2 == 0) else col_band
		_add_tapered_prism(arch_buf, Vector3(wx, gy + 4.8 + f0 * shaft_h, wz), r0, r0, r1, r1, seg_h + 0.1, 8, 0.2, band_c, band_c.lightened(0.04), true, 0.76)

	var top_y: float = gy + 4.8 + shaft_h
	# Corbelled circular gallery balcony
	_add_tapered_prism(roof_buf, Vector3(wx, top_y - 0.6, wz), base_r * 0.60, base_r * 0.60, base_r * 0.80, base_r * 0.80, 2.2, 8, 0.2, col_band, col_band.lightened(0.12), true, 0.80)
	# Glowing warm golden glass lantern chamber
	_add_tapered_prism(glow_buf, Vector3(wx, top_y + 1.5, wz), base_r * 0.48, base_r * 0.48, base_r * 0.48, base_r * 0.48, 5.2, 8, 0.2, col_beacon, col_beacon.lightened(0.18), true, 0.96)
	# Dark copper cupola dome & spire finial
	_add_pyramid_cap(roof_buf, Vector3(wx, top_y + 6.6, wz), base_r * 0.58, base_r * 0.58, 5.6, 8, 0.2, col_dome, col_dome.lightened(0.16))
	_add_pyramid_cap(roof_buf, Vector3(wx, top_y + 11.8, wz), base_r * 0.14, base_r * 0.14, 4.2, 6, 0.2, col_dome.lightened(0.1), col_beacon)

	var counts: Dictionary = ctx["counts"] as Dictionary
	counts["lighthouses"] = int(counts["lighthouses"]) + 1


# ------------------------------------------------------------------------------
# 3. Frostgate — Obsidian-Slate Bastion Walls, Ice Watchtowers, Snow Spruce & Crags
# ------------------------------------------------------------------------------

static func _populate_frostgate_backdrop(ctx: Dictionary) -> void:
	var rng: RandomNumberGenerator = ctx["rng"] as RandomNumberGenerator
	var col_slate_wall := Color(0.26, 0.30, 0.36, 1.0)
	var col_slate_trim := Color(0.38, 0.44, 0.52, 1.0)
	var col_ice_roof := Color(0.22, 0.32, 0.42, 1.0)
	var col_snow_lodge := Color(0.76, 0.82, 0.88, 1.0)
	var col_win_dark := Color(0.10, 0.13, 0.18, 1.0)
	var col_beacon := Color(1.0, 0.66, 0.24, 1.0)
	var col_crag_bot := Color(0.20, 0.24, 0.30, 1.0)
	var col_crag_mid := Color(0.36, 0.44, 0.54, 1.0)
	var col_crag_snow := Color(0.88, 0.93, 0.98, 1.0)

	# A. Stepped Obsidian-Slate Outer Bastion Curtain Walls ringing all 4 approaches
	_place_terrace_wall(ctx, Vector2(-1280.0, -5785.0), Vector2(-620.0, -5790.0), 8, 11.5, 4.4, col_slate_wall, col_slate_trim, true)
	_place_terrace_wall(ctx, Vector2(-1305.0, -5740.0), Vector2(-1295.0, -5140.0), 7, 11.0, 4.4, col_slate_wall, col_slate_trim, true)
	_place_terrace_wall(ctx, Vector2(-595.0, -5740.0), Vector2(-605.0, -5140.0), 7, 11.0, 4.4, col_slate_wall, col_slate_trim, true)
	_place_terrace_wall(ctx, Vector2(-1260.0, -5095.0), Vector2(-640.0, -5100.0), 7, 10.5, 4.2, col_slate_wall, col_slate_trim, true)
	# Secondary elevated glacis bastion walls on North & East mountain shelves
	_place_terrace_wall(ctx, Vector2(-1180.0, -5890.0), Vector2(-720.0, -5895.0), 6, 9.5, 4.0, col_slate_wall, col_slate_trim, true)
	_place_terrace_wall(ctx, Vector2(-505.0, -5620.0), Vector2(-510.0, -5260.0), 5, 9.0, 3.8, col_slate_wall, col_slate_trim, true)

	# B. Tall Ice-Slate Beacon Watchtowers at bastion salients
	var tower_pts: Array[Array] = [
		[-1295.0, -5790.0, 8.6, 30.0, 0.45, true],
		[-950.0, -5800.0, 9.2, 34.0, 0.0, true],
		[-605.0, -5790.0, 8.6, 30.0, -0.45, true],
		[-1305.0, -5440.0, 8.4, 28.0, 0.0, false],
		[-595.0, -5440.0, 8.4, 28.0, 0.0, false],
		[-1280.0, -5100.0, 8.2, 27.0, -0.35, true],
		[-950.0, -5090.0, 8.6, 29.0, 0.0, true],
		[-620.0, -5100.0, 8.2, 27.0, 0.35, true],
	]
	for tp: Array in tower_pts:
		_place_watchtower(ctx, float(tp[0]), float(tp[1]), float(tp[2]), float(tp[3]), float(tp[4]), col_slate_wall, col_slate_trim, col_ice_roof, col_beacon, bool(tp[5]), true)

	# C. Clustered Alpine Garrison Lodges tucked along outer bastion terraces
	var lodge_specs: Array[Array] = [
		[-1130.0, -5835.0, 16.0, 11.0, 9.2, 0.12],
		[-1035.0, -5845.0, 18.0, 12.0, 9.8, -0.08],
		[-855.0, -5840.0, 17.0, 11.0, 9.5, 0.10],
		[-755.0, -5832.0, 16.0, 11.0, 9.0, -0.14],
		[-1350.0, -5610.0, 16.0, 11.0, 9.4, 1.52],
		[-1365.0, -5310.0, 17.0, 12.0, 9.8, 1.62],
		[-545.0, -5595.0, 16.0, 11.0, 9.2, 1.48],
		[-535.0, -5305.0, 17.0, 12.0, 9.6, 1.60],
		[-1120.0, -5055.0, 16.0, 11.0, 9.0, 0.08],
		[-780.0, -5052.0, 16.0, 11.0, 9.2, -0.10],
	]
	for ls: Array in lodge_specs:
		_place_villa(ctx, float(ls[0]), float(ls[1]), float(ls[2]), float(ls[3]), float(ls[4]), float(ls[5]), col_slate_wall.lightened(0.08), col_slate_trim, col_snow_lodge, col_win_dark, col_beacon, false, 0.60)

	# D. 14 Faceted Obsidian-Slate & Frost-Blue Alpine Crag Ridge Buttresses framing the outer ring
	for k: int in range(14):
		var ang: float = (float(k) / 14.0) * TAU + 0.18
		var dist: float = 510.0 + rng.randf_range(40.0, 210.0)
		var cx: float = -950.0 + cos(ang) * dist
		var cz: float = -5440.0 + sin(ang) * dist
		_place_mesa_or_crag(ctx, cx, cz, rng.randf_range(40.0, 62.0), rng.randf_range(34.0, 54.0), rng.randf_range(22.0, 38.0), rng.randf_range(0.0, TAU), "alpine_crag", col_crag_bot, col_crag_mid, col_crag_snow)

	# E. 330+ Snow-Laden Subalpine Spruce Ridges blanketing all surrounding slopes
	var spr_cols: Array[Color] = [
		Color(0.68, 0.80, 0.80, 1.0),
		Color(0.76, 0.86, 0.88, 1.0),
		Color(0.62, 0.76, 0.76, 1.0),
	]
	var frost_cols: Array[Color] = [
		Color(0.86, 0.92, 0.96, 1.0),
		Color(0.76, 0.86, 0.90, 1.0),
	]
	for k: int in range(340):
		var ang: float = (float(k) / 340.0) * TAU + rng.randf_range(-0.04, 0.04)
		var rad: float = 310.0 + rng.randf_range(16.0, 295.0)
		var tx: float = -950.0 + cos(ang) * rad
		var tz: float = -5440.0 + sin(ang) * rad
		var is_frost: bool = (k % 3 == 0)
		var col_f: Color = frost_cols[rng.randi() % frost_cols.size()] if is_frost else spr_cols[rng.randi() % spr_cols.size()]
		_try_add_flora(ctx, tx, tz, rng.randf_range(5.4, 9.2), rng.randf_range(13.5, 23.0), rng.randf_range(0.0, TAU), col_f, is_frost, 2.0)


# ------------------------------------------------------------------------------
# 4. Ironvein (Cinder Crown) — Basalt Quarry Terraces, Foundry Smokestacks, Iron Bridges & Caldera
# ------------------------------------------------------------------------------

static func _populate_ironvein_backdrop(ctx: Dictionary) -> void:
	var rng: RandomNumberGenerator = ctx["rng"] as RandomNumberGenerator
	# Warm weathered basalt & iron-oxide canyon palette (matches Wave C26 CAP-04 warm basalt lift;
	# prevents dark-crushed monochrome charcoal silhouettes at horizon range).
	var col_basalt := Color(0.29, 0.26, 0.25, 1.0)
	var col_basalt_trim := Color(0.40, 0.34, 0.30, 1.0)
	var col_iron := Color(0.31, 0.27, 0.26, 1.0)
	var col_rust_iron := Color(0.50, 0.30, 0.20, 1.0)
	var col_win_dark := Color(0.10, 0.09, 0.09, 1.0)
	var col_ember := Color(1.0, 0.44, 0.10, 1.0)
	var col_caldera_bot := Color(0.32, 0.25, 0.22, 1.0)
	var col_caldera_mid := Color(0.45, 0.31, 0.24, 1.0)
	var col_caldera_top := Color(0.55, 0.40, 0.30, 1.0)

	# A. Stepped Basalt Opencast Quarry Terraces (double-benched walls around canyon flanks)
	_place_terrace_wall(ctx, Vector2(-4685.0, -2125.0), Vector2(-4055.0, -2130.0), 7, 10.5, 5.2, col_basalt, col_basalt_trim)
	_place_terrace_wall(ctx, Vector2(-4645.0, -2195.0), Vector2(-4095.0, -2200.0), 6, 12.5, 5.6, col_basalt, col_rust_iron)
	_place_terrace_wall(ctx, Vector2(-4725.0, -2040.0), Vector2(-4715.0, -1520.0), 7, 11.0, 5.2, col_basalt, col_basalt_trim)
	_place_terrace_wall(ctx, Vector2(-4015.0, -2040.0), Vector2(-4025.0, -1520.0), 7, 11.0, 5.2, col_basalt, col_basalt_trim)
	_place_terrace_wall(ctx, Vector2(-4660.0, -1455.0), Vector2(-4080.0, -1460.0), 6, 10.0, 4.8, col_basalt, col_basalt_trim)

	# B. Arched Cast-Iron & Basalt Viaduct Bridges spanning North, East & West outer gorges
	_place_multi_arch_aqueduct(ctx, Vector2(-4590.0, -2245.0), Vector2(-4155.0, -2225.0), Vector2(0.0, -18.0), 8, 17.5, 6.8, col_basalt, col_iron, true)
	# Keep East viaduct's south abutment >= 285m clear of the WILD-01 Canyon corridor (-3780, -1420).
	_place_multi_arch_aqueduct(ctx, Vector2(-3965.0, -1985.0), Vector2(-3968.0, -1638.0), Vector2(20.0, 0.0), 7, 16.5, 6.4, col_basalt, col_iron, true)
	_place_multi_arch_aqueduct(ctx, Vector2(-4785.0, -1975.0), Vector2(-4775.0, -1595.0), Vector2(-20.0, 0.0), 7, 16.5, 6.4, col_basalt, col_iron, true)

	# C. Towering Riveted-Iron & Basalt Blast-Furnace Foundry Smokestacks with Glowing Furnace Grates
	var stack_specs: Array[Array] = [
		[-4585.0, -2165.0, 5.8, 52.0],
		[-4430.0, -2175.0, 6.2, 58.0],
		[-4245.0, -2170.0, 5.6, 48.0],
		[-4085.0, -2160.0, 6.0, 54.0],
		[-4765.0, -1910.0, 5.6, 46.0],
		[-4755.0, -1660.0, 5.8, 50.0],
		[-3980.0, -1870.0, 6.0, 54.0],
		[-3975.0, -1640.0, 5.4, 45.0],
		[-4550.0, -1425.0, 5.6, 48.0],
		[-4180.0, -1430.0, 5.8, 50.0],
	]
	for ss: Array in stack_specs:
		_place_foundry_smokestack(ctx, float(ss[0]), float(ss[1]), float(ss[2]), float(ss[3]), col_basalt, col_iron, col_rust_iron, col_ember)

	# D. Iron Quarry Derrick Cranes & Industrial Smelter Sheds
	var crane_pts: Array[Array] = [
		[-4515.0, -2120.0, 0.4],
		[-4325.0, -2122.0, -0.3],
		[-4145.0, -2118.0, 0.2],
		[-4715.0, -1880.0, 1.5],
		[-4710.0, -1685.0, 1.7],
		[-4020.0, -1875.0, -1.6],
		[-4025.0, -1670.0, -1.4],
		[-4365.0, -1445.0, -0.5],
	]
	for cp: Array in crane_pts:
		_place_quarry_crane(ctx, float(cp[0]), float(cp[1]), float(cp[2]), col_iron, col_rust_iron)

	var shed_specs: Array[Array] = [
		[-4545.0, -2140.0, 20.0, 13.0, 10.5, 0.08],
		[-4355.0, -2148.0, 22.0, 14.0, 11.2, -0.05],
		[-4170.0, -2142.0, 19.0, 12.0, 10.2, 0.12],
		[-4465.0, -2225.0, 20.0, 13.0, 11.0, -0.10],
		[-4265.0, -2220.0, 20.0, 13.0, 10.8, 0.08],
		[-4760.0, -1815.0, 18.0, 12.0, 10.0, 1.55],
		[-4755.0, -1580.0, 17.0, 12.0, 9.6, 1.48],
		[-4765.0, -2005.0, 18.0, 12.0, 10.2, 1.62],
		[-3980.0, -1765.0, 19.0, 13.0, 10.6, 1.58],
		[-3975.0, -1975.0, 18.0, 12.0, 10.2, 1.48],
		[-4018.0, -1590.0, 18.0, 12.0, 9.8, 1.64],
		[-4495.0, -1435.0, 18.0, 12.0, 9.8, 0.10],
		[-4360.0, -1418.0, 20.0, 13.0, 10.4, -0.06],
		[-4225.0, -1440.0, 18.0, 12.0, 9.8, -0.12],
	]
	for sh: Array in shed_specs:
		_place_villa(ctx, float(sh[0]), float(sh[1]), float(sh[2]), float(sh[3]), float(sh[4]), float(sh[5]), col_basalt.lightened(0.06), col_basalt_trim, col_rust_iron, col_win_dark, col_ember, false, 0.36)

	# Basalt Watch-Pylons on the quarry rim
	_place_watchtower(ctx, -4685.0, -2140.0, 7.6, 26.0, 0.35, col_basalt, col_iron, col_rust_iron, col_ember, true, false)
	_place_watchtower(ctx, -4055.0, -2140.0, 7.6, 26.0, -0.35, col_basalt, col_iron, col_rust_iron, col_ember, true, false)
	_place_watchtower(ctx, -4675.0, -1455.0, 7.2, 24.0, -0.25, col_basalt, col_iron, col_rust_iron, col_ember, true, false)
	_place_watchtower(ctx, -4065.0, -1455.0, 7.2, 24.0, 0.25, col_basalt, col_iron, col_rust_iron, col_ember, true, false)

	# E. Stratified Flat-Topped Volcanic Canyon Mesas framing the distant rim
	# Honor all configured wilderness/POI corridor exclusions (WILD-01 canyon lair & DIO-03 overlook)
	# so outer-rim mesas never intrude into live canyon corridors while preserving Ironvein's iconic rim.
	var iv_center := Vector2(-4370.0, -1790.0)
	var iv_corridors: Array = ctx.get("corridor_exclusions", []) as Array
	var placed_mesa_xz: Array[Vector2] = []
	for k: int in range(15):
		var ang: float = (float(k) / 15.0) * TAU + 0.12
		var dist: float = 515.0 + rng.randf_range(35.0, 185.0)
		var m_rx: float = rng.randf_range(52.0, 78.0)
		var m_rz: float = rng.randf_range(42.0, 66.0)
		var m_h: float = rng.randf_range(34.0, 64.0)
		var m_yaw: float = rng.randf_range(0.0, TAU)
		var mesa_edge_r: float = maxf(m_rx, m_rz) * 1.24 + 4.0
		var cx: float = iv_center.x + cos(ang) * dist
		var cz: float = iv_center.y + sin(ang) * dist
		if _is_in_corridor_exclusion(ctx, cx, cz, mesa_edge_r, "mesa"):
			# Gently nudge away from the nearest violated corridor along the caldera rim;
			# skip cleanly if inside the open eastern canyon mouth so mesas never stack or intrude.
			var nearest_c_ang: float = ang
			var nearest_d_sq: float = INF
			for c_v: Variant in iv_corridors:
				var c: Dictionary = c_v as Dictionary
				if float(c.get("mesa_radius_m", 0.0)) <= 0.0:
					continue
				var c_xz: Vector2 = c["center_xz"] as Vector2
				var d_sq: float = Vector2(cx, cz).distance_squared_to(c_xz)
				if d_sq < nearest_d_sq:
					nearest_d_sq = d_sq
					nearest_c_ang = atan2(c_xz.y - iv_center.y, c_xz.x - iv_center.x)
			var d_ang: float = wrapf(ang - nearest_c_ang, -PI, PI)
			var push_dir: float = 1.0 if d_ang >= 0.0 else -1.0
			var found_slot: bool = false
			for _step: int in range(10):
				ang += push_dir * 0.045
				cx = iv_center.x + cos(ang) * dist
				cz = iv_center.y + sin(ang) * dist
				if not _is_in_corridor_exclusion(ctx, cx, cz, mesa_edge_r, "mesa"):
					found_slot = true
					break
			if not found_slot:
				continue
		var too_close_peer: bool = false
		var cand_xz := Vector2(cx, cz)
		for prev_xz: Vector2 in placed_mesa_xz:
			if cand_xz.distance_squared_to(prev_xz) < 115.0 * 115.0:
				too_close_peer = true
				break
		if too_close_peer:
			continue
		if _place_mesa_or_crag(ctx, cx, cz, m_rx, m_rz, m_h, m_yaw, "volcanic_caldera", col_caldera_bot, col_caldera_mid, col_caldera_top, col_ember):
			placed_mesa_xz.append(cand_xz)

	# F. 195 Windswept Canyon Juniper & Highland Scrub-Cedar Clusters
	var juniper_cols: Array[Color] = [
		Color(0.56, 0.58, 0.44, 1.0),
		Color(0.64, 0.57, 0.41, 1.0),
		Color(0.49, 0.47, 0.40, 1.0),
	]
	var scrub_cols: Array[Color] = [
		Color(0.52, 0.57, 0.40, 1.0),
		Color(0.68, 0.54, 0.36, 1.0),
	]
	for k: int in range(195):
		var ang: float = (float(k) / 195.0) * TAU + rng.randf_range(-0.05, 0.05)
		var rad: float = 315.0 + rng.randf_range(20.0, 275.0)
		var tx: float = iv_center.x + cos(ang) * rad
		var tz: float = iv_center.y + sin(ang) * rad
		var is_scrub: bool = (k % 3 == 0)
		var cf: Color = scrub_cols[rng.randi() % scrub_cols.size()] if is_scrub else juniper_cols[rng.randi() % juniper_cols.size()]
		var sc_xz: float = rng.randf_range(5.4, 9.2) if not is_scrub else rng.randf_range(4.8, 8.2)
		var sc_y: float = rng.randf_range(5.5, 10.5) if not is_scrub else rng.randf_range(6.8, 11.5)
		var flora_pad: float = sc_xz * 0.75 + 2.0
		if _is_in_corridor_exclusion(ctx, tx, tz, flora_pad, "flora"):
			var nearest_f_ang: float = ang
			var nearest_f_sq: float = INF
			for c_v: Variant in iv_corridors:
				var c: Dictionary = c_v as Dictionary
				if float(c.get("flora_radius_m", 0.0)) <= 0.0:
					continue
				var c_xz: Vector2 = c["center_xz"] as Vector2
				var d_sq: float = Vector2(tx, tz).distance_squared_to(c_xz)
				if d_sq < nearest_f_sq:
					nearest_f_sq = d_sq
					nearest_f_ang = atan2(c_xz.y - iv_center.y, c_xz.x - iv_center.x)
			var df_ang: float = wrapf(ang - nearest_f_ang, -PI, PI)
			var f_push: float = 1.0 if df_ang >= 0.0 else -1.0
			for _fstep: int in range(6):
				ang += f_push * 0.09
				tx = iv_center.x + cos(ang) * rad
				tz = iv_center.y + sin(ang) * rad
				if not _is_in_corridor_exclusion(ctx, tx, tz, flora_pad, "flora"):
					break
		_try_add_flora(ctx, tx, tz, sc_xz, sc_y, rng.randf_range(0.0, TAU), cf, is_scrub, 2.0)


static func _place_foundry_smokestack(
	ctx: Dictionary,
	wx: float,
	wz: float,
	base_r: float,
	height: float,
	col_basalt: Color,
	col_iron: Color,
	col_rust: Color,
	col_ember: Color
) -> void:
	if _is_in_exclusion(ctx, wx, wz, base_r + 3.0):
		return
	var gy: float = _sample_footprint_min_y(ctx, wx, wz, base_r * 0.8, base_r * 0.8)
	var allow_h: float = _resolve_allowed_height(ctx, wx, wz, gy, height, 18.0)
	if allow_h < 0.0:
		return
	var use_h: float = minf(height, allow_h)
	var arch_buf: _BackdropMeshBuf = ctx["arch"] as _BackdropMeshBuf
	var roof_buf: _BackdropMeshBuf = ctx["roof"] as _BackdropMeshBuf
	var glow_buf: _BackdropMeshBuf = ctx["glow"] as _BackdropMeshBuf

	# Heavy battered basalt furnace plinth (-14m skirt)
	_add_tapered_prism(arch_buf, Vector3(wx, gy - 14.0, wz), base_r * 1.48, base_r * 1.48, base_r * 1.15, base_r * 1.15, 22.0, 8, 0.2, col_basalt.darkened(0.16), col_basalt, true, 0.62)
	# Glowing lower furnace intake grates on 4 cardinal sides
	for axis: int in range(4):
		var d_off: float = base_r * 1.24
		var lx: float = d_off if axis == 2 else (-d_off if axis == 3 else 0.0)
		var lz: float = d_off if axis == 0 else (-d_off if axis == 1 else 0.0)
		_add_window_quad(glow_buf, Vector3(wx, 0.0, wz), lx, gy + 4.0, lz, base_r * 0.65, 3.6, axis, 0.0, col_ember)

	# Tall tapered octagonal chimney shaft
	_add_tapered_prism(arch_buf, Vector3(wx, gy + 7.5, wz), base_r * 0.98, base_r * 0.98, base_r * 0.56, base_r * 0.56, use_h - 7.5, 8, 0.2, col_basalt, col_basalt.lightened(0.06), true, 0.74)

	# 3 riveted iron reinforcement bands + crown collar
	for frac: float in [0.35, 0.64, 0.92]:
		var by: float = gy + 7.5 + (use_h - 7.5) * frac
		var br: float = lerpf(base_r * 0.98, base_r * 0.56, frac) + 0.55
		_add_tapered_prism(roof_buf, Vector3(wx, by, wz), br, br, br, br, 1.5, 8, 0.2, col_iron, col_rust, true, 0.80)
	# Glowing furnace crown vent rim
	_add_tapered_prism(glow_buf, Vector3(wx, gy + use_h - 0.3, wz), base_r * 0.44, base_r * 0.44, base_r * 0.38, base_r * 0.38, 1.6, 8, 0.2, col_ember, col_ember.lightened(0.25), true, 0.96)

	var counts: Dictionary = ctx["counts"] as Dictionary
	counts["smokestacks"] = int(counts["smokestacks"]) + 1


static func _place_quarry_crane(
	ctx: Dictionary,
	wx: float,
	wz: float,
	yaw: float,
	col_iron: Color,
	col_rust: Color
) -> void:
	if _is_in_exclusion(ctx, wx, wz, 8.0):
		return
	var gy: float = _sample_ground_y(ctx, wx, wz)
	var allow_h: float = _resolve_allowed_height(ctx, wx, wz, gy, 24.0, 12.0)
	if allow_h < 0.0:
		return
	var roof_buf: _BackdropMeshBuf = ctx["roof"] as _BackdropMeshBuf
	var cy: float = cos(yaw)
	var sy: float = sin(yaw)
	# Grounded crane mast
	_add_box(roof_buf, Vector3(wx, gy - 10.0, wz), 2.4, 28.0, 2.4, yaw, col_iron, col_rust, 0.68, true)
	# Horizontal jib boom extending outward
	var jib_p: Vector3 = _xf_pt(Vector3(wx, gy + 16.5, wz), 7.5, 0.0, 0.0, cy, sy)
	_add_box(roof_buf, jib_p, 18.0, 1.6, 1.6, yaw, col_rust, col_rust.lightened(0.1), 0.80, true)
	# Counterweight block
	var cw_p: Vector3 = _xf_pt(Vector3(wx, gy + 15.2, wz), -4.5, 0.0, 0.0, cy, sy)
	_add_box(roof_buf, cw_p, 3.6, 3.2, 3.0, yaw, col_iron, col_iron.lightened(0.08), 0.76, true)

	var counts: Dictionary = ctx["counts"] as Dictionary
	counts["cranes"] = int(counts["cranes"]) + 1


# ------------------------------------------------------------------------------
# 5. Whitebirch (Silverwood) — Sylvan Garden Terraces, Pavilions, Bridges & Dense Canopy Hills
# ------------------------------------------------------------------------------

static func _populate_whitebirch_backdrop(ctx: Dictionary) -> void:
	var rng: RandomNumberGenerator = ctx["rng"] as RandomNumberGenerator
	var col_lime := Color(0.87, 0.85, 0.78, 1.0)
	var col_lime_trim := Color(0.93, 0.91, 0.85, 1.0)
	var col_jade := Color(0.20, 0.44, 0.34, 1.0)
	var col_lantern := Color(1.0, 0.86, 0.56, 1.0)
	var col_outcrop_bot := Color(0.56, 0.57, 0.52, 1.0)
	var col_outcrop_mid := Color(0.72, 0.72, 0.66, 1.0)
	var col_outcrop_moss := Color(0.32, 0.52, 0.28, 1.0)

	# A. Stepped Pale-Limestone Sylvan Garden Terraces & Balustrades (extra focus on East flank for Shot 06!)
	_place_terrace_wall(ctx, Vector2(4638.0, -2255.0), Vector2(4662.0, -1775.0), 7, 5.2, 2.4, col_lime, col_lime_trim)
	_place_terrace_wall(ctx, Vector2(4715.0, -2215.0), Vector2(4735.0, -1810.0), 6, 5.8, 2.4, col_lime, col_lime_trim)
	_place_terrace_wall(ctx, Vector2(4140.0, -2305.0), Vector2(4585.0, -2295.0), 6, 5.2, 2.4, col_lime, col_lime_trim)
	_place_terrace_wall(ctx, Vector2(4075.0, -2240.0), Vector2(4060.0, -1790.0), 6, 4.8, 2.4, col_lime, col_lime_trim)
	_place_terrace_wall(ctx, Vector2(4150.0, -1735.0), Vector2(4575.0, -1745.0), 6, 4.8, 2.4, col_lime, col_lime_trim)

	# B. Curved Arched Pale-Limestone Sylvan Viaduct Bridges (East hillside, North garden ravine & West creek)
	_place_multi_arch_aqueduct(ctx, Vector2(4675.0, -2165.0), Vector2(4785.0, -1855.0), Vector2(22.0, 0.0), 7, 13.5, 5.2, col_lime, col_lime_trim, false)
	_place_multi_arch_aqueduct(ctx, Vector2(4220.0, -2375.0), Vector2(4545.0, -2365.0), Vector2(0.0, -18.0), 7, 13.0, 5.0, col_lime, col_lime_trim, false)
	_place_multi_arch_aqueduct(ctx, Vector2(3985.0, -2180.0), Vector2(3975.0, -1865.0), Vector2(-18.0, 0.0), 6, 12.5, 4.8, col_lime, col_lime_trim, false)

	# C. Tiered Octagonal Silverwood Tea & Watch Pavilions with Jade Roofs & Glowing Paper Lanterns
	var pav_specs: Array[Array] = [
		# East hillside overlooks (directly replacing Shot 06 bare khaki hill!)
		[4695.0, -2140.0, 7.4, 17.0],
		[4695.0, -2045.0, 7.8, 18.5],
		[4775.0, -1955.0, 8.4, 20.5],
		[4705.0, -1845.0, 7.4, 17.0],
		[4835.0, -2065.0, 7.6, 18.0],
		# North garden overlooks
		[4240.0, -2345.0, 7.6, 17.5],
		[4360.0, -2420.0, 8.2, 19.5],
		[4480.0, -2350.0, 8.0, 18.5],
		# West & South overlooks
		[4025.0, -2115.0, 7.4, 17.0],
		[4035.0, -1885.0, 7.2, 16.5],
		[4260.0, -1685.0, 7.4, 17.0],
		[4455.0, -1690.0, 7.6, 17.5],
		# 3 Distant Ridge-Crest Sylvan Watch-Pavilions crowning the N, NE & Far-E skyline ridges (Shot 06!)
		[4520.0, -2590.0, 8.8, 22.0],
		[4885.0, -2465.0, 8.8, 22.0],
		[5045.0, -2060.0, 9.0, 22.5],
	]
	for ps: Array in pav_specs:
		_place_sylvan_pavilion(ctx, float(ps[0]), float(ps[1]), float(ps[2]), float(ps[3]), col_lime, col_lime_trim, col_jade, col_lantern)

	# C2. Sylvan Pale-Limestone Garden Estates & Conservatory Villas with Jade Hipped Roofs
	var wb_win_dark := Color(0.15, 0.22, 0.20, 1.0)
	var wb_villas: Array[Array] = [
		[4658.0, -2195.0, 15.0, 11.0, 8.8, 1.54],
		[4665.0, -1985.0, 16.0, 11.0, 9.2, 1.48],
		[4660.0, -1795.0, 15.0, 11.0, 8.6, 1.62],
		[4760.0, -2105.0, 16.0, 11.0, 9.4, 1.42],
		[4755.0, -1885.0, 15.0, 11.0, 9.0, 1.66],
		[4195.0, -2325.0, 15.0, 11.0, 8.8, 0.12],
		[4355.0, -2328.0, 16.0, 11.0, 9.2, -0.06],
		[4520.0, -2322.0, 15.0, 11.0, 8.8, 0.16],
		[4052.0, -2005.0, 15.0, 11.0, 8.6, 1.56],
		[4058.0, -1810.0, 15.0, 11.0, 8.6, 1.48],
		[4220.0, -1715.0, 15.0, 11.0, 8.6, 0.08],
		[4495.0, -1718.0, 15.0, 11.0, 8.8, -0.10],
	]
	for wv: Array in wb_villas:
		_place_villa(ctx, float(wv[0]), float(wv[1]), float(wv[2]), float(wv[3]), float(wv[4]), float(wv[5]), col_lime, col_lime_trim.darkened(0.08), col_jade, wb_win_dark, col_lantern, true, 0.40)

	# D. Subtle Moss-Capped Pale Limestone Ridge Outcrops framing upper forest crests (full 360°)
	var outcrop_specs: Array[Array] = [
		[4875.0, -2175.0, 48.0, 38.0, 26.0, 0.25],
		[4925.0, -1985.0, 54.0, 42.0, 32.0, -0.18],
		[4860.0, -1775.0, 46.0, 36.0, 24.0, 0.42],
		[4795.0, -2425.0, 48.0, 38.0, 26.0, -0.25],
		[4360.0, -2545.0, 58.0, 42.0, 30.0, 0.10],
		[3925.0, -2455.0, 48.0, 38.0, 26.0, 0.30],
		[3855.0, -2025.0, 50.0, 40.0, 28.0, -0.32],
		[4355.0, -1505.0, 48.0, 38.0, 24.0, 0.20],
	]
	for os: Array in outcrop_specs:
		_place_mesa_or_crag(ctx, float(os[0]), float(os[1]), float(os[2]), float(os[3]), float(os[4]), float(os[5]), "mossy_outcrop", col_outcrop_bot, col_outcrop_mid, col_outcrop_moss)

	# E. 390+ Lush Multi-Tiered Whitebirch, Emerald, Sunlit Gold & Sakura Canopy Clusters
	var emerald_cols: Array[Color] = [
		Color(0.20, 0.48, 0.24, 1.0),
		Color(0.26, 0.55, 0.28, 1.0),
		Color(0.16, 0.42, 0.25, 1.0),
		Color(0.23, 0.52, 0.26, 1.0),
	]
	var accent_cols: Array[Color] = [
		Color(0.56, 0.64, 0.25, 1.0),
		Color(0.86, 0.64, 0.70, 1.0),
		Color(0.42, 0.60, 0.28, 1.0),
		Color(0.78, 0.58, 0.64, 1.0),
	]
	# Extra dense hillside canopy blanket directly across East slope (x=4620..4970, z=-2360..-1680) for Shot 06!
	for ei: int in range(130):
		var tx: float = rng.randf_range(4622.0, 4970.0)
		var tz: float = rng.randf_range(-2360.0, -1680.0)
		var is_acc: bool = (ei % 3 == 0)
		var cf: Color = accent_cols[rng.randi() % accent_cols.size()] if is_acc else emerald_cols[rng.randi() % emerald_cols.size()]
		_try_add_flora(ctx, tx, tz, rng.randf_range(9.5, 16.5), rng.randf_range(13.0, 23.0), rng.randf_range(0.0, TAU), cf, is_acc, 2.8)

	# +240 Larger-Scaled (1.4x-2.2x) Elevated Birch/Emerald/Gold/Sakura Ridge Canopy Clusters blanketing
	# the 300m..760m N, NE, and Far-E outer ridges visible in Shot 06 (ZERO bare smooth pale hills!)
	for rk: int in range(120):
		# Top-left North / Northeast distant ridge (x=4280..4820, z=-2800..-2285)
		var tx_n: float = rng.randf_range(4280.0, 4820.0)
		var tz_n: float = rng.randf_range(-2800.0, -2285.0)
		var is_acc_n: bool = (rk % 3 == 0)
		var cf_n: Color = accent_cols[rng.randi() % accent_cols.size()] if is_acc_n else emerald_cols[rng.randi() % emerald_cols.size()]
		_try_add_flora(ctx, tx_n, tz_n, rng.randf_range(16.0, 28.0), rng.randf_range(21.0, 35.0), rng.randf_range(0.0, TAU), cf_n, is_acc_n, 3.2)

	for rk2: int in range(125):
		# Far-right East & Northeast distant ridge (x=4625..5280, z=-2520..-1720)
		var tx_e: float = rng.randf_range(4625.0, 5280.0)
		var tz_e: float = rng.randf_range(-2520.0, -1720.0)
		var is_acc_e: bool = (rk2 % 3 == 1)
		var cf_e: Color = accent_cols[rng.randi() % accent_cols.size()] if is_acc_e else emerald_cols[rng.randi() % emerald_cols.size()]
		_try_add_flora(ctx, tx_e, tz_e, rng.randf_range(16.0, 28.0), rng.randf_range(21.0, 35.0), rng.randf_range(0.0, TAU), cf_e, is_acc_e, 3.2)

	# Full 360° ancient forest skyline blanket around all 4 flanks
	for k: int in range(270):
		var ang: float = (float(k) / 270.0) * TAU + rng.randf_range(-0.04, 0.04)
		var rad_x: float = 270.0 + rng.randf_range(14.0, 290.0)
		var rad_z: float = 270.0 + rng.randf_range(14.0, 285.0)
		var tx: float = 4360.0 + cos(ang) * rad_x
		var tz: float = -2020.0 + sin(ang) * rad_z
		var is_acc2: bool = (k % 3 == 1)
		var cf2: Color = accent_cols[rng.randi() % accent_cols.size()] if is_acc2 else emerald_cols[rng.randi() % emerald_cols.size()]
		_try_add_flora(ctx, tx, tz, rng.randf_range(9.0, 16.0), rng.randf_range(12.5, 22.0), rng.randf_range(0.0, TAU), cf2, is_acc2, 2.8)


static func _place_sylvan_pavilion(
	ctx: Dictionary,
	wx: float,
	wz: float,
	radius: float,
	height: float,
	col_stone: Color,
	col_trim: Color,
	col_jade: Color,
	col_lantern: Color
) -> void:
	if _is_in_exclusion(ctx, wx, wz, radius + 3.0):
		return
	var gy: float = _sample_footprint_min_y(ctx, wx, wz, radius * 0.7, radius * 0.7)
	var allow_h: float = _resolve_allowed_height(ctx, wx, wz, gy, height + 5.0, 10.0)
	if allow_h < 0.0:
		return
	var arch_buf: _BackdropMeshBuf = ctx["arch"] as _BackdropMeshBuf
	var roof_buf: _BackdropMeshBuf = ctx["roof"] as _BackdropMeshBuf
	var glow_buf: _BackdropMeshBuf = ctx["glow"] as _BackdropMeshBuf

	# Grounded octagonal pale-limestone plinth (-12m skirt)
	_add_tapered_prism(arch_buf, Vector3(wx, gy - 12.0, wz), radius * 1.18, radius * 1.18, radius * 1.05, radius * 1.05, 15.2, 8, 0.2, col_stone.darkened(0.08), col_trim, true, 0.66)
	# 8 slender pale columns around the open gallery
	var col_h: float = height * 0.44
	for ci: int in range(8):
		var a: float = TAU * float(ci) / 8.0 + 0.2
		var cx: float = wx + cos(a) * (radius * 0.82)
		var cz: float = wz + sin(a) * (radius * 0.82)
		_add_box(arch_buf, Vector3(cx, gy + 3.0, cz), 0.75, col_h, 0.75, a, col_trim, col_trim, 0.78, true)
	# Warm glowing inner paper-lantern sanctuary core
	_add_tapered_prism(glow_buf, Vector3(wx, gy + 4.4, wz), radius * 0.34, radius * 0.34, radius * 0.34, radius * 0.34, col_h * 0.65, 8, 0.2, col_lantern, col_lantern.lightened(0.16), true, 0.96)
	# Lower sweeping jade-green octagonal eaves
	var y_eave1: float = gy + 3.0 + col_h
	_add_tapered_prism(roof_buf, Vector3(wx, y_eave1 - 0.3, wz), radius * 1.38, radius * 1.38, radius * 0.86, radius * 0.86, height * 0.22, 8, 0.2, col_jade.darkened(0.08), col_jade.lightened(0.08), true, 0.76)
	# Upper clerestory drum & second curved jade tier + golden finial
	var y_eave2: float = y_eave1 + height * 0.20
	_add_tapered_prism(arch_buf, Vector3(wx, y_eave2, wz), radius * 0.62, radius * 0.62, radius * 0.58, radius * 0.58, height * 0.14, 8, 0.2, col_trim, col_trim, true, 0.82)
	_add_pyramid_cap(roof_buf, Vector3(wx, y_eave2 + height * 0.13, wz), radius * 0.96, radius * 0.96, height * 0.28, 8, 0.2, col_jade, col_jade.lightened(0.16))
	_add_pyramid_cap(glow_buf, Vector3(wx, y_eave2 + height * 0.40, wz), radius * 0.16, radius * 0.16, 2.2, 6, 0.2, col_lantern, Color(1.0, 0.96, 0.76))

	var counts: Dictionary = ctx["counts"] as Dictionary
	counts["pavilions"] = int(counts["pavilions"]) + 1

