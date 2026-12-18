class_name DestructionScene
extends Node3D

## Destruction & debris scene controller (Wave 211B).
## Integrates CollisionSwapManager with dynamically probed SeedTerrainEditsNode,
## manages Jolt RigidBody3D large debris chunks with sleep/settle solidification,
## pools small cosmetic rubble fragments with zero Jolt physics overhead,
## and guarantees 0 leaked nodes/RIDs on shutdown() / _exit_tree().

const DEFAULT_RUBBLE_POOL_CAPACITY: int = 24
const SLEEP_LINEAR_EPS: float = 0.05
const SLEEP_ANGULAR_EPS: float = 0.05
const SETTLE_TICKS_REQUIRED: int = 2

var _swap_manager: CollisionSwapManager = null
var _edits_node: Node = null
var _debris_root: Node3D = null
var _rubble_root: Node3D = null
var _active_debris: Array[Dictionary] = []
var _rubble_pool: Array[MeshInstance3D] = []
var _rubble_capacity: int = DEFAULT_RUBBLE_POOL_CAPACITY
var _rubble_cursor: int = 0
var _default_scope: Dictionary = {
	"world": "cinder_crown",
	"domain": 1,
	"floor": 0,
	"region": "quarry_01",
	"epoch": 1,
}
var _solidified_count: int = 0
var _is_shutdown: bool = false


func _init() -> void:
	_swap_manager = CollisionSwapManager.new()
	_debris_root = Node3D.new()
	_debris_root.name = "DebrisRoot"
	add_child(_debris_root)

	_rubble_root = Node3D.new()
	_rubble_root.name = "RubblePoolRoot"
	add_child(_rubble_root)

	# Dynamically probe GDExtension SeedTerrainEditsNode (never static Seed*Node typing)
	if ClassDB.class_exists(&"SeedTerrainEditsNode"):
		var obj: Object = ClassDB.instantiate(&"SeedTerrainEditsNode")
		if obj != null and obj is Node:
			_edits_node = obj as Node
			_edits_node.name = "SeedTerrainEditsBridge"
			add_child(_edits_node)
			_swap_manager.attach_edits_node(_edits_node)
		elif obj != null and not (obj is RefCounted):
			obj.free()


func _exit_tree() -> void:
	shutdown()


func set_default_scope(scope: Dictionary) -> void:
	_default_scope = scope.duplicate(true)


func get_default_scope_id() -> String:
	return CollisionSwapManager.make_scope_id(_default_scope)


func set_rubble_pool_capacity(capacity: int) -> void:
	var clamped: int = maxi(1, capacity)
	_rubble_capacity = clamped
	while _rubble_pool.size() > _rubble_capacity:
		var extra: MeshInstance3D = _rubble_pool.pop_back()
		if extra != null and is_instance_valid(extra):
			if extra.get_parent() != null:
				extra.get_parent().remove_child(extra)
			extra.free()
	if _rubble_cursor >= _rubble_capacity:
		_rubble_cursor = 0


func get_swap_manager() -> CollisionSwapManager:
	return _swap_manager


func get_edits_node() -> Node:
	return _edits_node


func stage_terrain_edit(edit_set: Dictionary) -> Dictionary:
	if _swap_manager == null:
		return {"ok": false, "code": "shutdown"}
	return _swap_manager.stage_patch(edit_set)


func commit_physics_safe_point(active_bodies: Array = []) -> Dictionary:
	if _swap_manager == null:
		return {"ok": false, "code": "shutdown"}
	return _swap_manager.commit_ready_at_physics_safe_point(active_bodies)


func cancel_scope(scope_id: String) -> Dictionary:
	if _swap_manager == null:
		return {"ok": false, "code": "shutdown"}
	return _swap_manager.cancel_scope(scope_id)


func spawn_debris_chunk(
	world_pos: Vector3,
	size: Vector3 = Vector3(0.6, 0.6, 0.6),
	mass_kg: float = 15.0,
	material_name: String = "stone"
) -> RigidBody3D:
	if _is_shutdown or _debris_root == null:
		return null

	var body: RigidBody3D = RigidBody3D.new()
	body.name = "DebrisChunk_%d" % (_active_debris.size() + _solidified_count + 1)
	body.mass = maxf(0.1, mass_kg)
	body.can_sleep = true
	body.position = world_pos

	var col: CollisionShape3D = CollisionShape3D.new()
	var box_shape: BoxShape3D = BoxShape3D.new()
	box_shape.size = size
	col.shape = box_shape
	body.add_child(col)

	var mesh_inst: MeshInstance3D = MeshInstance3D.new()
	var box_mesh: BoxMesh = BoxMesh.new()
	box_mesh.size = size
	mesh_inst.mesh = box_mesh
	body.add_child(mesh_inst)

	_debris_root.add_child(body)
	_active_debris.append({
		"body": body,
		"material": material_name,
		"size": size,
		"still_ticks": 0,
	})
	return body


func spawn_rubble_fragment(world_pos: Vector3, scale_m: float = 0.12) -> MeshInstance3D:
	if _is_shutdown or _rubble_root == null:
		return null

	var clamped_scale: float = clampf(scale_m, 0.04, 0.35)
	if _rubble_pool.size() < _rubble_capacity:
		var frag: MeshInstance3D = MeshInstance3D.new()
		frag.name = "CosmeticRubble_%d" % _rubble_pool.size()
		var box_mesh: BoxMesh = BoxMesh.new()
		box_mesh.size = Vector3.ONE * clamped_scale
		frag.mesh = box_mesh
		frag.position = world_pos
		_rubble_root.add_child(frag)
		_rubble_pool.append(frag)
		return frag

	# Bounded ring-buffer reuse: zero extra allocations, zero Jolt physics overhead
	var recycled: MeshInstance3D = _rubble_pool[_rubble_cursor]
	_rubble_cursor = (_rubble_cursor + 1) % _rubble_capacity
	if recycled != null and is_instance_valid(recycled):
		recycled.position = world_pos
		recycled.visible = true
	return recycled


func settle_sleeping_debris(scope: Dictionary = {}, force_sleep_check: bool = false) -> Dictionary:
	if _is_shutdown or _swap_manager == null:
		return {"ok": false, "settled_count": 0, "remaining_debris": 0, "solidified_cells": []}

	var target_scope: Dictionary = _default_scope if scope.is_empty() else scope
	var scope_id: String = CollisionSwapManager.make_scope_id(target_scope)

	var settled_entries: Array[Dictionary] = []
	var remaining: Array[Dictionary] = []

	for entry: Dictionary in _active_debris:
		var body: RigidBody3D = entry.get("body", null) as RigidBody3D
		if body == null or not is_instance_valid(body):
			continue
		var lin_speed: float = body.linear_velocity.length()
		var ang_speed: float = body.angular_velocity.length()
		var is_quiet: bool = lin_speed <= SLEEP_LINEAR_EPS and ang_speed <= SLEEP_ANGULAR_EPS
		if is_quiet:
			entry["still_ticks"] = int(entry.get("still_ticks", 0)) + 1
		else:
			entry["still_ticks"] = 0

		var ready_to_solidify: bool = body.sleeping or (is_quiet and (force_sleep_check or int(entry["still_ticks"]) >= SETTLE_TICKS_REQUIRED))
		if ready_to_solidify:
			settled_entries.append(entry)
		else:
			remaining.append(entry)

	if settled_entries.is_empty():
		_active_debris = remaining
		return {
			"ok": true,
			"settled_count": 0,
			"remaining_debris": _active_debris.size(),
			"solidified_cells": [],
		}

	var cell_updates: Array = []
	var bricks: Array = []
	var collider_changes: Array = []
	var solidified_cells: Array[Vector3i] = []

	for entry: Dictionary in settled_entries:
		var body: RigidBody3D = entry["body"] as RigidBody3D
		var p: Vector3 = body.position
		var cell: Vector3i = Vector3i(int(floor(p.x)), int(floor(p.y)), int(floor(p.z)))
		solidified_cells.append(cell)
		cell_updates.append({
			"coord": cell,
			"solid": true,
			"material": str(entry.get("material", "stone")),
		})
		bricks.append({
			"coord": [cell.x, cell.y, cell.z],
			"revision": _swap_manager.get_active_revision(scope_id) + 1,
			"dirty_mask": 1,
		})
		collider_changes.append({
			"brick": [cell.x, cell.y, cell.z],
			"change_kind": "solidify_debris",
			"box_count": 1,
		})

	var base_rev: int = _swap_manager.get_active_revision(scope_id)
	var next_rev: int = base_rev + 1
	var snap: Dictionary = _swap_manager.get_active_snapshot(scope_id)
	var water_rev: int = int(snap.get("water_revision", 0))

	var stage_res: Dictionary = _swap_manager.stage_patch({
		"scope": target_scope,
		"base_rev": base_rev,
		"rev": next_rev,
		"bricks": bricks,
		"collider_changes": collider_changes,
		"portal_changes": [],
		"water_revision": water_rev,
		"cell_updates": cell_updates,
	})
	if not bool(stage_res.get("ok", false)):
		return {
			"ok": false,
			"settled_count": 0,
			"remaining_debris": _active_debris.size(),
			"solidified_cells": [],
		}

	var commit_res: Dictionary = _swap_manager.commit_ready_at_physics_safe_point([])
	var committed_list: Array = commit_res.get("committed_tokens", []) as Array
	if committed_list.is_empty():
		return {
			"ok": false,
			"settled_count": 0,
			"remaining_debris": _active_debris.size(),
			"solidified_cells": [],
		}

	# Free solidified RigidBody3D instances so they release Jolt physics budget
	for entry: Dictionary in settled_entries:
		var body: RigidBody3D = entry["body"] as RigidBody3D
		if body != null and is_instance_valid(body):
			if body.get_parent() != null:
				body.get_parent().remove_child(body)
			body.free()

	_active_debris = remaining
	_solidified_count += settled_entries.size()

	return {
		"ok": true,
		"settled_count": settled_entries.size(),
		"remaining_debris": _active_debris.size(),
		"solidified_cells": solidified_cells,
		"new_rev": next_rev,
	}


func get_active_debris_count() -> int:
	return _active_debris.size()


func get_rubble_pool_count() -> int:
	return _rubble_pool.size()


func get_rubble_pool_capacity() -> int:
	return _rubble_capacity


func get_rubble_physics_body_count() -> int:
	if _rubble_root == null or not is_instance_valid(_rubble_root):
		return 0
	var count: int = 0
	for child: Node in _rubble_root.get_children():
		if child is PhysicsBody3D:
			count += 1
	return count


func get_resource_audit() -> Dictionary:
	var tracked_rids: int = _swap_manager.get_tracked_rid_count() if _swap_manager != null else 0
	var pending: int = _swap_manager.get_pending_count() if _swap_manager != null else 0
	return {
		"tracked_rids": tracked_rids,
		"active_debris_count": _active_debris.size(),
		"rubble_pool_count": _rubble_pool.size(),
		"rubble_pool_capacity": _rubble_capacity,
		"rubble_physics_bodies": get_rubble_physics_body_count(),
		"solidified_count": _solidified_count,
		"pending_tokens": pending,
		"edits_node_loaded": _edits_node != null and is_instance_valid(_edits_node),
		"is_shutdown": _is_shutdown,
	}


func shutdown() -> void:
	if _is_shutdown:
		return
	_is_shutdown = true

	for entry: Dictionary in _active_debris:
		var body: RigidBody3D = entry.get("body", null) as RigidBody3D
		if body != null and is_instance_valid(body):
			if body.get_parent() != null:
				body.get_parent().remove_child(body)
			body.free()
	_active_debris.clear()

	for frag: MeshInstance3D in _rubble_pool:
		if frag != null and is_instance_valid(frag):
			if frag.get_parent() != null:
				frag.get_parent().remove_child(frag)
			frag.free()
	_rubble_pool.clear()
	_rubble_cursor = 0

	if _swap_manager != null:
		_swap_manager.shutdown()
		_swap_manager.detach_edits_node()

	if _edits_node != null and is_instance_valid(_edits_node):
		if _edits_node.get_parent() != null:
			_edits_node.get_parent().remove_child(_edits_node)
		_edits_node.free()
	_edits_node = null

	if _debris_root != null and is_instance_valid(_debris_root):
		if _debris_root.get_parent() != null:
			_debris_root.get_parent().remove_child(_debris_root)
		_debris_root.free()
	_debris_root = null

	if _rubble_root != null and is_instance_valid(_rubble_root):
		if _rubble_root.get_parent() != null:
			_rubble_root.get_parent().remove_child(_rubble_root)
		_rubble_root.free()
	_rubble_root = null
