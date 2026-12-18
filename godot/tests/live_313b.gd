extends SceneTree

## Live scene integration test for Seat 313B (Acceptance M).
## Instantiates res://scenes/journal.tscn into the SceneTree and runs a 2-frame
## live flow covering rumor discovery, gamepad offer acceptance, single-quest tracking,
## 309B rules-first dialogue presentation, unified life-panel receipt refresh,
## save/reload deadline verification, multi-ending archive, and privacy isolation.

const SCENE_PATH: String = "res://scenes/journal.tscn"
const SETTINGS_PATH: String = "res://scripts/dialogue_settings.gd"
const HTTP_PATH: String = "res://scripts/dialogue_http.gd"

var _frame: int = 0
var _passed: int = 0
var _failed: int = 0
var _journal: Node = null
var _settings: Node = null
var _http: Node = null
var _snapshot: Dictionary = {}


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		push_error("LIVE_313B ASSERT FAILED: " + msg)


func _process(_delta: float) -> bool:
	_frame += 1
	if _frame == 1:
		_setup_live_scene()
		_step_frame1_discover_accept_dialogue_life()
		return false
	if _frame == 2:
		_step_frame2_reload_complete_privacy()
		_cleanup()
		if _failed > 0:
			push_error("FAIL live_313b failed=%d passed=%d" % [_failed, _passed])
			quit(1)
		else:
			print("LIVE_313B_TELEMETRY scene=%s passed=%d" % [SCENE_PATH, _passed])
			print("PASS live_313b %d" % _passed)
			quit(0)
		return true
	return false


func _setup_live_scene() -> void:
	var packed: Variant = load(SCENE_PATH)
	_expect(packed != null and packed is PackedScene, "journal.tscn loaded as PackedScene")
	_journal = (packed as PackedScene).instantiate()
	root.add_child(_journal)

	var settings_script: Variant = load(SETTINGS_PATH)
	var http_script: Variant = load(HTTP_PATH)
	_settings = settings_script.new()
	_http = http_script.new()
	root.add_child(_settings)
	root.add_child(_http)

	var dview: Node = _journal.get_node_or_null("RootControl/DialogueView")
	var panels: Node = _journal.get_node_or_null("RootControl/LifePanels")
	_expect(dview != null, "DialogueView child present in journal.tscn")
	_expect(panels != null, "LifePanels child present in journal.tscn")
	dview.bind_local_policy(_settings, _http)

	var bound: Dictionary = _journal.bind_player({
		"player_id": "live_warden_01",
		"role": "warden",
		"allowed_scopes": ["public", "player:live_warden_01"],
	})
	_expect(bool(bound.get("ok", false)), "live audience bound across journal/dialogue/life")


func _step_frame1_discover_accept_dialogue_life() -> void:
	# Discover a fuzzy-region rumor and a timed board notice without force-accepting.
	var r1: Dictionary = _journal.discover_entry({
		"quest_id": "live_q_rumor",
		"title_key": "quest.well_whisper.title",
		"region_key": "quest.well_whisper.region",
		"fuzzy_region": true,
		"solution_coords": [10.0, 0.0, 20.0],
		"solution_target_id": "hidden_latch",
		"endings": ["quiet_seal", "public_alarm"],
	}, "rumor_overhear", 500)
	_expect(bool(r1.get("ok", false)) and str(r1.get("bucket", "")) == "rumors", "live rumor stays in rumors")
	_expect(not _journal.get_quest_view("live_q_rumor").has("solution_coords"), "fuzzy coords hidden in live scene")

	var r2: Dictionary = _journal.discover_entry({
		"quest_id": "live_q_order",
		"title_key": "quest.harbor_cargo.title",
		"region_key": "quest.harbor_cargo.region",
		"duration_ticks": 300,
		"endings": ["delivered"],
	}, "board_notice", 500)
	_expect(bool(r2.get("ok", false)) and str(r2.get("bucket", "")) == "offers", "board_notice enters offers")

	# Accept via gamepad and track single quest.
	_journal.handle_input_action("joy_rb", "gamepad")
	var acc: Dictionary = _journal.handle_input_action("joy_a", "gamepad")
	_expect(bool(acc.get("ok", false)), "gamepad accepts live order")
	_expect(bool(_journal.track_quest("live_q_order").get("ok", false)), "single quest tracked")

	# Present dialogue in rules-first mode (no consent -> deterministic rule line).
	var dview: Node = _journal.get_node_or_null("RootControl/DialogueView")
	var dlg: Dictionary = dview.present_dialogue(
		"npc_quay_clerk",
		"dialogue.npc.merchant",
		"dialogue.fallback.rumor",
		[
			{"text": "南港栈桥昨夜有船未按时靠岸。", "audience_scope": "public"},
			{"text": "他人密档", "is_private_intel": true, "owner_player_id": "other_player", "audience_scope": "player:other_player"},
		],
		[{"choice_id": "accept", "label_key": "dialogue.choice.accept"}],
		{"epoch": 1}
	)
	_expect(bool(dlg.get("ok", false)) and str(dlg.get("source", "")) == "deterministic", "live dialogue renders deterministic rule line first")
	_expect(int(dlg.get("allowed_facts_count", -1)) == 1, "live dialogue blocks private intel leak")

	# Unified receipt refresh across all 7 life panels.
	var panels: Node = _journal.get_node_or_null("RootControl/LifePanels")
	var rcpt: Dictionary = panels.apply_receipt({
		"receipt_id": "live_rcpt_100",
		"revision": 42,
		"professions": [{"id": "quartermaster", "tier": 1}],
		"naming_rights": [{"region_id": "south_pier", "holder": "live_warden_01"}],
		"storage": [{"lot_id": "lot_oil_9", "qty": 12}],
		"recipes": [{"recipe_id": "lamp_oil"}],
		"shops_estates": [{"estate_id": "pier_stall_2", "status": "leased"}],
		"factions_routes": [{"faction_id": "harbor_guild", "standing": 15, "private_intel": "SECRET_DROP"}],
		"party_status": [{"member_id": "npc_bram", "status": "injured"}],
	})
	_expect(bool(rcpt.get("ok", false)) and panels.are_all_panels_synchronized(), "live life panels synchronized on single receipt")
	_snapshot = _journal.export_snapshot()


func _step_frame2_reload_complete_privacy() -> void:
	# Restore snapshot at tick 650 (150 ticks remaining before deadline 800).
	var restored: Dictionary = _journal.import_snapshot(_snapshot, 650)
	_expect(bool(restored.get("ok", false)), "live snapshot restored at tick 650")
	_expect(int(_journal.get_quest_view("live_q_order").get("remaining_ticks", -1)) == 150, "live deadline restored accurately")

	# Complete order with valid ending and verify archive + untracked state.
	var comp: Dictionary = _journal.complete_quest("live_q_order", "delivered", 660)
	_expect(bool(comp.get("ok", false)) and _journal.get_tracked_quest_id().is_empty(), "live order completed and untracked")
	_expect(str(_journal.get_quest_view("live_q_order").get("ending_id", "")) == "delivered", "live archive records ending_id")

	# Verify life panel privacy filter held.
	var panels: Node = _journal.get_node_or_null("RootControl/LifePanels")
	var snap: Dictionary = panels.get_panel_snapshot()
	var frows: Array = snap["domains"]["factions_routes"]
	_expect(frows.size() == 1 and not (frows[0] as Dictionary).has("private_intel"), "live life panel strips private_intel")


func _cleanup() -> void:
	if _journal != null:
		_journal.queue_free()
	if _settings != null:
		_settings.queue_free()
	if _http != null:
		_http.queue_free()
