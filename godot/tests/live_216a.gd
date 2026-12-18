extends SceneTree

## Live Scene Acceptance Test for M2 Wave 216 Seat 216A (Playable Physics Yard & HUD).
## Supports `-- --case 216a` CLI flag, loads `res://scenes/physics_yard.tscn`, verifies
## single SeedRuntimeNode ownership, play_scenario(42, 120) vs keybind replay parity,
## dry vs wet waterwheel physics, RTX 30 quality tier invariance, signed HUD residual
## preservation, save/reload restoration, and clean shutdown with 0 dangling jobs,
## 0 active voices, and 0 RID leaks.

var _case_name: String = "216a"
var _failures: Array[String] = []
var _started: bool = false


func _initialize() -> void:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	for i: int in range(args.size()):
		if args[i] == "--case" and i + 1 < args.size():
			_case_name = args[i + 1].strip_edges().to_lower()
		elif args[i].begins_with("--case="):
			_case_name = args[i].substr(7).strip_edges().to_lower()


func _process(_delta: float) -> bool:
	if _started:
		return true
	_started = true
	_run_live_case()
	if _failures.is_empty():
		print("PASS live_216a case=%s" % _case_name)
		quit(0)
	else:
		for msg: String in _failures:
			push_error("FAIL live_216a: " + msg)
			print("FAIL live_216a: " + msg)
		quit(1)
	return true


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)


func _run_live_case() -> void:
	var initial_root_children: int = root.get_child_count()
	var packed: Resource = load("res://scenes/physics_yard.tscn")
	_assert(packed is PackedScene, "res://scenes/physics_yard.tscn must load as PackedScene")
	if not (packed is PackedScene):
		return

	var instance: Node = (packed as PackedScene).instantiate()
	_assert(instance is PhysicsYard, "physics_yard.tscn root must be PhysicsYard")
	if not (instance is PhysicsYard):
		if instance != null:
			instance.free()
		return

	var yard: PhysicsYard = instance as PhysicsYard
	root.add_child(yard)
	yard.ensure_initialized()

	# Verify required scene nodes exist
	_assert(yard.get_node_or_null("SunLight") is DirectionalLight3D, "scene must contain SunLight DirectionalLight3D")
	_assert(yard.get_node_or_null("WorldEnvironment") is WorldEnvironment, "scene must contain WorldEnvironment")
	_assert(yard.get_node_or_null("YardCamera") is Camera3D, "scene must contain YardCamera Camera3D")
	_assert(yard.get_node_or_null("Stations/WaterwheelStation/WheelRotor") is Node3D, "scene must contain WaterwheelStation/WheelRotor")
	_assert(yard.get_node_or_null("HudLayer/PhysicsHud") is PhysicsHud, "scene must contain HudLayer/PhysicsHud")
	_assert(yard.get_runtime_owner_count() == 1, "live scene must own exactly 1 SeedRuntimeNode owner")

	# Dry waterwheel check before opening sluice
	yard.reset_for_scenario(42)
	yard.handle_key_action(KEY_6)
	for _i: int in range(12):
		yard.step_simulation(PhysicsYard.FIXED_DT)
	var dry_snap: Dictionary = yard.get_telemetry_snapshot()
	_assert(is_zero_approx(float(dry_snap.get("waterwheel_omega_rad_s", -1.0))), "live dry waterwheel omega must be 0.0")
	_assert(is_zero_approx(float(dry_snap.get("waterwheel_signed_work_j", -1.0))), "live dry waterwheel work must be 0.0")

	# Run automated scenario(42, 120)
	var auto_summary: Dictionary = yard.play_scenario(42, 120)
	_assert(float(auto_summary.get("waterwheel_signed_work_j", 0.0)) > 0.0, "live scenario must accumulate positive wet waterwheel work")
	_assert(int(auto_summary.get("measured_ledger_water_mg", 0)) == yard.get_initial_total_water_mg(), "live scenario must conserve 100% water mg")

	# Replay via keybinds and assert exact parity
	yard.reset_for_scenario(42)
	var script: Array[Dictionary] = yard.get_scenario_script(42, 120)
	var by_step: Dictionary = {}
	for entry: Dictionary in script:
		var st: int = int(entry["step"])
		if not by_step.has(st):
			by_step[st] = []
		(by_step[st] as Array).append(entry)
	for i: int in range(120):
		if by_step.has(i):
			for entry: Dictionary in (by_step[i] as Array):
				yard.handle_key_action(int(entry["keycode"]))
		yard.step_simulation(PhysicsYard.FIXED_DT)
	var keys_summary: Dictionary = yard.get_scenario_summary()
	_assert(str(auto_summary.get("state_hash", "")) == str(keys_summary.get("state_hash", "")), "live play_scenario and keybinds must produce identical state_hash")

	# RTX 30 quality tier switch invariance
	var pre_tier_hash: String = yard.compute_physics_state_hash()
	for tier: String in ["Low", "Medium", "High", "Ultra"]:
		yard.set_quality_tier(tier)
		_assert(yard.compute_physics_state_hash() == pre_tier_hash, "live RTX 30 tier %s switch must not mutate physics" % tier)

	# Save & reload restoration
	yard.handle_key_action(KEY_F5)
	var saved_hash: String = yard.compute_physics_state_hash()
	yard.handle_key_action(KEY_5)
	for _i: int in range(10):
		yard.step_simulation(PhysicsYard.FIXED_DT)
	yard.handle_key_action(KEY_F9)
	_assert(yard.compute_physics_state_hash() == saved_hash, "live KEY_F5/KEY_F9 must restore exact physics state")

	# HUD signed residual preservation (negative & positive without max() masking)
	var hud: PhysicsHud = yard.get_hud()
	_assert(hud != null, "live yard must expose PhysicsHud")
	if hud != null:
		hud.update_telemetry({
			"measured_ledger_water_mg": 600_000_000,
			"solver_estimated_water_mg": 599_999_500,
		})
		_assert(int(hud.get_displayed_metrics().get("conservation_residual_mg", 0)) == -500, "live HUD must preserve negative residual -500")
		hud.update_telemetry({
			"measured_ledger_water_mg": 600_000_000,
			"solver_estimated_water_mg": 600_000_250,
		})
		_assert(int(hud.get_displayed_metrics().get("conservation_residual_mg", 0)) == 250, "live HUD must preserve positive residual +250")

	# Clean shutdown & zero leaks
	var report: Dictionary = yard.shutdown()
	root.remove_child(yard)
	yard.free()

	_assert(bool(report.get("shutdown_complete", false)), "live shutdown must complete cleanly")
	_assert(int(report.get("pending_jobs", -1)) == 0, "live shutdown must leave 0 dangling jobs")
	_assert(int(report.get("active_voices", -1)) == 0, "live shutdown must leave 0 active voices")
	_assert(int(report.get("active_particles", -1)) == 0, "live shutdown must leave 0 active particles")
	_assert(int(report.get("tracked_rids", -1)) == 0, "live shutdown must leave 0 RID leaks")
	_assert(root.get_child_count() == initial_root_children, "live test must restore exact root child count")
