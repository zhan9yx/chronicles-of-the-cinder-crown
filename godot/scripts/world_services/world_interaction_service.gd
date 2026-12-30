class_name WorldInteractionService
extends "res://scripts/world_services/world_service_base.gd"

## Service 8/11: Proximity magnet focus (including M2-08 Capital + Town precinct
## interactables), interactive doors, loot chests, hydro-mill sluice/bucket/trough
## actions, dungeon transition triggers, M3-09 SeedFluidExchangeNode, and
## M3-10 SeedTerrainEditsNode hooks (with graceful pure-script fallbacks).

const LocalGeometry = preload("res://scripts/seed_local_geometry.gd")
const SeedVesselFillSpineScript = preload("res://scripts/seed_vessel_fill_spine.gd")
const StatusVfxPresenterScript = preload("res://scripts/seed_status_vfx_presenter.gd")
const TRACK_B7_DUNGEON_DELVE_PATH: String = "res://scripts/seed_dungeon_delve_runtime.gd"
const SEED_SURFACE_SHADER_PATH: String = "res://shaders/seed_surface.gdshader"

# BotW Environmental Chemistry Ecology (Bounded Deterministic Simulation Constants)
const CHEM_MAX_ACTIVE_CELLS: int = 64
const CHEM_MAX_REGISTERED_CELLS: int = 512
const CHEM_RAIN_DOUSE_THRESHOLD_01: float = 0.2
const CHEM_MAX_SHOCK_HOPS: int = 12
const CHEM_FIRE_VESSEL_HEAT_RADIUS_M: float = 3.2
const CHEM_FIRE_ENTITY_IGNITE_RADIUS_M: float = 2.4
const CHEM_VESSEL_DOUSE_RADIUS_M: float = 3.2
const CHEM_DEFAULT_LINK_RADIUS_M: float = 2.6
const CHEM_FROST_FULL_THICKNESS_M: float = 0.05

const SLUICE_LOCAL_X: float = -1.33
const SLUICE_LOCAL_Z: float = 0.0
const BUCKET_BENCH_LOCAL_POS: Vector3 = Vector3(2.40, 0.0, 1.56)
const BUCKET_BENCH_HEIGHT_M: float = 0.56
const BUCKET_BENCH_SIZE: Vector3 = Vector3(1.24, 0.56, 0.84)
const BUCKET_WATERFALL_LOCAL_POS: Vector3 = Vector3(-0.42, 0.92, 0.0)
const BUCKET_CARRY_LOCAL_POS: Vector3 = Vector3(2.35, 1.72, 0.98)

# M1-11 canonical state keys
var _door_states: Dictionary = {} # door_id -> bool(is_open)
var _opened_chests: PackedStringArray = PackedStringArray()
var _sluice_open: bool = false
var _focused_target_id: String = ""
var _interaction_count: int = 0

# M3-09 SeedFluidExchangeNode + M3-10 SeedTerrainEditsNode (strictly untyped)
var _fluid_exchange_node: Node = null
var _owns_fluid_exchange_node: bool = false
var _terrain_edits_node: Node = null
var _owns_terrain_edits_node: bool = false
var _staged_edit_meta_by_token: Dictionary = {}
var _fallback_terrain_edit_tokens: Dictionary = {}
var _fallback_terrain_next_token: int = 1

# WP-MATTER Single Authoritative Composable Vessel & Matter Fill Spine
var _vessel_fill_spine: SeedVesselFillSpineScript = null
var _owns_vessel_fill_spine: bool = false
var _station_vessel_records: Dictionary = {} # vessel_id -> canonical recipe/matter/fill/temp snapshot
var _station_vessel_hosts: Dictionary = {} # vessel_id -> Node3D shell host owned under _vessel_fill_spine

# Single-owner world interaction, hydro-mill, doors/chests & dungeon delve state
var _dungeon_delve: Node = null
var _using_track_b7_dungeon: bool = false
var _last_macro_summary: Dictionary = {}
var _interactive_doors: Dictionary = {}
var _interactive_chests: Dictionary = {}
var _interaction_ray: InteractionRay = null

var _dynamic_crates: Array[RigidBody3D] = []
var _sluice_closed_y: float = 6.52
var _sluice_open_y: float = 7.45
var _last_wheel_work_j: float = 0.0
var _pending_hydro_work_j: float = 0.0
var _total_hydro_work_j: float = 0.0
var _flour_progress: float = 0.0
var _trough_water_body: Node3D = null
var _trough_water_mesh: MeshInstance3D = null
var _trough_water_mat: ShaderMaterial = null
var _last_rust_mill_state: Dictionary = {}
var _last_rust_mill_total_flour: int = 0
var _mpm_spawn_accum: float = 0.0
var _mpm_particle_cursor: int = 0
var _spray_vfx_timer: float = 0.0
var _weather_vfx_timer: float = 0.0

# BotW Environmental Chemistry Field (bounded active frontier + vessel/VFX bridge)
var _chem_cells: Dictionary = {} # cell_id -> surface cell dict
var _chem_neighbors: Dictionary = {} # cell_id -> sorted Array[String]
var _chem_active_frontier: Array[String] = [] # bounded <= CHEM_MAX_ACTIVE_CELLS
var _chem_rain_intensity_01: float = 0.0
var _chem_step_count: int = 0
var _chem_total_reactions: int = 0
var _chem_last_events: Array[Dictionary] = []
var _chem_vfx_host_override: Node = null
var _chem_presenter_fallback: StatusVfxPresenterScript = null
var _owns_chem_presenter_fallback: bool = false


func get_service_id() -> StringName:
	return &"world_interaction"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"interaction.door_states",
		"interaction.opened_chests",
		"interaction.sluice_open",
		"interaction.focused_target_id",
	])


func get_dependencies() -> PackedStringArray:
	return PackedStringArray(["world_streaming", "world_quest", "world_combat"])


# ------------------------------------------------------------------------------
# M3-09 SeedFluidExchangeNode API (with graceful pure-script fallback)
# ------------------------------------------------------------------------------

func has_native_fluid_exchange() -> bool:
	return _fluid_exchange_node != null and is_instance_valid(_fluid_exchange_node)


func get_fluid_exchange_node() -> Node:
	return _fluid_exchange_node


# ------------------------------------------------------------------------------
# WP-MATTER Composable Vessel & Matter Fill Spine API (Live-Reachable Single Owner)
# ------------------------------------------------------------------------------

func get_vessel_fill_spine() -> SeedVesselFillSpineScript:
	return _vessel_fill_spine


func ensure_vessel_fill_spine() -> SeedVesselFillSpineScript:
	if _vessel_fill_spine != null and is_instance_valid(_vessel_fill_spine):
		var w_existing: Variant = _world()
		if w_existing is Object and is_instance_valid(w_existing) and _vessel_fill_spine.get_fluid_interaction() == null:
			var fi_ex: Variant = (w_existing as Object).get("fluid_interaction")
			if fi_ex is Node and is_instance_valid(fi_ex):
				_vessel_fill_spine.bind_fluid_interaction(fi_ex as Node)
		return _vessel_fill_spine
	var spine: SeedVesselFillSpineScript = SeedVesselFillSpineScript.new() as SeedVesselFillSpineScript
	spine.name = "SeedVesselFillSpine"
	var parent_node: Node = null
	if _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
		parent_node = _context.world_root
	else:
		var w_host: Variant = _world()
		if w_host is Node and is_instance_valid(w_host):
			parent_node = w_host as Node
	if parent_node != null:
		attach_owned_node(spine, parent_node)
	else:
		if not _owned_nodes.has(spine):
			_owned_nodes.append(spine)
	_vessel_fill_spine = spine
	_owns_vessel_fill_spine = true
	var w: Variant = _world()
	if w is Object and is_instance_valid(w):
		var fi_v: Variant = (w as Object).get("fluid_interaction")
		if fi_v is Node and is_instance_valid(fi_v):
			_vessel_fill_spine.bind_fluid_interaction(fi_v as Node)
	return _vessel_fill_spine


func mount_world_vessel(shell_node: Node3D, vessel_spec: Dictionary) -> Dictionary:
	var spine: SeedVesselFillSpineScript = ensure_vessel_fill_spine()
	if spine == null:
		return {"ok": false, "reason": "vessel_fill_spine_unavailable"}
	return spine.mount_vessel(shell_node, vessel_spec)


func unmount_world_vessel(vessel_id: String) -> bool:
	if _vessel_fill_spine == null or not is_instance_valid(_vessel_fill_spine):
		return false
	return _vessel_fill_spine.unmount_vessel(vessel_id)


func hydrate_world_vessels_in_subtree(scan_root: Node) -> int:
	if scan_root == null or not is_instance_valid(scan_root):
		return 0
	var spine: SeedVesselFillSpineScript = ensure_vessel_fill_spine()
	if spine == null:
		return 0
	var hydrated: int = 0
	var stack: Array[Node] = [scan_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and (cur.has_meta("fluidContainers") or cur.has_meta("fluid_containers")):
			var raw_fcs: Variant = cur.get_meta("fluidContainers") if cur.has_meta("fluidContainers") else cur.get_meta("fluid_containers")
			if raw_fcs is Array and not (raw_fcs as Array).is_empty():
				var res_list: Array[Dictionary] = spine.hydrate_asset_vessels(cur as Node3D, {"fluidContainers": raw_fcs})
				for r: Dictionary in res_list:
					if bool(r.get("ok", false)):
						hydrated += 1
		for ch: Node in cur.get_children():
			stack.append(ch)
	return hydrated


func step_vessel_fills(delta: float, ambient_override_c: float = NAN) -> void:
	if _vessel_fill_spine == null or not is_instance_valid(_vessel_fill_spine):
		return
	if _vessel_fill_spine.get_vessel_count() <= 0:
		return
	var cam_pos := Vector3.ZERO
	var ambient_c: float = _vessel_fill_spine.get_ambient_temperature_c()
	var combat_svc: Variant = _peer(&"world_combat")
	if not is_nan(ambient_override_c):
		ambient_c = ambient_override_c
	else:
		var got_ambient: bool = false
		var w: Variant = _world()
		if w is Object and is_instance_valid(w):
			var atmo_v: Variant = (w as Object).get("atmo_ctrl")
			if atmo_v is Object and is_instance_valid(atmo_v) and (atmo_v as Object).has_method("get_ambient_temp_c"):
				ambient_c = float((atmo_v as Object).call("get_ambient_temp_c"))
				got_ambient = true
		if not got_ambient and combat_svc != null and combat_svc.has_method("get_last_ambient_temp_c"):
			ambient_c = float(combat_svc.call("get_last_ambient_temp_c"))
	var w_cam: Variant = _world()
	if w_cam is Object and is_instance_valid(w_cam):
		var pl_v: Variant = (w_cam as Object).get("player")
		if pl_v is Node3D and is_instance_valid(pl_v):
			cam_pos = (pl_v as Node3D).global_position
	_vessel_fill_spine.step_vessels(cam_pos, delta, ambient_c)
	if combat_svc != null and combat_svc.has_method("present_vessel_thermal_signal"):
		for vid: String in _vessel_fill_spine.list_vessel_ids():
			var sig: Dictionary = _vessel_fill_spine.get_thermal_vfx_signal(vid, ambient_c)
			if bool(sig.get("active", false)):
				combat_svc.call("present_vessel_thermal_signal", sig, delta)


func get_vessel_fill_diagnostics() -> Dictionary:
	if _vessel_fill_spine == null or not is_instance_valid(_vessel_fill_spine):
		return {"mounted": false, "vessel_count": 0, "station_vessel_count": 0}
	var diag: Dictionary = _vessel_fill_spine.get_diagnostics()
	diag["mounted"] = true
	diag["station_vessel_count"] = _station_vessel_records.size()
	return diag


func get_station_vessel_records() -> Dictionary:
	return _station_vessel_records.duplicate(true)


func find_filled_station_vessel_for_recipe(recipe_or_vessel_id: String) -> String:
	var key: String = recipe_or_vessel_id.strip_edges()
	if key.is_empty():
		return ""
	if _station_vessel_records.has(key):
		var rec_exact: Dictionary = _station_vessel_records[key] as Dictionary
		if float(rec_exact.get("fill_ratio", 0.0)) > 0.02:
			return key
	for vid_v: Variant in _station_vessel_records.keys():
		var vid: String = str(vid_v)
		var rec: Dictionary = _station_vessel_records[vid] as Dictionary
		if str(rec.get("recipe_id", "")) == key and float(rec.get("fill_ratio", 0.0)) > 0.02:
			return vid
	return ""


func _resolve_live_ambient_temp_c() -> float:
	var w: Variant = _world()
	if w is Object and is_instance_valid(w):
		var atmo_v: Variant = (w as Object).get("atmo_ctrl")
		if atmo_v is Object and is_instance_valid(atmo_v) and (atmo_v as Object).has_method("get_ambient_temp_c"):
			return float((atmo_v as Object).call("get_ambient_temp_c"))
	var combat_svc: Variant = _peer(&"world_combat")
	if combat_svc != null and combat_svc.has_method("get_last_ambient_temp_c"):
		return float(combat_svc.call("get_last_ambient_temp_c"))
	if _vessel_fill_spine != null and is_instance_valid(_vessel_fill_spine):
		return _vessel_fill_spine.get_ambient_temperature_c()
	return 18.0


func _ensure_station_vessel_host(vessel_id: String, world_pos: Vector3) -> Node3D:
	var spine: SeedVesselFillSpineScript = ensure_vessel_fill_spine()
	var existing_v: Variant = _station_vessel_hosts.get(vessel_id, null)
	if existing_v is Node3D and is_instance_valid(existing_v):
		var existing_node: Node3D = existing_v as Node3D
		if existing_node.is_inside_tree():
			existing_node.global_position = world_pos
		else:
			existing_node.position = world_pos
		return existing_node
	var host := Node3D.new()
	host.name = "StationVesselHost_" + vessel_id.replace(":", "_").replace("/", "_")
	host.set_meta("station_vessel_id", vessel_id)
	if spine != null and is_instance_valid(spine):
		spine.add_child(host)
		if host.is_inside_tree():
			host.global_position = world_pos
		else:
			host.position = world_pos
	else:
		host.position = world_pos
	_station_vessel_hosts[vessel_id] = host
	return host


func fill_station_vessel(
	recipe_id: String,
	vessel_id: String = "",
	fill_ratio: float = 0.88,
	world_pos: Variant = null,
	temp_override_c: float = NAN
) -> Dictionary:
	var clean_recipe: String = recipe_id.strip_edges()
	if clean_recipe.is_empty():
		return {"ok": false, "reason": "empty_recipe_id"}
	var spine: SeedVesselFillSpineScript = ensure_vessel_fill_spine()
	if spine == null:
		return {"ok": false, "reason": "vessel_fill_spine_unavailable"}
	var rdef: Dictionary = SeedVesselFillSpineScript.get_recipe_def(clean_recipe)
	var matter_id: String = str(rdef.get("matter_id", clean_recipe))
	var mdef: Dictionary = SeedVesselFillSpineScript.get_matter_def(matter_id)
	matter_id = str(mdef.get("id", matter_id))
	var target_temp_c: float = temp_override_c if not is_nan(temp_override_c) else float(rdef.get("temp_override_c", mdef.get("default_temp_c", 18.0)))
	var clamped_fill: float = clampf(fill_ratio, 0.0, 1.0)
	var vid: String = vessel_id.strip_edges()
	if vid.is_empty():
		vid = "station_vessel_%s" % clean_recipe

	var pos := Vector3.ZERO
	var w: Variant = _world()
	if world_pos is Vector3:
		pos = world_pos as Vector3
	elif w is Object and is_instance_valid(w):
		var pl_v: Variant = (w as Object).get("player")
		if pl_v is Node3D and is_instance_valid(pl_v):
			pos = (pl_v as Node3D).global_position + Vector3(0.0, 0.9, 0.0)

	var host: Node3D = _ensure_station_vessel_host(vid, pos)
	var mount_spec: Dictionary = {
		"id": vid,
		"closedShell": true,
		"defaultRecipe": clean_recipe if not rdef.is_empty() else "",
		"matter_id": matter_id,
		"temp_c": target_temp_c,
		"initial_fill_ratio": clamped_fill,
		"start_dry": clamped_fill <= 0.001,
		"cavityShape": "cylinder",
		"radius": 0.08,
		"min_y": 0.02,
		"max_y": 0.16,
		"rim_y": 0.18,
		"capacityL": 0.45,
		"bind_ledger": false,
	}
	var mres: Dictionary = spine.mount_vessel(host, mount_spec)
	if not bool(mres.get("ok", false)):
		return mres
	var amb_c: float = _resolve_live_ambient_temp_c()
	var cam_pos: Vector3 = pos
	if w is Object and is_instance_valid(w):
		var pl_cam: Variant = (w as Object).get("player")
		if pl_cam is Node3D and is_instance_valid(pl_cam):
			cam_pos = (pl_cam as Node3D).global_position
	spine.step_vessels(cam_pos, 0.016, amb_c)
	var thermal_sig: Dictionary = spine.get_thermal_vfx_signal(vid, amb_c)
	var combat_svc: Variant = _peer(&"world_combat")
	if bool(thermal_sig.get("active", false)) and combat_svc != null and combat_svc.has_method("present_vessel_thermal_signal"):
		combat_svc.call("present_vessel_thermal_signal", thermal_sig, 0.05)

	_station_vessel_records[vid] = {
		"vessel_id": vid,
		"recipe_id": clean_recipe,
		"matter_id": matter_id,
		"fill_ratio": snappedf(clamped_fill, 0.001),
		"temperature_c": snappedf(target_temp_c, 0.1),
		"world_pos": [snappedf(pos.x, 0.01), snappedf(pos.y, 0.01), snappedf(pos.z, 0.01)],
	}
	if _context != null:
		_context.emit_domain_event(&"interaction.vessel_filled", {
			"vessel_id": vid,
			"recipe_id": clean_recipe,
			"matter_id": matter_id,
			"fill_ratio": clamped_fill,
			"temperature_c": target_temp_c,
			"thermal_active": bool(thermal_sig.get("active", false)),
		}, _last_tick)
	return {
		"ok": true,
		"vessel_id": vid,
		"recipe_id": clean_recipe,
		"matter_id": matter_id,
		"fill_ratio": clamped_fill,
		"temperature_c": target_temp_c,
		"ambient_temp_c": amb_c,
		"mount_result": mres,
		"thermal_signal": thermal_sig,
	}


func consume_filled_vessel(vessel_id: String) -> Dictionary:
	if _vessel_fill_spine == null or not is_instance_valid(_vessel_fill_spine):
		return {"ok": false, "reason": "vessel_fill_spine_unavailable"}
	var vid: String = vessel_id.strip_edges()
	if not _vessel_fill_spine.has_vessel(vid):
		var resolved_vid: String = find_filled_station_vessel_for_recipe(vid)
		if not resolved_vid.is_empty():
			vid = resolved_vid
	if not _vessel_fill_spine.has_vessel(vid):
		return {"ok": false, "reason": "vessel_not_found", "vessel_id": vessel_id}

	var snap: Dictionary = _vessel_fill_spine.get_vessel_snapshot(vid)
	var fill_before: float = float(snap.get("fill_ratio", 0.0))
	if fill_before <= 0.02:
		return {"ok": false, "reason": "vessel_empty", "vessel_id": vid, "fill_ratio": fill_before}

	var rec_meta: Dictionary = _station_vessel_records.get(vid, {}) as Dictionary
	var matter_temp_c: float = float(snap.get("matter_temp_c", rec_meta.get("temperature_c", 20.0)))
	var matter_id: String = str(snap.get("matter_id", rec_meta.get("matter_id", "clear_water")))
	var recipe_id: String = str(snap.get("recipe_id", rec_meta.get("recipe_id", "")))

	var interaction: Dictionary = {}
	var applied_statuses: Array = []
	var healing_res: Dictionary = {}
	var combat_svc: Variant = _peer(&"world_combat")
	if combat_svc != null and combat_svc.has_method("resolve_channel_interaction"):
		interaction = combat_svc.call(
			"resolve_channel_interaction",
			{
				"archetype": "food_item",
				"temperature_c": matter_temp_c,
				"wetness_01": 0.65,
				"matter_id": matter_id,
				"recipe_id": recipe_id,
			},
			"living_actor",
			"on_consume",
			matter_id,
			true
		) as Dictionary
		if interaction.get("applied_statuses", null) is Array:
			applied_statuses = (interaction["applied_statuses"] as Array).duplicate()
	var w: Variant = _world()
	if (matter_id == "healing_elixir" or recipe_id.contains("healing")) and combat_svc != null and combat_svc.has_method("apply_player_healing"):
		healing_res = combat_svc.call("apply_player_healing", 45.0, 20.0) as Dictionary
	elif matter_temp_c <= 85.0 and w != null and w.player != null and is_instance_valid(w.player) and w.player.has_method("restore_vitals"):
		w.player.restore_vitals(12.0, 28.0)

	_vessel_fill_spine.set_vessel_fill_ratio(vid, 0.0, true)
	if _station_vessel_records.has(vid):
		(_station_vessel_records[vid] as Dictionary)["fill_ratio"] = 0.0
	var amb_c: float = _resolve_live_ambient_temp_c()
	var thermal_after: Dictionary = _vessel_fill_spine.get_thermal_vfx_signal(vid, amb_c)

	var soc_svc: Variant = _peer(&"world_society")
	if soc_svc != null and soc_svc.has_method("notify_gameplay_event"):
		soc_svc.call("notify_gameplay_event", "vessel_consumed", {
			"vessel_id": vid,
			"recipe_id": recipe_id,
			"matter_id": matter_id,
			"temperature_c": matter_temp_c,
			"applied_statuses": applied_statuses,
		})
	if w != null:
		w.call("_update_environment_and_buffs", 0.0)
		w.call("_refresh_hud_panels")
	if _context != null:
		_context.emit_domain_event(&"interaction.vessel_consumed", {
			"vessel_id": vid,
			"recipe_id": recipe_id,
			"matter_id": matter_id,
			"consumed_temp_c": matter_temp_c,
			"applied_statuses": applied_statuses,
		}, _last_tick)
	return {
		"ok": true,
		"vessel_id": vid,
		"recipe_id": recipe_id,
		"matter_id": matter_id,
		"consumed_temp_c": matter_temp_c,
		"fill_ratio_before": fill_before,
		"fill_ratio_after": 0.0,
		"interaction": interaction,
		"applied_statuses": applied_statuses,
		"healing": healing_res,
		"thermal_signal_after": thermal_after,
	}


func empty_world_vessel(vessel_id: String) -> Dictionary:
	if _vessel_fill_spine == null or not is_instance_valid(_vessel_fill_spine):
		return {"ok": false, "reason": "vessel_fill_spine_unavailable"}
	var vid: String = vessel_id.strip_edges()
	if not _vessel_fill_spine.set_vessel_fill_ratio(vid, 0.0, true):
		return {"ok": false, "reason": "vessel_not_found", "vessel_id": vid}
	if _station_vessel_records.has(vid):
		(_station_vessel_records[vid] as Dictionary)["fill_ratio"] = 0.0
	return {"ok": true, "vessel_id": vid, "fill_ratio": 0.0}


func _clear_station_vessel_hosts() -> void:
	for vid_v: Variant in _station_vessel_hosts.keys():
		var vid: String = str(vid_v)
		if _vessel_fill_spine != null and is_instance_valid(_vessel_fill_spine):
			_vessel_fill_spine.unmount_vessel(vid)
		var host_v: Variant = _station_vessel_hosts[vid_v]
		if host_v is Node and is_instance_valid(host_v):
			var hnode: Node = host_v as Node
			if hnode.get_parent() != null:
				hnode.get_parent().remove_child(hnode)
			hnode.free()
	_station_vessel_hosts.clear()
	_station_vessel_records.clear()


func _teardown_vessel_fill_spine() -> void:
	_clear_station_vessel_hosts()
	if _vessel_fill_spine != null and is_instance_valid(_vessel_fill_spine):
		_vessel_fill_spine.teardown()
		if _owns_vessel_fill_spine:
			if _vessel_fill_spine.get_parent() != null:
				_vessel_fill_spine.get_parent().remove_child(_vessel_fill_spine)
			_vessel_fill_spine.free()
	_vessel_fill_spine = null
	_owns_vessel_fill_spine = false


# ------------------------------------------------------------------------------
# BotW Environmental Chemistry Ecology Spine (4 Chains + Vessel Thermal Bridge)
# ------------------------------------------------------------------------------

func _chem_material_spec(material_key: String) -> Dictionary:
	var key: String = material_key.strip_edges().to_lower()
	match key:
		"dry_grass", "grass", "foliage", "thatch", "brush":
			return {
				"key": key,
				"flammable": true,
				"ignition_c": 210.0,
				"burn_rate_mg_s": 195.0,
				"default_fuel_mg": 1200.0,
				"conductivity": 0.04,
				"absorbency": 0.55,
				"is_water_like": false,
				"is_metal": false,
				"is_oil": false,
				"freezing_c": 0.0,
			}
		"wood", "timber", "plank", "crate", "wood_prop":
			return {
				"key": key,
				"flammable": true,
				"ignition_c": 240.0,
				"burn_rate_mg_s": 85.0,
				"default_fuel_mg": 3200.0,
				"conductivity": 0.02,
				"absorbency": 0.45,
				"is_water_like": false,
				"is_metal": false,
				"is_oil": false,
				"freezing_c": 0.0,
			}
		"oil", "oil_slick", "lamp_oil":
			return {
				"key": key,
				"flammable": true,
				"ignition_c": 180.0,
				"burn_rate_mg_s": 180.0,
				"default_fuel_mg": 900.0,
				"conductivity": 0.02,
				"absorbency": 0.0,
				"is_water_like": false,
				"is_metal": false,
				"is_oil": true,
				"freezing_c": -25.0,
			}
		"water", "shallow_water", "puddle", "stream":
			return {
				"key": key,
				"flammable": false,
				"ignition_c": 9999.0,
				"burn_rate_mg_s": 0.0,
				"default_fuel_mg": 0.0,
				"conductivity": 0.82,
				"absorbency": 0.0,
				"is_water_like": true,
				"is_metal": false,
				"is_oil": false,
				"freezing_c": 0.0,
			}
		"metal", "iron", "steel", "brass", "metal_prop":
			return {
				"key": key,
				"flammable": false,
				"ignition_c": 1538.0,
				"burn_rate_mg_s": 0.0,
				"default_fuel_mg": 0.0,
				"conductivity": 0.92,
				"absorbency": 0.0,
				"is_water_like": false,
				"is_metal": true,
				"is_oil": false,
				"freezing_c": 0.0,
			}
		_:
			return {
				"key": key if not key.is_empty() else "stone",
				"flammable": false,
				"ignition_c": 1800.0,
				"burn_rate_mg_s": 0.0,
				"default_fuel_mg": 0.0,
				"conductivity": 0.05,
				"absorbency": 0.45,
				"is_water_like": false,
				"is_metal": false,
				"is_oil": false,
				"freezing_c": 0.0,
			}


func _chem_effective_conductivity(cell: Dictionary) -> float:
	var base_c: float = clampf(float(cell.get("conductivity", 0.05)), 0.0, 1.0)
	var ice_m: float = float(cell.get("ice_thickness_m", 0.0))
	var wet_01: float = float(cell.get("wetness_01", 0.0))
	if ice_m > 0.01 and wet_01 < 0.25 and base_c < 0.5:
		return 0.05
	var wet_c: float = 0.82 if (wet_01 >= 0.25 or bool(cell.get("is_water_like", false))) else 0.0
	return maxf(base_c, wet_c)


func _resolve_chemistry_presenter() -> StatusVfxPresenterScript:
	var combat_svc: Variant = _peer(&"world_combat")
	if combat_svc != null and combat_svc.has_method("get_status_vfx_presenter"):
		var p_v: Variant = combat_svc.call("get_status_vfx_presenter")
		if p_v is StatusVfxPresenterScript and is_instance_valid(p_v):
			return p_v as StatusVfxPresenterScript
	if _chem_presenter_fallback != null and is_instance_valid(_chem_presenter_fallback):
		return _chem_presenter_fallback
	_chem_presenter_fallback = StatusVfxPresenterScript.new()
	_chem_presenter_fallback.name = "ChemistryStatusVfxPresenter"
	_chem_presenter_fallback.ensure_schemas_loaded()
	_owns_chem_presenter_fallback = true
	if _context != null and _context.world_root != null and is_instance_valid(_context.world_root):
		attach_owned_node(_chem_presenter_fallback, _context.world_root)
	return _chem_presenter_fallback


func _resolve_chemistry_vfx_host() -> Node:
	if _chem_vfx_host_override != null and is_instance_valid(_chem_vfx_host_override):
		return _chem_vfx_host_override
	var w: Variant = _world()
	if w is Object and is_instance_valid(w):
		var vp: Variant = (w as Object).get("vfx_pool")
		if vp is Node and is_instance_valid(vp):
			return vp as Node
	return null


func set_chemistry_vfx_host(vfx_host: Node) -> void:
	_chem_vfx_host_override = vfx_host if (vfx_host != null and is_instance_valid(vfx_host)) else null


func set_environmental_rain_intensity(rain_intensity_01: float) -> void:
	_chem_rain_intensity_01 = clampf(rain_intensity_01, 0.0, 1.0) if not is_nan(rain_intensity_01) else 0.0


func get_environmental_rain_intensity() -> float:
	if _chem_rain_intensity_01 > 0.0:
		return _chem_rain_intensity_01
	var w: Variant = _world()
	if w is Object and is_instance_valid(w):
		var modes_v: Variant = (w as Object).get("WEATHER_MODES")
		var idx_v: Variant = (w as Object).get("_weather_index")
		if modes_v is Array and idx_v is int:
			var idx: int = int(idx_v)
			var modes: Array = modes_v as Array
			if idx >= 0 and idx < modes.size() and modes[idx] is Dictionary:
				var rate: float = float((modes[idx] as Dictionary).get("rain_rate", 0.0))
				return clampf(rate / 0.025, 0.0, 1.0)
	return 0.0


func register_chemistry_cell(
	cell_id: String,
	world_pos: Vector3,
	material_key: String,
	options: Dictionary = {}
) -> Dictionary:
	var cid: String = cell_id.strip_edges()
	if cid.is_empty():
		return {"ok": false, "reason": "empty_cell_id"}
	if not _chem_cells.has(cid) and _chem_cells.size() >= CHEM_MAX_REGISTERED_CELLS:
		return {"ok": false, "reason": "chemistry_cell_cap_reached", "max_cells": CHEM_MAX_REGISTERED_CELLS}

	var spec: Dictionary = _chem_material_spec(material_key)
	var amb_c: float = _resolve_live_ambient_temp_c()
	var init_wet: float = float(options.get("wetness_01", 1.0 if bool(spec["is_water_like"]) else 0.0))
	var init_temp: float = float(options.get("temp_c", amb_c))
	var init_fuel: float = float(options.get("fuel_mg", float(spec["default_fuel_mg"])))
	var init_oil: float = float(options.get("oil_film_mg", 0.0))
	var host_node: Node3D = options.get("host_node", null) as Node3D if (options.get("host_node", null) is Node3D and is_instance_valid(options.get("host_node", null))) else null
	var cell: Dictionary = {
		"id": cid,
		"pos": world_pos,
		"material": str(spec["key"]),
		"flammable": bool(spec["flammable"]),
		"ignition_c": float(spec["ignition_c"]),
		"burn_rate_mg_s": float(spec["burn_rate_mg_s"]),
		"conductivity": float(spec["conductivity"]),
		"absorbency": float(spec["absorbency"]),
		"is_water_like": bool(spec["is_water_like"]),
		"is_metal": bool(spec["is_metal"]),
		"is_oil": bool(spec["is_oil"]),
		"freezing_c": float(spec["freezing_c"]),
		"temp_c": clampf(init_temp, -273.15, 2500.0),
		"wetness_01": clampf(init_wet, 0.0, 1.0),
		"frost_01": 0.0,
		"ice_thickness_m": 0.0,
		"fuel_mg": maxf(0.0, init_fuel),
		"oil_film_mg": maxf(0.0, init_oil),
		"char_01": 0.0,
		"charge_v": 0.0,
		"burning": false,
		"oil_burning": false,
		"frozen": false,
		"electrified": false,
		"quenched": false,
		"steaming": false,
		"steam_intensity_01": 0.0,
		"host_node": host_node,
		"entity_id": str(options.get("entity_id", "")).strip_edges(),
	}
	_chem_cells[cid] = cell
	if not _chem_neighbors.has(cid):
		_chem_neighbors[cid] = []

	var auto_link_r: float = float(options.get("auto_link_radius_m", CHEM_DEFAULT_LINK_RADIUS_M))
	if auto_link_r > 0.0:
		var r_sq: float = auto_link_r * auto_link_r
		var keys: Array = _chem_cells.keys()
		keys.sort()
		for other_v: Variant in keys:
			var oid: String = str(other_v)
			if oid == cid:
				continue
			var ocell: Dictionary = _chem_cells[oid] as Dictionary
			if world_pos.distance_squared_to(ocell["pos"] as Vector3) <= r_sq:
				connect_chemistry_cells(cid, oid)

	return {"ok": true, "cell_id": cid, "material": str(cell["material"]), "cell_count": _chem_cells.size()}


func connect_chemistry_cells(cell_a: String, cell_b: String) -> bool:
	var a: String = cell_a.strip_edges()
	var b: String = cell_b.strip_edges()
	if a.is_empty() or b.is_empty() or a == b:
		return false
	if not _chem_cells.has(a) or not _chem_cells.has(b):
		return false
	var list_a: Array = _chem_neighbors.get(a, []) as Array
	if not list_a.has(b):
		list_a.append(b)
		list_a.sort()
	_chem_neighbors[a] = list_a
	var list_b: Array = _chem_neighbors.get(b, []) as Array
	if not list_b.has(a):
		list_b.append(a)
		list_b.sort()
	_chem_neighbors[b] = list_b
	return true


func get_chemistry_cell(cell_id: String) -> Dictionary:
	var cid: String = cell_id.strip_edges()
	if not _chem_cells.has(cid):
		return {}
	var rec: Dictionary = (_chem_cells[cid] as Dictionary).duplicate(true)
	rec.erase("host_node")
	return rec


func _chem_seed_frontier(cell_ids: Array) -> void:
	var merged: Dictionary = {}
	for existing_id: String in _chem_active_frontier:
		if _chem_cells.has(existing_id):
			merged[existing_id] = true
	for cid_v: Variant in cell_ids:
		var cid: String = str(cid_v)
		if _chem_cells.has(cid):
			merged[cid] = true
	var sorted_ids: Array[String] = []
	for k_v: Variant in merged.keys():
		sorted_ids.append(str(k_v))
	sorted_ids.sort()
	if sorted_ids.size() > CHEM_MAX_ACTIVE_CELLS:
		sorted_ids.resize(CHEM_MAX_ACTIVE_CELLS)
	_chem_active_frontier = sorted_ids


func _chem_resolve_target_cells(target_or_pos: Variant, radius_m: float) -> Array[String]:
	var matched: Array[String] = []
	if target_or_pos is String:
		var cid: String = (target_or_pos as String).strip_edges()
		if _chem_cells.has(cid):
			matched.append(cid)
			if radius_m > 0.0:
				var center: Vector3 = (_chem_cells[cid] as Dictionary)["pos"] as Vector3
				var r_sq: float = radius_m * radius_m
				var keys: Array = _chem_cells.keys()
				keys.sort()
				for kv: Variant in keys:
					var ok: String = str(kv)
					if ok != cid and center.distance_squared_to((_chem_cells[ok] as Dictionary)["pos"] as Vector3) <= r_sq:
						matched.append(ok)
		return matched
	if target_or_pos is Vector3:
		var pos: Vector3 = target_or_pos as Vector3
		var r_sq2: float = maxf(radius_m, 0.25) * maxf(radius_m, 0.25)
		var keys2: Array = _chem_cells.keys()
		keys2.sort()
		for kv2: Variant in keys2:
			var k2: String = str(kv2)
			if pos.distance_squared_to((_chem_cells[k2] as Dictionary)["pos"] as Vector3) <= r_sq2:
				matched.append(k2)
	return matched


## BotW Chain 1: Ignite dry grass/wood/oil surfaces, seed bounded deterministic fire front,
## heat nearby vessels, and ignite nearby flammable props/entities.
func ignite_chemistry_surface(
	target_or_pos: Variant,
	heat_temp_c: float = 420.0,
	radius_m: float = 2.0
) -> Dictionary:
	var targets: Array[String] = _chem_resolve_target_cells(target_or_pos, radius_m)
	var ignited_ids: Array[String] = []
	var ignited_entities: Array[String] = []
	var touched: Array[String] = []
	var vfx_cells: Array[Dictionary] = []

	for cid: String in targets:
		var cell: Dictionary = _chem_cells[cid] as Dictionary
		cell["temp_c"] = maxf(float(cell["temp_c"]), heat_temp_c)
		if bool(cell["frozen"]) and float(cell["temp_c"]) > 5.0:
			cell["frozen"] = false
			cell["ice_thickness_m"] = 0.0
			cell["frost_01"] = 0.0
			cell["wetness_01"] = minf(1.0, float(cell["wetness_01"]) + 0.55)
		var has_oil: bool = float(cell["oil_film_mg"]) > 0.0 or (bool(cell["is_oil"]) and float(cell["fuel_mg"]) > 0.0)
		if has_oil and float(cell["temp_c"]) >= 180.0:
			cell["oil_burning"] = true
			cell["burning"] = true
			cell["quenched"] = false
			cell["steaming"] = false
			ignited_ids.append(cid)
			vfx_cells.append(cell)
		elif bool(cell["flammable"]) and float(cell["fuel_mg"]) > 0.0 and float(cell["wetness_01"]) < 0.35 and not bool(cell["frozen"]) and float(cell["temp_c"]) >= float(cell["ignition_c"]):
			cell["burning"] = true
			cell["quenched"] = false
			cell["steaming"] = false
			ignited_ids.append(cid)
			vfx_cells.append(cell)
			var eid: String = str(cell.get("entity_id", ""))
			if not eid.is_empty():
				ignited_entities.append(eid)
		_chem_cells[cid] = cell
		touched.append(cid)

	_chem_seed_frontier(touched)
	if not ignited_ids.is_empty():
		_chem_total_reactions += ignited_ids.size()
		_chem_record_event("fire_ignited", {"cells": ignited_ids.duplicate(), "entities": ignited_entities.duplicate()})
		var presenter: StatusVfxPresenterScript = _resolve_chemistry_presenter()
		var vfx_host: Node = _resolve_chemistry_vfx_host()
		presenter.present_surface_chemistry_batch(vfx_cells, _resolve_live_ambient_temp_c(), vfx_host, 0.35)
		_notify_combat_of_fire_ignition(targets)

	return {
		"ok": not targets.is_empty(),
		"ignited_cells": ignited_ids,
		"ignited_entities": ignited_entities,
		"active_frontier_count": _chem_active_frontier.size(),
	}


## BotW Chain 2: Water splash / dousing extinguishes active non-oil fire cells, raises wetness_01,
## and emits ΔT-aware bounded steam/mist VFX via SeedStatusVfxPresenter (0 ParticleProcessMaterial).
func apply_water_douse(
	target_or_pos: Variant,
	wetness_delta_01: float = 0.75,
	radius_m: float = 2.6,
	water_temp_c: float = 16.0,
	ambient_override_c: float = NAN
) -> Dictionary:
	var targets: Array[String] = _chem_resolve_target_cells(target_or_pos, radius_m)
	var amb_c: float = _resolve_live_ambient_temp_c() if is_nan(ambient_override_c) else ambient_override_c
	var wet_add: float = clampf(wetness_delta_01, 0.0, 1.0)
	var extinguished_ids: Array[String] = []
	var wetted_ids: Array[String] = []
	var max_steam_intensity: float = 0.0
	var total_steam_particles: int = 0
	var presenter: StatusVfxPresenterScript = _resolve_chemistry_presenter()
	var vfx_host: Node = _resolve_chemistry_vfx_host()
	var steam_emitted_cells: int = 0

	for cid: String in targets:
		var cell: Dictionary = _chem_cells[cid] as Dictionary
		var prev_temp: float = float(cell["temp_c"])
		var was_burning: bool = bool(cell["burning"])
		var has_oil: bool = float(cell["oil_film_mg"]) > 0.0 or (bool(cell["is_oil"]) and float(cell["fuel_mg"]) > 0.0)
		cell["wetness_01"] = clampf(float(cell["wetness_01"]) + wet_add, 0.0, 1.0)
		wetted_ids.append(cid)

		if was_burning and not has_oil and float(cell["wetness_01"]) >= 0.35:
			cell["burning"] = false
			cell["quenched"] = true
			cell["steaming"] = true
			cell["temp_c"] = minf(prev_temp, maxf(water_temp_c, 85.0))
			var dt_c: float = maxf(prev_temp - amb_c, 0.0)
			var steam_int: float = clampf((dt_c / 340.0) * maxf(float(cell["wetness_01"]), 0.4), 0.25, 1.0)
			# Stronger ΔT (colder ambient) amplifies visible steam density
			var cold_boost: float = clampf((25.0 - amb_c) / 60.0, -0.18, 0.28)
			steam_int = clampf(steam_int + cold_boost, 0.20, 1.0)
			cell["steam_intensity_01"] = steam_int
			max_steam_intensity = maxf(max_steam_intensity, steam_int)
			extinguished_ids.append(cid)
			if steam_emitted_cells < StatusVfxPresenterScript.MAX_SURFACE_VFX_CUES_PER_STEP:
				var burst: Dictionary = presenter.emit_environmental_steam_burst(
					cell["pos"] as Vector3,
					prev_temp,
					amb_c,
					float(cell["wetness_01"]),
					vfx_host
				)
				total_steam_particles += int(burst.get("particles_emitted", 0))
				steam_emitted_cells += 1
			var host_nd: Variant = cell.get("host_node", null)
			if host_nd is Node3D and is_instance_valid(host_nd):
				presenter.present_surface_chemistry_cell(cid, cell["pos"] as Vector3, cell, amb_c, vfx_host, 0.0, host_nd as Node3D)
		elif not has_oil:
			cell["temp_c"] = lerpf(prev_temp, water_temp_c, 0.45)

		_chem_cells[cid] = cell

	_chem_seed_frontier(targets)
	if not extinguished_ids.is_empty():
		_chem_total_reactions += extinguished_ids.size()
		_chem_record_event("fire_doused_steam", {
			"extinguished_cells": extinguished_ids.duplicate(),
			"steam_intensity_01": snappedf(max_steam_intensity, 0.001),
		})
		var combat_svc: Variant = _peer(&"world_combat")
		if combat_svc != null and combat_svc.has_method("has_status") and bool(combat_svc.call("has_status", "burning")):
			combat_svc.call("apply_status", "wet", 6.0, 1.0, "env:water_douse")

	return {
		"ok": not targets.is_empty(),
		"wetted_cells": wetted_ids,
		"extinguished_cells": extinguished_ids,
		"steam_intensity_01": snappedf(max_steam_intensity, 0.001),
		"steam_particles_emitted": total_steam_particles,
		"ambient_temp_c": amb_c,
	}


## Cross-Spine Bridge (SeedVesselFillSpine <-> BotW Chemistry):
## Pour a filled aqueous vessel onto an active fire front to extinguish flames with ΔT steam.
func douse_fire_with_vessel(
	vessel_id: String,
	target_world_pos: Variant = null,
	radius_m: float = CHEM_VESSEL_DOUSE_RADIUS_M,
	ambient_override_c: float = NAN
) -> Dictionary:
	if _vessel_fill_spine == null or not is_instance_valid(_vessel_fill_spine):
		return {"ok": false, "reason": "vessel_fill_spine_unavailable"}
	var vid: String = vessel_id.strip_edges()
	if not _vessel_fill_spine.has_vessel(vid):
		var resolved: String = find_filled_station_vessel_for_recipe(vid)
		if not resolved.is_empty():
			vid = resolved
	if not _vessel_fill_spine.has_vessel(vid):
		return {"ok": false, "reason": "vessel_not_found", "vessel_id": vessel_id}

	var snap: Dictionary = _vessel_fill_spine.get_vessel_snapshot(vid)
	var fill_before: float = float(snap.get("fill_ratio", 0.0))
	if fill_before <= 0.05:
		return {"ok": false, "reason": "vessel_empty", "vessel_id": vid, "fill_ratio": fill_before}

	var matter_id: String = str(snap.get("matter_id", "clear_water")).strip_edges().to_lower()
	var matter_class: String = str(snap.get("matter_class", "liquid")).strip_edges().to_lower()
	if matter_class in ["molten", "ember"] or matter_id.contains("oil"):
		return {"ok": false, "reason": "non_extinguishing_matter", "vessel_id": vid, "matter_id": matter_id}

	var vessel_temp_c: float = _get_vessel_matter_temp_c(vid, 16.0)
	var douse_pos: Vector3 = _get_vessel_world_pos(vid)
	if target_world_pos is Vector3 or target_world_pos is String:
		pass
	else:
		target_world_pos = douse_pos

	_vessel_fill_spine.set_vessel_fill_ratio(vid, 0.0, true)
	if _station_vessel_records.has(vid):
		(_station_vessel_records[vid] as Dictionary)["fill_ratio"] = 0.0

	var douse_res: Dictionary = apply_water_douse(
		target_world_pos,
		clampf(0.55 + fill_before * 0.45, 0.55, 1.0),
		radius_m,
		vessel_temp_c,
		ambient_override_c
	)
	douse_res["vessel_id"] = vid
	douse_res["matter_id"] = matter_id
	douse_res["vessel_temp_c"] = vessel_temp_c
	douse_res["fill_ratio_before"] = fill_before
	douse_res["fill_ratio_after"] = 0.0
	return douse_res


## BotW Chain 3: Bounded deterministic conductive shock chain across connected
## wet ground, shallow water, rain-soaked props/entities, and metallic surfaces.
func apply_shock_stimulus(
	source_or_pos: Variant,
	voltage_v: float = 240.0,
	max_hops: int = CHEM_MAX_SHOCK_HOPS
) -> Dictionary:
	var starts: Array[String] = _chem_resolve_target_cells(source_or_pos, 2.0)
	if starts.is_empty():
		return {"ok": false, "reason": "no_target_cells", "shocked_cells": []}

	var safe_hops: int = clampi(max_hops, 0, CHEM_MAX_SHOCK_HOPS)
	if not is_finite(voltage_v):
		voltage_v = 0.0
	var safe_v: float = clampf(voltage_v, 0.0, 100000.0)
	if safe_v <= 1.0:
		return {"ok": false, "reason": "voltage_below_threshold", "shocked_cells": []}
	var visited: Dictionary = {}
	var queue: Array[Dictionary] = []
	for sid: String in starts:
		var scell: Dictionary = _chem_cells[sid] as Dictionary
		if _chem_effective_conductivity(scell) >= 0.35:
			visited[sid] = true
			queue.append({"id": sid, "v": safe_v, "hop": 0})

	var shocked_ids: Array[String] = []
	var shocked_entities: Array[String] = []
	var chain_positions: Array[Vector3] = []
	var vfx_cells: Array[Dictionary] = []
	var q_idx: int = 0
	while q_idx < queue.size() and shocked_ids.size() < CHEM_MAX_ACTIVE_CELLS:
		var item: Dictionary = queue[q_idx] as Dictionary
		q_idx += 1
		var cid: String = str(item["id"])
		var cur_v: float = float(item["v"])
		var hop: int = int(item["hop"])
		var cell: Dictionary = _chem_cells[cid] as Dictionary
		var cur_cond: float = _chem_effective_conductivity(cell)
		cell["charge_v"] = maxf(float(cell["charge_v"]), cur_v)
		cell["electrified"] = float(cell["charge_v"]) > 1.0
		_chem_cells[cid] = cell
		shocked_ids.append(cid)
		chain_positions.append(cell["pos"] as Vector3)
		vfx_cells.append(cell)
		var eid: String = str(cell.get("entity_id", ""))
		if not eid.is_empty() and not shocked_entities.has(eid):
			shocked_entities.append(eid)

		if hop >= safe_hops:
			continue
		var neighbors: Array = (_chem_neighbors.get(cid, []) as Array).duplicate()
		neighbors.sort()
		for nid_v: Variant in neighbors:
			var nid: String = str(nid_v)
			if visited.has(nid) or not _chem_cells.has(nid):
				continue
			var ncell: Dictionary = _chem_cells[nid] as Dictionary
			var n_cond: float = _chem_effective_conductivity(ncell)
			if n_cond < 0.35:
				continue
			var eff: float = clampf(minf(cur_cond, n_cond) * 0.92, 0.1, 0.95)
			var next_v: float = cur_v * eff
			if next_v > 1.0:
				visited[nid] = true
				queue.append({"id": nid, "v": next_v, "hop": hop + 1})

	_chem_seed_frontier(shocked_ids)
	var vfx_receipt: Dictionary = {}
	if not shocked_ids.is_empty():
		_chem_total_reactions += shocked_ids.size()
		_chem_record_event("shock_chain_conducted", {
			"cells": shocked_ids.duplicate(),
			"entities": shocked_entities.duplicate(),
		})
		var presenter: StatusVfxPresenterScript = _resolve_chemistry_presenter()
		var vfx_host: Node = _resolve_chemistry_vfx_host()
		vfx_receipt = presenter.emit_conductive_shock_chain_vfx(chain_positions, vfx_host, safe_v)
		for vc: Dictionary in vfx_cells:
			var hnd: Variant = vc.get("host_node", null)
			if hnd is Node3D and is_instance_valid(hnd):
				presenter.present_surface_chemistry_cell(str(vc["id"]), vc["pos"] as Vector3, vc, _resolve_live_ambient_temp_c(), vfx_host, 0.0, hnd as Node3D)
		var combat_svc: Variant = _peer(&"world_combat")
		if combat_svc != null and combat_svc.has_method("apply_status"):
			var is_wet_actor: bool = (combat_svc.has_method("has_status") and (bool(combat_svc.call("has_status", "wet")) or bool(combat_svc.call("has_status", "soaked"))))
			if is_wet_actor or _chem_rain_intensity_01 > CHEM_RAIN_DOUSE_THRESHOLD_01:
				combat_svc.call("apply_status", "shocked", 5.0, 1.0, "env:shock_chain")

	return {
		"ok": not shocked_ids.is_empty(),
		"shocked_cells": shocked_ids,
		"shocked_entities": shocked_entities,
		"chain_length": shocked_ids.size(),
		"vfx": vfx_receipt,
	}


## BotW Chain 4: Frost/cryo freezes wet ground, shallow water, and wet targets into
## deterministic ice patches (`frost_01`), applying `frozen` to wet targets and `chilled` to dry targets.
func apply_frost_stimulus(
	target_or_pos: Variant,
	target_temp_c: float = -18.0,
	radius_m: float = 2.6,
	ambient_override_c: float = NAN
) -> Dictionary:
	var targets: Array[String] = _chem_resolve_target_cells(target_or_pos, radius_m)
	var amb_c: float = _resolve_live_ambient_temp_c() if is_nan(ambient_override_c) else ambient_override_c
	var frozen_ids: Array[String] = []
	var chilled_ids: Array[String] = []
	var target_statuses: Dictionary = {}
	var total_particles: int = 0
	var presenter: StatusVfxPresenterScript = _resolve_chemistry_presenter()
	var vfx_host: Node = _resolve_chemistry_vfx_host()
	var vfx_budget: int = StatusVfxPresenterScript.MAX_SURFACE_VFX_CUES_PER_STEP

	for cid: String in targets:
		var cell: Dictionary = _chem_cells[cid] as Dictionary
		cell["temp_c"] = minf(float(cell["temp_c"]), target_temp_c)
		var is_wet_or_water: bool = float(cell["wetness_01"]) > 0.05 or bool(cell["is_water_like"])
		var eid: String = str(cell.get("entity_id", ""))
		if float(cell["temp_c"]) <= float(cell["freezing_c"]) and is_wet_or_water:
			cell["burning"] = false
			cell["oil_burning"] = false
			cell["frozen"] = true
			var freeze_drive: float = maxf(float(cell["freezing_c"]) - float(cell["temp_c"]), 1.0)
			var add_ice: float = clampf(0.03 + freeze_drive * 0.0018, 0.03, 0.12)
			cell["ice_thickness_m"] = minf(10.0, float(cell["ice_thickness_m"]) + add_ice)
			cell["frost_01"] = clampf(float(cell["ice_thickness_m"]) / CHEM_FROST_FULL_THICKNESS_M, 0.55, 1.0)
			cell["wetness_01"] = maxf(0.0, float(cell["wetness_01"]) - add_ice * 1.5)
			frozen_ids.append(cid)
			if not eid.is_empty():
				target_statuses[eid] = "frozen"
			if vfx_budget > 0:
				var hnd: Node3D = cell.get("host_node", null) as Node3D if (cell.get("host_node", null) is Node3D and is_instance_valid(cell.get("host_node", null))) else null
				var fres: Dictionary = presenter.emit_frost_surface_vfx(
					cell["pos"] as Vector3,
					float(cell["temp_c"]),
					amb_c,
					float(cell["frost_01"]),
					vfx_host,
					hnd
				)
				total_particles += int(fres.get("particles_emitted", 0))
				vfx_budget -= 1
		else:
			chilled_ids.append(cid)
			if not eid.is_empty():
				target_statuses[eid] = "chilled"
		_chem_cells[cid] = cell

	_chem_seed_frontier(targets)
	var applied_actor_status: String = ""
	var combat_svc: Variant = _peer(&"world_combat")
	if combat_svc != null and combat_svc.has_method("apply_status"):
		var actor_wet: bool = combat_svc.has_method("has_status") and (bool(combat_svc.call("has_status", "wet")) or bool(combat_svc.call("has_status", "soaked")))
		if actor_wet:
			combat_svc.call("apply_status", "frozen", 5.0, 1.0, "env:frost_freeze")
			applied_actor_status = "frozen"
		elif not targets.is_empty():
			combat_svc.call("apply_status", "chilled", 6.0, 1.0, "env:frost_chill")
			applied_actor_status = "chilled"

	if not frozen_ids.is_empty() or not chilled_ids.is_empty():
		_chem_total_reactions += frozen_ids.size() + chilled_ids.size()
		_chem_record_event("frost_applied", {
			"frozen_cells": frozen_ids.duplicate(),
			"chilled_cells": chilled_ids.duplicate(),
			"actor_status": applied_actor_status,
		})

	return {
		"ok": not targets.is_empty(),
		"frozen_cells": frozen_ids,
		"chilled_cells": chilled_ids,
		"target_statuses": target_statuses,
		"applied_actor_status": applied_actor_status,
		"particles_emitted": total_particles,
	}


## Direct bridge from `RpgProgressionContract` skill `chemistry_stimulus` descriptors
## into the 4 live BotW environmental chemistry chains.
func apply_skill_chemistry_stimulus(skill_stimulus: Dictionary, target_or_pos: Variant) -> Dictionary:
	var elem: String = str(skill_stimulus.get("element", "")).strip_edges().to_lower()
	var radius_m: float = float(skill_stimulus.get("radius_m", 2.6))
	match elem:
		"fire":
			return ignite_chemistry_surface(target_or_pos, float(skill_stimulus.get("heat_temp_c", 440.0)), radius_m)
		"water":
			return apply_water_douse(target_or_pos, float(skill_stimulus.get("wetness_delta_01", 0.75)), radius_m, float(skill_stimulus.get("water_temp_c", 16.0)))
		"ice":
			return apply_frost_stimulus(target_or_pos, float(skill_stimulus.get("target_temp_c", -18.0)), radius_m)
		"lightning":
			return apply_shock_stimulus(target_or_pos, float(skill_stimulus.get("voltage_v", 240.0)), int(skill_stimulus.get("max_hops", CHEM_MAX_SHOCK_HOPS)))
		_:
			return {"ok": true, "element": elem, "environmental_reaction": false}


## Deterministic bounded step across active chemistry frontier (double-buffered snapshot),
## rain dousing (> 0.2), fire propagation, vessel warming bridge, and bounded VFX presentation.
func step_environmental_chemistry(
	delta: float,
	ambient_override_c: float = NAN,
	rain_override_01: float = NAN
) -> Dictionary:
	if _chem_cells.is_empty():
		return {
			"ok": true,
			"stepped": false,
			"active_frontier_count": 0,
			"burning_count": 0,
		}
	var dt: float = clampf(delta, 0.0, 2.0)
	if dt <= 0.0:
		return {"ok": true, "stepped": false, "active_frontier_count": _chem_active_frontier.size()}

	var rain_01: float = get_environmental_rain_intensity() if is_nan(rain_override_01) else clampf(rain_override_01, 0.0, 1.0)
	var is_dousing_rain: bool = rain_01 > CHEM_RAIN_DOUSE_THRESHOLD_01
	if _chem_active_frontier.is_empty() and not is_dousing_rain:
		return {
			"ok": true,
			"stepped": false,
			"active_frontier_count": 0,
			"burning_count": 0,
		}
	var amb_c: float = _resolve_live_ambient_temp_c() if is_nan(ambient_override_c) else ambient_override_c

	# Collect bounded evaluation set from frontier + immediate neighbors (plus burning cells under rain)
	var eval_map: Dictionary = {}
	for fid: String in _chem_active_frontier:
		if _chem_cells.has(fid):
			eval_map[fid] = true
			for nid_v: Variant in (_chem_neighbors.get(fid, []) as Array):
				var nid: String = str(nid_v)
				if _chem_cells.has(nid):
					eval_map[nid] = true
	if is_dousing_rain:
		var all_keys: Array = _chem_cells.keys()
		all_keys.sort()
		for kv: Variant in all_keys:
			var k: String = str(kv)
			var c_chk: Dictionary = _chem_cells[k] as Dictionary
			if bool(c_chk["burning"]) or float(c_chk["wetness_01"]) < 0.85:
				eval_map[k] = true
				if eval_map.size() >= CHEM_MAX_ACTIVE_CELLS * 2:
					break

	var eval_ids: Array[String] = []
	for ek: Variant in eval_map.keys():
		eval_ids.append(str(ek))
	eval_ids.sort()

	# Frozen snapshot read for strictly deterministic double-buffered updates
	var snapshot: Dictionary = {}
	for cid: String in eval_ids:
		snapshot[cid] = (_chem_cells[cid] as Dictionary).duplicate(false)
		for nid_v2: Variant in (_chem_neighbors.get(cid, []) as Array):
			var nid2: String = str(nid_v2)
			if not snapshot.has(nid2) and _chem_cells.has(nid2):
				snapshot[nid2] = (_chem_cells[nid2] as Dictionary).duplicate(false)

	var next_states: Dictionary = {}
	var next_candidates: Array[Dictionary] = []
	var newly_ignited: Array[String] = []
	var rain_quenched: Array[String] = []
	var vfx_cells: Array[Dictionary] = []

	for cid: String in eval_ids:
		var base: Dictionary = snapshot[cid] as Dictionary
		var nxt: Dictionary = base.duplicate(false)
		nxt["quenched"] = false
		nxt["steaming"] = false
		nxt["steam_intensity_01"] = 0.0

		var n_ids: Array = (_chem_neighbors.get(cid, []) as Array).duplicate()
		n_ids.sort()
		var hot_drive: float = 0.0
		var max_n_temp: float = float(base["temp_c"])
		var max_cond_v: float = 0.0
		var self_cond: float = _chem_effective_conductivity(base)
		for nid_v3: Variant in n_ids:
			var nid3: String = str(nid_v3)
			if not snapshot.has(nid3):
				continue
			var ncell: Dictionary = snapshot[nid3] as Dictionary
			var nt: float = float(ncell["temp_c"])
			max_n_temp = maxf(max_n_temp, nt)
			if (bool(ncell["burning"]) or bool(ncell["oil_burning"])) and nt > float(base["temp_c"]):
				hot_drive += (nt - float(base["temp_c"]))
			var n_cond: float = _chem_effective_conductivity(ncell)
			if self_cond >= 0.35 and n_cond >= 0.35 and float(ncell["charge_v"]) > 1.0:
				var prop_v: float = float(ncell["charge_v"]) * clampf(minf(self_cond, n_cond) * 0.92, 0.1, 0.95)
				max_cond_v = maxf(max_cond_v, prop_v)

		if hot_drive > 0.0:
			nxt["temp_c"] = minf(900.0, float(nxt["temp_c"]) + minf(hot_drive * 0.42 * dt, 260.0))

		# Ambient thermal relaxation when not actively burning
		if not bool(base["burning"]) and not bool(base["oil_burning"]):
			nxt["temp_c"] = lerpf(float(nxt["temp_c"]), amb_c, minf(0.10 * dt, 0.5))

		# Boiling moisture off hot surfaces before ignition
		var has_oil: bool = float(nxt["oil_film_mg"]) > 0.0 or (bool(nxt["is_oil"]) and float(nxt["fuel_mg"]) > 0.0)
		if float(nxt["wetness_01"]) > 0.0 and float(nxt["temp_c"]) >= 100.0 and not has_oil:
			var evap_wet: float = minf(float(nxt["wetness_01"]), (float(nxt["temp_c"]) - 95.0) * 0.0022 * dt)
			nxt["wetness_01"] = maxf(0.0, float(nxt["wetness_01"]) - evap_wet)
			if float(nxt["wetness_01"]) > 0.05:
				nxt["temp_c"] = minf(float(nxt["temp_c"]), 105.0)
				nxt["steaming"] = true
				nxt["steam_intensity_01"] = clampf(maxf(float(nxt["temp_c"]) - amb_c, 0.0) / 150.0, 0.25, 0.85)

		# Rain dousing (`rain_intensity_01 > 0.2`)
		if is_dousing_rain and not bool(nxt["frozen"]):
			var rain_gain: float = rain_01 * (0.45 + 0.45 * float(nxt["absorbency"])) * dt
			nxt["wetness_01"] = clampf(float(nxt["wetness_01"]) + rain_gain, 0.0, 1.0)
			if bool(base["burning"]) and not has_oil and float(nxt["wetness_01"]) >= 0.35:
				var pre_t: float = float(base["temp_c"])
				nxt["burning"] = false
				nxt["quenched"] = true
				nxt["steaming"] = true
				nxt["temp_c"] = minf(pre_t, 92.0)
				var dt_steam: float = maxf(pre_t - amb_c, 0.0)
				var cold_boost: float = clampf((25.0 - amb_c) / 60.0, -0.15, 0.25)
				nxt["steam_intensity_01"] = clampf((dt_steam / 340.0) + cold_boost, 0.28, 1.0)
				rain_quenched.append(cid)

		# Thaw frozen surfaces if warmed above freezing
		if bool(nxt["frozen"]) and float(nxt["temp_c"]) > float(nxt["freezing_c"]) + 2.0:
			var melt: float = minf(float(nxt["ice_thickness_m"]), (float(nxt["temp_c"]) - float(nxt["freezing_c"])) * 0.004 * dt)
			nxt["ice_thickness_m"] = maxf(0.0, float(nxt["ice_thickness_m"]) - melt)
			nxt["frost_01"] = clampf(float(nxt["ice_thickness_m"]) / CHEM_FROST_FULL_THICKNESS_M, 0.0, 1.0)
			nxt["wetness_01"] = minf(1.0, float(nxt["wetness_01"]) + melt * 2.5)
			if float(nxt["ice_thickness_m"]) <= 1e-4:
				nxt["frozen"] = false
				nxt["frost_01"] = 0.0

		# Solid combustion / ignition propagation
		if not bool(nxt["is_oil"]) and bool(nxt["flammable"]) and float(nxt["fuel_mg"]) > 0.0 and float(nxt["wetness_01"]) < 0.35 and not bool(nxt["frozen"]) and float(nxt["temp_c"]) >= float(nxt["ignition_c"]):
			var burn_mg: float = minf(float(nxt["fuel_mg"]), float(nxt["burn_rate_mg_s"]) * dt)
			nxt["fuel_mg"] = maxf(0.0, float(nxt["fuel_mg"]) - burn_mg)
			nxt["char_01"] = minf(1.0, float(nxt["char_01"]) + (burn_mg / maxf(float(base["fuel_mg"]), 200.0)) * 0.5)
			nxt["temp_c"] = minf(820.0, maxf(float(nxt["temp_c"]), 380.0) + 35.0 * dt)
			nxt["burning"] = float(nxt["fuel_mg"]) > 0.0
			if not bool(base["burning"]) and bool(nxt["burning"]):
				newly_ignited.append(cid)
		elif not has_oil:
			nxt["burning"] = false

		# Floating oil burn (unquenched by water/rain until fuel depletes)
		if has_oil and maxf(float(nxt["temp_c"]), max_n_temp) >= 180.0:
			var oil_pool: float = float(nxt["oil_film_mg"]) if float(nxt["oil_film_mg"]) > 0.0 else float(nxt["fuel_mg"])
			var burn_oil: float = minf(oil_pool, 180.0 * dt)
			if float(nxt["oil_film_mg"]) > 0.0:
				nxt["oil_film_mg"] = maxf(0.0, float(nxt["oil_film_mg"]) - burn_oil)
			else:
				nxt["fuel_mg"] = maxf(0.0, float(nxt["fuel_mg"]) - burn_oil)
			var still_oil: bool = (float(nxt["oil_film_mg"]) > 0.0) or (bool(nxt["is_oil"]) and float(nxt["fuel_mg"]) > 0.0)
			nxt["oil_burning"] = still_oil
			nxt["burning"] = still_oil
			if still_oil:
				nxt["temp_c"] = minf(860.0, maxf(float(nxt["temp_c"]), 280.0) + 40.0 * dt)
		else:
			nxt["oil_burning"] = false

		# Electrical conduction & decay
		if self_cond >= 0.35 and max_cond_v > float(nxt["charge_v"]):
			nxt["charge_v"] = minf(100000.0, max_cond_v)
		elif float(nxt["charge_v"]) > 0.0:
			nxt["charge_v"] = maxf(0.0, float(nxt["charge_v"]) * (1.0 - minf(0.45 * dt, 0.92)))
			if float(nxt["charge_v"]) <= 1.0:
				nxt["charge_v"] = 0.0
		nxt["electrified"] = float(nxt["charge_v"]) > 1.0

		next_states[cid] = nxt
		var prio: int = -1
		if bool(nxt["burning"]) or bool(nxt["oil_burning"]):
			prio = 0
		elif bool(nxt["electrified"]):
			prio = 1
		elif bool(nxt["quenched"]) or bool(nxt["steaming"]):
			prio = 2
		elif bool(nxt["frozen"]):
			prio = 3
		elif absf(float(nxt["temp_c"]) - amb_c) > 15.0:
			prio = 4
		if prio >= 0:
			next_candidates.append({"id": cid, "prio": prio})
			if prio <= 3:
				vfx_cells.append(nxt)

	# Commit double-buffered updates atomically
	for cid_commit: String in next_states.keys():
		_chem_cells[cid_commit] = next_states[cid_commit]

	# Enforce bounded deterministic active frontier cap (`<= CHEM_MAX_ACTIVE_CELLS`)
	next_candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var pa: int = int(a["prio"])
		var pb: int = int(b["prio"])
		if pa != pb:
			return pa < pb
		return str(a["id"]) < str(b["id"])
	)
	var next_frontier: Array[String] = []
	var take_n: int = mini(next_candidates.size(), CHEM_MAX_ACTIVE_CELLS)
	for i: int in range(take_n):
		next_frontier.append(str((next_candidates[i] as Dictionary)["id"]))
	next_frontier.sort()
	_chem_active_frontier = next_frontier
	_chem_step_count += 1

	# Cross-spine bridge: warm nearby SeedVesselFillSpine vessels from active fire cells
	var warmed_vessels: Array[Dictionary] = _warm_nearby_vessels_from_fire(dt, amb_c)

	# Present bounded surface VFX cues strictly via SeedStatusVfxPresenter (0 ParticleProcessMaterial)
	var presenter: StatusVfxPresenterScript = _resolve_chemistry_presenter()
	var vfx_host: Node = _resolve_chemistry_vfx_host()
	var vfx_batch: Dictionary = presenter.present_surface_chemistry_batch(vfx_cells, amb_c, vfx_host, dt)

	if not newly_ignited.is_empty():
		_chem_total_reactions += newly_ignited.size()
		_chem_record_event("fire_spread", {"cells": newly_ignited.duplicate()})
	if not rain_quenched.is_empty():
		_chem_total_reactions += rain_quenched.size()
		_chem_record_event("rain_doused", {"cells": rain_quenched.duplicate(), "rain_intensity_01": rain_01})

	return {
		"ok": true,
		"stepped": true,
		"step_count": _chem_step_count,
		"active_frontier_count": _chem_active_frontier.size(),
		"max_active_cells": CHEM_MAX_ACTIVE_CELLS,
		"newly_ignited": newly_ignited,
		"rain_quenched": rain_quenched,
		"warmed_vessels": warmed_vessels,
		"vfx": vfx_batch,
	}


func _get_vessel_world_pos(vessel_id: String) -> Vector3:
	if _station_vessel_hosts.has(vessel_id):
		var h_v: Variant = _station_vessel_hosts[vessel_id]
		if h_v is Node3D and is_instance_valid(h_v):
			var hn: Node3D = h_v as Node3D
			return hn.global_position if hn.is_inside_tree() else hn.position
	if _vessel_fill_spine != null and is_instance_valid(_vessel_fill_spine):
		var vessels_v: Variant = _vessel_fill_spine.get("_vessels")
		if vessels_v is Dictionary and (vessels_v as Dictionary).has(vessel_id):
			var vrec: Dictionary = (vessels_v as Dictionary)[vessel_id] as Dictionary
			var shell_v: Variant = vrec.get("shell", null)
			if shell_v is Node3D and is_instance_valid(shell_v):
				var sn: Node3D = shell_v as Node3D
				return sn.global_position if sn.is_inside_tree() else sn.position
	return Vector3.ZERO


func _get_vessel_matter_temp_c(vessel_id: String, fallback_c: float = 18.0) -> float:
	if _vessel_fill_spine != null and is_instance_valid(_vessel_fill_spine):
		var vessels_v: Variant = _vessel_fill_spine.get("_vessels")
		if vessels_v is Dictionary and (vessels_v as Dictionary).has(vessel_id):
			var vrec: Dictionary = (vessels_v as Dictionary)[vessel_id] as Dictionary
			return float(vrec.get("matter_temp_c", fallback_c))
	if _station_vessel_records.has(vessel_id):
		return float((_station_vessel_records[vessel_id] as Dictionary).get("temperature_c", fallback_c))
	return fallback_c


func _warm_nearby_vessels_from_fire(dt: float, ambient_c: float) -> Array[Dictionary]:
	var warmed: Array[Dictionary] = []
	if _vessel_fill_spine == null or not is_instance_valid(_vessel_fill_spine) or _vessel_fill_spine.get_vessel_count() <= 0:
		return warmed
	var burning_cells: Array[Dictionary] = []
	for cid: String in _chem_active_frontier:
		if _chem_cells.has(cid):
			var c: Dictionary = _chem_cells[cid] as Dictionary
			if bool(c["burning"]) or bool(c["oil_burning"]):
				burning_cells.append(c)
	if burning_cells.is_empty():
		return warmed

	var vessels_v: Variant = _vessel_fill_spine.get("_vessels")
	if not (vessels_v is Dictionary):
		return warmed
	var vessels_dict: Dictionary = vessels_v as Dictionary
	var heat_r_sq: float = CHEM_FIRE_VESSEL_HEAT_RADIUS_M * CHEM_FIRE_VESSEL_HEAT_RADIUS_M
	var presenter: StatusVfxPresenterScript = _resolve_chemistry_presenter()
	var vfx_host: Node = _resolve_chemistry_vfx_host()

	for vid: String in _vessel_fill_spine.list_vessel_ids():
		if not vessels_dict.has(vid):
			continue
		var vrec: Dictionary = vessels_dict[vid] as Dictionary
		if float(vrec.get("fill_ratio", 0.0)) <= 0.002:
			continue
		var vpos: Vector3 = _get_vessel_world_pos(vid)
		var max_fire_temp: float = -1000.0
		var nearest_dist_sq: float = heat_r_sq + 1.0
		for bc: Dictionary in burning_cells:
			var d_sq: float = vpos.distance_squared_to(bc["pos"] as Vector3)
			if d_sq <= heat_r_sq:
				nearest_dist_sq = minf(nearest_dist_sq, d_sq)
				max_fire_temp = maxf(max_fire_temp, float(bc["temp_c"]))
		if max_fire_temp <= -500.0:
			continue
		var dist_factor: float = clampf(1.0 - sqrt(nearest_dist_sq) / CHEM_FIRE_VESSEL_HEAT_RADIUS_M, 0.2, 1.0)
		var cur_t: float = float(vrec.get("matter_temp_c", 18.0))
		var mdef: Dictionary = vrec.get("matter_def", {}) as Dictionary
		var mcls: String = str(mdef.get("matter_class", "liquid")).to_lower()
		var max_cap_t: float = 98.0 if mcls in ["liquid", "viscous"] else 420.0
		var heat_gain: float = clampf((max_fire_temp - cur_t) * 0.14 * dist_factor * dt, 0.0, 48.0)
		var next_t: float = minf(max_cap_t, cur_t + heat_gain)
		if next_t > cur_t + 0.01:
			vrec["matter_temp_c"] = next_t
			if _station_vessel_records.has(vid):
				(_station_vessel_records[vid] as Dictionary)["temperature_c"] = snappedf(next_t, 0.1)
			var sig: Dictionary = _vessel_fill_spine.get_thermal_vfx_signal(vid, ambient_c)
			var vfx_emitted: int = 0
			if bool(sig.get("active", false)):
				var p_res: Dictionary = presenter.present_vessel_thermal_signal(sig, vfx_host, maxf(dt, StatusVfxPresenterScript.PULSE_INTERVAL_S))
				vfx_emitted = int(p_res.get("particles_emitted", 0))
			warmed.append({
				"vessel_id": vid,
				"temp_before_c": snappedf(cur_t, 0.1),
				"temp_after_c": snappedf(next_t, 0.1),
				"thermal_active": bool(sig.get("active", false)),
				"vfx_kind": str(sig.get("vfx_kind", "none")),
				"particles_emitted": vfx_emitted,
			})
	return warmed


func _notify_combat_of_fire_ignition(cell_ids: Array[String]) -> void:
	var combat_svc: Variant = _peer(&"world_combat")
	if combat_svc == null or not combat_svc.has_method("apply_status"):
		return
	var w: Variant = _world()
	if not (w is Object and is_instance_valid(w)):
		return
	var pl_v: Variant = (w as Object).get("player")
	if not (pl_v is Node3D and is_instance_valid(pl_v)):
		return
	var p_pos: Vector3 = (pl_v as Node3D).global_position
	var r_sq: float = CHEM_FIRE_ENTITY_IGNITE_RADIUS_M * CHEM_FIRE_ENTITY_IGNITE_RADIUS_M
	for cid: String in cell_ids:
		var c: Dictionary = _chem_cells[cid] as Dictionary
		if bool(c["burning"]) and p_pos.distance_squared_to(c["pos"] as Vector3) <= r_sq:
			combat_svc.call("apply_status", "burning", 6.0, 1.0, "env:fire_front")
			break


func _chem_record_event(kind: String, payload: Dictionary) -> void:
	var rec: Dictionary = payload.duplicate(true)
	rec["kind"] = kind
	rec["step"] = _chem_step_count
	_chem_last_events.append(rec)
	if _chem_last_events.size() > 32:
		_chem_last_events.remove_at(0)


func get_chemistry_diagnostics() -> Dictionary:
	var burning_n: int = 0
	var frozen_n: int = 0
	var electrified_n: int = 0
	var wet_n: int = 0
	var steaming_n: int = 0
	for c_v: Variant in _chem_cells.values():
		if not (c_v is Dictionary):
			continue
		var c: Dictionary = c_v as Dictionary
		if bool(c.get("burning", false)) or bool(c.get("oil_burning", false)):
			burning_n += 1
		if bool(c.get("frozen", false)):
			frozen_n += 1
		if bool(c.get("electrified", false)):
			electrified_n += 1
		if float(c.get("wetness_01", 0.0)) >= 0.25:
			wet_n += 1
		if bool(c.get("steaming", false)):
			steaming_n += 1
	return {
		"cell_count": _chem_cells.size(),
		"active_frontier_count": _chem_active_frontier.size(),
		"max_active_cells": CHEM_MAX_ACTIVE_CELLS,
		"burning_count": burning_n,
		"frozen_count": frozen_n,
		"electrified_count": electrified_n,
		"wet_count": wet_n,
		"steaming_count": steaming_n,
		"rain_intensity_01": _chem_rain_intensity_01,
		"step_count": _chem_step_count,
		"total_reactions": _chem_total_reactions,
		"last_events": _chem_last_events.duplicate(true),
	}


func clear_chemistry_field() -> void:
	_chem_cells.clear()
	_chem_neighbors.clear()
	_chem_active_frontier.clear()
	_chem_last_events.clear()
	_chem_rain_intensity_01 = 0.0
	_chem_step_count = 0
	_chem_total_reactions = 0


func _teardown_chemistry_field() -> void:
	clear_chemistry_field()
	_chem_vfx_host_override = null
	if _chem_presenter_fallback != null and is_instance_valid(_chem_presenter_fallback):
		_chem_presenter_fallback.shutdown()
		if _owns_chem_presenter_fallback:
			if _chem_presenter_fallback.get_parent() != null:
				_chem_presenter_fallback.get_parent().remove_child(_chem_presenter_fallback)
			_chem_presenter_fallback.free()
	_chem_presenter_fallback = null
	_owns_chem_presenter_fallback = false


func transact_fluid(request_dict: Dictionary) -> Dictionary:
	if has_native_fluid_exchange() and _fluid_exchange_node.has_method("transact_fluid_json"):
		return _parse_json_reply(_fluid_exchange_node.call("transact_fluid_json", JSON.stringify(request_dict)), "transact_fluid_json")
	return {"ok": true, "fallback": true, "causalId": int(request_dict.get("causalId", 0)), "events": []}


func get_water_budget() -> Dictionary:
	if has_native_fluid_exchange() and _fluid_exchange_node.has_method("get_water_budget_json"):
		return _parse_json_reply(_fluid_exchange_node.call("get_water_budget_json"), "get_water_budget_json")
	return {"ok": true, "fallback": true, "totalVolumeL": 0.0}


func get_fluid_frame(after_cursor: int = 0) -> Dictionary:
	if has_native_fluid_exchange() and _fluid_exchange_node.has_method("get_fluid_frame_json"):
		return _parse_json_reply(_fluid_exchange_node.call("get_fluid_frame_json", after_cursor), "get_fluid_frame_json")
	return {"ok": true, "fallback": true, "cursor": after_cursor, "sites": [], "events": []}


func export_fluid_snapshot() -> Dictionary:
	if has_native_fluid_exchange() and _fluid_exchange_node.has_method("export_fluid_snapshot_json"):
		return _parse_json_reply(_fluid_exchange_node.call("export_fluid_snapshot_json"), "export_fluid_snapshot_json")
	return {"ok": true, "fallback": true, "snapshot": ""}


func restore_fluid_snapshot(snapshot_json: String) -> Dictionary:
	if has_native_fluid_exchange() and _fluid_exchange_node.has_method("restore_fluid_snapshot_json"):
		return _parse_json_reply(_fluid_exchange_node.call("restore_fluid_snapshot_json", snapshot_json), "restore_fluid_snapshot_json")
	return {"ok": true, "fallback": true}


# ------------------------------------------------------------------------------
# M3-10 SeedTerrainEditsNode API (with graceful pure-script fallback)
# ------------------------------------------------------------------------------

func has_native_terrain_edits() -> bool:
	return _terrain_edits_node != null and is_instance_valid(_terrain_edits_node)


func get_terrain_edits_node() -> Node:
	return _terrain_edits_node


func set_terrain_edits_node(node: Node, take_ownership: bool = false) -> bool:
	if _terrain_edits_node == node and _terrain_edits_node != null and is_instance_valid(_terrain_edits_node):
		if _context != null:
			_context.terrain_edits_node = _terrain_edits_node
		_sync_shared_terrain_edits_to_streamer()
		return true
	if _terrain_edits_node != null and is_instance_valid(_terrain_edits_node) and _owns_terrain_edits_node:
		if _terrain_edits_node.get_parent() != null:
			_terrain_edits_node.get_parent().remove_child(_terrain_edits_node)
		_terrain_edits_node.free()
	_terrain_edits_node = node if (node != null and is_instance_valid(node)) else null
	_owns_terrain_edits_node = take_ownership and _terrain_edits_node != null
	if _context != null:
		_context.terrain_edits_node = _terrain_edits_node
	_sync_shared_terrain_edits_to_streamer()
	return has_native_terrain_edits()


func bind_terrain_streamer(streamer: Node) -> bool:
	if streamer == null or not is_instance_valid(streamer):
		return false
	if has_native_terrain_edits():
		if streamer.has_method("set_shared_terrain_edits_node"):
			return bool(streamer.call("set_shared_terrain_edits_node", _terrain_edits_node, false))
		return false
	if streamer.has_method("get_terrain_edits_node"):
		var ts_edits: Variant = streamer.call("get_terrain_edits_node")
		if ts_edits is Node and is_instance_valid(ts_edits):
			_terrain_edits_node = ts_edits as Node
			_owns_terrain_edits_node = false
			if _context != null:
				_context.terrain_edits_node = _terrain_edits_node
			return true
	return false


func _resolve_live_terrain_streamer() -> Node:
	var streaming: Variant = _peer(&"world_streaming")
	if streaming != null:
		if streaming.has_method("get_terrain_streamer"):
			var ts_v: Variant = streaming.call("get_terrain_streamer")
			if ts_v is Node and is_instance_valid(ts_v):
				return ts_v as Node
		var raw_ts: Variant = streaming.get("_terrain_streamer")
		if raw_ts is Node and is_instance_valid(raw_ts):
			return raw_ts as Node
	var w: Variant = _world()
	if w != null:
		var wts: Variant = w.get("_terrain_streamer")
		if wts is Node and is_instance_valid(wts):
			return wts as Node
	return null


func _sync_shared_terrain_edits_to_streamer() -> void:
	var ts: Node = _resolve_live_terrain_streamer()
	if ts != null and has_native_terrain_edits() and ts.has_method("set_shared_terrain_edits_node"):
		ts.call("set_shared_terrain_edits_node", _terrain_edits_node, false)


func stage_terrain_edit_set(edit_set_dict: Dictionary) -> Dictionary:
	var reply: Dictionary = {}
	if has_native_terrain_edits() and _terrain_edits_node.has_method("stage_edit_set_json"):
		reply = _parse_json_reply(_terrain_edits_node.call("stage_edit_set_json", JSON.stringify(edit_set_dict)), "stage_edit_set_json")
	else:
		var tid: int = _fallback_terrain_next_token
		_fallback_terrain_next_token += 1
		_fallback_terrain_edit_tokens[tid] = {"state": "staged", "edit_set": edit_set_dict.duplicate(true)}
		reply = {"ok": true, "fallback": true, "token_id": tid, "state": "staged"}
	if bool(reply.get("ok", false)):
		var tok: int = int(reply.get("token_id", 0))
		if tok > 0:
			_staged_edit_meta_by_token[tok] = edit_set_dict.duplicate(true)
	return reply


func commit_terrain_edit_token(token_id: int) -> Dictionary:
	var reply: Dictionary = {}
	if has_native_terrain_edits() and _terrain_edits_node.has_method("commit_token"):
		reply = _parse_json_reply(_terrain_edits_node.call("commit_token", token_id), "commit_token")
	else:
		if not _fallback_terrain_edit_tokens.has(token_id):
			return {"ok": false, "fallback": true, "reason": "unknown_token"}
		(_fallback_terrain_edit_tokens[token_id] as Dictionary)["state"] = "committed"
		reply = {"ok": true, "fallback": true, "token_id": token_id, "state": "committed"}
	var staged_meta: Dictionary = _staged_edit_meta_by_token.get(token_id, {}) as Dictionary
	_staged_edit_meta_by_token.erase(token_id)
	if bool(reply.get("ok", false)) and not staged_meta.is_empty():
		var ts: Node = _resolve_live_terrain_streamer()
		if ts != null and ts.has_method("notify_external_terrain_edit"):
			var wpos: Vector3 = Vector3.INF
			var raw_pos: Variant = staged_meta.get("world_pos", null)
			if raw_pos is Vector3:
				wpos = raw_pos as Vector3
			elif raw_pos is Array and (raw_pos as Array).size() >= 3:
				var pa: Array = raw_pos as Array
				wpos = Vector3(float(pa[0]), float(pa[1]), float(pa[2]))
			var radius_m: float = float(staged_meta.get("radius_m", 4.0))
			var delta_y: float = float(staged_meta.get("delta_y", 0.0))
			var rev_val: int = int(staged_meta.get("rev", reply.get("rev", -1)))
			var brick_coords: Array = []
			for br_v: Variant in (staged_meta.get("bricks", []) as Array):
				if br_v is Dictionary and (br_v as Dictionary).get("coord", null) is Array:
					brick_coords.append((br_v as Dictionary)["coord"])
			if wpos.is_finite() or not brick_coords.is_empty():
				reply["streamer_sync"] = ts.call("notify_external_terrain_edit", wpos, radius_m, delta_y, rev_val, brick_coords)
	return reply


func cancel_terrain_edit_token(token_id: int) -> Dictionary:
	_staged_edit_meta_by_token.erase(token_id)
	if has_native_terrain_edits() and _terrain_edits_node.has_method("cancel_token"):
		return _parse_json_reply(_terrain_edits_node.call("cancel_token", token_id), "cancel_token")
	if not _fallback_terrain_edit_tokens.has(token_id):
		return {"ok": false, "fallback": true, "reason": "unknown_token"}
	(_fallback_terrain_edit_tokens[token_id] as Dictionary)["state"] = "cancelled"
	return {"ok": true, "fallback": true, "token_id": token_id, "state": "cancelled"}


func get_active_terrain_revision(scope_id: String) -> int:
	if has_native_terrain_edits() and _terrain_edits_node.has_method("get_active_revision"):
		return int(_terrain_edits_node.call("get_active_revision", scope_id))
	return 0


func get_pending_terrain_edit_count() -> int:
	if has_native_terrain_edits() and _terrain_edits_node.has_method("get_pending_count"):
		return int(_terrain_edits_node.call("get_pending_count"))
	var pending: int = 0
	for rec_v: Variant in _fallback_terrain_edit_tokens.values():
		if rec_v is Dictionary and str((rec_v as Dictionary).get("state", "")) == "staged":
			pending += 1
	return pending


# ------------------------------------------------------------------------------
# M1-11 Service Contract API
# ------------------------------------------------------------------------------

func set_focused_target(target_id: String) -> void:
	_focused_target_id = target_id.strip_edges()


func get_focused_target() -> String:
	return _focused_target_id


func toggle_door(door_id: String) -> bool:
	var clean: String = door_id.strip_edges()
	if clean.is_empty():
		return false
	var next_open: bool = not bool(_door_states.get(clean, false))
	_door_states[clean] = next_open
	_interaction_count += 1
	if _context != null:
		_context.emit_domain_event(&"interaction.door_toggled", {
			"door_id": clean,
			"is_open": next_open,
		}, _last_tick)
	return next_open


func open_chest(chest_id: String) -> Dictionary:
	var clean: String = chest_id.strip_edges()
	if clean.is_empty():
		return {"ok": false, "reason": "empty_chest_id"}
	if _opened_chests.has(clean):
		return {"ok": true, "chest_id": clean, "already_opened": true}
	_opened_chests.append(clean)
	_interaction_count += 1
	if _context != null:
		_context.emit_domain_event(&"interaction.chest_opened", {"chest_id": clean}, _last_tick)
	return {"ok": true, "chest_id": clean, "already_opened": false}


func set_sluice_open(is_open: bool) -> Dictionary:
	var w: Variant = _world()
	if w != null and w._runtime_node != null and is_instance_valid(w._runtime_node):
		return set_world_sluice_open(is_open)
	_sluice_open = is_open
	_interaction_count += 1
	if _context != null:
		_context.emit_domain_event(&"interaction.sluice_changed", {"is_open": _sluice_open}, _last_tick)
	return {"ok": true, "sluice_open": _sluice_open}


func is_sluice_open() -> bool:
	return _sluice_open


func dispatch_interaction(target_id: String, verb: String, payload: Dictionary = {}) -> Dictionary:
	_interaction_count += 1
	return {
		"ok": true,
		"target_id": target_id,
		"verb": verb,
		"interaction_count": _interaction_count,
		"payload": payload.duplicate(true),
	}


# ------------------------------------------------------------------------------
# World Host Hydro-Mill, Magnet Pool (+ M2-08 Precincts), Doors, Chests, Delve
# ------------------------------------------------------------------------------

func init_hydro_mill_systems() -> void:
	var w: Variant = _world()
	if w == null:
		return
	build_empty_stone_trough_and_canal()
	spawn_dynamic_crates()

	if not bool(w._is_headless) and w.world_env != null:
		w.call("_setup_compositor_effect")

	if w.fluid_interaction != null:
		w.fluid_interaction.ensure_initialized()
		var anchor_pos: Vector3 = w.hydro_anchor.global_position if w.hydro_anchor != null else Vector3(-4.0, 0.0, -2.0)
		w.fluid_interaction.set_stream_environment(
			anchor_pos + Vector3(-1.3, 0.0, -0.8),
			anchor_pos + Vector3(0.3, 6.2, 0.8),
			anchor_pos.y + 6.0,
			Vector3(0.4, -3.6, 0.0),
			float(w.WEATHER_MODES[w._weather_index]["rain_rate"]),
			"water"
		)
		w.fluid_interaction.register_container_store("bucket", 28.0, 0.0, "water")
		w.fluid_interaction.register_trough(
			"mill_trough",
			anchor_pos + Vector3(1.2, 0.0, -1.0),
			anchor_pos + Vector3(3.6, 1.15, 1.0),
			180.0,
			0.0,
			"water"
		)

	if w.bucket_controller != null:
		if w.fluid_interaction != null:
			w.bucket_controller.bind_fluid_interaction(w.fluid_interaction)
		w.bucket_controller.set_meta("interactable_id", "hydro_mill_bucket")
		w.bucket_controller.set_meta("interactable_kind", "bucket_pickup")
		w.bucket_controller.set_meta("interactable_label", "橡木水桶")
		w.bucket_controller.set_meta("interactable_hint", "按 E 舀起/提桶 | 切 [2] 左接右倒")

	if w.water_spell != null:
		w.water_spell.register_water_store("caster_reservoir", 200000000, 120000000, "water")
		w.water_spell.register_water_store("hydro_canal_spring", 1000000000, 1000000000, "water")

	if w.waterwheel_rig != null:
		w.waterwheel_rig.set_stream_connected(_sluice_open)
		w.waterwheel_rig.set_millstone_load(1.6)
		if w.waterwheel_rig.has_method("hydrate_catalog_visual") and w._hydrator is SeedAssetHydrator:
			w.waterwheel_rig.hydrate_catalog_visual(w._hydrator as SeedAssetHydrator)

	if w.bucket_controller != null and w.bucket_controller.has_method("hydrate_catalog_visual") and w._hydrator is SeedAssetHydrator:
		w.bucket_controller.hydrate_catalog_visual(w._hydrator as SeedAssetHydrator)

	if w.bucket_controller != null and w.hydro_anchor != null:
		var anchor_wpos: Vector3 = w.hydro_anchor.global_position
		w.bucket_controller.waterfall_catch_position = anchor_wpos + BUCKET_WATERFALL_LOCAL_POS
		w.bucket_controller.carry_over_trough_position = anchor_wpos + BUCKET_CARRY_LOCAL_POS
		var bench_wpos: Vector3 = anchor_wpos + BUCKET_BENCH_LOCAL_POS
		var prev_sync: bool = w.bucket_controller.sync_to_physics
		w.bucket_controller.sync_to_physics = false
		if w.bucket_controller.has_method("seat_on_support_surface"):
			w.bucket_controller.seat_on_support_surface(Vector2(bench_wpos.x, bench_wpos.z), bench_wpos.y + BUCKET_BENCH_HEIGHT_M)
		else:
			w.bucket_controller.rest_position = Vector3(bench_wpos.x, bench_wpos.y + BUCKET_BENCH_HEIGHT_M, bench_wpos.z)
			w.bucket_controller.set_pose_immediate(w.bucket_controller.rest_position, Vector3.ZERO)
			w.bucket_controller.release_manual_pose_override()
		if w.bucket_controller.is_inside_tree() and w.bucket_controller.get_rid().is_valid():
			PhysicsServer3D.body_set_state(
				w.bucket_controller.get_rid(),
				PhysicsServer3D.BODY_STATE_TRANSFORM,
				w.bucket_controller.global_transform
			)
		w.bucket_controller.sync_to_physics = prev_sync

	if w.hydro_anchor != null and w.sluice_gate != null:
		if w.hydro_anchor.get_node_or_null("SluiceArchwayFrame") == null:
			var eff_h: SeedAssetHydrator = w._hydrator as SeedAssetHydrator if (w._hydrator is SeedAssetHydrator) else null
			SluiceGate.upgrade_existing_sluice_node(w.sluice_gate, w.hydro_anchor, eff_h)

	if w.mpm_controller != null:
		w.mpm_controller.bind_scene_actors(w.waterwheel_rig, w.bucket_controller, w._compositor_effect, _dynamic_crates)
		w.mpm_controller.set_sluice_open(_sluice_open)

	var vspine: SeedVesselFillSpineScript = ensure_vessel_fill_spine()
	if vspine != null:
		if w.fluid_interaction != null:
			vspine.bind_fluid_interaction(w.fluid_interaction)
		if w.stone_trough_root != null and is_instance_valid(w.stone_trough_root):
			vspine.mount_vessel(w.stone_trough_root, {
				"id": "mill_trough",
				"closedShell": true,
				"defaultRecipe": "hydro_stone_trough",
				"cavityShape": "rect",
				"min": Vector3(-0.93, 0.25, -0.73),
				"max": Vector3(0.93, 0.85, 0.73),
				"rim_y": 0.90,
				"capacityL": 180.0,
				"start_dry": true,
				"use_external_surface": true,
				"bind_ledger": false,
				"macro_buoyant": true,
			})

	sync_mill_state_from_rust()


func _make_sculpted_masonry_material() -> Material:
	if ResourceLoader.exists("res://shaders/capital_cobble_relief.gdshader"):
		var sh: Shader = ResourceLoader.load("res://shaders/capital_cobble_relief.gdshader") as Shader
		if sh != null:
			var sm := ShaderMaterial.new()
			sm.shader = sh
			return sm
	return SeedGroundMaterial.shared()


func _make_surface_shader_material(albedo: Color, roughness_val: float, metallic_val: float = 0.0) -> ShaderMaterial:
	var sm := ShaderMaterial.new()
	if ResourceLoader.exists(SEED_SURFACE_SHADER_PATH):
		sm.shader = ResourceLoader.load(SEED_SURFACE_SHADER_PATH) as Shader
	sm.set_shader_parameter("base_albedo", albedo)
	sm.set_shader_parameter("base_roughness", clampf(roughness_val, 0.04, 1.0))
	sm.set_shader_parameter("base_metallic", clampf(metallic_val, 0.0, 1.0))
	return sm


func build_empty_stone_trough_and_canal() -> void:
	var w: Variant = _world()
	if w == null or w.hydro_anchor == null:
		return

	var masonry_mat: Material = _make_sculpted_masonry_material()
	var eff_h: SeedAssetHydrator = w._hydrator as SeedAssetHydrator if (w._hydrator is SeedAssetHydrator) else null

	var cliff_node: Node = w.hydro_anchor.get_node_or_null("CanalCliff")
	if cliff_node is Node3D:
		var cmi: MeshInstance3D = cliff_node.get_node_or_null("CliffMesh") as MeshInstance3D
		if cmi != null and (cmi.mesh == null or cmi.mesh is BoxMesh):
			cmi.mesh = LocalGeometry.prism(Vector3(3.8, 6.0, 5.4), 0.16, Color(0.44, 0.42, 0.39, 1.0), 0.35)
			cmi.material_override = masonry_mat

	for z_off: float in [-0.93, 0.93]:
		var wall_name: String = "CanalWall_%s" % ("N" if z_off < 0.0 else "S")
		if w.hydro_anchor.get_node_or_null(wall_name) != null:
			continue
		var wall := StaticBody3D.new()
		wall.name = wall_name
		wall.position = Vector3(-2.88, 6.52, z_off)
		var wall_sz := Vector3(3.45, 1.05, 0.42)
		var wmesh := MeshInstance3D.new()
		wmesh.name = "CanalFlumeMasonry"
		wmesh.mesh = LocalGeometry.prism(wall_sz, 0.06, Color(0.46, 0.44, 0.41, 1.0), 0.5)
		wmesh.material_override = masonry_mat
		wall.add_child(wmesh)
		var wcol := CollisionShape3D.new()
		var wshape := BoxShape3D.new()
		wshape.size = wall_sz
		wcol.shape = wshape
		wall.add_child(wcol)
		w.hydro_anchor.add_child(wall)

	if w.stone_trough_root != null:
		if w.stone_trough_root.get_node_or_null("TroughBody") == null:
			var trough_body := StaticBody3D.new()
			trough_body.name = "TroughBody"
			w.stone_trough_root.add_child(trough_body)

			var parts: Array[Dictionary] = [
				{"name": "Base", "pos": Vector3(0.0, 0.125, 0.0), "size": Vector3(2.4, 0.25, 2.0)},
				{"name": "WallN", "pos": Vector3(0.0, 0.70, -0.875), "size": Vector3(2.4, 0.90, 0.25)},
				{"name": "WallS", "pos": Vector3(0.0, 0.70, 0.875), "size": Vector3(2.4, 0.90, 0.25)},
				{"name": "WallW", "pos": Vector3(-1.075, 0.70, 0.0), "size": Vector3(0.25, 0.90, 1.50)},
				{"name": "WallE", "pos": Vector3(1.075, 0.60, 0.0), "size": Vector3(0.25, 0.70, 1.50)},
			]
			for p: Dictionary in parts:
				var pc := CollisionShape3D.new()
				pc.name = str(p["name"]) + "Collider"
				var bs := BoxShape3D.new()
				bs.size = p["size"] as Vector3
				pc.shape = bs
				pc.position = p["pos"] as Vector3
				trough_body.add_child(pc)

		if w.stone_trough_root.get_node_or_null("SculptedPlungeTrough") == null:
			var trough_holder := Node3D.new()
			trough_holder.name = "SculptedPlungeTrough"
			w.stone_trough_root.add_child(trough_holder)
			var hydrated_trough: bool = false
			if eff_h != null and FileAccess.file_exists("res://assets/catalog/c6_home_bluestone_water_trough.glb"):
				var t_xf := Transform3D(Basis.IDENTITY.scaled(Vector3(1.32, 1.05, 1.85)), Vector3(0.0, 0.02, 0.0))
				var th: Dictionary = eff_h.hydrate_asset("c6_home_bluestone_water_trough", trough_holder, t_xf, {"node_name": "CatalogBluestonePlungeTrough", "collision": false})
				hydrated_trough = bool(th.get("ok", false)) and str(th.get("hydrated_from", "fallback")) != "fallback"
			if not hydrated_trough:
				var fallback_trough := MeshInstance3D.new()
				fallback_trough.name = "CarvedBluestoneTroughShell"
				fallback_trough.mesh = LocalGeometry.prism(Vector3(2.4, 0.88, 2.0), 0.08, Color(0.42, 0.45, 0.48, 1.0), 0.5)
				fallback_trough.position = Vector3(0.0, 0.44, 0.0)
				fallback_trough.material_override = masonry_mat
				trough_holder.add_child(fallback_trough)

		if _trough_water_mesh == null:
			var trough_poly := PackedVector2Array([
				Vector2(-0.93, -0.73),
				Vector2(0.93, -0.73),
				Vector2(0.93, 0.73),
				Vector2(-0.93, 0.73),
			])
			_trough_water_mat = SeedWaterDomainRenderer.water_material(&"trough")
			_trough_water_body = SeedWaterDomainRenderer.mount_body(w.stone_trough_root, {
				"id": "DynamicTroughWaterBody",
				"kind": &"trough",
				"polygon": trough_poly,
				"surface_y": 0.28,
				"bed_sampler": func(_x: float, _z: float) -> float: return 0.10,
				"flow_dir": Vector2(1.0, 0.0),
				"flow_mps": 0.08,
				"shore_style": &"masonry",
				"material": _trough_water_mat,
				"synchronous": true,
				"surface_node_name": "DynamicTroughWaterSurface",
			})
			_trough_water_mesh = _trough_water_body.get_node_or_null("DynamicTroughWaterSurface") as MeshInstance3D
			if _trough_water_mesh == null:
				for ch: Node in _trough_water_body.get_children():
					if ch is MeshInstance3D:
						_trough_water_mesh = ch as MeshInstance3D
						_trough_water_mesh.name = "DynamicTroughWaterSurface"
						break
			_trough_water_body.visible = false
			if _trough_water_mesh != null:
				_trough_water_mesh.visible = false

		attach_interactable(
			w.stone_trough_root,
			"hydro_mill_trough",
			"water_trough",
			"蓝石水渠石槽",
			"按 E 倒入橡木水桶清水 / 检视水量",
			Vector3(2.5, 1.2, 2.1)
		)

	if w.hydro_anchor.get_node_or_null("SluiceLever") == null:
		var lever_holder := Node3D.new()
		lever_holder.name = "SluiceLever"
		lever_holder.position = Vector3(-0.9, 0.0, 2.6)
		w.hydro_anchor.add_child(lever_holder)
		var lever_post := MeshInstance3D.new()
		lever_post.name = "SculptedLeverPedestal"
		lever_post.mesh = LocalGeometry.prism(Vector3(0.46, 0.92, 0.46), 0.05, Color(0.44, 0.42, 0.39, 1.0), 0.5)
		lever_post.position = Vector3(0.0, 0.46, 0.0)
		lever_post.material_override = masonry_mat
		lever_holder.add_child(lever_post)
		var lever_arm := MeshInstance3D.new()
		lever_arm.name = "SculptedIronLeverHandle"
		lever_arm.mesh = LocalGeometry.lathe(0.032, 0.042, 0.78, 10, Color(0.26, 0.24, 0.22, 1.0))
		lever_arm.position = Vector3(0.0, 1.12, 0.0)
		lever_arm.rotation_degrees = Vector3(0.0, 0.0, 22.0)
		var arm_mat: ShaderMaterial = _make_surface_shader_material(Color(0.26, 0.24, 0.22, 1.0), 0.42, 0.65)
		lever_arm.material_override = arm_mat
		lever_holder.add_child(lever_arm)
		attach_interactable(
			lever_holder,
			"hydro_sluice_lever",
			"sluice_lever",
			"水磨坊水闸",
			"按 E 或 G 开关水磨坊水闸",
			Vector3(0.9, 1.5, 0.9)
		)

	build_sculpted_bucket_support_bench(w.hydro_anchor, masonry_mat)

	var rogue_door: Node = w.hydro_anchor.get_node_or_null("DoorFrame_door_millhouse_main")
	if rogue_door != null:
		w.hydro_anchor.remove_child(rogue_door)
		rogue_door.free()
	var mill_door_world: Vector3 = Vector3(-312.0, 34.0, -496.0)
	if not bool(w._using_track_a3_world):
		mill_door_world = w.hydro_anchor.global_position + Vector3(6.0, 0.0, -14.0)
	_interactive_doors["door_millhouse_main"] = {
		"id": "door_millhouse_main",
		"label": "水磨坊木门",
		"pivot": null,
		"world_position": mill_door_world,
		"open": false,
		"current_angle_rad": 0.0,
		"target_angle_rad": 0.0,
	}


func build_sculpted_bucket_support_bench(parent_node: Node3D, masonry_mat: Material) -> void:
	if parent_node == null or parent_node.get_node_or_null("BucketSupportBench") != null:
		return
	var bench := StaticBody3D.new()
	bench.name = "BucketSupportBench"
	bench.position = BUCKET_BENCH_LOCAL_POS
	bench.set_meta("support_top_local_y", BUCKET_BENCH_HEIGHT_M)
	bench.set_meta("bench_size", BUCKET_BENCH_SIZE)
	parent_node.add_child(bench)

	var top_thick: float = 0.10
	var leg_h: float = BUCKET_BENCH_HEIGHT_M - top_thick
	var bw: float = BUCKET_BENCH_SIZE.x
	var bd: float = BUCKET_BENCH_SIZE.z

	for x_sgn: float in [-1.0, 1.0]:
		var leg_mi := MeshInstance3D.new()
		leg_mi.name = "SculptedBenchStoneLeg_%s" % ("W" if x_sgn < 0.0 else "E")
		leg_mi.mesh = LocalGeometry.prism(Vector3(0.22, leg_h, bd - 0.12), 0.025, Color(0.45, 0.44, 0.41, 1.0), 0.7)
		leg_mi.position = Vector3(x_sgn * (bw * 0.5 - 0.18), leg_h * 0.5, 0.0)
		leg_mi.material_override = masonry_mat
		bench.add_child(leg_mi)

	var oak_mat: ShaderMaterial = _make_surface_shader_material(Color(0.58, 0.42, 0.26, 1.0), 0.76, 0.0)
	var deck_mi := MeshInstance3D.new()
	deck_mi.name = "SculptedBenchOakDeck"
	deck_mi.mesh = LocalGeometry.prism(Vector3(bw, top_thick, bd), 0.02, Color(0.52, 0.36, 0.21, 1.0), 0.8)
	deck_mi.position = Vector3(0.0, BUCKET_BENCH_HEIGHT_M - top_thick * 0.5, 0.0)
	deck_mi.material_override = oak_mat
	bench.add_child(deck_mi)

	var brace_mi := MeshInstance3D.new()
	brace_mi.name = "SculptedBenchOakStretcher"
	brace_mi.mesh = LocalGeometry.prism(Vector3(bw - 0.26, 0.10, 0.14), 0.015, Color(0.44, 0.30, 0.17, 1.0), 0.8)
	brace_mi.position = Vector3(0.0, leg_h * 0.42, 0.0)
	brace_mi.material_override = oak_mat
	bench.add_child(brace_mi)

	var col := CollisionShape3D.new()
	col.name = "BucketBenchCollider"
	var bshape := BoxShape3D.new()
	bshape.size = BUCKET_BENCH_SIZE
	col.shape = bshape
	col.position = Vector3(0.0, BUCKET_BENCH_HEIGHT_M * 0.5, 0.0)
	bench.add_child(col)


func spawn_interactive_hinged_door(
	parent_node: Node3D,
	door_id: String,
	label_zh: String,
	local_pos: Vector3,
	base_rot_y_deg: float
) -> void:
	var frame_root := Node3D.new()
	frame_root.name = "DoorFrame_" + door_id
	frame_root.position = local_pos
	frame_root.rotation_degrees = Vector3(0.0, base_rot_y_deg, 0.0)
	parent_node.add_child(frame_root)

	var pivot := Node3D.new()
	pivot.name = "DoorHingePivot"
	pivot.position = Vector3(-0.55, 0.0, 0.0)
	frame_root.add_child(pivot)

	var wood_mat: ShaderMaterial = _make_surface_shader_material(Color(0.56, 0.40, 0.25, 1.0), 0.78, 0.0)

	var leaf := MeshInstance3D.new()
	leaf.name = "DoorLeafMesh"
	leaf.mesh = LocalGeometry.prism(Vector3(1.10, 2.20, 0.12), 0.025, Color(0.44, 0.28, 0.16, 1.0), 0.6)
	leaf.position = Vector3(0.55, 1.10, 0.0)
	leaf.material_override = wood_mat
	pivot.add_child(leaf)

	var band_mat: ShaderMaterial = _make_surface_shader_material(Color(0.28, 0.29, 0.32, 1.0), 0.42, 0.75)
	var handle := MeshInstance3D.new()
	handle.name = "DoorIronHandle"
	handle.mesh = LocalGeometry.prism(Vector3(0.14, 0.08, 0.20), 0.015, Color(0.24, 0.25, 0.28, 1.0), 1.0)
	handle.position = Vector3(0.95, 1.05, 0.0)
	handle.material_override = band_mat
	pivot.add_child(handle)

	attach_interactable(pivot, door_id, "door", label_zh, "按 E 推开木门", Vector3(1.15, 2.25, 0.30))
	pivot.set_meta("is_open", false)

	_interactive_doors[door_id] = {
		"id": door_id,
		"label": label_zh,
		"pivot": pivot,
		"open": false,
		"current_angle_rad": 0.0,
		"target_angle_rad": 0.0,
	}


func spawn_dynamic_crates() -> void:
	var w: Variant = _world()
	if w == null or w.hydro_anchor == null:
		return
	var crate_root := Node3D.new()
	crate_root.name = "DynamicCrates"
	w.hydro_anchor.add_child(crate_root)

	var eff_h: SeedAssetHydrator = w._hydrator as SeedAssetHydrator if (w._hydrator is SeedAssetHydrator) else null
	var has_catalog_crate: bool = eff_h != null and FileAccess.file_exists("res://assets/catalog/pi_item_cargo_crate.glb")
	var crate_mat: ShaderMaterial = _make_surface_shader_material(Color(0.64, 0.48, 0.30, 1.0), 0.80, 0.0)

	var offsets: Array[Vector3] = [
		Vector3(3.65, 0.55, 1.65),
		Vector3(4.25, 0.55, 0.85),
	]
	for i: int in range(offsets.size()):
		var body := RigidBody3D.new()
		body.name = "MillCrate_%d" % i
		body.mass = 4.2
		body.position = offsets[i]
		body.linear_damp = 0.14
		body.angular_damp = 0.20
		var crate_hydrated: bool = false
		if has_catalog_crate:
			var ch: Dictionary = eff_h.hydrate_asset(
				"pi_item_cargo_crate",
				body,
				Transform3D(Basis.IDENTITY.scaled(Vector3(0.76, 0.76, 0.76)), Vector3(0.0, -0.34, 0.0)),
				{"node_name": "CatalogMillCrate_%d" % i, "collision": false}
			)
			crate_hydrated = bool(ch.get("ok", false)) and str(ch.get("hydrated_from", "fallback")) != "fallback"
		if not crate_hydrated:
			var mi := MeshInstance3D.new()
			mi.name = "SculptedMillCrate_%d" % i
			mi.mesh = LocalGeometry.prism(Vector3(0.68, 0.68, 0.68), 0.04, Color(0.56, 0.39, 0.22, 1.0), 1.0)
			mi.material_override = crate_mat
			body.add_child(mi)
		var cs := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = Vector3(0.68, 0.68, 0.68)
		cs.shape = bs
		body.add_child(cs)
		crate_root.add_child(body)
		_dynamic_crates.append(body)


func align_hydro_mill_anchor_to_world(layout: Dictionary) -> void:
	var w: Variant = _world()
	if w == null or w.hydro_anchor == null or not layout.has("hydro_mill_anchor"):
		return
	var target_anchor: Vector3 = layout["hydro_mill_anchor"] as Vector3
	var old_anchor: Vector3 = w.hydro_anchor.global_position
	var delta_vec: Vector3 = target_anchor - old_anchor

	var had_sluice_sync: bool = false
	if w.sluice_gate != null:
		had_sluice_sync = w.sluice_gate.sync_to_physics
		w.sluice_gate.sync_to_physics = false
	var had_bucket_sync: bool = false
	if w.bucket_controller != null:
		had_bucket_sync = w.bucket_controller.sync_to_physics
		w.bucket_controller.sync_to_physics = false

	w.hydro_anchor.global_position = target_anchor

	if w.sluice_gate != null:
		var sluice_y: float = _sluice_open_y if _sluice_open else _sluice_closed_y
		w.sluice_gate.position = Vector3(SLUICE_LOCAL_X, sluice_y, SLUICE_LOCAL_Z)
		if w.sluice_gate.is_inside_tree() and w.sluice_gate.get_rid().is_valid():
			PhysicsServer3D.body_set_state(
				w.sluice_gate.get_rid(),
				PhysicsServer3D.BODY_STATE_TRANSFORM,
				w.sluice_gate.global_transform
			)
		w.sluice_gate.sync_to_physics = had_sluice_sync

	if w.mpm_controller != null and delta_vec.length_squared() >= 1e-4:
		w.mpm_controller.domain_min += delta_vec
		w.mpm_controller.source_position += delta_vec

	if w.bucket_controller != null:
		var bench_world: Vector3 = target_anchor + BUCKET_BENCH_LOCAL_POS
		var grounded_rest: Vector3 = Vector3(bench_world.x, bench_world.y + BUCKET_BENCH_HEIGHT_M, bench_world.z)
		w.bucket_controller.rest_position = grounded_rest
		w.bucket_controller.waterfall_catch_position = target_anchor + BUCKET_WATERFALL_LOCAL_POS
		w.bucket_controller.carry_over_trough_position = target_anchor + BUCKET_CARRY_LOCAL_POS
		if w.bucket_controller.has_method("seat_on_support_surface"):
			w.bucket_controller.seat_on_support_surface(Vector2(bench_world.x, bench_world.z), bench_world.y + BUCKET_BENCH_HEIGHT_M)
		else:
			w.bucket_controller.position = grounded_rest - target_anchor
			w.bucket_controller.set_pose_immediate(grounded_rest, Vector3.ZERO)
			w.bucket_controller.release_manual_pose_override()
		if w.bucket_controller.is_inside_tree() and w.bucket_controller.get_rid().is_valid():
			PhysicsServer3D.body_set_state(
				w.bucket_controller.get_rid(),
				PhysicsServer3D.BODY_STATE_TRANSFORM,
				w.bucket_controller.global_transform
			)
		w.bucket_controller.sync_to_physics = had_bucket_sync

	if w.waterwheel_rig != null:
		if w.waterwheel_rig.axle_anchor != null and w.waterwheel_rig.axle_anchor.get_rid().is_valid():
			PhysicsServer3D.body_set_state(
				w.waterwheel_rig.axle_anchor.get_rid(),
				PhysicsServer3D.BODY_STATE_TRANSFORM,
				w.waterwheel_rig.axle_anchor.global_transform
			)
		if w.waterwheel_rig.wheel_body != null and w.waterwheel_rig.wheel_body.get_rid().is_valid():
			w.waterwheel_rig.wheel_body.position = Vector3.ZERO
			PhysicsServer3D.body_set_state(
				w.waterwheel_rig.wheel_body.get_rid(),
				PhysicsServer3D.BODY_STATE_TRANSFORM,
				w.waterwheel_rig.global_transform
			)

	var cliff: Node = w.hydro_anchor.get_node_or_null("CanalCliff")
	if cliff is StaticBody3D and (cliff as StaticBody3D).get_rid().is_valid():
		PhysicsServer3D.body_set_state(
			(cliff as StaticBody3D).get_rid(),
			PhysicsServer3D.BODY_STATE_TRANSFORM,
			(cliff as StaticBody3D).global_transform
		)


func attach_interactable(
	parent_node: Node3D,
	interact_id: String,
	interact_kind: String,
	interact_label: String,
	interact_hint: String,
	box_size: Vector3
) -> void:
	parent_node.set_meta("interactable_id", interact_id)
	parent_node.set_meta("interactable_kind", interact_kind)
	parent_node.set_meta("interactable_label", interact_label)
	parent_node.set_meta("interactable_hint", interact_hint)

	var body := StaticBody3D.new()
	body.name = "InteractCollider"
	body.set_meta("interactable_id", interact_id)
	body.set_meta("interactable_kind", interact_kind)
	body.set_meta("interactable_label", interact_label)
	body.set_meta("interactable_hint", interact_hint)
	var col := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = box_size
	col.shape = shape
	col.position = Vector3(0.0, box_size.y * 0.5, 0.0)
	body.add_child(col)
	parent_node.add_child(body)


func refresh_interaction_magnet_pool() -> void:
	var w: Variant = _world()
	if w == null or _interaction_ray == null or not is_instance_valid(_interaction_ray):
		return
	var pool: Array[Dictionary] = []
	var seen_ids: Dictionary = {}

	# 1. Track A3 Living Voxel NPCs
	if w._npc_ecology != null and is_instance_valid(w._npc_ecology) and w._npc_ecology.has_method("get_npcs"):
		var npcs: Array = w._npc_ecology.call("get_npcs") as Array
		for npc_raw: Variant in npcs:
			if not (npc_raw is Dictionary):
				continue
			var npc: Dictionary = npc_raw as Dictionary
			var nnode: Variant = npc.get("node", null)
			if typeof(nnode) == TYPE_OBJECT and is_instance_valid(nnode) and nnode is Node3D:
				var nid: String = str(npc.get("id", ""))
				seen_ids[nid] = true
				pool.append({
					"interactable_id": nid,
					"interactable_kind": "blacksmith_npc" if str(npc.get("role", "")) == "blacksmith" else "npc",
					"interactable_label": str(npc.get("name_zh", npc.get("id", "居民"))),
					"interactable_hint": "按 E 对话 / 委托 / 交易",
					"world_position": (nnode as Node3D).global_position,
					"node": nnode,
					"npc_role": str(npc.get("role", "town_guard")),
				})

	# 2. Track A3 WorldStream Interactables (including Capital M2-08 precinct interactables)
	var world_iacts: Variant = w._world_layout_cache.get("interactables", [])
	if world_iacts is Array:
		for it_raw: Variant in (world_iacts as Array):
			if it_raw is Dictionary:
				var it: Dictionary = (it_raw as Dictionary).duplicate(false)
				var it_id: String = str(it.get("interactable_id", it.get("id", "")))
				if not it_id.is_empty():
					seen_ids[it_id] = true
				if str(it.get("interactable_kind", "")) == "chest":
					if not it_id.is_empty() and not _interactive_chests.has(it_id):
						_interactive_chests[it_id] = {
							"id": it_id,
							"label": str(it.get("interactable_label", "樟木箱")),
							"node": it.get("node", null),
							"opened": false,
							"open_progress": 0.0,
						}
				pool.append(it)

	# 2b. M2-08 Capital & Regional Town Precinct Interactables from WorldStreamingService
	var streaming: Variant = w._svc_streaming
	if streaming != null and streaming.has_method("get_all_precinct_interactables"):
		var precinct_list: Array = streaming.call("get_all_precinct_interactables") as Array
		for p_raw: Variant in precinct_list:
			if not (p_raw is Dictionary):
				continue
			var pr: Dictionary = p_raw as Dictionary
			var pid: String = str(pr.get("interactable_id", pr.get("id", "")))
			if pid.is_empty() or seen_ids.has(pid):
				continue
			seen_ids[pid] = true
			pool.append({
				"interactable_id": pid,
				"interactable_kind": str(pr.get("interactable_kind", pr.get("kind", "precinct_interactable"))),
				"interactable_label": str(pr.get("interactable_label", pr.get("label", pid))),
				"interactable_hint": str(pr.get("interactable_hint", "按 E 交互")),
				"world_position": pr.get("world_position", pr.get("pos", Vector3.ZERO)),
				"precinct_id": str(pr.get("precinct_id", "")),
				"node": pr.get("node", null),
			})

	# 3. Hydro-Mill core interactive stations
	if w.bucket_controller != null:
		pool.append({
			"interactable_id": "hydro_mill_bucket",
			"interactable_kind": "bucket_pickup",
			"interactable_label": "橡木水桶",
			"interactable_hint": "按 E 舀起瀑布清水 / 切 [2] 倒水",
			"world_position": w.bucket_controller.global_position,
			"node": w.bucket_controller,
		})
	if w.stone_trough_root != null:
		pool.append({
			"interactable_id": "hydro_mill_trough",
			"interactable_kind": "water_trough",
			"interactable_label": "干石槽",
			"interactable_hint": "按 E 倒入干石槽 / 检视水量",
			"world_position": w.stone_trough_root.global_position,
			"node": w.stone_trough_root,
		})
	if w.hydro_anchor != null:
		var lever: Node3D = w.hydro_anchor.get_node_or_null("SluiceLever") as Node3D
		if lever != null:
			pool.append({
				"interactable_id": "hydro_sluice_lever",
				"interactable_kind": "sluice_lever",
				"interactable_label": "水磨坊水闸",
				"interactable_hint": "按 E 或 G 开关水磨坊水闸",
				"world_position": lever.global_position,
				"node": lever,
			})

	# 4. Interactive hinged doors & building doorway portals
	for did: Variant in _interactive_doors.keys():
		var drec: Dictionary = _interactive_doors[did] as Dictionary
		var pnode: Variant = drec.get("pivot", null)
		if typeof(pnode) == TYPE_OBJECT and is_instance_valid(pnode) and pnode is Node3D:
			pool.append({
				"interactable_id": str(drec["id"]),
				"interactable_kind": "door",
				"interactable_label": str(drec["label"]),
				"interactable_hint": "按 E 开合木门",
				"world_position": (pnode as Node3D).global_position,
				"node": pnode,
				"is_open": bool(drec["open"]),
			})
		elif drec.get("world_position", null) is Vector3:
			pool.append({
				"interactable_id": str(drec["id"]),
				"interactable_kind": "door",
				"interactable_label": str(drec["label"]),
				"interactable_hint": "按 E 进出水磨坊木门",
				"world_position": drec["world_position"] as Vector3,
				"node": null,
				"is_open": bool(drec["open"]),
			})

	# 5. Track B7 Deepwell Entrance Portal / Dungeon Portals & Chests
	if _dungeon_delve != null and is_instance_valid(_dungeon_delve):
		var in_dung: bool = bool(_dungeon_delve.call("is_in_dungeon")) if _dungeon_delve.has_method("is_in_dungeon") else false
		if not in_dung:
			var p_node: Node3D = _dungeon_delve.call("get_overworld_portal_node") as Node3D if _dungeon_delve.has_method("get_overworld_portal_node") else null
			var p_pos: Vector3 = _dungeon_delve.call("get_overworld_portal_position") as Vector3 if _dungeon_delve.has_method("get_overworld_portal_position") else Vector3(-792.0, 36.0, -832.0)
			pool.append({
				"interactable_id": "deepwell_entrance_portal",
				"interactable_kind": "dungeon_portal",
				"interactable_label": "深井地下城入口 (第 1 层)",
				"interactable_hint": "[E] 进入深井地下城 (第 1 层)",
				"portal_action": "enter_deepwell",
				"target_floor": 1,
				"world_position": p_pos,
				"node": p_node,
				"priority": 95,
			})
		else:
			var cur_fl: int = int(_dungeon_delve.call("get_current_floor")) if _dungeon_delve.has_method("get_current_floor") else 1
			var ret_pos: Vector3 = _dungeon_delve.get("_current_return_portal_pos") as Vector3
			pool.append({
				"interactable_id": "dw_f%02d_return_portal" % cur_fl,
				"interactable_kind": "dungeon_portal",
				"interactable_label": "深井返回传送门",
				"interactable_hint": "[E] 返回地表 (边境遗迹)",
				"portal_action": "return_to_overworld",
				"world_position": ret_pos,
				"priority": 95,
			})
			if cur_fl < 100:
				var nxt_pos: Vector3 = _dungeon_delve.get("_current_next_floor_pos") as Vector3
				pool.append({
					"interactable_id": "dw_f%02d_next_stairs" % cur_fl,
					"interactable_kind": "dungeon_portal",
					"interactable_label": "下行石阶 (前往第 %d 层)" % (cur_fl + 1),
					"interactable_hint": "[E] 前往第 %d 层" % (cur_fl + 1),
					"portal_action": "descend_next_floor",
					"target_floor": cur_fl + 1,
					"world_position": nxt_pos,
					"priority": 94,
				})
			if _dungeon_delve.has_method("get_active_chests"):
				var d_chests: Array = _dungeon_delve.call("get_active_chests") as Array
				for ch_raw: Variant in d_chests:
					if ch_raw is Dictionary:
						var ch: Dictionary = ch_raw as Dictionary
						if not bool(ch.get("opened", false)):
							pool.append({
								"interactable_id": str(ch.get("chest_id", "")),
								"interactable_kind": "chest",
								"interactable_label": str(ch.get("label_zh", "深井宝箱")),
								"interactable_hint": "[E] 开启深井宝箱",
								"chest_id": str(ch.get("chest_id", "")),
								"world_position": ch.get("world_pos", Vector3.ZERO) as Vector3,
								"node": ch.get("node", null),
							})

	# 6. Track B8 Craft & Economy Stations
	if w._station_economy != null and is_instance_valid(w._station_economy) and w._station_economy.has_method("get_station_nodes"):
		var st_nodes: Array = w._station_economy.call("get_station_nodes") as Array
		for s_raw: Variant in st_nodes:
			if s_raw is Dictionary:
				var s: Dictionary = s_raw as Dictionary
				var stype: String = str(s.get("station_type", ""))
				var snode: Variant = s.get("node", null)
				var snode_valid: bool = typeof(snode) == TYPE_OBJECT and is_instance_valid(snode) and snode is Node
				var slabel: String = str((snode as Node).get_meta("interactable_label", stype)) if snode_valid else stype
				var shint: String = str((snode as Node).get_meta("interactable_hint", "按 E 打开工坊")) if snode_valid else "按 E 打开工坊"
				pool.append({
					"interactable_id": "station_" + stype,
					"interactable_kind": stype,
					"station_type": stype,
					"interactable_label": slabel,
					"interactable_hint": shint,
					"world_position": s.get("pos", Vector3.ZERO) as Vector3,
					"node": snode,
				})

	# 7. Micro-Landscape Diorama Interactables
	if w._micro_landscape != null and is_instance_valid(w._micro_landscape) and w._micro_landscape.has_method("get_interactables"):
		var ml_iacts: Array = w._micro_landscape.call("get_interactables") as Array
		for mi_raw: Variant in ml_iacts:
			if mi_raw is Dictionary:
				var mi: Dictionary = mi_raw as Dictionary
				var did: String = str(mi.get("diorama_id", ""))
				var aid: String = str(mi.get("anchor_id", ""))
				pool.append({
					"interactable_id": "micro_%s_%s" % [did, aid],
					"interactable_kind": "micro_landscape_anchor",
					"diorama_id": did,
					"anchor_id": aid,
					"interactable_label": str(mi.get("label_zh", mi.get("kind", "微景观奇观"))),
					"interactable_hint": "按 E 探索微景观交互点",
					"world_position": mi.get("world_pos", Vector3.ZERO) as Vector3,
					"node": mi.get("node", null),
				})

	# 7b. Live Capital & Wilderness Surface Loot Chests
	for cre_rec: Dictionary in w._surface_loot_chest_records:
		var cnode: Variant = cre_rec.get("node", null)
		if cnode is Node3D and is_instance_valid(cnode):
			pool.append({
				"interactable_id": str(cre_rec.get("id", "")),
				"interactable_kind": "chest",
				"interactable_label": str(cre_rec.get("label", "秘银扣樟木宝箱")),
				"interactable_hint": "按 E 开启宝箱",
				"world_position": (cnode as Node3D).global_position,
				"node": cnode,
			})

	# 8. V04-SAIL Harbor Quay Boarding Gangplank & Brigantine Helm
	if w._vessel_helm_ctrl != null and is_instance_valid(w._vessel_helm_ctrl):
		var quay_sock: Node = w._vessel_helm_ctrl.find_child("HarborQuayBoardingSocket", true, false)
		if typeof(quay_sock) == TYPE_OBJECT and is_instance_valid(quay_sock) and quay_sock is Node3D:
			pool.append({
				"interactable_id": "harbor_brigantine_boarding_gangplank",
				"interactable_kind": "vessel_boarding",
				"interactable_label": "30米双桅商船登船跳板",
				"interactable_hint": "[E] 登船掌舵",
				"action_verb": "登船掌舵",
				"priority": 95,
				"world_position": (quay_sock as Node3D).global_position,
				"node": quay_sock,
			})
		if w._vessel_wind_rig != null and is_instance_valid(w._vessel_wind_rig) and w._vessel_wind_rig.has_method("get_helm_station_node"):
			var helm_nd: Variant = w._vessel_wind_rig.call("get_helm_station_node")
			if typeof(helm_nd) == TYPE_OBJECT and is_instance_valid(helm_nd) and helm_nd is Node3D:
				pool.append({
					"interactable_id": "harbor_brigantine_helm_wheel",
					"interactable_kind": "vessel_helm",
					"interactable_label": "双桅商船舵轮",
					"interactable_hint": "[E] 登船掌舵",
					"action_verb": "登船掌舵",
					"priority": 96,
					"world_position": (helm_nd as Node3D).global_position,
					"node": helm_nd,
				})

	_interaction_ray.bind_actor_node(w.player)
	_interaction_ray.set_proximity_candidates(pool)


func step_hydro_mill_physics(delta: float) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var step_res: Dictionary = {}
	if w._runtime_node != null and is_instance_valid(w._runtime_node) and w._runtime_node.has_method("mill_step_physics"):
		var safe_dt: float = clampf(delta, 0.0, 0.25)
		if safe_dt > 0.0:
			var raw_step: Variant = w._runtime_node.call("mill_step_physics", safe_dt)
			if raw_step is Dictionary and bool((raw_step as Dictionary).get("ok", false)):
				step_res = raw_step as Dictionary
				apply_authoritative_mill_telemetry(step_res, true)

	var auth_open: bool = _sluice_open
	var auth_omega: float = float(step_res.get("wheel_omega_rad_s", _last_rust_mill_state.get("wheel_omega_rad_s", 0.0)))
	if w._waterfall_volume_mesh != null and is_instance_valid(w._waterfall_volume_mesh):
		w._waterfall_volume_mesh.visible = auth_open
	if w.waterwheel_rig != null:
		w.waterwheel_rig.set_stream_connected(auth_open)
		if auth_open and auth_omega > 0.05 and w.waterwheel_rig.wheel_body != null:
			var center: Vector3 = w.waterwheel_rig.get_wheel_center()
			var blades: Array[Dictionary] = w.waterwheel_rig.get_blade_sample_points()
			var jet_vel := Vector3(2.4, -4.6, 0.0)
			for b: Dictionary in blades:
				var pt: Vector3 = b["world_point"] as Vector3
				if pt.x < center.x - 0.12 and pt.y > center.y - 0.95 and pt.y < center.y + 1.35:
					var surf_v: Vector3 = b["surface_velocity"] as Vector3
					var rel_v: Vector3 = jet_vel - surf_v
					w.waterwheel_rig.apply_fluid_impulse(pt, rel_v * (0.36 * delta))

	if auth_open and w.mpm_controller != null and not bool(w._is_headless):
		_mpm_spawn_accum += delta
		if _mpm_spawn_accum >= 0.12:
			_mpm_spawn_accum = 0.0
			var spawns: Array[Dictionary] = []
			var src: Vector3 = w.mpm_controller.source_position
			var svel: Vector3 = w.mpm_controller.source_velocity
			var cap: int = maxi(w.mpm_controller.max_particles, 64)
			for i: int in range(6):
				var off_z: float = (float(i) - 2.5) * 0.12
				spawns.append({
					"position": src + Vector3(0.0, 0.0, off_z),
					"mass_kg": 0.125,
					"velocity": svel,
					"target_particle_slot": (_mpm_particle_cursor + i) % cap,
					"tile_slot": 0,
					"source_boundary_id": 1,
				})
			_mpm_particle_cursor = (_mpm_particle_cursor + 6) % cap
			w.mpm_controller.submit_authorized_spawn_ticket({
				"authorized": true,
				"ticket_id": int(w._cmd_seq) + 1,
				"budget_mass_mg": 750000,
			}, spawns)


	step_vessel_fills(delta)


func sync_mill_state_from_rust() -> Dictionary:
	var w: Variant = _world()
	if w == null or w._runtime_node == null or not is_instance_valid(w._runtime_node) or not w._runtime_node.has_method("mill_query_state"):
		return {"ok": false, "reason": "runtime_unavailable"}
	var raw_q: Variant = w._runtime_node.call("mill_query_state")
	if raw_q is Dictionary and bool((raw_q as Dictionary).get("ok", false)):
		var q: Dictionary = raw_q as Dictionary
		apply_authoritative_mill_telemetry(q, false)
		return q
	return {"ok": false, "reason": "mill_query_failed"}


func apply_authoritative_mill_telemetry(st: Dictionary, emit_production_fx: bool) -> void:
	var w: Variant = _world()
	if w == null or st.is_empty():
		return
	_last_rust_mill_state = st.duplicate(true)
	if st.has("sluice_aperture"):
		_sluice_open = float(st.get("sluice_aperture", 0.0)) > 0.05
	if w._waterfall_volume_mesh != null and is_instance_valid(w._waterfall_volume_mesh):
		w._waterfall_volume_mesh.visible = _sluice_open
	if w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime):
		var sluice_q: float = float(st.get("sluice_aperture", 1.0 if _sluice_open else 0.0))
		w._city_composition_runtime.update_sluice_state(_sluice_open, sluice_q, -1.0)
	if st.has("accumulated_j"):
		_total_hydro_work_j = float(st.get("accumulated_j", _total_hydro_work_j))
	var req_j: float = maxf(1.0, float(st.get("required_power_per_sack_j", 36.0)))
	if st.has("available_power_j"):
		_flour_progress = clampf(float(st.get("available_power_j", 0.0)) / req_j, 0.0, 1.0)
	if st.has("flour_sacks"):
		var auth_sacks: int = int(st.get("flour_sacks", 0))
		w._inventory["flour_sacks"] = auth_sacks
		w._inventory["flour"] = auth_sacks
	if st.has("total_flour_produced"):
		var tot_flour: int = int(st.get("total_flour_produced", _last_rust_mill_total_flour))
		var newly_milled: int = tot_flour - _last_rust_mill_total_flour
		_last_rust_mill_total_flour = tot_flour
		w._rust_milled_flour_qty = int(st.get("flour_sacks", 0))
		if emit_production_fx and newly_milled > 0:
			if w.hud != null:
				w.hud.push_log("Rust 水磨坊权威研磨: 新增精磨面粉 +%d 袋 (库存 %d 袋 | 做功 %.1f J)。" % [newly_milled, int(w._inventory["flour_sacks"]), _total_hydro_work_j], "action")
				var pop_pos: Vector3 = w.hydro_anchor.global_position + Vector3(0.5, 2.5, 0.0) if w.hydro_anchor != null else Vector3.ZERO
				w.hud.spawn_world_popup(pop_pos, "+%d 精磨面粉" % newly_milled, Color(1.0, 0.92, 0.56, 1.0), 1.05, w.player.camera if w.player != null else null)
			w.call("_refresh_hud_panels")
	if st.has("bucket_liters"):
		var b_l: float = float(st.get("bucket_liters", 0.0))
		var b_cap: float = maxf(1.0, float(st.get("bucket_capacity_liters", 6.0)))
		if w.player != null and w.player.has_method("update_viewmodel_bucket_water"):
			w.player.update_viewmodel_bucket_water(b_l, b_cap)
		if w.bucket_controller != null:
			w.bucket_controller.apply_ledger_receipt({
				"liquid_mass_mg": int(round(b_l * 1000000.0)),
				"capacity_mg": int(round(b_cap * 1000000.0)),
				"liquid_kind": "water",
				"liquid_uid": 1,
				"state": "carrying" if b_l > 0.01 else "empty",
			})
	if st.has("trough_liters"):
		update_trough_water_visual(float(st.get("trough_liters", 0.0)))
	if st.has("quest_stage"):
		w.call("_sync_mill_quest_entry", st)


func update_trough_water_visual(trough_liters: float) -> void:
	if _trough_water_mesh == null or not is_instance_valid(_trough_water_mesh):
		return
	var fill_ratio: float = clampf(trough_liters / 20.0, 0.0, 1.0)
	var show_water: bool = trough_liters > 0.05
	var target_y: float = lerpf(0.28, 0.78, fill_ratio)
	if _trough_water_body != null and is_instance_valid(_trough_water_body):
		_trough_water_body.visible = show_water
		_trough_water_body.position.y = target_y
		_trough_water_mesh.visible = show_water
	else:
		_trough_water_mesh.visible = show_water
		_trough_water_mesh.position.y = target_y
	if _vessel_fill_spine != null and is_instance_valid(_vessel_fill_spine) and _vessel_fill_spine.has_vessel("mill_trough"):
		_vessel_fill_spine.set_vessel_fill_ratio("mill_trough", fill_ratio, true)


func mill_step_authoritative(dt_sec: float) -> Dictionary:
	var w: Variant = _world()
	if w == null or w._runtime_node == null or not is_instance_valid(w._runtime_node) or not w._runtime_node.has_method("mill_step_physics"):
		return {"ok": false, "reason": "runtime_unavailable"}
	var raw_res: Variant = w._runtime_node.call("mill_step_physics", dt_sec)
	if raw_res is Dictionary:
		var res: Dictionary = raw_res as Dictionary
		if bool(res.get("ok", false)):
			apply_authoritative_mill_telemetry(res, true)
		return res
	return {"ok": false, "reason": "invalid_reply"}


func mill_scoop_water(liters: float = 6.0) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	var res: Dictionary = w.call("submit_runtime_command", "mill_bucket_scoop", {"liters": liters}) as Dictionary
	if bool(res.get("ok", false)):
		sync_mill_state_from_rust()
		var b_l: float = float(res.get("bucket_liters", 0.0))
		var b_pos: Vector3 = w.bucket_controller.global_position if w.bucket_controller != null else (w.player.global_position if w.player != null else Vector3.ZERO)
		if w.player != null and w.player.has_method("trigger_viewmodel_action"):
			w.player.trigger_viewmodel_action("scoop")
		w.call("_play_sfx", "bucket_scoop", b_pos)
		if w.vfx_pool != null and not bool(w._is_headless):
			w.vfx_pool.spawn_routed_effect("splash", b_pos + Vector3(0.0, 0.5, 0.0), Vector3.UP, Vector3(0.0, 2.2, 0.0), 1.1, 65, -1)
		if w.hud != null:
			w.hud.spawn_world_popup(b_pos + Vector3(0.0, 1.0, 0.0), "接水 %.1f L" % b_l, Color(0.36, 0.82, 1.0, 1.0), 1.0, w.player.camera if w.player != null else null)
			w.hud.push_log("橡木水桶权威舀水: 当前 %.1f L (质量守恒误差 %.6f L)。" % [b_l, float(res.get("mass_conservation_error_l", 0.0))], "action")
		w.call("_refresh_hud_panels")
	return res


func mill_pour_trough(liters: float = 6.0) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	var res: Dictionary = w.call("submit_runtime_command", "mill_bucket_pour_trough", {"liters": liters}) as Dictionary
	if bool(res.get("ok", false)):
		sync_mill_state_from_rust()
		var t_l: float = float(res.get("trough_liters", 0.0))
		var b_l: float = float(res.get("bucket_liters", 0.0))
		var b_pos: Vector3 = w.stone_trough_root.global_position if w.stone_trough_root != null else (w.player.global_position if w.player != null else Vector3.ZERO)
		if w.player != null and w.player.has_method("trigger_viewmodel_action"):
			w.player.trigger_viewmodel_action("pour")
		w.call("_play_sfx", "bucket_pour", b_pos)
		if w.vfx_pool != null and not bool(w._is_headless):
			w.vfx_pool.spawn_routed_effect("splash", b_pos + Vector3(0.0, 0.5, 0.0), Vector3.UP, Vector3(0.0, 1.8, 0.0), 1.15, 70, -1)
		if w.hud != null:
			w.hud.spawn_world_popup(b_pos + Vector3(0.0, 1.0, 0.0), "石槽 %.1f L" % t_l, Color(0.32, 0.80, 1.0, 1.0), 1.05, w.player.camera if w.player != null else null)
			w.hud.push_log("蓝石石槽权威注水: 桶余 %.1f L | 石槽 %.1f L (守恒误差 %.6f L)。" % [b_l, t_l, float(res.get("mass_conservation_error_l", 0.0))], "action")
		w.call("_refresh_hud_panels")
	return res


func set_world_sluice_open(is_open: bool) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	var target_ap: float = 1.0 if is_open else 0.0
	var cmd_res: Dictionary = w.call("submit_runtime_command", "mill_set_sluice", {
		"gate_id": "sluice_mill_main",
		"aperture": target_ap,
	}) as Dictionary
	if not bool(cmd_res.get("ok", false)):
		return cmd_res
	_sluice_open = is_open
	if w.hydro_anchor != null:
		w.call("_play_sfx", "sluice_gate", w.hydro_anchor.global_position + Vector3(-1.33, 6.8, 0.0))
	if w.mpm_controller != null:
		w.mpm_controller.set_sluice_open(_sluice_open)
	if w.waterwheel_rig != null:
		w.waterwheel_rig.set_stream_connected(_sluice_open)
	if w._waterfall_volume_mesh != null and is_instance_valid(w._waterfall_volume_mesh):
		w._waterfall_volume_mesh.visible = _sluice_open
	if w._city_composition_runtime != null and is_instance_valid(w._city_composition_runtime):
		w._city_composition_runtime.update_sluice_state(_sluice_open, 1.0 if _sluice_open else 0.0, -1.0)
	if w.vfx_pool != null and not bool(w._is_headless) and w.hydro_anchor != null:
		w.vfx_pool.spawn_routed_effect("splash", w.hydro_anchor.global_position + Vector3(-1.0, 3.0, 0.0), Vector3.UP, Vector3(1.5, -2.5, 0.0), 1.4, 80, -1)
	sync_mill_state_from_rust()
	if w.hud != null:
		var pop_pos: Vector3 = (w.hydro_anchor.global_position + Vector3(-1.0, 4.2, 0.0)) if w.hydro_anchor != null else Vector3.ZERO
		w.hud.spawn_world_popup(pop_pos, "水闸开启" if _sluice_open else "水闸关闭", Color(0.44, 0.88, 1.0, 1.0), 1.2, w.player.camera if w.player != null else null)
		w.hud.show_toast("水磨坊水闸已%s" % ("开启 (水流驱动水车做功)" if _sluice_open else "关闭 (水车阻尼停转)"))
	return cmd_res


func apply_relief_edit_v5(edit_dict: Dictionary) -> Dictionary:
	var w: Variant = _world()
	if w == null or int(w._generator_version) != int(w.DEFAULT_GENERATOR_VERSION) or not bool(w._v5_relief_active):
		return {"ok": false, "rejected": true, "reason": "relief_v5_not_active"}
	var normalized_edit: Dictionary = w.call("_normalize_relief_edit_dict", edit_dict) as Dictionary
	if not bool(normalized_edit.get("ok", false)):
		return {"ok": false, "rejected": true, "reason": str(normalized_edit.get("reason", "invalid_relief_edit"))}
	var canonical: Dictionary = normalized_edit["edit"] as Dictionary
	var rust_arg: Dictionary = w.call("_relief_edit_to_rust_arg", canonical) as Dictionary

	var res_v: Variant = null
	if w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._terrain_streamer.has_method("apply_relief_edit_v5"):
		res_v = w._terrain_streamer.call("apply_relief_edit_v5", rust_arg)
	elif w._world_gen_node != null and is_instance_valid(w._world_gen_node) and w._world_gen_node.has_method("apply_relief_edit_v5"):
		res_v = w._world_gen_node.call("apply_relief_edit_v5", rust_arg)
	else:
		return {"ok": false, "rejected": true, "reason": "relief_edit_backend_unavailable"}

	if not (res_v is Dictionary):
		return {"ok": false, "rejected": true, "reason": "relief_edit_non_dict"}
	var res: Dictionary = res_v as Dictionary
	if bool(res.get("ok", false)) and not bool(res.get("rejected", false)):
		w._v5_relief_edits.append(canonical)
		var rev_v: Variant = res.get("revision", null)
		if rev_v is Dictionary:
			w._terrain_edit_revision = int((rev_v as Dictionary).get("terrain_edit_revision", int(w._terrain_edit_revision) + 1))
		else:
			w._terrain_edit_revision = int(w._terrain_edit_revision) + 1
	return res


func apply_terrain_crater_edit(world_pos: Vector3, radius_m: float = 2.6, delta_y: float = -0.45) -> Dictionary:
	var w: Variant = _world()
	if w == null:
		return {"ok": false, "reason": "world_unavailable"}
	if int(w._generator_version) == int(w.DEFAULT_GENERATOR_VERSION) and bool(w._v5_relief_active):
		var v5_edit: Dictionary = {
			"op_id": w._v5_relief_edits.size() + 1,
			"kind": "fill" if delta_y > 0.0 else "carve",
			"shape": "sphere",
			"center_xyz": [world_pos.x, world_pos.y, world_pos.z],
			"radius_m": maxf(radius_m, 0.5),
		}
		var v5_res: Dictionary = apply_relief_edit_v5(v5_edit)
		if not bool(v5_res.get("ok", false)):
			return v5_res
		if w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and not w._terrain_streamer.has_method("apply_relief_edit_v5") and w._terrain_streamer.has_method("apply_terrain_edit"):
			w._terrain_streamer.call("apply_terrain_edit", world_pos, radius_m, delta_y)
		return v5_res
	if w._terrain_streamer == null or not is_instance_valid(w._terrain_streamer) or not w._terrain_streamer.has_method("apply_terrain_edit"):
		return {"ok": false, "reason": "terrain_streamer_unavailable"}
	var legacy_res: Dictionary = w._terrain_streamer.call("apply_terrain_edit", world_pos, radius_m, delta_y) as Dictionary
	if bool(legacy_res.get("ok", false)):
		w._terrain_edit_revision = int(legacy_res.get("rev", int(w._terrain_edit_revision) + 1))
	return legacy_res


func init_track_b7_dungeon_delve() -> void:
	var w: Variant = _world()
	if w == null or not ResourceLoader.exists(TRACK_B7_DUNGEON_DELVE_PATH):
		return
	var d_res: Resource = ResourceLoader.load(TRACK_B7_DUNGEON_DELVE_PATH)
	if not (d_res is Script) or not (d_res as Script).can_instantiate():
		return
	var d_inst: Variant = (d_res as Script).new()
	if not (d_inst is Node):
		return
	_dungeon_delve = d_inst as Node
	_dungeon_delve.name = "SeedDungeonDelveRuntime"
	w.add_child(_dungeon_delve)
	if _dungeon_delve.has_method("initialize_director"):
		_dungeon_delve.call("initialize_director", w._world_seed, w._world_layout_cache)
	if _dungeon_delve.has_method("get_macro_world_summary"):
		var ms: Variant = _dungeon_delve.call("get_macro_world_summary")
		if ms is Dictionary:
			_last_macro_summary = ms as Dictionary
	_using_track_b7_dungeon = true


func step_dungeon_delve(delta: float) -> void:
	var w: Variant = _world()
	if w == null or _dungeon_delve == null or not is_instance_valid(_dungeon_delve):
		return
	if _dungeon_delve.has_method("step_delve"):
		var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO
		_dungeon_delve.call("step_delve", delta, p_pos)


func enter_deepwell_dungeon(floor_index: int = 1) -> Dictionary:
	var w: Variant = _world()
	if w == null or _dungeon_delve == null or not is_instance_valid(_dungeon_delve) or not _dungeon_delve.has_method("enter_deepwell_floor"):
		return {"ok": false, "reason": "dungeon_delve_unavailable"}
	var was_in_dung: bool = bool(_dungeon_delve.call("is_in_dungeon")) if _dungeon_delve.has_method("is_in_dungeon") else false
	if not was_in_dung and w.player != null and _dungeon_delve.has_method("set_overworld_return_pos"):
		var portal_p: Vector3 = _dungeon_delve.call("get_overworld_portal_position") as Vector3
		var ret_p: Vector3 = w.player.global_position if w.player.global_position.distance_to(portal_p) <= 30.0 else (portal_p + Vector3(0.0, 0.2, 4.5))
		_dungeon_delve.call("set_overworld_return_pos", ret_p)

	var res: Dictionary = _dungeon_delve.call("enter_deepwell_floor", floor_index, w._hydrator) as Dictionary
	if not bool(res.get("ok", false)):
		w.call("_play_sfx", "ui_error")
		return res

	w.call("release_combat_lock")
	if w.player != null:
		w.player.velocity = Vector3.ZERO
		w.player.global_position = res.get("spawn_pos", Vector3(0.0, -179.5, 2.5)) as Vector3
		var arm_len: float = w.player.spring_arm.spring_length if w.player.spring_arm != null else 0.0
		w.player.set_camera_orbit(0.0, -12.0, arm_len)
	if w.atmo_ctrl != null and w.player != null:
		w.atmo_ctrl.notify_teleport(w.player.global_position)

	w.call("_play_sfx", "door_open", w.player.global_position if w.player != null else Vector3.ZERO)
	var soc_dung: Variant = _peer(&"world_society")
	if soc_dung != null and soc_dung.has_method("notify_gameplay_event"):
		soc_dung.call("notify_gameplay_event", "dungeon_entered", {
			"floor_index": floor_index,
			"monster_count": int(res.get("monster_count", 0)),
		})
	refresh_interaction_magnet_pool()
	w.call("_refresh_hud_panels")
	if w.hud != null:
		w.hud.show_toast("已进入深井地下城 第 %d 层 (%s | %d 只魔物 | %d 宝箱)" % [
			floor_index,
			str(res.get("stratum", "F01-10")),
			int(res.get("monster_count", 0)),
			int(res.get("chest_count", 0)),
		], 2.6)
		w.hud.push_log("深井探索: 抵达第 %d 层, 入口返回传送门位于起始室。" % floor_index, "action")
	return res


func exit_deepwell_dungeon() -> Dictionary:
	var w: Variant = _world()
	if w == null or _dungeon_delve == null or not is_instance_valid(_dungeon_delve) or not _dungeon_delve.has_method("exit_to_overworld"):
		return {"ok": false, "reason": "dungeon_delve_unavailable"}
	var res: Dictionary = _dungeon_delve.call("exit_to_overworld") as Dictionary
	if not bool(res.get("ok", false)):
		return res

	w.call("release_combat_lock")
	var surface_pos: Vector3 = res.get("overworld_pos", w.call("_get_district_pos", "wilds_camp", Vector3(-740.0, 34.0, -620.0))) as Vector3
	if w.player != null:
		w.player.velocity = Vector3.ZERO
		w.player.global_position = surface_pos
	if w.atmo_ctrl != null:
		w.atmo_ctrl.notify_teleport(surface_pos)
	if w._world_stream != null and is_instance_valid(w._world_stream):
		if w._world_stream.has_method("update_around"):
			w._world_stream.call("update_around", surface_pos, w._quality_tier, 0.0)
		elif w._world_stream.has_method("update_streaming"):
			w._world_stream.call("update_streaming", surface_pos, w._quality_tier, 0.0)
	if w._terrain_streamer != null and is_instance_valid(w._terrain_streamer) and w._terrain_streamer.has_method("update_around"):
		w._terrain_streamer.call("update_around", surface_pos, w._quality_tier)
		w._last_terrain_stream_pos = surface_pos

	w.call("_play_sfx", "door_open", surface_pos)
	refresh_interaction_magnet_pool()
	w.call("_refresh_hud_panels")
	if w.hud != null:
		w.hud.show_toast("已从深井第 %d 层安全返回地表 (Zone W 边境遗迹)" % int(res.get("returned_from_floor", 1)), 2.4)
		w.hud.push_log("深井撤离: 已返回地表边境遗迹传送门。", "action")
	return res


func handle_interact_key() -> void:
	var w: Variant = _world()
	if w == null:
		return
	if w.player != null and w.player.is_in_hit_stop():
		w.player.buffer_input_action("interact")
		return
	if w.player != null and is_instance_valid(w._hunt) and w._hunt.workshop.pickup_near(w.player.global_position):
		return
	if bool(w._using_v04_vessel_helm) and w._vessel_helm_ctrl != null and is_instance_valid(w._vessel_helm_ctrl):
		if (w._vessel_helm_ctrl.has_method("is_at_helm") and bool(w._vessel_helm_ctrl.call("is_at_helm"))) or (w._vessel_helm_ctrl.has_method("can_board") and bool(w._vessel_helm_ctrl.call("can_board"))):
			w._vessel_helm_ctrl.call("handle_interact", false)
			return
	var handled_ray: bool = false
	if w.player != null and w.player.interaction_ray != null:
		handled_ray = w.player.interaction_ray.try_interact()
	if not handled_ray and bool(w._using_v04_combat_ecology) and w._combat_ecology_loop != null and is_instance_valid(w._combat_ecology_loop) and w._combat_ecology_loop.has_method("try_interact_e_naming"):
		var name_try: Variant = w._combat_ecology_loop.call("try_interact_e_naming", w.player.global_position if w.player != null else Vector3.ZERO, w.call("_get_player_forward"))
		if name_try is Dictionary and bool((name_try as Dictionary).get("ok", false)):
			return
	if not handled_ray and w._npc_ecology != null and is_instance_valid(w._npc_ecology) and w._npc_ecology.has_method("interact_nearest"):
		var res: Variant = w._npc_ecology.call("interact_nearest", w.player.global_position if w.player != null else Vector3.ZERO, w.call("_get_player_forward"), 4.8)
		if res is Dictionary and bool((res as Dictionary).get("ok", false)):
			present_ecology_interaction(res as Dictionary)


func present_ecology_interaction(rdict: Dictionary) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var kind: String = str(rdict.get("kind", ""))
	var cam: Camera3D = w.player.camera if w.player != null else null
	var p_pos: Vector3 = w.player.global_position if w.player != null else Vector3.ZERO

	if kind == "npc":
		var resolved_npc_id: String = str(rdict.get("npc_id", rdict.get("id", "")))
		var enriched: Dictionary = rdict.duplicate(true)
		if w._society_director != null and is_instance_valid(w._society_director) and w._society_director.has_method("open_dialogue"):
			var soc_id: String = str(w._society_director.call("resolve_npc_id", resolved_npc_id))
			var soc_dlg: Dictionary = w._society_director.call("open_dialogue", soc_id, w.call("_build_society_world_ctx")) as Dictionary
			if bool(soc_dlg.get("ok", false)):
				enriched["npc_id"] = str(soc_dlg.get("npc_id", soc_id))
				enriched["name_zh"] = str(soc_dlg.get("name_zh", enriched.get("name_zh", "居民")))
				enriched["role"] = str(soc_dlg.get("role", enriched.get("role", "npc")))
				enriched["dialogue_line"] = str(soc_dlg.get("greeting_zh", enriched.get("dialogue_line", "")))
				enriched["choices"] = soc_dlg.get("choices", [])
				enriched["faction_zh"] = str(soc_dlg.get("faction_zh", ""))
				enriched["faction_tier_zh"] = str(soc_dlg.get("faction_tier_zh", ""))
				enriched["shift_label_zh"] = str(soc_dlg.get("shift_label_zh", ""))
				enriched["featured_rumor"] = soc_dlg.get("featured_rumor", {})
				enriched["society_driven"] = true
		w._active_dialogue_npc = enriched
		w.call("_play_sfx", "ui_click")
		if w.hud != null:
			w.hud.open_npc_dialogue(enriched)
			w.call("_frame_speaker", resolved_npc_id)
			var line: String = str(enriched.get("dialogue_line", "已完成对话。"))
			w.hud.push_log(line, "dialogue")
		w.call("submit_runtime_command", "interact_object", {
			"object_id": "door_millhouse_main",
			"npc_id": str(enriched.get("npc_id", "")),
			"role": str(enriched.get("role", "npc")),
		})
		return

	if kind == "loot":
		var gold_gain: int = int(rdict.get("gold_gain", 15))
		w._inventory["copper"] = int(w._inventory.get("copper", 0)) + gold_gain
		w.call("_play_sfx", "coin_clink", p_pos)
		if w.hud != null:
			w.hud.spawn_world_popup(p_pos + Vector3(0.0, 1.6, 0.0), "+%dg" % gold_gain, Color(1.0, 0.88, 0.34, 1.0), 1.15, cam)
			w.hud.show_toast("拾取战利品: +%d 铜币!" % gold_gain, 2.0)
			w.hud.push_log("拾取 %s 战利品: 获得 %d 铜币。" % [str(rdict.get("name_zh", "猎物")), gold_gain], "action")
		w.call("submit_runtime_command", "interact_chest", {"object_id": "chest_harbor_supplies"})
		w.call("_refresh_hud_panels")
		return

	if w.hud != null:
		w.hud.push_log(str(rdict.get("dialogue_line", rdict.get("label", "已完成交互。"))), "dialogue" if rdict.has("dialogue_line") else "action")
	w.call("submit_runtime_command", "interact_object", {"object_id": "door_millhouse_main"})


func on_interacted(meta: Dictionary) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var iid: String = str(meta.get("interactable_id", ""))
	var kind: String = str(meta.get("interactable_kind", ""))
	var label: String = str(meta.get("interactable_label", kind))
	var wpos: Vector3 = meta.get("world_position", w.player.global_position if w.player != null else Vector3.ZERO) as Vector3
	var cam: Camera3D = w.player.camera if w.player != null else null
	_focused_target_id = iid
	_interaction_count += 1

	var portal_action: String = str(meta.get("portal_action", "")).strip_edges()
	if not portal_action.is_empty() or iid == "deepwell_entrance_portal" or iid.ends_with("_return_portal") or iid.ends_with("_next_stairs"):
		if portal_action == "return_to_overworld" or iid.ends_with("_return_portal"):
			exit_deepwell_dungeon()
			return
		var target_fl: int = maxi(1, int(meta.get("target_floor", 1)))
		enter_deepwell_dungeon(target_fl)
		return

	if _dungeon_delve != null and is_instance_valid(_dungeon_delve) and _dungeon_delve.has_method("is_in_dungeon") and bool(_dungeon_delve.call("is_in_dungeon")):
		if kind == "chest" or meta.has("chest_id"):
			var d_cid: String = str(meta.get("chest_id", iid))
			if _dungeon_delve.has_method("open_dungeon_chest"):
				var cres: Dictionary = _dungeon_delve.call("open_dungeon_chest", d_cid, 0) as Dictionary
				w.call("_play_sfx", "chest_open", wpos)
				if bool(cres.get("ok", false)):
					w._inventory["copper"] = int(w._inventory.get("copper", 0)) + 35
					var d_reward_id: String = str(cres.get("reward_id", "")).strip_edges()
					if not d_reward_id.is_empty():
						w._inventory[d_reward_id] = int(w._inventory.get(d_reward_id, 0)) + 1
					w.call("_play_sfx", "coin_clink", wpos)
					var rname: String = str(cres.get("reward_name_zh", d_reward_id if not d_reward_id.is_empty() else "深井秘宝"))
					var soc_dchest: Variant = _peer(&"world_society")
					if soc_dchest != null and soc_dchest.has_method("notify_gameplay_event"):
						soc_dchest.call("notify_gameplay_event", "chest_opened", {
							"chest_id": d_cid,
							"item_id": d_reward_id,
							"in_dungeon": true,
						})
					if w.hud != null:
						w.hud.spawn_world_popup(wpos + Vector3(0.0, 1.2, 0.0), "+35g | %s" % rname, Color(1.0, 0.88, 0.36, 1.0), 1.2, cam)
						w.hud.show_toast("开启深井宝箱: 获得 %s 与 +35 铜币!" % rname, 2.4)
				w.call("_refresh_hud_panels")
				return

	match kind:
		"vessel_boarding", "vessel_helm":
			if bool(w._using_v04_vessel_helm) and w._vessel_helm_ctrl != null and is_instance_valid(w._vessel_helm_ctrl):
				w._vessel_helm_ctrl.call("handle_interact", true)
				return
		"notice_board":
			var soc_nb: Variant = _peer(&"world_society")
			if soc_nb != null and soc_nb.has_method("discover_notice_board_quests"):
				var nb_res: Dictionary = soc_nb.call("discover_notice_board_quests", str(meta.get("district_id", w._active_district_id))) as Dictionary
				var offer_cnt: int = int(nb_res.get("total_available", 0))
				if w.hud != null:
					w.hud.show_toast("告示板委托已同步: 当前可接取 %d 项委托" % offer_cnt, 2.2)
					w.hud.push_log("告示板: 发现 %d 项可承接的城区与商行委托。" % offer_cnt, "action")
		"sluice_lever", "mechanism":
			set_world_sluice_open(not _sluice_open)
			var soc_sl: Variant = _peer(&"world_society")
			if soc_sl != null and soc_sl.has_method("notify_gameplay_event"):
				soc_sl.call("notify_gameplay_event", "sluice_toggled", {
					"sluice_open": _sluice_open,
					"target": "west_canyon_sluice",
					"interactable_id": iid,
				})
		"bucket_pickup", "pickup":
			w.call("select_hotbar_slot", 2)
			w.call("trigger_primary_action")
		"door":
			toggle_interactive_door(iid, meta)
		"chest":
			open_interactive_chest(iid, label, wpos, meta)
		"forge_anvil", "alchemy_bench", "cooking_hearth", "market_ledger":
			w.call("open_world_station", str(meta.get("station_type", kind)))
		"water_trough":
			var auth_bucket_l: float = float(_last_rust_mill_state.get("bucket_liters", 0.0))
			if int(w._active_hotbar_slot) == 2 and auth_bucket_l > 0.05:
				w.call("trigger_alternate_action")
			else:
				var vol: float = float(_last_rust_mill_state.get("trough_liters", 0.0))
				if w.hud != null:
					w.hud.spawn_world_popup(wpos + Vector3(0.0, 1.2, 0.0), "%.1f L" % vol, Color(0.42, 0.84, 1.0, 1.0), 1.0, cam)
					w.hud.push_log("%s 当前储水 %.1f L (目标 >= 10.0 L，由 Rust 守恒水体账本驱动)。" % [label, vol], "action")
		"quench_trough":
			w._inventory["water_vials"] = int(w._inventory.get("water_vials", 0)) + 1
			var soc_qt: Variant = _peer(&"world_society")
			if soc_qt != null and soc_qt.has_method("notify_gameplay_event"):
				soc_qt.call("notify_gameplay_event", "quench_water_drawn", {
					"target": "hydro_mill_trough",
					"item_id": "water_vials",
				})
			if w.hud != null:
				w.hud.spawn_world_popup(wpos + Vector3(0.0, 1.2, 0.0), "+1 Water Vial", Color(0.42, 0.84, 1.0, 1.0), 1.05, cam)
				w.hud.push_log("从 %s 取回净水瓶 +1 (总计 %d)。" % [label, int(w._inventory["water_vials"])], "action")
			w.call("submit_runtime_command", "bucket_scoop", {
				"from_id": "canal_basin",
				"to_id": "player_bucket",
				"liters": 1.0,
			})
		"shop_counter":
			var sacks: int = int(w._inventory.get("flour_sacks", 0))
			if sacks > 0:
				w._inventory["flour_sacks"] = sacks - 1
				w._inventory["copper"] = int(w._inventory.get("copper", 0)) + 25
				if w.hud != null:
					w.hud.spawn_world_popup(wpos + Vector3(0.0, 1.3, 0.0), "+25g", Color(1.0, 0.88, 0.34, 1.0), 1.2, cam)
					w.hud.push_log("在下城掌柜台售出精磨面粉 1 袋, 获得 25 铜币 (余额 %d)。" % int(w._inventory["copper"]), "action")
				var rust_item: String = "milled_flour" if int(w._rust_milled_flour_qty) > 0 else "wheat_grain"
				if int(w._rust_milled_flour_qty) > 0:
					w._rust_milled_flour_qty = int(w._rust_milled_flour_qty) - 1
				w.call("submit_runtime_command", "trade_sell", {
					"item_id": rust_item,
					"quantity": 1,
					"unit_price_copper": 25,
				})
			elif w.hud != null:
				w.hud.push_log("掌柜台: 水磨坊磨出面粉后可在此高价换取铜币。", "action")
		"workbench":
			w.call("open_world_station", "alchemy_bench")
		"blacksmith_npc", "quest_giver", "npc", "npc_miller", "npc_harbor", "npc_blacksmith", "npc_warden":
			w.call("_open_dialogue_for_npc_meta", iid, kind, label)
			if w.hud != null and w.hud.is_npc_dialogue_open():
				w.call("_frame_speaker", iid, meta.get("world_position", Vector3.INF))
		"creature":
			if w.hud != null:
				w.hud.push_log("侦察目标 %s: 切 [1] 长剑、[3/4] 水火法术或 [5] 精铁矿镐，按中键/R 软锁定。" % label, "action")
		"brazier":
			var soc_br: Variant = _peer(&"world_society")
			if soc_br != null and soc_br.has_method("notify_gameplay_event"):
				soc_br.call("notify_gameplay_event", "brazier_inspected", {
					"target": iid,
					"district_id": str(w._active_district_id),
				})
			if w.hud != null:
				w.hud.push_log("%s: 用 [3] 涌泉水术可扑灭并激起蒸汽, 用 [4] 烬焰火术可重燃热羽流。" % label, "action")
		"micro_landscape_anchor":
			if w._micro_landscape != null and is_instance_valid(w._micro_landscape) and w._micro_landscape.has_method("interact_anchor"):
				var ml_res: Dictionary = w._micro_landscape.call("interact_anchor", str(meta.get("diorama_id", "")), str(meta.get("anchor_id", ""))) as Dictionary
				if bool(ml_res.get("ok", false)):
					var soc_ml: Variant = _peer(&"world_society")
					if soc_ml != null and soc_ml.has_method("notify_gameplay_event"):
						soc_ml.call("notify_gameplay_event", "object_inspected", {
							"target": iid,
							"district_id": str(w._active_district_id),
						})
					if w.hud != null:
						w.hud.show_toast("微景观奇观交互完成: %s" % label, 2.0)
						w.hud.push_log("微景观奇观: %s 状态更新为 %s。" % [label, str(ml_res.get("state", "active"))], "action")
		_:
			if w.hud != null:
				w.hud.push_log("已交互: " + label, "action")
	w.call("_refresh_hud_panels")


func toggle_interactive_door(door_id: String, meta: Dictionary) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var rec: Dictionary = _interactive_doors.get(door_id, {}) as Dictionary
	var next_open: bool = not bool(rec.get("open", false))
	if not rec.is_empty():
		rec["open"] = next_open
		rec["target_angle_rad"] = deg_to_rad(92.0) if next_open else 0.0
		var pnode: Variant = rec.get("pivot", null)
		if pnode is Node3D and is_instance_valid(pnode):
			(pnode as Node3D).set_meta("is_open", next_open)
		_interactive_doors[door_id] = rec
	elif meta.get("node", null) is Node3D and is_instance_valid(meta["node"]):
		var dnode: Node3D = meta["node"] as Node3D
		next_open = not bool(dnode.get_meta("is_open", false))
		dnode.set_meta("is_open", next_open)
		dnode.rotate_y(deg_to_rad(85.0) if next_open else deg_to_rad(-85.0))
	_door_states[door_id] = next_open

	w.call("submit_runtime_command", "interact_door", {
		"object_id": "door_millhouse_main",
		"open": next_open,
	})
	var label: String = str(meta.get("interactable_label", "木门"))
	var door_wpos: Vector3 = meta.get("world_position", w.player.global_position if w.player != null else Vector3.ZERO) as Vector3
	w.call("_play_sfx", "door_open", door_wpos)
	if w.hud != null:
		w.hud.show_toast("%s 已%s" % [label, "推开" if next_open else "合上"], 1.5)
		w.hud.spawn_world_popup(door_wpos + Vector3(0.0, 1.8, 0.0), "OPEN" if next_open else "CLOSED", Color(0.98, 0.88, 0.56, 1.0), 1.0, w.player.camera if w.player != null else null)


func open_interactive_chest(chest_id: String, label: String, wpos: Vector3, meta: Dictionary) -> void:
	var w: Variant = _world()
	if w == null:
		return
	var crec: Dictionary = _interactive_chests.get(chest_id, {
		"id": chest_id,
		"label": label,
		"node": meta.get("node", null),
		"opened": false,
		"open_progress": 0.0,
	}) as Dictionary
	var already_open: bool = bool(crec.get("opened", false)) or _opened_chests.has(chest_id)
	crec["opened"] = true
	_interactive_chests[chest_id] = crec
	open_chest(chest_id)

	w.call("submit_runtime_command", "interact_chest", {"object_id": "chest_harbor_supplies"})
	var cam: Camera3D = w.player.camera if w.player != null else null
	w.call("_play_sfx", "chest_open", wpos)

	if not already_open:
		w._inventory["copper"] = int(w._inventory.get("copper", 0)) + 25
		w._inventory["ember_shards"] = int(w._inventory.get("ember_shards", 0)) + 1
		w.call("_play_sfx", "coin_clink", wpos)
		var soc_ch: Variant = _peer(&"world_society")
		if soc_ch != null and soc_ch.has_method("notify_gameplay_event"):
			soc_ch.call("notify_gameplay_event", "chest_opened", {
				"chest_id": chest_id,
				"item_id": "ember_shards",
				"district_id": str(w._active_district_id),
			})
		if w.hud != null:
			w.hud.spawn_world_popup(wpos + Vector3(0.0, 1.1, 0.0), "+25g  +1 Ember Shard", Color(1.0, 0.88, 0.36, 1.0), 1.2, cam)
			w.hud.show_toast("开启 %s: 获得 +25 铜币与余烬结晶 x1!" % label, 2.2)
			w.hud.push_log("已开启 %s, 缴获铜币 +25 与余烬结晶 x1。" % label, "action")
	elif w.hud != null:
		w.hud.show_toast("%s 已被搜寻一空" % label, 1.4)


func cleanup_interaction_runtime() -> void:
	_teardown_chemistry_field()
	_teardown_vessel_fill_spine()
	if _interaction_ray != null and is_instance_valid(_interaction_ray):
		_interaction_ray.clear_proximity_candidates()
	if _dungeon_delve != null and is_instance_valid(_dungeon_delve) and _dungeon_delve.has_method("clear_delve"):
		_dungeon_delve.call("clear_delve")
	_dungeon_delve = null
	_using_track_b7_dungeon = false
	if _trough_water_mesh != null and is_instance_valid(_trough_water_mesh):
		_trough_water_mesh.material_override = null
		_trough_water_mesh.mesh = null
	if _trough_water_body != null and is_instance_valid(_trough_water_body):
		if _trough_water_body.get_parent() != null:
			_trough_water_body.get_parent().remove_child(_trough_water_body)
		_trough_water_body.free()
	elif _trough_water_mesh != null and is_instance_valid(_trough_water_mesh):
		if _trough_water_mesh.get_parent() != null:
			_trough_water_mesh.get_parent().remove_child(_trough_water_mesh)
		_trough_water_mesh.free()
	_trough_water_body = null
	_trough_water_mesh = null
	if _trough_water_mat != null:
		_trough_water_mat.shader = null
	_trough_water_mat = null
	_last_rust_mill_state.clear()
	_dynamic_crates.clear()
	_interactive_doors.clear()
	_interactive_chests.clear()
	_last_macro_summary.clear()


func _parse_json_reply(raw: Variant, method_name: String) -> Dictionary:
	if raw is Dictionary:
		return (raw as Dictionary).duplicate(true)
	if raw is String:
		var parsed: Variant = JSON.parse_string(raw as String)
		if parsed is Dictionary:
			return parsed as Dictionary
	return {"ok": false, "reason": "invalid_%s_reply" % method_name}


func _instantiate_native_nodes(context: WorldContext) -> void:
	_fluid_exchange_node = null
	_owns_fluid_exchange_node = false
	_terrain_edits_node = null
	_owns_terrain_edits_node = false

	if context.fluid_exchange_node != null and is_instance_valid(context.fluid_exchange_node):
		_fluid_exchange_node = context.fluid_exchange_node
	elif context.world_root != null and is_instance_valid(context.world_root):
		var f_cls: StringName = &"SeedFluidExchangeNode" if ClassDB.class_exists(&"SeedFluidExchangeNode") else (&"FluidExchangeNode" if ClassDB.class_exists(&"FluidExchangeNode") else &"")
		if f_cls != &"":
			var raw_f: Variant = ClassDB.instantiate(f_cls)
			if raw_f is Node:
				_fluid_exchange_node = raw_f as Node
				_fluid_exchange_node.name = "SeedFluidExchangeNode"
				attach_owned_node(_fluid_exchange_node, context.world_root)
				_owns_fluid_exchange_node = true
				context.fluid_exchange_node = _fluid_exchange_node

	if context.terrain_edits_node != null and is_instance_valid(context.terrain_edits_node):
		_terrain_edits_node = context.terrain_edits_node
	else:
		var existing_ts: Node = _resolve_live_terrain_streamer()
		if existing_ts != null and existing_ts.has_method("get_terrain_edits_node"):
			var ts_edits: Variant = existing_ts.call("get_terrain_edits_node")
			if ts_edits is Node and is_instance_valid(ts_edits):
				_terrain_edits_node = ts_edits as Node
				context.terrain_edits_node = _terrain_edits_node
	if _terrain_edits_node == null and context.world_root != null and is_instance_valid(context.world_root):
		var t_cls: StringName = &"SeedTerrainEditsNode" if ClassDB.class_exists(&"SeedTerrainEditsNode") else (&"TerrainEditsNode" if ClassDB.class_exists(&"TerrainEditsNode") else &"")
		if t_cls != &"":
			var raw_t: Variant = ClassDB.instantiate(t_cls)
			if raw_t is Node:
				_terrain_edits_node = raw_t as Node
				_terrain_edits_node.name = "SeedTerrainEditsNode"
				attach_owned_node(_terrain_edits_node, context.world_root)
				_owns_terrain_edits_node = true
				context.terrain_edits_node = _terrain_edits_node
	_sync_shared_terrain_edits_to_streamer()


# ------------------------------------------------------------------------------
# Unified Service Lifecycle
# ------------------------------------------------------------------------------

func _on_configure(context: WorldContext) -> Error:
	_teardown_chemistry_field()
	_clear_station_vessel_hosts()
	_door_states.clear()
	_opened_chests = PackedStringArray()
	_sluice_open = false
	_focused_target_id = ""
	_interaction_count = 0
	_staged_edit_meta_by_token.clear()
	_fallback_terrain_edit_tokens.clear()
	_fallback_terrain_next_token = 1
	_instantiate_native_nodes(context)
	ensure_vessel_fill_spine()
	return OK


func _on_present(delta: float) -> void:
	step_vessel_fills(delta)
	if not _chem_cells.is_empty() and (not _chem_active_frontier.is_empty() or get_environmental_rain_intensity() > CHEM_RAIN_DOUSE_THRESHOLD_01):
		step_environmental_chemistry(delta)


func _on_capture_state() -> Dictionary:
	var out: Dictionary = {
		"door_states": _door_states.duplicate(true),
		"opened_chests": Array(_opened_chests),
		"sluice_open": _sluice_open,
		"focused_target_id": _focused_target_id,
		"interaction_count": _interaction_count,
	}
	if not _station_vessel_records.is_empty():
		out["station_vessels"] = _station_vessel_records.duplicate(true)
	return out


func _on_restore_state(data: Dictionary) -> Error:
	_door_states = (data.get("door_states", {}) as Dictionary).duplicate(true)
	_opened_chests = PackedStringArray()
	for cid_v: Variant in (data.get("opened_chests", []) as Array):
		var cid_s: String = str(cid_v)
		_opened_chests.append(cid_s)
		if _interactive_chests.has(cid_s):
			(_interactive_chests[cid_s] as Dictionary)["opened"] = true
	_sluice_open = bool(data.get("sluice_open", false))
	_focused_target_id = str(data.get("focused_target_id", ""))
	_interaction_count = maxi(0, int(data.get("interaction_count", 0)))
	_clear_station_vessel_hosts()
	var sv_v: Variant = data.get("station_vessels", null)
	if sv_v is Dictionary:
		var sv_dict: Dictionary = sv_v as Dictionary
		var sv_keys: Array = sv_dict.keys()
		sv_keys.sort()
		for vid_v: Variant in sv_keys:
			var rec_v: Variant = sv_dict[vid_v]
			if not (rec_v is Dictionary):
				continue
			var rec: Dictionary = rec_v as Dictionary
			var r_id: String = str(rec.get("recipe_id", rec.get("matter_id", ""))).strip_edges()
			if r_id.is_empty():
				continue
			var wpos_arr: Array = rec.get("world_pos", [0.0, 0.0, 0.0]) as Array
			var wpos := Vector3(
				float(wpos_arr[0]) if wpos_arr.size() >= 1 else 0.0,
				float(wpos_arr[1]) if wpos_arr.size() >= 2 else 0.0,
				float(wpos_arr[2]) if wpos_arr.size() >= 3 else 0.0
			)
			fill_station_vessel(
				r_id,
				str(rec.get("vessel_id", vid_v)),
				float(rec.get("fill_ratio", 0.0)),
				wpos,
				float(rec.get("temperature_c", 18.0))
			)
	return OK


func _on_shutdown() -> void:
	cleanup_interaction_runtime()
	_staged_edit_meta_by_token.clear()
	if _context != null:
		if _owns_fluid_exchange_node and _context.fluid_exchange_node == _fluid_exchange_node:
			_context.fluid_exchange_node = null
		if _owns_terrain_edits_node and _context.terrain_edits_node == _terrain_edits_node:
			_context.terrain_edits_node = null
	_fluid_exchange_node = null
	_owns_fluid_exchange_node = false
	_terrain_edits_node = null
	_owns_terrain_edits_node = false
