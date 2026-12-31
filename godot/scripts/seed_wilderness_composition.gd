extends RefCounted

const FloraPolicy = preload("res://scripts/seed_flora_policy.gd")
const LayoutTemplateLibrary = preload("res://scripts/seed_layout_template_library.gd")

const CAMP_ARCHETYPE_TO_LAIR_FACTION: Dictionary = {
	"goblin_watchtower_camp": "goblin_warren_camp",
	"kobold_sunken_warren": "kobold_mine_burrow",
	"orc_rib_palisade_warcamp": "orc_warband_fort",
	"bandit_ruined_watchpost": "bandit_hideout",
	"wolf_icebone_den": "wild_beast_den",
	"spider_cocoon_hollow": "spider_webbed_hollow",
	"troll_slag_roost": "ancient_ruin_outpost",
	"boarfolk_mud_stockade": "goblin_warren_camp",
	"lizardfolk_fen_shrine_camp": "lizardfolk_marsh_camp",
	"skeleton_sunken_crypt_camp": "undead_crypt_barrow",
	"drow_underdark_watch_camp": "ancient_ruin_outpost",
	"gnoll_scavenger_camp": "bandit_hideout",
	"undead_barrow_camp": "undead_crypt_barrow",
}

const LAIR_BIOME_FACTION_PREFS: Dictionary = {
	"wildflower_meadow": ["bandit_hideout", "goblin_warren_camp", "wild_beast_den", "ancient_ruin_outpost", "undead_crypt_barrow"],
	"whispering_forest": ["goblin_warren_camp", "spider_webbed_hollow", "bandit_hideout", "wild_beast_den", "undead_crypt_barrow", "ancient_ruin_outpost"],
	"marsh_fen": ["lizardfolk_marsh_camp", "spider_webbed_hollow", "undead_crypt_barrow", "bandit_hideout", "wild_beast_den"],
	"coastal_bay": ["lizardfolk_marsh_camp", "bandit_hideout", "goblin_warren_camp", "ancient_ruin_outpost"],
	"highland_steppe": ["orc_warband_fort", "goblin_warren_camp", "bandit_hideout", "ancient_ruin_outpost", "wild_beast_den", "undead_crypt_barrow"],
	"terracotta_canyon": ["kobold_mine_burrow", "orc_warband_fort", "ancient_ruin_outpost", "bandit_hideout", "goblin_warren_camp"],
	"basalt_gorge": ["orc_warband_fort", "kobold_mine_burrow", "undead_crypt_barrow", "goblin_warren_camp", "ancient_ruin_outpost"],
	"alpine_snowpeak": ["wild_beast_den", "orc_warband_fort", "undead_crypt_barrow", "bandit_hideout", "kobold_mine_burrow", "goblin_warren_camp"],
	"deepwell": ["kobold_mine_burrow", "spider_webbed_hollow", "undead_crypt_barrow", "ancient_ruin_outpost", "goblin_warren_camp"],
	"deepwell_subterranean": ["kobold_mine_burrow", "spider_webbed_hollow", "undead_crypt_barrow", "ancient_ruin_outpost", "goblin_warren_camp"],
}

const ROADSIDE_EXPLORATION_LANDMARK_ARCHETYPES: Array[String] = [
	"wayshrine_alcove",
	"mossy_milestone_crossroads",
	"overturned_supply_cart",
	"hunter_campfire_pulloff",
	"ruined_roadside_arch",
	"outlook_cairn_belvedere",
]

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


static func _eval_lair_site_candidate(
	cand_xz: Vector2,
	clearing_r: float,
	sample_ground: Callable,
	max_slope_deg: float,
	water_margin_m: float,
	max_relief_delta_m: float,
	validate_xz: Callable = Callable()
) -> Dictionary:
	if not cand_xz.is_finite():
		return {"ok": false, "pending": false}
	if validate_xz.is_valid() and not bool(validate_xz.call(cand_xz)):
		return {"ok": false, "pending": false}
	var probe_r: float = maxf(clearing_r * 0.72, 6.0)
	var min_y: float = INF
	var max_y: float = -INF
	var max_point_slope: float = 0.0
	var center_y: float = NAN
	var ring_y := PackedFloat32Array()
	ring_y.resize(8)
	for pi: int in range(9):
		var pt: Vector2 = cand_xz
		if pi > 0:
			var ang: float = float(pi - 1) * (TAU / 8.0)
			pt = cand_xz + Vector2(cos(ang) * probe_r, sin(ang) * probe_r)
		var g_v: Variant = sample_ground.call(pt.x, pt.y)
		if not (g_v is Dictionary):
			return {"ok": false, "pending": false}
		var g: Dictionary = g_v as Dictionary
		if bool(g.get("pending", false)):
			return {"ok": false, "pending": true}
		if bool(g.get("is_water", false)) or not dry_site(g, max_slope_deg, water_margin_m):
			return {"ok": false, "pending": false}
		var hy: float = float(g.get("height_m", NAN))
		var wy: float = float(g.get("water_surface_y_m", NAN))
		var sl: float = float(g.get("slope_deg", NAN))
		if not (is_finite(hy) and is_finite(wy) and is_finite(sl)) or hy <= wy + water_margin_m:
			return {"ok": false, "pending": false}
		if pi == 0:
			center_y = hy
		else:
			ring_y[pi - 1] = hy
		min_y = minf(min_y, hy)
		max_y = maxf(max_y, hy)
		max_point_slope = maxf(max_point_slope, sl)
	if not is_finite(center_y):
		return {"ok": false, "pending": false}
	var max_pair_slope_deg: float = 0.0
	for i: int in range(4):
		var diam_slope: float = rad_to_deg(atan(absf(ring_y[i] - ring_y[i + 4]) / (2.0 * probe_r)))
		max_pair_slope_deg = maxf(max_pair_slope_deg, diam_slope)
	for i: int in range(8):
		var radial_slope: float = rad_to_deg(atan(absf(ring_y[i] - center_y) / probe_r))
		max_pair_slope_deg = maxf(max_pair_slope_deg, radial_slope)
	var eff_slope_deg: float = maxf(max_point_slope, max_pair_slope_deg)
	var relief_delta: float = max_y - min_y
	var eff_max_relief_m: float = maxf(
		max_relief_delta_m,
		2.0 * probe_r * tan(deg_to_rad(clampf(max_slope_deg, 0.0, 80.0))) * 0.95
	)
	if eff_slope_deg > max_slope_deg or relief_delta > eff_max_relief_m:
		return {"ok": false, "pending": false}
	return {
		"ok": true,
		"pending": false,
		"xz": cand_xz,
		"y": center_y,
		"slope_deg": eff_slope_deg,
		"macro_slope_deg": max_pair_slope_deg,
		"relief_delta_m": relief_delta,
	}


static func find_suitable_lair_site(
	anchor_xz: Vector2,
	clearing_r: float,
	sample_ground: Callable,
	max_slope_deg: float = 15.0,
	water_margin_m: float = 1.0,
	max_relief_delta_m: float = 2.8,
	validate_xz: Callable = Callable()
) -> Dictionary:
	if not anchor_xz.is_finite() or not sample_ground.is_valid():
		return {"found": false, "pending": false}
	var anchor_ev: Dictionary = _eval_lair_site_candidate(
		anchor_xz, clearing_r, sample_ground, max_slope_deg, water_margin_m, max_relief_delta_m, validate_xz
	)
	if bool(anchor_ev.get("pending", false)):
		return {"found": false, "pending": true}
	if bool(anchor_ev.get("ok", false)):
		return {
			"found": true,
			"pending": false,
			"xz": anchor_ev["xz"],
			"y": float(anchor_ev["y"]),
			"slope_deg": float(anchor_ev["slope_deg"]),
			"macro_slope_deg": float(anchor_ev.get("macro_slope_deg", 0.0)),
			"relief_delta_m": float(anchor_ev["relief_delta_m"]),
		}
	var ring_radii: Array[float] = [24.0, 48.0, 72.0, 104.0, 144.0, 192.0, 240.0]
	for ri: int in range(ring_radii.size()):
		var rr: float = ring_radii[ri]
		var steps: int = 8 if rr <= 72.0 else 12
		var phase: float = float(ri) * 0.261799
		var best_ring: Dictionary = {}
		var best_score: float = INF
		for si: int in range(steps):
			var ang: float = phase + float(si) * (TAU / float(steps))
			var cand_xz: Vector2 = anchor_xz + Vector2(cos(ang) * rr, sin(ang) * rr)
			var ev: Dictionary = _eval_lair_site_candidate(
				cand_xz, clearing_r, sample_ground, max_slope_deg, water_margin_m, max_relief_delta_m, validate_xz
			)
			if bool(ev.get("pending", false)):
				return {"found": false, "pending": true}
			if not bool(ev.get("ok", false)):
				continue
			var score: float = float(ev["slope_deg"]) * 0.45 + float(ev["relief_delta_m"])
			if score < best_score:
				best_score = score
				best_ring = ev
		if not best_ring.is_empty():
			return {
				"found": true,
				"pending": false,
				"xz": best_ring["xz"],
				"y": float(best_ring["y"]),
				"slope_deg": float(best_ring["slope_deg"]),
				"macro_slope_deg": float(best_ring.get("macro_slope_deg", 0.0)),
				"relief_delta_m": float(best_ring["relief_delta_m"]),
			}
	return {"found": false, "pending": false}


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


const SECONDARY_TOWNS_CONFIG_PATH := "res://data/regional_towns/secondary_towns_v1.json"
const FULL_CATALOG_REGISTRY_PATH := "res://data/full_catalog_registry.json"
const WORLD_ASSET_POOL_PATH := "res://data/world_asset_pool_v1.json"
const URBAN_BLOCK_TEMPLATES_PATH := "res://data/worldgen/urban_block_templates.v1.json"
const NPC_DEMOGRAPHIC_RULES_PATH := "res://data/characters/npc_demographic_rules.v1.json"
const SETTLEMENT_TIER_RANK: Dictionary = {
	"camp_lair": 0,
	"hamlet": 1,
	"village": 2,
	"market_town": 3,
	"fortified_town": 4,
	"capital_district": 5,
}
static var _secondary_towns_loaded: bool = false
static var _secondary_towns_cache: Dictionary = {}
static var _catalog_bounds_loaded: bool = false
static var _catalog_bounds_cache: Dictionary = {}
static var _world_tags_loaded: bool = false
static var _world_tags_cache: Dictionary = {}
static var _block_templates_loaded: bool = false
static var _block_templates_cache: Dictionary = {}
static var _hostile_mob_profiles_loaded: bool = false
static var _hostile_mob_profiles_cache: Dictionary = {}


static func _ensure_hostile_mob_profiles_cache() -> void:
	if _hostile_mob_profiles_loaded:
		return
	_hostile_mob_profiles_loaded = true
	_hostile_mob_profiles_cache = {}
	for path: String in [NPC_DEMOGRAPHIC_RULES_PATH, "res://../data/characters/npc_demographic_rules.v1.json"]:
		if FileAccess.file_exists(path):
			var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
			if parsed is Dictionary and (parsed as Dictionary).get("hostile_mob_profiles") is Dictionary:
				var raw_map: Dictionary = (parsed as Dictionary)["hostile_mob_profiles"] as Dictionary
				for fk_v: Variant in raw_map.keys():
					var fk: String = str(fk_v).strip_edges().to_lower()
					var ev: Variant = raw_map[fk_v]
					if not fk.is_empty() and ev is Dictionary:
						_hostile_mob_profiles_cache[fk] = (ev as Dictionary).duplicate(true)
				break


static func get_hostile_mob_profile(faction_id: String) -> Dictionary:
	_ensure_hostile_mob_profiles_cache()
	var clean: String = faction_id.strip_edges().to_lower()
	if not _hostile_mob_profiles_cache.has(clean):
		return {}
	var out: Dictionary = (_hostile_mob_profiles_cache[clean] as Dictionary).duplicate(true)
	if clean != "bandit_hideout":
		out["rig_domain"] = "creature_bespoke"
		out["allow_v7_human_rig"] = false
		out["allowed_races"] = []
	return out


static func load_block_templates() -> Dictionary:
	if _block_templates_loaded:
		return _block_templates_cache
	_block_templates_loaded = true
	_block_templates_cache = {}
	if not FileAccess.file_exists(URBAN_BLOCK_TEMPLATES_PATH):
		return _block_templates_cache
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(URBAN_BLOCK_TEMPLATES_PATH))
	if parsed is Dictionary:
		_block_templates_cache = parsed as Dictionary
	return _block_templates_cache


static func get_block_template(template_id: String) -> Dictionary:
	var doc: Dictionary = load_block_templates()
	var tmpls: Variant = doc.get("templates", {})
	if tmpls is Dictionary and (tmpls as Dictionary).has(template_id):
		var t: Variant = (tmpls as Dictionary)[template_id]
		if t is Dictionary:
			return t as Dictionary
	return {}


static func get_rural_biome_palette(biome: String) -> Dictionary:
	var doc: Dictionary = load_block_templates()
	var pals: Variant = doc.get("biomeRuralPalettes", {})
	if pals is Dictionary:
		var pd: Dictionary = pals as Dictionary
		if pd.has(biome) and pd[biome] is Dictionary:
			return pd[biome] as Dictionary
		if pd.has("wildflower_meadow") and pd["wildflower_meadow"] is Dictionary:
			return pd["wildflower_meadow"] as Dictionary
	return {}


## Stamps a cohesive rural or camp architectural block template (`rural_farmstead_cluster`,
## `hamlet_green_block`, `monster_lair_camp_template`) from `urban_block_templates.v1.json`,
## resolving biome-authentic assets strictly capped by `settlement_scale_spec` & `world_asset_pool_v1`.
static func stamp_rural_block_template(
	template_id: String,
	center: Vector2,
	yaw_rad: float,
	biome: String,
	scale_tier: StringName = &"village",
	seed_value: int = 0
) -> Dictionary:
	var tmpl: Dictionary = get_block_template(template_id)
	var pal: Dictionary = get_rural_biome_palette(biome)
	var spec: Dictionary = settlement_scale_spec(scale_tier, biome)
	var max_h: float = minf(float(spec.get("max_building_height_m", 9.5)), float(tmpl.get("maxHeightM", 9.5)))
	var lots: Array[Dictionary] = []
	var building_count: int = 0
	var wall_count: int = 0
	var prop_count: int = 0
	var ca: float = cos(yaw_rad)
	var sa: float = sin(yaw_rad)

	var xform_local := func(lxz: Array) -> Vector2:
		var lx: float = float(lxz[0]) if lxz.size() >= 1 else 0.0
		var lz: float = float(lxz[1]) if lxz.size() >= 2 else 0.0
		return center + Vector2(lx * ca + lz * sa, -lx * sa + lz * ca)

	var _seed_salt: int = abs(seed_value)
	var is_lair: bool = (template_id == "monster_lair_camp_template" or scale_tier == &"camp_lair")
	for st_v: Variant in (tmpl.get("structures", []) as Array):
		if not (st_v is Dictionary):
			continue
		var st: Dictionary = st_v as Dictionary
		var slot_key: String = str(st.get("slotKey", "cottage"))
		var role: String = str(st.get("role", "housing"))
		var raw_entry: String = str(pal.get(slot_key, "c7_town_housing_cottage_t1"))
		var resolved: String = resolve_scale_matched_building(raw_entry, role, scale_tier, biome)
		var h_m: float = asset_height_m(resolved)
		if h_m > max_h and max_h > 0.0:
			resolved = resolve_scale_matched_building("mc_wild_explorer_canvas_tent" if is_lair else "c7_town_housing_cottage_t1", role, scale_tier, biome)
		var wpt: Vector2 = xform_local.call(st.get("localPosXZ", [0.0, 0.0]) as Array)
		var wyaw: float = yaw_rad + deg_to_rad(float(st.get("localYawDeg", 0.0)))
		var lot := _lot(resolved, wpt.x, wpt.y, wyaw, role)
		lot["template_id"] = template_id
		lot["slot_id"] = str(st.get("slotId", ""))
		lot["max_height_m"] = max_h
		var etags: Dictionary = asset_world_tags(resolved)
		lot["story_band"] = str(etags.get("storyBand", ""))
		lot["style_family"] = str(etags.get("styleFamily", ""))
		lot["compound_role"] = str(etags.get("compoundRole", ""))
		lot["settlement_tiers"] = etags.get("settlementTiers", [])
		lots.append(lot)
		building_count += 1

	for pw_v: Variant in (tmpl.get("perimeterWalls", []) as Array):
		if not (pw_v is Dictionary):
			continue
		var pw: Dictionary = pw_v as Dictionary
		var slot_key: String = str(pw.get("slotKey", "fence_wall"))
		var role: String = str(pw.get("role", "farm"))
		var raw_entry: String = str(pal.get(slot_key, "mc_wild_split_rail_pasture_fence"))
		var resolved: String = raw_entry
		if is_lair:
			var lh: float = asset_height_m(resolved)
			if lh > max_h or lh <= 0.0:
				resolved = resolve_scale_matched_building("c7_town_defense_palisade_t1", "lair_palisade", &"camp_lair", biome)
		var wpt: Vector2 = xform_local.call(pw.get("localPosXZ", [0.0, 0.0]) as Array)
		var wyaw: float = yaw_rad + deg_to_rad(float(pw.get("localYawDeg", 0.0)))
		var lot := _lot(resolved, wpt.x, wpt.y, wyaw, role)
		lot["template_id"] = template_id
		lot["slot_id"] = str(pw.get("slotId", ""))
		lot["max_height_m"] = max_h
		lots.append(lot)
		wall_count += 1

	for cp_v: Variant in (tmpl.get("courtyardProps", []) as Array):
		if not (cp_v is Dictionary):
			continue
		var cp: Dictionary = cp_v as Dictionary
		var slot_key: String = str(cp.get("slotKey", "well"))
		var raw_entry: String = str(pal.get(slot_key, "c8_str_stepped_stone_well"))
		var prop_role_s: String = str(cp.get("propRole", "garden"))
		var role: String = "garden"
		if slot_key == "lair_hearth":
			role = "lair_hearth"
		elif prop_role_s == "streetlamp" or prop_role_s == "gate_brazier":
			role = "lamp"
		elif prop_role_s == "signpost":
			role = "sign"
		elif prop_role_s == "bench":
			role = "stall"
		elif prop_role_s == "dry_fountain":
			role = "farm"
		var wpt: Vector2 = xform_local.call(cp.get("localPosXZ", [0.0, 0.0]) as Array)
		var wyaw: float = yaw_rad + deg_to_rad(float(cp.get("localYawDeg", 0.0)))
		var lot := _lot(raw_entry, wpt.x, wpt.y, wyaw, role)
		if prop_role_s == "dry_fountain" or slot_key == "trough":
			lot["dry_shell_only"] = true
		lot["template_id"] = template_id
		lot["slot_id"] = str(cp.get("slotId", ""))
		lot["max_height_m"] = max_h
		lots.append(lot)
		prop_count += 1

	var fp_a: Array = tmpl.get("footprintM", [26.0, 24.0]) as Array
	var hx: float = float(fp_a[0]) * 0.5 if fp_a.size() >= 1 else 13.0
	var hz: float = float(fp_a[1]) * 0.5 if fp_a.size() >= 2 else 12.0
	var enc_bounds: Array = []
	if is_lair:
		var ring_r: float = maxf(hx, hz)
		for ri: int in range(8):
			var ang: float = yaw_rad + deg_to_rad(22.5 + float(ri) * 45.0)
			enc_bounds.append([snappedf(center.x + cos(ang) * ring_r, 0.01), snappedf(center.y + sin(ang) * ring_r, 0.01)])
	else:
		for c_l: Array in [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]]:
			var cw: Vector2 = xform_local.call(c_l)
			enc_bounds.append([snappedf(cw.x, 0.01), snappedf(cw.y, 0.01)])

	if _seed_salt < 0:
		pass
	return {
		"template_id": template_id,
		"scale_spec": spec,
		"center": center,
		"yaw_rad": yaw_rad,
		"max_height_m": max_h,
		"building_count": building_count,
		"wall_count": wall_count,
		"prop_count": prop_count,
		"enclosure_bounds": enc_bounds,
		"lots": lots,
	}


static func _ensure_world_tags_cache() -> void:
	if _world_tags_loaded:
		return
	_world_tags_loaded = true
	_world_tags_cache = {}
	if not FileAccess.file_exists(WORLD_ASSET_POOL_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ASSET_POOL_PATH))
	if not (parsed is Dictionary):
		return
	for row_v: Variant in ((parsed as Dictionary).get("entries", []) as Array):
		if not (row_v is Dictionary):
			continue
		var row: Dictionary = row_v as Dictionary
		var aid: String = str(row.get("assetId", "")).strip_edges()
		if aid.is_empty():
			continue
		var w_v: Variant = row.get("world", {})
		var w: Dictionary = w_v as Dictionary if (w_v is Dictionary) else {}
		var tiers_arr: Array[String] = []
		var raw_tiers: Variant = w.get("settlementTiers", [])
		if raw_tiers is Array:
			for t_v: Variant in (raw_tiers as Array):
				var ts: String = str(t_v).strip_edges().to_lower()
				if not ts.is_empty():
					tiers_arr.append(ts)
		var b_vec := Vector3.ZERO
		var b_raw: Variant = row.get("boundsM", null)
		if b_raw is Array and (b_raw as Array).size() >= 3:
			var ba: Array = b_raw as Array
			b_vec = Vector3(float(ba[0]), float(ba[1]), float(ba[2]))
		_world_tags_cache[aid] = {
			"settlementTiers": tiers_arr,
			"storyBand": str(w.get("storyBand", "")).strip_edges().to_lower(),
			"styleFamily": str(w.get("styleFamily", "")).strip_edges().to_lower(),
			"compoundRole": str(w.get("compoundRole", "")).strip_edges().to_lower(),
			"role": str(w.get("role", "")).strip_edges().to_lower(),
			"boundsM": b_vec,
		}


static func asset_world_tags(entry_id: String) -> Dictionary:
	_ensure_world_tags_cache()
	var clean: String = entry_id.strip_edges()
	if _world_tags_cache.has(clean):
		return (_world_tags_cache[clean] as Dictionary).duplicate(true)
	return {}


static func story_band_max_stories(story_band: String) -> int:
	match story_band.strip_edges().to_lower():
		"prop_only":
			return 0
		"1_story":
			return 1
		"2_story":
			return 2
		"3_story":
			return 3
		"monumental":
			return 5
		_:
			return 0


static func preferred_style_families_for_biome(biome: String) -> Array[String]:
	match biome.strip_edges().to_lower():
		"whispering_forest":
			return ["sylvan_organic", "rural_timber_thatch", "half_timber_town", "neutral_universal"]
		"alpine_snowpeak":
			return ["alpine_slate", "rural_timber_thatch", "dressed_stone_civic", "neutral_universal"]
		"terracotta_canyon":
			return ["sunstone_arcade", "volcanic_forge", "rural_timber_thatch", "neutral_universal"]
		"basalt_gorge":
			return ["volcanic_forge", "fortification_keep", "dressed_stone_civic", "neutral_universal"]
		"coastal_bay", "marsh_fen":
			return ["coastal_maritime", "rural_timber_thatch", "half_timber_town", "neutral_universal"]
		"highland_steppe":
			return ["rural_timber_thatch", "sunstone_arcade", "ruin_lair", "neutral_universal"]
		_:
			return ["rural_timber_thatch", "half_timber_town", "sunstone_arcade", "dressed_stone_civic", "neutral_universal"]


static func preferred_compound_roles_for_slot(role: String) -> Array[String]:
	match role.strip_edges().to_lower():
		"civic", "watch":
			return ["precinct_anchor", "standalone"]
		"trade", "market", "farmhouse":
			return ["flanking_wing", "standalone"]
		"stable":
			return ["street_verge", "flanking_wing", "standalone"]
		"camp_tent":
			return ["lair_den", "standalone"]
		"lair_palisade":
			return ["perimeter_wall", "standalone"]
		_:
			return ["standalone", "flanking_wing"]


## Evaluates whether an asset satisfies both geometric bounds (`boundsM`) and the
## enriched `WP-TAGS-SPEC` metadata (`settlementTiers`, `storyBand`, `styleFamily`, `compoundRole`).
static func asset_matches_settlement_spec(
	entry_id: String,
	scale_tier: StringName,
	max_height_m: float,
	max_stories: int,
	role: String = ""
) -> Dictionary:
	var tier_s: String = String(scale_tier).strip_edges().to_lower()
	var target_rank: int = int(SETTLEMENT_TIER_RANK.get(tier_s, 3))
	var tags: Dictionary = asset_world_tags(entry_id)
	var cur_h: float = asset_height_m(entry_id)
	if cur_h <= 0.0 and tags.has("boundsM"):
		cur_h = (tags["boundsM"] as Vector3).y
	var height_ok: bool = cur_h > 0.0 and cur_h <= max_height_m

	var story_band: String = str(tags.get("storyBand", ""))
	var style_family: String = str(tags.get("styleFamily", ""))
	var compound_role: String = str(tags.get("compoundRole", ""))
	var tiers: Array = tags.get("settlementTiers", []) as Array

	var story_ok: bool = story_band.is_empty() or story_band_max_stories(story_band) <= max_stories
	var exact_tier: bool = tiers.has(tier_s)
	var tier_ok: bool = true
	if not tiers.is_empty():
		if target_rank <= 2:
			# Rural tiers (camp_lair / hamlet / village) enforce strict settlementTiers membership
			tier_ok = exact_tier
		else:
			# MarketTown+ accepts exact tier or smaller rustic tiers, rejecting strictly urban-only tiers
			var min_rank: int = 99
			for t_v: Variant in tiers:
				min_rank = mini(min_rank, int(SETTLEMENT_TIER_RANK.get(str(t_v), 99)))
			tier_ok = exact_tier or (min_rank <= target_rank)

	var is_rural_fort_mismatch: bool = (
		target_rank <= 2
		and style_family == "fortification_keep"
		and compound_role != "perimeter_wall"
		and (role != "lair_palisade")
	)
	if is_rural_fort_mismatch:
		tier_ok = false

	return {
		"ok": height_ok and story_ok and tier_ok,
		"height_ok": height_ok,
		"story_ok": story_ok,
		"tier_ok": tier_ok,
		"exact_tier": exact_tier,
		"height_m": cur_h,
		"story_band": story_band,
		"style_family": style_family,
		"compound_role": compound_role,
		"settlement_tiers": tiers,
	}


static func _ensure_catalog_bounds_cache() -> void:
	if _catalog_bounds_loaded:
		return
	_catalog_bounds_loaded = true
	_catalog_bounds_cache = {}
	if not FileAccess.file_exists(FULL_CATALOG_REGISTRY_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(FULL_CATALOG_REGISTRY_PATH))
	if parsed is Dictionary:
		for row_v: Variant in ((parsed as Dictionary).get("entries", []) as Array):
			if not (row_v is Dictionary):
				continue
			var row: Dictionary = row_v as Dictionary
			var eid: String = str(row.get("id", "")).strip_edges()
			var b: Variant = row.get("boundsM", null)
			if not eid.is_empty() and b is Array and (b as Array).size() >= 3:
				var ba: Array = b as Array
				_catalog_bounds_cache[eid] = Vector3(float(ba[0]), float(ba[1]), float(ba[2]))


static func asset_bounds_m(entry_id: String) -> Vector3:
	_ensure_catalog_bounds_cache()
	if _catalog_bounds_cache.has(entry_id):
		return _catalog_bounds_cache[entry_id] as Vector3
	return Vector3.ZERO


static func asset_height_m(entry_id: String) -> float:
	var b: Vector3 = asset_bounds_m(entry_id)
	return b.y if b.y > 0.0 else 0.0


## Spec-First Settlement Scale Contract matching Rust `SettlementScaleSpec`:
## defines height caps, story caps, road width, style family, and enclosure style
## across `camp_lair`, `hamlet`, `village`, `market_town`, `fortified_town`, and `capital_district`.
static func settlement_scale_spec(
	scale_tier: StringName,
	biome: String = "wildflower_meadow"
) -> Dictionary:
	var tier_s: String = String(scale_tier).strip_edges().to_lower()
	var style_family: String = "meadow_rural_half_timber"
	match biome:
		"coastal_bay":
			style_family = "maritime_timber_stone"
		"whispering_forest":
			style_family = "sylvan_half_timber"
		"highland_steppe":
			style_family = "steppe_hearth_timber"
		"alpine_snowpeak":
			style_family = "alpine_larch_masonry"
		"terracotta_canyon":
			style_family = "canyon_adobe_terracotta"
		"marsh_fen":
			style_family = "fenland_stilt_slate"
		"basalt_gorge":
			style_family = "basalt_forge_stone"
		_:
			style_family = "meadow_rural_half_timber"

	match tier_s:
		"camp_lair", "camp":
			return {
				"scale_tier": &"camp_lair",
				"max_building_height_m": 6.5,
				"max_stories": 1,
				"road_width_m": 2.4,
				"style_family": style_family,
				"enclosure_style": "palisade_totem_ring",
			}
		"hamlet", "post_station":
			return {
				"scale_tier": &"hamlet",
				"max_building_height_m": 8.5,
				"max_stories": 1,
				"road_width_m": 4.2,
				"style_family": style_family,
				"enclosure_style": "split_rail_fence",
			}
		"village":
			return {
				"scale_tier": &"village",
				"max_building_height_m": 10.5,
				"max_stories": 2,
				"road_width_m": 5.4,
				"style_family": style_family,
				"enclosure_style": "hedgerow_and_stone",
			}
		"market_town", "town":
			return {
				"scale_tier": &"market_town",
				"max_building_height_m": 12.5,
				"max_stories": 2,
				"road_width_m": 6.4,
				"style_family": style_family,
				"enclosure_style": "low_stone_wall",
			}
		"fortified_town":
			return {
				"scale_tier": &"fortified_town",
				"max_building_height_m": 15.0,
				"max_stories": 3,
				"road_width_m": 7.2,
				"style_family": style_family,
				"enclosure_style": "dressed_stone_curtain",
			}
		_:
			return {
				"scale_tier": &"capital_district",
				"max_building_height_m": 48.0,
				"max_stories": 5,
				"road_width_m": 8.5,
				"style_family": style_family,
				"enclosure_style": "ashlar_precinct_wall",
			}


## Enforces Spec-First asset bounds (`boundsM.y <= spec.max_building_height_m`) AND
## enriched `WP-TAGS-SPEC` metadata (`settlementTiers`, `storyBand`, `styleFamily`,
## `compoundRole` from `world_asset_pool_v1.json`) so rural hamlets, villages, and camps
## never spawn oversized multi-story citadel watchtowers or mismatched urban tenements.
static func resolve_scale_matched_building(
	entry_id: String,
	role: String,
	scale_tier: StringName,
	biome: String = "wildflower_meadow"
) -> String:
	var spec: Dictionary = settlement_scale_spec(scale_tier, biome)
	var max_h: float = float(spec.get("max_building_height_m", 10.5))
	var max_stories: int = int(spec.get("max_stories", 2))
	var tier_sn: StringName = spec.get("scale_tier", &"village") as StringName
	var is_oversized_citadel_piece: bool = (
		tier_sn in [&"camp_lair", &"hamlet", &"village"]
		and (entry_id.contains("watchtower") or entry_id.contains("citadel") or entry_id.contains("spire"))
	)
	var spec_eval: Dictionary = asset_matches_settlement_spec(entry_id, tier_sn, max_h, max_stories, role)
	if not is_oversized_citadel_piece and bool(spec_eval.get("ok", false)):
		return entry_id

	var candidates: Array[String] = []
	match tier_sn:
		&"camp_lair":
			candidates = [
				"mc_wild_explorer_canvas_tent",
				"c7_town_defense_palisade_t1",
				"c1_rural_shanty_thatch_lean_to_hovel",
			]
		&"hamlet":
			match role:
				"watch", "civic":
					candidates = ["c7_town_quarry_t1", "c7_town_lumber_t1", "c8_str_nightwatch_booth"]
				"trade", "market":
					candidates = ["c7_town_market_stalls_t1", "c6_homeland_dwarf_ore_market_stall", "c7_town_quarry_t1"]
				"stable", "farmhouse":
					candidates = ["c6_homeland_human_postroad_stable", "c1_rural_steppe_birch_felt_relay_corral", "c7_town_lumber_t1"]
				_:
					candidates = ["c1_rural_shanty_thatch_lean_to_hovel", "c6_homeland_orc_hide_yurt_lodge", "c7_town_lumber_t1"]
		&"village":
			match role:
				"watch":
					# Scale-appropriate rural timber/stone village hall / guard-inn (`<= 9.5m`)
					candidates = ["c7_town_guild_t1", "c6_guild_frontier_camp_cabin", "c8_str_nightwatch_booth"]
				"trade":
					if biome == "terracotta_canyon" or biome == "basalt_gorge":
						candidates = ["c6_homeland_dwarf_copperfurnace_smithy", "c9_blp_reopened_hearth_smithy", "c8_shop_brocade_tailor_atelier"]
					elif biome == "whispering_forest":
						candidates = ["c3_eb_bld_canopy_herb_tea_house", "c8_shop_brocade_tailor_atelier", "c6_homeland_human_wheat_market_pavilion"]
					else:
						candidates = ["c7_homeb_halfling_thatch_jam_kitchen", "c8_shop_brocade_tailor_atelier", "c9_blp_reopened_hearth_smithy", "c6_homeland_human_wheat_market_pavilion"]
				"housing":
					if biome == "alpine_snowpeak":
						candidates = ["c6_guild_frontier_camp_cabin", "c1_rural_ironthorn_larch_snowroof_cabin", "c7_town_housing_cottage_t1"]
					elif biome == "marsh_fen" or biome == "coastal_bay":
						candidates = ["c1_rural_greyharbor_saltpan_fisher_cot", "c7_town_housing_cottage_t1"]
					else:
						candidates = ["c1_prem_sunmeadow_walled_courtyard_cottage", "c7_town_housing_cottage_t1", "c1_rural_orchard_cider_courtyard_homestead"]
				"farmhouse":
					candidates = ["c7_town_granary_t1", "c1_rural_orchard_cider_courtyard_homestead", "c6_guild_homestead_timber_granary"]
				"stable":
					candidates = ["c6_homeland_human_postroad_stable", "c1_rural_steppe_birch_felt_relay_corral"]
				_:
					candidates = ["c7_town_civic_well_pavilion", "c7_town_guild_t1", "c7_town_housing_cottage_t1"]
		_:
			# MarketTown / FortifiedTown: keep within max_h while favoring cultural halls/watchhouses
			match role:
				"watch":
					if biome == "terracotta_canyon":
						candidates.assign(["c6_guild_caravan_customs_hall", "c1_rural_copperanvil_kiln_t_stonehouse", "c7_town_defense_watchtower_t1"])
					else:
						candidates.assign(["c7_town_defense_watchtower_t1", "c7_town_guild_t1", "c8_str_nightwatch_booth"])
				"farmhouse":
					candidates.assign(["c7_town_granary_t1", "c6_guild_homestead_timber_granary"])
				"civic":
					if biome == "terracotta_canyon":
						candidates.assign(["c1_prem_royal_road_coaching_inn_yard", "c4_sk_bld_caravan_camel_wool_exchange", "c6_homeland_dwarf_copperfurnace_smithy"])
					else:
						candidates.assign(["c7_town_guild_t1", "c1_prem_sunmeadow_walled_courtyard_cottage", "c7_town_housing_cottage_t1"])
				"market", "trade":
					if biome == "terracotta_canyon":
						candidates.assign(["c4_sk_prem_feltweaver_saddle_yurt_shop", "c6_homeland_dwarf_ore_market_stall", "c6_homeland_dwarf_copperfurnace_smithy", "c8_shop_redbrick_hearth_bakery"])
					else:
						candidates.assign(["c7_town_guild_t1", "c1_prem_sunmeadow_walled_courtyard_cottage", "c7_town_housing_cottage_t1"])
				"stable":
					if biome == "terracotta_canyon":
						candidates.assign(["c1_rural_steppe_birch_felt_relay_corral", "c6_homeland_human_postroad_stable"])
					else:
						candidates.assign(["c6_homeland_human_postroad_stable", "c1_rural_steppe_birch_felt_relay_corral"])
				_:
					if biome == "terracotta_canyon":
						candidates.assign(["c6_homeland_orc_hide_yurt_lodge", "c1_rural_copperanvil_kiln_t_stonehouse", "c1_prem_sunmeadow_walled_courtyard_cottage", "c7_town_housing_cottage_t1"])
					else:
						candidates.assign(["c7_town_guild_t1", "c1_prem_sunmeadow_walled_courtyard_cottage", "c7_town_housing_cottage_t1"])

	var pref_styles: Array[String] = preferred_style_families_for_biome(biome)
	var pref_comp_roles: Array[String] = preferred_compound_roles_for_slot(role)
	var best_cand: String = ""
	var best_score: int = -999
	for idx: int in range(candidates.size()):
		var cand: String = candidates[idx]
		var ev: Dictionary = asset_matches_settlement_spec(cand, tier_sn, max_h, max_stories, role)
		if not bool(ev.get("ok", false)):
			continue
		var score: int = 100 - idx * 3
		if bool(ev.get("exact_tier", false)):
			score += 20
		if pref_styles.has(str(ev.get("style_family", ""))):
			score += 8
		if pref_comp_roles.has(str(ev.get("compound_role", ""))):
			score += 6
		if score > best_score:
			best_score = score
			best_cand = cand
	if not best_cand.is_empty():
		return best_cand

	for cand: String in candidates:
		var ch: float = asset_height_m(cand)
		if ch > 0.0 and ch <= max_h:
			return cand
	return candidates[0] if not candidates.is_empty() else entry_id


## Maps a `SeedLayoutTemplateLibrary` settlement slot role into a regional stream lot role.
static func _layout_slot_role_to_stream_role(slot_role: String, asset_id: String, wing_idx: int) -> String:
	match slot_role.strip_edges().to_lower():
		"anchor":
			return "civic"
		"wing":
			return "housing" if (wing_idx % 2 == 0) else "trade"
		"market_stall":
			return "market"
		"gatehouse":
			return "layout_gatehouse"
		"perimeter_wall":
			return "layout_wall"
		"lantern":
			return "lamp"
		"signpost":
			return "sign"
		"courtyard_focal":
			var aid_l: String = asset_id.to_lower()
			if aid_l.contains("well") or aid_l.contains("fountain") or aid_l.contains("basin") or aid_l.contains("trough"):
				return "market_well_shell"
			return "garden"
		_:
			return "garden"


static func _layout_lair_slot_role_to_stream_role(slot_role: String, asset_id: String, has_hearth_ref: Dictionary) -> String:
	var aid_l: String = asset_id.to_lower()
	match slot_role.strip_edges().to_lower():
		"central_den":
			var is_hearth_asset: bool = (
				aid_l.contains("campfire")
				or aid_l.contains("hearth")
				or aid_l.contains("cauldron")
				or aid_l.contains("brazier")
				or aid_l.contains("march_pot")
				or aid_l.contains("altar")
				or aid_l.contains("_den")
				or aid_l.ends_with("den")
			)
			if not bool(has_hearth_ref.get("assigned", false)) and is_hearth_asset:
				has_hearth_ref["assigned"] = true
				return "lair_hearth"
			return "lair_structure"
		"perimeter_fortification":
			return "lair_palisade"
		"totem_marker":
			return "lair_totem"
		"patrol_post":
			return "lair_patrol_post"
		"loot_chest":
			return "lair_loot"
		"clue_socket":
			return "lair_clue"
		_:
			return "lair_prop"


static func _settlement_tier_from_str(scale_tier: String) -> StringName:
	match LayoutTemplateLibrary.normalize_scale_tier(scale_tier):
		"solo_outpost_shrine", "hamlet":
			return &"hamlet"
		"village":
			return &"village"
		"market_town":
			return &"market_town"
		"fortified_town":
			return &"fortified_town"
		"capital_district":
			return &"capital_district"
		_:
			return &"village"


## Live multi-dimensional procedural settlement planner driven directly by
## `SeedLayoutTemplateLibrary` (`144` variants across `6 scale_tiers x 7 biomes x 6 cultures`).
## Selects an anti-clone variant, rotates `gate_opening_world_xz` toward `approach_dir_xz`,
## enforces strict Spec-First height/story caps (hamlets & solo outposts <= 8.5m,
## villages <= 10.5m, market towns <= 12.5m, fortified towns <= 15.0m; zero watchtowers
## in tiny hamlets/outposts), and emits grounded stream-ready lots + enclosure geometry.
static func build_layout_settlement_plan(
	scale_tier: String,
	biome: String,
	culture: String,
	center: Vector2,
	seed_value: int,
	approach_dir_xz: Vector2 = Vector2(0.0, 1.0),
	exclude_variant_ids: Array = [],
	ground_sampler: Callable = Callable()
) -> Dictionary:
	var norm_tier: String = LayoutTemplateLibrary.normalize_scale_tier(scale_tier)
	if norm_tier.is_empty():
		norm_tier = "village"
	var norm_biome: String = LayoutTemplateLibrary.normalize_region_biome(biome)
	var eff_culture: String = culture.strip_edges()
	if eff_culture.is_empty():
		eff_culture = LayoutTemplateLibrary.infer_culture_for_biome(norm_biome)
	var variant: Dictionary = LayoutTemplateLibrary.select_settlement_variant(
		norm_tier,
		norm_biome,
		eff_culture,
		seed_value,
		exclude_variant_ids
	)
	if variant.is_empty():
		return {"ok": false, "error": "no_settlement_variant", "lots": []}

	var template_id: String = str(variant.get("template_id", ""))
	var target_dir: Vector2 = approach_dir_xz if (approach_dir_xz.is_finite() and approach_dir_xz.length_squared() >= 1e-4) else Vector2(0.0, 1.0)
	var aligned_yaw: float = LayoutTemplateLibrary.compute_gate_aligned_yaw(variant, target_dir)
	var inst: Dictionary = LayoutTemplateLibrary.instantiate_layout_spec(
		template_id,
		Vector3(center.x, 0.0, center.y),
		aligned_yaw,
		ground_sampler,
		true
	)

	var tier_cap_h: float = LayoutTemplateLibrary.get_scale_tier_max_height(norm_tier)
	var max_h: float = minf(float(inst.get("max_height_m", tier_cap_h)), tier_cap_h)
	var tier_sn: StringName = _settlement_tier_from_str(norm_tier)
	var scale_spec: Dictionary = settlement_scale_spec(tier_sn, biome)
	var lots: Array[Dictionary] = []
	var building_count: int = 0
	var wing_idx: int = 0
	var max_observed_h: float = 0.0

	for pl_v: Variant in (inst.get("placements", []) as Array):
		if not (pl_v is Dictionary):
			continue
		var pl: Dictionary = pl_v as Dictionary
		var aid: String = str(pl.get("asset_id", "")).strip_edges()
		if aid.is_empty():
			continue
		var slot_role: String = str(pl.get("slot_role", "")).strip_edges().to_lower()
		var stream_role: String = _layout_slot_role_to_stream_role(slot_role, aid, wing_idx)
		if slot_role == "wing":
			wing_idx += 1
		var is_bld_slot: bool = slot_role in ["anchor", "wing", "market_stall"]
		# Enforce strict no-watchtower & scale-cap guarantee on tiny hamlets / outposts
		if norm_tier in ["solo_outpost_shrine", "hamlet"] and (aid.contains("watchtower") or aid.contains("citadel") or aid.contains("spire")):
			aid = resolve_scale_matched_building(aid, stream_role, &"hamlet", biome)
		var bounds_v: Vector3 = pl.get("bounds_m", Vector3.ZERO) as Vector3
		var scale_f: float = maxf(0.1, float(pl.get("scale", 1.0)))
		var eff_h: float = (bounds_v.y if bounds_v.y > 0.0 else asset_height_m(aid)) * scale_f
		if eff_h > max_h + 0.001 and is_bld_slot:
			aid = resolve_scale_matched_building(aid, stream_role, tier_sn, biome)
			eff_h = asset_height_m(aid) * scale_f
		max_observed_h = maxf(max_observed_h, eff_h)

		var wp: Vector3 = pl.get("world_pos", Vector3(center.x, 0.0, center.y)) as Vector3
		var wyaw: float = float(pl.get("yaw_rad", aligned_yaw))
		var lot := _lot(aid, wp.x, wp.z, wyaw, stream_role)
		lot["scale"] = scale_f
		lot["slot_id"] = str(pl.get("slot_id", ""))
		lot["slot_role"] = slot_role
		lot["template_id"] = template_id
		lot["layout_variant_id"] = template_id
		lot["scale_tier"] = norm_tier
		lot["max_height_m"] = max_h
		lot["story_band"] = str(pl.get("story_band", ""))
		lot["expected_y"] = wp.y
		lot["local_y_offset_m"] = float(pl.get("local_y_offset_m", 0.0))
		if is_bld_slot or slot_role == "gatehouse":
			lot["needs_adaptive_plinth"] = true
			lot["needs_ground_fusion"] = true
		if stream_role == "market_well_shell":
			lot["dry_shell_only"] = true
		if is_bld_slot:
			building_count += 1
		lots.append(lot)

	return {
		"ok": bool(inst.get("ok", false)) and not lots.is_empty(),
		"template_id": template_id,
		"layout_variant_id": template_id,
		"scale_tier": norm_tier,
		"primary_biome": str(inst.get("primary_biome", norm_biome)),
		"faction_culture": str(inst.get("faction_culture", eff_culture)),
		"layout_archetype": str(inst.get("layout_archetype", "")),
		"scale_spec": scale_spec,
		"max_height_m": max_h,
		"max_observed_height_m": max_observed_h,
		"max_stories": int(inst.get("max_stories", 2)),
		"center": center,
		"yaw_rad": aligned_yaw,
		"enclosure_kind": str(inst.get("enclosure_kind", "")),
		"enclosure_world_xz": inst.get("enclosure_world_xz", []),
		"gate_opening_world_xz": inst.get("gate_opening_world_xz", null),
		"gate_outward_dir_world_xz": inst.get("gate_outward_dir_world_xz", target_dir.normalized()),
		"gate_width_m": float(inst.get("gate_width_m", 4.8)),
		"building_count": building_count,
		"slot_count": lots.size(),
		"lots": lots,
		"placements": inst.get("placements", []),
		"missing_asset_ids": inst.get("missing_asset_ids", []),
		"height_violations": int(inst.get("height_violations", 0)),
		"story_violations": int(inst.get("story_violations", 0)),
	}


## Deterministically selects one of the 9 hostile monster lair factions suited to `biome`.
static func select_lair_faction_for_biome(biome: String, seed_val: int) -> String:
	var key: String = biome.strip_edges().to_lower()
	var prefs: Array = LAIR_BIOME_FACTION_PREFS.get(key, []) as Array
	if prefs.is_empty():
		var norm_b: String = LayoutTemplateLibrary.normalize_region_biome(key)
		for cand_b: String in LAIR_BIOME_FACTION_PREFS.keys():
			if LayoutTemplateLibrary.normalize_region_biome(cand_b) == norm_b:
				prefs = LAIR_BIOME_FACTION_PREFS[cand_b] as Array
				break
	if prefs.is_empty():
		prefs = LayoutTemplateLibrary.list_all_lair_factions()
	if prefs.is_empty():
		return "goblin_warren_camp"
	return str(prefs[posmod(abs(seed_val), prefs.size())])


## Live 9-Faction Monster Lair layout planner driven directly by
## `SeedLayoutTemplateLibrary` (`27` variants across all `9` hostile factions).
## Emits grounded 3D structures, totems, barricades, perimeter arcs,
## `patrol_anchors_world`, `loot_and_clue_sockets_world`, and `terrain_slope_limits`.
static func build_lair_layout_plan(
	faction_id: String,
	biome: String,
	center: Vector2,
	seed_value: int,
	yaw_rad: float = 0.0,
	exclude_variant_ids: Array = [],
	ground_sampler: Callable = Callable()
) -> Dictionary:
	var norm_fac: String = faction_id.strip_edges().to_lower()
	if norm_fac.is_empty():
		norm_fac = select_lair_faction_for_biome(biome, seed_value)
	var lair_variant: Dictionary = LayoutTemplateLibrary.select_lair_variant(
		norm_fac,
		biome,
		seed_value,
		exclude_variant_ids
	)
	if lair_variant.is_empty():
		return {"ok": false, "error": "no_lair_variant", "lots": []}

	var lair_variant_id: String = str(lair_variant.get("template_id", ""))
	var variant_inst: Dictionary = LayoutTemplateLibrary.instantiate_layout_spec(
		lair_variant_id,
		Vector3(center.x, 0.0, center.y),
		yaw_rad,
		ground_sampler,
		true
	)
	var slope_lim: Dictionary = variant_inst.get("terrain_slope_limits", {}) as Dictionary
	var max_slope_deg: float = maxf(float(slope_lim.get("max_deg", 18.0)), 8.0)
	var max_h: float = float(variant_inst.get("max_height_m", 9.5))

	var lots: Array[Dictionary] = []
	var has_hearth_ref: Dictionary = {"assigned": false}
	var placed_socket_keys: Dictionary = {}
	for pl_v: Variant in (variant_inst.get("placements", []) as Array):
		if not (pl_v is Dictionary):
			continue
		var pl: Dictionary = pl_v as Dictionary
		var aid: String = str(pl.get("asset_id", "")).strip_edges()
		if aid.is_empty():
			continue
		var srole: String = str(pl.get("slot_role", "")).strip_edges().to_lower()
		var stream_role: String = _layout_lair_slot_role_to_stream_role(srole, aid, has_hearth_ref)
		var wp: Vector3 = pl.get("world_pos", Vector3(center.x, 0.0, center.y)) as Vector3
		var wyaw: float = float(pl.get("yaw_rad", yaw_rad))
		var scale_f: float = maxf(0.1, float(pl.get("scale", 1.0)))
		var lot := _lot(aid, wp.x, wp.z, wyaw, stream_role)
		lot["asset_id"] = aid
		lot["scale"] = scale_f
		lot["slot_id"] = str(pl.get("slot_id", ""))
		lot["slot_role"] = srole
		lot["template_id"] = lair_variant_id
		lot["lair_variant_id"] = lair_variant_id
		lot["lair_faction_id"] = str(variant_inst.get("faction_id", norm_fac))
		lot["max_slope"] = minf(maxf(max_slope_deg, 15.0), 28.0)
		lot["max_height_m"] = max_h
		lot["expected_y"] = wp.y
		lot["local_y_offset_m"] = float(pl.get("local_y_offset_m", 0.0))
		var b_v: Vector3 = pl.get("bounds_m", Vector3.ZERO) as Vector3
		lot["bounds_m"] = b_v
		if srole == "central_den" and maxf(b_v.x, b_v.z) >= 3.0:
			lot["needs_ground_fusion"] = true
		if srole in ["loot_chest", "clue_socket"]:
			placed_socket_keys["%s|%.1f|%.1f" % [aid, wp.x, wp.z]] = true
		lots.append(lot)

	# Ensure every loot_and_clue_socket is physically represented in lots (without duplicating slots already at the same spot)
	var sockets_world: Array = variant_inst.get("loot_and_clue_sockets_world", []) as Array
	for sock_v: Variant in sockets_world:
		if not (sock_v is Dictionary):
			continue
		var sd: Dictionary = sock_v as Dictionary
		var said: String = str(sd.get("asset_id", "")).strip_edges()
		if said.is_empty():
			continue
		var swp: Vector3 = sd.get("world_pos", Vector3(center.x, 0.0, center.y)) as Vector3
		var dup_found: bool = false
		for prev: Dictionary in lots:
			if str(prev.get("entry", "")) == said and (prev.get("point", Vector2.ZERO) as Vector2).distance_to(Vector2(swp.x, swp.z)) < 1.2:
				dup_found = true
				break
		if dup_found:
			continue
		var skind: String = str(sd.get("kind", "loot")).strip_edges().to_lower()
		var is_loot_sock: bool = (skind == "loot" or skind == "loot_chest")
		var slot_d := _lot(said, swp.x, swp.z, yaw_rad, "lair_loot" if is_loot_sock else "lair_clue")
		slot_d["asset_id"] = said
		slot_d["scale"] = 1.0
		slot_d["slot_id"] = str(sd.get("socket_id", ""))
		slot_d["slot_role"] = "loot_chest" if is_loot_sock else "clue_socket"
		slot_d["template_id"] = lair_variant_id
		slot_d["lair_variant_id"] = lair_variant_id
		slot_d["lair_faction_id"] = str(variant_inst.get("faction_id", norm_fac))
		slot_d["max_slope"] = minf(maxf(max_slope_deg, 15.0), 28.0)
		slot_d["expected_y"] = swp.y
		lots.append(slot_d)

	# Build perimeter ring polygon from zones.perimeter_arcs or radius envelope
	var enc_bounds: Array = []
	var ring_r: float = 16.0
	var zones_d: Dictionary = variant_inst.get("zones", {}) as Dictionary
	var arcs_v: Variant = zones_d.get("perimeter_arcs", [])
	if arcs_v is Array:
		for arc_v: Variant in (arcs_v as Array):
			if arc_v is Dictionary:
				ring_r = maxf(ring_r, float((arc_v as Dictionary).get("radius_m", 16.0)))
	for ri: int in range(8):
		var ang: float = yaw_rad + deg_to_rad(22.5 + float(ri) * 45.0)
		enc_bounds.append([snappedf(center.x + cos(ang) * ring_r, 0.01), snappedf(center.y + sin(ang) * ring_r, 0.01)])

	var resolved_faction: String = str(variant_inst.get("faction_id", norm_fac))
	var perimeter_style: String = "spiked_palisade"
	match resolved_faction:
		"undead_crypt_barrow", "ancient_ruin_outpost":
			perimeter_style = "ruin_stone"
		"wild_beast_den", "spider_webbed_hollow", "spider_hollow_cocoon":
			perimeter_style = "crag_bramble"
		"orc_warband_fort", "lizardfolk_marsh_camp":
			perimeter_style = "bonespike_palisade"
		_:
			perimeter_style = "spiked_palisade"
	var entrance_dir_xz: Vector2 = Vector2(sin(yaw_rad), cos(yaw_rad)).normalized()
	var clearing_radius_m: float = clampf(ring_r + 2.5, 16.0, 26.0)

	var mob_prof: Dictionary = get_hostile_mob_profile(resolved_faction)
	var mob_allow_v7: bool = bool(mob_prof.get("allow_v7_human_rig", false)) and resolved_faction == "bandit_hideout"
	var mob_rig_domain: String = str(mob_prof.get("rig_domain", "creature_bespoke")) if mob_allow_v7 else "creature_bespoke"
	var mob_squad_roles: Array = (mob_prof.get("squad_roles", []) as Array).duplicate(true) if mob_prof.get("squad_roles", null) is Array else []
	return {
		"ok": bool(variant_inst.get("ok", false)) and not lots.is_empty(),
		"template_id": lair_variant_id,
		"lair_variant_id": lair_variant_id,
		"lair_faction_id": resolved_faction,
		"hostile_mob_profile_id": str(mob_prof.get("faction_id", resolved_faction)),
		"rig_domain": mob_rig_domain,
		"allow_v7_human_rig": mob_allow_v7,
		"hostile_squad_roles": mob_squad_roles,
		"camp_behavior_profile": str(mob_prof.get("camp_behavior_profile", "")),
		"alarm_horn_enabled": bool(mob_prof.get("alarm_horn_enabled", true)),
		"night_activity_bias": str(mob_prof.get("night_activity_bias", "diurnal")),
		"lair_layout_archetype": str(variant_inst.get("layout_archetype", "")),
		"scale_spec": settlement_scale_spec(&"camp_lair", biome),
		"center": center,
		"yaw_rad": yaw_rad,
		"radius_m": ring_r + 6.0,
		"enclosure_radius_m": ring_r,
		"camp_clearing_radius_m": clearing_radius_m,
		"perimeter_style": perimeter_style,
		"entrance_dir_xz": entrance_dir_xz,
		"enclosure_bounds": enc_bounds,
		"zones": zones_d,
		"terrain_slope_limits": slope_lim,
		"max_height_m": max_h,
		"lots": lots,
		"placements": variant_inst.get("placements", []),
		"patrol_anchors_world": variant_inst.get("patrol_anchors_world", []),
		"loot_and_clue_sockets_world": sockets_world,
		"missing_asset_ids": variant_inst.get("missing_asset_ids", []),
		"height_violations": int(variant_inst.get("height_violations", 0)),
		"variant_instance": variant_inst,
	}


## Spec-First procedural Monster / Bandit `CampLair` ring generator driven by
## `monster_lair_camp_template` from `urban_block_templates.v1.json` and enriched
## with multi-faction variant placements, patrol anchors, and loot/clue sockets
## from `SeedLayoutTemplateLibrary` (`monster_lair_templates.v1.json`).
static func camp_lair_plan(
	center: Vector2,
	radius_m: float,
	biome: String,
	seed_value: int,
	approach_yaw: float = 0.0,
	faction_id: String = "",
	exclude_ids: Array = [],
	ground_sampler: Callable = Callable()
) -> Dictionary:
	var stamped: Dictionary = stamp_rural_block_template(
		"monster_lair_camp_template",
		center,
		approach_yaw,
		biome,
		&"camp_lair",
		seed_value
	)
	var eff_r: float = clampf(radius_m, 22.0, 48.0)
	var ring_r: float = clampf(eff_r * 0.52, 14.0, 20.0)
	var gate_pos: Vector2 = center + Vector2(sin(approach_yaw), cos(approach_yaw)) * ring_r
	var lair_plan: Dictionary = build_lair_layout_plan(
		faction_id,
		biome,
		center,
		seed_value,
		approach_yaw,
		exclude_ids,
		ground_sampler
	)
	var variant_lots: Array = lair_plan.get("lots", []) as Array
	var active_lots: Array = variant_lots if not faction_id.strip_edges().is_empty() and not variant_lots.is_empty() else (stamped.get("lots", []) as Array)
	return {
		"template_id": str(lair_plan.get("lair_variant_id", "monster_lair_camp_template")) if not faction_id.strip_edges().is_empty() else "monster_lair_camp_template",
		"lair_variant_id": str(lair_plan.get("lair_variant_id", "")),
		"lair_faction_id": str(lair_plan.get("lair_faction_id", faction_id)),
		"hostile_mob_profile_id": str(lair_plan.get("hostile_mob_profile_id", faction_id)),
		"rig_domain": str(lair_plan.get("rig_domain", "creature_bespoke")),
		"allow_v7_human_rig": bool(lair_plan.get("allow_v7_human_rig", false)),
		"hostile_squad_roles": (lair_plan.get("hostile_squad_roles", []) as Array).duplicate(true),
		"camp_behavior_profile": str(lair_plan.get("camp_behavior_profile", "")),
		"alarm_horn_enabled": bool(lair_plan.get("alarm_horn_enabled", true)),
		"night_activity_bias": str(lair_plan.get("night_activity_bias", "diurnal")),
		"lair_layout_archetype": str(lair_plan.get("lair_layout_archetype", "")),
		"scale_spec": stamped.get("scale_spec", settlement_scale_spec(&"camp_lair", biome)),
		"center": center,
		"radius_m": eff_r,
		"enclosure_radius_m": ring_r,
		"camp_clearing_radius_m": float(lair_plan.get("camp_clearing_radius_m", ring_r + 2.5)),
		"perimeter_style": str(lair_plan.get("perimeter_style", "spiked_palisade")),
		"entrance_dir_xz": lair_plan.get("entrance_dir_xz", Vector2(sin(approach_yaw), cos(approach_yaw)).normalized()),
		"enclosure_bounds": stamped.get("enclosure_bounds", lair_plan.get("enclosure_bounds", [])),
		"gate_position": gate_pos,
		"lots": active_lots,
		"variant_lots": variant_lots,
		"zones": lair_plan.get("zones", {}),
		"terrain_slope_limits": lair_plan.get("terrain_slope_limits", {}),
		"placements": lair_plan.get("placements", []),
		"patrol_anchors_world": lair_plan.get("patrol_anchors_world", []),
		"loot_and_clue_sockets_world": lair_plan.get("loot_and_clue_sockets_world", []),
		"variant_instance": lair_plan.get("variant_instance", {}),
	}


## BotW-grade roadside exploration landmark composer for open countryside postroads
## and wilderness footpaths. Returns 2-3 cohesive storytelling props with verified
## catalog asset IDs, natural biome flavor, and guaranteed non-overlapping offsets.
static func plan_roadside_exploration_landmark(
	anchor: Vector2,
	tangent: Vector2,
	side_n: Vector2,
	side_sgn: float,
	half_road_w: float,
	biome: String,
	seed_mix: int
) -> Dictionary:
	var arch_idx: int = posmod(abs(seed_mix), ROADSIDE_EXPLORATION_LANDMARK_ARCHETYPES.size())
	var archetype: String = ROADSIDE_EXPLORATION_LANDMARK_ARCHETYPES[arch_idx]
	var bio: String = biome.strip_edges().to_lower()
	var tan_n: Vector2 = tangent.normalized() if tangent.length_squared() >= 1e-4 else Vector2.RIGHT
	var out_n: Vector2 = side_n.normalized() * side_sgn if side_n.length_squared() >= 1e-4 else Vector2(0.0, side_sgn)
	var base_yaw: float = -tan_n.angle()
	var road_edge: float = maxf(half_road_w, 3.0)
	var base_lat: float = road_edge + 4.0

	var items: Array[Dictionary] = []
	match archetype:
		"wayshrine_alcove":
			var shrine_id: String = "c10_rdw_roadside_blessing_shrine"
			match bio:
				"whispering_forest":
					shrine_id = "c10_run_forester_antler_shrine"
				"terracotta_canyon", "basalt_gorge":
					shrine_id = "c10_run_roadside_earth_shrine"
				"coastal_bay":
					shrine_id = "c10_run_pearl_diver_shell_shrine"
				"marsh_fen":
					shrine_id = "c10_run_red_ribbon_wishing_stone"
				"highland_steppe", "alpine_snowpeak":
					shrine_id = "c5_bio_roadside_moss_cairn_wayshrine"
			items.append({"entry": shrine_id, "role": "verge_shrine", "along": 0.0, "lat": base_lat + 1.0, "yaw": base_yaw + PI * 0.5})
			items.append({"entry": "c10_rdw_night_guide_stone_lantern", "role": "road_lantern", "along": 2.4, "lat": base_lat + 0.2, "yaw": base_yaw})
			items.append({"entry": "c10_rdw_shaded_traveler_bench", "role": "verge_shrine", "along": -2.8, "lat": base_lat + 1.1, "yaw": base_yaw + PI * 0.5})
		"mossy_milestone_crossroads":
			var mile_id: String = "c8_chr_salt_road_milestone" if bio in ["coastal_bay", "terracotta_canyon"] else "c10_rdw_carved_granite_milestone"
			var sign_id: String = "c9_clu_arrow_riddled_signpost" if bio in ["highland_steppe", "basalt_gorge"] else "c10_rdw_fourway_wood_signpost"
			items.append({"entry": mile_id, "role": "verge_milepost", "along": 0.0, "lat": base_lat + 0.2, "yaw": base_yaw})
			items.append({"entry": sign_id, "role": "marker", "along": 2.6, "lat": base_lat + 0.6, "yaw": base_yaw + 0.35})
			items.append({"entry": "c10_run_stone_hand_brazier", "role": "road_lantern", "along": -2.3, "lat": base_lat + 0.4, "yaw": base_yaw})
		"overturned_supply_cart":
			var cart_id: String = "c9_clu_overturned_gilded_coach" if ((seed_mix >> 3) & 3) == 0 else (
				"c11_trp_expedition_two_wheel_cart" if bio in ["terracotta_canyon", "basalt_gorge", "alpine_snowpeak"] else "mc_wild_hay_wain_roadside_cart"
			)
			items.append({"entry": cart_id, "role": "verge_camp", "along": 0.0, "lat": base_lat + 1.5, "yaw": base_yaw + 0.55})
			items.append({"entry": "c10_urb_roped_cargo_crate_pile", "role": "verge_camp", "along": 3.4, "lat": base_lat + 0.9, "yaw": base_yaw - 0.3})
			items.append({"entry": "c10_urb_burlap_grain_pallet", "role": "verge_camp", "along": -3.1, "lat": base_lat + 1.2, "yaw": base_yaw + 0.25})
		"hunter_campfire_pulloff":
			var hearth_id: String = "c10_rdw_mountain_windbreak_hearth" if bio in ["alpine_snowpeak", "terracotta_canyon", "highland_steppe"] else "mc_wild_campfire_log_ring_kit"
			var shelter_id: String = "c8_lnd_woodland_hunter_lean_to" if bio in ["whispering_forest", "wildflower_meadow"] else "mc_wild_explorer_canvas_tent"
			items.append({"entry": hearth_id, "role": "verge_camp", "along": 0.0, "lat": base_lat + 1.0, "yaw": base_yaw})
			items.append({"entry": shelter_id, "role": "verge_camp", "along": -4.6, "lat": base_lat + 1.8, "yaw": base_yaw + PI * 0.4})
			items.append({"entry": "c10_frm_split_firewood_stack", "role": "verge_camp", "along": 3.4, "lat": base_lat + 0.8, "yaw": base_yaw + 0.2})
		"ruined_roadside_arch":
			var arch_id: String = "mc_wild_ruined_archway_frame" if bio in ["wildflower_meadow", "whispering_forest", "highland_steppe"] else (
				"c10_run_half_sunken_stone_gate" if bio == "marsh_fen" else "c10_rdw_broken_ancient_parapet"
			)
			items.append({"entry": arch_id, "role": "verge_shrine", "along": 0.0, "lat": base_lat + 1.6, "yaw": base_yaw + 0.15})
			items.append({"entry": "mc_wild_granite_boulder_cluster_mossy", "role": "verge_shrine", "along": 4.2, "lat": base_lat + 1.4, "yaw": base_yaw + 0.7})
			items.append({"entry": "c10_rdw_night_guide_stone_lantern", "role": "road_lantern", "along": -3.6, "lat": base_lat + 0.5, "yaw": base_yaw})
		_:
			var cairn_id: String = "c8_lnd_snowridge_wayfinder_cairn" if bio == "alpine_snowpeak" else "c10_run_traveler_prayer_cairn"
			var stele_id: String = "c6_homeland_elf_moss_waystone" if bio == "whispering_forest" else (
				"c8_chr_solar_almanac_stele" if bio in ["terracotta_canyon", "basalt_gorge"] else "c10_run_crossroad_windward_stele"
			)
			items.append({"entry": cairn_id, "role": "verge_milepost", "along": 0.0, "lat": base_lat + 0.6, "yaw": base_yaw})
			items.append({"entry": stele_id, "role": "verge_shrine", "along": 2.9, "lat": base_lat + 1.2, "yaw": base_yaw + PI * 0.5})
			items.append({"entry": "c10_rdw_shaded_traveler_bench", "role": "verge_shrine", "along": -3.0, "lat": base_lat + 1.0, "yaw": base_yaw + PI * 0.5})

	var resolved: Array[Dictionary] = []
	for it: Dictionary in items:
		var pt: Vector2 = anchor + tan_n * float(it["along"]) + out_n * float(it["lat"])
		resolved.append({
			"entry": str(it["entry"]),
			"role": str(it["role"]),
			"point": pt,
			"yaw": float(it["yaw"]),
			"landmark_archetype": archetype,
		})
	return {
		"archetype": archetype,
		"biome": bio,
		"items": resolved,
		"turnout": {
			"anchor": anchor,
			"tangent": tan_n,
			"out_n": out_n,
			"half_road_w": road_edge,
			"pad_center": anchor + out_n * (road_edge + 4.4),
			"pad_half_along": 5.4,
			"pad_depth": 6.4,
			"biome": bio,
			"archetype": archetype,
		},
	}


static func load_secondary_towns_config() -> Dictionary:
	if _secondary_towns_loaded:
		return _secondary_towns_cache.duplicate(true)
	_secondary_towns_loaded = true
	_secondary_towns_cache = {}
	if not FileAccess.file_exists(SECONDARY_TOWNS_CONFIG_PATH):
		return {}
	var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(SECONDARY_TOWNS_CONFIG_PATH))
	if raw is Dictionary:
		var towns_v: Variant = (raw as Dictionary).get("towns", {})
		if towns_v is Dictionary:
			_secondary_towns_cache = (towns_v as Dictionary).duplicate(true)
	return _secondary_towns_cache.duplicate(true)


static func get_secondary_town_config(site_id: String) -> Dictionary:
	var cfg_map: Dictionary = load_secondary_towns_config()
	if cfg_map.has(site_id) and cfg_map[site_id] is Dictionary:
		return (cfg_map[site_id] as Dictionary).duplicate(true)
	return {}


static func settlement_road_half_width(center: Vector2, roads: Array) -> float:
	var best_d := INF
	var best_hw := 4.5
	for section: Dictionary in roads:
		var cp: Vector2 = Geometry2D.get_closest_point_to_segment(center, section.a, section.b)
		var d: float = center.distance_to(cp)
		if d < best_d:
			best_d = d
			best_hw = clampf((section.side_a.length() + section.side_b.length()) * 0.5, 3.5, 5.4)
	return best_hw


static func resolve_town_topology(site: Dictionary, town_cfg: Dictionary) -> String:
	var biome: String = str(site.get("biome_id", town_cfg.get("biome", "wildflower_meadow")))
	var culture: String = str(town_cfg.get("cultureId", ""))
	var hint: String = "%s %s" % [str(town_cfg.get("fenceStyle", "")), str(town_cfg.get("agriculturalStyle", ""))]
	return LayoutTemplateLibrary.town_topology_for_biome_culture(biome, culture, hint)


static func plaza_shape_for_topology(topology: String) -> String:
	match topology:
		"alpine_bastion_crossroads":
			return "octagonal_bastion_terrace"
		"wetland_boardwalk_spine":
			return "linear_boardwalk_deck"
		"canyon_caravanserai_court":
			return "rectilinear_caravanserai_court"
		"volcanic_foundry_yard":
			return "hexagonal_slag_terrace"
		_:
			return "organic_crossroads_green"


static func settlement_market_square(site: Dictionary, roads: Array) -> Dictionary:
	var site_id := str(site.get("id", ""))
	var town_cfg: Dictionary = get_secondary_town_config(site_id)
	var is_pilot: bool = bool(town_cfg.get("pilotPreserveLegacyLots", false))
	if str(site.get("kind", "")) != "town" or town_cfg.is_empty():
		return {"enabled": false, "center": Vector2.INF, "radius_m": 0.0}
	if is_pilot and not bool(town_cfg.get("enableMarketSquareApron", false)):
		return {"enabled": false, "center": Vector2.INF, "radius_m": 0.0}
	var ms: Dictionary = town_cfg.get("marketSquare", {}) as Dictionary
	if ms.is_empty():
		return {"enabled": false, "center": Vector2.INF, "radius_m": 0.0}
	var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
	var axis := settlement_axis(center, roads)
	var road_hw := settlement_road_half_width(center, roads)
	var topology: String = "temperate_crossroad_green" if is_pilot else resolve_town_topology(site, town_cfg)
	var plaza_shape: String = "organic_crossroads_green" if is_pilot else plaza_shape_for_topology(topology)
	var local_center := Vector2(0.0, -(14.5 if is_pilot else (road_hw + 14.8)))
	if not is_pilot:
		match topology:
			"alpine_bastion_crossroads":
				local_center = Vector2(0.0, -(road_hw + 14.4))
			"wetland_boardwalk_spine":
				local_center = Vector2(0.0, -(road_hw + 12.6))
			"canyon_caravanserai_court":
				local_center = Vector2(0.0, -(road_hw + 15.0))
			"volcanic_foundry_yard":
				local_center = Vector2(-2.2, -(road_hw + 14.8))
			_:
				local_center = Vector2(2.0, -(road_hw + 14.2))
	var world_center := center + local_center.rotated(axis.angle())
	var cobble_r := clampf(float(ms.get("cobbleRadiusM", 13.0 if is_pilot else 14.5)), 12.0, 16.0)
	return {
		"enabled": true,
		"center": world_center,
		"local_center": local_center,
		"radius_m": cobble_r,
		"axis": axis,
		"yaw": -axis.angle(),
		"town_topology": topology,
		"plaza_shape": plaza_shape,
		"well_asset_id": str(ms.get("wellAssetId", "c8_str_stepped_stone_well")),
		"dry_shell_only": bool(ms.get("dryShellOnly", true)),
		"stall_asset_ids": ms.get("stallAssetIds", []),
		"bench_asset_ids": ms.get("benchAssetIds", []),
		"lamp_asset_ids": ms.get("lampAssetIds", []),
		"notice_board_asset_id": str(ms.get("noticeBoardAssetId", "c10_rdw_fourway_wood_signpost")),
	}


## Keep the surveyed main street, lot boundaries and civic identity fixed.
## The world seed is confined to cultivation, ecology and wilderness encounters.
static func settlement_plan(site: Dictionary, roads: Array, seed_value: int, baked_ecology: bool = false,
		companions: Dictionary = {}, exclude_variant_ids: Array = []) -> Dictionary:
	var center := Vector2(site.x, site.z)
	var axis := settlement_axis(center, roads)
	var town := str(site.kind) == "town"
	var site_id := str(site.get("id", ""))
	var biome := str(site.biome_id)
	var orchard := biome in ["wildflower_meadow", "whispering_forest", "marsh_fen"]
	var town_cfg: Dictionary = get_secondary_town_config(site_id) if town else {}
	var yard_clutter: Array = town_cfg.get("yardClutterAssetIds", []) as Array
	var agri_props: Array = town_cfg.get("agriculturalProps", []) as Array

	# Upgrade all 8 secondary regional towns from secondary_towns_v1.json into
	# biome+culture-diverse towns driven by SeedLayoutTemplateLibrary anti-clone
	# variants + 5-Ring organic craft while preserving town_caravan_crossing's
	# exact 9-building legacy contract in the pilot branch below.
	if town and not town_cfg.is_empty() and not bool(town_cfg.get("pilotPreserveLegacyLots", false)):
		var roster: Array = town_cfg.get("buildingRoster", []) as Array
		var town_culture_raw: String = str(town_cfg.get("cultureId", ""))
		var town_tier_str: String = str(town_cfg.get("scaleTier",
			"fortified_town" if site_id in ["town_observatory", "town_white_horn", "town_silver_claim", "town_copper_springs"] else "market_town"
		))
		var town_tier_sn: StringName = &"fortified_town" if town_tier_str == "fortified_town" else &"market_town"
		var selected_variant: Dictionary = LayoutTemplateLibrary.select_settlement_variant(
			town_tier_str,
			biome,
			town_culture_raw,
			seed_value ^ abs(site_id.hash()),
			exclude_variant_ids
		)
		var variant_id: String = str(selected_variant.get("template_id", ""))
		var variant_arch: String = str(selected_variant.get("layout_archetype", ""))
		var variant_buildings: Array[String] = []
		var variant_courtyard_props: Array[String] = []
		for vslot_v: Variant in (selected_variant.get("slots", []) as Array):
			if not (vslot_v is Dictionary):
				continue
			var vslot: Dictionary = vslot_v as Dictionary
			var vaid: String = str(vslot.get("asset_id", "")).strip_edges()
			if vaid.is_empty():
				continue
			var vsrole: String = str(vslot.get("slot_role", "")).strip_edges().to_lower()
			if vsrole in ["anchor", "wing", "market_stall"]:
				variant_buildings.append(vaid)
			elif vsrole == "courtyard_focal":
				variant_courtyard_props.append(vaid)

		var ms_spec: Dictionary = settlement_market_square(site, roads)
		var sq_local: Vector2 = ms_spec.get("local_center", Vector2(0.0, -19.3)) as Vector2
		var cobble_r: float = float(ms_spec.get("radius_m", 14.5))
		var sq_world: Vector2 = ms_spec.get("center", center + sq_local.rotated(axis.angle())) as Vector2
		var town_topology: String = str(ms_spec.get("town_topology", resolve_town_topology(site, town_cfg)))
		var plaza_shape: String = str(ms_spec.get("plaza_shape", plaza_shape_for_topology(town_topology)))
		var tpl_tag: String = variant_id if not variant_id.is_empty() else town_topology

		var lots: Array[Dictionary] = []
		# Ring 1: Five genuinely distinct biome-authentic architectural town topologies
		# (ZERO repeated circular ring copy-paste across alpine, wetland, canyon, volcanic & temperate towns!).
		var building_slots: Array[Dictionary] = []
		var farmhouse_local := Vector2(1.0, 41.0)
		match town_topology:
			"alpine_bastion_crossroads":
				# Fortified stone/timber chevron bastion keep + terraced crossroads compound
				building_slots = [
					{"pos": Vector2(0.0, -37.8), "yaw": 0.0, "role": "civic", "template_id": tpl_tag},
					{"pos": Vector2(-17.4, -32.2), "yaw": -0.40, "role": "watch", "template_id": tpl_tag},
					{"pos": Vector2(17.4, -32.2), "yaw": 0.40, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(-21.2, -15.6), "yaw": -PI * 0.5, "role": "market", "template_id": tpl_tag},
					{"pos": Vector2(21.2, -15.6), "yaw": PI * 0.5, "role": "trade", "template_id": tpl_tag},
					{"pos": Vector2(-24.8, 14.8), "yaw": PI, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(-11.8, 14.8), "yaw": PI, "role": "trade", "template_id": tpl_tag},
					{"pos": Vector2(11.8, 14.8), "yaw": PI, "role": "stable", "template_id": tpl_tag},
					{"pos": Vector2(24.8, 14.8), "yaw": PI, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(0.0, 27.6), "yaw": PI, "role": "housing", "template_id": tpl_tag},
				]
				farmhouse_local = Vector2(16.0, 39.5)
			"wetland_boardwalk_spine":
				# Asymmetric waterside stilt-village clusters straddling NW/NE/SE marsh water pools & timber boardwalks
				building_slots = [
					{"pos": Vector2(0.0, -34.2), "yaw": 0.0, "role": "civic", "template_id": tpl_tag},
					{"pos": Vector2(-12.2, -35.8), "yaw": 0.24, "role": "market", "template_id": tpl_tag},
					{"pos": Vector2(12.2, -35.8), "yaw": -0.24, "role": "trade", "template_id": tpl_tag},
					{"pos": Vector2(-27.2, -10.4), "yaw": -PI * 0.5, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(27.2, -10.4), "yaw": PI * 0.5, "role": "trade", "template_id": tpl_tag},
					{"pos": Vector2(-26.0, 14.6), "yaw": PI, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(-14.0, 14.6), "yaw": PI, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(-1.8, 14.6), "yaw": PI, "role": "stable", "template_id": tpl_tag},
					{"pos": Vector2(10.6, 14.6), "yaw": PI, "role": "watch", "template_id": tpl_tag},
					{"pos": Vector2(-18.8, 29.2), "yaw": 0.0, "role": "housing", "template_id": tpl_tag},
				]
				farmhouse_local = Vector2(-3.5, 39.5)
			"canyon_caravanserai_court":
				# Tight rectilinear 3-sided sandstone caravanserai court + shaded caravan bazaar lane
				building_slots = [
					{"pos": Vector2(0.0, -36.0), "yaw": 0.0, "role": "civic", "template_id": tpl_tag},
					{"pos": Vector2(-15.2, -36.0), "yaw": 0.0, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(15.2, -36.0), "yaw": 0.0, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(-19.2, -22.2), "yaw": -PI * 0.5, "role": "market", "template_id": tpl_tag},
					{"pos": Vector2(19.2, -22.2), "yaw": PI * 0.5, "role": "trade", "template_id": tpl_tag},
					{"pos": Vector2(-24.2, 14.0), "yaw": PI, "role": "watch", "template_id": tpl_tag},
					{"pos": Vector2(-12.0, 14.0), "yaw": PI, "role": "trade", "template_id": tpl_tag},
					{"pos": Vector2(12.0, 14.0), "yaw": PI, "role": "stable", "template_id": tpl_tag},
					{"pos": Vector2(24.2, 14.0), "yaw": PI, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(0.0, 26.4), "yaw": PI, "role": "housing", "template_id": tpl_tag},
				]
				farmhouse_local = Vector2(15.2, 39.5)
			"volcanic_foundry_yard":
				# Split-level asymmetric basalt/ironwork forge compound & riveted slag yard
				building_slots = [
					{"pos": Vector2(-3.6, -36.8), "yaw": 0.0, "role": "civic", "template_id": tpl_tag},
					{"pos": Vector2(-18.6, -33.6), "yaw": -0.22, "role": "trade", "template_id": tpl_tag},
					{"pos": Vector2(12.4, -34.6), "yaw": 0.18, "role": "market", "template_id": tpl_tag},
					{"pos": Vector2(-23.2, -18.6), "yaw": -PI * 0.5, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(18.6, -19.6), "yaw": PI * 0.5, "role": "watch", "template_id": tpl_tag},
					{"pos": Vector2(-25.4, 14.6), "yaw": PI, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(-13.0, 15.6), "yaw": PI, "role": "trade", "template_id": tpl_tag},
					{"pos": Vector2(1.4, 14.6), "yaw": PI, "role": "stable", "template_id": tpl_tag},
					{"pos": Vector2(15.4, 15.6), "yaw": PI, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(26.2, 22.8), "yaw": PI + 0.34, "role": "housing", "template_id": tpl_tag},
				]
				farmhouse_local = Vector2(-14.0, 39.5)
			_:
				# Temperate organic staggered crossroads woodland hamlet
				building_slots = [
					{"pos": Vector2(4.4, -36.2), "yaw": -0.12, "role": "civic", "template_id": tpl_tag},
					{"pos": Vector2(-11.6, -34.2), "yaw": 0.18, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(19.4, -32.6), "yaw": -0.22, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(-18.8, -18.2), "yaw": -PI * 0.44, "role": "market", "template_id": tpl_tag},
					{"pos": Vector2(22.4, -16.8), "yaw": PI * 0.42, "role": "trade", "template_id": tpl_tag},
					{"pos": Vector2(-24.2, 15.4), "yaw": PI + 0.14, "role": "watch", "template_id": tpl_tag},
					{"pos": Vector2(-11.2, 13.8), "yaw": PI - 0.08, "role": "trade", "template_id": tpl_tag},
					{"pos": Vector2(2.2, 18.2), "yaw": PI + 0.06, "role": "housing", "template_id": tpl_tag},
					{"pos": Vector2(14.6, 14.2), "yaw": PI - 0.10, "role": "stable", "template_id": tpl_tag},
					{"pos": Vector2(26.4, 17.6), "yaw": PI - 0.18, "role": "housing", "template_id": tpl_tag},
				]
				farmhouse_local = Vector2(-2.0, 40.5)
		var fallback_blds: Array[String] = [
			"c7_town_civic_well_pavilion",
			"c7_town_housing_rowhouse_t2",
			"c7_town_housing_cottage_t1",
			"c7_town_market_stalls_t1",
			"c8_shop_redbrick_hearth_bakery",
			"c7_town_guild_t1",
			"c8_shop_hundred_herb_apothecary",
			"c7_town_housing_cottage_t1",
			"c6_homeland_human_postroad_stable",
			"c7_town_housing_rowhouse_t2",
		]
		var town_scale_spec: Dictionary = settlement_scale_spec(town_tier_sn, biome)
		var town_max_h: float = float(town_scale_spec.get("max_building_height_m", 12.5))
		var arid_or_volcanic: bool = town_topology in ["volcanic_foundry_yard", "canyon_caravanserai_court"]
		var is_canyon_oasis: bool = (town_topology == "canyon_caravanserai_court" or biome == "terracotta_canyon")
		var canyon_warm_by_role: Dictionary = {
			"civic": ["c1_prem_royal_road_coaching_inn_yard", "c4_sk_bld_caravan_camel_wool_exchange"],
			"market": ["c4_sk_prem_feltweaver_saddle_yurt_shop", "c6_homeland_dwarf_ore_market_stall"],
			"trade": ["c6_homeland_dwarf_copperfurnace_smithy", "c8_shop_redbrick_hearth_bakery", "c4_sk_bld_caravan_camel_wool_exchange"],
			"housing": ["c6_homeland_orc_hide_yurt_lodge", "c1_rural_copperanvil_kiln_t_stonehouse", "c1_prem_sunmeadow_walled_courtyard_cottage", "c7_homeb_halfling_thatch_jam_kitchen", "c1_rural_shanty_thatch_lean_to_hovel"],
			"watch": ["c6_guild_caravan_customs_hall", "c1_rural_copperanvil_kiln_t_stonehouse"],
			"stable": ["c1_rural_steppe_birch_felt_relay_corral", "c6_homeland_human_postroad_stable"],
		}
		var cool_northern_roof_tokens: Array[String] = [
			"greystone", "slate", "veinsilver", "stone_vault", "heavy_armor",
			"basalt_dwelling", "renewed_stone_watchtower", "rowhouse_t2", "watchtower_t1",
		]
		for bi: int in range(building_slots.size()):
			var slot: Dictionary = building_slots[bi]
			var slot_role: String = str(slot["role"])
			var raw_entry: String = fallback_blds[bi]
			var roster_pick: String = str(roster[bi % roster.size()]) if not roster.is_empty() else fallback_blds[bi]
			if bi < variant_buildings.size() and bi in [0, 1, 2, 3, 4]:
				var vcand: String = variant_buildings[bi]
				var vh: float = asset_height_m(vcand)
				var forbidden: bool = LayoutTemplateLibrary.is_asset_forbidden_for_culture(vcand, biome, town_culture_raw)
				var wrong_temperate_barn: bool = arid_or_volcanic and (vcand.contains("orchard") or vcand.contains("windmill") or vcand.contains("birch"))
				if not forbidden and not wrong_temperate_barn and vh > 0.0 and vh <= town_max_h:
					raw_entry = vcand
				else:
					raw_entry = roster_pick
			elif bi < roster.size():
				raw_entry = str(roster[bi])
			elif not roster.is_empty():
				raw_entry = roster_pick
			if LayoutTemplateLibrary.is_asset_forbidden_for_culture(raw_entry, biome, town_culture_raw):
				raw_entry = roster_pick
			if is_canyon_oasis:
				var is_cool_northern: bool = false
				var low_e: String = raw_entry.to_lower()
				for tok: String in cool_northern_roof_tokens:
					if low_e.contains(tok):
						is_cool_northern = true
						break
				if is_cool_northern:
					var warm_pool: Array = canyon_warm_by_role.get(slot_role, canyon_warm_by_role["housing"]) as Array
					raw_entry = str(warm_pool[posmod(bi + abs(site_id.hash()), warm_pool.size())])
			var b_entry: String = resolve_scale_matched_building(raw_entry, slot_role, town_tier_sn, biome)
			var lp: Vector2 = slot["pos"] as Vector2
			var blot := _lot(b_entry, lp.x, lp.y, float(slot["yaw"]), slot_role)
			blot["template_id"] = str(slot["template_id"])
			blot["layout_variant_id"] = variant_id
			blot["town_topology"] = town_topology
			lots.append(blot)
		# Rustic timber/stone fence returns (skipped over Mistfen marsh water channels!)
		var rpal: Dictionary = get_rural_biome_palette(biome)
		var wall_link: String = str(rpal.get("fence_wall", "mc_wild_split_rail_pasture_fence"))
		if town_topology != "wetland_boardwalk_spine":
			lots.append(_lot(wall_link, -20.4, -30.5, -PI * 0.5, "farm"))
			lots.append(_lot(wall_link, 20.4, -30.5, PI * 0.5, "farm"))

		# Structured Market Square / Town Commons / Boardwalk / Caravanserai / Forge Yard
		var well_id: String = str(ms_spec.get("well_asset_id", "c8_str_stepped_stone_well"))
		var well_lot := _lot(well_id, sq_local.x, sq_local.y, 0.0, "market_well_shell")
		well_lot["dry_shell_only"] = true
		well_lot["market_square_center"] = sq_world
		well_lot["market_square_radius_m"] = cobble_r
		well_lot["town_topology"] = town_topology
		if well_id == "c7_town_civic_well_pavilion":
			well_lot["needs_adaptive_plinth"] = true
		lots.append(well_lot)

		var ring_r: float = 7.6 if well_id == "c7_town_civic_well_pavilion" else 5.6
		var stall_ids: Array = ms_spec.get("stall_asset_ids", []) as Array
		var stall_offsets: Array[Dictionary] = []
		var bench_offsets: Array[Dictionary] = []
		var lamp_offsets: Array[Vector2] = []
		var entry_lip_y: float = minf(cobble_r - 3.6, 9.8)
		var notice_off := Vector2(-3.6, entry_lip_y)
		var mc_left_off := Vector2(-5.4, -6.2)
		var mc_right_off := Vector2(5.4, -6.2)
		match town_topology:
			"alpine_bastion_crossroads":
				stall_offsets = [
					{"off": Vector2(-7.8, -5.2), "yaw": -PI * 0.35},
					{"off": Vector2(7.8, -5.2), "yaw": PI * 0.35},
					{"off": Vector2(0.0, -8.8), "yaw": 0.0},
				]
				bench_offsets = [
					{"off": Vector2(-6.2, 4.6), "yaw": -2.25},
					{"off": Vector2(6.2, 4.6), "yaw": 2.25},
					{"off": Vector2(4.2, 8.2), "yaw": PI},
				]
				lamp_offsets = [
					Vector2(-9.2, -9.2),
					Vector2(9.2, -9.2),
					Vector2(-9.2, 7.2),
					Vector2(9.2, 7.2),
				]
				notice_off = Vector2(-4.4, 8.0)
				mc_left_off = Vector2(-4.8, -7.8)
				mc_right_off = Vector2(4.8, -7.8)
			"wetland_boardwalk_spine":
				stall_offsets = [
					{"off": Vector2(-9.2, -2.4), "yaw": 0.0},
					{"off": Vector2(0.0, -5.2), "yaw": 0.0},
					{"off": Vector2(9.2, -2.4), "yaw": 0.0},
				]
				bench_offsets = [
					{"off": Vector2(-7.4, 3.4), "yaw": PI},
					{"off": Vector2(7.4, 3.4), "yaw": PI},
					{"off": Vector2(3.6, 5.0), "yaw": PI},
				]
				lamp_offsets = [
					Vector2(-11.4, -4.6),
					Vector2(11.4, -4.6),
					Vector2(-11.4, 4.4),
					Vector2(11.4, 4.4),
				]
				notice_off = Vector2(-4.0, 5.0)
				mc_left_off = Vector2(-5.2, -4.2)
				mc_right_off = Vector2(5.2, -4.2)
			"canyon_caravanserai_court":
				stall_offsets = [
					{"off": Vector2(-9.4, -5.6), "yaw": -PI * 0.5},
					{"off": Vector2(-9.4, 2.2), "yaw": -PI * 0.5},
					{"off": Vector2(9.4, -1.8), "yaw": PI * 0.5},
				]
				bench_offsets = [
					{"off": Vector2(-4.8, -8.2), "yaw": 0.0},
					{"off": Vector2(4.8, -8.2), "yaw": 0.0},
					{"off": Vector2(5.4, 7.6), "yaw": PI},
				]
				lamp_offsets = [
					Vector2(-11.2, -9.2),
					Vector2(11.2, -9.2),
					Vector2(-11.2, 8.2),
					Vector2(11.2, 8.2),
				]
				notice_off = Vector2(-5.4, 7.6)
				mc_left_off = Vector2(8.4, -7.8)
				mc_right_off = Vector2(8.4, 5.6)
			"volcanic_foundry_yard":
				stall_offsets = [
					{"off": Vector2(-8.6, -3.4), "yaw": -0.65},
					{"off": Vector2(2.4, -8.2), "yaw": 0.15},
					{"off": Vector2(8.8, 1.2), "yaw": 1.15},
				]
				bench_offsets = [
					{"off": Vector2(-6.8, 5.2), "yaw": -2.1},
					{"off": Vector2(5.2, 6.4), "yaw": 2.4},
					{"off": Vector2(3.8, 9.0), "yaw": PI},
				]
				lamp_offsets = [
					Vector2(-10.2, -8.2),
					Vector2(10.0, -7.6),
					Vector2(-9.4, 7.8),
					Vector2(9.8, 7.4),
				]
				notice_off = Vector2(-4.4, 8.6)
				mc_left_off = Vector2(-4.8, -8.0)
				mc_right_off = Vector2(7.6, -5.6)
			_:
				stall_offsets = [
					{"off": Vector2(-ring_r * 0.90, -ring_r * 0.42), "yaw": -0.82},
					{"off": Vector2(0.0, -ring_r * 1.02), "yaw": 0.0},
					{"off": Vector2(ring_r * 0.90, -ring_r * 0.42), "yaw": 0.82},
				]
				bench_offsets = [
					{"off": Vector2(-ring_r * 0.84, ring_r * 0.56), "yaw": -2.15},
					{"off": Vector2(ring_r * 0.84, ring_r * 0.56), "yaw": 2.15},
					{"off": Vector2(3.6, entry_lip_y), "yaw": PI},
				]
				var lamp_r: float = minf(cobble_r - 2.3, 11.2)
				lamp_offsets = [
					Vector2(-lamp_r * 0.78, -lamp_r * 0.72),
					Vector2(lamp_r * 0.78, -lamp_r * 0.72),
					Vector2(-lamp_r * 0.80, lamp_r * 0.64),
					Vector2(lamp_r * 0.80, lamp_r * 0.64),
				]
				notice_off = Vector2(-3.6, entry_lip_y)
				var mc_r: float = minf(cobble_r - 2.6, ring_r + 1.8)
				mc_left_off = Vector2(-mc_r * 0.62, -mc_r * 0.78)
				mc_right_off = Vector2(mc_r * 0.62, -mc_r * 0.78)
		var stall_count: int = 0
		if not stall_ids.is_empty():
			for si: int in range(stall_offsets.size()):
				var s_id: String = str(stall_ids[si % stall_ids.size()])
				var soff: Vector2 = sq_local + (stall_offsets[si]["off"] as Vector2)
				lots.append(_lot(s_id, soff.x, soff.y, float(stall_offsets[si]["yaw"]), "market_stall"))
				stall_count += 1

		var bench_ids: Array = ms_spec.get("bench_asset_ids", []) as Array
		var bench_count: int = 0
		if not bench_ids.is_empty():
			for bi2: int in range(bench_offsets.size()):
				var b_id: String = str(bench_ids[bi2 % bench_ids.size()])
				var boff: Vector2 = sq_local + (bench_offsets[bi2]["off"] as Vector2)
				lots.append(_lot(b_id, boff.x, boff.y, float(bench_offsets[bi2]["yaw"]), "market_bench"))
				bench_count += 1

		var lamp_ids: Array = ms_spec.get("lamp_asset_ids", []) as Array
		var lamp_count: int = 0
		if not lamp_ids.is_empty():
			for li: int in range(lamp_offsets.size()):
				var l_id: String = str(lamp_ids[li % lamp_ids.size()])
				var loff: Vector2 = sq_local + lamp_offsets[li]
				lots.append(_lot(l_id, loff.x, loff.y, float(li) * PI * 0.5, "market_lamp"))
				lamp_count += 1

		var notice_id: String = str(ms_spec.get("notice_board_asset_id", "c10_rdw_fourway_wood_signpost"))
		var notice_count: int = 0
		if not notice_id.is_empty():
			var noff: Vector2 = sq_local + notice_off
			lots.append(_lot(notice_id, noff.x, noff.y, 0.0, "market_notice_board"))
			notice_count = 1

		# Cozy market courtyard cargo barrels/crates/pallets + variant courtyard focal props strictly ON plaza/boardwalk
		var usable_courtyard_props: Array[String] = []
		for cprop_id: String in variant_courtyard_props:
			var ch: float = asset_height_m(cprop_id)
			if ch > 0.0 and ch <= 4.5 and not LayoutTemplateLibrary.is_asset_forbidden_for_culture(cprop_id, biome, town_culture_raw):
				usable_courtyard_props.append(cprop_id)
		if not yard_clutter.is_empty() or not usable_courtyard_props.is_empty():
			var mc_left: Vector2 = sq_local + mc_left_off
			var mc_right: Vector2 = sq_local + mc_right_off
			var left_prop: String = usable_courtyard_props[0] if not usable_courtyard_props.is_empty() else str(yard_clutter[2 % yard_clutter.size()])
			var right_prop: String = usable_courtyard_props[1] if usable_courtyard_props.size() > 1 else (str(yard_clutter[5 % yard_clutter.size()]) if not yard_clutter.is_empty() else left_prop)
			var left_lot := _lot(left_prop, mc_left.x, mc_left.y, -0.45, "garden")
			var right_lot := _lot(right_prop, mc_right.x, mc_right.y, 0.45, "garden")
			if not variant_id.is_empty():
				left_lot["layout_variant_id"] = variant_id
				right_lot["layout_variant_id"] = variant_id
			lots.append(left_lot)
			lots.append(right_lot)

		# Ring 2: Private cottage yard domestic clutter nestled beside walls (cleared of Mistfen water basins!)
		if not yard_clutter.is_empty():
			var yard_spots: Array[Dictionary] = [
				{"pos": Vector2(-19.5, 22.8), "yaw": 0.15},
				{"pos": Vector2(-13.8, 22.8), "yaw": -0.25},
				{"pos": Vector2(-0.8, 22.8), "yaw": 0.10},
				{"pos": Vector2(5.2, 22.8), "yaw": -0.18},
				{"pos": Vector2(17.5, 23.2), "yaw": 0.22},
				{"pos": Vector2(23.5, 23.2), "yaw": -0.20},
				{"pos": Vector2(26.2, -41.5), "yaw": PI * 0.5},
				{"pos": Vector2(-28.5, -22.5), "yaw": -PI * 0.44},
				{"pos": Vector2(28.5, -22.5), "yaw": PI * 0.44},
			]
			if town_topology == "wetland_boardwalk_spine":
				yard_spots = [
					{"pos": Vector2(-24.0, 21.8), "yaw": 0.15},
					{"pos": Vector2(-13.5, 21.8), "yaw": -0.25},
					{"pos": Vector2(-2.5, 21.8), "yaw": 0.10},
					{"pos": Vector2(6.5, 21.8), "yaw": -0.18},
					{"pos": Vector2(-7.5, -39.5), "yaw": 0.20},
					{"pos": Vector2(7.5, -39.5), "yaw": -0.20},
					{"pos": Vector2(-33.5, -10.5), "yaw": -PI * 0.45},
					{"pos": Vector2(33.5, -10.5), "yaw": PI * 0.45},
				]
			for yi: int in range(yard_spots.size()):
				var yid: String = str(yard_clutter[(yi + posmod(site_id.hash(), yard_clutter.size())) % yard_clutter.size()])
				var ys: Dictionary = yard_spots[yi]
				var yp: Vector2 = ys["pos"] as Vector2
				lots.append(_lot(yid, yp.x, yp.y, float(ys["yaw"]), "garden"))

		# Ring 3: Working agricultural / winter-supply transition belt behind cottages
		var farm_entry: String = resolve_scale_matched_building(
			str(town_cfg.get("farmhouseAssetId", "c7_town_granary_t1")), "farmhouse", &"market_town", biome
		)
		lots.append(_lot(farm_entry, farmhouse_local.x, farmhouse_local.y, PI, "farmhouse"))
		var pump_lot := _lot("c10_frm_castiron_lever_pump_well", farmhouse_local.x - 7.4, farmhouse_local.y - 1.4, PI, "farm")
		pump_lot["dry_shell_only"] = true
		lots.append(pump_lot)
		var trough_lot := _lot("c6_home_hay_feeding_trough", -14.5, 40.5, PI, "farm")
		trough_lot["dry_shell_only"] = true
		lots.append(trough_lot)
		var is_alpine_winter: bool = town_topology == "alpine_bastion_crossroads" or float(site.get("elevation_m", 0.0)) >= 178.0
		if is_alpine_winter:
			lots.append(_lot("c10_frm_split_firewood_stack", -21.5, 41.5, 0.3, "farm"))
			lots.append(_lot("c10_frm_split_firewood_stack", 9.5, 41.0, -0.4, "farm"))
			lots.append(_lot("mc_wild_hay_wain_roadside_cart", -5.5, 40.5, PI * 0.18, "farm"))
		else:
			lots.append(_lot("c10_frm_domed_tall_haystack", -21.5, 41.5, 0.3, "farm"))
			if town_topology != "wetland_boardwalk_spine":
				lots.append(_lot("c10_frm_domed_tall_haystack", 14.5, 41.0, -0.4, "farm"))
				lots.append(_lot("mc_wild_hay_wain_roadside_cart", 9.8, 39.5, PI * 0.18, "farm"))
		if not agri_props.is_empty():
			var ap0: String = str(agri_props[0 % agri_props.size()])
			var ap1: String = str(agri_props[1 % agri_props.size()])
			var ap2: String = str(agri_props[2 % agri_props.size()])
			lots.append(_lot(ap0, -8.5, 31.5, 0.12, "farm"))
			if town_topology != "wetland_boardwalk_spine":
				lots.append(_lot(ap1, 8.2, 31.5, -0.15, "farm"))
				lots.append(_lot(ap2, 18.8, 42.0, 0.4, "farm"))
		for fi: int in range(3):
			lots.append(_lot("c2_fauna_highland_wool_sheep", -26.0 - fi * 2.8, 35.5 + (fi % 2) * 3.8, float(fi) * 1.3, "pasture"))

		for lot: Dictionary in lots:
			lot.point = center + lot.point.rotated(axis.angle())
			lot.yaw -= axis.angle()
		return {
			"lots": lots,
			"town_config": town_cfg,
			"scale_spec": town_scale_spec,
			"layout_variant_id": variant_id,
			"layout_archetype": variant_arch,
			"town_topology": town_topology,
			"plaza_shape": plaza_shape,
			"layout_tier": town_tier_str,
			"layout_culture": str(selected_variant.get("faction_culture", town_culture_raw)),
			"market_square_enabled": true,
			"market_square_center": sq_world,
			"market_square_radius_m": cobble_r,
			"market_square_yaw": -axis.angle(),
			"market_square_counts": {
				"wells": 1,
				"stalls": stall_count,
				"benches": bench_count,
				"lamps": lamp_count,
				"notice_boards": notice_count,
			},
		}

	var lodge := "c7_town_housing_cottage_t1"
	var trade := "c6_homeland_human_wheat_market_pavilion"
	var landmark := "mc16_colonnaded_domed_civic_hall"
	match biome:
		"alpine_snowpeak":
			lodge = "c6_guild_frontier_camp_cabin"
			trade = "c3_gh_bld_shiprib_cantilever_sailor_inn"
			landmark = "mc18_eastern_cliffside_keep_citadel"
		"terracotta_canyon", "basalt_gorge":
			trade = "c6_homeland_dwarf_copperfurnace_smithy"
			landmark = "mc17_twin_belfry_observatory_spire"
		"whispering_forest":
			trade = "c3_eb_bld_canopy_herb_tea_house"
			landmark = "c9_fpt_grand_adventurers_guild"
		"marsh_fen":
			trade = "c8_shop_hundred_herb_apothecary"
			lodge = "c6_homeland_harbor_shipwood_cot"
		"highland_steppe":
			trade = "c6_homeland_human_postroad_stable"
	var is_caravan_pilot: bool = town and site_id == "town_caravan_crossing"
	var pilot_scale_tier: StringName = &"village" if is_caravan_pilot else (&"market_town" if town else &"capital_district")
	var pilot_scale_spec: Dictionary = settlement_scale_spec(pilot_scale_tier, biome)
	var pilot_ms_spec: Dictionary = settlement_market_square(site, roads) if is_caravan_pilot else {"enabled": false, "center": Vector2.INF, "radius_m": 0.0}
	var pilot_well_entry: String = resolve_scale_matched_building("c7_town_civic_well_pavilion", "civic", pilot_scale_tier, biome)
	var pilot_well := _lot(pilot_well_entry, 0.0, -14.5 if is_caravan_pilot else -14.0, 0.0, "civic")
	pilot_well["dry_shell_only"] = true
	if is_caravan_pilot:
		pilot_well["market_square_well"] = true
		pilot_well["needs_adaptive_plinth"] = true
	# Exact 9-building count preserved for town_caravan_crossing (8 here + 1 farmhouse below == 9!),
	# enforced through Spec-First scale filtering (`village <= 10.5m`, watch/hall `<= 9.5m`)
	# so NO oversized 14.25m citadel watchtower or 11-12m urban buildings intrude into a rural village!
	var lots: Array[Dictionary] = [
		pilot_well,
		_lot(resolve_scale_matched_building("c7_town_market_stalls_t1", "market", pilot_scale_tier, biome), 0.0, 14.5 if is_caravan_pilot else 14.0, PI, "market"),
		_lot(resolve_scale_matched_building(trade, "trade", pilot_scale_tier, biome), -16.5 if is_caravan_pilot else -21.0, -15.5 if is_caravan_pilot else -16.0, 0.0, "trade"),
		_lot(resolve_scale_matched_building("c8_shop_redbrick_hearth_bakery", "trade", pilot_scale_tier, biome), 17.0 if is_caravan_pilot else 21.0, 15.0 if is_caravan_pilot else 16.0, PI, "trade"),
		_lot(resolve_scale_matched_building("c7_town_housing_rowhouse_t2", "housing", pilot_scale_tier, biome), 17.5 if is_caravan_pilot else 22.0, -15.5 if is_caravan_pilot else -16.0, 0.0, "housing"),
		_lot(resolve_scale_matched_building(lodge, "housing", pilot_scale_tier, biome), -17.0 if is_caravan_pilot else -22.0, 15.5 if is_caravan_pilot else 17.0, PI, "housing"),
		_lot(resolve_scale_matched_building("c6_homeland_human_postroad_stable", "stable", pilot_scale_tier, biome), -32.5 if is_caravan_pilot else -43.0, -15.0, 0.0, "stable"),
		_lot(resolve_scale_matched_building("c9_blp_renewed_stone_watchtower", "watch", pilot_scale_tier, biome), 32.5 if is_caravan_pilot else 44.0, 16.0 if is_caravan_pilot else 19.0, PI, "watch"),
	]
	if is_caravan_pilot:
		# Ring 1 Market Courtyard Hub: ALL stalls, handcart, benches, lamps, noticeboard & crates
		# clustered tightly ON the cobblestone/packed-earth courtyard around the civic well pavilion
		# (r <= 11.2m from (0, -14.5), clear of road & Expansion.frontage round6 slots!)
		lots.append(_lot("c10_urb_slanted_veggie_stall", -7.2, -13.5, -PI * 0.45, "market_stall"))
		lots.append(_lot("c10_urb_striped_market_awning", 7.2, -13.5, PI * 0.45, "market_stall"))
		lots.append(_lot("c10_urb_twowheel_plank_handcart", 6.4, -20.4, 0.35, "market_stall"))
		lots.append(_lot("c10_rdw_shaded_traveler_bench", -6.4, -20.2, -0.35, "market_bench"))
		lots.append(_lot("c10_urb_stoneslab_alley_bench", 0.0, -21.8, 0.0, "market_bench"))
		lots.append(_lot("c10_urb_twinarm_iron_lamppost", -8.8, -11.4, 0.0, "market_lamp"))
		lots.append(_lot("c10_urb_twinarm_iron_lamppost", 8.8, -11.4, 0.0, "market_lamp"))
		lots.append(_lot("c10_run_stone_hand_brazier", 4.5, -8.8, 0.0, "market_lamp"))
		lots.append(_lot("c10_rdw_fourway_wood_signpost", -5.2, -8.8, 0.0, "market_notice_board"))
		lots.append(_lot("c10_urb_roped_cargo_crate_pile", -7.5, -17.2, 0.2, "garden"))
		lots.append(_lot("c10_urb_burlap_grain_pallet", 7.5, -17.2, -0.2, "garden"))
		lots.append(_lot("c10_urb_brass_windproof_lamp", -18.0, 6.9, PI, "lamp"))
		lots.append(_lot("c10_urb_brass_windproof_lamp", 34.0, -7.4, 0.0, "lamp"))
		# Road-to-town entrance threshold storytelling (strictly clear of 9m carriageway & tightened buildings!)
		lots.append(_lot("c10_rdw_carved_granite_milestone", -56.0, 7.6, PI * 0.5, "marker"))
		lots.append(_lot("c10_rdw_fourway_wood_signpost", -54.0, -7.8, PI * 0.5, "marker"))
		lots.append(_lot("c10_rdw_night_guide_stone_lantern", -42.0, 7.2, PI, "lamp"))
		lots.append(_lot("c10_rdw_night_guide_stone_lantern", -42.0, -7.2, 0.0, "lamp"))
		var road_trough := _lot("c10_rdw_roadside_horse_trough", -39.0, -9.2, 0.0, "farm")
		road_trough["dry_shell_only"] = true
		lots.append(road_trough)
		lots.append(_lot("c10_rdw_shaded_traveler_bench", -38.0, 8.8, PI, "stall"))
		lots.append(_lot("c10_rdw_carved_granite_milestone", 56.0, -7.6, -PI * 0.5, "marker"))
		lots.append(_lot("c10_rdw_night_guide_stone_lantern", 42.0, -7.2, 0.0, "lamp"))
		lots.append(_lot("c10_rdw_night_guide_stone_lantern", 42.0, 7.2, PI, "lamp"))
		if companions.has("mc_wild_crossroads_notice_board_lamp"):
			lots.append(_lot("mc_wild_crossroads_notice_board_lamp", 54.0, 11.4, PI, "marker"))
		# Ring 2: Cozy private cottage yard clutter nestled 1.5-3.2m beside walls
		lots.append(_lot("c10_frm_split_firewood_stack", -19.8, 22.2, 0.1, "garden"))
		lots.append(_lot("fnd_edge_rain_barrel_slate_stand", -14.2, 22.2, -0.2, "garden"))
		lots.append(_lot("c10_urb_burlap_grain_pallet", -3.2, 21.2, 0.15, "garden"))
		lots.append(_lot("fnd_edge_apothecary_herb_planter_trough", 3.2, 21.2, -0.1, "garden"))
		lots.append(_lot("c8_str_alley_clothesline_rack", 14.2, 21.8, 0.05, "garden"))
		lots.append(_lot("c10_urb_claypot_geranium_box", 19.8, 21.8, -0.15, "garden"))
		lots.append(_lot("fnd_edge_stacked_firewood_eave_rack", -18.5, -21.2, 0.0, "garden"))
		lots.append(_lot("c10_urb_stoneslab_alley_bench", 18.5, -21.8, 0.0, "garden"))
		lots.append(_lot("c10_urb_claypot_geranium_box", 15.0, -21.8, 0.1, "garden"))
	else:
		lots.append(_lot("c10_rdw_fourway_wood_signpost", -5, 7, PI, "sign"))
		lots.append(_lot("c10_urb_slanted_veggie_stall", 6, 8, PI, "stall"))
		lots.append(_lot("c10_urb_twinarm_iron_lamppost", -8, -8, 0, "lamp"))
		lots.append(_lot("c10_urb_twowheel_plank_handcart", 10, -10, 0.3, "stall"))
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
	# Ring 3: Farmstead & working agricultural belt behind cottages.
	# Continuous connected WP-MOD-3B paddock rails replace legacy disconnected 2m fence segments!
	var pilot_farm_raw: String = "c9_blp_windmill_granary_estate" if orchard else lodge
	var pilot_farm_entry: String = resolve_scale_matched_building(pilot_farm_raw, "farmhouse", pilot_scale_tier, biome)
	lots.append(_lot(pilot_farm_entry, 0.0, 44.5 if is_caravan_pilot else 53.0, PI, "farmhouse"))
	var pilot_pump := _lot("c10_frm_castiron_lever_pump_well", -9.5 if is_caravan_pilot else 6.0, 39.5 if is_caravan_pilot else 36.0, PI, "farm")
	pilot_pump["dry_shell_only"] = true
	lots.append(pilot_pump)
	var pilot_trough := _lot("c6_home_hay_feeding_trough", -15.5 if is_caravan_pilot else -10.0, 39.5 if is_caravan_pilot else 35.0, PI, "farm")
	pilot_trough["dry_shell_only"] = true
	lots.append(pilot_trough)
	if is_caravan_pilot:
		# Stone drainage ditch aligned directly north of the culvert crossing at (13.5, 42.0)
		for i in 4:
			lots.append(_lot("c10_frm_field_stone_drain_ditch", 13.5, 31.5 + i * 1.66, 0.0, "farm"))
		lots.append(_lot("c10_frm_domed_tall_haystack", -22.5, 39.0, 0.3, "farm"))
		lots.append(_lot("c10_frm_domed_tall_haystack", 20.0, 38.5, -0.25, "farm"))
		lots.append(_lot("c10_frm_scarecrow_guard_mound", -9.0, 29.0, 0.15, "farm"))
		lots.append(_lot("c10_frm_thatched_beehive_rack", 8.5, 29.0, -0.15, "farm"))
		lots.append(_lot("c10_frm_grain_sunning_stone_yard", 9.5, 48.0, 0.0, "farm"))
		for i in 3:
			lots.append(_lot("c2_fauna_highland_wool_sheep", -26.0 - i * 2.8, 34.5 + (i % 2) * 3.8, float(i) * 1.3, "pasture"))
			if orchard and (not baked_ecology or not town):
				lots.append(_lot("c6_home_red_apple_tree", 13 + i * 6, 45, 0.2 * i, "orchard"))
	else:
		for i in 5:
			lots.append(_lot("c10_frm_field_stone_drain_ditch", 9, 32 + i * 1.66, 0, "farm"))
		for i in 3:
			lots.append(_lot("c2_fauna_highland_wool_sheep", -14 - i * 3, 35 + i % 2 * 4, float(i) * 1.3, "pasture"))
			if orchard and (not baked_ecology or not town):
				lots.append(_lot("c6_home_red_apple_tree", 13 + i * 6, 45, 0.2 * i, "orchard"))
		if orchard:
			for row in 2:
				for col in 4:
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
		var culvert_x: float = 13.5 if is_caravan_pilot else 9.0
		for addition: Dictionary in [
			_lot("mc_wild_dry_stone_meadow_wall", -22, 72, 0, "farm"),
			_lot("mc_wild_split_rail_pasture_fence", -43.7, 56, PI * 0.5, "farm"),
			_lot("mc_wild_meadow_wildflower_hedgerow", 31, 74, 0, "garden"),
			_lot("mc_wild_stacked_cordwood_shelter", -16, 61, 0, "farm"),
			_lot("mc_wild_wooden_footbridge_culvert", culvert_x, 42, 0, "crossing"),
		]:
			if companions.has(addition.entry):
				lots.append(addition)
	for lot: Dictionary in lots:
		lot.point = center + lot.point.rotated(axis.angle())
		lot.yaw -= axis.angle()
	var pilot_variant_id: String = ""
	if town:
		var pv: Dictionary = LayoutTemplateLibrary.select_settlement_variant(
			String(pilot_scale_tier),
			biome,
			str(town_cfg.get("cultureId", "frontier_rural")),
			seed_value ^ abs(site_id.hash()),
			exclude_variant_ids
		)
		pilot_variant_id = str(pv.get("template_id", ""))
	return {
		"lots": lots,
		"town_config": town_cfg,
		"scale_spec": pilot_scale_spec,
		"layout_variant_id": pilot_variant_id,
		"layout_tier": String(pilot_scale_tier),
		"market_square_enabled": bool(pilot_ms_spec.get("enabled", false)),
		"market_square_center": pilot_ms_spec.get("center", Vector2.INF),
		"market_square_radius_m": float(pilot_ms_spec.get("radius_m", 0.0)),
		"market_square_yaw": -axis.angle(),
		"market_square_counts": {
			"wells": 1,
			"stalls": 3,
			"benches": 2,
			"lamps": 3,
			"notice_boards": 1,
		} if is_caravan_pilot else {},
	}


static func settlement(site: Dictionary, roads: Array, seed_value: int, baked_ecology: bool = false,
		companions: Dictionary = {}) -> Array[Dictionary]:
	return settlement_plan(site, roads, seed_value, baked_ecology, companions).get("lots", []) as Array[Dictionary]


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


const WILD_BIOME_BELT_IDS: Array[String] = [
	"red_mesa",
	"wind_grassland",
	"snow_divide",
	"silverwoods",
	"mist_marsh",
	"alluvial",
	"windward_meadows",
	"copper_uplands",
	"windscar_prairie",
	"white_horn_foothills",
	"white_horn_range",
	"eastmere_woods",
	"eastmere_lowlands",
]

const WILD_POI_ARCHETYPES: Array[String] = [
	"ruined_watchtower",
	"abandoned_camp",
	"wayshrine",
	"rocky_cairn",
	"herb_glade",
	"standing_stones",
	"weathered_ruins",
]

const WILD_POI_LAYOUTS: Dictionary = {
	"ruined_watchtower": [Vector2(0.0, 0.0), Vector2(6.5, -4.0), Vector2(-6.0, 4.5), Vector2(4.5, 6.5)],
	"abandoned_camp": [Vector2(-4.5, -2.5), Vector2(1.5, 1.5), Vector2(6.5, -3.5), Vector2(-3.0, 6.5)],
	"wayshrine": [Vector2(0.0, 0.0), Vector2(4.5, 2.5), Vector2(-5.5, -3.5), Vector2(-3.5, 5.5)],
	"rocky_cairn": [Vector2(0.0, 0.0), Vector2(-5.5, -4.0), Vector2(6.0, -2.5), Vector2(2.5, 6.0)],
	"herb_glade": [Vector2(-2.0, -1.5), Vector2(4.5, -4.5), Vector2(3.5, 4.0), Vector2(-5.5, 4.5)],
	"standing_stones": [Vector2(0.0, 0.0), Vector2(-6.5, -2.0), Vector2(6.0, 3.5), Vector2(-2.0, 6.5)],
	"weathered_ruins": [Vector2(-3.5, -2.5), Vector2(7.0, -4.5), Vector2(2.5, 5.5), Vector2(-6.5, 6.5)],
}

# Verified world_glb catalog POI templates across all 13 authored biome belts
# plus all 8 MultiBiomeId fallbacks. Static creature/deer props are excluded so
# wilderness wildlife is driven exclusively by live ecology actors.
const WILD_POI_TEMPLATES: Dictionary = {
	"red_mesa": [
		{"archetype": "ruined_watchtower", "entries": ["c9_clu_star_chart_ruined_tower", "c10_rdw_broken_ancient_parapet", "c10_dsv_hematite_vein_outcrop", "c10_dsv_camelthorn_scrub_patch"]},
		{"archetype": "rocky_cairn", "entries": ["c10_run_traveler_prayer_cairn", "c10_dsv_wind_honeycomb_tafoni", "c10_dsv_desert_tamarisk_thicket", "c10_dsv_desert_rose_gypsum_cluster"]},
		{"archetype": "abandoned_camp", "entries": ["mc_wild_explorer_canvas_tent", "c10_rdw_mountain_windbreak_hearth", "c11_trp_expedition_two_wheel_cart", "c10_dsv_twisted_golden_poplar"]},
		{"archetype": "standing_stones", "entries": ["c8_chr_solar_almanac_stele", "c10_dsv_basalt_hex_column_cluster", "c10_dsv_bleached_bone_sand_mound", "c10_dsv_dune_columnar_cactus"]},
	],
	"copper_uplands": [
		{"archetype": "weathered_ruins", "entries": ["c10_run_abandoned_minecart_track", "c10_dsv_hematite_vein_outcrop", "mc_node_copper_ore_vein", "c10_dsv_cliff_draped_bramble_bush"]},
		{"archetype": "abandoned_camp", "entries": ["c11_trp_magma_shield_basalt_shelter", "c11_trp_portable_whetstone_forge", "c11_trp_expedition_two_wheel_cart", "c10_rdw_mountain_windbreak_hearth"]},
		{"archetype": "ruined_watchtower", "entries": ["c8_lnd_collapsed_beacon_mound", "c10_alp_wind_eroded_shale_outcrop", "c10_run_stone_hand_brazier", "c10_dsv_red_earth_white_thorn"]},
		{"archetype": "wayshrine", "entries": ["c10_run_roadside_earth_shrine", "c10_rdw_night_guide_stone_lantern", "c10_dsv_twisted_golden_poplar", "c10_dsv_camelthorn_scrub_patch"]},
	],
	"wind_grassland": [
		{"archetype": "weathered_ruins", "entries": ["c10_run_broken_pillar_colonnade", "c10_run_weathered_saint_statue", "eco_can_scots_pine_windswept_crown", "eco_can_steppe_sagebrush_tussock_group"]},
		{"archetype": "abandoned_camp", "entries": ["c9_clu_snapped_banner_camp", "mc_wild_campfire_log_ring_kit", "c9_clu_arrow_riddled_signpost", "eco_can_scots_pine_windswept_crown"]},
		{"archetype": "standing_stones", "entries": ["c10_run_giant_sundial_monolith_arc", "c10_run_crossroad_windward_stele", "c8_lnd_boulder_windbreak_hollow", "eco_can_highland_heather_gorse_patch"]},
		{"archetype": "wayshrine", "entries": ["c5_bio_roadside_moss_cairn_wayshrine", "mc_lit_wilderness_trail_cairn_lantern", "c10_bir_woodedge_crooked_locust", "c10_bir_marigold_dandelion_tuft"]},
	],
	"windscar_prairie": [
		{"archetype": "standing_stones", "entries": ["c9_clu_vitrified_lightning_pit", "c8_lnd_battlefield_stele_grove", "c10_alp_wind_eroded_shale_outcrop", "eco_can_steppe_sagebrush_tussock_group"]},
		{"archetype": "ruined_watchtower", "entries": ["mc_wild_wooden_watchtower_post", "c9_clu_arrow_riddled_signpost", "c10_rdw_mountain_windbreak_hearth", "eco_can_juniper_low_rock_shrub"]},
		{"archetype": "abandoned_camp", "entries": ["mc_wild_heraldic_field_pavilion_tent", "c11_trp_expedition_two_wheel_cart", "c9_clu_warm_unattended_hearth", "c10_dsv_twisted_golden_poplar"]},
		{"archetype": "rocky_cairn", "entries": ["c10_run_fallen_sword_obelisk", "c10_run_traveler_prayer_cairn", "mc_wild_granite_boulder_cluster_mossy", "eco_can_highland_heather_gorse_patch"]},
	],
	"white_horn_foothills": [
		{"archetype": "rocky_cairn", "entries": ["c8_lnd_snowridge_wayfinder_cairn", "c10_alp_red_moss_boulder_pile", "c10_alp_wind_twisted_ermans_birch", "c10_alp_tundra_purple_heather"]},
		{"archetype": "abandoned_camp", "entries": ["mc_wild_explorer_canvas_tent", "c10_rdw_mountain_windbreak_hearth", "c11_trp_wounded_rest_field_cot", "c10_alp_cliff_welcome_pine"]},
		{"archetype": "standing_stones", "entries": ["c9_clu_glowing_fissure_stele", "c10_alp_snowclad_granite_megalith", "c10_alp_hardy_thorn_scrub", "c10_alp_highland_red_moss_meadow"]},
		{"archetype": "ruined_watchtower", "entries": ["c9_clu_star_chart_ruined_tower", "c10_rdw_broken_ancient_parapet", "c10_alp_ridge_lightning_pine", "c10_alp_snow_redberry_shrub"]},
	],
	"snow_divide": [
		{"archetype": "abandoned_camp", "entries": ["c11_trp_icecavern_stove_felt_tent", "c10_alp_heavy_snow_tower_fir", "c10_rdw_mountain_windbreak_hearth", "c11_trp_expedition_two_wheel_cart"]},
		{"archetype": "rocky_cairn", "entries": ["c8_lnd_snowridge_wayfinder_cairn", "c10_alp_snowclad_granite_megalith", "c10_alp_rime_silver_spruce", "c10_alp_iceedge_globeflower"]},
		{"archetype": "ruined_watchtower", "entries": ["c10_run_castle_turret_ruin", "c10_run_stone_hand_brazier", "c10_alp_snowcap_ironthorn_cypress", "c1_flora_frostspine_edelweiss_tuft"]},
		{"archetype": "standing_stones", "entries": ["c8_fest_winter_ice_glazed_pillar", "c10_alp_icicle_draped_pillar", "eco_can_alpine_krummholz_dwarf_pine", "c10_alp_snowmelt_green_moss_pad"]},
	],
	"white_horn_range": [
		{"archetype": "rocky_cairn", "entries": ["c8_lnd_snowridge_wayfinder_cairn", "lf_det_glacial_crescent_moraine_boulder_pile", "c10_alp_windbent_slant_larch", "c5_flr_alpine_edelweiss_moss_outcrop"]},
		{"archetype": "abandoned_camp", "entries": ["c11_trp_icecavern_stove_felt_tent", "c10_rdw_mountain_windbreak_hearth", "mc_lit_camp_stake_oil_lantern", "eco_can_snow_laden_fir_boughs"]},
		{"archetype": "wayshrine", "entries": ["c10_run_traveler_prayer_cairn", "c10_run_stone_hand_brazier", "c10_alp_twin_trunk_black_pine", "c10_alp_highland_rhododendron"]},
		{"archetype": "standing_stones", "entries": ["c9_clu_glowing_fissure_stele", "c10_alp_snowclad_granite_megalith", "c10_alp_hoarfrost_jade_white_pine", "c10_alp_tundra_purple_heather"]},
	],
	"silverwoods": [
		{"archetype": "weathered_ruins", "entries": ["c10_run_vine_broken_belfry", "c10_bir_twin_trunk_silverbirch", "c10_bir_broadleaf_wood_fern_clump", "c10_bir_hazelnut_broadleaf_shrub"]},
		{"archetype": "wayshrine", "entries": ["c10_run_forester_antler_shrine", "c6_homeland_elf_moss_waystone", "c10_bir_buttress_giant_whitebirch", "c10_bir_bluebell_meadow_tuft"]},
		{"archetype": "herb_glade", "entries": ["c1_flora_moonlight_orchid_clump", "c1_flora_amber_chanterelle_cluster", "c10_bir_mossy_fallen_birch_log", "c10_bir_fiddlehead_plume_fern"]},
		{"archetype": "abandoned_camp", "entries": ["c8_lnd_woodland_hunter_lean_to", "c9_clu_warm_unattended_hearth", "c10_bir_mossy_old_beech_tree", "c10_bir_fungi_rotting_wood_stump"]},
	],
	"eastmere_woods": [
		{"archetype": "weathered_ruins", "entries": ["c9_clu_bell_hung_withered_altar", "c9_clu_faceless_moss_statues", "c10_bir_vine_draped_ancient_elm", "c10_bir_broadleaf_wood_fern_clump"]},
		{"archetype": "herb_glade", "entries": ["mc_node_luminous_herb_cluster", "c5_flr_mossy_buttress_ancient_stump", "c5_flr_hollow_fallen_log_bracket_fungi", "c10_bir_hydrangea_bloom_shrub"]},
		{"archetype": "wayshrine", "entries": ["c10_run_moss_roof_prayer_pavilion", "c9_clu_snuffed_stone_lanterns", "c10_bir_tiered_canopy_ancient_oak", "c10_bir_amber_barberry_thicket"]},
		{"archetype": "abandoned_camp", "entries": ["c11_trp_moss_stone_refuge_hut", "mc_wild_campfire_log_ring_kit", "c10_bir_mossy_old_beech_tree", "c10_bir_blueberry_fruiting_bush"]},
	],
	"mist_marsh": [
		{"archetype": "weathered_ruins", "entries": ["c10_run_ancient_aqueduct_pier", "c10_bir_waterside_weeping_willow", "c1_flora_mistfen_glow_cattail_reed", "c10_bir_broadleaf_wood_fern_clump"]},
		{"archetype": "herb_glade", "entries": ["c3_mf_flora_ghost_orchid_indigo_cluster", "c1_flora_apothecary_sage_herb_bed", "eco_can_wetland_willow_roots_dry_bank", "c10_bir_creekbank_sweetflag_clump"]},
		{"archetype": "wayshrine", "entries": ["c10_run_mossy_sacred_altar", "c10_run_spring_bamboo_water_basin", "c10_bir_verdant_tulip_poplar", "c5_flr_streamside_cattail_reed_bed"]},
		{"archetype": "standing_stones", "entries": ["c8_lnd_moss_stone_colossus", "c10_run_half_sunken_stone_gate", "eco_can_cattail_sedge_reed_clump", "c10_bir_bluebell_meadow_tuft"]},
	],
	"alluvial": [
		{"archetype": "wayshrine", "entries": ["mc_wild_wayside_shrine_kiosk", "c10_rdw_roadside_blessing_shrine", "c1_flora_summer_canopy_white_oak", "c10_bir_clover_wildflower_sward"]},
		{"archetype": "weathered_ruins", "entries": ["mc_wild_ruined_archway_frame", "c8_lnd_broken_pillar_altar_knoll", "c10_bir_tiered_canopy_ancient_oak", "c10_bir_glade_white_daisy_patch"]},
		{"archetype": "herb_glade", "entries": ["c1_flora_apothecary_sage_herb_bed", "c10_bir_marigold_dandelion_tuft", "c1_flora_summer_canopy_white_oak", "c1_flora_dawn_briar_rose_bush"]},
		{"archetype": "abandoned_camp", "entries": ["mc_wild_explorer_canvas_tent", "c5_bio_harvest_golden_haystack_fork", "c10_rdw_shaded_traveler_bench", "c6_home_red_apple_tree"]},
	],
	"windward_meadows": [
		{"archetype": "ruined_watchtower", "entries": ["mc_wild_wooden_watchtower_post", "c8_lnd_overgrown_boundary_kiosk", "c10_alp_cliff_welcome_pine", "c10_bir_clover_wildflower_sward"]},
		{"archetype": "wayshrine", "entries": ["c5_bio_roadside_moss_cairn_wayshrine", "c10_run_red_ribbon_wishing_stone", "c10_bir_tiered_canopy_ancient_oak", "c10_bir_bluebell_meadow_tuft"]},
		{"archetype": "abandoned_camp", "entries": ["c9_clu_overturned_gilded_coach", "c9_clu_warm_unattended_hearth", "c11_trp_expedition_two_wheel_cart", "c10_bir_wild_briar_rose_hedge"]},
		{"archetype": "herb_glade", "entries": ["c1_flora_apothecary_sage_herb_bed", "c10_bir_glade_white_daisy_patch", "c6_home_red_apple_tree", "c10_bir_hydrangea_bloom_shrub"]},
	],
	"eastmere_lowlands": [
		{"archetype": "weathered_ruins", "entries": ["c10_run_half_collapsed_cloister", "c10_run_weathered_relief_wall", "c10_bir_towering_silver_poplar", "c10_bir_clover_wildflower_sward"]},
		{"archetype": "herb_glade", "entries": ["c1_flora_moonlight_orchid_clump", "c10_bir_marigold_dandelion_tuft", "c10_bir_verdant_tulip_poplar", "c10_bir_viburnum_white_bloom_shrub"]},
		{"archetype": "wayshrine", "entries": ["c10_run_bluestone_fruit_altar", "c10_rdw_roadside_blessing_shrine", "c1_flora_summer_canopy_white_oak", "c10_bir_glade_white_daisy_patch"]},
		{"archetype": "rocky_cairn", "entries": ["c8_lnd_boulder_windbreak_hollow", "mc_wild_granite_boulder_cluster_mossy", "c10_bir_woodedge_crooked_locust", "eco_can_hawthorn_hedgerow_dense"]},
	],
	"coastal_bay": [
		{"archetype": "ruined_watchtower", "entries": ["c10_run_coastal_beacon_stump", "c6_homeland_harbor_bronze_anchor_stele", "c10_cst_windbent_coastal_palm", "eco_can_dune_marram_grass_tuft_cluster"]},
		{"archetype": "wayshrine", "entries": ["c10_run_pearl_diver_shell_shrine", "c8_chr_salt_road_milestone", "c10_alp_cliff_welcome_pine", "c10_cst_saltbush_scrub_ledge"]},
		{"archetype": "rocky_cairn", "entries": ["lf_det_coastal_sea_stack_pillar_base", "lf_det_coastal_driftwood_tide_line_boulders", "eco_can_coastal_sea_buckthorn_windbent", "c10_cst_dune_marram_tuft"]},
		{"archetype": "abandoned_camp", "entries": ["c10_cst_saltworker_thatch_shade", "c10_cst_ironpan_salt_hearth", "c10_cst_burlap_salt_barrow", "c10_cst_swaying_seareed_clump"]},
	],
	"basalt_gorge": [
		{"archetype": "standing_stones", "entries": ["c9_clu_lodestone_hover_array", "c8_lnd_basalt_pillar_cluster", "@volcanic_charred_snag_1", "c10_dsv_obsidian_blade_cluster"]},
		{"archetype": "rocky_cairn", "entries": ["lf_det_volcanic_obsidian_dyke_outcrop", "lf_det_volcanic_scoria_boulder_field", "c10_dsv_hematite_vein_outcrop", "c10_dsv_fire_moss_basalt_boulder"]},
		{"archetype": "weathered_ruins", "entries": ["c10_run_headless_shield_colossus", "c8_lnd_collapsed_beacon_mound", "@volcanic_charred_snag_0", "c10_dsv_porous_pumice_scree_heap"]},
		{"archetype": "abandoned_camp", "entries": ["c11_trp_magma_shield_basalt_shelter", "c10_run_stone_hand_brazier", "c10_dsv_basalt_hex_column_cluster", "c10_alp_wind_eroded_shale_outcrop"]},
	],
	"alpine_snowpeak": [
		{"archetype": "abandoned_camp", "entries": ["c11_trp_icecavern_stove_felt_tent", "c10_alp_heavy_snow_tower_fir", "c10_rdw_mountain_windbreak_hearth", "c11_trp_expedition_two_wheel_cart"]},
		{"archetype": "rocky_cairn", "entries": ["c8_lnd_snowridge_wayfinder_cairn", "c10_alp_snowclad_granite_megalith", "c10_alp_rime_silver_spruce", "c1_flora_frostspine_edelweiss_tuft"]},
		{"archetype": "ruined_watchtower", "entries": ["c10_run_castle_turret_ruin", "c10_run_stone_hand_brazier", "c10_alp_snowcap_ironthorn_cypress", "c10_alp_tundra_purple_heather"]},
	],
	"highland_steppe": [
		{"archetype": "weathered_ruins", "entries": ["c10_run_broken_pillar_colonnade", "eco_can_scots_pine_windswept_crown", "c10_run_weathered_saint_statue", "eco_can_steppe_sagebrush_tussock_group"]},
		{"archetype": "abandoned_camp", "entries": ["c9_clu_snapped_banner_camp", "mc_wild_campfire_log_ring_kit", "c9_clu_arrow_riddled_signpost", "eco_can_scots_pine_windswept_crown"]},
		{"archetype": "standing_stones", "entries": ["c10_run_giant_sundial_monolith_arc", "c10_run_crossroad_windward_stele", "c8_lnd_boulder_windbreak_hollow", "eco_can_highland_heather_gorse_patch"]},
	],
	"terracotta_canyon": [
		{"archetype": "ruined_watchtower", "entries": ["c9_clu_star_chart_ruined_tower", "c8_lnd_basalt_pillar_cluster", "c10_dsv_hematite_vein_outcrop", "c10_alp_wind_eroded_shale_outcrop"]},
		{"archetype": "rocky_cairn", "entries": ["c10_run_traveler_prayer_cairn", "c10_dsv_wind_honeycomb_tafoni", "c10_dsv_desert_tamarisk_thicket", "c10_dsv_camelthorn_scrub_patch"]},
		{"archetype": "standing_stones", "entries": ["c8_chr_solar_almanac_stele", "c10_dsv_basalt_hex_column_cluster", "c10_dsv_twisted_golden_poplar", "c10_dsv_dune_columnar_cactus"]},
	],
	"whispering_forest": [
		{"archetype": "weathered_ruins", "entries": ["c10_run_vine_broken_belfry", "c10_bir_twin_trunk_silverbirch", "c10_bir_broadleaf_wood_fern_clump", "c10_bir_hazelnut_broadleaf_shrub"]},
		{"archetype": "wayshrine", "entries": ["c10_run_forester_antler_shrine", "c6_homeland_elf_moss_waystone", "c10_bir_buttress_giant_whitebirch", "c10_bir_bluebell_meadow_tuft"]},
		{"archetype": "herb_glade", "entries": ["c1_flora_moonlight_orchid_clump", "c1_flora_amber_chanterelle_cluster", "c10_bir_mossy_fallen_birch_log", "c10_bir_fiddlehead_plume_fern"]},
	],
	"marsh_fen": [
		{"archetype": "weathered_ruins", "entries": ["c10_bir_waterside_weeping_willow", "c10_run_ancient_aqueduct_pier", "c10_bir_bluebell_meadow_tuft", "c10_bir_broadleaf_wood_fern_clump"]},
		{"archetype": "herb_glade", "entries": ["c3_mf_flora_ghost_orchid_indigo_cluster", "c1_flora_mistfen_glow_cattail_reed", "eco_can_wetland_willow_roots_dry_bank", "c10_bir_creekbank_sweetflag_clump"]},
		{"archetype": "wayshrine", "entries": ["c10_run_mossy_sacred_altar", "c10_run_spring_bamboo_water_basin", "c10_bir_verdant_tulip_poplar", "c5_flr_streamside_cattail_reed_bed"]},
	],
	"wildflower_meadow": [
		{"archetype": "wayshrine", "entries": ["mc_wild_wayside_shrine_kiosk", "c10_alp_cliff_welcome_pine", "c10_bir_clover_wildflower_sward", "c10_rdw_roadside_blessing_shrine"]},
		{"archetype": "weathered_ruins", "entries": ["mc_wild_ruined_archway_frame", "c8_lnd_broken_pillar_altar_knoll", "c10_bir_tiered_canopy_ancient_oak", "c10_bir_glade_white_daisy_patch"]},
		{"archetype": "herb_glade", "entries": ["c1_flora_apothecary_sage_herb_bed", "c10_bir_marigold_dandelion_tuft", "c1_flora_summer_canopy_white_oak", "c1_flora_dawn_briar_rose_bush"]},
	],
}


## Resolve the owning authored biome belt (from atlas.belts) and canonical biome_id
## for any world XZ coordinate without blocking on terrain queries.
static func resolve_biome_belt(point: Vector2, atlas: Dictionary, fallback_biome: String = "wildflower_meadow") -> Dictionary:
	var best_belt: String = ""
	var best_biome: String = fallback_biome if not fallback_biome.is_empty() else "wildflower_meadow"
	var best_ratio: float = INF
	for belt_v: Variant in (atlas.get("belts", []) as Array):
		if not (belt_v is Dictionary):
			continue
		var belt: Dictionary = belt_v as Dictionary
		var pts: Array = belt.get("points", []) as Array
		var half_w: float = maxf(float(belt.get("width_m", 1000.0)) * 0.5, 64.0)
		var min_d: float = INF
		if pts.size() == 1:
			var p0_a: Array = pts[0] as Array
			min_d = point.distance_to(Vector2(float(p0_a[0]), float(p0_a[1])))
		else:
			for i: int in range(1, pts.size()):
				var pa_a: Array = pts[i - 1] as Array
				var pb_a: Array = pts[i] as Array
				var pa := Vector2(float(pa_a[0]), float(pa_a[1]))
				var pb := Vector2(float(pb_a[0]), float(pb_a[1]))
				var closest := Geometry2D.get_closest_point_to_segment(point, pa, pb)
				min_d = minf(min_d, point.distance_to(closest))
		var ratio: float = min_d / half_w
		if ratio < best_ratio:
			best_ratio = ratio
			best_belt = str(belt.get("id", ""))
			var b_biome: String = str(belt.get("biome_id", ""))
			if not b_biome.is_empty():
				best_biome = b_biome
	if best_ratio <= 1.35 and not best_belt.is_empty():
		return {"belt_id": best_belt, "biome_id": best_biome}
	var nearest_d2: float = INF
	for site_v: Variant in (atlas.get("sites", []) as Array):
		if not (site_v is Dictionary):
			continue
		var site: Dictionary = site_v as Dictionary
		var d2: float = point.distance_squared_to(Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0))))
		if d2 < nearest_d2:
			nearest_d2 = d2
			var s_biome: String = str(site.get("biome_id", ""))
			if not s_biome.is_empty():
				best_biome = s_biome
	return {"belt_id": "", "biome_id": best_biome}


static func _resolve_poi_entry(raw_id: String, biome: String, point: Vector2) -> String:
	var entry_id: String = raw_id
	if entry_id.begins_with("@volcanic_charred_snag"):
		var snags: PackedStringArray = FloraPolicy.species_group(&"volcanic_charred_snags")
		if not snags.is_empty():
			var idx: int = 1 if entry_id.ends_with("_1") and snags.size() > 1 else 0
			entry_id = snags[idx]
		else:
			entry_id = "c10_alp_ridge_lightning_pine"
	var pzone: StringName = FloraPolicy.zone_at(point, {"biome": biome, "elevation_m": 40.0})
	return FloraPolicy.resolve_admitted_species(StringName(entry_id), StringName(biome), pzone, &"poi_setpiece")


static func wild_cluster(cell: Vector2i, seed_value: int, biome: String, belt_id: String = "") -> Array[Dictionary]:
	if FloraPolicy.owner_of(&"regional_ecotone", true, &"poi_setpiece") != &"seed_wilderness_composition":
		return []
	var mix := _cluster_mix(cell, seed_value)
	if mix < 0:
		return []
	var anchor := (Vector2(cell) + Vector2(0.5, 0.5)) * 64.0
	var angle := float((mix >> 2) % 360) * PI / 180.0
	var pool_key: String = ""
	if not belt_id.is_empty() and WILD_POI_TEMPLATES.has(belt_id):
		pool_key = belt_id
	elif WILD_POI_TEMPLATES.has(biome):
		pool_key = biome
	else:
		pool_key = "wildflower_meadow"
	var templates: Array = WILD_POI_TEMPLATES[pool_key] as Array
	var tmpl: Dictionary = templates[posmod(mix >> 9, templates.size())] as Dictionary
	var archetype: String = str(tmpl.get("archetype", "weathered_ruins"))
	var entries: Array = tmpl.get("entries", []) as Array
	var positions: Array = WILD_POI_LAYOUTS.get(archetype, [Vector2(-4, -3), Vector2(8, -5), Vector2(2, 6), Vector2(-7, 8)]) as Array
	var lots: Array[Dictionary] = []
	for i in entries.size():
		var local_pos: Vector2 = positions[i % positions.size()] as Vector2
		var point := anchor + local_pos.rotated(angle)
		var resolved_id: String = _resolve_poi_entry(str(entries[i]), biome, point)
		var lot := _lot(resolved_id, point.x, point.y, -angle + float(i) * 0.23, "wilderness")
		lot["poi_archetype"] = archetype
		lot["biome_belt"] = pool_key
		lots.append(lot)
	return lots


## Pure, config-driven roadside & bridgehead verge ecology cluster planner.
## Reads spacing, shoulder bands, hedgerow ratio, and bridgehead approach length
## from `SeedWorldgenConfig.get_section("terraces").road_verge` and filters every
## species strictly via `SeedFloraPolicy.filter_palette` / `admit`.
static func plan_road_verge_clusters(
	road_sections_list: Array,
	river_sections_list: Array,
	seed_value: int,
	biome_resolver: Callable = Callable()
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if road_sections_list.is_empty():
		return out
	var cfg: Dictionary = FloraPolicy.road_verge_config()
	var shoulder_band: Array = cfg.get("regional_shoulder_band_m", [1.8, 12.0]) as Array
	var band_min: float = float(shoulder_band[0]) if shoulder_band.size() >= 1 else 1.8
	var band_max: float = float(shoulder_band[1]) if shoulder_band.size() >= 2 else 12.0
	var bridgehead_len_m: float = float(cfg.get("bridgehead_approach_length_m", 18.0))
	var clump_spacing: Array = cfg.get("regional_clump_spacing_m", [8.0, 16.0]) as Array
	var min_clusters_per_100m: int = maxi(int(cfg.get("min_verge_clusters_per_100m", 8)), 1)
	var hedgerow_ratio: float = clampf(float(cfg.get("hedgerow_and_low_wall_ratio", 0.55)), 0.0, 1.0)
	var spacing_m: float = clampf(
		minf(float(clump_spacing[0]) if clump_spacing.size() >= 1 else 8.0, 100.0 / maxf(float(min_clusters_per_100m) * 0.5, 1.0)),
		5.5,
		16.0
	)

	var base_canopy_pool: Array = [
		"c1_flora_summer_canopy_white_oak",
		"c10_bir_tiered_canopy_ancient_oak",
		"c10_bir_mossy_old_beech_tree",
		"c10_bir_verdant_tulip_poplar",
		"eco_can_scots_pine_windswept_crown",
	]
	var base_shrub_pool: Array = [
		"eco_can_hawthorn_hedgerow_dense",
		"c10_bir_hazelnut_broadleaf_shrub",
		"c10_bir_blueberry_fruiting_bush",
		"eco_can_bramble_blackberry_thicket",
		"c10_bir_woodshade_honeysuckle_bush",
	]
	var base_ground_pool: Array = [
		"c10_bir_broadleaf_wood_fern_clump",
		"c10_bir_clover_wildflower_sward",
		"c10_bir_bluebell_meadow_tuft",
		"c10_bir_glade_white_daisy_patch",
		"c10_bir_forest_floor_moss_boulder",
	]

	var seg_i: int = 0
	for sec_v: Variant in road_sections_list:
		if not (sec_v is Dictionary):
			continue
		var sec: Dictionary = sec_v as Dictionary
		if bool(sec.get("river", false)):
			continue
		var a: Vector2 = sec.get("a", Vector2.ZERO) as Vector2
		var b: Vector2 = sec.get("b", Vector2.ZERO) as Vector2
		var seg_len: float = a.distance_to(b)
		if seg_len < 3.0:
			continue
		var dir: Vector2 = (b - a) / seg_len
		var perp := Vector2(-dir.y, dir.x)
		var side_a: Vector2 = sec.get("side_a", perp * 3.5) as Vector2
		var side_b: Vector2 = sec.get("side_b", perp * 3.5) as Vector2
		var half_w: float = maxf((side_a.length() + side_b.length()) * 0.5, 2.5)
		var steps: int = maxi(1, int(ceil(seg_len / spacing_m)))
		for si: int in range(steps):
			var t: float = (float(si) + 0.5) / float(steps)
			var center_pt: Vector2 = a.lerp(b, t)
			var is_bridgehead: bool = false
			for riv_v: Variant in river_sections_list:
				if riv_v is Dictionary:
					var riv: Dictionary = riv_v as Dictionary
					var ra: Vector2 = riv.get("a", Vector2.ZERO) as Vector2
					var rb: Vector2 = riv.get("b", Vector2.ZERO) as Vector2
					var closest_r: Vector2 = Geometry2D.get_closest_point_to_segment(center_pt, ra, rb)
					if center_pt.distance_to(closest_r) <= bridgehead_len_m:
						is_bridgehead = true
						break
			var biome_s: String = "wildflower_meadow"
			if biome_resolver.is_valid():
				var resolved_b: Variant = biome_resolver.call(center_pt)
				if not str(resolved_b).is_empty():
					biome_s = str(resolved_b)
			var biome_sn := StringName(biome_s)
			var pzone: StringName = FloraPolicy.zone_at(center_pt, {"biome": biome_s, "elevation_m": 40.0})
			var canopy_pal: Array = FloraPolicy.filter_palette(base_canopy_pool, biome_sn, pzone, &"canopy")
			var shrub_pal: Array = FloraPolicy.filter_palette(base_shrub_pool, biome_sn, pzone, &"understory")
			var ground_pal: Array = FloraPolicy.filter_palette(base_ground_pool, biome_sn, pzone, &"groundcover")

			for side_sgn: float in [-1.0, 1.0]:
				var h_base: int = seg_i * 97 + si * 31 + (7 if side_sgn > 0.0 else 13)
				var u0: float = eco_unit(seed_value, h_base, int(center_pt.x), 8311)
				var u1: float = eco_unit(seed_value, h_base, int(center_pt.y), 8317)
				var u_hedge: float = eco_unit(seed_value, h_base, si, 8329)

				# 1. Inner shoulder: hedgerow shrub or wildflower/fern clump
				var inner_lat: float = half_w + lerpf(band_min, minf(band_min + 2.8, band_max * 0.5), u0)
				var inner_pt: Vector2 = center_pt + perp * side_sgn * inner_lat
				var use_shrub: bool = u_hedge < hedgerow_ratio or is_bridgehead
				var inner_pal: Array = shrub_pal if use_shrub else ground_pal
				var inner_lyr: StringName = &"understory" if use_shrub else &"groundcover"
				var inner_id: String = str(inner_pal[posmod(h_base, inner_pal.size())])
				if FloraPolicy.admit(StringName(inner_id), biome_sn, pzone, inner_lyr):
					out.append({
						"point": inner_pt,
						"yaw": atan2(dir.x, dir.y) + (u1 - 0.5) * 0.65,
						"scale": lerpf(0.88, 1.18, u1),
						"entry_id": inner_id,
						"layer": inner_lyr,
						"biome": biome_sn,
						"zone": pzone,
						"is_bridgehead": is_bridgehead,
						"role": "bridgehead_hedgerow" if is_bridgehead else "road_verge_shrub",
					})

				# 2. Companion fern / moss boulder / wildflower tucked right beside inner shrub
				var comp_pt: Vector2 = inner_pt + dir * lerpf(-1.6, 1.6, u1) + perp * side_sgn * 0.9
				var comp_id: String = str(ground_pal[posmod(h_base + 3, ground_pal.size())])
				if FloraPolicy.admit(StringName(comp_id), biome_sn, pzone, &"groundcover"):
					out.append({
						"point": comp_pt,
						"yaw": TAU * u0,
						"scale": lerpf(0.82, 1.14, u0),
						"entry_id": comp_id,
						"layer": &"groundcover",
						"biome": biome_sn,
						"zone": pzone,
						"is_bridgehead": is_bridgehead,
						"role": "road_verge_groundcover",
					})

				# 3. Outer shoulder grouped canopy grove (2-3 clustered trees at bridgeheads / scenic intervals,
				#    never lonely single isolated trees on a bare verge)
				var emit_grove: bool = is_bridgehead or (posmod(si + seg_i + (0 if side_sgn < 0.0 else 1), 2) == 0)
				if emit_grove and not canopy_pal.is_empty():
					var tree_count: int = 3 if is_bridgehead else 2
					var outer_lat: float = half_w + lerpf(maxf(band_min + 2.8, band_max * 0.42), band_max, u1)
					var grove_center: Vector2 = center_pt + perp * side_sgn * outer_lat
					for ti: int in range(tree_count):
						var ang: float = (float(ti) / float(tree_count)) * TAU + u0 * PI
						var r_off: float = 0.0 if ti == 0 else lerpf(2.8, 4.4, eco_unit(seed_value, h_base + ti, si, 8353))
						var t_pt: Vector2 = grove_center + Vector2(cos(ang), sin(ang)) * r_off
						var closest_seg: Vector2 = Geometry2D.get_closest_point_to_segment(t_pt, a, b)
						if t_pt.distance_to(closest_seg) < half_w + band_min + 1.4:
							t_pt += perp * side_sgn * (band_min + 2.0)
						var tree_id: String = str(canopy_pal[posmod(h_base + ti, canopy_pal.size())])
						if FloraPolicy.admit(StringName(tree_id), biome_sn, pzone, &"canopy"):
							out.append({
								"point": t_pt,
								"yaw": TAU * eco_unit(seed_value, h_base + ti, si, 8369),
								"scale": lerpf(0.92, 1.24, eco_unit(seed_value, h_base + ti, si, 8377)),
								"entry_id": tree_id,
								"layer": &"canopy",
								"biome": biome_sn,
								"zone": pzone,
								"is_bridgehead": is_bridgehead,
								"role": "bridgehead_grove" if is_bridgehead else "road_verge_grove",
							})
		seg_i += 1
	return out


# ---------------------------------------------------------------------------
# BotW-Style Inhabited Monster Camps, Burrows, Dens & Lairs (11 Archetypes)
# All prop/building/furnishing IDs are strictly verified world_glb entries in
# both godot/data/world_asset_pool_v1.json and godot/data/full_catalog_registry.json.
# Roster entries use semantic species tokens so live ecology drives all creatures
# (zero static wildlife meshes). Tier scaling (T1..T3) is driven by biome
# danger_tier_weights baselines and distance from sanctuary settlements.
# ---------------------------------------------------------------------------

const MONSTER_CAMP_ARCHETYPES: Array[String] = [
	"goblin_watchtower_camp",
	"kobold_sunken_warren",
	"orc_rib_palisade_warcamp",
	"bandit_ruined_watchpost",
	"wolf_icebone_den",
	"spider_cocoon_hollow",
	"troll_slag_roost",
	"boarfolk_mud_stockade",
	"lizardfolk_fen_shrine_camp",
	"skeleton_sunken_crypt_camp",
	"drow_underdark_watch_camp",
]

const BIOME_DANGER_TIER_DEFAULTS: Dictionary = {
	"coastal_bay": 1,
	"wildflower_meadow": 1,
	"alluvial": 1,
	"whispering_forest": 2,
	"marsh_fen": 2,
	"mist_marsh": 2,
	"windward_meadows": 2,
	"eastmere_lowlands": 2,
	"silverwoods": 2,
	"eastmere_woods": 2,
	"highland_steppe": 3,
	"wind_grassland": 3,
	"windscar_prairie": 3,
	"terracotta_canyon": 3,
	"red_mesa": 3,
	"copper_uplands": 3,
	"basalt_gorge": 4,
	"alpine_snowpeak": 4,
	"snow_divide": 4,
	"white_horn_foothills": 4,
	"white_horn_range": 5,
	"deepwell": 5,
	"deepwell_subterranean": 5,
}

const LAIR_TIER_SPECS: Dictionary = {
	"T1_outpost": {
		"tier_index": 1,
		"label": "Outpost",
		"footprint_radius_m": 10.0,
		"prop_scale_factor": 0.94,
		"min_roster": 2,
		"max_roster": 3,
		"weapon_tiers": ["T0", "T1"],
		"alarm_prop_min": 1,
		"extra_props": [
			{"entry": "c9_clu_arrow_riddled_signpost", "offset": Vector2(0.0, 9.2), "yaw": 0.25, "role": "lookout_alarm"},
			{"entry": "mc_lit_camp_stake_oil_lantern", "offset": Vector2(-4.5, 6.2), "yaw": 0.0, "role": "perimeter_lamp"},
		],
		"extra_roster": [],
	},
	"T2_camp": {
		"tier_index": 2,
		"label": "Warband Camp",
		"footprint_radius_m": 16.0,
		"prop_scale_factor": 1.0,
		"min_roster": 4,
		"max_roster": 6,
		"weapon_tiers": ["T1", "T2"],
		"alarm_prop_min": 1,
		"extra_props": [
			{"entry": "mc_wild_explorer_canvas_tent", "offset": Vector2(-11.5, 3.0), "yaw": 0.85, "role": "camp_tent"},
			{"entry": "c10_frm_sharpened_stake_palisade", "offset": Vector2(11.0, 5.5), "yaw": -0.75, "role": "palisade"},
			{"entry": "c5_furn_heraldic_tapestry_polearm_rack", "offset": Vector2(-6.2, 6.5), "yaw": 0.95, "role": "weapon_rack"},
		],
		"extra_roster": [
			{"role": "archer", "tier": "T1", "anchor": "lookout"},
		],
	},
	"T3_stronghold": {
		"tier_index": 3,
		"label": "Stronghold",
		"footprint_radius_m": 24.0,
		"prop_scale_factor": 1.08,
		"min_roster": 6,
		"max_roster": 9,
		"weapon_tiers": ["T2", "T3"],
		"alarm_prop_min": 2,
		"extra_props": [
			{"entry": "c7_town_defense_woodgate_t1", "offset": Vector2(0.0, 20.5), "yaw": 0.0, "role": "stronghold_gate"},
			{"entry": "mc_wild_timber_palisade_wall", "offset": Vector2(-14.5, 14.5), "yaw": 0.65, "role": "inner_ring_palisade"},
			{"entry": "mc_wild_timber_palisade_wall", "offset": Vector2(14.5, 14.5), "yaw": -0.65, "role": "inner_ring_palisade"},
			{"entry": "c7_town_defense_watchtower_t1", "offset": Vector2(16.0, -13.0), "yaw": -0.55, "role": "stronghold_watchtower"},
			{"entry": "c10_run_stone_hand_brazier", "offset": Vector2(-5.5, 19.0), "yaw": 0.0, "role": "sanctum_brazier"},
			{"entry": "c10_run_stone_hand_brazier", "offset": Vector2(5.5, 19.0), "yaw": 0.0, "role": "sanctum_brazier"},
			{"entry": "c9_clu_snapped_banner_camp", "offset": Vector2(0.0, -15.5), "yaw": PI, "role": "inner_sanctum_banner"},
		],
		"extra_roster": [
			{"role": "drummer", "tier": "T2", "anchor": "bell"},
			{"role": "shaman", "tier": "T2", "anchor": "campfire"},
			{"role": "sentry", "tier": "T2", "anchor": "lookout"},
			{"role": "archer", "tier": "T2", "anchor": "weapon_rack"},
		],
	},
}

const CAMP_ROLE_WEAPON_DEFAULTS: Dictionary = {
	"goblin": {
		"T0": {"weapon_id": "mra_goblin_t1_jagged_shiv", "combat_set": "dagger_dual"},
		"T1": {"weapon_id": "mra_goblin_t1_jagged_shiv", "combat_set": "dagger_dual"},
		"T2": {"weapon_id": "mra_goblin_t2_rust_choppa", "combat_set": "1h_axe"},
		"T3": {"weapon_id": "mra_goblin_t3_skull_shaman_staff", "combat_set": "magic_staff"},
	},
	"kobold": {
		"T0": {"weapon_id": "mra_kobold_t1_mining_pick_spear", "combat_set": "polearm_spear"},
		"T1": {"weapon_id": "mra_kobold_t1_mining_pick_spear", "combat_set": "polearm_spear"},
		"T2": {"weapon_id": "mra_kobold_t2_candle_fuse_crossbow", "combat_set": "bow_ranged"},
		"T3": {"weapon_id": "mra_kobold_t3_geode_sapper_maul", "combat_set": "2h_hammer"},
	},
	"orc": {
		"T0": {"weapon_id": "mra_orc_t1_notched_cleaver", "combat_set": "1h_sword"},
		"T1": {"weapon_id": "mra_orc_t1_notched_cleaver", "combat_set": "1h_sword"},
		"T2": {"weapon_id": "mra_orc_t2_ironjaw_battleaxe", "combat_set": "1h_axe"},
		"T3": {"weapon_id": "mra_orc_t3_redfang_warchief_greataxe", "combat_set": "2h_greatsword"},
	},
	"boarfolk": {
		"T0": {"weapon_id": "mra_boarfolk_t1_tusk_club", "combat_set": "1h_axe"},
		"T1": {"weapon_id": "mra_boarfolk_t1_tusk_club", "combat_set": "1h_axe"},
		"T2": {"weapon_id": "c6_mhg_wep_obsidian_boar_warhammer", "combat_set": "2h_hammer"},
		"T3": {"weapon_id": "mra_boarfolk_t3_ironbound_boar_spear", "combat_set": "polearm_spear"},
	},
	"skeleton": {
		"T0": {"weapon_id": "mra_skeleton_t1_corroded_gladius", "combat_set": "1h_sword"},
		"T1": {"weapon_id": "mra_skeleton_t1_corroded_gladius", "combat_set": "1h_sword"},
		"T2": {"weapon_id": "mra_skeleton_t2_bellbronze_halberd", "combat_set": "polearm_spear"},
		"T3": {"weapon_id": "mra_skeleton_t3_crypt_warden_greatsword", "combat_set": "2h_greatsword"},
	},
	"lizardfolk": {
		"T0": {"weapon_id": "mra_lizardfolk_t1_reed_bone_harpoon", "combat_set": "polearm_spear"},
		"T1": {"weapon_id": "mra_lizardfolk_t1_reed_bone_harpoon", "combat_set": "polearm_spear"},
		"T2": {"weapon_id": "mra_lizardfolk_t2_obsidian_macuahuitl", "combat_set": "1h_sword"},
		"T3": {"weapon_id": "c11_mhg_crestlizard_venom_katana", "combat_set": "2h_greatsword"},
	},
	"bandit": {
		"T0": {"weapon_id": "mra_pirate_t1_boarding_cutlass", "combat_set": "1h_sword"},
		"T1": {"weapon_id": "mra_pirate_t1_boarding_cutlass", "combat_set": "sword_shield"},
		"T2": {"weapon_id": "rga_blacksail_boarding_greataxe", "combat_set": "2h_greatsword"},
		"T3": {"weapon_id": "c9_wpn_dawn_giltridge_longsword", "combat_set": "sword_shield"},
	},
	"ogre": {
		"T0": {"weapon_id": "c3_pi_wep_obsidian_tooth_shark_paddle_club", "combat_set": "2h_hammer"},
		"T1": {"weapon_id": "c6_mhg_wep_cragback_warhammer", "combat_set": "2h_hammer"},
		"T2": {"weapon_id": "mra_ogre_t2_ironbanded_tree_maul", "combat_set": "2h_hammer"},
		"T3": {"weapon_id": "c9_wpn_cragbone_siege_greatmaul", "combat_set": "2h_hammer"},
	},
	"troll": {
		"T0": {"weapon_id": "c6_mhg_wep_snow_ape_bone_hammer", "combat_set": "2h_hammer"},
		"T1": {"weapon_id": "c11_mhg_mossbear_paw_greatmaul", "combat_set": "2h_hammer"},
		"T2": {"weapon_id": "c11_mhg_frostshell_armadillo_shieldmaul", "combat_set": "2h_hammer"},
		"T3": {"weapon_id": "mra_troll_t3_mammoth_rib_greatclub", "combat_set": "2h_hammer"},
	},
	"vampire": {
		"T0": {"weapon_id": "c9_wpn_verdant_hollow_rapierblade", "combat_set": "1h_sword"},
		"T1": {"weapon_id": "c9_wpn_obsidian_rift_cleaver", "combat_set": "1h_sword"},
		"T2": {"weapon_id": "c11_mhg_sickletail_scorpion_saber", "combat_set": "2h_greatsword"},
		"T3": {"weapon_id": "c6_mhg_wep_gloomglow_medusa_staff", "combat_set": "magic_staff"},
	},
	"drow": {
		"T0": {"weapon_id": "mra_drow_t2_venom_curved_sabre", "combat_set": "1h_sword"},
		"T1": {"weapon_id": "mra_drow_t2_venom_curved_sabre", "combat_set": "1h_sword"},
		"T2": {"weapon_id": "rga_underdark_drow_twin_daggers", "combat_set": "dagger_dual"},
		"T3": {"weapon_id": "mra_drow_t3_spidersilk_hand_crossbow", "combat_set": "bow_ranged"},
	},
	"cinder_cult": {
		"T0": {"weapon_id": "mra_cult_t2_cinder_ritual_dagger", "combat_set": "dagger_dual"},
		"T1": {"weapon_id": "mra_cult_t2_cinder_ritual_dagger", "combat_set": "dagger_dual"},
		"T2": {"weapon_id": "mra_cult_t3_cracked_crown_censer_staff", "combat_set": "magic_staff"},
		"T3": {"weapon_id": "arc_wep_runestone_basalt_greatstaff", "combat_set": "magic_staff"},
	},
	"blacksail_pirate": {
		"T0": {"weapon_id": "mra_pirate_t1_boarding_cutlass", "combat_set": "1h_sword"},
		"T1": {"weapon_id": "mra_pirate_t1_boarding_cutlass", "combat_set": "sword_shield"},
		"T2": {"weapon_id": "rga_blacksail_boarding_greataxe", "combat_set": "2h_greatsword"},
		"T3": {"weapon_id": "rga_blacksail_boarding_greataxe", "combat_set": "2h_greatsword"},
	},
}

const MONSTER_CAMP_TEMPLATES: Dictionary = {
	"goblin_watchtower_camp": {
		"faction": "goblin_raiders",
		"diurnal_type": "diurnal",
		"alarm_radius_m": 46.0,
		"leash_radius_m": 72.0,
		"biomes": ["whispering_forest", "wildflower_meadow", "windward_meadows", "eastmere_lowlands", "silverwoods", "eastmere_woods", "alluvial"],
		"anchors": {
			"campfire": Vector2(0.0, 0.0),
			"lookout": Vector2(9.5, -7.5),
			"weapon_rack": Vector2(-5.5, 4.0),
			"burrow_entry": Vector2(-10.5, -6.0),
			"loot_chest": Vector2(4.2, 6.2),
			"bell": Vector2(9.5, -7.5),
		},
		"props": [
			{"entry": "c10_rdw_roadwatch_timber_lookout", "offset": Vector2(9.5, -7.5), "yaw": -0.6, "role": "lookout_tower"},
			{"entry": "c10_frm_sharpened_stake_palisade", "offset": Vector2(-8.0, 9.0), "yaw": 0.4, "role": "palisade"},
			{"entry": "c10_frm_sharpened_stake_palisade", "offset": Vector2(7.5, 8.8), "yaw": -0.45, "role": "palisade"},
			{"entry": "c11_trp_campfire_trivet_march_pot", "offset": Vector2(0.0, 0.0), "yaw": 0.0, "role": "campfire"},
			{"entry": "mc_wild_campfire_log_ring_kit", "offset": Vector2(1.8, -1.6), "yaw": 0.7, "role": "roast_spit"},
			{"entry": "c11_trp_portable_whetstone_forge", "offset": Vector2(-5.5, 4.0), "yaw": 1.1, "role": "weapon_rack"},
			{"entry": "mc_loot_bandit_ironbound_chest", "offset": Vector2(4.2, 6.2), "yaw": -0.8, "role": "loot_chest"},
			{"entry": "c11_trp_wounded_rest_field_cot", "offset": Vector2(-6.5, -4.5), "yaw": 0.2, "role": "sleeping_furs"},
			{"entry": "c11_col_ironthorn_oxhorn_bugle", "offset": Vector2(8.8, -6.8), "yaw": 0.0, "role": "alarm_horn"},
		],
		"roster": [
			{"species": "goblin_scavenger", "role": "scavenger", "tier": "T0", "anchor": "campfire"},
			{"species": "goblin_lookout", "role": "horn_blower", "tier": "T1", "anchor": "lookout"},
			{"species": "goblin_lookout", "role": "lookout", "tier": "T1", "anchor": "lookout"},
			{"species": "goblin_bomber", "role": "fire_bomber", "tier": "T2", "anchor": "weapon_rack"},
			{"species": "goblin_scrap_chief", "role": "chief", "tier": "T3", "anchor": "loot_chest"},
		],
		"day_night_schedule": {
			"dawn": "roast_food_at_fire",
			"morning": "sentry_lookout_scan",
			"afternoon": "campfire_banter",
			"dusk": "roast_food_at_fire",
			"night": "warm_hands_at_fire",
			"midnight": "sentry_doze_nod",
			"weather_rain": "cower_in_rain_shelter",
			"weather_storm": "cower_in_rain_shelter",
		},
	},
	"kobold_sunken_warren": {
		"faction": "kobold_delvers",
		"diurnal_type": "nocturnal",
		"alarm_radius_m": 40.0,
		"leash_radius_m": 64.0,
		"biomes": ["terracotta_canyon", "basalt_gorge", "red_mesa", "copper_uplands"],
		"anchors": {
			"campfire": Vector2(0.0, 0.0),
			"lookout": Vector2(7.0, -5.0),
			"weapon_rack": Vector2(-4.8, 3.2),
			"burrow_entry": Vector2(-8.2, -5.8),
			"loot_chest": Vector2(5.4, 4.8),
			"bell": Vector2(3.0, -6.5),
		},
		"props": [
			{"entry": "c6_enc_collapsed_mine", "offset": Vector2(-8.2, -5.8), "yaw": 0.4, "role": "burrow_shelter"},
			{"entry": "c6_lab_campfire_supply_niche", "offset": Vector2(0.0, 0.0), "yaw": 0.0, "role": "campfire"},
			{"entry": "c8_lnd_half_buried_bronze_bell", "offset": Vector2(3.0, -6.5), "yaw": 0.2, "role": "warning_bell"},
			{"entry": "c11_trp_campfire_trivet_march_pot", "offset": Vector2(1.4, 1.5), "yaw": 0.5, "role": "march_pot"},
			{"entry": "c11_trp_portable_whetstone_forge", "offset": Vector2(-4.8, 3.2), "yaw": 0.9, "role": "weapon_rack"},
			{"entry": "mc_loot_bandit_ironbound_chest", "offset": Vector2(5.4, 4.8), "yaw": -1.0, "role": "loot_chest"},
			{"entry": "c10_frm_sharpened_stake_palisade", "offset": Vector2(7.5, -2.5), "yaw": 1.35, "role": "palisade"},
		],
		"roster": [
			{"species": "kobold_scout", "role": "scout", "tier": "T0", "anchor": "lookout"},
			{"species": "kobold_scout", "role": "horn_blower", "tier": "T1", "anchor": "bell"},
			{"species": "kobold_sapper", "role": "sapper", "tier": "T2", "anchor": "weapon_rack"},
			{"species": "kobold_shaman", "role": "shaman", "tier": "T2", "anchor": "campfire"},
			{"species": "kobold_overseer", "role": "chief", "tier": "T3", "anchor": "burrow_entry"},
		],
		"day_night_schedule": {
			"dawn": "retreat_to_burrow",
			"morning": "retreat_to_burrow",
			"afternoon": "sentry_doze_nod",
			"dusk": "roast_food_at_fire",
			"night": "sentry_lookout_scan",
			"midnight": "campfire_banter",
			"weather_rain": "cower_in_rain_shelter",
			"weather_storm": "retreat_to_burrow",
		},
	},
	"orc_rib_palisade_warcamp": {
		"faction": "orc_warband",
		"diurnal_type": "diurnal",
		"alarm_radius_m": 54.0,
		"leash_radius_m": 82.0,
		"biomes": ["highland_steppe", "wind_grassland", "windscar_prairie", "white_horn_foothills"],
		"anchors": {
			"campfire": Vector2(0.0, 0.0),
			"lookout": Vector2(10.5, -8.0),
			"weapon_rack": Vector2(-6.0, 5.5),
			"burrow_entry": Vector2(-9.5, -7.5),
			"loot_chest": Vector2(6.5, 6.0),
			"bell": Vector2(8.0, 1.5),
		},
		"props": [
			{"entry": "mc_wild_bandit_hide_leanto", "offset": Vector2(-9.5, -7.5), "yaw": 0.6, "role": "war_leanto"},
			{"entry": "mc_wild_wooden_watchtower_post", "offset": Vector2(8.5, -6.5), "yaw": -0.5, "role": "watch_scaffold"},
			{"entry": "mc_wild_timber_palisade_wall", "offset": Vector2(-8.8, 9.8), "yaw": 0.35, "role": "palisade"},
			{"entry": "mc_wild_timber_palisade_wall", "offset": Vector2(8.2, 9.5), "yaw": -0.35, "role": "palisade"},
			{"entry": "mc_wild_campfire_log_ring_kit", "offset": Vector2(0.0, 0.0), "yaw": 0.0, "role": "campfire"},
			{"entry": "c6_homeland_orc_horn_totem_post", "offset": Vector2(10.5, -8.0), "yaw": 0.2, "role": "totem_post"},
			{"entry": "c11_trp_portable_whetstone_forge", "offset": Vector2(-6.0, 5.5), "yaw": 1.2, "role": "weapon_rack"},
			{"entry": "mc_loot_bandit_ironbound_chest", "offset": Vector2(6.5, 6.0), "yaw": -0.7, "role": "loot_chest"},
			{"entry": "c11_col_bronze_chime_bellrack", "offset": Vector2(8.0, 1.5), "yaw": 0.0, "role": "war_drum_rack"},
		],
		"roster": [
			{"species": "orc_raider", "role": "grunt", "tier": "T0", "anchor": "campfire"},
			{"species": "orc_raider", "role": "fire_bomber", "tier": "T1", "anchor": "weapon_rack"},
			{"species": "orc_drummer", "role": "drummer", "tier": "T2", "anchor": "bell"},
			{"species": "orc_shaman", "role": "shaman", "tier": "T2", "anchor": "burrow_entry"},
			{"species": "orc_warchief", "role": "chief", "tier": "T3", "anchor": "lookout"},
		],
		"day_night_schedule": {
			"dawn": "roast_food_at_fire",
			"morning": "sentry_lookout_scan",
			"afternoon": "point_and_taunt",
			"dusk": "celebrate_chest_beat",
			"night": "campfire_banter",
			"midnight": "warm_hands_at_fire",
			"weather_rain": "cower_in_rain_shelter",
			"weather_storm": "cower_in_rain_shelter",
		},
	},
	"bandit_ruined_watchpost": {
		"faction": "road_bandits",
		"diurnal_type": "crepuscular",
		"alarm_radius_m": 50.0,
		"leash_radius_m": 78.0,
		"biomes": ["wildflower_meadow", "highland_steppe", "coastal_bay", "alluvial", "windward_meadows"],
		"anchors": {
			"campfire": Vector2(0.0, 0.0),
			"lookout": Vector2(9.2, -6.4),
			"weapon_rack": Vector2(-5.2, 4.4),
			"burrow_entry": Vector2(-8.0, -6.2),
			"loot_chest": Vector2(5.0, 5.2),
			"bell": Vector2(9.2, -6.4),
		},
		"props": [
			{"entry": "mc_wild_bandit_hide_leanto", "offset": Vector2(-8.0, -6.2), "yaw": 0.45, "role": "ruined_watchpost"},
			{"entry": "mc_wild_campfire_log_ring_kit", "offset": Vector2(0.0, 0.0), "yaw": 0.0, "role": "campfire"},
			{"entry": "mc_wild_wooden_watchtower_post", "offset": Vector2(9.2, -6.4), "yaw": -0.7, "role": "lookout_tower"},
			{"entry": "c9_clu_arrow_riddled_signpost", "offset": Vector2(2.4, 8.8), "yaw": 0.3, "role": "warning_sign"},
			{"entry": "c6_enc_stolen_tax_chest", "offset": Vector2(5.0, 5.2), "yaw": -0.4, "role": "loot_chest"},
			{"entry": "c11_trp_portable_whetstone_forge", "offset": Vector2(-5.2, 4.4), "yaw": 1.0, "role": "weapon_rack"},
			{"entry": "c11_trp_wounded_rest_field_cot", "offset": Vector2(-6.2, -1.8), "yaw": 0.1, "role": "sleeping_furs"},
		],
		"roster": [
			{"species": "bandit_ambusher", "role": "ambusher", "tier": "T0", "anchor": "weapon_rack"},
			{"species": "bandit_ambusher", "role": "scout", "tier": "T1", "anchor": "campfire"},
			{"species": "bandit_lookout", "role": "horn_blower", "tier": "T1", "anchor": "lookout"},
			{"species": "bandit_sapper", "role": "sapper", "tier": "T2", "anchor": "burrow_entry"},
			{"species": "bandit_captain", "role": "chief", "tier": "T3", "anchor": "loot_chest"},
		],
		"day_night_schedule": {
			"dawn": "warm_hands_at_fire",
			"morning": "sentry_doze_nod",
			"afternoon": "campfire_banter",
			"dusk": "sentry_lookout_scan",
			"night": "roast_food_at_fire",
			"midnight": "sentry_lookout_scan",
			"weather_rain": "cower_in_rain_shelter",
			"weather_storm": "cower_in_rain_shelter",
		},
	},
	"wolf_icebone_den": {
		"faction": "frost_wolf_pack",
		"diurnal_type": "nocturnal",
		"alarm_radius_m": 44.0,
		"leash_radius_m": 76.0,
		"biomes": ["alpine_snowpeak", "snow_divide", "white_horn_range", "white_horn_foothills"],
		"anchors": {
			"campfire": Vector2(0.0, 0.0),
			"lookout": Vector2(8.0, -5.5),
			"weapon_rack": Vector2(-3.5, 4.0),
			"burrow_entry": Vector2(-6.5, -5.2),
			"loot_chest": Vector2(3.8, 4.5),
			"bell": Vector2(8.0, -5.5),
		},
		"props": [
			{"entry": "c6_enc_clear_beast_den", "offset": Vector2(-6.5, -5.2), "yaw": 0.5, "role": "icebone_den"},
			{"entry": "c10_alp_snowclad_granite_megalith", "offset": Vector2(8.0, -5.5), "yaw": -0.4, "role": "ridge_lookout"},
			{"entry": "c10_dsv_bleached_bone_sand_mound", "offset": Vector2(3.8, 4.5), "yaw": 0.8, "role": "bone_scatter"},
			{"entry": "c10_dsv_bleached_bone_sand_mound", "offset": Vector2(-3.5, 4.0), "yaw": -1.1, "role": "bone_scatter"},
			{"entry": "c8_lnd_snowridge_wayfinder_cairn", "offset": Vector2(0.0, 0.0), "yaw": 0.15, "role": "den_marker"},
			{"entry": "c8_lnd_boulder_windbreak_hollow", "offset": Vector2(-8.2, 2.2), "yaw": 0.9, "role": "shelter_hollow"},
		],
		"roster": [
			{"species": "tundra_wolf", "role": "scout", "tier": "T0", "anchor": "lookout"},
			{"species": "grey_wolf", "role": "ambusher", "tier": "T0", "anchor": "weapon_rack"},
			{"species": "tundra_wolf", "role": "den_mother", "tier": "T2", "anchor": "burrow_entry"},
			{"species": "frost_wolf_alpha", "role": "alpha", "tier": "T3", "anchor": "lookout"},
		],
		"day_night_schedule": {
			"dawn": "retreat_to_burrow",
			"morning": "sentry_doze_nod",
			"afternoon": "sentry_doze_nod",
			"dusk": "sentry_lookout_scan",
			"night": "point_and_taunt",
			"midnight": "sentry_lookout_scan",
			"weather_rain": "cower_in_rain_shelter",
			"weather_storm": "retreat_to_burrow",
		},
	},
	"spider_cocoon_hollow": {
		"faction": "venomsilk_brood",
		"diurnal_type": "nocturnal",
		"alarm_radius_m": 38.0,
		"leash_radius_m": 62.0,
		"biomes": ["whispering_forest", "marsh_fen", "mist_marsh", "eastmere_woods", "silverwoods"],
		"anchors": {
			"campfire": Vector2(0.0, 0.0),
			"lookout": Vector2(6.5, -5.0),
			"weapon_rack": Vector2(-4.5, 4.2),
			"burrow_entry": Vector2(-6.0, -5.0),
			"loot_chest": Vector2(4.2, 4.8),
			"bell": Vector2(6.5, -5.0),
		},
		"props": [
			{"entry": "c11_mhb_trk_venomsilk_cocoon_hollow", "offset": Vector2(0.0, 0.0), "yaw": 0.25, "role": "cocoon_hollow"},
			{"entry": "c6_enc_clear_beast_den", "offset": Vector2(-6.0, -5.0), "yaw": -0.3, "role": "brood_burrow"},
			{"entry": "c10_dsv_bleached_bone_sand_mound", "offset": Vector2(4.2, 4.8), "yaw": 1.4, "role": "prey_remains"},
			{"entry": "c1_flora_mistfen_glow_cattail_reed", "offset": Vector2(6.5, -5.0), "yaw": 0.0, "role": "biolume_marker"},
			{"entry": "c9_clu_bell_hung_withered_altar", "offset": Vector2(-4.5, 4.2), "yaw": 0.7, "role": "web_anchor"},
		],
		"roster": [
			{"species": "venomsilk_spider", "role": "ambusher", "tier": "T0", "anchor": "weapon_rack"},
			{"species": "venomsilk_spider", "role": "ambusher", "tier": "T1", "anchor": "lookout"},
			{"species": "biolume_spider", "role": "shaman", "tier": "T2", "anchor": "campfire"},
			{"species": "brood_widow", "role": "alpha", "tier": "T3", "anchor": "burrow_entry"},
		],
		"day_night_schedule": {
			"dawn": "retreat_to_burrow",
			"morning": "retreat_to_burrow",
			"afternoon": "sentry_doze_nod",
			"dusk": "sentry_lookout_scan",
			"night": "inspect_bait_food",
			"midnight": "sentry_lookout_scan",
			"weather_rain": "retreat_to_burrow",
			"weather_storm": "retreat_to_burrow",
		},
	},
	"troll_slag_roost": {
		"faction": "crag_trolls",
		"diurnal_type": "diurnal",
		"alarm_radius_m": 56.0,
		"leash_radius_m": 84.0,
		"biomes": ["basalt_gorge", "terracotta_canyon", "copper_uplands", "white_horn_range"],
		"anchors": {
			"campfire": Vector2(0.0, 0.0),
			"lookout": Vector2(8.6, -6.6),
			"weapon_rack": Vector2(-5.4, 5.2),
			"burrow_entry": Vector2(-7.8, -6.8),
			"loot_chest": Vector2(5.8, 5.4),
			"bell": Vector2(8.6, -6.6),
		},
		"props": [
			{"entry": "c8_lnd_basalt_pillar_cluster", "offset": Vector2(8.6, -6.6), "yaw": 0.4, "role": "slag_roost"},
			{"entry": "c11_trp_magma_shield_basalt_shelter", "offset": Vector2(-7.8, -6.8), "yaw": 0.65, "role": "cave_shelter"},
			{"entry": "c6_enc_clear_beast_den", "offset": Vector2(0.0, 0.0), "yaw": 0.0, "role": "lair_heart"},
			{"entry": "c10_dsv_bleached_bone_sand_mound", "offset": Vector2(5.8, 5.4), "yaw": -0.5, "role": "bone_trophy"},
			{"entry": "c10_dsv_obsidian_blade_cluster", "offset": Vector2(-5.4, 5.2), "yaw": 1.1, "role": "rock_ammo_pile"},
			{"entry": "c10_dsv_basalt_hex_column_cluster", "offset": Vector2(-2.2, 8.2), "yaw": -0.8, "role": "perch_crag"},
		],
		"roster": [
			{"species": "crag_troll", "role": "grunt", "tier": "T1", "anchor": "weapon_rack"},
			{"species": "ogre_brute", "role": "alpha", "tier": "T2", "anchor": "lookout"},
			{"species": "slag_troll_chief", "role": "chief", "tier": "T3", "anchor": "burrow_entry"},
		],
		"day_night_schedule": {
			"dawn": "warm_hands_at_fire",
			"morning": "sentry_lookout_scan",
			"afternoon": "celebrate_chest_beat",
			"dusk": "roast_food_at_fire",
			"night": "sentry_doze_nod",
			"midnight": "retreat_to_burrow",
			"weather_rain": "cower_in_rain_shelter",
			"weather_storm": "retreat_to_burrow",
		},
	},
	"boarfolk_mud_stockade": {
		"faction": "boarfolk_clan",
		"diurnal_type": "diurnal",
		"alarm_radius_m": 48.0,
		"leash_radius_m": 76.0,
		"biomes": ["whispering_forest", "marsh_fen", "mist_marsh", "eastmere_woods", "wildflower_meadow", "alluvial"],
		"anchors": {
			"campfire": Vector2(0.0, 0.0),
			"lookout": Vector2(9.0, -6.2),
			"weapon_rack": Vector2(-5.6, 4.4),
			"burrow_entry": Vector2(-8.8, -6.0),
			"loot_chest": Vector2(5.2, 5.4),
			"bell": Vector2(7.6, 1.8),
		},
		"props": [
			{"entry": "c9_blp_deepwell_outpost_stockade", "offset": Vector2(-8.8, -6.0), "yaw": 0.45, "role": "mud_stockade"},
			{"entry": "mc_wild_timber_palisade_wall", "offset": Vector2(-7.8, 8.6), "yaw": 0.35, "role": "palisade"},
			{"entry": "c8_dwb_mech_bonespike_corral_palisade", "offset": Vector2(7.8, 8.2), "yaw": -0.4, "role": "bonespike_palisade"},
			{"entry": "c11_trp_campfire_trivet_march_pot", "offset": Vector2(0.0, 0.0), "yaw": 0.0, "role": "campfire"},
			{"entry": "mc_wild_campfire_log_ring_kit", "offset": Vector2(1.8, -1.5), "yaw": 0.65, "role": "roast_spit"},
			{"entry": "c11_trp_portable_whetstone_forge", "offset": Vector2(-5.6, 4.4), "yaw": 1.05, "role": "weapon_rack"},
			{"entry": "c6_homeland_orc_horn_totem_post", "offset": Vector2(9.0, -6.2), "yaw": 0.15, "role": "totem_post"},
			{"entry": "mc_loot_bandit_ironbound_chest", "offset": Vector2(5.2, 5.4), "yaw": -0.6, "role": "loot_chest"},
			{"entry": "c10_dsv_bubbling_ash_mud_pot", "offset": Vector2(-3.2, -5.0), "yaw": 0.2, "role": "mud_pit"},
			{"entry": "c11_col_ironthorn_oxhorn_bugle", "offset": Vector2(7.6, 1.8), "yaw": 0.0, "role": "alarm_horn"},
		],
		"roster": [
			{"species": "boarfolk_grunt", "role": "grunt", "tier": "T0", "anchor": "campfire"},
			{"species": "boarfolk_scout", "role": "horn_blower", "tier": "T1", "anchor": "bell"},
			{"species": "boarfolk_brute", "role": "sapper", "tier": "T2", "anchor": "weapon_rack"},
			{"species": "boarfolk_shaman", "role": "shaman", "tier": "T2", "anchor": "burrow_entry"},
			{"species": "boarfolk_chief", "role": "chief", "tier": "T3", "anchor": "lookout"},
		],
		"day_night_schedule": {
			"dawn": "roast_food_at_fire",
			"morning": "sentry_lookout_scan",
			"afternoon": "celebrate_chest_beat",
			"dusk": "roast_food_at_fire",
			"night": "campfire_banter",
			"midnight": "sentry_doze_nod",
			"weather_rain": "cower_in_rain_shelter",
			"weather_storm": "cower_in_rain_shelter",
		},
	},
	"lizardfolk_fen_shrine_camp": {
		"faction": "lizardfolk_fen_brood",
		"diurnal_type": "crepuscular",
		"alarm_radius_m": 44.0,
		"leash_radius_m": 70.0,
		"biomes": ["marsh_fen", "mist_marsh", "coastal_bay", "alluvial"],
		"anchors": {
			"campfire": Vector2(0.0, 0.0),
			"lookout": Vector2(8.4, -5.8),
			"weapon_rack": Vector2(-5.0, 4.2),
			"burrow_entry": Vector2(-8.2, -5.6),
			"loot_chest": Vector2(4.8, 5.2),
			"bell": Vector2(6.8, 2.2),
		},
		"props": [
			{"entry": "c8_lnd_vine_hermit_grotto", "offset": Vector2(-8.2, -5.6), "yaw": 0.4, "role": "marsh_grotto"},
			{"entry": "c8_lnd_woodland_hunter_lean_to", "offset": Vector2(8.4, -5.8), "yaw": -0.5, "role": "marsh_leanto"},
			{"entry": "c10_udk_ruin_dugout_mooring_post", "offset": Vector2(0.0, 9.8), "yaw": 0.0, "role": "dugout_landing"},
			{"entry": "c10_run_mossy_sacred_altar", "offset": Vector2(-2.2, -2.8), "yaw": 0.15, "role": "fen_shrine"},
			{"entry": "c1_flora_mistfen_glow_cattail_reed", "offset": Vector2(5.4, 7.2), "yaw": 0.0, "role": "biolume_marker"},
			{"entry": "c10_run_spring_bamboo_water_basin", "offset": Vector2(-5.0, 4.2), "yaw": 0.85, "role": "weapon_rack"},
			{"entry": "mc_wild_campfire_log_ring_kit", "offset": Vector2(0.0, 0.0), "yaw": 0.0, "role": "campfire"},
			{"entry": "c11_col_bronze_chime_bellrack", "offset": Vector2(6.8, 2.2), "yaw": -0.2, "role": "alarm_chime"},
			{"entry": "c9_clu_triple_locked_iron_chest", "offset": Vector2(4.8, 5.2), "yaw": -0.7, "role": "loot_chest"},
			{"entry": "c6_enc_fog_guide_lantern", "offset": Vector2(1.8, 8.6), "yaw": 0.0, "role": "shrine_lantern"},
		],
		"roster": [
			{"species": "lizardfolk_stalker", "role": "scout", "tier": "T0", "anchor": "lookout"},
			{"species": "lizardfolk_stalker", "role": "horn_blower", "tier": "T1", "anchor": "bell"},
			{"species": "lizardfolk_skirmisher", "role": "ambusher", "tier": "T1", "anchor": "weapon_rack"},
			{"species": "lizardfolk_shaman", "role": "shaman", "tier": "T2", "anchor": "campfire"},
			{"species": "lizardfolk_chief", "role": "chief", "tier": "T3", "anchor": "burrow_entry"},
		],
		"day_night_schedule": {
			"dawn": "sentry_lookout_scan",
			"morning": "campfire_banter",
			"afternoon": "sentry_doze_nod",
			"dusk": "roast_food_at_fire",
			"night": "sentry_lookout_scan",
			"midnight": "warm_hands_at_fire",
			"weather_rain": "campfire_banter",
			"weather_storm": "retreat_to_burrow",
		},
	},
	"skeleton_sunken_crypt_camp": {
		"faction": "sunken_crypt_dead",
		"diurnal_type": "nocturnal",
		"alarm_radius_m": 46.0,
		"leash_radius_m": 72.0,
		"biomes": ["marsh_fen", "mist_marsh", "eastmere_woods", "basalt_gorge", "whispering_forest", "windscar_prairie"],
		"anchors": {
			"campfire": Vector2(0.0, 0.0),
			"lookout": Vector2(8.6, -6.0),
			"weapon_rack": Vector2(-5.4, 4.0),
			"burrow_entry": Vector2(-8.6, -6.2),
			"loot_chest": Vector2(5.2, 5.0),
			"bell": Vector2(0.0, -3.6),
		},
		"props": [
			{"entry": "c9_clu_bell_hung_withered_altar", "offset": Vector2(0.0, -3.6), "yaw": 0.0, "role": "crypt_altar"},
			{"entry": "c10_run_sunken_stairwell_mouth", "offset": Vector2(-8.6, -6.2), "yaw": 0.5, "role": "burrow_stairwell"},
			{"entry": "c10_run_half_sunken_stone_gate", "offset": Vector2(0.0, 9.2), "yaw": 0.0, "role": "crypt_gate"},
			{"entry": "c10_run_broken_pillar_colonnade", "offset": Vector2(8.6, -6.0), "yaw": -0.6, "role": "ruined_colonnade"},
			{"entry": "c10_run_stone_hand_brazier", "offset": Vector2(-3.2, 2.2), "yaw": 0.0, "role": "sanctum_brazier"},
			{"entry": "mc_lit_plaza_tripod_iron_brazier", "offset": Vector2(3.2, 2.2), "yaw": 0.0, "role": "campfire"},
			{"entry": "c10_dsv_bleached_bone_sand_mound", "offset": Vector2(-5.4, 4.0), "yaw": 0.85, "role": "weapon_rack"},
			{"entry": "c9_exh_behemoth_skull_plinth", "offset": Vector2(6.8, 1.5), "yaw": -0.3, "role": "ossuary_plinth"},
			{"entry": "c9_clu_triple_locked_iron_chest", "offset": Vector2(5.2, 5.0), "yaw": -0.9, "role": "loot_chest"},
			{"entry": "c8_lnd_half_buried_bronze_bell", "offset": Vector2(3.0, -7.2), "yaw": 0.3, "role": "warning_bell"},
		],
		"roster": [
			{"species": "zombie_shambler", "role": "grunt", "tier": "T0", "anchor": "campfire"},
			{"species": "skeleton_sentry", "role": "lookout", "tier": "T1", "anchor": "lookout"},
			{"species": "skeleton_sentry", "role": "horn_blower", "tier": "T1", "anchor": "bell"},
			{"species": "skeleton_warden", "role": "shaman", "tier": "T2", "anchor": "weapon_rack"},
			{"species": "skeleton_crypt_lord", "role": "chief", "tier": "T3", "anchor": "burrow_entry"},
		],
		"day_night_schedule": {
			"dawn": "retreat_to_burrow",
			"morning": "sentry_doze_nod",
			"afternoon": "sentry_doze_nod",
			"dusk": "sentry_lookout_scan",
			"night": "sentry_lookout_scan",
			"midnight": "point_and_taunt",
			"weather_rain": "sentry_lookout_scan",
			"weather_storm": "retreat_to_burrow",
		},
	},
	"drow_underdark_watch_camp": {
		"faction": "drow_deepwatch",
		"diurnal_type": "nocturnal",
		"alarm_radius_m": 52.0,
		"leash_radius_m": 80.0,
		"biomes": ["deepwell", "deepwell_subterranean", "basalt_gorge", "terracotta_canyon", "white_horn_range", "alpine_snowpeak"],
		"anchors": {
			"campfire": Vector2(0.0, 0.0),
			"lookout": Vector2(9.2, -6.5),
			"weapon_rack": Vector2(-5.5, 4.4),
			"burrow_entry": Vector2(-8.8, -6.2),
			"loot_chest": Vector2(5.4, 5.2),
			"bell": Vector2(7.8, 1.6),
		},
		"props": [
			{"entry": "mc_wild_deepwell_dungeon_gate", "offset": Vector2(-8.8, -6.2), "yaw": 0.45, "role": "drow_adit_gate"},
			{"entry": "c10_run_stone_hand_brazier", "offset": Vector2(0.0, 0.0), "yaw": 0.0, "role": "campfire"},
			{"entry": "c8_lnd_vine_hermit_grotto", "offset": Vector2(9.2, -6.5), "yaw": -0.55, "role": "silk_watch_grotto"},
			{"entry": "c10_udk_ruin_drow_wrought_waylamp", "offset": Vector2(2.6, 8.2), "yaw": 0.0, "role": "drow_waylamp"},
			{"entry": "c10_udk_fungi_lantern_glow_cluster", "offset": Vector2(-3.4, 6.8), "yaw": 0.3, "role": "biolume_marker"},
			{"entry": "c10_udk_cryst_amethyst_slant_cluster", "offset": Vector2(7.8, 1.6), "yaw": -0.4, "role": "crystal_alarm"},
			{"entry": "c10_udk_cryst_magnetite_dark_spire", "offset": Vector2(-6.6, 0.5), "yaw": 0.9, "role": "underdark_spire"},
			{"entry": "mc_lit_plaza_tripod_iron_brazier", "offset": Vector2(2.4, -2.6), "yaw": 0.0, "role": "sanctum_brazier"},
			{"entry": "c11_trp_portable_whetstone_forge", "offset": Vector2(-5.5, 4.4), "yaw": 1.1, "role": "weapon_rack"},
			{"entry": "c9_clu_triple_locked_iron_chest", "offset": Vector2(5.4, 5.2), "yaw": -0.75, "role": "loot_chest"},
		],
		"roster": [
			{"species": "drow_sentry", "role": "scout", "tier": "T0", "anchor": "lookout"},
			{"species": "drow_scout", "role": "horn_blower", "tier": "T1", "anchor": "bell"},
			{"species": "drow_assassin", "role": "ambusher", "tier": "T2", "anchor": "weapon_rack"},
			{"species": "drow_weaver", "role": "shaman", "tier": "T2", "anchor": "campfire"},
			{"species": "drow_matron_captain", "role": "chief", "tier": "T3", "anchor": "burrow_entry"},
		],
		"day_night_schedule": {
			"dawn": "retreat_to_burrow",
			"morning": "retreat_to_burrow",
			"afternoon": "sentry_doze_nod",
			"dusk": "sentry_lookout_scan",
			"night": "campfire_banter",
			"midnight": "sentry_lookout_scan",
			"weather_rain": "cower_in_rain_shelter",
			"weather_storm": "retreat_to_burrow",
		},
	},
}


static func select_monster_camp_archetype(biome: String, belt_id: String, seed_mix: int) -> String:
	var pool: Array[String] = []
	for arch: String in MONSTER_CAMP_ARCHETYPES:
		var tmpl: Dictionary = MONSTER_CAMP_TEMPLATES[arch] as Dictionary
		var biomes: Array = tmpl.get("biomes", []) as Array
		if biome in biomes or (not belt_id.is_empty() and belt_id in biomes):
			pool.append(arch)
	if pool.is_empty():
		pool.assign(MONSTER_CAMP_ARCHETYPES)
	return pool[posmod(seed_mix, pool.size())]


static func resolve_lair_tier(
	biome: String,
	center_xz: Vector2,
	seed_mix: int,
	atlas: Dictionary = {},
	danger_tier_override: int = -1,
	forced_tier: String = ""
) -> Dictionary:
	var base_danger: int = int(BIOME_DANGER_TIER_DEFAULTS.get(biome, 2))
	var nearest_dist_m: float = center_xz.length()
	var sites: Array = atlas.get("sites", []) as Array
	if not sites.is_empty():
		nearest_dist_m = INF
		for s_v: Variant in sites:
			if s_v is Dictionary:
				var s: Dictionary = s_v as Dictionary
				var sxz := Vector2(float(s.get("x", 0.0)), float(s.get("z", 0.0)))
				nearest_dist_m = minf(nearest_dist_m, center_xz.distance_to(sxz))
	var dist_mod: int = 0
	if nearest_dist_m < 900.0:
		dist_mod = -1
	elif nearest_dist_m >= 4500.0:
		dist_mod = 2
	elif nearest_dist_m >= 2200.0:
		dist_mod = 1
	var danger_tier: int = clampi(base_danger + dist_mod, 1, 5)
	if danger_tier_override >= 0:
		danger_tier = clampi(danger_tier_override, 0, 5)
	elif not forced_tier.is_empty():
		match forced_tier:
			"T1_outpost":
				danger_tier = 1
			"T2_camp":
				danger_tier = clampi(danger_tier, 2, 3)
			"T3_stronghold":
				danger_tier = clampi(danger_tier, 4, 5)
	var lair_tier: String = forced_tier if LAIR_TIER_SPECS.has(forced_tier) else (
		"T1_outpost" if danger_tier <= 1 else ("T2_camp" if danger_tier <= 3 else "T3_stronghold")
	)
	var spec: Dictionary = LAIR_TIER_SPECS[lair_tier] as Dictionary
	return {
		"lair_tier": lair_tier,
		"danger_tier": danger_tier,
		"tier_index": int(spec.get("tier_index", 1)),
		"footprint_radius_m": float(spec.get("footprint_radius_m", 16.0)),
		"sanctuary_distance_m": snappedf(nearest_dist_m if is_finite(nearest_dist_m) else 0.0, 0.1),
		"seed_roll": posmod(seed_mix, 100),
	}


static func _camp_species_family(species_token: String, archetype: String) -> String:
	var tok: String = ("%s %s" % [species_token, archetype]).to_lower()
	for fam: String in ["goblin", "kobold", "orc", "boarfolk", "skeleton", "zombie", "lizardfolk", "bandit", "ogre", "troll", "drow", "vampire", "cinder_cult", "blacksail_pirate", "wolf", "spider"]:
		if tok.contains(fam):
			if fam == "zombie":
				return "skeleton"
			return fam
	return "goblin"


static func _clamp_weapon_tier_for_lair(raw_tier: String, lair_tier: String) -> String:
	match lair_tier:
		"T1_outpost":
			return "T1" if raw_tier in ["T1", "T2", "T3"] else "T0"
		"T3_stronghold":
			return "T3" if raw_tier in ["T2", "T3"] else "T2"
		_:
			return "T2" if raw_tier in ["T2", "T3"] else "T1"


static func resolve_camp_member_weapon(species_token: String, role: String, tier: String, archetype: String) -> Dictionary:
	var fam: String = _camp_species_family(species_token, archetype)
	if fam == "wolf" or fam == "spider":
		return {"weapon_id": "", "combat_set": ""}
	var role_l: String = role.to_lower()
	if role_l == "shaman":
		var staff_id: String = "c9_wpn_silvermirror_moonwood_staff" if tier in ["T2", "T3"] else "c11_mhg_burrower_amethyst_staff"
		return {"weapon_id": staff_id, "combat_set": "magic_staff"}
	if role_l == "archer":
		var bow_id: String = "c11_mhg_windblade_wyvern_greatbow" if tier == "T3" else ("c9_wpn_emeraldbough_recurve_longbow" if tier == "T2" else "c2_wep_emeraldbough_heartwood_longbow")
		return {"weapon_id": bow_id, "combat_set": "bow_ranged"}
	var fam_map: Dictionary = CAMP_ROLE_WEAPON_DEFAULTS.get(fam, CAMP_ROLE_WEAPON_DEFAULTS["goblin"]) as Dictionary
	var wrec: Dictionary = fam_map.get(tier, fam_map.get("T0", {})) as Dictionary
	return {
		"weapon_id": str(wrec.get("weapon_id", "")),
		"combat_set": str(wrec.get("combat_set", "")),
	}


static func _tier_to_rank_id(tier: String, role: String) -> String:
	var role_l: String = role.to_lower()
	if role_l in ["chief", "alpha", "lord", "captain"] or tier == "T3":
		return "boss" if tier == "T3" else "elite"
	if tier == "T2" or role_l in ["shaman", "drummer", "fire_bomber", "sapper", "den_mother"]:
		return "elite"
	if tier == "T1":
		return "normal"
	return "fodder"


static func monster_camp(
	cell: Vector2i,
	seed_value: int,
	biome: String,
	belt_id: String = "",
	ground_y: float = 0.0,
	forced_archetype: String = "",
	forced_tier: String = "",
	atlas: Dictionary = {},
	exclude_lair_ids: Array = [],
	ground_sampler: Callable = Callable()
) -> Dictionary:
	var mix: int = ((cell.x * 73856093) ^ (cell.y * 19349663) ^ (seed_value * 83492791)) & 0x7fffffff
	mix = ((mix ^ (mix >> 16)) * 2246822519) & 0x7fffffff
	var archetype: String = forced_archetype if MONSTER_CAMP_TEMPLATES.has(forced_archetype) \
		else select_monster_camp_archetype(biome, belt_id, mix >> 3)
	var tmpl: Dictionary = MONSTER_CAMP_TEMPLATES[archetype] as Dictionary
	var center_xz := (Vector2(cell) + Vector2(0.5, 0.5)) * 64.0
	var angle: float = float((mix >> 5) % 360) * PI / 180.0
	var camp_id: String = "camp_%s_%d_%d" % [archetype, cell.x, cell.y]

	var tier_info: Dictionary = resolve_lair_tier(biome, center_xz, mix >> 7, atlas, -1, forced_tier)
	var lair_tier: String = str(tier_info.get("lair_tier", "T2_camp"))
	var danger_tier: int = int(tier_info.get("danger_tier", 2))
	var tier_spec: Dictionary = LAIR_TIER_SPECS[lair_tier] as Dictionary
	var radius_m: float = float(tier_spec.get("footprint_radius_m", 16.0))
	var radius_scale: float = radius_m / 16.0
	var prop_scale: float = float(tier_spec.get("prop_scale_factor", 1.0))

	var anchors_raw: Dictionary = tmpl.get("anchors", {}) as Dictionary
	var world_anchors: Dictionary = {}
	for ak: Variant in anchors_raw.keys():
		var off: Vector2 = (anchors_raw[ak] as Vector2) * radius_scale
		var wp2: Vector2 = center_xz + off.rotated(angle)
		world_anchors[str(ak)] = Vector3(wp2.x, ground_y, wp2.y)

	# Drive live 3D camp props from the authoritative 27-variant SeedLayoutTemplateLibrary
	# lair spec for this hostile faction (structures, totems, barricades, perimeter arcs,
	# patrol anchors, and loot/clue sockets), with legacy template fallback only if unloaded.
	var lair_faction_id: String = str(CAMP_ARCHETYPE_TO_LAIR_FACTION.get(archetype, select_lair_faction_for_biome(biome, mix)))
	var lair_plan: Dictionary = build_lair_layout_plan(
		lair_faction_id,
		biome,
		center_xz,
		mix,
		angle,
		exclude_lair_ids,
		ground_sampler
	)
	var lair_variant_id: String = str(lair_plan.get("lair_variant_id", ""))
	var props_out: Array[Dictionary] = []
	var variant_lots: Array = lair_plan.get("lots", []) as Array
	if not variant_lots.is_empty():
		for vl_v: Variant in variant_lots:
			if not (vl_v is Dictionary):
				continue
			var vl: Dictionary = (vl_v as Dictionary).duplicate(true)
			vl["camp_id"] = camp_id
			vl["archetype"] = archetype
			vl["lair_tier"] = lair_tier
			props_out.append(vl)
	else:
		var base_props: Array = tmpl.get("props", []) as Array
		var max_base_props: int = mini(base_props.size(), 5) if lair_tier == "T1_outpost" else base_props.size()
		for pi: int in range(max_base_props):
			var p: Dictionary = base_props[pi] as Dictionary
			var p_off: Vector2 = (p.get("offset", Vector2.ZERO) as Vector2) * radius_scale
			var p_w2: Vector2 = center_xz + p_off.rotated(angle)
			var eid: String = str(p.get("entry", ""))
			var lot := _lot(eid, p_w2.x, p_w2.y, float(p.get("yaw", 0.0)) - angle, str(p.get("role", "camp_prop")))
			lot["asset_id"] = eid
			lot["offset"] = p_off
			lot["scale"] = prop_scale
			lot["camp_id"] = camp_id
			lot["archetype"] = archetype
			lot["lair_tier"] = lair_tier
			props_out.append(lot)
		for ep_raw: Variant in (tier_spec.get("extra_props", []) as Array):
			if not (ep_raw is Dictionary):
				continue
			var ep: Dictionary = ep_raw as Dictionary
			var ep_off: Vector2 = ep.get("offset", Vector2.ZERO) as Vector2
			var ep_w2: Vector2 = center_xz + ep_off.rotated(angle)
			var ep_id: String = str(ep.get("entry", ""))
			var ep_lot := _lot(ep_id, ep_w2.x, ep_w2.y, float(ep.get("yaw", 0.0)) - angle, str(ep.get("role", "camp_prop")))
			ep_lot["asset_id"] = ep_id
			ep_lot["offset"] = ep_off
			ep_lot["scale"] = prop_scale
			ep_lot["camp_id"] = camp_id
			ep_lot["archetype"] = archetype
			ep_lot["lair_tier"] = lair_tier
			props_out.append(ep_lot)

	var min_roster: int = int(tier_spec.get("min_roster", 2))
	var max_roster: int = int(tier_spec.get("max_roster", 6))
	var desired_roster: int = clampi(min_roster + posmod(mix >> 11, (max_roster - min_roster) + 1), min_roster, max_roster)
	var base_roster: Array = tmpl.get("roster", []) as Array
	var extra_roster: Array = tier_spec.get("extra_roster", []) as Array
	var roster_candidates: Array[Dictionary] = []
	for br: Variant in base_roster:
		if br is Dictionary:
			roster_candidates.append((br as Dictionary).duplicate(true))
	var fallback_species: String = str((base_roster[0] as Dictionary).get("species", "goblin_scavenger")) if not base_roster.is_empty() else "goblin_scavenger"
	for er: Variant in extra_roster:
		if er is Dictionary:
			var er_copy: Dictionary = (er as Dictionary).duplicate(true)
			if not er_copy.has("species"):
				er_copy["species"] = fallback_species
			roster_candidates.append(er_copy)
	# Ensure T3 strongholds reach desired_roster cleanly even when base roster is compact.
	var guard_idx: int = 0
	while roster_candidates.size() < desired_roster and not base_roster.is_empty():
		var src_m: Dictionary = (base_roster[guard_idx % base_roster.size()] as Dictionary).duplicate(true)
		roster_candidates.append(src_m)
		guard_idx += 1

	var roster_out: Array[Dictionary] = []
	var take_count: int = mini(desired_roster, roster_candidates.size())
	for idx: int in range(take_count):
		var r: Dictionary = roster_candidates[idx] as Dictionary
		var sp_tok: String = str(r.get("species", fallback_species))
		var r_role: String = str(r.get("role", "grunt"))
		var r_tier: String = _clamp_weapon_tier_for_lair(str(r.get("tier", "T0")), lair_tier)
		var a_key: String = str(r.get("anchor", "campfire"))
		var a_pos: Vector3 = world_anchors.get(a_key, Vector3(center_xz.x, ground_y, center_xz.y)) as Vector3
		var jitter_ang: float = angle + float(idx) * 1.17
		var w_info: Dictionary = resolve_camp_member_weapon(sp_tok, r_role, r_tier, archetype)
		roster_out.append({
			"actor_id": "%s_m%02d" % [camp_id, idx],
			"species": sp_tok,
			"role": r_role,
			"rank_id": _tier_to_rank_id(r_tier, r_role),
			"tier": r_tier,
			"weapon_id": str(w_info.get("weapon_id", "")),
			"combat_set": str(w_info.get("combat_set", "")),
			"anchor": a_key,
			"anchor_pos": a_pos + Vector3(cos(jitter_ang) * 1.8, 0.0, sin(jitter_ang) * 1.8),
		})

	var patrol_anchors_world: Array = lair_plan.get("patrol_anchors_world", []) as Array
	var patrol_loop: Array[Vector3] = []
	if not patrol_anchors_world.is_empty():
		for pa_v: Variant in patrol_anchors_world:
			if pa_v is Dictionary and (pa_v as Dictionary).get("world_pos", null) is Vector3:
				var p3: Vector3 = (pa_v as Dictionary)["world_pos"] as Vector3
				patrol_loop.append(Vector3(p3.x, p3.y if ground_sampler.is_valid() else ground_y, p3.z))
	else:
		var patrol_r: float = maxf(radius_m * 0.9, float(tmpl.get("alarm_radius_m", 44.0)) * 0.45)
		for pi: int in range(4):
			var pa: float = angle + float(pi) * (PI * 0.5)
			patrol_loop.append(Vector3(center_xz.x + cos(pa) * patrol_r, ground_y, center_xz.y + sin(pa) * patrol_r))

	return {
		"camp_id": camp_id,
		"archetype": archetype,
		"faction": str(tmpl.get("faction", "goblin_raiders")),
		"lair_variant_id": lair_variant_id,
		"lair_faction_id": str(lair_plan.get("lair_faction_id", lair_faction_id)),
		"hostile_mob_profile_id": str(lair_plan.get("hostile_mob_profile_id", lair_faction_id)),
		"rig_domain": str(lair_plan.get("rig_domain", "creature_bespoke")),
		"allow_v7_human_rig": bool(lair_plan.get("allow_v7_human_rig", false)),
		"hostile_squad_roles": (lair_plan.get("hostile_squad_roles", []) as Array).duplicate(true),
		"camp_behavior_profile": str(lair_plan.get("camp_behavior_profile", "")),
		"alarm_horn_enabled": bool(lair_plan.get("alarm_horn_enabled", true)),
		"night_activity_bias": str(lair_plan.get("night_activity_bias", "diurnal")),
		"lair_layout_archetype": str(lair_plan.get("lair_layout_archetype", "")),
		"biome_id": biome,
		"lair_tier": lair_tier,
		"danger_tier": danger_tier,
		"footprint_radius_m": maxf(radius_m, float(lair_plan.get("radius_m", radius_m))),
		"enclosure_radius_m": float(lair_plan.get("enclosure_radius_m", radius_m)),
		"camp_clearing_radius_m": float(lair_plan.get("camp_clearing_radius_m", radius_m + 2.5)),
		"perimeter_style": str(lair_plan.get("perimeter_style", "spiked_palisade")),
		"entrance_dir_xz": lair_plan.get("entrance_dir_xz", Vector2(sin(angle), cos(angle)).normalized()),
		"diurnal_type": str(tmpl.get("diurnal_type", "diurnal")),
		"center": Vector3(center_xz.x, ground_y, center_xz.y),
		"yaw_rad": angle,
		"alarm_radius_m": float(tmpl.get("alarm_radius_m", 46.0)) * (0.85 if lair_tier == "T1_outpost" else (1.2 if lair_tier == "T3_stronghold" else 1.0)),
		"leash_radius_m": float(tmpl.get("leash_radius_m", 72.0)) * (0.9 if lair_tier == "T1_outpost" else (1.18 if lair_tier == "T3_stronghold" else 1.0)),
		"campfire_pos": world_anchors.get("campfire", Vector3(center_xz.x, ground_y, center_xz.y)),
		"lookout_pos": world_anchors.get("lookout", Vector3(center_xz.x, ground_y, center_xz.y)),
		"weapon_rack_pos": world_anchors.get("weapon_rack", Vector3(center_xz.x, ground_y, center_xz.y)),
		"burrow_entry_pos": world_anchors.get("burrow_entry", Vector3(center_xz.x, ground_y, center_xz.y)),
		"loot_chest_pos": world_anchors.get("loot_chest", Vector3(center_xz.x, ground_y, center_xz.y)),
		"bell_pos": world_anchors.get("bell", Vector3(center_xz.x, ground_y, center_xz.y)),
		"props": props_out,
		"roster": roster_out,
		"day_night_schedule": (tmpl.get("day_night_schedule", {}) as Dictionary).duplicate(true),
		"patrol_loop": patrol_loop,
		"zones": lair_plan.get("zones", {}),
		"terrain_slope_limits": lair_plan.get("terrain_slope_limits", {}),
		"placements": lair_plan.get("placements", []),
		"patrol_anchors_world": patrol_anchors_world,
		"loot_and_clue_sockets_world": lair_plan.get("loot_and_clue_sockets_world", []),
	}


static func monster_camps_for_atlas(atlas: Dictionary, seed_value: int) -> Array[Dictionary]:
	# Guaranteed deterministic continental set spanning all 11 archetypes & ALL 9 hostile
	# factions positioned inside the R2 frontier belt beside continental trade corridors
	# (strictly off sanctuaries) with anti-clone variant selection across lairs.
	var anchors: Array[Dictionary] = [
		{"arch": "goblin_watchtower_camp", "cell": Vector2i(28, -14), "biome": "whispering_forest", "y": 24.0},
		{"arch": "kobold_sunken_warren", "cell": Vector2i(-46, -18), "biome": "terracotta_canyon", "y": 78.0},
		{"arch": "orc_rib_palisade_warcamp", "cell": Vector2i(-51, -34), "biome": "highland_steppe", "y": 108.0},
		{"arch": "bandit_ruined_watchpost", "cell": Vector2i(-20, -11), "biome": "wildflower_meadow", "y": 31.0},
		{"arch": "wolf_icebone_den", "cell": Vector2i(-42, -70), "biome": "alpine_snowpeak", "y": 366.0},
		{"arch": "spider_cocoon_hollow", "cell": Vector2i(27, -6), "biome": "marsh_fen", "y": 15.0},
		{"arch": "troll_slag_roost", "cell": Vector2i(-96, -44), "biome": "basalt_gorge", "y": 116.0},
		{"arch": "boarfolk_mud_stockade", "cell": Vector2i(34, -18), "biome": "whispering_forest", "y": 28.0},
		{"arch": "lizardfolk_fen_shrine_camp", "cell": Vector2i(29, -2), "biome": "marsh_fen", "y": 14.0},
		{"arch": "skeleton_sunken_crypt_camp", "cell": Vector2i(41, -22), "biome": "eastmere_woods", "y": 49.0},
		{"arch": "drow_underdark_watch_camp", "cell": Vector2i(-66, -32), "biome": "deepwell_subterranean", "y": 92.0},
	]
	var sites: Array = atlas.get("sites", []) as Array
	var rivers: Array = atlas.get("rivers", []) as Array
	var out: Array[Dictionary] = []
	var used_lair_variants: Array[String] = []
	for spec: Dictionary in anchors:
		var cell: Vector2i = spec["cell"] as Vector2i
		for shift_try: int in range(12):
			var cxz: Vector2 = (Vector2(cell) + Vector2(0.5, 0.5)) * 64.0
			var too_close: bool = false
			for s_v: Variant in sites:
				if s_v is Dictionary:
					var s: Dictionary = s_v as Dictionary
					var sxz := Vector2(float(s.get("x", 0.0)), float(s.get("z", 0.0)))
					var min_d: float = float(s.get("radius_m", 140.0)) + 120.0
					if cxz.distance_to(sxz) < min_d:
						too_close = true
						break
			if not too_close:
				for r_v: Variant in rivers:
					if not (r_v is Dictionary):
						continue
					var rpts: Array = (r_v as Dictionary).get("points", []) as Array
					for rpi: int in range(rpts.size() - 1):
						var pa_v: Variant = rpts[rpi]
						var pb_v: Variant = rpts[rpi + 1]
						if pa_v is Array and pb_v is Array and (pa_v as Array).size() >= 2 and (pb_v as Array).size() >= 2:
							var ra := Vector2(float((pa_v as Array)[0]), float((pa_v as Array)[1]))
							var rb := Vector2(float((pb_v as Array)[0]), float((pb_v as Array)[1]))
							var cp: Vector2 = Geometry2D.get_closest_point_to_segment(cxz, ra, rb)
							if cxz.distance_to(cp) < 96.0:
								too_close = true
								break
					if too_close:
						break
			if not too_close:
				break
			var step_sign_x: int = -1 if (shift_try % 2 == 0) else 1
			cell += Vector2i(step_sign_x * (3 + shift_try), -2 - (shift_try % 3))
		var cdict: Dictionary = monster_camp(
			cell,
			seed_value,
			str(spec["biome"]),
			"",
			float(spec["y"]),
			str(spec["arch"]),
			"",
			atlas,
			used_lair_variants
		)
		var lvid: String = str(cdict.get("lair_variant_id", ""))
		if not lvid.is_empty() and not used_lair_variants.has(lvid):
			used_lair_variants.append(lvid)
		out.append(cdict)
	return out


# ---------------------------------------------------------------------------
# M2-09 ecological bands. Operation-for-operation mirror of the authoritative
# rust/seed_core/src/ecology_bands.rs (hash, value noise, classifier, ecotone
# blend, slot demand, synthetic reference source, chunk planner and canonical
# SHA-256 digest). Edit both files together and keep ECO_PARITY_DIGESTS equal
# to the Rust SYNTHETIC_PARITY_DIGESTS.
# ---------------------------------------------------------------------------

enum Canopy { OPEN, FOREST_INTERIOR, WOODLAND_EDGE, TREELINE_TAPER, RIDGE_KRUMMHOLZ, RIPARIAN_GALLERY, EXCLUDED }
enum Ground { BARE, SHADED_FERN_SHRUB, MEADOW_TUSSOCK, CLIFF_TOE_MOSS_SCREE, RIPARIAN_REED_SEDGE, ALPINE_CUSHION,
	TILLED, PAVED_CLEAR }
enum Lithic { NONE, CLIFF_FACE, TALUS_SCREE, BASALT_LEDGE, KARST_PAVEMENT, GEOTHERMAL_SINTER }
enum Agrarian { NONE, CROP_ROWS, HEDGEROW, STONE_WALL, IRRIGATION_DITCH, PASTURE_MARGIN }
enum Exclusion { NONE, SETTLEMENT_PAD, ROAD_CORRIDOR, WATERBED }
enum Band { PAVED_CLEAR, WATERBED, CLIFF_FACE, GEOTHERMAL, SCREE, FARMLAND, FOREST_INTERIOR, WOODLAND_EDGE,
	TREELINE, RIPARIAN, ALPINE, OPEN_MEADOW }
enum Layer { CANOPY, UNDERSTORY, GROUNDCOVER, LITHIC, AGRARIAN, LOCAL_DETAIL }
enum Size { SMALL, MEDIUM, LARGE }
enum Grounding { ROOTED_UPRIGHT, SLOPE_ALIGNED, EMBEDDED_ROCK, CONFORM_FLAT }
enum Settlement { NONE, TOWN, CAPITAL }

const ECO_SCHEMA_VERSION := 1
const ECO_CHUNK_M := 64.0
const ECO_LATTICE_M := 8.0
const ECO_LATTICE_NODES := 9
const ECO_CLIFF_SLOPE_DEG := 34.0
const ECO_TALUS_SLOPE_DEG := 24.0
const ECO_FARM_MAX_SLOPE_DEG := 12.0
const ECO_ROAD_CORRIDOR_M := 2.5
const ECO_ROAD_CANOPY_M := 6.0
const ECO_ROAD_FARM_M := 4.0
const ECO_WATERBED_M := 0.06
const ECO_SHORE_RUN := 6.0
const ECO_SETTLEMENT_CANOPY_SKIRT_M := 36.0
const ECO_SETTLEMENT_SKIRT_M := 40.0
const ECO_PARCEL_LENGTH_M := 36.0
const ECO_PARCEL_WIDTH_M := 28.0
const ECO_PARCEL_BORDER_M := 1.6
const ECO_CROP_ROW_M := 2.4
const ECO_FARM_INNER_M := 12.0
const ECO_FARM_PARCEL_OUTER_M := 210.0
const ECO_FARM_PASTURE_OUTER_M := 260.0
const ECO_FAR_M := 1.0e6
const ECO_MASK32 := 0xffffffff
const ECO_RAD_TO_DEG := 57.29577951308232
const ECO_HALF_PI := 1.5707963267948966

# LandformSurface lithology codes and macro zone bits (world_gen::landforms).
const LITH_LIMESTONE := 0
const LITH_BASALT := 1
const LITH_GRANITE := 2
const LITH_SHALE := 3
const LITH_SANDSTONE := 4
const LITH_ALLUVIUM := 5
const LITH_SCREE := 6
const LITH_COASTAL_CLIFF := 7
const LITH_SCORIA := 8
const LITH_SULFUR_CRUST := 9
const LITH_IMPACT_BRECCIA := 10
const LITH_IMPACT_EJECTA := 11
const ZONE_THICK_RIM_CREST := 1 << 25
const ZONE_TALUS_EJECTA_APRON := 1 << 28
const ZONE_ACTIVE_THERMAL_OR_RAY := 1 << 31

const HABITAT_SHADED := 1 << 0
const HABITAT_EXPOSED := 1 << 1
const HABITAT_WET := 1 << 2
const HABITAT_DRY := 1 << 3
const HABITAT_ROCKY := 1 << 4
const HABITAT_CULTIVATED := 1 << 5
const HABITAT_EDGE := 1 << 6
const HABITAT_RIDGE := 1 << 7
const HABITAT_CLIFF_TOE := 1 << 8
const HABITAT_ALPINE := 1 << 9
const HABITAT_RIPARIAN := 1 << 10
const HABITAT_ROADSIDE := 1 << 11
const HABITAT_SKIRT := 1 << 12
const HABITAT_GEOTHERMAL := 1 << 13

# MultiBiomeId code order.
const B_COASTAL := 0
const B_MEADOW := 1
const B_FOREST := 2
const B_CANYON := 3
const B_STEPPE := 4
const B_BASALT := 5
const B_ALPINE := 6
const B_MARSH := 7
const ECO_BIOMES := ["coastal_bay", "wildflower_meadow", "whispering_forest", "terracotta_canyon",
	"highland_steppe", "basalt_gorge", "alpine_snowpeak", "marsh_fen"]
const ECO_CATALOG_BIOMES := ["coastal_harbor", "emerald_forest", "emerald_forest", "arid_desert",
	"steppe_grassland", "volcanic_ash", "highland_alpine", "emerald_forest"]
const ECO_CANOPY_POTENTIAL := [0.22, 0.30, 0.82, 0.06, 0.18, 0.03, 0.36, 0.40]
const ECO_BIOME_MOISTURE := [0.62, 0.50, 0.66, 0.18, 0.32, 0.24, 0.45, 0.82]
const ECO_DEFAULT_LITHOLOGY := [LITH_COASTAL_CLIFF, LITH_ALLUVIUM, LITH_ALLUVIUM, LITH_SANDSTONE, LITH_SHALE,
	LITH_BASALT, LITH_GRANITE, LITH_ALLUVIUM]
const LAYER_NAMES := ["canopy", "understory", "groundcover", "lithic", "agrarian", "local_detail"]
const LAYER_STRIDE_M := [8.0, 4.0, 4.0, 8.0, 4.0, 32.0]
const SIZE_NAMES := ["small", "medium", "large"]
const GROUNDING_NAMES := ["rooted_upright", "slope_aligned", "embedded_rock", "conform_flat"]
const BAND_NAMES := ["paved_clear", "waterbed", "cliff_face", "geothermal", "scree", "farmland",
	"forest_interior", "woodland_edge", "treeline", "riparian", "alpine", "open_meadow"]
const CANOPY_NAMES := ["open", "forest_interior", "woodland_edge", "treeline_taper", "ridge_krummholz",
	"riparian_gallery", "excluded"]
const GROUND_NAMES := ["bare", "shaded_fern_shrub", "meadow_tussock", "cliff_toe_moss_scree",
	"riparian_reed_sedge", "alpine_cushion", "tilled", "paved_clear"]
const LITHIC_NAMES := ["none", "cliff_face", "talus_scree", "basalt_ledge", "karst_pavement", "geothermal_sinter"]
const AGRARIAN_NAMES := ["none", "crop_rows", "hedgerow", "stone_wall", "irrigation_ditch", "pasture_margin"]
const DETAIL_FAMILIES := ["coastal", "erosion", "glacial", "hydrothermal", "impact", "karst", "volcanic"]

const ECO_PARITY_SEED := 20261224
const ECO_PARITY_CHUNKS := [Vector2i(0, 0), Vector2i(29, -17), Vector2i(27, -11), Vector2i(29, -12), Vector2i(-3, 14)]
const ECO_PARITY_DIGESTS := [
	"1b369906e063e26a4e9d6db1fac57e969c7a2dd6613323396cbf1d271a2eb2eb",
	"fba9f0559bae5e0a0b0215be961e4226aca3de8deb391368784bff5eaa5ec18f",
	"c0ab4baa727ab0fd02c7b9a7f919fc934f376b699ea5816ee53111263def16dc",
	"772861ec7371db65cac06f4928643d40c9d49e71495ef1aeda1120146af14ebb",
	"7a07fc0717cd02d5c6d575d63416f95038ba28732fdda8b2aa4e20a0cafbaf6f",
]

const SYN_TOWN_CELL_M := 1536.0
const SYN_TOWN_RADIUS_M := 72.0
const SYN_ROAD_HALF_WIDTH_M := 4.0
const SYN_ROAD_REACH_M := 700.0


static func eco_mix32(value: int) -> int:
	var h := value & ECO_MASK32
	h ^= h >> 16
	h = (h * 0x7feb352d) & ECO_MASK32
	h ^= h >> 15
	h = (h * 0x5bd1e995) & ECO_MASK32
	h ^= h >> 13
	return h


## Seed-locked lattice hash. Multipliers stay below 2^31 so the signed 64-bit
## products never overflow; negative coordinates contribute their low 32 bits.
static func eco_hash(seed_value: int, a: int, b: int, salt: int) -> int:
	var h := eco_mix32((seed_value & ECO_MASK32) ^ 0x9e3779b9)
	h = eco_mix32(h ^ ((seed_value >> 32) & ECO_MASK32))
	h = eco_mix32(h ^ (a & ECO_MASK32))
	h = eco_mix32((h + (b & ECO_MASK32)) & ECO_MASK32)
	return eco_mix32(h ^ ((salt * 0x2c1b3c6d) & ECO_MASK32))


static func eco_unit(seed_value: int, a: int, b: int, salt: int) -> float:
	return float(eco_hash(seed_value, a, b, salt) >> 8) / 16777216.0


static func eco_smooth(edge0: float, edge1: float, x: float) -> float:
	var t := clampf((x - edge0) / (edge1 - edge0), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


static func eco_value_noise(seed_value: int, x: float, z: float, salt: int) -> float:
	var fx := floorf(x)
	var fz := floorf(z)
	var ix := int(fx)
	var iz := int(fz)
	var tx := x - fx
	var tz := z - fz
	var sx := tx * tx * (3.0 - 2.0 * tx)
	var sz := tz * tz * (3.0 - 2.0 * tz)
	var a := eco_unit(seed_value, ix, iz, salt)
	var b := eco_unit(seed_value, ix + 1, iz, salt)
	var c := eco_unit(seed_value, ix, iz + 1, salt)
	var d := eco_unit(seed_value, ix + 1, iz + 1, salt)
	var ab := a + (b - a) * sx
	var cd := c + (d - c) * sx
	return ab + (cd - ab) * sz


static func _eco_atan_unit(x: float) -> float:
	var x2 := x * x
	return x * (0.9998660 + x2 * (-0.3302995 + x2 * (0.1801410 + x2 * (-0.0851330 + x2 * 0.0208351))))


## Polynomial atan(grade) in degrees; pure arithmetic matches Rust bit for bit.
static func eco_slope_deg_from_grade(grade: float) -> float:
	var g := absf(grade)
	var radians := _eco_atan_unit(g) if g <= 1.0 else ECO_HALF_PI - _eco_atan_unit(1.0 / g)
	return radians * ECO_RAD_TO_DEG


static func _eco_quantize(value: float, scale: float) -> int:
	return int(floorf(value * scale + 0.5))


static func _eco_lerp(a: float, b: float, t: float) -> float:
	return a + (b - a) * t


static func eco_biome_code(id: String) -> int:
	return ECO_BIOMES.find(id)


static func eco_remote_context() -> Dictionary:
	return {"road": ECO_FAR_M, "water": ECO_FAR_M, "settlement": ECO_FAR_M, "settlement_kind": Settlement.NONE,
		"sx": 0.0, "sz": 0.0, "settlement_key": 0, "axis_x": 1.0, "axis_z": 0.0, "paved": false}


## Classifier input: terrain facts, context clearances, slope and cliff proximity.
static func eco_site(x: float, z: float, terrain: Dictionary, context: Dictionary, slope: float,
		cliff: float) -> Dictionary:
	var site := terrain.duplicate()
	site.merge(context, true)
	site.x = x
	site.z = z
	site.slope = slope
	site.cliff = cliff
	return site


static func eco_water_clearance(site: Dictionary) -> float:
	var freeboard := maxf(float(site.height) - float(site.water_surface), 0.0)
	return minf(float(site.water), freeboard * ECO_SHORE_RUN)


static func _eco_farmable(biome: int) -> bool:
	return biome in [B_COASTAL, B_MEADOW, B_FOREST, B_STEPPE, B_MARSH]


## Single band stack (mirror of ecology_bands::classify_bands).
static func eco_classify_bands(site: Dictionary, seed_value: int) -> Dictionary:
	var x: float = site.x
	var z: float = site.z
	var height: float = site.height
	var slope: float = site.slope
	var moisture: float = site.moisture
	var lithology: int = site.lithology
	var mask: int = site.mask
	var biome: int = site.biome
	var road: float = site.road
	var settlement: float = site.settlement
	var water_clearance := eco_water_clearance(site)
	var exclusion := Exclusion.NONE
	if site.paved or settlement < 0.0:
		exclusion = Exclusion.SETTLEMENT_PAD
	elif road < ECO_ROAD_CORRIDOR_M:
		exclusion = Exclusion.ROAD_CORRIDOR
	elif height < float(site.water_surface) + ECO_WATERBED_M or water_clearance < 1.0:
		exclusion = Exclusion.WATERBED
	var wet := 1.0 - eco_smooth(1.0, 18.0, water_clearance)
	var cold := 1.0 - eco_smooth(-4.0, 3.0, float(site.temperature))
	var open := exclusion == Exclusion.NONE
	var thermal := lithology == LITH_SULFUR_CRUST or (mask & ZONE_ACTIVE_THERMAL_OR_RAY) != 0
	var talus_zone := lithology == LITH_SCREE or (mask & ZONE_TALUS_EJECTA_APRON) != 0
	var lithic := Lithic.NONE
	if not open:
		lithic = Lithic.NONE
	elif slope >= ECO_CLIFF_SLOPE_DEG:
		lithic = Lithic.CLIFF_FACE
	elif thermal:
		lithic = Lithic.GEOTHERMAL_SINTER
	elif slope >= ECO_TALUS_SLOPE_DEG or talus_zone or float(site.cliff) >= ECO_CLIFF_SLOPE_DEG:
		lithic = Lithic.TALUS_SCREE
	elif (lithology == LITH_BASALT or lithology == LITH_SCORIA) and slope >= 10.0:
		lithic = Lithic.BASALT_LEDGE
	elif lithology == LITH_LIMESTONE and slope < 14.0 and moisture < 0.55 \
			and eco_value_noise(seed_value, x / 48.0, z / 48.0, 31) > 0.58:
		lithic = Lithic.KARST_PAVEMENT
	var agrarian := Agrarian.NONE
	if not open or int(site.settlement_kind) == Settlement.NONE or lithic != Lithic.NONE \
			or slope > ECO_FARM_MAX_SLOPE_DEG or road < ECO_ROAD_FARM_M or water_clearance < 6.0 \
			or settlement < ECO_FARM_INNER_M or settlement > ECO_FARM_PASTURE_OUTER_M or not _eco_farmable(biome):
		agrarian = Agrarian.NONE
	elif settlement > ECO_FARM_PARCEL_OUTER_M:
		agrarian = Agrarian.PASTURE_MARGIN
	else:
		var dx: float = x - float(site.sx)
		var dz: float = z - float(site.sz)
		var ax: float = site.axis_x
		var az: float = site.axis_z
		var u := dx * ax + dz * az
		var v := dz * ax - dx * az
		var pu := floorf(u / ECO_PARCEL_LENGTH_M)
		var pv := floorf(v / ECO_PARCEL_WIDTH_M)
		var lu := u - pu * ECO_PARCEL_LENGTH_M
		var lv := v - pv * ECO_PARCEL_WIDTH_M
		var parcel := eco_hash(seed_value, int(pu) + int(site.settlement_key), int(pv), 51)
		var border := minf(minf(minf(lu, ECO_PARCEL_LENGTH_M - lu), lv), ECO_PARCEL_WIDTH_M - lv)
		if border < ECO_PARCEL_BORDER_M:
			if lv < ECO_PARCEL_BORDER_M and (parcel & 4) != 0 and moisture >= 0.35:
				agrarian = Agrarian.IRRIGATION_DITCH
			elif biome == B_STEPPE or biome == B_COASTAL:
				agrarian = Agrarian.STONE_WALL
			else:
				agrarian = Agrarian.HEDGEROW
		elif (parcel & 3) == 0:
			agrarian = Agrarian.PASTURE_MARGIN
		else:
			agrarian = Agrarian.CROP_ROWS
	var secondary_weight: float = site.secondary_weight
	var potential: float = float(ECO_CANOPY_POTENTIAL[biome]) * (1.0 - secondary_weight) \
		+ float(ECO_CANOPY_POTENTIAL[int(site.secondary)]) * secondary_weight
	var canopy := Canopy.OPEN
	if not open or lithic in [Lithic.CLIFF_FACE, Lithic.GEOTHERMAL_SINTER, Lithic.KARST_PAVEMENT, Lithic.TALUS_SCREE]:
		canopy = Canopy.EXCLUDED
	elif (biome == B_BASALT or biome == B_CANYON) and moisture < 0.3 \
			and (lithology == LITH_BASALT or lithology == LITH_SCORIA or lithology == LITH_SANDSTONE):
		canopy = Canopy.EXCLUDED
	elif agrarian != Agrarian.NONE or cold >= 0.999 or road < ECO_ROAD_CANOPY_M \
			or settlement < ECO_SETTLEMENT_CANOPY_SKIRT_M:
		canopy = Canopy.OPEN
	elif wet > 0.35 and moisture >= 0.42:
		canopy = Canopy.RIPARIAN_GALLERY
	elif (mask & ZONE_THICK_RIM_CREST) != 0 or (slope >= 22.0 and cold > 0.35):
		canopy = Canopy.RIDGE_KRUMMHOLZ
	elif cold > 0.0:
		canopy = Canopy.TREELINE_TAPER
	else:
		var grove := eco_value_noise(seed_value, x / 96.0, z / 96.0, 21)
		var density := potential * (0.35 + 1.15 * grove)
		if density >= 0.62:
			canopy = Canopy.FOREST_INTERIOR
		elif density >= 0.30:
			canopy = Canopy.WOODLAND_EDGE
	var canopy_density := 0.0
	match canopy:
		Canopy.FOREST_INTERIOR:
			canopy_density = 0.78
		Canopy.WOODLAND_EDGE:
			canopy_density = 0.36
		Canopy.TREELINE_TAPER:
			canopy_density = 0.30 * (1.0 - cold)
		Canopy.RIDGE_KRUMMHOLZ:
			canopy_density = 0.22
		Canopy.RIPARIAN_GALLERY:
			canopy_density = 0.48
	var ground := Ground.MEADOW_TUSSOCK
	if exclusion == Exclusion.SETTLEMENT_PAD or exclusion == Exclusion.ROAD_CORRIDOR:
		ground = Ground.PAVED_CLEAR
	elif exclusion == Exclusion.WATERBED:
		ground = Ground.BARE
	elif lithic == Lithic.CLIFF_FACE or lithic == Lithic.GEOTHERMAL_SINTER:
		ground = Ground.BARE
	elif lithic == Lithic.TALUS_SCREE or lithic == Lithic.KARST_PAVEMENT:
		ground = Ground.CLIFF_TOE_MOSS_SCREE
	elif agrarian in [Agrarian.CROP_ROWS, Agrarian.IRRIGATION_DITCH, Agrarian.STONE_WALL]:
		ground = Ground.TILLED
	elif cold > 0.5:
		ground = Ground.ALPINE_CUSHION
	elif wet > 0.4 or (biome == B_MARSH and moisture > 0.6):
		ground = Ground.RIPARIAN_REED_SEDGE
	elif canopy in [Canopy.FOREST_INTERIOR, Canopy.WOODLAND_EDGE, Canopy.RIPARIAN_GALLERY]:
		ground = Ground.SHADED_FERN_SHRUB
	elif lithic == Lithic.BASALT_LEDGE:
		ground = Ground.CLIFF_TOE_MOSS_SCREE
	var band := Band.OPEN_MEADOW
	if exclusion == Exclusion.SETTLEMENT_PAD or exclusion == Exclusion.ROAD_CORRIDOR:
		band = Band.PAVED_CLEAR
	elif exclusion == Exclusion.WATERBED:
		band = Band.WATERBED
	elif lithic == Lithic.CLIFF_FACE:
		band = Band.CLIFF_FACE
	elif lithic == Lithic.GEOTHERMAL_SINTER:
		band = Band.GEOTHERMAL
	elif lithic != Lithic.NONE:
		band = Band.SCREE
	elif agrarian != Agrarian.NONE:
		band = Band.FARMLAND
	elif canopy == Canopy.FOREST_INTERIOR:
		band = Band.FOREST_INTERIOR
	elif canopy == Canopy.WOODLAND_EDGE:
		band = Band.WOODLAND_EDGE
	elif canopy == Canopy.RIPARIAN_GALLERY:
		band = Band.RIPARIAN
	elif canopy == Canopy.TREELINE_TAPER or canopy == Canopy.RIDGE_KRUMMHOLZ:
		band = Band.TREELINE
	elif ground == Ground.ALPINE_CUSHION:
		band = Band.ALPINE
	elif ground == Ground.RIPARIAN_REED_SEDGE:
		band = Band.RIPARIAN
	return {"exclusion": exclusion, "canopy": canopy, "canopy_density": canopy_density, "ground": ground,
		"lithic": lithic, "agrarian": agrarian, "band": band, "cold": cold, "wet": wet}


static func _eco_habitat_tags(site: Dictionary, bands: Dictionary) -> int:
	var tags := 0
	if bands.canopy in [Canopy.FOREST_INTERIOR, Canopy.WOODLAND_EDGE, Canopy.RIPARIAN_GALLERY]:
		tags |= HABITAT_SHADED
	else:
		tags |= HABITAT_EXPOSED
	if bands.wet > 0.35 or site.moisture > 0.62:
		tags |= HABITAT_WET
	if site.moisture < 0.28:
		tags |= HABITAT_DRY
	if bands.lithic != Lithic.NONE:
		tags |= HABITAT_ROCKY
	if bands.agrarian != Agrarian.NONE:
		tags |= HABITAT_CULTIVATED
	if bands.canopy == Canopy.WOODLAND_EDGE:
		tags |= HABITAT_EDGE
	if bands.canopy == Canopy.RIDGE_KRUMMHOLZ or (int(site.mask) & ZONE_THICK_RIM_CREST) != 0:
		tags |= HABITAT_RIDGE
	if site.cliff >= ECO_CLIFF_SLOPE_DEG and site.slope < ECO_CLIFF_SLOPE_DEG:
		tags |= HABITAT_CLIFF_TOE
	if bands.cold > 0.5:
		tags |= HABITAT_ALPINE
	if bands.wet > 0.4:
		tags |= HABITAT_RIPARIAN
	if site.road < 10.0:
		tags |= HABITAT_ROADSIDE
	if int(site.settlement_kind) != Settlement.NONE and site.settlement < ECO_SETTLEMENT_SKIRT_M:
		tags |= HABITAT_SKIRT
	if bands.lithic == Lithic.GEOTHERMAL_SINTER:
		tags |= HABITAT_GEOTHERMAL
	return tags


static func _eco_hard(band: int) -> bool:
	return band == Band.PAVED_CLEAR or band == Band.WATERBED or band == Band.CLIFF_FACE


## Primary stack, strongest transition neighbor and ecotone blend
## (mirror of ecology_bands::classify_site).
static func eco_classify_site(site: Dictionary, seed_value: int) -> Dictionary:
	var primary := eco_classify_bands(site, seed_value)
	var secondary := primary
	var secondary_biome: int = site.biome
	var driver := 0.0
	if not _eco_hard(primary.band):
		var weight: float = site.secondary_weight
		if weight > 0.02 and int(site.secondary) != int(site.biome):
			var swapped := site.duplicate()
			swapped.biome = site.secondary
			swapped.secondary = site.biome
			swapped.secondary_weight = 0.0
			var bands := eco_classify_bands(swapped, seed_value)
			if bands.band != primary.band and weight > driver:
				driver = weight
				secondary = bands
				secondary_biome = site.secondary
		var cold: float = primary.cold
		if cold > 0.0 and cold < 1.0:
			var shifted := site.duplicate()
			var alpha := 0.0
			if cold < 0.5:
				shifted.temperature = float(site.temperature) - 6.0
				alpha = cold
			else:
				shifted.temperature = float(site.temperature) + 6.0
				alpha = 1.0 - cold
			var bands := eco_classify_bands(shifted, seed_value)
			if bands.band != primary.band and alpha > driver:
				driver = alpha
				secondary = bands
				secondary_biome = site.biome
		var skirt: float = site.settlement
		if int(site.settlement_kind) != Settlement.NONE and skirt >= 0.0 and skirt < ECO_SETTLEMENT_SKIRT_M:
			var alpha := 0.5 * (1.0 - skirt / ECO_SETTLEMENT_SKIRT_M)
			var paved := site.duplicate()
			paved.paved = true
			var bands := eco_classify_bands(paved, seed_value)
			if bands.band != primary.band and alpha > driver:
				driver = alpha
				secondary = bands
				secondary_biome = site.biome
		var verge: float = site.road
		if verge >= ECO_ROAD_CORRIDOR_M and verge < 10.0:
			var alpha := 0.5 * (1.0 - (verge - ECO_ROAD_CORRIDOR_M) / 7.5)
			var corridor := site.duplicate()
			corridor.road = 0.0
			var bands := eco_classify_bands(corridor, seed_value)
			if bands.band != primary.band and alpha > driver:
				driver = alpha
				secondary = bands
				secondary_biome = site.biome
	var perturbation := (eco_value_noise(seed_value, float(site.x) / 24.0, float(site.z) / 24.0, 41) - 0.5) * 2.0
	var alpha_final := 0.0
	if driver > 0.0:
		alpha_final = clampf(driver + 0.5 * perturbation * minf(driver, 1.0 - driver), 0.0, 1.0)
	return {"primary": primary, "primary_biome": int(site.biome), "secondary": secondary,
		"secondary_biome": secondary_biome, "primary_band": primary.band, "secondary_band": secondary.band,
		"driver_alpha": driver, "perturbation": perturbation, "alpha": alpha_final,
		"tags": _eco_habitat_tags(site, primary)}


static func eco_effective(classification: Dictionary, dither: float) -> Array:
	if dither < float(classification.alpha):
		return [classification.secondary, classification.secondary_biome]
	return [classification.primary, classification.primary_biome]


static func _eco_demand(role: String, habitat: String, density: float, size: int, slope_min: float,
		slope_max: float, grounding: int, clearance: float) -> Dictionary:
	return {"role": role, "habitat": habitat, "density": density, "size": size, "slope_min": slope_min,
		"slope_max": slope_max, "grounding": grounding, "clearance": clearance}


## Placement demand of a layer for an effective band stack (empty when none).
static func eco_layer_demand(layer: int, bands: Dictionary, site: Dictionary, roll: float) -> Dictionary:
	if bands.exclusion != Exclusion.NONE:
		return {}
	match layer:
		Layer.CANOPY:
			match bands.canopy:
				Canopy.FOREST_INTERIOR:
					return _eco_demand("tree", "forest_interior_tree", bands.canopy_density, Size.LARGE, 0.0, 30.0, Grounding.ROOTED_UPRIGHT, 2.4)
				Canopy.WOODLAND_EDGE:
					return _eco_demand("tree", "woodland_edge_tree", bands.canopy_density, Size.LARGE, 0.0, 30.0, Grounding.ROOTED_UPRIGHT, 2.6)
				Canopy.TREELINE_TAPER:
					return _eco_demand("tree", "treeline_taper_tree", bands.canopy_density, Size.MEDIUM, 0.0, 32.0, Grounding.ROOTED_UPRIGHT, 2.0)
				Canopy.RIDGE_KRUMMHOLZ:
					return _eco_demand("tree", "ridge_krummholz", bands.canopy_density, Size.MEDIUM, 0.0, 33.0, Grounding.ROOTED_UPRIGHT, 1.6)
				Canopy.RIPARIAN_GALLERY:
					return _eco_demand("tree", "riparian_gallery_tree", bands.canopy_density, Size.LARGE, 0.0, 26.0, Grounding.ROOTED_UPRIGHT, 2.4)
		Layer.UNDERSTORY:
			match bands.ground:
				Ground.SHADED_FERN_SHRUB:
					var interior: bool = bands.canopy == Canopy.FOREST_INTERIOR
					if interior and site.moisture > 0.6 and roll < 0.3:
						return _eco_demand("fungus", "shaded_fungus", 0.30, Size.SMALL, 0.0, 30.0, Grounding.ROOTED_UPRIGHT, 0.8)
					return _eco_demand("shrub", "shaded_fern_shrub", 0.30 if interior else 0.55, Size.MEDIUM, 0.0, 32.0, Grounding.ROOTED_UPRIGHT, 1.2)
				Ground.MEADOW_TUSSOCK:
					return _eco_demand("shrub", "heather_tussock", 0.08, Size.MEDIUM, 0.0, 30.0, Grounding.ROOTED_UPRIGHT, 1.2)
				Ground.RIPARIAN_REED_SEDGE:
					return _eco_demand("vegetation_cluster", "riparian_thicket", 0.25, Size.MEDIUM, 0.0, 20.0, Grounding.ROOTED_UPRIGHT, 1.4)
				Ground.ALPINE_CUSHION:
					return _eco_demand("shrub", "alpine_dwarf_shrub", 0.06, Size.SMALL, 0.0, 32.0, Grounding.ROOTED_UPRIGHT, 0.9)
				Ground.CLIFF_TOE_MOSS_SCREE:
					return _eco_demand("vegetation_cluster", "scree_skirt_clump", 0.10, Size.MEDIUM, 0.0, 33.0, Grounding.ROOTED_UPRIGHT, 1.2)
		Layer.GROUNDCOVER:
			match bands.ground:
				Ground.SHADED_FERN_SHRUB:
					return _eco_demand("grass", "shade_groundcover", 0.35, Size.SMALL, 0.0, 33.0, Grounding.SLOPE_ALIGNED, 0.5)
				Ground.MEADOW_TUSSOCK:
					if roll < 0.32:
						return _eco_demand("flower", "meadow_wildflower", 0.25, Size.SMALL, 0.0, 33.0, Grounding.SLOPE_ALIGNED, 0.5)
					return _eco_demand("grass", "meadow_tussock", 0.55, Size.SMALL, 0.0, 33.0, Grounding.SLOPE_ALIGNED, 0.5)
				Ground.RIPARIAN_REED_SEDGE:
					if eco_water_clearance(site) < 6.0:
						return _eco_demand("aquatic_plant", "reed_sedge_margin", 0.50, Size.SMALL, 0.0, 18.0, Grounding.SLOPE_ALIGNED, 0.5)
					return _eco_demand("grass", "wet_sedge_meadow", 0.45, Size.SMALL, 0.0, 24.0, Grounding.SLOPE_ALIGNED, 0.5)
				Ground.ALPINE_CUSHION:
					return _eco_demand("flower", "snowline_cushion_flora", 0.30, Size.SMALL, 0.0, 33.0, Grounding.SLOPE_ALIGNED, 0.4)
				Ground.CLIFF_TOE_MOSS_SCREE:
					return _eco_demand("grass", "moss_scree_skirt", 0.30, Size.SMALL, 0.0, 33.9, Grounding.SLOPE_ALIGNED, 0.4)
		Layer.LITHIC:
			match bands.lithic:
				Lithic.CLIFF_FACE:
					return _eco_demand("natural_landmark", "cliff_outcrop", 0.10, Size.MEDIUM, ECO_CLIFF_SLOPE_DEG, 89.0, Grounding.EMBEDDED_ROCK, 2.0)
				Lithic.TALUS_SCREE:
					return _eco_demand("natural_landmark", "talus_boulder", 0.30, Size.MEDIUM, 0.0, ECO_CLIFF_SLOPE_DEG, Grounding.EMBEDDED_ROCK, 1.8)
				Lithic.BASALT_LEDGE:
					return _eco_demand("natural_landmark", "basalt_ledge", 0.22, Size.LARGE, 0.0, ECO_CLIFF_SLOPE_DEG, Grounding.EMBEDDED_ROCK, 2.4)
				Lithic.KARST_PAVEMENT:
					return _eco_demand("natural_landmark", "karst_pavement_block", 0.25, Size.MEDIUM, 0.0, 14.0, Grounding.EMBEDDED_ROCK, 2.0)
				Lithic.GEOTHERMAL_SINTER:
					return _eco_demand("natural_landmark", "sinter_margin", 0.20, Size.MEDIUM, 0.0, ECO_CLIFF_SLOPE_DEG, Grounding.EMBEDDED_ROCK, 2.0)
		Layer.AGRARIAN:
			match bands.agrarian:
				Agrarian.CROP_ROWS:
					return _eco_demand("crop", "crop_row", 0.85, Size.SMALL, 0.0, ECO_FARM_MAX_SLOPE_DEG, Grounding.CONFORM_FLAT, 0.6)
				Agrarian.HEDGEROW:
					return _eco_demand("field_boundary", "hedgerow", 0.60, Size.MEDIUM, 0.0, ECO_FARM_MAX_SLOPE_DEG, Grounding.CONFORM_FLAT, 0.9)
				Agrarian.STONE_WALL:
					return _eco_demand("field_boundary", "stone_wall", 0.65, Size.MEDIUM, 0.0, ECO_FARM_MAX_SLOPE_DEG, Grounding.CONFORM_FLAT, 0.9)
				Agrarian.IRRIGATION_DITCH:
					return _eco_demand("field_boundary", "irrigation_ditch", 0.40, Size.MEDIUM, 0.0, ECO_FARM_MAX_SLOPE_DEG, Grounding.CONFORM_FLAT, 0.9)
				Agrarian.PASTURE_MARGIN:
					return _eco_demand("grass", "pasture_margin", 0.30, Size.SMALL, 0.0, ECO_FARM_MAX_SLOPE_DEG, Grounding.CONFORM_FLAT, 0.5)
		Layer.LOCAL_DETAIL:
			var anchored: bool = bands.lithic != Lithic.NONE or bands.band == Band.TREELINE or bands.band == Band.ALPINE \
				or (bands.band == Band.RIPARIAN and eco_water_clearance(site) < 12.0)
			if anchored:
				return _eco_demand("natural_landmark", "landform_detail_anchor", 0.35, Size.LARGE, 0.0, 30.0, Grounding.EMBEDDED_ROCK, 4.0)
	return {}


static func eco_detail_family(site: Dictionary, bands: Dictionary) -> String:
	var lithology: int = site.lithology
	if bands.lithic == Lithic.GEOTHERMAL_SINTER or lithology == LITH_SULFUR_CRUST:
		return "hydrothermal"
	if lithology == LITH_IMPACT_BRECCIA or lithology == LITH_IMPACT_EJECTA:
		return "impact"
	if lithology == LITH_BASALT or lithology == LITH_SCORIA:
		return "volcanic"
	if lithology == LITH_LIMESTONE:
		return "karst"
	if lithology == LITH_COASTAL_CLIFF or int(site.biome) == B_COASTAL:
		return "coastal"
	if bands.cold > 0.35 or lithology == LITH_GRANITE:
		return "glacial"
	return "erosion"


## Footprint support for a placement: five probes, relief limit and embed skirt.
## Returns an empty dictionary when the footprint would float or drown.
static func eco_support(center: float, east: float, west: float, south: float, north: float, radius: float,
		grounding: int, water_surface: float) -> Dictionary:
	var support_min := minf(minf(minf(minf(center, east), west), south), north)
	var support_max := maxf(maxf(maxf(maxf(center, east), west), south), north)
	if support_min < water_surface + ECO_WATERBED_M:
		return {"ok": false, "reason": "wet"}
	var gx := (east - west) / (2.0 * radius)
	var gz := (south - north) / (2.0 * radius)
	var slope := eco_slope_deg_from_grade(sqrt(gx * gx + gz * gz))
	var relief := support_max - support_min
	var limit := [1.1, 0.6, 2.4, 0.35][grounding] as float
	var embed := 0.0
	match grounding:
		Grounding.EMBEDDED_ROCK:
			embed = clampf(0.12 + 0.45 * relief, 0.12, 0.9)
		Grounding.ROOTED_UPRIGHT:
			embed = clampf(0.05 + 0.5 * relief, 0.05, 0.45)
		Grounding.SLOPE_ALIGNED:
			embed = clampf(0.02 + 0.25 * relief, 0.02, 0.12)
		Grounding.CONFORM_FLAT:
			embed = clampf(0.03 + 0.5 * relief, 0.03, 0.15)
	return {"ok": relief <= limit, "reason": "" if relief <= limit else "floating", "support_min": support_min,
		"embed": embed, "slope": slope, "gx": gx, "gz": gz, "relief": relief}


## Analytic reference terrain mirrored from SyntheticEcologySource.
static func _syn_town(seed_value: int, x: float, z: float) -> Array:
	var cx := int(floorf(x / SYN_TOWN_CELL_M))
	var cz := int(floorf(z / SYN_TOWN_CELL_M))
	var best := [ECO_FAR_M, 0.0, 0.0, 0]
	for dz in range(-1, 2):
		for dx in range(-1, 2):
			var tx := cx + dx
			var tz := cz + dz
			if eco_unit(seed_value, tx, tz, 61) >= 0.7:
				continue
			var sx := (float(tx) + 0.3 + 0.4 * eco_unit(seed_value, tx, tz, 62)) * SYN_TOWN_CELL_M
			var sz := (float(tz) + 0.3 + 0.4 * eco_unit(seed_value, tx, tz, 63)) * SYN_TOWN_CELL_M
			var ddx := x - sx
			var ddz := z - sz
			var clearance := sqrt(ddx * ddx + ddz * ddz) - SYN_TOWN_RADIUS_M
			if clearance < float(best[0]):
				best = [clearance, sx, sz, tx * 7919 + tz * 104729]
	return best


static func _syn_road(seed_value: int, x: float, z: float) -> float:
	var cx := int(floorf(x / SYN_TOWN_CELL_M))
	var cz := int(floorf(z / SYN_TOWN_CELL_M))
	var best := ECO_FAR_M
	for dz in range(-1, 2):
		for dx in range(-1, 2):
			var tx := cx + dx
			var tz := cz + dz
			if eco_unit(seed_value, tx, tz, 61) >= 0.7:
				continue
			var sx := (float(tx) + 0.3 + 0.4 * eco_unit(seed_value, tx, tz, 62)) * SYN_TOWN_CELL_M
			var sz := (float(tz) + 0.3 + 0.4 * eco_unit(seed_value, tx, tz, 63)) * SYN_TOWN_CELL_M
			if absf(z - sz) < SYN_ROAD_REACH_M:
				best = minf(best, absf(x - sx) - SYN_ROAD_HALF_WIDTH_M)
			if absf(x - sx) < SYN_ROAD_REACH_M:
				best = minf(best, absf(z - sz) - SYN_ROAD_HALF_WIDTH_M)
	return best


static func synthetic_terrain(seed_value: int, x: float, z: float) -> Dictionary:
	var n1 := eco_value_noise(seed_value, x / 640.0, z / 640.0, 11)
	var n2 := eco_value_noise(seed_value, x / 160.0, z / 160.0, 12)
	var n3 := eco_value_noise(seed_value, x / 40.0, z / 40.0, 13)
	var scarp := eco_value_noise(seed_value, x / 300.0, z / 300.0, 14)
	var wetness := eco_value_noise(seed_value, x / 500.0, z / 500.0, 15)
	var volcanic := eco_value_noise(seed_value, x / 1200.0, z / 1200.0, 16)
	var lime := eco_value_noise(seed_value, x / 700.0, z / 700.0, 17)
	var town := _syn_town(seed_value, x, z)
	var wild := 300.0 * n1 + 60.0 * n2 + 9.0 * n3 + 70.0 * eco_smooth(0.47, 0.53, scarp) - 60.0
	var level := 300.0 * eco_value_noise(seed_value, float(town[1]) / 640.0, float(town[2]) / 640.0, 11) - 20.0
	var flat := 1.0 - eco_smooth(150.0, 420.0, float(town[0]))
	var height := wild + (level - wild) * flat
	var temperature := 17.0 - 0.07 * height
	var moisture := clampf(0.2 + 0.65 * wetness - 0.0008 * maxf(height, 0.0)
		+ 0.35 * (1.0 - eco_smooth(0.0, 10.0, height)), 0.0, 1.0)
	var scores := [
		1.0 - eco_smooth(2.0, 14.0, height),
		0.55 - absf(moisture - 0.45),
		moisture - 0.1,
		0.1 - moisture + 0.4 * (1.0 - lime) - 0.2,
		0.5 - moisture * 0.8,
		(volcanic - 0.78) * 4.0,
		(2.0 - temperature) / 4.0,
		(moisture - 0.62) * 2.0 + (1.0 - eco_smooth(5.0, 40.0, height)) * 0.5 - 0.2,
	]
	var first := 0
	for k in range(1, 8):
		if scores[k] > scores[first]:
			first = k
	var second := 1 if first == 0 else 0
	for k in 8:
		if k != first and scores[k] > scores[second]:
			second = k
	var gap: float = scores[first] - scores[second]
	var secondary_weight := 0.5 * (1.0 - clampf(gap / 0.2, 0.0, 1.0))
	var lithology := LITH_ALLUVIUM
	if first == B_BASALT:
		lithology = LITH_SCORIA if volcanic > 0.9 else LITH_BASALT
	elif volcanic > 0.95:
		lithology = LITH_SULFUR_CRUST
	elif first == B_CANYON:
		lithology = LITH_SANDSTONE
	elif height > 230.0:
		lithology = LITH_GRANITE
	elif lime > 0.6:
		lithology = LITH_LIMESTONE
	elif first == B_COASTAL and height < 12.0:
		lithology = LITH_COASTAL_CLIFF
	var mask := 0
	if volcanic > 0.9:
		mask |= ZONE_ACTIVE_THERMAL_OR_RAY
	if n2 > 0.82 and height > 200.0:
		mask |= ZONE_THICK_RIM_CREST
	if scarp > 0.40 and scarp < 0.47 and flat < 0.5:
		mask |= ZONE_TALUS_EJECTA_APRON
	return {"height": height, "water_surface": 0.0, "moisture": moisture, "temperature": temperature,
		"lithology": lithology, "mask": mask, "biome": first, "secondary": second, "secondary_weight": secondary_weight}


static func synthetic_context(seed_value: int, x: float, z: float) -> Dictionary:
	var town := _syn_town(seed_value, x, z)
	var context := eco_remote_context()
	context.road = _syn_road(seed_value, x, z)
	context.settlement = town[0]
	context.settlement_kind = Settlement.TOWN if float(town[0]) < ECO_FAR_M else Settlement.NONE
	context.sx = town[1]
	context.sz = town[2]
	context.settlement_key = town[3]
	return context


static func _eco_terrain(source: Object, seed_value: int, x: float, z: float) -> Dictionary:
	return synthetic_terrain(seed_value, x, z) if source == null else source.terrain(seed_value, x, z)


static func _eco_context(source: Object, seed_value: int, x: float, z: float) -> Dictionary:
	return synthetic_context(seed_value, x, z) if source == null else source.context(seed_value, x, z)


## Deterministic per-chunk plan (mirror of ecology_bands::plan_chunk). The
## source exposes terrain(seed, x, z) and context(seed, x, z) dictionaries;
## a null source selects the synthetic reference world.
static func eco_plan_chunk(source: Object, seed_value: int, chunk_x: int, chunk_z: int) -> Dictionary:
	var state := eco_chunk_begin(seed_value, chunk_x, chunk_z)
	eco_chunk_advance(state, source, -1)
	return state.plan


## Resumable form of eco_plan_chunk for frame-budgeted streaming. `layers`
## limits slot planning to a subset (empty plans every layer); `lattice_from`
## reuses the finished lattice of another state for the same chunk. Every
## step performs the same arithmetic in the same order as the one-shot plan.
static func eco_chunk_begin(seed_value: int, chunk_x: int, chunk_z: int, layers: Array = [],
		lattice_from: Dictionary = {}) -> Dictionary:
	var span := ECO_LATTICE_NODES + 4
	var state := {"seed": seed_value, "chunk": Vector2i(chunk_x, chunk_z), "layers": [], "phase": 0,
		"cursor": 0, "layer_index": 0, "pending": false, "heights": PackedFloat64Array(),
		"slopes": PackedFloat64Array(), "proximity": PackedFloat64Array(), "terrains": [],
		"plan": {"seed": seed_value, "chunk": Vector2i(chunk_x, chunk_z), "lattice": [], "slots": [],
			"rejected_floating": 0, "rejected_slope": 0, "rejected_wet": 0}}
	for layer in LAYER_NAMES.size():
		if layers.is_empty() or layer in layers:
			state.layers.append(layer)
	state.heights.resize(span * span)
	if int(lattice_from.get("phase", 0)) >= 2 and lattice_from.chunk == state.chunk \
			and int(lattice_from.seed) == seed_value:
		state.slopes = lattice_from.slopes
		state.proximity = lattice_from.proximity
		state.terrains = lattice_from.terrains
		state.plan.lattice = lattice_from.plan.lattice
		state.phase = 2
	return state


static func eco_chunk_done(state: Dictionary) -> bool:
	return int(state.phase) == 3


## Advances a chunk state until done or the deadline (negative: no deadline).
## Each call makes progress on at least one item. A source sample carrying
## `pending` leaves the cursor in place and sets state.pending; the caller
## retries once its terrain support has streamed.
static func eco_chunk_advance(state: Dictionary, source: Object, deadline_usec: int) -> bool:
	state.pending = false
	var seed_value: int = state.seed
	var chunk: Vector2i = state.chunk
	var halo := 2
	var n := ECO_LATTICE_NODES
	var span := n + 2 * halo
	var started := false
	while int(state.phase) < 3:
		if started and deadline_usec >= 0 and Time.get_ticks_usec() >= deadline_usec:
			return false
		started = true
		match int(state.phase):
			0:
				var k: int = state.cursor
				@warning_ignore("integer_division")
				var j := k / span
				var i := k % span
				var t := _eco_terrain(source, seed_value, float(chunk.x * 8 - halo + i) * ECO_LATTICE_M,
					float(chunk.y * 8 - halo + j) * ECO_LATTICE_M)
				if t.get("pending", false):
					state.pending = true
					return false
				state.heights[k] = t.height
				state.cursor = k + 1
				if k + 1 == span * span:
					_eco_chunk_slopes(state)
					state.cursor = 0
					state.phase = 1
			1:
				var k: int = state.cursor
				@warning_ignore("integer_division")
				var j := k / n
				var i := k % n
				var x := float(chunk.x) * ECO_CHUNK_M + float(i) * ECO_LATTICE_M
				var z := float(chunk.y) * ECO_CHUNK_M + float(j) * ECO_LATTICE_M
				var terrain := _eco_terrain(source, seed_value, x, z)
				var context := _eco_context(source, seed_value, x, z)
				if terrain.get("pending", false) or context.get("pending", false):
					state.pending = true
					return false
				var site := eco_site(x, z, terrain, context, state.slopes[k], state.proximity[k])
				var cls := eco_classify_site(site, seed_value)
				state.plan.lattice.append({"x": x, "z": z, "height": terrain.height, "slope": site.slope,
					"primary": cls.primary_band, "secondary": cls.secondary_band, "alpha": cls.alpha, "tags": cls.tags})
				state.terrains.append(terrain)
				state.cursor = k + 1
				if k + 1 == n * n:
					state.cursor = 0
					state.phase = 2
			2:
				if int(state.layer_index) >= state.layers.size():
					state.phase = 3
					break
				var layer: int = state.layers[state.layer_index]
				var per_edge := int(ECO_CHUNK_M / float(LAYER_STRIDE_M[layer]))
				var c: int = state.cursor
				if c >= per_edge * per_edge:
					state.cursor = 0
					state.layer_index = int(state.layer_index) + 1
					continue
				@warning_ignore("integer_division")
				if not _eco_plan_slot(state, source, layer, c % per_edge, c / per_edge):
					state.pending = true
					return false
				state.cursor = c + 1
	return true


static func _eco_chunk_slopes(state: Dictionary) -> void:
	var halo := 2
	var n := ECO_LATTICE_NODES
	var span := n + 2 * halo
	var heights: PackedFloat64Array = state.heights
	var slope_grid := PackedFloat64Array()
	slope_grid.resize(span * span)
	for j in range(1, span - 1):
		for i in range(1, span - 1):
			var gx := (heights[j * span + i + 1] - heights[j * span + i - 1]) / (2.0 * ECO_LATTICE_M)
			var gz := (heights[(j + 1) * span + i] - heights[(j - 1) * span + i]) / (2.0 * ECO_LATTICE_M)
			slope_grid[j * span + i] = eco_slope_deg_from_grade(sqrt(gx * gx + gz * gz))
	var slopes := PackedFloat64Array()
	var proximity := PackedFloat64Array()
	slopes.resize(n * n)
	proximity.resize(n * n)
	for j in n:
		for i in n:
			var si := i + halo
			var sj := j + halo
			slopes[j * n + i] = slope_grid[sj * span + si]
			var steepest := 0.0
			for dj in 3:
				for di in 3:
					steepest = maxf(steepest, slope_grid[(sj + dj - 1) * span + si + di - 1])
			proximity[j * n + i] = steepest
	state.slopes = slopes
	state.proximity = proximity


## One slot of the plan. Returns false (nothing recorded) when the source is
## still pending; counters change only once every sample is available.
static func _eco_plan_slot(state: Dictionary, source: Object, layer: int, ci: int, cj: int) -> bool:
	var seed_value: int = state.seed
	var chunk: Vector2i = state.chunk
	var n := ECO_LATTICE_NODES
	var plan: Dictionary = state.plan
	var terrains: Array = state.terrains
	var slopes: PackedFloat64Array = state.slopes
	var proximity: PackedFloat64Array = state.proximity
	var ox := float(chunk.x) * ECO_CHUNK_M
	var oz := float(chunk.y) * ECO_CHUNK_M
	var stride: float = LAYER_STRIDE_M[layer]
	var per_edge := int(ECO_CHUNK_M / stride)
	var salt := 100 + 16 * layer
	var gx := chunk.x * per_edge + ci
	var gz := chunk.y * per_edge + cj
	var jx := eco_unit(seed_value, gx, gz, salt)
	var jz := eco_unit(seed_value, gx, gz, salt + 1)
	var x := (float(gx) + 0.15 + 0.7 * jx) * stride
	var z := (float(gz) + 0.15 + 0.7 * jz) * stride
	var lx := (x - ox) / ECO_LATTICE_M
	var lz := (z - oz) / ECO_LATTICE_M
	var i0 := mini(int(floorf(lx)), n - 2)
	var j0 := mini(int(floorf(lz)), n - 2)
	var tx := lx - float(i0)
	var tz := lz - float(j0)
	var k00 := j0 * n + i0
	var k10 := k00 + 1
	var k01 := k00 + n
	var k11 := k01 + 1
	var nearest_j := j0 if tz < 0.5 else j0 + 1
	var nearest_i := i0 if tx < 0.5 else i0 + 1
	var terrain: Dictionary = terrains[nearest_j * n + nearest_i].duplicate()
	for key: String in ["height", "water_surface", "moisture", "temperature"]:
		terrain[key] = _eco_lerp(_eco_lerp(float(terrains[k00][key]), float(terrains[k10][key]), tx),
			_eco_lerp(float(terrains[k01][key]), float(terrains[k11][key]), tx), tz)
	var context := _eco_context(source, seed_value, x, z)
	if context.get("pending", false):
		return false
	var site := eco_site(x, z, terrain, context,
		_eco_lerp(_eco_lerp(slopes[k00], slopes[k10], tx), _eco_lerp(slopes[k01], slopes[k11], tx), tz),
		_eco_lerp(_eco_lerp(proximity[k00], proximity[k10], tx),
			_eco_lerp(proximity[k01], proximity[k11], tx), tz))
	var cls := eco_classify_site(site, seed_value)
	var picked := eco_effective(cls, eco_unit(seed_value, gx, gz, salt + 7))
	var bands: Dictionary = picked[0]
	var want := eco_layer_demand(layer, bands, site, eco_unit(seed_value, gx, gz, salt + 3))
	if want.is_empty() or eco_unit(seed_value, gx, gz, salt + 2) >= float(want.density):
		return true
	var px := x
	var pz := z
	var yaw_quadrant := -1
	if layer == Layer.AGRARIAN:
		var ax: float = site.axis_x
		var az: float = site.axis_z
		var dx: float = x - float(site.sx)
		var dz: float = z - float(site.sz)
		var u := dx * ax + dz * az
		var v := dz * ax - dx * az
		var pv := floorf(v / ECO_PARCEL_WIDTH_M)
		var lv := v - pv * ECO_PARCEL_WIDTH_M
		if bands.agrarian == Agrarian.CROP_ROWS:
			var row := clampf(floorf((lv - ECO_PARCEL_BORDER_M) / ECO_CROP_ROW_M), 0.0, 9.0)
			var snapped := pv * ECO_PARCEL_WIDTH_M + ECO_PARCEL_BORDER_M + (row + 0.5) * ECO_CROP_ROW_M
			px = float(site.sx) + u * ax - snapped * az
			pz = float(site.sz) + u * az + snapped * ax
		yaw_quadrant = (eco_hash(seed_value, gx, gz, salt + 5) & 1) * 2
		if bands.agrarian in [Agrarian.HEDGEROW, Agrarian.STONE_WALL, Agrarian.IRRIGATION_DITCH] \
				and lv >= ECO_PARCEL_BORDER_M and lv <= ECO_PARCEL_WIDTH_M - ECO_PARCEL_BORDER_M:
			yaw_quadrant += 1
	var r: float = float(want.clearance) * 0.7
	var center_sample := _eco_terrain(source, seed_value, px, pz)
	var east := _eco_terrain(source, seed_value, px + r, pz)
	var west := _eco_terrain(source, seed_value, px - r, pz)
	var south := _eco_terrain(source, seed_value, px, pz + r)
	var north := _eco_terrain(source, seed_value, px, pz - r)
	for probe: Dictionary in [center_sample, east, west, south, north]:
		if probe.get("pending", false):
			return false
	var center: float = center_sample.height
	var support := eco_support(center, east.height, west.height, south.height, north.height, r, want.grounding,
		center_sample.water_surface)
	if support.reason == "wet":
		plan.rejected_wet += 1
		return true
	if support.slope < want.slope_min or support.slope > want.slope_max:
		plan.rejected_slope += 1
		return true
	if not support.ok:
		plan.rejected_floating += 1
		return true
	var biome: int = picked[1]
	plan.slots.append({"layer": layer, "cell": Vector2i(gx, gz), "role": want.role, "habitat": want.habitat,
		"band": bands.band, "biome": biome, "catalog_biome": ECO_CATALOG_BIOMES[biome],
		"detail_family": eco_detail_family(site, bands) if layer == Layer.LITHIC or layer == Layer.LOCAL_DETAIL else "",
		"size": want.size, "slope_min": want.slope_min, "slope_max": want.slope_max,
		"grounding": want.grounding, "scale": 0.86 + 0.28 * eco_unit(seed_value, gx, gz, salt + 6),
		"yaw_seed": eco_hash(seed_value, gx, gz, salt + 4), "yaw_quadrant": yaw_quadrant,
		"clearance": want.clearance, "x": px, "z": pz, "ground": center,
		"y": float(support.support_min) - float(support.embed), "support_min": support.support_min,
		"embed": support.embed, "slope": support.slope, "gx": support.gx, "gz": support.gz,
		"tags": cls.tags, "alpha": cls.alpha, "rank": eco_hash(seed_value, gx, gz, salt + 8) >> 16})
	return true


## Canonical text hashed by eco_plan_digest (byte-identical to Rust).
static func eco_plan_text(plan: Dictionary) -> String:
	var chunk: Vector2i = plan.chunk
	var parts := PackedStringArray()
	parts.append("ecology_chunk_plan.v%d|%d|%d|%d\n" % [ECO_SCHEMA_VERSION, plan.seed, chunk.x, chunk.y])
	for node: Dictionary in plan.lattice:
		parts.append("n|%d|%d|%d|%d|%d|%d|%d\n" % [_eco_quantize(node.x, 100.0), _eco_quantize(node.z, 100.0),
			_eco_quantize(node.height, 100.0), node.primary, node.secondary, _eco_quantize(node.alpha, 1024.0),
			node.tags])
	for s: Dictionary in plan.slots:
		var cell: Vector2i = s.cell
		parts.append("s|%s|%d|%d|%s|%s|%d|%s|%s|%s|%s|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d\n" % [
			LAYER_NAMES[s.layer], cell.x, cell.y, s.role, s.habitat, s.band, ECO_BIOMES[s.biome],
			s.detail_family, SIZE_NAMES[s.size], GROUNDING_NAMES[s.grounding], _eco_quantize(s.x, 100.0),
			_eco_quantize(s.z, 100.0), _eco_quantize(s.y, 100.0), _eco_quantize(s.embed, 1000.0),
			_eco_quantize(s.slope, 10.0), s.yaw_seed, s.yaw_quadrant, _eco_quantize(s.scale, 1000.0), s.tags,
			_eco_quantize(s.alpha, 1024.0)])
	return "".join(parts)


static func eco_plan_digest(plan: Dictionary) -> String:
	var hashing := HashingContext.new()
	hashing.start(HashingContext.HASH_SHA256)
	hashing.update(eco_plan_text(plan).to_utf8_buffer())
	return hashing.finish().hex_encode()


static func eco_layer_counts(plan: Dictionary) -> Array[int]:
	var counts: Array[int] = [0, 0, 0, 0, 0, 0]
	for slot: Dictionary in plan.slots:
		counts[slot.layer] += 1
	return counts


## Edge nodes shared with the neighbor chunk (0 west, 1 east, 2 min-z, 3 max-z).
static func eco_edge_signature(plan: Dictionary, edge: int) -> Array:
	var n := ECO_LATTICE_NODES
	var result := []
	for k in n:
		var index := 0
		match edge:
			0:
				index = k * n
			1:
				index = k * n + n - 1
			2:
				index = k
			_:
				index = (n - 1) * n + k
		var node: Dictionary = plan.lattice[index]
		result.append([node.primary, node.secondary, _eco_quantize(node.alpha, 1024.0)])
	return result


## Catalog class of a world-pool row (mirror of ecology_bands::catalog_class).
static func eco_catalog_class(row: Dictionary) -> String:
	var world: Dictionary = row.get("world", {}) if row.get("world") is Dictionary else {}
	var integration: Dictionary = world.get("integration", {}) if world.get("integration") is Dictionary else {}
	var mode := str(integration.get("mode", ""))
	var semantic := str(row.get("scaleSemantic", ""))
	if semantic == "macro_diorama" or semantic == "landform_prototype" \
			or str(row.get("worldBakeRoute", "")) == "landform_recipe" or mode == "landform_generator":
		return "macro_diorama"
	if mode == "terrain_stamp":
		return "other"
	var id := str(row.get("assetId", row.get("id", "")))
	var tags: Array = row.get("tags", []) if row.get("tags") is Array else []
	if str(row.get("category", "")) == "local_detail" or id.begins_with("lf_det_") or "landform_local_details" in tags:
		return "local_detail"
	if str(row.get("category", "")) == "flora":
		return "flora"
	if str(row.get("category", "")) == "biome_wonder":
		return "biome_wonder_detail"
	return "other"


## Ecology layer that consumes a catalog row, or -1 when no ecology layer does.
static func eco_layer_for_row(row: Dictionary) -> int:
	var role := str(row.get("world", {}).get("role", "")) if row.get("world") is Dictionary else ""
	match eco_catalog_class(row):
		"flora":
			match role:
				"tree":
					return Layer.CANOPY
				"shrub", "fungus", "vegetation_cluster":
					return Layer.UNDERSTORY
				"grass", "flower", "aquatic_plant":
					return Layer.GROUNDCOVER
				"crop":
					return Layer.AGRARIAN
		"biome_wonder_detail":
			match role:
				"vegetation_cluster":
					return Layer.UNDERSTORY
				"natural_landmark":
					return Layer.LOCAL_DETAIL
				"field_boundary":
					return Layer.AGRARIAN
		"local_detail":
			if role == "natural_landmark":
				return Layer.LITHIC
	return -1


static func eco_size_class(bounds: Array) -> int:
	if bounds.size() != 3:
		return Size.LARGE
	var extent := maxf(float(bounds[0]), float(bounds[2]))
	if extent < 1.6:
		return Size.SMALL
	if extent < 4.2 and float(bounds[1]) < 4.5:
		return Size.MEDIUM
	return Size.LARGE


## Hard admission gate (mirror of ecology_bands::admit_catalog_row). Returns an
## empty string when admitted, otherwise the rejection reason.
static func eco_admit_row(slot: Dictionary, row: Dictionary) -> String:
	var cls := eco_catalog_class(row)
	if cls == "macro_diorama":
		return "macro_diorama_forbidden"
	var allowed := {Layer.CANOPY: ["flora"], Layer.GROUNDCOVER: ["flora"],
		Layer.UNDERSTORY: ["flora", "biome_wonder_detail"], Layer.AGRARIAN: ["flora", "biome_wonder_detail"],
		Layer.LITHIC: ["local_detail", "biome_wonder_detail"], Layer.LOCAL_DETAIL: ["local_detail", "biome_wonder_detail"]}
	if cls not in allowed[int(slot.layer)]:
		return "category_not_consumed"
	var world: Dictionary = row.get("world", {})
	if str(world.get("role", "")) != str(slot.role):
		return "role_mismatch"
	var biomes: Array = world.get("biomes", [])
	if not (str(slot.catalog_biome) in biomes or "universal" in biomes):
		return "biome_mismatch"
	var size := eco_size_class(row.get("boundsM", []))
	var fits := true
	match int(slot.size):
		Size.SMALL:
			fits = size != Size.LARGE
		Size.LARGE:
			fits = size != Size.SMALL
	if not fits:
		return "size_mismatch"
	var placement: Dictionary = world.get("placement", {}) if world.get("placement") is Dictionary else {}
	if placement.get("slopeMaxDeg") != null and float(slot.slope) > float(placement.slopeMaxDeg):
		return "slope_exceeded"
	var family := str(slot.get("detail_family", ""))
	if cls == "local_detail" and not family.is_empty() \
			and not str(row.get("assetId", "")).begins_with("lf_det_%s_" % family):
		return "family_mismatch"
	return ""


## Runtime classifier input assembled from a Godot ground sample, the climate
## layout weights (indexed by `biome_ids`) and streamed clearance context.
static func eco_runtime_site(point: Vector2, ground: Dictionary, weights: PackedFloat32Array,
		biome_ids: Array, context: Dictionary, cliff: float) -> Dictionary:
	var best := -1
	var second := -1
	var best_w := -1.0
	var second_w := -1.0
	var mixed := [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]
	for i in mini(weights.size(), biome_ids.size()):
		var code := eco_biome_code(str(biome_ids[i]))
		if code < 0:
			continue
		mixed[code] += weights[i]
	for code in 8:
		if mixed[code] > best_w:
			second = best
			second_w = best_w
			best = code
			best_w = mixed[code]
		elif mixed[code] > second_w:
			second = code
			second_w = mixed[code]
	if best < 0 or best_w <= 0.0:
		best = maxi(0, eco_biome_code(str(ground.get("biome_id", "wildflower_meadow"))))
		second = best
		second_w = 0.0
	var total := maxf(best_w + maxf(second_w, 0.0), 0.0001)
	var height := float(ground.get("height_m", 0.0))
	var moisture := 0.0
	for code in 8:
		moisture += float(ECO_BIOME_MOISTURE[code]) * float(mixed[code])
	moisture = clampf(float(ground.get("moisture", moisture)), 0.0, 1.0)
	var alpine := float(mixed[B_ALPINE])
	var temperature := float(ground.get("temperature_c", 16.0 - 0.0065 * height - 21.0 * alpine))
	var lithology := int(ground.get("lithology", ECO_DEFAULT_LITHOLOGY[best])) if ground.get("lithology") is int \
		else int(ECO_DEFAULT_LITHOLOGY[best])
	var terrain := {"height": height, "water_surface": float(ground.get("water_surface_y_m", -1000.0)),
		"moisture": moisture, "temperature": temperature, "lithology": lithology,
		"mask": int(ground.get("feature_mask", 0)), "biome": best, "secondary": maxi(second, 0),
		"secondary_weight": clampf(maxf(second_w, 0.0) / total, 0.0, 0.5)}
	return eco_site(point.x, point.y, terrain, context, float(ground.get("slope_deg", 0.0)), cliff)


# ---------------------------------------------------------------------------
# Wave 12A-3: Additive WorldExpansionCatalogService wiring
# Exposes deterministic multi-dimensional queries over the generated regional
# expansion catalog (buildings, taverns, shrines, workshops, arcane towers,
# multi-dimensional forest flora, wildlife/monsters, and camp traps/props)
# without altering any M2-09 ecology band math or ECO_PARITY_DIGESTS above.
# ---------------------------------------------------------------------------

const WorldExpansionCatalogServiceScript = preload("res://scripts/world_services/world_expansion_catalog_service.gd")

static var _expansion_catalog_service: RefCounted = null
static var _sub_biome_4layer_rules_cache: Dictionary = {}


static func get_expansion_catalog_service() -> RefCounted:
	if _expansion_catalog_service == null:
		var service: RefCounted = WorldExpansionCatalogServiceScript.new()
		service.load_defaults()
		_expansion_catalog_service = service
	return _expansion_catalog_service


static func set_expansion_catalog_service(service: RefCounted) -> void:
	_expansion_catalog_service = service


static func compact_boot_caches() -> void:
	_catalog_bounds_loaded = false
	_catalog_bounds_cache.clear()
	_world_tags_cache.clear()
	_block_templates_cache.clear()
	_hostile_mob_profiles_loaded = false
	_hostile_mob_profiles_cache.clear()
	_sub_biome_4layer_rules_cache.clear()
	LayoutTemplateLibrary.release()


static func clear_static_cache() -> void:
	_secondary_towns_cache.clear()
	_expansion_catalog_service = null
	compact_boot_caches()


static func _derive_expansion_lair_tier(danger_tier: int) -> String:
	var clamped: int = clampi(danger_tier, 0, 5)
	if clamped <= 1:
		return "T1_outpost"
	if clamped >= 4:
		return "T3_stronghold"
	return "T2_camp"


static func select_expansion_structures(
	sub_biome_id: String,
	polity_id: String,
	region_area_tier: String,
	seed_val: int,
	count: int = 3
) -> Array:
	var service: RefCounted = get_expansion_catalog_service()
	return service.select_biome_structures(sub_biome_id, polity_id, region_area_tier, seed_val, count)


static func select_expansion_flora(
	sub_biome_id: String,
	elevation_m: float,
	canopy_density: float,
	seed_val: int,
	count: int = 6
) -> Array:
	var service: RefCounted = get_expansion_catalog_service()
	return service.select_biome_flora(sub_biome_id, elevation_m, canopy_density, seed_val, count)


static func select_expansion_fauna(
	sub_biome_id: String,
	danger_tier: int,
	is_night: bool,
	seed_val: int,
	count: int = 4
) -> Array:
	var service: RefCounted = get_expansion_catalog_service()
	return service.select_biome_fauna_and_monsters(sub_biome_id, danger_tier, is_night, seed_val, count)


static func select_expansion_camp_lair_and_props(
	camp_archetype: String,
	lair_tier: String,
	seed_val: int
) -> Dictionary:
	var service: RefCounted = get_expansion_catalog_service()
	return service.select_camp_lair_and_props(camp_archetype, lair_tier, seed_val)


## Queries all multi-dimensional expansion asset pools for a wilderness chunk:
## sub-biome profile, regional buildings/taverns/shrines/workshops/towers,
## elevation/canopy-adapted flora, danger/time-gated fauna and monsters,
## and camp lair/trap/prop pairings.
static func resolve_expansion_chunk_assets(
	sub_biome_id: String,
	polity_id: String,
	elevation_m: float,
	canopy_density: float,
	region_area_tier: String,
	danger_tier: int,
	is_night: bool,
	seed_val: int,
	counts: Dictionary = {}
) -> Dictionary:
	var service: RefCounted = get_expansion_catalog_service()
	var clamped_danger: int = clampi(danger_tier, 0, 5)
	var structure_count: int = maxi(0, int(counts.get("structures", 3)))
	var flora_count: int = maxi(0, int(counts.get("flora", 6)))
	var fauna_count: int = maxi(0, int(counts.get("fauna", 4)))
	var profile: Dictionary = service.resolve_sub_biome_profile(sub_biome_id, elevation_m, canopy_density)
	var canonical_sb: String = str(profile.get("sub_biome_id", sub_biome_id))
	var macro_biome: String = str(profile.get("macro_biome", "wildflower_meadow"))
	var structures: Array = service.select_biome_structures(
		canonical_sb, polity_id, region_area_tier, seed_val, structure_count
	)
	var flora: Array = service.select_biome_flora(
		canonical_sb, elevation_m, canopy_density, seed_val, flora_count
	)
	var fauna: Array = service.select_biome_fauna_and_monsters(
		canonical_sb, clamped_danger, is_night, seed_val, fauna_count
	)
	var camp_archetype: String = str(counts.get("camp_archetype", ""))
	if camp_archetype.is_empty():
		camp_archetype = select_monster_camp_archetype(macro_biome, "", seed_val)
	var lair_tier: String = str(counts.get("lair_tier", ""))
	if lair_tier.is_empty():
		lair_tier = _derive_expansion_lair_tier(clamped_danger)
	var camp_lair_and_props: Dictionary = service.select_camp_lair_and_props(
		camp_archetype, lair_tier, seed_val
	)
	return {
		"sub_biome_id": canonical_sb,
		"polity_id": service.resolve_polity_id(polity_id),
		"elevation_m": elevation_m,
		"canopy_density": canopy_density,
		"region_area_tier": region_area_tier,
		"danger_tier": clamped_danger,
		"is_night": is_night,
		"expansion_loaded": bool(service.has_expansion_catalog()),
		"profile": profile,
		"structures": structures,
		"flora": flora,
		"fauna_and_monsters": fauna,
		"camp_lair_and_props": camp_lair_and_props,
	}


# ---------------------------------------------------------------------------
# W2-04 Full 12-SubBiome 4-Layer Wilderness Ecology Solver
# Operation-for-operation mirror of rust/seed_core/src/ecology_bands.rs
# (`plan_sub_biome_4layer_chunk` & `SUBBIOME_4LAYER_PARITY_DIGESTS`).
# Preserves all M2-09 ECO_PARITY_DIGESTS verbatim above.
# ---------------------------------------------------------------------------

enum SubBiome {
	BIRCH_SUNLIT_GROVE,
	ANCIENT_DENSE_PINEWOOD,
	MISTFEN_WILLOW_MIRE,
	HIGHLAND_WINDSWEPT_LARCH,
	ALPINE_FROST_RIDGE,
	CINDER_CHARRED_THICKET,
	COASTAL_SALTMARSH_HARBOR,
	STEPPE_WINDGRASS_PLATEAU,
	AMBER_CANYON_BADLANDS,
	DAWNCREST_ALLUVIAL_FARMLAND,
	UNDERDARK_MYCELIUM_CAVERN,
	DEEPWELL_SALT_KARST_DARKRIVER,
}

enum SubBiomeLayer4 {
	CANOPY,
	MIDSTORY,
	GROUNDCOVER,
	DEADWOOD_LITHIC,
}

const ECO_SUB_BIOME_IDS: Array[String] = [
	"birch_sunlit_grove",
	"ancient_dense_pinewood",
	"mistfen_willow_mire",
	"highland_windswept_larch",
	"alpine_frost_ridge",
	"cinder_charred_thicket",
	"coastal_saltmarsh_harbor",
	"steppe_windgrass_plateau",
	"amber_canyon_badlands",
	"dawncrest_alluvial_farmland",
	"underdark_mycelium_cavern",
	"deepwell_salt_karst_darkriver",
]

const SUB_BIOME_4LAYER_NAMES: Array[String] = ["canopy", "midstory", "groundcover", "deadwood_lithic"]
const SUB_BIOME_4LAYER_STRIDES: Array[float] = [8.0, 4.0, 4.0, 8.0]
const SUB_BIOME_4LAYER_PROBE_R: Array[float] = [1.6, 0.85, 0.35, 1.2]
const SUB_BIOME_4LAYER_RELIEF_LIMIT: Array[float] = [1.1, 0.85, 0.6, 2.0]
const SUB_BIOME_4LAYER_MAX_SLOPE: Array[float] = [30.0, 32.0, 33.9, 52.0]

# [canopy, midstory, groundcover, deadwood_lithic, grove_cell_m, glade_floor]
const ECO_SUB_BIOME_4LAYER_PROFILES: Array = [
	[0.64, 0.56, 0.84, 0.28, 48.0, 0.34],
	[0.82, 0.64, 0.82, 0.36, 56.0, 0.48],
	[0.56, 0.62, 0.90, 0.30, 40.0, 0.32],
	[0.44, 0.50, 0.76, 0.34, 48.0, 0.28],
	[0.24, 0.36, 0.56, 0.40, 56.0, 0.20],
	[0.20, 0.32, 0.44, 0.46, 48.0, 0.22],
	[0.34, 0.44, 0.74, 0.32, 44.0, 0.24],
	[0.18, 0.42, 0.88, 0.24, 64.0, 0.14],
	[0.16, 0.40, 0.50, 0.42, 56.0, 0.16],
	[0.28, 0.44, 0.88, 0.20, 48.0, 0.22],
	[0.74, 0.62, 0.84, 0.34, 36.0, 0.44],
	[0.36, 0.42, 0.64, 0.44, 40.0, 0.26],
]

const ECO_SUBBIOME_4LAYER_PARITY_SEED := 20261228
const ECO_SUBBIOME_4LAYER_PARITY_CASES := [
	[0, 0, SubBiome.BIRCH_SUNLIT_GROVE],
	[29, -17, SubBiome.ANCIENT_DENSE_PINEWOOD],
	[27, -11, SubBiome.STEPPE_WINDGRASS_PLATEAU],
	[29, -12, SubBiome.ALPINE_FROST_RIDGE],
	[-3, 14, SubBiome.AMBER_CANYON_BADLANDS],
]
const ECO_SUBBIOME_4LAYER_PARITY_DIGESTS := [
	"6fc53c41a3d0bcd1a6b39b579a959381ff3bc69a612e95087938c27d9cecac3b",
	"7f717906dfe4d2390487e379ff1b0f6d62fa2d4ae7b899ec89f6544564a250b4",
	"faa3ab885284aa51fda81d413f71a15d6b55dd6c05dd0c5de15b344072c591eb",
	"9b825a56a92aabc95cd303f76496cbf0d274d1efc9fed4ac39af2f8f63bc522b",
	"d96f9d8717420b66ac02ea50907d3151a0074a372a48867cacfdbb9ae56a7790",
]


static func eco_sub_biome_code(sub_biome_id: String) -> int:
	return ECO_SUB_BIOME_IDS.find(sub_biome_id)


static func eco_sub_biome_layer_profile(sub_biome: int) -> Dictionary:
	var idx: int = clampi(sub_biome, 0, ECO_SUB_BIOME_4LAYER_PROFILES.size() - 1)
	var row: Array = ECO_SUB_BIOME_4LAYER_PROFILES[idx] as Array
	return {
		"sub_biome": idx,
		"sub_biome_id": ECO_SUB_BIOME_IDS[idx],
		"canopy_density": float(row[0]),
		"midstory_density": float(row[1]),
		"groundcover_density": float(row[2]),
		"deadwood_lithic_density": float(row[3]),
		"grove_cell_m": float(row[4]),
		"glade_floor": float(row[5]),
	}


static func eco_resolve_sub_biome_id(
	belt_id: String,
	biome: int,
	elevation_m: float,
	moisture: float,
	lithology: int
) -> int:
	match belt_id:
		"silverwoods":
			return SubBiome.BIRCH_SUNLIT_GROVE
		"eastmere_woods":
			return SubBiome.ANCIENT_DENSE_PINEWOOD
		"mist_marsh":
			return SubBiome.MISTFEN_WILLOW_MIRE
		"white_horn_foothills":
			return SubBiome.ALPINE_FROST_RIDGE if elevation_m >= 140.0 else SubBiome.HIGHLAND_WINDSWEPT_LARCH
		"snow_divide", "white_horn_range":
			return SubBiome.ALPINE_FROST_RIDGE
		"red_mesa":
			return SubBiome.AMBER_CANYON_BADLANDS
		"copper_uplands":
			return SubBiome.CINDER_CHARRED_THICKET if (lithology == LITH_BASALT or lithology == LITH_SCORIA) else SubBiome.AMBER_CANYON_BADLANDS
		"wind_grassland", "windscar_prairie":
			return SubBiome.STEPPE_WINDGRASS_PLATEAU
		"alluvial", "windward_meadows", "eastmere_lowlands":
			return SubBiome.DAWNCREST_ALLUVIAL_FARMLAND
		"coastal_bay":
			return SubBiome.COASTAL_SALTMARSH_HARBOR
		"deepwell_mycelium":
			return SubBiome.UNDERDARK_MYCELIUM_CAVERN
		"deepwell_karst":
			return SubBiome.DEEPWELL_SALT_KARST_DARKRIVER
	match biome:
		B_COASTAL:
			return SubBiome.COASTAL_SALTMARSH_HARBOR
		B_MEADOW:
			return SubBiome.DAWNCREST_ALLUVIAL_FARMLAND
		B_FOREST:
			return SubBiome.ANCIENT_DENSE_PINEWOOD if (moisture >= 0.68 and elevation_m >= 28.0) else SubBiome.BIRCH_SUNLIT_GROVE
		B_CANYON:
			return SubBiome.AMBER_CANYON_BADLANDS
		B_STEPPE:
			return SubBiome.HIGHLAND_WINDSWEPT_LARCH if elevation_m >= 95.0 else SubBiome.STEPPE_WINDGRASS_PLATEAU
		B_BASALT:
			return SubBiome.CINDER_CHARRED_THICKET
		B_ALPINE:
			return SubBiome.ALPINE_FROST_RIDGE if elevation_m >= 140.0 else SubBiome.HIGHLAND_WINDSWEPT_LARCH
		B_MARSH:
			return SubBiome.MISTFEN_WILLOW_MIRE
	return SubBiome.BIRCH_SUNLIT_GROVE


## Bit-identical mirror of Rust `ecology_bands::ecology_voronoi_grove`.
static func eco_voronoi_grove(seed_value: int, x_m: float, z_m: float, cell_m: float) -> float:
	var pitch: float = max(cell_m, 16.0)
	var sx: float = x_m / pitch
	var sz: float = z_m / pitch
	var cx: int = int(floor(sx))
	var cz: int = int(floor(sz))
	var best_d2: float = 1.0e9
	var best_strength: float = 0.5
	for dz in range(-1, 2):
		for dx in range(-1, 2):
			var gx: int = cx + dx
			var gz: int = cz + dz
			var jx: float = eco_unit(seed_value, gx, gz, 211)
			var jz: float = eco_unit(seed_value, gx, gz, 212)
			var px: float = float(gx) + 0.15 + 0.70 * jx
			var pz: float = float(gz) + 0.15 + 0.70 * jz
			var ddx: float = sx - px
			var ddz: float = sz - pz
			var d2: float = ddx * ddx + ddz * ddz
			if d2 < best_d2:
				best_d2 = d2
				best_strength = 0.45 + 0.55 * eco_unit(seed_value, gx, gz, 213)
	var core: float = 1.0 - eco_smooth(0.18, 0.76, sqrt(best_d2))
	var detail: float = eco_value_noise(seed_value, x_m / 28.0, z_m / 28.0, 214)
	return clamp(0.68 * core * best_strength + 0.32 * detail, 0.0, 1.0)


## Bit-identical mirror of Rust `ecology_bands::plan_sub_biome_4layer_chunk`.
static func eco_plan_sub_biome_4layer_chunk(
	source: Object,
	seed_value: int,
	chunk_x: int,
	chunk_z: int,
	sub_biome: int
) -> Dictionary:
	var profile: Dictionary = eco_sub_biome_layer_profile(sub_biome)
	var canopy_d: float = float(profile.canopy_density)
	var midstory_d: float = float(profile.midstory_density)
	var ground_d: float = float(profile.groundcover_density)
	var deadwood_d: float = float(profile.deadwood_lithic_density)
	var grove_cell_m: float = float(profile.grove_cell_m)
	var glade_floor: float = float(profile.glade_floor)
	var plan := {
		"seed": seed_value,
		"chunk": Vector2i(chunk_x, chunk_z),
		"sub_biome": int(profile.sub_biome),
		"sub_biome_id": str(profile.sub_biome_id),
		"slots": [],
		"rejected_exclusion": 0,
		"rejected_wet": 0,
		"rejected_slope": 0,
		"rejected_floating": 0,
	}
	for layer in 4:
		var stride: float = SUB_BIOME_4LAYER_STRIDES[layer]
		var per_edge: int = int(ECO_CHUNK_M / stride)
		var salt: int = 300 + 16 * layer
		var probe_r: float = SUB_BIOME_4LAYER_PROBE_R[layer]
		var relief_limit: float = SUB_BIOME_4LAYER_RELIEF_LIMIT[layer]
		var max_slope: float = SUB_BIOME_4LAYER_MAX_SLOPE[layer]
		for cj in per_edge:
			for ci in per_edge:
				var gx: int = chunk_x * per_edge + ci
				var gz: int = chunk_z * per_edge + cj
				var jx: float = eco_unit(seed_value, gx, gz, salt)
				var jz: float = eco_unit(seed_value, gx, gz, salt + 1)
				var px: float = (float(gx) + 0.15 + 0.70 * jx) * stride
				var pz: float = (float(gz) + 0.15 + 0.70 * jz) * stride

				var context: Dictionary = _eco_context(source, seed_value, px, pz)
				if bool(context.paved) or float(context.settlement) < 0.0 \
						or float(context.road) < ECO_ROAD_CORRIDOR_M \
						or (layer == SubBiomeLayer4.CANOPY and float(context.road) < ECO_ROAD_CANOPY_M):
					plan.rejected_exclusion += 1
					continue

				var center_sample: Dictionary = _eco_terrain(source, seed_value, px, pz)
				var center: float = float(center_sample.height)
				var water_surface: float = float(center_sample.water_surface)
				var freeboard: float = max(center - water_surface, 0.0)
				var water_clearance: float = min(float(context.water), freeboard * ECO_SHORE_RUN)
				if center < water_surface + ECO_WATERBED_M or water_clearance < 1.0:
					plan.rejected_wet += 1
					continue

				var clump: float = eco_voronoi_grove(seed_value, px, pz, grove_cell_m)
				var ecotone_edge: float = clamp(1.0 - clamp(abs(clump - 0.44) * 1.9, 0.0, 0.78), 0.0, 1.0)
				var density: float = 0.0
				match layer:
					SubBiomeLayer4.CANOPY:
						density = canopy_d * (glade_floor + (1.0 - glade_floor) * clump)
					SubBiomeLayer4.MIDSTORY:
						density = midstory_d * (0.42 + 0.58 * max(ecotone_edge, 0.5 * clump))
					SubBiomeLayer4.GROUNDCOVER:
						density = ground_d * (0.68 + 0.32 * (1.0 - 0.35 * clump))
					SubBiomeLayer4.DEADWOOD_LITHIC:
						density = deadwood_d * (0.45 + 0.55 * clump)
				density = clamp(density, 0.0, 0.96)
				if eco_unit(seed_value, gx, gz, salt + 2) >= density:
					continue

				var east: float = float(_eco_terrain(source, seed_value, px + probe_r, pz).height)
				var west: float = float(_eco_terrain(source, seed_value, px - probe_r, pz).height)
				var south: float = float(_eco_terrain(source, seed_value, px, pz + probe_r).height)
				var north: float = float(_eco_terrain(source, seed_value, px, pz - probe_r).height)
				var support_min: float = min(min(min(min(center, east), west), south), north)
				var support_max: float = max(max(max(max(center, east), west), south), north)
				if support_min < water_surface + ECO_WATERBED_M:
					plan.rejected_wet += 1
					continue

				var gxd: float = (east - west) / (2.0 * probe_r)
				var gzd: float = (south - north) / (2.0 * probe_r)
				var slope: float = eco_slope_deg_from_grade(sqrt(gxd * gxd + gzd * gzd))
				if slope > max_slope or (layer != SubBiomeLayer4.DEADWOOD_LITHIC and slope >= ECO_CLIFF_SLOPE_DEG):
					plan.rejected_slope += 1
					continue

				var relief: float = support_max - support_min
				if relief > relief_limit:
					plan.rejected_floating += 1
					continue

				var embed: float = 0.0
				match layer:
					SubBiomeLayer4.DEADWOOD_LITHIC:
						embed = clamp(0.12 + 0.45 * relief, 0.12, 0.9)
					SubBiomeLayer4.CANOPY, SubBiomeLayer4.MIDSTORY:
						embed = clamp(0.05 + 0.50 * relief, 0.05, 0.45)
					SubBiomeLayer4.GROUNDCOVER:
						embed = clamp(0.02 + 0.25 * relief, 0.02, 0.12)

				plan.slots.append({
					"layer": layer,
					"cell": Vector2i(gx, gz),
					"sub_biome": int(profile.sub_biome),
					"x": px,
					"z": pz,
					"y": support_min - embed,
					"embed": embed,
					"slope": slope,
					"yaw_seed": eco_hash(seed_value, gx, gz, salt + 4),
					"scale": 0.84 + 0.34 * eco_unit(seed_value, gx, gz, salt + 6),
					"clump": clump,
				})
	return plan


static func eco_sub_biome_4layer_plan_text(plan: Dictionary) -> String:
	var chunk: Vector2i = plan.chunk
	var parts := PackedStringArray()
	parts.append("subbiome_4layer_plan.v1|%d|%d|%d|%s\n" % [plan.seed, chunk.x, chunk.y, str(plan.sub_biome_id)])
	for s: Dictionary in plan.slots:
		var cell: Vector2i = s.cell
		parts.append("s|%s|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d\n" % [
			SUB_BIOME_4LAYER_NAMES[int(s.layer)],
			cell.x,
			cell.y,
			int(floor(float(s.x) * 100.0 + 0.5)),
			int(floor(float(s.z) * 100.0 + 0.5)),
			int(floor(float(s.y) * 100.0 + 0.5)),
			int(floor(float(s.embed) * 1000.0 + 0.5)),
			int(floor(float(s.slope) * 10.0 + 0.5)),
			int(s.yaw_seed),
			int(floor(float(s.scale) * 1000.0 + 0.5)),
			int(floor(float(s.clump) * 1024.0 + 0.5)),
		])
	return "".join(parts)


static func eco_sub_biome_4layer_plan_digest(plan: Dictionary) -> String:
	var hashing := HashingContext.new()
	hashing.start(HashingContext.HASH_SHA256)
	hashing.update(eco_sub_biome_4layer_plan_text(plan).to_utf8_buffer())
	return hashing.finish().hex_encode()


static func eco_sub_biome_4layer_counts(plan: Dictionary) -> Array[int]:
	var counts: Array[int] = [0, 0, 0, 0]
	for slot: Dictionary in plan.slots:
		counts[int(slot.layer)] += 1
	return counts


## Loads the verified 4-layer catalog species palette for one of the 12 canonical
## sub-biomes directly from res://data/full_catalog_biome_rules.json.
static func get_sub_biome_4layer_palette(sub_biome_id: String) -> Dictionary:
	if _sub_biome_4layer_rules_cache.is_empty():
		var path := "res://data/full_catalog_biome_rules.json"
		if FileAccess.file_exists(path):
			var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
			if parsed is Dictionary:
				var subs: Variant = (parsed as Dictionary).get("sub_biomes", {})
				if subs is Dictionary:
					_sub_biome_4layer_rules_cache = (subs as Dictionary).duplicate(true)
	var sb_v: Variant = _sub_biome_4layer_rules_cache.get(sub_biome_id, {})
	if not (sb_v is Dictionary):
		return {}
	var sb: Dictionary = sb_v as Dictionary
	var layers_v: Variant = sb.get("ecology_layers", {})
	if layers_v is Dictionary:
		return (layers_v as Dictionary).duplicate(true)
	return {}


## Hard anti-regression world-atlas exclusion check for GDScript callers:
## strictly rejects ALL 5 capitals, ALL 9 towns, ALL 7 postroads (with verge
## safety buffer), and ALL 2 rivers (with bank safety buffer).
static func is_point_excluded_by_atlas(
	point: Vector2,
	atlas: Dictionary,
	layer_name: String = "canopy",
	margin_m: float = 0.0
) -> bool:
	var pad: float = maxf(margin_m, 0.0)
	for site_v: Variant in (atlas.get("sites", []) as Array):
		if not (site_v is Dictionary):
			continue
		var site: Dictionary = site_v as Dictionary
		var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
		var radius: float = float(site.get("radius_m", 0.0)) + pad
		if point.distance_squared_to(center) <= radius * radius:
			return true
	var road_extra: float = maxf(ECO_ROAD_CANOPY_M if layer_name == "canopy" else ECO_ROAD_CORRIDOR_M, pad)
	for road_v: Variant in (atlas.get("roads", []) as Array):
		if not (road_v is Dictionary):
			continue
		var road: Dictionary = road_v as Dictionary
		var pts: Array = road.get("points", []) as Array
		var half_w: float = 0.5 * float(road.get("width_m", 8.0)) + road_extra
		for i in range(1, pts.size()):
			var pa_a: Array = pts[i - 1] as Array
			var pb_a: Array = pts[i] as Array
			var pa := Vector2(float(pa_a[0]), float(pa_a[1]))
			var pb := Vector2(float(pb_a[0]), float(pb_a[1]))
			var closest := Geometry2D.get_closest_point_to_segment(point, pa, pb)
			if point.distance_squared_to(closest) <= half_w * half_w:
				return true
	var river_extra: float = maxf(1.5, pad)
	for river_v: Variant in (atlas.get("rivers", []) as Array):
		if not (river_v is Dictionary):
			continue
		var river: Dictionary = river_v as Dictionary
		var pts: Array = river.get("points", []) as Array
		var half_w: float = 0.5 * float(river.get("width_m", 32.0)) + river_extra
		for i in range(1, pts.size()):
			var pa_a: Array = pts[i - 1] as Array
			var pb_a: Array = pts[i] as Array
			var pa := Vector2(float(pa_a[0]), float(pa_a[1]))
			var pb := Vector2(float(pb_a[0]), float(pb_a[1]))
			var closest := Geometry2D.get_closest_point_to_segment(point, pa, pb)
			if point.distance_squared_to(closest) <= half_w * half_w:
				return true
	return false

