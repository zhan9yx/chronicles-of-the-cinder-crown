extends SceneTree

## H-level headless verification harness for ticket 205A.
## Dynamically probes SeedFluidLedgerNode via ClassDB (no static GDExtension class typing),
## verifies integer-mg store creation, reservation, settlement, neighbor overflow,
## duplicate receipt zero-delta idempotency, incompatible oil rejection, freeze phase change,
## exact conservation_error_mg == 0, and legacy hydro finiteness compatibility.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	if not ClassDB.class_exists(&"SeedFluidLedgerNode"):
		print("FAIL 205a gdext_not_loaded")
		quit(1)
		return false

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS 205a %d" % _cases_passed)
		quit(0)
	else:
		print("FAIL 205a %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_all_cases() -> bool:
	var ledger_obj: Object = ClassDB.instantiate(&"SeedFluidLedgerNode")
	if ledger_obj == null or not (ledger_obj is Node):
		_free_object(ledger_obj)
		return _fail("instantiate_seed_fluid_ledger_node_failed")

	var ledger: Node = ledger_obj as Node
	root.add_child(ledger)

	var ok: bool = true
	if ok:
		ok = _case_register_stores_and_empty_slot(ledger)
	if ok:
		ok = _case_reserve_settle_and_duplicate_zero_delta(ledger)
	if ok:
		ok = _case_incompatible_oil_rejection(ledger)
	if ok:
		ok = _case_resize_overflow_freeze_and_summary(ledger)
	if ok:
		ok = _case_legacy_hydro_finiteness(ledger)

	if ledger.get_parent() != null:
		ledger.get_parent().remove_child(ledger)
	ledger.free()
	return ok


func _case_register_stores_and_empty_slot(ledger: Node) -> bool:
	if not bool(ledger.call("register_water_store_mg", "well", "water", 50000000, 20000000)):
		return _fail("register_well_failed")
	if not bool(ledger.call("register_water_store_mg", "trough", "water", 10000000, 0)):
		return _fail("register_empty_trough_failed")
	if not bool(ledger.call("register_water_store_mg", "neighbor", "water", 15000000, 0)):
		return _fail("register_neighbor_failed")
	if not bool(ledger.call("register_water_store_mg", "oil_vat", "oil", 10000000, 5000000)):
		return _fail("register_oil_vat_failed")

	if int(ledger.call("get_water_store_mass_mg", "trough")) != 0:
		return _fail("initial_trough_not_empty")
	if int(ledger.call("get_conservation_error_mg")) != 0:
		return _fail("conservation_error_nonzero_after_register")

	_cases_passed += 1
	return true


func _case_reserve_settle_and_duplicate_zero_delta(ledger: Node) -> bool:
	var ticket_id: int = int(ledger.call("reserve_transfer_mg", "pipe_1", "well", "trough", 12000000, 1))
	if ticket_id <= 0:
		return _fail("reserve_transfer_mg_failed")
	if int(ledger.call("get_water_store_mass_mg", "well")) != 8000000:
		return _fail("well_mass_after_reserve_mismatch")
	if int(ledger.call("get_conservation_error_mg")) != 0:
		return _fail("conservation_error_nonzero_in_transit")

	# Trough capacity is 10 kg; 10 kg accepted, 2 kg spills to neighbor.
	if not bool(ledger.call("settle_transfer_mg", ticket_id, 10000000, 2000000, "neighbor")):
		return _fail("settle_transfer_mg_failed")
	if int(ledger.call("get_water_store_mass_mg", "trough")) != 10000000:
		return _fail("trough_mass_after_settle_mismatch")
	if int(ledger.call("get_water_store_mass_mg", "neighbor")) != 2000000:
		return _fail("neighbor_spill_mass_mismatch")
	if int(ledger.call("get_conservation_error_mg")) != 0:
		return _fail("conservation_error_nonzero_after_settle")

	# Duplicate settlement must succeed with zero delta.
	if not bool(ledger.call("settle_transfer_mg", ticket_id, 10000000, 2000000, "neighbor")):
		return _fail("duplicate_settle_failed")
	if int(ledger.call("get_water_store_mass_mg", "trough")) != 10000000:
		return _fail("duplicate_settle_mutated_trough")
	if int(ledger.call("get_water_store_mass_mg", "neighbor")) != 2000000:
		return _fail("duplicate_settle_mutated_neighbor")
	if int(ledger.call("get_conservation_error_mg")) != 0:
		return _fail("conservation_error_nonzero_after_duplicate_settle")

	_cases_passed += 1
	return true


func _case_incompatible_oil_rejection(ledger: Node) -> bool:
	var rejected_ticket: int = int(ledger.call("reserve_transfer_mg", "bad_mix", "oil_vat", "trough", 1000000, 2))
	if rejected_ticket != -1:
		return _fail("oil_into_water_was_not_rejected")
	if int(ledger.call("get_water_store_mass_mg", "oil_vat")) != 5000000:
		return _fail("rejected_oil_mutated_source")
	if int(ledger.call("get_conservation_error_mg")) != 0:
		return _fail("conservation_error_nonzero_after_oil_rejection")

	_cases_passed += 1
	return true


func _case_resize_overflow_freeze_and_summary(ledger: Node) -> bool:
	# Freeze 3 kg in trough, then shrink trough capacity from 10 kg to 6 kg -> 4 kg overflows to neighbor.
	var frozen: int = int(ledger.call("freeze_water_store_mg", "trough", 3000000))
	if frozen != 3000000:
		return _fail("freeze_water_store_mg_failed")
	if int(ledger.call("get_water_store_ice_mg", "trough")) != 3000000:
		return _fail("trough_ice_mass_mismatch")

	var spilled: int = int(ledger.call("resize_water_store_mg", "trough", 6000000, "neighbor"))
	if spilled != 4000000:
		return _fail("resize_spill_amount_mismatch")
	if int(ledger.call("get_water_store_mass_mg", "neighbor")) != 6000000:
		return _fail("neighbor_mass_after_resize_mismatch")
	if int(ledger.call("get_conservation_error_mg")) != 0:
		return _fail("conservation_error_nonzero_after_resize")

	var summary_str: String = str(ledger.call("get_budget_summary_json"))
	var parsed: Variant = JSON.parse_string(summary_str)
	if not (parsed is Dictionary):
		return _fail("budget_summary_json_invalid")
	var summary: Dictionary = parsed as Dictionary
	if int(summary.get("conservationErrorMg", -1)) != 0:
		return _fail("budget_summary_conservation_error_nonzero")
	if int(summary.get("inTransitMg", -1)) != 0:
		return _fail("budget_summary_in_transit_nonzero")

	_cases_passed += 1
	return true


func _case_legacy_hydro_finiteness(ledger: Node) -> bool:
	if not bool(ledger.call("register_hydro_gate", "sluice", 200.0, 1.0)):
		return _fail("register_hydro_gate_failed")
	if not bool(ledger.call("register_hydro_rotor", "wheel", 1.2, 0.35, 8.0, 20.0)):
		return _fail("register_hydro_rotor_failed")

	var omega: float = 0.0
	for _i: int in range(600):
		omega = float(ledger.call("step_hydro_rotor_with_gate", "wheel", "sluice", Vector3(6.0, 0.0, 0.0), 1.0 / 60.0))
	if is_nan(omega) or is_inf(omega) or omega <= 0.0:
		return _fail("hydro_rotor_omega_invalid")

	var signed_work: float = float(ledger.call("get_rotor_signed_work_j", "wheel"))
	if is_nan(signed_work) or is_inf(signed_work) or signed_work <= 0.0:
		return _fail("hydro_rotor_signed_work_invalid")

	_cases_passed += 1
	return true


func _free_object(obj: Object) -> void:
	if obj != null and is_instance_valid(obj):
		if not (obj is RefCounted):
			obj.free()
