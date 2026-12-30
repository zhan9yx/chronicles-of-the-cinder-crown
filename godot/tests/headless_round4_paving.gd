extends SceneTree

const CivilWorks = preload("res://scripts/seed_civil_works.gd")
const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")
const COBBLE_SHADER := "res://shaders/capital_cobble_relief.gdshader"
const TERRAIN_SHADER := "res://shaders/seed_terrain_triplanar_pbr.gdshader"

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var baseline := Node.get_orphan_node_ids().size()
	_check_skin_clearance()
	var mount := Node3D.new()
	mount.position = Vector3(48.0, 3.0, -32.0)
	mount.rotation_degrees.y = 90.0
	mount.scale = Vector3(1.25, 1.0, 1.25)
	root.add_child(mount)
	var survey := CivilWorks.index_survey({
		"foundations": [{"placement_id": "lot", "entrance_connections": [{
			"threshold_xz": [0, 8 * SeedPlinthBuilder.Q_PER_METER], "threshold_y_q": SeedPlinthBuilder.Q_PER_METER,
		}]}],
		"authored_roads": [
			{"id": "st_frontage", "pathXyz": [[-12, 0, 0], [12, 0, 0]], "widthM": 5.0,
				"layer": 0, "kind": "normal_street", "deckThicknessM": 0.4},
			{"id": "surveyed_balcony", "pathXyz": [[-8, 8, -16], [8, 8, -16]], "widthM": 5.0,
				"pierXyz": [[-8, 0, -16], [8, 0, -16]], "deckThicknessM": 0.6},
		],
		"entrance_approaches": [{"placementId": "lot", "streetId": "st_frontage",
			"pathXyz": [[0, 1, 8], [0, 0.35, 4], [0, 0, 0]], "widthM": 1.8}],
	})
	var street_graph := CivilWorks.draw_graph({"edges": [
		{"id": "viaduct", "waypoints": [[-12, 8, -28], [12, 8, -28]],
			"width_m": 5.0, "layer": 1, "kind": "switchback_bridge"},
	]}, survey)
	var network := SeedStreetBuilder.build_street_network(street_graph)
	mount.add_child(network)
	var civil_stats := CivilWorks.mount(network, survey, {"lot": true})
	_expect(civil_stats["errors"].is_empty() and civil_stats["entrance_count"] == 1
		and civil_stats["stair_steps"] > 0 and civil_stats["pier_count"] == 2,
		"Civil works mounted both surveyed stair approach and balcony supports (%s)" % str(civil_stats))

	var plinth := SeedPlinthBuilder.build_plinth_node({
		"placement_id": "rowhouse", "kind": "low_plinth", "floor_y_m": 1.25,
		"base_y_m": -0.5, "footprint_size_m": [8.0, 6.0], "shared_wall_sides": ["front"],
	})
	plinth.position = Vector3(17.0, 0.0, 7.0)
	mount.add_child(plinth)
	_check_contacts(network, plinth)
	_check_coverage(root, mount, plinth)
	var terrain_shader := load(TERRAIN_SHADER) as Shader
	_expect(terrain_shader != null and not terrain_shader.get_shader_uniform_list().is_empty(),
		"Production terrain shader loads with resolved uniforms")
	var viaduct := network.get_node_or_null("VaultedBridges/Bridge_viaduct")
	_expect(viaduct != null and not viaduct.find_children("*", "CollisionShape3D", true, false).is_empty(),
		"Open clearance check uses a built viaduct with collision")
	mount.free()
	_expect(Node.get_orphan_node_ids().size() == baseline, "Mount and contact cleanup leave no orphan nodes")
	for failure in _failures:
		printerr("FAIL headless_round4_paving: ", failure)
	print("round4_paving checks=%d failures=%d" % [_checks, _failures.size()])
	quit(int(not _failures.is_empty()))


func _check_skin_clearance() -> void:
	var stream := SeedWorldStream.new()
	stream._terrain_root = Node3D.new()
	stream.add_child(stream._terrain_root)
	stream._build_terraced_terrain([{"id": "sample", "zone_id": "Zone B",
		"x_min": 100, "x_max": 106, "z_min": -431, "z_max": -425, "top_y": 12.0}], [])
	var collision := stream._terrain_root.get_node("CapitalTerraceBody/TerraceCol_sample") as CollisionShape3D
	var support := collision.position.y + (collision.shape as BoxShape3D).size.y * 0.5
	var mi := stream._terrain_root.get_node("CapitalTerraceMesh") as MeshInstance3D
	var vertices: PackedVector3Array = mi.mesh.surface_get_arrays(0)[Mesh.ARRAY_VERTEX]
	var raised := 0
	for point in vertices:
		if point.x >= 100 and point.x <= 106 and point.z >= -431 and point.z <= -425 and point.y > 11.9:
			_expect(point.y > support + 0.002 and point.y < support + 0.006, "Skin clears terrain but stays below inlays")
			raised += 1
	_expect(raised >= 4 and is_equal_approx(support, 12.0), "V3 paving preserves the Jolt datum")
	stream.free()


func _check_contacts(network: Node3D, plinth: Node3D) -> void:
	var road := network.get_node_or_null("ClimbingStreets/Street_st_frontage")
	var road_mesh := network.get_node_or_null("ClimbingStreets/Street_st_frontage/StreetDeckPlinthMesh") as MeshInstance3D
	var road_material := road_mesh.material_override as ShaderMaterial if road_mesh != null else null
	_expect(road_material != null and road_material.shader.resource_path == COBBLE_SHADER,
		"Live street mesh uses the production paving shader")
	_expect(road_mesh != null and (road_mesh.layers & GroundContacts.RECEIVER_LAYER) != 0 and (road_mesh.layers & 1) != 0,
		"Road mesh adds the contact decal receiver bit while retaining the default render layer")
	var road_contacts: Array[Node] = []
	if road != null:
		road_contacts = road.find_children("*", "Decal", true, false)
	_expect(road_contacts.size() == 1, "Frontage mounts a bounded native curb decal")
	for decal: Decal in road_contacts:
		_expect(decal.cull_mask == GroundContacts.RECEIVER_LAYER and decal.texture_albedo != null
			and decal.size.x <= 5.6 and decal.distance_fade_enabled,
			"Curb contact projects a faded texture only onto the ground receiver layer")
	var foundation_contacts := plinth.find_children("*", "Decal", true, false)
	_expect(foundation_contacts.size() == 2, "Foundation retains contacts on two exposed sides")
	for decal: Decal in foundation_contacts:
		_expect(decal.cull_mask == GroundContacts.RECEIVER_LAYER and absf(decal.position.x) > 4.0,
			"Foundation contact sits beside an exposed side wall, beyond the shared facade")
	var receivers := 0
	for geometry: MeshInstance3D in plinth.find_children("*", "MeshInstance3D", true, false):
		if geometry.layers & GroundContacts.RECEIVER_LAYER:
			receivers += 1
	_expect(receivers > 0, "Foundation masonry geometry receives contact decals")
	_expect(network.get_node("VaultedBridges").find_children("*", "Decal", true, false).is_empty(),
		"Elevated spans do not project road-surface grime down into the openings")


func _check_coverage(tree_root: Node, mount: Node3D, plinth: Node3D) -> void:
	var footprints := GroundContacts.collect_vegetation_exclusions(mount)
	var counts: Dictionary = {}
	for record: Dictionary in footprints:
		var kind: String = record["kind"]
		counts[kind] = int(counts.get(kind, 0)) + 1
	_expect(counts == {"road": 1, "approach": 2, "bridge_pier": 2, "foundation": 1},
		"Published polygons correspond to the built carriageway, approach segments, foundation and piers (%s)" % str(counts))
	var terrain := SeedTerrainStreamer.new()
	tree_root.add_child(terrain)
	terrain.set_vegetation_exclusions("capital_ground", footprints)
	_expect(terrain.is_vegetation_excluded(mount.to_global(Vector3(-6, 0, 1))),
		"World-space coverage follows the transformed carriageway")
	_expect(terrain.is_vegetation_excluded(mount.to_global(Vector3(0.8, 0, 6)))
		and not terrain.is_vegetation_excluded(mount.to_global(Vector3(1.05, 0, 6))),
		"Surveyed approach excludes exactly its own width")
	_expect(terrain.is_vegetation_excluded(plinth.global_position), "Foundation coverage follows its mounted offset")
	_expect(terrain.is_vegetation_excluded(mount.to_global(Vector3(-8, 0, -16)))
		and terrain.is_vegetation_excluded(mount.to_global(Vector3(8, 0, -16))),
		"Surveyed piers exclude growth within their ground contacts")
	_expect(not terrain.is_vegetation_excluded(mount.to_global(Vector3(0, 0, -16)))
		and not terrain.is_vegetation_excluded(mount.to_global(Vector3(0, 0, -28))),
		"Ground under the surveyed balcony and the vaulted viaduct stays clear of deck footprints")
	_expect(not terrain.is_vegetation_excluded(Vector3(-6, 0, 1)),
		"Untransformed local street coordinates do not block unrelated terrain")
	terrain.set_vegetation_exclusions("capital_ground", [])
	_expect(not terrain.is_vegetation_excluded(mount.to_global(Vector3(-6, 0, 1))),
		"Replacing the capital source removes stale paving exclusions")
	terrain.free()


func _expect(condition: bool, message: String) -> void:
	_checks += 1
	if not condition:
		_failures.append(message)
