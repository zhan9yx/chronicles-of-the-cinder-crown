extends RefCounted

const Layout = preload("res://data/round5_city.json")
const MAX_PLACEMENTS := 64


static func corrected_socket(entry_id: String, socket_id: String, authored: Vector3) -> Vector3:
	var survey: Dictionary = Layout.data.socketCorrections.get(entry_id, {})
	if not survey.has(socket_id):
		return authored
	var pair: Array = survey[socket_id]
	if not authored.is_equal_approx(Vector3(pair[0][0], pair[0][1], pair[0][2])):
		return authored
	return Vector3(pair[1][0], pair[1][1], pair[1][2])


static func clears_paths(point: Vector3, radius: float, spawn: Vector3, spine: Array) -> bool:
	# Keep the two approach axes clear even if the spawn or the route moves.
	if minf(absf(point.x - spawn.x), absf(point.z - spawn.z)) < 2.0 + radius:
		return false
	var p := Vector2(point.x, point.z)
	for i in range(1, spine.size()):
		var a: Array = spine[i - 1].godot_pos
		var b: Array = spine[i].godot_pos
		if point.y < minf(a[1], b[1]) - 4.0 or point.y > maxf(a[1], b[1]) + 4.0:
			continue
		var nearest := Geometry2D.get_closest_point_to_segment(p, Vector2(a[0], a[2]), Vector2(b[0], b[2]))
		if p.distance_to(nearest) < radius + 2.0:
			return false
	return true


static func add_open_colliders(body: StaticBody3D, rec: Dictionary, proto: Dictionary, lift: float) -> int:
	# Do not fill a doorway, a covered bench, or the space under a lantern
	# string with the coarse bounding box used for ordinary street clutter.
	var boxes: Array[AABB] = []
	if rec.entry_id == "c9_fpt_bronze_tide_clock_arch":
		# The generic rear facade is solid in the sidecar. The source room
		# has a 55-voxel through-arch on both faces at a 0.0625 m pitch.
		var outer: AABB = proto.bounds
		var half_passage := 55.0 * 0.0625 * 0.5
		for x: float in [outer.position.x, half_passage]:
			boxes.append(AABB(Vector3(x, 0, outer.position.z),
				Vector3(outer.size.x * 0.5 - half_passage, 7.8, outer.size.z)))
	elif proto.is_building:
		for col: Dictionary in proto.colliders:
			if col.get("isTrigger", false) or col.get("tag") == "foundation_plinth":
				continue
			var bounds: Dictionary = col.get("bounds", {})
			if not bounds.has("min") or not bounds.has("max"):
				continue
			var lo := Vector3(bounds.min.x, bounds.min.y, bounds.min.z)
			var hi := Vector3(bounds.max.x, bounds.max.y, bounds.max.z)
			if hi.x > lo.x and hi.y > lo.y and hi.z > lo.z:
				boxes.append(AABB(lo, hi - lo))
	elif rec.entry_id == "mc_lit_market_catenary_lantern_span":
		for x in [-2.547, 2.547]:
			boxes.append(AABB(Vector3(x - 0.32, 0, -0.32), Vector3(0.64, 4.5, 0.64)))
	elif rec.entry_id == "mc_civ_park_iron_gazebo_5m":
		for i in 8:
			var angle := (i + 0.5) * TAU / 8.0
			var column := Vector3(sin(angle), 0, cos(angle)) * 2.125
			boxes.append(AABB(column - Vector3(0.1, 0, 0.1), Vector3(0.2, 2.7, 0.2)))
	else:
		return -1
	var at := Transform3D(Basis(Vector3.UP, rec.rot_y), rec.pos + Vector3.UP * lift)
	for box in boxes:
		var collider := CollisionShape3D.new()
		var shape := BoxShape3D.new()
		shape.size = box.size
		collider.shape = shape
		collider.transform = at.translated_local(box.get_center())
		body.add_child(collider)
	return boxes.size()
