extends SceneTree

## godot --headless --path godot --script res://tests/headless_m3_12_player_ui.gd
##
## M3-12 player-facing HUD: developer controls hidden by default and gated by F12,
## proportional faces only, sparse copy, Exploration / RealTimeCombat / TacticalTurns
## switching, the warm-paper event log and its filters, three desktop resolutions
## without overflow, and zero orphan nodes across rebuilds and teardown.

const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")
const RESOLUTIONS: Array[Vector2i] = [Vector2i(1280, 720), Vector2i(1920, 1080), Vector2i(2560, 1440)]
const PLAYER_UI_SOURCES: Array[String] = [
	"res://scripts/seed_hud.gd",
	"res://scripts/seed_event_log.gd",
	"res://scripts/seed_desktop_live_controls.gd",
	"res://scripts/player_ui/freeport_player_theme.gd",
	"res://scripts/player_ui/objective_cue.gd",
	"res://scripts/player_ui/tactical_action_strip.gd",
	"res://scripts/player_ui/player_menu_shell.gd",
]
## Exploration copy a player can read at once: location, season, compass, rank,
## vitals, objective, four minimap cardinals, nine slot numerals, party levels, log chip.
const EXPLORATION_COPY_BUDGET: int = 24
const PROSE_CHARS: int = 18


class MockWorld extends Node3D:
	var applied_styles: Array[String] = []
	var active_style: String = "B"

	func get_quality_tier() -> String:
		return "High"

	func get_active_style_preset() -> String:
		return active_style

	func apply_visual_style_preset(style_code: String) -> Dictionary:
		active_style = style_code
		applied_styles.append(style_code)
		return {"ok": true, "style_code": style_code, "lighting_applied": true, "ground_applied": true}


var _viewport: SubViewport
var _world: MockWorld
var _hud: SeedHud
var _ctrl: SeedDesktopLiveControls
var _checks: int = 0
var _failures: Array[String] = []
var _dev_signals: Array[bool] = []
var _mode_signals: Array[String] = []
var _peak_copy: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		push_error("Run headless_m3_12_player_ui with godot --headless.")
		quit(1)
		return
	_test_source_hygiene()
	_test_dev_mode_policy()
	_test_typography_helpers()

	# Warm caches (scripts, atlas textures) so the orphan baseline is honest.
	await _build_and_free_hud_once()
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	await _mount_live_game()
	await _test_player_mode_gate()
	await _test_developer_mode_toggle()
	await _test_exploration_layouts()
	await _test_mode_switching()
	await _test_event_log()
	await _teardown_live_game()
	for i: int in range(3):
		await _build_and_free_hud_once()

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - orphans_before
	_check(orphan_delta == 0, "Orphan nodes leaked across HUD rebuilds and teardown: delta=%d" % orphan_delta)

	if _failures.is_empty():
		print("PASS headless_m3_12_player_ui checks=%d resolutions=%d exploration_copy=%d/%d orphan_delta=%d" % [
			_checks, RESOLUTIONS.size(), _peak_copy.size(), EXPLORATION_COPY_BUDGET, orphan_delta,
		])
		print("  exploration copy: %s" % " | ".join(_peak_copy))
	else:
		for failure: String in _failures:
			push_error(failure)
		printerr("FAIL headless_m3_12_player_ui failures=%d checks=%d" % [_failures.size(), _checks])
	quit(0 if _failures.is_empty() else 1)


# ---------------------------------------------------------------------------
# Static audits
# ---------------------------------------------------------------------------

func _test_source_hygiene() -> void:
	for path: String in PLAYER_UI_SOURCES:
		var src: String = FileAccess.get_file_as_string(path)
		_check(not src.is_empty(), "Player UI source readable: " + path)
		var lower: String = src.to_lower()
		_check(not lower.contains("monospace") and not lower.contains("mono_font"), "No fixed-width face referenced in " + path)
		_check(not src.contains(" \u00b7 "), "No spaced middot in " + path)
		_check(not _has_emoji(src), "No emoji in " + path)


func _test_dev_mode_policy() -> void:
	var none := PackedStringArray()
	var player: Dictionary = SeedDesktopLiveControls.resolve_dev_mode(PackedStringArray(["--path", "godot"]), none, "")
	_check(not bool(player.enabled) and player.source == "player_default", "Shipped launch starts in player mode: %s" % player)
	var flag: Dictionary = SeedDesktopLiveControls.resolve_dev_mode(none, PackedStringArray(["--dev-controls"]), "")
	_check(bool(flag.enabled) and flag.source == "--dev-controls", "--dev-controls enables developer mode")
	var env: Dictionary = SeedDesktopLiveControls.resolve_dev_mode(none, none, "1")
	_check(bool(env.enabled) and env.source == "SEED_DEV_CONTROLS", "SEED_DEV_CONTROLS=1 enables developer mode")
	var script_run: Dictionary = SeedDesktopLiveControls.resolve_dev_mode(PackedStringArray(["--headless", "--script", "x.gd"]), none, "")
	_check(bool(script_run.enabled), "Automated script runs keep legacy developer hotkeys")
	var forced: Dictionary = SeedDesktopLiveControls.resolve_dev_mode(PackedStringArray(["--script", "x.gd"]), PackedStringArray(["--player-ui"]), "1")
	_check(not bool(forced.enabled), "--player-ui forces player mode over every other source")


func _test_typography_helpers() -> void:
	# Headless has no system faces to load, so the family lists are audited by name.
	_check(not PlayerTheme.is_fixed_width_family(PlayerTheme.DISPLAY_FAMILIES), "Display families are proportional serif")
	_check(not PlayerTheme.is_fixed_width_family(PlayerTheme.COPY_FAMILIES), "Copy families are proportional sans")
	for code_face: String in ["Menlo", "JetBrains Mono", "Courier New", "SF Mono"]:
		_check(PlayerTheme.is_fixed_width_family(PackedStringArray([code_face])), "Fixed-width detector recognizes %s" % code_face)
	_check(not PlayerTheme.is_fixed_width_font(null), "Theme default face counts as proportional")
	for pair: Array in [
		[PlayerTheme.SALT, PlayerTheme.NIGHT], [PlayerTheme.INK, PlayerTheme.PAPER], [PlayerTheme.RUST, PlayerTheme.PAPER],
		[PlayerTheme.VERDIGRIS_INK, PlayerTheme.PAPER], [PlayerTheme.INK_MUTED, PlayerTheme.PAPER], [PlayerTheme.SALT, PlayerTheme.RUST],
		[PlayerTheme.NIGHT, PlayerTheme.OCHRE], [PlayerTheme.MIST, PlayerTheme.SEA],
	]:
		var ratio: float = PlayerTheme.contrast_ratio(pair[0], pair[1])
		_check(ratio >= 4.5, "WCAG AA %s on %s = %.2f" % [(pair[0] as Color).to_html(false), (pair[1] as Color).to_html(false), ratio])


# ---------------------------------------------------------------------------
# Live game: world + HUD + live controls in one viewport
# ---------------------------------------------------------------------------

func _mount_live_game() -> void:
	_viewport = SubViewport.new()
	_viewport.size = RESOLUTIONS[0]
	_viewport.render_target_update_mode = SubViewport.UPDATE_DISABLED
	root.add_child(_viewport)
	_world = MockWorld.new()
	_world.name = "MockWorld"
	_viewport.add_child(_world)
	_hud = SeedHud.new()
	_hud.name = "SeedHud"
	_world.add_child(_hud)
	_hud.hud_mode_changed.connect(func(mode: String) -> void: _mode_signals.append(mode))
	_ctrl = SeedDesktopLiveControls.new()
	_ctrl.name = "SeedDesktopLiveControls"
	_viewport.add_child(_ctrl)
	# Exactly what a shipped launch resolves: no flag, no env, no script runner.
	_ctrl.apply_launch_policy(PackedStringArray(), PackedStringArray(), "")
	_ctrl.dev_mode_changed.connect(func(enabled: bool) -> void: _dev_signals.append(enabled))
	_ctrl.attach_world(_world)
	await _settle()


func _teardown_live_game() -> void:
	_ctrl.cleanup()
	_viewport.remove_child(_ctrl)
	_ctrl.free()
	_ctrl = null
	root.remove_child(_viewport)
	_viewport.free()
	_viewport = null
	_world = null
	_hud = null
	await _settle()


func _test_player_mode_gate() -> void:
	_check(not _ctrl.is_dev_mode_enabled() and _ctrl.get_bound_hud() == _hud, "Live controls bound in player mode")
	_check(not _hud.is_developer_mode() and not _hud.is_live_status_pill_visible(), "Telemetry pill hidden by default")
	_check(_ctrl.get_active_style_code() == "B", "Style starts at B")

	_key(KEY_F6)
	_check(_ctrl.get_active_style_code() == "B" and _world.applied_styles.is_empty(), "F6 style switcher gated in player mode")
	_key(KEY_F7)
	_check(_ctrl.get_active_vista_index() == -1 and _ctrl.get_last_vista_report().is_empty(), "F7 vista teleporter gated in player mode")
	_key(KEY_F8)
	_check(_ctrl.get_last_screenshot_receipt().is_empty(), "F8 capture gated in player mode")
	_key(KEY_F3)
	_check(not _hud.is_debug_telemetry_visible(), "F3 telemetry never reaches the HUD in player mode")
	_check(not _hud.handle_hotkey(KEY_F3) and not _hud.is_debug_telemetry_visible(), "HUD ignores F3 in player mode")
	_check(_ctrl.handle_live_hotkey(KEY_F10), "World debug weather key is consumed in player mode")
	_key(KEY_F1)
	_check(not _ctrl.is_clean_hud_hidden() and not _hud.is_clean_hud_hidden(), "F1 clean-HUD toggle gated in player mode")
	_hud.close_panels()
	await _settle()

	var copy: String = _joined_copy(_hud)
	for marker: String in ["FPS", " ms", "Style ", "[F", "Vista", "Screenshot"]:
		_check(not copy.contains(marker), "Player HUD shows no developer copy '%s'" % marker)


func _test_developer_mode_toggle() -> void:
	_key(KEY_F12)
	await _settle()
	_check(_ctrl.is_dev_mode_enabled() and _hud.is_developer_mode(), "F12 enables developer mode")
	_check(_dev_signals == [true], "dev_mode_changed reports enable: %s" % str(_dev_signals))
	_check(_hud.is_live_status_pill_visible(), "Developer mode reveals the telemetry pill")
	var toast: Dictionary = (_hud.get_hud_snapshot().reticle_and_notifications as Dictionary).toast
	_check(bool(toast.visible) and str(toast.text) == "开发者模式", "Developer mode announces itself once: %s" % toast)

	_key(KEY_F6)
	_check(_ctrl.get_active_style_code() == "C" and _world.applied_styles == ["C"], "F6 cycles style in developer mode")
	_check(_hud.get_live_status_pill_text().contains("Style C"), "Pill follows the developer style switch")
	_key(KEY_F1)
	_check(_ctrl.is_clean_hud_hidden() and _hud.get_hud_island_rects().is_empty(), "F1 clean HUD works in developer mode")
	_check(_hud.handle_hotkey(KEY_F3), "HUD honors F3 in developer mode")
	_hud.set_debug_telemetry_visible(true)

	_key(KEY_F12)
	await _settle()
	_check(not _ctrl.is_dev_mode_enabled() and not _hud.is_developer_mode(), "Second F12 returns to player mode")
	_check(_dev_signals == [true, false], "dev_mode_changed reports disable: %s" % str(_dev_signals))
	_check(not _ctrl.is_clean_hud_hidden() and not _hud.is_clean_hud_hidden(), "Leaving developer mode restores the HUD")
	_check(not _hud.is_live_status_pill_visible() and not _hud.is_debug_telemetry_visible(), "Leaving developer mode hides telemetry")
	_check(_hud.get_hud_island_rects().size() >= 8, "Field islands back after developer mode")

	var report: Dictionary = _ctrl.get_dev_controls_report()
	_check(report.toggle_key == "F12" and report.cli_flag == "--dev-controls" and not bool(report.dev_mode), "Developer gate report: %s" % report)


func _test_exploration_layouts() -> void:
	_check(_hud.get_hud_mode() == SeedHud.MODE_EXPLORATION, "HUD boots in Exploration")
	for res: Vector2i in RESOLUTIONS:
		_viewport.size = res
		await _settle()
		var tag: String = "%dx%d" % [res.x, res.y]
		var size := Vector2(res)
		var islands: Dictionary = _hud.get_hud_island_rects()
		_check(islands.has("objective_cue") and islands.has("action_dock") and islands.has("minimap"), "Exploration shows objective, dock and map at %s: %s" % [tag, islands.keys()])
		_check(not islands.has("init_ribbon") and not islands.has("tactical_strip"), "Exploration hides turn order and turn resources at %s" % tag)
		_check(not _hud._combat_end_turn_btn.is_visible_in_tree(), "Exploration hides the end-turn control at %s" % tag)
		_assert_islands_fit(islands, size, tag)
		var coverage: float = _hud.compute_visible_coverage_ratio(size)
		_check(coverage <= 0.14, "Exploration coverage %.3f <= 0.14 at %s" % [coverage, tag])

		var fixed: Array[String] = PlayerTheme.audit_fixed_width(_hud)
		_check(fixed.is_empty(), "Zero fixed-width faces in the player UI tree at %s: %s" % [tag, fixed])
		var copy: Array[Dictionary] = PlayerTheme.visible_copy(_hud._root)
		if copy.size() > _peak_copy.size():
			_peak_copy = _texts(copy)
		_check(copy.size() <= EXPLORATION_COPY_BUDGET, "Exploration copy %d <= %d at %s: %s" % [copy.size(), EXPLORATION_COPY_BUDGET, tag, _texts(copy)])
		var key_hint := RegEx.create_from_string("\\[[A-Z0-9]{1,3}\\]")
		var prose: Array[String] = []
		for item: Dictionary in copy:
			var text: String = str(item.text)
			_check(key_hint.search(text) == null, "No key-hint brackets on the field: '%s' at %s" % [text, tag])
			_check(not text.begins_with("按") and not text.contains("展开") and not text.contains("点击"), "No instructional prose: '%s'" % text)
			if text.length() > PROSE_CHARS:
				prose.append(text)
		_check(prose.is_empty(), "No paragraph-length captions on the field at %s: %s" % [tag, prose])

	var cue: Dictionary = (_hud.get_hud_snapshot().quest_tracker as Dictionary).objective
	_check(str(cue.title) == "重启水磨坊水轮", "Objective cue follows the first open quest: %s" % cue)
	var quests: Array[Dictionary] = [
		{"id": "q_done", "title": "抵达灰帆港", "detail": "", "completed": true},
		{"id": "q_next", "title": "拜访港务长", "detail": "港务厅在潮汐码头北侧", "completed": false},
	]
	var no_notes: Array[String] = []
	_hud.update_journal(quests, no_notes)
	cue = (_hud.get_hud_snapshot().quest_tracker as Dictionary).objective
	_check(str(cue.title) == "拜访港务长" and str(cue.detail) == "港务厅在潮汐码头北侧", "Completed quests leave the objective cue: %s" % cue)
	_check(not _hud._quest_objectives_label.text.contains("抵达灰帆港") and not _hud._quest_objectives_label.text.contains("["), "Tracker lists open objectives without status brackets")
	_hud.set_quest_tracker_visible(true)
	_check(not _hud._objective_cue.is_visible_in_tree() and _hud._quest_tracker_panel.is_visible_in_tree(), "Expanded tracker replaces the one-line cue")
	_hud.set_quest_tracker_visible(false)


func _test_mode_switching() -> void:
	_viewport.size = RESOLUTIONS[0]
	await _settle()
	_mode_signals.clear()
	_hud.update_lock_on_target(true, "灰鬃林狼", 30.0, 60.0, "", Vector2(640.0, 300.0))
	await _settle()
	_check(_hud.get_hud_mode() == SeedHud.MODE_REAL_TIME_COMBAT, "Lock-on enters RealTimeCombat")
	_check(_hud._lock_panel.is_visible_in_tree() and not _hud._objective_cue.is_visible_in_tree(), "Real-time combat puts the target first")
	_check(not _hud._tactical_strip.is_visible_in_tree() and not _hud._init_ribbon_panel.is_visible_in_tree() and not _hud._combat_end_turn_btn.is_visible_in_tree(), "Real-time combat stays free of tactical chrome")
	_hud.update_lock_on_target(false, "", 0.0, 60.0, "", Vector2.ZERO)
	_check(_hud.get_hud_mode() == SeedHud.MODE_EXPLORATION, "Unlock returns to Exploration")
	_hud.set_real_time_combat_active(true)
	_check(_hud.get_hud_mode() == SeedHud.MODE_REAL_TIME_COMBAT and not _hud._objective_cue.is_visible_in_tree(), "Engagement without a lock is RealTimeCombat")
	_hud.set_real_time_combat_active(false)

	_hud.set_combat_mode(true)
	_hud.set_tactical_state({"action": 0, "max_action": 1, "bonus": 1, "max_bonus": 1, "movement": 4.5, "max_movement": 9.0, "round": 3})
	await _settle()
	_check(_hud.get_hud_mode() == SeedHud.MODE_TACTICAL_TURNS, "Turn mode enters TacticalTurns")
	_check(_mode_signals == [SeedHud.MODE_REAL_TIME_COMBAT, SeedHud.MODE_EXPLORATION, SeedHud.MODE_REAL_TIME_COMBAT, SeedHud.MODE_EXPLORATION, SeedHud.MODE_TACTICAL_TURNS], "hud_mode_changed sequence: %s" % str(_mode_signals))
	var state: Dictionary = _hud.get_tactical_state()
	_check(bool(state.visible) and int(state.action) == 0 and int(state.bonus) == 1 and is_equal_approx(float(state.movement), 4.5) and int(state.round) == 3, "Tactical resources shown: %s" % state)
	_check(_hud._init_round_label.text == "3", "Round number follows tactical state")
	_check(_hud._init_ribbon_panel.is_visible_in_tree() and _hud._combat_end_turn_btn.is_visible_in_tree(), "TacticalTurns reveals turn order and end turn")
	_check(not _hud._objective_cue.is_visible_in_tree() and not _hud._explore_right_wing.is_visible_in_tree(), "TacticalTurns sets exploration chips aside")
	for res: Vector2i in RESOLUTIONS:
		_viewport.size = res
		await _settle()
		var islands: Dictionary = _hud.get_hud_island_rects()
		var tag: String = "tactical %dx%d" % [res.x, res.y]
		_check(islands.has("tactical_strip") and islands.has("init_ribbon"), "Tactical islands at %s" % tag)
		_assert_islands_fit(islands, Vector2(res), tag)
		var strip_copy: Array[Dictionary] = PlayerTheme.visible_copy(_hud._tactical_strip)
		_check(strip_copy.is_empty(), "Turn resources carry no captions at %s" % tag)
	_hud.set_combat_mode(false)
	await _settle()
	_check(_hud.get_hud_mode() == SeedHud.MODE_EXPLORATION and not _hud._tactical_strip.is_visible_in_tree(), "Leaving turns hides the strip")
	_check(_hud._objective_cue.is_visible_in_tree(), "Objective cue returns after combat")


func _test_event_log() -> void:
	var toggle := _hud.find_child("DiceLogToggleChip", true, false) as Button
	var drawer := _hud.find_child("DiceLogDrawer", true, false) as PanelContainer
	var tabs := _hud.find_child("EventTabs", true, false) as TabContainer
	_check(toggle.text == "记录" and not toggle.text.contains("["), "Log chip is a single word")
	var base: Dictionary = _counts(_hud.get_event_log_snapshot().entries)
	var literal := "[b]商旅[/b]"
	_hud.push_log("托马斯说「水闸已开」", "dialogue")
	_hud.push_log("命中灰鬃林狼，造成 12.0 点伤害。", "combat")
	_hud.push_log("潮水开始上涨。", "world")
	_hud.push_log("拾起橡木水桶。", "action")
	_hud.push_log(literal, "system")
	var entries: Array = _hud.get_event_log_snapshot().entries
	var tail: Array[String] = []
	for row: Dictionary in entries.slice(-5):
		tail.append(str(row.category))
	_check(tail == ["dialogue", "action", "system", "action", "system"], "Combat and World aliases map onto stable channels: %s" % str(tail))

	_key(KEY_L)
	await _settle()
	var snap: Dictionary = _hud.get_event_log_snapshot()
	_check(bool(snap.open) and snap.tabs == ["全部", "对话", "战斗", "世界"] and snap.filters == ["all", "dialogue", "combat", "world"], "Four filters All / Dialogue / Combat / World: %s" % str(snap.tabs))
	var time_re := RegEx.create_from_string("\\d\\d:\\d\\d:\\d\\d")
	_check(time_re.search(str(snap.visible_text)) == null, "Rows carry no on-screen timestamps")
	_check(str(snap.visible_text).contains(literal), "Markup in messages stays literal text")
	_check(str(entries.back().time).length() == 8, "Entries keep their local time for history")
	var paper := drawer.get_theme_stylebox("panel") as StyleBoxFlat
	_check(paper != null and paper.bg_color == PlayerTheme.PAPER, "Drawer is warm paper")
	var page := tabs.get_current_tab_control() as RichTextLabel
	_check(not page.bbcode_enabled, "Log pages never parse BBCode")
	for ink: Color in [page.get_theme_color("default_color"), PlayerTheme.VERDIGRIS_INK, PlayerTheme.RUST, PlayerTheme.INK_MUTED, tabs.get_theme_color("font_unselected_color")]:
		_check(PlayerTheme.contrast_ratio(ink, PlayerTheme.PAPER) >= 4.5, "Ledger ink %s readable on paper" % ink.to_html(false))
	_check(PlayerTheme.contrast_ratio(tabs.get_theme_color("font_selected_color"), PlayerTheme.RUST) >= 4.5, "Selected filter readable on rust")
	var header_copy: Array[Dictionary] = PlayerTheme.visible_copy(drawer.get_child(0).get_child(0))
	_check(_texts(header_copy) == ["事件记录", "最新"], "Ledger header is title and one control: %s" % str(_texts(header_copy)))
	_check(PlayerTheme.audit_fixed_width(drawer).is_empty(), "Ledger uses proportional faces")

	var want := {
		"combat": int(base.get("action", 0)) + 2,
		"world": int(base.get("system", 0)) + 2,
		"dialogue": int(base.get("dialogue", 0)) + 1,
	}
	for filter: String in ["combat", "world", "dialogue"]:
		_hud.select_event_log_category(filter)
		snap = _hud.get_event_log_snapshot()
		_check(snap.filter == filter and int(snap.visible_count) == int(want[filter]), "%s filter shows %d rows (got %d)" % [filter, want[filter], snap.visible_count])
	_hud.select_event_log_category("all")
	snap = _hud.get_event_log_snapshot()
	_check(int(snap.visible_count) == entries.size(), "All shows every row")

	for res: Vector2i in RESOLUTIONS:
		_viewport.size = res
		await _settle()
		var rect: Rect2 = drawer.get_global_rect()
		var islands: Dictionary = _hud.get_hud_island_rects()
		_check(Rect2(Vector2.ZERO, Vector2(res)).encloses(rect), "Drawer fits %dx%d: %s" % [res.x, res.y, rect])
		_check(not rect.intersects(islands.action_dock) and not rect.intersects(toggle.get_global_rect()), "Drawer clears dock and chip at %dx%d" % [res.x, res.y])
	_key(KEY_ESCAPE)
	_check(not bool(_hud.get_event_log_snapshot().open) and not toggle.button_pressed, "Escape closes the ledger and releases the chip")


func _build_and_free_hud_once() -> void:
	var vp := SubViewport.new()
	vp.size = RESOLUTIONS[0]
	vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	root.add_child(vp)
	var hud := SeedHud.new()
	vp.add_child(hud)
	await _settle()
	for res: Vector2i in RESOLUTIONS:
		vp.size = res
		await _settle()
	hud.set_combat_mode(true)
	hud.update_lock_on_target(true, "目标", 10.0, 20.0, "", Vector2(100.0, 100.0))
	hud.set_event_log_open(true)
	await _settle()
	hud.set_combat_mode(false)
	root.remove_child(vp)
	vp.free()
	await _settle()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

func _assert_islands_fit(islands: Dictionary, size: Vector2, tag: String) -> void:
	var bounds := Rect2(Vector2.ZERO, size).grow(1.0)
	var names: Array = islands.keys()
	for i: int in range(names.size()):
		var a: Rect2 = islands[names[i]]
		_check(a.has_area() and bounds.encloses(a), "%s fits %s: %s" % [names[i], tag, a])
		for j: int in range(i + 1, names.size()):
			var b: Rect2 = islands[names[j]]
			_check(not a.intersects(b), "%s and %s overlap at %s: %s / %s" % [names[i], names[j], tag, a, b])


func _counts(entries: Array) -> Dictionary:
	var out: Dictionary = {}
	for row: Dictionary in entries:
		out[row.category] = int(out.get(row.category, 0)) + 1
	return out


func _texts(copy: Array[Dictionary]) -> Array[String]:
	var out: Array[String] = []
	for item: Dictionary in copy:
		out.append(str(item.text))
	return out


func _joined_copy(node: Node) -> String:
	return "\n".join(_texts(PlayerTheme.visible_copy(node)))


func _has_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (cp >= 0x1F000 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF):
			return true
	return false


func _key(code: Key) -> void:
	for pressed: bool in [true, false]:
		var event := InputEventKey.new()
		event.keycode = code
		event.physical_keycode = code
		event.pressed = pressed
		_viewport.push_input(event, true)


func _settle() -> void:
	await process_frame
	await process_frame


func _check(ok: bool, reason: String) -> void:
	_checks += 1
	if not ok:
		_failures.append(reason)
