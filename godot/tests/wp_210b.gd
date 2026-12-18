extends SceneTree

## H-level headless verification harness for Seat 210B (M2 Wave 210).
## Verifies:
## 1. WaterLighting.project_caustics returns strictly 0.0 on dry/non-water receivers,
##    at night (light_dir.y <= 0 or intensity == 0), and under roof occlusion (occlusion == 0).
## 2. WaterLighting.project_caustics returns positive, energy-conserving caustics on sunlit
##    unoccluded wet riverbed, with Jacobian focusing and Beer-Lambert depth attenuation.
## 3. Underwater Snell's window TIR critical angle (~48.6 deg) and volumetric scattering.
## 4. SubmersionController state transitions, 0.06m hysteresis anti-chatter, underwater audio
##    low-pass filter, breath drain/recovery, and waterline meniscus blend.
## 5. MPM-to-SWE seam wave-crest continuity.
## 6. Disabling optics (tier = "off") leaves water ledger/mass 100% unchanged.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = true
	if ok:
		ok = _case_caustics_zero_invariants()
	if ok:
		ok = _case_caustics_sunlit_wet_energy_conservation()
	if ok:
		ok = _case_snell_window_and_scattering()
	if ok:
		ok = _case_submersion_hysteresis_audio_and_breath()
	if ok:
		ok = _case_seam_wave_crest_continuity()
	if ok:
		ok = _case_optics_off_leaves_water_ledger_unchanged()

	if ok:
		print("PASS 210b %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL 210b %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _case_caustics_zero_invariants() -> bool:
	var wl := WaterLighting.new()
	wl.set_optics_tier("high")

	var surface: Dictionary = {
		"normal": Vector3(0.08, 0.99, -0.05).normalized(),
		"d_normal_dx": Vector3(-0.35, 0.0, 0.0),
		"d_normal_dz": Vector3(0.0, 0.0, -0.35),
		"ior": 1.333,
	}
	var sunlit: Dictionary = {
		"direction": Vector3(0.25, 0.88, 0.15).normalized(),
		"intensity": 1.0,
		"color": Color(1.0, 0.98, 0.95),
	}

	# 1) Dry / non-water receivers under full sun -> strictly 0.0
	var dry_receivers: Array = [
		{"id": "dry_both", "water_depth": 0.0, "wet_mask": 0.0, "occlusion": 1.0},
		{"id": "dry_depth_zero", "water_depth": 0.0, "wet_mask": 1.0, "occlusion": 1.0},
		{"id": "dry_mask_zero", "water_depth": 1.5, "wet_mask": 0.0, "occlusion": 1.0},
	]
	var dry_out: Dictionary = wl.project_caustics(surface, sunlit, dry_receivers)
	for item: Dictionary in (dry_out["results"] as Array):
		if float(item["intensity"]) != 0.0 or (item["rgb"] as Vector3) != Vector3.ZERO:
			return _fail("dry_receiver_non_zero_" + str(item["id"]))

	# 2) Nighttime (sun below horizon, horizon y==0, or zero intensity) -> strictly 0.0
	var wet_receiver: Array = [
		{"id": "wet_bed", "water_depth": 1.2, "wet_mask": 1.0, "occlusion": 1.0},
	]
	var night_lights: Array = [
		{"direction": Vector3(0.2, -0.35, 0.1).normalized(), "intensity": 1.0, "color": Color.WHITE},
		{"direction": Vector3(1.0, 0.0, 0.0), "intensity": 1.0, "color": Color.WHITE},
		{"direction": Vector3(0.0, 1.0, 0.0), "intensity": 0.0, "color": Color.WHITE},
	]
	for idx: int in range(night_lights.size()):
		var night_out: Dictionary = wl.project_caustics(surface, night_lights[idx] as Dictionary, wet_receiver)
		var r0: Dictionary = (night_out["results"] as Array)[0] as Dictionary
		if float(r0["intensity"]) != 0.0 or (r0["rgb"] as Vector3) != Vector3.ZERO:
			return _fail("night_caustics_non_zero_%d" % idx)

	# 3) Roof / bridge / solid shadow occlusion -> strictly 0.0
	var occluded_receivers: Array = [
		{"id": "under_roof", "water_depth": 1.4, "wet_mask": 1.0, "occlusion": 0.0},
		{"id": "under_bridge", "water_depth": 2.2, "wet_mask": 1.0, "occlusion": 0.00005},
	]
	var occ_out: Dictionary = wl.project_caustics(surface, sunlit, occluded_receivers)
	for item: Dictionary in (occ_out["results"] as Array):
		if float(item["intensity"]) != 0.0 or (item["rgb"] as Vector3) != Vector3.ZERO:
			return _fail("occluded_receiver_non_zero_" + str(item["id"]))

	_cases_passed += 1
	return true


func _case_caustics_sunlit_wet_energy_conservation() -> bool:
	var wl := WaterLighting.new()
	wl.set_optics_tier("high")

	var sunlit: Dictionary = {
		"direction": Vector3(0.15, 0.95, 0.1).normalized(),
		"intensity": 1.0,
		"color": Color(1.0, 1.0, 1.0),
	}
	var flat_surface: Dictionary = {
		"normal": Vector3.UP,
		"d_normal_dx": Vector3.ZERO,
		"d_normal_dz": Vector3.ZERO,
		"ior": 1.333,
	}
	var focusing_surface: Dictionary = {
		"normal": Vector3.UP,
		"d_normal_dx": Vector3(0.42, 0.0, 0.0),
		"d_normal_dz": Vector3(0.0, 0.0, 0.42),
		"ior": 1.333,
	}
	var receivers: Array = [
		{"id": "shallow_bed", "water_depth": 0.8, "wet_mask": 1.0, "occlusion": 1.0},
		{"id": "deep_bed", "water_depth": 4.5, "wet_mask": 1.0, "occlusion": 1.0},
	]

	var flat_out: Dictionary = wl.project_caustics(flat_surface, sunlit, receivers)
	var flat_shallow: Dictionary = (flat_out["results"] as Array)[0] as Dictionary
	var flat_deep: Dictionary = (flat_out["results"] as Array)[1] as Dictionary

	if float(flat_shallow["intensity"]) <= 0.0:
		return _fail("sunlit_wet_flat_intensity_not_positive")
	if absf(float(flat_shallow["jacobian_det"]) - 1.0) > 1e-3:
		return _fail("flat_surface_jacobian_not_unity")
	if absf(float(flat_shallow["convergence"]) - 1.0) > 1e-3:
		return _fail("flat_surface_convergence_not_unity")
	if float(flat_deep["intensity"]) >= float(flat_shallow["intensity"]):
		return _fail("beer_lambert_depth_attenuation_failed")

	var focus_out: Dictionary = wl.project_caustics(focusing_surface, sunlit, [receivers[0]])
	var focus_shallow: Dictionary = (focus_out["results"] as Array)[0] as Dictionary
	var max_gain: float = float(wl.get_tier_config("high")["max_caustic_gain"])
	if float(focus_shallow["convergence"]) <= 1.0:
		return _fail("focusing_wave_did_not_converge")
	if float(focus_shallow["convergence"]) > max_gain + 1e-5:
		return _fail("caustic_convergence_exceeded_energy_clamp")

	# Verify UBO packing size matches std140 layout
	var ubo: PackedByteArray = wl.pack_caustics_ubo(16, 16, sunlit)
	if ubo.size() != WaterLighting.CAUSTICS_UBO_BYTES:
		return _fail("caustics_ubo_size_mismatch")

	_cases_passed += 1
	return true


func _case_snell_window_and_scattering() -> bool:
	# Looking straight up from underwater (0 deg) -> inside Snell's window
	var up_eval: Dictionary = WaterLighting.evaluate_snell_window(Vector3.UP, Vector3.DOWN, 1.333)
	if absf(float(up_eval["critical_angle_deg"]) - 48.6061) > 0.15:
		return _fail("snell_critical_angle_mismatch")
	if not bool(up_eval["inside_window"]):
		return _fail("straight_up_should_be_inside_snell_window")
	if float(up_eval["tir_factor"]) > 0.05:
		return _fail("straight_up_should_not_have_tir")

	# Looking at 65 deg from vertical -> total internal reflection outside Snell's window
	var grazing_rad: float = deg_to_rad(65.0)
	var grazing_dir := Vector3(sin(grazing_rad), cos(grazing_rad), 0.0).normalized()
	var tir_eval: Dictionary = WaterLighting.evaluate_snell_window(grazing_dir, Vector3.DOWN, 1.333)
	if bool(tir_eval["inside_window"]):
		return _fail("grazing_angle_should_be_outside_snell_window")
	if float(tir_eval["tir_factor"]) < 0.95:
		return _fail("grazing_angle_should_trigger_tir")

	# Volumetric scattering transmittance decreases with distance
	var s_near: Dictionary = WaterLighting.evaluate_volumetric_scattering(1.0, Color(0.8, 0.8, 0.8))
	var s_far: Dictionary = WaterLighting.evaluate_volumetric_scattering(8.0, Color(0.8, 0.8, 0.8))
	if float(s_far["transmittance"]) >= float(s_near["transmittance"]):
		return _fail("volumetric_scattering_transmittance_not_monotonic")

	_cases_passed += 1
	return true


func _case_submersion_hysteresis_audio_and_breath() -> bool:
	var sub := SubmersionController.new()
	if absf(sub.get_hysteresis_deadband_m() - 0.06) > 1e-5:
		return _fail("default_hysteresis_deadband_not_0_06m")

	# Start well above water
	var r_above: Dictionary = sub.update(1.5, 0.0, 0.016)
	if int(r_above["state"]) != SubmersionController.SubmersionState.ABOVE_WATER:
		return _fail("initial_state_not_above_water")
	if bool(r_above["audio_lowpass_active"]):
		return _fail("audio_lowpass_should_be_off_above_water")

	# Enter waterline
	var r_line: Dictionary = sub.update(0.02, 0.0, 0.016)
	if int(r_line["state"]) != SubmersionController.SubmersionState.WATERLINE:
		return _fail("failed_to_enter_waterline")
	if float(r_line["meniscus_blend"]) <= 0.5:
		return _fail("meniscus_blend_too_low_at_waterline")

	# Wave chatter test: oscillate water_y by +/- 0.05m around 0.0m while in WATERLINE
	var transitions_before_chatter: int = sub.get_transition_count()
	for step: int in range(20):
		var wave_y: float = 0.05 * sin(float(step) * 0.9)
		sub.update(0.02, wave_y, 0.016)
	if sub.get_transition_count() != transitions_before_chatter:
		return _fail("hysteresis_failed_wave_chatter_detected")

	# Submerge deeply below deadband
	var r_sub: Dictionary = sub.update(-0.35, 0.0, 0.5)
	if int(r_sub["state"]) != SubmersionController.SubmersionState.SUBMERGED:
		return _fail("failed_to_enter_submerged")
	if not bool(r_sub["audio_lowpass_active"]):
		return _fail("underwater_audio_lowpass_not_active")

	# Drain breath for 3 seconds underwater
	var breath_before_drain: float = sub.get_breath_seconds()
	for _s: int in range(30):
		sub.update(-0.5, 0.0, 0.1)
	var breath_after_drain: float = sub.get_breath_seconds()
	if breath_after_drain >= breath_before_drain - 2.5:
		return _fail("breath_did_not_drain_while_submerged")
	if float(sub.get_audio_filter_state()["cutoff_hz"]) >= 1000.0:
		return _fail("underwater_lowpass_cutoff_did_not_converge")

	# Return above water and verify breath recovers
	for _s: int in range(15):
		sub.update(0.5, 0.0, 0.1)
	if sub.get_state() != SubmersionController.SubmersionState.ABOVE_WATER:
		return _fail("failed_to_return_above_water")
	if sub.get_breath_seconds() <= breath_after_drain:
		return _fail("breath_did_not_recover_above_water")

	_cases_passed += 1
	return true


func _case_seam_wave_crest_continuity() -> bool:
	var seam_x: float = 10.0
	var blend_w: float = 1.5
	var mpm_h: float = 1.20
	var mpm_p: float = 0.60
	var swe_h: float = 1.24
	var swe_p: float = 1.10

	var at_seam: Dictionary = WaterLighting.evaluate_seam_wave_continuity(
		seam_x, seam_x, blend_w, mpm_h, mpm_p, swe_h, swe_p
	)
	var expected_mpm_crest: float = mpm_h + sin(mpm_p) * 0.045
	if absf(float(at_seam["height"]) - expected_mpm_crest) > 1e-5:
		return _fail("seam_height_discontinuity_at_boundary")

	var prev_h: float = float(at_seam["height"])
	for step: int in range(1, 31):
		var x: float = seam_x + float(step) * (blend_w / 30.0)
		var cur: Dictionary = WaterLighting.evaluate_seam_wave_continuity(
			x, seam_x, blend_w, mpm_h, mpm_p, swe_h, swe_p
		)
		var cur_h: float = float(cur["height"])
		if absf(cur_h - prev_h) > 0.02:
			return _fail("seam_wave_step_jump_too_large")
		prev_h = cur_h

	_cases_passed += 1
	return true


func _case_optics_off_leaves_water_ledger_unchanged() -> bool:
	var water_ledger: Dictionary = {
		"mass_mg": 125000000,
		"volume_l": 125.0,
		"active_particles": 4096,
		"surface_height_y": 0.45,
		"water_depth": 1.6,
	}
	var before_snap: Dictionary = WaterLighting.snapshot_water_ledger_readonly(water_ledger)

	var wl := WaterLighting.new()
	if not wl.set_optics_tier("off"):
		return _fail("failed_to_set_optics_tier_off")
	if wl.should_dispatch_caustics():
		return _fail("optics_off_should_skip_dispatch")
	if wl.compute_dispatch_groups(64, 64) != Vector3i.ZERO:
		return _fail("optics_off_dispatch_groups_not_zero")

	var sunlit: Dictionary = {
		"direction": Vector3(0.0, 1.0, 0.0),
		"intensity": 1.0,
		"color": Color.WHITE,
	}
	var out_off: Dictionary = wl.project_caustics({}, sunlit, [
		{"id": "wet_bed", "water_depth": 1.6, "wet_mask": 1.0, "occlusion": 1.0},
	])
	if bool(out_off["dispatched"]) or float((out_off["results"] as Array)[0]["intensity"]) != 0.0:
		return _fail("optics_off_must_emit_zero_caustics")

	var sub := SubmersionController.new()
	sub.set_optics_enabled(false)
	sub.set_audio_filter_enabled(false)
	sub.update(0.1, 0.45, 0.016, water_ledger)

	if water_ledger != before_snap:
		return _fail("optics_or_submersion_toggle_mutated_water_ledger")

	_cases_passed += 1
	return true
