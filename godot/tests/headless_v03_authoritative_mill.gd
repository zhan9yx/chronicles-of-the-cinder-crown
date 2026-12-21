extends SceneTree

## V03-N Headless Verification: Authoritative Rust Hydro-Mill Mechanical Work,
## PowerLedger Conservation, Bucket/StoneTrough Accounting, Atomic Quest Receipt,
## and Bit-Exact F5/F9 Snapshot/Restore Digest Verification.
##
## Run strictly via:
##   godot --headless --path godot --script res://tests/headless_v03_authoritative_mill.gd

var _has_run: bool = false
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_run_all_checks()
	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	_expect(orphan_delta == 0, "Zero orphan node leaks (delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS headless_v03_authoritative_mill checks=%d orphan_delta=%d" % [_checks_passed, orphan_delta])
		quit(0)
	else:
		for f: String in _failures:
			printerr("FAIL: ", f)
		printerr("FAIL headless_v03_authoritative_mill passed=%d failed=%d" % [_checks_passed, _failures.size()])
		quit(1)
	return false


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)


func _run_all_checks() -> void:
	_expect(ClassDB.class_exists(&"SeedRuntimeNode"), "SeedRuntimeNode GDExtension class must be loaded")
	if not ClassDB.class_exists(&"SeedRuntimeNode"):
		return

	var rt: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
	_expect(rt != null, "SeedRuntimeNode instantiated cleanly")
	if rt == null:
		return

	var required_methods: PackedStringArray = PackedStringArray([
		"mill_set_sluice",
		"mill_step_physics",
		"mill_bucket_scoop",
		"mill_bucket_pour_trough",
		"mill_accept_contract",
		"mill_settle_contract",
		"mill_get_state_json",
		"mill_restore_state_json",
		"mill_get_digest",
		"mill_set_shaft_locked",
		"mill_query_state",
	])
	for mname: String in required_methods:
		_expect(rt.has_method(mname), "SeedRuntimeNode exposes method " + mname)

	# 1. Verify clean initial state (sluice closed, 0 RPM, 0 J, 0 flour, empty bucket/trough, Stage 0)
	var init_state: Dictionary = rt.call("mill_query_state") as Dictionary
	_expect(bool(init_state.get("ok", false)), "Initial mill_query_state ok == true")
	_expect(is_zero_approx(float(init_state.get("sluice_aperture", -1.0))), "Initial sluice_aperture == 0.0")
	_expect(is_zero_approx(float(init_state.get("discharge_m3s", -1.0))), "Initial discharge_m3s == 0.0")
	_expect(is_zero_approx(float(init_state.get("wheel_rpm", -1.0))), "Initial wheel_rpm == 0.0")
	_expect(is_zero_approx(float(init_state.get("mechanical_power_w", -1.0))), "Initial mechanical_power_w == 0.0")
	_expect(is_zero_approx(float(init_state.get("accumulated_j", -1.0))), "Initial accumulated_j == 0.0")
	_expect(int(init_state.get("flour_sacks", -1)) == 0, "Initial flour_sacks == 0")
	_expect(is_zero_approx(float(init_state.get("bucket_liters", -1.0))), "Initial bucket_liters == 0.0")
	_expect(is_zero_approx(float(init_state.get("trough_liters", -1.0))), "Initial trough_liters == 0.0")
	_expect(int(init_state.get("required_power_per_sack_j", 0)) == 36, "Authoritative required_power_per_sack_j == 36")
	_expect(int(init_state.get("quest_stage", -1)) == 0, "Initial quest_stage == 0 (TalkToTomas)")
	_expect(not bool(init_state.get("ready_to_settle", true)), "Initial ready_to_settle == false")

	# 2. Premature settlement before acceptance MUST fail closed
	var settle_stage0: Dictionary = rt.call("mill_settle_contract") as Dictionary
	_expect(not bool(settle_stage0.get("ok", true)), "Premature settle at Stage 0 must return ok == false")
	_expect(str(settle_stage0.get("reason", "")) == "contract_not_accepted", "Stage 0 settle reason == contract_not_accepted")
	_expect(not str(settle_stage0.get("error", "")).is_empty(), "Stage 0 settle returns explicit error message")

	# 3. Fail-closed invalid inputs & rejected submit_command_with_id (never silent ok:true)
	var bad_sluice_neg: Dictionary = rt.call("mill_set_sluice", -0.25) as Dictionary
	_expect(not bool(bad_sluice_neg.get("ok", true)) and str(bad_sluice_neg.get("reason", "")) == "invalid_aperture", "Negative sluice aperture rejected")
	var bad_sluice_hi: Dictionary = rt.call("mill_set_sluice", 1.5) as Dictionary
	_expect(not bool(bad_sluice_hi.get("ok", true)) and str(bad_sluice_hi.get("reason", "")) == "invalid_aperture", "Aperture > 1.0 rejected")
	var bad_dt: Dictionary = rt.call("mill_step_physics", -0.1) as Dictionary
	_expect(not bool(bad_dt.get("ok", true)) and str(bad_dt.get("reason", "")) == "invalid_dt", "Negative dt_sec rejected")
	var bad_scoop: Dictionary = rt.call("mill_bucket_scoop", 0.0) as Dictionary
	_expect(not bool(bad_scoop.get("ok", true)) and str(bad_scoop.get("reason", "")) == "invalid_fluid_amount", "Zero scoop liters rejected")
	var empty_pour: Dictionary = rt.call("mill_bucket_pour_trough", 5.0) as Dictionary
	_expect(not bool(empty_pour.get("ok", true)) and str(empty_pour.get("reason", "")) == "bucket_empty", "Pouring empty bucket rejected")
	var bad_cmd_schema: Dictionary = rt.call("submit_command_with_id", "cmd_v03n_bad_schema", '{"kind":"mill_set_sluice","body":{}}') as Dictionary
	_expect(not bool(bad_cmd_schema.get("ok", true)) and str(bad_cmd_schema.get("reason", "")) == "invalid_schema", "Missing aperture in submit_command_with_id rejected")
	var unknown_cmd: Dictionary = rt.call("submit_command_with_id", "cmd_v03n_unknown", '{"kind":"fabricate_free_flour","body":{}}') as Dictionary
	_expect(not bool(unknown_cmd.get("ok", true)) and not str(unknown_cmd.get("error", "")).is_empty(), "Unknown command rejected fail-closed (never silent ok:true)")

	# 4. Closed sluice & locked shaft MUST produce strictly 0 RPM, 0 W, 0 J, 0 flour
	var closed_step: Dictionary = rt.call("mill_step_physics", 2.0) as Dictionary
	_expect(bool(closed_step.get("ok", false)), "Closed sluice step ok == true")
	_expect(is_zero_approx(float(closed_step.get("wheel_rpm", -1.0))), "Closed sluice produces 0.0 RPM")
	_expect(is_zero_approx(float(closed_step.get("accumulated_j", -1.0))), "Closed sluice produces 0.0 J")
	_expect(int(closed_step.get("flour_sacks", -1)) == 0, "Closed sluice produces 0 flour sacks")

	rt.call("mill_set_shaft_locked", true)
	rt.call("mill_set_sluice", 1.0)
	var locked_step: Dictionary = rt.call("mill_step_physics", 2.0) as Dictionary
	_expect(bool(locked_step.get("ok", false)), "Locked shaft step ok == true")
	_expect(is_zero_approx(float(locked_step.get("wheel_rpm", -1.0))), "Locked shaft produces 0.0 RPM even with open sluice")
	_expect(is_zero_approx(float(locked_step.get("mechanical_power_w", -1.0))), "Locked shaft produces 0.0 W")
	_expect(is_zero_approx(float(locked_step.get("accumulated_j", -1.0))), "Locked shaft produces 0.0 J")
	_expect(int(locked_step.get("flour_sacks", -1)) == 0, "Locked shaft produces 0 flour sacks")
	_expect(float(locked_step.get("reaction_torque_nm", 0.0)) < -100.0, "Locked shaft reports negative reaction torque")
	rt.call("mill_set_shaft_locked", false)
	rt.call("mill_set_sluice", 0.0)

	# 5. Accept contract from Tomas -> Stage 1
	var accept_res: Dictionary = rt.call("mill_accept_contract") as Dictionary
	_expect(bool(accept_res.get("ok", false)), "mill_accept_contract ok == true")
	_expect(int(accept_res.get("quest_stage", -1)) == 1, "Contract enters Stage 1 (InProgress)")
	_expect(not bool(accept_res.get("ready_to_settle", true)), "Not ready to settle immediately after accept")
	var dup_accept: Dictionary = rt.call("mill_accept_contract") as Dictionary
	_expect(not bool(dup_accept.get("ok", true)) and str(dup_accept.get("reason", "")) == "already_accepted", "Duplicate accept rejects fail-closed")

	var settle_early: Dictionary = rt.call("mill_settle_contract") as Dictionary
	_expect(not bool(settle_early.get("ok", true)), "Premature settle with 0 flour and 0 L fails")
	_expect(str(settle_early.get("reason", "")) == "insufficient_flour_and_water", "Premature settle reason == insufficient_flour_and_water")

	# 6. Open sluice -> step real physics -> verify real discharge, wheel RPM, power, PowerLedger Joules, >= 2 flour sacks
	var open_res: Dictionary = rt.call("mill_set_sluice", 1.0) as Dictionary
	_expect(bool(open_res.get("ok", false)), "mill_set_sluice(1.0) ok == true")
	_expect(float(open_res.get("discharge_m3s", 0.0)) > 0.2, "Open sluice canal discharge_m3s > 0.2")

	var last_step: Dictionary = {}
	for _i: int in range(15):
		last_step = rt.call("mill_step_physics", 0.1) as Dictionary
		_expect(bool(last_step.get("ok", false)), "mill_step_physics(0.1) ok == true")

	_expect(float(last_step.get("discharge_m3s", 0.0)) > 0.2, "Live discharge_m3s > 0.2")
	_expect(float(last_step.get("wheel_rpm", 0.0)) > 15.0, "Real hydraulic wheel_rpm > 15.0")
	_expect(float(last_step.get("mechanical_power_w", 0.0)) > 100.0, "Real mechanical_power_w > 100.0")
	_expect(float(last_step.get("accumulated_j", 0.0)) >= 72.0, "Accumulated mechanical Joules >= 72.0 J")
	var milled_sacks: int = int(last_step.get("flour_sacks", 0))
	var total_milled: int = int(last_step.get("total_flour_produced", 0))
	_expect(milled_sacks >= 2, "Grinds >= 2 real flour sacks via PowerLedger (got %d)" % milled_sacks)
	_expect(int(last_step.get("power_conservation_error_j", -1)) == 0, "PowerLedger conservation error strictly 0 J")
	_expect(is_equal_approx(float(last_step.get("consumed_power_j", 0.0)), float(total_milled * 36)), "Consumed PowerLedger energy == total_flour_produced * 36 J")
	_expect(not bool(last_step.get("ready_to_settle", true)), "Not ready to settle before trough has >= 10 L")

	var settle_no_water: Dictionary = rt.call("mill_settle_contract") as Dictionary
	_expect(not bool(settle_no_water.get("ok", true)) and str(settle_no_water.get("reason", "")) == "insufficient_trough_water", "Settle without trough water rejects with insufficient_trough_water")

	# 7. Scoop & pour water in two conserved trips (6 L + 6 L = 12 L >= 10 L)
	var scoop1: Dictionary = rt.call("mill_bucket_scoop", 6.0) as Dictionary
	_expect(bool(scoop1.get("ok", false)) and is_equal_approx(float(scoop1.get("scooped_liters", 0.0)), 6.0), "Trip 1 scoop == 6.0 L")
	_expect(float(scoop1.get("mass_conservation_error_l", 1.0)) < 1.0e-6, "Fluid mass conserved after scoop 1")

	var pour1: Dictionary = rt.call("mill_bucket_pour_trough", 6.0) as Dictionary
	_expect(bool(pour1.get("ok", false)) and is_equal_approx(float(pour1.get("trough_liters", 0.0)), 6.0), "Trip 1 trough == 6.0 L")
	_expect(is_zero_approx(float(pour1.get("bucket_liters", -1.0))), "Bucket empty after pouring 6.0 L")
	_expect(int(pour1.get("quest_stage", -1)) == 1 and not bool(pour1.get("ready_to_settle", true)), "6 L < 10 L remains Stage 1")

	# Mid-quest F5/F9 cold snapshot/restore verification
	var mid_digest: String = str(rt.call("mill_get_digest"))
	var mid_snap: String = str(rt.call("mill_get_state_json"))
	_expect(mid_digest.length() == 64, "Mid-quest SHA-256 digest is 64 hex chars")
	var rt_mid: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
	_expect(rt_mid != null, "Cold mid-quest SeedRuntimeNode instantiated")
	if rt_mid != null:
		_expect(bool(rt_mid.call("mill_restore_state_json", mid_snap)), "Cold mid-quest restore succeeds")
		_expect(str(rt_mid.call("mill_get_digest")) == mid_digest, "Cold mid-quest digest matches bit-for-bit")
		var mid_q: Dictionary = rt_mid.call("mill_query_state") as Dictionary
		_expect(int(mid_q.get("flour_sacks", -1)) == milled_sacks, "Restored mid-quest flour_sacks matches")
		_expect(is_equal_approx(float(mid_q.get("trough_liters", -1.0)), 6.0), "Restored mid-quest trough_liters matches")
		rt_mid.free()

	var scoop2: Dictionary = rt.call("mill_bucket_scoop", 6.0) as Dictionary
	_expect(bool(scoop2.get("ok", false)) and is_equal_approx(float(scoop2.get("bucket_liters", 0.0)), 6.0), "Trip 2 scoop == 6.0 L")
	var pour2: Dictionary = rt.call("mill_bucket_pour_trough", 6.0) as Dictionary
	_expect(bool(pour2.get("ok", false)) and float(pour2.get("trough_liters", 0.0)) >= 10.0, "Trip 2 fills trough >= 10.0 L")
	_expect(bool(pour2.get("trough_satisfied", false)), "trough_satisfied == true")
	_expect(int(pour2.get("quest_stage", -1)) == 2, "Quest advances to Stage 2 (ReadyToDeliver)")
	_expect(bool(pour2.get("ready_to_settle", false)), "ready_to_settle == true")
	_expect(float(pour2.get("mass_conservation_error_l", 1.0)) < 1.0e-6, "Fluid mass conserved after pour 2")

	# 8. Atomic settlement succeeds ONCE; second claim rejects with reason == "already_settled"
	var settle_ok: Dictionary = rt.call("mill_settle_contract") as Dictionary
	_expect(bool(settle_ok.get("ok", false)), "First mill_settle_contract succeeds (ok == true)")
	_expect(int(settle_ok.get("quest_stage", -1)) == 3, "Quest advances to Stage 3 (Settled)")
	_expect(not bool(settle_ok.get("ready_to_settle", true)), "ready_to_settle == false after settlement")
	_expect(int(settle_ok.get("flour_sacks_delivered", 0)) == 2, "Delivered 2 real flour sacks")
	_expect(int(settle_ok.get("flour_sacks_remaining", -1)) == milled_sacks - 2, "Remaining flour sacks deducted atomically")
	_expect(int(settle_ok.get("power_consumed_j", 0)) >= 72, "Verified PowerLedger energy >= 72 J in receipt")
	_expect(float(settle_ok.get("trough_liters_verified", 0.0)) >= 10.0, "Verified trough liters >= 10.0 L in receipt")
	_expect(int(settle_ok.get("coins_awarded", 0)) == 120, "Atomic coin payout == 120")
	_expect(int(settle_ok.get("xp_awarded", 0)) == 150, "Atomic XP payout == 150")
	_expect(int(settle_ok.get("reputation_awarded", 0)) == 25, "Atomic guild reputation payout == 25")
	_expect(str(settle_ok.get("receipt_digest_sha256", "")).length() == 64, "Receipt carries 64-char SHA-256 digest")

	var settle_dup: Dictionary = rt.call("mill_settle_contract") as Dictionary
	_expect(not bool(settle_dup.get("ok", true)), "Second mill_settle_contract rejects (ok == false)")
	_expect(str(settle_dup.get("reason", "")) == "already_settled", "Second claim reason == already_settled")
	var post_state: Dictionary = rt.call("mill_query_state") as Dictionary
	_expect(int(post_state.get("player_coins", -1)) == 120, "Player coins unchanged after rejected double claim")
	_expect(int(post_state.get("player_xp", -1)) == 150, "Player XP unchanged after rejected double claim")

	var cmd_dup: Dictionary = rt.call("submit_command_with_id", "cmd_v03n_dup_settle", '{"kind":"mill_settle_contract","body":{}}') as Dictionary
	_expect(not bool(cmd_dup.get("ok", true)) and str(cmd_dup.get("reason", "")) == "already_settled", "Command-routed duplicate settle also rejects with already_settled")

	# 9. Cold F5/F9 post-settlement JSON snapshot/restore bit-exact digest & zero divergence + tamper rejection
	var snap_digest: String = str(rt.call("mill_get_digest"))
	var snap_json: String = str(rt.call("mill_get_state_json"))
	_expect(snap_digest.length() == 64, "Post-settlement SHA-256 digest is 64 hex chars")

	var rt_cold: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
	_expect(rt_cold != null, "Cold post-settlement SeedRuntimeNode instantiated")
	if rt_cold != null:
		var tampered_json: String = snap_json.replace('"player_coins":120', '"player_coins":9999')
		_expect(tampered_json != snap_json, "Tampered snapshot test payload differs from valid snapshot")
		var initial_cold_digest: String = str(rt_cold.call("mill_get_digest"))
		_expect(not bool(rt_cold.call("mill_restore_state_json", tampered_json)), "Tampered snapshot rejected fail-closed")
		_expect(str(rt_cold.call("mill_get_digest")) == initial_cold_digest, "Failed restore leaves live state untouched")

		_expect(bool(rt_cold.call("mill_restore_state_json", snap_json)), "Valid cold F5/F9 snapshot restore succeeds")
		_expect(str(rt_cold.call("mill_get_digest")) == snap_digest, "Cold F5/F9 restored digest matches bit-for-bit")
		_expect(str(rt_cold.call("mill_get_state_json")) == snap_json, "Cold F5/F9 restored state JSON matches bit-for-bit")

		var post_restore_dup: Dictionary = rt_cold.call("mill_settle_contract") as Dictionary
		_expect(not bool(post_restore_dup.get("ok", true)) and str(post_restore_dup.get("reason", "")) == "already_settled", "Post-restore duplicate claim still rejects with already_settled")

		# Zero divergence check: stepping live & restored instances by identical dt produces identical digests
		rt.call("mill_step_physics", 0.25)
		rt_cold.call("mill_step_physics", 0.25)
		_expect(str(rt.call("mill_get_digest")) == str(rt_cold.call("mill_get_digest")), "Zero divergence after identical post-restore physics step")
		rt_cold.free()

	rt.free()
