extends RefCounted

## Pure presentation planning for the exterior solver. Neither the active streaming
## window nor the graphics tier participates in these decisions.
static func is_camp_cell(chunk: Vector2i, seed_value: int) -> bool:
	# One of the four interior cells per 4x4 region, including negative coordinates.
	# At 64 m/chunk the closest two centres are 192 m apart. Rust offsets each
	# hearth by 10..22 m, so separate solve calls still leave at least 148 m.
	var region := Vector2i(floori(chunk.x / 4.0), floori(chunk.y / 4.0))
	# Stable integer mix. A Variant hash can change across engine versions.
	var bits: int = (region.x * 73856093) ^ (region.y * 19349663) ^ (seed_value * 83492791)
	bits = ((bits ^ (bits >> 16)) & 0x7fffffff) * 2246822519
	bits ^= bits >> 13
	return chunk == region * 4 + Vector2i(1 + (bits & 1), 1 + ((bits >> 1) & 1))


static func dry_site(sample: Dictionary, max_slope: float, clearance_m: float) -> bool:
	if not sample.get("ok", false) or sample.get("in_capital_bounds", false) \
			or not is_finite(max_slope) or not is_finite(clearance_m) or clearance_m < 0.0:
		return false
	var ground := float(sample.get("height_m", NAN))
	var water := float(sample.get("water_surface_y_m", NAN))
	var slope := float(sample.get("slope_deg", NAN))
	return is_finite(ground) and is_finite(water) and is_finite(slope) \
		and slope >= 0.0 and slope <= max_slope and ground >= water + clearance_m


static func select_accents(nature: Array, story: Array, at_waystation: bool) -> Array[Dictionary]:
	# Keep the two existing slots. At waystations reserve one for a
	# narrative prop rather than losing it behind the two nature candidates.
	var picks: Array[Dictionary] = []
	var ids: Dictionary = {}
	for is_story: bool in [true, false]:
		if is_story and not at_waystation:
			continue
		var pool := story if is_story else nature
		for entry: Variant in pool:
			if not entry is Dictionary or not entry.get("baked", false):
				continue
			var id := str(entry.get("id", ""))
			if id.is_empty() or ids.has(id) or entry.get("category") == "weather_curtain":
				continue
			ids[id] = true
			picks.append(entry)
			if picks.size() == 2:
				return picks
			if is_story:
				break
	return picks


static func is_clear(point: Vector2, radius: float, clearings: Array, placed: Array) -> bool:
	# Per-chunk decoration has no permission to obstruct gameplay approaches or
	# overlap independently streamed dioramas. Use conservative XZ enclosures.
	if not point.is_finite() or not is_finite(radius) or radius <= 0.0:
		return false
	for rect: Dictionary in clearings:
		var near := Vector2(clampf(point.x, rect.min_x, rect.max_x), clampf(point.y, rect.min_z, rect.max_z))
		if point.distance_squared_to(near) <= radius * radius:
			return false
	for item: Dictionary in placed:
		var pos: Array = item.get("pos_m", [])
		var lo: Array = item.get("bounds_min_local", [])
		var hi: Array = item.get("bounds_max_local", [])
		if pos.size() != 3 or lo.size() != 3 or hi.size() != 3:
			return false
		var center := Vector2(pos[0], pos[2])
		var minimum := Vector2(lo[0], lo[2])
		var maximum := Vector2(hi[0], hi[2])
		var scale_m := float(item.get("scale", 1.0))
		if not center.is_finite() or not minimum.is_finite() or not maximum.is_finite() \
				or not is_finite(scale_m) or scale_m <= 0.0 or minimum.x > maximum.x or minimum.y > maximum.y:
			return false
		var gap := radius + minimum.abs().max(maximum.abs()).length() * scale_m + 0.4
		if point.distance_squared_to(center) < gap * gap:
			return false
		for approach: Array in item.get("approach_world_positions", []):
			if approach.size() != 3:
				return false
			var target := Vector2(approach[0], approach[2])
			if not target.is_finite():
				return false
			var closest := Geometry2D.get_closest_point_to_segment(point, center, target)
			if point.distance_to(closest) < radius + 1.0:
				return false
	return true
