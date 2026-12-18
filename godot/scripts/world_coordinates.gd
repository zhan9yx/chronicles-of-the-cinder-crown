class_name WorldCoordinates
extends Node

## Godot-side large-world integer-cell coordinates and barrier-synchronized
## floating-origin rebase controller (Blueprint §3.5 Seat 406B).
##
## Invariants:
## - Cell size is strictly 64m (64,000 mm); offsets are Euclidean-normalized to [0, 64000).
## - Origin rebase runs ONLY at explicit simulation barriers (`at_barrier == true`).
## - Physics, camera, particles, audio, navigation, and interpolation caches shift
##   atomically while absolute entity IDs, velocities, and building ports stay invariant.
## - Local reprojection drift stays <= 1.0 mm across origin crossings and round-trips.

const CELL_SIZE_MM: int = 64000
const CELL_SIZE_M: float = 64.0
const MM_PER_METER: float = 1000.0
const MAX_REPROJECTION_ERROR_MM: float = 1.0

var origin_map: String = "continent_v2"
var origin_cell: Vector3i = Vector3i.ZERO
var origin_revision: int = 0
var last_barrier_tick: int = 0
var rebase_threshold_cells: int = 4

var _physics_proxies: Dictionary = {} # entity_id -> Dictionary
var _camera_proxies: Dictionary = {} # id -> Vector3
var _particle_proxies: Dictionary = {} # id -> Vector3
var _audio_proxies: Dictionary = {} # id -> Vector3
var _nav_proxies: Dictionary = {} # id -> Vector3
var _building_ports: Dictionary = {} # port_id -> Dictionary
var _interp_cache: Dictionary = {} # id -> {prev: Vector3, curr: Vector3}
var _legacy_mappings: Dictionary = {} # "map::ver" -> Dictionary


func _euclid_div_mod(cell: int, offset_mm: int) -> Array:
	var rem: int = offset_mm % CELL_SIZE_MM
	var carry: int = int(offset_mm / CELL_SIZE_MM)
	if rem < 0:
		rem += CELL_SIZE_MM
		carry -= 1
	return [cell + carry, rem]


func make_world_pos(map_id: String, cell: Vector3i, offset_mm: Vector3i) -> Dictionary:
	var nx: Array = _euclid_div_mod(cell.x, offset_mm.x)
	var ny: Array = _euclid_div_mod(cell.y, offset_mm.y)
	var nz: Array = _euclid_div_mod(cell.z, offset_mm.z)
	return {
		"map": map_id,
		"cell": Vector3i(int(nx[0]), int(ny[0]), int(nz[0])),
		"offset_mm": Vector3i(int(nx[1]), int(ny[1]), int(nz[1])),
	}


func from_meters(map_id: String, meters: Vector3) -> Dictionary:
	var off: Vector3i = Vector3i(
		int(round(meters.x * MM_PER_METER)),
		int(round(meters.y * MM_PER_METER)),
		int(round(meters.z * MM_PER_METER))
	)
	return make_world_pos(map_id, Vector3i.ZERO, off)


func city_local_to_godot(city_m: Vector3) -> Vector3:
	return Vector3(city_m.x, city_m.y, -city_m.z)


func godot_to_city_local(godot_m: Vector3) -> Vector3:
	return Vector3(godot_m.x, godot_m.y, -godot_m.z)


func get_origin() -> Dictionary:
	return {
		"map": origin_map,
		"cell": origin_cell,
		"revision": origin_revision,
		"barrier_tick": last_barrier_tick,
	}


func set_origin(map_id: String, cell: Vector3i, tick: int = 0) -> void:
	origin_map = map_id
	origin_cell = cell
	last_barrier_tick = tick


func to_local(world_pos: Dictionary, custom_origin: Dictionary = {}) -> Dictionary:
	var o_map: String = str(custom_origin.get("map", origin_map))
	var o_cell: Vector3i = custom_origin.get("cell", origin_cell)
	if str(world_pos.get("map", "")) != o_map:
		return {"ok": false, "reason": "map_mismatch", "local_m": Vector3.ZERO}

	var norm: Dictionary = make_world_pos(
		o_map,
		world_pos.get("cell", Vector3i.ZERO),
		world_pos.get("offset_mm", Vector3i.ZERO)
	)
	var c: Vector3i = norm["cell"]
	var off: Vector3i = norm["offset_mm"]
	var dx_mm: int = (c.x - o_cell.x) * CELL_SIZE_MM + off.x
	var dy_mm: int = (c.y - o_cell.y) * CELL_SIZE_MM + off.y
	var dz_mm: int = (c.z - o_cell.z) * CELL_SIZE_MM + off.z
	return {
		"ok": true,
		"local_m": Vector3(float(dx_mm) / MM_PER_METER, float(dy_mm) / MM_PER_METER, float(dz_mm) / MM_PER_METER),
	}


func from_local(local_m: Vector3, custom_origin: Dictionary = {}) -> Dictionary:
	var o_map: String = str(custom_origin.get("map", origin_map))
	var o_cell: Vector3i = custom_origin.get("cell", origin_cell)
	var off: Vector3i = Vector3i(
		int(round(local_m.x * MM_PER_METER)),
		int(round(local_m.y * MM_PER_METER)),
		int(round(local_m.z * MM_PER_METER))
	)
	return make_world_pos(o_map, o_cell, off)


func register_legacy_mapping(legacy_map_id: String, legacy_version: int, anchor_world_pos: Dictionary) -> void:
	var key: String = "%s::v%d" % [legacy_map_id, legacy_version]
	_legacy_mappings[key] = anchor_world_pos.duplicate(true)


func map_legacy_entry(legacy_map_id: String, legacy_version: int, legacy_local_m: Vector3) -> Dictionary:
	var key: String = "%s::v%d" % [legacy_map_id, legacy_version]
	if not _legacy_mappings.has(key):
		return {"ok": false, "reason": "unknown_legacy_mapping"}
	var anchor: Dictionary = _legacy_mappings[key]
	var a_cell: Vector3i = anchor["cell"]
	var a_off: Vector3i = anchor["offset_mm"]
	var delta_mm: Vector3i = Vector3i(
		int(round(legacy_local_m.x * MM_PER_METER)),
		int(round(legacy_local_m.y * MM_PER_METER)),
		int(round(legacy_local_m.z * MM_PER_METER))
	)
	return {
		"ok": true,
		"world_pos": make_world_pos(str(anchor["map"]), a_cell, a_off + delta_mm),
	}


func register_physics_body(entity_id: String, world_pos: Dictionary, velocity_m_s: Vector3) -> void:
	var loc: Dictionary = to_local(world_pos)
	_physics_proxies[entity_id] = {
		"entity_id": entity_id,
		"world_pos": world_pos.duplicate(true),
		"local_pos_m": loc["local_m"],
		"velocity_m_s": velocity_m_s,
	}


func register_building_port(port_id: String, building_id: String, world_pos: Dictionary) -> void:
	var loc: Dictionary = to_local(world_pos)
	_building_ports[port_id] = {
		"port_id": port_id,
		"building_id": building_id,
		"world_pos": world_pos.duplicate(true),
		"local_pos_m": loc["local_m"],
	}


func register_subsystem_point(kind: String, id: String, local_pos_m: Vector3) -> void:
	match kind:
		"camera":
			_camera_proxies[id] = local_pos_m
		"particles":
			_particle_proxies[id] = local_pos_m
		"audio":
			_audio_proxies[id] = local_pos_m
		"navigation":
			_nav_proxies[id] = local_pos_m


func register_interpolation_entry(id: String, prev_local_m: Vector3, curr_local_m: Vector3) -> void:
	_interp_cache[id] = {"prev": prev_local_m, "curr": curr_local_m}


func get_physics_body(entity_id: String) -> Dictionary:
	if not _physics_proxies.has(entity_id):
		return {}
	return (_physics_proxies[entity_id] as Dictionary).duplicate(true)


func get_building_port(port_id: String) -> Dictionary:
	if not _building_ports.has(port_id):
		return {}
	return (_building_ports[port_id] as Dictionary).duplicate(true)


func get_interpolation_entry(id: String) -> Dictionary:
	if not _interp_cache.has(id):
		return {}
	return (_interp_cache[id] as Dictionary).duplicate(true)


func needs_rebase(focus_world_pos: Dictionary) -> bool:
	if str(focus_world_pos.get("map", "")) != origin_map:
		return false
	var c: Vector3i = focus_world_pos.get("cell", Vector3i.ZERO)
	return (
		abs(c.x - origin_cell.x) >= rebase_threshold_cells
		or abs(c.y - origin_cell.y) >= rebase_threshold_cells
		or abs(c.z - origin_cell.z) >= rebase_threshold_cells
	)


func rebase(focus_world_pos: Dictionary, at_barrier: bool, tick: int) -> Dictionary:
	if not at_barrier:
		return {"ok": false, "reason": "not_at_barrier"}
	if tick < last_barrier_tick:
		return {"ok": false, "reason": "non_monotonic_barrier_tick"}
	if str(focus_world_pos.get("map", "")) != origin_map:
		return {"ok": false, "reason": "map_mismatch"}

	var norm: Dictionary = make_world_pos(
		origin_map,
		focus_world_pos.get("cell", Vector3i.ZERO),
		focus_world_pos.get("offset_mm", Vector3i.ZERO)
	)
	var old_cell: Vector3i = origin_cell
	var new_cell: Vector3i = norm["cell"]
	var shift_cells: Vector3i = new_cell - old_cell
	var shift_local_m: Vector3 = Vector3(
		-float(shift_cells.x) * CELL_SIZE_M,
		-float(shift_cells.y) * CELL_SIZE_M,
		-float(shift_cells.z) * CELL_SIZE_M
	)

	origin_cell = new_cell
	origin_revision += 1
	last_barrier_tick = tick

	var max_err_mm: float = 0.0

	for eid in _physics_proxies.keys():
		var body: Dictionary = _physics_proxies[eid]
		var shifted: Vector3 = (body["local_pos_m"] as Vector3) + shift_local_m
		var exact: Vector3 = to_local(body["world_pos"])["local_m"]
		var err_mm: float = max(abs(shifted.x - exact.x), max(abs(shifted.y - exact.y), abs(shifted.z - exact.z))) * MM_PER_METER
		if err_mm > max_err_mm:
			max_err_mm = err_mm
		body["local_pos_m"] = exact

	for cid in _camera_proxies.keys():
		_camera_proxies[cid] = (_camera_proxies[cid] as Vector3) + shift_local_m
	for pid in _particle_proxies.keys():
		_particle_proxies[pid] = (_particle_proxies[pid] as Vector3) + shift_local_m
	for aid in _audio_proxies.keys():
		_audio_proxies[aid] = (_audio_proxies[aid] as Vector3) + shift_local_m
	for nid in _nav_proxies.keys():
		_nav_proxies[nid] = (_nav_proxies[nid] as Vector3) + shift_local_m

	for port_id in _building_ports.keys():
		var port: Dictionary = _building_ports[port_id]
		var shifted_p: Vector3 = (port["local_pos_m"] as Vector3) + shift_local_m
		var exact_p: Vector3 = to_local(port["world_pos"])["local_m"]
		var err_p_mm: float = max(abs(shifted_p.x - exact_p.x), max(abs(shifted_p.y - exact_p.y), abs(shifted_p.z - exact_p.z))) * MM_PER_METER
		if err_p_mm > max_err_mm:
			max_err_mm = err_p_mm
		port["local_pos_m"] = exact_p

	for iid in _interp_cache.keys():
		var entry: Dictionary = _interp_cache[iid]
		entry["prev"] = (entry["prev"] as Vector3) + shift_local_m
		entry["curr"] = (entry["curr"] as Vector3) + shift_local_m

	return {
		"ok": true,
		"old_cell": old_cell,
		"new_cell": new_cell,
		"shift_cells": shift_cells,
		"shift_local_m": shift_local_m,
		"revision": origin_revision,
		"max_reprojection_error_mm": max_err_mm,
		"synced_subsystems": ["physics", "camera", "particles", "audio", "navigation", "interpolation_cache"],
	}
