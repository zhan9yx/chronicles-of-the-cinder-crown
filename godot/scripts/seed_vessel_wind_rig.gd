class_name SeedVesselWindRig
extends Node3D

## WP-V02-E: Real-Scale Wind-Propelled Vessel Rig (Hull + XPBD Sails + Taut Shrouds).
##
## Binds real-scale dry vessel hulls (`RiverFerry` 9m, `MerchantCog` 20m,
## `Brigantine` 30m, `Galleon` 44m — empty closed shells with ZERO baked water!),
## dynamic XPBD cloth sail meshes, and taut continuous shroud ropes to the exact
## hydro-aerodynamic solver equations defined in `rust/seed_core/src/vessel_wind_hydro.rs`.
##
## Coordinate convention (1:1 with Rust `vessel_wind_hydro.rs` and Godot 4.7):
## - Local `-Z` = Bow (Forward), `+Z` = Stern (Aft)
## - Local `+X` = Starboard (Right), `-X` = Port (Left), `+Y` = Up
## - `heading_rad = 0` points along world `-Z`.

const GRAVITY_M_S2: float = 9.81
const AIR_DENSITY_KG_M3: float = 1.225
const MAX_SUBSTEP_S: float = 0.02
const MAX_HEEL_RAD: float = 0.72
const MAX_PITCH_RAD: float = 0.45
const MAX_SPEED_MPS: float = 30.0
const MAX_ANGULAR_RATE: float = 3.0

const PRESET_SPECS: Dictionary = {
	"RiverFerry": {
		"preset": "RiverFerry",
		"length_m": 9.0,
		"beam_m": 3.2,
		"draft_m": 0.75,
		"freeboard_m": 1.05,
		"mass_kg": 5200.0,
		"water_density": 1000.0,
		"sail_area_m2": 26.0,
		"mast_height_m": 7.8,
		"keel_area_m2": 3.4,
		"rudder_area_m2": 1.15,
		"cd_long": 0.085,
		"cd_lat": 1.40,
		"gm_roll_m": 1.05,
		"gm_pitch_m": 4.2,
		"oar_thrust_n": 1100.0,
		"masts": [
			{"name": "MainMast", "z_ratio": -0.04, "height_ratio": 1.0, "yard_width_ratio": 1.35, "sail_drop_ratio": 0.56},
		],
	},
	"MerchantCog": {
		"preset": "MerchantCog",
		"length_m": 20.0,
		"beam_m": 6.8,
		"draft_m": 2.10,
		"freeboard_m": 2.80,
		"mass_kg": 64000.0,
		"water_density": 1025.0,
		"sail_area_m2": 185.0,
		"mast_height_m": 18.5,
		"keel_area_m2": 16.5,
		"rudder_area_m2": 4.6,
		"cd_long": 0.075,
		"cd_lat": 1.48,
		"gm_roll_m": 1.65,
		"gm_pitch_m": 11.5,
		"oar_thrust_n": 4200.0,
		"masts": [
			{"name": "MainMast", "z_ratio": -0.02, "height_ratio": 1.0, "yard_width_ratio": 1.55, "sail_drop_ratio": 0.58},
			{"name": "ForeMast", "z_ratio": -0.32, "height_ratio": 0.72, "yard_width_ratio": 1.10, "sail_drop_ratio": 0.48},
		],
	},
	"Brigantine": {
		"preset": "Brigantine",
		"length_m": 30.0,
		"beam_m": 8.4,
		"draft_m": 3.10,
		"freeboard_m": 3.40,
		"mass_kg": 148000.0,
		"water_density": 1025.0,
		"sail_area_m2": 460.0,
		"mast_height_m": 26.5,
		"keel_area_m2": 34.0,
		"rudder_area_m2": 8.8,
		"cd_long": 0.058,
		"cd_lat": 1.58,
		"gm_roll_m": 1.95,
		"gm_pitch_m": 18.0,
		"oar_thrust_n": 6500.0,
		"masts": [
			{"name": "ForeMast", "z_ratio": -0.24, "height_ratio": 0.94, "yard_width_ratio": 1.58, "sail_drop_ratio": 0.56},
			{"name": "MainMast", "z_ratio": 0.08, "height_ratio": 1.00, "yard_width_ratio": 1.45, "sail_drop_ratio": 0.58},
		],
	},
	"Galleon": {
		"preset": "Galleon",
		"length_m": 44.0,
		"beam_m": 12.2,
		"draft_m": 4.60,
		"freeboard_m": 5.80,
		"mass_kg": 460000.0,
		"water_density": 1025.0,
		"sail_area_m2": 1080.0,
		"mast_height_m": 38.5,
		"keel_area_m2": 72.0,
		"rudder_area_m2": 16.5,
		"cd_long": 0.068,
		"cd_lat": 1.62,
		"gm_roll_m": 2.45,
		"gm_pitch_m": 29.0,
		"oar_thrust_n": 11000.0,
		"masts": [
			{"name": "ForeMast", "z_ratio": -0.28, "height_ratio": 0.88, "yard_width_ratio": 1.42, "sail_drop_ratio": 0.52},
			{"name": "MainMast", "z_ratio": -0.02, "height_ratio": 1.00, "yard_width_ratio": 1.65, "sail_drop_ratio": 0.56},
			{"name": "MizzenMast", "z_ratio": 0.26, "height_ratio": 0.78, "yard_width_ratio": 1.20, "sail_drop_ratio": 0.48},
		],
	},
}

var _spec: Dictionary = {}
var _buoyancy_probes: Array[Dictionary] = []
var _atmosphere_ref: Node = null
var _water_material_ref: ShaderMaterial = null
var _water_level_y: float = 0.0

# Authoritative hydro-aero state
var _vessel_pos: Vector3 = Vector3.ZERO
var _vessel_vel: Vector3 = Vector3.ZERO
var _heading_rad: float = 0.0
var _heel_rad: float = 0.0
var _pitch_rad: float = 0.0
var _yaw_rate: float = 0.0
var _heel_rate: float = 0.0
var _pitch_rate: float = 0.0
var _sim_time_s: float = 0.0
var _step_count: int = 0

# Controls
var _sail_trim_rad: float = PI * 0.5
var _sail_reef_01: float = 0.0
var _rudder_input: float = 0.0
var _auto_trim_sail: bool = false
var _oar_assist_01: float = 0.0

# Derived telemetry
var _last_point_of_sail: String = "Calm"
var _last_apparent_wind_world: Vector3 = Vector3.ZERO
var _last_apparent_wind_local: Vector3 = Vector3.ZERO
var _last_sail_thrust_n: float = 0.0
var _last_sail_side_n: float = 0.0
var _last_rudder_torque_nm: float = 0.0
var _last_buoyancy_n: float = 0.0
var _last_billow_local: Vector3 = Vector3.ZERO
var _last_billow_world: Vector3 = Vector3.ZERO
var _last_billow_strength_01: float = 0.0
var _last_luff_flutter_01: float = 0.0

const PRESET_VESSEL_CATALOG_IDS: Dictionary = {
	"Brigantine": [
		"c4_gh_vessel_gilded_merchant_brigantine",
		"c2_sea_vessel_morningstar_royal_square_brig",
		"c2_sea_vessel_greyharbor_lateen_caravel",
	],
	"MerchantCog": [
		"c2_sea_vessel_greyharbor_lateen_caravel",
		"c2_sea_vessel_morningstar_royal_square_brig",
		"c4_gh_vessel_gilded_merchant_brigantine",
	],
	"RiverFerry": [
		"c11_veh_canopied_blackawn_ferry",
		"c2_sea_vessel_river_twin_oar_skiff",
	],
	"Galleon": [
		"c11_veh_oceangoing_threemast_galleon",
		"c4_gh_vessel_gilded_merchant_brigantine",
		"c2_sea_vessel_morningstar_royal_square_brig",
	],
}

# Visual rig hierarchy
var _hull_root: Node3D = null
var _procedural_hull_node: Node3D = null
var _external_hull: Node3D = null
var _hull_visual_mode: String = "uninitialized"
var _hydrated_vessel_entry_id: String = ""
var _rudder_pivot: Node3D = null
var _mast_roots: Array[Node3D] = []
var _yard_pivots: Array[Node3D] = []
var _sail_panels: Array[Dictionary] = []
var _shroud_mesh_inst: MeshInstance3D = null
var _shroud_array_mesh: ArrayMesh = null
var _shroud_rope_count: int = 0

var _hull_mat: StandardMaterial3D = null
var _deck_mat: StandardMaterial3D = null
var _sail_mat: StandardMaterial3D = null
var _rope_mat: StandardMaterial3D = null
var _is_shut_down: bool = false
@export var auto_hydrate_catalog_vessel: bool = true


func _exit_tree() -> void:
	shutdown()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		shutdown()


## Cleanly attach a real-scale vessel rig to `world_root`, build its dry timber hull,
## dynamic XPBD cloth sail meshes, and taut continuous shroud rigging, and optionally
## bind to `SeedAtmosphereWeatherV2` + `seed_water_surface.gdshader` for live wind & wake.
func attach_to_world(
	world_root: Node,
	preset_name: String = "Brigantine",
	spawn_pos: Vector3 = Vector3.ZERO,
	water_level_y: float = 0.0,
	atmosphere: Node = null,
	water_material: ShaderMaterial = null
) -> Dictionary:
	_clear_rig_nodes()
	_is_shut_down = false

	if world_root != null and get_parent() != world_root:
		if get_parent() != null:
			get_parent().remove_child(self)
		world_root.add_child(self)

	_atmosphere_ref = atmosphere
	_water_material_ref = water_material
	_water_level_y = water_level_y

	_init_preset(preset_name)
	_vessel_pos = Vector3(spawn_pos.x, water_level_y, spawn_pos.z)
	_vessel_vel = Vector3.ZERO
	_heading_rad = 0.0
	_heel_rad = 0.0
	_pitch_rad = 0.0
	_yaw_rate = 0.0
	_heel_rate = 0.0
	_pitch_rate = 0.0
	_sim_time_s = 0.0
	_step_count = 0

	_build_dry_vessel_hull_and_rig()
	if auto_hydrate_catalog_vessel:
		hydrate_catalog_vessel(null)
	_sync_node_transform()
	_rebuild_taut_shroud_ropes()

	return {
		"ok": true,
		"preset": str(_spec["preset"]),
		"length_m": float(_spec["length_m"]),
		"beam_m": float(_spec["beam_m"]),
		"draft_m": float(_spec["draft_m"]),
		"mast_height_m": float(_spec["mast_height_m"]),
		"sail_panel_count": _sail_panels.size(),
		"shroud_rope_count": _shroud_rope_count,
		"buoyancy_probe_count": _buoyancy_probes.size(),
		"hull_visual_mode": _hull_visual_mode,
		"catalog_vessel_id": _hydrated_vessel_entry_id,
		"box_mesh_count": count_box_meshes(),
	}


## Auto-discover and hydrate a real sculpted catalog vessel `.glb` from `res://assets/catalog/`,
## stripping any baked water subnodes and scaling cleanly to true preset maritime length.
func hydrate_catalog_vessel(hydrator: SeedAssetHydrator = null) -> Dictionary:
	var preset_key: String = str(_spec.get("preset", "Brigantine"))
	var found_id: String = discover_catalog_vessel_id(preset_key)
	if found_id.is_empty():
		return {
			"ok": false,
			"mode": _hull_visual_mode,
			"entry_id": "",
			"reason": "no_catalog_vessel_glb_on_disk",
		}

	var eff_h: SeedAssetHydrator = hydrator if hydrator != null else SeedAssetHydrator.new()
	var hres: Dictionary = eff_h.hydrate_asset(
		found_id,
		null,
		Transform3D.IDENTITY,
		{"collision": false, "node_name": "CatalogVessel_%s" % found_id}
	)
	var src: String = str(hres.get("hydrated_from", "fallback"))
	var vnode: Node3D = hres.get("node", null) as Node3D
	if src == "fallback" or vnode == null:
		if vnode != null and is_instance_valid(vnode):
			vnode.free()
		return {
			"ok": false,
			"mode": _hull_visual_mode,
			"entry_id": found_id,
			"reason": "hydration_fallback",
		}

	# Strict zero-baked-water enforcement: strip any stray water/sea/wake child mesh
	_strip_baked_water_nodes(vnode)

	var bounds: AABB = hres.get("bounds", AABB()) as AABB
	if bounds.size.length_squared() < 1e-4:
		bounds = _compute_node_aabb(vnode)

	var target_len: float = float(_spec.get("length_m", 30.0))
	var target_draft: float = float(_spec.get("draft_m", 3.1))
	var rot_y: float = 0.0
	var raw_len: float = bounds.size.z
	if bounds.size.x > bounds.size.z * 1.15:
		# Rotate longest hull axis cleanly onto local -Z (bow forward)
		rot_y = PI * 0.5
		raw_len = bounds.size.x

	var scale_f: float = target_len / maxf(raw_len, 1.0)
	var holder := Node3D.new()
	holder.name = "CatalogDryVesselShell"
	holder.set_meta("entry_id", found_id)
	holder.set_meta("hydrated_from", src)

	var rot_basis := Basis(Vector3.UP, rot_y)
	var center_xz := Vector3(bounds.get_center().x, 0.0, bounds.get_center().z)
	var shifted_center: Vector3 = rot_basis * (center_xz * scale_f)
	vnode.basis = rot_basis.scaled(Vector3(scale_f, scale_f, scale_f))
	vnode.position = Vector3(-shifted_center.x, -bounds.position.y * scale_f - target_draft * 0.88, -shifted_center.z)
	holder.add_child(vnode)

	attach_external_hull(holder)
	_hull_visual_mode = "catalog_vessel_glb"
	_hydrated_vessel_entry_id = found_id
	return {
		"ok": true,
		"mode": _hull_visual_mode,
		"entry_id": found_id,
		"hydrated_from": src,
		"length_m": target_len,
		"scale": scale_f,
	}


func discover_catalog_vessel_id(preset_name: String) -> String:
	var prioritized: Array = PRESET_VESSEL_CATALOG_IDS.get(preset_name, PRESET_VESSEL_CATALOG_IDS["Brigantine"]) as Array
	for cid_raw: Variant in prioritized:
		var cid: String = str(cid_raw)
		if _catalog_glb_exists(cid):
			return cid

	# Fallback directory scan for any baked `*_vessel_*.glb` in `res://assets/catalog/`
	var cat_abs: String = ProjectSettings.globalize_path("res://assets/catalog")
	var da: DirAccess = DirAccess.open(cat_abs)
	if da != null:
		var candidates: Array[String] = []
		da.list_dir_begin()
		var fname: String = da.get_next()
		while not fname.is_empty():
			if not da.current_is_dir() and fname.ends_with(".glb"):
				var low: String = fname.to_lower()
				if low.contains("_vessel_") or low.contains("brigantine") or low.contains("galleon") or low.contains("caravel") or low.contains("ferry"):
					if not low.contains("furn") and not low.contains("bld") and not low.contains("ship_lock"):
						candidates.append(fname.get_basename())
			fname = da.get_next()
		da.list_dir_end()
		candidates.sort()
		if not candidates.is_empty():
			return candidates[0]
	return ""


## Optional hook to mount an externally hydrated dry `.glb`/voxel vessel hull shell.
func attach_external_hull(external_hull: Node3D) -> void:
	if external_hull == null:
		return
	if _hull_root == null:
		_hull_root = Node3D.new()
		_hull_root.name = "VesselHullRoot"
		add_child(_hull_root)
	if _external_hull != null and is_instance_valid(_external_hull):
		if _external_hull.get_parent() != null:
			_external_hull.get_parent().remove_child(_external_hull)
		_external_hull.free()
	_external_hull = external_hull
	_hull_root.add_child(_external_hull)
	if _procedural_hull_node != null and is_instance_valid(_procedural_hull_node):
		_procedural_hull_node.visible = false


func count_box_meshes() -> int:
	return _count_box_meshes_recursive(self)


func get_visual_diagnostics() -> Dictionary:
	return {
		"preset": str(_spec.get("preset", "")),
		"hull_visual_mode": _hull_visual_mode,
		"catalog_vessel_id": _hydrated_vessel_entry_id,
		"has_external_hull": _external_hull != null and is_instance_valid(_external_hull),
		"length_m": float(_spec.get("length_m", 0.0)),
		"sail_panel_count": _sail_panels.size(),
		"shroud_rope_count": _shroud_rope_count,
		"box_mesh_count": count_box_meshes(),
	}


func set_controls(
	sail_trim_rad: float,
	sail_reef_01: float,
	rudder_input: float,
	auto_trim_sail: bool = false,
	oar_assist_01: float = 0.0
) -> void:
	_sail_trim_rad = clampf(sail_trim_rad, -PI * 0.5, PI * 0.5)
	_sail_reef_01 = clampf(sail_reef_01, 0.0, 1.0)
	_rudder_input = clampf(rudder_input, -1.0, 1.0)
	_auto_trim_sail = auto_trim_sail
	_oar_assist_01 = clampf(oar_assist_01, -0.5, 1.0)


func set_water_level(water_level_y: float) -> void:
	_water_level_y = water_level_y


func set_initial_state(pos: Vector3, vel: Vector3, heading_rad: float) -> void:
	_vessel_pos = pos
	_vessel_vel = vel
	_heading_rad = wrapf(heading_rad, -PI, PI)
	_sync_node_transform()


## Apply a serialized state dictionary from Rust `vessel_wind_hydro::VesselWindHydroState`
## directly onto this visual rig (for GDExtension bridge sync).
func apply_rust_state(state_dict: Dictionary) -> void:
	if state_dict.has("positionM"):
		var p: Dictionary = state_dict["positionM"] as Dictionary
		_vessel_pos = Vector3(float(p.get("x", 0.0)), float(p.get("y", 0.0)), float(p.get("z", 0.0)))
	if state_dict.has("velocityMps"):
		var v: Dictionary = state_dict["velocityMps"] as Dictionary
		_vessel_vel = Vector3(float(v.get("x", 0.0)), float(v.get("y", 0.0)), float(v.get("z", 0.0)))
	_heading_rad = float(state_dict.get("headingRad", _heading_rad))
	_heel_rad = float(state_dict.get("heelRad", _heel_rad))
	_pitch_rad = float(state_dict.get("pitchRad", _pitch_rad))
	_sail_trim_rad = float(state_dict.get("activeSailTrimRad", _sail_trim_rad))
	_sail_reef_01 = float(state_dict.get("activeSailReef01", _sail_reef_01))
	_sync_node_transform()
	_update_visual_rig(0.016)


## Advance vessel hydro-aerodynamics + XPBD cloth sails + taut shroud rigging.
func step_vessel(
	dt_s: float,
	wind_override: Variant = null,
	water_current: Vector3 = Vector3.ZERO
) -> Dictionary:
	if _spec.is_empty():
		_init_preset("Brigantine")

	var total_dt: float = clampf(dt_s, 0.0, 0.25)
	var wind_world: Vector3 = _resolve_wind_vector(wind_override)

	if total_dt > 1e-6:
		var substeps: int = clampi(int(ceil(total_dt / MAX_SUBSTEP_S)), 1, 32)
		var sub_dt: float = total_dt / float(substeps)
		for _i: int in range(substeps):
			_step_hydro_aero_substep(wind_world, water_current, sub_dt)

		_sync_node_transform()
		_update_visual_rig(total_dt)
		_push_wake_to_water_shader()

	return get_vessel_metrics()


func get_wake_shader_vec4() -> Vector4:
	return Vector4(_vessel_pos.x, _vessel_pos.z, _heading_rad, maxf(get_forward_speed_mps(), 0.0))


func get_forward_dir_xz() -> Vector3:
	return Vector3(-sin(_heading_rad), 0.0, -cos(_heading_rad))


func get_starboard_dir_xz() -> Vector3:
	return Vector3(cos(_heading_rad), 0.0, -sin(_heading_rad))


func get_forward_speed_mps() -> float:
	return _vessel_vel.dot(get_forward_dir_xz())


func get_vessel_metrics() -> Dictionary:
	var max_billow_disp_m: float = 0.0
	var total_sail_verts: int = 0
	for panel: Dictionary in _sail_panels:
		total_sail_verts += (panel["positions"] as PackedVector3Array).size()
		max_billow_disp_m = maxf(max_billow_disp_m, float(panel.get("max_billow_disp_m", 0.0)))

	return {
		"preset": str(_spec.get("preset", "")),
		"length_m": float(_spec.get("length_m", 0.0)),
		"beam_m": float(_spec.get("beam_m", 0.0)),
		"draft_m": float(_spec.get("draft_m", 0.0)),
		"freeboard_m": float(_spec.get("freeboard_m", 0.0)),
		"mast_height_m": float(_spec.get("mast_height_m", 0.0)),
		"position_m": _vessel_pos,
		"velocity_mps": _vessel_vel,
		"forward_speed_mps": get_forward_speed_mps(),
		"heading_rad": _heading_rad,
		"heel_rad": _heel_rad,
		"pitch_rad": _pitch_rad,
		"yaw_rate_rad_s": _yaw_rate,
		"apparent_wind_world": _last_apparent_wind_world,
		"apparent_wind_local": _last_apparent_wind_local,
		"sail_thrust_forward_n": _last_sail_thrust_n,
		"sail_side_force_n": _last_sail_side_n,
		"rudder_yaw_torque_nm": _last_rudder_torque_nm,
		"buoyancy_force_n": _last_buoyancy_n,
		"point_of_sail": _last_point_of_sail,
		"sail_trim_rad": _sail_trim_rad,
		"sail_reef_01": _sail_reef_01,
		"billow_strength_01": _last_billow_strength_01,
		"billow_vector_world": _last_billow_world,
		"luff_flutter_01": _last_luff_flutter_01,
		"sail_panel_count": _sail_panels.size(),
		"sail_vertex_count": total_sail_verts,
		"max_sail_billow_disp_m": max_billow_disp_m,
		"shroud_rope_count": _shroud_rope_count,
		"hull_visual_mode": _hull_visual_mode,
		"catalog_vessel_id": _hydrated_vessel_entry_id,
		"box_mesh_count": count_box_meshes(),
		"wake_vec4": get_wake_shader_vec4(),
		"step_count": _step_count,
	}


func shutdown() -> Dictionary:
	if _is_shut_down and _hull_root == null and _sail_panels.is_empty():
		return {"shutdown_complete": true, "remaining_children": get_child_count()}
	_clear_rig_nodes()
	_atmosphere_ref = null
	_water_material_ref = null
	_hull_mat = null
	_deck_mat = null
	_sail_mat = null
	_rope_mat = null
	_buoyancy_probes.clear()
	_is_shut_down = true
	return {
		"shutdown_complete": true,
		"remaining_children": get_child_count(),
	}


func _clear_rig_nodes() -> void:
	for panel: Dictionary in _sail_panels:
		var mi: Variant = panel.get("mesh_instance", null)
		if mi is MeshInstance3D and is_instance_valid(mi):
			var mesh_inst: MeshInstance3D = mi as MeshInstance3D
			mesh_inst.mesh = null
			mesh_inst.material_override = null
	_sail_panels.clear()
	_yard_pivots.clear()
	_mast_roots.clear()
	_rudder_pivot = null

	if _shroud_mesh_inst != null and is_instance_valid(_shroud_mesh_inst):
		_shroud_mesh_inst.mesh = null
		_shroud_mesh_inst.material_override = null
	_shroud_mesh_inst = null
	_shroud_array_mesh = null
	_shroud_rope_count = 0

	if _hull_root != null and is_instance_valid(_hull_root):
		if _hull_root.get_parent() != null:
			_hull_root.get_parent().remove_child(_hull_root)
		_hull_root.free()
	_hull_root = null
	_procedural_hull_node = null
	_external_hull = null
	_hull_visual_mode = "uninitialized"
	_hydrated_vessel_entry_id = ""


func _init_preset(preset_name: String) -> void:
	var key: String = preset_name.strip_edges()
	if not PRESET_SPECS.has(key):
		key = "Brigantine"
	var base: Dictionary = (PRESET_SPECS[key] as Dictionary).duplicate(true)
	var l: float = float(base["length_m"])
	var b: float = float(base["beam_m"])
	var draft: float = float(base["draft_m"])
	var freeb: float = float(base["freeboard_m"])
	var mass: float = float(base["mass_kg"])
	var rho_w: float = float(base["water_density"])
	var mast_h: float = float(base["mast_height_m"])

	base["hull_speed_mps"] = 1.28 * sqrt(l * 0.92)
	base["sail_ce_y_m"] = freeb * 0.55 + mast_h * 0.42
	base["i_roll"] = mass * (b * b + pow(draft + freeb, 2.0)) / 10.0
	base["i_pitch"] = mass * (l * l + pow(draft + freeb, 2.0)) / 12.0
	base["i_yaw"] = mass * (l * l + b * b) / 11.5
	_spec = base

	# 8 symmetric multi-point hull buoyancy probes summing to exact equilibrium at draft_m
	_buoyancy_probes.clear()
	var total_area: float = mass / (rho_w * draft)
	var hull_depth: float = draft + freeb
	var stations: Array = [
		[-0.40 * l, 0.24 * b, 0.16],
		[-0.15 * l, 0.44 * b, 0.34],
		[0.15 * l, 0.44 * b, 0.34],
		[0.39 * l, 0.30 * b, 0.16],
	]
	for st: Array in stations:
		var z_p: float = float(st[0])
		var x_h: float = float(st[1])
		var w: float = float(st[2])
		var area_i: float = total_area * w * 0.5
		_buoyancy_probes.append({"local": Vector3(-x_h, -draft, z_p), "area": area_i, "depth": hull_depth})
		_buoyancy_probes.append({"local": Vector3(x_h, -draft, z_p), "area": area_i, "depth": hull_depth})


func _resolve_wind_vector(wind_override: Variant) -> Vector3:
	if wind_override is Vector3:
		return wind_override as Vector3
	if _atmosphere_ref != null and is_instance_valid(_atmosphere_ref) and _atmosphere_ref.has_method("get_wind_vector"):
		return _atmosphere_ref.call("get_wind_vector") as Vector3
	return Vector3(0.0, 0.0, -7.5)


func _local_to_world_vec(local: Vector3) -> Vector3:
	var basis: Basis = Basis(Vector3.UP, _heading_rad) * Basis(Vector3.RIGHT, _pitch_rad) * Basis(Vector3.BACK, -_heel_rad)
	return basis * local


func _world_to_hull_frame(world: Vector3) -> Vector3:
	var stbd: Vector3 = get_starboard_dir_xz()
	var fwd: Vector3 = get_forward_dir_xz()
	return Vector3(world.dot(stbd), world.y, -world.dot(fwd))


func _compute_optimal_trim(app_local: Vector3) -> float:
	var w_spd: float = Vector2(app_local.x, app_local.z).length()
	if w_spd < 0.05:
		return PI * 0.5
	var flow_angle: float = atan2(app_local.x / w_spd, app_local.z / w_spd)
	var abs_flow: float = absf(flow_angle)
	var sgn: float = 1.0 if flow_angle >= 0.0 else -1.0
	if abs_flow >= 2.55:
		return PI * 0.5
	if abs_flow <= 0.42:
		return sgn * 0.24
	return sgn * clampf(abs_flow - 0.42, 0.22, PI * 0.5)


func _classify_point_of_sail(app_local: Vector3) -> String:
	var w_spd: float = Vector2(app_local.x, app_local.z).length()
	if w_spd < 0.35:
		return "Calm"
	var deg: float = rad_to_deg(acos(clampf(app_local.z / w_spd, -1.0, 1.0)))
	if deg < 32.0:
		return "InIrons"
	if deg < 68.0:
		return "CloseHauled"
	if deg < 112.0:
		return "BeamReach"
	if deg < 152.0:
		return "BroadReach"
	return "Running"


func _step_hydro_aero_substep(wind_world: Vector3, water_current: Vector3, dt: float) -> void:
	var l: float = float(_spec["length_m"])
	var b: float = float(_spec["beam_m"])
	var draft: float = float(_spec["draft_m"])
	var mass: float = float(_spec["mass_kg"])
	var rho_w: float = float(_spec["water_density"])
	var deploy_01: float = 1.0 - _sail_reef_01
	var eff_sail_area: float = float(_spec["sail_area_m2"]) * deploy_01

	# 1. Multi-point hull buoyancy sampling
	var total_buoy: float = 0.0
	var buoy_pitch_tau: float = 0.0
	var buoy_roll_tau: float = 0.0
	var sub_sum: float = 0.0
	for probe: Dictionary in _buoyancy_probes:
		var lp: Vector3 = probe["local"] as Vector3
		var area_i: float = float(probe["area"])
		var h_depth: float = float(probe["depth"])
		var pw: Vector3 = _vessel_pos + _local_to_world_vec(lp)
		var submerged: float = clampf(_water_level_y - pw.y, 0.0, h_depth)
		var sub_ratio: float = clampf(submerged / maxf(draft, 0.1), 0.0, 1.5)
		sub_sum += clampf(submerged / maxf(h_depth, 0.1), 0.0, 1.0)

		var f_b: float = rho_w * GRAVITY_M_S2 * area_i * submerged
		var p_vy: float = _vessel_vel.y - _pitch_rate * lp.z - _heel_rate * lp.x
		var damp_c: float = rho_w * area_i * (0.85 + 0.55 * sub_ratio)
		var f_v: float = maxf(f_b - damp_c * p_vy * minf(sub_ratio, 1.0), -mass * GRAVITY_M_S2 * 0.5)
		total_buoy += f_v
		buoy_pitch_tau += -lp.z * f_v
		buoy_roll_tau += -lp.x * f_v

	var sub_frac: float = clampf(sub_sum / float(maxi(_buoyancy_probes.size(), 1)), 0.0, 1.0)
	var hull_in_water: float = clampf(sub_frac * 2.2, 0.0, 1.0)

	# 2. Apparent wind (`V_wind - V_ship`) & Sail lift/drag aerodynamics
	var app_world: Vector3 = wind_world - _vessel_vel
	var app_local: Vector3 = _world_to_hull_frame(app_world)
	_last_apparent_wind_world = app_world
	_last_apparent_wind_local = app_local
	_last_point_of_sail = _classify_point_of_sail(app_local)

	if _auto_trim_sail:
		_sail_trim_rad = _compute_optimal_trim(app_local)

	var w_spd: float = Vector2(app_local.x, app_local.z).length()
	var sail_force_local: Vector3 = Vector3.ZERO
	var billow_01: float = 0.0
	var luff_01: float = 0.0

	if eff_sail_area > 0.01 and w_spd > 0.05:
		var w_dir := Vector3(app_local.x / w_spd, 0.0, app_local.z / w_spd)
		var chord_raw := Vector3(sin(_sail_trim_rad), 0.0, cos(_sail_trim_rad))
		var chord_dir: Vector3 = chord_raw if w_dir.dot(chord_raw) >= 0.0 else -chord_raw
		var chord_perp := Vector3(-chord_dir.z, 0.0, chord_dir.x)
		var sin_a: float = clampf(w_dir.dot(chord_perp), -1.0, 1.0)
		var cos_a: float = clampf(w_dir.dot(chord_dir), 0.0, 1.0)
		var abs_a: float = absf(atan2(sin_a, cos_a))

		var c_lift: float = 1.68 * sin(2.0 * abs_a) * exp(-0.42 * maxf(abs_a - 0.40, 0.0))
		var c_drag: float = 0.08 + 1.32 * sin_a * sin_a
		var heel_proj: float = pow(maxf(cos(_heel_rad), 0.35), 1.3)
		var dyn_p: float = 0.5 * AIR_DENSITY_KG_M3 * w_spd * w_spd
		var f_scale: float = dyn_p * eff_sail_area * heel_proj

		var w_perp := Vector3(-w_dir.z, 0.0, w_dir.x)
		var lift_sgn: float = signf(sin_a) if absf(sin_a) > 1e-4 else 0.0
		sail_force_local = w_perp * (lift_sgn * f_scale * c_lift) + w_dir * (f_scale * c_drag)

		var p_01: float = clampf(dyn_p / 95.0, 0.0, 1.0)
		var atk_01: float = clampf(abs_a / 0.35, 0.0, 1.0)
		billow_01 = clampf(p_01 * (0.25 + 0.75 * atk_01) * deploy_01, 0.0, 1.0)
		luff_01 = clampf(((1.0 - abs_a / 0.28) * (0.45 + 0.55 * p_01) * deploy_01) if abs_a < 0.28 else (0.12 * p_01 * deploy_01), 0.0, 1.0)

	var sail_thrust_fwd: float = -sail_force_local.z
	var sail_side_stbd: float = sail_force_local.x

	# 3. Hull hydrodynamic drag, keel lateral resistance, and rudder torque
	var rel_w_local: Vector3 = _world_to_hull_frame(_vessel_vel - water_current)
	var v_fwd: float = -rel_w_local.z
	var v_stbd: float = rel_w_local.x

	var wet_front: float = b * draft * 0.62 * hull_in_water
	var froude_ex: float = maxf(absf(v_fwd) / maxf(float(_spec["hull_speed_mps"]), 1.0) - 0.85, 0.0)
	var wave_mult: float = 1.0 + 3.4 * froude_ex * froude_ex
	var drag_long: float = -(0.5 * rho_w * float(_spec["cd_long"]) * wet_front * wave_mult * v_fwd * absf(v_fwd) + 18.0 * wet_front * v_fwd)

	var keel_eff: float = float(_spec["keel_area_m2"]) * hull_in_water
	var keel_lat: float = -(0.5 * rho_w * float(_spec["cd_lat"]) * keel_eff * v_stbd * absf(v_stbd) + 95.0 * keel_eff * v_stbd)

	var oar_fwd: float = float(_spec["oar_thrust_n"]) * _oar_assist_01 * hull_in_water

	var rudder_ang: float = _rudder_input * 0.62
	var r_flow: float = v_fwd if absf(v_fwd) > 0.15 else (signf(_oar_assist_01) * 0.85 if absf(_oar_assist_01) > 0.05 else v_fwd)
	var rudder_side: float = 0.5 * rho_w * float(_spec["rudder_area_m2"]) * hull_in_water * r_flow * absf(r_flow) * (1.25 * sin(2.0 * rudder_ang))
	var rudder_tau: float = -rudder_side * (l * 0.46)

	var yaw_damp: float = -(0.35 * rho_w * keel_eff * pow(l * 0.35, 3.0) * _yaw_rate * absf(_yaw_rate) + 0.45 * float(_spec["i_yaw"]) * _yaw_rate)
	var net_yaw_tau: float = rudder_tau + yaw_damp

	# 4. Heeling & pitching moments (multi-point waterplane buoyancy + low-CG ballast keel)
	var ce_y: float = float(_spec["sail_ce_y_m"])
	var net_roll_tau: float = sail_side_stbd * ce_y + buoy_roll_tau - mass * GRAVITY_M_S2 * (float(_spec["gm_roll_m"]) * 0.42) * sin(_heel_rad) * hull_in_water - 1.65 * float(_spec["i_roll"]) * _heel_rate
	var net_pitch_tau: float = -sail_thrust_fwd * ce_y * 0.10 + buoy_pitch_tau - mass * GRAVITY_M_S2 * (float(_spec["gm_pitch_m"]) * 0.14) * sin(_pitch_rad) * hull_in_water - 1.85 * float(_spec["i_pitch"]) * _pitch_rate

	# 5. Semi-implicit integration
	var fwd_dir: Vector3 = get_forward_dir_xz()
	var stbd_dir: Vector3 = get_starboard_dir_xz()
	var inv_m: float = 1.0 / maxf(mass, 1.0)
	var accel: Vector3 = fwd_dir * ((sail_thrust_fwd + drag_long + oar_fwd) * inv_m) + stbd_dir * ((sail_side_stbd + keel_lat) * inv_m) + Vector3(0.0, (total_buoy - mass * GRAVITY_M_S2) * inv_m, 0.0)
	_vessel_vel += accel * dt
	var h_spd: float = Vector2(_vessel_vel.x, _vessel_vel.z).length()
	if h_spd > MAX_SPEED_MPS:
		var s: float = MAX_SPEED_MPS / h_spd
		_vessel_vel.x *= s
		_vessel_vel.z *= s
	_vessel_vel.y = clampf(_vessel_vel.y, -15.0, 15.0)
	_vessel_pos += _vessel_vel * dt

	_yaw_rate = clampf(_yaw_rate + (net_yaw_tau / maxf(float(_spec["i_yaw"]), 1.0)) * dt, -MAX_ANGULAR_RATE, MAX_ANGULAR_RATE)
	_heading_rad = wrapf(_heading_rad + _yaw_rate * dt, -PI, PI)

	_heel_rate = clampf(_heel_rate + (net_roll_tau / maxf(float(_spec["i_roll"]), 1.0)) * dt, -MAX_ANGULAR_RATE, MAX_ANGULAR_RATE)
	_heel_rad = clampf(_heel_rad + _heel_rate * dt, -MAX_HEEL_RAD, MAX_HEEL_RAD)

	_pitch_rate = clampf(_pitch_rate + (net_pitch_tau / maxf(float(_spec["i_pitch"]), 1.0)) * dt, -MAX_ANGULAR_RATE, MAX_ANGULAR_RATE)
	_pitch_rad = clampf(_pitch_rad + _pitch_rate * dt, -MAX_PITCH_RAD, MAX_PITCH_RAD)

	_last_sail_thrust_n = sail_thrust_fwd
	_last_sail_side_n = sail_side_stbd
	_last_rudder_torque_nm = rudder_tau
	_last_buoyancy_n = total_buoy
	_last_billow_strength_01 = billow_01
	_last_luff_flutter_01 = luff_01

	if sail_force_local.length() > 1e-3:
		_last_billow_local = sail_force_local.normalized() * (billow_01 * (1.0 + 0.35 * minf(w_spd, 18.0) / 18.0))
	else:
		_last_billow_local = Vector3.ZERO
	_last_billow_world = _local_to_world_vec(_last_billow_local)

	_sim_time_s += dt
	_step_count += 1


func _sync_node_transform() -> void:
	position = _vessel_pos
	basis = Basis(Vector3.UP, _heading_rad) * Basis(Vector3.RIGHT, _pitch_rad) * Basis(Vector3.BACK, -_heel_rad)


func _build_dry_vessel_hull_and_rig() -> void:
	_hull_mat = StandardMaterial3D.new()
	_hull_mat.vertex_color_use_as_albedo = true
	_hull_mat.roughness = 0.80
	_hull_mat.metallic = 0.06

	_deck_mat = StandardMaterial3D.new()
	_deck_mat.vertex_color_use_as_albedo = true
	_deck_mat.roughness = 0.86

	_sail_mat = StandardMaterial3D.new()
	_sail_mat.albedo_color = Color(0.92, 0.88, 0.78, 1.0)
	_sail_mat.roughness = 0.90
	_sail_mat.cull_mode = BaseMaterial3D.CULL_DISABLED

	_rope_mat = StandardMaterial3D.new()
	_rope_mat.albedo_color = Color(0.24, 0.18, 0.12, 1.0)
	_rope_mat.roughness = 0.94

	_hull_root = Node3D.new()
	_hull_root.name = "VesselHullRoot"
	add_child(_hull_root)

	var l: float = float(_spec["length_m"])
	var b: float = float(_spec["beam_m"])
	var draft: float = float(_spec["draft_m"])
	var freeb: float = float(_spec["freeboard_m"])
	var mast_h: float = float(_spec["mast_height_m"])

	# 1. Sculpted lapstrake curved-hull maritime ArrayMesh (strictly ZERO BoxMesh/PrismMesh/CylinderMesh,
	#    strictly ZERO baked static water inside; hidden automatically if a catalog vessel .glb hydrates!)
	_procedural_hull_node = Node3D.new()
	_procedural_hull_node.name = "SculptedLapstrakeHull"
	_hull_root.add_child(_procedural_hull_node)

	var hull_mi := MeshInstance3D.new()
	hull_mi.name = "LapstrakeCurvedHullMesh"
	hull_mi.mesh = _build_lapstrake_curved_hull_mesh(l, b, draft, freeb)
	hull_mi.material_override = _hull_mat
	_procedural_hull_node.add_child(hull_mi)

	var deck_mi := MeshInstance3D.new()
	deck_mi.name = "PlankedDryDeckAndSuperstructure"
	deck_mi.mesh = _build_deck_and_superstructure_mesh(l, b, draft, freeb)
	deck_mi.material_override = _deck_mat
	_procedural_hull_node.add_child(deck_mi)

	var bowsprit := MeshInstance3D.new()
	bowsprit.name = "TaperedTimberBowsprit"
	bowsprit.mesh = _build_tapered_spar_mesh(maxf(b * 0.036, 0.10), maxf(b * 0.016, 0.05), l * 0.30, 8, Color(0.36, 0.24, 0.14, 1.0))
	bowsprit.material_override = _hull_mat
	bowsprit.rotation = Vector3(deg_to_rad(-68.0), 0.0, 0.0)
	bowsprit.position = Vector3(0.0, freeb * 0.94 + l * 0.04, -l * 0.56)
	_procedural_hull_node.add_child(bowsprit)

	# Pivoting sculpted hydrofoil rudder blade at stern (ArrayMesh, zero BoxMesh)
	_rudder_pivot = Node3D.new()
	_rudder_pivot.name = "RudderPivot"
	_rudder_pivot.position = Vector3(0.0, -draft * 0.35, l * 0.49)
	_hull_root.add_child(_rudder_pivot)
	var rudder_blade := MeshInstance3D.new()
	rudder_blade.name = "SculptedRudderBlade"
	rudder_blade.mesh = _build_sculpted_rudder_mesh(maxf(b * 0.045, 0.15), draft * 0.96, maxf(l * 0.065, 0.48))
	rudder_blade.material_override = _hull_mat
	_rudder_pivot.add_child(rudder_blade)

	# 2. Tapered Wooden Masts, Fighting Tops, Yards, and Dynamic XPBD Cloth Sail Panels
	var masts: Array = _spec["masts"] as Array
	var spar_col := Color(0.38, 0.25, 0.14, 1.0)
	for m_info: Dictionary in masts:
		var m_name: String = str(m_info["name"])
		var m_z: float = float(m_info["z_ratio"]) * l
		var m_h: float = float(m_info["height_ratio"]) * mast_h
		var yard_w: float = float(m_info["yard_width_ratio"]) * b
		var sail_drop: float = float(m_info["sail_drop_ratio"]) * m_h

		var mast_node := Node3D.new()
		mast_node.name = m_name
		mast_node.position = Vector3(0.0, freeb * 0.65, m_z)
		_hull_root.add_child(mast_node)
		_mast_roots.append(mast_node)

		var spar := MeshInstance3D.new()
		spar.name = m_name + "Spar"
		spar.mesh = _build_tapered_spar_mesh(maxf(b * 0.038, 0.11), maxf(b * 0.017, 0.055), m_h, 8, spar_col)
		spar.material_override = _hull_mat
		spar.position = Vector3(0.0, m_h * 0.5, 0.0)
		mast_node.add_child(spar)

		var yard_y: float = m_h * 0.78
		var yard_pivot := Node3D.new()
		yard_pivot.name = m_name + "YardPivot"
		yard_pivot.position = Vector3(0.0, yard_y, 0.0)
		mast_node.add_child(yard_pivot)
		_yard_pivots.append(yard_pivot)

		var yard_spar := MeshInstance3D.new()
		yard_spar.name = m_name + "YardSpar"
		yard_spar.mesh = _build_double_tapered_yard_mesh(maxf(b * 0.020, 0.055), maxf(b * 0.010, 0.03), yard_w * 1.06, 8, spar_col.darkened(0.08))
		yard_spar.material_override = _hull_mat
		yard_spar.rotation = Vector3(0.0, 0.0, PI * 0.5)
		yard_pivot.add_child(yard_spar)

		var panel: Dictionary = _create_xpbd_sail_panel(m_name + "Sail", yard_pivot, yard_w, sail_drop, 7, 6)
		_sail_panels.append(panel)

	# 3. Taut continuous shroud ropes container
	_shroud_mesh_inst = MeshInstance3D.new()
	_shroud_mesh_inst.name = "TautContinuousShrouds"
	_shroud_array_mesh = ArrayMesh.new()
	_shroud_mesh_inst.mesh = _shroud_array_mesh
	_shroud_mesh_inst.material_override = _rope_mat
	_hull_root.add_child(_shroud_mesh_inst)

	_hull_visual_mode = "sculpted_lapstrake_arraymesh"


func _create_xpbd_sail_panel(
	panel_name: String,
	parent_yard: Node3D,
	width_m: float,
	height_m: float,
	cols: int,
	rows: int
) -> Dictionary:
	var n: int = cols * rows
	var rest := PackedVector3Array()
	var pos := PackedVector3Array()
	var prev := PackedVector3Array()
	var vel := PackedVector3Array()
	var inv_m := PackedFloat32Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	var constraints: Array[Dictionary] = []

	rest.resize(n)
	pos.resize(n)
	prev.resize(n)
	vel.resize(n)
	inv_m.resize(n)
	uvs.resize(n)

	for r: int in range(rows):
		var v: float = float(r) / float(rows - 1)
		for c: int in range(cols):
			var u: float = float(c) / float(cols - 1)
			var idx: int = r * cols + c
			var p := Vector3((u - 0.5) * width_m, -v * height_m, -0.18)
			rest[idx] = p
			pos[idx] = p
			prev[idx] = p
			vel[idx] = Vector3.ZERO
			uvs[idx] = Vector2(u, v)
			# Pin top yardarm row; bottom outer clew corners are partially sheeted (higher mass)
			if r == 0:
				inv_m[idx] = 0.0
			elif r == rows - 1 and (c == 0 or c == cols - 1):
				inv_m[idx] = 0.18
			else:
				inv_m[idx] = 1.0

	for r: int in range(rows):
		for c: int in range(cols):
			var idx: int = r * cols + c
			if c + 1 < cols:
				var right: int = r * cols + (c + 1)
				constraints.append({"a": idx, "b": right, "rest": rest[idx].distance_to(rest[right]), "comp": 0.0004})
			if r + 1 < rows:
				var down: int = (r + 1) * cols + c
				constraints.append({"a": idx, "b": down, "rest": rest[idx].distance_to(rest[down]), "comp": 0.0004})
			if c + 1 < cols and r + 1 < rows:
				var right: int = r * cols + (c + 1)
				var down: int = (r + 1) * cols + c
				var diag: int = (r + 1) * cols + (c + 1)
				constraints.append({"a": idx, "b": diag, "rest": rest[idx].distance_to(rest[diag]), "comp": 0.0008})
				indices.append(idx)
				indices.append(down)
				indices.append(diag)
				indices.append(idx)
				indices.append(diag)
				indices.append(right)

	var mi := MeshInstance3D.new()
	mi.name = panel_name
	var am := ArrayMesh.new()
	mi.mesh = am
	mi.material_override = _sail_mat
	parent_yard.add_child(mi)

	var panel: Dictionary = {
		"name": panel_name,
		"cols": cols,
		"rows": rows,
		"width_m": width_m,
		"height_m": height_m,
		"rest": rest,
		"positions": pos,
		"prev_positions": prev,
		"velocities": vel,
		"inv_masses": inv_m,
		"uvs": uvs,
		"indices": indices,
		"constraints": constraints,
		"mesh_instance": mi,
		"array_mesh": am,
		"max_billow_disp_m": 0.0,
	}
	_rebuild_sail_panel_mesh(panel)
	return panel


func _update_visual_rig(dt: float) -> void:
	# Rotate rudder blade visibly with helm input
	if _rudder_pivot != null and is_instance_valid(_rudder_pivot):
		_rudder_pivot.rotation.y = -_rudder_input * 0.62

	# Rotate yardarms according to sail trim (`FRAC_PI_2` = square across beam -> yaw = 0)
	var yard_yaw: float = _sail_trim_rad - PI * 0.5
	for yard: Node3D in _yard_pivots:
		if yard != null and is_instance_valid(yard):
			yard.rotation.y = clampf(yard_yaw, -1.25, 1.25)

	# Step XPBD cloth sail panels driven by live aerodynamic billow & reefing
	var deploy: float = clampf(1.0 - _sail_reef_01, 0.14, 1.0)
	for panel: Dictionary in _sail_panels:
		_step_xpbd_sail_panel(panel, yard_yaw, deploy, dt)
		_rebuild_sail_panel_mesh(panel)

	_rebuild_taut_shroud_ropes()


func _step_xpbd_sail_panel(panel: Dictionary, yard_yaw: float, deploy_scale: float, dt: float) -> void:
	var rest: PackedVector3Array = panel["rest"] as PackedVector3Array
	var pos: PackedVector3Array = panel["positions"] as PackedVector3Array
	var prev: PackedVector3Array = panel["prev_positions"] as PackedVector3Array
	var vel: PackedVector3Array = panel["velocities"] as PackedVector3Array
	var inv_m: PackedFloat32Array = panel["inv_masses"] as PackedFloat32Array
	var constraints: Array = panel["constraints"] as Array
	var n: int = pos.size()
	var sub_dt: float = clampf(dt, 0.002, 0.033)
	var inv_dt: float = 1.0 / sub_dt
	var inv_dt2: float = inv_dt * inv_dt

	# Transform local billow force into yard-local coordinates
	var yard_inv: Basis = Basis(Vector3.UP, -yard_yaw)
	var billow_yard: Vector3 = yard_inv * _last_billow_local
	var sail_h: float = float(panel["height_m"])
	var max_disp: float = 0.0

	for i: int in range(n):
		prev[i] = pos[i]
		var target_rest: Vector3 = Vector3(rest[i].x, rest[i].y * deploy_scale, rest[i].z)
		if inv_m[i] <= 0.0:
			pos[i] = target_rest
			vel[i] = Vector3.ZERO
			continue

		var u_norm: float = clampf((rest[i].x / maxf(float(panel["width_m"]), 0.1)) + 0.5, 0.0, 1.0)
		var v_norm: float = clampf(-rest[i].y / maxf(sail_h, 0.1), 0.0, 1.0)
		var belly_weight: float = sin(u_norm * PI) * sin(v_norm * PI)
		var flutter: float = sin(_sim_time_s * 14.0 + u_norm * 9.0 + v_norm * 6.0) * _last_luff_flutter_01 * 2.4

		var aero_accel: Vector3 = billow_yard * (18.0 * (0.35 + 1.25 * belly_weight)) + Vector3(0.0, -GRAVITY_M_S2 * 0.45, flutter)
		var sheet_spring: Vector3 = (target_rest - pos[i]) * (8.5 if inv_m[i] < 0.5 else 1.8)
		vel[i] = (vel[i] + (aero_accel + sheet_spring) * sub_dt) * 0.88
		pos[i] = pos[i] + vel[i] * sub_dt

	# XPBD distance constraint projection (prevents over-stretch while preserving smooth billow)
	for _iter: int in range(4):
		for c_raw: Variant in constraints:
			var c: Dictionary = c_raw as Dictionary
			var a: int = int(c["a"])
			var b: int = int(c["b"])
			var w1: float = inv_m[a]
			var w2: float = inv_m[b]
			var w_sum: float = w1 + w2
			if w_sum <= 0.0:
				continue
			var rest_len: float = float(c["rest"]) * mix_scale_for_reef(rest[a], rest[b], deploy_scale)
			var delta: Vector3 = pos[b] - pos[a]
			var dist: float = delta.length()
			if dist <= 1e-5:
				continue
			var alpha: float = float(c["comp"]) * inv_dt2
			var corr: float = (dist - rest_len) / (w_sum + alpha)
			var dir: Vector3 = delta / dist
			if w1 > 0.0:
				pos[a] = pos[a] + dir * (corr * w1)
			if w2 > 0.0:
				pos[b] = pos[b] - dir * (corr * w2)

	for i: int in range(n):
		if inv_m[i] > 0.0:
			vel[i] = (pos[i] - prev[i]) * inv_dt
			var target_rest: Vector3 = Vector3(rest[i].x, rest[i].y * deploy_scale, rest[i].z)
			max_disp = maxf(max_disp, absf(pos[i].z - target_rest.z))

	panel["positions"] = pos
	panel["prev_positions"] = prev
	panel["velocities"] = vel
	panel["max_billow_disp_m"] = max_disp


func mix_scale_for_reef(pa: Vector3, pb: Vector3, deploy_scale: float) -> float:
	var dy: float = absf(pa.y - pb.y)
	var dx: float = absf(pa.x - pb.x)
	var total: float = dy + dx
	if total <= 1e-5:
		return 1.0
	var vert_ratio: float = dy / total
	return lerpf(1.0, deploy_scale, vert_ratio)


func _rebuild_sail_panel_mesh(panel: Dictionary) -> void:
	var am: ArrayMesh = panel["array_mesh"] as ArrayMesh
	var pos: PackedVector3Array = panel["positions"] as PackedVector3Array
	var uvs: PackedVector2Array = panel["uvs"] as PackedVector2Array
	var indices: PackedInt32Array = panel["indices"] as PackedInt32Array
	var norms := PackedVector3Array()
	norms.resize(pos.size())
	for i: int in range(pos.size()):
		norms[i] = Vector3(0.0, 0.0, -1.0)

	# Compute smooth face-averaged cloth normals
	for t: int in range(0, indices.size(), 3):
		var i0: int = indices[t]
		var i1: int = indices[t + 1]
		var i2: int = indices[t + 2]
		var fn: Vector3 = (pos[i1] - pos[i0]).cross(pos[i2] - pos[i0])
		norms[i0] += fn
		norms[i1] += fn
		norms[i2] += fn
	for i: int in range(norms.size()):
		norms[i] = norms[i].normalized() if norms[i].length_squared() > 1e-6 else Vector3(0.0, 0.0, -1.0)

	am.clear_surfaces()
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = pos
	arrays[Mesh.ARRAY_NORMAL] = norms
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_INDEX] = indices
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)


## Build continuous 3D tubular shroud ropes & stays connecting every masthead/crosstree
## cleanly to port/starboard hull chainplates, bowsprit tip, and stern transom (ZERO broken segments!).
func _rebuild_taut_shroud_ropes() -> void:
	if _shroud_array_mesh == null:
		return
	var l: float = float(_spec.get("length_m", 30.0))
	var b: float = float(_spec.get("beam_m", 8.4))
	var freeb: float = float(_spec.get("freeboard_m", 3.4))
	var mast_h: float = float(_spec.get("mast_height_m", 26.5))
	var masts: Array = _spec.get("masts", []) as Array

	var verts := PackedVector3Array()
	var norms := PackedVector3Array()
	var indices := PackedInt32Array()
	var rope_count: int = 0
	var rope_radius: float = clampf(b * 0.0055, 0.022, 0.065)

	# Subtle catenary sag on leeward shrouds, dead-taut on windward shrouds under heel
	var heel_bias: float = clampf(_heel_rad / 0.35, -1.0, 1.0)
	var mast_tops: Array[Vector3] = []

	for m_info: Dictionary in masts:
		var m_z: float = float(m_info["z_ratio"]) * l
		var m_h: float = float(m_info["height_ratio"]) * mast_h
		var top_pt := Vector3(0.0, freeb * 0.65 + m_h * 0.90, m_z)
		var mid_pt := Vector3(0.0, freeb * 0.65 + m_h * 0.56, m_z)
		mast_tops.append(top_pt)

		# 3 continuous shrouds per side per mast to hull chainplates
		for side_sgn: float in [-1.0, 1.0]:
			var is_leeward: bool = (side_sgn * heel_bias) > 0.0
			var sag_m: float = (0.04 + 0.14 * absf(heel_bias)) if is_leeward else 0.01
			for s_idx: int in range(3):
				var z_spread: float = (float(s_idx) - 1.0) * (l * 0.038)
				var chainplate := Vector3(side_sgn * b * 0.48, freeb * 0.88, m_z + z_spread)
				var anchor: Vector3 = top_pt if s_idx != 1 else mid_pt
				_append_continuous_rope(verts, norms, indices, anchor, chainplate, rope_radius, sag_m)
				rope_count += 1

	# Continuous forestay from foremost mast to bowsprit & backstay from aftmost mast to stern
	if not mast_tops.is_empty():
		var bowsprit_tip := Vector3(0.0, freeb * 0.96 + l * 0.08, -l * 0.66)
		var stern_anchor := Vector3(0.0, freeb * 0.98, l * 0.44)
		_append_continuous_rope(verts, norms, indices, mast_tops[0], bowsprit_tip, rope_radius * 1.15, 0.03)
		rope_count += 1
		_append_continuous_rope(verts, norms, indices, mast_tops[mast_tops.size() - 1], stern_anchor, rope_radius * 1.15, 0.03)
		rope_count += 1
		# Inter-mast triatic stays
		for i: int in range(mast_tops.size() - 1):
			_append_continuous_rope(verts, norms, indices, mast_tops[i], mast_tops[i + 1], rope_radius * 0.95, 0.05)
			rope_count += 1

	_shroud_rope_count = rope_count
	_shroud_array_mesh.clear_surfaces()
	if not verts.is_empty():
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = verts
		arrays[Mesh.ARRAY_NORMAL] = norms
		arrays[Mesh.ARRAY_INDEX] = indices
		_shroud_array_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)


func _append_continuous_rope(
	verts: PackedVector3Array,
	norms: PackedVector3Array,
	indices: PackedInt32Array,
	p0: Vector3,
	p1: Vector3,
	radius: float,
	sag_m: float
) -> void:
	var segs: int = 4
	var sides: int = 4
	var axis: Vector3 = (p1 - p0)
	if axis.length_squared() < 1e-6:
		return
	var dir: Vector3 = axis.normalized()
	var ref: Vector3 = Vector3.UP if absf(dir.y) < 0.92 else Vector3.RIGHT
	var u_axis: Vector3 = ref.cross(dir).normalized()
	var v_axis: Vector3 = dir.cross(u_axis).normalized()

	var base_idx: int = verts.size()
	for s: int in range(segs + 1):
		var t: float = float(s) / float(segs)
		var c: Vector3 = p0.lerp(p1, t) - Vector3(0.0, sin(t * PI) * sag_m, 0.0)
		for k: int in range(sides):
			var ang: float = (float(k) / float(sides)) * TAU
			var radial: Vector3 = u_axis * cos(ang) + v_axis * sin(ang)
			verts.append(c + radial * radius)
			norms.append(radial)

	for s: int in range(segs):
		var row_a: int = base_idx + s * sides
		var row_b: int = base_idx + (s + 1) * sides
		for k: int in range(sides):
			var kn: int = (k + 1) % sides
			var a0: int = row_a + k
			var a1: int = row_a + kn
			var b0: int = row_b + k
			var b1: int = row_b + kn
			indices.append(a0)
			indices.append(b0)
			indices.append(b1)
			indices.append(a0)
			indices.append(b1)
			indices.append(a1)


func _push_wake_to_water_shader() -> void:
	if _water_material_ref != null:
		_water_material_ref.set_shader_parameter("vessel_wake", get_wake_shader_vec4())


# ============================================================================
# Sculpted Lapstrake Curved-Hull Maritime ArrayMesh & Catalog Helpers
# ============================================================================

func _hull_half_beam_at(u_bow_to_stern: float, beam_m: float) -> float:
	# Smooth historic sailing hull beam distribution: crisp clipper prow -> full waist -> wineglass stern
	var u: float = clampf(u_bow_to_stern, 0.0, 1.0)
	if u <= 0.02:
		return 0.04 * beam_m
	if u < 0.45:
		var t: float = (u - 0.02) / 0.43
		return beam_m * 0.5 * pow(sin(t * PI * 0.5), 0.72)
	var aft_t: float = (u - 0.45) / 0.55
	return beam_m * 0.5 * (1.0 - 0.34 * aft_t * aft_t)


func _hull_sheer_lift_at(u_bow_to_stern: float, freeb: float) -> float:
	# Dramatic sweeping sheer rising toward forecastle bow and high quarterdeck stern
	var u: float = clampf(u_bow_to_stern, 0.0, 1.0)
	var waist_u: float = u - 0.46
	var bow_rise: float = maxf(0.0, -waist_u / 0.46)
	var stern_rise: float = maxf(0.0, waist_u / 0.54)
	return freeb * (0.28 * bow_rise * bow_rise + 0.44 * stern_rise * stern_rise)


func _hull_station_profile(u: float, l: float, b: float, draft: float, freeb: float) -> Array[Vector3]:
	# Returns 7 cross-section points from keel (idx 0) up starboard lapstrake ribs to gunwale cap (idx 6)
	var z: float = lerpf(-0.50 * l, 0.48 * l, u)
	var hb: float = _hull_half_beam_at(u, b)
	var sheer: float = _hull_sheer_lift_at(u, freeb)
	var keel_y: float = -draft * (0.96 - 0.38 * pow(maxf(0.0, 0.16 - u) / 0.16, 1.5))
	var top_y: float = freeb + sheer
	var pts: Array[Vector3] = []
	var ratios: Array[Vector2] = [
		Vector2(0.05, 0.00), # Keel garboard
		Vector2(0.42, 0.14), # Lower bilge strake
		Vector2(0.78, 0.32), # Turn of bilge
		Vector2(0.96, 0.54), # Waterline wale
		Vector2(1.03, 0.72), # Main clinker flare
		Vector2(0.98, 0.88), # Tumblehome waist strake
		Vector2(0.94, 1.00), # Beveled gunwale cap rail
	]
	for r: Vector2 in ratios:
		var x: float = maxf(hb * r.x, 0.04)
		var y: float = lerpf(keel_y, top_y, r.y)
		pts.append(Vector3(x, y, z))
	return pts


func _build_lapstrake_curved_hull_mesh(l: float, b: float, draft: float, freeb: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var station_count: int = 14
	var stations: Array[Array] = []
	for s: int in range(station_count):
		var u: float = float(s) / float(station_count - 1)
		stations.append(_hull_station_profile(u, l, b, draft, freeb))

	var strake_colors: Array[Color] = [
		Color(0.14, 0.10, 0.07, 1.0), # Tarred lower keel
		Color(0.19, 0.13, 0.09, 1.0), # Pitch-caulked bilge
		Color(0.28, 0.18, 0.11, 1.0), # Dark oak waterline
		Color(0.36, 0.23, 0.13, 1.0), # Main hull planking
		Color(0.62, 0.47, 0.21, 1.0), # Gilded ochre sheer wale stripe
		Color(0.31, 0.20, 0.12, 1.0), # Upper bulwark strake
	]
	var gunwale_col := Color(0.24, 0.15, 0.09, 1.0)
	var inner_bulwark_col := Color(0.42, 0.29, 0.18, 1.0)

	# Port & Starboard curved lapstrake hull shell + stepped clinker plank ledges + inner bulwarks
	for s: int in range(station_count - 1):
		var st0: Array = stations[s]
		var st1: Array = stations[s + 1]
		for k: int in range(st0.size() - 1):
			var p00: Vector3 = st0[k] as Vector3
			var p01: Vector3 = st0[k + 1] as Vector3
			var p10: Vector3 = st1[k] as Vector3
			var p11: Vector3 = st1[k + 1] as Vector3
			var col: Color = strake_colors[mini(k, strake_colors.size() - 1)]
			# Subtle lapstrake step-out on upper plank edge for authentic clinker relief
			var step_out: float = 0.045 if k >= 2 else 0.015
			var s01 := p01 + Vector3(step_out, 0.0, 0.0)
			var s11 := p11 + Vector3(step_out, 0.0, 0.0)
			# Starboard outer strake
			_emit_vessel_quad(st, p00, p10, s11, s01, col)
			# Port outer strake (mirrored in X with outward winding)
			var m00 := Vector3(-p00.x, p00.y, p00.z)
			var m10 := Vector3(-p10.x, p10.y, p10.z)
			var m01 := Vector3(-s01.x, s01.y, s01.z)
			var m11 := Vector3(-s11.x, s11.y, s11.z)
			_emit_vessel_quad(st, m10, m00, m01, m11, col)

			# Inner upper bulwark wall above deck height (hollow dry open deck)
			if k >= 4:
				var wall_t: float = clampf(b * 0.045, 0.16, 0.42)
				var i00 := Vector3(maxf(p00.x - wall_t, 0.02), p00.y, p00.z)
				var i10 := Vector3(maxf(p10.x - wall_t, 0.02), p10.y, p10.z)
				var i01 := Vector3(maxf(p01.x - wall_t, 0.02), p01.y, p01.z)
				var i11 := Vector3(maxf(p11.x - wall_t, 0.02), p11.y, p11.z)
				_emit_vessel_quad(st, i10, i00, i01, i11, inner_bulwark_col)
				_emit_vessel_quad(st, Vector3(-i00.x, i00.y, i00.z), Vector3(-i10.x, i10.y, i10.z), Vector3(-i11.x, i11.y, i11.z), Vector3(-i01.x, i01.y, i01.z), inner_bulwark_col)

		# Gunwale top cap rail connecting outer and inner bulwark edges
		var top0: Vector3 = st0[st0.size() - 1] as Vector3
		var top1: Vector3 = st1[st1.size() - 1] as Vector3
		var rail_w: float = clampf(b * 0.055, 0.18, 0.48)
		var g_in0 := Vector3(maxf(top0.x - rail_w, 0.02), top0.y + 0.04, top0.z)
		var g_in1 := Vector3(maxf(top1.x - rail_w, 0.02), top1.y + 0.04, top1.z)
		var g_out0 := Vector3(top0.x + 0.06, top0.y + 0.04, top0.z)
		var g_out1 := Vector3(top1.x + 0.06, top1.y + 0.04, top1.z)
		_emit_vessel_quad(st, g_in0, g_in1, g_out1, g_out0, gunwale_col)
		_emit_vessel_quad(st, Vector3(-g_out0.x, g_out0.y, g_out0.z), Vector3(-g_out1.x, g_out1.y, g_out1.z), Vector3(-g_in1.x, g_in1.y, g_in1.z), Vector3(-g_in0.x, g_in0.y, g_in0.z), gunwale_col)

		# Solid timber keel spine along hull bottom
		var k0: Vector3 = st0[0] as Vector3
		var k1: Vector3 = st1[0] as Vector3
		var k_bot0 := Vector3(k0.x, k0.y - 0.18, k0.z)
		var k_bot1 := Vector3(k1.x, k1.y - 0.18, k1.z)
		_emit_vessel_quad(st, Vector3(-k_bot0.x, k_bot0.y, k_bot0.z), k_bot0, k_bot1, Vector3(-k_bot1.x, k_bot1.y, k_bot1.z), strake_colors[0])

	# Closed sculpted stern transom wall + stern lantern gallery trim
	var aft: Array = stations[station_count - 1]
	var transom_col := Color(0.28, 0.18, 0.11, 1.0)
	var window_gold := Color(0.86, 0.72, 0.34, 1.0)
	for k: int in range(aft.size() - 1):
		var a0: Vector3 = aft[k] as Vector3
		var a1: Vector3 = aft[k + 1] as Vector3
		var c: Color = window_gold if k == 4 else transom_col
		_emit_vessel_quad(st, Vector3(-a0.x, a0.y, a0.z), a0, a1, Vector3(-a1.x, a1.y, a1.z), c)

	# Closed sculpted prow cutwater stempost
	var fore: Array = stations[0]
	for k: int in range(fore.size() - 1):
		var f0: Vector3 = fore[k] as Vector3
		var f1: Vector3 = fore[k + 1] as Vector3
		_emit_vessel_quad(st, f0, Vector3(-f0.x, f0.y, f0.z), Vector3(-f1.x, f1.y, f1.z), f1, gunwale_col)

	st.generate_normals()
	return st.commit()


func _build_deck_and_superstructure_mesh(l: float, b: float, _draft: float, freeb: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var teak_a := Color(0.50, 0.37, 0.22, 1.0)
	var teak_b := Color(0.45, 0.33, 0.19, 1.0)
	var hatch_col := Color(0.32, 0.22, 0.13, 1.0)
	var brass_col := Color(0.72, 0.56, 0.24, 1.0)

	# Continuous curved dry teak main deck matching hull sheer and beam curve
	var segs: int = 12
	for i: int in range(segs):
		var u0: float = float(i) / float(segs)
		var u1: float = float(i + 1) / float(segs)
		var z0: float = lerpf(-0.47 * l, 0.46 * l, u0)
		var z1: float = lerpf(-0.47 * l, 0.46 * l, u1)
		var w0: float = _hull_half_beam_at(u0, b) * 0.90
		var w1: float = _hull_half_beam_at(u1, b) * 0.90
		var y0: float = freeb * 0.64 + _hull_sheer_lift_at(u0, freeb) * 0.65
		var y1: float = freeb * 0.64 + _hull_sheer_lift_at(u1, freeb) * 0.65
		var col: Color = teak_a if i % 2 == 0 else teak_b
		_emit_vessel_quad(st, Vector3(-w0, y0, z0), Vector3(-w1, y1, z1), Vector3(w1, y1, z1), Vector3(w0, y0, z0), col)

	# Raised quarterdeck & cargo hatch coaming (chamfered prisms, zero BoxMesh!)
	var q_y: float = freeb * 0.92
	var q_w: float = b * 0.72
	var q_len: float = l * 0.22
	_append_chamfered_prism(st, Vector3(0.0, q_y, l * 0.33), Vector3(q_w, freeb * 0.32, q_len), 0.08, teak_b)
	_append_chamfered_prism(st, Vector3(0.0, freeb * 0.72, -l * 0.08), Vector3(b * 0.36, 0.32, l * 0.14), 0.04, hatch_col)
	# Brass helm binnacle & stern rail posts
	_append_chamfered_prism(st, Vector3(0.0, q_y + freeb * 0.26, l * 0.28), Vector3(0.48, 0.72, 0.48), 0.05, brass_col)

	st.generate_normals()
	return st.commit()


func _build_sculpted_rudder_mesh(thick: float, height: float, chord: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var oak_col := Color(0.28, 0.18, 0.10, 1.0)
	var iron_col := Color(0.20, 0.22, 0.25, 1.0)
	var hy: float = height * 0.5
	var ht_lead: float = thick * 0.5
	var ht_trail: float = thick * 0.22
	# Tapered hydrofoil blade profile extending aft in +Z
	var p00 := Vector3(-ht_lead, -hy, 0.0)
	var p10 := Vector3(ht_lead, -hy, 0.0)
	var p01 := Vector3(-ht_lead, hy, 0.0)
	var p11 := Vector3(ht_lead, hy, 0.0)
	var t00 := Vector3(-ht_trail, -hy * 1.05, chord)
	var t10 := Vector3(ht_trail, -hy * 1.05, chord)
	var t01 := Vector3(-ht_trail, hy * 0.75, chord * 0.72)
	var t11 := Vector3(ht_trail, hy * 0.75, chord * 0.72)

	_emit_vessel_quad(st, p10, t10, t11, p11, oak_col)
	_emit_vessel_quad(st, t00, p00, p01, t01, oak_col)
	_emit_vessel_quad(st, p00, p10, p11, p01, iron_col)
	_emit_vessel_quad(st, t10, t00, t01, t11, oak_col.darkened(0.16))
	_emit_vessel_quad(st, p01, p11, t11, t01, oak_col.lightened(0.05))
	_emit_vessel_quad(st, t00, t10, p10, p00, oak_col.darkened(0.20))

	st.generate_normals()
	return st.commit()


func _build_tapered_spar_mesh(bot_r: float, top_r: float, height: float, sides: int, col: Color) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var hy: float = height * 0.5
	for i: int in range(sides):
		var a0: float = float(i) * (TAU / float(sides))
		var a1: float = float((i + 1) % sides) * (TAU / float(sides))
		var b0 := Vector3(cos(a0) * bot_r, -hy, sin(a0) * bot_r)
		var b1 := Vector3(cos(a1) * bot_r, -hy, sin(a1) * bot_r)
		var t0 := Vector3(cos(a0) * top_r, hy, sin(a0) * top_r)
		var t1 := Vector3(cos(a1) * top_r, hy, sin(a1) * top_r)
		_emit_vessel_quad(st, b0, t0, t1, b1, col)
		_emit_vessel_tri(st, Vector3(0.0, hy, 0.0), t0, t1, col.lightened(0.08))
		_emit_vessel_tri(st, Vector3(0.0, -hy, 0.0), b1, b0, col.darkened(0.14))
	st.generate_normals()
	return st.commit()


func _build_double_tapered_yard_mesh(mid_r: float, tip_r: float, length: float, sides: int, col: Color) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var hy: float = length * 0.5
	for i: int in range(sides):
		var a0: float = float(i) * (TAU / float(sides))
		var a1: float = float((i + 1) % sides) * (TAU / float(sides))
		var b0 := Vector3(cos(a0) * tip_r, -hy, sin(a0) * tip_r)
		var b1 := Vector3(cos(a1) * tip_r, -hy, sin(a1) * tip_r)
		var m0 := Vector3(cos(a0) * mid_r, 0.0, sin(a0) * mid_r)
		var m1 := Vector3(cos(a1) * mid_r, 0.0, sin(a1) * mid_r)
		var t0 := Vector3(cos(a0) * tip_r, hy, sin(a0) * tip_r)
		var t1 := Vector3(cos(a1) * tip_r, hy, sin(a1) * tip_r)
		_emit_vessel_quad(st, b0, m0, m1, b1, col)
		_emit_vessel_quad(st, m0, t0, t1, m1, col)
	st.generate_normals()
	return st.commit()


func _append_chamfered_prism(st: SurfaceTool, center: Vector3, size: Vector3, bevel: float, col: Color) -> void:
	var h: Vector3 = size * 0.5
	var bv: float = minf(bevel, minf(h.x, minf(h.y, h.z)) * 0.35)
	var p000 := center + Vector3(-h.x, -h.y, -h.z)
	var p001 := center + Vector3(-h.x, -h.y, h.z)
	var p010 := center + Vector3(-h.x + bv, h.y, -h.z + bv)
	var p011 := center + Vector3(-h.x + bv, h.y, h.z - bv)
	var p100 := center + Vector3(h.x, -h.y, -h.z)
	var p101 := center + Vector3(h.x, -h.y, h.z)
	var p110 := center + Vector3(h.x - bv, h.y, -h.z + bv)
	var p111 := center + Vector3(h.x - bv, h.y, h.z - bv)
	var side_c: Color = col.darkened(0.14)
	_emit_vessel_quad(st, p011, p111, p110, p010, col)
	_emit_vessel_quad(st, p000, p100, p101, p001, side_c.darkened(0.10))
	_emit_vessel_quad(st, p001, p101, p111, p011, side_c)
	_emit_vessel_quad(st, p100, p000, p010, p110, side_c)
	_emit_vessel_quad(st, p101, p100, p110, p111, side_c.darkened(0.05))
	_emit_vessel_quad(st, p000, p001, p011, p010, side_c.darkened(0.05))


func _emit_vessel_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	_emit_vessel_tri(st, a, c, b, col)
	_emit_vessel_tri(st, a, d, c, col)


func _emit_vessel_tri(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, col: Color) -> void:
	st.set_smooth_group(-1)
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(b)
	st.set_color(col)
	st.add_vertex(c)


func _catalog_glb_exists(entry_id: String) -> bool:
	var res_p: String = "res://assets/catalog/%s.glb" % entry_id
	return FileAccess.file_exists(res_p) or FileAccess.file_exists(ProjectSettings.globalize_path(res_p))


func _strip_baked_water_nodes(node: Node) -> void:
	var to_remove: Array[Node] = []
	for child: Node in node.get_children():
		var low: String = child.name.to_lower()
		if low.contains("water") or low.contains("sea_plane") or low.contains("ocean") or low.contains("wake_mesh"):
			to_remove.append(child)
		else:
			_strip_baked_water_nodes(child)
	for bad: Node in to_remove:
		node.remove_child(bad)
		bad.free()


func _compute_node_aabb(node: Node) -> AABB:
	var state: Dictionary = {"has": false, "aabb": AABB()}
	_acc_node_aabb(node, Transform3D.IDENTITY, state)
	return state["aabb"] as AABB if bool(state["has"]) else AABB(Vector3(-3.0, 0.0, -10.0), Vector3(6.0, 5.0, 20.0))


func _acc_node_aabb(node: Node, xf: Transform3D, state: Dictionary) -> void:
	var cur: Transform3D = xf
	if node is Node3D:
		if not (node as Node3D).visible:
			return
		cur = xf * (node as Node3D).transform
	if node is MeshInstance3D and (node as MeshInstance3D).mesh != null:
		var ab: AABB = cur * (node as MeshInstance3D).mesh.get_aabb()
		if not bool(state["has"]):
			state["aabb"] = ab
			state["has"] = true
		else:
			state["aabb"] = (state["aabb"] as AABB).merge(ab)
	for child: Node in node.get_children():
		_acc_node_aabb(child, cur, state)


func _count_box_meshes_recursive(node: Node) -> int:
	var count: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		count += 1
	for child: Node in node.get_children():
		count += _count_box_meshes_recursive(child)
	return count
