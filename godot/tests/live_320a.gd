extends SceneTree

var _failures: Array[String] = []


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)
		push_error("FAIL live_320a: " + msg)


func _parse_case_arg() -> String:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	for i in range(args.size()):
		if args[i] == "--case" and i + 1 < args.size():
			return args[i + 1]
	return "320a"


func _initialize() -> void:
	var case_name: String = _parse_case_arg()
	var scene: PackedScene = load("res://scenes/campaign_check.tscn")
	_assert(scene != null, "campaign_check.tscn must load for case " + case_name)
	if scene == null:
		quit(1)
		return

	var check_root: Node = scene.instantiate()
	get_root().add_child(check_root)

	# Live Check 1: Keyboard campaign playthrough with high-contrast + colorblind markers
	var kb: Dictionary = check_root.run_route("route_ember_watch", "keyboard", {
		"access_options": {
			"high_contrast": true,
			"subtitles_enabled": true,
			"font_scale": 1.3,
			"colorblind_preset": "protanopia",
			"colorblind_markers": true,
			"rumble_enabled": true,
			"reduced_motion": false,
			"camera_shake_enabled": true,
		},
	})
	_assert(bool(kb.get("ok", false)), "live keyboard campaign playthrough must pass")

	# Live Check 2: Gamepad campaign playthrough + menu recovery on both devices
	var pad: Dictionary = check_root.run_route("route_ember_watch", "gamepad", {
		"access_options": {
			"reduced_motion": true,
			"camera_shake_enabled": true,
			"rumble_enabled": false,
		},
	})
	_assert(bool(pad.get("ok", false)), "live gamepad campaign playthrough must pass")
	_assert(not bool(pad.get("access_snapshot", {}).get("effective_camera_shake", true)), "reduced_motion disables camera shake in live run")
	_assert(bool(pad.get("menu_recovery", {}).get("keyboard", {}).get("menu_opened", false)), "live keyboard menu recovery")
	_assert(bool(pad.get("menu_recovery", {}).get("gamepad", {}).get("menu_opened", false)), "live gamepad menu recovery")

	# Live Check 3: Anti-cheat & locale ID invariance
	_assert(bool(check_root.request_console_spawn("relic_crown", 1).get("rejected", false)), "live console spawn rejected")
	_assert(bool(check_root.request_stage_skip("reload").get("rejected", false)), "live stage skip rejected")
	_assert(bool(kb.get("locale_check", {}).get("canonical_ids_unchanged", false)), "live locale switch keeps canonical IDs")

	# Live Check 4: Multi-cycle reload leak observation
	var leak: Dictionary = check_root.observe_reload_leaks("route_ember_watch", "gamepad", 5)
	_assert(bool(leak.get("ok", false)), "live 5-cycle reload leak check must pass")
	_assert(int(leak.get("leak_delta_nodes", -1)) == 0, "live zero node leaks")
	_assert(int(leak.get("max_remaining_callbacks", -1)) == 0, "live zero remaining callbacks")

	check_root.free()

	if _failures.is_empty():
		print("PASS live_320a 4")
		quit(0)
	else:
		print("FAIL live_320a " + str(_failures.size()))
		quit(1)
