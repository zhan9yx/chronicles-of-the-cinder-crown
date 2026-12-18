extends SceneTree

var _failures: Array[String] = []


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)
		push_error("FAIL 320a: " + msg)


func _initialize() -> void:
	var scene: PackedScene = load("res://scenes/campaign_check.tscn")
	_assert(scene != null, "campaign_check.tscn must load")
	if scene == null:
		quit(1)
		return

	var check_root: Node = scene.instantiate()
	get_root().add_child(check_root)

	# Case 1: Full continuous playthrough via keyboard production input
	var kb_report: Dictionary = check_root.run_route("route_ember_watch", "keyboard")
	_assert(bool(kb_report.get("ok", false)), "keyboard route must succeed")
	_assert(kb_report.get("stages_completed", []) == ["tutorial", "quest", "daily_life", "rally", "combat", "reload"], "all 6 stages must run in order")
	_assert(int(kb_report.get("console_spawns_used", -1)) == 0, "zero console spawns used")
	_assert(int(kb_report.get("forced_skips_used", -1)) == 0, "zero forced skips used")
	_assert(int(kb_report.get("production_input_count", 0)) >= 8, "production input trace must be populated")
	_assert(str(kb_report.get("multiplayer_status", "")) == "tbd_non_p0", "multiplayer must remain TBD non-P0")

	# Case 2: Full continuous playthrough via gamepad production input + menu recovery
	var pad_report: Dictionary = check_root.run_route("route_ember_watch", "gamepad")
	_assert(bool(pad_report.get("ok", false)), "gamepad route must succeed")
	var menu_rec: Dictionary = pad_report.get("menu_recovery", {})
	_assert(bool(menu_rec.get("keyboard", {}).get("menu_opened", false)), "keyboard must recover menu")
	_assert(bool(menu_rec.get("gamepad", {}).get("menu_opened", false)), "gamepad must recover menu")

	# Case 3: Counterexamples (console spawn forbidden, forced skip forbidden, binding conflict, bad preset)
	var spawn_refusal: Dictionary = check_root.request_console_spawn("cinder_blade", 1)
	_assert(not bool(spawn_refusal.get("ok", true)) and bool(spawn_refusal.get("rejected", false)), "console spawn must be rejected")
	var skip_refusal: Dictionary = check_root.request_stage_skip("combat")
	_assert(not bool(skip_refusal.get("ok", true)) and bool(skip_refusal.get("rejected", false)), "forced stage skip must be rejected")

	var opts: Node = check_root.get_access_options()
	var conflict_res: Dictionary = opts.rebind_action("keyboard", "interact", "W")
	_assert(not bool(conflict_res.get("ok", true)) and str(conflict_res.get("reason", "")) == "binding_conflict", "rebind conflict must be rejected")
	var bad_preset: Dictionary = opts.apply_options({"colorblind_preset": "invalid_mode"})
	_assert(not bool(bad_preset.get("ok", true)), "invalid colorblind preset must be rejected")

	# Case 4: Accessibility options + locale switching preserves canonical IDs
	var acc_res: Dictionary = opts.apply_options({
		"high_contrast": true,
		"subtitles_enabled": true,
		"font_scale": 1.8,
		"subtitle_scale": 1.4,
		"colorblind_preset": "tritanopia",
		"colorblind_markers": true,
		"rumble_enabled": false,
		"reduced_motion": true,
		"camera_shake_enabled": true,
	})
	_assert(bool(acc_res.get("ok", false)), "valid accessibility options must apply")
	_assert(is_equal_approx(float(opts.font_scale), 1.5), "font_scale must clamp at 1.5")
	_assert(not opts.effective_camera_shake(), "reduced_motion must suppress camera shake")
	_assert(is_equal_approx(opts.effective_rumble_strength(), 0.0), "disabled rumble must yield 0.0 strength")
	var marker: Dictionary = opts.marker_for_faction("enemy")
	_assert(str(marker.get("shape", "")) == "diamond_stripe", "colorblind marker shape must activate")

	var ids_before: Dictionary = {"route_id": "route_ember_watch", "quest_id": "quest_ember_beacon"}
	opts.set_locale("en-US")
	var en_label: String = opts.localize_label("quest_ember_beacon")
	opts.set_locale("ja-JP")
	var ja_label: String = opts.localize_label("quest_ember_beacon")
	opts.set_locale("zh-CN")
	var zh_label: String = opts.localize_label("quest_ember_beacon")
	_assert(en_label != zh_label and ja_label != en_label, "localized labels must change across locales")
	var id_inv: Dictionary = opts.verify_canonical_ids_unchanged(ids_before, {"route_id": "route_ember_watch", "quest_id": "quest_ember_beacon"})
	_assert(bool(id_inv.get("ok", false)), "canonical IDs must remain unchanged across locale switches")

	# Case 5: Long-run reload leak observation
	var leak_report: Dictionary = check_root.observe_reload_leaks("route_ember_watch", "keyboard", 4)
	_assert(bool(leak_report.get("ok", false)), "reload leak soak must pass")
	_assert(int(leak_report.get("leak_delta_nodes", -1)) == 0, "zero leaked nodes across reloads")
	_assert(int(leak_report.get("max_remaining_callbacks", -1)) == 0, "zero remaining callbacks across reloads")

	check_root.free()

	if _failures.is_empty():
		print("PASS 320a 5")
		quit(0)
	else:
		print("FAIL 320a " + str(_failures.size()))
		quit(1)
