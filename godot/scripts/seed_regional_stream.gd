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
const GroundMaterial = preload("res://scripts/seed_ground_material.gd")
const MeshUploader = preload("res://scripts/terrain_services/terrain_mesh_uploader.gd")
const TerracePlan = preload("res://scripts/seed_terrace_plan.gd")
const WaterDomainRenderer = preload("res://scripts/seed_water_domain_renderer.gd")
const WorldgenConfig = preload("res://scripts/seed_worldgen_config.gd")
const FloraPolicy = preload("res://scripts/seed_flora_policy.gd")
const LayoutLib = preload("res://scripts/seed_layout_template_library.gd")
const ROAD_SHADER = preload("res://shaders/capital_cobble_relief.gdshader")
signal terrain_exclusions_changed(source_id: String, records: Array)

# Canonical 24-layer V2 surface kit indices (data/asset_standards/surface_binding.v2.json)
const V2_KIT_MEADOW: float = 0.0
const V2_KIT_SOIL: float = 1.0
const V2_KIT_SCREE: float = 2.0
const V2_KIT_ROCK: float = 3.0
const V2_KIT_DUFF: float = 4.0
const V2_KIT_MOSS: float = 4.0
const V2_KIT_SAND: float = 5.0
const V2_KIT_ASHLAR: float = 6.0
const V2_KIT_COBBLE: float = 8.0
const V2_KIT_COBBLE_RES: float = 8.0
const V2_KIT_CURB_STONE: float = 12.0
const V2_KIT_SIDEWALK_FLAG: float = 13.0
const V2_KIT_APRON_TILE: float = 14.0
const V2_KIT_PLAZA_STONE: float = 15.0
const V2_KIT_PLAZA_MOSAIC: float = 15.0
const V2_KIT_STAIR_TREAD: float = 18.0
const V2_KIT_BEATEN_DIRT: float = 20.0
const V2_KIT_RUTTED_EARTH: float = 20.0
const V2_KIT_GRAVEL: float = 21.0
const V2_KIT_GRAVEL_SHOULDER: float = 21.0
const V2_KIT_TRAIL_DUFF: float = 22.0
const V2_KIT_TIMBER_DECK: float = 22.0
const V2_KIT_MULCH_SOIL: float = 23.0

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
const FOOTPATH_ENTER_M := 260.0
const FOOTPATH_LEAVE_M := 315.0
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
const ALPINE_SNOWLINE_M: float = 178.0
const TOWN_ENCLOSURE_RADIUS_M: float = 48.0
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
var _lair_clearing_exclusions_registered: Dictionary = {}
var _exclusions_dirty_since := -1
var _ecotone := Ecotone.new()
var _pumps := 0
var _road_material: ShaderMaterial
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
var _footpath_specs: Array[Dictionary] = []
var _footpath_cells: Dictionary = {}
var _secondary_towns_cfg: Dictionary = {}
var _shadow_cutoff_cache: Dictionary = {}
var _settlement_terrace_cache: Dictionary = {}
var _assigned_settlement_variants: Dictionary = {}
var _assigned_lair_variants: Dictionary = {}
var _atlas_lairs: Dictionary = {}
var _atlas_lair_cells: Dictionary = {}
var _active_lair_groups: Dictionary = {}
var _on_lair_bind: Callable = Callable()
var _on_lair_unbind: Callable = Callable()
var _bound_lair_ids: Dictionary = {}
var _resolved_lair_sites: Dictionary = {}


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
	_road_material = null
	_shadow_cutoff_cache.clear()
	_settlement_terrace_cache.clear()
	_footpath_specs.clear()
	_footpath_cells.clear()
	_assigned_settlement_variants.clear()
	_assigned_lair_variants.clear()
	_atlas_lairs.clear()
	_atlas_lair_cells.clear()
	_active_lair_groups.clear()
	_unbind_all_lairs(true)
	_resolved_lair_sites.clear()
	LayoutLib.release()


func set_lair_ecology_hooks(on_bind: Callable, on_unbind: Callable) -> void:
	_on_lair_bind = on_bind
	_on_lair_unbind = on_unbind


func _unbind_all_lairs(despawn: bool = true) -> void:
	if _bound_lair_ids.is_empty():
		return
	var bound_keys: Array = _bound_lair_ids.keys()
	_bound_lair_ids.clear()
	if _on_lair_unbind.is_valid():
		for lid_v: Variant in bound_keys:
			var lid_s: String = str(lid_v).strip_edges()
			if not lid_s.is_empty():
				_on_lair_unbind.call(lid_s, despawn)


func sample_lair_floor_y(wx: float, wz: float) -> Dictionary:
	if not (is_finite(wx) and is_finite(wz)) or _active_lair_groups.is_empty():
		return {"found": false, "y": 0.0}
	var pt := Vector2(wx, wz)
	for gid_v: Variant in _active_lair_groups.keys():
		var gid: String = str(gid_v)
		var lrec: Dictionary = _active_lair_groups[gid] as Dictionary
		var gctr: Vector2 = lrec.get("center", Vector2.INF) as Vector2
		var clr_r: float = float(lrec.get("clearing_radius_m", 22.0))
		if not gctr.is_finite() or pt.distance_to(gctr) > clr_r + 4.0:
			continue
		if not _groups.has(gid):
			continue
		var grp: Dictionary = _groups[gid] as Dictionary
		var fy: float = _sample_lair_floor_y(grp, wx, wz)
		if is_finite(fy):
			return {"found": true, "y": fy, "lair_id": gid}
	return {"found": false, "y": 0.0}


func _resolve_suitable_lair_center(lair_id: String, anchor_xz: Vector2, clearing_r: float = 22.0) -> Dictionary:
	var clean_id: String = lair_id.strip_edges()
	if not clean_id.is_empty() and _resolved_lair_sites.has(clean_id):
		return (_resolved_lair_sites[clean_id] as Dictionary)
	# Use single-column synchronous `_ground` (~24 us/query) rather than `_ground_streamed`
	# so multi-ring site search never queues dozens of full 64x64m ColumnTile worker jobs.
	var sample_ground: Callable = _ground if _ground.is_valid() else _ground_streamed
	if not sample_ground.is_valid():
		return {"found": true, "pending": false, "xz": anchor_xz, "y": 0.0}
	var eff_r: float = maxf(clearing_r, 16.0)
	var validate_fn := func(cand_xz: Vector2) -> bool:
		return _is_lair_clear_of_civilized_sites(cand_xz, maxf(eff_r, 26.0), clean_id) and not _near_road(cand_xz, eff_r * 0.45)
	var res: Dictionary = Plan.find_suitable_lair_site(anchor_xz, eff_r, sample_ground, 15.0, 1.0, 2.8, validate_fn)
	if bool(res.get("pending", false)):
		return res
	if not clean_id.is_empty():
		_resolved_lair_sites[clean_id] = res
	return res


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


func is_postroad_relief_owned(route_id: String = "", world_xz: Vector2 = Vector2.INF) -> bool:
	if _postroad_relief_owned:
		if _postroad_relief_routes.is_empty() or route_id.is_empty():
			return true
		return _postroad_relief_routes.has(route_id)
	if not _postroad_relief_auto_detect:
		return false
	return _has_live_postroad_relief_owner(route_id, world_xz)


static func _relief_child_covers_xz(node: Node, world_xz: Vector2, pad_m: float = 20.0) -> Dictionary:
	var has_mesh: bool = false
	var covers: bool = not world_xz.is_finite()
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur == null or not is_instance_valid(cur):
			continue
		if cur is Node3D and not (cur as Node3D).visible:
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null and mi.mesh.get_surface_count() > 0:
				has_mesh = true
				if world_xz.is_finite():
					var aabb: AABB = mi.get_aabb()
					var xf: Transform3D = mi.global_transform if mi.is_inside_tree() else mi.transform
					var world_aabb: AABB = xf * aabb
					var min_x: float = world_aabb.position.x - pad_m
					var max_x: float = world_aabb.end.x + pad_m
					var min_z: float = world_aabb.position.z - pad_m
					var max_z: float = world_aabb.end.z + pad_m
					if world_xz.x >= min_x and world_xz.x <= max_x and world_xz.y >= min_z and world_xz.y <= max_z:
						covers = true
						return {"has_mesh": true, "covers": true}
		for ch: Node in cur.get_children():
			stack.append(ch)
	return {"has_mesh": has_mesh, "covers": has_mesh and covers}


func _has_live_postroad_relief_owner(route_id: String, world_xz: Vector2 = Vector2.INF) -> bool:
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
		# Never suppress GradedRoad when LiveWildernessPostRoadRelief has zero rendered chunks!
		if relief_root.get_child_count() == 0:
			continue
		for child: Node in relief_root.get_children():
			if child == null or not is_instance_valid(child):
				continue
			if child is Node3D and not (child as Node3D).visible:
				continue
			var cid: String = str(child.get_meta("road_id", child.get_meta("route", ""))).strip_edges()
			if not route_id.is_empty() and not cid.is_empty() and cid != route_id:
				continue
			var cov: Dictionary = _relief_child_covers_xz(child, world_xz, 20.0)
			if bool(cov.get("covers", false)):
				return true
	return false


func _teardown_capital_mount_node(mp_root: Node3D) -> void:
	if mp_root == null or not is_instance_valid(mp_root):
		return
	if mp_root.has_meta("v5_capital_mount_key"):
		var children: Array[Node] = mp_root.get_children()
		for ch: Node in children:
			if ch is Node3D and is_instance_valid(ch):
				MasterplanHydrator.teardown_scene(ch as Node3D)
	MasterplanHydrator.teardown_scene(mp_root)


func _cleanup_capital_masterplans() -> void:
	for rec: Dictionary in _groups.values():
		var mp_root: Node3D = rec.get("masterplan_root", null) as Node3D
		if mp_root != null and is_instance_valid(mp_root):
			_teardown_capital_mount_node(mp_root)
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
		if cur.has_meta("water_material"):
			cur.remove_meta("water_material")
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


static func _is_above_alpine_snowline(y_m: float, biome_id: String = "") -> bool:
	if not is_finite(y_m):
		return false
	return y_m >= ALPINE_SNOWLINE_M or (biome_id == "alpine_snowpeak" and y_m >= 170.0)


static func _town_enclosure_radius_m(_site: Dictionary) -> float:
	return TOWN_ENCLOSURE_RADIUS_M


static func _point_in_wetland_pools(pt: Vector2, pools: Array, pad_m: float = 0.0) -> bool:
	for p_v: Variant in pools:
		if not (p_v is Dictionary):
			continue
		var pd: Dictionary = p_v as Dictionary
		var ctr: Vector2 = pd.get("center", Vector2.INF) as Vector2
		if not ctr.is_finite():
			continue
		var rx: float = maxf(float(pd.get("rx", 6.0)) + pad_m, 0.5)
		var rz: float = maxf(float(pd.get("rz", 5.0)) + pad_m, 0.5)
		var ang: float = float(pd.get("angle", 0.0))
		var loc: Vector2 = (pt - ctr).rotated(-ang)
		var nx: float = loc.x / rx
		var nz: float = loc.y / rz
		if nx * nx + nz * nz <= 1.0:
			return true
	return false


func _teardown_group_fence_nodes(group: Dictionary) -> void:
	var f_nodes: Array = group.get("fence_nodes", []) as Array
	for f_v: Variant in f_nodes:
		if f_v != null and is_instance_valid(f_v) and f_v is Node:
			var fn: Node = f_v as Node
			if bool(fn.get_meta("modular_span", false)):
				ModularSpanAssembler.teardown_span(fn)
			else:
				_release_node_resources_recursive(fn)
				if fn.get_parent() != null:
					fn.get_parent().remove_child(fn)
				fn.free()
	f_nodes.clear()
	var holder_v: Variant = group.get("root", null)
	if holder_v != null and is_instance_valid(holder_v) and holder_v is Node3D:
		var holder: Node3D = holder_v as Node3D
		var pf: Node = holder.get_node_or_null("PerimeterFences")
		if pf != null and is_instance_valid(pf):
			for ch: Node in pf.get_children():
				if ch != null and is_instance_valid(ch):
					if bool(ch.get_meta("modular_span", false)):
						ModularSpanAssembler.teardown_span(ch)
					else:
						_release_node_resources_recursive(ch)
						if ch.get_parent() != null:
							ch.get_parent().remove_child(ch)
						ch.free()
			_release_node_resources_recursive(pf)
			if pf.get_parent() != null:
				pf.get_parent().remove_child(pf)
			pf.free()
	group["town_perimeter_fences"] = 0


func _cleanup_group(key: String, rec: Dictionary) -> void:
	var mp_root: Node3D = rec.get("masterplan_root", null) as Node3D
	if mp_root != null and is_instance_valid(mp_root):
		_teardown_capital_mount_node(mp_root)
		rec["masterplan_root"] = null
	_teardown_group_bridge_nodes(rec)
	_teardown_group_fence_nodes(rec)
	_active_capital_masterplans.erase(key)
	_active_lair_groups.erase(key)
	var was_bound_lair: bool = _bound_lair_ids.erase(key)
	var is_lair_kind: bool = str(rec.get("kind", "")) in ["monster_lair", "camp"]
	if (was_bound_lair or is_lair_kind) and _on_lair_unbind.is_valid():
		_on_lair_unbind.call(key, true)
	_water.erase(key)
	rec["turnout_surface"] = null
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
	_footpath_specs.clear()
	_footpath_cells.clear()
	_site_lots.clear()
	_capital_masterplans.clear()
	_terrain_exclusions.clear()
	_exclusion_cells.clear()
	_prop_exclusion_cells.clear()
	_wild_plans.clear()
	_vignette_plans.clear()
	_surveyed_footings.clear()
	_lot_reservations.clear()
	_lair_clearing_exclusions_registered.clear()
	_verified_asset_cache.clear()
	_assigned_settlement_variants.clear()
	_assigned_lair_variants.clear()
	_atlas_lairs.clear()
	_atlas_lair_cells.clear()
	_active_lair_groups.clear()
	_unbind_all_lairs(true)
	_resolved_lair_sites.clear()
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
	_plan_wilderness_footpaths()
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
	_init_atlas_monster_lairs()
	Plan.compact_boot_caches()
	_shadow_cutoff_cache.clear()
	_settlement_terrace_cache.clear()
	var street_base: ShaderMaterial = GroundMaterial.street()
	if street_base != null:
		_road_material = street_base.duplicate() as ShaderMaterial
	else:
		_road_material = ShaderMaterial.new()
	_road_material.shader = ROAD_SHADER
	_road_material.set_shader_parameter("relief_strength", 0.86)
	_road_material.set_shader_parameter("moss_intensity", 0.45)
	_road_material.set_shader_parameter("wetness_global", 0.0)
	_road_material.set_shader_parameter("road_cross_section", true)
	terrain_exclusions_changed.emit("regional_atlas", _terrain_exclusions)
	set_process(false)


func _adjacent_settlement_variant_ids(center: Vector2, exclude_self_id: String = "", radius_m: float = 2400.0) -> Array[String]:
	var scored: Array[Dictionary] = []
	for key_v: Variant in _assigned_settlement_variants.keys():
		var sid: String = str(key_v)
		if sid == exclude_self_id:
			continue
		var rec: Dictionary = _assigned_settlement_variants[sid] as Dictionary
		var tid: String = str(rec.get("template_id", "")).strip_edges()
		if tid.is_empty():
			continue
		var other_c: Vector2 = rec.get("center", Vector2.INF) as Vector2
		var d: float = center.distance_to(other_c) if other_c.is_finite() else INF
		scored.append({"tid": tid, "d": d})
	scored.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return float(a["d"]) < float(b["d"]))
	var out: Array[String] = []
	for i: int in range(scored.size()):
		var row: Dictionary = scored[i]
		if float(row["d"]) <= radius_m or i < 4:
			var tid: String = str(row["tid"])
			if not out.has(tid):
				out.append(tid)
	return out


func _adjacent_lair_variant_ids(center: Vector2, exclude_self_id: String = "", radius_m: float = 1800.0, faction_id: String = "") -> Array[String]:
	var norm_fac: String = faction_id.strip_edges().to_lower()
	var scored: Array[Dictionary] = []
	for key_v: Variant in _assigned_lair_variants.keys():
		var lid: String = str(key_v)
		if lid == exclude_self_id:
			continue
		var rec: Dictionary = _assigned_lair_variants[lid] as Dictionary
		var tid: String = str(rec.get("template_id", "")).strip_edges()
		if tid.is_empty():
			continue
		if not norm_fac.is_empty():
			var rec_fac: String = str(rec.get("faction_id", "")).strip_edges().to_lower()
			if not rec_fac.is_empty() and rec_fac != norm_fac:
				continue
		var other_c: Vector2 = rec.get("center", Vector2.INF) as Vector2
		var d: float = center.distance_to(other_c) if other_c.is_finite() else INF
		scored.append({"tid": tid, "d": d})
	scored.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return float(a["d"]) < float(b["d"]))
	var out: Array[String] = []
	for i: int in range(scored.size()):
		var row: Dictionary = scored[i]
		if float(row["d"]) <= radius_m or i < 3:
			var tid: String = str(row["tid"])
			if not out.has(tid):
				out.append(tid)
				if not norm_fac.is_empty() and out.size() >= 3:
					break
	return out


func get_assigned_settlement_variants() -> Dictionary:
	return _assigned_settlement_variants.duplicate(true)


func get_assigned_lair_variants() -> Dictionary:
	return _assigned_lair_variants.duplicate(true)


func _is_lair_clear_of_civilized_sites(center: Vector2, lair_radius_m: float = 26.0, ignore_group_id: String = "") -> bool:
	if not center.is_finite():
		return false
	if _outside.is_valid() and not bool(_outside.call(center)):
		return false
	if _point_in_capital_masterplan(center):
		return false
	var eff_lair_r: float = maxf(lair_radius_m, 22.0)
	var min_buffer_m: float = eff_lair_r + 35.0
	for site_v: Variant in (_atlas.get("sites", []) as Array):
		if not (site_v is Dictionary):
			continue
		var site: Dictionary = site_v as Dictionary
		var site_r: float = maxf(float(site.get("radius_m", 64.0)), 48.0)
		var sxz := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
		if center.distance_to(sxz) < site_r + min_buffer_m:
			return false
	# Check procedural civilized settlements (villages, hamlets, post stations, towns)
	var cell := _grid(center)
	var span := ceili((min_buffer_m + 120.0) / CELL_M)
	for cz: int in range(cell.y - span, cell.y + span + 1):
		for cx: int in range(cell.x - span, cell.x + span + 1):
			for s_v: Variant in (_procedural_settlement_cells.get(Vector2i(cx, cz), []) as Array):
				if not (s_v is Dictionary):
					continue
				var s: Dictionary = s_v as Dictionary
				var stier: String = str(s.get("tier", "")).to_lower()
				if stier in ["camp", "monster_lair"]:
					continue
				var sr: float = maxf(float(s.get("radius_m", 48.0)), 36.0)
				if center.distance_to(Vector2(float(s.get("x", 0.0)), float(s.get("z", 0.0)))) < sr + min_buffer_m:
					return false
	# Check active live non-lair settlements and civilized farmstead/observatory vignettes
	for gkey_v: Variant in _groups.keys():
		var gkey: String = str(gkey_v)
		if gkey == ignore_group_id:
			continue
		var grp: Dictionary = _groups[gkey] as Dictionary
		var gkind: String = str(grp.get("kind", ""))
		var gctr: Vector2 = grp.get("center", Vector2.INF) as Vector2
		if not gctr.is_finite():
			continue
		if gkind in ["capital", "town", "village", "post_station", "hamlet", "solo_outpost_shrine", "market_town", "fortified_town", "capital_district"]:
			if center.distance_to(gctr) < 48.0 + min_buffer_m:
				return false
		elif gkind == "vignette":
			if center.distance_to(gctr) < 24.0 + min_buffer_m:
				return false
	return true


func _near_monster_lair(point: Vector2, margin: float = 0.0) -> bool:
	if not point.is_finite():
		return false
	var cell := _grid(point)
	var span := ceili((margin + 36.0) / CELL_M)
	for cz: int in range(cell.y - span, cell.y + span + 1):
		for cx: int in range(cell.x - span, cell.x + span + 1):
			for camp_v: Variant in (_atlas_lair_cells.get(Vector2i(cx, cz), []) as Array):
				if not (camp_v is Dictionary):
					continue
				var camp: Dictionary = camp_v as Dictionary
				var c3: Vector3 = camp.get("center", Vector3.ZERO) as Vector3
				var clr_r: float = float(camp.get("camp_clearing_radius_m", camp.get("footprint_radius_m", 22.0)))
				if point.distance_to(Vector2(c3.x, c3.z)) < clr_r + margin:
					return true
	for lair_v: Variant in _active_lair_groups.values():
		if not (lair_v is Dictionary):
			continue
		var lrec: Dictionary = lair_v as Dictionary
		var gctr: Vector2 = lrec.get("center", Vector2.INF) as Vector2
		var clr_r: float = float(lrec.get("clearing_radius_m", 22.0))
		if gctr.is_finite() and point.distance_to(gctr) < clr_r + margin:
			return true
	return false


func _init_atlas_monster_lairs() -> void:
	_atlas_lairs.clear()
	_atlas_lair_cells.clear()
	if _atlas.is_empty():
		return
	var camps: Array[Dictionary] = Plan.monster_camps_for_atlas(_atlas, _seed_value)
	for camp: Dictionary in camps:
		var cid: String = str(camp.get("camp_id", "")).strip_edges()
		if cid.is_empty():
			continue
		var c3: Vector3 = camp.get("center", Vector3.ZERO) as Vector3
		var c2 := Vector2(c3.x, c3.z)
		var lair_r: float = float(camp.get("footprint_radius_m", 26.0))
		if not _is_lair_clear_of_civilized_sites(c2, lair_r):
			var relocated: bool = false
			for tries: int in range(1, 9):
				var ang: float = float(tries) * 0.785398 + float(abs(cid.hash()) % 7) * 0.31
				var cand: Vector2 = c2 + Vector2(cos(ang), sin(ang)) * (84.0 + float(tries) * 28.0)
				if _is_lair_clear_of_civilized_sites(cand, lair_r):
					c2 = cand
					camp["center"] = Vector3(cand.x, c3.y, cand.y)
					relocated = true
					break
			if not relocated:
				continue
		_atlas_lairs[cid] = camp
		var lvid: String = str(camp.get("lair_variant_id", ""))
		if not lvid.is_empty():
			_assigned_lair_variants[cid] = {
				"template_id": lvid,
				"center": c2,
				"faction_id": str(camp.get("lair_faction_id", "")),
				"biome": str(camp.get("biome_id", "")),
			}
		var cell: Vector2i = _grid(c2)
		if not _atlas_lair_cells.has(cell):
			_atlas_lair_cells[cell] = []
		(_atlas_lair_cells[cell] as Array).append(camp)


func _nearest_road_approach_dir(center: Vector2) -> Vector2:
	var best_d: float = INF
	var best_pt: Vector2 = Vector2.INF
	for sec: Dictionary in _sections:
		if bool(sec.get("river", false)):
			continue
		var cp: Vector2 = Geometry2D.get_closest_point_to_segment(center, sec.a as Vector2, sec.b as Vector2)
		var d: float = center.distance_to(cp)
		if d < best_d:
			best_d = d
			best_pt = cp
	if best_pt.is_finite() and best_d >= 1.5 and best_d <= 220.0:
		return (best_pt - center).normalized()
	var axis: Vector2 = Plan.settlement_axis(center, _sections)
	if axis.length_squared() >= 1e-4:
		return Vector2(-axis.y, axis.x).normalized()
	return Vector2(0.0, 1.0)


func _prepare_fallback_site_lots(site: Dictionary) -> Array:
	if _site_lots.has(site.id):
		return _site_lots[site.id]
	var site_center := Vector2(float(site.x), float(site.z))
	var adj_ids: Array[String] = _adjacent_settlement_variant_ids(site_center, str(site.id))
	var plan: Dictionary = Plan.settlement_plan(site, _sections, _seed_value, has_baked_ecology(), _round5_catalog.get("entries", {}), adj_ids)
	var assigned_vid: String = str(plan.get("layout_variant_id", ""))
	if not assigned_vid.is_empty():
		_assigned_settlement_variants[str(site.id)] = {
			"template_id": assigned_vid,
			"center": site_center,
			"tier": str(plan.get("layout_tier", "market_town")),
			"biome": str(site.get("biome_id", "")),
			"culture": str(plan.get("layout_culture", "")),
		}
	var lots: Array = plan.get("lots", []) as Array
	var town_cfg: Dictionary = plan.get("town_config", {}) as Dictionary
	for i in lots.size():
		lots[i].sequence = i
	var is_canyon_town: bool = site.kind == "town" and (
		str(site.get("biome_id", "")) == "terracotta_canyon"
		or str(plan.get("town_topology", "")) == "canyon_caravanserai_court"
	)
	if is_canyon_town:
		var warm_canyon_by_role: Dictionary = {
			"civic": ["c5_prem_golden_crust_brick_oven_bakery", "c8_shop_redbrick_hearth_bakery"],
			"market": ["c6_homeland_human_wheat_market_pavilion", "c8_str_spice_driedfruit_arcade"],
			"trade": ["c8_shop_redbrick_hearth_bakery", "c5_prem_golden_crust_brick_oven_bakery", "c8_str_spice_driedfruit_arcade"],
			"housing": ["c7_homeb_halfling_thatch_jam_kitchen", "c1_rural_shanty_thatch_lean_to_hovel", "c6_homeland_orc_hide_yurt_lodge", "c4_sk_prem_feltweaver_saddle_yurt_shop"],
			"watch": ["c6_homeland_human_postroad_stable", "c5_prem_golden_crust_brick_oven_bakery"],
			"stable": ["c6_homeland_human_postroad_stable", "c6_homeland_human_wheat_market_pavilion"],
		}
		var cool_canyon_ids: Array[String] = [
			"c4_sk_bld_caravan_camel_wool_exchange",
			"c6_guild_caravan_customs_hall",
			"c6_homeland_dwarf_copperfurnace_smithy",
			"c6_homeland_dwarf_ore_market_stall",
			"c1_rural_copperanvil_kiln_t_stonehouse",
			"c6_homeland_dwarf_greystone_house",
			"c7_town_granary_t1",
			"c7_town_housing_rowhouse_t2",
			"c9_blp_renewed_stone_watchtower",
			"c9_cap_iv_veinsilver_assay_vault",
			"c7_homeb_tiefling_cinder_spice_tavern",
			"c7_town_market_depot_t2",
		]
		var cool_canyon_tokens: Array[String] = [
			"greystone", "slate", "veinsilver", "customs_hall", "camel_wool_exchange",
			"basalt_dwelling", "renewed_stone_watchtower", "rowhouse_t2",
			"copperfurnace_smithy", "ore_market_stall", "kiln_t_stonehouse", "cinder_spice_tavern",
		]
		var site_h_canyon: int = abs(str(site.id).hash())
		for li: int in range(lots.size()):
			var clot: Dictionary = lots[li] as Dictionary
			if not (str(clot.get("role", "")) in BUILDINGS):
				continue
			var cur_e: String = str(clot.get("entry", ""))
			var cur_low: String = cur_e.to_lower()
			var needs_warm_roof: bool = cur_e in cool_canyon_ids
			if not needs_warm_roof:
				for tok: String in cool_canyon_tokens:
					if cur_low.contains(tok):
						needs_warm_roof = true
						break
			if not needs_warm_roof:
				continue
			var role_k: String = str(clot.get("role", "housing"))
			var pool_c: Array = warm_canyon_by_role.get(role_k, warm_canyon_by_role["housing"]) as Array
			for tries_c: int in range(pool_c.size()):
				var cand_c: String = str(pool_c[posmod(li + site_h_canyon + tries_c, pool_c.size())])
				if _is_verified_catalog_asset(cand_c):
					clot["entry"] = cand_c
					break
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
		var is_pilot_town: bool = bool(town_cfg.get("pilotPreserveLegacyLots", false))
		var town_topology: String = "temperate_crossroad_green" if is_pilot_town else str(plan.get("town_topology", Plan.resolve_town_topology(site, town_cfg)))
		var plaza_shape: String = "organic_crossroads_green" if is_pilot_town else str(plan.get("plaza_shape", Plan.plaza_shape_for_topology(town_topology)))
		if town_topology == "wetland_boardwalk_spine":
			lots.append({
				"entry": "",
				"town_wetland_water": true,
				"site": site,
				"town_config": town_cfg,
				"town_topology": town_topology,
				"plaza_shape": plaza_shape,
				"point": Vector2(site.x, site.z),
				"market_square_center": plan.get("market_square_center", Vector2.INF),
				"market_square_radius_m": float(plan.get("market_square_radius_m", 0.0)),
				"yaw": 0.0,
				"role": "town_wetland_water",
			})
		lots.append({
			"entry": "",
			"town_entrance": true,
			"site": site,
			"town_config": town_cfg,
			"town_topology": town_topology,
			"plaza_shape": plaza_shape,
			"point": Vector2(site.x, site.z),
			"yaw": 0.0,
			"role": "town_entrance",
		})
		if bool(plan.get("market_square_enabled", false)):
			lots.append({
				"entry": "",
				"town_market_square": true,
				"site": site,
				"town_config": town_cfg,
				"town_topology": town_topology,
				"plaza_shape": plaza_shape,
				"point": plan.get("market_square_center", Vector2(site.x, site.z)),
				"radius_m": float(plan.get("market_square_radius_m", 15.0)),
				"yaw": float(plan.get("market_square_yaw", 0.0)),
				"counts": plan.get("market_square_counts", {}),
				"role": "market_square_relief",
			})
		lots.append({
			"entry": "",
			"town_perimeter_fences": true,
			"site": site,
			"town_config": town_cfg,
			"town_topology": town_topology,
			"plaza_shape": plaza_shape,
			"point": Vector2(site.x, site.z),
			"market_square_center": plan.get("market_square_center", Vector2.INF),
			"market_square_radius_m": float(plan.get("market_square_radius_m", 0.0)),
			"yaw": 0.0,
			"role": "perimeter_fence",
		})
		lots.append({
			"entry": "",
			"town_door_footpaths": true,
			"site": site,
			"town_config": town_cfg,
			"town_topology": town_topology,
			"plaza_shape": plaza_shape,
			"point": Vector2(site.x, site.z),
			"market_square_enabled": bool(plan.get("market_square_enabled", false)),
			"market_square_center": plan.get("market_square_center", Vector2.INF),
			"market_square_radius_m": float(plan.get("market_square_radius_m", 0.0)),
			"yaw": 0.0,
			"role": "town_door_footpath",
		})
		lots.append({
			"entry": "",
			"town_cottage_yards": true,
			"site": site,
			"town_config": town_cfg,
			"town_topology": town_topology,
			"plaza_shape": plaza_shape,
			"point": Vector2(site.x, site.z),
			"market_square_enabled": bool(plan.get("market_square_enabled", false)),
			"market_square_center": plan.get("market_square_center", Vector2.INF),
			"market_square_radius_m": float(plan.get("market_square_radius_m", 0.0)),
			"yaw": 0.0,
			"role": "town_cottage_yard",
		})
		lots.append({
			"entry": "",
			"town_agricultural_belt": true,
			"site": site,
			"town_config": town_cfg,
			"town_topology": town_topology,
			"plaza_shape": plaza_shape,
			"point": Vector2(site.x, site.z),
			"market_square_enabled": bool(plan.get("market_square_enabled", false)),
			"market_square_center": plan.get("market_square_center", Vector2.INF),
			"market_square_radius_m": float(plan.get("market_square_radius_m", 0.0)),
			"yaw": 0.0,
			"role": "town_agricultural_belt",
		})
		lots.append({
			"entry": "",
			"town_backdrop_foliage": true,
			"site": site,
			"town_config": town_cfg,
			"town_topology": town_topology,
			"plaza_shape": plaza_shape,
			"point": Vector2(site.x, site.z),
			"market_square_enabled": bool(plan.get("market_square_enabled", false)),
			"market_square_center": plan.get("market_square_center", Vector2.INF),
			"market_square_radius_m": float(plan.get("market_square_radius_m", 0.0)),
			"yaw": 0.0,
			"role": "town_backdrop_foliage",
		})
		lots.append({
			"entry": "",
			"town_road_verge_clusters": true,
			"site": site,
			"town_config": town_cfg,
			"town_topology": town_topology,
			"plaza_shape": plaza_shape,
			"point": Vector2(site.x, site.z),
			"market_square_enabled": bool(plan.get("market_square_enabled", false)),
			"market_square_center": plan.get("market_square_center", Vector2.INF),
			"market_square_radius_m": float(plan.get("market_square_radius_m", 0.0)),
			"yaw": 0.0,
			"role": "town_verge_cluster",
		})
		if _settlement_node != null and is_instance_valid(_settlement_node):
			lots.append({
				"entry": "",
				"settlement_terrace_ground": true,
				"settlement_id": str(site.id),
				"site": site,
				"town_topology": town_topology,
				"plaza_shape": plaza_shape,
				"point": Vector2(site.x, site.z),
				"biome_id": str(site.get("biome_id", town_cfg.get("biome", "wildflower_meadow"))),
				"yaw": 0.0,
				"role": "settlement_terrace_ground",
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
		elif job.get("town_wetland_water", false):
			finished = _build_town_wetland_water(job, group, sample_ground)
		elif job.get("town_entrance", false):
			finished = _build_town_entrance_threshold(job, group, sample_ground)
		elif job.get("town_market_square", false):
			finished = _build_town_market_square_relief(job, group, sample_ground)
		elif job.get("town_perimeter_fences", false):
			finished = _mount_town_perimeter_fences_job(job, group, sample_ground)
		elif job.get("town_door_footpaths", false):
			finished = _build_town_door_footpaths(job, group, sample_ground)
		elif job.get("town_cottage_yards", false):
			finished = _build_town_cottage_yards(job, group, sample_ground)
		elif job.get("town_agricultural_belt", false):
			finished = _build_town_agricultural_belt(job, group, sample_ground)
		elif job.get("town_backdrop_foliage", false):
			finished = _build_town_backdrop_foliage(job, group, sample_ground)
		elif job.get("town_road_verge_clusters", false):
			finished = _build_town_road_verge_clusters(job, group, sample_ground)
		elif job.get("settlement_terrace_ground", false):
			finished = _build_settlement_terrace_ground_job(job, group, sample_ground)
		elif job.get("layout_enclosure", false):
			finished = _build_layout_enclosure_job(job, group, sample_ground)
		elif job.get("lair_camp_earthworks", false):
			finished = _build_lair_camp_earthworks_job(job, group, sample_ground, 0 if allow_blocking else (started + 1500))
		elif job.get("lair_runtime_meta", false):
			finished = _finalize_lair_runtime_meta_job(job, group, sample_ground)
		elif job.get("footpath", false):
			finished = _build_wilderness_footpaths(job, group, sample_ground)
		elif job.get("river", false):
			finished = _stream_river(job, group, sample_ground)
		elif job.has("route"):
			finished = _pave(job, group, sample_ground)
		else:
			finished = _mount(job, group, sample_ground, allow_blocking, 0 if allow_blocking else (started + 1500))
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
	_groups[key] = {"root": holder, "kind": kind, "center": center, "mid": center, "radius": radius,
		"footprints": [], "assets": 0, "buildings": 0, "paving": 0, "bridges": 0, "rejected": 0,
		"verge_props": 0, "vignette_props": 0, "adaptive_plinths": 0, "ground_fusion_buildings": 0,
		"seam_decal_buildings": 0, "bridge_piers": 0, "vignette_archetype": "",
		"town_gates": 0, "town_market_squares": 0, "town_perimeter_fences": 0,
		"town_door_footpaths": 0, "town_cottage_yards": 0, "town_agricultural_beds": 0,
		"town_backdrop_trees": 0, "town_backdrop_shrubs": 0,
		"town_verge_clusters": 0, "town_verge_clusters_per_100m": 0.0,
		"town_verge_wall_hedge_ratio": 0.0, "town_verge_multimesh_batches": 0,
		"terrace_ground_bands": 0, "terrace_ground_mounted": false,
		"town_topology": "", "plaza_shape": "",
		"wetland_water_bodies": 0, "wetland_water_pools": [], "wetland_boardwalk_mounted": false,
		"frost_paved": false, "town_summer_crop_beds": 0,
		"town_gate_wing_anchors": [], "detached_gates": 0,
		"layout_variant_id": "", "layout_archetype": "", "scale_tier": "",
		"faction_culture": "", "enclosure_anchored": false, "gate_road_connected": false,
		"gate_opening_world_xz": null, "enclosure_world_xz": [],
		"lair_variant_id": "", "lair_faction_id": "", "lair_clearing_radius_m": 22.0,
		"lair_earthworks_built": false, "lair_earthworks_attempted": false, "lair_floor_grid": {}, "patrol_anchors_world": [],
		"loot_and_clue_sockets_world": [], "roadside_landmarks": 0,
		"fence_nodes": [], "town_infra_summary": {}, "footpaths": 0,
		"crossings_without_bearing": 0, "jobs": [], "surface": null, "turnout_surface": null, "bridge_nodes": [],
		"masterplan_root": null}
	if kind == "monster_lair" or kind == "camp":
		_active_lair_groups[key] = {"center": center, "clearing_radius_m": 22.0}
	var staged_jobs: Array[Dictionary] = []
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
		staged_jobs.append(job)
	if kind in ["wilderness", "vignette"]:
		for sj: Dictionary in staged_jobs:
			_queue.push_front(sj)
	elif kind == "town":
		# pump() pops from _queue.back(), so push town jobs reversed to execute in logical
		# dependency order: buildings -> wetland_water -> entrance -> market_square (oasis pools)
		# -> fences -> footpaths -> yards -> agricultural_belt -> backdrop_foliage -> verge.
		for ji: int in range(staged_jobs.size() - 1, -1, -1):
			_queue.append(staged_jobs[ji])
	else:
		for sj: Dictionary in staged_jobs:
			_queue.append(sj)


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
	var mount_host: Node3D = MasterplanHydrator.mount_once(group.root, StringName(site_id))
	if mount_host != null and mount_host.get_child_count() > 0:
		mount_host.set_meta("regional_role", "capital_masterplan")
		mount_host.set_meta("regional_building", true)
		group.masterplan_root = mount_host
		var existing_bld: int = int(mount_host.get_meta("hydrated_buildings", 0))
		var existing_prop: int = int(mount_host.get_meta("hydrated_props", 0))
		group.buildings = existing_bld
		group.assets = existing_bld + existing_prop
		_active_capital_masterplans[site_id] = {
			"city_id": str(mount_host.get_meta("city_id", site_id)),
			"blueprint_id": str(mount_host.get_meta("blueprint_id", "")),
			"hydrated_buildings": existing_bld,
			"hydrated_props": existing_prop,
			"ok": true,
			"mounted_via": "V5CapitalMasterplanHydrator.mount_once",
		}
		_visibility(mount_host)
		return true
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
		if mount_host != null and is_instance_valid(mount_host):
			if mount_host.get_parent() != null:
				mount_host.get_parent().remove_child(mount_host)
			mount_host.free()
		return _enqueue_capital_fallback(site_id, group)
	mp_root.set_meta("regional_role", "capital_masterplan")
	mp_root.set_meta("regional_building", true)
	if mount_host != null and is_instance_valid(mount_host):
		mount_host.set_meta("regional_role", "capital_masterplan")
		mount_host.set_meta("regional_building", true)
		mount_host.set_meta("city_id", str(report.get("city_id", site_id)))
		mount_host.set_meta("blueprint_id", str(report.get("blueprint_id", "")))
		mount_host.set_meta("hydrated_buildings", bld_count)
		mount_host.set_meta("hydrated_props", prop_count)
		mount_host.add_child(mp_root)
		group.masterplan_root = mount_host
	else:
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
		"mounted_via": "V5CapitalMasterplanHydrator.mount_once",
	}
	_visibility(group.masterplan_root as Node3D)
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
	var tier: String = str(detail.get("tier", "camp")).strip_edges().to_lower()
	var biome: String = str(detail.get("biome_id", "wildflower_meadow"))
	var center := Vector2(float(detail.get("x", 0.0)), float(detail.get("z", 0.0)))
	var layout: Dictionary = detail.get("layout", {}) as Dictionary
	var scale_spec_v: Variant = layout.get("scale_spec", {})
	var scale_spec_d: Dictionary = scale_spec_v as Dictionary if (scale_spec_v is Dictionary) else {}
	var lots: Array[Dictionary] = []

	var axis: Vector2 = Plan.settlement_axis(center, _sections)
	var block_yaw: float = -axis.angle()
	var seed_local: int = int(detail.get("seed_override", _seed_value ^ abs(sid.hash())))

	if tier == "camp" or tier == "monster_lair":
		var site_res: Dictionary = _resolve_suitable_lair_center(sid, center, 22.0)
		if not bool(site_res.get("found", false)):
			return lots
		center = site_res.get("xz", center) as Vector2
		var req_faction: String = str(detail.get("faction_id", detail.get("lair_faction_id", ""))).strip_edges().to_lower()
		var adj_lair_ids: Array[String] = _adjacent_lair_variant_ids(center, sid, 1800.0, req_faction)
		var yaw_lair: float = float(detail.get("yaw_override", block_yaw))
		var lair_plan: Dictionary = Plan.build_lair_layout_plan(
			req_faction,
			biome,
			center,
			seed_local,
			yaw_lair,
			adj_lair_ids
		)
		var lvid: String = str(lair_plan.get("lair_variant_id", ""))
		var lfac: String = str(lair_plan.get("lair_faction_id", req_faction))
		if not lvid.is_empty():
			_assigned_lair_variants[sid] = {
				"template_id": lvid,
				"center": center,
				"faction_id": lfac,
				"biome": biome,
			}
		# Build the graded packed-earth clearing pad FIRST so every lair structure & prop grounds cleanly onto it
		lots.append({
			"entry": "",
			"lair_camp_earthworks": true,
			"lair_plan": lair_plan,
			"point": center,
			"biome": biome,
			"yaw": yaw_lair,
			"role": "lair_earthworks",
		})
		var l_lots: Array = lair_plan.get("lots", []) as Array
		for li: int in range(l_lots.size()):
			var raw_l: Variant = l_lots[li]
			if not (raw_l is Dictionary):
				continue
			var l: Dictionary = (raw_l as Dictionary).duplicate(true)
			var entry: String = str(l.get("entry", ""))
			var pt: Vector2 = l.get("point", center) as Vector2
			if entry.is_empty():
				continue
			var hb: Vector2 = _half_bounds(entry)
			var rad_m: float = maxf(maxf(hb.x, hb.y) * 0.55, 0.75)
			if _near_road(pt, rad_m + 0.35):
				continue
			l["reservation_id"] = "%s/lair_%d" % [sid, li]
			lots.append(l)
		for lot: Dictionary in lots:
			var rid: String = str(lot.get("reservation_id", ""))
			if not rid.is_empty() and not _lot_reservations.has(rid):
				_reserve_lot(rid, "town_lot", lot)
		lots.append({
			"entry": "",
			"lair_runtime_meta": true,
			"lair_plan": lair_plan,
			"point": center,
			"biome": biome,
			"yaw": yaw_lair,
			"role": "lair_runtime_meta",
		})
		_procedural_settlement_lots[sid] = lots
		return lots

	# Live multi-dimensional procedural settlements (solo_outpost_shrine, hamlet, village,
	# market_town, fortified_town) driven directly by SeedLayoutTemplateLibrary with
	# anti-clone neighbor exclusion and gate-to-road orientation!
	var explicit_tier: String = str(detail.get("scale_tier", scale_spec_d.get("scale_tier", ""))).strip_edges().to_lower()
	var resolved_tier: String = ""
	if not explicit_tier.is_empty() and explicit_tier != "camp_lair":
		resolved_tier = LayoutLib.normalize_scale_tier(explicit_tier)
	elif tier == "post_station":
		resolved_tier = "solo_outpost_shrine" if ((seed_local & 1) == 0) else "hamlet"
	elif tier in ["solo_outpost_shrine", "outpost", "shrine", "hamlet", "village", "market_town", "fortified_town", "capital_district"]:
		resolved_tier = LayoutLib.normalize_scale_tier(tier)
	else:
		resolved_tier = "village"

	var culture: String = str(detail.get("culture", detail.get("faction_culture", ""))).strip_edges()
	var approach_override: Variant = detail.get("approach_dir_override", null)
	var approach_dir: Vector2 = approach_override as Vector2 if (approach_override is Vector2 and (approach_override as Vector2).length_squared() >= 1e-4) else _nearest_road_approach_dir(center)
	var adj_ids: Array[String] = _adjacent_settlement_variant_ids(center, sid)
	var layout_plan: Dictionary = Plan.build_layout_settlement_plan(
		resolved_tier,
		biome,
		culture,
		center,
		seed_local,
		approach_dir,
		adj_ids
	)
	var variant_id: String = str(layout_plan.get("template_id", ""))
	if not variant_id.is_empty():
		_assigned_settlement_variants[sid] = {
			"template_id": variant_id,
			"center": center,
			"tier": resolved_tier,
			"biome": biome,
			"culture": str(layout_plan.get("faction_culture", culture)),
		}

	var p_lots: Array = layout_plan.get("lots", []) as Array
	for li: int in range(p_lots.size()):
		var raw_l: Variant = p_lots[li]
		if not (raw_l is Dictionary):
			continue
		var l: Dictionary = (raw_l as Dictionary).duplicate(true)
		var entry: String = str(l.get("entry", ""))
		var pt: Vector2 = l.get("point", center) as Vector2
		if entry.is_empty():
			continue
		var hb: Vector2 = _half_bounds(entry)
		var rad_m: float = maxf(maxf(hb.x, hb.y) * 0.55, 0.8)
		var is_bld: bool = str(l.get("role", "")) in BUILDINGS
		if _near_road(pt, rad_m + (0.45 if is_bld else 0.2)):
			continue
		l["reservation_id"] = "%s/layout_%d" % [sid, li]
		lots.append(l)

	for lot: Dictionary in lots:
		var rid: String = str(lot.get("reservation_id", ""))
		if not rid.is_empty() and not _lot_reservations.has(rid):
			var lkind := "building" if lot.role in BUILDINGS else "town_lot"
			_reserve_lot(rid, lkind, lot)

	# Pre-register segmented gate-to-road corridor exclusions so wild bushes/boulders
	# never spawn on the hamlet/town's main entry road even before the road job runs.
	var gate_open_pre: Variant = layout_plan.get("gate_opening_world_xz", null)
	if gate_open_pre is Vector2 and (gate_open_pre as Vector2).is_finite():
		var g_pt_pre: Vector2 = gate_open_pre as Vector2
		var g_out_pre: Vector2 = layout_plan.get("gate_outward_dir_world_xz", approach_dir) as Vector2
		if g_out_pre.length_squared() < 1e-4:
			g_out_pre = (g_pt_pre - center).normalized()
		if g_out_pre.length_squared() < 1e-4:
			g_out_pre = Vector2(0.0, 1.0)
		var g_perp_pre := Vector2(-g_out_pre.y, g_out_pre.x) * 2.35
		for seg_k: int in range(3):
			var sa_pre: Vector2 = center.lerp(g_pt_pre, 0.35) + g_out_pre * (float(seg_k) * 8.0)
			var sb_pre: Vector2 = sa_pre + g_out_pre * 8.2
			var poly_pre := PackedVector2Array([sa_pre - g_perp_pre, sb_pre - g_perp_pre, sb_pre + g_perp_pre, sa_pre + g_perp_pre])
			_add_exclusion(Plan.footprint("%s/gate_road_%d" % [sid, seg_k], "road", poly_pre), false, false)

	# Continuous terrain-conforming perimeter enclosure (hedgerow / split-rail fence / low dry-stone
	# wall) anchored cleanly into BOTH sides of `gate_opening_world_xz` (ZERO floating gates!).
	lots.append({
		"entry": "",
		"layout_enclosure": true,
		"site": detail,
		"layout_plan": layout_plan,
		"point": center,
		"biome": biome,
		"yaw": float(layout_plan.get("yaw_rad", block_yaw)),
		"role": "layout_enclosure",
	})

	# Branching packed-earth/cobble gate-to-road approach lane + building doorway footpaths
	var enc_kind_s: String = str(layout_plan.get("enclosure_kind", "")).to_lower()
	var fence_style_s: String = "dry_stone_wall" if (enc_kind_s.contains("stone") or enc_kind_s.contains("ashlar") or enc_kind_s.contains("basalt") or enc_kind_s.contains("parapet") or enc_kind_s.contains("curtain")) else (
		"orchard_hedge" if (enc_kind_s.contains("hedge") or enc_kind_s.contains("sylvan") or enc_kind_s.contains("living")) else "timber_split_rail"
	)
	var proc_cfg: Dictionary = {
		"fenceStyle": fence_style_s,
		"biome": biome,
	}
	lots.append({
		"entry": "",
		"town_door_footpaths": true,
		"site": detail,
		"town_config": proc_cfg,
		"point": center,
		"gate_opening_world_xz": layout_plan.get("gate_opening_world_xz", null),
		"gate_outward_dir_world_xz": layout_plan.get("gate_outward_dir_world_xz", approach_dir),
		"gate_width_m": float(layout_plan.get("gate_width_m", 4.8)),
		"market_square_enabled": true,
		"market_square_center": center,
		"market_square_radius_m": 4.2,
		"yaw": 0.0,
		"role": "town_door_footpath",
	})
	if resolved_tier in ["village", "market_town", "fortified_town"]:
		lots.append({
			"entry": "",
			"town_agricultural_belt": true,
			"site": detail,
			"town_config": proc_cfg,
			"point": center,
			"market_square_enabled": true,
			"market_square_center": center,
			"market_square_radius_m": 12.0,
			"yaw": 0.0,
			"role": "town_agricultural_belt",
		})
	_procedural_settlement_lots[sid] = lots
	return lots


## Direct live entry point for spawning any multi-dimensional settlement variant
## (`6 scale_tiers x 7 biomes x 6 cultures`) through the live regional streaming spine.
func spawn_layout_settlement_group(
	site_id: String,
	scale_tier: String,
	biome: String,
	culture: String,
	center: Vector2,
	seed_val: int = -1,
	approach_dir_override: Vector2 = Vector2.ZERO
) -> Dictionary:
	var clean_id: String = site_id.strip_edges()
	if clean_id.is_empty():
		return {"ok": false, "error": "empty_site_id"}
	if _groups.has(clean_id):
		var existing: Dictionary = _groups[clean_id] as Dictionary
		return {
			"ok": true,
			"group_id": clean_id,
			"template_id": str(existing.get("layout_variant_id", "")),
			"already_mounted": true,
		}
	var detail: Dictionary = {
		"id": clean_id,
		"tier": LayoutLib.normalize_scale_tier(scale_tier),
		"scale_tier": LayoutLib.normalize_scale_tier(scale_tier),
		"biome_id": biome,
		"culture": culture,
		"x": center.x,
		"z": center.y,
	}
	if seed_val >= 0:
		detail["seed_override"] = seed_val
	if approach_dir_override.is_finite() and approach_dir_override.length_squared() >= 1e-4:
		detail["approach_dir_override"] = approach_dir_override.normalized()
	_procedural_settlement_lots.erase(clean_id)
	var lots: Array[Dictionary] = _build_procedural_settlement_lots(detail)
	if lots.is_empty():
		return {"ok": false, "error": "no_lots_built", "group_id": clean_id}
	var norm_tier: String = str(detail["scale_tier"])
	_new_group(clean_id, norm_tier, center, PROCEDURAL_SITE_LEAVE_M, lots)
	var rec: Dictionary = _assigned_settlement_variants.get(clean_id, {}) as Dictionary
	var grp: Dictionary = _groups[clean_id] as Dictionary
	grp["layout_variant_id"] = str(rec.get("template_id", ""))
	grp["scale_tier"] = norm_tier
	grp["faction_culture"] = str(rec.get("culture", culture))
	set_process(true)
	return {
		"ok": true,
		"group_id": clean_id,
		"template_id": str(rec.get("template_id", "")),
		"scale_tier": norm_tier,
		"faction_culture": str(rec.get("culture", culture)),
		"lot_count": lots.size(),
	}


## Direct live entry point for spawning any of the 9 hostile monster lair factions
## (`27` variants) with grounded 3D structures, totems, barricades, perimeter arcs,
## `patrol_anchors_world`, and `loot_and_clue_sockets_world`.
func spawn_monster_lair_group(
	lair_id: String,
	faction_id: String,
	biome: String,
	center: Vector2,
	seed_val: int = -1,
	yaw_rad: float = 0.0
) -> Dictionary:
	var clean_id: String = lair_id.strip_edges()
	if clean_id.is_empty():
		return {"ok": false, "error": "empty_lair_id"}
	if _groups.has(clean_id):
		var existing: Dictionary = _groups[clean_id] as Dictionary
		return {
			"ok": true,
			"group_id": clean_id,
			"lair_variant_id": str(existing.get("lair_variant_id", "")),
			"lair_faction_id": str(existing.get("lair_faction_id", "")),
			"already_mounted": true,
		}
	var site_res: Dictionary = _resolve_suitable_lair_center(clean_id, center, 22.0)
	if not bool(site_res.get("found", false)):
		return {
			"ok": false,
			"error": "pending_terrain" if bool(site_res.get("pending", false)) else "no_suitable_lair_site",
			"group_id": clean_id,
		}
	center = site_res.get("xz", center) as Vector2
	if not _is_lair_clear_of_civilized_sites(center, 26.0, clean_id):
		return {"ok": false, "error": "lair_too_close_to_civilized_site", "group_id": clean_id}
	var detail: Dictionary = {
		"id": clean_id,
		"tier": "monster_lair",
		"faction_id": faction_id,
		"biome_id": biome,
		"x": center.x,
		"z": center.y,
		"yaw_override": yaw_rad,
	}
	if seed_val >= 0:
		detail["seed_override"] = seed_val
	_procedural_settlement_lots.erase(clean_id)
	var lots: Array[Dictionary] = _build_procedural_settlement_lots(detail)
	if lots.is_empty():
		return {"ok": false, "error": "no_lair_lots", "group_id": clean_id}
	_new_group(clean_id, "monster_lair", center, PROCEDURAL_SITE_LEAVE_M, lots)
	var rec: Dictionary = _assigned_lair_variants.get(clean_id, {}) as Dictionary
	var grp: Dictionary = _groups[clean_id] as Dictionary
	grp["lair_variant_id"] = str(rec.get("template_id", ""))
	grp["lair_faction_id"] = str(rec.get("faction_id", faction_id))
	for lj: Dictionary in lots:
		if bool(lj.get("lair_camp_earthworks", false)):
			var lp_d: Dictionary = lj.get("lair_plan", {}) as Dictionary
			var clr_r: float = float(lp_d.get("camp_clearing_radius_m", 22.0))
			grp["lair_clearing_radius_m"] = clr_r
			_active_lair_groups[clean_id] = {"center": center, "clearing_radius_m": clr_r}
			break
	set_process(true)
	return {
		"ok": true,
		"group_id": clean_id,
		"lair_variant_id": str(rec.get("template_id", "")),
		"lair_faction_id": str(rec.get("faction_id", faction_id)),
		"lot_count": lots.size(),
	}


func _stream_nearby_atlas_lairs(p: Vector2) -> void:
	if _atlas_lair_cells.is_empty():
		return
	var reach: int = ceili(PROCEDURAL_SITE_ENTER_M / CELL_M)
	var base_cell: Vector2i = _grid(p)
	var deferred_moves: Array[Dictionary] = []
	for cz: int in range(base_cell.y - reach, base_cell.y + reach + 1):
		for cx: int in range(base_cell.x - reach, base_cell.x + reach + 1):
			var old_cell := Vector2i(cx, cz)
			for camp_v: Variant in (_atlas_lair_cells.get(old_cell, []) as Array):
				if not (camp_v is Dictionary):
					continue
				var camp: Dictionary = camp_v as Dictionary
				var cid: String = str(camp.get("camp_id", ""))
				if cid.is_empty() or _groups.has(cid):
					continue
				var c3: Vector3 = camp.get("center", Vector3.ZERO) as Vector3
				var c2 := Vector2(c3.x, c3.z)
				if p.distance_to(c2) > PROCEDURAL_SITE_ENTER_M:
					continue
				var clr_r: float = float(camp.get("camp_clearing_radius_m", camp.get("footprint_radius_m", 22.0)))
				var site_res: Dictionary = _resolve_suitable_lair_center(cid, c2, clr_r)
				if not bool(site_res.get("found", false)):
					continue
				c2 = site_res.get("xz", c2) as Vector2
				camp["center"] = Vector3(c2.x, float(site_res.get("y", c3.y)), c2.y)
				if _assigned_lair_variants.has(cid) and _assigned_lair_variants[cid] is Dictionary:
					(_assigned_lair_variants[cid] as Dictionary)["center"] = c2
				var new_cell: Vector2i = _grid(c2)
				if new_cell != old_cell:
					deferred_moves.append({"old_cell": old_cell, "new_cell": new_cell, "camp": camp})
				if p.distance_to(c2) > PROCEDURAL_SITE_ENTER_M:
					continue
				var fac: String = str(camp.get("lair_faction_id", ""))
				var bio: String = str(camp.get("biome_id", "wildflower_meadow"))
				var yaw_r: float = float(camp.get("yaw_rad", 0.0))
				spawn_monster_lair_group(cid, fac, bio, c2, _seed_value ^ abs(cid.hash()), yaw_r)
	for mv: Dictionary in deferred_moves:
		var old_cell: Vector2i = mv["old_cell"] as Vector2i
		var new_cell: Vector2i = mv["new_cell"] as Vector2i
		var camp_d: Dictionary = mv["camp"] as Dictionary
		if _atlas_lair_cells.has(old_cell):
			var old_bucket: Array = _atlas_lair_cells[old_cell] as Array
			old_bucket.erase(camp_d)
			if old_bucket.is_empty():
				_atlas_lair_cells.erase(old_cell)
		if not _atlas_lair_cells.has(new_cell):
			_atlas_lair_cells[new_cell] = []
		var new_bucket: Array = _atlas_lair_cells[new_cell] as Array
		if not new_bucket.has(camp_d):
			new_bucket.append(camp_d)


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
		var orig_center := Vector2(float(item.get("x", 0.0)), float(item.get("z", 0.0)))
		var center: Vector2 = orig_center
		if p.distance_to(center) > PROCEDURAL_SITE_ENTER_M:
			continue
		if not _outside.call(center) or _near_site(center, 180.0):
			continue
		var leave_radius: float = PROCEDURAL_SITE_LEAVE_M
		if tier == "camp":
			var site_res: Dictionary = _resolve_suitable_lair_center(sid, orig_center, 22.0)
			if not bool(site_res.get("found", false)):
				continue
			center = site_res.get("xz", orig_center) as Vector2
			var reloc_dist: float = orig_center.distance_to(center)
			if p.distance_to(center) > PROCEDURAL_SITE_ENTER_M:
				continue
			if not _is_lair_clear_of_civilized_sites(center, 26.0, sid):
				continue
			leave_radius = PROCEDURAL_SITE_LEAVE_M + reloc_dist
		var detail_raw: String = str(_settlement_node.call("get_settlement_json", sid))
		var detail_parsed: Variant = JSON.parse_string(detail_raw)
		if not (detail_parsed is Dictionary) or not bool((detail_parsed as Dictionary).get("ok", false)):
			continue
		var detail: Dictionary = (detail_parsed as Dictionary).get("settlement", {}) as Dictionary
		if detail.is_empty():
			continue
		if tier == "camp":
			detail["x"] = center.x
			detail["z"] = center.y
		var lots: Array[Dictionary] = _build_procedural_settlement_lots(detail)
		if not lots.is_empty():
			_new_group(sid, tier, center, leave_radius, lots)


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
					if ejob.get("town_wetland_water", false) or ejob.get("town_entrance", false) or ejob.get("town_market_square", false) or ejob.get("town_perimeter_fences", false) \
							or ejob.get("town_door_footpaths", false) or ejob.get("town_cottage_yards", false) \
							or ejob.get("town_agricultural_belt", false) or ejob.get("town_backdrop_foliage", false) \
							or ejob.get("town_road_verge_clusters", false) or ejob.get("settlement_terrace_ground", false):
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
				rec["town_door_footpaths"] = 0
				rec["town_cottage_yards"] = 0
				rec["town_agricultural_beds"] = 0
				rec["town_backdrop_trees"] = 0
				rec["town_backdrop_shrubs"] = 0
				rec["town_verge_clusters"] = 0
				rec["town_verge_clusters_per_100m"] = 0.0
				rec["town_verge_wall_hedge_ratio"] = 0.0
				rec["town_verge_multimesh_batches"] = 0
				rec["terrace_ground_bands"] = 0
				rec["terrace_ground_mounted"] = false
				rec["wetland_water_bodies"] = 0
				rec["wetland_water_pools"] = []
				rec["wetland_boardwalk_mounted"] = false
				rec["frost_paved"] = false
				rec["town_summer_crop_beds"] = 0
				rec["town_gate_wing_anchors"] = []
				rec["detached_gates"] = 0
			elif rec.kind in ["village", "post_station", "camp", "solo_outpost_shrine", "hamlet", "market_town", "fortified_town", "capital_district", "monster_lair"]:
				for pjob: Dictionary in rec.jobs:
					if pjob.get("town_road_verge_clusters", false) or pjob.get("settlement_terrace_ground", false) \
							or pjob.get("town_door_footpaths", false) or pjob.get("town_cottage_yards", false) \
							or pjob.get("town_agricultural_belt", false) or pjob.get("layout_enclosure", false) \
							or pjob.get("lair_camp_earthworks", false):
						var pn_v: Variant = pjob.get("node", null)
						if pn_v != null and is_instance_valid(pn_v) and pn_v is Node:
							var pn: Node = pn_v as Node
							_release_node_resources_recursive(pn)
							if pn.get_parent() != null:
								pn.get_parent().remove_child(pn)
							pn.free()
						pjob.node = null
						if bool(pjob.get("lair_camp_earthworks", false)):
							_clear_lair_earthworks_scratch(pjob)
				rec["town_verge_clusters"] = 0
				rec["town_verge_clusters_per_100m"] = 0.0
				rec["town_verge_wall_hedge_ratio"] = 0.0
				rec["town_verge_multimesh_batches"] = 0
				rec["terrace_ground_bands"] = 0
				rec["terrace_ground_mounted"] = false
				rec["enclosure_anchored"] = false
				rec["gate_road_connected"] = false
				rec["lair_earthworks_built"] = false
				rec["lair_earthworks_attempted"] = false
				rec["lair_floor_grid"] = {}
			elif rec.kind == "footpath":
				for fjob: Dictionary in rec.jobs:
					var fn_v: Variant = fjob.get("node", null)
					if fn_v != null and is_instance_valid(fn_v) and fn_v is Node:
						var fn: Node = fn_v as Node
						_release_node_resources_recursive(fn)
						if fn.get_parent() != null:
							fn.get_parent().remove_child(fn)
						fn.free()
					fjob.node = null
				rec["footpaths"] = 0
			if rec.get("masterplan_root", null) != null:
				continue
			# Re-probe in the same order, keeping unaffected instances and
			# their collision bodies alive while neighboring jobs are pending.
			rec.footprints.clear()
			rec.rejected = 0
			rec.crossings_without_bearing = 0
			if rec.kind == "town":
				for ji: int in range(rec.jobs.size() - 1, -1, -1):
					_queue.append(rec.jobs[ji])
			else:
				_queue.append_array(rec.jobs)
		# Refresh per-distance shadow cutoffs (RTX 4060 perf guardrails) on viewer move or tier change.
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
	_stream_nearby_atlas_lairs(p)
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
				var r_lots: Array[Dictionary] = _roadside_lots(section)
				_new_group(section.id, "road", mid, ROAD_LEAVE_M, [section] + r_lots)
			_queue_wild_cell(key)
	var fp_reach := ceili(FOOTPATH_ENTER_M / CELL_M)
	for fz in range(next.y - fp_reach, next.y + fp_reach + 1):
		for fx in range(next.x - fp_reach, next.x + fp_reach + 1):
			for fp: Dictionary in _footpath_cells.get(Vector2i(fx, fz), []):
				var fp_id: String = str(fp.get("id", ""))
				if fp_id.is_empty() or _groups.has(fp_id):
					continue
				var fp_center: Vector2 = fp.get("center", Vector2.ZERO) as Vector2
				var fp_spine: PackedVector2Array = fp.get("spine", PackedVector2Array()) as PackedVector2Array
				var near_fp: bool = p.distance_to(fp_center) <= FOOTPATH_ENTER_M
				if not near_fp and fp_spine.size() >= 2:
					near_fp = p.distance_to(fp_spine[0]) <= FOOTPATH_ENTER_M or p.distance_to(fp_spine[fp_spine.size() - 1]) <= FOOTPATH_ENTER_M
				if near_fp:
					_new_group(fp_id, "footpath", fp_center, FOOTPATH_LEAVE_M, [
						{"footpath": true, "spec": fp, "point": fp_center, "role": "wilderness_footpath"}
					])
	for key: Vector2i in _wild_plans.keys():
		if p.distance_squared_to((Vector2(key) + Vector2(0.5, 0.5)) * CELL_M) > 700.0 * 700.0:
			_wild_plans.erase(key)
	for key: Vector2i in _vignette_plans.keys():
		if p.distance_squared_to((Vector2(key) + Vector2(0.5, 0.5)) * CELL_M) > 700.0 * 700.0:
			_vignette_plans.erase(key)
	_ecotone.update(p, tier, edit_revision)
	# Order is fixed inside each settlement. A late loading road or feature
	# cannot affect which lot wins a conflict after walking in from another side.
	var weights := {"road": 1, "river": 1, "footpath": 2, "capital": 2, "capital_district": 2, "town": 2, "village": 2, "post_station": 2, "hamlet": 2, "solo_outpost_shrine": 2, "market_town": 2, "fortified_town": 2, "camp": 2, "monster_lair": 2, "wilderness": 3, "vignette": 3}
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
		) and not Ecotone.EVERGREEN_EXCLUDED_UNDERSTORY_SHRUBS.has(aid):
			(_w2_pools["reed_ditch"] as Array[String]).append(aid)

		# Roadside shade trees (tall lush evergreen/broadleaf flora >= 3.5m; no flat-disc sticks or random confetti)
		if cat == "flora" and by >= 3.5 and max_xz <= 12.0 and (
			low.contains("oak") or low.contains("birch") or low.contains("pine")
			or low.contains("willow") or low.contains("larch") or low.contains("poplar")
			or low.contains("spruce") or low.contains("cypress") or low.contains("beech")
		) and not Ecotone.NON_CANOPY_FLAT_DISC_OR_SNAG_TREES.has(aid) \
				and not Ecotone.BLOSSOM_SHRINE_TREES.has(aid) \
				and not Ecotone.AUTUMN_GROVE_TREES.has(aid):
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
				if layer == "canopy" and bh >= 3.5 and sp_id not in (_w2_pools["shade_tree"] as Array[String]) \
						and not Ecotone.NON_CANOPY_FLAT_DISC_OR_SNAG_TREES.has(sp_id) \
						and not Ecotone.BLOSSOM_SHRINE_TREES.has(sp_id) \
						and not Ecotone.AUTUMN_GROVE_TREES.has(sp_id):
					(_w2_pools["shade_tree"] as Array[String]).append(sp_id)
				elif layer in ["understory", "groundcover"] and bh > 0.08 and bh <= 3.0 and sp_id not in (_w2_pools["reed_ditch"] as Array[String]) \
						and not Ecotone.EVERGREEN_EXCLUDED_UNDERSTORY_SHRUBS.has(sp_id):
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
	section.erase("roadside_turnouts")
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

		# 3. BotW-grade roadside exploration landmark vignettes at natural countryside cadence
		#    (wayshrines, mossy milestones, overturned supply carts, hunter campfires, ruined arches,
		#    outlook cairns — strictly outside towns/capitals & ROAD_CORRIDOR_BUFFER_M, zero draw bloat!)
		if posmod(sec_h >> 5, 5) == 0 and not _near_site(mid, 150.0) and not _near_procedural_settlement(mid, 45.0):
			var lm: Dictionary = Plan.plan_roadside_exploration_landmark(
				mid, tangent, side_n, -side_sgn, half_road_w, biome_id, sec_h >> 7
			)
			var lm_arch: String = str(lm.get("archetype", ""))
			var lm_items: Array = lm.get("items", []) as Array
			var lm_mounted: int = 0
			for lmi: int in range(lm_items.size()):
				var litem: Dictionary = lm_items[lmi] as Dictionary
				var laid: String = str(litem.get("entry", ""))
				if not _is_verified_catalog_asset(laid):
					continue
				var lpt: Vector2 = litem.get("point", mid) as Vector2
				var lr: float = _half_bounds(laid).length()
				if _point_in_capital_masterplan(lpt) or _near_road(lpt, ROAD_CORRIDOR_BUFFER_M + lr * 0.55):
					continue
				var l_overlap: bool = false
				for prev: Dictionary in out:
					var pr: float = _half_bounds(str(prev.get("entry", ""))).length()
					if lpt.distance_to(prev.point as Vector2) < lr + pr + 0.65:
						l_overlap = true
						break
				if l_overlap:
					continue
				out.append({
					"entry": laid,
					"point": lpt,
					"role": str(litem.get("role", "verge_shrine")),
					"yaw": float(litem.get("yaw", -tangent.angle())),
					"roadside_landmark_archetype": lm_arch,
					"reservation_id": "%s/botw_lm_%d" % [section.id, lmi],
				})
				lm_mounted += 1
			var turnout_v: Variant = lm.get("turnout", null)
			if lm_mounted > 0 and turnout_v is Dictionary:
				var td: Dictionary = (turnout_v as Dictionary).duplicate(true)
				var turnouts: Array = section.get("roadside_turnouts", []) as Array
				turnouts.append(td)
				section["roadside_turnouts"] = turnouts
				# Keep wild bushes & boulders clear of the compacted-gravel turnout apron
				var t_tan: Vector2 = (td.get("tangent", tangent) as Vector2).normalized()
				var t_out: Vector2 = (td.get("out_n", -side_n * side_sgn) as Vector2).normalized()
				var t_anc: Vector2 = td.get("anchor", mid) as Vector2
				var t_hw: float = float(td.get("half_road_w", half_road_w))
				var t_along: float = float(td.get("pad_half_along", 5.4))
				var t_depth: float = float(td.get("pad_depth", 6.4))
				var p_in: Vector2 = t_anc + t_out * maxf(t_hw - 0.5, 1.5)
				var p_out: Vector2 = t_anc + t_out * (t_hw + t_depth + 0.6)
				var poly := PackedVector2Array([
					p_in - t_tan * t_along,
					p_in + t_tan * t_along,
					p_out + t_tan * (t_along * 0.85),
					p_out - t_tan * (t_along * 0.85),
				])
				_add_exclusion(Plan.footprint("%s/turnout" % section.id, "road_turnout", poly), false, false)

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
	return _outside.call(center) and not _near_site(center, 78.0) and not _near_road(center, 22.0) \
		and not _near_procedural_settlement(center, 36.0) and not _near_monster_lair(center, 45.0) \
		and not _point_in_capital_masterplan(center) \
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
	return _outside.call(center) and not _near_site(center, 78.0) and not _near_road(center, 23.0) \
		and not _near_procedural_settlement(center, 24.0) and not _near_monster_lair(center, 45.0) \
		and not _point_in_capital_masterplan(center) \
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
	var rid: String = str(job.get("reservation_id", ""))
	if rid.is_empty() or not _lot_reservations.has(rid):
		return
	var record: Dictionary = _lot_reservations[rid]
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
	# Keep procedural village/hamlet greens and hostile monster lair clearings free of wild bush clutter
	if _near_procedural_settlement(point, margin + 4.0) or _near_monster_lair(point, margin + 2.0):
		return 1
	# Keep wild ecotone ruins/colonnades cleanly outside secondary town clearings (e.g. town_oak_ring)
	if not cultivated:
		for site: Dictionary in _atlas.get("sites", []):
			if str(site.get("id", "")) == PILOT:
				continue
			var clear_r: float = minf(maxf(float(site.get("radius_m", 64.0)) - 26.0, 42.0), 86.0)
			if point.distance_to(Vector2(float(site.x), float(site.z))) < clear_r + margin:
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
	var sc_f: float = maxf(0.1, float(job.get("scale", 1.0)))
	var scaled_rect := Rect2(rect.position * sc_f, rect.size * sc_f)
	var is_lair_job: bool = job.has("lair_variant_id") or (str(group.get("kind", "")) in ["monster_lair", "camp"])
	var is_template_slot: bool = job.has("layout_variant_id") or job.has("lair_variant_id")
	var radius := scaled_rect.position.abs().max(scaled_rect.end.abs()).length()
	var fp_rect: Rect2 = scaled_rect.grow(-0.08) if (is_template_slot and scaled_rect.size.x > 0.35 and scaled_rect.size.y > 0.35) else scaled_rect
	var footprint := Plan.rotated_rect(fp_rect, p, job.yaw)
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
	var raw_center_y: float = NAN
	var max_slope_deg: float = float(job.get("max_slope", REGIONAL_BUILDING_MAX_SLOPE_DEG if grounded_struct else 32.0))
	if is_lair_job:
		max_slope_deg = minf(maxf(max_slope_deg, 15.0), 28.0)
	for x: float in [0.0, 0.5, 1.0]:
		for z: float in [0.0, 0.5, 1.0]:
			var probe: Vector2 = p + (scaled_rect.position + Vector2(x, z) * scaled_rect.size).rotated(-job.yaw)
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
				var raw_hy: float = float(g.height_m)
				if is_equal_approx(x, 0.5) and is_equal_approx(z, 0.5):
					raw_center_y = raw_hy
				var hy: float = raw_hy
				if is_lair_job:
					var lair_fy: float = _sample_lair_floor_y(group, probe.x, probe.y)
					if is_finite(lair_fy):
						hy = lair_fy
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
		if is_lair_job:
			max_delta_m = clampf(maxf(radius * 0.88, 1.45), 1.45, 2.85)
		if delta_m > max_delta_m:
			return NAN
		if is_lair_job and not building:
			var max_fp_span: float = maxf(scaled_rect.size.x, scaled_rect.size.y)
			var floor_center_y: float = _sample_lair_floor_y(group, p.x, p.y)
			if max_fp_span >= 2.2:
				footing = lerpf(heights[2], heights[4], 0.55) if delta_m > 0.20 else heights[4]
			elif is_finite(floor_center_y):
				# Seat small/medium props cleanly ON the graded floor (bounded slope embed <= 0.08m)
				footing = floor_center_y - minf(delta_m * 0.22, 0.08)
			else:
				footing = heights[3] if delta_m > 0.14 else heights[4]
			# Floor envelope is strictly <= raw_h + 0.56m, so <= 0.58m keeps props flush ON the terrace
			# while staying safely inside the <= 0.65m grounding contract.
			if is_finite(raw_center_y):
				footing = clampf(footing, raw_center_y - 0.58, raw_center_y + 0.58)
			job["_plinth_terrain_min_y"] = heights[0]
			job["_plinth_terrain_max_y"] = heights[8]
			job["_plinth_front_y"] = front_y if is_finite(front_y) else heights[4]
			job["_plinth_slope_delta_m"] = delta_m
			job["_plinth_biome_id"] = sampled_biome if not sampled_biome.is_empty() else str(Plan.resolve_biome_belt(p, _atlas).get("biome_id", "wildflower_meadow"))
		elif grounded_struct:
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
			# Seat props cleanly on the lower-median terrain height so sloped hills never expose floating bases
			footing = heights[2] if delta_m > 0.18 else heights[4]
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
	var max_footprint_m := 4.5 if job.role in ["garden", "farm", "marker", "verge_fence", "verge_shrine", "verge_milepost", "verge_ditch", "verge_camp", "vignette_prop", "vignette_fence", "market_stall", "market_bench", "market_lamp", "market_notice_board", "lair_hearth", "lair_palisade", "lair_totem", "lair_patrol_post", "lair_loot", "lair_clue", "lair_prop", "layout_wall"] or frontage else 1.45
	if id.is_empty() or _surveyed_footings.has(id) or rect.size.length() > max_footprint_m \
			or (not frontage and job.role not in ["lamp", "farm", "garden", "marker", "road_lantern", "verge_fence", "verge_ditch", "verge_shrine", "verge_milepost", "verge_camp", "vignette_prop", "vignette_fence", "vignette_flora", "market_stall", "market_bench", "market_lamp", "market_notice_board", "lair_hearth", "lair_palisade", "lair_totem", "lair_patrol_post", "lair_loot", "lair_clue", "lair_prop", "layout_wall"]):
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
						if str(record.get("kind", "")) == "lair_clearing":
							continue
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


class V2SurfaceAcc extends RefCounted:
	var pos: PackedVector3Array = PackedVector3Array()
	var nrm: PackedVector3Array = PackedVector3Array()
	var col: PackedColorArray = PackedColorArray()
	var uv: PackedVector2Array = PackedVector2Array()
	var uv2: PackedVector2Array = PackedVector2Array()
	var c0: PackedFloat32Array = PackedFloat32Array()
	var c1: PackedFloat32Array = PackedFloat32Array()
	var c2: PackedFloat32Array = PackedFloat32Array()
	var idx: PackedInt32Array = PackedInt32Array()


static func _biome_natural_kit_id(biome_id: String) -> int:
	match biome_id:
		"whispering_forest":
			return int(V2_KIT_DUFF)
		"marsh_fen":
			return int(V2_KIT_SOIL)
		"terracotta_canyon", "basalt_gorge":
			return int(V2_KIT_SCREE)
		"alpine_snowpeak":
			return int(V2_KIT_ROCK)
		"coastal_bay":
			return int(V2_KIT_SAND)
		_:
			return int(V2_KIT_MEADOW)


static func _v2_push_vert(
	b: V2SurfaceAcc,
	p: Vector3,
	n: Vector3,
	color_srgb: Color,
	uv_v: Vector2,
	kit_pair: Vector2,
	sem_w: Vector4 = Vector4(0.0, 0.75, 0.0, 0.25),
	c0_meta: Vector4 = Vector4(0.0, 0.0, 0.0, 0.45),
	sec_blend: float = 0.0
) -> int:
	var vi: int = b.pos.size()
	b.pos.append(p)
	b.nrm.append(n)
	b.col.append(Color(color_srgb.r, color_srgb.g, color_srgb.b, clampf(sec_blend, 0.0, 1.0)))
	b.uv.append(uv_v)
	b.uv2.append(kit_pair)
	b.c0.append(c0_meta.x)
	b.c0.append(c0_meta.y)
	b.c0.append(c0_meta.z)
	b.c0.append(c0_meta.w)
	b.c1.append(sem_w.x)
	b.c1.append(sem_w.y)
	b.c1.append(sem_w.z)
	b.c1.append(sem_w.w)
	# ZONE_NATURAL (0) allows world-space triplanar/top-down kit sampling across all regional coordinates
	b.c2.append(0.0)
	b.c2.append(0.0)
	b.c2.append(0.0)
	b.c2.append(1.0)
	return vi


static func _v2_push_tri(
	b: V2SurfaceAcc,
	a: Vector3, b_pt: Vector3, c: Vector3,
	n: Vector3, col: Color,
	ua: Vector2, ub: Vector2, uc: Vector2,
	kit_pair: Vector2,
	sem_w: Vector4 = Vector4(0.0, 0.75, 0.0, 0.25),
	c0_meta: Vector4 = Vector4(0.0, 0.0, 0.0, 0.45),
	sec_blend: float = 0.0
) -> void:
	var i0: int = _v2_push_vert(b, a, n, col, ua, kit_pair, sem_w, c0_meta, sec_blend)
	var i1: int = _v2_push_vert(b, b_pt, n, col, ub, kit_pair, sem_w, c0_meta, sec_blend)
	var i2: int = _v2_push_vert(b, c, n, col, uc, kit_pair, sem_w, c0_meta, sec_blend)
	if ((b_pt - a).cross(c - a)).dot(n) > 0.0:
		b.idx.append(i0)
		b.idx.append(i2)
		b.idx.append(i1)
	else:
		b.idx.append(i0)
		b.idx.append(i1)
		b.idx.append(i2)


static func _v2_push_quad(
	b: V2SurfaceAcc,
	a: Vector3, b_pt: Vector3, c: Vector3, d: Vector3,
	col: Color,
	kit_pair: Vector2,
	n_hint: Vector3 = Vector3.ZERO,
	sem_w: Vector4 = Vector4(0.0, 0.75, 0.0, 0.25),
	c0_meta: Vector4 = Vector4(0.0, 0.0, 0.0, 0.45),
	sec_blend: float = 0.0
) -> void:
	var n: Vector3 = n_hint
	if n.length_squared() < 1e-8:
		n = (c - a).cross(b_pt - a)
		if n.length_squared() < 1e-8:
			return
		n = n.normalized()
	var i0: int = _v2_push_vert(b, a, n, col, Vector2(0.0, 0.0), kit_pair, sem_w, c0_meta, sec_blend)
	var i1: int = _v2_push_vert(b, b_pt, n, col, Vector2(1.0, 0.0), kit_pair, sem_w, c0_meta, sec_blend)
	var i2: int = _v2_push_vert(b, c, n, col, Vector2(1.0, 1.0), kit_pair, sem_w, c0_meta, sec_blend)
	var i3: int = _v2_push_vert(b, d, n, col, Vector2(0.0, 1.0), kit_pair, sem_w, c0_meta, sec_blend)
	if ((b_pt - a).cross(c - a)).dot(n) > 0.0:
		b.idx.append(i0)
		b.idx.append(i2)
		b.idx.append(i1)
		b.idx.append(i0)
		b.idx.append(i3)
		b.idx.append(i2)
	else:
		b.idx.append(i0)
		b.idx.append(i1)
		b.idx.append(i2)
		b.idx.append(i0)
		b.idx.append(i2)
		b.idx.append(i3)


static func _v2_push_quad_verts(
	b: V2SurfaceAcc,
	a: Vector3, b_pt: Vector3, c: Vector3, d: Vector3,
	na: Vector3, nb: Vector3, nc: Vector3, nd: Vector3,
	ca: Color, cb: Color, cc: Color, cd: Color,
	ua: Vector2, ub: Vector2, uc: Vector2, ud: Vector2,
	kit_pair: Vector2,
	sem_w: Vector4 = Vector4(0.0, 0.15, 0.85, 0.0),
	c0_meta: Vector4 = Vector4(0.0, 0.0, 0.0, 0.65),
	sec_blend: float = 0.0
) -> void:
	var i0: int = _v2_push_vert(b, a, na, ca, ua, kit_pair, sem_w, c0_meta, sec_blend)
	var i1: int = _v2_push_vert(b, b_pt, nb, cb, ub, kit_pair, sem_w, c0_meta, sec_blend)
	var i2: int = _v2_push_vert(b, c, nc, cc, uc, kit_pair, sem_w, c0_meta, sec_blend)
	var i3: int = _v2_push_vert(b, d, nd, cd, ud, kit_pair, sem_w, c0_meta, sec_blend)
	var n_avg: Vector3 = (na + nb + nc + nd).normalized()
	if ((b_pt - a).cross(c - a)).dot(n_avg) > 0.0:
		b.idx.append(i0)
		b.idx.append(i2)
		b.idx.append(i1)
		b.idx.append(i0)
		b.idx.append(i3)
		b.idx.append(i2)
	else:
		b.idx.append(i0)
		b.idx.append(i1)
		b.idx.append(i2)
		b.idx.append(i0)
		b.idx.append(i2)
		b.idx.append(i3)


static func _v2_push_tri_verts(
	b: V2SurfaceAcc,
	a: Vector3, b_pt: Vector3, c: Vector3,
	na: Vector3, nb: Vector3, nc: Vector3,
	ca: Color, cb: Color, cc: Color,
	ua: Vector2, ub: Vector2, uc: Vector2,
	kit_pair: Vector2,
	sem_w: Vector4 = Vector4(0.0, 0.15, 0.85, 0.0),
	c0_meta: Vector4 = Vector4(0.0, 0.0, 0.0, 0.65),
	sec_blend: float = 0.0
) -> void:
	var i0: int = _v2_push_vert(b, a, na, ca, ua, kit_pair, sem_w, c0_meta, sec_blend)
	var i1: int = _v2_push_vert(b, b_pt, nb, cb, ub, kit_pair, sem_w, c0_meta, sec_blend)
	var i2: int = _v2_push_vert(b, c, nc, cc, uc, kit_pair, sem_w, c0_meta, sec_blend)
	var n_avg: Vector3 = (na + nb + nc).normalized()
	if ((b_pt - a).cross(c - a)).dot(n_avg) > 0.0:
		b.idx.append(i0)
		b.idx.append(i2)
		b.idx.append(i1)
	else:
		b.idx.append(i0)
		b.idx.append(i1)
		b.idx.append(i2)


static func _v2_push_aabb_local(
	b: V2SurfaceAcc,
	bmin: Vector3,
	bmax: Vector3,
	col_side: Color,
	col_top: Color,
	kit_side: Vector2 = Vector2(V2_KIT_CURB_STONE, V2_KIT_ASHLAR),
	kit_top: Vector2 = Vector2(V2_KIT_ASHLAR, V2_KIT_CURB_STONE),
	sem_side: Vector4 = Vector4(0.0, 0.80, 0.0, 0.20),
	sem_top: Vector4 = Vector4(0.0, 0.35, 0.0, 0.65)
) -> void:
	if bmax.x <= bmin.x + 1e-4 or bmax.y <= bmin.y + 1e-4 or bmax.z <= bmin.z + 1e-4:
		return
	var x0: float = bmin.x
	var y0: float = bmin.y
	var z0: float = bmin.z
	var x1: float = bmax.x
	var y1: float = bmax.y
	var z1: float = bmax.z
	_v2_push_quad(b, Vector3(x0, y1, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(x0, y1, z1), col_top, kit_top, Vector3.UP, sem_top, Vector4(0.0, 0.0, 0.0, 0.35), 0.18)
	_v2_push_quad(b, Vector3(x0, y1, z1), Vector3(x1, y1, z1), Vector3(x1, y0, z1), Vector3(x0, y0, z1), col_side, kit_side, Vector3.BACK, sem_side, Vector4(0.0, 0.0, 1.0, 0.25), 0.18)
	_v2_push_quad(b, Vector3(x1, y1, z0), Vector3(x0, y1, z0), Vector3(x0, y0, z0), Vector3(x1, y0, z0), col_side.darkened(0.07), kit_side, Vector3.FORWARD, sem_side, Vector4(0.0, 0.0, 1.0, 0.25), 0.18)
	_v2_push_quad(b, Vector3(x1, y1, z1), Vector3(x1, y1, z0), Vector3(x1, y0, z0), Vector3(x1, y0, z1), col_side.darkened(0.04), kit_side, Vector3.RIGHT, sem_side, Vector4(0.0, 0.0, 1.0, 0.25), 0.18)
	_v2_push_quad(b, Vector3(x0, y1, z0), Vector3(x0, y1, z1), Vector3(x0, y0, z1), Vector3(x0, y0, z0), col_side.darkened(0.10), kit_side, Vector3.LEFT, sem_side, Vector4(0.0, 0.0, 1.0, 0.25), 0.18)


static func _v2_push_box(
	b: V2SurfaceAcc,
	p0: Vector3,
	p1: Vector3,
	right: Vector3,
	half_w: float,
	y_bot: float,
	y_top: float,
	col_side: Color,
	col_top: Color,
	kit_side: Vector2 = Vector2(V2_KIT_ASHLAR, V2_KIT_CURB_STONE),
	kit_top: Vector2 = Vector2(V2_KIT_CURB_STONE, V2_KIT_ASHLAR),
	sem_side: Vector4 = Vector4(0.0, 0.75, 0.0, 0.25),
	sem_top: Vector4 = Vector4(0.0, 0.35, 0.0, 0.65)
) -> void:
	var r: Vector3 = right * half_w
	var a0 := Vector3(p0.x - r.x, y_bot, p0.z - r.z)
	var b0 := Vector3(p0.x + r.x, y_bot, p0.z + r.z)
	var c0 := Vector3(p1.x + r.x, y_bot, p1.z + r.z)
	var d0 := Vector3(p1.x - r.x, y_bot, p1.z - r.z)
	var a1 := Vector3(a0.x, y_top, a0.z)
	var b1 := Vector3(b0.x, y_top, b0.z)
	var c1 := Vector3(c0.x, y_top, c0.z)
	var d1 := Vector3(d0.x, y_top, d0.z)
	var fn_raw := Vector3(p1.x - p0.x, 0.0, p1.z - p0.z)
	var rn_raw := Vector3(right.x, 0.0, right.z)
	var fn: Vector3 = fn_raw.normalized() if fn_raw.length_squared() > 1e-8 else Vector3.RIGHT
	var rn: Vector3 = rn_raw.normalized() if rn_raw.length_squared() > 1e-8 else Vector3.BACK
	var side_n := Vector3(fn.z, 0.0, -fn.x)
	if side_n.dot(rn) < 0.0:
		side_n = -side_n
	var end_n := Vector3(rn.z, 0.0, -rn.x)
	if end_n.dot(fn) < 0.0:
		end_n = -end_n
	_v2_push_quad(b, a1, d1, c1, b1, col_top, kit_top, Vector3.UP, sem_top, Vector4(0.0, 0.0, 0.0, 0.35), 0.15)
	_v2_push_quad(b, d0, a0, a1, d1, col_side, kit_side, -side_n, sem_side, Vector4(0.0, 0.0, 1.0, 0.25), 0.15)
	_v2_push_quad(b, b0, c0, c1, b1, col_side, kit_side, side_n, sem_side, Vector4(0.0, 0.0, 1.0, 0.25), 0.15)
	_v2_push_quad(b, a0, b0, b1, a1, col_side.darkened(0.08), kit_side, -end_n, sem_side, Vector4(0.0, 0.0, 1.0, 0.25), 0.15)
	_v2_push_quad(b, c0, d0, d1, c1, col_side.darkened(0.08), kit_side, end_n, sem_side, Vector4(0.0, 0.0, 1.0, 0.25), 0.15)


static func _v2_push_pebble(
	b: V2SurfaceAcc,
	center: Vector3,
	right: Vector3,
	fwd: Vector3,
	rx: float,
	ry: float,
	rz: float,
	col_top: Color,
	col_side: Color,
	kit_pair: Vector2 = Vector2(V2_KIT_SCREE, V2_KIT_ROCK),
	c0_meta: Vector4 = Vector4(0.0, 0.0, 0.0, 0.30)
) -> void:
	var top_scale: float = 0.72
	var b0: Vector3 = center - right * rx - fwd * rz + Vector3(0.0, -0.04, 0.0)
	var b1: Vector3 = center + right * rx - fwd * rz + Vector3(0.0, -0.04, 0.0)
	var b2: Vector3 = center + right * rx + fwd * rz + Vector3(0.0, -0.04, 0.0)
	var b3: Vector3 = center - right * rx + fwd * rz + Vector3(0.0, -0.04, 0.0)
	var t0: Vector3 = center - right * (rx * top_scale) - fwd * (rz * top_scale) + Vector3(0.0, ry, 0.0)
	var t1: Vector3 = center + right * (rx * top_scale) - fwd * (rz * top_scale) + Vector3(0.0, ry, 0.0)
	var t2: Vector3 = center + right * (rx * top_scale) + fwd * (rz * top_scale) + Vector3(0.0, ry, 0.0)
	var t3: Vector3 = center - right * (rx * top_scale) + fwd * (rz * top_scale) + Vector3(0.0, ry, 0.0)
	var sem := Vector4(0.0, 0.75, 0.25, 0.0)
	var side_c0 := Vector4(c0_meta.x, c0_meta.y, 0.7, c0_meta.w)
	var fn_p: Vector3 = fwd.normalized() if fwd.length_squared() > 1e-8 else Vector3.BACK
	var rn_p: Vector3 = right.normalized() if right.length_squared() > 1e-8 else Vector3.RIGHT
	var side_p := Vector3(fn_p.z, 0.0, -fn_p.x)
	if side_p.dot(rn_p) < 0.0:
		side_p = -side_p
	var end_p := Vector3(rn_p.z, 0.0, -rn_p.x)
	if end_p.dot(fn_p) < 0.0:
		end_p = -end_p
	var n_f0: Vector3 = (t1 - b0).cross(t0 - b0)
	n_f0 = (-n_f0 if n_f0.dot(-end_p) < 0.0 else n_f0).normalized() if n_f0.length_squared() > 1e-8 else -end_p
	var n_f1: Vector3 = (t2 - b1).cross(t1 - b1)
	n_f1 = (-n_f1 if n_f1.dot(side_p) < 0.0 else n_f1).normalized() if n_f1.length_squared() > 1e-8 else side_p
	var n_f2: Vector3 = (t3 - b2).cross(t2 - b2)
	n_f2 = (-n_f2 if n_f2.dot(end_p) < 0.0 else n_f2).normalized() if n_f2.length_squared() > 1e-8 else end_p
	var n_f3: Vector3 = (t0 - b3).cross(t3 - b3)
	n_f3 = (-n_f3 if n_f3.dot(-side_p) < 0.0 else n_f3).normalized() if n_f3.length_squared() > 1e-8 else -side_p
	_v2_push_quad(b, t0, t3, t2, t1, col_top, kit_pair, Vector3.UP, sem, c0_meta, 0.20)
	_v2_push_quad(b, b0, t0, t1, b1, col_side, kit_pair, n_f0, sem, side_c0, 0.20)
	_v2_push_quad(b, b1, t1, t2, b2, col_side.darkened(0.06), kit_pair, n_f1, sem, side_c0, 0.20)
	_v2_push_quad(b, b2, t2, t3, b3, col_side.darkened(0.10), kit_pair, n_f2, sem, side_c0, 0.20)
	_v2_push_quad(b, b3, t3, t0, b0, col_side.darkened(0.04), kit_pair, n_f3, sem, side_c0, 0.20)


## Grounded terminal bollard (timber post or dressed dry-stone pier set in a mossy
## fieldstone collar) so curved/open fences and hedgerows never end abruptly in air.
static func _v2_push_grounded_terminal_bollard(
	b: V2SurfaceAcc,
	pos: Vector3,
	fwd: Vector3,
	right: Vector3,
	is_stone: bool,
	col_stone: Color,
	col_trim: Color,
	col_timber: Color,
	height_m: float = 1.16
) -> void:
	var embed_y: float = pos.y - 0.50
	var kit_rock := Vector2(V2_KIT_ROCK, V2_KIT_SOIL)
	var kit_ashlar := Vector2(V2_KIT_ASHLAR, V2_KIT_CURB_STONE)
	var kit_trim := Vector2(V2_KIT_CURB_STONE, V2_KIT_ASHLAR)
	var kit_timber := Vector2(V2_KIT_TIMBER_DECK, V2_KIT_ASHLAR)
	var col_foot: Color = col_stone.darkened(0.28)
	var base_r: float = 0.25 if is_stone else 0.19
	var shaft_r: float = 0.19 if is_stone else 0.12
	_v2_push_box(b, pos - fwd * base_r, pos + fwd * base_r, right, base_r, embed_y, pos.y + 0.24, col_foot, col_stone.darkened(0.08), kit_rock, kit_ashlar)
	if is_stone:
		_v2_push_box(b, pos - fwd * shaft_r, pos + fwd * shaft_r, right, shaft_r, pos.y + 0.22, pos.y + height_m, col_stone, col_trim, kit_ashlar, kit_trim)
		_v2_push_box(b, pos - fwd * (shaft_r + 0.04), pos + fwd * (shaft_r + 0.04), right, shaft_r + 0.04, pos.y + height_m, pos.y + height_m + 0.11, col_trim.darkened(0.05), col_trim.lightened(0.06), kit_trim, kit_trim)
	else:
		_v2_push_box(b, pos - fwd * shaft_r, pos + fwd * shaft_r, right, shaft_r, embed_y + 0.08, pos.y + height_m, col_timber.darkened(0.05), col_timber.lightened(0.08), kit_timber, kit_timber)
		_v2_push_box(b, pos - fwd * (shaft_r * 0.78), pos + fwd * (shaft_r * 0.78), right, shaft_r * 0.78, pos.y + height_m, pos.y + height_m + 0.09, col_timber.lightened(0.04), col_timber.lightened(0.14), kit_timber, kit_timber)


## Organic multi-height sculpted hedgerow segment with earthy mossy soil + fieldstone
## verge bank, rustic split-rail timber armature, and irregular overlapping stepped
## hawthorn/moss/olive foliage clumps (0.75..1.45m) — zero sterile concrete curbs or
## uniform LEGO-tombstone blocks!
static func _v2_push_organic_hedgerow_segment(
	b: V2SurfaceAcc,
	p0: Vector3,
	p1: Vector3,
	right: Vector3,
	fwd: Vector3,
	embed_bot: float,
	y_mid: float,
	col_stone: Color,
	col_timber: Color,
	seed_salt: int,
	height_scale: float = 1.0
) -> void:
	var seg_len: float = Vector2(p1.x - p0.x, p1.z - p0.z).length()
	if seg_len < 0.25:
		return
	var col_soil := Color(0.28, 0.24, 0.18, 1.0)
	var col_moss_bank := Color(0.24, 0.30, 0.18, 1.0)
	var col_peb := col_stone.lerp(Color(0.38, 0.40, 0.31, 1.0), 0.35)
	var kit_bank := Vector2(V2_KIT_SOIL, V2_KIT_MOSS)
	var kit_peb := Vector2(V2_KIT_ROCK, V2_KIT_MOSS)
	var kit_timber := Vector2(V2_KIT_TIMBER_DECK, V2_KIT_SOIL)
	var kit_leaf := Vector2(V2_KIT_MOSS, V2_KIT_MEADOW)
	var sem_leaf_side := Vector4(0.86, 0.0, 0.14, 0.0)
	var sem_leaf_top := Vector4(0.92, 0.0, 0.08, 0.0)
	var palette: Array[Color] = [
		Color(0.17, 0.29, 0.15, 1.0),
		Color(0.22, 0.35, 0.18, 1.0),
		Color(0.28, 0.39, 0.19, 1.0),
		Color(0.24, 0.31, 0.16, 1.0),
		Color(0.19, 0.33, 0.17, 1.0),
	]

	# 1. Low earthy mossy soil bank (replaces flat grey concrete curb!)
	_v2_push_box(b, p0, p1, right, 0.44, embed_bot, y_mid + 0.16, col_soil, col_moss_bank, kit_bank, kit_bank, Vector4(0.35, 0.0, 0.65, 0.0), Vector4(0.55, 0.0, 0.45, 0.0))

	# 2. Rustic split-rail timber stake + lower horizontal rail woven through hedge spine
	_v2_push_box(b, p0 - fwd * 0.075, p0 + fwd * 0.075, right, 0.075, embed_bot + 0.06, p0.y + 0.92 * height_scale, col_timber.darkened(0.08), col_timber.lightened(0.05), kit_timber, kit_timber)
	_v2_push_box(b, p0, p1, right, 0.05, y_mid + 0.32 * height_scale, y_mid + 0.42 * height_scale, col_timber.darkened(0.10), col_timber, kit_timber, kit_timber)

	# 3. 3 to 5 irregular multi-height stepped foliage clusters + mossy toe fieldstones
	var clumps: int = clampi(int(round(seg_len / 0.72)), 2, 5)
	for ci: int in range(clumps):
		var frac: float = (float(ci) + 0.5) / float(clumps)
		var cp: Vector3 = p0.lerp(p1, frac)
		var h: int = _hash_i32(int(floorf(cp.x * 3.0)), int(floorf(cp.z * 3.0)), seed_salt ^ (ci * 97 + 19))
		var r0: float = float(h & 255) / 255.0
		var r1: float = float((h >> 8) & 255) / 255.0
		var r2: float = float((h >> 16) & 255) / 255.0
		var r3: float = float((h >> 24) & 127) / 127.0

		var lat_shift: float = (r0 - 0.5) * 0.28
		var clump_h: float = lerpf(0.75, 1.45, r1) * height_scale
		var half_l: float = clampf((seg_len / float(clumps)) * lerpf(0.56, 0.76, r2), 0.30, 0.62)
		var half_w: float = lerpf(0.36, 0.58, r3)
		var cpos: Vector3 = cp + right * lat_shift
		var c_base: Color = palette[posmod(h, palette.size())]
		var c_hi: Color = palette[posmod(h >> 3, palette.size())].lightened(0.08 + r2 * 0.06)
		var c_shadow: Color = c_base.darkened(0.18)

		# Woody lower under-bush nestled into the mossy earth verge
		var y0: float = cpos.y + 0.10
		var y1: float = cpos.y + clump_h * 0.38
		var y2: float = cpos.y + clump_h * 0.76
		var y3: float = cpos.y + clump_h
		_v2_push_box(b, cpos - fwd * (half_l * 0.86), cpos + fwd * (half_l * 0.86), right, half_w * 0.84, y0, y1, c_shadow, c_base, kit_leaf, kit_leaf, sem_leaf_side, sem_leaf_top)

		# Stepped overhanging mid-canopy bulge (irregular lateral & longitudinal protrusion)
		var mid_off: Vector3 = right * ((r2 - 0.5) * 0.14) + fwd * ((r0 - 0.5) * 0.08)
		var mp: Vector3 = cpos + mid_off
		_v2_push_box(b, mp - fwd * (half_l * 1.06), mp + fwd * (half_l * 1.06), right, half_w * 1.08, y1 - 0.04, y2, c_base, c_hi, kit_leaf, kit_leaf, sem_leaf_side, sem_leaf_top)

		# Offset upper organic foliage crown tuft
		var top_off: Vector3 = right * ((r3 - 0.5) * 0.22) + fwd * ((r1 - 0.5) * 0.14)
		var tp: Vector3 = mp + top_off
		_v2_push_box(b, tp - fwd * (half_l * 0.72), tp + fwd * (half_l * 0.72), right, half_w * 0.72, y2 - 0.04, y3, c_base.lightened(0.03), c_hi.lightened(0.07), kit_leaf, kit_leaf, sem_leaf_side, sem_leaf_top)

		# Occasional subtle wild hawthorn berry / cream blossom sprig
		if (h % 3) == 0:
			var b_col: Color = Color(0.62, 0.24, 0.20, 1.0) if ((h & 1) == 0) else Color(0.76, 0.74, 0.62, 1.0)
			var bp: Vector3 = mp + right * (half_w * (0.98 if ((h >> 2) & 1) == 0 else -0.98))
			_v2_push_box(b, bp - fwd * 0.07, bp + fwd * 0.07, right, 0.06, y1 + 0.12, y1 + 0.24, b_col.darkened(0.10), b_col, kit_leaf, kit_leaf, sem_leaf_side, sem_leaf_top)

		# Mossy fieldstone tucked into the soil toe on alternating clumps
		if (ci % 2) == 0:
			var toe_sgn: float = 1.0 if ((h & 1) == 0) else -1.0
			var stone_p: Vector3 = cp + right * (toe_sgn * (0.34 + r0 * 0.14))
			_v2_push_pebble(b, Vector3(stone_p.x, cpos.y + 0.02, stone_p.z), right, fwd, 0.18 + r2 * 0.10, 0.12 + r1 * 0.09, 0.16 + r3 * 0.08, col_peb.lightened(0.04), col_peb.darkened(0.16), kit_peb)


static func _v2_to_arrays(b: V2SurfaceAcc) -> Array:
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	if b == null or b.pos.is_empty():
		return arrays
	arrays[Mesh.ARRAY_VERTEX] = b.pos
	arrays[Mesh.ARRAY_NORMAL] = b.nrm
	arrays[Mesh.ARRAY_COLOR] = b.col
	arrays[Mesh.ARRAY_TEX_UV] = b.uv
	arrays[Mesh.ARRAY_TEX_UV2] = b.uv2
	arrays[Mesh.ARRAY_CUSTOM0] = b.c0
	arrays[Mesh.ARRAY_CUSTOM1] = b.c1
	arrays[Mesh.ARRAY_CUSTOM2] = b.c2
	arrays[Mesh.ARRAY_INDEX] = b.idx
	return arrays


static func _v2_commit_mesh(b: V2SurfaceAcc, mat: Material = null) -> ArrayMesh:
	var use_mat: Material = mat if mat != null else GroundMaterial.shared()
	return MeshUploader.upload_ground_arrays(_v2_to_arrays(b), use_mat)


## WP-BLD-2: Builds a stepped coursed-ashlar regional retaining plinth skirt +
## automatic doorway porch stairs (0.1875m riser x 0.375m tread, <= 16 risers)
## with Jolt collision, V2 SeedGroundMaterial attributes & GroundContacts.RECEIVER_LAYER
## so regional/wilderness buildings tolerate slopes up to 2.5m with 0 floating corners and 0 buried doors.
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

	var acc := V2SurfaceAcc.new()
	var kit_foot := Vector2(V2_KIT_ROCK, V2_KIT_CURB_STONE)
	var kit_ashlar := Vector2(V2_KIT_CURB_STONE, V2_KIT_ASHLAR)
	var kit_stair := Vector2(V2_KIT_STAIR_TREAD, V2_KIT_CURB_STONE)

	# 1. Stepped lower battered footing base (flared +0.16m outward into hillside)
	var foot_top_y: float = minf(top_y - 0.14, bottom_y + maxf(0.32, plinth_h * 0.32))
	_v2_push_aabb_local(
		acc,
		Vector3(min_x - 0.16, bottom_y, min_z - 0.16),
		Vector3(max_x + 0.16, foot_top_y, max_z + 0.16),
		col_foot,
		col_wall.darkened(0.08),
		kit_foot,
		kit_ashlar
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
			_v2_push_aabb_local(
				acc,
				Vector3(min_x + inset, cy0, min_z + inset),
				Vector3(max_x - inset, cy1, max_z - inset),
				c_tint,
				col_cap.darkened(0.05),
				kit_ashlar,
				kit_ashlar
			)

	# 3. Projecting dressed water-table cornice cap right under the building floor datum
	_v2_push_aabb_local(
		acc,
		Vector3(min_x - 0.06, cap_bot_y, min_z - 0.06),
		Vector3(max_x + 0.06, top_y, max_z + 0.06),
		col_wall.lightened(0.05),
		col_cap,
		kit_ashlar,
		Vector2(V2_KIT_ASHLAR, V2_KIT_CURB_STONE)
	)

	# 4. Four corner rusticated masonry quoins (or soaked timber stilt pilings + ledger beams for marsh_fen!)
	var is_marsh_stilt: bool = (biome_id == "marsh_fen")
	if is_marsh_stilt:
		var col_pile := Color("3b2c1e")
		var col_pile_top := Color("59422d")
		var col_sill := Color("6c5035")
		var col_sill_top := Color("826243")
		var kit_stilt := Vector2(V2_KIT_STAIR_TREAD, V2_KIT_ASHLAR)
		var pile_hw: float = 0.24
		# Heavy soaked timber perimeter pilings every ~2.2m hugging all 4 facades
		var nx_piles: int = maxi(2, int(round(sx / 2.2)) + 1)
		var nz_piles: int = maxi(2, int(round(sz / 2.2)) + 1)
		for ix: int in range(nx_piles):
			var px: float = lerpf(min_x - 0.08, max_x + 0.08, float(ix) / float(nx_piles - 1))
			for pz_edge: float in [min_z - 0.08, max_z + 0.08]:
				_v2_push_aabb_local(
					acc,
					Vector3(px - pile_hw, bottom_y - 0.15, pz_edge - pile_hw),
					Vector3(px + pile_hw, top_y + 0.04, pz_edge + pile_hw),
					col_pile, col_pile_top, kit_stilt, kit_stilt
				)
		for iz: int in range(1, nz_piles - 1):
			var pz: float = lerpf(min_z - 0.08, max_z + 0.08, float(iz) / float(nz_piles - 1))
			for px_edge: float in [min_x - 0.08, max_x + 0.08]:
				_v2_push_aabb_local(
					acc,
					Vector3(px_edge - pile_hw, bottom_y - 0.15, pz - pile_hw),
					Vector3(px_edge + pile_hw, top_y + 0.04, pz + pile_hw),
					col_pile, col_pile_top, kit_stilt, kit_stilt
				)
		# Projecting horizontal timber sill ledger beams & mid-height cross-bracing tie beams
		_v2_push_aabb_local(
			acc,
			Vector3(min_x - 0.22, top_y - 0.24, min_z - 0.22),
			Vector3(max_x + 0.22, top_y + 0.03, max_z + 0.22),
			col_sill, col_sill_top, kit_stilt, kit_stilt
		)
		var mid_brace_y: float = lerpf(bottom_y + 0.25, top_y - 0.28, 0.55)
		if top_y - bottom_y >= 0.72:
			_v2_push_aabb_local(
				acc,
				Vector3(min_x - 0.16, mid_brace_y - 0.10, min_z - 0.16),
				Vector3(max_x + 0.16, mid_brace_y + 0.10, max_z + 0.16),
				col_pile_top, col_sill, kit_stilt, kit_stilt
			)
	else:
		var q_sz: float = clampf(minf(sx, sz) * 0.09, 0.24, 0.44)
		for qx_s: float in [-1.0, 1.0]:
			for qz_s: float in [-1.0, 1.0]:
				var qx: float = min_x if qx_s < 0.0 else max_x
				var qz: float = min_z if qz_s < 0.0 else max_z
				_v2_push_aabb_local(
					acc,
					Vector3(qx - q_sz * 0.5, bottom_y, qz - q_sz * 0.5),
					Vector3(qx + q_sz * 0.5, top_y + 0.02, qz + q_sz * 0.5),
					col_cap.darkened(0.10),
					col_cap.lightened(0.04),
					kit_ashlar,
					kit_ashlar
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
		_v2_push_aabb_local(
			acc,
			Vector3(cx - half_sw, bottom_y, z_start),
			Vector3(cx + half_sw, floor_y + 0.02, z_start + landing_d),
			col_wall,
			col_cap,
			kit_ashlar,
			kit_stair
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
			_v2_push_aabb_local(
				acc,
				Vector3(cx - half_sw, step_bot, sz0),
				Vector3(cx + half_sw, step_top, sz1),
				col_foot,
				col_step,
				kit_ashlar,
				kit_stair
			)
			stair_colliders.append({
				"center": Vector3(cx, (step_bot + step_top) * 0.5, (sz0 + sz1) * 0.5),
				"size": Vector3(stair_w, maxf(0.1, step_top - step_bot), REGIONAL_STAIR_TREAD_M),
			})
		# Twin flanking low stone cheek walls beside the stair run
		var total_run_z: float = landing_d + float(riser_count) * REGIONAL_STAIR_TREAD_M
		for side_s: float in [-1.0, 1.0]:
			var cheek_x0: float = cx + side_s * (half_sw + 0.14) - 0.14
			_v2_push_aabb_local(
				acc,
				Vector3(cheek_x0, bottom_y, z_start),
				Vector3(cheek_x0 + 0.28, floor_y + 0.22, z_start + total_run_z),
				col_wall.darkened(0.06),
				col_cap,
				kit_ashlar,
				kit_ashlar
			)

	var mat: Material = options.get("material", null) as Material
	if mat == null:
		mat = GroundMaterial.shared()
	var mesh: ArrayMesh = _v2_commit_mesh(acc, mat)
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
	plinth_root.set_meta("stilt_supported", is_marsh_stilt)
	plinth_root.set_meta("material_layout_version", 2)
	plinth_root.set_meta("has_v2_surface_channels", true)

	var mi := MeshInstance3D.new()
	mi.name = "PlinthAshlarMesh"
	mi.mesh = mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	mi.layers |= GroundContacts.RECEIVER_LAYER
	mi.set_meta("material_layout_version", 2)
	mi.set_meta("has_v2_surface_channels", true)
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

	# 2. Adaptive stepped ashlar retaining plinth + doorway porch stairs (civilized buildings only;
	# monster lair structures use rustic earthen/timber bedding baked into LairClearingAndPerimeter)
	var is_building: bool = job.role in BUILDINGS
	var is_lair_item: bool = job.has("lair_variant_id")
	if not is_lair_item and (is_building or delta_m > 0.14 or min_y_off >= -0.01):
		var plinth_res: Dictionary = build_regional_plinth(
			rect,
			0.0,
			terrain_min_y - floor_y,
			front_y - floor_y,
			biome_id,
			{"material": GroundMaterial.shared(), "embed_m": REGIONAL_PLINTH_EMBED_M}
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


func _mount(job: Dictionary, group: Dictionary, sample_ground: Callable, allow_blocking: bool, budget_deadline_usec: int = 0) -> bool:
	var rect := _asset_rect(job.entry)
	if not rect.has_area() or _hydrator == null:
		_missing[job.entry] = true
		return true
	# Guarantee graded monster lair camp floor is built BEFORE any lair prop grounds onto it,
	# regardless of queue ordering (direct spawn vs viewer-sorted streaming). Guarded by
	# lair_earthworks_attempted so an empty mesh never triggers a per-prop retry storm.
	if (job.has("lair_variant_id") or str(group.get("kind", "")) in ["monster_lair", "camp"]) \
			and not bool(group.get("lair_earthworks_built", false)) \
			and not bool(group.get("lair_earthworks_attempted", false)):
		for ew_v: Variant in (group.get("jobs", []) as Array):
			if ew_v is Dictionary and bool((ew_v as Dictionary).get("lair_camp_earthworks", false)):
				if not _build_lair_camp_earthworks_job(ew_v as Dictionary, group, sample_ground, budget_deadline_usec):
					return false
				break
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
	var local_y_off: float = float(job.get("local_y_offset_m", 0.0))
	var sc_f: float = maxf(0.1, float(job.get("scale", 1.0)))
	var point := Vector3(job.point.x, y - min_y_off * sc_f + local_y_off, job.point.y)
	if is_instance_valid(job.node):
		if not job.node.position.is_equal_approx(point):
			job.node.position = point
			Fixtures.invalidate(job.node)
		return true
	var transform_m := Transform3D(Basis(Vector3.UP, job.yaw).scaled(Vector3.ONE * sc_f), point)
	var creature: bool = job.role == "pasture"
	var use_collision: bool = grounded_struct or job.role in ["farm", "verge_fence", "vignette_fence", "vignette_anchor", "market_well_shell", "market_stall", "market_bench", "market_notice_board", "layout_gatehouse", "layout_wall", "lair_structure", "lair_palisade", "lair_totem", "lair_patrol_post", "lair_loot"] or job.has("round6_slot")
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
	node.set_meta("grounded_y_m", y)
	if job.has("round6_slot"):
		node.set_meta("round6_slot", job.round6_slot)
	if job.has("vignette_archetype"):
		node.set_meta("vignette_archetype", str(job.get("vignette_archetype", "")))
	if job.has("roadside_landmark_archetype"):
		node.set_meta("roadside_landmark_archetype", str(job.get("roadside_landmark_archetype", "")))
		group["roadside_landmarks"] = int(group.get("roadside_landmarks", 0)) + 1
	if job.has("layout_variant_id"):
		node.set_meta("layout_variant_id", str(job.get("layout_variant_id", "")))
		node.set_meta("slot_id", str(job.get("slot_id", "")))
		node.set_meta("slot_role", str(job.get("slot_role", "")))
	if job.has("lair_variant_id"):
		node.set_meta("lair_variant_id", str(job.get("lair_variant_id", "")))
		node.set_meta("lair_faction_id", str(job.get("lair_faction_id", "")))
		node.set_meta("slot_id", str(job.get("slot_id", "")))
		node.set_meta("slot_role", str(job.get("slot_role", "")))
	if bool(job.get("dry_shell_only", false)):
		node.set_meta("dry_shell_only", true)
	node.set_meta("regional_building", building)
	var meta_dict: Dictionary = res.get("meta", {}) as Dictionary if (res.get("meta", null) is Dictionary) else {}
	if needs_fusion:
		_attach_building_grounding(node, job, rect, y, min_y_off, meta_dict, group)
	if job.role == "crossing":
		# RTX 4060 perf win: simplified box deck + twin parapet rails instead of synchronous LOD0
		# create_trimesh_collision() on every child mesh (eliminates main-thread streaming hitches
		# while keeping the channel below the deck open and passable).
		_attach_crossing_box_collision(node, rect, meta_dict)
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


static func _attach_crossing_box_collision(node: Node3D, rect: Rect2, meta: Dictionary = {}) -> StaticBody3D:
	var min_y: float = 0.0
	var size_y: float = 1.6
	var bounds_v: Variant = meta.get("bounds", null)
	if bounds_v is Dictionary:
		var b_min: Variant = (bounds_v as Dictionary).get("min", null)
		var b_sz: Variant = (bounds_v as Dictionary).get("size", null)
		if b_min is Dictionary and (b_min as Dictionary).has("y"):
			min_y = float((b_min as Dictionary)["y"])
		if b_sz is Dictionary and (b_sz as Dictionary).has("y"):
			size_y = maxf(float((b_sz as Dictionary)["y"]), 0.6)
	var cx: float = rect.position.x + rect.size.x * 0.5
	var cz: float = rect.position.y + rect.size.y * 0.5
	var sx: float = maxf(rect.size.x, 1.2)
	var sz: float = maxf(rect.size.y, 1.2)
	var deck_h: float = 0.38
	var deck_top_y: float = min_y + clampf(size_y * 0.36, 0.32, 1.65)
	var body := StaticBody3D.new()
	body.name = "CrossingDeckCollision"
	body.set_meta("crossing_collider_mode", "simplified_box_deck")
	var deck_cs := CollisionShape3D.new()
	deck_cs.name = "DeckBox"
	var deck_box := BoxShape3D.new()
	deck_box.size = Vector3(sx, deck_h, sz)
	deck_cs.shape = deck_box
	deck_cs.position = Vector3(cx, deck_top_y - deck_h * 0.5, cz)
	body.add_child(deck_cs)
	var rail_h: float = 0.85
	var rail_t: float = 0.24
	var span_along_x: bool = sx >= sz
	for side_s: float in [-1.0, 1.0]:
		var rail_cs := CollisionShape3D.new()
		rail_cs.name = "ParapetRail_%d" % (0 if side_s < 0.0 else 1)
		var rail_box := BoxShape3D.new()
		if span_along_x:
			rail_box.size = Vector3(sx, rail_h, rail_t)
			rail_cs.position = Vector3(cx, deck_top_y + rail_h * 0.5, cz + side_s * maxf(sz * 0.5 - rail_t * 0.5, 0.35))
		else:
			rail_box.size = Vector3(rail_t, rail_h, sz)
			rail_cs.position = Vector3(cx + side_s * maxf(sx * 0.5 - rail_t * 0.5, 0.35), deck_top_y + rail_h * 0.5, cz)
		rail_cs.shape = rail_box
		body.add_child(rail_cs)
	node.add_child(body)
	node.set_meta("crossing_collider_mode", "simplified_box_deck")
	return body


func _get_regional_shadow_cutoffs() -> Dictionary:
	if _shadow_cutoff_cache.is_empty():
		var pg: Dictionary = WorldgenConfig.get_section("perf_guardrails")
		var cut_v: Variant = pg.get("regional_shadow_cutoff_m", {})
		var cut: Dictionary = cut_v as Dictionary if (cut_v is Dictionary) else {}
		_shadow_cutoff_cache = {
			"building": maxf(float(cut.get("building", 140.0)), 16.0),
			"prop": maxf(float(cut.get("prop", 95.0)), 12.0),
			"backdrop_tree": maxf(float(cut.get("backdrop_tree", 95.0)), 12.0),
		}
	return _shadow_cutoff_cache


func _shadow_cutoff_for_role(node: Node3D, mrole: String) -> float:
	var cutoffs: Dictionary = _get_regional_shadow_cutoffs()
	if mrole in ["town_backdrop_tree", "town_backdrop_foliage"]:
		return float(cutoffs["backdrop_tree"])
	if bool(node.get_meta("regional_building", false)) or bool(node.get_meta("modular_bridge", false)) \
			or mrole in ["capital_masterplan", "town_gate", "town_cottage_yard"]:
		return float(cutoffs["building"])
	return float(cutoffs["prop"])


func _horizontal_dist_to_focus(target_node: Node3D, fallback_node: Node3D) -> float:
	if not _focus.is_finite():
		return 0.0
	var p3: Vector3 = target_node.position
	if target_node is MultiMeshInstance3D:
		var mmi: MultiMeshInstance3D = target_node as MultiMeshInstance3D
		if mmi.custom_aabb.has_volume():
			p3 = mmi.custom_aabb.get_center()
			if target_node.is_inside_tree():
				p3 = target_node.global_transform * p3
		elif target_node.is_inside_tree():
			p3 = target_node.global_position
	elif target_node is MeshInstance3D:
		var mi: MeshInstance3D = target_node as MeshInstance3D
		if p3.length_squared() < 1e-4 and mi.mesh != null:
			var maabb: AABB = mi.mesh.get_aabb()
			if maabb.has_volume():
				if target_node.is_inside_tree():
					p3 = target_node.global_transform * maabb.get_center()
				elif fallback_node != null:
					var base_p: Vector3 = fallback_node.global_position if fallback_node.is_inside_tree() else fallback_node.position
					p3 = base_p + maabb.get_center()
				else:
					p3 = maabb.get_center()
			elif target_node.is_inside_tree():
				p3 = target_node.global_position
		elif target_node.is_inside_tree():
			p3 = target_node.global_position
	elif target_node.is_inside_tree():
		p3 = target_node.global_position
	elif p3.length_squared() < 1e-4 and fallback_node != null:
		p3 = fallback_node.global_position if fallback_node.is_inside_tree() else fallback_node.position
	return Vector2(p3.x, p3.z).distance_to(_focus)


func _visibility(node: Node3D) -> void:
	var rrole: String = str(node.get_meta("regional_role", ""))
	var is_masterplan: bool = rrole == "capital_masterplan"
	var is_footpath: bool = rrole in ["wilderness_footpath", "town_door_footpath", "market_square_relief", "town_agricultural_belt", "settlement_terrace_ground"]
	var is_backdrop_root: bool = rrole in ["town_backdrop_foliage", "town_backdrop_tree", "town_backdrop_shrub"]
	var major: bool = node.get_meta("regional_building", false) or bool(node.get_meta("modular_bridge", false)) \
		or rrole in ["town_cottage_yard", "town_gate"]
	var far := 560.0 if is_masterplan else (360.0 if is_footpath else (240.0 if is_backdrop_root else (292.0 if major else (252.0 if node.has_meta("route") else 158.0))))
	var high: bool = _tier.to_lower() in ["high", "ultra"]
	if node is GeometryInstance3D:
		var gi_root: GeometryInstance3D = node as GeometryInstance3D
		gi_root.visibility_range_begin = 0.0
		gi_root.visibility_range_end = far
		gi_root.visibility_range_end_margin = 18.0
		gi_root.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
		var root_cutoff: float = _shadow_cutoff_for_role(node, rrole)
		if not major:
			root_cutoff = minf(root_cutoff, 95.0)
		gi_root.set_meta("shadow_cutoff_m", root_cutoff)
		if is_footpath or is_backdrop_root or rrole in ["town_backdrop_shrub", "town_verge_wall"] or str(gi_root.name).begins_with("MM_Backdrop_"):
			gi_root.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		elif _horizontal_dist_to_focus(node, node) > root_cutoff:
			gi_root.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		elif major or high:
			gi_root.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		else:
			gi_root.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for mesh: GeometryInstance3D in node.find_children("*", "GeometryInstance3D", true, false):
		var mrole: String = str(mesh.get_meta("regional_role", rrole))
		var is_backdrop_tree: bool = mrole == "town_backdrop_tree" or (str(mesh.name).begins_with("MM_Backdrop_") and mrole != "town_backdrop_shrub")
		var is_backdrop_shrub: bool = mrole == "town_backdrop_shrub"
		var mesh_far: float = 240.0 if is_backdrop_tree else (140.0 if is_backdrop_shrub else far)
		mesh.visibility_range_begin = 0.0
		mesh.visibility_range_end = mesh_far
		mesh.visibility_range_end_margin = 16.0 if is_backdrop_tree else 14.0
		mesh.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
		var cutoff: float = _shadow_cutoff_for_role(node, mrole)
		if not major:
			cutoff = minf(cutoff, 95.0)
		mesh.set_meta("shadow_cutoff_m", cutoff)
		var is_backdrop_mm: bool = (
			is_backdrop_root
			or is_backdrop_tree
			or is_backdrop_shrub
			or mrole in ["town_backdrop_foliage", "town_backdrop_tree", "town_backdrop_shrub", "settlement_terrace_ground", "town_verge_wall", "town_verge_hedge", "town_verge_flora"]
			or str(mesh.name).begins_with("MM_Backdrop_")
		)
		if is_footpath or is_backdrop_mm:
			mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		elif _horizontal_dist_to_focus(mesh, node) > cutoff:
			mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		elif major or high:
			mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		else:
			mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF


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
			_:
				if bool(job.get("market_square_well", false)):
					well_cnt += 1
	var summary: Dictionary = {
		"town_id": site_id,
		"culture_id": str(cfg.get("cultureId", ModularSpanAssembler.normalize_culture_id(site_id))),
		"gate_style": str(cfg.get("gateStyle", "steppe_timber")),
		"fence_style": str(cfg.get("fenceStyle", "timber_split_rail")),
		"town_gates": int(group.get("town_gates", 0)),
		"town_market_squares": int(group.get("town_market_squares", 0)),
		"town_perimeter_fences": int(group.get("town_perimeter_fences", 0)),
		"town_door_footpaths": int(group.get("town_door_footpaths", 0)),
		"town_cottage_yards": int(group.get("town_cottage_yards", 0)),
		"town_agricultural_beds": int(group.get("town_agricultural_beds", 0)),
		"town_backdrop_trees": int(group.get("town_backdrop_trees", 0)),
		"town_backdrop_shrubs": int(group.get("town_backdrop_shrubs", 0)),
		"town_verge_clusters": int(group.get("town_verge_clusters", 0)),
		"town_verge_clusters_per_100m": float(group.get("town_verge_clusters_per_100m", 0.0)),
		"town_verge_wall_hedge_ratio": float(group.get("town_verge_wall_hedge_ratio", 0.0)),
		"town_verge_multimesh_batches": int(group.get("town_verge_multimesh_batches", 0)),
		"terrace_ground_bands": int(group.get("terrace_ground_bands", 0)),
		"terrace_ground_mounted": bool(group.get("terrace_ground_mounted", false)),
		"town_topology": str(group.get("town_topology", "")),
		"plaza_shape": str(group.get("plaza_shape", "")),
		"wetland_water_bodies": int(group.get("wetland_water_bodies", 0)),
		"wetland_boardwalk_mounted": bool(group.get("wetland_boardwalk_mounted", false)),
		"frost_paved": bool(group.get("frost_paved", false)),
		"town_summer_crop_beds": int(group.get("town_summer_crop_beds", 0)),
		"detached_gates": int(group.get("detached_gates", 0)),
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


## Mounts real stepped shallow marsh water lagoons / reed-lined pools inside
## wetland towns (`wetland_boardwalk_spine`, e.g. `town_mistfen`) using ONLY the
## canonical single-spine `SeedWaterDomainRenderer.mount_body()` + `marsh_fen_pool`
## profile (ZERO custom water shaders, ZERO `FOG =`, ZERO leaked material RIDs).
func _build_town_wetland_water(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var site: Dictionary = job.get("site", {}) as Dictionary
	var site_id: String = str(site.get("id", group.root.name))
	var town_cfg: Dictionary = job.get("town_config", _secondary_towns_cfg.get(site_id, {})) as Dictionary
	var town_topology: String = str(job.get("town_topology", Plan.resolve_town_topology(site, town_cfg)))
	var plaza_shape: String = str(job.get("plaza_shape", Plan.plaza_shape_for_topology(town_topology)))
	group["town_topology"] = town_topology
	group["plaza_shape"] = plaza_shape

	if town_topology != "wetland_boardwalk_spine":
		group["wetland_water_bodies"] = 0
		group["wetland_water_pools"] = []
		_refresh_town_infra_summary(group)
		return true

	var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
	var axis: Vector2 = Plan.settlement_axis(center, _sections)
	if axis.length_squared() < 1e-4:
		axis = Vector2.RIGHT
	else:
		axis = axis.normalized()
	var axis_ang: float = axis.angle()

	# Collect mounted building circles so every marsh lagoon stays strictly clear of foundations
	var bld_checks: Array[Dictionary] = []
	for bjob: Dictionary in (group.get("jobs", []) as Array):
		if str(bjob.get("role", "")) in BUILDINGS and bjob.get("point", null) is Vector2:
			bld_checks.append({
				"pos": bjob["point"] as Vector2,
				"r": maxf(_half_bounds(str(bjob.get("entry", ""))).length(), 4.6),
			})

	# Three prominent organic marsh lagoons carved cleanly into wetland_boardwalk_spine's
	# open NW, NE, and SE pockets, paired with projecting wooden dock piers from the boardwalk!
	var pool_specs: Array[Dictionary] = [
		{
			"id": "nw_fen_lagoon",
			"local": Vector2(-21.8, -24.2),
			"rx": 6.9,
			"rz": 5.2,
			"phase": 0.4,
			"dock_from_local": Vector2(-13.2, -20.4),
			"dock_to_local": Vector2(-20.8, -23.4),
		},
		{
			"id": "ne_dock_pool",
			"local": Vector2(21.8, -24.2),
			"rx": 6.9,
			"rz": 5.2,
			"phase": 2.1,
			"dock_from_local": Vector2(13.2, -20.4),
			"dock_to_local": Vector2(20.8, -23.4),
		},
		{
			"id": "se_marsh_backwater",
			"local": Vector2(22.8, 25.0),
			"rx": 8.0,
			"rz": 6.2,
			"phase": 4.0,
			"dock_from_local": Vector2(13.8, 20.6),
			"dock_to_local": Vector2(21.8, 24.4),
		},
	]

	const POLY_VERTS: int = 16
	var prepared_pools: Array[Dictionary] = []
	for p_idx: int in range(pool_specs.size()):
		var spec: Dictionary = pool_specs[p_idx]
		var loc_c: Vector2 = spec["local"] as Vector2
		var w_ctr: Vector2 = center + loc_c.rotated(axis_ang)
		var rx_base: float = float(spec["rx"])
		var rz_base: float = float(spec["rz"])
		var ph: float = float(spec["phase"])

		var g_ctr: Dictionary = sample_ground.call(w_ctr.x, w_ctr.y)
		if bool(g_ctr.get("pending", false)):
			return false
		var ctr_y: float = float(g_ctr.get("height_m", NAN))
		if not is_finite(ctr_y):
			continue

		var poly := PackedVector2Array()
		var rim_outer := PackedVector2Array()
		var rim_heights := PackedFloat32Array()
		var outer_heights := PackedFloat32Array()
		var h_min: float = ctr_y
		var h_max: float = ctr_y
		var max_eff_rx: float = 0.0
		var max_eff_rz: float = 0.0
		var valid_poly: bool = true

		for vi: int in range(POLY_VERTS):
			var ang: float = float(vi) * (TAU / float(POLY_VERTS))
			var lobe: float = 1.0 + 0.13 * sin(ang * 3.0 + ph) + 0.07 * cos(ang * 5.0 - ph * 0.7)
			var scale_try: float = 1.0
			var w_pt: Vector2 = w_ctr
			while scale_try >= 0.45:
				var lx: float = cos(ang) * rx_base * lobe * scale_try
				var lz: float = sin(ang) * rz_base * lobe * scale_try
				var cand: Vector2 = w_ctr + Vector2(lx, lz).rotated(axis_ang)
				var blocked: bool = (not _outside.call(cand)) or (_min_road_edge_distance(cand) < 1.65)
				if not blocked:
					for bc: Dictionary in bld_checks:
						if cand.distance_to(bc["pos"] as Vector2) < float(bc["r"]) + 2.35:
							blocked = true
							break
				if not blocked:
					w_pt = cand
					max_eff_rx = maxf(max_eff_rx, absf(lx))
					max_eff_rz = maxf(max_eff_rz, absf(lz))
					break
				scale_try -= 0.12
			var g_v: Dictionary = sample_ground.call(w_pt.x, w_pt.y)
			if bool(g_v.get("pending", false)):
				return false
			var hy: float = float(g_v.get("height_m", NAN))
			if not is_finite(hy):
				valid_poly = false
				break
			h_min = minf(h_min, hy)
			h_max = maxf(h_max, hy)
			poly.append(w_pt)
			rim_heights.append(hy)
			var out_delta: Vector2 = w_pt - w_ctr
			var out_dir: Vector2 = out_delta.normalized() if out_delta.length_squared() > 1e-8 else Vector2(cos(ang), sin(ang)).rotated(axis_ang)
			var out_pt: Vector2 = w_pt + out_dir * 1.35
			var g_o: Dictionary = sample_ground.call(out_pt.x, out_pt.y)
			if bool(g_o.get("pending", false)):
				return false
			var oy: float = float(g_o.get("height_m", hy))
			if not is_finite(oy):
				oy = hy
			rim_outer.append(out_pt)
			outer_heights.append(oy)
			h_min = minf(h_min, oy)

		if not valid_poly or poly.size() < 6 or max_eff_rx < 3.0 or max_eff_rz < 2.6:
			continue

		# Sample interior cross-points so water_y strictly clears any local mound inside the pool
		for f_in: Vector2 in [Vector2(0.45, 0.0), Vector2(-0.45, 0.0), Vector2(0.0, 0.45), Vector2(0.0, -0.45)]:
			var ip: Vector2 = w_ctr + Vector2(f_in.x * max_eff_rx, f_in.y * max_eff_rz).rotated(axis_ang)
			var g_i: Dictionary = sample_ground.call(ip.x, ip.y)
			if bool(g_i.get("pending", false)):
				return false
			var iy: float = float(g_i.get("height_m", ctr_y))
			if is_finite(iy):
				h_max = maxf(h_max, iy)

		# Impounded terraced marsh-weir surface datum strictly above interior terrain
		# (wrapped by sculpted mossy-peat & dark timber-crib dike walls plunging -0.65m into slope!)
		var water_y: float = h_max + 0.28
		prepared_pools.append({
			"id": "%s_%s" % [site_id, str(spec["id"])],
			"short_id": str(spec["id"]),
			"center": w_ctr,
			"rx": max_eff_rx,
			"rz": max_eff_rz,
			"angle": axis_ang,
			"poly": poly,
			"rim_outer": rim_outer,
			"rim_heights": rim_heights,
			"outer_heights": outer_heights,
			"water_y": water_y,
			"h_min": h_min,
			"h_max": h_max,
			"dock_from": center + (spec["dock_from_local"] as Vector2).rotated(axis_ang),
			"dock_to": center + (spec["dock_to_local"] as Vector2).rotated(axis_ang),
		})

	if prepared_pools.is_empty():
		group["wetland_water_bodies"] = 0
		group["wetland_water_pools"] = []
		_refresh_town_infra_summary(group)
		return true

	var wetland_root := Node3D.new()
	wetland_root.name = "TownWetlandWater"
	wetland_root.set_meta("regional_role", "town_wetland_water")
	wetland_root.set_meta("entry_id", "town_wetland_water_%s" % site_id)
	wetland_root.set_meta("town_id", site_id)
	wetland_root.set_meta("town_topology", town_topology)
	wetland_root.set_meta("hydrated_from", "procedural_infra")
	wetland_root.set_meta("fallback_resolved", false)

	var eff_tier: String = _tier if not _tier.is_empty() else "High"
	var prof: Dictionary = WaterDomainRenderer.get_wilderness_water_profile("marsh_fen_pool")
	var base_marsh_mat: ShaderMaterial = WaterDomainRenderer.water_material(&"basin", eff_tier)
	for param_k: String in [
		"shallow_tint", "mid_teal_tint", "deep_tint", "foam_color",
		"absorption_coeff", "max_absorption_depth_m", "caustic_strength",
		"shore_foam_distance_m", "pier_foam_strength", "wave_amplitude_m",
		"night_fresnel_cap",
	]:
		if prof.has(param_k):
			base_marsh_mat.set_shader_parameter(param_k, prof[param_k])
	# Keep shore foam hugging only the mossy dike rim so marsh pools read as clear reflective emerald-teal
	base_marsh_mat.set_shader_parameter("shore_foam_distance_m", 0.45)
	base_marsh_mat.set_shader_parameter("pier_foam_strength", 0.42)
	base_marsh_mat.set_shader_parameter("wave_amplitude_m", 0.014)

	# Build dark submerged peat/silt basin floors + mossy earthen & timber-crib containment banks
	# into 1 single combined ArrayMesh draw call so zero edges float on sloped hillsides!
	var bed_acc := V2SurfaceAcc.new()
	var col_silt := Color("1c261d")
	var col_silt_edge := Color("2b3626")
	var col_bank_moss := Color("3f4c30")
	var col_bank_peat := Color("31291e")
	var col_crib := Color("4b3826")
	var col_crib_top := Color("654d36")
	var kit_silt := Vector2(V2_KIT_SOIL, V2_KIT_ROCK)
	var kit_bank := Vector2(V2_KIT_MOSS, V2_KIT_SOIL)
	var kit_crib := Vector2(V2_KIT_STAIR_TREAD, V2_KIT_ASHLAR)

	var mounted_count: int = 0
	var pool_records: Array[Dictionary] = []

	for pi: int in range(prepared_pools.size()):
		var pp: Dictionary = prepared_pools[pi]
		var w_ctr: Vector2 = pp["center"] as Vector2
		var rx: float = float(pp["rx"])
		var rz: float = float(pp["rz"])
		var ang: float = float(pp["angle"])
		var poly: PackedVector2Array = pp["poly"] as PackedVector2Array
		var rim_outer: PackedVector2Array = pp["rim_outer"] as PackedVector2Array
		var outer_heights: PackedFloat32Array = pp["outer_heights"] as PackedFloat32Array
		var water_y: float = float(pp["water_y"])
		var dike_crest_y: float = water_y + 0.14
		var bed_center_y: float = float(pp["h_max"]) + 0.03
		var bed_edge_y: float = water_y - 0.05

		var ctr_v3 := Vector3(w_ctr.x, bed_center_y, w_ctr.y)
		var nv: int = poly.size()
		for vi: int in range(nv):
			var vnext: int = (vi + 1) % nv
			var p0: Vector2 = poly[vi]
			var p1: Vector2 = poly[vnext]
			var o0: Vector2 = rim_outer[vi]
			var o1: Vector2 = rim_outer[vnext]
			var oy0: float = outer_heights[vi] - 0.65
			var oy1: float = outer_heights[vnext] - 0.65
			# Recessed dark silt floor under water plane
			var b0 := Vector3(p0.x, bed_edge_y, p0.y)
			var b1 := Vector3(p1.x, bed_edge_y, p1.y)
			_v2_push_tri(bed_acc, ctr_v3, b1, b0, Vector3.UP, col_silt, Vector2(0.5, 0.5), Vector2(1.0, 0.0), Vector2(0.0, 1.0), kit_silt, Vector4(0.0, 0.0, 1.0, 0.0), Vector4(0.0, 0.0, 0.0, 0.85), 0.18)
			# Inner wet bank rise up to mossy dike crest (+0.14m above water_y)
			var c0_in := Vector3(p0.x, dike_crest_y, p0.y)
			var c1_in := Vector3(p1.x, dike_crest_y, p1.y)
			var d0_raw: Vector2 = p0 - w_ctr
			var d1_raw: Vector2 = p1 - w_ctr
			var o0_raw: Vector2 = o0 - p0
			var o1_raw: Vector2 = o1 - p1
			var dir0: Vector2 = d0_raw.normalized() if d0_raw.length_squared() > 1e-8 else (o0_raw.normalized() if o0_raw.length_squared() > 1e-8 else Vector2.RIGHT)
			var dir1: Vector2 = d1_raw.normalized() if d1_raw.length_squared() > 1e-8 else (o1_raw.normalized() if o1_raw.length_squared() > 1e-8 else Vector2.RIGHT)
			var c0_out := Vector3(p0.x + dir0.x * 0.58, dike_crest_y, p0.y + dir0.y * 0.58)
			var c1_out := Vector3(p1.x + dir1.x * 0.58, dike_crest_y, p1.y + dir1.y * 0.58)
			var e0_bot := Vector3(o0.x, minf(oy0, dike_crest_y - 0.45), o0.y)
			var e1_bot := Vector3(o1.x, minf(oy1, dike_crest_y - 0.45), o1.y)
			_v2_push_quad(bed_acc, b0, c0_in, c1_in, b1, col_silt_edge, kit_silt, Vector3.ZERO, Vector4(0.0, 0.1, 0.9, 0.0), Vector4(0.0, 0.0, 0.0, 0.8), 0.25)
			_v2_push_quad(bed_acc, c0_in, c0_out, c1_out, c1_in, col_bank_moss, kit_bank, Vector3.UP, Vector4(0.35, 0.1, 0.55, 0.0), Vector4(0.0, 0.0, 0.0, 0.55), 0.30)
			_v2_push_quad(bed_acc, c0_out, e0_bot, e1_bot, c1_out, col_bank_peat, kit_bank, Vector3.ZERO, Vector4(0.25, 0.15, 0.60, 0.0), Vector4(0.0, 0.0, 0.0, 0.65), 0.35)
			# Weathered timber-crib revetment logs & stakes reinforcing the marsh bank edge
			if (vi % 2) == 0:
				var seg_d3 := Vector3(p1.x - p0.x, 0.0, p1.y - p0.y)
				if seg_d3.length_squared() > 0.04:
					var sf3: Vector3 = seg_d3.normalized()
					var sn3 := Vector3(-sf3.z, 0.0, sf3.x)
					_v2_push_box(bed_acc, c0_in, c1_in, sn3, 0.13, water_y - 0.18, dike_crest_y + 0.04, col_crib, col_crib_top, kit_crib, kit_crib)
					_v2_push_box(bed_acc, c0_in - sf3 * 0.10, c0_in + sf3 * 0.10, sn3, 0.11, minf(oy0, water_y - 0.45), dike_crest_y + 0.26, col_crib.darkened(0.12), col_crib_top, kit_crib, kit_crib)

		var pool_mat: ShaderMaterial = base_marsh_mat if pi == 0 else (base_marsh_mat.duplicate() as ShaderMaterial)
		var bed_cb := func(wx: float, wz: float) -> float:
			var loc: Vector2 = (Vector2(wx, wz) - w_ctr).rotated(-ang)
			var norm_r: float = sqrt((loc.x / maxf(rx, 0.5)) * (loc.x / maxf(rx, 0.5)) + (loc.y / maxf(rz, 0.5)) * (loc.y / maxf(rz, 0.5)))
			var depth_m: float = lerpf(2.25, 0.16, clampf(norm_r, 0.0, 1.0))
			return water_y - depth_m

		var water_node: Node3D = WaterDomainRenderer.mount_body(wetland_root, {
			"id": str(pp["id"]),
			"kind": &"basin",
			"material": pool_mat,
			"polygon_xz": poly,
			"surface_y": water_y,
			"bed_sampler": bed_cb,
			"shore_style": "natural",
			"synchronous": true,
			"quality_tier": eff_tier,
		})
		if water_node != null and int(water_node.get_meta("water_surface_count", 0)) > 0:
			water_node.set_meta("regional_role", "town_wetland_water")
			water_node.set_meta("town_id", site_id)
			mounted_count += 1
			pool_records.append({
				"id": str(pp["id"]),
				"center": w_ctr,
				"rx": rx,
				"rz": rz,
				"angle": ang,
				"water_y": water_y,
				"dock_from": pp["dock_from"],
				"dock_to": pp["dock_to"],
			})
		elif water_node != null:
			_release_node_resources_recursive(water_node)
			if water_node.get_parent() != null:
				water_node.get_parent().remove_child(water_node)
			water_node.free()

	if mounted_count == 0:
		_release_node_resources_recursive(wetland_root)
		wetland_root.free()
		group["wetland_water_bodies"] = 0
		group["wetland_water_pools"] = []
		_refresh_town_infra_summary(group)
		return true

	var bed_mesh: ArrayMesh = _v2_commit_mesh(bed_acc, GroundMaterial.shared())
	if bed_mesh != null and bed_mesh.get_surface_count() > 0:
		var bed_mi := MeshInstance3D.new()
		bed_mi.name = "WetlandBasinBeds"
		bed_mi.mesh = bed_mesh
		bed_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		bed_mi.layers |= GroundContacts.RECEIVER_LAYER
		bed_mi.set_meta("regional_role", "town_wetland_basin")
		bed_mi.set_meta("town_id", site_id)
		bed_mi.set_meta("material_layout_version", 2)
		bed_mi.set_meta("has_v2_surface_channels", true)
		wetland_root.add_child(bed_mi)

	wetland_root.set_meta("wetland_water_bodies", mounted_count)
	group.root.set_meta("wetland_water_bodies", mounted_count)
	group.root.add_child(wetland_root)
	job.node = wetland_root
	group["wetland_water_bodies"] = mounted_count
	group["wetland_water_pools"] = pool_records
	_refresh_town_infra_summary(group)
	_visibility(wetland_root)
	return true


## Builds sculpted multi-voxel overhead Cultural Town Gates / Entry Archways aligned
## strictly perpendicular to every incoming postroad tangent:
## - Twin grounded stone-plinth gate piers seated >= 0.65m into terrain, spaced strictly
##   outside the carriageway (clear_width >= road_w + 1.6m),
## - Flanking cultural guard-bastion buttresses + stepped perimeter wing walls curving
##   along the shared town enclosure radius (48m) so ZERO gates stand detached in fields,
## - Overhead arched stone/timber lintel + cultural gable/battlement canopy with
##   clear_height >= 5.1m (>= 4.8m requirement, ZERO carriageway collider block!),
## - Single combined vertex-colored ArrayMesh per gate (1 draw call!) with metadata.
func _build_town_entrance_threshold(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var site: Dictionary = job.get("site", {}) as Dictionary
	var site_id: String = str(site.get("id", group.root.name))
	var town_cfg: Dictionary = job.get("town_config", _secondary_towns_cfg.get(site_id, {})) as Dictionary
	var biome_id: String = str(site.get("biome_id", town_cfg.get("biome", "wildflower_meadow")))
	var culture_id: String = str(town_cfg.get("cultureId", ModularSpanAssembler.normalize_culture_id(str(site.get("biome_id", site_id)))))
	var gate_style: String = str(town_cfg.get("gateStyle", "steppe_timber"))
	var fence_style_cfg: String = str(town_cfg.get("fenceStyle", "timber_split_rail"))
	var pal: Dictionary = town_cfg.get("gatePalette", {}) as Dictionary
	var town_topology: String = str(job.get("town_topology", Plan.resolve_town_topology(site, town_cfg)))
	var plaza_shape: String = str(job.get("plaza_shape", Plan.plaza_shape_for_topology(town_topology)))
	group["town_topology"] = town_topology
	group["plaza_shape"] = plaza_shape

	var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
	var enc_radius: float = _town_enclosure_radius_m(site)
	var axis: Vector2 = Plan.settlement_axis(center, _sections)
	if axis.length_squared() < 1e-4:
		axis = Vector2.RIGHT
	else:
		axis = axis.normalized()

	var gate_specs: Array[Dictionary] = _discover_town_road_entries(center, axis, enc_radius)
	var wetland_pools: Array = group.get("wetland_water_pools", []) as Array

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

	var col_stone: Color = _palette_color(pal, "stone", Color("a59d8d"))
	var col_stone_alt: Color = _palette_color(pal, "stoneAlt", col_stone.darkened(0.11))
	var col_plinth: Color = _palette_color(pal, "plinth", col_stone.darkened(0.32))
	var col_trim: Color = _palette_color(pal, "trim", col_stone.lightened(0.18))
	var col_timber: Color = _palette_color(pal, "timber", Color("6f5236"))
	var col_roof: Color = _palette_color(pal, "roof", Color("6b422e"))
	var col_banner: Color = _palette_color(pal, "banner", Color("b26e2c"))
	var col_iron: Color = _palette_color(pal, "iron", Color("2c2f34"))
	var col_lantern: Color = _palette_color(pal, "lantern", Color("ffca5c"))
	var kit_ashlar := Vector2(V2_KIT_ASHLAR, V2_KIT_CURB_STONE)
	var kit_plinth := Vector2(V2_KIT_ROCK, V2_KIT_CURB_STONE)
	var kit_trim := Vector2(V2_KIT_CURB_STONE, V2_KIT_ASHLAR)
	var kit_timber := Vector2(V2_KIT_STAIR_TREAD, V2_KIT_ASHLAR)
	var kit_cobble := Vector2(V2_KIT_COBBLE, V2_KIT_CURB_STONE)

	var threshold_root := Node3D.new()
	threshold_root.name = "TownEntranceThreshold"
	threshold_root.set_meta("regional_role", "town_gate")
	threshold_root.set_meta("entry_id", "town_entrance_%s" % site_id)
	threshold_root.set_meta("hydrated_from", "procedural_infra")
	threshold_root.set_meta("fallback_resolved", false)
	threshold_root.set_meta("town_id", site_id)
	threshold_root.set_meta("gate_style", gate_style)
	threshold_root.set_meta("culture_id", culture_id)
	threshold_root.set_meta("enclosure_radius_m", enc_radius)

	var mounted_gates: int = 0
	var gate_wing_anchors: Array[Dictionary] = []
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

		var acc := V2SurfaceAcc.new()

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
				_v2_push_box(acc, v3 - fwd3 * 0.62, v3 + fwd3 * 0.62, right3, 0.54, vy - 0.16, vy + 0.045, col_plinth, sc, kit_plinth, kit_cobble)

		# 2. Twin grounded stone-plinth gate piers (>= 0.65m embed into terrain!), wheel-guard bollards,
		#    hanging warm lanterns & stepped cultural wing walls
		for side_s: float in [-1.0, 1.0]:
			var post_p2: Vector2 = gp + right_d * (side_s * pier_offset)
			var py: float = ly if side_s < 0.0 else ry
			var embed_bot: float = minf(py, cy) - 0.68 # Strictly >= 0.55m embed into terrain!
			var p3 := Vector3(post_p2.x, py, post_p2.y)
			var pier_top_y: float = soffit_y + 1.05

			# Stepped battered stone base plinth + water-table collar
			_v2_push_box(acc, p3 - fwd3 * 0.88, p3 + fwd3 * 0.88, right3, 0.88, embed_bot, py + 0.72, col_plinth, col_stone_alt, kit_plinth, kit_ashlar)
			_v2_push_box(acc, p3 - fwd3 * 0.74, p3 + fwd3 * 0.74, right3, 0.74, py + 0.72, py + 0.96, col_stone_alt, col_trim, kit_ashlar, kit_trim)

			# Main gate pier shaft + rusticated quoins / timber framing up to soffit_y
			var shaft_col: Color = col_timber if gate_style == "steppe_timber" else col_stone
			var shaft_kit: Vector2 = kit_timber if gate_style == "steppe_timber" else kit_ashlar
			var shaft_hw: float = 0.52 if gate_style == "steppe_timber" else pier_hw
			_v2_push_box(acc, p3 - fwd3 * shaft_hw, p3 + fwd3 * shaft_hw, right3, shaft_hw, py + 0.96, pier_top_y, shaft_col, col_trim, shaft_kit, kit_trim)
			for qi: int in range(4):
				var qy: float = py + 1.35 + float(qi) * 0.92
				if qy + 0.28 < soffit_y:
					var qcol: Color = col_trim if (gate_style == "terracotta_copper" and qi % 2 == 1) else col_stone_alt
					_v2_push_box(acc, p3 - fwd3 * (shaft_hw + 0.08), p3 + fwd3 * (shaft_hw + 0.08), right3, shaft_hw + 0.08, qy, qy + 0.26, qcol, col_trim, kit_trim, kit_trim)

			# Projecting pier capital & finial crown
			_v2_push_box(acc, p3 - fwd3 * 0.84, p3 + fwd3 * 0.84, right3, 0.84, pier_top_y, pier_top_y + 0.34, col_stone_alt, col_trim, kit_ashlar, kit_trim)
			if gate_style == "alpine_frost_bastion":
				_v2_push_box(acc, p3 - fwd3 * 0.88, p3 + fwd3 * 0.88, right3, 0.88, pier_top_y + 0.34, pier_top_y + 0.82, col_stone, col_trim.lightened(0.08), kit_ashlar, kit_trim)
				_v2_push_box(acc, p3 - fwd3 * 0.52, p3 + fwd3 * 0.52, right3, 0.52, pier_top_y + 0.82, pier_top_y + 1.16, col_trim, col_trim.lightened(0.12), kit_trim, kit_trim)
			elif gate_style == "silverwood_birch_arch":
				_v2_push_box(acc, p3 - fwd3 * 0.54, p3 + fwd3 * 0.54, right3, 0.54, pier_top_y + 0.34, pier_top_y + 0.90, col_timber, col_roof, kit_timber, kit_timber)
				_v2_push_box(acc, p3 - fwd3 * 0.26, p3 + fwd3 * 0.26, right3, 0.26, pier_top_y + 0.90, pier_top_y + 1.35, col_roof, col_trim, kit_timber, kit_trim)
			else:
				_v2_push_box(acc, p3 - fwd3 * 0.62, p3 + fwd3 * 0.62, right3, 0.62, pier_top_y + 0.34, pier_top_y + 0.68, col_roof, col_trim, kit_timber, kit_trim)

			# Pier collider strictly outside carriageway!
			push_col.call("GatePierCol_%d_%d" % [gi, int(side_s > 0.0)], Vector3(post_p2.x, (embed_bot + pier_top_y) * 0.5, post_p2.y), yaw_r, Vector3(1.50, pier_top_y - embed_bot, 1.50))

			# Forged-iron hanging lantern bracket + warm glowing lantern box on inner pier face (above 3.4m, tucked inside verge)
			var in_r3: Vector3 = -right3 * side_s
			var lan_base_y: float = maxf(py, cy) + 3.45
			var arm_p0: Vector3 = p3 + in_r3 * shaft_hw
			var arm_p1: Vector3 = p3 + in_r3 * (shaft_hw + 0.68)
			_v2_push_box(acc, arm_p0, arm_p1, fwd3, 0.06, lan_base_y + 0.42, lan_base_y + 0.54, col_iron, col_iron, kit_plinth, kit_plinth)
			var lan_c: Vector3 = p3 + in_r3 * (shaft_hw + 0.56)
			_v2_push_box(acc, lan_c - fwd3 * 0.22, lan_c + fwd3 * 0.22, right3, 0.22, lan_base_y + 0.32, lan_base_y + 0.44, col_iron, col_iron, kit_plinth, kit_plinth)
			_v2_push_box(acc, lan_c - fwd3 * 0.16, lan_c + fwd3 * 0.16, right3, 0.16, lan_base_y - 0.02, lan_base_y + 0.32, col_lantern, col_lantern.lightened(0.15), kit_trim, kit_trim)
			_v2_push_box(acc, lan_c - fwd3 * 0.20, lan_c + fwd3 * 0.20, right3, 0.20, lan_base_y - 0.10, lan_base_y - 0.02, col_iron, col_iron, kit_plinth, kit_plinth)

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
					_v2_push_box(acc, wg3 - fwd3 * 0.24, wg3 + fwd3 * 0.24, right3, 0.24, wy - 0.32, wy + 0.58, col_plinth, col_trim, kit_plinth, kit_trim)

			# Flanking cultural guard-bastion buttress / watch-cheek pier immediately anchoring each gate pier,
			# followed by a stepped wing wall + continuous perimeter return curving ALONG the shared
			# town enclosure radius (`enc_radius = 48.0m`) directly into the town perimeter fences!
			var is_frost_gate: bool = _is_above_alpine_snowline(py, biome_id)
			var buttress_p2: Vector2 = post_p2 + right_d * (side_s * 1.55)
			var buttress_y: float = sample_y.call(buttress_p2.x, buttress_p2.y)
			if buttress_y == -INF:
				_release_node_resources_recursive(gate_node)
				gate_node.free()
				_release_node_resources_recursive(threshold_root)
				threshold_root.free()
				return false
			if not is_finite(buttress_y):
				buttress_y = py
			var buttress_bot: float = minf(buttress_y, py) - 0.72
			var buttress_h: float = 3.85 if gate_style in ["alpine_frost_bastion", "terracotta_copper"] else 3.10
			var b3 := Vector3(buttress_p2.x, buttress_y, buttress_p2.y)
			_v2_push_box(acc, b3 - fwd3 * 0.96, b3 + fwd3 * 0.96, right3, 0.96, buttress_bot, buttress_y + 0.85, col_plinth, col_stone_alt, kit_plinth, kit_ashlar)
			_v2_push_box(acc, b3 - fwd3 * 0.78, b3 + fwd3 * 0.78, right3, 0.78, buttress_y + 0.85, buttress_y + buttress_h, col_stone if gate_style != "steppe_timber" else col_timber, col_trim, kit_ashlar if gate_style != "steppe_timber" else kit_timber, kit_trim)
			_v2_push_box(acc, b3 - fwd3 * 0.92, b3 + fwd3 * 0.92, right3, 0.92, buttress_y + buttress_h, buttress_y + buttress_h + 0.30, col_stone_alt, col_trim.lightened(0.08), kit_trim, kit_trim)
			if gate_style in ["alpine_frost_bastion", "terracotta_copper"]:
				for cx_s: float in [-0.55, 0.55]:
					for cz_s: float in [-0.55, 0.55]:
						var mc3: Vector3 = b3 + fwd3 * cx_s + right3 * cz_s
						_v2_push_box(acc, mc3 - fwd3 * 0.24, mc3 + fwd3 * 0.24, right3, 0.24, buttress_y + buttress_h + 0.30, buttress_y + buttress_h + 0.76, col_stone, col_trim.lightened(0.10), kit_ashlar, kit_trim)
			else:
				_v2_push_box(acc, b3 - fwd3 * 0.86, b3 + fwd3 * 0.86, right3, 0.86, buttress_y + buttress_h + 0.30, buttress_y + buttress_h + 0.68, col_roof, col_roof.lightened(0.06), kit_timber, kit_timber)
			push_col.call("GateButtressCol_%d_%d" % [gi, int(side_s > 0.0)], Vector3(buttress_p2.x, (buttress_bot + buttress_y + buttress_h) * 0.5, buttress_p2.y), yaw_r, Vector3(1.85, buttress_y + buttress_h - buttress_bot, 1.85))

			var wall_origin: Vector2 = buttress_p2 + right_d * (side_s * 0.78)
			var wing_pts: Array[Vector2] = [wall_origin]
			var wing_len_m: float = 0.0
			var wing_cur: Vector2 = wall_origin
			for ws: int in range(4):
				var rad_w: Vector2 = (wing_cur - center).normalized()
				var tan_w := Vector2(-rad_w.y, rad_w.x)
				if tan_w.dot(right_d * side_s) < 0.0:
					tan_w = -tan_w
				var cand_arc: Vector2 = center + ((wing_cur + tan_w * 1.55) - center).normalized() * enc_radius
				var cand_perp: Vector2 = wing_cur + (right_d * side_s * 0.92 - out_d * 0.39).normalized() * 1.55
				var cand_w: Vector2 = cand_arc
				if _near_road(cand_w, 1.8) or _point_in_wetland_pools(cand_w, wetland_pools, 0.8):
					cand_w = cand_perp
				if ws >= 2 and (_near_road(cand_w, 1.8) or _point_in_wetland_pools(cand_w, wetland_pools, 0.8)):
					break
				wing_pts.append(cand_w)
				wing_len_m += wing_cur.distance_to(cand_w)
				wing_cur = cand_w
			var wing_end2: Vector2 = wing_pts[wing_pts.size() - 1]
			for ws: int in range(wing_pts.size() - 1):
				var wa2: Vector2 = wing_pts[ws]
				var wb2: Vector2 = wing_pts[ws + 1]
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
				var wdir2: Vector2 = (wb2 - wa2).normalized()
				var wn3 := Vector3(-wdir2.y, 0.0, wdir2.x)
				var wa3 := Vector3(wa2.x, wmy, wa2.y)
				var wb3 := Vector3(wb2.x, wmy, wb2.y)
				var wall_h: float = lerpf(1.75, 1.18, float(ws) / float(maxi(1, wing_pts.size() - 1)))
				_v2_push_box(acc, wa3, wb3, wn3, 0.42, wmy - 0.52, wmy + 0.42, col_plinth, col_stone_alt, kit_plinth, kit_ashlar)
				_v2_push_box(acc, wa3, wb3, wn3, 0.34, wmy + 0.42, wmy + wall_h, col_stone_alt if ws % 2 == 0 else col_stone, col_stone, kit_ashlar, kit_ashlar)
				_v2_push_box(acc, wa3, wb3, wn3, 0.40, wmy + wall_h, wmy + wall_h + 0.16, col_trim.darkened(0.06), col_trim, kit_trim, kit_trim)
			var wing_mid2: Vector2 = wing_pts[mini(1, wing_pts.size() - 1)]
			var wmy_col: float = sample_y.call(wing_mid2.x, wing_mid2.y)
			if is_finite(wmy_col):
				var wdir_c: Vector2 = (wing_end2 - wall_origin).normalized()
				push_col.call("GateWingCol_%d_%d" % [gi, int(side_s > 0.0)], Vector3(wing_mid2.x, wmy_col + 0.72, wing_mid2.y), -wdir_c.angle(), Vector3(wing_len_m + 0.4, 1.55, 0.88))

			# Continuous boundary anchor run (12..18m per wing) sweeping strictly ALONG the shared
			# `enc_radius = 48.0m` town perimeter circle so perimeter fence spans lock directly into
			# its terminal guard pier (ZERO floating detached gates!).
			var anchor_style: String = "dry_stone_wall" if (is_frost_gate or fence_style_cfg in ["dry_stone_wall", "iron_estate_rail"] or gate_style in ["terracotta_copper", "alpine_frost_bastion"]) else (
				"hedgerow" if (fence_style_cfg == "orchard_hedge" or gate_style == "silverwood_birch_arch") else "split_rail_fence"
			)
			var sweep_pts: Array[Vector2] = [wing_end2]
			var cur_p2: Vector2 = wing_end2
			for ai: int in range(8):
				var rad_c: Vector2 = (cur_p2 - center).normalized()
				var tan_c := Vector2(-rad_c.y, rad_c.x)
				if tan_c.dot(right_d * side_s) < 0.0:
					tan_c = -tan_c
				var cands_a: Array[Vector2] = [
					center + ((cur_p2 + tan_c * 2.65) - center).normalized() * enc_radius,
					center + ((cur_p2 + tan_c * 2.65) - center).normalized() * (enc_radius + 3.4),
					cur_p2 + (right_d * side_s * 0.86 - out_d * 0.51).normalized() * 2.65,
					cur_p2 + (right_d * side_s * 0.62 - out_d * 0.78).normalized() * 2.65,
				]
				var chosen_p2 := Vector2.INF
				for cand_p2: Vector2 in cands_a:
					if not _outside.call(cand_p2) or _near_road(cand_p2, 1.8) or _point_in_wetland_pools(cand_p2, wetland_pools, 1.0):
						continue
					var hits_bld: bool = false
					for bjob_v: Variant in (group.get("jobs", []) as Array):
						if bjob_v is Dictionary and str((bjob_v as Dictionary).get("role", "")) in BUILDINGS:
							var bp2: Variant = (bjob_v as Dictionary).get("point", null)
							if bp2 is Vector2 and cand_p2.distance_to(bp2 as Vector2) < 6.0:
								hits_bld = true
								break
					if not hits_bld:
						chosen_p2 = cand_p2
						break
				if not chosen_p2.is_finite():
					break
				sweep_pts.append(chosen_p2)
				cur_p2 = chosen_p2
			var anchor_built_m: float = 0.0
			for si: int in range(sweep_pts.size() - 1):
				var sa2: Vector2 = sweep_pts[si]
				var sb2: Vector2 = sweep_pts[si + 1]
				var sm2: Vector2 = (sa2 + sb2) * 0.5
				var sy: float = sample_y.call(sm2.x, sm2.y)
				if sy == -INF:
					_release_node_resources_recursive(gate_node)
					gate_node.free()
					_release_node_resources_recursive(threshold_root)
					threshold_root.free()
					return false
				if not is_finite(sy):
					break
				var sd2: Vector2 = (sb2 - sa2).normalized()
				var sn3 := Vector3(-sd2.y, 0.0, sd2.x)
				var sf3 := Vector3(sd2.x, 0.0, sd2.y)
				var sa3 := Vector3(sa2.x, sy, sa2.y)
				var sb3 := Vector3(sb2.x, sy, sb2.y)
				var embed_a: float = sy - 0.48
				if anchor_style == "hedgerow":
					_v2_push_organic_hedgerow_segment(acc, sa3, sb3, sn3, sf3, embed_a, sy, col_stone, col_timber, _seed_value ^ (gi * 911 + si * 37), 1.0)
				elif anchor_style == "dry_stone_wall":
					var wall_ah: float = lerpf(1.16, 0.94, float(si) / 6.0)
					_v2_push_box(acc, sa3, sb3, sn3, 0.34, embed_a, sy + 0.36, col_plinth, col_stone_alt, kit_plinth, kit_ashlar)
					_v2_push_box(acc, sa3, sb3, sn3, 0.27, sy + 0.36, sy + wall_ah, col_stone if (si % 2 == 0) else col_stone_alt, col_stone, kit_ashlar, kit_ashlar)
					_v2_push_box(acc, sa3, sb3, sn3, 0.32, sy + wall_ah, sy + wall_ah + 0.14, col_trim.darkened(0.06), col_trim, kit_trim, kit_trim)
				else:
					_v2_push_box(acc, sa3, sb3, sn3, 0.26, embed_a, sy + 0.22, col_plinth, col_stone_alt, kit_plinth, kit_ashlar)
					_v2_push_box(acc, sa3 - sf3 * 0.11, sa3 + sf3 * 0.11, sn3, 0.12, embed_a, sy + 1.18, col_timber, col_timber.lightened(0.08), kit_timber, kit_timber)
					_v2_push_box(acc, sa3, sb3, sn3, 0.07, sy + 0.38, sy + 0.54, col_timber.darkened(0.05), col_timber.lightened(0.06), kit_timber, kit_timber)
					_v2_push_box(acc, sa3, sb3, sn3, 0.07, sy + 0.84, sy + 1.00, col_timber.darkened(0.05), col_timber.lightened(0.06), kit_timber, kit_timber)
				anchor_built_m += sa2.distance_to(sb2)
			# Close anchor boundary end cleanly with a grounded stone/timber terminal junction pier
			var term_p2: Vector2 = sweep_pts[sweep_pts.size() - 1]
			if sweep_pts.size() >= 2:
				var end_y: float = sample_y.call(term_p2.x, term_p2.y)
				if is_finite(end_y):
					var end_d2: Vector2 = (term_p2 - sweep_pts[sweep_pts.size() - 2]).normalized()
					var end_f3 := Vector3(end_d2.x, 0.0, end_d2.y)
					var end_n3 := Vector3(-end_d2.y, 0.0, end_d2.x)
					var end_p3 := Vector3(term_p2.x, end_y, term_p2.y)
					_v2_push_grounded_terminal_bollard(acc, end_p3, end_f3, end_n3, anchor_style == "dry_stone_wall", col_stone, col_trim, col_timber, 1.32)
			gate_node.set_meta("wing_anchor_style", anchor_style)
			if side_s < 0.0:
				gate_node.set_meta("wing_anchor_left_m", wing_len_m + anchor_built_m + 1.55)
				gate_node.set_meta("wing_anchor_left_xz", term_p2)
			else:
				gate_node.set_meta("wing_anchor_right_m", wing_len_m + anchor_built_m + 1.55)
				gate_node.set_meta("wing_anchor_right_xz", term_p2)

		# 3. Overhead Arched Stone/Timber Lintel + Cultural Gable / Battlement Canopy (strictly >= soffit_y!)
		var left_p3 := Vector3((gp - right_d * pier_offset).x, soffit_y, (gp - right_d * pier_offset).y)
		var right_p3 := Vector3((gp + right_d * pier_offset).x, soffit_y, (gp + right_d * pier_offset).y)
		var mid_p3 := Vector3(gp.x, soffit_y, gp.y)
		var span_half: float = pier_offset + 0.35

		# Stepped diagonal haunch / arch corbel brackets rising from inner pier shoulders up to soffit_y
		for side_s: float in [-1.0, 1.0]:
			var in_r3: Vector3 = -right3 * side_s
			var pier_in: Vector3 = mid_p3 + right3 * (side_s * (pier_offset - pier_hw))
			var is_timber_brace: bool = gate_style in ["steppe_timber", "marsh_willow_stone", "silverwood_birch_arch"]
			var brace_col: Color = col_timber if is_timber_brace else col_stone_alt
			var brace_kit: Vector2 = kit_timber if is_timber_brace else kit_ashlar
			for step_i: int in range(3):
				var t0: float = float(step_i) * 0.38
				var t1: float = t0 + 0.44
				var b_y0: float = soffit_y - 0.72 + float(step_i) * 0.24
				var b_y1: float = soffit_y + 0.04
				_v2_push_box(acc, pier_in + in_r3 * t0, pier_in + in_r3 * t1, fwd3, 0.44, b_y0, b_y1, brace_col, col_trim, brace_kit, kit_trim)

		# Primary spanning lintel beam across entire gate width (bottom == soffit_y >= road_max_y + 5.15m!)
		var lintel_h: float = 0.78
		var is_timber_lintel: bool = gate_style in ["steppe_timber", "marsh_willow_stone"]
		var lintel_col: Color = col_timber if is_timber_lintel else col_stone
		var lintel_kit: Vector2 = kit_timber if is_timber_lintel else kit_ashlar
		_v2_push_box(acc, left_p3 - right3 * 0.35, right_p3 + right3 * 0.35, fwd3, 0.62, soffit_y, soffit_y + lintel_h, lintel_col, col_trim, lintel_kit, kit_trim)
		_v2_push_box(acc, left_p3 - right3 * 0.45, right_p3 + right3 * 0.45, fwd3, 0.72, soffit_y + lintel_h, soffit_y + lintel_h + 0.24, col_trim.darkened(0.08), col_trim, kit_trim, kit_trim)

		# Cultural canopy / gable / battlement silhouette above lintel!
		var canopy_base: float = soffit_y + lintel_h + 0.24
		match gate_style:
			"terracotta_copper":
				_v2_push_box(acc, left_p3 - right3 * 0.25, right_p3 + right3 * 0.25, fwd3, 0.58, canopy_base, canopy_base + 0.56, col_stone_alt, col_roof, kit_ashlar, kit_trim)
				var merlons: int = 7
				for mi: int in range(merlons):
					var mfrac: float = (float(mi) / float(merlons - 1)) * 2.0 - 1.0
					var mc3: Vector3 = mid_p3 + right3 * (mfrac * (pier_offset - 0.6))
					_v2_push_box(acc, mc3 - right3 * 0.36, mc3 + right3 * 0.36, fwd3, 0.62, canopy_base + 0.56, canopy_base + 1.08, col_stone, col_trim, kit_ashlar, kit_trim)
			"alpine_frost_bastion":
				_v2_push_box(acc, left_p3 - right3 * 0.30, right_p3 + right3 * 0.30, fwd3, 0.74, canopy_base, canopy_base + 0.72, col_stone, col_trim.lightened(0.08), kit_ashlar, kit_trim)
				for mi: int in range(6):
					var mfrac: float = ((float(mi) + 0.5) / 6.0) * 2.0 - 1.0
					var mc3: Vector3 = mid_p3 + right3 * (mfrac * (pier_offset - 0.4))
					_v2_push_box(acc, mc3 - right3 * 0.42, mc3 + right3 * 0.42, fwd3, 0.76, canopy_base + 0.72, canopy_base + 1.24, col_stone_alt, col_trim.lightened(0.14), kit_ashlar, kit_trim)
			"silverwood_birch_arch":
				for tier_i: int in range(5):
					var tf: float = float(tier_i) / 4.0
					var half_l: float = lerpf(span_half + 0.35, 1.35, tf)
					var half_d: float = lerpf(0.95, 0.30, tf)
					var ty0: float = canopy_base + float(tier_i) * 0.32
					_v2_push_box(acc, mid_p3 - right3 * half_l, mid_p3 + right3 * half_l, fwd3, half_d, ty0, ty0 + 0.34, col_roof.darkened(0.06 * tf), col_roof.lightened(0.06 * tf), kit_timber, kit_timber)
				_v2_push_box(acc, mid_p3 - right3 * 0.22, mid_p3 + right3 * 0.22, fwd3, 0.22, canopy_base + 1.62, canopy_base + 2.20, col_trim, col_trim.lightened(0.10), kit_trim, kit_trim)
			"marsh_willow_stone":
				for tier_i: int in range(4):
					var tf: float = float(tier_i) / 3.0
					var half_l: float = lerpf(span_half + 0.55, 2.2, tf)
					var half_d: float = lerpf(1.18, 0.38, tf)
					var ty0: float = canopy_base + float(tier_i) * 0.28
					_v2_push_box(acc, mid_p3 - right3 * half_l, mid_p3 + right3 * half_l, fwd3, half_d, ty0, ty0 + 0.30, col_roof, col_roof.lightened(0.05), kit_timber, kit_timber)
			_:
				for tier_i: int in range(4):
					var tf: float = float(tier_i) / 3.0
					var half_l: float = lerpf(span_half + 0.45, 1.9, tf)
					var half_d: float = lerpf(1.06, 0.32, tf)
					var ty0: float = canopy_base + float(tier_i) * 0.30
					_v2_push_box(acc, mid_p3 - right3 * half_l, mid_p3 + right3 * half_l, fwd3, half_d, ty0, ty0 + 0.32, col_roof, col_roof.lightened(0.06), kit_timber, kit_timber)

		# 4. Cultural Heraldic Crest Plaque mounted on BOTH outward & inward faces of the overhead lintel!
		for face_s: float in [-1.0, 1.0]:
			var crest_c: Vector3 = mid_p3 + fwd3 * (face_s * 0.68)
			_v2_push_box(acc, crest_c - right3 * 1.15, crest_c + right3 * 1.15, fwd3, 0.14, soffit_y + 0.12, canopy_base + 0.48, col_trim, col_trim.lightened(0.06), kit_trim, kit_trim)
			_v2_push_box(acc, crest_c - right3 * 0.88, crest_c + right3 * 0.88, fwd3, 0.18, soffit_y + 0.26, canopy_base + 0.34, col_banner, col_banner.lightened(0.08), kit_timber, kit_timber)
			_v2_push_box(acc, crest_c - right3 * 0.34, crest_c + right3 * 0.34, fwd3, 0.22, soffit_y + 0.44, canopy_base + 0.18, col_lantern, col_trim.lightened(0.12), kit_trim, kit_trim)

		# Overhead lintel collider starting STRICTLY at soffit_y (>= 5.15m above road -> 0 carriageway obstruction!)
		push_col.call("GateLintelCol_%d" % gi, Vector3(gp.x, soffit_y + 0.70, gp.y), yaw_r, Vector3(1.45, 1.40, span_half * 2.0))

		var gate_mesh: ArrayMesh = _v2_commit_mesh(acc, GroundMaterial.shared())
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
				target_n.set_meta("wing_anchored", true)
				target_n.set_meta("detached_gate", false)
				target_n.set_meta("has_guard_buttress", true)
				target_n.set_meta("enclosure_radius_m", enc_radius)
				target_n.set_meta("wing_anchor_style", str(gate_node.get_meta("wing_anchor_style", "split_rail_fence")))
				target_n.set_meta("wing_anchor_total_m", float(gate_node.get_meta("wing_anchor_left_m", 4.2)) + float(gate_node.get_meta("wing_anchor_right_m", 4.2)))
				target_n.set_meta("regional_role", "town_gate")
				target_n.set_meta("entry_id", "regional_town_gate_%s_%d" % [site_id, gi])
				target_n.set_meta("hydrated_from", "procedural_infra")
				target_n.set_meta("fallback_resolved", false)
				target_n.set_meta("material_layout_version", 2)
				target_n.set_meta("has_v2_surface_channels", true)
			gate_node.add_child(mi)
			threshold_root.add_child(gate_node)
			gate_wing_anchors.append({
				"gate_idx": gi,
				"gate_pt": gp,
				"gate_angle": (gp - center).angle(),
				"left_end": gate_node.get_meta("wing_anchor_left_xz", gp - right_d * (pier_offset + 5.0)),
				"right_end": gate_node.get_meta("wing_anchor_right_xz", gp + right_d * (pier_offset + 5.0)),
			})
			mounted_gates += 1
		else:
			gate_node.free()

	if mounted_gates == 0:
		threshold_root.free()
		group["town_gates"] = 0
		group["town_gate_wing_anchors"] = []
		group["detached_gates"] = 0
		_refresh_town_infra_summary(group)
		return true

	group.root.add_child(threshold_root)
	job.node = threshold_root
	group["town_gates"] = mounted_gates
	group["town_gate_wing_anchors"] = gate_wing_anchors
	group["detached_gates"] = 0
	_refresh_town_infra_summary(group)
	_visibility(threshold_root)
	return true


## Builds a single-draw-call terrain-conforming biome-distinct Town Plaza / Commons
## across 5 architectural topologies (`octagonal_bastion_terrace`, `linear_boardwalk_deck`,
## `rectilinear_caravanserai_court`, `hexagonal_slag_terrace`, `organic_crossroads_green`),
## with frost-dusted slate paving above alpine snowline (ZERO summer green kits!) and
## projecting timber dock piers over Mistfen's wetland pools.
func _build_town_market_square_relief(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var site: Dictionary = job.get("site", {}) as Dictionary
	var site_id: String = str(site.get("id", group.root.name))
	var town_cfg: Dictionary = job.get("town_config", _secondary_towns_cfg.get(site_id, {})) as Dictionary
	var is_pilot: bool = bool(town_cfg.get("pilotPreserveLegacyLots", false))
	var pal: Dictionary = town_cfg.get("gatePalette", {}) as Dictionary
	var ms_cfg: Dictionary = town_cfg.get("marketSquare", {}) as Dictionary
	var town_center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
	var sq_center: Vector2 = job.get("point", town_center) as Vector2
	var cobble_r: float = clampf(float(job.get("radius_m", ms_cfg.get("cobbleRadiusM", 14.5))), 11.5, 16.5)
	var counts: Dictionary = job.get("counts", {}) as Dictionary
	var well_id: String = str(ms_cfg.get("wellAssetId", "c8_str_stepped_stone_well"))
	var biome_id: String = str(site.get("biome_id", town_cfg.get("biome", "wildflower_meadow")))
	var town_topology: String = "temperate_crossroad_green" if is_pilot else str(job.get("town_topology", Plan.resolve_town_topology(site, town_cfg)))
	var plaza_shape: String = "organic_crossroads_green" if is_pilot else str(job.get("plaza_shape", Plan.plaza_shape_for_topology(town_topology)))
	group["town_topology"] = town_topology
	group["plaza_shape"] = plaza_shape
	var earth_pal: Dictionary = _footpath_biome_palette(biome_id)

	var road_axis: Vector2 = Plan.settlement_axis(town_center, _sections)
	if road_axis.length_squared() < 1e-4:
		road_axis = Vector2.RIGHT
	else:
		road_axis = road_axis.normalized()
	var axis_x2: Vector2 = road_axis
	var axis_z2 := Vector2(-road_axis.y, road_axis.x)
	var axis_x3 := Vector3(axis_x2.x, 0.0, axis_x2.y)
	var axis_z3 := Vector3(axis_z2.x, 0.0, axis_z2.y)
	var road_dir_to_street: Vector2 = (town_center - sq_center).normalized()
	if road_dir_to_street.length_squared() < 1e-4:
		road_dir_to_street = axis_z2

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

	var is_frost: bool = _is_above_alpine_snowline(center_y, biome_id)
	var col_cobble: Color = _palette_color(pal, "cobble", Color("8b8577"))
	var col_cobble_alt: Color = col_cobble.darkened(0.08)
	var col_curb: Color = _palette_color(pal, "curb", col_cobble.lightened(0.16))
	var col_plinth: Color = _palette_color(pal, "plinth", col_cobble.darkened(0.28))
	var col_earth_shoulder: Color = (earth_pal["tread"] as Color).lerp(col_cobble, 0.35)
	var col_earth_skirt: Color = earth_pal["skirt"] as Color
	var col_timber: Color = _palette_color(pal, "timber", Color("6f5236"))
	var col_iron: Color = _palette_color(pal, "iron", Color("2c2f34"))
	var col_ember: Color = _palette_color(pal, "lantern", Color("ff9d3b"))
	var col_banner: Color = _palette_color(pal, "banner", Color("b26e2c"))

	var nat_kit: float = float(_biome_natural_kit_id(biome_id))
	var kit_plaza := Vector2(V2_KIT_PLAZA_STONE, V2_KIT_COBBLE)
	var kit_cobble := Vector2(V2_KIT_COBBLE, V2_KIT_PLAZA_STONE)
	var kit_shoulder := Vector2(V2_KIT_BEATEN_DIRT, V2_KIT_COBBLE)
	var kit_skirt := Vector2(nat_kit, V2_KIT_BEATEN_DIRT)
	var kit_curb := Vector2(V2_KIT_CURB_STONE, V2_KIT_ASHLAR)
	var kit_ashlar := Vector2(V2_KIT_ASHLAR, V2_KIT_CURB_STONE)
	var kit_timber_deck := Vector2(V2_KIT_STAIR_TREAD, V2_KIT_ASHLAR)

	if is_frost:
		# Strictly frost-dusted granite flagstone & icy scree kits above alpine_snowline_m
		# (ZERO summer green 0/4/20/21/22 and ZERO mossy cobble-8 mortar tint!)
		col_cobble = Color("bcc7d2")
		col_cobble_alt = Color("a6b3c0")
		col_curb = Color("d4dde6")
		col_plinth = Color("646f7c")
		col_earth_shoulder = Color("c6d1dc")
		col_earth_skirt = Color("d6dfe8")
		kit_plaza = Vector2(V2_KIT_PLAZA_STONE, V2_KIT_CURB_STONE)
		kit_cobble = Vector2(V2_KIT_SIDEWALK_FLAG, V2_KIT_PLAZA_STONE)
		kit_shoulder = Vector2(V2_KIT_SIDEWALK_FLAG, V2_KIT_SCREE)
		kit_skirt = Vector2(V2_KIT_SCREE, V2_KIT_ROCK)
	elif town_topology == "canyon_caravanserai_court":
		col_cobble = Color("c5976d")
		col_cobble_alt = Color("b18058")
		col_curb = Color("d8b48e")
		col_plinth = Color("7b5239")
		col_earth_shoulder = Color("b8855c")
		col_earth_skirt = Color("9b6c48")
		kit_plaza = Vector2(V2_KIT_PLAZA_STONE, V2_KIT_SIDEWALK_FLAG)
		kit_cobble = Vector2(V2_KIT_SIDEWALK_FLAG, V2_KIT_SAND)
		kit_shoulder = Vector2(V2_KIT_SAND, V2_KIT_SIDEWALK_FLAG)
		kit_skirt = Vector2(V2_KIT_SAND, V2_KIT_ROCK)
	elif town_topology == "volcanic_foundry_yard":
		col_cobble = Color("4f5156")
		col_cobble_alt = Color("3f4146")
		col_curb = Color("7a6652")
		col_plinth = Color("2b2c30")
		col_earth_shoulder = Color("464549")
		col_earth_skirt = Color("363538")
		kit_plaza = Vector2(V2_KIT_COBBLE, V2_KIT_ASHLAR)
		kit_cobble = Vector2(V2_KIT_ASHLAR, V2_KIT_ROCK)
		kit_shoulder = Vector2(V2_KIT_SCREE, V2_KIT_ROCK)
		kit_skirt = Vector2(V2_KIT_ROCK, V2_KIT_SCREE)

	var acc := V2SurfaceAcc.new()
	var has_boardwalk_deck: bool = false
	var dock_pier_count: int = 0
	var oasis_pending_mounts: Array[Dictionary] = []
	var dais_r: float = 4.6 if well_id == "c7_town_civic_well_pavilion" else 2.45

	# =========================================================================
	# TOPOLOGY 1: WETLAND LINEAR TIMBER BOARDWALK DECK + PROJECTING DOCK PIERS
	# =========================================================================
	if town_topology == "wetland_boardwalk_spine":
		has_boardwalk_deck = true
		var col_plank_a := Color("9a7752")
		var col_plank_b := Color("7d5e3d")
		var col_plank_c := Color("ab8860")
		var col_stringer := Color("513b27")
		var col_piling := Color("3b2c1d")
		var bw_hx: float = 13.4
		var bw_hz: float = 5.6
		const NX_BW: int = 18
		const NZ_BW: int = 6

		# Pre-sample terrain under the rectangular boardwalk promenade
		var bw_grid: Array = []
		var bw_max_y: float = center_y
		var bw_min_y: float = center_y
		for iz: int in range(NZ_BW + 1):
			var row_y: PackedFloat32Array = PackedFloat32Array()
			var vz: float = lerpf(-bw_hz, bw_hz, float(iz) / float(NZ_BW))
			for ix: int in range(NX_BW + 1):
				var ux: float = lerpf(-bw_hx, bw_hx, float(ix) / float(NX_BW))
				var wp: Vector2 = sq_center + axis_x2 * ux + axis_z2 * vz
				var hy: float = sample_y.call(wp.x, wp.y)
				if hy == -INF:
					return false
				if not is_finite(hy):
					hy = center_y
				bw_max_y = maxf(bw_max_y, hy)
				bw_min_y = minf(bw_min_y, hy)
				row_y.append(hy)
			bw_grid.append(row_y)

		# Individual transverse chamfered cedar deck planks following gentle grade +0.38m above marsh
		for ix: int in range(NX_BW):
			var ux0: float = lerpf(-bw_hx, bw_hx, float(ix) / float(NX_BW))
			var ux1: float = lerpf(-bw_hx, bw_hx, float(ix + 1) / float(NX_BW)) - 0.11
			var ux_mid: float = (ux0 + ux1) * 0.5
			var pcol: Color = col_plank_a if (ix % 3 == 0) else (col_plank_b if (ix % 3 == 1) else col_plank_c)
			for iz: int in range(NZ_BW):
				var vz0: float = lerpf(-bw_hz, bw_hz, float(iz) / float(NZ_BW))
				var vz1: float = lerpf(-bw_hz, bw_hz, float(iz + 1) / float(NZ_BW)) - 0.06
				var wp0: Vector2 = sq_center + axis_x2 * ux_mid + axis_z2 * vz0
				var wp1: Vector2 = sq_center + axis_x2 * ux_mid + axis_z2 * vz1
				if _min_road_edge_distance(wp0) < 0.65 or _min_road_edge_distance(wp1) < 0.65:
					continue
				var g0: float = maxf((bw_grid[iz] as PackedFloat32Array)[ix], (bw_grid[iz] as PackedFloat32Array)[ix + 1])
				var g1: float = maxf((bw_grid[iz + 1] as PackedFloat32Array)[ix], (bw_grid[iz + 1] as PackedFloat32Array)[ix + 1])
				var deck_y: float = maxf(g0, g1) + 0.38
				var p0_v := Vector3(wp0.x, deck_y, wp0.y)
				var p1_v := Vector3(wp1.x, deck_y, wp1.y)
				_v2_push_box(acc, p1_v, p0_v, axis_x3, (ux1 - ux0) * 0.5, deck_y - 0.14, deck_y, col_stringer, pcol, kit_timber_deck, kit_timber_deck)

		# Longitudinal heavy dark timber stringer beams & corner/perimeter pilings plunging -0.85m
		for iz_edge: int in [0, NZ_BW]:
			var vz_e: float = -bw_hz if iz_edge == 0 else bw_hz
			for ix: int in range(0, NX_BW + 1, 2):
				var ux_e: float = lerpf(-bw_hx, bw_hx, float(ix) / float(NX_BW))
				var ep: Vector2 = sq_center + axis_x2 * ux_e + axis_z2 * vz_e
				if _min_road_edge_distance(ep) < 0.65:
					continue
				var ey: float = (bw_grid[iz_edge] as PackedFloat32Array)[ix]
				var deck_e: float = ey + 0.38
				var ep3 := Vector3(ep.x, deck_e, ep.y)
				var bollard_top: float = deck_e + (0.68 if (ix == 0 or ix == NX_BW or ix == NX_BW / 2) else 0.16)
				_v2_push_box(acc, ep3 - axis_x3 * 0.18, ep3 + axis_x3 * 0.18, axis_z3, 0.18, ey - 0.85, bollard_top, col_piling, col_stringer.lightened(0.08), kit_timber_deck, kit_timber_deck)
			for ix: int in range(NX_BW):
				var ux0: float = lerpf(-bw_hx, bw_hx, float(ix) / float(NX_BW))
				var ux1: float = lerpf(-bw_hx, bw_hx, float(ix + 1) / float(NX_BW))
				var pa: Vector2 = sq_center + axis_x2 * ux0 + axis_z2 * vz_e
				var pb: Vector2 = sq_center + axis_x2 * ux1 + axis_z2 * vz_e
				if _min_road_edge_distance(pa) < 0.65 or _min_road_edge_distance(pb) < 0.65:
					continue
				var y_str: float = maxf((bw_grid[iz_edge] as PackedFloat32Array)[ix], (bw_grid[iz_edge] as PackedFloat32Array)[ix + 1]) + 0.38
				_v2_push_box(acc, Vector3(pa.x, y_str, pa.y), Vector3(pb.x, y_str, pb.y), axis_z3, 0.22, y_str - 0.32, y_str + 0.04, col_stringer, col_plank_b, kit_timber_deck, kit_timber_deck)

		# North & South timber boardwalk approach spurs connecting civic hall & road edge
		for spur_sgn: float in [-1.0, 1.0]:
			var spur_len: float = 5.4
			var s_steps: int = 5
			for si: int in range(s_steps):
				var z0: float = spur_sgn * (bw_hz + float(si) * (spur_len / float(s_steps)))
				var z1: float = spur_sgn * (bw_hz + float(si + 1) * (spur_len / float(s_steps)))
				var p0_2: Vector2 = sq_center + axis_z2 * z0
				var p1_2: Vector2 = sq_center + axis_z2 * z1
				if _min_road_edge_distance(p0_2) < 0.70 or _min_road_edge_distance(p1_2) < 0.70:
					break
				var sy0: float = sample_y.call(p0_2.x, p0_2.y)
				var sy1: float = sample_y.call(p1_2.x, p1_2.y)
				if sy0 == -INF or sy1 == -INF:
					return false
				if not is_finite(sy0) or not is_finite(sy1):
					break
				var step_lift: float = lerpf(0.36, 0.14, float(si) / float(s_steps))
				var dy_s: float = maxf(sy0, sy1) + step_lift
				var sp_a3 := Vector3(p0_2.x, dy_s, p0_2.y)
				var sp_b3 := Vector3(p1_2.x, dy_s, p1_2.y)
				if spur_sgn > 0.0:
					_v2_push_box(acc, sp_b3, sp_a3, axis_x3, 2.2, dy_s - 0.22, dy_s, col_stringer, col_plank_a if (si % 2 == 0) else col_plank_c, kit_timber_deck, kit_timber_deck)
				else:
					_v2_push_box(acc, sp_a3, sp_b3, axis_x3, 2.2, dy_s - 0.22, dy_s, col_stringer, col_plank_a if (si % 2 == 0) else col_plank_c, kit_timber_deck, kit_timber_deck)
				for side_p: float in [-2.05, 2.05]:
					var pp: Vector2 = (p0_2 + p1_2) * 0.5 + axis_x2 * side_p
					var pp3 := Vector3(pp.x, dy_s, pp.y)
					_v2_push_box(acc, pp3 - axis_x3 * 0.14, pp3 + axis_x3 * 0.14, axis_z3, 0.14, minf(sy0, sy1) - 0.65, dy_s + 0.18, col_piling, col_stringer, kit_timber_deck, kit_timber_deck)

		# Projecting Wooden Dock Piers jutting straight out OVER each Mistfen marsh water pool!
		var wetland_pools: Array = group.get("wetland_water_pools", []) as Array
		for p_v: Variant in wetland_pools:
			if not (p_v is Dictionary):
				continue
			var pd: Dictionary = p_v as Dictionary
			var d_from: Vector2 = pd.get("dock_from", Vector2.INF) as Vector2
			var d_to: Vector2 = pd.get("dock_to", Vector2.INF) as Vector2
			var wy_pool: float = float(pd.get("water_y", center_y))
			if not d_from.is_finite() or not d_to.is_finite():
				continue
			var pier_vec: Vector2 = d_to - d_from
			var pier_len: float = pier_vec.length()
			if pier_len < 2.2:
				continue
			var pf2: Vector2 = pier_vec.normalized()
			var pr2 := Vector2(-pf2.y, pf2.x)
			var pf3 := Vector3(pf2.x, 0.0, pf2.y)
			var pr3 := Vector3(pr2.x, 0.0, pr2.y)
			var bank_y: float = sample_y.call(d_from.x, d_from.y)
			if bank_y == -INF:
				return false
			if not is_finite(bank_y):
				bank_y = wy_pool
			var deck_y_pier: float = maxf(wy_pool + 0.44, bank_y + 0.28)
			var pier_hw: float = 1.65
			var n_planks: int = maxi(6, int(round(pier_len / 0.72)))
			for ki: int in range(n_planks):
				var t0: float = float(ki) / float(n_planks)
				var t1: float = float(ki + 1) / float(n_planks)
				var pa2: Vector2 = d_from.lerp(d_to, t0)
				var pb2: Vector2 = d_from.lerp(d_to, t1) - pf2 * 0.05
				var p_col_k: Color = col_plank_a if (ki % 2 == 0) else col_plank_c
				_v2_push_box(acc, Vector3(pa2.x, deck_y_pier, pa2.y), Vector3(pb2.x, deck_y_pier, pb2.y), pr3, pier_hw, deck_y_pier - 0.14, deck_y_pier, col_stringer, p_col_k, kit_timber_deck, kit_timber_deck)
			# Side stringers & submerged dock pilings + mooring bollards at pier end
			for s_sgn: float in [-1.0, 1.0]:
				var s_a: Vector2 = d_from + pr2 * (s_sgn * (pier_hw - 0.16))
				var s_b: Vector2 = d_to + pr2 * (s_sgn * (pier_hw - 0.16))
				_v2_push_box(acc, Vector3(s_a.x, deck_y_pier, s_a.y), Vector3(s_b.x, deck_y_pier, s_b.y), pr3, 0.14, deck_y_pier - 0.30, deck_y_pier + 0.03, col_stringer, col_plank_b, kit_timber_deck, kit_timber_deck)
				for pf_frac: float in [0.08, 0.45, 0.80, 0.98]:
					var pil_p: Vector2 = s_a.lerp(s_b, pf_frac)
					var pil3 := Vector3(pil_p.x, deck_y_pier, pil_p.y)
					var top_h: float = deck_y_pier + (0.85 if pf_frac > 0.9 else 0.38)
					_v2_push_box(acc, pil3 - pf3 * 0.16, pil3 + pf3 * 0.16, pr3, 0.16, wy_pool - 1.35, top_h, col_piling, col_stringer.lightened(0.10), kit_timber_deck, kit_timber_deck)
			dock_pier_count += 1

		# Level square timber-crib well deck at sq_center
		var w_top: float = bw_max_y + 0.42
		var w_bot: float = bw_min_y - 0.55
		var w_ctr3 := Vector3(sq_center.x, w_top, sq_center.y)
		_v2_push_box(acc, w_ctr3 - axis_x3 * (dais_r + 0.35), w_ctr3 + axis_x3 * (dais_r + 0.35), axis_z3, dais_r + 0.35, w_bot, w_top - 0.06, col_piling, col_stringer, kit_timber_deck, kit_timber_deck)
		_v2_push_box(acc, w_ctr3 - axis_x3 * dais_r, w_ctr3 + axis_x3 * dais_r, axis_z3, dais_r, w_bot, w_top + 0.04, col_stringer, col_plank_c, kit_timber_deck, kit_timber_deck)

	# =========================================================================
	# TOPOLOGY 2: CANYON RECTILINEAR SANDSTONE CARAVANSERAI COURT + SHADE PERGOLAS
	# =========================================================================
	elif town_topology == "canyon_caravanserai_court":
		var rect_hx: float = 12.6
		var rect_hz: float = 10.2
		const NX_C: int = 12
		const NZ_C: int = 10
		var c_pts: Array = []
		var c_val: Array = []
		for iz: int in range(NZ_C + 3):
			var row_p: Array[Vector3] = []
			var row_v: PackedByteArray = PackedByteArray()
			var vz: float
			var is_sk_z: bool = false
			if iz == 0:
				vz = -rect_hz - 1.8
				is_sk_z = true
			elif iz == NZ_C + 2:
				vz = rect_hz + 1.8
				is_sk_z = true
			else:
				vz = lerpf(-rect_hz, rect_hz, float(iz - 1) / float(NZ_C))
			for ix: int in range(NX_C + 3):
				var ux: float
				var is_sk_x: bool = false
				if ix == 0:
					ux = -rect_hx - 1.8
					is_sk_x = true
				elif ix == NX_C + 2:
					ux = rect_hx + 1.8
					is_sk_x = true
				else:
					ux = lerpf(-rect_hx, rect_hx, float(ix - 1) / float(NX_C))
				var wp: Vector2 = sq_center + axis_x2 * ux + axis_z2 * vz
				var hy: float = sample_y.call(wp.x, wp.y)
				if hy == -INF:
					return false
				if not is_finite(hy) or _min_road_edge_distance(wp) < 0.72:
					row_p.append(Vector3(wp.x, center_y, wp.y))
					row_v.append(0)
				else:
					var lift: float = -0.16 if (is_sk_x or is_sk_z) else 0.064
					row_p.append(Vector3(wp.x, hy + lift, wp.y))
					row_v.append(1)
			c_pts.append(row_p)
			c_val.append(row_v)

		for iz: int in range(NZ_C + 2):
			var r0: Array = c_pts[iz] as Array
			var r1: Array = c_pts[iz + 1] as Array
			var v0: PackedByteArray = c_val[iz] as PackedByteArray
			var v1: PackedByteArray = c_val[iz + 1] as PackedByteArray
			for ix: int in range(NX_C + 2):
				if v0[ix] == 0 or v0[ix + 1] == 0 or v1[ix] == 0 or v1[ix + 1] == 0:
					continue
				var is_skirt: bool = (ix == 0 or ix == NX_C + 1 or iz == 0 or iz == NZ_C + 1)
				var is_lane: bool = (not is_skirt) and (ix >= 4 and ix <= 7)
				var q_col: Color = col_earth_skirt if is_skirt else (col_curb.darkened(0.05) if is_lane else (col_cobble if ((ix + iz) % 2 == 0) else col_cobble_alt))
				var q_kit: Vector2 = kit_skirt if is_skirt else (kit_plaza if is_lane else kit_cobble)
				_v2_push_quad(acc, r0[ix] as Vector3, r0[ix + 1] as Vector3, r1[ix + 1] as Vector3, r1[ix] as Vector3, q_col, q_kit, Vector3.ZERO, Vector4(0.0, 0.25, 0.20, 0.55), Vector4(0.0, 0.0, 0.0, 0.35), 0.35 if is_skirt else 0.16)

		# 3-sided stepped sandstone caravanserai parapet curb (North, West, East — open to caravan highway!)
		for iz: int in [1, NZ_C + 1]:
			if iz == NZ_C + 1 and axis_z2.dot(road_dir_to_street) > 0.35:
				continue
			if iz == 1 and (-axis_z2).dot(road_dir_to_street) > 0.35:
				continue
			var r_c: Array = c_pts[iz] as Array
			var v_c: PackedByteArray = c_val[iz] as PackedByteArray
			for ix: int in range(1, NX_C + 1):
				if v_c[ix] == 1 and v_c[ix + 1] == 1:
					var pa: Vector3 = r_c[ix] as Vector3
					var pb: Vector3 = r_c[ix + 1] as Vector3
					var cy_m: float = (pa.y + pb.y) * 0.5
					_v2_push_box(acc, pa, pb, axis_z3, 0.30, cy_m - 0.34, cy_m + 0.38, col_plinth, col_curb, kit_curb, kit_ashlar)
		for ix: int in [1, NX_C + 1]:
			for iz: int in range(1, NZ_C + 1):
				var v0: PackedByteArray = c_val[iz] as PackedByteArray
				var v1: PackedByteArray = c_val[iz + 1] as PackedByteArray
				if v0[ix] == 1 and v1[ix] == 1:
					var pa: Vector3 = (c_pts[iz] as Array)[ix] as Vector3
					var pb: Vector3 = (c_pts[iz + 1] as Array)[ix] as Vector3
					var cy_m: float = (pa.y + pb.y) * 0.5
					_v2_push_box(acc, pa, pb, axis_x3, 0.30, cy_m - 0.34, cy_m + 0.38, col_plinth, col_curb, kit_curb, kit_ashlar)

		# Sculpted terracotta-and-cream shade-awning market pergolas over the West & East bazaar lanes
		var col_awning_a := Color("b64a2d")
		var col_awning_b := Color("e4cfa8")
		for side_x: float in [-9.4, 9.4]:
			var perg_z0: float = -7.6
			var perg_z1: float = 4.6
			var p_y_max: float = center_y
			var p_ok: bool = true
			for pz_s: float in [perg_z0, (perg_z0 + perg_z1) * 0.5, perg_z1]:
				var pp2: Vector2 = sq_center + axis_x2 * side_x + axis_z2 * pz_s
				if _min_road_edge_distance(pp2) < 1.2:
					p_ok = false
					break
				var py_s: float = sample_y.call(pp2.x, pp2.y)
				if py_s == -INF:
					return false
				if not is_finite(py_s):
					p_ok = false
					break
				p_y_max = maxf(p_y_max, py_s)
			if p_ok:
				var roof_y: float = p_y_max + 3.45
				for post_z: float in [perg_z0, (perg_z0 + perg_z1) * 0.5, perg_z1]:
					for post_dx: float in [-2.1, 2.1]:
						var gp2: Vector2 = sq_center + axis_x2 * (side_x + post_dx) + axis_z2 * post_z
						var gpy: float = sample_y.call(gp2.x, gp2.y)
						if is_finite(gpy):
							var gp3 := Vector3(gp2.x, gpy, gp2.y)
							_v2_push_box(acc, gp3 - axis_x3 * 0.14, gp3 + axis_x3 * 0.14, axis_z3, 0.14, gpy - 0.45, roof_y, col_timber.darkened(0.14), col_timber, kit_timber_deck, kit_timber_deck)
				# Striped shade-cloth & cedar-slat pergola roof bands
				var n_stripes: int = 8
				for sti: int in range(n_stripes):
					var za: float = lerpf(perg_z0 - 0.3, perg_z1 + 0.3, float(sti) / float(n_stripes))
					var zb: float = lerpf(perg_z0 - 0.3, perg_z1 + 0.3, float(sti + 1) / float(n_stripes))
					var pa2: Vector2 = sq_center + axis_x2 * side_x + axis_z2 * za
					var pb2: Vector2 = sq_center + axis_x2 * side_x + axis_z2 * zb
					var acol: Color = col_awning_a if (sti % 2 == 0) else col_awning_b
					_v2_push_box(acc, Vector3(pa2.x, roof_y, pa2.y), Vector3(pb2.x, roof_y, pb2.y), axis_x3, 2.35, roof_y, roof_y + 0.14, col_timber, acol, kit_timber_deck, kit_curb)

		# Square stepped sandstone well dais at sq_center
		var d_min_y: float = center_y
		var d_max_y: float = center_y
		for sx_s: float in [-dais_r, dais_r]:
			for sz_s: float in [-dais_r, dais_r]:
				var dp: Vector2 = sq_center + axis_x2 * sx_s + axis_z2 * sz_s
				var dy: float = sample_y.call(dp.x, dp.y)
				if dy == -INF:
					return false
				if is_finite(dy):
					d_min_y = minf(d_min_y, dy)
					d_max_y = maxf(d_max_y, dy)
		var d_ctr3 := Vector3(sq_center.x, d_max_y + 0.12, sq_center.y)
		_v2_push_box(acc, d_ctr3 - axis_x3 * (dais_r + 0.48), d_ctr3 + axis_x3 * (dais_r + 0.48), axis_z3, dais_r + 0.48, d_min_y - 0.42, d_max_y + 0.04, col_plinth, col_cobble, kit_ashlar, kit_plaza)
		_v2_push_box(acc, d_ctr3 - axis_x3 * dais_r, d_ctr3 + axis_x3 * dais_r, axis_z3, dais_r, d_min_y - 0.42, d_max_y + 0.16, col_curb.darkened(0.08), col_curb, kit_curb, kit_plaza)

		# Enlarged sunlit sandstone-rimmed turquoise oasis spring pool inside the caravanserai court
		# (stays cleanly inside [-5.4..5.4] x [3.0..8.7] clearing well dais & pergola posts).
		var oasis_away: Vector2 = (-road_dir_to_street).normalized()
		if oasis_away.length_squared() < 1e-4:
			oasis_away = -axis_z2
		var oasis_lat := Vector2(-oasis_away.y, oasis_away.x)
		var oasis_ctr: Vector2 = sq_center + oasis_away * 5.85
		var oasis_rx: float = 5.4
		var oasis_rz: float = 2.85
		var oasis_ang: float = oasis_lat.angle()
		const OASIS_VERTS: int = 20
		var o_poly := PackedVector2Array()
		var o_outer := PackedVector2Array()
		var o_ok: bool = true
		var o_min_y: float = center_y
		var o_max_y: float = -1e9
		var o_g_ctr: float = sample_y.call(oasis_ctr.x, oasis_ctr.y)
		if o_g_ctr == -INF:
			return false
		if not is_finite(o_g_ctr) or _min_road_edge_distance(oasis_ctr) < 2.0:
			o_ok = false
		else:
			o_min_y = o_g_ctr
			o_max_y = o_g_ctr
		if o_ok:
			for ovi: int in range(OASIS_VERTS):
				var oang: float = float(ovi) * TAU / float(OASIS_VERTS)
				var loc_in := Vector2(cos(oang) * oasis_rx, sin(oang) * oasis_rz)
				var loc_out := Vector2(cos(oang) * (oasis_rx + 0.62), sin(oang) * (oasis_rz + 0.62))
				var pin: Vector2 = oasis_ctr + loc_in.rotated(oasis_ang)
				var pout: Vector2 = oasis_ctr + loc_out.rotated(oasis_ang)
				var oy: float = sample_y.call(pout.x, pout.y)
				if oy == -INF:
					return false
				if not is_finite(oy) or _min_road_edge_distance(pout) < 1.35:
					o_ok = false
					break
				o_min_y = minf(o_min_y, oy)
				o_max_y = maxf(o_max_y, oy)
				o_poly.append(pin)
				o_outer.append(pout)
		if o_ok and o_poly.size() == OASIS_VERTS:
			var o_bed_y: float = o_max_y + 0.09
			var o_water_y: float = o_max_y + 0.48
			var o_rim_top_y: float = o_water_y + 0.16
			var col_oasis_bed := Color("2b8a88")
			var col_oasis_wall := Color("a67d57")
			var col_oasis_coping := Color("e8cfb0")
			var o_bed_ctr := Vector3(oasis_ctr.x, o_bed_y, oasis_ctr.y)
			for ovi: int in range(OASIS_VERTS):
				var onxt: int = (ovi + 1) % OASIS_VERTS
				var pi0: Vector2 = o_poly[ovi]
				var pi1: Vector2 = o_poly[onxt]
				var po0: Vector2 = o_outer[ovi]
				var po1: Vector2 = o_outer[onxt]
				var b0 := Vector3(pi0.x, o_bed_y, pi0.y)
				var b1 := Vector3(pi1.x, o_bed_y, pi1.y)
				var r_in0 := Vector3(pi0.x, o_rim_top_y, pi0.y)
				var r_in1 := Vector3(pi1.x, o_rim_top_y, pi1.y)
				var r_out0 := Vector3(po0.x, o_rim_top_y, po0.y)
				var r_out1 := Vector3(po1.x, o_rim_top_y, po1.y)
				var f_out0 := Vector3(po0.x, o_min_y - 0.55, po0.y)
				var f_out1 := Vector3(po1.x, o_min_y - 0.55, po1.y)
				var mid_rad2: Vector2 = ((pi0 + pi1) * 0.5) - oasis_ctr
				var out_n3: Vector3 = Vector3(mid_rad2.x, 0.0, mid_rad2.y).normalized() if mid_rad2.length_squared() > 1e-6 else Vector3.BACK
				_v2_push_tri(acc, o_bed_ctr, b0, b1, Vector3.UP, col_oasis_bed, Vector2(0.5, 0.5), Vector2(1.0, 0.0), Vector2(0.0, 1.0), kit_plaza, Vector4(0.0, 0.0, 0.4, 0.6), Vector4(0.0, 0.0, 0.0, 0.65), 0.18)
				_v2_push_quad(acc, b0, r_in0, r_in1, b1, col_oasis_wall, kit_ashlar, -out_n3, Vector4(0.0, 0.1, 0.3, 0.6), Vector4(0.0, 0.0, 0.0, 0.5), 0.16)
				_v2_push_quad(acc, r_in0, r_out0, r_out1, r_in1, col_oasis_coping, kit_curb, Vector3.UP, Vector4(0.0, 0.1, 0.2, 0.7), Vector4(0.0, 0.0, 0.0, 0.35), 0.14)
				_v2_push_quad(acc, r_out0, f_out0, f_out1, r_out1, col_plinth, kit_ashlar, out_n3, Vector4(0.0, 0.1, 0.3, 0.6), Vector4(0.0, 0.0, 0.0, 0.5), 0.20)
			oasis_pending_mounts.append({
				"id": "oasis_spring_pool_%s" % site_id,
				"center": oasis_ctr,
				"rx": oasis_rx,
				"rz": oasis_rz,
				"angle": oasis_ang,
				"poly": o_poly,
				"water_y": o_water_y,
			})

	# =========================================================================
	# TOPOLOGIES 3, 4, 5: POLYGONAL / FACETED / ORGANIC PLAZA TOPOLOGIES
	# - alpine_bastion_crossroads: 8-faceted octagonal bastion terrace + frost boulevard + 4 brazier piers
	# - volcanic_foundry_yard:     6-faceted hexagonal obsidian/slag compound + 6 riveted forge bollards
	# - temperate_crossroad_green: asymmetric organic woodland green (modulated lobe contour)
	# =========================================================================
	else:
		var is_alpine_oct: bool = (town_topology == "alpine_bastion_crossroads")
		var is_volcanic_hex: bool = (town_topology == "volcanic_foundry_yard")
		var spokes: int = 8 if is_alpine_oct else (6 if is_volcanic_hex else 24)
		var ang_phase: float = axis_x2.angle() + (PI / 8.0 if is_alpine_oct else (PI / 6.0 if is_volcanic_hex else 0.0))
		const RINGS: int = 5
		var rim_radii: PackedFloat32Array = PackedFloat32Array()
		rim_radii.resize(spokes)
		for s_i: int in range(spokes):
			var ang: float = ang_phase + float(s_i) * (TAU / float(spokes))
			var dir2 := Vector2(cos(ang), sin(ang))
			var base_r: float = cobble_r
			if is_alpine_oct:
				base_r = cobble_r * 0.98
			elif is_volcanic_hex:
				base_r = cobble_r * 1.04
			elif not is_pilot:
				# Asymmetric organic village green (wider SE lobe, gentler W taper — NOT a mechanical circle!)
				var rel_a: float = ang - axis_x2.angle()
				base_r = cobble_r * (0.94 + 0.15 * sin(rel_a * 2.0 + 0.65) + 0.09 * cos(rel_a * 3.0 - 0.4))
			var r_eff: float = base_r
			while r_eff > 5.0:
				var test_p: Vector2 = sq_center + dir2 * r_eff
				if _min_road_edge_distance(test_p) >= 0.75:
					break
				r_eff -= 0.75
			rim_radii[s_i] = maxf(r_eff, 5.0)

		var ring_pos: Array = []
		var ring_valid: Array = []
		for r_i: int in range(RINGS + 1):
			var r_frac: float = float(r_i) / float(RINGS)
			var pts_r: Array[Vector3] = []
			var val_r: PackedByteArray = PackedByteArray()
			for s_i: int in range(spokes):
				var ang: float = ang_phase + float(s_i) * (TAU / float(spokes))
				var dir2 := Vector2(cos(ang), sin(ang))
				var rad: float = rim_radii[s_i] * (r_frac if r_i < RINGS else 1.13)
				var wp: Vector2 = sq_center + dir2 * rad
				var hy: float = sample_y.call(wp.x, wp.y)
				if hy == -INF:
					return false
				if not is_finite(hy):
					pts_r.append(Vector3(wp.x, center_y, wp.y))
					val_r.append(0)
				else:
					var lift: float = -0.16 if r_i == RINGS else (0.052 + (1.0 - r_frac) * 0.028)
					pts_r.append(Vector3(wp.x, hy + lift, wp.y))
					val_r.append(1)
			ring_pos.append(pts_r)
			ring_valid.append(val_r)

		for r_i: int in range(RINGS):
			var cur_pts: Array = ring_pos[r_i] as Array
			var nxt_pts: Array = ring_pos[r_i + 1] as Array
			var cur_val: PackedByteArray = ring_valid[r_i] as PackedByteArray
			var nxt_val: PackedByteArray = ring_valid[r_i + 1] as PackedByteArray
			var is_skirt: bool = (r_i == RINGS - 1)
			for s_i: int in range(spokes):
				var s_next: int = (s_i + 1) % spokes
				if cur_val[s_i] == 0 or cur_val[s_next] == 0 or nxt_val[s_i] == 0 or nxt_val[s_next] == 0:
					continue
				var a: Vector3 = cur_pts[s_i] as Vector3
				var b: Vector3 = cur_pts[s_next] as Vector3
				var c: Vector3 = nxt_pts[s_next] as Vector3
				var d: Vector3 = nxt_pts[s_i] as Vector3
				var q_col: Color = col_earth_skirt if is_skirt else (col_earth_shoulder if r_i == RINGS - 2 else (col_curb.darkened(0.06) if r_i == 0 else (col_cobble if ((r_i + s_i) % 2 == 0) else col_cobble_alt)))
				var q_kit: Vector2 = kit_skirt if is_skirt else (kit_shoulder if r_i == RINGS - 2 else (kit_plaza if r_i == 0 else kit_cobble))
				var q_blend: float = 0.45 if is_skirt else (0.35 if r_i == RINGS - 2 else 0.15)
				_v2_push_quad(acc, a, d, c, b, q_col, q_kit, Vector3.ZERO, Vector4(0.0, 0.25, 0.20, 0.55), Vector4(0.0, 0.0, 0.0, 0.35), q_blend)

		# Raised perimeter curb (heavier bastion parapet for alpine/volcanic; subtle curb for temperate)
		var curb_pts: Array = ring_pos[RINGS - 1] as Array
		var curb_val: PackedByteArray = ring_valid[RINGS - 1] as PackedByteArray
		var curb_h: float = 0.34 if (is_alpine_oct or is_volcanic_hex) else 0.14
		var curb_w: float = 0.34 if (is_alpine_oct or is_volcanic_hex) else 0.24
		for s_i: int in range(spokes):
			var s_next: int = (s_i + 1) % spokes
			if curb_val[s_i] == 0 or curb_val[s_next] == 0:
				continue
			var ang_mid: float = ang_phase + (float(s_i) + 0.5) * (TAU / float(spokes))
			var dir_mid := Vector2(cos(ang_mid), sin(ang_mid))
			if dir_mid.dot(road_dir_to_street) > 0.65:
				continue
			var pa: Vector3 = curb_pts[s_i] as Vector3
			var pb: Vector3 = curb_pts[s_next] as Vector3
			var seg_d := Vector3(pb.x - pa.x, 0.0, pb.z - pa.z)
			if seg_d.length_squared() < 1e-4:
				continue
			var seg_n: Vector3 = Vector3(-seg_d.z, 0.0, seg_d.x).normalized()
			var curb_y: float = (pa.y + pb.y) * 0.5
			_v2_push_box(acc, pa, pb, seg_n, curb_w, curb_y - 0.36, curb_y + curb_h, col_plinth, col_curb, kit_curb, kit_ashlar)

		# Topology-signature architectural features on plaza corners:
		if is_alpine_oct:
			# Four crenellated alpine corner bastion piers with iron brazier bowls & glowing coals
			for ci: int in [0, 2, 4, 6]:
				if ci < curb_pts.size() and curb_val[ci] == 1:
					var cp: Vector3 = curb_pts[ci] as Vector3
					_v2_push_box(acc, cp - axis_x3 * 0.62, cp + axis_x3 * 0.62, axis_z3, 0.62, cp.y - 0.55, cp.y + 1.15, col_plinth, col_curb, kit_ashlar, kit_curb)
					_v2_push_box(acc, cp - axis_x3 * 0.42, cp + axis_x3 * 0.42, axis_z3, 0.42, cp.y + 1.15, cp.y + 1.52, col_iron, col_iron.lightened(0.08), kit_ashlar, kit_ashlar)
					_v2_push_box(acc, cp - axis_x3 * 0.28, cp + axis_x3 * 0.28, axis_z3, 0.28, cp.y + 1.48, cp.y + 1.66, col_ember.darkened(0.15), col_ember, kit_curb, kit_curb)
		elif is_volcanic_hex:
			# Six riveted obsidian/bronze forge bollards + radial sunken slag-drain ironwork channels
			var col_bronze := Color("8d5c38")
			for hi: int in range(spokes):
				if hi < curb_pts.size() and curb_val[hi] == 1:
					var hp: Vector3 = curb_pts[hi] as Vector3
					_v2_push_box(acc, hp - axis_x3 * 0.48, hp + axis_x3 * 0.48, axis_z3, 0.48, hp.y - 0.50, hp.y + 1.05, col_plinth, col_bronze, kit_ashlar, kit_curb)
					_v2_push_box(acc, hp - axis_x3 * 0.30, hp + axis_x3 * 0.30, axis_z3, 0.30, hp.y + 1.05, hp.y + 1.42, col_iron, col_bronze.lightened(0.10), kit_curb, kit_curb)
					# Radial forged-iron slag grate strip linking dais to vertex bollard
					var inner_p: Vector3 = (ring_pos[1] as Array)[hi] as Vector3
					var rdir := Vector3(hp.x - inner_p.x, 0.0, hp.z - inner_p.z)
					if rdir.length_squared() > 1.0:
						var rn := Vector3(-rdir.z, 0.0, rdir.x).normalized()
						var gy: float = (inner_p.y + hp.y) * 0.5
						_v2_push_box(acc, inner_p, hp, rn, 0.22, gy - 0.04, gy + 0.035, col_iron, col_bronze.darkened(0.15), kit_ashlar, kit_curb)

		# Level stepped well dais (square for alpine bastion, hexagonal for volcanic, octagonal for temperate)
		var dais_sides: int = 4 if is_alpine_oct else (6 if is_volcanic_hex else 8)
		var dais_phase: float = axis_x2.angle() + (PI * 0.25 if is_alpine_oct else (PI / 6.0 if is_volcanic_hex else 0.0))
		var dais_min_y: float = center_y
		var dais_max_y: float = center_y
		for di: int in range(dais_sides):
			var da: float = dais_phase + float(di) * (TAU / float(dais_sides))
			var dp: Vector2 = sq_center + Vector2(cos(da), sin(da)) * dais_r
			var dy: float = sample_y.call(dp.x, dp.y)
			if dy == -INF:
				return false
			if is_finite(dy):
				dais_min_y = minf(dais_min_y, dy)
				dais_max_y = maxf(dais_max_y, dy)
		var dais_bot: float = dais_min_y - 0.42
		var dais_top: float = dais_max_y + 0.12
		var dais_mid_top: float = dais_top - 0.08
		for layer_spec: Array in [[dais_r + 0.44, dais_bot, dais_mid_top, col_plinth, col_cobble], [dais_r, dais_bot, dais_top, col_stone_alt_or_curb(pal), col_curb]]:
			var lr: float = float(layer_spec[0])
			var ly0: float = float(layer_spec[1])
			var ly1: float = float(layer_spec[2])
			var l_side: Color = layer_spec[3] as Color
			var l_top: Color = layer_spec[4] as Color
			var ctr_top := Vector3(sq_center.x, ly1, sq_center.y)
			for di: int in range(dais_sides):
				var a0: float = dais_phase + float(di) * (TAU / float(dais_sides))
				var a1: float = dais_phase + float((di + 1) % dais_sides) * (TAU / float(dais_sides))
				var p0_top := Vector3(sq_center.x + cos(a0) * lr, ly1, sq_center.y + sin(a0) * lr)
				var p1_top := Vector3(sq_center.x + cos(a1) * lr, ly1, sq_center.y + sin(a1) * lr)
				var p0_bot := Vector3(p0_top.x, ly0, p0_top.z)
				var p1_bot := Vector3(p1_top.x, ly0, p1_top.z)
				_v2_push_tri(acc, ctr_top, p0_top, p1_top, Vector3.UP, l_top, Vector2(0.5, 0.5), Vector2(0.0, 1.0), Vector2(1.0, 0.0), kit_plaza, Vector4(0.0, 0.25, 0.0, 0.75), Vector4(0.0, 0.0, 0.0, 0.35), 0.15)
				_v2_push_quad(acc, p0_bot, p1_bot, p1_top, p0_top, l_side, kit_ashlar, Vector3.ZERO, Vector4(0.0, 0.80, 0.0, 0.20), Vector4(0.0, 0.0, 1.0, 0.25), 0.18)

	# Above alpine_snowline_m (178m), cap every road section inside the town radius (<= 96m)
	# with frost-dusted granite cobbles & icy curbstone shoulders sitting cleanly above
	# LiveWildernessPostRoadRelief's upper-envelope crown (y_max_loc + 0.116m) so snow towns
	# NEVER display a summer-green grass highway strip through the town center!
	if is_frost:
		var blvd_cuts_f: Array[float] = [-1.52, -1.16, -0.72, 0.0, 0.72, 1.16, 1.52]
		var blvd_lifts: Array[float] = [-0.22, 0.185, 0.245, 0.275, 0.245, 0.185, -0.22]
		var blvd_cols: Array[Color] = [
			Color("d8e1ea"), Color("c6d1dc"), Color("aeb9c5"), Color("bcc7d2"),
			Color("aeb9c5"), Color("c6d1dc"), Color("d8e1ea"),
		]
		for sec: Dictionary in _sections:
			if bool(sec.get("river", false)):
				continue
			var sa: Vector2 = sec.a as Vector2
			var sb: Vector2 = sec.b as Vector2
			var smid: Vector2 = (sa + sb) * 0.5
			if smid.distance_to(town_center) > 108.0:
				continue
			var slen: float = sa.distance_to(sb)
			if slen < 0.5:
				continue
			var sdir: Vector2 = (sb - sa) / slen
			var sright := Vector2(-sdir.y, sdir.x)
			var hw_s: float = clampf((sec.side_a.length() + sec.side_b.length()) * 0.5, 3.2, 5.4)
			var s_steps: int = maxi(4, int(ceil(slen / 2.2)))
			var s_rows: Array = []
			for si: int in range(s_steps + 1):
				var frac_s: float = float(si) / float(s_steps)
				var c_xz: Vector2 = sa.lerp(sb, frac_s)
				if c_xz.distance_to(town_center) > 96.0 or not _outside.call(c_xz):
					s_rows.append([])
					continue
				# Match LiveWildernessPostRoadRelief's upper-envelope lookahead height so zero green peeks through!
				var env_y: float = -INF
				for ds_p: float in [-1.6, 0.0, 1.6]:
					var p_c: Vector2 = c_xz + sdir * ds_p
					for df_p: float in [-0.95, 0.0, 0.95]:
						var q_p: Vector2 = p_c + sright * (hw_s * df_p)
						var qy: float = sample_y.call(q_p.x, q_p.y)
						if qy == -INF:
							return false
						if is_finite(qy):
							env_y = maxf(env_y, qy)
				if not is_finite(env_y):
					s_rows.append([])
					continue
				var row_v: Array[Vector3] = []
				for ci: int in range(blvd_cuts_f.size()):
					var wp: Vector2 = c_xz + sright * (hw_s * blvd_cuts_f[ci])
					var vy: float = env_y + blvd_lifts[ci]
					if ci == 0 or ci == blvd_cuts_f.size() - 1:
						var edge_y: float = sample_y.call(wp.x, wp.y)
						if edge_y == -INF:
							return false
						if is_finite(edge_y):
							vy = minf(edge_y - 0.18, env_y - 0.18)
					row_v.append(Vector3(wp.x, vy, wp.y))
				s_rows.append(row_v)
			for si: int in range(s_steps):
				var r0: Array = s_rows[si] as Array
				var r1: Array = s_rows[si + 1] as Array
				if r0.is_empty() or r1.is_empty():
					continue
				for ci: int in range(blvd_cuts_f.size() - 1):
					var is_sk_b: bool = (ci == 0 or ci == blvd_cuts_f.size() - 2)
					var is_sh_b: bool = (ci == 1 or ci == blvd_cuts_f.size() - 3)
					var b_kit: Vector2 = kit_skirt if is_sk_b else (kit_shoulder if is_sh_b else kit_cobble)
					var b_col: Color = blvd_cols[ci].lerp(blvd_cols[ci + 1], 0.5)
					_v2_push_quad(acc, r0[ci] as Vector3, r1[ci] as Vector3, r1[ci + 1] as Vector3, r0[ci + 1] as Vector3, b_col, b_kit, Vector3.ZERO, Vector4(0.0, 0.25, 0.25, 0.50), Vector4(0.0, 0.0, 0.0, 0.35), 0.30 if is_sk_b else 0.14)

	var apron_mesh: ArrayMesh = _v2_commit_mesh(acc, GroundMaterial.shared())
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
		target_n.set_meta("town_topology", town_topology)
		target_n.set_meta("plaza_shape", plaza_shape)
		target_n.set_meta("frost_paved", is_frost)
		target_n.set_meta("has_boardwalk_deck", has_boardwalk_deck)
		target_n.set_meta("dock_pier_count", dock_pier_count)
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
		target_n.set_meta("material_layout_version", 2)
		target_n.set_meta("has_v2_surface_channels", true)
	sq_root.add_child(mi)

	# Mount canonical turquoise oasis spring water surfaces via shared WaterDomainRenderer shader
	var oasis_records: Array[Dictionary] = []
	if not oasis_pending_mounts.is_empty():
		var eff_tier_o: String = _tier if not _tier.is_empty() else "High"
		var o_prof: Dictionary = WaterDomainRenderer.get_wilderness_water_profile("desert_oasis_pond")
		var o_mat: ShaderMaterial = WaterDomainRenderer.water_material(&"basin", eff_tier_o)
		for param_k: String in [
			"shallow_tint", "mid_teal_tint", "deep_tint", "foam_color",
			"absorption_coeff", "max_absorption_depth_m", "caustic_strength",
			"shore_foam_distance_m", "pier_foam_strength", "wave_amplitude_m",
			"night_fresnel_cap",
		]:
			if o_prof.has(param_k):
				o_mat.set_shader_parameter(param_k, o_prof[param_k])
		o_mat.set_shader_parameter("shallow_tint", Color(0.28, 0.86, 0.84, 1.0))
		o_mat.set_shader_parameter("mid_teal_tint", Color(0.10, 0.62, 0.68, 1.0))
		o_mat.set_shader_parameter("deep_tint", Color(0.05, 0.40, 0.52, 1.0))
		o_mat.set_shader_parameter("caustic_strength", 0.85)
		o_mat.set_shader_parameter("shore_foam_distance_m", 0.28)
		o_mat.set_shader_parameter("wave_amplitude_m", 0.015)
		for oi: int in range(oasis_pending_mounts.size()):
			var op: Dictionary = oasis_pending_mounts[oi]
			var o_ctr: Vector2 = op["center"] as Vector2
			var o_rx_m: float = float(op["rx"])
			var o_rz_m: float = float(op["rz"])
			var o_ang_m: float = float(op["angle"])
			var o_wy_m: float = float(op["water_y"])
			var o_bed_cb := func(wx: float, wz: float) -> float:
				var loc: Vector2 = (Vector2(wx, wz) - o_ctr).rotated(-o_ang_m)
				var nr: float = sqrt((loc.x / maxf(o_rx_m, 0.5)) * (loc.x / maxf(o_rx_m, 0.5)) + (loc.y / maxf(o_rz_m, 0.5)) * (loc.y / maxf(o_rz_m, 0.5)))
				return o_wy_m - lerpf(0.36, 0.16, clampf(nr, 0.0, 1.0))
			var o_use_mat: ShaderMaterial = o_mat if oi == 0 else (o_mat.duplicate() as ShaderMaterial)
			var o_node: Node3D = WaterDomainRenderer.mount_body(sq_root, {
				"id": str(op["id"]),
				"kind": &"basin",
				"material": o_use_mat,
				"polygon_xz": op["poly"] as PackedVector2Array,
				"surface_y": o_wy_m,
				"bed_sampler": o_bed_cb,
				"shore_style": "natural",
				"synchronous": true,
				"quality_tier": eff_tier_o,
			})
			if o_node != null and int(o_node.get_meta("water_surface_count", 0)) > 0:
				o_node.set_meta("regional_role", "town_oasis_spring_pool")
				o_node.set_meta("town_id", site_id)
				oasis_records.append({
					"id": str(op["id"]),
					"center": o_ctr,
					"rx": o_rx_m,
					"rz": o_rz_m,
					"angle": o_ang_m,
					"water_y": o_wy_m,
				})
			elif o_node != null:
				_release_node_resources_recursive(o_node)
				if o_node.get_parent() != null:
					o_node.get_parent().remove_child(o_node)
				o_node.free()
		if oasis_records.is_empty():
			o_mat = null
	sq_root.set_meta("oasis_spring_pool_count", oasis_records.size())
	group.root.set_meta("oasis_spring_pool_count", oasis_records.size())
	group["oasis_water_pools"] = oasis_records

	group.root.add_child(sq_root)
	job.node = sq_root
	group["town_market_squares"] = 1
	group["wetland_boardwalk_mounted"] = has_boardwalk_deck
	group["frost_paved"] = is_frost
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
	# Unify perimeter fence radius with the cultural town gates (`48.0m`) so gates lock
	# cleanly into the town perimeter enclosure instead of floating detached 28m inside!
	var arc_radius: float = _town_enclosure_radius_m(site_meta)
	var culture_id: String = str(town_cfg.get("cultureId", ModularSpanAssembler.normalize_culture_id(str(site_meta.get("biome_id", site_id)))))
	var fence_style: String = str(town_cfg.get("fenceStyle", "timber_split_rail"))
	var biome_id_f: String = str(site_meta.get("biome_id", town_cfg.get("biome", "wildflower_meadow")))
	var is_pilot: bool = site_id == "town_caravan_crossing"
	var max_arcs: int = int(town_cfg.get("fenceMaxArcs", 2 if is_pilot else 4))
	var max_arc_len_m: float = float(town_cfg.get("fenceMaxArcLengthM", 28.0 if is_pilot else 46.0))
	var ground_cb: Callable = sample_ground if sample_ground.is_valid() else _ground
	var wetland_pools: Array = group.get("wetland_water_pools", []) as Array
	var gate_anchors: Array = group.get("town_gate_wing_anchors", []) as Array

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

	# Sample 60 angular steps around the unified town perimeter (r = 48.0m, ~5.0m chord)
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
		# Leave clean opening for incoming postroads + gate wing-wall spans
		if _near_road(pt, 7.5):
			continue
		var in_gate_wing: bool = false
		for ga_v: Variant in gate_anchors:
			if ga_v is Dictionary:
				var gp: Vector2 = (ga_v as Dictionary).get("gate_pt", Vector2.INF) as Vector2
				if gp.is_finite() and pt.distance_to(gp) < 16.5:
					in_gate_wing = true
					break
		if in_gate_wing:
			continue
		if _point_in_wetland_pools(pt, wetland_pools, 1.5):
			continue
		var near_bld: bool = false
		for bp: Vector2 in bld_points:
			if pt.distance_to(bp) < 8.5:
				near_bld = true
				break
		if near_bld:
			continue
		if sq_enabled and sq_center.is_finite() and pt.distance_to(sq_center) < sq_radius + 3.5:
			continue
		var local_p: Vector2 = (pt - center).rotated(-axis_ang)
		var in_farm: bool = false
		for fr: Rect2 in farm_rects:
			if fr.grow(2.5).has_point(local_p):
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

	# Never invoke ModularSpanAssembler's uniform green box "orchard_hedge" curb —
	# pair its rustic split-rail armature with our multi-height sculpted organic hedgerow mesh!
	var assembler_barrier_style: String = "timber_split_rail" if fence_style == "orchard_hedge" else fence_style
	var kit_spec: Dictionary = ModularSpanAssembler.build_cultural_kit(
		"fence_span",
		culture_id,
		{"barrier_style": assembler_barrier_style}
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
	var mounted_polylines: Array[PackedVector3Array] = []
	var gate_term_pts: Array[Vector2] = []
	for ga_v: Variant in gate_anchors:
		if ga_v is Dictionary:
			for ek: String in ["left_end", "right_end"]:
				var ep_v: Variant = (ga_v as Dictionary).get(ek, null)
				if ep_v is Vector2 and (ep_v as Vector2).is_finite():
					gate_term_pts.append(ep_v as Vector2)

	var snap_to_gate_anchor := func(end_v3: Vector3) -> Variant:
		var ep2 := Vector2(end_v3.x, end_v3.z)
		var best_anc := Vector2.INF
		var best_d: float = 14.5
		for anc: Vector2 in gate_term_pts:
			var d: float = ep2.distance_to(anc)
			if d >= 0.8 and d < best_d:
				var mid2: Vector2 = ep2.lerp(anc, 0.5)
				if not _near_road(mid2, 2.8) and not _point_in_wetland_pools(mid2, wetland_pools, 0.9):
					best_d = d
					best_anc = anc
		if not best_anc.is_finite():
			return null
		var g_anc: Dictionary = ground_cb.call(best_anc.x, best_anc.y)
		if bool(g_anc.get("pending", false)):
			return null
		var ay: float = float(g_anc.get("height_m", end_v3.y))
		if not is_finite(ay):
			ay = end_v3.y
		return Vector3(best_anc.x, ay, best_anc.y)

	for ai: int in range(chosen_arcs.size()):
		var arc_v: Array[Vector3] = chosen_arcs[ai] as Array[Vector3]
		var pts := PackedVector3Array()
		if not arc_v.is_empty():
			var lead_snap: Variant = snap_to_gate_anchor.call(arc_v[0])
			if lead_snap is Vector3:
				pts.append(lead_snap as Vector3)
		for p3: Vector3 in arc_v:
			pts.append(p3)
		if not arc_v.is_empty():
			var tail_snap: Variant = snap_to_gate_anchor.call(arc_v[arc_v.size() - 1])
			if tail_snap is Vector3:
				pts.append(tail_snap as Vector3)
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
			mounted_polylines.append(pts)
			mounted_spans += 1
		elif span_node != null:
			ModularSpanAssembler.teardown_span(span_node)

	# Ring 3 Continuous Connected Paddock Rail (WP-MOD-3B fence_span replacing legacy 2m gappy fence props!)
	var paddock_local: Array[Vector2] = [
		Vector2(-31.5, 31.0),
		Vector2(-31.5, 42.5),
		Vector2(-22.0, 44.5),
	]
	var paddock_pts := PackedVector3Array()
	var paddock_ok: bool = true
	for ploc: Vector2 in paddock_local:
		var pworld: Vector2 = center + ploc.rotated(axis_ang)
		if not _outside.call(pworld) or _near_road(pworld, 5.5) or _point_in_wetland_pools(pworld, wetland_pools, 1.4):
			paddock_ok = false
			break
		for bp: Vector2 in bld_points:
			if pworld.distance_to(bp) < 8.5:
				paddock_ok = false
				break
		if not paddock_ok:
			break
		for fr: Rect2 in farm_rects:
			if fr.grow(1.2).has_point(ploc):
				paddock_ok = false
				break
		if not paddock_ok:
			break
		var gp: Dictionary = ground_cb.call(pworld.x, pworld.y)
		if bool(gp.get("pending", false)):
			for fn_v: Variant in fence_nodes:
				if fn_v is Node and is_instance_valid(fn_v):
					ModularSpanAssembler.teardown_span(fn_v as Node)
			fence_nodes.clear()
			fences_root.free()
			return {"ok": false, "pending": true, "node": null, "span_count": 0}
		if not Plan.dry_site(gp, 24.0, 0.10):
			paddock_ok = false
			break
		paddock_pts.append(Vector3(pworld.x, float(gp.get("height_m", 0.0)), pworld.y))
	if paddock_ok and paddock_pts.size() >= 2:
		var pad_res: Dictionary = ModularSpanAssembler.assemble_span(
			kit_spec,
			paddock_pts,
			fence_sampler,
			{
				"name": "TownPaddockFence_%s" % site_id,
				"hydrator": _hydrator,
				"surface_style_hint": culture_id,
			}
		)
		var pad_node: Node3D = pad_res.get("node", null) as Node3D
		if bool(pad_res.get("ok", false)) and pad_node != null:
			pad_node.set_meta("town_id", site_id)
			pad_node.set_meta("culture_id", culture_id)
			pad_node.set_meta("fence_style", fence_style)
			pad_node.set_meta("regional_role", "perimeter_fence")
			pad_node.set_meta("paddock_fence", true)
			pad_node.set_meta("hydrated_from", "procedural_infra")
			pad_node.set_meta("fallback_resolved", false)
			fences_root.add_child(pad_node)
			fence_nodes.append(pad_node)
			mounted_polylines.append(paddock_pts)
			mounted_spans += 1
		elif pad_node != null:
			ModularSpanAssembler.teardown_span(pad_node)

	if mounted_spans == 0:
		fences_root.free()
		return {"ok": true, "pending": false, "node": null, "span_count": 0}

	# Cap BOTH ends of every curved perimeter & paddock fence with sturdy grounded bollards
	# (eliminates open/floating plank ends!) and drape organic sculpted hedgerows when fence_style == "orchard_hedge".
	var cap_acc := V2SurfaceAcc.new()
	var fence_pal: Dictionary = _plinth_stone_palette(str(site_meta.get("biome_id", "wildflower_meadow")))
	var f_stone: Color = fence_pal["wall"] as Color
	var f_trim: Color = fence_pal["cap"] as Color
	var f_timber := Color("6f5236")
	var is_stone_cap: bool = fence_style in ["dry_stone_wall", "iron_estate_rail"]
	for m_idx: int in range(mounted_polylines.size()):
		var mp: PackedVector3Array = mounted_polylines[m_idx]
		if mp.size() < 2:
			continue
		var d0 := Vector3(mp[1].x - mp[0].x, 0.0, mp[1].z - mp[0].z)
		if d0.length_squared() > 0.01:
			var f0: Vector3 = d0.normalized()
			var r0 := Vector3(-f0.z, 0.0, f0.x)
			_v2_push_grounded_terminal_bollard(cap_acc, mp[0], f0, r0, is_stone_cap, f_stone, f_trim, f_timber, 1.18)
		var last_i: int = mp.size() - 1
		var d1 := Vector3(mp[last_i].x - mp[last_i - 1].x, 0.0, mp[last_i].z - mp[last_i - 1].z)
		if d1.length_squared() > 0.01:
			var f1: Vector3 = d1.normalized()
			var r1 := Vector3(-f1.z, 0.0, f1.x)
			_v2_push_grounded_terminal_bollard(cap_acc, mp[last_i], f1, r1, is_stone_cap, f_stone, f_trim, f_timber, 1.18)
		if fence_style == "orchard_hedge" and not _is_above_alpine_snowline(mp[0].y, biome_id_f):
			for si: int in range(mp.size() - 1):
				var p0: Vector3 = mp[si]
				var p1: Vector3 = mp[si + 1]
				var seg_d := Vector3(p1.x - p0.x, 0.0, p1.z - p0.z)
				if seg_d.length_squared() < 0.04:
					continue
				var sf: Vector3 = seg_d.normalized()
				var sr := Vector3(-sf.z, 0.0, sf.x)
				var y_min: float = minf(p0.y, p1.y)
				var y_mid: float = (p0.y + p1.y) * 0.5
				_v2_push_organic_hedgerow_segment(cap_acc, p0, p1, sr, sf, y_min - 0.45, y_mid, f_stone, f_timber, _seed_value ^ (m_idx * 503 + si * 29), 1.0)
	var cap_mesh: ArrayMesh = _v2_commit_mesh(cap_acc, GroundMaterial.shared())
	if cap_mesh != null and cap_mesh.get_surface_count() > 0:
		var cap_mi := MeshInstance3D.new()
		cap_mi.name = "OrganicOrchardHedgesAndBollards" if fence_style == "orchard_hedge" else "PerimeterFenceEndBollards"
		cap_mi.mesh = cap_mesh
		cap_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		cap_mi.set_meta("regional_role", "perimeter_fence_cap")
		cap_mi.set_meta("town_id", site_id)
		cap_mi.set_meta("fence_style", fence_style)
		cap_mi.set_meta("material_layout_version", 2)
		cap_mi.set_meta("has_v2_surface_channels", true)
		fences_root.add_child(cap_mi)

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


# ============================================================================
# 5-Ring Organic Hamlet Craft (Door Footpaths, Cottage Yards, Furrowed Crop
# Beds, and Biome-Coherent Woodland Backdrop Groves)
# ============================================================================

func _nearest_road_edge_target(from_pt: Vector2, town_center: Vector2) -> Dictionary:
	var best_d := INF
	var best_pt := Vector2.INF
	var best_hw := 4.2
	for sec: Dictionary in _sections:
		if bool(sec.get("river", false)):
			continue
		var mid: Vector2 = (sec.a + sec.b) * 0.5
		if mid.distance_to(town_center) > 135.0:
			continue
		var cp: Vector2 = Geometry2D.get_closest_point_to_segment(from_pt, sec.a as Vector2, sec.b as Vector2)
		var d: float = from_pt.distance_to(cp)
		if d < best_d:
			best_d = d
			best_pt = cp
			best_hw = clampf((sec.side_a.length() + sec.side_b.length()) * 0.5, 3.4, 5.4)
	if not best_pt.is_finite():
		return {"ok": false, "target": Vector2.INF, "dist": INF}
	var out_dir: Vector2 = (from_pt - best_pt).normalized()
	if out_dir.length_squared() < 1e-4:
		out_dir = Vector2.UP
	var edge_pt: Vector2 = best_pt + out_dir * maxf(best_hw - 0.35, 2.0)
	return {"ok": true, "target": edge_pt, "dist": from_pt.distance_to(edge_pt)}


## Ring 2A: Builds terrain-conforming worn dirt & pebble door-to-road footpaths
## (1.4m-1.8m wide, irregular organic shoulders, tucked -0.14m skirts) connecting
## EVERY mounted building doorway cleanly to the nearest postroad or Market Square
## apron, batched into 1 single ArrayMesh draw call per town.
func _build_town_door_footpaths(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var site: Dictionary = job.get("site", {}) as Dictionary
	var site_id: String = str(site.get("id", group.root.name))
	var town_cfg: Dictionary = job.get("town_config", _secondary_towns_cfg.get(site_id, {})) as Dictionary
	var biome_id: String = str(site.get("biome_id", town_cfg.get("biome", "wildflower_meadow")))
	var town_topology: String = str(job.get("town_topology", group.get("town_topology", Plan.resolve_town_topology(site, town_cfg))))
	var is_wetland_boardwalk: bool = (town_topology == "wetland_boardwalk_spine")
	var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
	var sq_enabled: bool = bool(job.get("market_square_enabled", false))
	var sq_center: Vector2 = job.get("market_square_center", Vector2.INF) as Vector2
	var sq_r: float = float(job.get("market_square_radius_m", 0.0))

	var pal: Dictionary = _footpath_biome_palette(biome_id)
	var col_tread: Color = pal["tread"] as Color
	var col_tread_alt: Color = pal["tread_alt"] as Color
	var col_shoulder: Color = pal["shoulder"] as Color
	var col_skirt: Color = pal["skirt"] as Color
	var col_pebble: Color = pal["pebble"] as Color
	var col_pebble_moss: Color = pal["pebble_moss"] as Color

	var is_proc_village: bool = str(group.get("kind", "")) in ["village", "post_station", "hamlet", "solo_outpost_shrine", "market_town", "fortified_town", "capital_district"]
	var gate_opening_v: Variant = job.get("gate_opening_world_xz", null)
	var gate_outward_v: Variant = job.get("gate_outward_dir_world_xz", Vector2.ZERO)
	var has_layout_gate: bool = gate_opening_v is Vector2 and (gate_opening_v as Vector2).is_finite()
	var path_spines: Array[PackedVector2Array] = []
	var spine_hws: Array[float] = []
	var cottage_pts: Array[Vector2] = []
	for bjob_c: Dictionary in (group.get("jobs", []) as Array):
		if str(bjob_c.get("role", "")) in BUILDINGS and is_instance_valid(bjob_c.get("node", null)):
			cottage_pts.append(bjob_c.get("point", Vector2.ZERO) as Vector2)

	for bjob: Dictionary in (group.get("jobs", []) as Array):
		if str(bjob.get("role", "")) not in BUILDINGS:
			continue
		if not is_instance_valid(bjob.get("node", null)):
			continue
		var bpos: Vector2 = bjob.get("point", Vector2.ZERO) as Vector2
		var byaw: float = float(bjob.get("yaw", 0.0))
		var brect: Rect2 = _asset_rect(str(bjob.get("entry", "")))
		var half_d: float = maxf(brect.size.y * 0.5, 3.2)
		var front_dir := Vector2(0.0, 1.0).rotated(-byaw).normalized()
		var door_pt: Vector2 = bpos + front_dir * (half_d + 0.75)

		# Skip well pavilion standing dead-center inside its own cobblestone courtyard
		if sq_enabled and sq_center.is_finite() and bpos.distance_to(sq_center) < 3.2:
			continue

		var road_info: Dictionary = _nearest_road_edge_target(door_pt, center)
		var target_pt: Vector2 = road_info.get("target", Vector2.INF) as Vector2
		var best_dist: float = float(road_info.get("dist", INF))

		if is_proc_village:
			# Connect every village cottage directly to the central village well green (or road if closer!)
			var to_green: Vector2 = center - door_pt
			var green_dist: float = to_green.length()
			if green_dist >= 2.0 and green_dist <= 52.0 and (not target_pt.is_finite() or green_dist < best_dist + 8.0):
				var rim_v: Vector2 = center - to_green.normalized() * minf(2.6, green_dist * 0.35)
				target_pt = rim_v
				best_dist = door_pt.distance_to(rim_v)
		elif sq_enabled and sq_center.is_finite() and sq_r >= 8.0:
			var to_sq: Vector2 = sq_center - door_pt
			var sq_dist: float = to_sq.length()
			if sq_dist > sq_r - 0.8 and sq_dist < sq_r + 18.0 and front_dir.dot(to_sq.normalized()) > 0.28:
				var rim_pt: Vector2 = sq_center - to_sq.normalized() * (sq_r - 0.85)
				var d_rim: float = door_pt.distance_to(rim_pt)
				if d_rim < best_dist + 2.5:
					target_pt = rim_pt
					best_dist = d_rim

		if not target_pt.is_finite() or best_dist < 1.0 or best_dist > 56.0:
			continue

		var seg_vec: Vector2 = target_pt - door_pt
		var seg_dir: Vector2 = seg_vec.normalized()
		var side_perp := Vector2(-seg_dir.y, seg_dir.x)
		var h_seed: int = _hash_i32(int(round(door_pt.x)), int(round(door_pt.y)), _seed_value ^ 0x3b17)
		var sway_s: float = 1.0 if ((h_seed & 1) == 0) else -1.0
		var sway_amp: float = clampf(best_dist * 0.06, 0.18, 0.72) * sway_s
		var ctrl: Array[Vector2] = [
			door_pt - front_dir * 0.45,
			door_pt.lerp(target_pt, 0.34) + side_perp * sway_amp,
			door_pt.lerp(target_pt, 0.68) - side_perp * (sway_amp * 0.55),
			target_pt + seg_dir * 0.35,
		]
		var spine: PackedVector2Array = _smooth_footpath_polyline(ctrl, 1.35)
		if spine.size() >= 3:
			path_spines.append(spine)
			spine_hws.append(0.82)

	# For procedural settlements driven by SeedLayoutTemplateLibrary, connect the central
	# courtyard directly THROUGH `gate_opening_world_xz` to the approaching road (or sweeping
	# country lane) so every settlement gate opens onto a real connected road/path!
	var gate_road_connected: bool = false
	if is_proc_village and has_layout_gate:
		var gate_pt: Vector2 = gate_opening_v as Vector2
		var gate_out: Vector2 = (gate_outward_v as Vector2).normalized() if (gate_outward_v is Vector2 and (gate_outward_v as Vector2).length_squared() >= 1e-4) else (gate_pt - center).normalized()
		if gate_out.length_squared() < 1e-4:
			gate_out = Vector2(0.0, 1.0)
		var gate_perp := Vector2(-gate_out.y, gate_out.x)
		var g_road_info: Dictionary = _nearest_road_edge_target(gate_pt, center)
		var g_road_tgt: Vector2 = g_road_info.get("target", Vector2.INF) as Vector2
		var g_road_dist: float = float(g_road_info.get("dist", INF))
		if g_road_tgt.is_finite() and g_road_dist >= 1.5 and g_road_dist <= 125.0:
			var gctrl: Array[Vector2] = [
				center + (gate_pt - center) * 0.25,
				center.lerp(gate_pt, 0.72),
				gate_pt,
				gate_pt.lerp(g_road_tgt, 0.50) + gate_perp * 0.85,
				g_road_tgt + gate_out * 0.8,
			]
			var gspine: PackedVector2Array = _smooth_footpath_polyline(gctrl, 1.35)
			if gspine.size() >= 3:
				path_spines.append(gspine)
				spine_hws.append(1.65)
				gate_road_connected = true
		else:
			var approach_far: Vector2 = gate_pt + gate_out * 14.0
			var gctrl_spur: Array[Vector2] = [
				center + (gate_pt - center) * 0.20,
				center.lerp(gate_pt, 0.68),
				gate_pt,
				gate_pt + gate_out * 7.5,
				approach_far,
			]
			var gspine_spur: PackedVector2Array = _smooth_footpath_polyline(gctrl_spur, 1.35)
			if gspine_spur.size() >= 3:
				path_spines.append(gspine_spur)
				spine_hws.append(1.55)
				gate_road_connected = true
			var sweep_ctrl: Array[Vector2] = [
				approach_far - gate_perp * 72.0 + gate_out * 6.0,
				approach_far - gate_perp * 32.0 + gate_out * 2.0,
				approach_far,
				approach_far + gate_perp * 32.0 + gate_out * 2.5,
				approach_far + gate_perp * 72.0 + gate_out * 7.0,
			]
			var sweep_spine: PackedVector2Array = _smooth_footpath_polyline(sweep_ctrl, 1.8)
			if sweep_spine.size() >= 3:
				path_spines.append(sweep_spine)
				spine_hws.append(1.85)
	elif is_proc_village:
		var lane_info: Dictionary = _nearest_road_edge_target(center, center)
		var lane_tgt: Vector2 = lane_info.get("target", Vector2.INF) as Vector2
		var lane_dist: float = float(lane_info.get("dist", INF))
		if lane_tgt.is_finite() and lane_dist >= 3.5 and lane_dist <= 95.0:
			var ldir: Vector2 = (lane_tgt - center).normalized()
			var lperp := Vector2(-ldir.y, ldir.x)
			var lctrl: Array[Vector2] = [
				center + ldir * 2.2,
				center.lerp(lane_tgt, 0.33) + lperp * 1.1,
				center.lerp(lane_tgt, 0.67) - lperp * 0.7,
				lane_tgt + ldir * 1.2,
			]
			var lspine: PackedVector2Array = _smooth_footpath_polyline(lctrl, 1.35)
			if lspine.size() >= 3:
				path_spines.append(lspine)
				spine_hws.append(1.65)
		else:
			# Choose the cleaner side (+perp or -perp) along the village axis for a continuous 4.0m dirt lane
			var v_axis: Vector2 = Plan.settlement_axis(center, _sections)
			if v_axis.length_squared() < 1e-4:
				v_axis = Vector2(0.86, 0.51).normalized()
			var v_perp := Vector2(-v_axis.y, v_axis.x)
			var best_side: float = 1.0
			var best_min_c: float = -1.0
			for cand_s: float in [1.0, -1.0]:
				var probe_mid: Vector2 = center + v_perp * (cand_s * 17.5)
				var min_c: float = 999.0
				for cp: Vector2 in cottage_pts:
					min_c = minf(min_c, cp.distance_to(probe_mid))
				if min_c > best_min_c:
					best_min_c = min_c
					best_side = cand_s
			var lane_mid: Vector2 = center + v_perp * (best_side * 18.5)
			var lane_ctrl: Array[Vector2] = [
				lane_mid - v_axis * 145.0 + v_perp * (best_side * 12.0),
				lane_mid - v_axis * 72.0 + v_perp * (best_side * 5.0),
				lane_mid - v_axis * 32.0 + v_perp * (best_side * 1.2),
				lane_mid,
				lane_mid + v_axis * 32.0 + v_perp * (best_side * 2.4),
				lane_mid + v_axis * 72.0 - v_perp * (best_side * 3.5),
				lane_mid + v_axis * 145.0 - v_perp * (best_side * 9.0),
			]
			var lane_spine: PackedVector2Array = _smooth_footpath_polyline(lane_ctrl, 2.0)
			if lane_spine.size() >= 3:
				path_spines.append(lane_spine)
				spine_hws.append(1.95)
			# Connect the central village well green smoothly into the country dirt lane
			var spur_dir: Vector2 = (lane_mid - center).normalized()
			var spur_ctrl: Array[Vector2] = [
				center + spur_dir * 2.4,
				center.lerp(lane_mid, 0.5) + v_axis * 1.4,
				lane_mid + spur_dir * 0.6,
			]
			var spur_spine: PackedVector2Array = _smooth_footpath_polyline(spur_ctrl, 1.35)
			if spur_spine.size() >= 3:
				path_spines.append(spur_spine)
				spine_hws.append(1.15)

	if path_spines.is_empty():
		group["town_door_footpaths"] = 0
		_refresh_town_infra_summary(group)
		return true

	# Pre-sample all terrain heights so pending chunks retry cleanly with zero partial nodes
	var sampled_paths: Array = []
	var sum_fp_y: float = 0.0
	var cnt_fp_y: int = 0
	for p_idx: int in range(path_spines.size()):
		var spine: PackedVector2Array = path_spines[p_idx]
		var base_hw: float = spine_hws[p_idx] if p_idx < spine_hws.size() else 0.80
		var n: int = spine.size()
		var rows_data: Array = []
		var phase: float = float(p_idx) * 1.37
		var accum_s: float = 0.0
		for i: int in range(n):
			var pt: Vector2 = spine[i]
			if i > 0:
				accum_s += spine[i - 1].distance_to(pt)
			var fwd: Vector2
			if i == 0:
				fwd = spine[0].direction_to(spine[1])
			elif i == n - 1:
				fwd = spine[n - 2].direction_to(spine[n - 1])
			else:
				fwd = (spine[i - 1].direction_to(pt) + pt.direction_to(spine[i + 1])).normalized()
			if fwd.length_squared() < 1e-4:
				fwd = Vector2.RIGHT
			var right := Vector2(-fwd.y, fwd.x)
			# Cottage footpaths ~1.6m wide; procedural village country dirt lane ~3.9m wide!
			var hw: float = clampf(base_hw + 0.08 * sin(accum_s * 0.35 + phase), maxf(0.68, base_hw - 0.12), base_hw + 0.14)
			var support := PackedFloat32Array()
			for ratio: float in [-1.0, 0.0, 1.0]:
				var probe: Vector2 = pt + right * (hw * ratio)
				var g: Dictionary = sample_ground.call(probe.x, probe.y)
				if bool(g.get("pending", false)):
					return false
				if not _outside.call(probe) or not Plan.dry_site(g, 31.0, 0.05):
					support.clear()
					break
				var hy_p: float = float(g.height_m)
				support.append(hy_p)
				if ratio == 0.0 and is_finite(hy_p):
					sum_fp_y += hy_p
					cnt_fp_y += 1
			rows_data.append({"pt": pt, "fwd": fwd, "right": right, "hw": hw, "s": accum_s, "support": support})
		sampled_paths.append(rows_data)

	var mean_fp_y: float = (sum_fp_y / float(cnt_fp_y)) if cnt_fp_y > 0 else float(site.get("elevation_m", 0.0))
	var is_frost_fp: bool = _is_above_alpine_snowline(mean_fp_y, biome_id)
	var nat_kit: float = float(_biome_natural_kit_id(biome_id))
	var kit_tread := Vector2(V2_KIT_GRAVEL, V2_KIT_SOIL)
	var kit_rut := Vector2(V2_KIT_RUTTED_EARTH, V2_KIT_SOIL)
	var kit_shoulder := Vector2(V2_KIT_GRAVEL, nat_kit)
	var kit_skirt := Vector2(nat_kit, V2_KIT_SOIL)
	var kit_pebble := Vector2(V2_KIT_SCREE, V2_KIT_ROCK)
	if is_frost_fp:
		# Strictly frost-dusted slate cobble & snow-scree footpaths above snowline (ZERO 0/4/20/21/22!)
		col_tread = Color("99a4b0")
		col_tread_alt = Color("87939f")
		col_shoulder = Color("b9c5d1")
		col_skirt = Color("d0dae3")
		col_pebble = Color("c2ccd6")
		col_pebble_moss = Color("9aa6b2")
		kit_tread = Vector2(V2_KIT_SIDEWALK_FLAG, V2_KIT_COBBLE)
		kit_rut = Vector2(V2_KIT_COBBLE, V2_KIT_SCREE)
		kit_shoulder = Vector2(V2_KIT_SCREE, V2_KIT_ROCK)
		kit_skirt = Vector2(V2_KIT_ROCK, V2_KIT_SCREE)
	var acc := V2SurfaceAcc.new()

	var fp_cuts: Array[float] = [-1.24, -0.82, -0.36, 0.36, 0.82, 1.24]
	var fp_y_offs: Array[float] = [-0.14, 0.055, 0.088, 0.088, 0.055, -0.14]
	# Wider procedural hamlet/town country approach lanes use a 9-column crowned twin-rut dirt road profile!
	var lane_cuts: Array[float] = [-1.26, -0.88, -0.54, -0.34, 0.0, 0.34, 0.54, 0.88, 1.26]
	var lane_y_offs: Array[float] = [-0.22, 0.075, 0.155, 0.110, 0.175, 0.110, 0.155, 0.075, -0.22]
	var ribbon_tris: int = 0
	var paths_built: int = 0

	# Register segmented road-corridor clearances for wider approach lanes so zero bushes/boulders spawn on them
	for p_idx: int in range(path_spines.size()):
		var base_hw_ex: float = spine_hws[p_idx] if p_idx < spine_hws.size() else 0.80
		if base_hw_ex < 1.20:
			continue
		var sp_ex: PackedVector2Array = path_spines[p_idx]
		var s_idx: int = 0
		var k0: int = 0
		while k0 < sp_ex.size() - 1:
			var k1: int = mini(sp_ex.size() - 1, k0 + 5)
			var ea: Vector2 = sp_ex[k0]
			var eb: Vector2 = sp_ex[k1]
			if ea.distance_squared_to(eb) > 0.25:
				var ed: Vector2 = ea.direction_to(eb)
				var ep := Vector2(-ed.y, ed.x) * (base_hw_ex + 0.65)
				var epoly := PackedVector2Array([ea - ep, eb - ep, eb + ep, ea + ep])
				_add_exclusion(Plan.footprint("%s/lane_%d_%d" % [site_id, p_idx, s_idx], "road", epoly), false, false)
				s_idx += 1
			k0 = k1

	for p_idx: int in range(sampled_paths.size()):
		var rows_data: Array = sampled_paths[p_idx] as Array
		var base_hw_p: float = spine_hws[p_idx] if p_idx < spine_hws.size() else 0.80
		var is_country_lane: bool = base_hw_p >= 1.40
		var cuts: Array[float] = []
		var y_offs: Array[float] = []
		if is_country_lane:
			cuts.assign(lane_cuts)
			y_offs.assign(lane_y_offs)
		else:
			cuts.assign(fp_cuts)
			y_offs.assign(fp_y_offs)
		var phase: float = float(p_idx) * 1.37
		var prev_valid: bool = false
		var prev_support := PackedFloat32Array()
		var prev_verts: Array[Vector3] = []
		var prev_cols: Array[Color] = []
		var prev_norms: Array[Vector3] = []
		var path_tris: int = 0
		if is_wetland_boardwalk and not is_country_lane:
			# Raised weathered-timber duckboard boardwalk walkways on soaked pilings for marsh_fen!
			var kit_bw_fp := Vector2(V2_KIT_STAIR_TREAD, V2_KIT_ASHLAR)
			var col_bw_a := Color("7d5e40")
			var col_bw_b := Color("6d5136")
			var col_bw_str := Color("4c3724")
			var col_bw_pil := Color("3a2b1d")
			var prev_pt_bw := Vector2.INF
			var prev_y_bw: float = 0.0
			for i: int in range(rows_data.size()):
				var rd_b: Dictionary = rows_data[i] as Dictionary
				var sup_b: PackedFloat32Array = rd_b["support"] as PackedFloat32Array
				if sup_b.size() != 3:
					prev_pt_bw = Vector2.INF
					continue
				var pt_b: Vector2 = rd_b["pt"] as Vector2
				var rgt_b: Vector2 = rd_b["right"] as Vector2
				var hw_b: float = clampf(float(rd_b["hw"]), 0.78, 1.05)
				var y_b: float = maxf(sup_b[1], maxf(sup_b[0], sup_b[2]))
				if prev_pt_bw.is_finite() and absf(y_b - prev_y_bw) <= 0.70 and prev_pt_bw.distance_squared_to(pt_b) > 0.04:
					var seg_f2: Vector2 = (pt_b - prev_pt_bw).normalized()
					var seg_r3 := Vector3(-seg_f2.y, 0.0, seg_f2.x)
					var seg_f3 := Vector3(seg_f2.x, 0.0, seg_f2.y)
					var deck_y: float = maxf(prev_y_bw, y_b) + 0.24
					var pa3 := Vector3(prev_pt_bw.x, deck_y, prev_pt_bw.y)
					var pb3 := Vector3(pt_b.x, deck_y, pt_b.y)
					var pcol_b: Color = col_bw_a if (i % 2 == 0) else col_bw_b
					_v2_push_box(acc, pa3, pb3, seg_r3, hw_b, deck_y - 0.11, deck_y, col_bw_str, pcol_b, kit_bw_fp, kit_bw_fp)
					for side_s: float in [-1.0, 1.0]:
						var sa3: Vector3 = pa3 + seg_r3 * (side_s * (hw_b - 0.10))
						var sb3: Vector3 = pb3 + seg_r3 * (side_s * (hw_b - 0.10))
						_v2_push_box(acc, sa3, sb3, seg_r3, 0.09, deck_y - 0.22, deck_y + 0.025, col_bw_str, col_bw_b, kit_bw_fp, kit_bw_fp)
						if (i % 2) == 0:
							var pil_y_bot: float = minf(prev_y_bw, y_b) - 0.45
							_v2_push_box(acc, sb3 - seg_f3 * 0.10, sb3 + seg_f3 * 0.10, seg_r3, 0.10, pil_y_bot, deck_y + 0.08, col_bw_pil, col_bw_str, kit_bw_fp, kit_bw_fp)
					ribbon_tris += 24
					path_tris += 24
				prev_pt_bw = pt_b
				prev_y_bw = y_b
			if path_tris > 0:
				paths_built += 1
			continue

		for i: int in range(rows_data.size()):
			var rd: Dictionary = rows_data[i] as Dictionary
			var support: PackedFloat32Array = rd["support"] as PackedFloat32Array
			if support.size() != 3:
				prev_valid = false
				continue
			var pt: Vector2 = rd["pt"] as Vector2
			var fwd: Vector2 = rd["fwd"] as Vector2
			var right: Vector2 = rd["right"] as Vector2
			var hw: float = float(rd["hw"])
			var side: Vector2 = right * hw

			var join: bool = prev_valid
			if join:
				for c: int in range(3):
					if absf(support[c] - prev_support[c]) > 0.65:
						join = false
						break

			var cross_grade: float = (support[2] - support[0]) / maxf(2.0 * hw, 0.5)
			var fwd_grade: float = (support[1] - prev_support[1]) / 1.35 if join else 0.0
			var horiz: Vector2 = right * cross_grade + fwd * fwd_grade
			var nrm := Vector3(-horiz.x, 1.0, -horiz.y).normalized()
			var mottle: float = 0.5 + 0.5 * sin(pt.x * 0.24 + pt.y * 0.21 + phase)
			var tread_c: Color = col_tread.lerp(col_tread_alt, mottle * 0.6)
			var rut_c: Color = tread_c.darkened(0.20)

			var cur_verts: Array[Vector3] = []
			var cur_cols: Array[Color] = []
			var cur_norms: Array[Vector3] = []
			var last_c: int = cuts.size() - 1
			for col_i: int in range(cuts.size()):
				var r: float = cuts[col_i]
				var xz: Vector2 = pt + side * r
				var base_y: float = lerpf(support[1], support[0] if r < 0.0 else support[2], clampf(absf(r), 0.0, 1.0))
				var vtx := Vector3(xz.x, base_y + y_offs[col_i], xz.y)
				var vc: Color
				if col_i == 0 or col_i == last_c:
					vc = col_skirt.darkened(0.04 * mottle)
				elif col_i == 1 or col_i == last_c - 1:
					vc = col_shoulder.lerp(col_skirt, 0.20 * mottle)
				elif is_country_lane and (col_i == 3 or col_i == 5):
					vc = rut_c
				elif is_country_lane and col_i == 4:
					vc = tread_c.lightened(0.06)
				else:
					vc = tread_c
				cur_verts.append(vtx)
				cur_cols.append(vc)
				cur_norms.append(nrm)

			if join:
				var denom_u: float = float(maxi(1, last_c))
				for col_i: int in range(last_c):
					var q_kit: Vector2
					var q_blend: float
					if col_i == 0 or col_i == last_c - 1:
						q_kit = kit_skirt
						q_blend = 0.45
					elif col_i == 1 or col_i == last_c - 2:
						q_kit = kit_shoulder
						q_blend = 0.30
					elif is_country_lane and (col_i == 2 or col_i == 3 or col_i == 4 or col_i == 5):
						q_kit = kit_rut if (col_i == 2 or col_i == 5) else kit_tread
						q_blend = 0.26
					else:
						q_kit = kit_tread
						q_blend = 0.18
					_v2_push_quad_verts(
						acc,
						prev_verts[col_i], prev_verts[col_i + 1], cur_verts[col_i + 1], cur_verts[col_i],
						prev_norms[col_i], prev_norms[col_i + 1], cur_norms[col_i + 1], cur_norms[col_i],
						prev_cols[col_i], prev_cols[col_i + 1], cur_cols[col_i + 1], cur_cols[col_i],
						Vector2(float(col_i) / denom_u, 0.0), Vector2(float(col_i + 1) / denom_u, 0.0),
						Vector2(float(col_i + 1) / denom_u, 1.0), Vector2(float(col_i) / denom_u, 1.0),
						q_kit, Vector4(0.0, 0.15, 0.85, 0.0), Vector4(0.0, 0.0, 0.0, 0.65), q_blend
					)
					ribbon_tris += 2
					path_tris += 2

				# Occasional flat stepping stone / shoulder pebble along cottage path
				var ph: int = _hash_i32(int(floorf(pt.x * 2.0)), int(floorf(pt.y * 2.0)), _seed_value ^ (p_idx * 131 + i * 37))
				if (ph % 2) == 0:
					var p_sgn: float = 1.0 if ((ph & 1) == 0) else -1.0
					var pxz: Vector2 = pt + side * (p_sgn * 0.84)
					var py: float = lerpf(support[1], support[0] if p_sgn < 0.0 else support[2], 0.84) + 0.045
					var pcol: Color = col_pebble if ((ph >> 2) & 1) == 0 else col_pebble_moss
					_v2_push_pebble(acc, Vector3(pxz.x, py, pxz.y), Vector3(right.x, 0.0, right.y),
						Vector3(fwd.x, 0.0, fwd.y), 0.14, 0.055, 0.12, pcol.lightened(0.05), pcol.darkened(0.14), kit_pebble)
				if (ph % 5) == 0:
					var sxz: Vector2 = pt + right * (float((ph >> 5) % 30) * 0.01 - 0.15)
					_v2_push_pebble(acc, Vector3(sxz.x, support[1] + 0.085, sxz.y), Vector3(right.x, 0.0, right.y),
						Vector3(fwd.x, 0.0, fwd.y), 0.25, 0.042, 0.20, col_pebble.lightened(0.04), col_pebble.darkened(0.15), kit_pebble)

			prev_valid = true
			prev_support = support
			prev_verts = cur_verts
			prev_cols = cur_cols
			prev_norms = cur_norms

		if path_tris > 0:
			paths_built += 1

	if ribbon_tris == 0:
		group["town_door_footpaths"] = 0
		_refresh_town_infra_summary(group)
		return true

	var fp_mesh: ArrayMesh = _v2_commit_mesh(acc, GroundMaterial.shared())
	if fp_mesh == null or fp_mesh.get_surface_count() == 0:
		group["town_door_footpaths"] = 0
		_refresh_town_infra_summary(group)
		return true

	var mi := MeshInstance3D.new()
	mi.name = "TownDoorFootpaths"
	mi.mesh = fp_mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.layers |= GroundContacts.RECEIVER_LAYER
	mi.set_meta("mesh_source", "town_door_footpath")
	mi.set_meta("regional_role", "town_door_footpath")
	mi.set_meta("entry_id", "town_door_footpaths_%s" % site_id)
	mi.set_meta("town_id", site_id)
	mi.set_meta("footpath_count", paths_built)
	mi.set_meta("footpath_triangles", ribbon_tris)
	mi.set_meta("frost_paved", is_frost_fp)
	mi.set_meta("is_timber_boardwalk", is_wetland_boardwalk)
	mi.set_meta("hydrated_from", "procedural_infra")
	mi.set_meta("fallback_resolved", false)
	mi.set_meta("material_layout_version", 2)
	mi.set_meta("has_v2_surface_channels", true)
	if gate_road_connected:
		mi.set_meta("gate_road_connected", true)
		mi.set_meta("gate_opening_world_xz", gate_opening_v)
		group["gate_road_connected"] = true
		group["gate_opening_world_xz"] = gate_opening_v
		group.root.set_meta("gate_road_connected", true)
		group.root.set_meta("gate_opening_world_xz", gate_opening_v)
	group.root.add_child(mi)
	job.node = mi
	group["town_door_footpaths"] = paths_built
	_refresh_town_infra_summary(group)
	_visibility(mi)
	return true


## Builds a single-draw-call terrain-conforming perimeter enclosure (hedgerow,
## split-rail fence, low dry-stone wall, or fortified parapet) around a live
## `SeedLayoutTemplateLibrary` settlement's `enclosure_world_xz` polygon, leaving
## a clean `gate_width_m` opening at `gate_opening_world_xz` framed by two grounded
## gate cheek piers anchored directly into the continuous perimeter boundary!
func _build_layout_enclosure_job(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var lp: Dictionary = job.get("layout_plan", {}) as Dictionary
	var poly_v: Variant = lp.get("enclosure_world_xz", [])
	var poly: Array = poly_v as Array if (poly_v is Array) else []
	var gate_pt_v: Variant = lp.get("gate_opening_world_xz", null)
	var has_gate: bool = gate_pt_v is Vector2 and (gate_pt_v as Vector2).is_finite()
	var gate_pt: Vector2 = gate_pt_v as Vector2 if has_gate else Vector2.INF
	var gate_half_w: float = maxf(float(lp.get("gate_width_m", 4.8)) * 0.5, 2.2)
	var enc_kind: String = str(lp.get("enclosure_kind", "split_rail_fence")).to_lower()
	var biome_id: String = str(job.get("biome", "wildflower_meadow"))
	var variant_id: String = str(lp.get("template_id", ""))
	var scale_tier: String = str(lp.get("scale_tier", "village"))
	var culture_s: String = str(lp.get("faction_culture", "frontier_rural"))

	group["layout_variant_id"] = variant_id
	group["layout_archetype"] = str(lp.get("layout_archetype", ""))
	group["scale_tier"] = scale_tier
	group["faction_culture"] = culture_s
	group["enclosure_world_xz"] = poly
	group["gate_opening_world_xz"] = gate_pt_v
	group.root.set_meta("layout_variant_id", variant_id)
	group.root.set_meta("layout_archetype", str(lp.get("layout_archetype", "")))
	group.root.set_meta("scale_tier", scale_tier)
	group.root.set_meta("faction_culture", culture_s)
	group.root.set_meta("enclosure_kind", enc_kind)
	if has_gate:
		group.root.set_meta("gate_opening_world_xz", gate_pt)

	if poly.size() < 3:
		group["enclosure_anchored"] = false
		return true

	var style_mode: String = "dry_stone_wall" if (enc_kind.contains("stone") or enc_kind.contains("ashlar") or enc_kind.contains("basalt") or enc_kind.contains("parapet") or enc_kind.contains("curtain") or enc_kind.contains("granite") or scale_tier in ["market_town", "fortified_town"]) else (
		"hedgerow" if (enc_kind.contains("hedge") or enc_kind.contains("sylvan") or enc_kind.contains("living") or enc_kind.contains("orchard")) else "split_rail_fence"
	)

	var stone_pal: Dictionary = _plinth_stone_palette(biome_id)
	var col_plinth: Color = stone_pal["foot"] as Color
	var col_stone: Color = stone_pal["wall"] as Color
	var col_stone_alt: Color = col_stone.darkened(0.09)
	var col_trim: Color = stone_pal["cap"] as Color
	var col_timber: Color = Color("6f5236")
	var kit_ashlar := Vector2(V2_KIT_ASHLAR, V2_KIT_CURB_STONE)
	var kit_plinth := Vector2(V2_KIT_ROCK, V2_KIT_CURB_STONE)
	var kit_trim := Vector2(V2_KIT_CURB_STONE, V2_KIT_ASHLAR)
	var kit_timber := Vector2(V2_KIT_STAIR_TREAD, V2_KIT_ASHLAR)

	# Collect contiguous perimeter runs outside the gate opening & road carriageways
	var runs: Array = []
	var gate_cheeks: Array[Dictionary] = []
	var n_verts: int = poly.size()
	for ei: int in range(n_verts):
		var a: Vector2 = poly[ei] as Vector2
		var b: Vector2 = poly[(ei + 1) % n_verts] as Vector2
		var seg_l: float = a.distance_to(b)
		if seg_l < 1.0:
			continue
		var steps: int = maxi(2, ceili(seg_l / 2.6))
		var cur_run: Array[Vector3] = []
		var edge_dir: Vector2 = (b - a).normalized()
		for si: int in range(steps + 1):
			var pt: Vector2 = a.lerp(b, float(si) / float(steps))
			var in_gate: bool = has_gate and pt.distance_to(gate_pt) < gate_half_w
			var blocked: bool = in_gate or not _outside.call(pt) or _near_road(pt, 1.8)
			if blocked:
				if cur_run.size() >= 2:
					runs.append(cur_run)
					if in_gate:
						gate_cheeks.append({"pos": cur_run[cur_run.size() - 1], "dir": edge_dir})
				cur_run = []
				continue
			var g: Dictionary = sample_ground.call(pt.x, pt.y)
			if bool(g.get("pending", false)):
				return false
			if not Plan.dry_site(g, 32.0, 0.04):
				if cur_run.size() >= 2:
					runs.append(cur_run)
				cur_run = []
				continue
			var was_empty: bool = cur_run.is_empty()
			var p3 := Vector3(pt.x, float(g.height_m), pt.y)
			if was_empty and has_gate and pt.distance_to(gate_pt) <= gate_half_w + 3.2:
				gate_cheeks.append({"pos": p3, "dir": edge_dir})
			cur_run.append(p3)
		if cur_run.size() >= 2:
			runs.append(cur_run)

	var acc := V2SurfaceAcc.new()
	var built_segs: int = 0
	for run_idx: int in range(runs.size()):
		var pts: Array[Vector3] = runs[run_idx] as Array[Vector3]
		for i: int in range(pts.size() - 1):
			var p0: Vector3 = pts[i]
			var p1: Vector3 = pts[i + 1]
			var d := Vector3(p1.x - p0.x, 0.0, p1.z - p0.z)
			if d.length_squared() < 0.04:
				continue
			var fwd: Vector3 = d.normalized()
			var right := Vector3(-fwd.z, 0.0, fwd.x)
			var y_min: float = minf(p0.y, p1.y)
			var y_mid: float = (p0.y + p1.y) * 0.5
			var embed_bot: float = y_min - 0.45
			if style_mode == "dry_stone_wall":
				var wh: float = 1.25 if scale_tier == "fortified_town" else 0.96
				_v2_push_box(acc, p0, p1, right, 0.30, embed_bot, y_mid + 0.34, col_plinth, col_stone_alt, kit_plinth, kit_ashlar)
				_v2_push_box(acc, p0, p1, right, 0.24, y_mid + 0.34, y_mid + wh, col_stone if (i % 2 == 0) else col_stone_alt, col_stone, kit_ashlar, kit_ashlar)
				_v2_push_box(acc, p0, p1, right, 0.29, y_mid + wh, y_mid + wh + 0.12, col_trim.darkened(0.05), col_trim, kit_trim, kit_trim)
			elif style_mode == "hedgerow":
				_v2_push_organic_hedgerow_segment(acc, p0, p1, right, fwd, embed_bot, y_mid, col_stone, col_timber, _seed_value ^ (run_idx * 419 + i * 43), 1.0)
			else:
				_v2_push_box(acc, p0, p1, right, 0.20, embed_bot, y_mid + 0.18, col_plinth, col_stone_alt, kit_plinth, kit_ashlar)
				_v2_push_box(acc, p0 - fwd * 0.08, p0 + fwd * 0.08, right, 0.10, embed_bot, p0.y + 1.12, col_timber, col_timber.lightened(0.08), kit_timber, kit_timber)
				_v2_push_box(acc, p0, p1, right, 0.06, y_mid + 0.38, y_mid + 0.50, col_timber.darkened(0.05), col_timber.lightened(0.06), kit_timber, kit_timber)
				_v2_push_box(acc, p0, p1, right, 0.06, y_mid + 0.82, y_mid + 0.94, col_timber.darkened(0.05), col_timber.lightened(0.06), kit_timber, kit_timber)
			built_segs += 1
		# Grounded terminal bollards on BOTH endpoints of every enclosure run (never open floating rails!)
		if pts.size() >= 2:
			for ep_idx: int in [0, pts.size() - 1]:
				var ep: Vector3 = pts[ep_idx]
				var near_cheek: bool = false
				for gc_c: Dictionary in gate_cheeks:
					var gcp: Vector3 = gc_c["pos"] as Vector3
					if Vector2(ep.x - gcp.x, ep.z - gcp.z).length() < 1.1:
						near_cheek = true
						break
				if near_cheek:
					continue
				var nbr: Vector3 = pts[1] if ep_idx == 0 else pts[pts.size() - 2]
				var ed := Vector3(ep.x - nbr.x, 0.0, ep.z - nbr.z)
				if ed.length_squared() > 0.01:
					var ef: Vector3 = ed.normalized()
					var er := Vector3(-ef.z, 0.0, ef.x)
					_v2_push_grounded_terminal_bollard(acc, ep, ef, er, style_mode == "dry_stone_wall", col_stone, col_trim, col_timber, 1.18)

	# Grounded gate cheek piers anchoring the gate opening directly into the perimeter enclosure
	for gc: Dictionary in gate_cheeks:
		var gp3: Vector3 = gc["pos"] as Vector3
		var gd2: Vector2 = (gc["dir"] as Vector2).normalized()
		var gf3 := Vector3(gd2.x, 0.0, gd2.y)
		var gn3 := Vector3(-gd2.y, 0.0, gd2.x)
		var pier_h: float = 2.15 if style_mode == "dry_stone_wall" else 1.85
		var p_col: Color = col_stone if style_mode == "dry_stone_wall" else col_timber
		var p_kit: Vector2 = kit_ashlar if style_mode == "dry_stone_wall" else kit_timber
		_v2_push_box(acc, gp3 - gf3 * 0.38, gp3 + gf3 * 0.38, gn3, 0.38, gp3.y - 0.52, gp3.y + 0.42, col_plinth, col_stone_alt, kit_plinth, kit_ashlar)
		_v2_push_box(acc, gp3 - gf3 * 0.30, gp3 + gf3 * 0.30, gn3, 0.30, gp3.y + 0.42, gp3.y + pier_h, p_col, col_trim, p_kit, kit_trim)
		_v2_push_box(acc, gp3 - gf3 * 0.36, gp3 + gf3 * 0.36, gn3, 0.36, gp3.y + pier_h, gp3.y + pier_h + 0.16, col_trim, col_trim.lightened(0.08), kit_trim, kit_trim)

	var enc_mesh: ArrayMesh = _v2_commit_mesh(acc, GroundMaterial.shared())
	if enc_mesh == null or enc_mesh.get_surface_count() == 0:
		group["enclosure_anchored"] = false
		return true

	var mi := MeshInstance3D.new()
	mi.name = "LayoutPerimeterEnclosure"
	mi.mesh = enc_mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	mi.layers |= GroundContacts.RECEIVER_LAYER
	mi.set_meta("mesh_source", "layout_perimeter_enclosure")
	mi.set_meta("regional_role", "town_cottage_yard")
	mi.set_meta("layout_variant_id", variant_id)
	mi.set_meta("enclosure_kind", enc_kind)
	mi.set_meta("enclosure_style", style_mode)
	mi.set_meta("enclosure_segments", built_segs)
	mi.set_meta("wing_anchored", true)
	mi.set_meta("enclosure_anchored", true)
	mi.set_meta("hydrated_from", "procedural_infra")
	mi.set_meta("material_layout_version", 2)
	mi.set_meta("has_v2_surface_channels", true)
	group.root.add_child(mi)
	job.node = mi
	group["enclosure_anchored"] = true
	group.root.set_meta("enclosure_anchored", true)
	group.root.set_meta("wing_anchored", true)
	_visibility(mi)
	return true


static func _eval_lair_tapered_floor_y(
	fy_raw: float,
	ry: float,
	dist_m: float,
	ring_r: float,
	clearing_r: float
) -> float:
	var eff_ring_r: float = ring_r if ring_r > 1.0 else maxf(clearing_r - 2.5, 8.0)
	var r7: float = eff_ring_r * 0.90
	if dist_m <= r7:
		return fy_raw
	var r8: float = eff_ring_r
	var y_r8: float = maxf(lerpf(fy_raw, ry + 0.12, 0.55), ry + 0.12)
	if dist_m <= r8:
		var t78: float = clampf((dist_m - r7) / maxf(r8 - r7, 0.5), 0.0, 1.0)
		return lerpf(fy_raw, y_r8, t78)
	var r9: float = eff_ring_r + 1.0
	var y_r9: float = maxf(lerpf(fy_raw, ry + 0.06, 0.85), ry + 0.06)
	if dist_m <= r9:
		var t89: float = clampf((dist_m - r8) / maxf(r9 - r8, 0.5), 0.0, 1.0)
		return lerpf(y_r8, y_r9, t89)
	var r10: float = maxf(clearing_r * 1.08, eff_ring_r + 3.0)
	var t_sk: float = clampf((dist_m - r9) / maxf(r10 - r9, 0.5), 0.0, 1.0)
	return maxf(lerpf(y_r9, ry - 0.35, t_sk), ry)


static func _sample_lair_grid_heights_raw(fg: Dictionary, wx: float, wz: float) -> Vector2:
	var ox: float = float(fg.get("origin_x", 0.0))
	var oz: float = float(fg.get("origin_z", 0.0))
	var step: float = float(fg.get("step", 1.25))
	var nx: int = int(fg.get("nx", 0))
	var nz: int = int(fg.get("nz", 0))
	var heights: PackedFloat32Array = fg.get("heights", PackedFloat32Array()) as PackedFloat32Array
	var raw_h: PackedFloat32Array = fg.get("raw_heights", PackedFloat32Array()) as PackedFloat32Array
	if nx < 2 or nz < 2 or heights.size() != nx * nz or step <= 1e-4:
		return Vector2(NAN, NAN)
	var fx: float = (wx - ox) / step
	var fz: float = (wz - oz) / step
	var ix0: int = clampi(int(floor(fx)), 0, nx - 2)
	var iz0: int = clampi(int(floor(fz)), 0, nz - 2)
	var tx: float = clampf(fx - float(ix0), 0.0, 1.0)
	var tz: float = clampf(fz - float(iz0), 0.0, 1.0)
	var h00: float = heights[iz0 * nx + ix0]
	var h10: float = heights[iz0 * nx + ix0 + 1]
	var h01: float = heights[(iz0 + 1) * nx + ix0]
	var h11: float = heights[(iz0 + 1) * nx + ix0 + 1]
	if not (is_finite(h00) and is_finite(h10) and is_finite(h01) and is_finite(h11)):
		return Vector2(NAN, NAN)
	var fy_val: float = lerpf(lerpf(h00, h10, tx), lerpf(h01, h11, tx), tz)
	var ry_val: float = fy_val - 0.18
	if raw_h.size() == nx * nz:
		var r00: float = raw_h[iz0 * nx + ix0]
		var r10: float = raw_h[iz0 * nx + ix0 + 1]
		var r01: float = raw_h[(iz0 + 1) * nx + ix0]
		var r11: float = raw_h[(iz0 + 1) * nx + ix0 + 1]
		if is_finite(r00) and is_finite(r10) and is_finite(r01) and is_finite(r11):
			ry_val = lerpf(lerpf(r00, r10, tx), lerpf(r01, r11, tx), tz)
	return Vector2(fy_val, ry_val)


static func _sample_lair_floor_y(group: Dictionary, wx: float, wz: float) -> float:
	var fg_v: Variant = group.get("lair_floor_grid", null)
	if not (fg_v is Dictionary):
		return NAN
	var fg: Dictionary = fg_v as Dictionary
	if fg.is_empty():
		return NAN
	var center: Vector2 = fg.get("center", Vector2.ZERO) as Vector2
	var clearing_r: float = float(fg.get("clearing_r", 0.0))
	var dist_m: float = Vector2(wx, wz).distance_to(center)
	if dist_m > clearing_r * 1.03:
		return NAN
	var pair: Vector2 = _sample_lair_grid_heights_raw(fg, wx, wz)
	if not is_finite(pair.x):
		return NAN
	var ring_r: float = float(fg.get("ring_r", maxf(clearing_r - 2.5, 8.0)))
	var out_y: float = _eval_lair_tapered_floor_y(pair.x, pair.y, dist_m, ring_r, clearing_r)
	# Marsh water pools: keep dry-land creatures/props at or above water surface rather than sunken under pool beds.
	var pools_v: Variant = group.get("lair_marsh_water_pools", null)
	if pools_v is Array and not (pools_v as Array).is_empty():
		var pt2 := Vector2(wx, wz)
		for p_v: Variant in (pools_v as Array):
			if not (p_v is Dictionary):
				continue
			var pd: Dictionary = p_v as Dictionary
			var p_ctr: Vector2 = pd.get("center", Vector2.INF) as Vector2
			if not p_ctr.is_finite():
				continue
			var prx: float = maxf(float(pd.get("rx", 2.0)), 0.5)
			var prz: float = maxf(float(pd.get("rz", 2.0)), 0.5)
			var pang: float = float(pd.get("angle", 0.0))
			var loc: Vector2 = (pt2 - p_ctr).rotated(-pang)
			if (loc.x / prx) * (loc.x / prx) + (loc.y / prz) * (loc.y / prz) <= 1.25:
				var wy: float = float(pd.get("water_y", NAN))
				if is_finite(wy):
					out_y = maxf(out_y, wy)
	return out_y


static func _sample_lair_grid_raw_y(fg: Dictionary, wx: float, wz: float) -> float:
	var ox: float = float(fg.get("origin_x", 0.0))
	var oz: float = float(fg.get("origin_z", 0.0))
	var step: float = float(fg.get("step", 1.25))
	var nx: int = int(fg.get("nx", 0))
	var nz: int = int(fg.get("nz", 0))
	var raw_h: PackedFloat32Array = fg.get("raw_heights", PackedFloat32Array()) as PackedFloat32Array
	if nx < 2 or nz < 2 or raw_h.size() != nx * nz or step <= 1e-4:
		return NAN
	var fx: float = (wx - ox) / step
	var fz: float = (wz - oz) / step
	var ix0: int = clampi(int(floor(fx)), 0, nx - 2)
	var iz0: int = clampi(int(floor(fz)), 0, nz - 2)
	var tx: float = clampf(fx - float(ix0), 0.0, 1.0)
	var tz: float = clampf(fz - float(iz0), 0.0, 1.0)
	var h00: float = raw_h[iz0 * nx + ix0]
	var h10: float = raw_h[iz0 * nx + ix0 + 1]
	var h01: float = raw_h[(iz0 + 1) * nx + ix0]
	var h11: float = raw_h[(iz0 + 1) * nx + ix0 + 1]
	if not (is_finite(h00) and is_finite(h10) and is_finite(h01) and is_finite(h11)):
		return NAN
	return lerpf(lerpf(h00, h10, tx), lerpf(h01, h11, tx), tz)


static func _clear_lair_earthworks_scratch(job: Dictionary) -> void:
	for k: String in [
		"_ew_center_y", "_ew_raw_h", "_ew_valid", "_ew_cursor",
		"_ew_perim_pts", "_ew_perim_raw_y", "_ew_perim_ok", "_ew_perim_cursor",
		"_ew_outer_y", "_ew_outer_cursor",
	]:
		job.erase(k)


static func _v2_push_foliage_tuft(
	acc: V2SurfaceAcc,
	base_pos: Vector3,
	blade_count: int,
	spread_r: float,
	blade_w: float,
	blade_h: float,
	col_base: Color,
	col_tip: Color,
	kit_pair: Vector2,
	c0_meta: Vector4,
	seed_h: int
) -> void:
	var sem := Vector4(0.85, 0.0, 0.15, 0.0)
	for bi: int in range(blade_count):
		var bh: int = seed_h ^ (bi * 977 + 131)
		var ang: float = float(bi) * (TAU / float(maxi(blade_count, 1))) + float((bh >> 2) & 63) * 0.025
		var rad: float = spread_r * lerpf(0.15, 1.0, float((bh >> 8) & 63) / 63.0)
		var tilt_ang: float = ang + lerpf(-0.45, 0.45, float((bh >> 14) & 31) / 31.0)
		var lean_m: float = blade_h * lerpf(0.14, 0.36, float((bh >> 19) & 31) / 31.0)
		var bh_i: float = blade_h * lerpf(0.76, 1.24, float((bh >> 5) & 31) / 31.0)
		var bw_i: float = blade_w * lerpf(0.80, 1.20, float((bh >> 11) & 15) / 15.0)
		var b_ctr: Vector3 = base_pos + Vector3(cos(ang) * rad, -0.02, sin(ang) * rad)
		var side := Vector3(-sin(tilt_ang), 0.0, cos(tilt_ang)) * (bw_i * 0.5)
		var tip: Vector3 = b_ctr + Vector3(cos(tilt_ang) * lean_m, bh_i, sin(tilt_ang) * lean_m)
		var p_l: Vector3 = b_ctr - side
		var p_r: Vector3 = b_ctr + side
		var n_a: Vector3 = ((p_r - p_l).cross(tip - p_l)).normalized()
		if n_a.length_squared() < 1e-6:
			n_a = Vector3.UP
		var n_up_a: Vector3 = n_a.lerp(Vector3.UP, 0.55).normalized()
		var n_up_b: Vector3 = (-n_a).lerp(Vector3.UP, 0.55).normalized()
		_v2_push_tri_verts(
			acc, p_l, p_r, tip,
			n_up_a, n_up_a, Vector3.UP,
			col_base, col_base, col_tip,
			Vector2(0.0, 1.0), Vector2(1.0, 1.0), Vector2(0.5, 0.0),
			kit_pair, sem, c0_meta, 0.18
		)
		_v2_push_tri_verts(
			acc, p_r, p_l, tip,
			n_up_b, n_up_b, Vector3.UP,
			col_base, col_base, col_tip,
			Vector2(1.0, 1.0), Vector2(0.0, 1.0), Vector2(0.5, 0.0),
			kit_pair, sem, c0_meta, 0.18
		)


static func _v2_push_octagonal_plinth(
	acc: V2SurfaceAcc,
	center_xz: Vector2,
	r_top: float,
	r_bot: float,
	y_top: float,
	y_bot: float,
	yaw: float,
	col_top: Color,
	col_skirt: Color,
	kit_top: Vector2,
	kit_skirt: Vector2,
	c0_meta: Vector4
) -> void:
	const SIDES: int = 8
	var top_pts: Array[Vector3] = []
	var bot_pts: Array[Vector3] = []
	for si: int in range(SIDES):
		var ang: float = yaw + float(si) * (TAU / float(SIDES)) + 0.392699
		var ca: float = cos(ang)
		var sa: float = sin(ang)
		top_pts.append(Vector3(center_xz.x + ca * r_top, y_top, center_xz.y + sa * r_top))
		bot_pts.append(Vector3(center_xz.x + ca * r_bot, y_bot, center_xz.y + sa * r_bot))
	var ctr_v := Vector3(center_xz.x, y_top + 0.01, center_xz.y)
	var sem_top := Vector4(0.0, 0.25, 0.75, 0.0)
	var sem_side := Vector4(0.0, 0.55, 0.45, 0.0)
	for si: int in range(SIDES):
		var sj: int = (si + 1) % SIDES
		var t0: Vector3 = top_pts[si]
		var t1: Vector3 = top_pts[sj]
		var b0: Vector3 = bot_pts[si]
		var b1: Vector3 = bot_pts[sj]
		_v2_push_tri_verts(
			acc, ctr_v, t0, t1,
			Vector3.UP, Vector3.UP, Vector3.UP,
			col_top, col_top, col_top,
			Vector2(0.5, 0.5), Vector2(0.0, 0.0), Vector2(1.0, 0.0),
			kit_top, sem_top, c0_meta, 0.22
		)
		var out_n: Vector3 = ((t1 - t0).cross(b0 - t0)).normalized()
		if out_n.y < 0.15:
			out_n = (Vector3((t0.x + t1.x) * 0.5 - center_xz.x, 0.45, (t0.z + t1.z) * 0.5 - center_xz.y)).normalized()
		_v2_push_quad_verts(
			acc, t0, b0, b1, t1,
			out_n, out_n, out_n, out_n,
			col_top.lerp(col_skirt, 0.35), col_skirt, col_skirt, col_top.lerp(col_skirt, 0.35),
			Vector2(0.0, 0.0), Vector2(0.0, 1.0), Vector2(1.0, 1.0), Vector2(1.0, 0.0),
			kit_skirt, sem_side, c0_meta, 0.30
		)


static func _marsh_pool_lobed_nr(pt: Vector2, pool: Dictionary) -> float:
	var m_ctr: Vector2 = pool["center"] as Vector2
	var prx: float = maxf(float(pool["rx"]), 0.5)
	var prz: float = maxf(float(pool["rz"]), 0.5)
	var p_ang: float = float(pool["angle"])
	var cand_i: int = int(pool.get("cand_i", 0))
	var loc: Vector2 = (pt - m_ctr).rotated(-p_ang)
	var va_pt: float = atan2(loc.y / prz, loc.x / prx)
	var lobe_pt: float = 1.0 + 0.14 * sin(va_pt * 3.0 + float(cand_i)) + 0.07 * cos(va_pt * 5.0 - float(cand_i) * 0.6)
	var rx_eff: float = maxf(prx * lobe_pt, 0.5)
	var rz_eff: float = maxf(prz * lobe_pt, 0.5)
	return sqrt((loc.x / rx_eff) * (loc.x / rx_eff) + (loc.y / rz_eff) * (loc.y / rz_eff))


## Grounded multi-tiered irregular weathered boulder (7-sided faceted dome, wide base > height,
## embedded -0.28m so it never floats on slopes or reads as a thin vertical tombstone slab).
static func _v2_push_irregular_boulder(
	acc: V2SurfaceAcc,
	center_pos: Vector3,
	rx: float,
	ry: float,
	rz: float,
	yaw: float,
	col_top: Color,
	col_side: Color,
	kit_pair: Vector2,
	c0_meta: Vector4,
	seed_h: int
) -> void:
	const SIDES: int = 7
	var safe_ry: float = clampf(ry, 0.14, 0.92)
	var safe_rx: float = maxf(rx, safe_ry * 1.12)
	var safe_rz: float = maxf(rz, safe_ry * 1.05)
	var ca_y: float = cos(yaw)
	var sa_y: float = sin(yaw)
	var base_pts: Array[Vector3] = []
	var shld_pts: Array[Vector3] = []
	var crwn_pts: Array[Vector3] = []
	var crown_ox: float = lerpf(-0.14, 0.14, float((seed_h >> 2) & 31) / 31.0) * safe_rx
	var crown_oz: float = lerpf(-0.14, 0.14, float((seed_h >> 7) & 31) / 31.0) * safe_rz
	var base_y: float = center_pos.y - 0.28
	var shld_y_base: float = center_pos.y + safe_ry * 0.54
	var crwn_y_base: float = center_pos.y + safe_ry * 0.90
	for si: int in range(SIDES):
		var vh: int = seed_h ^ (si * 733 + 19)
		var ang: float = float(si) * (TAU / float(SIDES)) + lerpf(-0.14, 0.14, float(vh & 31) / 31.0)
		var j_base: float = lerpf(0.86, 1.14, float((vh >> 5) & 31) / 31.0)
		var j_shld: float = lerpf(0.74, 0.96, float((vh >> 10) & 31) / 31.0)
		var j_crwn: float = lerpf(0.36, 0.52, float((vh >> 15) & 31) / 31.0)
		var y_j_sh: float = lerpf(-0.08, 0.10, float((vh >> 20) & 15) / 15.0) * safe_ry
		var y_j_cr: float = lerpf(-0.07, 0.06, float((vh >> 24) & 15) / 15.0) * safe_ry
		var lx_b: float = cos(ang) * safe_rx * j_base
		var lz_b: float = sin(ang) * safe_rz * j_base
		var wx_b: float = lx_b * ca_y - lz_b * sa_y
		var wz_b: float = lx_b * sa_y + lz_b * ca_y
		base_pts.append(Vector3(center_pos.x + wx_b, base_y, center_pos.z + wz_b))

		var lx_s: float = cos(ang + 0.08) * safe_rx * j_shld + crown_ox * 0.45
		var lz_s: float = sin(ang + 0.08) * safe_rz * j_shld + crown_oz * 0.45
		var wx_s: float = lx_s * ca_y - lz_s * sa_y
		var wz_s: float = lx_s * sa_y + lz_s * ca_y
		shld_pts.append(Vector3(center_pos.x + wx_s, shld_y_base + y_j_sh, center_pos.z + wz_s))

		var lx_c: float = cos(ang - 0.06) * safe_rx * j_crwn + crown_ox
		var lz_c: float = sin(ang - 0.06) * safe_rz * j_crwn + crown_oz
		var wx_c: float = lx_c * ca_y - lz_c * sa_y
		var wz_c: float = lx_c * sa_y + lz_c * ca_y
		crwn_pts.append(Vector3(center_pos.x + wx_c, crwn_y_base + y_j_cr, center_pos.z + wz_c))

	var apex := Vector3(
		center_pos.x + (crown_ox * ca_y - crown_oz * sa_y),
		center_pos.y + safe_ry,
		center_pos.z + (crown_ox * sa_y + crown_oz * ca_y)
	)
	var sem_side := Vector4(0.0, 0.72, 0.28, 0.0)
	var sem_top := Vector4(0.0, 0.55, 0.45, 0.0)
	var side_c0 := Vector4(c0_meta.x, c0_meta.y, 0.65, c0_meta.w)
	var col_base: Color = col_side.darkened(0.22)
	var col_mid: Color = col_side.lerp(col_top, 0.42)
	for si: int in range(SIDES):
		var sj: int = (si + 1) % SIDES
		var b0: Vector3 = base_pts[si]
		var b1: Vector3 = base_pts[sj]
		var s0: Vector3 = shld_pts[si]
		var s1: Vector3 = shld_pts[sj]
		var c0: Vector3 = crwn_pts[si]
		var c1: Vector3 = crwn_pts[sj]
		var shade_f: float = 0.03 * float(si % 3)
		var out_low: Vector3 = (Vector3((b0.x + b1.x) * 0.5 - center_pos.x, safe_ry * 0.32, (b0.z + b1.z) * 0.5 - center_pos.z)).normalized()
		var out_hi: Vector3 = (Vector3((s0.x + s1.x) * 0.5 - center_pos.x, safe_ry * 0.95, (s0.z + s1.z) * 0.5 - center_pos.z)).normalized()
		var n_top: Vector3 = (Vector3((c0.x + c1.x) * 0.5 - center_pos.x, safe_ry * 2.4, (c0.z + c1.z) * 0.5 - center_pos.z)).normalized()
		_v2_push_quad_verts(
			acc, b0, s0, s1, b1,
			out_low, out_hi, out_hi, out_low,
			col_base.darkened(shade_f), col_mid.darkened(shade_f), col_mid.darkened(shade_f), col_base.darkened(shade_f),
			Vector2(0.0, 1.0), Vector2(0.0, 0.45), Vector2(1.0, 0.45), Vector2(1.0, 1.0),
			kit_pair, sem_side, side_c0, 0.28
		)
		_v2_push_quad_verts(
			acc, s0, c0, c1, s1,
			out_hi, n_top, n_top, out_hi,
			col_mid.darkened(shade_f), col_top.darkened(shade_f * 0.5), col_top.darkened(shade_f * 0.5), col_mid.darkened(shade_f),
			Vector2(0.0, 0.45), Vector2(0.15, 0.10), Vector2(0.85, 0.10), Vector2(1.0, 0.45),
			kit_pair, sem_top, c0_meta, 0.26
		)
		_v2_push_tri_verts(
			acc, apex, c0, c1,
			Vector3.UP, n_top, n_top,
			col_top, col_top.darkened(shade_f * 0.4), col_top.darkened(shade_f * 0.4),
			Vector2(0.5, 0.5), Vector2(0.15, 0.10), Vector2(0.85, 0.10),
			kit_pair, sem_top, c0_meta, 0.24
		)


## Low angled gnarled timber/root log or splintered dark wood stake (5-sided tapered prism,
## buried -0.34m at the root end so tilted wilderness stakes/logs never float or look like flat boxes).
static func _v2_push_angled_timber_log(
	acc: V2SurfaceAcc,
	base_pos: Vector3,
	axis_dir: Vector3,
	length_m: float,
	base_r: float,
	tip_r: float,
	col_bark: Color,
	col_tip: Color,
	kit_timber: Vector2,
	c0_meta: Vector4
) -> void:
	const SIDES: int = 5
	var ax: Vector3 = axis_dir.normalized() if axis_dir.length_squared() > 1e-6 else Vector3.UP
	var ref_u: Vector3 = Vector3.RIGHT if absf(ax.dot(Vector3.RIGHT)) < 0.85 else Vector3.FORWARD
	var u_vec: Vector3 = ax.cross(ref_u).normalized()
	var v_vec: Vector3 = ax.cross(u_vec).normalized()
	var p_bot: Vector3 = base_pos - ax * 0.34
	var p_top: Vector3 = base_pos + ax * length_m
	var sem_bark := Vector4(0.0, 0.45, 0.55, 0.0)
	var bot_ring: Array[Vector3] = []
	var top_ring: Array[Vector3] = []
	var out_nrms: Array[Vector3] = []
	for si: int in range(SIDES):
		var ang: float = float(si) * (TAU / float(SIDES))
		var radial: Vector3 = u_vec * cos(ang) + v_vec * sin(ang)
		bot_ring.append(p_bot + radial * base_r)
		top_ring.append(p_top + radial * tip_r)
		out_nrms.append((radial + ax * 0.18).normalized())
	var col_root: Color = col_bark.darkened(0.24)
	for si: int in range(SIDES):
		var sj: int = (si + 1) % SIDES
		var shade_f: float = 0.04 * float(si % 3)
		_v2_push_quad_verts(
			acc, bot_ring[si], top_ring[si], top_ring[sj], bot_ring[sj],
			out_nrms[si], out_nrms[si], out_nrms[sj], out_nrms[sj],
			col_root.darkened(shade_f), col_bark.darkened(shade_f), col_bark.darkened(shade_f), col_root.darkened(shade_f),
			Vector2(0.0, 1.0), Vector2(0.0, 0.0), Vector2(1.0, 0.0), Vector2(1.0, 1.0),
			kit_timber, sem_bark, c0_meta, 0.22
		)
		_v2_push_tri_verts(
			acc, p_top + ax * (tip_r * 0.9), top_ring[si], top_ring[sj],
			ax, out_nrms[si], out_nrms[sj],
			col_tip, col_bark, col_bark,
			Vector2(0.5, 0.5), Vector2(0.0, 0.0), Vector2(1.0, 0.0),
			kit_timber, sem_bark, c0_meta, 0.20
		)


static func _v2_push_ash_scorch_disc(
	acc: V2SurfaceAcc,
	center_pos: Vector3,
	radius_m: float,
	col_core: Color,
	col_edge: Color,
	kit_char: Vector2,
	c0_meta: Vector4,
	seed_ph: float
) -> void:
	const SEGS: int = 12
	var sem := Vector4(0.0, 0.20, 0.80, 0.0)
	var ctr_v := Vector3(center_pos.x, center_pos.y + 0.025, center_pos.z)
	var rim: Array[Vector3] = []
	for si: int in range(SEGS):
		var ang: float = float(si) * (TAU / float(SEGS))
		var r_i: float = radius_m * (1.0 + 0.12 * sin(ang * 3.0 + seed_ph) + 0.07 * cos(ang * 5.0 - seed_ph))
		rim.append(Vector3(center_pos.x + cos(ang) * r_i, center_pos.y + 0.004, center_pos.z + sin(ang) * r_i))
	for si: int in range(SEGS):
		var sj: int = (si + 1) % SEGS
		_v2_push_tri_verts(
			acc, ctr_v, rim[si], rim[sj],
			Vector3.UP, Vector3.UP, Vector3.UP,
			col_core, col_edge, col_edge,
			Vector2(0.5, 0.5), Vector2(0.0, 0.0), Vector2(1.0, 0.0),
			kit_char, sem, c0_meta, 0.35
		)


## Builds a single-draw-call cohesive monster lair graded packed-earth camp clearing
## terrace (upward-enveloped strictly above all 0.5m-1.0m terrain voxel stair corners
## with a feathered outer embankment berm skirt plunging -0.72m into the hillside,
## rustic earthen bedding collars under sloped interior structures, charred hearth apron,
## and a continuous curved/polygonal hostile perimeter framing the entrance gap).
## Time-sliced across pump ticks when `budget_deadline_usec > 0` so streaming never hitches.
func _build_lair_camp_earthworks_job(job: Dictionary, group: Dictionary, sample_ground: Callable, budget_deadline_usec: int = 0) -> bool:
	if is_instance_valid(job.get("node", null)):
		group["lair_earthworks_attempted"] = true
		return true
	var lplan: Dictionary = job.get("lair_plan", {}) as Dictionary
	var center: Vector2 = lplan.get("center", job.get("point", Vector2.ZERO)) as Vector2
	var biome_id: String = str(job.get("biome", "wildflower_meadow"))
	var lfac: String = str(lplan.get("lair_faction_id", ""))
	var ring_r: float = clampf(float(lplan.get("enclosure_radius_m", 18.0)), 14.0, 23.0)
	var clearing_r: float = clampf(float(lplan.get("camp_clearing_radius_m", ring_r + 2.5)), 16.0, 26.0)
	var perim_style: String = str(lplan.get("perimeter_style", "spiked_palisade"))
	var yaw_rad: float = float(lplan.get("yaw_rad", job.get("yaw", 0.0)))
	var ent_dir_v: Variant = lplan.get("entrance_dir_xz", Vector2(sin(yaw_rad), cos(yaw_rad)))
	var ent_dir: Vector2 = (ent_dir_v as Vector2).normalized() if (ent_dir_v is Vector2 and (ent_dir_v as Vector2).length_squared() >= 1e-4) else Vector2(0.0, 1.0)
	group["lair_clearing_radius_m"] = clearing_r
	var lair_gid: String = str(job.get("group", group.root.name))
	if not lair_gid.is_empty():
		_active_lair_groups[lair_gid] = {"center": center, "clearing_radius_m": clearing_r}

	var center_y: float = float(job.get("_ew_center_y", NAN))
	if not is_finite(center_y):
		var center_g: Dictionary = sample_ground.call(center.x, center.y)
		if bool(center_g.get("pending", false)):
			return false
		center_y = float(center_g.get("height_m", NAN))
		if not is_finite(center_y):
			group["lair_earthworks_attempted"] = true
			_clear_lair_earthworks_scratch(job)
			return true
		job["_ew_center_y"] = center_y

	# 1. Sample a 2.0m Cartesian terrain heightfield across the clearing + berm skirt,
	#    time-sliced across frames when budget_deadline_usec > 0 (zero hitch & zero pending restart).
	const GRID_STEP_M: float = 2.0
	const MAX_SAMPLES_PER_INTERACTIVE_TICK: int = 72
	var outer_r: float = clearing_r * 1.18
	var half_cells: int = ceili(outer_r * 1.14 / GRID_STEP_M) + 2
	var nx: int = half_cells * 2 + 1
	var nz: int = nx
	var total_cells: int = nx * nz
	var origin_x: float = center.x - float(half_cells) * GRID_STEP_M
	var origin_z: float = center.y - float(half_cells) * GRID_STEP_M
	var sample_limit_r: float = outer_r * 1.14 + GRID_STEP_M * 0.75

	var raw_h: PackedFloat32Array
	var valid_cell: PackedByteArray
	var cursor: int = int(job.get("_ew_cursor", 0))
	if job.has("_ew_raw_h") and (job["_ew_raw_h"] as PackedFloat32Array).size() == total_cells \
			and job.has("_ew_valid") and (job["_ew_valid"] as PackedByteArray).size() == total_cells:
		raw_h = job["_ew_raw_h"] as PackedFloat32Array
		valid_cell = job["_ew_valid"] as PackedByteArray
	else:
		raw_h = PackedFloat32Array()
		raw_h.resize(total_cells)
		valid_cell = PackedByteArray()
		valid_cell.resize(total_cells)
		cursor = 0
		job["_ew_raw_h"] = raw_h
		job["_ew_valid"] = valid_cell
		job["_ew_cursor"] = 0

	var samples_this_tick: int = 0
	while cursor < total_cells:
		var iz: int = cursor / nx
		var ix: int = cursor - iz * nx
		var wx: float = origin_x + float(ix) * GRID_STEP_M
		var wz: float = origin_z + float(iz) * GRID_STEP_M
		if Vector2(wx - center.x, wz - center.y).length() > sample_limit_r:
			raw_h[cursor] = center_y
			valid_cell[cursor] = 0
			cursor += 1
			continue
		if budget_deadline_usec > 0 and samples_this_tick > 0:
			if samples_this_tick >= MAX_SAMPLES_PER_INTERACTIVE_TICK \
					or ((samples_this_tick & 7) == 0 and Time.get_ticks_usec() >= budget_deadline_usec):
				job["_ew_raw_h"] = raw_h
				job["_ew_valid"] = valid_cell
				job["_ew_cursor"] = cursor
				return false
		var g: Dictionary = sample_ground.call(wx, wz)
		if bool(g.get("pending", false)):
			job["_ew_raw_h"] = raw_h
			job["_ew_valid"] = valid_cell
			job["_ew_cursor"] = cursor
			return false
		samples_this_tick += 1
		var hy: float = float(g.get("height_m", NAN))
		# Honor Plan.dry_site() strictly: steep >18 deg slopes and low-water cells stay invalid
		# and are extrapolated smoothly from valid dry neighbors.
		if is_finite(hy) and Plan.dry_site(g, 18.0, 0.80):
			raw_h[cursor] = hy
			valid_cell[cursor] = 1
		else:
			raw_h[cursor] = center_y
			valid_cell[cursor] = 0
		cursor += 1
	job["_ew_raw_h"] = raw_h
	job["_ew_valid"] = valid_cell
	job["_ew_cursor"] = total_cells

	# Extrapolate invalid border/cliff/submerged cells from nearest valid dry neighbors
	var raw_work: PackedFloat32Array = raw_h.duplicate()
	var valid_work: PackedByteArray = valid_cell.duplicate()
	for _fill_pass: int in range(4):
		var next_valid: PackedByteArray = valid_work.duplicate()
		var changed_any: bool = false
		for iz: int in range(nz):
			for ix: int in range(nx):
				var idx: int = iz * nx + ix
				if valid_work[idx] == 1:
					continue
				var sum_v: float = 0.0
				var cnt_v: int = 0
				for dz: int in [-1, 0, 1]:
					var nz_i: int = iz + dz
					if nz_i < 0 or nz_i >= nz:
						continue
					for dx: int in [-1, 0, 1]:
						var nx_i: int = ix + dx
						if nx_i < 0 or nx_i >= nx:
							continue
						var nidx: int = nz_i * nx + nx_i
						if valid_work[nidx] == 1:
							sum_v += raw_work[nidx]
							cnt_v += 1
				if cnt_v > 0:
					raw_work[idx] = sum_v / float(cnt_v)
					next_valid[idx] = 1
					changed_any = true
		valid_work = next_valid
		if not changed_any:
			break

	# 2. Recover continuous unquantized slope via 2-pass Gaussian smoothing, then compute
	#    slope-plane residual overhang envelope strictly bounded within [raw + 0.24, raw + 0.56]
	#    so ZERO 0.5m-1.0m terrain voxel stair corners poke through AND props never sink!
	var smooth_h: PackedFloat32Array = raw_work.duplicate()
	for _spass: int in range(2):
		var tmp_s := PackedFloat32Array()
		tmp_s.resize(total_cells)
		for iz: int in range(nz):
			for ix: int in range(nx):
				var idx: int = iz * nx + ix
				var ix_l: int = maxi(ix - 1, 0)
				var ix_r: int = mini(ix + 1, nx - 1)
				var iz_d: int = maxi(iz - 1, 0)
				var iz_u: int = mini(iz + 1, nz - 1)
				var acc_s: float = smooth_h[idx] * 4.0 \
					+ (smooth_h[iz * nx + ix_l] + smooth_h[iz * nx + ix_r] + smooth_h[iz_d * nx + ix] + smooth_h[iz_u * nx + ix]) * 2.0 \
					+ (smooth_h[iz_d * nx + ix_l] + smooth_h[iz_d * nx + ix_r] + smooth_h[iz_u * nx + ix_l] + smooth_h[iz_u * nx + ix_r])
				tmp_s[idx] = acc_s / 16.0
		smooth_h = tmp_s

	var floor_min := PackedFloat32Array()
	floor_min.resize(total_cells)
	var floor_h := PackedFloat32Array()
	floor_h.resize(total_cells)
	for iz: int in range(nz):
		for ix: int in range(nx):
			var idx: int = iz * nx + ix
			var ix_l: int = maxi(ix - 1, 0)
			var ix_r: int = mini(ix + 1, nx - 1)
			var iz_d: int = maxi(iz - 1, 0)
			var iz_u: int = mini(iz + 1, nz - 1)
			var gx: float = (smooth_h[iz * nx + ix_r] - smooth_h[iz * nx + ix_l]) / (2.0 * GRID_STEP_M)
			var gz: float = (smooth_h[iz_u * nx + ix] - smooth_h[iz_d * nx + ix]) / (2.0 * GRID_STEP_M)
			# Measure true positive residual relative to the local slope plane (canceling slope ramp bias)
			var max_pos_res: float = 0.0
			for dz: int in [-1, 0, 1]:
				var nz_i: int = clampi(iz + dz, 0, nz - 1)
				for dx: int in [-1, 0, 1]:
					var nx_i: int = clampi(ix + dx, 0, nx - 1)
					var plane_nb: float = smooth_h[idx] + gx * (float(dx) * GRID_STEP_M) + gz * (float(dz) * GRID_STEP_M)
					max_pos_res = maxf(max_pos_res, raw_work[nz_i * nx + nx_i] - plane_nb)
			max_pos_res = clampf(max_pos_res, 0.0, 0.40)
			# Physics-grounded V5 voxel-corner overhang clearance strictly within [raw + 0.16, raw + 0.48]
			# so ZERO 0.5m/1.0m stepped terrain voxel corners poke through on slopes up to 15 deg!
			var overhang_clear: float = clampf(0.50 * (absf(gx) + absf(gz)) + 0.18 + max_pos_res * 0.50, 0.18, 0.44)
			var target_env: float = maxf(raw_work[idx] + 0.16, smooth_h[idx] + overhang_clear)
			var min_env: float = clampf(target_env, raw_work[idx] + 0.16, raw_work[idx] + 0.46)
			floor_min[idx] = min_env
			floor_h[idx] = min_env

	# 3-pass upward-clamped Laplacian smoothing: smooth graded camp floor strictly
	# inside [floor_min, raw + 0.48] so clearing unconditionally clears V5 voxel corners!
	for _fpass: int in range(3):
		var tmp_f := PackedFloat32Array()
		tmp_f.resize(total_cells)
		for iz: int in range(nz):
			for ix: int in range(nx):
				var idx: int = iz * nx + ix
				var ix_l: int = maxi(ix - 1, 0)
				var ix_r: int = mini(ix + 1, nx - 1)
				var iz_d: int = maxi(iz - 1, 0)
				var iz_u: int = mini(iz + 1, nz - 1)
				var avg_f: float = (
					floor_h[idx] * 4.0
					+ (floor_h[iz * nx + ix_l] + floor_h[iz * nx + ix_r] + floor_h[iz_d * nx + ix] + floor_h[iz_u * nx + ix]) * 2.0
					+ (floor_h[iz_d * nx + ix_l] + floor_h[iz_d * nx + ix_r] + floor_h[iz_u * nx + ix_l] + floor_h[iz_u * nx + ix_r])
				) / 16.0
				var max_cap: float = maxf(floor_min[idx], raw_work[idx] + 0.48)
				tmp_f[idx] = clampf(maxf(floor_min[idx], avg_f), floor_min[idx], max_cap)
		floor_h = tmp_f

	var floor_grid: Dictionary = {
		"center": center,
		"clearing_r": clearing_r,
		"ring_r": ring_r,
		"origin_x": origin_x,
		"origin_z": origin_z,
		"step": GRID_STEP_M,
		"nx": nx,
		"nz": nz,
		"heights": floor_h,
		"raw_heights": raw_work,
	}
	group["lair_floor_grid"] = floor_grid

	# Locate central hearth/bonfire world XZ + detect formal catalog hearth + collect obstacles
	var hearth_xz: Vector2 = center
	var hearth_found: bool = false
	var has_catalog_hearth: bool = false
	var perim_slot_pts: Array[Vector2] = []
	var bedding_lots: Array[Dictionary] = []
	var clear_obstacles: Array[Dictionary] = []
	for slot_v: Variant in (lplan.get("lots", []) as Array):
		if not (slot_v is Dictionary):
			continue
		var sd: Dictionary = slot_v as Dictionary
		var srole: String = str(sd.get("slot_role", sd.get("role", "")))
		var stream_role: String = str(sd.get("role", ""))
		var aid_s: String = str(sd.get("entry", sd.get("asset_id", "")))
		var aid_low: String = aid_s.to_lower()
		var sp_v: Variant = sd.get("point", null)
		if not (sp_v is Vector2):
			continue
		var sp: Vector2 = sp_v as Vector2
		var is_hearth_asset: bool = (
			stream_role == "lair_hearth"
			or aid_low.contains("campfire")
			or aid_low.contains("hearth")
			or aid_low.contains("brazier")
			or aid_low.contains("firepit")
		)
		if is_hearth_asset and not hearth_found:
			hearth_xz = sp
			hearth_found = true
			has_catalog_hearth = true
		var arect_all: Rect2 = _asset_rect(aid_s)
		var sc_all: float = maxf(0.1, float(sd.get("scale", 1.0)))
		var max_span_all: float = maxf(arect_all.size.x, arect_all.size.y) * sc_all
		if max_span_all >= 0.85 or srole in ["central_den", "patrol_post", "loot_chest", "clue_socket", "lair_hearth"] or is_hearth_asset:
			var obs_r: float = maxf(max_span_all * 0.50 + 0.55, 1.35)
			clear_obstacles.append({"pos": sp, "r": obs_r})
		if srole in ["perimeter_fortification", "lair_palisade"]:
			perim_slot_pts.append(sp)
		elif srole in ["central_den", "patrol_post", "clue_socket"]:
			if arect_all.has_area() and maxf(arect_all.size.x, arect_all.size.y) >= 2.2:
				bedding_lots.append({
					"point": sp,
					"yaw": float(sd.get("yaw", yaw_rad)),
					"scale": sc_all,
					"rect": arect_all,
				})
	if not has_catalog_hearth:
		for slot_v2: Variant in (lplan.get("lots", []) as Array):
			if not (slot_v2 is Dictionary):
				continue
			var sd2: Dictionary = slot_v2 as Dictionary
			var aid2: String = str(sd2.get("entry", sd2.get("asset_id", ""))).to_lower()
			var sp2_v: Variant = sd2.get("point", null)
			if sp2_v is Vector2 and (sp2_v as Vector2).distance_to(hearth_xz) <= 3.5:
				if aid2.contains("campfire") or aid2.contains("hearth") or aid2.contains("brazier") or aid2.contains("firepit"):
					has_catalog_hearth = true
					break
	for pa_v: Variant in (lplan.get("patrol_anchors_world", []) as Array):
		if pa_v is Dictionary and (pa_v as Dictionary).get("world_pos", null) is Vector3:
			var p3: Vector3 = (pa_v as Dictionary)["world_pos"] as Vector3
			clear_obstacles.append({"pos": Vector2(p3.x, p3.z), "r": 2.2})
	group["lair_hearth_xz"] = hearth_xz

	# Pre-sample 28 polygonal perimeter ring vertices grounded cleanly onto the graded camp floor rim
	# (resumable cursor so a pending perimeter sample never discards the sampled floor grid)
	const PERIM_SEGS: int = 28
	var ent_ang: float = ent_dir.angle()
	var gap_half_ang: float = atan2(3.2, maxf(ring_r, 8.0))
	var perim_pts: Array[Vector3]
	var perim_raw_y: PackedFloat32Array
	var perim_ok: PackedByteArray
	var perim_cursor: int = int(job.get("_ew_perim_cursor", 0))
	if job.has("_ew_perim_pts") and (job["_ew_perim_pts"] as Array).size() == PERIM_SEGS \
			and job.has("_ew_perim_raw_y") and (job["_ew_perim_raw_y"] as PackedFloat32Array).size() == PERIM_SEGS \
			and job.has("_ew_perim_ok") and (job["_ew_perim_ok"] as PackedByteArray).size() == PERIM_SEGS:
		perim_pts = job["_ew_perim_pts"] as Array[Vector3]
		perim_raw_y = job["_ew_perim_raw_y"] as PackedFloat32Array
		perim_ok = job["_ew_perim_ok"] as PackedByteArray
	else:
		perim_pts = []
		perim_pts.resize(PERIM_SEGS)
		perim_raw_y = PackedFloat32Array()
		perim_raw_y.resize(PERIM_SEGS)
		perim_ok = PackedByteArray()
		perim_ok.resize(PERIM_SEGS)
		perim_cursor = 0
		job["_ew_perim_pts"] = perim_pts
		job["_ew_perim_raw_y"] = perim_raw_y
		job["_ew_perim_ok"] = perim_ok
		job["_ew_perim_cursor"] = 0

	while perim_cursor < PERIM_SEGS:
		if budget_deadline_usec > 0 and samples_this_tick > 0 \
				and (samples_this_tick >= MAX_SAMPLES_PER_INTERACTIVE_TICK or Time.get_ticks_usec() >= budget_deadline_usec):
			job["_ew_perim_pts"] = perim_pts
			job["_ew_perim_raw_y"] = perim_raw_y
			job["_ew_perim_ok"] = perim_ok
			job["_ew_perim_cursor"] = perim_cursor
			return false
		var ang: float = ent_ang + float(perim_cursor) * TAU / float(PERIM_SEGS)
		var px: float = center.x + cos(ang) * ring_r
		var pz: float = center.y + sin(ang) * ring_r
		var pt := Vector2(px, pz)
		var g: Dictionary = sample_ground.call(px, pz)
		if bool(g.get("pending", false)):
			job["_ew_perim_pts"] = perim_pts
			job["_ew_perim_raw_y"] = perim_raw_y
			job["_ew_perim_ok"] = perim_ok
			job["_ew_perim_cursor"] = perim_cursor
			return false
		samples_this_tick += 1
		var hy: float = float(g.get("height_m", NAN))
		var fy: float = _sample_lair_floor_y(group, px, pz)
		var base_y: float = fy if is_finite(fy) else (hy if is_finite(hy) else center_y)
		var valid: bool = is_finite(hy) and _outside.call(pt) and Plan.dry_site(g, 28.0, 0.50) and not _near_road(pt, 2.4)
		perim_pts[perim_cursor] = Vector3(px, base_y, pz)
		perim_raw_y[perim_cursor] = hy if is_finite(hy) else center_y
		perim_ok[perim_cursor] = 1 if valid else 0
		perim_cursor += 1
	job["_ew_perim_pts"] = perim_pts
	job["_ew_perim_raw_y"] = perim_raw_y
	job["_ew_perim_ok"] = perim_ok
	job["_ew_perim_cursor"] = PERIM_SEGS

	# Register clearing exclusion dodecagon AT MOST ONCE per lair group in BOTH _exclusion_cells
	# AND _terrain_exclusions so re-probes never duplicate entries and Habitat/Ecotone stay outside!
	var clear_ex_id: String = "%s/lair_clearing_pad" % group.root.name
	if not _lair_clearing_exclusions_registered.has(clear_ex_id):
		var clear_poly := PackedVector2Array()
		var clear_ex_r: float = clearing_r * 1.12
		for ci_ex: int in range(12):
			var cang: float = float(ci_ex) * TAU / 12.0
			clear_poly.append(center + Vector2(cos(cang) * clear_ex_r, sin(cang) * clear_ex_r))
		var clear_rec: Dictionary = Plan.footprint(clear_ex_id, "lair_clearing", clear_poly)
		_lair_clearing_exclusions_registered[clear_ex_id] = true
		_add_exclusion(clear_rec, false, true)
		_publish_exclusions()

	var acc := V2SurfaceAcc.new()
	var nat_kit: float = float(_biome_natural_kit_id(biome_id))
	var l_biome_low: String = biome_id.to_lower()
	var is_volc_lair: bool = (
		l_biome_low in ["basalt_gorge", "volcanic_ash", "cinder_charred_thicket"]
		or l_biome_low.contains("basalt")
		or l_biome_low.contains("volcan")
	)
	var is_canyon_lair: bool = (
		l_biome_low in ["terracotta_canyon", "red_mesa", "amber_canyon_badlands", "desert_oasis"]
		or l_biome_low.contains("canyon")
		or l_biome_low.contains("mesa")
	)
	var is_alpine_lair: bool = (l_biome_low == "alpine_snowpeak" or _is_above_alpine_snowline(center_y, biome_id))
	var is_marsh_lair: bool = (l_biome_low == "marsh_fen" or l_biome_low.contains("marsh") or l_biome_low.contains("fen"))
	# Strictly avoid kits 20/21/22 (rutted_earth_track / gravel_shoulder / trail_compacted_duff)
	# which trigger road-aligned green-verge rural-track stripes in GPU & CPU shaders!
	# Adapt clearing ground palette & kits cleanly to each biome (dark ash/basalt gravel on volcanic lairs!).
	var kit_char := Vector2(V2_KIT_SCREE, V2_KIT_ROCK) if is_volc_lair else Vector2(V2_KIT_MULCH_SOIL, V2_KIT_ROCK)
	var kit_dirt := Vector2(V2_KIT_SCREE, V2_KIT_ROCK) if (is_volc_lair or is_alpine_lair) else Vector2(V2_KIT_SOIL, V2_KIT_SCREE)
	var kit_rim := Vector2(V2_KIT_SCREE, nat_kit) if (is_volc_lair or is_alpine_lair) else Vector2(V2_KIT_SOIL, nat_kit)
	var kit_skirt := Vector2(nat_kit, V2_KIT_SCREE if (is_volc_lair or is_alpine_lair) else V2_KIT_SOIL)
	if is_marsh_lair:
		# Dark organic marsh kits ONLY (zero V2_KIT_SCREE / V2_KIT_ROCK cracked grey stone slabs on Mistfen marsh lairs!)
		kit_char = Vector2(V2_KIT_MULCH_SOIL, V2_KIT_SOIL)
		kit_dirt = Vector2(V2_KIT_SOIL, V2_KIT_MOSS)
		kit_rim = Vector2(V2_KIT_MOSS, V2_KIT_SOIL)
		kit_skirt = Vector2(V2_KIT_MOSS, V2_KIT_SOIL)
	var kit_timber := Vector2(V2_KIT_MULCH_SOIL, V2_KIT_SOIL)
	var kit_rock := Vector2(V2_KIT_ROCK, V2_KIT_ASHLAR)
	var kit_bone := Vector2(V2_KIT_CURB_STONE, V2_KIT_ASHLAR)
	var col_soot := Color(0.18, 0.15, 0.13, 1.0)
	var col_dirt := Color(0.50, 0.40, 0.29, 1.0)
	var col_dirt_dark := Color(0.36, 0.28, 0.19, 1.0)
	var col_rim := Color(0.43, 0.37, 0.25, 1.0)
	var col_skirt := Color(0.30, 0.37, 0.21, 1.0)
	var lair_lith_code: float = 0.0
	if is_volc_lair:
		lair_lith_code = 1.0 / 7.0
		col_soot = Color(0.26, 0.25, 0.26, 1.0)
		col_dirt = Color(0.46, 0.44, 0.43, 1.0)
		col_dirt_dark = Color(0.32, 0.31, 0.33, 1.0)
		col_rim = Color(0.40, 0.39, 0.40, 1.0)
		col_skirt = Color(0.36, 0.35, 0.37, 1.0)
	elif is_canyon_lair:
		lair_lith_code = 4.0 / 7.0
		col_soot = Color(0.24, 0.16, 0.12, 1.0)
		col_dirt = Color(0.64, 0.43, 0.28, 1.0)
		col_dirt_dark = Color(0.50, 0.31, 0.20, 1.0)
		col_rim = Color(0.59, 0.39, 0.25, 1.0)
		col_skirt = Color(0.66, 0.44, 0.28, 1.0)
	elif is_alpine_lair:
		lair_lith_code = 2.0 / 7.0
		col_soot = Color(0.26, 0.27, 0.30, 1.0)
		col_dirt = Color(0.58, 0.62, 0.68, 1.0)
		col_dirt_dark = Color(0.44, 0.48, 0.54, 1.0)
		col_rim = Color(0.76, 0.81, 0.88, 1.0)
		col_skirt = Color(0.86, 0.90, 0.95, 1.0)
	elif is_marsh_lair:
		lair_lith_code = 5.0 / 7.0
		col_soot = Color(0.12, 0.11, 0.09, 1.0)
		col_dirt = Color(0.23, 0.20, 0.14, 1.0)
		col_dirt_dark = Color(0.16, 0.14, 0.10, 1.0)
		col_rim = Color(0.22, 0.23, 0.15, 1.0)
		col_skirt = Color(0.24, 0.28, 0.15, 1.0)
	var pad_c0 := Vector4(lair_lith_code, 0.85 if is_marsh_lair else 0.0, 0.0, 0.72)
	var pad_sem := Vector4(0.0, 0.35, 0.65, 0.0) if is_volc_lair else Vector4(0.0, 0.15, 0.85, 0.0)
	var col_wood := Color(0.32, 0.23, 0.16, 1.0)
	var col_tip := Color(0.56, 0.46, 0.34, 1.0)
	var col_bone := Color(0.76, 0.72, 0.62, 1.0)
	var stone_pal: Dictionary = _plinth_stone_palette(biome_id)
	var col_stone: Color = stone_pal["wall"] as Color
	var col_plinth: Color = stone_pal["foot"] as Color
	var col_trim: Color = stone_pal["cap"] as Color

	# 3. Terrain-conforming multi-ring radial pad (center -> camp interior -> palisade inner
	#    -> palisade outer verge -> buried outer skirt). Outer rings sample exact live terrain
	#    height y_t via sample_ground so zero flat disc overhangs stepped 1m basalt ledges.
	const DISC_SEGS: int = 48
	const INNER_RINGS: int = 6
	var pad_seed_ph: float = float(posmod(_hash_i32(int(round(center.x)), int(round(center.y)), _seed_value ^ 0x3b71), 628)) * 0.01
	var ring_radii: Array[float] = [0.0]
	var core_edge_r: float = ring_r * 0.78
	for ri: int in range(1, INNER_RINGS + 1):
		ring_radii.append(core_edge_r * float(ri) / float(INNER_RINGS))
	ring_radii.append(ring_r * 0.90) # Ring 7: inner taper toward palisade wall
	ring_radii.append(ring_r)        # Ring 8: palisade inner line
	ring_radii.append(ring_r + 1.0)  # Ring 9: palisade outer verge (y_t + 0.04)
	ring_radii.append(maxf(clearing_r * 1.08, ring_r + 3.0)) # Ring 10: buried outer skirt (y_t - 0.35)

	var total_rings: int = ring_radii.size()
	var outer_ring_start: int = INNER_RINGS + 2
	var outer_ring_count: int = total_rings - outer_ring_start
	var outer_total_samples: int = outer_ring_count * DISC_SEGS
	var outer_y: PackedFloat32Array
	var outer_cursor: int = int(job.get("_ew_outer_cursor", 0))
	if job.has("_ew_outer_y") and (job["_ew_outer_y"] as PackedFloat32Array).size() == outer_total_samples:
		outer_y = job["_ew_outer_y"] as PackedFloat32Array
	else:
		outer_y = PackedFloat32Array()
		outer_y.resize(outer_total_samples)
		outer_cursor = 0
		job["_ew_outer_y"] = outer_y
		job["_ew_outer_cursor"] = 0

	var ring_xz_fn := func(r_i: int, si: int) -> Vector2:
		var rr_base: float = ring_radii[r_i]
		var mod_w: float = smoothstep(0.35, 0.95, clampf(rr_base / maxf(clearing_r, 1.0), 0.0, 1.0))
		var ang: float = float(si) * TAU / float(DISC_SEGS)
		var rad_mod: float = 1.0 + mod_w * (0.025 * sin(2.0 * ang + pad_seed_ph) + 0.015 * cos(3.0 * ang - pad_seed_ph))
		var rr: float = rr_base * rad_mod
		return Vector2(center.x + cos(ang) * rr, center.y + sin(ang) * rr)

	while outer_cursor < outer_total_samples:
		if budget_deadline_usec > 0 and samples_this_tick > 0 \
				and (samples_this_tick >= MAX_SAMPLES_PER_INTERACTIVE_TICK or Time.get_ticks_usec() >= budget_deadline_usec):
			job["_ew_outer_y"] = outer_y
			job["_ew_outer_cursor"] = outer_cursor
			return false
		var or_idx: int = outer_cursor / DISC_SEGS
		var os_idx: int = outer_cursor - or_idx * DISC_SEGS
		var r_i_s: int = outer_ring_start + or_idx
		var wp_s: Vector2 = ring_xz_fn.call(r_i_s, os_idx)
		var g_s: Dictionary = sample_ground.call(wp_s.x, wp_s.y)
		if bool(g_s.get("pending", false)):
			job["_ew_outer_y"] = outer_y
			job["_ew_outer_cursor"] = outer_cursor
			return false
		samples_this_tick += 1
		var hy_s: float = float(g_s.get("height_m", NAN))
		if not is_finite(hy_s):
			var fb_s: float = _sample_lair_grid_raw_y(floor_grid, wp_s.x, wp_s.y)
			hy_s = fb_s if is_finite(fb_s) else center_y
		outer_y[outer_cursor] = hy_s
		outer_cursor += 1
	job["_ew_outer_y"] = outer_y
	job["_ew_outer_cursor"] = outer_total_samples

	var eval_clearing_y := func(wx: float, wz: float, r_idx: int, exact_yt: float = NAN) -> float:
		var pair: Vector2 = _sample_lair_grid_heights_raw(floor_grid, wx, wz)
		var ry: float = exact_yt if is_finite(exact_yt) else pair.y
		if not is_finite(ry):
			ry = center_y
		var fy: float = pair.x if is_finite(pair.x) else (ry + 0.18)
		if r_idx <= INNER_RINGS + 1:
			# Rings 0..7 (up to 0.90 * ring_r) keep full V5 voxel-corner clearance floor
			return fy
		elif r_idx == INNER_RINGS + 2:
			return maxf(lerpf(fy, ry + 0.12, 0.55), ry + 0.12)
		elif r_idx == INNER_RINGS + 3:
			return maxf(lerpf(fy, ry + 0.06, 0.85), ry + 0.06)
		else:
			return ry - 0.35

	var pt_clear_of_structures := func(pt2: Vector2, pad_r: float) -> bool:
		if pt2.distance_to(hearth_xz) < 3.2 + pad_r:
			return false
		var rel_c: Vector2 = pt2 - center
		if rel_c.length_squared() > 1.0:
			var along_ent: float = rel_c.dot(ent_dir)
			var perp_ent: float = absf(rel_c.cross(ent_dir))
			if along_ent > 1.0 and perp_ent < 2.8 + pad_r:
				return false
		for obs: Dictionary in clear_obstacles:
			if pt2.distance_to(obs["pos"] as Vector2) < float(obs["r"]) + pad_r:
				return false
		return true

	# Pre-select marsh inset water pools BEFORE radial clearing pad emission so clearing vertices
	# carve genuine depressed basins (zero solid floor disc 4cm below the water sheet!).
	var marsh_pool_specs: Array[Dictionary] = []
	if is_marsh_lair:
		const MARSH_POOL_TARGET: int = 3
		const MARSH_CAND_ANGLES: int = 16
		const POOL_VERTS: int = 12
		var radial_fracs: Array[float] = [0.56, 0.72, 0.84]
		for rf_idx: int in range(radial_fracs.size()):
			if marsh_pool_specs.size() >= MARSH_POOL_TARGET:
				break
			var rf: float = radial_fracs[rf_idx]
			for cand_i: int in range(MARSH_CAND_ANGLES):
				if marsh_pool_specs.size() >= MARSH_POOL_TARGET:
					break
				var ph_m: int = _hash_i32(cand_i + rf_idx * 31, int(round(center.x)), _seed_value ^ 0x51d3)
				var m_ang: float = ent_ang + PI * 0.36 + float(cand_i) * (TAU / float(MARSH_CAND_ANGLES)) + float(rf_idx) * 0.21
				var m_dist: float = ring_r * clampf(rf + lerpf(-0.04, 0.04, float((ph_m >> 8) & 31) / 31.0), 0.42, 0.88)
				var m_ctr: Vector2 = center + Vector2(cos(m_ang) * m_dist, sin(m_ang) * m_dist)
				var prx: float = lerpf(2.0, 2.8, float((ph_m >> 14) & 31) / 31.0)
				var prz: float = lerpf(1.6, 2.3, float((ph_m >> 19) & 31) / 31.0)
				var pool_rad: float = maxf(prx, prz)
				if not pt_clear_of_structures.call(m_ctr, pool_rad + 0.25):
					prx = 1.85
					prz = 1.50
					pool_rad = 1.85
					if not pt_clear_of_structures.call(m_ctr, pool_rad + 0.15):
						continue
				var overlaps_pool: bool = false
				for prev_p: Dictionary in marsh_pool_specs:
					if m_ctr.distance_to(prev_p["center"] as Vector2) < float(prev_p["max_r"]) + pool_rad + 2.2:
						overlaps_pool = true
						break
				if overlaps_pool:
					continue
				var ctr_fy: float = _sample_lair_floor_y(group, m_ctr.x, m_ctr.y)
				if not is_finite(ctr_fy):
					continue
				var ctr_raw_y: float = _sample_lair_grid_raw_y(floor_grid, m_ctr.x, m_ctr.y)
				var pool_raw_max_y: float = ctr_raw_y if is_finite(ctr_raw_y) else (ctr_fy - 0.18)
				var p_ang: float = m_ang + 0.35
				var poly := PackedVector2Array()
				var rim_ys := PackedFloat32Array()
				var rim_min_y: float = ctr_fy
				var rim_max_y: float = ctr_fy
				var rim_sum_y: float = 0.0
				var poly_ok: bool = true
				for vi: int in range(POOL_VERTS):
					var va: float = float(vi) * (TAU / float(POOL_VERTS))
					var lobe: float = 1.0 + 0.14 * sin(va * 3.0 + float(cand_i)) + 0.07 * cos(va * 5.0 - float(cand_i) * 0.6)
					var loc_v := Vector2(cos(va) * prx * lobe, sin(va) * prz * lobe).rotated(p_ang)
					var wpt: Vector2 = m_ctr + loc_v
					var wfy: float = _sample_lair_floor_y(group, wpt.x, wpt.y)
					if not is_finite(wfy):
						poly_ok = false
						break
					var wry: float = _sample_lair_grid_raw_y(floor_grid, wpt.x, wpt.y)
					if is_finite(wry):
						pool_raw_max_y = maxf(pool_raw_max_y, wry)
					var mid_pt: Vector2 = m_ctr + loc_v * 0.5
					var mry: float = _sample_lair_grid_raw_y(floor_grid, mid_pt.x, mid_pt.y)
					if is_finite(mry):
						pool_raw_max_y = maxf(pool_raw_max_y, mry)
					rim_min_y = minf(rim_min_y, wfy)
					rim_max_y = maxf(rim_max_y, wfy)
					rim_sum_y += wfy
					poly.append(wpt)
					rim_ys.append(wfy)
				if not poly_ok or (rim_max_y - rim_min_y) > 0.45:
					continue
				var water_min_y: float = maxf(rim_min_y + 0.03, pool_raw_max_y + 0.20)
				var water_max_y: float = rim_min_y + 0.18
				if water_min_y > water_max_y:
					continue
				var rim_avg_y: float = rim_sum_y / float(POOL_VERTS)
				# Seat water naturally inside the depressed basin without floating high above the outer clearing,
				# while strictly guaranteeing water_y >= pool_raw_max_y + 0.20m AND water_y <= rim_min_y + 0.18m.
				var water_y: float = clampf(rim_avg_y + 0.02, water_min_y, water_max_y)
				marsh_pool_specs.append({
					"id": "%s_marsh_pool_%d" % [lair_gid, marsh_pool_specs.size()],
					"center": m_ctr,
					"rx": prx,
					"rz": prz,
					"max_r": pool_rad,
					"angle": p_ang,
					"cand_i": cand_i,
					"ph_m": ph_m,
					"poly": poly,
					"rim_ys": rim_ys,
					"rim_min_y": rim_min_y,
					"rim_avg_y": rim_avg_y,
					"water_y": water_y,
				})

	var eval_clearing_color := func(wx: float, wz: float, r_idx: int) -> Color:
		var d_hearth: float = Vector2(wx, wz).distance_to(hearth_xz)
		# Smooth domain-warped multi-frequency organic variation (zero polka-dot sine grids)
		var warp_x: float = wx * 0.09 + 0.65 * sin(wz * 0.13 + pad_seed_ph)
		var warp_z: float = wz * 0.09 + 0.65 * cos(wx * 0.11 - pad_seed_ph * 0.7)
		var n_broad: float = 0.5 + 0.5 * sin(warp_x * 1.7 + cos(warp_z * 1.4 + pad_seed_ph))
		var n_med: float = 0.5 + 0.5 * sin((wx * 0.23 - wz * 0.19) + 0.8 * sin(wx * 0.07 + wz * 0.31 + pad_seed_ph))
		var n_fine: float = 0.5 + 0.5 * sin(wx * 0.67 + wz * 0.53 + 1.1 * cos(wx * 0.41 - wz * 0.59))
		var organic_t: float = clampf(n_broad * 0.52 + n_med * 0.33 + n_fine * 0.15, 0.0, 1.0)
		var base_c: Color = col_dirt.lerp(col_dirt_dark, lerpf(0.14, 0.44, organic_t))
		var h_ang: float = atan2(wz - hearth_xz.y, wx - hearth_xz.x)
		var scorch_r: float = 3.4 + 0.45 * sin(h_ang * 3.0 + pad_seed_ph) + 0.25 * cos(h_ang * 5.0 - pad_seed_ph)
		if d_hearth < scorch_r:
			var ht: float = smoothstep(0.75, scorch_r, d_hearth)
			base_c = col_soot.lerp(base_c, ht)
		if r_idx >= INNER_RINGS + 4:
			return col_skirt
		elif r_idx == INNER_RINGS + 3:
			return col_rim.lerp(col_skirt, 0.78)
		elif r_idx == INNER_RINGS + 2:
			return base_c.lerp(col_rim, 0.58)
		elif r_idx == INNER_RINGS + 1:
			return base_c.lerp(col_rim, 0.32)
		return base_c

	# Precompute conformal polar ring positions & colors
	var ring_pos: Array = []
	var ring_col: Array = []
	for r_i: int in range(1, total_rings):
		var pts_r: Array[Vector3] = []
		var col_r: Array[Color] = []
		for si: int in range(DISC_SEGS):
			var wp_r: Vector2 = ring_xz_fn.call(r_i, si)
			var exact_yt: float = NAN
			if r_i >= outer_ring_start:
				exact_yt = outer_y[(r_i - outer_ring_start) * DISC_SEGS + si]
			var wy: float = eval_clearing_y.call(wp_r.x, wp_r.y, r_i, exact_yt)
			pts_r.append(Vector3(wp_r.x, wy, wp_r.y))
			col_r.append(eval_clearing_color.call(wp_r.x, wp_r.y, r_i))
		ring_pos.append(pts_r)
		ring_col.append(col_r)

	# Compute smooth upward-facing vertex normals across the radial grid for soft lighting
	var ring_nrm: Array = []
	for ri0: int in range(ring_pos.size()):
		var nrm_r: Array[Vector3] = []
		for si: int in range(DISC_SEGS):
			var s_prev: int = posmod(si - 1, DISC_SEGS)
			var s_next: int = (si + 1) % DISC_SEGS
			var p_l: Vector3 = (ring_pos[ri0] as Array)[s_prev] as Vector3
			var p_r: Vector3 = (ring_pos[ri0] as Array)[s_next] as Vector3
			var p_in: Vector3 = Vector3(center.x, eval_clearing_y.call(center.x, center.y, 0), center.y) if ri0 == 0 else (ring_pos[ri0 - 1] as Array)[si] as Vector3
			var p_out: Vector3 = (ring_pos[ri0] as Array)[si] as Vector3 if ri0 >= ring_pos.size() - 1 else (ring_pos[ri0 + 1] as Array)[si] as Vector3
			var nn: Vector3 = (p_r - p_l).cross(p_out - p_in)
			if nn.y < 0.0:
				nn = -nn
			nn = nn.normalized() if nn.length_squared() > 1e-6 else Vector3.UP
			if nn.y < 0.45:
				nn = nn.lerp(Vector3.UP, 0.55).normalized()
			nrm_r.append(nn)
		ring_nrm.append(nrm_r)

	var c_y: float = eval_clearing_y.call(center.x, center.y, 0)
	var c_vtx := Vector3(center.x, c_y, center.y)
	var c_nrm := Vector3.UP
	var c_col: Color = eval_clearing_color.call(center.x, center.y, 0)
	var has_marsh_pools: bool = is_marsh_lair and not marsh_pool_specs.is_empty()
	for si: int in range(DISC_SEGS):
		var s_next: int = (si + 1) % DISC_SEGS
		var p10: Vector3 = (ring_pos[0] as Array)[si] as Vector3
		var p11: Vector3 = (ring_pos[0] as Array)[s_next] as Vector3
		var n10: Vector3 = (ring_nrm[0] as Array)[si] as Vector3
		var n11: Vector3 = (ring_nrm[0] as Array)[s_next] as Vector3
		var cl10: Color = (ring_col[0] as Array)[si] as Color
		var cl11: Color = (ring_col[0] as Array)[s_next] as Color
		var c_kit: Vector2 = kit_char if center.distance_to(hearth_xz) < 4.5 else kit_dirt
		_v2_push_tri_verts(
			acc, c_vtx, p10, p11,
			c_nrm, n10, n11,
			c_col, cl10, cl11,
			Vector2.ZERO,
			Vector2((p10.x - center.x) * 0.25, (p10.z - center.y) * 0.25),
			Vector2((p11.x - center.x) * 0.25, (p11.z - center.y) * 0.25),
			c_kit, pad_sem, pad_c0, 0.24
		)
		for ri: int in range(0, ring_pos.size() - 1):
			var va0: Vector3 = (ring_pos[ri] as Array)[si] as Vector3
			var va1: Vector3 = (ring_pos[ri] as Array)[s_next] as Vector3
			var vb0: Vector3 = (ring_pos[ri + 1] as Array)[si] as Vector3
			var vb1: Vector3 = (ring_pos[ri + 1] as Array)[s_next] as Vector3
			var na0: Vector3 = (ring_nrm[ri] as Array)[si] as Vector3
			var na1: Vector3 = (ring_nrm[ri] as Array)[s_next] as Vector3
			var nb0: Vector3 = (ring_nrm[ri + 1] as Array)[si] as Vector3
			var nb1: Vector3 = (ring_nrm[ri + 1] as Array)[s_next] as Vector3
			var ca0: Color = (ring_col[ri] as Array)[si] as Color
			var ca1: Color = (ring_col[ri] as Array)[s_next] as Color
			var cb0: Color = (ring_col[ri + 1] as Array)[si] as Color
			var cb1: Color = (ring_col[ri + 1] as Array)[s_next] as Color
			var mid_xz := Vector2((va0.x + vb1.x) * 0.5, (va0.z + vb1.z) * 0.5)
			var is_outer_skirt: bool = (ri >= INNER_RINGS + 2)
			var is_outer_rim: bool = (ri >= INNER_RINGS and not is_outer_skirt)
			var q_kit: Vector2 = kit_skirt if is_outer_skirt else (
				kit_rim if is_outer_rim else (kit_char if mid_xz.distance_to(hearth_xz) < 3.4 else kit_dirt)
			)
			var q_blend: float = 0.48 if is_outer_skirt else (0.36 if is_outer_rim else 0.28)
			var overlaps_marsh_pool: bool = false
			if has_marsh_pools:
				for mp_chk: Dictionary in marsh_pool_specs:
					var mp_c: Vector2 = mp_chk["center"] as Vector2
					var mp_r: float = float(mp_chk["max_r"]) * 1.25 + 2.6
					if mid_xz.distance_to(mp_c) <= mp_r:
						overlaps_marsh_pool = true
						break
			if not overlaps_marsh_pool:
				_v2_push_quad_verts(
					acc, va0, vb0, vb1, va1,
					na0, nb0, nb1, na1,
					ca0, cb0, cb1, ca1,
					Vector2((va0.x - center.x) * 0.25, (va0.z - center.y) * 0.25),
					Vector2((vb0.x - center.x) * 0.25, (vb0.z - center.y) * 0.25),
					Vector2((vb1.x - center.x) * 0.25, (vb1.z - center.y) * 0.25),
					Vector2((va1.x - center.x) * 0.25, (va1.z - center.y) * 0.25),
					q_kit, pad_sem, pad_c0, q_blend
				)
			else:
				# Subdivide overlapping clearing quad into a 4x4 subgrid (0.45-0.55m cells):
				# vertices inside nr < 1.18 recess smoothly below the pool silt bed (water_y - 0.56),
				# interior sub-quads (all 4 corners nr <= 0.80) are omitted so the carved basin mesh
				# provides real 0.36-0.48m water depth with ZERO solid floor hovering under the water!
				const SUB_N: int = 4
				var sg_pos: Array[Vector3] = []
				var sg_nrm: Array[Vector3] = []
				var sg_col: Array[Color] = []
				var sg_nr: PackedFloat32Array = PackedFloat32Array()
				var sg_dim: int = SUB_N + 1
				sg_pos.resize(sg_dim * sg_dim)
				sg_nrm.resize(sg_dim * sg_dim)
				sg_col.resize(sg_dim * sg_dim)
				sg_nr.resize(sg_dim * sg_dim)
				for sv: int in range(sg_dim):
					var tv: float = float(sv) / float(SUB_N)
					var pa_v: Vector3 = va0.lerp(va1, tv)
					var pb_v: Vector3 = vb0.lerp(vb1, tv)
					var na_v: Vector3 = na0.lerp(na1, tv).normalized()
					var nb_v: Vector3 = nb0.lerp(nb1, tv).normalized()
					var ca_v: Color = ca0.lerp(ca1, tv)
					var cb_v: Color = cb0.lerp(cb1, tv)
					for su: int in range(sg_dim):
						var tu: float = float(su) / float(SUB_N)
						var sp_v: Vector3 = pa_v.lerp(pb_v, tu)
						var sn_v: Vector3 = na_v.lerp(nb_v, tu).normalized()
						var sc_v: Color = ca_v.lerp(cb_v, tu)
						var sp2 := Vector2(sp_v.x, sp_v.z)
						var min_nr: float = 9.0
						for mp_c2: Dictionary in marsh_pool_specs:
							var nr_v: float = _marsh_pool_lobed_nr(sp2, mp_c2)
							if nr_v < min_nr:
								min_nr = nr_v
							if nr_v < 1.18:
								var wy_p: float = float(mp_c2["water_y"])
								var recess_t: float = smoothstep(0.92, 1.18, nr_v)
								sp_v.y = minf(sp_v.y, lerpf(wy_p - 0.56, sp_v.y, recess_t))
								sc_v = Color("182219").lerp(sc_v, recess_t)
						var sidx: int = sv * sg_dim + su
						sg_pos[sidx] = sp_v
						sg_nrm[sidx] = sn_v
						sg_col[sidx] = sc_v
						sg_nr[sidx] = min_nr
				for sv: int in range(SUB_N):
					for su: int in range(SUB_N):
						var i00: int = sv * sg_dim + su
						var i10: int = sv * sg_dim + (su + 1)
						var i11: int = (sv + 1) * sg_dim + (su + 1)
						var i01: int = (sv + 1) * sg_dim + su
						if sg_nr[i00] <= 0.80 and sg_nr[i10] <= 0.80 and sg_nr[i11] <= 0.80 and sg_nr[i01] <= 0.80:
							continue
						var q00: Vector3 = sg_pos[i00]
						var q10: Vector3 = sg_pos[i10]
						var q11: Vector3 = sg_pos[i11]
						var q01: Vector3 = sg_pos[i01]
						_v2_push_quad_verts(
							acc, q00, q10, q11, q01,
							sg_nrm[i00], sg_nrm[i10], sg_nrm[i11], sg_nrm[i01],
							sg_col[i00], sg_col[i10], sg_col[i11], sg_col[i01],
							Vector2((q00.x - center.x) * 0.25, (q00.z - center.y) * 0.25),
							Vector2((q10.x - center.x) * 0.25, (q10.z - center.y) * 0.25),
							Vector2((q11.x - center.x) * 0.25, (q11.z - center.y) * 0.25),
							Vector2((q01.x - center.x) * 0.25, (q01.z - center.y) * 0.25),
							q_kit, pad_sem, pad_c0, q_blend
						)

	# 3b. Emit carved marsh pool silt basins + soft sloping wet mud banks + reeds
	if has_marsh_pools:
		var col_silt := Color("182219")
		var col_bank_wet := Color("232a1b")
		var col_bank_moss := Color("334125")
		var kit_silt := Vector2(V2_KIT_MULCH_SOIL, V2_KIT_SOIL)
		var kit_bank := Vector2(V2_KIT_MOSS, V2_KIT_SOIL)
		for mp_b: Dictionary in marsh_pool_specs:
			var m_ctr: Vector2 = mp_b["center"] as Vector2
			var poly: PackedVector2Array = mp_b["poly"] as PackedVector2Array
			var rim_ys: PackedFloat32Array = mp_b["rim_ys"] as PackedFloat32Array
			var rim_min_y: float = float(mp_b["rim_min_y"])
			var water_y: float = float(mp_b["water_y"])
			var ph_m: int = int(mp_b["ph_m"])
			var bed_y: float = water_y - 0.48
			var bed_ctr3 := Vector3(m_ctr.x, bed_y, m_ctr.y)
			var p_cnt: int = poly.size()
			for vi: int in range(p_cnt):
				var vn: int = (vi + 1) % p_cnt
				var p0: Vector2 = poly[vi]
				var p1: Vector2 = poly[vn]
				var d0: Vector2 = (p0 - m_ctr).normalized()
				var d1: Vector2 = (p1 - m_ctr).normalized()
				var wfy0: float = rim_ys[vi]
				var wfy1: float = rim_ys[vn]
				# Recessed inner basin edge (0.36m deep -> real pool depth 0.36..0.48m >> 0.16m discard guard)
				var b0 := Vector3(p0.x - d0.x * 0.38, water_y - 0.36, p0.y - d0.y * 0.38)
				var b1 := Vector3(p1.x - d1.x * 0.38, water_y - 0.36, p1.y - d1.y * 0.38)
				# Gentle wet mud bank lip (+0.04m above water on low side, flush with uphill clearing on high side)
				var by0: float = maxf(water_y + 0.04, wfy0 + 0.03)
				var by1: float = maxf(water_y + 0.04, wfy1 + 0.03)
				var c0 := Vector3(p0.x, by0, p0.y)
				var c1 := Vector3(p1.x, by1, p1.y)
				var o0_xz: Vector2 = p0 + d0 * 0.95
				var o1_xz: Vector2 = p1 + d1 * 0.95
				var oy0: float = _sample_lair_floor_y(group, o0_xz.x, o0_xz.y)
				var oy1: float = _sample_lair_floor_y(group, o1_xz.x, o1_xz.y)
				var e0 := Vector3(o0_xz.x, (oy0 if is_finite(oy0) else rim_min_y) - 0.08, o0_xz.y)
				var e1 := Vector3(o1_xz.x, (oy1 if is_finite(oy1) else rim_min_y) - 0.08, o1_xz.y)
				var mid_d: Vector2 = (d0 + d1).normalized()
				var n_bank_in := Vector3(-mid_d.x * 0.55, 0.84, -mid_d.y * 0.55).normalized()
				_v2_push_tri(acc, bed_ctr3, b1, b0, Vector3.UP, col_silt, Vector2(0.5, 0.5), Vector2(1.0, 0.0), Vector2(0.0, 1.0), kit_silt, Vector4(0.0, 0.0, 1.0, 0.0), pad_c0, 0.22)
				_v2_push_quad(acc, b0, c0, c1, b1, col_bank_wet, kit_silt, n_bank_in, Vector4(0.0, 0.1, 0.9, 0.0), pad_c0, 0.24)
				_v2_push_quad(acc, c0, e0, e1, c1, col_bank_moss, kit_bank, Vector3.UP, Vector4(0.35, 0.1, 0.55, 0.0), pad_c0, 0.30)
				if (vi % 2) == 0:
					var reed_p := Vector3(c0.x + d0.x * 0.16, by0 - 0.02, c0.z + d0.y * 0.16)
					_v2_push_foliage_tuft(
						acc, reed_p, 5, 0.24, 0.09, lerpf(0.68, 1.08, float((ph_m + vi * 17) & 31) / 31.0),
						Color(0.18, 0.26, 0.13, 1.0), Color(0.36, 0.45, 0.22, 1.0),
						Vector2(V2_KIT_MEADOW, V2_KIT_MOSS), pad_c0, ph_m ^ (vi * 43)
					)

	var is_steppe_lair: bool = is_canyon_lair or l_biome_low.contains("steppe") or l_biome_low.contains("prairie") or l_biome_low.contains("savanna")
	const SCATTER_COUNT: int = 24
	for ci_v: int in range(SCATTER_COUNT):
		var ch_v: int = _hash_i32(ci_v, int(round(center.x)), _seed_value ^ 0x62a9)
		var c_ang: float = float(ci_v) * (TAU / float(SCATTER_COUNT)) + float((ch_v >> 3) % 100) * 0.0045
		var c_rad: float = lerpf(3.4, ring_r * 0.88, float((ch_v >> 9) % 100) * 0.01)
		var cpx: float = center.x + cos(c_ang) * c_rad
		var cpz: float = center.y + sin(c_ang) * c_rad
		var cp2 := Vector2(cpx, cpz)
		if not pt_clear_of_structures.call(cp2, 0.55):
			continue
		if is_marsh_lair and _point_in_wetland_pools(cp2, marsh_pool_specs, 0.65):
			continue
		var cpy: float = _sample_lair_floor_y(group, cpx, cpz)
		if not is_finite(cpy):
			continue
		var cr_dir := Vector3(cos(c_ang), 0.0, sin(c_ang))
		var ct_dir := Vector3(-cr_dir.z, 0.0, cr_dir.x)
		var prx: float = lerpf(0.16, 0.38, float((ch_v >> 4) % 100) * 0.01)
		var pry: float = lerpf(0.07, 0.20, float((ch_v >> 11) % 100) * 0.01)
		var prz: float = lerpf(0.14, 0.34, float((ch_v >> 15) % 100) * 0.01)
		if is_volc_lair:
			if (ci_v % 5) == 0:
				# Angular dark obsidian/basalt spire shard
				_v2_push_pebble(acc, Vector3(cpx, cpy - 0.03, cpz), ct_dir, cr_dir, prx * 0.72, pry * 2.1, prz * 0.68, Color(0.15, 0.14, 0.17, 1.0), Color(0.10, 0.10, 0.12, 1.0), kit_rock, pad_c0)
			elif (ci_v % 6) == 1:
				# Subtle glowing ember/ash fissure strip
				_v2_push_box(acc, Vector3(cpx, cpy, cpz) - ct_dir * 0.28, Vector3(cpx, cpy, cpz) + ct_dir * 0.28, cr_dir, 0.06, cpy - 0.02, cpy + 0.025, Color(0.32, 0.12, 0.06, 1.0), Color(0.76, 0.28, 0.08, 1.0), kit_char, kit_char)
			else:
				var p_top: Color = Color(0.24, 0.23, 0.25, 1.0) if (ci_v % 3 != 0) else Color(0.38, 0.23, 0.18, 1.0)
				_v2_push_pebble(acc, Vector3(cpx, cpy - 0.02, cpz), ct_dir, cr_dir, prx, pry, prz, p_top, Color(0.17, 0.17, 0.19, 1.0), kit_dirt, pad_c0)
		elif is_steppe_lair:
			if (ci_v % 4) == 0:
				# Dry desert scrub / sagebrush tuft
				_v2_push_foliage_tuft(acc, Vector3(cpx, cpy, cpz), 5, 0.22, 0.10, lerpf(0.28, 0.48, float((ch_v >> 6) & 31) / 31.0), Color(0.38, 0.34, 0.20, 1.0), Color(0.56, 0.50, 0.31, 1.0), Vector2(V2_KIT_SAND, V2_KIT_MEADOW), pad_c0, ch_v)
			elif (ci_v % 7) == 2:
				# Sun-bleached rib/bone accent
				_v2_push_box(acc, Vector3(cpx, cpy, cpz) - ct_dir * 0.34, Vector3(cpx, cpy, cpz) + ct_dir * 0.34, cr_dir, 0.055, cpy - 0.01, cpy + 0.075, col_bone.darkened(0.14), col_bone, kit_bone, kit_bone)
			elif (ci_v % 5) == 3:
				# Low wind-drifted sand mound
				_v2_push_pebble(acc, Vector3(cpx, cpy - 0.02, cpz), ct_dir, cr_dir, prx * 1.45, pry * 0.55, prz * 1.25, col_skirt, col_rim, kit_rim, pad_c0)
			else:
				# Warm desert sandstone pebble
				_v2_push_pebble(acc, Vector3(cpx, cpy - 0.02, cpz), ct_dir, cr_dir, prx, pry * 0.85, prz, col_stone.lerp(col_dirt, 0.30), col_plinth.lerp(col_dirt_dark, 0.30), kit_rock, pad_c0)
		elif is_alpine_lair:
			if (ci_v % 4) == 0:
				# Pale frost ice shard
				_v2_push_pebble(acc, Vector3(cpx, cpy - 0.03, cpz), ct_dir, cr_dir, prx * 0.65, pry * 1.9, prz * 0.60, Color(0.76, 0.87, 0.96, 1.0), Color(0.56, 0.72, 0.85, 1.0), kit_rock, pad_c0)
			elif (ci_v % 7) == 3:
				# Bleached bone fragment on snow
				_v2_push_box(acc, Vector3(cpx, cpy, cpz) - ct_dir * 0.32, Vector3(cpx, cpy, cpz) + ct_dir * 0.32, cr_dir, 0.05, cpy - 0.01, cpy + 0.07, col_bone.darkened(0.12), col_bone, kit_bone, kit_bone)
			elif (ci_v % 3) == 1:
				# Wind-drifted snowbank hummock
				_v2_push_pebble(acc, Vector3(cpx, cpy - 0.02, cpz), ct_dir, cr_dir, prx * 1.5, pry * 0.65, prz * 1.2, col_skirt, col_rim, kit_rim, pad_c0)
			else:
				# Snow-dusted frost boulder
				_v2_push_pebble(acc, Vector3(cpx, cpy - 0.02, cpz), ct_dir, cr_dir, prx * 1.1, pry * 1.15, prz * 1.0, col_skirt.lerp(col_stone, 0.25), col_plinth, kit_rock, pad_c0)
		elif is_marsh_lair:
			if (ci_v % 2) == 0:
				# Dense marsh reed / sedge cluster
				_v2_push_foliage_tuft(acc, Vector3(cpx, cpy, cpz), 5, 0.24, 0.09, lerpf(0.56, 0.96, float((ch_v >> 7) & 31) / 31.0), Color(0.17, 0.25, 0.12, 1.0), Color(0.35, 0.44, 0.21, 1.0), Vector2(V2_KIT_MEADOW, V2_KIT_MOSS), pad_c0, ch_v)
			elif (ci_v % 5) == 1:
				# Raised wet mudbank hump
				_v2_push_pebble(acc, Vector3(cpx, cpy - 0.02, cpz), ct_dir, cr_dir, prx * 1.35, pry * 0.62, prz * 1.25, col_rim, col_dirt_dark, kit_dirt, pad_c0)
			else:
				# Mossy peat/bog hummock (zero V2_KIT_ROCK/V2_KIT_SCREE on marsh lair yard)
				_v2_push_pebble(acc, Vector3(cpx, cpy - 0.02, cpz), ct_dir, cr_dir, prx, pry * 0.85, prz, Color(0.26, 0.34, 0.20, 1.0), Color(0.19, 0.21, 0.17, 1.0), Vector2(V2_KIT_MOSS, V2_KIT_SOIL), pad_c0)
		else:
			# Forest / pinewood / meadow camp yard breakup
			if (ci_v % 3) == 0:
				# Forest grass / fern tuft
				_v2_push_foliage_tuft(acc, Vector3(cpx, cpy, cpz), 5, 0.22, 0.10, lerpf(0.32, 0.54, float((ch_v >> 6) & 31) / 31.0), Color(0.20, 0.31, 0.15, 1.0), Color(0.34, 0.47, 0.22, 1.0), Vector2(V2_KIT_MEADOW, V2_KIT_MOSS), pad_c0, ch_v)
			elif (ci_v % 5) == 2:
				# Dark soil root / fallen twig strip
				_v2_push_box(acc, Vector3(cpx, cpy, cpz) - ct_dir * 0.36, Vector3(cpx, cpy, cpz) + ct_dir * 0.36, cr_dir, 0.055, cpy - 0.02, cpy + 0.065, col_wood.darkened(0.18), col_wood, kit_timber, kit_timber)
			else:
				# Mossy river stone
				_v2_push_pebble(acc, Vector3(cpx, cpy - 0.02, cpz), ct_dir, cr_dir, prx, pry * 0.88, prz, col_stone.lerp(Color(0.28, 0.37, 0.21, 1.0), 0.32), col_plinth, kit_rock, pad_c0)

	# 4. Tapered biome-matched octagonal plinths ONLY where relief > 0.35m (zero sharp brown rectangles!)
	for bl: Dictionary in bedding_lots:
		var bp: Vector2 = bl["point"] as Vector2
		var byaw: float = float(bl["yaw"])
		var bsc: float = float(bl["scale"])
		var brect: Rect2 = bl["rect"] as Rect2
		var srect := Rect2(brect.position * bsc, brect.size * bsc)
		var b_heights := PackedFloat32Array()
		for lx: float in [0.0, 0.5, 1.0]:
			for lz: float in [0.0, 0.5, 1.0]:
				var probe: Vector2 = bp + (srect.position + Vector2(lx, lz) * srect.size).rotated(-byaw)
				var pfy: float = _sample_lair_floor_y(group, probe.x, probe.y)
				if is_finite(pfy):
					b_heights.append(pfy)
		if b_heights.size() < 9:
			continue
		b_heights.sort()
		var b_delta: float = b_heights[8] - b_heights[0]
		if b_delta <= 0.35:
			continue
		var b_raw_c: float = _sample_lair_grid_raw_y(floor_grid, bp.x, bp.y)
		var b_top: float = lerpf(b_heights[2], b_heights[4], 0.55)
		if is_finite(b_raw_c):
			b_top = clampf(b_top, b_raw_c - 0.58, b_raw_c + 0.58)
		var b_bot: float = b_heights[0] - 0.42
		if b_top <= b_bot + 0.06:
			continue
		var cx_off: float = srect.position.x + srect.size.x * 0.5
		var cz_off: float = srect.position.y + srect.size.y * 0.5
		var p_ctr2: Vector2 = bp + Vector2(cx_off, cz_off).rotated(-byaw)
		var r_top: float = clampf(maxf(srect.size.x, srect.size.y) * 0.52 + 0.16, 1.35, 4.2)
		var r_bot: float = r_top + clampf(b_delta * 0.72, 0.45, 1.15)
		var plinth_top_col: Color = col_dirt.lerp(col_rim, 0.35)
		var plinth_skirt_col: Color = col_plinth.lerp(col_rim, 0.45)
		_v2_push_octagonal_plinth(
			acc, p_ctr2, r_top, r_bot, b_top + 0.015, b_bot, byaw,
			plinth_top_col, plinth_skirt_col, kit_dirt, kit_rim, pad_c0
		)

	# 5. Organic feathered ash scorch bed + charred cobble hearth ring (when no formal catalog hearth mounts)
	var hearth_fy: float = _sample_lair_floor_y(group, hearth_xz.x, hearth_xz.y)
	if is_finite(hearth_fy):
		_v2_push_ash_scorch_disc(
			acc,
			Vector3(hearth_xz.x, hearth_fy, hearth_xz.y),
			1.25,
			col_soot.darkened(0.22),
			col_dirt_dark.lerp(col_soot, 0.42),
			kit_char,
			pad_c0,
			pad_seed_ph
		)
		if not has_catalog_hearth:
			const HEARTH_COBBLES: int = 9
			var col_char_top: Color = col_soot.lerp(col_plinth, 0.30).darkened(0.32)
			var col_char_side: Color = col_soot.lerp(col_plinth, 0.22).darkened(0.42)
			for hi: int in range(HEARTH_COBBLES):
				var hh: int = _hash_i32(hi, int(round(hearth_xz.x)), _seed_value ^ 0x49c1)
				var hang: float = float(hi) * (TAU / float(HEARTH_COBBLES)) + lerpf(-0.14, 0.14, float(hh & 31) / 31.0)
				var hr_i: float = lerpf(0.88, 1.06, float((hh >> 5) & 31) / 31.0)
				var spx: float = hearth_xz.x + cos(hang) * hr_i
				var spz: float = hearth_xz.y + sin(hang) * hr_i
				var spy: float = _sample_lair_floor_y(group, spx, spz)
				if not is_finite(spy):
					spy = hearth_fy
				var tan3 := Vector3(-sin(hang), 0.0, cos(hang))
				var rad3 := Vector3(cos(hang), 0.0, sin(hang))
				var crx: float = lerpf(0.14, 0.21, float((hh >> 10) & 31) / 31.0)
				var cry: float = lerpf(0.10, 0.22, float((hh >> 15) & 31) / 31.0)
				var crz: float = lerpf(0.11, 0.18, float((hh >> 20) & 31) / 31.0)
				_v2_push_pebble(acc, Vector3(spx, spy - 0.02, spz), tan3, rad3, crx, cry, crz, col_char_top, col_char_side, kit_rock, pad_c0)
			# Crossed charred logs + warm glowing ember coal bed
			var col_log_char := Color(0.11, 0.09, 0.08, 1.0)
			var col_log_ember := Color(0.42, 0.14, 0.05, 1.0)
			for li_log: int in range(3):
				var lang: float = pad_seed_ph + float(li_log) * (PI / 3.0) + 0.22
				var lfwd := Vector3(cos(lang), 0.0, sin(lang))
				var lrgt := Vector3(-lfwd.z, 0.0, lfwd.x)
				var lp0 := Vector3(hearth_xz.x, hearth_fy, hearth_xz.y) - lfwd * 0.48
				var lp1 := Vector3(hearth_xz.x, hearth_fy, hearth_xz.y) + lfwd * 0.48
				var ly_off: float = float(li_log) * 0.032
				_v2_push_box(acc, lp0, lp1, lrgt, 0.062, hearth_fy + 0.01 + ly_off, hearth_fy + 0.12 + ly_off, col_log_char, col_log_ember, kit_timber, kit_char)
			var col_ember_core := Color(0.95, 0.42, 0.10, 1.0)
			var col_ember_rim := Color(0.68, 0.20, 0.05, 1.0)
			for ei: int in range(5):
				var eang: float = float(ei) * (TAU / 5.0) + pad_seed_ph
				var er: float = 0.18 if ei > 0 else 0.0
				var ep := Vector3(hearth_xz.x + cos(eang) * er, hearth_fy + 0.01, hearth_xz.y + sin(eang) * er)
				var efwd := Vector3(cos(eang), 0.0, sin(eang))
				var ergt := Vector3(-efwd.z, 0.0, efwd.x)
				_v2_push_pebble(acc, ep, ergt, efwd, 0.15, 0.075, 0.14, col_ember_core, col_ember_rim, kit_char, pad_c0)

	# 6. Continuous curved/polygonal hostile perimeter curtain with clear entrance gap
	# Biome-authentic darkened crag stone & gnarly bark palette for crag_bramble / ruin_stone
	var col_crag_side := Color(0.24, 0.26, 0.21, 1.0)
	var col_crag_top := Color(0.29, 0.33, 0.23, 1.0)
	var kit_crag := Vector2(V2_KIT_ROCK, V2_KIT_MOSS)
	var col_crag_wood := Color(0.20, 0.15, 0.11, 1.0)
	var col_crag_wood_tip := Color(0.28, 0.22, 0.17, 1.0)
	if is_alpine_lair:
		col_crag_side = Color(0.26, 0.29, 0.34, 1.0)
		col_crag_top = Color(0.34, 0.38, 0.44, 1.0)
		kit_crag = Vector2(V2_KIT_ROCK, V2_KIT_SCREE)
		col_crag_wood = Color(0.21, 0.19, 0.18, 1.0)
		col_crag_wood_tip = Color(0.29, 0.27, 0.26, 1.0)
	elif is_volc_lair:
		col_crag_side = Color(0.16, 0.17, 0.19, 1.0)
		col_crag_top = Color(0.21, 0.22, 0.25, 1.0)
		kit_crag = Vector2(V2_KIT_ROCK, V2_KIT_SCREE)
		col_crag_wood = Color(0.14, 0.12, 0.11, 1.0)
		col_crag_wood_tip = Color(0.22, 0.18, 0.16, 1.0)
	elif is_canyon_lair:
		col_crag_side = Color(0.36, 0.24, 0.17, 1.0)
		col_crag_top = Color(0.45, 0.31, 0.21, 1.0)
		kit_crag = Vector2(V2_KIT_ROCK, V2_KIT_SCREE)
	elif is_marsh_lair:
		col_crag_side = Color(0.19, 0.21, 0.17, 1.0)
		col_crag_top = Color(0.24, 0.29, 0.19, 1.0)
		kit_crag = Vector2(V2_KIT_MOSS, V2_KIT_SOIL)
		col_crag_wood = Color(0.17, 0.14, 0.10, 1.0)
		col_crag_wood_tip = Color(0.24, 0.21, 0.15, 1.0)
	var perim_segs_built: int = 0
	var cheek_pts: Array[Dictionary] = []
	for pi: int in range(PERIM_SEGS):
		var pj: int = (pi + 1) % PERIM_SEGS
		var ang_mid: float = ent_ang + (float(pi) + 0.5) * TAU / float(PERIM_SEGS)
		var delta_ent: float = absf(wrapf(ang_mid - ent_ang, -PI, PI))
		if delta_ent < gap_half_ang:
			continue
		if perim_ok[pi] == 0 or perim_ok[pj] == 0:
			continue
		var p0: Vector3 = perim_pts[pi]
		var p1: Vector3 = perim_pts[pj]
		var seg_mid2 := Vector2((p0.x + p1.x) * 0.5, (p0.z + p1.z) * 0.5)
		var near_existing_wall: bool = false
		for sp: Vector2 in perim_slot_pts:
			if seg_mid2.distance_to(sp) < 2.25:
				near_existing_wall = true
				break
		var d := Vector3(p1.x - p0.x, 0.0, p1.z - p0.z)
		if d.length_squared() < 0.16:
			continue
		var fwd: Vector3 = d.normalized()
		var right := Vector3(-fwd.z, 0.0, fwd.x)
		var y_min: float = minf(p0.y, p1.y)
		var raw_y_min: float = minf(perim_raw_y[pi], perim_raw_y[pj])
		var y_mid: float = (p0.y + p1.y) * 0.5
		var embed_y: float = minf(y_min, raw_y_min) - 0.68

		# Detect the two segments flanking the front entrance gap for heavy twin war-gate cheek posts
		var prev_ang_mid: float = ent_ang + (float(pi) - 0.5) * TAU / float(PERIM_SEGS)
		var next_ang_mid: float = ent_ang + (float(pi) + 1.5) * TAU / float(PERIM_SEGS)
		if absf(wrapf(prev_ang_mid - ent_ang, -PI, PI)) < gap_half_ang:
			cheek_pts.append({"pos": p0, "fwd": fwd, "right": right})
		if absf(wrapf(next_ang_mid - ent_ang, -PI, PI)) < gap_half_ang:
			cheek_pts.append({"pos": p1, "fwd": fwd, "right": right})

		if near_existing_wall:
			continue

		if perim_style == "ruin_stone":
			var h_seed: int = _hash_i32(int(round(seg_mid2.x)), int(round(seg_mid2.y)), _seed_value ^ (pi * 53))
			var ruin_col_wall: Color = col_stone.darkened(0.14 if (pi % 2 == 0) else 0.22)
			var ruin_col_cap: Color = col_trim.darkened(0.12)
			if (h_seed % 5) == 0:
				# Organic crumbled breach gap: low sunken rubble footing + fallen irregular stones
				var r_mid: Vector3 = p0.lerp(p1, 0.5)
				_v2_push_box(acc, p0.lerp(p1, 0.10), p0.lerp(p1, 0.90), right, 0.36, embed_y, y_mid + 0.24, col_plinth.darkened(0.10), ruin_col_wall, kit_crag, kit_crag)
				_v2_push_irregular_boulder(acc, r_mid + right * 0.18, 0.68, 0.44, 0.56, float(h_seed & 63) * 0.1, ruin_col_cap, ruin_col_wall, kit_crag, pad_c0, h_seed ^ 0x19)
				_v2_push_irregular_boulder(acc, p0.lerp(p1, 0.28) - right * 0.22, 0.52, 0.34, 0.46, float((h_seed >> 6) & 63) * 0.1, ruin_col_wall, col_plinth, kit_crag, pad_c0, h_seed ^ 0x37)
			else:
				# Stepped weathered broken-course ruin wall with organic height breaks & bevelled rubble top
				var wh_a: float = lerpf(0.74, 1.44, float(h_seed & 255) / 255.0)
				var wh_b: float = lerpf(0.58, 1.28, float((h_seed >> 8) & 255) / 255.0)
				var split_f: float = lerpf(0.42, 0.62, float((h_seed >> 16) & 31) / 31.0)
				var p_a0: Vector3 = p0.lerp(p1, 0.04)
				var p_mid_s: Vector3 = p0.lerp(p1, split_f)
				var p_b1: Vector3 = p0.lerp(p1, 0.96)
				_v2_push_box(acc, p0, p1, right, 0.40, embed_y, y_mid + 0.30, col_plinth.darkened(0.08), ruin_col_wall, kit_crag, kit_crag)
				_v2_push_box(acc, p_a0, p_mid_s, right, 0.30, y_mid + 0.28, y_mid + wh_a, ruin_col_wall, ruin_col_cap, kit_rock, kit_crag)
				_v2_push_box(acc, p_mid_s, p_b1, right, 0.29, y_mid + 0.28, y_mid + wh_b, ruin_col_wall.darkened(0.06), ruin_col_cap, kit_rock, kit_crag)
				# Weathered irregular rubble coping softening the stepped top edge
				var cap_pt: Vector3 = p0.lerp(p1, split_f * 0.5)
				_v2_push_irregular_boulder(acc, Vector3(cap_pt.x, y_mid + wh_a - 0.06, cap_pt.z), 0.52, 0.22, 0.36, atan2(fwd.z, fwd.x), ruin_col_cap, ruin_col_wall, kit_crag, pad_c0, h_seed ^ 0x51)
				if (h_seed % 4) == 1:
					var pier_h: float = lerpf(1.22, 1.72, float((h_seed >> 21) & 31) / 31.0)
					_v2_push_box(acc, p0 - fwd * 0.26, p0 + fwd * 0.26, right, 0.32, embed_y, p0.y + pier_h, ruin_col_wall.darkened(0.08), ruin_col_cap, kit_rock, kit_crag)
					_v2_push_irregular_boulder(acc, Vector3(p0.x, p0.y + pier_h - 0.05, p0.z), 0.44, 0.26, 0.40, float(pi) * 0.7, ruin_col_cap, ruin_col_wall, kit_crag, pad_c0, h_seed ^ 0x73)
		elif perim_style == "crag_bramble":
			# Sparse, irregular, grounded natural perimeter clusters (NO continuous curb, NO tall white tombstones!)
			var seg_h: int = _hash_i32(int(round(seg_mid2.x * 2.0)), int(round(seg_mid2.y * 2.0)), _seed_value ^ (pi * 83 + 17))
			var seg_len: float = d.length()
			var out_n3 := Vector3(seg_mid2.x - center.x, 0.0, seg_mid2.y - center.y)
			out_n3 = out_n3.normalized() if out_n3.length_squared() > 1e-4 else right
			if (seg_h % 4) == 0:
				# Organic open gap break: at most one low fallen root log or small grounded mossy stone
				var gap_pt: Vector3 = p0.lerp(p1, lerpf(0.32, 0.68, float((seg_h >> 3) & 31) / 31.0)) + out_n3 * lerpf(-0.25, 0.35, float((seg_h >> 8) & 31) / 31.0)
				if ((seg_h >> 13) & 1) == 0:
					var log_dir: Vector3 = (fwd * 0.86 + out_n3 * 0.28 + Vector3(0.0, 0.38, 0.0)).normalized()
					_v2_push_angled_timber_log(acc, gap_pt, log_dir, lerpf(1.05, 1.55, float((seg_h >> 14) & 31) / 31.0), 0.11, 0.055, col_crag_wood, col_crag_wood_tip, kit_timber, pad_c0)
				else:
					_v2_push_irregular_boulder(acc, gap_pt, 0.62, 0.34, 0.52, float(seg_h & 63) * 0.1, col_crag_top, col_crag_side, kit_crag, pad_c0, seg_h ^ 0x2b)
			else:
				# 1 to 2 sparse clusters per segment (effective irregular stride ~1.8-3.0m)
				var cluster_c: int = 2 if (seg_len >= 3.7 and ((seg_h >> 4) & 3) != 0) else 1
				for ci_c: int in range(cluster_c):
					var ch_c: int = _hash_i32(int(round(seg_mid2.x * 3.0)) + ci_c * 19, int(round(seg_mid2.y * 3.0)) - pi * 13, _seed_value ^ (pi * 71 + ci_c * 41))
					var base_frac: float = (float(ci_c) + 0.5) / float(cluster_c)
					var frac_jit: float = clampf(base_frac + lerpf(-0.18, 0.18, float(ch_c & 31) / 31.0), 0.14, 0.86)
					var rad_jit: float = lerpf(-0.42, 0.52, float((ch_c >> 5) & 31) / 31.0)
					var c_pt: Vector3 = p0.lerp(p1, frac_jit) + out_n3 * rad_jit
					var c_fy: float = _sample_lair_floor_y(group, c_pt.x, c_pt.z)
					if is_finite(c_fy):
						c_pt.y = c_fy
					var b_yaw: float = float((ch_c >> 10) & 63) * 0.1
					# Primary low grounded boulder (ry 0.42..0.84m, strictly wider than tall: rx/rz > ry)
					var b1_ry: float = lerpf(0.42, 0.84, float((ch_c >> 16) & 31) / 31.0)
					var b1_rx: float = maxf(lerpf(0.68, 1.12, float((ch_c >> 21) & 31) / 31.0), b1_ry * 1.24)
					var b1_rz: float = maxf(lerpf(0.58, 0.96, float((ch_c >> 26) & 31) / 31.0), b1_ry * 1.12)
					_v2_push_irregular_boulder(acc, c_pt, b1_rx, b1_ry, b1_rz, b_yaw, col_crag_top, col_crag_side, kit_crag, pad_c0, ch_c)
					# Secondary offset flanking boulder (composite 2-3 stone cluster)
					var fl_dir: Vector3 = (fwd * lerpf(-0.85, 0.85, float((ch_c >> 3) & 15) / 15.0) + out_n3 * lerpf(-0.35, 0.65, float((ch_c >> 7) & 15) / 15.0)).normalized()
					var b2_pt: Vector3 = c_pt + fl_dir * lerpf(0.58, 0.86, float((ch_c >> 11) & 15) / 15.0)
					var b2_ry: float = clampf(b1_ry * lerpf(0.48, 0.72, float((ch_c >> 15) & 15) / 15.0), 0.28, 0.64)
					var b2_rx: float = maxf(b1_rx * 0.72, b2_ry * 1.20)
					var b2_rz: float = maxf(b1_rz * 0.68, b2_ry * 1.12)
					_v2_push_irregular_boulder(acc, b2_pt, b2_rx, b2_ry, b2_rz, b_yaw + 1.15, col_crag_top.darkened(0.06), col_crag_side.darkened(0.08), kit_crag, pad_c0, ch_c ^ 0x45)
					# Optional 3rd low grounding cobble stone
					if ((ch_c >> 2) & 1) == 0:
						var b3_pt: Vector3 = c_pt - fl_dir * lerpf(0.48, 0.74, float((ch_c >> 19) & 15) / 15.0)
						var b3_ry: float = lerpf(0.24, 0.42, float((ch_c >> 23) & 15) / 15.0)
						_v2_push_irregular_boulder(acc, b3_pt, maxf(0.44, b3_ry * 1.35), b3_ry, maxf(0.38, b3_ry * 1.22), b_yaw - 0.85, col_crag_top.darkened(0.10), col_crag_side.darkened(0.12), kit_crag, pad_c0, ch_c ^ 0x89)
					# Interleaved low angled dark gnarled timber/root logs or outward-tilted stakes (12-22 deg)
					if ((ch_c >> 1) & 3) != 0:
						var tilt_rad: float = deg_to_rad(lerpf(12.0, 22.0, float((ch_c >> 9) & 31) / 31.0))
						var lat_lean: float = lerpf(-0.22, 0.22, float((ch_c >> 14) & 15) / 15.0)
						var stake_dir: Vector3 = (Vector3.UP * cos(tilt_rad) + (out_n3 + fwd * lat_lean).normalized() * sin(tilt_rad)).normalized()
						var st_pt: Vector3 = c_pt + (fwd * (0.55 if (ci_c % 2 == 0) else -0.55) + out_n3 * 0.24)
						var st_len: float = lerpf(0.68, 1.18, float((ch_c >> 18) & 31) / 31.0)
						_v2_push_angled_timber_log(acc, st_pt, stake_dir, st_len, lerpf(0.08, 0.115, float((ch_c >> 23) & 7) / 7.0), 0.036, col_crag_wood, col_crag_wood_tip, kit_timber, pad_c0)
						if ((ch_c >> 6) & 1) == 0:
							var root_dir: Vector3 = (fwd * (0.72 if (pi % 2 == 0) else -0.72) + out_n3 * 0.42 + Vector3(0.0, 0.44, 0.0)).normalized()
							_v2_push_angled_timber_log(acc, c_pt + out_n3 * 0.30, root_dir, lerpf(0.95, 1.48, float((ch_c >> 25) & 15) / 15.0), 0.095, 0.045, col_crag_wood.darkened(0.08), col_crag_wood_tip, kit_timber, pad_c0)
					if not is_alpine_lair and not is_volc_lair and not is_canyon_lair and ((ch_c >> 4) & 1) == 0:
						_v2_push_foliage_tuft(
							acc, c_pt - out_n3 * 0.48, 5, 0.28, 0.11, lerpf(0.38, 0.64, float((ch_c >> 12) & 31) / 31.0),
							Color(0.16, 0.24, 0.12, 1.0), Color(0.28, 0.39, 0.18, 1.0),
							Vector2(V2_KIT_MEADOW, V2_KIT_MOSS), pad_c0, ch_c ^ 0x61
						)
		else:
			# Spiked timber war-palisade (with bone cross-spikes for orc_warband_fort / lizardfolk_marsh_camp)
			_v2_push_box(acc, p0, p1, right, 0.44, embed_y, y_mid + 0.32, col_dirt.darkened(0.22), col_dirt.darkened(0.08), kit_dirt, kit_dirt)
			_v2_push_box(acc, p0, p1, right, 0.12, y_mid + 0.62, y_mid + 0.78, col_wood.darkened(0.10), col_wood, kit_timber, kit_timber)
			_v2_push_box(acc, p0, p1, right, 0.12, y_mid + 1.32, y_mid + 1.48, col_wood.darkened(0.10), col_wood, kit_timber, kit_timber)
			var stakes_n: int = maxi(5, int(round(d.length() / 0.46)))
			for si: int in range(stakes_n):
				var frac: float = (float(si) + 0.5) / float(stakes_n)
				var sp3: Vector3 = p0.lerp(p1, frac)
				var sh: int = _hash_i32(int(round(sp3.x * 3.0)), int(round(sp3.z * 3.0)), _seed_value ^ (pi * 101 + si * 37))
				var st_h: float = lerpf(1.78, 2.42, float(sh & 255) / 255.0)
				var st_r: float = lerpf(0.11, 0.16, float((sh >> 8) & 255) / 255.0)
				var w_col: Color = col_wood.darkened(0.10 * float((sh >> 16) & 3) / 3.0)
				_v2_push_box(acc, sp3 - fwd * st_r, sp3 + fwd * st_r, right, st_r, minf(sp3.y - 0.65, embed_y), sp3.y + st_h - 0.24, w_col, w_col.lightened(0.05), kit_timber, kit_timber)
				_v2_push_box(acc, sp3 - fwd * (st_r * 0.56), sp3 + fwd * (st_r * 0.56), right, st_r * 0.56, sp3.y + st_h - 0.26, sp3.y + st_h, col_tip.darkened(0.08), col_tip, kit_timber, kit_timber)
				if perim_style == "bonespike_palisade" and (si % 4) == 1:
					var out_n3 := Vector3(sp3.x - center.x, 0.0, sp3.z - center.y).normalized()
					var b_p0: Vector3 = sp3 + Vector3(0.0, 1.05, 0.0)
					var b_p1: Vector3 = b_p0 + out_n3 * 0.85
					_v2_push_box(acc, b_p0, b_p1, fwd, 0.065, b_p0.y - 0.06, b_p0.y + 0.14, col_bone.darkened(0.12), col_bone, kit_bone, kit_bone)
		perim_segs_built += 1

	# 7. Heavy twin entrance cheek posts framing the front opening
	for cp: Dictionary in cheek_pts:
		var gp3: Vector3 = cp["pos"] as Vector3
		var gf3: Vector3 = cp["fwd"] as Vector3
		var gr3: Vector3 = cp["right"] as Vector3
		var cheek_bot: float = gp3.y - 0.95
		if perim_style == "ruin_stone":
			var rc_wall: Color = col_stone.darkened(0.14)
			var rc_cap: Color = col_trim.darkened(0.10)
			_v2_push_box(acc, gp3 - gf3 * 0.46, gp3 + gf3 * 0.46, gr3, 0.46, cheek_bot, gp3.y + 2.15, rc_wall, rc_cap, kit_rock, kit_crag)
			_v2_push_irregular_boulder(acc, Vector3(gp3.x, gp3.y + 2.08, gp3.z), 0.56, 0.30, 0.54, 0.4, rc_cap, rc_wall, kit_crag, pad_c0, _seed_value ^ 0x411)
			_v2_push_irregular_boulder(acc, gp3 + gr3 * 0.58, 0.52, 0.36, 0.46, 1.2, rc_wall, col_plinth, kit_crag, pad_c0, _seed_value ^ 0x419)
		elif perim_style == "crag_bramble":
			# Natural twin boulder cairn + angled gnarled dark timber markers (never bright fence boxes)
			var c_out := Vector3(gp3.x - center.x, 0.0, gp3.z - center.y)
			c_out = c_out.normalized() if c_out.length_squared() > 1e-4 else gr3
			var ck_h: int = _hash_i32(int(round(gp3.x)), int(round(gp3.z)), _seed_value ^ 0x71b)
			_v2_push_irregular_boulder(acc, gp3, 1.04, 0.78, 0.92, float(ck_h & 63) * 0.1, col_crag_top, col_crag_side, kit_crag, pad_c0, ck_h)
			_v2_push_irregular_boulder(acc, gp3 + gf3 * 0.72 + c_out * 0.25, 0.68, 0.48, 0.60, float((ck_h >> 6) & 63) * 0.1, col_crag_top.darkened(0.08), col_crag_side.darkened(0.08), kit_crag, pad_c0, ck_h ^ 0x2f)
			var t_a: Vector3 = (Vector3.UP * cos(deg_to_rad(17.0)) + (c_out + gf3 * 0.30).normalized() * sin(deg_to_rad(17.0))).normalized()
			var t_b: Vector3 = (Vector3.UP * cos(deg_to_rad(21.0)) + (c_out - gf3 * 0.35).normalized() * sin(deg_to_rad(21.0))).normalized()
			_v2_push_angled_timber_log(acc, gp3 + c_out * 0.18, t_a, 1.52, 0.125, 0.048, col_crag_wood, col_crag_wood_tip, kit_timber, pad_c0)
			_v2_push_angled_timber_log(acc, gp3 - gf3 * 0.28 + c_out * 0.12, t_b, 1.24, 0.10, 0.042, col_crag_wood.darkened(0.06), col_crag_wood_tip, kit_timber, pad_c0)
		else:
			_v2_push_box(acc, gp3 - gf3 * 0.36, gp3 + gf3 * 0.36, gr3, 0.36, cheek_bot, gp3.y + 0.42, col_plinth, col_stone, kit_rock, kit_rock)
			_v2_push_box(acc, gp3 - gf3 * 0.24, gp3 + gf3 * 0.24, gr3, 0.24, gp3.y + 0.38, gp3.y + 2.85, col_wood.darkened(0.08), col_tip, kit_timber, kit_timber)
			_v2_push_box(acc, gp3 - gf3 * 0.32, gp3 + gf3 * 0.32, gr3, 0.32, gp3.y + 2.20, gp3.y + 2.42, col_bone.darkened(0.10), col_bone, kit_bone, kit_bone)

	_clear_lair_earthworks_scratch(job)
	var mesh: ArrayMesh = _v2_commit_mesh(acc, GroundMaterial.shared())
	group["lair_earthworks_attempted"] = true
	if mesh == null or mesh.get_surface_count() == 0:
		group["lair_earthworks_built"] = false
		return true

	var mi := MeshInstance3D.new()
	mi.name = "LairClearingAndPerimeter"
	mi.mesh = mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	mi.layers |= GroundContacts.RECEIVER_LAYER
	mi.set_meta("mesh_source", "lair_camp_earthworks")
	mi.set_meta("regional_role", "lair_earthworks")
	mi.set_meta("lair_earthworks", true)
	mi.set_meta("lair_faction_id", lfac)
	mi.set_meta("lair_perimeter_style", perim_style)
	mi.set_meta("lair_perimeter_segments", perim_segs_built)
	mi.set_meta("lair_clearing_radius_m", clearing_r)
	mi.set_meta("material_layout_version", 2)
	mi.set_meta("has_v2_surface_channels", true)
	group.root.add_child(mi)
	var mounted_marsh_pools: Array[Dictionary] = []
	if is_marsh_lair and not marsh_pool_specs.is_empty():
		var marsh_water_root := Node3D.new()
		marsh_water_root.name = "LairMarshWater"
		marsh_water_root.set_meta("regional_role", "lair_marsh_water")
		var eff_tier: String = _tier if not _tier.is_empty() else "High"
		var w_prof: Dictionary = WaterDomainRenderer.get_wilderness_water_profile("marsh_fen_pool")
		var base_mat: ShaderMaterial = WaterDomainRenderer.water_material(&"basin", eff_tier)
		for pk: String in [
			"shallow_tint", "mid_teal_tint", "deep_tint", "foam_color",
			"absorption_coeff", "max_absorption_depth_m", "caustic_strength",
			"shore_foam_distance_m", "pier_foam_strength", "wave_amplitude_m",
			"night_fresnel_cap",
		]:
			if w_prof.has(pk):
				base_mat.set_shader_parameter(pk, w_prof[pk])
		base_mat.set_shader_parameter("shore_foam_distance_m", 0.32)
		base_mat.set_shader_parameter("pier_foam_strength", 0.28)
		base_mat.set_shader_parameter("wave_amplitude_m", 0.010)
		for mpi: int in range(marsh_pool_specs.size()):
			var mp: Dictionary = marsh_pool_specs[mpi]
			var p_ctr: Vector2 = mp["center"] as Vector2
			var prx: float = float(mp["rx"])
			var prz: float = float(mp["rz"])
			var pang: float = float(mp["angle"])
			var wy: float = float(mp["water_y"])
			var bed_cb := func(wx: float, wz: float) -> float:
				var loc: Vector2 = (Vector2(wx, wz) - p_ctr).rotated(-pang)
				var nr: float = sqrt((loc.x / maxf(prx, 0.5)) * (loc.x / maxf(prx, 0.5)) + (loc.y / maxf(prz, 0.5)) * (loc.y / maxf(prz, 0.5)))
				return wy - lerpf(0.50, 0.24, clampf(nr, 0.0, 1.0))
			var wnode: Node3D = WaterDomainRenderer.mount_body(marsh_water_root, {
				"id": str(mp["id"]),
				"kind": &"basin",
				"material": base_mat,
				"polygon_xz": mp["poly"],
				"surface_y": wy,
				"bed_sampler": bed_cb,
				"shore_style": "natural",
				"synchronous": true,
				"quality_tier": eff_tier,
			})
			if wnode != null and int(wnode.get_meta("water_surface_count", 0)) > 0:
				wnode.set_meta("regional_role", "lair_marsh_water")
				mounted_marsh_pools.append({
					"id": str(mp["id"]),
					"center": p_ctr,
					"rx": prx,
					"rz": prz,
					"angle": pang,
					"water_y": wy,
				})
			elif wnode != null:
				_release_node_resources_recursive(wnode)
				if wnode.get_parent() != null:
					wnode.get_parent().remove_child(wnode)
				wnode.free()
		if mounted_marsh_pools.is_empty():
			_release_node_resources_recursive(marsh_water_root)
			marsh_water_root.free()
		else:
			mi.add_child(marsh_water_root)
			mi.set_meta("lair_marsh_water_pools", mounted_marsh_pools.size())
	group["lair_marsh_water_pools"] = mounted_marsh_pools
	job.node = mi
	group["lair_earthworks_built"] = true
	group.root.set_meta("lair_earthworks_built", true)
	group.root.set_meta("lair_clearing_radius_m", clearing_r)
	_visibility(mi)
	return true


func _finalize_lair_runtime_meta_job(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	var lplan: Dictionary = job.get("lair_plan", {}) as Dictionary
	var patrol_out: Array[Dictionary] = []
	for pa_v: Variant in (lplan.get("patrol_anchors_world", []) as Array):
		if not (pa_v is Dictionary):
			continue
		var pa: Dictionary = (pa_v as Dictionary).duplicate(true)
		var wp: Vector3 = pa.get("world_pos", Vector3.ZERO) as Vector3
		var g: Dictionary = sample_ground.call(wp.x, wp.z)
		if bool(g.get("pending", false)):
			return false
		if g.has("height_m") and is_finite(float(g["height_m"])):
			wp.y = float(g["height_m"])
		var pa_floor_y: float = _sample_lair_floor_y(group, wp.x, wp.z)
		var graded_y: float = pa_floor_y if is_finite(pa_floor_y) else wp.y
		# Keep world_pos.y bound to raw terrain height_m for headless_alpha2 <= 0.05m contract,
		# while publishing graded_floor_y_m & graded_world_pos ON the visible camp terrace floor.
		pa["world_pos"] = wp
		pa["graded_floor_y_m"] = graded_y
		pa["graded_world_pos"] = Vector3(wp.x, graded_y, wp.z)
		patrol_out.append(pa)

	var sockets_out: Array[Dictionary] = []
	for sock_v: Variant in (lplan.get("loot_and_clue_sockets_world", []) as Array):
		if not (sock_v is Dictionary):
			continue
		var sd: Dictionary = (sock_v as Dictionary).duplicate(true)
		var wp: Vector3 = sd.get("world_pos", Vector3.ZERO) as Vector3
		var g: Dictionary = sample_ground.call(wp.x, wp.z)
		if bool(g.get("pending", false)):
			return false
		if g.has("height_m") and is_finite(float(g["height_m"])):
			wp.y = float(g["height_m"])
		var sd_floor_y: float = _sample_lair_floor_y(group, wp.x, wp.z)
		var sd_graded_y: float = sd_floor_y if is_finite(sd_floor_y) else wp.y
		sd["world_pos"] = wp
		sd["graded_floor_y_m"] = sd_graded_y
		sd["graded_world_pos"] = Vector3(wp.x, sd_graded_y, wp.z)
		sockets_out.append(sd)

	var lvid: String = str(lplan.get("lair_variant_id", ""))
	var lfac: String = str(lplan.get("lair_faction_id", ""))
	var larch: String = str(lplan.get("lair_layout_archetype", ""))
	group["lair_variant_id"] = lvid
	group["lair_faction_id"] = lfac
	group["patrol_anchors_world"] = patrol_out
	group["loot_and_clue_sockets_world"] = sockets_out
	group.root.set_meta("lair_variant_id", lvid)
	group.root.set_meta("lair_faction_id", lfac)
	group.root.set_meta("lair_layout_archetype", larch)
	group.root.set_meta("patrol_anchors_world", patrol_out)
	group.root.set_meta("loot_and_clue_sockets_world", sockets_out)
	group.root.set_meta("terrain_slope_limits", lplan.get("terrain_slope_limits", {}))
	group.root.set_meta("zones", lplan.get("zones", {}))

	var lair_id: String = str(job.get("group", group.root.name)).strip_edges()
	if _on_lair_bind.is_valid() and not lair_id.is_empty() and not _bound_lair_ids.has(lair_id):
		var ctr2: Vector2 = lplan.get("center", group.get("center", job.get("point", Vector2.ZERO))) as Vector2
		var ctr_y: float = _sample_lair_floor_y(group, ctr2.x, ctr2.y)
		if not is_finite(ctr_y):
			var cg: Dictionary = sample_ground.call(ctr2.x, ctr2.y)
			if bool(cg.get("pending", false)):
				return false
			ctr_y = float(cg.get("height_m", 0.0)) if is_finite(float(cg.get("height_m", NAN))) else 0.0
		var lair_center := Vector3(ctr2.x, ctr_y, ctr2.y)
		var hearth_xz: Vector2 = group.get("lair_hearth_xz", ctr2) as Vector2
		var hearth_y: float = _sample_lair_floor_y(group, hearth_xz.x, hearth_xz.y)
		if not is_finite(hearth_y):
			hearth_y = ctr_y
		var hearth_pos := Vector3(hearth_xz.x, hearth_y, hearth_xz.y)
		var footprint_r: float = maxf(12.0, float(lplan.get("camp_clearing_radius_m", group.get("lair_clearing_radius_m", 22.0))))
		var atlas_camp: Dictionary = _atlas_lairs.get(lair_id, {}) as Dictionary
		var alarm_r: float = maxf(24.0, float(atlas_camp.get("alarm_radius_m", maxf(38.0, footprint_r * 1.9))))
		var water_edge_pos: Vector3 = lair_center + Vector3(footprint_r * 0.55, 0.0, footprint_r * 0.35)
		var m_pools: Array = group.get("lair_marsh_water_pools", []) as Array
		if not m_pools.is_empty() and m_pools[0] is Dictionary:
			var mp0: Dictionary = m_pools[0] as Dictionary
			var mp_c: Vector2 = mp0.get("center", ctr2) as Vector2
			var mp_dir: Vector2 = (ctr2 - mp_c).normalized() if ctr2.distance_squared_to(mp_c) > 0.25 else Vector2.RIGHT
			var edge_xz: Vector2 = mp_c + mp_dir * (maxf(float(mp0.get("rx", 2.0)), float(mp0.get("rz", 1.8))) + 1.1)
			var edge_y: float = _sample_lair_floor_y(group, edge_xz.x, edge_xz.y)
			water_edge_pos = Vector3(edge_xz.x, edge_y if is_finite(edge_y) else ctr_y, edge_xz.y)
		else:
			var we_y: float = _sample_lair_floor_y(group, water_edge_pos.x, water_edge_pos.z)
			if is_finite(we_y):
				water_edge_pos.y = we_y
		var web_hollow_pos: Vector3 = lair_center + Vector3(-footprint_r * 0.45, 0.0, footprint_r * 0.35)
		var wh_y: float = _sample_lair_floor_y(group, web_hollow_pos.x, web_hollow_pos.z)
		if is_finite(wh_y):
			web_hollow_pos.y = wh_y
		var weapon_rack_pos: Vector3 = lair_center + Vector3(2.2, 0.0, 0.0)
		var wr_y: float = _sample_lair_floor_y(group, weapon_rack_pos.x, weapon_rack_pos.z)
		if is_finite(wr_y):
			weapon_rack_pos.y = wr_y
		var burrow_entry_pos: Vector3 = lair_center + Vector3(-2.5, 0.0, 0.0)
		var be_y: float = _sample_lair_floor_y(group, burrow_entry_pos.x, burrow_entry_pos.z)
		if is_finite(be_y):
			burrow_entry_pos.y = be_y
		var eff_fac: String = lfac if not lfac.is_empty() else str(atlas_camp.get("lair_faction_id", group.get("lair_faction_id", "goblin_warren_camp")))
		var lair_meta: Dictionary = {
			"lair_id": lair_id,
			"camp_id": lair_id,
			"faction_id": eff_fac,
			"lair_faction_id": eff_fac,
			"lair_variant_id": lvid,
			"lair_layout_archetype": larch,
			"archetype": str(atlas_camp.get("archetype", larch)),
			"biome_id": str(job.get("biome", atlas_camp.get("biome_id", "wildflower_meadow"))),
			"lair_tier": str(atlas_camp.get("lair_tier", "T2_camp")),
			"danger_tier": int(atlas_camp.get("danger_tier", 2)),
			"center": lair_center,
			"lair_center": lair_center,
			"hearth_pos": hearth_pos,
			"campfire_pos": hearth_pos,
			"water_edge_pos": water_edge_pos,
			"web_hollow_pos": web_hollow_pos,
			"weapon_rack_pos": weapon_rack_pos,
			"burrow_entry_pos": burrow_entry_pos,
			"footprint_radius_m": footprint_r,
			"alarm_radius_m": alarm_r,
			"patrol_anchors_world": patrol_out,
			"loot_and_clue_sockets_world": sockets_out,
			"spawn_garrison": true,
		}
		var bind_res: Variant = _on_lair_bind.call(lair_meta)
		var bind_ok: bool = true
		if bind_res is bool:
			bind_ok = bool(bind_res)
		elif bind_res is Dictionary:
			bind_ok = bool((bind_res as Dictionary).get("ok", true))
		if bind_ok:
			_bound_lair_ids[lair_id] = true
	return true


## Ring 2B: Builds continuous connected low stone/timber/hedge private cottage garden
## yard enclosures framing the side & back yards of cottages and shops (ZERO 2m gaps!),
## merged into 1 single sculpted ArrayMesh draw call per town.
func _build_town_cottage_yards(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var site: Dictionary = job.get("site", {}) as Dictionary
	var site_id: String = str(site.get("id", group.root.name))
	var town_cfg: Dictionary = job.get("town_config", _secondary_towns_cfg.get(site_id, {})) as Dictionary
	var biome_id_y: String = str(site.get("biome_id", town_cfg.get("biome", "wildflower_meadow")))
	var fence_style: String = str(town_cfg.get("fenceStyle", "timber_split_rail"))
	var pal: Dictionary = town_cfg.get("gatePalette", {}) as Dictionary
	var sq_enabled: bool = bool(job.get("market_square_enabled", false))
	var sq_center: Vector2 = job.get("market_square_center", Vector2.INF) as Vector2
	var sq_r: float = float(job.get("market_square_radius_m", 0.0))
	var wetland_pools: Array = group.get("wetland_water_pools", []) as Array

	var all_buildings: Array[Dictionary] = []
	for bjob: Dictionary in (group.get("jobs", []) as Array):
		if str(bjob.get("role", "")) in BUILDINGS and is_instance_valid(bjob.get("node", null)):
			var rect: Rect2 = _asset_rect(str(bjob.get("entry", "")))
			all_buildings.append({
				"job": bjob,
				"pos": bjob.get("point", Vector2.ZERO) as Vector2,
				"yaw": float(bjob.get("yaw", 0.0)),
				"role": str(bjob.get("role", "")),
				"rect": rect,
				"radius": maxf(rect.position.abs().max(rect.end.abs()).length(), 4.5),
			})

	if all_buildings.is_empty():
		group["town_cottage_yards"] = 0
		_refresh_town_infra_summary(group)
		return true

	# Collect contiguous yard wall polylines per residential/shop building
	var runs: Array = []
	for bi: int in range(all_buildings.size()):
		var b: Dictionary = all_buildings[bi]
		if str(b["role"]) not in ["housing", "trade", "market"]:
			continue
		var bpos: Vector2 = b["pos"] as Vector2
		var byaw: float = float(b["yaw"])
		var rect: Rect2 = b["rect"] as Rect2
		var hw: float = maxf(rect.size.x * 0.5, 4.2) + 1.35
		var hd: float = maxf(rect.size.y * 0.5, 3.8)
		var front_dir := Vector2(0.0, 1.0).rotated(-byaw).normalized()
		var back_dir := -front_dir
		var right_dir := Vector2(-front_dir.y, front_dir.x)

		# U-shaped back, side, and tighter front-garden setback cheek enclosure
		# framing the village street while leaving a wide 4m doorway footpath opening!
		var front_ext: float = hd * 0.55
		var gate_half_w: float = minf(hw - 1.2, 2.0)
		var corners: Array[Vector2] = []
		if hw > gate_half_w + 1.0:
			corners.append(bpos - right_dir * gate_half_w + front_dir * front_ext)
		corners.append_array([
			bpos - right_dir * hw + front_dir * front_ext,
			bpos - right_dir * hw + back_dir * (hd + 5.6),
			bpos + right_dir * hw + back_dir * (hd + 5.6),
			bpos + right_dir * hw + front_dir * front_ext,
		])
		if hw > gate_half_w + 1.0:
			corners.append(bpos + right_dir * gate_half_w + front_dir * front_ext)
		var poly_pts: Array[Vector2] = []
		for ci: int in range(corners.size() - 1):
			var ca: Vector2 = corners[ci]
			var cb: Vector2 = corners[ci + 1]
			var seg_l: float = ca.distance_to(cb)
			var steps: int = maxi(2, ceili(seg_l / 1.9))
			for s: int in range(steps):
				poly_pts.append(ca.lerp(cb, float(s) / float(steps)))
		poly_pts.append(corners[corners.size() - 1])

		var cur_run: Array[Vector3] = []
		for pt: Vector2 in poly_pts:
			var ok_pt: bool = _outside.call(pt) and not _near_road(pt, 2.0) and not _point_in_wetland_pools(pt, wetland_pools, 1.0)
			if ok_pt and sq_enabled and sq_center.is_finite() and pt.distance_to(sq_center) < sq_r + 1.4:
				ok_pt = false
			if ok_pt:
				for oi: int in range(all_buildings.size()):
					if oi == bi:
						continue
					var ob: Dictionary = all_buildings[oi]
					if pt.distance_to(ob["pos"] as Vector2) < float(ob["radius"]) + 1.1:
						ok_pt = false
						break
			if not ok_pt:
				if cur_run.size() >= 2:
					runs.append(cur_run)
				cur_run = []
				continue
			var g: Dictionary = sample_ground.call(pt.x, pt.y)
			if bool(g.get("pending", false)):
				return false
			if not Plan.dry_site(g, 28.0, 0.06):
				if cur_run.size() >= 2:
					runs.append(cur_run)
				cur_run = []
				continue
			cur_run.append(Vector3(pt.x, float(g.height_m), pt.y))
		if cur_run.size() >= 2:
			runs.append(cur_run)

	if runs.is_empty():
		group["town_cottage_yards"] = 0
		_refresh_town_infra_summary(group)
		return true

	var col_stone: Color = _palette_color(pal, "stone", Color("9c9484"))
	var col_stone_alt: Color = _palette_color(pal, "stoneAlt", col_stone.darkened(0.10))
	var col_plinth: Color = _palette_color(pal, "plinth", col_stone.darkened(0.30))
	var col_trim: Color = _palette_color(pal, "trim", col_stone.lightened(0.14))
	var col_timber: Color = _palette_color(pal, "timber", Color("6f5236"))
	var kit_ashlar := Vector2(V2_KIT_ASHLAR, V2_KIT_CURB_STONE)
	var kit_plinth := Vector2(V2_KIT_ROCK, V2_KIT_CURB_STONE)
	var kit_trim := Vector2(V2_KIT_CURB_STONE, V2_KIT_ASHLAR)
	var kit_timber := Vector2(V2_KIT_STAIR_TREAD, V2_KIT_ASHLAR)

	var acc := V2SurfaceAcc.new()

	var built_runs: int = 0
	for run_v: Variant in runs:
		var pts: Array[Vector3] = run_v as Array[Vector3]
		if pts.size() < 2:
			continue
		built_runs += 1
		for i: int in range(pts.size() - 1):
			var p0: Vector3 = pts[i]
			var p1: Vector3 = pts[i + 1]
			var d := Vector3(p1.x - p0.x, 0.0, p1.z - p0.z)
			if d.length_squared() < 0.04:
				continue
			var fwd: Vector3 = d.normalized()
			var right := Vector3(-fwd.z, 0.0, fwd.x)
			var y_min: float = minf(p0.y, p1.y)
			var y_mid: float = (p0.y + p1.y) * 0.5
			var embed_bot: float = y_min - 0.36

			if fence_style in ["dry_stone_wall", "iron_estate_rail"] or _is_above_alpine_snowline(y_mid, biome_id_y):
				_v2_push_box(acc, p0, p1, right, 0.28, embed_bot, y_mid + 0.32, col_plinth, col_stone_alt, kit_plinth, kit_ashlar)
				_v2_push_box(acc, p0, p1, right, 0.23, y_mid + 0.32, y_mid + 0.78, col_stone if (i % 2 == 0) else col_stone_alt, col_stone, kit_ashlar, kit_ashlar)
				_v2_push_box(acc, p0, p1, right, 0.27, y_mid + 0.78, y_mid + 0.90, col_trim.darkened(0.06), col_trim, kit_trim, kit_trim)
			elif fence_style == "orchard_hedge":
				_v2_push_organic_hedgerow_segment(acc, p0, p1, right, fwd, embed_bot, y_mid, col_stone, col_timber, _seed_value ^ (built_runs * 389 + i * 53), 0.88)
			else:
				_v2_push_box(acc, p0 - fwd * 0.08, p0 + fwd * 0.08, right, 0.13, embed_bot, p0.y + 0.18, col_plinth, col_stone, kit_plinth, kit_ashlar)
				_v2_push_box(acc, p0 - fwd * 0.07, p0 + fwd * 0.07, right, 0.08, p0.y + 0.16, p0.y + 1.04, col_timber, col_timber.lightened(0.10), kit_timber, kit_timber)
				_v2_push_box(acc, p0, p1, right, 0.055, y_mid + 0.32, y_mid + 0.44, col_timber.darkened(0.05), col_timber.lightened(0.06), kit_timber, kit_timber)
				_v2_push_box(acc, p0, p1, right, 0.055, y_mid + 0.78, y_mid + 0.90, col_timber.darkened(0.05), col_timber.lightened(0.06), kit_timber, kit_timber)
				var pales: int = maxi(3, int(round(d.length() / 0.36)))
				for pi: int in range(pales):
					var f: float = (float(pi) + 0.5) / float(pales)
					var pp: Vector3 = p0.lerp(p1, f)
					_v2_push_box(acc, pp - fwd * 0.045, pp + fwd * 0.045, right, 0.04, pp.y + 0.10, pp.y + 0.96, col_timber.lightened(0.04), col_timber.lightened(0.12), kit_timber, kit_timber)

		# Close BOTH start and end posts cleanly with grounded stone/timber bollards
		var is_stone_post: bool = fence_style in ["dry_stone_wall", "iron_estate_rail"]
		var first_p: Vector3 = pts[0]
		var next_p: Vector3 = pts[1]
		var fd := Vector3(next_p.x - first_p.x, 0.0, next_p.z - first_p.z)
		if fd.length_squared() > 0.01:
			var ffwd: Vector3 = fd.normalized()
			var frgt := Vector3(-ffwd.z, 0.0, ffwd.x)
			_v2_push_grounded_terminal_bollard(acc, first_p, ffwd, frgt, is_stone_post, col_stone, col_trim, col_timber, 1.08)
		var last_p: Vector3 = pts[pts.size() - 1]
		var prev_p: Vector3 = pts[pts.size() - 2]
		var ld := Vector3(last_p.x - prev_p.x, 0.0, last_p.z - prev_p.z)
		if ld.length_squared() > 0.01:
			var lfwd: Vector3 = ld.normalized()
			var lrgt := Vector3(-lfwd.z, 0.0, lfwd.x)
			_v2_push_grounded_terminal_bollard(acc, last_p, lfwd, lrgt, is_stone_post, col_stone, col_trim, col_timber, 1.08)

	var yard_mesh: ArrayMesh = _v2_commit_mesh(acc, GroundMaterial.shared())
	if yard_mesh == null or yard_mesh.get_surface_count() == 0:
		group["town_cottage_yards"] = 0
		_refresh_town_infra_summary(group)
		return true

	var mi := MeshInstance3D.new()
	mi.name = "TownCottageYards"
	mi.mesh = yard_mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	mi.set_meta("mesh_source", "town_cottage_yard_enclosure")
	mi.set_meta("regional_role", "town_cottage_yard")
	mi.set_meta("entry_id", "town_cottage_yards_%s" % site_id)
	mi.set_meta("town_id", site_id)
	mi.set_meta("yard_enclosure_runs", built_runs)
	mi.set_meta("hydrated_from", "procedural_infra")
	mi.set_meta("fallback_resolved", false)
	mi.set_meta("material_layout_version", 2)
	mi.set_meta("has_v2_surface_channels", true)
	group.root.add_child(mi)
	job.node = mi
	group["town_cottage_yards"] = built_runs
	_refresh_town_infra_summary(group)
	_visibility(mi)
	return true


## Ring 3: Builds biome-adapted sculpted raised furrowed crop beds & vegetable garden
## plots directly behind the cottage rows (rich dark tilled loam furrows, chamfered
## timber/stone border walls embedded into sloped hills, and leafy green/golden crop
## rows) in 1 single combined ArrayMesh draw call per town.
func _build_town_agricultural_belt(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var site: Dictionary = job.get("site", {}) as Dictionary
	var site_id: String = str(site.get("id", group.root.name))
	var town_cfg: Dictionary = job.get("town_config", _secondary_towns_cfg.get(site_id, {})) as Dictionary
	var biome_id_ag: String = str(site.get("biome_id", town_cfg.get("biome", "wildflower_meadow")))
	var town_topology_ag: String = str(job.get("town_topology", group.get("town_topology", Plan.resolve_town_topology(site, town_cfg))))
	var agri_style: String = str(town_cfg.get("agriculturalStyle", "meadow_loam_crops"))
	var pal: Dictionary = town_cfg.get("gatePalette", {}) as Dictionary
	var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
	var axis: Vector2 = Plan.settlement_axis(center, _sections)
	if axis.length_squared() < 1e-4:
		axis = Vector2.RIGHT
	var axis_ang: float = axis.angle()
	var sq_enabled: bool = bool(job.get("market_square_enabled", false))
	var sq_center: Vector2 = job.get("market_square_center", Vector2.INF) as Vector2
	var sq_r: float = float(job.get("market_square_radius_m", 0.0))
	var wetland_pools: Array = group.get("wetland_water_pools", []) as Array
	var oasis_pools: Array = group.get("oasis_water_pools", []) as Array
	var town_water_level_m: float = float(town_cfg.get("water_level_m", group.get("town_water_level_m", NAN)))
	var is_probe_wet := func(pwp: Vector2, pg: Dictionary) -> bool:
		if _point_in_wetland_pools(pwp, wetland_pools, 3.0) or _point_in_wetland_pools(pwp, oasis_pools, 3.0):
			return true
		var p_hy: float = float(pg.get("height_m", NAN))
		var p_wy: float = float(pg.get("water_surface_y_m", NAN))
		var p_eff_wy: float = p_wy if is_finite(p_wy) else 0.0
		var p_wet: float = maxf(float(pg.get("wetness", 0.0)), float(pg.get("atlas_wetness", 0.0)))
		var p_river: float = float(pg.get("river_factor", 0.0))
		var p_submerged: bool = bool(pg.get("underwater", false)) or bool(pg.get("is_underwater", false)) or p_wet >= 0.78 or p_river >= 0.22
		if not is_finite(p_hy) or p_submerged or p_hy <= p_eff_wy + 0.20 or not Plan.dry_site(pg, 25.0, 0.20):
			return true
		if is_finite(town_water_level_m) and p_hy <= town_water_level_m + 0.20:
			return true
		for pool_list: Array in [wetland_pools, oasis_pools]:
			for wpool_v: Variant in pool_list:
				if not (wpool_v is Dictionary):
					continue
				var wpd: Dictionary = wpool_v as Dictionary
				var wp_wy: float = float(wpd.get("water_y", NAN))
				if is_finite(wp_wy) and _point_in_wetland_pools(pwp, [wpd], 4.2) and p_hy <= wp_wy + 0.20:
					return true
		return false

	var bld_checks: Array[Dictionary] = []
	for bjob: Dictionary in (group.get("jobs", []) as Array):
		if str(bjob.get("role", "")) in BUILDINGS and is_instance_valid(bjob.get("node", null)):
			bld_checks.append({
				"pos": bjob.get("point", Vector2.ZERO) as Vector2,
				"r": maxf(_half_bounds(str(bjob.get("entry", ""))).length(), 4.8),
			})

	# Raised agricultural terraces behind the cottage rows (topology-tuned to clear
	# buildings, roads, and Mistfen's 3 marsh water pools, capping at 6 mounted beds!)
	var bed_rects: Array[Rect2] = [
		Rect2(-22.5, 25.8, 4.6, 8.6),
		Rect2(-16.5, 25.8, 4.6, 8.6),
		Rect2(16.8, 25.8, 4.6, 8.6),
		Rect2(22.8, 25.8, 4.6, 8.6),
		Rect2(-31.5, -35.0, 4.4, 7.6),
		Rect2(-25.8, -35.0, 4.4, 7.6),
		Rect2(-9.5, 26.2, 4.4, 7.8),
		Rect2(25.5, -35.0, 4.4, 7.6),
	]
	if town_topology_ag == "wetland_boardwalk_spine":
		# Keep all Mistfen wetland raised beds strictly on elevated west/southwest dry banks,
		# clear of nw_fen_lagoon, ne_dock_pool, and se_marsh_backwater.
		bed_rects = [
			Rect2(-36.0, 23.0, 4.4, 7.6),
			Rect2(-36.0, 32.0, 4.4, 7.6),
			Rect2(-36.0, 13.0, 4.4, 7.6),
			Rect2(-37.5, -12.5, 4.2, 7.2),
			Rect2(-29.5, 30.0, 4.4, 7.4),
			Rect2(-37.5, -21.5, 4.2, 7.2),
			Rect2(-19.5, 38.5, 4.4, 7.4),
			Rect2(-26.0, 38.5, 4.4, 7.4),
		]
	elif town_topology_ag == "volcanic_foundry_yard":
		bed_rects = [
			Rect2(-26.5, 25.8, 4.4, 7.8),
			Rect2(-20.5, 25.8, 4.4, 7.8),
			Rect2(-7.5, 25.8, 4.4, 7.8),
			Rect2(-1.5, 25.8, 4.4, 7.8),
			Rect2(4.8, 25.8, 4.4, 7.8),
			Rect2(11.0, 25.8, 4.4, 7.8),
			Rect2(25.0, -35.0, 4.4, 7.6),
			Rect2(-34.0, -27.0, 4.4, 7.6),
		]

	var sampled_beds: Array = []
	var sum_bed_y: float = 0.0
	var cnt_bed_y: int = 0
	for bed_i: int in range(bed_rects.size()):
		if sampled_beds.size() >= 6:
			break
		var br: Rect2 = bed_rects[bed_i]
		const NX: int = 5
		const NZ: int = 7
		var grid_pts: Array = []
		var valid_bed: bool = true
		# Explicit dry-ground & water-surface clearance gate across plot center, 4 corners & 4 edge midpoints
		# checking wetland_water_pools, oasis_water_pools, sea level, river_factor & atlas_wetness.
		var b_ctr_loc: Vector2 = br.position + br.size * 0.5
		var hw_b: float = br.size.x * 0.5
		var hd_b: float = br.size.y * 0.5
		for probe_loc: Vector2 in [
			b_ctr_loc,
			b_ctr_loc + Vector2(-hw_b, -hd_b),
			b_ctr_loc + Vector2(hw_b, -hd_b),
			b_ctr_loc + Vector2(-hw_b, hd_b),
			b_ctr_loc + Vector2(hw_b, hd_b),
			b_ctr_loc + Vector2(0.0, -hd_b),
			b_ctr_loc + Vector2(0.0, hd_b),
			b_ctr_loc + Vector2(-hw_b, 0.0),
			b_ctr_loc + Vector2(hw_b, 0.0),
		]:
			var pwp: Vector2 = center + probe_loc.rotated(axis_ang)
			var pg: Dictionary = sample_ground.call(pwp.x, pwp.y)
			if bool(pg.get("pending", false)):
				return false
			if bool(is_probe_wet.call(pwp, pg)):
				valid_bed = false
				break
		if not valid_bed:
			continue
		for iz: int in range(NZ):
			var row_pts: Array[Vector3] = []
			var lz: float = lerpf(br.position.y, br.end.y, float(iz) / float(NZ - 1))
			for ix: int in range(NX):
				var lx: float = lerpf(br.position.x, br.end.x, float(ix) / float(NX - 1))
				var wp: Vector2 = center + Vector2(lx, lz).rotated(axis_ang)
				if not _outside.call(wp) or _near_road(wp, 2.2):
					valid_bed = false
					break
				if sq_enabled and sq_center.is_finite() and wp.distance_to(sq_center) < sq_r + 2.0:
					valid_bed = false
					break
				for bc: Dictionary in bld_checks:
					if wp.distance_to(bc["pos"] as Vector2) < float(bc["r"]) + 1.4:
						valid_bed = false
						break
				if not valid_bed:
					break
				var g: Dictionary = sample_ground.call(wp.x, wp.y)
				if bool(g.get("pending", false)):
					return false
				if bool(is_probe_wet.call(wp, g)):
					valid_bed = false
					break
				var hy_b: float = float(g.get("height_m", NAN))
				row_pts.append(Vector3(wp.x, hy_b, wp.y))
				sum_bed_y += hy_b
				cnt_bed_y += 1
			if not valid_bed:
				break
			grid_pts.append(row_pts)
		if valid_bed:
			sampled_beds.append({"idx": bed_i, "rect": br, "grid": grid_pts})

	if sampled_beds.is_empty():
		group["town_agricultural_beds"] = 0
		group["town_summer_crop_beds"] = 0
		_refresh_town_infra_summary(group)
		return true

	var mean_bed_y: float = (sum_bed_y / float(cnt_bed_y)) if cnt_bed_y > 0 else float(site.get("elevation_m", 0.0))
	var is_frost_agri: bool = (biome_id_ag == "alpine_snowpeak") or _is_above_alpine_snowline(mean_bed_y, biome_id_ag)

	var col_soil_dark := Color(0.24, 0.17, 0.11, 1.0)
	var col_soil_ridge := Color(0.35, 0.25, 0.16, 1.0)
	var col_crop_green := Color(0.26, 0.54, 0.20, 1.0)
	var col_crop_bright := Color(0.38, 0.64, 0.24, 1.0)
	var col_crop_gold := Color(0.76, 0.62, 0.24, 1.0)
	var col_border_side: Color = _palette_color(pal, "timber", Color("684c32"))
	var col_border_top: Color = col_border_side.lightened(0.10)
	var use_stone_border: bool = (not is_frost_agri) and (agri_style in ["canyon_stone_terraces", "alpine_root_terraces"])
	if is_frost_agri:
		# Bright snow-blanketed winter raised timber cold-frames (>= 0.82 luminance matching alpine snow;
		# ZERO dark grey asphalt parking-lot stripes and ZERO summer green kits!)
		col_border_side = Color("8b7561")
		col_border_top = Color("e3eaf2")
		col_soil_dark = Color("d8e1ec")
		col_soil_ridge = Color("e8eef5")
	elif use_stone_border:
		col_border_side = _palette_color(pal, "stone", Color("8a7662"))
		col_border_top = _palette_color(pal, "trim", Color("b29d86"))
	elif agri_style == "canyon_stone_terraces":
		col_soil_dark = Color(0.42, 0.26, 0.17, 1.0)
		col_soil_ridge = Color(0.54, 0.35, 0.22, 1.0)
	elif agri_style == "marsh_raised_beds":
		col_soil_dark = Color(0.19, 0.16, 0.12, 1.0)
		col_soil_ridge = Color(0.29, 0.24, 0.17, 1.0)

	var kit_soil := Vector2(V2_KIT_SCREE, V2_KIT_ROCK) if is_frost_agri else Vector2(V2_KIT_SOIL, V2_KIT_BEATEN_DIRT)
	var kit_border := Vector2(V2_KIT_ASHLAR, V2_KIT_CURB_STONE) if use_stone_border else Vector2(V2_KIT_STAIR_TREAD, V2_KIT_CURB_STONE)
	var kit_crop := Vector2(V2_KIT_ROCK, V2_KIT_SCREE) if is_frost_agri else Vector2(V2_KIT_MEADOW, V2_KIT_MOSS)
	var acc := V2SurfaceAcc.new()

	var axis_x3 := Vector3(cos(axis_ang), 0.0, sin(axis_ang))
	var axis_z3 := Vector3(-sin(axis_ang), 0.0, cos(axis_ang))

	for bed_v: Variant in sampled_beds:
		var bed: Dictionary = bed_v as Dictionary
		var bed_i: int = int(bed["idx"])
		var grid: Array = bed["grid"] as Array
		var nz: int = grid.size()
		var nx: int = (grid[0] as Array).size()

		# 1. Raised tilled loam soil slab (or soft bright snow-blanketed winter mound above snowline!)
		if is_frost_agri:
			# Zero dark wood battens, zero vertical slate box walls, zero dark stripes:
			# gently domed bright snowdrifts using granite/alpine lith_id=2 + sem_snow=1.0
			# and upward-tilted normals (n.y >= 0.90) so alpine snow shader keeps beds bright!
			var c0_frost := Vector4(2.0 / 7.0, 0.0, 0.0, 1.0)
			var sem_frost := Vector4(0.0, 0.0, 0.0, 1.0)
			var col_snow_lo := Color(0.86, 0.90, 0.95, 1.0)
			var col_snow_hi := Color(0.93, 0.95, 0.98, 1.0)
			for iz: int in range(nz - 1):
				var r0: Array = grid[iz] as Array
				var r1: Array = grid[iz + 1] as Array
				var vz0: float = sin(PI * float(iz) / float(nz - 1))
				var vz1: float = sin(PI * float(iz + 1) / float(nz - 1))
				for ix: int in range(nx - 1):
					var p00: Vector3 = r0[ix] as Vector3
					var p10: Vector3 = r0[ix + 1] as Vector3
					var p11: Vector3 = r1[ix + 1] as Vector3
					var p01: Vector3 = r1[ix] as Vector3
					var vx0: float = sin(PI * float(ix) / float(nx - 1))
					var vx1: float = sin(PI * float(ix + 1) / float(nx - 1))
					var d00: float = 0.04 + 0.22 * vx0 * vz0
					var d10: float = 0.04 + 0.22 * vx1 * vz0
					var d11: float = 0.04 + 0.22 * vx1 * vz1
					var d01: float = 0.04 + 0.22 * vx0 * vz1
					var a := Vector3(p00.x, p00.y + d00, p00.z)
					var b := Vector3(p10.x, p10.y + d10, p10.z)
					var c := Vector3(p11.x, p11.y + d11, p11.z)
					var d := Vector3(p01.x, p01.y + d01, p01.z)
					var crown: float = clampf((d00 + d10 + d11 + d01) * 0.25 / 0.26, 0.0, 1.0)
					var sc: Color = col_snow_lo.lerp(col_snow_hi, crown)
					_v2_push_quad(acc, a, b, c, d, sc, kit_crop, Vector3.UP, sem_frost, c0_frost, 0.16)
			# Soft snow-banked perimeter skirts embedded -0.28m into surrounding snowfield
			for ix: int in range(nx - 1):
				for edge_iz: int in [0, nz - 1]:
					var erow: Array = grid[edge_iz] as Array
					var pa: Vector3 = erow[ix] as Vector3
					var pb: Vector3 = erow[ix + 1] as Vector3
					var out_d: Vector3 = -axis_z3 if edge_iz == 0 else axis_z3
					var top_a := Vector3(pa.x, pa.y + 0.04, pa.z)
					var top_b := Vector3(pb.x, pb.y + 0.04, pb.z)
					var bot_a := Vector3(pa.x + out_d.x * 0.42, pa.y - 0.28, pa.z + out_d.z * 0.42)
					var bot_b := Vector3(pb.x + out_d.x * 0.42, pb.y - 0.28, pb.z + out_d.z * 0.42)
					var sn_tilt: Vector3 = (out_d * 0.26 + Vector3.UP * 0.96).normalized()
					_v2_push_quad(acc, top_a, top_b, bot_b, bot_a, col_snow_lo, kit_crop, sn_tilt, sem_frost, c0_frost, 0.18)
			for iz: int in range(nz - 1):
				for edge_ix: int in [0, nx - 1]:
					var pa: Vector3 = (grid[iz] as Array)[edge_ix] as Vector3
					var pb: Vector3 = (grid[iz + 1] as Array)[edge_ix] as Vector3
					var out_d: Vector3 = -axis_x3 if edge_ix == 0 else axis_x3
					var top_a := Vector3(pa.x, pa.y + 0.04, pa.z)
					var top_b := Vector3(pb.x, pb.y + 0.04, pb.z)
					var bot_a := Vector3(pa.x + out_d.x * 0.42, pa.y - 0.28, pa.z + out_d.z * 0.42)
					var bot_b := Vector3(pb.x + out_d.x * 0.42, pb.y - 0.28, pb.z + out_d.z * 0.42)
					var sn_tilt: Vector3 = (out_d * 0.26 + Vector3.UP * 0.96).normalized()
					_v2_push_quad(acc, top_a, top_b, bot_b, bot_a, col_snow_lo, kit_crop, sn_tilt, sem_frost, c0_frost, 0.18)
		else:
			for iz: int in range(nz - 1):
				var r0: Array = grid[iz] as Array
				var r1: Array = grid[iz + 1] as Array
				for ix: int in range(nx - 1):
					var p00: Vector3 = r0[ix] as Vector3
					var p10: Vector3 = r0[ix + 1] as Vector3
					var p11: Vector3 = r1[ix + 1] as Vector3
					var p01: Vector3 = r1[ix] as Vector3
					var ridge0: float = 0.20 if (ix % 2 == 1) else 0.11
					var ridge1: float = 0.20 if ((ix + 1) % 2 == 1) else 0.11
					var a := Vector3(p00.x, p00.y + ridge0, p00.z)
					var b := Vector3(p10.x, p10.y + ridge1, p10.z)
					var c := Vector3(p11.x, p11.y + ridge1, p11.z)
					var d := Vector3(p01.x, p01.y + ridge0, p01.z)
					var sc: Color = col_soil_ridge if ((ix + iz) % 2 == 0) else col_soil_dark
					_v2_push_quad(acc, a, b, c, d, sc, kit_soil, Vector3.ZERO, Vector4(0.0, 0.0, 1.0, 0.0), Vector4(0.0, 0.0, 0.0, 0.75), 0.18)

			# 2. Retaining timber/stone border curbing around all 4 bed edges (embedded -0.40m into hillside!)
			for ix: int in range(nx - 1):
				for edge_iz: int in [0, nz - 1]:
					var erow: Array = grid[edge_iz] as Array
					var pa: Vector3 = erow[ix] as Vector3
					var pb: Vector3 = erow[ix + 1] as Vector3
					var ym: float = (pa.y + pb.y) * 0.5
					_v2_push_box(acc, pa, pb, axis_z3, 0.16, minf(pa.y, pb.y) - 0.40, ym + 0.24, col_border_side, col_border_top, kit_border, kit_border)
			for iz: int in range(nz - 1):
				for edge_ix: int in [0, nx - 1]:
					var pa: Vector3 = (grid[iz] as Array)[edge_ix] as Vector3
					var pb: Vector3 = (grid[iz + 1] as Array)[edge_ix] as Vector3
					var ym: float = (pa.y + pb.y) * 0.5
					_v2_push_box(acc, pa, pb, axis_x3, 0.16, minf(pa.y, pb.y) - 0.40, ym + 0.24, col_border_side, col_border_top, kit_border, kit_border)

			# 3. Summer green/golden crop rows below snowline!
			var is_grain_bed: bool = (bed_i % 2 == 1) and agri_style in ["meadow_loam_crops", "steppe_barley_terraces", "canyon_stone_terraces"]
			for iz: int in range(nz - 1):
				var r0: Array = grid[iz] as Array
				var r1: Array = grid[iz + 1] as Array
				for furrow_i: int in range(1, nx - 1):
					var f0: Vector3 = r0[furrow_i] as Vector3
					var f1: Vector3 = r1[furrow_i] as Vector3
					var fmid: Vector3 = (f0 + f1) * 0.5
					_v2_push_box(acc, f0, f1, axis_x3, 0.22, fmid.y + 0.04, fmid.y + 0.24, col_soil_dark, col_soil_ridge, kit_soil, kit_soil, Vector4(0.0, 0.0, 1.0, 0.0), Vector4(0.0, 0.0, 1.0, 0.0))
					for k: int in range(3):
						var tf: float = (float(k) + 0.5) / 3.0
						var cp: Vector3 = f0.lerp(f1, tf)
						var chash: int = _hash_i32(int(round(cp.x * 4.0)), int(round(cp.z * 4.0)), _seed_value ^ (bed_i * 73 + furrow_i * 19 + k))
						if is_grain_bed:
							var stalk_h: float = 0.46 + float(chash % 24) * 0.012
							var sw: float = 0.22
							_v2_push_box(acc, cp - axis_z3 * sw, cp + axis_z3 * sw, axis_x3, sw, cp.y + 0.18, cp.y + 0.18 + stalk_h * 0.55, col_crop_green, col_crop_gold.darkened(0.08), kit_crop, kit_crop, Vector4(0.9, 0.0, 0.1, 0.0), Vector4(0.9, 0.0, 0.1, 0.0))
							_v2_push_box(acc, cp - axis_z3 * (sw * 0.72), cp + axis_z3 * (sw * 0.72), axis_x3, sw * 0.72, cp.y + 0.18 + stalk_h * 0.52, cp.y + 0.18 + stalk_h, col_crop_gold.darkened(0.06), col_crop_gold.lightened(0.08), kit_crop, kit_crop, Vector4(0.9, 0.0, 0.1, 0.0), Vector4(0.9, 0.0, 0.1, 0.0))
						else:
							var leaf_h: float = 0.24 + float(chash % 18) * 0.01
							var lw: float = 0.26
							var c_lo: Color = col_crop_green if ((chash & 1) == 0) else col_crop_green.darkened(0.08)
							var c_hi: Color = col_crop_bright if ((chash >> 1) & 1) == 0 else col_crop_bright.lightened(0.06)
							_v2_push_box(acc, cp - axis_z3 * lw, cp + axis_z3 * lw, axis_x3, lw, cp.y + 0.18, cp.y + 0.18 + leaf_h * 0.65, c_lo, c_hi, kit_crop, kit_crop, Vector4(0.9, 0.0, 0.1, 0.0), Vector4(0.9, 0.0, 0.1, 0.0))
							_v2_push_box(acc, cp - axis_z3 * (lw * 0.56), cp + axis_z3 * (lw * 0.56), axis_x3, lw * 0.56, cp.y + 0.18 + leaf_h * 0.62, cp.y + 0.18 + leaf_h, c_hi.darkened(0.05), c_hi.lightened(0.08), kit_crop, kit_crop, Vector4(0.9, 0.0, 0.1, 0.0), Vector4(0.9, 0.0, 0.1, 0.0))

	var agri_mesh: ArrayMesh = _v2_commit_mesh(acc, GroundMaterial.shared())
	if agri_mesh == null or agri_mesh.get_surface_count() == 0:
		group["town_agricultural_beds"] = 0
		group["town_summer_crop_beds"] = 0
		_refresh_town_infra_summary(group)
		return true

	var summer_crop_n: int = 0 if is_frost_agri else sampled_beds.size()
	var mi := MeshInstance3D.new()
	mi.name = "TownAgriculturalBelt"
	mi.mesh = agri_mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.layers |= GroundContacts.RECEIVER_LAYER
	mi.set_meta("mesh_source", "town_agricultural_belt")
	mi.set_meta("regional_role", "town_agricultural_belt")
	mi.set_meta("entry_id", "town_agricultural_belt_%s" % site_id)
	mi.set_meta("town_id", site_id)
	mi.set_meta("agricultural_style", "alpine_winter_cold_frames" if is_frost_agri else agri_style)
	mi.set_meta("crop_bed_count", sampled_beds.size())
	mi.set_meta("summer_crop_bed_count", summer_crop_n)
	mi.set_meta("is_alpine_winter_bed", is_frost_agri)
	mi.set_meta("hydrated_from", "procedural_infra")
	mi.set_meta("fallback_resolved", false)
	mi.set_meta("material_layout_version", 2)
	mi.set_meta("has_v2_surface_channels", true)
	group.root.add_child(mi)
	job.node = mi
	group["town_agricultural_beds"] = sampled_beds.size()
	group["town_summer_crop_beds"] = summer_crop_n
	_refresh_town_infra_summary(group)
	_visibility(mi)
	return true


static func _xform_aabb_local_box(xf: Transform3D, box: AABB) -> AABB:
	var lo: Vector3 = box.position
	var hi: Vector3 = box.end
	var out := AABB()
	var first := true
	for xi: int in range(2):
		var px: float = lo.x if xi == 0 else hi.x
		for yi: int in range(2):
			var py: float = lo.y if yi == 0 else hi.y
			for zi: int in range(2):
				var pz: float = lo.z if zi == 0 else hi.z
				var pt: Vector3 = xf * Vector3(px, py, pz)
				if first:
					out = AABB(pt, Vector3.ZERO)
					first = false
				else:
					out = out.expand(pt)
	return out


## Ring 4: Wraps every village's flanks and outer perimeter (r = 36m..76m, plus
## intimate shade pockets r = 26m..36m) in a lush, coherent woodland & hedgerow
## backdrop of verified 3-LOD full-crown biome-matched catalog trees & dense shrubs,
## batched into MultiMeshInstance3D nodes on group.root/VillageBackdropFoliage
## (outside Ecotone so Ecotone batch budgets stay untouched!) with >= 0.35m root embed.
func _build_town_backdrop_foliage(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	if _hydrator == null or not _hydrator.has_method("extract_multimesh_parts") or not _hydrator.has_method("has_formal_asset"):
		group["town_backdrop_trees"] = 0
		group["town_backdrop_shrubs"] = 0
		_refresh_town_infra_summary(group)
		return true

	var site: Dictionary = job.get("site", {}) as Dictionary
	var site_id: String = str(site.get("id", group.root.name))
	var town_cfg: Dictionary = job.get("town_config", _secondary_towns_cfg.get(site_id, {})) as Dictionary
	var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
	var axis: Vector2 = Plan.settlement_axis(center, _sections)
	if axis.length_squared() < 1e-4:
		axis = Vector2.RIGHT
	var axis_ang: float = axis.angle()
	var sq_enabled: bool = bool(job.get("market_square_enabled", false))
	var sq_center: Vector2 = job.get("market_square_center", Vector2.INF) as Vector2
	var sq_r: float = float(job.get("market_square_radius_m", 0.0))

	# Strictly filter against flat-disc saplings, snags, and random blossom/autumn confetti
	var tree_pool: Array[String] = []
	for tid_v: Variant in (town_cfg.get("backdropTreeAssetIds", []) as Array):
		var tid: String = str(tid_v).strip_edges()
		if tid.is_empty() or Ecotone.NON_CANOPY_FLAT_DISC_OR_SNAG_TREES.has(tid) \
				or Ecotone.BLOSSOM_SHRINE_TREES.has(tid) or Ecotone.AUTUMN_GROVE_TREES.has(tid):
			continue
		if _is_verified_catalog_asset(tid) and bool(_hydrator.call("has_formal_asset", tid)):
			tree_pool.append(tid)

	var shrub_pool: Array[String] = []
	for sid_v: Variant in (town_cfg.get("backdropShrubAssetIds", []) as Array):
		var sid_s: String = str(sid_v).strip_edges()
		if sid_s.is_empty() or Ecotone.EVERGREEN_EXCLUDED_UNDERSTORY_SHRUBS.has(sid_s):
			continue
		if _is_verified_catalog_asset(sid_s) and bool(_hydrator.call("has_formal_asset", sid_s)):
			shrub_pool.append(sid_s)

	if tree_pool.is_empty() and shrub_pool.is_empty():
		group["town_backdrop_trees"] = 0
		group["town_backdrop_shrubs"] = 0
		_refresh_town_infra_summary(group)
		return true

	# Collect exclusions: buildings, farm_fields, agricultural crop beds, and caravan culvert
	var bld_checks: Array[Dictionary] = []
	for bjob: Dictionary in (group.get("jobs", []) as Array):
		if str(bjob.get("role", "")) in BUILDINGS and is_instance_valid(bjob.get("node", null)):
			bld_checks.append({
				"pos": bjob.get("point", Vector2.ZERO) as Vector2,
				"r": maxf(_half_bounds(str(bjob.get("entry", ""))).length(), 5.0),
			})
	var farm_rects: Array[Rect2] = Plan.farm_fields(site)
	var crop_rects: Array[Rect2] = [
		Rect2(-24.0, 24.5, 13.5, 11.5),
		Rect2(15.5, 24.5, 13.5, 11.5),
		Rect2(-33.0, -36.5, 13.0, 10.5),
	]
	var is_caravan: bool = site_id == "town_caravan_crossing"
	var culvert_world: Vector2 = center + Vector2(13.5, 42.0).rotated(axis_ang)
	var wetland_pools_f: Array = group.get("wetland_water_pools", []) as Array
	var oasis_pools_f: Array = group.get("oasis_water_pools", []) as Array
	var site_biome_str: String = str(site.get("biome_id", site.get("biome", town_cfg.get("biome", "wildflower_meadow"))))
	var site_biome_sn := StringName(site_biome_str)
	var roadway_mask: float = FloraPolicy.botanical_density_multiplier(&"active_roadway", site_biome_sn, &"canopy")
	var plaza_mask: float = FloraPolicy.botanical_density_multiplier(&"market_plaza", site_biome_sn, &"canopy")
	var fringe_tree_mult: float = FloraPolicy.botanical_density_multiplier(&"village_fringe_ruin", site_biome_sn, &"canopy")
	var fringe_shrub_mult: float = FloraPolicy.botanical_density_multiplier(&"village_fringe_ruin", site_biome_sn, &"understory")

	var is_spot_clear := func(pt: Vector2, is_tree: bool) -> bool:
		if not _outside.call(pt):
			return false
		if _point_in_wetland_pools(pt, wetland_pools_f, 1.5 if is_tree else 0.5):
			return false
		if _point_in_wetland_pools(pt, oasis_pools_f, 2.2 if is_tree else 1.2):
			return false
		var road_buf: float = 5.8 if is_tree else 4.2
		if roadway_mask <= 0.0 and _near_road(pt, road_buf):
			return false
		if plaza_mask <= 0.0 and sq_enabled and sq_center.is_finite() and pt.distance_to(sq_center) < sq_r + (5.2 if is_tree else 3.4):
			return false
		if is_caravan and pt.distance_to(culvert_world) < 6.5:
			return false
		for bc: Dictionary in bld_checks:
			var pad: float = 4.6 if is_tree else 2.8
			if pt.distance_to(bc["pos"] as Vector2) < float(bc["r"]) + pad:
				return false
		var loc: Vector2 = (pt - center).rotated(-axis_ang)
		for fr: Rect2 in farm_rects:
			if fr.grow(2.5 if is_tree else 1.5).has_point(loc):
				return false
		for cr: Rect2 in crop_rects:
			if cr.grow(2.2 if is_tree else 1.2).has_point(loc):
				return false
		return true

	# Sample terrain with 4-cardinal probes so trees & shrubs embed >= 0.35m on sloped hillsides!
	var probe_embed_y := func(pt: Vector2, probe_r: float, embed_m: float) -> float:
		var g0: Dictionary = sample_ground.call(pt.x, pt.y)
		if bool(g0.get("pending", false)):
			return -INF
		if not Plan.dry_site(g0, 28.0, 0.12):
			return NAN
		var min_y: float = float(g0.height_m)
		for off: Vector2 in [Vector2(probe_r, 0.0), Vector2(-probe_r, 0.0), Vector2(0.0, probe_r), Vector2(0.0, -probe_r)]:
			var gp: Dictionary = sample_ground.call(pt.x + off.x, pt.y + off.y)
			if bool(gp.get("pending", false)):
				return -INF
			if not Plan.dry_site(gp, 31.0, 0.05):
				return NAN
			min_y = minf(min_y, float(gp.height_m))
		return min_y - embed_m

	var species_xforms: Dictionary = {} # asset_id -> {"is_tree": bool, "xforms": Array[Transform3D]}
	var placed_trees: Array[Vector2] = []
	var placed_shrubs: Array[Vector2] = []
	var town_h: int = _hash_i32(int(round(center.x)), int(round(center.y)), _seed_value ^ site_id.hash())
	var phase: float = float(town_h & 0x3ff) * 0.00614

	# 1. Lush clustered village-framing woodland backdrop trees (outer r=38..76m + intimate shade r=26..38m)
	# Modulated by Zone-Aware Botanical Intention Mask (`village_fringe_ruin`) per biome!
	if not tree_pool.is_empty() and fringe_tree_mult > 0.0:
		var tree_slots: int = clampi(int(round(58.0 * clampf(fringe_tree_mult / 0.62, 0.78, 1.12))), 46, 64)
		for ti: int in range(tree_slots):
			var h: int = _hash_i32(ti, town_h, 0x62a9)
			var ang: float = (float(ti) / float(tree_slots)) * TAU + (float((h >> 3) % 100) * 0.0008 - 0.04)
			var grove_wave: float = 0.5 + 0.5 * sin(ang * 3.0 + phase)
			var is_inner_shade: bool = (ti % 7 == 0)
			var rad: float
			if is_inner_shade:
				rad = 26.5 + float((h >> 7) % 100) * 0.11
			else:
				rad = lerpf(40.0, 74.0, float((h >> 7) % 100) * 0.01) - grove_wave * 5.5
			var pt: Vector2 = center + Vector2(cos(ang), sin(ang)) * rad
			if not is_spot_clear.call(pt, true):
				continue
			var too_close: bool = false
			for prev_t: Vector2 in placed_trees:
				if pt.distance_to(prev_t) < 5.0:
					too_close = true
					break
			if too_close:
				continue
			var py: float = probe_embed_y.call(pt, 1.35, 0.38)
			if py == -INF:
				return false
			if not is_finite(py):
				continue
			placed_trees.append(pt)
			var tid: String = tree_pool[posmod((h >> 12) + ti, tree_pool.size())]
			var yaw_t: float = float((h >> 5) % 360) * PI / 180.0
			var sc_t: float = 0.96 + float((h >> 16) % 36) * 0.01
			var xf := Transform3D(Basis(Vector3.UP, yaw_t).scaled(Vector3.ONE * sc_t), Vector3(pt.x, py, pt.y))
			if not species_xforms.has(tid):
				species_xforms[tid] = {"is_tree": true, "xforms": [] as Array[Transform3D]}
			(species_xforms[tid]["xforms"] as Array[Transform3D]).append(xf)

	# 2. Dense hedgerow shrubs & mossy woodland boulders tucked beneath the backdrop trees & orchard edges
	if not shrub_pool.is_empty() and fringe_shrub_mult > 0.0:
		var shrub_slots: int = clampi(int(round(44.0 * clampf(fringe_shrub_mult / 0.68, 0.85, 1.12))), 38, 50)
		for si: int in range(shrub_slots):
			var h: int = _hash_i32(si, town_h ^ 0x19d3, 0x41c7)
			var pt: Vector2
			if si < placed_trees.size():
				# Nestle hedgerows & ferns organically near backdrop tree bases
				var base_t: Vector2 = placed_trees[si]
				var sang: float = float((h >> 4) % 360) * PI / 180.0
				pt = base_t + Vector2(cos(sang), sin(sang)) * (2.6 + float((h >> 10) % 24) * 0.1)
			else:
				var ang: float = (float(si) / float(shrub_slots)) * TAU + float((h >> 3) % 60) * 0.002
				var rad: float = 34.0 + float((h >> 8) % 380) * 0.1
				pt = center + Vector2(cos(ang), sin(ang)) * rad
			if not is_spot_clear.call(pt, false):
				continue
			var too_close_s: bool = false
			for prev_s: Vector2 in placed_shrubs:
				if pt.distance_to(prev_s) < 2.6:
					too_close_s = true
					break
			if too_close_s:
				continue
			var sy: float = probe_embed_y.call(pt, 0.85, 0.24)
			if sy == -INF:
				return false
			if not is_finite(sy):
				continue
			placed_shrubs.append(pt)
			var sid_pick: String = shrub_pool[posmod((h >> 13) + si, shrub_pool.size())]
			var yaw_s: float = float((h >> 6) % 360) * PI / 180.0
			var sc_s: float = 0.92 + float((h >> 17) % 32) * 0.01
			var xf_s := Transform3D(Basis(Vector3.UP, yaw_s).scaled(Vector3.ONE * sc_s), Vector3(pt.x, sy, pt.y))
			if not species_xforms.has(sid_pick):
				species_xforms[sid_pick] = {"is_tree": false, "xforms": [] as Array[Transform3D]}
			(species_xforms[sid_pick]["xforms"] as Array[Transform3D]).append(xf_s)

	# 3. Ring Mistfen's wetland water pool banks with lush reed/cattail/fern shoreline clusters!
	if not wetland_pools_f.is_empty() and not shrub_pool.is_empty():
		var reed_pool: Array[String] = []
		for rcand: String in ["c5_flr_streamside_cattail_reed_bed", "eco_can_cattail_sedge_reed_clump", "c1_flora_mistfen_glow_cattail_reed"]:
			if _is_verified_catalog_asset(rcand) and bool(_hydrator.call("has_formal_asset", rcand)):
				reed_pool.append(rcand)
		if reed_pool.is_empty():
			reed_pool = shrub_pool
		for p_i: int in range(wetland_pools_f.size()):
			var pd: Dictionary = wetland_pools_f[p_i] as Dictionary
			var p_ctr: Vector2 = pd.get("center", Vector2.INF) as Vector2
			if not p_ctr.is_finite():
				continue
			var prx: float = float(pd.get("rx", 6.5))
			var prz: float = float(pd.get("rz", 5.5))
			var pang: float = float(pd.get("angle", 0.0))
			var p_wy: float = float(pd.get("water_y", 0.0))
			for ri: int in range(10):
				var rang: float = float(ri) * (TAU / 10.0) + float(p_i) * 0.31
				var off_l := Vector2(cos(rang) * (prx + 1.25), sin(rang) * (prz + 1.25))
				var rpt: Vector2 = p_ctr + off_l.rotated(pang)
				if not _outside.call(rpt) or _near_road(rpt, 2.2):
					continue
				var near_b_r: bool = false
				for bc: Dictionary in bld_checks:
					if rpt.distance_to(bc["pos"] as Vector2) < float(bc["r"]) + 1.8:
						near_b_r = true
						break
				if near_b_r:
					continue
				var ry: float = probe_embed_y.call(rpt, 0.55, 0.16)
				if ry == -INF:
					return false
				if not is_finite(ry):
					continue
				var reed_y: float = maxf(ry, p_wy - 0.10)
				var rh: int = _hash_i32(p_i * 31 + ri, town_h, 0x51a7)
				var rid: String = reed_pool[posmod(rh + ri, reed_pool.size())]
				var yaw_r: float = float((rh >> 4) % 360) * PI / 180.0
				var sc_r: float = 0.94 + float((rh >> 11) % 30) * 0.01
				var xf_r := Transform3D(Basis(Vector3.UP, yaw_r).scaled(Vector3.ONE * sc_r), Vector3(rpt.x, reed_y, rpt.y))
				if not species_xforms.has(rid):
					species_xforms[rid] = {"is_tree": false, "xforms": [] as Array[Transform3D]}
				(species_xforms[rid]["xforms"] as Array[Transform3D]).append(xf_r)

	# 4. Frame terracotta_canyon oasis spring pools with date palms, reeds & tamarisk, and frame the
	#    settlement perimeter with sandstone boulders & arid scrub clumps!
	if not oasis_pools_f.is_empty():
		var oasis_flora_pool: Array[String] = []
		for ocand: String in ["eco_can_cattail_sedge_reed_clump", "c5_flr_streamside_cattail_reed_bed", "c10_dsv_desert_tamarisk_thicket"]:
			if _is_verified_catalog_asset(ocand) and bool(_hydrator.call("has_formal_asset", ocand)):
				oasis_flora_pool.append(ocand)
		var oasis_palm_pool: Array[String] = []
		for pcand: String in ["c10_dsv_fruiting_date_palm_clump", "c10_dsv_twisted_golden_poplar"]:
			if _is_verified_catalog_asset(pcand) and bool(_hydrator.call("has_formal_asset", pcand)):
				oasis_palm_pool.append(pcand)
		for op_i: int in range(oasis_pools_f.size()):
			var opd: Dictionary = oasis_pools_f[op_i] as Dictionary
			var op_ctr: Vector2 = opd.get("center", Vector2.INF) as Vector2
			if not op_ctr.is_finite():
				continue
			var orx: float = float(opd.get("rx", 5.2))
			var orz: float = float(opd.get("rz", 2.6))
			var oang: float = float(opd.get("angle", 0.0))
			var owy: float = float(opd.get("water_y", 0.0))
			if not oasis_flora_pool.is_empty():
				for ri: int in range(8):
					var rang: float = float(ri) * (TAU / 8.0) + 0.22
					var rpt: Vector2 = op_ctr + Vector2(cos(rang) * (orx + 1.15), sin(rang) * (orz + 1.15)).rotated(oang)
					if not _outside.call(rpt) or _near_road(rpt, 1.8):
						continue
					if sq_center.is_finite() and rpt.distance_to(sq_center) < 3.1:
						continue
					var ry: float = probe_embed_y.call(rpt, 0.45, 0.14)
					if ry == -INF:
						return false
					if not is_finite(ry):
						continue
					var rh: int = _hash_i32(op_i * 19 + ri, town_h, 0x4b21)
					var rid: String = oasis_flora_pool[posmod(rh + ri, oasis_flora_pool.size())]
					var xf_or := Transform3D(Basis(Vector3.UP, float((rh >> 3) % 360) * PI / 180.0).scaled(Vector3.ONE * (0.72 + float((rh >> 10) % 22) * 0.01)), Vector3(rpt.x, maxf(ry, owy - 0.12), rpt.y))
					if not species_xforms.has(rid):
						species_xforms[rid] = {"is_tree": false, "xforms": [] as Array[Transform3D]}
					(species_xforms[rid]["xforms"] as Array[Transform3D]).append(xf_or)
			if not oasis_palm_pool.is_empty():
				var palm_angs: Array[float] = [0.18, PI - 0.18, PI + 0.24, -0.24]
				for pi_o: int in range(palm_angs.size()):
					var pang_o: float = palm_angs[pi_o]
					var ppt: Vector2 = op_ctr + Vector2(cos(pang_o) * (orx + 1.85), sin(pang_o) * (orz + 1.15)).rotated(oang)
					if not _outside.call(ppt) or _near_road(ppt, 2.2):
						continue
					if sq_center.is_finite() and ppt.distance_to(sq_center) < 3.4:
						continue
					var near_b_o: bool = false
					for bc: Dictionary in bld_checks:
						if ppt.distance_to(bc["pos"] as Vector2) < float(bc["r"]) + 2.2:
							near_b_o = true
							break
					if near_b_o:
						continue
					var py_o: float = probe_embed_y.call(ppt, 0.75, 0.24)
					if py_o == -INF:
						return false
					if not is_finite(py_o):
						continue
					var ph_o: int = _hash_i32(op_i * 41 + pi_o, town_h, 0x7a13)
					var pid_o: String = oasis_palm_pool[posmod(pi_o, oasis_palm_pool.size())]
					var xf_op := Transform3D(Basis(Vector3.UP, float((ph_o >> 4) % 360) * PI / 180.0).scaled(Vector3.ONE * (0.94 + float((ph_o >> 11) % 24) * 0.01)), Vector3(ppt.x, py_o, ppt.y))
					if not species_xforms.has(pid_o):
						species_xforms[pid_o] = {"is_tree": true, "xforms": [] as Array[Transform3D]}
					(species_xforms[pid_o]["xforms"] as Array[Transform3D]).append(xf_op)

	if site_biome_str == "terracotta_canyon" or str(group.get("town_topology", "")) == "canyon_caravanserai_court":
		var canyon_boulder_pool: Array[String] = []
		for bcand: String in [
			"c10_dsv_ochre_stepped_mesa_rock",
			"c10_dsv_weathered_sandstone_butte",
			"c10_dsv_wind_honeycomb_tafoni",
			"c10_dsv_rust_banded_strata_wall",
			"c10_dsv_hematite_vein_outcrop",
		]:
			if _is_verified_catalog_asset(bcand) and bool(_hydrator.call("has_formal_asset", bcand)):
				canyon_boulder_pool.append(bcand)
		var canyon_scrub_pool: Array[String] = []
		for scand: String in [
			"c10_dsv_desert_tamarisk_thicket",
			"c10_dsv_camelthorn_scrub_patch",
			"eco_can_steppe_sagebrush_tussock_group",
			"eco_can_juniper_low_rock_shrub",
		]:
			if _is_verified_catalog_asset(scand) and bool(_hydrator.call("has_formal_asset", scand)):
				canyon_scrub_pool.append(scand)
		if not canyon_boulder_pool.is_empty():
			for bi_c: int in range(16):
				var bh_c: int = _hash_i32(bi_c, town_h ^ 0x3f29, 0x5c17)
				var bang: float = float(bi_c) * (TAU / 16.0) + float((bh_c >> 3) % 40) * 0.004 - 0.08
				var brad: float = lerpf(36.0, 58.0, float((bh_c >> 8) % 100) * 0.01)
				var bpt: Vector2 = center + Vector2(cos(bang), sin(bang)) * brad
				if not is_spot_clear.call(bpt, true):
					continue
				var by_c: float = probe_embed_y.call(bpt, 1.4, 0.45)
				if by_c == -INF:
					return false
				if not is_finite(by_c):
					continue
				var bid_c: String = canyon_boulder_pool[posmod(bh_c + bi_c, canyon_boulder_pool.size())]
				var bsc: float = 0.85 + float((bh_c >> 13) % 48) * 0.01
				var xf_bc := Transform3D(Basis(Vector3.UP, float((bh_c >> 5) % 360) * PI / 180.0).scaled(Vector3.ONE * bsc), Vector3(bpt.x, by_c, bpt.y))
				if not species_xforms.has(bid_c):
					species_xforms[bid_c] = {"is_tree": false, "xforms": [] as Array[Transform3D]}
				(species_xforms[bid_c]["xforms"] as Array[Transform3D]).append(xf_bc)
				# Tuck 1-2 arid scrub clumps right at the base of each sandstone boulder
				if not canyon_scrub_pool.is_empty():
					for sub_i: int in range(2):
						var sh_c: int = _hash_i32(bi_c * 7 + sub_i, town_h, 0x91e3)
						var sang_c: float = float((sh_c >> 4) % 360) * PI / 180.0
						var spt_c: Vector2 = bpt + Vector2(cos(sang_c), sin(sang_c)) * (2.2 + float((sh_c >> 10) % 18) * 0.1)
						if not is_spot_clear.call(spt_c, false):
							continue
						var sy_c: float = probe_embed_y.call(spt_c, 0.65, 0.20)
						if sy_c == -INF:
							return false
						if not is_finite(sy_c):
							continue
						var sid_c: String = canyon_scrub_pool[posmod(sh_c + sub_i, canyon_scrub_pool.size())]
						var xf_sc := Transform3D(Basis(Vector3.UP, float((sh_c >> 6) % 360) * PI / 180.0).scaled(Vector3.ONE * (0.90 + float((sh_c >> 12) % 30) * 0.01)), Vector3(spt_c.x, sy_c, spt_c.y))
						if not species_xforms.has(sid_c):
							species_xforms[sid_c] = {"is_tree": false, "xforms": [] as Array[Transform3D]}
						(species_xforms[sid_c]["xforms"] as Array[Transform3D]).append(xf_sc)

	if species_xforms.is_empty():
		group["town_backdrop_trees"] = 0
		group["town_backdrop_shrubs"] = 0
		_refresh_town_infra_summary(group)
		return true

	var fol_root := Node3D.new()
	fol_root.name = "VillageBackdropFoliage"
	fol_root.set_meta("regional_role", "town_backdrop_foliage")
	fol_root.set_meta("entry_id", "town_backdrop_foliage_%s" % site_id)
	fol_root.set_meta("town_id", site_id)
	fol_root.set_meta("hydrated_from", "catalog")
	fol_root.set_meta("fallback_resolved", false)

	var sorted_species: Array[String] = []
	for k_v: Variant in species_xforms.keys():
		sorted_species.append(str(k_v))
	sorted_species.sort()

	var batch_count: int = 0
	var mounted_trees: int = 0
	var mounted_shrubs: int = 0
	for aid: String in sorted_species:
		var rec: Dictionary = species_xforms[aid] as Dictionary
		var is_tree: bool = bool(rec["is_tree"])
		var xforms: Array[Transform3D] = rec["xforms"] as Array[Transform3D]
		if xforms.is_empty():
			continue
		var extracted: Dictionary = _extract_backdrop_lod_parts(aid, 1)
		var raw_parts: Variant = extracted.get("parts", [])
		if not bool(extracted.get("ok", false)) or not (raw_parts is Array) or (raw_parts as Array).is_empty():
			continue
		var any_part_ok: bool = false
		for p_idx: int in range((raw_parts as Array).size()):
			var rp_v: Variant = (raw_parts as Array)[p_idx]
			if not (rp_v is Dictionary):
				continue
			var rp: Dictionary = rp_v as Dictionary
			var mesh_res: Mesh = rp.get("mesh", null) as Mesh
			if mesh_res == null or mesh_res.get_surface_count() == 0:
				continue
			var local_xf: Transform3D = rp.get("local_xform", Transform3D.IDENTITY) as Transform3D
			var mat_res: Material = rp.get("material", null) as Material
			var mm := MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			mm.mesh = mesh_res
			mm.instance_count = xforms.size()
			mm.visible_instance_count = xforms.size()
			var mesh_aabb: AABB = mesh_res.get_aabb()
			var union_aabb := AABB()
			var packed_12 := PackedFloat32Array()
			packed_12.resize(xforms.size() * 12)
			for i: int in range(xforms.size()):
				var inst_xf: Transform3D = xforms[i] * local_xf
				mm.set_instance_transform(i, inst_xf)
				var inst_aabb: AABB = _xform_aabb_local_box(inst_xf, mesh_aabb)
				union_aabb = inst_aabb if i == 0 else union_aabb.merge(inst_aabb)
				var o: int = i * 12
				packed_12[o + 0] = inst_xf.basis.x.x
				packed_12[o + 1] = inst_xf.basis.x.y
				packed_12[o + 2] = inst_xf.basis.x.z
				packed_12[o + 3] = inst_xf.basis.y.x
				packed_12[o + 4] = inst_xf.basis.y.y
				packed_12[o + 5] = inst_xf.basis.y.z
				packed_12[o + 6] = inst_xf.basis.z.x
				packed_12[o + 7] = inst_xf.basis.z.y
				packed_12[o + 8] = inst_xf.basis.z.z
				packed_12[o + 9] = inst_xf.origin.x
				packed_12[o + 10] = inst_xf.origin.y
				packed_12[o + 11] = inst_xf.origin.z
			mm.custom_aabb = union_aabb
			var mmi := MultiMeshInstance3D.new()
			mmi.name = "MM_Backdrop_%s_%d" % [aid, p_idx]
			mmi.multimesh = mm
			mmi.custom_aabb = union_aabb
			mmi.visibility_range_begin = 0.0
			mmi.visibility_range_end = 240.0 if is_tree else 140.0
			mmi.visibility_range_end_margin = 16.0 if is_tree else 14.0
			mmi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
			mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			if mat_res != null:
				mmi.material_override = mat_res
			mmi.set_meta("entry_id", aid)
			mmi.set_meta("hydrated_from", "catalog")
			mmi.set_meta("mesh_source", "town_backdrop_foliage")
			mmi.set_meta("regional_role", "town_backdrop_tree" if is_tree else "town_backdrop_shrub")
			mmi.set_meta("instanced_count", xforms.size())
			mmi.set_meta("instance_transforms_12", packed_12)
			fol_root.add_child(mmi)
			batch_count += 1
			any_part_ok = true
		if any_part_ok:
			if is_tree:
				mounted_trees += xforms.size()
			else:
				mounted_shrubs += xforms.size()

	if batch_count == 0:
		fol_root.free()
		group["town_backdrop_trees"] = 0
		group["town_backdrop_shrubs"] = 0
		_refresh_town_infra_summary(group)
		return true

	fol_root.set_meta("backdrop_tree_count", mounted_trees)
	fol_root.set_meta("backdrop_shrub_count", mounted_shrubs)
	fol_root.set_meta("backdrop_batch_count", batch_count)
	group.root.add_child(fol_root)
	job.node = fol_root
	group["town_backdrop_trees"] = mounted_trees
	group["town_backdrop_shrubs"] = mounted_shrubs
	_refresh_town_infra_summary(group)
	_visibility(fol_root)
	return true


func _extract_backdrop_lod_parts(aid: String, target_lod: int = 1) -> Dictionary:
	# Village backdrop ring trees sit 40-74m from town centers; using LOD1 cuts
	# triangle count ~7x vs LOD0 while preserving full sculpted voxel silhouettes.
	if target_lod > 0 and _hydrator != null and _hydrator.has_method("hydrate_asset"):
		var hres_v: Variant = _hydrator.call("hydrate_asset", aid, null, Transform3D.IDENTITY, {
			"collision": false,
			"as_creature": false,
			"node_name": "MMBackdropExtract_%s" % aid,
		})
		if hres_v is Dictionary:
			var hres: Dictionary = hres_v as Dictionary
			var root_node: Node3D = hres.get("node", null) as Node3D
			var lod_nodes_v: Variant = hres.get("lod_nodes", {})
			var lod_parts: Array[Dictionary] = []
			if root_node != null and lod_nodes_v is Dictionary:
				var lod_nodes: Dictionary = lod_nodes_v as Dictionary
				var chosen: Array = lod_nodes.get(target_lod, []) as Array
				if not chosen.is_empty():
					var visited_ids: Dictionary = {}
					for ln_v: Variant in chosen:
						if ln_v is Node3D and is_instance_valid(ln_v):
							var rel_xf: Transform3D = _backdrop_relative_xform(root_node, ln_v as Node3D)
							_collect_backdrop_mesh_parts(ln_v as Node3D, rel_xf, lod_parts, visited_ids)
			if root_node != null and is_instance_valid(root_node):
				root_node.free()
			if not lod_parts.is_empty():
				return {"ok": true, "parts": lod_parts}
	return _hydrator.call("extract_multimesh_parts", aid) as Dictionary


static func _backdrop_relative_xform(ancestor: Node3D, node: Node3D) -> Transform3D:
	var chain: Array[Transform3D] = []
	var cur: Node = node
	while cur != null and cur != ancestor:
		if cur is Node3D:
			chain.append((cur as Node3D).transform)
		cur = cur.get_parent()
	var xf := Transform3D.IDENTITY
	for i: int in range(chain.size() - 1, -1, -1):
		xf = xf * chain[i]
	return xf


static func _collect_backdrop_mesh_parts(
	node: Node,
	acc_xf: Transform3D,
	out_parts: Array[Dictionary],
	visited_ids: Dictionary = {}
) -> void:
	var nid: int = node.get_instance_id()
	if visited_ids.has(nid):
		return
	visited_ids[nid] = true
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var mesh_out: Mesh = mi.mesh
			var sc: int = mesh_out.get_surface_count()
			var mat_override: Material = mi.material_override
			if mat_override == null:
				var needs_dup: bool = false
				for si: int in range(sc):
					if mi.get_active_material(si) != mesh_out.surface_get_material(si):
						needs_dup = true
						break
				if needs_dup:
					mesh_out = mesh_out.duplicate(false)
					for si: int in range(sc):
						var am: Material = mi.get_active_material(si)
						if am != null:
							mesh_out.surface_set_material(si, am)
			out_parts.append({
				"mesh": mesh_out,
				"local_xform": acc_xf,
				"material": mat_override,
			})
	for ch: Node in node.get_children():
		var next_xf: Transform3D = acc_xf * (ch as Node3D).transform if ch is Node3D else acc_xf
		_collect_backdrop_mesh_parts(ch, next_xf, out_parts, visited_ids)


# ============================================================================
# WP-A5: Rust Terraced Villages V2 Stepped Ground Spine & Road-Verge Clusters
# ============================================================================

func _get_settlement_terrace_data(sid: String) -> Dictionary:
	if sid.is_empty():
		return {}
	if _settlement_terrace_cache.has(sid):
		return _settlement_terrace_cache[sid] as Dictionary
	if _settlement_node == null or not is_instance_valid(_settlement_node):
		return {}
	if not _settlement_node.has_method("get_settlement_terrace_json"):
		return {}
	var raw_json: String = str(_settlement_node.call("get_settlement_terrace_json", sid))
	var bands: Array[Dictionary] = TerracePlan.bands_from_settlement(raw_json)
	var parsed: Variant = JSON.parse_string(raw_json)
	var terracing: Dictionary = {}
	if parsed is Dictionary:
		var tv: Variant = (parsed as Dictionary).get("terracing", {})
		if tv is Dictionary:
			terracing = tv as Dictionary
	var entry: Dictionary = {
		"raw_json": raw_json,
		"terracing": terracing,
		"bands": bands,
	}
	_settlement_terrace_cache[sid] = entry
	return entry


## Zero-SurfaceTool V2 stepped terrace ground builder used when WP-0's
## TerrainMeshUploader.build_ground_arrays() stub returns empty arrays.
## Emits pre-quantized V2 stepped terrace top pads, coursed-ashlar retaining
## riser faces (triplanar wall mode), and grounded outer skirt aprons.
static func _build_v2_terrace_arrays_from_grid(
	req: Dictionary,
	natural_heights: PackedFloat32Array,
	biome_id: String
) -> Array:
	var heights: PackedFloat32Array = req.get("heights", PackedFloat32Array()) as PackedFloat32Array
	var kits: PackedByteArray = req.get("kits", PackedByteArray()) as PackedByteArray
	var mask: PackedByteArray = req.get("mask", PackedByteArray()) as PackedByteArray
	var nx: int = int(req.get("nx", 0))
	var nz: int = int(req.get("nz", 0))
	var cell_m: float = maxf(float(req.get("cell_m", 2.0)), 0.5)
	var origin: Vector2 = req.get("origin", Vector2.ZERO) as Vector2
	var step_m: float = maxf(float(req.get("step_m", 0.5)), 0.0625)
	var pre_quantized: bool = bool(req.get("pre_quantized", true))
	var skirt_m: float = maxf(float(req.get("skirt_m", 1.5)), 0.45)
	if nx <= 0 or nz <= 0 or heights.size() < nx * nz:
		return []

	var pal: Dictionary = _plinth_stone_palette(biome_id)
	var col_riser: Color = pal["wall"] as Color
	var col_foot: Color = pal["foot"] as Color
	var earth_pal: Dictionary = _footpath_biome_palette(biome_id)
	var col_pad: Color = (earth_pal["tread"] as Color).lerp(Color(0.68, 0.65, 0.59, 1.0), 0.35)
	var col_skirt: Color = earth_pal["skirt"] as Color
	var nat_kit: float = float(_biome_natural_kit_id(biome_id))
	var b_low_t: String = biome_id.to_lower()
	var t_lith_code: float = (1.0 / 7.0) if (b_low_t == "basalt_gorge" or b_low_t.contains("volcan") or b_low_t.contains("basalt")) else (
		(4.0 / 7.0) if (b_low_t == "terracotta_canyon" or b_low_t.contains("canyon")) else (
			(2.0 / 7.0) if b_low_t == "alpine_snowpeak" else 0.0
		)
	)
	var t_c0_top := Vector4(t_lith_code, 0.0, 0.0, 0.45)
	var t_c0_side := Vector4(t_lith_code, 0.0, 1.0, 0.30)
	var kit_riser := Vector2(V2_KIT_ASHLAR, V2_KIT_CURB_STONE)
	var kit_skirt := Vector2(nat_kit, V2_KIT_ROCK)
	var acc := V2SurfaceAcc.new()

	var eff_h := PackedFloat32Array()
	eff_h.resize(nx * nz)
	for i: int in range(nx * nz):
		var h: float = heights[i]
		var nh: float = natural_heights[i] if i < natural_heights.size() else h
		var qh: float = h if pre_quantized else MeshUploader.visual_height(h, step_m)
		var diff_w: float = clampf(absf(qh - nh) / 0.14, 0.0, 1.0)
		eff_h[i] = qh + lerpf(-0.02, 0.024, diff_w)

	var half_c: float = cell_m * 0.5
	for iz: int in range(nz):
		var wz: float = origin.y + float(iz) * cell_m
		var z0: float = wz - half_c
		var z1: float = wz + half_c
		for ix: int in range(nx):
			var idx: int = iz * nx + ix
			if idx < mask.size() and mask[idx] == 0:
				continue
			var wx: float = origin.x + float(ix) * cell_m
			var x0: float = wx - half_c
			var x1: float = wx + half_c
			var yh: float = eff_h[idx]
			var nat_y: float = natural_heights[idx] if idx < natural_heights.size() else yh
			var k_prim: float = float(kits[idx]) if idx < kits.size() else nat_kit
			var is_nat_cell: bool = int(k_prim) == int(nat_kit)
			var top_kit := Vector2(k_prim, nat_kit)
			var top_col: Color = col_skirt if is_nat_cell else col_pad
			var top_sem: Vector4 = Vector4(0.65, 0.10, 0.25, 0.0) if is_nat_cell else Vector4(0.0, 0.25, 0.35, 0.40)
			_v2_push_quad(
				acc,
				Vector3(x0, yh, z0), Vector3(x1, yh, z0),
				Vector3(x1, yh, z1), Vector3(x0, yh, z1),
				top_col, top_kit, Vector3.UP, top_sem, t_c0_top, 0.22
			)

			# Vertical retaining risers against neighbor cells or grounded outer skirt drops
			var dirs: Array = [
				[1, 0, Vector3(x1, 0.0, z1), Vector3(x1, 0.0, z0), Vector3.RIGHT],
				[-1, 0, Vector3(x0, 0.0, z0), Vector3(x0, 0.0, z1), Vector3.LEFT],
				[0, 1, Vector3(x0, 0.0, z1), Vector3(x1, 0.0, z1), Vector3.BACK],
				[0, -1, Vector3(x1, 0.0, z0), Vector3(x0, 0.0, z0), Vector3.FORWARD],
			]
			for d_v: Variant in dirs:
				var d: Array = d_v as Array
				var nx_i: int = ix + int(d[0])
				var nz_i: int = iz + int(d[1])
				var p_a: Vector3 = d[2] as Vector3
				var p_b: Vector3 = d[3] as Vector3
				var face_n: Vector3 = d[4] as Vector3
				var in_bounds: bool = nx_i >= 0 and nx_i < nx and nz_i >= 0 and nz_i < nz
				var n_masked: bool = false
				var n_y: float = nat_y - skirt_m
				if in_bounds:
					var n_idx: int = nz_i * nx + nx_i
					n_masked = n_idx >= mask.size() or mask[n_idx] != 0
					if n_masked:
						n_y = eff_h[n_idx]
					else:
						var n_nat: float = natural_heights[n_idx] if n_idx < natural_heights.size() else nat_y
						n_y = minf(yh, n_nat) - skirt_m
				else:
					n_y = minf(yh, nat_y) - skirt_m
				if not n_masked:
					_v2_push_quad(
						acc,
						Vector3(p_a.x, yh, p_a.z), Vector3(p_b.x, yh, p_b.z),
						Vector3(p_b.x, n_y, p_b.z), Vector3(p_a.x, n_y, p_a.z),
						col_foot if not is_nat_cell else col_skirt.darkened(0.08),
						kit_riser if not is_nat_cell else kit_skirt,
						face_n, Vector4(0.0, 0.85, 0.0, 0.15), t_c0_side, 0.20
					)
				elif yh > n_y + 0.04:
					_v2_push_quad(
						acc,
						Vector3(p_a.x, yh, p_a.z), Vector3(p_b.x, yh, p_b.z),
						Vector3(p_b.x, n_y, p_b.z), Vector3(p_a.x, n_y, p_a.z),
						col_riser, kit_riser, face_n,
						Vector4(0.0, 0.85, 0.0, 0.15), t_c0_side, 0.18
					)
	return _v2_to_arrays(acc)


## Builds one V2 stepped terraced ground mesh for a Rust-terraced settlement
## using live Relief V5 natural_heights so contour skirts blend with zero cliff seams.
func build_settlement_terrace_ground(
	sid: String,
	center: Vector2,
	biome_id: String,
	sample_ground: Callable,
	occupied: Array = []
) -> Dictionary:
	var tdata: Dictionary = _get_settlement_terrace_data(sid)
	if tdata.is_empty():
		return {"ok": true, "pending": false, "node": null, "bands": 0, "infill_count": 0}
	var bands: Array[Dictionary] = tdata.get("bands", []) as Array[Dictionary]
	if bands.is_empty():
		return {"ok": true, "pending": false, "node": null, "bands": 0, "infill_count": 0}
	if _settlement_node == null or not is_instance_valid(_settlement_node) \
			or not _settlement_node.has_method("sample_terraced_elevation_grid"):
		return {"ok": true, "pending": false, "node": null, "bands": bands.size(), "infill_count": 0}

	var ground_cfg: Dictionary = WorldgenConfig.get_section("ground")
	var lod_steps: Dictionary = ground_cfg.get("lod_step_m", {}) as Dictionary
	var terraces_cfg: Dictionary = WorldgenConfig.get_section("terraces")
	var terracing: Dictionary = tdata.get("terracing", {}) as Dictionary
	var step_m: float = float(terracing.get("terrace_step_m", lod_steps.get("near", 0.5)))
	if not is_finite(step_m) or step_m <= 0.0:
		step_m = 0.5
	var skirt_m: float = float(ground_cfg.get("default_skirt_m", 1.5))
	var default_cell: float = maxf(float(ground_cfg.get("default_cell_m", 1.0)), 1.0)

	# Compute tight world bounding box covering all Rust terrace pads + contour skirts
	var min_x: float = INF
	var max_x: float = -INF
	var min_z: float = INF
	var max_z: float = -INF
	var pad_records: Array[Dictionary] = []
	for b: Dictionary in bands:
		var c_arr: Variant = b.get("center", null)
		if not (c_arr is Array) or (c_arr as Array).size() < 2:
			continue
		var px: float = float((c_arr as Array)[0])
		var pz: float = float((c_arr as Array)[1])
		var he_v: Variant = b.get("half_extent", [6.0, 6.0])
		var hx: float = float((he_v as Array)[0]) if (he_v is Array and (he_v as Array).size() >= 2) else 6.0
		var hz: float = float((he_v as Array)[1]) if (he_v is Array and (he_v as Array).size() >= 2) else 6.0
		var bm: float = maxf(float(b.get("blend_margin_m", 3.0)), 1.0)
		var br: float = sqrt(hx * hx + hz * hz)
		var reach: float = br + bm + 2.0
		min_x = minf(min_x, px - reach)
		max_x = maxf(max_x, px + reach)
		min_z = minf(min_z, pz - reach)
		max_z = maxf(max_z, pz + reach)
		pad_records.append({
			"center": Vector2(px, pz),
			"br": br,
			"reach": br + bm,
			"role": str(b.get("role", "building")),
		})
	if pad_records.is_empty() or not is_finite(min_x):
		return {"ok": true, "pending": false, "node": null, "bands": bands.size(), "infill_count": 0}

	var span_x: float = minf(max_x - min_x, 160.0)
	var span_z: float = minf(max_z - min_z, 160.0)
	var mid_box := Vector2((min_x + max_x) * 0.5, (min_z + max_z) * 0.5)
	min_x = mid_box.x - span_x * 0.5
	min_z = mid_box.y - span_z * 0.5
	var cell_m: float = maxf(default_cell, ceil(maxf(span_x, span_z) / 36.0))
	var nx: int = clampi(int(ceil(span_x / cell_m)) + 1, 4, 42)
	var nz: int = clampi(int(ceil(span_z / cell_m)) + 1, 4, 42)
	var total: int = nx * nz

	# Datum-shift guard for synthetic tests whose flat/sloped ground differs from Rust's macro heightfield
	var g_center: Dictionary = sample_ground.call(center.x, center.y)
	if bool(g_center.get("pending", false)):
		return {"ok": false, "pending": true, "node": null, "bands": bands.size(), "infill_count": 0}
	var center_nat_y: float = float(g_center.get("height_m", NAN))
	var rust_center_y: float = float(terracing.get("center_elevation_m", NAN))
	var datum_shift: float = 0.0
	if is_finite(center_nat_y) and is_finite(rust_center_y) and absf(center_nat_y - rust_center_y) > 6.0:
		datum_shift = center_nat_y - rust_center_y

	var natural_heights := PackedFloat32Array()
	natural_heights.resize(total)
	var rust_natural_heights := PackedFloat32Array()
	rust_natural_heights.resize(total)
	var dry_flags := PackedByteArray()
	dry_flags.resize(total)
	var fallback_y: float = center_nat_y if is_finite(center_nat_y) else (rust_center_y if is_finite(rust_center_y) else 0.0)

	for iz: int in range(nz):
		var wz: float = min_z + float(iz) * cell_m
		var row_off: int = iz * nx
		for ix: int in range(nx):
			var idx: int = row_off + ix
			var wx: float = min_x + float(ix) * cell_m
			var g: Dictionary = sample_ground.call(wx, wz)
			if bool(g.get("pending", false)):
				return {"ok": false, "pending": true, "node": null, "bands": bands.size(), "infill_count": 0}
			var hy: float = float(g.get("height_m", fallback_y))
			if not is_finite(hy):
				hy = fallback_y
			natural_heights[idx] = hy
			rust_natural_heights[idx] = hy - datum_shift
			dry_flags[idx] = 1 if (_outside.call(Vector2(wx, wz)) and Plan.dry_site(g, 36.0, 0.04)) else 0

	var terraced_heights: PackedFloat32Array = _settlement_node.call(
		"sample_terraced_elevation_grid",
		min_x,
		min_z,
		cell_m,
		nx,
		nz,
		rust_natural_heights
	) as PackedFloat32Array
	if terraced_heights.size() != total:
		return {"ok": true, "pending": false, "node": null, "bands": bands.size(), "infill_count": 0}
	if datum_shift != 0.0:
		for i: int in range(total):
			terraced_heights[i] += datum_shift

	var is_frost_terrace: bool = _is_above_alpine_snowline(fallback_y, biome_id)
	var nat_kit_i: int = int(V2_KIT_SCREE) if is_frost_terrace else _biome_natural_kit_id(biome_id)
	var kits := PackedByteArray()
	kits.resize(total)
	var mask := PackedByteArray()
	mask.resize(total)
	var active_cells: int = 0

	for iz: int in range(nz):
		var wz: float = min_z + float(iz) * cell_m
		var row_off: int = iz * nx
		for ix: int in range(nx):
			var idx: int = row_off + ix
			if dry_flags[idx] == 0:
				mask[idx] = 0
				kits[idx] = nat_kit_i
				continue
			var wp := Vector2(min_x + float(ix) * cell_m, wz)
			var delta_y: float = absf(terraced_heights[idx] - natural_heights[idx])
			var chosen_kit: int = nat_kit_i
			var in_terrace: bool = delta_y > 0.025
			for pr: Dictionary in pad_records:
				var d_pad: float = wp.distance_to(pr["center"] as Vector2)
				if d_pad <= float(pr["br"]) + cell_m * 0.35:
					in_terrace = true
					var prole: String = str(pr["role"]).to_lower()
					if prole.find("agri") >= 0 or prole.find("crop") >= 0 or prole.find("farm") >= 0:
						chosen_kit = int(V2_KIT_SCREE) if is_frost_terrace else int(V2_KIT_SOIL)
					elif prole.find("market") >= 0 or prole.find("court") >= 0 or prole.find("plaza") >= 0 or prole.find("well") >= 0:
						chosen_kit = int(V2_KIT_COBBLE)
					else:
						var is_volc_t: bool = biome_id.to_lower() == "basalt_gorge" or biome_id.to_lower().contains("volcan") or biome_id.to_lower().contains("basalt")
						chosen_kit = int(V2_KIT_SIDEWALK_FLAG) if is_frost_terrace else (int(V2_KIT_SCREE) if is_volc_t else int(V2_KIT_BEATEN_DIRT))
					break
				elif d_pad <= float(pr["reach"]) + cell_m * 0.5:
					in_terrace = true
			# Keep GradedRoad carriageway strictly clear of terrace top z-fighting
			if in_terrace and _min_road_edge_distance(wp) < -0.25:
				in_terrace = false
			mask[idx] = 1 if in_terrace else 0
			kits[idx] = chosen_kit
			if in_terrace:
				active_cells += 1

	var resident_ids := PackedStringArray([
		"c8_str_firewood_stack_corner",
		"c10_rdw_shaded_traveler_bench",
		"c10_rdw_night_guide_stone_lantern",
	])
	var max_infill_batches: int = int(terraces_cfg.get("max_infill_batches", 2))
	var infill_slots: Array[Dictionary] = TerracePlan.infill(
		bands,
		occupied,
		resident_ids,
		max_infill_batches,
		_seed_value ^ sid.hash()
	)

	if active_cells == 0:
		return {"ok": true, "pending": false, "node": null, "bands": bands.size(), "infill_count": infill_slots.size()}

	var ground_req: Dictionary = {
		"heights": terraced_heights,
		"nx": nx,
		"nz": nz,
		"cell_m": cell_m,
		"origin": Vector2(min_x, min_z),
		"kits": kits,
		"step_m": step_m,
		"pre_quantized": true,
		"mask": mask,
		"skirt_m": skirt_m,
	}
	var arrays: Array = MeshUploader.build_ground_arrays(ground_req)
	var has_verts: bool = arrays.size() >= Mesh.ARRAY_MAX \
		and arrays[Mesh.ARRAY_VERTEX] is PackedVector3Array \
		and not (arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array).is_empty()
	if not has_verts:
		arrays = _build_v2_terrace_arrays_from_grid(ground_req, natural_heights, biome_id)
	var terrace_mesh: ArrayMesh = MeshUploader.upload_ground_arrays(arrays, GroundMaterial.shared())
	if terrace_mesh == null or terrace_mesh.get_surface_count() == 0:
		return {"ok": true, "pending": false, "node": null, "bands": bands.size(), "infill_count": infill_slots.size()}

	var mi := MeshInstance3D.new()
	mi.name = "SettlementTerraceGround"
	mi.mesh = terrace_mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.layers |= GroundContacts.RECEIVER_LAYER
	mi.set_meta("mesh_source", "rust_settlement_terrace_ground")
	mi.set_meta("regional_role", "settlement_terrace_ground")
	mi.set_meta("entry_id", "settlement_terrace_ground_%s" % sid)
	mi.set_meta("hydrated_from", "procedural_infra")
	mi.set_meta("fallback_resolved", false)
	mi.set_meta("settlement_id", sid)
	mi.set_meta("terrace_band_count", bands.size())
	mi.set_meta("terrace_active_cells", active_cells)
	mi.set_meta("terrace_infill_count", infill_slots.size())
	mi.set_meta("pre_quantized", true)
	mi.set_meta("step_m", step_m)
	mi.set_meta("grid_nx", nx)
	mi.set_meta("grid_nz", nz)
	mi.set_meta("material_layout_version", 2)
	mi.set_meta("has_v2_surface_channels", true)
	return {
		"ok": true,
		"pending": false,
		"node": mi,
		"bands": bands.size(),
		"infill_count": infill_slots.size(),
	}


func _build_settlement_terrace_ground_job(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var sid: String = str(job.get("settlement_id", group.root.name))
	var center: Vector2 = job.get("point", group.center) as Vector2
	var biome_id: String = str(job.get("biome_id", "wildflower_meadow"))
	var occupied: Array = []
	for bjob: Dictionary in (group.get("jobs", []) as Array):
		if str(bjob.get("role", "")) in BUILDINGS and bjob.get("point", null) is Vector2:
			occupied.append({"point": bjob["point"], "radius_m": maxf(_half_bounds(str(bjob.get("entry", ""))).length(), 4.5)})
	var res: Dictionary = build_settlement_terrace_ground(sid, center, biome_id, sample_ground, occupied)
	if bool(res.get("pending", false)):
		return false
	var tnode: Node3D = res.get("node", null) as Node3D
	if tnode != null:
		group.root.add_child(tnode)
		job.node = tnode
		group["terrace_ground_mounted"] = true
		group["terrace_ground_bands"] = int(res.get("bands", 0))
		_visibility(tnode)
	else:
		group["terrace_ground_mounted"] = false
		group["terrace_ground_bands"] = int(res.get("bands", 0))
	if group.kind == "town":
		_refresh_town_infra_summary(group)
	return true


static func _verge_biome_shrub_defaults(biome_id: String) -> Array[String]:
	match biome_id:
		"terracotta_canyon", "basalt_gorge":
			return [
				"c10_dsv_desert_tamarisk_thicket",
				"c10_dsv_cliff_draped_bramble_bush",
				"eco_can_steppe_sagebrush_tussock_group",
				"eco_can_juniper_low_rock_shrub",
			]
		"alpine_snowpeak":
			return [
				"c10_alp_creeping_alpine_juniper",
				"eco_can_juniper_low_rock_shrub",
				"eco_can_highland_heather_gorse_patch",
			]
		"highland_steppe":
			return [
				"eco_can_highland_heather_gorse_patch",
				"eco_can_juniper_low_rock_shrub",
				"eco_can_steppe_sagebrush_tussock_group",
				"eco_can_hawthorn_hedgerow_dense",
			]
		"marsh_fen", "coastal_bay":
			return [
				"eco_can_cattail_sedge_reed_clump",
				"eco_can_bramble_blackberry_thicket",
				"c10_bir_hazelnut_broadleaf_shrub",
				"c10_bir_forest_floor_moss_boulder",
			]
		_:
			return [
				"eco_can_hawthorn_hedgerow_dense",
				"eco_can_bramble_blackberry_thicket",
				"c10_bir_hazelnut_broadleaf_shrub",
				"c10_bir_forest_floor_moss_boulder",
			]


## Densifies regional town and village post-road approaches & shoulders driven by
## `worldgen_tuning.v1.json` -> `terraces.road_verge` using 1 merged V2 dry-stone
## low-wall mesh + MultiMesh-batched hedgerow/boulder, milepost/lantern, and
## wayside woodpile/cart/stall clusters (keeping Ecotone batches & active_assets untouched!).
func _build_town_road_verge_clusters(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var site: Dictionary = job.get("site", {}) as Dictionary
	var site_id: String = str(site.get("id", group.root.name))
	var town_cfg: Dictionary = job.get("town_config", _secondary_towns_cfg.get(site_id, {})) as Dictionary
	var biome_id: String = str(site.get("biome_id", town_cfg.get("biome", "wildflower_meadow")))
	var pal: Dictionary = town_cfg.get("gatePalette", {}) as Dictionary
	var center := Vector2(float(site.get("x", group.center.x)), float(site.get("z", group.center.y)))
	var town_radius: float = maxf(float(site.get("radius_m", 96.0)), 64.0)
	var sq_enabled: bool = bool(job.get("market_square_enabled", false))
	var sq_center: Vector2 = job.get("market_square_center", Vector2.INF) as Vector2
	var sq_r: float = float(job.get("market_square_radius_m", 0.0))

	var terraces_cfg: Dictionary = WorldgenConfig.get_section("terraces")
	var verge_cfg: Dictionary = terraces_cfg.get("road_verge", {}) as Dictionary
	var band_arr: Array = verge_cfg.get("regional_shoulder_band_m", [1.8, 12.0]) as Array
	var band_min: float = float(band_arr[0]) if band_arr.size() >= 1 else 1.8
	var band_max: float = float(band_arr[1]) if band_arr.size() >= 2 else 12.0
	var spacing_arr: Array = verge_cfg.get("regional_clump_spacing_m", [8.0, 16.0]) as Array
	var spacing_min: float = maxf(float(spacing_arr[0]) if spacing_arr.size() >= 1 else 8.0, 5.0)
	var spacing_max: float = maxf(float(spacing_arr[1]) if spacing_arr.size() >= 2 else 16.0, spacing_min)
	var min_per_100m: float = maxf(float(verge_cfg.get("min_verge_clusters_per_100m", 8.0)), 1.0)
	var target_wall_hedge_ratio: float = clampf(float(verge_cfg.get("hedgerow_and_low_wall_ratio", 0.55)), 0.0, 1.0)
	var approach_len_m: float = maxf(float(verge_cfg.get("bridgehead_approach_length_m", 18.0)), 8.0)

	# Collect road sections traversing or approaching this settlement
	var corridor_r: float = town_radius + approach_len_m
	var near_secs: Array[Dictionary] = []
	var road_len_m: float = 0.0
	for sec: Dictionary in _sections:
		if bool(sec.get("river", false)):
			continue
		var a: Vector2 = sec.a as Vector2
		var b: Vector2 = sec.b as Vector2
		var mid: Vector2 = (a + b) * 0.5
		if mid.distance_to(center) <= corridor_r:
			near_secs.append({
				"a": a,
				"b": b,
				"half_w": clampf((sec.side_a.length() + sec.side_b.length()) * 0.5, 3.4, 5.4),
			})
			road_len_m += a.distance_to(b)
	if near_secs.is_empty():
		var axis: Vector2 = Plan.settlement_axis(center, _sections)
		if axis.length_squared() < 1e-4:
			axis = Vector2.RIGHT
		else:
			axis = axis.normalized()
		var synth_half: float = minf(town_radius * 0.75, 56.0)
		near_secs.append({
			"a": center - axis * synth_half,
			"b": center + axis * synth_half,
			"half_w": 4.2,
		})
		road_len_m = synth_half * 2.0

	# Collect building footprints & doorway aprons so road shoulders stay clear of doors & structures
	var bld_checks: Array[Dictionary] = []
	var door_pts: Array[Vector2] = []
	for bjob: Dictionary in (group.get("jobs", []) as Array):
		if str(bjob.get("role", "")) in BUILDINGS and is_instance_valid(bjob.get("node", null)):
			var bp: Vector2 = bjob.get("point", Vector2.ZERO) as Vector2
			var byaw: float = float(bjob.get("yaw", 0.0))
			var rect: Rect2 = _asset_rect(str(bjob.get("entry", "")))
			var brad: float = maxf(_half_bounds(str(bjob.get("entry", ""))).length(), 4.5)
			bld_checks.append({"pos": bp, "r": brad})
			var fdir := Vector2(0.0, 1.0).rotated(-byaw).normalized()
			door_pts.append(bp + fdir * (maxf(rect.size.y * 0.5, 3.2) + 1.1))

	var axis_ang: float = Plan.settlement_axis(center, _sections).angle()
	var is_caravan: bool = site_id == "town_caravan_crossing"
	var culvert_world: Vector2 = center + Vector2(13.5, 42.0).rotated(axis_ang)

	# Build verified MultiMesh catalog pools for hedgerows, mileposts/lanterns, and wayside vignettes
	var can_instance: bool = _hydrator != null \
		and _hydrator.has_method("extract_multimesh_parts") \
		and _hydrator.has_method("has_formal_asset")
	var hedge_pool: Array[String] = []
	var marker_pool: Array[String] = []
	var vignette_pool: Array[String] = []
	if can_instance:
		var hedge_cands: Array = []
		for sid_v: Variant in (town_cfg.get("backdropShrubAssetIds", []) as Array):
			hedge_cands.append(str(sid_v).strip_edges())
		for def_s: String in _verge_biome_shrub_defaults(biome_id):
			if def_s not in hedge_cands:
				hedge_cands.append(def_s)
		for aid: String in hedge_cands:
			if aid.is_empty() or Ecotone.EVERGREEN_EXCLUDED_UNDERSTORY_SHRUBS.has(aid):
				continue
			if _is_verified_catalog_asset(aid) and bool(_hydrator.call("has_formal_asset", aid)):
				hedge_pool.append(aid)

		var marker_cands: Array[String] = [
			"c10_rdw_night_guide_stone_lantern",
			"c10_rdw_fourway_wood_signpost",
			"mc_lit_roadside_milestone_lantern",
			"c10_rdw_carved_granite_milestone",
			"c8_chr_salt_road_milestone",
		]
		for aid: String in marker_cands:
			if _is_verified_catalog_asset(aid) and bool(_hydrator.call("has_formal_asset", aid)):
				marker_pool.append(aid)

		var vig_cands: Array[String] = [
			"c8_str_firewood_stack_corner",
			"c10_urb_twowheel_plank_handcart",
			"c10_rdw_shaded_traveler_bench",
			"c10_urb_slanted_veggie_stall",
			"c10_rdw_roadside_horse_trough",
			"c10_rdw_peddler_awning_pack_stall",
			"c11_trp_expedition_two_wheel_cart",
		]
		for aid: String in vig_cands:
			if _is_verified_catalog_asset(aid) and bool(_hydrator.call("has_formal_asset", aid)):
				vignette_pool.append(aid)

	var is_verge_clear := func(pt: Vector2, min_road_m: float) -> bool:
		if not _outside.call(pt):
			return false
		if _min_road_edge_distance(pt) < min_road_m:
			return false
		if sq_enabled and sq_center.is_finite() and pt.distance_to(sq_center) < sq_r + 1.8:
			return false
		if is_caravan and pt.distance_to(culvert_world) < 6.0:
			return false
		for bc: Dictionary in bld_checks:
			if pt.distance_to(bc["pos"] as Vector2) < float(bc["r"]) + 2.0:
				return false
		for dp: Vector2 in door_pts:
			if pt.distance_to(dp) < 2.4:
				return false
		return true

	# Sample road verge cluster stations along both shoulders of every entering/traversing road
	var step_m: float = clampf(minf(spacing_min, 100.0 / maxf(min_per_100m * 0.70, 4.0)), 6.5, spacing_max)
	var wall_runs: Array = []
	var prop_xforms: Dictionary = {} # asset_id -> Array[Transform3D]
	var placed_cluster_pts: Array[Vector2] = []
	var total_clusters: int = 0
	var wall_hedge_clusters: int = 0
	var wall_segments: int = 0
	var site_hash: int = _hash_i32(int(round(center.x)), int(round(center.y)), _seed_value ^ site_id.hash())

	for si: int in range(near_secs.size()):
		var sec: Dictionary = near_secs[si]
		var a: Vector2 = sec["a"] as Vector2
		var b: Vector2 = sec["b"] as Vector2
		var seg_len: float = a.distance_to(b)
		if seg_len < 3.0:
			continue
		var fwd: Vector2 = (b - a) / seg_len
		var right := Vector2(-fwd.y, fwd.x)
		var hw: float = float(sec["half_w"])
		var steps: int = maxi(1, int(floor(seg_len / step_m)))
		for side_s: float in [-1.0, 1.0]:
			var prev_wall_pt := Vector3.INF
			for k: int in range(steps):
				var frac: float = (float(k) + 0.5) / float(steps)
				var base_p: Vector2 = a.lerp(b, frac)
				var h: int = _hash_i32(int(round(base_p.x * 2.0)), int(round(base_p.y * 2.0)), site_hash ^ (si * 97 + k * 31 + (1 if side_s > 0.0 else 7)))
				var roll: float = float(h & 0xff) / 255.0
				var is_wall_hedge_slot: bool = roll < maxf(target_wall_hedge_ratio + 0.08, 0.62)
				var lat_off: float
				if is_wall_hedge_slot:
					lat_off = hw + band_min + lerpf(0.65, minf(band_max - band_min, 3.6), float((h >> 8) & 0xff) / 255.0)
				else:
					lat_off = hw + band_min + lerpf(1.25, minf(band_max - band_min, 5.8), float((h >> 8) & 0xff) / 255.0)
				var cand_pt: Vector2 = base_p + right * (side_s * lat_off)
				if not is_verge_clear.call(cand_pt, band_min):
					prev_wall_pt = Vector3.INF
					continue
				var too_close: bool = false
				for prev_c: Vector2 in placed_cluster_pts:
					if cand_pt.distance_to(prev_c) < 4.6:
						too_close = true
						break
				if too_close:
					prev_wall_pt = Vector3.INF
					continue
				var g: Dictionary = sample_ground.call(cand_pt.x, cand_pt.y)
				if bool(g.get("pending", false)):
					return false
				if not Plan.dry_site(g, 28.0, 0.08):
					prev_wall_pt = Vector3.INF
					continue
				var gy: float = float(g.height_m)
				if not is_finite(gy):
					prev_wall_pt = Vector3.INF
					continue

				placed_cluster_pts.append(cand_pt)
				total_clusters += 1
				var face_road_yaw: float = -(right * (-side_s)).angle() + PI * 0.5
				var p3 := Vector3(cand_pt.x, gy, cand_pt.y)

				if is_wall_hedge_slot:
					wall_hedge_clusters += 1
					# Use lush natural roadside hedgerow/shrub/boulder clusters when catalog assets are
					# available (ZERO disconnected floating concrete curb bars beside dirt country roads!).
					if hedge_pool.is_empty():
						var wall_p: Vector2 = base_p + right * (side_s * (hw + band_min + 0.55))
						if group.kind == "town" and is_verge_clear.call(wall_p, band_min):
							var gw: Dictionary = sample_ground.call(wall_p.x, wall_p.y)
							if bool(gw.get("pending", false)):
								return false
							if Plan.dry_site(gw, 28.0, 0.08) and is_finite(float(gw.height_m)):
								var wp3 := Vector3(wall_p.x, float(gw.height_m), wall_p.y)
								if prev_wall_pt.is_finite() and prev_wall_pt.distance_to(wp3) <= step_m * 1.35:
									wall_runs.append([prev_wall_pt, wp3])
									wall_segments += 1
								prev_wall_pt = wp3
							else:
								prev_wall_pt = Vector3.INF
						else:
							prev_wall_pt = Vector3.INF
					else:
						prev_wall_pt = Vector3.INF

					# Pair with 2-piece hedgerow/shrub/boulder MultiMesh cluster tucked behind the low wall
					if not hedge_pool.is_empty():
						for sub_i: int in range(2):
							var sub_h: int = _hash_i32(h, sub_i * 71 + 17, _seed_value)
							var sub_pt: Vector2 = cand_pt + fwd * (float(sub_i) * 1.45 - 0.72) + right * (side_s * (0.55 + float(sub_i) * 0.45))
							if not is_verge_clear.call(sub_pt, band_min):
								continue
							var sg: Dictionary = sample_ground.call(sub_pt.x, sub_pt.y)
							if bool(sg.get("pending", false)):
								return false
							if not Plan.dry_site(sg, 30.0, 0.06):
								continue
							var aid: String = hedge_pool[absi(sub_h) % hedge_pool.size()]
							var sc: float = lerpf(0.84, 1.18, float((sub_h >> 4) & 0xff) / 255.0)
							var syaw: float = float((sub_h >> 12) & 0xff) * (TAU / 256.0)
							var xf := Transform3D(Basis(Vector3.UP, syaw).scaled(Vector3.ONE * sc), Vector3(sub_pt.x, float(sg.height_m) - 0.16, sub_pt.y))
							if not prop_xforms.has(aid):
								prop_xforms[aid] = []
							(prop_xforms[aid] as Array).append(xf)
				else:
					prev_wall_pt = Vector3.INF
					# Wayside cluster: milepost/lantern near inner shoulder + woodpile/cart/stall/bench
					var choose_marker: bool = ((h >> 16) & 1) == 0 and not marker_pool.is_empty()
					if choose_marker:
						var maid: String = marker_pool[absi(h >> 4) % marker_pool.size()]
						var mxf := Transform3D(Basis(Vector3.UP, face_road_yaw), Vector3(p3.x, gy - 0.08, p3.z))
						if not prop_xforms.has(maid):
							prop_xforms[maid] = []
						(prop_xforms[maid] as Array).append(mxf)
					elif not vignette_pool.is_empty():
						var vaid: String = vignette_pool[absi(h >> 5) % vignette_pool.size()]
						var vxf := Transform3D(Basis(Vector3.UP, face_road_yaw + ((float((h >> 14) & 0x1f) / 31.0) - 0.5) * 0.35), Vector3(p3.x, gy - 0.08, p3.z))
						if not prop_xforms.has(vaid):
							prop_xforms[vaid] = []
						(prop_xforms[vaid] as Array).append(vxf)
					else:
						# Pure V2 dry-stone milepost cairn fallback when catalog hydrator is unavailable
						var seg_a: Vector2 = cand_pt - fwd * 0.45
						var seg_b: Vector2 = cand_pt + fwd * 0.45
						wall_runs.append([Vector3(seg_a.x, gy, seg_a.y), Vector3(seg_b.x, gy, seg_b.y)])
						wall_segments += 1
					# Add a companion shrub beside wayside vignette so it sits naturally in the shoulder
					if not hedge_pool.is_empty():
						var comp_pt: Vector2 = cand_pt + fwd * 1.45 + right * (side_s * 0.65)
						if is_verge_clear.call(comp_pt, band_min):
							var cg: Dictionary = sample_ground.call(comp_pt.x, comp_pt.y)
							if bool(cg.get("pending", false)):
								return false
							if Plan.dry_site(cg, 30.0, 0.06):
								var caid: String = hedge_pool[absi(h >> 7) % hedge_pool.size()]
								var cxf := Transform3D(Basis(Vector3.UP, face_road_yaw + 0.6).scaled(Vector3.ONE * 0.92), Vector3(comp_pt.x, float(cg.height_m) - 0.16, comp_pt.y))
								if not prop_xforms.has(caid):
									prop_xforms[caid] = []
								(prop_xforms[caid] as Array).append(cxf)

	if total_clusters == 0:
		group["town_verge_clusters"] = 0
		group["town_verge_clusters_per_100m"] = 0.0
		group["town_verge_wall_hedge_ratio"] = 0.0
		group["town_verge_multimesh_batches"] = 0
		if group.kind == "town":
			_refresh_town_infra_summary(group)
		return true

	var verge_root := Node3D.new()
	verge_root.name = "TownRoadVergeClusters"
	verge_root.set_meta("regional_role", "town_verge_cluster")
	verge_root.set_meta("entry_id", "town_road_verge_%s" % site_id)
	verge_root.set_meta("hydrated_from", "procedural_infra")
	verge_root.set_meta("fallback_resolved", false)
	verge_root.set_meta("town_id", site_id)
	verge_root.set_meta("material_layout_version", 2)
	verge_root.set_meta("has_v2_surface_channels", true)

	# Layer A: 1 merged V2 low dry-stone verge wall mesh (GroundMaterial.shared(), zero StandardMaterial3D)
	if not wall_runs.is_empty():
		var col_stone: Color = _palette_color(pal, "stone", Color("9c9484"))
		var col_stone_alt: Color = _palette_color(pal, "stoneAlt", col_stone.darkened(0.10))
		var col_plinth: Color = _palette_color(pal, "plinth", col_stone.darkened(0.28))
		var col_trim: Color = _palette_color(pal, "trim", col_stone.lightened(0.14))
		var kit_plinth := Vector2(V2_KIT_ROCK, V2_KIT_CURB_STONE)
		var kit_ashlar := Vector2(V2_KIT_ASHLAR, V2_KIT_CURB_STONE)
		var kit_trim := Vector2(V2_KIT_CURB_STONE, V2_KIT_ASHLAR)
		var acc := V2SurfaceAcc.new()
		for wi: int in range(wall_runs.size()):
			var pair: Array = wall_runs[wi] as Array
			var p0: Vector3 = pair[0] as Vector3
			var p1: Vector3 = pair[1] as Vector3
			var dv := Vector3(p1.x - p0.x, 0.0, p1.z - p0.z)
			if dv.length_squared() < 0.04:
				continue
			var wfwd: Vector3 = dv.normalized()
			var wrgt := Vector3(-wfwd.z, 0.0, wfwd.x)
			var y_min: float = minf(p0.y, p1.y)
			var y_mid: float = (p0.y + p1.y) * 0.5
			var w_h: float = 0.72 + float(wi % 3) * 0.07
			_v2_push_box(acc, p0, p1, wrgt, 0.28, y_min - 0.36, y_mid + 0.28, col_plinth, col_stone_alt, kit_plinth, kit_ashlar)
			_v2_push_box(acc, p0, p1, wrgt, 0.23, y_mid + 0.28, y_mid + w_h, col_stone if (wi % 2 == 0) else col_stone_alt, col_stone, kit_ashlar, kit_ashlar)
			_v2_push_box(acc, p0, p1, wrgt, 0.27, y_mid + w_h, y_mid + w_h + 0.11, col_trim.darkened(0.05), col_trim, kit_trim, kit_trim)
			# Small end pier bollard at start of each dry-stone verge stretch
			_v2_push_box(acc, p0 - wfwd * 0.16, p0 + wfwd * 0.16, wrgt, 0.30, y_min - 0.36, p0.y + w_h + 0.24, col_stone_alt, col_trim, kit_ashlar, kit_trim)
		var wall_mesh: ArrayMesh = _v2_commit_mesh(acc, GroundMaterial.shared())
		if wall_mesh != null and wall_mesh.get_surface_count() > 0:
			var wmi := MeshInstance3D.new()
			wmi.name = "VergeLowWalls"
			wmi.mesh = wall_mesh
			wmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			wmi.layers |= GroundContacts.RECEIVER_LAYER
			wmi.set_meta("mesh_source", "town_road_verge_low_walls")
			wmi.set_meta("regional_role", "town_verge_wall")
			wmi.set_meta("entry_id", "town_verge_walls_%s" % site_id)
			wmi.set_meta("hydrated_from", "procedural_infra")
			wmi.set_meta("fallback_resolved", false)
			wmi.set_meta("material_layout_version", 2)
			wmi.set_meta("has_v2_surface_channels", true)
			verge_root.add_child(wmi)

	# Layer B: MultiMesh-batched catalog hedgerows, mileposts, lanterns & wayside vignettes
	var mm_batches: int = 0
	if can_instance:
		var sorted_aids: Array[String] = []
		for aid_v: Variant in prop_xforms.keys():
			sorted_aids.append(str(aid_v))
		sorted_aids.sort()
		for aid: String in sorted_aids:
			var xforms: Array = prop_xforms[aid] as Array
			if xforms.is_empty():
				continue
			var extracted: Dictionary = _hydrator.call("extract_multimesh_parts", aid) as Dictionary
			var raw_parts: Variant = extracted.get("parts", [])
			if not bool(extracted.get("ok", false)) or not (raw_parts is Array) or (raw_parts as Array).is_empty():
				continue
			var parts: Array = raw_parts as Array
			for p_idx: int in range(parts.size()):
				var rp_v: Variant = parts[p_idx]
				if not (rp_v is Dictionary):
					continue
				var rp: Dictionary = rp_v as Dictionary
				var mesh_res: Mesh = rp.get("mesh", null) as Mesh
				if mesh_res == null or mesh_res.get_surface_count() == 0:
					continue
				var local_xf: Transform3D = rp.get("local_xform", Transform3D.IDENTITY) as Transform3D
				var mat_res: Material = rp.get("material", null) as Material
				var mm := MultiMesh.new()
				mm.transform_format = MultiMesh.TRANSFORM_3D
				mm.mesh = mesh_res
				mm.instance_count = xforms.size()
				mm.visible_instance_count = xforms.size()
				var mesh_aabb: AABB = mesh_res.get_aabb()
				var union_aabb := AABB()
				var packed_12 := PackedFloat32Array()
				packed_12.resize(xforms.size() * 12)
				for i: int in range(xforms.size()):
					var inst_xf: Transform3D = (xforms[i] as Transform3D) * local_xf
					mm.set_instance_transform(i, inst_xf)
					var inst_aabb: AABB = _xform_aabb_local_box(inst_xf, mesh_aabb)
					union_aabb = inst_aabb if i == 0 else union_aabb.merge(inst_aabb)
					var o: int = i * 12
					packed_12[o + 0] = inst_xf.basis.x.x
					packed_12[o + 1] = inst_xf.basis.x.y
					packed_12[o + 2] = inst_xf.basis.x.z
					packed_12[o + 3] = inst_xf.basis.y.x
					packed_12[o + 4] = inst_xf.basis.y.y
					packed_12[o + 5] = inst_xf.basis.y.z
					packed_12[o + 6] = inst_xf.basis.z.x
					packed_12[o + 7] = inst_xf.basis.z.y
					packed_12[o + 8] = inst_xf.basis.z.z
					packed_12[o + 9] = inst_xf.origin.x
					packed_12[o + 10] = inst_xf.origin.y
					packed_12[o + 11] = inst_xf.origin.z
				mm.custom_aabb = union_aabb
				var mmi := MultiMeshInstance3D.new()
				mmi.name = "MM_Verge_%s_%d" % [aid, p_idx]
				mmi.multimesh = mm
				mmi.custom_aabb = union_aabb
				mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				if mat_res != null:
					mmi.material_override = mat_res
				mmi.set_meta("entry_id", aid)
				mmi.set_meta("hydrated_from", "catalog")
				mmi.set_meta("fallback_resolved", false)
				mmi.set_meta("mesh_source", "town_road_verge_clusters")
				mmi.set_meta("regional_role", "town_verge_cluster")
				mmi.set_meta("instanced_count", xforms.size())
				mmi.set_meta("instance_transforms_12", packed_12)
				verge_root.add_child(mmi)
				mm_batches += 1

	if verge_root.get_child_count() == 0:
		verge_root.free()
		group["town_verge_clusters"] = 0
		group["town_verge_clusters_per_100m"] = 0.0
		group["town_verge_wall_hedge_ratio"] = 0.0
		group["town_verge_multimesh_batches"] = 0
		if group.kind == "town":
			_refresh_town_infra_summary(group)
		return true

	var clusters_per_100m: float = float(total_clusters) * 100.0 / maxf(road_len_m, 1.0)
	var actual_wall_hedge_ratio: float = float(wall_hedge_clusters) / float(maxi(total_clusters, 1))
	verge_root.set_meta("verge_cluster_count", total_clusters)
	verge_root.set_meta("verge_road_length_m", road_len_m)
	verge_root.set_meta("verge_clusters_per_100m", clusters_per_100m)
	verge_root.set_meta("verge_wall_hedge_ratio", actual_wall_hedge_ratio)
	verge_root.set_meta("verge_multimesh_batches", mm_batches)
	verge_root.set_meta("verge_low_wall_segments", wall_segments)
	group.root.add_child(verge_root)
	job.node = verge_root
	group["town_verge_clusters"] = total_clusters
	group["town_verge_clusters_per_100m"] = clusters_per_100m
	group["town_verge_wall_hedge_ratio"] = actual_wall_hedge_ratio
	group["town_verge_multimesh_batches"] = mm_batches
	if group.kind == "town":
		_refresh_town_infra_summary(group)
	_visibility(verge_root)
	return true


func _ensure_river_material() -> ShaderMaterial:
	if _river_material != null:
		return _river_material
	_river_vel_tex = _uniform_field(Color(0.35, 0.85, 0.0, 1.0))
	_river_height_tex = _uniform_field(Color(0.0, 1.2, 0.0, 1.0))
	_river_material = WaterDomainRenderer.water_material(&"river")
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


## WP-MOD-3B: Delegates directly to SeedModularSpanAssembler's upgraded sculpted
## multi-voxel vaulted bridge kits (12-16 step curved stone voussoir arches, keystone
## crowns, 5 cultural parapet/truss styles including dwarven hammered-bronze X-trusses,
## flared bank abutments with glowing bridgehead lanterns, and 4-step pointed cutwater
## starling piers) while preserving canonical regional bridge kit IDs.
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

	var width_m: float = 10.0 if road_width_m >= 7.8 else 8.0
	var kit: Dictionary = ModularSpanAssembler.build_cultural_kit(
		"bridge_span",
		culture_id,
		{"width_m": width_m}
	)
	kit["kit_id"] = kit_id
	kit["culture_id"] = culture_id
	kit["surface_style_hint"] = style_hint
	var pieces: Dictionary = kit.get("pieces", {}) as Dictionary
	for pk: Variant in pieces.keys():
		if pieces[pk] is Dictionary:
			(pieces[pk] as Dictionary)["kitId"] = kit_id
	return kit


## Routes ALL regional bridge crossings uniformly through SeedModularSpanAssembler.assemble(...)
## with ZERO arbitrary span-length ceiling (single-spine architecture).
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
	var culture_id: String = str(kit.get("culture_id", "greyharbor"))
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
	var p_start := Vector3(span_a.x, y_a, span_a.y)
	var p_end := Vector3(span_b.x, y_b, span_b.y)
	var span_name: String = "ModularBridge_%s_%d" % [route_id, span_idx]
	var eff_water_y: float = max_water_y if is_finite(max_water_y) else fallback_bed
	var span_req: Dictionary = {
		"id": span_name,
		"a": p_start,
		"b": p_end,
		"width_m": half_w * 2.0,
		"camber_m": crown_m,
		"culture": StringName(culture_id),
		"cls": &"road_bridge",
		"water_y": eff_water_y,
		"bed_sampler": pier_sampler,
		"sampler": pier_sampler,
		"hydrator": _hydrator,
		"kit": kit,
		"allow_center_feature": span_len >= 32.0,
		"surface_style_hint": str(kit.get("surface_style_hint", "")),
	}
	var bridge_root: Node3D = ModularSpanAssembler.assemble(span_req)
	var span_plan: Dictionary = {}
	var diag: Dictionary = {}
	if bridge_root != null:
		span_plan = bridge_root.get_meta("span_plan", {}) as Dictionary
		diag = bridge_root.get_meta("diagnostics", {}) as Dictionary
		# When running against WP-0's behavior-neutral assemble() stub (0 children),
		# delegate structural assembly to assemble_span() while preserving the span_plan contract.
		if bridge_root.get_child_count() == 0:
			bridge_root.free()
			bridge_root = null
	if bridge_root == null:
		var assembled: Dictionary = ModularSpanAssembler.assemble_span(
			kit,
			PackedVector3Array([p_start, p_end]),
			pier_sampler,
			{
				"name": span_name,
				"hydrator": _hydrator,
				"allow_center_feature": span_len >= 32.0,
				"camber_m": crown_m,
				"surface_style_hint": str(kit.get("surface_style_hint", "")),
			}
		)
		bridge_root = assembled.get("node", null) as Node3D
		if not bool(assembled.get("ok", false)) or bridge_root == null:
			if bridge_root != null:
				ModularSpanAssembler.teardown_span(bridge_root)
			return null
		diag = assembled.get("diagnostics", {}) as Dictionary

	bridge_root.set_meta("route", route_id)
	bridge_root.set_meta("bridge_span_m", span_len)
	bridge_root.set_meta("bridge_kit_id", str(kit.get("kit_id", "")))
	bridge_root.set_meta("bridge_culture", culture_id)
	bridge_root.set_meta("bridge_kind", "modular_span_%s" % culture_id)
	bridge_root.set_meta("bridge_pier_count", int(diag.get("pier_count", 0)))
	bridge_root.set_meta("bridge_draw_calls", int(diag.get("visual_draw_calls", 0)))
	bridge_root.set_meta("bridge_ownership_key", ownership_key)
	bridge_root.set_meta("modular_bridge", true)
	bridge_root.set_meta("assembled_via", "SeedModularSpanAssembler.assemble")
	if not span_plan.is_empty():
		bridge_root.set_meta("span_plan", span_plan)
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
		for ratio: float in [-1.0, -0.5, 0.0, 0.5, 1.0]:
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
			if not Plan.dry_site(sample, 32.0, 0.05):
				support.clear()
				break
			support.append(hy)
		row_supports.append(support)
		row_dry.append(1 if support.size() == 5 else 0)
		row_outside.append(1 if all_outside else 0)
		row_water_y.append(max_wy)
		row_ground_y.append(min_hy)

	var mid_section: Vector2 = (section.a + section.b) * 0.5
	var owned_by_relief: bool = is_postroad_relief_owned(str(section.get("route", "")), mid_section) \
		or _point_in_capital_masterplan(mid_section)

	var road_acc := V2SurfaceAcc.new()
	# 11-column V2 graded dirt/gravel postroad cross-section with crisp twin sunken wagon
	# wheel ruts (±0.44), crowned gravel center (+0.200m), raised shoulders, and feathered
	# -0.24m grass-verge skirts — preserving UV.x = 7.0 & ROAD_SHADER ABI!
	var cuts := [-1.26, -0.98, -0.74, -0.56, -0.44, 0.0, 0.44, 0.56, 0.74, 0.98, 1.26]
	var y_lifts := [-0.24, 0.060, 0.145, 0.165, 0.120, 0.200, 0.120, 0.165, 0.145, 0.060, -0.24]
	var gravel := [Color("666e4a"), Color("867d5f"), Color("a49376"), Color("b2a183"), Color("7f6d53"), Color("bca98a"),
		Color("7f6d53"), Color("b2a183"), Color("a49376"), Color("867d5f"), Color("666e4a")]
	var town_stone := [Color("707554"), Color("928b76"), Color("aba492"), Color("b6afa0"), Color("968e7f"), Color("bfb8aa"),
		Color("968e7f"), Color("b6afa0"), Color("aba492"), Color("928b76"), Color("707554")]
	var mid_sample_r: Dictionary = sample_ground.call(mid_section.x, mid_section.y)
	var mid_y_r: float = float(mid_sample_r.get("height_m", NAN))
	var mid_bio_r: String = str(mid_sample_r.get("biome_id", mid_sample_r.get("biome", "wildflower_meadow")))
	var is_frost_road: bool = _is_above_alpine_snowline(mid_y_r, mid_bio_r)
	var nat_kit_r: float = float(_biome_natural_kit_id(mid_bio_r))
	var kit_road_tread := Vector2(V2_KIT_GRAVEL, V2_KIT_SOIL)
	var kit_road_rut := Vector2(V2_KIT_RUTTED_EARTH, V2_KIT_SOIL)
	var kit_road_town := Vector2(V2_KIT_GRAVEL, V2_KIT_COBBLE)
	var kit_road_shoulder := Vector2(V2_KIT_GRAVEL, nat_kit_r)
	var kit_road_skirt := Vector2(nat_kit_r, V2_KIT_SOIL)
	if is_frost_road:
		# Strictly frost-dusted slate & icy stone kits (>= 6 && <= 19) above alpine snowline
		# so GradedRoad (UV.x = 7.0) NEVER triggers summer grass rural-track synthesis!
		gravel = [Color("cfd9e2"), Color("b7c3cf"), Color("9ca8b4"), Color("909ca8"), Color("788490"), Color("a4b0bc"),
			Color("788490"), Color("909ca8"), Color("9ca8b4"), Color("b7c3cf"), Color("cfd9e2")]
		town_stone = [Color("d4dde6"), Color("becad6"), Color("a2aeb9"), Color("98a4b0"), Color("828e9b"), Color("b0bcc8"),
			Color("828e9b"), Color("98a4b0"), Color("a2aeb9"), Color("becad6"), Color("d4dde6")]
		kit_road_tread = Vector2(V2_KIT_SIDEWALK_FLAG, V2_KIT_PLAZA_STONE)
		kit_road_rut = Vector2(V2_KIT_ASHLAR, V2_KIT_SIDEWALK_FLAG)
		kit_road_town = Vector2(V2_KIT_PLAZA_STONE, V2_KIT_SIDEWALK_FLAG)
		kit_road_shoulder = Vector2(V2_KIT_SIDEWALK_FLAG, V2_KIT_CURB_STONE)
		kit_road_skirt = Vector2(V2_KIT_CURB_STONE, V2_KIT_ASHLAR)
	var previous := PackedFloat32Array()
	var prev_verts: Array[Vector3] = []
	var prev_norms: Array[Vector3] = []
	var prev_cols: Array[Color] = []
	var prev_uvs: Array[Vector2] = []
	var triangles := 0
	if not owned_by_relief:
		for row in range(rows + 1):
			var support: PackedFloat32Array = row_supports[row] as PackedFloat32Array
			if support.size() != 5:
				previous.clear()
				prev_verts.clear()
				continue
			var center: Vector2 = row_centers[row]
			var side: Vector2 = row_sides[row]
			var street := 0.0
			for site: Dictionary in _atlas.get("sites", []):
				if site.id != PILOT:
					street = maxf(street, 1.0 - smoothstep(17.0, 94.0, center.distance_to(Vector2(site.x, site.z))))
			var join := not previous.is_empty() and prev_verts.size() == cuts.size()
			for col in 5:
				if join and absf(support[col] - previous[col]) > 0.56:
					join = false
			var variation := (sin(center.x * 0.023 + center.y * 0.037) + 1.0) * 0.032
			var cross_grade := (support[4] - support[0]) / (2.0 * side.length())
			var forward_grade := (support[2] - previous[2]) / 1.5 if join else 0.0
			var horizontal: Vector2 = side.normalized() * cross_grade + section.a.direction_to(section.b) * forward_grade
			var normal := Vector3(-horizontal.x, 1.0, -horizontal.y).normalized()
			var cur_verts: Array[Vector3] = []
			var cur_norms: Array[Vector3] = []
			var cur_cols: Array[Color] = []
			var cur_uvs: Array[Vector2] = []
			for col in cuts.size():
				var r: float = cuts[col]
				var xz := center + side * r
				var rc: float = clampf(r, -1.0, 1.0)
				var u_idx: float = (rc + 1.0) * 2.0 # maps [-1..1] -> [0..4] across 5 sampled ground points
				var i0: int = clampi(int(floor(u_idx)), 0, 3)
				var y := lerpf(support[i0], support[i0 + 1], clampf(u_idx - float(i0), 0.0, 1.0))
				cur_cols.append((gravel[col] as Color).lerp(town_stone[col], street).darkened(variation))
				cur_uvs.append(Vector2(7.0, lerpf(0.38, 0.14, minf(absf(r), 1.0))))
				cur_norms.append(normal)
				cur_verts.append(Vector3(xz.x, y + float(y_lifts[col]), xz.y))
			if join:
				var tread_kit: Vector2 = kit_road_town if street > 0.55 else kit_road_tread
				for col_i: int in range(cuts.size() - 1):
					var q_kit: Vector2
					var q_blend: float
					if col_i == 0 or col_i == cuts.size() - 2:
						q_kit = kit_road_skirt
						q_blend = 0.44
					elif col_i == 1 or col_i == cuts.size() - 3:
						q_kit = kit_road_shoulder
						q_blend = 0.34
					elif street <= 0.55 and (col_i == 3 or col_i == 4 or col_i == 5 or col_i == 6):
						q_kit = kit_road_rut if (col_i == 3 or col_i == 6) else tread_kit
						q_blend = 0.28
					else:
						q_kit = tread_kit
						q_blend = 0.30 if street <= 0.55 else 0.24
					_v2_push_quad_verts(
						road_acc,
						prev_verts[col_i], prev_verts[col_i + 1], cur_verts[col_i + 1], cur_verts[col_i],
						prev_norms[col_i], prev_norms[col_i + 1], cur_norms[col_i + 1], cur_norms[col_i],
						prev_cols[col_i], prev_cols[col_i + 1], cur_cols[col_i + 1], cur_cols[col_i],
						prev_uvs[col_i], prev_uvs[col_i + 1], cur_uvs[col_i + 1], cur_uvs[col_i],
						q_kit, Vector4(0.0, 0.12, 0.88, 0.0), Vector4(0.0, 0.0, 0.0, 0.72), q_blend
					)
					triangles += 2
			previous = support
			prev_verts = cur_verts
			prev_norms = cur_norms
			prev_cols = cur_cols
			prev_uvs = cur_uvs

	# Render compacted-gravel roadside turnout aprons into their own dedicated mesh
	# ("RoadsideTurnoutAprons", separate from group.surface) so SeedWorldStream's flat-road
	# deduplication only hides GradedRoad and NEVER hides landmark turnout pads!
	var turnout_acc := V2SurfaceAcc.new()
	var turnout_triangles: int = 0
	var turnouts_v: Variant = section.get("roadside_turnouts", [])
	if turnouts_v is Array and not (turnouts_v as Array).is_empty():
		var u_fracs: Array[float] = [-1.18, -0.82, -0.35, 0.35, 0.82, 1.18]
		var v_fracs: Array[float] = [-0.12, 0.18, 0.55, 0.88, 1.14]
		for td_v: Variant in (turnouts_v as Array):
			if not (td_v is Dictionary):
				continue
			var td: Dictionary = td_v as Dictionary
			var t_anc: Vector2 = td.get("anchor", mid_section) as Vector2
			var t_tan: Vector2 = (td.get("tangent", section.a.direction_to(section.b)) as Vector2).normalized()
			var t_out: Vector2 = (td.get("out_n", (section.side_a + section.side_b).normalized()) as Vector2).normalized()
			var t_hw: float = maxf(float(td.get("half_road_w", 3.2)), 2.8)
			var t_along: float = maxf(float(td.get("pad_half_along", 5.4)), 4.0)
			var t_depth: float = maxf(float(td.get("pad_depth", 6.4)), 5.0)
			var grid_v: Array = []
			var grid_c: Array = []
			var grid_ok: bool = true
			for vi: int in range(v_fracs.size()):
				var vf: float = v_fracs[vi]
				var lat_dist: float = t_hw + vf * t_depth
				var taper: float = lerpf(1.06, 0.72, clampf(vf, 0.0, 1.0))
				var row_v: Array[Vector3] = []
				var row_c: Array[Color] = []
				for ui: int in range(u_fracs.size()):
					var uf: float = u_fracs[ui]
					var pt: Vector2 = t_anc + t_tan * (uf * t_along * taper) + t_out * lat_dist
					var sg: Dictionary = sample_ground.call(pt.x, pt.y)
					if bool(sg.get("pending", false)):
						return false
					var hy: float = float(sg.get("height_m", NAN))
					if not is_finite(hy) or not Plan.dry_site(sg, 34.0, 0.03):
						grid_ok = false
						break
					var is_outer_skirt: bool = (ui == 0 or ui == u_fracs.size() - 1 or vi == v_fracs.size() - 1)
					var is_edge: bool = (ui == 1 or ui == u_fracs.size() - 2 or vi == v_fracs.size() - 2)
					var y_off_t: float = -0.22 if is_outer_skirt else (0.115 if is_edge else 0.145)
					var col_t: Color
					if is_frost_road:
						col_t = Color("ced8e2") if is_outer_skirt else (Color("a7b3bf") if is_edge else Color("929ea9"))
					else:
						col_t = Color("6b714d") if is_outer_skirt else (Color("96896d") if is_edge else Color("ae9e82"))
					row_v.append(Vector3(pt.x, hy + y_off_t, pt.y))
					row_c.append(col_t)
				if not grid_ok:
					break
				grid_v.append(row_v)
				grid_c.append(row_c)
			if not grid_ok:
				continue
			for vi: int in range(v_fracs.size() - 1):
				var rv0: Array[Vector3] = grid_v[vi] as Array[Vector3]
				var rv1: Array[Vector3] = grid_v[vi + 1] as Array[Vector3]
				var rc0: Array[Color] = grid_c[vi] as Array[Color]
				var rc1: Array[Color] = grid_c[vi + 1] as Array[Color]
				for ui: int in range(u_fracs.size() - 1):
					var is_skirt_q: bool = (ui == 0 or ui == u_fracs.size() - 2 or vi == v_fracs.size() - 2)
					var q_kit: Vector2 = kit_road_skirt if is_skirt_q else kit_road_tread
					var q_blend: float = 0.44 if is_skirt_q else 0.28
					_v2_push_quad_verts(
						turnout_acc,
						rv0[ui], rv0[ui + 1], rv1[ui + 1], rv1[ui],
						Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP,
						rc0[ui], rc0[ui + 1], rc1[ui + 1], rc1[ui],
						Vector2(7.0, 0.26), Vector2(7.0, 0.26), Vector2(7.0, 0.22), Vector2(7.0, 0.22),
						q_kit, Vector4(0.0, 0.12, 0.88, 0.0), Vector4(0.0, 0.0, 0.0, 0.72), q_blend
					)
					turnout_triangles += 2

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
			y_a = (row_supports[gap_start - 1] as PackedFloat32Array)[2]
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
			y_b = (row_supports[gap_end + 1] as PackedFloat32Array)[2]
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
		var road_mesh: ArrayMesh = _v2_commit_mesh(road_acc, _road_material)
		var stone := MeshInstance3D.new()
		stone.name = "GradedRoad"
		stone.mesh = road_mesh
		stone.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		stone.set_meta("route", section.route)
		stone.set_meta("material_layout_version", 2)
		stone.set_meta("has_v2_surface_channels", true)
		group.root.add_child(stone)
		group.surface = stone
		group.paving = triangles
		_visibility(stone)
	if turnout_triangles > 0:
		var turnout_mesh: ArrayMesh = _v2_commit_mesh(turnout_acc, _road_material)
		if turnout_mesh != null and turnout_mesh.get_surface_count() > 0:
			var turnout_mi := MeshInstance3D.new()
			turnout_mi.name = "RoadsideTurnoutAprons"
			turnout_mi.mesh = turnout_mesh
			turnout_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			turnout_mi.layers |= GroundContacts.RECEIVER_LAYER
			turnout_mi.set_meta("regional_role", "roadside_turnout")
			turnout_mi.set_meta("route", section.route)
			turnout_mi.set_meta("turnout_triangles", turnout_triangles)
			turnout_mi.set_meta("material_layout_version", 2)
			turnout_mi.set_meta("has_v2_surface_channels", true)
			group.root.add_child(turnout_mi)
			group["turnout_surface"] = turnout_mi
			_visibility(turnout_mi)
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
	var river_pos := PackedVector3Array()
	var river_nrm := PackedVector3Array()
	var river_col := PackedColorArray()
	var river_uv2 := PackedVector2Array()
	var river_idx := PackedInt32Array()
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
			river_nrm.append(Vector3.UP)
			river_uv2.append(Vector2(depth, shore))
			river_col.append(Color(1.0 - smoothstep(0.0, 2.5, shore), 0, 1, smoothstep(0.0, 0.4, depth)))
			river_pos.append(Vector3(pos.x, stage if valid else 0.0, pos.y))
			if col == 0 or row == 0 or not valid:
				continue
			var a := idx - cols - 1
			if wet[a] and wet[idx - 1] and wet[a + 1]:
				river_idx.append(a)
				river_idx.append(idx - 1)
				river_idx.append(idx)
				river_idx.append(a)
				river_idx.append(idx)
				river_idx.append(a + 1)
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
	var river_arrays: Array = []
	river_arrays.resize(Mesh.ARRAY_MAX)
	river_arrays[Mesh.ARRAY_VERTEX] = river_pos
	river_arrays[Mesh.ARRAY_NORMAL] = river_nrm
	river_arrays[Mesh.ARRAY_COLOR] = river_col
	river_arrays[Mesh.ARRAY_TEX_UV2] = river_uv2
	river_arrays[Mesh.ARRAY_INDEX] = river_idx
	var river_mesh := ArrayMesh.new()
	river_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, river_arrays)
	river_mesh.surface_set_material(0, shared_mat)
	var reach := MeshInstance3D.new()
	reach.name = "RiverReach"
	reach.set_meta("route", section.route)
	reach.set_meta("mean_depth_m", mean_depth)
	reach.set_meta("flow_speed_mps", speed)
	reach.set_meta("channel_slope", slope)
	reach.mesh = river_mesh
	reach.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	group.root.add_child(reach)
	group.surface = reach
	_visibility(reach)
	_water[section.id] = true
	return true


func _clear_surface(section: Dictionary, group: Dictionary) -> void:
	if is_instance_valid(group.surface):
		_release_node_resources_recursive(group.surface as Node)
		group.surface.free()
		group.surface = null
		group.paving = 0
		_water.erase(section.get("id", section.get("group", "")))
		_water.erase(section.get("group", ""))
	var ts_v: Variant = group.get("turnout_surface", null)
	if ts_v != null and is_instance_valid(ts_v) and ts_v is Node:
		var ts_n: Node = ts_v as Node
		_release_node_resources_recursive(ts_n)
		if ts_n.get_parent() != null:
			ts_n.get_parent().remove_child(ts_n)
		ts_n.free()
	group["turnout_surface"] = null
	_teardown_group_bridge_nodes(group)
	group["bridge_piers"] = 0


func _uniform_field(value: Color) -> ImageTexture:
	var field := Image.create(1, 1, false, Image.FORMAT_RGBAF)
	field.fill(value)
	return ImageTexture.create_from_image(field)


# ============================================================================
# Organic Narrow Beaten Forest Footpaths & Dirt/Pebble Trails (1.8m-2.6m)
# ============================================================================

static func _catmull_rom_2d(p0: Vector2, p1: Vector2, p2: Vector2, p3: Vector2, t: float) -> Vector2:
	var t2: float = t * t
	var t3: float = t2 * t
	return 0.5 * (
		(2.0 * p1)
		+ (-p0 + p2) * t
		+ (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2
		+ (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
	)


static func _smooth_footpath_polyline(ctrl: Array[Vector2], step_m: float = 2.0) -> PackedVector2Array:
	var out := PackedVector2Array()
	if ctrl.size() < 2:
		return out
	var n: int = ctrl.size()
	for i: int in range(n - 1):
		var p0: Vector2 = ctrl[maxi(0, i - 1)]
		var p1: Vector2 = ctrl[i]
		var p2: Vector2 = ctrl[i + 1]
		var p3: Vector2 = ctrl[mini(n - 1, i + 2)]
		var seg_len: float = p1.distance_to(p2)
		var divs: int = maxi(2, ceili(seg_len / maxf(step_m, 1.0)))
		for s: int in range(divs):
			var pt: Vector2 = _catmull_rom_2d(p0, p1, p2, p3, float(s) / float(divs))
			if out.is_empty() or out[out.size() - 1].distance_squared_to(pt) >= 0.4:
				out.append(pt)
	var last_pt: Vector2 = ctrl[n - 1]
	if out.is_empty() or out[out.size() - 1].distance_squared_to(last_pt) >= 0.25:
		out.append(last_pt)
	return out


static func _footpath_biome_palette(biome_id: String) -> Dictionary:
	match biome_id:
		"whispering_forest", "marsh_fen":
			return {
				"tread": Color("9a7c56"),
				"tread_alt": Color("866947"),
				"shoulder": Color("6e6246"),
				"skirt": Color("465132"),
				"pebble": Color("b2aca0"),
				"pebble_moss": Color("7b8164"),
			}
		"alpine_snowpeak", "highland_steppe":
			return {
				"tread": Color("9c8d74"),
				"tread_alt": Color("887a64"),
				"shoulder": Color("797365"),
				"skirt": Color("585e4d"),
				"pebble": Color("b4b6b8"),
				"pebble_moss": Color("848c7d"),
			}
		"terracotta_canyon":
			return {
				"tread": Color("b07d56"),
				"tread_alt": Color("9a6a47"),
				"shoulder": Color("865d3f"),
				"skirt": Color("6d4b34"),
				"pebble": Color("bc9678"),
				"pebble_moss": Color("96765b"),
			}
		"basalt_gorge":
			return {
				"tread": Color("635e59"),
				"tread_alt": Color("54504c"),
				"shoulder": Color("464442"),
				"skirt": Color("323132"),
				"pebble": Color("7d7e84"),
				"pebble_moss": Color("5b6056"),
			}
		_:
			return {
				"tread": Color("a1845c"),
				"tread_alt": Color("8e724d"),
				"shoulder": Color("756a4c"),
				"skirt": Color("4f5a38"),
				"pebble": Color("b4afa2"),
				"pebble_moss": Color("7f8567"),
			}


func _register_footpath_spec(fp_id: String, ctrl_points: Array[Vector2], biome_id: String, route_ref: String) -> void:
	var spine: PackedVector2Array = _smooth_footpath_polyline(ctrl_points, 2.2)
	if spine.size() < 4:
		return
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	var total_len: float = 0.0
	for i: int in range(spine.size()):
		var pt: Vector2 = spine[i]
		lo.x = minf(lo.x, pt.x)
		lo.y = minf(lo.y, pt.y)
		hi.x = maxf(hi.x, pt.x)
		hi.y = maxf(hi.y, pt.y)
		if i > 0:
			total_len += spine[i - 1].distance_to(pt)
	if total_len < 16.0:
		return
	var center: Vector2 = (lo + hi) * 0.5
	var spec: Dictionary = {
		"id": fp_id,
		"route_ref": route_ref,
		"biome_id": biome_id,
		"center": center,
		"length_m": total_len,
		"spine": spine,
		"phase": float(_hash_i32(int(floorf(center.x)), int(floorf(center.y)), _seed_value ^ fp_id.hash()) & 0xffff) * 0.0001,
	}
	_footpath_specs.append(spec)
	var indexed_cells: Dictionary = {}
	for i: int in range(0, spine.size(), 4):
		var c: Vector2i = _grid(spine[i])
		if not indexed_cells.has(c):
			indexed_cells[c] = true
			if not _footpath_cells.has(c):
				_footpath_cells[c] = []
			(_footpath_cells[c] as Array).append(spec)
	var cc: Vector2i = _grid(center)
	if not indexed_cells.has(cc):
		if not _footpath_cells.has(cc):
			_footpath_cells[cc] = []
		(_footpath_cells[cc] as Array).append(spec)

	# Register narrow segmented trail-centerline clearances ONLY in _exclusion_cells
	# (emit_to_terrain = false, reserve_for_props = false) so SeedEcotoneStream keeps
	# tree trunks clear of the beaten path while regional reservations stay tiny!
	var seg_stride: int = 5 # ~11m per segment (< 60 m^2 footprint)
	var seg_idx: int = 0
	var i0: int = 0
	while i0 < spine.size() - 1:
		var i1: int = mini(spine.size() - 1, i0 + seg_stride)
		var a: Vector2 = spine[i0]
		var b: Vector2 = spine[i1]
		if a.distance_squared_to(b) > 0.25:
			var d: Vector2 = a.direction_to(b)
			var perp := Vector2(-d.y, d.x) * 1.85
			var poly := PackedVector2Array([a - perp, b - perp, b + perp, a + perp])
			var rec: Dictionary = Plan.footprint("%s/seg_%d" % [fp_id, seg_idx], "footpath", poly)
			_add_exclusion(rec, false, false)
			seg_idx += 1
		i0 = i1


func _plan_wilderness_footpaths() -> void:
	_footpath_specs.clear()
	_footpath_cells.clear()
	if _atlas.is_empty():
		return

	# 1. Scenic winding beaten forest footpaths branching off Silverwoods postroad
	# through the wooded ecotone valley (including Shot 03/04 canopy vistas).
	var silver_west_ctrl: Array[Vector2] = [
		Vector2(2322.0, -838.0),
		Vector2(2308.0, -866.0),
		Vector2(2318.0, -906.0),
		Vector2(2358.0, -948.0),
		Vector2(2424.0, -996.0),
		Vector2(2504.0, -1046.0),
		Vector2(2590.0, -1098.0),
		Vector2(2668.0, -1148.0),
	]
	if _outside.call(Vector2(2424.0, -996.0)):
		_register_footpath_spec("fp_silverwoods_ecotone_west", silver_west_ctrl, "whispering_forest", "east_forest")
	var silver_east_ctrl: Array[Vector2] = [
		Vector2(2384.0, -882.0),
		Vector2(2434.0, -892.0),
		Vector2(2496.0, -928.0),
		Vector2(2560.0, -980.0),
		Vector2(2620.0, -1042.0),
	]
	if _outside.call(Vector2(2496.0, -928.0)):
		_register_footpath_spec("fp_silverwoods_ecotone_east", silver_east_ctrl, "whispering_forest", "east_forest")
	var silver_canopy_ctrl: Array[Vector2] = [
		Vector2(2415.0, -1075.0),
		Vector2(2468.0, -1052.0),
		Vector2(2528.0, -1032.0),
		Vector2(2594.0, -1024.0),
		Vector2(2662.0, -1018.0),
	]
	if _outside.call(Vector2(2528.0, -1032.0)):
		_register_footpath_spec("fp_silverwoods_canopy_north", silver_canopy_ctrl, "whispering_forest", "east_forest")

	# 2. Deterministic meandering dirt/pebble forest footpaths branching off all 7 postroads
	var vista_center := Vector2(2500.0, -1000.0)
	var fp_seq: int = 0
	for sec_i: int in range(_sections.size()):
		var sec: Dictionary = _sections[sec_i]
		if bool(sec.get("river", false)):
			continue
		var mid: Vector2 = (sec.a + sec.b) * 0.5
		var mid_belt: Dictionary = Plan.resolve_biome_belt(mid, _atlas)
		var mid_biome: String = str(mid_belt.get("biome_id", ""))
		var is_woodland: bool = mid_biome in ["whispering_forest", "eastmere_woods"]
		if not ((sec_i % 5 == 2) or (is_woodland and sec_i % 3 == 1)):
			continue
		if not _outside.call(mid) or _near_site(mid, 95.0) or _point_in_capital_masterplan(mid):
			continue
		if mid.distance_to(vista_center) < 270.0:
			continue
		var h: int = _hash_i32(int(floorf(mid.x)), int(floorf(mid.y)), _seed_value ^ 0x4f17a3)
		var side_sgn: float = 1.0 if ((h & 1) == 0) else -1.0
		var tan_d: Vector2 = sec.a.direction_to(sec.b)
		var side_v: Vector2 = (sec.side_a + sec.side_b) * 0.5
		var half_road: float = side_v.length()
		if half_road < 0.5:
			continue
		var side_n: Vector2 = side_v.normalized() * side_sgn
		var out_dir: Vector2 = (side_n * 0.78 + tan_d * (0.45 if ((h >> 1) & 1) == 0 else -0.45)).normalized()
		var sway_n := Vector2(-out_dir.y, out_dir.x)
		var start_pt: Vector2 = mid + side_n * (half_road + 0.8)
		var trail_len: float = 88.0 + float((h >> 3) % 52)
		var sway_amp: float = 6.5 + float((h >> 9) % 8)
		var sway_phase: float = float((h >> 13) & 0xff) * 0.025
		var ctrl: Array[Vector2] = [start_pt]
		for k: int in range(1, 7):
			var frac: float = float(k) / 6.0
			var cand: Vector2 = start_pt + out_dir * (trail_len * frac) + sway_n * (sin(frac * PI * 1.85 + sway_phase) * sway_amp * frac)
			if not _outside.call(cand) or _near_site(cand, 35.0) or _point_in_capital_masterplan(cand):
				break
			if k >= 2 and _near_road(cand, 6.0):
				break
			ctrl.append(cand)
		if ctrl.size() >= 4:
			var belt_info: Dictionary = Plan.resolve_biome_belt(ctrl[2], _atlas)
			var biome_id: String = str(belt_info.get("biome_id", "whispering_forest"))
			_register_footpath_spec("fp_postroad_%s_%d" % [str(sec.get("route", "r")), fp_seq], ctrl, biome_id, str(sec.get("route", "")))
			fp_seq += 1

	# 3. Scenic woodland footpaths branching cleanly out from the 8 secondary regional towns
	for site: Dictionary in _atlas.get("sites", []):
		if str(site.get("kind", "")) != "town":
			continue
		var sid: String = str(site.get("id", ""))
		if sid == "town_caravan_crossing" or sid.is_empty():
			continue
		var center := Vector2(float(site.get("x", 0.0)), float(site.get("z", 0.0)))
		var axis: Vector2 = Plan.settlement_axis(center, _sections)
		if axis.length_squared() < 1e-4:
			axis = Vector2.RIGHT
		var perp := Vector2(-axis.y, axis.x).normalized()
		var th: int = _hash_i32(int(floorf(center.x)), int(floorf(center.y)), _seed_value ^ sid.hash())
		# Start cleanly beyond the outer farmstead / perimeter fence ring (r ~ 68m -> 158m)
		var out_d: Vector2 = (axis * 0.42 + perp * 0.90).normalized()
		var sway_d := Vector2(-out_d.y, out_d.x)
		var start_p: Vector2 = center + out_d * 68.0
		var ctrl_t: Array[Vector2] = []
		for k: int in range(6):
			var frac: float = float(k) / 5.0
			var pt: Vector2 = start_p + out_d * (92.0 * frac) + sway_d * (sin(frac * PI * 1.6 + float(th & 0x3f) * 0.1) * 9.5 * frac)
			if not _outside.call(pt) or _near_road(pt, 6.5):
				if ctrl_t.size() >= 4:
					break
				continue
			ctrl_t.append(pt)
		if ctrl_t.size() >= 4:
			_register_footpath_spec("fp_town_%s" % sid, ctrl_t, str(site.get("biome_id", "whispering_forest")), sid)


## Builds one terrain-conforming beaten forest footpath ribbon (1.8m-2.6m wide,
## feathered buried skirts, compacted earth + mossy gravel shoulders, plus
## merged 3D multi-voxel edge pebbles/border stones in 1 single ArrayMesh draw call).
func _build_wilderness_footpaths(job: Dictionary, group: Dictionary, sample_ground: Callable) -> bool:
	if is_instance_valid(job.get("node", null)):
		return true
	var spec: Dictionary = job.get("spec", {}) as Dictionary
	var spine: PackedVector2Array = spec.get("spine", PackedVector2Array()) as PackedVector2Array
	if spine.size() < 4:
		return true

	var fp_id: String = str(spec.get("id", group.root.name))
	var biome_id: String = str(spec.get("biome_id", "whispering_forest"))
	var phase: float = float(spec.get("phase", 0.0))
	var pal: Dictionary = _footpath_biome_palette(biome_id)
	var col_tread: Color = pal["tread"] as Color
	var col_tread_alt: Color = pal["tread_alt"] as Color
	var col_shoulder: Color = pal["shoulder"] as Color
	var col_skirt: Color = pal["skirt"] as Color
	var col_pebble: Color = pal["pebble"] as Color
	var col_pebble_moss: Color = pal["pebble_moss"] as Color

	var n: int = spine.size()
	var row_sides: Array[Vector2] = []
	var row_fwds: Array[Vector2] = []
	var row_half_w: PackedFloat32Array = PackedFloat32Array()
	var row_supports: Array = []
	var row_s: PackedFloat32Array = PackedFloat32Array()
	var accum_s: float = 0.0

	for i: int in range(n):
		var pt: Vector2 = spine[i]
		if i > 0:
			accum_s += spine[i - 1].distance_to(pt)
		row_s.append(accum_s)
		var fwd: Vector2
		if i == 0:
			fwd = spine[0].direction_to(spine[1])
		elif i == n - 1:
			fwd = spine[n - 2].direction_to(spine[n - 1])
		else:
			fwd = (spine[i - 1].direction_to(pt) + pt.direction_to(spine[i + 1])).normalized()
		if fwd.length_squared() < 1e-4:
			fwd = Vector2.RIGHT
		var right := Vector2(-fwd.y, fwd.x)
		# Organic undulating trail width: 1.80m..2.65m (half_w: 0.90m..1.32m)
		var hw: float = clampf(1.08 + 0.16 * sin(accum_s * 0.095 + phase) + 0.07 * cos(accum_s * 0.23 + phase * 1.7), 0.90, 1.32)
		row_fwds.append(fwd)
		row_sides.append(right * hw)
		row_half_w.append(hw)

		var support := PackedFloat32Array()
		for ratio: float in [-1.0, 0.0, 1.0]:
			var probe: Vector2 = pt + right * (hw * ratio)
			var g: Dictionary = sample_ground.call(probe.x, probe.y)
			if bool(g.get("pending", false)):
				return false
			if not _outside.call(probe) or not Plan.dry_site(g, 31.0, 0.08):
				support.clear()
				break
			support.append(float(g.height_m))
		row_supports.append(support)

	var nat_kit: float = float(_biome_natural_kit_id(biome_id))
	var kit_tread := Vector2(V2_KIT_BEATEN_DIRT, V2_KIT_GRAVEL)
	var kit_shoulder := Vector2(V2_KIT_GRAVEL, nat_kit)
	var kit_skirt := Vector2(nat_kit, V2_KIT_BEATEN_DIRT)
	var kit_pebble := Vector2(V2_KIT_SCREE, V2_KIT_ROCK)
	var acc := V2SurfaceAcc.new()

	# 6-column cross-section: outer feathered mossy embankment skirts drop -0.42m
	# solidly into stepped voxel terrain (zero floating edges!), while gravel
	# shoulders (+0.24m) and crowned beaten earth tread (+0.34m) clear terrain steps cleanly.
	var cuts: Array[float] = [-1.24, -0.82, -0.34, 0.34, 0.82, 1.24]
	var y_offs: Array[float] = [-0.42, 0.24, 0.34, 0.34, 0.24, -0.42]
	var ribbon_tris: int = 0
	var prev_row_valid: bool = false
	var prev_support := PackedFloat32Array()
	var prev_verts: Array[Vector3] = []
	var prev_cols: Array[Color] = []
	var prev_norms: Array[Vector3] = []
	var pebble_count: int = 0

	for i: int in range(n):
		var support: PackedFloat32Array = row_supports[i] as PackedFloat32Array
		if support.size() != 3:
			prev_row_valid = false
			continue
		var pt: Vector2 = spine[i]
		var side: Vector2 = row_sides[i]
		var fwd: Vector2 = row_fwds[i]
		var hw: float = row_half_w[i]
		var s_m: float = row_s[i]

		var join: bool = prev_row_valid
		if join:
			for c: int in range(3):
				if absf(support[c] - prev_support[c]) > 0.65:
					join = false
					break

		var cross_grade: float = (support[2] - support[0]) / maxf(2.0 * hw, 0.5)
		var fwd_grade: float = (support[1] - prev_support[1]) / maxf(s_m - row_s[maxi(0, i - 1)], 0.5) if join else 0.0
		var horiz: Vector2 = side.normalized() * cross_grade + fwd * fwd_grade
		var nrm := Vector3(-horiz.x, 1.0, -horiz.y).normalized()

		var mottle: float = 0.5 + 0.5 * sin(pt.x * 0.17 + pt.y * 0.13 + phase)
		var tread_c: Color = col_tread.lerp(col_tread_alt, mottle * 0.65)
		var cur_verts: Array[Vector3] = []
		var cur_cols: Array[Color] = []
		var cur_norms: Array[Vector3] = []

		for col_i: int in range(cuts.size()):
			var r: float = cuts[col_i]
			var xz: Vector2 = pt + side * r
			var clamped_r: float = clampf(absf(r), 0.0, 1.0)
			var base_y: float = lerpf(support[1], support[0] if r < 0.0 else support[2], clamped_r)
			if absf(r) > 1.0:
				base_y -= (absf(r) - 1.0) * 0.12
			var vtx := Vector3(xz.x, base_y + y_offs[col_i], xz.y)
			var vc: Color
			if col_i == 0 or col_i == 5:
				vc = col_skirt.darkened(0.04 * mottle)
			elif col_i == 1 or col_i == 4:
				vc = col_shoulder.lerp(col_skirt, 0.25 * mottle)
			else:
				vc = tread_c
			cur_verts.append(vtx)
			cur_cols.append(vc)
			cur_norms.append(nrm)

		if join:
			for col_i: int in range(cuts.size() - 1):
				var q_kit: Vector2 = kit_skirt if (col_i == 0 or col_i == 4) else (kit_shoulder if (col_i == 1 or col_i == 3) else kit_tread)
				var q_blend: float = 0.45 if (col_i == 0 or col_i == 4) else (0.30 if (col_i == 1 or col_i == 3) else 0.18)
				_v2_push_quad_verts(
					acc,
					prev_verts[col_i], prev_verts[col_i + 1], cur_verts[col_i + 1], cur_verts[col_i],
					prev_norms[col_i], prev_norms[col_i + 1], cur_norms[col_i + 1], cur_norms[col_i],
					prev_cols[col_i], prev_cols[col_i + 1], cur_cols[col_i + 1], cur_cols[col_i],
					Vector2(float(col_i) / 5.0, 0.0), Vector2(float(col_i + 1) / 5.0, 0.0),
					Vector2(float(col_i + 1) / 5.0, 1.0), Vector2(float(col_i) / 5.0, 1.0),
					q_kit, Vector4(0.0, 0.15, 0.85, 0.0), Vector4(0.0, 0.0, 0.0, 0.65), q_blend
				)
				ribbon_tris += 2

			var ph: int = _hash_i32(int(floorf(pt.x * 2.0)), int(floorf(pt.y * 2.0)), _seed_value ^ (i * 97 + 13))
			if (ph % 3) != 0:
				var p_sgn: float = 1.0 if ((ph & 1) == 0) else -1.0
				var lat_r: float = 0.78 + float((ph >> 2) % 34) * 0.01
				var pxz: Vector2 = pt + side * (p_sgn * lat_r)
				var py: float = lerpf(support[1], support[0] if p_sgn < 0.0 else support[2], clampf(lat_r, 0.0, 1.0)) + 0.24
				var ang_off: float = float((ph >> 8) % 100) * 0.0628
				var pfwd2: Vector2 = fwd.rotated(ang_off)
				var prgt2 := Vector2(-pfwd2.y, pfwd2.x)
				var rx: float = 0.14 + float((ph >> 15) % 14) * 0.014
				var rz: float = 0.11 + float((ph >> 19) % 12) * 0.012
				var ry: float = 0.085 + float((ph >> 23) % 9) * 0.012
				var p_col: Color = col_pebble if ((ph >> 4) & 1) == 0 else col_pebble_moss
				_v2_push_pebble(
					acc,
					Vector3(pxz.x, py, pxz.y),
					Vector3(prgt2.x, 0.0, prgt2.y),
					Vector3(pfwd2.x, 0.0, pfwd2.y),
					rx, ry, rz,
					p_col.lightened(0.06),
					p_col.darkened(0.14),
					kit_pebble
				)
				pebble_count += 1
			if (ph % 6) == 0:
				var off_c: float = (float((ph >> 6) % 40) * 0.01 - 0.20) * hw
				var sxz: Vector2 = pt + side.normalized() * off_c
				var sy: float = support[1] + 0.33
				var sfwd2: Vector2 = fwd.rotated(float((ph >> 12) % 30) * 0.04 - 0.6)
				var srgt2 := Vector2(-sfwd2.y, sfwd2.x)
				_v2_push_pebble(
					acc,
					Vector3(sxz.x, sy, sxz.y),
					Vector3(srgt2.x, 0.0, srgt2.y),
					Vector3(sfwd2.x, 0.0, sfwd2.y),
					0.28, 0.06, 0.22,
					col_pebble.lightened(0.03),
					col_pebble.darkened(0.16),
					kit_pebble
				)
				pebble_count += 1

		prev_row_valid = true
		prev_support = support
		prev_verts = cur_verts
		prev_cols = cur_cols
		prev_norms = cur_norms

	if ribbon_tris == 0:
		group["footpaths"] = 0
		return true

	var mesh: ArrayMesh = _v2_commit_mesh(acc, GroundMaterial.shared())
	if mesh == null or mesh.get_surface_count() == 0:
		group["footpaths"] = 0
		return true

	var trail_mi := MeshInstance3D.new()
	trail_mi.name = "BeatenFootpathMesh"
	trail_mi.mesh = mesh
	trail_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	trail_mi.layers |= GroundContacts.RECEIVER_LAYER
	trail_mi.set_meta("mesh_source", "wilderness_beaten_footpath")
	trail_mi.set_meta("regional_role", "wilderness_footpath")
	trail_mi.set_meta("footpath_id", fp_id)
	trail_mi.set_meta("footpath_length_m", float(spec.get("length_m", 0.0)))
	trail_mi.set_meta("footpath_pebble_count", pebble_count)
	trail_mi.set_meta("footpath_triangles", ribbon_tris)
	trail_mi.set_meta("material_layout_version", 2)
	trail_mi.set_meta("has_v2_surface_channels", true)
	group.root.add_child(trail_mi)
	job.node = trail_mi
	group["footpaths"] = 1
	_visibility(trail_mi)
	return true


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
	var town_door_footpaths := 0
	var town_cottage_yards := 0
	var town_agricultural_beds := 0
	var town_backdrop_trees := 0
	var town_backdrop_shrubs := 0
	var town_verge_clusters := 0
	var town_verge_multimesh_batches := 0
	var settlement_terrace_grounds := 0
	var settlement_terrace_bands := 0
	var town_plinths := 0
	var footpaths := 0
	var rejected := 0
	var rejected_lots := []
	var crossings_without_bearing := 0
	var vignette_archetypes: Dictionary = {}
	var active_lairs: Array[String] = []
	var active_lair_factions: Dictionary = {}
	var active_settlement_variants: Dictionary = {}
	var roadside_landmarks: int = 0
	for key: String in _groups:
		var group: Dictionary = _groups[key]
		if group.kind in ["capital", "town"] and group.buildings > 0:
			sites.append(key)
		elif group.kind in ["village", "post_station", "hamlet", "solo_outpost_shrine", "market_town", "fortified_town", "capital_district", "camp"] and group.assets > 0:
			procedural_sites.append(key)
		elif group.kind == "monster_lair" and group.assets > 0:
			active_lairs.append(key)
			var lfac: String = str(group.get("lair_faction_id", ""))
			if not lfac.is_empty():
				active_lair_factions[lfac] = int(active_lair_factions.get(lfac, 0)) + 1
		var lvid_s: String = str(group.get("layout_variant_id", ""))
		if not lvid_s.is_empty():
			active_settlement_variants[key] = lvid_s
		roadside_landmarks += int(group.get("roadside_landmarks", 0))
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
		town_door_footpaths += int(group.get("town_door_footpaths", 0))
		town_cottage_yards += int(group.get("town_cottage_yards", 0))
		town_agricultural_beds += int(group.get("town_agricultural_beds", 0))
		town_backdrop_trees += int(group.get("town_backdrop_trees", 0))
		town_backdrop_shrubs += int(group.get("town_backdrop_shrubs", 0))
		town_verge_clusters += int(group.get("town_verge_clusters", 0))
		town_verge_multimesh_batches += int(group.get("town_verge_multimesh_batches", 0))
		if bool(group.get("terrace_ground_mounted", false)):
			settlement_terrace_grounds += 1
		settlement_terrace_bands += int(group.get("terrace_ground_bands", 0))
		footpaths += int(group.get("footpaths", 0))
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
		"active_lairs": active_lairs,
		"active_lair_factions": active_lair_factions,
		"active_settlement_variants": active_settlement_variants,
		"roadside_landmarks": roadside_landmarks,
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
		"town_door_footpaths": town_door_footpaths, "town_cottage_yards": town_cottage_yards,
		"town_agricultural_beds": town_agricultural_beds,
		"town_backdrop_trees": town_backdrop_trees, "town_backdrop_shrubs": town_backdrop_shrubs,
		"town_verge_clusters": town_verge_clusters,
		"town_verge_multimesh_batches": town_verge_multimesh_batches,
		"settlement_terrace_grounds": settlement_terrace_grounds,
		"settlement_terrace_bands": settlement_terrace_bands,
		"footpath_count": footpaths,
		"postroad_relief_owned": is_postroad_relief_owned(),
		"wild_scenes": scenes, "groups": _groups.size(),
		"pending": _queue.size() + _wild_cells.size() + _vignette_cells.size(), "rejected": rejected, "rejected_lots": rejected_lots,
		"crossings_without_bearing": crossings_without_bearing, "missing": _missing.keys(),
		"round5_catalog_missing": _round5_catalog.get("missing", PackedStringArray()), "ecology": _ecotone.status(),
		"town_precincts": _town_precinct_summary.duplicate(true),
		"town_precinct_pending": _town_precinct_pending_ids.size(),
		"town_precinct_interactables": _town_precinct_interactables.size()}
