class_name SeedWorldStream
extends Node3D

## True-scale terraced capital world builder and HLOD streamer driven by
## res://data/capital_site_plan.json (compiled 1:1 from site_plan_metrics.json).
##
## Constructs:
## - Solid Jolt walkable terraced terrain (Tier 0 Harbor/Canal 0m -> Tier 1 Port Market +12m
##   -> Tier 2 Hydro-Mill +34m & Guild Terrace +42m -> Tier 3 Inner Rampart +78m
##   -> Tier 4 Acropolis Plaza +136m -> Tier 5 Citadel Keep +152m / +184m crown)
##   plus continuous walkable ramps/stairs/bridges and Outer Wilderness Ecology Plateau.
## - True 1:1 placements for L01..L20 Hero Landmarks, MC-01..MC-20 Architectural Kit,
##   V1 District Buildings, Dry Fluid Containers & Hydro-Mill Props, and Atomic Furnishings.
## - Ring-based MegacityHlod streaming scaled by quality_tier + decorative kinetic_parts motion.

const DEFAULT_SITE_PLAN_PATH: String = "res://data/capital_site_plan.json"
const CAPITAL_COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const COPLANAR_TERRACE_LIFT_M: float = 0.025

const QUALITY_LOD_DISTANCES: Dictionary = {
	"Low": [40.0, 110.0, 280.0],
	"Medium": [56.0, 160.0, 420.0],
	"High": [72.0, 220.0, 650.0],
	"Ultra": [110.0, 320.0, 1100.0],
}

const QUALITY_MONUMENTAL_HORIZON_M: Dictionary = {
	"Low": 950.0,
	"Medium": 1300.0,
	"High": 1650.0,
	"Ultra": 2200.0,
}

const MONUMENTAL_KIT_IDS: Array[String] = [
	"MC-15",
	"MC-16",
	"MC-17",
	"MC-18",
	"MC-19",
]

const REQUIRED_FAST_TRAVEL_KEYS: Array[String] = [
	"hydro_mill",
	"harbor_quay",
	"market_plaza",
	"guild_terrace",
	"citadel_crown",
	"wilds_camp",
]

var site_plan_path: String = DEFAULT_SITE_PLAN_PATH

var _site_plan: Dictionary = {}
var _hlod: MegacityHlod = null
var _terrain_root: Node3D = null
var _landmarks_root: Node3D = null
var _kit_root: Node3D = null
var _buildings_root: Node3D = null
var _props_root: Node3D = null
var _city_dresser: SeedCityDresser = null
var _hydromill_composer: SeedHydromillSliceComposer = null
var _terrace_shader_mat: ShaderMaterial = null

var _active_quality_tier: String = "High"
var _terraces_cache: Array = []
var _connectors_cache: Array = []
var _landmarks_map: Dictionary = {}
var _districts_map: Dictionary = {}
var _district_spawns: Dictionary = {}
var _district_spawn_info: Dictionary = {}
var _fluid_basins: Array = []
var _fluid_sources: Array = []
var _waterwheel_anchors: Array = []
var _interactables: Array = []
var _kinetic_parts: Array = []
var _npc_stations: Array = []
var _wilds_anchors: Dictionary = {}
var _stream_clock: float = 0.0
var _last_layout: Dictionary = {}


func _exit_tree() -> void:
	clear_world()


func clear_world() -> void:
	if _hlod != null and is_instance_valid(_hlod):
		_hlod.clear_buildings()
		_hlod.reset_cell_state()
		if _hlod.get_parent() == self:
			remove_child(_hlod)
		_hlod.free()
	_hlod = null

	if _hydromill_composer != null and is_instance_valid(_hydromill_composer):
		_hydromill_composer.clear_slice()
		if _hydromill_composer.get_parent() == self:
			remove_child(_hydromill_composer)
		_hydromill_composer.free()
	_hydromill_composer = null

	if _city_dresser != null and is_instance_valid(_city_dresser):
		_city_dresser.clear_dressing()
		if _city_dresser.get_parent() == self:
			remove_child(_city_dresser)
		_city_dresser.free()
	_city_dresser = null
	_terrace_shader_mat = null

	var roots: Array[Node3D] = [
		_props_root,
		_buildings_root,
		_kit_root,
		_landmarks_root,
		_terrain_root,
	]
	for r: Node3D in roots:
		if r != null and is_instance_valid(r):
			if r.get_parent() == self:
				remove_child(r)
			r.free()

	_terrain_root = null
	_landmarks_root = null
	_kit_root = null
	_buildings_root = null
	_props_root = null

	_terraces_cache.clear()
	_connectors_cache.clear()
	_landmarks_map.clear()
	_districts_map.clear()
	_district_spawns.clear()
	_district_spawn_info.clear()
	_fluid_basins.clear()
	_fluid_sources.clear()
	_waterwheel_anchors.clear()
	_interactables.clear()
	_kinetic_parts.clear()
	_npc_stations.clear()
	_wilds_anchors.clear()
	_last_layout.clear()


func load_site_plan(path: String = "") -> Dictionary:
	var target_path: String = path.strip_edges()
	if target_path.is_empty():
		target_path = site_plan_path
	if not FileAccess.file_exists(target_path):
		return {}
	var raw_text: String = FileAccess.get_file_as_string(target_path)
	if raw_text.strip_edges().is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(raw_text)
	if parsed is Dictionary:
		_site_plan = parsed as Dictionary
		return _site_plan
	return {}


func get_hlod() -> MegacityHlod:
	return _hlod


func get_city_dresser() -> SeedCityDresser:
	return _city_dresser


func get_hydromill_slice_composer() -> SeedHydromillSliceComposer:
	return _hydromill_composer


func get_terrace_shader_material() -> ShaderMaterial:
	return _terrace_shader_mat


func get_district_spawn(district_id: String) -> Vector3:
	if _district_spawns.has(district_id):
		return _district_spawns[district_id] as Vector3
	return _district_spawns.get("hydro_mill", Vector3(-324.0, 34.0, -468.0)) as Vector3


func get_capital_mask_rects() -> Array[Dictionary]:
	var source_terraces: Array = _terraces_cache
	if source_terraces.is_empty():
		var plan: Dictionary = _site_plan if not _site_plan.is_empty() else load_site_plan(site_plan_path)
		source_terraces = plan.get("terraces", []) as Array

	var out: Array[Dictionary] = []
	for t_raw: Variant in source_terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		var tid: String = str(t.get("id", ""))
		var zid: String = str(t.get("zone_id", ""))
		var x_min: float = float(t.get("x_min", 0.0))
		var x_max: float = float(t.get("x_max", 0.0))
		var z_min: float = float(t.get("z_min", 0.0))
		var z_max: float = float(t.get("z_max", 0.0))
		var top_y: float = float(t.get("top_y", 0.0))
		out.append({
			"id": tid,
			"tier_id": str(t.get("tier_id", "")),
			"zone_id": zid,
			"surface": str(t.get("surface", "")),
			"x_min": x_min,
			"x_max": x_max,
			"z_min": z_min,
			"z_max": z_max,
			"top_y": top_y,
			"thickness": maxf(float(t.get("thickness", 8.0)), 2.0),
			"blend_margin_m": 24.0 if zid == "Zone W" else 16.0,
			"is_water_basin": tid == "seabed_harbor_basin" or tid == "t2_hydro_canal_bed",
		})
	return out


func _get_coplanar_lift_y(pos: Vector3) -> float:
	for t_raw: Variant in _terraces_cache:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		if (
			pos.x >= float(t["x_min"]) - 0.5
			and pos.x <= float(t["x_max"]) + 0.5
			and pos.z >= float(t["z_min"]) - 0.5
			and pos.z <= float(t["z_max"]) + 0.5
		):
			if absf(pos.y - float(t["top_y"])) <= 0.06:
				return COPLANAR_TERRACE_LIFT_M
	return 0.0


func get_ground_height_at(world_xz: Vector2) -> float:
	var best_y: float = -INF
	var found: bool = false
	for t_raw: Variant in _terraces_cache:
		var t: Dictionary = t_raw as Dictionary
		if (
			world_xz.x >= float(t["x_min"])
			and world_xz.x <= float(t["x_max"])
			and world_xz.y >= float(t["z_min"])
			and world_xz.y <= float(t["z_max"])
		):
			var ty: float = float(t["top_y"])
			if not found or ty > best_y:
				best_y = ty
				found = true
	return best_y if found else 0.0


func build_true_scale_world(
	hydrator: SeedAssetHydrator,
	runtime_node: Object,
	quality_tier: String = "High"
) -> Dictionary:
	clear_world()

	var effective_hydrator: SeedAssetHydrator = hydrator if hydrator != null else SeedAssetHydrator.new()
	var plan: Dictionary = load_site_plan(site_plan_path)
	if plan.is_empty():
		return {
			"ok": false,
			"error": "missing_capital_site_plan",
			"site_plan_path": site_plan_path,
		}

	_terrain_root = Node3D.new()
	_terrain_root.name = "TerracedTerrain"
	add_child(_terrain_root)

	_landmarks_root = Node3D.new()
	_landmarks_root.name = "HeroLandmarks"
	add_child(_landmarks_root)

	_kit_root = Node3D.new()
	_kit_root.name = "MegacityKitModules"
	add_child(_kit_root)

	_buildings_root = Node3D.new()
	_buildings_root.name = "DistrictBuildingsV1"
	add_child(_buildings_root)

	_props_root = Node3D.new()
	_props_root.name = "FluidAndAtomicProps"
	add_child(_props_root)

	_hlod = MegacityHlod.new()
	_hlod.name = "MegacityHlod"
	_hlod.auto_update_active_camera = false
	add_child(_hlod)
	_apply_quality_tier(quality_tier)

	# 1. Build true-scale terraced Jolt ground, sealed canal masonry, paving inlays & walkable ramps
	_terraces_cache = (plan.get("terraces", []) as Array).duplicate(true)
	_connectors_cache = (plan.get("connectors", []) as Array).duplicate(true)
	var terrain_stats: Dictionary = _build_terraced_terrain(_terraces_cache, _connectors_cache, plan)

	# 2. Populate district registry & fast-travel spawns
	for d_raw: Variant in (plan.get("districts", []) as Array):
		if d_raw is Dictionary:
			var d: Dictionary = d_raw as Dictionary
			var zid: String = str(d.get("zone_id", ""))
			if not zid.is_empty():
				_districts_map[zid] = d.duplicate(true)

	var spawns_raw: Dictionary = plan.get("district_spawns", {}) as Dictionary
	for skey_raw: Variant in spawns_raw.keys():
		var skey: String = str(skey_raw)
		var sdict: Dictionary = spawns_raw[skey_raw] as Dictionary
		var spos: Vector3 = _vec3_from_array(sdict.get("pos", [0.0, 0.0, 0.0]))
		_district_spawns[skey] = spos
		var info: Dictionary = sdict.duplicate(true)
		info["pos"] = spos
		_district_spawn_info[skey] = info

	var player_spawn: Vector3 = _vec3_from_array(plan.get("player_spawn", [-324.0, 34.0, -468.0]))
	if not _district_spawns.has("hydro_mill"):
		_district_spawns["hydro_mill"] = player_spawn

	# 3. Extract Hydro-Mill focal coordinates & canal bounds
	var hydro_focal: Dictionary = plan.get("hydro_mill_focal", {}) as Dictionary
	var hydro_mill_anchor: Vector3 = _vec3_from_array(hydro_focal.get("anchor", [-318.0, 34.0, -482.0]))
	var waterfall_source_pos: Vector3 = _vec3_from_array(hydro_focal.get("waterfall_source_pos", [-321.5, 40.5, -482.0]))
	var canal_raw: Dictionary = hydro_focal.get("canal_basin_bounds", {}) as Dictionary
	var canal_basin_bounds: AABB = AABB(
		_vec3_from_array(canal_raw.get("position", [-336.0, 30.5, -544.0])),
		_vec3_from_array(canal_raw.get("size", [18.0, 4.5, 48.0]))
	)
	for ww_raw: Variant in (hydro_focal.get("waterwheel_anchors", []) as Array):
		if ww_raw is Dictionary:
			var ww: Dictionary = (ww_raw as Dictionary).duplicate(true)
			ww["world_position"] = _vec3_from_array(ww.get("pos", [0.0, 0.0, 0.0]))
			ww["axis"] = _vec3_from_array(ww.get("axis", [1.0, 0.0, 0.0])).normalized()
			_waterwheel_anchors.append(ww)

	# 4. Hydrate ALL L01..L20 Hero Landmarks at 1:1 true scale
	var source_counts: Dictionary = {"catalog": 0, "m1_samples": 0, "spike": 0, "fallback": 0}
	var landmarks_arr: Array = plan.get("landmarks", []) as Array
	for lm_raw: Variant in landmarks_arr:
		if not (lm_raw is Dictionary):
			continue
		var lm: Dictionary = lm_raw as Dictionary
		var lid: String = str(lm.get("id", ""))
		var entry_id: String = str(lm.get("entry_id", lid.to_lower()))
		var pos: Vector3 = _vec3_from_array(lm.get("godot_pos", [0.0, 0.0, 0.0]))
		var env_size: Vector3 = _vec3_from_array(lm.get("envelope_m", [24.0, 16.0, 24.0]))
		var hslots: Dictionary = lm.get("hydraulic_slots", {}) if (lm.get("hydraulic_slots", null) is Dictionary) else {}
		var lift_y: float = _get_coplanar_lift_y(pos)
		var xform: Transform3D = Transform3D(Basis.IDENTITY, pos + Vector3(0.0, lift_y, 0.0))

		var hres: Dictionary = effective_hydrator.hydrate_asset(
			entry_id,
			_landmarks_root,
			xform,
			{
				"node_name": "%s_%s" % [lid, entry_id],
				"fallback_size": env_size,
				"collision": true,
				"fluid_containers": hslots.get("fluidContainers", []),
				"fluid_sources": hslots.get("fluidSources", []),
				"hydro_rotors": hslots.get("hydroRotors", []),
				"kinetic_parts": lm.get("kinetic_parts", []),
			}
		)
		_record_hydrated_placement(hres, source_counts, true, true)
		var lnode: Node3D = hres.get("node", null) as Node3D
		_landmarks_map[lid] = {
			"id": lid,
			"entry_id": entry_id,
			"name_en": str(lm.get("name_en", lid)),
			"name_zh": str(lm.get("name_zh", lid)),
			"zone_id": str(lm.get("zone_id", "")),
			"tier_id": str(lm.get("tier_id", "")),
			"pos": pos,
			"render_lift_y": lift_y,
			"envelope_m": env_size,
			"bounds": hres.get("bounds", AABB()),
			"kits": lm.get("kits", []),
			"interior_depth": str(lm.get("interior_depth", "PARTIAL_INTERIOR")),
			"hydrated_from": str(hres.get("hydrated_from", "fallback")),
			"node": lnode,
			"active_ring": 0,
			"monumental": true,
		}

	# 5. Hydrate ALL MC-01..MC-20 Megacity Architectural Kit placements
	var kit_ids_present: Dictionary = {}
	var kit_arr: Array = plan.get("kit_placements", []) as Array
	for k_raw: Variant in kit_arr:
		if not (k_raw is Dictionary):
			continue
		var k: Dictionary = k_raw as Dictionary
		var kid: String = str(k.get("kit_id", ""))
		var entry_id: String = str(k.get("entry_id", ""))
		var pos: Vector3 = _vec3_from_array(k.get("pos", [0.0, 0.0, 0.0]))
		var rot_y: float = deg_to_rad(float(k.get("rot_y_deg", 0.0)))
		var sz: Vector3 = _vec3_from_array(k.get("size_m", [16.0, 12.0, 12.0]))
		var lift_y: float = _get_coplanar_lift_y(pos)
		var xform: Transform3D = Transform3D(Basis(Vector3.UP, rot_y), pos + Vector3(0.0, lift_y, 0.0))
		var is_citadel_monumental: bool = MONUMENTAL_KIT_IDS.has(kid)

		var hres: Dictionary = effective_hydrator.hydrate_asset(
			entry_id,
			_kit_root,
			xform,
			{
				"node_name": str(k.get("id", entry_id)),
				"fallback_size": sz,
				"collision": true,
			}
		)
		_record_hydrated_placement(hres, source_counts, true, is_citadel_monumental)
		if not kid.is_empty():
			kit_ids_present[kid] = int(kit_ids_present.get(kid, 0)) + 1

	# 6. Hydrate V1 District Buildings (Harbor, Market, Hydro-Mill, Guild, Frontier Ruins)
	var v1_arr: Array = plan.get("v1_buildings", []) as Array
	var v1_hydrated_count: int = 0
	for b_raw: Variant in v1_arr:
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var entry_id: String = str(b.get("entry_id", ""))
		var pos: Vector3 = _vec3_from_array(b.get("pos", [0.0, 0.0, 0.0]))
		var rot_y: float = deg_to_rad(float(b.get("rot_y_deg", 0.0)))
		var sz: Vector3 = _vec3_from_array(b.get("size_m", [12.0, 9.0, 10.0]))
		var lift_y: float = _get_coplanar_lift_y(pos)
		var xform: Transform3D = Transform3D(Basis(Vector3.UP, rot_y), pos + Vector3(0.0, lift_y, 0.0))

		var extra_kinetics: Array = []
		var role: String = str(b.get("role", ""))
		if role in ["tavern", "smithy", "mill_estate", "bakery", "guild_hall"]:
			extra_kinetics.append({
				"id": "kp_sign_vane_%s" % str(b.get("id", entry_id)),
				"mode": "oscillate",
				"axis": [0.0, 0.0, 1.0],
				"pivot": [0.0, sz.y * 0.72, sz.z * 0.52],
				"amplitudeRad": 0.12,
				"speedRadPerSec": 1.6,
			})

		var hres: Dictionary = effective_hydrator.hydrate_asset(
			entry_id,
			_buildings_root,
			xform,
			{
				"node_name": str(b.get("id", entry_id)),
				"fallback_size": sz,
				"collision": true,
				"kinetic_parts": extra_kinetics,
			}
		)
		_record_hydrated_placement(hres, source_counts, true, false)
		v1_hydrated_count += 1

	# 7. Hydrate Dry Fluid Containers, Hydro-Mill Props & Atomic Furnishings (incl. Wooden Bucket Pickup)
	var props_arr: Array = plan.get("fluid_and_furnishing_props", []) as Array
	var props_count: int = 0
	for p_raw: Variant in props_arr:
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		var entry_id: String = str(p.get("entry_id", ""))
		var pos: Vector3 = _vec3_from_array(p.get("pos", [0.0, 0.0, 0.0]))
		var rot_y: float = deg_to_rad(float(p.get("rot_y_deg", 0.0)))
		var sz: Vector3 = _vec3_from_array(p.get("size_m", [1.5, 1.0, 1.0]))
		var xform: Transform3D = Transform3D(Basis(Vector3.UP, rot_y), pos)

		var opt_fc: Array = []
		if str(p.get("kind", "")) == "fluid_container":
			opt_fc.append({
				"id": str(p.get("id", entry_id)),
				"fluidKind": "water",
				"initialVolumeLiters": 0.0,
				"closedShell": true,
				"sizeMeters": [sz.x * 0.8, sz.y * 0.6, sz.z * 0.8],
			})

		var hres: Dictionary = effective_hydrator.hydrate_asset(
			entry_id,
			_props_root,
			xform,
			{
				"node_name": str(p.get("id", entry_id)),
				"fallback_size": sz,
				"collision": true,
				"interactable_id": str(p.get("id", entry_id)),
				"interactable_kind": str(p.get("interact_kind", "generic")),
				"interactable_label": str(p.get("label", entry_id)),
				"interactable_hint": str(p.get("hint", "按 E 交互")),
				"fluid_containers": opt_fc,
			}
		)
		_record_hydrated_placement(hres, source_counts, false)
		props_count += 1

	# 7a. Compose the tight, intimate 120m x 125m Hydro-Mill Vertical Slice (5 cohesive
	#     spatial zones, framing V1 cottages, balustrade overlook, sculpted gorge/sluice
	#     upgrades & curated hero props — strictly zero BoxMesh & zero overlaps!)
	_hydromill_composer = SeedHydromillSliceComposer.new()
	_hydromill_composer.name = "HydromillVerticalSlice"
	add_child(_hydromill_composer)
	var slice_world_root: Node3D = get_parent() as Node3D if (get_parent() is Node3D) else self
	var slice_stats: Dictionary = _hydromill_composer.compose_slice(slice_world_root, effective_hydrator, self)
	for si_raw: Variant in _hydromill_composer.get_interactables():
		_interactables.append(si_raw)
	for sf_raw: Variant in _hydromill_composer.get_fluid_basins():
		_fluid_basins.append(sf_raw)

	var composer_exclusions: Array[Dictionary] = SeedHydromillSliceComposer.get_framing_building_exclusions()
	var composer_occupied: Array[Dictionary] = []
	for cp: Dictionary in _hydromill_composer.get_placed_props():
		composer_occupied.append({"pos": cp["pos"], "radius": 1.45})
	for ct: Dictionary in _hydromill_composer.get_placed_trees():
		composer_occupied.append({"pos": ct["pos"], "radius": 1.85})

	# 7b. Deterministically dress ALL 6 Capital districts + roads + plazas + stairs + quays
	# with 900+ real catalog street props via SeedCityDresser (MultiMesh + interactive Node3D).
	_city_dresser = SeedCityDresser.new()
	_city_dresser.name = "CapitalCityDresser"
	add_child(_city_dresser)
	var dressing_stats: Dictionary = _city_dresser.dress_capital(
		effective_hydrator,
		plan,
		_landmarks_map,
		_terraces_cache,
		_connectors_cache,
		composer_exclusions,
		composer_occupied
	)
	for di_raw: Variant in _city_dresser.get_interactables():
		_interactables.append(di_raw)
	for df_raw: Variant in _city_dresser.get_fluid_basins():
		_fluid_basins.append(df_raw)

	# 8. Extract NPC stations & Wilds ecology anchors
	for n_raw: Variant in (plan.get("npc_stations", []) as Array):
		if n_raw is Dictionary:
			var nd: Dictionary = (n_raw as Dictionary).duplicate(true)
			nd["pos"] = _vec3_from_array(nd.get("pos", [0.0, 0.0, 0.0]))
			_npc_stations.append(nd)

	var wilds_raw: Dictionary = plan.get("wilds_anchors", {}) as Dictionary
	for wkey_raw: Variant in wilds_raw.keys():
		var wkey: String = str(wkey_raw)
		var wd: Dictionary = (wilds_raw[wkey_raw] as Dictionary).duplicate(true)
		wd["pos"] = _vec3_from_array(wd.get("pos", [0.0, 0.0, 0.0]))
		_wilds_anchors[wkey] = wd

	# 9. Sync optional untyped runtime_node telemetry
	var runtime_epoch: int = -1
	var runtime_rev: int = -1
	if runtime_node != null and is_instance_valid(runtime_node):
		if runtime_node.has_method("get_epoch"):
			runtime_epoch = int(runtime_node.call("get_epoch"))
		if runtime_node.has_method("get_revision"):
			runtime_rev = int(runtime_node.call("get_revision"))

	# 10. Initial HLOD pass centered on player_spawn
	update_streaming(player_spawn, quality_tier, 0.0)

	var stats: Dictionary = {
		"tier_count": (plan.get("tiers", []) as Array).size(),
		"district_count": _districts_map.size(),
		"terrace_count": int(terrain_stats.get("terrace_count", 0)),
		"connector_count": int(terrain_stats.get("connector_count", 0)),
		"landmark_count": _landmarks_map.size(),
		"kit_placement_count": kit_arr.size(),
		"unique_kit_types": kit_ids_present.size(),
		"v1_building_count": v1_hydrated_count,
		"hero_prop_count": props_count,
		"dressed_prop_count": int(dressing_stats.get("total_props", 0)),
		"slice_curated_prop_count": int(slice_stats.get("curated_prop_count", 0)),
		"hydromill_slice_total_props": int(dressing_stats.get("hydromill_slice_props", 0)) + int(slice_stats.get("curated_prop_count", 0)),
		"prop_count": props_count + int(dressing_stats.get("total_props", 0)) + int(slice_stats.get("curated_prop_count", 0)),
		"curb_segment_count": int(terrain_stats.get("curb_segment_count", 0)),
		"drain_grate_count": int(terrain_stats.get("drain_grate_count", 0)),
		"stair_landing_count": int(terrain_stats.get("stair_landing_count", 0)),
		"cobble_shader_active": bool(terrain_stats.get("cobble_shader_active", false)),
		"city_dressing": dressing_stats.duplicate(true),
		"hydromill_slice": slice_stats.duplicate(true),
		"fluid_basin_count": _fluid_basins.size(),
		"fluid_source_count": _fluid_sources.size(),
		"waterwheel_anchor_count": _waterwheel_anchors.size(),
		"interactable_count": _interactables.size(),
		"kinetic_part_count": _kinetic_parts.size(),
		"hydrated_sources": source_counts.duplicate(true),
		"hlod_stats": _hlod.get_lod_stats(),
		"quality_tier": _active_quality_tier,
		"runtime_epoch": runtime_epoch,
		"runtime_rev": runtime_rev,
	}

	_last_layout = {
		"ok": true,
		"city_id": str(plan.get("cityId", "pilot_port_hydro_megacity")),
		"landmarks": _landmarks_map,
		"districts": _districts_map,
		"hydro_mill_anchor": hydro_mill_anchor,
		"waterfall_source_pos": waterfall_source_pos,
		"canal_basin_bounds": canal_basin_bounds,
		"fluid_basins": _fluid_basins,
		"fluid_sources": _fluid_sources,
		"waterwheel_anchors": _waterwheel_anchors,
		"interactables": _interactables,
		"player_spawn": player_spawn,
		"district_spawns": _district_spawns,
		"district_spawn_info": _district_spawn_info,
		"npc_stations": _npc_stations,
		"wilds_anchors": _wilds_anchors,
		"capital_mask_rects": get_capital_mask_rects(),
		"city_dressing": dressing_stats.duplicate(true),
		"hydromill_slice": slice_stats.duplicate(true),
		"stats": stats,
	}
	return _last_layout


func update_streaming(camera_pos: Vector3, quality_tier: String, delta: float) -> void:
	if not quality_tier.strip_edges().is_empty() and quality_tier != _active_quality_tier:
		_apply_quality_tier(quality_tier)

	if _hlod != null and is_instance_valid(_hlod):
		_hlod.update_for_camera(camera_pos)
		for lid_raw: Variant in _landmarks_map.keys():
			var lm: Dictionary = _landmarks_map[lid_raw] as Dictionary
			var lpos: Vector3 = lm.get("pos", Vector3.ZERO) as Vector3
			var dist: float = camera_pos.distance_to(lpos)
			var env: Vector3 = lm.get("envelope_m", Vector3(24.0, 16.0, 24.0)) as Vector3
			var proj_err: float = clampf((maxf(env.x, env.y) / maxf(dist, 8.0)) * 28.0, 0.2, 64.0)
			var ring_state: Dictionary = _hlod.choose_ring(
				proj_err,
				dist,
				{"cell_id": str(lid_raw), "ready": true}
			)
			lm["active_ring"] = int(ring_state.get("active_ring", 0))

	var dt: float = clampf(delta, 0.0, 0.1)
	if dt <= 0.0:
		return
	_stream_clock += dt

	# Animate ONLY decorative/unpowered kinetic parts (e.g. wind vanes, signs, lanterns, armillary).
	# Physical mechanisms (hydro waterwheels, sluice gates, mill gears) NEVER fake-spin from time.
	for kp_raw: Variant in _kinetic_parts:
		if not (kp_raw is Dictionary):
			continue
		var kp: Dictionary = kp_raw as Dictionary
		if bool(kp.get("is_physical", false)):
			continue
		var kp_node_var: Variant = kp.get("node", null)
		if kp_node_var == null or not is_instance_valid(kp_node_var) or not (kp_node_var is Node3D):
			continue
		var kp_node: Node3D = kp_node_var as Node3D
		var mode: String = str(kp.get("mode", "oscillate"))
		var axis: Vector3 = (kp.get("axis", Vector3.UP) as Vector3).normalized()
		var speed: float = float(kp.get("speed_rad_s", 0.35))
		var amp: float = float(kp.get("amplitude_rad", 0.14))
		var phase: float = float(kp.get("phase", 0.0))
		var base_rot: Vector3 = kp.get("base_rotation", Vector3.ZERO) as Vector3

		if mode == "rotate":
			var angle: float = fmod(_stream_clock * speed + phase, TAU)
			kp_node.basis = Basis.from_euler(base_rot) * Basis(axis, angle)
		else:
			var sway: float = sin(_stream_clock * speed + phase) * amp
			kp_node.basis = Basis.from_euler(base_rot) * Basis(axis, sway)


func _apply_quality_tier(quality_tier: String) -> void:
	var norm: String = quality_tier.strip_edges()
	if not QUALITY_LOD_DISTANCES.has(norm):
		norm = "High"
	_active_quality_tier = norm
	if _hlod == null or not is_instance_valid(_hlod):
		return
	var dists: Array = QUALITY_LOD_DISTANCES[norm] as Array
	_hlod.lod0_max_distance = float(dists[0])
	_hlod.lod1_max_distance = float(dists[1])
	_hlod.lod2_max_distance = float(dists[2])
	_hlod.monumental_lod2_max_distance = float(QUALITY_MONUMENTAL_HORIZON_M.get(norm, 1650.0))
	if _city_dresser != null and is_instance_valid(_city_dresser):
		_city_dresser.apply_quality_tier(norm)


func _record_hydrated_placement(
	hres: Dictionary,
	source_counts: Dictionary,
	register_hlod: bool,
	is_monumental: bool = false
) -> void:
	var src: String = str(hres.get("hydrated_from", "fallback"))
	source_counts[src] = int(source_counts.get(src, 0)) + 1

	var node_var: Variant = hres.get("node", null)
	if register_hlod and _hlod != null and node_var is Node3D:
		var bnode: Node3D = node_var as Node3D
		if is_monumental:
			bnode.set_meta("hlod_monumental", true)
		_hlod.register_building(bnode, is_monumental)

	var fcs: Variant = hres.get("fluid_containers", [])
	if fcs is Array:
		for fc: Variant in (fcs as Array):
			_fluid_basins.append(fc)

	var fss: Variant = hres.get("fluid_sources", [])
	if fss is Array:
		for fs_item: Variant in (fss as Array):
			_fluid_sources.append(fs_item)

	var hrs: Variant = hres.get("hydro_rotors", [])
	if hrs is Array:
		for hr: Variant in (hrs as Array):
			_waterwheel_anchors.append(hr)

	var iacts: Variant = hres.get("interactables", [])
	if iacts is Array:
		for it: Variant in (iacts as Array):
			_interactables.append(it)

	var kps: Variant = hres.get("kinetic_parts", [])
	if kps is Array:
		for kp: Variant in (kps as Array):
			_kinetic_parts.append(kp)


func _build_terraced_terrain(
	terraces: Array,
	connectors: Array,
	plan: Dictionary = {}
) -> Dictionary:
	var terrain_body: StaticBody3D = StaticBody3D.new()
	terrain_body.name = "CapitalTerraceBody"
	_terrain_root.add_child(terrain_body)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var exclusions: Array[Dictionary] = _collect_paving_exclusion_rects(plan, connectors)

	var terrace_count: int = 0
	var curb_segment_count: int = 0
	var drain_grate_count: int = 0
	var stair_landing_count: int = 0

	for t_raw: Variant in terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		var tid: String = str(t.get("id", terrace_count))
		var x_min: float = float(t["x_min"])
		var x_max: float = float(t["x_max"])
		var z_min: float = float(t["z_min"])
		var z_max: float = float(t["z_max"])
		var top_y: float = float(t["top_y"])
		var thick: float = maxf(float(t.get("thickness", 8.0)), 2.0)

		var size: Vector3 = Vector3(maxf(x_max - x_min, 1.0), thick, maxf(z_max - z_min, 1.0))
		var center: Vector3 = Vector3((x_min + x_max) * 0.5, top_y - thick * 0.5, (z_min + z_max) * 0.5)

		var col: CollisionShape3D = CollisionShape3D.new()
		col.name = "TerraceCol_%s" % tid
		var box: BoxShape3D = BoxShape3D.new()
		box.size = size
		col.shape = box
		col.position = center
		terrain_body.add_child(col)

		var col_arr: Array = t.get("color", [0.55, 0.52, 0.47]) as Array
		var base_col: Color = Color(float(col_arr[0]), float(col_arr[1]), float(col_arr[2]), 1.0)
		var mat_id: float = _resolve_terrace_shader_mat_id(t)
		_append_terrace_box(st, center, size, base_col, Vector2(mat_id, 0.0))

		if tid == "t2_hydro_canal_bed":
			_append_hydro_canal_masonry(st, terrain_body, x_min, x_max, z_min, z_max, top_y)
		else:
			var detail_counts: Dictionary = _append_terrace_paving_and_accents(
				st,
				t,
				terraces,
				exclusions,
				base_col,
				mat_id
			)
			curb_segment_count += int(detail_counts.get("curbs", 0))
			drain_grate_count += int(detail_counts.get("grates", 0))
		terrace_count += 1

	var connector_count: int = 0
	for c_raw: Variant in connectors:
		if not (c_raw is Dictionary):
			continue
		var c: Dictionary = c_raw as Dictionary
		var p_from: Vector3 = _vec3_from_array(c.get("from", [0.0, 0.0, 0.0]))
		var p_to: Vector3 = _vec3_from_array(c.get("to", [0.0, 0.0, -10.0]))
		var width_m: float = maxf(float(c.get("width_m", 10.0)), 3.0)
		var delta_vec: Vector3 = p_to - p_from
		var ramp_len: float = delta_vec.length()
		if ramp_len < 0.5:
			continue

		var fwd: Vector3 = delta_vec / ramp_len
		var right: Vector3 = fwd.cross(Vector3.UP)
		if right.length_squared() < 1e-6:
			right = Vector3.RIGHT
		else:
			right = right.normalized()
		var up: Vector3 = right.cross(fwd).normalized()

		var ramp_basis: Basis = Basis(right, up, -fwd)
		var ramp_thick: float = 2.4
		var mid: Vector3 = (p_from + p_to) * 0.5 - up * (ramp_thick * 0.5)

		var rcol: CollisionShape3D = CollisionShape3D.new()
		rcol.name = "ConnectorCol_%s" % str(c.get("id", connector_count))
		var rbox: BoxShape3D = BoxShape3D.new()
		rbox.size = Vector3(width_m, ramp_thick, ramp_len + 2.0)
		rcol.shape = rbox
		rcol.transform = Transform3D(ramp_basis, mid)
		terrain_body.add_child(rcol)

		var c_arr: Array = c.get("color", [0.60, 0.57, 0.51]) as Array
		var r_col: Color = Color(float(c_arr[0]), float(c_arr[1]), float(c_arr[2]), 1.0)
		var is_steep_stair: bool = absf(p_to.y - p_from.y) >= 4.0
		var ramp_uv: Vector2 = Vector2(9.0, 0.75) if is_steep_stair else Vector2(5.0, 0.25)
		_append_oriented_box(st, Transform3D(ramp_basis, mid), Vector3(width_m, ramp_thick, ramp_len + 2.0), r_col, ramp_uv)

		# Stepped stone cheek curbs along both sides of connector causeways and stairs
		var curb_col: Color = r_col.darkened(0.14)
		for side_sgn: float in [-1.0, 1.0]:
			var curb_off: Vector3 = right * (side_sgn * (width_m * 0.5 - 0.35)) + up * (ramp_thick * 0.5 + 0.18)
			_append_oriented_box(
				st,
				Transform3D(ramp_basis, mid + curb_off),
				Vector3(0.58, 0.38, ramp_len + 1.4),
				curb_col,
				Vector2(9.0, 0.50)
			)
			curb_segment_count += 1

		# Architectural staircase landing aprons & chamfered corner plinths at bottom and top
		var flat_fwd: Vector3 = Vector3(delta_vec.x, 0.0, delta_vec.z)
		if flat_fwd.length_squared() > 0.01:
			flat_fwd = flat_fwd.normalized()
			var flat_right: Vector3 = flat_fwd.cross(Vector3.UP).normalized()
			var land_basis: Basis = Basis(flat_right, Vector3.UP, -flat_fwd)
			var land_col: Color = r_col.lightened(0.05)
			var plinth_col: Color = r_col.darkened(0.18)
			for end_i: int in range(2):
				var end_pt: Vector3 = p_from if end_i == 0 else p_to
				var out_sgn: float = -1.0 if end_i == 0 else 1.0
				var apron_ctr: Vector3 = end_pt + flat_fwd * (out_sgn * 1.4) + Vector3(0.0, 0.010, 0.0)
				_append_oriented_box(
					st,
					Transform3D(land_basis, apron_ctr),
					Vector3(width_m + 1.2, 0.020, 2.8),
					land_col,
					Vector2(9.0, 0.75)
				)
				for side_sgn: float in [-1.0, 1.0]:
					var plinth_ctr: Vector3 = end_pt + flat_fwd * (out_sgn * 1.1) + flat_right * (side_sgn * (width_m * 0.5 + 0.38)) + Vector3(0.0, 0.44, 0.0)
					_append_oriented_box(
						st,
						Transform3D(land_basis, plinth_ctr),
						Vector3(0.95, 0.88, 0.95),
						plinth_col,
						Vector2(9.0, 0.50)
					)
				stair_landing_count += 1
		connector_count += 1

	st.generate_normals()
	var terrain_mesh: ArrayMesh = st.commit()
	var terrain_mi: MeshInstance3D = MeshInstance3D.new()
	terrain_mi.name = "CapitalTerraceMesh"
	terrain_mi.mesh = terrain_mesh

	var cobble_shader_active: bool = false
	var loaded_shader: Shader = null
	if ResourceLoader.exists(CAPITAL_COBBLE_SHADER_PATH):
		var sh_res: Resource = ResourceLoader.load(CAPITAL_COBBLE_SHADER_PATH)
		if sh_res is Shader:
			loaded_shader = sh_res as Shader
	if loaded_shader != null:
		var smat: ShaderMaterial = ShaderMaterial.new()
		smat.shader = loaded_shader
		smat.set_shader_parameter("relief_strength", 1.10)
		smat.set_shader_parameter("mortar_depth", 0.70)
		smat.set_shader_parameter("moss_intensity", 0.88)
		smat.set_shader_parameter("wheel_rut_strength", 0.75)
		terrain_mi.material_override = smat
		_terrace_shader_mat = smat
		cobble_shader_active = true
	else:
		var terrain_mat: StandardMaterial3D = StandardMaterial3D.new()
		terrain_mat.vertex_color_use_as_albedo = true
		terrain_mat.roughness = 0.88
		terrain_mi.material_override = terrain_mat
	_terrain_root.add_child(terrain_mi)

	return {
		"terrace_count": terrace_count,
		"connector_count": connector_count,
		"curb_segment_count": curb_segment_count,
		"drain_grate_count": drain_grate_count,
		"stair_landing_count": stair_landing_count,
		"cobble_shader_active": cobble_shader_active,
	}


func _resolve_terrace_shader_mat_id(t: Dictionary) -> float:
	var tid: String = str(t.get("id", ""))
	if tid == "t2_hydro_canal_bed":
		return 8.0
	var zone_id: String = str(t.get("zone_id", ""))
	match zone_id:
		"Zone A":
			return 1.0
		"Zone B":
			return 2.0
		"Zone C":
			return 3.0
		"Zone D":
			return 4.0
		"Zone E":
			return 5.0
		"Zone F":
			return 6.0
		"Zone W":
			return 7.0
		_:
			return 4.0


func _append_hydro_canal_masonry(
	st: SurfaceTool,
	terrain_body: StaticBody3D,
	x_min: float,
	x_max: float,
	z_min: float,
	z_max: float,
	bed_y: float
) -> void:
	# Seals the canal mouth seam at z=-496 (and north head at z=-544) with solid
	# overlapping stone abutment sills, cheek walls, and bed overlap skirt.
	var deck_y: float = 34.0
	var cheek_col: Color = Color(0.41, 0.39, 0.36, 1.0)
	var sill_col: Color = Color(0.45, 0.43, 0.39, 1.0)
	var bed_skirt_col: Color = Color(0.35, 0.34, 0.32, 1.0)

	# 1. Overlapping dry stone canal floor skirt closing edge seams on all 4 sides
	var skirt_sz: Vector3 = Vector3((x_max - x_min) + 1.8, 1.4, (z_max - z_min) + 1.8)
	var skirt_ctr: Vector3 = Vector3((x_min + x_max) * 0.5, bed_y - 0.68, (z_min + z_max) * 0.5)
	_append_terrace_box(st, skirt_ctr, skirt_sz, bed_skirt_col, Vector2(8.0, 0.0))

	# 2. South abutment sill bulkhead closing the south mouth at z = z_max (-496)
	var south_h: float = (deck_y + 0.35) - (bed_y - 1.2)
	var south_sz: Vector3 = Vector3((x_max - x_min) + 2.8, south_h, 2.6)
	var south_ctr: Vector3 = Vector3((x_min + x_max) * 0.5, (bed_y - 1.2) + south_h * 0.5, z_max + 0.35)
	_append_terrace_box(st, south_ctr, south_sz, sill_col, Vector2(8.0, 0.0))
	_add_static_box_collider(terrain_body, "CanalSouthAbutmentSill", south_ctr, south_sz)

	# 3. North abutment sill bulkhead at z = z_min (-544)
	var north_ctr: Vector3 = Vector3((x_min + x_max) * 0.5, (bed_y - 1.2) + south_h * 0.5, z_min - 0.35)
	_append_terrace_box(st, north_ctr, south_sz, sill_col, Vector2(8.0, 0.0))
	_add_static_box_collider(terrain_body, "CanalNorthAbutmentSill", north_ctr, south_sz)

	# 4. West canal cheek walls (split around z=-520 canal bridge opening)
	var cheek_h: float = (deck_y + 0.48) - (bed_y - 1.0)
	var cheek_y: float = (bed_y - 1.0) + cheek_h * 0.5
	var west_segments: Array = [
		[z_min - 0.8, -523.5],
		[-516.5, z_max + 0.8],
	]
	for seg_idx: int in range(west_segments.size()):
		var seg: Array = west_segments[seg_idx] as Array
		var sz_len: float = float(seg[1]) - float(seg[0])
		if sz_len <= 0.5:
			continue
		var w_sz: Vector3 = Vector3(1.8, cheek_h, sz_len)
		var w_ctr: Vector3 = Vector3(x_min - 0.35, cheek_y, (float(seg[0]) + float(seg[1])) * 0.5)
		_append_terrace_box(st, w_ctr, w_sz, cheek_col, Vector2(8.0, 0.0))
		_add_static_box_collider(terrain_body, "CanalWestCheek_%d" % seg_idx, w_ctr, w_sz)

	# 5. East canal masonry liner overlapping east terrace edge
	var east_h: float = (deck_y + 0.08) - (bed_y - 1.0)
	var east_sz: Vector3 = Vector3(1.8, east_h, (z_max - z_min) + 1.8)
	var east_ctr: Vector3 = Vector3(x_max + 0.35, (bed_y - 1.0) + east_h * 0.5, (z_min + z_max) * 0.5)
	_append_terrace_box(st, east_ctr, east_sz, cheek_col, Vector2(8.0, 0.0))
	_add_static_box_collider(terrain_body, "CanalEastCheek", east_ctr, east_sz)


func _add_static_box_collider(body: StaticBody3D, col_name: String, center: Vector3, size: Vector3) -> void:
	var cs: CollisionShape3D = CollisionShape3D.new()
	cs.name = col_name
	var bs: BoxShape3D = BoxShape3D.new()
	bs.size = size
	cs.shape = bs
	cs.position = center
	body.add_child(cs)


func _collect_paving_exclusion_rects(plan: Dictionary, connectors: Array) -> Array[Dictionary]:
	var rects: Array[Dictionary] = []
	for lm_raw: Variant in (plan.get("landmarks", []) as Array):
		if lm_raw is Dictionary:
			var lm: Dictionary = lm_raw as Dictionary
			var p: Vector3 = _vec3_from_array(lm.get("godot_pos", [0.0, 0.0, 0.0]))
			var e: Vector3 = _vec3_from_array(lm.get("envelope_m", [24.0, 16.0, 24.0]))
			rects.append({"x0": p.x - e.x * 0.5 - 3.5, "x1": p.x + e.x * 0.5 + 3.5, "z0": p.z - e.z * 0.5 - 3.5, "z1": p.z + e.z * 0.5 + 3.5, "y": p.y})
	for k_raw: Variant in (plan.get("kit_placements", []) as Array):
		if k_raw is Dictionary:
			var k: Dictionary = k_raw as Dictionary
			var p: Vector3 = _vec3_from_array(k.get("pos", [0.0, 0.0, 0.0]))
			var s: Vector3 = _vec3_from_array(k.get("size_m", [16.0, 12.0, 12.0]))
			var r: float = maxf(s.x, s.z) * 0.5 + 3.0
			rects.append({"x0": p.x - r, "x1": p.x + r, "z0": p.z - r, "z1": p.z + r, "y": p.y})
	for b_raw: Variant in (plan.get("v1_buildings", []) as Array):
		if b_raw is Dictionary:
			var b: Dictionary = b_raw as Dictionary
			var p: Vector3 = _vec3_from_array(b.get("pos", [0.0, 0.0, 0.0]))
			var s: Vector3 = _vec3_from_array(b.get("size_m", [12.0, 9.0, 10.0]))
			var r: float = maxf(s.x, s.z) * 0.5 + 3.0
			rects.append({"x0": p.x - r, "x1": p.x + r, "z0": p.z - r, "z1": p.z + r, "y": p.y})
	var spawns: Dictionary = plan.get("district_spawns", {}) as Dictionary
	for sk_raw: Variant in spawns.keys():
		var sd: Variant = spawns[sk_raw]
		if sd is Dictionary:
			var p: Vector3 = _vec3_from_array((sd as Dictionary).get("pos", [0.0, 0.0, 0.0]))
			rects.append({"x0": p.x - 8.0, "x1": p.x + 8.0, "z0": p.z - 8.0, "z1": p.z + 8.0, "y": p.y})
	var hf: Dictionary = plan.get("hydro_mill_focal", {}) as Dictionary
	if hf.has("anchor"):
		var ha: Vector3 = _vec3_from_array(hf["anchor"])
		rects.append({"x0": ha.x - 9.0, "x1": ha.x + 9.0, "z0": ha.z - 8.0, "z1": ha.z + 8.0, "y": ha.y})
	for n_raw: Variant in (plan.get("npc_stations", []) as Array):
		if n_raw is Dictionary:
			var p: Vector3 = _vec3_from_array((n_raw as Dictionary).get("pos", [0.0, 0.0, 0.0]))
			rects.append({"x0": p.x - 4.0, "x1": p.x + 4.0, "z0": p.z - 4.0, "z1": p.z + 4.0, "y": p.y})
	for c_raw: Variant in connectors:
		if c_raw is Dictionary:
			var c: Dictionary = c_raw as Dictionary
			var pf: Vector3 = _vec3_from_array(c.get("from", [0.0, 0.0, 0.0]))
			var pt: Vector3 = _vec3_from_array(c.get("to", [0.0, 0.0, 0.0]))
			var hw: float = maxf(float(c.get("width_m", 10.0)) * 0.5 + 4.0, 8.0)
			rects.append({"x0": pf.x - hw, "x1": pf.x + hw, "z0": pf.z - hw, "z1": pf.z + hw, "y": pf.y})
			rects.append({"x0": pt.x - hw, "x1": pt.x + hw, "z0": pt.z - hw, "z1": pt.z + hw, "y": pt.y})
	return rects


func _point_in_exclusion(px: float, pz: float, py: float, exclusions: Array[Dictionary], extra_pad: float = 0.0) -> bool:
	for r: Dictionary in exclusions:
		if absf(py - float(r["y"])) > 10.0:
			continue
		if (
			px >= float(r["x0"]) - extra_pad
			and px <= float(r["x1"]) + extra_pad
			and pz >= float(r["z0"]) - extra_pad
			and pz <= float(r["z1"]) + extra_pad
		):
			return true
	return false


func _append_terrace_paving_and_accents(
	st: SurfaceTool,
	t: Dictionary,
	all_terraces: Array,
	exclusions: Array[Dictionary],
	base_col: Color,
	mat_id: float
) -> Dictionary:
	var tid: String = str(t.get("id", ""))
	if tid == "seabed_harbor_basin":
		return {"curbs": 0, "grates": 0}

	var x_min: float = float(t["x_min"])
	var x_max: float = float(t["x_max"])
	var z_min: float = float(t["z_min"])
	var z_max: float = float(t["z_max"])
	var top_y: float = float(t["top_y"])
	var span_x: float = x_max - x_min
	var span_z: float = z_max - z_min
	if span_x < 12.0 or span_z < 12.0:
		return {"curbs": 0, "grates": 0}

	var zone_id: String = str(t.get("zone_id", ""))
	var curbs_added: int = 0
	var grates_added: int = 0

	# Wilds plateaus get natural meadow/earth trail inlays rather than urban stone curbs.
	if zone_id == "Zone W":
		var trail_col: Color = Color(0.42, 0.39, 0.30, 1.0)
		var patch_col: Color = base_col.lightened(0.08)
		var dark_patch: Color = base_col.darkened(0.08)
		var cx: float = (x_min + x_max) * 0.5
		var cz: float = (z_min + z_max) * 0.5
		_append_flat_inlay_quad(st, cx - 5.0, cx + 5.0, z_min + 10.0, z_max - 10.0, top_y + 0.008, trail_col, Vector2(7.0, 0.25))
		_append_flat_inlay_quad(st, x_min + 14.0, x_max - 14.0, cz - 4.0, cz + 4.0, top_y + 0.008, trail_col, Vector2(7.0, 0.25))
		for gx: int in range(int(x_min) + 24, int(x_max) - 24, 48):
			for gz: int in range(int(z_min) + 24, int(z_max) - 24, 48):
				var pcol: Color = patch_col if ((gx + gz) % 96 == 0) else dark_patch
				_append_flat_inlay_quad(st, float(gx) - 10.0, float(gx) + 10.0, float(gz) - 10.0, float(gz) + 10.0, top_y + 0.006, pcol, Vector2(7.0, 0.0))
		return {"curbs": 0, "grates": 0}

	# Urban stone terraces: flat paving inlays stay strictly <= +0.011m (below +0.025m building lift!)
	var rim_col: Color = base_col.darkened(0.11)
	var inlay_light: Color = base_col.lightened(0.06)
	var inlay_warm: Color = base_col.lerp(Color(0.68, 0.63, 0.54, 1.0), 0.25)
	var avenue_col: Color = base_col.darkened(0.06)
	var curb_stone_col: Color = base_col.lightened(0.09)
	var gutter_col: Color = base_col.darkened(0.18)
	var grate_col: Color = Color(0.20, 0.21, 0.23, 1.0)
	var curb_w: float = minf(2.4, minf(span_x, span_z) * 0.12)
	var y_rim: float = top_y + 0.007
	var y_inlay: float = top_y + 0.009

	# 1. Cut-stone border coping strips around all 4 terrace perimeters
	var rim_uv: Vector2 = Vector2(9.0, 0.50)
	_append_flat_inlay_quad(st, x_min + 0.4, x_max - 0.4, z_min + 0.4, z_min + curb_w, y_rim, rim_col, rim_uv)
	_append_flat_inlay_quad(st, x_min + 0.4, x_max - 0.4, z_max - curb_w, z_max - 0.4, y_rim, rim_col, rim_uv)
	_append_flat_inlay_quad(st, x_min + 0.4, x_min + curb_w, z_min + curb_w, z_max - curb_w, y_rim, rim_col, rim_uv)
	_append_flat_inlay_quad(st, x_max - curb_w, x_max - 0.4, z_min + curb_w, z_max - curb_w, y_rim, rim_col, rim_uv)

	# 2. Main cross-terrace stone avenues (wheel-rut role=0.25) + stepped sidewalk curbs + drainage grates + plaza edging steps
	var mid_x: float = (x_min + x_max) * 0.5
	var mid_z: float = (z_min + z_max) * 0.5
	if span_x >= 48.0 and span_z >= 48.0:
		var road_uv: Vector2 = Vector2(mat_id, 0.25)
		_append_flat_inlay_quad(st, x_min + curb_w + 1.0, x_max - curb_w - 1.0, mid_z - 5.0, mid_z + 5.0, y_inlay, avenue_col, road_uv)
		_append_flat_inlay_quad(st, mid_x - 5.0, mid_x + 5.0, z_min + curb_w + 1.0, z_max - curb_w - 1.0, y_inlay, avenue_col, road_uv)

		# Recessed cobble rain gutters lining East-West avenue edges
		for side: float in [-1.0, 1.0]:
			var gz0: float = mid_z + side * 4.95 - (0.30 if side > 0.0 else 0.25)
			var gz1: float = gz0 + 0.55
			_append_flat_inlay_quad(st, x_min + curb_w + 2.0, x_max - curb_w - 2.0, gz0, gz1, top_y + 0.010, gutter_col, Vector2(mat_id, 0.25))

		# Stepped stone sidewalk curbs (+0.13m tactile elevation) & inlaid cast-iron drainage grates
		var plaza_hx: float = minf(span_x * 0.24, 42.0)
		var plaza_hz: float = minf(span_z * 0.24, 34.0)
		var seg_x: float = x_min + curb_w + 8.0
		var seg_idx: int = 0
		while seg_x + 12.0 <= x_max - curb_w - 8.0:
			var seg_cx: float = seg_x + 6.0
			# Keep central plaza intersection wide open for pedestrian flow
			if absf(seg_cx - mid_x) > 11.0:
				for side: float in [-1.0, 1.0]:
					var curb_z: float = mid_z + side * 5.65
					if not _point_in_exclusion(seg_cx, curb_z, top_y, exclusions, 3.0):
						# Raised stepped sidewalk kerb + raised pedestrian walk-band
						_append_terrace_box(st, Vector3(seg_cx, top_y + 0.065, curb_z), Vector3(11.2, 0.13, 0.62), curb_stone_col, Vector2(9.0, 0.50))
						_append_terrace_box(st, Vector3(seg_cx, top_y + 0.050, curb_z + side * 1.15), Vector3(11.0, 0.10, 1.70), inlay_light, Vector2(mat_id, 0.50))
						curbs_added += 1
						# Inlaid cast-iron storm drainage grate recessed beside the kerb
						if seg_idx % 2 == 0:
							var grate_z: float = mid_z + side * 4.95
							_append_flat_inlay_quad(st, seg_cx - 0.55, seg_cx + 0.55, grate_z - 0.35, grate_z + 0.35, top_y + 0.011, grate_col, Vector2(10.0, 1.0))
							grates_added += 1
			seg_x += 18.0
			seg_idx += 1

		# Central courtyard stone inlay carpet + stepped 2-tier plaza edging plinths
		_append_flat_inlay_quad(st, mid_x - plaza_hx, mid_x + plaza_hx, mid_z - plaza_hz, mid_z + plaza_hz, top_y + 0.006, inlay_warm, Vector2(mat_id, 0.0))
		_append_flat_inlay_quad(st, mid_x - plaza_hx + 2.2, mid_x + plaza_hx - 2.2, mid_z - plaza_hz + 2.2, mid_z + plaza_hz - 2.2, top_y + 0.008, inlay_light, Vector2(mat_id, 0.0))
		if plaza_hx >= 18.0 and plaza_hz >= 16.0:
			for s_sgn: float in [-1.0, 1.0]:
				var edge_z_p: float = mid_z + s_sgn * (plaza_hz - 0.8)
				for q_sgn: float in [-1.0, 1.0]:
					var qx: float = mid_x + q_sgn * (plaza_hx * 0.56)
					var qlen: float = maxf(plaza_hx * 0.62, 6.0)
					if not _point_in_exclusion(qx, edge_z_p, top_y, exclusions, 3.0):
						# 2-step architectural plaza edging riser
						_append_terrace_box(st, Vector3(qx, top_y + 0.055, edge_z_p), Vector3(qlen, 0.11, 1.35), curb_stone_col, Vector2(9.0, 0.50))
						_append_terrace_box(st, Vector3(qx, top_y + 0.125, edge_z_p + s_sgn * 0.25), Vector3(qlen - 0.8, 0.10, 0.68), rim_col, Vector2(9.0, 0.50))
						curbs_added += 1

	# 3. Rhythmic ashlar paver bays across broad terraces so zero huge monochrome slabs remain
	if span_x >= 60.0 and span_z >= 40.0:
		var bay: float = 36.0 if span_x >= 200.0 else 24.0
		var x_cur: float = x_min + curb_w + 6.0
		var col_idx: int = 0
		while x_cur + bay * 0.65 < x_max - curb_w - 4.0:
			var z_cur: float = z_min + curb_w + 6.0
			var row_idx: int = 0
			while z_cur + bay * 0.65 < z_max - curb_w - 4.0:
				var pcol: Color = inlay_light if ((col_idx + row_idx) % 2 == 0) else base_col.darkened(0.045)
				_append_flat_inlay_quad(st, x_cur, x_cur + bay * 0.56, z_cur, z_cur + bay * 0.56, top_y + 0.005, pcol, Vector2(mat_id, 0.0))
				z_cur += bay
				row_idx += 1
			x_cur += bay
			col_idx += 1

	# 4. Architectural cut-stone parapet walls & merlons along exposed terrace drop-offs
	# (All street lanterns, bollards, planters, and street furniture are now real catalog props
	# placed by SeedCityDresser — zero hardcoded 4-box fake lanterns or 2-box fake planters!)
	if top_y >= 2.0 and span_x >= 32.0 and span_z >= 32.0:
		var parapet_col: Color = base_col.darkened(0.16)
		var merlon_col: Color = base_col.darkened(0.10)
		for edge_z: float in [z_max - 0.55, z_min + 0.55]:
			var probe_z: float = z_max + 2.0 if edge_z > mid_z else z_min - 2.0
			var x_pos: float = x_min + 8.0
			while x_pos <= x_max - 8.0:
				if not _has_higher_or_equal_terrace(x_pos, probe_z, top_y, all_terraces) and not _point_in_exclusion(x_pos, edge_z, top_y, exclusions, 3.0):
					_append_terrace_box(st, Vector3(x_pos, top_y + 0.38, edge_z), Vector3(11.0, 0.76, 0.72), parapet_col, Vector2(9.0, 0.50))
					_append_terrace_box(st, Vector3(x_pos - 5.4, top_y + 0.56, edge_z), Vector3(1.1, 1.12, 0.96), merlon_col, Vector2(9.0, 0.50))
					curbs_added += 1
				x_pos += 18.0

	return {"curbs": curbs_added, "grates": grates_added}


func _has_higher_or_equal_terrace(px: float, pz: float, ref_y: float, all_terraces: Array) -> bool:
	for t_raw: Variant in all_terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		if (
			px >= float(t["x_min"]) - 0.5
			and px <= float(t["x_max"]) + 0.5
			and pz >= float(t["z_min"]) - 0.5
			and pz <= float(t["z_max"]) + 0.5
		):
			if float(t["top_y"]) >= ref_y - 0.5:
				return true
	return false


func _append_flat_inlay_quad(
	st: SurfaceTool,
	x0: float,
	x1: float,
	z0: float,
	z1: float,
	y: float,
	col: Color,
	uv_tag: Vector2 = Vector2.ZERO
) -> void:
	if x1 <= x0 + 0.05 or z1 <= z0 + 0.05:
		return
	var p011: Vector3 = Vector3(x0, y, z1)
	var p111: Vector3 = Vector3(x1, y, z1)
	var p110: Vector3 = Vector3(x1, y, z0)
	var p010: Vector3 = Vector3(x0, y, z0)
	_emit_quad(st, p011, p111, p110, p010, col, uv_tag)


func _append_terrace_box(st: SurfaceTool, center: Vector3, size: Vector3, top_col: Color, uv_tag: Vector2 = Vector2.ZERO) -> void:
	_append_oriented_box(st, Transform3D(Basis.IDENTITY, center), size, top_col, uv_tag)


func _append_oriented_box(st: SurfaceTool, xform: Transform3D, size: Vector3, top_col: Color, uv_tag: Vector2 = Vector2.ZERO) -> void:
	var h: Vector3 = size * 0.5
	var p000: Vector3 = xform * Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = xform * Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = xform * Vector3(-h.x, h.y, -h.z)
	var p011: Vector3 = xform * Vector3(-h.x, h.y, h.z)
	var p100: Vector3 = xform * Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = xform * Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = xform * Vector3(h.x, h.y, -h.z)
	var p111: Vector3 = xform * Vector3(h.x, h.y, h.z)

	var wall_col: Color = top_col.darkened(0.22)
	var dark_wall: Color = top_col.darkened(0.30)

	_emit_quad(st, p011, p111, p110, p010, top_col, uv_tag)
	_emit_quad(st, p000, p100, p101, p001, dark_wall, uv_tag)
	_emit_quad(st, p001, p101, p111, p011, wall_col, uv_tag)
	_emit_quad(st, p100, p000, p010, p110, dark_wall, uv_tag)
	_emit_quad(st, p101, p100, p110, p111, wall_col.darkened(0.05), uv_tag)
	_emit_quad(st, p000, p001, p011, p010, dark_wall, uv_tag)


func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color, uv_tag: Vector2 = Vector2.ZERO) -> void:
	# Clockwise front-face winding + flat shading (-1 smooth group) for crisp Godot 4 outward normals.
	st.set_smooth_group(-1)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(a)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(c)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(b)

	st.set_smooth_group(-1)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(a)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(d)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(c)


func _vec3_from_array(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var arr: Array = raw as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	elif raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
	return Vector3.ZERO
