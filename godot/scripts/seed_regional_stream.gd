extends Node3D

## Stream the atlas and its planted countryside. Surveyed positions and
## bearing probes use world coordinates independently of graphics quality.
const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const Expansion = preload("res://scripts/seed_city_expansion.gd")
const Ecotone = preload("res://scripts/seed_ecotone_stream.gd")
const Round5Habitat = preload("res://scripts/seed_round5_habitat.gd")
const Fixtures = preload("res://scripts/seed_fixture_library.gd")
const CityDresser = preload("res://scripts/seed_city_dresser.gd")
const ROAD_SHADER = preload("res://shaders/capital_cobble_relief.gdshader")
signal terrain_exclusions_changed(source_id: String, records: Array)

const PILOT := "pilot_port_hydro_megacity"
const BUILDINGS := ["civic", "market", "housing", "watch", "trade", "stable", "farmhouse"]
const CELL_M := 64.0
const SITE_ENTER_M := 250.0
const SITE_LEAVE_M := 310.0
const ROAD_ENTER_M := 210.0
const ROAD_LEAVE_M := 254.0
const MAX_JOBS := 2
const EXCLUSION_REFRESH_USEC := 250000

var _atlas: Dictionary
var _seed_value: int
var _hydrator: RefCounted
var _ground: Callable
var _ground_streamed: Callable
var _outside: Callable
var _clearings: Array
var _sections: Array[Dictionary]
var _routes: Dictionary = {}
var _site_lots: Dictionary = {}
var _terrain_exclusions: Array[Dictionary] = []
var _exclusion_cells: Dictionary = {}
var _prop_exclusion_cells: Dictionary = {}
var _wild_plans: Dictionary = {}
var _surveyed_footings: Dictionary = {}
var _lot_reservations: Dictionary = {}
var _exclusions_dirty_since := -1
var _ecotone := Ecotone.new()
var _pumps := 0
var _road_material: ShaderMaterial
var _water: Dictionary = {}
var _wave_time := 0.0
var _groups: Dictionary = {}
var _queue: Array[Dictionary] = []
var _wild_cells: Array[Vector2i] = []
var _sequence := 0
var _revision := -1
var _cell := Vector2i.MAX
var _focus := Vector2.INF
var _tier := ""
var _bounds: Dictionary = {}
var _missing: Dictionary = {}
var _round5_catalog: Dictionary = {}
var _town_precinct_dresser: Node3D = null
var _town_precinct_summary: Dictionary = {}
var _town_precinct_sites: PackedStringArray = PackedStringArray()
var _town_precinct_interactables: Array[Dictionary] = []
var _town_precinct_dirty: bool = false
var _known_town_precinct_ids: Dictionary = {}


func _exit_tree() -> void:
	clear_town_precincts()


func configure(atlas: Dictionary, world_seed: int, hydrator: RefCounted, ground: Callable,
		outside: Callable, clearings: Array, climate: Callable = Callable(), streamed_ground: Callable = Callable()) -> void:
	_atlas = atlas
	_seed_value = world_seed
	_hydrator = hydrator
	_ground = ground
	_ground_streamed = streamed_ground
	_outside = outside
	_clearings = clearings
	for group: Dictionary in _groups.values():
		group.root.free()
	_groups.clear()
	clear_town_precincts()
	_queue.clear()
	_wild_cells.clear()
	_water.clear()
	_bounds.clear()
	_missing.clear()
	_routes.clear()
	_site_lots.clear()
	_terrain_exclusions.clear()
	_exclusion_cells.clear()
	_prop_exclusion_cells.clear()
	_wild_plans.clear()
	_surveyed_footings.clear()
	_lot_reservations.clear()
	_round5_catalog = Round5Habitat.catalog(_hydrator)
	_exclusions_dirty_since = -1
	_revision = -1
	_focus = Vector2.INF
	_cell = Vector2i.MAX
	_sections = Plan.road_sections(_atlas)
	for section: Dictionary in _sections + Plan.road_sections(_atlas, "rivers"):
		var key := _grid((section.a + section.b) * 0.5)
		if not _routes.has(key):
			_routes[key] = []
		var footprint := Plan.route_footprint(section)
		section.footprint = footprint
		_routes[key].append(section)
		_add_exclusion(footprint, false)
		# The native prop solver consumes axis-aligned boxes. Give it short
		# sections of the true verge instead of the diagonal's enclosing square.
		var count := maxi(1, ceili(section.a.distance_to(section.b) / 6.0))
		for segment in count:
			var piece := Plan.route_footprint(section, float(segment) / count, float(segment + 1) / count)
			piece.id = "%s/%d" % [section.id, segment]
			_index_exclusion(_prop_exclusion_cells, piece)
		if not section.river:
			for lot: Dictionary in _roadside_lots(section):
				_reserve_lot(lot.reservation_id, "fixture", lot)
	var plantings: Array[Dictionary] = []
	for site: Dictionary in _atlas.get("sites", []):
		if site.id != PILOT:
			plantings.append_array(Plan.farm_plantings(site, _sections, _seed_value))
	_ecotone.configure(self, _atlas, _seed_value, _hydrator, _ground, _outside,
		_ecology_blocked, climate, plantings)
	for site: Dictionary in _atlas.get("sites", []):
		if site.id == PILOT:
			continue
		var lots := Plan.settlement(site, _sections, _seed_value, has_baked_ecology(), _round5_catalog.get("entries", {}))
		for i in lots.size():
			lots[i].sequence = i
		if site.kind == "town":
			for lot: Dictionary in lots:
				_resolve_town_corner(lot, lots, _half_bounds(lot.entry).length())
		else:
			_resolve_capital_lots(lots)
		_site_lots[site.id] = lots
		for lot: Dictionary in lots:
			var kind := "building" if lot.role in BUILDINGS else "town_lot"
			_reserve_lot("%s/%d" % [site.id, lot.sequence], kind, lot)
		if site.id == "town_caravan_crossing":
			_expand_trade_frontage(site, lots)
		if has_baked_ecology():
			var center := Vector2(site.x, site.z)
			var yaw := -Plan.settlement_axis(center, _sections).angle()
			var fields := Plan.farm_fields(site)
			for i in fields.size():
				_add_exclusion(Plan.footprint("%s/field_%d" % [site.id, i], "farm_land",
					Plan.rotated_rect(fields[i], center, yaw)), true)
	_road_material = ShaderMaterial.new()
	_road_material.shader = ROAD_SHADER
	_road_material.set_shader_parameter("relief_strength", 0.86)
	_road_material.set_shader_parameter("moss_intensity", 0.45)
	_road_material.set_shader_parameter("wetness_global", 0.0)
	_road_material.set_shader_parameter("road_cross_section", true)
	terrain_exclusions_changed.emit("regional_atlas", _terrain_exclusions)
	set_process(false)


func _expand_trade_frontage(site: Dictionary, lots: Array) -> void:
	var expansion := Expansion.new(_hydrator)
	var center := Vector2(site.x, site.z)
	var angle := Plan.settlement_axis(center, _sections).angle()
	var lanes := Plan.town_approaches(lots, _sections, BUILDINGS)
	var signs := lots.filter(func(lot: Dictionary) -> bool: return lot.role == "sign")
	var added := 0
	for slot: Dictionary in Expansion.frontage(site.id):
		if added >= Expansion.BUDGETS[site.id]:
			break
		var item := expansion.select(site.id, slot.id, slot.kind_index, _seed_value)
		if item.is_empty():
			continue
		var point: Vector2 = center + slot.offset.rotated(angle)
		if item.role == "sign" and signs.any(func(other: Dictionary) -> bool: return point.distance_to(other.point) < 16.0):
			continue
		if not Plan.clears_town_approaches(point, item.radius, lanes) \
				or not Plan.is_clear(point, item.radius, _clearings, []) \
				or not _trade_frontage_clear(point, item.radius):
			continue
		var lot := {"entry": item.entry, "role": item.role, "point": point, "yaw": slot.yaw - angle,
			"round6_slot": slot.id, "min_y": item.min_y, "max_slope": item.max_slope,
			"approaches": lanes, "sequence": lots.size()}
		_reserve_lot(slot.id, "town_lot", lot)
		if lot.has("reservation_id"):
			lots.append(lot)
			if item.role == "sign":
				signs.append(lot)
			added += 1


func _trade_frontage_clear(point: Vector2, radius: float, own_id: String = "") -> bool:
	var cell := _grid(point)
	for z in range(cell.y - 1, cell.y + 2):
		for x in range(cell.x - 1, cell.x + 2):
			for record: Dictionary in _exclusion_cells.get(Vector2i(x, z), []):
				if not own_id.is_empty() and record.id == own_id:
					continue
				var apron := 1.5 if record.kind == "building" else 0.5
				if Plan.hits_footprint(point, radius + apron, record):
					return false
	return true


func _grid(p: Vector2) -> Vector2i:
	return Vector2i((p / CELL_M).floor())


func _process(delta: float) -> void:
	if not _queue.is_empty() or not _wild_cells.is_empty() or _ecotone.has_pending():
		pump(false)
	if not _water.is_empty():
		_wave_time += delta
		for mat: ShaderMaterial in _water.values():
			mat.set_shader_parameter("wave_time", _wave_time)


## One frame of regional work. Explicit drains may wait for exact assets
## and support, while the live callback only claims prepared work.
func pump(allow_blocking: bool = true) -> void:
	var started := Time.get_ticks_usec()
	var sample_ground := _ground_streamed if not allow_blocking and _ground_streamed.is_valid() else _ground
	_pumps += 1
	if not _wild_cells.is_empty():
		var cell: Vector2i = _wild_cells.pop_front()
		if not _mount_wild_cell(cell, sample_ground):
			_wild_cells.append(cell)
	if _pumps % 3 == 0 and _ecotone.has_pending():
		_ecotone.step(started + 1400, sample_ground, allow_blocking)
	for n in MAX_JOBS:
		if _queue.is_empty():
			break
		if Time.get_ticks_usec() - started >= 1500:
			break
		var job: Dictionary = _queue.back()
		var group: Dictionary = _groups[job.group]
		var finished: bool
		if job.get("river", false):
			finished = _stream_river(job, group, sample_ground)
		elif job.has("route"):
			finished = _pave(job, group, sample_ground)
		else:
			finished = _mount(job, group, sample_ground, allow_blocking)
		if not finished:
			break
		_queue.pop_back()
	if _ecotone.has_pending() and Time.get_ticks_usec() - started < 1250:
		_ecotone.step(started + 1500, sample_ground, allow_blocking)
	if _exclusions_dirty_since >= 0 and (_queue.is_empty() \
			or Time.get_ticks_usec() - _exclusions_dirty_since >= EXCLUSION_REFRESH_USEC):
		_exclusions_dirty_since = -1
		_publish_exclusions.call_deferred()
	if _town_precinct_dirty and _queue.is_empty():
		_town_precinct_dirty = false
		_sync_active_town_precincts(allow_blocking)
	set_process(not _queue.is_empty() or not _wild_cells.is_empty() or not _water.is_empty() or _ecotone.has_pending() or _town_precinct_dirty)


func _new_group(key: String, kind: String, center: Vector2, radius: float, lots: Array) -> void:
	var holder := Node3D.new()
	holder.name = key
	holder.set_meta("regional_kind", kind)
	add_child(holder)
	_groups[key] = {"root": holder, "kind": kind, "center": center, "radius": radius,
		"footprints": [], "assets": 0, "buildings": 0, "paving": 0, "rejected": 0,
		"crossings_without_bearing": 0, "jobs": [], "surface": null}
	for lot: Dictionary in lots:
		var job := lot.duplicate()
		job.group = key
		job.sequence = _sequence
		job.node = null
		var id := str(job.get("reservation_id", ""))
		if _surveyed_footings.has(id):
			job.point = _surveyed_footings[id]
		_sequence += 1
		_groups[key].jobs.append(job)
		if kind == "wilderness":
			_queue.push_front(job)
		else:
			_queue.append(job)


func update_viewer(viewer: Vector3, tier: String, edit_revision: int = 0) -> void:
	if not viewer.is_finite():
		return
	var p := Vector2(viewer.x, viewer.z)
	var next := _grid(p)
	var changed := _tier != tier
	var edited := _revision != edit_revision
	if next == _cell and not changed and not edited and p.distance_squared_to(_focus) < 16.0 * 16.0:
		return
	_revision = edit_revision
	if edited:
		_queue.clear()
		_wild_plans.clear()
	_tier = tier
	_focus = p
	_cell = next
	for key: String in _groups.keys():
		var rec: Dictionary = _groups[key]
		if p.distance_to(rec.center) > float(rec.radius):
			if rec.kind == "town":
				_town_precinct_dirty = true
			_water.erase(key)
			rec.root.free()
			_groups.erase(key)
			continue
		if edited:
			if rec.kind == "town":
				_town_precinct_dirty = true
			# Re-probe in the same order, keeping unaffected instances and
			# their collision bodies alive while neighboring jobs are pending.
			rec.footprints.clear()
			rec.rejected = 0
			rec.crossings_without_bearing = 0
			_queue.append_array(rec.jobs)
		if changed:
			for child: Node3D in rec.root.get_children():
				_visibility(child)
	_queue = _queue.filter(func(job: Dictionary) -> bool: return _groups.has(job.group))
	for site: Dictionary in _atlas.get("sites", []):
		if site.id == PILOT or _groups.has(site.id):
			continue
		var center := Vector2(site.x, site.z)
		if p.distance_to(center) <= SITE_ENTER_M:
			_new_group(site.id, site.kind, center, SITE_LEAVE_M, _site_lots[site.id])
			if site.kind == "town":
				_town_precinct_dirty = true
	if not _has_active_town_group():
		clear_town_precincts()
		_town_precinct_dirty = false
	var route_reach := ceili(ROAD_ENTER_M / CELL_M)
	_wild_cells.clear()
	for z in range(next.y - route_reach, next.y + route_reach + 1):
		for x in range(next.x - route_reach, next.x + route_reach + 1):
			var key := Vector2i(x, z)
			for section: Dictionary in _routes.get(key, []):
				var mid: Vector2 = (section.a + section.b) * 0.5
				var enter := 128.0 if section.river else ROAD_ENTER_M
				if _groups.has(section.id) or p.distance_to(mid) > enter:
					continue
				if section.river:
					_new_group(section.id, "river", mid, 166.0, [section])
					continue
				_new_group(section.id, "road", mid, ROAD_LEAVE_M, [section] + _roadside_lots(section))
			_queue_wild_cell(key)
	for key: Vector2i in _wild_plans.keys():
		if p.distance_squared_to((Vector2(key) + Vector2(0.5, 0.5)) * CELL_M) > 700.0 * 700.0:
			_wild_plans.erase(key)
	_ecotone.update(p, tier, edit_revision)
	# Order is fixed inside each settlement. A late loading road or feature
	# cannot affect which lot wins a conflict after walking in from another side.
	var weights := {"road": 1, "river": 1, "capital": 2, "town": 2, "wilderness": 3}
	for item: Dictionary in _queue:
		item.priority = weights[_groups[item.group].kind]
		if item.has("route"):
			item.priority = 0 if p.distance_to(_groups[item.group].center) < 50.0 else 2
	_queue.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return a.priority > b.priority if a.priority != b.priority else a.sequence > b.sequence)
	set_process(not _queue.is_empty() or not _wild_cells.is_empty() or not _water.is_empty() or _ecotone.has_pending() or _town_precinct_dirty)


func _has_active_town_group() -> bool:
	for rec: Dictionary in _groups.values():
		if str(rec.get("kind", "")) == "town":
			return true
	return false


func clear_town_precincts() -> void:
	if _town_precinct_dresser != null and is_instance_valid(_town_precinct_dresser):
		if _town_precinct_dresser.has_method("clear_district_grammar"):
			_town_precinct_dresser.call("clear_district_grammar")
		if _town_precinct_dresser.get_parent() == self:
			remove_child(_town_precinct_dresser)
		_town_precinct_dresser.free()
	_town_precinct_dresser = null
	_town_precinct_summary.clear()
	_town_precinct_sites = PackedStringArray()
	_town_precinct_interactables.clear()


func get_town_precinct_summary() -> Dictionary:
	return _town_precinct_summary.duplicate(true)


func get_town_precinct_interactables() -> Array[Dictionary]:
	return _town_precinct_interactables.duplicate(true)


## M2-08 runtime wiring: dress procedural town greens via SeedCityDresser.dress_town_precincts().
## Can be invoked explicitly (all_towns=true or filtered to active towns) or automatically
## when regional town groups finish streaming in.
func dress_town_precincts(options: Dictionary = {}) -> Dictionary:
	if _atlas.is_empty() or _hydrator == null:
		return {"ok": false, "reason": "regional_stream_unconfigured", "precinct_count": 0, "placed": 0}
	var all_towns: bool = bool(options.get("all_towns", true))
	var active_ids: Array[String] = []
	for key: String in _groups.keys():
		var rec: Dictionary = _groups[key] as Dictionary
		if str(rec.get("kind", "")) == "town" and int(rec.get("buildings", 0)) > 0:
			active_ids.append(key)
	var atlas_for_dress: Dictionary = _atlas
	if not all_towns:
		if active_ids.is_empty():
			clear_town_precincts()
			return {"ok": true, "scope": "towns", "precinct_count": 0, "placed": 0, "by_district": {}}
		var filtered_sites: Array = []
		for site_v: Variant in (_atlas.get("sites", []) as Array):
			if site_v is Dictionary and active_ids.has(str((site_v as Dictionary).get("id", ""))):
				filtered_sites.append(site_v)
		atlas_for_dress = _atlas.duplicate(false)
		atlas_for_dress["sites"] = filtered_sites
	clear_town_precincts()
	var dresser: Node3D = CityDresser.new() as Node3D
	dresser.name = "TownPrecinctDresser"
	add_child(dresser)
	_town_precinct_dresser = dresser
	var mount_enabled: bool = bool(options.get("mount", true))
	var sample_ground: Callable = _ground
	var obstacles: Array = []
	for tid: String in active_ids:
		var rec: Dictionary = _groups[tid] as Dictionary
		for job: Dictionary in (rec.get("jobs", []) as Array):
			if is_instance_valid(job.get("node", null)):
				var p2: Vector2 = job.get("point", Vector2.ZERO) as Vector2
				var r: float = _half_bounds(str(job.get("entry", ""))).length()
				obstacles.append({"pos": Vector3(p2.x, (job.node as Node3D).position.y, p2.y), "radius": maxf(r, 0.85)})
	var support_fn := func(px: float, pz: float, ref_y: float) -> Dictionary:
		if not sample_ground.is_valid():
			return {"ok": true, "y": ref_y}
		var g: Variant = sample_ground.call(px, pz)
		if not (g is Dictionary):
			return {"ok": false}
		var gd: Dictionary = g as Dictionary
		if bool(gd.get("pending", false)):
			return {"ok": false}
		if not Plan.dry_site(gd, 28.0, 0.08):
			return {"ok": false}
		return {"ok": true, "y": float(gd.get("height_m", ref_y))}
	var extra_reject := func(pos: Vector3, radius: float) -> String:
		var xz := Vector2(pos.x, pos.z)
		if _near_road(xz, radius + 0.45):
			return "vehicle_lane"
		if _outside.is_valid() and not bool(_outside.call(xz)):
			return "capital_exclusion"
		return ""
	var ctx: Dictionary = {
		"hydrator": _hydrator,
		"mount": mount_enabled,
		"support_fn": support_fn,
		"obstacles": obstacles,
		"extra_reject": extra_reject,
	}
	var summary: Dictionary = dresser.call("dress_town_precincts", _seed_value, atlas_for_dress, _hydrator, ctx) as Dictionary
	_town_precinct_summary = summary.duplicate(true)
	_town_precinct_sites = PackedStringArray(active_ids)
	_town_precinct_interactables.clear()
	var grammar_dresser: Variant = dresser.call("get_grammar_dresser") if dresser.has_method("get_grammar_dresser") else null
	if grammar_dresser != null and is_instance_valid(grammar_dresser) and grammar_dresser.has_method("get_interactables"):
		for it_v: Variant in (grammar_dresser.call("get_interactables") as Array):
			if it_v is Dictionary:
				var it_copy: Dictionary = (it_v as Dictionary).duplicate(true)
				it_copy["source"] = "m2_08_town_precinct"
				_town_precinct_interactables.append(it_copy)
	if int(summary.get("placed", 0)) == 0 and not mount_enabled:
		clear_town_precincts()
		_town_precinct_summary = summary.duplicate(true)
	return _town_precinct_summary.duplicate(true)


func _get_known_town_precinct_ids() -> Dictionary:
	if _known_town_precinct_ids.is_empty():
		var probe: Node3D = CityDresser.new() as Node3D
		if probe.has_method("get_town_precincts"):
			for p_v: Variant in (probe.call("get_town_precincts") as Array):
				if p_v is Dictionary:
					var sid: String = str((p_v as Dictionary).get("site_id", ""))
					if not sid.is_empty():
						_known_town_precinct_ids[sid] = true
		probe.free()
	return _known_town_precinct_ids


func _sync_active_town_precincts(allow_blocking: bool) -> void:
	if not allow_blocking:
		return
	var known_town_ids: Dictionary = _get_known_town_precinct_ids()
	var active_towns: PackedStringArray = PackedStringArray()
	for key: String in _groups.keys():
		var rec: Dictionary = _groups[key] as Dictionary
		if str(rec.get("kind", "")) == "town" and int(rec.get("buildings", 0)) > 0 and known_town_ids.has(key):
			active_towns.append(key)
	active_towns.sort()
	if active_towns.is_empty():
		clear_town_precincts()
		return
	if active_towns == _town_precinct_sites and _town_precinct_dresser != null and is_instance_valid(_town_precinct_dresser):
		return
	dress_town_precincts({"all_towns": false, "mount": true})


func _near_site(point: Vector2, margin: float) -> bool:
	for site: Dictionary in _atlas.get("sites", []):
		if point.distance_to(Vector2(site.x, site.z)) < float(site.radius_m) + margin:
			return true
	return false


func _roadside_lots(section: Dictionary) -> Array[Dictionary]:
	var mid: Vector2 = (section.a + section.b) * 0.5
	if not section.marker or _near_site(mid, -34.0):
		return []
	var edge: Vector2 = (section.side_a + section.side_b) * 0.5
	var tangent: Vector2 = section.a.direction_to(section.b)
	var shoulder := mid + edge + edge.normalized() * 1.8
	var marker := "c10_rdw_carved_granite_milestone"
	var authored: Dictionary = _round5_catalog.get("entries", {})
	var choice := posmod(floori(mid.x) + floori(mid.y) * 3 + _seed_value, 7)
	if choice == 0 and authored.has("mc_wild_crossroads_notice_board_lamp"):
		marker = "mc_wild_crossroads_notice_board_lamp"
	elif choice == 1 and authored.has("mc_wild_wayside_timber_mile_shrine"):
		marker = "mc_wild_wayside_timber_mile_shrine"
	return [{"entry": marker, "point": shoulder,
		"role": "marker", "yaw": -tangent.angle(), "reservation_id": section.id + "/marker"},
		{"entry": "c10_rdw_night_guide_stone_lantern", "point": shoulder + tangent * 2.45,
		"role": "road_lantern", "yaw": -edge.angle() - PI * 0.5, "reservation_id": section.id + "/road_lantern"}]


func _near_road(point: Vector2, margin: float) -> bool:
	var cell := _grid(point)
	for z in range(cell.y - 1, cell.y + 2):
		for x in range(cell.x - 1, cell.x + 2):
			for section: Dictionary in _routes.get(Vector2i(x, z), []):
				if not section.river and Plan.hits_footprint(point, margin, section.footprint):
					return true
	return false


func _queue_wild_cell(cell: Vector2i) -> void:
	if not Plan.is_cluster_cell(cell, _seed_value) or _groups.has("land_%d_%d" % [cell.x, cell.y]):
		return
	var center := (Vector2(cell) + Vector2(0.5, 0.5)) * CELL_M
	if _focus.distance_squared_to(center) <= 128.0 * 128.0 and _wild_center_is_clear(center):
		_wild_cells.append(cell)


func _wild_center_is_clear(center: Vector2) -> bool:
	return _outside.call(center) and not _near_site(center, 24.0) and not _near_road(center, 23.0) \
		and Plan.is_clear(center, 20.0, _clearings, [])


func _mount_wild_cell(cell: Vector2i, sample_ground: Callable) -> bool:
	var plan := _wild_plan(cell, sample_ground)
	if plan.get("pending", false):
		return false
	var lots: Array = plan.get("lots", [])
	if not lots.is_empty():
		var center := (Vector2(cell) + Vector2(0.5, 0.5)) * CELL_M
		_new_group("land_%d_%d" % [cell.x, cell.y], "wilderness", center, 169.0, lots)
	return true


func _index_exclusion(index: Dictionary, record: Dictionary) -> void:
	var first := _grid(Vector2(record.min_x, record.min_z))
	var last := _grid(Vector2(record.max_x, record.max_z))
	for z in range(first.y, last.y + 1):
		for x in range(first.x, last.x + 1):
			var cell := Vector2i(x, z)
			if not index.has(cell):
				index[cell] = []
			index[cell].append(record)


func _add_exclusion(record: Dictionary, reserve_for_props: bool) -> void:
	_terrain_exclusions.append(record)
	_index_exclusion(_exclusion_cells, record)
	if reserve_for_props:
		_index_exclusion(_prop_exclusion_cells, record)


func _reserve_lot(id: String, kind: String, lot: Dictionary) -> void:
	var bounds := _asset_rect(lot.entry)
	if bounds.has_area():
		var record := Plan.footprint(id, kind, Plan.rotated_rect(bounds, lot.point, lot.yaw))
		lot.reservation_id = id
		_lot_reservations[id] = record
		_add_exclusion(record, true)


func _index_remove(index: Dictionary, record: Dictionary) -> void:
	var first := _grid(Vector2(record.min_x, record.min_z))
	var last := _grid(Vector2(record.max_x, record.max_z))
	for z in range(first.y, last.y + 1):
		for x in range(first.x, last.x + 1):
			var cell := Vector2i(x, z)
			if index.has(cell):
				index[cell].erase(record)


func _move_reservation(job: Dictionary, rect: Rect2) -> void:
	var record: Dictionary = _lot_reservations[job.reservation_id]
	_index_remove(_exclusion_cells, record)
	_index_remove(_prop_exclusion_cells, record)
	record.merge(Plan.footprint(job.reservation_id, record.kind, Plan.rotated_rect(rect, job.point, job.yaw)), true)
	_index_exclusion(_exclusion_cells, record)
	_index_exclusion(_prop_exclusion_cells, record)
	# The local footprint queries are current immediately. Share small lot
	# corrections together so terrain and horizon reindex the atlas once.
	if _exclusions_dirty_since < 0:
		_exclusions_dirty_since = Time.get_ticks_usec()


func _publish_exclusions() -> void:
	terrain_exclusions_changed.emit("regional_atlas", _terrain_exclusions)


func get_terrain_exclusions() -> Array[Dictionary]:
	return _terrain_exclusions.duplicate(true)


func has_baked_ecology() -> bool:
	return _ecotone.enabled()


func _ecology_blocked(point: Vector2, margin: float, cultivated: bool, sample_ground: Callable) -> int:
	if not Plan.is_clear(point, margin, _clearings, []):
		return 1
	var first := _grid(point - Vector2.ONE * margin)
	var last := _grid(point + Vector2.ONE * margin)
	for z in range(first.y, last.y + 1):
		for x in range(first.x, last.x + 1):
			var cell := Vector2i(x, z)
			for record: Dictionary in _exclusion_cells.get(cell, []):
				if (not cultivated or record.kind != "farm_land") and Plan.hits_footprint(point, margin, record):
					return 1
			var wild := _wild_plan(cell, sample_ground)
			if wild.get("pending", false):
				return -1
			if not Plan.is_clear(point, margin, wild.get("reserves", []), []):
				return 1
	return 0


func _wild_plan(cell: Vector2i, sample_ground: Callable = Callable()) -> Dictionary:
	if not Plan.is_cluster_cell(cell, _seed_value):
		return {}
	if _wild_plans.has(cell):
		return _wild_plans[cell]
	var center := (Vector2(cell) + Vector2(0.5, 0.5)) * CELL_M
	var plan := {"lots": [], "reserves": []}
	if not _wild_center_is_clear(center):
		_wild_plans[cell] = plan
		return plan
	var ground_query := sample_ground if sample_ground.is_valid() else _ground
	var sample: Dictionary = ground_query.call(center.x, center.y)
	if sample.get("pending", false):
		return {"pending": true}
	_wild_plans[cell] = plan
	if not Plan.dry_site(sample, 36.0, 0.1):
		return plan
	plan.lots = Plan.wild_cluster(cell, _seed_value, sample.biome_id)
	for i in plan.lots.size():
		var lot: Dictionary = plan.lots[i]
		var rect := _asset_rect(lot.entry)
		if rect.has_area():
			plan.reserves.append(Plan.footprint("land_%d_%d/%d" % [cell.x, cell.y, i], "landmark",
				Plan.rotated_rect(rect, lot.point, lot.yaw)))
	return plan


## Reserve even unloaded lots so that changing stream order cannot put a chest,
## camp or tree in a doorway. Rectangles also feed the native placement solver.
func reservations(cell: Vector2i) -> Array:
	return _collect_reservations(cell, _ground).records


func reservations_streamed(cell: Vector2i) -> Dictionary:
	return _collect_reservations(cell, _ground_streamed if _ground_streamed.is_valid() else _ground)


func _collect_reservations(cell: Vector2i, sample_ground: Callable) -> Dictionary:
	var center := (Vector2(cell) + Vector2(0.5, 0.5)) * CELL_M
	var result: Array = []
	var seen: Dictionary = {}
	for z in range(cell.y - 1, cell.y + 2):
		for x in range(cell.x - 1, cell.x + 2):
			var key := Vector2i(x, z)
			var wild_plan := _wild_plan(key, sample_ground)
			if wild_plan.get("pending", false):
				return {"pending": true, "records": []}
			var records: Array = _prop_exclusion_cells.get(key, [])
			for record: Dictionary in records + wild_plan.get("reserves", []):
				if seen.has(record.id) or not Plan.hits_footprint(center, 57.0, record):
					continue
				seen[record.id] = true
				result.append(record)
	return {"pending": false, "records": result}


func _asset_rect(entry: String) -> Rect2:
	if _bounds.has(entry):
		return _bounds[entry]
	var round5_entry: Dictionary = _round5_catalog.get("entries", {}).get(entry, {})
	if not round5_entry.is_empty():
		return round5_entry.rect
	var path := "res://assets/catalog/%s.meta.json" % entry
	if not FileAccess.file_exists(path):
		return Rect2()
	var meta: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not meta is Dictionary or meta.get("entryId") != entry or not meta.has("bounds"):
		return Rect2()
	var lo: Dictionary = meta.bounds.min
	var hi: Dictionary = meta.bounds.max
	var origin := Vector2(lo.x, lo.z)
	var size := Vector2(hi.x, hi.z) - origin
	if not origin.is_finite() or not size.is_finite() or size.x <= 0.0 or size.y <= 0.0:
		return Rect2()
	var rect := Rect2(origin, size)
	_bounds[entry] = rect
	return rect


func _half_bounds(entry: String) -> Vector2:
	var rect := _asset_rect(entry)
	return rect.position.abs().max(rect.end.abs())


func _bearing(job: Dictionary, rect: Rect2, group: Dictionary, sample_ground: Callable) -> float:
	var p: Vector2 = job.point
	var radius := rect.position.abs().max(rect.end.abs()).length()
	var footprint := Plan.rotated_rect(rect, p, job.yaw)
	if not Plan.is_clear(p, radius, _clearings, []):
		return NAN
	var box := Rect2(p, Vector2.ZERO)
	var heights := PackedFloat32Array()
	var crossing_probes: Array[Dictionary] = []
	var crossing: bool = job.role == "crossing"
	var building: bool = job.role in BUILDINGS
	for x: float in [0.0, 0.5, 1.0]:
		for z: float in [0.0, 0.5, 1.0]:
			var probe: Vector2 = p + (rect.position + Vector2(x, z) * rect.size).rotated(-job.yaw)
			box = box.expand(probe)
			if not _outside.call(probe) or _near_road(probe, 0.22):
				return NAN
			var g: Dictionary = sample_ground.call(probe.x, probe.y)
			if g.get("pending", false):
				return -INF
			if crossing:
				crossing_probes.append(g)
			elif not Plan.dry_site(g, job.get("max_slope", 9.0 if building else 36.0), 0.5 if building else 0.06):
				return NAN
			else:
				heights.append(g.height_m)
	var footing: float
	if crossing:
		footing = Plan.crossing_bearing(crossing_probes)
		if not is_finite(footing):
			return NAN
	else:
		heights.sort()
		if heights[8] - heights[0] > (0.34 if building else clampf(radius * 0.4, 0.22, 1.35)):
			return NAN
		footing = heights[4]
		if job.has("round6_slot"):
			# A candidate must seat on all nine probes, including on revalidation.
			job.support_gap_m = heights[8] - heights[0]
			if job.support_gap_m > Expansion.MAX_GAP_M:
				return NAN
			footing = heights[0]
	for previous: Dictionary in group.footprints:
		if previous.box.intersects(box) and not Geometry2D.intersect_polygons(previous.polygon, footprint).is_empty():
			return NAN
	group.footprints.append({"box": box, "polygon": footprint})
	return footing


# A road bend or a fork may cross a plot laid out against the first tangent.
# Search the same town's side streets once, in plan order. Reserve the other
# lots (including unloaded ones) before picking a site. Never roll a new
# address in response to flooding, ground edits or changes in graphics tier.
func _resolve_town_corner(job: Dictionary, lots: Array, radius: float) -> void:
	if job.get("surveyed", false):
		return
	job.surveyed = true
	var point: Vector2 = job.point
	if not _near_road(point, radius + 0.4):
		return
	var clearance := PackedVector3Array()
	for other: Dictionary in lots:
		if other.sequence == job.sequence:
			continue
		# Keep the cultivated strips independent of the seasonal plant variant.
		var padding := 2.0
		if other.role in BUILDINGS:
			padding = _half_bounds(other.entry).length() + 1.2
		clearance.append(Vector3(other.point.x, other.point.y, radius + padding))
	var back := Vector2.UP.rotated(-job.yaw)
	for step in range(1, 16):
		for direction: int in [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, 6]:
			var candidate := point + back.rotated(direction * PI / 6.0) * (step * 2.0)
			if _near_road(candidate, radius + 0.4):
				continue
			var clear := true
			for exclusion: Vector3 in clearance:
				if candidate.distance_squared_to(Vector2(exclusion.x, exclusion.y)) < exclusion.z * exclusion.z:
					clear = false
					break
			if clear:
				job.point = candidate
				return


# Capitals share the surveyed building pattern, but their landmarks have
# different extents. Keep the usable original addresses, then move only lots
# intersecting the carriageway or a previously reserved footprint.
func _resolve_capital_lots(lots: Array[Dictionary]) -> void:
	var occupied: Array[Dictionary] = []
	var displaced: Array[Dictionary] = []
	for building: bool in [true, false]:
		for lot: Dictionary in lots:
			if (lot.role in BUILDINGS) != building:
				continue
			var rect := _asset_rect(lot.entry)
			if not rect.has_area():
				continue
			if not _try_capital_lot(lot, lot.point, rect, occupied):
				displaced.append(lot)
	for lot: Dictionary in displaced:
		var rect := _asset_rect(lot.entry)
		var original: Vector2 = lot.point
		var back := Vector2.UP.rotated(-lot.yaw)
		var found := false
		for step in range(1, 18):
			for direction: int in [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, 6]:
				var candidate := original + back.rotated(direction * PI / 6.0) * (step * 1.5)
				if _try_capital_lot(lot, candidate, rect, occupied):
					found = true
					break
			if found:
				break


func _try_capital_lot(lot: Dictionary, point: Vector2, rect: Rect2, occupied: Array[Dictionary]) -> bool:
	var polygon := Plan.rotated_rect(rect, point, lot.yaw)
	var box := Rect2(polygon[0], Vector2.ZERO)
	for corner: Vector2 in polygon:
		box = box.expand(corner)
		if _near_road(corner, 0.24):
			return false
	if _near_road(point, 0.24):
		return false
	var first := _grid(box.position)
	var last := _grid(box.end)
	for z in range(first.y, last.y + 1):
		for x in range(first.x, last.x + 1):
			for record: Dictionary in _exclusion_cells.get(Vector2i(x, z), []):
				if record.kind in ["road", "river"] and not Geometry2D.intersect_polygons(record.polygon, polygon).is_empty():
					return false
	for previous: Dictionary in occupied:
		if previous.box.intersects(box) and not Geometry2D.intersect_polygons(previous.polygon, polygon).is_empty():
			return false
	occupied.append({"box": box, "polygon": polygon})
	lot.point = point
	return true


func _settle_prop_footing(job: Dictionary, rect: Rect2, group: Dictionary, sample_ground: Callable) -> float:
	var id := str(job.get("reservation_id", ""))
	# Garden edging spans multiple planters and can use the same short footing search.
	var frontage := job.has("round6_slot")
	var max_footprint_m := 3.5 if job.role == "garden" or frontage else 1.45
	if id.is_empty() or _surveyed_footings.has(id) or rect.size.length() > max_footprint_m \
			or (not frontage and job.role not in ["lamp", "farm", "garden", "marker", "road_lantern"]):
		return NAN
	var original: Vector2 = job.point
	var original_ground: Dictionary = sample_ground.call(original.x, original.y)
	if original_ground.get("pending", false):
		return -INF
	if not Plan.dry_site(original_ground, 36.0, 0.06):
		return NAN
	var back := Vector2.UP.rotated(-job.yaw)
	var extent := Vector2.ONE * rect.position.abs().max(rect.end.abs()).length()
	for step in range(1, 5):
		for direction: int in [0, -1, 1, -2, 2, -3, 3, 4]:
			job.point = original + back.rotated(direction * PI / 4.0) * (0.3 * step)
			# Only the initial survey can move a stall within its bay. Retain
			# the doorway apron and every other lot's clearance during the search.
			if frontage and (not Plan.clears_town_approaches(job.point, extent.x, job.approaches) \
					or not _trade_frontage_clear(job.point, extent.x, id)):
				continue
			var first := _grid(job.point - extent)
			var last := _grid(job.point + extent)
			var polygon := Plan.rotated_rect(rect, job.point, job.yaw)
			var occupied := false
			for z in range(first.y, last.y + 1):
				for x in range(first.x, last.x + 1):
					for record: Dictionary in _exclusion_cells.get(Vector2i(x, z), []):
						if record.id != id and not Geometry2D.intersect_polygons(record.polygon, polygon).is_empty():
							occupied = true
			if occupied:
				continue
			var y := _bearing(job, rect, group, sample_ground)
			if y == -INF:
				job.point = original
				return y
			if is_finite(y):
				_surveyed_footings[id] = job.point
				_move_reservation(job, rect)
				return y
	job.point = original
	return NAN


func _mount(job: Dictionary, group: Dictionary, sample_ground: Callable, allow_blocking: bool) -> bool:
	var rect := _asset_rect(job.entry)
	if not rect.has_area() or _hydrator == null:
		_missing[job.entry] = true
		return true
	var building: bool = job.role in BUILDINGS
	if not allow_blocking and not is_instance_valid(job.node) and _hydrator.has_method("prepare_visual_asset"):
		var ready: bool = _hydrator.call("prepare_visual_asset", job.entry)
		if building and group.kind == "town" and Fixtures.Catalog.data.facades.has(job.entry):
			ready = bool(_hydrator.call("prepare_visual_asset", Fixtures.SCONCE_ID)) and ready
		if not ready:
			return false
	var y := _bearing(job, rect, group, sample_ground)
	if y == -INF:
		return false
	if not is_finite(y) and not building and not is_instance_valid(job.node):
		y = _settle_prop_footing(job, rect, group, sample_ground)
		if y == -INF:
			return false
	if not is_finite(y):
		if is_instance_valid(job.node):
			job.node.free()
			job.node = null
			group.assets -= 1
			if building:
				group.buildings -= 1
		if job.role == "crossing":
			group.crossings_without_bearing += 1
		else:
			group.rejected += 1
			job.rejection = {"id": job.entry, "role": job.role, "point": job.point}
		return true
	job.erase("rejection")
	var reservation_id := str(job.get("reservation_id", ""))
	if not reservation_id.is_empty():
		_surveyed_footings[reservation_id] = job.point
	var round5_entry: Dictionary = _round5_catalog.get("entries", {}).get(job.entry, {})
	var point := Vector3(job.point.x, y - float(job.get("min_y", round5_entry.get("minY", 0.0))), job.point.y)
	if is_instance_valid(job.node):
		if not job.node.position.is_equal_approx(point):
			job.node.position = point
			Fixtures.invalidate(job.node)
		return true
	var transform_m := Transform3D(Basis(Vector3.UP, job.yaw), point)
	var creature: bool = job.role == "pasture" or job.entry in ["c4_wildlife_deer", "c2_fauna_forest_sika_deer"]
	var res: Dictionary = _hydrator.call("hydrate_asset", job.entry, group.root, transform_m, {
		"node_name": job.get("round6_slot", "%s_%d" % [job.role, group.assets]),
		"collision": building or job.role == "farm" or job.has("round6_slot"),
		"as_creature": creature, "forbid_temp_fallback": true, "allow_registry_fallback": false})
	var node := res.get("node") as Node3D
	if node == null or not res.get("ok", false) or (job.has("round6_slot") and res.get("hydrated_from") != "catalog"):
		if is_instance_valid(node):
			node.free()
		_missing[job.entry] = true
		return true
	node.set_meta("regional_role", job.role)
	if job.has("round6_slot"):
		node.set_meta("round6_slot", job.round6_slot)
	node.set_meta("regional_building", building)
	if job.role == "crossing":
		# The aggregate prop collider would fill the channel and block the deck.
		# Keep collision on the authored LOD0 deck, handrails and stone banks.
		for lod_root: Node3D in res.get("lod_nodes", {}).get(0, []):
			if lod_root is MeshInstance3D:
				lod_root.create_trimesh_collision()
			for mesh: MeshInstance3D in lod_root.find_children("*", "MeshInstance3D", true, false):
				mesh.create_trimesh_collision()
	job.node = node
	group.assets += 1
	if building:
		group.buildings += 1
	Fixtures.register_hydrated(node, res, str(group.kind))
	if group.kind == "town" and building:
		Fixtures.mount_wall_sconce(node, res, _hydrator, "town")
	_visibility(node)
	return true


func _visibility(node: Node3D) -> void:
	var major: bool = node.get_meta("regional_building", false)
	var far := 292.0 if major else (252.0 if node.has_meta("route") else 158.0)
	var high: bool = _tier.to_lower() in ["high", "ultra"]
	if node is GeometryInstance3D:
		node.visibility_range_end = far
		node.visibility_range_end_margin = 18.0
		node.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
	for mesh: GeometryInstance3D in node.find_children("*", "GeometryInstance3D", true, false):
		mesh.visibility_range_end = far
		mesh.visibility_range_end_margin = 14.0
		mesh.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
		if major or high:
			mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		else:
			mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


func _pave(section: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	# An indexed course of gravel, stone wheel tracks and verges graded against
	# the same support as the player. Never bridge water or an unsupported gap.
	var mesh_data := SurfaceTool.new()
	mesh_data.begin(Mesh.PRIMITIVE_TRIANGLES)
	var cuts := [-1.0, -0.84, -0.55, -0.33, 0.33, 0.55, 0.84, 1.0]
	var gravel := [Color("70674f"), Color("8e846f"), Color("a49c88"), Color("9d9482"),
		Color("9d9482"), Color("a49c88"), Color("8e846f"), Color("70674f")]
	var town_stone := [Color("716d58"), Color("8e8a79"), Color("a5a293"), Color("aba69a"),
		Color("aba69a"), Color("a5a293"), Color("8e8a79"), Color("716d58")]
	var rows := ceili(section.a.distance_to(section.b) / 1.5)
	var previous := PackedFloat32Array()
	var count := 0
	var triangles := 0
	for row in range(rows + 1):
		var t := float(row) / rows
		var center: Vector2 = section.a.lerp(section.b, t)
		var side: Vector2 = section.side_a.lerp(section.side_b, t)
		var street := 0.0
		for site: Dictionary in _atlas.get("sites", []):
			if site.id != PILOT:
				street = maxf(street, 1.0 - smoothstep(17.0, 94.0, center.distance_to(Vector2(site.x, site.z))))
		var support := PackedFloat32Array()
		for ratio: float in [-1.0, 0.0, 1.0]:
			var pos := center + side * ratio
			var sample: Dictionary = sample_ground.call(pos.x, pos.y)
			if sample.get("pending", false):
				return false
			if not _outside.call(pos) or not Plan.dry_site(sample, 26.0, 0.05):
				support.clear()
				break
			support.append(sample.height_m)
		if support.size() != 3:
			previous.clear()
			continue
		var join := not previous.is_empty()
		for col in 3:
			if join and absf(support[col] - previous[col]) > 0.45:
				join = false
		var variation := (sin(center.x * 0.023 + center.y * 0.037) + 1.0) * 0.038
		var cross_grade := (support[2] - support[0]) / (2.0 * side.length())
		var forward_grade := (support[1] - previous[1]) / 1.5 if join else 0.0
		var horizontal: Vector2 = side.normalized() * cross_grade + section.a.direction_to(section.b) * forward_grade
		var normal := Vector3(-horizontal.x, 1.0, -horizontal.y).normalized()
		for col in cuts.size():
			var r: float = cuts[col]
			var xz := center + side * r
			var y := lerpf(support[1], support[0] if r < 0.0 else support[2], absf(r))
			mesh_data.set_color((gravel[col] as Color).lerp(town_stone[col], street).darkened(variation))
			# Shared pavement shader reads a material zone and the worn-carriageway role.
			mesh_data.set_uv(Vector2(7.0, lerpf(0.38, 0.16, absf(r))))
			mesh_data.set_normal(normal)
			mesh_data.add_vertex(Vector3(xz.x, y + 0.022 + (1.0 - absf(r)) * 0.016, xz.y))
			if col > 0 and join:
				var a := count - cuts.size() - 1
				for idx: int in [a, count - 1, count, a, count, a + 1]:
					mesh_data.add_index(idx)
				triangles += 2
			count += 1
		previous = support
	_clear_surface(section, group)
	if triangles == 0:
		return true
	mesh_data.set_material(_road_material)
	var stone := MeshInstance3D.new()
	stone.name = "GradedRoad"
	stone.mesh = mesh_data.commit()
	stone.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	stone.set_meta("route", section.route)
	group.root.add_child(stone)
	group.surface = stone
	group.paving = triangles
	_visibility(stone)
	return true


## Read-only river rendering. The channel's actual stage and bed come from
## terrain samples. Use a steady open-channel Manning estimate for optical
## advection only. This is not a solver or a source of fluid ledger credits.
func _stream_river(section: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	var mesh_data := SurfaceTool.new()
	mesh_data.begin(Mesh.PRIMITIVE_TRIANGLES)
	var cols := 13
	var rows := ceili(section.a.distance_to(section.b) / 4.0)
	var wet := PackedByteArray()
	var faces := 0
	var first := NAN
	var last := NAN
	var depth_sum := 0.0
	var wet_count := 0
	for row in range(rows + 1):
		var t := float(row) / rows
		var center: Vector2 = section.a.lerp(section.b, t)
		var side: Vector2 = section.side_a.lerp(section.side_b, t)
		for col in cols:
			var ratio := float(col) / (cols - 1) * 2.0 - 1.0
			var pos := center + side * ratio
			var g: Dictionary = sample_ground.call(pos.x, pos.y)
			if g.get("pending", false):
				return false
			var stage := float(g.get("water_surface_y_m", NAN))
			var bed := float(g.get("height_m", NAN))
			var valid: bool = g.get("ok", false) and is_finite(stage) and is_finite(bed) and stage > bed + 0.01
			var depth := stage - bed if valid else 0.0
			var shore := (1.0 - absf(ratio)) * side.length()
			if valid:
				depth_sum += depth
				wet_count += 1
				if col == 6:
					if not is_finite(first):
						first = stage
					last = stage
			var idx := wet.size()
			wet.append(1 if valid else 0)
			mesh_data.set_normal(Vector3.UP)
			mesh_data.set_uv2(Vector2(depth, shore))
			mesh_data.set_color(Color(1.0 - smoothstep(0.0, 2.5, shore), 0, 1, smoothstep(0.0, 0.4, depth)))
			mesh_data.add_vertex(Vector3(pos.x, stage if valid else 0.0, pos.y))
			if col == 0 or row == 0 or not valid:
				continue
			var a := idx - cols - 1
			if wet[a] and wet[idx - 1] and wet[a + 1]:
				for i: int in [a, idx - 1, idx, a, idx, a + 1]:
					mesh_data.add_index(i)
				faces += 2
	_clear_surface(section, group)
	if faces == 0 or not is_finite(first):
		return true
	var mean_depth := depth_sum / wet_count
	var slope := maxf(0.0, (first - last) / section.a.distance_to(section.b))
	var width: float = section.side_a.length() * 2.0
	var hydraulic_radius := width * mean_depth / (width + 2.0 * mean_depth)
	var speed := pow(hydraulic_radius, 2.0 / 3.0) * sqrt(slope) / 0.046
	var flow: Vector2 = section.a.direction_to(section.b) * speed
	var mat := ShaderMaterial.new()
	mat.shader = preload("res://shaders/river_surface.gdshader")
	mat.set_shader_parameter("use_vertex_shoreline_data", true)
	mat.set_shader_parameter("swe_vel_tex", _uniform_field(Color(flow.x, flow.y, 0.0, 1.0)))
	mat.set_shader_parameter("swe_height_tex", _uniform_field(Color(0.0, mean_depth, 0.0, 1.0)))
	mat.set_shader_parameter("channel_slope_gradient", section.a.direction_to(section.b) * slope)
	mat.set_shader_parameter("bank_bounds_xz", Vector4(-6000, -7000, 6000, 2500))
	mat.set_shader_parameter("wave_time", _wave_time)
	mesh_data.set_material(mat)
	var reach := MeshInstance3D.new()
	reach.name = "RiverReach"
	reach.set_meta("route", section.route)
	reach.set_meta("mean_depth_m", mean_depth)
	reach.mesh = mesh_data.commit()
	reach.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	group.root.add_child(reach)
	group.surface = reach
	_visibility(reach)
	_water[section.id] = mat
	return true


func _clear_surface(section: Dictionary, group: Dictionary) -> void:
	if is_instance_valid(group.surface):
		group.surface.free()
		group.surface = null
		group.paving = 0
		_water.erase(section.group)


func _uniform_field(value: Color) -> ImageTexture:
	var field := Image.create(1, 1, false, Image.FORMAT_RGBAF)
	field.fill(value)
	return ImageTexture.create_from_image(field)


func status() -> Dictionary:
	var sites: Array[String] = []
	var assets := 0
	var buildings := 0
	var roads := 0
	var scenes := 0
	var rejected := 0
	var rejected_lots := []
	var crossings_without_bearing := 0
	for key: String in _groups:
		var group: Dictionary = _groups[key]
		if group.kind in ["capital", "town"] and group.buildings > 0:
			sites.append(key)
		if group.kind == "wilderness" and group.assets > 0:
			scenes += 1
		if group.paving > 0:
			roads += 1
		assets += group.assets
		buildings += group.buildings
		rejected += group.rejected
		if group.rejected > 0:
			for job: Dictionary in group.jobs:
				if job.has("rejection"):
					rejected_lots.append(job.rejection)
		crossings_without_bearing += group.crossings_without_bearing
	return {"site_ids": sites, "active_buildings": buildings, "active_assets": assets,
		"road_sections": roads, "river_sections": _water.size(), "wild_scenes": scenes, "groups": _groups.size(),
		"pending": _queue.size() + _wild_cells.size(), "rejected": rejected, "rejected_lots": rejected_lots,
		"crossings_without_bearing": crossings_without_bearing, "missing": _missing.keys(),
		"round5_catalog_missing": _round5_catalog.get("missing", PackedStringArray()), "ecology": _ecotone.status(),
		"town_precincts": _town_precinct_summary.duplicate(true),
		"town_precinct_interactables": _town_precinct_interactables.size()}
