extends SceneTree

## Headless Acceptance Test for M3 Wave 301 Seat 301A (Launch Gate, Play Controls & Session Frame).
## Verifies:
## - launch_menu.tscn loads cleanly with SessionFrame, PlayControls, and UI controls
## - Default-off toggles (Multiplayer, Local Model, Experimental all false)
## - Mode transitions, missing character, missing capability, preflight failure preserving old session
## - Duplicate input rejection, stale-frame/wrong-epoch rejection, immediate queue cancellation
## - One-shot finish(frame_id, epoch) and double-finish AlreadyFinished rejection
## - RTX 30 quality tier switching (Low/Medium/High/Ultra) preserves session epoch and world

var _failures: Array[String] = []
var _started: bool = false


func _process(_delta: float) -> bool:
	if _started:
		return true
	_started = true
	_run_all_tests()
	if _failures.is_empty():
		print("PASS 301a headless launch_gate_and_session_frame")
		quit(0)
	else:
		for msg: String in _failures:
			push_error("FAIL 301a: " + msg)
			print("FAIL 301a: " + msg)
		quit(1)
	return true


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)


func _run_all_tests() -> void:
	_test_launch_menu_scene_and_default_off_toggles()
	_test_session_frame_gates_and_preservation()
	_test_play_controls_permissions_and_cancellation()
	_test_quality_tier_visual_invariance()


func _test_launch_menu_scene_and_default_off_toggles() -> void:
	var packed: Resource = load("res://scenes/launch_menu.tscn")
	_assert(packed is PackedScene, "launch_menu.tscn must load as PackedScene")
	if not (packed is PackedScene):
		return

	var menu: Node = (packed as PackedScene).instantiate()
	root.add_child(menu)

	var sf: Node = menu.get_node_or_null("SessionFrame")
	var pc: Node = menu.get_node_or_null("PlayControls")
	_assert(sf != null and sf is SessionFrame, "LaunchMenu must host SessionFrame node")
	_assert(pc != null and pc is PlayControls, "LaunchMenu must host PlayControls node")

	var mp_toggle: Node = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/MultiplayerToggle")
	var lm_toggle: Node = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/LocalModelToggle")
	var ex_toggle: Node = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/ExperimentalToggle")
	var tier_opt: Node = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/QualityTierRow/QualityTierOption")

	_assert(mp_toggle is CheckButton and not (mp_toggle as CheckButton).button_pressed, "MultiplayerToggle must default off")
	_assert(lm_toggle is CheckButton and not (lm_toggle as CheckButton).button_pressed, "LocalModelToggle must default off")
	_assert(ex_toggle is CheckButton and not (ex_toggle as CheckButton).button_pressed, "ExperimentalToggle must default off")
	_assert(tier_opt is OptionButton and (tier_opt as OptionButton).item_count == 4, "QualityTierOption must expose 4 RTX 30 tiers")

	if sf is SessionFrame:
		var frame: SessionFrame = sf as SessionFrame
		_assert(not frame.multiplayer_enabled, "SessionFrame multiplayer_enabled must default false")
		_assert(not frame.local_model_enabled, "SessionFrame local_model_enabled must default false")
		_assert(not frame.experimental_enabled, "SessionFrame experimental_enabled must default false")
		_assert(frame.get_quality_tier() == "High", "SessionFrame quality_tier must default High")

	root.remove_child(menu)
	menu.free()


func _test_session_frame_gates_and_preservation() -> void:
	var sf := SessionFrame.new()
	root.add_child(sf)

	var base_opts: Dictionary = sf.get_default_options()
	base_opts["world_seed"] = 42

	# 1. Default-off Multiplayer rejected with DisabledFeature
	var mp_reject: Dictionary = sf.prepare_launch("Multiplayer", base_opts, {}, [], 1)
	_assert(not bool(mp_reject.get("ok", true)) and str(mp_reject.get("reason", "")) == "DisabledFeature", "Multiplayer must reject with DisabledFeature by default")

	# 2. Missing character on NewGame rejected with MissingCharacter
	var no_char: Dictionary = sf.prepare_launch("NewGame", base_opts, {}, [], 1)
	_assert(not bool(no_char.get("ok", true)) and str(no_char.get("reason", "")) == "MissingCharacter", "NewGame without character must reject with MissingCharacter")

	# 3. Invalid transition Title -> Pause rejected
	base_opts["selected_character_id"] = "char_cinder"
	var bad_trans: Dictionary = sf.prepare_launch("Pause", base_opts, {}, [], 1)
	_assert(not bool(bad_trans.get("ok", true)) and str(bad_trans.get("reason", "")) == "InvalidTransition", "Title -> Pause must reject with InvalidTransition")

	# 4. Pending input cancellation on bind + stale/wrong-epoch finish + one-shot finish + double finish
	var enq1: Dictionary = sf.enqueue_pending_input(1)
	var enq2: Dictionary = sf.enqueue_pending_input(2)
	var enq_dup: Dictionary = sf.enqueue_pending_input(2)
	_assert(bool(enq1.get("ok", false)) and bool(enq2.get("ok", false)), "unique pending inputs must enqueue")
	_assert(not bool(enq_dup.get("ok", true)) and str(enq_dup.get("reason", "")) == "DuplicateInput", "duplicate pending input must reject")

	var prep: Dictionary = sf.prepare_launch("NewGame", base_opts, {}, [], 5)
	_assert(bool(prep.get("ok", false)), "valid NewGame prepare_launch must succeed")
	var cand: Dictionary = prep.get("candidate", {})

	var bound: Dictionary = sf.bind(cand, "scope_overworld")
	_assert(bool(bound.get("ok", false)), "bind must succeed")
	var lease: Dictionary = bound.get("lease", {})
	_assert(int(lease.get("cancelled_pending_inputs", -1)) == 2, "bind must cancel 2 prior pending inputs")
	_assert(sf.pending_inputs.is_empty(), "pending_inputs must be empty after bind")

	# Wrong frame/epoch must fail and preserve old Title session
	var bad_frame: Dictionary = sf.finish(int(cand["frame_id"]) + 9, int(cand["epoch"]))
	_assert(not bool(bad_frame.get("ok", true)) and str(bad_frame.get("reason", "")) == "StaleFrame", "wrong frame_id must return StaleFrame")
	_assert(sf.mode == "Title" and sf.epoch == 1, "failed finish must preserve old session")

	var ok_fin: Dictionary = sf.finish(int(cand["frame_id"]), int(cand["epoch"]))
	_assert(bool(ok_fin.get("ok", false)) and sf.mode == "NewGame", "exact finish must commit NewGame")

	var dbl_fin: Dictionary = sf.finish(int(cand["frame_id"]), int(cand["epoch"]))
	_assert(not bool(dbl_fin.get("ok", true)) and str(dbl_fin.get("reason", "")) == "AlreadyFinished", "double finish must return AlreadyFinished")

	# 5. Failing LoadGame preflight preserves live NewGame session
	var live_snap: Dictionary = sf.get_state_snapshot()
	var bad_load: Dictionary = sf.prepare_launch("LoadGame", base_opts, {}, [], 6)
	_assert(not bool(bad_load.get("ok", true)) and str(bad_load.get("reason", "")) == "PreflightFailed", "LoadGame without save header must return PreflightFailed")
	_assert(sf.get_state_snapshot() == live_snap, "preflight failure must leave live session untouched")

	root.remove_child(sf)
	sf.free()


func _test_play_controls_permissions_and_cancellation() -> void:
	var sf := SessionFrame.new()
	var pc := PlayControls.new()
	root.add_child(sf)
	root.add_child(pc)
	pc.bind_to_session_frame(sf)

	# Title mode allows menu_navigate, blocks attack
	var ok_nav: Dictionary = pc.submit_input("menu_navigate", 1, sf.frame_id, sf.epoch)
	_assert(bool(ok_nav.get("ok", false)), "Title mode must allow menu_navigate")

	var bad_atk: Dictionary = pc.submit_input("attack", 2, sf.frame_id, sf.epoch)
	_assert(not bool(bad_atk.get("ok", true)) and str(bad_atk.get("reason", "")) == "InvalidTransition", "Title mode must block gameplay attack")

	# Duplicate seq rejected
	var dup_seq: Dictionary = pc.submit_input("menu_navigate", 1, sf.frame_id, sf.epoch)
	_assert(not bool(dup_seq.get("ok", true)) and str(dup_seq.get("reason", "")) == "DuplicateInput", "PlayControls must reject duplicate input_seq")

	# Stale frame rejected
	var stale: Dictionary = pc.submit_input("menu_navigate", 3, sf.frame_id + 1, sf.epoch)
	_assert(not bool(stale.get("ok", true)) and str(stale.get("reason", "")) == "StaleFrame", "PlayControls must reject stale frame_id")

	_assert(pc.get_pending_count() == 1, "queue should have 1 pending input before transition")

	# Transitioning SessionFrame cancels PlayControls queue immediately
	var opts: Dictionary = sf.get_default_options()
	opts["selected_character_id"] = "char_cinder"
	opts["world_seed"] = 99
	var prep: Dictionary = sf.prepare_launch("NewGame", opts, {}, [], 10)
	var cand: Dictionary = prep.get("candidate", {})
	sf.bind(cand, "scope_world")
	_assert(pc.get_pending_count() == 0, "binding a new frame must immediately cancel PlayControls pending queue")
	sf.finish(int(cand["frame_id"]), int(cand["epoch"]))

	# Gameplay mode now allows attack on the new frame/epoch
	var ok_atk: Dictionary = pc.submit_input("attack", 11, sf.frame_id, sf.epoch)
	_assert(bool(ok_atk.get("ok", false)), "NewGame mode must permit attack on committed frame/epoch")

	root.remove_child(pc)
	root.remove_child(sf)
	pc.free()
	sf.free()


func _test_quality_tier_visual_invariance() -> void:
	var sf := SessionFrame.new()
	root.add_child(sf)

	var opts: Dictionary = sf.get_default_options()
	opts["selected_character_id"] = "char_cinder"
	opts["world_seed"] = 512
	var prep: Dictionary = sf.prepare_launch("NewGame", opts, {}, [], 1)
	var cand: Dictionary = prep.get("candidate", {})
	sf.bind(cand, "scope_rtx30")
	sf.finish(int(cand["frame_id"]), int(cand["epoch"]))

	var epoch_before: int = sf.epoch
	var world_before: String = sf.active_world_id
	for tier: String in ["Low", "Medium", "High", "Ultra"]:
		sf.set_quality_tier(tier)
		_assert(sf.get_quality_tier() == tier, "quality tier must switch to " + tier)
		_assert(sf.epoch == epoch_before and sf.active_world_id == world_before, "quality tier change must not mutate epoch or world")

	root.remove_child(sf)
	sf.free()
