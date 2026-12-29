class_name FluidInteraction
extends Node

## M2 Wave 209A Fluid Interaction Coordinator.
## Couples BucketController / container ports with real water streams, rain catch,
## adjacent trough split-pour trajectories, bottom breach leaks, ground spills,
## and integer-milligram conservation via SeedFluidLedgerNode (dynamic ClassDB)
## or an exact 64-bit integer-mg fallback ledger.

const GRAVITY_M_S2: float = 9.81
const INVERTED_NORMAL_Y_THRESHOLD: float = -0.1
const WEIR_DISCHARGE_COEFF: float = 0.62
const ORIFICE_DISCHARGE_COEFF: float = 0.61
const STREAM_STENCIL_GRID: int = 5
const WORLD_SOURCE_STORE_ID: String = "__world_stream_source__"
const WORLD_SINK_STORE_ID: String = "__ground_spill_sink__"
const WORLD_SOURCE_CAP_MG: int = 1000000000000

# Exact 64-bit integer-milligram fallback ledger (0-mg conservation error).
class ExactWaterBudgetFallback:
	extends RefCounted

	var stores: Dictionary = {}
	var initial_mg: int = 0
	var external_source_mg: int = 0
	var drained_sink_mg: int = 0

	func register_store(id: String, kind: String, cap_mg: int, init_mg: int) -> bool:
		if id.strip_edges().is_empty() or cap_mg <= 0 or init_mg < 0 or init_mg > cap_mg:
			return false
		if stores.has(id):
			return false
		stores[id] = {
			"id": id,
			"kind": kind,
			"cap_mg": cap_mg,
			"mass_mg": init_mg,
			"rev": 0,
		}
		initial_mg += init_mg
		return true

	func has_store(id: String) -> bool:
		return stores.has(id)

	func get_mass_mg(id: String) -> int:
		if not stores.has(id):
			return -1
		var st: Dictionary = stores[id] as Dictionary
		return int(st["mass_mg"])

	func get_cap_mg(id: String) -> int:
		if not stores.has(id):
			return 0
		var st: Dictionary = stores[id] as Dictionary
		return int(st["cap_mg"])

	func get_free_cap_mg(id: String) -> int:
		if not stores.has(id):
			return 0
		var st: Dictionary = stores[id] as Dictionary
		return maxi(int(st["cap_mg"]) - int(st["mass_mg"]), 0)

	func inject_external(store_id: String, kind: String, amount_mg: int) -> Dictionary:
		if amount_mg <= 0 or not stores.has(store_id):
			return {"accepted_mg": 0, "spill_to_sink_mg": 0}
		var st: Dictionary = stores[store_id] as Dictionary
		var free_cap: int = maxi(int(st["cap_mg"]) - int(st["mass_mg"]), 0)
		var accepted: int = mini(amount_mg, free_cap)
		var spill: int = amount_mg - accepted
		if int(st["mass_mg"]) == 0 and accepted > 0:
			st["kind"] = kind
		st["mass_mg"] = int(st["mass_mg"]) + accepted
		st["rev"] = int(st["rev"]) + 1
		external_source_mg += amount_mg
		drained_sink_mg += spill
		return {"accepted_mg": accepted, "spill_to_sink_mg": spill}

	func transfer_to_store(from_id: String, to_id: String, amount_mg: int) -> Dictionary:
		if amount_mg <= 0 or not stores.has(from_id) or not stores.has(to_id) or from_id == to_id:
			return {"accepted_mg": 0, "spill_to_sink_mg": 0}
		var src: Dictionary = stores[from_id] as Dictionary
		var dst: Dictionary = stores[to_id] as Dictionary
		var avail: int = int(src["mass_mg"])
		var out_mg: int = mini(amount_mg, avail)
		if out_mg <= 0:
			return {"accepted_mg": 0, "spill_to_sink_mg": 0}
		var free_cap: int = maxi(int(dst["cap_mg"]) - int(dst["mass_mg"]), 0)
		var accepted: int = mini(out_mg, free_cap)
		var spill: int = out_mg - accepted
		src["mass_mg"] = avail - out_mg
		src["rev"] = int(src["rev"]) + 1
		if int(dst["mass_mg"]) == 0 and accepted > 0:
			dst["kind"] = str(src["kind"])
		dst["mass_mg"] = int(dst["mass_mg"]) + accepted
		dst["rev"] = int(dst["rev"]) + 1
		drained_sink_mg += spill
		return {"accepted_mg": accepted, "spill_to_sink_mg": spill}

	func drain_to_sink(store_id: String, amount_mg: int) -> int:
		if amount_mg <= 0 or not stores.has(store_id):
			return 0
		var st: Dictionary = stores[store_id] as Dictionary
		var avail: int = int(st["mass_mg"])
		var drained: int = mini(amount_mg, avail)
		st["mass_mg"] = avail - drained
		st["rev"] = int(st["rev"]) + 1
		drained_sink_mg += drained
		return drained

	func get_conservation_error_mg() -> int:
		var total_liquid: int = 0
		for key: Variant in stores.keys():
			var st: Dictionary = stores[key] as Dictionary
			total_liquid += int(st["mass_mg"])
		var expected: int = initial_mg + external_source_mg
		var accounted: int = total_liquid + drained_sink_mg
		return accounted - expected


var _gdext_ledger: Object = null
var _using_gdext: bool = false
var _fallback: ExactWaterBudgetFallback = ExactWaterBudgetFallback.new()
var _sim_tick: int = 0

var _stream_env: Dictionary = {
	"stream_aabb_min": Vector3(1.0, 1.0, 1.0),
	"stream_aabb_max": Vector3(-1.0, -1.0, -1.0),
	"surface_y": -1.0e6,
	"flow_velocity": Vector3.ZERO,
	"rain_rate_m_s": 0.0,
	"rho_kg_m3": 1000.0,
	"liquid_kind": "water",
}

var _troughs: Array[Dictionary] = []
var _receipts: Dictionary = {}
var _uids: Dictionary = {}
var _matter_ids: Dictionary = {}
var _gdext_bucket_sources: Dictionary = {}
var _total_ground_spill_mg: int = 0


func _ready() -> void:
	_init_ledger_backend()


func ensure_initialized() -> void:
	if not _using_gdext and _fallback.stores.is_empty():
		_init_ledger_backend()


func _init_ledger_backend() -> void:
	if _gdext_ledger != null:
		return
	if ClassDB.class_exists(&"SeedFluidLedgerNode"):
		var inst: Object = ClassDB.instantiate(&"SeedFluidLedgerNode")
		if inst != null:
			_gdext_ledger = inst
			if inst is Node:
				add_child(inst as Node)
			if _gdext_ledger.has_method("register_water_store_mg"):
				_gdext_ledger.call("register_water_store_mg", WORLD_SOURCE_STORE_ID, "water", WORLD_SOURCE_CAP_MG, WORLD_SOURCE_CAP_MG)
				_gdext_ledger.call("register_water_store_mg", WORLD_SINK_STORE_ID, "water", WORLD_SOURCE_CAP_MG, 0)
				_using_gdext = true


func is_using_gdext_ledger() -> bool:
	return _using_gdext


func set_stream_environment(
	aabb_min: Vector3,
	aabb_max: Vector3,
	surface_y: float,
	flow_velocity: Vector3,
	rain_rate_m_s: float = 0.0,
	liquid_kind: String = "water"
) -> void:
	_stream_env = {
		"stream_aabb_min": aabb_min,
		"stream_aabb_max": aabb_max,
		"surface_y": surface_y,
		"flow_velocity": flow_velocity,
		"rain_rate_m_s": maxf(rain_rate_m_s, 0.0),
		"rho_kg_m3": _density_for_kind(liquid_kind),
		"liquid_kind": liquid_kind,
	}


func set_dry_environment(rain_rate_m_s: float = 0.0, liquid_kind: String = "water") -> void:
	set_stream_environment(
		Vector3(1.0, 1.0, 1.0),
		Vector3(-1.0, -1.0, -1.0),
		-1.0e6,
		Vector3.ZERO,
		rain_rate_m_s,
		liquid_kind
	)


func register_container_store(store_id: String, capacity_liters: float, initial_liters: float = 0.0, liquid_kind: String = "water") -> bool:
	ensure_initialized()
	var rho: float = _density_for_kind(liquid_kind)
	var cap_mg: int = maxi(int(round(capacity_liters * rho * 1000.0)), 1)
	var init_mg: int = clampi(int(round(initial_liters * rho * 1000.0)), 0, cap_mg)
	var ok_fb: bool = _fallback.register_store(store_id, liquid_kind, cap_mg, init_mg)
	if ok_fb:
		_matter_ids[store_id] = liquid_kind
	if _using_gdext and _gdext_ledger != null:
		_gdext_ledger.call("register_water_store_mg", store_id, _ledger_bucket_for_matter(liquid_kind), cap_mg, init_mg)
	if init_mg > 0:
		_uids[store_id] = _derive_uid(store_id, liquid_kind, 0)
	else:
		_uids[store_id] = 0
	return ok_fb


## Register an integer-milligram matter store for any neutral matter_id from
## `matter_materials.v1.json` while preserving exact 0-mg conservation across
## both SeedFluidLedgerNode GDExtension and the 64-bit fallback ledger.
func register_matter_store(id: String, matter_id: String, cap_mg: int, init_mg: int = 0) -> bool:
	ensure_initialized()
	var clean_id: String = id.strip_edges()
	var clean_matter: String = matter_id.strip_edges()
	if clean_id.is_empty() or cap_mg <= 0 or init_mg < 0 or init_mg > cap_mg:
		return false
	if clean_matter.is_empty():
		clean_matter = "clear_water"
	var ok_fb: bool = _fallback.register_store(clean_id, clean_matter, cap_mg, init_mg)
	if not ok_fb:
		return false
	_matter_ids[clean_id] = clean_matter
	if _using_gdext and _gdext_ledger != null:
		var ledger_bucket: String = _ledger_bucket_for_matter(clean_matter)
		_gdext_ledger.call("register_water_store_mg", clean_id, ledger_bucket, cap_mg, init_mg)
	if init_mg > 0:
		_uids[clean_id] = _derive_uid(clean_id, clean_matter, _sim_tick)
	else:
		_uids[clean_id] = 0
	return true


func has_store(store_id: String) -> bool:
	return _fallback.has_store(store_id)


func get_store_cap_mg(store_id: String) -> int:
	return _fallback.get_cap_mg(store_id)


func get_store_matter_id(store_id: String) -> String:
	return str(_matter_ids.get(store_id, "clear_water"))


func get_fill_ratio(id: String) -> float:
	var cap_mg: int = _fallback.get_cap_mg(id)
	if cap_mg <= 0:
		return 0.0
	var mass_mg: int = maxi(get_store_mass_mg(id), 0)
	return clampf(float(mass_mg) / float(cap_mg), 0.0, 1.0)


func pour_between_stores(from_id: String, to_id: String, amount_mg: int, port_id: String = "rim") -> Dictionary:
	ensure_initialized()
	if amount_mg <= 0 or from_id == to_id or not _fallback.has_store(from_id) or not _fallback.has_store(to_id):
		return {
			"ok": false,
			"from_id": from_id,
			"to_id": to_id,
			"accepted_mg": 0,
			"spill_to_sink_mg": 0,
			"conservation_error_mg": get_conservation_error_mg(),
		}
	_sim_tick += 1
	var avail_mg: int = maxi(get_store_mass_mg(from_id), 0)
	var req_mg: int = mini(amount_mg, avail_mg)
	if req_mg <= 0:
		return {
			"ok": true,
			"from_id": from_id,
			"to_id": to_id,
			"accepted_mg": 0,
			"spill_to_sink_mg": 0,
			"from_mass_mg": get_store_mass_mg(from_id),
			"to_mass_mg": get_store_mass_mg(to_id),
			"from_fill_ratio": get_fill_ratio(from_id),
			"to_fill_ratio": get_fill_ratio(to_id),
			"conservation_error_mg": get_conservation_error_mg(),
		}
	var dst_was_empty: bool = maxi(get_store_mass_mg(to_id), 0) == 0
	var src_matter: String = get_store_matter_id(from_id)
	var xfer: Dictionary = _ledger_transfer(from_id, to_id, req_mg, port_id)
	var accepted: int = int(xfer.get("accepted_mg", 0))
	var spill: int = int(xfer.get("spill_to_sink_mg", 0))
	_total_ground_spill_mg += spill
	if dst_was_empty and accepted > 0:
		_matter_ids[to_id] = src_matter
		_uids[to_id] = _derive_uid(to_id, src_matter, _sim_tick)
	if maxi(get_store_mass_mg(from_id), 0) == 0:
		_uids[from_id] = 0
	return {
		"ok": true,
		"from_id": from_id,
		"to_id": to_id,
		"matter_id": get_store_matter_id(to_id),
		"accepted_mg": accepted,
		"spill_to_sink_mg": spill,
		"from_mass_mg": maxi(get_store_mass_mg(from_id), 0),
		"to_mass_mg": maxi(get_store_mass_mg(to_id), 0),
		"from_fill_ratio": get_fill_ratio(from_id),
		"to_fill_ratio": get_fill_ratio(to_id),
		"conservation_error_mg": get_conservation_error_mg(),
	}


func inject_matter_mg(store_id: String, matter_id: String, amount_mg: int) -> Dictionary:
	ensure_initialized()
	if amount_mg <= 0 or not _fallback.has_store(store_id):
		return {"ok": false, "accepted_mg": 0, "spill_to_sink_mg": 0, "conservation_error_mg": get_conservation_error_mg()}
	_sim_tick += 1
	var clean_matter: String = matter_id.strip_edges()
	if clean_matter.is_empty():
		clean_matter = get_store_matter_id(store_id)
	var was_empty: bool = maxi(get_store_mass_mg(store_id), 0) == 0
	var inj: Dictionary = _ledger_inject_external(store_id, clean_matter, amount_mg)
	var acc: int = int(inj.get("accepted_mg", 0))
	var spl: int = int(inj.get("spill_to_sink_mg", 0))
	_total_ground_spill_mg += spl
	if was_empty and acc > 0:
		_matter_ids[store_id] = clean_matter
		_uids[store_id] = _derive_uid(store_id, clean_matter, _sim_tick)
	return {
		"ok": true,
		"store_id": store_id,
		"matter_id": get_store_matter_id(store_id),
		"accepted_mg": acc,
		"spill_to_sink_mg": spl,
		"mass_mg": maxi(get_store_mass_mg(store_id), 0),
		"fill_ratio": get_fill_ratio(store_id),
		"conservation_error_mg": get_conservation_error_mg(),
	}


func drain_matter_mg(store_id: String, amount_mg: int) -> int:
	ensure_initialized()
	if amount_mg <= 0 or not _fallback.has_store(store_id):
		return 0
	_sim_tick += 1
	var drained: int = _ledger_drain_to_sink(store_id, amount_mg)
	_total_ground_spill_mg += drained
	if maxi(get_store_mass_mg(store_id), 0) == 0:
		_uids[store_id] = 0
	return drained


func register_trough(
	trough_id: String,
	aabb_min: Vector3,
	aabb_max: Vector3,
	capacity_liters: float = 180.0,
	initial_liters: float = 0.0,
	liquid_kind: String = "water"
) -> bool:
	ensure_initialized()
	var registered: bool = register_container_store(trough_id, capacity_liters, initial_liters, liquid_kind)
	_troughs.append({
		"id": trough_id,
		"store_id": trough_id,
		"aabb_min": aabb_min,
		"aabb_max": aabb_max,
		"top_y": aabb_max.y,
	})
	return registered


func clear_troughs() -> void:
	_troughs.clear()


func get_store_mass_mg(store_id: String) -> int:
	if _using_gdext and _gdext_ledger != null:
		return int(_gdext_ledger.call("get_water_store_mass_mg", store_id))
	return _fallback.get_mass_mg(store_id)


func get_store_volume_liters(store_id: String, liquid_kind: String = "water") -> float:
	var mg: int = get_store_mass_mg(store_id)
	if mg < 0:
		return 0.0
	return float(mg) / (_density_for_kind(liquid_kind) * 1000.0)


func get_total_ground_spill_mg() -> int:
	return _total_ground_spill_mg


func get_conservation_error_mg() -> int:
	if _using_gdext and _gdext_ledger != null:
		return int(_gdext_ledger.call("get_conservation_error_mg"))
	return _fallback.get_conservation_error_mg()


func get_ledger_receipt(store_id: String = "bucket") -> Dictionary:
	if _receipts.has(store_id):
		var rec: Dictionary = _receipts[store_id] as Dictionary
		return rec.duplicate(true)
	return {}


## Format HUD text strictly from the bucket's authoritative ledger receipt (zero separate counters).
func format_hud_text(bucket: BucketController) -> String:
	if bucket == null:
		return ""
	var rec: Dictionary = bucket.get_ledger_receipt()
	var vol_l: float = float(rec.get("volume_l", 0.0))
	var mass_kg: float = float(rec.get("total_mass_kg", bucket.dry_mass_kg))
	var torque_nm: float = float(rec.get("arm_load_torque_nm", 0.0))
	var state_str: String = str(rec.get("state", "empty"))
	var err_mg: int = int(rec.get("conservation_error_mg", 0))
	return "State: %s | Volume: %.3f L | Mass: %.2f kg | ArmLoad: %.2f N*m | Err: %d mg" % [
		state_str, vol_l, mass_kg, torque_nm, err_mg
	]


func step_bucket(bucket: BucketController, dt_s: float) -> Dictionary:
	ensure_initialized()
	if bucket == null:
		return {}
	if not _fallback.has_store(bucket.store_id):
		register_container_store(bucket.store_id, bucket.capacity_liters, 0.0, "water")

	_sim_tick += 1
	var dt: float = clampf(dt_s, 0.0, 10.0)
	var store_id: String = bucket.store_id
	var liquid_kind: String = str(_stream_env.get("liquid_kind", "water"))
	var rho_env: float = float(_stream_env.get("rho_kg_m3", 1000.0))
	var rho_carried: float = _density_for_kind(liquid_kind)

	var current_mg: int = maxi(get_store_mass_mg(store_id), 0)
	var cap_mg: int = maxi(_fallback.get_cap_mg(store_id), 1)
	var had_liquid_before: bool = current_mg > 0

	var crossings: Array[Dictionary] = sample_bucket_openings(bucket, current_mg, cap_mg, dt)

	var inflow_mg: int = 0
	var outflow_to_receivers_mg: int = 0
	var ground_spill_mg: int = 0
	var receiver_deltas_mg: Dictionary = {}
	var any_contact: bool = false
	var any_outflow: bool = false

	for crossing: Dictionary in crossings:
		var dir: String = str(crossing.get("direction", "no_contact"))
		var delta_mg: int = int(crossing.get("mass_delta_mg", 0))
		var sub_frac: float = float(crossing.get("submerged_fraction", 0.0))
		if sub_frac > 0.0 and dir != "blocked_lid":
			any_contact = true

		if dir == "inflow" and delta_mg > 0:
			any_contact = true
			var inj: Dictionary = _ledger_inject_external(store_id, liquid_kind, delta_mg)
			var acc: int = int(inj["accepted_mg"])
			var spl: int = int(inj["spill_to_sink_mg"])
			inflow_mg += acc
			ground_spill_mg += spl
			_total_ground_spill_mg += spl
			if acc > 0 and int(_uids.get(store_id, 0)) == 0:
				_uids[store_id] = _derive_uid(store_id, liquid_kind, _sim_tick)

		elif dir == "outflow" and delta_mg < 0:
			any_outflow = true
			var avail: int = maxi(get_store_mass_mg(store_id), 0)
			var out_mg: int = mini(-delta_mg, avail)
			if out_mg <= 0:
				continue
			var dest: String = str(crossing.get("destination", "ground_spill"))
			if dest.begins_with("trough:"):
				var target_id: String = dest.substr("trough:".length())
				if _fallback.has_store(target_id):
					var xfer: Dictionary = _ledger_transfer(store_id, target_id, out_mg, str(crossing.get("port_id", "rim")))
					var acc_r: int = int(xfer["accepted_mg"])
					var spl_r: int = int(xfer["spill_to_sink_mg"])
					outflow_to_receivers_mg += acc_r
					ground_spill_mg += spl_r
					_total_ground_spill_mg += spl_r
					if acc_r > 0:
						receiver_deltas_mg[target_id] = int(receiver_deltas_mg.get(target_id, 0)) + acc_r
				else:
					var d_mg: int = _ledger_drain_to_sink(store_id, out_mg)
					ground_spill_mg += d_mg
					_total_ground_spill_mg += d_mg
			else:
				var d_mg: int = _ledger_drain_to_sink(store_id, out_mg)
				ground_spill_mg += d_mg
				_total_ground_spill_mg += d_mg

	var final_mg: int = maxi(get_store_mass_mg(store_id), 0)
	if final_mg == 0:
		_uids[store_id] = 0

	var state_str: String = "empty"
	if any_outflow and final_mg > 0:
		state_str = "pouring"
	elif any_outflow and final_mg == 0:
		state_str = "drained"
	elif any_contact and inflow_mg > 0:
		state_str = "contact"
	elif final_mg > 0:
		state_str = "carrying"
	elif had_liquid_before or bucket.get_container_state_name() == "drained":
		state_str = "drained"
	else:
		state_str = "empty"

	var liquid_mass_kg: float = float(final_mg) * 1.0e-6
	var total_mass_kg: float = maxf(bucket.dry_mass_kg, 0.05) + liquid_mass_kg
	var arm_force_n: float = total_mass_kg * GRAVITY_M_S2
	var arm_torque_nm: float = arm_force_n * maxf(bucket.arm_lever_m, 0.0)
	var vol_l: float = float(final_mg) / (rho_carried * 1000.0)
	var err_mg: int = get_conservation_error_mg()

	var receipt: Dictionary = {
		"container_id": store_id,
		"store_id": store_id,
		"state": state_str,
		"liquid_kind": liquid_kind,
		"liquid_uid": int(_uids.get(store_id, 0)),
		"liquid_mass_mg": final_mg,
		"capacity_mg": cap_mg,
		"volume_l": vol_l,
		"dry_mass_kg": bucket.dry_mass_kg,
		"liquid_mass_kg": liquid_mass_kg,
		"total_mass_kg": total_mass_kg,
		"arm_load_force_n": arm_force_n,
		"arm_load_torque_nm": arm_torque_nm,
		"inflow_mg": inflow_mg,
		"outflow_to_receivers_mg": outflow_to_receivers_mg,
		"ground_spill_mg": ground_spill_mg,
		"receiver_deltas_mg": receiver_deltas_mg,
		"crossings": crossings,
		"conservation_error_mg": err_mg,
		"lid_closed": bucket.lid_closed,
		"breach_area_m2": bucket.breach_area_m2,
		"rho_env_kg_m3": rho_env,
	}

	_receipts[store_id] = receipt.duplicate(true)
	bucket.apply_ledger_receipt(receipt)
	return receipt


func sample_bucket_openings(bucket: BucketController, current_mg: int, cap_mg: int, dt_s: float) -> Array[Dictionary]:
	var crossings: Array[Dictionary] = []
	var rem_mg: int = maxi(current_mg, 0)
	var free_cap_mg: int = maxi(cap_mg - rem_mg, 0)
	var rho_env: float = float(_stream_env.get("rho_kg_m3", 1000.0))
	var liquid_kind: String = str(_stream_env.get("liquid_kind", "water"))
	var rho_carried: float = _density_for_kind(liquid_kind)

	var r: float = maxf(bucket.inner_radius, 0.01)
	var h: float = maxf(bucket.bucket_height, 0.01)
	var rim_center: Vector3 = bucket.get_rim_center_world()
	var world_normal: Vector3 = bucket.get_rim_normal_world()
	var lowest_lip: Vector3 = bucket.get_lowest_spill_point_world()

	# 1. OpenRim port evaluation
	if bucket.lid_closed:
		crossings.append({
			"port_id": "rim",
			"world_lip_point": rim_center,
			"world_normal": world_normal,
			"lowest_spill_point": lowest_lip,
			"submerged_fraction": 0.0,
			"mass_delta_mg": 0,
			"direction": "blocked_lid",
			"destination": "none",
		})
	else:
		var sub_frac: float = _rim_stream_submerged_fraction(rim_center, lowest_lip, r)
		var cos_theta: float = clampf(world_normal.y, -1.0, 1.0)
		var theta: float = acos(cos_theta)
		var state_dict: Dictionary = bucket.get_bucket_state()
		var ang_vel: Vector3 = state_dict.get("angular_velocity", Vector3.ZERO) as Vector3
		var slosh_omega: float = minf(ang_vel.length() * r / sqrt(GRAVITY_M_S2 * h), 0.45)
		var theta_eff: float = minf(theta + slosh_omega, PI)

		var max_hold_frac: float = _max_hold_fraction_for_tilt(r, h, theta_eff)
		var max_hold_mg: int = clampi(int(round(max_hold_frac * float(cap_mg))), 0, cap_mg)
		var excess_mg: int = maxi(rem_mg - max_hold_mg, 0)

		if excess_mg > 0 and dt_s > 0.0:
			var fill_frac: float = clampf(float(rem_mg) / float(maxi(cap_mg, 1)), 0.0, 1.0)
			var head_m: float = maxf(fill_frac * h, 0.05) if world_normal.y < INVERTED_NORMAL_Y_THRESHOLD else maxf(maxf(fill_frac - max_hold_frac, 0.01) * h, 0.015)
			var q_m3_s: float = 0.0
			if world_normal.y < INVERTED_NORMAL_Y_THRESHOLD:
				q_m3_s = ORIFICE_DISCHARGE_COEFF * (PI * r * r) * sqrt(2.0 * GRAVITY_M_S2 * head_m)
			else:
				var weir_w: float = minf(1.6 * r * maxf(sin(theta_eff), 0.25), 2.0 * r)
				q_m3_s = WEIR_DISCHARGE_COEFF * weir_w * head_m * sqrt(2.0 * GRAVITY_M_S2 * head_m)
			var desired_out_mg: int = maxi(int(round(q_m3_s * rho_carried * dt_s * 1000000.0)), 1)
			var actual_out_mg: int = mini(mini(desired_out_mg, excess_mg), rem_mg)
			if actual_out_mg > 0:
				rem_mg -= actual_out_mg
				var lip_vel: Vector3 = bucket.get_point_velocity(lowest_lip)
				var radial: Vector3 = lowest_lip - rim_center
				var radial_xz: Vector3 = Vector3(radial.x, 0.0, radial.z)
				if radial_xz.length_squared() > 1.0e-12:
					radial_xz = radial_xz.normalized()
				var exit_speed: float = 0.0 if world_normal.y < INVERTED_NORMAL_Y_THRESHOLD else minf(0.35 * sqrt(2.0 * GRAVITY_M_S2 * head_m), 1.2)
				var v0: Vector3 = lip_vel + radial_xz * exit_speed
				var stream_r: float = clampf(0.28 * r, 0.06, 0.20)
				var splits: Array[Dictionary] = _route_outflow_ballistic(lowest_lip, v0, stream_r, actual_out_mg)
				for sp: Dictionary in splits:
					crossings.append({
						"port_id": "rim",
						"world_lip_point": rim_center,
						"world_normal": world_normal,
						"lowest_spill_point": lowest_lip,
						"submerged_fraction": sub_frac,
						"mass_delta_mg": -int(sp["mass_mg"]),
						"direction": "outflow",
						"destination": str(sp["destination"]),
					})
		elif world_normal.y < INVERTED_NORMAL_Y_THRESHOLD:
			crossings.append({
				"port_id": "rim",
				"world_lip_point": rim_center,
				"world_normal": world_normal,
				"lowest_spill_point": lowest_lip,
				"submerged_fraction": 0.0,
				"mass_delta_mg": 0,
				"direction": "no_contact",
				"destination": "none",
			})
		else:
			var total_inflow_mg: int = 0
			if sub_frac > 0.0 and dt_s > 0.0:
				var area: float = PI * r * r * sub_frac
				var flow_v: Vector3 = _stream_env.get("flow_velocity", Vector3.ZERO) as Vector3
				var flux_into_rim: float = maxf(-flow_v.dot(world_normal), 0.0)
				var surf_y: float = float(_stream_env.get("surface_y", -1.0e6))
				var hydro_speed: float = 0.0
				if lowest_lip.y < surf_y and world_normal.y > 0.0:
					hydro_speed = WEIR_DISCHARGE_COEFF * sqrt(2.0 * GRAVITY_M_S2 * maxf(surf_y - lowest_lip.y, 0.0)) * world_normal.y
				var cap_speed: float = maxf(flux_into_rim, hydro_speed)
				if cap_speed > 1.0e-9:
					total_inflow_mg += int(round(area * cap_speed * dt_s * rho_env * 1000000.0))

			var rain_rate: float = float(_stream_env.get("rain_rate_m_s", 0.0))
			if rain_rate > 0.0 and world_normal.y > 0.0 and dt_s > 0.0:
				var proj_area: float = PI * r * r * world_normal.y
				total_inflow_mg += int(round(rain_rate * proj_area * dt_s * rho_env * 1000000.0))

			var accepted_inflow: int = mini(total_inflow_mg, free_cap_mg)
			if accepted_inflow > 0:
				free_cap_mg -= accepted_inflow
				crossings.append({
					"port_id": "rim",
					"world_lip_point": rim_center,
					"world_normal": world_normal,
					"lowest_spill_point": lowest_lip,
					"submerged_fraction": sub_frac,
					"mass_delta_mg": accepted_inflow,
					"direction": "inflow",
					"destination": "container:" + bucket.store_id,
				})
			else:
				crossings.append({
					"port_id": "rim",
					"world_lip_point": rim_center,
					"world_normal": world_normal,
					"lowest_spill_point": lowest_lip,
					"submerged_fraction": sub_frac,
					"mass_delta_mg": 0,
					"direction": "no_contact",
					"destination": "none",
				})

	# 2. Optional BreachHole at bottom (leaks physically downward even when upright or lid-closed)
	if bucket.breach_area_m2 > 1.0e-9 and rem_mg > 0 and dt_s > 0.0:
		var breach_pos: Vector3 = bucket.get_breach_point_world()
		var fill_frac_b: float = clampf(float(rem_mg) / float(maxi(cap_mg, 1)), 0.0, 1.0)
		var liq_h: float = maxf(fill_frac_b * h, 0.01)
		var head_b: float = maxf(liq_h * maxf(world_normal.y, 0.2), liq_h * 0.5)
		var q_leak: float = ORIFICE_DISCHARGE_COEFF * bucket.breach_area_m2 * sqrt(2.0 * GRAVITY_M_S2 * head_b)
		var leak_mg: int = mini(maxi(int(round(q_leak * rho_carried * dt_s * 1000000.0)), 1), rem_mg)
		if leak_mg > 0:
			rem_mg -= leak_mg
			var hole_r: float = maxf(sqrt(bucket.breach_area_m2 / PI), 0.01)
			var v0_b: Vector3 = bucket.get_point_velocity(breach_pos)
			var leak_splits: Array[Dictionary] = _route_outflow_ballistic(breach_pos, v0_b, hole_r, leak_mg)
			for sp: Dictionary in leak_splits:
				crossings.append({
					"port_id": "bottom_breach",
					"world_lip_point": breach_pos,
					"world_normal": -world_normal,
					"lowest_spill_point": breach_pos,
					"submerged_fraction": 0.0,
					"mass_delta_mg": -int(sp["mass_mg"]),
					"direction": "outflow",
					"destination": str(sp["destination"]),
				})

	return crossings


func _max_hold_fraction_for_tilt(r: float, h: float, theta_eff: float) -> float:
	var half_pi: float = 0.5 * PI
	if theta_eff >= half_pi - 1.0e-6:
		return 0.0
	var theta_crit: float = atan(h / (2.0 * r))
	if theta_eff <= theta_crit:
		return clampf(1.0 - (r * tan(theta_eff)) / h, 0.0, 1.0)
	var span: float = maxf(half_pi - theta_crit, 1.0e-6)
	var u: float = clampf((theta_eff - theta_crit) / span, 0.0, 1.0)
	return clampf(0.5 * (1.0 - u) * (1.0 - u), 0.0, 0.5)


func _rim_stream_submerged_fraction(rim_center: Vector3, lowest_lip: Vector3, r: float) -> float:
	var min_b: Vector3 = _stream_env.get("stream_aabb_min", Vector3.ONE) as Vector3
	var max_b: Vector3 = _stream_env.get("stream_aabb_max", -Vector3.ONE) as Vector3
	if min_b.x >= max_b.x or min_b.y >= max_b.y or min_b.z >= max_b.z:
		return 0.0

	var rim_y_min: float = minf(lowest_lip.y, rim_center.y - r * 0.25)
	var rim_y_max: float = rim_center.y + r * 0.25
	if rim_y_max < min_b.y or rim_y_min > max_b.y:
		return 0.0

	var inside_count: int = 0
	var total_disk: int = 0
	var step: float = (2.0 * r) / float(STREAM_STENCIL_GRID)
	for ix: int in range(STREAM_STENCIL_GRID):
		var dx: float = -r + (float(ix) + 0.5) * step
		for iz: int in range(STREAM_STENCIL_GRID):
			var dz: float = -r + (float(iz) + 0.5) * step
			if dx * dx + dz * dz <= r * r + 1.0e-9:
				total_disk += 1
				var wx: float = rim_center.x + dx
				var wz: float = rim_center.z + dz
				if wx >= min_b.x and wx <= max_b.x and wz >= min_b.z and wz <= max_b.z:
					inside_count += 1

	if total_disk == 0 or inside_count == 0:
		return 0.0
	var xz_frac: float = float(inside_count) / float(total_disk)
	var flow_v: Vector3 = _stream_env.get("flow_velocity", Vector3.ZERO) as Vector3
	var surf_y: float = float(_stream_env.get("surface_y", -1.0e6))
	if flow_v.y < -0.05 or flow_v.length() > 0.1:
		return clampf(xz_frac, 0.0, 1.0)
	if lowest_lip.y < surf_y:
		return clampf(xz_frac * clampf((surf_y - lowest_lip.y) / (2.0 * r), 0.0, 1.0), 0.0, 1.0)
	return 0.0


func _route_outflow_ballistic(origin: Vector3, v0: Vector3, stream_r: float, total_outflow_mg: int) -> Array[Dictionary]:
	if total_outflow_mg <= 0:
		return []
	if _troughs.is_empty():
		return [{"destination": "ground_spill", "mass_mg": total_outflow_mg}]

	var sr: float = maxf(stream_r, 0.01)
	var dest_hits: Dictionary = {}
	var ground_hits: int = 0
	var total_samples: int = 0
	var step: float = (2.0 * sr) / float(STREAM_STENCIL_GRID)

	for ix: int in range(STREAM_STENCIL_GRID):
		var ox: float = -sr + (float(ix) + 0.5) * step
		for iz: int in range(STREAM_STENCIL_GRID):
			var oz: float = -sr + (float(iz) + 0.5) * step
			if ox * ox + oz * oz > sr * sr + 1.0e-9:
				continue
			total_samples += 1

			var best_idx: int = -1
			var best_y: float = -1.0e12
			for idx: int in range(_troughs.size()):
				var tr: Dictionary = _troughs[idx]
				var top_y: float = float(tr["top_y"])
				if origin.y < top_y - 0.05:
					continue
				var dy: float = maxf(origin.y - top_y, 0.0)
				var disc: float = v0.y * v0.y + 2.0 * GRAVITY_M_S2 * dy
				var t_hit: float = maxf((v0.y + sqrt(maxf(disc, 0.0))) / GRAVITY_M_S2, 0.0)
				var lx: float = origin.x + ox + v0.x * t_hit
				var lz: float = origin.z + oz + v0.z * t_hit
				var tmin: Vector3 = tr["aabb_min"] as Vector3
				var tmax: Vector3 = tr["aabb_max"] as Vector3
				if lx >= tmin.x and lx <= tmax.x and lz >= tmin.z and lz <= tmax.z and top_y > best_y:
					best_y = top_y
					best_idx = idx

			if best_idx >= 0:
				dest_hits[best_idx] = int(dest_hits.get(best_idx, 0)) + 1
			else:
				ground_hits += 1

	if total_samples == 0 or dest_hits.is_empty():
		return [{"destination": "ground_spill", "mass_mg": total_outflow_mg}]

	var allocs: Array[Dictionary] = []
	var assigned_mg: int = 0
	var keys: Array = dest_hits.keys()
	keys.sort()
	for k: Variant in keys:
		var idx: int = int(k)
		var hits: int = int(dest_hits[idx])
		var share: int = int(floor(float(total_outflow_mg) * float(hits) / float(total_samples)))
		if share > 0:
			var tr: Dictionary = _troughs[idx]
			allocs.append({
				"destination": "trough:" + str(tr["id"]),
				"mass_mg": share,
			})
			assigned_mg += share

	if ground_hits > 0:
		var g_share: int = int(floor(float(total_outflow_mg) * float(ground_hits) / float(total_samples)))
		if g_share > 0:
			allocs.append({
				"destination": "ground_spill",
				"mass_mg": g_share,
			})
			assigned_mg += g_share

	var remainder: int = total_outflow_mg - assigned_mg
	if remainder > 0:
		if not allocs.is_empty():
			allocs[0]["mass_mg"] = int(allocs[0]["mass_mg"]) + remainder
		else:
			allocs.append({"destination": "ground_spill", "mass_mg": remainder})

	return allocs


func _ensure_gdext_source_store(bucket: String) -> String:
	if bucket == "water":
		return WORLD_SOURCE_STORE_ID
	if _gdext_bucket_sources.has(bucket):
		return str(_gdext_bucket_sources[bucket])
	var src_id: String = "__world_stream_source_%s__" % bucket
	if _using_gdext and _gdext_ledger != null:
		_gdext_ledger.call("register_water_store_mg", src_id, bucket, WORLD_SOURCE_CAP_MG, WORLD_SOURCE_CAP_MG)
	_gdext_bucket_sources[bucket] = src_id
	return src_id


func _ledger_bucket_for_matter(matter_id: String) -> String:
	var lc: String = matter_id.strip_edges().to_lower()
	if lc in ["oil", "lamp_oil", "cooking_oil", "melted_tallow_wax"]:
		return "oil"
	if lc in ["brine", "dye", "indigo_dye", "squid_ink"]:
		return "brine"
	if lc in ["molten", "magma", "lava", "molten_iron", "molten_gold", "hearth_ember_bed"]:
		return "molten"
	return "water"


func _ledger_inject_external(store_id: String, kind: String, amount_mg: int) -> Dictionary:
	var fb_res: Dictionary = _fallback.inject_external(store_id, kind, amount_mg)
	if _using_gdext and _gdext_ledger != null and amount_mg > 0:
		var bucket: String = _ledger_bucket_for_matter(kind)
		var src_store: String = _ensure_gdext_source_store(bucket)
		var tid: int = int(_gdext_ledger.call("reserve_transfer_mg", "inflow:" + store_id, src_store, store_id, amount_mg, _sim_tick))
		if tid > 0:
			_gdext_ledger.call("settle_transfer_mg", tid, int(fb_res["accepted_mg"]), int(fb_res["spill_to_sink_mg"]), "")
	return fb_res


func _ledger_transfer(from_id: String, to_id: String, amount_mg: int, port_id: String) -> Dictionary:
	var fb_res: Dictionary = _fallback.transfer_to_store(from_id, to_id, amount_mg)
	if _using_gdext and _gdext_ledger != null and amount_mg > 0:
		var edge: String = "pour:%s:%s:%s" % [from_id, port_id, to_id]
		var tid: int = int(_gdext_ledger.call("reserve_transfer_mg", edge, from_id, to_id, amount_mg, _sim_tick))
		if tid > 0:
			_gdext_ledger.call("settle_transfer_mg", tid, int(fb_res["accepted_mg"]), int(fb_res["spill_to_sink_mg"]), "")
	return fb_res


func _ledger_drain_to_sink(store_id: String, amount_mg: int) -> int:
	var drained: int = _fallback.drain_to_sink(store_id, amount_mg)
	if _using_gdext and _gdext_ledger != null and drained > 0:
		var tid: int = int(_gdext_ledger.call("reserve_transfer_mg", "spill:" + store_id, store_id, WORLD_SINK_STORE_ID, drained, _sim_tick))
		if tid > 0:
			_gdext_ledger.call("settle_transfer_mg", tid, 0, drained, "")
	return drained


func _density_for_kind(kind: String) -> float:
	match kind.to_lower():
		"oil", "cooking_oil":
			return 915.0 if kind.to_lower() == "cooking_oil" else 850.0
		"lamp_oil":
			return 820.0
		"hot_cocoa":
			return 1045.0
		"thick_stew":
			return 1085.0
		"honey":
			return 1420.0
		"brine", "dye", "indigo_dye":
			return 1120.0
		"molten", "magma", "lava":
			return 2600.0
		"molten_iron":
			return 6980.0
		"molten_gold":
			return 17310.0
		"wheat_grain":
			return 770.0
		"rich_loam_soil":
			return 1280.0
		_:
			return 1000.0


func _derive_uid(store_id: String, kind: String, tick: int) -> int:
	var h: int = 1469598103
	var combined: String = "%s:%s:%d" % [store_id, kind, tick + 1]
	for i: int in range(combined.length()):
		h = int((h ^ combined.unicode_at(i)) * 16777619) & 0x7fffffff
	return maxi(h, 1)
