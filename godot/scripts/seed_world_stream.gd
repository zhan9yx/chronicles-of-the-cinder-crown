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

const QUALITY_LOD_DISTANCES: Dictionary = {
	"Low": [40.0, 110.0, 280.0],
	"Medium": [56.0, 160.0, 420.0],
	"High": [72.0, 220.0, 650.0],
	"Ultra": [110.0, 320.0, 1100.0],
}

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


func get_district_spawn(district_id: String) -> Vector3:
	if _district_spawns.has(district_id):
		return _district_spawns[district_id] as Vector3
	return _district_spawns.get("hydro_mill", Vector3(-292.0, 34.0, -504.0)) as Vector3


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

	# 1. Build true-scale terraced Jolt ground & continuous walkable ramps/stairs/bridges
	_terraces_cache = (plan.get("terraces", []) as Array).duplicate(true)
	_connectors_cache = (plan.get("connectors", []) as Array).duplicate(true)
	var terrain_stats: Dictionary = _build_terraced_terrain(_terraces_cache, _connectors_cache)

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

	var player_spawn: Vector3 = _vec3_from_array(plan.get("player_spawn", [-292.0, 34.0, -504.0]))
	if not _district_spawns.has("hydro_mill"):
		_district_spawns["hydro_mill"] = player_spawn

	# 3. Extract Hydro-Mill focal coordinates & canal bounds
	var hydro_focal: Dictionary = plan.get("hydro_mill_focal", {}) as Dictionary
	var hydro_mill_anchor: Vector3 = _vec3_from_array(hydro_focal.get("anchor", [-312.0, 34.0, -520.0]))
	var waterfall_source_pos: Vector3 = _vec3_from_array(hydro_focal.get("waterfall_source_pos", [-327.0, 44.5, -536.0]))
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
		var xform: Transform3D = Transform3D(Basis.IDENTITY, pos)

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
		_record_hydrated_placement(hres, source_counts, true)
		var lnode: Node3D = hres.get("node", null) as Node3D
		_landmarks_map[lid] = {
			"id": lid,
			"entry_id": entry_id,
			"name_en": str(lm.get("name_en", lid)),
			"name_zh": str(lm.get("name_zh", lid)),
			"zone_id": str(lm.get("zone_id", "")),
			"tier_id": str(lm.get("tier_id", "")),
			"pos": pos,
			"envelope_m": env_size,
			"kits": lm.get("kits", []),
			"interior_depth": str(lm.get("interior_depth", "PARTIAL_INTERIOR")),
			"hydrated_from": str(hres.get("hydrated_from", "fallback")),
			"node": lnode,
			"active_ring": 0,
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
		var xform: Transform3D = Transform3D(Basis(Vector3.UP, rot_y), pos)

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
		_record_hydrated_placement(hres, source_counts, true)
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
		var xform: Transform3D = Transform3D(Basis(Vector3.UP, rot_y), pos)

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
		_record_hydrated_placement(hres, source_counts, true)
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
		"prop_count": props_count,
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


func _record_hydrated_placement(
	hres: Dictionary,
	source_counts: Dictionary,
	register_hlod: bool
) -> void:
	var src: String = str(hres.get("hydrated_from", "fallback"))
	source_counts[src] = int(source_counts.get(src, 0)) + 1

	var node_var: Variant = hres.get("node", null)
	if register_hlod and _hlod != null and node_var is Node3D:
		_hlod.register_building(node_var as Node3D)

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


func _build_terraced_terrain(terraces: Array, connectors: Array) -> Dictionary:
	var terrain_body: StaticBody3D = StaticBody3D.new()
	terrain_body.name = "CapitalTerraceBody"
	_terrain_root.add_child(terrain_body)

	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var terrace_count: int = 0
	for t_raw: Variant in terraces:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		var x_min: float = float(t["x_min"])
		var x_max: float = float(t["x_max"])
		var z_min: float = float(t["z_min"])
		var z_max: float = float(t["z_max"])
		var top_y: float = float(t["top_y"])
		var thick: float = maxf(float(t.get("thickness", 8.0)), 2.0)

		var size: Vector3 = Vector3(maxf(x_max - x_min, 1.0), thick, maxf(z_max - z_min, 1.0))
		var center: Vector3 = Vector3((x_min + x_max) * 0.5, top_y - thick * 0.5, (z_min + z_max) * 0.5)

		var col: CollisionShape3D = CollisionShape3D.new()
		col.name = "TerraceCol_%s" % str(t.get("id", terrace_count))
		var box: BoxShape3D = BoxShape3D.new()
		box.size = size
		col.shape = box
		col.position = center
		terrain_body.add_child(col)

		var col_arr: Array = t.get("color", [0.55, 0.52, 0.47]) as Array
		var base_col: Color = Color(float(col_arr[0]), float(col_arr[1]), float(col_arr[2]), 1.0)
		_append_terrace_box(st, center, size, base_col)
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
		_append_oriented_box(st, Transform3D(ramp_basis, mid), Vector3(width_m, ramp_thick, ramp_len + 2.0), r_col)
		connector_count += 1

	st.generate_normals()
	var terrain_mesh: ArrayMesh = st.commit()
	var terrain_mi: MeshInstance3D = MeshInstance3D.new()
	terrain_mi.name = "CapitalTerraceMesh"
	terrain_mi.mesh = terrain_mesh
	var terrain_mat: StandardMaterial3D = StandardMaterial3D.new()
	terrain_mat.vertex_color_use_as_albedo = true
	terrain_mat.roughness = 0.88
	terrain_mi.material_override = terrain_mat
	_terrain_root.add_child(terrain_mi)

	return {
		"terrace_count": terrace_count,
		"connector_count": connector_count,
	}


func _append_terrace_box(st: SurfaceTool, center: Vector3, size: Vector3, top_col: Color) -> void:
	_append_oriented_box(st, Transform3D(Basis.IDENTITY, center), size, top_col)


func _append_oriented_box(st: SurfaceTool, xform: Transform3D, size: Vector3, top_col: Color) -> void:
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

	_emit_quad(st, p011, p111, p110, p010, top_col)
	_emit_quad(st, p000, p100, p101, p001, dark_wall)
	_emit_quad(st, p001, p101, p111, p011, wall_col)
	_emit_quad(st, p100, p000, p010, p110, dark_wall)
	_emit_quad(st, p101, p100, p110, p111, wall_col.darkened(0.05))
	_emit_quad(st, p000, p001, p011, p010, dark_wall)


func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(b)
	st.set_color(col)
	st.add_vertex(c)

	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(c)
	st.set_color(col)
	st.add_vertex(d)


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
