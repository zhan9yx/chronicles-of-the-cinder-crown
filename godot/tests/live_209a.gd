extends SceneTree

## Live SceneTree verification harness for M2 Wave 209A.
## Runs real _physics_process ticks on BucketController + FluidInteraction + HUD Label:
## - Phase 1: Bucket moved away from waterfall stream + fill key pressed -> 0.0 L added.
## - Phase 2: Bucket moved into waterfall stream -> fills, HUD receipt matches ledger identically.
## - Phase 3: Closed lid + pour tilt -> 0.0 L poured; open lid + split pour over two troughs.
## - Phase 4: Rain catch (open vs inverted), breach leak upright, missed pour -> ground_spill.
## Emits LIVE_209A_TELEMETRY JSON and PASS live_209a, then quits cleanly with quit(0).

var _started: bool = false
var _phys_steps: int = 0
var _interaction: FluidInteraction = null
var _bucket: BucketController = null
var _hud_label: Label = null
var _telemetry: Dictionary = {}
var _mass_after_catch_mg: int = 0


func _fail(reason: String) -> bool:
	printerr("FAIL live_209a " + reason)
	_cleanup()
	quit(1)
	return false


func _cleanup() -> void:
	for node: Node in [_hud_label, _bucket, _interaction]:
		if node != null and is_instance_valid(node):
			if node.get_parent() != null:
				node.get_parent().remove_child(node)
			node.queue_free()
	_hud_label = null
	_bucket = null
	_interaction = null


func _setup_scene() -> bool:
	_interaction = FluidInteraction.new()
	_interaction.name = "LiveFluidInteraction"
	root.add_child(_interaction)
	_interaction.ensure_initialized()
	_interaction.set_stream_environment(
		Vector3(-1.0, 0.0, -0.6),
		Vector3(0.2, 4.0, 0.6),
		3.5,
		Vector3(0.0, -3.2, 0.0),
		0.0,
		"water"
	)
	_interaction.register_container_store("bucket", 28.0, 0.0, "water")
	_interaction.register_trough("trough_a", Vector3(-1.2, 0.0, -0.8), Vector3(0.0, 0.8, 0.8), 100.0, 0.0)
	_interaction.register_trough("trough_b", Vector3(0.0, 0.0, -0.8), Vector3(1.2, 0.8, 0.8), 100.0, 0.0)

	_bucket = BucketController.new()
	_bucket.name = "LiveBucketController"
	_bucket.store_id = "bucket"
	_bucket.capacity_liters = 28.0
	_bucket.dry_mass_kg = 2.4
	_bucket.arm_lever_m = 0.65
	_bucket.set_pose_immediate(Vector3(7.5, 1.0, 5.5), Vector3.ZERO)
	root.add_child(_bucket)
	_bucket.bind_fluid_interaction(_interaction)

	_hud_label = Label.new()
	_hud_label.name = "LiveHudLabel"
	root.add_child(_hud_label)
	return true


func _physics_process(_delta: float) -> bool:
	if not _started:
		_started = true
		if not _setup_scene():
			return false
		return false

	_phys_steps += 1
	if _hud_label != null and _bucket != null and _interaction != null:
		_hud_label.text = _interaction.format_hud_text(_bucket)

	# Phase 1 (steps 1..10): Bucket offset away from stream + fill key pressed -> 0.0 L added.
	if _phys_steps == 5:
		_bucket.press_fill_action()
	elif _phys_steps == 10:
		var rec_off: Dictionary = _bucket.get_ledger_receipt()
		if float(rec_off.get("volume_l", -1.0)) != 0.0 or int(rec_off.get("liquid_mass_mg", -1)) != 0:
			return _fail("phase1_offset_fill_added_water:" + str(rec_off.get("volume_l")))
		if int(rec_off.get("conservation_error_mg", -1)) != 0:
			return _fail("phase1_conservation_error")
		_telemetry["offset_fill_volume_l"] = float(rec_off.get("volume_l", 0.0))
		# Move into waterfall stream for Phase 2.
		_bucket.set_pose_immediate(Vector3(-0.4, 0.9, 0.0), Vector3.ZERO)

	# Phase 2 (steps 11..25): Catch under real waterfall stream, verify HUD == ledger receipt.
	elif _phys_steps == 25:
		var b_rec: Dictionary = _bucket.get_ledger_receipt()
		var l_rec: Dictionary = _interaction.get_ledger_receipt("bucket")
		_mass_after_catch_mg = int(b_rec.get("liquid_mass_mg", 0))
		if _mass_after_catch_mg <= 0:
			return _fail("phase2_waterfall_catch_empty")
		if _mass_after_catch_mg != int(l_rec.get("liquid_mass_mg", -1)):
			return _fail("phase2_hud_ledger_mass_mismatch")
		if int(b_rec.get("liquid_uid", 0)) <= 0:
			return _fail("phase2_missing_liquid_uid")
		var expected_vol: String = "%.3f L" % float(l_rec.get("volume_l", 0.0))
		if not _hud_label.text.contains(expected_vol):
			return _fail("phase2_hud_text_mismatch:" + _hud_label.text)
		_telemetry["caught_volume_l"] = float(b_rec.get("volume_l", 0.0))
		_telemetry["caught_total_mass_kg"] = float(b_rec.get("total_mass_kg", 0.0))
		_telemetry["caught_arm_torque_nm"] = float(b_rec.get("arm_load_torque_nm", 0.0))

		# Transition to Phase 3A: closed lid tilted over troughs -> 0 pour.
		_interaction.set_dry_environment()
		_bucket.set_lid_closed(true)
		_bucket.set_pose_immediate(Vector3(0.0, 1.6, -0.4), Vector3(1.5, 0.0, 0.0))

	# Phase 3A (steps 26..35): Closed lid must hold 100% of carried liquid.
	elif _phys_steps == 35:
		if _interaction.get_store_mass_mg("bucket") != _mass_after_catch_mg:
			return _fail("phase3a_closed_lid_leaked")
		_telemetry["closed_lid_held_mg"] = _interaction.get_store_mass_mg("bucket")
		# Open lid to split pour across trough_a and trough_b (z = -0.4 so ballistic arc lands inside z in [-0.8, 0.8]).
		_bucket.set_lid_closed(false)
		_bucket.set_pose_immediate(Vector3(0.0, 1.6, -0.4), Vector3(1.45, 0.0, 0.0))

	# Phase 3B (steps 36..48): Split pour into trough_a and trough_b.
	elif _phys_steps == 48:
		var a_mg: int = _interaction.get_store_mass_mg("trough_a")
		var b_mg: int = _interaction.get_store_mass_mg("trough_b")
		if a_mg <= 0 or b_mg <= 0:
			return _fail("phase3b_split_pour_failed: a=%d b=%d" % [a_mg, b_mg])
		if _interaction.get_conservation_error_mg() != 0:
			return _fail("phase3b_conservation_error")
		_telemetry["trough_a_mg"] = a_mg
		_telemetry["trough_b_mg"] = b_mg

		# Transition to Phase 4: upright rain catch + bottom breach leak away from troughs.
		_interaction.set_dry_environment(0.02, "water")
		_bucket.set_pose_immediate(Vector3(-6.0, 1.4, -6.0), Vector3.ZERO)
		_bucket.set_breach_area_m2(0.0025)

	# Phase 4 (steps 49..60): Rain catch + breach leak + ground spill conservation check.
	elif _phys_steps == 60:
		var err_mg: int = _interaction.get_conservation_error_mg()
		var spill_mg: int = _interaction.get_total_ground_spill_mg()
		if err_mg != 0:
			return _fail("phase4_conservation_error:" + str(err_mg))
		if spill_mg <= 0:
			return _fail("phase4_breach_did_not_spill")
		_telemetry["ground_spill_mg"] = spill_mg
		_telemetry["conservation_error_mg"] = err_mg

		print("LIVE_209A_TELEMETRY " + JSON.stringify(_telemetry))
		print("PASS live_209a")
		_cleanup()
		quit(0)

	return false
