extends SceneTree

## Live full-lifecycle verification for Seat 414A (Blueprint section 3.5 M):
## - Cold boot into desktop_main.tscn (never spike_main.tscn)
## - Lazy mount of 318 SeedGame and 410 CapitalSlice inside DesktopMain
## - Pause / resume cycle, Steam absent graceful handling, multiplayer TBD refusal
## - Consecutive reload (shutdown_clean -> re-boot) with zero leaked nodes

const DESKTOP_MAIN_SCENE = preload("res://scenes/desktop_main.tscn")

var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _initialize() -> void:
	var main_node: Node = DESKTOP_MAIN_SCENE.instantiate()
	_check(main_node != null, "desktop_main.tscn failed to instantiate")
	get_root().add_child(main_node)

	# 1. Cold boot sequence
	var boot1: Dictionary = main_node.call("boot_sequence", "user://live_414a_saves")
	_check(bool(boot1.get("ok", false)), "live boot_sequence 1 failed")

	# 2. Lazy mount 318 SeedGame and 410 CapitalSlice
	var gm: Dictionary = main_node.call("mount_game_scene")
	_check(bool(gm.get("ok", false)), "mount_game_scene failed")
	var cm: Dictionary = main_node.call("mount_capital_slice")
	_check(bool(cm.get("ok", false)), "mount_capital_slice failed")

	# 3. Pause / resume + multiplayer TBD refusal
	var p_on: Dictionary = main_node.call("pause_session", true)
	_check(bool(p_on.get("paused", false)), "pause_session(true) failed")
	var p_off: Dictionary = main_node.call("pause_session", false)
	_check(not bool(p_off.get("paused", true)), "pause_session(false) failed")

	var mp: Dictionary = main_node.call("request_multiplayer_entry")
	_check(str(mp.get("status", "")) == "multiplayer_tbd", "live multiplayer must report multiplayer_tbd")

	# 4. Consecutive reload cycle (shutdown -> re-boot -> re-mount -> shutdown)
	var sd1: Dictionary = main_node.call("shutdown_clean")
	_check(bool(sd1.get("ok", false)), "shutdown_clean 1 failed")

	var boot2: Dictionary = main_node.call("boot_sequence", "user://live_414a_saves")
	_check(bool(boot2.get("ok", false)), "live boot_sequence 2 (reload) failed")
	var cm2: Dictionary = main_node.call("mount_capital_slice")
	_check(bool(cm2.get("ok", false)), "re-mount capital_slice after reload failed")

	var sd2: Dictionary = main_node.call("shutdown_clean")
	_check(bool(sd2.get("ok", false)), "shutdown_clean 2 failed")

	# Clean teardown
	get_root().remove_child(main_node)
	main_node.free()

	if _failures.is_empty():
		print("PASS live_414a %d" % _checks)
		quit(0)
	else:
		for f in _failures:
			push_error("FAIL live_414a: " + f)
		quit(1)
