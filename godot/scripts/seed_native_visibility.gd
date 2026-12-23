extends Node

## Static projections of the actual masonry pieces. Never use the bounds of a
## complete building, an arcade, a terrain chunk, or even an uncut terrace.
const INSET := 0.05
const RANGE_STEP := 4.0
const MASONRY_SHADER := "res://shaders/capital_cobble_relief.gdshader"

var _player: PhysicsBody3D
var _world: Node3D
var _viewport: Viewport
var _enabled_by_us := false
var _occluders: Array[OccluderInstance3D] = []
var _areas: Array[Area3D] = []
var _occupied: Dictionary = {}
var _last_camera_pos := Vector3.INF
var _solid_count := 0


func bind(world_stream_root: Node3D, player: Node3D) -> Dictionary:
	clear()
	if not is_instance_valid(world_stream_root) or not world_stream_root.is_inside_tree():
		return stats()
	_player = player as PhysicsBody3D
	_world = world_stream_root
	_world.tree_exiting.connect(clear)
	_viewport = world_stream_root.get_viewport()
	# Static producers are complete at bind. Streaming and HLOD can still hide
	# or unload the owning mesh and its attached occluder together.
	for body: Node in world_stream_root.find_children("*", "StaticBody3D", true, false):
		match body.name:
			&"CapitalTerraceBody":
				if body.get_parent().name == &"TerracedTerrain" and body.get_parent().get_parent() is SeedWorldStream:
					_bind_solids(body, "CapitalTerraceMesh", "terrace")
			&"RetainingWallCollisionBody":
				_bind_solids(body, "RetainingWallAshlarMesh", "retaining")
			&"PlinthCollisionBody":
				_bind_solids(body, "PlinthCoursedAshlarMesh", "plinth")
	var dresser := world_stream_root.get_node_or_null("SeedPropDresserLiveV7") as SeedPropDresser
	if dresser != null:
		for room in dresser.get_interior_volumes():
			var xf: Transform3D = room.world_transform
			var extents: Vector3 = room.half_extents
			var bottom := float(room.floor_y)
			var top := float(room.ceiling_y)
			xf = xf.translated_local(Vector3.UP * (bottom + top) * 0.5)
			var size := Vector3(extents.x * 2.0 - 0.8, top - bottom - 0.2, extents.z * 2.0 - 0.8)
			_add_interior(dresser, dresser.global_transform.affine_inverse() * xf, size)
	if not _occluders.is_empty():
		_enabled_by_us = not _viewport.use_occlusion_culling
		_viewport.use_occlusion_culling = true
		_sync_ranges()
		set_process(true)
	return stats()


func _bind_solids(body: StaticBody3D, mesh_name: String, kind: String) -> void:
	var host := body.get_parent()
	var mesh := host.get_node_or_null(mesh_name) as MeshInstance3D
	if not is_instance_valid(mesh) or not mesh.mesh is ArrayMesh or mesh.mesh.get_surface_count() != 1:
		return
	if kind != "terrace":
		if body.get_meta("relief_category", "") != kind or host.get_meta("relief_category", "") != kind:
			return
		if not host.has_meta("stats") or (host.get_meta("stats") as Dictionary).get("delegated_arcade_understructure", false):
			return
		if kind == "plinth" and host.get_meta("plinth_kind", "") == "vaulted_piers":
			return
	var material := mesh.get_active_material(0)
	if material is ShaderMaterial:
		if material.shader == null or material.shader.resource_path != MASONRY_SHADER:
			return
	elif not material is StandardMaterial3D or material.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED:
		return
	if mesh.transparency > 0.0 or mesh.visibility_range_begin > 0.0:
		return

	# One native occluder per visual mesh, with disjoint boxes. Godot supplies
	# the winding and indices. No triangle reads from the high-detail city mesh.
	var vertices := PackedVector3Array()
	var indices := PackedInt32Array()
	var box := BoxOccluder3D.new()
	var body_to_mesh := mesh.global_transform.affine_inverse() * body.global_transform
	for child: Node in body.get_children():
		var col := child as CollisionShape3D
		if col == null or col.disabled or not col.shape is BoxShape3D:
			continue
		var size := (col.shape as BoxShape3D).size
		var xf := col.transform
		if kind == "terrace":
			# _build_terraced_terrain emits this pair per clipped solid, never
			# for connectors, water channels, buttresses or terrain holes.
			if not col.name.begins_with("TerraceCol_"):
				continue
		elif col.name.begins_with("WallSegCol_"):
			# SeedPlinthBuilder cuts doors/windows before emitting WallSegCol.
			# Skip lintels, apertures, buttresses and separate arcade colliders.
			if size.z < 1.5 or size.y < 1.5:
				continue
			if kind == "retaining":
				# Only the narrow center is solid through the battered courses
				# and parapet (minimum thickness 0.35 m).
				size.x = minf(size.x, 0.35)
			else:
				# The ashlar producer stops at 32 courses and emits the cap on
				# another mesh. Limit coverage to those stone courses.
				var height := minf(size.y - SeedPlinthBuilder.CAP_MOLDING_H_M,
					32.0 * SeedPlinthBuilder.MASONRY_COURSE_H_M)
				xf.origin -= xf.basis.y * (size.y - height) * 0.5
				size.y = height
		elif kind != "plinth" or col.name != &"PlinthMainFloorSlab":
			continue
		if not size.is_finite() or not xf.is_finite() or size[size.min_axis_index()] <= INSET * 2.0:
			continue
		box.size = size - Vector3.ONE * INSET * 2.0
		var offset := vertices.size()
		# Some wall frames mirror X. A box is symmetric on X, so restore
		# right-handed winding before transforming the native triangles.
		if xf.basis.determinant() < 0.0:
			xf.basis.x = -xf.basis.x
		vertices.append_array((body_to_mesh * xf) * box.get_vertices())
		for index: int in box.get_indices():
			indices.append(offset + index)
		_solid_count += 1
	if vertices.is_empty():
		return
	var combined := ArrayOccluder3D.new()
	combined.set_arrays(vertices, indices)
	var instance := OccluderInstance3D.new()
	instance.name = "SeedMasonryOccluder"
	instance.occluder = combined
	mesh.add_child(instance)
	_occluders.append(instance)
	if kind == "plinth" and host.get_meta("plinth_kind", "") == "semi_basement":
		_bind_basement(body)


func _bind_basement(body: StaticBody3D) -> void:
	var floor_col := body.get_node_or_null("SemiBasementInteriorFloorCol") as CollisionShape3D
	var roof := body.get_node_or_null("PlinthMainFloorSlab") as CollisionShape3D
	if floor_col == null or roof == null or floor_col.disabled or roof.disabled:
		return
	if not floor_col.shape is BoxShape3D or not roof.shape is BoxShape3D:
		return
	var floor_size := (floor_col.shape as BoxShape3D).size
	var roof_size := (roof.shape as BoxShape3D).size
	var bottom := floor_col.position.y + floor_size.y * 0.5
	var top := roof.position.y - roof_size.y * 0.5
	# Remove the extra floor edging and keep the sensor inside the walls.
	var size := Vector3(floor_size.x - 1.2, top - bottom - 0.2, floor_size.z - 1.2)
	var xf := floor_col.transform
	xf.origin.y = (bottom + top) * 0.5
	var local_box := AABB(-size * 0.5, size)
	var roof_inverse := roof.transform.affine_inverse()
	for i in 8:
		var p := roof_inverse * (xf * local_box.get_endpoint(i))
		if absf(p.x) > roof_size.x * 0.5 or absf(p.z) > roof_size.z * 0.5:
			return
	_add_interior(body, xf, size)


func _add_interior(host: Node3D, xf: Transform3D, size: Vector3) -> void:
	if not is_instance_valid(_player) or not _player.collision_layer or not xf.is_finite() or not size.is_finite():
		return
	if size.x < 1.0 or size.z < 1.0 or size.y < 1.5:
		return
	var area := Area3D.new()
	area.name = "SeedInterior"
	area.transform = xf
	area.collision_layer = 0
	area.collision_mask = _player.collision_layer
	area.monitorable = false
	var col := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	col.shape = shape
	area.add_child(col)
	var id := area.get_instance_id()
	area.body_entered.connect(_on_body_changed.bind(id, true))
	area.body_exited.connect(_on_body_changed.bind(id, false))
	area.tree_exiting.connect(func() -> void: _occupied.erase(id))
	host.add_child(area)
	_areas.append(area)


func _on_body_changed(body: Node3D, id: int, entered: bool) -> void:
	if body == _player:
		if entered:
			_occupied[id] = true
		else:
			_occupied.erase(id)


func is_indoors() -> bool:
	return is_instance_valid(_player) and _player.is_inside_tree() and not _occupied.is_empty()


func _process(_delta: float) -> void:
	_sync_ranges()


## A quality change can lower a mesh's draw distance without moving the camera.
func refresh_ranges() -> void:
	_last_camera_pos = Vector3.INF
	_sync_ranges()


func _sync_ranges() -> void:
	# HLOD's visible flag is inherited. GeometryInstance3D's separate
	# distance range is renderer-only, so keep a conservative inner margin.
	if not is_instance_valid(_viewport):
		return
	var camera := _viewport.get_camera_3d()
	if not is_instance_valid(camera):
		return
	var pos := camera.global_position
	if pos.distance_squared_to(_last_camera_pos) < RANGE_STEP * RANGE_STEP:
		return
	_last_camera_pos = pos
	for instance in _occluders:
		if not is_instance_valid(instance) or not instance.is_inside_tree():
			continue
		var mesh := instance.get_parent() as MeshInstance3D
		var limit := mesh.visibility_range_end - mesh.visibility_range_end_margin - RANGE_STEP
		instance.visible = mesh.visibility_range_end == 0.0 or (
			limit > 0.0 and pos.distance_squared_to(mesh.global_transform * mesh.get_aabb().get_center()) < limit * limit)


func stats() -> Dictionary:
	return {"occluders": _occluders.size(), "solids": _solid_count, "interiors": _areas.size(),
		"indoors": is_indoors(), "occlusion_enabled": is_instance_valid(_viewport) and _viewport.use_occlusion_culling}


func clear() -> void:
	set_process(false)
	if is_instance_valid(_world) and _world.tree_exiting.is_connected(clear):
		_world.tree_exiting.disconnect(clear)
	_world = null
	if _enabled_by_us and is_instance_valid(_viewport):
		_viewport.use_occlusion_culling = false
	_enabled_by_us = false
	_viewport = null
	_player = null
	_last_camera_pos = Vector3.INF
	_solid_count = 0
	for node in _occluders + _areas:
		if is_instance_valid(node):
			node.free()
	_occluders.clear()
	_areas.clear()
	_occupied.clear()


func _exit_tree() -> void:
	clear()
