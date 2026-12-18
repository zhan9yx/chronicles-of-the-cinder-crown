extends SceneTree

## Headless Acceptance Test for M2 Wave 216 Seat 216A (Playable Physics Yard & HUD).
## Verifies single SeedRuntimeNode ownership, play_scenario() vs player keybind parity,
## all 9 interactive stations/actions, real hydro waterwheel physics (0 work when dry,
## positive signed work when wet), RTX 30 quality tier invariance, signed HUD residual
## preservation (negative and positive without max() masking), save/reload restoration,
## and clean shutdown (0 dangling jobs, 0 active voices, 0 active particles, 0 RID leaks).

var _failures: Array[String] = []
var _started: bool = false


func _process(_delta: float) -> bool:
	if _started:
		return true
	_started = true
	_run_all_tests()
	if _failures.is_empty():
		print("PASS 216a headless physics_yard_and_hud")
		quit(0)
	else:
		for msg: String in _failures:
			push_error("FAIL 216a: " + msg)
			print("FAIL 216a: " + msg)
		quit(1)
	return true


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)


func _run_all_tests() -> void:
	_test_single_runtime_ownership()
	_test_scenario_vs_keybind_parity()
	_test_all_nine_actions_and_real_hydro_physics()
	_test_quality_tier_invariance()
	_test_hud_signed_residual_preservation()
	_test_clean_shutdown_zero_leaks()


func _make_yard() -> PhysicsYard:
	var yard := PhysicsYard.new()
	root.add_child(yard)
	yard.ensure_initialized()
	return yard


func _dispose_yard(yard: PhysicsYard) -> Dictionary:
	var report: Dictionary = yard.shutdown()
	if yard.get_parent() != null:
		yard.get_parent().remove_child(yard)
	yard.free()
	return report


func _test_single_runtime_ownership() -> void:
	var yard: PhysicsYard = _make_yard()
	_assert(yard.get_runtime_owner_count() == 1, "expected exactly 1 runtime owner after init")
	var first_runtime: Node = yard.get_runtime_node()
	yard.ensure_initialized()
	_assert(yard.get_runtime_owner_count() == 1, "re-calling ensure_initialized() must keep exactly 1 runtime owner")
	_assert(yard.get_runtime_node() == first_runtime, "runtime node instance must not be recreated or duplicated")

	var report: Dictionary = _dispose_yard(yard)
	_assert(int(report.get("runtime_owners", -1)) == 0, "shutdown must release runtime owner")


func _test_scenario_vs_keybind_parity() -> void:
	var yard_auto: PhysicsYard = _make_yard()
	var auto_summary: Dictionary = yard_auto.play_scenario(42, 120)

	var yard_keys: PhysicsYard = _make_yard()
	yard_keys.reset_for_scenario(42)
	var script: Array[Dictionary] = yard_keys.get_scenario_script(42, 120)
	var by_step: Dictionary = {}
	for entry: Dictionary in script:
		var st: int = int(entry["step"])
		if not by_step.has(st):
			by_step[st] = []
		(by_step[st] as Array).append(entry)

	for i: int in range(120):
		if by_step.has(i):
			for entry: Dictionary in (by_step[i] as Array):
				var res: Dictionary = yard_keys.handle_key_action(int(entry["keycode"]))
				_assert(bool(res.get("ok", false)), "keybind action must succeed for keycode %d" % int(entry["keycode"]))
		yard_keys.step_simulation(PhysicsYard.FIXED_DT)

	var keys_summary: Dictionary = yard_keys.get_scenario_summary()
	_assert(
		str(auto_summary.get("state_hash", "")) == str(keys_summary.get("state_hash", "")),
		"play_scenario(42, 120) and keybind replay must produce identical state_hash"
	)
	_assert(
		int(auto_summary.get("measured_ledger_water_mg", -1)) == int(keys_summary.get("measured_ledger_water_mg", -2)),
		"ledger water mass must match identically between play_scenario and keybinds"
	)
	_assert(
		is_equal_approx(float(auto_summary.get("waterwheel_signed_work_j", -1.0)), float(keys_summary.get("waterwheel_signed_work_j", -2.0))),
		"waterwheel signed work must match identically between play_scenario and keybinds"
	)
	_assert(
		int(auto_summary.get("measured_ledger_water_mg", 0)) == yard_auto.get_initial_total_water_mg(),
		"water ledger must conserve 100% of initial water across full scenario"
	)

	_dispose_yard(yard_auto)
	_dispose_yard(yard_keys)


func _test_all_nine_actions_and_real_hydro_physics() -> void:
	var yard: PhysicsYard = _make_yard()
	yard.reset_for_scenario(42)
	var initial_mg: int = yard.get_initial_total_water_mg()

	# Dry waterwheel test: mill routed while sluice is closed -> 0.0 torque, 0.0 rad/s, 0.0 J work
	yard.handle_key_action(KEY_6)
	for _i: int in range(20):
		yard.step_simulation(PhysicsYard.FIXED_DT)
	var dry_snap: Dictionary = yard.get_telemetry_snapshot()
	_assert(is_zero_approx(float(dry_snap.get("waterwheel_omega_rad_s", -1.0))), "dry waterwheel must have 0.0 rad/s")
	_assert(is_zero_approx(float(dry_snap.get("waterwheel_signed_work_j", -1.0))), "dry waterwheel must do 0.0 J work")

	# Verify KineticBinding rejects decorative time curves (no fake spin)
	var binding: KineticBinding = yard.get_waterwheel_binding()
	var fake_res: Dictionary = binding.drive(
		PhysicsYard.WATERWHEEL_AXIS,
		PhysicsYard.WATERWHEEL_PIVOT,
		Vector2.ZERO,
		PhysicsYard.WATERWHEEL_LOAD_TORQUE_NM,
		{"kind": "decorative_time_curve", "drive_torque_nm": 999.0},
		PhysicsYard.FIXED_DT
	)
	_assert(bool(fake_res.get("rejected_fake_drive", false)) and not bool(fake_res.get("accepted", true)), "decorative_time_curve must be rejected by KineticBinding")

	# Action 1: Open sluice gate (KEY_1) -> wet hydro outflow spins waterwheel and does positive work
	yard.handle_key_action(KEY_1)
	for _i: int in range(30):
		yard.step_simulation(PhysicsYard.FIXED_DT)
	var wet_snap: Dictionary = yard.get_telemetry_snapshot()
	_assert(bool(wet_snap.get("sluice_open", false)), "KEY_1 must open sluice gate")
	_assert(float(wet_snap.get("waterwheel_omega_rad_s", 0.0)) > 0.0, "wet waterwheel must spin with positive omega")
	_assert(float(wet_snap.get("waterwheel_signed_work_j", 0.0)) > 0.0, "wet waterwheel must accumulate positive signed work")
	_assert(int(wet_snap.get("measured_ledger_water_mg", 0)) == initial_mg, "hydro outflow must conserve total water mg")

	# Action 2: Bucket scoop & pour (KEY_2)
	var scoop_res: Dictionary = yard.handle_key_action(KEY_2)
	_assert(str(scoop_res.get("action", "")) == "scoop" and int(scoop_res.get("transferred_mg", 0)) > 0, "KEY_2 first press must scoop water")
	_assert(yard.get_measured_ledger_water_mg() == initial_mg, "bucket scoop must conserve water mg")
	var pour_res: Dictionary = yard.handle_key_action(KEY_2)
	_assert(str(pour_res.get("action", "")) == "pour" and int(pour_res.get("transferred_mg", 0)) > 0, "KEY_2 second press must pour water back")
	_assert(yard.get_measured_ledger_water_mg() == initial_mg, "bucket pour must conserve water mg")

	# Action 3: Ignite fire (KEY_3)
	var fire_res: Dictionary = yard.handle_key_action(KEY_3)
	_assert(bool(fire_res.get("fire_lit", false)), "KEY_3 must ignite fire")

	# Action 4: Freeze ice bridge (KEY_4)
	var ice_res: Dictionary = yard.handle_key_action(KEY_4)
	_assert(bool(ice_res.get("ice_bridge_frozen", false)) and int(ice_res.get("ice_mg", 0)) > 0, "KEY_4 must freeze ice bridge from trough water")
	_assert(yard.get_measured_ledger_water_mg() == initial_mg, "freezing ice bridge must conserve total water+ice mg")

	# Action 5: Breach trough wall (KEY_5) -> bumps water_revision and drains trough
	var rev_before_breach: int = int(yard.get_telemetry_snapshot().get("water_revision", 0))
	var breach_res: Dictionary = yard.handle_key_action(KEY_5)
	_assert(bool(breach_res.get("trough_breached", false)), "KEY_5 must breach trough wall")
	_assert(int(breach_res.get("water_revision", 0)) > rev_before_breach, "breach must increment water_revision")
	for _i: int in range(10):
		yard.step_simulation(PhysicsYard.FIXED_DT)
	var breached_snap: Dictionary = yard.get_telemetry_snapshot()
	_assert(int(breached_snap.get("breach_drain_mg", 0)) > 0, "breached trough must drain water into breach ledger")
	_assert(int(breached_snap.get("measured_ledger_water_mg", 0)) == initial_mg, "breach drainage must conserve total water mg")

	# Action 7: Rebuild & seal breach (KEY_7) -> restores watertightness and bumps water_revision
	var rev_before_seal: int = int(breached_snap.get("water_revision", 0))
	var seal_res: Dictionary = yard.handle_key_action(KEY_7)
	_assert(not bool(seal_res.get("trough_breached", true)), "KEY_7 must seal trough breach")
	_assert(int(seal_res.get("water_revision", 0)) > rev_before_seal, "sealing breach must increment water_revision")

	# Action 8 & 9: Save snapshot (KEY_F5), mutate state, reload snapshot (KEY_F9) -> exact state restored
	var save_res: Dictionary = yard.handle_key_action(KEY_F5)
	_assert(bool(save_res.get("ok", false)) and int(save_res.get("save_revision", 0)) >= 1, "KEY_F5 must save snapshot")
	var saved_hash: String = yard.compute_physics_state_hash()
	var saved_work: float = float(yard.get_telemetry_snapshot().get("waterwheel_signed_work_j", 0.0))

	yard.handle_key_action(KEY_5)
	for _i: int in range(15):
		yard.step_simulation(PhysicsYard.FIXED_DT)
	_assert(yard.compute_physics_state_hash() != saved_hash, "state hash must diverge after extra ticks post-save")

	var reload_res: Dictionary = yard.handle_key_action(KEY_F9)
	_assert(bool(reload_res.get("ok", false)), "KEY_F9 must reload saved snapshot")
	_assert(yard.compute_physics_state_hash() == saved_hash, "KEY_F9 reload must restore exact physics state hash")
	_assert(is_equal_approx(float(yard.get_telemetry_snapshot().get("waterwheel_signed_work_j", -1.0)), saved_work), "KEY_F9 reload must restore exact waterwheel work")

	_dispose_yard(yard)


func _test_quality_tier_invariance() -> void:
	var baseline_yard: PhysicsYard = _make_yard()
	baseline_yard.set_quality_tier("High")
	var baseline: Dictionary = baseline_yard.play_scenario(42, 120)
	var baseline_hash: String = str(baseline.get("state_hash", ""))
	var baseline_mass: int = int(baseline.get("measured_ledger_water_mg", -1))
	var baseline_work: float = float(baseline.get("waterwheel_signed_work_j", -1.0))

	for tier: String in ["Low", "Medium", "High", "Ultra"]:
		var yard: PhysicsYard = _make_yard()
		var applied: String = yard.set_quality_tier(tier)
		_assert(applied == tier, "set_quality_tier must apply %s" % tier)
		var res: Dictionary = yard.play_scenario(42, 120)
		_assert(str(res.get("state_hash", "")) == baseline_hash, "RTX 30 tier %s must not drift physics state_hash" % tier)
		_assert(int(res.get("measured_ledger_water_mg", -2)) == baseline_mass, "RTX 30 tier %s must not drift water mass" % tier)
		_assert(is_equal_approx(float(res.get("waterwheel_signed_work_j", -2.0)), baseline_work), "RTX 30 tier %s must not drift waterwheel work" % tier)
		_assert(yard.get_water_optics().get_physics_mutation_count() == 0, "WaterOptics must report 0 physics mutations on tier %s" % tier)
		_dispose_yard(yard)

	# Mid-scenario KEY_F2 cycling must also remain strictly physics-invariant
	var cycle_yard: PhysicsYard = _make_yard()
	cycle_yard.set_quality_tier("Low")
	cycle_yard.play_scenario(42, 60)
	var pre_hash: String = cycle_yard.compute_physics_state_hash()
	for _k: int in range(4):
		cycle_yard.handle_key_action(KEY_F2)
		_assert(cycle_yard.compute_physics_state_hash() == pre_hash, "KEY_F2 quality cycle must not alter physics hash")

	_dispose_yard(cycle_yard)
	_dispose_yard(baseline_yard)


func _test_hud_signed_residual_preservation() -> void:
	var hud := PhysicsHud.new()
	root.add_child(hud)

	# Negative signed residual: solver < ledger (-375 mg)
	hud.update_telemetry({
		"measured_ledger_water_mg": 600_000_000,
		"solver_estimated_water_mg": 599_999_625,
		"waterwheel_omega_rad_s": 1.25,
		"waterwheel_signed_work_j": 42.5,
		"quality_tier": "Medium",
		"pending_jobs": 0,
		"active_particles": 12,
		"active_voices": 2,
		"save_revision": 3,
	})
	var neg_metrics: Dictionary = hud.get_displayed_metrics()
	_assert(int(neg_metrics.get("conservation_residual_mg", 0)) == -375, "HUD must preserve negative residual -375 without max() masking")
	_assert(hud.get_residual_label_text().find("-375") != -1, "HUD label must display negative residual -375")

	# Positive signed residual: solver > ledger (+420 mg)
	hud.update_telemetry({
		"measured_ledger_water_mg": 600_000_000,
		"solver_estimated_water_mg": 600_000_420,
		"quality_tier": "Ultra",
	})
	var pos_metrics: Dictionary = hud.get_displayed_metrics()
	_assert(int(pos_metrics.get("conservation_residual_mg", 0)) == 420, "HUD must preserve positive residual +420")
	_assert(hud.get_residual_label_text().find("+420") != -1, "HUD label must display positive residual +420")

	root.remove_child(hud)
	hud.free()


func _test_clean_shutdown_zero_leaks() -> void:
	var yard: PhysicsYard = _make_yard()
	yard.play_scenario(42, 120)
	var report: Dictionary = _dispose_yard(yard)
	_assert(bool(report.get("shutdown_complete", false)), "shutdown must report shutdown_complete=true")
	_assert(int(report.get("pending_jobs", -1)) == 0, "shutdown must leave 0 dangling jobs")
	_assert(int(report.get("active_voices", -1)) == 0, "shutdown must leave 0 active voices")
	_assert(int(report.get("active_particles", -1)) == 0, "shutdown must leave 0 active particles")
	_assert(int(report.get("tracked_rids", -1)) == 0, "shutdown must leave 0 RID leaks")
	_assert(int(report.get("runtime_owners", -1)) == 0, "shutdown must leave 0 runtime owners")
