extends SceneTree

const EXTENSION := "res://seed_gdext.gdextension"
const NATIVE_CLASS := &"SeedTerrainEditsNode"
const VOXEL_SIZE := 0.5
const NAV_LEFT := Vector3(6.0, 2.0, 1.5)
const NAV_RIGHT := Vector3(19.0, 2.0, 1.5)
const SPAN_PROBE := Vector3(12.0, 2.0, 1.5)

var _passed := 0
var _failed := 0


func _initialize() -> void:
	call_deferred("_run")


func _case(label: String, ok: bool) -> void:
	if ok:
		_passed += 1
	else:
		_failed += 1
		printerr("FAIL ", label)


func _run() -> void:
	var orphans := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var node_count := get_node_count()
	var map_count := NavigationServer3D.get_maps().size()
	var contract_only := "--contract-only" in OS.get_cmdline_user_args()
	var native_available := false
	if not contract_only:
		native_available = ClassDB.class_exists(NATIVE_CLASS)
		if not native_available and _library_exists():
			var load_status := GDExtensionManager.load_extension(EXTENSION)
			native_available = ClassDB.class_exists(NATIVE_CLASS)
			if not native_available:
				_case("native extension registration (%d)" % load_status, false)

	var baseline := _baseline()
	var command := {
		"kind": "damage", "damage_kind": "explosive", "intensity": 2500,
		"bounds": {"min": [14, 1, 1], "max": [34, 1, 4]},
	}
	var emitted_span := AABB(Vector3(8.0, 1.5, 0.5), Vector3(8.0, 0.5, 2.0))
	var clusters: Array = []
	if native_available:
		var result := _native_cases(baseline, command)
		var measured: AABB = result["dirty"]
		if measured.has_volume():
			emitted_span = measured
		clusters = result["clusters"]
	else:
		print("M3-10 clean contract mode")

	_case("signed inclusive voxel bounds convert to world meters",
		_world_bounds({"min": [-16, 1, -1], "max": [-16, 2, 0]}, VOXEL_SIZE)
		.is_equal_approx(AABB(Vector3(-8.0, 0.5, -0.5), Vector3(0.5, 1.0, 1.0))))
	_case("middle-brick dirty bounds overlap Jolt and navigation probes",
		emitted_span.has_point(SPAN_PROBE - Vector3.UP * 0.1))
	await _nav_and_jolt_case(emitted_span)
	if native_available:
		await _falling_debris_case(clusters)
	for frame in range(4):
		await physics_frame
	_case("zero orphan nodes and released navigation map",
		get_node_count() == node_count
		and int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) == orphans
		and NavigationServer3D.get_maps().size() == map_count)
	var mode := "native gdext" if native_available else "clean contract"
	print("M3-10 %s %d passed, %d failed" % [mode, _passed, _failed])
	quit(0 if _failed == 0 else 1)


func _library_exists() -> bool:
	var names: Dictionary = {
		"macOS": "libseed_gdext.dylib",
		"Linux": "libseed_gdext.so",
		"Windows": "seed_gdext.dll",
	}
	var filename: String = names.get(OS.get_name(), "")
	if filename.is_empty():
		return false
	var profile := "debug" if OS.is_debug_build() else "release"
	var path := ProjectSettings.globalize_path("res://").path_join("../rust/target")
	return FileAccess.file_exists(path.path_join(profile).path_join(filename))


func _baseline() -> Dictionary:
	var voxels: Array = []
	var cells: Array = []
	var deck: Array = []
	for z in range(1, 5):
		for x in range(14, 35):
			var coord := [x, 3, z]
			deck.append(coord)
			cells.append(coord)
			voxels.append({"coord": coord, "material_id": 2, "palette_index": 2})
		for x: int in [14, 34]:
			for y in range(3):
				var coord := [x, y, z]
				cells.append(coord)
				voxels.append({"coord": coord, "material_id": 2, "palette_index": 2})
	return {
		"scope": {"world": "cinder_crown", "domain": 1, "floor": 0, "region": "ford", "epoch": 1},
		"voxel_size_meters": VOXEL_SIZE,
		"voxels": voxels,
		"structures": [{"id": "ford-bridge", "kind": "bridge", "cells": cells, "breach_cells": deck}],
		"routes": [{"id": "trade-ford", "structure_id": "ford-bridge", "required_floor": deck}],
	}


func _reply(node: Node, method: StringName, args: Array = []) -> Dictionary:
	var raw: Variant = JSON.parse_string(str(node.callv(method, args)))
	if raw is Dictionary:
		return raw
	return {}


func _native_cases(baseline: Dictionary, command: Dictionary) -> Dictionary:
	var node := ClassDB.instantiate(NATIVE_CLASS) as Node
	var restored := ClassDB.instantiate(NATIVE_CLASS) as Node
	root.add_child(node)
	root.add_child(restored)
	var init := _reply(node, &"configure_edit_journal_json", [JSON.stringify(baseline)])
	var intact: Dictionary = _reply(node, &"structure_status_json", ["ford-bridge"]).get("structure", {})
	_case("registered bridge starts intact", init.get("ok", false) and intact.get("status") == "intact")

	var damage := _reply(node, &"apply_voxel_edit_json", [0, JSON.stringify(command)])
	var clusters: Array = _reply(node, &"fracture_clusters_json", [1]).get("clusters", [])
	var detached_voxels := 0
	var exact_clusters := true
	for cluster: Dictionary in clusters:
		detached_voxels += (cluster.get("voxels", []) as Array).size()
		exact_clusters = exact_clusters and str(cluster.get("id")).length() == 16 and float(cluster.get("mass_kg", 0)) > 0.0
	_case("explosive support cut detaches the unsupported span",
		damage.get("ok", false) and exact_clusters and detached_voxels == 92)

	var structure: Dictionary = _reply(node, &"structure_status_json", ["ford-bridge"]).get("structure", {})
	var route := _reply(node, &"route_status_json", ["trade-ford"])
	_case("bridge collapse carries the severed route and repair materials",
		structure.get("previous") == "intact" and structure.get("status") == "collapsed"
		and structure.get("bridge_id") == "ford-bridge"
		and structure.get("affected_route_ids") == ["trade-ford"]
		and int((structure.get("repair_materials", {}) as Dictionary).get("2", 0)) == 100
		and route.get("status") == "severed")

	var dirty := _reply(node, &"poll_edit_dirty_json", [0, 16])
	var edits: Array = dirty.get("edits", [])
	var middle := AABB()
	var remove_middle := false
	var notices: Array = []
	if edits.size() == 1:
		var edit: Dictionary = edits[0]
		for nav: Dictionary in edit.get("nav_dirty", []):
			if _brick_coord(nav.get("brick", [])) == Vector3i(1, 0, 0):
				middle = _world_bounds(nav.get("bounds", {}), float(dirty.get("voxel_size_meters", 0.0)))
		for collision: Dictionary in edit.get("collision_dirty", []):
			if _brick_coord(collision.get("brick", [])) == Vector3i(1, 0, 0):
				remove_middle = collision.get("remove_collision", false)
		notices = edit.get("route_disruptions", [])
	var notice: Dictionary = notices[0] if notices.size() == 1 else {}
	_case("poll returns seam-aware navigation, collision and route dirty records",
		middle.has_volume() and remove_middle and notice.get("status") == "severed"
		and int(dirty.get("next_after_revision", 0)) == 1
		and _reply(node, &"poll_edit_dirty_json", [1, 16]).get("edits") == [])

	var overlay := _reply(node, &"voxel_brick_overlay_json", [Vector3i(1, 0, 0)])
	var tombstones: Array = overlay.get("cells", [])
	var air_only := true
	for cell: Dictionary in tombstones:
		air_only = air_only and not cell.get("solid", true)
	_case("mesh worker receives 64 air tombstones for reloaded center brick",
		overlay.get("ok", false) and int(overlay.get("revision", 0)) > 0
		and tombstones.size() == 64 and air_only)

	var saved := str(_reply(node, &"edit_journal_snapshot_json").get("snapshot", ""))
	var envelope: Variant = JSON.parse_string(saved)
	var payload := ""
	if envelope is Dictionary:
		payload = str(envelope.get("payload", ""))
	var digest := str(_reply(node, &"edit_journal_digest_json").get("sha256", ""))
	var hydrated := _reply(restored, &"restore_edit_journal_json", [saved])
	_case("snapshot restore reproduces digest, consequences, clusters and dirty cursor",
		hydrated.get("ok", false) and int(hydrated.get("revision", 0)) == 1
		and not payload.is_empty() and payload.sha256_text() == digest
		and _reply(restored, &"edit_journal_digest_json").get("sha256") == digest
		and _reply(restored, &"fracture_clusters_json", [1]).get("clusters") == clusters
		and _reply(restored, &"structure_status_json", ["ford-bridge"]).get("structure") == structure
		and _reply(restored, &"poll_edit_dirty_json", [0, 16]) == dirty
		and _reply(restored, &"voxel_brick_overlay_json", [Vector3i(1, 0, 0)]) == overlay)

	var rejected := _reply(restored, &"apply_voxel_edit_json", [0, JSON.stringify(command)])
	var corrupt := _reply(restored, &"restore_edit_journal_json", [
		JSON.stringify({"payload": payload + " ", "sha256": digest}),
	])
	_case("stale edit and corrupt restore preserve the active journal",
		rejected.get("code") == "stale_revision" and corrupt.get("code") == "digest_mismatch"
		and _reply(restored, &"edit_journal_digest_json").get("sha256") == digest)

	restored.free()
	node.free()
	return {"dirty": middle, "clusters": clusters}


func _brick_coord(values: Array) -> Vector3i:
	if values.size() != 3:
		return Vector3i.ZERO
	return Vector3i(int(values[0]), int(values[1]), int(values[2]))


func _world_bounds(bounds: Dictionary, scale: float) -> AABB:
	var lo: Array = bounds.get("min", [0, 0, 0])
	var hi: Array = bounds.get("max", [0, 0, 0])
	var start := Vector3(lo[0], lo[1], lo[2])
	var end := Vector3(hi[0], hi[1], hi[2])
	return AABB(start * scale, (end - start + Vector3.ONE) * scale)


func _nav_and_jolt_case(dirty: AABB) -> void:
	var map := NavigationServer3D.map_create()
	NavigationServer3D.map_set_cell_size(map, 0.1)
	NavigationServer3D.map_set_cell_height(map, 0.05)
	NavigationServer3D.map_set_active(map, true)
	var region := NavigationServer3D.region_create()
	NavigationServer3D.region_set_map(region, map)
	NavigationServer3D.region_set_navigation_mesh(region, _bake_bridge(true))

	var deck := StaticBody3D.new()
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(10.5, 0.5, 2.0)
	collision.shape = shape
	deck.position = Vector3(12.25, 1.75, 1.5)
	deck.add_child(collision)
	root.add_child(deck)

	var intact_route := await _await_route(map, 0, true)
	await physics_frame
	var intact_collision := _deck_ray_hits()
	_case("intact span route=%s collision=%s" % [intact_route, intact_collision],
		intact_route and intact_collision)
	var last := NavigationServer3D.map_get_iteration_id(map)
	var deck_bounds := AABB(deck.position - shape.size * 0.5, shape.size)
	if dirty.intersects(deck_bounds):
		deck.free()
		NavigationServer3D.region_set_navigation_mesh(region, _bake_bridge(false))
	var severed := await _await_route(map, last, false)
	await physics_frame
	var rebaked := NavigationServer3D.map_get_iteration_id(map) > last
	var collision_removed := not _deck_ray_hits()
	_case("dirty span rebake=%s severed=%s collision removed=%s" % [rebaked, severed, collision_removed],
		rebaked and severed and collision_removed)
	if is_instance_valid(deck):
		deck.free()
	NavigationServer3D.free_rid(region)
	NavigationServer3D.free_rid(map)


func _falling_debris_case(clusters: Array) -> void:
	if clusters.is_empty():
		_case("Jolt receives falling debris geometry", false)
		return
	var cluster: Dictionary = clusters[0]
	var center: Array = cluster["center_of_mass"]
	var body := RigidBody3D.new()
	body.position = Vector3(center[0], center[1], center[2])
	body.mass = float(cluster["mass_kg"])
	body.collision_layer = 0
	body.collision_mask = 0
	var cube := BoxShape3D.new()
	cube.size = Vector3.ONE * VOXEL_SIZE
	for cell: Array in cluster["voxels"]:
		var coord: Array = cell[0]
		var world_center := (Vector3(coord[0], coord[1], coord[2]) + Vector3.ONE * 0.5) * VOXEL_SIZE
		var collision := CollisionShape3D.new()
		collision.shape = cube
		collision.position = world_center - body.position
		body.add_child(collision)
	root.add_child(body)
	var initial_height := body.position.y
	for frame in range(12):
		await physics_frame
	_case("Jolt receives falling debris geometry", body.position.y < initial_height - 0.05)
	body.free()


func _await_route(map: RID, prior: int, reaches_far_bank: bool) -> bool:
	for frame in range(120):
		await physics_frame
		if NavigationServer3D.map_get_iteration_id(map) <= prior:
			continue
		var left := NavigationServer3D.map_get_closest_point(map, NAV_LEFT)
		var right := NavigationServer3D.map_get_closest_point(map, NAV_RIGHT)
		if left.distance_to(NAV_LEFT) < 0.3 and right.distance_to(NAV_RIGHT) < 0.3:
			if _route_reaches_far_bank(map) == reaches_far_bank:
				return true
	return false


func _route_reaches_far_bank(map: RID) -> bool:
	var path := NavigationServer3D.map_get_path(map, NAV_LEFT, NAV_RIGHT, true)
	return path.size() >= 2 and path[-1].distance_to(NAV_RIGHT) < 0.3


func _deck_ray_hits() -> bool:
	var space := root.world_3d.direct_space_state
	var query := PhysicsRayQueryParameters3D.create(SPAN_PROBE + Vector3.UP, SPAN_PROBE - Vector3.UP)
	return not space.intersect_ray(query).is_empty()


func _bake_bridge(include_span: bool) -> NavigationMesh:
	var source := NavigationMeshSourceGeometryData3D.new()
	_add_walkable_quad(source, 5.0, 7.0)
	if include_span:
		_add_walkable_quad(source, 7.0, 17.5)
	_add_walkable_quad(source, 17.5, 20.0)
	var mesh := NavigationMesh.new()
	mesh.cell_size = 0.1
	mesh.cell_height = 0.05
	mesh.agent_radius = 0.3
	mesh.agent_height = 1.8
	mesh.agent_max_climb = 0.3
	mesh.agent_max_slope = 40.0
	NavigationServer3D.bake_from_source_geometry_data(mesh, source)
	return mesh


func _add_walkable_quad(source: NavigationMeshSourceGeometryData3D, from_x: float, to_x: float) -> void:
	var a := Vector3(from_x, 2.0, 0.5)
	var b := Vector3(to_x, 2.0, 0.5)
	var c := Vector3(to_x, 2.0, 2.5)
	var d := Vector3(from_x, 2.0, 2.5)
	source.add_faces(PackedVector3Array([a, b, c, a, c, d]), Transform3D.IDENTITY)
