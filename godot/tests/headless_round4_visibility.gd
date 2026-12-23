extends SceneTree

const Visibility := preload("res://scripts/seed_native_visibility.gd")

var failed := false


func _initialize() -> void:
	_run.call_deferred()


func _check(ok: bool, reason: String) -> void:
	if not ok:
		failed = true
		printerr("FAIL ", reason)


func _crosses(owner: Node, a: Vector3, b: Vector3) -> bool:
	for instance: OccluderInstance3D in owner.find_children("*", "OccluderInstance3D", true, false):
		var vertices := instance.global_transform * instance.occluder.get_vertices()
		var indices := instance.occluder.get_indices()
		for i in range(0, indices.size(), 3):
			if Geometry3D.segment_intersects_triangle(a, b, vertices[indices[i]],
					vertices[indices[i + 1]], vertices[indices[i + 2]]) != null:
				return true
	return false


func _actor(pos: Vector3) -> CharacterBody3D:
	var body := CharacterBody3D.new()
	body.position = pos
	var col := CollisionShape3D.new()
	col.shape = SphereShape3D.new()
	body.add_child(col)
	root.add_child(body)
	return body


func _settle() -> void:
	for i in 3:
		await physics_frame


func _run() -> void:
	var world := Node3D.new()
	root.add_child(world)
	var basement := SeedPlinthBuilder.build_plinth_node({
		"placement_id": "cellar", "kind": "semi_basement", "floor_y_m": 4.0,
		"base_y_m": 0.0, "footprint_size_m": [10.0, 8.0],
	})
	basement.rotation.y = 0.47
	basement.position = Vector3(15, 0, 7)
	world.add_child(basement)
	var arcade := SeedPlinthBuilder.build_plinth_node({
		"placement_id": "vault", "kind": "vaulted_piers", "floor_y_m": 5.0,
		"base_y_m": 0.0, "center_xz": [30, 0], "footprint_size_m": [12.0, 8.0],
	})
	world.add_child(arcade)
	var wall := SeedPlinthBuilder.build_retaining_wall_run({
		"id": "masonry", "points_xz": [[-12.0, -5.0], [-12.0, 5.0]],
		"top_y_m": [4.0, 4.0], "base_y_m": [0.0, 0.0],
	})
	world.add_child(wall)
	var camera := Camera3D.new()
	root.add_child(camera)
	camera.current = true
	var inside := basement.to_global(Vector3(0, 1.5, 0))
	var player := _actor(Vector3(0, 8, 0))
	var other := _actor(inside)
	var manager := Visibility.new()
	root.add_child(manager)
	var original := root.use_occlusion_culling
	root.use_occlusion_culling = false
	var summary := manager.bind(world, player)
	_check(summary.occluders == 2 and summary.interiors == 1 and root.use_occlusion_culling,
		"native occluders and cellar volume %s" % summary)
	_check(arcade.find_children("*", "OccluderInstance3D", true, false).is_empty(), "vaults excluded")
	_check(_crosses(wall, Vector3(-15, 1.5, 1), Vector3(-10, 1.5, 1)), "retaining wall")
	_check(not _crosses(basement, inside, basement.to_global(Vector3(0, 1.5, -7))), "clear doorway")
	_check(_crosses(basement, inside, basement.to_global(Vector3(3, 1.5, -7))), "solid beside door")
	_check(_crosses(basement, inside, inside + Vector3.UP * 4), "solid slab above room")
	await _settle()
	_check(not manager.is_indoors(), "non-player bodies ignored")
	player.global_position = inside
	await _settle()
	_check(manager.is_indoors(), "player entered basement")
	player.global_position = inside + Vector3.UP * 4
	await _settle()
	_check(not manager.is_indoors(), "standing on roof is outdoors")
	var wall_mesh := wall.get_node("RetainingWallAshlarMesh") as MeshInstance3D
	var occluder := wall_mesh.get_node_or_null("SeedMasonryOccluder") as OccluderInstance3D
	if occluder != null:
		wall_mesh.hide()
		_check(not occluder.is_visible_in_tree(), "HLOD hidden mesh cannot occlude")
		wall_mesh.show()
		wall_mesh.visibility_range_end = 40
		camera.position = Vector3(100, 10, 0)
		await process_frame
		await process_frame
		_check(not occluder.is_visible_in_tree(), "range-culled mesh cannot occlude")
		camera.position = Vector3.ZERO
		await process_frame
		await process_frame
		_check(occluder.is_visible_in_tree(), "near masonry restored")
		wall_mesh.visibility_range_end = 8
		manager.refresh_ranges()
		_check(not occluder.is_visible_in_tree(), "quality change at fixed camera")
	manager.bind(world, player)
	_check(world.find_children("*", "OccluderInstance3D", true, false).size() == 2, "rebind without duplicates")
	player.global_position = inside
	await _settle()
	_check(manager.is_indoors(), "rebound sensor works")
	basement.free()
	_check(not manager.is_indoors(), "unload clears overlaps")
	manager.clear()
	_check(not root.use_occlusion_culling and world.find_children("*", "OccluderInstance3D", true, false).is_empty(),
		"restore viewport and remove attached nodes")
	root.use_occlusion_culling = true
	_test_terraces(manager, player)
	await _test_registered_rooms(manager, player)
	manager.free()
	_check(root.use_occlusion_culling, "retain pre-existing viewport setting")
	root.use_occlusion_culling = original
	player.free()
	other.free()
	camera.free()
	world.free()
	if not failed:
		print("ROUND4_VISIBILITY_PASS ", summary)
	quit(1 if failed else 0)


func _test_terraces(manager: Node, player: CharacterBody3D) -> void:
	var stream := SeedWorldStream.new()
	root.add_child(stream)
	var terrain := Node3D.new()
	terrain.name = "TerracedTerrain"
	stream.add_child(terrain)
	stream._terrain_root = terrain
	var cuts: Array[Dictionary] = [{"terrace_id": "cut", "is_rect": true, "x0": -2, "x1": 2, "z0": -2, "z1": 2}]
	var result := stream._apply_legacy_terrace_cuts([
		{"id": "cut", "x_min": -10, "x_max": 10, "z_min": -10, "z_max": 10, "top_y": 2},
	], cuts)
	stream._build_terraced_terrain(result.terraces, [])
	var summary: Dictionary = manager.bind(stream, player)
	_check(summary.solids == 4 and summary.occluders == 1, "four clipped terrace solids %s" % summary)
	_check(not _crosses(stream, Vector3(0, 6, 0), Vector3(0, -6, 0)), "terrace cut remains open")
	_check(_crosses(stream, Vector3(8, 6, 0), Vector3(8, -6, 0)), "terrain beside cut occludes")
	stream.free()
	_check(manager.stats().occluders == 0, "stream unload cleans up binding")


func _test_registered_rooms(manager: Node, player: CharacterBody3D) -> void:
	var world := Node3D.new()
	root.add_child(world)
	var dresser := SeedPropDresser.new()
	dresser.name = "SeedPropDresserLiveV7"
	world.add_child(dresser)
	var xf := Transform3D(Basis(Vector3.UP, 0.7), Vector3(40, 8, -32))
	# Cached solver output alone does not prove the room bounds were measured.
	for id: String in ["verified", "estimated"]:
		dresser._buildings[id] = {
			"world_transform": xf, "interior_volume_verified": id == "verified",
			"cached_solve": {"stratum": "Enterable", "rooms": [{"room_id": "hall", "invariants": {"passed": true}}]},
			"solve_request": {
				"room": {"room_id": "hall", "floor_id": 1, "vertices": [
					{"x": 1, "z": 1}, {"x": 9, "z": 1}, {"x": 9, "z": 5}, {"x": 1, "z": 5}]},
				"floor_slab": {"floor_id": 1, "elevation_m": 4, "ceiling_m": 3},
			},
		}
	var summary: Dictionary = manager.bind(world, player)
	_check(summary.interiors == 1 and summary.occluders == 0, "only verified room gets a sensor")
	player.global_position = xf * Vector3(5, 5.5, 3)
	await _settle()
	_check(manager.is_indoors(), "rotated upper floor room")
	player.global_position = xf * Vector3(5, 1.5, 3)
	await _settle()
	_check(not manager.is_indoors(), "no indoor state beneath registered floor")
	world.free()
