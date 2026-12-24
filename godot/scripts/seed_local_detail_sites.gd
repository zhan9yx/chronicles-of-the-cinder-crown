extends RefCounted

## Reuse the atlas ecotone interpolator and Godot's continuous Geometry2D tests.
## GridMap snaps rotated verges. Terrain3D Scatter and ProtonScatter do not own
## the Rust multi-span support/door reservations or the world-pool slot seed.
const Layout = preload("res://scripts/seed_ecotone_layout.gd")
const Habitat = preload("res://scripts/seed_habitat_renderer.gd")
const TERRAIN := 1 << 11
const STREET := 1 << 9
# SpanFlags: protected, bridge, roof, pillar, basement, water, plinth, retaining,
# stair, edit-locked, cave and parcel. Natural columns are also LOAD_BEARING.
const UNSUITABLE := 0x1fe | (1 << 10) | (7 << 13)
const PAVING := [3, 6, 111, 112, 113, 114, 115]

var _world: Node
var _seed_value: int
var _layout := Layout.new()
var _reserved: Array[Rect2] = []
var _corridors: Array[Dictionary] = []
var roads: Array[Dictionary] = []
var habitats: Array[Dictionary] = []


static func _point(v: Array) -> Vector2:
	return Vector2(v[0], v[-1])


func _climate(x: float, z: float) -> Dictionary:
	return _world.call("sample_world_atlas", _seed_value, x, z)


func configure(plan: Dictionary, world: Node, seed_value: int, focus: Vector3) -> void:
	_world = world
	_seed_value = seed_value
	_layout.configure(world.call("get_world_atlas"), seed_value, _climate)
	var eye := Vector2(focus.x, focus.z)
	for parcel: Dictionary in plan.get("parcels", []):
		var corners: Array = parcel.polygonXZ
		var box := Rect2(_point(corners[0]), Vector2.ZERO)
		for p: Array in corners:
			box = box.expand(_point(p))
		# Keep a pedestrian approach clear on all frontages, including offset doors.
		_reserved.append(box.grow(2.0))
	for volume: Dictionary in plan.get("protectedVolumes", []):
		var shape: Dictionary = volume.geometry
		var clearance := float(volume.get("clearanceM", 0.0))
		match shape.shape:
			"aabb_xz":
				var lo := _point(shape.minXZ)
				_reserved.append(Rect2(lo, _point(shape.maxXZ) - lo).grow(clearance))
			"cylinder_xz":
				_reserved.append(Rect2(_point(shape.centerXZ), Vector2.ZERO).grow(shape.radiusM + clearance))
			"corridor_xz":
				_add_corridor(shape.polylineXZ, shape.halfWidthM + clearance)
	for edge: Dictionary in plan.get("roadGraph", {}).get("edges", []):
		var points: Array = edge.controlPoints
		var width := float(edge.widthM) * 0.5
		_add_corridor(points, width, edge.id)
		if edge.layer != 0 or edge.kind not in ["main_spine", "steep_street", "cobble_street", "rock_arch_trail"]:
			continue
		for i in range(1, points.size()):
			var a := _point(points[i - 1])
			var b := _point(points[i])
			var along := a.direction_to(b)
			var length := a.distance_to(b)
			for station in range(6, int(length) - 4, 6):
				for side in [-1, 1]:
					var origin := a + along * station + along.orthogonal() * float(side) * (width - 0.35)
					roads.append({"id": "%s_%d_%d_%d" % [edge.id, i, station, side],
						"xz": origin, "edge": edge.id, "tangent": along * float(side), "distance": origin.distance_to(eye)})
	# Use the same authored habitat profiles as the existing native ground cover.
	# The atlas describes regional climate, while a gorge may have a local alpine zone.
	var habitat := Habitat.new()
	for zone: Dictionary in plan.get("habitatZones", []):
		var profile := habitat._ecological_profile_name(zone.biome)
		var polygon := PackedVector2Array()
		for vertex: Array in zone.polygonXZ:
			polygon.append(_point(vertex))
		var center := Geometry2D.get_closest_point_to_segment(eye, polygon[0], polygon[-1])
		for i in range(1, polygon.size()):
			var candidate := Geometry2D.get_closest_point_to_segment(eye, polygon[i - 1], polygon[i])
			if eye.distance_squared_to(candidate) < eye.distance_squared_to(center):
				center = candidate
		var interior := Vector2.ZERO
		for p in polygon:
			interior += p / polygon.size()
		center = center.move_toward(interior, 12.0)
		var salt := str(zone.id).hash()
		for i in 24:
			var angle := TAU * _layout.unit(salt, i, 71)
			var hub := center.lerp(interior, floorf(float(i) / 8.0) * 0.5)
			var p := hub + Vector2.from_angle(angle) * (2.0 + 10.0 * _layout.unit(salt, i, 72))
			if not Geometry2D.is_point_in_polygon(p, polygon):
				continue
			habitats.append({"id": "%s_%d" % [zone.id, i], "xz": p,
				"tangent": Vector2.from_angle(angle), "distance": hub.distance_to(eye),
				"zone": zone.id, "profile": profile, "ceiling": zone.get("maxCanopyElevationYM", INF),
				"species": zone.speciesPool.get("canopyTrees", [])})
	habitat.free()
	roads.sort_custom(_closer)
	habitats.sort_custom(_closer)


static func _closer(a: Dictionary, b: Dictionary) -> bool:
	return a.distance < b.distance if a.distance != b.distance else a.id < b.id


func _add_corridor(points: Array, radius: float, edge := "") -> void:
	for i in range(1, points.size()):
		_corridors.append({"a": _point(points[i - 1]), "b": _point(points[i]), "radius": radius, "edge": edge})


func blocked(p: Vector2, radius: float, road := "") -> bool:
	for box in _reserved:
		if box.grow(radius).has_point(p):
			return true
	for corridor: Dictionary in _corridors:
		if road != "" and corridor.edge == road:
			continue
		if p.distance_to(Geometry2D.get_closest_point_to_segment(p, corridor.a, corridor.b)) < radius + corridor.radius:
			return true
	return false


func biome_at(p: Vector2, pool: Object) -> Dictionary:
	var weights := _layout.weights_at(p)
	var best := 0
	for i in weights.size():
		if weights[i] > weights[best]:
			best = i
	var profile := ""
	if _world.has_method("sample_relief_terrain_r6"):
		var macro: Dictionary = _world.call("sample_relief_terrain_r6", p.x, p.y)
		if macro.get("present", false) and float(macro.get("surface_weight", 0.0)) > 0.5:
			profile = str(macro.get("ecology_profile", ""))
	var biome: String = pool.canonical_biome(Layout.BIOMES[best])
	return {"biome": biome, "ecology_profile": profile, "weight": weights[best],
		"density": _layout.density(p, true, weights, INF)}


func bearing(p: Vector2, basis: Basis, half: Vector2, mode: String, height: float) -> Dictionary:
	var lo := INF
	var hi := -INF
	var center_y := NAN
	var on_verge := mode == "terrain_stamp"
	# Before the small root/rock embedding offset, allow up to half the rock
	# to meet the uphill bank and at most one quarter at its center.
	var max_span := minf(0.85, height * 0.25)
	if mode == "embedded_landmark":
		max_span = height * 0.5
	elif on_verge:
		max_span = 0.25
	var probes := [Vector2.ZERO, Vector2(-1,-1), Vector2(1,-1), Vector2(1,1), Vector2(-1,1),
		Vector2.LEFT, Vector2.RIGHT, Vector2.UP, Vector2.DOWN]
	for probe: Vector2 in probes:
		var offset := basis * Vector3(probe.x * half.x, 0.0, probe.y * half.y)
		var hit: Dictionary = _world.call("sample_support_v5", p.x + offset.x, 512.0, p.y + offset.z, 1024.0, height)
		if not hit.get("found", false) or hit.get("is_protected", false):
			return {}
		var flags: int = hit.flags
		if flags & UNSUITABLE or not (flags & (TERRAIN | STREET)):
			return {}
		if not on_verge and (flags & STREET or hit.material_id in PAVING):
			return {}
		var y := float(hit.y_m)
		if not is_finite(y):
			return {}
		if probe == Vector2.ZERO:
			center_y = y
		lo = minf(lo, y)
		hi = maxf(hi, y)
		# A rigid verge can bridge at most one 25 cm terrain step. Deep rock
		# and root profiles can embed further, bounded by the asset's height.
		if hi - lo > max_span or center_y - lo > height * 0.25:
			return {}
	return {"y": lo, "span": hi - lo, "center_y": center_y,
		"slope": rad_to_deg(atan2(hi - lo, 2.0 * minf(half.x, half.y)))}
