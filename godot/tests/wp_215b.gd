extends SceneTree

## H-level headless verification harness for Seat 215B (M2 Wave 215).
## Verifies:
## 1. All 32 semantic material presets (including IDs 30=eye_cornea, 31=eyelid_skin, 32=skin_living).
## 2. Multi-state surface channels (wetness, snow, heat, frost, char, emissive, slime) & stained glass.
## 3. RTX 30 quality tier switching (Low, Medium, High, Ultra) across all pooled materials.
## 4. STRICT ZERO PER-FRAME MATERIAL ALLOCATION across 120 state-update frames.
## 5. KineticBinding dry waterwheel invariant (drive_torque = 0 stays at 0.0 rad/s, spin decays to 0).
## 6. KineticBinding powered waterwheel accelerates against load and accumulates exact signed work.
## 7. KineticBinding explicitly rejects decorative_time_curve on physical mechanisms.
## 8. KineticBinding sluice gate limit_rad clamping & decorative unpowered isolation.
## 9. SurfaceLibrary clean shutdown with 0 pooled materials remaining.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = true
	if ok:
		ok = _case_semantic_presets_and_turn24_ids()
	if ok:
		ok = _case_multi_state_and_glass_channels()
	if ok:
		ok = _case_quality_tier_switching()
	if ok:
		ok = _case_zero_allocation_120_frames()
	if ok:
		ok = _case_kinetic_dry_waterwheel_invariant()
	if ok:
		ok = _case_kinetic_powered_waterwheel_work()
	if ok:
		ok = _case_kinetic_rejects_decorative_time_curve()
	if ok:
		ok = _case_kinetic_sluice_limits_and_decorative_isolation()
	if ok:
		ok = _case_clean_shutdown()

	if ok:
		print("PASS 215b %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL 215b %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _case_semantic_presets_and_turn24_ids() -> bool:
	var lib := SurfaceLibrary.new()
	lib.initialize(true)

	var ids: PackedInt32Array = lib.get_all_semantic_ids()
	if ids.size() != 32:
		return _fail("semantic_id_count_mismatch_%d" % ids.size())

	for sid: int in ids:
		var mat: ShaderMaterial = lib.get_semantic_material(sid)
		if mat == null:
			return _fail("semantic_material_null_%d" % sid)
		if sid == 17:
			if mat.shader != lib.get_glass_shader():
				return _fail("semantic_glass_shader_mismatch")
		else:
			if mat.shader != lib.get_surface_shader():
				return _fail("semantic_surface_shader_mismatch_%d" % sid)
			var mat_sid: int = int(mat.get_shader_parameter("semantic_material_id"))
			if mat_sid != sid:
				return _fail("semantic_id_param_mismatch_%d_%d" % [sid, mat_sid])

	# Verify Turn 24 living eye/eyelid/skin IDs explicitly.
	var eye_mat: ShaderMaterial = lib.get_semantic_material(30)
	var eyelid_mat: ShaderMaterial = lib.get_semantic_material(31)
	var skin_mat: ShaderMaterial = lib.get_semantic_material(32)
	if int(eye_mat.get_shader_parameter("semantic_material_id")) != 30:
		return _fail("id30_eye_cornea_mismatch")
	if int(eyelid_mat.get_shader_parameter("semantic_material_id")) != 31:
		return _fail("id31_eyelid_skin_mismatch")
	if int(skin_mat.get_shader_parameter("semantic_material_id")) != 32:
		return _fail("id32_skin_living_mismatch")

	lib.update_surface_state(30, {
		"eye_blink_closed": 0.25,
		"eye_pupil_dilation": 0.80,
		"eye_night_glow": 0.45,
		"eye_catchlight_gain": 1.15,
	})
	if absf(float(eye_mat.get_shader_parameter("eye_blink_closed")) - 0.25) > 1e-4:
		return _fail("eye_blink_param_not_updated")
	if absf(float(eye_mat.get_shader_parameter("eye_pupil_dilation")) - 0.80) > 1e-4:
		return _fail("eye_pupil_param_not_updated")

	lib.shutdown()
	_cases_passed += 1
	return true


func _case_multi_state_and_glass_channels() -> bool:
	var lib := SurfaceLibrary.new()
	lib.initialize(true)

	var stone: ShaderMaterial = lib.update_surface_state("stone", {
		"wetness_01": 0.85,
		"snow_cover_01": 0.40,
		"heat_glow_01": 0.65,
		"frost_01": 0.30,
		"char_01": 0.50,
		"emissive_01": 1.25,
		"emissive_color": Color(0.95, 0.45, 0.15, 1.0),
		"slime_01": 0.70,
	})
	if absf(float(stone.get_shader_parameter("wetness_01")) - 0.85) > 1e-4:
		return _fail("wetness_not_applied")
	if absf(float(stone.get_shader_parameter("snow_cover_01")) - 0.40) > 1e-4:
		return _fail("snow_not_applied")
	if absf(float(stone.get_shader_parameter("heat_glow_01")) - 0.65) > 1e-4:
		return _fail("heat_glow_not_applied")
	if absf(float(stone.get_shader_parameter("frost_01")) - 0.30) > 1e-4:
		return _fail("frost_not_applied")
	if absf(float(stone.get_shader_parameter("char_01")) - 0.50) > 1e-4:
		return _fail("char_not_applied")
	if absf(float(stone.get_shader_parameter("emissive_01")) - 1.25) > 1e-4:
		return _fail("emissive_not_applied")
	if absf(float(stone.get_shader_parameter("slime_01")) - 0.70) > 1e-4:
		return _fail("slime_not_applied")

	var glass: ShaderMaterial = lib.get_glass_material("stained_glass")
	if glass == null or glass.shader != lib.get_glass_shader():
		return _fail("stained_glass_shader_not_bound")
	lib.update_surface_state("stained_glass", {
		"thickness_m": 0.14,
		"ior": 1.62,
		"frost_01": 0.25,
	})
	if absf(float(glass.get_shader_parameter("thickness_m")) - 0.14) > 1e-4:
		return _fail("glass_thickness_not_updated")
	if absf(float(glass.get_shader_parameter("ior")) - 1.62) > 1e-4:
		return _fail("glass_ior_not_updated")

	lib.shutdown()
	_cases_passed += 1
	return true


func _case_quality_tier_switching() -> bool:
	var lib := SurfaceLibrary.new()
	lib.initialize(true)
	var alloc_before: int = lib.get_allocation_count()

	var tier_map: Dictionary = {
		"Low": SurfaceLibrary.TIER_LOW,
		"Medium": SurfaceLibrary.TIER_MEDIUM,
		"High": SurfaceLibrary.TIER_HIGH,
		"Ultra": SurfaceLibrary.TIER_ULTRA,
	}
	var stone: ShaderMaterial = lib.get_material("stone")
	var glass: ShaderMaterial = lib.get_glass_material("stained_glass")
	var eye: ShaderMaterial = lib.get_semantic_material(30)

	for tier_name: Variant in tier_map.keys():
		var expected_int: int = int(tier_map[tier_name])
		var applied: int = lib.set_quality_tier(String(tier_name))
		if applied != expected_int:
			return _fail("tier_return_mismatch_%s_%d" % [String(tier_name), applied])
		if int(stone.get_shader_parameter("quality_tier")) != expected_int:
			return _fail("stone_tier_mismatch_%s" % String(tier_name))
		if int(glass.get_shader_parameter("quality_tier")) != expected_int:
			return _fail("glass_tier_mismatch_%s" % String(tier_name))
		if int(eye.get_shader_parameter("quality_tier")) != expected_int:
			return _fail("eye_tier_mismatch_%s" % String(tier_name))

	if lib.get_allocation_count() != alloc_before:
		return _fail("tier_switch_allocated_materials")

	lib.shutdown()
	_cases_passed += 1
	return true


func _case_zero_allocation_120_frames() -> bool:
	var lib := SurfaceLibrary.new()
	lib.initialize(true)

	# Snapshot allocation count after prewarm.
	var alloc_before: int = lib.get_allocation_count()
	if alloc_before <= 0:
		return _fail("prewarm_did_not_allocate_pool")

	var tiers: Array[String] = ["Low", "Medium", "High", "Ultra"]
	for frame_idx: int in range(120):
		var t: float = float(frame_idx) / 119.0
		lib.update_surface_state("stone", {
			"wetness_01": t,
			"snow_cover_01": 1.0 - t,
			"frost_01": t * 0.5,
		})
		lib.update_surface_state("heated_iron", {
			"heat_glow_01": t,
			"char_01": t * 0.3,
		})
		lib.update_surface_state("slime", {
			"slime_01": 0.5 + 0.5 * t,
		})
		lib.update_surface_state("stained_glass", {
			"wetness_01": t,
			"frost_01": (1.0 - t) * 0.2,
		})
		lib.update_surface_state(30, {
			"eye_blink_closed": 1.0 if (frame_idx % 40 == 0) else 0.0,
			"eye_pupil_dilation": 0.3 + 0.6 * t,
		})
		if frame_idx % 30 == 0:
			lib.set_quality_tier(tiers[(frame_idx / 30) % tiers.size()])

	var alloc_after: int = lib.get_allocation_count()
	if alloc_after != alloc_before:
		return _fail("per_frame_allocation_detected_%d_vs_%d" % [alloc_before, alloc_after])

	lib.shutdown()
	_cases_passed += 1
	return true


func _case_kinetic_dry_waterwheel_invariant() -> bool:
	var wheel := KineticBinding.new(KineticBinding.MechanismKind.HYDRO_WATERWHEEL, 18.0, 4.0, 0.3)
	var axis := Vector3(0.0, 0.0, 1.0)
	var pivot := Vector3.ZERO
	var unbounded := Vector2(-INF, INF)

	# Dry waterwheel: 0 drive torque across 60 steps must remain strictly 0.0 rad/s and 0.0 J.
	for _i: int in range(60):
		var out: Dictionary = wheel.drive(axis, pivot, unbounded, 2.0, {
			"kind": "hydro_torque",
			"drive_torque_nm": 0.0,
			"stream_connected": false,
		}, 1.0 / 60.0)
		if absf(float(out["angular_velocity_rad_s"])) > 1e-7:
			return _fail("dry_waterwheel_nonzero_omega_%f" % float(out["angular_velocity_rad_s"]))
		if absf(float(out["work_joules"])) > 1e-7:
			return _fail("dry_waterwheel_nonzero_work")

	# Spin up briefly with real hydro torque, then cut stream and confirm damping decays to 0.0.
	for _i: int in range(20):
		wheel.drive(axis, pivot, unbounded, 0.0, {
			"kind": "hydro_torque",
			"drive_torque_nm": 80.0,
			"stream_connected": true,
		}, 1.0 / 60.0)
	if wheel.angular_velocity_rad_s <= 0.1:
		return _fail("waterwheel_failed_to_spin_up")

	for _i: int in range(900):
		wheel.drive(axis, pivot, unbounded, 0.0, {
			"kind": "hydro_torque",
			"drive_torque_nm": 0.0,
			"stream_connected": false,
		}, 1.0 / 60.0)
	if absf(wheel.angular_velocity_rad_s) > 1e-3:
		return _fail("unpowered_waterwheel_did_not_decay_%f" % wheel.angular_velocity_rad_s)

	_cases_passed += 1
	return true


func _case_kinetic_powered_waterwheel_work() -> bool:
	var wheel := KineticBinding.new(KineticBinding.MechanismKind.HYDRO_WATERWHEEL, 16.0, 2.5, 0.25)
	var axis := Vector3(0.0, 0.0, 1.0)
	var pivot := Vector3(2.0, 1.0, 0.0)
	var unbounded := Vector2(-INF, INF)
	var load_nm: float = 12.0
	var drive_nm: float = 75.0
	var manual_work_sum: float = 0.0

	for _i: int in range(90):
		var out: Dictionary = wheel.drive(axis, pivot, unbounded, load_nm, {
			"kind": "hydro_torque",
			"drive_torque_nm": drive_nm,
			"stream_connected": true,
		}, 1.0 / 60.0)
		manual_work_sum += drive_nm * float(out["delta_angle_rad"])

	if wheel.angular_velocity_rad_s <= 1.0:
		return _fail("powered_waterwheel_omega_too_low_%f" % wheel.angular_velocity_rad_s)
	if wheel.work_joules <= 10.0:
		return _fail("powered_waterwheel_work_too_low_%f" % wheel.work_joules)
	if wheel.load_work_joules <= 1.0:
		return _fail("powered_waterwheel_load_work_too_low_%f" % wheel.load_work_joules)
	if absf(wheel.work_joules - manual_work_sum) > 1e-4:
		return _fail("signed_work_accounting_mismatch_%f_vs_%f" % [wheel.work_joules, manual_work_sum])

	_cases_passed += 1
	return true


func _case_kinetic_rejects_decorative_time_curve() -> bool:
	var wheel := KineticBinding.new(KineticBinding.MechanismKind.HYDRO_WATERWHEEL, 18.0, 3.0, 0.2)
	var axis := Vector3(0.0, 0.0, 1.0)
	var pivot := Vector3.ZERO
	var unbounded := Vector2(-INF, INF)

	var out: Dictionary = wheel.drive(axis, pivot, unbounded, 0.0, {
		"kind": "decorative_time_curve",
		"drive_torque_nm": 250.0,
		"amplitude_rad": 1.0,
		"frequency_hz": 1.0,
	}, 1.0 / 60.0)

	if not bool(out["rejected_fake_drive"]):
		return _fail("fake_decorative_curve_was_not_rejected")
	if wheel.rejected_fake_drive_count != 1:
		return _fail("rejected_fake_drive_count_mismatch_%d" % wheel.rejected_fake_drive_count)
	if absf(wheel.angular_velocity_rad_s) > 1e-7 or absf(wheel.angle_rad) > 1e-7:
		return _fail("rejected_fake_drive_mutated_wheel_state")

	_cases_passed += 1
	return true


func _case_kinetic_sluice_limits_and_decorative_isolation() -> bool:
	# Sluice gate with strict [0.0, 1.2] rad limits.
	var gate := KineticBinding.new(KineticBinding.MechanismKind.SLUICE_GATE, 8.0, 2.0, 0.2)
	var limits := Vector2(0.0, 1.2)
	var hit_upper: bool = false
	for _i: int in range(180):
		var g_out: Dictionary = gate.drive(Vector3(1.0, 0.0, 0.0), Vector3.ZERO, limits, 1.0, {
			"kind": "manual_lever_torque",
			"drive_torque_nm": 45.0,
		}, 1.0 / 60.0)
		if bool(g_out["hit_limit"]):
			hit_upper = true
		if gate.angle_rad < limits.x - 1e-5 or gate.angle_rad > limits.y + 1e-5:
			return _fail("sluice_gate_exceeded_limits_%f" % gate.angle_rad)

	if not hit_upper or absf(gate.angle_rad - limits.y) > 1e-4:
		return _fail("sluice_gate_did_not_clamp_at_upper_limit")
	if absf(gate.angular_velocity_rad_s) > 1e-5:
		return _fail("sluice_gate_velocity_not_zeroed_at_limit")

	# Decorative unpowered prop is isolated from physical mechanisms and reports 0 mechanical work.
	var pennant := KineticBinding.new(KineticBinding.MechanismKind.DECORATIVE_UNPOWERED)
	var dec_out: Dictionary = pennant.drive(Vector3(0.0, 1.0, 0.0), Vector3.ZERO, Vector2(-0.5, 0.5), 5.0, {
		"kind": "decorative_time_curve",
		"amplitude_rad": 0.15,
		"frequency_hz": 0.8,
	}, 0.1)
	if bool(dec_out["is_physical"]):
		return _fail("decorative_prop_marked_physical")
	if bool(dec_out["rejected_fake_drive"]):
		return _fail("decorative_prop_should_allow_unpowered_sway")
	if absf(float(dec_out["work_joules"])) > 1e-7 or absf(float(dec_out["load_work_joules"])) > 1e-7:
		return _fail("decorative_prop_reported_physical_work")

	_cases_passed += 1
	return true


func _case_clean_shutdown() -> bool:
	var lib := SurfaceLibrary.new()
	lib.initialize(true)
	if lib.get_pool_size() < 32:
		return _fail("pool_size_before_shutdown_too_small")
	var stats: Dictionary = lib.shutdown()
	if not bool(stats.get("shutdown_complete", false)):
		return _fail("shutdown_not_complete")
	if lib.get_pool_size() != 0:
		return _fail("pool_not_empty_after_shutdown_%d" % lib.get_pool_size())
	_cases_passed += 1
	return true
