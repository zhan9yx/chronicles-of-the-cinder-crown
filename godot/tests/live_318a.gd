extends SceneTree

## Live Integration Acceptance Test (`M`) for Wave W318 Seat 318A:
## Exercises real input action flow, settings/audio/HUD consumption,
## seamless multi-room streaming transitions, multiplayer_tbd refusal,
## and back-to-back session lifecycles with zero callback leakage.

var _failures: Array[String] = []
var _case_count: int = 0
var _started: bool = false
var _hud_events: int = 0
var _late_hits: int = 0


func _process(_delta: float) -> bool:
	if _started:
		return true
	_started = true
	_run_live_checks()
	if _failures.is_empty():
		print("PASS live_318a %d" % _case_count)
		quit(0)
	else:
		for msg: String in _failures:
			push_error("FAIL live_318a: " + msg)
			print("FAIL live_318a: " + msg)
		quit(1)
	return true


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)


func _on_hud_updated(_snap: Dictionary) -> void:
	_hud_events += 1


func _on_late_event(_name: String, _payload: Dictionary) -> void:
	_late_hits += 1


func _run_live_checks() -> void:
	_case_count += 1
	var packed: PackedScene = load("res://scenes/seed_game.tscn") as PackedScene
	_assert(packed != null, "seed_game.tscn must load")
	var game: SeedGame = packed.instantiate() as SeedGame
	root.add_child(game)
	game.hud_updated.connect(_on_hud_updated)

	# Session 1: full interactive loop with real inputs, audio, settings, and multi-room transitions
	game.enter_title()
	game.apply_settings({"quality_tier": "Medium", "subtitles": true, "has_local_model": false, "offline": true})
	var audio: Dictionary = game.set_audio_levels(0.9, 0.5, 0.75)
	_assert(absf(float(audio.get("master", 0.0)) - 0.9) < 0.001, "master audio level must update")

	_assert(bool(game.create_or_load_save("new", "live_slot_1", {}).get("ok", false)), "Session 1 create must pass")
	_assert(bool(game.authorize_session({"profile_id": "live_player"}).get("ok", false)), "Session 1 auth must pass")
	_assert(bool(game.enter_region("greyharbor", "harbor_square").get("ok", false)), "enter harbor_square")
	_assert(bool(game.select_character("char_lyra", "petite").get("ok", false)), "select character")

	for act: String in ["move_forward", "interact", "toggle_journal", "attack_primary", "pause_menu"]:
		_assert(bool(game.handle_input_action(act).get("ok", false)), "input action %s must register" % act)
	_assert(game.input_log.size() == 5, "all 5 input actions must be recorded")

	# Seamless multi-room transitions
	_assert(bool(game.stream_to_room("greyharbor", "guild_hall").get("ok", false)), "stream to guild_hall")
	_assert(bool(game.stream_to_room("deepwell", "deepwell_gate").get("ok", false)), "stream to deepwell_gate")

	game.interact_with_world("npc_warden", "Gate Watch", "Keep your lantern lit.")
	game.run_combat_encounter("enc_gate_ambush", false)
	game.settle_encounter("rcpt_live_1", 250, 90)
	game.save_checkpoint("live_slot_1")

	var snap: Dictionary = game.get_hud_snapshot()
	_assert(str(snap.get("room_id", "")) == "deepwell_gate", "HUD must reflect latest room_id")
	_assert(int(snap.get("combat_receipts", 0)) == 1, "HUD must reflect settled combat receipt")
	_assert(int(snap.get("journal_count", 0)) == 1, "HUD must reflect journal entry")
	_assert(_hud_events > 0, "HUD updates must be emitted and consumed")

	# Multiplayer TBD refusal during live session
	var mp: Dictionary = game.enter_multiplayer()
	_assert(str(mp.get("reason", "")) == "multiplayer_tbd", "live multiplayer probe must return multiplayer_tbd")

	# Register callback and release Session 1
	var old_token: int = game.composition.register_session_callback("s1_cb", _on_late_event)
	game.exit_session()
	_assert(game.composition.notify_session_callback("stale", {}, old_token) == 0, "released session 1 callback must not fire")
	_assert(_late_hits == 0, "zero late callback hits")

	# Session 2: fresh load after clean release must succeed without stale state
	_case_count += 1
	_assert(bool(game.create_or_load_save("load", "live_slot_1", {}).get("ok", false)), "Session 2 load must pass after clean release")
	_assert(bool(game.enter_region("greyharbor", "harbor_square").get("ok", false)), "Session 2 region entry must pass")
	game.exit_session()

	root.remove_child(game)
	game.free()
