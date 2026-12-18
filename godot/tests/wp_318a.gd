extends SceneTree

## Headless Acceptance Test (`H`) for Wave W318 Seat 318A:
## Single-player full 10-stage campaign composition (good + bad branches),
## visible capability/license boundaries (no local model, offline, low quality,
## missing extension, version mismatch, multiplayer_tbd unavailable),
## single-session guard, and zero callbacks after old session release.

var _failures: Array[String] = []
var _case_count: int = 0
var _started: bool = false
var _stale_callback_hits: int = 0


func _process(_delta: float) -> bool:
	if _started:
		return true
	_started = true
	_run_all_tests()
	if _failures.is_empty():
		print("PASS 318a %d" % _case_count)
		quit(0)
	else:
		for msg: String in _failures:
			push_error("FAIL 318a: " + msg)
			print("FAIL 318a: " + msg)
		quit(1)
	return true


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)


func _on_stale_callback(_event_name: String, _payload: Dictionary) -> void:
	_stale_callback_hits += 1


func _instantiate_seed_game() -> SeedGame:
	var packed: PackedScene = load("res://scenes/seed_game.tscn") as PackedScene
	_assert(packed != null, "seed_game.tscn must load as PackedScene")
	var inst: SeedGame = packed.instantiate() as SeedGame
	_assert(inst != null, "seed_game.tscn root must instantiate SeedGame")
	root.add_child(inst)
	return inst


func _run_all_tests() -> void:
	_test_good_branch_full_lifecycle()
	_test_bad_branch_recovery_and_second_session_guard()
	_test_capability_boundaries_and_multiplayer_tbd()
	_test_zero_callbacks_after_session_release()


func _test_good_branch_full_lifecycle() -> void:
	_case_count += 1
	var game: SeedGame = _instantiate_seed_game()

	_assert(bool(game.enter_title().get("ok", false)), "Title stage must succeed")
	var create_res: Dictionary = game.create_or_load_save("new", "slot_01", {"quality_tier": "High"})
	_assert(bool(create_res.get("ok", false)), "CreateOrLoad must succeed")
	_assert(bool(game.authorize_session({"profile_id": "hero_01"}).get("ok", false)), "Authorize must succeed")
	_assert(bool(game.enter_region("greyharbor", "harbor_square").get("ok", false)), "Region stage must succeed")
	_assert(bool(game.select_character("char_kael", "standard").get("ok", false)), "Character stage must succeed")
	_assert(bool(game.interact_with_world("npc_quartermaster", "Supply Run", "Tide rises soon.").get("ok", false)), "Interact stage must succeed")
	_assert(bool(game.run_combat_encounter("enc_dock_skirmish", false).get("ok", false)), "Combat stage must succeed")
	_assert(bool(game.settle_encounter("rcpt_001", 120, 45).get("ok", false)), "Settle stage must succeed")
	var save_res: Dictionary = game.save_checkpoint("slot_01")
	_assert(bool(save_res.get("ok", false)) and int(save_res.get("save_revision", 0)) == 1, "Save stage must increment revision")

	var exit_res: Dictionary = game.exit_session()
	_assert(bool(exit_res.get("ok", false)), "Exit stage must succeed")
	_assert(int(exit_res.get("scene_remaining_callbacks", -1)) == 0, "scene callbacks must be zero on exit")
	_assert(int(exit_res.get("session_remaining_callbacks", -1)) == 0, "session callbacks must be zero on exit")

	root.remove_child(game)
	game.free()


func _test_bad_branch_recovery_and_second_session_guard() -> void:
	_case_count += 1
	var game: SeedGame = _instantiate_seed_game()
	game.enter_title()

	# Bad save schema version must be rejected cleanly
	var bad_load: Dictionary = game.create_or_load_save("load", "slot_bad", {"save_schema_version": 99})
	_assert(not bool(bad_load.get("ok", true)), "version-mismatched save must fail")
	_assert(str(bad_load.get("reason", "")) == "save_version_mismatch", "must report save_version_mismatch")
	_assert(not game.composition.session_active, "failed load must not activate session")

	# Valid session started
	var ok_load: Dictionary = game.create_or_load_save("new", "slot_02", {"save_schema_version": 1})
	_assert(bool(ok_load.get("ok", false)), "valid session must compose")

	# Attempting to embed a second session must be rejected
	var second: Dictionary = game.composition.compose_session({"session_id": "nested_illegal"})
	_assert(not bool(second.get("ok", true)), "second concurrent session must be rejected")
	_assert(str(second.get("reason", "")) == "second_session_forbidden", "must report second_session_forbidden")

	# Combat error recovery returns cleanly to Region stage
	game.enter_region("greyharbor", "guild_hall")
	var combat_err: Dictionary = game.run_combat_encounter("enc_corrupt", true)
	_assert(not bool(combat_err.get("ok", true)), "simulated combat failure must return ok=false")
	_assert(bool(combat_err.get("recovered", false)), "combat failure must recover cleanly")
	_assert(str(combat_err.get("stage", "")) == "Region", "recovery stage must be Region")

	game.exit_session()
	root.remove_child(game)
	game.free()


func _test_capability_boundaries_and_multiplayer_tbd() -> void:
	_case_count += 1
	var game: SeedGame = _instantiate_seed_game()
	game.enter_title()

	var settings_res: Dictionary = game.apply_settings({
		"quality_tier": "Low",
		"has_local_model": false,
		"offline": true,
		"gdext_available": false,
		"save_schema_version": 2,
	})
	var b: Dictionary = settings_res.get("boundaries", {})
	_assert(str(b.get("local_model", {}).get("reason", "")) == "no_local_model", "no_local_model boundary must be visible")
	_assert(bool(b.get("offline", {}).get("offline_mode", false)), "offline boundary must be visible")
	_assert(bool(b.get("quality_tier", {}).get("low_quality_notice", false)), "low_quality boundary must be visible")
	_assert(str(b.get("extension", {}).get("reason", "")) == "missing_extension", "missing_extension boundary must be visible")
	_assert(bool(b.get("save_schema", {}).get("version_mismatch", false)), "version_mismatch boundary must be visible")

	# Mandatory scope ruling: multiplayer entry returns unavailable (multiplayer_tbd)
	var mp: Dictionary = game.enter_multiplayer({"host": "127.0.0.1"})
	_assert(not bool(mp.get("ok", true)), "multiplayer entry must not succeed")
	_assert(not bool(mp.get("available", true)), "multiplayer must report available=false")
	_assert(str(mp.get("status", "")) == "unavailable", "multiplayer status must be unavailable")
	_assert(str(mp.get("reason", "")) == "multiplayer_tbd", "multiplayer reason must be multiplayer_tbd")

	root.remove_child(game)
	game.free()


func _test_zero_callbacks_after_session_release() -> void:
	_case_count += 1
	_stale_callback_hits = 0
	var game: SeedGame = _instantiate_seed_game()
	game.enter_title()
	game.create_or_load_save("new", "slot_cb", {})
	game.enter_region("greyharbor", "dock_01")

	var sess_token: int = game.composition.register_session_callback("hud_sync", _on_stale_callback)
	var zone_token: int = game.transition.register_zone_callback("room_trigger", _on_stale_callback)
	_assert(game.composition.active_callback_count() == 1, "session callback registered")
	_assert(game.transition.active_callback_count() == 1, "zone callback registered")

	game.exit_session()
	_assert(game.composition.active_callback_count() == 0, "session callbacks must be zero after release")
	_assert(game.transition.active_callback_count() == 0, "zone callbacks must be zero after release")

	# Attempt to fire late events with old tokens after release
	var fired_sess: int = game.composition.notify_session_callback("late_tick", {}, sess_token)
	var fired_zone: int = game.transition.dispatch_zone_event("late_enter", {}, zone_token)
	_assert(fired_sess == 0 and fired_zone == 0 and _stale_callback_hits == 0, "zero callbacks may fire after old session release")

	root.remove_child(game)
	game.free()
