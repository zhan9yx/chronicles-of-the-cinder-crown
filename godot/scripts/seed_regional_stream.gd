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
const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")
const ModularSpanAssembler = preload("res://scripts/seed_modular_span_assembler.gd")
const ExpansionCatalogService = preload("res://scripts/world_services/world_expansion_catalog_service.gd")
const StreetRelief = preload("res://scripts/v6_street_relief_builder.gd")
const ROAD_SHADER = preload("res://shaders/capital_cobble_relief.gdshader")
const RIVER_SHADER = preload("res://shaders/river_surface.gdshader")
signal terrain_exclusions_changed(source_id: String, records: Array)

const PILOT := "pilot_port_hydro_megacity"
const BUILDINGS := ["civic", "market", "housing", "watch", "trade", "stable", "farmhouse"]
const FULL_CATALOG_REGISTRY_PATH := "res://data/full_catalog_registry.json"
const CELL_M := 64.0
const SITE_ENTER_M := 250.0
const SITE_LEAVE_M := 310.0
const PROCEDURAL_SITE_ENTER_M := 220.0
const PROCEDURAL_SITE_LEAVE_M := 280.0
const ROAD_ENTER_M := 210.0
const ROAD_LEAVE_M := 254.0
const ROAD_CORRIDOR_BUFFER_M: float = 2.5
const MAX_JOBS := 2
const MAX_MASTERPLAN_PREP_PER_FRAME := 6
const EXCLUSION_REFRESH_USEC := 250000
const BRIDGE_MAX_SPAN_M := 120.0
const BRIDGE_PARAPET_HEIGHT_M := 0.95
const BRIDGE_PARAPET_THICKNESS_M := 0.38
const BRIDGE_DECK_THICKNESS_M := 0.46

# WP-BLD-2: Regional adaptive plinth & ground-fusion tolerances
const REGIONAL_BUILDING_MAX_SLOPE_DELTA_M: float = 2.5
const REGIONAL_BUILDING_MAX_SLOPE_DEG: float = 28.0
const REGIONAL_PLINTH_EMBED_M: float = 0.55
const REGIONAL_STAIR_RISER_M: float = 0.1875
const REGIONAL_STAIR_TREAD_M: float = 0.375
const REGIONAL_STAIR_MAX_RISERS: int = 16
const MARKET_SQUARE_ROLES: Array[String] = [
	"market_well_shell",
	"market_stall",
	"market_bench",
	"market_lamp",
	"market_notice_board",
]

# W2-07: Postroad verge & interstitial countryside vignette role sets
const VERGE_ROLES: Array[String] = [
	"verge_fence",
	"verge_ditch",
	"verge_tree",
	"verge_camp",
	"verge_shrine",
	"verge_milepost",
	"marker",
	"road_lantern",
]
const VIGNETTE_ROLES: Array[String] = [
	"vignette_anchor",
	"vignette_prop",
	"vignette_fence",
	"vignette_flora",
]
const INTERSTITIAL_VIGNETTE_ARCHETYPES: Array[String] = [
	"fenced_farm",
	"haystack_yard",
	"shepherd_hut",
	"ruined_stone_arch",
	"timber_mill",
	"stone_quarry",
	"reed_pond",
]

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
var _expansion_catalog: RefCounted = null
var _registry_entries: Dictionary = {}
var _w2_pools: Dictionary = {}
var _w2_biome_pools: Dictionary = {}
var _w2_pools_ready: bool = false
var _real_catalog_checked: bool = false
var _real_catalog_present: bool = false
var _verified_asset_cache: Dictionary = {}
var _mounted_bridge_keys: Dictionary = {}
var _vignette_plans: Dictionary = {}
var _vignette_cells: Array[Vector2i] = []
var _plinth_masonry_material: StandardMaterial3D = null
var _town_gate_material: StandardMaterial3D = null
var _market_cobble_material: StandardMaterial3D = null
var _secondary_towns_cfg: Dictionary = {}


func _exit_tree() -> void:
	clear_town_precincts()
	_cleanup_capital_masterplans()
	for key: String in _groups.keys():
		_cleanup_group(key, _groups[key] as Dictionary)
	_groups.clear()
	_cleanup_settlement_node()
	_water.clear()
	_mounted_bridge_keys.clear()
	_vignette_plans.clear()
	_vignette_cells.clear()
	_w2_pools.clear()
	_w2_biome_pools.clear()
	_registry_entries.clear()
	_verified_asset_cache.clear()
	_secondary_towns_cfg = {}
	_w2_pools_ready = false
	_expansion_catalog = null
	_river_material = null
	_river_vel_tex = null
	_river_height_tex = null
	_bridge_masonry_material = null
	_bridge_timber_material = null
	_town_lantern_material = null
	_plinth_masonry_material = null
	_town_gate_material = null
	_market_cobble_material = null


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


func _teardown_group_bridge_nodes(group: Dictionary) -> void:
	var b_nodes: Array = group.get("bridge_nodes", []) as Array
	for b_v: Variant in b_nodes:
		if b_v is Node and is_instance_valid(b_v):
			var bn: Node = b_v as Node
			var bkey: String = str(bn.get_meta("bridge_ownership_key", ""))
			if not bkey.is_empty():
				_mounted_bridge_keys.erase(bkey)
			if bool(bn.get_meta("modular_span", false)):
				ModularSpanAssembler.teardown_span(bn)
			else:
				if bn.get_parent() != null:
					bn.get_parent().remove_child(bn)
				bn.free()
	b_nodes.clear()
	group.bridges = 0


func _release_node_resources_recursive(root_node: Node) -> void:
	if root_node == null or not is_instance_valid(root_node):
		return
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur == null or not is_instance_valid(cur):
			continue
		if cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			if mmi.multimesh != null:
				mmi.multimesh.mesh = null
				mmi.multimesh.instance_count = 0
				mmi.multimesh = null
			mmi.material_override = null
		elif cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			mi.material_override = null
			mi.mesh = null
		elif cur is CollisionShape3D:
			(cur as CollisionShape3D).shape = null
		elif cur is Decal:
			(cur as Decal).texture_albedo = null
		for ch: Node in cur.get_children():
			stack.append(ch)


func _teardown_group_fence_nodes(group: Dictionary) -> void:
	var f_nodes: Array = group.get("fence_nodes", []) as Array
	for f_v: Variant in f_nodes:
		if f_v != null and is_instance_valid(f_v) and f_v is Node:
			ModularSpanAssembler.teardown_span(f_v as Node)
	f_nodes.clear()
	var holder_v: Variant = group.get("root", null)
	if holder_v != null and is_instance_valid(holder_v) and holder_v is Node3D:
		var holder: Node3D = holder_v as Node3D
		var pf: Node = holder.get_node_or_null("PerimeterFences")
		if pf != null and is_instance_valid(pf):
			for ch: Node in pf.get_children():
				if ch != null and is_instance_valid(ch):
					ModularSpanAssembler.teardown_span(ch)
			if pf.get_parent() != null:
				pf.get_parent().remove_child(pf)
			pf.free()
	group["town_perimeter_fences"] = 0


func _cleanup_group(key: String, rec: Dictionary) -> void:
	var mp_root: Node3D = rec.get("masterplan_root", null) as Node3D
	if mp_root != null and is_instance_valid(mp_root):
		MasterplanHydrator.teardown_scene(mp_root)
		rec["masterplan_root"] = null
	_teardown_group_bridge_nodes(rec)
	_teardown_group_fence_nodes(rec)
	_active_capital_masterplans.erase(key)
	_water.erase(key)
	var holder: Node3D = rec.get("root", null) as Node3D
	if holder != null and is_instance_valid(holder):
		_release_node_resources_recursive(holder)
		if holder.get_parent() != null:
			holder.get_parent().remove_child(holder)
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
	_vignette_cells.clear()
	_water.clear()
	_mounted_bridge_keys.clear()
	_bounds.clear()
	_missing.clear()
	_routes.clear()
	_site_lots.clear()
	_capital_masterplans.clear()
	_terrain_exclusions.clear()
	_exclusion_cells.clear()
	_prop_exclusion_cells.clear()
	_wild_plans.clear()
	_vignette_plans.clear()
	_surveyed_footings.clear()
	_lot_reservations.clear()
	_verified_asset_cache.clear()
	_w2_pools.clear()
	_w2_biome_pools.clear()
	_w2_pools_ready = false
	_real_catalog_checked = false
	_round5_catalog = Round5Habitat.catalog(_hydrator)
	_secondary_towns_cfg = Plan.load_secondary_towns_config()
	_ensure_w2_catalog_pools()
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
				var major_verge: bool = str(lot.get("role", "")) in ["marker", "road_lantern", "verge_camp"]
				_reserve_lot(lot.reservation_id, "fixture", lot, major_verge)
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
	var plan: Dictionary = Plan.settlement_plan(site, _sections, _seed_value, has_baked_ecology(), _round5_catalog.get("entries", {}))
	var lots: Array = plan.get("lots", []) as Array
	var town_cfg: Dictionary = plan.get("town_config", {}) as Dictionary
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
			"town_config": town_cfg,
			"point": Vector2(site.x, site.z),
			"yaw": 0.0,
			"role": "town_entrance",
		})
		if bool(plan.get("market_square_enabled", false)):
			lots.append({
				"town_market_square": true,
				"site": site,
				"town_config": town_cfg,
				"point": plan.get("market_square_center", Vector2(site.x, site.z)),
				"radius_m": float(plan.get("market_square_radius_m", 15.0)),
				"yaw": float(plan.get("market_square_yaw", 0.0)),
				"counts": plan.get("market_square_counts", {}),
				"role": "market_square_relief",
			})
		lots.append({
			"town_perimeter_fences": true,
			"site": site,
			"town_config": town_cfg,
			"point": Vector2(site.x, site.z),
			"market_square_center": plan.get("market_square_center", Vector2.INF),
			"market_square_radius_m": float(plan.get("market_square_radius_m", 0.0)),
			"yaw": 0.0,
			"role": "perimeter_fence",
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
	if not _queue.is_empty() or not _wild_cells.is_empty() or not _vignette_cells.is_empty() or _ecotone.has_pending() \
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
	if not _vignette_cells.is_empty() and Time.get_ticks_usec() - started < 1100:
		var vcell: Vector2i = _vignette_cells.pop_front()
		if not _mount_interstitial_vignette_cell(vcell, sample_ground):
			_vignette_cells.append(vcell)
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
		elif job.get("town_market_square", false):
			finished = _build_town_market_square_relief(job, group, sample_ground)
		elif job.get("town_perimeter_fences", false):
			finished = _mount_town_perimeter_fences_job(job, group, sample_ground)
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
	set_process(not _queue.is_empty() or not _wild_cells.is_empty() or not _vignette_cells.is_empty() or not _water.is_empty() \
		or _ecotone.has_pending() or _town_precinct_dirty or not _town_precinct_pending_ids.is_empty())


func _new_group(key: String, kind: String, center: Vector2, radius: float, lots: Array) -> void:
	var holder := Node3D.new()
	holder.name = key
	holder.set_meta("regional_kind", kind)
	add_child(holder)
	_groups[key] = {"root": holder, "kind": kind, "center": center, "radius": radius,
		"footprints": [], "assets": 0, "buildings": 0, "paving": 0, "bridges": 0, "rejected": 0,
		"verge_props": 0, "vignette_props": 0, "adaptive_plinths": 0, "ground_fusion_buildings": 0,
		"seam_decal_buildings": 0, "bridge_piers": 0, "vignette_archetype": "",
		"town_gates": 0, "town_market_squares": 0, "town_perimeter_fences": 0,
		"fence_nodes": [], "town_infra_summary": {},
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
		if kind in ["wilderness", "vignette"]:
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
		_vignette_plans.clear()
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
				_teardown_group_fence_nodes(rec)
				for ejob: Dictionary in rec.jobs:
					if ejob.get("town_entrance", false) or ejob.get("town_market_square", false) or ejob.get("town_perimeter_fences", false):
						var en_v: Variant = ejob.get("node", null)
						if en_v != null and is_instance_valid(en_v) and en_v is Node:
							var en: Node = en_v as Node
							_release_node_resources_recursive(en)
							if en.get_parent() != null:
								en.get_parent().remove_child(en)
							en.free()
						ejob.node = null
				rec["town_gates"] = 0
				rec["town_market_squares"] = 0
				rec["town_perimeter_fences"] = 0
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
	_vignette_cells.clear()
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
	for key: Vector2i in _vignette_plans.keys():
		if p.distance_squared_to((Vector2(key) + Vector2(0.5, 0.5)) * CELL_M) > 700.0 * 700.0:
			_vignette_plans.erase(key)
	_ecotone.update(p, tier, edit_revision)
	# Order is fixed inside each settlement. A late loading road or feature
	# cannot affect which lot wins a conflict after walking in from another side.
	var weights := {"road": 1, "river": 1, "capital": 2, "town": 2, "village": 2, "post_station": 2, "camp": 2, "wilderness": 3, "vignette": 3}
	for item: Dictionary in _queue:
		item.priority = weights.get(_groups[item.group].kind, 3)
		if item.has("route"):
			item.priority = 0 if p.distance_to(_groups[item.group].center) < 50.0 else 2
	_queue.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return a.priority > b.priority if a.priority != b.priority else a.sequence > b.sequence)
	set_process(not _queue.is_empty() or not _wild_cells.is_empty() or not _vignette_cells.is_empty() or not _water.is_empty() \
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


func _has_real_catalog_on_disk() -> bool:
	if not _real_catalog_checked:
		_real_catalog_checked = true
		_real_catalog_present = FileAccess.file_exists("res://assets/catalog/c7_town_civic_well_pavilion.glb")
	return _real_catalog_present


static func _hash_i32(x: int, z: int, salt: int) -> int:
	var h: int = (x * 73856093) ^ (z * 19349663) ^ (salt * 83492791)
	h = ((h ^ (h >> 16)) & 0x7fffffff) * 2246822519
	h = h ^ (h >> 13)
	return absi(h)


func _is_verified_catalog_asset(entry_id: String) -> bool:
	var aid: String = entry_id.strip_edges()
	if aid.is_empty():
		return false
	if _verified_asset_cache.has(aid):
		return bool(_verified_asset_cache[aid])
	var ok: bool = false
	var reg_row: Dictionary = _registry_entries.get(aid, {}) as Dictionary
	var cat: String = str(reg_row.get("category", ""))
	if cat != "weather_curtain":
		var rect: Rect2 = _asset_rect(aid)
		if rect.has_area():
			if _has_real_catalog_on_disk():
				var glb_ok: bool = FileAccess.file_exists("res://assets/catalog/%s.glb" % aid)
				var meta_ok: bool = FileAccess.file_exists("res://assets/catalog/%s.meta.json" % aid)
				if glb_ok and meta_ok:
					if _hydrator != null and _hydrator.has_method("has_formal_asset"):
						ok = bool(_hydrator.call("has_formal_asset", aid, {"allow_registry_fallback": false}))
					elif _hydrator != null and _hydrator.has_method("has_baked_asset"):
						ok = bool(_hydrator.call("has_baked_asset", aid))
					else:
						ok = true
			else:
				ok = (not reg_row.is_empty()) or (_hydrator != null and _hydrator.has_method("get_formal_asset_metadata") and not (_hydrator.call("get_formal_asset_metadata", aid) as Dictionary).is_empty())
	_verified_asset_cache[aid] = ok
	return ok


func _ensure_w2_catalog_pools() -> void:
	if _w2_pools_ready:
		return
	_w2_pools_ready = true
	_registry_entries.clear()
	_w2_pools = {
		"fence_wall": [] as Array[String],
		"milepost": [] as Array[String],
		"shrine": [] as Array[String],
		"camp": [] as Array[String],
		"reed_ditch": [] as Array[String],
		"shade_tree": [] as Array[String],
		"farm_anchor": [] as Array[String],
		"farm_prop": [] as Array[String],
		"shepherd_anchor": [] as Array[String],
		"shepherd_prop": [] as Array[String],
		"ruin_anchor": [] as Array[String],
		"ruin_prop": [] as Array[String],
		"mill_anchor": [] as Array[String],
		"mill_prop": [] as Array[String],
		"quarry_anchor": [] as Array[String],
		"quarry_prop": [] as Array[String],
		"pond_anchor": [] as Array[String],
		"pond_prop": [] as Array[String],
		"fnd_skirt": [] as Array[String],
	}

	if _expansion_catalog == null:
		_expansion_catalog = ExpansionCatalogService.new()
		if _expansion_catalog.has_method("load_all"):
			_expansion_catalog.call("load_all")

	if FileAccess.file_exists(FULL_CATALOG_REGISTRY_PATH):
		var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string(FULL_CATALOG_REGISTRY_PATH))
		if raw is Dictionary:
			for row_v: Variant in ((raw as Dictionary).get("entries", []) as Array):
				if not (row_v is Dictionary):
					continue
				var row: Dictionary = row_v as Dictionary
				var aid: String = str(row.get("id", "")).strip_edges()
				if aid.is_empty():
					continue
				_registry_entries[aid] = row

	var sorted_ids: Array[String] = []
	for k_v: Variant in _registry_entries.keys():
		sorted_ids.append(str(k_v))
	sorted_ids.sort()

	for aid: String in sorted_ids:
		var row: Dictionary = _registry_entries[aid] as Dictionary
		var cat: String = str(row.get("category", ""))
		if cat in ["weather_curtain", "garment", "weapon_tool", "dish_tableware", "relic", "creature", "pet"]:
			continue
		var b: Variant = row.get("boundsM", [])
		if not (b is Array) or (b as Array).size() < 3:
			continue
		var bx: float = float((b as Array)[0])
		var by: float = float((b as Array)[1])
		var bz: float = float((b as Array)[2])
		var max_xz: float = maxf(bx, bz)
		if max_xz <= 0.1 or max_xz > 18.0 or by <= 0.08:
			continue
		# Lazy asset verification happens in _pick_verified_pool_entry() so configure()
		# never blocks scanning thousands of .meta.json files on disk!
		var low: String = aid.to_lower()
		var pack_low: String = str(row.get("packId", "")).to_lower()
		var hay: String = low + " " + pack_low

		# Foundation edge skirts for WP-BLD-2 sloped retaining plinths
		if low.begins_with("fnd_edge_") and (
			low.contains("plinth") or low.contains("cobble") or low.contains("boulder")
			or low.contains("buttress") or low.contains("flagstone")
		):
			(_w2_pools["fnd_skirt"] as Array[String]).append(aid)
			continue

		# Postroad fences & dry-stone walls
		if cat in ["prop", "biome_wonder", "building"] and max_xz <= 6.5 and (
			low.contains("split_rail") or low.contains("drystone_wall") or low.contains("dry_stone")
			or low.contains("corral_fence") or low.contains("bamboo_fence") or low.contains("low_wall")
			or low.contains("stake_palisade") or low.contains("hedgerow")
		):
			(_w2_pools["fence_wall"] as Array[String]).append(aid)

		# Mileposts, signposts & boundary cairns
		if cat in ["prop", "biome_wonder", "narrative"] and max_xz <= 4.5 and (
			low.contains("milestone") or low.contains("signpost") or low.contains("waystone")
			or low.contains("boundary_cairn") or low.contains("prayer_cairn") or low.contains("wayfinder_cairn")
		):
			(_w2_pools["milepost"] as Array[String]).append(aid)

		# Wayside shrines & steles
		if cat in ["prop", "biome_wonder", "narrative", "building"] and max_xz <= 5.5 and (
			low.contains("shrine") or low.contains("wayshrine") or low.contains("stele")
			or low.contains("wishing_stone")
		):
			(_w2_pools["shrine"] as Array[String]).append(aid)

		# Caravan camps, tents, carts, horse troughs, hearths
		if cat in ["prop", "building", "narrative", "vehicle"] and max_xz <= 8.5 and (
			low.contains("campfire_laager") or low.contains("windbreak_hearth") or low.contains("unattended_hearth")
			or low.contains("horse_trough") or low.contains("peddler_awning") or low.contains("two_wheel_cart")
			or low.contains("handcart") or low.contains("merchant_wagon") or low.contains("canvas_tent")
			or low.contains("felt_tent") or low.contains("campfire_log_ring") or low.contains("campfire_trivet")
			or low.contains("hitching_rail")
		):
			(_w2_pools["camp"] as Array[String]).append(aid)

		# Ditch reeds, ferns, clover, shrubs, grass tufts (low profile <= 3.0m)
		if cat in ["flora", "biome_wonder"] and by <= 3.2 and max_xz <= 4.5 and (
			low.contains("reed") or low.contains("cattail") or low.contains("fern")
			or low.contains("clover") or low.contains("wildflower") or low.contains("heather")
			or low.contains("shrub") or low.contains("bramble") or low.contains("tussock")
			or low.contains("thicket")
		):
			(_w2_pools["reed_ditch"] as Array[String]).append(aid)

		# Roadside shade trees (tall flora >= 3.5m)
		if cat == "flora" and by >= 3.5 and max_xz <= 12.0 and (
			low.contains("oak") or low.contains("birch") or low.contains("pine")
			or low.contains("willow") or low.contains("larch") or low.contains("poplar")
			or low.contains("cherry") or low.contains("spruce") or low.contains("cypress")
		):
			(_w2_pools["shade_tree"] as Array[String]).append(aid)

		# Vignette 1 & 2: Fenced farms & haystacks
		if cat in ["building", "prop"] and (
			low.contains("farmhouse") or low.contains("granary") or low.contains("farmstead")
			or low.contains("windmill")
		) and max_xz <= 14.0:
			(_w2_pools["farm_anchor"] as Array[String]).append(aid)
		if cat in ["prop", "flora"] and max_xz <= 5.5 and (
			low.contains("haystack") or low.contains("wheat_plot") or low.contains("scarecrow")
			or low.contains("pump_well") or low.contains("firewood_stack") or low.contains("handcart")
		):
			(_w2_pools["farm_prop"] as Array[String]).append(aid)

		# Vignette 3: Shepherd huts & sheepfolds
		if cat in ["building", "prop"] and max_xz <= 12.0 and (
			low.contains("refuge_hut") or low.contains("yurt") or low.contains("shipwood_cot")
			or low.contains("timber_cabin") or low.contains("hunter_lean_to") or low.contains("housing_cottage")
		):
			(_w2_pools["shepherd_anchor"] as Array[String]).append(aid)
		if cat in ["prop", "fauna"] and max_xz <= 5.0 and (
			low.contains("shepherd_cairn") or low.contains("bighorn_sheep") or low.contains("corral_fence")
			or low.contains("hitching_rail") or low.contains("firewood_stack")
		):
			(_w2_pools["shepherd_prop"] as Array[String]).append(aid)

		# Vignette 4: Ruined stone arches & weathered walls
		if cat in ["building", "biome_wonder", "prop"] and max_xz <= 13.0 and (
			low.contains("turret_ruin") or low.contains("furnace_ruin") or low.contains("natural_arch")
			or low.contains("arch_glade") or low.contains("coral_arch") or low.contains("broken_pillar")
			or low.contains("broken_ancient_parapet") or low.contains("ruined_tower")
		):
			(_w2_pools["ruin_anchor"] as Array[String]).append(aid)
		if cat in ["prop", "biome_wonder"] and max_xz <= 6.0 and (
			low.contains("relief_wall") or low.contains("sacred_altar") or low.contains("aqueduct_pier")
			or low.contains("checker_pavement") or low.contains("waystone") or low.contains("cairn")
		):
			(_w2_pools["ruin_prop"] as Array[String]).append(aid)

		# Vignette 5: Timber mills & sawmills
		if cat in ["building", "prop"] and max_xz <= 14.0 and (
			low.contains("sawmill") or low.contains("watermill") or low.contains("stone_mill")
			or low.contains("water_windmill")
		):
			(_w2_pools["mill_anchor"] as Array[String]).append(aid)
		if cat in ["prop", "biome_wonder"] and max_xz <= 6.0 and (
			low.contains("firewood_stack") or low.contains("fallen_birch_log") or low.contains("grinding_deck")
			or low.contains("two_wheel_cart") or low.contains("handcart")
		):
			(_w2_pools["mill_prop"] as Array[String]).append(aid)

		# Vignette 6: Stone quarries & mineral outcrops
		if cat in ["biome_wonder", "prop"] and max_xz <= 10.0 and (
			low.contains("shale_outcrop") or low.contains("hematite_vein") or low.contains("basalt_hex")
			or low.contains("boulder_pile") or low.contains("minecart_track")
		):
			(_w2_pools["quarry_anchor"] as Array[String]).append(aid)
		if cat in ["prop", "biome_wonder", "vehicle"] and max_xz <= 6.0 and (
			low.contains("boundary_cairn") or low.contains("orecart") or low.contains("anvil_marker")
			or low.contains("stone_hand_brazier") or low.contains("firewood_stack")
		):
			(_w2_pools["quarry_prop"] as Array[String]).append(aid)

		# Vignette 7: Shallow reed ponds
		if cat in ["biome_wonder", "prop"] and max_xz <= 9.0 and (
			low.contains("water_pond") or low.contains("still_pool") or low.contains("lotus_basin")
			or low.contains("bamboo_water_basin")
		):
			(_w2_pools["pond_anchor"] as Array[String]).append(aid)
		if cat in ["flora", "biome_wonder"] and max_xz <= 9.0 and (
			low.contains("weeping_willow") or low.contains("cattail") or low.contains("seareed")
			or low.contains("lotus_leaf") or low.contains("fern")
		):
			(_w2_pools["pond_prop"] as Array[String]).append(aid)

	# Supplement shade_tree & reed_ditch with WorldExpansionCatalogService sub-biome flora
	if _expansion_catalog != null and _expansion_catalog.has_method("get_flora_for_sub_biome"):
		for sb_id: String in ["birch_sunlit_grove", "ancient_dense_pinewood", "mistfen_willow_mire",
				"highland_windswept_larch", "alpine_frost_ridge", "dawncrest_alluvial_farmland",
				"steppe_windgrass_plateau", "amber_canyon_badlands", "coastal_saltmarsh_harbor"]:
			var f_res: Dictionary = _expansion_catalog.call("get_flora_for_sub_biome", sb_id, 40.0, 0.5, _seed_value) as Dictionary
			for sp_v: Variant in (f_res.get("species", []) as Array):
				if not (sp_v is Dictionary):
					continue
				var sp: Dictionary = sp_v as Dictionary
				var sp_id: String = str(sp.get("id", ""))
				if sp_id.is_empty():
					continue
				var layer: String = str(sp.get("layer", ""))
				var row: Dictionary = _registry_entries.get(sp_id, {}) as Dictionary
				var bh: float = float((row.get("boundsM", [0, 0, 0]) as Array)[1]) if (row.get("boundsM", null) is Array and (row["boundsM"] as Array).size() >= 3) else 0.0
				if layer == "canopy" and bh >= 3.5 and sp_id not in (_w2_pools["shade_tree"] as Array[String]):
					(_w2_pools["shade_tree"] as Array[String]).append(sp_id)
				elif layer in ["understory", "groundcover"] and bh > 0.08 and bh <= 3.0 and sp_id not in (_w2_pools["reed_ditch"] as Array[String]):
					(_w2_pools["reed_ditch"] as Array[String]).append(sp_id)


func _biome_tokens_for(biome_id: String) -> Array[String]:
	match biome_id:
		"whispering_forest":
			return ["birch", "oak", "elf", "forester", "moss", "fern", "wood", "willow", "clover"]
		"marsh_fen":
			return ["mistfen", "willow", "reed", "cattail", "bamboo", "moss", "lotus", "slate"]
		"terracotta_canyon":
			return ["dsv", "redrock", "earth", "dwarf", "hematite", "oasis", "poplar", "rammed_earth"]
		"basalt_gorge":
			return ["basalt", "dwarf", "granite", "iron", "brazier", "cairn", "orecart"]
		"alpine_snowpeak":
			return ["alp", "snow", "rime", "larch", "spruce", "pine", "granite", "cairn", "heather", "felt"]
		"highland_steppe":
			return ["steppe", "corral", "yurt", "windward", "larch", "heather", "split_rail", "tussock"]
		"coastal_bay":
			return ["cst", "seareed", "harbor", "salt", "coral", "shell", "shipwood", "pine"]
		_:
			return ["frm", "wheat", "haystack", "drystone", "split_rail", "oak", "birch", "clover", "meadow", "rdw"]


func _pick_verified_pool_entry(pool_key: String, biome_id: String, seed_val: int) -> String:
	_ensure_w2_catalog_pools()
	var pool: Array = _w2_pools.get(pool_key, []) as Array
	if pool.is_empty():
		return ""
	var bkey: String = "%s|%s" % [pool_key, biome_id]
	var preferred: Array
	if _w2_biome_pools.has(bkey):
		preferred = _w2_biome_pools[bkey] as Array
	else:
		preferred = []
		var tokens: Array[String] = _biome_tokens_for(biome_id)
		for aid_v: Variant in pool:
			var aid: String = str(aid_v)
			var low: String = aid.to_lower()
			for tok: String in tokens:
				if low.contains(tok):
					preferred.append(aid)
					break
		_w2_biome_pools[bkey] = preferred
	for src: Array in [preferred, pool]:
		if src.is_empty():
			continue
		var start_idx: int = posmod(seed_val, src.size())
		for off: int in range(src.size()):
			var cand: String = str(src[(start_idx + off) % src.size()])
			if _is_verified_catalog_asset(cand):
				return cand
	return ""


func _roadside_lots(section: Dictionary) -> Array[Dictionary]:
	_ensure_w2_catalog_pools()
	var mid: Vector2 = (section.a + section.b) * 0.5
	if _near_site(mid, -34.0) or _point_in_capital_masterplan(mid):
		return []
	var edge: Vector2 = (section.side_a + section.side_b) * 0.5
	var half_road_w: float = edge.length()
	if half_road_w < 0.5:
		return []
	var side_n: Vector2 = edge.normalized()
	var tangent: Vector2 = section.a.direction_to(section.b)
	var sec_len: float = section.a.distance_to(section.b)
	var authored: Dictionary = _round5_catalog.get("entries", {})
	var belt_info: Dictionary = Plan.resolve_biome_belt(mid, _atlas)
	var biome_id: String = str(belt_info.get("biome_id", "wildflower_meadow"))
	var sec_h: int = _hash_i32(floori(mid.x), floori(mid.y), _seed_value + str(section.get("route", "")).hash())
	var side_sgn: float = 1.0 if ((sec_h & 1) == 0) else -1.0
	var out: Array[Dictionary] = []

	# Helper closure to place a verge item strictly outside ROAD_CORRIDOR_BUFFER_M (2.5m)
	var try_add_verge := func(entry_id: String, role_name: String, along_off: float, sgn: float,
			extra_lat: float, yaw_val: float, suffix: String) -> bool:
		if not _is_verified_catalog_asset(entry_id):
			return false
		var item_r: float = _half_bounds(entry_id).length()
		var lat_m: float = StreetRelief.compute_postroad_verge_offset_m(half_road_w * 2.0, item_r, extra_lat)
		var pt: Vector2 = mid + tangent * along_off + side_n * (sgn * lat_m)
		if _point_in_capital_masterplan(pt) or _near_road(pt, ROAD_CORRIDOR_BUFFER_M + item_r * 0.5):
			return false
		for prev: Dictionary in out:
			var prev_r: float = _half_bounds(str(prev.get("entry", ""))).length()
			if pt.distance_to(prev.point as Vector2) < item_r + prev_r + 0.65:
				return false
		out.append({
			"entry": entry_id,
			"point": pt,
			"role": role_name,
			"yaw": yaw_val,
			"reservation_id": "%s/%s" % [section.id, suffix],
		})
		return true

	# 1. Classic marker + warm roadside guide lantern on marker sections (strictly >= ROAD_CORRIDOR_BUFFER_M!)
	if bool(section.get("marker", false)):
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
		if not _is_verified_catalog_asset(marker):
			marker = _pick_verified_pool_entry("milepost", biome_id, sec_h)
		if not marker.is_empty():
			try_add_verge.call(marker, "marker", 0.0, 1.0, 0.35, -tangent.angle(), "marker")
		if _is_verified_catalog_asset("c10_rdw_night_guide_stone_lantern"):
			try_add_verge.call("c10_rdw_night_guide_stone_lantern", "road_lantern", 2.85, 1.0, 0.30, -edge.angle() - PI * 0.5, "road_lantern")

	# 2. Continuous W2-07 Verge Rhythm across EVERY open postroad section outside town cores
	if not _near_site(mid, 14.0):
		var along_span: float = clampf(sec_len * 0.28, 4.5, 9.5)
		# 2a. Ditch reeds / ferns / wildflower verge border along road shoulder
		var ditch_entry: String = _pick_verified_pool_entry("reed_ditch", biome_id, sec_h + 17)
		if not ditch_entry.is_empty():
			try_add_verge.call(ditch_entry, "verge_ditch", -along_span, -side_sgn, 0.35,
				-tangent.angle() + float(sec_h % 7) * 0.45, "verge_ditch")

		# 2b. Intermittent split-rail fences / low dry-stone field walls (continuous near settlements & farmland)
		var near_settled: bool = _near_site(mid, 260.0)
		if near_settled or (posmod(sec_h, 3) != 0):
			var fence_entry: String = _pick_verified_pool_entry("fence_wall", biome_id, sec_h + 31)
			if not fence_entry.is_empty():
				try_add_verge.call(fence_entry, "verge_fence", along_span * 0.45, side_sgn, 0.55,
					-tangent.angle(), "verge_fence")

		# 2c. Roadside shade trees, wayshrines, mileposts, or caravan camp pull-offs away from town cores
		var beat: int = posmod(sec_h >> 2, 4)
		if beat == 0 and not _near_site(mid, 140.0):
			# Caravan rest camp pull-off (hearth/cart/trough pushed safely off shoulder)
			var camp_entry: String = _pick_verified_pool_entry("camp", biome_id, sec_h + 53)
			if not camp_entry.is_empty():
				try_add_verge.call(camp_entry, "verge_camp", -along_span * 0.35, -side_sgn, 2.2,
					-tangent.angle() + PI * 0.5, "verge_camp")
		elif beat == 1 and not _near_site(mid, 120.0):
			var tree_entry: String = _pick_verified_pool_entry("shade_tree", biome_id, sec_h + 71)
			if not tree_entry.is_empty():
				try_add_verge.call(tree_entry, "verge_tree", along_span * 0.85, -side_sgn, 1.35,
					float(sec_h % 13) * 0.48, "verge_tree")
		elif beat == 2 and not bool(section.get("marker", false)):
			var shrine_pool: String = "shrine" if (posmod(sec_h >> 4, 2) == 0) else "milepost"
			var way_entry: String = _pick_verified_pool_entry(shrine_pool, biome_id, sec_h + 89)
			if not way_entry.is_empty():
				try_add_verge.call(way_entry, "verge_shrine" if shrine_pool == "shrine" else "verge_milepost",
					-along_span * 0.15, side_sgn, 0.65, -tangent.angle() + PI * 0.5, "verge_way")

	return out


func _near_road(point: Vector2, margin: float) -> bool:
	var cell := _grid(point)
	for z in range(cell.y - 1, cell.y + 2):
		for x in range(cell.x - 1, cell.x + 2):
			for section: Dictionary in _routes.get(Vector2i(x, z), []):
				if not section.river and Plan.hits_footprint(point, margin, section.footprint):
					return true
	return false


## Deterministic 2x2 supercell (~128m cadence) selector for W2-07 interstitial
## countryside micro-vignettes, strictly disjoint from legacy Plan.is_cluster_cell().
static func is_interstitial_vignette_cell(cell: Vector2i, seed_value: int) -> bool:
	if Plan.is_cluster_cell(cell, seed_value):
		return false
	var sup := Vector2i(floori(float(cell.x) / 2.0), floori(float(cell.y) / 2.0))
	var bits: int = _hash_i32(sup.x, sup.y, seed_value ^ 0x51a7c3)
	var chosen := sup * 2 + Vector2i(bits & 1, (bits >> 1) & 1)
	if cell != chosen:
		return false
	# Keep ~75% of 2x2 supercells active for rich ~128-150m countryside cadence
	return ((bits >> 2) & 3) != 0


func _select_vignette_archetype(cell: Vector2i, biome_id: String) -> String:
	var h: int = _hash_i32(cell.x, cell.y, _seed_value ^ 0x2f9b11)
	var prefs: Array[String]
	match biome_id:
		"wildflower_meadow":
			prefs = ["fenced_farm", "haystack_yard", "shepherd_hut", "timber_mill", "reed_pond"]
		"whispering_forest":
			prefs = ["timber_mill", "ruined_stone_arch", "shepherd_hut", "reed_pond", "haystack_yard"]
		"marsh_fen":
			prefs = ["reed_pond", "ruined_stone_arch", "shepherd_hut", "timber_mill"]
		"terracotta_canyon", "basalt_gorge":
			prefs = ["stone_quarry", "ruined_stone_arch", "shepherd_hut"]
		"highland_steppe":
			prefs = ["shepherd_hut", "haystack_yard", "stone_quarry", "ruined_stone_arch"]
		"alpine_snowpeak":
			prefs = ["shepherd_hut", "stone_quarry", "ruined_stone_arch"]
		"coastal_bay":
			prefs = ["reed_pond", "timber_mill", "ruined_stone_arch", "shepherd_hut"]
		_:
			prefs = INTERSTITIAL_VIGNETTE_ARCHETYPES
	return prefs[posmod(h, prefs.size())]


func _build_interstitial_vignette_lots(cell: Vector2i, biome_id: String) -> Dictionary:
	_ensure_w2_catalog_pools()
	var center := (Vector2(cell) + Vector2(0.5, 0.5)) * CELL_M
	var archetype: String = _select_vignette_archetype(cell, biome_id)
	var h: int = _hash_i32(cell.x, cell.y, _seed_value ^ 0x7731a5)
	var base_yaw: float = float(posmod(h, 360)) * PI / 180.0
	var lots: Array[Dictionary] = []

	var anchor_pool: String = "farm_anchor"
	var prop_pool: String = "farm_prop"
	var add_fence: bool = false
	var anchor_needs_plinth: bool = false
	match archetype:
		"fenced_farm":
			anchor_pool = "farm_anchor"
			prop_pool = "farm_prop"
			add_fence = true
			anchor_needs_plinth = true
		"haystack_yard":
			anchor_pool = "farm_prop"
			prop_pool = "farm_prop"
			add_fence = true
		"shepherd_hut":
			anchor_pool = "shepherd_anchor"
			prop_pool = "shepherd_prop"
			add_fence = true
			anchor_needs_plinth = true
		"ruined_stone_arch":
			anchor_pool = "ruin_anchor"
			prop_pool = "ruin_prop"
			anchor_needs_plinth = true
		"timber_mill":
			anchor_pool = "mill_anchor"
			prop_pool = "mill_prop"
			anchor_needs_plinth = true
		"stone_quarry":
			anchor_pool = "quarry_anchor"
			prop_pool = "quarry_prop"
		"reed_pond":
			anchor_pool = "pond_anchor"
			prop_pool = "pond_prop"

	var anchor_id: String = _pick_verified_pool_entry(anchor_pool, biome_id, h + 3)
	if anchor_id.is_empty():
		anchor_id = _pick_verified_pool_entry("ruin_anchor", biome_id, h + 5)
	var anchor_r: float = _half_bounds(anchor_id).length() if not anchor_id.is_empty() else 2.5
	if not anchor_id.is_empty():
		lots.append({
			"entry": anchor_id,
			"point": center,
			"yaw": base_yaw,
			"role": "vignette_anchor",
			"vignette_archetype": archetype,
			"needs_adaptive_plinth": anchor_needs_plinth,
			"needs_ground_fusion": anchor_needs_plinth,
			"reservation_id": "vig_%d_%d/anchor" % [cell.x, cell.y],
		})

	# Place 2-3 companion props around anchor with guaranteed non-overlapping radial offsets
	var companion_count: int = 3 if archetype in ["fenced_farm", "haystack_yard", "shepherd_hut", "reed_pond"] else 2
	for ci: int in range(companion_count):
		var pid: String = _pick_verified_pool_entry(prop_pool, biome_id, h + 19 + ci * 13)
		if pid.is_empty():
			continue
		var pr: float = _half_bounds(pid).length()
		var ang: float = base_yaw + float(ci) * (TAU / float(companion_count)) + 0.55
		var dist_m: float = maxf(anchor_r + pr + 1.35, 3.8 + float(ci) * 0.9)
		var pt: Vector2 = center + Vector2(cos(ang), sin(ang)) * dist_m
		if _near_road(pt, ROAD_CORRIDOR_BUFFER_M + pr + 2.0):
			continue
		var overlaps_prev: bool = false
		for prev: Dictionary in lots:
			var prev_r: float = _half_bounds(str(prev.get("entry", ""))).length()
			if pt.distance_to(prev.point as Vector2) < pr + prev_r + 0.6:
				overlaps_prev = true
				break
		if overlaps_prev:
			continue
		lots.append({
			"entry": pid,
			"point": pt,
			"yaw": ang + PI * 0.5,
			"role": "vignette_flora" if archetype == "reed_pond" else "vignette_prop",
			"vignette_archetype": archetype,
			"reservation_id": "vig_%d_%d/prop_%d" % [cell.x, cell.y, ci],
		})

	# Perimeter fence / dry-stone wall segment for fenced farms, haystacks & shepherd folds
	if add_fence:
		var fid: String = _pick_verified_pool_entry("fence_wall", biome_id, h + 61)
		if not fid.is_empty():
			var fr: float = _half_bounds(fid).length()
			var fang: float = base_yaw + PI * 0.25
			var fpt: Vector2 = center + Vector2(cos(fang), sin(fang)) * (anchor_r + fr + 2.4)
			var f_clear: bool = not _near_road(fpt, ROAD_CORRIDOR_BUFFER_M + fr + 2.0)
			if f_clear:
				for prev: Dictionary in lots:
					if fpt.distance_to(prev.point as Vector2) < fr + _half_bounds(str(prev.get("entry", ""))).length() + 0.5:
						f_clear = false
						break
			if f_clear:
				lots.append({
					"entry": fid,
					"point": fpt,
					"yaw": base_yaw,
					"role": "vignette_fence",
					"vignette_archetype": archetype,
					"reservation_id": "vig_%d_%d/fence" % [cell.x, cell.y],
				})

	return {"archetype": archetype, "lots": lots}


func _vignette_center_is_clear(center: Vector2) -> bool:
	return _outside.call(center) and not _near_site(center, 36.0) and not _near_road(center, 22.0) \
		and not _near_procedural_settlement(center, 36.0) and not _point_in_capital_masterplan(center) \
		and Plan.is_clear(center, 18.0, _clearings, [])


func _vignette_plan(cell: Vector2i, sample_ground: Callable = Callable()) -> Dictionary:
	if not is_interstitial_vignette_cell(cell, _seed_value):
		return {}
	if _vignette_plans.has(cell):
		return _vignette_plans[cell] as Dictionary
	var center := (Vector2(cell) + Vector2(0.5, 0.5)) * CELL_M
	var plan := {"archetype": "", "lots": [], "reserves": []}
	if not _vignette_center_is_clear(center):
		_vignette_plans[cell] = plan
		return plan
	var ground_query := sample_ground if sample_ground.is_valid() else _ground
	var sample: Dictionary = ground_query.call(center.x, center.y)
	if sample.get("pending", false):
		return {"pending": true}
	_vignette_plans[cell] = plan
	if not Plan.dry_site(sample, 26.0, 0.12):
		return plan
	var belt_info: Dictionary = Plan.resolve_biome_belt(center, _atlas, str(sample.get("biome_id", "")))
	var biome_id: String = str(sample.get("biome_id", belt_info.get("biome_id", "wildflower_meadow")))
	var built: Dictionary = _build_interstitial_vignette_lots(cell, biome_id)
	plan["archetype"] = str(built.get("archetype", ""))
	plan["lots"] = built.get("lots", [])
	for i: int in range((plan["lots"] as Array).size()):
		var lot: Dictionary = (plan["lots"] as Array)[i] as Dictionary
		var rect := _asset_rect(str(lot.entry))
		if rect.has_area():
			(plan["reserves"] as Array).append(Plan.footprint("vig_%d_%d/%d" % [cell.x, cell.y, i], "landmark",
				Plan.rotated_rect(rect, lot.point as Vector2, float(lot.yaw))))
	return plan


func _mount_interstitial_vignette_cell(cell: Vector2i, sample_ground: Callable) -> bool:
	var plan := _vignette_plan(cell, sample_ground)
	if plan.get("pending", false):
		return false
	var lots: Array = plan.get("lots", []) as Array
	if not lots.is_empty():
		var center := (Vector2(cell) + Vector2(0.5, 0.5)) * CELL_M
		var key := "vig_%d_%d" % [cell.x, cell.y]
		if not _groups.has(key):
			_new_group(key, "vignette", center, 178.0, lots)
			(_groups[key] as Dictionary)["vignette_archetype"] = str(plan.get("archetype", ""))
	return true


func _queue_wild_cell(cell: Vector2i) -> void:
	var center := (Vector2(cell) + Vector2(0.5, 0.5)) * CELL_M
	if Plan.is_cluster_cell(cell, _seed_value) and not _groups.has("land_%d_%d" % [cell.x, cell.y]):
		if _focus.distance_squared_to(center) <= 128.0 * 128.0 and _wild_center_is_clear(center):
			_wild_cells.append(cell)
	elif is_interstitial_vignette_cell(cell, _seed_value) and not _groups.has("vig_%d_%d" % [cell.x, cell.y]):
		if _focus.distance_squared_to(center) <= 148.0 * 148.0 and _vignette_center_is_clear(center):
			_vignette_cells.append(cell)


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


func _add_exclusion(record: Dictionary, reserve_for_props: bool, emit_to_terrain: bool = true) -> void:
	if emit_to_terrain:
		_terrain_exclusions.append(record)
	_index_exclusion(_exclusion_cells, record)
	if reserve_for_props:
		_index_exclusion(_prop_exclusion_cells, record)


func _reserve_lot(id: String, kind: String, lot: Dictionary, emit_to_terrain: bool = true) -> void:
	var bounds := _asset_rect(lot.entry)
	if bounds.has_area():
		var record := Plan.footprint(id, kind, Plan.rotated_rect(bounds, lot.point, lot.yaw))
		lot.reservation_id = id
		_lot_reservations[id] = record
		_add_exclusion(record, true, emit_to_terrain)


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
			var vig := _vignette_plan(cell, sample_ground)
			if vig.get("pending", false):
				return -1
			if not Plan.is_clear(point, margin, vig.get("reserves", []), []):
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
			var vig_plan: Dictionary = {}
			if _vignette_plans.has(key):
				vig_plan = _vignette_plans[key] as Dictionary
			elif _ground_streamed.is_valid() and sample_ground == _ground_streamed:
				vig_plan = _vignette_plan(key, sample_ground)
				if vig_plan.get("pending", false):
					return {"pending": true, "records": []}
			var records: Array = _prop_exclusion_cells.get(key, [])
			for record: Dictionary in records + wild_plan.get("reserves", []) + vig_plan.get("reserves", []):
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
	var grounded_struct: bool = building or bool(job.get("needs_adaptive_plinth", false))
	var verge_item: bool = job.role in VERGE_ROLES
	var road_clear: float = (ROAD_CORRIDOR_BUFFER_M - 0.05) if verge_item else 0.22
	var sampled_biome: String = ""
	var front_y: float = NAN
	var max_slope_deg: float = float(job.get("max_slope", REGIONAL_BUILDING_MAX_SLOPE_DEG if grounded_struct else 36.0))
	for x: float in [0.0, 0.5, 1.0]:
		for z: float in [0.0, 0.5, 1.0]:
			var probe: Vector2 = p + (rect.position + Vector2(x, z) * rect.size).rotated(-job.yaw)
			box = box.expand(probe)
			if not _outside.call(probe) or _near_road(probe, road_clear):
				return NAN
			var g: Dictionary = sample_ground.call(probe.x, probe.y)
			if g.get("pending", false):
				return -INF
			if crossing:
				crossing_probes.append(g)
			elif not Plan.dry_site(g, max_slope_deg, 0.35 if grounded_struct else 0.06):
				return NAN
			else:
				var hy: float = float(g.height_m)
				heights.append(hy)
				if sampled_biome.is_empty():
					sampled_biome = str(g.get("biome_id", ""))
				if is_equal_approx(x, 0.5) and is_equal_approx(z, 1.0):
					front_y = hy
	var footing: float
	if crossing:
		footing = Plan.crossing_bearing(crossing_probes)
		if not is_finite(footing):
			return NAN
	else:
		heights.sort()
		var delta_m: float = heights[8] - heights[0]
		var max_delta_m: float = REGIONAL_BUILDING_MAX_SLOPE_DELTA_M if grounded_struct else clampf(radius * 0.45, 0.25, 1.65)
		if delta_m > max_delta_m:
			return NAN
		if grounded_struct:
			if not is_finite(front_y):
				front_y = heights[4]
			# WP-BLD-2: Zero buried doorways (floor_y >= front_y) & zero floating corners (plinth drops to heights[0] - 0.55m)
			if delta_m <= 0.25:
				footing = maxf(heights[4], front_y + 0.02)
			else:
				footing = maxf(front_y + 0.06, heights[8] - 0.14)
			job["_plinth_terrain_min_y"] = heights[0]
			job["_plinth_terrain_max_y"] = heights[8]
			job["_plinth_front_y"] = front_y
			job["_plinth_slope_delta_m"] = delta_m
			job["_plinth_biome_id"] = sampled_biome if not sampled_biome.is_empty() else str(Plan.resolve_biome_belt(p, _atlas).get("biome_id", "wildflower_meadow"))
		else:
			footing = heights[4]
		if job.has("round6_slot"):
			# A candidate must seat on all nine probes, including on revalidation.
			job.support_gap_m = delta_m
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
	var max_footprint_m := 4.5 if job.role in ["garden", "marker", "verge_fence", "verge_shrine", "verge_milepost", "verge_ditch", "verge_camp", "vignette_prop", "vignette_fence", "market_stall", "market_bench", "market_lamp", "market_notice_board"] or frontage else 1.45
	if id.is_empty() or _surveyed_footings.has(id) or rect.size.length() > max_footprint_m \
			or (not frontage and job.role not in ["lamp", "farm", "garden", "marker", "road_lantern", "verge_fence", "verge_ditch", "verge_shrine", "verge_milepost", "verge_camp", "vignette_prop", "vignette_fence", "vignette_flora", "market_stall", "market_bench", "market_lamp", "market_notice_board"]):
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


## WP-BLD-2: Biome-matched linear ground albedo for voxel_atlas.gdshader ground_fusion_*.
static func biome_ground_fusion_albedo(biome_id: String) -> Color:
	match biome_id:
		"alpine_snowpeak":
			return Color(0.76, 0.80, 0.86, 1.0)
		"terracotta_canyon":
			return Color(0.58, 0.42, 0.30, 1.0)
		"basalt_gorge":
			return Color(0.28, 0.27, 0.29, 1.0)
		"highland_steppe":
			return Color(0.50, 0.46, 0.28, 1.0)
		"coastal_bay":
			return Color(0.56, 0.50, 0.38, 1.0)
		"marsh_fen":
			return Color(0.24, 0.31, 0.21, 1.0)
		"whispering_forest":
			return Color(0.26, 0.34, 0.19, 1.0)
		_:
			return Color(0.30, 0.39, 0.21, 1.0)


static func _plinth_stone_palette(biome_id: String) -> Dictionary:
	match biome_id:
		"terracotta_canyon":
			return {"foot": Color("6b4c3d"), "wall": Color("9b6c52"), "cap": Color("b5876b"), "step": Color("a67b60")}
		"basalt_gorge":
			return {"foot": Color("3b3d42"), "wall": Color("52555c"), "cap": Color("6b6f78"), "step": Color("5e626a")}
		"alpine_snowpeak":
			return {"foot": Color("555c66"), "wall": Color("747c87"), "cap": Color("9aa3ad"), "step": Color("828a94")}
		"whispering_forest":
			return {"foot": Color("555c4e"), "wall": Color("787d6f"), "cap": Color("979c8c"), "step": Color("848a7a")}
		"marsh_fen":
			return {"foot": Color("475146"), "wall": Color("646d61"), "cap": Color("81897c"), "step": Color("70796d")}
		_:
			return {"foot": Color("686359"), "wall": Color("8f897b"), "cap": Color("b2ab9b"), "step": Color("9e9788")}


static func _append_plinth_box_local(st: SurfaceTool, bmin: Vector3, bmax: Vector3, col_side: Color, col_top: Color) -> void:
	if bmax.x <= bmin.x + 1e-4 or bmax.y <= bmin.y + 1e-4 or bmax.z <= bmin.z + 1e-4:
		return
	var x0: float = bmin.x
	var y0: float = bmin.y
	var z0: float = bmin.z
	var x1: float = bmax.x
	var y1: float = bmax.y
	var z1: float = bmax.z
	var emit_q := func(a: Vector3, b: Vector3, c: Vector3, d: Vector3, n: Vector3, col: Color) -> void:
		st.set_normal(n)
		st.set_color(col)
		st.set_uv(Vector2(0.0, 0.0))
		st.add_vertex(a)
		st.set_normal(n)
		st.set_color(col)
		st.set_uv(Vector2(1.0, 0.0))
		st.add_vertex(b)
		st.set_normal(n)
		st.set_color(col)
		st.set_uv(Vector2(1.0, 1.0))
		st.add_vertex(c)
		st.set_normal(n)
		st.set_color(col)
		st.set_uv(Vector2(0.0, 0.0))
		st.add_vertex(a)
		st.set_normal(n)
		st.set_color(col)
		st.set_uv(Vector2(1.0, 1.0))
		st.add_vertex(c)
		st.set_normal(n)
		st.set_color(col)
		st.set_uv(Vector2(0.0, 1.0))
		st.add_vertex(d)
	# Godot CW outward faces
	emit_q.call(Vector3(x0, y1, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(x0, y1, z1), Vector3.UP, col_top)
	emit_q.call(Vector3(x0, y1, z1), Vector3(x1, y1, z1), Vector3(x1, y0, z1), Vector3(x0, y0, z1), Vector3.BACK, col_side)
	emit_q.call(Vector3(x1, y1, z0), Vector3(x0, y1, z0), Vector3(x0, y0, z0), Vector3(x1, y0, z0), Vector3.FORWARD, col_side.darkened(0.07))
	emit_q.call(Vector3(x1, y1, z1), Vector3(x1, y1, z0), Vector3(x1, y0, z0), Vector3(x1, y0, z1), Vector3.RIGHT, col_side.darkened(0.04))
	emit_q.call(Vector3(x0, y1, z0), Vector3(x0, y1, z1), Vector3(x0, y0, z1), Vector3(x0, y0, z0), Vector3.LEFT, col_side.darkened(0.10))


## WP-BLD-2: Builds a stepped coursed-ashlar regional retaining plinth skirt +
## automatic doorway porch stairs (0.1875m riser x 0.375m tread, <= 16 risers)
## with Jolt collision & GroundContacts.RECEIVER_LAYER so regional/wilderness
## buildings tolerate slopes up to 2.5m with 0 floating corners and 0 buried doors.
static func build_regional_plinth(
	footprint_rect: Rect2,
	floor_y: float,
	terrain_min_y: float,
	front_y: float,
	biome_id: String,
	options: Dictionary = {}
) -> Dictionary:
	if not footprint_rect.has_area():
		return {"ok": false, "node": null, "plinth_height_m": 0.0, "stair_riser_count": 0, "has_stairs": false}
	var embed_m: float = maxf(float(options.get("embed_m", REGIONAL_PLINTH_EMBED_M)), 0.50)
	var bottom_y: float = minf(terrain_min_y - embed_m, floor_y - 0.50)
	var top_y: float = floor_y + 0.05
	var plinth_h: float = maxf(top_y - bottom_y, 0.35)
	var pal: Dictionary = _plinth_stone_palette(biome_id)
	var col_foot: Color = pal["foot"] as Color
	var col_wall: Color = pal["wall"] as Color
	var col_cap: Color = pal["cap"] as Color
	var col_step: Color = pal["step"] as Color

	var min_x: float = footprint_rect.position.x
	var max_x: float = footprint_rect.end.x
	var min_z: float = footprint_rect.position.y
	var max_z: float = footprint_rect.end.y
	var cx: float = (min_x + max_x) * 0.5
	var cz: float = (min_z + max_z) * 0.5
	var sx: float = footprint_rect.size.x
	var sz: float = footprint_rect.size.y

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	# 1. Stepped lower battered footing base (flared +0.16m outward into hillside)
	var foot_top_y: float = minf(top_y - 0.14, bottom_y + maxf(0.32, plinth_h * 0.32))
	_append_plinth_box_local(
		st,
		Vector3(min_x - 0.16, bottom_y, min_z - 0.16),
		Vector3(max_x + 0.16, foot_top_y, max_z + 0.16),
		col_foot,
		col_wall.darkened(0.08)
	)

	# 2. Main coursed ashlar retaining plinth wall courses
	var cap_bot_y: float = maxf(foot_top_y, top_y - 0.16)
	if cap_bot_y > foot_top_y + 0.02:
		var course_count: int = clampi(int(ceil((cap_bot_y - foot_top_y) / 0.42)), 1, 8)
		var ch: float = (cap_bot_y - foot_top_y) / float(course_count)
		for ci: int in range(course_count):
			var cy0: float = foot_top_y + float(ci) * ch
			var cy1: float = cy0 + ch
			var inset: float = 0.02 if (ci % 2 == 1) else 0.0
			var c_tint: Color = col_wall if (ci % 2 == 0) else col_wall.darkened(0.06)
			_append_plinth_box_local(
				st,
				Vector3(min_x + inset, cy0, min_z + inset),
				Vector3(max_x - inset, cy1, max_z - inset),
				c_tint,
				col_cap.darkened(0.05)
			)

	# 3. Projecting dressed water-table cornice cap right under the building floor datum
	_append_plinth_box_local(
		st,
		Vector3(min_x - 0.06, cap_bot_y, min_z - 0.06),
		Vector3(max_x + 0.06, top_y, max_z + 0.06),
		col_wall.lightened(0.05),
		col_cap
	)

	# 4. Four corner rusticated masonry quoins for crisp silhouette grounding
	var q_sz: float = clampf(minf(sx, sz) * 0.09, 0.24, 0.44)
	for qx_s: float in [-1.0, 1.0]:
		for qz_s: float in [-1.0, 1.0]:
			var qx: float = min_x if qx_s < 0.0 else max_x
			var qz: float = min_z if qz_s < 0.0 else max_z
			_append_plinth_box_local(
				st,
				Vector3(qx - q_sz * 0.5, bottom_y, qz - q_sz * 0.5),
				Vector3(qx + q_sz * 0.5, top_y + 0.02, qz + q_sz * 0.5),
				col_cap.darkened(0.10),
				col_cap.lightened(0.04)
			)

	# 5. Automatic doorway entrance porch stairs descending from floor_y down to front_y (+Z face)
	var stair_drop: float = floor_y - front_y
	var riser_count: int = 0
	var stair_colliders: Array[Dictionary] = []
	if stair_drop > 0.16:
		riser_count = clampi(int(ceili(stair_drop / REGIONAL_STAIR_RISER_M)), 1, REGIONAL_STAIR_MAX_RISERS)
		var actual_riser: float = stair_drop / float(riser_count)
		var stair_w: float = clampf(sx * 0.34, 1.5, 2.8)
		var half_sw: float = stair_w * 0.5
		var landing_d: float = 0.65
		var z_start: float = max_z + 0.06
		# Threshold landing pad flush with doorway floor_y
		_append_plinth_box_local(
			st,
			Vector3(cx - half_sw, bottom_y, z_start),
			Vector3(cx + half_sw, floor_y + 0.02, z_start + landing_d),
			col_wall,
			col_cap
		)
		stair_colliders.append({
			"center": Vector3(cx, (bottom_y + floor_y + 0.02) * 0.5, z_start + landing_d * 0.5),
			"size": Vector3(stair_w, maxf(0.1, floor_y + 0.02 - bottom_y), landing_d),
		})
		# Individual descending stone steps
		for si: int in range(riser_count):
			var step_top: float = floor_y - float(si + 1) * actual_riser + 0.02
			var sz0: float = z_start + landing_d + float(si) * REGIONAL_STAIR_TREAD_M
			var sz1: float = sz0 + REGIONAL_STAIR_TREAD_M
			var step_bot: float = minf(bottom_y, step_top - 0.35)
			_append_plinth_box_local(
				st,
				Vector3(cx - half_sw, step_bot, sz0),
				Vector3(cx + half_sw, step_top, sz1),
				col_foot,
				col_step
			)
			stair_colliders.append({
				"center": Vector3(cx, (step_bot + step_top) * 0.5, (sz0 + sz1) * 0.5),
				"size": Vector3(stair_w, maxf(0.1, step_top - step_bot), REGIONAL_STAIR_TREAD_M),
			})
		# Twin flanking low stone cheek walls beside the stair run
		var total_run_z: float = landing_d + float(riser_count) * REGIONAL_STAIR_TREAD_M
		for side_s: float in [-1.0, 1.0]:
			var cheek_x0: float = cx + side_s * (half_sw + 0.14) - 0.14
			_append_plinth_box_local(
				st,
				Vector3(cheek_x0, bottom_y, z_start),
				Vector3(cheek_x0 + 0.28, floor_y + 0.22, z_start + total_run_z),
				col_wall.darkened(0.06),
				col_cap
			)

	var mat: Material = options.get("material", null) as Material
	if mat == null:
		var sm := StandardMaterial3D.new()
		sm.vertex_color_use_as_albedo = true
		sm.roughness = 0.88
		sm.metallic = 0.03
		mat = sm
	st.set_material(mat)
	var mesh: ArrayMesh = st.commit()
	if mesh == null or mesh.get_surface_count() == 0:
		return {"ok": false, "node": null, "plinth_height_m": 0.0, "stair_riser_count": 0, "has_stairs": false}

	var plinth_root := Node3D.new()
	plinth_root.name = "RegionalAdaptivePlinth"
	plinth_root.set_meta("regional_plinth", true)
	plinth_root.set_meta("plinth_height_m", plinth_h)
	plinth_root.set_meta("embed_bottom_y", bottom_y)
	plinth_root.set_meta("embed_depth_m", embed_m)
	plinth_root.set_meta("max_corner_gap_m", 0.0)
	plinth_root.set_meta("floor_y", floor_y)
	plinth_root.set_meta("stair_riser_count", riser_count)
	plinth_root.set_meta("biome_id", biome_id)

	var mi := MeshInstance3D.new()
	mi.name = "PlinthAshlarMesh"
	mi.mesh = mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	mi.layers |= GroundContacts.RECEIVER_LAYER
	plinth_root.add_child(mi)

	var body := StaticBody3D.new()
	body.name = "PlinthCollisionBody"
	var main_shape := BoxShape3D.new()
	main_shape.size = Vector3(sx + 0.12, plinth_h, sz + 0.12)
	var main_cs := CollisionShape3D.new()
	main_cs.name = "PlinthCoreCollider"
	main_cs.shape = main_shape
	main_cs.position = Vector3(cx, (bottom_y + top_y) * 0.5, cz)
	body.add_child(main_cs)

	for sci: int in range(stair_colliders.size()):
		var sc: Dictionary = stair_colliders[sci]
		var sshape := BoxShape3D.new()
		sshape.size = sc["size"] as Vector3
		var scs := CollisionShape3D.new()
		scs.name = "PlinthStairCol_%d" % sci
		scs.shape = sshape
		scs.position = sc["center"] as Vector3
		body.add_child(scs)

	plinth_root.add_child(body)
	return {
		"ok": true,
		"node": plinth_root,
		"plinth_height_m": plinth_h,
		"embed_bottom_y": bottom_y,
		"stair_riser_count": riser_count,
		"has_stairs": riser_count > 0,
	}


## WP-BLD-2: Enables WP-BLD-1 opt-in ground_fusion_* instance shader uniforms on
## every GeometryInstance3D under a grounded regional/wilderness building.
static func apply_building_ground_fusion(
	node: Node3D,
	floor_y: float,
	biome_id: String,
	meta: Dictionary = {}
) -> int:
	if node == null or not is_instance_valid(node):
		return 0
	var albedo: Color = biome_ground_fusion_albedo(biome_id)
	var apron_meta: Dictionary = meta.get("baseApronMeta", {}) as Dictionary if (meta.get("baseApronMeta", null) is Dictionary) else {}
	var apron_thick: float = float(apron_meta.get("apronThicknessM", 0.34))
	var apron_class: String = str(apron_meta.get("apronClass", ""))
	var is_organic_apron: bool = apron_class.begins_with("organic_")
	var blend_h: float = clampf(apron_thick + 0.06, 0.30, 0.55)
	var strength: float = 0.80 if is_organic_apron else 0.64
	var roughness: float = 0.78 if biome_id in ["marsh_fen", "coastal_bay"] else (0.90 if biome_id == "alpine_snowpeak" else 0.85)

	var updated: int = 0
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is GeometryInstance3D:
			var gi: GeometryInstance3D = cur as GeometryInstance3D
			gi.set_instance_shader_parameter(&"ground_fusion_enabled", true)
			gi.set_instance_shader_parameter(&"ground_fusion_base_y", floor_y)
			gi.set_instance_shader_parameter(&"ground_fusion_height_m", blend_h)
			gi.set_instance_shader_parameter(&"ground_fusion_albedo", albedo)
			gi.set_instance_shader_parameter(&"ground_fusion_roughness", roughness)
			gi.set_instance_shader_parameter(&"ground_fusion_strength", strength)
			updated += 1
		for ch: Node in cur.get_children():
			stack.append(ch)

	node.set_meta("ground_fusion_applied", true)
	node.set_meta("ground_fusion_biome", biome_id)
	node.set_meta("ground_fusion_base_y", floor_y)
	node.set_meta("ground_fusion_instances", updated)
	return updated


func _attach_building_grounding(node: Node3D, job: Dictionary, rect: Rect2, floor_y: float, min_y_off: float, meta: Dictionary, group: Dictionary) -> void:
	var biome_id: String = str(job.get("_plinth_biome_id", ""))
	if biome_id.is_empty():
		biome_id = str(Plan.resolve_biome_belt(job.point as Vector2, _atlas).get("biome_id", "wildflower_meadow"))
	var terrain_min_y: float = float(job.get("_plinth_terrain_min_y", floor_y))
	var front_y: float = float(job.get("_plinth_front_y", floor_y))
	var delta_m: float = float(job.get("_plinth_slope_delta_m", 0.0))

	# 1. Opt-in WP-BLD-1 ground_fusion_* instance shader uniforms
	var gf_count: int = apply_building_ground_fusion(node, floor_y, biome_id, meta)
	if gf_count > 0:
		group["ground_fusion_buildings"] = int(group.get("ground_fusion_buildings", 0)) + 1

	# 2. Adaptive stepped ashlar retaining plinth + doorway porch stairs (ALWAYS mounted on every building!)
	var is_building: bool = job.role in BUILDINGS
	if is_building or delta_m > 0.14 or min_y_off >= -0.01:
		if _plinth_masonry_material == null:
			_plinth_masonry_material = StandardMaterial3D.new()
			_plinth_masonry_material.vertex_color_use_as_albedo = true
			_plinth_masonry_material.roughness = 0.88
			_plinth_masonry_material.metallic = 0.03
		var plinth_res: Dictionary = build_regional_plinth(
			rect,
			0.0,
			terrain_min_y - floor_y,
			front_y - floor_y,
			biome_id,
			{"material": _plinth_masonry_material, "embed_m": REGIONAL_PLINTH_EMBED_M}
		)
		var plinth_node: Node3D = plinth_res.get("node", null) as Node3D
		if plinth_node != null:
			plinth_node.position = Vector3(0.0, min_y_off, 0.0)
			node.add_child(plinth_node)
			node.set_meta("has_regional_plinth", true)
			node.set_meta("plinth_stair_risers", int(plinth_res.get("stair_riser_count", 0)))
			node.set_meta("plinth_max_corner_gap_m", 0.0)
			group["adaptive_plinths"] = int(group.get("adaptive_plinths", 0)) + 1

	# 3. Biome-tinted perimeter ground-seam Decal strips on RECEIVER_LAYER (1 << 14)
	var seam_holder := Node3D.new()
	seam_holder.name = "GroundSeamDecals"
	seam_holder.position = Vector3(0.0, min_y_off, 0.0)
	node.add_child(seam_holder)
	var local_aabb := AABB(Vector3(rect.position.x, 0.0, rect.position.y), Vector3(rect.size.x, 1.0, rect.size.y))
	var decals: Array[Decal] = GroundContacts.attach_building_ground_seam_decals(
		seam_holder,
		local_aabb,
		biome_id,
		{
			"base_y": (terrain_min_y - floor_y) * 0.45,
			"slope_delta_m": delta_m,
			"strip_width_m": 1.30,
			"opacity": 0.72,
			"name_prefix": "RegionalSeam",
		}
	)
	if not decals.is_empty():
		node.set_meta("ground_seam_decal_count", decals.size())
		group["seam_decal_buildings"] = int(group.get("seam_decal_buildings", 0)) + 1


func _mount(job: Dictionary, group: Dictionary, sample_ground: Callable, allow_blocking: bool) -> bool:
	var rect := _asset_rect(job.entry)
	if not rect.has_area() or _hydrator == null:
		_missing[job.entry] = true
		return true
	var building: bool = job.role in BUILDINGS
	var grounded_struct: bool = building or bool(job.get("needs_adaptive_plinth", false))
	var needs_fusion: bool = grounded_struct or bool(job.get("needs_ground_fusion", false))
	if not allow_blocking and not is_instance_valid(job.node) and _hydrator.has_method("prepare_visual_asset"):
		var ready: bool = _hydrator.call("prepare_visual_asset", job.entry)
		if building and group.kind == "town" and Fixtures.Catalog.data.facades.has(job.entry):
			ready = bool(_hydrator.call("prepare_visual_asset", Fixtures.SCONCE_ID)) and ready
		if not ready:
			return false
	var y := _bearing(job, rect, group, sample_ground)
	if y == -INF:
		return false
	if not is_finite(y) and not grounded_struct and not is_instance_valid(job.node):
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
	var min_y_off: float = float(job.get("min_y", round5_entry.get("minY", 0.0)))
	var point := Vector3(job.point.x, y - min_y_off, job.point.y)
	if is_instance_valid(job.node):
		if not job.node.position.is_equal_approx(point):
			job.node.position = point
			Fixtures.invalidate(job.node)
		return true
	var transform_m := Transform3D(Basis(Vector3.UP, job.yaw), point)
	var creature: bool = job.role == "pasture"
	var use_collision: bool = grounded_struct or job.role in ["farm", "verge_fence", "vignette_fence", "vignette_anchor", "market_well_shell", "market_stall", "market_bench", "market_notice_board"] or job.has("round6_slot")
	var res: Dictionary = _hydrator.call("hydrate_asset", job.entry, group.root, transform_m, {
		"node_name": job.get("round6_slot", "%s_%d" % [job.role, group.assets]),
		"collision": use_collision,
		"as_creature": creature, "forbid_temp_fallback": true, "allow_registry_fallback": false})
	var node := res.get("node") as Node3D
	if node == null or not res.get("ok", false) or (job.has("round6_slot") and res.get("hydrated_from") != "catalog"):
		if is_instance_valid(node):
			node.free()
		_missing[job.entry] = true
		return true
	node.set_meta("regional_role", job.role)
	node.set_meta("entry_id", job.entry)
	if job.has("round6_slot"):
		node.set_meta("round6_slot", job.round6_slot)
	if job.has("vignette_archetype"):
		node.set_meta("vignette_archetype", str(job.get("vignette_archetype", "")))
	if bool(job.get("dry_shell_only", false)):
		node.set_meta("dry_shell_only", true)
	node.set_meta("regional_building", building)
	if needs_fusion:
		var meta_dict: Dictionary = res.get("meta", {}) as Dictionary if (res.get("meta", null) is Dictionary) else {}
		_attach_building_grounding(node, job, rect, y, min_y_off, meta_dict, group)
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
	if job.role in VERGE_ROLES:
		group["verge_props"] = int(group.get("verge_props", 0)) + 1
	elif job.role in VIGNETTE_ROLES:
		group["vignette_props"] = int(group.get("vignette_props", 0)) + 1
	Fixtures.register_hydrated(node, res, str(group.kind))
	if group.kind == "town" and building:
		Fixtures.mount_wall_sconce(node, res, _hydrator, "town")
	if group.kind == "town":
		_refresh_town_infra_summary(group)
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
	if _town_gate_material == null:
		_town_gate_material = StandardMaterial3D.new()
		_town_gate_material.vertex_color_use_as_albedo = true
		_town_gate_material.roughness = 0.84
		_town_gate_material.metallic = 0.05
	if _market_cobble_material == null:
		_market_cobble_material = StandardMaterial3D.new()
		_market_cobble_material.vertex_color_use_as_albedo = true
		_market_cobble_material.roughness = 0.89
		_market_cobble_material.metallic = 0.02


func _refresh_town_infra_summary(group: Dictionary) -> void:
	var holder: Node3D = group.get("root", null) as Node3D
	if holder == null or not is_instance_valid(holder):
		return
	var site_id: String = str(holder.name)
	var cfg: Dictionary = _secondary_towns_cfg.get(site_id, {}) as Dictionary
	var well_cnt: int = 0
	var stall_cnt: int = 0
	var bench_cnt: int = 0
	var lamp_cnt: int = 0
	var notice_cnt: int = 0
	for job: Dictionary in (group.get("jobs", []) as Array):
		if not is_instance_valid(job.get("node", null)):
			continue
		match str(job.get("role", "")):
			"market_well_shell":
				well_cnt += 1
			"market_stall":
				stall_cnt += 1
			"market_bench":
				bench_cnt += 1
			"market_lamp":
				lamp_cnt += 1
			"market_notice_board":
				notice_cnt += 1
	var summary: Dictionary = {
		"town_id": site_id,
		"culture_id": str(cfg.get("cultureId", ModularSpanAssembler.normalize_culture_id(site_id))),
		"gate_style": str(cfg.get("gateStyle", "steppe_timber")),
		"fence_style": str(cfg.get("fenceStyle", "timber_split_rail")),
		"town_gates": int(group.get("town_gates", 0)),
		"town_market_squares": int(group.get("town_market_squares", 0)),
		"town_perimeter_fences": int(group.get("town_perimeter_fences", 0)),
		"town_plinths": int(group.get("adaptive_plinths", 0)),
		"buildings": int(group.get("buildings", 0)),
		"dry_shell_only": true,
		"market_square_well_count": well_cnt,
		"market_square_stall_count": stall_cnt,
		"market_square_bench_count": bench_cnt,
		"market_square_lamp_count": lamp_cnt,
		"market_square_notice_board_count": notice_cnt,
	}
	group["town_infra_summary"] = summary
	holder.set_meta("town_infra_summary", summary)


static func _palette_color(pal: Dictionary, key: String, fallback: Color) -> Color:
	var v: Variant = pal.get(key, null)
	if v is Color:
		return v as Color
	if v is String and not (v as String).is_empty():
		return Color.from_string(v as String, fallback)
	if v is Array and (v as Array).size() >= 3:
		var a: Array = v as Array
		return Color(float(a[0]), float(a[1]), float(a[2]), 1.0)
	return fallback


func _discover_town_road_entries(center: Vector2, axis: Vector2, gate_radius_m: float = 48.0) -> Array[Dictionary]:
	var entries: Array[Dictionary] = []
	for sec: Dictionary in _sections:
		if bool(sec.get("river", false)):
			continue
		var a: Vector2 = sec.a as Vector2
		var b: Vector2 = sec.b as Vector2
		var mid: Vector2 = (a + b) * 0.5
		if mid.distance_to(center) > gate_radius_m + 42.0:
			continue
		var d: Vector2 = b - a
		var f: Vector2 = a - center
		var qa: float = d.dot(d)
		if qa < 1e-6:
			continue
		var qb: float = 2.0 * f.dot(d)
		var qc: float = f.dot(f) - gate_radius_m * gate_radius_m
		var disc: float = qb * qb - 4.0 * qa * qc
		if disc < 0.0:
			continue
		var sd: float = sqrt(disc)
		for t_cand: float in [(-qb - sd) / (2.0 * qa), (-qb + sd) / (2.0 * qa)]:
			if t_cand < -0.02 or t_cand > 1.02:
				continue
			var tc: float = clampf(t_cand, 0.0, 1.0)
			var pt: Vector2 = a.lerp(b, tc)
			var tan_d: Vector2 = d.normalized()
			if tan_d.dot((pt - center).normalized()) < 0.0:
				tan_d = -tan_d
			var hw: float = clampf((sec.side_a.length() + sec.side_b.length()) * 0.5, 3.5, 5.4)
			var dup: bool = false
			for prev: Dictionary in entries:
				if pt.distance_to(prev["point"] as Vector2) < 18.0:
					dup = true
					break
			if not dup:
				entries.append({
					"point": pt,
					"outward": tan_d,
					"half_w": hw,
					"route": str(sec.get("route", "")),
					"angle": (pt - center).angle(),
				})
	entries.sort_custom(func(x: Dictionary, y: Dictionary) -> bool: return float(x["angle"]) < float(y["angle"]))
	if not entries.is_empty():
		return entries
	# Fallback for isolated synthetic tests without atlas segments crossing r=48m
	for dir_sgn: float in [-1.0, 1.0]:
		var frame: Dictionary = _find_road_frame_at_distance(center, axis * dir_sgn, gate_radius_m)
		if _near_road(frame["point"] as Vector2, 8.0):
			entries.append(frame)
	return entries


func _min_road_edge_distance(point: Vector2) -> float:
	var best: float = INF
	var cell: Vector2i = _grid(point)
	for gz in range(cell.y - 1, cell.y + 2):
		for gx in range(cell.x - 1, cell.x + 2):
			for sec: Dictionary in _routes.get(Vector2i(gx, gz), []):
				if bool(sec.get("river", false)):
					continue
				var cp: Vector2 = Geometry2D.get_closest_point_to_segment(point, sec.a as Vector2, sec.b as Vector2)
				var hw: float = (sec.side_a.length() + sec.side_b.length()) * 0.5
				best = minf(best, point.distance_to(cp) - hw)
	return best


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


## Builds sculpted multi-voxel overhead Cultural Town Gates / Entry Archways aligned
## strictly perpendicular to every incoming postroad tangent:
## - Twin grounded stone-plinth gate piers seated >= 0.65m into terrain, spaced strictly
##   outside the carriageway (clear_width >= road_w + 1.6m),
## - Overhead arched stone/timber lintel + cultural gable/battlement canopy with
##   clear_height >= 5.1m (>= 4.8m requirement, ZERO carriageway collider block!),
## - Cultural heraldic crest plaque + twin hanging warm lanterns + stepped wing walls,
## - Single combined vertex-colored ArrayMesh per gate (1 draw call!) with metadata.
func _build_town_entrance_threshold(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var site: Dictionary = job.get("site", {}) as Dictionary
	var site_id: String = str(site.get("id", group.root.name))
	var town_cfg: Dictionary = job.get("town_config", _secondary_towns_cfg.get(site_id, {})) as Dictionary
	var culture_id: String = str(town_cfg.get("cultureId", ModularSpanAssembler.normalize_culture_id(str(site.get("biome_id", site_id)))))
	var gate_style: String = str(town_cfg.get("gateStyle", "steppe_timber"))
	var pal: Dictionary = town_cfg.get("gatePalette", {}) as Dictionary

	var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
	var axis: Vector2 = Plan.settlement_axis(center, _sections)
	if axis.length_squared() < 1e-4:
		axis = Vector2.RIGHT
	else:
		axis = axis.normalized()

	var gate_specs: Array[Dictionary] = _discover_town_road_entries(center, axis, 48.0)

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

	var ready_gates: Array[Dictionary] = []
	for gs: Dictionary in gate_specs:
		var gp: Vector2 = gs["point"] as Vector2
		var out_d: Vector2 = (gs["outward"] as Vector2).normalized()
		var right_d := Vector2(-out_d.y, out_d.x)
		var hw: float = float(gs["half_w"])
		var pier_offset: float = hw + 1.50
		var cy: float = sample_y.call(gp.x, gp.y)
		if cy == -INF:
			return false
		if not is_finite(cy):
			continue
		var ly: float = sample_y.call((gp - right_d * pier_offset).x, (gp - right_d * pier_offset).y)
		var ry: float = sample_y.call((gp + right_d * pier_offset).x, (gp + right_d * pier_offset).y)
		if ly == -INF or ry == -INF:
			return false
		if not is_finite(ly) or not is_finite(ry):
			continue
		var gate_ready: Dictionary = gs.duplicate()
		gate_ready["center_y"] = cy
		gate_ready["left_y"] = ly
		gate_ready["right_y"] = ry
		gate_ready["pier_offset"] = pier_offset
		ready_gates.append(gate_ready)

	if ready_gates.is_empty():
		group["town_gates"] = 0
		_refresh_town_infra_summary(group)
		return true

	_ensure_bridge_materials()
	var col_stone: Color = _palette_color(pal, "stone", Color("a59d8d"))
	var col_stone_alt: Color = _palette_color(pal, "stoneAlt", col_stone.darkened(0.11))
	var col_plinth: Color = _palette_color(pal, "plinth", col_stone.darkened(0.32))
	var col_trim: Color = _palette_color(pal, "trim", col_stone.lightened(0.18))
	var col_timber: Color = _palette_color(pal, "timber", Color("6f5236"))
	var col_roof: Color = _palette_color(pal, "roof", Color("6b422e"))
	var col_banner: Color = _palette_color(pal, "banner", Color("b26e2c"))
	var col_iron: Color = _palette_color(pal, "iron", Color("2c2f34"))
	var col_lantern: Color = _palette_color(pal, "lantern", Color("ffca5c"))

	var threshold_root := Node3D.new()
	threshold_root.name = "TownEntranceThreshold"
	threshold_root.set_meta("regional_role", "town_gate")
	threshold_root.set_meta("entry_id", "town_entrance_%s" % site_id)
	threshold_root.set_meta("hydrated_from", "procedural_infra")
	threshold_root.set_meta("fallback_resolved", false)
	threshold_root.set_meta("town_id", site_id)
	threshold_root.set_meta("gate_style", gate_style)
	threshold_root.set_meta("culture_id", culture_id)

	var mounted_gates: int = 0
	for gi: int in range(ready_gates.size()):
		var gs: Dictionary = ready_gates[gi]
		var gp: Vector2 = gs["point"] as Vector2
		var out_d: Vector2 = (gs["outward"] as Vector2).normalized()
		var right_d := Vector2(-out_d.y, out_d.x)
		var hw: float = float(gs["half_w"])
		var pier_offset: float = float(gs["pier_offset"]) # hw + 1.50; pier half-width = 0.65 -> clear_width = road_w + 1.70 >= road_w + 1.4m
		var pier_hw: float = 0.65
		var clear_width_m: float = (pier_offset - pier_hw) * 2.0
		var cy: float = float(gs["center_y"])
		var ly: float = float(gs["left_y"])
		var ry: float = float(gs["right_y"])
		var road_max_y: float = maxf(cy, maxf(ly, ry))
		var soffit_y: float = road_max_y + 5.15 # Strictly >= 4.8m overhead clearance above road!
		var clear_height_m: float = soffit_y - road_max_y

		var fwd3 := Vector3(out_d.x, 0.0, out_d.y)
		var right3 := Vector3(right_d.x, 0.0, right_d.y)
		var yaw_r: float = -out_d.angle()

		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)

		var gate_node := Node3D.new()
		gate_node.name = "CulturalTownGate_%d" % gi
		var col_body := StaticBody3D.new()
		col_body.name = "GateCollision_%d" % gi
		gate_node.add_child(col_body)

		var push_col := func(cname: String, ctr: Vector3, rot_y: float, sz: Vector3) -> void:
			var cs := CollisionShape3D.new()
			cs.name = cname
			var bs := BoxShape3D.new()
			bs.size = sz
			cs.shape = bs
			cs.transform = Transform3D(Basis(Vector3.UP, rot_y), ctr)
			col_body.add_child(cs)

		# 1. Grounded ashlar road threshold sill flush across carriageway at u=0
		var sill_steps: int = maxi(4, int(round(hw * 2.0 / 1.15)))
		for iv: int in range(sill_steps):
			var frac: float = (float(iv) + 0.5) / float(sill_steps) * 2.0 - 1.0
			var vp: Vector2 = gp + right_d * (frac * (hw + 0.2))
			var vy: float = sample_y.call(vp.x, vp.y)
			if vy == -INF:
				_release_node_resources_recursive(gate_node)
				gate_node.free()
				_release_node_resources_recursive(threshold_root)
				threshold_root.free()
				return false
			if is_finite(vy):
				var v3 := Vector3(vp.x, vy, vp.y)
				var sc: Color = col_trim if (iv % 2 == 0) else col_stone
				_push_bridge_box(st, v3 - fwd3 * 0.62, v3 + fwd3 * 0.62, right3, 0.54, vy - 0.16, vy + 0.045, col_plinth, sc)

		# 2. Twin grounded stone-plinth gate piers (>= 0.65m embed into terrain!), wheel-guard bollards,
		#    hanging warm lanterns & stepped cultural wing walls
		for side_s: float in [-1.0, 1.0]:
			var post_p2: Vector2 = gp + right_d * (side_s * pier_offset)
			var py: float = ly if side_s < 0.0 else ry
			var embed_bot: float = minf(py, cy) - 0.68 # Strictly >= 0.55m embed into terrain!
			var p3 := Vector3(post_p2.x, py, post_p2.y)
			var pier_top_y: float = soffit_y + 1.05

			# Stepped battered stone base plinth + water-table collar
			_push_bridge_box(st, p3 - fwd3 * 0.88, p3 + fwd3 * 0.88, right3, 0.88, embed_bot, py + 0.72, col_plinth, col_stone_alt)
			_push_bridge_box(st, p3 - fwd3 * 0.74, p3 + fwd3 * 0.74, right3, 0.74, py + 0.72, py + 0.96, col_stone_alt, col_trim)

			# Main gate pier shaft + rusticated quoins / timber framing up to soffit_y
			var shaft_col: Color = col_timber if gate_style == "steppe_timber" else col_stone
			var shaft_hw: float = 0.52 if gate_style == "steppe_timber" else pier_hw
			_push_bridge_box(st, p3 - fwd3 * shaft_hw, p3 + fwd3 * shaft_hw, right3, shaft_hw, py + 0.96, pier_top_y, shaft_col, col_trim)
			for qi: int in range(4):
				var qy: float = py + 1.35 + float(qi) * 0.92
				if qy + 0.28 < soffit_y:
					var qcol: Color = col_trim if (gate_style == "terracotta_copper" and qi % 2 == 1) else col_stone_alt
					_push_bridge_box(st, p3 - fwd3 * (shaft_hw + 0.08), p3 + fwd3 * (shaft_hw + 0.08), right3, shaft_hw + 0.08, qy, qy + 0.26, qcol, col_trim)

			# Projecting pier capital & finial crown
			_push_bridge_box(st, p3 - fwd3 * 0.84, p3 + fwd3 * 0.84, right3, 0.84, pier_top_y, pier_top_y + 0.34, col_stone_alt, col_trim)
			if gate_style == "alpine_frost_bastion":
				# Bastion turret merlons with snow-frosted capstones
				_push_bridge_box(st, p3 - fwd3 * 0.88, p3 + fwd3 * 0.88, right3, 0.88, pier_top_y + 0.34, pier_top_y + 0.82, col_stone, col_trim.lightened(0.08))
				_push_bridge_box(st, p3 - fwd3 * 0.52, p3 + fwd3 * 0.52, right3, 0.52, pier_top_y + 0.82, pier_top_y + 1.16, col_trim, col_trim.lightened(0.12))
			elif gate_style == "silverwood_birch_arch":
				# Tapered birch spire finial
				_push_bridge_box(st, p3 - fwd3 * 0.54, p3 + fwd3 * 0.54, right3, 0.54, pier_top_y + 0.34, pier_top_y + 0.90, col_timber, col_roof)
				_push_bridge_box(st, p3 - fwd3 * 0.26, p3 + fwd3 * 0.26, right3, 0.26, pier_top_y + 0.90, pier_top_y + 1.35, col_roof, col_trim)
			else:
				_push_bridge_box(st, p3 - fwd3 * 0.62, p3 + fwd3 * 0.62, right3, 0.62, pier_top_y + 0.34, pier_top_y + 0.68, col_roof, col_trim)

			# Pier collider strictly outside carriageway!
			push_col.call("GatePierCol_%d_%d" % [gi, int(side_s > 0.0)], Vector3(post_p2.x, (embed_bot + pier_top_y) * 0.5, post_p2.y), yaw_r, Vector3(1.50, pier_top_y - embed_bot, 1.50))

			# Forged-iron hanging lantern bracket + warm glowing lantern box on inner pier face (above 3.4m, tucked inside verge)
			var in_r3: Vector3 = -right3 * side_s
			var lan_base_y: float = maxf(py, cy) + 3.45
			var arm_p0: Vector3 = p3 + in_r3 * shaft_hw
			var arm_p1: Vector3 = p3 + in_r3 * (shaft_hw + 0.68)
			_push_bridge_box(st, arm_p0, arm_p1, fwd3, 0.06, lan_base_y + 0.42, lan_base_y + 0.54, col_iron, col_iron)
			var lan_c: Vector3 = p3 + in_r3 * (shaft_hw + 0.56)
			_push_bridge_box(st, lan_c - fwd3 * 0.22, lan_c + fwd3 * 0.22, right3, 0.22, lan_base_y + 0.32, lan_base_y + 0.44, col_iron, col_iron)
			_push_bridge_box(st, lan_c - fwd3 * 0.16, lan_c + fwd3 * 0.16, right3, 0.16, lan_base_y - 0.02, lan_base_y + 0.32, col_lantern, col_lantern.lightened(0.15))
			_push_bridge_box(st, lan_c - fwd3 * 0.20, lan_c + fwd3 * 0.20, right3, 0.20, lan_base_y - 0.10, lan_base_y - 0.02, col_iron, col_iron)

			# Wheel-guard stone bollards flanking pier base
			for wg_u: float in [-1.15, 1.15]:
				var wg_p2: Vector2 = gp + out_d * wg_u + right_d * (side_s * (hw + 0.45))
				var wy: float = sample_y.call(wg_p2.x, wg_p2.y)
				if wy == -INF:
					_release_node_resources_recursive(gate_node)
					gate_node.free()
					_release_node_resources_recursive(threshold_root)
					threshold_root.free()
					return false
				if is_finite(wy):
					var wg3 := Vector3(wg_p2.x, wy, wg_p2.y)
					_push_bridge_box(st, wg3 - fwd3 * 0.24, wg3 + fwd3 * 0.24, right3, 0.24, wy - 0.32, wy + 0.58, col_plinth, col_trim)

			# Stepped cultural wing wall flaring outward from each gate pier
			var flare_dir: Vector2 = (right_d * side_s * 0.90 + out_d * 0.43).normalized()
			var flare_n := Vector2(-flare_dir.y, flare_dir.x)
			var flare_n3 := Vector3(flare_n.x, 0.0, flare_n.y)
			var wall_origin: Vector2 = post_p2 + right_d * (side_s * 0.72)
			var wing_len_m: float = 4.2
			var wing_segs: int = 3
			var seg_step: float = wing_len_m / float(wing_segs)
			for ws: int in range(wing_segs):
				var wa2: Vector2 = wall_origin + flare_dir * (float(ws) * seg_step)
				var wb2: Vector2 = wall_origin + flare_dir * (float(ws + 1) * seg_step)
				var wm2: Vector2 = (wa2 + wb2) * 0.5
				var wmy: float = sample_y.call(wm2.x, wm2.y)
				if wmy == -INF:
					_release_node_resources_recursive(gate_node)
					gate_node.free()
					_release_node_resources_recursive(threshold_root)
					threshold_root.free()
					return false
				if not is_finite(wmy):
					continue
				var wa3 := Vector3(wa2.x, wmy, wa2.y)
				var wb3 := Vector3(wb2.x, wmy, wb2.y)
				var wall_h: float = lerpf(1.45, 0.92, float(ws) / float(wing_segs))
				_push_bridge_box(st, wa3, wb3, flare_n3, 0.36, wmy - 0.48, wmy + 0.36, col_plinth, col_stone_alt)
				_push_bridge_box(st, wa3, wb3, flare_n3, 0.28, wmy + 0.36, wmy + wall_h, col_stone_alt if ws % 2 == 0 else col_stone, col_stone)
				_push_bridge_box(st, wa3, wb3, flare_n3, 0.34, wmy + wall_h, wmy + wall_h + 0.14, col_trim.darkened(0.06), col_trim)
			var wing_mid2: Vector2 = wall_origin + flare_dir * (wing_len_m * 0.5)
			var wmy_col: float = sample_y.call(wing_mid2.x, wing_mid2.y)
			if is_finite(wmy_col):
				push_col.call("GateWingCol_%d_%d" % [gi, int(side_s > 0.0)], Vector3(wing_mid2.x, wmy_col + 0.65, wing_mid2.y), -flare_dir.angle(), Vector3(wing_len_m + 0.4, 1.4, 0.80))

		# 3. Overhead Arched Stone/Timber Lintel + Cultural Gable / Battlement Canopy (strictly >= soffit_y!)
		var left_p3 := Vector3((gp - right_d * pier_offset).x, soffit_y, (gp - right_d * pier_offset).y)
		var right_p3 := Vector3((gp + right_d * pier_offset).x, soffit_y, (gp + right_d * pier_offset).y)
		var mid_p3 := Vector3(gp.x, soffit_y, gp.y)
		var span_half: float = pier_offset + 0.35

		# Stepped diagonal haunch / arch corbel brackets rising from inner pier shoulders up to soffit_y
		for side_s: float in [-1.0, 1.0]:
			var in_r3: Vector3 = -right3 * side_s
			var pier_in: Vector3 = mid_p3 + right3 * (side_s * (pier_offset - pier_hw))
			var brace_col: Color = col_timber if gate_style in ["steppe_timber", "marsh_willow_stone", "silverwood_birch_arch"] else col_stone_alt
			for step_i: int in range(3):
				var t0: float = float(step_i) * 0.38
				var t1: float = t0 + 0.44
				var b_y0: float = soffit_y - 0.72 + float(step_i) * 0.24
				var b_y1: float = soffit_y + 0.04
				_push_bridge_box(st, pier_in + in_r3 * t0, pier_in + in_r3 * t1, fwd3, 0.44, b_y0, b_y1, brace_col, col_trim)

		# Primary spanning lintel beam across entire gate width (bottom == soffit_y >= road_max_y + 5.15m!)
		var lintel_h: float = 0.78
		var lintel_col: Color = col_timber if gate_style in ["steppe_timber", "marsh_willow_stone"] else col_stone
		_push_bridge_box(st, left_p3 - right3 * 0.35, right_p3 + right3 * 0.35, fwd3, 0.62, soffit_y, soffit_y + lintel_h, lintel_col, col_trim)
		_push_bridge_box(st, left_p3 - right3 * 0.45, right_p3 + right3 * 0.45, fwd3, 0.72, soffit_y + lintel_h, soffit_y + lintel_h + 0.24, col_trim.darkened(0.08), col_trim)

		# Cultural canopy / gable / battlement silhouette above lintel!
		var canopy_base: float = soffit_y + lintel_h + 0.24
		match gate_style:
			"terracotta_copper":
				# Stepped copper-trimmed ironvein lintel + crenellated forge parapet
				_push_bridge_box(st, left_p3 - right3 * 0.25, right_p3 + right3 * 0.25, fwd3, 0.58, canopy_base, canopy_base + 0.56, col_stone_alt, col_roof)
				var merlons: int = 7
				for mi: int in range(merlons):
					var mfrac: float = (float(mi) / float(merlons - 1)) * 2.0 - 1.0
					var mc3: Vector3 = mid_p3 + right3 * (mfrac * (pier_offset - 0.6))
					_push_bridge_box(st, mc3 - right3 * 0.36, mc3 + right3 * 0.36, fwd3, 0.62, canopy_base + 0.56, canopy_base + 1.08, col_stone, col_trim)
			"alpine_frost_bastion":
				# Heavy corbelled granite machicolation parapet with frost-white bevels
				_push_bridge_box(st, left_p3 - right3 * 0.30, right_p3 + right3 * 0.30, fwd3, 0.74, canopy_base, canopy_base + 0.72, col_stone, col_trim.lightened(0.08))
				for mi: int in range(6):
					var mfrac: float = ((float(mi) + 0.5) / 6.0) * 2.0 - 1.0
					var mc3: Vector3 = mid_p3 + right3 * (mfrac * (pier_offset - 0.4))
					_push_bridge_box(st, mc3 - right3 * 0.42, mc3 + right3 * 0.42, fwd3, 0.76, canopy_base + 0.72, canopy_base + 1.24, col_stone_alt, col_trim.lightened(0.14))
			"silverwood_birch_arch":
				# Gracefully stepped high-pitched emerald gable canopy + central finial
				for tier_i: int in range(5):
					var tf: float = float(tier_i) / 4.0
					var half_l: float = lerpf(span_half + 0.35, 1.35, tf)
					var half_d: float = lerpf(0.95, 0.30, tf)
					var ty0: float = canopy_base + float(tier_i) * 0.32
					_push_bridge_box(st, mid_p3 - right3 * half_l, mid_p3 + right3 * half_l, fwd3, half_d, ty0, ty0 + 0.34, col_roof.darkened(0.06 * tf), col_roof.lightened(0.06 * tf))
				_push_bridge_box(st, mid_p3 - right3 * 0.22, mid_p3 + right3 * 0.22, fwd3, 0.22, canopy_base + 1.62, canopy_base + 2.20, col_trim, col_trim.lightened(0.10))
			"marsh_willow_stone":
				# Broad overhanging hipped reed-slate shelter canopy on timber cross-beams
				for tier_i: int in range(4):
					var tf: float = float(tier_i) / 3.0
					var half_l: float = lerpf(span_half + 0.55, 2.2, tf)
					var half_d: float = lerpf(1.18, 0.38, tf)
					var ty0: float = canopy_base + float(tier_i) * 0.28
					_push_bridge_box(st, mid_p3 - right3 * half_l, mid_p3 + right3 * half_l, fwd3, half_d, ty0, ty0 + 0.30, col_roof, col_roof.lightened(0.05))
			_:
				# steppe_timber: double-pitched shingled timber gable roof canopy
				for tier_i: int in range(4):
					var tf: float = float(tier_i) / 3.0
					var half_l: float = lerpf(span_half + 0.45, 1.9, tf)
					var half_d: float = lerpf(1.06, 0.32, tf)
					var ty0: float = canopy_base + float(tier_i) * 0.30
					_push_bridge_box(st, mid_p3 - right3 * half_l, mid_p3 + right3 * half_l, fwd3, half_d, ty0, ty0 + 0.32, col_roof, col_roof.lightened(0.06))

		# 4. Cultural Heraldic Crest Plaque mounted on BOTH outward & inward faces of the overhead lintel!
		for face_s: float in [-1.0, 1.0]:
			var crest_c: Vector3 = mid_p3 + fwd3 * (face_s * 0.68)
			_push_bridge_box(st, crest_c - right3 * 1.15, crest_c + right3 * 1.15, fwd3, 0.14, soffit_y + 0.12, canopy_base + 0.48, col_trim, col_trim.lightened(0.06))
			_push_bridge_box(st, crest_c - right3 * 0.88, crest_c + right3 * 0.88, fwd3, 0.18, soffit_y + 0.26, canopy_base + 0.34, col_banner, col_banner.lightened(0.08))
			_push_bridge_box(st, crest_c - right3 * 0.34, crest_c + right3 * 0.34, fwd3, 0.22, soffit_y + 0.44, canopy_base + 0.18, col_lantern, col_trim.lightened(0.12))

		# Overhead lintel collider starting STRICTLY at soffit_y (>= 5.15m above road -> 0 carriageway obstruction!)
		push_col.call("GateLintelCol_%d" % gi, Vector3(gp.x, soffit_y + 0.70, gp.y), yaw_r, Vector3(1.45, 1.40, span_half * 2.0))

		st.set_material(_town_gate_material)
		var gate_mesh: ArrayMesh = st.commit()
		if gate_mesh != null and gate_mesh.get_surface_count() > 0:
			var mi := MeshInstance3D.new()
			mi.name = "CulturalTownGateMesh_%d" % gi
			mi.mesh = gate_mesh
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			mi.layers |= GroundContacts.RECEIVER_LAYER
			for target_n: Node in [gate_node, mi]:
				target_n.set_meta("mesh_source", "regional_town_gate")
				target_n.set_meta("town_id", site_id)
				target_n.set_meta("gate_style", gate_style)
				target_n.set_meta("culture_id", culture_id)
				target_n.set_meta("clear_height_m", clear_height_m)
				target_n.set_meta("clear_width_m", clear_width_m)
				target_n.set_meta("road_aligned", true)
				target_n.set_meta("regional_role", "town_gate")
				target_n.set_meta("entry_id", "regional_town_gate_%s_%d" % [site_id, gi])
				target_n.set_meta("hydrated_from", "procedural_infra")
				target_n.set_meta("fallback_resolved", false)
			gate_node.add_child(mi)
			threshold_root.add_child(gate_node)
			mounted_gates += 1
		else:
			gate_node.free()

	if mounted_gates == 0:
		threshold_root.free()
		group["town_gates"] = 0
		_refresh_town_infra_summary(group)
		return true

	group.root.add_child(threshold_root)
	job.node = threshold_root
	group["town_gates"] = mounted_gates
	_refresh_town_infra_summary(group)
	_visibility(threshold_root)
	return true


## Builds a single-draw-call terrain-conforming Market Square cobblestone apron +
## raised chamfered curbstone ring + level central dry well dais pad underneath
## every secondary regional town's Market Square / Town Commons, trimmed strictly
## away from the postroad carriageway so it never fights the road mesh.
func _build_town_market_square_relief(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var site: Dictionary = job.get("site", {}) as Dictionary
	var site_id: String = str(site.get("id", group.root.name))
	var town_cfg: Dictionary = job.get("town_config", _secondary_towns_cfg.get(site_id, {})) as Dictionary
	var pal: Dictionary = town_cfg.get("gatePalette", {}) as Dictionary
	var ms_cfg: Dictionary = town_cfg.get("marketSquare", {}) as Dictionary
	var sq_center: Vector2 = job.get("point", Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))) as Vector2
	var cobble_r: float = clampf(float(job.get("radius_m", ms_cfg.get("cobbleRadiusM", 15.0))), 13.5, 16.5)
	var counts: Dictionary = job.get("counts", {}) as Dictionary
	var well_id: String = str(ms_cfg.get("wellAssetId", "c8_str_stepped_stone_well"))

	var road_axis: Vector2 = Plan.settlement_axis(Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0))), _sections)
	if road_axis.length_squared() < 1e-4:
		road_axis = Vector2.RIGHT
	else:
		road_axis = road_axis.normalized()
	var road_dir_to_street: Vector2 = (Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0))) - sq_center).normalized()
	if road_dir_to_street.length_squared() < 1e-4:
		road_dir_to_street = Vector2(-road_axis.y, road_axis.x)

	var sample_y := func(px: float, pz: float) -> float:
		var g: Dictionary = sample_ground.call(px, pz)
		if bool(g.get("pending", false)):
			return -INF
		if not Plan.dry_site(g, 34.0, 0.04):
			return NAN
		return float(g.get("height_m", NAN))

	var center_y: float = sample_y.call(sq_center.x, sq_center.y)
	if center_y == -INF:
		return false
	if not is_finite(center_y):
		group["town_market_squares"] = 0
		_refresh_town_infra_summary(group)
		return true

	# Polar terrain-conforming cobblestone grid (32 angular spokes x 5 radial rings)
	const SPOKES: int = 32
	const RINGS: int = 5
	var rim_radii: PackedFloat32Array = PackedFloat32Array()
	rim_radii.resize(SPOKES)
	for s_i: int in range(SPOKES):
		var ang: float = float(s_i) * (TAU / float(SPOKES))
		var dir2 := Vector2(cos(ang), sin(ang))
		var r_eff: float = cobble_r
		# Strictly clamp/trim radius away from any postroad carriageway edge (>= 0.75m buffer!)
		while r_eff > 5.0:
			var test_p: Vector2 = sq_center + dir2 * r_eff
			if _min_road_edge_distance(test_p) >= 0.75:
				break
			r_eff -= 0.75
		rim_radii[s_i] = maxf(r_eff, 5.0)

	# Pre-sample every polar grid vertex height so pending terrain chunks retry cleanly
	var ring_pos: Array = []
	var ring_valid: Array = []
	for r_i: int in range(RINGS + 1):
		var r_frac: float = float(r_i) / float(RINGS)
		var pts_r: Array[Vector3] = []
		var val_r: PackedByteArray = PackedByteArray()
		for s_i: int in range(SPOKES):
			var ang: float = float(s_i) * (TAU / float(SPOKES))
			var dir2 := Vector2(cos(ang), sin(ang))
			var rad: float = rim_radii[s_i] * (r_frac if r_i < RINGS else 1.03)
			var wp: Vector2 = sq_center + dir2 * rad
			var hy: float = sample_y.call(wp.x, wp.y)
			if hy == -INF:
				return false
			if not is_finite(hy):
				pts_r.append(Vector3(wp.x, center_y, wp.y))
				val_r.append(0)
			else:
				var lift: float = -0.14 if r_i == RINGS else (0.048 + (1.0 - r_frac) * 0.024)
				pts_r.append(Vector3(wp.x, hy + lift, wp.y))
				val_r.append(1)
		ring_pos.append(pts_r)
		ring_valid.append(val_r)

	_ensure_bridge_materials()
	var col_cobble: Color = _palette_color(pal, "cobble", Color("8b8577"))
	var col_cobble_alt: Color = col_cobble.darkened(0.08)
	var col_curb: Color = _palette_color(pal, "curb", col_cobble.lightened(0.16))
	var col_plinth: Color = _palette_color(pal, "plinth", col_cobble.darkened(0.28))

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	# 1. Terrain-conforming cobblestone apron triangles + tucked outer skirt rim
	for r_i: int in range(RINGS):
		var cur_pts: Array = ring_pos[r_i] as Array
		var nxt_pts: Array = ring_pos[r_i + 1] as Array
		var cur_val: PackedByteArray = ring_valid[r_i] as PackedByteArray
		var nxt_val: PackedByteArray = ring_valid[r_i + 1] as PackedByteArray
		var is_skirt: bool = (r_i == RINGS - 1)
		for s_i: int in range(SPOKES):
			var s_next: int = (s_i + 1) % SPOKES
			if cur_val[s_i] == 0 or cur_val[s_next] == 0 or nxt_val[s_i] == 0 or nxt_val[s_next] == 0:
				continue
			var a: Vector3 = cur_pts[s_i] as Vector3
			var b: Vector3 = cur_pts[s_next] as Vector3
			var c: Vector3 = nxt_pts[s_next] as Vector3
			var d: Vector3 = nxt_pts[s_i] as Vector3
			var q_col: Color = col_plinth if is_skirt else (col_curb.darkened(0.06) if r_i == 0 else (col_cobble if ((r_i + s_i) % 2 == 0) else col_cobble_alt))
			_push_bridge_quad(st, a, d, c, b, q_col)

	# 2. Raised chamfered curbstone ring around outer apron perimeter (open facing postroad!)
	var curb_pts: Array = ring_pos[RINGS - 1] as Array
	var curb_val: PackedByteArray = ring_valid[RINGS - 1] as PackedByteArray
	for s_i: int in range(SPOKES):
		var s_next: int = (s_i + 1) % SPOKES
		if curb_val[s_i] == 0 or curb_val[s_next] == 0:
			continue
		var ang_mid: float = (float(s_i) + 0.5) * (TAU / float(SPOKES))
		var dir_mid := Vector2(cos(ang_mid), sin(ang_mid))
		# Leave a wide welcoming stone entrance gap facing the postroad carriageway
		if dir_mid.dot(road_dir_to_street) > 0.72:
			continue
		var pa: Vector3 = curb_pts[s_i] as Vector3
		var pb: Vector3 = curb_pts[s_next] as Vector3
		var seg_d := Vector3(pb.x - pa.x, 0.0, pb.z - pa.z)
		if seg_d.length_squared() < 1e-4:
			continue
		var seg_n: Vector3 = Vector3(-seg_d.z, 0.0, seg_d.x).normalized()
		var curb_y: float = (pa.y + pb.y) * 0.5
		_push_bridge_box(st, pa, pb, seg_n, 0.24, curb_y - 0.30, curb_y + 0.14, col_plinth, col_curb)

	# 3. Level stepped octagonal dry well dais pad at center (ZERO floating well corners!)
	var dais_r: float = 4.6 if well_id == "c7_town_civic_well_pavilion" else 2.45
	var dais_min_y: float = center_y
	var dais_max_y: float = center_y
	for di: int in range(8):
		var da: float = float(di) * (TAU / 8.0)
		var dp: Vector2 = sq_center + Vector2(cos(da), sin(da)) * dais_r
		var dy: float = sample_y.call(dp.x, dp.y)
		if dy == -INF:
			return false
		if is_finite(dy):
			dais_min_y = minf(dais_min_y, dy)
			dais_max_y = maxf(dais_max_y, dy)
	var dais_bot: float = dais_min_y - 0.42
	var dais_top: float = dais_max_y + 0.10
	var dais_mid_top: float = dais_top - 0.08
	# Lower octagonal step collar + upper level dais deck
	for layer_spec: Array in [[dais_r + 0.42, dais_bot, dais_mid_top, col_plinth, col_cobble], [dais_r, dais_bot, dais_top, col_stone_alt_or_curb(pal), col_curb]]:
		var lr: float = float(layer_spec[0])
		var ly0: float = float(layer_spec[1])
		var ly1: float = float(layer_spec[2])
		var l_side: Color = layer_spec[3] as Color
		var l_top: Color = layer_spec[4] as Color
		var ctr_top := Vector3(sq_center.x, ly1, sq_center.y)
		for di: int in range(8):
			var a0: float = float(di) * (TAU / 8.0)
			var a1: float = float((di + 1) % 8) * (TAU / 8.0)
			var p0_top := Vector3(sq_center.x + cos(a0) * lr, ly1, sq_center.y + sin(a0) * lr)
			var p1_top := Vector3(sq_center.x + cos(a1) * lr, ly1, sq_center.y + sin(a1) * lr)
			var p0_bot := Vector3(p0_top.x, ly0, p0_top.z)
			var p1_bot := Vector3(p1_top.x, ly0, p1_top.z)
			# Top wedge triangle (Godot CW outward +Y)
			st.set_color(l_top)
			st.set_normal(Vector3.UP)
			st.set_uv(Vector2(0.5, 0.5))
			st.add_vertex(ctr_top)
			st.set_uv(Vector2(0.0, 1.0))
			st.add_vertex(p0_top)
			st.set_uv(Vector2(1.0, 0.0))
			st.add_vertex(p1_top)
			# Side riser quad
			_push_bridge_quad(st, p0_bot, p1_bot, p1_top, p0_top, l_side)

	st.set_material(_market_cobble_material)
	var apron_mesh: ArrayMesh = st.commit()
	if apron_mesh == null or apron_mesh.get_surface_count() == 0:
		group["town_market_squares"] = 0
		_refresh_town_infra_summary(group)
		return true

	var sq_root := Node3D.new()
	sq_root.name = "MarketSquareRelief"
	var mi := MeshInstance3D.new()
	mi.name = "MarketSquareCobbleMesh"
	mi.mesh = apron_mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.layers |= GroundContacts.RECEIVER_LAYER
	for target_n: Node in [sq_root, mi]:
		target_n.set_meta("market_square_relief", true)
		target_n.set_meta("town_id", site_id)
		target_n.set_meta("dry_shell_only", true)
		target_n.set_meta("has_well_shell", true)
		target_n.set_meta("well_asset_id", well_id)
		target_n.set_meta("stall_count", int(counts.get("stalls", 0)))
		target_n.set_meta("bench_count", int(counts.get("benches", 0)))
		target_n.set_meta("lamp_count", int(counts.get("lamps", 0)))
		target_n.set_meta("notice_board_count", int(counts.get("notice_boards", 0)))
		target_n.set_meta("cobble_radius_m", cobble_r)
		target_n.set_meta("regional_role", "market_square_relief")
		target_n.set_meta("entry_id", "town_market_square_%s" % site_id)
		target_n.set_meta("hydrated_from", "procedural_infra")
		target_n.set_meta("fallback_resolved", false)
	sq_root.add_child(mi)

	group.root.add_child(sq_root)
	job.node = sq_root
	group["town_market_squares"] = 1
	_refresh_town_infra_summary(group)
	_visibility(sq_root)
	return true


static func col_stone_alt_or_curb(pal: Dictionary) -> Color:
	return _palette_color(pal, "stoneAlt", Color("7b7569"))


## Builds WP-MOD-3B cultural perimeter rural fences / orchard hedges along 2-4 curved
## arcs around town fringes (radius = town_radius * 0.68), strictly leaving >= 14m
## clearance gaps wherever any postroad enters/exits and keeping clear of all buildings.
func _build_town_perimeter_fences(
	group: Dictionary,
	site_meta: Dictionary,
	town_cfg: Dictionary,
	road_segments: Array,
	sample_ground: Callable = Callable()
) -> Dictionary:
	var site_id: String = str(site_meta.get("id", group.root.name))
	var center := Vector2(float(site_meta.get("x", 0.0)), float(site_meta.get("z", 0.0)))
	var town_radius: float = float(site_meta.get("radius_m", 112.0))
	var arc_radius: float = town_radius * 0.68 # Strictly within 0.62..0.76
	var culture_id: String = str(town_cfg.get("cultureId", ModularSpanAssembler.normalize_culture_id(str(site_meta.get("biome_id", site_id)))))
	var fence_style: String = str(town_cfg.get("fenceStyle", "timber_split_rail"))
	var is_pilot: bool = site_id == "town_caravan_crossing"
	var max_arcs: int = int(town_cfg.get("fenceMaxArcs", 2 if is_pilot else 4))
	var max_arc_len_m: float = float(town_cfg.get("fenceMaxArcLengthM", 26.0 if is_pilot else 44.0))
	var ground_cb: Callable = sample_ground if sample_ground.is_valid() else _ground

	# Collect town building/market-square/farm-field exclusions to avoid overlap
	var bld_points: Array[Vector2] = []
	for lot_v: Variant in (group.get("jobs", []) as Array):
		if lot_v is Dictionary:
			var ld: Dictionary = lot_v as Dictionary
			if str(ld.get("role", "")) in BUILDINGS and ld.get("point", null) is Vector2:
				bld_points.append(ld["point"] as Vector2)
	var axis_ang: float = Plan.settlement_axis(center, road_segments).angle()
	var farm_rects: Array[Rect2] = Plan.farm_fields(site_meta)
	var sq_info: Dictionary = Plan.settlement_market_square(site_meta, road_segments)
	var sq_enabled: bool = bool(sq_info.get("enabled", false))
	var sq_center: Vector2 = sq_info.get("center", Vector2.INF) as Vector2
	var sq_radius: float = float(sq_info.get("radius_m", 0.0))

	# Sample 60 angular steps around the town fringe (6 deg spacing ~ 7.5..9.0m chord)
	const SAMPLES: int = 60
	var valid_pts: Array = []
	valid_pts.resize(SAMPLES)
	var valid_mask: PackedByteArray = PackedByteArray()
	valid_mask.resize(SAMPLES)

	for i: int in range(SAMPLES):
		var ang: float = float(i) * (TAU / float(SAMPLES))
		var pt := center + Vector2(cos(ang), sin(ang)) * arc_radius
		valid_mask[i] = 0
		valid_pts[i] = Vector3.ZERO
		if not _outside.call(pt):
			continue
		# Strictly >= 14m total road opening (>= 9.5m clearance outside carriageway edge -> >= 26m gap!)
		if _near_road(pt, 9.5):
			continue
		var near_bld: bool = false
		for bp: Vector2 in bld_points:
			if pt.distance_to(bp) < 12.5:
				near_bld = true
				break
		if near_bld:
			continue
		if sq_enabled and sq_center.is_finite() and pt.distance_to(sq_center) < sq_radius + 4.5:
			continue
		var local_p: Vector2 = (pt - center).rotated(-axis_ang)
		var in_farm: bool = false
		for fr: Rect2 in farm_rects:
			if fr.grow(3.5).has_point(local_p):
				in_farm = true
				break
		if in_farm:
			continue
		var g: Dictionary = ground_cb.call(pt.x, pt.y)
		if bool(g.get("pending", false)):
			return {"ok": false, "pending": true, "node": null, "span_count": 0}
		if not Plan.dry_site(g, 24.0, 0.10):
			continue
		valid_pts[i] = Vector3(pt.x, float(g.get("height_m", 0.0)), pt.y)
		valid_mask[i] = 1

	# Extract contiguous valid angular runs (handle circular wraparound cleanly)
	var start_gap: int = -1
	for i: int in range(SAMPLES):
		if valid_mask[i] == 0:
			start_gap = i
			break
	var runs: Array = []
	if start_gap == -1:
		# Entire ring open: split into 4 balanced 9-sample arcs separated by natural pedestrian openings
		for q: int in range(4):
			var run_q: Array[Vector3] = []
			for k: int in range(8):
				run_q.append(valid_pts[(q * 15 + k) % SAMPLES] as Vector3)
			runs.append(run_q)
	else:
		var cur_run: Array[Vector3] = []
		for off: int in range(1, SAMPLES + 1):
			var idx: int = (start_gap + off) % SAMPLES
			if valid_mask[idx] == 1:
				cur_run.append(valid_pts[idx] as Vector3)
			else:
				if cur_run.size() >= 3:
					runs.append(cur_run)
				cur_run = []
		if cur_run.size() >= 3:
			runs.append(cur_run)

	# Subdivide very long contiguous runs (> max_arc_len_m) so arcs stay graceful and bounded (2-4 arcs)
	var candidate_arcs: Array = []
	for run_v: Variant in runs:
		var run: Array[Vector3] = run_v as Array[Vector3]
		var total_len: float = 0.0
		for j: int in range(1, run.size()):
			total_len += Vector2(run[j].x - run[j - 1].x, run[j].z - run[j - 1].z).length()
		if total_len < 14.0:
			continue
		if total_len <= max_arc_len_m:
			candidate_arcs.append(run)
		else:
			# Split long run into 2 clean arcs with a ~12m rural footpath gap between them
			var mid_idx: int = run.size() / 2
			var left_arc: Array[Vector3] = []
			for j: int in range(0, maxi(0, mid_idx - 1)):
				left_arc.append(run[j])
			var right_arc: Array[Vector3] = []
			for j: int in range(mini(run.size(), mid_idx + 2), run.size()):
				right_arc.append(run[j])
			for sub_arc: Array[Vector3] in [left_arc, right_arc]:
				if sub_arc.size() >= 3:
					var trimmed: Array[Vector3] = [sub_arc[0]]
					var acc_l: float = 0.0
					for j: int in range(1, sub_arc.size()):
						acc_l += Vector2(sub_arc[j].x - sub_arc[j - 1].x, sub_arc[j].z - sub_arc[j - 1].z).length()
						trimmed.append(sub_arc[j])
						if acc_l >= max_arc_len_m:
							break
					if acc_l >= 14.0:
						candidate_arcs.append(trimmed)

	if candidate_arcs.is_empty():
		return {"ok": true, "pending": false, "node": null, "span_count": 0}

	# Select up to max_arcs evenly distributed around the town perimeter
	var chosen_arcs: Array = []
	if candidate_arcs.size() <= max_arcs:
		chosen_arcs = candidate_arcs
	else:
		for ai: int in range(max_arcs):
			var pick_idx: int = int(floor(float(ai) * float(candidate_arcs.size()) / float(max_arcs)))
			chosen_arcs.append(candidate_arcs[pick_idx])

	var kit_spec: Dictionary = ModularSpanAssembler.build_cultural_kit(
		"fence_span",
		culture_id,
		{"barrier_style": fence_style}
	)
	var fence_sampler := func(px: float, pz: float) -> Dictionary:
		var g: Variant = ground_cb.call(px, pz)
		if g is Dictionary and not bool((g as Dictionary).get("pending", false)):
			var hy: float = float((g as Dictionary).get("height_m", NAN))
			if is_finite(hy):
				return {"height_m": hy}
		return {"height_m": float(site_meta.get("elevation_m", 0.0))}

	var fences_root := Node3D.new()
	fences_root.name = "PerimeterFences"
	fences_root.set_meta("regional_role", "perimeter_fence")
	fences_root.set_meta("entry_id", "town_perimeter_fences_%s" % site_id)
	fences_root.set_meta("hydrated_from", "procedural_infra")
	fences_root.set_meta("fallback_resolved", false)
	fences_root.set_meta("town_id", site_id)
	fences_root.set_meta("culture_id", culture_id)
	fences_root.set_meta("fence_style", fence_style)

	var mounted_spans: int = 0
	var fence_nodes: Array = group.get("fence_nodes", []) as Array
	for ai: int in range(chosen_arcs.size()):
		var arc_v: Array[Vector3] = chosen_arcs[ai] as Array[Vector3]
		var pts := PackedVector3Array()
		for p3: Vector3 in arc_v:
			pts.append(p3)
		if pts.size() < 2:
			continue
		var assembled: Dictionary = ModularSpanAssembler.assemble_span(
			kit_spec,
			pts,
			fence_sampler,
			{
				"name": "TownFence_%s_%d" % [site_id, ai],
				"hydrator": _hydrator,
				"surface_style_hint": culture_id,
			}
		)
		var span_node: Node3D = assembled.get("node", null) as Node3D
		if bool(assembled.get("ok", false)) and span_node != null:
			span_node.set_meta("town_id", site_id)
			span_node.set_meta("culture_id", culture_id)
			span_node.set_meta("fence_style", fence_style)
			span_node.set_meta("regional_role", "perimeter_fence")
			span_node.set_meta("hydrated_from", "procedural_infra")
			span_node.set_meta("fallback_resolved", false)
			fences_root.add_child(span_node)
			fence_nodes.append(span_node)
			mounted_spans += 1
		elif span_node != null:
			ModularSpanAssembler.teardown_span(span_node)

	if mounted_spans == 0:
		fences_root.free()
		return {"ok": true, "pending": false, "node": null, "span_count": 0}

	fences_root.set_meta("span_count", mounted_spans)
	group["fence_nodes"] = fence_nodes
	group.root.add_child(fences_root)
	_visibility(fences_root)
	return {"ok": true, "pending": false, "node": fences_root, "span_count": mounted_spans}


func _mount_town_perimeter_fences_job(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var site: Dictionary = job.get("site", {}) as Dictionary
	var site_id: String = str(site.get("id", group.root.name))
	var town_cfg: Dictionary = job.get("town_config", _secondary_towns_cfg.get(site_id, {})) as Dictionary
	var res: Dictionary = _build_town_perimeter_fences(group, site, town_cfg, _sections, sample_ground)
	if bool(res.get("pending", false)):
		return false
	var fnode: Node3D = res.get("node", null) as Node3D
	job.node = fnode
	group["town_perimeter_fences"] = int(res.get("span_count", 0))
	_refresh_town_infra_summary(group)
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
	var steps := ceili(BRIDGE_MAX_SPAN_M)
	var max_water := -INF
	var min_bed := INF
	for i: int in range(1, steps + 1):
		var dist_m: float = float(i)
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


## WP-MOD-3: Returns canonical culture-matched modular bridge kit spec for
## SeedModularSpanAssembler (0.0625m pitch, half_pier_symmetric, hollow passable
## arches, and non-stretched stacked grounded piers reaching >= 1.5m below bed).
static func build_modular_bridge_kit(biome_id: String, road_width_m: float = 8.0) -> Dictionary:
	var kit_id: String = "kit_greyharbor_stone"
	var culture_id: String = "greyharbor"
	var style_hint: String = "greyharbor_stone"
	match biome_id:
		"terracotta_canyon", "basalt_gorge":
			kit_id = "kit_ironvein_basalt_iron"
			culture_id = "ironvein"
			style_hint = "ironvein_basalt"
		"alpine_snowpeak", "highland_steppe":
			kit_id = "kit_frostgate_granite_timber"
			culture_id = "frostgate"
			style_hint = "frostgate_granite"
		"whispering_forest":
			kit_id = "kit_whitebirch_timber_jade"
			culture_id = "whitebirch"
			style_hint = "whitebirch_timber"
		"wildflower_meadow", "marsh_fen":
			kit_id = "kit_dawncrest_marble"
			culture_id = "dawncrest"
			style_hint = "dawncrest_marble"
		_:
			kit_id = "kit_greyharbor_stone"
			culture_id = "greyharbor"
			style_hint = "greyharbor_stone"

	var highway: bool = road_width_m >= 7.8
	var profile_id: String = "brg_highway_8m" if highway else "brg_road_6m"
	var mid_span_m: float = 8.0 if highway else 6.0
	var half_mid: float = mid_span_m * 0.5
	var width_m: float = 10.0 if highway else 8.0
	var half_w: float = width_m * 0.5
	var clear_w: float = 8.0 if highway else 6.0
	var half_cw: float = clear_w * 0.5
	var deck_y: float = 3.0 if highway else 2.5
	var deck_bot: float = deck_y - 0.625
	var parapet_top: float = deck_y + (1.125 if highway else 1.0)
	var pier_half_x: float = 1.0 if highway else 0.75
	var arch_x: float = half_mid - pier_half_x
	var center_span_m: float = 12.0
	var half_center: float = center_span_m * 0.5
	var center_arch_x: float = half_center - pier_half_x
	var deck_kind: String = "bridge_deck_timber" if culture_id == "whitebirch" else "bridge_deck_masonry"
	var pier_prof: String = "pier_cutwater_stone_2m"

	var abutment := {
		"entry_id": "mod_brg_%s_abutment_4m" % culture_id,
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "abutment_start",
		"profileId": profile_id,
		"spanM": 4.0,
		"widthM": width_m,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": clear_w,
		"pierExtenderId": "mod_brg_%s_pier_shaft_4m" % culture_id,
		"pierFootId": "mod_brg_%s_pier_foot" % culture_id,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": profile_id, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [2.0, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": profile_id, "deckY": deck_y},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [2.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": pier_half_x * 2.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "abut_deck", "min": [-2.0, deck_bot, -half_cw], "max": [2.0, deck_y, half_cw], "surfaceKind": deck_kind},
		],
		"solidColliders": [
			{"id": "abut_base", "min": [-2.0, 0.0, -half_w], "max": [2.0, deck_bot, half_w]},
			{"id": "parapet_n", "min": [-2.0, deck_y, -half_w], "max": [2.0, parapet_top, -half_cw]},
			{"id": "parapet_s", "min": [-2.0, deck_y, half_cw], "max": [2.0, parapet_top, half_w]},
		],
		"hollowClearances": [],
	}

	var mid_span := {
		"entry_id": "mod_brg_%s_arch_%dm" % [culture_id, int(mid_span_m)],
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "mid_span",
		"profileId": profile_id,
		"spanM": mid_span_m,
		"widthM": width_m,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": clear_w,
		"pierExtenderId": "mod_brg_%s_pier_shaft_4m" % culture_id,
		"pierFootId": "mod_brg_%s_pier_foot" % culture_id,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-half_mid, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": profile_id, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [half_mid, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": profile_id, "deckY": deck_y},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-half_mid, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": pier_half_x * 2.0, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [half_mid, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": pier_half_x * 2.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "roadway_deck", "min": [-half_mid, deck_bot, -half_cw], "max": [half_mid, deck_y, half_cw], "surfaceKind": deck_kind},
		],
		"solidColliders": [
			{"id": "parapet_n", "min": [-half_mid, deck_y, -half_w], "max": [half_mid, parapet_top, -half_cw]},
			{"id": "parapet_s", "min": [-half_mid, deck_y, half_cw], "max": [half_mid, parapet_top, half_w]},
			{"id": "pier_half_w", "min": [-half_mid, 0.0, -half_w], "max": [-arch_x, deck_bot, half_w]},
			{"id": "pier_half_e", "min": [arch_x, 0.0, -half_w], "max": [half_mid, deck_bot, half_w]},
		],
		"hollowClearances": [
			{"id": "arch_underpass", "min": [-arch_x, 0.0, -half_w], "max": [arch_x, deck_bot, half_w], "kind": "river_or_road"},
		],
	}

	var center_arch := {
		"entry_id": "mod_brg_%s_nav_center_12m" % culture_id,
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "center_feature",
		"profileId": profile_id,
		"spanM": center_span_m,
		"widthM": width_m,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": clear_w,
		"pierExtenderId": "mod_brg_%s_pier_shaft_4m" % culture_id,
		"pierFootId": "mod_brg_%s_pier_foot" % culture_id,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-half_center, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": profile_id, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [half_center, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": profile_id, "deckY": deck_y},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-half_center, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": pier_half_x * 2.0, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [half_center, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": pier_half_x * 2.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "nav_deck", "min": [-half_center, deck_bot, -half_cw], "max": [half_center, deck_y, half_cw], "surfaceKind": deck_kind},
		],
		"solidColliders": [
			{"id": "parapet_n", "min": [-half_center, deck_y, -half_w], "max": [half_center, parapet_top + 0.125, -half_cw]},
			{"id": "parapet_s", "min": [-half_center, deck_y, half_cw], "max": [half_center, parapet_top + 0.125, half_w]},
			{"id": "pier_half_w", "min": [-half_center, 0.0, -half_w], "max": [-center_arch_x, deck_bot, half_w]},
			{"id": "pier_half_e", "min": [center_arch_x, 0.0, -half_w], "max": [half_center, deck_bot, half_w]},
		],
		"hollowClearances": [
			{"id": "nav_grand_arch", "min": [-center_arch_x, 0.0, -half_w], "max": [center_arch_x, deck_bot, half_w], "kind": "navigation_channel"},
		],
	}

	var pier_shaft := {
		"entry_id": "mod_brg_%s_pier_shaft_4m" % culture_id,
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "pier_shaft",
		"profileId": pier_prof,
		"spanM": pier_half_x * 2.0,
		"widthM": width_m,
		"heightM": 4.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_pier_down", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "shaft_body", "min": [-pier_half_x, 0.0, -half_w], "max": [pier_half_x, 4.0, half_w]},
		],
		"hollowClearances": [],
	}

	var pier_foot := {
		"entry_id": "mod_brg_%s_pier_foot" % culture_id,
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "pier_foot",
		"profileId": pier_prof,
		"spanM": pier_half_x * 2.0 + 0.5,
		"widthM": width_m + 0.5,
		"heightM": 1.0,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"snapSockets": [],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "foot_collar", "min": [-(pier_half_x + 0.25), 0.0, -(half_w + 0.25)], "max": [pier_half_x + 0.25, 1.0, half_w + 0.25]},
		],
		"hollowClearances": [],
	}

	return {
		"kit_id": kit_id,
		"family": "bridge",
		"culture_id": culture_id,
		"surface_style_hint": style_hint,
		"pieces": {
			"abutment_start": abutment,
			"abutment_end": abutment,
			"mid_span": mid_span,
			"center_feature": center_arch,
			"pier_shaft": pier_shaft,
			"pier_foot": pier_foot,
		},
	}


## WP-MOD-3: Replaces flat vertex-colored SurfaceTool placeholder boxes with
## WP-MOD-1 SeedModularSpanAssembler across all 7 inter-capital postroads.
func _build_bridge_span(section: Dictionary, span_a: Vector2, span_b: Vector2,
		y_a: float, y_b: float, max_water_y: float, min_bed_y: float,
		half_w: float, span_idx: int, sample_ground: Callable, ownership_key: String = "") -> Node3D:
	var span_len: float = span_a.distance_to(span_b)
	if span_len < 2.2 or span_len > BRIDGE_MAX_SPAN_M + 32.0:
		return null
	var mid_xz: Vector2 = span_a.lerp(span_b, 0.5)
	var belt_info: Dictionary = Plan.resolve_biome_belt(mid_xz, _atlas)
	var biome_id: String = str(belt_info.get("biome_id", "wildflower_meadow"))
	var kit: Dictionary = build_modular_bridge_kit(biome_id, half_w * 2.0)
	var base_crown: float = clampf(span_len * 0.035, 0.40, 1.80)
	var mid_base_y: float = (y_a + y_b) * 0.5
	var water_clearance: float = (max_water_y + 2.50) - mid_base_y if is_finite(max_water_y) else 0.0
	var crown_m: float = clampf(maxf(base_crown, water_clearance), 0.35, minf(2.40, span_len * 0.052))
	var fallback_bed: float = min_bed_y if is_finite(min_bed_y) else (minf(y_a, y_b) - 4.0)

	var pier_sampler := func(px: float, pz: float) -> Dictionary:
		if sample_ground.is_valid():
			var g: Variant = sample_ground.call(px, pz)
			if g is Dictionary and not bool((g as Dictionary).get("pending", false)):
				var hy: float = float((g as Dictionary).get("height_m", NAN))
				if is_finite(hy):
					return {"height_m": hy, "water_surface_y_m": float((g as Dictionary).get("water_surface_y_m", NAN))}
		return {"height_m": fallback_bed, "water_surface_y_m": max_water_y}

	var route_id: String = str(section.get("route", "postroad"))
	var assembled: Dictionary = ModularSpanAssembler.assemble_span(
		kit,
		PackedVector3Array([Vector3(span_a.x, y_a, span_a.y), Vector3(span_b.x, y_b, span_b.y)]),
		pier_sampler,
		{
			"name": "ModularBridge_%s_%d" % [route_id, span_idx],
			"hydrator": _hydrator,
			"allow_center_feature": span_len >= 32.0,
			"camber_m": crown_m,
			"surface_style_hint": str(kit.get("surface_style_hint", "")),
		}
	)
	var bridge_root: Node3D = assembled.get("node", null) as Node3D
	if not bool(assembled.get("ok", false)) or bridge_root == null:
		if bridge_root != null:
			ModularSpanAssembler.teardown_span(bridge_root)
		return null

	var diag: Dictionary = assembled.get("diagnostics", {}) as Dictionary
	bridge_root.set_meta("route", route_id)
	bridge_root.set_meta("bridge_span_m", span_len)
	bridge_root.set_meta("bridge_kit_id", str(kit.get("kit_id", "")))
	bridge_root.set_meta("bridge_culture", str(kit.get("culture_id", "")))
	bridge_root.set_meta("bridge_kind", "modular_span_%s" % str(kit.get("culture_id", "stone")))
	bridge_root.set_meta("bridge_pier_count", int(diag.get("pier_count", 0)))
	bridge_root.set_meta("bridge_draw_calls", int(diag.get("visual_draw_calls", 0)))
	bridge_root.set_meta("bridge_ownership_key", ownership_key)
	bridge_root.set_meta("modular_bridge", true)
	return bridge_root


func _has_nearby_mounted_bridge(route_id: String, span_mid: Vector2, own_group_id: String, min_sep_m: float = 28.0) -> bool:
	for bkey: String in _mounted_bridge_keys.keys():
		var rec: Variant = _mounted_bridge_keys[bkey]
		if not (rec is Dictionary):
			continue
		var d: Dictionary = rec as Dictionary
		if str(d.get("group", "")) == own_group_id:
			continue
		if str(d.get("route", "")) == route_id and span_mid.distance_to(d.get("mid", Vector2.INF) as Vector2) < min_sep_m:
			return true
	return false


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

	# Detect genuine river/ravine gaps bounded by dry abutments and span them
	# with WP-MOD-3 SeedModularSpanAssembler (owned deterministically by the
	# road section containing span_mid_xz to eliminate chunk-border duplicates).
	var pending_bridges: Array[Node3D] = []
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
				for b_n: Node3D in pending_bridges:
					ModularSpanAssembler.teardown_span(b_n)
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
				for b_n: Node3D in pending_bridges:
					ModularSpanAssembler.teardown_span(b_n)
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
		# Deterministic chunk-midpoint ownership: accept the section nearest span_mid_xz
		# (with tolerance across 32m section seams & polyline vertices) and deduplicate
		# via _mounted_bridge_keys so every river/ravine mounts EXACTLY 1 unbroken bridge!
		var span_mid: Vector2 = span_a.lerp(span_b, 0.5)
		var u_mid: float = (span_mid - section.a).dot(sec_dir) / maxf(section_len, 0.01)
		if (dist_before > 0.0 or dist_after > 0.0) and (u_mid < -0.35 or u_mid > 1.35):
			continue
		var owner_gid_check: String = str(section.get("group", section.get("id", "")))
		var route_str: String = str(section.get("route", ""))
		if _has_nearby_mounted_bridge(route_str, span_mid, owner_gid_check, maxf(24.0, total_span * 0.45)):
			continue
		var bridge_key: String = "%s|%d|%d" % [route_str, int(round(span_mid.x / 16.0)), int(round(span_mid.y / 16.0))]
		var b_node: Node3D = _build_bridge_span(section, span_a, span_b, y_a, y_b,
			gap_max_water, gap_min_bed, half_w, bridge_idx, sample_ground, bridge_key)
		if b_node != null:
			b_node.set_meta("bridge_mid_xz", span_mid)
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
	var owner_group_id: String = str(section.get("group", section.get("id", "")))
	group["bridge_piers"] = 0
	for b_node: Node3D in pending_bridges:
		var bkey: String = str(b_node.get_meta("bridge_ownership_key", ""))
		if not bkey.is_empty():
			_mounted_bridge_keys[bkey] = {
				"group": owner_group_id,
				"route": str(section.get("route", "")),
				"mid": b_node.get_meta("bridge_mid_xz", Vector2.ZERO),
			}
		group.root.add_child(b_node)
		group.bridge_nodes.append(b_node)
		group.bridges += 1
		group["bridge_piers"] = int(group.get("bridge_piers", 0)) + int(b_node.get_meta("bridge_pier_count", 0))
		_visibility(b_node)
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
	_teardown_group_bridge_nodes(group)
	group["bridge_piers"] = 0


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
	var bridge_piers := 0
	var scenes := 0
	var vignettes := 0
	var verge_props := 0
	var vignette_props := 0
	var adaptive_plinths := 0
	var ground_fusion_buildings := 0
	var seam_decal_buildings := 0
	var town_gates := 0
	var town_market_squares := 0
	var town_perimeter_fences := 0
	var town_plinths := 0
	var rejected := 0
	var rejected_lots := []
	var crossings_without_bearing := 0
	var vignette_archetypes: Dictionary = {}
	for key: String in _groups:
		var group: Dictionary = _groups[key]
		if group.kind in ["capital", "town"] and group.buildings > 0:
			sites.append(key)
		elif group.kind in ["village", "post_station", "camp"] and group.assets > 0:
			procedural_sites.append(key)
		if group.kind == "wilderness" and group.assets > 0:
			scenes += 1
		if group.kind == "vignette" and group.assets > 0:
			vignettes += 1
			var arch: String = str(group.get("vignette_archetype", ""))
			if not arch.is_empty():
				vignette_archetypes[arch] = int(vignette_archetypes.get(arch, 0)) + 1
		if group.paving > 0:
			roads += 1
		bridges += int(group.get("bridges", 0))
		bridge_piers += int(group.get("bridge_piers", 0))
		verge_props += int(group.get("verge_props", 0))
		vignette_props += int(group.get("vignette_props", 0))
		adaptive_plinths += int(group.get("adaptive_plinths", 0))
		ground_fusion_buildings += int(group.get("ground_fusion_buildings", 0))
		seam_decal_buildings += int(group.get("seam_decal_buildings", 0))
		town_gates += int(group.get("town_gates", 0))
		town_market_squares += int(group.get("town_market_squares", 0))
		town_perimeter_fences += int(group.get("town_perimeter_fences", 0))
		if group.kind == "town":
			town_plinths += int(group.get("adaptive_plinths", 0))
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
		"road_sections": roads, "bridge_spans": bridges, "bridge_piers": bridge_piers,
		"river_sections": _water.size(),
		"verge_props": verge_props, "interstitial_vignettes": vignettes,
		"vignette_props": vignette_props, "vignette_archetypes": vignette_archetypes,
		"adaptive_plinths": adaptive_plinths, "ground_fusion_buildings": ground_fusion_buildings,
		"seam_decal_buildings": seam_decal_buildings,
		"town_gates": town_gates, "town_market_squares": town_market_squares,
		"town_perimeter_fences": town_perimeter_fences, "town_plinths": town_plinths,
		"postroad_relief_owned": is_postroad_relief_owned(),
		"wild_scenes": scenes, "groups": _groups.size(),
		"pending": _queue.size() + _wild_cells.size() + _vignette_cells.size(), "rejected": rejected, "rejected_lots": rejected_lots,
		"crossings_without_bearing": crossings_without_bearing, "missing": _missing.keys(),
		"round5_catalog_missing": _round5_catalog.get("missing", PackedStringArray()), "ecology": _ecotone.status(),
		"town_precincts": _town_precinct_summary.duplicate(true),
		"town_precinct_pending": _town_precinct_pending_ids.size(),
		"town_precinct_interactables": _town_precinct_interactables.size()}
