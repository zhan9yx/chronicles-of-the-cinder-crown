extends RefCounted

## The routing graph is split at every junction. Draw a single continuous
## carriageway per surveyed street and batch its narrow approaches together.
const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")
const FLAGSTONE := Color(0.65, 0.59, 0.50)
const DRESSED := Color(0.76, 0.70, 0.61)
const STONE := Vector2(3.0, 0.0)
const TRIM := Vector2(9.0, 0.5)
const PIER_COURSE_WIDTH_M := 1.24
const PIER_COURSE_DEPTH_M := 1.38


static func index_survey(packet: Dictionary) -> Dictionary:
	var foundations := {}
	var roads := {}
	var paths := {}
	for plan: Dictionary in packet.get("foundations", []):
		var key: String = plan.placement_id
		# An ambiguous support chain must fail admission, not pick the last.
		foundations[key] = {} if foundations.has(key) else plan
	for road: Dictionary in packet.get("authored_roads", []):
		roads[road.id] = road
	for path: Dictionary in packet.get("entrance_approaches", []):
		paths[path.placementId] = path
	return {"foundations": foundations, "roads": roads, "paths": paths}


static func draw_graph(graph: Dictionary, survey: Dictionary) -> Dictionary:
	if survey.roads.is_empty() and survey.paths.is_empty():
		return graph
	var edges: Array = []
	for edge: Dictionary in graph.get("edges", []):
		var id: String = edge.id
		if id.begins_with("approach/") and survey.paths.has(id.trim_prefix("approach/")):
			continue
		if survey.roads.has(id.get_slice("/", 0)):
			continue
		edges.append(edge)
	for road: Dictionary in survey.roads.values():
		# Pier coordinates mark a surveyed balcony. Other bridges retain the
		# full bridge builder with arched soffits and underpass clearance.
		if _is_balcony(road):
			continue
		edges.append({
			"id": road.id, "waypoints": road.pathXyz, "width_m": road.widthM,
			"layer": road.layer, "kind": road.kind,
			"deck_thickness_m": road.deckThicknessM,
		})
	var result := graph.duplicate(false)
	result.edges = edges
	return result


static func _is_balcony(road: Dictionary) -> bool:
	# Missing coordinates on an expected pier must be reported instead of
	# silently switching to a bridge with unsurveyed, generic abutments.
	return road.id == "e_guild_overlook_walk" or not road.get("pierXyz", []).is_empty()


static func mount(root: Node3D, survey: Dictionary, mounted: Dictionary) -> Dictionary:
	var stats := {
		"entrance_count": 0, "frontage_count": 0, "deck_count": 0, "pier_count": 0,
		"triangle_count": 0, "collider_count": 0, "stair_steps": 0, "errors": [],
	}
	if survey.paths.is_empty() and survey.roads.is_empty():
		return stats
	var group := Node3D.new()
	group.name = "CivilWorks"
	root.add_child(group)
	var paths_by_road := {}
	for pid: String in mounted:
		var path: Dictionary = survey.paths.get(pid, {})
		var plan: Dictionary = survey.foundations.get(pid, {})
		if path.is_empty() or plan.is_empty() or not survey.roads.has(path.streetId) or path.pathXyz.size() < 2:
			stats.errors.append("missing_approach/" + pid)
			continue
		var threshold: Dictionary = plan.entrance_connections[0]
		var xy := SeedPlinthBuilder.parse_xz_point(threshold.threshold_xz)
		var door := Vector3(xy.x, threshold.threshold_y_q * SeedPlinthBuilder.METERS_PER_Q, xy.y)
		var points := _points(path.pathXyz)
		if points[0].distance_to(door) > 0.001 or not _on_street(points[-1], survey.roads[path.streetId]):
			stats.errors.append("disconnected_approach/" + pid)
			continue
		if not paths_by_road.has(path.streetId):
			paths_by_road[path.streetId] = {}
		paths_by_road[path.streetId][pid] = points
	for id: String in survey.roads:
		var road: Dictionary = survey.roads[id]
		if _is_balcony(road):
			_mount_balcony(root.get_node("VaultedBridges"), road, stats)
			continue
		if not id.begins_with("st_"):
			continue
		var street := root.get_node_or_null("ClimbingStreets/Street_" + id)
		if street == null or street.find_children("*", "CollisionShape3D", true, false).is_empty():
			stats.errors.append("missing_frontage/" + id)
			continue
		stats.frontage_count += 1
		if not paths_by_road.has(id):
			continue
		var paths: Dictionary = paths_by_road[id]
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		var footprints: Array[Dictionary] = []
		for pid: String in paths:
			var pts: PackedVector3Array = paths[pid]
			var width: float = survey.paths[pid].widthM
			for i: int in range(pts.size() - 1):
				stats.stair_steps += _append_walk(st, pts[i], pts[i + 1], width)
				var a := Vector2(pts[i].x, pts[i].z)
				var b := Vector2(pts[i + 1].x, pts[i + 1].z)
				if not a.is_equal_approx(b) and width > 0.0:
					footprints.append({"polygon": GroundContacts.strip_footprint(a, b, width * 0.5), "kind": "approach"})
		var batch := _commit(group, st, "Approaches_" + id, "street", stats)
		batch.set_meta("placement_ids", paths.keys())
		batch.set_meta(GroundContacts.FOOTPRINT_META, footprints)
		stats.entrance_count += paths.size()
	return stats


static func _points(arr: Array) -> PackedVector3Array:
	var points := PackedVector3Array()
	for p: Array in arr:
		points.append(Vector3(p[0], p[1], p[2]))
	return points


static func _on_street(point: Vector3, road: Dictionary) -> bool:
	var pts := _points(road.pathXyz)
	for i: int in range(pts.size() - 1):
		if Geometry3D.get_closest_point_to_segment(point, pts[i], pts[i + 1]).distance_to(point) < 0.002:
			return true
	return false


## Keep the exact surveyed rise and landing. For stairs the high end of
## each tread meets grade, so triangles of the graded bed cannot cover it.
static func _append_walk(st: SurfaceTool, a: Vector3, b: Vector3, width: float) -> int:
	var run := Vector3(b.x - a.x, 0.0, b.z - a.z)
	var rise := absf(b.y - a.y)
	var stairs := rise > 0.12 * run.length()
	var count := maxi(1, ceili(rise / SeedPlinthBuilder.STAIR_RISER_M)) if stairs else 1
	var tangent := run.normalized() if stairs else (b - a).normalized()
	var lateral := Vector3.UP.cross(tangent).normalized()
	var normal := tangent.cross(lateral)
	var basis := Basis(lateral, normal, tangent)
	var span := (run.length() if stairs else a.distance_to(b)) / count
	for i: int in range(count):
		var center := a.lerp(b, (float(i) + 0.5) / count)
		if stairs:
			center.y += rise / (2.0 * count)
		var top := center + Vector3.UP * 0.012
		SeedPlinthBuilder.append_oriented_box(st, Transform3D(basis, top - normal * 0.15),
			Vector3(width, 0.30, span), FLAGSTONE, STONE)
		if stairs:
			var nose := top - tangent * signf(b.y - a.y) * (span * 0.5 - 0.03)
			SeedPlinthBuilder.append_oriented_box(st, Transform3D(basis, nose - normal * 0.023),
				Vector3(width, 0.055, 0.06), DRESSED, TRIM)
	return count if stairs else 0


static func _mount_balcony(parent: Node, road: Dictionary, stats: Dictionary) -> void:
	var path := _points(road.pathXyz)
	var piers := _points(road.get("pierXyz", []))
	if path.size() != 2 or piers.size() < 2:
		stats.errors.append("missing_deck_support/" + str(road.id))
		return
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var center := (path[0] + path[1]) * 0.5
	var delta := path[1] - path[0]
	var basis := SeedPlinthBuilder.basis_from_dir_xz(Vector2(delta.x, delta.z).normalized())
	var thick: float = road.deckThicknessM
	var width: float = road.widthM
	# Both surveyed endpoints are standing positions. Extend the stonework
	# half a metre past each support axis for the player capsule.
	var length := delta.length() + 1.0
	SeedPlinthBuilder.append_oriented_box(st, Transform3D(basis, center - Vector3.UP * thick * 0.5),
		Vector3(width, thick, length), FLAGSTONE, STONE)
	for side: float in [-1.0, 1.0]:
		var cornice := center + basis.x * (side * width * 0.5) - Vector3.UP * 0.22
		SeedPlinthBuilder.append_oriented_box(st, Transform3D(basis, cornice),
			Vector3(0.22, 0.25, length), DRESSED, TRIM)
		# The west stair approaches from the side. Leave a full-width gap at
		# its landing and keep the coping below the overlook sight line.
		var opening := 3.2
		var rail := center + basis.x * (side * (width * 0.5 - 0.14)) + basis.z * opening * 0.5
		SeedPlinthBuilder.append_oriented_box(st, Transform3D(basis, rail + Vector3.UP * 0.35),
			Vector3(0.21, 0.70, length - opening), FLAGSTONE, STONE)
		SeedPlinthBuilder.append_oriented_box(st, Transform3D(basis, rail + Vector3.UP * 0.76),
			Vector3(0.30, 0.12, length - opening), DRESSED, TRIM)
	var footprints: Array[Dictionary] = []
	var course_offset := Vector2(basis.z.x, basis.z.z) * (PIER_COURSE_DEPTH_M * 0.5)
	for foot: Vector3 in piers:
		var height := center.y - thick - foot.y + SeedPlinthBuilder.PLINTH_EMBED_M
		var base := foot - Vector3.UP * SeedPlinthBuilder.PLINTH_EMBED_M
		if height <= 0.0:
			stats.errors.append("invalid_pier/" + str(road.id))
			return
		SeedPlinthBuilder.append_oriented_box(st, Transform3D(basis, base + Vector3.UP * height * 0.5),
			Vector3(0.95, height, 1.1), FLAGSTONE, STONE)
		for t: float in [0.0, 0.5, 1.0]:
			var course := base + Vector3.UP * lerpf(0.22, height - 0.22, t)
			SeedPlinthBuilder.append_oriented_box(st, Transform3D(basis, course),
				Vector3(PIER_COURSE_WIDTH_M, 0.44, PIER_COURSE_DEPTH_M), DRESSED, TRIM)
		var foot_xz := Vector2(foot.x, foot.z)
		footprints.append({
			"polygon": GroundContacts.strip_footprint(foot_xz - course_offset, foot_xz + course_offset, PIER_COURSE_WIDTH_M * 0.5),
			"kind": "bridge_pier",
		})
		var beam := base + Vector3.UP * (height - 0.32)
		beam -= basis.x * basis.x.dot(beam - center)
		SeedPlinthBuilder.append_oriented_box(st, Transform3D(basis, beam),
			Vector3(width - 0.18, 0.64, 1.12), FLAGSTONE, STONE)
	var spring := center.y - thick - 3.5
	var arch := (piers[0] + piers[1]) * 0.5
	SeedPlinthBuilder.append_multi_voussoir_arch(st, st, Vector2(arch.x, arch.z),
		Vector2(basis.z.x, basis.z.z), Vector2(basis.x.x, basis.x.z),
		delta.length() - 1.1, spring, center.y - thick - 0.55, 0.55,
		0.80, 13, FLAGSTONE, DRESSED, 3.0)
	var deck := _commit(parent, st, "Bridge_" + str(road.id), "bridge", stats)
	deck.set_meta("edge_id", road.id)
	deck.set_meta("is_elevated_bridge", true)
	deck.set_meta("width_m", width)
	deck.set_meta(GroundContacts.FOOTPRINT_META, footprints)
	stats.deck_count += 1
	stats.pier_count += piers.size()


## Physics and visuals consume the same triangles, including tread nosings,
## the open soffit and pier bases. No enclosing box across a lower lane.
static func _commit(parent: Node, st: SurfaceTool, label: String, category: String, stats: Dictionary) -> StaticBody3D:
	var body := StaticBody3D.new()
	body.name = SeedPlinthBuilder.sanitize_node_name(label)
	body.set_meta("relief_category", category)
	var mesh := SeedPlinthBuilder.commit_surface_mesh(st, "Stonework", SeedPlinthBuilder.create_masonry_material(), category, label.hash())
	body.add_child(mesh)
	var collider := CollisionShape3D.new()
	collider.shape = mesh.mesh.create_trimesh_shape()
	body.add_child(collider)
	parent.add_child(body)
	stats.triangle_count += SeedPlinthBuilder.count_mesh_tris(mesh.mesh)
	stats.collider_count += 1
	return body
