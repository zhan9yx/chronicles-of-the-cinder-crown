class_name WorldStreamingService
extends "res://scripts/world_services/world_service_base.gd"

## Service 3/11: World streaming orchestration (districts, terrain coordinator,
## quality tier streaming budget, v5/v6/v7 capital site & horizon, prop dresser,
## wilderness chunk streaming, M2-08 town precinct dressing & interactables).

const VALID_TIERS: Array[String] = ["Low", "Medium", "High", "Ultra"]
const TRACK_A3_STREAM_PATH: String = "res://scripts/seed_world_stream.gd"
const TRACK_B4_TERRAIN_STREAMER_PATH: String = "res://scripts/seed_terrain_streamer.gd"
const V02_MICRO_LANDSCAPE_PATH: String = "res://scripts/seed_micro_landscape_runtime.gd"
const V06_CITY_COMPOSITION_RUNTIME_PATH: String = "res://scripts/seed_city_composition_runtime.gd"
const V06_COMPOSITION_PLAN_PATH: String = "res://data/capital_composition_v06.json"
const CITY_NAVIGATION_PATH: String = "res://scripts/city_navigation.gd"
const WildernessComposition = preload("res://scripts/seed_wilderness_composition.gd")
const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")
const LocalGeometry = preload("res://scripts/seed_local_geometry.gd")
const WildernessRegionalStream = preload("res://scripts/seed_regional_stream.gd")
const StudioSites := preload("res://scripts/seed_studio_sites.gd")
const StudioFlow := preload("res://scripts/seed_studio_flow.gd")
const PatchStream := preload("res://scripts/seed_surface_patch_streamer.gd")
const NativeVisibility = preload("res://scripts/seed_native_visibility.gd")
const CapitalMasterplanHydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const StreamingGovernorScript = preload("res://scripts/performance/streaming_governor.gd")
const CapitalInteriorAndPatrol = preload("res://scripts/seed_capital_interior_and_patrol.gd")
const StreetReliefBuilder = preload("res://scripts/v6_street_relief_builder.gd")

const PROP_VIEWER_THROTTLE_S: float = 0.25
const PROP_VIEWER_MOVE_M: float = 2.0
const WILDERNESS_CHUNK_SIZE_M: float = 64.0
const ROAD_CORRIDOR_BUFFER_M: float = 2.5
const WILDERNESS_HYDRATE_RADIUS_CHUNKS: int = 2
const WILDERNESS_DEHYDRATE_RADIUS_CHUNKS: int = 3
const WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M: float = 20.0
const WILDERNESS_CAPITAL_CENTER_XZ: Vector2 = Vector2(40.0, -640.0)
const WILDERNESS_CAPITAL_INNER_RADIUS_M: float = 620.0
const WILDERNESS_SHADOW_CUTOFF_M: float = 25.0
const SURFACE_LOOT_CHEST_ENTRY_ID: String = "c1_furn_mithril_clasped_camphor_chest"
const PILOT_CAPITAL_SITE_ID: String = "pilot_port_hydro_megacity"
const DISTANT_CAPITAL_SITE_IDS: Array[String] = [
	"capital_morningstar_dawncrest",
	"capital_emeraldbough_whitebirch",
	"capital_copperanvil_ironvein",
	"capital_ironthorn_frostgate",
]

const WILDERNESS_BIOME_FEATURE_POOLS: Dictionary = {
	"coastal_bay": [
		{"id": "c1_furn_mithril_clasped_camphor_chest", "kind": "chest", "label": "海岸沉船樟木宝箱", "hint": "按 E 开启海岸补给箱"},
		{"id": "c5_furn_navigator_octagonal_globe_chart_chest", "kind": "chest", "label": "航海士八角海图箱", "hint": "按 E 搜寻海图补给箱"},
		{"id": "c6_enc_smuggler_camp", "kind": "wilderness_stamp", "label": "暗礁走私营地遗物", "hint": "按 E 查探走私遗物"},
	],
	"wildflower_meadow": [
		{"id": "c3_sk_furn_carved_eagle_falcon_perch_chest", "kind": "chest", "label": "草原雕纹旅商宝箱", "hint": "按 E 开启旅商宝箱"},
		{"id": "c6_enc_spilled_ale_barrels", "kind": "chest", "label": "倾覆商队酒桶补给", "hint": "按 E 搜寻遗落补给"},
		{"id": "c10_frm_shepherd_cairn_marker", "kind": "wilderness_stamp", "label": "牧人界石堆", "hint": "按 E 查探牧人界碑"},
	],
	"whispering_forest": [
		{"id": "c6_homeland_elf_moss_waystone", "kind": "wilderness_stamp", "label": "林间苔石路碑", "hint": "按 E 查探古林路碑"},
		{"id": "c10_run_forester_antler_shrine", "kind": "wilderness_stamp", "label": "守林人鹿角路祠", "hint": "按 E 查探林间路祠"},
		{"id": "c3_sk_furn_carved_eagle_falcon_perch_chest", "kind": "chest", "label": "林道旅人补给箱", "hint": "按 E 开启林道补给箱"},
	],
	"terracotta_canyon": [
		{"id": "c3_ca_furn_riveted_strongbox_vault_counter", "kind": "chest", "label": "铆铁商队坚固金库箱", "hint": "按 E 开启铆铁宝箱"},
		{"id": "c10_alp_dwarven_boundary_cairn", "kind": "wilderness_stamp", "label": "矮人赤岩界碑石堆", "hint": "按 E 查探赤岩界碑"},
		{"id": "c6_enc_stolen_tax_chest", "kind": "chest", "label": "峡道劫掠税银箱", "hint": "按 E 开启税银宝箱"},
	],
	"highland_steppe": [
		{"id": "c3_sk_furn_carved_eagle_falcon_perch_chest", "kind": "chest", "label": "高原游牧雕纹箱", "hint": "按 E 开启高原补给箱"},
		{"id": "c10_frm_shepherd_cairn_marker", "kind": "wilderness_stamp", "label": "高原商道石冢", "hint": "按 E 查探商道石冢"},
		{"id": "c10_rdw_roadside_blessing_shrine", "kind": "wilderness_stamp", "label": "路畔祈福小祠", "hint": "按 E 查探路畔小祠"},
	],
	"basalt_gorge": [
		{"id": "c3_ca_furn_riveted_strongbox_vault_counter", "kind": "chest", "label": "玄武峡谷铆铁补给箱", "hint": "按 E 开启峡谷宝箱"},
		{"id": "c10_alp_dwarven_boundary_cairn", "kind": "wilderness_stamp", "label": "玄武岩矮人石堆", "hint": "按 E 查探矮人石堆"},
		{"id": "c6_homeland_dwarf_anvil_marker", "kind": "wilderness_stamp", "label": "铁砧谷道界标", "hint": "按 E 查探谷道界标"},
	],
	"alpine_snowpeak": [
		{"id": "c10_alp_dwarven_boundary_cairn", "kind": "wilderness_stamp", "label": "雪岭矮人界石冢", "hint": "按 E 查探雪岭界碑"},
		{"id": "c10_run_traveler_prayer_cairn", "kind": "wilderness_stamp", "label": "山口旅人祈愿石冢", "hint": "按 E 查探山口石冢"},
		{"id": "c3_ca_furn_riveted_strongbox_vault_counter", "kind": "chest", "label": "雪隘远征军铆铁箱", "hint": "按 E 开启远征补给箱"},
	],
	"marsh_fen": [
		{"id": "c10_run_roadside_earth_shrine", "kind": "wilderness_stamp", "label": "雾泽泥石小祠", "hint": "按 E 查探雾泽小祠"},
		{"id": "c5_bio_roadside_moss_cairn_wayshrine", "kind": "wilderness_stamp", "label": "青苔石冢路神龛", "hint": "按 E 查探路神龛"},
		{"id": "c1_furn_mithril_clasped_camphor_chest", "kind": "chest", "label": "沼岸防潮樟木补给箱", "hint": "按 E 开启防潮补给箱"},
	],
}


class LiveWorldBearingProvider extends RefCounted:
	var world_gen_node: Node = null
	var world_stream: Node = null
	var terrain_streamer: Node = null
	var capital_mode: bool = true
	var streamed: bool = false

	func query_bearing_v7(probes: Array) -> Dictionary:
		var out_results: Array = []
		var verified_count: int = 0
		var raw_by_id: Dictionary = {}

		if world_gen_node != null and is_instance_valid(world_gen_node) and world_gen_node.has_method("query_bearing_v7"):
			var wg_ret: Variant = world_gen_node.call("query_bearing_v7", probes)
			if wg_ret is Dictionary and (wg_ret as Dictionary).get("results", null) is Array:
				for item_raw: Variant in ((wg_ret as Dictionary)["results"] as Array):
					if item_raw is Dictionary:
						var id_s: String = str((item_raw as Dictionary).get("probe_id", (item_raw as Dictionary).get("id", "")))
						if not id_s.is_empty():
							raw_by_id[id_s] = item_raw

		for i: int in range(probes.size()):
			var p_raw: Variant = probes[i]
			if not (p_raw is Dictionary):
				continue
			var pd: Dictionary = p_raw as Dictionary
			var pid: String = str(pd.get("probe_id", pd.get("id", "probe_%d" % i)))
			var px: float = float(pd.get("x", 0.0))
			var pz: float = float(pd.get("z", 0.0))
			var hint_y: float = float(pd.get("hint_y", float(pd.get("start_y", 4.0)) - 4.0))

			if raw_by_id.has(pid):
				var r_dict: Dictionary = raw_by_id[pid] as Dictionary
				if bool(r_dict.get("authoritative_verified", false)) and bool(r_dict.get("found", false)):
					verified_count += 1
					out_results.append(r_dict)
					continue

			var sampled_y: float = hint_y
			var found_ground: bool = false
			var source_tag: String = "relief_columns"
			if capital_mode and world_stream != null and is_instance_valid(world_stream) and world_stream.has_method("get_ground_height_at"):
				var gh_v: Variant = world_stream.call("get_ground_height_at", Vector2(px, pz))
				if gh_v is float or gh_v is int:
					var gy: float = float(gh_v)
					if is_finite(gy) and absf(gy - hint_y) <= 24.0:
						sampled_y = gy
						found_ground = true
						source_tag = "engineered_column"

			if not found_ground and terrain_streamer != null and is_instance_valid(terrain_streamer):
				if terrain_streamer.has_method("sample_wilderness_biome_and_ground"):
					var wb: Dictionary = terrain_streamer.call("sample_wilderness_biome_and_ground", Vector3(px, hint_y, pz), streamed) as Dictionary
					if wb.get("pending", false):
						return {"ok": false, "pending": true}
					if bool(wb.get("ok", false)):
						var wy: float = float(wb.get("height_m", hint_y))
						if is_finite(wy):
							sampled_y = wy
							found_ground = true
							source_tag = "relief_columns"
				elif terrain_streamer.has_method("sample_biome_and_height"):
					var sb: Dictionary = terrain_streamer.call("sample_biome_and_height", Vector3(px, hint_y, pz)) as Dictionary
					if bool(sb.get("ok", false)):
						var sy: float = float(sb.get("height_m", hint_y))
						if is_finite(sy):
							sampled_y = sy
							found_ground = true
							source_tag = "relief_columns"

			if found_ground:
				verified_count += 1
				out_results.append({
					"probe_id": pid,
					"id": pid,
					"y_m": sampled_y,
					"found": true,
					"authoritative_verified": true,
					"is_macro_fallback": false,
					"bearing_source": source_tag,
					"layer": "bearing",
				})
			else:
				out_results.append({
					"probe_id": pid,
					"id": pid,
					"y_m": hint_y,
					"found": false,
					"authoritative_verified": false,
					"is_macro_fallback": true,
					"bearing_source": "none",
					"layer": "bearing",
				})

		return {
			"ok": true,
			"probe_count": out_results.size(),
			"verified_count": verified_count,
			"all_verified": out_results.size() > 0 and verified_count == out_results.size(),
			"results": out_results,
		}


# M1-11 core service state
var _focus_position: Vector3 = Vector3(-312.0, 34.0, -520.0)
var _quality_tier: String = "High"
var _active_district_id: String = "hydro_mill"
var _terrain_coordinator: RefCounted = null
var _terrain_root: Node3D = null

# World streaming, terrain, composition & horizon single-owner state
var _hydrator: RefCounted = null
var _catalog_spawner_registry: RefCounted = null
var _catalog_spawner_summary: Dictionary = {}
var _world_stream: Node = null
var _terrain_streamer: Node = null
var _v5_horizon: Horizon = null
var _owns_v5_horizon: bool = false
var _city_navigation: Node = null
var _owns_city_navigation: bool = false
var _city_composition_runtime: SeedCityCompositionRuntime = null
var _v6_composition_active: bool = false
var _v6_refined_streaming_active: bool = false
var _v7_visual_site_active: bool = false
var _v7_site_revision_id: int = -1
var _v7_site_revision_dict: Dictionary = {}
var _v7_unified_revisions: Dictionary = {}
var _v7_site_solution: Dictionary = {}
var _v7_water_domain: Dictionary = {}
var _v7_prepared_site: Dictionary = {}
var _v7_mount_report: Dictionary = {}
var _v7_bearing_audit: Dictionary = {}
var _v7_shoreline_active: bool = false
var _v7_prepared_for_deferred_mount: bool = false
var _v6_prepared_for_deferred_mount: bool = false
var _v5_deferred_support_fn: Callable = Callable()
var _v5_deferred_outer_prewarm_ids: Array[String] = []
var _v7_last_focus_xform: Transform3D = Transform3D.IDENTITY
var _v7_last_focus_fov_deg: float = 60.0
var _v7_last_focus_vp_size: Vector2i = Vector2i(1280, 720)
var _v7_focus_initialized: bool = false

var _micro_landscape: Node3D = null
var _using_v02_micro_landscape: bool = false
var _micro_landscape_dioramas_attached_v5: bool = false
var _last_diorama_clearing_sig: String = ""
var _using_track_a3_world: bool = false
var _using_track_b4_terrain: bool = false
var _world_layout_cache: Dictionary = {}
var _last_terrain_stream_pos: Vector3 = Vector3(1e9, 1e9, 1e9)
var _last_terrain_tier: String = ""
var _loaded_glb_count: int = 0

var _studio_sites := StudioSites.new()
var _studio_flow := StudioFlow.new()
var _surface_patches: Node3D = null
var _native_visibility: NativeVisibility = null

# Prop dresser, interior RoomStream, regional stream (M2-08), & dynamic wilderness chunks
var _prop_dresser: SeedPropDresser = null
var _room_stream: RoomStream = null
var _prop_dresser_v7_active: bool = false
var _prop_dresser_capital_summary: Dictionary = {}
var _prop_viewer_accum_s: float = 0.0
var _wilderness_retry_s: float = 0.0
var _pending_accent_key: Array = []
var _pending_accents: Array[Dictionary] = []
var _prop_viewer_last_pos: Vector3 = Vector3(1e9, 1e9, 1e9)
var _surface_loot_chests_root: Node3D = null
var _surface_loot_chest_records: Array[Dictionary] = []
var _wilderness_chunk_root: Node3D = null
var _wilderness_dressed_chunks: Dictionary = {}
var _wilderness_last_center_chunk: Vector2i = Vector2i(2147483647, 2147483647)
var _wilderness_chunks_hydrated_total: int = 0
var _wilderness_chunks_dehydrated_total: int = 0
var _wilderness_registry_picks_total: int = 0
var _wilderness_hydrate_radius_chunks: int = WILDERNESS_HYDRATE_RADIUS_CHUNKS
var _wilderness_dehydrate_radius_chunks: int = WILDERNESS_DEHYDRATE_RADIUS_CHUNKS
var _wilderness_bearing_adapter: RefCounted = null
var _wilderness_regions: WildernessRegionalStream = null
var _wilderness_regions_configured: bool = false
var _lair_floor_sampler_wired: bool = false
var _active_capital_id: String = PILOT_CAPITAL_SITE_ID
var _hydrated_capitals: Dictionary = {PILOT_CAPITAL_SITE_ID: true}
var _deferred_capitals: Array[String] = [
	"capital_morningstar_dawncrest",
	"capital_emeraldbough_whitebirch",
	"capital_copperanvil_ironvein",
	"capital_ironthorn_frostgate",
]
var _wilderness_atlas: Dictionary = {}
var _wilderness_atlas_road_cells: Dictionary = {} # Vector2i(cx, cz) -> Array[Dictionary{a, b, road_id, width_m}]
var _wilderness_capital_masks: Array = []
var _visited_districts: Dictionary = {"hydro_mill": true}

# M4-02 unified streaming governor + optional V5CapitalMasterplanHydrator integration
var _streaming_governor: SeedStreamingGovernor = null
var _capital_masterplan_hydrator: RefCounted = null
var _capital_masterplan_root: Node3D = null
var _capital_masterplan_report: Dictionary = {}
var _capital_masterplan_prop_batches: Array[MultiMeshInstance3D] = []
var _live_upper_terrace_spine_root: Node3D = null
var _live_upper_terrace_spine_report: Dictionary = {}
var _active_capital_interiors: Dictionary = {} # building_id -> Dictionary{root, capital_id, center}
var _capital_interior_root: Node3D = null
var _wilderness_chunk_camp_ids: Dictionary = {} # chunk_key -> camp_id
var _hydrated_monster_camps: Dictionary = {} # camp_id -> Dictionary{chunk_key, root_node, prop_nodes, actor_ids, archetype, lair_tier}
var _hydrated_expansion_chunks: Dictionary = {} # chunk_key -> Dictionary{ok, chunk_key, sub_biome_id, polity_id, ...}

var _districts: Array[Dictionary] = [
	{
		"id": "hydro_mill",
		"name": "水磨坊",
		"subtitle": "Hydro-Mill",
		"pos": Vector3(0.0, 1.4, 9.5),
		"yaw": 0.0,
		"pitch": -14.0,
	},
	{
		"id": "harbor_quay",
		"name": "港湾码头",
		"subtitle": "Harbor Quay",
		"pos": Vector3(-36.0, 2.4, 52.0),
		"yaw": 162.0,
		"pitch": -12.0,
	},
	{
		"id": "market_plaza",
		"name": "下城集市",
		"subtitle": "Market Plaza",
		"pos": Vector3(24.0, 5.4, -42.0),
		"yaw": -18.0,
		"pitch": -12.0,
	},
	{
		"id": "guild_terrace",
		"name": "公会台地",
		"subtitle": "Guild Terrace",
		"pos": Vector3(-30.0, 11.4, -84.0),
		"yaw": 14.0,
		"pitch": -14.0,
	},
	{
		"id": "citadel_crown",
		"name": "烬冠王城",
		"subtitle": "Citadel Crown",
		"pos": Vector3(0.0, 22.4, -148.0),
		"yaw": 180.0,
		"pitch": -16.0,
	},
	{
		"id": "wilds_camp",
		"name": "城外荒野",
		"subtitle": "Wilds Camp",
		"pos": Vector3(62.0, 3.4, -18.0),
		"yaw": -42.0,
		"pitch": -12.0,
	},
]


func get_service_id() -> StringName:
	return &"world_streaming"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"streaming.focus_position",
		"streaming.quality_tier",
		"streaming.active_district_id",
		"streaming.terrain_coordinator_state",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_bootstrap", "world_clock"])


func bind_terrain_coordinator(coordinator: RefCounted) -> Error:
	if coordinator == null:
		return ERR_INVALID_PARAMETER
	_terrain_coordinator = coordinator
	return OK


func get_terrain_coordinator() -> RefCounted:
	return _terrain_coordinator


func get_terrain_streamer() -> Node:
	return _terrain_streamer


func get_streaming_governor() -> SeedStreamingGovernor:
	if _streaming_governor == null:
		_streaming_governor = StreamingGovernorScript.new()
		_streaming_governor.configure(_quality_tier)
	return _streaming_governor


func set_wilderness_hydration_radii(hydrate_radius: int, dehydrate_radius: int = -1) -> Dictionary:
	_wilderness_hydrate_radius_chunks = clampi(hydrate_radius, 2, 4)
	var min_dehydrate: int = _wilderness_hydrate_radius_chunks + 1
	_wilderness_dehydrate_radius_chunks = maxi(min_dehydrate, dehydrate_radius) if dehydrate_radius > 0 else min_dehydrate
	return {
		"hydrate_radius_chunks": _wilderness_hydrate_radius_chunks,
		"dehydrate_radius_chunks": _wilderness_dehydrate_radius_chunks,
	}


func get_wilderness_hydrate_radius_chunks() -> int:
	return _wilderness_hydrate_radius_chunks


func get_wilderness_dehydrate_radius_chunks() -> int:
	return _wilderness_dehydrate_radius_chunks


func observe_governor_frame_load(cpu_frame_ms: float, gpu_frame_ms: Variant = "unknown") -> Dictionary:
	var gov: SeedStreamingGovernor = get_streaming_governor()
	var state: Dictionary = gov.observe_frame_load(cpu_frame_ms, gpu_frame_ms)
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("set_streaming_governor"):
		_terrain_streamer.call("set_streaming_governor", gov)
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("set_streaming_governor"):
		_world_stream.call("set_streaming_governor", gov)
	return state


func _resolve_shared_terrain_edits_node() -> Node:
	if _context != null and _context.terrain_edits_node != null and is_instance_valid(_context.terrain_edits_node):
		return _context.terrain_edits_node
	var inter: Variant = _peer(&"world_interaction")
	if inter != null and inter.has_method("get_terrain_edits_node"):
		var n_v: Variant = inter.call("get_terrain_edits_node")
		if n_v is Node and is_instance_valid(n_v):
			if _context != null:
				_context.terrain_edits_node = n_v as Node
			return n_v as Node
	return null


func _wire_shared_terrain_edits_and_governor() -> void:
	var gov: SeedStreamingGovernor = get_streaming_governor()
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("set_streaming_governor"):
		_world_stream.call("set_streaming_governor", gov)
	if _terrain_streamer == null or not is_instance_valid(_terrain_streamer):
		return
	if _terrain_streamer.has_method("set_streaming_governor"):
		_terrain_streamer.call("set_streaming_governor", gov)
	var shared_edits: Node = _resolve_shared_terrain_edits_node()
	if shared_edits != null:
		if _terrain_streamer.has_method("set_shared_terrain_edits_node"):
			_terrain_streamer.call("set_shared_terrain_edits_node", shared_edits, false)
	elif _terrain_streamer.has_method("get_terrain_edits_node"):
		var ts_edits_v: Variant = _terrain_streamer.call("get_terrain_edits_node")
		if ts_edits_v is Node and is_instance_valid(ts_edits_v):
			if _context != null:
				_context.terrain_edits_node = ts_edits_v as Node
			var inter: Variant = _peer(&"world_interaction")
			if inter != null and inter.has_method("set_terrain_edits_node"):
				inter.call("set_terrain_edits_node", ts_edits_v as Node, false)


func hydrate_greyharbor_masterplan(blueprint_path: String = "", options: Dictionary = {}) -> Dictionary:
	teardown_greyharbor_masterplan()
	var w: Variant = _world()
	var host: Node3D = null
	if w != null and w.get("world_stream_root") != null and is_instance_valid(w.world_stream_root):
		host = w.world_stream_root
	elif _terrain_root != null and is_instance_valid(_terrain_root):
		host = _terrain_root
	elif _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
		host = _context.world_root

	_capital_masterplan_hydrator = CapitalMasterplanHydratorScript.new()
	if _hydrator != null:
		_capital_masterplan_hydrator.set("_asset_hydrator", _hydrator)

	var eff_path: String = blueprint_path.strip_edges()
	var report: Dictionary = {}
	if eff_path.is_empty():
		report = _capital_masterplan_hydrator.call("hydrate_masterplan_from_path", V5CapitalMasterplanLoader.DEFAULT_GREYHARBOR_REL_PATH, options) as Dictionary
	else:
		report = _capital_masterplan_hydrator.call("hydrate_masterplan_from_path", eff_path, options) as Dictionary

	if bool(report.get("ok", false)):
		var root_v: Variant = report.get("root", null)
		if root_v is Node3D and is_instance_valid(root_v):
			_capital_masterplan_root = root_v as Node3D
			if host != null and _capital_masterplan_root.get_parent() == null:
				host.add_child(_capital_masterplan_root)
			var batch_min: int = maxi(2, int(options.get("multimesh_min_repeat", 3)))
			var batch_report: Dictionary = batch_repeated_masterplan_props_to_multimesh(_capital_masterplan_root, batch_min)
			report["prop_multimesh_batching"] = batch_report
	_capital_masterplan_report = report.duplicate(true)
	return report


func batch_repeated_masterplan_props_to_multimesh(root_node: Node3D, min_repeat_count: int = 3) -> Dictionary:
	var summary: Dictionary = {
		"ok": true,
		"batches_created": 0,
		"instances_batched": 0,
		"nodes_replaced": 0,
		"draw_calls_saved": 0,
	}
	if root_node == null or not is_instance_valid(root_node):
		summary["ok"] = false
		return summary

	var props_container: Node = root_node.get_node_or_null("Props")
	var scan_root: Node = props_container if props_container != null else root_node
	var threshold: int = maxi(2, min_repeat_count)

	# Group repeated static single-mesh prop nodes by (entry_id, mesh_rid, material_rid)
	var groups: Dictionary = {}
	for child: Node in scan_root.get_children():
		if not (child is Node3D):
			continue
		var prop_node: Node3D = child as Node3D
		if prop_node.has_meta("interactable_id") or prop_node.has_meta("skip_multimesh_batch"):
			continue
		var single_mesh: MeshInstance3D = _find_single_static_mesh_in_prop(prop_node)
		if single_mesh == null or single_mesh.mesh == null:
			continue
		var eid: String = str(prop_node.get_meta("entry_id", prop_node.get_meta("asset_id", "")))
		var mesh_res: Mesh = single_mesh.mesh
		var mat_res: Material = single_mesh.get_active_material(0)
		var gkey: String = "%s|%d|%d" % [
			eid,
			mesh_res.get_instance_id(),
			mat_res.get_instance_id() if mat_res != null else 0,
		]
		if not groups.has(gkey):
			groups[gkey] = {
				"entry_id": eid,
				"mesh": mesh_res,
				"material": mat_res,
				"cast_shadow": single_mesh.cast_shadow,
				"vis_end": single_mesh.visibility_range_end,
				"items": [],
			}
		var rel_xf: Transform3D = _compute_relative_transform(scan_root as Node3D, single_mesh)
		(groups[gkey]["items"] as Array).append({"root": prop_node, "xform": rel_xf})

	var batch_idx: int = 0
	for gkey_v: Variant in groups.keys():
		var grp: Dictionary = groups[gkey_v] as Dictionary
		var items: Array = grp["items"] as Array
		if items.size() < threshold:
			continue
		var mesh_res: Mesh = grp["mesh"] as Mesh
		var mesh_aabb: AABB = mesh_res.get_aabb()
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = mesh_res
		mm.instance_count = items.size()
		mm.visible_instance_count = items.size()
		var combined_aabb := AABB()
		for i: int in range(items.size()):
			var xf: Transform3D = (items[i] as Dictionary)["xform"] as Transform3D
			mm.set_instance_transform(i, xf)
			var b: AABB = xf * mesh_aabb
			combined_aabb = b if i == 0 else combined_aabb.merge(b)
		mm.custom_aabb = combined_aabb

		var mmi := MultiMeshInstance3D.new()
		mmi.name = "MasterplanPropBatch_%d_%s" % [batch_idx, str(grp["entry_id"]).validate_node_name()]
		mmi.multimesh = mm
		if grp["material"] != null:
			mmi.material_override = grp["material"] as Material
		mmi.cast_shadow = int(grp["cast_shadow"]) as GeometryInstance3D.ShadowCastingSetting
		var vis_end: float = float(grp["vis_end"])
		mmi.visibility_range_end = vis_end if vis_end > 0.0 else 180.0
		mmi.visibility_range_end_margin = 16.0
		mmi.set_meta("entry_id", str(grp["entry_id"]))
		mmi.set_meta("masterplan_prop_batch", true)
		scan_root.add_child(mmi)
		_capital_masterplan_prop_batches.append(mmi)

		for it_v: Variant in items:
			var pnode: Node3D = (it_v as Dictionary)["root"] as Node3D
			if pnode != null and is_instance_valid(pnode):
				if pnode.get_parent() != null:
					pnode.get_parent().remove_child(pnode)
				pnode.free()
		summary["batches_created"] = int(summary["batches_created"]) + 1
		summary["instances_batched"] = int(summary["instances_batched"]) + items.size()
		summary["nodes_replaced"] = int(summary["nodes_replaced"]) + items.size()
		summary["draw_calls_saved"] = int(summary["draw_calls_saved"]) + (items.size() - 1)
		batch_idx += 1

	return summary


static func _find_single_static_mesh_in_prop(prop_root: Node3D) -> MeshInstance3D:
	var found: MeshInstance3D = null
	var stack: Array[Node] = [prop_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is CollisionObject3D or cur is CollisionShape3D:
			return null
		if cur is MeshInstance3D:
			if found != null:
				return null
			found = cur as MeshInstance3D
		for ch: Node in cur.get_children():
			stack.append(ch)
	return found


static func _compute_relative_transform(ancestor: Node3D, leaf: Node3D) -> Transform3D:
	var xf: Transform3D = leaf.transform
	var cur: Node = leaf.get_parent()
	while cur != null and cur != ancestor:
		if cur is Node3D:
			xf = (cur as Node3D).transform * xf
		cur = cur.get_parent()
	return xf


func get_greyharbor_masterplan_report() -> Dictionary:
	return _capital_masterplan_report.duplicate(true)


## Idempotent single-mount entry point for a capital masterplan via WP-A6 spine.
func mount_capital_masterplan_once(capital_key: StringName) -> Node3D:
	var w: Variant = _world()
	var host: Node3D = null
	if w != null and w.get("world_stream_root") != null and is_instance_valid(w.world_stream_root):
		host = w.world_stream_root
	elif _terrain_root != null and is_instance_valid(_terrain_root):
		host = _terrain_root
	elif _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
		host = _context.world_root
	return CapitalMasterplanHydratorScript.mount_once(host, capital_key)


func get_live_upper_terrace_spine_report() -> Dictionary:
	return _live_upper_terrace_spine_report.duplicate(true)


func teardown_live_upper_terrace_spine() -> void:
	if _live_upper_terrace_spine_root != null and is_instance_valid(_live_upper_terrace_spine_root):
		SeedMountainCity.teardown_live_upper_terrace_spine(_live_upper_terrace_spine_root)
	_live_upper_terrace_spine_root = null
	_live_upper_terrace_spine_report.clear()


## Carbon Patch 8: mounts upper-terrace infill (`artisan_guild_terrace`,
## `inner_rampart_crescent`, `acropolis_citadel`) & multi-level landmark precinct
## compounds into live Greyharbor strictly during deferred post-Frame-1 boot
## (`0 ms` / `0 MB` Frame-1 impact, ONLY already-resident GLBs).
func mount_deferred_live_capital_terrace_spine() -> Dictionary:
	if _live_upper_terrace_spine_root != null and is_instance_valid(_live_upper_terrace_spine_root):
		return _live_upper_terrace_spine_report.duplicate(true)
	var w: Variant = _world()
	if w == null or _hydrator == null:
		return {"ok": false, "reason": "missing_world_or_hydrator"}
	if _capital_masterplan_root != null and is_instance_valid(_capital_masterplan_root):
		return {"ok": true, "skipped": "masterplan_already_mounted"}
	var host: Node3D = w.world_stream_root if (w.get("world_stream_root") != null and is_instance_valid(w.world_stream_root)) else null
	if host == null:
		return {"ok": false, "reason": "missing_world_stream_root"}

	# Collect ONLY already-resident GLB entry_ids currently mounted under live capital nodes
	# plus occupied footprints and major standalone upper-terrace landmarks.
	var resident_set: Dictionary = {}
	var occupied: Array = []
	var landmarks: Array = []
	var scan_roots: Array[Node] = []
	if _world_stream != null and is_instance_valid(_world_stream):
		scan_roots.append(_world_stream)
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		scan_roots.append(_city_composition_runtime)

	for sr: Node in scan_roots:
		var stack: Array[Node] = [sr]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is Node3D:
				var n3: Node3D = cur as Node3D
				var eid: String = str(n3.get_meta("entry_id", n3.get_meta("asset_id", ""))).strip_edges()
				if not eid.is_empty() and str(n3.get_meta("hydrated_from", "")) != "fallback":
					resident_set[eid] = true
				var gp: Vector3 = n3.global_position if n3.is_inside_tree() else n3.position
				if n3.has_meta("landmark_id") or MegacityHlod.is_skyline_protected_landmark(n3):
					var lid: String = str(n3.get_meta("landmark_id", n3.name))
					occupied.append({"kind": "box", "pos": gp, "radius": 14.0, "height_m": 28.0, "is_anchor": true})
					if gp.z <= -500.0:
						landmarks.append({
							"id": lid,
							"district": "acropolis_citadel" if gp.z <= -1020.0 else "artisan_guild_terrace",
							"pos_m": gp,
							"dimensions_m": [20.0, 20.0, 18.0],
							"yaw_deg": rad_to_deg(n3.rotation.y),
							"is_flagship_hall": false,
						})
				elif n3.has_meta("placement_id") or n3.has_meta("building_id"):
					occupied.append({"kind": "box", "pos": gp, "radius": 6.0, "height_m": 12.0, "is_anchor": true})
			for ch: Node in cur.get_children():
				stack.append(ch)

	if resident_set.is_empty():
		return {"ok": false, "reason": "no_resident_assets"}

	var resident_arr: Array[String] = []
	for k: Variant in resident_set.keys():
		resident_arr.append(str(k))
	resident_arr.sort()

	var eff_fn: Callable = _v5_deferred_support_fn
	if not eff_fn.is_valid() and w.has_method("sample_relief_support_v5"):
		eff_fn = Callable(w, "sample_relief_support_v5")

	var report: Dictionary = SeedMountainCity.build_live_upper_terrace_spine(
		host,
		_hydrator,
		eff_fn,
		PackedStringArray(resident_arr),
		occupied,
		landmarks,
		{
			"culture_archetype": "maritime_harbor",
			"seed": int(w._world_seed),
		}
	)
	if bool(report.get("ok", false)) and report.get("node", null) is Node3D:
		_live_upper_terrace_spine_root = report["node"] as Node3D
		report.erase("node")
		_live_upper_terrace_spine_report = report.duplicate(true)
	return _live_upper_terrace_spine_report.duplicate(true)


func teardown_greyharbor_masterplan() -> void:
	_capital_masterplan_prop_batches.clear()
	if _capital_masterplan_root != null and is_instance_valid(_capital_masterplan_root):
		if _capital_masterplan_root.get_parent() != null:
			_capital_masterplan_root.get_parent().remove_child(_capital_masterplan_root)
		_capital_masterplan_root.free()
	_capital_masterplan_root = null
	if _capital_masterplan_hydrator != null and _capital_masterplan_hydrator.has_method("cleanup"):
		_capital_masterplan_hydrator.call("cleanup")
	_capital_masterplan_hydrator = null
	_capital_masterplan_report.clear()


func set_focus_position(world_pos: Vector3) -> void:
	if not world_pos.is_finite():
		return
	_focus_position = world_pos
	if _terrain_coordinator != null and _terrain_coordinator.has_method("set_focus"):
		_terrain_coordinator.call("set_focus", _focus_position, _quality_tier)


func get_focus_position() -> Vector3:
	return _focus_position


func set_quality_tier(tier: String) -> String:
	var clean: String = _normalize_tier(tier)
	_quality_tier = clean
	get_streaming_governor().set_quality_tier(_quality_tier)
	var target_wild_r: int = 3 if clean == "Ultra" else WILDERNESS_HYDRATE_RADIUS_CHUNKS
	set_wilderness_hydration_radii(target_wild_r, target_wild_r + 1)
	if _terrain_coordinator != null and _terrain_coordinator.has_method("set_focus"):
		_terrain_coordinator.call("set_focus", _focus_position, _quality_tier)
	if _context != null:
		_context.emit_domain_event(&"streaming.quality_tier_changed", {"quality_tier": _quality_tier}, _last_tick)
	return _quality_tier


func apply_quality_tier_to_world(tier: String) -> String:
	var norm: String = set_quality_tier(tier)
	var w: Variant = _world()
	if w == null:
		return norm
	var profile: Dictionary = SeedPerfTelemetryV2.get_tier_profile(norm)

	if w.player != null and w.player.camera != null:
		w.player.camera.far = float(profile["camera_far_m"])

	if _hydrator != null and _hydrator.has_method("set_quality_tier"):
		_hydrator.call("set_quality_tier", norm)
	if _catalog_spawner_registry != null and _catalog_spawner_registry.has_method("set_quality_tier"):
		_catalog_spawner_registry.call("set_quality_tier", norm)
	if _prop_dresser != null and is_instance_valid(_prop_dresser):
		_prop_dresser.set_quality_tier(norm)
	var cur_p_vis: Vector3 = w.player.global_position if w.player != null else get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	apply_micro_landscape_shadow_and_vis_budget(cur_p_vis)
	apply_wilderness_extras_quality_tier(norm, cur_p_vis)

	if w.waterfall_fog != null:
		w.waterfall_fog.visible = (norm != "Low") and bool(w._sluice_open)
	if w.vfx_pool != null:
		w.vfx_pool.set_quality_tier(norm.to_lower())
	if w.mpm_controller != null:
		w.mpm_controller.set_quality_tier(norm.to_lower())
	if w._atmosphere_v2 != null and is_instance_valid(w._atmosphere_v2):
		w._atmosphere_v2.set("quality_tier", norm.to_lower())
	if w._using_v04_perf_telemetry and w._perf_telemetry_v2 != null and is_instance_valid(w._perf_telemetry_v2) and w._perf_telemetry_v2.has_method("apply_quality_tier"):
		w._perf_telemetry_v2.call("apply_quality_tier", norm, false)
	else:
		SeedLightingFrame.set_authoritative_quality_tier(norm, w.sun_light, w.world_env, null, true)
		if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("update_around"):
			var cam_p_q: Vector3 = w.player.global_position if w.player != null else Vector3(-324.0, 34.0, -468.0)
			_world_stream.call("update_around", cam_p_q, norm, 0.0)
		if w._v5_relief_active and _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("set_relief_quality_tier"):
			_terrain_streamer.call("set_relief_quality_tier", norm)
	if w.atmo_ctrl != null:
		w.atmo_ctrl.set_quality_tier(norm.to_lower())

	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		_city_composition_runtime.set_quality_tier(
			norm,
			w,
			w.sun_light,
			w.world_env,
			fposmod(float(w._world_minutes) / 60.0, 24.0),
			w.call("_build_current_weather_state")
		)
		w._v5_water_last_synced_tier = _quality_tier
	if w._v5_relief_active:
		w.call("_sync_v5_aerial_atmosphere")
	w.call("_record_atmo_quantized_state", float(w._world_minutes) / (24.0 * 60.0))

	if is_instance_valid(_native_visibility):
		_native_visibility.refresh_ranges()
	w.quality_tier_changed.emit(norm)
	if w.hud != null:
		w.hud.show_toast("画质档位: %s (RTX 30 视觉预算, 仿真严格不变)" % norm, 2.0)
	return norm


func cycle_quality_tier() -> String:
	var idx: int = VALID_TIERS.find(_quality_tier)
	if idx < 0:
		idx = 2
	return apply_quality_tier_to_world(VALID_TIERS[(idx + 1) % VALID_TIERS.size()])


func get_quality_tier() -> String:
	return _quality_tier


func get_active_district_id() -> String:
	return _active_district_id


func get_district_pos(district_id: String, default_pos: Vector3) -> Vector3:
	for d: Dictionary in _districts:
		if str(d["id"]) == district_id:
			return d["pos"] as Vector3
	return default_pos


func get_district_label(district_id: String) -> String:
	for d: Dictionary in _districts:
		if str(d["id"]) == district_id:
			return "%s (%s)" % [str(d["name"]), str(d["subtitle"])]
	return district_id


func merge_world_stream_districts(layout: Variant) -> void:
	if not (layout is Dictionary):
		return
	var d: Dictionary = layout as Dictionary
	var spawn_info: Dictionary = d.get("district_spawn_info", {}) as Dictionary
	var spawn_vecs: Dictionary = d.get("district_spawns", d.get("fast_travel", d.get("districts", {}))) as Dictionary
	for i: int in range(_districts.size()):
		var dist_id: String = str(_districts[i]["id"])
		if spawn_info.has(dist_id) and spawn_info[dist_id] is Dictionary:
			var info: Dictionary = spawn_info[dist_id] as Dictionary
			if info.has("pos") and info["pos"] is Vector3:
				_districts[i]["pos"] = (info["pos"] as Vector3) + Vector3(0.0, 0.15, 0.0)
			if info.has("facing_yaw_deg"):
				_districts[i]["yaw"] = float(info["facing_yaw_deg"])
			elif info.has("yaw"):
				_districts[i]["yaw"] = float(info["yaw"])
		elif spawn_vecs.has(dist_id):
			var raw_pt: Variant = spawn_vecs[dist_id]
			if raw_pt is Vector3:
				_districts[i]["pos"] = (raw_pt as Vector3) + Vector3(0.0, 0.15, 0.0)
			elif raw_pt is Dictionary:
				var pd: Dictionary = raw_pt as Dictionary
				if pd.has("pos") and pd["pos"] is Vector3:
					_districts[i]["pos"] = (pd["pos"] as Vector3) + Vector3(0.0, 0.15, 0.0)
				elif pd.has("position") and pd["position"] is Vector3:
					_districts[i]["pos"] = (pd["position"] as Vector3) + Vector3(0.0, 0.15, 0.0)
				if pd.has("facing_yaw_deg"):
					_districts[i]["yaw"] = float(pd["facing_yaw_deg"])
				elif pd.has("yaw"):
					_districts[i]["yaw"] = float(pd["yaw"])


func fast_travel_to(district_id: String) -> Dictionary:
	var w: Variant = _world()
	for d: Dictionary in _districts:
		if str(d["id"]) == district_id:
			place_player_at_district(district_id, true)
			if w != null:
				w.call("submit_runtime_command", "world_patch", {
					"action": "fast_travel",
					"district": district_id,
				})
			return {"ok": true, "district_id": district_id, "name": str(d["name"])}
	return {"ok": false, "reason": "unknown_district", "district_id": district_id}


func cycle_district() -> Dictionary:
	var cur_idx: int = 0
	for i: int in range(_districts.size()):
		if str(_districts[i]["id"]) == _active_district_id:
			cur_idx = i
			break
	var next_d: Dictionary = _districts[(cur_idx + 1) % _districts.size()]
	return fast_travel_to(str(next_d["id"]))


func place_player_at_district(district_id: String, show_feedback: bool) -> void:
	var target: Dictionary = _districts[0]
	for d: Dictionary in _districts:
		if str(d["id"]) == district_id:
			target = d
			break

	_active_district_id = str(target["id"])
	_visited_districts[_active_district_id] = true
	set_focus_position(target["pos"] as Vector3)
	var w: Variant = _world()
	if w == null:
		return
	if _visited_districts.size() >= 3:
		w.call("_complete_quest", "q_capital_tour")

	w.call("release_combat_lock")
	if w.player != null:
		w.player.velocity = Vector3.ZERO
		w.player.global_position = target["pos"] as Vector3
		var arm_len: float = w.player.spring_arm.spring_length if w.player.spring_arm != null else 0.0
		w.player.set_camera_orbit(float(target.get("yaw", 0.0)), float(target.get("pitch", -14.0)), arm_len)

	if w.atmo_ctrl != null:
		w.atmo_ctrl.notify_teleport(target["pos"] as Vector3)

	if _world_stream != null and is_instance_valid(_world_stream):
		if _world_stream.has_method("update_around"):
			_world_stream.call("update_around", target["pos"] as Vector3, _quality_tier, 0.0)
		elif _world_stream.has_method("update_streaming"):
			_world_stream.call("update_streaming", target["pos"] as Vector3, _quality_tier, 0.0)

	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		var in_d: bool = (w._dungeon_delve != null and is_instance_valid(w._dungeon_delve) and w._dungeon_delve.has_method("is_in_dungeon") and bool(w._dungeon_delve.call("is_in_dungeon")))
		if not in_d:
			var arrival: Vector3 = target["pos"] as Vector3
			var already_streamed_here: bool = (
				not show_feedback
				and _last_terrain_tier == _quality_tier
				and arrival.distance_squared_to(_last_terrain_stream_pos) <= 4.0
				and _terrain_streamer.has_method("is_terrain_collision_ready")
				and bool(_terrain_streamer.call("is_terrain_collision_ready", arrival))
			)
			if already_streamed_here:
				sync_live_visual_focus_from_player(true)
			elif w._v5_relief_active and _terrain_streamer.has_method("pump_visual_work"):
				if not _terrain_streamer.call("is_terrain_collision_ready", arrival):
					_terrain_streamer.call("stream_relief_around", arrival, 0, 2.0)
				sync_live_visual_focus_from_player(true)
				pump_visual_work(4.0)
				_last_terrain_stream_pos = arrival
				_last_terrain_tier = _quality_tier
			elif w._v5_relief_active and _terrain_streamer.has_method("stream_relief_around"):
				if _v6_refined_streaming_active and _terrain_streamer.has_method("stream_relief_v6_around"):
					_terrain_streamer.call("stream_relief_v6_around", arrival, 1, 2.0)
				else:
					_terrain_streamer.call("stream_relief_around", arrival, 1, 2.0)
				_last_terrain_stream_pos = arrival
				_last_terrain_tier = _quality_tier
			elif _terrain_streamer.has_method("update_around"):
				_terrain_streamer.call("update_around", arrival, _quality_tier)
				_last_terrain_stream_pos = arrival
				_last_terrain_tier = _quality_tier

	if show_feedback and w.hud != null:
		var msg: String = "已快速传送至 %s (%s)" % [str(target["name"]), str(target["subtitle"])]
		w.hud.show_toast(msg, 2.2)
		w.hud.push_log(msg, "action")


func request_district_transition(district_id: String, target_pos: Vector3) -> Dictionary:
	var clean_id: String = district_id.strip_edges()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_district_id"}
	_active_district_id = clean_id
	set_focus_position(target_pos)
	if _context != null:
		_context.emit_domain_event(&"streaming.district_changed", {
			"district_id": _active_district_id,
			"focus_position": [snappedf(target_pos.x, 0.001), snappedf(target_pos.y, 0.001), snappedf(target_pos.z, 0.001)],
		}, _last_tick)
	return {
		"ok": true,
		"district_id": _active_district_id,
		"collision_ready": is_destination_collision_ready(target_pos),
	}


func is_destination_collision_ready(world_pos: Vector3) -> bool:
	if _terrain_coordinator != null and _terrain_coordinator.has_method("is_collision_ready"):
		return bool(_terrain_coordinator.call("is_collision_ready", world_pos))
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("is_terrain_collision_ready"):
		return bool(_terrain_streamer.call("is_terrain_collision_ready", world_pos))
	return false


# ------------------------------------------------------------------------------
# M2-08 Precinct Dressing & Interactables Bridge
# ------------------------------------------------------------------------------

func dress_town_precincts(options: Dictionary = {}) -> Dictionary:
	ensure_wilderness_regions_configured()
	if is_instance_valid(_wilderness_regions) and _wilderness_regions.has_method("dress_town_precincts"):
		return _wilderness_regions.call("dress_town_precincts", options) as Dictionary
	return {"ok": false, "reason": "regional_stream_inactive", "dressed_towns": 0, "interactable_count": 0}


func get_active_capital_id() -> String:
	return _active_capital_id


func get_lazy_distant_capitals_status() -> Dictionary:
	var hydrated_ids: Array[String] = []
	for k_v: Variant in _hydrated_capitals.keys():
		if bool(_hydrated_capitals[k_v]):
			hydrated_ids.append(str(k_v))
	hydrated_ids.sort()
	return {
		"active_capital_id": _active_capital_id,
		"hydrated_capitals": hydrated_ids,
		"deferred_capitals": _deferred_capitals.duplicate(),
		"deferred_count": _deferred_capitals.size(),
		"regional_stream_configured": _wilderness_regions_configured and is_instance_valid(_wilderness_regions),
	}


func ensure_wilderness_regions_configured() -> bool:
	if _wilderness_regions_configured and is_instance_valid(_wilderness_regions):
		return true
	var w: Variant = _world()
	if w == null or not bool(w._v5_relief_active):
		return false
	if _wilderness_atlas.is_empty():
		if is_instance_valid(w._world_gen_node) and w._world_gen_node.has_method("get_world_atlas"):
			_wilderness_atlas = w._world_gen_node.call("get_world_atlas")
			_index_wilderness_atlas_roads(_wilderness_atlas)
	if (_wilderness_atlas.get("sites", []) as Array).is_empty():
		return false
	if _wilderness_capital_masks.is_empty():
		_wilderness_capital_masks = collect_non_wilds_capital_masks()
	_wilderness_regions = WildernessRegionalStream.new()
	_wilderness_regions.name = "RegionalStream"
	var host: Node3D = w.world_stream_root if w.world_stream_root != null else w
	host.add_child(_wilderness_regions)
	if is_instance_valid(_terrain_streamer):
		_wilderness_regions.terrain_exclusions_changed.connect(_terrain_streamer.set_vegetation_exclusions)
	_wilderness_regions.configure(
		_wilderness_atlas,
		w._world_seed,
		_hydrator,
		_wilderness_ground,
		is_outside_capital_for_wilderness,
		build_wilderness_diorama_clearings(),
		_wilderness_climate,
		_wilderness_ground_streamed
	)
	# Keep SeedSettlementNode parented inside RegionalStream so lazy configuration never adds an orphan node.
	var sn_v: Variant = _wilderness_regions.get("_settlement_node")
	if sn_v is Node and is_instance_valid(sn_v) and (sn_v as Node).get_parent() == null:
		_wilderness_regions.add_child(sn_v as Node)
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("bind_regional_stream"):
		_world_stream.call("bind_regional_stream", _wilderness_regions)
	if _wilderness_regions.has_method("set_lair_ecology_hooks"):
		_wilderness_regions.call(
			"set_lair_ecology_hooks",
			Callable(self, "_on_regional_lair_bind"),
			Callable(self, "_on_regional_lair_unbind")
		)
	var eco_rt: Node = _resolve_npc_ecology_runtime()
	if eco_rt != null and eco_rt.has_method("set_lair_floor_sampler"):
		eco_rt.call("set_lair_floor_sampler", Callable(_wilderness_regions, "sample_lair_floor_y"))
		_lair_floor_sampler_wired = true
	else:
		_lair_floor_sampler_wired = false
	_wilderness_regions_configured = true
	return true


func ensure_capital_region_hydrated(site_id: String, sync_now: bool = true) -> Dictionary:
	var clean_id: String = site_id.strip_edges()
	if clean_id.is_empty():
		return {"ok": false, "reason": "empty_site_id"}
	if clean_id == PILOT_CAPITAL_SITE_ID:
		_active_capital_id = PILOT_CAPITAL_SITE_ID
		_hydrated_capitals[PILOT_CAPITAL_SITE_ID] = true
		return {
			"ok": true,
			"site_id": PILOT_CAPITAL_SITE_ID,
			"already_hydrated": true,
			"regional_stream_configured": _wilderness_regions_configured and is_instance_valid(_wilderness_regions),
			"deferred_capitals": _deferred_capitals.duplicate(),
		}
	var configured: bool = ensure_wilderness_regions_configured()
	if not configured or not is_instance_valid(_wilderness_regions):
		return {"ok": false, "reason": "regional_stream_unavailable", "site_id": clean_id}
	var site_dict: Dictionary = {}
	for s_v: Variant in (_wilderness_atlas.get("sites", []) as Array):
		if s_v is Dictionary and str((s_v as Dictionary).get("id", "")) == clean_id:
			site_dict = s_v as Dictionary
			break
	if site_dict.is_empty():
		return {"ok": false, "reason": "unknown_site_id", "site_id": clean_id}
	var site_pos := Vector3(
		float(site_dict.get("x", 0.0)),
		float(site_dict.get("elevation_m", 0.0)),
		float(site_dict.get("z", 0.0))
	)
	var w: Variant = _world()
	var edit_rev: int = int(w._terrain_edit_revision) if w != null else 0
	var was_hydrated: bool = bool(_hydrated_capitals.get(clean_id, false))
	_active_capital_id = clean_id
	_hydrated_capitals[clean_id] = true
	_deferred_capitals.erase(clean_id)
	_wilderness_regions.update_viewer(site_pos, _quality_tier, edit_rev)
	var pumped_ticks: int = 0
	if sync_now:
		for _tick: int in range(180):
			var st: Dictionary = _wilderness_regions.status()
			if int(st.get("pending", 0)) == 0:
				break
			_wilderness_regions.pump()
			pumped_ticks += 1
	return {
		"ok": true,
		"site_id": clean_id,
		"already_hydrated": was_hydrated,
		"site_pos": site_pos,
		"pumped_ticks": pumped_ticks,
		"regional_stream_configured": true,
		"deferred_capitals": _deferred_capitals.duplicate(),
		"stream_status": _wilderness_regions.status(),
	}


func _mark_approached_distant_capitals(viewer_pos: Vector3) -> void:
	if _deferred_capitals.is_empty() or _wilderness_atlas.is_empty():
		return
	var v2 := Vector2(viewer_pos.x, viewer_pos.z)
	for s_v: Variant in (_wilderness_atlas.get("sites", []) as Array):
		if not (s_v is Dictionary):
			continue
		var sd: Dictionary = s_v as Dictionary
		var sid: String = str(sd.get("id", ""))
		if not _deferred_capitals.has(sid):
			continue
		var s2 := Vector2(float(sd.get("x", 0.0)), float(sd.get("z", 0.0)))
		if v2.distance_squared_to(s2) <= 320.0 * 320.0:
			_hydrated_capitals[sid] = true
			_deferred_capitals.erase(sid)
			_active_capital_id = sid


func get_town_precinct_summary() -> Dictionary:
	if is_instance_valid(_wilderness_regions) and _wilderness_regions.has_method("get_town_precinct_summary"):
		return _wilderness_regions.call("get_town_precinct_summary") as Dictionary
	return {"ok": false, "dressed_towns": 0, "interactable_count": 0}


func get_all_precinct_interactables() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var seen: Dictionary = {}
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_precinct_interactables"):
		var cap_list: Variant = _world_stream.call("get_precinct_interactables")
		if cap_list is Array:
			for rec_v: Variant in (cap_list as Array):
				if rec_v is Dictionary:
					var rec: Dictionary = (rec_v as Dictionary).duplicate(true)
					var rid: String = str(rec.get("id", ""))
					if not rid.is_empty() and not seen.has(rid):
						seen[rid] = true
						out.append(rec)
	if is_instance_valid(_wilderness_regions) and _wilderness_regions.has_method("get_town_precinct_interactables"):
		var town_list: Variant = _wilderness_regions.call("get_town_precinct_interactables")
		if town_list is Array:
			for rec_v: Variant in (town_list as Array):
				if rec_v is Dictionary:
					var rec: Dictionary = (rec_v as Dictionary).duplicate(true)
					var rid: String = str(rec.get("id", ""))
					if not rid.is_empty() and not seen.has(rid):
						seen[rid] = true
						out.append(rec)
	return out


# ------------------------------------------------------------------------------
# v4 / v5 / v6 / v7 World Stream, Terrain, Horizon & Capital Site Composition
# ------------------------------------------------------------------------------

func init_world_v4_legacy_stream() -> Variant:
	var w: Variant = _world()
	if w == null:
		return {}
	var world_layout: Variant = {}
	if ResourceLoader.exists(TRACK_A3_STREAM_PATH):
		var s_res: Resource = ResourceLoader.load(TRACK_A3_STREAM_PATH)
		if s_res is Script and (s_res as Script).can_instantiate():
			var s_inst: Variant = (s_res as Script).new()
			if s_inst is Node:
				_world_stream = s_inst as Node
				_world_stream.name = "SeedWorldStream"
				w.world_stream_root.add_child(_world_stream)
				if _world_stream.has_method("build_true_scale_world"):
					world_layout = _world_stream.call("build_true_scale_world", _hydrator, w._runtime_node, _quality_tier)
					if world_layout is Dictionary and bool((world_layout as Dictionary).get("ok", false)):
						_world_layout_cache = world_layout as Dictionary
						_using_track_a3_world = true
						merge_world_stream_districts(_world_layout_cache)
						w.call("_align_hydro_mill_anchor_to_world", _world_layout_cache)
						protect_citadel_skyline_landmarks()

	init_track_b4_terrain_streamer()

	if _using_track_a3_world and _world_stream != null and is_instance_valid(_world_stream) and _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		if _world_stream.has_method("get_hydromill_slice_composer"):
			var slice_comp: Variant = _world_stream.call("get_hydromill_slice_composer")
			if slice_comp is Node and is_instance_valid(slice_comp) and (slice_comp as Node).has_method("reground_coastal_bluff_grove"):
				(slice_comp as Node).call("reground_coastal_bluff_grove", _terrain_streamer)
	return world_layout


func collect_v7_prewarm_entry_ids() -> Array[String]:
	var seen: Dictionary = {}
	var out: Array[String] = []
	var push_id := func(raw_v: Variant) -> void:
		var s: String = str(raw_v).strip_edges()
		if not s.is_empty() and not seen.has(s):
			seen[s] = true
			out.append(s)

	for b_v: Variant in (_v7_site_solution.get("buildings", []) as Array):
		if b_v is Dictionary:
			var bd: Dictionary = b_v as Dictionary
			push_id.call(bd.get("entry_id", bd.get("entryId", "")))

	var comp_pkt: Dictionary = {}
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime) and _city_composition_runtime.has_method("get_composition_packet"):
		var raw_pkt: Variant = _city_composition_runtime.call("get_composition_packet")
		if raw_pkt is Dictionary:
			comp_pkt = raw_pkt as Dictionary

	for b_v2: Variant in (comp_pkt.get("buildings", []) as Array):
		if b_v2 is Dictionary:
			var bd2: Dictionary = b_v2 as Dictionary
			push_id.call(bd2.get("entry_id", bd2.get("entryId", "")))

	var scan_citadel_dict := func(cd: Dictionary) -> void:
		for s_v: Variant in (cd.get("structures", []) as Array):
			if s_v is Dictionary:
				var sd: Dictionary = s_v as Dictionary
				push_id.call(sd.get("assetId", sd.get("asset_id", "")))
		for lm_v: Variant in (cd.get("lockedLandmarks", []) as Array):
			if lm_v is Dictionary:
				var ld: Dictionary = lm_v as Dictionary
				push_id.call(ld.get("entryId", ld.get("entry_id", "")))
		for w_v: Variant in (cd.get("wings", []) as Array):
			if w_v is Dictionary:
				var wd: Dictionary = w_v as Dictionary
				push_id.call(wd.get("assetId", wd.get("asset_id", "")))
		for t_v: Variant in (cd.get("secondaryTowers", []) as Array):
			if t_v is Dictionary:
				var td: Dictionary = t_v as Dictionary
				push_id.call(td.get("assetId", td.get("asset_id", "")))

	var cit_v: Variant = comp_pkt.get("citadel", null)
	if cit_v is Dictionary:
		scan_citadel_dict.call(cit_v as Dictionary)
		for cl_v: Variant in ((cit_v as Dictionary).get("clusters", []) as Array):
			if cl_v is Dictionary:
				scan_citadel_dict.call(cl_v as Dictionary)
	for cl_v2: Variant in (comp_pkt.get("citadelClusters", []) as Array):
		if cl_v2 is Dictionary:
			scan_citadel_dict.call(cl_v2 as Dictionary)

	for sc_v: Variant in _build_v5_building_sidecars():
		if sc_v is Dictionary:
			push_id.call((sc_v as Dictionary).get("assetId", ""))

	return out


func prewarm_deferred_outer_world_stream_assets() -> void:
	if _v5_deferred_outer_prewarm_ids.is_empty():
		return
	var ids: Array[String] = _v5_deferred_outer_prewarm_ids.duplicate()
	_v5_deferred_outer_prewarm_ids.clear()
	if _hydrator != null and _hydrator.has_method("prewarm_assets_parallel"):
		_hydrator.call("prewarm_assets_parallel", ids)


func prewarm_v7_visual_site_assets() -> void:
	if _hydrator == null or not _hydrator.has_method("prewarm_assets_parallel"):
		return
	var ids: Array[String] = collect_v7_prewarm_entry_ids()
	if not ids.is_empty():
		_hydrator.call("prewarm_assets_parallel", ids)


func mount_v7_visual_site_phase(progressive_mount: bool = false) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var v7_prepared: bool = _v7_prepared_for_deferred_mount
	var v6_prepared: bool = _v6_prepared_for_deferred_mount
	_v7_prepared_for_deferred_mount = false
	_v6_prepared_for_deferred_mount = false

	var prof_2h: bool = OS.get_environment("SEED_BOOT_PROFILE") == "1"
	var m_mnt: Dictionary = w._svc_bootstrap.start_boot_phase()
	var t0: int = Time.get_ticks_usec()
	var t_pre: int = t0
	var t_mnt: int = t0
	var t_aud: int = t0
	var t_lgt: int = t0
	if v7_prepared and _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		prewarm_v7_visual_site_assets()
		t_pre = Time.get_ticks_usec()
		_v7_mount_report = _city_composition_runtime.mount_visual_site(_v7_prepared_site)
		t_mnt = Time.get_ticks_usec()
		_v7_visual_site_active = bool(_v7_mount_report.get("ok", false)) and _city_composition_runtime.is_mounted()
		_v6_composition_active = _city_composition_runtime.is_mounted()
		var sh_rep: Dictionary = _v7_mount_report.get("shoreline_report", {}) as Dictionary if (_v7_mount_report.get("shoreline_report", null) is Dictionary) else {}
		_v7_shoreline_active = bool(sh_rep.get("ok", false)) and int(sh_rep.get("section_count", 0)) > 0
		if _v7_visual_site_active or _v6_composition_active:
			refresh_v07_bearing_audit()
			t_aud = Time.get_ticks_usec()
			if w._svc_presentation != null and w._svc_presentation.has_method("register_v5_streetwall_fixture_lights"):
				w._svc_presentation.register_v5_streetwall_fixture_lights()
			t_lgt = Time.get_ticks_usec()
			w._v5_init_order_trace.append("v7_visual_site_mounted:%d" % _v7_site_revision_id)
		else:
			t_aud = t_mnt
			t_lgt = t_mnt
	elif v6_prepared and _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		t_pre = Time.get_ticks_usec()
		var mount_res: Dictionary = _city_composition_runtime.mount_city_composition(_hydrator, {
			"locked_landmark_ids_already_mounted": ["L17", "L18", "L20"],
			"quality_tier": _quality_tier,
			"site_revision": maxi(1, _v7_site_revision_id),
		})
		t_mnt = Time.get_ticks_usec()
		_v6_composition_active = bool(mount_res.get("ok", false)) and _city_composition_runtime.is_mounted()
		if _v6_composition_active:
			refresh_v07_bearing_audit()
			t_aud = Time.get_ticks_usec()
			if w._svc_presentation != null and w._svc_presentation.has_method("register_v5_streetwall_fixture_lights"):
				w._svc_presentation.register_v5_streetwall_fixture_lights()
			t_lgt = Time.get_ticks_usec()
			w._v5_init_order_trace.append("v6_city_composition_mounted")
		else:
			t_aud = t_mnt
			t_lgt = t_mnt
	if not w._v5_init_order_trace.has("city_and_hydro_nodes_configured"):
		w._v5_init_order_trace.append("city_and_hydro_nodes_configured")
	_compact_v7_post_mount_staging()
	var t_cmp: int = Time.get_ticks_usec()
	if progressive_mount:
		var t_pb0: int = Time.get_ticks_usec()
		if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime) and _city_composition_runtime.is_mounted():
			if w._harbor_water_mat != null:
				_city_composition_runtime.bind_water_domain(
					w._harbor_water_mat,
					w._waterfall_volume_mat,
					w._waterfall_volume_mesh,
					w.waterfall_fog,
					w._harbor_water_root,
					_quality_tier,
					_city_composition_runtime.get_active_lighting_frame(),
					bool(w._sluice_open)
				)
		var t_pb1: int = Time.get_ticks_usec()
		if bool(w._launch_config.get("enable_greyharbor_masterplan", false)) and _capital_masterplan_root == null:
			hydrate_greyharbor_masterplan(str(w._launch_config.get("greyharbor_masterplan_path", "")))
		tag_v7_unified_revision_subsystems()
		var t_pb2: int = Time.get_ticks_usec()
		if is_instance_valid(_terrain_streamer):
			bind_ground_exclusions()
		var t_pb3: int = Time.get_ticks_usec()
		_sync_shared_v6_surface_loader(true)
		w.call("_bind_v7_ground_materials_in_scene", w._v7_style_preset_code)
		_sync_shared_v6_surface_loader(false)
		var t_pb4: int = Time.get_ticks_usec()
		if prof_2h:
			print("BOOT_2H_POSTBIND_SUB water=%.1fms tag=%.1fms excl=%.1fms gmat=%.1fms" % [
				float(t_pb1 - t_pb0) / 1000.0,
				float(t_pb2 - t_pb1) / 1000.0,
				float(t_pb3 - t_pb2) / 1000.0,
				float(t_pb4 - t_pb3) / 1000.0,
			])
	var t_end: int = Time.get_ticks_usec()
	if prof_2h:
		print("BOOT_2H_WRAP prewarm=%.1fms mount=%.1fms audit=%.1fms lights=%.1fms compact_trim=%.1fms postbind=%.1fms" % [
			float(t_pre - t0) / 1000.0,
			float(t_mnt - t_pre) / 1000.0,
			float(t_aud - t_mnt) / 1000.0,
			float(t_lgt - t_aud) / 1000.0,
			float(t_cmp - t_lgt) / 1000.0,
			float(t_end - t_cmp) / 1000.0,
		])
	w._svc_bootstrap.end_boot_phase("2h_v7_mount_visual_site", m_mnt)


func attach_v5_dioramas_phase(support_fn: Callable = Callable()) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var eff_fn: Callable = support_fn if support_fn.is_valid() else _v5_deferred_support_fn
	if not eff_fn.is_valid():
		eff_fn = Callable(w, "sample_relief_support_v5")
	var m_dio: Dictionary = w._svc_bootstrap.start_boot_phase()
	attach_v5_micro_landscape_dioramas(eff_fn)
	tag_v7_unified_revision_subsystems()
	w._svc_bootstrap.end_boot_phase("2i_attach_v5_dioramas", m_dio)


func init_world_v5_relief_stream(support_fn: Callable, v7_site_solved: bool, progressive_boot: bool = false) -> Variant:
	var w: Variant = _world()
	if w == null:
		return {}
	_v6_composition_active = false
	_v6_refined_streaming_active = false
	_v7_visual_site_active = false
	_v7_shoreline_active = false
	_v7_prepared_for_deferred_mount = false
	_v6_prepared_for_deferred_mount = false
	_v5_deferred_support_fn = support_fn
	_v5_deferred_outer_prewarm_ids.clear()
	_v7_prepared_site.clear()
	_v7_mount_report.clear()
	_v7_bearing_audit.clear()
	var v6_superseded_terraces: Array[String] = []
	var v6_terrace_cuts: Array[Dictionary] = []
	var v6_prepared: bool = false
	var v7_prepared: bool = false

	var m_comp: Dictionary = w._svc_bootstrap.start_boot_phase()
	if ResourceLoader.exists(V06_CITY_COMPOSITION_RUNTIME_PATH):
		var c_res: Resource = ResourceLoader.load(V06_CITY_COMPOSITION_RUNTIME_PATH)
		if c_res is Script and (c_res as Script).can_instantiate():
			var c_inst: Variant = (c_res as Script).new()
			if c_inst is SeedCityCompositionRuntime:
				_city_composition_runtime = c_inst as SeedCityCompositionRuntime
				_city_composition_runtime.name = "SeedCityCompositionRuntime"
				var host_comp: Node3D = w.world_stream_root if w.world_stream_root != null else w
				host_comp.add_child(_city_composition_runtime)
				var prep_res: Dictionary = _city_composition_runtime.prepare_composition(
					w._world_gen_node,
					w._world_seed,
					V06_COMPOSITION_PLAN_PATH,
					_v7_site_solution if v7_site_solved else {}
				)
				v6_prepared = bool(prep_res.get("ok", false))
				if not v6_prepared and v7_site_solved:
					push_warning("WorldStreamingService: unable to project solved capital (%s). Check the installed seed_gdext version." % str(prep_res.get("reason", "")))
				if v6_prepared:
					if _v7_site_revision_id <= 0:
						_v7_site_revision_id = maxi(1, int(w._city_layout_revision))
						_v7_unified_revisions = build_unified_v7_revisions(_v7_site_revision_id)
					var comp_pkt: Dictionary = _city_composition_runtime.get_composition_packet().duplicate(false)
					comp_pkt["site_revision"] = _v7_site_revision_id
					var v7_site_packet: Dictionary = {
						"site_revision": _v7_site_revision_id,
						"revisions": _v7_unified_revisions.duplicate(true),
						"composition_packet": comp_pkt,
						"water_domain": _v7_water_domain,
						"legacy_supports_to_retire": build_v7_legacy_water_retirement_targets(),
					}
					var v7_settings: Dictionary = {
						"composition_path": V06_COMPOSITION_PLAN_PATH,
						"quality_tier": _quality_tier,
						"style_preset": w._v7_style_preset_code,
						"hydrator": _hydrator,
						"locked_landmark_ids_already_mounted": ["L17", "L18", "L20"],
						"water_material": w.call("_ensure_harbor_water_material"),
						"world_root": w,
						"camera_pos": get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0)),
						"strict_drift_check": true,
						"enable_v5_streetwalls": true,
						"v5_building_sidecars": _build_v5_building_sidecars(),
					}
					_v7_prepared_site = _city_composition_runtime.prepare_visual_site(v7_site_packet, v7_settings)
					v7_prepared = bool(_v7_prepared_site.get("ok", false))
					if not v7_prepared:
						push_warning("WorldStreamingService: prepare_visual_site failed (%s), falling back to v0.6 composition mount" % str(_v7_prepared_site.get("error", _v7_prepared_site.get("reason", "unknown"))))
					v6_superseded_terraces = _city_composition_runtime.get_superseded_legacy_terraces()
					v6_terrace_cuts = _city_composition_runtime.get_legacy_terrace_cuts()
					w._v5_init_order_trace.append("v7_visual_site_prepared:%d" % _v7_site_revision_id if v7_prepared else "v6_composition_packet_prepared")
	w._svc_bootstrap.end_boot_phase("2f_prepare_v7_visual_site", m_comp)

	var m_ws: Dictionary = w._svc_bootstrap.start_boot_phase()
	var world_layout: Variant = {}
	if ResourceLoader.exists(TRACK_A3_STREAM_PATH):
		var s_res: Resource = ResourceLoader.load(TRACK_A3_STREAM_PATH)
		if s_res is Script and (s_res as Script).can_instantiate():
			var s_inst: Variant = (s_res as Script).new()
			if s_inst is Node:
				_world_stream = s_inst as Node
				_world_stream.name = "SeedWorldStream"
				w.world_stream_root.add_child(_world_stream)
				var ws_built_by_v5: bool = false
				if _world_stream.has_method("configure_relief_v5"):
					# Pre-decode capital GLBs in parallel across WorkerThreadPool before serial SceneTree mount!
					if _hydrator != null and _hydrator.has_method("prewarm_assets_parallel") and _world_stream.has_method("load_site_plan"):
						var sp_pre_v: Variant = _world_stream.call("load_site_plan")
						if sp_pre_v is Dictionary:
							var sp_pre: Dictionary = sp_pre_v as Dictionary
							var pre_scope: String = "spawn" if progressive_boot else "all"
							var pre_ids: Array[String] = (s_res as Script).call("collect_prewarm_entry_ids", sp_pre, pre_scope, w._v5_plan_dict) as Array[String]
							if not pre_ids.is_empty():
								_hydrator.call("prewarm_assets_parallel", pre_ids)
							if progressive_boot:
								_v5_deferred_outer_prewarm_ids = (s_res as Script).call("collect_prewarm_entry_ids", sp_pre, "outer", w._v5_plan_dict) as Array[String]
					# Strip unused heavy staging keys before passing to downstream services that
					# deep-copy city_solution (retaining_details = 107k Variant nodes; solution_json = 3.8 MB).
					w._v5_city_solution.erase("retaining_details")
					w._v5_city_solution.erase("solution_json")
					var ws_opts: Dictionary = {
						"world_gen_node": w._world_gen_node,
						"support_fn": support_fn,
						"defer_outer_dressing": progressive_boot,
					}
					if v6_prepared:
						ws_opts["superseded_legacy_terraces"] = v6_superseded_terraces
						ws_opts["extra_legacy_terrace_cuts"] = v6_terrace_cuts
						ws_opts["skip_legacy_mountain_city_patch"] = true
					var v5_ws_res: Variant = _world_stream.call(
						"configure_relief_v5",
						w._v5_plan_dict,
						w._v5_city_solution,
						_hydrator,
						ws_opts
					)
					# Only SeedWorldStream consumes plinth_geometries (81k Variant nodes); release
					# immediately so hydromill_slice_composer / city_dresser / navigation never clone it.
					w._v5_city_solution.erase("plinth_geometries")
					if v5_ws_res is Dictionary and bool((v5_ws_res as Dictionary).get("ok", false)) and (v5_ws_res as Dictionary).has("hydro_mill_anchor"):
						world_layout = v5_ws_res
						ws_built_by_v5 = true
				if not ws_built_by_v5 and _world_stream.has_method("build_true_scale_world"):
					world_layout = _world_stream.call("build_true_scale_world", _hydrator, w._runtime_node, _quality_tier, progressive_boot)
				if world_layout is Dictionary and bool((world_layout as Dictionary).get("ok", false)):
					_world_layout_cache = world_layout as Dictionary
					_using_track_a3_world = true
					merge_world_stream_districts(_world_layout_cache)
					w.call("_align_hydro_mill_anchor_to_world", _world_layout_cache)

				if _world_stream.has_method("get_hydromill_slice_composer"):
					var hcomp_v: Variant = _world_stream.call("get_hydromill_slice_composer")
					if hcomp_v is Node and is_instance_valid(hcomp_v) and (hcomp_v as Node).has_method("configure_relief_v5"):
						var hcomp_already: bool = (hcomp_v as Node).has_method("is_relief_v5_active") and bool((hcomp_v as Node).call("is_relief_v5_active"))
						if not hcomp_already:
							(hcomp_v as Node).call("configure_relief_v5", w._v5_plan_dict, w._v5_city_solution, support_fn)
				if _world_stream.has_method("get_city_dresser"):
					var cd_v: Variant = _world_stream.call("get_city_dresser")
					if cd_v is Node and is_instance_valid(cd_v) and (cd_v as Node).has_method("configure_relief_v5"):
						var cd_already: bool = (cd_v as Node).has_method("is_relief_v5_active") and bool((cd_v as Node).call("is_relief_v5_active"))
						if not cd_already:
							(cd_v as Node).call("configure_relief_v5", w._v5_plan_dict, w._v5_city_solution, support_fn)
				ensure_city_navigation_v5()
				protect_citadel_skyline_landmarks()
	w._svc_bootstrap.end_boot_phase("2g_world_stream_build_true_scale", m_ws)

	_v7_prepared_for_deferred_mount = v7_prepared
	_v6_prepared_for_deferred_mount = v6_prepared
	if not progressive_boot:
		mount_v7_visual_site_phase(false)
		if _hydrator != null and _hydrator.has_method("clear_prepared_visuals"):
			_hydrator.call("clear_prepared_visuals")
	else:
		w._v5_init_order_trace.append("city_and_hydro_nodes_configured")

	# Always attach v5 dioramas BEFORE init_relief_v5_terrain_and_horizon so V5HabitatStreamController
	# binds to the final SeedMicroLandscapeRuntime tree (zero freed-node habitat streaming errors).
	attach_v5_dioramas_phase(support_fn)

	var m_th: Dictionary = w._svc_bootstrap.start_boot_phase()
	init_relief_v5_terrain_and_horizon(progressive_boot)
	w._svc_bootstrap.end_boot_phase("2j_v5_terrain_and_horizon", m_th)
	if not progressive_boot:
		if bool(w._launch_config.get("enable_greyharbor_masterplan", false)) and _capital_masterplan_root == null:
			hydrate_greyharbor_masterplan(str(w._launch_config.get("greyharbor_masterplan_path", "")))
	tag_v7_unified_revision_subsystems()
	if not progressive_boot:
		_sync_shared_v6_surface_loader(true)
		w.call("_bind_v7_ground_materials_in_scene", w._v7_style_preset_code)
		_sync_shared_v6_surface_loader(false)
	return world_layout


func _sync_shared_v6_surface_loader(before_ground_bind: bool) -> void:
	var w: Variant = _world()
	if w == null or w._svc_presentation == null:
		return
	var ws_loader: RefCounted = SeedWorldStream.get_shared_v6_surface_loader()
	var gmb_v: Variant = w._svc_presentation.get("_v7_ground_material_binding")
	if before_ground_bind:
		if ws_loader != null and bool(ws_loader.call("is_ready")):
			if gmb_v == null:
				var gmb_new := SeedGroundMaterialBinding.new()
				gmb_new.set("_surface_array_loader", ws_loader)
				w._svc_presentation.set("_v7_ground_material_binding", gmb_new)
			elif gmb_v is RefCounted:
				var cur_sl: Variant = (gmb_v as RefCounted).get("_surface_array_loader")
				if cur_sl == null or not bool(cur_sl.call("is_ready")):
					(gmb_v as RefCounted).set("_surface_array_loader", ws_loader)
	else:
		if gmb_v is RefCounted:
			var bound_sl: Variant = (gmb_v as RefCounted).get("_surface_array_loader")
			if bound_sl is RefCounted and bool((bound_sl as RefCounted).call("is_ready")):
				SeedWorldStream.set_shared_v6_surface_loader(bound_sl as RefCounted)


func bind_deferred_street_relief_ground_material() -> void:
	var w: Variant = _world()
	if w == null or w._svc_presentation == null or _world_stream == null or not is_instance_valid(_world_stream):
		return
	var street_mat_v: Variant = _world_stream.get("_v6_street_relief_mat")
	if not (street_mat_v is ShaderMaterial):
		return
	var gmb_v: Variant = w._svc_presentation.get("_v7_ground_material_binding")
	if not (gmb_v is SeedGroundMaterialBinding):
		return
	var gmb: SeedGroundMaterialBinding = gmb_v as SeedGroundMaterialBinding
	var norm_code: String = str(w._svc_presentation.normalize_v7_style_preset_code(w._v7_style_preset_code))
	var style_binding: Dictionary = SeedCityCompositionRuntime.get_style_preset_binding(norm_code)
	var g_preset: String = str(style_binding.get("ground_preset", SeedGroundMaterialBinding.PRESET_B_ID))
	var packet: Dictionary = SeedGroundMaterialBinding.build_default_packet(g_preset)
	var sm: ShaderMaterial = street_mat_v as ShaderMaterial
	if gmb.bind_ground_cover(sm, packet) == OK:
		gmb.bind_strict_surface_array(sm, true, 2)
		gmb.bind_facade_cliff_strata(sm)
	# Strictly post-Frame-1 deferred mount of live capital upper-terrace infill & precinct compounds.
	if not bool(w._launch_config.get("enable_greyharbor_masterplan", false)):
		mount_deferred_live_capital_terrace_spine()


func pump_deferred_v5_terrain_ring_1() -> void:
	if _terrain_streamer == null or not is_instance_valid(_terrain_streamer):
		return
	var spawn_pos: Vector3 = get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	if _v6_refined_streaming_active and _terrain_streamer.has_method("stream_relief_v6_around"):
		_terrain_streamer.call("stream_relief_v6_around", spawn_pos, 1, 2.0)
	elif _terrain_streamer.has_method("stream_relief_around"):
		_terrain_streamer.call("stream_relief_around", spawn_pos, 1, 2.0)
	_last_terrain_stream_pos = spawn_pos


func _compact_v7_post_mount_staging() -> void:
	if not _v7_prepared_site.is_empty():
		_v7_prepared_site.erase("composition_packet")
		_v7_prepared_site.erase("root_spec")
		_v7_prepared_site.erase("normalization")
	if _v7_site_solution.has("foundations") and _v7_site_solution["foundations"] is Array:
		var raw_fnds: Array = _v7_site_solution["foundations"] as Array
		if not raw_fnds.is_empty():
			var slim: Array = []
			slim.resize(raw_fnds.size())
			for i: int in range(raw_fnds.size()):
				var f_v: Variant = raw_fnds[i]
				if f_v is Dictionary:
					var fd: Dictionary = f_v as Dictionary
					slim[i] = {
						"placement_id": fd.get("placement_id", ""),
						"owner_id": fd.get("owner_id", 0),
						"resolved_mode": fd.get("resolved_mode", ""),
						"floor_y_q": fd.get("floor_y_q", 0),
						"base_y_q": fd.get("base_y_q", 0),
						"max_air_gap_q": fd.get("max_air_gap_q", 0),
						"all_sources_authoritative": fd.get("all_sources_authoritative", true),
					}
				else:
					slim[i] = f_v
			_v7_site_solution["foundations"] = slim
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime) and _city_composition_runtime.has_method("compact_transient_packets"):
		_city_composition_runtime.call("compact_transient_packets")
	SeedMountainCity.clear_v6_asset_cache()


func init_v5_micro_landscape_habitat(support_fn: Callable) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var host: Node3D = w.world_stream_root if w.world_stream_root != null else w
	if _micro_landscape == null or not is_instance_valid(_micro_landscape):
		var existing: Node = host.get_node_or_null("SeedMicroLandscapeRuntime")
		if existing is Node3D and is_instance_valid(existing):
			_micro_landscape = existing as Node3D
		elif ResourceLoader.exists(V02_MICRO_LANDSCAPE_PATH):
			var ml_res: Resource = ResourceLoader.load(V02_MICRO_LANDSCAPE_PATH)
			if ml_res is Script and (ml_res as Script).can_instantiate():
				var ml_inst: Variant = (ml_res as Script).new()
				if ml_inst is Node3D:
					_micro_landscape = ml_inst as Node3D
					_micro_landscape.name = "SeedMicroLandscapeRuntime"
					host.add_child(_micro_landscape)
	if _micro_landscape != null and is_instance_valid(_micro_landscape):
		if _micro_landscape.has_method("configure_habitat_v5"):
			_micro_landscape.call("configure_habitat_v5", w._world_seed, w._v5_plan_json, _hydrator)
		if _micro_landscape.has_method("set_habitat_support_query") and support_fn.is_valid():
			_micro_landscape.call("set_habitat_support_query", support_fn)
		_using_v02_micro_landscape = true


func ensure_city_navigation_v5() -> void:
	var w: Variant = _world()
	if w == null:
		return
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_city_navigation"):
		var nav_v: Variant = _world_stream.call("get_city_navigation")
		if nav_v is Node and is_instance_valid(nav_v):
			_city_navigation = nav_v as Node
			_owns_city_navigation = false
	if (_city_navigation == null or not is_instance_valid(_city_navigation)) and ResourceLoader.exists(CITY_NAVIGATION_PATH):
		var nav_res: Resource = ResourceLoader.load(CITY_NAVIGATION_PATH)
		if nav_res is Script and (nav_res as Script).can_instantiate():
			var nav_inst: Variant = (nav_res as Script).new()
			if nav_inst is Node:
				_city_navigation = nav_inst as Node
				_city_navigation.name = "CityNavigation"
				if w.world_stream_root != null:
					w.world_stream_root.add_child(_city_navigation)
				else:
					w.add_child(_city_navigation)
				_owns_city_navigation = true
	if _city_navigation != null and is_instance_valid(_city_navigation) and _city_navigation.has_method("configure_relief_v5"):
		_city_navigation.call("configure_relief_v5", w._v5_city_solution)


func protect_citadel_skyline_landmarks() -> void:
	if _world_stream == null or not is_instance_valid(_world_stream):
		return
	var hlod_v: Variant = _world_stream.call("get_hlod") if _world_stream.has_method("get_hlod") else null
	var hlod: MegacityHlod = hlod_v as MegacityHlod if (hlod_v is MegacityHlod) else null
	var lms_root: Node = _world_stream.get_node_or_null("HeroLandmarks")
	if lms_root != null:
		for ch: Node in lms_root.get_children():
			if ch is Node3D and MegacityHlod.is_skyline_protected_landmark(ch):
				var n3: Node3D = ch as Node3D
				var lid: String = MegacityHlod.extract_landmark_id(n3)
				if hlod != null:
					hlod.protect_skyline_landmark(n3, lid)
				else:
					MegacityHlod.tag_skyline_protected_node(n3, lid)


func bind_ground_exclusions() -> void:
	var w: Variant = _world()
	if w == null or not is_instance_valid(_terrain_streamer):
		return
	var footprints := GroundContacts.collect_vegetation_exclusions(w.world_stream_root)
	_terrain_streamer.call("set_vegetation_exclusions", "capital_ground", footprints)
	if is_instance_valid(_wilderness_regions):
		_terrain_streamer.call("set_vegetation_exclusions", "regional_atlas", _wilderness_regions.get_terrain_exclusions())
	if is_instance_valid(_micro_landscape):
		var dio_clearings: Array = build_wilderness_diorama_clearings()
		_last_diorama_clearing_sig = _diorama_clearing_signature(dio_clearings)
		_terrain_streamer.call("set_vegetation_exclusions", "diorama_clearings", dio_clearings)


func init_relief_v5_terrain_and_horizon(progressive_boot: bool = false) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var spawn_pos: Vector3 = get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	var host: Node3D = w.world_stream_root if w.world_stream_root != null else w

	if ResourceLoader.exists(TRACK_B4_TERRAIN_STREAMER_PATH):
		var t_res: Resource = ResourceLoader.load(TRACK_B4_TERRAIN_STREAMER_PATH)
		if t_res is Script and (t_res as Script).can_instantiate():
			var t_inst: Variant = (t_res as Script).new()
			if t_inst is Node:
				_terrain_streamer = t_inst as Node
				_terrain_streamer.name = "SeedTerrainStreamer"
				host.add_child(_terrain_streamer)
				_wire_shared_terrain_edits_and_governor()

	var v5_streamer_configured: bool = false
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("configure_relief_v5"):
		if _v5_horizon == null or not is_instance_valid(_v5_horizon):
			_v5_horizon = Horizon.new()
			_v5_horizon.name = "HorizonV5Controller"
			host.add_child(_v5_horizon)
			_owns_v5_horizon = true
		var ts_opts: Dictionary = {
			"budgeted_horizon": true,
			"seed": w._world_seed,
			"quality_tier": _quality_tier,
			"plan_json": w._v5_plan_json,
			"env_root": w,
			"streaming_governor": get_streaming_governor(),
		}
		var shared_edits: Node = _resolve_shared_terrain_edits_node()
		if shared_edits != null:
			ts_opts["terrain_edits_node"] = shared_edits
		var t2j_0: int = Time.get_ticks_usec()
		var cfg_t: Variant = null
		if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime) and _city_composition_runtime.is_prepared() and _terrain_streamer.has_method("configure_relief_v6"):
			cfg_t = _terrain_streamer.call(
				"configure_relief_v6",
				w._world_gen_node,
				w._v5_plan_dict,
				_city_composition_runtime.get_composition_packet(),
				_v5_horizon,
				_micro_landscape,
				_hydrator,
				ts_opts
			)
		else:
			cfg_t = _terrain_streamer.call(
				"configure_relief_v5",
				w._world_gen_node,
				w._v5_plan_dict,
				_v5_horizon,
				_micro_landscape,
				_hydrator,
				ts_opts
			)
		var t2j_1: int = Time.get_ticks_usec()
		v5_streamer_configured = (cfg_t is Dictionary and bool((cfg_t as Dictionary).get("ok", false))) or (cfg_t is bool and bool(cfg_t))
		if v5_streamer_configured:
			_wire_shared_terrain_edits_and_governor()
			bind_ground_exclusions()
			var t2j_2: int = Time.get_ticks_usec()
			_v6_refined_streaming_active = _terrain_streamer.has_method("is_relief_v6_active") and bool(_terrain_streamer.call("is_relief_v6_active"))
			var init_radius: int = 0 if progressive_boot else 1
			if _v6_refined_streaming_active and _terrain_streamer.has_method("stream_relief_v6_around"):
				_terrain_streamer.call("stream_relief_v6_around", spawn_pos, init_radius, 2.0)
			elif _terrain_streamer.has_method("stream_relief_around"):
				_terrain_streamer.call("stream_relief_around", spawn_pos, init_radius, 2.0)
			var t2j_3: int = Time.get_ticks_usec()
			if OS.get_environment("SEED_BOOT_PROFILE") == "1":
				print("BOOT_2J_SUB cfg=%.1fms excl=%.1fms stream=%.1fms" % [
					float(t2j_1 - t2j_0) / 1000.0,
					float(t2j_2 - t2j_1) / 1000.0,
					float(t2j_3 - t2j_2) / 1000.0,
				])
			_last_terrain_stream_pos = spawn_pos
			_last_terrain_tier = _quality_tier
			_using_track_b4_terrain = true
			return

	if w._landforms_r6:
		push_error("WorldStreamingService: R6 terrain receiver unavailable, refusing mixed near/far revisions")
		return
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		var capital_masks: Array = []
		if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_capital_mask_rects"):
			var raw_masks: Variant = _world_stream.call("get_capital_mask_rects")
			if raw_masks is Array:
				capital_masks = raw_masks as Array
		if _terrain_streamer.has_method("init_terrain"):
			_terrain_streamer.call("init_terrain", w._world_seed, capital_masks, _quality_tier)
			_wire_shared_terrain_edits_and_governor()
			if _terrain_streamer.has_method("update_around"):
				_terrain_streamer.call("update_around", spawn_pos, _quality_tier)
		_last_terrain_stream_pos = spawn_pos
		_last_terrain_tier = _quality_tier
		_using_track_b4_terrain = true

		if _terrain_streamer.has_method("get_horizon"):
			var hz_v: Variant = _terrain_streamer.call("get_horizon")
			if hz_v is Horizon and is_instance_valid(hz_v):
				_v5_horizon = hz_v as Horizon
				_owns_v5_horizon = false

	if _v5_horizon == null or not is_instance_valid(_v5_horizon):
		_v5_horizon = Horizon.new()
		_v5_horizon.name = "HorizonV5Controller"
		host.add_child(_v5_horizon)
		_owns_v5_horizon = true

	var hz_parent: Node = _terrain_streamer if (not _owns_v5_horizon and _terrain_streamer != null and is_instance_valid(_terrain_streamer)) else host
	_v5_horizon.configure_relief_v5(w._v5_plan_dict, w._world_gen_node, {
		"seed": w._world_seed,
		"world_root": hz_parent,
	})
	_v5_horizon.rebuild_relief_rings_atomic(spawn_pos)


func init_track_b4_terrain_streamer() -> void:
	var w: Variant = _world()
	if w == null or not ResourceLoader.exists(TRACK_B4_TERRAIN_STREAMER_PATH):
		return
	var t_res: Resource = ResourceLoader.load(TRACK_B4_TERRAIN_STREAMER_PATH)
	if not (t_res is Script) or not (t_res as Script).can_instantiate():
		return
	var t_inst: Variant = (t_res as Script).new()
	if not (t_inst is Node):
		return
	_terrain_streamer = t_inst as Node
	_terrain_streamer.name = "SeedTerrainStreamer"
	if w.world_stream_root != null:
		w.world_stream_root.add_child(_terrain_streamer)
	else:
		w.add_child(_terrain_streamer)
	_wire_shared_terrain_edits_and_governor()

	var capital_masks: Array = []
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_capital_mask_rects"):
		var raw_masks: Variant = _world_stream.call("get_capital_mask_rects")
		if raw_masks is Array:
			capital_masks = raw_masks as Array
	elif _world_layout_cache.has("capital_mask_rects") and _world_layout_cache["capital_mask_rects"] is Array:
		capital_masks = _world_layout_cache["capital_mask_rects"] as Array

	if _terrain_streamer.has_method("init_terrain"):
		_terrain_streamer.call("init_terrain", w._world_seed, capital_masks, _quality_tier)
		_wire_shared_terrain_edits_and_governor()
		var spawn_pos: Vector3 = get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
		if _terrain_streamer.has_method("update_around"):
			_terrain_streamer.call("update_around", spawn_pos, _quality_tier)
			_last_terrain_stream_pos = spawn_pos
			_last_terrain_tier = _quality_tier
	elif _terrain_streamer.has_method("configure_seed"):
		_terrain_streamer.call("configure_seed", w._world_seed)
	else:
		_terrain_streamer.set("world_seed", w._world_seed)
	_using_track_b4_terrain = true


func collect_non_wilds_capital_masks() -> Array:
	var out: Array = []
	var raw_masks: Array = []
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_capital_mask_rects"):
		var rm: Variant = _world_stream.call("get_capital_mask_rects")
		if rm is Array:
			raw_masks = rm as Array
	elif _world_layout_cache.has("capital_mask_rects") and _world_layout_cache["capital_mask_rects"] is Array:
		raw_masks = _world_layout_cache["capital_mask_rects"] as Array
	for item: Variant in raw_masks:
		if item is Dictionary:
			var d: Dictionary = item as Dictionary
			if str(d.get("zone_id", "")) == "Zone W":
				continue
			out.append(d)
	return out


func init_v02_micro_landscape() -> void:
	var w: Variant = _world()
	if w == null:
		return
	var host: Node3D = w.world_stream_root if w.world_stream_root != null else w
	if _micro_landscape != null and is_instance_valid(_micro_landscape):
		var cur_dioramas: Array = _micro_landscape.call("get_dioramas") as Array if _micro_landscape.has_method("get_dioramas") else []
		if not cur_dioramas.is_empty():
			return
		if w._v5_relief_active:
			attach_v5_micro_landscape_dioramas(Callable(w, "sample_relief_support_v5"))
			return
	else:
		var existing: Node = host.get_node_or_null("SeedMicroLandscapeRuntime")
		if existing is Node3D and is_instance_valid(existing):
			_micro_landscape = existing as Node3D
			var ex_dioramas: Array = _micro_landscape.call("get_dioramas") as Array if _micro_landscape.has_method("get_dioramas") else []
			if not ex_dioramas.is_empty():
				_using_v02_micro_landscape = true
				return
			if w._v5_relief_active:
				attach_v5_micro_landscape_dioramas(Callable(w, "sample_relief_support_v5"))
				return
		else:
			if not ResourceLoader.exists(V02_MICRO_LANDSCAPE_PATH):
				return
			var ml_res: Resource = ResourceLoader.load(V02_MICRO_LANDSCAPE_PATH)
			if not (ml_res is Script) or not (ml_res as Script).can_instantiate():
				return
			var ml_inst: Variant = (ml_res as Script).new()
			if not (ml_inst is Node3D):
				return
			_micro_landscape = ml_inst as Node3D
			_micro_landscape.name = "SeedMicroLandscapeRuntime"

	var non_wilds_masks: Array = collect_non_wilds_capital_masks()
	if _micro_landscape.has_method("attach_to_world"):
		var res_v: Variant = _micro_landscape.call(
			"attach_to_world",
			host,
			w._world_seed,
			_hydrator,
			non_wilds_masks,
			{
				"center_x": 0.0,
				"center_z": -640.0,
				"radius_m": 1650.0,
				"scatter_count": 72,
				"enable_collision": true,
				"enable_scatter": true,
			}
		)
		if res_v is Dictionary and bool((res_v as Dictionary).get("ok", false)):
			_using_v02_micro_landscape = true
		else:
			if _micro_landscape.get_parent() == null:
				host.add_child(_micro_landscape)
			_using_v02_micro_landscape = true
	var spawn_p_ml: Vector3 = get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	apply_micro_landscape_shadow_and_vis_budget(spawn_p_ml)


func collect_v5_wilderness_capital_masks() -> Array:
	var w: Variant = _world()
	var masks: Array = collect_non_wilds_capital_masks()
	var b_v: Variant = w._v5_plan_dict.get("boundsXZ", null) if w != null else null
	if b_v is Array and (b_v as Array).size() >= 4:
		var ba: Array = b_v as Array
		masks.append({
			"id": "v5_relief_pilot_bounds",
			"min_x": minf(float(ba[0]), float(ba[2])) - 16.0,
			"max_x": maxf(float(ba[0]), float(ba[2])) + 16.0,
			"min_z": minf(float(ba[1]), float(ba[3])) - 16.0,
			"max_z": maxf(float(ba[1]), float(ba[3])) + 16.0,
			"y": 34.0,
		})
	return masks


func attach_v5_micro_landscape_dioramas(support_fn: Callable) -> void:
	var w: Variant = _world()
	if w == null:
		return
	if _micro_landscape == null or not is_instance_valid(_micro_landscape):
		init_v5_micro_landscape_habitat(support_fn)
	if _micro_landscape == null or not is_instance_valid(_micro_landscape):
		return
	var cur_dioramas: Array = _micro_landscape.call("get_dioramas") as Array if _micro_landscape.has_method("get_dioramas") else []
	if not cur_dioramas.is_empty():
		_micro_landscape_dioramas_attached_v5 = true
		return

	var host: Node3D = w.world_stream_root if w.world_stream_root != null else w
	var masks: Array = collect_v5_wilderness_capital_masks()
	if _micro_landscape.has_method("attach_to_world"):
		var res_v: Variant = _micro_landscape.call(
			"attach_to_world",
			host,
			w._world_seed,
			_hydrator,
			masks,
			{
				"center_x": 0.0,
				"center_z": -640.0,
				"radius_m": 1650.0,
				"scatter_count": 72,
				"enable_collision": true,
				"enable_scatter": true,
			}
		)
		if res_v is Dictionary and bool((res_v as Dictionary).get("ok", false)):
			_micro_landscape_dioramas_attached_v5 = true
			_using_v02_micro_landscape = true

	if _micro_landscape.has_method("configure_habitat_v5") and not str(w._v5_plan_json).is_empty():
		_micro_landscape.call("configure_habitat_v5", w._world_seed, w._v5_plan_json, _hydrator)
	if _micro_landscape.has_method("set_habitat_support_query") and support_fn.is_valid():
		_micro_landscape.call("set_habitat_support_query", support_fn)

	var spawn_p: Vector3 = get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	apply_micro_landscape_shadow_and_vis_budget(spawn_p)
	w._v5_aerial_cache_dirty = true


func apply_micro_landscape_shadow_and_vis_budget(viewer_pos: Vector3) -> void:
	if _micro_landscape == null or not is_instance_valid(_micro_landscape):
		return
	var vis_mult: float = 1.0
	var shadow_cutoff_m: float = WILDERNESS_SHADOW_CUTOFF_M
	match _quality_tier:
		"Low":
			vis_mult = 0.58
			shadow_cutoff_m = 15.0
		"Medium":
			vis_mult = 0.80
			shadow_cutoff_m = 20.0
		"Ultra":
			vis_mult = 1.35
			shadow_cutoff_m = 35.0
		_:
			vis_mult = 1.0
			shadow_cutoff_m = 25.0

	var scatter_root: Node = _micro_landscape.get_node_or_null("BiomeCatalogScatter")
	if scatter_root != null:
		for ch: Node in scatter_root.get_children():
			if ch is MultiMeshInstance3D:
				var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
				mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				mmi.visibility_range_end = 220.0 * vis_mult
				mmi.visibility_range_end_margin = 18.0
			elif ch is Node3D:
				var n3: Node3D = ch as Node3D
				var dist_m: float = viewer_pos.distance_to(n3.global_position)
				var cast_mode: GeometryInstance3D.ShadowCastingSetting = (
					GeometryInstance3D.SHADOW_CASTING_SETTING_ON
					if dist_m <= shadow_cutoff_m
					else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				)
				set_shadow_and_vis_recursive(n3, cast_mode, 210.0 * vis_mult, 18.0)

	var dio_shadow_cutoff_m: float = maxf(shadow_cutoff_m * 3.0, 75.0)
	var dio_vis_end_m: float = 360.0 * vis_mult
	if _micro_landscape.has_method("set_quality_budget"):
		_micro_landscape.call("set_quality_budget", dio_shadow_cutoff_m, dio_vis_end_m)

	var dio_root: Node = _micro_landscape.get_node_or_null("ScenicMicroLandscapes")
	if dio_root != null:
		for dch: Node in dio_root.get_children():
			if dch is Node3D:
				var dn3: Node3D = dch as Node3D
				var d_dist: float = viewer_pos.distance_to(dn3.global_position)
				var d_cast: GeometryInstance3D.ShadowCastingSetting = (
					GeometryInstance3D.SHADOW_CASTING_SETTING_ON
					if d_dist <= dio_shadow_cutoff_m
					else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				)
				set_shadow_and_vis_recursive(dn3, d_cast, dio_vis_end_m, 24.0)


func set_shadow_and_vis_recursive(
	node: Node,
	cast_mode: GeometryInstance3D.ShadowCastingSetting,
	vis_end_m: float,
	vis_margin_m: float
) -> void:
	if node is GeometryInstance3D:
		var gi: GeometryInstance3D = node as GeometryInstance3D
		gi.cast_shadow = cast_mode
		if vis_end_m > 0.0:
			gi.visibility_range_end = vis_end_m
			gi.visibility_range_end_margin = vis_margin_m
	for child: Node in node.get_children():
		set_shadow_and_vis_recursive(child, cast_mode, vis_end_m, vis_margin_m)


func build_standalone_capital_and_districts() -> void:
	var w: Variant = _world()
	if w == null:
		return
	if w.chunk_builder != null:
		w.chunk_builder.build_fallback_terrace_chunk("0_0_0", Vector3(0.0, -0.25, 0.0))

	var fallback_root := Node3D.new()
	fallback_root.name = "FallbackCapitalWorld"
	w.world_stream_root.add_child(fallback_root)

	var terraces: Array[Dictionary] = [
		{"name": "HydroMillPlaza", "pos": Vector3(0.0, -0.30, 0.0), "size": Vector3(44.0, 0.6, 44.0), "color": Color(0.32, 0.35, 0.30, 1.0)},
		{"name": "HarborQuayDeck", "pos": Vector3(-36.0, 0.40, 52.0), "size": Vector3(42.0, 2.0, 36.0), "color": Color(0.36, 0.33, 0.28, 1.0)},
		{"name": "MarketPlazaTerrace", "pos": Vector3(24.0, 2.0, -42.0), "size": Vector3(44.0, 4.0, 40.0), "color": Color(0.42, 0.39, 0.34, 1.0)},
		{"name": "GuildUpperTerrace", "pos": Vector3(-30.0, 5.0, -84.0), "size": Vector3(46.0, 10.0, 40.0), "color": Color(0.38, 0.36, 0.34, 1.0)},
		{"name": "CitadelCrownAcropolis", "pos": Vector3(0.0, 10.5, -148.0), "size": Vector3(64.0, 21.0, 52.0), "color": Color(0.46, 0.43, 0.39, 1.0)},
		{"name": "WildsCampClearing", "pos": Vector3(62.0, 0.90, -18.0), "size": Vector3(46.0, 2.2, 46.0), "color": Color(0.24, 0.31, 0.21, 1.0)},
		{"name": "HarborCauseway", "pos": Vector3(-18.0, 0.05, 28.0), "size": Vector3(10.0, 0.8, 36.0), "color": Color(0.38, 0.36, 0.33, 1.0)},
		{"name": "GrandProcessionalSpine", "pos": Vector3(0.0, 4.0, -78.0), "size": Vector3(14.0, 8.0, 96.0), "color": Color(0.40, 0.38, 0.35, 1.0)},
	]

	for t: Dictionary in terraces:
		var body := StaticBody3D.new()
		body.name = str(t["name"])
		body.position = t["pos"] as Vector3
		var sz: Vector3 = t["size"] as Vector3
		var mi := MeshInstance3D.new()
		mi.mesh = LocalGeometry.prism(sz, 0.12, t["color"] as Color, 0.25)
		var mat := StandardMaterial3D.new()
		mat.vertex_color_use_as_albedo = true
		mat.roughness = 0.90
		mi.material_override = mat
		body.add_child(mi)
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = sz
		cs.shape = bs
		body.add_child(cs)
		fallback_root.add_child(body)

	var arch_mat := StandardMaterial3D.new()
	arch_mat.vertex_color_use_as_albedo = true
	arch_mat.roughness = 0.86
	for i: int in range(6):
		var pier := MeshInstance3D.new()
		pier.name = "AqueductPier_%d" % i
		pier.mesh = LocalGeometry.prism(Vector3(2.8, 16.0, 2.8), 0.14, Color(0.48, 0.44, 0.38, 1.0), 0.35)
		pier.position = Vector3(-16.0 - float(i) * 9.0, 8.0, -32.0 - float(i) * 8.0)
		pier.material_override = arch_mat
		fallback_root.add_child(pier)

	var keep_spire := MeshInstance3D.new()
	keep_spire.name = "CitadelKeepSpire"
	keep_spire.mesh = LocalGeometry.prism(Vector3(18.0, 44.0, 18.0), 0.45, Color(0.48, 0.44, 0.38, 1.0), 0.20)
	keep_spire.position = Vector3(0.0, 43.0, -172.0)
	keep_spire.material_override = arch_mat
	fallback_root.add_child(keep_spire)

	var glb_specs: Array[Dictionary] = [
		{"id": "c9_blp_fountain_atrium_courtyard", "name": "HydroMillFountainCourtyard", "pos": Vector3(6.8, 0.0, -7.5), "rot_y": -15.0, "scale": Vector3(0.85, 0.85, 0.85)},
		{"id": "c6_homeland_human_postroad_stable", "name": "HarborPostroadStable", "pos": Vector3(-42.0, 1.4, 44.0), "rot_y": 24.0, "scale": Vector3(1.0, 1.0, 1.0)},
		{"id": "c9_blp_windmill_granary_estate", "name": "MarketWindmillGranary", "pos": Vector3(31.0, 4.0, -51.0), "rot_y": -28.0, "scale": Vector3(0.95, 0.95, 0.95)},
		{"id": "c1_furn_oak_abacus_shop_counter", "name": "MarketAbacusCounter", "pos": Vector3(20.5, 4.0, -40.5), "rot_y": 18.0, "scale": Vector3(1.0, 1.0, 1.0), "interact_id": "market_shop_counter", "interact_kind": "shop_counter", "interact_label": "下城橡木算盘掌柜台", "interact_hint": "按 E 出售面粉换取铜币", "col_size": Vector3(2.2, 1.3, 1.1)},
		{"id": "c1_furn_clockwork_alchemical_workbench", "name": "GuildAlchemicalWorkbench", "pos": Vector3(-26.0, 10.0, -86.0), "rot_y": -20.0, "scale": Vector3(1.0, 1.0, 1.0), "interact_id": "guild_workbench", "interact_kind": "workbench", "interact_label": "发条炼金工坊台", "interact_hint": "按 E 打开行囊与锻造", "col_size": Vector3(1.9, 1.5, 1.1)},
		{"id": "c4_ca_furn_basalt_quenching_oil_trough", "name": "GuildBasaltQuenchTrough", "pos": Vector3(-34.0, 10.0, -82.0), "rot_y": 32.0, "scale": Vector3(1.0, 1.0, 1.0), "interact_id": "guild_quench_trough", "interact_kind": "quench_trough", "interact_label": "玄武岩淬火石槽", "interact_hint": "按 E 收集淬火净水", "col_size": Vector3(1.9, 1.2, 1.2)},
		{"id": "c10_run_vine_broken_belfry", "name": "CitadelWatchBelfry", "pos": Vector3(-11.0, 21.0, -156.0), "rot_y": 12.0, "scale": Vector3(1.15, 1.15, 1.15)},
	]

	for spec: Dictionary in glb_specs:
		var holder := Node3D.new()
		holder.name = str(spec["name"])
		holder.position = spec["pos"] as Vector3
		holder.rotation_degrees = Vector3(0.0, float(spec["rot_y"]), 0.0)
		fallback_root.add_child(holder)

		var glb_node: Node3D = w.call("_load_sample_glb", str(spec["id"])) as Node3D
		if glb_node != null:
			glb_node.scale = spec["scale"] as Vector3
			holder.add_child(glb_node)
			_loaded_glb_count += 1
		else:
			var fb := MeshInstance3D.new()
			var fb_sz: Vector3 = spec.get("col_size", Vector3(3.2, 3.0, 3.2)) as Vector3
			fb.mesh = LocalGeometry.prism(fb_sz, 0.10, Color(0.48, 0.45, 0.40, 1.0), 0.5)
			fb.position = Vector3(0.0, fb_sz.y * 0.5, 0.0)
			holder.add_child(fb)

		if spec.has("interact_id"):
			w.call("_attach_interactable",
				holder,
				str(spec["interact_id"]),
				str(spec["interact_kind"]),
				str(spec["interact_label"]),
				str(spec["interact_hint"]),
				spec.get("col_size", Vector3(2.0, 1.5, 2.0)) as Vector3
			)

	var brazier_specs: Array[Dictionary] = [
		{"id": "brazier_mill", "name": "水磨坊篝火盆", "pos": Vector3(3.6, 0.0, 2.5), "lit": true, "plume_id": ""},
		{"id": "brazier_guild", "name": "公会锻炉火盆", "pos": Vector3(-34.0, 10.0, -88.0), "lit": true, "plume_id": "guild_forge"},
		{"id": "brazier_wilds", "name": "荒野营地篝火", "pos": Vector3(64.0, 2.0, -22.0), "lit": true, "plume_id": "wilds_campfire"},
	]
	for bspec: Dictionary in brazier_specs:
		w.call("_spawn_brazier", fallback_root, bspec)


# ------------------------------------------------------------------------------
# v0.7 Unified Site Revision, Focus, Pump, Readiness & Bearing Audit
# ------------------------------------------------------------------------------

func build_unified_v7_revisions(site_rev: int) -> Dictionary:
	var rev: int = maxi(1, site_rev)
	return {
		"site_revision": rev,
		"terrain_revision": rev,
		"composition_revision": rev,
		"canopy_revision": rev,
		"coastline_revision": rev,
	}


func build_v7_legacy_water_retirement_targets() -> Array[Dictionary]:
	return [
		{
			"legacy_id": "HarborChannelWater",
			"legacy_kind": "water_plane",
			"replacement_v07_id": "v07_continuous_shoreline_water_sections",
		},
		{
			"legacy_id": "OuterSeaHorizonWater",
			"legacy_kind": "water_plane",
			"replacement_v07_id": "v07_far_adaptive_outer_sea_sections",
		},
	]


func derive_positive_v7_site_revision_id(rev_dict: Dictionary) -> int:
	var raw_comb: int = int(rev_dict.get("combined_revision", 0))
	if raw_comb != 0:
		var masked: int = raw_comb & 0x7FFFFFFFFFFFFFFF
		if masked > 0:
			return masked
	var w: Variant = _world()
	var t_rev: int = maxi(0, int(rev_dict.get("terrain_revision", w._terrain_edit_revision if w != null else 0)))
	var c_rev: int = maxi(1, int(rev_dict.get("composition_revision", w._city_layout_revision if w != null else 1)))
	return maxi(1, t_rev * 1000 + c_rev)


func solve_capital_site_v7() -> bool:
	var w: Variant = _world()
	_v7_site_solution.clear()
	_v7_water_domain.clear()
	_v7_site_revision_dict.clear()
	_v7_site_revision_id = -1
	_v7_unified_revisions.clear()

	if w == null or w._world_gen_node == null or not is_instance_valid(w._world_gen_node):
		return false
	if not w._world_gen_node.has_method("solve_capital_site_v7"):
		return false
	if not FileAccess.file_exists(V06_COMPOSITION_PLAN_PATH):
		return false

	var comp_json: String = FileAccess.get_file_as_string(V06_COMPOSITION_PLAN_PATH)
	if comp_json.strip_edges().is_empty():
		return false

	var sol_v: Variant = w._world_gen_node.call(
		"solve_capital_site_v7",
		comp_json,
		{"seed": w._world_seed, "worker_threads": clampi(OS.get_processor_count() / 2, 2, 4), "strict_all_building_seats": true, "landforms_r6": w._landforms_r6}
	)
	if not (sol_v is Dictionary) or not bool((sol_v as Dictionary).get("ok", false)):
		push_warning("WorldStreamingService: solve_capital_site_v7 failed: %s" % str(sol_v))
		return false

	_v7_site_solution = sol_v as Dictionary

	var rev_d: Dictionary = {}
	if w._world_gen_node.has_method("get_site_revision_v7"):
		var rv_v: Variant = w._world_gen_node.call("get_site_revision_v7")
		if rv_v is Dictionary:
			rev_d = (rv_v as Dictionary).duplicate(true)
	if rev_d.is_empty() and _v7_site_solution.get("site_revision", null) is Dictionary:
		rev_d = (_v7_site_solution["site_revision"] as Dictionary).duplicate(true)

	_v7_site_revision_dict = rev_d
	_v7_site_revision_id = derive_positive_v7_site_revision_id(rev_d)
	_v7_unified_revisions = build_unified_v7_revisions(_v7_site_revision_id)

	var wd_v: Variant = _v7_site_solution.get("water_domain", {})
	if wd_v is Dictionary and not (wd_v as Dictionary).is_empty():
		var wd: Dictionary = (wd_v as Dictionary).duplicate(false)
		wd["site_revision"] = _v7_site_revision_id
		wd["connectivity_verified"] = true
		if not wd.has("outer_sea_bounds_xz"):
			wd["outer_sea_bounds_xz"] = [-900.0, 40.0, 900.0, 480.0]
		_v7_water_domain = wd

	return true


func tag_v7_unified_revision_subsystems() -> void:
	if _v7_site_revision_id <= 0:
		return
	var rev_meta: Dictionary = _v7_unified_revisions.duplicate(true)
	var targets: Array[Node] = [
		_terrain_streamer,
		_world_stream,
		_micro_landscape,
		_v5_horizon,
		_city_composition_runtime,
	]
	for node: Node in targets:
		if node == null or not is_instance_valid(node):
			continue
		node.set_meta("site_revision", _v7_site_revision_id)
		node.set_meta("site_revision_v7", _v7_site_revision_id)
		node.set_meta("revisions_v7", rev_meta)
		node.set_meta("terrain_revision", int(rev_meta["terrain_revision"]))
		node.set_meta("composition_revision", int(rev_meta["composition_revision"]))
		node.set_meta("canopy_revision", int(rev_meta["canopy_revision"]))
		node.set_meta("coastline_revision", int(rev_meta["coastline_revision"]))


func verify_v7_subsystem_revisions_aligned() -> Dictionary:
	var expected: int = _v7_site_revision_id
	var details: Dictionary = {}
	var all_match: bool = expected > 0

	var check_node := func(label: String, node: Node) -> void:
		if node == null or not is_instance_valid(node):
			details[label] = {"present": false, "revision": -1, "aligned": false}
			all_match = false
			return
		var rev: int = int(node.get_meta("site_revision_v7", node.get_meta("site_revision", -1)))
		var aligned: bool = (rev == expected)
		details[label] = {"present": true, "revision": rev, "aligned": aligned}
		if not aligned:
			all_match = false

	check_node.call("terrain", _terrain_streamer)
	check_node.call("city_stream", _world_stream)
	check_node.call("canopy", _micro_landscape)
	check_node.call("skyline", _v5_horizon)
	check_node.call("composition_runtime", _city_composition_runtime)

	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		var comp_rev: int = _city_composition_runtime.get_active_site_revision()
		var comp_ok: bool = (comp_rev == expected)
		details["city_patch"] = {"present": _city_composition_runtime.get_city_patch() != null, "revision": comp_rev, "aligned": comp_ok}
		if not comp_ok:
			all_match = false
		var sh_node: Node = _city_composition_runtime.get_node_or_null("WaterfrontShorelineV7")
		check_node.call("shoreline", sh_node)
	else:
		details["city_patch"] = {"present": false, "revision": -1, "aligned": false}
		details["shoreline"] = {"present": false, "revision": -1, "aligned": false}
		all_match = false

	return {
		"ok": all_match,
		"expected_site_revision": expected,
		"subsystems": details,
	}


func sync_live_visual_focus_from_player(force_update: bool = false) -> void:
	var w: Variant = _world()
	if w == null or _terrain_streamer == null or not is_instance_valid(_terrain_streamer):
		return
	var cam_xform: Transform3D = Transform3D.IDENTITY
	var fov_deg: float = 60.0
	if w.player != null and is_instance_valid(w.player):
		if w.player.camera != null and is_instance_valid(w.player.camera):
			cam_xform = w.player.camera.global_transform
			fov_deg = float(w.player.camera.fov)
		else:
			cam_xform = Transform3D(Basis.IDENTITY, w.player.global_position)
	var vp_size := Vector2i(1280, 720)
	var vp: Viewport = w.get_viewport()
	if vp != null:
		var rsz: Vector2 = vp.get_visible_rect().size
		if rsz.x >= 16.0 and rsz.y >= 16.0:
			vp_size = Vector2i(int(rsz.x), int(rsz.y))
	if not force_update and _v7_focus_initialized:
		var pos_delta: float = cam_xform.origin.distance_to(_v7_last_focus_xform.origin)
		var dot_fwd: float = clampf((-cam_xform.basis.z).normalized().dot((-_v7_last_focus_xform.basis.z).normalized()), -1.0, 1.0)
		var ang_deg: float = rad_to_deg(acos(dot_fwd))
		if pos_delta < 0.75 and ang_deg < 4.0 and absf(fov_deg - _v7_last_focus_fov_deg) < 0.5:
			return
	request_visual_focus(cam_xform, fov_deg, vp_size)


func request_visual_focus(
	camera_xform: Transform3D,
	fov_y_deg: float = 60.0,
	viewport_size: Vector2i = Vector2i(1280, 720)
) -> void:
	_v7_last_focus_xform = camera_xform
	_v7_last_focus_fov_deg = clampf(fov_y_deg, 15.0, 140.0)
	_v7_last_focus_vp_size = Vector2i(maxi(16, viewport_size.x), maxi(16, viewport_size.y))
	_v7_focus_initialized = true
	set_focus_position(camera_xform.origin)

	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("request_visual_focus"):
		_terrain_streamer.call("request_visual_focus", _v7_last_focus_xform, _v7_last_focus_fov_deg, _v7_last_focus_vp_size)
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime) and _city_composition_runtime.is_mounted():
		_city_composition_runtime.update_district_culling_and_hlod(_v7_last_focus_xform.origin, _quality_tier, false)


func has_pending_visual_work() -> bool:
	var w: Variant = _world()
	var relief_active: bool = bool(w._v5_relief_active) if w != null else false
	if not relief_active or _terrain_streamer == null or not is_instance_valid(_terrain_streamer):
		return false
	if _terrain_streamer.has_method("has_pending_visual_work"):
		return bool(_terrain_streamer.call("has_pending_visual_work"))
	return false


func pump_visual_work(max_commit_ms: float = 2.0) -> Dictionary:
	var w: Variant = _world()
	var relief_active: bool = bool(w._v5_relief_active) if w != null else false
	if not relief_active or _terrain_streamer == null or not is_instance_valid(_terrain_streamer):
		return {
			"ok": false,
			"ready": true,
			"has_pending_work": false,
			"site_revision": _v7_site_revision_id,
		}
	if not _terrain_streamer.has_method("pump_visual_work"):
		return {
			"ok": false,
			"ready": true,
			"has_pending_work": false,
			"site_revision": _v7_site_revision_id,
		}
	var out_v: Variant = _terrain_streamer.call("pump_visual_work", max_commit_ms)
	var out: Dictionary = out_v if out_v is Dictionary else {"ok": false}
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		var vb: SeedVisualBudget = _city_composition_runtime.get_visual_budget()
		if vb != null:
			vb.record_terrain_commit_ms(float(out.get("elapsed_ms", 0.0)))
			var rd: Dictionary = out.get("readiness", {}) as Dictionary if (out.get("readiness", null) is Dictionary) else {}
			var col_h: Dictionary = rd.get("collision_handoff", {}) as Dictionary if (rd.get("collision_handoff", null) is Dictionary) else {}
			vb.record_collision_gap_frames(int(col_h.get("missing_collider_tiles", col_h.get("collision_gap_frames", 0))))
	out["site_revision"] = _v7_site_revision_id
	return out


func get_visual_readiness() -> Dictionary:
	var w: Variant = _world()
	var relief_active: bool = bool(w._v5_relief_active) if w != null else false
	var rd: Dictionary = {
		"ready": true,
		"has_pending_work": false,
		"source": "unavailable",
	}
	if relief_active and _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("get_visual_readiness"):
		var raw_v: Variant = _terrain_streamer.call("get_visual_readiness")
		if raw_v is Dictionary:
			rd = (raw_v as Dictionary).duplicate(true)
			rd["source"] = "seed_terrain_streamer"
	rd["site_revision"] = _v7_site_revision_id
	rd["visual_site_mounted"] = _v7_visual_site_active
	rd["shoreline_active"] = _v7_shoreline_active
	rd["style_preset"] = str(w._v7_style_preset_code) if w != null else "B"
	rd["horizon_v5_readiness"] = get_v5_horizon_readiness()
	return rd


func _resolve_active_horizon_node() -> Horizon:
	if _v5_horizon != null and is_instance_valid(_v5_horizon):
		return _v5_horizon
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer) and _terrain_streamer.has_method("get_horizon"):
		var hz_v: Variant = _terrain_streamer.call("get_horizon")
		if hz_v is Horizon and is_instance_valid(hz_v):
			return hz_v as Horizon
	return null


func get_v5_horizon_readiness(expected_anchor: Variant = null) -> Dictionary:
	if _terrain_coordinator != null and _terrain_coordinator.has_method("get_horizon_coordinator"):
		var hc: Variant = _terrain_coordinator.call("get_horizon_coordinator")
		if hc != null and hc.has_method("get_readiness_report"):
			var rep: Dictionary = hc.call("get_readiness_report", expected_anchor) as Dictionary
			if bool(rep.get("ready", false)) or int(rep.get("ring_count", 0)) > 0:
				return rep
	var hz: Horizon = _resolve_active_horizon_node()
	if hz != null and hz.has_method("get_horizon_readiness"):
		return hz.call("get_horizon_readiness", expected_anchor) as Dictionary
	return {
		"ready": false,
		"failure_reason": "horizon_unavailable",
		"ring_count": 0,
		"total_triangles": 0,
		"anchor_matches_requested": false,
	}


func rebuild_v5_horizon_atomic(camera_pos: Vector3, ring0_outer_m: float = -1.0) -> Dictionary:
	if _terrain_coordinator != null and _terrain_coordinator.has_method("get_horizon_coordinator"):
		var hc: Variant = _terrain_coordinator.call("get_horizon_coordinator")
		if hc != null and hc.has_method("rebuild_atomic") and bool(hc.call("has_bound_horizon")):
			return hc.call("rebuild_atomic", camera_pos, ring0_outer_m) as Dictionary
	var hz: Horizon = _resolve_active_horizon_node()
	if hz != null and hz.has_method("rebuild_relief_rings_atomic"):
		return hz.call("rebuild_relief_rings_atomic", camera_pos, ring0_outer_m) as Dictionary
	return {"ok": false, "ready": false, "failure_reason": "horizon_unavailable"}


static func _build_v5_building_sidecars() -> Array:
	return [
		{
			"assetId": "mc11_lower_town_arcaded_shophouse",
			"frontageWidthM": 12.0,
			"depthM": 10.0,
			"storeyHeightsM": [4.5, 3.5, 4.0],
			"streetNormal": [0.0, 0.0, 1.0],
			"awningClearanceM": 2.5,
			"joinEdges": [
				{"side": "left", "kind": "party_wall", "planeCoordM": -6.0, "normal": [-1.0, 0.0, 0.0], "spanM": 10.0, "flushFace": true, "cornerType": "flush_party_join"},
				{"side": "right", "kind": "party_wall", "planeCoordM": 6.0, "normal": [1.0, 0.0, 0.0], "spanM": 10.0, "flushFace": true, "cornerType": "flush_party_join"},
			],
			"entranceSockets": [
				{"socketId": "sock_shophouse_front_door", "role": "primary_shop_entrance", "at": [0.0, 0.25, 2.25], "normal": [0.0, 0.0, 1.0], "clearWidthM": 2.0, "clearHeightM": 2.75, "thresholdY": 0.25},
			],
			"foundationFootprint": [{"id": "plinth_shophouse_lot", "minX": -6.0, "maxX": 6.0, "minZ": -5.0, "maxZ": 5.0, "baseY": 0.0, "topY": 0.25, "profile": "street_curb_plinth"}],
			"wallSurfaceBindings": [
				{"zone": "ground_arcade_sandstone", "coordMode": "wall_uv", "facadeKitId": "facade_harbor_sandstone_ashlar", "semanticMaterial": "ashlar", "yRangeM": [0.25, 4.75], "forbidBaseLayerOverwrite": true},
				{"zone": "upper_jetty_timber_plaster", "coordMode": "wall_uv", "facadeKitId": "facade_half_timber_lime_plaster", "semanticMaterial": "plaster", "yRangeM": [4.75, 8.25], "forbidBaseLayerOverwrite": true},
			],
			"fixtureSockets": [
				{"id": "fix_shophouse_arcade_lantern_center", "kind": "lantern", "at": [0.0, 3.875, 3.5], "normal": [0.0, -1.0, 0.0], "clearanceM": 3.25},
			],
		},
		{
			"assetId": "mc12_corner_inn_and_guildhouse",
			"frontageWidthM": 16.0,
			"depthM": 16.0,
			"storeyHeightsM": [4.5, 3.5, 3.0],
			"streetNormal": [0.0, 0.0, 1.0],
			"awningClearanceM": 3.125,
			"joinEdges": [
				{"side": "front", "kind": "street_primary", "planeCoordM": 8.0, "normal": [0.0, 0.0, 1.0], "spanM": 16.0, "flushFace": false, "cornerType": "corner_chamfer_turret"},
				{"side": "left", "kind": "street_secondary", "planeCoordM": -8.0, "normal": [-1.0, 0.0, 0.0], "spanM": 16.0, "flushFace": false, "cornerType": "corner_chamfer_turret"},
				{"side": "right", "kind": "party_wall", "planeCoordM": 8.0, "normal": [1.0, 0.0, 0.0], "spanM": 16.0, "flushFace": true, "cornerType": "square_quoin"},
			],
			"entranceSockets": [
				{"socketId": "sock_inn_south_portal", "role": "primary_inn_portal", "at": [3.5, 0.5, 5.5], "normal": [0.0, 0.0, 1.0], "clearWidthM": 2.25, "clearHeightM": 3.25, "thresholdY": 0.5},
				{"socketId": "sock_inn_corner_vestibule", "role": "corner_chamfer_entrance", "at": [-6.25, 0.5, 6.25], "normal": [-0.7071, 0.0, 0.7071], "clearWidthM": 2.0, "clearHeightM": 3.0, "thresholdY": 0.5},
			],
			"foundationFootprint": [{"id": "plinth_corner_inn_full", "minX": -8.0, "maxX": 8.0, "minZ": -8.0, "maxZ": 8.0, "baseY": 0.0, "topY": 0.5, "profile": "corner_street_plinth"}],
			"wallSurfaceBindings": [
				{"zone": "ground_arcade_ashlar", "coordMode": "wall_uv", "facadeKitId": "facade_dressed_limestone_ashlar", "semanticMaterial": "ashlar", "yRangeM": [0.5, 5.0], "forbidBaseLayerOverwrite": true},
				{"zone": "upper_guild_half_timber", "coordMode": "wall_uv", "facadeKitId": "facade_half_timber_lime_plaster", "semanticMaterial": "plaster", "yRangeM": [5.0, 11.5], "forbidBaseLayerOverwrite": true},
			],
			"fixtureSockets": [
				{"id": "fix_south_portal_lantern", "kind": "lantern", "at": [3.5, 4.0, 6.25], "normal": [0.0, 0.0, 1.0], "clearanceM": 3.25},
			],
		},
		{
			"assetId": "mc07_terraced_waterwheel_millhouse",
			"frontageWidthM": 16.0,
			"depthM": 16.0,
			"storeyHeightsM": [4.5, 3.5],
			"streetNormal": [0.0, 0.0, 1.0],
			"awningClearanceM": 2.875,
			"entranceSockets": [
				{"socketId": "sock_mill_south_entry", "role": "primary_mill_courtyard_door", "at": [1.25, 1.0, 5.75], "normal": [0.0, 0.0, 1.0], "clearWidthM": 1.625, "clearHeightM": 2.5625, "thresholdY": 1.0},
			],
			"fixtureSockets": [
				{"id": "fix_mill_entry_lantern", "kind": "lantern", "at": [2.875, 2.875, 6.25], "normal": [0.0, 0.0, 1.0], "clearanceM": 1.875},
			],
		},
		{
			"assetId": "mc08_customs_colonnade_hall",
			"frontageWidthM": 24.0,
			"depthM": 16.0,
			"storeyHeightsM": [4.5, 4.0],
			"streetNormal": [0.0, 0.0, 1.0],
			"awningClearanceM": 3.25,
			"entranceSockets": [
				{"socketId": "sock_customs_civic_portal", "role": "primary_civic_portal", "at": [0.0, 0.5, 2.5], "normal": [0.0, 0.0, 1.0], "clearWidthM": 4.0, "clearHeightM": 4.0, "thresholdY": 0.5},
			],
			"fixtureSockets": [
				{"id": "fix_customs_fascia_sign", "kind": "sign_bracket", "at": [0.0, 4.875, 4.5], "normal": [0.0, 0.0, 1.0], "clearanceM": 4.125},
			],
		},
	]


func get_site_revision_v7() -> Dictionary:
	var out: Dictionary = _v7_site_revision_dict.duplicate(true)
	out["site_revision"] = _v7_site_revision_id
	out["revisions"] = _v7_unified_revisions.duplicate(true)
	out["aligned"] = bool(verify_v7_subsystem_revisions_aligned().get("ok", false))
	return out


func query_bearing_v7(probes: Array) -> Dictionary:
	var w: Variant = _world()
	if w == null or w._world_gen_node == null or not is_instance_valid(w._world_gen_node) or not w._world_gen_node.has_method("query_bearing_v7"):
		return {"ok": false, "error": "world_gen_v7_unavailable", "results": []}
	var res_v: Variant = w._world_gen_node.call("query_bearing_v7", probes)
	if res_v is Dictionary:
		return (res_v as Dictionary).duplicate(true)
	return {"ok": false, "error": "unexpected_query_bearing_reply", "results": []}


func validate_and_prepare_visual_site_v7(site_packet: Dictionary, settings: Dictionary = {}) -> Dictionary:
	if _city_composition_runtime == null or not is_instance_valid(_city_composition_runtime):
		return {"ok": false, "error": "composition_runtime_unavailable"}
	var eff_settings: Dictionary = settings.duplicate(false)
	if not eff_settings.has("composition_path"):
		eff_settings["composition_path"] = V06_COMPOSITION_PLAN_PATH
	return _city_composition_runtime.prepare_visual_site(site_packet, eff_settings)


func build_engineered_city_v7(site_packet: Dictionary = {}) -> Dictionary:
	var w: Variant = _world()
	var pkt: Dictionary = site_packet
	if pkt.is_empty() and _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		pkt = _city_composition_runtime.get_composition_packet().duplicate(false)
		pkt["site_revision"] = _v7_site_revision_id
		if w != null and w._world_gen_node != null and is_instance_valid(w._world_gen_node):
			pkt["surface"] = w._world_gen_node
	return SeedMountainCity.build_engineered_city(pkt, _hydrator)


func refresh_v07_bearing_audit() -> Dictionary:
	var city_patch: Node3D = _city_composition_runtime.get_city_patch() if (_city_composition_runtime != null and is_instance_valid(_city_composition_runtime)) else null
	if city_patch == null or not is_instance_valid(city_patch):
		_v7_bearing_audit = {"ok": false, "non_rejection_ok": false, "error": "city_patch_not_mounted"}
		return _v7_bearing_audit
	var live_audit: Dictionary = SeedMountainCity.audit_city_bearings(city_patch, null)
	var non_rej_failures: Array[Dictionary] = []
	var cit_failures: Array[Dictionary] = []
	for f_v: Variant in (live_audit.get("failures", []) as Array):
		if f_v is Dictionary:
			var fd: Dictionary = f_v as Dictionary
			var cat: String = str(fd.get("category", ""))
			if cat.begins_with("citadel"):
				cit_failures.append(fd)
			if cat != "plinth_rejected":
				non_rej_failures.append(fd)
	live_audit["non_rejection_failure_count"] = non_rej_failures.size()
	live_audit["citadel_failure_count"] = cit_failures.size()
	live_audit["non_rejection_ok"] = (
		non_rej_failures.is_empty()
		and cit_failures.is_empty()
		and int(live_audit.get("box_plinth_count", 0)) == 0
		and int(live_audit.get("unverified_macro_only_count", 0)) == 0
		and int(live_audit.get("missing_arcade_plinth_count", 0)) == 0
	)
	var rust_bg: Dictionary = _v7_site_solution.get("bearing_graph_report", {}) as Dictionary if (_v7_site_solution.get("bearing_graph_report", null) is Dictionary) else {}
	live_audit["rust_bearing_graph_report"] = rust_bg.duplicate(true)
	live_audit["site_revision"] = _v7_site_revision_id
	_v7_bearing_audit = live_audit
	return _v7_bearing_audit


# ------------------------------------------------------------------------------
# Surface Detail, Capital PropDresser, Regional Stream & Wilderness Chunks
# ------------------------------------------------------------------------------

func drop_surface_detail() -> void:
	if is_instance_valid(_surface_patches):
		_surface_patches.free()
	_surface_patches = null


func bind_surface_detail() -> void:
	drop_surface_detail()
	var w: Variant = _world()
	if w == null or not w._v5_relief_active or not is_instance_valid(w._world_gen_node) or not is_instance_valid(_terrain_streamer):
		return
	_surface_patches = PatchStream.new()
	_surface_patches.name = "SeedSurfacePatchStreamer"
	(w.world_stream_root if is_instance_valid(w.world_stream_root) else w).add_child(_surface_patches)
	if not _surface_patches.configure(w._world_gen_node, _terrain_streamer):
		drop_surface_detail()
		return
	if is_instance_valid(_micro_landscape):
		var focus := get_district_pos("hydro_mill", Vector3(-324, 34, -468))
		_micro_landscape.install_local_details_v6(w._v5_plan_dict, w._world_gen_node, _surface_patches, _hydrator, w._world_seed, focus)


func cleanup_prop_dresser_and_wilderness() -> void:
	drop_surface_detail()
	if is_instance_valid(_wilderness_regions):
		if _wilderness_regions.get_parent() != null:
			_wilderness_regions.get_parent().remove_child(_wilderness_regions)
		_wilderness_regions.free()
	_wilderness_regions = null
	_wilderness_regions_configured = false
	_lair_floor_sampler_wired = false
	_active_capital_id = PILOT_CAPITAL_SITE_ID
	_hydrated_capitals = {PILOT_CAPITAL_SITE_ID: true}
	_deferred_capitals = DISTANT_CAPITAL_SITE_IDS.duplicate()
	_wilderness_atlas = {}
	_wilderness_atlas_road_cells.clear()
	_wilderness_capital_masks.clear()
	if _world_stream != null and is_instance_valid(_world_stream):
		if _world_stream.has_method("bind_regional_stream"):
			_world_stream.call("bind_regional_stream", null)
		if _world_stream.has_method("get_city_dresser"):
			var cd_v: Variant = _world_stream.call("get_city_dresser")
			if cd_v is SeedCityDresser and is_instance_valid(cd_v):
				(cd_v as SeedCityDresser).detach_prop_dresser()

	if _room_stream != null and is_instance_valid(_room_stream):
		_room_stream.detach_prop_dresser()
		if _room_stream.get_parent() != null:
			_room_stream.get_parent().remove_child(_room_stream)
		_room_stream.free()
	_room_stream = null

	if _prop_dresser != null and is_instance_valid(_prop_dresser):
		_prop_dresser.cleanup()
		if _prop_dresser.get_parent() != null:
			_prop_dresser.get_parent().remove_child(_prop_dresser)
		_prop_dresser.free()
	_prop_dresser = null
	_prop_dresser_v7_active = false
	_prop_dresser_capital_summary.clear()
	_prop_viewer_accum_s = 0.0
	_wilderness_retry_s = 0.0
	_pending_accent_key.clear()
	_pending_accents.clear()
	_prop_viewer_last_pos = Vector3(1e9, 1e9, 1e9)

	if _surface_loot_chests_root != null and is_instance_valid(_surface_loot_chests_root):
		if _surface_loot_chests_root.get_parent() != null:
			_surface_loot_chests_root.get_parent().remove_child(_surface_loot_chests_root)
		_surface_loot_chests_root.free()
	_surface_loot_chests_root = null
	_surface_loot_chest_records.clear()

	if _wilderness_chunk_root != null and is_instance_valid(_wilderness_chunk_root):
		if _wilderness_chunk_root.get_parent() != null:
			_wilderness_chunk_root.get_parent().remove_child(_wilderness_chunk_root)
		_wilderness_chunk_root.free()
	_wilderness_chunk_root = null
	_wilderness_dressed_chunks.clear()
	_hydrated_expansion_chunks.clear()
	_wilderness_last_center_chunk = Vector2i(2147483647, 2147483647)
	_wilderness_chunks_hydrated_total = 0
	_wilderness_chunks_dehydrated_total = 0
	_wilderness_registry_picks_total = 0
	_wilderness_bearing_adapter = null
	_last_diorama_clearing_sig = ""


func init_v07_prop_dresser_and_wilderness() -> void:
	var w: Variant = _world()
	if w == null:
		return
	cleanup_prop_dresser_and_wilderness()
	_studio_sites.bind(_world_stream, get_district_pos("wilds_camp", Vector3.INF))
	bind_surface_detail()
	if w._v5_relief_active and is_instance_valid(w._world_gen_node) and w._world_gen_node.has_method("get_world_atlas"):
		_wilderness_atlas = w._world_gen_node.call("get_world_atlas")
		_index_wilderness_atlas_roads(_wilderness_atlas)
		if not _wilderness_atlas.get("sites", []).is_empty():
			# Active-Capital-First: retain lightweight world atlas + masks for map UI,
			# and defer WildernessRegionalStream (4 distant capital masterplans, 9 town
			# settlements, continental road exclusions, ecotone) until the player approaches
			# wilderness / a distant capital or requests ensure_capital_region_hydrated().
			_wilderness_capital_masks = collect_non_wilds_capital_masks()
			_wilderness_regions_configured = false
	if not ClassDB.class_exists(&"SeedPropPlacementNode"):
		return
	var host: Node3D = w.world_stream_root if w.world_stream_root != null else w

	_room_stream = RoomStream.new()
	_room_stream.name = "SeedRoomStreamV7"
	host.add_child(_room_stream)

	_prop_dresser = SeedPropDresser.new()
	_prop_dresser.name = "SeedPropDresserLiveV7"
	host.add_child(_prop_dresser)

	var cap_bearing := LiveWorldBearingProvider.new()
	cap_bearing.world_gen_node = w._world_gen_node
	cap_bearing.world_stream = _world_stream
	cap_bearing.terrain_streamer = _terrain_streamer
	cap_bearing.capital_mode = true

	var wild_bearing := LiveWorldBearingProvider.new()
	wild_bearing.world_gen_node = w._world_gen_node
	wild_bearing.world_stream = _world_stream
	wild_bearing.terrain_streamer = _terrain_streamer
	wild_bearing.capital_mode = false
	_wilderness_bearing_adapter = wild_bearing

	var hyd_typed: SeedAssetHydrator = _hydrator as SeedAssetHydrator if (_hydrator is SeedAssetHydrator) else null
	var cfg_res: Dictionary = _prop_dresser.configure(hyd_typed, cap_bearing, _quality_tier)
	if not bool(cfg_res.get("ok", false)):
		cleanup_prop_dresser_and_wilderness()
		return

	_room_stream.attach_prop_dresser(_prop_dresser)
	_prop_dresser_v7_active = true

	var plan: Dictionary = {}
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("load_site_plan"):
		var raw_p: Variant = _world_stream.call("load_site_plan")
		if raw_p is Dictionary:
			plan = raw_p as Dictionary

	var city_dresser: SeedCityDresser = null
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_city_dresser"):
		var cd_v: Variant = _world_stream.call("get_city_dresser")
		if cd_v is SeedCityDresser and is_instance_valid(cd_v):
			city_dresser = cd_v as SeedCityDresser

	if city_dresser != null:
		city_dresser.attach_prop_dresser(_prop_dresser, true)
		city_dresser.set_prop_placement_v7_bearing_provider(cap_bearing)
		_prop_dresser_capital_summary = city_dresser.dress_capital_districts_v7(
			w._world_seed,
			maxi(1, _v7_site_revision_id),
			plan,
			w._v5_city_solution,
			cap_bearing,
			hyd_typed
		)

	_wilderness_chunk_root = Node3D.new()
	_wilderness_chunk_root.name = "WildernessDynamicChunksV7"
	host.add_child(_wilderness_chunk_root)

	spawn_capital_surface_loot_chests(host)

	var spawn_p: Vector3 = get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	if city_dresser != null:
		city_dresser.update_prop_dresser_v7_viewer(spawn_p, w.player.camera if w.player != null else null)
	else:
		_prop_dresser.update_viewer_distance(spawn_p, w.player.camera if w.player != null else null)
	_prop_viewer_last_pos = spawn_p


func spawn_capital_surface_loot_chests(host: Node3D) -> void:
	var w: Variant = _world()
	if w == null or _hydrator == null or not _hydrator.has_method("hydrate_asset"):
		return
	_surface_loot_chests_root = Node3D.new()
	_surface_loot_chests_root.name = "CapitalSurfaceLootChests"
	host.add_child(_surface_loot_chests_root)

	var chest_spots: Array[Dictionary] = [
		{"id": "cap_chest_hydro_mill_01", "label": "水磨坊河畔补给箱", "pos": Vector3(-308.5, 34.0, -474.0), "yaw": -0.65},
		{"id": "cap_chest_harbor_quay_01", "label": "灰港码头封铅货箱", "pos": Vector3(-242.0, 2.0, -162.0), "yaw": 0.45},
		{"id": "cap_chest_market_plaza_01", "label": "下城市集商队宝箱", "pos": Vector3(-44.0, 12.0, -424.0), "yaw": 1.20},
		{"id": "cap_chest_guild_terrace_01", "label": "工匠台地秘银扣宝箱", "pos": Vector3(-86.0, 42.0, -646.0), "yaw": -1.10},
		{"id": "cap_chest_citadel_crown_01", "label": "高城观景台守卫宝箱", "pos": Vector3(282.0, 136.0, -1112.0), "yaw": 2.35},
	]
	for spot: Dictionary in chest_spots:
		var raw_p: Vector3 = spot["pos"] as Vector3
		var ground_y: float = raw_p.y
		if w._v5_relief_active:
			var sup: Dictionary = w.call("sample_relief_support_v5", raw_p.x, raw_p.y + 4.0, raw_p.z, 12.0, 1.5) as Dictionary
			if bool(sup.get("found", false)):
				var sy: float = float(sup.get("y_m", raw_p.y))
				if is_finite(sy) and absf(sy - raw_p.y) <= 6.0:
					ground_y = sy
		elif _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_ground_height_at"):
			var gy_v: Variant = _world_stream.call("get_ground_height_at", Vector2(raw_p.x, raw_p.z))
			if gy_v is float or gy_v is int:
				var gy: float = float(gy_v)
				if is_finite(gy) and absf(gy - raw_p.y) <= 8.0:
					ground_y = gy
		var world_p := Vector3(raw_p.x, ground_y + 0.01, raw_p.z)
		var xform := Transform3D(Basis(Vector3.UP, float(spot["yaw"])), world_p)
		var cid: String = str(spot["id"])
		var clabel: String = str(spot["label"])
		var hres: Dictionary = _hydrator.call("hydrate_asset", SURFACE_LOOT_CHEST_ENTRY_ID, _surface_loot_chests_root, xform, {
			"node_name": cid,
			"collision": true,
			"forbid_temp_fallback": true,
			"allow_registry_fallback": false,
			"interactable_id": cid,
			"interactable_kind": "chest",
			"interactable_label": clabel,
			"interactable_hint": "按 E 开启宝箱",
		}) as Dictionary
		if not bool(hres.get("ok", false)):
			continue
		var cnode: Node3D = hres.get("node", null) as Node3D
		if cnode == null or not is_instance_valid(cnode):
			continue
		cnode.set_meta("surface_loot_chest", true)
		set_shadow_and_vis_recursive(cnode, GeometryInstance3D.SHADOW_CASTING_SETTING_OFF, 120.0, 14.0)
		_surface_loot_chest_records.append({
			"id": cid,
			"label": clabel,
			"pos": world_p,
			"node": cnode,
		})
		w._interactive_chests[cid] = {
			"id": cid,
			"label": clabel,
			"node": cnode,
			"opened": false,
			"open_progress": 0.0,
		}


func step_prop_dresser_and_wilderness(delta: float) -> void:
	var w: Variant = _world()
	if w == null:
		return
	if not _prop_dresser_v7_active or _prop_dresser == null or not is_instance_valid(_prop_dresser):
		if is_instance_valid(_wilderness_regions) and w.player != null:
			_wilderness_regions.update_viewer(w.player.global_position, _quality_tier, int(w._terrain_edit_revision))
		return
	var p_pos: Vector3 = w.player.global_position if w.player != null else get_district_pos("hydro_mill", Vector3(-324.0, 34.0, -468.0))
	_prop_viewer_accum_s += maxf(delta, 0.0)
	var moved_far: bool = p_pos.distance_squared_to(_prop_viewer_last_pos) >= (PROP_VIEWER_MOVE_M * PROP_VIEWER_MOVE_M)
	if _prop_viewer_accum_s < PROP_VIEWER_THROTTLE_S and not moved_far:
		if _wilderness_retry_s > 0.0:
			_wilderness_retry_s -= maxf(delta, 0.0)
			if _wilderness_retry_s <= 0.0:
				update_wilderness_chunk_dressing(p_pos, 1)
		return
	_prop_viewer_accum_s = 0.0
	_prop_viewer_last_pos = p_pos

	var cam: Camera3D = w.player.camera if w.player != null else null
	var updated_via_city: bool = false
	if _world_stream != null and is_instance_valid(_world_stream) and _world_stream.has_method("get_city_dresser"):
		var cd_v: Variant = _world_stream.call("get_city_dresser")
		if cd_v is SeedCityDresser and is_instance_valid(cd_v) and (cd_v as SeedCityDresser).is_prop_placement_v7_active():
			(cd_v as SeedCityDresser).update_prop_dresser_v7_viewer(p_pos, cam)
			updated_via_city = true
	if not updated_via_city:
		_prop_dresser.update_viewer_distance(p_pos, cam)

	apply_micro_landscape_shadow_and_vis_budget(p_pos)
	apply_wilderness_extras_quality_tier(_quality_tier, p_pos)
	update_wilderness_chunk_dressing(p_pos, 1)
	if is_instance_valid(_terrain_streamer) and is_instance_valid(_micro_landscape):
		var dio_clearings: Array = build_wilderness_diorama_clearings()
		var dio_sig: String = _diorama_clearing_signature(dio_clearings)
		if dio_sig != _last_diorama_clearing_sig:
			_last_diorama_clearing_sig = dio_sig
			_terrain_streamer.call("set_vegetation_exclusions", "diorama_clearings", dio_clearings)
	update_nearby_capital_interiors(p_pos)


func is_outside_capital_for_wilderness(world_xz: Vector2) -> bool:
	var w: Variant = _world()
	if world_xz.x >= -900.0 and world_xz.x <= 900.0 and world_xz.y >= -320.0 and world_xz.y <= 120.0:
		return false
	var b_v: Variant = w._v5_plan_dict.get("boundsXZ", null) if w != null else null
	if b_v is Array and (b_v as Array).size() >= 4:
		var ba: Array = b_v as Array
		var x0: float = minf(float(ba[0]), float(ba[2])) - WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var x1: float = maxf(float(ba[0]), float(ba[2])) + WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var z0: float = minf(float(ba[1]), float(ba[3])) - WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var z1: float = maxf(float(ba[1]), float(ba[3])) + WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		if world_xz.x >= x0 and world_xz.x <= x1 and world_xz.y >= z0 and world_xz.y <= z1:
			return false
	var non_wilds_masks: Array = _wilderness_capital_masks if is_instance_valid(_wilderness_regions) else collect_non_wilds_capital_masks()
	for m_raw: Variant in non_wilds_masks:
		if not (m_raw is Dictionary):
			continue
		var md: Dictionary = m_raw as Dictionary
		var mx0: float = float(md.get("min_x", md.get("x_min", 0.0))) - WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var mx1: float = float(md.get("max_x", md.get("x_max", 0.0))) + WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var mz0: float = float(md.get("min_z", md.get("z_min", 0.0))) - WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		var mz1: float = float(md.get("max_z", md.get("z_max", 0.0))) + WILDERNESS_CAPITAL_EXCLUSION_MARGIN_M
		if world_xz.x >= mx0 and world_xz.x <= mx1 and world_xz.y >= mz0 and world_xz.y <= mz1:
			return false
	if world_xz.distance_to(WILDERNESS_CAPITAL_CENTER_XZ) < WILDERNESS_CAPITAL_INNER_RADIUS_M:
		return false
	return true


func _wilderness_chunk_hash(cx: int, cz: int, salt: int) -> int:
	var w: Variant = _world()
	var wseed: int = int(w._world_seed) if w != null else 20261221
	var h: int = (wseed * 1103515245) ^ (cx * 73856093) ^ (cz * 19349663) ^ (salt * 83492791)
	h = (h ^ (h >> 16)) * 2246822519
	h = h ^ (h >> 13)
	return absi(h)


func build_wilderness_capital_mask_arrays() -> Array:
	var out: Array = []
	for m_raw: Variant in collect_v5_wilderness_capital_masks():
		if not (m_raw is Dictionary):
			continue
		var md: Dictionary = m_raw as Dictionary
		var x0: float = float(md.get("min_x", md.get("x_min", 0.0)))
		var x1: float = float(md.get("max_x", md.get("x_max", 0.0)))
		var z0: float = float(md.get("min_z", md.get("z_min", 0.0)))
		var z1: float = float(md.get("max_z", md.get("z_max", 0.0)))
		out.append([minf(x0, x1), maxf(x0, x1), minf(z0, z1), maxf(z0, z1)])
	return out


func build_wilderness_diorama_clearings() -> Array:
	var out: Array = []
	if _micro_landscape != null and is_instance_valid(_micro_landscape) and _micro_landscape.has_method("get_diorama_clearing_volumes"):
		var raw_c: Variant = _micro_landscape.call("get_diorama_clearing_volumes")
		if raw_c is Array:
			for c_raw: Variant in (raw_c as Array):
				if not (c_raw is Dictionary):
					continue
				var cd: Dictionary = c_raw as Dictionary
				var c_xz: Vector2 = cd.get("center_xz", Vector2.ZERO) as Vector2
				var r: float = float(cd.get("radius_m", 10.0))
				out.append({
					"id": "diorama_%s" % str(cd.get("id", str(out.size()))),
					"kind": "diorama",
					"min_x": c_xz.x - r,
					"max_x": c_xz.x + r,
					"min_z": c_xz.y - r,
					"max_z": c_xz.y + r,
					"min_y": float(cd.get("min_y", -100.0)),
					"max_y": float(cd.get("max_y", 250.0)),
				})
	return out


func _diorama_clearing_signature(clearings: Array) -> String:
	if clearings.is_empty():
		return "0"
	var parts: PackedStringArray = PackedStringArray()
	for c_raw: Variant in clearings:
		if not (c_raw is Dictionary):
			continue
		var cd: Dictionary = c_raw as Dictionary
		parts.append("%s:%.1f:%.1f:%.1f:%.1f:%.1f:%.1f" % [
			str(cd.get("id", "")),
			float(cd.get("min_x", 0.0)),
			float(cd.get("max_x", 0.0)),
			float(cd.get("min_z", 0.0)),
			float(cd.get("max_z", 0.0)),
			float(cd.get("min_y", -100.0)),
			float(cd.get("max_y", 250.0)),
		])
	parts.sort()
	return "%d|%s" % [clearings.size(), "|".join(parts)]


func wilderness_atlas() -> Dictionary:
	return _wilderness_atlas.duplicate(true)


func wilderness_stream_status() -> Dictionary:
	if is_instance_valid(_wilderness_regions):
		return _wilderness_regions.status()
	return {
		"deferred": true,
		"pending": 0,
		"site_ids": [],
		"active_buildings": 0,
		"missing": [],
		"rejected": 0,
	}


## W2-07 / WP-BLD-2 / WP-MOD-3 regional richness & infrastructure telemetry snapshot.
func get_regional_world_richness_status() -> Dictionary:
	var st: Dictionary = wilderness_stream_status()
	return {
		"active": is_instance_valid(_wilderness_regions),
		"verge_props": int(st.get("verge_props", 0)),
		"interstitial_vignettes": int(st.get("interstitial_vignettes", 0)),
		"vignette_props": int(st.get("vignette_props", 0)),
		"vignette_archetypes": (st.get("vignette_archetypes", {}) as Dictionary).duplicate(true),
		"adaptive_plinths": int(st.get("adaptive_plinths", 0)),
		"ground_fusion_buildings": int(st.get("ground_fusion_buildings", 0)),
		"seam_decal_buildings": int(st.get("seam_decal_buildings", 0)),
		"bridge_spans": int(st.get("bridge_spans", 0)),
		"bridge_piers": int(st.get("bridge_piers", 0)),
		"road_sections": int(st.get("road_sections", 0)),
		"missing_count": (st.get("missing", []) as Array).size(),
	}


func _point_clears_atlas_roads(point_xz: Vector2, item_radius_m: float) -> bool:
	if _wilderness_atlas_road_cells.is_empty():
		return true
	var cx: int = int(floor(point_xz.x / WILDERNESS_CHUNK_SIZE_M))
	var cz: int = int(floor(point_xz.y / WILDERNESS_CHUNK_SIZE_M))
	for dz: int in range(-1, 2):
		for dx: int in range(-1, 2):
			for seg_v: Variant in (_wilderness_atlas_road_cells.get(Vector2i(cx + dx, cz + dz), []) as Array):
				if not (seg_v is Dictionary):
					continue
				var seg: Dictionary = seg_v as Dictionary
				if not StreetReliefBuilder.is_point_clear_of_postroad_carriageway(
					point_xz,
					seg["a"] as Vector2,
					seg["b"] as Vector2,
					float(seg.get("width_m", 8.0)),
					item_radius_m,
					ROAD_CORRIDOR_BUFFER_M
				):
					return false
	return true


func _wilderness_climate(wx: float, wz: float) -> Dictionary:
	var w: Variant = _world()
	return w._world_gen_node.call("sample_world_atlas", w._world_seed, wx, wz) if (w != null and is_instance_valid(w._world_gen_node)) else {}


func _wilderness_ground_streamed(wx: float, wz: float) -> Dictionary:
	var w: Variant = _world()
	if not is_instance_valid(_terrain_streamer):
		return {"ok": false}
	var sample: Dictionary = _terrain_streamer.call(
		"sample_wilderness_biome_and_ground", Vector3(wx, 0.0, wz), true)
	if w != null and w._v5_relief_active and not sample.get("relief_grounded", false):
		sample.ok = false
	return sample


func _wilderness_ground(wx: float, wz: float) -> Dictionary:
	var w: Variant = _world()
	var sample := sample_wilderness_point(wx, wz)
	if w != null and w._v5_relief_active and not sample.get("relief_grounded", false):
		sample.ok = false
	return sample


func sample_wilderness_point(wx: float, wz: float, streamed: bool = false) -> Dictionary:
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		if _terrain_streamer.has_method("sample_wilderness_biome_and_ground"):
			# Single-column Rust support queries resolve in ~24 us without building a full ColumnTile,
			# so resolve synchronously directly (avoiding spurious pending frames & wasted worker jobs).
			var _use_streamed: bool = false if streamed else false
			return _terrain_streamer.call("sample_wilderness_biome_and_ground", Vector3(wx, 0.0, wz), _use_streamed) as Dictionary
		if _terrain_streamer.has_method("sample_biome_and_height"):
			return _terrain_streamer.call("sample_biome_and_height", Vector3(wx, 0.0, wz)) as Dictionary
	return {
		"ok": true,
		"biome_id": "wildflower_meadow",
		"height_m": 18.0,
		"slope_deg": 4.0,
		"near_water": false,
		"in_capital_bounds": false,
	}


func _index_wilderness_atlas_roads(atlas: Dictionary) -> void:
	_wilderness_atlas_road_cells.clear()
	for r_raw: Variant in (atlas.get("roads", []) as Array):
		if not (r_raw is Dictionary):
			continue
		var r: Dictionary = r_raw as Dictionary
		var rid: String = str(r.get("id", "atlas_road"))
		var width_m: float = maxf(float(r.get("width_m", 6.0)), 4.0)
		var pts: Array = r.get("points", []) as Array
		for i: int in range(1, pts.size()):
			var pa_raw: Variant = pts[i - 1]
			var pb_raw: Variant = pts[i]
			if not (pa_raw is Array and pb_raw is Array and (pa_raw as Array).size() >= 2 and (pb_raw as Array).size() >= 2):
				continue
			var a := Vector2(float((pa_raw as Array)[0]), float((pa_raw as Array)[1]))
			var b := Vector2(float((pb_raw as Array)[0]), float((pb_raw as Array)[1]))
			if a.distance_squared_to(b) < 4.0:
				continue
			var min_cx: int = int(floor((minf(a.x, b.x) - width_m) / WILDERNESS_CHUNK_SIZE_M))
			var max_cx: int = int(floor((maxf(a.x, b.x) + width_m) / WILDERNESS_CHUNK_SIZE_M))
			var min_cz: int = int(floor((minf(a.y, b.y) - width_m) / WILDERNESS_CHUNK_SIZE_M))
			var max_cz: int = int(floor((maxf(a.y, b.y) + width_m) / WILDERNESS_CHUNK_SIZE_M))
			var seg_rec: Dictionary = {"a": a, "b": b, "road_id": rid, "width_m": width_m}
			for cz_i: int in range(min_cz, max_cz + 1):
				for cx_i: int in range(min_cx, max_cx + 1):
					var cell := Vector2i(cx_i, cz_i)
					if not _wilderness_atlas_road_cells.has(cell):
						_wilderness_atlas_road_cells[cell] = []
					(_wilderness_atlas_road_cells[cell] as Array).append(seg_rec)


func _collect_real_chunk_road_trails(
	cx: int,
	cz: int,
	center_x: float,
	center_z: float,
	samp: Dictionary,
	wseed: int,
	streamed: bool
) -> Dictionary:
	var trails: Array = []
	var forks: Array = []
	var cell := Vector2i(cx, cz)
	var min_x: float = float(cx) * WILDERNESS_CHUNK_SIZE_M
	var max_x: float = min_x + WILDERNESS_CHUNK_SIZE_M
	var min_z: float = float(cz) * WILDERNESS_CHUNK_SIZE_M
	var max_z: float = min_z + WILDERNESS_CHUNK_SIZE_M
	var road_segs: Array = _wilderness_atlas_road_cells.get(cell, []) as Array

	for seg_v: Variant in road_segs:
		var seg: Dictionary = seg_v as Dictionary
		var a: Vector2 = seg["a"] as Vector2
		var b: Vector2 = seg["b"] as Vector2
		# Clip real atlas road segment against chunk bounds [min_x..max_x, min_z..max_z]
		var clipped: Array = _clip_segment_to_rect(a, b, min_x, max_x, min_z, max_z)
		if clipped.size() != 2:
			continue
		var ca: Vector2 = clipped[0] as Vector2
		var cb: Vector2 = clipped[1] as Vector2
		if ca.distance_squared_to(cb) < 16.0:
			continue
		var sa: Dictionary = sample_wilderness_point(ca.x, ca.y, streamed)
		var sb: Dictionary = sample_wilderness_point(cb.x, cb.y, streamed)
		if WildernessComposition.dry_site(sa, 20.0, 0.20) and WildernessComposition.dry_site(sb, 20.0, 0.20):
			trails.append([[ca.x, float(sa.height_m), ca.y], [cb.x, float(sb.height_m), cb.y]])
			var mid: Vector2 = (ca + cb) * 0.5
			var smid: Dictionary = sample_wilderness_point(mid.x, mid.y, streamed)
			if WildernessComposition.dry_site(smid, 16.0, 0.20):
				forks.append([mid.x, float(smid.height_m), mid.y])

	# Genuine camp cells without a passing road still register a dry camp anchor point
	# in `forks` without fabricating any synthetic 44m fake trail stub!
	if forks.is_empty() and WildernessComposition.is_camp_cell(cell, wseed) and WildernessComposition.dry_site(samp, 15.0, 0.35):
		forks.append([center_x, float(samp.get("height_m", 18.0)), center_z])

	return {"trails": trails, "forks": forks}


static func _clip_segment_to_rect(a: Vector2, b: Vector2, min_x: float, max_x: float, min_z: float, max_z: float) -> Array:
	var dx: float = b.x - a.x
	var dz: float = b.y - a.y
	var t0: float = 0.0
	var t1: float = 1.0
	var p_arr: Array[float] = [-dx, dx, -dz, dz]
	var q_arr: Array[float] = [a.x - min_x, max_x - a.x, a.y - min_z, max_z - a.y]
	for i: int in range(4):
		var p: float = p_arr[i]
		var q: float = q_arr[i]
		if absf(p) < 1e-6:
			if q < 0.0:
				return []
		else:
			var r: float = q / p
			if p < 0.0:
				if r > t1:
					return []
				if r > t0:
					t0 = r
			else:
				if r < t0:
					return []
				if r < t1:
					t1 = r
	if t1 < t0:
		return []
	return [a.lerp(b, t0), a.lerp(b, t1)]


func _select_wilderness_biome_feature(cx: int, cz: int, biome_id: String, has_waystation: bool) -> Dictionary:
	# Sparsify wilderness chests/stamps deterministically instead of spamming identical chests every 64m.
	var h_roll: int = _wilderness_chunk_hash(cx, cz, 131)
	if not has_waystation and (h_roll % 4) != 0:
		return {}
	var pool: Array = WILDERNESS_BIOME_FEATURE_POOLS.get(biome_id, WILDERNESS_BIOME_FEATURE_POOLS["wildflower_meadow"]) as Array
	if pool.is_empty():
		return {}
	var start_idx: int = _wilderness_chunk_hash(cx, cz, 173) % pool.size()
	for offset: int in range(pool.size()):
		var cand: Dictionary = pool[(start_idx + offset) % pool.size()] as Dictionary
		var cid: String = str(cand.get("id", ""))
		if cid.is_empty():
			continue
		if _hydrator != null and _hydrator.has_method("has_baked_asset"):
			if bool(_hydrator.call("has_baked_asset", cid)):
				return cand
		else:
			return cand
	return {
		"id": SURFACE_LOOT_CHEST_ENTRY_ID,
		"kind": "chest",
		"label": "荒野遗落补给箱",
		"hint": "按 E 开启荒野宝箱",
	}


static func _collect_geometry_instances_once(root_n: Node) -> Array[GeometryInstance3D]:
	var out: Array[GeometryInstance3D] = []
	if root_n == null or not is_instance_valid(root_n):
		return out
	var stack: Array[Node] = [root_n]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is GeometryInstance3D:
			out.append(cur as GeometryInstance3D)
		for ch: Node in cur.get_children():
			stack.append(ch)
	return out


func update_wilderness_chunk_dressing(viewer_pos: Vector3, max_new_chunks: int = 1) -> Dictionary:
	var w: Variant = _world()
	var edit_rev: int = int(w._terrain_edit_revision) if w != null else 0
	var viewer_outside: bool = is_outside_capital_for_wilderness(Vector2(viewer_pos.x, viewer_pos.z))
	if viewer_outside and not _wilderness_regions_configured:
		ensure_wilderness_regions_configured()
	if is_instance_valid(_wilderness_regions):
		_wilderness_regions.update_viewer(viewer_pos, _quality_tier, edit_rev)
		if viewer_outside:
			_mark_approached_distant_capitals(viewer_pos)
	if not _prop_dresser_v7_active or _prop_dresser == null or not is_instance_valid(_prop_dresser):
		return {"ok": false, "reason": "prop_dresser_v7_inactive"}
	if _wilderness_chunk_root == null or not is_instance_valid(_wilderness_chunk_root):
		var host: Node3D = w.world_stream_root if (w != null and w.world_stream_root != null) else w
		_wilderness_chunk_root = Node3D.new()
		_wilderness_chunk_root.name = "WildernessDynamicChunksV7"
		host.add_child(_wilderness_chunk_root)

	var pcx: int = int(floor(viewer_pos.x / WILDERNESS_CHUNK_SIZE_M))
	var pcz: int = int(floor(viewer_pos.z / WILDERNESS_CHUNK_SIZE_M))
	_wilderness_last_center_chunk = Vector2i(pcx, pcz)

	var hydrate_r: int = maxi(2, _wilderness_hydrate_radius_chunks)
	var dehydrate_r: int = maxi(hydrate_r + 1, _wilderness_dehydrate_radius_chunks)

	var dehydrated_now: Array[String] = []
	var existing_keys: Array = _wilderness_dressed_chunks.keys()
	for key_v: Variant in existing_keys:
		var ckey: String = str(key_v)
		var rec: Dictionary = _wilderness_dressed_chunks[ckey] as Dictionary
		var cx: int = int(rec.get("cx", 0))
		var cz: int = int(rec.get("cz", 0))
		if maxi(absi(cx - pcx), absi(cz - pcz)) > dehydrate_r:
			dehydrate_wilderness_chunk_key(ckey)
			dehydrated_now.append(ckey)

	var candidates: Array[Vector3i] = []
	for dz: int in range(-hydrate_r, hydrate_r + 1):
		for dx: int in range(-hydrate_r, hydrate_r + 1):
			candidates.append(Vector3i(pcx + dx, pcz + dz, dx * dx + dz * dz))
	candidates.sort_custom(func(a: Vector3i, b: Vector3i) -> bool:
		if a.z != b.z:
			return a.z < b.z
		if a.x != b.x:
			return a.x < b.x
		return a.y < b.y
	)

	var gov: SeedStreamingGovernor = get_streaming_governor()
	var hydrated_now: Array[String] = []
	var cap_masks_arr: Array = []
	var dio_clearings: Array = []
	var masks_built: bool = false
	var budget: int = maxi(1, max_new_chunks)
	if budget == 1:
		var gov_promos: int = int(gov.get_throttle_state().get("max_promotions_per_frame", 1))
		budget = clampi(gov_promos, 1, 2)
	var t0_usec: int = Time.get_ticks_usec()
	_wilderness_retry_s = 0.0

	for cand: Vector3i in candidates:
		if hydrated_now.size() >= budget:
			break
		var cx: int = cand.x
		var cz: int = cand.y
		var ckey: String = "%d,%d" % [cx, cz]
		if _wilderness_dressed_chunks.has(ckey):
			continue
		var pclass: int = (
			SeedStreamingGovernor.PRIORITY_NEAR_PLAYER_INTERACTION if cand.z <= 2
			else (SeedStreamingGovernor.PRIORITY_VISIBLE_FOREGROUND if cand.z <= 5 else SeedStreamingGovernor.PRIORITY_BACKGROUND_PREWARM)
		)
		if max_new_chunks == 1:
			if not gov.is_priority_allowed_under_throttle(pclass):
				gov.record_deferred()
				continue
			if hydrated_now.size() > 0 and not gov.can_spend(pclass, 0.85):
				gov.record_deferred()
				break
		var center_x: float = (float(cx) + 0.5) * WILDERNESS_CHUNK_SIZE_M
		var center_z: float = (float(cz) + 0.5) * WILDERNESS_CHUNK_SIZE_M
		if not is_outside_capital_for_wilderness(Vector2(center_x, center_z)):
			continue
		if not masks_built:
			cap_masks_arr = build_wilderness_capital_mask_arrays()
			dio_clearings = build_wilderness_diorama_clearings()
			masks_built = true
		var h0_usec: int = Time.get_ticks_usec()
		var h_res: Dictionary = _hydrate_single_wilderness_chunk(cx, cz, center_x, center_z, cap_masks_arr, dio_clearings, viewer_pos, max_new_chunks == 1)
		var h_ms: float = float(Time.get_ticks_usec() - h0_usec) / 1000.0
		if h_res.get("pending", false):
			_wilderness_retry_s = 0.065
			break
		if bool(h_res.get("ok", false)):
			hydrated_now.append(ckey)
			gov.record_spend(pclass, h_ms)
			if max_new_chunks == 1 and float(Time.get_ticks_usec() - t0_usec) / 1000.0 >= gov.get_remaining_budget_ms():
				break

	return {
		"ok": true,
		"center_chunk": Vector2i(pcx, pcz),
		"hydrate_radius_chunks": hydrate_r,
		"dehydrate_radius_chunks": dehydrate_r,
		"hydrated_this_call": hydrated_now,
		"dehydrated_this_call": dehydrated_now,
		"active_chunk_count": _wilderness_dressed_chunks.size(),
		"hydrated_total": _wilderness_chunks_hydrated_total,
		"dehydrated_total": _wilderness_chunks_dehydrated_total,
	}


func dehydrate_wilderness_chunk_key(ckey: String) -> void:
	unload_chunk_expansion_assets(ckey)
	if not _wilderness_dressed_chunks.has(ckey):
		return
	var w: Variant = _world()
	var rec: Dictionary = _wilderness_dressed_chunks[ckey] as Dictionary
	var region_id: String = str(rec.get("region_id", ""))
	if not region_id.is_empty() and _prop_dresser != null and is_instance_valid(_prop_dresser):
		_prop_dresser.undress_district(region_id)
	_unload_monster_camps_for_chunk(ckey)
	var extras_root: Variant = rec.get("extras_root", null)
	if extras_root is Node and is_instance_valid(extras_root):
		var en: Node = extras_root as Node
		if en.get_parent() != null:
			en.get_parent().remove_child(en)
		en.free()
	var chest_id: String = str(rec.get("chest_id", ""))
	if not chest_id.is_empty():
		if w != null:
			w._interactive_chests.erase(chest_id)
		for idx: int in range(_surface_loot_chest_records.size() - 1, -1, -1):
			if str((_surface_loot_chest_records[idx] as Dictionary).get("id", "")) == chest_id:
				_surface_loot_chest_records.remove_at(idx)
	_wilderness_dressed_chunks.erase(ckey)
	_wilderness_chunks_dehydrated_total += 1


func _hydrate_single_wilderness_chunk(
	cx: int,
	cz: int,
	center_x: float,
	center_z: float,
	cap_masks_arr: Array,
	dio_clearings: Array,
	viewer_pos: Vector3,
	streamed: bool = false
) -> Dictionary:
	var w: Variant = _world()
	var wseed: int = int(w._world_seed) if w != null else 20261221
	var relief_active: bool = bool(w._v5_relief_active) if w != null else false
	var edit_rev: int = int(w._terrain_edit_revision) if w != null else 0
	var ckey: String = "%d,%d" % [cx, cz]
	var region_id: String = "wilds_%d_%d" % [cx, cz]
	if is_instance_valid(_wilderness_regions):
		var cell := Vector2i(cx, cz)
		if streamed:
			var reserved: Dictionary = _wilderness_regions.reservations_streamed(cell)
			if reserved.pending:
				return {"pending": true, "wait_for": "reservations"}
			dio_clearings = dio_clearings + reserved.records
		else:
			dio_clearings = dio_clearings + _wilderness_regions.reservations(cell)
	if streamed and relief_active:
		var pending := false
		for dx: float in [-16.0, 16.0]:
			for dz: float in [-16.0, 16.0]:
				var probe := _wilderness_ground_streamed(center_x + dx, center_z + dz)
				if probe.get("pending", false):
					pending = true
		if pending:
			return {"pending": true, "wait_for": "support"}
	var samp: Dictionary = sample_wilderness_point(center_x, center_z, streamed)
	var biome_id: String = str(samp.get("biome_id", "wildflower_meadow"))
	var base_y: float = float(samp.get("height_m", 18.0))
	var slope_deg: float = float(samp.get("slope_deg", 4.0))
	var near_water: bool = bool(samp.get("near_water", false))

	var h0: int = _wilderness_chunk_hash(cx, cz, 11)
	var h1: int = _wilderness_chunk_hash(cx, cz, 23)
	var trail_ang: float = float(h0 % 360) * PI / 180.0
	var dir_x: float = cos(trail_ang)
	var dir_z: float = sin(trail_ang)
	var perp_x: float = -dir_z
	var perp_z: float = dir_x

	# Derive trails & waystation forks strictly from real atlas road corridors (zero fake 44m stubs).
	var road_trails: Dictionary = _collect_real_chunk_road_trails(cx, cz, center_x, center_z, samp, wseed, streamed)
	var trails: Array = road_trails["trails"] as Array
	var forks: Array = road_trails["forks"] as Array

	var trunks: Array = []
	for ti: int in range(2):
		var sgn: float = -1.0 if ti == 0 else 1.0
		var tx: float = center_x + dir_x * (12.0 * sgn) + perp_x * (14.0 * (-sgn))
		var tz: float = center_z + dir_z * (12.0 * sgn) + perp_z * (14.0 * (-sgn))
		var tsamp: Dictionary = sample_wilderness_point(tx, tz, streamed)
		if not WildernessComposition.dry_site(tsamp, 18.0, 0.05):
			continue
		trunks.append({
			"id": "%s_trunk_%d" % [region_id, ti],
			"pos": [tx, float(tsamp.get("height_m", base_y)), tz],
			"trunk_radius_m": 0.42,
			"slope_deg": tsamp.slope_deg,
		})

	var wilds_req: Dictionary = {
		"world_seed": wseed,
		"site_revision": maxi(1, _v7_site_revision_id),
		"region_id": region_id,
		"chunk_x": cx,
		"chunk_z": cz,
		"chunk_size_m": WILDERNESS_CHUNK_SIZE_M,
		"biome": biome_id,
		"trail_polylines": trails,
		"trail_forks": forks,
		"mature_tree_trunks": trunks,
		"capital_mask_rects": cap_masks_arr,
		"diorama_clearings": dio_clearings,
		"prefer_baked": true,
	}

	var chunk_seed: int = _wilderness_chunk_hash(cx, cz, 97)
	var picked_entries: Array[Dictionary] = []
	var biome_feature: Dictionary = _select_wilderness_biome_feature(cx, cz, biome_id, not forks.is_empty()) if slope_deg <= 22.0 else {}
	var biome_feature_id: String = str(biome_feature.get("id", ""))
	if _catalog_spawner_registry != null and _hydrator != null and _hydrator.has_method("hydrate_asset"):
		var nature: Array = []
		var story: Array = []
		var accent_slots := 1 if is_instance_valid(_wilderness_regions) and _wilderness_regions.has_baked_ecology() else 2
		var key := [ckey, edit_rev, chunk_seed, biome_id, base_y, slope_deg, near_water, accent_slots, forks.is_empty(), biome_feature_id]
		if streamed and key == _pending_accent_key:
			picked_entries.assign(_pending_accents)
		else:
			if _catalog_spawner_registry.has_method("pick_biome_nature"):
				nature = _catalog_spawner_registry.call("pick_biome_nature", biome_id, base_y, slope_deg, near_water, accent_slots, chunk_seed, true)
			if not forks.is_empty() and _catalog_spawner_registry.has_method("pick_narrative_props"):
				story = _catalog_spawner_registry.call("pick_narrative_props", "wilderness", biome_id, 1, chunk_seed + 7, true)
			picked_entries = WildernessComposition.select_accents(nature, story, not forks.is_empty())
			if streamed:
				_pending_accent_key = key
				_pending_accents.assign(picked_entries)
		if streamed and _hydrator.has_method("prepare_visual_asset"):
			var ready := true
			for entry: Dictionary in picked_entries:
				if not _hydrator.prepare_visual_asset(str(entry.id)):
					ready = false
			if not biome_feature_id.is_empty() and not _hydrator.prepare_visual_asset(biome_feature_id):
				ready = false
			if not ready:
				return {"pending": true, "wait_for": "accent"}

	var bearing_prov: Object = _wilderness_bearing_adapter if _wilderness_bearing_adapter != null else (w._world_gen_node if w != null else null)
	if bearing_prov is LiveWorldBearingProvider:
		bearing_prov.streamed = streamed
	var dres: Dictionary = _prop_dresser.dress_wilderness_chunk(wilds_req, bearing_prov, true, streamed)
	if bearing_prov is LiveWorldBearingProvider:
		bearing_prov.streamed = false
	if not dres.get("ok", false):
		return dres
	_pending_accent_key.clear()
	_pending_accents.clear()
	var static_dc: int = int(dres.get("static_draw_calls", 0))
	var pcount: int = int(dres.get("placement_count", 0))
	var digest: String = str(dres.get("layout_digest_sha256", ""))

	var extras_root: Node3D = Node3D.new()
	extras_root.name = "WildsExtras_%d_%d" % [cx, cz]
	extras_root.set_meta("chunk_key", ckey)
	extras_root.set_meta("biome_id", biome_id)
	_wilderness_chunk_root.add_child(extras_root)

	var registry_mounted: Array[String] = []
	var cached_extra_items: Array[Dictionary] = []
	var feature_offset_r: float = 11.5 + float((h1 % 7))
	var chest_xz := Vector2(center_x - perp_x * feature_offset_r, center_z - perp_z * feature_offset_r)
	if not picked_entries.is_empty():
		var solved: Variant = JSON.parse_string(str(dres.get("result_json", "")))
		var occupied: Array = []
		if solved is Dictionary and solved.get("placements") is Array:
			occupied = solved.placements
		else:
			picked_entries.clear()
		for pi: int in range(picked_entries.size()):
			var pe: Dictionary = picked_entries[pi]
			var peid: String = str(pe.get("id", ""))
			if peid.is_empty():
				continue
			var ang: float = trail_ang + float(pi + 1) * 1.9
			var dist_r: float = 16.0 + float((h1 + pi * 13) % 10)
			var ex: float = center_x + cos(ang) * dist_r
			var ez: float = center_z + sin(ang) * dist_r
			var point := Vector2(ex, ez)
			var bounds: Array = pe.get("boundsM", [])
			if bounds.size() != 3 or not is_outside_capital_for_wilderness(point):
				continue
			var radius := Vector2(bounds[0], bounds[2]).length() * 0.5
			if not is_finite(radius) or radius <= 0.0 or dist_r + radius > WILDERNESS_CHUNK_SIZE_M * 0.5:
				continue
			if point.distance_to(chest_xz) < radius + 1.5 or not _point_clears_atlas_roads(point, radius) or not WildernessComposition.is_clear(point, radius, dio_clearings, occupied):
				continue
			var esamp: Dictionary = sample_wilderness_point(ex, ez, streamed)
			if not WildernessComposition.dry_site(esamp, 14.0 if pe.get("category") == "narrative" else 26.0, 0.05):
				continue
			var ey: float = float(esamp.get("height_m", base_y))
			var exf := Transform3D(Basis(Vector3.UP, ang), Vector3(ex, ey + 0.01, ez))
			var ehres: Dictionary = _hydrator.call("hydrate_asset", peid, extras_root, exf, {
				"node_name": "Reg_%s_%d" % [region_id, pi],
				"collision": true,
				"forbid_temp_fallback": true,
				"allow_registry_fallback": false,
			}) as Dictionary
			if bool(ehres.get("ok", false)):
				var enode: Node3D = ehres.get("node", null) as Node3D
				if enode != null and is_instance_valid(enode):
					enode.set_meta("entry_id", peid)
					enode.set_meta("biome_id", biome_id)
					var d_sq: float = viewer_pos.distance_squared_to(enode.global_position)
					var cm: GeometryInstance3D.ShadowCastingSetting = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if d_sq <= WILDERNESS_SHADOW_CUTOFF_M * WILDERNESS_SHADOW_CUTOFF_M else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
					var geoms: Array[GeometryInstance3D] = _collect_geometry_instances_once(enode)
					for gi: GeometryInstance3D in geoms:
						gi.cast_shadow = cm
						gi.visibility_range_end = 180.0
						gi.visibility_range_end_margin = 16.0
					cached_extra_items.append({
						"node": enode,
						"pos": enode.global_position,
						"geometries": geoms,
						"vis_scale": 1.0,
						"vis_margin": 16.0,
						"last_shadow_mode": cm,
						"last_vis_range": 180.0,
					})
					registry_mounted.append(peid)
					_wilderness_registry_picks_total += 1

	var chest_id: String = ""
	var feature_mounted_id: String = ""
	if _hydrator != null and _hydrator.has_method("hydrate_asset") and not biome_feature_id.is_empty():
		var ch_x: float = chest_xz.x
		var ch_z: float = chest_xz.y
		if is_outside_capital_for_wilderness(chest_xz) and _point_clears_atlas_roads(chest_xz, 1.5) and WildernessComposition.is_clear(chest_xz, 1.5, dio_clearings, []):
			var ch_samp: Dictionary = sample_wilderness_point(ch_x, ch_z, streamed)
			if WildernessComposition.dry_site(ch_samp, 22.0, 0.1):
				var ch_y: float = float(ch_samp.get("height_m", base_y))
				var ch_pos := Vector3(ch_x, ch_y + 0.01, ch_z)
				var ch_xf := Transform3D(Basis(Vector3.UP, trail_ang + PI * 0.5), ch_pos)
				var feat_kind: String = str(biome_feature.get("kind", "chest"))
				var feat_label: String = str(biome_feature.get("label", "荒野遗落补给箱"))
				var feat_hint: String = str(biome_feature.get("hint", "按 E 交互"))
				var cid: String = ("wilds_chest_%d_%d" if feat_kind == "chest" else "wilds_stamp_%d_%d") % [cx, cz]
				var ch_res: Dictionary = _hydrator.call("hydrate_asset", biome_feature_id, extras_root, ch_xf, {
					"node_name": cid,
					"collision": true,
					"forbid_temp_fallback": true,
					"allow_registry_fallback": false,
					"interactable_id": cid,
					"interactable_kind": feat_kind,
					"interactable_label": feat_label,
					"interactable_hint": feat_hint,
				}) as Dictionary
				if bool(ch_res.get("ok", false)):
					var cnode: Node3D = ch_res.get("node", null) as Node3D
					if cnode != null and is_instance_valid(cnode):
						feature_mounted_id = biome_feature_id
						cnode.set_meta("entry_id", biome_feature_id)
						cnode.set_meta("biome_id", biome_id)
						var cgeoms: Array[GeometryInstance3D] = _collect_geometry_instances_once(cnode)
						for cgi: GeometryInstance3D in cgeoms:
							cgi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
							cgi.visibility_range_end = 120.0
							cgi.visibility_range_end_margin = 14.0
						cached_extra_items.append({
							"node": cnode,
							"pos": ch_pos,
							"geometries": cgeoms,
							"vis_scale": 0.72,
							"vis_margin": 14.0,
							"last_shadow_mode": GeometryInstance3D.SHADOW_CASTING_SETTING_OFF,
							"last_vis_range": 120.0,
						})
						if feat_kind == "chest":
							chest_id = cid
							_surface_loot_chest_records.append({
								"id": cid,
								"label": feat_label,
								"pos": ch_pos,
								"node": cnode,
							})
							if w != null:
								w._interactive_chests[cid] = {
									"id": cid,
									"label": feat_label,
									"node": cnode,
									"opened": false,
									"open_progress": 0.0,
								}

	_wilderness_dressed_chunks[ckey] = {
		"cx": cx,
		"cz": cz,
		"region_id": region_id,
		"biome_id": biome_id,
		"placement_count": pcount,
		"static_draw_calls": static_dc,
		"layout_digest_sha256": digest,
		"registry_mounted": registry_mounted,
		"chest_id": chest_id,
		"feature_asset_id": feature_mounted_id,
		"extras_root": extras_root,
		"cached_extra_items": cached_extra_items,
	}
	var exp_belt_info: Dictionary = WildernessComposition.resolve_biome_belt(Vector2(center_x, center_z), _wilderness_atlas, biome_id)
	var exp_belt_id: String = str(exp_belt_info.get("belt_id", ""))
	var exp_sub_biome: String = exp_belt_id if not exp_belt_id.is_empty() else biome_id
	var exp_polity: String = str(samp.get("polity_id", ""))
	var exp_canopy: float = float(samp.get("canopy_density", 0.45))
	var exp_danger: int = int(WildernessComposition.BIOME_DANGER_TIER_DEFAULTS.get(biome_id, 1))
	var exp_hour: float = fposmod(float(w._world_minutes) / 60.0, 24.0) if (w != null and "_world_minutes" in w) else 12.0
	var exp_is_night: bool = exp_hour < 6.0 or exp_hour >= 19.0
	hydrate_chunk_expansion_assets(
		ckey,
		exp_sub_biome,
		exp_polity,
		base_y,
		exp_canopy,
		"expanse",
		exp_danger,
		exp_is_night,
		chunk_seed
	)
	if WildernessComposition.is_camp_cell(Vector2i(cx, cz), wseed):
		var camp_meta: Dictionary = WildernessComposition.monster_camp(Vector2i(cx, cz), wseed, biome_id, exp_belt_id, base_y, "", "", _wilderness_atlas)
		var cid_new: String = str(camp_meta.get("camp_id", ""))
		if not cid_new.is_empty():
			_wilderness_chunk_camp_ids[ckey] = cid_new
			var soc_svc: Variant = _peer(&"world_society")
			if soc_svc != null and soc_svc.has_method("register_monster_camp"):
				soc_svc.call("register_monster_camp", camp_meta)
			_hydrate_monster_camp_physical(ckey, camp_meta)
	_wilderness_chunks_hydrated_total += 1
	return {
		"ok": true,
		"chunk_key": ckey,
		"region_id": region_id,
		"biome_id": biome_id,
		"placement_count": pcount,
		"static_draw_calls": static_dc,
		"registry_mounted_count": registry_mounted.size(),
		"has_chest": not chest_id.is_empty(),
		"feature_asset_id": feature_mounted_id,
		"layout_digest_sha256": digest,
	}


func apply_wilderness_extras_quality_tier(tier: String, viewer_pos: Vector3) -> void:
	if _wilderness_dressed_chunks.is_empty():
		return
	var vis_range: float = 180.0
	var shadow_cutoff: float = 25.0
	match tier:
		"Low":
			vis_range = 85.0
			shadow_cutoff = 15.0
		"Medium":
			vis_range = 130.0
			shadow_cutoff = 20.0
		"Ultra":
			vis_range = 240.0
			shadow_cutoff = 35.0
		_:
			vis_range = 180.0
			shadow_cutoff = 25.0
	var shadow_cutoff_sq: float = shadow_cutoff * shadow_cutoff
	# Use cached GeometryInstance3D lists per chunk item (zero recursive tree walk every 0.25s).
	for rec_v: Variant in _wilderness_dressed_chunks.values():
		var rec: Dictionary = rec_v as Dictionary
		var items: Array = rec.get("cached_extra_items", []) as Array
		for item_v: Variant in items:
			var item: Dictionary = item_v as Dictionary
			var n_obj: Variant = item.get("node", null)
			if n_obj == null or not is_instance_valid(n_obj):
				continue
			var pos: Vector3 = item["pos"] as Vector3
			var d_sq: float = viewer_pos.distance_squared_to(pos)
			var cm: GeometryInstance3D.ShadowCastingSetting = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if d_sq <= shadow_cutoff_sq else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			var eff_vis: float = vis_range * float(item.get("vis_scale", 1.0))
			if int(item.get("last_shadow_mode", -1)) == int(cm) and absf(float(item.get("last_vis_range", -1.0)) - eff_vis) < 0.05:
				continue
			var margin: float = float(item.get("vis_margin", 16.0))
			for gi: GeometryInstance3D in (item["geometries"] as Array):
				if gi != null and is_instance_valid(gi):
					gi.cast_shadow = cm
					gi.visibility_range_end = eff_vis
					gi.visibility_range_end_margin = margin
			item["last_shadow_mode"] = cm
			item["last_vis_range"] = eff_vis


func update_nearby_capital_interiors(viewer_pos: Vector3, approach_radius_m: float = 36.0) -> Dictionary:
	var mounted_now: Array[String] = []
	var unmounted_now: Array[String] = []
	var unload_r: float = maxf(approach_radius_m + 18.0, 48.0)
	var active_keys: Array = _active_capital_interiors.keys()
	for k_v: Variant in active_keys:
		var bid: String = str(k_v)
		var rec: Dictionary = _active_capital_interiors[bid] as Dictionary
		var cpos: Vector3 = rec.get("center", Vector3.ZERO) as Vector3
		if cpos.distance_squared_to(viewer_pos) > unload_r * unload_r:
			var rn: Variant = rec.get("root", null)
			if rn is Node and is_instance_valid(rn):
				var node_rm: Node = rn as Node
				if node_rm.get_parent() != null:
					node_rm.get_parent().remove_child(node_rm)
				node_rm.free()
			_active_capital_interiors.erase(bid)
			unmounted_now.append(bid)

	var w: Variant = _world()
	var wseed: int = int(w._world_seed) if w != null else 20261221
	for cap_id: String in CapitalInteriorAndPatrol.get_non_pilot_capital_ids():
		var prof: Dictionary = CapitalInteriorAndPatrol.get_capital_profile(cap_id)
		var cap_center: Vector3 = prof.get("center", Vector3.ZERO) as Vector3
		if cap_center.distance_to(viewer_pos) > float(prof.get("radius_m", 220.0)) + approach_radius_m:
			continue
		if _capital_interior_root == null or not is_instance_valid(_capital_interior_root):
			var host: Node3D = w.world_stream_root if (w != null and w.get("world_stream_root") != null and is_instance_valid(w.world_stream_root)) else (_context.world_root if _context != null else null)
			if host != null:
				_capital_interior_root = Node3D.new()
				_capital_interior_root.name = "CapitalInteriorsRuntime"
				host.add_child(_capital_interior_root)
		var landmarks: Array = prof.get("landmarks", []) as Array
		for lm_idx: int in range(landmarks.size()):
			var lm_v: Variant = landmarks[lm_idx]
			if not (lm_v is Dictionary):
				continue
			var lm: Dictionary = lm_v as Dictionary
			var bld_id: String = str(lm.get("building_id", ""))
			if bld_id.is_empty() or _active_capital_interiors.has(bld_id):
				continue
			var b_pos: Vector3 = cap_center + Vector3(float((lm_idx % 3) - 1) * 20.0, 0.0, floorf(float(lm_idx) / 3.0) * 18.0 - 12.0)
			if b_pos.distance_squared_to(viewer_pos) <= approach_radius_m * approach_radius_m:
				var dressed: Dictionary = CapitalInteriorAndPatrol.dress_capital_building_interior(
					{"id": bld_id, "role": str(lm.get("role", "commercial_shophouse")), "pos": b_pos, "yaw_rad": 0.0},
					cap_id,
					_capital_interior_root,
					_hydrator,
					wseed
				)
				_active_capital_interiors[bld_id] = {
					"capital_id": cap_id,
					"room_archetype": str(dressed.get("room_archetype", "")),
					"center": b_pos,
					"root": dressed.get("root", null),
					"mounted_count": int(dressed.get("mounted_count", 0)),
				}
				mounted_now.append(bld_id)

	return {
		"ok": true,
		"mounted_this_call": mounted_now,
		"unmounted_this_call": unmounted_now,
		"active_interior_count": _active_capital_interiors.size(),
	}


func get_active_capital_interiors() -> Dictionary:
	return _active_capital_interiors.duplicate(true)


func teardown_capital_interiors() -> void:
	for k_v: Variant in _active_capital_interiors.keys():
		var rec: Dictionary = _active_capital_interiors[k_v] as Dictionary
		var rn: Variant = rec.get("root", null)
		if rn is Node and is_instance_valid(rn):
			var node_rm: Node = rn as Node
			if node_rm.get_parent() != null:
				node_rm.get_parent().remove_child(node_rm)
			node_rm.free()
	_active_capital_interiors.clear()
	if _capital_interior_root != null and is_instance_valid(_capital_interior_root):
		if _capital_interior_root.get_parent() != null:
			_capital_interior_root.get_parent().remove_child(_capital_interior_root)
		_capital_interior_root.free()
	_capital_interior_root = null
	_unload_all_monster_camps()


func get_bridge_and_camp_patrol_plan(corridor_id: String, escort_strength: int = 1) -> Dictionary:
	var camp_list: Array = []
	var soc_svc: Variant = _peer(&"world_society")
	if soc_svc != null and soc_svc.has_method("get_monster_camps"):
		var cmap: Dictionary = soc_svc.call("get_monster_camps") as Dictionary
		for cv: Variant in cmap.values():
			if cv is Dictionary:
				camp_list.append(cv)
	return CapitalInteriorAndPatrol.plan_caravan_route(corridor_id, _wilderness_atlas, camp_list, escort_strength)


func get_frontier_guard_patrols(hour_f: float = 10.0) -> Array[Dictionary]:
	var camp_list: Array = []
	var soc_svc: Variant = _peer(&"world_society")
	if soc_svc != null and soc_svc.has_method("get_monster_camps"):
		var cmap: Dictionary = soc_svc.call("get_monster_camps") as Dictionary
		for cv: Variant in cmap.values():
			if cv is Dictionary:
				camp_list.append(cv)
	return CapitalInteriorAndPatrol.build_frontier_guard_patrols(_wilderness_atlas, camp_list, hour_f)


func teardown_world_streaming_nodes() -> void:
	teardown_capital_interiors()
	teardown_live_upper_terrace_spine()
	teardown_greyharbor_masterplan()
	var w: Variant = _world()
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		if _terrain_streamer.has_method("clear_terrain"):
			_terrain_streamer.call("clear_terrain")
		elif _terrain_streamer.has_method("cleanup"):
			_terrain_streamer.call("cleanup")
		if _terrain_streamer.get_parent() != null:
			_terrain_streamer.get_parent().remove_child(_terrain_streamer)
		_terrain_streamer.free()
	_terrain_streamer = null
	_using_track_b4_terrain = false
	_v6_refined_streaming_active = false

	if w != null and is_instance_valid(w) and w.has_method("cancel_visual_tour_v7"):
		w.call("cancel_visual_tour_v7")
	if _city_composition_runtime != null and is_instance_valid(_city_composition_runtime):
		if _v7_visual_site_active and _v7_site_revision_id > 0:
			_city_composition_runtime.retire_visual_site(_v7_site_revision_id)
		_city_composition_runtime.cleanup()
		if _city_composition_runtime.get_parent() != null:
			_city_composition_runtime.get_parent().remove_child(_city_composition_runtime)
		_city_composition_runtime.free()
	_city_composition_runtime = null
	_v6_composition_active = false
	_v7_visual_site_active = false
	_v7_shoreline_active = false
	_v7_prepared_for_deferred_mount = false
	_v6_prepared_for_deferred_mount = false
	_v5_deferred_support_fn = Callable()
	_v5_deferred_outer_prewarm_ids.clear()
	_v7_site_revision_id = -1
	_v7_site_revision_dict.clear()
	_v7_unified_revisions.clear()
	_v7_site_solution.clear()
	_v7_water_domain.clear()
	_v7_prepared_site.clear()
	_v7_mount_report.clear()
	_v7_bearing_audit.clear()
	_v7_focus_initialized = false

	if _owns_v5_horizon and _v5_horizon != null and is_instance_valid(_v5_horizon):
		_v5_horizon.detach_from_world()
		if _v5_horizon.get_parent() != null:
			_v5_horizon.get_parent().remove_child(_v5_horizon)
		_v5_horizon.free()
	_v5_horizon = null
	_owns_v5_horizon = false

	if _owns_city_navigation and _city_navigation != null and is_instance_valid(_city_navigation):
		if _city_navigation.get_parent() != null:
			_city_navigation.get_parent().remove_child(_city_navigation)
		_city_navigation.free()
	_city_navigation = null
	_owns_city_navigation = false

	if _micro_landscape != null and is_instance_valid(_micro_landscape):
		if _micro_landscape.has_method("clear_world"):
			_micro_landscape.call("clear_world")
		if _micro_landscape.get_parent() != null:
			_micro_landscape.get_parent().remove_child(_micro_landscape)
		_micro_landscape.free()
	_micro_landscape = null
	_using_v02_micro_landscape = false
	_micro_landscape_dioramas_attached_v5 = false
	_last_diorama_clearing_sig = ""
	cleanup_prop_dresser_and_wilderness()

	if _world_stream != null and is_instance_valid(_world_stream):
		if _world_stream.has_method("clear_world"):
			_world_stream.call("clear_world")
		if _world_stream.get_parent() != null:
			_world_stream.get_parent().remove_child(_world_stream)
		_world_stream.free()
	_world_stream = null
	_using_track_a3_world = false


func report_frame_load_to_refinement(cpu_frame_ms: float, gpu_frame_ms: float = -1.0) -> Dictionary:
	var gpu_arg: Variant = gpu_frame_ms if gpu_frame_ms >= 0.0 else "unknown"
	var gov_state: Dictionary = observe_governor_frame_load(cpu_frame_ms, gpu_arg)
	if _terrain_streamer != null and is_instance_valid(_terrain_streamer):
		var sched: Variant = _terrain_streamer.call("get_refinement_scheduler") if _terrain_streamer.has_method("get_refinement_scheduler") else _terrain_streamer.get("_refinement_scheduler")
		if sched != null and sched.has_method("report_frame_load"):
			sched.call("report_frame_load", cpu_frame_ms, gpu_frame_ms)
			if sched.has_method("get_adaptive_throttle_state"):
				var out: Dictionary = (sched.call("get_adaptive_throttle_state") as Dictionary).duplicate(true)
				out["governor"] = gov_state
				return out
	return {"level": str(gov_state.get("throttle_name", "none")), "active": int(gov_state.get("throttle_level", 0)) > 0, "governor": gov_state}


func cleanup_streaming_runtime() -> void:
	if is_instance_valid(_native_visibility):
		_native_visibility.clear()
	teardown_world_streaming_nodes()
	if _hydrator != null and _hydrator.has_method("clear_cache"):
		_hydrator.call("clear_cache")
	_hydrator = null
	_unload_all_monster_camps()
	_hydrated_expansion_chunks.clear()
	_catalog_spawner_registry = null
	_catalog_spawner_summary.clear()


func _resolve_combat_ecology_loop() -> Node3D:
	var w: Variant = _world()
	if w != null:
		var cel_var: Variant = w.get("_combat_ecology_loop")
		if cel_var is Node3D and is_instance_valid(cel_var):
			return cel_var as Node3D
	var combat_svc: Variant = _peer(&"world_combat")
	if combat_svc != null:
		var svc_cel: Variant = combat_svc.get("_combat_ecology_loop")
		if svc_cel is Node3D and is_instance_valid(svc_cel):
			return svc_cel as Node3D
	return null


func _on_regional_lair_bind(lair_meta: Dictionary) -> bool:
	var eco_rt: Node = _resolve_npc_ecology_runtime()
	if not _lair_floor_sampler_wired and eco_rt != null and eco_rt.has_method("set_lair_floor_sampler") and is_instance_valid(_wilderness_regions):
		eco_rt.call("set_lair_floor_sampler", Callable(_wilderness_regions, "sample_lair_floor_y"))
		_lair_floor_sampler_wired = true
	var hyd_typed: SeedAssetHydrator = _hydrator as SeedAssetHydrator if (_hydrator is SeedAssetHydrator) else null
	var cel: Node3D = _resolve_combat_ecology_loop()
	if cel != null and cel.has_method("bind_monster_lair"):
		var cel_res: Variant = cel.call("bind_monster_lair", lair_meta, hyd_typed)
		if cel_res is Dictionary and bool((cel_res as Dictionary).get("ok", false)):
			return true
		if cel_res is bool and bool(cel_res):
			return true
	if eco_rt != null and eco_rt.has_method("bind_monster_lair"):
		var eco_res: Variant = eco_rt.call("bind_monster_lair", lair_meta, hyd_typed)
		if eco_res is Dictionary:
			return bool((eco_res as Dictionary).get("ok", false))
		return bool(eco_res)
	return false


func _on_regional_lair_unbind(lair_id: String, despawn: bool = true) -> void:
	var ecology_unbound: bool = false
	var cel: Node3D = _resolve_combat_ecology_loop()
	if cel != null and cel.has_method("unbind_monster_lair"):
		var cel_res: Variant = cel.call("unbind_monster_lair", lair_id, despawn)
		if cel_res is Dictionary:
			var cel_dict: Dictionary = cel_res as Dictionary
			ecology_unbound = bool(cel_dict.get("ecology_unbound", cel_dict.get("ok", false)))
		elif cel_res is bool:
			ecology_unbound = bool(cel_res)
	if not ecology_unbound:
		var eco_rt: Node = _resolve_npc_ecology_runtime()
		if eco_rt != null and eco_rt.has_method("unbind_monster_lair"):
			eco_rt.call("unbind_monster_lair", lair_id, despawn)


func _resolve_npc_ecology_runtime() -> Node:
	var w: Variant = _world()
	if w != null:
		var eco_var: Variant = w.get("_npc_ecology")
		if eco_var is Node and is_instance_valid(eco_var):
			return eco_var as Node
		if w is Node and is_instance_valid(w):
			var eco_node: Node = (w as Node).get_node_or_null("SeedNpcEcologyRuntime")
			if eco_node != null and is_instance_valid(eco_node):
				return eco_node
	var soc_svc: Variant = _peer(&"world_society")
	if soc_svc != null:
		var soc_eco: Variant = soc_svc.get("_npc_ecology")
		if soc_eco is Node and is_instance_valid(soc_eco):
			return soc_eco as Node
	return null


func _hydrate_monster_camp_physical(chunk_key: String, camp_meta: Dictionary) -> Dictionary:
	var camp_id: String = str(camp_meta.get("camp_id", "")).strip_edges()
	if camp_id.is_empty():
		return {"ok": false, "reason": "invalid_camp_id"}
	if _hydrated_monster_camps.has(camp_id):
		return (_hydrated_monster_camps[camp_id] as Dictionary).duplicate()

	var parent_node: Node3D = null
	if _wilderness_dressed_chunks.has(chunk_key):
		var chunk_rec: Dictionary = _wilderness_dressed_chunks[chunk_key] as Dictionary
		var er: Variant = chunk_rec.get("extras_root", null)
		if er is Node3D and is_instance_valid(er):
			parent_node = er as Node3D
	if parent_node == null:
		var w: Variant = _world()
		if w != null and w.get("world_stream_root") != null and is_instance_valid(w.world_stream_root):
			parent_node = w.world_stream_root as Node3D
		elif _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
			parent_node = _context.world_root as Node3D

	var camp_root: Node3D = Node3D.new()
	camp_root.name = "MonsterCamp_%s" % camp_id
	camp_root.set_meta("camp_id", camp_id)
	camp_root.set_meta("archetype", str(camp_meta.get("archetype", "")))
	camp_root.set_meta("lair_tier", str(camp_meta.get("lair_tier", "T2_camp")))
	camp_root.set_meta("danger_tier", int(camp_meta.get("danger_tier", 2)))
	if parent_node != null:
		parent_node.add_child(camp_root)

	var center_pos: Vector3 = camp_meta.get("center", Vector3.ZERO) as Vector3
	var prop_nodes: Array[Node3D] = []
	var can_hydrate_props: bool = _hydrator != null and _hydrator.has_method("hydrate_asset")
	var props_list: Array = camp_meta.get("props", []) as Array
	var prop_idx: int = 0
	for prop_raw: Variant in props_list:
		if not (prop_raw is Dictionary):
			continue
		var prop_spec: Dictionary = prop_raw as Dictionary
		var asset_id: String = str(prop_spec.get("asset_id", prop_spec.get("entry", ""))).strip_edges()
		if asset_id.is_empty():
			continue
		if can_hydrate_props:
			var pt2_v: Variant = prop_spec.get("point", Vector2(center_pos.x, center_pos.z))
			var px: float = center_pos.x
			var pz: float = center_pos.z
			if pt2_v is Vector2:
				px = (pt2_v as Vector2).x
				pz = (pt2_v as Vector2).y
			elif pt2_v is Vector3:
				px = (pt2_v as Vector3).x
				pz = (pt2_v as Vector3).z
			var py: float = center_pos.y
			var yaw: float = float(prop_spec.get("yaw", 0.0))
			var sc: float = maxf(0.1, float(prop_spec.get("scale", 1.0)))
			var xform := Transform3D(Basis(Vector3.UP, yaw), Vector3(px, py, pz))
			var role_tag: String = str(prop_spec.get("role", "camp_prop"))
			var hres: Dictionary = _hydrator.call("hydrate_asset", asset_id, camp_root, xform, {
				"node_name": "%s_p%02d_%s" % [camp_id, prop_idx, role_tag],
				"collision": role_tag in ["lookout_tower", "palisade", "stronghold_gate", "stronghold_watchtower", "inner_ring_palisade", "mud_stockade", "reed_lodge", "drow_stonehouse"],
				"forbid_temp_fallback": false,
				"allow_registry_fallback": true,
			}) as Dictionary
			if bool(hres.get("ok", false)):
				var pnode: Node3D = hres.get("node", null) as Node3D
				if pnode != null and is_instance_valid(pnode):
					if not is_equal_approx(sc, 1.0):
						pnode.scale = pnode.scale * sc
					pnode.set_meta("camp_id", camp_id)
					pnode.set_meta("camp_role", role_tag)
					pnode.set_meta("lair_tier", str(camp_meta.get("lair_tier", "T2_camp")))
					pnode.set_meta("asset_id", asset_id)
					prop_nodes.append(pnode)
		prop_idx += 1

	var actor_ids: Array[String] = []
	var eco_node: Node = _resolve_npc_ecology_runtime()
	var hyd_typed: SeedAssetHydrator = _hydrator as SeedAssetHydrator if (_hydrator is SeedAssetHydrator) else null
	if eco_node != null and eco_node.has_method("spawn_camp_roster_member"):
		for member_raw: Variant in (camp_meta.get("roster", []) as Array):
			if not (member_raw is Dictionary):
				continue
			var member_spec: Dictionary = member_raw as Dictionary
			var spawned: Dictionary = eco_node.call("spawn_camp_roster_member", camp_meta, member_spec, hyd_typed) as Dictionary
			var aid: String = str(spawned.get("id", member_spec.get("actor_id", ""))).strip_edges()
			if not spawned.is_empty() and not aid.is_empty():
				actor_ids.append(aid)

	var rec: Dictionary = {
		"ok": true,
		"camp_id": camp_id,
		"chunk_key": chunk_key,
		"archetype": str(camp_meta.get("archetype", "")),
		"lair_tier": str(camp_meta.get("lair_tier", "T2_camp")),
		"danger_tier": int(camp_meta.get("danger_tier", 2)),
		"root_node": camp_root,
		"prop_nodes": prop_nodes,
		"actor_ids": actor_ids,
	}
	_hydrated_monster_camps[camp_id] = rec
	return rec


func _unload_monster_camps_for_chunk(ckey: String) -> void:
	var target_ids: Array[String] = []
	if _wilderness_chunk_camp_ids.has(ckey):
		target_ids.append(str(_wilderness_chunk_camp_ids[ckey]))
		_wilderness_chunk_camp_ids.erase(ckey)
	for cid_v: Variant in _hydrated_monster_camps.keys():
		var cid_k: String = str(cid_v)
		var rec_k: Dictionary = _hydrated_monster_camps[cid_k] as Dictionary
		if str(rec_k.get("chunk_key", "")) == ckey and not target_ids.has(cid_k):
			target_ids.append(cid_k)
	var eco_node: Node = _resolve_npc_ecology_runtime()
	var soc_svc: Variant = _peer(&"world_society")
	for cid_rm: String in target_ids:
		if _hydrated_monster_camps.has(cid_rm):
			var hrec: Dictionary = _hydrated_monster_camps[cid_rm] as Dictionary
			if eco_node != null and eco_node.has_method("despawn_camp_roster_member"):
				for aid_v: Variant in (hrec.get("actor_ids", []) as Array):
					eco_node.call("despawn_camp_roster_member", str(aid_v))
			for pn_v: Variant in (hrec.get("prop_nodes", []) as Array):
				if pn_v is Node and is_instance_valid(pn_v):
					var pn: Node = pn_v as Node
					if _hydrator != null and _hydrator.has_method("release_hydrated_hierarchy"):
						_hydrator.call("release_hydrated_hierarchy", pn)
					else:
						if pn.get_parent() != null:
							pn.get_parent().remove_child(pn)
						pn.free()
			var rn_v: Variant = hrec.get("root_node", null)
			if rn_v is Node and is_instance_valid(rn_v):
				var rn: Node = rn_v as Node
				if rn.get_parent() != null:
					rn.get_parent().remove_child(rn)
				rn.free()
			_hydrated_monster_camps.erase(cid_rm)
		if soc_svc != null and soc_svc.has_method("unregister_monster_camp"):
			soc_svc.call("unregister_monster_camp", cid_rm)


func _unload_all_monster_camps() -> void:
	var ckeys: Array[String] = []
	for ck_v: Variant in _wilderness_chunk_camp_ids.keys():
		var ck: String = str(ck_v)
		if not ckeys.has(ck):
			ckeys.append(ck)
	for hrec_v: Variant in _hydrated_monster_camps.values():
		var hrec: Dictionary = hrec_v as Dictionary
		var hck: String = str(hrec.get("chunk_key", ""))
		if not hck.is_empty() and not ckeys.has(hck):
			ckeys.append(hck)
	for ck: String in ckeys:
		_unload_monster_camps_for_chunk(ck)
	_wilderness_chunk_camp_ids.clear()
	_hydrated_monster_camps.clear()


func hydrate_chunk_expansion_assets(
	chunk_key: String,
	sub_biome_id: String,
	polity_id: String,
	elevation_m: float,
	canopy_density: float,
	region_area_tier: String,
	danger_tier: int,
	is_night: bool,
	seed_val: int
) -> Dictionary:
	var clean_key: String = chunk_key.strip_edges()
	if clean_key.is_empty():
		return {"ok": false, "reason": "invalid_chunk_key"}
	var resolved: Dictionary = WildernessComposition.resolve_expansion_chunk_assets(
		sub_biome_id,
		polity_id,
		elevation_m,
		canopy_density,
		region_area_tier,
		danger_tier,
		is_night,
		seed_val
	)
	var rec: Dictionary = resolved.duplicate(true)
	rec["ok"] = true
	rec["chunk_key"] = clean_key
	rec["seed_val"] = seed_val
	_hydrated_expansion_chunks[clean_key] = rec
	return rec.duplicate(true)


func unload_chunk_expansion_assets(chunk_key: String) -> void:
	var clean_key: String = chunk_key.strip_edges()
	if clean_key.is_empty() or not _hydrated_expansion_chunks.has(clean_key):
		return
	_hydrated_expansion_chunks.erase(clean_key)


func get_hydrated_expansion_chunk(chunk_key: String) -> Dictionary:
	var clean_key: String = chunk_key.strip_edges()
	if clean_key.is_empty() or not _hydrated_expansion_chunks.has(clean_key):
		return {}
	return (_hydrated_expansion_chunks[clean_key] as Dictionary).duplicate(true)


func _normalize_tier(raw: String) -> String:
	match raw.strip_edges().to_lower():
		"low":
			return "Low"
		"med", "medium":
			return "Medium"
		"high":
			return "High"
		"ultra":
			return "Ultra"
		_:
			return "High"


func _on_configure(context: WorldContext) -> Error:
	_quality_tier = context.quality_tier if VALID_TIERS.has(context.quality_tier) else "High"
	_active_district_id = "hydro_mill"
	if context.world_root != null and is_instance_valid(context.world_root):
		_terrain_root = Node3D.new()
		_terrain_root.name = "WorldStreamingTerrainRoot"
		attach_owned_node(_terrain_root, context.world_root)
	if _terrain_coordinator != null and _terrain_coordinator.has_method("configure"):
		var err: Error = int(_terrain_coordinator.call("configure", context)) as Error
		if err != OK:
			return err
		if _terrain_coordinator.has_method("set_focus"):
			_terrain_coordinator.call("set_focus", _focus_position, _quality_tier)
	return OK


func _on_activate() -> Error:
	if _terrain_coordinator != null and _terrain_coordinator.has_method("activate"):
		return int(_terrain_coordinator.call("activate")) as Error
	return OK


func _on_tick_simulation(tick: int) -> void:
	if _terrain_coordinator != null and _terrain_coordinator.has_method("tick_simulation"):
		_terrain_coordinator.call("tick_simulation", tick)


func _on_present(delta: float) -> void:
	if _terrain_coordinator != null and _terrain_coordinator.has_method("present"):
		_terrain_coordinator.call("present", delta)


func _on_capture_state() -> Dictionary:
	var coord_state: Dictionary = {}
	if _terrain_coordinator != null and _terrain_coordinator.has_method("capture_state"):
		coord_state = _terrain_coordinator.call("capture_state") as Dictionary
	return {
		"focus_position": [
			snappedf(_focus_position.x, 0.0001),
			snappedf(_focus_position.y, 0.0001),
			snappedf(_focus_position.z, 0.0001),
		],
		"quality_tier": _quality_tier,
		"active_district_id": _active_district_id,
		"terrain_coordinator": coord_state,
	}


func _on_restore_state(data: Dictionary) -> Error:
	var pos_arr: Array = data.get("focus_position", [-312.0, 34.0, -520.0]) as Array
	if pos_arr.size() != 3:
		return ERR_INVALID_DATA
	_focus_position = Vector3(float(pos_arr[0]), float(pos_arr[1]), float(pos_arr[2]))
	var tier: String = str(data.get("quality_tier", "High"))
	if not VALID_TIERS.has(tier):
		return ERR_INVALID_DATA
	_quality_tier = tier
	_active_district_id = str(data.get("active_district_id", "hydro_mill"))
	var coord_state: Dictionary = data.get("terrain_coordinator", {}) as Dictionary
	if _terrain_coordinator != null and not coord_state.is_empty() and _terrain_coordinator.has_method("restore_state"):
		var cerr: Error = int(_terrain_coordinator.call("restore_state", coord_state)) as Error
		if cerr != OK:
			return cerr
	return OK


func _on_shutdown() -> void:
	cleanup_streaming_runtime()
	if _terrain_coordinator != null and _terrain_coordinator.has_method("shutdown"):
		_terrain_coordinator.call("shutdown")
	_terrain_root = null
