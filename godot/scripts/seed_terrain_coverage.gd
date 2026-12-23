extends RefCounted

## Hard vegetation footprints shared by terrain scatter, habitat, and horizon canopies.
## Records live in world XZ and are indexed on the same grid as terrain residency.

const CELL_M: float = 32.0
const EDGE_EPSILON_M: float = 0.0001

var _sources: Dictionary = {} # source ID -> {cell -> Array[Dictionary]}
var _cells: Dictionary = {}   # cell -> {source ID -> Array[Dictionary]}


func clear() -> void:
	_sources.clear()
	_cells.clear()


func replace_source(source_id: String, records: Array) -> Array[Vector2i]:
	var changed: Array[Vector2i] = []
	if source_id.is_empty():
		return changed
	var next: Dictionary = {}
	for value: Variant in records:
		if not value is Dictionary:
			continue
		var footprint: Dictionary = _normalize(value as Dictionary)
		if footprint.is_empty():
			continue
		var bounds: Rect2 = footprint["bounds"]
		var first: Vector2i = _cell_at(bounds.position)
		var last: Vector2i = _cell_at(bounds.end)
		for z: int in range(first.y, last.y + 1):
			for x: int in range(first.x, last.x + 1):
				var cell := Vector2i(x, z)
				if not next.has(cell):
					next[cell] = []
				(next[cell] as Array).append(footprint)

	var prior: Dictionary = _sources.get(source_id, {})
	for cell: Vector2i in prior:
		if not next.has(cell):
			var by_source: Dictionary = _cells[cell]
			by_source.erase(source_id)
			if by_source.is_empty():
				_cells.erase(cell)
			changed.append(cell)
	for cell: Vector2i in next:
		if prior.has(cell) and prior[cell] == next[cell]:
			continue
		var by_source: Dictionary = _cells.get(cell, {})
		by_source[source_id] = next[cell]
		_cells[cell] = by_source
		changed.append(cell)
	if next.is_empty():
		_sources.erase(source_id)
	else:
		_sources[source_id] = next
	return changed


func is_excluded(world_pos: Vector3, margin_m: float = 0.0) -> bool:
	if _cells.is_empty() or not world_pos.is_finite() or not is_finite(margin_m):
		return false
	var point := Vector2(world_pos.x, world_pos.z)
	var margin: float = maxf(0.0, margin_m) + EDGE_EPSILON_M
	var first: Vector2i = _cell_at(point - Vector2.ONE * margin)
	var last: Vector2i = _cell_at(point + Vector2.ONE * margin)
	for z: int in range(first.y, last.y + 1):
		for x: int in range(first.x, last.x + 1):
			var by_source: Dictionary = _cells.get(Vector2i(x, z), {})
			for records: Array in by_source.values():
				for footprint: Dictionary in records:
					if _contains(footprint, point, margin):
						return true
	return false


static func _cell_at(point: Vector2) -> Vector2i:
	return Vector2i(floori(point.x / CELL_M), floori(point.y / CELL_M))


static func _normalize(record: Dictionary) -> Dictionary:
	var polygon_value: Variant = record.get("polygon", null)
	if polygon_value is PackedVector2Array:
		var polygon: PackedVector2Array = polygon_value
		if polygon.size() < 3 or not polygon[0].is_finite():
			return {}
		var bounds := Rect2(polygon[0], Vector2.ZERO)
		for point: Vector2 in polygon:
			if not point.is_finite():
				return {}
			bounds = bounds.expand(point)
		if bounds.has_area():
			return {"bounds": bounds, "polygon": polygon}
		return {}
	if record.get("a", null) is Vector2 and record.get("b", null) is Vector2:
		var a: Vector2 = record["a"]
		var b: Vector2 = record["b"]
		var radius: float = float(record.get("radius_m", 0.0))
		if not a.is_finite() or not b.is_finite() or not is_finite(radius) or radius <= 0.0:
			return {}
		var bounds: Rect2 = Rect2(a, Vector2.ZERO).expand(b).grow(radius)
		return {"bounds": bounds, "a": a, "b": b, "radius_m": radius}
	if record.has_all(["min_x", "min_z", "max_x", "max_z"]):
		var first := Vector2(float(record["min_x"]), float(record["min_z"]))
		var last := Vector2(float(record["max_x"]), float(record["max_z"]))
		var bounds: Rect2 = Rect2(first, last - first).abs()
		if bounds.is_finite() and bounds.has_area():
			return {"bounds": bounds}
	return {}


static func _contains(footprint: Dictionary, point: Vector2, margin: float) -> bool:
	var bounds: Rect2 = footprint["bounds"]
	if not bounds.grow(margin).has_point(point):
		return false
	if footprint.has("polygon"):
		var polygon: PackedVector2Array = footprint["polygon"]
		if Geometry2D.is_point_in_polygon(point, polygon):
			return true
		var prev: Vector2 = polygon[-1]
		var radius_sq: float = margin * margin
		for next: Vector2 in polygon:
			if Geometry2D.get_closest_point_to_segment(point, prev, next).distance_squared_to(point) <= radius_sq:
				return true
			prev = next
		return false
	if footprint.has("a"):
		var radius: float = float(footprint["radius_m"]) + margin
		return Geometry2D.get_closest_point_to_segment(point, footprint["a"], footprint["b"]).distance_squared_to(point) <= radius * radius
	var projected: Vector2 = point.clamp(bounds.position, bounds.end)
	return projected.distance_squared_to(point) <= margin * margin
