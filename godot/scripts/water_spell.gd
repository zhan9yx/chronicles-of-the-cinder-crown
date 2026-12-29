class_name WaterSpellController
extends Node

## Hydro Magic & Fluid Injection Controller (Seat 209B, M2 Wave 209).
## Enforces 205A integer-milligram mass conservation, idempotent cast guards,
## swept wall occlusion before impulse application, oblique r x J spin,
## open-fire extinguishing with explicit water mass deduction, cancel/interrupt
## refunds, and framerate-invariant injection scheduling for FluidMPMController /
## fluid_inject.glsl.

const WATER_DENSITY_KG_M3: float = 1000.0
const DEFAULT_FIRE_WATER_MG: int = 500000

const FLAG_OK: int = 0
const FLAG_CAPACITY_EXCEEDED: int = 1 << 2
const FLAG_NAN_REJECT: int = 1 << 3

const PFLAG_ACTIVE: int = 1 << 0
const PFLAG_INJECTED: int = 1 << 1

const SHAPE_ORB: int = 0
const SHAPE_JET: int = 1
const SHAPE_ZONE: int = 2

const SPELL_INJECT_UBO_BYTES: int = 96
const SPAWN_PARTICLE_STRIDE_BYTES: int = 48

# Exact integer-milligram mirror ledger (mirrors 205A WaterBudgetLedger)
var _stores: Dictionary = {}
var _tickets: Dictionary = {}
var _seen_casts: Dictionary = {}
var _next_ticket_id: int = 1
var _initial_mg: int = 0
var _external_source_mg: int = 0
var _approved_conjure_mg: int = 0
var _in_transit_mg: int = 0
var _drained_sink_mg: int = 0

# Optional dynamic GDExtension handle (NEVER statically typed as Seed*Node)
var _gdext_ledger: Object = null
var _using_gdext: bool = false


func _ready() -> void:
	_init_optional_gdext()


func _init_optional_gdext() -> void:
	if ClassDB.class_exists(&"SeedFluidLedgerNode"):
		var inst: Object = ClassDB.instantiate(&"SeedFluidLedgerNode")
		if inst != null:
			_gdext_ledger = inst
			if inst is Node:
				add_child(inst as Node)
			_using_gdext = true


func is_using_gdext() -> bool:
	return _using_gdext


func reset_ledger() -> void:
	_stores.clear()
	_tickets.clear()
	_seen_casts.clear()
	_next_ticket_id = 1
	_initial_mg = 0
	_external_source_mg = 0
	_approved_conjure_mg = 0
	_in_transit_mg = 0
	_drained_sink_mg = 0


func register_water_store(
	store_id: String,
	cap_mg: int,
	initial_mass_mg: int = 0,
	liquid_kind: String = "water"
) -> bool:
	if store_id.strip_edges().is_empty() or cap_mg <= 0 or initial_mass_mg < 0 or initial_mass_mg > cap_mg:
		return false
	if _stores.has(store_id):
		return false
	_stores[store_id] = {
		"id": store_id,
		"kind": liquid_kind,
		"mass_mg": initial_mass_mg,
		"ice_mg": 0,
		"vapor_mg": 0,
		"cap_mg": cap_mg,
		"rev": 0,
	}
	_initial_mg += initial_mass_mg
	return true


func get_store(store_id: String) -> Dictionary:
	if not _stores.has(store_id):
		return {}
	return (_stores[store_id] as Dictionary).duplicate(true)


func get_conservation_error_mg() -> int:
	var expected: int = _initial_mg + _external_source_mg + _approved_conjure_mg
	var liquid: int = 0
	var ice: int = 0
	var vapor: int = 0
	for sid: Variant in _stores.keys():
		var st: Dictionary = _stores[sid] as Dictionary
		liquid += int(st.get("mass_mg", 0))
		ice += int(st.get("ice_mg", 0))
		vapor += int(st.get("vapor_mg", 0))
	var accounted: int = liquid + ice + vapor + _in_transit_mg + _drained_sink_mg
	return accounted - expected


static func _liters_to_mg(liters: float, density_kg_m3: float = WATER_DENSITY_KG_M3) -> int:
	if is_nan(liters) or is_inf(liters) or liters <= 0.0 or density_kg_m3 <= 0.0:
		return 0
	return int(round(liters * density_kg_m3 * 1000.0))


static func _shape_volume_m3(shape: Dictionary) -> float:
	var stype: String = str(shape.get("type", "orb")).to_lower()
	if stype == "orb":
		var r: float = float(shape.get("radius_m", 0.0))
		if is_nan(r) or is_inf(r) or r <= 0.0:
			return -1.0
		return (4.0 / 3.0) * PI * r * r * r
	if stype == "jet":
		var nr: float = float(shape.get("nozzle_radius_m", 0.0))
		var spd: float = float(shape.get("speed_mps", 0.0))
		var dur: float = float(shape.get("duration_s", 0.0))
		if nr <= 0.0 or spd <= 0.0 or dur <= 0.0:
			return -1.0
		return PI * nr * nr * spd * dur
	if stype == "zone":
		var zr: float = float(shape.get("radius_m", 0.0))
		if is_nan(zr) or is_inf(zr) or zr <= 0.0:
			return -1.0
		return (4.0 / 3.0) * PI * zr * zr * zr
	return -1.0


func _ensure_internal_store(store_id: String, liquid_kind: String) -> void:
	if not _stores.has(store_id):
		_stores[store_id] = {
			"id": store_id,
			"kind": liquid_kind,
			"mass_mg": 0,
			"ice_mg": 0,
			"vapor_mg": 0,
			"cap_mg": 1000000000000,
			"rev": 0,
		}


## Prepare and authorize a hydro spell with strict idempotent cast guard and
## 205A integer-mg reservation or explicit mana/cooldown conjure accounting.
func prepare_spell(
	caster_state: Dictionary,
	source: Dictionary,
	kind: String,
	shape: Dictionary,
	energy_j: float,
	cast_id: int
) -> Dictionary:
	var seq: int = int(caster_state.get("active_cast_seq", 0))
	if _seen_casts.has(cast_id):
		return {
			"ok": false,
			"reject_code": "payload_conflict",
			"path": "hydro_magic.cast_id.duplicate",
			"scope_rev": seq,
		}

	if is_nan(energy_j) or is_inf(energy_j) or energy_j < 0.0:
		return {
			"ok": false,
			"reject_code": "invalid_schema",
			"path": "hydro_magic.energy_j",
			"scope_rev": seq,
		}

	var cd_rem: float = float(caster_state.get("cooldown_remaining_s", 0.0))
	if cd_rem > 0.0:
		return {
			"ok": false,
			"reject_code": "unavailable",
			"path": "hydro_magic.caster.cooldown",
			"scope_rev": seq,
		}

	var vol_m3: float = _shape_volume_m3(shape)
	if vol_m3 <= 0.0:
		return {
			"ok": false,
			"reject_code": "invalid_schema",
			"path": "hydro_magic.shape",
			"scope_rev": seq,
		}

	var aim_raw: Vector3 = caster_state.get("aim_dir", Vector3(0.0, 0.0, -1.0)) as Vector3
	var aim: Vector3 = aim_raw.normalized() if aim_raw.length_squared() > 1e-12 else Vector3(0.0, 0.0, -1.0)
	var speed_mps: float = maxf(float(shape.get("speed_mps", 0.0)), 0.0)
	var velocity: Vector3 = aim * speed_mps

	var source_type: String = str(source.get("type", "")).to_lower()
	var spell_kind: String = kind.to_lower()

	if source_type == "water_store":
		var store_id: String = str(source.get("store_id", ""))
		if not _stores.has(store_id):
			return {
				"ok": false,
				"reject_code": "unavailable",
				"path": "hydro_magic.source.store_not_found",
				"scope_rev": seq,
			}
		var store: Dictionary = _stores[store_id] as Dictionary
		var requested_mg: int = maxi(_liters_to_mg(vol_m3 * 1000.0, WATER_DENSITY_KG_M3), 1)

		if spell_kind == "freeze":
			var avail_liq: int = int(store["mass_mg"])
			if avail_liq <= 0:
				return {"ok": false, "reject_code": "budget_exceeded", "path": "hydro_magic.freeze.empty_liquid", "scope_rev": seq}
			var frozen: int = mini(requested_mg, avail_liq)
			store["mass_mg"] = avail_liq - frozen
			store["ice_mg"] = int(store["ice_mg"]) + frozen
			store["rev"] = int(store["rev"]) + 1
			_seen_casts[cast_id] = true
			caster_state["active_cast_seq"] = seq + 1
			return {
				"ok": true,
				"injection": {
					"cast_id": cast_id,
					"ticket_id": -1,
					"kind": spell_kind,
					"total_mass_mg": frozen,
					"injected_mass_mg": frozen,
					"remaining_mass_mg": 0,
					"velocity": Vector3.ZERO,
					"energy_j": energy_j,
					"mana_spent": 0.0,
					"cancelled": false,
					"elapsed_s": 0.0,
					"source_store_id": store_id,
				},
			}

		if spell_kind == "thaw":
			var avail_ice: int = int(store["ice_mg"])
			if avail_ice <= 0:
				return {"ok": false, "reject_code": "budget_exceeded", "path": "hydro_magic.thaw.empty_ice", "scope_rev": seq}
			var thawed: int = mini(requested_mg, avail_ice)
			store["ice_mg"] = avail_ice - thawed
			store["mass_mg"] = int(store["mass_mg"]) + thawed
			store["rev"] = int(store["rev"]) + 1
			_seen_casts[cast_id] = true
			caster_state["active_cast_seq"] = seq + 1
			return {
				"ok": true,
				"injection": {
					"cast_id": cast_id,
					"ticket_id": -1,
					"kind": spell_kind,
					"total_mass_mg": thawed,
					"injected_mass_mg": thawed,
					"remaining_mass_mg": 0,
					"velocity": Vector3.ZERO,
					"energy_j": energy_j,
					"mana_spent": 0.0,
					"cancelled": false,
					"elapsed_s": 0.0,
					"source_store_id": store_id,
				},
			}

		var avail_mg: int = int(store["mass_mg"])
		if avail_mg < requested_mg:
			return {"ok": false, "reject_code": "budget_exceeded", "path": "hydro_magic.source.insufficient_water", "scope_rev": seq}

		var transit_id: String = "__hydro_magic_transit_" + str(store.get("kind", "water")) + "__"
		_ensure_internal_store(transit_id, str(store.get("kind", "water")))
		store["mass_mg"] = avail_mg - requested_mg
		store["rev"] = int(store["rev"]) + 1
		_in_transit_mg += requested_mg

		var ticket_id: int = _next_ticket_id
		_next_ticket_id += 1
		_tickets[ticket_id] = {
			"ticket_id": ticket_id,
			"from_store": store_id,
			"to_store": transit_id,
			"reserved_mg": requested_mg,
			"settled": false,
		}
		_seen_casts[cast_id] = true
		caster_state["active_cast_seq"] = seq + 1
		return {
			"ok": true,
			"injection": {
				"cast_id": cast_id,
				"ticket_id": ticket_id,
				"kind": spell_kind,
				"total_mass_mg": requested_mg,
				"injected_mass_mg": 0,
				"remaining_mass_mg": requested_mg,
				"velocity": velocity,
				"energy_j": energy_j,
				"mana_spent": 0.0,
				"cancelled": false,
				"elapsed_s": 0.0,
				"source_store_id": store_id,
			},
		}

	if source_type == "explicit_conjure":
		if spell_kind == "freeze" or spell_kind == "thaw":
			return {"ok": false, "reject_code": "invalid_schema", "path": "hydro_magic.conjure.phase_change_requires_store", "scope_rev": seq}
		var mana_cost: float = float(source.get("mana_cost", 0.0))
		var cooldown_s: float = float(source.get("cooldown_s", 0.0))
		var max_mass_mg: int = int(source.get("max_mass_mg", 0))
		if mana_cost <= 0.0 or cooldown_s <= 0.0 or max_mass_mg <= 0:
			return {"ok": false, "reject_code": "not_authorized", "path": "hydro_magic.conjure.unbudgeted_rejected", "scope_rev": seq}
		var mana: float = float(caster_state.get("mana", 0.0))
		if mana < mana_cost:
			return {"ok": false, "reject_code": "budget_exceeded", "path": "hydro_magic.conjure.insufficient_mana", "scope_rev": seq}

		var shape_mg: int = maxi(_liters_to_mg(vol_m3 * 1000.0, WATER_DENSITY_KG_M3), 1)
		var mass_mg: int = mini(shape_mg, max_mass_mg)

		var conjure_id: String = "__hydro_magic_conjure__"
		var transit_id: String = "__hydro_magic_transit_water__"
		_ensure_internal_store(conjure_id, "water")
		_ensure_internal_store(transit_id, "water")

		_approved_conjure_mg += mass_mg
		_in_transit_mg += mass_mg

		var ticket_id: int = _next_ticket_id
		_next_ticket_id += 1
		_tickets[ticket_id] = {
			"ticket_id": ticket_id,
			"from_store": conjure_id,
			"to_store": transit_id,
			"reserved_mg": mass_mg,
			"settled": false,
		}
		caster_state["mana"] = mana - mana_cost
		caster_state["cooldown_remaining_s"] = cooldown_s
		caster_state["active_cast_seq"] = seq + 1
		_seen_casts[cast_id] = true

		return {
			"ok": true,
			"injection": {
				"cast_id": cast_id,
				"ticket_id": ticket_id,
				"kind": spell_kind,
				"total_mass_mg": mass_mg,
				"injected_mass_mg": 0,
				"remaining_mass_mg": mass_mg,
				"velocity": velocity,
				"energy_j": energy_j,
				"mana_spent": mana_cost,
				"cancelled": false,
				"elapsed_s": 0.0,
				"source_store_id": conjure_id,
			},
		}

	return {"ok": false, "reject_code": "not_authorized", "path": "hydro_magic.source.invalid", "scope_rev": seq}


## Framerate-invariant integer-mg step accumulator (30 Hz == 60 Hz == 120 Hz, 0 mg error).
func step_spell_injection(injection: Dictionary, dt_s: float, total_duration_s: float) -> int:
	if bool(injection.get("cancelled", false)):
		return 0
	var total_mg: int = int(injection.get("total_mass_mg", 0))
	var rem_mg: int = int(injection.get("remaining_mass_mg", 0))
	var inj_mg: int = int(injection.get("injected_mass_mg", 0))
	if rem_mg <= 0 or total_mg <= 0 or dt_s <= 0.0 or is_nan(dt_s) or is_inf(dt_s):
		return 0

	if total_duration_s <= 0.0 or is_nan(total_duration_s) or is_inf(total_duration_s):
		injection["injected_mass_mg"] = inj_mg + rem_mg
		injection["remaining_mass_mg"] = 0
		return rem_mg

	var next_elapsed: float = float(injection.get("elapsed_s", 0.0)) + dt_s
	var tol: float = 1e-6 * maxf(total_duration_s, 1.0)
	var reached_end: bool = (next_elapsed + tol >= total_duration_s)
	injection["elapsed_s"] = total_duration_s if reached_end else next_elapsed

	var target_injected: int = total_mg
	if not reached_end:
		var frac: float = clampf(float(injection["elapsed_s"]) / total_duration_s, 0.0, 1.0)
		target_injected = int(floor(float(total_mg) * frac))

	target_injected = clampi(target_injected, inj_mg, total_mg)
	var delta: int = mini(target_injected - inj_mg, rem_mg)
	if delta < 0:
		delta = 0

	injection["injected_mass_mg"] = inj_mg + delta
	injection["remaining_mass_mg"] = rem_mg - delta
	return delta


## Cancel or interrupt an active spell and refund exact unexecuted mass back to source store.
func cancel_or_interrupt_spell(injection: Dictionary, _source_store_id: String = "") -> int:
	if bool(injection.get("cancelled", false)):
		return 0
	injection["cancelled"] = true

	var executed_mg: int = maxi(int(injection.get("injected_mass_mg", 0)), 0)
	injection["remaining_mass_mg"] = 0

	var ticket_id: int = int(injection.get("ticket_id", -1))
	if ticket_id < 0 or not _tickets.has(ticket_id):
		return 0

	var ticket: Dictionary = _tickets[ticket_id] as Dictionary
	if bool(ticket.get("settled", false)):
		return 0

	var reserved_mg: int = int(ticket["reserved_mg"])
	var from_id: String = str(ticket["from_store"])
	var to_id: String = str(ticket["to_store"])
	var accepted_mg: int = mini(executed_mg, reserved_mg)
	var returned_mg: int = reserved_mg - accepted_mg

	if accepted_mg > 0 and _stores.has(to_id):
		var dst: Dictionary = _stores[to_id] as Dictionary
		dst["mass_mg"] = int(dst["mass_mg"]) + accepted_mg
		dst["rev"] = int(dst["rev"]) + 1

	if returned_mg > 0 and _stores.has(from_id):
		var src: Dictionary = _stores[from_id] as Dictionary
		src["mass_mg"] = int(src["mass_mg"]) + returned_mg
		src["rev"] = int(src["rev"]) + 1

	_in_transit_mg -= reserved_mg
	ticket["settled"] = true
	return returned_mg


static func _segment_aabb_hit_t(origin: Vector3, seg: Vector3, bmin: Vector3, bmax: Vector3) -> float:
	var tmin: float = 0.0
	var tmax: float = 1.0
	for axis: int in range(3):
		var lo: float = minf(bmin[axis], bmax[axis])
		var hi: float = maxf(bmin[axis], bmax[axis])
		var o: float = origin[axis]
		var d: float = seg[axis]
		if absf(d) <= 1e-12:
			if o < lo or o > hi:
				return -1.0
		else:
			var inv_d: float = 1.0 / d
			var t1: float = (lo - o) * inv_d
			var t2: float = (hi - o) * inv_d
			if t1 > t2:
				var tmp: float = t1
				t1 = t2
				t2 = tmp
			tmin = maxf(tmin, t1)
			tmax = minf(tmax, t2)
			if tmin > tmax:
				return -1.0
	if tmin >= 0.0 and tmin <= 1.0:
		return tmin
	return -1.0


static func _segment_sphere_hit_t(origin: Vector3, seg: Vector3, center: Vector3, radius: float) -> float:
	var r: float = maxf(radius, 0.0)
	var oc: Vector3 = origin - center
	var a: float = seg.dot(seg)
	var c: float = oc.dot(oc) - r * r
	if a <= 1e-12:
		return 0.0 if c <= 0.0 else -1.0
	if c <= 0.0:
		return 0.0
	var half_b: float = oc.dot(seg)
	var disc: float = half_b * half_b - a * c
	if disc < 0.0:
		return -1.0
	var sqrt_d: float = sqrt(disc)
	var t0: float = (-half_b - sqrt_d) / a
	var t1: float = (-half_b + sqrt_d) / a
	if t0 >= 0.0 and t0 <= 1.0:
		return t0
	if t1 >= 0.0 and t1 <= 1.0:
		return t1
	return -1.0


## Swept spell impact evaluation:
## 1) Swept wall occlusion first (box behind wall receives Vector3.ZERO impulse).
## 2) Open fire extinguishing with explicit water mass deduction (zero phantom water).
## 3) Oblique rigid-body impulse J and angular impulse r x J.
func sweep_spell_impact(
	origin: Vector3,
	target: Vector3,
	radius_m: float,
	mass_mg: int,
	velocity: Vector3,
	walls: Array,
	targets: Array,
	fires: Array
) -> Dictionary:
	var seg: Vector3 = target - origin
	var r: float = maxf(radius_m, 0.0)
	var initial_mass_mg: int = maxi(mass_mg, 0)

	var blocking_wall_id: int = -1
	var blocking_t: float = 2.0
	for w_var: Variant in walls:
		var w: Dictionary = w_var as Dictionary
		var t_hit: float = _segment_aabb_hit_t(origin, seg, w["min"] as Vector3, w["max"] as Vector3)
		if t_hit >= 0.0 and t_hit < blocking_t:
			blocking_t = t_hit
			blocking_wall_id = int(w.get("id", 0))

	var occluded: bool = (blocking_wall_id >= 0)
	var max_unoccluded_t: float = blocking_t if occluded else 1.0

	var remaining_mass_mg: int = initial_mass_mg
	var evaporated_mass_mg: int = 0
	var fire_results: Array[Dictionary] = []

	for f_var: Variant in fires:
		var f: Dictionary = f_var as Dictionary
		var f_id: int = int(f.get("fire_id", 0))
		var f_center: Vector3 = f["center"] as Vector3
		var f_rad: float = maxf(float(f.get("radius_m", 0.0)), 0.0) + r
		var init_int: float = maxf(float(f.get("intensity", 0.0)), 0.0)
		var water_req: int = int(f.get("water_to_extinguish_mg", DEFAULT_FIRE_WATER_MG))
		if water_req <= 0:
			water_req = DEFAULT_FIRE_WATER_MG

		var t_fire: float = _segment_sphere_hit_t(origin, seg, f_center, f_rad)
		if t_fire >= 0.0 and t_fire <= max_unoccluded_t:
			var needed_mg: int = int(ceil(init_int * float(water_req)))
			var evap_mg: int = mini(remaining_mass_mg, maxi(needed_mg, 0))
			remaining_mass_mg -= evap_mg
			evaporated_mass_mg += evap_mg
			var rem_int: float = maxf(init_int - (float(evap_mg) / float(water_req)), 0.0)
			fire_results.append({
				"fire_id": f_id,
				"hit": true,
				"initial_intensity": init_int,
				"remaining_intensity": rem_int,
				"extinguished": rem_int <= 1e-6,
				"evaporated_mass_mg": evap_mg,
			})
		else:
			fire_results.append({
				"fire_id": f_id,
				"hit": false,
				"initial_intensity": init_int,
				"remaining_intensity": init_int,
				"extinguished": init_int <= 1e-6,
				"evaporated_mass_mg": 0,
			})

	var target_impulses: Array[Dictionary] = []
	var eff_mass_kg: float = float(remaining_mass_mg) * 1e-6
	var r_vec := Vector3(r, r, r)

	for b_var: Variant in targets:
		var b: Dictionary = b_var as Dictionary
		var body_id: int = int(b.get("body_id", 0))
		var center: Vector3 = b["center"] as Vector3
		var he: Vector3 = b["half_extents"] as Vector3
		var bmin: Vector3 = center - he
		var bmax: Vector3 = center + he
		var t_box: float = _segment_aabb_hit_t(origin, seg, bmin - r_vec, bmax + r_vec)

		if t_box < 0.0 or (occluded and blocking_t <= t_box):
			target_impulses.append({
				"body_id": body_id,
				"hit": false,
				"occluded_by_wall_id": blocking_wall_id if occluded else -1,
				"contact_point": Vector3.ZERO,
				"lever_arm_r": Vector3.ZERO,
				"linear_impulse_ns": Vector3.ZERO,
				"angular_impulse_nms": Vector3.ZERO,
			})
			continue

		var raw_pt: Vector3 = origin + seg * t_box
		var contact := Vector3(
			clampf(raw_pt.x, bmin.x, bmax.x),
			clampf(raw_pt.y, bmin.y, bmax.y),
			clampf(raw_pt.z, bmin.z, bmax.z)
		)
		var lever_r: Vector3 = contact - center
		var restitution: float = clampf(float(b.get("restitution", 0.0)), 0.0, 1.0)
		var lin_j: Vector3 = velocity * ((1.0 + restitution) * eff_mass_kg)
		var ang_j: Vector3 = lever_r.cross(lin_j)
		target_impulses.append({
			"body_id": body_id,
			"hit": true,
			"occluded_by_wall_id": -1,
			"contact_point": contact,
			"lever_arm_r": lever_r,
			"linear_impulse_ns": lin_j,
			"angular_impulse_nms": ang_j,
		})

	return {
		"occluded": occluded,
		"blocking_wall_id": blocking_wall_id,
		"blocking_t": blocking_t if occluded else -1.0,
		"initial_mass_mg": initial_mass_mg,
		"evaporated_mass_mg": evaporated_mass_mg,
		"remaining_mass_mg": remaining_mass_mg,
		"target_impulses": target_impulses,
		"fire_results": fire_results,
	}


## Pack the 96-byte (6 x 16B) std140 SpellInjectParams UBO for fluid_inject.glsl.
static func pack_inject_params(params: Dictionary) -> PackedByteArray:
	var bytes := PackedByteArray()
	bytes.resize(SPELL_INJECT_UBO_BYTES)
	bytes.fill(0)

	# uvec4 ids_and_step (offset 0)
	bytes.encode_u32(0, int(params.get("cast_id", 0)))
	bytes.encode_u32(4, int(params.get("ticket_id", 0)))
	bytes.encode_u32(8, int(params.get("target_substep", 0)))
	bytes.encode_u32(12, int(params.get("current_substep", 0)))

	# uvec4 counts_and_slots (offset 16)
	bytes.encode_u32(16, int(params.get("particle_count", 0)))
	bytes.encode_u32(20, int(params.get("spawn_capacity", 0)))
	bytes.encode_u32(24, int(params.get("target_slot_start", 0)))
	bytes.encode_u32(28, int(params.get("tile_slot", 0)))

	# uvec4 meta (offset 32)
	bytes.encode_u32(32, int(params.get("shape_kind", SHAPE_ORB)))
	bytes.encode_u32(36, int(params.get("flags", 0)))
	bytes.encode_u32(40, int(params.get("source_boundary_id", 0)))
	bytes.encode_u32(44, int(params.get("particle_capacity", 0)))

	# vec4 origin_mass (offset 48)
	var origin: Vector3 = params.get("origin", Vector3.ZERO) as Vector3
	bytes.encode_float(48, origin.x)
	bytes.encode_float(52, origin.y)
	bytes.encode_float(56, origin.z)
	bytes.encode_float(60, float(params.get("particle_mass_kg", 0.0)))

	# vec4 vel_lifetime (offset 64)
	var vel: Vector3 = params.get("velocity", Vector3.ZERO) as Vector3
	bytes.encode_float(64, vel.x)
	bytes.encode_float(68, vel.y)
	bytes.encode_float(72, vel.z)
	bytes.encode_float(76, float(params.get("max_lifetime_s", 0.0)))

	# vec4 shape_params (offset 80)
	bytes.encode_float(80, float(params.get("radius_m", 0.1)))
	bytes.encode_float(84, float(params.get("length_m", 0.0)))
	bytes.encode_float(88, float(params.get("authorized_mass_kg", 0.0)))
	bytes.encode_float(92, float(params.get("spread_rad", 0.0)))

	return bytes


## Unpack 48-byte std430 SpawnParticle records produced by fluid_inject.glsl.
static func unpack_spawn_particles(raw: PackedByteArray, count: int) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var max_items: int = mini(count, raw.size() / SPAWN_PARTICLE_STRIDE_BYTES)
	for i: int in range(max_items):
		var base: int = i * SPAWN_PARTICLE_STRIDE_BYTES
		out.append({
			"position": Vector3(
				raw.decode_float(base + 0),
				raw.decode_float(base + 4),
				raw.decode_float(base + 8)
			),
			"mass_kg": raw.decode_float(base + 12),
			"velocity": Vector3(
				raw.decode_float(base + 16),
				raw.decode_float(base + 20),
				raw.decode_float(base + 24)
			),
			"max_lifetime_s": raw.decode_float(base + 28),
			"target_particle_slot": raw.decode_u32(base + 32),
			"tile_slot": raw.decode_u32(base + 36),
			"flags": raw.decode_u32(base + 40),
			"source_boundary_id": raw.decode_u32(base + 44),
		})
	return out


## Step an active spell injection and optionally submit an authorized spawn ticket
## to FluidMPMController without bypassing 205A mass conservation.
func schedule_gpu_injection(
	mpm_controller: Object,
	injection: Dictionary,
	dt_s: float,
	total_duration_s: float,
	origin: Vector3,
	particle_count: int = 8,
	tile_slot: int = 0,
	target_slot_start: int = 0
) -> Dictionary:
	var delta_mg: int = step_spell_injection(injection, dt_s, total_duration_s)
	if delta_mg <= 0:
		return {"injected_mg": 0, "submitted": false, "spawns": []}

	var n: int = maxi(particle_count, 1)
	var authorized_kg: float = float(delta_mg) * 1e-6
	var base_m: float = authorized_kg / float(n)
	var vel: Vector3 = injection.get("velocity", Vector3.ZERO) as Vector3
	var spawns: Array[Dictionary] = []
	for i: int in range(n):
		var m_i: float = (authorized_kg - base_m * float(n - 1)) if (i == n - 1) else base_m
		spawns.append({
			"position": origin,
			"mass_kg": maxf(m_i, 0.0),
			"velocity": vel,
			"target_particle_slot": target_slot_start + i,
			"tile_slot": tile_slot,
			"source_boundary_id": int(injection.get("cast_id", 0)),
		})

	var submitted: bool = false
	if mpm_controller != null and mpm_controller.has_method("submit_authorized_spawn_ticket"):
		var ticket: Dictionary = {
			"authorized": true,
			"cast_id": int(injection.get("cast_id", 0)),
			"ticket_id": int(injection.get("ticket_id", -1)),
			"budget_mass_mg": delta_mg,
		}
		submitted = bool(mpm_controller.call("submit_authorized_spawn_ticket", ticket, spawns))

	return {
		"injected_mg": delta_mg,
		"submitted": submitted,
		"spawns": spawns,
	}


## Track 14 pure-data Hydro VFX descriptor builder (zero nodes or RIDs owned by WaterSpellController).
## Maps hydro spell kinds (orb/jet/blade/wave/surge/freeze/thaw) into sculpted hydro ribbon,
## frost phase-change, spray droplet, and blue-cyan OmniLight3D flash parameters.
static func build_hydro_vfx_descriptor(
	kind: String,
	origin: Vector3,
	target: Vector3,
	mass_mg: int,
	radius_m: float = 1.0
) -> Dictionary:
	var norm_kind: String = kind.strip_edges().to_lower()
	var safe_origin: Vector3 = origin if origin.is_finite() else Vector3.ZERO
	var safe_target: Vector3 = target if target.is_finite() else (safe_origin + Vector3(0.0, 0.0, -4.0))
	var delta_vec: Vector3 = safe_target - safe_origin
	var dist_m: float = delta_vec.length()
	var forward: Vector3 = (delta_vec / dist_m) if dist_m > 1e-4 else Vector3(0.0, 0.0, -1.0)
	var safe_mass_mg: int = maxi(mass_mg, 0)
	var mass_kg: float = float(safe_mass_mg) * 1e-6
	var safe_radius: float = clampf(radius_m if (is_finite(radius_m) and radius_m > 0.0) else 1.0, 0.25, 6.0)
	var mass_scale: float = clampf(0.75 + log(1.0 + mass_kg) * 0.24, 0.70, 2.40)

	var school: String = "water"
	var actor_kind: String = "spell_orb"
	var secondary_actor: String = "spell_aftermath"
	var mesh_hint: String = "water_swirl_ribbon"
	var shard_bank: String = "faceted_shard"
	var droplet_color := Color(0.56, 0.90, 1.0, 0.94)
	var light_color := Color(0.22, 0.76, 1.0, 1.0)
	var light_energy: float = 3.0
	var light_radius: float = clampf(4.5 + safe_radius * 1.4, 3.5, 11.0)
	var droplet_count: int = clampi(int(round(8.0 * mass_scale)), 6, 22)

	if norm_kind == "freeze":
		school = "frost"
		actor_kind = "spell_orb_faceted"
		secondary_actor = "spell_nova"
		mesh_hint = "frost_hex_spire"
		shard_bank = "faceted_shard"
		droplet_color = Color(0.78, 0.96, 1.0, 0.96)
		light_color = Color(0.46, 0.92, 1.0, 1.0)
		light_energy = 3.8
	elif norm_kind == "thaw":
		school = "water"
		actor_kind = "spell_zone"
		secondary_actor = "spell_aftermath"
		mesh_hint = "water_swirl_ribbon"
		shard_bank = "voxel_smoke_mote"
		droplet_color = Color(0.76, 0.92, 0.98, 0.78)
		light_color = Color(0.42, 0.84, 1.0, 1.0)
		light_energy = 2.4
	elif norm_kind in ["jet", "water_blade", "blade", "stream"]:
		school = "water"
		actor_kind = "spell_beam"
		secondary_actor = "spell_cone"
		mesh_hint = "water_swirl_ribbon"
		shard_bank = "faceted_shard"
		droplet_color = Color(0.68, 0.94, 1.0, 0.96)
		light_color = Color(0.18, 0.78, 1.0, 1.0)
		light_energy = 3.3
	elif norm_kind in ["wave", "surge", "zone"]:
		school = "water"
		actor_kind = "spell_nova"
		secondary_actor = "spell_aftermath"
		mesh_hint = "water_crest_wave"
		shard_bank = "faceted_shard"
		droplet_color = Color(0.64, 0.92, 1.0, 0.95)
		light_color = Color(0.16, 0.70, 1.0, 1.0)
		light_energy = 3.5

	return {
		"kind": norm_kind if not norm_kind.is_empty() else "orb",
		"school": school,
		"actor_kind": actor_kind,
		"secondary_actor": secondary_actor,
		"mesh_hint": mesh_hint,
		"origin": safe_origin,
		"target": safe_target,
		"forward": forward,
		"distance_m": dist_m,
		"mass_mg": safe_mass_mg,
		"mass_kg": mass_kg,
		"radius_m": safe_radius,
		"scale": mass_scale,
		"shard_bank": shard_bank,
		"droplet_count": droplet_count,
		"droplet_color": droplet_color,
		"light_color": light_color,
		"light_energy": light_energy,
		"light_radius": light_radius,
	}


## Pure-data bridge to VfxPool (guarded strictly via has_method; owns zero nodes or RIDs).
## Spawns sculpted hydro swirling ribbon / water blade / frost phase-change burst, voxel spray
## droplets, and transient blue-cyan OmniLight3D flash without mutating the mass ledger.
func trigger_hydro_vfx(
	vfx_pool: Object,
	kind: String,
	origin: Vector3,
	target: Vector3,
	mass_mg: int,
	radius_m: float = 1.0
) -> Dictionary:
	var desc: Dictionary = build_hydro_vfx_descriptor(kind, origin, target, mass_mg, radius_m)
	if vfx_pool == null or not is_instance_valid(vfx_pool):
		return {
			"ok": false,
			"reason": "vfx_pool_unavailable",
			"descriptor": desc,
			"droplets_spawned": 0,
			"flash_triggered": false,
		}

	var school: String = str(desc["school"])
	var actor_kind: String = str(desc["actor_kind"])
	var orig: Vector3 = desc["origin"] as Vector3
	var tgt: Vector3 = desc["target"] as Vector3
	var fwd: Vector3 = desc["forward"] as Vector3
	var sc: float = float(desc["scale"])
	var rad: float = float(desc["radius_m"])
	var style_meta: Dictionary = {
		"element": school,
		"school": school,
		"target_pos": tgt,
		"radius": rad,
		"scale": sc,
		"length": maxf(float(desc["distance_m"]), rad * 2.0),
		"mesh_hint": str(desc["mesh_hint"]),
	}

	var actor_res: Dictionary = {"ok": false}
	if vfx_pool.has_method("spawn_combat_actor"):
		var raw_actor: Variant = vfx_pool.call("spawn_combat_actor", actor_kind, orig, fwd, style_meta)
		if raw_actor is Dictionary:
			actor_res = raw_actor as Dictionary

	var secondary_res: Dictionary = {}
	var sec_kind: String = str(desc["secondary_actor"])
	if not sec_kind.is_empty() and vfx_pool.has_method("spawn_combat_actor"):
		var sec_pos: Vector3 = tgt if actor_kind in ["spell_orb", "spell_orb_faceted", "spell_beam"] else orig
		var sec_meta: Dictionary = {
			"element": school,
			"school": school,
			"radius": rad * 1.1,
			"scale": sc,
		}
		var raw_sec: Variant = vfx_pool.call("spawn_combat_actor", sec_kind, sec_pos, fwd, sec_meta)
		if raw_sec is Dictionary:
			secondary_res = raw_sec as Dictionary

	var droplets_spawned: int = 0
	var bank: String = str(desc["shard_bank"])
	if bank == "voxel_smoke_mote" and vfx_pool.has_method("spawn_smoke_plume"):
		droplets_spawned = int(vfx_pool.call(
			"spawn_smoke_plume",
			tgt,
			int(desc["droplet_count"]),
			rad * 0.55,
			desc["droplet_color"] as Color,
			desc["light_color"] as Color,
			1.6,
			Vector2(0.45, 0.90),
			0.18 * sc
		))
	elif vfx_pool.has_method("spawn_shards"):
		droplets_spawned = int(vfx_pool.call(
			"spawn_shards",
			bank,
			orig.lerp(tgt, 0.5),
			int(desc["droplet_count"]),
			(fwd + Vector3.UP * 0.45).normalized(),
			desc["droplet_color"] as Color,
			Vector2(2.6, 6.4),
			Vector2(0.24, 0.54),
			0.095 * sc,
			-11.5
		))

	var flash_triggered: bool = false
	if vfx_pool.has_method("spawn_flash_light"):
		vfx_pool.call(
			"spawn_flash_light",
			tgt,
			desc["light_color"] as Color,
			float(desc["light_energy"]),
			float(desc["light_radius"]),
			0.22
		)
		flash_triggered = true

	return {
		"ok": bool(actor_res.get("ok", false)) or droplets_spawned > 0 or flash_triggered,
		"descriptor": desc,
		"actor_result": actor_res,
		"secondary_result": secondary_res,
		"droplets_spawned": droplets_spawned,
		"flash_triggered": flash_triggered,
	}
