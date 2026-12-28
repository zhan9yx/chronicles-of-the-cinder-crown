extends Node3D

## Stream the atlas and its planted countryside. Surveyed positions and
## bearing probes use world coordinates independently of graphics quality.
const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const Expansion = preload("res://scripts/seed_city_expansion.gd")
const Ecotone = preload("res://scripts/seed_ecotone_stream.gd")
const Round5Habitat = preload("res://scripts/seed_round5_habitat.gd")
const Fixtures = preload("res://scripts/seed_fixture_library.gd")
const CityDresser = preload("res://scripts/seed_city_dresser.gd")
const MasterplanLoader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const MasterplanHydrator = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const ROAD_SHADER = preload("res://shaders/capital_cobble_relief.gdshader")
const RIVER_SHADER = preload("res://shaders/river_surface.gdshader")
signal terrain_exclusions_changed(source_id: String, records: Array)

const PILOT := "pilot_port_hydro_megacity"
const BUILDINGS := ["civic", "market", "housing", "watch", "trade", "stable", "farmhouse"]
const CELL_M := 64.0
const SITE_ENTER_M := 250.0
const SITE_LEAVE_M := 310.0
const PROCEDURAL_SITE_ENTER_M := 220.0
const PROCEDURAL_SITE_LEAVE_M := 280.0
const ROAD_ENTER_M := 210.0
const ROAD_LEAVE_M := 254.0
const MAX_JOBS := 2
const MAX_MASTERPLAN_PREP_PER_FRAME := 6
const EXCLUSION_REFRESH_USEC := 250000
const BRIDGE_MAX_SPAN_M := 64.0
const BRIDGE_PARAPET_HEIGHT_M := 0.95
const BRIDGE_PARAPET_THICKNESS_M := 0.38
const BRIDGE_DECK_THICKNESS_M := 0.46

const CAPITAL_MASTERPLAN_PATHS: Dictionary = {
	"capital_copperanvil_ironvein": "../data/worldgen/capitals/copperanvil_masterplan.v1.json",
	"capital_emeraldbough_whitebirch": "../data/worldgen/capitals/emeraldbough_masterplan.v1.json",
	"capital_ironthorn_frostgate": "../data/worldgen/capitals/ironthorn_masterplan.v1.json",
	"capital_morningstar_dawncrest": "../data/worldgen/capitals/morningstar_masterplan.v1.json",
}

# Verified world_glb roadside props by biome: shrines, waystations, campfires, signposts, milestones.
const ROADSIDE_BIOME_MARKERS: Dictionary = {
	"wildflower_meadow": [
		"c10_rdw_roadside_blessing_shrine",
		"c10_rdw_shaded_traveler_bench",
		"c9_clu_warm_unattended_hearth",
		"c10_rdw_fourway_wood_signpost",
		"mc_wild_wayside_shrine_kiosk",
	],
	"whispering_forest": [
		"c10_run_forester_antler_shrine",
		"c10_rdw_free_herbal_tea_urn",
		"c9_clu_warm_unattended_hearth",
		"c10_rdw_fourway_wood_signpost",
		"c6_homeland_elf_moss_waystone",
	],
	"marsh_fen": [
		"c10_run_red_ribbon_wishing_stone",
		"c10_rdw_shaded_traveler_bench",
		"c10_run_stone_hand_brazier",
		"c10_rdw_fourway_wood_signpost",
		"c10_run_spring_bamboo_water_basin",
	],
	"terracotta_canyon": [
		"c10_run_roadside_earth_shrine",
		"c10_rdw_roadside_horse_trough",
		"c10_rdw_mountain_windbreak_hearth",
		"c8_chr_salt_road_milestone",
		"c10_run_traveler_prayer_cairn",
	],
	"basalt_gorge": [
		"c10_run_traveler_prayer_cairn",
		"c10_rdw_roadside_horse_trough",
		"c10_run_stone_hand_brazier",
		"c10_rdw_carved_granite_milestone",
		"mc_lit_plaza_tripod_iron_brazier",
	],
	"highland_steppe": [
		"c10_run_crossroad_windward_stele",
		"c10_rdw_shaded_traveler_bench",
		"c10_rdw_mountain_windbreak_hearth",
		"c9_clu_arrow_riddled_signpost",
		"c10_rdw_peddler_awning_pack_stall",
	],
	"alpine_snowpeak": [
		"c8_lnd_snowridge_wayfinder_cairn",
		"c10_rdw_mountain_windbreak_hearth",
		"c10_run_stone_hand_brazier",
		"c10_run_traveler_prayer_cairn",
		"c10_rdw_carved_granite_milestone",
	],
	"coastal_bay": [
		"c10_run_pearl_diver_shell_shrine",
		"c10_rdw_shaded_traveler_bench",
		"c10_cst_ironpan_salt_hearth",
		"c8_chr_salt_road_milestone",
		"mc_lit_roadside_milestone_lantern",
	],
}

# Open-highway ruined watchtowers / boundary kiosks placed away from town pads.
const ROADSIDE_HIGHWAY_WATCHTOWERS: Dictionary = {
	"wildflower_meadow": "mc_wild_wooden_watchtower_post",
	"whispering_forest": "c8_lnd_overgrown_boundary_kiosk",
	"marsh_fen": "c8_lnd_overgrown_boundary_kiosk",
	"terracotta_canyon": "c9_clu_star_chart_ruined_tower",
	"basalt_gorge": "c9_clu_star_chart_ruined_tower",
	"highland_steppe": "mc_wild_wooden_watchtower_post",
	"alpine_snowpeak": "c9_clu_star_chart_ruined_tower",
	"coastal_bay": "c10_rdw_broken_ancient_parapet",
}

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
var _bridge_masonry_material: StandardMaterial3D = null
var _bridge_timber_material: StandardMaterial3D = null
var _town_lantern_material: StandardMaterial3D = null
var _river_material: ShaderMaterial = null
var _river_vel_tex: ImageTexture = null
var _river_height_tex: ImageTexture = null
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
var _town_precinct_target_sites: PackedStringArray = PackedStringArray()
var _town_precinct_pending_ids: Array[String] = []
var _town_precinct_by_district: Dictionary = {}
var _town_precinct_placed_total: int = 0
var _town_precinct_rejected_total: int = 0
var _town_precinct_max_static_dc: int = 0
var _town_precinct_interactables: Array[Dictionary] = []
var _town_precinct_dirty: bool = false
var _known_town_precinct_ids: Dictionary = {}
var _use_capital_masterplans: bool = true
var _capital_masterplans: Dictionary = {}
var _capital_masterplan_hydrator: RefCounted = null
var _active_capital_masterplans: Dictionary = {}
var _settlement_node: Node = null
var _procedural_settlements: Dictionary = {}
var _procedural_settlement_cells: Dictionary = {}
var _procedural_settlement_lots: Dictionary = {}
var _procedural_settlement_counts: Dictionary = {}
var _postroad_relief_owned: bool = false
var _postroad_relief_auto_detect: bool = true
var _postroad_relief_routes: Dictionary = {}


func _exit_tree() -> void:
	clear_town_precincts()
	_cleanup_capital_masterplans()
	_cleanup_settlement_node()
	_water.clear()
	_river_material = null
	_river_vel_tex = null
	_river_height_tex = null
	_bridge_masonry_material = null
	_bridge_timber_material = null
	_town_lantern_material = null


func set_capital_masterplans_enabled(enabled: bool) -> void:
	_use_capital_masterplans = enabled


func set_postroad_relief_owned(active: bool, route_ids: PackedStringArray = PackedStringArray()) -> void:
	_postroad_relief_owned = active
	_postroad_relief_routes.clear()
	for rid: String in route_ids:
		var clean: String = rid.strip_edges()
		if not clean.is_empty():
			_postroad_relief_routes[clean] = true


func set_postroad_relief_auto_detect(enabled: bool) -> void:
	_postroad_relief_auto_detect = enabled


func is_postroad_relief_owned(route_id: String = "") -> bool:
	if _postroad_relief_owned:
		if _postroad_relief_routes.is_empty() or route_id.is_empty():
			return true
		return _postroad_relief_routes.has(route_id)
	if not _postroad_relief_auto_detect:
		return false
	return _has_live_postroad_relief_owner(route_id)


func _has_live_postroad_relief_owner(route_id: String) -> bool:
	var parent_node: Node = get_parent()
	if parent_node == null or not is_instance_valid(parent_node):
		return false
	for sibling: Node in parent_node.get_children():
		if sibling == self or not is_instance_valid(sibling):
			continue
		var relief_root: Node3D = null
		if sibling.has_method("get_postroad_relief_root"):
			relief_root = sibling.call("get_postroad_relief_root") as Node3D
		elif sibling.name == "LiveWildernessPostRoadRelief" and sibling is Node3D:
			relief_root = sibling as Node3D
		else:
			relief_root = sibling.get_node_or_null("LiveWildernessPostRoadRelief") as Node3D
		if relief_root == null or not is_instance_valid(relief_root) or not relief_root.visible:
			continue
		if route_id.is_empty():
			return true
		if relief_root.get_child_count() == 0:
			return true
		for child: Node in relief_root.get_children():
			if str(child.get_meta("road_id", "")) == route_id:
				return true
		return true
	return false


func _cleanup_capital_masterplans() -> void:
	for rec: Dictionary in _groups.values():
		var mp_root: Node3D = rec.get("masterplan_root", null) as Node3D
		if mp_root != null and is_instance_valid(mp_root):
			MasterplanHydrator.teardown_scene(mp_root)
		rec["masterplan_root"] = null
	_active_capital_masterplans.clear()
	if _capital_masterplan_hydrator != null:
		if _capital_masterplan_hydrator.has_method("cleanup"):
			_capital_masterplan_hydrator.call("cleanup")
		_capital_masterplan_hydrator = null


func _cleanup_settlement_node() -> void:
	if _settlement_node != null and is_instance_valid(_settlement_node):
		if _settlement_node.get_parent() != null:
			_settlement_node.get_parent().remove_child(_settlement_node)
		_settlement_node.free()
	_settlement_node = null
	_procedural_settlements.clear()
	_procedural_settlement_cells.clear()
	_procedural_settlement_lots.clear()
	_procedural_settlement_counts.clear()


func _cleanup_group(key: String, rec: Dictionary) -> void:
	var mp_root: Node3D = rec.get("masterplan_root", null) as Node3D
	if mp_root != null and is_instance_valid(mp_root):
		MasterplanHydrator.teardown_scene(mp_root)
		rec["masterplan_root"] = null
	_active_capital_masterplans.erase(key)
	_water.erase(key)
	var holder: Node3D = rec.get("root", null) as Node3D
	if holder != null and is_instance_valid(holder):
		holder.free()


func _load_capital_masterplan_for_site(site_id: String) -> Dictionary:
	var bp_path: String = str(CAPITAL_MASTERPLAN_PATHS.get(site_id, ""))
	if bp_path.is_empty():
		var reg: Dictionary = MasterplanLoader.load_capitals_registry()
		for cap_v: Variant in (reg.get("capitals", []) as Array):
			if cap_v is Dictionary and str((cap_v as Dictionary).get("cityId", "")) == site_id:
				var rel: String = str((cap_v as Dictionary).get("blueprintPath", ""))
				if not rel.is_empty():
					bp_path = "../" + rel
				break
	if bp_path.is_empty():
		return {}
	var mp: Dictionary = MasterplanLoader.load_masterplan(bp_path)
	if mp.is_empty() or str(mp.get("cityId", "")) != site_id:
		return {}
	return mp


func _point_in_capital_masterplan(point: Vector2) -> bool:
	for mp_v: Variant in _capital_masterplans.values():
		if mp_v is Dictionary and MasterplanLoader.is_inside_masterplan_bounds(point, mp_v as Dictionary):
			return true
	return false


func _init_procedural_settlements() -> void:
	_cleanup_settlement_node()
	if not ClassDB.class_exists(&"SeedSettlementNode"):
		return
	var inst: Object = ClassDB.instantiate(&"SeedSettlementNode")
	if not (inst is Node):
		return
	_settlement_node = inst as Node
	var raw_json: String = str(_settlement_node.call("resolve_world_settlements", _seed_value, 1))
	var parsed: Variant = JSON.parse_string(raw_json)
	if not (parsed is Dictionary) or not bool((parsed as Dictionary).get("ok", false)):
		return
	var summary: Dictionary = parsed as Dictionary
	_procedural_settlement_counts = (summary.get("counts", {}) as Dictionary).duplicate(true)
	for s_v: Variant in (summary.get("settlements", []) as Array):
		if not (s_v is Dictionary):
			continue
		var s: Dictionary = s_v as Dictionary
		var tier: String = str(s.get("tier", ""))
		if tier not in ["village", "post_station", "camp"]:
			continue
		var sid: String = str(s.get("id", ""))
		if sid.is_empty():
			continue
		var center := Vector2(float(s.get("x", 0.0)), float(s.get("z", 0.0)))
		if not center.is_finite() or not _outside.call(center) or _near_site(center, 180.0):
			continue
		_procedural_settlements[sid] = s
		var cell := _grid(center)
		if not _procedural_settlement_cells.has(cell):
			_procedural_settlement_cells[cell] = []
		(_procedural_settlement_cells[cell] as Array).append(s)


func configure(atlas: Dictionary, world_seed: int, hydrator: RefCounted, ground: Callable,
		outside: Callable, clearings: Array, climate: Callable = Callable(),
		streamed_ground: Callable = Callable(), options: Dictionary = {}) -> void:
	_atlas = atlas
	_seed_value = world_seed
	_hydrator = hydrator
	_ground = ground
	_ground_streamed = streamed_ground
	_outside = outside
	_clearings = clearings
	_cleanup_capital_masterplans()
	for key: String in _groups.keys():
		_cleanup_group(key, _groups[key] as Dictionary)
	_groups.clear()
	clear_town_precincts()
	_queue.clear()
	_wild_cells.clear()
	_water.clear()
	_bounds.clear()
	_missing.clear()
	_routes.clear()
	_site_lots.clear()
	_capital_masterplans.clear()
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
	if options.has("use_capital_masterplans"):
		_use_capital_masterplans = bool(options["use_capital_masterplans"])
	else:
		_use_capital_masterplans = climate.is_valid() or streamed_ground.is_valid()
	if options.has("postroad_relief_owned"):
		set_postroad_relief_owned(bool(options["postroad_relief_owned"]))
	if options.has("postroad_relief_auto_detect"):
		_postroad_relief_auto_detect = bool(options["postroad_relief_auto_detect"])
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
		if site.kind == "capital" and _use_capital_masterplans:
			var mp: Dictionary = _load_capital_masterplan_for_site(str(site.id))
			if not mp.is_empty():
				_capital_masterplans[site.id] = mp
				var b: Array = mp.get("masterplanBoundsXZ", []) as Array
				if b.size() == 4:
					var poly := PackedVector2Array([
						Vector2(float(b[0]), float(b[1])),
						Vector2(float(b[2]), float(b[1])),
						Vector2(float(b[2]), float(b[3])),
						Vector2(float(b[0]), float(b[3])),
					])
					_add_exclusion(Plan.footprint("%s/masterplan_bounds" % site.id, "capital_masterplan", poly), true)
				continue
		_prepare_fallback_site_lots(site)
	_init_procedural_settlements()
	_road_material = ShaderMaterial.new()
	_road_material.shader = ROAD_SHADER
	_road_material.set_shader_parameter("relief_strength", 0.86)
	_road_material.set_shader_parameter("moss_intensity", 0.45)
	_road_material.set_shader_parameter("wetness_global", 0.0)
	_road_material.set_shader_parameter("road_cross_section", true)
	_ensure_bridge_materials()
	terrain_exclusions_changed.emit("regional_atlas", _terrain_exclusions)
	set_process(false)


func _prepare_fallback_site_lots(site: Dictionary) -> Array:
	if _site_lots.has(site.id):
		return _site_lots[site.id]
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
	if site.kind == "town":
		lots.append({
			"town_entrance": true,
			"site": site,
			"point": Vector2(site.x, site.z),
			"yaw": 0.0,
			"role": "town_entrance",
		})
	if has_baked_ecology():
		var center := Vector2(site.x, site.z)
		var yaw := -Plan.settlement_axis(center, _sections).angle()
		var fields := Plan.farm_fields(site)
		for i in fields.size():
			_add_exclusion(Plan.footprint("%s/field_%d" % [site.id, i], "farm_land",
				Plan.rotated_rect(fields[i], center, yaw)), true)
	return lots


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
	if not _queue.is_empty() or not _wild_cells.is_empty() or _ecotone.has_pending() \
			or _town_precinct_dirty or not _town_precinct_pending_ids.is_empty():
		pump(false)
	if not _water.is_empty() and _river_material != null:
		_wave_time += delta
		_river_material.set_shader_parameter("wave_time", _wave_time)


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
		if job.get("masterplan", false):
			finished = _mount_capital_masterplan(job, group, allow_blocking, started + 1500)
		elif job.get("town_entrance", false):
			finished = _build_town_entrance_threshold(job, group, sample_ground)
		elif job.get("river", false):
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
	if (_town_precinct_dirty or not _town_precinct_pending_ids.is_empty()) and _queue.is_empty():
		if _sync_active_town_precincts(allow_blocking, started + 1500, sample_ground):
			_town_precinct_dirty = false
	set_process(not _queue.is_empty() or not _wild_cells.is_empty() or not _water.is_empty() \
		or _ecotone.has_pending() or _town_precinct_dirty or not _town_precinct_pending_ids.is_empty())


func _new_group(key: String, kind: String, center: Vector2, radius: float, lots: Array) -> void:
	var holder := Node3D.new()
	holder.name = key
	holder.set_meta("regional_kind", kind)
	add_child(holder)
	_groups[key] = {"root": holder, "kind": kind, "center": center, "radius": radius,
		"footprints": [], "assets": 0, "buildings": 0, "paving": 0, "bridges": 0, "rejected": 0,
		"crossings_without_bearing": 0, "jobs": [], "surface": null, "bridge_nodes": [],
		"masterplan_root": null}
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


func _mount_capital_masterplan(job: Dictionary, group: Dictionary, allow_blocking: bool, deadline_usec: int) -> bool:
	var site_id: String = str(job.get("site_id", job.group))
	if group.get("masterplan_root", null) != null and is_instance_valid(group.masterplan_root):
		return true
	var mp: Dictionary = _capital_masterplans.get(site_id, {}) as Dictionary
	if mp.is_empty():
		return _enqueue_capital_fallback(site_id, group)
	if not allow_blocking and _hydrator != null and _hydrator.has_method("prepare_visual_asset"):
		if not job.has("_prep_assets"):
			var unique_ids: Array[String] = []
			var seen: Dictionary = {}
			for item_list: Array in [mp.get("buildings", []) as Array, mp.get("props", []) as Array]:
				for item_v: Variant in item_list:
					if item_v is Dictionary:
						var aid: String = str((item_v as Dictionary).get("assetId", "")).strip_edges()
						if not aid.is_empty() and not seen.has(aid):
							seen[aid] = true
							unique_ids.append(aid)
			job["_prep_assets"] = unique_ids
			job["_prep_idx"] = 0
		var prep_ids: Array = job["_prep_assets"] as Array
		var prep_idx: int = int(job.get("_prep_idx", 0))
		var warmed: int = 0
		while prep_idx < prep_ids.size() and warmed < MAX_MASTERPLAN_PREP_PER_FRAME:
			if Time.get_ticks_usec() >= deadline_usec:
				break
			if not bool(_hydrator.call("prepare_visual_asset", str(prep_ids[prep_idx]))):
				job["_prep_idx"] = prep_idx
				return false
			prep_idx += 1
			warmed += 1
		job["_prep_idx"] = prep_idx
		if prep_idx < prep_ids.size():
			return false
	if _capital_masterplan_hydrator == null:
		_capital_masterplan_hydrator = MasterplanHydrator.new()
	if _hydrator != null:
		_capital_masterplan_hydrator.set("_asset_hydrator", _hydrator)
	var report: Dictionary = _capital_masterplan_hydrator.call("hydrate_masterplan", mp, {
		"with_collision": true,
		"with_lighting": false,
		"with_fixture_lights": false,
	}) as Dictionary
	var mp_root: Node3D = report.get("root", null) as Node3D
	var bld_count: int = int(report.get("hydrated_buildings", 0))
	var prop_count: int = int(report.get("hydrated_props", 0))
	if mp_root == null or (not bool(report.get("ok", false)) and bld_count == 0):
		if mp_root != null and is_instance_valid(mp_root):
			MasterplanHydrator.teardown_scene(mp_root)
		return _enqueue_capital_fallback(site_id, group)
	mp_root.set_meta("regional_role", "capital_masterplan")
	mp_root.set_meta("regional_building", true)
	group.root.add_child(mp_root)
	group.masterplan_root = mp_root
	group.buildings = bld_count
	group.assets = bld_count + prop_count
	_active_capital_masterplans[site_id] = {
		"city_id": str(report.get("city_id", site_id)),
		"blueprint_id": str(report.get("blueprint_id", "")),
		"hydrated_buildings": bld_count,
		"hydrated_props": prop_count,
		"ok": bool(report.get("ok", false)),
	}
	_visibility(mp_root)
	return true


func _enqueue_capital_fallback(site_id: String, group: Dictionary) -> bool:
	var target_site: Dictionary = {}
	for site_v: Variant in (_atlas.get("sites", []) as Array):
		if site_v is Dictionary and str((site_v as Dictionary).get("id", "")) == site_id:
			target_site = site_v as Dictionary
			break
	if target_site.is_empty():
		return true
	var fallback_lots: Array = _prepare_fallback_site_lots(target_site)
	for lot: Dictionary in fallback_lots:
		var fjob := lot.duplicate()
		fjob.group = site_id
		fjob.sequence = _sequence
		fjob.node = null
		var rid := str(fjob.get("reservation_id", ""))
		if _surveyed_footings.has(rid):
			fjob.point = _surveyed_footings[rid]
		_sequence += 1
		group.jobs.append(fjob)
		_queue.push_front(fjob)
	return true


func _build_procedural_settlement_lots(detail: Dictionary) -> Array[Dictionary]:
	var sid: String = str(detail.get("id", ""))
	if _procedural_settlement_lots.has(sid):
		return _procedural_settlement_lots[sid] as Array[Dictionary]
	var tier: String = str(detail.get("tier", "camp"))
	var biome: String = str(detail.get("biome_id", "wildflower_meadow"))
	var center := Vector2(float(detail.get("x", 0.0)), float(detail.get("z", 0.0)))
	var layout: Dictionary = detail.get("layout", {}) as Dictionary
	var lots: Array[Dictionary] = []
	var cottage_entry := "c7_town_housing_cottage_t1"
	var lodge_entry := "c6_homeland_human_birch_farmhouse"
	var tent_entry := "mc_wild_explorer_canvas_tent"
	var hearth_entry := "mc_wild_campfire_log_ring_kit"
	var shrine_entry := "c10_rdw_roadside_blessing_shrine"
	match biome:
		"alpine_snowpeak":
			cottage_entry = "c6_guild_frontier_camp_cabin"
			lodge_entry = "c9_blp_pinebough_lantern_waystation"
			tent_entry = "c11_trp_icecavern_stove_felt_tent"
			hearth_entry = "c10_rdw_mountain_windbreak_hearth"
			shrine_entry = "c8_lnd_snowridge_wayfinder_cairn"
		"terracotta_canyon":
			cottage_entry = "c6_homeland_dwarf_greystone_house"
			lodge_entry = "c6_homeland_dwarf_copperfurnace_smithy"
			tent_entry = "mc_wild_explorer_canvas_tent"
			hearth_entry = "c10_rdw_mountain_windbreak_hearth"
			shrine_entry = "c10_run_roadside_earth_shrine"
		"basalt_gorge":
			cottage_entry = "c6_homeland_dragon_basalt_dwelling"
			lodge_entry = "c11_trp_magma_shield_basalt_shelter"
			tent_entry = "c11_trp_magma_shield_basalt_shelter"
			hearth_entry = "c10_run_stone_hand_brazier"
			shrine_entry = "c10_run_traveler_prayer_cairn"
		"whispering_forest":
			cottage_entry = "c6_homeland_elf_bough_cottage"
			lodge_entry = "c6_homeland_elf_root_teapost"
			tent_entry = "c8_lnd_woodland_hunter_lean_to"
			hearth_entry = "c9_clu_warm_unattended_hearth"
			shrine_entry = "c10_run_forester_antler_shrine"
		"marsh_fen":
			cottage_entry = "c6_homeland_demon_slate_cottage"
			lodge_entry = "c6_homeland_harbor_shipwood_cot"
			tent_entry = "c11_trp_moss_stone_refuge_hut"
			hearth_entry = "c10_run_stone_hand_brazier"
			shrine_entry = "c10_run_red_ribbon_wishing_stone"
		"highland_steppe":
			cottage_entry = "c6_homeland_orc_hide_yurt_lodge"
			lodge_entry = "c6_homeland_human_postroad_stable"
			tent_entry = "mc_wild_heraldic_field_pavilion_tent"
			hearth_entry = "mc_wild_campfire_log_ring_kit"
			shrine_entry = "c10_run_crossroad_windward_stele"
		"coastal_bay":
			cottage_entry = "c6_homeland_harbor_shipwood_cot"
			lodge_entry = "c6_homeland_harbor_hawser_waystation"
			tent_entry = "c10_cst_saltworker_thatch_shade"
			hearth_entry = "c10_cst_ironpan_salt_hearth"
			shrine_entry = "c10_run_pearl_diver_shell_shrine"
	var landmarks: Array = layout.get("landmarks", []) as Array
	for lm_i: int in range(landmarks.size()):
		var lm: Dictionary = landmarks[lm_i] as Dictionary
		var lp: Array = lm.get("position", [center.x, center.y]) as Array
		var pt := Vector2(float(lp[0]), float(lp[1]))
		var lm_kind: String = str(lm.get("kind", "well"))
		var lm_entry: String = hearth_entry if lm_kind == "campfire" else (
			"c10_urb_windlass_street_well" if tier == "post_station" else "c7_town_civic_well_pavilion")
		var lm_role: String = "lamp" if lm_kind == "campfire" else ("civic" if tier == "village" else "farm")
		if not _near_road(pt, _half_bounds(lm_entry).length() + 0.6):
			lots.append({"entry": lm_entry, "point": pt, "yaw": 0.0, "role": lm_role,
				"reservation_id": "%s/heart_%d" % [sid, lm_i]})
	var cottages: Array = layout.get("cottages", []) as Array
	var max_structures: int = 8 if tier == "village" else (3 if tier == "post_station" else 5)
	for ci: int in range(mini(cottages.size(), max_structures)):
		var plot: Dictionary = cottages[ci] as Dictionary
		var pp: Array = plot.get("position", [center.x, center.y]) as Array
		var pt := Vector2(float(pp[0]), float(pp[1]))
		var yaw: float = deg_to_rad(float(plot.get("yaw_deg", 0.0)))
		var entry: String = cottage_entry
		var role: String = "housing"
		if tier == "post_station":
			if ci == 0:
				entry = "c6_homeland_human_postroad_stable"
				role = "stable"
			elif ci == 1:
				entry = lodge_entry
				role = "trade"
			else:
				entry = "c7_town_defense_watchtower_t1"
				role = "watch"
		elif tier == "camp":
			entry = tent_entry if ci % 2 == 0 else "mc_wild_explorer_canvas_tent"
			role = "camp_tent"
		elif ci == 0:
			entry = lodge_entry
			role = "trade"
		elif ci == 1:
			entry = "c7_town_granary_t1"
			role = "farmhouse"
		if _near_road(pt, _half_bounds(entry).length() + 0.6):
			continue
		lots.append({"entry": entry, "point": pt, "yaw": yaw, "role": role,
			"reservation_id": "%s/plot_%d" % [sid, ci]})
	var stalls: Array = layout.get("stalls", []) as Array
	for si: int in range(mini(stalls.size(), 3)):
		var st: Dictionary = stalls[si] as Dictionary
		var sp: Array = st.get("position", [center.x, center.y]) as Array
		var pt := Vector2(float(sp[0]), float(sp[1]))
		var st_entry: String = "c10_urb_slanted_veggie_stall" if si % 2 == 0 else "c10_urb_twowheel_plank_handcart"
		if not _near_road(pt, _half_bounds(st_entry).length() + 0.5):
			lots.append({"entry": st_entry, "point": pt, "yaw": deg_to_rad(float(st.get("yaw_deg", 0.0))),
				"role": "stall", "reservation_id": "%s/stall_%d" % [sid, si]})
	var accent_specs: Array = []
	if tier == "post_station":
		accent_specs = [
			{"entry": "c10_rdw_fourway_wood_signpost", "off": Vector2(5.5, 4.0), "role": "sign"},
			{"entry": "c10_rdw_roadside_horse_trough", "off": Vector2(-5.5, 4.0), "role": "farm"},
			{"entry": "c10_rdw_shaded_traveler_bench", "off": Vector2(6.0, -4.5), "role": "stall"},
			{"entry": "c10_rdw_night_guide_stone_lantern", "off": Vector2(-5.0, -5.0), "role": "lamp"},
		]
	elif tier == "camp":
		accent_specs = [
			{"entry": "c11_trp_expedition_two_wheel_cart", "off": Vector2(5.5, 3.5), "role": "stall"},
			{"entry": "c8_str_firewood_stack_corner", "off": Vector2(-4.5, 3.5), "role": "farm"},
			{"entry": "mc_lit_camp_stake_oil_lantern", "off": Vector2(4.0, -4.5), "role": "lamp"},
		]
	else:
		accent_specs = [
			{"entry": shrine_entry, "off": Vector2(6.5, 5.5), "role": "marker"},
			{"entry": "c10_rdw_fourway_wood_signpost", "off": Vector2(-6.5, 4.5), "role": "sign"},
			{"entry": "c10_rdw_night_guide_stone_lantern", "off": Vector2(5.5, -5.5), "role": "lamp"},
		]
	for ai: int in range(accent_specs.size()):
		var spec: Dictionary = accent_specs[ai] as Dictionary
		var pt: Vector2 = center + (spec["off"] as Vector2)
		var entry: String = str(spec["entry"])
		if not _near_road(pt, _half_bounds(entry).length() + 0.6):
			lots.append({"entry": entry, "point": pt, "yaw": float(ai) * 0.7,
				"role": str(spec["role"]), "reservation_id": "%s/accent_%d" % [sid, ai]})
	for lot: Dictionary in lots:
		var rid: String = str(lot.get("reservation_id", ""))
		if not rid.is_empty() and not _lot_reservations.has(rid):
			var lkind := "building" if lot.role in BUILDINGS else "town_lot"
			_reserve_lot(rid, lkind, lot)
	_procedural_settlement_lots[sid] = lots
	return lots


func _stream_nearby_procedural_settlements(p: Vector2) -> void:
	if _settlement_node == null or not is_instance_valid(_settlement_node):
		return
	var raw_json: String = str(_settlement_node.call(
		"list_settlements_in_region",
		p.x - PROCEDURAL_SITE_ENTER_M,
		p.y - PROCEDURAL_SITE_ENTER_M,
		p.x + PROCEDURAL_SITE_ENTER_M,
		p.y + PROCEDURAL_SITE_ENTER_M
	))
	var parsed: Variant = JSON.parse_string(raw_json)
	if not (parsed is Dictionary) or not bool((parsed as Dictionary).get("ok", false)):
		return
	for item_v: Variant in ((parsed as Dictionary).get("owned", []) as Array):
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = item_v as Dictionary
		var tier: String = str(item.get("tier", ""))
		if tier not in ["village", "post_station", "camp"]:
			continue
		var sid: String = str(item.get("id", ""))
		if sid.is_empty() or _groups.has(sid):
			continue
		var center := Vector2(float(item.get("x", 0.0)), float(item.get("z", 0.0)))
		if p.distance_to(center) > PROCEDURAL_SITE_ENTER_M:
			continue
		if not _outside.call(center) or _near_site(center, 180.0):
			continue
		var detail_raw: String = str(_settlement_node.call("get_settlement_json", sid))
		var detail_parsed: Variant = JSON.parse_string(detail_raw)
		if not (detail_parsed is Dictionary) or not bool((detail_parsed as Dictionary).get("ok", false)):
			continue
		var detail: Dictionary = (detail_parsed as Dictionary).get("settlement", {}) as Dictionary
		if detail.is_empty():
			continue
		var lots: Array[Dictionary] = _build_procedural_settlement_lots(detail)
		if not lots.is_empty():
			_new_group(sid, tier, center, PROCEDURAL_SITE_LEAVE_M, lots)


func _near_procedural_settlement(point: Vector2, margin: float) -> bool:
	var cell := _grid(point)
	var span := ceili((margin + 120.0) / CELL_M)
	for z in range(cell.y - span, cell.y + span + 1):
		for x in range(cell.x - span, cell.x + span + 1):
			for s: Dictionary in _procedural_settlement_cells.get(Vector2i(x, z), []):
				var radius_m: float = float(s.get("radius_m", 48.0))
				if point.distance_to(Vector2(float(s.get("x", 0.0)), float(s.get("z", 0.0)))) < radius_m + margin:
					return true
	return false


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
			_cleanup_group(key, rec)
			_groups.erase(key)
			continue
		if edited:
			if rec.kind == "town":
				_town_precinct_dirty = true
			if rec.get("masterplan_root", null) != null:
				continue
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
		var is_mp: bool = _capital_masterplans.has(site.id)
		var enter_m: float = maxf(SITE_ENTER_M, float(site.get("radius_m", 220.0)) + 160.0) if is_mp else SITE_ENTER_M
		if p.distance_to(center) <= enter_m:
			if is_mp:
				_new_group(site.id, "capital", center, enter_m + 90.0, [
					{"masterplan": true, "site_id": site.id, "point": center, "role": "capital_masterplan"}
				])
			else:
				_new_group(site.id, site.kind, center, SITE_LEAVE_M, _prepare_fallback_site_lots(site))
				if site.kind == "town":
					_town_precinct_dirty = true
	_stream_nearby_procedural_settlements(p)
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
	var weights := {"road": 1, "river": 1, "capital": 2, "town": 2, "village": 2, "post_station": 2, "camp": 2, "wilderness": 3}
	for item: Dictionary in _queue:
		item.priority = weights.get(_groups[item.group].kind, 3)
		if item.has("route"):
			item.priority = 0 if p.distance_to(_groups[item.group].center) < 50.0 else 2
	_queue.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return a.priority > b.priority if a.priority != b.priority else a.sequence > b.sequence)
	set_process(not _queue.is_empty() or not _wild_cells.is_empty() or not _water.is_empty() \
		or _ecotone.has_pending() or _town_precinct_dirty or not _town_precinct_pending_ids.is_empty())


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
	_town_precinct_target_sites = PackedStringArray()
	_town_precinct_pending_ids.clear()
	_town_precinct_by_district.clear()
	_town_precinct_placed_total = 0
	_town_precinct_rejected_total = 0
	_town_precinct_max_static_dc = 0
	_town_precinct_interactables.clear()


func get_town_precinct_summary() -> Dictionary:
	return _town_precinct_summary.duplicate(true)


func get_town_precinct_interactables() -> Array[Dictionary]:
	return _town_precinct_interactables.duplicate(true)


func _build_town_precinct_context(active_ids: Array[String], sample_ground: Callable,
		mount_enabled: bool, pending_flag: Array = []) -> Dictionary:
	var obstacles: Array = []
	for tid: String in active_ids:
		if not _groups.has(tid):
			continue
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
			if not pending_flag.is_empty():
				pending_flag[0] = true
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
	return {
		"hydrator": _hydrator,
		"mount": mount_enabled,
		"support_fn": support_fn,
		"obstacles": obstacles,
		"extra_reject": extra_reject,
	}


func _collect_town_precinct_interactables(dresser: Node3D) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if dresser == null or not is_instance_valid(dresser):
		return out
	var grammar_dresser: Variant = dresser.call("get_grammar_dresser") if dresser.has_method("get_grammar_dresser") else null
	if grammar_dresser != null and is_instance_valid(grammar_dresser) and grammar_dresser.has_method("get_interactables"):
		for it_v: Variant in (grammar_dresser.call("get_interactables") as Array):
			if it_v is Dictionary:
				var it_copy: Dictionary = (it_v as Dictionary).duplicate(true)
				it_copy["source"] = "m2_08_town_precinct"
				out.append(it_copy)
	return out


## M2-08 runtime wiring: dress procedural town greens via SeedCityDresser.dress_town_precincts().
## Can be invoked explicitly (all_towns=true or filtered to active towns) or automatically
## when regional town groups finish streaming in.
func dress_town_precincts(options: Dictionary = {}) -> Dictionary:
	if _atlas.is_empty() or _hydrator == null:
		return {"ok": false, "reason": "regional_stream_unconfigured", "precinct_count": 0, "placed": 0}
	if not (_hydrator is SeedAssetHydrator):
		return {"ok": false, "reason": "hydrator_incompatible", "precinct_count": 0, "placed": 0}
	var all_towns: bool = bool(options.get("all_towns", true))
	var active_ids: Array[String] = []
	for key: String in _groups.keys():
		var rec: Dictionary = _groups[key] as Dictionary
		if str(rec.get("kind", "")) == "town" and int(rec.get("buildings", 0)) > 0:
			active_ids.append(key)
	active_ids.sort()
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
	var ctx: Dictionary = _build_town_precinct_context(active_ids, _ground, mount_enabled)
	var summary: Dictionary = dresser.call("dress_town_precincts", _seed_value, atlas_for_dress, _hydrator, ctx) as Dictionary
	_town_precinct_summary = summary.duplicate(true)
	_town_precinct_sites = PackedStringArray(active_ids)
	_town_precinct_target_sites = PackedStringArray(active_ids)
	_town_precinct_pending_ids.clear()
	_town_precinct_interactables = _collect_town_precinct_interactables(dresser)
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


## Synchronize town precinct dressing. Blocking mode dresses all active towns immediately;
## live mode (`allow_blocking == false`) processes active towns incrementally within the
## frame budget and returns false until every active town precinct finishes dressing.
func _sync_active_town_precincts(allow_blocking: bool, deadline_usec: int = -1, sample_ground: Callable = Callable()) -> bool:
	var known_town_ids: Dictionary = _get_known_town_precinct_ids()
	var active_towns: PackedStringArray = PackedStringArray()
	for key: String in _groups.keys():
		var rec: Dictionary = _groups[key] as Dictionary
		if str(rec.get("kind", "")) == "town" and int(rec.get("buildings", 0)) > 0 and known_town_ids.has(key):
			active_towns.append(key)
	active_towns.sort()
	if active_towns.is_empty():
		clear_town_precincts()
		return true
	if active_towns == _town_precinct_sites and _town_precinct_pending_ids.is_empty() \
			and _town_precinct_dresser != null and is_instance_valid(_town_precinct_dresser):
		return true
	if _atlas.is_empty() or _hydrator == null or not (_hydrator is SeedAssetHydrator):
		return true
	if allow_blocking:
		dress_town_precincts({"all_towns": false, "mount": true})
		return true
	# Incremental frame-budgeted live town precinct dressing.
	if active_towns != _town_precinct_target_sites or _town_precinct_dresser == null or not is_instance_valid(_town_precinct_dresser):
		clear_town_precincts()
		var dresser: Node3D = CityDresser.new() as Node3D
		dresser.name = "TownPrecinctDresser"
		add_child(dresser)
		_town_precinct_dresser = dresser
		_town_precinct_target_sites = active_towns.duplicate()
		_town_precinct_pending_ids.clear()
		for tid: String in active_towns:
			_town_precinct_pending_ids.append(tid)
	if _town_precinct_pending_ids.is_empty():
		return true
	if deadline_usec >= 0 and Time.get_ticks_usec() >= deadline_usec:
		return false
	var next_site_id: String = _town_precinct_pending_ids[0]
	var matching_precincts: Array[Dictionary] = []
	for p_v: Variant in (_town_precinct_dresser.call("get_town_precincts") as Array):
		if p_v is Dictionary and str((p_v as Dictionary).get("site_id", "")) == next_site_id:
			matching_precincts.append(p_v as Dictionary)
	if matching_precincts.is_empty():
		_town_precinct_pending_ids.pop_front()
		return _town_precinct_pending_ids.is_empty()
	var filtered_sites: Array = []
	for site_v: Variant in (_atlas.get("sites", []) as Array):
		if site_v is Dictionary and str((site_v as Dictionary).get("id", "")) == next_site_id:
			filtered_sites.append(site_v)
	var atlas_single: Dictionary = _atlas.duplicate(false)
	atlas_single["sites"] = filtered_sites
	var ground_cb: Callable = sample_ground if sample_ground.is_valid() else (_ground_streamed if _ground_streamed.is_valid() else _ground)
	var active_ids_arr: Array[String] = []
	for tid: String in active_towns:
		active_ids_arr.append(tid)
	var ground_pending := [false]
	var plan_ctx: Dictionary = _build_town_precinct_context(active_ids_arr, ground_cb, false, ground_pending)
	plan_ctx["atlas"] = atlas_single
	var planned_entries: Array[String] = []
	for precinct: Dictionary in matching_precincts:
		var plan_res: Dictionary = _town_precinct_dresser.call("plan_district_precinct", precinct, _seed_value, plan_ctx) as Dictionary
		if ground_pending[0]:
			return false
		for sock_v: Variant in (plan_res.get("sockets", []) as Array):
			if sock_v is Dictionary:
				var eid: String = str((sock_v as Dictionary).get("entry_id", ""))
				if not eid.is_empty() and not planned_entries.has(eid):
					planned_entries.append(eid)
	if _hydrator.has_method("prepare_visual_asset"):
		for eid: String in planned_entries:
			if not bool(_hydrator.call("prepare_visual_asset", eid)):
				return false
			if deadline_usec >= 0 and Time.get_ticks_usec() >= deadline_usec:
				return false
	var mount_ctx: Dictionary = _build_town_precinct_context(active_ids_arr, ground_cb, true, ground_pending)
	mount_ctx["atlas"] = atlas_single
	for precinct: Dictionary in matching_precincts:
		var res: Dictionary = _town_precinct_dresser.call("dress_district_precinct", precinct, _seed_value, _hydrator, mount_ctx) as Dictionary
		var did: String = str(res.get("district_id", precinct.get("id", next_site_id)))
		_town_precinct_by_district[did] = {
			"ok": res.get("ok", false),
			"profile": res.get("profile", ""),
			"placed": res.get("placement_count", 0),
			"rejected": res.get("rejected_count", 0),
			"static_draw_calls": res.get("static_draw_calls", 0),
			"interactive_count": res.get("interactive_count", 0),
			"digest": res.get("layout_digest_sha256", ""),
		}
		_town_precinct_placed_total += int(res.get("placement_count", 0))
		_town_precinct_rejected_total += int(res.get("rejected_count", 0))
		_town_precinct_max_static_dc = maxi(_town_precinct_max_static_dc, int(res.get("static_draw_calls", 0)))
	_town_precinct_pending_ids.pop_front()
	if not _town_precinct_sites.has(next_site_id):
		_town_precinct_sites.append(next_site_id)
		_town_precinct_sites.sort()
	_town_precinct_summary = {
		"ok": true,
		"scope": "towns",
		"world_seed": _seed_value,
		"precinct_count": _town_precinct_by_district.size(),
		"placed": _town_precinct_placed_total,
		"rejected": _town_precinct_rejected_total,
		"max_static_draw_calls": _town_precinct_max_static_dc,
		"by_district": _town_precinct_by_district.duplicate(true),
	}
	_town_precinct_interactables = _collect_town_precinct_interactables(_town_precinct_dresser)
	return _town_precinct_pending_ids.is_empty()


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
	var authored: Dictionary = _round5_catalog.get("entries", {})
	var belt_info: Dictionary = Plan.resolve_biome_belt(mid, _atlas)
	var biome_id: String = str(belt_info.get("biome_id", "wildflower_meadow"))
	var choice := posmod(floori(mid.x) + floori(mid.y) * 3 + _seed_value, 7)
	var marker := "c10_rdw_carved_granite_milestone"
	if choice == 0 and authored.has("mc_wild_crossroads_notice_board_lamp"):
		marker = "mc_wild_crossroads_notice_board_lamp"
	elif choice == 1 and authored.has("mc_wild_wayside_timber_mile_shrine"):
		marker = "mc_wild_wayside_timber_mile_shrine"
	elif choice == 6 and not _near_site(mid, 120.0):
		marker = str(ROADSIDE_HIGHWAY_WATCHTOWERS.get(biome_id, "mc_wild_wooden_watchtower_post"))
	else:
		var pool: Array = ROADSIDE_BIOME_MARKERS.get(biome_id, ROADSIDE_BIOME_MARKERS["wildflower_meadow"]) as Array
		marker = str(pool[posmod(choice + floori(mid.x * 0.125), pool.size())])
		if _near_site(mid, 120.0) and _half_bounds(marker).length() > 1.1:
			marker = str(pool[0])
	var marker_clear: float = maxf(1.8, _half_bounds(marker).length() + 0.65)
	var shoulder := mid + edge + edge.normalized() * marker_clear
	var lantern_shoulder := mid + edge + edge.normalized() * 1.8
	return [{"entry": marker, "point": shoulder,
		"role": "marker", "yaw": -tangent.angle(), "reservation_id": section.id + "/marker"},
		{"entry": "c10_rdw_night_guide_stone_lantern", "point": lantern_shoulder + tangent * 2.45,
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
		and not _near_procedural_settlement(center, 24.0) and not _point_in_capital_masterplan(center) \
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
	var belt_info: Dictionary = Plan.resolve_biome_belt(center, _atlas, str(sample.get("biome_id", "")))
	plan.lots = Plan.wild_cluster(cell, _seed_value, str(sample.get("biome_id", belt_info.get("biome_id", ""))), str(belt_info.get("belt_id", "")))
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
	var max_footprint_m := 4.5 if job.role in ["garden", "marker"] or frontage else 1.45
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
	var creature: bool = job.role == "pasture"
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
	var is_masterplan: bool = str(node.get_meta("regional_role", "")) == "capital_masterplan"
	var major: bool = node.get_meta("regional_building", false)
	var far := 560.0 if is_masterplan else (292.0 if major else (252.0 if node.has_meta("route") else 158.0))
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


func _ensure_bridge_materials() -> void:
	if _bridge_masonry_material == null:
		_bridge_masonry_material = StandardMaterial3D.new()
		_bridge_masonry_material.vertex_color_use_as_albedo = true
		_bridge_masonry_material.roughness = 0.88
		_bridge_masonry_material.metallic = 0.04
	if _bridge_timber_material == null:
		_bridge_timber_material = StandardMaterial3D.new()
		_bridge_timber_material.vertex_color_use_as_albedo = true
		_bridge_timber_material.roughness = 0.84
		_bridge_timber_material.metallic = 0.0
	if _town_lantern_material == null:
		_town_lantern_material = StandardMaterial3D.new()
		_town_lantern_material.albedo_color = Color(1.0, 0.84, 0.46, 1.0)
		_town_lantern_material.roughness = 0.24
		_town_lantern_material.metallic = 0.05
		_town_lantern_material.emission_enabled = true
		_town_lantern_material.emission = Color(1.0, 0.72, 0.26, 1.0)
		_town_lantern_material.emission_energy_multiplier = 1.65


func _find_road_frame_at_distance(center: Vector2, dir_hint: Vector2, target_dist_m: float) -> Dictionary:
	var best_pt: Vector2 = center + dir_hint * target_dist_m
	var best_tan: Vector2 = dir_hint.normalized()
	var best_half_w: float = 4.5
	var best_err: float = INF
	var target_pt: Vector2 = center + dir_hint.normalized() * target_dist_m
	for sec: Dictionary in _sections:
		if bool(sec.get("river", false)):
			continue
		var p_close: Vector2 = Geometry2D.get_closest_point_to_segment(target_pt, sec.a, sec.b)
		var err: float = p_close.distance_to(target_pt)
		if err < best_err and err < 18.0:
			best_err = err
			best_pt = p_close
			var t_dir: Vector2 = sec.a.direction_to(sec.b)
			if t_dir.dot(dir_hint) < 0.0:
				t_dir = -t_dir
			best_tan = t_dir
			best_half_w = clampf((sec.side_a.length() + sec.side_b.length()) * 0.5, 3.6, 5.4)
	return {"point": best_pt, "outward": best_tan, "half_w": best_half_w}


## Builds crafted 3D road-to-town entrance thresholds (twin carved stone gate posts
## with warm hanging lantern brackets, chamfered stone wheel-guard bollards, stepped
## cobble-to-dirt verge transition paving with worn cart ruts, flared dry-stone wing
## walls & rustic split-rail approach fences) strictly grounded per-sample and clear
## of the active postroad carriageway.
func _build_town_entrance_threshold(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var site: Dictionary = job.get("site", {}) as Dictionary
	var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
	var axis: Vector2 = Plan.settlement_axis(center, _sections)
	if axis.length_squared() < 1e-4:
		axis = Vector2.RIGHT
	else:
		axis = axis.normalized()

	var gate_specs: Array[Dictionary] = []
	for dir_sgn: float in [-1.0, 1.0]:
		var frame: Dictionary = _find_road_frame_at_distance(center, axis * dir_sgn, 48.0)
		gate_specs.append(frame)

	# Pre-sample ground at key points so pending terrain chunks retry cleanly with zero partial nodes
	var ground_cache: Dictionary = {}
	var sample_y := func(px: float, pz: float) -> float:
		var k := Vector2i(int(round(px * 4.0)), int(round(pz * 4.0)))
		if ground_cache.has(k):
			return float(ground_cache[k])
		var g: Dictionary = sample_ground.call(px, pz)
		if bool(g.get("pending", false)):
			return -INF
		if not Plan.dry_site(g, 32.0, 0.04):
			return NAN
		var hy: float = float(g.get("height_m", NAN))
		ground_cache[k] = hy
		return hy

	# Probe center & both gate piers first to guarantee dry, ready ground
	var ready_gates: Array[Dictionary] = []
	for gs: Dictionary in gate_specs:
		var gp: Vector2 = gs["point"] as Vector2
		var out_d: Vector2 = gs["outward"] as Vector2
		var right_d := Vector2(-out_d.y, out_d.x)
		var hw: float = float(gs["half_w"])
		var cy: float = sample_y.call(gp.x, gp.y)
		if cy == -INF:
			return false
		if not is_finite(cy):
			continue
		var ly: float = sample_y.call((gp - right_d * (hw + 1.15)).x, (gp - right_d * (hw + 1.15)).y)
		var ry: float = sample_y.call((gp + right_d * (hw + 1.15)).x, (gp + right_d * (hw + 1.15)).y)
		if ly == -INF or ry == -INF:
			return false
		if not is_finite(ly) or not is_finite(ry):
			continue
		ready_gates.append(gs)

	if ready_gates.is_empty():
		return true

	_ensure_bridge_materials()
	var st_stone := SurfaceTool.new()
	st_stone.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_timber := SurfaceTool.new()
	st_timber.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_lantern := SurfaceTool.new()
	st_lantern.begin(Mesh.PRIMITIVE_TRIANGLES)

	var col_ashlar := Color("a59d8d")
	var col_ashlar_alt := Color("948c7d")
	var col_plinth := Color("6e695f")
	var col_cap := Color("c1b9a8")
	var col_iron := Color("2d3035")
	var col_cobble := Color("8d877a")
	var col_rut := Color("5e5546")
	var col_verge := Color("776c56")
	var col_moss := Color("4c6438")
	var col_wood := Color("6f5236")
	var col_wood_top := Color("846546")

	var threshold_root := Node3D.new()
	threshold_root.name = "TownEntranceThreshold"
	var col_body := StaticBody3D.new()
	col_body.name = "TownEntranceCollision"
	threshold_root.add_child(col_body)

	var push_box_col := func(cname: String, ctr: Vector3, yaw_r: float, sz: Vector3) -> void:
		var cs := CollisionShape3D.new()
		cs.name = cname
		var bs := BoxShape3D.new()
		bs.size = sz
		cs.shape = bs
		cs.transform = Transform3D(Basis(Vector3.UP, yaw_r), ctr)
		col_body.add_child(cs)

	var gi: int = 0
	for gs: Dictionary in ready_gates:
		var gp: Vector2 = gs["point"] as Vector2
		var out_d: Vector2 = gs["outward"] as Vector2 # points OUT toward wilderness
		var right_d := Vector2(-out_d.y, out_d.x)
		var hw: float = float(gs["half_w"])
		var fwd3 := Vector3(out_d.x, 0.0, out_d.y)
		var right3 := Vector3(right_d.x, 0.0, right_d.y)
		var yaw_r: float = -out_d.angle()

		# 1. Stepped cobble-to-dirt verge transition paving, threshold sill & twin cart-wheel ruts
		#    (`u = -10m` inside town -> `u = 0m` gate threshold -> `u = +11m` fading into postroad)
		for iu: int in range(-5, 6):
			var u_c: float = float(iu) * 2.0
			var row_p: Vector2 = gp + out_d * u_c
			var yc: float = sample_y.call(row_p.x, row_p.y)
			if yc == -INF:
				threshold_root.free()
				return false
			if not is_finite(yc):
				continue
			# Dressed ashlar boundary threshold sill directly between the gate posts (`u == 0`)
			if iu == 0:
				for iv: int in range(-4, 5):
					var vp: Vector2 = row_p + right_d * (float(iv) * 1.05)
					var vy: float = sample_y.call(vp.x, vp.y)
					if vy == -INF:
						threshold_root.free()
						return false
					if not is_finite(vy):
						continue
					var sc: Color = col_cap if (absi(iv) % 2 == 0) else col_ashlar
					var p0 := Vector3(vp.x, vy, vp.y) - fwd3 * 0.72
					var p1 := Vector3(vp.x, vy, vp.y) + fwd3 * 0.72
					_push_bridge_box(st_stone, p0, p1, right3, 0.50, vy - 0.14, vy + 0.055, col_plinth, sc)
			# Twin sunken/darkened wagon wheel-rut tracks + cobble shoulder stones tapering outward
			var fade: float = clampf((u_c + 10.0) / 20.0, 0.0, 1.0)
			for side_s: float in [-1.0, 1.0]:
				# Worn cart-wheel rut strips at +-1.40m from centerline
				var rut_p: Vector2 = row_p + right_d * (side_s * 1.42)
				var ruy: float = sample_y.call(rut_p.x, rut_p.y)
				if ruy == -INF:
					threshold_root.free()
					return false
				if is_finite(ruy):
					var rp0 := Vector3(rut_p.x, ruy, rut_p.y) - fwd3 * 0.96
					var rp1 := Vector3(rut_p.x, ruy, rut_p.y) + fwd3 * 0.96
					_push_bridge_box(st_stone, rp0, rp1, right3, 0.34, ruy - 0.10, ruy + 0.032, col_rut, col_rut.lerp(col_verge, fade * 0.45))
				# Stepped cobble verge kerbstones tapering cleanly into scattered fieldstones toward wilderness
				if iu <= 2 or ((iu + int(side_s > 0.0)) % 2 == 0):
					var kerb_v: float = side_s * (hw + 0.25 + fade * 0.35)
					var kp: Vector2 = row_p + right_d * kerb_v
					var ky: float = sample_y.call(kp.x, kp.y)
					if ky == -INF:
						threshold_root.free()
						return false
					if is_finite(ky):
						var klen: float = lerpf(0.92, 0.48, fade)
						var kh: float = lerpf(0.16, 0.08, fade)
						var kp0 := Vector3(kp.x, ky, kp.y) - fwd3 * klen
						var kp1 := Vector3(kp.x, ky, kp.y) + fwd3 * klen
						var kcol: Color = col_cobble.lerp(col_verge, fade * 0.55)
						_push_bridge_box(st_stone, kp0, kp1, right3, 0.32, ky - 0.18, ky + kh, col_plinth, kcol)

		# 2. Left & Right Carved Stone Gate Posts, Wheel-Guard Bollards, Wing Walls & Split-Rail Fences
		for side_s: float in [-1.0, 1.0]:
			var post_p2: Vector2 = gp + right_d * (side_s * (hw + 1.15))
			var py: float = sample_y.call(post_p2.x, post_p2.y)
			if py == -INF:
				threshold_root.free()
				return false
			if not is_finite(py):
				continue
			var p3 := Vector3(post_p2.x, py, post_p2.y)

			# Stepped battered ashlar base plinth + water-table collar
			_push_bridge_box(st_stone, p3 - fwd3 * 0.80, p3 + fwd3 * 0.80, right3, 0.80, py - 0.55, py + 0.62, col_plinth, col_ashlar_alt)
			_push_bridge_box(st_stone, p3 - fwd3 * 0.68, p3 + fwd3 * 0.68, right3, 0.68, py + 0.62, py + 0.84, col_ashlar_alt, col_cap)
			# Coursed stone pier shaft + alternating rusticated quoins + milestone inscription band
			_push_bridge_box(st_stone, p3 - fwd3 * 0.54, p3 + fwd3 * 0.54, right3, 0.54, py + 0.84, py + 3.12, col_ashlar, col_ashlar)
			for qy_off: float in [1.15, 1.75, 2.35, 2.85]:
				_push_bridge_box(st_stone, p3 - fwd3 * 0.60, p3 + fwd3 * 0.60, right3, 0.60, py + qy_off, py + qy_off + 0.24, col_ashlar_alt, col_cap)
			# Projecting corbelled cornice & stepped pyramidal capstone
			_push_bridge_box(st_stone, p3 - fwd3 * 0.72, p3 + fwd3 * 0.72, right3, 0.72, py + 3.12, py + 3.34, col_cap.darkened(0.06), col_cap)
			_push_bridge_box(st_stone, p3 - fwd3 * 0.56, p3 + fwd3 * 0.56, right3, 0.56, py + 3.34, py + 3.54, col_cap, col_cap.lightened(0.05))
			_push_bridge_box(st_stone, p3 - fwd3 * 0.34, p3 + fwd3 * 0.34, right3, 0.34, py + 3.54, py + 3.72, col_cap, col_cap.lightened(0.08))
			push_box_col.call("GatePostCol_%d_%d" % [gi, int(side_s > 0.0)], Vector3(post_p2.x, py + 1.80, post_p2.y), yaw_r, Vector3(1.55, 3.60, 1.55))

			# Forged-iron hanging lantern bracket + glowing warm lantern glass core projecting inward over verge!
			var in_r3: Vector3 = -right3 * side_s
			var arm_p0: Vector3 = p3 + in_r3 * 0.52
			var arm_p1: Vector3 = p3 + in_r3 * 1.34
			_push_bridge_box(st_stone, arm_p0 - fwd3 * 0.08, arm_p0 + fwd3 * 0.08, in_r3, 0.08, py + 2.35, py + 2.95, col_iron, col_iron)
			_push_bridge_box(st_stone, arm_p0 - fwd3 * 0.06, arm_p0 + fwd3 * 0.06, in_r3, 0.06, py + 2.80, py + 2.92, col_iron, col_iron)
			# Horizontal iron arm along in_r3
			_push_bridge_box(st_stone, arm_p0, arm_p1, fwd3, 0.06, py + 2.80, py + 2.92, col_iron, col_iron)
			# Lantern hood + base cap + glowing amber glass core
			var lan_c: Vector3 = p3 + in_r3 * 1.20
			_push_bridge_box(st_stone, lan_c - fwd3 * 0.24, lan_c + fwd3 * 0.24, right3, 0.24, py + 2.68, py + 2.80, col_iron, col_iron)
			_push_bridge_box(st_stone, lan_c - fwd3 * 0.18, lan_c + fwd3 * 0.18, right3, 0.18, py + 2.22, py + 2.32, col_iron, col_iron)
			_push_bridge_box(st_lantern, lan_c - fwd3 * 0.15, lan_c + fwd3 * 0.15, right3, 0.15, py + 2.32, py + 2.68, Color(1.0, 0.84, 0.46), Color(1.0, 0.90, 0.56))

			# Twin chamfered stone wheel-guard bollards flanking the gate post along the kerb edge
			for wg_u: float in [-1.25, 1.25]:
				var wg_p2: Vector2 = gp + out_d * wg_u + right_d * (side_s * (hw + 0.35))
				var wy: float = sample_y.call(wg_p2.x, wg_p2.y)
				if wy == -INF:
					threshold_root.free()
					return false
				if is_finite(wy):
					var wg3 := Vector3(wg_p2.x, wy, wg_p2.y)
					_push_bridge_box(st_stone, wg3 - fwd3 * 0.28, wg3 + fwd3 * 0.28, right3, 0.28, wy - 0.25, wy + 0.42, col_plinth, col_ashlar)
					_push_bridge_box(st_stone, wg3 - fwd3 * 0.20, wg3 + fwd3 * 0.20, right3, 0.20, wy + 0.42, wy + 0.68, col_ashlar, col_cap)

			# Flared low dry-stone wing wall curving outward toward the wilderness (`22 deg` flare)
			var flare_dir: Vector2 = (right_d * side_s * 0.92 + out_d * 0.39).normalized()
			var flare_n := Vector2(-flare_dir.y, flare_dir.x)
			var flare_n3 := Vector3(flare_n.x, 0.0, flare_n.y)
			var wall_origin: Vector2 = post_p2 + right_d * (side_s * 0.68)
			var wing_len_m: float = 5.4
			var wing_segs: int = 3
			var seg_step: float = wing_len_m / float(wing_segs)
			for ws: int in range(wing_segs):
				var wa2: Vector2 = wall_origin + flare_dir * (float(ws) * seg_step)
				var wb2: Vector2 = wall_origin + flare_dir * (float(ws + 1) * seg_step)
				var wm2: Vector2 = (wa2 + wb2) * 0.5
				var wmy: float = sample_y.call(wm2.x, wm2.y)
				if wmy == -INF:
					threshold_root.free()
					return false
				if not is_finite(wmy):
					continue
				var wa3 := Vector3(wa2.x, wmy, wa2.y)
				var wb3 := Vector3(wb2.x, wmy, wb2.y)
				var wall_h: float = lerpf(1.12, 0.88, float(ws) / float(wing_segs))
				_push_bridge_box(st_stone, wa3, wb3, flare_n3, 0.38, wmy - 0.35, wmy + 0.34, col_plinth, col_ashlar_alt)
				_push_bridge_box(st_stone, wa3, wb3, flare_n3, 0.30, wmy + 0.34, wmy + wall_h, col_ashlar_alt if (ws % 2 == 0) else col_ashlar, col_ashlar)
				_push_bridge_box(st_stone, wa3, wb3, flare_n3, 0.38, wmy + wall_h, wmy + wall_h + 0.14, col_cap.darkened(0.05), col_cap)
				if ws == 1:
					# Subtle stepped moss-tuft cap stone along mid wing wall
					var mm3 := (wa3 + wb3) * 0.5
					var fd3 := Vector3(flare_dir.x, 0.0, flare_dir.y)
					_push_bridge_box(st_stone, mm3 - fd3 * 0.32, mm3 + fd3 * 0.32, flare_n3, 0.24, wmy + wall_h + 0.10, wmy + wall_h + 0.26, col_moss.darkened(0.10), col_moss)
			# Terminal quoined end pier at outer tip of dry-stone wing wall
			var end_p2: Vector2 = wall_origin + flare_dir * wing_len_m
			var ey: float = sample_y.call(end_p2.x, end_p2.y)
			if ey == -INF:
				threshold_root.free()
				return false
			if is_finite(ey):
				var ep3 := Vector3(end_p2.x, ey, end_p2.y)
				var fd3 := Vector3(flare_dir.x, 0.0, flare_dir.y)
				_push_bridge_box(st_stone, ep3 - fd3 * 0.48, ep3 + fd3 * 0.48, flare_n3, 0.48, ey - 0.40, ey + 1.38, col_ashlar, col_cap)
				_push_bridge_box(st_stone, ep3 - fd3 * 0.56, ep3 + fd3 * 0.56, flare_n3, 0.56, ey + 1.38, ey + 1.56, col_cap, col_cap.lightened(0.06))
				var wing_mid2: Vector2 = wall_origin + flare_dir * (wing_len_m * 0.5)
				push_box_col.call("WingWallCol_%d_%d" % [gi, int(side_s > 0.0)], Vector3(wing_mid2.x, ey + 0.65, wing_mid2.y), -flare_dir.angle(), Vector3(wing_len_m + 0.8, 1.30, 0.85))

				# Rustic timber split-rail approach fence extending 5.2m further into the meadow!
				var fence_bays: int = 2
				var bay_l: float = 2.6
				for fb: int in range(fence_bays):
					var fa2: Vector2 = end_p2 + flare_dir * (0.45 + float(fb) * bay_l)
					var fb2: Vector2 = end_p2 + flare_dir * (0.45 + float(fb + 1) * bay_l)
					var fay: float = sample_y.call(fa2.x, fa2.y)
					var fby: float = sample_y.call(fb2.x, fb2.y)
					if fay == -INF or fby == -INF:
						threshold_root.free()
						return false
					if not is_finite(fay) or not is_finite(fby):
						continue
					var fmid_y: float = (fay + fby) * 0.5
					var fa3 := Vector3(fa2.x, fmid_y, fa2.y)
					var fb3 := Vector3(fb2.x, fmid_y, fb2.y)
					# Outer fence post
					_push_bridge_box(st_timber, fb3 - fd3 * 0.11, fb3 + fd3 * 0.11, flare_n3, 0.11, fby - 0.30, fby + 1.18, col_wood, col_wood_top)
					# Two horizontal chamfered split rails
					for ry_off: float in [0.46, 0.90]:
						_push_bridge_box(st_timber, fa3, fb3, flare_n3, 0.07, fmid_y + ry_off, fmid_y + ry_off + 0.12, col_wood, col_wood_top)
		gi += 1

	st_stone.set_material(_bridge_masonry_material)
	var stone_mesh: ArrayMesh = st_stone.commit()
	if stone_mesh != null and stone_mesh.get_surface_count() > 0:
		var mi_s := MeshInstance3D.new()
		mi_s.name = "TownEntranceMasonry"
		mi_s.mesh = stone_mesh
		mi_s.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		threshold_root.add_child(mi_s)

	st_timber.set_material(_bridge_timber_material)
	var timber_mesh: ArrayMesh = st_timber.commit()
	if timber_mesh != null and timber_mesh.get_surface_count() > 0:
		var mi_t := MeshInstance3D.new()
		mi_t.name = "TownEntranceTimberFences"
		mi_t.mesh = timber_mesh
		mi_t.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		threshold_root.add_child(mi_t)

	st_lantern.set_material(_town_lantern_material)
	var lan_mesh: ArrayMesh = st_lantern.commit()
	if lan_mesh != null and lan_mesh.get_surface_count() > 0:
		var mi_l := MeshInstance3D.new()
		mi_l.name = "TownEntranceLanternCores"
		mi_l.mesh = lan_mesh
		mi_l.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		threshold_root.add_child(mi_l)

	group.root.add_child(threshold_root)
	job.node = threshold_root
	_visibility(threshold_root)
	return true


func _ensure_river_material() -> ShaderMaterial:
	if _river_material != null:
		return _river_material
	_river_vel_tex = _uniform_field(Color(0.35, 0.85, 0.0, 1.0))
	_river_height_tex = _uniform_field(Color(0.0, 1.2, 0.0, 1.0))
	_river_material = ShaderMaterial.new()
	_river_material.shader = RIVER_SHADER
	_river_material.set_shader_parameter("use_vertex_shoreline_data", true)
	_river_material.set_shader_parameter("swe_vel_tex", _river_vel_tex)
	_river_material.set_shader_parameter("swe_height_tex", _river_height_tex)
	_river_material.set_shader_parameter("channel_slope_gradient", Vector2(0.0, 0.012))
	_river_material.set_shader_parameter("bank_bounds_xz", Vector4(-6000, -7000, 6000, 2500))
	_river_material.set_shader_parameter("wave_time", _wave_time)
	return _river_material


func _probe_bridge_bank(origin: Vector2, dir: Vector2, half_width: float, sample_ground: Callable) -> Dictionary:
	var side_dir := Vector2(-dir.y, dir.x) * half_width
	var steps := ceili(BRIDGE_MAX_SPAN_M / 2.0)
	var max_water := -INF
	var min_bed := INF
	for i: int in range(1, steps + 1):
		var dist_m: float = float(i) * 2.0
		var center: Vector2 = origin + dir * dist_m
		var dry_ok := true
		var h_center := NAN
		for ratio: float in [-1.0, 0.0, 1.0]:
			var pos: Vector2 = center + side_dir * ratio
			if not _outside.call(pos):
				return {"ok": false, "pending": false}
			var sample: Dictionary = sample_ground.call(pos.x, pos.y)
			if sample.get("pending", false):
				return {"ok": false, "pending": true}
			var wy: float = float(sample.get("water_surface_y_m", NAN))
			var hy: float = float(sample.get("height_m", NAN))
			if is_finite(wy):
				max_water = maxf(max_water, wy)
			if is_finite(hy):
				min_bed = minf(min_bed, hy)
			if not Plan.dry_site(sample, 26.0, 0.05):
				dry_ok = false
			elif ratio == 0.0:
				h_center = hy
		if dry_ok and is_finite(h_center):
			return {"ok": true, "pending": false, "dist_m": dist_m, "y": h_center,
				"max_water": max_water, "min_bed": min_bed}
	return {"ok": false, "pending": false}


func _push_bridge_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	var n: Vector3 = (c - a).cross(b - a)
	if n.length_squared() < 1e-8:
		return
	n = n.normalized()
	st.set_color(col)
	st.set_normal(n)
	st.set_uv(Vector2(0.0, 0.0))
	st.add_vertex(a)
	st.set_uv(Vector2(1.0, 0.0))
	st.add_vertex(b)
	st.set_uv(Vector2(1.0, 1.0))
	st.add_vertex(c)
	st.set_uv(Vector2(0.0, 0.0))
	st.add_vertex(a)
	st.set_uv(Vector2(1.0, 1.0))
	st.add_vertex(c)
	st.set_uv(Vector2(0.0, 1.0))
	st.add_vertex(d)


func _push_bridge_box(st: SurfaceTool, p0: Vector3, p1: Vector3, right: Vector3,
		half_w: float, y_bot: float, y_top: float, col_side: Color, col_top: Color) -> void:
	var r: Vector3 = right * half_w
	var a0 := Vector3(p0.x - r.x, y_bot, p0.z - r.z)
	var b0 := Vector3(p0.x + r.x, y_bot, p0.z + r.z)
	var c0 := Vector3(p1.x + r.x, y_bot, p1.z + r.z)
	var d0 := Vector3(p1.x - r.x, y_bot, p1.z - r.z)
	var a1 := Vector3(a0.x, y_top, a0.z)
	var b1 := Vector3(b0.x, y_top, b0.z)
	var c1 := Vector3(c0.x, y_top, c0.z)
	var d1 := Vector3(d0.x, y_top, d0.z)
	_push_bridge_quad(st, a1, d1, c1, b1, col_top)
	_push_bridge_quad(st, d0, a0, a1, d1, col_side)
	_push_bridge_quad(st, b0, c0, c1, b1, col_side)
	_push_bridge_quad(st, a0, b0, b1, a1, col_side.darkened(0.08))
	_push_bridge_quad(st, c0, d0, d1, c1, col_side.darkened(0.08))


func _build_bridge_span(section: Dictionary, span_a: Vector2, span_b: Vector2,
		y_a: float, y_b: float, max_water_y: float, min_bed_y: float,
		clip_a: float, clip_b: float, half_w: float, span_idx: int) -> MeshInstance3D:
	var span_len: float = span_a.distance_to(span_b)
	if span_len < 2.2 or clip_b <= clip_a + 0.01:
		return null
	_ensure_bridge_materials()
	var mid_xz: Vector2 = span_a.lerp(span_b, 0.5)
	var belt_info: Dictionary = Plan.resolve_biome_belt(mid_xz, _atlas)
	var biome_id: String = str(belt_info.get("biome_id", "wildflower_meadow"))
	var masonry: bool = half_w >= 4.0 or biome_id in ["terracotta_canyon", "basalt_gorge", "alpine_snowpeak", "highland_steppe"]
	var deck_col := Color("9f9788") if masonry else Color("85684b")
	var arch_col := Color("7d766b") if masonry else Color("684e36")
	var parapet_col := Color("aca495") if masonry else Color("775c40")
	var cap_col := Color("beb7a9") if masonry else Color("917354")
	var base_crown: float = clampf(span_len * 0.068, 0.40, 1.95)
	var mid_base_y: float = (y_a + y_b) * 0.5
	var water_clearance: float = (max_water_y + 0.72) - mid_base_y if is_finite(max_water_y) else 0.0
	var crown_m: float = maxf(base_crown, water_clearance)
	var forward2: Vector2 = span_a.direction_to(span_b)
	var right3 := Vector3(-forward2.y, 0.0, forward2.x).normalized()
	var deck_half_w: float = maxf(half_w * 0.94, 2.2)
	var segs: int = maxi(4, ceili(span_len * (clip_b - clip_a) / 2.0))
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var floor_y: float = (min_bed_y - 1.4) if is_finite(min_bed_y) else (minf(y_a, y_b) - 3.0)
	for i: int in range(segs):
		var u0: float = lerpf(clip_a, clip_b, float(i) / float(segs))
		var u1: float = lerpf(clip_a, clip_b, float(i + 1) / float(segs))
		var p0_xz: Vector2 = span_a.lerp(span_b, u0)
		var p1_xz: Vector2 = span_a.lerp(span_b, u1)
		var arch0: float = 4.0 * u0 * (1.0 - u0)
		var arch1: float = 4.0 * u1 * (1.0 - u1)
		var y0: float = lerpf(y_a, y_b, u0) + crown_m * arch0 + 0.04
		var y1: float = lerpf(y_a, y_b, u1) + crown_m * arch1 + 0.04
		var soffit0: float = y0 - BRIDGE_DECK_THICKNESS_M - (1.0 - arch0) * minf(1.35, crown_m * 0.9)
		var soffit1: float = y1 - BRIDGE_DECK_THICKNESS_M - (1.0 - arch1) * minf(1.35, crown_m * 0.9)
		var l0_t := Vector3(p0_xz.x, y0, p0_xz.y) - right3 * deck_half_w
		var r0_t := Vector3(p0_xz.x, y0, p0_xz.y) + right3 * deck_half_w
		var l1_t := Vector3(p1_xz.x, y1, p1_xz.y) - right3 * deck_half_w
		var r1_t := Vector3(p1_xz.x, y1, p1_xz.y) + right3 * deck_half_w
		var l0_b := Vector3(l0_t.x, soffit0, l0_t.z)
		var r0_b := Vector3(r0_t.x, soffit0, r0_t.z)
		var l1_b := Vector3(l1_t.x, soffit1, l1_t.z)
		var r1_b := Vector3(r1_t.x, soffit1, r1_t.z)
		# Roadway deck top + arched underside soffit + side spandrel fascias (Godot CW front faces)
		_push_bridge_quad(st, l0_t, l1_t, r1_t, r0_t, deck_col)
		_push_bridge_quad(st, l0_b, r0_b, r1_b, l1_b, arch_col.darkened(0.14))
		_push_bridge_quad(st, l1_b, l0_b, l0_t, l1_t, arch_col)
		_push_bridge_quad(st, r0_b, r1_b, r1_t, r0_t, arch_col)
		# Left & right masonry/timber parapets along the bridge deck edge
		for side_sign: float in [-1.0, 1.0]:
			var off_r: Vector3 = right3 * (side_sign * (deck_half_w - BRIDGE_PARAPET_THICKNESS_M * 0.5))
			var pp0 := Vector3(p0_xz.x + off_r.x, y0, p0_xz.y + off_r.z)
			var pp1 := Vector3(p1_xz.x + off_r.x, y1, p1_xz.y + off_r.z)
			var py_bot := minf(y0, y1) - 0.05
			var py_top := maxf(y0, y1) + BRIDGE_PARAPET_HEIGHT_M
			_push_bridge_box(st, pp0, pp1, right3, BRIDGE_PARAPET_THICKNESS_M * 0.5, py_bot, py_top, parapet_col, cap_col)
		# Rhythmic coping posts / pilasters
		if i % 2 == 0:
			var post_len: Vector3 = Vector3(forward2.x, 0.0, forward2.y) * 0.24
			for side_sign: float in [-1.0, 1.0]:
				var post_c: Vector3 = Vector3(p0_xz.x, y0, p0_xz.y) + right3 * (side_sign * (deck_half_w - BRIDGE_PARAPET_THICKNESS_M * 0.45))
				_push_bridge_box(st, post_c - post_len, post_c + post_len, right3,
					BRIDGE_PARAPET_THICKNESS_M * 0.65, y0 - 0.08, y0 + BRIDGE_PARAPET_HEIGHT_M + 0.16,
					parapet_col.darkened(0.06), cap_col.lightened(0.05))
	# Solid masonry abutment piers near span ends (and mid-pier for wide spans > 16m)
	var pier_us: Array[float] = [0.06, 0.94]
	if span_len > 16.0:
		pier_us.append(0.5)
	for pu: float in pier_us:
		if pu < clip_a - 0.03 or pu > clip_b + 0.03:
			continue
		var pu_clamped: float = clampf(pu, clip_a, clip_b)
		var pxz: Vector2 = span_a.lerp(span_b, pu_clamped)
		var parch: float = 4.0 * pu_clamped * (1.0 - pu_clamped)
		var py_top: float = lerpf(y_a, y_b, pu_clamped) + crown_m * parch - BRIDGE_DECK_THICKNESS_M * 0.5
		var pier_dir := Vector3(forward2.x, 0.0, forward2.y) * 0.65
		var pc := Vector3(pxz.x, py_top, pxz.y)
		_push_bridge_box(st, pc - pier_dir, pc + pier_dir, right3, deck_half_w * 0.92,
			floor_y, py_top, arch_col.darkened(0.12), arch_col)
	st.set_material(_bridge_masonry_material if masonry else _bridge_timber_material)
	var bridge_mesh: ArrayMesh = st.commit()
	if bridge_mesh == null or bridge_mesh.get_surface_count() == 0:
		return null
	var bridge_mi := MeshInstance3D.new()
	bridge_mi.name = "BridgeSpan_%d" % span_idx
	bridge_mi.mesh = bridge_mesh
	bridge_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	bridge_mi.set_meta("route", section.route)
	bridge_mi.set_meta("bridge_span_m", span_len)
	bridge_mi.set_meta("bridge_kind", "masonry_arch" if masonry else "timber_arch")
	var body := StaticBody3D.new()
	body.name = "BridgeCollision"
	var col_shape := CollisionShape3D.new()
	col_shape.shape = bridge_mesh.create_trimesh_shape()
	body.add_child(col_shape)
	bridge_mi.add_child(body)
	return bridge_mi


func _pave(section: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	# An indexed course of gravel, stone wheel tracks and verges graded against
	# the same support as the player. Bridges genuine river/ravine gaps between
	# dry abutments with an arched masonry/timber deck and skips redundant flat
	# GradedRoad meshes when V6 PostRoadRelief or a capital masterplan owns the route.
	var section_len: float = section.a.distance_to(section.b)
	var rows := maxi(1, ceili(section_len / 1.5))
	var row_centers: Array[Vector2] = []
	var row_sides: Array[Vector2] = []
	var row_supports: Array = []
	var row_dry: PackedByteArray = PackedByteArray()
	var row_outside: PackedByteArray = PackedByteArray()
	var row_water_y: PackedFloat32Array = PackedFloat32Array()
	var row_ground_y: PackedFloat32Array = PackedFloat32Array()
	for row in range(rows + 1):
		var t := float(row) / float(rows)
		var center: Vector2 = section.a.lerp(section.b, t)
		var side: Vector2 = section.side_a.lerp(section.side_b, t)
		row_centers.append(center)
		row_sides.append(side)
		var support := PackedFloat32Array()
		var all_outside := true
		var max_wy := -INF
		var min_hy := INF
		for ratio: float in [-1.0, 0.0, 1.0]:
			var pos := center + side * ratio
			var sample: Dictionary = sample_ground.call(pos.x, pos.y)
			if sample.get("pending", false):
				return false
			var wy: float = float(sample.get("water_surface_y_m", NAN))
			var hy: float = float(sample.get("height_m", NAN))
			if is_finite(wy):
				max_wy = maxf(max_wy, wy)
			if is_finite(hy):
				min_hy = minf(min_hy, hy)
			if not _outside.call(pos):
				all_outside = false
				support.clear()
				break
			if not Plan.dry_site(sample, 26.0, 0.05):
				support.clear()
				break
			support.append(hy)
		row_supports.append(support)
		row_dry.append(1 if support.size() == 3 else 0)
		row_outside.append(1 if all_outside else 0)
		row_water_y.append(max_wy)
		row_ground_y.append(min_hy)

	var mid_section: Vector2 = (section.a + section.b) * 0.5
	var owned_by_relief: bool = is_postroad_relief_owned(str(section.get("route", ""))) \
		or _point_in_capital_masterplan(mid_section)

	var mesh_data := SurfaceTool.new()
	mesh_data.begin(Mesh.PRIMITIVE_TRIANGLES)
	var cuts := [-1.0, -0.84, -0.55, -0.33, 0.33, 0.55, 0.84, 1.0]
	var gravel := [Color("70674f"), Color("8e846f"), Color("a49c88"), Color("9d9482"),
		Color("9d9482"), Color("a49c88"), Color("8e846f"), Color("70674f")]
	var town_stone := [Color("716d58"), Color("8e8a79"), Color("a5a293"), Color("aba69a"),
		Color("aba69a"), Color("a5a293"), Color("8e8a79"), Color("716d58")]
	var previous := PackedFloat32Array()
	var count := 0
	var triangles := 0
	if not owned_by_relief:
		for row in range(rows + 1):
			var support: PackedFloat32Array = row_supports[row] as PackedFloat32Array
			if support.size() != 3:
				previous.clear()
				continue
			var center: Vector2 = row_centers[row]
			var side: Vector2 = row_sides[row]
			var street := 0.0
			for site: Dictionary in _atlas.get("sites", []):
				if site.id != PILOT:
					street = maxf(street, 1.0 - smoothstep(17.0, 94.0, center.distance_to(Vector2(site.x, site.z))))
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

	# Detect genuine river/ravine gaps bounded by dry abutments and bridge them.
	var pending_bridges: Array[MeshInstance3D] = []
	var sec_dir: Vector2 = section.a.direction_to(section.b)
	var half_w: float = (section.side_a.length() + section.side_b.length()) * 0.5
	var row_i := 0
	var bridge_idx := 0
	while row_i <= rows:
		if row_dry[row_i] == 1 or row_outside[row_i] == 0:
			row_i += 1
			continue
		var gap_start := row_i
		var gap_max_water := -INF
		var gap_min_bed := INF
		var gap_valid_outside := true
		while row_i <= rows and row_dry[row_i] == 0:
			if row_outside[row_i] == 0:
				gap_valid_outside = false
			if is_finite(row_water_y[row_i]):
				gap_max_water = maxf(gap_max_water, row_water_y[row_i])
			if is_finite(row_ground_y[row_i]):
				gap_min_bed = minf(gap_min_bed, row_ground_y[row_i])
			row_i += 1
		var gap_end := row_i - 1
		if not gap_valid_outside or _point_in_capital_masterplan(row_centers[gap_start].lerp(row_centers[gap_end], 0.5)):
			continue
		var span_a: Vector2
		var y_a: float = NAN
		var dist_before: float = 0.0
		if gap_start > 0 and row_dry[gap_start - 1] == 1:
			span_a = row_centers[gap_start - 1]
			y_a = (row_supports[gap_start - 1] as PackedFloat32Array)[1]
		else:
			var back_probe: Dictionary = _probe_bridge_bank(section.a, -sec_dir, half_w, sample_ground)
			if bool(back_probe.get("pending", false)):
				for b_mi: MeshInstance3D in pending_bridges:
					b_mi.free()
				return false
			if not bool(back_probe.get("ok", false)):
				continue
			dist_before = float(back_probe["dist_m"])
			span_a = section.a - sec_dir * dist_before
			y_a = float(back_probe["y"])
			if is_finite(float(back_probe.get("max_water", NAN))):
				gap_max_water = maxf(gap_max_water, float(back_probe["max_water"]))
			if is_finite(float(back_probe.get("min_bed", NAN))):
				gap_min_bed = minf(gap_min_bed, float(back_probe["min_bed"]))
		var span_b: Vector2
		var y_b: float = NAN
		var dist_after: float = 0.0
		if gap_end < rows and row_dry[gap_end + 1] == 1:
			span_b = row_centers[gap_end + 1]
			y_b = (row_supports[gap_end + 1] as PackedFloat32Array)[1]
		else:
			var fwd_probe: Dictionary = _probe_bridge_bank(section.b, sec_dir, half_w, sample_ground)
			if bool(fwd_probe.get("pending", false)):
				for b_mi: MeshInstance3D in pending_bridges:
					b_mi.free()
				return false
			if not bool(fwd_probe.get("ok", false)):
				continue
			dist_after = float(fwd_probe["dist_m"])
			span_b = section.b + sec_dir * dist_after
			y_b = float(fwd_probe["y"])
			if is_finite(float(fwd_probe.get("max_water", NAN))):
				gap_max_water = maxf(gap_max_water, float(fwd_probe["max_water"]))
			if is_finite(float(fwd_probe.get("min_bed", NAN))):
				gap_min_bed = minf(gap_min_bed, float(fwd_probe["min_bed"]))
		var total_span: float = span_a.distance_to(span_b)
		if not is_finite(y_a) or not is_finite(y_b) or total_span < 2.2 or total_span > BRIDGE_MAX_SPAN_M + section_len:
			continue
		var clip_a: float = clampf(dist_before / total_span, 0.0, 1.0)
		var clip_b: float = clampf(1.0 - (dist_after / total_span), 0.0, 1.0)
		var b_node: MeshInstance3D = _build_bridge_span(section, span_a, span_b, y_a, y_b,
			gap_max_water, gap_min_bed, clip_a, clip_b, half_w, bridge_idx)
		if b_node != null:
			pending_bridges.append(b_node)
			bridge_idx += 1

	_clear_surface(section, group)
	if triangles > 0:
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
	for b_mi: MeshInstance3D in pending_bridges:
		group.root.add_child(b_mi)
		group.bridge_nodes.append(b_mi)
		group.bridges += 1
		_visibility(b_mi)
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
	var shared_mat: ShaderMaterial = _ensure_river_material()
	mesh_data.set_material(shared_mat)
	var reach := MeshInstance3D.new()
	reach.name = "RiverReach"
	reach.set_meta("route", section.route)
	reach.set_meta("mean_depth_m", mean_depth)
	reach.set_meta("flow_speed_mps", speed)
	reach.set_meta("channel_slope", slope)
	reach.mesh = mesh_data.commit()
	reach.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	group.root.add_child(reach)
	group.surface = reach
	_visibility(reach)
	_water[section.id] = true
	return true


func _clear_surface(section: Dictionary, group: Dictionary) -> void:
	if is_instance_valid(group.surface):
		group.surface.free()
		group.surface = null
		group.paving = 0
		_water.erase(section.get("id", section.get("group", "")))
		_water.erase(section.get("group", ""))
	var b_nodes: Array = group.get("bridge_nodes", []) as Array
	for b_v: Variant in b_nodes:
		if b_v is Node and is_instance_valid(b_v):
			(b_v as Node).free()
	b_nodes.clear()
	group.bridges = 0


func _uniform_field(value: Color) -> ImageTexture:
	var field := Image.create(1, 1, false, Image.FORMAT_RGBAF)
	field.fill(value)
	return ImageTexture.create_from_image(field)


func status() -> Dictionary:
	var sites: Array[String] = []
	var procedural_sites: Array[String] = []
	var assets := 0
	var buildings := 0
	var roads := 0
	var bridges := 0
	var scenes := 0
	var rejected := 0
	var rejected_lots := []
	var crossings_without_bearing := 0
	for key: String in _groups:
		var group: Dictionary = _groups[key]
		if group.kind in ["capital", "town"] and group.buildings > 0:
			sites.append(key)
		elif group.kind in ["village", "post_station", "camp"] and group.assets > 0:
			procedural_sites.append(key)
		if group.kind == "wilderness" and group.assets > 0:
			scenes += 1
		if group.paving > 0:
			roads += 1
		bridges += int(group.get("bridges", 0))
		assets += group.assets
		buildings += group.buildings
		rejected += group.rejected
		if group.rejected > 0:
			for job: Dictionary in group.jobs:
				if job.has("rejection"):
					rejected_lots.append(job.rejection)
		crossings_without_bearing += group.crossings_without_bearing
	return {"site_ids": sites, "procedural_site_ids": procedural_sites,
		"procedural_settlements_active": procedural_sites.size(),
		"procedural_settlement_counts": _procedural_settlement_counts.duplicate(true),
		"capital_masterplans": _active_capital_masterplans.keys(),
		"capital_masterplans_configured": _capital_masterplans.keys(),
		"active_buildings": buildings, "active_assets": assets,
		"road_sections": roads, "bridge_spans": bridges, "river_sections": _water.size(),
		"postroad_relief_owned": is_postroad_relief_owned(),
		"wild_scenes": scenes, "groups": _groups.size(),
		"pending": _queue.size() + _wild_cells.size(), "rejected": rejected, "rejected_lots": rejected_lots,
		"crossings_without_bearing": crossings_without_bearing, "missing": _missing.keys(),
		"round5_catalog_missing": _round5_catalog.get("missing", PackedStringArray()), "ecology": _ecotone.status(),
		"town_precincts": _town_precinct_summary.duplicate(true),
		"town_precinct_pending": _town_precinct_pending_ids.size(),
		"town_precinct_interactables": _town_precinct_interactables.size()}
