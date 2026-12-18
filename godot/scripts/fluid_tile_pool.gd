class_name FluidTilePool
extends RefCounted

## Sparse 3D MPM active fluid tile pool manager mirroring seed_core::fluid_tiles.
## Enforces legal lifecycle transitions (idle -> warming -> active -> handing_off ->
## reclaiming -> idle, plus warming -> reclaiming abort), RTX 30-series quality-tier
## budgets, half-open [min, max) cell ownership across negative coordinates, and
## full-pool preservation without silently overwriting active tiles.

const STATE_IDLE: String = "idle"
const STATE_WARMING: String = "warming"
const STATE_ACTIVE: String = "active"
const STATE_HANDING_OFF: String = "handing_off"
const STATE_RECLAIMING: String = "reclaiming"

const QUADRATIC_BSPLINE_HALF_WIDTH: int = 2
const DEFAULT_TILE_CELLS: int = 16

const QUALITY_TIERS: Dictionary = {
	"low": {
		"max_active_tiles": 8,
		"max_particles_per_tile": 8192,
		"max_total_particles": 65536,
	},
	"medium": {
		"max_active_tiles": 16,
		"max_particles_per_tile": 16384,
		"max_total_particles": 262144,
	},
	"high": {
		"max_active_tiles": 32,
		"max_particles_per_tile": 24576,
		"max_total_particles": 524288,
	},
	"ultra": {
		"max_active_tiles": 64,
		"max_particles_per_tile": 32768,
		"max_total_particles": 1048576,
	},
}

var _quality_tier: String = "medium"
var _max_active_tiles: int = 16
var _max_particles_per_tile: int = 16384
var _max_total_particles: int = 262144
var _tile_cells: int = DEFAULT_TILE_CELLS
var _halo_cells: int = QUADRATIC_BSPLINE_HALF_WIDTH + 1

var _tiles: Dictionary = {}
var _deferred_keys: Array[String] = []
var _rejected_full_count: int = 0
var _reclaimed_total: int = 0
var _revision: int = 0


func _init(tier: String = "medium", tile_cells: int = DEFAULT_TILE_CELLS) -> void:
	_tile_cells = maxi(tile_cells, 1)
	configure_quality_tier(tier)


static func div_euclid(value: int, divisor: int) -> int:
	var d: int = maxi(divisor, 1)
	return floori(float(value) / float(d))


static func rem_euclid(value: int, divisor: int) -> int:
	var d: int = maxi(divisor, 1)
	var r: int = value % d
	if r < 0:
		return r + d
	return r


static func make_tile_key(domain: int, level: int, x: int, y: int, z: int) -> String:
	return "%d:%d:%d:%d:%d" % [domain, level, x, y, z]


static func cell_to_tile_coords(cell: Vector3i, tile_cells: int = DEFAULT_TILE_CELLS) -> Vector3i:
	var s: int = maxi(tile_cells, 1)
	return Vector3i(
		div_euclid(cell.x, s),
		div_euclid(cell.y, s),
		div_euclid(cell.z, s)
	)


static func cell_to_local_coords(cell: Vector3i, tile_cells: int = DEFAULT_TILE_CELLS) -> Vector3i:
	var s: int = maxi(tile_cells, 1)
	return Vector3i(
		rem_euclid(cell.x, s),
		rem_euclid(cell.y, s),
		rem_euclid(cell.z, s)
	)


static func compute_tile_bounds(tile_coords: Vector3i, tile_cells: int = DEFAULT_TILE_CELLS) -> Dictionary:
	var s: int = maxi(tile_cells, 1)
	var min_cell: Vector3i = Vector3i(tile_coords.x * s, tile_coords.y * s, tile_coords.z * s)
	var max_cell_exclusive: Vector3i = Vector3i(min_cell.x + s, min_cell.y + s, min_cell.z + s)
	return {
		"min_cell": min_cell,
		"max_cell_exclusive": max_cell_exclusive,
	}


static func bounds_contain_cell(bounds: Dictionary, cell: Vector3i) -> bool:
	var min_c: Vector3i = bounds.get("min_cell", Vector3i.ZERO) as Vector3i
	var max_c: Vector3i = bounds.get("max_cell_exclusive", Vector3i.ZERO) as Vector3i
	return (
		cell.x >= min_c.x
		and cell.x < max_c.x
		and cell.y >= min_c.y
		and cell.y < max_c.y
		and cell.z >= min_c.z
		and cell.z < max_c.z
	)


static func compute_halo_cells(max_step_disp_m: float, cell_size_m: float) -> int:
	if is_nan(max_step_disp_m) or is_inf(max_step_disp_m) or max_step_disp_m <= 0.0:
		return QUADRATIC_BSPLINE_HALF_WIDTH
	if is_nan(cell_size_m) or is_inf(cell_size_m) or cell_size_m <= 0.0:
		return QUADRATIC_BSPLINE_HALF_WIDTH
	var disp_cells: int = ceili(max_step_disp_m / cell_size_m)
	return QUADRATIC_BSPLINE_HALF_WIDTH + clampi(disp_cells, 0, 1024)


static func can_transition(from_state: String, to_state: String) -> bool:
	if from_state == STATE_IDLE and to_state == STATE_WARMING:
		return true
	if from_state == STATE_WARMING and to_state == STATE_ACTIVE:
		return true
	if from_state == STATE_WARMING and to_state == STATE_RECLAIMING:
		return true
	if from_state == STATE_ACTIVE and to_state == STATE_HANDING_OFF:
		return true
	if from_state == STATE_HANDING_OFF and to_state == STATE_RECLAIMING:
		return true
	if from_state == STATE_RECLAIMING and to_state == STATE_IDLE:
		return true
	return false


func configure_quality_tier(tier: String) -> Dictionary:
	var normalized: String = tier.strip_edges().to_lower()
	if not QUALITY_TIERS.has(normalized):
		normalized = "medium"
	var preset: Dictionary = QUALITY_TIERS[normalized] as Dictionary
	_quality_tier = normalized
	_max_active_tiles = int(preset.get("max_active_tiles", 16))
	_max_particles_per_tile = int(preset.get("max_particles_per_tile", 16384))
	_max_total_particles = int(preset.get("max_total_particles", 262144))
	return get_budget_config()


func set_custom_budget(
	max_active_tiles: int,
	max_particles_per_tile: int,
	max_total_particles: int,
	tier_label: String = "custom"
) -> void:
	_quality_tier = tier_label
	_max_active_tiles = maxi(max_active_tiles, 0)
	_max_particles_per_tile = maxi(max_particles_per_tile, 0)
	_max_total_particles = maxi(max_total_particles, 0)


func set_halo_cells(halo_cells: int) -> void:
	_halo_cells = maxi(halo_cells, QUADRATIC_BSPLINE_HALF_WIDTH)


func get_budget_config() -> Dictionary:
	return {
		"quality_tier": _quality_tier,
		"max_active_tiles": _max_active_tiles,
		"max_particles_per_tile": _max_particles_per_tile,
		"max_total_particles": _max_total_particles,
		"tile_cells": _tile_cells,
		"halo_cells": _halo_cells,
	}


func has_tile(key_str: String) -> bool:
	return _tiles.has(key_str)


func get_tile(key_str: String) -> Dictionary:
	if not _tiles.has(key_str):
		return {}
	return (_tiles[key_str] as Dictionary).duplicate(true)


func request_tile(
	domain: int,
	level: int,
	x: int,
	y: int,
	z: int,
	owner: int = 0,
	revision: int = 0
) -> Dictionary:
	var key_str: String = make_tile_key(domain, level, x, y, z)
	if _tiles.has(key_str):
		var existing: Dictionary = _tiles[key_str] as Dictionary
		return {
			"accepted": true,
			"already_present": true,
			"key": key_str,
			"state": str(existing.get("state", STATE_IDLE)),
		}

	var active_warming_count: int = _count_active_and_warming()
	var allocated_particles: int = _sum_allocated_particles()
	var remaining_particles: int = maxi(_max_total_particles - allocated_particles, 0)
	var tile_cap: int = mini(_max_particles_per_tile, remaining_particles)

	if active_warming_count >= _max_active_tiles or tile_cap <= 0:
		_rejected_full_count += 1
		if not _deferred_keys.has(key_str):
			_deferred_keys.append(key_str)
		return {
			"accepted": false,
			"already_present": false,
			"reason": "pool_full",
			"key": key_str,
			"state": STATE_IDLE,
		}

	var coords: Vector3i = Vector3i(x, y, z)
	var interior: Dictionary = compute_tile_bounds(coords, _tile_cells)
	var min_c: Vector3i = interior["min_cell"] as Vector3i
	var max_c: Vector3i = interior["max_cell_exclusive"] as Vector3i
	var halo_pad: Vector3i = Vector3i(_halo_cells, _halo_cells, _halo_cells)
	var halo: Dictionary = {
		"min_cell": min_c - halo_pad,
		"max_cell_exclusive": max_c + halo_pad,
	}

	var rev: int = revision if revision > 0 else (_revision + 1)
	_revision = maxi(_revision, rev)

	_tiles[key_str] = {
		"key": key_str,
		"domain": domain,
		"level": level,
		"coords": coords,
		"state": STATE_WARMING,
		"interior": interior,
		"halo": halo,
		"halo_cells": _halo_cells,
		"capacity": tile_cap,
		"owner": owner,
		"revision": rev,
	}

	return {
		"accepted": true,
		"already_present": false,
		"key": key_str,
		"state": STATE_WARMING,
	}


func transition_tile(key_str: String, next_state: String, revision: int = 0) -> bool:
	if not _tiles.has(key_str):
		return false
	var plan: Dictionary = _tiles[key_str] as Dictionary
	var current_state: String = str(plan.get("state", STATE_IDLE))
	if not can_transition(current_state, next_state):
		return false

	var rev: int = revision if revision > 0 else (_revision + 1)
	_revision = maxi(_revision, rev)

	if next_state == STATE_IDLE:
		_tiles.erase(key_str)
		_reclaimed_total += 1
		return true

	plan["state"] = next_state
	plan["revision"] = rev
	_tiles[key_str] = plan
	return true


func sync_desired_tiles(desired_requests: Array, revision: int = 0) -> Dictionary:
	var rev: int = revision if revision > 0 else (_revision + 1)
	_revision = maxi(_revision, rev)
	_deferred_keys.clear()

	# Deduplicate desired requests by canonical tile key.
	var desired_map: Dictionary = {}
	for item: Variant in desired_requests:
		if not (item is Dictionary):
			continue
		var req: Dictionary = item as Dictionary
		var domain: int = int(req.get("domain", 0))
		var level: int = int(req.get("level", 0))
		var x: int = int(req.get("x", 0))
		var y: int = int(req.get("y", 0))
		var z: int = int(req.get("z", 0))
		var owner: int = int(req.get("owner", 0))
		var key_str: String = make_tile_key(domain, level, x, y, z)
		if not desired_map.has(key_str):
			desired_map[key_str] = {
				"domain": domain,
				"level": level,
				"x": x,
				"y": y,
				"z": z,
				"owner": owner,
			}
		else:
			var existing_req: Dictionary = desired_map[key_str] as Dictionary
			var cur_owner: int = int(existing_req.get("owner", 0))
			if owner != 0 and (cur_owner == 0 or owner < cur_owner):
				existing_req["owner"] = owner
				desired_map[key_str] = existing_req

	# Advance existing resident tiles first without overwriting active domains.
	var existing_keys: Array = _tiles.keys()
	for k_var: Variant in existing_keys:
		var key_str: String = str(k_var)
		var plan: Dictionary = _tiles[key_str] as Dictionary
		var state: String = str(plan.get("state", STATE_IDLE))
		var still_desired: bool = desired_map.has(key_str)

		if state == STATE_WARMING:
			if still_desired:
				transition_tile(key_str, STATE_ACTIVE, rev)
			else:
				transition_tile(key_str, STATE_RECLAIMING, rev)
		elif state == STATE_ACTIVE:
			if not still_desired:
				transition_tile(key_str, STATE_HANDING_OFF, rev)
			else:
				plan["revision"] = rev
				_tiles[key_str] = plan
		elif state == STATE_HANDING_OFF:
			transition_tile(key_str, STATE_RECLAIMING, rev)
			if still_desired and not _deferred_keys.has(key_str):
				_deferred_keys.append(key_str)
		elif state == STATE_RECLAIMING:
			transition_tile(key_str, STATE_IDLE, rev)

	# Request new desired tiles up to budget cap.
	var desired_keys: Array = desired_map.keys()
	desired_keys.sort()
	for k_var: Variant in desired_keys:
		var key_str: String = str(k_var)
		if _tiles.has(key_str):
			continue
		var req: Dictionary = desired_map[key_str] as Dictionary
		request_tile(
			int(req["domain"]),
			int(req["level"]),
			int(req["x"]),
			int(req["y"]),
			int(req["z"]),
			int(req["owner"]),
			rev
		)

	return get_pool_stats()


func find_owner_tile_for_cell(cell: Vector3i, domain: int = 0, level: int = 0) -> Dictionary:
	var tc: Vector3i = cell_to_tile_coords(cell, _tile_cells)
	var key_str: String = make_tile_key(domain, level, tc.x, tc.y, tc.z)
	if not _tiles.has(key_str):
		return {}
	var plan: Dictionary = _tiles[key_str] as Dictionary
	var interior: Dictionary = plan.get("interior", {}) as Dictionary
	if bounds_contain_cell(interior, cell):
		return plan.duplicate(true)
	return {}


func get_active_tiles() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for k_var: Variant in _tiles.keys():
		var plan: Dictionary = _tiles[str(k_var)] as Dictionary
		if str(plan.get("state", "")) == STATE_ACTIVE:
			out.append(plan.duplicate(true))
	return out


func is_rust_bridge_available(class_name_str: String = "SeedFluidTileBridge") -> bool:
	return ClassDB.class_exists(class_name_str)


func try_instantiate_rust_bridge(class_name_str: String = "SeedFluidTileBridge") -> Object:
	if not ClassDB.class_exists(class_name_str):
		return null
	return ClassDB.instantiate(class_name_str)


func get_pool_stats() -> Dictionary:
	var active_count: int = 0
	var warming_count: int = 0
	var handing_off_count: int = 0
	var reclaiming_count: int = 0
	var allocated_particles: int = 0

	for k_var: Variant in _tiles.keys():
		var plan: Dictionary = _tiles[str(k_var)] as Dictionary
		var st: String = str(plan.get("state", STATE_IDLE))
		if st == STATE_ACTIVE:
			active_count += 1
			allocated_particles += int(plan.get("capacity", 0))
		elif st == STATE_WARMING:
			warming_count += 1
			allocated_particles += int(plan.get("capacity", 0))
		elif st == STATE_HANDING_OFF:
			handing_off_count += 1
		elif st == STATE_RECLAIMING:
			reclaiming_count += 1

	return {
		"quality_tier": _quality_tier,
		"max_active_tiles": _max_active_tiles,
		"max_particles_per_tile": _max_particles_per_tile,
		"max_total_particles": _max_total_particles,
		"resident_tiles": _tiles.size(),
		"active_tiles": active_count,
		"warming_tiles": warming_count,
		"handing_off_tiles": handing_off_count,
		"reclaiming_tiles": reclaiming_count,
		"allocated_particles": allocated_particles,
		"deferred_keys": _deferred_keys.duplicate(),
		"deferred_count": _deferred_keys.size(),
		"rejected_full_count": _rejected_full_count,
		"reclaimed_total": _reclaimed_total,
		"pool_full": (active_count + warming_count) >= _max_active_tiles and _max_active_tiles > 0,
		"revision": _revision,
		"bridge_available": is_rust_bridge_available(),
	}


func _count_active_and_warming() -> int:
	var count: int = 0
	for k_var: Variant in _tiles.keys():
		var plan: Dictionary = _tiles[str(k_var)] as Dictionary
		var st: String = str(plan.get("state", STATE_IDLE))
		if st == STATE_ACTIVE or st == STATE_WARMING:
			count += 1
	return count


func _sum_allocated_particles() -> int:
	var total: int = 0
	for k_var: Variant in _tiles.keys():
		var plan: Dictionary = _tiles[str(k_var)] as Dictionary
		var st: String = str(plan.get("state", STATE_IDLE))
		if st == STATE_ACTIVE or st == STATE_WARMING:
			total += int(plan.get("capacity", 0))
	return total
