extends SceneTree

## Headless acceptance test harness for Seat 209A (M2 Wave 209).
## Verifies BucketController + FluidInteraction + HUD receipt parity:
## - Moving bucket away from stream + pressing fill key adds 0.0 L (zero-fake-fill).
## - HUD reads identical receipt as ledger (zero separate HUD counters).
## - Inverted bucket: 0.0 L fill under stream/rain, drains carried liquid.
## - Closed lid: 0.0 L fill & 0.0 L pour.
## - Split pour across two adjacent troughs + missed pour -> ground_spill.
## - Rain catch (open vs closed/inverted) and broken bottom breach leak.
## - Dynamic mass, arm load torque, liquid UID, exact 0-mg conservation error, clean quit(0).

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS 209a %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL 209a %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _make_rig(store_id: String, init_liters: float = 0.0) -> Dictionary:
	var interaction: FluidInteraction = FluidInteraction.new()
	interaction.name = "FluidInteraction_" + store_id
	root.add_child(interaction)
	interaction.ensure_initialized()
	interaction.set_stream_environment(
		Vector3(-1.0, 0.0, -0.6),
		Vector3(0.2, 4.0, 0.6),
		3.5,
		Vector3(0.0, -3.2, 0.0),
		0.0,
		"water"
	)

	var bucket: BucketController = BucketController.new()
	bucket.name = "Bucket_" + store_id
	bucket.store_id = store_id
	bucket.capacity_liters = 28.0
	bucket.dry_mass_kg = 2.4
	bucket.arm_lever_m = 0.65
	root.add_child(bucket)

	interaction.register_container_store(store_id, 28.0, init_liters, "water")
	bucket.bind_fluid_interaction(interaction)
	return {"interaction": interaction, "bucket": bucket}


func _cleanup_rig(rig: Dictionary) -> void:
	for key: String in ["bucket", "interaction"]:
		if rig.has(key):
			var node: Node = rig[key] as Node
			if node != null and is_instance_valid(node):
				if node.get_parent() != null:
					node.get_parent().remove_child(node)
				node.free()


func _run_all_cases() -> bool:
	var ok: bool = true
	if ok:
		ok = _case_offset_bucket_fill_key_adds_zero()
	if ok:
		ok = _case_catch_and_hud_receipt_parity()
	if ok:
		ok = _case_inverted_zero_fill_and_drain()
	if ok:
		ok = _case_closed_lid_zero_fill_and_zero_pour()
	if ok:
		ok = _case_split_pour_two_troughs_and_missed_pour()
	if ok:
		ok = _case_rain_catch_and_breach_leak()
	return ok


func _case_offset_bucket_fill_key_adds_zero() -> bool:
	var rig: Dictionary = _make_rig("bucket_offset", 0.0)
	var interaction: FluidInteraction = rig["interaction"] as FluidInteraction
	var bucket: BucketController = rig["bucket"] as BucketController

	# Move bucket far away from waterfall stream and press fill action.
	bucket.set_pose_immediate(Vector3(8.0, 1.0, 6.0), Vector3.ZERO)
	var receipt: Dictionary = bucket.press_fill_action(0.5)

	if float(receipt.get("volume_l", -1.0)) != 0.0:
		_cleanup_rig(rig)
		return _fail("offset_bucket_added_water:" + str(receipt.get("volume_l")))
	if int(receipt.get("inflow_mg", -1)) != 0:
		_cleanup_rig(rig)
		return _fail("offset_bucket_inflow_nonzero")
	if int(receipt.get("conservation_error_mg", -1)) != 0:
		_cleanup_rig(rig)
		return _fail("offset_bucket_conservation_error")
	if interaction.get_store_mass_mg("bucket_offset") != 0:
		_cleanup_rig(rig)
		return _fail("offset_bucket_ledger_mass_nonzero")

	_cleanup_rig(rig)
	_cases_passed += 1
	return true


func _case_catch_and_hud_receipt_parity() -> bool:
	var rig: Dictionary = _make_rig("bucket_hud", 0.0)
	var interaction: FluidInteraction = rig["interaction"] as FluidInteraction
	var bucket: BucketController = rig["bucket"] as BucketController

	# Place directly under waterfall stream and step.
	bucket.set_pose_immediate(Vector3(-0.4, 0.9, 0.0), Vector3.ZERO)
	var step_rec: Dictionary = interaction.step_bucket(bucket, 0.25)
	var bucket_rec: Dictionary = bucket.get_ledger_receipt()
	var ledger_rec: Dictionary = interaction.get_ledger_receipt("bucket_hud")

	if int(step_rec.get("inflow_mg", 0)) <= 0:
		_cleanup_rig(rig)
		return _fail("waterfall_catch_failed")
	if int(bucket_rec.get("liquid_mass_mg", -1)) != int(ledger_rec.get("liquid_mass_mg", -2)):
		_cleanup_rig(rig)
		return _fail("hud_receipt_mass_mismatch")
	if absf(float(bucket_rec.get("volume_l", -1.0)) - float(ledger_rec.get("volume_l", -2.0))) > 1e-9:
		_cleanup_rig(rig)
		return _fail("hud_receipt_volume_mismatch")
	if int(bucket_rec.get("liquid_uid", 0)) <= 0:
		_cleanup_rig(rig)
		return _fail("liquid_uid_not_assigned")
	if float(bucket_rec.get("total_mass_kg", 0.0)) <= bucket.dry_mass_kg:
		_cleanup_rig(rig)
		return _fail("dynamic_total_mass_did_not_increase")
	if float(bucket_rec.get("arm_load_torque_nm", 0.0)) <= bucket.dry_mass_kg * 9.81 * bucket.arm_lever_m:
		_cleanup_rig(rig)
		return _fail("arm_load_torque_did_not_increase")
	if int(bucket_rec.get("conservation_error_mg", -1)) != 0:
		_cleanup_rig(rig)
		return _fail("catch_conservation_error")

	var hud_label: Label = Label.new()
	hud_label.text = interaction.format_hud_text(bucket)
	var expected_vol_str: String = "%.3f L" % float(ledger_rec.get("volume_l", 0.0))
	var hud_matches: bool = hud_label.text.contains(expected_vol_str) and hud_label.text.contains("Err: 0 mg")
	hud_label.free()
	if not hud_matches:
		_cleanup_rig(rig)
		return _fail("hud_label_did_not_reflect_exact_receipt")

	_cleanup_rig(rig)
	_cases_passed += 1
	return true


func _case_inverted_zero_fill_and_drain() -> bool:
	# 1. Empty inverted bucket under waterfall + rain -> 0.0 L
	var rig_empty: Dictionary = _make_rig("bucket_inv_empty", 0.0)
	var inter_e: FluidInteraction = rig_empty["interaction"] as FluidInteraction
	var buck_e: BucketController = rig_empty["bucket"] as BucketController
	inter_e.set_stream_environment(
		Vector3(-1.0, 0.0, -0.6),
		Vector3(0.2, 4.0, 0.6),
		3.5,
		Vector3(0.0, -3.2, 0.0),
		0.02,
		"water"
	)
	buck_e.set_pose_immediate(Vector3(-0.4, 0.9, 0.0), Vector3(PI, 0.0, 0.0))
	var rec_e: Dictionary = inter_e.step_bucket(buck_e, 0.5)
	if int(rec_e.get("inflow_mg", -1)) != 0 or int(rec_e.get("liquid_mass_mg", -1)) != 0:
		_cleanup_rig(rig_empty)
		return _fail("inverted_empty_bucket_filled")
	_cleanup_rig(rig_empty)

	# 2. Full bucket inverted -> drains carried liquid cleanly with 0-mg error.
	var rig_full: Dictionary = _make_rig("bucket_inv_full", 10.0)
	var inter_f: FluidInteraction = rig_full["interaction"] as FluidInteraction
	var buck_f: BucketController = rig_full["bucket"] as BucketController
	inter_f.set_dry_environment()
	buck_f.set_pose_immediate(Vector3(1.0, 1.5, 0.0), Vector3(PI, 0.0, 0.0))
	var start_mg: int = inter_f.get_store_mass_mg("bucket_inv_full")
	var spilled_total: int = 0
	for _i: int in range(20):
		var r: Dictionary = inter_f.step_bucket(buck_f, 0.1)
		spilled_total += int(r.get("ground_spill_mg", 0))
		if int(r.get("conservation_error_mg", -1)) != 0:
			_cleanup_rig(rig_full)
			return _fail("inverted_drain_conservation_error")
	if inter_f.get_store_mass_mg("bucket_inv_full") != 0 or spilled_total != start_mg:
		_cleanup_rig(rig_full)
		return _fail("inverted_bucket_did_not_drain_all")
	if buck_f.get_container_state_name() != "drained":
		_cleanup_rig(rig_full)
		return _fail("inverted_drained_state_mismatch")

	_cleanup_rig(rig_full)
	_cases_passed += 1
	return true


func _case_closed_lid_zero_fill_and_zero_pour() -> bool:
	var rig: Dictionary = _make_rig("bucket_lid", 12.0)
	var interaction: FluidInteraction = rig["interaction"] as FluidInteraction
	var bucket: BucketController = rig["bucket"] as BucketController

	bucket.set_lid_closed(true)
	var start_mg: int = interaction.get_store_mass_mg("bucket_lid")

	# Under waterfall with closed lid -> 0 fill.
	bucket.set_pose_immediate(Vector3(-0.4, 0.9, 0.0), Vector3.ZERO)
	var r_fill: Dictionary = interaction.step_bucket(bucket, 0.5)
	if int(r_fill.get("inflow_mg", -1)) != 0 or interaction.get_store_mass_mg("bucket_lid") != start_mg:
		_cleanup_rig(rig)
		return _fail("closed_lid_allowed_fill")

	# Tilted upside down with closed lid -> 0 pour.
	bucket.set_pose_immediate(Vector3(2.0, 1.8, 0.0), Vector3(2.2, 0.0, 0.0))
	var r_pour: Dictionary = interaction.step_bucket(bucket, 0.5)
	if int(r_pour.get("ground_spill_mg", -1)) != 0 or interaction.get_store_mass_mg("bucket_lid") != start_mg:
		_cleanup_rig(rig)
		return _fail("closed_lid_allowed_pour")
	if int(r_pour.get("conservation_error_mg", -1)) != 0:
		_cleanup_rig(rig)
		return _fail("closed_lid_conservation_error")

	_cleanup_rig(rig)
	_cases_passed += 1
	return true


func _case_split_pour_two_troughs_and_missed_pour() -> bool:
	var rig: Dictionary = _make_rig("bucket_split", 18.0)
	var interaction: FluidInteraction = rig["interaction"] as FluidInteraction
	var bucket: BucketController = rig["bucket"] as BucketController
	interaction.set_dry_environment()
	interaction.register_trough("trough_left", Vector3(-1.2, 0.0, -0.8), Vector3(0.0, 0.8, 0.8), 100.0, 0.0)
	interaction.register_trough("trough_right", Vector3(0.0, 0.0, -0.8), Vector3(1.2, 0.8, 0.8), 100.0, 0.0)
	interaction.register_trough("trough_far", Vector3(12.0, 0.0, 12.0), Vector3(14.0, 0.8, 14.0), 100.0, 0.0)

	# Split pour straddling X = 0.0 between trough_left and trough_right (z = -0.4 so ballistic arc lands inside z in [-0.8, 0.8]).
	var start_mg: int = interaction.get_store_mass_mg("bucket_split")
	bucket.set_pose_immediate(Vector3(0.0, 1.6, -0.4), Vector3(1.45, 0.0, 0.0))
	var r_split: Dictionary = interaction.step_bucket(bucket, 0.25)

	var left_mg: int = interaction.get_store_mass_mg("trough_left")
	var right_mg: int = interaction.get_store_mass_mg("trough_right")
	var far_mg: int = interaction.get_store_mass_mg("trough_far")
	if left_mg <= 0 or right_mg <= 0:
		_cleanup_rig(rig)
		return _fail("split_pour_did_not_fill_both_troughs: L=%d R=%d" % [left_mg, right_mg])
	if far_mg != 0:
		_cleanup_rig(rig)
		return _fail("split_pour_teleported_to_far_trough")
	if int(r_split.get("conservation_error_mg", -1)) != 0:
		_cleanup_rig(rig)
		return _fail("split_pour_conservation_error")

	# Missed pour far from all troughs -> ground_spill only, troughs unchanged.
	bucket.set_pose_immediate(Vector3(-6.0, 1.6, -6.0), Vector3(1.7, 0.0, 0.0))
	var r_miss: Dictionary = interaction.step_bucket(bucket, 0.25)
	if int(r_miss.get("outflow_to_receivers_mg", -1)) != 0 or int(r_miss.get("ground_spill_mg", 0)) <= 0:
		_cleanup_rig(rig)
		return _fail("missed_pour_did_not_route_to_ground_spill")
	if interaction.get_store_mass_mg("trough_left") != left_mg or interaction.get_store_mass_mg("trough_right") != right_mg:
		_cleanup_rig(rig)
		return _fail("missed_pour_mutated_troughs")
	if interaction.get_store_mass_mg("bucket_split") + left_mg + right_mg + interaction.get_total_ground_spill_mg() != start_mg:
		_cleanup_rig(rig)
		return _fail("split_and_missed_pour_total_mass_mismatch")

	_cleanup_rig(rig)
	_cases_passed += 1
	return true


func _case_rain_catch_and_breach_leak() -> bool:
	# 1. Rain catch open upright > 0, closed == 0, inverted == 0.
	var rig_r: Dictionary = _make_rig("bucket_rain", 0.0)
	var inter_r: FluidInteraction = rig_r["interaction"] as FluidInteraction
	var buck_r: BucketController = rig_r["bucket"] as BucketController
	inter_r.set_dry_environment(0.015, "water")

	buck_r.set_pose_immediate(Vector3(0.0, 1.0, 0.0), Vector3.ZERO)
	var rec_open: Dictionary = inter_r.step_bucket(buck_r, 1.0)
	if int(rec_open.get("inflow_mg", 0)) <= 0:
		_cleanup_rig(rig_r)
		return _fail("open_upright_rain_catch_failed")

	buck_r.set_lid_closed(true)
	var rec_closed: Dictionary = inter_r.step_bucket(buck_r, 1.0)
	if int(rec_closed.get("inflow_mg", -1)) != 0:
		_cleanup_rig(rig_r)
		return _fail("closed_lid_caught_rain")

	# 2. Broken bottom breach leak while upright and lid closed!
	buck_r.set_breach_area_m2(0.002)
	var before_leak_mg: int = inter_r.get_store_mass_mg("bucket_rain")
	var rec_leak: Dictionary = inter_r.step_bucket(buck_r, 0.5)
	if int(rec_leak.get("ground_spill_mg", 0)) <= 0:
		_cleanup_rig(rig_r)
		return _fail("breach_hole_did_not_leak_upright")
	if inter_r.get_store_mass_mg("bucket_rain") + int(rec_leak.get("ground_spill_mg", 0)) != before_leak_mg:
		_cleanup_rig(rig_r)
		return _fail("breach_leak_mass_not_conserved")
	if int(rec_leak.get("conservation_error_mg", -1)) != 0:
		_cleanup_rig(rig_r)
		return _fail("breach_leak_conservation_error")

	_cleanup_rig(rig_r)
	_cases_passed += 1
	return true
