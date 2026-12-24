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
		if hits_footprint(point, radius, rect):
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


static func hits_footprint(point: Vector2, margin: float, record: Dictionary) -> bool:
	var near := Vector2(clampf(point.x, record.min_x, record.max_x), clampf(point.y, record.min_z, record.max_z))
	if point.distance_squared_to(near) > margin * margin:
		return false
	var polygon: PackedVector2Array = record.get("polygon", PackedVector2Array())
	if polygon.size() < 3 or Geometry2D.is_point_in_polygon(point, polygon):
		return true
	for i in polygon.size():
		var edge := Geometry2D.get_closest_point_to_segment(point, polygon[i], polygon[(i + 1) % polygon.size()])
		if point.distance_squared_to(edge) <= margin * margin:
			return true
	return false


static func footprint(id: String, kind: String, polygon: PackedVector2Array) -> Dictionary:
	var bounds := Rect2(polygon[0], Vector2.ZERO)
	for vertex: Vector2 in polygon:
		bounds = bounds.expand(vertex)
	return {"id": id, "kind": kind, "polygon": polygon, "min_x": bounds.position.x,
		"max_x": bounds.end.x, "min_z": bounds.position.y, "max_z": bounds.end.y,
		"min_y": -100.0, "max_y": 500.0}


static func rotated_rect(rect: Rect2, point: Vector2, yaw: float) -> PackedVector2Array:
	var polygon := PackedVector2Array()
	for corner: Vector2 in [rect.position, Vector2(rect.end.x, rect.position.y), rect.end,
			Vector2(rect.position.x, rect.end.y)]:
		polygon.append(point + corner.rotated(-yaw))
	return polygon


static func route_footprint(section: Dictionary, start: float = 0.0, finish: float = 1.0) -> Dictionary:
	var a: Vector2 = section.a.lerp(section.b, start)
	var b: Vector2 = section.a.lerp(section.b, finish)
	var sa: Vector2 = section.side_a.lerp(section.side_b, start)
	var sb: Vector2 = section.side_a.lerp(section.side_b, finish)
	return footprint(section.id, "river" if section.river else "road", PackedVector2Array([a - sa, b - sb, b + sb, a + sa]))


## Roads are divided into small, independently streamed lengths. Shared mitres
## keep both verges joined where the trade path turns through a village.
static func road_sections(atlas: Dictionary, layer: String = "roads") -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	for road: Dictionary in atlas.get(layer, []):
		var points := PackedVector2Array()
		for pair: Array in road.points:
			points.append(Vector2(pair[0], pair[1]))
		var sides := PackedVector2Array()
		for i in points.size():
			var before := points[maxi(0, i - 1)].direction_to(points[i])
			var after := points[i].direction_to(points[mini(i + 1, points.size() - 1)])
			var tangent := (before + after).normalized()
			var correction := maxf(0.7, tangent.dot(after if after != Vector2.ZERO else before))
			sides.append(Vector2(-tangent.y, tangent.x) * (0.5 * float(road.width_m) / correction))
		for i in range(1, points.size()):
			var length_m := points[i - 1].distance_to(points[i])
			var n := ceili(length_m / 32.0)
			for j in n:
				var u := float(j) / n
				var v := float(j + 1) / n
				var a := points[i - 1].lerp(points[i], u)
				var b := points[i - 1].lerp(points[i], v)
				if absf((a.x + b.x) * 0.5) < 1100.0 and (a.y + b.y) * 0.5 > -3500.0:
					continue # existing freeport streets own this corridor
				result.append({
					"id": "%s_%d_%d" % [road.id, i, j], "a": a, "b": b,
					"side_a": sides[i - 1].lerp(sides[i], u),
					"side_b": sides[i - 1].lerp(sides[i], v),
					"marker": j % 3 == 1, "route": road.id, "river": layer == "rivers",
				})
	return result


static func _lot(entry: String, x: float, z: float, yaw: float, role: String) -> Dictionary:
	return {"entry": entry, "point": Vector2(x, z), "yaw": yaw, "role": role}


static func settlement_axis(center: Vector2, roads: Array) -> Vector2:
	var axis := Vector2.RIGHT
	var nearest := INF
	for section: Dictionary in roads:
		var d := center.distance_to(Geometry2D.get_closest_point_to_segment(center, section.a, section.b))
		if d < nearest:
			nearest = d
			axis = section.a.direction_to(section.b)
	return axis


## Keep a walkable strip from each frontage to the actual carriageway, including
## relocated buildings at a bend. Independent of stream order and the viewer.
static func town_approaches(lots: Array, roads: Array, building_roles: Array) -> Array[Dictionary]:
	var lanes: Array[Dictionary] = []
	for lot: Dictionary in lots:
		if lot.role not in building_roles:
			continue
		var start: Vector2 = lot.point
		var end := Vector2.INF
		var nearest := INF
		for road: Dictionary in roads:
			var p := Geometry2D.get_closest_point_to_segment(start, road.a, road.b)
			var distance := start.distance_squared_to(p)
			if distance < nearest:
				nearest = distance
				end = p
		if end.is_finite():
			lanes.append({"from": start, "to": end})
	return lanes


static func clears_town_approaches(point: Vector2, radius: float, lanes: Array) -> bool:
	if lanes.is_empty():
		return false
	for lane: Dictionary in lanes:
		var closest := Geometry2D.get_closest_point_to_segment(point, lane.from, lane.to)
		if point.distance_to(closest) < radius + 1.5:
			return false
	return true


static func farm_fields(site: Dictionary) -> Array[Rect2]:
	if site.kind != "town" or site.biome_id not in ["wildflower_meadow", "whispering_forest", "marsh_fen", "highland_steppe"]:
		return []
	return [Rect2(23.0, 43.0, 28.0, 28.0), Rect2(-42.0, 41.0, 25.0, 25.0)]


static func farm_plantings(site: Dictionary, roads: Array, seed_value: int) -> Array[Dictionary]:
	var fields := farm_fields(site)
	if fields.is_empty():
		return []
	var center := Vector2(site.x, site.z)
	var angle := settlement_axis(center, roads).angle()
	var plantings: Array[Dictionary] = []
	var orchard := fields[0]
	for row in 4:
		for col in 4:
			var jitter := float(posmod(seed_value + int(site.x) + row * 13 + col * 7, 11)) * 0.09
			var local := orchard.position + Vector2(4.0 + col * 6.2 + jitter, 4.0 + row * 6.2 - jitter)
			plantings.append({"point": center + local.rotated(angle), "role": "orchard"})
	for field: Rect2 in fields:
		# Leave the two interior-facing sides clear so the cart lane stays open.
		var x := field.end.x + 1.2 if field.position.x > 0.0 else field.position.x - 1.2
		for i in 8:
			var local := Vector2(x, field.position.y + float(i) * 3.25)
			plantings.append({"point": center + local.rotated(angle), "role": "hedge"})
		for i in 8:
			if i in [2, 3]:
				continue
			var local := Vector2(field.position.x + float(i) * 3.25, field.end.y + 1.2)
			plantings.append({"point": center + local.rotated(angle), "role": "hedge"})
	return plantings


## Keep the surveyed main street, lot boundaries and civic identity fixed.
## The world seed is confined to cultivation, ecology and wilderness encounters.
static func settlement(site: Dictionary, roads: Array, seed_value: int, baked_ecology: bool = false,
		companions: Dictionary = {}) -> Array[Dictionary]:
	var center := Vector2(site.x, site.z)
	var axis := settlement_axis(center, roads)
	var town := str(site.kind) == "town"
	var biome := str(site.biome_id)
	var orchard := biome in ["wildflower_meadow", "whispering_forest", "marsh_fen"]
	var lodge := "c7_town_housing_cottage_t1"
	var trade := "c6_homeland_human_wheat_market_pavilion"
	var landmark := "mc16_colonnaded_domed_civic_hall"
	match biome:
		"alpine_snowpeak":
			lodge = "c6_guild_frontier_camp_cabin"
			trade = "c3_gh_bld_shiprib_cantilever_sailor_inn"
			landmark = "mc18_eastern_cliffside_keep_citadel"
		"terracotta_canyon", "basalt_gorge":
			trade = "c9_blp_reopened_hearth_smithy"
			landmark = "mc17_twin_belfry_observatory_spire"
		"whispering_forest":
			trade = "c3_eb_bld_canopy_herb_tea_house"
			landmark = "c9_fpt_grand_adventurers_guild"
		"marsh_fen":
			trade = "c8_shop_hundred_herb_apothecary"
			lodge = "c6_homeland_harbor_shipwood_cot"
		"highland_steppe":
			trade = "c6_homeland_human_postroad_stable"
	var lots: Array[Dictionary] = [
		_lot("c7_town_civic_well_pavilion", 0, -14, 0, "civic"),
		_lot("c7_town_market_stalls_t1", 0, 14, PI, "market"),
		_lot(trade, -21, -16, 0, "trade"),
		_lot("c8_shop_redbrick_hearth_bakery", 21, 16, PI, "trade"),
		_lot("c7_town_housing_rowhouse_t2", 22, -16, 0, "housing"),
		_lot(lodge, -22, 17, PI, "housing"),
		_lot("c6_homeland_human_postroad_stable", -43, -15, 0, "stable"),
		_lot("c9_blp_renewed_stone_watchtower", 44, 19, PI, "watch"),
		_lot("c10_rdw_fourway_wood_signpost", -5, 7, PI, "sign"),
		_lot("c10_urb_slanted_veggie_stall", 6, 8, PI, "stall"),
		_lot("c10_urb_twinarm_iron_lamppost", -8, -8, 0, "lamp"),
		_lot("c10_urb_twowheel_plank_handcart", 10, -10, 0.3, "stall"),
	]
	if town:
		lots.append(_lot("c10_urb_brass_windproof_lamp", -18, 6.9, PI, "lamp"))
		lots.append(_lot("c10_urb_brass_windproof_lamp", 34, -7.4, 0, "lamp"))
		lots.append(_lot("c10_run_stone_hand_brazier", 2.8, -7.6, 0, "lamp"))
	if not town:
		lots.append(_lot(landmark, 0, -65, 0, "civic"))
		for side: float in [-1.0, 1.0]:
			lots.append(_lot("mc12_corner_inn_and_guildhouse", 48 * side, -44, 0, "trade"))
			lots.append(_lot("mc17_twin_belfry_observatory_spire", 70 * side, -71, 0, "watch"))
			lots.append(_lot("c9_fpt_skylit_market_arcade", 71 * side, 31, PI, "market"))
			for i in 4:
				lots.append(_lot("mc11_lower_town_arcaded_shophouse", side * (36 + i * 19), 58, PI, "housing"))
				lots.append(_lot("c7_town_housing_rowhouse_t2", side * (39 + i * 18), -95, 0, "housing"))
	# Farmsteads face inward onto an orchard and a kitchen garden. Fence ends
	# leave an open lane from the stable for livestock, people and carts.
	lots.append(_lot("c9_blp_windmill_granary_estate" if orchard else lodge, 0, 53, PI, "farmhouse"))
	lots.append(_lot("c10_frm_castiron_lever_pump_well", 6, 36, PI, "farm"))
	lots.append(_lot("c6_home_hay_feeding_trough", -10, 35, PI, "farm"))
	for i in 5:
		lots.append(_lot("c10_frm_crossed_log_corral_fence", -10 - i * 2.44, 30, 0, "farm"))
		lots.append(_lot("c10_frm_field_stone_drain_ditch", 9, 32 + i * 1.66, 0, "farm"))
	for i in 3:
		lots.append(_lot("c2_fauna_highland_wool_sheep", -14 - i * 3, 35 + i % 2 * 4, float(i) * 1.3, "pasture"))
		if orchard and (not baked_ecology or not town):
			lots.append(_lot("c6_home_red_apple_tree", 13 + i * 6, 45, 0.2 * i, "orchard"))
	if orchard:
		for row in 3:
			for col in 6:
				var flowering := ((seed_value ^ int(site.x)) + row) % 3 == 0
				lots.append(_lot("c10_urb_claypot_geranium_box" if flowering else "c6_home_herb_wood_planter",
					12 + col * 1.8, 32 + row * 2.2, 0, "garden"))
	if town and not farm_fields(site).is_empty():
		# Space each piece off the cart lane and between the orchard and pasture.
		var cart := "mc_wild_hay_wain_roadside_cart"
		if companions.has(cart):
			for lot: Dictionary in lots:
				if lot.entry == "c10_urb_twowheel_plank_handcart":
					lot.entry = cart
					break
		for addition: Dictionary in [
			_lot("mc_wild_dry_stone_meadow_wall", -22, 72, 0, "farm"),
			_lot("mc_wild_split_rail_pasture_fence", -43.7, 56, PI * 0.5, "farm"),
			_lot("mc_wild_meadow_wildflower_hedgerow", 31, 74, 0, "garden"),
			_lot("mc_wild_stacked_cordwood_shelter", -16, 61, 0, "farm"),
			_lot("mc_wild_wooden_footbridge_culvert", 9, 42, 0, "crossing"),
		]:
			if companions.has(addition.entry):
				lots.append(addition)
	for lot: Dictionary in lots:
		lot.point = center + lot.point.rotated(axis.angle())
		lot.yaw -= axis.angle()
	return lots


## Nine footprint probes in abutment/center/abutment order. The middle span
## is allowed over water, while both abutments must bear on dry, even banks.
static func crossing_bearing(samples: Array[Dictionary]) -> float:
	var banks := PackedFloat32Array()
	var middle := -INF
	var water := -INF
	for i in samples.size():
		var sample := samples[i]
		var height := float(sample.get("height_m", NAN))
		var surface := float(sample.get("water_surface_y_m", NAN))
		if not sample.get("ok", false) or sample.get("in_capital_bounds", false) \
				or not is_finite(height) or not is_finite(surface):
			return NAN
		if i in [3, 4, 5]:
			middle = maxf(middle, height)
			water = maxf(water, surface)
		elif dry_site(sample, 20.0, 0.12):
			banks.append(height)
		else:
			return NAN
	if samples.size() != 9 or banks.size() != 6:
		return NAN
	banks.sort()
	if banks[5] - banks[0] > 0.23 or banks[0] - maxf(middle, water) < 0.22:
		return NAN
	# Embed the stone abutments. The lowest deck planks meet the bank within a step.
	return banks[0] - 0.17


static func _cluster_mix(cell: Vector2i, seed_value: int) -> int:
	# At most one compact scene per two-by-two group, with its entire footprint
	# inside the owning 64 m cell. Never compete with the exterior solver's camp.
	var region := Vector2i(floori(cell.x / 2.0), floori(cell.y / 2.0))
	var mix := ((region.x * 73856093) ^ (region.y * 19349663) ^ (seed_value * 83492791)) & 0x7fffffff
	mix = ((mix ^ (mix >> 16)) * 2246822519) & 0x7fffffff
	if cell != region * 2 + Vector2i(mix & 1, (mix >> 1) & 1) or is_camp_cell(cell, seed_value):
		return -1
	return mix


static func is_cluster_cell(cell: Vector2i, seed_value: int) -> bool:
	return _cluster_mix(cell, seed_value) >= 0


static func wild_cluster(cell: Vector2i, seed_value: int, biome: String) -> Array[Dictionary]:
	var mix := _cluster_mix(cell, seed_value)
	if mix < 0:
		return []
	var anchor := (Vector2(cell) + Vector2(0.5, 0.5)) * 64.0
	var angle := float((mix >> 2) % 360) * PI / 180.0
	var entries: Array[String]
	match biome:
		"alpine_snowpeak":
			entries = ["c11_trp_icecavern_stove_felt_tent", "c10_alp_heavy_snow_tower_fir",
				"c10_rdw_mountain_windbreak_hearth", "c11_trp_expedition_two_wheel_cart"]
		"highland_steppe":
			entries = ["c10_run_broken_pillar_colonnade", "c10_bir_golden_autumn_sugar_maple",
				"c4_wildlife_deer", "c10_run_weathered_saint_statue"]
		"terracotta_canyon", "basalt_gorge":
			entries = ["c8_lnd_windcarved_natural_arch", "c8_lnd_basalt_pillar_cluster",
				"c10_dsv_hematite_vein_outcrop", "c10_alp_wind_eroded_shale_outcrop"]
		"whispering_forest":
			entries = ["c10_run_vine_broken_belfry", "c10_bir_twin_trunk_silverbirch",
				"c10_bir_broadleaf_wood_fern_clump", "c10_bir_crimson_five_lobe_maple"]
		"marsh_fen", "coastal_bay":
			entries = ["c10_bir_waterside_weeping_willow", "c10_run_ancient_aqueduct_pier",
				"c10_bir_bluebell_meadow_tuft", "c10_bir_broadleaf_wood_fern_clump"]
		_:
			entries = ["c1_biome_morningstar_chalk_escarpment", "c10_alp_cliff_welcome_pine",
				"c10_bir_clover_wildflower_sward", "c2_fauna_forest_sika_deer"]
	var positions := [Vector2(-4, -3), Vector2(8, -5), Vector2(2, 6), Vector2(-7, 8)]
	var lots: Array[Dictionary] = []
	for i in entries.size():
		var point := anchor + (positions[i] as Vector2).rotated(angle)
		lots.append(_lot(entries[i], point.x, point.y, -angle + i * 0.23, "wilderness"))
	return lots
