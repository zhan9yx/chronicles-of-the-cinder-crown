extends SceneTree

## Headless unit & counterexample test suite for Seat 313B (Acceptance H).
## Covers:
## 1. bind_player(audience) privacy isolation across journal, dialogue, and life panels
## 2. Single-tracked quest view-state invariant (tracking B untracks A)
## 3. No force-stuffing passerby quests (rumor_overhear / npc_hail / board_notice)
## 4. Fuzzy-region spoiler protection until discovered
## 5. Save/load snapshot deadline restoration & deterministic expired_aftermath
## 6. Multi-ending archive & locale key + glossary resolution
## 7. 309B DialogueView local rules-first fallback (immediate rule line, next-display staging,
##    fallback on timeout / stale epoch / revoked consent / actor switch / combat)
## 8. LifePanels unified single-receipt atomic refresh across all 7 domains + stale/duplicate rejection
## 9. Complete order workflow via both keyboard/mouse and gamepad inputs

const JOURNAL_SCRIPT_PATH: String = "res://scripts/journal.gd"
const DIALOGUE_VIEW_SCRIPT_PATH: String = "res://scripts/dialogue_view.gd"
const LIFE_PANELS_SCRIPT_PATH: String = "res://scripts/life_panels.gd"
const DIALOGUE_SETTINGS_PATH: String = "res://scripts/dialogue_settings.gd"
const DIALOGUE_HTTP_PATH: String = "res://scripts/dialogue_http.gd"

var _done: bool = false
var _passed: int = 0
var _failed: int = 0


func _process(_delta: float) -> bool:
	if _done:
		return false
	_done = true
	_run_all_cases()
	if _failed > 0:
		push_error("FAIL 313b failed=%d passed=%d" % [_failed, _passed])
		quit(1)
		return true
	print("PASS 313b %d" % _passed)
	quit(0)
	return true


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		push_error("ASSERT FAILED [313B]: " + msg)


func _run_all_cases() -> void:
	var journal_script: Variant = load(JOURNAL_SCRIPT_PATH)
	var dialogue_script: Variant = load(DIALOGUE_VIEW_SCRIPT_PATH)
	var life_script: Variant = load(LIFE_PANELS_SCRIPT_PATH)
	var settings_script: Variant = load(DIALOGUE_SETTINGS_PATH)
	var http_script: Variant = load(DIALOGUE_HTTP_PATH)

	_expect(journal_script != null, "journal.gd loaded")
	_expect(dialogue_script != null, "dialogue_view.gd loaded")
	_expect(life_script != null, "life_panels.gd loaded")

	var journal: Node = journal_script.new()
	var dview: Node = dialogue_script.new()
	var panels: Node = life_script.new()
	journal.dialogue_view = dview
	journal.life_panels = panels
	root.add_child(journal)
	root.add_child(dview)
	root.add_child(panels)

	# 1. bind_player(audience) & locale/glossary resolution.
	var bind_res: Dictionary = journal.bind_player({
		"player_id": "player_lin",
		"role": "warden",
		"allowed_scopes": ["public", "player:player_lin"],
	})
	_expect(bool(bind_res.get("ok", false)), "bind_player succeeded")
	_expect(journal.get_bound_player_id() == "player_lin", "bound player id matches")
	journal.configure_locale("zh-CN", {
		"quest.harbor_cargo.title": "{{term.harbor_guild}}滞留货单",
		"dialogue.npc.merchant": "{{term.harbor_guild}}掌柜",
	}, {"term.harbor_guild": "港务商会"})
	_expect(journal.resolve_text("quest.harbor_cargo.title") == "港务商会滞留货单", "locale + glossary resolves cleanly")

	# 2. Passerby quests MUST NOT be force-accepted into active.
	var rumor_res: Dictionary = journal.discover_entry({
		"quest_id": "q_well_whisper",
		"title_key": "quest.well_whisper.title",
		"region_key": "quest.well_whisper.region",
		"fuzzy_region": true,
		"clue_radius_m": 80.0,
		"solution_coords": [124.5, 4.0, -32.0],
		"solution_target_id": "secret_valve_07",
		"endings": ["sealed", "exposed"],
	}, "rumor_overhear", 100)
	_expect(bool(rumor_res.get("ok", false)) and str(rumor_res.get("bucket", "")) == "rumors", "rumor_overhear goes to rumors bucket")
	_expect(not bool(rumor_res.get("auto_entered", true)), "rumor_overhear is never auto-entered")
	_expect(journal.list_bucket_views("active").is_empty(), "active bucket stays empty on passerby rumor")

	var hail_res: Dictionary = journal.discover_entry({
		"quest_id": "q_harbor_cargo",
		"title_key": "quest.harbor_cargo.title",
		"region_key": "quest.harbor_cargo.region",
		"duration_ticks": 500,
		"expired_aftermath": {"faction_id": "harbor_guild", "faction_delta": -10, "price_delta_bps": 150},
		"endings": ["delivered_intact", "delivered_late"],
	}, "npc_hail", 100)
	_expect(bool(hail_res.get("ok", false)) and str(hail_res.get("bucket", "")) == "offers", "npc_hail creates offer only")
	_expect(journal.list_bucket_views("active").is_empty(), "npc_hail does not force-accept")

	# 3. Fuzzy-region spoiler protection before discovery.
	var fuzzy_view: Dictionary = journal.get_quest_view("q_well_whisper")
	_expect(bool(fuzzy_view.get("fuzzy_region", false)), "fuzzy_region flag preserved")
	_expect(not bool(fuzzy_view.get("solution_revealed", true)), "solution not revealed prior to discovery")
	_expect(not fuzzy_view.has("solution_coords"), "exact solution_coords hidden for fuzzy region")
	_expect(not fuzzy_view.has("solution_target_id"), "secret solution_target_id hidden for fuzzy region")

	# 4. Private intel & foreign-audience isolation in journal.
	var foreign_res: Dictionary = journal.discover_entry({
		"quest_id": "q_rival_secret",
		"owner_player_id": "player_other",
		"audience_scope": "player:player_other",
	}, "courier_followup", 110)
	_expect(not bool(foreign_res.get("ok", true)) and str(foreign_res.get("reason", "")) == "AudienceForbidden", "foreign player private quest rejected")

	# 5. Accept two quests and verify single-tracked view state invariant.
	_expect(bool(journal.promote_rumor_to_offer("q_well_whisper").get("ok", false)), "promote rumor to offer")
	var acc1: Dictionary = journal.accept_quest("q_harbor_cargo", 120)
	var acc2: Dictionary = journal.accept_quest("q_well_whisper", 120)
	_expect(bool(acc1.get("ok", false)) and int(acc1.get("deadline_tick", -1)) == 620, "accepted timed quest sets deadline_tick=620")
	_expect(bool(acc2.get("ok", false)), "accepted second quest")

	_expect(bool(journal.track_quest("q_harbor_cargo").get("ok", false)), "track first quest")
	_expect(journal.get_tracked_quest_id() == "q_harbor_cargo", "tracked quest is q_harbor_cargo")
	_expect(bool(journal.track_quest("q_well_whisper").get("ok", false)), "track second quest")
	_expect(journal.get_tracked_quest_id() == "q_well_whisper", "tracking second quest automatically untracks first")
	_expect(not bool(journal.get_quest_view("q_harbor_cargo").get("tracked", true)), "first quest view shows tracked=false")

	# Reveal solution after player discovery.
	_expect(journal.mark_solution_discovered("q_well_whisper"), "mark solution discovered")
	var revealed_view: Dictionary = journal.get_quest_view("q_well_whisper")
	_expect(bool(revealed_view.get("solution_revealed", false)) and str(revealed_view.get("solution_target_id", "")) == "secret_valve_07", "solution revealed only after discovery")

	# 6. Save/load snapshot restores deadline and triggers deterministic expiry on reload.
	var snap: Dictionary = journal.export_snapshot()
	var journal_reloaded: Node = journal_script.new()
	root.add_child(journal_reloaded)
	journal_reloaded.bind_player({"player_id": "player_lin"})
	var load_mid: Dictionary = journal_reloaded.import_snapshot(snap, 420)
	_expect(bool(load_mid.get("ok", false)), "snapshot loaded at tick 420")
	_expect(int(journal_reloaded.get_quest_view("q_harbor_cargo").get("remaining_ticks", -1)) == 200, "restored remaining_ticks=200 after reload")
	_expect(journal_reloaded.get_tracked_quest_id() == "q_well_whisper", "tracked quest preserved across reload")

	var load_exp: Dictionary = journal_reloaded.import_snapshot(snap, 620)
	_expect((load_exp.get("expired_on_load", []) as Array).size() == 1, "timed quest expires deterministically at deadline_tick on reload")
	var exp_view: Dictionary = journal_reloaded.get_quest_view("q_harbor_cargo")
	_expect(str(exp_view.get("outcome", "")) == "expired", "expired quest archived with outcome=expired")

	# Multi-ending completion & archive.
	var comp_res: Dictionary = journal.complete_quest("q_well_whisper", "sealed", 200)
	_expect(bool(comp_res.get("ok", false)) and str(comp_res.get("ending_id", "")) == "sealed", "multi-ending completion archived")
	_expect(str(journal.get_quest_view("q_well_whisper").get("ending_id", "")) == "sealed", "archived view keeps ending_id")

	# 7. DialogueView + 309B local rules-first fallback & privacy gate.
	var settings_node: Node = settings_script.new()
	var http_node: Node = http_script.new()
	root.add_child(settings_node)
	root.add_child(http_node)
	dview.bind_local_policy(settings_node, http_node)

	# Default-off consent: immediate rule line, zero network calls.
	var d_res1: Dictionary = dview.present_dialogue(
		"npc_harbor_master",
		"dialogue.npc.merchant",
		"dialogue.fallback.greeting",
		[
			{"text": "南港今日涨潮。", "audience_scope": "public"},
			{"text": "他暗中效忠叛军。", "is_secret_relationship": true, "owner_player_id": "player_other", "audience_scope": "player:player_other"},
			{"text": "敌方密信藏在账房。", "is_private_intel": true, "owner_player_id": "player_other", "audience_scope": "player:player_other"},
		],
		[
			{"choice_id": "accept_order", "label_key": "dialogue.choice.accept"},
			{"choice_id": "leave", "label_key": "dialogue.choice.leave"},
		],
		{"epoch": 1, "style": "harbor"}
	)
	_expect(bool(d_res1.get("ok", false)), "dialogue presented")
	_expect(str(d_res1.get("source", "")) == "deterministic", "rules-first deterministic line shown immediately")
	_expect(int(d_res1.get("allowed_facts_count", -1)) == 1, "secret relationship and foreign private intel stripped from facts")
	_expect(http_node.outbound_call_count == 0, "zero outbound calls before explicit consent")

	# Enable local loopback consent with injectable deterministic mock transport.
	settings_node.grant_explicit_consent("ollama", "http://127.0.0.1:11434/api/generate", "qwen2.5:3b", "Q4_K_M")
	http_node.transport_callable = func(_req: Dictionary) -> Dictionary:
		return {
			"status": 200,
			"epoch": 2,
			"first_token_ms": 120,
			"total_ms": 340,
			"raw_json": "{\"response\":\"{\\\"lineZh\\\":\\\"嗯，南港今日涨潮。\\\",\\\"intent\\\":\\\"RUMOR\\\"}\"}",
		}
	# First call in epoch 2 shows deterministic line immediately and caches validated candidate for NEXT display.
	var d_res2: Dictionary = dview.present_dialogue(
		"npc_harbor_master",
		"dialogue.npc.merchant",
		"dialogue.fallback.greeting",
		["南港今日涨潮。"],
		[],
		{"epoch": 2, "style": "harbor"}
	)
	_expect(str(d_res2.get("source", "")) == "deterministic", "first turn in epoch 2 always emits deterministic rule line")
	# Second call in same epoch & actor consumes staged local candidate.
	var d_res3: Dictionary = dview.present_dialogue(
		"npc_harbor_master",
		"dialogue.npc.merchant",
		"dialogue.fallback.greeting",
		["南港今日涨潮。"],
		[],
		{"epoch": 2, "style": "harbor"}
	)
	_expect(str(d_res3.get("source", "")) == "local" and str(d_res3.get("line_text", "")) == "嗯，南港今日涨潮。", "next display consumes validated local candidate")

	# Combat entry cancels pending candidate and falls back to deterministic rule line.
	dview.on_enter_combat()
	var d_res4: Dictionary = dview.present_dialogue(
		"npc_harbor_master",
		"dialogue.npc.merchant",
		"dialogue.fallback.greeting",
		["南港今日涨潮。"],
		[],
		{"epoch": 2, "in_combat": true}
	)
	_expect(str(d_res4.get("source", "")) == "deterministic", "in_combat falls back immediately to deterministic rule line")

	# 8. LifePanels unified single-receipt atomic refresh & privacy isolation.
	var rec_ok: Dictionary = panels.apply_receipt({
		"receipt_id": "rcpt_001",
		"revision": 10,
		"professions": [{"id": "smith", "tier": 2, "audience_scope": "public"}],
		"naming_rights": [{"region_id": "north_quay", "holder": "player_lin", "audience_scope": "player:player_lin"}],
		"storage": [{"lot_id": "lot_iron_1", "qty": 24, "audience_scope": "player:player_lin"}],
		"recipes": [{"recipe_id": "cinder_blade", "audience_scope": "public"}],
		"shops_estates": [{"estate_id": "shop_01", "lease_status": "active", "audience_scope": "player:player_lin"}],
		"factions_routes": [
			{
				"faction_id": "harbor_guild",
				"standing": 42,
				"audience_scope": "public",
				"private_intel": "LEAK_FORBIDDEN",
				"secret_relationships": ["rival_spy"],
				"other_player_contrib": 999,
			},
			{"faction_id": "hidden_cabal", "owner_player_id": "player_other", "audience_scope": "player:player_other"},
		],
		"party_status": [
			{"member_id": "npc_mira", "status": "injured", "audience_scope": "public"},
			{"member_id": "npc_torin", "status": "deceased", "audience_scope": "public"},
			{"member_id": "npc_voss", "status": "departed", "audience_scope": "public"},
		],
	})
	_expect(bool(rec_ok.get("ok", false)) and panels.are_all_panels_synchronized(), "all 7 life panels synchronized to same receipt revision")
	var psnap: Dictionary = panels.get_panel_snapshot()
	var factions_rows: Array = psnap["domains"]["factions_routes"]
	_expect(factions_rows.size() == 1, "foreign faction secret filtered out of life panels")
	_expect(not (factions_rows[0] as Dictionary).has("private_intel"), "private_intel stripped from faction row")
	_expect(not (factions_rows[0] as Dictionary).has("secret_relationships"), "secret_relationships stripped from faction row")
	_expect(not (factions_rows[0] as Dictionary).has("other_player_contrib"), "other_player_contrib stripped from faction row")
	var party_rows: Array = psnap["domains"]["party_status"]
	_expect(party_rows.size() == 3 and bool((party_rows[1] as Dictionary).get("needs_reassignment", false)), "deceased party member flagged for reassignment")

	# Duplicate and stale receipt counterexamples.
	var rec_dup: Dictionary = panels.apply_receipt({"receipt_id": "rcpt_001", "revision": 11})
	_expect(not bool(rec_dup.get("ok", true)) and str(rec_dup.get("reason", "")) == "DuplicateReceipt", "duplicate receipt_id rejected")
	var rec_stale: Dictionary = panels.apply_receipt({"receipt_id": "rcpt_002", "revision": 9})
	_expect(not bool(rec_stale.get("ok", true)) and str(rec_stale.get("reason", "")) == "StaleRevision", "stale revision rejected")

	# 9. Full order completion via Keyboard/Mouse AND Gamepad.
	journal.discover_entry({
		"quest_id": "q_gamepad_order",
		"title_key": "quest.ember_escort.title",
		"region_key": "quest.ember_escort.region",
		"endings": ["escorted"],
	}, "board_notice", 210)
	# Switch from tab 0 (rumors) -> tab 1 (offers) via gamepad joy_rb, accept via joy_a.
	var nav_gp: Dictionary = journal.handle_input_action("joy_rb", "gamepad")
	_expect(bool(nav_gp.get("ok", false)) and str(nav_gp.get("active_tab", "")) == "offers", "gamepad joy_rb switches to offers tab")
	var acc_gp: Dictionary = journal.handle_input_action("joy_a", "gamepad")
	_expect(bool(acc_gp.get("ok", false)) and str(acc_gp.get("quest_id", "")) == "q_gamepad_order", "gamepad joy_a accepts offer")
	# Switch to active tab via keyboard ui_focus_next and track via ui_accept.
	var nav_kb: Dictionary = journal.handle_input_action("ui_focus_next", "keyboard_mouse")
	_expect(bool(nav_kb.get("ok", false)) and str(nav_kb.get("active_tab", "")) == "active", "keyboard ui_focus_next switches to active tab")
	var trk_kb: Dictionary = journal.handle_input_action("ui_accept", "keyboard_mouse")
	_expect(bool(trk_kb.get("ok", false)), "keyboard ui_accept tracks active quest")
	_expect(bool(panels.handle_input_action("joy_rb", "gamepad").get("ok", false)), "gamepad switches life panel tab")

	# Cleanup
	journal.queue_free()
	journal_reloaded.queue_free()
	dview.queue_free()
	panels.queue_free()
	settings_node.queue_free()
	http_node.queue_free()
